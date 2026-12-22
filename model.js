// 3D modeller: karakterler ve eşyalar. Hepsi basit şekillerden, kodla yapılıyor.
'use strict';

const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72 });

// Tek parça şekil: renk + yer + ölçek + dönüş. Sonra hepsi birleştirilip tek model olur (telefonda hızlı çalışsın diye).
function parca(geo, renk, [x, y, z], [sx, sy, sz] = [1, 1, 1], [rx, ry, rz] = [0, 0, 0]) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.deleteAttribute('uv');
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
  const c = new THREE.Color(renk), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
const TOP = new THREE.SphereGeometry(1, 16, 11), SIL = new THREE.CylinderGeometry(1, 1, 1, 20), KONI = new THREE.ConeGeometry(1, 1, 16);
const top_ = (r, p, s, d) => parca(TOP, r, p, typeof s === 'number' ? [s, s, s] : s, d);
const sil = (r, p, yc, h, d) => parca(SIL, r, p, [yc, h, yc], d);
const kut = (r, p, [w, h, d], yv = .06, don) => parca(new THREE.RoundedBoxGeometry(w, h, d, 1, Math.min(yv, w / 2.1, h / 2.1, d / 2.1)), r, p, [1, 1, 1], don);
function birlestir(l, golge = true) { const m = new THREE.Mesh(THREE.mergeGeometries(l), MAT); m.castShadow = golge; m.receiveShadow = true; return m; }

