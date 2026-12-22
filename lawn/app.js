(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: 'فيه لون واحد بيطابق',
    k1: 'هو ده. اتفضلي.',
    k2: 'لأ، ده لون تاني. جرّبي'
  };
  var target = document.getElementById('target'), sw = document.getElementById('swatches'),
      huetxt = document.getElementById('huetxt');
  var COLORS = ['#4a7c9b', '#9b6b4a', '#4a9b6b', '#7c4a9b'], right = 0, lock = false;
  function build() {
    right = Math.floor(Math.random() * COLORS.length);
    target.style.setProperty('--t', COLORS[right]);
    var order = COLORS.map(function (c, i) { return i; }).sort(function () { return Math.random() - 0.5; });
    var bs = sw.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var ci = order[i];
      bs[i].setAttribute('data-c', ci);
      bs[i].style.background = COLORS[ci];
      bs[i].classList.remove('good', 'bad');
    }
    if (huetxt) huetxt.textContent = COPY.k0;
    Kit.progress(0);
  }
  sw.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-c]');
    if (!b || lock || Kit.isDone()) return;
    if (+b.getAttribute('data-c') === right) {
      b.classList.add('good');
      if (huetxt) huetxt.textContent = COPY.k1;
      Kit.progress(1);
      setTimeout(function () { Kit.finish(); }, 420);
    } else {
      lock = true; b.classList.add('bad');
      if (huetxt) huetxt.textContent = COPY.k2;
      setTimeout(function () { b.classList.remove('bad'); lock = false; }, 600);
    }
  });
  Kit.onSkip(function () {
    var b = sw.querySelector('button[data-c="' + right + '"]');
    if (b) { Kit.auto(1200, function (k) { Kit.progress(k); }); setTimeout(function () { b.click(); }, 800); }
  });
  Kit.onReset(build);
  Kit.onOpen(function () {
    build();
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) { Kit.progress(1); Kit.finish(); }
    else { var b = sw.querySelector('button[data-c="' + right + '"]'); setTimeout(function () { if (b) b.click(); }, 900); }
  });
  Kit.demo(function () { var b = sw.querySelector('button[data-c="' + right + '"]'); setTimeout(function () { if (b) b.click(); }, 600); });
})();
