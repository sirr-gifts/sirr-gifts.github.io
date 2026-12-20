(function(){
  var items=[].slice.call(document.querySelectorAll('.rx-meds li'));
  var done=document.getElementById('rxdone');
  if(!items.length) return;
  items.forEach(function(li){
    li.addEventListener('click',function(){
      li.classList.toggle('taken');
      if(items.every(function(x){return x.classList.contains('taken');})){ if(done) done.classList.add('on'); }
      else { if(done) done.classList.remove('on'); }
    });
  });
})();
