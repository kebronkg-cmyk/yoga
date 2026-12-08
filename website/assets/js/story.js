/* Resilienz – „Das Kind mit der blauen Mütze“: scroll-gesteuerte Bilderbuch-Szenen */
(function () {
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var queued = false;
  var jobs = [];
  var run = function () { queued = false; jobs.forEach(function (f) { f(); }); };
  var tick = function () { if (!queued) { queued = true; requestAnimationFrame(run); } };

  /* Szenen, die beim Durchscrollen mitspielen: --p läuft von 0 (Szene kommt unten herein) bis 1 (verlässt oben) */
  var scenes = Array.prototype.slice.call(document.querySelectorAll('[data-scene]'));
  jobs.push(function () {
    var vh = window.innerHeight;
    scenes.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var p = RM ? 1 : clamp((vh - r.top) / (vh + r.height), 0, 1);
      el.style.setProperty('--p', p.toFixed(3));
      if (el.classList.contains('balance')) {
        /* wankt, bis die helfende Hand da ist */
        var help = clamp((p - 0.22) / 0.36, 0, 1);
        el.style.setProperty('--w', RM ? 0 : (Math.sin(p * 38) * 5.5 * (1 - help)).toFixed(2));
      }
      if (el.classList.contains('runway')) {
        /* rennt quer durchs Band, die beiden anderen hinterher */
        var x = RM ? 48 : -18 + p * 128;
        el.style.setProperty('--x', x.toFixed(2));
        el.style.setProperty('--bob', RM ? 0 : Math.abs(Math.sin(p * 46)).toFixed(3));
      }
    });
  });

  /* Mut: unser Kind geht mit echten Schritten herein und bleibt mit „Stopp“ vor dem schüchternen Kind stehen */
  var sec = document.querySelector('.story-mut');
  if (sec) {
    var hero = sec.querySelector('.sm-hero');
    var scene = sec.querySelector('.sm-scene');
    var LEG = 0.358;                 /* Beinlänge (Hüfte bis Sohle) in Figurhöhen */
    var A = 22 * Math.PI / 180;      /* halber Schrittwinkel */
    var STEP = 2 * LEG * Math.sin(A); /* Schrittlänge in Figurhöhen */
    jobs.push(function () {
      var r = sec.getBoundingClientRect(), tot = r.height - window.innerHeight;
      var p = RM ? 1 : clamp(-r.top / Math.max(1, tot), 0, 1);
      var mob = window.innerWidth <= 820;
      var x0 = mob ? -40 : -30, x1 = mob ? 23 : 38;
      var t = Math.min(1, p / 0.6), e = 1 - Math.pow(1 - t, 2.2);
      var left = x0 + (x1 - x0) * e;
      hero.style.left = left.toFixed(2) + '%';
      /* Beine an die zurückgelegte Strecke koppeln: der Standfuß bleibt am Boden */
      var h = hero.offsetHeight || 1;
      var dist = (left - x0) / 100 * scene.offsetWidth / h;
      var phi = Math.PI * dist / STEP;
      var th = Math.asin(Math.sin(A) * Math.cos(phi));
      var deg = th * 180 / Math.PI;
      hero.style.setProperty('--lf', (-deg).toFixed(2));
      hero.style.setProperty('--lb', deg.toFixed(2));
      hero.style.setProperty('--bob', (LEG * 100 * (1 - Math.cos(th))).toFixed(2));
      hero.classList.toggle('arrived', p > 0.62);
      sec.style.setProperty('--g', clamp((p - 0.62) / 0.28, 0, 1).toFixed(3));
      sec.classList.toggle('done', p > 0.86);
    });
  }

  window.addEventListener('scroll', tick, { passive: true });
  window.addEventListener('resize', tick);
  window.addEventListener('load', tick);
  run();

  /* Urkunde: Blatt antippen, Namen schreiben, die anderen Kinder klatschen */
  var kid = document.querySelector('.sc-kid');
  var input = document.getElementById('kind-name');
  var sheet = document.querySelector('.sc-sheet');
  if (kid && input) {
    input.addEventListener('focus', function () { sheet.classList.add('touched'); });
    var cheer = function () { kid.classList.toggle('cheer', input.value.trim().length > 1); };
    input.addEventListener('input', cheer);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); input.blur(); } });
  }
  var dlg = document.querySelector('.sc-dialog');
  var open = document.querySelector('.sc-open');
  if (dlg && open && dlg.showModal) {
    open.addEventListener('click', function () { dlg.showModal(); });
    dlg.querySelector('.sc-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  } else if (open) { open.hidden = true; }
})();
