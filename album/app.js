/* ==========================================================================
   سرّ | SIRR — أَلْبُوم
   الشمع بيتكسر، الظرف بيتفتح، وصفحة السكرابوك بتطلع منه.
   ========================================================================== */
(function () {
  'use strict';

  var scene  = document.getElementById('scene'),
      env    = document.getElementById('env'),
      seal   = document.getElementById('seal'),
      sheet  = document.getElementById('sheet'),
      reveal = document.getElementById('reveal'),
      cue    = document.getElementById('cue'),
      hint   = document.getElementById('hint'),
      skip   = document.getElementById('skip'),
      again  = document.getElementById('again'),
      audio  = document.getElementById('audio'),
      now    = document.getElementById('now'),
      npPlay = document.getElementById('npPlay'),
      npReset= document.getElementById('npReset'),
      npHeart= document.getElementById('npHeart'),
      npBar  = document.getElementById('npBar'),
      npFill = document.getElementById('npFill'),
      npCur  = document.getElementById('npCur'),
      npDur  = document.getElementById('npDur'),
      player = document.getElementById('player'),
      plabel = document.getElementById('plabel');

  var opened = false, timers = [];
  function T(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearT() { timers.forEach(clearTimeout); timers = []; }

  /* ---------- فتح الظرف ---------- */
  function grow() {
    scene.style.maxHeight = (sheet.offsetHeight + 8) + 'px';
  }

  function open(fast) {
    if (opened) return;
    opened = true;
    if (cue) cue.style.opacity = 0;
    T(function () { if (cue) cue.hidden = true; }, 420);

    if (fast) {
      seal.classList.add('is-broken');
      scene.classList.add('flap-open', 'is-open');
      scene.style.maxHeight = 'none';
      if (reveal) reveal.hidden = false;
      return;
    }

    T(function () { seal.classList.add('is-broken'); }, 130);
    T(function () { scene.classList.add('flap-open'); }, 420);
    T(function () {
      grow();
      scene.classList.add('is-open');
    }, 900);
    T(function () { scene.style.maxHeight = 'none'; }, 1950);
    T(function () { if (reveal) reveal.hidden = false; }, 2050);
  }

  function reset() {
    clearT();
    opened = false;
    seal.classList.remove('is-broken');
    scene.classList.remove('flap-open', 'is-open');
    scene.style.maxHeight = '';
    if (reveal) reveal.hidden = true;
    if (cue) { cue.hidden = false; cue.style.opacity = ''; }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (env) {
    env.addEventListener('click', function () { open(false); });
  }
  if (skip) skip.addEventListener('click', function () { open(true); });
  if (again) again.addEventListener('click', reset);
  window.addEventListener('resize', function () { if (opened) grow(); });
  window.addEventListener('load', function () { if (opened) grow(); });
  Array.prototype.forEach.call(document.images, function (im) {
    if (!im.complete) im.addEventListener('load', function () { if (opened) grow(); });
  });

  /* ---------- زر «شوف الحركة» ---------- */
  window.SIRR_DEMO = function () {
    if (opened) { reset(); setTimeout(function () { open(false); }, 500); }
    else { open(false); }
  };

  /* ---------- الأغنية: نفس ملف ../hawas-assets/audio/song.mp3 ---------- */
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function clock(s) {
    if (!isFinite(s) || s < 0) s = 0;
    s = Math.floor(s);
    return Math.floor(s / 60) + ':' + two(s % 60);
  }

  function syncPlay(isPlaying) {
    if (now) now.classList.toggle('is-playing', isPlaying);
    if (npPlay) {
      npPlay.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
      npPlay.setAttribute('aria-label', isPlaying ? 'وقّف الأغنية' : 'شغّل الأغنية');
    }
    if (player) player.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    if (plabel) plabel.textContent = isPlaying ? 'وقّف الأغنية' : 'شغّل الأغنية';
  }

  function toggle() {
    if (!audio) return;
    if (audio.paused) {
      audio.play().then(function () { syncPlay(true); }).catch(function () {
        syncPlay(false);
      });
    } else {
      audio.pause();
      syncPlay(false);
    }
  }

  if (audio) {
    audio.addEventListener('timeupdate', function () {
      var d = audio.duration;
      if (npFill && isFinite(d) && d > 0) npFill.style.width = (audio.currentTime / d * 100).toFixed(2) + '%';
      if (npCur) npCur.textContent = clock(audio.currentTime);
      if (npBar && isFinite(d) && d > 0) {
        npBar.setAttribute('aria-valuenow', String(Math.round(audio.currentTime / d * 100)));
      }
    });
    audio.addEventListener('loadedmetadata', function () {
      if (npDur) npDur.textContent = clock(audio.duration);
    });
    audio.addEventListener('play', function () { syncPlay(true); });
    audio.addEventListener('pause', function () { syncPlay(false); });
    audio.addEventListener('error', function () {
      if (npPlay) npPlay.disabled = true;
      if (npDur) npDur.textContent = '—';
    });
    // عشان الأغنية تبقى جاهزة أول ما يدوس
    try { audio.preload = 'metadata'; audio.load(); } catch (e) {}
  }

  if (npPlay) npPlay.addEventListener('click', toggle);
  if (npReset) npReset.addEventListener('click', function () {
    if (!audio) return;
    try { audio.currentTime = 0; } catch (e) {}
    if (npFill) npFill.style.width = '0%';
    if (npCur) npCur.textContent = '0:00';
  });
  if (npHeart) npHeart.addEventListener('click', function () {
    var on = npHeart.getAttribute('aria-pressed') === 'true';
    npHeart.setAttribute('aria-pressed', on ? 'false' : 'true');
  });

  function seekAt(clientX) {
    if (!audio || !npBar) return;
    var r = npBar.getBoundingClientRect();
    var k = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    if (isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = k * audio.duration;
    }
  }
  if (npBar) {
    npBar.addEventListener('pointerdown', function (e) {
      seekAt(e.clientX);
      if (npBar.setPointerCapture) { try { npBar.setPointerCapture(e.pointerId); } catch (err) {} }
    });
    npBar.addEventListener('pointermove', function (e) {
      if (e.buttons) seekAt(e.clientX);
    });
    npBar.addEventListener('keydown', function (e) {
      if (!audio) return;
      if (e.key === 'ArrowRight') { audio.currentTime = Math.max(0, audio.currentTime - 5); }
      if (e.key === 'ArrowLeft') { audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 5); }
    });
  }

  /* أول ما الصفحة تتفتح، الشمع يلمع مرة واحدة */
  window.addEventListener('sirr:open', function () {
    if (seal && !opened) {
      seal.animate && seal.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }],
        { duration: 1100, easing: 'ease-in-out', iterations: 2 }
      );
    }
  });
})();
