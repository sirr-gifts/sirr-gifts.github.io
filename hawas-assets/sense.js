/* ==========================================================================
   سرّ | SIRR — طبقة الحواس: ميكروفون، حركة، كاميرا، ووضع تجربة
   كل حاجة بترجع كائن فيه stop()، وكل حاجة ليها بديل لو الإذن اترفض.
   ========================================================================== */
(function () {
  'use strict';

  var qs = new URLSearchParams(location.search);
  var DEMO = qs.has('demo');
  var AR_D = '٠١٢٣٤٥٦٧٨٩';

  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR_D[+d]; });
  }

  /* ---------- ميكروفون: مستوى الصوت 0..1 ---------- */
  function micStart(onLevel, onError) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      onError && onError('unsupported');
      return null;
    }
    var stopped = false, raf = 0, stream = null, ctx = null;
    navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    }).then(function (s) {
      if (stopped) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      stream = s;
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      var src = ctx.createMediaStreamSource(stream);
      var an = ctx.createAnalyser();
      an.fftSize = 1024;
      an.smoothingTimeConstant = 0.65;
      src.connect(an);
      var buf = new Float32Array(an.fftSize);
      (function loop() {
        if (stopped) return;
        an.getFloatTimeDomainData(buf);
        var sum = 0;
        for (var i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        var rms = Math.sqrt(sum / buf.length);
        // النَفَس بيدي rms حوالي 0.04–0.35، الكلام 0.02–0.2
        onLevel(Math.min(1, rms * 6.5));
        raf = requestAnimationFrame(loop);
      })();
    }).catch(function (e) { onError && onError(e && e.name || 'denied'); });
    return {
      stop: function () {
        stopped = true;
        cancelAnimationFrame(raf);
        if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
        if (ctx && ctx.state !== 'closed') ctx.close();
      }
    };
  }

  /* ---------- حركة: هز + ميل ---------- */
  function motionPermission() {
    var D = window.DeviceMotionEvent;
    if (D && typeof D.requestPermission === 'function') return D.requestPermission();
    return Promise.resolve('granted');
  }

  function motionOn(handlers) {
    var last = null, lastT = 0, stopped = false, shake = 0, idle = 0;

    function onMotion(e) {
      if (stopped) return;
      var a = e.accelerationIncludingGravity || e.acceleration;
      if (!a || a.x == null) return;
      var t = performance.now();
      var dt = Math.max(8, t - lastT);
      if (last) {
        var d = Math.abs(a.x - last.x) + Math.abs(a.y - last.y) + Math.abs(a.z - last.z);
        var speed = d / dt * 1000;               // وحدة/ثانية
        shake = shake * 0.82 + speed * 0.18;
        if (handlers.onShake) handlers.onShake(shake, speed);
      }
      last = { x: a.x, y: a.y, z: a.z };
      lastT = t;
      idle++;
      if (idle % 4 === 0) { last = last; }
    }

    function onOrient(e) {
      if (stopped) return;
      if (handlers.onTilt) handlers.onTilt(e.beta || 0, e.gamma || 0, e.alpha || 0);
    }

    window.addEventListener('devicemotion', onMotion, { passive: true });
    window.addEventListener('deviceorientation', onOrient, { passive: true });
    return {
      stop: function () {
        stopped = true;
        window.removeEventListener('devicemotion', onMotion);
        window.removeEventListener('deviceorientation', onOrient);
      }
    };
  }

  /* ---------- كاميرا: متوسط الإضاءة 0 (ضلمة) .. 1 (نور) ---------- */
  function cameraStart(onLum, onError) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      onError && onError('unsupported');
      return null;
    }
    var stopped = false, raf = 0, stream = null, video = null, ctx = null, cv = null;
    navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 320 }, height: { ideal: 240 } },
      audio: false
    }).then(function (s) {
      if (stopped) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      stream = s;
      video = document.createElement('video');
      video.playsInline = true; video.muted = true; video.autoplay = true;
      video.srcObject = stream;
      video.play().catch(function () {});
      cv = document.createElement('canvas'); cv.width = 32; cv.height = 24;
      ctx = cv.getContext('2d', { willReadFrequently: true });
      var every = 0;
      (function loop() {
        if (stopped) return;
        raf = requestAnimationFrame(loop);
        if (++every % 6) return;                 // 10 مرة/ثانية تقريبًا
        if (!video.videoWidth) return;
        try {
          ctx.drawImage(video, 0, 0, 32, 24);
          var d = ctx.getImageData(0, 0, 32, 24).data, sum = 0;
          for (var i = 0; i < d.length; i += 4) {
            sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
          }
          onLum(Math.min(1, (sum / (d.length / 4)) / 190));
        } catch (err) { /* بعض المتصفحات بتمنع القراءة */ }
      })();
    }).catch(function (e) { onError && onError(e && e.name || 'denied'); });
    return {
      stop: function () {
        stopped = true;
        cancelAnimationFrame(raf);
        if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      }
    };
  }

  /* ---------- وضع التجربة: بيمثّل الإحساس من غير أجهزة ---------- */
  function demoCurve(from, to, ms, step, done) {
    var t0 = performance.now();
    var id = setInterval(function () {
      var k = Math.min(1, (performance.now() - t0) / ms);
      step(from + (to - from) * k, k);
      if (k >= 1) { clearInterval(id); done && done(); }
    }, 60);
    return { stop: function () { clearInterval(id); } };
  }

  window.Sense = {
    ar: ar, DEMO: DEMO,
    mic: { start: micStart },
    motion: { on: motionOn, permission: motionPermission },
    camera: { start: cameraStart },
    demo: demoCurve
  };
})();
