/* Fassung 5 · kleine Szenen ohne Bildfolgen */
(function () {
  'use strict';
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

  /* Verwandlung: Raupe → Kokon → Schmetterling. Der Falter öffnet die Flügel erst, wenn der Kokon da war. */
  var vw = document.querySelector('.verw');
  if (vw && !RM) {
    var st = [].slice.call(vw.querySelectorAll('.vw-st')), b3 = vw.querySelector('.vw-3');
    var s = null, running = false;
    var raw = function () {
      var r = vw.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return null;
      return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
    };
    var render = function (p) {
      var a1 = ease(seg(p, .02, .18)), a2 = ease(seg(p, .22, .4)), a3 = ease(seg(p, .44, .58));
      st[0].style.setProperty('--a', (a1 * (1 - .45 * a2)).toFixed(3));   /* die Raupe tritt zurück, wenn der Kokon kommt */
      st[1].style.setProperty('--a', (a2 * (1 - .45 * a3)).toFixed(3));
      st[2].style.setProperty('--a', a3.toFixed(3));
      b3.style.setProperty('--open', ease(seg(p, .5, .7)).toFixed(3));
      b3.style.setProperty('--fly', ease(seg(p, .74, .92)).toFixed(3));
      b3.classList.toggle('flap', p > .7);
      vw.style.setProperty('--vline', seg(p, .04, .62).toFixed(3));
      vw.style.setProperty('--vp', ease(seg(p, .5, .8)).toFixed(3));
      vw.style.setProperty('--foot', ease(seg(p, .62, .72)).toFixed(3));
      vw.style.setProperty('--claim', ease(seg(p, .76, .88)).toFixed(3));
    };
    var tick = function () {
      var v = raw();
      if (v == null) { running = false; return; }
      s = s == null ? v : s + (v - s) * .14; render(s);
      if (Math.abs(v - s) > .0005) requestAnimationFrame(tick); else { s = v; render(s); running = false; }
    };
    var kick = function () { if (!running) { running = true; requestAnimationFrame(tick); } };
    render(0); addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); kick();
  }
})();
