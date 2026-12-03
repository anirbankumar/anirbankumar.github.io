const filters = document.querySelector(".filters");
const filterButtons = [...filters.querySelectorAll("button")];
const projects = [...document.querySelectorAll(".project")];
const filterStatus = document.getElementById("project-status");

filters.addEventListener("click", (event) => {
  const selected = event.target.closest("button[data-filter]");
  if (!selected) return;

  const platform = selected.dataset.filter;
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
