/* الكيمياء والثعبان — النسخة ثلاثية الأبعاد (Three.js).
   هذا هو الكود المصدري، والملف game.js المجاور نسخة مجمّعة منه مع المكتبة:
   npx esbuild src/game.js --bundle --minify --format=iife --outfile=game.js */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const OTX = OT, $ = (s) => document.querySelector(s), { rand, pick, shuffle, clamp } = OTX;
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* لون البلاطة = عائلة العنصر */
const CAT = { nonmetal: ['لا فلز', '#1f86d6'], noble: ['غاز نبيل', '#8a4fd0'], alkali: ['فلز قلوي', '#d93652'], alkaline: ['فلز قلوي أرضي', '#c2338f'], metal: ['فلز', '#5b6f86'], metalloid: ['شبه فلز', '#0d8f86'] };
const ELS = window.OTWO_DATA.elements.map((e) => ({ ...e, fam: (CAT[e.cat] || CAT.metal)[0], color: (CAT[e.cat] || CAT.metal)[1] }));
const lerp = (a, b, t) => a + (b - a) * t, smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

/* ── التخزين ── */
const KEY = { free: 'ot_snake_best', mission: 'ot_snake_best_m' };
const best = (m) => { try { return +localStorage.getItem(KEY[m]) || 0; } catch (_) { return 0; } };
const setBest = (m, v) => { try { localStorage.setItem(KEY[m], v); } catch (_) {} };

/* ── الصوت ── */
let ac;
function note(f, d = .12, type = 'sine', v = .1, w = 0, f2 = 0) {
  if (OTX.sfx.muted) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + w; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02); } catch (_) {}
}
const snd = {
  tap: () => note(420, .05, 'triangle', .05), turn: () => note(250, .06, 'sine', .035, 0, 330),
  eat: (n) => { note(180, .12, 'sine', .14, 0, 420); const k = [0, 2, 4, 7, 9][n % 5]; note(523 * 2 ** (k / 12), .16, 'triangle', .1, .07); note(784 * 2 ** (k / 12), .2, 'triangle', .08, .15); },
  sad: () => { note(392, .26, 'sine', .1, 0, 340); note(311, .42, 'sine', .1, .22, 250); }, best: () => [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, .22, 'triangle', .1, i * .1)), tick: () => note(660, .07, 'triangle', .07), go: () => note(990, .2, 'triangle', .09),
};

/* ── المشهد ── */
const cv = $('#cv');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { location.replace('classic.html'); throw e; } // جهاز بلا WebGL: النسخة القديمة
let ratio = Math.min(devicePixelRatio || 1, 2);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .93;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, .5, 140);
const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .34;
const HAZE = '#bfe6c9'; scene.fog = new THREE.Fog(HAZE, 30, 78);
function canvasTex(w, h, fn, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
scene.background = canvasTex(8, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#7cc9e8'); q.addColorStop(.38, '#c9efe0'); q.addColorStop(.5, HAZE); q.addColorStop(1, HAZE); g.fillStyle = q; g.fillRect(0, 0, w, h); });
scene.add(new THREE.HemisphereLight('#e4f6ff', '#5d8a3e', .8));
const sun = new THREE.DirectionalLight('#ffe9bd', 3.1); sun.position.set(-9, 17, 5); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });

const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), CO = new THREE.Color();
function instances(geo, mat, list, shadow = true) { // list: [x,y,z,scale|[sx,sy,sz],rx,ry,rz,color]
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)); m.count = list.length;
  list.forEach((p, i) => { const s = p[3]; M4.compose(V.set(p[0], p[1], p[2]), Q.setFromEuler(E.set(p[4] || 0, p[5] || 0, p[6] || 0)), Array.isArray(s) ? S.set(...s) : S.setScalar(s)); m.setMatrixAt(i, M4); if (p[7]) m.setColorAt(i, CO.set(p[7])); });
  m.castShadow = shadow; m.receiveShadow = true; return m;
}
const rnd = (a, b) => a + Math.random() * (b - a);

/* نسيج العشب: خصل قصيرة بدرجات متقاربة */
function blades(g, x, y, w, h, n, cols) { for (let i = 0; i < n; i++) { g.strokeStyle = pick(cols); g.lineWidth = rnd(1, 2.4); const a = x + Math.random() * w, b = y + Math.random() * h; g.beginPath(); g.moveTo(a, b); g.lineTo(a + rnd(-3, 3), b - rnd(4, 9)); g.stroke(); } }
const meadowTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#5da24a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = pick(['#67ad5033', '#4f944433', '#77b85533']); g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(20, 80), 0, 7); g.fill(); } blades(g, 0, 0, w, h, 4200, ['#6cb253', '#4d9040', '#7dc05c', '#569b46']); });
meadowTex.wrapS = meadowTex.wrapT = THREE.RepeatWrapping; meadowTex.repeat.set(16, 16);
const meadow = new THREE.Mesh(new THREE.CircleGeometry(75, 48), std('#fff', { map: meadowTex, roughness: 1 })); meadow.rotation.x = -Math.PI / 2; meadow.position.y = -.32; meadow.receiveShadow = true; scene.add(meadow);

/* ── دوارق زجاجية عملاقة في الحديقة ── */
const lathe = (pts) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 36);
const G_FL = lathe([[0, 0], [.92, 0], [1, .1], [.96, .24], [.34, 1.55], [.3, 1.75], [.3, 2.2], [.4, 2.28], [.4, 2.36]]), G_LQ = lathe([[0, .06], [.86, .06], [.92, .16], [.62, .86], [0, .86]]);
const G_RD = lathe([[0, 0], [.5, .06], [.86, .36], [.98, .8], [.84, 1.24], [.5, 1.54], [.28, 1.66], [.28, 2.3], [.38, 2.4]]), G_RL = lathe([[0, .06], [.46, .1], [.8, .4], [.9, .82], [0, .82]]);
const glass = new THREE.MeshPhysicalMaterial({ color: '#eafff8', transparent: true, opacity: .3, roughness: .05, metalness: 0, envMapIntensity: 2.6, side: THREE.DoubleSide, depthWrite: false });
function flask(color, round) { const g = new THREE.Group(), l = new THREE.Mesh(round ? G_RL : G_LQ, std(color, { roughness: .2, emissive: color, emissiveIntensity: .3 })), b = new THREE.Mesh(round ? G_RD : G_FL, glass); l.castShadow = true; b.renderOrder = 3; g.add(l, b); return g; }

