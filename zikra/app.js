(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: 'كارت',
    k1: 'طلعوا شبه بعض… كمّلي',
    k2: 'خلاص، كله اتفتح',
    k3: 'مش شبه بعض. جرّبي تاني',
    k4: 'افتحي كارتين شبه بعض',
    k5: '<i></i> دوسي على كارت، وبعدين على اللي شبهه'
  };
  var grid = document.getElementById('grid'), memhint = document.getElementById('memhint'),
      hint = document.getElementById('hint');
  var SYM = ['♥', '✦', '☾'];
  var deck = [], open = [], matched = 0, lock = false;

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function build() {
    deck = shuffle(SYM.concat(SYM));
    grid.innerHTML = '';
    deck.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('data-s', s); b.setAttribute('aria-label', COPY.k0);
      b.addEventListener('click', function () { flip(b); });
      grid.appendChild(b);
    });
    open = []; matched = 0; lock = false;
  }

  function flip(b) {
    if (Kit.isDone() || lock || b.classList.contains('open') || b.classList.contains('matched')) return;
    b.classList.add('open');
    b.textContent = b.getAttribute('data-s');
    open.push(b);
    if (open.length === 2) {
      lock = true;
      var a = open[0], c = open[1];
      if (a.getAttribute('data-s') === c.getAttribute('data-s')) {
        a.classList.add('matched'); c.classList.add('matched');
        matched++;
        open = []; lock = false;
        Kit.progress(matched / SYM.length);
        if (memhint) memhint.textContent = matched < SYM.length ? COPY.k1 : COPY.k2;
        if (matched >= SYM.length) setTimeout(function () { Kit.finish(); }, 520);
      } else {
        if (memhint) memhint.textContent = COPY.k3;
        setTimeout(function () {
          a.classList.remove('open'); c.classList.remove('open');
          a.textContent = ''; c.textContent = '';
          open = []; lock = false;
        }, 720);
      }
    }
  }

  function autoPlay() {
    var btns = grid.querySelectorAll('button');
    var pairs = {};
    for (var i = 0; i < btns.length; i++) {
      var s = btns[i].getAttribute('data-s');
      (pairs[s] = pairs[s] || []).push(btns[i]);
    }
    var t = 0;
    Object.keys(pairs).forEach(function (s) {
      setTimeout(function () {
        pairs[s].forEach(function (b) { if (!b.classList.contains('matched')) b.classList.add('open'), b.textContent = s; });
        setTimeout(function () {
          pairs[s].forEach(function (b) { b.classList.add('matched'); });
          matched++;
          Kit.progress(matched / SYM.length);
          if (matched >= SYM.length) Kit.finish();
        }, 420);
      }, t);
      t += 700;
    });
  }

  Kit.onSkip(autoPlay);
  Kit.onReset(function () { build(); if (memhint) memhint.textContent = COPY.k4; if (hint) hint.innerHTML = COPY.k5; });
  build();
  Kit.onOpen(function () {
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) {
      var bs = grid.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) { bs[i].classList.add('matched'); bs[i].textContent = bs[i].getAttribute('data-s'); }
      Kit.progress(1); Kit.finish();
    } else autoPlay();
  });
  Kit.demo(autoPlay);
})();
