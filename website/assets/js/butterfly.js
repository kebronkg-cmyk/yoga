/* Schmetterling – Flügelschlag & Flug
   Zwei Flügelhälften ihres Aquarell-Schmetterlings drehen sich in 3D um die Körperachse.
   Ruhe: langsames Öffnen/Schließen wie ein sitzender Falter. Flug: schnelles Flattern mit Gleitphasen. */
(function () {
  'use strict';
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IMG = (document.documentElement.getAttribute('data-assets') || 'assets/') + 'img/';
  /* Farbvariante je Seite, z. B. <html data-wings="-bunt"> auf der Kinderseite */
  var SET = document.documentElement.getAttribute('data-wings') || '';
  var all = [];
  var running = false;
  var last = 0;

  var MODES = {
    rest:    { freq: 0.32, amp: 46, base: 4,  tilt: 26 },
    idle:    { freq: 0.18, amp: 10, base: 2,  tilt: 18 },
    flutter: { freq: 5.6,  amp: 74, base: 2,  tilt: 38 },
    glide:   { freq: 1.2,  amp: 14, base: 22, tilt: 34 },
    still:   { freq: 0,    amp: 0,  base: 0,  tilt: 0 }
  };

  function build(el) {
    if (!el.querySelector('.wing')) {
      el.innerHTML = '<div class="bf-tilt">' +
        '<img class="wing l" src="' + IMG + 'fluegel-links' + SET + '.webp" alt="" draggable="false">' +
        '<img class="wing r" src="' + IMG + 'fluegel-rechts' + SET + '.webp" alt="" draggable="false">' +
        '</div>' + (el.hasAttribute('data-shadow') ? '<span class="bf-shadow" aria-hidden="true"></span>' : '');
    }
    return el;
  }

  function lerp(a, b, k) { return a + (b - a) * k; }

  function Butterfly(el, mode) {
    this.el = build(el);
    this.l = el.querySelector('.wing.l');
    this.r = el.querySelector('.wing.r');
    this.tilt = el.querySelector('.bf-tilt');
    this.shadow = el.querySelector('.bf-shadow');
    var m = MODES[mode || 'rest'];
    this.freq = m.freq; this.amp = m.amp; this.base = m.base; this.tiltV = m.tilt;
    this.target = m;
    this.phase = Math.random() * 6;
    this.visible = true;
    this.angle = 0;
    this.burstUntil = 0;
    all.push(this);
    var self = this;
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (e) { self.visible = e[0].isIntersecting; }, { rootMargin: '80px' });
      io.observe(el);
    }
    this.render(0);
    start();
  }

  Butterfly.prototype.set = function (mode) { this.target = MODES[mode] || MODES.rest; this.mode = mode; };

  /* kurzes Flattern, danach zurück in den vorherigen Modus */
  Butterfly.prototype.burst = function (ms) {
    var back = this.mode || 'rest';
    var self = this;
    this.set('flutter');
    clearTimeout(this._b);
    this._b = setTimeout(function () { self.set(back === 'flutter' ? 'rest' : back); }, ms || 900);
  };

  Butterfly.prototype.step = function (dt, now) {
    var k = Math.min(1, dt * 3.2);
    this.freq = lerp(this.freq, this.target.freq, k);
    this.amp = lerp(this.amp, this.target.amp, k);
    this.base = lerp(this.base, this.target.base, k);
    this.tiltV = lerp(this.tiltV, this.target.tilt, k * 0.6);
    this.phase += dt * this.freq * Math.PI * 2;
    // asymmetrischer Schlag: Aufschlag langsamer, Abschlag kräftiger
    var c = (1 - Math.cos(this.phase)) / 2;
    var shape = Math.pow(c, 1.35);
    // kleine organische Unruhe
    var wobble = Math.sin(now / 900 + this.phase * 0.13) * 2.2;
    this.angle = this.base + this.amp * shape + wobble * (this.amp / 74);
    this.render(this.angle);
  };

  Butterfly.prototype.render = function (a) {
    this.l.style.transform = 'rotateY(' + a.toFixed(2) + 'deg)';
    this.r.style.transform = 'rotateY(' + (-a).toFixed(2) + 'deg)';
    this.tilt.style.transform = 'rotateX(' + this.tiltV.toFixed(2) + 'deg)';
    if (this.shadow) this.shadow.style.opacity = (1 - a / 120).toFixed(3);
  };

  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    for (var i = 0; i < all.length; i++) {
      var b = all[i];
      if (b.visible || b.forced) b.step(dt, now);
    }
    if (running) requestAnimationFrame(loop);
  }
  function start() {
    if (RM || running) return;
    running = true; last = performance.now();
    requestAnimationFrame(loop);
  }

  /* Flug von Element A zu Element B entlang einer weichen Kurve */
  function flyTo(fromEl, toEl, opts) {
    opts = opts || {};
    var a = fromEl.getBoundingClientRect();
    var b = toEl.getBoundingClientRect();
    var wrap = document.createElement('div');
    wrap.className = 'bf-fly';
    wrap.setAttribute('aria-hidden', 'true');
    var inner = document.createElement('div');
    inner.className = 'bf';
    /* path 'viewer': der Falter fliegt erst auf uns zu (wird groß), dann hoch ins Logo */
    var viewer = opts.path === 'viewer';
    var peak = viewer ? (opts.peak || 6) : 1;
    var bw = a.width * peak, bh = a.height * peak;
    inner.style.setProperty('--bf-w', bw + 'px');
    wrap.appendChild(inner);
    document.body.appendChild(wrap);
    var bf = new Butterfly(inner, 'flutter');
    bf.forced = true;
    fromEl.style.visibility = 'hidden';

    var x0 = a.left + a.width / 2, y0 = a.top + a.height / 2;
    var x3 = b.left + b.width / 2, y3 = b.top + b.height / 2;
    var vw = window.innerWidth, vh = window.innerHeight;
    // Bogen: erst hoch und leicht zur Seite, dann in einer Schleife in die Ecke
    var x1 = x0 + vw * 0.10, y1 = y0 - vh * 0.42;
    var x2 = x3 + vw * 0.30, y2 = y3 + vh * 0.34;
    if (viewer) { x1 = x0 - vw * 0.10; y1 = y0 + vh * 0.10; x2 = x3 + vw * 0.36; y2 = y3 + vh * 0.42; }
    var s0 = 1 / peak, s3 = b.width / bw;
    var T = opts.duration || 3200;
    var t0 = performance.now();
    var px = x0, py = y0, head = 0;

    function bez(p0, p1, p2, p3, t) { var u = 1 - t; return u*u*u*p0 + 3*u*u*t*p1 + 3*u*t*t*p2 + t*t*t*p3; }
    function ease(t) { return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2; }

    return new Promise(function (resolve) {
      function frame(now) {
        var raw = Math.min(1, (now - t0) / T);
        var t = ease(raw);
        var x = bez(x0, x1, x2, x3, t);
        var y = bez(y0, y1, y2, y3, t);
        // Auf-und-Ab des Flatterflugs, klingt zur Landung aus
        var bob = Math.sin(raw * Math.PI * 7) * 14 * Math.sin(raw * Math.PI);
        y += bob;
        var dx = x - px, dy = y - py;
        if (Math.abs(dx) + Math.abs(dy) > .5) {
          var h = Math.atan2(dy, dx) * 180 / Math.PI + 90;
          if (h > 180) h -= 360;
          head = lerp(head, Math.max(-38, Math.min(38, h * 0.32)), 0.08);
        }
        px = x; py = y;
        var s = lerp(s0, s3, t);
        if (viewer) {
          var k = 0.3;
          s = raw < k ? lerp(s0, 1, 1 - Math.pow(1 - raw / k, 2)) : lerp(1, s3, ease((raw - k) / (1 - k)));
        }
        // Gleitphasen in der Mitte des Fluges
        if (raw > 0.38 && raw < 0.52) bf.set('glide'); else if (raw < 0.92) bf.set('flutter'); else bf.set('rest');
        wrap.style.transform = 'translate3d(' + (x - bw / 2).toFixed(1) + 'px,' + (y - bh / 2).toFixed(1) + 'px,0) rotate(' + (head * (1 - raw)).toFixed(2) + 'deg) scale(' + s.toFixed(4) + ')';
        wrap.style.transformOrigin = '50% 50%';
        if (raw < 1) requestAnimationFrame(frame);
        else {
          toEl.style.visibility = 'visible';
          var i = all.indexOf(bf); if (i > -1) all.splice(i, 1);
          wrap.remove();
          resolve();
        }
      }
      requestAnimationFrame(frame);
    });
  }

  window.Butterfly = Butterfly;
  window.Butterfly.flyTo = flyTo;
  window.Butterfly.reduced = RM;
})();
