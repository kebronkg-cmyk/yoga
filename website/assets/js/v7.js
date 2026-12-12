/* Galerie: Vor/Zurück-Knöpfe und Pfeiltasten für die native Bildleiste */
(function(){
  document.querySelectorAll('[data-rail]').forEach(function(sec){
    var rail=sec.querySelector('.rail'); if(!rail) return;
    function step(dir){
      var items=[].slice.call(rail.children), x=rail.scrollLeft, pad=parseFloat(getComputedStyle(rail).scrollPaddingLeft)||0, target=null;
      if(dir>0){ for(var i=0;i<items.length;i++){ if(items[i].offsetLeft-pad>x+4){target=items[i];break;} } }
      else { for(var j=items.length-1;j>=0;j--){ if(items[j].offsetLeft-pad<x-4){target=items[j];break;} } }
      if(target) rail.scrollTo({left:target.offsetLeft-pad,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
    }
    var p=sec.querySelector('[data-prev]'), n=sec.querySelector('[data-next]');
    if(p) p.addEventListener('click',function(){step(-1)});
    if(n) n.addEventListener('click',function(){step(1)});
    rail.addEventListener('keydown',function(e){ if(e.key==='ArrowRight'){e.preventDefault();step(1)} if(e.key==='ArrowLeft'){e.preventDefault();step(-1)} });
  });
})();
