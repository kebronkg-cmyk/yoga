/* Fassung 5 · Yoga (nur v4): „Atme mit mir“.
   Ashra begrüßt dich, sobald das Kapitel ins Bild kommt. Auf Knopfdruck führt sie fünf Atemzüge (1 Minute):
   4 Takte einatmen – der gelbe Schein wächst, 2 halten – er leuchtet, 6 ausatmen – er wird wieder klein.
   Weitere Haltungen (Arme heben sich mit dem Atem) werden einfach als <img class="atem-pose" data-pose="…"> ergänzt:
   ruhe · halb · schulter · oben. Fehlen sie, bleibt die Grußhaltung stehen. */
(function () {
  var sec = document.querySelector('.atem');
  if (!sec) return;
  var $ = function (s) { return sec.querySelector(s); };
  var btn = $('.atem-btn'), say = $('.atem-say-in'), status = $('.atem-status'), stage = $('.atem-stage');
  var li = {}, num = {};
  sec.querySelectorAll('.atem-takt li').forEach(function (l) { li[l.dataset.step] = l; num[l.dataset.step] = l.querySelector('b'); });
  var dots = sec.querySelectorAll('.atem-runden i');
  var poses = {};
  sec.querySelectorAll('.atem-pose').forEach(function (p) { poses[p.dataset.pose] = p; });

  var CYCLE = [['in', 4], ['hold', 2], ['out', 6]];
  var ROUNDS = 5;
  var FRAMES = { rest: ['ruhe'], in: ['ruhe', 'halb', 'schulter', 'oben'], hold: ['oben'], out: ['schulter', 'halb', 'ruhe'] };
  var WORDS = {
    in: ['Atme tief ein …', 'Einatmen …', 'Atme ein – lass den Atem weit werden …', 'Einatmen …', 'Ein letztes Mal einatmen …'],
    hold: ['Halte sanft …', 'Halten …', 'Einen Moment halten …', 'Halten …', 'Halten …'],
    out: ['Und lass ganz langsam los …', 'Ausatmen … ganz weich.', 'Lass alles los, was du nicht brauchst …', 'Ausatmen …', 'Und ausatmen … ganz lang.']
  };
  var HELLO = '<b>Namasté.</b> Schön, dass du da bist – lass uns gemeinsam atmen.';
  var timers = [], tick = null, running = false, round = 0, frameTimer = [];

  function words(html) {
    // Wörter einzeln einblenden (nur Textknoten, Auszeichnungen bleiben erhalten)
    var box = document.createElement('div'); box.innerHTML = html; var i = 0;
    (function walk(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = w; frag.appendChild(s);
          });
          n.replaceChild(frag, c);
        } else walk(c);
      });
    })(box);
    return box.innerHTML;
  }
  function setSay(html, instant) {
    if (instant) { say.innerHTML = html; return; }
    say.classList.add('swap');
    later(function () { say.innerHTML = html; say.classList.remove('swap'); }, 420, true);
  }
  function later(fn, ms, keep) { var t = setTimeout(fn, ms); if (!keep) timers.push(t); return t; }
  function clearAll() {
    timers.forEach(clearTimeout); timers = []; clearInterval(tick); tick = null;
    frameTimer.forEach(clearTimeout); frameTimer = [];
  }
  function showPose(name) {
    var p = poses[name] || poses.gruss; if (!p) return;
    Object.keys(poses).forEach(function (k) { poses[k].classList.toggle('on', poses[k] === p); });
  }
  function playFrames(phase, ms) {
    var list = FRAMES[phase].filter(function (n) { return poses[n]; });
    if (!list.length) { showPose('gruss'); return; }
    list.forEach(function (n, i) { frameTimer.push(setTimeout(function () { showPose(n); }, i * ms / list.length)); });
  }
  function resetTakt() {
    ['in', 'hold', 'out'].forEach(function (k) { li[k].classList.remove('now', 'done'); });
    num.in.textContent = '4'; num.hold.textContent = '2'; num.out.textContent = '6';
  }
  function phase(i) {
    var c = CYCLE[i], key = c[0], n = c[1], ms = n * 1000;
    sec.style.setProperty('--dur', ms + 'ms');
    sec.setAttribute('data-phase', key);
    CYCLE.forEach(function (o, j) {
      var l = li[o[0]];
      l.classList.toggle('done', j < i);
      if (j !== i) { l.classList.remove('now'); num[o[0]].textContent = String(o[1]); }
    });
    var l = li[key]; l.classList.remove('now'); void l.offsetWidth; l.classList.add('now');
    var k = 1; num[key].textContent = '1';
    clearInterval(tick);
    tick = setInterval(function () { k++; if (k <= n) num[key].textContent = String(k); }, 1000);
    setSay(WORDS[key][round % WORDS[key].length]);
    status.textContent = { in: 'Einatmen, vier Takte', hold: 'Halten, zwei Takte', out: 'Ausatmen, sechs Takte' }[key];
    playFrames(key, ms);
    later(function () {
      if (i < CYCLE.length - 1) return phase(i + 1);
      if (dots[round]) dots[round].classList.add('on');
      round++;
      if (round >= ROUNDS) return finish();
      phase(0);
    }, ms);
  }
  function start() {
    clearAll(); running = true; round = 0;
    dots.forEach(function (d) { d.classList.remove('on'); });
    sec.classList.add('run'); sec.classList.add('hello');
    btn.setAttribute('aria-pressed', 'true'); btn.textContent = 'Pause';
    setSay('Setz dich bequem hin. Wir beginnen mit dem Einatmen.');
    status.textContent = 'Atemübung beginnt';
    later(function () { phase(0); }, 2600);
  }
  function stop(msg) {
    clearAll(); running = false;
    sec.classList.remove('run');
    sec.style.setProperty('--dur', '2600ms');
    sec.setAttribute('data-phase', 'rest');
    resetTakt(); showPose(poses.ruhe ? 'ruhe' : 'gruss');
    later(function () { showPose('gruss'); }, 2600);
    btn.setAttribute('aria-pressed', 'false');
    setSay(msg || HELLO);
  }
  function finish() {
    stop('Wunderbar. Spür noch einen Moment nach. <b>Namasté.</b>');
    btn.textContent = 'Noch einmal';
    status.textContent = 'Fünf Atemzüge geschafft';
  }
  btn.addEventListener('click', function () {
    if (running) { stop(); btn.textContent = 'Atme mit mir'; status.textContent = 'Pause'; }
    else start();
  });

  // Begrüßung, sobald Ashra ins Bild kommt; beim Wegscrollen hält die Übung an
  say.innerHTML = words(HELLO);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio >= .35) sec.classList.add('hello');
        if (!e.isIntersecting && running) { stop(); btn.textContent = 'Weiter atmen'; }
      });
    }, { threshold: [0, .35] }).observe(stage);
  } else sec.classList.add('hello');
})();