/* ---------- KARAKTERLER (yüzleri +z yönüne bakar) ---------- */
const TEN = '#eeb088';
// Aynı kişi tekrar gelince baştan yapma, hazır modeli kopyala
const KALIP = new Map();
function kopya(ad, yap) {
  if (!KALIP.has(ad)) KALIP.set(ad, yap());
  const k = KALIP.get(ad), g = k.clone(); g.bacak = k.bacak.map(b => g.children[k.children.indexOf(b)]); g.kol = k.kol.map(b => g.children[k.children.indexOf(b)]); return g;
}
function karakter(o) {
  const g = new THREE.Group(), ten = o.ten || TEN;
  const l = [
    top_(o.govde, [0, .78, 0], [.42, .47, .37]),
    top_(ten, [0, 1.44, 0], [.35, .34, .32]),
    top_(ten, [-.35, 1.42, 0], .085), top_(ten, [.35, 1.42, 0], .085),
    top_('#ffffff', [-.12, 1.5, .27], [.082, .1, .06]), top_('#ffffff', [.12, 1.5, .27], [.082, .1, .06]),
    top_('#2a1710', [-.11, 1.5, .322], .04), top_('#2a1710', [.11, 1.5, .322], .04),
    top_('#e08f6c', [0, 1.41, .34], [.075, .065, .06]),
    kut(o.kas || o.sac || '#2a1710', [-.12, 1.64, .285], [.14, .035, .05], .015, [0, 0, .1]), kut(o.kas || o.sac || '#2a1710', [.12, 1.64, .285], [.14, .035, .05], .015, [0, 0, -.1]),
  ];
  if (o.biyik) l.push(top_(o.biyik, [-.085, 1.32, .315], [.12, .045, .05], [0, 0, .28]), top_(o.biyik, [.085, 1.32, .315], [.12, .045, .05], [0, 0, -.28]));
  else l.push(top_('#a34a38', [0, 1.29, .29], [.075, .022, .03]));
  if (o.sac) l.push(top_(o.sac, [0, 1.52, -.07], [.375, .335, .31]), top_(o.sac, [0, 1.74, .06], [.27, .09, .22]));
  if (o.topuz) l.push(top_(o.sac, [0, 1.62, -.4], .16));
  if (o.sapka === 'asci') l.push(top_('#241510', [0, 1.5, -.08], [.365, .29, .3]), sil('#ffffff', [0, 1.77, 0], .29, .2), sil('#f7f3ea', [0, 1.98, 0], .27, .3), top_('#ffffff', [0, 2.17, 0], [.36, .19, .36]));
  if (o.sapka === 'kasket') l.push(top_('#6d6255', [0, 1.71, 0], [.37, .13, .36]), top_('#5c5247', [0, 1.68, .27], [.24, .04, .17]));
  if (o.sapka === 'garson') l.push(sil('#d23a30', [0, 1.77, -.02], .27, .13), top_('#d23a30', [0, 1.83, -.02], [.27, .06, .27]));
  if (o.ortu) l.push(top_(o.ortu, [0, 1.5, -.06], [.41, .4, .33]), top_(o.ortu, [0, 1.13, .05], [.35, .15, .33]));
  if (o.onluk) l.push(top_(o.onluk, [0, .72, .055], [.405, .41, .355]), kut(o.onluk, [0, 1.02, .32], [.36, .24, .05], .02, [-.3, 0, 0]));
  if (o.kravat) l.push(kut('#ffffff', [0, 1.0, .31], [.2, .24, .05], .02, [-.3, 0, 0]), kut(o.kravat, [0, .96, .35], [.07, .28, .04], .015, [-.2, 0, 0]));
  g.add(birlestir(l));
  g.bacak = [-1, 1].map(y => { const b = birlestir([sil(o.pantolon || '#4a4038', [0, -.14, 0], .11, .3), top_('#4b2d1c', [0, -.3, .05], [.13, .08, .19])]); b.position.set(y * .17, .38, 0); g.add(b); return b; });
  g.kol = [-1, 1].map(y => { const k = birlestir([top_(o.kol || o.govde, [0, -.09, 0], [.12, .18, .13]), sil(o.uzunKol ? o.govde : ten, [0, -.27, 0], .068, .22), top_(ten, [0, -.4, 0], .09)]); k.position.set(y * .43, 1.0, 0); k.rotation.z = y * .28; g.add(k); return k; });
  return g;
}
function penguen(marti) {
  const SY = marti ? '#ffffff' : '#22262e', KN = marti ? '#9aa7b3' : '#22262e', GV = marti ? '#4fb3bf' : '#ffffff';
  const g = new THREE.Group();
  g.add(birlestir([
    top_(GV, [0, .62, 0], [.42, .5, .38]), top_(SY, [0, 1.3, -.02], [.35, .34, .32]), top_('#ffffff', [-.12, 1.25, .13], [.16, .19, .19]), top_('#ffffff', [.12, 1.25, .13], [.16, .19, .19]),
    kut('#111318', [-.13, 1.37, .3], [.21, .13, .06], .03), kut('#111318', [.13, 1.37, .3], [.21, .13, .06], .03), kut('#111318', [0, 1.4, .31], [.1, .03, .04], .01),
    parca(KONI, marti ? '#f5b921' : '#f28a1e', [0, 1.21, marti ? .43 : .39], [.08, marti ? .32 : .2, .07], [Math.PI / 2, 0, 0]), kut('#dcd6ca', [0, .6, .06], [.78, .09, .72], .04), kut('#e9e4da', [.03, .9, .33], [.07, .42, .05], .02, [-.25, 0, .3]),
  ]));
  g.bacak = [-1, 1].map(y => { const b = birlestir([top_('#f28a1e', [0, -.1, .1], [.15, .06, .21])]); b.position.set(y * .18, .16, 0); g.add(b); return b; });
  g.kol = [-1, 1].map(y => { const k = birlestir([top_(marti ? KN : '#ffffff', [0, -.16, 0], [.12, .25, .15]), top_(KN, [0, -.38, 0], [.08, .12, .1])]); k.position.set(y * .42, .92, 0); k.rotation.z = y * .35; g.add(k); return k; });
  return g;
}
const KISILER = {
  cemal: { govde: '#3f9d80', sac: '#4b2a17', uzunKol: 1, pantolon: '#3b4a63' },
  teyze: { govde: '#7a55a8', ortu: '#c4303c', uzunKol: 1, pantolon: '#5a3f7d' },
  ogrenci: { govde: '#e8a72c', sac: '#20140f', pantolon: '#36517c' },
  mudur: { govde: '#39465f', kravat: '#c2342d', uzunKol: 1, pantolon: '#2e384c', biyik: '#6b5a4c', kas: '#6b5a4c' },
  dede: { govde: '#8c6a4a', sapka: 'kasket', biyik: '#f3f0ea', kas: '#f3f0ea', uzunKol: 1 },
  elif: { govde: '#e06a86', sac: '#6d3a1c', topuz: 1, pantolon: '#48618f' },
};
const KIYAFET = { cemal: ['#3f9d80', '#c9573e', '#4a78b5'], teyze: ['#7a55a8', '#3f8f8a', '#b8653a'], ogrenci: ['#e8a72c', '#5aa7d6', '#8fbf4d'], mudur: ['#39465f', '#5b4636', '#4d5a52'], dede: ['#8c6a4a', '#5f7d5a', '#7a4d55'], elif: ['#e06a86', '#f0c23c', '#6fb8a6'] };
const ORTU = ['#c4303c', '#e8c34a', '#f0eadf'];
const nuriYap = () => karakter({ govde: '#ffffff', onluk: '#c98b1f', sapka: 'asci', biyik: '#1d120d' });
const garsonYap = () => karakter({ govde: '#ffffff', onluk: '#a32622', sapka: 'garson', sac: '#35211a', pantolon: '#2b2b33' });
const kasiyerYap = () => karakter({ govde: '#2f7d6b', kravat: '#f0c23c', sac: '#7a2f1c', topuz: 1, uzunKol: 1, pantolon: '#2b2b33' });
const ustaYap = () => karakter({ govde: '#f3efe6', onluk: '#3f6f8f', sapka: 'asci', biyik: '#8a5a30', kas: '#8a5a30' });

