(function(){
  var COPY = window.SIRR_COPY || {
    k0: '<i></i> مايلي الموبايل — أو اسحبي صباعك',
    k1: '<i></i> دوسي على الكوباية، ومايلي الموبايل'
  };
  var glass=document.getElementById('glass'), liquid=document.getElementById('liquid'),
      bottom=document.getElementById('bottom'), fill=document.getElementById('fill'),
      hint=document.getElementById('hint'), cue=document.getElementById('cue'),
      skip=document.getElementById('skip'), reveal=document.getElementById('reveal'),
      again=document.getElementById('again');
  var level=78, tilt=0, done=false, listening=false, dragging=false, dragX=0;

  function paint(){
    liquid.style.setProperty('--lv', Math.max(0,level).toFixed(1)+'%');
    liquid.style.setProperty('--tl', (tilt*0.55).toFixed(1)+'deg');
    var p=1-level/78;
    if(fill) fill.style.width=(Math.min(100,p*100)).toFixed(1)+'%';
    glass.style.setProperty('--bt', level<16 ? 1 : 0);
    glass.classList.toggle('is-pouring', Math.abs(tilt)>20 && level>1);
  }
  function step(){
    if(done) return;
    if(Math.abs(tilt)>20 && level>0){ level=Math.max(0, level-0.85); }
    paint();
    if(level<=1.2) finish();
    requestAnimationFrame(step);
  }
  function finish(){
    if(done) return; done=true; level=0; paint();
    if(cue) cue.hidden=true;
    if(navigator.vibrate) navigator.vibrate([8,30,8]);
    if(reveal){ reveal.hidden=false; setTimeout(function(){reveal.scrollIntoView({behavior:'smooth',block:'start'});},420); }
  }
  function listen(){
    if(listening||done) return; listening=true;
    window.Sense.motion.permission().then(function(){
      window.Sense.motion.on({ onTilt:function(beta,gamma){
        if(dragging) return;
        tilt=Math.max(-42,Math.min(42,gamma||0));
        paint();
      }});
    });
  }
  if(glass){
    glass.addEventListener('pointerdown',function(e){ dragging=true; dragX=e.clientX; listen();
      if(hint) hint.innerHTML=COPY.k0; });
    window.addEventListener('pointermove',function(e){
      if(!dragging||done) return;
      tilt=Math.max(-42,Math.min(42,tilt+(e.clientX-dragX)*0.55)); dragX=e.clientX; paint();
    });
    window.addEventListener('pointerup',function(){ dragging=false; });
    window.addEventListener('pointercancel',function(){ dragging=false; });
  }
  if(skip) skip.addEventListener('click',function(){
    if(done) return; var t0=performance.now();
    (function s(){var k=Math.min(1,(performance.now()-t0)/2600);level=78*(1-k);tilt=-30*(1-k);paint();if(k<1)requestAnimationFrame(s);else finish();})();
  });
  if(again) again.addEventListener('click',function(){
    done=false;level=78;tilt=0;paint();
    if(reveal) reveal.hidden=true; if(cue) cue.hidden=false;
    if(hint) hint.innerHTML=COPY.k1;
    window.scrollTo({top:0,behavior:'smooth'});
  });
  window.addEventListener('sirr:open',function(){
    setTimeout(function(){
      if(window.Sense.DEMO){
        if(new URLSearchParams(location.search).has('after')){level=0;paint();finish();return;}
        var t0=performance.now();
        (function s(){var k=Math.min(1,(performance.now()-t0)/2800);level=78*(1-k);tilt=-30*k;paint();if(k<1)requestAnimationFrame(s);else finish();})();
      }
    },350);
  });
  if(window.Sense.DEMO && !document.getElementById('gate')){
    var after=new URLSearchParams(location.search).has('after');
    setTimeout(function(){
      if(after){level=0;paint();finish();return;}
      var t0=performance.now();
      (function s(){var k=Math.min(1,(performance.now()-t0)/1400);level=78*(1-k);tilt=-30*k;paint();if(k<1)requestAnimationFrame(s);else finish();})();
    },200);
  }
  paint(); step();
  window.SIRR_DEMO = function(){ if(done){ if(again) again.click(); } setTimeout(function(){ var t0=performance.now(); (function s(){var k=Math.min(1,(performance.now()-t0)/2500);level=78*(1-k);tilt=-30*k;paint();if(k<1)requestAnimationFrame(s);else finish();})(); }, 420); };
})();
