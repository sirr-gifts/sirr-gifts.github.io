(function(){
  var b=document.getElementById('tqbtn'), c=document.getElementById('tqcomment');
  if(!b||!c) return;
  b.addEventListener('click',function(){
    c.classList.toggle('on');
    b.textContent = c.classList.contains('on') ? 'اقفل الملاحظة' : 'شوف ملاحظة المدرسة';
  });
})();
