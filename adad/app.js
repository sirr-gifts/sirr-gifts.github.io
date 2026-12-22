(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: '٠١٢٣٤٥٦٧٨٩',
    k1: 'زيادة. من الأول.',
    k2: 'بالظبط سبع.',
    k3: 'خلاص قربت… خدي بالك',
    k4: 'كمّلي…',
    k5: 'لسه ما بدأتيش'
  };
  var counter = document.getElementById('counter'), big = document.getElementById('big'),
      pips = document.getElementById('pips'), counthint = document.getElementById('counthint');
  var n = 0, NEED = 7;
  function ar(x) { return String(x).replace(/[0-9]/g, function (d) { return COPY.k0[+d]; }); }
  function paint() {
    big.textContent = ar(n);
    var d = pips.querySelectorAll('i');
    for (var i = 0; i < d.length; i++) d[i].classList.toggle('on', i < n);
    Kit.progress(n / NEED);
  }
  function hit() {
    if (Kit.isDone()) return;
    n++;
    counter.classList.add('hit');
    setTimeout(function () { counter.classList.remove('hit'); }, 120);
    if (n > NEED) {
      n = 0;
      if (counthint) counthint.textContent = COPY.k1;
      paint();
      return;
    }
    if (counthint) counthint.textContent = n === NEED ? COPY.k2 : (n >= NEED - 2 ? COPY.k3 : COPY.k4);
    paint();
    if (n === NEED) setTimeout(function () { Kit.finish(); }, 480);
  }
  counter.addEventListener('pointerdown', function (e) { e.preventDefault(); hit(); });
  Kit.onSkip(function () {
    Kit.auto(2000, function (k) { n = Math.min(NEED, Math.round(k * NEED)); paint(); }, function () { n = NEED; paint(); Kit.finish(); });
  });
  Kit.onReset(function () { n = 0; paint(); if (counthint) counthint.textContent = COPY.k5; });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) { n = NEED; paint(); Kit.finish(); }
    else Kit.auto(1600, function (k) { n = Math.min(NEED, Math.round(k * NEED)); paint(); }, function () { n = NEED; paint(); Kit.finish(); });
  });
  Kit.demo(function () { Kit.auto(2000, function (k) { n = Math.min(NEED, Math.round(k * NEED)); paint(); }, function () { n = NEED; paint(); Kit.finish(); }); });
  paint();
})();
