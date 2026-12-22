(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: 'أعلى… كمّلي!',
    k1: 'لسه… أعلى من كده',
    k2: '<i></i> مفيش إذن ميكروفون — دوسي «مش قادرة تصوّتي؟» تحت',
    k3: 'لسه… أعلى من كده'
  };
  var shout = document.getElementById('shout'), shouthint = document.getElementById('shouthint');
  var hold = 0, mic = null, demo = false, raf = 0, loud = false, last = 0;
  function paint() {
    shout.style.setProperty('--p', Math.min(1, hold / 1200).toFixed(3));
    Kit.progress(hold / 1200);
  }
  function tick(now) {
    var dt = last ? Math.min(120, now - last) : 16;
    last = now;
    if (!demo && !Kit.isDone()) {
      hold = Math.max(0, Math.min(1400, hold + (loud ? dt : -dt * 0.7)));
      paint();
      if (hold >= 1200) Kit.finish();
    }
    raf = requestAnimationFrame(tick);
  }
  function level(l) {
    if (Kit.isDone() || demo) return;
    loud = l > 0.5;
    if (shouthint) shouthint.textContent = loud ? COPY.k0 : COPY.k1;
  }
  function startMic() {
    if (mic || Kit.isDone()) return;
    if (!window.Sense.mic.start) return;
    mic = window.Sense.mic.start(level, function () {
      var h = document.getElementById('hint');
      if (h) h.innerHTML = COPY.k2;
    });
  }
  function auto(ms) {
    demo = true;
    Kit.auto(ms, function (k) { hold = k * 1200; paint(); }, function () { hold = 1200; paint(); Kit.finish(); });
  }
  Kit.onSkip(function () { auto(2000); });
  Kit.onReset(function () { hold = 0; demo = false; loud = false; paint(); if (shouthint) shouthint.textContent = COPY.k3; });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) { startMic(); return; }
    if (Kit.isAfter()) { hold = 1200; paint(); Kit.finish(); } else auto(1800);
  });
  Kit.demo(function () { auto(2000); });
  paint();
  requestAnimationFrame(tick);
})();
