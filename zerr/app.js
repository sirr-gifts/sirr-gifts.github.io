(function () {
  'use strict';
  var pads = document.getElementById('pads'), simonhint = document.getElementById('simonhint');
  var seq = [], at = 0, playing = false, auto = null;
  function say(t) { if (simonhint) simonhint.textContent = t; }
  function newSeq() {
    seq = [];
    for (var i = 0; i < 3; i++) seq.push(Math.floor(Math.random() * 4));
  }
  function flash(i, ms) {
    var b = pads.querySelector('button[data-i="' + i + '"]');
    if (!b) return;
    b.classList.add('lit');
    setTimeout(function () { b.classList.remove('lit'); }, ms);
  }
  function play() {
    playing = true; at = 0;
    say('بصي على الترتيب…');
    seq.forEach(function (i, n) {
      setTimeout(function () {
        flash(i, 380);
        if (n === seq.length - 1) setTimeout(function () { playing = false; say('دورك… كرّري'); }, 520);
      }, 420 + n * 620);
    });
  }
  pads.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]');
    if (!b || playing || Kit.isDone()) return;
    var i = +b.getAttribute('data-i');
    flash(i, 200);
    if (i === seq[at]) {
      at++;
      Kit.progress(at / seq.length);
      if (at >= seq.length) { say('تمام. اتفضلي.'); setTimeout(function () { Kit.finish(); }, 420); }
    } else {
      at = 0;
      Kit.progress(0);
      say('مش الترتيب ده. تاني.');
      setTimeout(play, 800);
    }
  });
  function autoPlay(ms) {
    playing = true;
    Kit.auto(ms, function (k) {
      var n = Math.floor(k * seq.length);
      Kit.progress(k);
      if (n > at) { at = n; flash(seq[n - 1], 220); }
    }, function () { Kit.finish(); });
  }
  Kit.onSkip(function () { autoPlay(2400); });
  Kit.onReset(function () { newSeq(); at = 0; playing = false; Kit.progress(0); say('استني… هوريك الترتيب'); setTimeout(play, 500); });
  Kit.onOpen(function () {
    newSeq();
    if (!Kit.isDemo()) { setTimeout(play, 500); return; }
    if (Kit.isAfter()) { Kit.progress(1); Kit.finish(); } else { setTimeout(play, 300); setTimeout(function () { autoPlay(1600); }, 1800); }
  });
  Kit.demo(function () { newSeq(); at = 0; setTimeout(function () { autoPlay(2200); }, 300); });
  newSeq();
})();
