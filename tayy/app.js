(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: '<i></i> كمّلي… لسه مطوية',
    k1: '<i></i> امسكي الطرَف واسحبيه لفوق'
  };
  var fold = document.getElementById('fold'), flap = document.getElementById('flap'),
      hint = document.getElementById('hint'), foldhint = document.getElementById('foldhint');
  var p = 0, dragging = false, sy = 0, sp = 0;
  function setP(v) { p = Math.max(0, Math.min(1, v)); fold.style.setProperty('--p', p.toFixed(3)); Kit.progress(p); }
  function finish() { setP(1); Kit.finish(); }
  fold.addEventListener('pointerdown', function (e) {
    if (Kit.isDone()) return;
    dragging = true; sy = e.clientY; sp = p;
    if (hint) hint.innerHTML = COPY.k0;
    try { fold.setPointerCapture(e.pointerId); } catch (err) {}
  });
  fold.addEventListener('pointermove', function (e) {
    if (!dragging || Kit.isDone()) return;
    setP(sp + (sy - e.clientY) / 190);
    if (p >= 1) finish();
  });
  ['pointerup', 'pointercancel'].forEach(function (t) {
    fold.addEventListener(t, function () { dragging = false; });
  });
  Kit.onSkip(function () { Kit.auto(2200, setP, finish); });
  Kit.onReset(function () { setP(0); if (hint) hint.innerHTML = COPY.k1; });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) finish(); else Kit.auto(1700, setP, finish);
  });
  Kit.demo(function () { Kit.auto(2200, setP, finish); });
  setP(0);
})();
