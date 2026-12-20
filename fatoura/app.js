(function () {
  var cut = document.getElementById('cut');
  var coupon = document.getElementById('coupon');

  cut.addEventListener('click', function () {
    if (!coupon.hidden) return;
    coupon.hidden = false;
    cut.textContent = 'الكوبون اتقطع، خده معاك';
    cut.disabled = true;
    cut.style.opacity = '.55';
    setTimeout(function () { coupon.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 220);
  });

  var audio = document.getElementById('audio');
  var player = document.getElementById('player');
  var plabel = document.getElementById('plabel');
  player.addEventListener('click', function () {
    if (audio.paused) {
      audio.play().then(function () {
        player.setAttribute('aria-pressed', 'true');
        plabel.textContent = 'اقفل الأغنية';
      }).catch(function () {});
    } else {
      audio.pause();
      player.setAttribute('aria-pressed', 'false');
      plabel.textContent = 'شغّل الأغنية';
    }
  });
})();