/* ── اللوحة والحديقة حولها: تُبنى حسب مقاس الشاشة ── */
let C = 11, R = 15, world = null, bubbles = [];
const wx = (x) => x - (C - 1) / 2, wz = (y) => y - (R - 1) / 2;
const G_ROCK = new THREE.DodecahedronGeometry(.5, 1); { const p = G_ROCK.attributes.position; for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); const n = 1 + .13 * Math.sin(V.x * 9 + V.y * 7) * Math.cos(V.z * 8); p.setXYZ(i, V.x * n, V.y * n, V.z * n); } G_ROCK.computeVertexNormals(); }
const G_BLADE = new THREE.ConeGeometry(.055, .6, 4); G_BLADE.translate(0, .3, 0);
const G_BUSH = new THREE.IcosahedronGeometry(1, 2); { const p = G_BUSH.attributes.position; for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); const n = 1 + .12 * Math.sin(V.x * 11) * Math.sin(V.y * 12 + 1) * Math.sin(V.z * 10 + 2) * 2; V.multiplyScalar(n); p.setXYZ(i, V.x, V.y, V.z); } G_BUSH.computeVertexNormals(); }
function buildWorld() {
  if (world) { scene.remove(world); world.traverse((o) => { if (o.isInstancedMesh) o.dispose(); if (o.userData.own) { o.geometry.dispose(); [].concat(o.material).forEach((m) => { m.map && m.map.dispose(); m.dispose(); }); } }); }
  world = new THREE.Group(); scene.add(world); bubbles = [];
  const px = 64, tex = canvasTex(C * px, R * px, (g) => { for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const o = (x + y) % 2; g.fillStyle = o ? '#94c74e' : '#7db63e'; g.fillRect(x * px, y * px, px, px); blades(g, x * px + 4, y * px + 10, px - 8, px - 12, 9, o ? ['#a5d45f', '#86bb43'] : ['#8dc44d', '#6fa834']); } });
  const side = std('#8a6239'), top = std('#fff', { map: tex, roughness: .95 }), slab = new THREE.Mesh(new THREE.BoxGeometry(C, .5, R), [side, side, top, side, side, side]);
  slab.position.y = -.25; slab.receiveShadow = true; slab.userData.own = true; world.add(slab);
  // سور من الصخور
  const rocks = [], hx = C / 2 + .42, hz = R / 2 + .42, rc = ['#d9c9a8', '#c4b592', '#b5aa93', '#cdb78e', '#a3a392'];
  const rock = (x, z) => rocks.push([x + rnd(-.06, .06), .05, z + rnd(-.06, .06), [rnd(.88, 1.12), rnd(.75, 1.15), rnd(.86, 1.08)], rnd(0, 3), rnd(0, 6), rnd(0, 3), pick(rc)]);
  for (let x = -hx; x <= hx + .01; x += (2 * hx) / Math.round(2 * hx / .74)) { rock(x, -hz); rock(x, hz); } for (let z = -hz + .74; z < hz - .3; z += .74) { rock(-hx, z); rock(hx, z); }
  world.add(instances(G_ROCK, std('#fff', { roughness: .92, flatShading: true }), rocks));
  // عشب وزهور وفطر وشجيرات خارج السور
  const out = (m0, m1) => { for (;;) { const x = rnd(-hx - m1, hx + m1), z = rnd(-hz - m1, hz + m1); if (Math.abs(x) > hx + m0 || Math.abs(z) > hz + m0) return [x, z]; } };
  const gr = []; for (let i = 0; i < 420; i++) { const [x, z] = out(.55, 7), n = 3; for (let k = 0; k < n; k++) gr.push([x + rnd(-.14, .14), -.32, z + rnd(-.14, .14), [1, rnd(.7, 1.6), 1], rnd(-.4, .4), rnd(0, 6), rnd(-.4, .4), pick(['#7cc255', '#5fa844', '#95d164', '#4f973e'])]); }
  world.add(instances(G_BLADE, std('#fff'), gr, false));
  const st = [], pe = [], ce = []; for (let i = 0; i < 64; i++) { const [x, z] = out(.7, 6), h = rnd(.3, .55), s = rnd(.8, 1.3), c = pick(['#ffffff', '#ffd84d', '#ff9ec0', '#b99cff']); st.push([x, -.32 + h / 2, z, [.035, h, .035], 0, 0, 0, '#4f973e']); for (let k = 0; k < 5; k++) { const a = k * 1.2566; pe.push([x + Math.cos(a) * .1 * s, -.32 + h, z + Math.sin(a) * .1 * s, [.095 * s, .035, .095 * s], 0, 0, 0, c]); } ce.push([x, -.3 + h, z, .06 * s, 0, 0, 0, c === '#ffd84d' ? '#d9791a' : '#ffc02e']); }
  const ball = new THREE.SphereGeometry(1, 10, 8), low = new THREE.SphereGeometry(1, 6, 4), cyl = new THREE.CylinderGeometry(1, 1, 1, 6); world.add(instances(cyl, std('#fff'), st, false), instances(low, std('#fff'), pe, false), instances(low, std('#fff'), ce, false));
  const bu = []; for (let i = 0; i < 46; i++) { const [x, z] = out(2.3, 15); if (z > hz + 1.2 && z < hz + 13 && Math.abs(x) < hx + 3) continue; const s = rnd(.6, 1.5), c = pick(['#4c9a48', '#3f8a45', '#63ad4f', '#377c45']); bu.push([x, s * .35, z, [s, s * .85, s], 0, rnd(0, 6), 0, c], [x + s * .8, s * .2, z + .2, s * .65, 0, rnd(0, 6), 0, c]); }
  for (let i = 0; i < 26; i++) { const a = rnd(3.3, 6.1), d = rnd(24, 40), s = rnd(3, 6); bu.push([Math.cos(a) * d, s * .3, Math.sin(a) * d, [s * 1.3, s, s * 1.3], 0, rnd(0, 6), 0, pick(['#58a558', '#4a9552', '#6db465'])]); }
  world.add(instances(G_BUSH, std('#fff', { flatShading: true }), bu));
  const mc = [], ms = [], md = [], dome = new THREE.SphereGeometry(1, 20, 10, 0, 6.3, 0, 1.7);
  for (let i = 0; i < 12; i++) { const [x, z] = out(.8, 3.6), s = rnd(.3, .6); ms.push([x, -.32 + s * .55, z, [s * .28, s * 1.1, s * .28]]); mc.push([x, -.32 + s * 1, z, [s, s * .75, s], 0, 0, 0, pick(['#e4483c', '#ef7a2f'])]); for (let k = 0; k < 5; k++) { const a = k * 1.3 + i, q = .6; md.push([x + Math.cos(a) * s * q, -.32 + s + s * .58, z + Math.sin(a) * s * q, [s * .13, s * .07, s * .13]]); } }
  world.add(instances(cyl, std('#fff3dc'), ms), instances(dome, std('#fff', { roughness: .45, side: THREE.DoubleSide }), mc), instances(ball, std('#fffaf0'), md, false));
  [[-hx + .9, -hz - 1.9, 1.15, '#2aa7ff', 0], [hx - .6, -hz - 2.2, 1.3, '#ff5e8a', 1], [.2, -hz - 3.6, 1.5, '#ffb81c', 0], [-hx - 2.2, -2, 1.35, '#a86bff', 1], [hx + 2.2, 1.5, 1.35, '#22c58b', 0], [-hx - 2.3, 4.2, 1.1, '#ff7a3c', 0], [hx + 2.4, -4.5, 1.2, '#2aa7ff', 1]].forEach(([x, z, s, c, r]) => {
    const f = flask(c, r); f.position.set(x, -.34, z); f.scale.setScalar(s); f.rotation.y = rnd(0, 6); world.add(f);
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(ball, bubMat); b.userData = { x, z, s, t: Math.random() }; world.add(b); bubbles.push(b); } });
  const q = Math.max(C, R) / 2 + 4; Object.assign(sun.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 45 }); sun.shadow.camera.updateProjectionMatrix();
}
const bubMat = new THREE.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: .75, roughness: .1 });

