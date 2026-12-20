(function(){
  var rows=[].slice.call(document.querySelectorAll('.ks-row'));
  if(!rows.length) return;
  if(!('IntersectionObserver' in window)){ rows.forEach(function(r){r.classList.add('in');}); return; }
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ var i=rows.indexOf(e.target); setTimeout(function(){e.target.classList.add('in');}, i*110); io.unobserve(e.target); } });
  },{threshold:.2});
  rows.forEach(function(r){ io.observe(r); });
  setTimeout(function(){ rows.forEach(function(r){ r.classList.add('in'); }); },2500);
})();
