/* ==========================================================================
   سرّ | SIRR — سكربت الصفحة
   ========================================================================== */

/* ---------------------------------------------------------------------------
   لينكات التواصل — المكان الوحيد اللي بيتغيّروا منه.
   --------------------------------------------------------------------------- */
var IG_URL = "https://ig.me/m/sirr_gifts";
var TT_URL = "https://www.tiktok.com/@sirr_gifts";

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

  /* --------------------------- زرار التواصل --------------------------- */
  var btn = document.getElementById('wa-btn');
  if (btn) { btn.href = IG_URL; btn.target = '_blank'; btn.rel = 'noopener'; }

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
