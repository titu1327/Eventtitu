(() => {
  const storageKey = "eventora-theme";
  let theme = "light";

  try {
    theme = localStorage.getItem(storageKey) === "dark" ? "dark" : "light";
  } catch (error) {
    console.error("Could not read the saved Eventora theme:", error);
  }

  const renderButtons = () => {
    document.querySelectorAll(".theme-toggle").forEach(button => {
      button.setAttribute("aria-label", "Switch theme");
      button.setAttribute("aria-pressed", String(theme === "dark"));
      button.innerHTML = `<i data-lucide="${theme === "dark" ? "sun" : "moon"}"></i>`;
    });
    if (window.lucide) window.lucide.createIcons();
  };

  const setTheme = nextTheme => {
    theme = nextTheme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(storageKey, theme);
    } catch (error) {
      console.error("Could not save the Eventora theme:", error);
    }
    renderButtons();
  };

  document.documentElement.dataset.theme = theme;
  window.EventoraTheme = {
    set: setTheme,
    toggle: () => setTheme(theme === "dark" ? "light" : "dark")
  };

  document.addEventListener("click", event => {
    if (event.target instanceof Element && event.target.closest(".theme-toggle")) {
      window.EventoraTheme.toggle();
    }
  });
  document.addEventListener("DOMContentLoaded", renderButtons, { once: true });
})();
