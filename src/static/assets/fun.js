/* Fun mode — a cinematic three.js car showroom on a wet neon street.
   Scroll drives a camera walkaround; the site's content rides along as panels.
   Car: "Car Concept" by Eric Chadwick (CC BY 4.0), logos removed. Everything else is procedural. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };

/* camera shots: azimuth (deg, unwrapped so the camera keeps orbiting), elevation, distance,
   target (x in half-widths, y in metres, z in half-lengths), fov, door + hologram state */
const SHOTS = {
  ignition: { az: 34, el: 7, d: 8.6, t: [0, .62, 0], fov: 33, doors: 0, holo: 0, lift: .3, mood: 'toy' },
  spec: { az: 86, el: 4, d: 8.6, t: [0, .75, 0], fov: 32, doors: 0, holo: 1, mood: 'neon' },
  driver: { az: 138, el: 10, d: 6.8, t: [0, .8, -.05], fov: 36, doors: 1, holo: 0, mood: 'neon' },
  career: { az: 206, el: 24, d: 9, t: [0, .55, 0], fov: 34, doors: 0, holo: 0, mood: 'arena' },
  builds: { az: 292, el: 6, d: 3.5, t: 'wheel', fov: 38, doors: 0, holo: 0, mood: 'festival' },
  code: { az: 360, el: 5, d: 6.7, t: [0, .7, .1], fov: 34, doors: 0, holo: 0, mood: 'myth' },
  skills: { az: 452, el: 56, d: 9.8, t: [0, .3, 0], fov: 34, doors: 0, holo: 0, mood: 'samurai' },
  credentials: { az: 543, el: 6, d: 4.8, t: [0, .78, -.75], fov: 36, doors: 0, holo: 0, mood: 'hyper' },
  pit: { az: 754, el: 15, d: 12.8, t: [0, .9, 0], fov: 38, doors: 1, holo: 1, mood: 'finish' }
};
/* the car evolves class by class: each mood re-lights the street, dresses the set and picks a livery.
   Looks are original tributes: die-cast toy track, neon street, fighting-game arena, open-road festival,
   mythic cloud temple, feudal wind-and-ink, hypercar lab. */
const MOODS = {
  toy: { cls: 'Die-cast 1:64', bg: 0x0e1c3c, key: 0xfff4e0, keyI: 800, a: 0xff7a1a, b: 0x3d7dff, rimI: 120, bloom: .3, ring: 0xffb000, rain: 0, paint: 'flame' },
  neon: { cls: 'Street', bg: 0x07050f, key: 0xffffff, keyI: 900, a: 0xff2bd6, b: 0x3ff3ff, rimI: 75, bloom: .38, ring: 0x3ff3ff, rain: 1, paint: 'magenta' },
  arena: { cls: 'Muscle', bg: 0x140405, key: 0xffd9a0, keyI: 1100, a: 0xff2a1a, b: 0xffb000, rimI: 110, bloom: .42, ring: 0xffb000, rain: 0, paint: 'carmine' },
  festival: { cls: 'Rally', bg: 0x2a0f2a, key: 0xffd2a0, keyI: 1000, a: 0xff5fa2, b: 0xffa53a, rimI: 100, bloom: .4, ring: 0xff7ad9, rain: 0, paint: 'cyan' },
  myth: { cls: 'Mythic', bg: 0x06140f, key: 0xffe2a0, keyI: 1000, a: 0xe8b54a, b: 0x58d6a8, rimI: 90, bloom: .42, ring: 0xe8b54a, rain: 0, paint: 'graphite' },
  samurai: { cls: 'Grand Tourer', bg: 0x1c0708, key: 0xffcf9a, keyI: 950, a: 0xff3b1f, b: 0xffc061, rimI: 95, bloom: .38, ring: 0xff5533, rain: 0, paint: 'pearl' },
  hyper: { cls: 'Hypercar', bg: 0x04050a, key: 0xeef4ff, keyI: 1400, a: 0x7fb6ff, b: 0xffffff, rimI: 70, bloom: .32, ring: 0xeef4ff, rain: 0, paint: 'midnight' },
  finish: { cls: 'Hypercar', bg: 0x07050f, key: 0xffffff, keyI: 1000, a: 0xff2bd6, b: 0x3ff3ff, rimI: 80, bloom: .4, ring: 0x3ff3ff, rain: 1, paint: 'carmine' }
};
Object.values(MOODS).forEach((m) => { m.c = { bg: new THREE.Color(m.bg), key: new THREE.Color(m.key), a: new THREE.Color(m.a), b: new THREE.Color(m.b), ring: new THREE.Color(m.ring) }; });
const PAINTS = {
  flame: { variant: 'Carmine Candy', color: 0xff4a00 },
  carmine: { variant: 'Carmine Candy' }, pearl: { variant: 'Pearly Swirly' }, graphite: { variant: 'Torched Graphite' },
  magenta: { variant: 'Carmine Candy', color: 0xff1f8f }, cyan: { variant: 'Carmine Candy', color: 0x0fb8d4 }, midnight: { variant: 'Carmine Candy', color: 0x0b1a52 }
};

let root, canvas, renderer, scene, camera, composer, bloom, ground, rain, billboard;
let model, pivot, parser, variantNames = [], carL = 4.6, carW = 2, wheelTarget = new THREE.Vector3(-1, .4, 1.4);
const doors = [], headSpots = [], headMats = [], holos = [], paintCache = new Map();
let underGlow, ring, lightsOn = true, doorsUser = null, doorT = 0, holoT = 0;
let keyL, rimA, rimB, sets = {}, paintUser = false, curPaint = '', curMood = '';
const ringBase = new THREE.Color(), tmpC = new THREE.Color();
let sections = [], anchors = [], pending = [], ui = {};
let running = false, inited = false, raf = 0, gl = true, last = 0, time = 0, fpsS = 60;
let cur = 0, target = 0, lastSet = -1, maxScroll = 1, w = innerWidth, h = innerHeight;
let spin = 0, spinV = 0, dragging = false, dragX = 0, idleT = 0, mx = 0, my = 0, pmx = 0, pmy = 0, side = 0;

