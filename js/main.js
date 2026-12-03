const filters = document.querySelector(".filters");
const filterButtons = [...filters.querySelectorAll("button")];
const projectList = document.querySelector(".project-list");
const projects = [...document.querySelectorAll(".project")];
const filterStatus = document.getElementById("project-status");
const jobs = [...document.querySelectorAll(".job")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const rowTiming = { duration: 380, easing: "cubic-bezier(.2,.8,.25,1)" };

function showRow(row, delay = 0) {
  row.animate([
    { opacity: 0.35, transform: "translateY(10px)" },
    { opacity: 1, transform: "none" }
  ], { ...rowTiming, delay, fill: "backwards" });
}

if ("IntersectionObserver" in window && Element.prototype.animate) {
  const observer = new IntersectionObserver((entries) => {
    const incoming = entries.filter(entry => entry.isIntersecting);
    incoming.forEach(({ target }, index) => {
      observer.unobserve(target);
      if (!reducedMotion.matches) showRow(target, index * 35);
    });
  });
  jobs.forEach(job => observer.observe(job));
}

reducedMotion.addEventListener("change", () => {
  if (!reducedMotion.matches) return;
  for (const row of [...jobs, ...projects]) {
    row.getAnimations?.().forEach(animation => animation.cancel());
  }
});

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
  const animate = !reducedMotion.matches && !!Element.prototype.animate;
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
        showRow(project);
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
  const marker = header.offsetHeight + Math.min(150, window.innerHeight * .2);
  let current = null;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= marker) current = section;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    current = sections[sections.length - 1];
  }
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
