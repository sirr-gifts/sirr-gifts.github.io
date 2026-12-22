(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: '٠١٢٣٤٥٦٧٨٩',
    k1: 'في صوت… نبدأ من الأول',
    k2: 'كمّلي سكوت…',
    k3: '<i></i> مفيش إذن ميكروفون — دوسي «مش قادرة أسكت؟» تحت',
    k4: 'كمّلي سكوت…',
    k5: 'اسكتي… وخليكي ساكتة',
    k6: '<i></i> اقفلي أي صوت حواليكي'
  };
  var quiet = document.getElementById('quiet'), count = document.getElementById('count'),
      cstate = document.getElementById('cstate'), hint = document.getElementById('hint'),
      fill = document.getElementById('fill'), skip = document.getElementById('skip'),
      reveal = document.getElementById('reveal'), again = document.getElementById('again'),
      cue = document.getElementById('cue');

  var TH = 0.12, NEED = 10000;
  var quietFrom = 0, noisy = false, done = false, mic = null, auto = null, demoMode = false;

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return COPY.k0[+d]; }); }

  function paint(p) {
    quiet.style.setProperty('--p', p.toFixed(3));
    quiet.style.setProperty('--n', noisy ? '1' : '0');
    if (fill) fill.style.width = (p * 100).toFixed(1) + '%';
    if (count) count.textContent = ar(Math.max(0, Math.ceil((NEED - p * NEED) / 1000)));
  }

  function finish() {
    if (done) return;
    done = true;
    if (mic) { mic.stop(); mic = null; }
    if (auto) { clearInterval(auto); auto = null; }
    if (cue) cue.hidden = true;
    if (reveal) {
      reveal.hidden = false;
      setTimeout(function () { reveal.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 260);
    }
  }

  function level(l) {
    if (done || demoMode) return;
    var bars = quiet.querySelectorAll('.pulse i');
    for (var i = 0; i < bars.length; i++) {
      bars[i].style.height = (10 + Math.min(1, l * 3.4) * 26 * (0.5 + Math.random() * 0.7)).toFixed(0) + 'px';
    }
    if (l > TH) {
      noisy = true;
      quietFrom = 0;
      if (cstate) { cstate.textContent = COPY.k1; cstate.classList.add('loud'); }
    } else if (!quietFrom) {
      quietFrom = performance.now();
      noisy = false;
      if (cstate) { cstate.textContent = COPY.k2; cstate.classList.remove('loud'); }
    }
  }

  function tick() {
    if (done) return;
    var p = quietFrom ? Math.min(1, (performance.now() - quietFrom) / NEED) : 0;
    paint(p);
    if (p >= 1) { finish(); return; }
    requestAnimationFrame(tick);
  }

  function startMic() {
    if (done || mic) return;
    if (!window.Sense.mic.start) return;
    mic = window.Sense.mic.start(level, function () {
      if (hint) hint.innerHTML = COPY.k3;
    });
  }

  function autoQuiet(ms) {
    if (done) return;
    demoMode = true;
    var t0 = performance.now();
    if (auto) clearInterval(auto);
    noisy = false;
    if (cstate) { cstate.textContent = COPY.k4; cstate.classList.remove('loud'); }
    auto = setInterval(function () {
      var k = Math.min(1, (performance.now() - t0) / ms);
      quietFrom = performance.now() - k * NEED;
      paint(k);
      if (k >= 1) { clearInterval(auto); auto = null; finish(); }
    }, 60);
  }

  if (skip) skip.addEventListener('click', function () { autoQuiet(2800); });
  if (again) again.addEventListener('click', function () {
    done = false; demoMode = false; noisy = false; quietFrom = 0;
    paint(0);
    if (reveal) reveal.hidden = true;
    if (cue) cue.hidden = false;
    if (cstate) { cstate.textContent = COPY.k5; cstate.classList.remove('loud'); }
    if (hint) hint.innerHTML = COPY.k6;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('sirr:open', function () {
    setTimeout(function () {
      if (window.Sense.DEMO) { autoQuiet(3600); return; }
      startMic();
    }, 350);
  });

  if (window.Sense.DEMO && !document.getElementById('gate')) {
    if (new URLSearchParams(location.search).has('after')) {
      setTimeout(function () { quietFrom = performance.now() - NEED; paint(1); finish(); }, 120);
    } else {
      setTimeout(function () { autoQuiet(1700); }, 150);
    }
  }

  paint(0);
  requestAnimationFrame(tick);
  window.SIRR_DEMO = function () { if (done) { if (again) again.click(); } setTimeout(function () { autoQuiet(2800); }, 420); };
})();
