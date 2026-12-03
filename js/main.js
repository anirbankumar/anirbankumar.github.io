const year = document.getElementById("current-year");
year.textContent = new Date().getFullYear();

const localTime = document.querySelector(".local-time");
const clock = localTime.querySelector("time");
const jerseyTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  minute: "2-digit",
});

function updateClock() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = jerseyTime.format(now);
}
updateClock();
localTime.hidden = false;
window.setInterval(updateClock, 15000);

const filters = document.querySelector(".filters");
const filterButtons = [...filters.querySelectorAll("button")];
const projects = [...document.querySelectorAll(".project-card")];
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
const menu = document.querySelector(".menu-toggle");
const nav = document.getElementById("site-nav");
const links = [...nav.querySelectorAll('a[href^="#"]')];
menu.hidden = false;

function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
}
menu.addEventListener("click", () => {
  menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
});
nav.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || menu.getAttribute("aria-expanded") !== "true") return;
  closeMenu();
  // Keep keyboard navigation at the destination after the mobile links collapse.
  const heading = document.querySelector(link.hash)?.querySelector("h2");
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!header.contains(event.target)) closeMenu();
});
header.addEventListener("focusout", (event) => {
  if (!header.contains(event.relatedTarget)) closeMenu();
});
window.matchMedia("(max-width: 45rem)").addEventListener("change", closeMenu);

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
