(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: '<i></i> كمّلي… لسه في مسافة',
    k1: '<i></i> كمّلي الخط لآخره'
  };
  var wrap = document.getElementById('draw'), cv = document.getElementById('ink'),
      hint = document.getElementById('hint'), drawhint = document.getElementById('drawhint');
  var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
  var drawing = false, last = null, minX = 1e9, maxX = -1e9, W = 0, H = 0;
  function size() {
    var r = wrap.getBoundingClientRect();
    W = Math.round(r.width * dpr); H = Math.round(r.height * dpr);
    cv.width = W; cv.height = H;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 4 * dpr;
    ctx.strokeStyle = '#ffd9a0';
  }
  function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr }; }
  function p() { return Math.min(1, Math.max(0, (maxX - minX) / (W * 0.82))); }
  function stroke(a, b) {
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    minX = Math.min(minX, b.x); maxX = Math.max(maxX, b.x);
    Kit.progress(p());
    if (p() >= 1) { Kit.finish(); }
  }
  cv.addEventListener('pointerdown', function (e) {
    if (Kit.isDone()) return;
    drawing = true; last = pos(e);
    if (hint) hint.innerHTML = COPY.k0;
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
  });
  cv.addEventListener('pointermove', function (e) {
    if (!drawing || Kit.isDone()) return;
    var q = pos(e);
    if (last) stroke(last, q);
    last = q;
  });
  ['pointerup', 'pointercancel'].forEach(function (t) {
    cv.addEventListener(t, function () { drawing = false; last = null; });
  });
  function autoDraw(ms) {
    var t0 = performance.now();
    Kit.auto(ms, function (k) {
      ctx.strokeStyle = 'rgba(255,217,160,.9)';
      var x = W * 0.9 - k * W * 0.82, y = H * 0.5 + Math.sin(k * 9) * H * 0.06;
      if (last) { ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(x, y); ctx.stroke(); }
      last = { x: x, y: y };
      minX = Math.min(minX, x); maxX = Math.max(maxX, W * 0.9);
      Kit.progress(k);
    }, function () { Kit.finish(); });
  }
  Kit.onSkip(function () { last = null; autoDraw(2400); });
  Kit.onReset(function () {
    minX = 1e9; maxX = -1e9; last = null;
    ctx.clearRect(0, 0, W, H);
    if (hint) hint.innerHTML = COPY.k1;
  });
  Kit.onOpen(function () {
    size();
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) { Kit.finish(); } else { last = null; autoDraw(1800); }
  });
  Kit.demo(function () { last = null; autoDraw(2400); });
  window.addEventListener('load', size);
})();