const zabitaYap = () => { const g = karakter({ govde: '#2f5fa8', sac: '#2a1a12', biyik: '#2a1a12', uzunKol: 1, pantolon: '#1f2f4f' }); g.add(birlestir([sil('#1f3f78', [0, 1.8, 0], .36, .13), top_('#2f5fa8', [0, 1.88, 0], [.4, .09, .4]), top_('#16233f', [0, 1.75, .3], [.24, .035, .16]), top_('#ffd34d', [0, 1.83, .36], .055), kut('#fffaf0', [.3, .86, .5], [.3, .38, .04], .01, [-.5, 0, 0]), kut('#a5663c', [.3, .85, .48], [.35, .43, .03], .01, [-.5, 0, 0])])); return g; };
// Kurye: mahallede motorla, sahilde deniz motoruyla gider (öne, +z yönüne bakar)
const temizlikciYap = () => karakter({ govde: '#6fb7c9', onluk: '#f2c230', sac: '#5a3420', ortu: '#e8604c', uzunKol: 1, pantolon: '#3a5a78' });
function paspasYap() { const g = new THREE.Group(); g.add(birlestir([sil('#c98a4a', [0, -.12, 0], .028, 1.35), kut('#4b91c9', [0, -.78, .02], [.34, .07, .16], .02), top_('#f4f1ea', [0, -.86, .03], [.25, .07, .17])])); g.position.set(.12, .95, .5); return g; }
function kuryeYap(deniz) {
  const g = new THREE.Group(), l = deniz
    ? [kut('#f2f6f8', [0, .22, 0], [.95, .42, 2.3], .18), top_('#2f9fb0', [0, .34, .95], [.44, .3, .55]), kut('#2f9fb0', [0, .58, -.15], [.42, .3, 1.2], .1), sil('#26262b', [0, .98, .55], .035, .75, [0, 0, Math.PI / 2])]
    : [sil('#26262b', [0, .3, .78], .3, .16, [0, 0, Math.PI / 2]), sil('#26262b', [0, .3, -.7], .3, .16, [0, 0, Math.PI / 2]), sil('#c9cdd2', [0, .3, .78], .14, .18, [0, 0, Math.PI / 2]), sil('#c9cdd2', [0, .3, -.7], .14, .18, [0, 0, Math.PI / 2]), kut('#d23a30', [0, .42, 0], [.42, .16, 1.1], .06), kut('#d23a30', [0, .62, -.45], [.4, .36, .75], .12), kut('#d23a30', [0, .75, .62], [.42, .7, .14], .06, [-.2, 0, 0]), top_('#fff3b0', [0, .92, .72], .1), sil('#26262b', [0, 1.12, .55], .035, .75, [0, 0, Math.PI / 2])];
  l.push(kut('#f2a51c', [0, 1.1, -.95], [.7, .6, .62], .06), kut('#fffaf0', [0, 1.12, -1.27], [.42, .3, .02], .01)); g.add(birlestir(l));
  const k = karakter({ govde: '#f2a51c', uzunKol: 1, pantolon: '#36517c' }); k.add(birlestir([top_('#d23a30', [0, 1.6, -.05], [.4, .34, .38])])); k.position.set(0, .42, -.2); k.bacak.forEach(b => b.rotation.x = -1.3); k.kol.forEach(c => c.rotation.x = -1.1); g.add(k); return g;
}

