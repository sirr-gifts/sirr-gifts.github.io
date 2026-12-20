/* ==========================================================================
   سرّ | SIRR — سكربت الصفحة
   ========================================================================== */

/* ---------------------------------------------------------------------------
   رقم الواتساب — المكان الوحيد اللي الرقم بيتغيّر منه.
   --------------------------------------------------------------------------- */
var WA_NUMBER = "+201125516289";
var WA_TEXT   = "أهلاً سرّ، عايز أعرف السعر والتفاصيل";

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
    var d = raw.replace(/[^\d]/g, '');
    if (d.indexOf('20') === 0 && d.length === 12) {
      return '+20 ' + d.slice(2, 5) + ' ' + d.slice(5, 8) + ' ' + d.slice(8);
    }
    return '+' + d;
  }

  var btn = document.getElementById('wa-btn');
  var num = document.getElementById('wa-num');
  var note = document.getElementById('wa-note');

  if (WA_NUMBER && WA_NUMBER.replace(/[^\d]/g, '').length >= 10) {
    var digits = WA_NUMBER.replace(/[^\d]/g, '');
    var href = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(WA_TEXT);
    if (btn) { btn.href = href; btn.target = '_blank'; btn.rel = 'noopener'; }
    if (num) { num.textContent = displayNumber(WA_NUMBER); }
  } else {
    if (btn) { btn.hidden = true; }
    if (num) { num.hidden = true; }
    if (note) { note.hidden = true; }
  }

  /* ------------------------------ البابين ------------------------------ */
  var doorsScreen = document.getElementById('doors');
  var listScreen = document.getElementById('list');
  var back = document.getElementById('back');
  var ltitle = document.getElementById('ltitle');
  var llead = document.getElementById('llead');
  var pill = document.getElementById('pill');
  var dirs = Array.prototype.slice.call(document.querySelectorAll('.dir'));
  var doorEls = Array.prototype.slice.call(document.querySelectorAll('.door'));

  var COPY = {
    girl: {
      title: 'من واحدة لواحد',
      lead: 'هدايا بتتبعت من البنت للولد. كل واحدة بتتعمل بالاسم والصور والكلام اللي إنت بعتهم.',
      pill: 'من واحدة لواحد'
    },
    boy: {
      title: 'من واحد لواحدة',
      lead: 'هدايا بتتبعت من الواد للبنت. كل واحدة بتتعمل بالاسم والصور والكلام اللي إنت بعتهم.',
      pill: 'من واحد لواحدة'
    }
  };

  function show(dir) {
    if (!COPY[dir]) return;
    ltitle.textContent = COPY[dir].title;
    llead.textContent = COPY[dir].lead;
    pill.textContent = COPY[dir].pill;
    dirs.forEach(function (d) { d.hidden = d.getAttribute('data-for') !== dir; });
    doorsScreen.hidden = true;
    listScreen.hidden = false;
    document.body.setAttribute('data-screen', 'list');
    window.scrollTo({ top: 0, behavior: 'auto' });
    try { history.replaceState(null, '', '#' + dir); } catch (e) {}
  }

  function home() {
    doorsScreen.hidden = false;
    listScreen.hidden = true;
    document.body.setAttribute('data-screen', 'doors');
    doorEls.forEach(function (d) { d.classList.remove('open'); });
    window.scrollTo({ top: 0, behavior: 'auto' });
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
  }

  doorEls.forEach(function (d) {
    d.addEventListener('click', function () {
      var dir = d.getAttribute('data-dir');
      d.classList.add('open');
      setTimeout(function () { show(dir); }, 260);
    });
  });

  if (back) back.addEventListener('click', home);

  var hash = (location.hash || '').replace('#', '');
  if (COPY[hash]) show(hash);
})();
