(function(){
  var items=[].slice.call(document.querySelectorAll('.ls-item')), rev=document.getElementById('lsrev');
  if(!items.length) return;
  items.forEach(function(li){
    li.addEventListener('click',function(){
      li.classList.toggle('on');
      var all=items.every(function(x){return x.classList.contains('on');});
      if(rev){ rev.classList.toggle('on',all); }
    });
  });
})();