/* ═══ الثعبان ═══
   مسار المركز منحنيات ناعمة تمر بخلايا الحركة، والجسم أنبوب واحد متصل يُحسب كل إطار. */
const RAD = 14, PER = 7, MAXC = 19 * 17 + 6, MAXR = 1500;
const scales = (bump) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = bump ? '#777' : '#fff'; g.fillRect(0, 0, w, h);
  const n = 16, sw = w / n, sh = h / 10;
  for (let r = -1; r < 21; r++) for (let c = -1; c <= n; c++) { const x = (c + (r % 2 ? .5 : 0)) * sw, y = r * sh / 2; const q = g.createLinearGradient(0, y, 0, y + sh); if (bump) { q.addColorStop(0, '#fff'); q.addColorStop(1, '#333'); } else { q.addColorStop(0, '#fff'); q.addColorStop(1, '#d9cfc8'); } g.fillStyle = q; g.beginPath(); g.moveTo(x + sw / 2, y - 1); g.quadraticCurveTo(x + sw, y + sh / 2, x + sw / 2, y + sh); g.quadraticCurveTo(x, y + sh / 2, x + sw / 2, y - 1); g.fill(); if (!bump) { g.strokeStyle = 'rgba(90,40,20,.28)'; g.lineWidth = 1; g.stroke(); } }
  if (!bump) { // بقع السرج على الظهر (الظهر عند ربع المحيط)
    g.globalCompositeOperation = 'multiply'; for (const [rx, ry, col] of [[50, 74, '#7a3018'], [38, 60, '#c9583a']]) { g.fillStyle = col; g.beginPath(); g.ellipse(w * .25, h / 2, rx, ry, 0, 0, 7); g.fill(); }
    for (const x of [.02, .48]) { g.fillStyle = '#a34c2c'; g.beginPath(); g.ellipse(w * x, 8, 13, 24, 0, 0, 7); g.ellipse(w * x, h - 8, 13, 24, 0, 0, 7); g.fill(); } }
}, !bump);
const skin = scales(false), skinB = scales(true); for (const t of [skin, skinB]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
const bodyMat = new THREE.MeshPhysicalMaterial({ map: skin, bumpMap: skinB, bumpScale: 1.1, vertexColors: true, roughness: .42, clearcoat: .45, clearcoatRoughness: .35 });
const geo = new THREE.BufferGeometry(), VN = MAXR * (RAD + 1), pos = new Float32Array(VN * 3), nor = new Float32Array(VN * 3), col = new Float32Array(VN * 3), uv = new Float32Array(VN * 2), idx = new Uint32Array((MAXR - 1) * RAD * 6);
for (let r = 0, i = 0; r < MAXR - 1; r++) for (let a = 0; a < RAD; a++) { const p = r * (RAD + 1) + a, q = p + RAD + 1; idx[i++] = p; idx[i++] = p + 1; idx[i++] = q; idx[i++] = q; idx[i++] = p + 1; idx[i++] = q + 1; }
for (const [n, a, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['uv', uv, 2]]) geo.setAttribute(n, new THREE.BufferAttribute(a, s).setUsage(THREE.DynamicDrawUsage)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
const body = new THREE.Mesh(geo, bodyMat); body.frustumCulled = false; body.castShadow = body.receiveShadow = true; scene.add(body);
const SKIN = new THREE.Color('#ff9a4d'), CREAM = new THREE.Color('#fff0cf'), GREY = new THREE.Color('#b9a48e');
const COS = [], SIN = []; for (let a = 0; a <= RAD; a++) { COS.push(Math.cos(a / RAD * 6.28319)); SIN.push(Math.sin(a / RAD * 6.28319)); }

/* الرأس */
const head = new THREE.Group(), jaw = new THREE.Group(), eyes = []; scene.add(head);
{
  const sculpt = (low) => { const g = new THREE.SphereGeometry(1, 34, 24), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color('#ff8f42'), d = new THREE.Color('#b8451c');
    for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); const k = (V.z + 1) / 2, w = .5 * (1 - .4 * k * k + .16 * Math.sin(Math.min(1, k * 1.5) * Math.PI)), h = low ? .15 : .37 * (1 - .4 * k ** 1.6);
      let y = V.y * h; if (!low && V.y < 0) y *= .3; if (low && V.y > 0) y *= .1; p.setXYZ(i, V.x * w, y, V.z * .66 + .16);
      CO.copy(low || V.y < .02 ? CREAM : a); if (!low && V.y > .3) { const st = Math.abs(Math.abs(V.x) - .3 - (.5 - k) * .35); if (st < .11 && k < .82) CO.lerp(d, .85); } CO.toArray(c, i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g; };
  const hm = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .36, clearcoat: .6, clearcoatRoughness: .3 });
  const up = new THREE.Mesh(sculpt(false), hm), lo = new THREE.Mesh(sculpt(true), hm); up.castShadow = lo.castShadow = true;
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(.4, 24), std('#c23a4e', { roughness: .4, side: THREE.DoubleSide })); mouth.rotation.x = -Math.PI / 2; mouth.scale.set(.82, 1.2, 1); mouth.position.set(0, .02, .2);
  jaw.position.set(0, -.04, -.2); lo.position.z = .2; mouth.position.z = .38; jaw.add(lo, mouth); head.add(up, jaw);
  const white = std('#fffdf5', { roughness: .08, envMapIntensity: 1.5 }), black = std('#1a120c', { roughness: .05, envMapIntensity: 2 }), amber = std('#ffc22e', { roughness: .15 }), sp = new THREE.SphereGeometry(1, 22, 16), shine = new THREE.MeshBasicMaterial({ color: '#fff' }), lidM = hm.clone(); lidM.vertexColors = false; lidM.color.set('#e8712a');
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(.29 * s, .25, .2); const a = (m, r, x, y, z, k = 1) => { const q = new THREE.Mesh(sp, m); q.scale.set(r, r * k, r); q.position.set(x, y, z); e.add(q); return q; };
    a(white, .175, 0, 0, 0); a(amber, .128, .045 * s, .045, .035); a(black, .088, .075 * s, .078, .06, 1.15); a(shine, .03, .07 * s, .165, .05); const lid = a(lidM, .186, 0, .02, -.03); lid.visible = false; e.lid = lid; eyes.push(e); head.add(e);
    const n = new THREE.Mesh(sp, black); n.scale.setScalar(.022); n.position.set(.09 * s, .12, .76); head.add(n); }
}
const tongue = new THREE.Group(); { const m = std('#e0284a', { roughness: .35 }), b = (w, l, x, z, r) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, .025, l), m); q.position.set(x, 0, z); q.rotation.y = r; tongue.add(q); }; b(.06, .4, 0, .2, 0); b(.045, .2, .05, .47, .5); b(.045, .2, -.05, .47, -.5); tongue.position.set(0, .0, .7); head.add(tongue); }

