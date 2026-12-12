/* Resilienz – Fassung 4.
   Figuren sind gemalte Einzelbild-Folgen (Gehzyklus, Drehung, Aufrichten, Schaukeln).
   Es ist immer genau ein Bild einer Figur sichtbar: harte Bildwechsel, keine Überblendung zweier Beinpaare.
   Mut und Schaukel sind eine einzige Kamerafahrt (.reise): Schulhof → gemeinsamer Weg → Baum mit zwei Schaukeln. */
(function () {
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var out = function (t, k) { return 1 - Math.pow(1 - t, k || 2); };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var IMG = (document.documentElement.getAttribute('data-assets') || 'assets/') + 'img/story/v4/';

  /* Bildsätze: Leinwand w×h (Quellpixel, alle im selben Maßstab: Mütze ≈ 190 px), Anker ax/ay, Bildzahl */
  var SETS = {
    'held':      { w: 579, h: 900,  ax: .4407, n: 11 },
    'zopf':      { w: 415, h: 860,  ax: .4392, n: 4 },
    'g-pony':    { w: 622, h: 860,  ax: .5706, n: 6 },
    'g-kurz':    { w: 472, h: 860,  ax: .4605, n: 6 },
    'g-locken':  { w: 470, h: 860,  ax: .4707, n: 6 },
    'walk-paar': { w: 700, h: 900,  ax: .445,  n: 4 },
    'umarmung':  { w: 371, h: 900,  ax: .5,    n: 0 },
    'sw-zopf':   { w: 746, h: 1629, ax: .5, ay: 0, n: 3 },
    'swx-held':  { w: 820, h: 2057, ax: .5, ay: 0, n: 3 },
    'leer-zopf': { w: 746, h: 1569, ax: .5, ay: 0, n: 0 },
    'leer-held': { w: 820, h: 1965, ax: .5, ay: 0, n: 0 }
  };
  /* Gehzyklus: welche Bilder, in welcher Reihenfolge */
  var CYCLE = { 'held': [1, 2, 3, 4], 'walk-paar': [1, 2, 3, 4], 'g-pony': [3, 4, 5, 6], 'g-kurz': [3, 4, 5, 6], 'g-locken': [3, 4, 5, 6] };

  function Sprite(el, name) {
    var S = SETS[name]; this.el = el; this.S = S; this.name = name; this.cur = -1; this.imgs = [];
    el.classList.add('sp'); el.style.setProperty('--ar', S.w + '/' + S.h); el.style.setProperty('--ax', S.ax); el.style.setProperty('--ay', S.ay == null ? 1 : S.ay);
    var n = S.n || 1;
    for (var i = 1; i <= n; i++) {
      var im = document.createElement('img');
      im.src = IMG + (S.n ? name + '-' + i : name) + '.webp'; im.alt = ''; im.decoding = 'async';
      el.appendChild(im); this.imgs.push(im);
    }
    this.frame(1);
  }
  Sprite.prototype.frame = function (i) {
    i = Math.max(1, Math.min(this.imgs.length, i | 0));
    if (i === this.cur) return;
    if (this.cur > 0) this.imgs[this.cur - 1].classList.remove('on');
    this.imgs[i - 1].classList.add('on'); this.cur = i;
  };
  /* Gehen: Bild aus der zurückgelegten Strecke – der Standfuß rutscht nicht, egal wie schnell gescrollt wird */
  Sprite.prototype.walk = function (distPx, heightPx) {
    var c = CYCLE[this.name], stride = .2 * heightPx;
    var k = Math.floor(Math.abs(distPx) / stride) % 4;
    this.frame(c[k]);
  };
  /* Kamera-Modus: Ankerpunkt auf Bildschirmpunkt (x,y), Zoom k, gespiegelt, gedreht */
  Sprite.prototype.size = function (hpx) { this.W = this.S.w / 900 * hpx; this.H = this.S.h / 900 * hpx; this.el.style.width = this.W + 'px'; this.el.style.height = this.H + 'px'; };
  Sprite.prototype.at = function (x, y, k, flip, rot) {
    var ay = this.S.ay == null ? 1 : this.S.ay;
    this.el.style.transform = 'translate3d(' + (x - this.S.ax * this.W).toFixed(1) + 'px,' + (y - ay * this.H).toFixed(1) + 'px,0) scale(' + (flip ? -k : k).toFixed(4) + ',' + k.toFixed(4) + ')' + (rot ? ' rotate(' + rot.toFixed(2) + 'deg)' : '');
  };
  Sprite.prototype.show = function (v, fade) {
    /* ohne fade: harter Schnitt (Bildfolge); mit fade: kurze Überblendung (nur beim Hinsetzen auf die Schaukel) */
    if (this.op === v && this.fd === !!fade) return;
    this.el.style.transition = fade ? 'opacity .35s ease' : 'none';
    this.el.style.opacity = v; this.op = v; this.fd = !!fade;
  };

  /* Weiches Nachführen (wie Fassung 3) */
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
  var inView = function (el, m) { var r = el.getBoundingClientRect(); m = m == null ? 300 : m; return r.bottom > -m && r.top < window.innerHeight + m; };
  var pass = function (el) {
    if (!inView(el)) return null;
    var r = el.getBoundingClientRect(), vh = window.innerHeight;
    return RM ? 1 : clamp((vh - r.top) / (vh + r.height), 0, 1);
  };
  var sticky = function (el) {
    if (!inView(el, 0)) return null;
    var r = el.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
  };

  $$('[data-scene]').forEach(function (el) { scene(el, pass, function (p) { el.style.setProperty('--p', p.toFixed(3)); }); });
  var mk = function (el) { return new Sprite(el, el.getAttribute('data-sp')); };

  /* 2 · Allein: die drei gehen hinten vorbei, ohne zu schauen (echter Gehzyklus) */
  var a2 = $('.alone2');
  if (a2) {
    var st = $('.a2-stage', a2), ga = $$('.a2-group .sp', a2).map(mk);
    scene(a2, pass, function (p) {
      var q = RM ? .82 : clamp((p - .18) / .62, 0, 1), W = st.offsetWidth;
      ga.forEach(function (s, i) {
        var left = -16 + q * 132 - i * 8.5;
        s.el.style.left = left.toFixed(2) + '%';
        s.walk((left + 40) / 100 * W + i * 31, s.el.offsetHeight);
      });
    });
  }

  /* 3 · Halt: das Lockenkind kommt herein, dann reicht es die Hand */
  var bal = $('.balance');
  if (bal) {
    var hwEl = $('.help-walk', bal), hw = hwEl ? mk(hwEl) : null;
    scene(bal, pass, function (p) {
      var q = clamp((p - .14) / .36, 0, 1);
      var left = 100 - 62 * out(q, 1.6);
      if (hw) { hwEl.style.left = left.toFixed(2) + '%'; if (q < 1) hw.walk((100 - left) / 100 * bal.offsetWidth, hwEl.offsetHeight); else hw.frame(4); }
      bal.classList.toggle('arrived', q >= 1);
      bal.style.setProperty('--w', RM ? 0 : (Math.sin(p * 38) * 5.5 * (1 - q)).toFixed(2));
    });
  }

  /* 4 · Mitmachen: vier Kinder gehen zusammen, er in der Mitte */
  var row = $('.row4');
  if (row) {
    var rw = $$('.sp', row).map(mk);
    scene(row, pass, function (p) {
      var base = RM ? 32 : -44 + p * 150, W = row.offsetWidth;
      rw.forEach(function (s, i) {
        var left = base + (3 - i) * 11;
        s.el.style.left = left.toFixed(2) + '%';
        s.walk((left + 60) / 100 * W + i * 47, s.el.offsetHeight);
      });
    });
  }

  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);
  window.addEventListener('load', kick);
  frame();

  /* ═══ 6 + 7 · Die Reise ═══════════════════════════════════════════════════════════
     Welt-Einheiten: Kind (stehend, er) = 46 Einheiten hoch; y = Höhe über dem Boden.
     Drehbuch (p = Scrollfortschritt der Szene):
       .00 Die Gruppe lacht über sie (zu ihr gewandt), sie steht geknickt da.
       .03 Er kommt von links, geht hinter ihr vorbei.        .17 Er bleibt stehen – „Stopp“, Arm ausgestreckt.
       .21 Der Falter fliegt herein und setzt sich auf seine Schulter.
       .26 Die Gruppe dreht sich weg …                         .30 … und geht nach rechts aus dem Bild.
       .33 Er lässt den Arm sinken, dreht sich zu ihr um.     .39 Sie hebt den Kopf, richtet sich auf.
       .46 Er geht zu ihr.  .55 Beide öffnen die Arme.        .61 Umarmung. Der Falter hüpft zu ihr hinüber.
       .69 Hand in Hand gehen sie los – die Kamera folgt, zieht auf, der Schulhof wird zum Abendlicht.
       .83 Der Falter löst sich von ihrer Schulter, fliegt voraus zum Ast.
       .90 Sie setzen sich auf die Schaukeln.                 .92 Sie schaukeln im gleichen Takt, immer höher. */
  var R = $('.reise');
  if (!R) return;
  var stage = $('.sm-stage', R), near = $('.jr-near', R), copy = $('.sm-copy', R);
  var hof = $('.jr-hof', R), abend = $('.jr-abend', R);
  function add(name, cls) { var d = document.createElement('div'); if (cls) d.className = cls; near.appendChild(d); return new Sprite(d, name); }
  var baum = document.createElement('img'); baum.src = IMG + 'baum-seite.webp'; baum.alt = ''; baum.className = 'jr-o'; near.appendChild(baum);
  var leerZ = add('leer-zopf'), leerH = add('leer-held');
  var swZ = add('sw-zopf'), swH = add('swx-held');
  [leerZ, leerH, swZ, swH].forEach(function (s) { s.el.style.opacity = 0; s.op = 0; });
  var grp = [add('g-pony', 'jr-laugh'), add('g-kurz', 'jr-laugh l2'), add('g-locken', 'jr-laugh l3')];
  var held = add('held'), zopf = add('zopf');
  var hug = add('umarmung'), paar = add('walk-paar');
  /* Falter: 1 sitzt (Seitenansicht, Flügel zu), 4 Abschlag (Seitenansicht) – im Flug abwechselnd */
  var fal = document.createElement('div'); fal.className = 'jr-falter'; near.appendChild(fal);
  var fims = [1, 2, 3, 4].map(function (i) { var im = document.createElement('img'); im.src = IMG + 'falter-' + i + '.webp'; im.alt = ''; fal.appendChild(im); return im; });
  var fcur = -1;
  function falFrame(i) { if (i === fcur) return; if (fcur >= 0) fims[fcur].classList.remove('on'); fims[i].classList.add('on'); fcur = i; }

  /* Wo der Falter sitzt (Anteil der Leinwand) je Bild: auf seiner Mütze, später auf ihrem Scheitel.
     (Auf der Schulter verdeckte er in der Seitenansicht immer Kinn oder Nacken.) */
  var SH = { held: [0, [.481, .052], [.463, .038], [.454, .039], [.469, .047], [.434, .051], [.373, .053], [.358, .043], [.460, .039], [.426, .057], [.421, .038], [.545, .048]],
             paar: [0, [.20, .105], [.235, .097], [.207, .098], [.217, .10]], hug: [.36, .165] };
  /* Baum: Aufhängepunkte am Ast (Anteile des Baumbilds), Boden bei 88 % */
  var TREE = { ar: 1700 / 949, ground: .88, g: [.50, .46], h: [.60, .36], perch: [.545, .405] };
  var L = {};

  function layout() {
    var vw = stage.clientWidth, vh = stage.clientHeight, mob = vw <= 820;
    var cb = copy.getBoundingClientRect().bottom - stage.getBoundingClientRect().top;
    L.mob = mob; L.vw = vw; L.vh = vh;
    L.gy = vh * (mob ? .9 : .91);
    L.pos = mob ? { girl: 0, stop: 27, g: [55, 65, 75] } : { girl: 0, stop: 34, g: [69, 85, 101] };
    /* Handy: die Gruppe steht etwas weiter hinten (kleiner, höher) – so passt die ganze Szene in die Breite */
    L.gk = mob ? .84 : 1; L.gz = mob ? 5 : 0;
    var span = (L.pos.g[2] + 17 * L.gk) - (L.pos.girl - 13);
    L.u = Math.max(1.6, Math.min((L.gy - cb - 18) / 60, vw / (span + (mob ? 8 : 44))));
    L.cc = ((L.pos.girl - 13) + (L.pos.g[2] + 17 * L.gk)) / 2;
    L.H = 46 * L.u;
    [leerZ, leerH, swZ, swH, held, zopf, hug, paar].concat(grp).forEach(function (s) { s.size(L.H); });
    /* Baum so groß, dass ihre Schaukel (Seil 75 Einheiten) knapp über dem Boden endet */
    L.th = (75.3 + 14.8) / (TREE.ground - TREE.g[1]);
    L.tw = L.th * TREE.ar;
    L.pairStart = 7.5; L.D = mob ? 250 : 300;
    L.xc = L.pairStart + L.D + 1;                       /* Mitte zwischen den Schaukeln */
    L.xg = L.xc - (TREE.h[0] - TREE.g[0]) * L.tw / 2; L.xh = L.xg + (TREE.h[0] - TREE.g[0]) * L.tw;
    L.tx = L.xg - TREE.g[0] * L.tw;                     /* linke Kante des Baums */
    L.yg = (TREE.ground - TREE.g[1]) * L.th; L.yh = (TREE.ground - TREE.h[1]) * L.th;
    L.sEnd = mob ? .56 : .7; L.camEnd = L.xc - (mob ? 24 : 6);
    L.fh = .13 * L.H;                                   /* Falter-Höhe */
    fal.style.height = L.fh + 'px'; fal.style.width = (L.fh * 212 / 260) + 'px';
    baum.style.width = (L.tw * L.u) + 'px'; baum.style.height = (L.th * L.u) + 'px';
    var bh = 150 * L.u; [hof, abend].forEach(function (im) { im.style.height = bh + 'px'; im.style.width = (bh * 1800 / 764) + 'px'; });
  }

  var sp = null, live = false, t0 = performance.now(), hop = { key: '', t: 0 };
  function kick2() {}
  function render(p, now) {
    var u = L.u, P = L.pos;
    /* Kinder erst zeigen, wenn die Bühne steht (sonst blitzen sie beim Hereinscrollen kurz auf) */
    near.style.opacity = seg(p, .004, .035).toFixed(3);
    /* Kamera */
    var tw = seg(p, .69, .9), ew = ease(tw);
    /* die Kamera rückt mit ihm zu ihr hinüber, dann folgt sie den beiden zum Baum */
    var xm = lerp(L.cc, L.pos.girl + (L.mob ? 16 : 22), ease(seg(p, .45, .64)));
    var k = lerp(1, L.sEnd, ew), xf = lerp(xm, L.camEnd, ew);
    var SX = function (X) { return L.vw / 2 + (X - xf) * u * k; };
    var SY = function (Y) { return L.gy - Y * u * k; };
    var half = L.vw / 2 / (u * k);

    /* Hintergrund: Schulhof → Abendhimmel, leichte Parallaxe */
    var bh = 150 * u, bw = bh * 1800 / 764, fk = Math.pow(k, .35);
    var fy = L.gy - .8 * bh;
    hof.style.transform = 'translate3d(' + (L.vw / 2 - bw / 2 - (xf - L.cc) * u * .3).toFixed(1) + 'px,' + fy.toFixed(1) + 'px,0) scale(' + fk.toFixed(4) + ')';
    abend.style.transform = 'translate3d(' + (L.vw / 2 - bw / 2 - (xf - L.camEnd) * u * .3).toFixed(1) + 'px,' + fy.toFixed(1) + 'px,0) scale(' + fk.toFixed(4) + ')';
    hof.style.opacity = (1 - seg(p, .72, .86)).toFixed(3);
    abend.style.opacity = seg(p, .72, .88).toFixed(3);

    /* Baum + leere Schaukeln: tauchen auf, während die Kamera näher kommt */
    var treeOp = seg(p, .69, .765);
    baum.style.opacity = treeOp.toFixed(3);
    baum.style.transform = 'translate3d(' + SX(L.tx).toFixed(1) + 'px,' + SY(TREE.ground * L.th).toFixed(1) + 'px,0) scale(' + k.toFixed(4) + ')';
    var seated = p > .9;
    leerZ.show(seated ? 0 : treeOp, seated); leerH.show(seated ? 0 : treeOp, seated);
    leerZ.at(SX(L.xg), SY(L.yg), k, false, 0); leerH.at(SX(L.xh), SY(L.yh), k, false, 0);

    /* Gruppe: lacht – dreht sich weg – geht */
    P.g.forEach(function (gx, i) {
      var s = grp[i], tt = .26 + i * .012, tw0 = .3 + i * .016;
      var w = seg(p, tw0, tw0 + .15), X = gx + out(w, 1.4) * (half * 2 + 40);
      if (p < tt) { s.frame(1); s.el.classList.add('jr-laugh'); }
      else if (p < tw0) { s.frame(2); s.el.classList.remove('jr-laugh'); }
      else { s.walk((X - gx) * u, L.H); s.el.classList.remove('jr-laugh'); }
      s.at(SX(X), SY(L.gz), k * L.gk, false, 0); s.show(w < 1 ? 1 : 0);
    });

    /* Er */
    var hx, hflip = false, hf;
    var startX = L.cc - L.vw / 2 / u - 22;
    if (p < .17) { var wi = seg(p, .03, .17); hx = lerp(startX, P.stop, out(wi, 1.7)); hf = 0; held.walk((hx - startX) * u, L.H); }
    else if (p < .33) { hx = P.stop; hf = p < .182 ? 5 : p < .196 ? 6 : 7; }
    else if (p < .46) { hx = P.stop; hf = p < .37 ? 8 : p < .40 ? 9 : 10; }
    else if (p < .55) { var wb = seg(p, .46, .55); hx = lerp(P.stop, P.girl + 15, ease(wb)); hflip = true; hf = 0; held.walk((P.stop - hx) * u + 1, L.H); if (wb >= 1) hf = 10; }
    else { hx = lerp(P.girl + 15, P.girl + 12.6, ease(seg(p, .575, .61))); hf = 11; }
    if (hf) held.frame(hf);
    held.at(SX(hx), SY(0), k, hflip, 0);

    /* Sie */
    var zx = P.girl + 1.4 * ease(seg(p, .575, .61));
    zopf.frame(p < .39 ? 1 : p < .43 ? 2 : p < .555 ? 3 : 4);
    zopf.at(SX(zx), SY(0), k, false, 0);

    /* Umarmung und Hand in Hand – kurze Überblendung, danach wieder nur je ein Bild */
    var hugOn = p >= .61 && p < .685, pairOn = p >= .685 && !seated;
    held.show(p < .61 ? 1 : 0); zopf.show(p < .61 ? 1 : 0);
    hug.show(hugOn ? 1 : 0); paar.show(pairOn ? 1 : 0, seated);
    var hugX = (zx + hx) / 2 + .3;
    hug.at(SX(hugX), SY(0), k, false, 0);
    var pw = seg(p, .69, .9), px = L.pairStart + L.D * ease(pw);
    if (pw > 0 && pw < 1) paar.walk((px - L.pairStart) * u, L.H); else paar.frame(pw >= 1 ? 2 : 2);
    paar.at(SX(px), SY(0), k, false, 0);

    /* Schaukeln */
    swZ.show(seated ? 1 : 0, true); swH.show(seated ? 1 : 0, true);
    var amp = RM ? 0 : 3 + 17 * seg(p, .92, .99);
    var A = amp * Math.sin((now - t0) / 2800 * 2 * Math.PI);
    if (!seated) A = 0;
    var fr = Math.abs(A) < Math.max(7, amp * .45) ? 2 : A > 0 ? 1 : 3;
    swZ.frame(fr); swH.frame(fr);
    swZ.at(SX(L.xg), SY(L.yg), k, false, A); swH.at(SX(L.xh), SY(L.yh), k, false, A);

    /* Falter */
    var fpos = null, fflip = false, rest = false;
    /* Bildschirmpunkt eines Leinwandpunkts (fx,fy) einer Figur, deren Anker bei Welt-X auf dem Boden steht */
    var pt = function (s, c, X, flip) { return [SX(X) + (c[0] - s.S.ax) * s.W * k * (flip ? -1 : 1), L.gy - (1 - c[1]) * s.H * k]; };
    var onHeld = function () { return pt(held, SH.held[held.cur], hx, hflip); };
    var onPaar = function () { return pt(paar, SH.paar[paar.cur], px, false); };
    var onHug = function () { return pt(hug, SH.hug, hugX, false); };
    var branch = [SX(L.tx + TREE.perch[0] * L.tw), SY((TREE.ground - TREE.perch[1]) * L.th)];
    function fly(a, b, t, lift) {
      var e = ease(t), x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e) - Math.sin(Math.PI * t) * lift;
      x += Math.sin(now / 260) * 4 * Math.sin(Math.PI * t); y += Math.cos(now / 190) * 5 * Math.sin(Math.PI * t);
      return [x, y];
    }
    var flapping = false, carrier = null, key = '';
    if (p >= .21 && p < .27) { var from = [L.vw + 40, L.gy - 1.7 * L.H * k]; fpos = fly(from, onHeld(), seg(p, .21, .27), L.H * .5 * k); flapping = true; fflip = false; }
    else if (p >= .27 && p < .61) { fpos = onHeld(); rest = true; fflip = hflip || hf === 10 || hf === 11; carrier = [SX(hx), L.gy]; key = 'h' + held.cur; }
    else if (p >= .61 && p < .655) { fpos = fly(pt(held, SH.held[11], hx, false), onHug(), seg(p, .615, .655), L.H * .25 * k); flapping = p < .652; fflip = true; rest = !flapping; }
    else if (p >= .655 && p < .685) { fpos = onHug(); rest = true; fflip = false; }
    else if (p >= .685 && p < .83) { fpos = onPaar(); rest = true; carrier = [SX(px), L.gy]; key = 'p' + paar.cur; }
    else if (p >= .83 && p < .91) { var t = seg(p, .83, .91); var pp = onPaar(); fpos = fly(pp, branch, t, L.H * .9 * k); flapping = t < .985; fflip = branch[0] < pp[0]; rest = !flapping; }
    else if (p >= .91) { fpos = branch; rest = true; }
    if (fpos) {
      /* wechselt die Figur unter ihm das Bild (Drehen, Schritt), hüpft der Falter mit ein paar Flügelschlägen zum neuen Schulterpunkt */
      if (carrier) {
        var rel = [fpos[0] - carrier[0], fpos[1] - carrier[1]];
        if (hop.key && key !== hop.key && key[0] === hop.key[0]) { hop.from = hop.rel; hop.t = now; }
        hop.key = key;
        var ht = (now - hop.t) / 260;
        if (hop.from && ht < 1) {
          var e2 = ease(ht);
          rel = [lerp(hop.from[0], rel[0], e2), lerp(hop.from[1], rel[1], e2) - Math.sin(Math.PI * ht) * L.H * .05];
          flapping = true; rest = false; kick2();
        }
        hop.rel = rel; fpos = [carrier[0] + rel[0], carrier[1] + rel[1]];
      } else hop.key = '';
      fal.style.visibility = 'visible';
      if (flapping) falFrame(Math.floor(now / 85) % 2 ? 0 : 3); else falFrame(0);
      var flipF = flapping && fcur === 3 ? !fflip : fflip;
      var fs = Math.max(.55, k);
      fal.style.transform = 'translate3d(' + (fpos[0] - L.fh * 212 / 260 * .55).toFixed(1) + 'px,' + (fpos[1] - L.fh * .92).toFixed(1) + 'px,0) scale(' + (flipF ? -fs : fs).toFixed(3) + ',' + fs.toFixed(3) + ')';
      fal.classList.toggle('rest', rest);
    } else { fal.style.visibility = 'hidden'; hop.key = ''; }

    /* Text-Takte */
    R.classList.toggle('done', p > .2);
    R.classList.toggle('up', p > .41);
    R.classList.toggle('leave', p > .71);
    R.classList.toggle('swing', p > .9);
  }

  function loop(now) {
    var raw = RM ? .66 : sticky(R);
    if (raw == null) { live = false; return; }
    if (sp == null || RM) sp = raw; else sp += (raw - sp) * .14;
    render(sp, now);
    requestAnimationFrame(loop);
  }
  function wake() { if (!live && (RM || sticky(R) != null)) { live = true; requestAnimationFrame(loop); } }
  layout();
  window.addEventListener('resize', function () { layout(); wake(); });
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('load', function () { layout(); wake(); });
  wake();
  /* Gezielt springen (Vorschau/Tests): ?reise=0.5 */
  var m = /[?&]reise=([\d.]+)/.exec(location.search);
  if (m) window.__reise = function (p) { sp = +p; render(+p, performance.now()); };
})();
