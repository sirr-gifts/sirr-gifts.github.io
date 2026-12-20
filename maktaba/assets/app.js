(function(){
  var b=document.getElementById('mkbtn'), dues=[].slice.call(document.querySelectorAll('.due')), st=document.getElementById('mkstamp');
  if(!b) return;
  b.addEventListener('click',function(){
    dues.forEach(function(d){ d.textContent='مدى الحياة'; d.classList.add('life'); });
    if(st) st.classList.add('on');
    b.textContent='اتجددت'; b.disabled=true; b.style.opacity=.55;
  });
})();
