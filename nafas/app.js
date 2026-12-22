/* النَفَس — الشباك المغطى بالبخار */
(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: '<i></i> انفخي دلوقتي — من تحت لفوق',
    k1: '<i></i> مفيش إذن ميكروفون — دوسي «مش قادرة تنفخي» تحت',
    k2: '<i></i> دوسي على الشباك، وبعدين انفخي من تحت'
  };

  var glass = document.getElementById('glass');
  var fill = document.getElementById('fill');
  var hint = document.getElementById('hint');
  var cue = document.getElementById('cue');
  var skip = document.getElementById('skip');
  var reveal = document.getElementById('reveal');
  var again = document.getElementById('again');
  var tap = document.getElementById('tap');
  var breath = document.getElementById('breath');

  var progress = 0, mic = null, running = false, done = false, demoTimer = null;

  function paint() {
    var c = Math.min(112, progress * 112);
    glass.style.setProperty('--clear', c.toFixed(1));
    if (fill) fill.style.width = Math.min(100, progress * 100).toFixed(1) + '%';
  }

  function level(l) {
    if (done) return;
    if (breath) breath.style.setProperty('--b', (0.2 + l * 1.6).toFixed(2));
    if (l > 0.17) {
      progress = Math.min(1, progress + (l - 0.14) * 0.032);
    } else {
      progress = Math.max(0, progress - 0.0022);   // البخار بيرجع لو وقفتي
    }
    paint();
    if (progress >= 1) finish();
  }

  function finish() {
    if (done) return;
    done = true;
    if (mic) { mic.stop(); mic = null; }
    running = false;
    if (demoTimer) { clearInterval(demoTimer); demoTimer = null; }
    if (cue) cue.hidden = true;
    if (breath) breath.style.setProperty('--b', '0');
    // كملة نضيفة للبخار
    var t0 = performance.now();
    (function sweep() {
      var k = Math.min(1, (performance.now() - t0) / 520);
      glass.style.setProperty('--clear', (112 * (0.98 + 0.02 * k)).toFixed(1));
      if (k < 1) requestAnimationFrame(sweep);
    })();
    if (reveal) {
      reveal.hidden = false;
      setTimeout(function () { reveal.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 260);
    }
  }

  function startMic() {
    if (running || done) return;
    running = true;
    if (hint) hint.innerHTML = COPY.k0;
    mic = window.Sense.mic.start(level, function (err) {
      running = false;
      if (hint) hint.innerHTML = COPY.k1;
    });
  }

  function autoClear(ms) {
    if (done) return;
    var t0 = performance.now();
    (function step() {
      var k = Math.min(1, (performance.now() - t0) / ms);
      progress = k;
      paint();
      if (k < 1) requestAnimationFrame(step); else finish();
    })();
  }

  if (tap) tap.addEventListener('click', function () { startMic(); });
  if (skip) skip.addEventListener('click', function () { autoClear(2200); });
  if (again) again.addEventListener('click', function () {
    done = false; running = false; progress = 0; paint();
    if (reveal) reveal.hidden = true;
    if (cue) cue.hidden = false;
    if (hint) hint.innerHTML = COPY.k2;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('sirr:open', function () {
    setTimeout(function () {
      if (window.Sense.DEMO) { autoClear(3200); return; }
      startMic();
    }, 350);
  });

  if (window.Sense.DEMO && !document.getElementById('gate')) {
    if (new URLSearchParams(location.search).has('after')) {
      setTimeout(function () { progress = 1; paint(); finish(); }, 120);
    } else {
      setTimeout(function () { autoClear(1400); }, 150);
    }
  }

  paint();
  window.SIRR_DEMO = function(){ if(done){ if(again) again.click(); } setTimeout(function(){ autoClear(2600); }, 420); };
})();
