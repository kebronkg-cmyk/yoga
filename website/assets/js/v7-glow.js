/* Ein feiner Lichtstreif zieht einmal über Verlaufswörter und große Zahlen, wenn sie ins Bild kommen */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els = document.querySelectorAll('.g0,.g1,.g2,.g3,.g4');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target; io.unobserve(el);
      /* kurz warten, bis das Wort eingeblendet ist; Wörter einer Zeile nacheinander */
      var sib = el.parentNode ? [].indexOf.call(el.parentNode.querySelectorAll('.g0,.g1,.g2,.g3,.g4'), el) : 0;
      setTimeout(function () { el.classList.add('glint'); }, 650 + Math.max(0, sib) * 260);
    });
  }, { threshold: 0.6 });
  els.forEach(function (el) { io.observe(el); });
})();
