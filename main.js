const reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointerPreference = window.matchMedia(
  "(min-width: 601px) and (hover: hover) and (pointer: fine)"
);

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

  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollProgress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  document.documentElement.style.setProperty("--scroll-progress", String(scrollProgress));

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

window.addEventListener("resize", function () {
  updatePageNavigation();
});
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
    behavior: reducedMotionPreference.matches ? "auto" : "smooth"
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

  projectViewport.addEventListener("keydown", function (event) {
    if (event.target !== projectViewport) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToProject(activeProjectIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goToProject(activeProjectIndex + 1);
    }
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
const textRevealElements = document.querySelectorAll("[data-text-reveal]");
const heroTitle = document.querySelector("[data-hero-title]");

function splitText(element, options) {
  if (!element) return;

  element.setAttribute("aria-label", element.textContent.replace(/\s+/g, " ").trim());
  const textNodes = [];
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);

  while (walker.nextNode()) {
    if (walker.currentNode.nodeValue.trim()) textNodes.push(walker.currentNode);
  }

  let wordIndex = 0;
  let characterIndex = 0;
  textNodes.forEach(function (textNode) {
    const fragment = document.createDocumentFragment();
    textNode.nodeValue.split(/(\s+)/).forEach(function (part) {
      if (!part.trim()) {
        fragment.appendChild(document.createTextNode(part));
        return;
      }

      const gradientParent = textNode.parentElement.closest(
        ".text-gradient, .text-gradient-light, .hero-title-highlight, .hero-title-accent"
      );
      const mask = document.createElement("span");
      const word = document.createElement("span");
      mask.className = options.hero ? "hero-word-mask" : "text-word-mask";
      mask.setAttribute("aria-hidden", "true");
      word.className = options.hero ? "hero-word" : "text-word";
      word.style.setProperty("--word-index", String(wordIndex));
      if (gradientParent) {
        word.classList.add(options.hero ? "hero-gradient-word" : "text-gradient-word");
      }

      if (options.characters && !gradientParent) {
        Array.from(part).forEach(function (character) {
          const letter = document.createElement("span");
          letter.className = options.hero ? "hero-char" : "text-char";
          letter.style.setProperty(
            options.hero ? "--char-index" : "--text-char-index",
            String(characterIndex)
          );
          if (options.hero) {
            const magneticCharacter = document.createElement("span");
            magneticCharacter.className = "hero-char-magnetic";
            magneticCharacter.textContent = character;
            letter.appendChild(magneticCharacter);
          } else {
            if (options.hoverLetters) letter.classList.add("project-title-letter");
            letter.textContent = character;
          }
          word.appendChild(letter);
          characterIndex += 1;
        });
      } else if (options.hoverLetters && !gradientParent) {
        Array.from(part).forEach(function (character) {
          const letter = document.createElement("span");
          letter.className = "project-title-letter";
          letter.style.setProperty("--letter-index", String(characterIndex));
          letter.textContent = character;
          word.appendChild(letter);
          characterIndex += 1;
        });
      } else {
        word.textContent = part;
      }

      mask.appendChild(word);
      fragment.appendChild(mask);
      wordIndex += 1;
    });
    textNode.parentNode.replaceChild(fragment, textNode);
  });
}

function splitNavigationLetters() {
  document
    .querySelectorAll(".navigation-list a, .mobile-navigation-list a")
    .forEach(function (link) {
      const label = link.textContent.replace(/\s+/g, " ").trim();
      link.setAttribute("aria-label", label);

      Array.from(link.childNodes).forEach(function (node) {
        if (node.nodeType !== Node.TEXT_NODE || !node.nodeValue.trim()) return;

        const fragment = document.createDocumentFragment();
        Array.from(node.nodeValue).forEach(function (character, index) {
          if (/\s/.test(character)) {
            fragment.appendChild(document.createTextNode(character));
            return;
          }

          const letter = document.createElement("span");
          letter.className = "nav-letter";
          letter.setAttribute("aria-hidden", "true");
          letter.style.setProperty("--letter-index", String(index));
          letter.textContent = character;
          fragment.appendChild(letter);
        });
        link.replaceChild(fragment, node);
      });
    });
}

function prepareStaggeredReveals() {
  document
    .querySelectorAll(".experience-grid, .expertise-grid")
    .forEach(function (group) {
      Array.from(group.children).forEach(function (item, index) {
        item.style.setProperty("--reveal-delay", Math.min(index * 70, 280) + "ms");
      });
    });

  document.querySelectorAll("[data-hero-step]").forEach(function (element, index) {
    element.style.setProperty("--hero-order", String(index));
  });
}

if ("IntersectionObserver" in window) {
  document.body.classList.add("js-motion");
  splitText(heroTitle, { hero: true, characters: true });
  textRevealElements.forEach(function (element) {
    if (element.dataset.textReveal === "words" || element.dataset.textReveal === "letters") {
      splitText(element, {
        hero: false,
        characters: element.dataset.textReveal === "letters",
        hoverLetters: element.dataset.textHover === "letters"
      });
    }
  });
  splitNavigationLetters();
  prepareStaggeredReveals();

  const revealObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        if (entry.target.hasAttribute("data-text-reveal")) {
          entry.target.classList.add("is-text-visible");
        }
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
  );

  revealElements.forEach(function (element) {
    revealObserver.observe(element);
  });
  textRevealElements.forEach(function (element) {
    revealObserver.observe(element);
  });

  window.requestAnimationFrame(function () {
    document.body.classList.add("motion-started");
  });
}