/* ---------- textures drawn in code ---------- */
function canvasTex(cw, ch, draw, repeat) {
  const c = document.createElement('canvas'); c.width = cw; c.height = ch; draw(c.getContext('2d'), cw, ch);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
function windowsTex() {
  return canvasTex(256, 512, (g, cw, ch) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, cw, ch);
    const cols = ['#ffcf8a', '#a8dcff', '#ff4fd8', '#3ff3ff', '#ffe9b0'];
    for (let r = 0; r < 32; r++) for (let c = 0; c < 8; c++) {
      if (Math.random() < .34) { g.fillStyle = cols[Math.random() < .7 ? (Math.random() < .5 ? 0 : 1) : 2 + Math.floor(Math.random() * 3)]; g.globalAlpha = .35 + Math.random() * .65; g.fillRect(8 + c * 31, 6 + r * 16, 20, 9); }
    }
    g.globalAlpha = 1;
  }, true);
}
function signTex(text, color, vertical) {
  const cw = vertical ? 160 : 640, ch = vertical ? 640 : 180;
  return canvasTex(cw, ch, (g) => {
    g.clearRect(0, 0, cw, ch); g.strokeStyle = color; g.lineWidth = 6; g.shadowColor = color; g.shadowBlur = 18;
    g.strokeRect(10, 10, cw - 20, ch - 20); g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (vertical) { g.font = '700 84px Orbitron, sans-serif'; const chars = text.split(''); chars.forEach((ch2, i) => g.fillText(ch2, cw / 2, 70 + i * (ch - 130) / Math.max(1, chars.length - 1))); }
    else { g.font = '700 96px Orbitron, sans-serif'; g.fillText(text, cw / 2, ch / 2 + 4); }
  });
}
function holoTex(value, label) {
  return canvasTex(512, 300, (g, cw, ch) => {
    const grd = g.createLinearGradient(0, 0, 0, ch); grd.addColorStop(0, 'rgba(63,243,255,.16)'); grd.addColorStop(1, 'rgba(255,43,214,.10)');
    g.fillStyle = grd; g.fillRect(0, 0, cw, ch);
    g.strokeStyle = '#3ff3ff'; g.lineWidth = 3; g.strokeRect(6, 6, cw - 12, ch - 12);
    g.fillStyle = '#3ff3ff'; g.fillRect(6, 6, 90, 6);
    for (let y = 0; y < ch; y += 4) { g.fillStyle = 'rgba(255,255,255,.035)'; g.fillRect(0, y, cw, 1); }
    g.fillStyle = '#f9f871'; g.font = '700 96px Orbitron, sans-serif'; g.textBaseline = 'alphabetic'; g.fillText(value, 30, 140);
    g.fillStyle = '#eef0f7'; g.font = '600 34px Rajdhani, sans-serif';
    wrap(g, label, 30, 200, cw - 60, 38);
  });
}
function wrap(g, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '';
  for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); line = wd; y += lh; } else line = t; }
  g.fillText(line, x, y);
}
function billboardTex(name, tag) {
  return canvasTex(1024, 512, (g, cw, ch) => {
    const grd = g.createLinearGradient(0, 0, cw, ch); grd.addColorStop(0, '#1b0630'); grd.addColorStop(1, '#03121f');
    g.fillStyle = grd; g.fillRect(0, 0, cw, ch);
    g.strokeStyle = '#ff2bd6'; g.lineWidth = 8; g.strokeRect(14, 14, cw - 28, ch - 28);
    g.fillStyle = '#ffffff'; g.font = '900 104px Orbitron, sans-serif'; g.textAlign = 'center';
    g.shadowColor = '#ff2bd6'; g.shadowBlur = 30; g.fillText(name.toUpperCase(), cw / 2, 230);
    g.shadowColor = '#3ff3ff'; g.fillStyle = '#3ff3ff'; g.font = '600 40px Rajdhani, sans-serif'; g.fillText(tag.toUpperCase(), cw / 2, 320);
    g.shadowBlur = 0; for (let y = 0; y < ch; y += 5) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y, cw, 2); }
  });
}
function shadowTex() {
  return canvasTex(256, 256, (g, cw, ch) => {
    const r = g.createRadialGradient(cw / 2, ch / 2, 10, cw / 2, ch / 2, cw / 2);
    r.addColorStop(0, 'rgba(0,0,0,.95)'); r.addColorStop(.55, 'rgba(0,0,0,.6)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, cw, ch);
  });
}

/* ---------- wet asphalt: planar reflection + puddles + rain ripples ---------- */
const WetShader = {
  name: 'WetAsphalt',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, time: { value: 0 }, rain: { value: 1 } },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    void main(){ vUv = textureMatrix * vec4(position, 1.0); vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
  fragmentShader: /* glsl */`
    uniform vec3 color; uniform sampler2D tDiffuse; uniform float time; uniform float rain; varying vec4 vUv; varying vec3 vW;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
      return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
    float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a*noise(p); p *= 2.03; a *= 0.5; } return v; }
    vec2 ripples(vec2 p, float t){
      vec2 acc = vec2(0.0);
      for (int k = 0; k < 3; k++){
        vec2 q = p*(1.9 + float(k)*1.15) + float(k)*7.31;
        vec2 c = floor(q); vec2 f = fract(q);
        float h1 = hash(c), h2 = hash(c + 3.7);
        float tt = fract(t*(0.5 + h1*0.45) + h2);
        vec2 o = vec2(hash(c + 1.1), hash(c + 5.3))*0.6 + 0.2;
        vec2 d = f - o; float r = length(d);
        float ring = sin((r - tt*0.42)*60.0) * smoothstep(0.42, 0.0, r) * (1.0 - tt) * smoothstep(0.0, 0.06, tt);
        acc += normalize(d + 1e-5) * ring;
      }
      return acc;
    }
    void main(){
      vec2 p = vW.xz;
      float n = fbm(p*0.2);
      float puddle = smoothstep(0.52, 0.64, n + 0.08*fbm(p*1.6));
      float grit = fbm(p*8.0);
      vec2 rip = ripples(p, time) * rain * mix(0.35, 1.0, puddle);
      float rough = mix(0.035, 0.003, puddle);
      vec2 nrm = (vec2(fbm(p*3.1), fbm(p*3.1 + 9.2)) - 0.5) * rough + rip * 0.0045;
      vec4 uv = vUv; uv.xy += nrm * uv.w;
      float b = (rough*0.4 + 0.002) * uv.w;
      vec3 refl = texture2DProj(tDiffuse, uv).rgb * 0.36;
      refl += texture2DProj(tDiffuse, uv + vec4( b, 0.0, 0.0, 0.0)).rgb * 0.16;
      refl += texture2DProj(tDiffuse, uv + vec4(-b, 0.0, 0.0, 0.0)).rgb * 0.16;
      refl += texture2DProj(tDiffuse, uv + vec4(0.0,  b*1.8, 0.0, 0.0)).rgb * 0.16;
      refl += texture2DProj(tDiffuse, uv + vec4(0.0, -b*1.8, 0.0, 0.0)).rgb * 0.16;
      vec3 asphalt = vec3(0.010, 0.010, 0.014) * (0.5 + 1.0*grit);
      float lane = (1.0 - smoothstep(0.06, 0.08, abs(abs(p.x) - 3.2))) * step(0.5, fract(p.y*0.12)) * (1.0 - puddle*0.6);
      vec3 col = asphalt + vec3(0.06)*lane + refl * mix(0.22, 0.9, puddle) * color;
      float dist = length(vW.xz - cameraPosition.xz);
      col = mix(col, vec3(0.012, 0.009, 0.024), 1.0 - exp(-dist*dist*0.0008));
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
};

/* ---------- rain: GPU-animated streaks ---------- */
function makeRain() {
  const N = coarse ? 1400 : 3200, pos = new Float32Array(N * 6), end = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const x = (Math.random() - .5) * 40, y = Math.random() * 18, z = (Math.random() - .5) * 40;
    pos.set([x, y, z, x, y, z], i * 6); end[i * 2] = 0; end[i * 2 + 1] = 1;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, center: { value: new THREE.Vector3() }, amount: { value: 1 } },
    vertexShader: `attribute float aEnd; uniform float time; uniform vec3 center; uniform float amount; varying float vA;
      void main(){ vec3 p = position; float sp = 13.0 + fract(p.x*13.17)*7.0;
        p.y = mod(p.y - time*sp, 18.0) - 1.0; p.xz = mod(p.xz - center.xz + 20.0, 40.0) - 20.0 + center.xz;
        p.y += aEnd*0.42; p.x += aEnd*0.05; vA = amount*0.28*(1.0 - aEnd*0.8);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `varying float vA; void main(){ gl_FragColor = vec4(vec3(0.75, 0.85, 1.0)*1.6, vA); }`
  });
  const l = new THREE.LineSegments(g, m); l.frustumCulled = false; return l;
}

