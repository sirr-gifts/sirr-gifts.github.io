(function () {
  'use strict';
  var compass = document.getElementById('compass'), needle = document.getElementById('needle'),
      comphint = document.getElementById('comphint');
  var start = null, turned = 0, motion = null, demo = false, useGamma = false, g0 = null;
  function paint(p) {
    compass.style.setProperty('--a', (-p * 180).toFixed(1));
    Kit.progress(p);
  }
  function tilt(beta, gamma, alpha) {
    if (Kit.isDone() || demo) return;
    if (!useGamma) {
      if (start === null) { start = alpha; return; }
      var d = alpha - start;
      while (d > 180) d -= 360;
      while (d < -180) d += 360;
      if (Math.abs(d) < 3) return;
      turned = Math.abs(d);
      paint(Math.min(1, turned / 90));
      if (comphint) comphint.textContent = turned > 60 ? 'قربت… كمّلي' : 'لفّي… الإبرة بتتحرك';
    } else {
      if (g0 === null) { g0 = gamma; return; }
      turned = Math.abs(gamma - g0);
      paint(Math.min(1, turned / 60));
      if (comphint) comphint.textContent = turned > 40 ? 'قربت… كمّلي' : 'لفّي… الإبرة بتتحرك';
    }
    if (turned >= (useGamma ? 60 : 90)) Kit.finish();
  }
  function startMotion() {
    if (motion || Kit.isDone()) return;
    var go = function () {
      motion = window.Sense.motion.on({ onTilt: tilt });
      // لو مفيش alpha حقيقي بعد ثانية، نستخدم الميل
      setTimeout(function () { if (turned < 2) { useGamma = true; } }, 1400);
    };
    if (window.Sense.motion.permission) {
      window.Sense.motion.permission().then(go).catch(function () {
        var h = document.getElementById('hint');
        if (h) h.innerHTML = '<i></i> مفيش إذن حركة — دوسي «مش قادرة تلفّي؟» تحت';
      });
    } else go();
  }
  function auto(ms) {
    demo = true;
    Kit.auto(ms, function (k) { paint(k); }, function () { paint(1); Kit.finish(); });
  }
  Kit.onSkip(function () { auto(2000); });
  Kit.onReset(function () { turned = 0; start = null; g0 = null; demo = false; paint(0); if (comphint) comphint.textContent = 'لفّي… الإبرة بتتحرك'; });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) { startMotion(); return; }
    if (Kit.isAfter()) { paint(1); Kit.finish(); } else auto(1800);
  });
  Kit.demo(function () { auto(2000); });
  paint(0);
})();
