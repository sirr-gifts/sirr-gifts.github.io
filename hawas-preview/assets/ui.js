/* ==========================================================================
   سرّ | SIRR — القفل والأغنية (مشترك بين كل الهدايا)
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- القفل ---------- */
  var gate = document.getElementById('gate');
  var word = String(window.SIRR_PASS || 'love').toLowerCase();

  function openGate() {
    if (!gate || gate.classList.contains('is-open')) return;
    gate.classList.add('is-open');
    document.documentElement.classList.add('is-open');
    setTimeout(function () { if (gate) gate.hidden = true; }, 900);
    window.dispatchEvent(new CustomEvent('sirr:open'));
  }

  if (gate) {
    var input = document.getElementById('gateInput');
    var btn = document.getElementById('gateBtn');
    var err = document.getElementById('gateErr');
    var card = gate.querySelector('.gate__card');

    function check() {
      var v = (input.value || '').replace(/\s+/g, '').toLowerCase();
      if (!v) { err.textContent = 'اكتبي الكلمة الأول'; return; }
      if (v === word) { err.textContent = ''; openGate(); return; }
      err.textContent = 'الكلمة مش صح، جرّبي تاني';
      input.value = '';
      input.focus();
      if (card && card.animate) {
        card.animate([
          { transform: 'translateX(0)' }, { transform: 'translateX(-9px)' },
          { transform: 'translateX(9px)' }, { transform: 'translateX(0)' }
        ], { duration: 300, easing: 'ease-in-out' });
      }
    }

    btn.addEventListener('click', check);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
    input.addEventListener('pointerdown', function () { setTimeout(function () { input.focus(); }, 10); });
    setTimeout(function () {
      if (window.matchMedia('(hover:hover)').matches && !input.value) input.focus();
    }, 700);
  } else {
    document.documentElement.classList.add('is-open');
  }

  /* ---------- زر «شوف الحركة» ---------- */
  window.addEventListener('load', function () {
    if (typeof window.SIRR_DEMO !== 'function') return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'demo-run';
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span>شوف الحركة</span>';
    b.addEventListener('click', function () {
      b.remove();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.SIRR_DEMO();
    });
    document.body.appendChild(b);
  });

  /* ---------- الأغنية ---------- */
  var player = document.getElementById('player');
  var audio = document.getElementById('audio');
  var plabel = document.getElementById('plabel');
  if (player && audio) {
    var dead = false;
    audio.addEventListener('error', function () {
      dead = true; player.style.opacity = .3; player.disabled = true;
      if (plabel) plabel.textContent = 'مكان الأغنية';
    });
    player.addEventListener('click', function () {
      if (dead) return;
      if (audio.paused) {
        audio.play().then(function () {
          player.setAttribute('aria-pressed', 'true');
          if (plabel) plabel.textContent = 'وقّف الأغنية';
        }).catch(function () { dead = true; player.style.opacity = .3; });
      } else {
        audio.pause();
        player.setAttribute('aria-pressed', 'false');
        if (plabel) plabel.textContent = 'شغّل الأغنية';
      }
    });
  }
})();
