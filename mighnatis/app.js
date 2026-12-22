(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: 'ح',
    k1: 'ب',
    k2: 'ي',
    k3: 'ب',
    k4: 'ك',
    k5: 'فاضل ',
    k6: ' حروف',
    k7: 'فاضل ',
    k8: ' حروف',
    k9: 'اتلمّوا.'
  };
  var mag = document.getElementById('mag'), chips = document.getElementById('chips'),
      magnet = document.getElementById('magnet'), maghint = document.getElementById('maghint');
  var LETTERS = [COPY.k0, COPY.k1, COPY.k2, COPY.k3, COPY.k4], items = [], got = 0, mx = 0, my = 0, raf = 0;
  function build() {
    chips.innerHTML = ''; items = []; got = 0;
    var r = mag.getBoundingClientRect();
    mx = r.width / 2; my = r.height / 2;
    magnet.style.left = '50%'; magnet.style.top = '50%';
    for (var i = 0; i < LETTERS.length; i++) {
      var el = document.createElement('i');
      el.textContent = LETTERS[i];
      var x = 12 + Math.random() * (r.width - 60);
      var y = 60 + Math.random() * (r.height - 110);
      el.style.left = x + 'px'; el.style.top = y + 'px';
      chips.appendChild(el);
      items.push({ el: el, x: x, y: y, done: false });
    }
    if (maghint) maghint.textContent = COPY.k5 + LETTERS.length + COPY.k6;
    Kit.progress(0);
  }
  function loop() {
    var r = mag.getBoundingClientRect();
    items.forEach(function (it) {
      if (it.done) return;
      var dx = mx - it.x, dy = my - it.y;
      var d = Math.hypot(dx, dy);
      if (d < 150 && d > 1) {
        it.x += dx * 0.09; it.y += dy * 0.09;
        it.el.style.left = it.x + 'px'; it.el.style.top = it.y + 'px';
      }
      if (d < 34) {
        it.done = true; it.el.classList.add('got');
        it.el.style.left = (r.width / 2 - 17) + 'px';
        it.el.style.top = (r.height - 58) + 'px';
        got++;
        Kit.progress(got / items.length);
        if (maghint) maghint.textContent = got < items.length ? COPY.k7 + (items.length - got) + COPY.k8 : COPY.k9;
        if (got >= items.length && !Kit.isDone()) setTimeout(function () { Kit.finish(); }, 380);
      }
    });
    if (!Kit.isDone()) raf = requestAnimationFrame(loop);
  }
  function move(e) {
    if (Kit.isDone()) return;
    var r = mag.getBoundingClientRect();
    mx = e.clientX - r.left; my = e.clientY - r.top;
    magnet.style.left = mx + 'px'; magnet.style.top = my + 'px';
  }
  mag.addEventListener('pointerdown', move);
  mag.addEventListener('pointermove', move);
  function auto(ms) {
    var r = mag.getBoundingClientRect(), t = 0;
    Kit.auto(ms, function (k) {
      var it = items[Math.min(items.length - 1, Math.floor(k * items.length))];
      if (it && !it.done) { mx = it.x; my = it.y; magnet.style.left = mx + 'px'; magnet.style.top = my + 'px'; }
    }, function () { if (!Kit.isDone()) Kit.finish(); });
  }
  build();
  raf = requestAnimationFrame(loop);
  Kit.onSkip(function () { auto(2600); });
  Kit.onReset(function () { build(); });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) { items.forEach(function (it) { it.done = true; it.el.classList.add('got'); }); got = items.length; Kit.progress(1); Kit.finish(); }
    else auto(2200);
  });
  Kit.demo(function () { build(); auto(2600); });
})();
