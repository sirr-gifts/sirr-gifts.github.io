(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: '٠١٢٣٤٥٦٧٨٩',
    k1: 'صح. اتفضلي.',
    k2: 'فاكرة أول يوم؟ يوم وشهر — أربع أرقام',
    k3: 'مش ده. جرّبي تاني',
    k4: 'التاريخ اللي بدأنا فيه — يوم وشهر',
    k5: 'يوم وشهر — زي ١٤٠٢',
    k6: '<i></i> اكتبي التاريخ بأربع أرقام'
  };
  var lock = document.getElementById('lock'), slots = document.getElementById('slots'),
      pad = document.getElementById('pad'), lockhint = document.getElementById('lockhint'),
      hint = document.getElementById('hint'), skip = document.getElementById('skip'),
      reveal = document.getElementById('reveal'), again = document.getElementById('again'),
      cue = document.getElementById('cue');

  var CODE = String(window.SIRR_CODE || '1402');
  var AR = COPY.k0;
  var buf = '', done = false, wrongs = 0, auto = null;

  function ar(s) { return String(s).replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  function render() {
    var cells = slots.querySelectorAll('i');
    for (var i = 0; i < cells.length; i++) {
      cells[i].textContent = buf[i] ? ar(buf[i]) : '';
      cells[i].classList.toggle('on', i < buf.length);
    }
  }

  function say(msg, bad) {
    if (lockhint) { lockhint.textContent = msg; lockhint.classList.toggle('bad', !!bad); }
  }

  function finish() {
    if (done) return;
    done = true;
    if (auto) { clearInterval(auto); auto = null; }
    if (cue) cue.hidden = true;
    if (reveal) {
      reveal.hidden = false;
      setTimeout(function () { reveal.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 260);
    }
  }

  function submit() {
    if (buf === CODE) { say(COPY.k1, false); finish(); return; }
    wrongs++;
    slots.classList.add('shake');
    setTimeout(function () { slots.classList.remove('shake'); }, 360);
    say(wrongs >= 2 ? COPY.k2 : COPY.k3, true);
    buf = '';
    setTimeout(render, 220);
  }

  function press(k) {
    if (done) return;
    if (k === 'del') { buf = buf.slice(0, -1); render(); return; }
    if (k === 'hint') {
      say(COPY.k4, false);
      return;
    }
    if (buf.length >= 4) return;
    buf += k;
    render();
    if (buf.length === 4) setTimeout(submit, 180);
  }

  pad.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-k]');
    if (b) press(b.getAttribute('data-k'));
  });
  document.addEventListener('keydown', function (e) {
    if (done) return;
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('del');
  });

  function autoType(ms) {
    if (done) return;
    var i = 0;
    if (auto) clearInterval(auto);
    auto = setInterval(function () {
      if (i >= CODE.length) { clearInterval(auto); auto = null; return; }
      press(CODE[i]); i++;
    }, ms);
  }

  if (skip) skip.addEventListener('click', function () { autoType(320); });
  if (again) again.addEventListener('click', function () {
    done = false; buf = ''; wrongs = 0; render();
    say(COPY.k5, false);
    if (reveal) reveal.hidden = true;
    if (cue) cue.hidden = false;
    if (hint) hint.innerHTML = COPY.k6;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('sirr:open', function () {
    setTimeout(function () { if (window.Sense.DEMO) autoType(300); }, 350);
  });

  if (window.Sense.DEMO && !document.getElementById('gate')) {
    if (new URLSearchParams(location.search).has('after')) {
      setTimeout(function () { buf = CODE; render(); finish(); }, 120);
    } else {
      setTimeout(function () { autoType(280); }, 150);
    }
  }

  render();
  window.SIRR_DEMO = function () { if (done) { if (again) again.click(); } setTimeout(function () { autoType(300); }, 420); };
})();