const heroSignal = document.querySelector(".hero");

if (heroSignal) {
  let ambientFrame = 0;
  let ambientX = 0;
  let ambientY = 0;

  heroSignal.addEventListener("pointermove", function (event) {
    if (event.pointerType === "touch" || reducedMotionPreference.matches) return;
    ambientX = event.clientX;
    ambientY = event.clientY;
    if (ambientFrame) return;

    ambientFrame = window.requestAnimationFrame(function () {
      const bounds = heroSignal.getBoundingClientRect();
      const x = (ambientX - bounds.left) / bounds.width - 0.5;
      const y = (ambientY - bounds.top) / bounds.height - 0.5;
      heroSignal.style.setProperty("--ambient-x", (x * 18).toFixed(1) + "px");
      heroSignal.style.setProperty("--ambient-y", (y * 14).toFixed(1) + "px");
      ambientFrame = 0;
    });
  });

  heroSignal.addEventListener("pointerleave", function () {
    heroSignal.style.setProperty("--ambient-x", "0px");
    heroSignal.style.setProperty("--ambient-y", "0px");
  });
}

function initializeNeuralNetwork(aiVisual, aiStage, interactionTarget, isBackground) {
  const aiCanvas = aiStage ? aiStage.querySelector("canvas") : null;

  if (!aiVisual || !aiStage || !interactionTarget || !aiCanvas) return;

  const context = aiCanvas.getContext("2d", { alpha: true });
  if (!context) return;

  const mobileMotion = window.matchMedia("(max-width: 600px)");
  const tabletMotion = window.matchMedia("(min-width: 601px) and (max-width: 1000px)");
  let canvasWidth = 0;
  let canvasHeight = 0;
  let pixelRatio = 1;
  let nodes = [];
  let edges = [];
  let particles = [];
  let elapsed = 0;
  let lastFrameTime = 0;
  let animationFrame = 0;
  let isInView = false;
  let pointerX = 0;
  let pointerY = 0;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let pointerStrength = 0;
  let targetPointerStrength = 0;

  function seededValue(index, salt) {
    const value = Math.sin((index + 1) * 127.1 + (salt + 1) * 311.7) * 43758.5453;
    return value - Math.floor(value);
  }

  function buildNetwork() {
    const compact = mobileMotion.matches;
    const count = isBackground
      ? compact ? 12 : tabletMotion.matches ? 18 : 24
      : compact ? 19 : tabletMotion.matches ? 29 : 43;
    const columns = compact ? 4 : 6;
    const rows = Math.ceil(count / columns);
    const jitter = compact ? 0.28 : 0.36;

    nodes = Array.from({ length: count }, function (_, index) {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const depth = seededValue(index, 5);
      return {
        x: (column + 0.5 + (seededValue(index, 1) - 0.5) * jitter) / columns,
        y: (row + 0.5 + (seededValue(index, 2) - 0.5) * jitter) / rows,
        phase: seededValue(index, 3) * Math.PI * 2,
        drift: (compact ? 0.55 : 0.95) + depth * (compact ? 0.8 : 1.55),
        size: 0.8 + seededValue(index, 4) * 0.9,
        depth: depth
      };
    });

    const maxDistance = isBackground ? compact ? 0.42 : 0.3 : compact ? 0.39 : 0.27;
    edges = [];
    nodes.forEach(function (node, index) {
      for (let nextIndex = index + 1; nextIndex < nodes.length; nextIndex += 1) {
        const next = nodes[nextIndex];
        const distance = Math.hypot(node.x - next.x, node.y - next.y);
        if (distance < maxDistance) edges.push({ from: index, to: nextIndex });
      }
    });

    const particleCount = isBackground ? compact ? 1 : 2 : compact ? 2 : 4;
    particles = Array.from({ length: particleCount }, function (_, index) {
      const depth = seededValue(index, 10);
      return {
        edge: Math.floor(seededValue(index, 7) * edges.length),
        progress: seededValue(index, 8),
        speed: (0.08 + seededValue(index, 9) * 0.06) * (0.75 + depth * 0.6),
        depth: depth
      };
    });
  }

  function drawNetwork(time, delta) {
    if (!canvasWidth || !canvasHeight) return;

    context.clearRect(0, 0, canvasWidth, canvasHeight);
    const pointerEase = mobileMotion.matches ? 0.08 : 0.12;
    pointerX += (targetPointerX - pointerX) * pointerEase;
    pointerY += (targetPointerY - pointerY) * pointerEase;
    pointerStrength += (targetPointerStrength - pointerStrength) * pointerEase;

    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;
    const idleRotation = Math.sin(time * 0.11) * (mobileMotion.matches ? 0.008 : 0.018);
    const rotationCos = Math.cos(idleRotation);
    const rotationSin = Math.sin(idleRotation);
    const influenceRadius = Math.min(canvasWidth, canvasHeight) * 0.34;
    const points = nodes.map(function (node) {
      const motionRate = 0.28 + node.depth * 0.24;
      const baseX = node.x * canvasWidth + Math.sin(time * motionRate + node.phase) * node.drift;
      const baseY = node.y * canvasHeight + Math.cos(time * motionRate * 0.86 + node.phase) * node.drift;
      const offsetX = baseX - centerX;
      const offsetY = baseY - centerY;
      let x = centerX + offsetX * rotationCos - offsetY * rotationSin;
      let y = centerY + offsetX * rotationSin + offsetY * rotationCos;
      const depthParallax = (node.depth - 0.5) * 0.055 * pointerStrength;
      x += (pointerX - centerX) * depthParallax;
      y += (pointerY - centerY) * depthParallax;
      const dx = x - pointerX;
      const dy = y - pointerY;
      const distance = Math.hypot(dx, dy);
      const proximity = pointerStrength * Math.max(0, 1 - distance / influenceRadius);

      if (distance > 0 && proximity > 0) {
        const displacement = proximity * (mobileMotion.matches ? 3 : 7);
        x += (dx / distance) * displacement;
        y += (dy / distance) * displacement;
      }

      return { x: x, y: y, proximity: proximity, node: node };
    });

    if (pointerStrength > 0.01) {
      const spotlight = context.createRadialGradient(
        pointerX,
        pointerY,
        0,
        pointerX,
        pointerY,
        influenceRadius
      );
      spotlight.addColorStop(0, "rgba(60, 195, 235, " + (0.13 * pointerStrength) + ")");
      spotlight.addColorStop(0.52, "rgba(111, 102, 225, " + (0.055 * pointerStrength) + ")");
      spotlight.addColorStop(1, "rgba(111, 102, 225, 0)");
      context.fillStyle = spotlight;
      context.fillRect(0, 0, canvasWidth, canvasHeight);
    }

    const maxLineLength = Math.min(canvasWidth, canvasHeight) * (mobileMotion.matches ? 0.4 : 0.3);
    edges.forEach(function (edge) {
      const from = points[edge.from];
      const to = points[edge.to];
      const distance = Math.hypot(from.x - to.x, from.y - to.y);
      if (distance >= maxLineLength) return;

      const blend = (from.x + to.x) / (canvasWidth * 2);
      const red = Math.round(76 + blend * 100);
      const green = Math.round(207 - blend * 78);
      const blue = Math.round(238 + blend * 17);
      const proximity = Math.max(from.proximity, to.proximity);
      const lineOpacity = isBackground
        ? 0.12 + (1 - distance / maxLineLength) * 0.22 + proximity * 0.25
        : 0.055 + (1 - distance / maxLineLength) * 0.16 + proximity * 0.22;
      const opacity = Math.min(isBackground ? 0.42 : 0.4, lineOpacity);

      context.beginPath();
      context.moveTo(from.x, from.y);
      context.lineTo(to.x, to.y);
      context.lineWidth = isBackground ? 0.8 + proximity * 0.55 : 0.55 + proximity * 0.6;
      context.strokeStyle = "rgba(" + red + ", " + green + ", " + blue + ", " + opacity + ")";
      context.stroke();
    });

    particles.forEach(function (particle, index) {
      const edge = edges[particle.edge];
      if (!edge) return;

      if (!reducedMotionPreference.matches && delta > 0) {
        particle.progress += delta * particle.speed;
        if (particle.progress >= 1) {
          particle.progress -= 1;
          particle.edge = (particle.edge + index + 3) % edges.length;
        }
      }

      const activeEdge = edges[particle.edge];
      const from = points[activeEdge.from];
      const to = points[activeEdge.to];
      const parallax = (particle.depth - 0.5) * 0.045 * pointerStrength;
      const x = from.x + (to.x - from.x) * particle.progress + (pointerX - centerX) * parallax;
      const y = from.y + (to.y - from.y) * particle.progress + (pointerY - centerY) * parallax;
      context.beginPath();
      context.arc(x, y, (mobileMotion.matches ? 1 : 1.2) + particle.depth * 0.45, 0, Math.PI * 2);
      context.fillStyle = index % 2 ? "rgba(190, 159, 255, .9)" : "rgba(142, 231, 245, .95)";
      context.fill();
    });

    points.forEach(function (point) {
      const glowRadius = point.node.size * (2.7 + point.proximity * 1.8);
      const coreRadius = point.node.size * (0.72 + point.proximity * 0.48);
      const blend = point.x / canvasWidth;
      const red = Math.round(88 + blend * 87);
      const green = Math.round(204 - blend * 66);
      const blue = 245;

      context.beginPath();
      context.arc(point.x, point.y, glowRadius, 0, Math.PI * 2);
      const glowOpacity = isBackground ? 0.07 + point.proximity * 0.16 : 0.035 + point.proximity * 0.11;
      context.fillStyle = "rgba(" + red + ", " + green + ", " + blue + ", " + glowOpacity + ")";
      context.fill();
      context.beginPath();
      context.arc(point.x, point.y, coreRadius, 0, Math.PI * 2);
      const coreOpacity = isBackground ? 0.72 + point.proximity * 0.26 : 0.5 + point.proximity * 0.45;
      context.fillStyle = "rgba(" + red + ", " + green + ", " + blue + ", " + coreOpacity + ")";
      context.fill();
    });
  }

  function resizeNetwork() {
    const bounds = aiStage.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    canvasWidth = bounds.width;
    canvasHeight = bounds.height;
    const pixelRatioLimit = isBackground
      ? mobileMotion.matches ? 1 : 1.15
      : mobileMotion.matches ? 1.2 : 1.55;
    pixelRatio = Math.min(window.devicePixelRatio || 1, pixelRatioLimit);
    aiCanvas.width = Math.round(canvasWidth * pixelRatio);
    aiCanvas.height = Math.round(canvasHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    pointerX = canvasWidth / 2;
    pointerY = canvasHeight / 2;
    targetPointerX = pointerX;
    targetPointerY = pointerY;
    buildNetwork();
    drawNetwork(elapsed, 0);
    aiStage.classList.add("is-canvas-ready");

    if (mobileMotion.matches) resetPointerInteraction();
    startAnimation();
  }

  function animate(timestamp) {
    animationFrame = 0;
    if (!isInView || document.hidden || reducedMotionPreference.matches) return;

    const frameInterval = mobileMotion.matches ? 1000 / 24 : isBackground ? 1000 / 40 : 1000 / 60;
    if (timestamp - lastFrameTime >= frameInterval) {
      const delta = lastFrameTime ? Math.min((timestamp - lastFrameTime) / 1000, 0.05) : 0;
      elapsed += delta;
      drawNetwork(elapsed, delta);
      lastFrameTime = timestamp;
    }

    animationFrame = window.requestAnimationFrame(animate);
  }

  function startAnimation() {
    if (!isInView || document.hidden || reducedMotionPreference.matches || animationFrame) return;
    animationFrame = window.requestAnimationFrame(animate);
  }

  function stopAnimation() {
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    lastFrameTime = 0;
  }

  function resetPointerInteraction() {
    targetPointerStrength = 0;
    targetPointerX = canvasWidth / 2;
    targetPointerY = canvasHeight / 2;
    if (!isBackground) {
      aiVisual.style.setProperty("--ai-tilt-x", "0deg");
      aiVisual.style.setProperty("--ai-tilt-y", "0deg");
      aiVisual.classList.remove("is-interacting");
    }
  }

  interactionTarget.addEventListener("pointermove", function (event) {
    if (
      event.pointerType === "touch" ||
      window.innerWidth <= 600 ||
      reducedMotionPreference.matches
    ) {
      return;
    }

    const bounds = interactionTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    targetPointerX = Math.max(0, Math.min(canvasWidth, x * canvasWidth));
    targetPointerY = Math.max(0, Math.min(canvasHeight, y * canvasHeight));
    targetPointerStrength = 1;
    if (!isBackground) {
      const tilt = tabletMotion.matches ? 1.15 : 2.2;
      aiVisual.classList.add("is-interacting");
      aiVisual.style.setProperty("--ai-tilt-x", ((0.5 - y) * tilt).toFixed(2) + "deg");
      aiVisual.style.setProperty("--ai-tilt-y", ((x - 0.5) * tilt).toFixed(2) + "deg");
    }
  });

  interactionTarget.addEventListener("pointerleave", resetPointerInteraction);

  if ("ResizeObserver" in window) {
    const resizeObserver = new ResizeObserver(resizeNetwork);
    resizeObserver.observe(aiStage);
  } else {
    window.addEventListener("resize", resizeNetwork);
  }

  if ("IntersectionObserver" in window) {
    const visibilityObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          isInView = entry.isIntersecting;
          if (isInView) startAnimation();
          else stopAnimation();
        });
      },
      { threshold: 0.01 }
    );
    visibilityObserver.observe(aiStage);
  } else {
    isInView = true;
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopAnimation();
    else startAnimation();
  });

  function handleMotionPreferenceChange() {
    if (reducedMotionPreference.matches) {
      stopAnimation();
      resetPointerInteraction();
      pointerX = canvasWidth / 2;
      pointerY = canvasHeight / 2;
      pointerStrength = 0;
      drawNetwork(elapsed, 0);
    } else {
      startAnimation();
    }
  }

  if (typeof reducedMotionPreference.addEventListener === "function") {
    reducedMotionPreference.addEventListener("change", handleMotionPreferenceChange);
  } else {
    reducedMotionPreference.addListener(handleMotionPreferenceChange);
  }

  resizeNetwork();
}

