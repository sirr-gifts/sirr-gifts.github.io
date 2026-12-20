(function(){
  var doc=document.getElementById('aqdoc'), btn=document.getElementById('aqsign'), sig=document.getElementById('aqsig');
  if(!doc||!btn) return;
  btn.addEventListener('click',function(){
    doc.classList.add('signed'); if(sig) sig.classList.add('on');
    btn.textContent='اتمضى'; btn.disabled=true; btn.style.opacity=.5;
  });
})();
