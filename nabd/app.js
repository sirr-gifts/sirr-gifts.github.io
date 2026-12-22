(function(){
  var COPY = window.SIRR_COPY || {
    k0: 'قريتها',
    k1: 'بيسجّل...',
    k2: 'لسه — كمّلي',
    k3: 'في انتظار صباعك',
    k4: '<i></i> سيبيه شوية كمان...',
    k5: '<i></i> دوسي وحافظي على صباعك مكانه'
  };
  var pad=document.getElementById('pad'), line=document.getElementById('line'),
      bpm=document.getElementById('bpm'), monmsg=document.getElementById('monmsg'),
      fill=document.getElementById('fill'), hint=document.getElementById('hint'),
      cue=document.getElementById('cue'), skip=document.getElementById('skip'),
      reveal=document.getElementById('reveal'), again=document.getElementById('again'),
      ar=window.Sense.ar;

  var N=7, W=320, H=120, DUR=11000;
  var p=0, held=false, done=false, beats=0, lastBeat=0, len=0, raf=0;

  function wave(){
    var seg=W/N, d='';
    for(var i=0;i<N;i++){
      var x=i*seg, mid=H*0.55;
      d+='M'+(x).toFixed(1)+' '+mid+' ';
      d+='h'+(seg*0.14).toFixed(1)+' ';
      d+='q'+(seg*0.06).toFixed(1)+' '+(H*0.10).toFixed(1)+' '+(seg*0.12).toFixed(1)+' 0 ';
      d+='l'+(seg*0.04).toFixed(1)+' '+(H*0.30).toFixed(1)+' ';
      d+='l'+(seg*0.05).toFixed(1)+' -'+(H*0.62).toFixed(1)+' ';
      d+='l'+(seg*0.05).toFixed(1)+' '+(H*0.32).toFixed(1)+' ';
      d+='q'+(seg*0.07).toFixed(1)+' -'+(H*0.06).toFixed(1)+' '+(seg*0.14).toFixed(1)+' 0 ';
      d+='h'+(seg*0.24).toFixed(1)+' ';
    }
    return d;
  }
  function init(){
    line.setAttribute('d', wave());
    len=line.getTotalLength();
    line.style.strokeDasharray=len;
    line.style.strokeDashoffset=len; line.style.opacity=.22;
  }
  function paint(){
    if(len){ line.style.strokeDashoffset=(len*(1-p)).toFixed(1); line.style.opacity = p>0.01 ? 1 : .22; }
    if(fill) fill.style.width=(p*100).toFixed(1)+'%';
    var b=Math.round(72+p*12);
    if(bpm) bpm.textContent=String(beats);
    if(monmsg) monmsg.textContent = done ? COPY.k0 : (held ? COPY.k1 : (p>0.02 ? COPY.k2 : COPY.k3));
  }
  function beat(){
    beats++;
    pad.style.setProperty('--beat','.9');
    pad.style.setProperty('--bs','1.06');
    setTimeout(function(){ pad.style.setProperty('--beat','0'); pad.style.setProperty('--bs','.9'); },190);
    if(navigator.vibrate) navigator.vibrate(14);
    paint();
  }
  function loop(){
    var t=performance.now(), dt=Math.min(64, t-(loop.last||t)); loop.last=t;
    if(!done){
      if(held){ p=Math.min(1,p+dt/DUR); if(t-lastBeat>780){lastBeat=t;beat();} }
      else if(p>0){ p=Math.max(0,p-dt/90000); }
      paint();
      if(p>=1) finish();
    }
    raf=requestAnimationFrame(loop);
  }
  function finish(){
    if(done) return; done=true; held=false;
    pad.classList.remove('is-held');
    if(cue) cue.hidden=true;
    paint();
    if(reveal){ reveal.hidden=false; setTimeout(function(){reveal.scrollIntoView({behavior:'smooth',block:'start'});},300); }
  }
  function holdOn(e){ if(done) return; e.preventDefault(); held=true; pad.classList.add('is-held'); if(hint) hint.innerHTML=COPY.k4; }
  function holdOff(){ held=false; pad.classList.remove('is-held'); }
  if(pad){
    pad.addEventListener('pointerdown',holdOn);
    window.addEventListener('pointerup',holdOff);
    window.addEventListener('pointercancel',holdOff);
  }
  if(skip) skip.addEventListener('click',function(){
    if(done) return; var t0=performance.now();
    (function s(){var k=Math.min(1,(performance.now()-t0)/2200);p=k;paint();if(k<1)requestAnimationFrame(s);else finish();})();
  });
  if(again) again.addEventListener('click',function(){
    done=false;p=0;beats=0;held=false;paint();
    if(reveal) reveal.hidden=true; if(cue) cue.hidden=false;
    if(hint) hint.innerHTML=COPY.k5;
    window.scrollTo({top:0,behavior:'smooth'});
  });
  window.addEventListener('sirr:open',function(){
    setTimeout(function(){ if(window.Sense.DEMO){ autoRun(); } },300);
  });
  function autoRun(){
    if(new URLSearchParams(location.search).has('after')){
      setTimeout(function(){ p=1; beats=12; paint(); finish(); },100); return;
    }
    var t0=performance.now();
    (function s(){var k=Math.min(1,(performance.now()-t0)/2400);p=k;
      if(Math.floor(k*12)>beats){beats=Math.floor(k*12);beat();} else paint();
      if(k<1)requestAnimationFrame(s);else finish();})();
  }
  if(window.Sense.DEMO && !document.getElementById('gate')) setTimeout(autoRun,200);
  init(); paint(); loop();
  window.SIRR_DEMO = function(){ if(done){ if(again) again.click(); } setTimeout(autoRun, 420); };
})();