function initializeHeroLottie() {
  const container = document.querySelector("[data-lottie]");
  if (!container) return;

  if (!window.lottie || typeof window.lottie.loadAnimation !== "function") {
    console.warn("Lottie is unavailable; showing the static hero animation fallback.");
    return;
  }

  const animation = window.lottie.loadAnimation({
    container: container,
    renderer: "svg",
    loop: true,
    autoplay: !reducedMotionPreference.matches,
    path: "src/animations/hero-signal.json",
    rendererSettings: { preserveAspectRatio: "xMidYMid meet" }
  });
  let isVisible = false;

  animation.addEventListener("DOMLoaded", function () {
    container.classList.add("is-lottie-ready");
    if (reducedMotionPreference.matches) animation.goToAndStop(0, true);
    else if (!isVisible) animation.pause();
  });
  animation.addEventListener("data_failed", function () {
    console.error("Could not load src/animations/hero-signal.json.");
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        isVisible = entry.isIntersecting;
        if (reducedMotionPreference.matches || !isVisible) animation.pause();
        else animation.play();
      });
    });
    observer.observe(container);
  } else if (!reducedMotionPreference.matches) {
    animation.play();
  }

  function handleMotionPreferenceChange() {
    if (reducedMotionPreference.matches) animation.goToAndStop(0, true);
    else if (isVisible || !("IntersectionObserver" in window)) animation.play();
  }

  if (typeof reducedMotionPreference.addEventListener === "function") {
    reducedMotionPreference.addEventListener("change", handleMotionPreferenceChange);
  } else {
    reducedMotionPreference.addListener(handleMotionPreferenceChange);
  }
}

