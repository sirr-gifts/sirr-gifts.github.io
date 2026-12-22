(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: 'اتعرفت.',
    k1: 'سيبه ثابت… بيتعرف',
    k2: 'اتحرك… سيبه ثابت من الأول',
    k3: 'سيبه ثابت… بيتعرف'
  };
  var wrap = document.getElementById('print'), pad = document.getElementById('pad'),
      printhint = document.getElementById('printhint');
  var p = 0, holding = false, sx = 0, sy = 0, raf = 0, last = 0, demo = false;
  function paint() { wrap.style.setProperty('--p', p.toFixed(3)); Kit.progress(p); }
  function tick(now) {
    var dt = last ? Math.min(120, now - last) : 16;
    last = now;
    if (!demo && !Kit.isDone()) {
      if (holding) {
        p = Math.min(1, p + dt / 2200);
        paint();
        if (p >= 1) { holding = false; if (printhint) printhint.textContent = COPY.k0; Kit.finish(); }
      } else if (p > 0) {
        p = Math.max(0, p - dt / 1600); paint();
      }
    }
    raf = requestAnimationFrame(tick);
  }
  wrap.addEventListener('pointerdown', function (e) {
    if (Kit.isDone()) return;
    holding = true; sx = e.clientX; sy = e.clientY;
    if (printhint) printhint.textContent = COPY.k1;
  });
  wrap.addEventListener('pointermove', function (e) {
    if (!holding) return;
    if (Math.hypot(e.clientX - sx, e.clientY - sy) > 26) {
      holding = false;
      if (printhint) printhint.textContent = COPY.k2;
    }
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) {
    wrap.addEventListener(t, function () { holding = false; });
  });
  function auto(ms) { demo = true; Kit.auto(ms, function (k) { p = k; paint(); }, function () { p = 1; paint(); Kit.finish(); }); }
  Kit.onSkip(function () { auto(2200); });
  Kit.onReset(function () { p = 0; demo = false; holding = false; paint(); if (printhint) printhint.textContent = COPY.k3; });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) { p = 1; paint(); Kit.finish(); } else auto(1800);
  });
  Kit.demo(function () { auto(2200); });
  paint();
  requestAnimationFrame(tick);
})();
