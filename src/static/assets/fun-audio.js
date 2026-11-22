/* Fun mode radio — seven original stations composed procedurally and synthesized
   live with the Web Audio API. No samples, no recordings, nothing licensed. */
(function () {
  'use strict';
  var A = null; // audio graph, created on first user gesture
  var STATIONS = [
    { id: 'toy', name: 'Die-cast Pop', freq: '88.4', bpm: 118 },
    { id: 'neon', name: 'Neon Overdrive', freq: '91.7', bpm: 96 },
    { id: 'arena', name: 'Arena Rush', freq: '95.3', bpm: 150 },
    { id: 'festival', name: 'Festival FM', freq: '99.9', bpm: 124 },
    { id: 'myth', name: 'Cloud Temple', freq: '102.1', bpm: 84 },
    { id: 'samurai', name: 'Wind & Ink', freq: '104.6', bpm: 70 },
    { id: 'hyper', name: 'Apex Hyperdrive', freq: '107.2', bpm: 128 }
  ];
  var st = 0, playing = false, vol = .65, step = 0, nextT = 0, timer = 0;

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function rng(seed) { var s = seed % 2147483647; if (s <= 0) s += 2147483646; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }

  function build() {
    var C = new (window.AudioContext || window.webkitAudioContext)();
    var comp = C.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    var master = C.createGain(); master.gain.value = vol;
    var an = C.createAnalyser(); an.fftSize = 128; an.smoothingTimeConstant = .8;
    comp.connect(master); master.connect(an); an.connect(C.destination);
    var music = C.createGain(); music.gain.value = .9; music.connect(comp);
    // feedback delay + generated-impulse reverb for space
    var dly = C.createDelay(1); var fb = C.createGain(); fb.gain.value = .32; var dOut = C.createGain(); dOut.gain.value = .35;
    dly.connect(fb); fb.connect(dly); dly.connect(dOut); dOut.connect(comp);
    var rev = C.createConvolver(); var len = C.sampleRate * 2.4, ir = C.createBuffer(2, len, C.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = ir.getChannelData(ch); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    rev.buffer = ir; var rOut = C.createGain(); rOut.gain.value = .28; rev.connect(rOut); rOut.connect(comp);
    var nb = C.createBuffer(1, C.sampleRate, C.sampleRate), nd = nb.getChannelData(0);
    for (i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // engine voice
    var eo1 = C.createOscillator(), eo2 = C.createOscillator(); eo1.type = 'sawtooth'; eo2.type = 'square';
    var ef = C.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 300; ef.Q.value = 4;
    var eg = C.createGain(); eg.gain.value = 0;
    eo1.connect(ef); eo2.connect(ef); ef.connect(eg); eg.connect(comp); eo1.start(); eo2.start();
    A = { C: C, comp: comp, master: master, an: an, music: music, dly: dly, rev: rev, noise: nb, eo1: eo1, eo2: eo2, ef: ef, eg: eg };
  }

  /* ---------- instruments ---------- */
  function env(g, t, a, peak, dec, sus) {
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(sus || 0.0001, 0.0001), t + a + dec);
  }
  function out(node, send) { node.connect(A.music); if (send === 'd') node.connect(A.dly); if (send === 'r') node.connect(A.rev); if (send === 'dr') { node.connect(A.dly); node.connect(A.rev); } }
  function kick(t, v) {
    var o = A.C.createOscillator(), g = A.C.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
    env(g, t, .002, v || .9, .32); o.connect(g); out(g); o.start(t); o.stop(t + .4);
  }
  function noiseHit(t, type, f, q, v, dec, send) {
    var s = A.C.createBufferSource(); s.buffer = A.noise; var bf = A.C.createBiquadFilter(); bf.type = type; bf.frequency.value = f; bf.Q.value = q || 1;
    var g = A.C.createGain(); env(g, t, .001, v, dec); s.connect(bf); bf.connect(g); out(g, send); s.start(t, Math.random() * .5); s.stop(t + dec + .05);
  }
  function snare(t, v) { noiseHit(t, 'bandpass', 1900, .8, (v || .5), .18, 'r'); tone(t, 190, 'triangle', .25, .08); }
  function clap(t) { for (var k = 0; k < 3; k++) noiseHit(t + k * .012, 'bandpass', 1300, 1.2, .35, .09, 'r'); }
  function hat(t, open, v) { noiseHit(t, 'highpass', 8000, .7, v || .16, open ? .22 : .045); }
  function tone(t, f, type, v, dec, send, a) {
    var o = A.C.createOscillator(), g = A.C.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    env(g, t, a || .004, v, dec); o.connect(g); out(g, send); o.start(t); o.stop(t + (a || .004) + dec + .05); return o;
  }
  function synth(t, m, dur, type, v, cut, send, det) {
    var f = mtof(m), g = A.C.createGain(), lp = A.C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(cut * 2.2, t); lp.frequency.exponentialRampToValueAtTime(cut, t + dur);
    env(g, t, .006, v, dur); lp.connect(g); out(g, send);
    [0, det || 0].forEach(function (d, i) { if (i && !d) return; var o = A.C.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = d; o.connect(lp); o.start(t); o.stop(t + dur + .1); });
  }
  function pad(t, notes, dur, v, cut) {
    notes.forEach(function (m) {
      var g = A.C.createGain(), lp = A.C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut || 1400;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * .3); g.gain.linearRampToValueAtTime(0.0001, t + dur);
      [-8, 8].forEach(function (d) { var o = A.C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = d; o.connect(lp); o.start(t); o.stop(t + dur + .05); });
      lp.connect(g); out(g, 'r');
    });
  }
  function pluck(t, m, v, bend, send) { // zither-like pluck with a little pitch bend
    var o = A.C.createOscillator(), o2 = A.C.createOscillator(), g = A.C.createGain(), hp = A.C.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 220;
    o.type = 'triangle'; o2.type = 'sine'; var f = mtof(m);
    o.frequency.setValueAtTime(bend ? f * .94 : f, t); o.frequency.exponentialRampToValueAtTime(f, t + .06); o2.frequency.value = f * 2;
    env(g, t, .003, v, 1.1); o.connect(hp); o2.connect(hp); hp.connect(g); out(g, send || 'r'); o.start(t); o2.start(t); o.stop(t + 1.2); o2.stop(t + 1.2);
  }
  function flute(t, m, dur, v) { // breathy end-blown flute: sine with vibrato + filtered breath
    var o = A.C.createOscillator(), lfo = A.C.createOscillator(), lg = A.C.createGain(), g = A.C.createGain();
    o.type = 'sine'; o.frequency.value = mtof(m); lfo.frequency.value = 5.2; lg.gain.value = 6; lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .18); g.gain.setValueAtTime(v, t + dur * .7); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(g); out(g, 'r'); o.start(t); lfo.start(t); o.stop(t + dur + .05); lfo.stop(t + dur + .05);
    noiseHit(t, 'bandpass', mtof(m) * 2, 6, v * .5, dur * .6, 'r');
  }
  function taiko(t, v) { var o = tone(t, 95, 'sine', v || .9, .5, 'r'); o.frequency.exponentialRampToValueAtTime(48, t + .4); noiseHit(t, 'lowpass', 300, .7, .3, .12); }
  function gong(t) { [110, 167, 231, 298].forEach(function (f, i) { tone(t, f, 'sine', .12 / (i + 1), 3.5, 'r', .01); }); }

  /* ---------- stations: each bar is generated from a seeded pattern ---------- */
  var scales = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], phryg: [0, 1, 3, 5, 7, 8, 10], pent: [0, 3, 5, 7, 10], miyako: [0, 1, 5, 7, 8] };
  function deg(root, scale, d) { var n = scale.length, o = Math.floor(d / n); return root + scale[((d % n) + n) % n] + 12 * o; }
  function triad(root, scale, d) { return [deg(root, scale, d), deg(root, scale, d + 2), deg(root, scale, d + 4)]; }

  var PLAY = {
    toy: function (s, t, sp) {
      var bar = Math.floor(s / 16), i = s % 16, prog = [0, 4, 5, 3], ch = triad(60, scales.major, prog[bar % 4]);
      if (i % 4 === 0) kick(t, .7); if (i % 8 === 4) snare(t, .35); if (i % 2 === 1) hat(t, false, .08);
      if (i % 4 === 0) synth(t, ch[0] - 24, sp * 3, 'triangle', .3, 900);
      var r = rng(bar % 8 * 97 + i * 13 + 5)(); if (r < .7) synth(t, ch[i % 3] + (i % 8 > 3 ? 12 : 0), sp * .9, 'square', .07, 3000, 'd');
    },
    neon: function (s, t, sp) {
      var bar = Math.floor(s / 16), i = s % 16, prog = [0, 5, 2, 6], d = prog[bar % 4], ch = triad(57, scales.minor, d);
      if (i % 4 === 0) kick(t, .85); if (i === 4 || i === 12) snare(t, .5); if (i % 2 === 0) hat(t, i % 4 === 2, .07);
      if (i % 2 === 0) synth(t, ch[0] - 24, sp * 1.8, 'sawtooth', .17, 420, null, 7);
      synth(t, ch[[0, 1, 2, 1][i % 4]] + 12 + (i > 7 ? 12 : 0), sp * .8, 'sawtooth', .045, 2400, 'd', 9);
      if (i === 0) pad(t, ch, sp * 16, .03, 1200);
    },
    arena: function (s, t, sp) {
      var bar = Math.floor(s / 16), i = s % 16, k = 'x.....x...x.....', sn = '....x.......x..x';
      if (k[i] === 'x') kick(t, 1); if (sn[i] === 'x') snare(t, .6); hat(t, i % 4 === 2, .06);
      var riff = [0, 0, 1, 0, 3, 0, 1, 0, 0, 0, 5, 4, 3, 1, 0, 1], m = deg(40, scales.phryg, riff[i]);
      if (bar % 4 !== 3 || i < 8) synth(t, m, sp * .9, 'square', .09, 1100, null, 12);
      if (bar % 2 === 1 && i % 4 === 0) synth(t, deg(64, scales.phryg, [4, 3, 1, 0][i / 4]), sp * 3.5, 'sawtooth', .06, 2600, 'd', 10);
    },
    festival: function (s, t, sp) {
      var bar = Math.floor(s / 16), i = s % 16, prog = [0, 5, 3, 4], ch = triad(62, scales.major, prog[bar % 4]);
      if (i % 4 === 0) kick(t, .9); if (i % 8 === 4) clap(t); if (i % 4 === 2) hat(t, true, .1); else if (i % 2) hat(t, false, .05);
      if (i % 4 === 2) synth(t, ch[0] - 24, sp * 1.6, 'sawtooth', .16, 600);
      if (i % 4 === 2 || i === 7) ch.forEach(function (m) { synth(t, m + 12, sp * 1.4, 'triangle', .05, 3500, 'r'); });
      var r = rng(bar % 4 * 31 + i * 7 + 2)(); if (bar % 8 > 3 && r < .45) pluck(t, ch[Math.floor(r * 6) % 3] + 24, .12, false, 'd');
    },
    myth: function (s, t, sp) {
      var bar = Math.floor(s / 16), i = s % 16, sc = scales.pent;
      if (i === 0 || i === 10) taiko(t, i ? .6 : .95); if (i === 8 && bar % 2) taiko(t, .4);
      if (i === 0 && bar % 8 === 0) gong(t);
      if (i === 0) pad(t, [50, 57, 62], sp * 16, .025, 800);
      var r = rng(bar % 8 * 53 + i * 11 + 9)();
      if (i % 2 === 0 && r < .55) pluck(t, deg(62, sc, Math.floor(r * 9)), .16, r < .25);
      if (i === 14 && r < .5) for (var g = 0; g < 4; g++) pluck(t + g * sp * .25, deg(62, sc, 5 + g), .07, false);
    },
    samurai: function (s, t, sp) {
      var bar = Math.floor(s / 16), i = s % 16, sc = scales.miyako;
      if (i === 0) taiko(t, .8); if (i === 6 && bar % 2 === 0) taiko(t, .35); if (i === 12) noiseHit(t, 'highpass', 5000, .5, .05, .3);
      if (i === 0 && bar % 2 === 0) { var r1 = rng(bar % 8 * 17 + 3); flute(t, deg(62, sc, 3 + Math.floor(r1() * 5)), sp * 7, .09); flute(t + sp * 8, deg(62, sc, 2 + Math.floor(r1() * 5)), sp * 7, .08); }
      var r = rng(bar % 8 * 29 + i * 5 + 1)(); if (i % 4 === 2 && r < .6) pluck(t, deg(50, sc, Math.floor(r * 8)), .14, r < .2);
      if (i === 0) noiseHit(t, 'bandpass', 600, .4, .03, sp * 14, 'r');
    },
    hyper: function (s, t, sp) {
      var bar = Math.floor(s / 16), i = s % 16, prog = [0, 0, 5, 6], ch = triad(53, scales.minor, prog[bar % 4]);
      if (i % 4 === 0) kick(t, 1); if (i % 8 === 4) clap(t); hat(t, i % 4 === 2, i % 2 ? .05 : .08);
      if (i % 4 !== 0) synth(t, ch[0] - 12, sp * .8, 'sawtooth', .12, 500 + (i % 4) * 300, null, 6);
      if (bar % 4 >= 2 && i % 2 === 0) synth(t, ch[(i / 2) % 3] + 24, sp * .7, 'square', .04, 3000, 'd');
      if (i === 0 && bar % 4 === 0) pad(t, ch.map(function (m) { return m + 12; }), sp * 32, .02, 1800);
    }
  };

  function schedule() {
    if (!A || !playing) return;
    var s = STATIONS[st], sp = 60 / s.bpm / 4;
    while (nextT < A.C.currentTime + .12) {
      var swing = (step % 2) && (s.id === 'festival' || s.id === 'toy') ? sp * .12 : 0;
      try { PLAY[s.id](step, nextT + swing, sp); } catch (e) {}
      nextT += sp; step++;
    }
  }

  function ensure() { if (!A) build(); if (A.C.state === 'suspended') A.C.resume(); }

  window.FunAudio = {
    stations: STATIONS,
    get playing() { return playing; },
    get station() { return st; },
    get analyser() { return A && A.an; },
    init: function () { ensure(); },
    play: function () {
      ensure(); if (playing) return; playing = true; step = 0; nextT = A.C.currentTime + .06;
      clearInterval(timer); timer = setInterval(schedule, 25); schedule();
    },
    pause: function () { playing = false; clearInterval(timer); },
    toggle: function () { if (playing) this.pause(); else this.play(); },
    set: function (i) { st = ((i % STATIONS.length) + STATIONS.length) % STATIONS.length; step = 0; if (A) nextT = A.C.currentTime + .05; },
    setById: function (id) { for (var i = 0; i < STATIONS.length; i++) if (STATIONS[i].id === id) { if (i !== st) this.set(i); return; } },
    next: function () { this.set(st + 1); }, prev: function () { this.set(st - 1); },
    volume: function (v) { vol = v; if (A) A.master.gain.setTargetAtTime(v, A.C.currentTime, .05); },
    engine: function (on, pct, thr) {
      if (!A) return; var t = A.C.currentTime, f = 38 + pct * 150 + thr * 12;
      A.eo1.frequency.setTargetAtTime(f, t, .08); A.eo2.frequency.setTargetAtTime(f * .5, t, .08);
      A.ef.frequency.setTargetAtTime(260 + pct * 1500 + thr * 400, t, .1);
      A.eg.gain.setTargetAtTime(on ? .025 + pct * .03 + thr * .025 : 0, t, .12);
    },
    horn: function () { ensure(); var t = A.C.currentTime; tone(t, 392, 'square', .12, .35); tone(t, 494, 'square', .1, .35); },
    sfx: function (n) {
      if (!A) return; var t = A.C.currentTime;
      if (n === 'token') { tone(t, 988, 'sine', .12, .08); tone(t + .07, 1480, 'sine', .12, .14); }
      if (n === 'nitro') noiseHit(t, 'bandpass', 900, .6, .25, .6);
      if (n === 'zone') { tone(t, 523, 'triangle', .1, .2); tone(t + .1, 784, 'triangle', .1, .35); }
    },
    suspend: function () { this.pause(); if (A) { A.eg.gain.setTargetAtTime(0, A.C.currentTime, .05); } }
  };
})();
