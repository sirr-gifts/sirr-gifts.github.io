/* ==========================================================================
   سرّ | SIRR — أُوضَة
   بوكيه ورق بيتفتح على أوضة. كله كود، مفيش صور ولا فيديو ولا أي إذن.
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
    hintBuild: 'استني… البوكيه بيفتح',
    hintTap: 'دوسي عشان تخلصي',
    skip: 'مش قادرة تستني؟ دوسي هنا',
    kicker: 'هدية ٣٨ · المشهد',
    title: 'أُوضَة',
    lead: 'بوكيه ورق.\nافتحيه وشوفي هو بيودي فين.',
    cardK: 'الكتاب اللي على المكتب',
    letter: 'عملت أوضة صغيرة، عشان مفيش مكان في الدنيا وسع اللي أنا عايزه.\nفيها ضلمة ونور خفيف، وفيها حاجاتي كلها.\nالصور اللي فيها مش صور.\nوالرسالة اللي جواها، دي الحاجة الوحيدة الحقيقية.',
    sig: '— من اللي قعد يستنى',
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
  function m4id(out) { var m = out || new Float32Array(16); m.fill(0); m[0] = m[5] = m[10] = m[15] = 1; return m; }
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

  /* ------------------------------ النقط -------------------------------- */
  var G = {};
  function buf(n) { if (!G[n]) G[n] = { t: [], s: [], c: [], z: [], d: [] }; return G[n]; }
  function addPt(n, x, y, z, c, size) {
    var b = buf(n);
    b.t.push(x, y, z);
    b.s.push(x + rnd(-0.5, 0.5), y + rnd(-0.5, 0.5), z + rnd(-0.5, 0.5));
    b.c.push(c[0], c[1], c[2]);
    b.z.push(size);
    b.d.push(Math.random());
  }
  function seedAll(seed) { var s = seed; Math.random = function () { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
  function finalize(n, factor) {
    var b = G[n];
    if (!b || !b.t.length) return null;
    var count = b.t.length / 3, idx = new Array(count), i;
    for (i = 0; i < count; i++) idx[i] = i;
    var use = Math.max(8, Math.round(count * factor));
    var T = new Float32Array(use * 3), S = new Float32Array(use * 3), Cc = new Float32Array(use * 3),
      Z = new Float32Array(use), D = new Float32Array(use);
    for (var j = 0; j < use; j++) {
      var k3 = idx[j] * 3;
      T[j * 3] = b.t[k3]; T[j * 3 + 1] = b.t[k3 + 1]; T[j * 3 + 2] = b.t[k3 + 2];
      S[j * 3] = b.s[k3]; S[j * 3 + 1] = b.s[k3 + 1]; S[j * 3 + 2] = b.s[k3 + 2];
      Cc[j * 3] = b.c[k3]; Cc[j * 3 + 1] = b.c[k3 + 1]; Cc[j * 3 + 2] = b.c[k3 + 2];
      Z[j] = b.z[idx[j]]; D[j] = b.d[idx[j]];
    }
    var vbo = { t: gl.createBuffer(), s: gl.createBuffer(), c: gl.createBuffer(), z: gl.createBuffer(), d: gl.createBuffer(), count: use };
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo.t); gl.bufferData(gl.ARRAY_BUFFER, T, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo.s); gl.bufferData(gl.ARRAY_BUFFER, S, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo.c); gl.bufferData(gl.ARRAY_BUFFER, Cc, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo.z); gl.bufferData(gl.ARRAY_BUFFER, Z, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo.d); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW);
    return vbo;
  }

  /* ---------------------------- المستطيلات ----------------------------- */
  var QUADS = [];
  var MATS = {};
  function mat(name) { if (!MATS[name]) MATS[name] = { quads: [], tex: null, buf: null }; return MATS[name]; }
  var UV0 = [[0, 0], [1, 0], [1, 1], [0, 1]];
  function q(name, p0, p1, p2, p3, uv, col) {
    mat(name).quads.push({
      p: [p0, p1, p2, p3], uv: uv || UV0,
      c: [col, col, shade(col, 0.94), shade(col, 0.94)]
    });
  }
  function box(name, cx, cy, cz, sx, sy, sz, col) {
    var x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
    var top = shade(col, 1.10), front = shade(col, 1.02), side = shade(col, 0.86), back = shade(col, 0.66), bot = shade(col, 0.5);
    q(name, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], UV0, front);
    q(name, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], UV0, back);
    q(name, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], UV0, side);
    q(name, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], UV0, side);
    q(name, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], UV0, top);
    q(name, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], UV0, bot);
  }
  function flat(name, cx, cy, cz, sx, sz, col, rot) {
    var c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    function P(x, z) { return [cx + x * c - z * s, cy, cz + x * s + z * c]; }
    q(name, P(-sx / 2, -sz / 2), P(sx / 2, -sz / 2), P(sx / 2, sz / 2), P(-sx / 2, sz / 2), UV0, col);
  }
  function disc(name, cx, cy, cz, r, seg, col) {
    for (var i = 0; i < seg; i++) {
      var a0 = i / seg * TAU, a1 = (i + 1) / seg * TAU;
      q(name, [cx, cy, cz], [cx + Math.cos(a0) * r, cy, cz + Math.sin(a0) * r], [cx + Math.cos(a1) * r, cy, cz + Math.sin(a1) * r], [cx, cy, cz],
        [[0.5, 0.5], [0.5 + Math.cos(a0) * 0.5, 0.5 + Math.sin(a0) * 0.5], [0.5 + Math.cos(a1) * 0.5, 0.5 + Math.sin(a1) * 0.5], [0.5, 0.5]], col);
    }
  }

  /* ----------------------------- الخامات -------------------------------- */
  function noiseFill(x, w, h, n, col, a) {
    for (var i = 0; i < n; i++) {
      x.fillStyle = 'rgba(' + col + ',' + (Math.random() * a).toFixed(3) + ')';
      x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
  }
  function plankTex() {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var x = c.getContext('2d');
    x.fillStyle = '#7a5330'; x.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 4; i++) {
      var w = 64, bx = i * w;
      var g = x.createLinearGradient(bx, 0, bx + w, 0);
      g.addColorStop(0, 'rgba(255,225,180,.10)');
      g.addColorStop(0.5, 'rgba(120,70,30,.16)');
      g.addColorStop(1, 'rgba(40,20,8,.28)');
      x.fillStyle = g; x.fillRect(bx, 0, w, 256);
      x.fillStyle = 'rgba(30,15,6,.55)'; x.fillRect(bx + w - 2, 0, 2, 256);
      for (var k = 0; k < 9; k++) {
        x.strokeStyle = 'rgba(60,32,12,' + (0.05 + Math.random() * 0.10).toFixed(3) + ')';
        x.lineWidth = 0.8 + Math.random() * 1.6;
        x.beginPath();
        var xx = bx + 6 + Math.random() * (w - 12);
        x.moveTo(xx, 0);
        for (var yy = 0; yy <= 256; yy += 32) x.lineTo(xx + Math.sin(yy * 0.05 + k) * 3, yy);
        x.stroke();
      }
    }
    noiseFill(x, 256, 256, 2200, '255,220,170', 0.10);
    return c;
  }
  function deskTex() {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var x = c.getContext('2d');
    x.fillStyle = '#a9793f'; x.fillRect(0, 0, 256, 256);
    for (var k = 0; k < 26; k++) {
      x.strokeStyle = 'rgba(80,45,18,' + (0.04 + Math.random() * 0.10).toFixed(3) + ')';
      x.lineWidth = 1 + Math.random() * 2.4;
      x.beginPath(); var yy = Math.random() * 256; x.moveTo(0, yy);
      for (var xx = 0; xx <= 256; xx += 24) x.lineTo(xx, yy + Math.sin(xx * 0.04 + k) * 4);
      x.stroke();
    }
    noiseFill(x, 256, 256, 1600, '255,225,175', 0.10);
    return c;
  }
  function photoTex() {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#f6d9c4'); g.addColorStop(0.55, '#e3b79a'); g.addColorStop(1, '#8d6a58');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    x.fillStyle = 'rgba(120,80,60,.32)';
    x.beginPath(); x.arc(128, 116, 44, 0, TAU); x.fill();
    x.beginPath(); x.ellipse(128, 208, 72, 58, 0, 0, TAU); x.fill();
    x.fillStyle = 'rgba(255,255,255,.35)';
    x.beginPath(); x.arc(113, 100, 11, 0, TAU); x.fill();
    x.fillStyle = 'rgba(20,10,8,.74)';
    var bw = 92, bh = 38, bx = 256 - bw - 12, by = 256 - bh - 12;
    x.beginPath();
    if (x.roundRect) { x.roundRect(bx, by, bw, bh, 11); } else { x.rect(bx, by, bw, bh); }
    x.fill();
    x.fillStyle = '#ffe9b8';
    x.font = '700 24px Cairo, system-ui, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('ديمو', bx + bw / 2, by + bh / 2 + 2);
    return c;
  }
  function creamTex() {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d');
    x.fillStyle = '#f7eddc'; x.fillRect(0, 0, 128, 128);
    noiseFill(x, 128, 128, 900, '160,120,80', 0.10);
    return c;
  }
  function coverTex() {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 128, 128);
    g.addColorStop(0, '#6b4a86'); g.addColorStop(1, '#452b5c');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    x.strokeStyle = 'rgba(233,196,106,.75)'; x.lineWidth = 3;
    x.strokeRect(10, 10, 108, 108);
    noiseFill(x, 128, 128, 500, '255,255,255', 0.05);
    return c;
  }
  function rugTex() {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var x = c.getContext('2d');
    x.fillStyle = '#8d6047'; x.fillRect(0, 0, 256, 256);
    for (var r = 20; r < 130; r += 14) {
      x.strokeStyle = r % 28 === 20 ? 'rgba(78,46,28,.6)' : 'rgba(236,206,166,.42)';
      x.lineWidth = 7;
      x.beginPath(); x.arc(128, 128, r, 0, TAU); x.stroke();
    }
    noiseFill(x, 256, 256, 3000, '90,60,40', 0.12);
    return c;
  }
  function screenTex() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 160;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 256, 160);
    g.addColorStop(0, '#1b2a44'); g.addColorStop(1, '#0d1522');
    x.fillStyle = g; x.fillRect(0, 0, 256, 160);
    x.fillStyle = 'rgba(255,200,120,.20)'; x.fillRect(28, 40, 90, 62);
    x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(132, 46, 96, 8);
    x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(132, 64, 74, 8);
    x.fillStyle = 'rgba(255,255,255,.10)'; x.fillRect(132, 82, 86, 8);
    return c;
  }
  function letterTex() {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d');
    x.fillStyle = '#f7eddc'; x.fillRect(0, 0, 128, 128);
    noiseFill(x, 128, 128, 700, '160,120,80', 0.09);
    x.strokeStyle = 'rgba(58,38,30,.42)'; x.lineCap = 'round';
    var rows = [18, 30, 42, 54, 66, 78, 90, 102];
    for (var i = 0; i < rows.length; i++) {
      var y = rows[i], x0 = 96, x1 = 96 - (i === rows.length - 1 ? 34 : rnd(52, 74));
      x.lineWidth = rnd(1.2, 2.0);
      x.beginPath();
      for (var xx = x0; xx > x1; xx -= 4) { x.lineTo(xx, y + Math.sin(xx * 0.7) * 0.9); }
      x.stroke();
    }
    return c;
  }
  function bookTex() {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d');
    x.fillStyle = '#5d2f38'; x.fillRect(0, 0, 128, 128);
    x.strokeStyle = 'rgba(233,196,106,.6)'; x.lineWidth = 2.5;
    x.strokeRect(12, 12, 104, 104);
    noiseFill(x, 128, 128, 400, '255,255,255', 0.06);
    return c;
  }
  /* ------------------------------ الأوضة -------------------------------- */
  var FLOOR = -0.75, DESK = -0.30, WALLZ = -1.5;
  var ALBUM = { x: -0.06, y: DESK + 0.012, z: -0.70 };
  var BOOKP = { x: 0.42, y: DESK + 0.012, z: -0.52 };

  function buildRoom() {
    q('plank', [-1.4, FLOOR, WALLZ], [1.4, FLOOR, WALLZ], [1.4, 1.85, WALLZ], [-1.4, 1.85, WALLZ], [[0, 1], [2.6, 1], [2.6, 0], [0, 0]], [0.95, 0.92, 0.9]);
    q('plank', [1.4, FLOOR, WALLZ], [1.4, FLOOR, 0.9], [1.4, 1.85, 0.9], [1.4, 1.85, WALLZ], [[0, 1], [1.4, 1], [1.4, 0], [0, 0]], [0.55, 0.52, 0.5]);
    q('plank', [-1.4, FLOOR, 0.9], [-1.4, FLOOR, WALLZ], [-1.4, 1.85, WALLZ], [-1.4, 1.85, 0.9], [[0, 1], [1.4, 1], [1.4, 0], [0, 0]], [0.5, 0.47, 0.45]);
    q('desk', [-1.4, FLOOR, 0.9], [1.4, FLOOR, 0.9], [1.4, FLOOR, WALLZ], [-1.4, FLOOR, WALLZ], [[0, 0], [3, 0], [3, 3], [0, 3]], [0.42, 0.34, 0.28]);

    box('desk', 0, DESK - 0.035, -0.78, 1.72, 0.07, 0.66, hex('#a9793f'));
    box('desk', -0.78, DESK - 0.34, -0.78, 0.07, 0.62, 0.60, hex('#7d5525'));
    box('desk', 0.78, DESK - 0.34, -0.78, 0.07, 0.62, 0.60, hex('#7d5525'));

    disc('rug', 0, FLOOR + 0.004, -0.05, 0.72, 18, [0.92, 0.86, 0.8]);

    var prev = null;
    for (var i = 0; i <= 40; i++) {
      var u = i / 40, x = -1.24 + u * 2.48;
      var y = 0.44 - Math.sin(u * Math.PI) * 0.13;
      if (prev) q('cream', prev, [x, y, WALLZ + 0.02], [x, y + 0.004, WALLZ + 0.02], [prev[0], prev[1] + 0.004, WALLZ + 0.02], UV0, [0.25, 0.22, 0.18]);
      prev = [x, y, WALLZ + 0.02];
      if (i % 3 === 0) {
        addPt('glow', x, y - 0.015, WALLZ + 0.03, hex('#ffd79a'), rnd(0.028, 0.042));
        addPt('spark', x, y - 0.015, WALLZ + 0.03, [1, 1, 1], rnd(0.012, 0.02));
      }
    }

    box('desk', -0.44, DESK + 0.012, -0.70, 0.44, 0.024, 0.30, hex('#3b3a38'));
    box('desk', -0.44, DESK + 0.135, -0.855, 0.44, 0.26, 0.022, hex('#33322f'));
    q('screen', [-0.65, DESK + 0.02, -0.840], [-0.23, DESK + 0.02, -0.840], [-0.23, DESK + 0.255, -0.840], [-0.65, DESK + 0.255, -0.840], [[0, 1], [1, 1], [1, 0], [0, 0]], [1, 1, 1]);

    var bc = ['#6b3f3f', '#3f4f6b', '#5c4a2e'];
    for (var b = 0; b < 3; b++) {
      box('book', 0.56, DESK + 0.035 + b * 0.058, -0.98, 0.30, 0.052, 0.22, hex(bc[b]));
    }
    box('desk', 0.16, DESK + 0.14, -1.34, 0.24, 0.28, 0.03, hex('#4a2f1c'));
    q('photo', [0.05, DESK + 0.03, -1.325], [0.27, DESK + 0.03, -1.325], [0.27, DESK + 0.25, -1.325], [0.05, DESK + 0.25, -1.325], [[0, 1], [1, 1], [1, 0], [0, 0]], [1, 1, 1]);

    box('cream', -0.58, DESK + 0.035, -0.96, 0.10, 0.07, 0.10, hex('#e8d9c4'));
    box('cream', -0.58, DESK + 0.09, -0.96, 0.085, 0.05, 0.085, hex('#f3e2d0'));

    box('cream', -0.70, DESK + 0.05, -0.44, 0.05, 0.10, 0.05, hex('#efe6d2'));
    addPt('glow', -0.70, DESK + 0.13, -0.44, hex('#ffb35c'), 0.05);
    addPt('spark', -0.70, DESK + 0.125, -0.44, [1, 0.95, 0.8], 0.03);

    box('cream', 0.78, DESK + 0.05, -0.88, 0.17, 0.10, 0.17, hex('#efe2cf'));
    for (var p = 0; p < 22; p++) {
      addPt('dot', 0.78 + rnd(-0.055, 0.055), DESK + 0.11 + rnd(0, 0.03), -0.88 + rnd(-0.055, 0.055), hex('#f7e6b8'), rnd(0.012, 0.02));
    }

    for (var pl = 0; pl < 3; pl++) {
      flat('cream', -0.24 + pl * 0.15, DESK + 0.004, -0.455 + (pl % 2) * 0.05, 0.12, 0.15, [0.98, 0.95, 0.9], rnd(-0.5, 0.5));
      q('photo', [-0.283 + pl * 0.15, DESK + 0.006, -0.497 + (pl % 2) * 0.05], [-0.197 + pl * 0.15, DESK + 0.006, -0.497 + (pl % 2) * 0.05],
        [-0.197 + pl * 0.15, DESK + 0.006, -0.432 + (pl % 2) * 0.05], [-0.283 + pl * 0.15, DESK + 0.006, -0.432 + (pl % 2) * 0.05],
        [[0, 0], [1, 0], [1, 1], [0, 1]], [1, 1, 1]);
    }

    box('cream', 0.92, DESK + 0.09, -0.86, 0.10, 0.18, 0.10, hex('#d9cfc0'));
    var tcol = ['#b3244a', '#d2556e', '#e88fa2'];
    for (var t = 0; t < 5; t++) {
      var tx = 0.92 + rnd(-0.05, 0.05), tz = -0.86 + rnd(-0.05, 0.05), ty = DESK + 0.18 + rnd(0.10, 0.20);
      q('cream', [tx - 0.012, DESK + 0.18, tz], [tx + 0.012, DESK + 0.18, tz], [tx + 0.012, ty, tz], [tx - 0.012, ty, tz], UV0, hex('#4f7040'));
      for (var f = 0; f < 3; f++) {
        var fa = f / 3 * Math.PI, fc = Math.cos(fa) * 0.028, fs = Math.sin(fa) * 0.028;
        q('cream', [tx - fc, ty - 0.02, tz - fs], [tx + fc, ty - 0.02, tz + fs],
          [tx + fc * 0.55, ty + 0.05, tz + fs * 0.55], [tx - fc * 0.55, ty + 0.05, tz - fs * 0.55], UV0, hex(tcol[t % 3]));
      }
    }
  }

  function buildPaperBouquet() {
    var seg = 22, rings = 6, apexY = -0.34, rimY = 0.30, R = 0.20;
    var pcol = hex('#e6d8bf');
    function pt(t, a) {
      var fold = 0.5 + 0.5 * Math.cos(a * 9);
      var rr = R * Math.pow(t, 0.85) * (1 + 0.08 * fold);
      return [Math.cos(a) * rr, apexY + (rimY - apexY) * t + Math.pow(t, 5) * 0.03 * fold, Math.sin(a) * rr];
    }
    for (var r = 0; r < rings; r++) {
      var t0 = r / rings, t1 = (r + 1) / rings;
      for (var s = 0; s < seg; s++) {
        var a0 = s / seg * TAU, a1 = (s + 1) / seg * TAU;
        var sh = 0.42 + 0.75 * clamp(Math.cos(a0 - 0.7) * 0.5 + 0.5, 0, 1) * (0.5 + 0.6 * t1);
        q('paper', pt(t0, a0), pt(t0, a1), pt(t1, a1), pt(t1, a0),
          [[s / seg, 1 - t0], [(s + 1) / seg, 1 - t0], [(s + 1) / seg, 1 - t1], [s / seg, 1 - t1]], shade(pcol, sh));
      }
    }
    for (var k = 0; k < 2; k++) {
      var sg = k ? 1 : -1;
      for (var i = 0; i <= 6; i++) {
        var u = i / 6, x = sg * (0.02 + u * 0.055);
        q('paper', [x - 0.018, -0.12 - u * 0.02, 0.10], [x + 0.018, -0.12 - u * 0.02, 0.10], [x + 0.018, -0.16 - u * 0.03, 0.11], [x - 0.018, -0.16 - u * 0.03, 0.11], UV0, hex('#d98aa0'));
      }
    }
  }
  /* ----------------------------- التجهيز -------------------------------- */
  var TEX = {}, statics = [], pointSets = [], burstSet = null;
  var P_PT = null, P_MESH = null, texAtlas = null;
  var camV = m4id(), proj = m4id(), vp = m4id(), model = m4id(), mTmp = m4id();
  var pscale = 1, fovy = 42 * Math.PI / 180;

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

  function buildStatic() {
    Object.keys(MATS).forEach(function (name) {
      var m = MATS[name];
      if (!m.quads.length) return;
      var n = m.quads.length;
      var pos = new Float32Array(n * 18), uv = new Float32Array(n * 12), col = new Float32Array(n * 18);
      var idx = new Uint16Array(n * 6);
      var tri = [0, 1, 2, 0, 2, 3];
      for (var i = 0; i < n; i++) {
        var qd = m.quads[i];
        for (var k = 0; k < 6; k++) {
          var vi = tri[k];
          pos[i * 18 + k * 3] = qd.p[vi][0]; pos[i * 18 + k * 3 + 1] = qd.p[vi][1]; pos[i * 18 + k * 3 + 2] = qd.p[vi][2];
          uv[i * 12 + k * 2] = qd.uv[vi][0]; uv[i * 12 + k * 2 + 1] = qd.uv[vi][1];
          col[i * 18 + k * 3] = qd.c[vi][0]; col[i * 18 + k * 3 + 1] = qd.c[vi][1]; col[i * 18 + k * 3 + 2] = qd.c[vi][2];
          idx[i * 6 + k] = i * 6 + k;
        }
      }
      var o = {
        name: name, n: n, tex: TEX[name] || TEX.cream,
        pos: gl.createBuffer(), uv: gl.createBuffer(), col: gl.createBuffer(), idx: gl.createBuffer()
      };
      gl.bindBuffer(gl.ARRAY_BUFFER, o.pos); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, o.uv); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, o.col); gl.bufferData(gl.ARRAY_BUFFER, col, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      statics.push(o);
    });
  }

  var dynBuf = null;
  function buildDyn() {
    dynBuf = { pos: gl.createBuffer(), uv: gl.createBuffer(), col: gl.createBuffer(), idx: gl.createBuffer(), max: 220 };
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, dynBuf.idx);
    var idx = new Uint16Array(dynBuf.max * 6);
    for (var i = 0; i < dynBuf.max * 6; i++) idx[i] = i;
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  }
  function drawDyn(list, tex) {
    var n = list.length;
    if (!n) return;
    var pos = new Float32Array(n * 18), uv = new Float32Array(n * 12), col = new Float32Array(n * 18);
    var tri = [0, 1, 2, 0, 2, 3];
    for (var i = 0; i < n; i++) {
      var qd = list[i];
      for (var k = 0; k < 6; k++) {
        var vi = tri[k];
        pos[i * 18 + k * 3] = qd.p[vi][0]; pos[i * 18 + k * 3 + 1] = qd.p[vi][1]; pos[i * 18 + k * 3 + 2] = qd.p[vi][2];
        uv[i * 12 + k * 2] = qd.uv[vi][0]; uv[i * 12 + k * 2 + 1] = qd.uv[vi][1];
        col[i * 18 + k * 3] = qd.c[vi][0]; col[i * 18 + k * 3 + 1] = qd.c[vi][1]; col[i * 18 + k * 3 + 2] = qd.c[vi][2];
      }
    }
    var a = P_MESH.a;
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf.pos); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(a.a_pos); gl.vertexAttribPointer(a.a_pos, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf.uv); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(a.a_uv); gl.vertexAttribPointer(a.a_uv, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf.col); gl.bufferData(gl.ARRAY_BUFFER, col, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(a.a_col); gl.vertexAttribPointer(a.a_col, 3, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, dynBuf.idx);
    gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_SHORT, 0);
  }

  function drawStatics() {
    var a = P_MESH.a;
    for (var i = 0; i < statics.length; i++) {
      var o = statics[i];
      gl.bindBuffer(gl.ARRAY_BUFFER, o.pos); gl.enableVertexAttribArray(a.a_pos); gl.vertexAttribPointer(a.a_pos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, o.uv); gl.enableVertexAttribArray(a.a_uv); gl.vertexAttribPointer(a.a_uv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, o.col); gl.enableVertexAttribArray(a.a_col); gl.vertexAttribPointer(a.a_col, 3, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, o.tex);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.idx);
      gl.drawElements(gl.TRIANGLES, o.n * 6, gl.UNSIGNED_SHORT, 0);
    }
  }

  function drawPoints(vbo, tile, uT, bright) {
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

  /* ------------------------------ الكتاب -------------------------------- */
  function flap(hx, hz, ang, w, h, y, uv, col) {
    var c = Math.cos(ang), s = Math.sin(ang);
    function P(x, z) { return [hx + x * c, y + x * s, hz + z]; }
    return { p: [P(0, -h), P(w, -h), P(w, h), P(0, h)], uv: uv || UV0, c: [col, col, shade(col, 0.95), shade(col, 0.95)] };
  }
  var UVR = [[0, 1], [1, 1], [1, 0], [0, 0]];
  // كتاب مفتوح: الغلاف الأيسر بيلف حوالين الكعب من فوق اليمين لحد ما ينام على الشمال
  function bookSet(o, open, w, h) {
    var a = open * Math.PI * 0.965, y = o.y;
    var set = {
      covers: [flap(o.x, o.z, 0, w, h, y + 0.001, UVR, [1, 1, 1]), flap(o.x, o.z, a, w, h, y + 0.010, UVR, [1, 1, 1])],
      pages: [flap(o.x, o.z, 0, w * 0.93, h * 0.88, y + 0.005, UVR, [1, 1, 1]), flap(o.x, o.z, a, w * 0.93, h * 0.88, y + 0.014, UVR, [1, 1, 1])],
      photos: [flap(o.x + 0.018, o.z, 0, w * 0.6, h * 0.56, y + 0.016, UVR, [1, 1, 1]), flap(o.x + 0.018, o.z, a, w * 0.6, h * 0.56, y + 0.025, UVR, [1, 1, 1])]
    };
    return set;
  }

  /* ------------------------------ التشغيل ------------------------------- */
  var TIER0 = QS.get('tier') ? +QS.get('tier') : 2;
  var TIER = TIER0;
  var F = [0.34, 0.62, 1][TIER];
  var totalPts = 0;
  var startAt = 0, lastTs = 0, done = false, raf = 0;
  var fpsAvg = 60, win = [], steps = 0, statEl = null;
  var AUTO_END = 15.4;
  var flash = null;

  if (QS.has('stats')) { statEl = document.createElement('div'); statEl.className = 'stats'; document.body.appendChild(statEl); }

  function makePointSets() {
    pointSets.forEach(function (o) { ['t', 's', 'c', 'z', 'd'].forEach(function (k) { gl.deleteBuffer(o.vbo[k]); }); });
    pointSets = [];
    totalPts = 0;
    ['glow', 'spark', 'dot'].forEach(function (n) {
      var vbo = finalize(n, F);
      if (vbo) { pointSets.push({ name: n, vbo: vbo }); totalPts += vbo.count; }
    });
  }

  function initGL() {
    P_PT = prog(VS_PT, FS_PT, ['a_target', 'a_start', 'a_col', 'a_size', 'a_delay'], ['u_vp', 'u_model', 'u_t', 'u_pscale', 'u_bright', 'u_tex', 'u_tile']);
    P_MESH = prog(VS_MESH, FS_MESH, ['a_pos', 'a_uv', 'a_col'], ['u_vp', 'u_model', 'u_tex', 'u_bright']);
    texAtlas = texFrom(makeAtlas());

    TEX.plank = texFrom(plankTex());
    TEX.desk = texFrom(deskTex());
    TEX.photo = texFrom(photoTex());
    TEX.cream = texFrom(creamTex());
    TEX.cover = texFrom(coverTex());
    TEX.rug = texFrom(rugTex());
    TEX.screen = texFrom(screenTex());
    TEX.book = texFrom(bookTex());
    TEX.paper = texFrom(creamTex());
    TEX.letter = texFrom(letterTex());

    seedAll(20261222);
    buildRoom();
    buildPaperBouquet();
    buildStatic();
    window.__statics = statics;
    window.__mats = MATS;
    window.__dbg = { mats: Object.keys(MATS).map(function(n){return n+':'+MATS[n].quads.length;}).join(' '),
      statics: statics.map(function(o){return o.name+':'+o.n;}).join(' ') };
    buildDyn();
    makePointSets();

    // انفجار الورد
    var bb = buf('burst');
    for (var i = 0; i < 900; i++) {
      var a = Math.random() * TAU, e = Math.acos(rnd(-1, 1)), r = rnd(0.7, 2.3);
      bb.t.push(Math.sin(e) * Math.cos(a) * r, Math.cos(e) * r, Math.sin(e) * Math.sin(a) * r);
      bb.s.push(rnd(-0.03, 0.03), rnd(-0.03, 0.03), rnd(-0.03, 0.03));
      var c = mix(hex('#f3a0b8'), hex('#c2416b'), Math.random());
      bb.c.push(c[0], c[1], c[2]);
      bb.z.push(rnd(0.016, 0.038));
      bb.d.push(Math.random());
    }
    burstSet = finalize('burst', F);

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
  }

  var CAMOVR = QS.get('cam') ? QS.get('cam').split(',').map(Number) : null;
  function camAt(t, out) {
    if (CAMOVR && CAMOVR.length === 6) {
      out.eye = [CAMOVR[0], CAMOVR[1], CAMOVR[2]];
      out.tgt = [CAMOVR[3], CAMOVR[4], CAMOVR[5]];
      return;
    }
    function sm(x) { return x * x * (3 - 2 * x); }
    function lp(a, b, k) { return a + (b - a) * k; }
    var e1 = sm(clamp((t - 2.55) / 4.45, 0, 1));   // الأوضة كلها
    var e2 = sm(clamp((t - 7.0) / 1.7, 0, 1));     // ناحية الألبوم
    var e3 = sm(clamp((t - 10.4) / 1.7, 0, 1));    // ناحية الكتاب
    var wx = lp(0.11, -0.04, e1), wy = lp(0.44, 0.40, e1), wz = lp(2.52, 2.28, e1);
    var ex = lp(lp(wx, ALBUM.x - 0.005, e2), BOOKP.x, e3);
    var ey = lp(lp(wy, 0.34, e2), 0.26, e3);
    var ez = lp(lp(wz, 0.56, e2), 0.42, e3);
    var tx = lp(lp(0, ALBUM.x, e2), BOOKP.x, e3);
    var ty = lp(lp(-0.06, ALBUM.y, e2), BOOKP.y + 0.01, e3);
    var tz = lp(lp(-1.00, ALBUM.z + 0.01, e2), BOOKP.z, e3);
    out.eye = [ex, ey, ez];
    out.tgt = [tx, ty, tz];
  }

  var cam = { eye: [0, 0.1, 1], tgt: [0, 0, -1] };

  function drawStaticsExcept(skip) {
    var a = P_MESH.a;
    for (var i = 0; i < statics.length; i++) {
      var o = statics[i];
      if (o.name === skip) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, o.pos); gl.enableVertexAttribArray(a.a_pos); gl.vertexAttribPointer(a.a_pos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, o.uv); gl.enableVertexAttribArray(a.a_uv); gl.vertexAttribPointer(a.a_uv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, o.col); gl.enableVertexAttribArray(a.a_col); gl.vertexAttribPointer(a.a_col, 3, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, o.tex);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.idx);
      gl.drawElements(gl.TRIANGLES, o.n * 6, gl.UNSIGNED_SHORT, 0);
    }
  }
  function drawOnly(name) {
    var a = P_MESH.a;
    for (var i = 0; i < statics.length; i++) {
      var o = statics[i];
      if (o.name !== name) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, o.pos); gl.enableVertexAttribArray(a.a_pos); gl.vertexAttribPointer(a.a_pos, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, o.uv); gl.enableVertexAttribArray(a.a_uv); gl.vertexAttribPointer(a.a_uv, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, o.col); gl.enableVertexAttribArray(a.a_col); gl.vertexAttribPointer(a.a_col, 3, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, o.tex);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.idx);
      gl.drawElements(gl.TRIANGLES, o.n * 6, gl.UNSIGNED_SHORT, 0);
    }
  }

  function tick(ts) {
    raf = requestAnimationFrame(tick);
    if (!startAt) { startAt = ts; lastTs = ts; }
    var t = (ts - startAt) / 1000;

    if (lastTs && ts > lastTs) {
      win.push(1000 / (ts - lastTs));
      if (win.length > 45) win.shift();
      if (win.length === 45) { var sum = 0; for (var i = 0; i < 45; i++) sum += win[i]; fpsAvg = sum / 45; }
    }
    lastTs = ts;

    if (win.length === 45 && t > 3.5 && steps < 2 && fpsAvg < 40) {
      steps++; TIER = Math.max(0, TIER - 1);
      DPRCAP = [1, 1.45, 2][TIER];
      win = []; resize(); makePointSets();
    }

    pscale = VH / (2 * Math.tan(fovy / 2));
    m4persp(proj, fovy, VW / VH, 0.05, 20);
    gl.viewport(0, 0, VW, VH);
    gl.depthMask(true);
    gl.clearDepth(1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);

    var phaseRoom = t > 2.55;
    if (!phaseRoom) {
      m4look(camV, 0.01, 0.07, 1.42 - t * 0.05, 0, 0.0, 0);
    } else {
      camAt(t, cam);
      m4look(camV, cam.eye[0], cam.eye[1], cam.eye[2], cam.tgt[0], cam.tgt[1], cam.tgt[2]);
    }
    m4mul(vp, proj, camV);
    if (window.__wantDbg) window.__dbg2 = { t: +t.toFixed(2), room: phaseRoom, eye: (cam.eye||[]).slice(), tgt: (cam.tgt||[]).slice(), vp: Array.prototype.slice.call(vp), proj: Array.prototype.slice.call(proj), camV: Array.prototype.slice.call(camV) };

    gl.useProgram(P_MESH.p);
    gl.uniformMatrix4fv(P_MESH.u.u_vp, false, vp);
    gl.uniform1i(P_MESH.u.u_tex, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1f(P_MESH.u.u_bright, 1.0);

    if (!phaseRoom) {
      m4rotY(model, t * 0.6);
      gl.uniformMatrix4fv(P_MESH.u.u_model, false, model);
      if (!window.__nopaper) drawOnly('paper');
    } else {
      m4id(model);
      gl.uniformMatrix4fv(P_MESH.u.u_model, false, model);
      if (QS.get('only')) { drawOnly(QS.get('only')); }
      else if (QS.has('nodepth')) { gl.disable(gl.DEPTH_TEST); drawStaticsExcept('paper'); gl.enable(gl.DEPTH_TEST); }
      else { drawStaticsExcept('paper'); }

      // الألبوم
      var openA = clamp((t - 8.3) / 1.2, 0, 1);
      var A = bookSet(ALBUM, openA, 0.19, 0.14);
      drawDyn(A.covers, TEX.cover);
      drawDyn(A.pages, TEX.cream);
      if (openA > 0.04) drawDyn(A.photos, TEX.photo);
      // الكتاب
      var openB = clamp((t - 11.0) / 1.1, 0, 1);
      var B = bookSet(BOOKP, openB, 0.135, 0.098);
      drawDyn(B.covers, TEX.book);
      drawDyn(B.pages, TEX.letter);
    }

    // النقط
    gl.useProgram(P_PT.p);
    gl.uniformMatrix4fv(P_PT.u.u_vp, false, vp);
    gl.uniformMatrix4fv(P_PT.u.u_model, false, m4id());
    gl.uniform1f(P_PT.u.u_pscale, pscale);
    gl.uniform1i(P_PT.u.u_tex, 0);
    gl.depthMask(false);
    gl.bindTexture(gl.TEXTURE_2D, texAtlas);
    if (!phaseRoom) {
      for (var p = 0; p < pointSets.length; p++) {
        if (pointSets[p].name === 'glow') drawPoints(pointSets[p].vbo, TILE.glow, 0, 1.0);
      }
    } else {
      var pb = 1.0;
      for (var p2 = 0; p2 < pointSets.length; p2++) {
        var nm = pointSets[p2].name;
        drawPoints(pointSets[p2].vbo, TILE[nm], 1, nm === 'glow' ? 1.0 : 0.9);
      }
    }
    if (t > 1.95 && t < 3.2) {
      var bt = clamp((t - 1.95) / 1.25, 0, 1);
      gl.useProgram(P_PT.p);
      gl.uniformMatrix4fv(P_PT.u.u_vp, false, vp);
      gl.uniformMatrix4fv(P_PT.u.u_model, false, m4id());
      gl.uniform1f(P_PT.u.u_pscale, pscale);
      gl.uniform1i(P_PT.u.u_tex, 0);
      gl.uniform1f(P_PT.u.u_bright, 1 - bt * 0.85);
      gl.bindTexture(gl.TEXTURE_2D, texAtlas);
      if (burstSet) drawPoints(burstSet, TILE.petal, bt, 1 - bt * 0.7);
    }
    gl.depthMask(true);

    if (flash) {
      var fo = t < 1.95 ? 0 : (t < 2.55 ? (t - 1.95) / 0.6 : Math.max(0, 1 - (t - 2.55) / 0.6));
      flash.style.opacity = (fo * 0.92).toFixed(3);
    }

    Kit.progress(REDUCED ? 1 : clamp(t / AUTO_END, 0, 1));
    if (!done && t > AUTO_END) finishNow();

    if (statEl) statEl.textContent = 'fps ' + fpsAvg.toFixed(0) + '\ntier ' + TIER + '\npts ' + totalPts + '\ndpr ' + dpr.toFixed(2);
    window.__perf = { fps: Math.round(fpsAvg), tier: TIER, points: totalPts, dpr: dpr, canvas: VW + 'x' + VH };
  }

  function finishNow() {
    if (done) return;
    done = true;
    Kit.finish();
  }

  function makeFlash() {
    if (flash) return;
    flash = document.createElement('div');
    flash.className = 'flash';
    stage.appendChild(flash);
  }

  function startAnim() {
    makeFlash();
    if (QS.get('t0')) { startAt = performance.now() - (+QS.get('t0')); }
    if (!gl) { Kit.finish(); return; }
    resize();
    initGL();
    raf = requestAnimationFrame(tick);
  }

  Kit.onOpen(function () { startAnim(); });
  Kit.onSkip(function () { finishNow(); });
  Kit.onReset(function () {
    done = false; startAt = 0; win = []; steps = 0;
    if (hintText) hintText.textContent = C.hintBuild;
    if (!gl) { Kit.finish(); return; }
    if (!raf) raf = requestAnimationFrame(tick);
  });
  Kit.demo(function () { startAt = performance.now() - 9000; });

  var stageTap = function () { if (gl && !done) { setTimeout(finishNow, 420); } };
  stage.addEventListener('click', stageTap);

  window.addEventListener('resize', function () { if (gl) resize(); });
  window.addEventListener('orientationchange', function () { setTimeout(function () { if (gl) resize(); }, 250); });
})();
