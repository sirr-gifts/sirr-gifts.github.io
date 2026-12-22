(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: '<i></i> سيبي إيدك… المكان بيسخن',
    k1: '<i></i> حُطّي إيدك تاني، الحرارة بتنزل',
    k2: '<i></i> حُطّي إيدك وسيبيها'
  };
  var palm = document.getElementById('palm'), fill = document.getElementById('fill'),
      nowarm = document.getElementById('nowarm'), hint = document.getElementById('hint'),
      skip = document.getElementById('skip'), reveal = document.getElementById('reveal'),
      again = document.getElementById('again'), cue = document.getElementById('cue');

  var p = 0, holding = false, done = false, auto = null, last = 0;

  function paint() {
    palm.style.setProperty('--p', p.toFixed(3));
    if (fill) fill.style.width = (p * 100).toFixed(1) + '%';
  }

  function finish() {
    if (done) return;
    done = true; holding = false;
    if (auto) { clearInterval(auto); auto = null; }
    if (cue) cue.hidden = true;
    if (nowarm) nowarm.style.opacity = 0;
    if (reveal) {
      reveal.hidden = false;
      setTimeout(function () { reveal.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 260);
    }
  }

  function tick(now) {
    var dt = last ? Math.min(140, now - last) : 16;
    last = now;
    if (!done) {
      p = holding ? Math.min(1, p + dt / 9000) : Math.max(0, p - dt / 14000);
      paint();
      if (p >= 1) finish();
    }
    requestAnimationFrame(tick);
  }

  function place(e) {
    var r = palm.getBoundingClientRect();
    palm.style.setProperty('--x', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
    palm.style.setProperty('--y', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
  }

  palm.addEventListener('pointerdown', function (e) {
    if (done) return;
    holding = true; place(e);
    if (hint) hint.innerHTML = COPY.k0;
    if (palm.setPointerCapture) { try { palm.setPointerCapture(e.pointerId); } catch (err) {} }
  });
  palm.addEventListener('pointermove', function (e) { if (!done) place(e); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) {
    palm.addEventListener(t, function () {
      holding = false;
      if (!done && hint) hint.innerHTML = COPY.k1;
    });
  });

  function autoHeat(ms) {
    if (done) return;
    var t0 = performance.now();
    if (auto) clearInterval(auto);
    auto = setInterval(function () {
      var k = Math.min(1, (performance.now() - t0) / ms);
      p = k; paint();
      if (k >= 1) { clearInterval(auto); auto = null; finish(); }
    }, 60);
  }

  if (skip) skip.addEventListener('click', function () { autoHeat(2600); });
  if (again) again.addEventListener('click', function () {
    done = false; p = 0; holding = false; paint();
    if (reveal) reveal.hidden = true;
    if (cue) cue.hidden = false;
    if (nowarm) nowarm.style.opacity = '';
    if (hint) hint.innerHTML = COPY.k2;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('sirr:open', function () {
    setTimeout(function () { if (window.Sense.DEMO) autoHeat(3200); }, 350);
  });

  if (window.Sense.DEMO && !document.getElementById('gate')) {
    if (new URLSearchParams(location.search).has('after')) {
      setTimeout(function () { p = 1; paint(); finish(); }, 120);
    } else {
      setTimeout(function () { autoHeat(1600); }, 150);
    }
  }

  paint();
  requestAnimationFrame(tick);
  window.SIRR_DEMO = function () { if (done) { if (again) again.click(); } setTimeout(function () { autoHeat(2600); }, 420); };
})();
