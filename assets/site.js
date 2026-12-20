/* ==========================================================================
   سرّ | SIRR — سكربت الصفحة
   ========================================================================== */

/* ---------------------------------------------------------------------------
   رقم الواتساب — المكان الوحيد اللي الرقم بيتغيّر منه.
   اكتبه بالصيغة الدولية كامل مع الكود: "+2010..." — الصفحة بتجهّز
   لينك wa.me وعرض الرقم من نفس القيمة.
   --------------------------------------------------------------------------- */
var WA_NUMBER = "+201125516289";                      // ← الرقم هنا
var WA_TEXT   = "أهلاً سرّ، عايز أعرف سعر هدية على لينك";

(function () {
  /* --------------------------- نجوم الخلفية --------------------------- */
  var sky = document.querySelector('.sky');
  if (sky && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (var i = 0; i < 26; i++) {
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

  /* ---------------------------- الواتساب ------------------------------ */
  function displayNumber(raw) {
    var d = raw.replace(/[^\d]/g, '');          // 201041236429
    if (d.indexOf('20') === 0 && d.length === 12) {
      return '+20 ' + d.slice(2, 5) + ' ' + d.slice(5, 8) + ' ' + d.slice(8);
    }
    return '+' + d;
  }

  var btn = document.getElementById('wa-btn');
  var num = document.getElementById('wa-num');
  var note = document.getElementById('wa-note');
  var hero = document.getElementById('wa-hero');

  if (WA_NUMBER && WA_NUMBER.replace(/[^\d]/g, '').length >= 10) {
    var digits = WA_NUMBER.replace(/[^\d]/g, '');
    var href = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(WA_TEXT);
    if (btn) { btn.href = href; btn.target = '_blank'; btn.rel = 'noopener'; }
    if (hero) { hero.href = href; hero.target = '_blank'; hero.rel = 'noopener'; }
    if (num) { num.textContent = displayNumber(WA_NUMBER); }
  } else {
    /* لسه مفيش رقم: نسيب زر الطلب مخفي بدل ما يبقى لينك مكسور */
    if (btn) { btn.hidden = true; }
    if (num) { num.hidden = true; }
    if (note) { note.hidden = true; }
  }
})();
