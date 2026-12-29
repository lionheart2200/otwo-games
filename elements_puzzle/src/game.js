/* ترتيب العناصر — النسخة ثلاثية الأبعاد (Three.js). هذا هو الكود المصدري، والملف game.js المجاور نسخة مجمّعة منه مع المكتبة:
   npx esbuild src/game.js --bundle --minify --format=iife --outfile=game.js */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const OTX = OT, $ = (s) => document.querySelector(s), { pick, shuffle, clamp } = OTX, rnd = (a, b) => a + Math.random() * (b - a);
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ELS = window.OTWO_DATA.elements.slice().sort((a, b) => a.z - b.z);
const CAT = { nonmetal: ['لا فلز', '#1b75c4'], noble: ['غاز نبيل', '#7a42c4'], alkali: ['فلز قلوي', '#c42c49'], alkaline: ['فلز قلوي أرضي', '#ab2a7d'], metal: ['فلز انتقالي', '#46596f'], metalloid: ['شبه فلز', '#0a7f77'] };
const fam = (e) => e.sym === 'Al' ? 'فلز' : CAT[e.cat][0], fcol = (e) => CAT[e.cat][1];
const LEVELS = { 3: { t: 'سهل', base: 1000, mix: 90 }, 4: { t: 'متوسط', base: 3000, mix: 220 }, 5: { t: 'صعب', base: 6000, mix: 420 } };
const lerp = (a, b, t) => a + (b - a) * t, smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const best = (n) => { try { return +localStorage.getItem('ot_puzzle_best_' + n) || 0; } catch (_) { return 0; } }, setBest = (n, v) => { try { localStorage.setItem('ot_puzzle_best_' + n, v); } catch (_) {} };

/* ── الصوت: نقرات خشب وزجاج ── */
let ac;
function note(f, d = .12, type = 'sine', v = .1, w = 0, f2 = 0) {
  if (OTX.sfx.muted) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + w; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02); } catch (_) {}
}
const snd = { tap: () => note(420, .05, 'triangle', .05), slide: () => { note(240, .07, 'triangle', .11, 0, 130); note(900, .03, 'sine', .035, .06); }, no: () => note(160, .1, 'sine', .08, 0, 120), ok: (z) => { note(660 + z * 14, .16, 'sine', .08, .05); note(990 + z * 21, .22, 'sine', .06, .11); }, win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, .26, 'triangle', .1, i * .1)), hint: () => { note(784, .12, 'sine', .08); note(1047, .16, 'sine', .08, .1); } };

/* ── المشهد ── */
const cv = $('#cv'); let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { location.replace('classic.html'); throw e; }
let ratio = Math.min(devicePixelRatio || 1, 2);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .9; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .5, 120); scene.background = new THREE.Color('#8fc2d1');
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .4;
scene.add(new THREE.HemisphereLight('#f2f8ff', '#8a7a6a', .9));
const sun = new THREE.DirectionalLight('#ffe6b8', 2.9); sun.position.set(-7, 14, -5); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -.0005; sun.shadow.normalBias = .02; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 36 }); scene.add(sun, sun.target);
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
function tex(w, h, fn, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const grain = (g, w, h, cols, n) => { for (let i = 0; i < n; i++) { g.strokeStyle = pick(cols); g.lineWidth = rnd(.6, 2.6); const y = rnd(0, h), a = rnd(2, 9), p = rnd(0, 6); g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x / w * 6.283 + p) * a); g.stroke(); } };

/* مكتب خشبي أزرق عليه ضوء النافذة */
const deskT = tex(1024, 1024, (g, w, h) => {
  const n = 5, ph = h / n; for (let i = 0; i < n; i++) { g.fillStyle = ['#5f9cb2', '#5795ab', '#66a3b8', '#5b99af', '#629fb4'][i]; g.fillRect(0, i * ph, w, ph); g.save(); g.beginPath(); g.rect(0, i * ph, w, ph); g.clip(); g.translate(0, i * ph); grain(g, w, ph, ['rgba(255,255,255,.12)', 'rgba(50,95,115,.13)', 'rgba(255,255,255,.07)'], 34); g.restore(); g.fillStyle = 'rgba(30,65,85,.55)'; g.fillRect(0, i * ph - 2, w, 4); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, i * ph + 2, w, 2); } });
deskT.wrapS = deskT.wrapT = THREE.RepeatWrapping; deskT.repeat.set(5, 5);
const desk = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), std('#fff', { map: deskT, roughness: .6 })); desk.rotation.x = -Math.PI / 2; desk.rotation.z = .12; desk.position.y = -.3; desk.receiveShadow = true; scene.add(desk);
const lightT = tex(512, 512, (g, w) => { g.filter = 'blur(9px)'; g.fillStyle = '#ffeec2'; for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { g.save(); g.transform(1, .12, -.42, 1, 170, 0); g.fillRect(50 + c * 130, 40 + r * 140, 112, 122); g.restore(); } });
for (const [x, z, s] of [[-4.5, -7.5, 9], [5, 6.5, 10]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: lightT, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, -.29, z); scene.add(m); }

