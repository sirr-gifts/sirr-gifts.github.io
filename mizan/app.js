(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: 'ثابت… كمّلي',
    k1: 'ميّلي لحد ما تيجي في النص',
    k2: '<i></i> مفيش إذن حركة — دوسي «مش قادرة تثبّتي؟» تحت',
    k3: '<i></i> خلي التليفون أفقي وسيبه ثابت'
  };
  var level = document.getElementById('level'), bubble = document.getElementById('bubble'),
      levelhint = document.getElementById('levelhint'), hint = document.getElementById('hint');
  var steady = 0, motion = null, demo = false;
  function paint() {
    Kit.progress(steady);
  }
  function tilt(beta, gamma) {
    if (Kit.isDone() || demo) return;
    var ok = Math.abs(beta - 90) < 8 && Math.abs(gamma) < 8;
    steady = Math.max(0, Math.min(1, steady + (ok ? 0.014 : -0.02)));
    bubble.style.transform = 'translate(' + Math.max(-90, Math.min(90, gamma * 3)) + 'px,' + Math.max(-90, Math.min(90, (beta - 90) * 3)) + 'px)';
    paint();
    if (levelhint) levelhint.textContent = ok ? COPY.k0 : COPY.k1;
    if (steady >= 1) Kit.finish();
  }
  function startMotion() {
    if (motion || Kit.isDone()) return;
    var go = function () {
      motion = window.Sense.motion.on({ onTilt: tilt });
    };
    if (window.Sense.motion.permission) {
      window.Sense.motion.permission().then(go).catch(function () {
        if (hint) hint.innerHTML = COPY.k2;
      });
    } else go();
  }
  function auto(ms) {
    demo = true;
    Kit.auto(ms, function (k) {
      steady = k;
      bubble.style.transform = 'translate(' + (1 - k) * 70 + 'px,' + (1 - k) * 50 + 'px)';
      paint();
    }, function () { steady = 1; bubble.style.transform = 'translate(0,0)'; paint(); Kit.finish(); });
  }
  Kit.onSkip(function () { auto(2200); });
  Kit.onReset(function () { steady = 0; demo = false; bubble.style.transform = 'translate(70px,50px)'; paint(); if (hint) hint.innerHTML = COPY.k3; });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) { startMotion(); return; }
    if (Kit.isAfter()) { steady = 1; bubble.style.transform = 'translate(0,0)'; paint(); Kit.finish(); } else auto(1800);
  });
  Kit.demo(function () { auto(2200); });
  paint();
})();