/* سهمان على الأرض بجانب الرأس: أزرق = لمسة اليسار، برتقالي = لمسة اليمين */
const guide = new THREE.Group(); { const sh = new THREE.Shape(); [[0, .34], [.34, 0], [.13, 0], [.13, -.3], [-.13, -.3], [-.13, 0], [-.34, 0]].forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const g = new THREE.ShapeGeometry(sh);
  for (const [k, sd, c] of [['L', 1, '#1677d2'], ['R', -1, '#f2590f']]) { const w = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#fffaf0', toneMapped: false, transparent: true, depthWrite: false })), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, depthWrite: false })), a = new THREE.Group(); w.scale.setScalar(1.36); w.position.z = -.01; w.renderOrder = 1; m.renderOrder = 2; const f = new THREE.Group(); f.add(w, m); f.rotation.set(-Math.PI / 2, 0, -sd * Math.PI / 2); a.add(f); a.userData.sd = sd; guide.add(a); guide.userData[k] = a; } guide.userData.l = guide.userData.r = 0; guide.visible = false; scene.add(guide); }
let cells = [], len = 4, vis = 4, bands = [], bulges = [], travelled = 0, mood = 'ok', gape = 0, dead = 0;
const P0 = [0, 0], T0 = [0, 0];
function at(s, o) { // نقطة على المسار الناعم: s = البعد عن أول خلية
  const k = Math.max(1, Math.floor(s + .5)), t = s - (k - .5), n = cells.length, a = cells[Math.min(k - 1, n - 1)], b = cells[Math.min(k, n - 1)], c = cells[Math.min(k + 1, n - 1)];
  const u = 1 - t, m0x = (a.x + b.x) / 2, m0y = (a.y + b.y) / 2, m1x = (b.x + c.x) / 2, m1y = (b.y + c.y) / 2;
  o[0] = u * u * m0x + 2 * u * t * b.x + t * t * m1x; o[1] = u * u * m0y + 2 * u * t * b.y + t * t * m1y;
}
const A = [0, 0], B = [0, 0];
function poseSnake(alpha, time) {
  const s0 = 1.5 - alpha, L = Math.max(1.5, vis - .5), n = Math.min(MAXR, Math.ceil(L * PER) + 1), step = L / (n - 1); let vi = 0, ui = 0;
  const wob = (d) => .085 * Math.sin((travelled + alpha - d) * 1.9) * smooth(d / 1.5);
  for (let r = 0; r < n; r++) {
    const d = r * step, s = s0 + d; at(s, P0); at(s - .06 < .5 ? .5 : s - .06, A); at(s + .06, B);
    let tx = A[0] - B[0], tz = A[1] - B[1]; const m = Math.hypot(tx, tz) || 1; tx /= m; tz /= m; if (r === 0) { T0[0] = tx; T0[1] = tz; }
    const w = wob(d), x = wx(P0[0]) - tz * w, z = wz(P0[1]) + tx * w; // إزاحة جانبية: حركة التلوّي
    let rad = lerp(.33, .46, smooth(d / 1.2)); const e = L - d, tl = Math.min(2.6, L * .55); if (e < tl) rad *= Math.pow(Math.max(0, e / tl), .72) * .97 + .015;
    for (const b of bulges) rad += .16 * Math.exp(-((d - b.d) ** 2) / .16) * clamp(e / 1.5, 0, 1);
    const bi = Math.floor(d - 2.6), bf = d - 2.6 - bi, bd = bi >= 0 ? bands[bi] : null; CO.copy(SKIN); if (bd && bd.on > 0) CO.lerp(bd.c, .93 * bd.on * smooth(bf / .16) * smooth((1 - bf) / .16)); if (dead) CO.lerp(GREY, dead * .45);
    const cr = CO.r, cg = CO.g, cb = CO.b, cy = rad * .86;
    for (let a = 0; a <= RAD; a++) { const c = COS[a], q = SIN[a], sx = -tz * c, sz = tx * c; pos[vi] = x + sx * rad; pos[vi + 1] = cy + q * rad * .88; pos[vi + 2] = z + sz * rad; nor[vi] = sx; nor[vi + 1] = q; nor[vi + 2] = sz;
      const f = q < -.15 ? Math.min(1, (-.15 - q) * 2.4) : 0; col[vi] = lerp(cr, CREAM.r, f); col[vi + 1] = lerp(cg, CREAM.g, f); col[vi + 2] = lerp(cb, CREAM.b, f); vi += 3; uv[ui++] = a / RAD; uv[ui++] = d; }
  }
  geo.setDrawRange(0, (n - 1) * RAD * 6); for (const k of ['position', 'normal', 'color', 'uv']) { const t = geo.attributes[k]; t.clearUpdateRanges(); t.addUpdateRange(0, n * (RAD + 1) * t.itemSize); t.needsUpdate = true; }
  at(s0, P0); head.scale.setScalar(1.3); head.position.set(wx(P0[0]), .4 + Math.sin(time * 2.4) * .02, wz(P0[1])); head.rotation.y = Math.atan2(T0[0], T0[1]) + Math.sin((travelled + alpha) * 1.9) * .06;
  head.rotation.x = mood === 'sad' ? .16 : -gape * .22; jaw.rotation.x = .04 + gape * .62;
  const bl = (time % 3.7) < .13, shut = dead > .3 || bl; eyes.forEach((e) => { e.scale.y = shut ? .55 : 1; e.lid.visible = shut || mood === 'sad'; e.lid.scale.y = .186; e.lid.position.y = shut ? .05 : .075; e.lid.position.z = shut ? 0 : -.06; });
  const f = time % 1.9, fl = f < .5 && !dead ? Math.sin(f / .5 * Math.PI) : 0; tongue.visible = fl > .04 && gape < .25; tongue.scale.set(1, 1, Math.max(.05, fl)); tongue.rotation.x = Math.sin(time * 38) * .22 * fl;
}

/* ═══ بلاطات العناصر ═══ */
const G_TILE = new RoundedBoxGeometry(.98, .98, .3, 4, .11), G_FACE = new THREE.PlaneGeometry(.92, .92), G_RING = new THREE.RingGeometry(.4, .52, 40), tileCache = {};
function tileMats(el, showZ) {
  const k = el.sym + showZ; if (tileCache[k]) return tileCache[k];
  const t = canvasTex(256, 256, (g) => { g.fillStyle = el.color; g.beginPath(); g.roundRect(6, 6, 244, 244, 30); g.fill(); const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, 'rgba(255,255,255,.2)'); q.addColorStop(.45, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fill(); g.textAlign = 'center'; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowOffsetY = 5; g.font = `900 ${el.sym.length > 1 ? 142 : 168}px "Alan Sans", sans-serif`; g.fillText(el.sym, 128, showZ ? 200 : 182); if (showZ) { g.shadowOffsetY = 3; g.font = '800 50px "Alan Sans", sans-serif'; g.textAlign = 'left'; g.fillText(el.z, 24, 60); } });
  return tileCache[k] = { box: new THREE.MeshPhysicalMaterial({ color: el.color, roughness: .5 }), face: new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }) };
}
const items = [];
function addItem(p, el, showZ) {
  const g = new THREE.Group(), m = tileMats(el, showZ), b = new THREE.Mesh(G_TILE, m.box), f = new THREE.Mesh(G_FACE, m.face); b.castShadow = true; f.position.z = .154; const t = new THREE.Group(); t.add(b, f);
  const ring = new THREE.Mesh(G_RING, new THREE.MeshBasicMaterial({ color: el.color, transparent: true, opacity: .7 })); ring.rotation.x = -Math.PI / 2; ring.position.y = .02; g.add(t, ring); g.position.set(wx(p.x), 0, wz(p.y)); scene.add(g); const it = { ...p, el, g, t, ring, age: -Math.random() * .25, out: 0 }; items.push(it); return it;
}
function dropItem(it) { it.gone = true; it.out = .001; }
function clearItems() { while (items.length) { const i = items.pop(); scene.remove(i.g); i.ring.material.dispose(); } }
const live = () => items.filter((i) => !i.gone);

