(function(){
  var card=document.getElementById('bp'), btn=document.getElementById('tear');
  if(!card||!btn) return;
  btn.addEventListener('click',function(){
    card.classList.add('torn'); btn.disabled=true; btn.textContent='اتقطعت';
    setTimeout(function(){ var s=document.getElementById('bpsecret'); if(s) s.scrollIntoView({behavior:'smooth',block:'center'}); },700);
  });
})();
