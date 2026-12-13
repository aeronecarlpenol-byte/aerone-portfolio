/* Give each existing project snapshot a restrained, pointer-led 3D tilt. */
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.work-pile').forEach(function (card) {
    let frame = 0;
    function reset() {
      cancelAnimationFrame(frame);
      card.style.removeProperty('--work-rx');
      card.style.removeProperty('--work-ry');
    }
    card.addEventListener('pointermove', function (event) {
      if (reduced.matches) return;
      const rect = card.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(function () {
        card.style.setProperty('--work-rx', ((.5 - y) * 9).toFixed(2) + 'deg');
        card.style.setProperty('--work-ry', ((x - .5) * 9).toFixed(2) + 'deg');
      });
    });
    card.addEventListener('pointerleave', reset);
    card.addEventListener('pointercancel', reset);
    card.addEventListener('blur', reset);
    reduced.addEventListener('change', reset);
  });
})();