/* ── جسيمات ── */
const PN = 150, parts = [], pmesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.1, 0), new THREE.MeshStandardMaterial({ roughness: .3 }), PN); pmesh.frustumCulled = false; pmesh.count = 0; pmesh.setColorAt(0, CO.set('#fff')); scene.add(pmesh);
function burst(x, z, colors, n = 22, pw = 1) { if (CALM) return; for (let i = 0; i < n && parts.length < PN; i++) { const a = Math.random() * 6.28, v = rnd(1.2, 3.6) * pw; parts.push({ x, y: .6, z, vx: Math.cos(a) * v, vy: rnd(3, 6.5) * pw, vz: Math.sin(a) * v, r: rnd(.6, 1.5), a: Math.random() * 6, l: rnd(.6, 1.1), t: 0, c: new THREE.Color(pick(colors)) }); } }
function stepParts(dt) { let n = 0; for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.l) { parts.splice(i, 1); continue; } p.vy -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .08) { p.y = .08; p.vy *= -.4; p.vx *= .7; p.vz *= .7; } p.a += dt * 7; }
  for (const p of parts) { M4.compose(V.set(p.x, p.y, p.z), Q.setFromEuler(E.set(p.a, p.a * .7, 0)), S.setScalar(p.r * (1 - p.t / p.l))); pmesh.setMatrixAt(n, M4); pmesh.setColorAt(n++, p.c); } pmesh.count = n; if (n) { pmesh.instanceMatrix.needsUpdate = true; pmesh.instanceColor.needsUpdate = true; } }

/* ═══ الكاميرا ═══ */
let W = 1, H = 1, view = 0, goalView = 0; const game = { p: new THREE.Vector3(), t: new THREE.Vector3(0, 0, 0), ox: 0, oy: 0 }, look = new THREE.Vector3();
function area() { // المستطيل المتاح للوحة بين عناصر الواجهة
  const land = W > H && H <= 600, top = $('.bar').getBoundingClientRect(), low = $('.pad').getBoundingClientRect(); if (land) return { x0: 216, x1: W - 272, y0: 6, y1: H - 4 };
  return { x0: 4, x1: W - 4, y0: top.bottom + 8, y1: low.top - 4 };
}
function fit() {
  const a = area(), pitch = 1.08, corners = []; for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [0, .5]) corners.push(new THREE.Vector3(x * (C / 2 + .8), y, z * (R / 2 + .8)));
  cam.clearViewOffset(); cam.aspect = W / H; cam.updateProjectionMatrix(); let lo = 6, hi = 90, bx;
  for (let i = 0; i < 26; i++) { const d = (lo + hi) / 2; cam.position.set(0, Math.sin(pitch) * d, Math.cos(pitch) * d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); bx = [1e9, 1e9, -1e9, -1e9]; for (const c of corners) { V.copy(c).project(cam); const x = (V.x + 1) / 2 * W, y = (1 - V.y) / 2 * H; bx = [Math.min(bx[0], x), Math.min(bx[1], y), Math.max(bx[2], x), Math.max(bx[3], y)]; } if (bx[2] - bx[0] > a.x1 - a.x0 || bx[3] - bx[1] > a.y1 - a.y0) lo = d; else hi = d; }
  game.p.copy(cam.position); game.ox = (bx[0] + bx[2]) / 2 - (a.x0 + a.x1) / 2; game.oy = (bx[1] + bx[3]) / 2 - (a.y0 + a.y1) / 2;
}
function resize() { W = innerWidth; H = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); fit(); }
function boardFor() { const a = area(), r = clamp((a.x1 - a.x0) / (a.y1 - a.y0), .4, 2.4); const c = clamp(Math.round(Math.sqrt(160 * r * .86)), 9, 17), q = clamp(Math.round(160 / c), 9, 17); if (c !== C || q !== R || !world) { C = c; R = q; buildWorld(); } }
const MP = new THREE.Vector3();
function moveCam(dt, time) {
  view += (goalView - view) * (CALM ? 1 : 1 - Math.exp(-dt * 3.2)); if (Math.abs(goalView - view) < .0005) view = goalView; const k = smooth(view), an = CALM ? .5 : .55 + Math.sin(time * .13) * .75, land = W > H, d = land ? 14 : 22;
  MP.set(Math.sin(an) * d, land ? 7.6 : 11.5, Math.cos(an) * d); cam.position.lerpVectors(MP, game.p, k); look.set(0, lerp(.4, 0, k), 0); cam.lookAt(look);
  const far = cam.position.length(); scene.fog.near = far + 7; scene.fog.far = far + 48;
  cam.setViewOffset(W, H, lerp(land ? W * .2 : 0, game.ox, k), lerp(land ? 0 : H * .16, game.oy, k), W, H);
}

