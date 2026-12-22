(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: '<i></i> اسحبي لفوق… وسيبي بسرعة',
    k1: '<i></i> أسرع… اسحبي لفوق وسيبي',
    k2: '<i></i> اسحبي لفوق بسرعة وسيبي'
  };
  var wrap = document.getElementById('throw'), plane = document.getElementById('plane'),
      hint = document.getElementById('hint');
  var down = false, sy = 0, t0 = 0, p = 0;
  function setP(v) { p = v; plane.style.setProperty('--p', v.toFixed(3)); plane.style.bottom = (18 + v * 34) + '%'; Kit.progress(v); }
  wrap.addEventListener('pointerdown', function (e) {
    if (Kit.isDone()) return;
    down = true; sy = e.clientY; t0 = performance.now();
    if (hint) hint.innerHTML = COPY.k0;
  });
  wrap.addEventListener('pointermove', function (e) {
    if (!down || Kit.isDone()) return;
    setP(Math.max(0, Math.min(0.75, (sy - e.clientY) / 220)));
  });
  wrap.addEventListener('pointerup', function (e) {
    if (!down || Kit.isDone()) return;
    down = false;
    var dy = sy - e.clientY, dt = performance.now() - t0;
    var speed = dy / Math.max(1, dt);
    if (dy > 70 && speed > 0.55) { setP(1); setTimeout(function () { Kit.finish(); }, 260); }
    else { setP(0); if (hint) hint.innerHTML = COPY.k1; }
  });
  Kit.onSkip(function () { Kit.auto(1800, setP); });
  Kit.onReset(function () { setP(0); if (hint) hint.innerHTML = COPY.k2; });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) { setP(1); Kit.finish(); } else Kit.auto(1800, setP);
  });
  Kit.demo(function () { Kit.auto(2200, setP); });
  setP(0);
})();
