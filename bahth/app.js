/* ==========================================================================
   سرّ | SIRR — بَحْث
   البحث بيكتب نفسه، النتيجة اسمها، وبعدها ٢٠٢٧ والعدّاد والوعود والرسايل والصور.
   ========================================================================== */
(function () {
  'use strict';

  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function $(id) { return document.getElementById(id); }
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var timers = [];
  function T(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearT() { timers.forEach(clearTimeout); timers = []; }

  var find = $('find'), qtext = $('qtext'), caret = $('caret'), status = $('status'),
      res = $('res'), findHint = $('findHint'), nameSec = $('name'), toNye = $('toNye'),
      nye = $('nye'), toCounter = $('toCounter'), counter = $('counter'),
      again = $('again'), audio = $('audio'), player = $('player'), plabel = $('plabel');

  var QUERY = (find && find.getAttribute('data-q')) || '';
  var typed = false, opened = false, pUpd = function () {};

  /* ---------- ١ · البحث بيكتب نفسه ---------- */
  function typeQuery() {
    if (typed || !qtext) return;
    typed = true;
    if (RM) {
      qtext.textContent = QUERY;
      if (caret) caret.classList.add('is-done');
      showRes(500);
      return;
    }
    var i = 0;
    (function step() {
      qtext.textContent = QUERY.slice(0, ++i);
      if (i < QUERY.length) {
        T(step, 44 + Math.random() * 40);
      } else {
        if (caret) caret.classList.add('is-done');
        T(function () { showRes(0); }, 420);
      }
    })();
  }

  function showRes(delay) {
    T(function () {
      if (status) status.classList.add('is-gone');
      T(function () { if (status) status.hidden = true; }, 400);
      if (res) res.hidden = false;
      if (findHint) findHint.innerHTML = '<i></i> دوسي على «لقيناها»';
    }, delay || 0);
  }

  /* ---------- الأغنية ---------- */
  function playSong() {
    if (!audio || !audio.paused) return;
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
  }
  if (audio) {
    audio.addEventListener('play', function () {
      if (player) player.setAttribute('aria-pressed', 'true');
      if (plabel) plabel.textContent = 'وقّف الأغنية';
    });
    audio.addEventListener('pause', function () {
      if (player) player.setAttribute('aria-pressed', 'false');
      if (plabel) plabel.textContent = 'شغّل الأغنية';
    });
  }

  /* ---------- ٢ · النتيجة ---------- */
  function scrollTo(el, off) {
    if (!el) return;
    var y = el.getBoundingClientRect().top + (window.pageYOffset || 0) + (off || 0);
    window.scrollTo({ top: Math.max(0, y), behavior: RM ? 'auto' : 'smooth' });
  }

  function openName() {
    if (opened) return;
    opened = true;
    playSong();
    if (findHint) findHint.style.opacity = '0';
    if (nameSec) {
      nameSec.hidden = false;
      T(function () {
        nameSec.classList.add('in');
        nameSec.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
      }, 60);
    }
    T(function () { if (toNye) toNye.classList.add('in'); }, RM ? 400 : 2000);
  }

  var foundBtn = $('found');
  if (foundBtn) foundBtn.addEventListener('click', openName);
  if (toNye) toNye.addEventListener('click', function () {
    document.body.classList.remove('is-gated');
    scrollTo(nye);
    setTimeout(function () { startFx(); }, 420);
  });
  if (toCounter) toCounter.addEventListener('click', function () { scrollTo(counter); });

  /* ---------- ٣ · ٢٠٢٧: النار ---------- */
  var fx = $('fx');
  var ctx = (fx && fx.getContext) ? fx.getContext('2d') : null;
  var PAL = ['#f3c98b', '#ffd79a', '#e79aa8', '#ff9db4', '#fdf7ec', '#d9b26b'];
  var W = 0, H = 0, DPR = 1, parts = [], rockets = [], flashes = [],
      raf = 0, running = false, last = 0, nextLaunch = 0;

  function fxSize() {
    if (!fx || !ctx) return;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = fx.clientWidth || 1;
    H = fx.clientHeight || 1;
    fx.width = Math.round(W * DPR);
    fx.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function burst(x, y) {
    var ring = Math.random() < 0.28;
    var n = ring ? 54 : 44 + Math.round(Math.random() * 26);
    var base = PAL[Math.floor(Math.random() * PAL.length)];
    var sp = 2.3 + Math.random() * 1.6;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * 6.2832 + Math.random() * 0.1;
      var v = ring ? sp * 1.15 : sp * (0.32 + Math.random() * 0.9);
      parts.push({
        x: x, y: y, px: x, py: y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        life: 1, decay: 0.0065 + Math.random() * 0.007,
        color: Math.random() < 0.82 ? base : PAL[Math.floor(Math.random() * PAL.length)],
        size: 1.3 + Math.random() * 1.1
      });
    }
    flashes.push({ x: x, y: y, life: 1 });
    if (parts.length > 1400) parts.splice(0, parts.length - 1400);
  }

  function launch() {
    var x = W * (0.18 + Math.random() * 0.64);
    rockets.push({
      x: x, y: H + 4, px: x, py: H + 4,
      ty: H * (0.08 + Math.random() * 0.34),
      vy: -(H * 0.017) - Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 0.6,
      color: PAL[Math.floor(Math.random() * PAL.length)]
    });
  }

  function frame(t) {
    if (!running || !ctx) return;
    var dt = last ? Math.min(34, t - last) : 16.7;
    last = t;
    var k = dt / 16.7;
    var i, p;

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(6,1,10,' + Math.min(0.24, 0.13 * k).toFixed(3) + ')';
    ctx.fillRect(0, 0, W, H);

    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';

    for (i = flashes.length - 1; i >= 0; i--) {
      var f = flashes[i];
      f.life -= 0.045 * k;
      if (f.life <= 0) { flashes.splice(i, 1); continue; }
      var rr = (1 - f.life) * 64 + 14;
      var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, rr);
      g.addColorStop(0, 'rgba(255,240,214,' + (f.life * 0.5).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255,214,160,0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(f.x, f.y, rr, 0, 6.2832); ctx.fill();
    }

    if (t > nextLaunch) {
      launch();
      if (Math.random() < 0.3) launch();
      nextLaunch = t + 460 + Math.random() * 760;
    }

    for (i = rockets.length - 1; i >= 0; i--) {
      var r = rockets[i];
      r.px = r.x; r.py = r.y;
      r.x += r.vx * k; r.y += r.vy * k; r.vy += 0.06 * k;
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(r.px, r.py); ctx.lineTo(r.x, r.y); ctx.stroke();
      if (r.y <= r.ty) { burst(r.x, r.y); rockets.splice(i, 1); }
    }

    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i];
      p.px = p.x; p.py = p.y;
      p.x += p.vx * k; p.y += p.vy * k;
      p.vx *= Math.pow(0.982, k);
      p.vy = p.vy * Math.pow(0.982, k) + 0.045 * k;
      p.life -= p.decay * k;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, p.life * 1.15);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size * (0.55 + p.life * 0.7);
      ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }

  function drawStatic() {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    [[0.32, 0.24, 1], [0.7, 0.18, 0.82], [0.5, 0.4, 0.68]].forEach(function (q) {
      var cx = q[0] * W, cy = q[1] * H, rr = 92 * q[2];
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr);
      g.addColorStop(0, 'rgba(255,232,196,.5)');
      g.addColorStop(0.4, 'rgba(231,154,168,.24)');
      g.addColorStop(1, 'rgba(231,154,168,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 6.2832); ctx.fill();
    });
  }

  function startFx() {
    if (!ctx || running) return;
    fxSize();
    running = true;
    last = 0;
    nextLaunch = 0;
    if (RM) { drawStatic(); return; }
    raf = requestAnimationFrame(frame);
  }
  function stopFx() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  if (nye && ctx) {
    if ('IntersectionObserver' in window) {
      var fxo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) startFx(); else stopFx(); });
      }, { threshold: 0.2 });
      fxo.observe(nye);
    }
    window.addEventListener('resize', function () {
      if (running) { fxSize(); if (RM) drawStatic(); }
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stopFx(); return; }
      var b = nye.getBoundingClientRect();
      if (b.top < window.innerHeight && b.bottom > 0) startFx();
    });
  }

  /* ---------- ٤ · العدّاد ---------- */
  var SINCE = new Date(2025, 11, 10, 0, 0, 0); /* ١٠ ديسمبر — بيتغير في نسخة كل عميل */
  var cells = { y: $('cY'), m: $('cM'), d: $('cD'), h: $('cH'), mi: $('cMi'), s: $('cS') };

  function put(el, v) {
    if (!el) return;
    var t = ar(v);
    if (el.textContent !== t) el.textContent = t;
  }

  function tickCount() {
    var now = new Date();
    var y = now.getFullYear() - SINCE.getFullYear(),
        m = now.getMonth() - SINCE.getMonth(),
        d = now.getDate() - SINCE.getDate(),
        h = now.getHours() - SINCE.getHours(),
        mi = now.getMinutes() - SINCE.getMinutes(),
        s = now.getSeconds() - SINCE.getSeconds();
    if (s < 0) { s += 60; mi--; }
    if (mi < 0) { mi += 60; h--; }
    if (h < 0) { h += 24; d--; }
    if (d < 0) { d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); m--; }
    if (m < 0) { m += 12; y--; }
    put(cells.y, y); put(cells.m, m); put(cells.d, d);
    put(cells.h, pad2(h)); put(cells.mi, pad2(mi)); put(cells.s, pad2(s));
  }

  /* ---------- ٨ · فاضل على ٢٠٢٧ ---------- */
  var tillK = $('tillK'), tillV = $('tillV'), tillS = $('tillS');
  var TARGET = new Date(2027, 0, 1, 0, 0, 0);

  function tickTill() {
    if (!tillV) return;
    var ms = TARGET - new Date();
    if (ms <= 0) {
      if (tillK) tillK.textContent = 'السنة بدأت';
      tillV.classList.add('is-off');
      tillV.innerHTML = '<b>٢٠٢٧ وصلت، وإحنا فيها سوا ❤️</b>';
      if (tillS) tillS.textContent = 'وأول واحد قالك كل سنة وإنتي طيبة، كان أنا.';
      return;
    }
    var s = Math.floor(ms / 1000),
        d = Math.floor(s / 86400),
        h = Math.floor((s % 86400) / 3600),
        mi = Math.floor((s % 3600) / 60),
        se = s % 60;
    var html = '<div><b>' + ar(d) + '</b><span>يوم</span></div>' +
               '<div><b>' + ar(pad2(h)) + '</b><span>ساعة</span></div>' +
               '<div><b>' + ar(pad2(mi)) + '</b><span>دقيقة</span></div>' +
               '<div><b>' + ar(pad2(se)) + '</b><span>ثانية</span></div>';
    if (tillV.innerHTML !== html) tillV.innerHTML = html;
  }

  function tickAll() { tickCount(); tickTill(); }
  tickAll();
  setInterval(tickAll, 1000);

  /* ---------- ٥ · الوعود ---------- */
  var plist = $('plist'), pcount = $('pcount'), ptotal = $('ptotal');
  var prs = plist ? [].slice.call(plist.querySelectorAll('.pr')) : [];

  pUpd = function () {
    var n = prs.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; }).length;
    if (pcount) pcount.textContent = ar(n);
  };
  if (ptotal) ptotal.textContent = ar(prs.length);
  prs.forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') === 'true';
      b.setAttribute('aria-pressed', on ? 'false' : 'true');
      pUpd();
    });
  });

  /* ---------- ٦ · الرسايل ---------- */
  [].forEach.call(document.querySelectorAll('.note'), function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') === 'true';
      b.setAttribute('aria-pressed', on ? 'false' : 'true');
    });
  });

  /* ---------- ظهور بالتمرير ---------- */
  var rvs = [].slice.call(document.querySelectorAll('.rv'));
  function sweep() {
    for (var i = rvs.length - 1; i >= 0; i--) {
      var el = rvs[i], b = el.getBoundingClientRect();
      if (b.top < window.innerHeight * 0.93 && b.bottom > -40) {
        el.classList.add('in');
        rvs.splice(i, 1);
      }
    }
  }
  window.addEventListener('scroll', sweep, { passive: true });
  window.addEventListener('resize', sweep);
  setInterval(sweep, 900);
  sweep();

  /* ---------- من الأول ---------- */
  function resetAll() {
    clearT();
    opened = false;
    typed = false;
    document.body.classList.add('is-gated');
    if (nameSec) { nameSec.hidden = true; nameSec.classList.remove('in'); }
    if (toNye) toNye.classList.remove('in');
    if (res) res.hidden = true;
    if (status) { status.hidden = false; status.classList.remove('is-gone'); }
    if (findHint) findHint.style.opacity = '';
    if (qtext) qtext.textContent = '';
    if (caret) caret.classList.remove('is-done');
    [].forEach.call(document.querySelectorAll('.note'), function (b) { b.setAttribute('aria-pressed', 'false'); });
    prs.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    pUpd();
    stopFx();
  }

  function restart() {
    resetAll();
    window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
    T(function () { typeQuery(); }, 620);
  }

  if (again) again.addEventListener('click', restart);

  /* زر «شوف الحركة» في النسخة التجريبية */
  window.SIRR_DEMO = restart;

  /* ---------- البدء ---------- */
  document.body.classList.add('is-gated');
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    T(typeQuery, 620);
  } else {
    document.addEventListener('DOMContentLoaded', function () { T(typeQuery, 620); });
  }
})();