/* ---------- particles: leaves (wind & ink), embers (arena + temple), confetti (festival + finish) ---------- */
function particles(n, kind, colors, size, additive) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), seed = new Float32Array(n), cs = colors.map((c) => new THREE.Color(c));
  for (let i = 0; i < n; i++) {
    pos.set([(Math.random() - .5) * 28, Math.random() * 12, (Math.random() - .5) * 28], i * 3);
    const c = cs[i % cs.length]; col.set([c.r, c.g, c.b], i * 3); seed[i] = Math.random();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { time: { value: 0 }, opacity: { value: 0 }, size: { value: size } },
    vertexShader: `attribute vec3 color; attribute float seed; uniform float time; uniform float size; varying vec3 vC; varying float vR;
      void main(){ vec3 p = position; vC = color; vR = seed * 6.28 + time * (1.0 + seed);
        ${kind === 'leaves' ? 'p.y = mod(p.y - time*(0.7 + seed*0.6), 12.0); p.x = mod(p.x + time*(0.8 + seed*0.5) + 14.0, 28.0) - 14.0; p.z += sin(time*0.8 + seed*30.0)*0.8;'
        : kind === 'embers' ? 'p.y = mod(p.y + time*(0.45 + seed*0.6), 10.0); p.x += sin(time*0.9 + seed*40.0)*0.4;'
        : 'p.y = mod(p.y - time*(1.2 + seed*1.1), 12.0); p.x += sin(time*2.3 + seed*50.0)*0.35;'}
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = min(36.0, size * (16.0 / -mv.z)); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float opacity; varying vec3 vC; varying float vR;
      void main(){ vec2 c = gl_PointCoord - 0.5; float s = sin(vR), k = cos(vR); c = mat2(k, -s, s, k) * c;
        ${kind === 'leaves' ? 'float d = length(c * vec2(1.0, 2.4)); if (d > 0.5) discard; float a = opacity;'
        : kind === 'embers' ? 'float d = length(c); if (d > 0.5) discard; float a = opacity * (1.0 - d * 2.0);'
        : 'if (abs(c.x) > 0.45 || abs(c.y) > 0.22) discard; float a = opacity;'}
        gl_FragColor = vec4(vC * ${additive ? '1.3' : '1.0'}, a); }`
  });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.visible = false; return p;
}

