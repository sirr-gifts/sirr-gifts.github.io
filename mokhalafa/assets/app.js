(function(){
  var t=document.getElementById('moticket'), b=document.getElementById('mopay');
  if(!t||!b) return;
  b.addEventListener('click',function(){ t.classList.add('paid'); b.textContent='اتدفعت'; b.disabled=true; b.style.opacity=.45; });
})();
