(function(){
  var book=document.getElementById('book');
  var btn=document.getElementById('openBtn');
  function open(){ book.classList.add('open'); if(btn) btn.blur(); }
  if(btn) btn.addEventListener('click',open);
  document.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' ') open(); });
})();
