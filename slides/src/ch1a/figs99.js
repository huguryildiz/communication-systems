
/* ---------- draw every figure in the deck ---------- */
document.querySelectorAll('svg[data-fig]').forEach(s=>{const f=FIG[s.dataset.fig];
  if(f)f(s);else{mk('rect',{x:0,y:0,width:s.getAttribute('width'),height:s.getAttribute('height'),fill:'#f99'},s)}});
