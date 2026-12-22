(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: 'صح. اتفضلي.',
    k1: 'الترتيب لسه مش صح'
  };
  var row = document.getElementById('row'), sorthint = document.getElementById('sorthint');
  var RIGHT = ['1', '2', '0'], pick = null;
  function order() { return Array.prototype.map.call(row.children, function (b) { return b.getAttribute('data-k'); }); }
  function paint() {
    var o = order(), ok = 0;
    o.forEach(function (k, i) { if (k === RIGHT[i]) ok++; });
    Array.prototype.forEach.call(row.children, function (b, i) {
      b.classList.toggle('done', b.getAttribute('data-k') === RIGHT[i]);
    });
    Kit.progress(ok / 3);
    if (ok === 3 && !Kit.isDone()) { if (sorthint) sorthint.textContent = COPY.k0; setTimeout(function () { Kit.finish(); }, 480); }
  }
  function shuffle() {
    var kids = Array.prototype.slice.call(row.children);
    kids.sort(function () { return Math.random() - 0.5; });
    kids.forEach(function (b) { row.appendChild(b); });
    pick = null;
    Array.prototype.forEach.call(row.children, function (b) { b.classList.remove('pick', 'done'); });
    if (sorthint) sorthint.textContent = COPY.k1;
    paint();
  }
  row.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-k]');
    if (!b || Kit.isDone()) return;
    if (!pick) { pick = b; b.classList.add('pick'); return; }
    if (pick === b) { b.classList.remove('pick'); pick = null; return; }
    var a = pick, next = b.nextSibling;
    row.insertBefore(a, b);
    row.insertBefore(b, next);
    a.classList.remove('pick');
    pick = null;
    paint();
  });
  Kit.onSkip(function () {
    var kids = Array.prototype.slice.call(row.children);
    RIGHT.forEach(function (k) {
      var el = kids.filter(function (b) { return b.getAttribute('data-k') === k; })[0];
      row.appendChild(el);
    });
    paint();
    if (!Kit.isDone()) setTimeout(function () { Kit.finish(); }, 500);
  });
  Kit.onReset(shuffle);
  Kit.onOpen(function () {
    shuffle();
    if (!Kit.isDemo()) return;
    if (Kit.isAfter()) { var kids = Array.prototype.slice.call(row.children);
      RIGHT.forEach(function (k) { row.appendChild(kids.filter(function (b) { return b.getAttribute('data-k') === k; })[0]); });
      Kit.progress(1); Kit.finish(); }
  });
  Kit.demo(function () {
    var kids = Array.prototype.slice.call(row.children);
    RIGHT.forEach(function (k) { row.appendChild(kids.filter(function (b) { return b.getAttribute('data-k') === k; })[0]); });
    paint();
  });
})();