/* ---------- YİYECEK VE PARA ---------- */
const tostGeo = birlestir([kut('#c9822f', [0, .045, 0], [.46, .075, .36], .03), kut('#ffc93f', [0, .1, 0], [.49, .045, .39], .02), kut('#d8953a', [0, .155, 0], [.46, .075, .36], .03), ...[-.13, 0, .13].map(x => kut('#8a4a1a', [x, .195, 0], [.035, .012, .33], .005))]).geometry;
const ayranGeo = birlestir([parca(new THREE.CylinderGeometry(.12, .09, .28, 16), '#f4f8fb', [0, .14, 0]), sil('#4b91c9', [0, .13, 0], .114, .08), sil('#ffffff', [0, .29, 0], .105, .03)]).geometry;
const balikGeo = birlestir([kut('#c9822f', [0, .045, 0], [.46, .075, .36], .03), top_('#8fb4c7', [.03, .12, 0], [.3, .05, .12]), parca(KONI, '#7299ad', [-.29, .12, 0], [.1, .14, .04], [0, 0, -Math.PI / 2]), kut('#6fae4a', [0, .095, .02], [.48, .03, .38], .01), kut('#d8953a', [0, .18, 0], [.44, .07, .3], .03)]).geometry;
const limonGeo = birlestir([parca(new THREE.CylinderGeometry(.12, .09, .28, 16), '#ffe36b', [0, .14, 0]), sil('#fff7c9', [0, .285, 0], .108, .02), sil('#e0503e', [.04, .34, 0], .014, .22, [0, 0, -.2]), sil('#f7c928', [-.1, .3, 0], .06, .025, [0, 0, 1.4])]).geometry;
const ESYA = { tost: { geo: tostGeo, h: .2 }, ayran: { geo: ayranGeo, h: .3 }, balik: { geo: balikGeo, h: .22 }, limon: { geo: limonGeo, h: .3 } };
const paraGeo = birlestir([kut('#4f9d57', [0, .03, 0], [.38, .055, .2], .015), kut('#e8f3df', [0, .034, 0], [.09, .058, .205], .01)]).geometry;
const kirliGeo = birlestir([sil('#f3ece0', [0, .02, 0], .2, .035), kut('#c98a3c', [.05, .05, .02], [.1, .05, .07], .02), kut('#8a4a1a', [-.07, .05, -.04], [.06, .04, .05], .015), top_('#d8402f', [0, .045, .1], [.05, .015, .04])]).geometry;
const copGeo = birlestir([top_('#fffdf6', [0, .07, 0], [.15, .08, .13]), kut('#f4f1ea', [.17, .03, .1], [.24, .03, .2], .01, [0, .5, .1]), sil('#d8402f', [-.19, .08, .06], .075, .2, [1.5, 0, .7]), top_('#9a7434', [.02, .015, -.12], [.2, .012, .12])]).geometry;
const lekeGeo = birlestir([top_('#b98a4a', [0, .012, 0], [.36, .012, .26]), top_('#b98a4a', [.36, .012, .16], [.15, .01, .12]), top_('#b98a4a', [-.3, .012, -.18], [.12, .01, .1]), top_('#d9b47a', [-.06, .02, -.03], [.2, .01, .13])], false).geometry;
function esya(geo) { const m = new THREE.Mesh(geo, MAT); m.castShadow = true; return m; }

