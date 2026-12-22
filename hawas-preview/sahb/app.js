(function () {
  'use strict';
  var thread = document.getElementById('thread'), knot = document.getElementById('knot'),
      pullhint = document.getElementById('pullhint'), hint = document.getElementById('hint'),
      fill = document.getElementById('fill'), skip = document.getElementById('skip'),
      reveal = document.getElementById('reveal'), again = document.getElementById('again'),
      cue = document.getElementById('cue');

  var p = 0, dragging = false, startX = 0, startY = 0, startP = 0, done = false, auto = null;

  function paint() {
    thread.style.setProperty('--p', p.toFixed(3));
    if (fill) fill.style.width = (p * 100).toFixed(1) + '%';
  }
  function finish() {
    if (done) return;
    done = true;
    if (auto) { clearInterval(auto); auto = null; }
    if (cue) cue.hidden = true;
    if (pullhint) pullhint.style.opacity = 0;
    if (reveal) {
      reveal.hidden = false;
      setTimeout(function () { reveal.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 260);
    }
  }

  function down(e) {
    if (done) return;
    dragging = true;
    startX = e.clientX; startY = e.clientY; startP = p;
    if (pullhint) pullhint.textContent = 'كمّلي… لسه في خيط';
    if (hint) hint.innerHTML = '<i></i> كمّلي السحب لآخر الخيط';
    try { knot.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function move(e) {
    if (!dragging || done) return;
    var d = Math.max(Math.abs(e.clientX - startX), Math.abs(e.clientY - startY));
    p = Math.min(1, startP + d / 190);
    paint();
    if (p >= 1) finish();
  }
  function up() { dragging = false; }

  knot.addEventListener('pointerdown', down);
  thread.addEventListener('pointerdown', function (e) { if (e.target === knot) return; down(e); });
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);

  function autoPull(ms) {
    if (done) return;
    var t0 = performance.now();
    if (auto) clearInterval(auto);
    auto = setInterval(function () {
      var k = Math.min(1, (performance.now() - t0) / ms);
      p = k; paint();
      if (k >= 1) { clearInterval(auto); auto = null; finish(); }
    }, 60);
  }

  if (skip) skip.addEventListener('click', function () { autoPull(2400); });
  if (again) again.addEventListener('click', function () {
    done = false; p = 0; paint();
    if (reveal) reveal.hidden = true;
    if (cue) cue.hidden = false;
    if (pullhint) { pullhint.style.opacity = ''; pullhint.textContent = 'اسحبي الكُتيبة لتحت'; }
    if (hint) hint.innerHTML = '<i></i> امسكي الكُتيبة واسحبيها';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('sirr:open', function () {
    setTimeout(function () { if (window.Sense.DEMO) autoPull(3000); }, 350);
  });

  if (window.Sense.DEMO && !document.getElementById('gate')) {
    if (new URLSearchParams(location.search).has('after')) {
      setTimeout(function () { p = 1; paint(); finish(); }, 120);
    } else {
      setTimeout(function () { autoPull(1500); }, 150);
    }
  }

  paint();
  window.SIRR_DEMO = function () { if (done) { if (again) again.click(); } setTimeout(function () { autoPull(2400); }, 420); };
})();
