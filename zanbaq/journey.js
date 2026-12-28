/* ==========================================================================
   سرّ | SIRR — زَنَبَق · المحطات
   البوكيه بيفضل هو الفاتحة، والملف ده بيبني اللي بعده:
   الوردات، الاختيار، الريحة، الميّة، الصور، الحاجة الكمان، الخاتمة.
   ========================================================================== */
(function () {
  'use strict';

  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function $(s) { return document.querySelector(s); }
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ------------------------- شريط التقدّم فوق ------------------------- */
  var progFill = $('#progFill');
  var docH = 1;
  function measure() { docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); }
  function onScrollProg() {
    var p = Math.min(1, Math.max(0, (window.scrollY || 0) / docH));
    if (progFill) progFill.style.width = (p * 100).toFixed(1) + '%';
  }
  window.addEventListener('scroll', onScrollProg, { passive: true });
  window.addEventListener('resize', measure);
  measure(); onScrollProg();

  /* --------------------- ظهور المحطات وهي بتنزل ---------------------- */
  var acts = [].slice.call(document.querySelectorAll('.act'));
  if ('IntersectionObserver' in window && !REDUCED) {
    var io = new IntersectionObserver(function (rows) {
      rows.forEach(function (r) {
        if (r.isIntersecting) { r.target.classList.add('in'); io.unobserve(r.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    acts.forEach(function (a) { io.observe(a); });
  } else {
    acts.forEach(function (a) { a.classList.add('in'); });
  }

  /* --------------- البوكيه: وقفة لما تبعُد عن الشاشة ---------------- */
  var stage = $('#stage');
  if (stage && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (rows) {
      rows.forEach(function (r) { window.__zanOff = !r.isIntersecting; });
    }, { threshold: 0.02 }).observe(stage);
  }

  /* ------------- بدل ما البوكيه يفتح الرسالة، يفتح المحطة ------------- */
  var cue = $('#cue');
  var heroDone = false;
  function afterHero() {
    if (heroDone) return;
    heroDone = true;
    if (cue) cue.hidden = true;
    var first = $('#act-stems');
    if (first) {
      first.classList.add('in');
      // لو هي لسه واقفة فوق مستنية، نوديها على أول محطة. لو نزلت لوحدها، منتحركش.
      if ((window.scrollY || 0) < 140) {
        setTimeout(function () {
          first.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
        }, 240);
      }
    }
  }
  if (window.Kit && typeof window.Kit.finish === 'function') {
    window.Kit.finish = afterHero;
  }

  /* --------------------------- ١ · الوردات --------------------------- */
  var stems = [].slice.call(document.querySelectorAll('.stem'));
  var stemCount = $('#stemCount');
  function updateStems() {
    var n = stems.filter(function (s) { return s.classList.contains('is-open'); }).length;
    if (stemCount) {
      stemCount.textContent = n === stems.length
        ? 'كلهم اتفتحوا. البوكيه بقى كامل.'
        : ar(n) + ' من ' + ar(stems.length);
    }
  }
  stems.forEach(function (s) {
    s.addEventListener('click', function () {
      s.classList.toggle('is-open');
      updateStems();
    });
  });
  updateStems();

  /* --------------------------- ٢ · الاختيار -------------------------- */
  var PICKS = {
    white: 'البيضا معناها إنك بتفضلي صافية حتى لما أنا ببقى مش صافي.<br>ودي أصعب حاجة في اللي بينا.',
    pink: 'الوردي معناها إن الحب مش لازم يكون دموع ووجع.<br>ينفع يكون هزار وضحك وتريقة على بعض.',
    red: 'الحمرا هي اللي كنت هجيبها من الأول.<br>بس حسّيت إنها بتبان زيادة عن اللزوم، وجبت اللي شبهك.'
  };
  var BLOOM = { white: '#fdf6ea', pink: '#f4a8c0', red: '#e0526b' };
  var picks = [].slice.call(document.querySelectorAll('.pick'));
  var pickSay = $('#pickSay'), pickSayT = $('#pickSayT');
  picks.forEach(function (b) {
    b.addEventListener('click', function () {
      picks.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      var k = b.getAttribute('data-pick');
      if (pickSayT) pickSayT.innerHTML = PICKS[k];
      if (pickSay) { pickSay.hidden = false; }
      document.documentElement.style.setProperty('--bloom', BLOOM[k]);
    });
  });

  /* ---------------------------- ٣ · الريحة --------------------------- */
  var bud = $('#bud'), budRing = $('#budRing'), budHint = $('#budHint');
  var scentSay = $('#scentSay');
  var hold = 0, holding = false, budRaf = 0, lastT = 0, budDone = false;
  function paintBud() {
    var deg = Math.round(hold * 360);
    if (budRing) {
      budRing.style.background = 'conic-gradient(#f3c98b ' + deg + 'deg,rgba(243,201,139,.12) ' + deg + 'deg)';
    }
  }
  function budLoop(ts) {
    if (!lastT) lastT = ts;
    var dt = Math.min(80, ts - lastT); lastT = ts;
    hold += (holding ? dt / 1500 : -dt / 900);
    hold = Math.max(0, Math.min(1, hold));
    paintBud();
    if (hold >= 1 && !budDone) {
      budDone = true; holding = false;
      if (bud) bud.classList.add('is-open');
      if (scentSay) scentSay.hidden = false;
      if (budRing) budRing.style.opacity = '0';
      cancelAnimationFrame(budRaf); budRaf = 0; lastT = 0;
      return;
    }
    if (!holding && hold <= 0 && budDone) { budRaf = 0; return; }
    budRaf = requestAnimationFrame(budLoop);
  }
  function startHold() {
    if (budDone) return;
    holding = true; lastT = 0;
    if (!budRaf) budRaf = requestAnimationFrame(budLoop);
  }
  function stopHold() { holding = false; }
  if (bud) {
    bud.addEventListener('pointerdown', function (e) { e.preventDefault(); startHold(); });
    bud.addEventListener('pointerup', stopHold);
    bud.addEventListener('pointercancel', stopHold);
    bud.addEventListener('pointerleave', stopHold);
    bud.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    bud.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); startHold(); } });
    bud.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') stopHold(); });
    bud.addEventListener('blur', stopHold);
  }

  /* ---------------------------- ٤ · الميّة --------------------------- */
  var jar = $('#jar'), dropsBox = $('#jarDrops'), water = $('#jarWater'), jarCount = $('#jarCount');
  var waterSay = $('#waterSay');
  var NEED = 8, got = 0, spawnId = 0, live = [];
  function spawnDrop() {
    if (!dropsBox || got >= NEED) return;
    if (live.length >= 3) return;
    var d = document.createElement('button');
    d.type = 'button';
    d.className = 'drop';
    d.setAttribute('aria-label', 'نقطة ميّة');
    d.style.left = (6 + Math.random() * 78) + '%';
    d.style.animationDuration = (2.1 + Math.random() * 1.1).toFixed(2) + 's';
    d.addEventListener('click', function () {
      catchDrop(d);
    }, { once: true });
    d.addEventListener('animationend', function () { kill(d); });
    dropsBox.appendChild(d);
    live.push(d);
  }
  function kill(d) {
    var i = live.indexOf(d);
    if (i > -1) live.splice(i, 1);
    if (d.parentNode) d.parentNode.removeChild(d);
  }
  function catchDrop(d) {
    kill(d);
    got++;
    if (jarCount) jarCount.textContent = ar(got) + ' من ' + ar(NEED);
    if (water) water.style.height = Math.min(100, got / NEED * 100).toFixed(0) + '%';
    if (got >= NEED) {
      if (spawnId) { clearInterval(spawnId); spawnId = 0; }
      live.slice().forEach(kill);
      if (jar) jar.classList.add('is-full');
      if (waterSay) waterSay.hidden = false;
      if (jarCount) jarCount.textContent = 'شربت.';
    }
  }
  var waterSeen = false;
  if (jar && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (rows) {
      rows.forEach(function (r) {
        if (r.isIntersecting && !waterSeen && got < NEED) {
          waterSeen = true;
          spawnId = setInterval(spawnDrop, 780);
          spawnDrop(); spawnDrop();
        }
      });
    }, { threshold: 0.3 }).observe(jar);
  } else if (jar) {
    spawnId = setInterval(spawnDrop, 900);
  }

  /* ------------------------- ٥ · ورقة ورقة -------------------------- */
  var flower = $('#flower'), flowerSvg = $('#flowerSvg'), petalSay = $('#petalSay');
  var petalEls = [].slice.call(document.querySelectorAll('.flower__petals .pt'));
  var wordEls = [].slice.call(document.querySelectorAll('.sentence .w'));
  var lit = {};
  function lightPetal(i) {
    if (lit[i] || !petalEls[i]) return;
    lit[i] = true;
    petalEls[i].classList.add('on');
    if (wordEls[i]) wordEls[i].classList.add('on');
    var n = Object.keys(lit).length;
    if (n === petalEls.length && petalSay) petalSay.hidden = false;
  }
  if (flower && flowerSvg) {
    flower.addEventListener('click', function (e) {
      var r = flowerSvg.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2);
      var dy = e.clientY - (r.top + r.height / 2);
      if (!dx && !dy) { nextPetal(); return; }
      var a = Math.atan2(dy, dx) * 180 / Math.PI;
      var idx = Math.round((a + 90) / 60);
      idx = ((idx % 6) + 6) % 6;
      // لو الورقة دي متفتحة خلاص، نفتح اللي بعدها بدل ما الضغطة تضيع
      if (lit[idx]) nextPetal(); else lightPetal(idx);
    });
    flower.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextPetal(); }
    });
  }
  function nextPetal() {
    for (var i = 0; i < petalEls.length; i++) { if (!lit[i]) { lightPetal(i); return; } }
  }

  /* --------------------------- ٧ · العدّاد --------------------------- */
  var daysN = $('#daysN');
  if (daysN) {
    var START = new Date(2025, 11, 10); // تاريخ الديمو، بيتغيّر لصاحب الهدية
    var now = new Date();
    var d = Math.max(0, Math.floor((now - START) / 86400000));
    daysN.textContent = ar(d);
  }

  /* ---------------------------- ٦ · الحظ ----------------------------- */
  var LINES = [
    'لو إنت زعلانة دلوقتي، اقفلي الصفحة دي وارجعيلي. أنا هستنى.',
    'أنا مش بعرف أرسم ولا بكتب. عملتلك ده عشان أعرف أقول.',
    'البوكيه ده هيدبل. اللي جواه مش هيدبل.',
    'إنتي أول واحدة في حياتي خلّتني أحب الصبح.',
    'فيه حاجات مش بعرف أقولها بصوت عالي. الأسهل أكتبها.',
    'كل مرة تفتحي اللينك ده، اعتبريه إني بقولك صباح الخير.',
    'لو عايزة تعرفي إني بحبك قد إيه، بصي على الشاشة من بعيد. كله ليكي.',
    'الورد بيموت. ده مش هيموت.'
  ];
  var order = [], used = 0;
  var lucky = $('#lucky'), luckySay = $('#luckySay'), luckyTries = $('#luckyTries');
  if (lucky) {
    lucky.addEventListener('click', function () {
      if (used >= LINES.length) {
        order = []; used = 0;
        if (luckyTries) luckyTries.textContent = 'لفينا كلهم. من الأول تاني.';
      }
      if (!order.length) {
        order = LINES.map(function (_, i) { return i; });
        for (var i = order.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = order[i]; order[i] = order[j]; order[j] = t;
        }
      }
      var line = LINES[order.shift()];
      used++;
      if (luckySay) {
        luckySay.hidden = false;
        luckySay.innerHTML = '';
        luckySay.textContent = line;
        luckySay.style.animation = 'none';
        void luckySay.offsetWidth;
        luckySay.style.animation = '';
      }
      if (luckyTries) {
        luckyTries.hidden = false;
        luckyTries.textContent = used === 1 ? 'مرة واحدة من ' + ar(LINES.length) : ar(used) + ' من ' + ar(LINES.length);
      }
      lucky.classList.add('is-said');
      lucky.classList.remove('is-pop');
      void lucky.offsetWidth;
      lucky.classList.add('is-pop');
    });
  }

  /* ---------------------------- إعادة من الأول ---------------------- */
  var again = $('#again');
  if (again) {
    again.addEventListener('click', function () {
      // البوكيه بيرجع لوحده عن طريق Kit، هنا بنرجّع المحطات
      stems.forEach(function (s) { s.classList.remove('is-open'); });
      updateStems();
      picks.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      if (pickSay) pickSay.hidden = true;
      document.documentElement.style.removeProperty('--bloom');
      hold = 0; holding = false; budDone = false;
      if (bud) bud.classList.remove('is-open');
      if (budRing) { budRing.style.opacity = ''; paintBud(); }
      if (scentSay) scentSay.hidden = true;
      got = 0; waterSeen = false;      if (jarCount) jarCount.textContent = '٠ من ' + ar(NEED);
      if (water) water.style.height = '0%';
      if (jar) jar.classList.remove('is-full');
      if (waterSay) waterSay.hidden = true;
      if (luckySay) luckySay.hidden = true;
      if (luckyTries) luckyTries.hidden = true;
      if (lucky) lucky.classList.remove('is-said');
      used = 0; order = [];
      lit = {};
      petalEls.forEach(function (p) { p.classList.remove('on'); });
      wordEls.forEach(function (w) { w.classList.remove('on'); });
      if (petalSay) petalSay.hidden = true;
      heroDone = false;
      if (cue) cue.hidden = false;
      setTimeout(measure, 600);
    });
  }

  /* -------------------- إعادة القياس بعد تحميل الصور ------------------ */
  window.addEventListener('load', function () { measure(); onScrollProg(); });
  setTimeout(measure, 1200);
  setTimeout(measure, 3000);
})();
