/* ==========================================================================
   سرّ | SIRR — أُسْطُورَة
   شات بيتكتب لوحده، وبعده قلوب، وآخر حاجة ورد.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var scene   = $('scene'),
      thread  = $('thread'),
      cue     = $('cue'),
      hbtn    = $('hbtn'),
      skip    = $('skip'),
      again   = $('again'),
      reveal  = $('reveal'),
      hearts  = $('hearts'),
      roses   = $('roses'),
      svg     = $('roseSvg');

  var timers = [];
  function T(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearT() { timers.forEach(clearTimeout); timers = []; }

  /* ---------- كلام الشات ---------- */
  var MSGS = [
    { who: 'her', t: 'هتعمل إيه آخر يوم في السنة؟', time: '١١:٥٨ م' },
    { who: 'him', t: 'هجيبلك ورد.', time: '١١:٥٨ م' },
    { who: 'her', t: 'ورد؟ 😅', time: '١١:٥٩ م' },
    { who: 'him', t: 'بس عارفة إيه معنى وردة في آخر السنة؟', time: '١١:٥٩ م' },
    { who: 'her', t: 'إيه؟', time: '١١:٥٩ م' },
    { who: 'him', t: 'هتعرفي لما توصلك.', time: '١١:٥٩ م' }
  ];

  function mk(tag, cls) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    return e;
  }

  function bubble(m) {
    var b = mk('div', 'msg msg--' + m.who);
    var p = mk('p', 'msg__b');
    p.textContent = m.t;
    var meta = mk('span', 'msg__meta');
    var tm = mk('span', 'msg__t');
    tm.textContent = m.time;
    meta.appendChild(tm);
    if (m.who === 'him') {
      meta.insertAdjacentHTML('beforeend',
        '<svg class="tick" viewBox="0 0 17 12" aria-hidden="true"><path d="M1.2 6.4 L4.9 10 L11.6 1.6"/><path d="M6.6 6.4 L10.3 10 L16.4 1.6"/></svg>');
    }
    p.appendChild(meta);
    b.appendChild(p);
    return b;
  }

  function typing() {
    var b = mk('div', 'msg msg--her msg--typing');
    b.innerHTML = '<i></i><i></i><i></i>';
    thread.appendChild(b);
    scrollDown();
    return b;
  }

  function scrollDown() { thread.scrollTop = thread.scrollHeight; }

  /* ---------- تشغيل الشات ---------- */
  function playChat() {
    thread.innerHTML = '';
    var t = 420;
    MSGS.forEach(function (m) {
      if (m.who === 'her') {
        T(function () {
          var ty = typing();
          T(function () {
            if (ty.parentNode) ty.remove();
            thread.appendChild(bubble(m));
            scrollDown();
          }, 820);
        }, t);
        t += 1180;
      } else {
        T(function () {
          thread.appendChild(bubble(m));
          scrollDown();
        }, t);
        t += 920;
      }
    });
    T(showCue, t + 380);
  }

  var waitEl = $('wait'), hintEl = $('hint');
  function showCue() {
    if (waitEl) waitEl.hidden = true;
    if (hbtn) hbtn.hidden = false;
    if (hintEl) hintEl.hidden = false;
    if (skip) skip.hidden = false;
  }
  function hideCue() {
    if (waitEl) waitEl.hidden = true;
    if (hbtn) hbtn.hidden = true;
    if (hintEl) hintEl.hidden = true;
    if (skip) skip.hidden = true;
  }

  /* ---------- القلوب ---------- */
  var HEART = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.4-4.7-7.4-10A4.6 4.6 0 0 1 12 8.2a4.6 4.6 0 0 1 7.4 2.8c0 5.3-7.4 10-7.4 10z"/></svg>';
  var HUES = ['#e8435f', '#f06a80', '#d92b47', '#ff8fa3', '#c8152f'];

  function rain() {
    hearts.innerHTML = '';
    for (var i = 0; i < 32; i++) {
      var h = mk('span', 'heart');
      var size = 10 + Math.random() * 13;
      h.style.left = (Math.random() * 96) + '%';
      h.style.width = size + 'px';
      h.style.height = size + 'px';
      h.style.color = HUES[i % HUES.length];
      h.style.animationDuration = (2.1 + Math.random() * 1.7).toFixed(2) + 's';
      h.style.animationDelay = (Math.random() * 1.1).toFixed(2) + 's';
      h.style.setProperty('--rot', (Math.random() * 90 - 45).toFixed(0) + 'deg');
      h.style.opacity = (0.6 + Math.random() * 0.4).toFixed(2);
      h.innerHTML = HEART;
      hearts.appendChild(h);
    }
  }

  /* ---------- الورد ---------- */
  var drawn = false;

  function drawRoses() {
    if (drawn) return;
    drawn = true;
    var seed = 20261231;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }

    var out = [];
    out.push('<defs>');
    var rings = [['g0', '#4d050f', '#9d1628'], ['g1', '#6d0818', '#bd1f34'],
                 ['g2', '#8f0f22', '#d8404f'], ['g3', '#ab1a2f', '#ee7a89']];
    rings.forEach(function (r) {
      out.push('<linearGradient id="' + r[0] + '" x1="0" y1="1" x2="0.25" y2="0">' +
        '<stop offset="0" stop-color="' + r[1] + '"/><stop offset="1" stop-color="' + r[2] + '"/></linearGradient>');
    });
    out.push('<radialGradient id="hl"><stop offset="0" stop-color="#ffe1e6" stop-opacity=".26"/>' +
      '<stop offset="1" stop-color="#ffe1e6" stop-opacity="0"/></radialGradient>');
    out.push('<linearGradient id="lf" x1="0" y1="1" x2="0.3" y2="0">' +
      '<stop offset="0" stop-color="#08120c"/><stop offset="1" stop-color="#22402b"/></linearGradient>');
    out.push('<radialGradient id="bg" cx="50%" cy="38%" r="78%">' +
      '<stop offset="0" stop-color="#4a0b16"/><stop offset="0.55" stop-color="#28060e"/><stop offset="1" stop-color="#100208"/></radialGradient>');
    out.push('<radialGradient id="vig" cx="50%" cy="50%" r="72%">' +
      '<stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>');
    out.push('<radialGradient id="core"><stop offset="0" stop-color="#2a0308" stop-opacity=".6"/>' +
      '<stop offset="0.7" stop-color="#2a0308" stop-opacity=".18"/><stop offset="1" stop-color="#2a0308" stop-opacity="0"/></radialGradient>');
    out.push('</defs>');
    out.push('<rect width="360" height="410" fill="url(#bg)"/>');

    /* ورق ورا الورد */
    for (var i = 0; i < 20; i++) {
      var lx = rnd() * 380 - 10, ly = 30 + rnd() * 370;
      var lh = 26 + rnd() * 26, lw = lh * 0.46;
      var la = rnd() * 360;
      out.push('<g transform="translate(' + lx.toFixed(1) + ',' + ly.toFixed(1) + ') rotate(' + la.toFixed(0) + ')">' +
        '<path d="M0 0 C ' + (-lw * 0.6) + ' ' + (-lh * 0.45) + ' ' + (-lw * 0.5) + ' ' + (-lh * 0.9) + ' 0 ' + (-lh) +
        ' C ' + (lw * 0.5) + ' ' + (-lh * 0.9) + ' ' + (lw * 0.6) + ' ' + (-lh * 0.45) + ' 0 0 Z" fill="url(#lf)" opacity=".95"/>' +
        '<path d="M0 0 L0 ' + (-lh * 0.88) + '" stroke="#0d1c13" stroke-width="1" opacity=".7"/></g>');
    }

    /* الورد */
    var spots = [
      [30, 48, 46], [112, 26, 40], [202, 58, 54], [300, 34, 44], [356, 96, 38],
      [58, 142, 56], [158, 128, 46], [252, 152, 58], [342, 162, 44],
      [26, 244, 50], [128, 236, 62], [232, 252, 50], [332, 246, 54],
      [66, 342, 58], [180, 340, 50], [286, 352, 56], [356, 316, 40]
    ];

    spots.sort(function (a, b) { return a[1] - b[1]; });
    spots.forEach(function (s) { out.push(rose(s[0], s[1], s[2], rnd() * 360)); });

    out.push('<rect width="360" height="410" fill="url(#vig)"/>');
    svg.innerHTML = out.join('');

    function rose(x, y, r, rot) {
      var g = '<g transform="translate(' + x + ',' + y + ') rotate(' + rot.toFixed(0) + ')">';
      g += '<ellipse cx="1" cy="4" rx="' + (r * 1.06).toFixed(1) + '" ry="' + (r * 1.02).toFixed(1) + '" fill="#21030a" opacity=".5"/>';
      var cfg = [[5, 1.0, 0], [4, 0.70, 1], [3, 0.47, 2], [2, 0.29, 3]];
      for (var ri = 0; ri < cfg.length; ri++) {
        var n = cfg[ri][0], k = cfg[ri][1], gi = cfg[ri][2];
        for (var i = 0; i < n; i++) {
          var a = 360 / n * i + ri * 19 + (rnd() * 12 - 6);
          var h = r * k * (0.93 + rnd() * 0.14), w = h * 0.63;
          var d = 'M0 0 C ' + (-w).toFixed(1) + ' ' + (-h * 0.26).toFixed(1) + ' ' +
                  (-w * 0.9).toFixed(1) + ' ' + (-h * 0.9).toFixed(1) + ' 0 ' + (-h).toFixed(1) +
                  ' C ' + (w * 0.9).toFixed(1) + ' ' + (-h * 0.9).toFixed(1) + ' ' +
                  w.toFixed(1) + ' ' + (-h * 0.26).toFixed(1) + ' 0 0 Z';
          g += '<path d="' + d + '" fill="url(#' + ['g0', 'g1', 'g2', 'g3'][gi] + ')" transform="rotate(' + a.toFixed(1) + ')"/>';
        }
      }
      g += '<circle r="' + (r * 0.56).toFixed(1) + '" fill="url(#core)"/>';
      g += '<circle r="' + (r * 0.11).toFixed(1) + '" fill="#3c050c"/>';
      g += '<path d="M ' + (-r * 0.2).toFixed(1) + ' 0 a ' + (r * 0.2).toFixed(1) + ' ' + (r * 0.2).toFixed(1) +
           ' 0 1 1 ' + (r * 0.4).toFixed(1) + ' 0 a ' + (r * 0.13).toFixed(1) + ' ' + (r * 0.13).toFixed(1) +
           ' 0 1 0 ' + (-r * 0.26).toFixed(1) + ' 0" fill="none" stroke="#38040a" stroke-width="' + (r * 0.055).toFixed(1) + '" opacity=".9"/>';
      g += '<ellipse cx="' + (-r * 0.22).toFixed(1) + '" cy="' + (-r * 0.3).toFixed(1) + '" rx="' + (r * 0.36).toFixed(1) +
           '" ry="' + (r * 0.22).toFixed(1) + '" fill="url(#hl)" transform="rotate(-24 ' +
           (-r * 0.24).toFixed(1) + ' ' + (-r * 0.26).toFixed(1) + ')"/>';
      g += '</g>';
      return g;
    }
  }

  function petals() {
    for (var i = 0; i < 7; i++) {
      var p = mk('span', 'petal');
      p.style.left = (6 + Math.random() * 88) + '%';
      p.style.animationDuration = (7 + Math.random() * 6).toFixed(1) + 's';
      p.style.animationDelay = (-Math.random() * 8).toFixed(1) + 's';
      p.style.opacity = (0.45 + Math.random() * 0.4).toFixed(2);
      roses.appendChild(p);
    }
  }

  /* ---------- المشاهد ---------- */
  function openHearts() {
    if (scene.classList.contains('is-hearts') || scene.classList.contains('is-roses')) return;
    hideCue();
    scene.classList.add('is-hearts');
    rain();
    T(function () {
      scene.classList.remove('is-hearts');
      scene.classList.add('is-roses');
      drawRoses();
      petals();
      T(function () {
        if (!reveal) return;
        reveal.hidden = false;
        setTimeout(function () { reveal.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 260);
      }, 950);
    }, 3000);
  }

  function jumpEnd() {
    clearT();
    hideCue();
    scene.classList.remove('is-hearts');
    scene.classList.add('is-roses');
    drawRoses();
    petals();
    if (reveal) {
      reveal.hidden = false;
      setTimeout(function () { reveal.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 260);
    }
  }

  function start() {
    clearT();
    thread.innerHTML = '';
    hearts.innerHTML = '';
    scene.classList.remove('is-hearts', 'is-roses');
    if (reveal) reveal.hidden = true;
    hideCue();
    if (waitEl) waitEl.hidden = false;
    playChat();
  }

  if (hbtn) hbtn.addEventListener('click', openHearts);
  if (skip) skip.addEventListener('click', jumpEnd);
  if (again) again.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    start();
  });

  /* زر «شوف الحركة» */
  window.SIRR_DEMO = function () {
    start();
    T(openHearts, 6900);
  };

  var booted = false;
  function boot() { if (booted) return; booted = true; start(); }
  window.addEventListener('load', boot);
  if (document.readyState === 'complete') boot();
})();
