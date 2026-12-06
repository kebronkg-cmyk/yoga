/* Ashra Iovino – Interaktionen */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* Navigation */
  var nav = $('.nav');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  var mb = $('.menu-btn');
  if (mb) {
    var toggle = function (open) {
      root.classList.toggle('menu-open', open);
      mb.setAttribute('aria-expanded', open ? 'true' : 'false');
      mb.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
      d.body.style.overflow = open ? 'hidden' : '';
    };
    mb.addEventListener('click', function () { toggle(!root.classList.contains('menu-open')); });
    $$('.nav-links a').forEach(function (a) { a.addEventListener('click', function () { toggle(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
  }

  /* Sanftes Einblenden */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !RM) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (el) { rio.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* Schmetterlinge */
  if (window.Butterfly) {
    var navBf = $('.brand-mark .bf');
    var navB = navBf ? new Butterfly(navBf, 'idle') : null;
    if (navB) {
      $('.brand').addEventListener('mouseenter', function () { navB.burst(900); });
      setInterval(function () { if (!d.hidden && Math.random() < 0.5) navB.burst(700); }, 7000);
    }
    $$('.bf[data-mode]').forEach(function (el) {
      if (el.closest('.brand-mark') || el.hasAttribute('data-intro')) return;
      var b = new Butterfly(el, el.getAttribute('data-mode'));
      el._b = b;
      var host = el.closest('[data-burst-host]');
      if (host) host.addEventListener('mouseenter', function () { b.burst(1100); });
    });
    /* Elemente, die einen anderen Schmetterling aufflattern lassen (Startseite: die zwei Türen) */
    $$('[data-burst-target]').forEach(function (h) {
      var t = $(h.getAttribute('data-burst-target'));
      var fire = function () { if (t && t._b) t._b.burst(1300); };
      h.addEventListener('mouseenter', fire);
      h.addEventListener('focus', fire);
    });

    /* Intro: Schmetterling sitzt, öffnet die Flügel, fliegt hoch in die Ecke und wird zum Logo */
    var intro = $('.bf[data-intro]');
    if (intro && navBf) {
      var ib = new Butterfly(intro, 'rest');
      var trace = $('.trace');
      var flown = false;
      var go = function () {
        if (flown) return; flown = true;
        window.removeEventListener('scroll', onFirst);
        ib.burst(1400);
        setTimeout(function () {
          if (trace) trace.classList.add('show');
          navBf.style.visibility = 'hidden';
          Butterfly.flyTo(intro, navBf, { duration: 3000 }).then(function () { if (navB) navB.burst(1200); });
        }, 650);
      };
      var onFirst = function () { if (window.scrollY > 30) go(); };
      if (RM) {
        intro.style.visibility = 'hidden';
        if (trace) trace.classList.add('show');
      } else if (window.scrollY > window.innerHeight * 0.5) {
        flown = true; intro.style.visibility = 'hidden'; if (trace) trace.classList.add('show');
      } else {
        window.addEventListener('scroll', onFirst, { passive: true });
        if (!intro.hasAttribute('data-intro-scroll')) setTimeout(go, 3400);
      }
      /* Startseite: zurück nach oben – ein neuer Falter sitzt wieder da */
      if (intro.hasAttribute('data-intro-scroll') && !RM) {
        window.addEventListener('scroll', function () {
          if (flown && window.scrollY < 8 && !d.querySelector('.bf-fly')) {
            flown = false; intro.style.visibility = 'visible';
            intro.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 1200, easing: 'cubic-bezier(.22,.61,.36,1)' });
            ib.burst(900);
            window.addEventListener('scroll', onFirst, { passive: true });
          }
        }, { passive: true });
      }
    }
  }

  /* Überblendung: Bild öffnet sich aus einem Fenster auf volle Fläche */
  $$('[data-reveal]').forEach(function (rv) {
    var set = function () {
      var r = rv.getBoundingClientRect();
      var total = r.height - window.innerHeight;
      var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
      var t = Math.min(1, p / 0.62);
      var e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      rv.style.setProperty('--e', e.toFixed(4));
      rv.classList.toggle('lit', e > 0.5);
      rv.classList.toggle('later', p > 0.66);
    };
    if (RM) { rv.style.setProperty('--e', 1); rv.classList.add('lit', 'later', 'reveal-static'); return; }
    window.addEventListener('scroll', set, { passive: true });
    window.addEventListener('resize', set);
    set();
  });

  /* Urkunde: füllt sich beim Scrollen */
  var cert = $('.cert-scroll');
  if (cert) {
    var items = $$('.cert-list li', cert);
    var nameEl = $('.cert-name', cert);
    var seal = $('.cert-seal', cert);
    var input = $('#kind-name');
    var steps = items.length + 2;
    var setP = function () {
      var r = cert.getBoundingClientRect();
      var total = r.height - window.innerHeight;
      var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
      cert.style.setProperty('--p', p.toFixed(3));
      var n = Math.floor(p * (steps + 0.6));
      items.forEach(function (li, i) { li.classList.toggle('on', n > i); });
      if (nameEl) nameEl.classList.toggle('on', n > items.length);
      if (seal) seal.classList.toggle('on', n > items.length + 1);
    };
    if (RM) { root.classList.add('cert-static'); }
    else { window.addEventListener('scroll', setP, { passive: true }); window.addEventListener('resize', setP); setP(); }
    if (input && nameEl) {
      var write = function () {
        var v = input.value.trim().slice(0, 22) || nameEl.getAttribute('data-default');
        nameEl.textContent = v;
        nameEl.classList.remove('rewrite'); void nameEl.offsetWidth; nameEl.classList.add('rewrite');
      };
      input.addEventListener('input', write);
    }
  }

  /* Kursreise: kleiner Schmetterling folgt dem Pfad */
  var journey = $('.journey');
  if (journey && window.Butterfly) {
    var svg = $('svg.journey-path', journey);
    var path = svg && $('path', svg);
    var jb = $('.journey-bf', journey);
    var jB = jb ? new Butterfly(jb, 'glide') : null;
    var stops = $$('.journey li', journey);
    var drawPath = function () {
      var r = journey.getBoundingClientRect();
      var W = 60, H = Math.max(10, $('.journey ol', journey).offsetHeight);
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.style.height = H + 'px';
      var dStr = 'M30 0';
      var segs = stops.length;
      for (var i = 1; i <= segs; i++) {
        var y = H * i / segs, ym = H * (i - 0.5) / segs;
        dStr += ' Q ' + (i % 2 ? 54 : 6) + ' ' + ym.toFixed(1) + ' 30 ' + y.toFixed(1);
      }
      path.setAttribute('d', dStr);
      journey._len = path.getTotalLength();
      path.style.strokeDasharray = journey._len;
    };
    var lastP = 0;
    var moveBf = function () {
      if (!journey._len) return;
      var r = $('.journey ol', journey).getBoundingClientRect();
      var vh = window.innerHeight;
      var p = Math.min(1, Math.max(0, (vh * 0.55 - r.top) / r.height));
      path.style.strokeDashoffset = (journey._len * (1 - p)).toFixed(1);
      if (!jb) return;
      var pt = path.getPointAtLength(journey._len * p);
      var pt2 = path.getPointAtLength(Math.min(journey._len, journey._len * p + 2));
      var ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI - 90;
      jb.style.transform = 'translate(' + (pt.x - jb.offsetWidth / 2).toFixed(1) + 'px,' + (pt.y - jb.offsetHeight / 2).toFixed(1) + 'px) rotate(' + (ang * 0.35).toFixed(1) + 'deg)';
      stops.forEach(function (li, i) { li.classList.toggle('lit', p >= (i + 0.15) / stops.length); });
      if (jB && Math.abs(p - lastP) > 0.0005 && p > 0 && p < 1) {
        jB.set('flutter');
        clearTimeout(journey._rest);
        journey._rest = setTimeout(function () { jB.set('rest'); }, 240);
      }
      lastP = p;
    };
    drawPath(); moveBf();
    window.addEventListener('resize', function () { drawPath(); moveBf(); });
    window.addEventListener('scroll', moveBf, { passive: true });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { drawPath(); moveBf(); });
  }

  /* Karussell (Merksätze) */
  $$('[data-carousel]').forEach(function (c) {
    var track = $('.track', c);
    var cards = $$('.track > *', c);
    var go = function (dir) {
      var w = cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
      track.scrollBy({ left: dir * w, behavior: RM ? 'auto' : 'smooth' });
    };
    $('.prev', c).addEventListener('click', function () { go(-1); });
    $('.next', c).addEventListener('click', function () { go(1); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
  });

  /* Atemkreis */
  var breath = $('.breath');
  if (breath) {
    var label = $('.breath-label', breath);
    var btn = $('.breath-btn', breath);
    var timer = null, on = false;
    var cycle = [['Einatmen', 4000, 'in'], ['Halten', 2000, 'hold'], ['Ausatmen', 6000, 'out']];
    var run = function (i) {
      var c = cycle[i % cycle.length];
      label.textContent = c[0];
      breath.setAttribute('data-phase', c[2]);
      breath.style.setProperty('--dur', c[1] + 'ms');
      timer = setTimeout(function () { run(i + 1); }, c[1]);
    };
    btn.addEventListener('click', function () {
      on = !on;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = on ? 'Pause' : 'Atme mit mir';
      clearTimeout(timer);
      if (on) run(0); else { breath.setAttribute('data-phase', 'rest'); label.textContent = 'Bereit, wenn du es bist'; }
    });
  }

  /* Kontaktformular: öffnet das E-Mail-Programm mit vorbereiteter Nachricht */
  var form = $('#kontaktform');
  if (form) {
    var themaParam = new URLSearchParams(location.search).get('thema');
    if (themaParam && form.thema) form.thema.value = themaParam;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var f = form.elements;
      var subj = 'Anfrage über die Website: ' + f.thema.value;
      var body = f.nachricht.value + '\n\n' + f.name.value + (f.telefon.value ? '\nTelefon: ' + f.telefon.value : '') + '\nE-Mail: ' + f.email.value;
      var href = 'mailto:ashra.iovino@gmail.com?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body);
      $('.form-done', form.parentNode).hidden = false;
      window.location.href = href;
    });
  }

  /* Jahr im Footer */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
