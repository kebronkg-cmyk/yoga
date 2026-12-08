/* Resilienz – neue Fassung: scroll-gesteuerte Bilderbuch-Szenen mit gehenden Kindern und Schaukeln.
   Alle Fortschrittswerte werden weich nachgeführt (kein Ruckeln beim Scrollen). */
(function () {
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var out = function (t, k) { return 1 - Math.pow(1 - t, k || 2); };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Gehen: Beinwinkel aus der zurückgelegten Strecke, damit der Standfuß nicht rutscht.
     k blendet die Bewegung ein/aus (0 = steht gerade). */
  function walk(el, distPx, deg, k) {
    var L = parseFloat(el.getAttribute('data-leg')) || .35;
    var A = (deg || 22) * Math.PI / 180, STEP = 2 * L * Math.sin(A);
    var d = distPx / (el.offsetHeight || 1);
    var th = Math.asin(Math.sin(A) * Math.sin(Math.PI * d / STEP)) * (k == null ? 1 : k);
    var g = th * 180 / Math.PI;
    el.style.setProperty('--lf', (-g).toFixed(2));
    el.style.setProperty('--lb', g.toFixed(2));
    el.style.setProperty('--bob', (L * 100 * (1 - Math.cos(th))).toFixed(2));
    return Math.abs(Math.sin(Math.PI * d / STEP));
  }

  /* Weiches Nachführen: jede Szene hat ein Ziel (raw) und einen geglätteten Wert (s) */
  var items = [];
  function scene(el, measure, render) { items.push({ el: el, measure: measure, render: render, s: null }); }
  var running = false;
  function frame() {
    var again = false;
    items.forEach(function (it) {
      var raw = it.measure(it.el);
      if (raw == null) return;
      if (it.s == null || RM) it.s = raw;
      else { it.s += (raw - it.s) * 0.16; if (Math.abs(raw - it.s) > 0.0004) again = true; else it.s = raw; }
      it.render(it.s, it.el);
    });
    if (again) requestAnimationFrame(frame); else running = false;
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
  var inView = function (el) { var r = el.getBoundingClientRect(); return r.bottom > -300 && r.top < window.innerHeight + 300; };
  var pass = function (el) { /* 0 = kommt unten herein, 1 = verlässt oben */
    if (!inView(el)) return null;
    var r = el.getBoundingClientRect(), vh = window.innerHeight;
    return RM ? 1 : clamp((vh - r.top) / (vh + r.height), 0, 1);
  };
  var sticky = function (el) {
    if (!inView(el)) return null;
    var r = el.getBoundingClientRect();
    return RM ? 1 : clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
  };

  /* einfache Szenen mit --p (Kreis, Intro-Landschaft …) */
  $$('[data-scene]').forEach(function (el) {
    scene(el, pass, function (p) { el.style.setProperty('--p', p.toFixed(3)); });
  });

  /* 2 · Allein: die drei gehen an ihm vorbei, ohne zu schauen */
  var a2 = $('.alone2');
  if (a2) {
    var st = $('.a2-stage', a2), gw = $$('.a2-group .wk', a2);
    scene(a2, pass, function (p) {
      var q = RM ? .82 : clamp((p - .18) / .62, 0, 1);
      var W = st.offsetWidth;
      gw.forEach(function (w, i) {
        var left = -16 + q * 132 - i * 7;
        w.style.left = left.toFixed(2) + '%';
        walk(w, (left + 40) / 100 * W, 21, RM ? 0 : 1);
      });
    });
  }

  /* 3 · Halt: das Lockenkind kommt herein, dann reicht es die Hand; das Wackeln hört auf */
  var bal = $('.balance');
  if (bal) {
    var hw = $('.help-walk', bal);
    scene(bal, pass, function (p) {
      var q = clamp((p - .14) / .36, 0, 1);
      var left = 100 - 62 * out(q, 1.6);
      if (hw) { hw.style.left = left.toFixed(2) + '%'; walk(hw, (100 - left) / 100 * bal.offsetWidth, 20, q < 1 ? 1 : 0); }
      bal.classList.toggle('arrived', q >= 1);
      bal.style.setProperty('--w', RM ? 0 : (Math.sin(p * 38) * 5.5 * (1 - q)).toFixed(2));
    });
  }

  /* 4 · Mitmachen: vier Kinder in einer Reihe, mit kleinen Hüpfern */
  var row = $('.row4');
  if (row) {
    var rw = $$('.wk', row);
    scene(row, pass, function (p) {
      var base = RM ? 32 : -44 + p * 150, W = row.offsetWidth;
      rw.forEach(function (w, i) {
        var left = base + (3 - i) * 10.5;
        w.style.left = left.toFixed(2) + '%';
        var s = walk(w, (left + 60) / 100 * W + i * 37, 26, RM ? 0 : 1);
        w.style.setProperty('--hop', RM ? 0 : (s * 2.2).toFixed(2));
      });
    });
  }

  /* 6 · Mut in vier Takten: hereingehen – „Stopp“ – die Gruppe geht, sie richtet sich auf – zusammen hinaus */
  var sec = $('.story-mut');
  if (sec) {
    var sc = $('.sm-scene', sec), held = $('.sm-held2', sec), hwk = $('.h-walk', sec);
    var grp = $$('.sm-group .wk', sec), zw = $('.z-walk', sec);
    scene(sec, sticky, function (p) {
      var mob = window.innerWidth <= 820, W = sc.offsetWidth;
      var x0 = mob ? -36 : -30, x1 = mob ? 27 : 38, zx = mob ? 10.5 : 29;
      var gx = mob ? [60, 72, 84] : [58, 66, 74];
      /* Takt 1: hereingehen */
      var t1 = clamp(p / .28, 0, 1), left = x0 + (x1 - x0) * out(t1, 2.2);
      /* Takt 4: zusammen hinaus */
      var t4 = clamp((p - .66) / .3, 0, 1), go = p > .66;
      if (go) left = x1 + (mob ? 46 : 36) * ease(t4);
      held.style.left = left.toFixed(2) + '%';
      var moving = (p < .28) || go;
      walk(hwk, (left - x0) / 100 * W, 22, moving ? 1 : 0);
      held.classList.toggle('arrived', p >= .28 && !go);
      held.classList.toggle('go', go);
      /* Takt 2: „Stopp“, der kleine Falter setzt sich auf seine Schulter */
      sec.classList.toggle('perch', p > .34);
      sec.classList.toggle('done', p > .4);
      /* Takt 3: die Gruppe dreht ab und geht; sie richtet sich auf */
      var t3 = clamp((p - .42) / .22, 0, 1);
      grp.forEach(function (w, i) {
        var gl = gx[i] + ease(t3) * (mob ? 62 : 52) + i * t3 * 4;
        w.style.left = gl.toFixed(2) + '%';
        walk(w, (gl - gx[i]) / 100 * W, 20, t3 > 0 && t3 < 1 ? 1 : 0);
        w.style.opacity = (1 - clamp((t3 - .55) / .45, 0, 1)).toFixed(3);
      });
      sec.classList.toggle('up', p > .56);
      sec.classList.toggle('go', go);
      if (zw) {
        var zl = zx + (left - x1);
        zw.style.left = zl.toFixed(2) + '%';
        walk(zw, (zl - zx) / 100 * W + 20, 20, go ? 1 : 0);
      }
    });
  }

  /* 7 · Zusammen schaukeln: Pendel im gleichen Takt, der Schwung wächst beim Scrollen */
  var s2 = $('.s2');
  if (s2) {
    var pend = $$('.pend', s2), amp = 0, t0 = performance.now(), loop = false;
    scene(s2, pass, function (p) { amp = RM ? 0 : 4 + 13 * clamp((p - .12) / .45, 0, 1); if (!loop) { loop = true; requestAnimationFrame(swing); } });
    var swing = function (now) {
      if (!inView(s2)) { loop = false; return; }
      var a = RM ? -8 : amp * Math.sin((now - t0) / 2900 * 2 * Math.PI);
      if (a > 0) a *= .7; /* gezeichnete Pose = Vorwärtsschwung: nach hinten weniger weit */
      pend.forEach(function (el) { el.style.setProperty('--a', a.toFixed(2)); });
      requestAnimationFrame(swing);
    };
    if (RM) pend.forEach(function (el) { el.style.setProperty('--a', 14); });
  }

  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);
  window.addEventListener('load', kick);
  frame();

  /* Urkunde: Blatt antippen, Namen schreiben, die anderen Kinder klatschen */
  var kid = $('.sc-kid'), input = document.getElementById('kind-name'), sheet = $('.sc-sheet');
  if (kid && input) {
    input.addEventListener('focus', function () { sheet.classList.add('touched'); });
    input.addEventListener('input', function () { kid.classList.toggle('cheer', input.value.trim().length > 1); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); input.blur(); } });
  }
  var dlg = $('.sc-dialog'), open = $('.sc-open');
  if (dlg && open && dlg.showModal) {
    open.addEventListener('click', function () { dlg.showModal(); });
    dlg.querySelector('.sc-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  } else if (open) { open.hidden = true; }
})();
