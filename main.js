const menuToggle = document.getElementById("menu-toggle");
const mobileNavigation = document.getElementById("mobile-navigation");

function setMobileNavigationOpen(isOpen) {
  if (!menuToggle || !mobileNavigation) return;

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  menuToggle.classList.toggle("is-open", isOpen);
  mobileNavigation.hidden = !isOpen;
}

if (menuToggle && mobileNavigation) {
  menuToggle.addEventListener("click", function () {
    const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    setMobileNavigationOpen(isOpen);
  });

  mobileNavigation.addEventListener("click", function (event) {
    if (event.target.closest("a")) setMobileNavigationOpen(false);
  });

  document.addEventListener("click", function (event) {
    if (
      menuToggle.getAttribute("aria-expanded") === "true" &&
      !event.target.closest(".site-header")
    ) {
      setMobileNavigationOpen(false);
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      setMobileNavigationOpen(false);
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 840) setMobileNavigationOpen(false);
  });
}

const navigationLinks = document.querySelectorAll(
  ".navigation-list a, .mobile-navigation-list a"
);
const pageSections = document.querySelectorAll("main section[id], footer[id]");
const backToTop = document.getElementById("back-to-top");

function updatePageNavigation() {
  let activeSectionId = "";
  const marker = window.scrollY + 140;

  pageSections.forEach(function (section) {
    if (section.offsetTop <= marker) activeSectionId = section.id;
  });

  navigationLinks.forEach(function (link) {
    if (link.getAttribute("href") === "#" + activeSectionId) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  if (backToTop) backToTop.hidden = window.scrollY < 450;
}

let scrollUpdatePending = false;
window.addEventListener(
  "scroll",
  function () {
    if (scrollUpdatePending) return;
    scrollUpdatePending = true;
    window.requestAnimationFrame(function () {
      updatePageNavigation();
      scrollUpdatePending = false;
    });
  },
  { passive: true }
);

window.addEventListener("resize", updatePageNavigation);
updatePageNavigation();

const projectViewport = document.getElementById("project-viewport");
const projectTrack = document.getElementById("project-track");
const projectSlides = projectTrack ? Array.from(projectTrack.children) : [];
const projectStatus = document.getElementById("project-status");
const previousProject = document.getElementById("project-previous");
const nextProject = document.getElementById("project-next");
const projectDots = document.querySelectorAll("#project-pagination button");
let activeProjectIndex = 0;
let projectUpdatePending = false;

function updateProjectControls() {
  if (!projectSlides.length) return;

  if (projectViewport && projectViewport.clientWidth) {
    activeProjectIndex = Math.round(projectViewport.scrollLeft / projectViewport.clientWidth);
    activeProjectIndex = Math.min(Math.max(activeProjectIndex, 0), projectSlides.length - 1);
  }

  if (projectStatus) {
    projectStatus.textContent = "Project " + (activeProjectIndex + 1) + " of " + projectSlides.length;
  }
  if (previousProject) previousProject.disabled = activeProjectIndex === 0;
  if (nextProject) nextProject.disabled = activeProjectIndex === projectSlides.length - 1;

  projectDots.forEach(function (dot, index) {
    dot.setAttribute("aria-pressed", String(index === activeProjectIndex));
  });
}

function goToProject(index) {
  if (!projectViewport || !projectSlides.length) return;
  activeProjectIndex = Math.min(Math.max(index, 0), projectSlides.length - 1);
  projectViewport.scrollTo({
    left: projectViewport.clientWidth * activeProjectIndex,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
  });
  updateProjectControls();
}

if (projectViewport) {
  projectViewport.addEventListener("scroll", function () {
    if (projectUpdatePending) return;
    projectUpdatePending = true;
    window.requestAnimationFrame(function () {
      updateProjectControls();
      projectUpdatePending = false;
    });
  });
}

if (previousProject) {
  previousProject.addEventListener("click", function () {
    goToProject(activeProjectIndex - 1);
  });
}

if (nextProject) {
  nextProject.addEventListener("click", function () {
    goToProject(activeProjectIndex + 1);
  });
}

projectDots.forEach(function (dot, index) {
  dot.addEventListener("click", function () {
    goToProject(index);
  });
});

updateProjectControls();

const revealElements = document.querySelectorAll("[data-reveal]");
const supportsMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !supportsMotionPreference && revealElements.length) {
  const revealObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
  );

  document.body.classList.add("js-motion");
  revealElements.forEach(function (element) {
    revealObserver.observe(element);
  });
}
