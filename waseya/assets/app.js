(function(){
  var p=document.getElementById('wspaper'), b=document.getElementById('wsseal');
  if(!p||!b) return;
  b.addEventListener('click',function(){ p.classList.add('sealed'); b.textContent='اتختمت'; b.disabled=true; b.style.opacity=.45; });
})();
