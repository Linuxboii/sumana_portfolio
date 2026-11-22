/* Fun mode — scrollytelling space mission. Every visual is drawn procedurally
   on a canvas; nothing here is taken from any film. */
(function () {
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas, ctx, buf, bctx, w = 0, h = 0, dpr = 1;
  var raf = 0, running = false, inited = false, t0 = performance.now();
  var anchors = [], chapters = [], dots = [], pending = [];
  var hud = {};
  var lastY = 0, ship = 0, earth = 0, curScene = 'dust';

  /* ---------- random but stable ---------- */
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  var STARS = [], STARS2 = [], DUST = [];
  for (var i = 0; i < 700; i++) STARS.push({ x: rnd(), y: rnd(), z: .2 + rnd() * .8, p: rnd() * 6.28 });
  for (i = 0; i < 260; i++) STARS2.push({ a: rnd() * 6.28, r: Math.sqrt(rnd()), z: .3 + rnd() * .7 });
  for (i = 0; i < 240; i++) DUST.push({ x: rnd(), y: rnd(), s: .3 + rnd(), v: .01 + rnd() * .04 });

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }

  function stars(c, t, alpha, drift, streak) {
    c.fillStyle = '#fff';
    for (var i = 0; i < STARS.length; i++) {
      var s = STARS[i];
      var x = s.x * w, y = ((s.y * h + (drift || 0) * s.z) % h + h) % h;
      var tw = reduce ? 1 : .65 + .35 * Math.sin(t * 1.3 + s.p);
      c.globalAlpha = alpha * s.z * tw;
      if (streak) { c.fillRect(x, y, s.z * 1.1, streak * s.z); }
      else { var r = s.z * 1.35; c.fillRect(x, y, r, r); }
    }
    c.globalAlpha = 1;
  }
  function radial(c, x, y, r, stops) {
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }
  function vgrad(c, stops, y0, y1) {
    var g = c.createLinearGradient(0, y0 || 0, 0, y1 || h);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }

  /* ---------- scenes: (ctx, t seconds, p local progress 0..1) ---------- */
  var SCENES = {
    /* Dust-blown farmland at golden hour */
    dust: function (c, t, p) {
      var hz = h * .64;
      c.fillStyle = vgrad(c, [[0, '#17110c'], [.45, '#4e3420'], [1, '#c99258']], 0, hz);
      c.fillRect(0, 0, w, hz);
      radial(c, w * .72, hz - h * .06, Math.max(w, h) * .55, [[0, 'rgba(255,205,140,.55)'], [.25, 'rgba(230,150,80,.18)'], [1, 'rgba(0,0,0,0)']]);
      c.fillStyle = vgrad(c, [[0, '#2a1c11'], [1, '#0d0906']], hz, h);
      c.fillRect(0, hz, w, h - hz);
      c.strokeStyle = 'rgba(120,84,46,.55)'; c.lineWidth = 1;
      for (var k = -40; k <= 40; k++) {
        c.beginPath(); c.moveTo(w * .5 + k * 2, hz); c.lineTo(w * .5 + k * w * .06, h); c.stroke();
      }
      c.strokeStyle = 'rgba(30,20,12,.9)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, hz); c.lineTo(w, hz); c.stroke();
      // distant house + silo silhouettes
      c.fillStyle = '#120c07';
      var bx = w * .2, by = hz;
      c.fillRect(bx, by - h * .045, w * .05, h * .045);
      c.beginPath(); c.moveTo(bx - w * .006, by - h * .045); c.lineTo(bx + w * .025, by - h * .075); c.lineTo(bx + w * .056, by - h * .045); c.fill();
      c.fillRect(bx + w * .07, by - h * .09, w * .014, h * .09);
      c.beginPath(); c.arc(bx + w * .077, by - h * .09, w * .007, Math.PI, 0); c.fill();
      // drifting dust
      for (var i = 0; i < DUST.length; i++) {
        var d = DUST[i];
        var x = ((d.x + (reduce ? 0 : t * d.v)) % 1) * w;
        var y = d.y * h * .95 + Math.sin(t * .6 + i) * 6;
        c.globalAlpha = .18 + .25 * d.s; c.fillStyle = '#e8c08a';
        c.fillRect(x, y, d.s * 2.2, d.s * 2.2);
      }
      c.globalAlpha = 1;
      c.fillStyle = 'rgba(200,150,90,' + (.10 + .08 * Math.sin(t * .4)) + ')'; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(3,4,8,' + (p * .55) + ')'; c.fillRect(0, 0, w, h);
    },

    /* Climbing through the atmosphere: the limb falls away */
    ascent: function (c, t, p) {
      c.fillStyle = vgrad(c, [[0, '#010207'], [1, '#0a1628']]); c.fillRect(0, 0, w, h);
      stars(c, t, .4 + p * .6, reduce ? 0 : -t * 40, reduce ? 0 : 6 + (1 - p) * 26);
      var R = Math.max(w, h) * 1.3, cy = h + R - h * (.34 - .3 * ease(p));
      var g = c.createRadialGradient(w / 2, cy, R * .96, w / 2, cy, R * 1.06);
      g.addColorStop(0, 'rgba(40,90,150,.0)'); g.addColorStop(.42, 'rgba(110,170,230,.85)');
      g.addColorStop(.55, 'rgba(160,205,245,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(w / 2, cy, R * 1.06, 0, 6.29); c.fill();
      c.fillStyle = '#06101d'; c.beginPath(); c.arc(w / 2, cy, R, 0, 6.29); c.fill();
    },

    /* A banded, ringed giant */
    orbit: function (c, t, p) {
      c.fillStyle = '#03040a'; c.fillRect(0, 0, w, h);
      stars(c, t, .9, -p * 60);
      var r = Math.min(w, h) * .25, cx = w * (.74 - .14 * p), cy = h * .52;
      c.save(); c.translate(cx, cy); c.rotate(-.38);
      function rings(front) {
        for (var k = 0; k < 9; k++) {
          var rr = r * (1.45 + k * .09);
          c.strokeStyle = 'rgba(' + (210 - k * 6) + ',' + (190 - k * 8) + ',' + (150 - k * 6) + ',' + (.18 + (k % 3) * .12) + ')';
          c.lineWidth = r * .055;
          c.beginPath(); c.ellipse(0, 0, rr, rr * .2, 0, front ? 0 : Math.PI, front ? Math.PI : 2 * Math.PI); c.stroke();
        }
      }
      rings(false);
      var g = c.createLinearGradient(0, -r, 0, r);
      var bands = ['#d9c39a', '#b8956a', '#e2d2ad', '#a7845c', '#cdb488', '#9c7b55', '#dcc8a1', '#b0905f'];
      for (var b = 0; b < bands.length; b++) g.addColorStop(b / (bands.length - 1), bands[b]);
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 6.29); c.fill();
      var sh = c.createRadialGradient(-r * .45, -r * .35, r * .1, 0, 0, r * 1.05);
      sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(.7, 'rgba(0,0,0,.35)'); sh.addColorStop(1, 'rgba(0,0,0,.85)');
      c.fillStyle = sh; c.beginPath(); c.arc(0, 0, r, 0, 6.29); c.fill();
      rings(true);
      c.restore();
      // a small craft tracing an orbit
      var a = reduce ? 1 : t * .35;
      var sx = cx + Math.cos(a) * r * 2.4, sy = cy + Math.sin(a) * r * .6;
      radial(c, sx, sy, 14, [[0, 'rgba(255,230,190,.9)'], [1, 'rgba(0,0,0,0)']]);
    },

    /* A spherical passage showing another sky */
    wormhole: function (c, t, p) {
      c.fillStyle = '#02030a'; c.fillRect(0, 0, w, h);
      stars(c, t, .8, p * 40);
      var cx = w / 2, cy = h / 2, R = Math.min(w, h) * (.16 + .16 * ease(p));
      radial(c, cx, cy, R * 3.2, [[0, 'rgba(150,180,255,.22)'], [.4, 'rgba(120,140,220,.08)'], [1, 'rgba(0,0,0,0)']]);
      for (var k = 0; k < 14; k++) {
        c.strokeStyle = 'rgba(200,215,255,' + (.22 - k * .014) + ')'; c.lineWidth = 1;
        var rr = R * (1.04 + k * .07), st = (reduce ? 0 : t * (.25 + k * .03)) + k;
        c.beginPath(); c.arc(cx, cy, rr, st, st + 2.2); c.stroke();
        c.beginPath(); c.arc(cx, cy, rr, st + 3.1, st + 4.6); c.stroke();
      }
      c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 6.29); c.clip();
      var g = c.createRadialGradient(cx - R * .3, cy - R * .3, R * .1, cx, cy, R);
      g.addColorStop(0, '#2b3a6b'); g.addColorStop(.6, '#0d1430'); g.addColorStop(1, '#03040c');
      c.fillStyle = g; c.fillRect(cx - R, cy - R, R * 2, R * 2);
      radial(c, cx + R * .2, cy - R * .1, R * .7, [[0, 'rgba(255,214,170,.35)'], [1, 'rgba(0,0,0,0)']]);
      c.fillStyle = '#fff';
      var rot = reduce ? 0 : t * .05;
      for (var i = 0; i < STARS2.length; i++) {
        var s = STARS2[i], rr2 = Math.pow(s.r, .6) * R;
        c.globalAlpha = s.z * (1 - s.r * .5);
        c.fillRect(cx + Math.cos(s.a + rot) * rr2, cy + Math.sin(s.a + rot) * rr2, 1.3 * s.z, 1.3 * s.z);
      }
      c.globalAlpha = 1; c.restore();
      c.strokeStyle = 'rgba(240,235,255,.75)'; c.lineWidth = 1.5;
      c.beginPath(); c.arc(cx, cy, R, 0, 6.29); c.stroke();
    },

    /* Shallow water to the horizon, and a wave that is not a mountain */
    water: function (c, t, p) {
      var hz = h * .56;
      c.fillStyle = vgrad(c, [[0, '#5d6b73'], [1, '#b7c1c3']], 0, hz); c.fillRect(0, 0, w, hz);
      c.fillStyle = vgrad(c, [[0, '#7f8f93'], [1, '#26343a']], hz, h); c.fillRect(0, hz, w, h - hz);
      var H = h * (.06 + .5 * ease(clamp(p * 1.15, 0, 1))), cxw = w * .55, sp = w * .42;
      c.beginPath(); c.moveTo(0, hz);
      for (var x = 0; x <= w; x += 8) {
        var n = (x - cxw) / sp, y = hz - H * Math.exp(-n * n * 2.2) * (1 + .03 * Math.sin(x * .03 + t));
        c.lineTo(x, y);
      }
      c.lineTo(w, hz); c.closePath();
      c.fillStyle = vgrad(c, [[0, '#56656b'], [1, '#2f3c42']], hz - H, hz); c.fill();
      c.strokeStyle = 'rgba(235,240,240,.45)'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = 'rgba(220,230,232,.12)'; c.lineWidth = 1;
      for (var k = 0; k < 26; k++) {
        var yy = hz + Math.pow(k / 26, 1.7) * (h - hz) + (reduce ? 0 : Math.sin(t + k) * 1.5);
        c.beginPath(); c.moveTo(0, yy); c.lineTo(w, yy); c.stroke();
      }
      radial(c, w * .5, hz, w * .7, [[0, 'rgba(230,236,238,.18)'], [1, 'rgba(0,0,0,0)']]);
    },

    /* A black hole: lensed disk, photon ring, quiet menace */
    blackhole: function (c, t, p) {
      c.fillStyle = '#010104'; c.fillRect(0, 0, w, h);
      stars(c, t, .55, 0);
      var cx = w / 2, cy = h * .5, R = Math.min(w, h) * (.1 + .05 * ease(p));
      radial(c, cx, cy, R * 5.5, [[0, 'rgba(255,190,120,.22)'], [.35, 'rgba(255,140,60,.07)'], [1, 'rgba(0,0,0,0)']]);
      function disk() {
        c.save(); c.translate(cx, cy); c.scale(1, .16);
        var g = c.createRadialGradient(0, 0, R * 1.3, 0, 0, R * 4);
        g.addColorStop(0, 'rgba(255,248,230,1)'); g.addColorStop(.18, 'rgba(255,214,150,.95)');
        g.addColorStop(.5, 'rgba(240,140,60,.55)'); g.addColorStop(1, 'rgba(120,40,10,0)');
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * 4, 0, 6.29); c.arc(0, 0, R * 1.3, 0, 6.29, true); c.fill();
        c.restore();
      }
      disk();
      // lensed image of the far side of the disk, arching over and under
      var lg = c.createLinearGradient(cx - R * 1.6, 0, cx + R * 1.6, 0);
      lg.addColorStop(0, 'rgba(255,246,226,.95)'); lg.addColorStop(1, 'rgba(255,170,90,.6)');
      c.save(); c.shadowColor = 'rgba(255,200,130,.9)'; c.shadowBlur = R * .6;
      c.strokeStyle = lg; c.lineWidth = R * .16;
      c.beginPath(); c.ellipse(cx, cy, R * 1.16, R * 1.12, 0, 0, 6.29); c.stroke();
      c.globalAlpha = .35; c.lineWidth = R * .08;
      c.beginPath(); c.ellipse(cx, cy, R * 1.34, R * 1.28, 0, 0, 6.29); c.stroke(); c.restore();
      c.fillStyle = '#000'; c.beginPath(); c.arc(cx, cy, R, 0, 6.29); c.fill();
      c.strokeStyle = 'rgba(255,240,215,.9)'; c.lineWidth = 1.2;
      c.beginPath(); c.arc(cx, cy, R * 1.04, 0, 6.29); c.stroke();
      c.save(); c.beginPath(); c.rect(0, cy, w, h); c.clip(); disk(); c.restore();
      // orbiting sparks in the disk
      for (var i = 0; i < 90; i++) {
        var a = i * 2.39 + (reduce ? 0 : t * (.4 + (i % 7) * .05)), rr = R * (1.5 + (i % 11) * .22);
        var sx = cx + Math.cos(a) * rr, sy = cy + Math.sin(a) * rr * .16;
        if (Math.sin(a) < 0 && Math.abs(sx - cx) < R * 1.05) continue;
        c.fillStyle = 'rgba(255,236,200,' + (.35 + .4 * (Math.cos(a) * -.5 + .5)) + ')';
        c.fillRect(sx, sy, 1.6, 1.2);
      }
    },

    /* A lattice of corridors, lit warm, falling forever forward */
    tesseract: function (c, t, p) {
      c.fillStyle = '#0b0805'; c.fillRect(0, 0, w, h);
      radial(c, w / 2, h / 2, Math.max(w, h) * .7, [[0, 'rgba(255,190,110,.20)'], [1, 'rgba(0,0,0,0)']]);
      var cx = w / 2, cy = h / 2, N = 16, off = (reduce ? 0 : t * .12) + p * 2.5;
      for (var i = 0; i < N; i++) {
        var d = ((i + off) % N) / N, z = .08 + d * 1.6, sw = (w * .55) / z * .35, sh = (h * .55) / z * .35;
        var a = clamp(.08 + (1 - d) * .6, 0, .7) * clamp(d * 5, 0, 1);
        c.strokeStyle = 'rgba(255,200,130,' + a + ')'; c.lineWidth = 1;
        c.strokeRect(cx - sw, cy - sh, sw * 2, sh * 2);
        c.strokeStyle = 'rgba(255,200,130,' + a * .45 + ')';
        for (var g = 1; g < 4; g++) {
          c.beginPath(); c.moveTo(cx - sw + sw * 2 * g / 4, cy - sh); c.lineTo(cx - sw + sw * 2 * g / 4, cy + sh); c.stroke();
        }
        for (g = 1; g < 3; g++) {
          c.beginPath(); c.moveTo(cx - sw, cy - sh + sh * 2 * g / 3); c.lineTo(cx + sw, cy - sh + sh * 2 * g / 3); c.stroke();
        }
      }
      c.strokeStyle = 'rgba(255,200,130,.14)';
      var corners = [[0, 0], [w, 0], [0, h], [w, h], [w / 2, 0], [w / 2, h], [0, h / 2], [w, h / 2]];
      for (var k = 0; k < corners.length; k++) { c.beginPath(); c.moveTo(corners[k][0], corners[k][1]); c.lineTo(cx, cy); c.stroke(); }
      for (k = 0; k < 40; k++) {
        var x = (k / 40) * w, fl = reduce ? .5 : .5 + .5 * Math.sin(t * 2 + k * 1.7);
        c.strokeStyle = 'rgba(255,225,180,' + (.05 + .1 * fl) + ')';
        c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke();
      }
    },

    /* Calling home: a pale dot, a dawn and a signal */
    home: function (c, t, p) {
      c.fillStyle = vgrad(c, [[0, '#010309'], [.75, '#0b1726'], [1, '#2a1b12']]); c.fillRect(0, 0, w, h);
      stars(c, t, .8, 0);
      var px = w * .5, py = h * .32;
      radial(c, px, py, 40, [[0, 'rgba(170,210,255,.9)'], [.1, 'rgba(140,190,250,.5)'], [1, 'rgba(0,0,0,0)']]);
      var cx = w / 2, cy = h * 1.02;
      for (var k = 0; k < 6; k++) {
        var r = ((reduce ? k * 140 : t * 70 + k * 140) % 840), a = (1 - r / 840) * .45;
        c.strokeStyle = 'rgba(242,180,107,' + a + ')'; c.lineWidth = 1.2;
        c.beginPath(); c.arc(cx, cy, r, Math.PI, 2 * Math.PI); c.stroke();
      }
      c.fillStyle = 'rgba(3,4,8,' + (.15 + p * .2) + ')'; c.fillRect(0, 0, w, h);
    }
  };

  /* ---------- plumbing ---------- */
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth; h = window.innerHeight;
    [canvas, buf].forEach(function (cv) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(sec) {
    sec = Math.floor(sec);
    var d = Math.floor(sec / 86400), hh = Math.floor(sec % 86400 / 3600), mm = Math.floor(sec % 3600 / 60), ss = sec % 60;
    return (d ? d + 'd ' : '') + pad(hh) + ':' + pad(mm) + ':' + pad(ss);
  }
  var DILATION = { water: 60, blackhole: 18, wormhole: 4, orbit: 1.4, ascent: 1.1, tesseract: 2, dust: 1, home: 1 };

  function frame(now) {
    if (!running) return;
    var t = (now - t0) / 1000;
    var mid = h * .5, act = 0;
    for (var i = 0; i < anchors.length; i++) { if (anchors[i].getBoundingClientRect().top <= mid) act = i; }
    var el = anchors[act], r = el.getBoundingClientRect();
    var p = clamp((mid - r.top) / Math.max(r.height, 1), 0, 1);
    var scene = el.getAttribute('data-scene');
    var fade = clamp((mid - r.top) / (h * .45), 0, 1);
    var prev = act > 0 ? anchors[act - 1].getAttribute('data-scene') : scene;

    if (prev !== scene && fade < 1) {
      SCENES[prev](ctx, t, 1);
      bctx.clearRect(0, 0, w, h); SCENES[scene](bctx, t, p);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = ease(fade);
      ctx.drawImage(buf, 0, 0); ctx.restore();
    } else {
      SCENES[scene](ctx, t, p);
    }

    // HUD
    var y = window.scrollY, dy = Math.abs(y - lastY); lastY = y;
    ship += dy * 4; earth += dy * 4 * (DILATION[scene] || 1);
    if (!reduce) { ship += 1 / 60; earth += (DILATION[scene] || 1) / 60; }
    var chap = el.classList.contains('chapter') ? el : el.closest('.chapter');
    hud.chapter.textContent = chap.getAttribute('data-label');
    hud.year.textContent = el.getAttribute('data-year') || chap.getAttribute('data-year');
    hud.ship.textContent = fmt(ship);
    hud.earth.textContent = fmt(earth);
    var max = document.documentElement.scrollHeight - h;
    hud.progress.style.width = (max > 0 ? clamp(y / max, 0, 1) * 100 : 0) + '%';
    var ci = chapters.indexOf(chap);
    for (i = 0; i < dots.length; i++) dots[i].classList.toggle('on', i === ci);
    if (scene !== curScene) { curScene = scene; }
    // reveal story cards as they rise into view
    for (i = pending.length - 1; i >= 0; i--) {
      var sr = pending[i].getBoundingClientRect();
      if (sr.top < h * .86 && sr.bottom > 0) { pending[i].classList.add('in'); pending.splice(i, 1); }
    }

    raf = requestAnimationFrame(frame);
  }

  function init() {
    var root = document.querySelector('[data-fun]');
    canvas = root.querySelector('.fun-sky'); ctx = canvas.getContext('2d');
    buf = document.createElement('canvas'); bctx = buf.getContext('2d');
    anchors = Array.prototype.slice.call(root.querySelectorAll('[data-scene]'));
    chapters = Array.prototype.slice.call(root.querySelectorAll('.chapter'));
    dots = Array.prototype.slice.call(root.querySelectorAll('.fun-dots a'));
    hud = {
      chapter: root.querySelector('[data-hud-chapter]'), year: root.querySelector('[data-hud-year]'),
      ship: root.querySelector('[data-hud-ship]'), earth: root.querySelector('[data-hud-earth]'),
      progress: root.querySelector('[data-hud-progress]')
    };
    pending = Array.prototype.slice.call(root.querySelectorAll('.step'));
    if (reduce) { pending.forEach(function (s) { s.classList.add('in'); }); pending = []; }
    inited = true;
  }

  function onResize() { if (running) resize(); }

  window.FunMode = {
    start: function () {
      if (!inited) init();
      if (running) return;
      running = true; lastY = window.scrollY;
      resize();
      window.addEventListener('resize', onResize);
      var target = /^#ch-[\w-]+$/.test(location.hash) && document.querySelector(location.hash);
      if (target) {
        var steps = target.querySelectorAll('.step');
        for (var i = 0; i < Math.min(steps.length, 2); i++) steps[i].classList.add('in');
        var go = function () {
          window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: 'instant' });
          lastY = window.scrollY;
        };
        go();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
      }
      raf = requestAnimationFrame(frame);
    },
    stop: function () {
      running = false; cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    }
  };
})();
