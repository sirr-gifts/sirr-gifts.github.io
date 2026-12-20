(function(){
  var b=document.getElementById('blbtn'), c=document.getElementById('blclaim');
  if(!b||!c) return;
  b.addEventListener('click',function(){ c.classList.add('on'); b.textContent='اتقدمت'; b.disabled=true; b.style.opacity=.5; });
})();
