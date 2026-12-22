/* ============================================================================
   الظرف — السلوك
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ------------------------------- نجوم ------------------------------- */
  (function stars() {
    var sky = $('.sky'); if (!sky) return;
    var n = 34, frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      s.className = 'star';
      var sz = (Math.random() * 2 + 1).toFixed(1);
      s.style.width = sz + 'px';
      s.style.height = sz + 'px';
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.top = (Math.random() * 88).toFixed(2) + '%';
      s.style.setProperty('--dur', (3 + Math.random() * 4).toFixed(1) + 's');
      s.style.setProperty('--delay', (Math.random() * 4).toFixed(1) + 's');
      frag.appendChild(s);
    }
    sky.appendChild(frag);
  })();

  /* ------------------------------ ظهور ------------------------------ */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.18 }) : null;

  function watchReveals(root) {
    $$('.reveal', root || document).forEach(function (el) {
      if (io) io.observe(el); else el.classList.add('in');
    });
  }

  /* ---------------------------- ١ · الظرف ---------------------------- */
  var env = $('#env');
  if (env) {
    env.addEventListener('click', function () {
      if (env.classList.contains('is-open')) return;
      env.classList.add('is-open');
      var sec = env.closest('.screen');
      if (sec) sec.classList.add('is-opening');
      var hint = $('#env-hint');
      if (hint) hint.style.opacity = '0';
      setTimeout(function () {
        var next = $('#s-wish');
        if (next) next.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 1250);
    }, { once: true });
  }

  /* ---------------------------- ٢ · الأمنية ---------------------------- */
  var cake = $('.cake'), wishcard = $('#wishcard'), btnWish = $('#btn-wish');
  if (btnWish) {
    btnWish.addEventListener('click', function () {
      cake.classList.add('is-blown');
      wishcard.classList.add('is-gone');
      setTimeout(function () {
        var d = $('#wish-done'), h = $('#wish-hint');
        if (d) d.hidden = false;
        if (h) h.hidden = false;
      }, 420);
    }, { once: true });
  }

  /* ---------------------------- ٣ · الخريطة ---------------------------- */
  var places = [
    { place: 'أول مرة', date: 'أكتوبر ٢٠٢٣ · الكلية',
      line: 'أول مرة شفتك واقفة في الشمس، وكنت عايز أقول حاجة ومسكت.' },
    { place: 'قهوتنا', date: 'كل خميس · المعادي',
      line: 'نفس الترابيزة كل خميس، ونفس الطلب، وبنقعد نتكلم لحد ما القهوة تبرد.' },
    { place: 'البلكونة', date: 'شتا ٢٠٢٤ · بيتكم القديم',
      line: 'كنا بنقعد على البلكونة لآخر الليل، وانتِ بتقولي إن النجوم مش باينة وأنا بقولك باينة.' },
    { place: 'المطار', date: 'مارس ٢٠٢٥ · أول سفرية',
      line: 'كنت خايف تبعدي، وقعدت أعدّ الأيام لحد ما رجعتي.' }
  ];

  var pins = $$('.pin'), mapInfo = $('#map-info');
  function showPin(i) {
    var p = places[i]; if (!p || !mapInfo) return;
    pins.forEach(function (el) { el.classList.toggle('is-on', +el.getAttribute('data-pin') === i); });
    mapInfo.classList.remove('in');
    void mapInfo.offsetWidth;
    $('.mapcard__place', mapInfo).textContent = p.place;
    $('.mapcard__date', mapInfo).textContent = p.date;
    $('.mapcard__line', mapInfo).textContent = p.line;
    mapInfo.classList.add('in');
  }
  pins.forEach(function (el) {
    var i = +el.getAttribute('data-pin');
    el.addEventListener('click', function () { showPin(i); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showPin(i); }
    });
  });
  if (pins.length) pins[0].classList.add('is-on');

  /* ---------------------------- ٤ · الصور ---------------------------- */
  var lightbox = $('#lightbox'), lightboxImg = $('#lightbox-img'), lightboxCap = $('#lightbox-cap');
  $$('.pola').forEach(function (btn) {
    btn.addEventListener('click', function () {
      lightboxImg.src = btn.getAttribute('data-full');
      lightboxCap.textContent = ($('.pola__cap', btn) || {}).textContent || '';
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });
  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.body.style.overflow = '';
  }
  if (lightbox) {
    $('#lightbox-x').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lightbox.hidden) closeLightbox(); });
  }

  /* ---------------------------- ٥ · الأغنية ---------------------------- */
  var audio = $('#audio'), cassette = $('#cassette'),
      btnPlay = $('#btn-play'), seek = $('#seek'),
      tNow = $('#t-now'), tDur = $('#t-dur'),
      trackOne = $('.track[data-play]');

  function fmt(t) {
    if (!isFinite(t)) return '0:00';
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function paintPlaying(on) {
    if (cassette) cassette.classList.toggle('is-playing', on);
    document.body.classList.toggle('is-paused', !on);
    if (trackOne) trackOne.classList.toggle('is-active', true);
  }

  function toggle() {
    if (!audio) return;
    if (audio.paused) {
      audio.play().then(function () { paintPlaying(true); }).catch(function () { paintPlaying(false); });
    } else {
      audio.pause(); paintPlaying(false);
    }
  }

  if (btnPlay) btnPlay.addEventListener('click', toggle);
  if (trackOne) trackOne.addEventListener('click', toggle);

  if (audio) {
    audio.addEventListener('loadedmetadata', function () { if (tDur) tDur.textContent = fmt(audio.duration); });
    audio.addEventListener('timeupdate', function () {
      if (seek && audio.duration) seek.value = (audio.currentTime / audio.duration) * 100;
      if (tNow) tNow.textContent = fmt(audio.currentTime);
    });
    audio.addEventListener('play', function () { paintPlaying(true); });
    audio.addEventListener('pause', function () { paintPlaying(false); });
    audio.addEventListener('ended', function () { paintPlaying(false); if (seek) seek.value = 0; });
  }
  if (seek) {
    seek.addEventListener('input', function () {
      if (audio && audio.duration) audio.currentTime = (seek.value / 100) * audio.duration;
    });
  }

  /* ------------------------------ تشغيل ------------------------------ */
  watchReveals(document);

})();
