function initializeRevealAnimations() {
  const elements = document.querySelectorAll("[data-reveal]");
  if (!elements.length) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    elements.forEach(element => element.classList.add("revealed"));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("revealed");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px" });

  elements.forEach((element, index) => {
    element.classList.add("reveal-init");
    element.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 70}ms`);
    observer.observe(element);
  });
}

function countNumber(element) {
  if (element.dataset.counted === "true") return;
  element.dataset.counted = "true";
  const target = Number(element.dataset.count);
  const decimals = Number(element.dataset.decimals || 0);
  const format = element.dataset.format;
  const duration = 1800;
  const start = performance.now();

  function update(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;

    if (format === "kplus") {
      const thousands = Math.round(value / 1000);
      element.textContent = `${thousands}K+`;
    } else {
      element.textContent = value.toFixed(decimals);
    }

    if (progress < 1) {
      requestAnimationFrame(update);
    } else if (format === "kplus") {
      element.textContent = "12K+";
    } else {
      element.textContent = target.toFixed(decimals);
    }
  }

  requestAnimationFrame(update);
}

function initializeCountAnimations() {
  const sections = document.querySelectorAll("[data-count-section]");
  if (!sections.length) return;
  const elements = [];
  sections.forEach(section => elements.push(...section.querySelectorAll("[data-count]")));

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    elements.forEach(element => {
      const target = Number(element.dataset.count);
      const decimals = Number(element.dataset.decimals || 0);
      element.textContent = element.dataset.format === "kplus" ? `${Math.round(target / 1000)}K+` : target.toFixed(decimals);
    });
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.querySelectorAll("[data-count]").forEach(countNumber);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.35 });

  sections.forEach(section => observer.observe(section));
}

document.querySelectorAll(".section-heading, .process-grid article, .category-card, .venue-card, .event-card, .footer-grid, .dashboard-panel, .stat-card")
  .forEach(element => {
    if (!element.hasAttribute("data-reveal")) element.setAttribute("data-reveal", "fade-up");
  });

window.addEventListener("scroll", () => {
  document.querySelector(".topbar")?.classList.toggle("scrolled", window.scrollY > 12);
}, { passive: true });

initializeRevealAnimations();
initializeCountAnimations();
