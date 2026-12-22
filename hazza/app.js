(function(){
  var COPY = window.SIRR_COPY || {
    k0: '<i></i> اهزّي التليفون دلوقتي — أو دوسي بسرعة',
    k1: '<i></i> دوسي على الشاشة، وبعدين هزّي التليفون'
  };
  var screen=document.getElementById('screen'), fill=document.getElementById('fill'),
      hint=document.getElementById('hint'), cue=document.getElementById('cue'),
      skip=document.getElementById('skip'), reveal=document.getElementById('reveal'),
      again=document.getElementById('again'), nossig=document.getElementById('nossig'),
      ticker=document.getElementById('ticker');
  var p=0, done=false, listening=false;

  function paint(){
    screen.style.setProperty('--nz', Math.max(0,1-p*1.15).toFixed(2));
    screen.style.setProperty('--sig', Math.min(1,p*1.25).toFixed(2));
    screen.style.setProperty('--br', (9*(1-p)).toFixed(1));
    screen.style.setProperty('--sc', (1.04-0.04*p).toFixed(3));
    screen.style.setProperty('--ns', Math.max(0,1-p*1.6).toFixed(2));
    screen.style.setProperty('--tk', p>0.75?1:0);
    if(fill) fill.style.width=(p*100).toFixed(1)+'%';
  }
  function bump(x){ if(done) return; p=Math.min(1,p+x); paint(); if(p>=1) finish(); }
  function finish(){
    if(done) return; done=true;
    if(cue) cue.hidden=true;
    p=1; paint();
    if(navigator.vibrate) navigator.vibrate([10,40,10]);
    if(reveal){ reveal.hidden=false; setTimeout(function(){reveal.scrollIntoView({behavior:'smooth',block:'start'});},340); }
  }
  function listen(){
    if(listening||done) return; listening=true;
    window.Sense.motion.permission().then(function(state){
      window.Sense.motion.on({ onShake:function(strength,speed){
        if(speed>200 || strength>90) bump(0.028);
      }});
    });
  }
  if(screen) screen.addEventListener('pointerdown',function(){
    if(!listening){ listen(); if(hint) hint.innerHTML=COPY.k0; }
    bump(0.05);
  });
  if(skip) skip.addEventListener('click',function(){
    if(done) return; var t0=performance.now();
    (function s(){var k=Math.min(1,(performance.now()-t0)/2400);p=k;paint();if(k<1)requestAnimationFrame(s);else finish();})();
  });
  if(again) again.addEventListener('click',function(){
    done=false;p=0;paint();
    if(reveal) reveal.hidden=true; if(cue) cue.hidden=false;
    if(hint) hint.innerHTML=COPY.k1;
    window.scrollTo({top:0,behavior:'smooth'});
  });
  window.addEventListener('sirr:open',function(){
    setTimeout(function(){
      if(window.Sense.DEMO){
        if(new URLSearchParams(location.search).has('after')){p=1;paint();finish();return;}
        var t0=performance.now();
        (function s(){var k=Math.min(1,(performance.now()-t0)/2600);p=k;paint();if(k<1)requestAnimationFrame(s);else finish();})();
      }
    },350);
  });
  if(window.Sense.DEMO && !document.getElementById('gate')){
    var after=new URLSearchParams(location.search).has('after');
    setTimeout(function(){
      if(after){p=1;paint();finish();return;}
      var t0=performance.now();
      (function s(){var k=Math.min(1,(performance.now()-t0)/1300);p=k;paint();if(k<1)requestAnimationFrame(s);else finish();})();
    },200);
  }
  paint();
  window.SIRR_DEMO = function(){ if(done){ if(again) again.click(); } setTimeout(function(){ var t0=performance.now(); (function s(){var k=Math.min(1,(performance.now()-t0)/2400);p=k;paint();if(k<1)requestAnimationFrame(s);else finish();})(); }, 420); };
})();