const heroAiVisual = document.querySelector("[data-ai-visual]");
const heroAiStage = heroAiVisual ? heroAiVisual.querySelector("[data-ai-stage]") : null;
initializeNeuralNetwork(heroAiVisual, heroAiStage, heroAiStage, false);
initializeHeroLottie();

const aboutSection = document.getElementById("about");
const aboutNetworkStage = aboutSection ? aboutSection.querySelector("[data-about-network]") : null;
initializeNeuralNetwork(aboutSection, aboutNetworkStage, aboutSection, true);

let activeMagneticElement = null;
let magnetFrame = 0;
let magnetClientX = 0;
let magnetClientY = 0;

function resetMagneticElement(element) {
  if (!element) return;
  element.style.setProperty("--magnet-x", "0px");
  element.style.setProperty("--magnet-y", "0px");
}

document.addEventListener("pointermove", function (event) {
  if (event.pointerType === "touch" || reducedMotionPreference.matches) return;

  const magneticElement = event.target.closest("[data-magnetic]");
  if (activeMagneticElement && activeMagneticElement !== magneticElement) {
    resetMagneticElement(activeMagneticElement);
  }
  activeMagneticElement = magneticElement;
  if (!magneticElement) return;

  magnetClientX = event.clientX;
  magnetClientY = event.clientY;
  if (magnetFrame) return;

  magnetFrame = window.requestAnimationFrame(function () {
    if (!activeMagneticElement) {
      magnetFrame = 0;
      return;
    }

    const bounds = activeMagneticElement.getBoundingClientRect();
    const x = (magnetClientX - bounds.left - bounds.width / 2) / bounds.width;
    const y = (magnetClientY - bounds.top - bounds.height / 2) / bounds.height;
    activeMagneticElement.style.setProperty("--magnet-x", (x * 5).toFixed(1) + "px");
    activeMagneticElement.style.setProperty("--magnet-y", (y * 4).toFixed(1) + "px");
    magnetFrame = 0;
  });
});

