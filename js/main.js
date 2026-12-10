const filters = document.querySelector(".filters");
const filterButtons = [...filters.querySelectorAll("button")];
const projectList = document.querySelector(".project-list");
const projects = [...document.querySelectorAll(".project")];
const filterStatus = document.getElementById("project-status");
const revealElements = [...document.querySelectorAll(".page-section h2, .job, .project > div:first-of-type, .contact-links")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const rowTiming = { duration: 380, easing: "cubic-bezier(.2,.8,.25,1)" };

const motionToggle = document.querySelector(".motion-toggle");
function motionEnabled() {
  return !reducedMotion.matches && document.documentElement.dataset.motion === "running";
}
document.documentElement.dataset.motion = "running";
motionToggle.hidden = false;
motionToggle.addEventListener("click", () => {
  const pause = document.documentElement.dataset.motion === "running";
  document.documentElement.dataset.motion = pause ? "paused" : "running";
  const label = pause ? "Play motion" : "Pause motion";
  motionToggle.setAttribute("aria-label", label);
  motionToggle.title = label;
  syncMotion();
});

function revealElement(element, delay = 0) {
  element.animate([
    { opacity: 0.35, transform: "translateY(10px)" },
    { opacity: 1, transform: "none" }
  ], { ...rowTiming, delay, fill: "backwards" });
}

if ("IntersectionObserver" in window && Element.prototype.animate) {
  const observer = new IntersectionObserver((entries) => {
    const incoming = entries.filter(entry => entry.isIntersecting);
    incoming.forEach(({ target }, index) => {
      observer.unobserve(target);
      if (motionEnabled()) revealElement(target, index * 35);
    });
  });
  revealElements.forEach(element => observer.observe(element));
}

function syncMotion() {
  if (!motionEnabled()) {
    for (const element of [...revealElements, ...projects]) {
      element.getAnimations?.().forEach(animation => animation.cancel());
    }
  }
  scheduleNavigationUpdate();
}
reducedMotion.addEventListener("change", syncMotion);

function visibleProjectOffsets() {
  const top = projectList.getBoundingClientRect().top;
  return new Map(projects.filter(project => !project.hidden).map(project => [
    project, project.getBoundingClientRect().top - top
  ]));
}

filters.addEventListener("click", (event) => {
  const selected = event.target.closest("button[data-filter]");
  if (!selected || selected.getAttribute("aria-pressed") === "true") return;

  const platform = selected.dataset.filter;
  const animate = motionEnabled() && !!Element.prototype.animate;
  const before = animate ? visibleProjectOffsets() : null;
  if (animate) {
    // Capture the on-screen positions before interrupting a previous filter change.
    projects.forEach(project => project.getAnimations().forEach(animation => animation.cancel()));
  }
  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button === selected));
  });
  let visibleCount = 0;
  projects.forEach((project) => {
    project.hidden = platform !== "all" && !project.dataset.platform.split(" ").includes(platform);
    if (!project.hidden) visibleCount++;
  });
  const label = platform === "all" ? "" : selected.textContent + " ";
  filterStatus.textContent = visibleCount + " " + label + (visibleCount === 1 ? "project" : "projects") + " shown.";

  if (before) {
    for (const [project, top] of visibleProjectOffsets()) {
      if (!before.has(project)) {
        revealElement(project);
      } else {
        const distance = before.get(project) - top;
        if (Math.abs(distance) > 1) {
          project.animate([
            { transform: `translateY(${distance}px)` },
            { transform: "none" }
          ], rowTiming);
        }
      }
    }
  }
});
filters.hidden = false;

const header = document.querySelector(".site-header");
const links = [...document.querySelectorAll('#site-nav a[href^="#"]')];
const sections = links.map((link) => document.querySelector(link.hash));
let framePending = false;
function updateNavigation() {
  framePending = false;
  const headerHeight = header.offsetHeight;
  const viewHeight = window.innerHeight;
  const marker = headerHeight + Math.min(150, viewHeight * .2);
  const maxScroll = document.documentElement.scrollHeight - viewHeight;
  let current = null;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= marker) current = section;
  }
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
  if (window.scrollY >= maxScroll - 2) {
    current = sections[sections.length - 1];
  }
  header.style.setProperty("--read-progress", String(progress));
  links.forEach((link) => {
    if (current && link.hash === "#" + current.id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
function scheduleNavigationUpdate() {
  if (framePending) return;
  framePending = true;
  window.requestAnimationFrame(updateNavigation);
}
window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
new ResizeObserver(scheduleNavigationUpdate).observe(document.body);
updateNavigation();
