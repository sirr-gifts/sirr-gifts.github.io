(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: 'قرب يتكسر…',
    k1: 'بقى فيه شقوق… كمّلي',
    k2: 'لسه سليم… دوسي تاني',
    k3: 'لسه سليم… دوسي تاني'
  };
  var glass = document.getElementById('glass'), cracks = document.getElementById('cracks'),
      spot = document.getElementById('spot'), glasshint = document.getElementById('glasshint');
  var taps = 0, NEED = 6, lock = false, demo = false;
  function addCrack(x, y) {
    for (var i = 0; i < 4; i++) {
      var a = Math.random() * Math.PI * 2, len = 6 + Math.random() * 16;
      var ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      ln.setAttribute('x1', x); ln.setAttribute('y1', y);
      ln.setAttribute('x2', x + Math.cos(a) * len); ln.setAttribute('y2', y + Math.sin(a) * len);
      cracks.appendChild(ln);
    }
  }
  function shatter() {
    if (Kit.isDone()) return;
    glass.classList.add('broken');
    if (glasshint) glasshint.style.opacity = 0;
    setTimeout(function () { Kit.finish(); }, 420);
  }
  glass.addEventListener('pointerdown', function (e) {
    if (Kit.isDone() || lock) return;
    var r = glass.getBoundingClientRect();
    var x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
    spot.style.left = x + '%'; spot.style.top = y + '%'; spot.classList.add('on');
    addCrack(x, y);
    taps++;
    Kit.progress(taps / NEED);
    if (glasshint) glasshint.textContent = taps >= NEED - 1 ? COPY.k0 : (taps > 1 ? COPY.k1 : COPY.k2);
    if (taps >= NEED) { lock = true; shatter(); }
  });
  function auto(ms) {
    demo = true;
    var shown = 0;
    Kit.auto(ms, function (k) {
      var want = Math.floor(k * NEED);
      while (shown < want) { shown++; addCrack(48 + Math.random() * 8, 44 + Math.random() * 12); }
      Kit.progress(k);
    }, function () { Kit.progress(1); shatter(); });
  }
  Kit.onSkip(function () { auto(1800); });
  Kit.onReset(function () {
    taps = 0; lock = false; cracks.innerHTML = ''; glass.classList.remove('broken');
    spot.classList.remove('on');
    spot.style.left = '50%'; spot.style.top = '50%';
    if (glasshint) { glasshint.style.opacity = ''; glasshint.textContent = COPY.k3; }
  });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) { Kit.progress(1); shatter(); } else auto(1700);
  });
  Kit.demo(function () { auto(1800); });
})();
