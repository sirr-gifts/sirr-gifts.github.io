(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: 'صفّقي… أنا سامع',
    k1: 'واحدة كمان…',
    k2: 'سمعتك.',
    k3: '<i></i> مفيش إذن ميكروفون — دوسي «مش قادرة تصفّقي؟» تحت',
    k4: '<i></i> صفّقي تلات مرات، بينهم سكتة صغيرة'
  };
  var clap = document.getElementById('clap'), claphint = document.getElementById('claphint'),
      hint = document.getElementById('hint');
  var NEED = 3, count = 0, armed = true, lastT = 0, mic = null, demo = false;
  function paint() {
    var d = clap.querySelectorAll('.hands i');
    for (var i = 0; i < d.length; i++) d[i].classList.toggle('on', i < count);
    Kit.progress(count / NEED);
    if (claphint) claphint.textContent = count === 0 ? COPY.k0 : (count < NEED ? COPY.k1 : COPY.k2);
  }
  function hit() {
    if (Kit.isDone()) return;
    count++;
    paint();
    if (count >= NEED) setTimeout(function () { Kit.finish(); }, 320);
  }
  function level(l) {
    if (Kit.isDone() || demo) return;
    var now = performance.now();
    if (l > 0.5 && armed && now - lastT > 240) { armed = false; lastT = now; hit(); }
    if (l < 0.26) armed = true;
  }
  function startMic() {
    if (mic || Kit.isDone()) return;
    if (!window.Sense.mic.start) return;
    mic = window.Sense.mic.start(level, function () {
      if (hint) hint.innerHTML = COPY.k3;
    });
  }
  function auto(ms) {
    demo = true;
    var steps = [0.15, 0.55, 0.95], i = 0;
    Kit.auto(ms, function (k) {
      var want = Math.floor(k * NEED);
      while (count < want) { hit(); }
    }, function () { while (count < NEED) hit(); setTimeout(function () { Kit.finish(); }, 260); });
  }
  Kit.onSkip(function () { auto(2200); });
  Kit.onReset(function () { count = 0; armed = true; demo = false; paint(); if (hint) hint.innerHTML = COPY.k4; });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) { startMic(); return; }
    if (Kit.isAfter()) { count = NEED; paint(); Kit.finish(); } else auto(1800);
  });
  Kit.demo(function () { auto(2200); });
  paint();
})();