/* ---------- MOBİLYA ---------- */
function masaYap(bahce) {
  const t = bahce ? '#f4f1ea' : '#a4683a', l = [sil(bahce ? '#d23a30' : '#b57743', [0, .74, 0], .56, .07), sil(t, [0, .37, 0], .06, .7), sil(t, [0, .03, 0], .3, .05)];
  for (const y of [-1, 1]) { l.push(kut(bahce ? '#f4f1ea' : '#c8423a', [y, .43, 0], [.52, .09, .52], .04), kut(bahce ? '#f4f1ea' : '#8a5430', [y * 1.25, .75, 0], [.07, .6, .5], .03)); for (const a of [-.2, .2]) for (const b of [-.2, .2]) l.push(sil('#6d4025', [y + a, .2, b], .03, .4)); }
  if (bahce) l.push(sil('#e8e2d4', [0, 1.3, 0], .035, 1.2));
  return birlestir(l);
}
function tezgahYap(tur) {
  const l = [kut('#8a5230', [0, .45, 0], [2.4, .9, .95], .05), kut('#e9d3a8', [0, .93, 0], [2.52, .09, 1.05], .03)];
  for (let i = -2; i <= 2; i++) l.push(kut('#a5663c', [i * .46, .45, .47], [.38, .66, .05], .02));
  if (tur === 'tost' || tur === 'balik') l.push(kut('#3a3d44', [-.6, 1.06, 0], [.95, .2, .7], .05), kut('#ff7a2e', [-.6, 1.165, 0], [.84, .03, .58], .01), kut('#b9bfc7', [-.6, 1.4, -.27], [.95, .56, .12], .05, [-.3, 0, 0]), sil('#2a2c31', [-.6, 1.62, -.12], .035, .6, [0, 0, Math.PI / 2]), kut('#d23a30', [-.25, 1.06, .36], [.07, .07, .03], .02));
  else l.push(sil(tur === 'limon' ? '#ffe36b' : '#dfe7ee', [-.6, 1.3, -.05], .33, .66), sil(tur === 'limon' ? '#7fb84c' : '#4b91c9', [-.6, 1.3, -.05], .337, .24), top_('#c5d0d9', [-.6, 1.63, -.05], [.33, .12, .33]), kut('#8d99a5', [-.6, 1.12, .33], [.09, .09, .18], .03));
  l.push(kut('#fffaf0', [.6, 1.0, 0], [.9, .05, .72], .02));
  return birlestir(l);
}
function klozetYap() {
  return birlestir([sil('#ffffff', [0, .2, 0], .2, .4), top_('#ffffff', [0, .4, .05], [.32, .13, .38]), kut('#ffffff', [0, .72, -.36], [.62, .62, .24], .06), kut('#c9d3da', [0, 1.05, -.36], [.16, .05, .1], .02),
    kut('#ffffff', [1.7, .78, -.2], [.72, .16, .5], .06), sil('#ffffff', [1.7, .36, -.25], .1, .72), kut('#aebac3', [1.7, .95, -.36], [.06, .22, .06], .02), kut('#bfe3ee', [1.7, 1.45, -.5], [.6, .7, .04], .02), sil('#fffdf6', [.62, .62, -.42], .1, .16, [0, 0, Math.PI / 2])]);
}
function agacYap() { return birlestir([sil('#7d5332', [0, .5, 0], .13, 1), top_('#5f9a4a', [0, 1.6, 0], [.8, .85, .8]), top_('#75b05a', [.3, 2.1, .1], [.5, .5, .5]), top_('#538a40', [-.38, 1.95, -.1], [.45, .45, .45])]); }

