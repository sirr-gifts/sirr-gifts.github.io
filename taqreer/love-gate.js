/* love gate — سرّ: هدية مقفولة بكلمة سر */
(function(){
  if (location.search.indexOf('open=1') > -1) return;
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
  #sirr-gate .g-field{margin-top:24px;height:56px;border-radius:16px;display:flex;align-items:center;
    justify-content:center;gap:12px;background:rgba(255,255,255,.06);border:1px solid rgba(216,171,99,.35)}
  #sirr-gate .g-field i{width:11px;height:11px;border-radius:50%;background:#f7eddc;opacity:.12;display:block}
  #sirr-gate .g-field i.on{opacity:.95}
  #sirr-gate .g-btn{margin-top:18px;height:52px;border-radius:26px;display:flex;align-items:center;justify-content:center;
    background:linear-gradient(180deg,#e6c489,#c99a4f);color:#2a1508;font-weight:700;font-size:17px;
    font-family:system-ui,sans-serif;cursor:pointer;user-select:none}
  #sirr-gate .g-err{height:18px;margin-top:10px;font-size:12px;color:#e8a0a0;font-family:system-ui,sans-serif}`;
  document.head.appendChild(css);
  var g = document.createElement('div');
  g.id = 'sirr-gate';
  g.innerHTML = '<div class="g-card"><div class="g-lock">🔒</div><h2>هدية مقفولة</h2>' +
    '<p>اكتب كلمة السر اللي وصلك</p>' +
    '<div class="g-field"><i></i><i></i><i></i><i></i></div>' +
    '<div class="g-btn">افتح</div><div class="g-err"></div></div>';
  document.body.appendChild(g);
  var dots = g.querySelectorAll('.g-field i'), val = '', err = g.querySelector('.g-err');
  function paint(){ for (var i=0;i<4;i++){ dots[i].className = (i < val.length) ? 'on' : ''; } }
  function tryOpen(){
    if (val.toLowerCase() === PASS){
      g.classList.add('hide'); setTimeout(function(){ g.remove(); }, 700);
    } else { err.textContent = 'كلمة السر مش صح، جرّب تاني'; val=''; paint(); }
  }
  g.querySelector('.g-btn').addEventListener('click', tryOpen);
  document.addEventListener('keydown', function(e){
    if (!document.getElementById('sirr-gate')) return;
    if (e.key === 'Backspace'){ val = val.slice(0,-1); paint(); }
    else if (e.key === 'Enter'){ tryOpen(); }
    else if (/^[a-zA-Z]$/.test(e.key) && val.length < 4){ val += e.key; paint(); }
  });
})();