const woodT = tex(1024, 256, (g, w, h) => { g.fillStyle = '#8a5230'; g.fillRect(0, 0, w, h); grain(g, w, h, ['rgba(60,28,12,.32)', 'rgba(190,122,72,.28)', 'rgba(50,22,8,.22)', 'rgba(214,150,96,.16)'], 130); for (const [x, y] of [[300, 90], [790, 170]]) for (let r = 22; r > 3; r -= 4) { g.strokeStyle = `rgba(50,22,8,${.5 - r / 70})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r * 2.2, r * .7, 0, 0, 7); g.stroke(); } }); woodT.wrapS = woodT.wrapT = THREE.RepeatWrapping;
const wood = new THREE.MeshPhysicalMaterial({ map: woodT, roughness: .5, clearcoat: .35, clearcoatRoughness: .4 }), brass = std('#e3ad45', { metalness: .85, roughness: .28, envMapIntensity: 2.2 });

/* أدوات على المكتب */
const lathe = (p) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 40);
const glass = new THREE.MeshPhysicalMaterial({ color: '#f2ffff', transparent: true, opacity: .28, roughness: .04, envMapIntensity: 3, side: THREE.DoubleSide, depthWrite: false });
const G_FL = lathe([[0, 0], [.92, 0], [1, .1], [.96, .24], [.34, 1.55], [.3, 1.75], [.3, 2.2], [.4, 2.28], [.4, 2.36]]), G_LQ = lathe([[0, .06], [.86, .06], [.92, .16], [.6, .92], [0, .92]]), G_RD = lathe([[0, 0], [.5, .06], [.86, .36], [.98, .8], [.84, 1.24], [.5, 1.54], [.28, 1.66], [.28, 2.3], [.38, 2.4]]), G_RL = lathe([[0, .06], [.46, .1], [.8, .4], [.9, .82], [0, .82]]);
function flask(c, round) { const g = new THREE.Group(), l = new THREE.Mesh(round ? G_RL : G_LQ, std(c, { roughness: .15, emissive: c, emissiveIntensity: .25 })), b = new THREE.Mesh(round ? G_RD : G_FL, glass); l.castShadow = true; b.renderOrder = 3; g.add(l, b); return g; }
const noteT = tex(512, 640, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#cfe0e6'; g.lineWidth = 2; for (let y = 70; y < h; y += 38) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.strokeStyle = '#2d5f8a'; g.lineWidth = 5; for (const a of [0, 1.05, 2.1]) { g.beginPath(); g.ellipse(250, 230, 150, 54, a, 0, 7); g.stroke(); } g.fillStyle = '#c42c49'; g.beginPath(); g.arc(250, 230, 20, 0, 7); g.fill(); g.fillStyle = '#e99b10'; for (const [x, y] of [[398, 222], [178, 104], [168, 352]]) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); } g.fillStyle = '#c42c49'; g.fillRect(w - 60, 0, 3, h); });
const props = new THREE.Group(); scene.add(props);
function buildProps(N) {
  props.clear(); const h = N / 2 + .55, add = (o, x, z, r = 0, s = 1, y = -.3) => { o.position.set(x, y, z); o.rotation.y = r; o.scale.setScalar(s); props.add(o); return o; }, k = N / 5;
  add(flask('#2a9df0', 0), -h * .62, -h - 1.35, 0, .82); add(flask('#ff5b86', 1), h * .66, -h - 1.5, 0, .8); add(flask('#ffb21c', 0), .1, -h - 2.5, 0, 1);
  add(flask('#8f5cf0', 1), -h - 1.7, -.8, 0, .9); add(flask('#27c08c', 0), h + 1.8, 1, 0, .95);
  const nb = new THREE.Group(), pg = new THREE.Mesh(new THREE.BoxGeometry(2.3, .12, 2.9), [0, 1, 2, 3, 4, 5].map((i) => i === 2 ? std('#fff', { map: noteT }) : std('#f0e6d2'))), cover = new THREE.Mesh(new RoundedBoxGeometry(2.5, .08, 3.06, 2, .04), std('#c42c49', { roughness: .5 })); pg.position.y = .12; cover.position.y = .04; pg.castShadow = cover.castShadow = pg.receiveShadow = true; nb.add(pg, cover); add(nb, -h * .52, h + 1.95, .22, lerp(.72, 1, k));
  const pen = new THREE.Group(), py = (g, m, y) => { const q = new THREE.Mesh(g, m); q.position.y = y; q.castShadow = true; pen.add(q); }; py(new THREE.CylinderGeometry(.09, .09, 2, 6), std('#f3ae22', { flatShading: true, roughness: .4 }), 0); py(new THREE.CylinderGeometry(.09, .015, .3, 6), std('#f1d9ae'), -1.15); py(new THREE.CylinderGeometry(.095, .095, .16, 12), brass, 1.06); py(new THREE.CylinderGeometry(.09, .09, .16, 12), std('#e8708a'), 1.2); pen.rotation.order = 'YXZ'; add(pen, h * .3, h + 1.5, -.7, 1, -.2); pen.rotation.x = Math.PI / 2;
  const mol = new THREE.Group(), sp = new THREE.SphereGeometry(1, 28, 20), at = (x, y, z, r, c) => { const q = new THREE.Mesh(sp, new THREE.MeshPhysicalMaterial({ color: c, roughness: .25, clearcoat: 1 })); q.scale.setScalar(r); q.position.set(x, y, z); q.castShadow = true; mol.add(q); }, bd = (a, b) => { const d = new THREE.Vector3().subVectors(b, a), q = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, d.length(), 10), std('#e9e2d2')); q.position.copy(a).addScaledVector(d, .5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); q.castShadow = true; mol.add(q); };
  at(0, .52, 0, .42, '#30343a'); for (const [x, y, z] of [[.8, .3, .3], [-.65, .3, .55], [-.2, .3, -.85], [0, 1.4, 0]]) { at(x, y, z, .28, '#fbfbf6'); bd(new THREE.Vector3(0, .52, 0), new THREE.Vector3(x, y, z)); } add(mol, h * .72, h + 2.1, .4, .8);
}

/* ── العلبة الخشبية ── */
let box = null, N = 4;
const X = (i) => (N - 1) / 2 - (i % N), Z = (i) => Math.floor(i / N) - (N - 1) / 2; // الخانة 1 أعلى اليمين
function buildBox() {
  if (box) { scene.remove(box); box.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.userData.own) { o.material.map.dispose(); o.material.dispose(); } } }); } box = new THREE.Group(); scene.add(box);
  const s = 160, ft = tex(N * s, N * s, (g, w) => { g.fillStyle = '#5b2f2a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { g.fillStyle = pick(['rgba(255,200,180,.07)', 'rgba(20,0,0,.12)']); g.fillRect(rnd(0, w), rnd(0, w), 2, 2); } g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < N * N; i++) { const x = (N - 1 - i % N) * s, y = Math.floor(i / N) * s; g.strokeStyle = 'rgba(227,173,69,.55)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 13, y + 13, s - 26, s - 26, 20); g.stroke(); if (i < N * N - 1) { g.font = '900 78px "Alan Sans"'; g.fillStyle = '#e3ad45'; g.fillText(i + 1, x + s / 2, y + s / 2 + 4); } } });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(N, N), std('#fff', { map: ft, roughness: .95 })); fl.userData.own = true; fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; box.add(fl);
  const L = N + .58, w = .27, hg = .6; for (const [x, z, r] of [[0, -N / 2 - .145, 0], [0, N / 2 + .145, 0], [-N / 2 - .145, 0, 1], [N / 2 + .145, 0, 1]]) { const b = new THREE.Mesh(new RoundedBoxGeometry(L, hg, w, 4, .1), wood); b.position.set(x, 0, z); if (r) b.rotation.y = Math.PI / 2; b.castShadow = b.receiveShadow = true; box.add(b); }
  const c = N / 2 + .145; for (const x of [-c, c]) for (const z of [-c, c]) { const p = new THREE.Mesh(new RoundedBoxGeometry(.4, .09, .4, 3, .04), brass), q = new THREE.Mesh(new THREE.SphereGeometry(.06, 16, 10), brass); p.position.set(x, .31, z); q.position.set(x, .36, z); p.castShadow = true; box.add(p, q); }
}

/* ═══ بلاطات من مادة العنصر ═══ */
const mix = (c, t, k) => '#' + new THREE.Color(c).lerp(new THREE.Color(t), k).getHexString();
function paint(g, e) {
  const W = 256; g.save(); g.beginPath(); g.roundRect(3, 3, 250, 250, 32); g.clip(); let ink = '#fff';
  if (e.look === 'metal') { ink = '#20262d'; g.fillStyle = e.tint; g.fillRect(0, 0, W, W); for (let i = 0; i < 260; i++) { g.fillStyle = pick(['rgba(255,255,255,.13)', 'rgba(20,30,45,.075)']); g.fillRect(rnd(-60, 200), rnd(0, W), rnd(50, 220), rnd(.6, 1.8)); } const q = g.createLinearGradient(0, 0, W, W); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(.28, 'rgba(255,255,255,.08)'); q.addColorStop(.46, 'rgba(255,255,255,.5)'); q.addColorStop(.58, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(25,35,55,.3)'); g.fillStyle = q; g.fillRect(0, 0, W, W); }
  else if (e.look === 'gas') { const q = g.createRadialGradient(128, 104, 10, 128, 110, 170); q.addColorStop(0, mix(e.tint, '#ffffff', .1)); q.addColorStop(.55, e.tint); q.addColorStop(1, mix(e.tint, '#0a0620', .62)); g.fillStyle = q; g.fillRect(0, 0, W, W); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(4px)'; for (let i = 0; i < 9; i++) { g.strokeStyle = mix(e.tint, '#ffffff', .35) + '55'; g.lineWidth = rnd(5, 15); const y = rnd(0, 210); g.beginPath(); g.moveTo(-10, y); g.bezierCurveTo(80, y + rnd(-80, 80), 170, y + rnd(-80, 80), 270, y + rnd(-50, 50)); g.stroke(); } g.filter = 'none'; g.globalCompositeOperation = 'source-over'; const s = g.createLinearGradient(0, 0, 0, 70); s.addColorStop(0, 'rgba(255,255,255,.5)'); s.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = s; g.beginPath(); g.roundRect(14, 10, 228, 40, 22); g.fill(); }
  else { if (e.sym === 'S') ink = '#3d2c00'; g.fillStyle = e.tint; g.fillRect(0, 0, W, W); if (e.look === 'graphite') { g.strokeStyle = 'rgba(190,205,220,.24)'; g.lineWidth = 2.5; for (let r = -1; r < 8; r++) for (let c = -1; c < 7; c++) { const x = c * 45 + (r % 2 ? 22.5 : 0), y = r * 39; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + 26 * Math.sin(k * 1.0472), y + 26 * Math.cos(k * 1.0472)); g.closePath(); g.stroke(); } const q = g.createLinearGradient(0, 0, W, W); q.addColorStop(0, 'rgba(255,255,255,.28)'); q.addColorStop(.5, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, W, W); }
    else { const P = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) P.push([c * 52 + (c % 5 ? rnd(-19, 19) : 0), r * 52 + (r % 5 ? rnd(-19, 19) : 0)]); for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { const a = r * 6 + c; for (const t of [[a, a + 1, a + 6], [a + 1, a + 7, a + 6]]) { g.fillStyle = Math.random() < .5 ? `rgba(255,255,255,${rnd(0, .3)})` : `rgba(0,0,0,${rnd(0, .2)})`; g.beginPath(); t.forEach((i) => g.lineTo(...P[i])); g.fill(); } } } }
  g.fillStyle = fcol(e); g.fillRect(0, 190, W, 70); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, 190, W, 3);
  const dark = ink === '#fff'; g.shadowColor = dark ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.8)'; g.shadowOffsetY = dark ? 3 : 2; g.shadowBlur = dark ? 7 : 0; g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `900 ${e.sym.length > 1 ? 112 : 124}px "Alan Sans"`; g.fillText(e.sym, 134, 168); g.font = '800 47px "Alan Sans"'; g.textAlign = 'left'; g.fillText(e.z, 17, 53);
  g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowOffsetY = 2; g.shadowBlur = 0; g.fillStyle = '#fff'; g.textAlign = 'center'; g.direction = 'rtl'; let f = 47; do g.font = `800 ${f--}px "Alan Sans"`; while (g.measureText(e.name).width > 226); g.fillText(e.name, 128, 236); g.restore();
}
const TH = .42, G_TILE = new RoundedBoxGeometry(.95, TH, .95, 4, .075), G_TOP = new THREE.PlaneGeometry(.9, .9), rrect = (p, s, r) => { p.moveTo(-s + r, -s); p.lineTo(s - r, -s); p.quadraticCurveTo(s, -s, s, -s + r); p.lineTo(s, s - r); p.quadraticCurveTo(s, s, s - r, s); p.lineTo(-s + r, s); p.quadraticCurveTo(-s, s, -s, s - r); p.lineTo(-s, -s + r); p.quadraticCurveTo(-s, -s, -s + r, -s); return p; };
const ringGeo = (a, b, r) => { const s = rrect(new THREE.Shape(), a, r); s.holes.push(rrect(new THREE.Path(), b, r * .8)); return new THREE.ShapeGeometry(s, 8); }, G_OK = ringGeo(.475, .425, .1), G_HINT = ringGeo(.53, .455, .12);
const cache = {}, tiles = [], hits = [];
function mats(e) { if (cache[e.z]) return cache[e.z]; const gas = e.look === 'gas', met = e.look === 'metal', t = tex(256, 256, (g) => paint(g, e)); return cache[e.z] = [new THREE.MeshPhysicalMaterial({ color: gas ? mix(e.tint, '#ffffff', .12) : e.tint, metalness: met ? .75 : 0, roughness: met ? .32 : gas ? .1 : .4, clearcoat: met ? .2 : 1, clearcoatRoughness: .12, emissive: gas ? e.tint : '#000', emissiveIntensity: gas ? .55 : 0, envMapIntensity: met ? 2.4 : 1.2 }), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })]; }
const clearTiles = () => { while (tiles.length) { const t = tiles.pop(); scene.remove(t.g); t.ok.material.dispose(); } hits.length = 0; };
function makeTiles() { clearTiles(); grid.forEach((e, i) => { if (!e) return; const [a, b] = mats(e), g = new THREE.Group(), m = new THREE.Mesh(G_TILE, a), f = new THREE.Mesh(G_TOP, b), ok = new THREE.Mesh(G_OK, new THREE.MeshBasicMaterial({ color: '#ffc93a', transparent: true, opacity: 0, toneMapped: false })); m.position.y = TH / 2 + .01; m.castShadow = m.receiveShadow = true; f.rotation.x = ok.rotation.x = -Math.PI / 2; f.position.y = TH + .014; ok.position.y = TH + .02; f.renderOrder = 1; ok.renderOrder = 2; g.add(m, f, ok); g.position.set(X(i), 0, Z(i)); scene.add(g);
  const t = { e, i, g, ok, x: X(i), z: Z(i), y: 0, dip: 0, jump: -1, drop: (i % N + Math.floor(i / N)) * .05 + rnd(0, .08) }; m.userData.t = t; hits.push(m); tiles.push(t); }); }
const hintT = new THREE.Mesh(G_HINT, new THREE.MeshBasicMaterial({ color: '#19a7ff', transparent: true, toneMapped: false, depthTest: false })), hintS = new THREE.Mesh(G_HINT, hintT.material); for (const h of [hintT, hintS]) { h.rotation.x = -Math.PI / 2; h.renderOrder = 6; } scene.add(hintT, hintS); let hint = null;

/* ── جسيمات الاحتفال ── */
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(), PN = 160, parts = [], pm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.075, 0), std('#fff', { roughness: .3 }), PN); pm.frustumCulled = false; pm.count = 0; pm.setColorAt(0, new THREE.Color()); scene.add(pm);
function burst(x, z, cols, n, pw = 1) { if (CALM) return; for (let i = 0; i < n && parts.length < PN; i++) { const a = rnd(0, 6.28), v = rnd(.6, 2.4) * pw; parts.push({ x, y: .5, z, vx: Math.cos(a) * v, vy: rnd(2.5, 5.5) * pw, vz: Math.sin(a) * v, r: rnd(.5, 1.4), a: rnd(0, 6), l: rnd(.6, 1.2) * pw, t: 0, c: new THREE.Color(pick(cols)) }); } }
function stepParts(dt) { for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.l) { parts.splice(i, 1); continue; } p.vy -= 12 * dt; p.x += p.vx * dt; p.y = Math.max(.05, p.y + p.vy * dt); p.z += p.vz * dt; p.a += dt * 7; } parts.forEach((p, n) => { M4.compose(V.set(p.x, p.y, p.z), Q.setFromEuler(E.set(p.a, p.a * .7, 0)), S.setScalar(p.r * (1 - p.t / p.l))); pm.setMatrixAt(n, M4); pm.setColorAt(n, p.c); }); pm.count = parts.length; if (parts.length) { pm.instanceMatrix.needsUpdate = true; pm.instanceColor.needsUpdate = true; } }

/* ═══ الكاميرا ═══ */
let W = 1, H = 1, view = 0, goalView = 0, shine = 0; const game = { p: new THREE.Vector3(), ox: 0, oy: 0 }, MP = new THREE.Vector3(), land = () => W > H && H <= 600;
function fit() {
  const t = $('.bar').getBoundingClientRect(), l = $('.low').getBoundingClientRect(), a = land() ? { x0: 6, x1: W - 324, y0: 6, y1: H - 6 } : { x0: 3, x1: W - 3, y0: t.bottom + 10, y1: l.top - 12 }, pitch = 1.38, cs = [], h = N / 2 + .33; for (const x of [-h, h]) for (const z of [-h, h]) for (const y of [-.3, .5]) cs.push(new THREE.Vector3(x, y, z));
  cam.clearViewOffset(); cam.aspect = W / H; cam.updateProjectionMatrix(); let lo = 4, hi = 80, b; for (let i = 0; i < 26; i++) { const d = (lo + hi) / 2; cam.position.set(0, Math.sin(pitch) * d, Math.cos(pitch) * d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); b = [1e9, 1e9, -1e9, -1e9]; for (const c of cs) { V.copy(c).project(cam); const x = (V.x + 1) / 2 * W, y = (1 - V.y) / 2 * H; b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; } if (b[2] - b[0] > a.x1 - a.x0 || b[3] - b[1] > a.y1 - a.y0) lo = d; else hi = d; }
  game.p.copy(cam.position); game.ox = (b[0] + b[2]) / 2 - (a.x0 + a.x1) / 2; game.oy = (b[1] + b[3]) / 2 - (a.y0 + a.y1) / 2;
}
function resize() { W = innerWidth; H = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); fit(); }
function moveCam(dt, T) { view += (goalView - view) * (CALM ? 1 : 1 - Math.exp(-dt * 3.4)); if (Math.abs(goalView - view) < .0004) view = goalView; const k = smooth(view), an = -.42 + (CALM ? 0 : Math.sin(T * .22) * .3), wide = W > H, d = wide ? 12.5 : 17.5; MP.set(Math.sin(an) * d * .72, d * .7, Math.cos(an) * d * .72); cam.position.lerpVectors(MP, game.p, k); cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, lerp(wide ? W * .2 : 0, game.ox, k), lerp(wide ? 0 : H * .2, game.oy, k), W, H); }

/* ═══ قواعد اللعب (الأحجية الانزلاقية نفسها) ═══ */
let grid = [], moves = 0, seconds = 0, tAcc = 0, state = 'menu', trail = [], demoT = 0, last = -1, winT = 0;
const hole = () => grid.indexOf(null), right = (i) => !!grid[i] && !!ELS[i] && grid[i].z === ELS[i].z, done = () => grid.filter((e, i) => e && right(i)).length, total = () => N * N - 1;
function near(i) { const r = Math.floor(i / N), c = i % N, m = []; if (r > 0) m.push(i - N); if (r < N - 1) m.push(i + N); if (c > 0) m.push(i - 1); if (c < N - 1) m.push(i + 1); return m; }
function deal(n, mixN) { if (n !== N || !box) { N = n; buildBox(); buildProps(n); } grid = ELS.slice(0, n * n - 1); grid.push(null); trail = []; let p = -1; for (let k = 0; k < mixN || done() > n; k++) { const e = hole(), t = pick(near(e).filter((x) => x !== p)); grid[e] = grid[t]; grid[t] = null; trail.push(e); p = e; } makeTiles(); hint = null; }
function slide(from) { const e = hole(), t = tiles.find((q) => q.i === from); grid[e] = grid[from]; grid[from] = null; t.i = e; t.x = X(e); t.z = Z(e); return t; }
function move(i) { // تحريك بلاطة أو صف كامل نحو الخانة الفارغة
  if (state !== 'play') return false; const e = hole(); if (i === e || i < 0) return false; const same = Math.floor(i / N) === Math.floor(e / N), col = i % N === e % N; if (!same && !col) return false;
  const st = same ? Math.sign(i - e) : Math.sign(i - e) * N; let t; for (let p = e + st; ; p += st) { const w = right(p); t = slide(p); moves++; if (right(t.i) && !w) { snd.ok(t.e.z); burst(t.x, t.z, ['#ffd768', '#fff', t.e.tint], 9, .7); } if (p === i) break; }
  snd.slide(); hint = null; info(t.e); hud(); if (done() === total()) win(); return true;
}
function swipe(dx, dy) { const e = hole(), r = Math.floor(e / N), c = e % N; if (Math.abs(dx) > Math.abs(dy)) { const k = dx > 0 ? c + 1 : c - 1; if (k >= 0 && k < N) move(r * N + k); } else { const k = dy > 0 ? r - 1 : r + 1; if (k >= 0 && k < N) move(k * N + c); } }
const score = () => Math.max(0, LEVELS[N].base - moves * 3 - seconds * 2), clock = () => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
function hud() { $('#sT').textContent = clock(); $('#sM').textContent = moves; $('#sS').textContent = score(); $('#prog').style.width = done() / total() * 100 + '%'; }
function start(n) { deal(n, LEVELS[n].mix); moves = seconds = tAcc = 0; state = 'play'; show('hud'); resize(); goalView = 1; $('#info').innerHTML = '<div><b>المس بلاطة أو اسحبها</b>تتحرك البلاطات نحو الخانة الفارغة. ابدأ بالعدد الذري 1 في أعلى اليمين.</div>'; hud(); }
function info(e) { const n = $('#info'); n.innerHTML = `<span class="sym" style="background:${fcol(e)}">${e.sym}</span><div><b>${e.name} <small>${e.z}، ${fam(e)}</small></b>${e.fact}</div>`; n.classList.remove('new'); void n.offsetWidth; n.classList.add('new'); }
function giveHint() { if (state !== 'play') return; const i = ELS.slice(0, total()).findIndex((e, k) => !right(k)); if (i < 0) return; const e = ELS[i]; hint = { t: tiles.find((q) => q.e.z === e.z), i, l: 6 }; snd.hint(); const n = $('#info'); n.innerHTML = `<span class="sym" style="background:${fcol(e)}">${e.sym}</span><div><b>انقل ${e.name} إلى الخانة ${i + 1}</b>الإطاران الأزرقان يحددان البلاطة ومكانها الصحيح.</div>`; }
function win() { state = 'win'; winT = 0; hint = null; snd.win(); tiles.forEach((t) => { t.jump = -.35 - (t.i % N + Math.floor(t.i / N)) * .07; }); }
function results() { state = 'over'; const s = score(), rec = s > best(N); if (rec) setBest(N, s); OTX.confetti(70); const nx = N < 5 ? N + 1 : 0;
  panel(`<h2>${rec ? 'رقم قياسي جديد!' : 'رتّبت كل العناصر!'}</h2><p>مرتبة حسب العدد الذري من 1 إلى ${total()}</p><div class="res"><div><b>${clock()}</b>الوقت</div><div><b>${moves}</b>الحركات</div><div><b>${s}</b>النقاط</div></div>`, [nx ? [`المستوى التالي ${nx}×${nx}`, () => start(nx), 1] : ['العب مجددًا', () => start(N), 1], nx ? ['أعد المستوى', () => start(N)] : null, ['القائمة', toMenu]].filter(Boolean)); }

/* ═══ الواجهة ═══ */
const ic = (d, w = 2.6) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = { on: ic('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500H4ZM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>'), off: ic('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500H4ZM16 9.500l5 5M21 9.500l-5 5"/>'), help: ic('<path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.200-1.500 2.300M12 18.500h.01"/>'), pause: ic('<path d="M8.500 6v12M15.500 6v12"/>', 3.6), bulb: ic('<path d="M9 18h6M10 21.500h4M8.500 14.500a6 6 0 1 1 7 0c-.6.500-.8 1-.8 1.700H9.300c0-.7-.2-1.200-.8-1.700Z"/>'), mix: ic('<path d="M3 7h3.500c5 0 6 10 11 10H21M3 17h3.500c2 0 3.300-1.600 4.300-3.500M13.500 9.500C14.500 8 15.700 7 17.500 7H21M18.500 4.500 21 7l-2.500 2.500M18.500 14.500 21 17l-2.500 2.500"/>') };
const show = (id) => ['menu', 'hud', 'pop'].forEach((k) => $('#' + k).classList.toggle('on', k === id || (id === 'pop' && k === 'hud' && state !== 'menu')));
function panel(html, btns) { $('#panel').innerHTML = html + '<div class="acts"></div>'; for (const [t, fn, main] of btns) { const b = document.createElement('button'); b.className = 'btn ' + (main ? 'main' : 'tile'); b.textContent = t; b.onclick = () => { snd.tap(); fn(); }; $('#panel .acts').appendChild(b); } if (state === 'menu') $('#pop').classList.add('on'); else show('pop'); }
const help = () => panel('<h2>كيف ألعب؟</h2><p>رتّب العناصر تصاعديًا حسب العدد الذري. تبدأ من أعلى اليمين وتتجه يسارًا، ثم إلى الصف التالي.</p><p>المس بلاطة في صف الخانة الفارغة أو عمودها، أو اسحب بإصبعك في اتجاه الحركة.</p><p>البلاطة في مكانها الصحيح يظهر حولها إطار ذهبي. كلما قلّت الحركات والوقت زادت نقاطك.</p>', [['فهمت', () => $('#pop').classList.remove('on'), 1]]);
function pause() { if (state !== 'play') return; state = 'pause'; const go = () => { state = 'play'; show('hud'); }, d = () => panel('<h2>إيقاف مؤقت</h2>', [['متابعة', go, 1], [OTX.sfx.muted ? 'تشغيل الصوت' : 'كتم الصوت', () => { OTX.sfx.toggle(); d(); }], ['القائمة', toMenu]]); d(); }
function askNew() { if (state !== 'play') return; if (moves < 5) return start(N); state = 'pause'; panel('<h2>خلط جديد؟</h2><p>ستبدأ من جديد وتفقد ترتيبك الحالي.</p>', [['أكمل اللعب', () => { state = 'play'; show('hud'); }, 1], ['اخلط من جديد', () => start(N)]]); }
function toMenu() { state = 'menu'; goalView = 0; $('#mSnd').innerHTML = OTX.sfx.muted ? I.off : I.on; const L = $('#lv'); L.innerHTML = ''; for (const n of [3, 4, 5]) { const b = document.createElement('button'), s = best(n); b.className = 'mode ' + (n === 3 ? 'main' : 'tile'); b.dataset.n = n; b.innerHTML = `<i style="grid-template-columns:repeat(${n},1fr)">${'<u></u>'.repeat(n * n - 1)}</i><div><b>${LEVELS[n].t} <span style="display:inline;font-weight:700">${n}×${n}</span></b><span>${s ? 'أفضل نتيجة: ' + s : `أول ${n * n - 1} ${n === 3 ? 'عناصر' : 'عنصرًا'}`}</span></div>`; b.onclick = () => { snd.hint(); start(n); }; L.appendChild(b); } show('menu'); deal(4, 40); demoT = 1.6; }

/* ── التحكم: لمس أو سحب ── */
const ray = new THREE.Raycaster(), P2 = new THREE.Vector2(); let sx = 0, sy = 0, sw = 0;
const hit = (x, y) => { P2.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(P2, cam); const h = ray.intersectObjects(hits, false)[0]; return h ? h.object.userData.t : null; };
addEventListener('pointerdown', (e) => { if (e.target.closest('button,.panel') || state !== 'play') { sw = 0; return; } sw = 1; sx = e.clientX; sy = e.clientY; });
addEventListener('pointermove', (e) => { if (!sw) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < (sw === 1 ? 20 : 52)) return; sw = 2; swipe(dx, dy); sx = e.clientX; sy = e.clientY; });
addEventListener('pointerup', (e) => { if (sw === 1) { const t = hit(e.clientX, e.clientY); if (t && !move(t.i)) { t.dip = 1; snd.no(); info(t.e); } } sw = 0; }); addEventListener('pointercancel', () => { sw = 0; });
addEventListener('keydown', (e) => { const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (d) { e.preventDefault(); swipe(...d); } else if (e.key === 'Escape') pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }); addEventListener('resize', resize); addEventListener('contextmenu', (e) => e.preventDefault());
$('#bPause').innerHTML = I.pause; $('#bPause').onclick = () => { snd.tap(); pause(); }; $('#bHint').innerHTML = I.bulb + 'تلميح'; $('#bHint').onclick = giveHint; $('#bNew').innerHTML = I.mix + 'خلط جديد'; $('#bNew').onclick = askNew; $('#mHelp').innerHTML = I.help; $('#mHelp').onclick = () => { snd.tap(); help(); }; $('#mSnd').onclick = () => { $('#mSnd').innerHTML = OTX.sfx.toggle() ? I.off : I.on; };

/* ═══ الحلقة ═══ */
let lastF = 0, slow = 0, frames = 0, T = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - lastF) / 1000; lastF = now; const dt = Math.min(.05, raw); T += dt;
  if (raw < .3 && !document.hidden) { slow = slow * .96 + raw * .04; if (++frames > 90 && slow > .027) { frames = 0; slow = .016; if (ratio > 1) { ratio = Math.max(1, ratio - .5); resize(); } else if (sun.shadow.mapSize.x > 600) { sun.shadow.mapSize.set(512, 512); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } } }
  if (state === 'play') { tAcc += Math.min(raw, 1); while (tAcc >= 1) { tAcc--; seconds++; hud(); } }
  else if (state === 'menu' && !CALM && (demoT -= dt) < 0) { demoT = .62; const e = hole(), t = pick(near(e).filter((x) => x !== last)); slide(t); last = e; }
  else if (state === 'win') { winT += dt; if (winT > .9 && winT - dt <= .9) burst(0, 0, ['#ffd768', '#fff', '#19a7ff', '#ff5b86', '#8f5cf0'], 110, 1.7); if (winT > 2.1) results(); }
  const e = hole(), can = near(e);
  for (const t of tiles) { t.drop -= dt; const f = 1 - Math.exp(-dt * 24); t.g.position.x += (t.x - t.g.position.x) * f; t.g.position.z += (t.z - t.g.position.z) * f; t.dip = Math.max(0, t.dip - dt * 5); let y = t.drop > 0 ? 6 : 0; if (t.drop > -.4 && t.drop <= 0) { const u = -t.drop / .4; y = 3.2 * (1 - u) * (1 - u); } if (state === 'play' && can.includes(t.i)) y += .035 + .03 * Math.sin(T * 4); if (t.jump > -9 && t.jump !== -1) { t.jump += dt; if (t.jump > 0) y += Math.sin(Math.min(1, t.jump / .55) * Math.PI) * 1.1; t.g.rotation.z = t.jump > 0 && t.jump < .55 ? smooth(t.jump / .55) * 6.2832 : 0; if (t.jump > .6) t.jump = -1; }
    t.g.position.y = (CALM ? 0 : y) - t.dip * .1; t.g.visible = CALM || t.drop < 0; const ok = right(t.i); t.ok.material.opacity += ((ok ? 1 : 0) - t.ok.material.opacity) * Math.min(1, dt * 9); t.ok.visible = t.ok.material.opacity > .01; }
  const hv = hintT.visible = hintS.visible = !!hint; if (hv) { hint.l -= dt; const p = hint.t.g.position, k = 1 + .07 * Math.sin(T * 7); hintT.position.set(p.x, TH + .06, p.z); hintS.position.set(X(hint.i), TH + .06, Z(hint.i)); hintT.scale.setScalar(k); hintS.scale.setScalar(k); if (hint.l < 0) hint = null; }
  stepParts(dt); moveCam(dt, T); renderer.render(scene, cam);
}
Promise.race([Promise.all([document.fonts.load('900 40px "Alan Sans"', 'Na 1'), document.fonts.load('900 40px "Alan Sans"', 'ذهب')]), new Promise((r) => setTimeout(r, 2500))]).catch(() => {}).then(() => { W = innerWidth; H = innerHeight; toMenu(); resize(); requestAnimationFrame((t) => { lastF = t; frame(t); }); });
window.__pz = { get s() { return { state, N, moves, seconds, grid: grid.map((g) => g ? g.z : 0), done: done(), trail: trail.slice(), view, tris: renderer.info.render.triangles }; }, move, xy: (i) => { V.set(X(i), TH, Z(i)).project(cam); return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H]; } };