function palmiyeYap() {
  const l = []; for (let i = 0; i < 6; i++) l.push(sil(i % 2 ? '#a9784a' : '#956639', [i * i * .02, .25 + i * .45, 0], .13 - i * .008, .47));
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; l.push(top_(i % 2 ? '#4f9d4a' : '#63b356', [.5 + Math.cos(a) * .62, 2.72, Math.sin(a) * .62], [.72, .06, .2], [0, -a, 0]), top_(i % 2 ? '#4f9d4a' : '#63b356', [.5 + Math.cos(a) * 1.2, 2.52, Math.sin(a) * 1.2], [.34, .05, .13], [0, -a, 0])); }
  l.push(top_('#6b4426', [.62, 2.55, .12], .12), top_('#6b4426', [.4, 2.55, .14], .12)); return birlestir(l);
}
function dolmusYap() {
  const l = [kut('#f2b632', [0, .85, 0], [3.6, 1.0, 1.6], .18), kut('#f7c74f', [-.1, 1.62, 0], [3.1, .75, 1.45], .2), kut('#5b3a22', [0, .52, 0], [3.66, .16, 1.64], .05)];
  for (const z of [-.735, .735]) for (let i = 0; i < 4; i++) l.push(kut('#bfe3ee', [-1.2 + i * .74, 1.62, z], [.58, .44, .04], .015));
  for (const x of [-1.15, 1.15]) for (const z of [-.72, .72]) l.push(sil('#26262b', [x, .36, z], .36, .24, [Math.PI / 2, 0, 0]), sil('#c9cdd2', [x, .36, z * 1.13], .17, .1, [Math.PI / 2, 0, 0]));
  l.push(kut('#fffaf0', [1.82, .85, .5], [.06, .2, .26], .03), kut('#fffaf0', [1.82, .85, -.5], [.06, .2, .26], .03)); return birlestir(l);
}
function tekneYap() {
  const l = [kut('#ffffff', [0, .35, 0], [3.4, .7, 1.5], .25), top_('#ffffff', [1.7, .42, 0], [.8, .32, .7]), kut('#d23a30', [0, .66, 0], [3.5, .12, 1.56], .05), kut('#b57743', [0, .7, 0], [3.0, .1, 1.2], .03), kut('#4fb3bf', [-.5, 1.2, 0], [1.2, .95, 1], .1), kut('#fffaf0', [-.5, 1.72, 0], [1.6, .1, 1.3], .04)];
  for (const z of [-.51, .51]) l.push(kut('#d9f1f5', [-.5, 1.35, z], [.7, .4, .04], .015)); l.push(sil('#8a5430', [.9, 1.4, 0], .04, 1.5), kut('#d23a30', [.66, 1.98, 0], [.46, .28, .03], .01)); return birlestir(l);
}

/* ---------- YAZI / BALON DOKULARI ---------- */
function tuval(w, h, ciz) { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const YAZI = b => `900 ${b}px "Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif`;
function ikon(x, tur, px, py, s = 1) {
  x.save(); x.translate(px, py); x.scale(s, s); x.lineWidth = 3; x.strokeStyle = '#5b2a10';
  if (tur === 'tost') { x.fillStyle = '#d8953a'; x.beginPath(); x.roundRect(-22, -17, 44, 34, 8); x.fill(); x.stroke(); x.fillStyle = '#ffc93f'; x.fillRect(-20, 7, 40, 5); x.beginPath(); for (const a of [-10, 0, 10]) { x.moveTo(a - 5, 3); x.lineTo(a + 5, -11); } x.stroke(); }
  else if (tur === 'balik') { x.fillStyle = '#d8953a'; x.beginPath(); x.roundRect(-22, -17, 44, 34, 8); x.fill(); x.stroke(); x.fillStyle = '#9cc3d6'; x.beginPath(); x.ellipse(3, 0, 13, 7, 0, 0, 7); x.moveTo(-8, 0); x.lineTo(-17, -7); x.lineTo(-17, 7); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#2a1710'; x.beginPath(); x.arc(9, -2, 2, 0, 7); x.fill(); }
  else if (tur === 'limon') { x.fillStyle = '#ffe36b'; x.beginPath(); x.moveTo(-14, -16); x.lineTo(14, -16); x.lineTo(10, 20); x.lineTo(-10, 20); x.closePath(); x.fill(); x.stroke(); x.strokeStyle = '#d23a30'; x.beginPath(); x.moveTo(2, -10); x.lineTo(8, -25); x.stroke(); }
  else { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-14, -20); x.lineTo(14, -20); x.lineTo(10, 20); x.lineTo(-10, 20); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#4b91c9'; x.fillRect(-12, -6, 24, 12); }
  x.restore();
}