document.addEventListener("pointerout", function (event) {
  const magneticElement = event.target.closest("[data-magnetic]");
  if (!magneticElement || magneticElement.contains(event.relatedTarget)) return;
  if (activeMagneticElement === magneticElement) activeMagneticElement = null;
  resetMagneticElement(magneticElement);
});

function trackFinePointer(element, onMove, onLeave) {
  let frame = 0;
  let clientX = 0;
  let clientY = 0;

  element.addEventListener("pointermove", function (event) {
    if (
      event.pointerType === "touch" ||
      !finePointerPreference.matches ||
      reducedMotionPreference.matches
    ) {
      return;
    }

    clientX = event.clientX;
    clientY = event.clientY;
    if (frame) return;

    frame = window.requestAnimationFrame(function () {
      frame = 0;
      const bounds = element.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      onMove({
        bounds: bounds,
        x: clientX - bounds.left,
        y: clientY - bounds.top,
        normalizedX: (clientX - bounds.left) / bounds.width,
        normalizedY: (clientY - bounds.top) / bounds.height
      });
    });
  });

  element.addEventListener("pointerleave", function () {
    if (frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }
    onLeave();
  });
}

if (heroTitle) {
  const magneticLetters = heroTitle.querySelectorAll(".hero-char-magnetic, .hero-gradient-word");
  let letterFrame = 0;
  let letterClientX = 0;
  let letterClientY = 0;

  function resetHeroLetters() {
    magneticLetters.forEach(function (letter) {
      const propertyPrefix = letter.classList.contains("hero-gradient-word")
        ? "--word-magnet-"
        : "--letter-magnet-";
      letter.style.setProperty(propertyPrefix + "x", "0px");
      letter.style.setProperty(propertyPrefix + "y", "0px");
    });
  }

  heroTitle.addEventListener("pointermove", function (event) {
    if (
      event.pointerType === "touch" ||
      !finePointerPreference.matches ||
      reducedMotionPreference.matches
    ) {
      return;
    }

    letterClientX = event.clientX;
    letterClientY = event.clientY;
    if (letterFrame) return;

    letterFrame = window.requestAnimationFrame(function () {
      letterFrame = 0;
      const radius = 72;
      magneticLetters.forEach(function (letter) {
        const bounds = letter.getBoundingClientRect();
        const deltaX = letterClientX - (bounds.left + bounds.width / 2);
        const deltaY = letterClientY - (bounds.top + bounds.height / 2);
        const distance = Math.hypot(deltaX, deltaY);
        const strength = Math.max(0, 1 - distance / radius);
        const propertyPrefix = letter.classList.contains("hero-gradient-word")
          ? "--word-magnet-"
          : "--letter-magnet-";
        letter.style.setProperty(
          propertyPrefix + "x",
          (deltaX * strength * 0.11).toFixed(2) + "px"
        );
        letter.style.setProperty(
          propertyPrefix + "y",
          (deltaY * strength * 0.11).toFixed(2) + "px"
        );
      });
    });
  });

  heroTitle.addEventListener("pointerleave", function () {
    if (letterFrame) {
      window.cancelAnimationFrame(letterFrame);
      letterFrame = 0;
    }
    resetHeroLetters();
  });
}

