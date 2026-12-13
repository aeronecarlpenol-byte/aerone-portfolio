/* Aceternity-inspired 3D card motion for the portrait hero. */
(function () {
  const portrait = document.querySelector('.hero-portrait');
  if (!portrait) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      portrait.classList.toggle('is-in-view', entries[0].isIntersecting && !document.hidden);
    });
    observer.observe(portrait);
    document.addEventListener('visibilitychange', function () {
      portrait.classList.toggle('is-in-view', !document.hidden && portrait.getBoundingClientRect().bottom > 0 && portrait.getBoundingClientRect().top < innerHeight);
    });
  } else {
    portrait.classList.add('is-in-view');
  }
  if (!window.matchMedia('(pointer: fine)').matches) return;

  function reset() {
    cancelAnimationFrame(frame);
    portrait.style.removeProperty('--tilt-x');
    portrait.style.removeProperty('--tilt-y');
    portrait.style.removeProperty('--glow-x');
    portrait.style.removeProperty('--glow-y');
  }

  portrait.addEventListener('pointermove', function (event) {
    if (reduced.matches) return;
    const bounds = portrait.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(function () {
      portrait.style.setProperty('--tilt-x', ((.5 - y) * 11).toFixed(2) + 'deg');
      portrait.style.setProperty('--tilt-y', ((x - .5) * 11).toFixed(2) + 'deg');
      portrait.style.setProperty('--glow-x', (x * 100).toFixed(1) + '%');
      portrait.style.setProperty('--glow-y', (y * 100).toFixed(1) + '%');
    });
  });
  portrait.addEventListener('pointerleave', reset);
  portrait.addEventListener('pointercancel', reset);
  reduced.addEventListener('change', reset);
})();
