(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: 'ق',
    k1: 'ل',
    k2: 'ب',
    k3: 'ي',
    k4: 'خلصت. اتفضلي.',
    k5: 'تمام… كمّلي',
    k6: 'مش الترتيب ده. من الأول',
    k7: 'دوسي على الحروف بالترتيب',
    k8: 'دوسي على الحروف بالترتيب',
    k9: '<i></i> الكلمة اللي بينا — أربع حروف'
  };
  var slots = document.getElementById('slots'), tiles = document.getElementById('tiles'),
      wordhint = document.getElementById('wordhint'), hint = document.getElementById('hint');
  var WORD = [COPY.k0, COPY.k1, COPY.k2, COPY.k3], step = 0, lock = false;

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function render() {
    var cells = slots.querySelectorAll('i');
    for (var i = 0; i < cells.length; i++) {
      cells[i].textContent = i < step ? WORD[i] : '';
      cells[i].classList.toggle('on', i < step);
    }
  }

  function build() {
    tiles.innerHTML = '';
    step = 0; lock = false;
    shuffle(WORD.slice()).forEach(function (ch) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = ch; b.setAttribute('data-c', ch);
      b.addEventListener('click', function () { tap(b, ch); });
      tiles.appendChild(b);
    });
    render();
    Kit.progress(0);
  }

  function tap(b, ch) {
    if (Kit.isDone() || lock || b.classList.contains('used')) return;
    if (ch === WORD[step]) {
      b.classList.add('used');
      step++;
      render();
      Kit.progress(step / WORD.length);
      if (step >= WORD.length) { if (wordhint) wordhint.textContent = COPY.k4; setTimeout(function () { Kit.finish(); }, 420); }
      else if (wordhint) wordhint.textContent = COPY.k5;
    } else {
      lock = true;
      slots.classList.add('shake');
      if (wordhint) wordhint.textContent = COPY.k6;
      setTimeout(function () {
        slots.classList.remove('shake');
        build();
        lock = false;
        if (wordhint) wordhint.textContent = COPY.k7;
      }, 620);
    }
  }

  function autoSpell() {
    build();
    var btns = tiles.querySelectorAll('button');
    var order = [];
    WORD.forEach(function (ch) {
      for (var i = 0; i < btns.length; i++) { if (btns[i].getAttribute('data-c') === ch && order.indexOf(btns[i]) === -1) { order.push(btns[i]); break; } }
    });
    order.forEach(function (b, i) {
      setTimeout(function () { if (!b.classList.contains('used')) tap(b, b.getAttribute('data-c')); }, 320 + i * 380);
    });
  }

  Kit.onSkip(autoSpell);
  Kit.onReset(function () { build(); if (wordhint) wordhint.textContent = COPY.k8; if (hint) hint.innerHTML = COPY.k9; });
  Kit.onOpen(function () {
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) { step = WORD.length; render(); Kit.progress(1); Kit.finish(); }
    else autoSpell();
  });
  Kit.demo(autoSpell);
  build();
})();