document.querySelectorAll(".project-card").forEach(function (card) {
  trackFinePointer(
    card,
    function (pointer) {
      const tiltX = (0.5 - pointer.normalizedY) * 3.2;
      const tiltY = (pointer.normalizedX - 0.5) * 3.2;
      card.style.setProperty("--project-tilt-x", tiltX.toFixed(2) + "deg");
      card.style.setProperty("--project-tilt-y", tiltY.toFixed(2) + "deg");
      card.style.setProperty("--project-spotlight-x", pointer.x.toFixed(1) + "px");
      card.style.setProperty("--project-spotlight-y", pointer.y.toFixed(1) + "px");
      card.style.setProperty("--project-spotlight-opacity", "1");
    },
    function () {
      card.style.setProperty("--project-tilt-x", "0deg");
      card.style.setProperty("--project-tilt-y", "0deg");
      card.style.setProperty("--project-spotlight-opacity", "0");
    }
  );
});

document.querySelectorAll(".experience-card").forEach(function (card) {
  trackFinePointer(
    card,
    function (pointer) {
      const edgeDistance = Math.min(
        pointer.normalizedX,
        1 - pointer.normalizedX,
        pointer.normalizedY,
        1 - pointer.normalizedY
      );
      const strength = 0.22 + Math.max(0, 1 - edgeDistance * 3) * 0.58;
      card.style.setProperty("--experience-glow-x", pointer.x.toFixed(1) + "px");
      card.style.setProperty("--experience-glow-y", pointer.y.toFixed(1) + "px");
      card.style.setProperty("--experience-border-opacity", strength.toFixed(2));
    },
    function () {
      card.style.setProperty("--experience-border-opacity", "0");
    }
  );
});

