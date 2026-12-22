(function () {
  'use strict';
  var COPY = window.SIRR_COPY || {
    k0: 'كمّلي… دقّة تانية',
    k1: 'كمّلي… دقّة تانية',
    k2: 'كويس… استني شوية وبعدين دقّة واحدة',
    k3: 'ورا بعض قوي… خدي نفس بينهم',
    k4: 'مش كده. دقتين ورا بعض، وبعدين واحدة.',
    k5: 'دقّي على الباب',
    k6: '<i></i> دقتين ورا بعض، وبعدين واحدة'
  };
  var door = document.getElementById('door'), knocks = document.getElementById('knocks'),
      doorhint = document.getElementById('doorhint'), hint = document.getElementById('hint'),
      fill = document.getElementById('fill'), skip = document.getElementById('skip'),
      reveal = document.getElementById('reveal'), again = document.getElementById('again'),
      cue = document.getElementById('cue');

  var taps = [], done = false, idle = null, auto = null;

  function lights(n) {
    var d = knocks.querySelectorAll('i');
    for (var i = 0; i < d.length; i++) d[i].classList.toggle('on', i < n);
  }
  function say(msg, bad) {
    if (doorhint) { doorhint.textContent = msg; doorhint.classList.toggle('bad', !!bad); }
  }
  function reset() {
    taps = [];
    lights(0);
    if (fill) fill.style.width = '0%';
  }
  function stopAuto() { if (auto && auto.stop) { auto.stop(); } auto = null; }

  function finish() {
    if (done) return;
    done = true;
    if (idle) { clearTimeout(idle); idle = null; }
    stopAuto();
    lights(3);
    if (cue) cue.hidden = true;
    if (doorhint) doorhint.style.opacity = 0;
    if (reveal) {
      reveal.hidden = false;
      setTimeout(function () { reveal.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 260);
    }
  }

  function knock() {
    if (done) return;
    var t = performance.now();
    taps.push(t);
    if (idle) clearTimeout(idle);
    idle = setTimeout(reset, 3200);

    var n = taps.length;
    if (n === 1) {
      lights(1);
      say(COPY.k0);
      if (fill) fill.style.width = '20%';
    } else if (n === 2) {
      var d = taps[1] - taps[0];
      if (d > 700) {
        taps = [taps[1]];
        lights(1);
        say(COPY.k1);
        if (fill) fill.style.width = '20%';
      } else {
        lights(2);
        say(COPY.k2);
        if (fill) fill.style.width = '65%';
      }
    } else {
      var d1 = taps[1] - taps[0], d2 = taps[2] - taps[1];
      if (d1 <= 700 && d2 >= 420 && d2 <= 2600) {
        if (fill) fill.style.width = '100%';
        finish();
      } else if (d1 <= 700 && d2 < 420) {
        say(COPY.k3, true);
        reset();
        taps = [t];
        lights(1);
      } else {
        say(COPY.k4, true);
        reset();
        taps = [t];
        lights(1);
      }
    }
  }

  function autoKnock() {
    if (done) return;
    var timers = [0, 190, 1150].map(function (ms) { return setTimeout(knock, ms); });
    auto = { stop: function () { timers.forEach(clearTimeout); } };
  }

  door.addEventListener('pointerdown', function (e) { e.preventDefault(); knock(); });
  door.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); knock(); }
  });

  if (skip) skip.addEventListener('click', function () { stopAuto(); autoKnock(); });
  if (again) again.addEventListener('click', function () {
    done = false;
    stopAuto();
    reset();
    say(COPY.k5);
    if (doorhint) doorhint.style.opacity = '';
    if (reveal) reveal.hidden = true;
    if (cue) cue.hidden = false;
    if (hint) hint.innerHTML = COPY.k6;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('sirr:open', function () {
    setTimeout(function () { if (window.Sense.DEMO) autoKnock(); }, 400);
  });

  if (window.Sense.DEMO && !document.getElementById('gate')) {
    if (new URLSearchParams(location.search).has('after')) {
      setTimeout(function () { finish(); }, 120);
    } else {
      setTimeout(function () { autoKnock(); }, 200);
    }
  }

  lights(0);
  window.SIRR_DEMO = function () { if (done) { if (again) again.click(); } setTimeout(autoKnock, 420); };
})();