/* ═══ قواعد اللعب ═══ */
let mode = 'mission', state = 'menu', dir, queue = [], alpha = 0, speed, score = 0, hearts = 3, got = [], target = null, pend = null, cnt = 0, cntT = 0, endT = 0, eaten = 0, lastT = null;
const DV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
const busy = (x, y) => cells.slice(0, len + 1).some((c) => c.x === x && c.y === y) || live().some((i) => i.x === x && i.y === y);
function spot() { const h = cells[0]; for (let i = 0; i < 300; i++) { const x = rand(C), y = rand(R), near = Math.abs(x - h.x) + Math.abs(y - h.y); if (busy(x, y) || (i < 200 && (near < 4 || live().some((k) => Math.abs(k.x - x) < 2 && Math.abs(k.y - y) < 2)))) continue; return { x, y }; } return null; }
const put = (el) => { const p = spot(); if (p) addItem(p, el, mode === 'free'); return !!p; };
function newGoal() {
  live().forEach(dropItem); const pool = shuffle(ELS.filter((e) => !target || e.sym !== target.sym)); target = pool[0]; const byZ = got.length % 3 === 2;
  if (!put(target)) return finish(); pool.slice(1, 4).forEach(put);
  const g = $('#goal'); g.innerHTML = byZ ? `التقط العنصر الذي عدده الذري<b>${target.z}</b>` : `التقط رمز العنصر<b>${target.ar}</b>`; g.classList.remove('new'); void g.offsetWidth; g.classList.add('new');
}
function fillFree() { while (live().length < 3) { const used = live().map((i) => i.el.sym); if (!put(pick(ELS.filter((e) => !used.includes(e.sym))))) break; } }
function start(m) {
  mode = m; clearItems(); show('hud'); $('#goal').style.display = m === 'mission' ? '' : 'none'; $('#hearts').hidden = m !== 'mission'; $('#sB').style.display = m === 'mission' ? 'none' : '';
  $('#goal').innerHTML = 'التقط رمز العنصر<b>…</b>'; W = innerWidth; H = innerHeight; boardFor(); resize(); goalView = 1;
  const y = R >> 1, x = C >> 1; cells = []; for (let i = 0; i < 9; i++) cells.push({ x: x - i, y }); len = vis = 5; bands = []; bulges = []; travelled = 0; mood = 'ok'; dead = 0; gape = 0; dir = 'right'; queue = []; alpha = 0; score = 0; hearts = 3; got = []; eaten = 0; target = null; pend = null; speed = 330;
  $('#info').innerHTML = 'المس يمين الشاشة أو يسارها ليلف الثعبان، أو استخدم الأسهم.'; m === 'mission' ? newGoal() : fillFree(); hud(); countdown(1.1);
}
function countdown(wait = .1) { state = 'count'; cnt = 4; cntT = -wait; }
function turn(d) { if (state !== 'play' && state !== 'count') return; const last = queue.length ? queue[queue.length - 1] : dir; if (d === last || d === OPP[last] || queue.length > 1) return; queue.push(d); snd.turn(); }
function tick() {
  if (pend) eat(); if (state !== 'play') return; if (queue.length) dir = queue.shift();
  const h = cells[0], n = { x: h.x + DV[dir][0], y: h.y + DV[dir][1] }, hit = n.x < 0 || n.y < 0 || n.x >= C || n.y >= R || cells.slice(0, len - 1).some((c) => c.x === n.x && c.y === n.y);
  cells.unshift(n); travelled++; while (cells.length > len + 8) cells.pop();
  if (hit) { state = 'crash'; endT = 0; return; } pend = live().find((i) => i.x === n.x && i.y === n.y) || null;
}
function eat() {
  const it = pend; pend = null; if (!it) return; it.gone = true; it.out = 1; const el = it.el, X = wx(it.x), Z = wz(it.y);
  if (mode === 'mission' && el.sym !== target.sym) { hearts--; mood = 'sad'; setTimeout(() => { if (!dead) mood = 'ok'; }, 1100); snd.sad(); burst(X, Z, ['#9aa39a', '#c9cfc4'], 10, .6); info(el, false); hud(); if (hearts <= 0) return finish(); const others = shuffle(ELS.filter((e) => !live().some((i) => i.el.sym === e.sym))); put(others[0]); return; }
  eaten++; len++; got.push(el); score += mode === 'mission' ? 100 : el.z * 10; speed = Math.max(180, 330 - eaten * 6); const b = { c: new THREE.Color(el.color), on: 0 }; bands.push(b); bulges.push({ d: .2, to: 2.6 + bands.length - .5, b });
  snd.eat(eaten); burst(X, Z, [el.color, '#fff', '#ffd84d']); info(el, true); hud(true); mode === 'mission' ? newGoal() : fillFree();
}
function finish() { state = 'end'; endT = 0; dead = 0; mood = 'sad'; goalView = 1; snd.sad(); }
function results() {
  const rec = score > best(mode); if (rec) { setBest(mode, score); snd.best(); OTX.confetti(60); } const seen = [...new Map(got.map((e) => [e.sym, e])).values()].sort((a, b) => a.z - b.z);
  panel(`<h2>${rec ? 'رقم قياسي جديد!' : 'انتهت الجولة'}</h2><div class="res"><div><b>${score}</b>النقاط</div><div><b>${got.length}</b>${mode === 'mission' ? 'إجابات صحيحة' : 'عناصر'}</div><div><b>${best(mode)}</b>أفضل نتيجة</div></div>${seen.length ? `<p>العناصر التي جمعتها</p><div class="got">${seen.map((e) => `<span class="sym" style="background:${e.color}">${e.sym}</span>`).join('')}</div>` : '<p>لم تجمع عناصر هذه المرة. جرّب مرة أخرى!</p>'}`, [['العب مجددًا', () => start(mode), 1], ['القائمة', toMenu]], true);
}

