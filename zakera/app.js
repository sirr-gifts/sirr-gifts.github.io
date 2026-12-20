/* «الذاكرة» — سرّ | SIRR
   المحرّك واحد للاتجاهين. الصور والأسطر في <script id="pairs">. */
(function () {
  var pairs = JSON.parse(document.getElementById('pairs').textContent);
  var board = document.getElementById('board');
  var count = document.getElementById('count');
  var linesEl = document.getElementById('lines');
  var inside = document.getElementById('inside');

  var first = null;
  var lock = false;
  var matched = 0;

  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  /* بناء الكروت */
  var deck = [];
  pairs.forEach(function (p, i) {
    deck.push({ p: i, img: p.img });
    deck.push({ p: i, img: p.img });
  });
  for (var i = deck.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = deck[i]; deck[i] = deck[j]; deck[j] = t;
  }

  deck.forEach(function (item) {
    var card = document.createElement('div');
    card.className = 'card';
    card.dataset.p = item.p;
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', 'كارت');
    card.innerHTML =
      '<div class="card__in">' +
        '<div class="face face--back">سرّ</div>' +
        '<div class="face face--front"><img alt="" src="' + item.img + '"></div>' +
      '</div>';
    board.appendChild(card);
  });

  var cards = [].slice.call(board.querySelectorAll('.card'));

  function flip(card) {
    if (lock || card.classList.contains('is-open') || card.classList.contains('is-matched')) return;

    card.classList.add('is-open');

    if (!first) { first = card; return; }

    if (first.dataset.p === card.dataset.p) {
      first.classList.add('is-matched');
      card.classList.add('is-matched');
      matched++;
      addLine(+card.dataset.p);
      first = null;
      count.textContent = ar(matched) + ' من ' + ar(pairs.length) + ' أزواج';
      if (matched === pairs.length) finish();
      return;
    }

    lock = true;
    var a = first, b = card;
    first = null;
    setTimeout(function () {
      a.classList.remove('is-open');
      b.classList.remove('is-open');
      lock = false;
    }, 720);
  }

  function addLine(i) {
    var li = document.createElement('li');
    li.textContent = pairs[i].line;
    linesEl.appendChild(li);
  }

  function finish() {
    setTimeout(function () {
      inside.hidden = false;
      inside.scrollIntoView({ behavior: 'smooth', block: 'start' });
      startAudio();
    }, 800);
  }

  cards.forEach(function (card) {
    card.addEventListener('click', function () { flip(card); });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(card); }
    });
  });

  count.textContent = ar(matched) + ' من ' + ar(pairs.length) + ' أزواج';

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
