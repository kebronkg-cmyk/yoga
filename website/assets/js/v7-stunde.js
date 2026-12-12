/* Eine Stunde mit mir: Fläche und Fortschrittslinie folgen dem Scrollen durch die vier Phasen */
(function () {
  var sec = document.querySelector('[data-hour]');
  if (!sec) return;
  var steps = sec.querySelector('.y7-hour-steps');
  var items = steps ? steps.children : [];
  var ticking = false;
  function update() {
    ticking = false;
    var r = steps.getBoundingClientRect();
    var mid = window.innerHeight * 0.5;
    var p = (mid - r.top) / r.height;
    p = Math.max(0, Math.min(1, p));
    sec.style.setProperty('--p', p.toFixed(4));
    var phase = 1;
    for (var i = 0; i < items.length; i++) {
      if (items[i].getBoundingClientRect().top < mid) phase = i + 1;
    }
    /* nach der letzten Phase bleibt es Nacht, damit der Satz darunter ruhig steht */
    if (sec.dataset.phase !== String(phase)) sec.dataset.phase = phase;
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  sec.classList.add('is-live');
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