document.querySelectorAll(".expertise-list li").forEach(function (badge) {
  trackFinePointer(
    badge,
    function (pointer) {
      badge.style.setProperty("--badge-glow-x", pointer.x.toFixed(1) + "px");
      badge.style.setProperty("--badge-glow-y", pointer.y.toFixed(1) + "px");
      badge.classList.add("is-pointer-active");
    },
    function () {
      badge.classList.remove("is-pointer-active");
    }
  );
});

if (finePointerPreference.matches && !reducedMotionPreference.matches) {
  document.body.classList.add("pointer-effects-enabled");

  const cursorGlow = document.createElement("span");
  cursorGlow.className = "cursor-glow";
  cursorGlow.setAttribute("aria-hidden", "true");
  document.body.appendChild(cursorGlow);

  let cursorFrame = 0;
  let cursorX = 0;
  let cursorY = 0;

  document.addEventListener("pointermove", function (event) {
    if (event.pointerType === "touch" || reducedMotionPreference.matches) {
      cursorGlow.classList.remove("is-visible");
      return;
    }

    cursorX = event.clientX;
    cursorY = event.clientY;
    const target = event.target instanceof Element ? event.target : null;
    const interactiveTarget = target
      ? target.closest("a, button, input, textarea, select, [role='button']")
      : null;
    cursorGlow.classList.toggle("is-interactive", Boolean(interactiveTarget));
    cursorGlow.classList.toggle(
      "is-text",
      Boolean(target && target.closest("h1, h2, h3, p, .hero-char"))
    );

    if (cursorFrame) return;
    cursorFrame = window.requestAnimationFrame(function () {
      cursorFrame = 0;
      cursorGlow.style.setProperty("--cursor-x", cursorX.toFixed(1) + "px");
      cursorGlow.style.setProperty("--cursor-y", cursorY.toFixed(1) + "px");
      cursorGlow.classList.add("is-visible");
    });
  });

  document.addEventListener("pointerout", function (event) {
    if (!event.relatedTarget) cursorGlow.classList.remove("is-visible");
  });
  window.addEventListener("blur", function () {
    cursorGlow.classList.remove("is-visible");
  });
}

const aiNodes = document.querySelectorAll(".ai-node");
const aiStepDescription = document.getElementById("ai-step-description");

aiNodes.forEach(function (node) {
  node.addEventListener("click", function () {
    aiNodes.forEach(function (otherNode) {
      otherNode.setAttribute("aria-pressed", String(otherNode === node));
    });
    if (aiStepDescription) {
      aiStepDescription.textContent = node.dataset.aiDescription;
    }
  });
});
