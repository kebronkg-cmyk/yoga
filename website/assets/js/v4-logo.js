/* Fassung 4: Logo-Verhalten und Ladebildschirm.
   Startseite: Oben steht zuerst das Logo. Landet der Falter aus dem Bild in der Ecke
   (site.js macht den Farbschmetterling dann sichtbar), wird das Logo zum Farbschmetterling;
   fliegt ein neuer Falter wieder ins Bild, kehrt das Logo zurück. */
(function () {
  var d = document;

  /* Ladebildschirm: einmal pro Besuch, mindestens kurz sichtbar, höchstens 2,6 s */
  var loader = d.querySelector('.v4-loader');
  if (loader) {
    var t0 = window.__v4t0 || Date.now();
    var hide = function () {
      var wait = Math.max(0, 1300 - (Date.now() - t0));
      setTimeout(function () {
        loader.classList.add('done');
        try { sessionStorage.setItem('ashra-loader', '1'); } catch (e) {}
        setTimeout(function () { loader.remove(); }, 900);
      }, wait);
    };
    if (d.documentElement.classList.contains('no-loader')) loader.remove();
    else {
      if (d.readyState === 'complete') hide(); else window.addEventListener('load', hide);
      setTimeout(hide, 2600);
    }
  }

  /* Logo ↔ Farbschmetterling (nur dort, wo ein Falter ins Logo fliegt) */
  var mark = d.querySelector('.brand-mark');
  var navBf = mark && mark.querySelector('.bf');
  if (!mark || !navBf || !d.querySelector('.bf[data-intro]')) return;
  var sync = function () { mark.classList.toggle('is-color', navBf.style.visibility === 'visible'); };
  new MutationObserver(sync).observe(navBf, { attributes: true, attributeFilter: ['style'] });
  sync();
})();
