(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: 'امسحي هنا',
    k1: '<i></i> كمّلي… لسه في فضة',
    k2: '<i></i> امسحي بإيدك على الفضة'
  };
  var wrap = document.getElementById('scratch'), cv = document.getElementById('foil'),
      hint = document.getElementById('hint'), fill = document.getElementById('fill'),
      skip = document.getElementById('skip'), reveal = document.getElementById('reveal'),
      again = document.getElementById('again'), cue = document.getElementById('cue');

  var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
  var done = false, drawing = false, last = null, auto = null, W = 0, H = 0, checkT = 0;

  function foil() {
    var r = wrap.getBoundingClientRect();
    W = Math.round(r.width * dpr); H = Math.round(r.height * dpr);
    cv.width = W; cv.height = H;
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#c9cbd2');
    g.addColorStop(.35, '#9aa0ab');
    g.addColorStop(.55, '#e2e4ea');
    g.addColorStop(.8, '#8f959f');
    g.addColorStop(1, '#c2c6ce');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // حبيبات معدنية
    for (var i = 0; i < 900; i++) {
      ctx.fillStyle = 'rgba(255,255,255,' + (Math.random() * .10).toFixed(2) + ')';
      ctx.fillRect(Math.random() * W, Math.random() * H, 1.5 * dpr, 1.5 * dpr);
    }
    ctx.fillStyle = 'rgba(40,44,52,.55)';
    ctx.font = '700 ' + (15 * dpr) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(COPY.k0, W / 2, H / 2);
  }

  function rub(x, y) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26 * dpr, 0, Math.PI * 2);
    ctx.fill();
    if (last) {
      ctx.lineWidth = 52 * dpr;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    last = { x: x, y: y };
  }

  function cleared() {
    try {
      var d = ctx.getImageData(0, 0, W, H).data, n = 0, t = 0;
      for (var i = 3; i < d.length; i += 40) { t++; if (d[i] < 40) n++; }
      return n / t;
    } catch (e) { return 1; }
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

  function pos(e) {
    var r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr };
  }

  cv.addEventListener('pointerdown', function (e) {
    if (done) return;
    drawing = true; last = null;
    var p = pos(e); rub(p.x, p.y);
    if (hint) hint.innerHTML = COPY.k1;
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
  });
  cv.addEventListener('pointermove', function (e) {
    if (!drawing || done) return;
    var p = pos(e); rub(p.x, p.y);
    var now = performance.now();
    if (now - checkT > 220) {
      checkT = now;
      var c = cleared();
      if (fill) fill.style.width = Math.min(100, c * 100 / .55 * 100 / 100).toFixed(0) + '%';
      if (c > .55) finish();
    }
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) {
    cv.addEventListener(t, function () { drawing = false; last = null; });
  });

  function autoRub(ms) {
    if (done) return;
    var t0 = performance.now();
    if (auto) clearInterval(auto);
    auto = setInterval(function () {
      var k = Math.min(1, (performance.now() - t0) / ms);
      ctx.globalCompositeOperation = 'destination-out';
      for (var i = 0; i < 7; i++) {
        var x = Math.random() * W, y = Math.random() * H;
        ctx.beginPath(); ctx.arc(x, y, 30 * dpr, 0, Math.PI * 2); ctx.fill();
      }
      if (fill) fill.style.width = (k * 100).toFixed(0) + '%';
      if (k >= 1) { clearInterval(auto); auto = null; finish(); }
    }, 60);
  }

  if (skip) skip.addEventListener('click', function () { autoRub(2200); });
  if (again) again.addEventListener('click', function () {
    done = false; foil();
    if (fill) fill.style.width = '0%';
    if (reveal) reveal.hidden = true;
    if (cue) cue.hidden = false;
    if (hint) hint.innerHTML = COPY.k2;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('sirr:open', function () {
    setTimeout(function () { foil(); if (window.Sense.DEMO) autoRub(3200); }, 200);
  });

  if (window.Sense.DEMO && !document.getElementById('gate')) {
    setTimeout(function () {
      foil();
      if (new URLSearchParams(location.search).has('after')) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillRect(0, 0, W, H);
        setTimeout(finish, 120);
      } else {
        setTimeout(function () { autoRub(1600); }, 150);
      }
    }, 120);
  } else {
    window.addEventListener('load', foil);
  }

  window.SIRR_DEMO = function () { if (done) { if (again) again.click(); } setTimeout(function () { autoRub(2400); }, 420); };
})();
