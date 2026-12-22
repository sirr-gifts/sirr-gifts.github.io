(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: 'صح. اتفضلي.',
    k1: 'مش دي. جرّبي تاني',
    k2: 'اختاري إجابة واحدة',
    k3: '<i></i> إجابة واحدة صح'
  };
  var opts = document.getElementById('opts'), qhint = document.getElementById('qhint'),
      hint = document.getElementById('hint');
  var RIGHT = '1', lock = false;
  function choose(val, btn) {
    if (Kit.isDone() || lock) return;
    if (val === RIGHT) {
      btn.classList.add('good');
      if (qhint) qhint.textContent = COPY.k0;
      Kit.progress(1);
      setTimeout(function () { Kit.finish(); }, 480);
    } else {
      lock = true;
      btn.classList.add('bad');
      if (qhint) qhint.textContent = COPY.k1;
      setTimeout(function () { btn.classList.remove('bad'); lock = false; }, 700);
    }
  }
  opts.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-a]');
    if (b) choose(b.getAttribute('data-a'), b);
  });
  Kit.onSkip(function () {
    var b = opts.querySelector('button[data-a="1"]');
    if (b) { Kit.auto(1400, function (k) { Kit.progress(k); }); setTimeout(function () { choose('1', b); }, 900); }
  });
  Kit.onReset(function () {
    var bs = opts.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) bs[i].classList.remove('good', 'bad');
    if (qhint) qhint.textContent = COPY.k2;
    if (hint) hint.innerHTML = COPY.k3;
  });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) { Kit.progress(1); Kit.finish(); return; }
    var b = opts.querySelector('button[data-a="1"]');
    setTimeout(function () { choose('1', b); }, 900);
  });
  Kit.demo(function () { var b = opts.querySelector('button[data-a="1"]'); setTimeout(function () { choose('1', b); }, 500); });
})();
