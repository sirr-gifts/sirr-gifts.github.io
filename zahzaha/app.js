(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: 'مش كده. من الأول: يمين',
    k1: 'تمام… دلوقتي شمال',
    k2: 'آخر واحدة… تحت',
    k3: '<i></i> كمّلي… ',
    k4: 'شمال',
    k5: 'تحت',
    k6: 'اسحبي في اتجاه السهم الأول',
    k7: '<i></i> يمين، بعدين شمال، بعدين تحت'
  };
  var swipe = document.getElementById('swipe'), arrows = document.getElementById('arrows'),
      swhint = document.getElementById('swhint'), hint = document.getElementById('hint');
  var SEQ = ['right', 'left', 'down'], step = 0, sx = 0, sy = 0, down = false;
  function light() {
    var d = arrows.querySelectorAll('i');
    for (var i = 0; i < d.length; i++) {
      d[i].classList.toggle('on', i < step);
      d[i].classList.remove('bad');
    }
  }
  function say(t) { if (swhint) swhint.textContent = t; }
  function bad() {
    var d = arrows.querySelectorAll('i');
    if (d[step]) { d[step].classList.add('bad'); }
    setTimeout(function () { step = 0; light(); say(COPY.k0); }, 420);
  }
  swipe.addEventListener('pointerdown', function (e) { down = true; sx = e.clientX; sy = e.clientY; });
  swipe.addEventListener('pointerup', function (e) {
    if (!down || Kit.isDone()) return;
    down = false;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
    var dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    if (dir === SEQ[step]) {
      step++;
      light();
      Kit.progress(step / SEQ.length);
      if (step >= SEQ.length) { Kit.finish(); return; }
      say(step === 1 ? COPY.k1 : COPY.k2);
      if (hint) hint.innerHTML = COPY.k3 + (step === 1 ? COPY.k4 : COPY.k5);
    } else {
      bad();
    }
  });
  Kit.onSkip(function () {
    var i = 0;
    Kit.auto(2400, function (k) { var s = Math.floor(k * 3); if (s > i) { i = s; step = s; light(); Kit.progress(k); } });
  });
  Kit.onReset(function () { step = 0; light(); say(COPY.k6); if (hint) hint.innerHTML = COPY.k7; });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) { step = 3; light(); Kit.progress(1); Kit.finish(); }
    else { var i = 0; Kit.auto(1800, function (k) { var s = Math.floor(k * 3); if (s > i) { i = s; step = s; light(); Kit.progress(k); } }); }
  });
  Kit.demo(function () { var i = 0; step = 0; light(); Kit.auto(2400, function (k) { var s = Math.floor(k * 3); if (s > i) { i = s; step = s; light(); Kit.progress(k); } }); });
  light();
})();
