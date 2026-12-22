(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: '<i></i> كمّلي… قرّبي المفتاح',
    k1: '<i></i> اسحبي المفتاح ووصّليه للقفل'
  };
  var key = document.getElementById('key'), hole = document.getElementById('hole'),
      hint = document.getElementById('hint');
  var dragging = false, dx = 0, dy = 0, sx = 0, sy = 0;
  function setKey(x, y) { key.style.transform = 'translate(calc(-50% + ' + x + 'px),' + y + 'px)'; }
  function gap() {
    var k = key.getBoundingClientRect(), h = hole.getBoundingClientRect();
    return Math.hypot((k.left + k.width / 2) - (h.left + h.width / 2), (k.top + k.height / 2) - (h.top + h.height / 2));
  }
  function fly(k) {
    var h = hole.getBoundingClientRect(), kk = key.getBoundingClientRect();
    setKey(dx + (h.left + h.width / 2 - (kk.left + kk.width / 2)) * k,
           dy + (h.top + h.height / 2 - (kk.top + kk.height / 2)) * k);
    Kit.progress(k);
  }
  key.addEventListener('pointerdown', function (e) {
    if (Kit.isDone()) return;
    dragging = true; sx = e.clientX - dx; sy = e.clientY - dy;
    if (hint) hint.innerHTML = COPY.k0;
    try { key.setPointerCapture(e.pointerId); } catch (err) {}
  });
  window.addEventListener('pointermove', function (e) {
    if (!dragging || Kit.isDone()) return;
    dx = e.clientX - sx; dy = e.clientY - sy;
    setKey(dx, dy);
    var d = gap();
    Kit.progress(Math.max(0, Math.min(1, 1 - d / 240)));
    if (d < 34) { dragging = false; Kit.progress(1); Kit.finish(); }
  });
  ['pointerup', 'pointercancel'].forEach(function (t) {
    window.addEventListener(t, function () { dragging = false; });
  });
  Kit.onSkip(function () { Kit.auto(1800, fly); });
  Kit.onReset(function () { dx = 0; dy = 0; setKey(0, 0); if (hint) hint.innerHTML = COPY.k1; });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) { Kit.progress(1); Kit.finish(); } else Kit.auto(1800, fly);
  });
  Kit.demo(function () { Kit.auto(1800, fly); });
})();
