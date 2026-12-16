// Counts the main number up from zero. The final text is already in the HTML.
const COUNT_MS = 700;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.querySelectorAll("[data-count]").forEach((element) => {
  const target = Number(element.dataset.count);
  if (reduceMotion || document.hidden) return;

  const startedAt = performance.now();
  function step(now) {
    const progress = Math.min(Math.max((now - startedAt) / COUNT_MS, 0), 1);
    const eased = 1 - (1 - progress) ** 3; // fast at first, slow at the end
    element.textContent = Math.round(target * eased).toLocaleString("en-US");
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
});
