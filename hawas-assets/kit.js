/* ==========================================================================
   سرّ | SIRR — عدّة الهَدايا: فتح، تقدّم، إعادة، بديل، وضع تجربة
   كل هدية بتستخدمها عشان يفضل السلوك واحد في كل الصفحات.
   ========================================================================== */
(function () {
  'use strict';
  var reveal = document.getElementById('reveal'),
      cue = document.getElementById('cue'),
      again = document.getElementById('again'),
      skip = document.getElementById('skip'),
      fill = document.getElementById('fill');

  var done = false, started = false, autoId = null;

  function finish() {
    if (done) return;
    done = true;
    if (autoId) { clearInterval(autoId); autoId = null; }
    if (cue) cue.hidden = true;
    if (reveal) {
      reveal.hidden = false;
      setTimeout(function () { reveal.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 260);
    }
  }

  function reset() {
    done = false;
    if (autoId) { clearInterval(autoId); autoId = null; }
    if (reveal) reveal.hidden = true;
    if (cue) cue.hidden = false;
    if (fill) fill.style.width = '0%';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  window.Kit = {
    finish: finish,
    isDone: function () { return done; },
    progress: function (p) {
      if (fill) fill.style.width = (Math.max(0, Math.min(1, p)) * 100).toFixed(1) + '%';
    },
    onSkip: function (fn) {
      if (skip) skip.addEventListener('click', function () { if (!done) fn(); });
    },
    onReset: function (fn) {
      if (again) again.addEventListener('click', function () { reset(); if (fn) fn(); });
    },
    onOpen: function (fn) {
      var gate = document.getElementById('gate');
      function go() { if (started) return; started = true; fn(); }
      if (gate) window.addEventListener('sirr:open', function () { setTimeout(go, 350); });
      else go();
    },
    demo: function (fn) {
      window.SIRR_DEMO = function () { if (done) { if (again) again.click(); } setTimeout(fn, 420); };
    },
    auto: function (ms, step, doneCb) {
      var t0 = performance.now();
      if (autoId) clearInterval(autoId);
      autoId = setInterval(function () {
        var k = Math.min(1, (performance.now() - t0) / ms);
        if (step) step(k);
        if (k >= 1) { clearInterval(autoId); autoId = null; if (doneCb) doneCb(); else finish(); }
      }, 60);
    },
    stopAuto: function () { if (autoId) { clearInterval(autoId); autoId = null; } },
    isAfter: function () { return new URLSearchParams(location.search).has('after'); },
    isDemo: function () { return !!(window.Sense && window.Sense.DEMO); }
  };
})();
