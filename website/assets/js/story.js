/* Story-Variante: Kapitel Mut + Urkunde */
(function () {
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mut: Kind läuft beim Scrollen herein und bleibt mit „Stopp“ vor dem schüchternen Kind stehen */
  var sec = document.querySelector('.story-mut');
  if (sec) {
    var hero = sec.querySelector('.sm-hero');
    var set = function () {
      var r = sec.getBoundingClientRect(), tot = r.height - window.innerHeight;
      var p = RM ? 1 : Math.min(1, Math.max(0, -r.top / Math.max(1, tot)));
      var mob = window.innerWidth <= 820;
      var x0 = mob ? -40 : -30, x1 = mob ? 23 : 38;
      var t = Math.min(1, p / 0.6), e = 1 - Math.pow(1 - t, 2.2);
      hero.style.left = (x0 + (x1 - x0) * e).toFixed(2) + '%';
      var walking = t < 1;
      hero.style.setProperty('--hr', walking ? (Math.sin(p * 70) * 2).toFixed(2) : 0);
      hero.style.setProperty('--hb', walking ? Math.abs(Math.sin(p * 70)).toFixed(2) : 0);
      hero.classList.toggle('arrived', p > 0.62);
      sec.style.setProperty('--g', Math.min(1, Math.max(0, (p - 0.62) / 0.28)).toFixed(3));
      sec.classList.toggle('done', p > 0.86);
    };
    window.addEventListener('scroll', set, { passive: true });
    window.addEventListener('resize', set);
    set();
  }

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
