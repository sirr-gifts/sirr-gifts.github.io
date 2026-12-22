(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: 'ابدئي من النقطة ١',
    k1: 'اتوصلوا.',
    k2: 'كويس… النقطة اللي بعدها'
  };
  var wrap = document.getElementById('dots'), svg = document.getElementById('path'),
      dotshint = document.getElementById('dotshint');
  var els = wrap.querySelectorAll('.dot'), next = 0, last = null, dragging = false, auto = null;
  function reset() {
    next = 0; last = null; dragging = false;
    svg.innerHTML = '';
    for (var i = 0; i < els.length; i++) els[i].classList.remove('on');
    Kit.progress(0);
    if (dotshint) dotshint.textContent = COPY.k0;
  }
  function addLine(a, b) {
    var r = wrap.getBoundingClientRect();
    var ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    ln.setAttribute('x1', ((a.x - r.left) / r.width) * 100); ln.setAttribute('y1', ((a.y - r.top) / r.height) * 100);
    ln.setAttribute('x2', ((b.x - r.left) / r.width) * 100); ln.setAttribute('y2', ((b.y - r.top) / r.height) * 100);
    svg.appendChild(ln);
  }
  function center(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function hit(el, x, y) {
    var c = center(el);
    return Math.hypot(c.x - x, c.y - y) < 34;
  }
  function step(x, y) {
    if (next >= els.length) return;
    if (hit(els[next], x, y)) {
      els[next].classList.add('on');
      if (last) addLine(last, center(els[next]));
      last = center(els[next]);
      next++;
      Kit.progress(next / els.length);
      if (dotshint) dotshint.textContent = next >= els.length ? COPY.k1 : COPY.k2;
      if (next >= els.length) setTimeout(function () { Kit.finish(); }, 380);
    }
  }
  wrap.addEventListener('pointerdown', function (e) {
    if (Kit.isDone()) return;
    dragging = true; step(e.clientX, e.clientY);
  });
  wrap.addEventListener('pointermove', function (e) {
    if (!dragging || Kit.isDone()) return;
    step(e.clientX, e.clientY);
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { wrap.addEventListener(t, function () { dragging = false; }); });
  function autoRun(ms) {
    Kit.auto(ms, function (k) {
      var want = Math.floor(k * els.length);
      while (next < want) {
        var c = center(els[next]);
        step(c.x, c.y);
      }
    }, function () { while (next < els.length) { var c2 = center(els[next]); step(c2.x, c2.y); } setTimeout(function () { Kit.finish(); }, 300); });
  }
  Kit.onSkip(function () { autoRun(2200); });
  Kit.onReset(reset);
  Kit.onOpen(function () {
    reset();
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) { for (var i = 0; i < els.length; i++) els[i].classList.add('on'); Kit.progress(1); Kit.finish(); }
    else autoRun(1800);
  });
  Kit.demo(function () { reset(); autoRun(2200); });
  reset();
})();
