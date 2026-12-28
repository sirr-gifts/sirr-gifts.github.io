/* ==========================================================================
   سرّ | SIRR — زَنَبَق
   بوكيه بيتجمّع من نقط. كله كود، مفيش صور ولا فيديو ولا أي إذن.
   COPY تحت: كل النصوص اللي بتتغيّر. صفحة «ولد» بتكتب window.SIRR_COPY قبل الملف ده.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------- COPY ---------------------------------- */
  var DEF = {
    gateTitle: 'قافلة بكلمة',
    gateLine: 'اكتبي الكلمة اللي بعتهالك في الرسالة',
    gateBtn: 'افتحي',
    gatePh: 'الكلمة',
    gateFoot: 'هدية من سرّ · لشخص واحد بس',
    hintBuild: 'بيسيب النقط تتلم… استني شوية',
    hintTap: 'دوسي على البوكيه',
    skip: 'مش قادرة تستني؟ دوسي هنا',
    kicker: 'هدية ٣٦ · المشهد',
    title: 'زَنَبَق',
    lead: 'مفيش حاجة ملمومة.\nكل حاجة بتتلم لوحدها.',
    cardK: 'اللي اتلمّ',
    letter: 'كل حاجة فيّ كانت مبعترة.\nشوية هنا، وشوية هناك، ومفيش حاجة بتكمل.\nبعدين جيتي، والنقط بدأت تتلم لوحدها حوالين حاجة واحدة.\nمش أنا اللي رتبتهم. هما اللي عرفوا الطريق.\nوالحاجة اللي اتلمّت، كانت بوكيه.',
    sig: '— من اللي اتلمّ على إيديك',
    again: 'تاني من الأول',
    musicOn: 'شغّل الأغنية',
    musicOff: 'وقّف الأغنية',
    musicNone: 'مكان الأغنية'
  };
  var C = {};
  for (var k in DEF) C[k] = DEF[k];
  if (window.SIRR_COPY) for (var k2 in window.SIRR_COPY) C[k2] = window.SIRR_COPY[k2];

  function $(s) { return document.querySelector(s); }
  function setText(sel, v) { var e = $(sel); if (e && v != null) e.textContent = v; }
  function setHTML(sel, v) { var e = $(sel); if (e && v != null) e.innerHTML = v.replace(/\n/g, '<br>'); }

  setText('#gateT', C.gateTitle);
  setText('#gateLine', C.gateLine);
  setText('#gateBtn', C.gateBtn);
  setText('#gateFoot', C.gateFoot);
  var gi = $('#gateInput'); if (gi) gi.placeholder = C.gatePh;
  setText('#kicker', C.kicker);
  setText('#title', C.title);
  setHTML('#lead', C.lead);
  setText('#cardK', C.cardK);
  setText('#letterText', C.letter);
  setText('#sig', C.sig);
  setText('#again', C.again);
  var hintText = $('#hintText'); if (hintText) hintText.textContent = C.hintBuild;
  var skipBtn = $('#skip'); if (skipBtn) skipBtn.textContent = C.skip;

  /* ------------------------------ أدوات -------------------------------- */
  var TAU = Math.PI * 2;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function hex(h) {
    var n = parseInt(h.replace('#', ''), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  function shade(c, s) { return [c[0] * s, c[1] * s, c[2] * s]; }
  var QS = new URLSearchParams(location.search);
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* --------------------------- مصفوفات صغيرة ---------------------------- */
  function m4id() { var m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; }
  function m4mul(out, a, b) {
    var i, a0, a1, a2, a3, b0, b1, b2, b3;
    for (i = 0; i < 4; i++) {
      b0 = b[i * 4]; b1 = b[i * 4 + 1]; b2 = b[i * 4 + 2]; b3 = b[i * 4 + 3];
      a0 = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
      a1 = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
      a2 = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
      a3 = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
      out[i * 4] = a0; out[i * 4 + 1] = a1; out[i * 4 + 2] = a2; out[i * 4 + 3] = a3;
    }
    return out;
  }
  function m4persp(out, fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2);
    out.fill(0);
    out[0] = f / aspect; out[5] = f;
    out[10] = (far + near) / (near - far); out[11] = -1;
    out[14] = (2 * far * near) / (near - far);
    return out;
  }
  function m4look(out, ex, ey, ez, cx, cy, cz) {
    var zx = ex - cx, zy = ey - cy, zz = ez - cz;
    var l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
    var xx = zz, xy = 0, xz = -zx;                    // up = (0,1,0) → right = up × z
    l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
    var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
    out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * ex + xy * ey + xz * ez);
    out[13] = -(yx * ex + yy * ey + yz * ez);
    out[14] = -(zx * ex + zy * ey + zz * ez);
    out[15] = 1;
    return out;
  }
  function m4rotY(out, a) {
    var c = Math.cos(a), s = Math.sin(a);
    out.fill(0);
    out[0] = c; out[2] = -s; out[5] = 1; out[8] = s; out[10] = c; out[15] = 1;
    return out;
  }
  function m4rotX(out, a) {
    var c = Math.cos(a), s = Math.sin(a);
    out.fill(0);
    out[0] = 1; out[5] = c; out[6] = s; out[9] = -s; out[10] = c; out[15] = 1;
    return out;
  }
  function m4scale(out, k) {
    out.fill(0); out[0] = k; out[5] = k; out[10] = k; out[15] = 1; return out;
  }
  function m4rotZ(out, a) {
    var c = Math.cos(a), s = Math.sin(a);
    out.fill(0);
    out[0] = c; out[1] = s; out[4] = -s; out[5] = c; out[10] = 1; out[15] = 1;
    return out;
  }

  /* ------------------------------ كانفس -------------------------------- */
  var stage = $('#stage');
  var cv = $('#gl');
  var gl = null;
  try { gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false, depth: true, powerPreference: 'high-performance' }) || cv.getContext('experimental-webgl'); } catch (e) { gl = null; }
  if (!gl) { document.body.classList.add('nogl'); }

  var TIER = QS.get('tier') ? +QS.get('tier') : 2;   // 2 عالي، 1 متوسط، 0 خفيف
  var DPRCAP = [1, 1.45, 2][TIER];
  var dpr = Math.min(window.devicePixelRatio || 1, DPRCAP);
  var VW = 1, VH = 1;

  function resize() {
    if (!gl) return;
    var w = stage.clientWidth || 360, h = stage.clientHeight || 480;
    dpr = Math.min(window.devicePixelRatio || 1, DPRCAP);
    VW = Math.max(1, Math.round(w * dpr));
    VH = Math.max(1, Math.round(h * dpr));
    if (cv.width !== VW || cv.height !== VH) { cv.width = VW; cv.height = VH; }
    gl.viewport(0, 0, VW, VH);
  }

  /* ----------------------------- الشيدرز ------------------------------- */
  var VS_PT = [
    'attribute vec3 a_target;', 'attribute vec3 a_start;', 'attribute vec3 a_col;',
    'attribute float a_size;', 'attribute float a_delay;',
    'uniform mat4 u_vp;', 'uniform mat4 u_model;', 'uniform float u_t;',
    'uniform float u_pscale;', 'uniform float u_bright;',
    'varying vec3 v_col;',
    'void main(){',
    '  float k = clamp((u_t - a_delay*0.55) / 0.62, 0.0, 1.0);',
    '  float e = 1.0 - pow(1.0 - k, 3.0);',
    '  vec3 pos = mix(a_start, a_target, e);',
    '  float s = sin(e * 3.14159) * 0.11;',
    '  pos.x += s * sin(a_delay * 47.0);',
    '  pos.y += s * 0.6 * cos(a_delay * 31.0);',
    '  pos.z += s * cos(a_delay * 41.0);',
    '  vec4 p = u_vp * (u_model * vec4(pos, 1.0));',
    '  gl_Position = p;',
    '  gl_PointSize = clamp(a_size * u_pscale / max(0.32, p.w), 1.0, 90.0);',
    '  v_col = a_col * (0.25 + 0.75 * e) * u_bright;',
    '}'
  ].join('\n');

  var FS_PT = [
    'precision mediump float;',
    'uniform sampler2D u_tex;', 'uniform vec4 u_tile;',
    'varying vec3 v_col;',
    'void main(){',
    '  vec2 uv = u_tile.xy + gl_PointCoord * u_tile.zw;',
    '  vec4 t = texture2D(u_tex, uv);',
    '  if (t.a < 0.035) discard;',
    '  gl_FragColor = vec4(v_col * t.rgb, t.a);',
    '}'
  ].join('\n');

  var VS_FALL = [
    'attribute vec3 a_pos;', 'attribute vec3 a_col;', 'attribute float a_size;',
    'attribute float a_ph;', 'attribute float a_spd;',
    'uniform mat4 u_vp;', 'uniform float u_time;', 'uniform float u_pscale;', 'uniform float u_bright;',
    'varying vec3 v_col;',
    'void main(){',
    '  float span = 2.4;',
    '  float y = 1.15 - mod(u_time * a_spd + a_ph * span, span);',
    '  vec3 p3 = vec3(a_pos.x + sin(u_time * 0.55 + a_ph * 12.0) * 0.16, y, a_pos.z + cos(u_time * 0.42 + a_ph * 9.0) * 0.12);',
    '  vec4 p = u_vp * vec4(p3, 1.0);',
    '  gl_Position = p;',
    '  gl_PointSize = clamp(a_size * u_pscale / max(0.32, p.w), 1.0, 90.0);',
    '  v_col = a_col * u_bright * smoothstep(0.0, 0.35, y + 1.0);',
    '}'
  ].join('\n');

  var VS_MESH = [
    'attribute vec3 a_pos;', 'attribute vec2 a_uv;', 'attribute vec3 a_col;',
    'uniform mat4 u_vp;', 'uniform mat4 u_model;',
    'varying vec2 v_uv;', 'varying vec3 v_col;',
    'void main(){',
    '  v_uv = a_uv; v_col = a_col;',
    '  gl_Position = u_vp * (u_model * vec4(a_pos, 1.0));',
    '}'
  ].join('\n');

  var FS_MESH = [
    'precision mediump float;',
    'uniform sampler2D u_tex;', 'uniform float u_bright;',
    'varying vec2 v_uv;', 'varying vec3 v_col;',
    'void main(){',
    '  vec4 t = texture2D(u_tex, v_uv);',
    '  gl_FragColor = vec4(v_col * t.rgb * u_bright, t.a);',
    '}'
  ].join('\n');

  function sh(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s), src); }
    return s;
  }
  function prog(vs, fs, attrs, unis) {
    var p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p)); }
    var o = { p: p, a: {}, u: {} };
    attrs.forEach(function (n) { o.a[n] = gl.getAttribLocation(p, n); });
    unis.forEach(function (n) { o.u[n] = gl.getUniformLocation(p, n); });
    return o;
  }

  var P_PT = null, P_FALL = null, P_MESH = null;

  /* ------------------------- أطلس السبرايتات --------------------------- */
  function makeAtlas() {
    var c = document.createElement('canvas');
    c.width = c.height = 512;
    var x = c.getContext('2d');

    // 1) نقطة ناعمة (0,0)
    var g = x.createRadialGradient(128, 128, 0, 128, 128, 126);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.62, 'rgba(255,255,255,.99)');
    g.addColorStop(0.84, 'rgba(255,255,255,.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);

    // 2) ورق وردة (256,0)
    x.save(); x.translate(256, 0);
    var petal = new Path2D();
    petal.moveTo(128, 12);
    petal.bezierCurveTo(206, 62, 226, 150, 128, 246);
    petal.bezierCurveTo(30, 150, 50, 62, 128, 12);
    var pg = x.createRadialGradient(128, 120, 10, 128, 128, 128);
    pg.addColorStop(0, 'rgba(255,255,255,1)');
    pg.addColorStop(0.72, 'rgba(255,255,255,.99)');
    pg.addColorStop(0.90, 'rgba(255,255,255,.62)');
    pg.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = pg; x.fill(petal);
    x.globalCompositeOperation = 'destination-out';
    x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 7; x.stroke(petal);
    x.globalCompositeOperation = 'source-over';
    x.restore();

    // 3) هالة (0,256)
    var gg = x.createRadialGradient(128, 384, 0, 128, 384, 126);
    gg.addColorStop(0, 'rgba(255,255,255,.95)');
    gg.addColorStop(0.35, 'rgba(255,255,255,.35)');
    gg.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gg; x.fillRect(0, 256, 256, 256);

    // 4) شرارة (256,256)
    x.save(); x.translate(384, 384);
    var sg = x.createRadialGradient(0, 0, 0, 0, 0, 30);
    sg.addColorStop(0, 'rgba(255,255,255,1)');
    sg.addColorStop(0.35, 'rgba(255,255,255,.5)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = sg; x.beginPath(); x.arc(0, 0, 30, 0, TAU); x.fill();
    x.globalAlpha = 0.75;
    x.fillStyle = 'rgba(255,255,255,.9)';
    x.beginPath(); x.ellipse(0, 0, 4, 44, 0, 0, TAU); x.fill();
    x.beginPath(); x.ellipse(0, 0, 44, 4, 0, 0, TAU); x.fill();
    x.restore();

    return c;
  }

  var TILE = { dot: [0, 0, 0.5, 0.5], petal: [0.5, 0, 0.5, 0.5], glow: [0, 0.5, 0.5, 0.5], spark: [0.5, 0.5, 0.5, 0.5] };
  var texAtlas = null;

  /* ---------------------------- بناء البوكيه ---------------------------- */
  var G = {};
  function buf(n) { if (!G[n]) G[n] = { t: [], s: [], c: [], z: [], d: [] }; return G[n]; }
  function addPt(n, x, y, z, c, size) {
    var b = buf(n);
    var a = Math.random() * TAU, e = Math.acos(rnd(-1, 1)), r = rnd(1.15, 2.45);
    b.s.push(Math.sin(e) * Math.cos(a) * r, Math.cos(e) * r * 0.85, Math.sin(e) * Math.sin(a) * r);
    b.t.push(x, y, z);
    b.c.push(c[0], c[1], c[2]);
    b.z.push(size);
    b.d.push(Math.random());
  }
  function seedAll(seed) {
    var s = seed;
    Math.random = function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  }

  var LIGHT = (function () { var v = [0.42, 0.62, 0.66], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
  function lambert(x, y, z, cx, cy, cz, base) {
    var nx = x - cx, ny = y - cy, nz = z - cz;
    var l = Math.hypot(nx, ny, nz) || 1;
    var d = (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / l;
    return (base || 0.68) + 0.40 * clamp(d * 0.5 + 0.5, 0, 1);
  }

  var QUADS = [];
  function cross3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm3(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function frameOf(n) {
    var u = cross3([0, 1, 0], n);
    if (Math.hypot(u[0], u[1], u[2]) < 0.002) u = [1, 0, 0];
    u = norm3(u);
    return { n: n, u: u, v: norm3(cross3(n, u)) };
  }

  /* ورق واحد = شبكة منحنية 4×5، السطح نفسه هو اللي بيرسم الظل */
  var PROWS = [0, 0.16, 0.35, 0.56, 0.78, 1], PCOLS = [0, 0.26, 0.5, 0.74, 1];
  var HALF = norm3([LIGHT[0], LIGHT[1], LIGHT[2] + 1]);
  function petalMesh(F, C, ang, o) {
    var c = Math.cos(ang), s = Math.sin(ang);
    var d = [F.u[0] * c + F.v[0] * s, F.u[1] * c + F.v[1] * s, F.u[2] * c + F.v[2] * s];
    var b = norm3(cross3(F.n, d));
    var sp = Math.sin(o.spread), cp = Math.cos(o.spread);
    var A = [d[0] * sp + F.n[0] * cp, d[1] * sp + F.n[1] * cp, d[2] * sp + F.n[2] * cp];
    var wid = o.wid;
    function W(u) { return (0.17 + 0.83 * Math.sin(Math.PI * Math.pow(u, o.pw || 0.55))) * wid; }
    function V(u, t) {
      var w = W(u), off = (t - 0.5) * 2 * w;
      var bend = -o.curl * Math.pow(u, 2.2) + o.cup * w * (t - 0.5) * (t - 0.5) + (o.lift || 0) * Math.sin(Math.PI * u);
      return [C[0] + A[0] * o.len * u + b[0] * off + F.n[0] * bend,
        C[1] + A[1] * o.len * u + b[1] * off + F.n[1] * bend,
        C[2] + A[2] * o.len * u + b[2] * off + F.n[2] * bend];
    }
    var e = 0.03;
    function NRM(u, t) {
      var a1 = V(Math.min(1, u + e), t), a0 = V(Math.max(0, u - e), t);
      var b1 = V(u, Math.min(1, t + e)), b0 = V(u, Math.max(0, t - e));
      var nn = cross3([a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]], [b1[0] - b0[0], b1[1] - b0[1], b1[2] - b0[2]]);
      var l = Math.hypot(nn[0], nn[1], nn[2]) || 1;
      return [nn[0] / l, nn[1] / l, nn[2] / l];
    }
    function colAt(u, t) {
      var n = NRM(u, t);
      var base = mix(o.c0, o.c1, Math.pow(u, 0.85));
      var edge = Math.abs(t - 0.5) * 2, k = 1 - 0.30 * edge * edge;
      var dif = Math.abs(n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
      var spec = Math.pow(Math.max(0, n[0] * HALF[0] + n[1] * HALF[1] + n[2] * HALF[2]), 16) * 0.42;
      var l = (0.52 + 0.76 * dif) * k;
      return [base[0] * l + spec, base[1] * l + spec, base[2] * l + spec];
    }
    for (var i = 0; i < PROWS.length - 1; i++) {
      for (var j = 0; j < PCOLS.length - 1; j++) {
        var u0 = PROWS[i], u1 = PROWS[i + 1], t0 = PCOLS[j], t1 = PCOLS[j + 1];
        var p00 = V(u0, t0), p01 = V(u0, t1), p11 = V(u1, t1), p10 = V(u1, t0);
        QUADS.push({
          p: [p00, p01, p11, p10],
          uv: [[t0, 1 - u0], [t1, 1 - u0], [t1, 1 - u1], [t0, 1 - u1]],
          c: [colAt(u0, t0), colAt(u0, t1), colAt(u1, t1), colAt(u1, t0)],
          ctr: [(p00[0] + p11[0]) / 2, (p00[1] + p11[1]) / 2, (p00[2] + p11[2]) / 2]
        });
      }
    }
    if (o.speck) {
      for (var sp2 = 0; sp2 < 20; sp2++) {
        var su = rnd(0.22, 0.9), st = rnd(0.16, 0.84), spp = V(su, st);
        addPt('dot', spp[0], spp[1], spp[2], shade(o.speck, rnd(0.5, 0.85)), rnd(0.005, 0.010));
      }
    }
    for (var k2 = 0; k2 < (o.n || 40); k2++) {
      var uu = Math.pow(Math.random(), 0.85), tt = Math.random();
      var p = V(uu, tt);
      var cc = colAt(uu, tt);
      addPt('petal', p[0], p[1], p[2], [cc[0] * 0.85, cc[1] * 0.85, cc[2] * 0.85], rnd(0.010, 0.020));
    }
  }

  function quadQ(p0, p1, p2, p3, c0, c1, c2, c3) {
    QUADS.push({
      p: [p0, p1, p2, p3], uv: [[0, 0], [1, 0], [1, 1], [0, 1]], c: [c0, c1, c2, c3],
      ctr: [(p0[0] + p2[0]) / 2, (p0[1] + p2[1]) / 2, (p0[2] + p2[2]) / 2]
    });
  }
  function stickQ(a, b, w, col) {
    var d = norm3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    var u = norm3(cross3(d, [0, 1, 0.0001]));
    var p1 = [a[0] - u[0] * w, a[1] - u[1] * w, a[2] - u[2] * w], p2 = [a[0] + u[0] * w, a[1] + u[1] * w, a[2] + u[2] * w];
    var p3 = [b[0] + u[0] * w, b[1] + u[1] * w, b[2] + u[2] * w], p4 = [b[0] - u[0] * w, b[1] - u[1] * w, b[2] - u[2] * w];
    quadQ(p1, p2, p3, p4, col, col, shade(col, 1.1), shade(col, 1.1));
  }
  function discQ(C, n, r, col, seg) {
    var F = frameOf(norm3(n)), ce = shade(col, 0.8);
    for (var i = 0; i < seg; i++) {
      var a0 = i / seg * TAU, a1 = (i + 1) / seg * TAU;
      var p0 = [C[0] + (F.u[0] * Math.cos(a0) + F.v[0] * Math.sin(a0)) * r, C[1] + (F.u[1] * Math.cos(a0) + F.v[1] * Math.sin(a0)) * r, C[2] + (F.u[2] * Math.cos(a0) + F.v[2] * Math.sin(a0)) * r];
      var p1 = [C[0] + (F.u[0] * Math.cos(a1) + F.v[0] * Math.sin(a1)) * r, C[1] + (F.u[1] * Math.cos(a1) + F.v[1] * Math.sin(a1)) * r, C[2] + (F.u[2] * Math.cos(a1) + F.v[2] * Math.sin(a1)) * r];
      quadQ(C, p0, p1, C, col, ce, ce, col);
    }
  }
  function crossQ(p, r, col) {
    quadQ([p[0] - r, p[1] - r, p[2]], [p[0] + r, p[1] - r, p[2]], [p[0] + r, p[1] + r, p[2]], [p[0] - r, p[1] + r, p[2]], col, col, shade(col, 1.15), shade(col, 1.15));
    quadQ([p[0], p[1] - r, p[2] - r], [p[0], p[1] - r, p[2] + r], [p[0], p[1] + r, p[2] + r], [p[0], p[1] + r, p[2] - r], col, col, shade(col, 1.15), shade(col, 1.15));
  }

  /* زنبق: ٦ ورقات نجمة + حلق غامق + أسدية */
  function lilyAt(C, axis, R, cols) {
    var F = frameOf(norm3(axis));
    var rot = Math.random() * TAU;
    for (var i = 0; i < 6; i++) {
      petalMesh(F, C, rot + i * TAU / 6, {
        spread: 0.86, len: R * 1.12, wid: R * 0.34, cup: 2.8, curl: R * 0.72, pw: 0.42, lift: R * 0.05,
        c0: cols[0], c1: cols[1], n: 22, speck: cols[2]
      });
    }
    var th = [C[0] + F.n[0] * R * 0.05, C[1] + F.n[1] * R * 0.05, C[2] + F.n[2] * R * 0.05];
    discQ(th, F.n, R * 0.20, shade(cols[0], 0.92), 12);
    for (var s = 0; s < 6; s++) {
      var a = rot + s / 6 * TAU + 0.5;
      var dd = [F.u[0] * Math.cos(a) + F.v[0] * Math.sin(a), F.u[1] * Math.cos(a) + F.v[1] * Math.sin(a), F.u[2] * Math.cos(a) + F.v[2] * Math.sin(a)];
      var hh = R * (0.32 + 0.14 * Math.random()), out = R * 0.18;
      var base = [C[0] + F.n[0] * R * 0.07, C[1] + F.n[1] * R * 0.07, C[2] + F.n[2] * R * 0.07];
      var tip = [base[0] + dd[0] * out + F.n[0] * hh, base[1] + dd[1] * out + F.n[1] * hh, base[2] + dd[2] * out + F.n[2] * hh];
      stickQ(base, tip, R * 0.013, hex('#f3e2e8'));
      crossQ([tip[0] + dd[0] * R * 0.04, tip[1] + dd[1] * R * 0.04, tip[2] + dd[2] * R * 0.04], R * 0.038, shade(cols[2], 0.75));
    }
    for (var g = 0; g < 4; g++) {
      var ga = g / 4 * TAU, gl2 = R * 0.16;
      addPt('glow', C[0] + Math.cos(ga) * gl2 + F.n[0] * R * 0.1, C[1] + Math.sin(ga) * gl2 * 0.4 + F.n[1] * R * 0.1, C[2] + Math.sin(ga) * gl2 + F.n[2] * R * 0.1, hex('#ffd6e2'), R * 0.05);
    }
  }

  function roseAt(C, axis, R, cIn, cOut) {
    var F = frameOf(norm3(axis));
    var rot = Math.random() * TAU;
    for (var ring = 0; ring < 5; ring++) {
      var rr = R * (0.16 + ring * 0.17);
      var cnt = 5 + ring * 2;
      var hh = R * (0.46 - ring * 0.14);
      var col = mix(cIn, cOut, ring / 4);
      for (var p = 0; p < cnt; p++) {
        var ang = rot + p / cnt * TAU + ring * 0.9;
        var F2 = F;
        petalMesh(F2, [C[0] + (F.u[0] * Math.cos(ang) + F.v[0] * Math.sin(ang)) * rr + F.n[0] * hh * 0.35,
          C[1] + (F.u[1] * Math.cos(ang) + F.v[1] * Math.sin(ang)) * rr + F.n[1] * hh * 0.35,
          C[2] + (F.u[2] * Math.cos(ang) + F.v[2] * Math.sin(ang)) * rr + F.n[2] * hh * 0.35], ang, {
          spread: 0.34 + ring * 0.22, len: R * (0.24 + ring * 0.10), wid: R * (0.33 + ring * 0.055),
          cup: 3.2, curl: 0, pw: 0.5, c0: col, c1: mix(col, [1, 1, 1], 0.18), n: 16
        });
      }
    }
    for (var c = 0; c < 26; c++) {
      var e = Math.acos(rnd(-1, 1)), aa = Math.random() * TAU, rr2 = R * 0.13 * Math.pow(Math.random(), 0.5);
      var px = C[0] + (F.u[0] * Math.cos(aa) + F.v[0] * Math.sin(aa)) * Math.sin(e) * rr2 + F.n[0] * Math.cos(e) * rr2 * 0.8;
      var py = C[1] + (F.u[1] * Math.cos(aa) + F.v[1] * Math.sin(aa)) * Math.sin(e) * rr2 + F.n[1] * Math.cos(e) * rr2 * 0.8;
      var pz = C[2] + (F.u[2] * Math.cos(aa) + F.v[2] * Math.sin(aa)) * Math.sin(e) * rr2 + F.n[2] * Math.cos(e) * rr2 * 0.8;
      addPt('petal', px, py, pz, shade(cIn, rnd(0.45, 0.7)), R * 0.03);
    }
  }

  function leafAt(C, axis, len, w, col) {
    var F = frameOf(norm3(axis));
    petalMesh(F, C, 0, { spread: 1.45, len: len, wid: w, cup: 0.5, curl: -len * 0.10, pw: 0.5, c0: shade(col, 0.8), c1: shade(col, 1.15), n: 26 });
  }

  function budAt(C, axis, R, col) {
    var F = frameOf(norm3(axis));
    for (var i = 0; i < 3; i++) {
      petalMesh(F, C, i * TAU / 3, {
        spread: 0.18, len: R * 1.1, wid: R * 0.55, cup: 3.0, curl: 0, pw: 0.5,
        c0: shade(col, 0.85), c1: col, n: 18
      });
    }
  }

  var LIL = [hex('#7d0f3a'), hex('#fdeef5'), hex('#a81348')];
  var LIL2 = [hex('#93164a'), hex('#fff3f8'), hex('#8f1a43')];
  var ROSEA = hex('#8d3355'), ROSEB = hex('#e59bb2');
  var GRN = hex('#2b4a33'), GRN2 = hex('#3f6b45');

  function buildBouquet() {
    var HC = [0, 0.11, 0];
    for (var g = 0; g < 340; g++) {
      var ga = Math.random() * TAU, ge = Math.acos(rnd(-0.35, 1)), gr = 0.32 * rnd(0.70, 1.0);
      var gx = Math.sin(ge) * Math.cos(ga) * gr, gy = HC[1] + Math.cos(ge) * 0.40, gz = Math.sin(ge) * Math.sin(ga) * gr;
      addPt('petal', gx, gy, gz, shade(mix(GRN, GRN2, Math.random()), rnd(0.34, 0.62)), rnd(0.012, 0.020));
    }
    function place(theta, phi, rr) {
      var cx = Math.cos(theta) * Math.cos(phi) * rr, cz = Math.sin(theta) * Math.cos(phi) * rr;
      var cy = HC[1] + Math.sin(phi) * rr * 1.15;
      return { C: [cx, cy, cz], axis: norm3([cx * 1.25, (cy - HC[1]) * 0.7 + 0.28, cz * 1.25 + 0.72]) };
    }
    var L1 = place(1.57, 0.02, 0.35), L2 = place(3.95, 0.34, 0.32), L3 = place(5.45, -0.02, 0.34), L4 = place(2.35, 0.52, 0.26);
    lilyAt(L1.C, L1.axis, 0.44, LIL);
    lilyAt(L2.C, L2.axis, 0.40, LIL2);
    lilyAt(L3.C, L3.axis, 0.37, LIL);
    lilyAt(L4.C, L4.axis, 0.33, LIL2);
    var spots = [[0.55, -0.12, 0.38], [4.70, -0.08, 0.37]];
    for (var i = 0; i < spots.length; i++) {
      var sp = spots[i], p2 = place(sp[0], sp[1], sp[2]);
      roseAt(p2.C, p2.axis, 0.175 + (i % 3) * 0.010, ROSEA, ROSEB);
    }
    var buds = [[0.9, 1.45, 0.16], [3.1, 1.50, 0.15], [5.6, 1.35, 0.16]];
    for (var b = 0; b < buds.length; b++) {
      var pb = place(buds[b][0], buds[b][1], buds[b][2]);
      budAt(pb.C, pb.axis, 0.062, hex(b % 2 ? '#f7c2d4' : '#f0a6c0'));
    }
    var stems = [[1.57, 0.10, 0.30], [3.85, 0.32, 0.28], [5.55, 0.02, 0.29], [0.55, -0.12, 0.38], [2.65, 0.02, 0.37], [4.70, -0.08, 0.37]];
    for (var st = 0; st < stems.length; st++) {
      var ps = place(stems[st][0], stems[st][1], stems[st][2]);
      stickQ([ps.C[0], ps.C[1] - 0.01, ps.C[2]], [ps.C[0] * 0.12, -0.30, ps.C[2] * 0.12], 0.011, mix(GRN, GRN2, Math.random()));
    }
    var leaves = [[0.6, 0.05, 0.44], [3.4, 0.0, 0.43], [5.5, 0.05, 0.44], [1.8, 0.65, 0.36], [2.2, -0.30, 0.40], [4.3, 0.42, 0.38], [6.0, -0.20, 0.37]];
    for (var l = 0; l < leaves.length; l++) {
      var pl = place(leaves[l][0], leaves[l][1], leaves[l][2]);
      leafAt(pl.C, norm3([pl.C[0], pl.C[1] - HC[1] + 0.30, pl.C[2]]), 0.32, 0.17, l % 2 ? GRN : GRN2);
    }
    for (var k = 0; k < 300; k++) {
      var ang = Math.random() * TAU, rr2 = Math.sqrt(Math.random()) * 0.50;
      addPt('spark', Math.cos(ang) * rr2, HC[1] + rnd(-0.20, 0.48), Math.sin(ang) * rr2, [1, 1, 1], rnd(0.007, 0.016));
    }
  }

  function finalize(n, factor) {
    var b = G[n];
    if (!b || !b.t.length) return null;
    var count = b.t.length / 3;
    var idx = new Array(count);
    for (var i = 0; i < count; i++) idx[i] = i;
    idx.sort(function (p, q) { return b.d[p] - b.d[q]; });
    var use = Math.max(24, Math.round(count * factor));
    var T = new Float32Array(use * 3), S = new Float32Array(use * 3), Cc = new Float32Array(use * 3),
      Z = new Float32Array(use), D = new Float32Array(use);
    for (var j = 0; j < use; j++) {
      var k3 = idx[j] * 3;
      T[j * 3] = b.t[k3]; T[j * 3 + 1] = b.t[k3 + 1]; T[j * 3 + 2] = b.t[k3 + 2];
      S[j * 3] = b.s[k3]; S[j * 3 + 1] = b.s[k3 + 1]; S[j * 3 + 2] = b.s[k3 + 2];
      Cc[j * 3] = b.c[k3]; Cc[j * 3 + 1] = b.c[k3 + 1]; Cc[j * 3 + 2] = b.c[k3 + 2];
      Z[j] = b.z[idx[j]]; D[j] = b.d[idx[j]];
    }
    var vbo = {
      t: gl.createBuffer(), s: gl.createBuffer(), c: gl.createBuffer(), z: gl.createBuffer(), d: gl.createBuffer(),
      count: use
    };
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo.t); gl.bufferData(gl.ARRAY_BUFFER, T, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo.s); gl.bufferData(gl.ARRAY_BUFFER, S, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo.c); gl.bufferData(gl.ARRAY_BUFFER, Cc, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo.z); gl.bufferData(gl.ARRAY_BUFFER, Z, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo.d); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW);
    return vbo;
  }

  var PAPER = { pos: [], uv: [], col: [], n: 0 };

  function paperTex() {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, 128, 128);
    for (var i = 0; i < 128; i += 3) {
      x.fillStyle = 'rgba(110,35,65,' + (0.03 + Math.random() * 0.07).toFixed(3) + ')';
      x.fillRect(i, 0, 1 + Math.random() * 2, 128);
    }
    for (var j = 0; j < 1400; j++) {
      x.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.12).toFixed(3) + ')';
      x.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
    return c;
  }

  function pushQuad(a, b, c, d, uvs, cols) {
    QUADS.push({
      p: [a, b, c, d], uv: [uvs[0], uvs[1], uvs[2], uvs[3]], c: [cols[0], cols[1], cols[2], cols[3]],
      ctr: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2]
    });
    PAPER.n += 6;
  }

  function buildWrap() {
    var apexY = -0.54, rimY = 0.14, R = 0.345, seg = 26, rings = 8, pleats = 11;
    var pcol = hex('#c48a4e');
    function pt(t, a) {
      var fold = 0.5 + 0.5 * Math.cos(a * pleats);
      var rr = R * Math.pow(t, 0.82) * (1 + 0.085 * fold + 0.03 * Math.sin(a * 3));
      var y = apexY + (rimY - apexY) * t + Math.pow(t, 6) * 0.045 * fold;
      return [Math.cos(a) * rr, y, Math.sin(a) * rr];
    }
    function colAt(t, a) {
      var front = clamp(Math.cos(a - 0.85) * 0.5 + 0.5, 0, 1);
      var s = 0.60 + 0.78 * front * (0.45 + 0.65 * t);
      var fold = 0.5 + 0.5 * Math.cos(a * pleats);
      s *= 0.72 + 0.44 * fold;
      s *= 0.80 + 0.30 * t;
      return shade(pcol, s);
    }
    for (var r = 0; r < rings; r++) {
      var t0 = r / rings, t1 = (r + 1) / rings;
      for (var s = 0; s < seg; s++) {
        var a0 = s / seg * TAU, a1 = (s + 1) / seg * TAU;
        var p0 = pt(t0, a0), p1 = pt(t0, a1), p2 = pt(t1, a1), p3 = pt(t1, a0);
        pushQuad(p0, p1, p2, p3,
          [[s / seg, t0], [(s + 1) / seg, t0], [(s + 1) / seg, t1], [s / seg, t1]],
          [colAt(t0, a0), colAt(t0, a1), colAt(t1, a1), colAt(t1, a0)]);
      }
    }
    for (var fl = 0; fl < 3; fl++) {
      var fa = 0.45 + fl * 0.62;
      var f0 = pt(0.10, fa), f1 = pt(0.94, fa);
      stickQ([f0[0] * 0.995, f0[1], f0[2] * 0.995], [f1[0] * 0.995, f1[1], f1[2] * 0.995], 0.007, shade(pcol, 0.52));
    }
    var kc = [0, -0.28, 0.168];
    var RIB = hex('#8f2340');
    stickQ([kc[0] - 0.012, kc[1] + 0.01, kc[2]], [0.125, -0.46, 0.19], 0.030, RIB);
    stickQ([kc[0] + 0.012, kc[1] + 0.01, kc[2]], [-0.125, -0.46, 0.19], 0.030, shade(RIB, 0.9));
    stickQ([kc[0] - 0.09, kc[1] + 0.055, kc[2] - 0.01], [kc[0] - 0.008, kc[1] + 0.005, kc[2]], 0.030, shade(RIB, 1.12));
    stickQ([kc[0] + 0.09, kc[1] + 0.055, kc[2] - 0.01], [kc[0] + 0.008, kc[1] + 0.005, kc[2]], 0.030, shade(RIB, 1.12));
    crossQ(kc, 0.024, RIB);
    for (var i = 0; i < 300; i++) {
      var e = Math.acos(rnd(-1, 1)), a = Math.random() * TAU, rr = rnd(0, 0.062);
      addPt('dot', kc[0] + Math.sin(e) * Math.cos(a) * rr, kc[1] + Math.cos(e) * rr * 0.8, kc[2] + Math.sin(e) * Math.sin(a) * rr,
        shade(hex('#e8c39a'), rnd(0.85, 1.15)), rnd(0.010, 0.017));
    }
    for (var s2 = 0; s2 < 2; s2++) {
      var sgn = s2 ? 1 : -1;
      for (var j = 0; j < 180; j++) {
        var u = Math.random() * TAU, v = rnd(0.70, 1);
        var lx = sgn * (0.045 + Math.cos(u) * 0.075) * v;
        var ly = kc[1] + Math.sin(u) * 0.062 * v + 0.015;
        addPt('dot', kc[0] + lx, ly, kc[2] + 0.02 * Math.sin(u), shade(hex('#efb0c5'), rnd(0.9, 1.25)), rnd(0.009, 0.016));
      }
      for (var j2 = 0; j2 < 80; j2++) {
        var tt = Math.random();
        addPt('dot', kc[0] + sgn * (0.02 + tt * 0.085), kc[1] - tt * 0.22 + Math.sin(tt * 6) * 0.012, kc[2] + 0.035,
          shade(hex('#e5a2b9'), rnd(0.8, 1.1)), rnd(0.008, 0.014));
      }
    }
  }

  function petalTex() {
    var c = document.createElement('canvas'); c.width = 128; c.height = 256;
    var x = c.getContext('2d');
    x.clearRect(0, 0, 128, 256);
    var petal = new Path2D();
    petal.moveTo(64, 244);
    petal.bezierCurveTo(32, 232, 20, 176, 22, 118);
    petal.bezierCurveTo(24, 52, 44, 18, 64, 18);
    petal.bezierCurveTo(84, 18, 104, 52, 106, 118);
    petal.bezierCurveTo(108, 176, 96, 232, 64, 244);
    var g = x.createLinearGradient(0, 252, 0, 6);
    g.addColorStop(0, 'rgb(214,186,192)');
    g.addColorStop(0.30, 'rgb(250,236,240)');
    g.addColorStop(0.75, 'rgb(255,252,253)');
    g.addColorStop(1, 'rgb(255,255,255)');
    x.save();
    x.filter = 'blur(5px)';
    x.fillStyle = g; x.fill(petal);
    x.restore();
    x.save(); x.clip(petal);
    x.strokeStyle = 'rgba(126,32,68,.075)'; x.lineWidth = 1.6;
    for (var i = -3; i <= 3; i++) {
      x.beginPath(); x.moveTo(64, 250);
      x.quadraticCurveTo(64 + i * 7, 150, 64 + i * 10, 24);
      x.stroke();
    }
    x.strokeStyle = 'rgba(255,255,255,.42)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(64, 246); x.quadraticCurveTo(66, 150, 64, 22); x.stroke();
    var sh = x.createLinearGradient(0, 252, 0, 130);
    sh.addColorStop(0, 'rgba(96,18,48,.26)'); sh.addColorStop(1, 'rgba(96,18,48,0)');
    x.fillStyle = sh; x.fillRect(0, 120, 128, 136);
    x.restore();
    return c;
  }

  function buildQuadBuffers() {
    var n = QUADS.length;
    if (!n) return null;
    var pos = new Float32Array(n * 18), uv = new Float32Array(n * 12), col = new Float32Array(n * 18);
    var tri = [0, 1, 2, 0, 2, 3];
    for (var i = 0; i < n; i++) {
      var q = QUADS[i];
      for (var k = 0; k < 6; k++) {
        var vi = tri[k];
        pos[i * 18 + k * 3] = q.p[vi][0]; pos[i * 18 + k * 3 + 1] = q.p[vi][1]; pos[i * 18 + k * 3 + 2] = q.p[vi][2];
        uv[i * 12 + k * 2] = q.uv[vi][0]; uv[i * 12 + k * 2 + 1] = q.uv[vi][1];
        col[i * 18 + k * 3] = q.c[vi][0]; col[i * 18 + k * 3 + 1] = q.c[vi][1]; col[i * 18 + k * 3 + 2] = q.c[vi][2];
      }
    }
    var o = {
      pos: gl.createBuffer(), uv: gl.createBuffer(), col: gl.createBuffer(), idx: gl.createBuffer(),
      n: n, order: new Uint16Array(n * 6), depth: new Float32Array(n), qi: new Int32Array(n)
    };
    gl.bindBuffer(gl.ARRAY_BUFFER, o.pos); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, o.uv); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, o.col); gl.bufferData(gl.ARRAY_BUFFER, col, gl.STATIC_DRAW);
    return o;
  }

  var QB = null, camPos = [0, 0, 2];

  function sortQuads(m) {
    var n = QB.n;
    for (var i = 0; i < n; i++) {
      var c = QUADS[i].ctr;
      var wx = m[0] * c[0] + m[4] * c[1] + m[8] * c[2] + m[12];
      var wy = m[1] * c[0] + m[5] * c[1] + m[9] * c[2] + m[13];
      var wz = m[2] * c[0] + m[6] * c[1] + m[10] * c[2] + m[14];
      var dx = wx - camPos[0], dy = wy - camPos[1], dz = wz - camPos[2];
      QB.depth[i] = dx * dx + dy * dy + dz * dz;
      QB.qi[i] = i;
    }
    var arr = QB.qi;
    Array.prototype.sort.call(arr, function (a, b) { return QB.depth[b] - QB.depth[a]; });
    for (var j = 0; j < n; j++) {
      var base = arr[j] * 6;
      for (var k = 0; k < 6; k++) QB.order[j * 6 + k] = base + k;
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, QB.idx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, QB.order, gl.DYNAMIC_DRAW);
  }

  function drawQuads(m, bright) {
    var a = P_MESH.a;
    gl.bindBuffer(gl.ARRAY_BUFFER, QB.pos); gl.enableVertexAttribArray(a.a_pos); gl.vertexAttribPointer(a.a_pos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, QB.uv); gl.enableVertexAttribArray(a.a_uv); gl.vertexAttribPointer(a.a_uv, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, QB.col); gl.enableVertexAttribArray(a.a_col); gl.vertexAttribPointer(a.a_col, 3, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(P_MESH.u.u_model, false, m);
    gl.uniform1f(P_MESH.u.u_bright, bright);
    gl.bindTexture(gl.TEXTURE_2D, texPetal);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, QB.idx);
    gl.drawElements(gl.TRIANGLES, QB.n * 6, gl.UNSIGNED_SHORT, 0);
  }

  /* --------------------------- الفراشة --------------------------------- */
  function wingTex() {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 128, 128);
    g.addColorStop(0, '#3a1230'); g.addColorStop(0.45, '#8c2f6e'); g.addColorStop(1, '#d67ab0');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(4, 64);
    x.bezierCurveTo(20, 4, 104, 6, 122, 40);
    x.bezierCurveTo(128, 74, 92, 122, 40, 116);
    x.bezierCurveTo(18, 112, 2, 92, 4, 64);
    x.closePath(); x.fill();
    x.strokeStyle = 'rgba(20,6,16,.75)'; x.lineWidth = 4; x.stroke();
    x.fillStyle = 'rgba(255,255,255,.85)';
    [[70, 44, 7], [92, 62, 5], [54, 82, 4.5], [86, 88, 3.5]].forEach(function (p) {
      x.beginPath(); x.arc(p[0], p[1], p[2], 0, TAU); x.fill();
    });
    x.strokeStyle = 'rgba(30,8,24,.45)'; x.lineWidth = 2;
    [[40, 64, 110, 40], [44, 76, 104, 74], [46, 90, 92, 104]].forEach(function (l) {
      x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(l[2], l[3]); x.stroke();
    });
    return c;
  }

  var BF = { pos: new Float32Array(6 * 6 * 3), uv: new Float32Array(6 * 6 * 2), col: new Float32Array(6 * 6 * 3), buf: null };
  function butterfly(t) {
    var orb = t * 0.42 + Math.sin(t * 0.23) * 0.9;
    var rr = 0.62 + Math.sin(t * 0.31) * 0.10;
    var P = [Math.sin(t * 0.40) * 0.255, 0.30 + Math.sin(t * 0.83) * 0.13 + Math.sin(t * 2.1) * 0.02, 0.40 - Math.cos(t * 0.40) * 0.11];
    var fwd = [-Math.sin(orb) * 0.78, 0, Math.cos(orb) * 1.15];
    var fl = Math.hypot(fwd[0], fwd[2]) || 1; fwd = [fwd[0] / fl, 0, fwd[2] / fl];
    var side = [Math.cos(orb) * 1.15, 0, Math.sin(orb) * 0.78];
    var sl = Math.hypot(side[0], side[2]) || 1; side = [side[0] / sl, 0, side[2] / sl];
    var flap = Math.sin(t * 7.5) * 0.78 + 0.10;
    var w = 0.160, h = 0.114;
    var v = [], uv = [], col = [], ci = 0, ui = 0, cc = 0;
    function wing(sgn) {
      var cf = Math.cos(flap * sgn), sf = Math.sin(flap * sgn);
      function corner(a, b) {
        var sx = sgn * a * cf, sy = b, sz = a * sf * 0.55;
        return [P[0] + side[0] * sx + fwd[0] * sz, P[1] + sy, P[2] + side[2] * sx + fwd[2] * sz];
      }
      var p00 = corner(0, 0.02), p10 = corner(w, 0.055), p11 = corner(w, -h * 0.55), p01 = corner(0, -h * 0.2);
      var p20 = corner(0, -h * 0.2), p30 = corner(w * 0.66, -h * 1.02), p31 = corner(w * 0.2, -h * 1.08), p21 = corner(0, -h * 0.5);
      var sets = [[[p00, p10, p11, p01], [[0, 0], [1, 0], [1, 1], [0, 1]]],
        [[p20, p30, p31, p21], [[0, 0.1], [1, 0.35], [0.85, 1], [0, 0.85]]]];
      var tri = [0, 1, 2, 0, 2, 3];
      for (var si = 0; si < 2; si++) {
        var qd = sets[si][0], uvs = sets[si][1];
        var order = sgn > 0 ? [0, 1, 2, 3] : [0, 3, 2, 1];
        for (var i = 0; i < 6; i++) {
          var idx = order[tri[i]];
          var p = qd[idx];
          v.push(p[0], p[1], p[2]);
          uv.push(uvs[idx][0], uvs[idx][1]);
          col.push(1, 1, 1);
        }
      }
    }
    wing(1); wing(-1);
    var body = [P[0] + fwd[0] * 0.055, P[1] + 0.008, P[2] + fwd[2] * 0.055];
    var tail = [P[0] - fwd[0] * 0.075, P[1] - 0.012, P[2] - fwd[2] * 0.075];
    [[body, tail, 0.011], [body, [body[0] + fwd[0] * 0.02, body[1] + 0.016, body[2] + fwd[2] * 0.02], 0.014]].forEach(function (seg) {
      var a2 = seg[0], b2 = seg[1], wd = seg[2];
      var sx = side[0] * wd, sz = side[2] * wd;
      var pts = [[a2[0] - sx, a2[1], a2[2] - sz], [a2[0] + sx, a2[1], a2[2] + sz], [b2[0] + sx, b2[1], b2[2] + sz], [b2[0] - sx, b2[1], b2[2] - sz]];
      var tr = [0, 1, 2, 0, 2, 3];
      for (var q2 = 0; q2 < 6; q2++) {
        var pp = pts[tr[q2]];
        v.push(pp[0], pp[1], pp[2]);
        uv.push(0.02, 0.02);
        col.push(0.14, 0.06, 0.12);
      }
    });
    BF.pos.set(v); BF.uv.set(uv); BF.col.set(col);
  }

  /* ------------------------- ورق بيقع في الهوا ------------------------- */
  function buildFall() {
    var n = 54, pos = [], col = [], size = [], ph = [], spd = [];
    for (var i = 0; i < n; i++) {
      var a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 0.85;
      pos.push(Math.cos(a) * r, 0, Math.sin(a) * r);
      var c = mix(hex('#f7b9cf'), hex('#c2416b'), Math.random());
      col.push(c[0], c[1], c[2]);
      size.push(rnd(0.013, 0.032));
      ph.push(Math.random());
      spd.push(rnd(0.10, 0.22));
    }
    var o = {
      pos: gl.createBuffer(), col: gl.createBuffer(), size: gl.createBuffer(), ph: gl.createBuffer(), spd: gl.createBuffer(), n: n
    };
    function up(b, arr, k) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); }
    up(o.pos, pos, 3); up(o.col, col, 3); up(o.size, size, 1); up(o.ph, ph, 1); up(o.spd, spd, 1);
    return o;
  }

  /* ------------------------------ التشغيل ------------------------------- */
  var bufSets = [], fallSet = null, paperSet = null, texPaper = null, texWing = null, texPetal = null;
  var F = [0.34, 0.62, 1][TIER];
  var totalPts = 0;

  function makeBuffers() {
    F = [0.34, 0.62, 1][TIER];
    bufSets.forEach(function (o) { ['t', 's', 'c', 'z', 'd'].forEach(function (k) { gl.deleteBuffer(o.vbo[k]); }); });
    bufSets = [];
    totalPts = 0;
    ['petal', 'dot', 'spark', 'glow'].forEach(function (n) {
      var vbo = finalize(n, F);
      if (vbo) { bufSets.push({ name: n, vbo: vbo }); totalPts += vbo.count; }
    });
  }

  function meshBuffer(arr, n, isUv) {
    var b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
    return b;
  }

  function texFrom(canvas) {
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  }

  var camV = m4id(), proj = m4id(), vp = m4id(), model = m4id(), tmpX = m4id();

  function drawPoints(vbo, tile, uT, bright, timeMode) {
    var a = P_PT.a;
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo.t); gl.enableVertexAttribArray(a.a_target); gl.vertexAttribPointer(a.a_target, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo.s); gl.enableVertexAttribArray(a.a_start); gl.vertexAttribPointer(a.a_start, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo.c); gl.enableVertexAttribArray(a.a_col); gl.vertexAttribPointer(a.a_col, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo.z); gl.enableVertexAttribArray(a.a_size); gl.vertexAttribPointer(a.a_size, 1, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo.d); gl.enableVertexAttribArray(a.a_delay); gl.vertexAttribPointer(a.a_delay, 1, gl.FLOAT, false, 0, 0);
    gl.uniform4fv(P_PT.u.u_tile, tile);
    gl.uniform1f(P_PT.u.u_t, uT);
    gl.uniform1f(P_PT.u.u_bright, bright);
    gl.drawArrays(gl.POINTS, 0, vbo.count);
  }

  var pscale = 1, fovy = 40 * Math.PI / 180;

  function initGL() {
    P_PT = prog(VS_PT, FS_PT, ['a_target', 'a_start', 'a_col', 'a_size', 'a_delay'], ['u_vp', 'u_model', 'u_t', 'u_pscale', 'u_bright', 'u_tex', 'u_tile']);
    P_FALL = prog(VS_FALL, FS_PT, ['a_pos', 'a_col', 'a_size', 'a_ph', 'a_spd'], ['u_vp', 'u_time', 'u_pscale', 'u_bright', 'u_tex', 'u_tile']);
    P_MESH = prog(VS_MESH, FS_MESH, ['a_pos', 'a_uv', 'a_col'], ['u_vp', 'u_model', 'u_tex', 'u_bright']);

    texAtlas = texFrom(makeAtlas());
    texPaper = texFrom(paperTex());
    texWing = texFrom(wingTex());
    texPetal = texFrom(petalTex());

    seedAll(20261222);
    buildBouquet();
    buildWrap();
    makeBuffers();
    QB = buildQuadBuffers();
    fallSet = buildFall();
    paperSet = { pos: meshBuffer(PAPER.pos, PAPER.n), uv: meshBuffer(PAPER.uv, PAPER.n), col: meshBuffer(PAPER.col, PAPER.n), n: PAPER.n };

    // الفراشة
    BF.buf = { pos: gl.createBuffer(), uv: gl.createBuffer(), col: gl.createBuffer() };

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
  }

  function drawMesh(set, model4, tex, bright) {
    var a = P_MESH.a;
    gl.bindBuffer(gl.ARRAY_BUFFER, set.pos); gl.enableVertexAttribArray(a.a_pos); gl.vertexAttribPointer(a.a_pos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, set.uv); gl.enableVertexAttribArray(a.a_uv); gl.vertexAttribPointer(a.a_uv, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, set.col); gl.enableVertexAttribArray(a.a_col); gl.vertexAttribPointer(a.a_col, 3, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(P_MESH.u.u_model, false, model4);
    gl.uniform1f(P_MESH.u.u_bright, bright);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.drawArrays(gl.TRIANGLES, 0, set.n);
  }

  /* ----------------------------- الحلقة --------------------------------- */
  var startAt = 0, lastTs = 0, elapsed = 0, done = false, zoom = 0, zoomTarget = 0, raf = 0;
  var fpsAvg = 60, win = [], steps = 0, statEl = null;
  var ASSEMBLE = 3.0, AUTO_END = 12;
  var pausedAt = 0;

  if (QS.has('stats')) {
    statEl = document.createElement('div');
    statEl.className = 'stats';
    document.body.appendChild(statEl);
  }

  function finishNow() {
    if (done) return;
    done = true;
    if (statEl) statEl.textContent = statEl.textContent + '\nانتهى';
    Kit.finish();
  }

  function tick(ts) {
    raf = requestAnimationFrame(tick);
    if (!startAt) { startAt = ts; lastTs = ts; }
    // لما المسرح يطلع من الشاشة، بنوقف الحساب بدل ما نسخّن الموبايل
    if (window.__zanOff) { if (!pausedAt) pausedAt = ts; lastTs = ts; return; }
    if (pausedAt) { startAt += ts - pausedAt; pausedAt = 0; }
    var t = (ts - startAt) / 1000;
    elapsed = t;

    if (lastTs && ts > lastTs) {
      var f = 1000 / (ts - lastTs);
      win.push(f);
      if (win.length > 45) win.shift();
      if (win.length === 45) {
        var sum = 0; for (var i = 0; i < 45; i++) sum += win[i];
        fpsAvg = sum / 45;
      }
    }
    lastTs = ts;

    // نزول الجودة لو الجهاز تعبان
    if (win.length === 45 && t > 1.6 && steps < 2 && fpsAvg < 40) {
      steps++;
      TIER = Math.max(0, TIER - 1);
      DPRCAP = [1, 1.45, 2][TIER];
      win = [];
      resize();
      makeBuffers();
    }

    zoom += (zoomTarget - zoom) * 0.10;
    var asm = REDUCED ? 1 : clamp(t / ASSEMBLE, 0, 1);
    var ease = 1 - Math.pow(1 - asm, 3);
    var rot = t * 0.16 + (1 - ease) * 2.2;
    var cz = 2.06 - 0.06 * ease - zoom * 0.30 + Math.sin(t * 0.55) * 0.014;
    var cy = 0.22 + Math.sin(t * 0.8) * 0.010;

    pscale = VH / (2 * Math.tan(fovy / 2));
    m4persp(proj, fovy, VW / VH, 0.1, 20);
    m4look(camV, 0, cy, cz, 0, 0.20, 0);
    m4mul(vp, proj, camV);
    m4rotY(model, rot);
    m4rotX(tmpX, 0.30);
    m4mul(model, model, tmpX);
    m4scale(tmpX, 0.70);
    m4mul(model, model, tmpX);

    gl.viewport(0, 0, VW, VH);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.useProgram(P_MESH.p);
    gl.uniformMatrix4fv(P_MESH.u.u_vp, false, vp);
    gl.uniform1i(P_MESH.u.u_tex, 0);
    gl.activeTexture(gl.TEXTURE0);
    drawMesh(paperSet, model, texPaper, 1.0);

    // الورد (مثلثات مرتبة من الأبعد للأقرب)
    if (QB && QB.n) {
      camPos[0] = 0; camPos[1] = cy; camPos[2] = cz;
      var qa = clamp((asm - 0.55) / 0.45, 0, 1);
      if (qa > 0.001) {
        gl.depthMask(false);
        sortQuads(model);
        drawQuads(model, qa);
        gl.depthMask(true);
      }
    }

    // النقط
    gl.useProgram(P_PT.p);
    gl.uniformMatrix4fv(P_PT.u.u_vp, false, vp);
    gl.uniformMatrix4fv(P_PT.u.u_model, false, model);
    gl.uniform1f(P_PT.u.u_pscale, pscale);
    gl.uniform1i(P_PT.u.u_tex, 0);
    gl.depthMask(false);
    gl.bindTexture(gl.TEXTURE_2D, texAtlas);
    for (var i = 0; i < bufSets.length; i++) {
      var s = bufSets[i];
      var pb = 1.0 - clamp((ease - 0.45) / 0.55, 0, 1);
      if (pb > 0.02) drawPoints(s.vbo, TILE[s.name], ease, pb);
    }

    // الورق اللي بيقع
    if (t > 0.9) {
      gl.useProgram(P_FALL.p);
      gl.uniformMatrix4fv(P_FALL.u.u_vp, false, vp);
      gl.uniform1f(P_FALL.u.u_time, t - 0.9);
      gl.uniform1f(P_FALL.u.u_pscale, pscale);
      gl.uniform1f(P_FALL.u.u_bright, clamp((t - 0.9) / 1.2, 0, 1) * 0.95);
      gl.uniform1i(P_FALL.u.u_tex, 0);
      gl.uniform4fv(P_FALL.u.u_tile, TILE.petal);
      gl.disable(gl.DEPTH_TEST);
      var a = P_FALL.a;
      gl.bindBuffer(gl.ARRAY_BUFFER, fallSet.pos); gl.enableVertexAttribArray(a.a_pos); gl.vertexAttribPointer(a.a_pos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, fallSet.col); gl.enableVertexAttribArray(a.a_col); gl.vertexAttribPointer(a.a_col, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, fallSet.size); gl.enableVertexAttribArray(a.a_size); gl.vertexAttribPointer(a.a_size, 1, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, fallSet.ph); gl.enableVertexAttribArray(a.a_ph); gl.vertexAttribPointer(a.a_ph, 1, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, fallSet.spd); gl.enableVertexAttribArray(a.a_spd); gl.vertexAttribPointer(a.a_spd, 1, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, fallSet.n);
    }

    // الفراشة
    if (t > 2.0) {
      butterfly(t);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.useProgram(P_MESH.p);
      gl.uniformMatrix4fv(P_MESH.u.u_model, false, m4id());
      gl.uniform1f(P_MESH.u.u_bright, clamp((t - 2.0) / 1.0, 0, 1));
      gl.bindBuffer(gl.ARRAY_BUFFER, BF.buf.pos); gl.bufferData(gl.ARRAY_BUFFER, BF.pos, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, BF.buf.uv); gl.bufferData(gl.ARRAY_BUFFER, BF.uv, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, BF.buf.col); gl.bufferData(gl.ARRAY_BUFFER, BF.col, gl.DYNAMIC_DRAW);
      drawMesh({ pos: BF.buf.pos, uv: BF.buf.uv, col: BF.buf.col, n: 36 }, m4id(), texWing, clamp((t - 2.0) / 1.0, 0, 1));
    }

    Kit.progress(REDUCED ? 1 : clamp(t / AUTO_END, 0, 1));
    if (!done && t > AUTO_END) finishNow();
    if (done && zoomTarget === 0) { /* بعد الإنهاء الكانفس بيكمل شوية */ }

    if (statEl) {
      statEl.textContent = 'fps ' + fpsAvg.toFixed(0) + '\ntier ' + TIER + '\npts ' + totalPts + '\ndpr ' + dpr.toFixed(2);
    }
    window.__perf = { fps: Math.round(fpsAvg), tier: TIER, points: totalPts, dpr: dpr, canvas: VW + 'x' + VH };
  }

  function startAnim() {
    if (!gl) { Kit.finish(); return; }
    resize();
    initGL();
    if (REDUCED) { zoomTarget = 0; }
    raf = requestAnimationFrame(tick);
  }

  Kit.onOpen(function () { startAnim(); });
  Kit.onSkip(function () { zoomTarget = 0.8; finishNow(); });
  Kit.onReset(function () {
    done = false; startAt = 0; zoom = 0; zoomTarget = 0; win = []; steps = 0;
    if (hintText) hintText.textContent = C.hintBuild;
    if (!gl) { Kit.finish(); return; }
    if (!raf) raf = requestAnimationFrame(tick);
  });
  Kit.demo(function () { startAt = performance.now() - ASSEMBLE * 1000 - 2200; });

  var stageTap = function () {
    if (!gl) return;
    if (done) return;
    if (hintText) hintText.textContent = C.hintTap;
    zoomTarget = 0.75;
    setTimeout(finishNow, 950);
  };
  stage.addEventListener('click', stageTap);
  stage.addEventListener('pointerdown', function () { /* اللمس بيبدأ */ });

  window.addEventListener('resize', function () { if (gl) { resize(); } });
  window.addEventListener('orientationchange', function () { setTimeout(function () { if (gl) resize(); }, 250); });
})();
