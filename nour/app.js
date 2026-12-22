(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: '<i></i> مفيش إذن كاميرا — دوسي «مش قادرة تنوّري؟» تحت',
    k1: '<i></i> افتحي النور أو وجّهي الكاميرا ناحيته'
  };
  var lamp = document.getElementById('lamp'), hint = document.getElementById('hint');
  var bright = 0, cam = null, demo = false;
  function paint() {
    lamp.style.setProperty('--p', bright.toFixed(3));
    Kit.progress(bright);
  }
  function lum(l) {
    if (Kit.isDone() || demo) return;
    bright = Math.max(0, Math.min(1, bright + (l > 0.72 ? 0.055 : -0.02)));
    paint();
    if (bright >= 1) Kit.finish();
  }
  function startCam() {
    if (cam || Kit.isDone()) return;
    if (!window.Sense.camera.start) return;
    cam = window.Sense.camera.start(lum, function () {
      if (hint) hint.innerHTML = COPY.k0;
    });
  }
  function auto(ms) {
    demo = true;
    Kit.auto(ms, function (k) { bright = k; paint(); }, function () { bright = 1; paint(); Kit.finish(); });
  }
  Kit.onSkip(function () { auto(2200); });
  Kit.onReset(function () { bright = 0; demo = false; paint(); if (hint) hint.innerHTML = COPY.k1; });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) { startCam(); return; }
    if (Kit.isAfter()) { bright = 1; paint(); Kit.finish(); } else auto(1800);
  });
  Kit.demo(function () { auto(2200); });
  paint();
})();
