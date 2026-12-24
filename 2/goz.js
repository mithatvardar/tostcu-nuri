// Deneme: Tostçu Nuri'nin tezgâhı Nuri'nin gözünden. Asıl oyundan bağımsız, ölçüler metre.
'use strict';
const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), rasgele = (a, b) => a + Math.random() * (b - a);
const dokunmatik = matchMedia('(pointer:coarse)').matches;
const cizer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
cizer.shadowMap.enabled = true; cizer.shadowMap.type = THREE.PCFSoftShadowMap; cizer.shadowMap.autoUpdate = false; cizer.toneMapping = THREE.ACESFilmicToneMapping; cizer.toneMappingExposure = 1.0;
const sahne = new THREE.Scene(), kam = new THREE.PerspectiveCamera(54, 1, .04, 30); sahne.add(kam); kam.rotation.order = 'YXZ';

/* ---------- YÜZEYLER ---------- */
let tohum = 7; const rn = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647, ra = (a, b) => a + rn() * (b - a);
function tuval(w, h, ciz, renkli = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (renkli) t.colorSpace = THREE.SRGBColorSpace; return t;
}
// iPhone'da canvas bulanıklığı yok: küçültüp geri büyüterek yumuşatılır
function bulanik(c, w, h, k) { const a = document.createElement('canvas'); a.width = w / k; a.height = h / k; const x = a.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c.canvas, 0, 0, a.width, a.height); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(a, 0, 0, w, h); }
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = CanvasRenderingContext2D.prototype.rect;
function benek(c, w, h, n, a, r = 1.5) { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${rn() < .5 ? '0,0,0' : '255,255,255'},${ra(0, a)})`; c.fillRect(rn() * w, rn() * h, ra(.5, r), ra(.5, r)); } }
const ahsapCiz = (taban, koyu, tahta) => (c, w, h) => {
  const n = tahta, b = h / n;
  for (let i = 0; i < n; i++) {
    c.save(); c.beginPath(); c.rect(0, i * b, w, b); c.clip(); c.fillStyle = taban; c.fillRect(0, i * b, w, b); c.fillStyle = `rgba(${rn() < .5 ? '40,15,0' : '255,220,170'},${ra(.02, .14)})`; c.fillRect(0, i * b, w, b);
    const f = Math.round(ra(1, 3)), o = rn() * 6;
    for (let k = 0; k < 34; k++) { c.strokeStyle = koyu; c.globalAlpha = ra(.05, .3); c.lineWidth = ra(.5, 2.2); c.beginPath(); const y0 = i * b + rn() * b, g = ra(1, 5); for (let x = 0; x <= w; x += 8) c.lineTo(x, y0 + Math.sin(x / w * Math.PI * 2 * f + o) * g); c.stroke(); }
    c.globalAlpha = 1; c.restore(); if (n > 1) { c.fillStyle = 'rgba(25,10,0,.75)'; c.fillRect(0, i * b, w, 2); c.fillStyle = 'rgba(255,230,190,.22)'; c.fillRect(0, i * b + 2, w, 1.5); }
  }
};
const D = {
  ahsap: tuval(1024, 512, ahsapCiz('#a8683a', '#4a2208', 1)), lambri: tuval(1024, 1024, ahsapCiz('#a5673f', '#4d240c', 6)),
  fayans: tuval(512, 512, (c, w, h) => { c.fillStyle = '#b9aa95'; c.fillRect(0, 0, w, h); for (let r = 0; r < 4; r++) for (let k = -1; k < 3; k++) { const x = k * 256 + (r % 2 ? 128 : 0), v = ra(-6, 6); c.fillStyle = `rgb(${246 + v},${238 + v},${222 + v})`; c.beginPath(); c.roundRect(x + 4, r * 128 + 4, 248, 120, 7); c.fill(); } }),
  fayansK: tuval(256, 256, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (let r = 0; r < 4; r++) for (let k = -1; k < 3; k++) { c.beginPath(); c.roundRect(k * 128 + (r % 2 ? 64 : 0) + 4, r * 64 + 4, 120, 56, 6); c.fill(); } bulanik(c, w, h, 2); }, false),
  zemin: tuval(1024, 1024, (c, w, h) => { for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const v = ra(-7, 7); c.fillStyle = '#7d5f48'; c.fillRect(a * 256, b * 256, 256, 256); c.fillStyle = (a + b) % 2 ? `rgb(${178 + v},${52 + v},${38 + v})` : `rgb(${240 + v},${222 + v},${190 + v})`; c.beginPath(); c.roundRect(a * 256 + 3, b * 256 + 3, 250, 250, 6); c.fill(); } benek(c, w, h, 9000, .07, 3); }),
  siva: tuval(512, 512, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); benek(c, w, h, 14000, .05, 4); }), kumas: tuval(128, 128, (c, w, h) => { c.fillStyle = '#888'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 4) for (let y = 0; y < h; y += 4) { c.fillStyle = (x + y) / 4 % 2 ? '#bbb' : '#555'; c.fillRect(x, y, 3, 3); } }, false),
  metal: tuval(512, 512, (c, w, h) => { c.fillStyle = '#aaa'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${rn() < .5 ? 0 : 255},${rn() < .5 ? 0 : 255},${rn() < .5 ? 0 : 255},.05)`; c.fillRect(rn() * w - 100, rn() * h, ra(80, 400), 1); } }, false),
  ekmek: tuval(512, 320, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * .6); g.addColorStop(0, '#e3a24c'); g.addColorStop(.6, '#cf8430'); g.addColorStop(1, '#a35a18'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(74,30,6,.8)'; c.fillRect(38 + i * 80, 14, 25, h - 28); } bulanik(c, w, h, 5); benek(c, w, h, 5000, .16, 5); }),
  sokak: tuval(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8cc4ea'); g.addColorStop(.6, '#e9f3f2'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    ['#e8b98a', '#d98f73', '#f0dcae', '#a9c3c9', '#e6a48c', '#efe2c8'].forEach((r, i) => { const x = i * 175 - 10, y = 90 + (i * 53) % 90; c.fillStyle = r; c.fillRect(x, y, 168, 400); c.fillStyle = '#5b6b78'; for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) c.fillRect(x + 20 + a * 48, y + 26 + b * 72, 28, 42); c.fillStyle = '#9c4a34'; c.fillRect(x - 6, y - 14, 180, 20); });
    for (let i = 0; i < 26; i++) { c.fillStyle = ['#5f9a4a', '#77b058', '#4c8540'][i % 3]; c.beginPath(); c.arc((i * 137) % w, 330 + (i * 31) % 60, ra(25, 60), 0, 7); c.fill(); } c.fillStyle = '#b9b2a6'; c.fillRect(0, 410, w, 110); c.fillStyle = '#d8d0c2'; c.fillRect(0, 400, w, 24); bulanik(c, w, h, 14); bulanik(c, w, h, 6);
  }),
  menu: tuval(1024, 640, (c, w, h) => {
    c.fillStyle = '#20302b'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${ra(.005, .025)})`; c.beginPath(); c.ellipse(rn() * w, rn() * h, ra(60, 240), ra(20, 60), ra(0, 3), 0, 7); c.fill(); }
    c.fillStyle = '#ffd76a'; c.textAlign = 'center'; c.font = '700 92px "Trebuchet MS"'; c.fillText('TOSTÇU NURİ', w / 2, 118); c.fillRect(w / 2 - 210, 146, 420, 4); c.font = '700 60px "Trebuchet MS"'; c.fillStyle = '#f7f1e2';
    [['Kaşarlı tost', '45 ₺'], ['Karışık tost', '60 ₺'], ['Sucuklu tost', '65 ₺'], ['Köpüklü ayran', '20 ₺']].forEach(([a, b], i) => { const y = 248 + i * 100; c.textAlign = 'left'; c.fillText(a, 90, y); c.textAlign = 'right'; c.fillText(b, w - 90, y); });
  }),
  yumusak: tuval(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 63); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }),
  kenar: tuval(4, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.6, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,.9)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }),
  goz: tuval(512, 256, (c) => { c.fillStyle = '#fbf7f2'; c.fillRect(0, 0, 512, 256); const y = (r, k, x = 128, z = 128) => { c.fillStyle = k; c.beginPath(); c.arc(x, z, r, 0, 7); c.fill(); }; y(47, '#2c1609'); const g = c.createRadialGradient(128, 140, 8, 128, 128, 44); g.addColorStop(0, '#b0713a'); g.addColorStop(1, '#5a2f14'); y(43, g); y(23, '#0b0604'); y(10, '#ffffff', 113, 108); y(4, 'rgba(255,255,255,.8)', 143, 146); }),
};
D.fayans.repeat.set(1 / .3, 1 / .3); D.fayansK.repeat.copy(D.fayans.repeat); D.zemin.repeat.set(1 / 1.6, 1 / 1.6); D.ahsap.repeat.set(1 / 1.6, 1 / .8); D.lambri.repeat.set(1 / 1.2, 1 / .9); D.siva.repeat.set(.7, .7); D.kumas.repeat.set(14, 14); D.metal.repeat.set(1.5, 1.5);
const mt = o => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
const M = {
  ahsap: mt({ map: D.ahsap, bumpMap: D.ahsap, bumpScale: .6, roughness: .42 }), lambri: mt({ map: D.lambri, bumpMap: D.lambri, bumpScale: 1.5, roughness: .55 }), fayans: mt({ map: D.fayans, bumpMap: D.fayansK, bumpScale: 2.5, roughness: .16 }), zemin: mt({ map: D.zemin, roughness: .3 }), siva: mt({ map: D.siva, roughness: .93 }),
  metal: mt({ metalness: 1, roughness: .3, roughnessMap: D.metal }), koyu: mt({ roughness: .5, metalness: .45 }), parlak: mt({ roughness: .14 }), mat: mt({ roughness: .75 }), kumas: mt({ roughness: .92, bumpMap: D.kumas, bumpScale: .5 }), ten: mt({ roughness: .52 }), sac: mt({ roughness: .48 }),
  cam: mt({ roughness: .04, transparent: true, opacity: .2, depthWrite: false }), isik: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), ekmek: mt({ map: D.ekmek, bumpMap: D.ekmek, bumpScale: 1.2, roughness: .68 }), menu: mt({ map: D.menu, roughness: .85 }), sokak: new THREE.MeshBasicMaterial({ map: D.sokak, vertexColors: true, toneMapped: false }), goz: new THREE.MeshStandardMaterial({ map: D.goz, roughness: .08 }),
};
// Parça: şekil + yüzey + renk. uv verilmezse dokular gerçek ölçüyle (metre) kaplanır.
function p(mal, geo, renk, k = [0, 0, 0], don = [0, 0, 0], ol = 1, uv) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(), o = typeof ol === 'number' ? [ol, ol, ol] : ol; g.applyMatrix4(new THREE.Matrix4().compose(V(...k), new THREE.Quaternion().setFromEuler(new THREE.Euler(...don)), V(...o)));
  const n = g.attributes.position.count, r = new THREE.Color(renk), c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set([r.r, r.g, r.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  if (!uv) { const a = g.attributes.position, b = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < n; i++) { const x = Math.abs(b.getX(i)), y = Math.abs(b.getY(i)), z = Math.abs(b.getZ(i)); if (y >= x && y >= z) u.setXY(i, a.getX(i), a.getZ(i)); else if (x > z) u.setXY(i, a.getZ(i), a.getY(i)); else u.setXY(i, a.getX(i), a.getY(i)); } }
  g.morphAttributes = {}; return { mal, g };
}
function kur(l, golge = true) { const gr = new THREE.Group(), s = new Map(); for (const x of l.flat(9)) s.set(x.mal, [...(s.get(x.mal) || []), x.g]); for (const [ad, g] of s) { const m = new THREE.Mesh(THREE.mergeGeometries(g), M[ad]); m.castShadow = golge && !['cam', 'isik', 'sokak'].includes(ad); m.receiveShadow = true; gr.add(m); } return gr; }
const kutu = (w, h, d) => new THREE.BoxGeometry(w, h, d), yk = (w, h, d, r = .01, s = 3) => new THREE.RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.02, h / 2.02, d / 2.02)), sil = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n), kure = (r, a = 28, b = 20) => new THREE.SphereGeometry(r, a, b), torna = (l, n = 40) => new THREE.LatheGeometry(l.map(a => new THREE.Vector2(...a)), n), simit = (r, t, a = 40, y = Math.PI * 2, b = 10) => new THREE.TorusGeometry(r, t, b, a, y);
function boru(nok, r, n = 24, kn = 14) {                                   // kalınlığı değişen boru
  const e = new THREE.CatmullRomCurve3(nok.map(a => V(...a))), g = new THREE.TubeGeometry(e, n, 1, kn), a = g.attributes.position, m = V(), v = V(); for (let i = 0; i <= n; i++) { e.getPointAt(i / n, m); const f = typeof r === 'function' ? r(i / n) : r; for (let j = 0; j <= kn; j++) { const q = i * (kn + 1) + j; v.fromBufferAttribute(a, q).sub(m).multiplyScalar(f).add(m); a.setXYZ(q, v.x, v.y, v.z); } } g.computeVertexNormals(); return g;
}
function yogur(g, f) { const a = g.attributes.position, v = V(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); f(v); a.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }

/* ---------- DÜKKÂN ---------- */
const TZ = 1.0;                                                             // tezgâhın üst yüzü
const SOL = -2.5, SAG = 3.1, ARKA = -4, ON = 2.5, TAVAN = 2.85;
const golgeMat = (doku, o) => new THREE.MeshBasicMaterial({ map: doku, color: '#1a0c04', transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const temasM = golgeMat(D.yumusak, .5), kenarM = golgeMat(D.kenar, .42);
const temas = (x, y, z, w, d = w, ana = sahne) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), temasM); m.rotation.x = -Math.PI / 2; m.position.set(x, y + .002, z); ana.add(m); return m; };
function dukkan() {
  const l = [], c = '#ffffff', wx = .45, ww = 3.6, wy = .95, wh = 1.45, wz = ARKA;
  l.push(p('zemin', kutu(SAG - SOL, .1, ON - ARKA), c, [(SOL + SAG) / 2, -.05, (ARKA + ON) / 2]), p('siva', kutu(SAG - SOL, .1, ON - ARKA), '#e9dcc3', [(SOL + SAG) / 2, TAVAN + .05, (ARKA + ON) / 2]));
  // sol duvar: altta fayans, üstte sıva
  l.push(p('fayans', kutu(.1, 1.75, ON - ARKA), c, [SOL - .05, .875, (ARKA + ON) / 2]), p('siva', kutu(.1, 1.1, ON - ARKA), '#e3b36a', [SOL - .05, 2.3, (ARKA + ON) / 2]), p('ahsap', yk(.05, .07, ON - ARKA), '#8d5a3a', [SOL + .02, 1.78, (ARKA + ON) / 2]));
  l.push(p('siva', kutu(.1, TAVAN, ON - ARKA), '#e3b36a', [SAG + .05, TAVAN / 2, (ARKA + ON) / 2]), p('lambri', kutu(.04, 1, ON - ARKA), c, [SAG - .02, .5, (ARKA + ON) / 2]), p('fayans', kutu(SAG - SOL, TAVAN, .1), c, [(SOL + SAG) / 2, TAVAN / 2, ON + .05]));
  // pencereli arka duvar
  const w0 = wx - ww / 2, w1 = wx + ww / 2; l.push(p('siva', kutu(w0 - SOL, TAVAN, .14), '#e3b36a', [(SOL + w0) / 2, TAVAN / 2, wz]), p('siva', kutu(SAG - w1, TAVAN, .14), '#e3b36a', [(SAG + w1) / 2, TAVAN / 2, wz]), p('siva', kutu(ww, wy, .14), '#e3b36a', [wx, wy / 2, wz]), p('siva', kutu(ww, TAVAN - wy - wh, .14), '#e3b36a', [wx, (TAVAN + wy + wh) / 2, wz]), p('lambri', kutu(SAG - SOL, .9, .04), c, [(SOL + SAG) / 2, .45, wz + .09]), p('ahsap', yk(SAG - SOL, .06, .07), '#9a6240', [(SOL + SAG) / 2, .92, wz + .1]));
  for (const x of [w0, wx - .6, wx + .6, w1]) l.push(p('ahsap', yk(.07, wh + .1, .18), '#9a6240', [x, wy + wh / 2, wz])); for (const y of [wy, wy + wh, wy + wh * .72]) l.push(p('ahsap', yk(ww + .07, y === wy ? .07 : .06, y === wy ? .3 : .16), '#9a6240', [wx, y, wz + (y === wy ? .05 : 0)]));
  l.push(p('sokak', new THREE.PlaneGeometry(9, 4.5), c, [wx, 1.75, wz - 2.2], [0, 0, 0], 1, true));
  // camın üstündeki tente saçağı
  for (let i = 0; i < 14; i++) l.push(p('kumas', kutu(ww / 14, .3, .02), i % 2 ? '#f6ead0' : '#c4302a', [w0 + (i + .5) * ww / 14, wy + wh + .02, wz - .45], [.5, 0, 0]));
  // sağ duvarda çerçeveler, camın iki yanında saksı ve saat
  [[-2.2, 1.75, .62, .46, '#3f9d80'], [-1.35, 1.85, .4, .54, '#d9763a'], [-.6, 1.72, .5, .4, '#3f6fae']].forEach(([z, y, w, h, r]) => l.push(p('ahsap', yk(.035, h, w, .01), '#b98055', [SAG - .02, y, z]), p('mat', kutu(.01, h - .08, w - .08), '#fff6e2', [SAG - .036, y, z]), p('mat', yogur(kure(.1, 20, 14), v => { v.x *= .06; v.y *= .8; }), r, [SAG - .042, y - .03, z]), p('mat', yogur(kure(.05, 16, 12), v => { v.x *= .08; }), '#ffc53a', [SAG - .044, y + .06, z + .08])));
  l.push(p('parlak', sil(.19, .19, .04, 40), '#c4302a', [-1.93, 2.1, wz + .09], [Math.PI / 2, 0, 0]), p('mat', sil(.165, .165, .045, 40), '#fffaf0', [-1.93, 2.1, wz + .09], [Math.PI / 2, 0, 0]), p('koyu', yk(.012, .1, .006, .002), '#26211e', [-1.93, 2.14, wz + .118]), p('koyu', yk(.012, .075, .006, .002), '#26211e', [-1.9, 2.1, wz + .118], [0, 0, 1.4]));
  for (const x of [-.95, 1.85]) { l.push(p('mat', torna([[0, 0], [.06, 0], [.085, .13], [.092, .14], [.08, .14]], 28), '#c8693c', [x, wy + .035, wz + .13])); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .05 + i % 4 * .022; l.push(p('mat', yogur(kure(.055, 12, 8), v => { v.x *= .5; v.z *= .25; v.y *= 1.35; }), ['#4c8540', '#6fa84e', '#3d7038'][i % 3], [x + Math.cos(a) * r, wy + .22 + i % 5 * .028, wz + .13 + Math.sin(a) * r], [Math.sin(a) * .7, a, -Math.cos(a) * .7])); } }
  // tavan kirişleri
  for (const z of [-3, -1.5, 0, 1.5]) l.push(p('lambri', kutu(SAG - SOL, .16, .13), '#c9a184', [(SOL + SAG) / 2, TAVAN - .08, z]));
  // ön tezgâh: ahşap gövde, kalın masif üst, müşteri tarafında ayak demiri
  l.push(p('lambri', kutu(5.1, .93, .5), c, [.1, .465, .2]), p('ahsap', yk(5.3, .06, .72, .018, 4), '#ffffff', [.1, TZ - .03, .2]), p('metal', sil(.018, .018, 5), '#d8b36a', [.1, .2, -.16], [0, 0, Math.PI / 2]));
  // sol duvarın raf ve kavanozları
  for (const [y, z0, z1] of [[1.42, -2.9, -.6], [2.12, -2.9, .6]]) { l.push(p('ahsap', yk(.24, .035, z1 - z0), '#b98055', [SOL + .13, y, (z0 + z1) / 2])); for (let z = z0 + .25; z < z1; z += .7) l.push(p('metal', yk(.18, .015, .02, .005), '#3a332e', [SOL + .1, y - .03, z])); }
  const ic = ['#c4502c', '#e0b23c', '#6f8f3a', '#8f2f22', '#e8dcc0', '#a86a2c']; let n = 0;
  for (const [y, z0, z1] of [[1.44, -2.75, -.65], [2.14, -2.75, .5]]) for (let z = z0; z < z1; z += .23) { n++; const h = .15 + (n * 7 % 4) * .018; l.push(p('mat', sil(.056, .056, h * .78, 20), ic[n % 6], [SOL + .13, y + h * .4, z]), p('cam', torna([[0, 0], [.064, 0], [.068, .012], [.068, h - .02], [.055, h], [.055, h + .01]], 20), '#e8f4f2', [SOL + .13, y, z]), p('parlak', sil(.06, .06, .025, 20), n % 2 ? '#c4302a' : '#d9c39a', [SOL + .13, y + h + .018, z])); }
  // menü tahtası
  l.push(p('ahsap', yk(1.62, 1.06, .05), '#9a6240', [SOL + .05, 1.72, -3.2 + 4.55], [0, Math.PI / 2, 0]), p('menu', new THREE.PlaneGeometry(1.5, .94), c, [SOL + .082, 1.72, 1.35], [0, Math.PI / 2, 0], 1, true));
  // müşteri tarafında iki masa
  for (const [x, z] of [[-1.35, -2.75], [1.95, -2.6]]) { l.push(p('ahsap', sil(.36, .36, .035, 40), '#d9a273', [x, .75, z]), p('koyu', sil(.03, .03, .72), '#26211e', [x, .37, z]), p('koyu', sil(.2, .23, .03), '#26211e', [x, .02, z]), p('parlak', torna([[0, 0], [.04, 0], [.03, .05], [.042, .11], [.03, .11]], 20), '#f4efe4', [x, .77, z]), p('kumas', kure(.05), '#d23a30', [x, .93, z]), p('kumas', sil(.004, .004, .1, 6), '#4c8540', [x, .88, z])); for (const s of [-1, 1]) l.push(p('kumas', yk(.36, .06, .36, .03), '#c4302a', [x + s * .55, .47, z]), p('koyu', sil(.02, .02, .45, 10), '#26211e', [x + s * .55, .22, z]), p('koyu', sil(.15, .17, .02), '#26211e', [x + s * .55, .012, z]), p('ahsap', yk(.04, .36, .34, .02), '#c98f62', [x + s * .73, .78, z], [0, 0, -s * .12])); }
  // tezgâhın üstü: soslar, peçetelik, kesme tahtası, ekmekler, domates, kaşar
  const sos = (x, z, r, k) => [p('parlak', torna([[0, 0], [.031, 0], [.034, .008], [.034, .12], [.028, .145], [.014, .155], [.012, .165]]), r, [x, TZ, z]), p('parlak', torna([[.017, 0], [.017, .02], [.005, .055], [0, .056]], 20), k, [x, TZ + .16, z])]; l.push(sos(.92, .02, '#c92a1e', '#f4ead8'), sos(1.0, .08, '#efb11f', '#f4ead8'));
  l.push(p('metal', yk(.13, .1, .07, .01), '#e8e4dc', [1.17, TZ + .05, .02]), p('mat', yk(.11, .1, .045, .004), '#ffffff', [1.17, TZ + .075, .02]));
  l.push(p('ahsap', yk(.5, .028, .3, .012), '#f0c498', [1.72, TZ + .015, .22], [0, -.12, 0]));
  const dilim = (x, y, z, a) => p('ekmek', yk(.2, .022, .12, .01), '#f6dcb0', [x, y, z], [0, a, 0]); for (let i = 0; i < 4; i++) l.push(dilim(1.6 + i * .004, TZ + .042 + i * .023, .2, -.12 + i * .05));
  for (let i = 0; i < 5; i++) l.push(p('mat', yk(.1, .006, .1, .002), '#ffd25a', [1.82 + i * .008, TZ + .034 + i * .007, .17 + i * .004], [0, i * .11, 0])); for (const [x, z] of [[1.8, .32], [1.87, .3], [2.08, .1], [2.16, .17]]) { const y = x > 2 ? TZ + .045 : TZ + .038; if (x > 2) l.push(p('parlak', yogur(kure(.048), v => { v.y *= .84; }), '#d2301f', [x, y, z]), p('mat', simit(.012, .005, 6), '#4c8540', [x, y + .038, z], [Math.PI / 2, 0, 0])); else l.push(p('parlak', sil(.042, .042, .01), '#d8402c', [x, y, z]), p('mat', sil(.034, .034, .011), '#ee7a5c', [x, y, z])); }
  // ayran bardakları
  for (const [x, z] of [[-.52, -.02], [-.42, .03]]) l.push(p('parlak', torna([[0, 0], [.029, 0], [.033, .005], [.041, .112], [.043, .115], [.039, .113], [.037, .1]]), '#f4f8fb', [x, TZ, z]), p('parlak', torna([[.0355, .035], [.0388, .078]]), '#3f86c4', [x, TZ, z]), p('mat', yogur(kure(.037, 24, 14), v => { v.y = v.y * .5 + Math.sin(v.x * 160) * .0015; }), '#ffffff', [x, TZ + .104, z]));
  // Nuri'nin arkasındaki tezgâh ve buzdolabı
  l.push(p('metal', yk(3.4, .92, .55, .01), '#e6e8ea', [.2, .46, 2.2]), p('metal', yk(3.45, .04, .6, .01), '#f2f3f4', [.2, .94, 2.2]), p('ahsap', yk(3, .035, .24), '#b98055', [.2, 1.7, 2.37])); for (let i = 0; i < 9; i++) l.push(p('parlak', torna([[0, 0], [.05, 0], [.085, .035], [.09, .037], [.055, .008]]), i % 3 ? '#ffffff' : '#f3dfb4', [-1.1 + i * .3, 1.72 + (i % 2) * .01, 2.36]));
  l.push(p('parlak', yk(.8, 1.95, .7, .05, 4), '#c4302a', [2.55, .98, 2.1]), p('metal', yk(.03, .5, .03, .012), '#e8e8e8', [2.28, 1.2, 1.73]));
  // sarkıt lambalar
  for (const x of LAMBALAR) l.push(p('koyu', sil(.006, .006, .62, 6), '#201a16', [x, TAVAN - .31, .1]), p('parlak', torna([[.03, .16], [.05, .15], [.075, .11], [.16, .02], [.168, 0], [.16, .004], [.07, .1], [.03, .13]]), '#b32a22', [x, 2.08, .1]), p('isik', kure(.045, 16, 12), '#fff0c0', [x, 2.12, .1]));
  const g = kur(l); g.traverse(m => { if (m.isMesh) { m.matrixAutoUpdate = false; m.updateMatrix(); } }); sahne.add(g);
  // köşelerde yumuşak koyuluk
  const serit = (w, h, k, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), kenarM); m.position.set(...k); m.rotation.set(...d); sahne.add(m); }, L = ON - ARKA, zo = (ARKA + ON) / 2, W = SAG - SOL, xo = (SAG + SOL) / 2;
  serit(L, .5, [SOL + .004, TAVAN - .25, zo], [0, Math.PI / 2, Math.PI].map((a, i) => i === 1 ? a : 0)); serit(W, .5, [xo, .25, ARKA + .115], [0, 0, 0].map((a, i) => i === 2 ? Math.PI * 0 : a)); serit(W, .7, [xo, .004, ARKA + .45], [-Math.PI / 2, 0, Math.PI]); serit(L, .7, [SOL + .35, .004, zo], [-Math.PI / 2, 0, Math.PI / 2 * 3]); serit(5.1, .6, [.1, .005, -.35], [-Math.PI / 2, 0, 0]); serit(5.1, .22, [.1, .83, -.056], [0, Math.PI, Math.PI]);
  for (const [x, z, w, d] of [[.92, .02, .12], [1, .08, .12], [1.17, .02, .2, .14], [1.72, .22, .62, .42], [2.08, .1, .15], [2.16, .17, .15], [-.52, -.02, .13], [-.42, .03, .13]]) temas(x, TZ, z, w, d); for (const [x, z] of [[-1.35, -2.75], [1.95, -2.6]]) temas(x, 0, z, 1.7, 1);
}
const LAMBALAR = [-1.15, .35, 1.85];

/* ---------- TOST MAKİNESİ VE TOST ---------- */
function tostYap() {
  const s = 0; return kur([p('ekmek', yk(.2, .02, .125, .01, 4), '#ffffff', [0, .01, 0], [0, 0, 0], 1), p('mat', yogur(yk(.206, .012, .131, .005, 5), v => { v.y += Math.sin(v.x * 70) * .002 - Math.max(0, Math.abs(v.z) - .055) * .25; }), '#ffc53a', [0, .025, 0]), p('mat', yk(.2, .007, .128, .003), '#b8452f', [0, .032, 0]), (() => { const u = p('ekmek', yk(.2, .02, .125, .01, 4), '#ffffff', [0, .045, 0]); const a = u.g.attributes.position, w = u.g.attributes.uv; for (let i = 0; i < a.count; i++) w.setXY(i, a.getX(i) / .2 + .5, a.getZ(i) / .125 + .5); return u; })(), [-.07, .01, .06].map(x => p('mat', yogur(kure(.012, 12, 8), v => { v.y *= 1.25; v.z *= .28; v.x *= 1.3; }), '#ffc53a', [x, .02, .0645]))]);
}
const tabakYap = () => kur([p('parlak', torna([[0, .004], [.075, .004], [.088, .008], [.135, .022], [.137, .025], [.133, .026], [.088, .013], [.075, .009], [0, .009]], 56), '#fffdf6', [0, 0, 0]), p('parlak', simit(.122, .0022, 56), '#c4302a', [0, .0215, 0], [Math.PI / 2, 0, 0])]);
const makine = new THREE.Group(); makine.position.set(-1.15, TZ, .16); makine.rotation.y = .22;
function makineKur() {
  const iz = s => Array.from({ length: 9 }, (_, i) => p('koyu', yk(.012, .008, .24, .003), '#3a3633', [-.16 + i * .04, s, 0]));
  makine.add(kur([p('metal', yk(.44, .085, .34, .02, 4), '#eceff1', [0, .062, 0]), p('koyu', yk(.4, .012, .27, .004), '#211e1c', [0, .108, 0]), iz(.115), [-1, 1].flatMap(x => [-1, 1].map(z => p('koyu', sil(.018, .02, .02, 16), '#161412', [x * .18, .01, z * .13]))), p('koyu', yk(.2, .045, .012, .005), '#26211e', [0, .062, .168]), p('parlak', sil(.015, .015, .02, 20), '#d8d2c8', [-.05, .062, .178], [Math.PI / 2, 0, 0]), p('metal', yk(.42, .06, .03, .01), '#d5d9dc', [0, .13, -.165])]));
  const k = makine.kapak = new THREE.Group(); k.position.set(0, .15, -.155); k.add(kur([p('metal', yk(.44, .07, .33, .028, 5), '#eceff1', [0, .045, .165]), p('koyu', yk(.4, .012, .27, .004), '#211e1c', [0, .006, .155]), iz(-.001).map(a => { a.g.translate(0, 0, .155); return a; }), p('metal', yk(.02, .02, .09, .008), '#d5d9dc', [-.12, .05, .36]), p('metal', yk(.02, .02, .09, .008), '#d5d9dc', [.12, .05, .36]), p('koyu', sil(.017, .017, .27, 20), '#1c1a18', [0, .05, .4], [0, 0, Math.PI / 2]), p('parlak', yk(.12, .002, .05, .001), '#c4302a', [0, .081, .165])])); makine.add(k);
  makine.isik = new THREE.Mesh(kure(.007, 12, 8), new THREE.MeshBasicMaterial({ color: '#ff5a2a', toneMapped: false })); makine.isik.position.set(.05, .062, .177); makine.add(makine.isik); makine.tost = tostYap(); makine.tost.position.y = .12; makine.add(makine.tost); temas(0, 0, 0, .66, .52, makine); sahne.add(makine);
}
// buhar
const buhar = Array.from({ length: 9 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: D.yumusak, color: '#fff4e4', transparent: true, opacity: 0, depthWrite: false })); s.t = i / 9; sahne.add(s); return s; });

/* ---------- ELLER ---------- */
const TEN = '#cb8961';
function elYap(yon, kivrik, ten = TEN) {                                    // avuç aşağı bakar, parmaklar -z yönünde
  const l = [p('ten', yogur(yk(.082, .034, .092, .016, 5), v => { v.x *= 1 - (v.z + .046) * .9; }), ten, [0, 0, 0])];
  [[-.03, .052, .0092], [-.0105, .06, .0098], [.0105, .056, .0095], [.03, .043, .0085]].forEach(([x, u, r], i) => { const X = -x * yon, b = kivrik; l.push(p('ten', boru([[X, .002, -.034], [X * 1.05, .002 - Math.sin(b * .35) * u * .5, -.044 - Math.cos(b * .35) * u * .5], [X * 1.05, -.002 - Math.sin(b * .8) * u * .95, -.046 - Math.cos(b * .65) * u * .85], [X, -.006 - Math.sin(b) * u * 1.35, -.044 - Math.cos(b) * u * 1.02]], t => r * 1.06 * (t > .93 ? .72 : 1 - t * .14), 14, 10), ten), p('ten', kure(r * .86, 12, 10), ten, [X, -.006 - Math.sin(b) * u * 1.35, -.044 - Math.cos(b) * u * 1.02])); });
  l.push(p('ten', boru([[-yon * .03, -.004, .03], [-yon * .053, 0, .006], [-yon * .064, .004, -.022], [-yon * .06, .004, -.046]], t => .0145 - t * .003, 14, 10), ten), p('ten', kure(.0114, 12, 10), ten, [-yon * .06, .004, -.046]));
  return l;
}
function onKol(yon, kivrik, gomlek = '#fbfaf6') { return kur([elYap(yon, kivrik), p('ten', boru([[0, 0, .03], [0, .002, .08], [0, 0, .2], [0, -.004, .3]], t => .025 + t * .013, 12, 16), TEN), p('kumas', boru([[0, 0, .2], [0, 0, .4], [0, -.02, 1]], t => .05 + t * .02, 14, 18), gomlek), p('kumas', simit(.047, .011, 24), gomlek, [0, 0, .205])]); }
const eller = new THREE.Group(); kam.add(eller);
const tasi = new THREE.Group(), bosSol = onKol(-1, .75), bosSag = onKol(1, .75);
function ellerKur() {
  const s = onKol(-1, .35), g = onKol(1, .35); s.position.set(-.155, -.012, .035); s.rotation.set(.32, -.62, -.95); g.position.set(.155, -.012, .035); g.rotation.set(.32, .62, .95); const t = tabakYap(), o = tostYap(); o.position.y = .012; o.rotation.y = .25; tasi.add(s, g, t, o); tasi.position.set(0, -.205, -.56); tasi.rotation.x = .16;
  bosSol.position.set(-.25, -.27, -.44); bosSol.rotation.set(.42, -.35, -.15); bosSag.position.set(.25, -.27, -.44); bosSag.rotation.set(.42, .35, .15);
  const b = eller.bez = kur([p('kumas', yogur(new THREE.BoxGeometry(.2, .016, .16, 16, 1, 12), v => { v.y += Math.sin(v.x * 50) * .005 + Math.cos(v.z * 44) * .005; }), '#f0c23c', [0, -.03, -.03])]); bosSag.add(b); b.visible = false; eller.add(tasi, bosSol, bosSag); eller.traverse(m => { m.castShadow = false; m.frustumCulled = false; });
}

/* ---------- MÜŞTERİ ---------- */
const GOMLEK = [['#3f9d80', '#2a1a12'], ['#3f6fae', '#4b2d18'], ['#c26a3a', '#15100e']]; let kacinci = 0;
function musteriYap([gomlek, sac]) {
  const g = new THREE.Group(), ten = '#dc9a70', kd = '#c47c56', koyuG = '#' + new THREE.Color(gomlek).multiplyScalar(.72).getHexString();
  g.add(kur([
    p('kumas', torna([[0, .74], [.15, .75], [.178, .82], [.186, .95], [.19, 1.08], [.205, 1.2], [.203, 1.28], [.155, 1.348], [.075, 1.375], [.06, 1.38]], 48), gomlek, [0, 0, 0], [0, 0, 0], [1.04, 1, .7]), p('kumas', boru([[0, .77, .106], [0, .95, .129], [0, 1.08, .132], [0, 1.2, .1425], [0, 1.29, .139], [0, 1.345, .108]], .0125, 24, 10), koyuG), [[.86, .131], [.97, .142], [1.08, .145], [1.19, .155], [1.28, .152]].map(([y, z]) => p('parlak', sil(.008, .008, .006, 14), '#f7efe0', [0, y, z], [Math.PI / 2, 0, 0])),
    [-1, 1].map(y => p('kumas', yogur(yk(.085, .012, .075, .005, 4), v => { v.y -= Math.abs(v.x) * .25; }), gomlek, [y * .05, 1.362, .078], [.75, y * .42, -y * .5])), p('kumas', boru([[-.07, 1.375, .03], [-.055, 1.385, -.05], [.055, 1.385, -.05], [.07, 1.375, .03]], .022, 20, 10), gomlek), p('ten', sil(.05, .06, .16, 28), ten, [0, 1.4, 0]),
    [-1, 1].map(y => [p('kumas', boru([[y * .08, .8, 0], [y * .09, .45, .01], [y * .09, .08, 0]], t => .088 - t * .025, 16, 16), '#39465f'), p('parlak', yogur(yk(.1, .08, .25, .035, 5), v => { v.y *= v.z > 0 ? .8 : 1; }), '#5a3320', [y * .09, .045, .04])]), p('koyu', sil(.16, .162, .035, 36), '#3a2114', [0, .79, 0], [0, 0, 0], [1.08, 1, .73]),
  ]));
  // baş
  const b = g.bas = new THREE.Group(); b.position.set(0, 1.445, .005); const kafa = yogur(kure(.13, 56, 44), v => { const t = v.y / .13; v.y *= 1.2; if (t < 0) { v.x *= 1 - .2 * t * t; v.z *= 1 - .1 * t * t; if (v.z > 0) v.z += .012 * t * t; } else v.x *= 1.02; const ya = Math.exp(-((v.y + .035) ** 2 + (Math.abs(v.x) - .066) ** 2) / .0011) * (v.z > 0 ? .009 : 0); v.z += ya; v.x += Math.sign(v.x) * ya * .5; for (const s of [-1, 1]) v.z -= v.z > 0 ? Math.exp(-((v.x - s * .047) ** 2 + (v.y - .022) ** 2) / .0007) * .012 : 0; });
  const by = .115, l = [p('ten', kafa, ten, [0, by, 0]), p('ten', yogur(kure(.024, 24, 18), v => { const t = (v.y + .024) / .048; v.x *= 1.05 - t * .5; v.y *= 1.5; v.z *= 1.15 - t * .5; }), '#d98f66', [0, by - .012, .137], [-.14, 0, 0]), [-1, 1].map(y => p('ten', kure(.0125, 16, 12), '#d98f66', [y * .019, by - .032, .133]))];
  for (const y of [-1, 1]) l.push(p('ten', yogur(kure(.036, 20, 16), v => { v.x *= .42; v.y *= 1.25; v.z *= .85; }), ten, [y * .132, by - .003, -.008], [0, y * .35, 0]), p('ten', simit(.02, .0055, 20, Math.PI * 1.5, 8), kd, [y * .144, by + .002, .002], [0, Math.PI / 2 + y * .3, .6]), p('sac', boru([[y * .021, by + .067, .134], [y * .048, by + .08, .125], [y * .08, by + .066, .1]], t => .0085 * Math.sin(Math.PI * (.2 + t * .72)) + .0015, 14, 8), sac));
  // saç: başı saran kalıp ve öne taranmış tutamlar
  l.push(p('sac', yogur(kure(.139, 48, 36), v => { const on = v.z > 0 ? v.z / .139 : 0; v.y *= 1.2; const sinir = -.045 + on * .15 + (Math.abs(v.x) > .1 && v.z > .0 ? -.045 : 0); if (v.y < sinir) { v.multiplyScalar(.82); } v.y += Math.max(0, v.y) * .06; }), sac, [0, by, -.004]));
  for (let i = 0; i < 11; i++) { const a = (i - 5) / 5, x = a * .095; l.push(p('sac', boru([[x * .75 - .02, by + .13, -.05], [x * .95 - .012, by + .178 - a * a * .03, .03], [x * 1.08 + .012, by + .158 - a * a * .035, .092], [x * 1.1 + .028, by + .118 - a * a * .02, .122 - a * a * .034]], t => .0235 * Math.sin(Math.PI * (.22 + t * .74)) + .002, 16, 10), i % 2 ? sac : '#' + new THREE.Color(sac).multiplyScalar(1.35).getHexString())); }
  // ağız
  l.push(p('ten', boru([[-.036, by - .06, .119], [-.017, by - .069, .131], [0, by - .0715, .1345], [.017, by - .069, .131], [.036, by - .06, .119]], t => .0025 + .003 * Math.sin(Math.PI * t), 20, 8), '#8f3d30'), p('ten', boru([[-.024, by - .073, .124], [0, by - .081, .1315], [.024, by - .073, .124]], t => .002 + .005 * Math.sin(Math.PI * t), 16, 8), '#cd7a62'));
  b.add(kur(l)); g.goz = [-1, 1].map(y => { const m = new THREE.Mesh(kure(.031, 28, 20), M.goz); m.position.set(y * .049, by + .022, .1); b.add(m); return m; });
  g.kapak = [-1, 1].map(y => { const m = kur([p('ten', new THREE.SphereGeometry(.0333, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), ten), p('sac', simit(.0332, .0019, 24, Math.PI, 6), '#1c100a', [0, 0, 0], [Math.PI / 2, 0, 0])], false); m.position.set(y * .049, by + .022, .1); b.add(m); return m; }); g.add(b);
  // kollar: omuz-dirsek-bilek, hedefe uzanır
  g.kol = [-1, 1].map(y => { const u = kur([p('kumas', boru([[0, .02, 0], [0, -.06, 0], [0, -.255, 0]], t => .058 - t * .012, 12, 18), gomlek), p('kumas', kure(.059, 20, 14), gomlek)]), a = new THREE.Group(), e = kur(elYap(y, .55, ten)); a.add(kur([p('kumas', kure(.046, 18, 12), gomlek), p('kumas', boru([[0, 0, 0], [0, -.05, 0], [0, -.1, 0]], .045, 8, 16), gomlek), p('kumas', simit(.043, .009, 24), koyuG, [0, -.1, 0], [Math.PI / 2, 0, 0]), p('ten', boru([[0, -.08, 0], [0, -.16, 0], [0, -.235, 0]], t => .038 - t * .012, 10, 14), ten)])); e.position.y = -.262; e.rotation.set(-Math.PI / 2, 0, 0); a.add(e); g.add(u, a); return { u, a, e, y, omuz: V(y * .182, 1.262, 0), h: V(y * .2, 1.03, .42) }; });
  return g;
}
const ASAGI = V(0, -1, 0), gA = V(), gB = V(), gC = V();
function kolAyar(k) {
  const a = .25, b = .25; gA.copy(k.h).sub(k.omuz); let u = Math.min(gA.length(), a + b - .003); gA.normalize(); gC.set(k.y * .55, -.75, -.4); gC.addScaledVector(gA, -gC.dot(gA)).normalize(); const c = (a * a + u * u - b * b) / (2 * u), h = Math.sqrt(Math.max(0, a * a - c * c)); gB.copy(k.omuz).addScaledVector(gA, c).addScaledVector(gC, h);
  k.u.position.copy(k.omuz); k.u.quaternion.setFromUnitVectors(ASAGI, gC.copy(gB).sub(k.omuz).normalize()); k.a.position.copy(gB); gC.copy(k.omuz).addScaledVector(gA, u).sub(gB).normalize(); k.a.quaternion.setFromUnitVectors(ASAGI, gC);
}

/* ---------- IŞIK ---------- */
function isikKur() {
  const o = new THREE.Scene(), ek = (r, g, k, s) => { const m = new THREE.Mesh(kutu(...s), new THREE.MeshBasicMaterial({ color: new THREE.Color(r).multiplyScalar(g), side: THREE.DoubleSide })); m.position.set(...k); o.add(m); };
  ek('#7a5638', .5, [0, 0, 0], [6, 4, 7]); ek('#cfe6ff', 7, [.4, .5, -3.3], [3.4, 1.5, .1]); for (const x of LAMBALAR) ek('#ffd08a', 16, [x, 1.4, .3], [.35, .1, .35]); ek('#fff2dc', 1.2, [0, 1.9, 1], [5, .1, 4]); ek('#5a2c1c', .5, [0, -1.9, 0], [6, .1, 7]);
  const pm = new THREE.PMREMGenerator(cizer); sahne.environment = pm.fromScene(o, .03).texture; sahne.environmentIntensity = .62; pm.dispose();
  sahne.add(new THREE.HemisphereLight('#fff0d8', '#7a4a30', .55));
  const gn = new THREE.DirectionalLight('#ffcf8e', 5.5); gn.position.set(2.75, 3.05, -9.2); gn.target.position.set(-.1, 1.05, -1); gn.castShadow = true; gn.shadow.mapSize.setScalar(dokunmatik ? 1024 : 2048); Object.assign(gn.shadow.camera, { left: -3.6, right: 3.6, top: 3.2, bottom: -3.2, near: 1, far: 16 }); gn.shadow.bias = -.0005; gn.shadow.normalBias = .02; gn.shadow.radius = 3; sahne.add(gn, gn.target);
  const sp = new THREE.SpotLight('#ffd9a0', 15, 6, .95, .8, 1.6); sp.position.set(.9, 2.7, 1.5); sp.target.position.set(0, .95, -.2); sp.castShadow = true; sp.shadow.mapSize.setScalar(1024); sp.shadow.camera.near = .5; sp.shadow.bias = -.0006; sp.shadow.normalBias = .012; sp.shadow.radius = 5; sahne.add(sp, sp.target);
  for (const x of LAMBALAR) { const l = new THREE.PointLight('#ffbd6b', 1.5, 4, 1.7); l.position.set(x, 2.02, .1); sahne.add(l); const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: D.yumusak, color: '#ffb860', transparent: true, opacity: .42, blending: THREE.AdditiveBlending, depthWrite: false })); h.scale.setScalar(.62); h.position.set(x, 2.1, .1); sahne.add(h); }
  // camdan süzülen ışık
  const hz = new THREE.MeshBasicMaterial({ map: D.kenar, color: '#ffdca8', transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 3.2), hz); m.position.set(-.45 + i * 1.1, 1.25, -2.75); m.rotation.set(.98, 0, -.3, 'YXZ'); sahne.add(m); }
}

/* ---------- OYUN ---------- */
const N = { x: -.25, z: 1.12, yon: -.02, egim: -.22, adim: 0 }, girdi = { x: 0, z: 0 }, O = { t: 0, para: 0, elde: false, pisme: 0, hal: 'gel', ht: 0, sil: 0, el: 0, kareler: 0 };
let mus, tabak, kirinti; const YER = V(.35, TZ, .02), MZ = -.56;
function musteriGelsin() { if (mus) sahne.remove(mus); mus = musteriYap(GOMLEK[kacinci++ % GOMLEK.length]); mus.position.set(2.7, 0, -2.2); sahne.add(mus); O.hal = 'gel'; O.ht = 0; }
const soyle = s => { $('balon').hidden = !s; if (s) $('balon').textContent = s; };
const isler = () => O.sil > 0 ? [] : [O.elde || O.pisme > 0 ? 0 : { ad: 'Al', k: V(-1.15, TZ + .13, .16), f() { O.elde = true; O.el = 0; makine.tost.visible = false; } }, O.elde && O.hal === 'bekle' ? { ad: 'Ver', k: V(.35, 1.3, -.4), r: .4, f() { O.elde = false; O.el = 0; O.pisme = 5; tabak.visible = true; tabak.tost.visible = true; tabak.tost.scale.setScalar(1); O.hal = 'ye'; O.ht = 0; soyle('Eline sağlık Nuri Usta!'); } } : 0, !O.elde && O.hal === 'kirli' ? { ad: 'Sil', k: YER, r: .25, f() { O.sil = 1.5; } } : 0].filter(Boolean);
let secili = null;
function sec() { let e = null, ea = 9; kam.getWorldDirection(gA); for (const i of isler()) { gB.copy(i.k).sub(kam.position); const u = gB.length(), a = Math.acos(Math.min(1, gB.normalize().dot(gA))) - Math.atan((i.r || .22) / u); if (a < .16 && a < ea) { ea = a; e = i; } } if ((e && e.ad) !== (secili && secili.ad)) { $('is').className = e ? '' : 'yok'; if (e) $('is').textContent = e.ad; $('nis').className = e ? 'var' : ''; } secili = e; }
const yap = () => { sec(); if (secili) { secili.f(); secili = null; $('is').className = 'yok'; $('nis').className = ''; } };
const yum = (a, b, h, d) => a + (b - a) * (1 - Math.exp(-h * d)), KOLH = V();
function guncelle(d) {
  O.t += d; O.ht += d; const c = Math.cos(N.yon), s = Math.sin(N.yon), hiz = 1.7 * d; N.x = Math.max(-1.75, Math.min(2, N.x + (girdi.x * c + girdi.z * s) * hiz)); N.z = Math.max(.88, Math.min(1.6, N.z + (-girdi.x * s + girdi.z * c) * hiz)); const yr = Math.hypot(girdi.x, girdi.z); N.adim += yr * d * 8;
  const sal = Math.sin(N.adim) * .014 * Math.min(1, yr) + Math.sin(O.t * 1.4) * .002; kam.position.set(N.x + Math.cos(N.adim / 2) * .006 * yr, 1.6 + sal, N.z); kam.rotation.set(N.egim, N.yon, 0); kam.updateMatrixWorld();
  // makine
  if (O.pisme > 0) { O.pisme -= d; makine.tost.visible = O.pisme < 4.2; if (O.pisme <= 0) O.pisme = 0; } const kap = O.pisme > 0 && O.pisme < 4.2; makine.kapak.rotation.x = yum(makine.kapak.rotation.x, kap ? .05 : -1.12, 7, d); makine.isik.material.color.set(O.pisme > 0 ? '#ff3a1a' : '#5dff6a');
  const yan_ = makine.tost.visible; for (const b of buhar) { b.t += d * .42; if (b.t > 1) { b.t -= 1; b.dx = rasgele(-.08, .08); } b.position.set(-1.15 + (b.dx || 0) + Math.sin(b.t * 5 + b.id) * .025, TZ + .17 + b.t * .42, .17); b.scale.setScalar(.07 + b.t * .2); b.material.opacity = yan_ ? Math.sin(Math.PI * b.t) * .12 : 0; }
  // eller
  O.el = Math.min(1, O.el + d * 3.2); const e = 1 - (1 - O.el) ** 3; tasi.visible = O.elde; bosSol.visible = bosSag.visible = !O.elde; tasi.position.y = -.205 - (1 - e) * .28 + sal * .6; const asa = -.235 + sal * .8 - (1 - e) * .12; bosSol.position.set(-.24, asa, -.46); eller.bez.visible = O.sil > 0;
  if (O.sil > 0) { O.sil -= d; const q = O.sil * 9; gA.copy(YER).add(gB.set(Math.cos(q) * .1, .055, Math.sin(q) * .05)); kam.worldToLocal(gA); const g = Math.min(1, (1.5 - O.sil) * 5, Math.max(0, O.sil) * 6); bosSag.position.lerpVectors(gB.set(.24, asa, -.46), gA, g); gC.copy(bosSag.position).sub(gB.set(.3, -.5, .12)); bosSag.rotation.order = 'YXZ'; bosSag.rotation.set(Math.atan2(gC.y, Math.hypot(gC.x, gC.z)), Math.atan2(-gC.x, -gC.z), 0); kirinti.visible = O.sil > .6; tabak.visible = O.sil > 1.15; if (O.sil <= 0) { kirinti.visible = tabak.visible = false; bosSag.rotation.order = 'XYZ'; bosSag.rotation.set(.42, .35, .15); musteriGelsin(); } } else bosSag.position.set(.24, asa, -.46);
  musteri(d); sec(); balon();
}
function musteri(d) {
  const m = mus, [a, b] = m.kol; let yur = 0, ye = 0;
  if (O.hal === 'gel') { gA.set(.35, 0, MZ).sub(m.position); const u = gA.length(); if (u > .03) { m.position.addScaledVector(gA.normalize(), Math.min(u, d * 1.25)); m.rotation.y = yum(m.rotation.y, u > .5 ? Math.atan2(gA.x, gA.z) : 0, 6, d); yur = 1; } else { m.rotation.y = yum(m.rotation.y, 0, 8, d); O.hal = 'bekle'; O.ht = 0; soyle('Bir kaşarlı tost lütfen!'); } }
  if (O.hal === 'ye') { ye = O.ht > .8; if (O.ht > 2.2 && O.ht - d <= 2.2) soyle(''); const q = Math.max(0, O.ht - 1.2); tabak.tost.scale.setScalar(1); if (O.ht > 8) { tabak.tost.visible = false; kirinti.visible = true; O.para += 45; $('para').textContent = O.para + ' ₺'; soyle('Mis gibiydi! +45 ₺'); O.hal = 'git'; O.ht = 0; } }
  if (O.hal === 'git') { if (O.ht > 1.5) { soyle(''); gA.set(3.6, 0, -2.6).sub(m.position); m.rotation.y = yum(m.rotation.y, Math.atan2(gA.x, gA.z), 5, d); m.position.addScaledVector(gA.normalize(), d * 1.3); yur = 1; if (m.position.x > 2.75) { m.visible = false; O.hal = 'kirli'; } } }
  m.position.y = yur ? Math.abs(Math.sin(O.t * 7)) * .025 : 0; const nef = Math.sin(O.t * 1.8) * .004;
  // baş oyuncuya bakar, yerken tosta
  gA.copy(kam.position).sub(m.position); const by = yur ? 0 : Math.max(-.7, Math.min(.7, Math.atan2(gA.x, gA.z) - m.rotation.y)), isir = ye ? (Math.sin((O.ht - .8) * 2.1 - 1.2) + 1) / 2 : 0; m.bas.rotation.y = yum(m.bas.rotation.y, ye ? by * .3 : by * .75, 5, d); m.bas.rotation.x = yum(m.bas.rotation.x, ye ? .2 - isir * .1 : -.03 + Math.sin(O.t * .9) * .02, 6, d); m.bas.rotation.z = Math.sin(O.t * .7) * .025; m.bas.position.y = 1.445 + nef;
  const kirp = O.t % 3.4 < .13 ? 1 : 0; m.kapak.forEach(k => k.rotation.x = kirp ? .95 : yum(k.rotation.x, ye ? -.3 : -.52, 14, d)); m.goz.forEach(k => { k.rotation.y = by * .25; k.rotation.x = .02; });
  // kollar
  for (const k of [a, b]) { if (yur) KOLH.set(k.y * .25, .84, Math.sin(O.t * 7 + (k.y > 0 ? 0 : Math.PI)) * .16); else if (ye) KOLH.set(k.y * .085, 1.09 + isir * .3, .36 - isir * .06); else KOLH.set(k.y * .2, TZ + .045, .4); k.h.x = yum(k.h.x, KOLH.x, 7, d); k.h.y = yum(k.h.y, KOLH.y + nef, 7, d); k.h.z = yum(k.h.z, KOLH.z, 7, d); kolAyar(k); }
  if (tabak.visible && O.hal === 'ye') { if (ye && O.ht > 1.3) { gA.addVectors(a.h, b.h).multiplyScalar(.5); tabak.tost.position.lerp(gB.set(0, gA.y - TZ + .03, MZ + gA.z + .06 - YER.z), Math.min(1, d * 9)); tabak.tost.rotation.x = -.35 * isir; tabak.tost.scale.set(1 - Math.min(.55, (O.ht - 1.3) * .08), 1, 1); } else { tabak.tost.position.set(0, .012, 0); tabak.tost.rotation.x = 0; } }
}
function balon() { if ($('balon').hidden) return; gA.copy(mus.position); gA.y = 1.87; gA.project(kam); const g = gA.z < 1; $('balon').style.transform = `translate(${(gA.x + 1) / 2 * EN}px,${Math.max(54, (1 - gA.y) / 2 * BOY)}px) translate(-50%,-100%)`; $('balon').style.opacity = g ? 1 : 0; }

/* ---------- EKRAN VE KONTROL ---------- */
let yan = false, EN = 1, BOY = 1, netlik = 2; const nokta = e => yan ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
function boyut() { yan = innerWidth < innerHeight && dokunmatik; EN = yan ? innerHeight : innerWidth; BOY = yan ? innerWidth : innerHeight; const s = $('oyun').style; s.width = EN + 'px'; s.height = BOY + 'px'; s.transform = yan ? `translateX(${BOY}px) rotate(90deg)` : 'none'; document.documentElement.classList.toggle('yan', yan); cizer.setPixelRatio(Math.min(netlik, devicePixelRatio || 1)); cizer.setSize(EN, BOY, false); kam.aspect = EN / BOY; kam.fov = kam.aspect < 1 ? 74 : 54; kam.updateProjectionMatrix(); }
addEventListener('resize', boyut);
let bas = null, bakis = null; const kol = $('kol'), bakin = (x, y, h) => { N.yon -= x * h; N.egim = Math.max(-1.1, Math.min(.8, N.egim - y * h)); };
$('c').addEventListener('pointerdown', e => { const q = nokta(e); if (e.pointerType === 'mouse' || q.x > EN * .42) { bakis = { id: e.pointerId, ...q, x0: q.x, y0: q.y }; if (e.pointerType === 'mouse') { if (document.pointerLockElement) yap(); else try { const s = $('c').requestPointerLock(); s && s.catch && s.catch(() => { }); } catch { } } return; } if (bas) return; bas = { id: e.pointerId, ...q }; kol.style.display = 'block'; kol.style.left = q.x + 'px'; kol.style.top = q.y + 'px'; });
addEventListener('pointermove', e => { const q = nokta(e); if (bakis && e.pointerId === bakis.id && !document.pointerLockElement) { bakin(q.x - bakis.x, q.y - bakis.y, .005); bakis.x = q.x; bakis.y = q.y; } else if (bas && e.pointerId === bas.id) { let x = q.x - bas.x, y = q.y - bas.y; const u = Math.hypot(x, y); if (u > 46) { x *= 46 / u; y *= 46 / u; } girdi.x = x / 46; girdi.z = y / 46; kol.firstChild.style.transform = `translate(${x}px,${y}px)`; } });
const birak = e => { if (bakis && e.pointerId === bakis.id) bakis = null; if (bas && e.pointerId === bas.id) { bas = null; girdi.x = girdi.z = 0; kol.style.display = 'none'; kol.firstChild.style.transform = ''; } }; addEventListener('pointerup', birak); addEventListener('pointercancel', birak);
document.addEventListener('mousemove', e => { if (document.pointerLockElement) bakin(e.movementX, e.movementY, .0022); });
const TUS = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }, basili = new Set(), tuslar = () => { girdi.x = girdi.z = 0; for (const t of basili) { girdi.x += TUS[t][0]; girdi.z += TUS[t][1]; } };
addEventListener('keydown', e => { if (TUS[e.code]) { basili.add(e.code); tuslar(); } if (!e.repeat && (e.code === 'KeyE' || e.code === 'Space')) yap(); }); addEventListener('keyup', e => { basili.delete(e.code); if (TUS[e.code]) tuslar(); }); addEventListener('blur', () => { basili.clear(); girdi.x = girdi.z = 0; });
$('is').addEventListener('click', yap);

/* ---------- BAŞLAT ---------- */
isikKur(); dukkan(); makineKur(); ellerKur();
tabak = new THREE.Group(); tabak.add(tabakYap()); tabak.tost = tostYap(); tabak.add(tabak.tost); tabak.position.copy(YER); tabak.visible = false; temas(0, 0, 0, .36, .36, tabak); sahne.add(tabak);
kirinti = kur(Array.from({ length: 22 }, () => p('mat', yk(rasgele(.004, .011), .004, rasgele(.004, .01), .001, 1), Math.random() < .5 ? '#c98432' : '#8a4a1a', [rasgele(-.17, .17), .003, rasgele(-.1, .13)], [0, Math.random() * 3, 0])), false); kirinti.position.copy(YER); kirinti.visible = false; sahne.add(kirinti);
musteriGelsin(); mus.position.set(.35, 0, MZ); boyut();
let son = 0, olcu = [0, 0], elle = false;
function dongu(z) { const ms = z - son; son = z; if (!elle) { guncelle(Math.min(.05, ms / 1000 || 0)); cizer.shadowMap.needsUpdate = !(O.kareler++ % 2); cizer.render(sahne, kam); if (ms < 250) { olcu[0] += ms; olcu[1]++; if (olcu[0] > 3000) { if (olcu[0] / olcu[1] > 21 && netlik > 1) { netlik -= .35; boyut(); } olcu = [0, 0]; } } } requestAnimationFrame(dongu); }
requestAnimationFrame(dongu);