/* ---------- themed set pieces, faded in and out by the scroll mood ---------- */
function buildSets() {
  const mk = (name) => { const gr = new THREE.Group(); gr.visible = false; scene.add(gr); sets[name] = { group: gr, mats: [], parts: [] }; return sets[name]; };
  const fade = (set, mat) => { mat.transparent = true; set.mats.push({ m: mat, base: mat.opacity }); return mat; };
  const std = (set, o) => fade(set, new THREE.MeshStandardMaterial(o));
  const glow = (set, color, k) => fade(set, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false }));

  // die-cast: orange plastic track, a loop, a collector card and toy blocks
  const toy = mk('toy');
  const plastic = std(toy, { color: 0xb84300, roughness: .5, metalness: 0 }), rail = std(toy, { color: 0xd9b000, roughness: .45 });
  const track = new THREE.Mesh(new THREE.BoxGeometry(3.4, .04, 46), plastic); track.position.y = -.01; toy.group.add(track);
  [-1.76, 1.76].forEach((x) => { const r = new THREE.Mesh(new THREE.BoxGeometry(.12, .2, 46), rail); r.position.set(x, .09, 0); toy.group.add(r); });
  const loop = new THREE.Mesh(new THREE.TorusGeometry(4.2, .36, 16, 120), plastic); loop.position.set(-3, 4.7, -13); toy.group.add(loop);
  const card = new THREE.Mesh(new THREE.PlaneGeometry(13, 17), fade(toy, new THREE.MeshBasicMaterial({ map: cardTex(), toneMapped: false, color: new THREE.Color(.9, .9, .9) })));
  card.position.set(-8, 8, -22); card.rotation.y = .35; toy.group.add(card);
  [['S', 0xef4444, [-6.5, 1.1, -3.5]], ['K', 0x22c55e, [-5, 1.1, 3]], ['21', 0x3b82f6, [6.8, 1.1, -5]]].forEach(([l, c, p], i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 2.2), std(toy, { color: c, roughness: .35, map: letterTex(l) })); b.position.set(...p); b.rotation.y = .4 + i * .7; toy.group.add(b);
  });

  // iron arena: round banner, golden floodlight shafts, sparks
  const arena = mk('arena');
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(15, 7.5), fade(arena, new THREE.MeshBasicMaterial({ map: roundTex(), transparent: true, toneMapped: false, color: new THREE.Color(1.4, 1.4, 1.4) })));
  ban.position.set(1, 6.5, 15); ban.rotation.y = Math.PI; arena.group.add(ban);
  [[-6, -6], [6, -6], [-6, 6], [6, 6]].forEach(([x, z]) => { const cn = cone(0xffc060, x, z, 10); cn.material.transparent = true; arena.parts.push(cn); arena.group.add(cn); });
  arena.fx = particles(500, 'embers', [0xff5a1f, 0xffb000, 0xff2a1a], 7, true); scene.add(arena.fx);

  // festival road: light-bulb arch and bunting, confetti
  const fest = mk('festival');
  const arch = new THREE.Mesh(new THREE.TorusGeometry(6.4, .26, 12, 90, Math.PI), std(fest, { color: 0x1b1035, roughness: .4, metalness: .6 }));
  arch.position.set(6.5, 0, -2); arch.rotation.y = Math.PI / 2; fest.group.add(arch);
  const bulbCols = [0xff4fa3, 0xffb020, 0x3ff3ff, 0x9dff5a, 0xffffff];
  for (let i = 0; i <= 26; i++) {
    const a = Math.PI * i / 26, bulb = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 8), glow(fest, bulbCols[i % 5], 5));
    bulb.position.set(6.5, Math.sin(a) * 6.4, -2 + Math.cos(a) * 6.4); fest.group.add(bulb);
  }
  for (let i = 0; i < 18; i++) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(.35, .7, 3), std(fest, { color: bulbCols[i % 5], roughness: .6, side: THREE.DoubleSide }));
    const a = Math.PI * (i + .5) / 18; f.position.set(6.3, Math.sin(a) * 5.6 - .5, -2 + Math.cos(a) * 5.6); f.rotation.x = Math.PI; fest.group.add(f);
  }
  fest.fx = particles(700, 'confetti', bulbCols, 9, false); scene.add(fest.fx);

  // cloud temple: a floating golden staff, auspicious cloud rings, rising embers
  const myth = mk('myth');
  const gold = std(myth, { color: 0xe8b54a, metalness: 1, roughness: .22, emissive: 0x3a2400 });
  const staff = new THREE.Group(); staff.add(new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, 11, 24), std(myth, { color: 0x5a1a0e, metalness: .3, roughness: .4 })));
  [-5.3, 5.3].forEach((y) => { const cap = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, 1.1, 24), gold); cap.position.y = y; staff.add(cap); });
  staff.position.set(0, 7.5, -13); staff.rotation.z = .5; myth.group.add(staff); myth.staff = staff;
  for (let i = 0; i < 6; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(.9 + i * .25, .05, 8, 80, Math.PI * 1.6), glow(myth, 0xe8b54a, 2.4));
    r.position.set(-7 + i * 2.8, 3 + (i % 3) * 1.8, -10 - (i % 2) * 4); r.rotation.x = Math.PI / 2.3; myth.group.add(r); myth.parts.push(r);
  }
  myth.fx = particles(600, 'embers', [0xffd27a, 0xe8b54a, 0x9be3c4], 6, true); scene.add(myth.fx);

  // wind & ink: a vermilion gate and falling leaves on the wind
  const sam = mk('samurai');
  const red = std(sam, { color: 0xb8231a, roughness: .55 }), ink = std(sam, { color: 0x140b0b, roughness: .5 });
  const gate = new THREE.Group();
  [-2.6, 2.6].forEach((z) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.22, .26, 6, 20), red); p.position.set(0, 3, z); gate.add(p); });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(.5, .45, 7.6), ink); beam.position.y = 6.15; gate.add(beam);
  const beam2 = new THREE.Mesh(new THREE.BoxGeometry(.35, .3, 6.4), red); beam2.position.y = 5.1; gate.add(beam2);
  gate.position.set(-8.5, 0, 0); sam.group.add(gate);
  sam.fx = particles(650, 'leaves', [0xd9481f, 0xf0a830, 0xb3261e, 0xffcf6a], 12, false); scene.add(sam.fx);

  // hypercar lab: a scanning laser gate and overhead light bars
  const hyp = mk('hyper');
  const laser = glow(hyp, 0x7fe6ff, 6), scan = new THREE.Group();
  [[0, 1.7, 3.2, .03], [0, .02, 3.2, .03], [-1.6, .86, .03, 1.7], [1.6, .86, .03, 1.7]].forEach(([x, y, sx, sy]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, .03), laser); m.position.set(x, y, 0); scan.add(m); });
  hyp.group.add(scan); hyp.scan = scan;
  [-1.5, 0, 1.5].forEach((x) => { const bar = new THREE.Mesh(new THREE.BoxGeometry(.18, .05, 7), glow(hyp, 0xffffff, 4)); bar.position.set(x, 4.2, 0); hyp.group.add(bar); });

  // finish: chequered gantry over the street, confetti
  const fin = mk('finish');
  const gant = new THREE.Group(), post = std(fin, { color: 0x22232a, metalness: .8, roughness: .35 });
  [-6.5, 6.5].forEach((x) => { const p = new THREE.Mesh(new THREE.BoxGeometry(.3, 6, .3), post); p.position.set(x, 3, 0); gant.add(p); });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(13.3, 1.6), fade(fin, new THREE.MeshBasicMaterial({ map: checkerTex(), toneMapped: false, side: THREE.DoubleSide })));
  flag.position.y = 6.2; gant.add(flag); gant.position.set(-2, 0, -9); gant.rotation.y = .5; fin.group.add(gant);
  fin.fx = particles(600, 'confetti', [0xff2bd6, 0x3ff3ff, 0xf9f871, 0xffffff], 9, false); scene.add(fin.fx);
}
function setWeight(name, wgt) {
  const s = sets[name]; if (!s) return;
  s.group.visible = wgt > .005;
  s.mats.forEach((o) => { o.m.opacity = o.base * wgt; });
  s.parts.forEach((p) => { if (p.material.uniforms && p.material.uniforms.c) p.material.visible = wgt > .005; });
  if (s.fx) { s.fx.visible = wgt > .005; s.fx.material.uniforms.opacity.value = wgt * (s.fx.material.blending === THREE.AdditiveBlending ? .55 : .9); s.fx.material.uniforms.time.value = time; }
  if (name === 'arena') s.parts.forEach((cn) => { cn.material.uniforms.c.value.setRGB(1, .75, .38).multiplyScalar(wgt); });
}
function cardTex() {
  return canvasTex(512, 670, (g, cw, ch) => {
    const grd = g.createLinearGradient(0, 0, 0, ch); grd.addColorStop(0, '#1d4ed8'); grd.addColorStop(.55, '#1e3a8a'); grd.addColorStop(1, '#0b1a4a');
    g.fillStyle = grd; g.fillRect(0, 0, cw, ch);
    g.fillStyle = '#ff6a00'; g.beginPath(); g.moveTo(0, 90); g.lineTo(cw, 40); g.lineTo(cw, 170); g.lineTo(0, 220); g.fill();
    g.fillStyle = '#ffd400'; g.font = '900 96px Orbitron, sans-serif'; g.textAlign = 'center'; g.save(); g.translate(cw / 2, 165); g.rotate(-.09); g.fillText('SK-21', 0, 0); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.beginPath(); g.roundRect ? g.roundRect(60, 250, cw - 120, 300, 36) : g.rect(60, 250, cw - 120, 300); g.stroke();
    g.fillStyle = '#fff'; g.font = '700 34px Rajdhani, sans-serif'; g.fillText('DIE-CAST COLLECTOR SERIES', cw / 2, 605); g.font = '600 26px Rajdhani, sans-serif'; g.fillText('1:64 SCALE · PRODUCT EDITION', cw / 2, 642);
  });
}
function letterTex(l) {
  return canvasTex(256, 256, (g, cw, ch) => {
    g.fillStyle = '#f5f5f5'; g.fillRect(0, 0, cw, ch); g.fillStyle = '#111'; g.font = '900 150px Orbitron, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, cw / 2, ch / 2 + 8);
  });
}
function roundTex() {
  return canvasTex(1024, 512, (g, cw, ch) => {
    g.clearRect(0, 0, cw, ch);
    const bar = (x, wdt, fill, dir) => { g.fillStyle = '#2a0606'; g.fillRect(x, 40, wdt, 34); g.fillStyle = fill; g.fillRect(dir > 0 ? x : x + wdt * .25, 40, wdt * (dir > 0 ? 1 : .75), 34); g.strokeStyle = '#ffcc00'; g.lineWidth = 4; g.strokeRect(x, 40, wdt, 34); };
    bar(40, 400, '#22c55e', 1); bar(cw - 440, 400, '#ef4444', -1);
    g.font = '700 28px Rajdhani, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText('P1 · SK-21', 44, 110); g.textAlign = 'right'; g.fillText('CPU · DEADLINES', cw - 44, 110);
    g.textAlign = 'center'; g.font = 'italic 900 190px Orbitron, sans-serif'; g.fillStyle = '#ffd21a'; g.shadowColor = '#ff3b00'; g.shadowBlur = 30; g.fillText('ROUND', cw / 2, 320);
    g.font = 'italic 800 80px Orbitron, sans-serif'; g.fillStyle = '#ff3b30'; g.fillText('FIGHT!', cw / 2, 430);
  });
}
function checkerTex() {
  const t = canvasTex(512, 64, (g) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#f4f4f4'; g.fillRect(x * 32, y * 32, 32, 32); } });
  t.magFilter = THREE.NearestFilter; return t;
}

/* ---------- mood blend: lights, fog, bloom, rain, set pieces, livery ---------- */
function applyMood(A, B, t) {
  const ma = MOODS[A.mood], mb = MOODS[B.mood];
  tmpC.copy(ma.c.bg).lerp(mb.c.bg, t); scene.background.copy(tmpC); scene.fog.color.copy(tmpC);
  keyL.color.copy(ma.c.key).lerp(mb.c.key, t); keyL.intensity = lerp(ma.keyI, mb.keyI, t);
  rimA.color.copy(ma.c.a).lerp(mb.c.a, t); rimB.color.copy(ma.c.b).lerp(mb.c.b, t);
  rimA.intensity = rimB.intensity = lerp(ma.rimI, mb.rimI, t);
  bloom.strength = lerp(ma.bloom, mb.bloom, t);
  ringBase.copy(ma.c.ring).lerp(mb.c.ring, t);
  if (rain) rain.material.uniforms.amount.value = lerp(ma.rain, mb.rain, t);
  Object.keys(sets).forEach((n) => setWeight(n, (A.mood === n ? 1 - t : 0) + (B.mood === n ? t : 0)));
  if (sets.myth.group.visible) { sets.myth.staff.rotation.y = time * .4; sets.myth.parts.forEach((r, i) => { r.rotation.z = time * (.2 + i * .05); }); }
  if (sets.hyper.group.visible) sets.hyper.scan.position.z = Math.sin(time * 1.3) * (carL * .62);
  const mood = t < .5 ? A.mood : B.mood;
  if (mood !== curMood) {
    curMood = mood; if (ui.cls) ui.cls.textContent = 'Class · ' + MOODS[mood].cls;
    if (!paintUser && model && MOODS[mood].paint !== curPaint) setPaint(MOODS[mood].paint);
  }
}

/* ---------- light cone for street lamps ---------- */
function cone(color, x, z, hgt) {
  const g = new THREE.ConeGeometry(2.6, hgt, 32, 1, true); g.translate(0, -hgt / 2, 0);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { c: { value: new THREE.Color(color) }, hh: { value: hgt } },
    vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = position.y; vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 c; uniform float hh; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(abs(dot(vN, vV)), 2.0); float a = (1.0 + vY/hh) * 0.16 * f; gl_FragColor = vec4(c*a, a); }`
  });
  const mesh = new THREE.Mesh(g, m); mesh.position.set(x, hgt, z); return mesh;
}

/* ---------- environment for reflections ---------- */
function envMap() {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(40, 16, 40), new THREE.MeshBasicMaterial({ color: 0x030308, side: THREE.BackSide }));
  room.position.y = 7; env.add(room);
  const panel = (wd, ht, color, k, pos, look) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    p.position.set(...pos); p.lookAt(...look); env.add(p);
  };
  panel(14, 2.2, 0xffffff, 7, [0, 9, 0], [0, 0, 0]);
  panel(3, 14, 0xff2bd6, 6, [-14, 6, -2], [0, 3, 0]);
  panel(3, 14, 0x3ff3ff, 6, [14, 6, 3], [0, 3, 0]);
  panel(16, 2, 0xff8a3d, 3, [0, 5, -16], [0, 3, 0]);
  panel(10, 1.4, 0x6f7dff, 3, [0, 2.5, 17], [0, 1, 0]);
  for (let i = 0; i < 14; i++) panel(1 + Math.random() * 2, .4 + Math.random(), [0xff2bd6, 0x3ff3ff, 0xf9f871, 0xffffff][i % 4], 4, [(Math.random() - .5) * 36, 1 + Math.random() * 10, (Math.random() > .5 ? 1 : -1) * 18], [0, 3, 0]);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, .02).texture; pm.dispose(); return tex;
}

/* ---------- city block ---------- */
function city() {
  const g = new THREE.Group(), base = windowsTex();
  const mat = (wd, ht) => { const t = base.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, wd / 2.6), Math.max(1, ht / 5)); return new THREE.MeshStandardMaterial({ color: 0x07080d, roughness: .75, metalness: .3, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .85 }); };
  const CELL = 13;
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
    if (i === 0 || j === 0) continue;
    const wd = 6 + Math.random() * 4, dp = 6 + Math.random() * 4, ht = 8 + Math.random() * (Math.abs(i) + Math.abs(j) > 3 ? 46 : 22);
    const b = new THREE.Mesh(new THREE.BoxGeometry(wd, ht, dp), mat(wd, ht));
    b.position.set(i * CELL + (Math.random() - .5) * 2, ht / 2, j * CELL + (Math.random() - .5) * 2); g.add(b);
  }
  const words = [['OPEN 24H', '#ff2bd6'], ['DATA', '#3ff3ff'], ['NOODLES', '#f9f871'], ['ARCADE', '#ff2bd6'], ['AI LAB', '#3ff3ff'], ['SK21', '#ff5e3a'], ['PRODUCT', '#3ff3ff'], ['NEON', '#ff2bd6']];
  words.forEach(([txt, col], k) => {
    const vertical = k % 2 === 0, t = signTex(txt, col, vertical);
    const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, color: new THREE.Color(2.4, 2.4, 2.4), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(vertical ? 1.4 : 5, vertical ? 5.6 : 1.4), m);
    const sideX = k < 4 ? -1 : 1, z = -20 + (k % 4) * 12;
    pl.position.set(sideX * 7.4, 6 + (k % 3) * 2.5, z); pl.rotation.y = sideX * -Math.PI / 2; g.add(pl);
  });
  return g;
}

/* ---------- build the scene ---------- */
function buildScene() {
  const pr = Math.min(devicePixelRatio || 1, coarse ? 1.25 : 1.6);
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.info.autoReset = false;
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x05040a); scene.fog = new THREE.FogExp2(0x07050f, .024);
  camera = new THREE.PerspectiveCamera(34, w / h, .1, 400);
  scene.environment = envMap();

  ground = new Reflector(new THREE.PlaneGeometry(160, 160), { shader: WetShader, textureWidth: Math.round(w * pr * .5), textureHeight: Math.round(h * pr * .5), color: 0xb8bccc, multisample: 0 });
  ground.rotation.x = -Math.PI / 2; scene.add(ground);

  scene.add(new THREE.HemisphereLight(0x3a3f6a, 0x050505, .35));
  keyL = new THREE.SpotLight(0xffffff, 900, 40, .55, .9, 2); keyL.position.set(0, 10, 2); scene.add(keyL, keyL.target);
  rimA = new THREE.PointLight(0xff2bd6, 70, 0, 2); rimA.position.set(-6, 2.4, -3.5); scene.add(rimA);
  rimB = new THREE.PointLight(0x3ff3ff, 80, 0, 2); rimB.position.set(6.5, 2, 4); scene.add(rimB);
  [[-7.2, -6], [7.2, 8]].forEach(([x, z]) => {
    const s = new THREE.SpotLight(0xffb36b, 700, 30, .55, .8, 2); s.position.set(x, 8.5, z); s.target.position.set(x * .7, 0, z); scene.add(s, s.target);
    scene.add(cone(0xffb36b, x, z, 8.5));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 8.6, 12), new THREE.MeshStandardMaterial({ color: 0x15161c, metalness: .8, roughness: .35 })); pole.position.set(x + Math.sign(x) * .9, 4.3, z); scene.add(pole);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.8, .12, .4), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb36b).multiplyScalar(6), toneMapped: false })); lamp.position.set(x + Math.sign(x) * .1, 8.55, z); scene.add(lamp);
  });
  // neon pillars flanking the car (they also paint the paint)
  [[-6.8, -6.2, 0xff2bd6], [6.8, 6.4, 0x3ff3ff], [-6.8, 6.6, 0x3ff3ff], [6.8, -6.6, 0xff2bd6]].forEach(([x, z, c]) => {
    const tube = new THREE.Mesh(new THREE.BoxGeometry(.08, 3.4, .08), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(5), toneMapped: false })); tube.position.set(x, 1.7, z); scene.add(tube);
  });
  ring = new THREE.Mesh(new THREE.TorusGeometry(3.7, .025, 8, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x3ff3ff).multiplyScalar(2), toneMapped: false }));
  ring.rotation.x = Math.PI / 2; ring.position.y = .012; scene.add(ring);
  scene.add(city());

  billboard = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), new THREE.MeshBasicMaterial({ map: billboardTex(ui.name, ui.tag), color: new THREE.Color(1.6, 1.6, 1.6), toneMapped: false }));
  billboard.position.set(0, 14, -20); scene.add(billboard);

  ui.metrics.forEach((m, i) => {
    const mat = new THREE.MeshBasicMaterial({ map: holoTex(m.value, m.label), transparent: true, opacity: 0, color: new THREE.Color(1.5, 1.5, 1.5), blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .88), mat);
    const zz = -3.4 + i * 1.7; p.position.set(-3.6 - Math.abs(i - 2) * .35, 2.55 + (i % 2) * .62, zz); p.rotation.y = Math.PI / 2 + (zz * .08);
    p.userData.base = p.position.y; scene.add(p); holos.push(p);
  });

  if (!reduce) { rain = makeRain(); scene.add(rain); }
  buildSets();

  pivot = new THREE.Group(); scene.add(pivot);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false, opacity: .9 }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = .015; sh.scale.set(2.8, 5.6, 1); pivot.add(sh); pivot.userData.shadow = sh;
  underGlow = new THREE.PointLight(0xff2bd6, 30, 6, 2); underGlow.position.set(0, .25, 0); pivot.add(underGlow);

  const rt = new THREE.WebGLRenderTarget(w * pr, h * pr, { type: THREE.HalfFloatType, samples: coarse ? 0 : 4 });
  composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(w * .5, h * .5), .38, .45, 1.05);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
}

/* ---------- the car ---------- */
function loadCar() {
  const loader = new GLTFLoader();
  loader.load('/models/car-concept.glb', (gltf) => {
    parser = gltf.parser; model = gltf.scene;
    const ext = gltf.userData.gltfExtensions && gltf.userData.gltfExtensions.KHR_materials_variants;
    variantNames = ext ? ext.variants.map((v) => v.name) : [];
    model.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material; if (m) prep(m);
      if (m && m.name === 'Headlight') { headMats.push(m); m.emissiveIntensity = 3.2; }
    });
    // orient: length along Z, nose towards +Z, wheels on the ground, ~4.6 m long
    let box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3());
    if (size.x > size.z) model.rotation.y = Math.PI / 2;
    model.updateMatrixWorld(true); box.setFromObject(model);
    const hl = model.getObjectByName('BodyHeadlights'), hp = new THREE.Vector3();
    // judge the nose by the headlight geometry itself (its node origin sits on the hood hinge)
    if (hl) { new THREE.Box3().setFromObject(hl).getCenter(hp); if (hp.z < box.getCenter(new THREE.Vector3()).z) model.rotation.y += Math.PI; }
    model.updateMatrixWorld(true); box.setFromObject(model); size = box.getSize(new THREE.Vector3());
    model.scale.setScalar(4.6 / size.z); model.updateMatrixWorld(true); box.setFromObject(model);
    const c = box.getCenter(new THREE.Vector3());
    model.position.set(-c.x, -box.min.y, -c.z); model.updateMatrixWorld(true);
    box.setFromObject(model); size = box.getSize(new THREE.Vector3()); carL = size.z; carW = size.x;
    pivot.add(model); pivot.userData.shadow.scale.set(carW * 1.35, carL * 1.18, 1);
    // doors: hinge about the car's vertical axis, swing outward
    ['BodyDoorLColor1', 'BodyDoorRColor1'].forEach((n) => {
      const d = model.getObjectByName(n); if (!d) return;
      const up = new THREE.Vector3(0, 1, 0).transformDirection(new THREE.Matrix4().copy(d.parent.matrixWorld).invert()).normalize();
      const base = d.quaternion.clone(), c0 = new THREE.Box3().setFromObject(d).getCenter(new THREE.Vector3());
      d.quaternion.copy(base).premultiply(new THREE.Quaternion().setFromAxisAngle(up, .6)); d.updateMatrixWorld(true);
      const c1 = new THREE.Box3().setFromObject(d).getCenter(new THREE.Vector3());
      d.quaternion.copy(base); d.updateMatrixWorld(true);
      doors.push({ d, up, base, sign: Math.abs(c1.x) > Math.abs(c0.x) ? 1 : -1 });
    });
    const wheels = ['WheelFrontL', 'WheelFrontR'].map((n) => model.getObjectByName(n)).filter(Boolean).map((o) => o.getWorldPosition(new THREE.Vector3()));
    const wl = wheels.find((p) => p.x < 0) || wheels[0]; if (wl) wheelTarget.copy(wl).setY(.42);
    // headlight beams
    [-1, 1].forEach((sx) => {
      const s = new THREE.SpotLight(0xdfe9ff, 260, 40, .4, .7, 2); s.position.set(sx * carW * .32, .7, carL * .48); s.target.position.set(sx * carW * .5, 0, carL * .48 + 12);
      pivot.add(s, s.target); headSpots.push(s);
    });
    setPaint(MOODS[curMood || 'toy'].paint);
    ui.loader.classList.add('done');
  }, (e) => {
    const p = e.total ? e.loaded / e.total : 0;
    ui.loadBar.style.width = (p * 100).toFixed(0) + '%'; ui.loadMsg.textContent = 'Rolling the car in · ' + (p * 100).toFixed(0) + '%';
  }, () => { ui.loadMsg.textContent = 'The car could not load; the story still reads fine.'; setTimeout(() => ui.loader.classList.add('done'), 1200); });
}
function prep(m) {
  if (m.userData.prepped) return; m.userData.prepped = true;
  m.envMapIntensity = /Paint/.test(m.name) ? 1.5 : 1.15;
  if (/Glass/.test(m.name)) { m.roughness = .02; m.thickness = .1; }
  // the source used its logo sheet as a glow map on rims, calipers and trim; drop it everywhere but the dash
  if (m.emissiveMap && m.name !== 'Dashboard') { m.emissiveMap = null; m.emissive.setRGB(0, 0, 0); m.needsUpdate = true; }
  if (m.name === 'Brakelight') m.emissiveIntensity = 1.1;
}
async function setPaint(key) {
  const p = PAINTS[key]; if (!p || !model) return; curPaint = key;
  const vi = variantNames.indexOf(p.variant);
  const jobs = [];
  model.traverse((o) => {
    if (!o.isMesh || !o.userData.gltfExtensions) return;
    const ext = o.userData.gltfExtensions.KHR_materials_variants; if (!ext) return;
    if (!o.userData.originalMaterial) o.userData.originalMaterial = o.material;
    const map = ext.mappings.find((mp) => mp.variants.includes(vi));
    jobs.push((map ? parser.getDependency('material', map.material) : Promise.resolve(o.userData.originalMaterial)).then((mat) => {
      prep(mat);
      if (p.color && /^Paint 1/.test(mat.name)) {
        const k = key + mat.uuid; if (!paintCache.has(k)) { const c = mat.clone(); c.color.setHex(p.color); c.userData.prepped = true; c.envMapIntensity = 1.6; paintCache.set(k, c); }
        mat = paintCache.get(k);
      }
      o.material = mat; parser.assignFinalMaterial(o);
    }));
  });
  await Promise.all(jobs);
  root.querySelectorAll('[data-paint]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-paint') === key)));
}
function setLights(on) {
  lightsOn = on; ui.lights.setAttribute('aria-pressed', String(on));
  headMats.forEach((m) => { m.emissiveIntensity = on ? 3.2 : .2; });
  headSpots.forEach((s) => { s.intensity = on ? 260 : 0; });
  underGlow.intensity = on ? 30 : 0;
}

/* ---------- scroll → camera ---------- */
function layout() {
  w = innerWidth; h = innerHeight; maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
  anchors = sections.map((s, i) => i === 0 ? 0 : Math.max(0, s.el.getBoundingClientRect().top + scrollY - h * .3));
  if (!gl) return;
  renderer.setSize(w, h, false); composer.setSize(w, h); bloom.resolution.set(w * .5, h * .5);
  const pr = renderer.getPixelRatio(); ground.getRenderTarget().setSize(Math.round(w * pr * .5), Math.round(h * pr * .5));
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
function shotAt(y) {
  let k = 0; for (let i = 0; i < anchors.length; i++) if (anchors[i] <= y) k = i;
  const a = sections[k], b = sections[Math.min(k + 1, sections.length - 1)];
  const span = (anchors[k + 1] !== undefined ? anchors[k + 1] : maxScroll + 1) - anchors[k];
  const raw = clamp((y - anchors[k]) / Math.max(1, span), 0, 1);
  return { a, b, t: smooth(.42, 1, raw), raw, k };
}
const tmpT = new THREE.Vector3(), tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
function shotTarget(s, out) { if (s.t === 'wheel') return out.copy(wheelTarget); return out.set(s.t[0] * carW / 2, s.t[1], s.t[2] * carL / 2); }

/* ---------- frame ---------- */
function frame(now) {
  if (!running) return;
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (!reduce) time += dt;
  fpsS += (1 / Math.max(dt, .001) - fpsS) * .05;

  // inertial smooth scrolling
  const sy = scrollY; if (lastSet >= 0 && Math.abs(sy - lastSet) > 2) cur = target = sy;
  cur += (target - cur) * (reduce ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(target - cur) < .4) cur = target;
  if (Math.abs(cur - sy) >= .5) scrollTo(0, cur); lastSet = scrollY;

  const { a, b, t, raw, k } = shotAt(cur), A = a.shot, B = b.shot;
  // HUD
  let ci = 0; for (let i = 0; i < sections.length; i++) if (sections[i].el.getBoundingClientRect().top < h * .5) ci = i;
  if (ui.ci !== ci) { ui.ci = ci; ui.shot.textContent = sections[ci].label; ui.ticks.forEach((tk, i) => tk.classList.toggle('on', i === ci)); }
  ui.progress.style.width = (cur / maxScroll * 100).toFixed(2) + '%';
  for (let i = pending.length - 1; i >= 0; i--) { const r = pending[i].getBoundingClientRect(); if (r.top < h * .9 && r.bottom > 0) { pending[i].classList.add('in'); pending.splice(i, 1); } }

  if (gl) {
    // pointer parallax + idle drift
    pmx += (mx - pmx) * Math.min(1, dt * 3); pmy += (my - pmy) * Math.min(1, dt * 3);
    const az = lerp(A.az, B.az, t) + raw * 6 * (1 - t) + (reduce ? 0 : Math.sin(time * .12) * 1.5 + pmx * 4);
    const asp = w / h, el = clamp(lerp(A.el, B.el, t) - pmy * 2.5, 2, 75), d = lerp(A.d, B.d, t) * (asp < 1.2 ? 1.12 : 1);
    shotTarget(A, tmpA); shotTarget(B, tmpB); tmpT.lerpVectors(tmpA, tmpB, t);
    const ar = THREE.MathUtils.degToRad(az), er = THREE.MathUtils.degToRad(el);
    camera.position.set(tmpT.x + Math.sin(ar) * Math.cos(er) * d, tmpT.y + Math.sin(er) * d, tmpT.z + Math.cos(ar) * Math.cos(er) * d);
    camera.lookAt(tmpT);
    // shots are composed for landscape; on portrait screens keep the same horizontal coverage
    const fov = lerp(A.fov, B.fov, t);
    camera.fov = asp < 1.2 ? Math.min(78, 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(fov) / 2) * 1.6 / asp))) : fov;
    // keep the car clear of the text column
    const wantSide = w < 760 ? 0 : lerp(a.side, b.side, t); side += (wantSide - side) * Math.min(1, dt * 4);
    const k2 = .34 * Math.abs(side), lift = w < 760 ? .5 : lerp(A.lift || 0, B.lift || 0, t);
    if (k2 > .002 || lift > .002) camera.setViewOffset(w * (1 + k2), h * (1 + lift), side > 0 ? 0 : w * k2, h * lift, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();

    // doors, holograms, turntable
    const wantDoor = doorsUser !== null ? doorsUser : lerp(A.doors, B.doors, t);
    doorT += (wantDoor - doorT) * Math.min(1, dt * 3);
    doors.forEach((o) => { o.d.quaternion.copy(o.base).premultiply(new THREE.Quaternion().setFromAxisAngle(o.up, o.sign * doorT * 1.05)); });
    if (ui.doors) ui.doors.setAttribute('aria-pressed', String(doorT > .5));
    holoT += (lerp(A.holo, B.holo, t) - holoT) * Math.min(1, dt * 3);
    holos.forEach((p, i) => { p.material.opacity = holoT * (.85 + .15 * Math.sin(time * 6 + i)); p.position.y = p.userData.base + Math.sin(time * 1.2 + i) * .06; p.visible = holoT > .01; });
    if (!dragging) { spin += spinV; spinV *= .93; idleT += dt; if (idleT > 4) spin += (Math.round(spin / (Math.PI * 2)) * Math.PI * 2 - spin) * Math.min(1, dt * .6); }
    pivot.rotation.y = spin;
    applyMood(A, B, t);
    ring.material.color.copy(ringBase).multiplyScalar(2.2 * (.8 + .2 * Math.sin(time * 2)));
    billboard.material.color.setScalar(1.05 + (Math.random() < .015 ? -.7 : 0));
    ground.material.uniforms.time.value = time;
    if (rain) { rain.material.uniforms.time.value = time; rain.material.uniforms.center.value.copy(camera.position); }

    renderer.info.reset();
    composer.render();
    if ((now | 0) % 6 === 0 || !ui.tick) {
      ui.fps.textContent = Math.round(fpsS); ui.tris.textContent = (renderer.info.render.triangles / 1000).toFixed(0) + 'k';
      ui.calls.textContent = renderer.info.render.calls; ui.cam.textContent = ((az % 360) + 360) % 360 | 0;
    }
  }
  ui.tick = (ui.tick || 0) + 1;
  if (ui.tick % 3 === 0) drawViz();
  raf = requestAnimationFrame(frame);
}

/* ---------- radio ---------- */
let audioReady = false, viz = null;
function startAudio() { if (!window.FunAudio) return false; FunAudio.init(); audioReady = true; FunAudio.volume(ui.vol.value / 100); return true; }
function radioLabel() {
  if (!window.FunAudio) return; const s = FunAudio.stations[FunAudio.station], on = FunAudio.playing;
  ui.rName.textContent = on ? s.name : 'Radio off'; ui.rFreq.textContent = on ? s.freq : '--.-';
  ui.rPlay.setAttribute('aria-pressed', String(on)); ui.rPlay.setAttribute('aria-label', on ? 'Pause radio' : 'Play radio');
  ui.rPlay.innerHTML = on ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
}
function drawViz() {
  const c = ui.viz, g = ui.vizCtx, an = window.FunAudio && FunAudio.analyser; g.clearRect(0, 0, c.width, c.height); g.fillStyle = '#f9f871';
  if (!an || !FunAudio.playing) { for (let i = 0; i < 12; i++) g.fillRect(i * 8, c.height - 2, 5, 2); return; }
  if (!viz) viz = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(viz);
  for (let i = 0; i < 12; i++) { const v = viz[i * 3 + 1] / 255; g.fillRect(i * 8, c.height - v * c.height, 5, v * c.height); }
}

/* ---------- input ---------- */
function onWheel(e) {
  if (!running || reduce || e.ctrlKey) return;
  if (e.target.closest && e.target.closest('textarea, .pop-menu')) return;
  e.preventDefault(); target = clamp(target + e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? h : 1), 0, maxScroll);
}
function onPointerMove(e) { mx = (e.clientX / w) * 2 - 1; my = (e.clientY / h) * 2 - 1; if (dragging) { const dx = e.clientX - dragX; dragX = e.clientX; spinV = dx * .006; spin += spinV; } }
function onPointerDown(e) {
  if (!gl || e.button !== 0 || e.pointerType === 'touch') return;
  if (e.target.closest && e.target.closest('.fcard, .hud, .radio, .rail, .loader, .fhero, a, button, input, textarea, label')) return;
  dragging = true; dragX = e.clientX; idleT = 0; spinV = 0; e.preventDefault();
}
function onPointerUp() { if (dragging) { dragging = false; idleT = 0; } }
function onClick(e) {
  const t = e.target.closest('[data-paint],[data-paint-toggle],[data-lights],[data-doors],[data-top],[data-load-skip],[data-radio-play],[data-radio-next],[data-radio-prev],.rail a');
  if (!t || !root.contains(t)) { if (!e.target.closest('.pop')) closeMenu(); return; }
  if (t.matches('.rail a')) { e.preventDefault(); const el = document.querySelector(t.getAttribute('href')); if (el) target = clamp(el.getBoundingClientRect().top + scrollY - (el.id === 's-ignition' ? 0 : h * .12), 0, maxScroll); return; }
  if (t.hasAttribute('data-paint')) { paintUser = true; setPaint(t.getAttribute('data-paint')); closeMenu(); }
  else if (t.hasAttribute('data-paint-toggle')) { const open = ui.menu.hidden; ui.menu.hidden = !open; t.setAttribute('aria-expanded', String(open)); }
  else if (t.hasAttribute('data-lights')) setLights(!lightsOn);
  else if (t.hasAttribute('data-doors')) doorsUser = doorT > .5 ? 0 : 1;
  else if (t.hasAttribute('data-top')) target = 0;
  else if (t.hasAttribute('data-load-skip')) ui.loader.classList.add('done');
  else if (t.hasAttribute('data-radio-play')) { if (startAudio()) { if (!FunAudio.playing && FunAudio.station === 0) FunAudio.set(1); FunAudio.toggle(); radioLabel(); } }
  else if (t.hasAttribute('data-radio-next')) { if (startAudio()) { FunAudio.next(); if (!FunAudio.playing) FunAudio.play(); radioLabel(); } }
  else if (t.hasAttribute('data-radio-prev')) { if (startAudio()) { FunAudio.prev(); if (!FunAudio.playing) FunAudio.play(); radioLabel(); } }
}
function closeMenu() { if (ui.menu && !ui.menu.hidden) { ui.menu.hidden = true; root.querySelector('[data-paint-toggle]').setAttribute('aria-expanded', 'false'); } }
function onKey(e) { if (e.key === 'Escape') closeMenu(); }

/* ---------- lifecycle ---------- */
function init() {
  root = document.querySelector('[data-fun]'); canvas = root.querySelector('.stage');
  const q = (s) => root.querySelector(s);
  sections = [...root.querySelectorAll('.shot')].map((el) => ({ el, shot: SHOTS[el.dataset.shot] || SHOTS.ignition, label: el.dataset.label, side: el.classList.contains('shot-left') ? 1 : el.classList.contains('shot-right') ? -1 : 0 }));
  pending = [...root.querySelectorAll('.fcard')];
  if (reduce) { pending.forEach((c) => c.classList.add('in')); pending = []; }
  ui = {
    loader: q('[data-loader]'), loadBar: q('[data-load-bar]'), loadMsg: q('[data-load-msg]'), shot: q('[data-hud-shot]'), cls: q('[data-hud-class]'), progress: q('[data-progress]'),
    ticks: [...root.querySelectorAll('.rail a')], menu: q('[data-paint-menu]'), lights: q('[data-lights]'), doors: q('[data-doors]'),
    fps: q('[data-fps]'), tris: q('[data-tris]'), calls: q('[data-calls]'), cam: q('[data-cam]'),
    rName: q('[data-radio-name]'), rFreq: q('[data-radio-freq]'), rPlay: q('[data-radio-play]'), vol: q('[data-radio-vol]'), viz: q('.radio-viz'),
    name: (q('.hero-name') || {}).textContent || '', tag: 'Product Manager · AI & GenAI products',
    metrics: [...root.querySelectorAll('.figures li')].map((li) => ({ value: li.querySelector('b').textContent, label: li.querySelector('span').textContent }))
  };
  ui.vizCtx = ui.viz.getContext('2d');
  ui.vol.addEventListener('input', () => { if (audioReady) FunAudio.volume(ui.vol.value / 100); });
  const s = document.createElement('script'); s.src = '/assets/fun-audio.js'; s.async = true; document.body.appendChild(s);
  try {
    if (!window.WebGL2RenderingContext) throw new Error('no webgl2');
    buildScene();
  } catch (err) { gl = false; root.classList.add('no-gl'); ui.loader.classList.add('done'); pending.forEach((c) => c.classList.add('in')); pending = []; }
  const fontsReady = document.fonts ? Promise.race([document.fonts.load('700 40px Orbitron'), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
  if (gl) fontsReady.then(() => {
    // redraw canvas text once the display fonts are in
    billboard.material.map = billboardTex(ui.name, ui.tag);
    holos.forEach((p, i) => { p.material.map = holoTex(ui.metrics[i].value, ui.metrics[i].label); });
    loadCar();
  });
  inited = true;
}

window.FunMode = {
  state: () => ({ running, gl, cur: Math.round(cur), max: maxScroll, loaded: !!model, doors: +doorT.toFixed(2), holo: +holoT.toFixed(2), fps: Math.round(fpsS) }),
  start() {
    if (!inited) init();
    if (running) return;
    running = true; document.documentElement.style.scrollBehavior = 'auto';
    layout(); cur = target = scrollY; lastSet = -1;
    const hashEl = /^#s-[\w-]+$/.test(location.hash) && document.querySelector(location.hash);
    if (hashEl) { const y = hashEl.getBoundingClientRect().top + scrollY; scrollTo(0, y); cur = target = y; }
    if (document.fonts) document.fonts.ready.then(layout);
    setTimeout(layout, 900);
    addEventListener('resize', layout); addEventListener('wheel', onWheel, { passive: false });
    addEventListener('pointermove', onPointerMove); addEventListener('pointerdown', onPointerDown); addEventListener('pointerup', onPointerUp); addEventListener('keydown', onKey);
    root.addEventListener('click', onClick);
    last = performance.now(); raf = requestAnimationFrame(frame);
  },
  stop() {
    running = false; cancelAnimationFrame(raf); document.documentElement.style.scrollBehavior = '';
    removeEventListener('resize', layout); removeEventListener('wheel', onWheel);
    removeEventListener('pointermove', onPointerMove); removeEventListener('pointerdown', onPointerDown); removeEventListener('pointerup', onPointerUp); removeEventListener('keydown', onKey);
    root.removeEventListener('click', onClick);
    if (window.FunAudio) { FunAudio.suspend(); radioLabel(); }
  }
};
