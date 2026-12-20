/* ==========================================================================
   سرّ | SIRR — الهدية التجريبية
   ========================================================================== */

(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------- نجوم الخلفية --------------------------- */
  var sky = document.querySelector('.sky');
  if (sky && !reduce) {
    for (var i = 0; i < 30; i++) {
      var s = document.createElement('i');
      s.className = 'star';
      var size = (Math.random() * 2.2 + 1).toFixed(1);
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.top = (Math.random() * 100).toFixed(2) + '%';
      s.style.setProperty('--dur', (Math.random() * 4 + 3).toFixed(2) + 's');
      s.style.setProperty('--delay', (Math.random() * 4).toFixed(2) + 's');
      sky.appendChild(s);
    }
  }

  /* ------------------------- الظهور مع التمرير ------------------------ */
  var blocks = document.querySelectorAll(
    '.screen--letter .letter, .screen--song .song, .screen--memories .head, .screen--close > *'
  );
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    blocks.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }

  /* ------------------------------ الأغنية ----------------------------- */
  var audio  = document.getElementById('audio');
  var player = document.getElementById('player');
  var play   = document.getElementById('play');
  var seek   = document.getElementById('seek');
  var cur    = document.getElementById('t-cur');
  var dur    = document.getElementById('t-dur');

  function fmt(t) {
    if (!isFinite(t) || t < 0) { t = 0; }
    var m = Math.floor(t / 60);
    var s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  if (audio && player && play && seek) {
    audio.addEventListener('loadedmetadata', function () {
      if (dur) { dur.textContent = fmt(audio.duration); }
    });
    audio.addEventListener('timeupdate', function () {
      var p = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
      seek.value = p;
      seek.style.setProperty('--p', p + '%');
      if (cur) { cur.textContent = fmt(audio.currentTime); }
    });
    audio.addEventListener('play', function () { player.classList.add('is-playing'); });
    audio.addEventListener('pause', function () { player.classList.remove('is-playing'); });
    audio.addEventListener('ended', function () {
      player.classList.remove('is-playing');
      seek.value = 0; seek.style.setProperty('--p', '0%');
      if (cur) { cur.textContent = '0:00'; }
    });
    audio.addEventListener('error', function () {
      player.classList.add('is-broken');
      if (dur) { dur.textContent = '—'; }
    });

    play.addEventListener('click', function () {
      if (audio.paused) {
        var p = audio.play();
        if (p && p.catch) { p.catch(function () {}); }
      } else {
        audio.pause();
      }
    });

    seek.addEventListener('input', function () {
      if (audio.duration) {
        audio.currentTime = (seek.value / 100) * audio.duration;
        seek.style.setProperty('--p', seek.value + '%');
      }
    });
  }

  /* ------------------------------ اللحظات ----------------------------- */
  var rail = document.getElementById('rail');
  var counter = document.getElementById('counter');
  var bar = document.getElementById('bar');
  var cards = rail ? Array.prototype.slice.call(rail.querySelectorAll('.polaroid')) : [];
  var arabic = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

  function toArabic(n) {
    return String(n).split('').map(function (d) {
      return arabic[+d] !== undefined ? arabic[+d] : d;
    }).join('');
  }

  function markCurrent() {
    if (!rail || !cards.length) { return; }
    var mid = rail.scrollLeft + rail.clientWidth / 2;
    var best = 0, bestD = Infinity;
    cards.forEach(function (c, i) {
      var center = c.offsetLeft + c.offsetWidth / 2;
      var d = Math.abs(center - mid);
      if (d < bestD) { bestD = d; best = i; }
    });
    cards.forEach(function (c, i) { c.classList.toggle('is-current', i === best); });
    if (counter) { counter.textContent = toArabic(best + 1) + ' من ' + toArabic(cards.length); }
    if (bar) { bar.style.width = (((best + 1) / cards.length) * 100) + '%'; }
  }

  if (rail && cards.length) {
    var raf = null;
    rail.addEventListener('scroll', function () {
      if (raf) { return; }
      raf = requestAnimationFrame(function () { raf = null; markCurrent(); });
    }, { passive: true });
    window.addEventListener('resize', markCurrent);
    markCurrent();
  }
})();
