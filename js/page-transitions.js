(() => {
  const body = document.body;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  body.classList.add("page-enter");
  requestAnimationFrame(() => body.classList.add("page-entered"));

  window.addEventListener("pageshow", () => {
    body.classList.remove("page-exit");
    body.classList.add("page-entered");
  });

  if (reducedMotion) return;

  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;

    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest("a[href]");
    if (!link || link.hasAttribute("download") ||
        (link.target && link.target !== "_self") ||
        link.relList.contains("external")) return;

    const destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin ||
        (destination.pathname === location.pathname &&
         destination.search === location.search &&
         destination.hash !== "")) return;

    event.preventDefault();
    body.classList.remove("page-entered");
    body.classList.add("page-exit");
    window.setTimeout(() => location.assign(destination.href), 240);
  });
})();
