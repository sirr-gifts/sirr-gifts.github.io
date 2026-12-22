(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: '<i></i> كمّلي اللفة…',
    k1: '<i></i> لفّي بإيدك حوالين القرص'
  };
  var dial = document.getElementById('dial'), knob = document.getElementById('knob'),
      hint = document.getElementById('hint'), dialhint = document.getElementById('dialhint');
  var p = 0, turning = false, lastA = 0;
  function setP(v) { p = Math.max(0, Math.min(1, v)); dial.style.setProperty('--p', p.toFixed(3)); Kit.progress(p); }
  function angle(e) {
    var r = dial.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
  }
  dial.addEventListener('pointerdown', function (e) {
    if (Kit.isDone()) return;
    turning = true; lastA = angle(e);
    if (hint) hint.innerHTML = COPY.k0;
    try { dial.setPointerCapture(e.pointerId); } catch (err) {}
  });
  dial.addEventListener('pointermove', function (e) {
    if (!turning || Kit.isDone()) return;
    var a = angle(e), d = a - lastA;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    lastA = a;
    setP(p + Math.abs(d) / (Math.PI * 1.7));
    if (p >= 1) Kit.finish();
  });
  ['pointerup', 'pointercancel'].forEach(function (t) {
    dial.addEventListener(t, function () { turning = false; });
  });
  Kit.onSkip(function () { Kit.auto(2400, setP); });
  Kit.onReset(function () { setP(0); if (hint) hint.innerHTML = COPY.k1; });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) setP(1); else Kit.auto(1800, setP);
    if (Kit.isAfter()) Kit.finish();
  });
  Kit.demo(function () { Kit.auto(2400, setP); });
  setP(0);
})();
