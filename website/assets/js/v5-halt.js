/* Fassung 5 · Kapitel „Gleichgewicht“
   Er balanciert auf einem Baumstamm und wackelt immer stärker. Ein Kind kommt langsam heran,
   hebt den Arm in Etappen, die Hände treffen sich, er findet seinen Stand. Erst dann erscheint der Satz.
   Alle Maße in Quellpixeln (u): 900 u = Bildhöhe eines Kindes. */
(function () {
  'use strict';
  var sec = document.querySelector('.halt');
  if (!sec) return;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var A = (document.documentElement.getAttribute('data-assets') || 'assets/') + 'img/story/';
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var out = function (t, k) { return 1 - Math.pow(1 - t, k || 2); };

  /* Bildsätze: Leinwand w×h, Anker ax (Fußpunkt) */
  var SET = {
    'bal-held':    { dir: 'v5/', w: 701, h: 900, ax: .4954, n: 5 },
    'bal-held2':   { dir: 'v5/', w: 685, h: 900, ax: .5026, n: 3 },
    'bal-locken':  { dir: 'v5/', w: 537, h: 880, ax: .4808, n: 5 },
    'bal-locken2': { dir: 'v5/', w: 547, h: 880, ax: .4662, n: 3 },
    'g-locken':    { dir: 'v4/', w: 470, h: 860, ax: .4707, n: 6 }
  };
  var scene = sec.querySelector('.ht-scene'), stamm = sec.querySelector('.ht-stamm'), glow = sec.querySelector('.ht-glow');

  function Actor(frames, flip) {
    this.el = document.createElement('div'); this.el.className = 'ht-actor'; this.flip = flip; this.f = {}; this.cur = null;
    var self = this;
    frames.forEach(function (key) {
      var parts = key.split(':'), S = SET[parts[0]];
      var im = document.createElement('img'); im.alt = ''; im.decoding = 'async';
      im.src = A + S.dir + parts[0] + '-' + parts[1] + '.webp';
      self.el.appendChild(im); self.f[key] = { im: im, S: S };
    });
    scene.appendChild(this.el);
  }
  Actor.prototype.show = function (key, x, y, u, rot) {
    var F = this.f[key], S = F.S;
    if (this.cur !== key) { if (this.cur) this.f[this.cur].im.classList.remove('on'); F.im.classList.add('on'); this.cur = key; }
    var w = S.w * u, h = S.h * u;
    F.im.style.width = w + 'px'; F.im.style.height = h + 'px';
    F.im.style.transformOrigin = (S.ax * 100) + '% 100%';
    F.im.style.transform = 'translate3d(' + (x - S.ax * w).toFixed(1) + 'px,' + (y - h).toFixed(1) + 'px,0)' +
      (this.flip ? ' scaleX(-1)' : '') + (rot ? ' rotate(' + (this.flip ? -rot : rot).toFixed(2) + 'deg)' : '');
  };

  var boy = new Actor(['bal-held:1', 'bal-held:2', 'bal-held:3', 'bal-held:4', 'bal-held2:1', 'bal-held2:2', 'bal-held2:3'], false);
  var kid = new Actor(['g-locken:3', 'g-locken:4', 'g-locken:5', 'g-locken:6', 'bal-locken:2', 'bal-locken2:1', 'bal-locken2:2', 'bal-locken2:3'], true);
  stamm.after(kid.el);   /* das Kind geht VOR dem Stamm, der Junge steht darauf */
  scene.appendChild(boy.el);
  scene.appendChild(glow);

  /* Weltmaße (u) */
  var LOG_W = 1300, LOG_H = LOG_W * 594 / 1400, TOP = .415 * LOG_H;   /* Oberkante des Stamms */
  var BX = 468, BY = TOP;                 /* Standpunkt des Jungen */
  var KX = BX + 486, KY = BY + 151;       /* Endpunkt des Kindes: Hände treffen sich genau */
  var HAND = [BX + 240, BY - 523];        /* Ort der gefassten Hände */
  var WALK = [3, 4, 5, 6];

  var geo = {};
  function measure() {
    var w = scene.clientWidth, h = scene.clientHeight, mob = window.innerWidth < 760;
    var u = Math.min(w * (mob ? 1.12 : 1) / LOG_W, h / 1120);
    geo = { u: u, ox: (w - LOG_W * u) / 2 - (mob ? 0 : 0), oy: h - (LOG_H * .78) * u, w: w };
    stamm.style.width = LOG_W * u + 'px';
    stamm.style.transform = 'translate3d(' + geo.ox.toFixed(1) + 'px,' + geo.oy.toFixed(1) + 'px,0)';
  }

  function render(p) {
    var u = geo.u, X = function (v) { return geo.ox + v * u; }, Y = function (v) { return geo.oy + v * u; };

    /* — der Junge — */
    var bk, rot = 0;
    if (p < .06) { bk = 'bal-held:1'; rot = Math.sin(p * 60) * 1.2; }
    else if (p < .36) {
      var t = (p - .06) / .30, s = Math.sin(t * Math.PI * 2 * 3.2), amp = lerp(2.5, 8, t);
      rot = amp * s; bk = s < -.4 ? 'bal-held:2' : s > .4 ? 'bal-held:3' : 'bal-held:1';
    }
    else if (p < .45) { bk = 'bal-held2:1'; rot = Math.sin((p - .36) * 70) * lerp(6, 3, seg(p, .36, .45)); }
    else if (p < .52) { bk = 'bal-held:4'; rot = Math.sin((p - .45) * 60) * 2; }
    else if (p < .58) { bk = 'bal-held2:2'; rot = 1.2 * (1 - seg(p, .52, .58)); }
    else { bk = 'bal-held2:3'; var d = seg(p, .58, .7); rot = -1.4 * Math.exp(-d * 4) * Math.sin(d * 14) * (1 - d); }
    if (RM) { bk = 'bal-held2:3'; rot = 0; }
    boy.show(bk, X(BX), Y(BY), u, rot);

    /* — das Kind mit den Locken: kommt langsam, bleibt stehen, hebt den Arm in Etappen — */
    var kk, kx = KX, ky = KY;
    if (RM) kk = 'bal-locken2:3';
    else if (p < .42) {
      var q = seg(p, .17, .42), from = KX + 820, to = KX + 52;
      kx = lerp(from, to, out(q, 1.8));
      kk = 'g-locken:' + WALK[Math.floor(Math.max(0, kx - to) / (.2 * 860)) % 4];   /* Bild aus der Strecke: Füße rutschen nicht */
      if (q >= 1) kk = 'bal-locken:2';
    }
    else if (p < .47) { kx = KX + 52; kk = 'bal-locken:2'; }
    else if (p < .52) { kx = KX + 46; kk = 'bal-locken2:1'; }
    else if (p < .58) { kx = KX; kk = 'bal-locken2:2'; }
    else { kx = KX; kk = 'bal-locken2:3'; }
    kid.show(kk, X(kx), Y(ky), u, p >= .58 && !RM ? 1.5 * seg(p, .58, .64) : 0);
    kid.el.style.opacity = RM ? 1 : seg(p, .17, .2);

    /* — der Moment, in dem die Hände sich fassen: ein warmer Puls — */
    var g = RM ? 0 : seg(p, .575, .66);
    glow.style.transform = 'translate3d(' + X(HAND[0]).toFixed(1) + 'px,' + Y(HAND[1]).toFixed(1) + 'px,0) translate(-50%,-50%) scale(' + (.4 + g * 1.4).toFixed(3) + ')';
    glow.style.opacity = (g > 0 ? Math.sin(g * Math.PI) * .9 : 0).toFixed(3);

    sec.classList.toggle('ht-stable', RM || p > .64);
    sec.classList.toggle('ht-together', RM || p > .74);
  }

  var s = null, raw = 0, running = false;
  function prog() {
    var r = sec.getBoundingClientRect();
    if (r.bottom < -200 || r.top > innerHeight + 200) return null;
    return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
  }
  function tick() {
    var v = prog();
    if (v == null) { running = false; return; }
    raw = v; s = s == null || RM ? raw : s + (raw - s) * .14;
    render(s);
    if (Math.abs(raw - s) > .0005) requestAnimationFrame(tick); else { s = raw; render(s); running = false; }
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(tick); } }
  measure(); render(RM ? 1 : 0);
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', function () { measure(); s = null; kick(); });
  kick();
})();