/* ═══ الواجهة ═══ */
const ic = (d, w = 2.6) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = { on: ic('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500H4ZM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>'), off: ic('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500H4ZM16 9.500l5 5M21 9.500l-5 5"/>'), help: ic('<path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.200-1.500 2.300M12 18.500h.01"/>'), pause: ic('<path d="M8.500 6v12M15.500 6v12"/>', 3.6) };
const show = (id) => ['menu', 'hud', 'pop'].forEach((k) => $('#' + k).classList.toggle('on', k === id || (id === 'pop' && k === 'hud' && state !== 'menu')));
function panel(html, btns, two) { $('#panel').innerHTML = html + `<div class="acts${two ? ' two' : ''}"></div>`; for (const [t, fn, main] of btns) { const b = document.createElement('button'); b.className = 'btn ' + (main ? 'main' : 'tile'); b.textContent = t; b.onclick = () => { snd.tap(); fn(); }; $('#panel .acts').appendChild(b); } if (state === 'menu') { $('#pop').classList.add('on'); } else show('pop'); }
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 21C5 15.500 2.500 12 2.500 8.300 2.500 5.300 4.800 3 7.600 3 9.400 3 11 3.900 12 5.400 13 3.900 14.600 3 16.400 3c2.800 0 5.100 2.300 5.100 5.300C21.500 12 19 15.500 12 21Z"/></svg>'; $('#hearts').innerHTML = HEART.repeat(3);
function hud(bump) { const s = $('#sScore'); s.textContent = score; $('#sBest').textContent = Math.max(best(mode), score); if (bump) { s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump'); } [...$('#hearts').children].forEach((h, i) => h.classList.toggle('off', i >= hearts)); }
function info(el, ok) { const n = $('#info'); n.innerHTML = `<div class="t"><span class="sym" style="background:${el.color}">${el.sym}</span><div>${ok ? '' : '<span class="no">هذا</span> '}<b>${el.ar}</b><div class="ltr">${el.en}</div></div></div><div>العدد الذري ${el.z}، ${el.fam}</div>`; n.classList.remove('new'); void n.offsetWidth; n.classList.add('new'); }
function help() { panel('<h2>كيف ألعب؟</h2><p><b>مهمة العناصر:</b> اقرأ اسم العنصر أو عدده الذري، ثم التقط رمزه الصحيح. لديك 3 محاولات خاطئة.</p><p><b>لعب حر:</b> التقط ما تشاء. نقاط كل عنصر = عدده الذري × 10.</p><p><b>التحكم:</b> المس النصف الأيمن من الشاشة ليلف الثعبان إلى يمينه، والأيسر إلى يساره. السهمان بجانب رأسه يوضحان الاتجاه.</p><p>لون البلاطة يدل على عائلة العنصر، ويبقى حلقةً على جسم الثعبان. لا تصطدم بالصخور ولا بجسمك!</p>', [['فهمت', () => $('#pop').classList.remove('on'), 1]]); }
function pause() { if (state !== 'play' && state !== 'count') return; state = 'pause'; $('#count').innerHTML = ''; const draw = () => panel('<h2>إيقاف مؤقت</h2>', [['متابعة', () => { show('hud'); countdown(); }, 1], ['ابدأ من جديد', () => start(mode)], [OTX.sfx.muted ? 'تشغيل الصوت' : 'كتم الصوت', () => { OTX.sfx.toggle(); draw(); }], ['القائمة', toMenu]]); draw(); }
function toMenu() {
  state = 'menu'; goalView = 0; clearItems(); $('#count').innerHTML = ''; $('#mSnd').innerHTML = OTX.sfx.muted ? I.off : I.on;
  $('#bM').textContent = best('mission') ? `أفضل نتيجة: ${best('mission')}` : 'اقرأ الاسم والتقط رمزه الصحيح'; $('#bF').textContent = best('free') ? `أفضل نتيجة: ${best('free')}` : 'اجمع ما تشاء وتعرّف على العناصر'; show('menu');
  // ثعبان العرض يتجوّل في حلقة حول الوسط
  loop = []; const a = Math.max(1, (C >> 1) - 2), b = Math.min(C - 2, (C >> 1) + 2), c = Math.max(1, (R >> 1) - 3), d = Math.min(R - 2, (R >> 1) + 3); for (let x = a; x < b; x++) loop.push({ x, y: c }); for (let y = c; y < d; y++) loop.push({ x: b, y }); for (let x = b; x > a; x--) loop.push({ x, y: d }); for (let y = d; y > c; y--) loop.push({ x: a, y });
  li = 14; cells = []; for (let i = 0; i < 26; i++) cells.push(loop[(li - i + loop.length * 2) % loop.length]); len = vis = 13; bulges = []; bands = shuffle(ELS).slice(0, 8).map((e) => ({ c: new THREE.Color(e.color), on: 1 })); dead = 0; mood = 'ok'; gape = 0; alpha = 0; speed = 300; mode = 'free';
  const mx = (a + b) / 2, my = (c + d) / 2; shuffle(ELS.filter((e) => ['Na', 'O', 'He', 'Ca', 'Fe', 'Si'].includes(e.sym) || ELS.length < 10)).slice(0, 2).forEach((e, i) => addItem({ x: mx + [-.35, .35][i], y: my + [-1.2, 1][i] }, e, true));
}
let loop = [], li = 0;

/* ── التحكم ── */
// لمس النصف الأيمن من الشاشة = يلف الثعبان إلى يمينه، والنصف الأيسر = إلى يساره
const CW = ['up', 'right', 'down', 'left'];
function steer(right) { if (state !== 'play' && state !== 'count') return; const last = queue.length ? queue[queue.length - 1] : dir; turn(CW[(CW.indexOf(last) + (right ? 1 : 3)) % 4]); const f = $(right ? '#tR' : '#tL'); f.classList.remove('hit'); void f.offsetWidth; f.classList.add('hit'); guide.userData[right ? 'r' : 'l'] = 1; }
addEventListener('pointerdown', (e) => { if (e.target.closest('button,.panel')) return; steer(e.clientX > W / 2); });
const ARW = { up: 'm5 15 7-7 7 7', down: 'm5 9 7 7 7-7', left: 'm15 5-7 7 7 7', right: 'm9 5 7 7-7 7' };
document.querySelectorAll('#pad button').forEach((b) => { b.innerHTML = ic(`<path d="${ARW[b.dataset.d]}"/>`, 3.6); b.addEventListener('pointerdown', (e) => { e.preventDefault(); turn(b.dataset.d); }); });
addEventListener('keydown', (e) => { const d = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (d) { e.preventDefault(); turn(d); } else if (e.key === 'Escape' || (e.key === ' ' && state === 'play')) { e.preventDefault(); pause(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
$('#goM').onclick = () => { snd.go(); start('mission'); }; $('#goF').onclick = () => { snd.go(); start('free'); }; $('#bPause').onclick = () => { snd.tap(); pause(); }; $('#mHelp').innerHTML = I.help; $('#mHelp').onclick = () => { snd.tap(); help(); }; $('#bPause').innerHTML = I.pause; $('#mSnd').onclick = () => { $('#mSnd').innerHTML = OTX.sfx.toggle() ? I.off : I.on; };
addEventListener('resize', resize); addEventListener('contextmenu', (e) => e.preventDefault());

/* ═══ الحلقة ═══ */
let last = 0, slow = 0, frames = 0, T = 0;
function frame(now) {
  requestAnimationFrame(frame); $('#hud').classList.toggle('ready', state === 'count'); const raw = (now - last) / 1000; last = now; const dt = Math.min(.05, raw); if (raw < .5) T += dt;
  // تخفيف الجودة تلقائياً على الأجهزة الضعيفة
  if (raw < .3 && !document.hidden) { slow = slow * .96 + raw * .04; if (++frames > 90 && slow > .027) { frames = 0; slow = .016; if (ratio > 1) { ratio = Math.max(1, ratio - .5); resize(); } else if (sun.castShadow && sun.shadow.mapSize.x > 600) { sun.shadow.mapSize.set(512, 512); sun.shadow.map && sun.shadow.map.dispose(); sun.shadow.map = null; } } }
  if (state === 'menu') { alpha += dt * 1000 / speed; while (alpha >= 1) { alpha--; li = (li + 1) % loop.length; cells.unshift(loop[li]); cells.length = 26; travelled++; } }
  else if (state === 'play') { alpha += dt * 1000 / speed; if (pend && alpha > .72) eat(); while (alpha >= 1 && state === 'play') { alpha--; tick(); } }
  else if (state === 'count') { cntT += dt; if (cntT >= 0) { cntT -= .6; cnt--; if (cnt > 0) { $('#count').innerHTML = `<span>${cnt}</span>`; snd.tick(); } else { $('#count').innerHTML = ''; snd.go(); state = 'play'; } } }
  else if (state === 'crash') { if (alpha < .52) alpha = Math.min(.52, alpha + dt * 1000 / speed); else { at(1.5 - alpha, P0); burst(wx(P0[0]), wz(P0[1]), ['#ffd84d', '#fff', '#e9e2d2'], 16, .8); finish(); dead = .01; } }
  else if (state === 'end') { endT += dt; if (dead) dead = Math.min(1, dead + dt * 2); if (endT > 1.3) { state = 'over'; results(); } }
  vis += (len - vis) * Math.min(1, dt * 7);
  for (let i = bulges.length - 1; i >= 0; i--) { const b = bulges[i]; b.d += dt * 8; if (b.d >= Math.min(b.to, vis - .8)) { b.b.go = true; bulges.splice(i, 1); } } for (const b of bands) if (b.go && b.on < 1) b.on = Math.min(1, b.on + dt * 4);
  let near = 0; if (state === 'play') { const h = head.position; for (const i of items) if (!i.gone) { const dx = i.g.position.x - h.x, dz = i.g.position.z - h.z, d = Math.hypot(dx, dz); if (d < 2.3 && dx * T0[0] + dz * T0[1] > d * .8) near = 1; } } gape += (near - gape) * Math.min(1, dt * 13);
  if (cells.length) poseSnake(alpha, T);
  for (let i = items.length - 1; i >= 0; i--) { const it = items[i]; it.age += dt; if (it.gone) { it.out += dt * 6; if (it.out >= 1) { scene.remove(it.g); it.ring.material.dispose(); items.splice(i, 1); continue; } } const a = clamp(it.age / .45, 0, 1), pop = a <= 0 ? 0 : 1 + 2.7 * (a - 1) ** 3 + 1.7 * (a - 1) ** 2, s = Math.max(.001, pop * (1 - it.out)); it.g.scale.setScalar(s); it.t.position.y = .74 + Math.sin(T * 2.3 + it.x) * .07; it.t.rotation.set(lerp(-.28, -.72, view), Math.sin(T * 1.5 + it.y) * .2 + (1 - view) * Math.atan2(cam.position.x - it.g.position.x, cam.position.z - it.g.position.z), 0, 'YXZ'); it.t.scale.setScalar(lerp(1, 1.16, view)); it.ring.scale.setScalar(1 + .12 * Math.sin(T * 4 + it.x)); }
  for (const b of bubbles) { const u = b.userData; u.t += dt * .35; if (u.t > 1) u.t -= 1; b.position.set(u.x + Math.sin(u.t * 14 + u.x) * .1, u.s * (1 + u.t * 2.2), u.z); b.scale.setScalar(.1 * u.s * Math.sin(u.t * Math.PI)); }
  guide.visible = state === 'play' || state === 'count'; if (guide.visible) { const u = guide.userData; guide.position.set(head.position.x, .05, head.position.z); guide.rotation.y = head.rotation.y; for (const [k, v] of [['L', 'l'], ['R', 'r']]) { u[v] = Math.max(0, u[v] - dt * 3.5); const a = u[k]; a.position.set(a.userData.sd * (1.22 + .06 * Math.sin(T * 5) + u[v] * .3), 0, .1); a.scale.setScalar(1 + u[v] * .5); } }
  stepParts(dt); moveCam(dt, T); renderer.render(scene, cam);
}
Promise.race([Promise.all([document.fonts.load('900 40px "Alan Sans"', 'Na'), document.fonts.load('900 40px "Alan Sans"', 'ذهب')]), new Promise((r) => setTimeout(r, 2500))]).catch(() => {}).then(() => { W = innerWidth; H = innerHeight; boardFor(); resize(); toMenu(); requestAnimationFrame((t) => { last = t; frame(t); }); });
window.__snake = { get s() { return { state, alpha, dir, cells: cells.slice(0, len), len, C, R, score, hearts, target: target && target.sym, items: live().map((i) => ({ x: i.x, y: i.y, sym: i.el.sym })), got: got.length, view }; }, turn, info: () => renderer.info.render };
