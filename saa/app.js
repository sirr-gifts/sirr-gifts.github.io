(function () {
  'use strict';
  var hour = document.getElementById('hour'), sand = document.getElementById('sand'),
      hourhint = document.getElementById('hourhint');
  var p = 0, motion = null, demo = false, flipped = false;
  function paint() { hour.style.setProperty('--p', p.toFixed(3)); Kit.progress(p); }
  function tilt(beta, gamma) {
    if (Kit.isDone() || demo) return;
    var down = Math.abs(beta) > 130;
    if (down) {
      flipped = true;
      p = Math.min(1, p + 0.006);
      paint();
      if (hourhint) hourhint.textContent = 'الرملة بتنزل… سيبي التليفون زي ما هو';
      if (p >= 1) Kit.finish();
    } else if (flipped && hourhint) {
      hourhint.textContent = 'رجع تاني… اقلبيه على وشه';
    }
  }
  function startMotion() {
    if (motion || Kit.isDone()) return;
    var go = function () { motion = window.Sense.motion.on({ onTilt: tilt }); };
    if (window.Sense.motion.permission) {
      window.Sense.motion.permission().then(go).catch(function () {
        var h = document.getElementById('hint');
        if (h) h.innerHTML = '<i></i> مفيش إذن حركة — دوسي «مش قادرة تقلبيه؟» تحت';
      });
    } else go();
  }
  function auto(ms) { demo = true; Kit.auto(ms, function (k) { p = k; paint(); }, function () { p = 1; paint(); Kit.finish(); }); }
  Kit.onSkip(function () { auto(2000); });
  Kit.onReset(function () { p = 0; demo = false; flipped = false; paint(); if (hourhint) hourhint.textContent = 'التليفون لسه مقلوب صح'; });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) { startMotion(); return; }
    if (Kit.isAfter()) { p = 1; paint(); Kit.finish(); } else auto(1800);
  });
  Kit.demo(function () { auto(2000); });
  paint();
})();
