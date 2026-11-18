const loader = document.getElementById("preloader");
const mobileToggleMenu = document.getElementById("mobiletogglemenu");
const burgerBars = [
  document.getElementById("burger-bar1"),
  document.getElementById("burger-bar2"),
  document.getElementById("burger-bar3")
];
const sections = document.querySelectorAll("section");
const navItems = document.querySelectorAll(".navbar .navbar-tabs .navbar-tabs-ul li");
const mobileNavItems = document.querySelectorAll(".mobiletogglemenu .mobile-navbar-tabs-ul li");
const backToTopButton = document.getElementById("backtotopbutton");

window.addEventListener("load", function () {
  if (loader) loader.style.display = "none";
});

function hamburgerMenu() {
  const isOpen = mobileToggleMenu.classList.toggle("show-toggle-menu");
  document.body.classList.toggle("stopscrolling", isOpen);
  burgerBars.forEach(function (bar, index) {
    bar.classList.toggle("hamburger-animation" + (index + 1), isOpen);
  });
}

function hidemenubyli() {
  mobileToggleMenu.classList.remove("show-toggle-menu");
  document.body.classList.remove("stopscrolling");
  burgerBars.forEach(function (bar, index) {
    bar.classList.remove("hamburger-animation" + (index + 1));
  });
}

function updateActiveNavigation() {
  let currentSection = "";
  sections.forEach(function (section) {
    if (window.scrollY >= section.offsetTop - 200) {
      currentSection = section.id;
    }
  });

  navItems.forEach(function (item) {
    item.classList.toggle("activeThistab", currentSection !== "" && item.classList.contains(currentSection));
  });
  mobileNavItems.forEach(function (item) {
    item.classList.toggle("activeThismobiletab", currentSection !== "" && item.classList.contains(currentSection));
  });
}

function scrollFunction() {
  backToTopButton.style.display = window.scrollY > 400 ? "block" : "none";
}

function scrolltoTopfunction() {
  document.body.scrollTop = 0;
  document.documentElement.scrollTop = 0;
}

window.addEventListener("scroll", updateActiveNavigation, { passive: true });
window.addEventListener("scroll", scrollFunction, { passive: true });
updateActiveNavigation();
scrollFunction();

document.addEventListener("contextmenu", function (event) {
  if (event.target.nodeName === "IMG") event.preventDefault();
});