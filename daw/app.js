(function(){
  var COPY = window.SIRR_COPY || {
    k0: 'ضلمة كاملة',
    k1: 'بقى ضلمة',
    k2: 'الضلمة بتيجي',
    k3: 'النور لسه مولّع',
    k4: '<i></i> مفيش إذن كاميرا — دوسي واستمرّي داسّة',
    k5: '<i></i> سيبي إيدك سايبة الضلمة...',
    k6: '<i></i> دوسي وغطّي الكاميرا بإيدك'
  };
  var veil=document.getElementById('veil'), secret=document.getElementById('secret'),
      lvl=document.getElementById('lvl'), fill=document.getElementById('fill'),
      hint=document.getElementById('hint'), cue=document.getElementById('cue'),
      skip=document.getElementById('skip'), reveal=document.getElementById('reveal'),
      again=document.getElementById('again'), room=document.getElementById('room');
  var p=0, done=false, cam=null, holding=false, last=0;

  function paint(){
    var light=1-p;
    veil.style.setProperty('--v', Math.max(0,light).toFixed(2));
    secret.style.opacity=Math.min(1,Math.max(0,(p-0.15)/0.6)).toFixed(2);
    if(fill) fill.style.width=(p*100).toFixed(1)+'%';
    if(lvl) lvl.textContent = p>0.92 ? COPY.k0 : (p>0.5 ? COPY.k1 : (p>0.08 ? COPY.k2 : COPY.k3));
  }
  function add(dt){ if(done) return; p=Math.min(1,p+dt/4200); paint(); if(p>=1) finish(); }
  function loop(){
    var t=performance.now(), dt=Math.min(60,t-(last||t)); last=t;
    if(holding && !done) add(dt);
    requestAnimationFrame(loop);
  }
  function finish(){
    if(done) return; done=true; holding=false;
    if(cam){cam.stop();cam=null;}
    if(cue) cue.hidden=true;
    p=1; paint();
    if(reveal){ reveal.hidden=false; setTimeout(function(){reveal.scrollIntoView({behavior:'smooth',block:'start'});},320); }
  }
  function startCam(){
    if(done||cam) return;
    cam=window.Sense.camera.start(function(lum){
      if(done) return;
      // لما الإضاءة تقل، الضلمة بتزيد
      var dark=Math.max(0,1-lum);
      p=Math.min(1,p + (dark>0.55 ? dark*0.02 : -0.004));
      if(p<0) p=0; paint();
      if(p>=1) finish();
    },function(){ if(hint) hint.innerHTML=COPY.k4; });
  }
  function holdOn(e){ if(done) return; e.preventDefault(); holding=true; if(hint) hint.innerHTML=COPY.k5; startCam(); }
  function holdOff(){ holding=false; }
  if(room){ room.addEventListener('pointerdown',holdOn); }
  window.addEventListener('pointerup',holdOff);
  window.addEventListener('pointercancel',holdOff);
  if(skip) skip.addEventListener('click',function(){
    if(done) return; var t0=performance.now();
    (function s(){var k=Math.min(1,(performance.now()-t0)/2400);p=k;paint();if(k<1)requestAnimationFrame(s);else finish();})();
  });
  if(again) again.addEventListener('click',function(){
    done=false;p=0;holding=false;paint();
    if(reveal) reveal.hidden=true; if(cue) cue.hidden=false;
    if(hint) hint.innerHTML=COPY.k6;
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
      (function s(){var k=Math.min(1,(performance.now()-t0)/1400);p=k;paint();if(k<1)requestAnimationFrame(s);else finish();})();
    },200);
  }
  paint(); loop();
  window.SIRR_DEMO = function(){ if(done){ if(again) again.click(); } setTimeout(function(){ var t0=performance.now(); (function s(){var k=Math.min(1,(performance.now()-t0)/2400);p=k;paint();if(k<1)requestAnimationFrame(s);else finish();})(); }, 420); };
})();
