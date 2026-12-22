(function () {
  'use strict';
  var opts = document.getElementById('opts'), qhint = document.getElementById('qhint'),
      hint = document.getElementById('hint');
  var RIGHT = '1', lock = false;
  function choose(val, btn) {
    if (Kit.isDone() || lock) return;
    if (val === RIGHT) {
      btn.classList.add('good');
      if (qhint) qhint.textContent = 'صح. اتفضلي.';
      Kit.progress(1);
      setTimeout(function () { Kit.finish(); }, 480);
    } else {
      lock = true;
      btn.classList.add('bad');
      if (qhint) qhint.textContent = 'مش دي. جرّبي تاني';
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
    if (qhint) qhint.textContent = 'اختاري إجابة واحدة';
    if (hint) hint.innerHTML = '<i></i> إجابة واحدة صح';
  });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) { Kit.progress(1); Kit.finish(); return; }
    var b = opts.querySelector('button[data-a="1"]');
    setTimeout(function () { choose('1', b); }, 900);
  });
  Kit.demo(function () { var b = opts.querySelector('button[data-a="1"]'); setTimeout(function () { choose('1', b); }, 500); });
})();
