(function(){
  var COPY = window.SIRR_COPY || {
    k0: 'قلتيها.<br><b>وأنا سمعتها.</b>',
    k1: '<i></i> قوليها دلوقتي — بصوتك العادي',
    k2: '<i></i> مفيش إذن ميكروفون — دوسي «مش قادرة أتكلم» تحت',
    k3: '<i></i> دوسي على الشمعة الأول',
    k4: 'قولي بصوت مسموع:<br><b>«وحشتني»</b>'
  };
  var room=document.getElementById('room'), glow=document.getElementById('glow'),
      flame=document.getElementById('flame'), candle=document.getElementById('candle'),
      fill=document.getElementById('fill'), hint=document.getElementById('hint'),
      cue=document.getElementById('cue'), skip=document.getElementById('skip'),
      reveal=document.getElementById('reveal'), again=document.getElementById('again'),
      say=document.getElementById('say');
  var p=0, mic=null, running=false, done=false;

  function paint(){
    var f=.34+p*0.82;
    flame.style.setProperty('--f', f.toFixed(2));
    flame.style.setProperty('--fo', Math.min(1, p*4).toFixed(2));
    glow.style.setProperty('--g', (p*0.95).toFixed(2));
    if(fill) fill.style.width=Math.min(100,p*100).toFixed(1)+'%';
  }
  function level(l){
    if(done) return;
    if(l>0.28){ p=Math.min(1,p+(l-0.22)*0.030); }
    else { p=Math.max(0,p-0.0035); }
    paint();
    if(p>=1) finish();
  }
  function finish(){
    if(done) return; done=true;
    if(mic){mic.stop();mic=null;} running=false;
    if(cue) cue.hidden=true;
    if(say) say.innerHTML=COPY.k0;
    paint();
    if(reveal){ reveal.hidden=false; setTimeout(function(){reveal.scrollIntoView({behavior:'smooth',block:'start'});},300); }
  }
  function startMic(){
    if(running||done) return; running=true;
    if(hint) hint.innerHTML=COPY.k1;
    mic=window.Sense.mic.start(level,function(){
      running=false;
      if(hint) hint.innerHTML=COPY.k2;
    });
  }
  function auto(ms){
    if(done) return; var t0=performance.now();
    (function s(){ var k=Math.min(1,(performance.now()-t0)/ms); p=k; paint(); if(k<1) requestAnimationFrame(s); else finish(); })();
  }
  if(candle) candle.addEventListener('click',startMic);
  if(room) room.addEventListener('click',startMic);
  if(skip) skip.addEventListener('click',function(){auto(2200);});
  if(again) again.addEventListener('click',function(){
    done=false;running=false;p=0;paint();
    if(reveal) reveal.hidden=true; if(cue) cue.hidden=false;
    if(hint) hint.innerHTML=COPY.k3;
    if(say) say.innerHTML=COPY.k4;
    window.scrollTo({top:0,behavior:'smooth'});
  });
  window.addEventListener('sirr:open',function(){
    setTimeout(function(){
      if(window.Sense.DEMO){ if(new URLSearchParams(location.search).has('after')){p=1;paint();finish();} else auto(3000); return; }
      startMic();
    },350);
  });
  if(window.Sense.DEMO && !document.getElementById('gate')){
    var after=new URLSearchParams(location.search).has('after');
    setTimeout(function(){ if(after){p=1;paint();finish();} else auto(1500); },150);
  }
  paint();
  window.SIRR_DEMO = function(){ if(done){ if(again) again.click(); } setTimeout(function(){ auto(2400); }, 420); };
})();
