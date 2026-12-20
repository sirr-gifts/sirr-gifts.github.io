/* «ماكينة الحظ» — سرّ | SIRR
   المحرّك واحد للاتجاهين. السحبات في <script id="lines">. */
(function () {
  var lines = JSON.parse(document.getElementById('lines').textContent);
  var machine = document.getElementById('machine');
  var pullBtn = document.getElementById('pull');
  var tickets = document.getElementById('tickets');
  var inside = document.getElementById('inside');
  var reels = [].slice.call(document.querySelectorAll('.reel'));
  var pool = [];
  lines.forEach(function (l) { pool = pool.concat(l.words); });

  var pulled = 0;
  var busy = false;

  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }

  function spin() {
    if (busy || pulled >= lines.length) return;
    busy = true;
    machine.classList.add('is-pull');
    pullBtn.disabled = true;
    reels.forEach(function (r) { r.classList.add('is-spin'); });

    var ticks = 0;
    var iv = setInterval(function () {
      reels.forEach(function (r) { r.querySelector('span').textContent = rnd(pool); });
      ticks++;
      if (ticks > 9) {
        clearInterval(iv);
        land();
      }
    }, 90);
  }

  function land() {
    var line = lines[pulled];
    reels.forEach(function (r, i) {
      r.classList.remove('is-spin');
      r.querySelector('span').textContent = line.words[i];
    });

    setTimeout(function () {
      pulled++;
      addTicket(pulled, line.text);
      machine.classList.remove('is-pull');
      pullBtn.disabled = false;
      busy = false;

      if (pulled >= lines.length) {
        pullBtn.disabled = true;
        pullBtn.textContent = 'خلصت السحبات';
        setTimeout(function () {
          inside.hidden = false;
          inside.scrollIntoView({ behavior: 'smooth', block: 'start' });
          startAudio();
        }, 700);
      } else {
        pullBtn.textContent = 'اسحب تاني (' + ar(pulled) + ' من ' + ar(lines.length) + ')';
      }
    }, 320);
  }

  function addTicket(n, text) {
    var li = document.createElement('li');
    li.innerHTML = '<b>' + ar(n) + '</b><span></span>';
    li.querySelector('span').textContent = text;
    tickets.appendChild(li);
  }

  pullBtn.addEventListener('click', spin);

  /* ------------------------------- الأغنية ------------------------------- */
  var audio = document.getElementById('audio');
  var player = document.getElementById('player');
  var plabel = document.getElementById('plabel');

  function startAudio() {
    if (!audio || !audio.paused) return;
    audio.play().then(function () {
      player.setAttribute('aria-pressed', 'true');
      plabel.textContent = 'اقفل الأغنية';
    }).catch(function () {});
  }

  if (player) {
    player.addEventListener('click', function () {
      if (audio.paused) {
        startAudio();
      } else {
        audio.pause();
        player.setAttribute('aria-pressed', 'false');
        plabel.textContent = 'شغّل الأغنية';
      }
    });
  }
})();
