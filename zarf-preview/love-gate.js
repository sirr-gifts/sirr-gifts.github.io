/* love gate — سرّ: هدية مقفولة بكلمة سر */
(function () {
  var PASS = 'love';

  var css = document.createElement('style');
  css.textContent = `
  #sirr-gate{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;
    background:radial-gradient(80% 55% at 50% 38%,#1b0f14 0%,#120a0d 45%,#070405 100%);
    font-family:'Amiri','Noto Naskh Arabic',serif;direction:rtl;transition:opacity .6s ease}
  #sirr-gate.hide{opacity:0;pointer-events:none}
  #sirr-gate .g-card{width:min(88vw,360px);padding:34px 26px 30px;border-radius:26px;text-align:center;
    background:rgba(255,250,242,.05);border:1px solid rgba(216,171,99,.28);
    box-shadow:0 30px 70px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.08)}
  #sirr-gate .g-lock{font-size:22px;line-height:1;color:#d8ab63;margin-bottom:12px}
  #sirr-gate h2{margin:0;font-size:27px;font-weight:700;color:#f7eddc}
  #sirr-gate p{margin:8px 0 0;font-size:14px;color:rgba(247,237,220,.55);font-family:system-ui,sans-serif}
  #sirr-gate .g-field{position:relative;margin-top:24px;height:56px;border-radius:16px;display:flex;align-items:center;
    justify-content:center;gap:12px;background:rgba(255,255,255,.06);border:1px solid rgba(216,171,99,.35);
    overflow:hidden}
  #sirr-gate .g-field i{width:11px;height:11px;border-radius:50%;background:#f7eddc;opacity:.12;display:block}
  #sirr-gate .g-field i.on{opacity:.95}
  #sirr-gate .g-in{position:absolute;inset:0;width:100%;height:100%;border:0;outline:0;background:transparent;
    color:transparent;caret-color:transparent;font-size:16px;text-align:center;opacity:0}
  #sirr-gate .g-btn{margin-top:18px;height:52px;border-radius:26px;display:flex;align-items:center;justify-content:center;
    background:linear-gradient(180deg,#e6c489,#c99a4f);color:#2a1508;font-weight:700;font-size:17px;
    font-family:system-ui,sans-serif;cursor:pointer;user-select:none}
  #sirr-gate .g-err{height:18px;margin-top:10px;font-size:12px;color:#e8a0a0;font-family:system-ui,sans-serif}`;
  document.head.appendChild(css);

  var g = document.createElement('div');
  g.id = 'sirr-gate';
  g.innerHTML = '<div class="g-card"><div class="g-lock">&#128274;</div><h2>هدية مقفولة</h2>' +
    '<p>اكتب كلمة السر اللي وصلك</p>' +
    '<div class="g-field"><i></i><i></i><i></i><i></i>' +
    '<input class="g-in" type="password" inputmode="text" autocomplete="off" autocorrect="off" ' +
    'autocapitalize="off" spellcheck="false" aria-label="كلمة السر" maxlength="8"></div>' +
    '<div class="g-btn">افتح</div><div class="g-err"></div></div>';
  document.body.appendChild(g);

  var dots = g.querySelectorAll('.g-field i'),
      field = g.querySelector('.g-field'),
      input = g.querySelector('.g-in'),
      err = g.querySelector('.g-err'),
      opened = false;

  function paint() {
    for (var i = 0; i < 4; i++) dots[i].className = (i < input.value.length) ? 'on' : '';
  }

  function tryOpen() {
    if (opened) return;
    if (input.value.toLowerCase().trim() === PASS) {
      opened = true;
      g.classList.add('hide');
      input.blur();
      setTimeout(function () { g.remove(); }, 700);
      document.documentElement.classList.add('unlocked');
    } else {
      err.textContent = 'كلمة السر مش صح، جرّب تاني';
      input.value = ''; paint(); input.focus();
    }
  }

  field.addEventListener('click', function () { input.focus(); });
  g.querySelector('.g-btn').addEventListener('click', tryOpen);

  input.addEventListener('input', function () {
    paint();
    err.textContent = '';
    if (input.value.length >= 4) tryOpen();
  });
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') tryOpen(); });

  setTimeout(function () { try { input.focus(); } catch (e) {} }, 300);
})();
