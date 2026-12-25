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
// Küçük parçalar daha az üçgenle çizilir, telefonda fark edilmez
const TOPLAR = [[6, 5], [10, 7], [14, 10]].map(a => new THREE.SphereGeometry(1, ...a)), SILLER = [6, 10, 18].map(n => new THREE.CylinderGeometry(1, 1, 1, n)), KONI = new THREE.ConeGeometry(1, 1, 12), ELMAS = new THREE.SphereGeometry(1, 5, 3), KONI5 = new THREE.ConeGeometry(1, 1, 5), DUZ = new THREE.PlaneGeometry(1, 1), SIL = SILLER[1];
const boyuna = u => u < .07 ? 0 : u < .24 ? 1 : 2;
const top_ = (r, p, s, d) => { const o = typeof s === 'number' ? [s, s, s] : s; return parca(TOPLAR[boyuna(Math.max(...o))], r, p, o, d); };
const sil = (r, p, yc, h, d) => parca(SILLER[boyuna(yc)], r, p, [yc, h, yc], d);
const KUTU = new THREE.BoxGeometry(1, 1, 1);
const kut = (r, p, [w, h, d], yv = .06, don) => Math.min(w, h, d) < .1 || yv < .025 ? parca(KUTU, r, p, [w, h, d], don) : parca(new THREE.RoundedBoxGeometry(w, h, d, 1, Math.min(yv, w / 2.1, h / 2.1, d / 2.1)), r, p, [1, 1, 1], don);
// Gölge haritasına yalnız büyük parçalar çizilir: onlar başa dizilir, geometry.golge kaç köşenin gölge yaptığını söyler.
// İp, tel, göz, düğme gibi küçüklerin gölgesi zaten seçilmiyordu, telefonu boşuna yoruyordu.
function birlestir(l, golge = true) {
  const boy = l.map(g => { g.computeBoundingBox(); const b = g.boundingBox, s = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z].sort((a, c) => c - a); return s; }), es = Math.min(.3, .5 * Math.max(...boy.map(b => b[0]))), iri = [], ufak = [];
  l.forEach((g, i) => (boy[i][0] > es && boy[i][1] > .07 ? iri : ufak).push(g));
  const m = new THREE.Mesh(THREE.mergeGeometries([...iri, ...ufak]), MAT); m.geometry.golge = iri.reduce((n, g) => n + g.attributes.position.count, 0); m.castShadow = golge; m.receiveShadow = true; return m;
}
THREE.Mesh.prototype.onBeforeShadow = function (r, o, k, gk, g) { if (g.golge !== undefined) g.setDrawRange(0, g.golge); };
THREE.Mesh.prototype.onAfterShadow = function (r, o, k, gk, g) { if (g.golge !== undefined) g.setDrawRange(0, Infinity); };
// Hazır modelleri (yerleri değişmeyecekse) tek modele çevirir
function topla(l) {
  const kes = (g, a, b) => { const y = new THREE.BufferGeometry(); for (const ad of ['position', 'normal', 'color']) y.setAttribute(ad, new THREE.BufferAttribute(g.attributes[ad].array.slice(a * 3, b * 3), 3)); return y; }, bas = [], son = [];
  for (const o of l) { const g = o.geometry.clone().applyMatrix4(o.matrixWorld), n = g.attributes.position.count, k = o.geometry.golge ?? n; if (k) bas.push(kes(g, 0, k)); if (k < n) son.push(kes(g, k, n)); }
  const m = new THREE.Mesh(THREE.mergeGeometries([...bas, ...son]), MAT); m.geometry.golge = bas.reduce((n, g) => n + g.attributes.position.count, 0); m.castShadow = m.receiveShadow = true; return m;
}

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
  g.bacak = [-1, 1].map(y => { const b = birlestir([sil(o.pantolon || '#4a4038', [0, -.14, 0], .11, .3), top_(o.ayak || '#4b2d1c', [0, -.3, .05], [.13, .08, .19]), ...(o.cizme ? [sil(o.ayak, [0, -.17, 0], .125, .2)] : [])]); b.position.set(y * .17, .38, 0); g.add(b); return b; });
  g.kol = [-1, 1].map(y => { const k = birlestir([top_(o.kol || o.govde, [0, -.09, 0], [.12, .18, .13]), sil(o.uzunKol ? o.govde : ten, [0, -.27, 0], .068, .22), top_(ten, [0, -.4, 0], .09)]); k.position.set(y * .43, 1.0, 0); k.rotation.z = y * .28; g.add(k); return k; });
  for (const u of [...g.bacak, ...g.kol]) u.castShadow = false;   // gövdenin gölgesi yeter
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
const DAYILAR = { dede: KISILER.dede, riza: { govde: '#4a5d6b', sac: '#a19b94', biyik: '#8b857e', kas: '#8b857e', uzunKol: 1, pantolon: '#3a3a40' }, kel: { govde: '#6b4b3a', biyik: '#2a1a12', kas: '#2a1a12', pantolon: '#43505c' }, hasan: { govde: '#6b7a4a', sapka: 'kasket', biyik: '#5a4030', kas: '#5a4030', uzunKol: 1 } };
Object.assign(KIYAFET, { riza: ['#4a5d6b', '#7d5a42', '#59704f'], kel: ['#6b4b3a', '#3f6f8f', '#8a7a4a'], hasan: ['#6b7a4a', '#8a4a3a', '#4f5f80'] });
const ORTU = ['#c4303c', '#e8c34a', '#f0eadf'];
// Nuri'nin dolabı. fiyat: parayla alınır, sube: o dükkân açılınca hediye, gorev: günlük görevden çıkar, buyuk: 30 günlük ödül (kaçıncı), hiçbiri yoksa baştan var.
const onde = y => .055 + .35 * Math.sqrt(Math.max(0, 1 - ((y - .72) / .41) ** 2)), kemer = r => [sil(r, [0, .55, 0], .375, .07), kut('#ffcf4d', [0, .55, .34], [.12, .1, .04], 0)];
const cizgi = r => [.6, .78, .96].map(y => { const f = Math.sqrt(1 - ((y - .78) / .47) ** 2); return parca(SILLER[2], r, [0, y, 0], [.428 * f, .07, .378 * f]); });
const siper = r => top_(r, [0, 1.7, .31], [.25, .035, .18]);
const GIYSI = {
  sapka: {
    asci: { ad: 'Aşçı şapkası' }, yok: { ad: 'Şapkasız' },
    kasket: { ad: 'Kasket', fiyat: 500, yap: () => [top_('#6d6255', [0, 1.75, 0], [.4, .15, .39]), siper('#5c5247')] },
    bere: { ad: 'Bere', sube: 3, yap: () => [top_('#2f6b52', [.05, 1.79, -.03], [.42, .13, .41], [0, 0, -.14]), top_('#2f6b52', [.05, 1.93, -.03], .045)] },
    hasir: { ad: 'Hasır şapka', sube: 2, yap: () => [sil('#e8c878', [0, 1.74, 0], .56, .04), sil('#e8c878', [0, 1.86, 0], .31, .22), sil('#c4303c', [0, 1.79, 0], .32, .07)] },
    kaptan: { ad: 'Kaptan şapkası', fiyat: 8000, yap: () => [sil('#26324f', [0, 1.77, 0], .37, .1), top_('#ffffff', [0, 1.88, 0], [.43, .1, .43]), siper('#16233f'), top_('#ffd34d', [0, 1.8, .37], .06)] },
    fotr: { ad: 'Fötr şapka', fiyat: 15000, yap: () => [sil('#2d2f38', [0, 1.74, 0], .5, .04), sil('#2d2f38', [0, 1.87, 0], .31, .24), sil('#a32622', [0, 1.79, 0], .32, .06)] },
    tac: { ad: 'Altın taç', fiyat: 100000, yap: () => [sil('#ffc93f', [0, 1.81, 0], .33, .14), ...[0, 1, 2, 3, 4, 5].flatMap(i => { const a = i * Math.PI / 3 + Math.PI / 2; return [parca(KONI, '#ffc93f', [Math.cos(a) * .27, 1.96, Math.sin(a) * .27], [.09, .2, .09]), top_(i % 2 ? '#3f7fd0' : '#d23a30', [Math.cos(a) * .33, 1.82, Math.sin(a) * .33], .045)]; })] },
    korsan: { ad: 'Korsan şapkası', gorev: 1, yap: () => [top_('#22262e', [0, 1.8, .04], [.56, .15, .3]), top_('#22262e', [0, 1.92, -.02], [.34, .18, .3]), top_('#ffffff', [0, 1.87, .33], .07), kut('#ffffff', [0, 1.79, .335], [.2, .03, .03], 0, [0, 0, .4]), kut('#ffffff', [0, 1.79, .335], [.2, .03, .03], 0, [0, 0, -.4])] },
    kovboy: { ad: 'Kovboy şapkası', gorev: 1, yap: () => [sil('#a5663c', [0, 1.75, 0], .5, .05), ...[-1, 1].map(y => top_('#a5663c', [y * .46, 1.82, 0], [.1, .08, .36])), sil('#a5663c', [0, 1.89, 0], .29, .26), sil('#5c3a20', [0, 1.8, 0], .3, .07)] },
    sihir: { ad: 'Sihirbaz şapkası', gorev: 1, yap: () => [sil('#3f3a8f', [0, 1.74, 0], .52, .04), parca(KONI, '#3f3a8f', [0, 2.12, 0], [.34, .78, .34]), sil('#ffcf4d', [0, 1.79, 0], .33, .06), top_('#ffcf4d', [.12, 1.98, .2], .045), top_('#ffcf4d', [-.1, 2.12, .13], .04), top_('#ffcf4d', [.02, 2.3, .08], .035)] },
    kulaklik: { ad: 'Kulaklık', gorev: 1, yap: () => [top_('#241510', [0, 1.72, -.02], [.3, .1, .28]), kut('#ff4fa3', [0, 1.87, 0], [.56, .06, .12], 0), ...[-1, 1].flatMap(y => [kut('#ff4fa3', [y * .34, 1.72, 0], [.06, .34, .12], 0, [0, 0, y * .25]), top_('#22262e', [y * .39, 1.5, 0], [.08, .15, .15])])] },
    astro: { ad: 'Astronot başlığı', gorev: 1, yap: () => [top_('#f4f6f8', [0, 1.56, -.13], [.47, .46, .4]), sil('#d7dde2', [0, 1.14, 0], .33, .1), top_('#e8792c', [-.44, 1.5, -.08], [.08, .13, .13]), top_('#e8792c', [.44, 1.5, -.08], [.08, .13, .13]), kut('#e8792c', [0, 2, -.12], [.1, .06, .5], 0)] },
    parti: { ad: 'Parti şapkası', gorev: 1, yap: () => [parca(KONI, '#2f9fb0', [0, 2.02, 0], [.23, .5, .23]), sil('#ffcf4d', [0, 1.79, 0], .24, .05), top_('#ff4fa3', [0, 2.28, 0], .08), top_('#ffcf4d', [.08, 1.96, .13], .035), top_('#ff4fa3', [-.07, 1.88, .18], .035)] },
    altinasci: { ad: 'Altın aşçı şapkası', buyuk: 0, yap: () => [sil('#ffc93f', [0, 1.77, 0], .29, .2), sil('#f2b51d', [0, 1.98, 0], .27, .3), top_('#ffd95e', [0, 2.17, 0], [.36, .19, .36]), top_('#d23a30', [0, 1.79, .28], .055)] },
    kavuk: { ad: 'Padişah kavuğu', buyuk: 1, yap: () => [sil('#c9a24a', [0, 1.74, 0], .36, .07), top_('#ffffff', [0, 1.95, 0], [.45, .27, .43]), top_('#8d1f2b', [0, 2.16, 0], [.2, .15, .2]), top_('#ffcf4d', [0, 1.94, .42], .075), top_('#d23a30', [0, 1.94, .48], .04), top_('#2f9f6b', [0, 2.22, .34], [.05, .24, .04], [-.25, 0, 0])] },
    super: { ad: 'Süper maske', buyuk: 2, yap: () => [top_('#241510', [0, 1.74, .02], [.29, .11, .27]), kut('#2f5fd0', [0, 1.6, .29], [.52, .07, .09], .02), kut('#2f5fd0', [0, 1.39, .33], [.3, .035, .03], 0), ...[-1, 1].map(y => kut('#2f5fd0', [y * .3, 1.51, .2], [.07, .2, .22], .02))] },
  },
  onluk: {
    turuncu: { ad: 'Turuncu önlük', renk: '#c98b1f' }, yok: { ad: 'Önlüksüz' }, kirmizi: { ad: 'Kırmızı önlük', renk: '#c4302a', fiyat: 400 }, mavi: { ad: 'Balıkçı önlüğü', renk: '#2f6fa8', sube: 2 },
    yesil: { ad: 'Barista önlüğü', renk: '#2f6b52', sube: 3 }, mor: { ad: 'Kuaför önlüğü', renk: '#8a3f7a', sube: 5 }, altin: { ad: 'Altın önlük', renk: '#f2b51d', fiyat: 60000 },
    kalp: { ad: 'Kalpli önlük', renk: '#ffd9e4', gorev: 1, yap: () => [top_('#d2304a', [-.055, .8, onde(.8)], [.075, .07, .035]), top_('#d2304a', [.055, .8, onde(.8)], [.075, .07, .035]), parca(KONI, '#d2304a', [0, .71, onde(.71)], [.11, .15, .035], [Math.PI, 0, 0])] },
    yildiz: { ad: 'Yıldızlı önlük', renk: '#26324f', gorev: 1, yap: () => [[0, .92, .05], [-.13, .8, .04], [.13, .76, .045], [-.05, .64, .04], [.12, .56, .035]].map(([x, y, r]) => top_('#ffcf4d', [x, y, onde(y) - Math.abs(x) * .12], [r, r, .025])) },
    gokkusagi: { ad: 'Gökkuşağı önlük', renk: '#ffffff', gorev: 1, yap: () => ['#d23a30', '#f28a1e', '#ffcf4d', '#4caf3c', '#2f6fa8'].map((r, i) => kut(r, [0, .92 - i * .085, onde(.92 - i * .085) - .012], [.36, .06, .04], 0)) },
    altinyildiz: { ad: 'Yıldızlı altın önlük', renk: '#fff3cf', buyuk: 0, yap: () => [top_('#f2b51d', [0, .76, onde(.76)], [.1, .1, .03]), sil('#f2b51d', [0, .5, .02], .37, .05)] },
  },
  ust: {
    beyaz: { ad: 'Beyaz gömlek', o: { govde: '#ffffff' } }, mavi: { ad: 'Mavi tişört', fiyat: 600, o: { govde: '#4a8fd0', pantolon: '#36517c' } }, cizgili: { ad: 'Çizgili tişört', sube: 2, o: { govde: '#ffffff', pantolon: '#36517c' }, yap: () => cizgi('#2f5fa8') },
    siyah: { ad: 'Siyah tişört', sube: 3, o: { govde: '#33333b', pantolon: '#5a4632' } }, yelek: { ad: 'Kahveci yeleği', sube: 4, o: { govde: '#7a2a2a', kol: '#ffffff', pantolon: '#2b2b33' }, yap: () => [top_('#ffffff', [0, .98, .12], [.17, .22, .25]), ...[.62, .74].map(y => top_('#ffc93f', [0, y, .37], .025))] },
    dar: { ad: 'Kuaför gömleği', sube: 5, o: { govde: '#26262b', uzunKol: 1, pantolon: '#26262b' } }, esofman: { ad: 'Eşofman', fiyat: 3000, o: { govde: '#c4303c', uzunKol: 1, pantolon: '#c4303c' }, yap: () => [kut('#ffffff', [0, .85, .37], [.035, .4, .04], .01, [-.12, 0, 0])] },
    takim: { ad: 'Takım elbise', fiyat: 25000, o: { govde: '#2e384c', uzunKol: 1, kravat: '#c2342d', pantolon: '#2e384c' } },
    forma: { ad: 'Forma, 10 numara', gorev: 1, o: { govde: '#c4302a', kol: '#ffffff', pantolon: '#ffffff' }, yap: () => [kut('#ffffff', [-.09, .84, .365], [.045, .2, .03], 0), ...[-1, 1].flatMap(y => [kut('#ffffff', [.06 + y * .045, .84, .36], [.03, .2, .03], 0), kut('#ffffff', [.06, .84 + y * .085, .362], [.1, .03, .03], 0)])] },
    astro: { ad: 'Astronot tulumu', gorev: 1, o: { govde: '#f4f6f8', uzunKol: 1, pantolon: '#f4f6f8' }, yap: () => [kut('#c3ccd3', [0, .82, .36], [.32, .2, .07], .02), kut('#d23a30', [-.09, .84, .4], [.06, .06, .03], 0), kut('#2f6fa8', [0, .84, .4], [.06, .06, .03], 0), kut('#4caf3c', [.09, .84, .4], [.06, .06, .03], 0), kut('#d7dde2', [0, .88, -.42], [.52, .62, .26], .05), ...kemer('#e8792c')] },
    korsan: { ad: 'Korsan kıyafeti', gorev: 1, o: { govde: '#ffffff', pantolon: '#22262e' }, yap: () => [...cizgi('#a32622'), ...kemer('#22262e')] },
    kovboy: { ad: 'Kovboy gömleği', gorev: 1, o: { govde: '#b8512f', uzunKol: 1, pantolon: '#36517c' }, yap: () => [top_('#ffcf4d', [.17, .9, .33], [.06, .06, .03]), parca(KONI, '#ffcf4d', [0, 1.02, .31], [.16, .2, .05], [Math.PI - .3, 0, 0]), ...kemer('#5c3a20')] },
    hawai: { ad: 'Hawaii gömleği', gorev: 1, o: { govde: '#2f9fb0', pantolon: '#f0e2c0' }, yap: () => [[-.2, .95], [.05, .85], [.24, .78], [-.12, .7], [.12, .62], [-.28, .74], [.2, 1]].map(([x, y], i) => top_(['#ffd34d', '#ff7a9a', '#ffffff'][i % 3], [x, y, .37 * Math.sqrt(1 - (x / .42) ** 2 - ((y - .78) / .47) ** 2)], [.06, .06, .025])) },
    altin: { ad: 'Altın gömlek', buyuk: 0, o: { govde: '#ffc93f', uzunKol: 1, pantolon: '#c98b1f' } },
    kaftan: { ad: 'Padişah kaftanı', buyuk: 1, o: { govde: '#8d1f2b', uzunKol: 1, pantolon: '#5d121c' }, yap: () => [sil('#8d1f2b', [0, .4, 0], .39, .3), sil('#c9a24a', [0, .27, 0], .4, .05), sil('#fff6e2', [0, 1.13, 0], .33, .1), kut('#ffcf4d', [0, .72, .375], [.07, .56, .04], 0), ...[.5, .66, .82].map(y => top_('#2f9f6b', [0, y, .4], .035)), sil('#c9a24a', [0, .56, 0], .385, .07)] },
    super: { ad: 'Süper kostüm', buyuk: 2, o: { govde: '#2f5fd0', uzunKol: 1, pantolon: '#2f5fd0' }, yap: () => [kut('#d23a30', [0, .72, -.43], [.66, .92, .05], .02, [.12, 0, 0]), sil('#d23a30', [0, 1.13, 0], .3, .08), top_('#ffcf4d', [0, .87, .355], [.15, .13, .04]), kut('#d23a30', [0, .87, .4], [.045, .15, .02], 0), ...kemer('#ffcf4d')] },
  },
  ayak: {
    kahve: { ad: 'Kahverengi', renk: '#4b2d1c' }, siyah: { ad: 'Siyah', renk: '#1d1d22', fiyat: 300 }, beyaz: { ad: 'Beyaz', renk: '#f7f7f7', fiyat: 1200 }, kirmizi: { ad: 'Kırmızı', renk: '#d23a30', fiyat: 5000 }, cizme: { ad: 'Sarı çizme', renk: '#f2c230', cizme: 1, sube: 2 }, altin: { ad: 'Altın', renk: '#ffc93f', fiyat: 40000 },
    krampon: { ad: 'Krampon', renk: '#39c95a', gorev: 1 }, uzay: { ad: 'Uzay botu', renk: '#d7dde2', cizme: 1, gorev: 1 }, kovboy: { ad: 'Kovboy çizmesi', renk: '#7a4524', cizme: 1, gorev: 1 }, neon: { ad: 'Neon pembe', renk: '#ff4fa3', gorev: 1 },
    parlak: { ad: 'Parlak altın çizme', renk: '#ffd95e', cizme: 1, buyuk: 0 }, saray: { ad: 'Saray çarığı', renk: '#c9a24a', buyuk: 1 }, super: { ad: 'Süper çizme', renk: '#d23a30', cizme: 1, buyuk: 2 },
  },
};
const GIYSI_TUR = ['sapka', 'onluk', 'ust', 'ayak'], ILK_GIYSI = { sapka: 'asci', onluk: 'turuncu', ust: 'beyaz', ayak: 'kahve' };
const TAKIM = [
  { ad: 'Tostçu', ...ILK_GIYSI }, { ad: 'Balıkçı', sube: 2, sapka: 'hasir', onluk: 'mavi', ust: 'cizgili', ayak: 'cizme' }, { ad: 'Barista', sube: 3, sapka: 'bere', onluk: 'yesil', ust: 'siyah', ayak: 'kahve' },
  { ad: 'Kahveci', sube: 4, sapka: 'yok', onluk: 'yok', ust: 'yelek', ayak: 'kahve' }, { ad: 'Kuaför', sube: 5, sapka: 'yok', onluk: 'mor', ust: 'dar', ayak: 'kahve' }, { ad: 'Sporcu', sapka: 'yok', onluk: 'yok', ust: 'esofman', ayak: 'beyaz' },
  { ad: 'Patron', sapka: 'fotr', onluk: 'yok', ust: 'takim', ayak: 'siyah' }, { ad: 'Kral', sapka: 'tac', onluk: 'altin', ust: 'takim', ayak: 'altin' },
  { ad: 'Astronot', sapka: 'astro', onluk: 'yok', ust: 'astro', ayak: 'uzay' }, { ad: 'Kovboy', sapka: 'kovboy', onluk: 'yok', ust: 'kovboy', ayak: 'kovboy' },
  { ad: 'Altın Nuri', buyuk: 0, sapka: 'altinasci', onluk: 'altinyildiz', ust: 'altin', ayak: 'parlak' }, { ad: 'Padişah Nuri', buyuk: 1, sapka: 'kavuk', onluk: 'yok', ust: 'kaftan', ayak: 'saray' }, { ad: 'Süper Nuri', buyuk: 2, sapka: 'super', onluk: 'yok', ust: 'super', ayak: 'super' },
];
const nuriYap = (g = ILK_GIYSI) => {
  const s = GIYSI.sapka[g.sapka], u = GIYSI.ust[g.ust], a = GIYSI.ayak[g.ayak], sac = '#241510', on = GIYSI.onluk[g.onluk], ek = [...(u.yap ? u.yap() : []), ...(on.yap ? on.yap() : []), ...(s.yap ? [top_(sac, [0, 1.5, -.08], [.365, .29, .3]), ...s.yap()] : [])];
  const m = karakter({ ...u.o, onluk: on.renk, sapka: g.sapka === 'asci' ? 'asci' : '', sac: g.sapka === 'yok' ? sac : '', biyik: '#1d120d', ayak: a.renk, cizme: a.cizme });
  if (ek.length) m.add(birlestir(ek)); return m;
};
const garsonYap = (onluk = '#a32622') => karakter({ govde: '#ffffff', onluk, sapka: 'garson', sac: '#35211a', pantolon: '#2b2b33' });
const kasiyerYap = () => karakter({ govde: '#2f7d6b', kravat: '#f0c23c', sac: '#7a2f1c', topuz: 1, uzunKol: 1, pantolon: '#2b2b33' });
const ustaYap = () => karakter({ govde: '#f3efe6', onluk: '#3f6f8f', sapka: 'asci', biyik: '#8a5a30', kas: '#8a5a30' });

// Ünlü: altın ceket, güneş gözlüğü. Gurme: fötr şapka, not defteri. Okullu: sırt çantası
const gozlukGeo = THREE.mergeGeometries([kut('#111318', [-.13, 1.5, .34], [.21, .14, .07], .03), kut('#111318', [.13, 1.5, .34], [.21, .14, .07], .03), kut('#111318', [0, 1.53, .35], [.1, .03, .05], .01)]);
const unluYap = kadin => { const g = karakter(kadin ? { govde: '#e2b13a', sac: '#7a3b1d', uzunKol: 1, pantolon: '#2a2a33', ayak: '#d23a30' } : { govde: '#2a2a33', sac: '#20140f', uzunKol: 1, pantolon: '#2a2a33', ayak: '#e2b13a' }); g.add(birlestir([gozlukGeo.clone(), sil(kadin ? '#d23a30' : '#ffcf4d', [0, 1.12, 0], .3, .08), kadin ? top_('#7a3b1d', [0, 1.28, -.25], [.36, .42, .18]) : kut('#ffcf4d', [0, .86, .36], [.13, .13, .04], 0)])); return g; };
const gozlemeciYap = () => karakter({ govde: '#8f3f63', ortu: '#fffaf0', onluk: '#e3a93c', uzunKol: 1, pantolon: '#4b3a63' });
const gurmeYap = () => { const g = karakter({ govde: '#6b2f3a', sac: '#8b857e', biyik: '#8b857e', kas: '#8b857e', uzunKol: 1, pantolon: '#3a3a40' }); g.add(birlestir([sil('#3a2c2a', [0, 1.72, 0], .5, .05), sil('#3a2c2a', [0, 1.88, 0], .3, .3), sil('#c9a24a', [0, 1.78, 0], .31, .07), kut('#fffaf0', [.3, .86, .5], [.3, .38, .04], .01, [-.5, 0, 0]), kut('#2f6b4a', [.3, .85, .48], [.35, .43, .03], .01, [-.5, 0, 0])])); return g; };
const okulluYap = i => { const g = karakter({ govde: '#f4f1ea', kravat: '#2f5fa8', sac: ['#20140f', '#6d3a1c', '#4b2a17'][i], topuz: i === 1, uzunKol: 1, pantolon: '#39465f' }); g.add(birlestir([kut(['#d23a30', '#8a3f7a', '#2f8fa0'][i], [0, .85, -.42], [.5, .56, .24], .06), kut('#ffcf4d', [0, .74, -.55], [.32, .2, .04], 0)])); g.scale.setScalar(.84); return g; };
// Ünlünün altın ışığı: yerde halka, etrafında yukarı doğru sönen ışık
let PARILTI = null;
function pariltiYap() {
  if (!PARILTI) {
    const renk = (w, h, c) => new THREE.MeshBasicMaterial({ map: tuval(w, h, c), transparent: true, depthWrite: false, side: THREE.DoubleSide });
    PARILTI = [new THREE.Mesh(new THREE.CylinderGeometry(.78, .62, 2.3, 16, 1, true), renk(4, 64, x => { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(255,215,90,0)'); g.addColorStop(1, 'rgba(255,205,60,.75)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); })),
      new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), renk(128, 128, x => { const g = x.createRadialGradient(64, 64, 10, 64, 64, 62); g.addColorStop(0, 'rgba(255,205,60,.95)'); g.addColorStop(.6, 'rgba(255,205,60,.6)'); g.addColorStop(1, 'rgba(255,205,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }))];
    PARILTI[0].position.y = 1.15; PARILTI[1].rotation.x = -Math.PI / 2; PARILTI[1].position.y = .05;
  }
  const g = new THREE.Group(); g.add(...PARILTI.map(p => { const k = p.clone(); k.renderOrder = 2; return k; })); return g;
}
const panoYap = () => birlestir([kut('#6f7a82', [0, .08, 0], [.95, .16, .6], 0), kut('#9aa5ac', [0, .85, 0], [.82, 1.4, .46], .04), kut('#7d8890', [0, 1.57, 0], [.92, .08, .56], 0), kut('#ffcf4d', [0, 1.02, .24], [.46, .46, .03], 0), kut('#2a2a2a', [.03, 1.1, .265], [.08, .22, .02], 0, [0, 0, -.45]), kut('#2a2a2a', [-.03, .94, .265], [.08, .22, .02], 0, [0, 0, -.45]), kut('#d23a30', [.26, .55, .25], [.1, .16, .06], 0)]);
function onayYap() {                               // gurmenin verdiği duvar tabelası
  const g = new THREE.Group(); g.add(birlestir([sil('#c9a24a', [0, 0, 0], .62, .08)].map(p => p.applyMatrix4(new THREE.Matrix4().makeRotationX(Math.PI / 2)))));
  const y = new THREE.Mesh(new THREE.CircleGeometry(.56, 24), new THREE.MeshBasicMaterial({ map: tuval(256, 256, x => { x.fillStyle = '#7a1f2b'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#ffdf7a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = YAZI(46); x.fillText('Gurme', 128, 104); x.font = YAZI(40); x.fillText('Onaylı', 128, 152); x.font = YAZI(38); x.fillText('★★★', 128, 206); x.fillText('★', 128, 52); }) })); y.position.z = .05; g.add(y); return g;
}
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

/* ---------- KUAFÖR ---------- */
const KADIN = [{ govde: '#e06a86', sac: '#6d3a1c', pantolon: '#48618f' }, { govde: '#5aa7d6', sac: '#20140f', pantolon: '#3a3a40' }, { govde: '#f0c23c', sac: '#a8552a', pantolon: '#5a3f7d' }, { govde: '#6fb8a6', sac: '#3d2417', pantolon: '#6b4b3a' }];
const ERKEK = [{ govde: '#3f9d80', sac: '#4b2a17', pantolon: '#3b4a63' }, { govde: '#c9573e', sac: '#20140f', pantolon: '#36517c' }, { govde: '#4a78b5', sac: '#7a4a24', pantolon: '#4a4038' }, { govde: '#8a7a4a', sac: '#5b5552', pantolon: '#2e384c' }];
const BOYA = ['#f29ac0', '#f2cf6a', '#c4303c', '#5b8fe0', '#8e5bc0'];
// Saç ayrı parça: kesilince ya da boyanınca sadece o değişir
const SACLAR = new Map();
function sacGeo(stil, r) {
  const ad = stil + r; if (SACLAR.has(ad)) return SACLAR.get(ad);
  const l = [top_(r, [0, 1.53, -.07], [.375, .335, .31]), top_(r, [0, 1.74, .06], [.27, .09, .22])], don = (n, f) => { for (let i = 0; i < n; i++) f(i / n * 6.283, i); };
  if (stil === 'dagin' || stil === 'uzundag') don(9, (a, i) => l.push(parca(KONI, r, [Math.cos(a) * .3, 1.74 + (i % 3) * .06, -.05 + Math.sin(a) * .24], [.12, .3, .12], [Math.sin(a) * .8, 0, -Math.cos(a) * .8])));
  if (stil === 'uzundag') don(7, (a, i) => l.push(top_(r, [-.36 + i * .12, 1.18 - (i % 2) * .13, -.24 - (i % 3) * .05], [.12, .32, .13], [0, 0, (i % 2 ? .3 : -.3)])));
  if (stil === 'kisa') l.push(top_(r, [.06, 1.82, .12], [.24, .1, .17], [0, 0, -.18]));
  if (stil === 'kut') l.push(top_(r, [0, 1.38, -.17], [.41, .3, .27]), top_(r, [-.34, 1.4, .02], [.1, .25, .17]), top_(r, [.34, 1.4, .02], [.1, .25, .17]), top_(r, [0, 1.71, .2], [.27, .09, .13]));
  if (stil === 'duz' || stil === 'fon') l.push(top_(r, [0, 1.2, -.24], [.36, .46, .17]), top_(r, [-.35, 1.32, -.02], [.09, .33, .14]), top_(r, [.35, 1.32, -.02], [.09, .33, .14]));
  if (stil === 'fon') { don(6, (a, i) => l.push(top_(r, [-.42 + i * .168, .92 + (i % 2) * .07, -.24], .13))); for (const y of [-1, 1]) l.push(top_(r, [y * .42, 1.12, .02], .14), top_(r, [y * .4, 1.36, .05], .13), top_(r, [y * .2, 1.83, .1], [.2, .13, .18])); }
  if (stil === 'topuz' || stil === 'gelin') l.push(top_(r, [0, 1.86, -.14], .17));
  if (stil === 'gelin') { l.push(top_('#ffffff', [0, 1.2, -.36], [.42, .75, .1]), top_('#ffffff', [0, 1.72, -.24], [.36, .22, .2])); for (let i = -2; i <= 2; i++) l.push(top_('#ffd34d', [i * .1, 1.84 - Math.abs(i) * .025, .17], .045), top_('#ffffff', [i * .1, 1.9 - Math.abs(i) * .025, .16], .028)); }
  const g = birlestir(l).geometry; SACLAR.set(ad, g); return g;
}
const sakalGeo = r => { const ad = 'sakal' + r; if (!SACLAR.has(ad)) SACLAR.set(ad, birlestir([top_(r, [0, 1.2, .17], [.27, .17, .18]), top_(r, [-.26, 1.3, .1], [.1, .17, .15]), top_(r, [.26, 1.3, .1], [.1, .17, .15]), top_(r, [0, 1.06, .2], [.15, .13, .11]), top_(r, [-.09, 1.33, .31], [.12, .045, .05], [0, 0, .28]), top_(r, [.09, 1.33, .31], [.12, .045, .05], [0, 0, -.28])]).geometry); return SACLAR.get(ad); };
const onlukGeo = birlestir([top_('#f7f3ea', [0, .8, .03], [.5, .4, .47]), sil('#8a3f7a', [0, 1.13, 0], .26, .05)]).geometry;                     // tıraş örtüsü
const maskeGeo = birlestir([top_('#8fd19a', [0, 1.42, .075], [.325, .3, .275]), sil('#e3f2b0', [-.125, 1.5, .345], .085, .03, [Math.PI / 2, 0, 0]), sil('#e3f2b0', [.125, 1.5, .345], .085, .03, [Math.PI / 2, 0, 0]), sil('#6fae4a', [-.125, 1.5, .335], .1, .03, [Math.PI / 2, 0, 0]), sil('#6fae4a', [.125, 1.5, .335], .1, .03, [Math.PI / 2, 0, 0]), top_('#ffffff', [0, 1.62, -.1], [.41, .32, .34])]).geometry;
const havluGeo = birlestir([top_('#ffffff', [0, .55, 0], [.5, .44, .43])]).geometry;
const makasGeo = birlestir([kut('#dfe5ea', [0, -.5, .1], [.035, .035, .26], .01, [0, .15, 0]), kut('#dfe5ea', [.02, -.5, .1], [.035, .035, .26], .01, [0, -.15, 0]), sil('#d23a30', [-.04, -.5, -.05], .045, .03), sil('#d23a30', [.05, -.5, -.05], .045, .03)]).geometry;
const berberYap = i => { const g = karakter([{ govde: '#33333b', onluk: '#8a3f7a', sac: '#20140f', biyik: '#20140f', pantolon: '#26262b' }, { govde: '#33333b', onluk: '#8a3f7a', sac: '#c4303c', topuz: 1, pantolon: '#26262b' }, { govde: '#33333b', onluk: '#8a3f7a', sac: '#d9b25a', biyik: '#b98a3a', kas: '#b98a3a', pantolon: '#26262b' }][i]); g.kol[1].add(new THREE.Mesh(makasGeo, MAT)); return g; };
const bakimciYap = i => karakter([{ govde: '#7cc4b0', kravat: '#ffffff', sac: '#5a3420', topuz: 1, pantolon: '#4d8f80' }, { govde: '#f7f3ea', sac: '#26262b', biyik: '#26262b', pantolon: '#f0eadf' }, { govde: '#f7f3ea', sac: '#8a4a24', topuz: 1, pantolon: '#f0eadf' }, { govde: '#d98aa8', kravat: '#ffe066', sac: '#26262b', topuz: 1, pantolon: '#8a3f5a' }][i]);
const cirakYap = () => { const g = karakter({ govde: '#f2cf6a', onluk: '#8a3f7a', sac: '#6d3a1c', pantolon: '#36517c' }); g.scale.setScalar(.84); return g; };
const gelinYap = () => { const g = karakter({ govde: '#fffdf8', ten: TEN, kas: '#4b2a17', pantolon: '#ffffff', uzunKol: 1 }); g.add(birlestir([parca(KONI, '#fffdf8', [0, .5, 0], [.66, .95, .62]), sil('#f6e3ea', [0, .62, 0], .4, .05), top_('#f3a6b4', [0, .72, .36], .07)])); return g; };
function berberKoltugu() {                         // yüzü +z yönüne bakar, müşteriyle birlikte döner
  const l = [sil('#d9b25a', [0, .04, 0], .36, .07), sil('#aeb6bf', [0, .2, 0], .08, .34), kut('#7d3563', [0, .42, 0], [.66, .13, .62], .05), kut('#7d3563', [0, .86, -.34], [.62, .78, .13], .05, [-.08, 0, 0]), kut('#5f2549', [0, 1.3, -.4], [.32, .16, .11], .04), kut('#d9b25a', [0, .2, .5], [.42, .04, .2], .015)];
  for (const x of [-.38, .38]) l.push(kut('#26262b', [x, .66, .02], [.09, .07, .5], .03), sil('#d9b25a', [x, .54, .12], .025, .2)); return birlestir(l);
}
function aynaYap(al) {                               // duvardaki ışıklı ayna, önünde raf
  const l = [kut('#d9b25a', [0, al ? 1.52 : 1.75, 0], [1.5, al ? .96 : 1.42, .07], .03), kut('#d3ecf3', [0, al ? 1.52 : 1.75, .04], [1.3, al ? .78 : 1.22, .03], .01), kut('#f2fafc', [-.25, al ? 1.52 : 1.85, .058], [.12, al ? .6 : .95, .01], .003, [0, 0, -.45]), kut('#f2fafc', [-.02, al ? 1.52 : 1.8, .058], [.05, al ? .6 : .95, .01], .003, [0, 0, -.45]), kut('#f7f3ea', [0, .84, .28], [1.8, .08, .5], .02), kut('#fbf3f0', [0, .44, .24], [1.66, .74, .4], .04), kut('#efc3d2', [-.4, .5, .45], [.72, .24, .03], .01), kut('#efc3d2', [.4, .5, .45], [.72, .24, .03], .01)];
  if (al) l.push(kut('#8a3f7a', [0, 1.52, -.06], [1.4, .86, .05], .02));
  ['#4b91c9', '#f2a51c', '#6fae4a', '#e0503e'].forEach((r, i) => l.push(sil(r, [-.72 + i * .15, .98, .2], .05, .2 + i % 2 * .06), sil('#ffffff', [-.72 + i * .15, 1.12 + i % 2 * .03, .2], .025, .06))); l.push(kut('#26262b', [.55, .93, .26], [.34, .1, .1], .03, [0, .4, 0]), kut('#26262b', [.45, .93, .36], [.07, .07, .18], .02));
  const g = new THREE.Group(), a = []; for (const x of [-.7, .7]) for (let i = 0; i < 5; i++) a.push(top_('#ffffff', [x, al ? 1.16 + i * .18 : 1.2 + i * .275, .07], .05)); g.add(birlestir(l)); g.add(new THREE.Mesh(THREE.mergeGeometries(a), new THREE.MeshBasicMaterial({ color: '#fff0b8' }))); return g;
}
function kanepeYap(n, r) { const l = [kut(r, [0, .26, 0], [.85, .34, n * .9 + .12], .08), kut(r, [-.36, .66, 0], [.2, .72, n * .9 + .12], .08)]; for (let i = 0; i < n; i++) l.push(kut('#f3dfe6', [.05, .44, (i - (n - 1) / 2) * .9], [.68, .12, .82], .05)); for (const y of [-1, 1]) l.push(kut(r, [0, .42, y * (n * .45 + .06)], [.85, .5, .14], .05)); return birlestir(l); }
function yatakYap(r) { const l = [kut('#8a5a30', [0, .22, 0], [.72, .4, 1.9], .04), kut('#fffaf0', [0, .5, 0], [.98, .18, 2.2], .07), kut(r, [0, .565, .62], [1.02, .1, .8], .04), kut('#ffffff', [0, .63, -.86], [.6, .14, .36], .06)]; return birlestir(l); }
function bakimMasasi() { const l = [kut('#f7f3ea', [0, .4, 0], [.7, .8, .5], .05)]; ['#8fd19a', '#f3a6b4', '#f2cf6a'].forEach((r, i) => l.push(sil(r, [-.2 + i * .2, .9, 0], .07, .18), sil('#ffffff', [-.2 + i * .2, 1.0, 0], .072, .04))); l.push(sil('#e3f2b0', [.1, .83, .17], .12, .03)); return birlestir(l); }
function taslarYap() { const l = [sil('#8a5a30', [0, .3, 0], .4, .6), sil('#fffaf0', [0, .62, 0], .36, .05)]; [.17, .13, .09].forEach((r, i) => l.push(top_('#5a5f66', [0, .7 + i * .11, 0], [r, .06, r]))); for (const x of [-.25, .25]) l.push(sil('#fff3d0', [x, .74, .12], .05, .2), top_('#ffb43a', [x, .88, .12], [.03, .06, .03])); return birlestir(l); }
function saksiYap() { const l = [parca(new THREE.CylinderGeometry(.24, .17, .42, 14), '#c9724a', [0, .21, 0])]; for (let i = 0; i < 7; i++) { const a = i * .9; l.push(top_(i % 2 ? '#5f9a4a' : '#75b05a', [Math.cos(a) * .2, .72 + (i % 3) * .14, Math.sin(a) * .2], [.1, .34, .06], [Math.sin(a) * .5, a, -Math.cos(a) * .5])); } return birlestir(l); }
function podyumYap() {                             // gelin odası: podyum, üçlü ayna, çiçekler, mankenler
  const l = [sil('#f3cfda', [0, .07, 0], 1.25, .14), sil('#fffaf0', [0, .15, 0], 1.08, .06)];
  for (const [x, a] of [[-1.35, .5], [0, 0], [1.35, -.5]]) l.push(kut('#d9b25a', [x, 1.35, -2.75 + Math.abs(x) * .22], [1.25, 2.4, .08], .03, [0, a, 0]), kut('#d3ecf3', [x + Math.sin(a) * .05, 1.35, -2.7 + Math.abs(x) * .22], [1.08, 2.2, .06], .02, [0, a, 0]));
  for (const x of [-3.3, 3]) { l.push(sil('#8a5a30', [x, .08, -1.7], .3, .1), sil('#8a5a30', [x, .6, -1.7], .04, 1.1), top_('#fffdf8', [x, 1.25, -1.7], [.25, .33, .2]), parca(KONI, '#fffdf8', [x, .7, -1.7], [.55, 1.1, .5]), top_('#f0e2d0', [x, 1.62, -1.7], .1)); }
  for (const x of [-2.6, 2.4]) for (let i = 0; i < 7; i++) l.push(top_(['#f3a6b4', '#ffffff', '#e06a86'][i % 3], [x + Math.cos(i) * .2, .75 + (i % 3) * .12, 1.7 + Math.sin(i) * .2], .13)); for (const x of [-2.6, 2.4]) l.push(sil('#d9b25a', [x, .33, 1.7], .14, .66)); return birlestir(l);
}

/* ---------- YİYECEK VE PARA ---------- */
const tostGeo = birlestir([kut('#c9822f', [0, .045, 0], [.46, .075, .36], .03), kut('#ffc93f', [0, .1, 0], [.49, .045, .39], .02), kut('#d8953a', [0, .155, 0], [.46, .075, .36], .03), ...[-.13, 0, .13].map(x => kut('#8a4a1a', [x, .195, 0], [.035, .012, .33], .005))]).geometry;
const ayranGeo = birlestir([parca(new THREE.CylinderGeometry(.12, .09, .28, 16), '#f4f8fb', [0, .14, 0]), sil('#4b91c9', [0, .13, 0], .114, .08), sil('#ffffff', [0, .29, 0], .105, .03)]).geometry;
const balikGeo = birlestir([top_('#d8953a', [0, .07, 0], [.31, .075, .17]), top_('#6fae4a', [0, .115, .03], [.3, .03, .17]), top_('#d8402f', [.1, .13, .1], [.07, .025, .06]), top_('#8fb4c7', [.05, .145, 0], [.29, .045, .1]), parca(KONI, '#7299ad', [-.29, .145, 0], [.1, .14, .04], [0, 0, -Math.PI / 2]), top_('#e0a24a', [0, .2, -.03], [.29, .065, .15]), ...[-.13, 0, .13].map(x => kut('#f6dfb0', [x, .258, -.03], [.03, .012, .13], .005, [0, .5, 0]))]).geometry;
const limonGeo = birlestir([parca(new THREE.CylinderGeometry(.12, .09, .28, 16), '#ffe36b', [0, .14, 0]), sil('#fff7c9', [0, .285, 0], .108, .02), sil('#e0503e', [.04, .34, 0], .014, .22, [0, 0, -.2]), sil('#f7c928', [-.1, .3, 0], .06, .025, [0, 0, 1.4])]).geometry;
const kahveGeo = birlestir([parca(new THREE.CylinderGeometry(.125, .095, .3, 16), '#fffaf0', [0, .15, 0]), sil('#b8653a', [0, .15, 0], .12, .12), sil('#5a3420', [0, .31, 0], .13, .04), sil('#5a3420', [0, .335, 0], .1, .03)]).geometry;
const kekGeo = birlestir([sil('#f7f3ea', [0, .015, 0], .22, .03), kut('#6b3a22', [0, .08, 0], [.3, .09, .2], .02), kut('#fff1dc', [0, .135, 0], [.3, .03, .2], .01), kut('#6b3a22', [0, .18, 0], [.3, .07, .2], .02), kut('#f3a6b4', [0, .22, 0], [.31, .03, .21], .01), top_('#d23a30', [.07, .25, 0], .035)]).geometry;
const cayGeo = birlestir([sil('#f7f3ea', [0, .012, 0], .17, .024), sil('#d23a30', [0, .026, 0], .12, .008), sil('#b5381a', [0, .08, 0], .072, .1), sil('#c4481f', [0, .15, 0], .056, .06), sil('#b5381a', [0, .2, 0], .075, .05), sil('#f6e3d3', [0, .235, 0], .08, .025), kut('#ffffff', [.11, .045, .03], [.05, .035, .04], .008)]).geometry;
const turkGeo = birlestir([sil('#f7f3ea', [0, .012, 0], .17, .024), sil('#2f6f9f', [0, .1, 0], .095, .14), sil('#fffaf0', [0, .1, 0], .1, .05), sil('#4a2412', [0, .172, 0], .08, .012), kut('#fffaf0', [.12, .1, 0], [.06, .07, .025], .01), kut('#e58fa5', [-.12, .045, .03], [.06, .045, .05], .01)]).geometry;
const kurabiyeGeo = birlestir([sil('#f7f3ea', [0, .015, 0], .2, .03), ...[[-.07, .04], [.08, .03], [0, -.07]].flatMap(([x, z], i) => [sil('#d99a4e', [x, .06 + i * .025, z], .095, .04), top_('#5a3018', [x + .03, .085 + i * .025, z], .018), top_('#5a3018', [x - .03, .085 + i * .025, z + .03], .018), top_('#5a3018', [x, .085 + i * .025, z - .04], .018)])]).geometry;
const laptopGeo = birlestir([kut('#aeb6bf', [0, .015, 0], [.42, .025, .3], .01), kut('#2d3036', [0, .03, .02], [.36, .01, .17], .003), kut('#aeb6bf', [0, .17, -.17], [.42, .29, .02], .01, [-.25, 0, 0]), kut('#8fd0ea', [0, .172, -.156], [.37, .24, .012], .004, [-.25, 0, 0])]).geometry;
const sucukGeo = birlestir([kut('#d99a4e', [0, .05, 0], [.5, .1, .26], .04), kut('#75b05c', [0, .1, .02], [.46, .025, .27], .01), ...[-.17, -.06, .05, .16].map((x, i) => sil(i % 2 ? '#a8321f' : '#c0452a', [x, .135, .05], .075, .03, [.5, 0, .25])), kut('#c98740', [0, .19, -.03], [.5, .1, .22], .045, [-.22, 0, 0])]).geometry;
const midyeGeo = birlestir([sil('#fffaf0', [0, .03, 0], .27, .04), ...[-.13, .03, .17].flatMap((x, i) => [top_('#2b2f45', [x - .02, .08, .01], [.075, .05, .17], [0, .25 - i * .2, 0]), top_('#e9a94f', [x - .02, .115, .01], [.055, .03, .13], [0, .25 - i * .2, 0]), top_('#3a3f5c', [x - .05, .16, -.03], [.02, .07, .15], [0, .25 - i * .2, .5])]), top_('#f6d23c', [.02, .09, .2], [.08, .05, .05])]).geometry;
const gozlemeGeo = birlestir([sil('#fffaf0', [0, .03, 0], .27, .04), kut('#e8c47c', [0, .075, 0], [.4, .05, .3], .01, [0, .3, 0]), kut('#f0d296', [.01, .125, 0], [.36, .05, .26], .01, [0, .12, 0]), ...[[-.1, .05], [.07, -.05], [.1, .07], [-.03, -.06]].map(([x, z]) => parca(SILLER[0], '#b87a35', [x, .152, z], [.035, .012, .03]))]).geometry;
const sogukGeo = birlestir([parca(KONI5, '#f7a8bd', [0, .15, 0], [.11, .3, .11], [Math.PI, 0, 0]), sil('#f7a8bd', [0, .17, 0], .085, .24), sil('#fff3ea', [0, .02, 0], .09, .03), top_('#fffaf0', [0, .31, 0], [.1, .07, .1]), top_('#fffaf0', [0, .37, 0], [.06, .05, .06]), top_('#d23a30', [.01, .425, 0], .03), sil('#2f9fb0', [.05, .4, -.03], .014, .26, [0, 0, -.25])]).geometry;
const ESYA = { soguk: { geo: sogukGeo, h: .4 }, gozleme: { geo: gozlemeGeo, h: .2 }, midye: { geo: midyeGeo, h: .2 },  tost: { geo: tostGeo, h: .2 }, sucuk: { geo: sucukGeo, h: .23 }, ayran: { geo: ayranGeo, h: .3 }, balik: { geo: balikGeo, h: .22 }, limon: { geo: limonGeo, h: .3 }, kahve: { geo: kahveGeo, h: .34 }, kek: { geo: kekGeo, h: .24 }, cay: { geo: cayGeo, h: .27 }, turk: { geo: turkGeo, h: .2 }, kurabiye: { geo: kurabiyeGeo, h: .14 } };
const paraGeo = birlestir([kut('#4f9d57', [0, .03, 0], [.38, .055, .2], .015), kut('#e8f3df', [0, .034, 0], [.09, .058, .205], .01)]).geometry;
const kirliGeo = birlestir([sil('#f3ece0', [0, .02, 0], .2, .035), kut('#c98a3c', [.05, .05, .02], [.1, .05, .07], .02), kut('#8a4a1a', [-.07, .05, -.04], [.06, .04, .05], .015), top_('#d8402f', [0, .045, .1], [.05, .015, .04])]).geometry;
const copGeo = birlestir([top_('#fffdf6', [0, .07, 0], [.15, .08, .13]), kut('#f4f1ea', [.17, .03, .1], [.24, .03, .2], .01, [0, .5, .1]), sil('#d8402f', [-.19, .08, .06], .075, .2, [1.5, 0, .7]), top_('#9a7434', [.02, .015, -.12], [.2, .012, .12])]).geometry;
const lekeGeo = birlestir([top_('#b98a4a', [0, .012, 0], [.36, .012, .26]), top_('#b98a4a', [.36, .012, .16], [.15, .01, .12]), top_('#b98a4a', [-.3, .012, -.18], [.12, .01, .1]), top_('#d9b47a', [-.06, .02, -.03], [.2, .01, .13])], false).geometry;
const sacCopGeo = birlestir(Array.from({ length: 16 }, (_, i) => top_(['#4b2a17', '#20140f', '#8a5a30'][i % 3], [Math.cos(i * 2.4) * .06 * (i % 6), .025, Math.sin(i * 2.4) * .05 * (i % 6)], [.12, .02, .025], [0, i * 1.3, 0])), false).geometry;
function esya(geo) { return new THREE.Mesh(geo, MAT); }

/* ---------- MOBİLYA ---------- */
function masaYap(tur) {                            // 0 salon, 1 bahçe, 2 iskele, 3 okey, 4 kafe
  if (tur === 3) return okeyMasasi(); if (tur === 10) return tavlaMasasi(); if (tur === 11) return yerSofrasi(); if (tur === 12) return okeyMasasi(true); if (tur === 13) return terasKoltuk(); if (tur === 14) return tadimMasasi(); if (tur === 5) return bufeMasasi(); if (tur === 6) return makaraMasa(); if (tur === 8) return berjerMasa(); const bahce = tur === 1 || tur === 7 || tur === 9, [ust, ayak, otur, sirt] = [['#b57743', '#a4683a', '#c8423a', '#8a5430'], ['#d23a30', '#f4f1ea', '#f4f1ea', '#f4f1ea'], ['#f7f3e8', '#e9e2d0', '#2f9fb0', '#f7f3e8'], 0, ['#e9dcc3', '#3a2d25', '#b8653a', '#3a2d25'], 0, 0, ['#fffaf0', '#c0925a', '#2f9fb0', '#e2bd88'], 0, ['#c99a6a', '#26262b', '#33363c', '#c99a6a']][tur], l = [sil(ust, [0, .74, 0], .56, .07), sil(ayak, [0, .37, 0], .06, .7), sil(ayak, [0, .03, 0], .3, .05)];
  for (const y of [-1, 1]) { l.push(kut(otur, [y, .43, 0], [.52, .09, .52], .04), kut(sirt, [y * 1.25, .75, 0], [.07, .6, .5], .03)); for (const a of [-.2, .2]) for (const b of [-.2, .2]) l.push(sil('#6d4025', [y + a, .2, b], .03, .4)); }
  if (bahce) l.push(sil('#e8e2d4', [0, 1.3, 0], .035, 1.2));
  return birlestir(l);
}
function bufeMasasi() {                            // pötikare örtülü kare masa, kırmızı tabureler
  const l = [sil('#8f979f', [0, .36, 0], .06, .7), sil('#8f979f', [0, .03, 0], .3, .05), kut('#fff8ec', [0, .7, 0], [1.06, .14, 1.06], .02)];
  for (let i = 0; i < 6; i++) for (let j = i % 2; j < 6; j += 2) l.push(parca(DUZ, '#d23a30', [-.442 + i * .177, .774, -.442 + j * .177], [.177, .177, 1], [-Math.PI / 2, 0, 0]));
  for (const y of [-1, 1]) l.push(parca(SILLER[1], '#c4302a', [y, .43, 0], [.28, .1, .28]), parca(SILLER[1], '#f4f1ea', [y, .37, 0], [.285, .03, .285]), parca(SILLER[0], '#8f979f', [y, .2, 0], [.05, .36, .05]), parca(SILLER[1], '#8f979f', [y, .03, 0], [.2, .04, .2]));
  return birlestir(l);
}
function makaraMasa() {                            // kablo makarasından masa, fıçıdan tabure
  const l = [parca(SILLER[2], '#d6ab74', [0, .73, 0], [.58, .08, .58]), parca(SILLER[2], '#2f9fb0', [0, .775, 0], [.4, .012, .4]), parca(SILLER[2], '#e2bd88', [0, .78, 0], [.33, .014, .33]), parca(SILLER[1], '#a5763f', [0, .38, 0], [.27, .62, .27]), parca(SILLER[1], '#e6d3a3', [0, .4, 0], [.29, .16, .29]), parca(SILLER[2], '#c0925a', [0, .05, 0], [.46, .08, .46])];
  for (const y of [-1, 1]) l.push(parca(SILLER[1], '#a9723f', [y, .21, 0], [.25, .42, .25]), parca(SILLER[1], '#4b5560', [y, .3, 0], [.258, .04, .258]), parca(SILLER[1], '#4b5560', [y, .12, 0], [.258, .04, .258]), parca(SILLER[1], '#fffaf0', [y, .44, 0], [.27, .07, .27]), parca(SILLER[1], '#2f9fb0', [y, .47, 0], [.22, .05, .22]));
  return birlestir(l);
}
// Balıkçı kayığı: x -5.6..7.1, z -5.7..-3; güvertesi kıyıyla aynı boyda, tezgâhlar içinde durur
function balikciKayigi(kisa) {               // kisa: arka platform açılınca sol ucu kısalır, yanından rahat geçilir
  const X0 = kisa ? -4.5 : -5.6, X1 = 7.1, C = -4.35, en = x => { const q = (x - 3.4) / (X1 - 3.4), r = (X0 + 1.6 - x) / 1.6; return 1.33 * (q > 0 ? Math.sqrt(Math.max(0, 1 - q * q)) : r > 0 ? 1 - .22 * r * r : 1); }, kalk = x => x > 3.4 ? ((x - 3.4) / (X1 - 3.4)) ** 2 * .42 : 0;
  const govde = (r, y0, y1, k0, k1) => { const g = new THREE.BoxGeometry(X1 - X0, 1, 1, 20, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (X0 + X1) / 2, u = p.getY(i) > 0; p.setXYZ(i, x, u ? y1 : y0, C + p.getZ(i) * 2 * en(x) * (u ? k1 : k0)); } const d = g.toNonIndexed(); d.computeVertexNormals(); return parca(d, r, [0, 0, 0]); };
  const l = [govde('#c4382c', -.95, -.5, .7, .88), govde('#2b8fa3', -.5, -.03, .88, .98), govde('#c9965c', -.1, -.005, .97, .97)];
  for (let i = -5; i < 7; i++) l.push(kut('#a87642', [i, .002, C], [.03, .012, en(i) * 1.9], 0));
  const N_ = 20; for (const y of [-1, 1]) for (let i = 0; i < N_; i++) { const a = X0 + (X1 - X0) * (1 - (1 - i / N_) ** 1.6), b = X0 + (X1 - X0) * (1 - (1 - (i + 1) / N_) ** 1.6), za = y * en(a), zb = y * en(b), u = Math.hypot(b - a, zb - za) + .04, o = -Math.atan2(zb - za, b - a), h = (kalk(a) + kalk(b)) / 2, x = (a + b) / 2, z = C + (za + zb) / 2; l.push(kut('#fffaf0', [x, .14 + h / 2, z], [u, .3 + h, .09], 0, [0, o, 0]), kut('#c4382c', [x, .31 + h, z], [u, .07, .17], 0, [0, o, 0])); }
  l.push(kut('#fffaf0', [X0, .14, C], [.09, .3, 2.06], 0), kut('#c4382c', [X0, .31, C], [.17, .07, 2.12], 0), kut('#8a5430', [X1 + .02, .45, C], [.16, 1.1, .16], .03, [0, 0, -.2]));
  // tente direkleri, gönder, bayrak
  for (const x of [-3.8, 3.8]) for (const [z, h] of [[-5.25, 2.45], [-4.2, 2.8]]) l.push(sil('#fffaf0', [x, h / 2, z], .05, h)); l.push(sil('#8a5430', [0, 2.8, -5.35], .07, 5.6), kut('#c4382c', [.45, 5.1, -5.35], [.8, .42, .03], 0));
  // buzda balık kasaları, yedek ağ, can simidi
  for (const [x, z] of [...(kisa ? [] : [[-4.75, -3.75]]), [4.35, -4.6]]) { l.push(kut('#b98a4a', [x, .2, z], [.9, .38, .62], .02), kut('#e9f6fa', [x, .39, z], [.8, .05, .52], 0)); for (let i = 0; i < 3; i++) l.push(parca(TOPLAR[0], i % 2 ? '#7299ad' : '#9fc0cf', [x - .26 + i * .26, .45, z], [.1, .06, .24], [0, .25, 0])); }
  l.push(parca(TOPLAR[1], '#2f7f86', [5.3, .16, -4.3], [.5, .22, .4])); for (const [x, z] of [[5, -4.1], [5.5, -4.5], [5.4, -4]]) l.push(parca(TOPLAR[0], '#f08a2e', [x, .36, z], [.1, .1, .1])); return birlestir(l);
}
// Midye kayığı: iki ucu sivri, sarı lacivert. Tezgâhın içine takılır, kökü tezgâhın ortasıdır
function midyeKayigi() {
  const Y = 2.35, C = -.62, en = x => 1.13 * (1 - Math.abs(x / Y) ** 3.2), kalk = x => Math.abs(x / Y) ** 3 * .42;
  const govde = (r, y0, y1, k0, k1) => { const g = new THREE.BoxGeometry(Y * 2, 1, 1, 18, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), u = p.getY(i) > 0; p.setXYZ(i, x * (u ? 1 : .93), u ? y1 : y0, C + p.getZ(i) * 2 * en(x) * (u ? k1 : k0)); } const d = g.toNonIndexed(); d.computeVertexNormals(); return parca(d, r, [0, 0, 0]); };
  const l = [govde('#1f3f63', -.95, -.45, .68, .88), govde('#f0b32e', -.45, -.03, .88, .98), govde('#c9965c', -.1, -.005, .96, .96)], N_ = 18;
  for (const y of [-1, 1]) for (let i = 0; i < N_; i++) { const a = -Y + Y * 2 * i / N_, b = a + Y * 2 / N_, x = (a + b) / 2; if (y > 0 && Math.abs(x) < 1.35) continue; const za = y * en(a), zb = y * en(b), u = Math.hypot(b - a, zb - za) + .04, o = -Math.atan2(zb - za, b - a), h = kalk(x), z = C + (za + zb) / 2; l.push(kut('#fffaf0', [x, .12 + h / 2, z], [u, .28 + h, .08], 0, [0, o, 0]), kut('#1f3f63', [x, .28 + h, z], [u, .07, .15], 0, [0, o, 0])); }
  for (const x of [-Y, Y]) l.push(kut('#8a5430', [x, .35, C], [.14, 1, .14], .03, [0, 0, -.18 * Math.sign(x)]));
  // tabela direkleri, şemsiye, midye çuvalı, limon kasası, usturmaça lastikleri
  for (const x of [-1.7, -.7]) l.push(sil('#8a5430', [x, .95, -1.22], .045, 1.9));
  l.push(sil('#fffaf0', [1.55, 1.2, -.85], .04, 2.4)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = a + Math.PI / 4, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([1.55, 2.62, -.85, 1.55 + Math.sin(a) * .95, 2.22, -.85 + Math.cos(a) * .95, 1.55 + Math.sin(b) * .95, 2.22, -.85 + Math.cos(b) * .95], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 2)); g.computeVertexNormals(); l.push(parca(g, i % 2 ? '#fffaf0' : '#f0b32e', [0, 0, 0])); }
  l.push(top_('#b99a66', [-1.55, .22, -.8], [.3, .28, .27])); for (const [a, b] of [[-1.62, -.72], [-1.48, -.86], [-1.5, -.7], [-1.62, -.9]]) l.push(parca(TOPLAR[0], '#2b2f45', [a, .48, b], [.07, .05, .11], [0, a * 9, 0]));
  l.push(kut('#c99a5b', [1.5, .16, -.35], [.46, .3, .36], .02)); for (const [a, b] of [[1.38, -.42], [1.52, -.3], [1.63, -.42], [1.5, -.44]]) l.push(parca(TOPLAR[0], '#f6d23c', [a, .35, b], [.08, .07, .07]));
  const LAS = new THREE.TorusGeometry(.17, .07, 5, 12); for (const x of [-1.5, 1.5]) l.push(parca(LAS, '#2a2c31', [x, -.12, C + en(x) + .08]));
  return birlestir(l);
}
// Yüzen salon: burnu solda, dümen kulübesi sağda büyük tekne. x 7.5..19.2, z -16.7..-11.9
function yuzenYap() {
  const X0 = 7.5, X1 = 19.2, C = -14.3, en = x => { const q = (10.6 - x) / 3.1, r = (x - 17.6) / 1.6; return 2.4 * (q > 0 ? Math.sqrt(Math.max(0, 1 - q * q)) : r > 0 ? 1 - .14 * r * r : 1); }, kalk = x => x < 10.6 ? ((10.6 - x) / 3.1) ** 2 * .5 : 0;
  const govde = (r, y0, y1, k0, k1) => { const g = new THREE.BoxGeometry(X1 - X0, 1, 1, 24, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (X0 + X1) / 2, u = p.getY(i) > 0; p.setXYZ(i, x, u ? y1 : y0, C + p.getZ(i) * 2 * en(x) * (u ? k1 : k0)); } const d = g.toNonIndexed(); d.computeVertexNormals(); return parca(d, r, [0, 0, 0]); };
  const l = [govde('#1f5f7a', -.95, -.42, .74, .9), govde('#f7f3ea', -.42, -.03, .9, .99), govde('#d9ab72', -.1, -.004, .97, .97)], g = new THREE.Group(), amp = [], N_ = 28;
  for (let z = -16.2, i = 0; z < -12.2; z += .5, i++) { const w = Math.sqrt(1 - ((z - C) / 2.4) ** 2) * 3.1, a = 10.6 - w + .1; l.push(kut('#b98650', [(a + 17.4) / 2, .003, z], [17.4 - a, .012, .035], 0)); }
  for (const y of [-1, 1]) for (let i = 0; i < N_; i++) { const f = q => X0 + (X1 - X0) * q ** 1.7, a = f(i / N_), b = f((i + 1) / N_), x = (a + b) / 2; if (y > 0 && x > 10.45 && x < 12.05) continue; const za = y * en(a), zb = y * en(b), u = Math.hypot(b - a, zb - za) + .04, o = -Math.atan2(zb - za, b - a), h = (kalk(a) + kalk(b)) / 2, z = C + (za + zb) / 2; l.push(kut('#f7f3ea', [x, .17 + h / 2, z], [u, .36 + h, .09], 0, [0, o, 0]), kut('#8a5430', [x, .38 + h, z], [u, .08, .19], 0, [0, o, 0])); }
  l.push(kut('#f7f3ea', [X1, .17, C], [.09, .36, 4.1], 0), kut('#8a5430', [X1, .38, C], [.19, .08, 4.2], 0), kut('#8a5430', [X0 + .02, .55, C], [.18, 1.4, .18], .03, [0, 0, .22]));
  // biniş tahtası ve yan babaları
  for (let i = 0; i < 4; i++) l.push(kut(i % 2 ? '#c9a677' : '#bd9767', [11.25, .02 - (i % 2) * .004, -11.24 - i * .24], [1.4, .07, .23], .01)); for (const x of [10.45, 12.05]) l.push(sil('#8a5430', [x, .35, -11.95], .08, .7), top_('#f3ead6', [x, .72, -11.95], .1));
  const i1 = l.length; // dümen kulübesi: pencereler, çatı, dümen, baca, can simidi
  l.push(kut('#f7f3ea', [18.2, .8, C], [1.1, 1.6, 2.2], .05), kut('#1f5f7a', [18.2, .22, C], [1.13, .3, 2.23], .02), kut('#c4382c', [18.2, 1.68, C], [1.4, .14, 2.5], .04), sil('#c4382c', [18.35, 2.05, C - .55], .16, .7), sil('#f7f3ea', [18.35, 2.18, C - .55], .165, .16));
  for (const z of [-.6, .6]) l.push(kut('#8fd0dc', [17.64, 1.12, C + z], [.03, .5, .6], 0)); l.push(kut('#8fd0dc', [18.2, 1.12, C + 1.11], [.6, .5, .03], 0));
  const DUM = new THREE.TorusGeometry(.24, .035, 5, 14); l.push(parca(DUM, '#8a5430', [17.58, .72, C], [1, 1, 1], [0, Math.PI / 2, 0])); for (let i = 0; i < 4; i++) l.push(parca(SILLER[0], '#8a5430', [17.58, .72, C], [.02, .62, .02], [i * Math.PI / 4, 0, 0]));
  const SIM = new THREE.TorusGeometry(.22, .075, 5, 12); l.push(parca(SIM, '#f7f3ea', [18.2, .58, C + 1.18])); for (let i = 0; i < 4; i++) l.push(top_('#d23a30', [18.2 + Math.cos(i * 1.571 + .785) * .22, .58 + Math.sin(i * 1.571 + .785) * .22, C + 1.18], [.1, .1, .09]));
  const i2 = l.length; // arka küpeştede direk ve iki yelken
  l.push(sil('#8a5430', [13.2, 2.6, -16.45], .09, 5.3), sil('#8a5430', [15, .98, -16.45], .05, 3.7, [0, 0, Math.PI / 2]), sil('#8a5430', [11.4, .98, -16.45], .05, 3.6, [0, 0, Math.PI / 2]), top_('#f0c23c', [13.2, 5.3, -16.45], .13), kut('#c4382c', [13.62, 5.02, -16.45], [.75, .36, .03], 0));
  const yelken = (r, n) => { const v = []; for (let i = 1; i < n.length - 1; i++) v.push(...n[0], ...n[i], ...n[i + 1], ...n[0], ...n[i + 1], ...n[i]); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(v.length / 3 * 2).fill(0), 2)); q.computeVertexNormals(); l.push(parca(q, r, [0, 0, 0])); };
  for (const [y, w] of [[1, 3.5], [-1, 3.3]]) { const x0 = 13.2 + y * .14, H = 3.7, en_ = h => x0 + y * w * (1 - h / H); for (let i = 0; i < 6; i++) { const a = i * H / 6, b = (i + 1) * H / 6; yelken(i % 2 ? '#2f8fa8' : '#fffaf0', [[x0, 1.05 + a, -16.44], [en_(a), 1.05 + a, -16.44], [en_(b), 1.05 + b, -16.44], [x0, 1.05 + b, -16.44]]); } }
  const i3 = l.length; // burunda halat kangalı, çapa ve saksı
  for (const y of [.08, .16]) l.push(parca(new THREE.TorusGeometry(.26 - y * .4, .05, 5, 12), '#e6d3a3', [8.5, y, C - .75], [1, 1, 1], [Math.PI / 2, 0, 0])); l.push(kut('#4b5560', [8.35, .3, C + .1], [.07, .5, .07], .01), kut('#4b5560', [8.35, .12, C + .1], [.07, .08, .46], .01), kut('#4b5560', [8.35, .5, C + .1], [.07, .06, .26], .01));
  for (const [a, b] of [[[13.2, 4.9, -16.45], [7.7, 1.35, C]], [[13.2, 4.9, -16.45], [17.6, 1.8, C + 1.1]]]) { const f = q => a.map((v, k) => v + (b[k] - v) * q - (k === 1 ? Math.sin(q * Math.PI) * .35 : 0)); for (let i = 0; i < 9; i++) { const p = f(i / 9), r = f((i + 1) / 9), dx = r[0] - p[0], dy = r[1] - p[1], dz = r[2] - p[2], u = Math.hypot(dx, dz); l.push(parca(KUTU, '#3b2a20', p.map((v, k) => (v + r[k]) / 2), [Math.hypot(u, dy) + .02, .022, .022], [0, -Math.atan2(dz, dx), Math.atan2(dy, u)])); if (i) amp.push(parca(TOPLAR[0], '#ffffff', [p[0], p[1] - .09, p[2]], [.085, .1, .085])); } }
  const yel = l.splice(i2, i3 - i2), kul = l.splice(i1, i2 - i1); g.add(birlestir(l), g.yelken = birlestir(yel), g.kulube = birlestir(kul)); g.add(new THREE.Mesh(THREE.mergeGeometries(amp), new THREE.MeshBasicMaterial({ color: '#ffe39a' }))); return g;
}
// Fener meydanı: merkez 24.2,-5.3, yarıçap 5. Solda iki köprü, arkada kırmızı beyaz deniz feneri
function denizFeneriYap() {
  const X = 24.2, Z = -5.3, g = new THREE.Group(), l = [], amp = [], { kazik, sira } = halatAlet(l), T1 = ['#c9a677', '#bd9767', '#d3b388', '#b58f60'], K_ = '#7a5233';
  // çapraz giden halat: her parça kendi yönüne döner
  const parcaIp = (p, r, renk, k) => { const dx = r[0] - p[0], dy = r[1] - p[1], dz = r[2] - p[2], u = Math.hypot(dx, dz); l.push(parca(KUTU, renk, p.map((v, i) => (v + r[i]) / 2), [Math.hypot(u, dy) + .02, k, k], [0, -Math.atan2(dz, dx), Math.atan2(dy, u)])); };
  const siraC = n => { n.forEach(([x, z, h]) => kazik(x, z, h)); for (let i = 1; i < n.length; i++) for (const y of [.72, .4]) { const f = q => [n[i - 1][0] + (n[i][0] - n[i - 1][0]) * q, y - Math.sin(q * Math.PI) * .13, n[i - 1][1] + (n[i][1] - n[i - 1][1]) * q]; for (let j = 0; j < 4; j++) parcaIp(f(j / 4), f((j + 1) / 4), '#e6d3a3', .052); } };
  l.push(parca(new THREE.CylinderGeometry(5, 5, .24, 40), '#a87848', [X, -.12, Z]), parca(new THREE.CylinderGeometry(4.7, 4.7, .3, 24), K_, [X, -.36, Z]));
  // köprüler
  for (const [x0, z, n] of [[14.95, -8.9, 21], [19.05, -1.7, 10]]) { for (let i = 0; i < n; i++) l.push(kut(T1[i * 7 % 4], [x0 + .18 + i * .355, -.052 + (i % 3) * .004, z + (i % 2) * .03], [.33, .11, 1.8], .015)); for (const y of [-.75, .75]) l.push(kut(K_, [x0 + n * .1775, -.2, z + y], [n * .355, .2, .16], 0)); }
  sira([[17, -9.85], [19.2, -9.85], [21.6, -9.85, 2.7]]); sira([[15.2, -7.95], [17.4, -7.95], [19.6, -7.95, 2.7]]); sira([[20.6, -2.65, 2.7], [19.2, -2.65]]); sira([[19.2, -.75], [21.9, -.75, 2.7]]);
  // çevre korkuluğu: a derece, 0 sol, saat yönünün tersine öne doğru
  const cev = a => [X - Math.cos(a * Math.PI / 180) * 4.85, Z + Math.sin(a * Math.PI / 180) * 4.85], sol = [[19.6, -7.95, 2.7], ...[-14, 12].map(cev), [20.6, -2.65, 2.7]], cevre = []; siraC(sol.map((p, i) => i === 1 || i === 2 ? [...p, .95] : p));
  for (let i = 0; i <= 11; i++) cevre.push([...(i === 0 ? [21.9, -.75] : i === 11 ? [21.6, -9.85] : cev(62 + i * 236 / 11)), i % 3 === 0 || i === 11 ? 2.7 : .95]); siraC(cevre);
  // ampul dizileri: direkler arası ve fenerin balkonundan aşağı
  const dizi = (a, b, n, sark) => { const f = q => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - Math.sin(q * Math.PI) * sark, a[2] + (b[2] - a[2]) * q]; for (let i = 0; i < n; i++) { const p = f(i / n); parcaIp(p, f((i + 1) / n), '#3b2a20', .022); if (i) amp.push(parca(TOPLAR[0], '#ffffff', [p[0], p[1] - .09, p[2]], [.085, .1, .085])); } };
  const uzun_ = cevre.filter(p => p[2] > 2); for (let i = 1; i < uzun_.length; i++) dizi([uzun_[i - 1][0], 2.62, uzun_[i - 1][1]], [uzun_[i][0], 2.62, uzun_[i][1]], 8, .4); dizi([19.6, 2.62, -7.95], [20.6, 2.62, -2.65], 8, .4);
  for (const [x, z] of [[19.6, -7.95], [20.6, -2.65], [uzun_[1][0], uzun_[1][1]], [uzun_[2][0], uzun_[2][1]]]) dizi([X, 4.15, -8.7], [x, 2.62, z], 10, .45);
  const i1 = l.length; // fener kulesi
  const fz = -8.7, bant = 5, H = 4.1, r = y => .98 - y / H * .34; for (let i = 0; i < bant; i++) { const a = i * H / bant, b = a + H / bant; l.push(parca(new THREE.CylinderGeometry(r(b), r(a), H / bant, 18), i % 2 ? '#fffaf0' : '#d23a30', [X, .3 + a + H / bant / 2, fz])); }
  l.push(sil('#8b949b', [X, .15, fz], 1.18, .3), sil('#5a6168', [X, 4.46, fz], .92, .12), sil('#fffaf0', [X, 4.6, fz], .5, .2), sil('#c4382c', [X, 5.5, fz], .62, .1), parca(new THREE.ConeGeometry(.62, .62, 14), '#c4382c', [X, 5.86, fz]), top_('#f0c23c', [X, 6.2, fz], .1), sil('#f0c23c', [X, 6.4, fz], .02, .36));
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; l.push(sil('#3b3f45', [X + Math.cos(a) * .86, 4.7, fz + Math.sin(a) * .86], .025, .42), sil('#3b3f45', [X + Math.cos(a) * .47, 5.08, fz + Math.sin(a) * .47], .03, .8)); } l.push(parca(new THREE.TorusGeometry(.86, .03, 5, 20), '#3b3f45', [X, 4.9, fz], [1, 1, 1], [Math.PI / 2, 0, 0]));
  l.push(kut('#6f4a2d', [X, .92, fz + .93], [.62, 1.2, .12], .02, [-.08, 0, 0]), kut('#8a5430', [X, .9, fz + .97], [.5, 1.08, .1], .02, [-.08, 0, 0]), top_('#f0c23c', [X + .17, .9, fz + 1.03], .035)); for (const y of [2, 3.2]) l.push(kut('#6f4a2d', [X, y, fz + r(y) + .01], [.34, .46, .06], .01), kut('#8fd0dc', [X, y, fz + r(y) + .03], [.24, .36, .05], 0));
  const i2 = l.length; // fenerin dibi: halat kangalı, fıçı, balık kasası, çapa; sağ kenarda oltalar, önde can simidi
  for (const y of [.08, .16]) l.push(parca(new THREE.TorusGeometry(.26 - y * .4, .05, 5, 12), '#e6d3a3', [22.75, y, -8.6], [1, 1, 1], [Math.PI / 2, 0, 0])); l.push(sil('#a9723f', [25.6, .38, -9.1], .28, .76), sil('#4b5560', [25.6, .55, -9.1], .29, .05), sil('#4b5560', [25.6, .2, -9.1], .29, .05));
  for (const [z, c, a] of [[-5.9, '#c4382c', -.9], [-5.1, '#2b8fa3', -.85], [-4.4, '#e0a92e', -.9]]) l.push(sil('#5a3a22', [29.55, 1.35, z], .025, 2.3, [0, 0, a]), sil(c, [28.8, .73, z], .05, .4, [0, 0, a]), sil('#e8f2f5', [30.45, .7, z], .008, 2.6), parca(TOPLAR[0], '#d23a30', [30.45, -.58, z], [.09, .09, .09]));
  const SIM = new THREE.TorusGeometry(.24, .08, 6, 14); l.push(parca(SIM, '#f7f3ea', [24.6, .55, -.3])); for (let i = 0; i < 4; i++) l.push(top_('#d23a30', [24.6 + Math.cos(i * 1.571 + .785) * .24, .55 + Math.sin(i * 1.571 + .785) * .24, -.3], [.1, .1, .095]));
  const kule = l.splice(i1, i2 - i1); g.add(birlestir(l), g.kule = birlestir(kule)); g.add(new THREE.Mesh(THREE.mergeGeometries(amp), new THREE.MeshBasicMaterial({ color: '#ffe39a' })));
  // lamba camı ve dönen iki ışık demeti
  const cam = g.cam = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .76, 12), new THREE.MeshBasicMaterial({ color: '#cfe9ee' })); cam.position.set(X, 5.08, fz); g.add(cam); g.koyu = new THREE.Color('#cfe9ee'); g.parlak = new THREE.Color('#fff0b0');
  const kon = y => { const U = 11, q = new THREE.ConeGeometry(1.5, U, 14, 5, true), p = q.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + U / 2) / U, v = k * k * .2; c.set([v, v * .86, v * .5], i * 3); } q.setAttribute('color', new THREE.BufferAttribute(c, 3)); q.translate(0, -U / 2, 0); q.rotateZ(y * Math.PI / 2); return q; };
  const isin = g.isin = new THREE.Mesh(THREE.mergeGeometries([kon(1), kon(-1)]), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })); isin.position.set(X, 5.05, fz); isin.renderOrder = 3; isin.visible = false; g.add(isin); return g;
}
function samandiraYap() { return birlestir([parca(SILLER[1], '#c4382c', [0, .1, 0], [.3, .3, .3]), parca(SILLER[1], '#fffaf0', [0, .32, 0], [.24, .16, .24]), parca(KONI, '#c4382c', [0, .62, 0], [.17, .46, .17]), top_('#ffe39a', [0, .9, 0], .06)]); }
function sahilSus() {                              // ağ kurutma askısı, varil ve kasalar
  const l = []; for (const x of [-10.6, -8]) l.push(sil('#7a5233', [x, .85, 4.2], .07, 1.7)); l.push(sil('#8a5f3a', [-9.3, 1.62, 4.2], .045, 2.9, [0, 0, Math.PI / 2])); for (let i = 0; i < 6; i++) l.push(parca(TOPLAR[0], '#f08a2e', [-10.35 + i * .42, 1.56, 4.24], [.09, .09, .09]));
  for (const x of [-6.52, 6.52]) l.push(parca(SILLER[1], '#a9723f', [x, .33, 5.52], [.33, .66, .33]), parca(SILLER[1], '#4b5560', [x, .5, 5.52], [.34, .05, .34]), parca(SILLER[1], '#4b5560', [x, .17, 5.52], [.34, .05, .34]), parca(TOPLAR[1], '#5f9a4a', [x, .78, 5.52], [.36, .2, .34]), ...[[-.15, .1], [.14, .12], [0, -.14], [.02, .22]].map(([a, b], i) => parca(ELMAS, i % 2 ? '#ffffff' : '#f0c23c', [x + a, .96, 5.52 + b], [.08, .08, .08])));
  const SIM = new THREE.TorusGeometry(.26, .08, 5, 12); l.push(parca(SIM, '#f7f3ea', [4.2, .55, 6.26])); for (let i = 0; i < 4; i++) l.push(kut('#d23a30', [4.2 + Math.cos(i * 1.571 + .785) * .26, .55 + Math.sin(i * 1.571 + .785) * .26, 6.26], [.17, .17, .175], 0, [0, 0, i * 1.571 + .785]));
  return birlestir(l);
}
function sobaYap() {                              // odun sobası: borusu tavandan arka duvara gider
  const S_ = '#4a3f3a', B_ = '#8f979f', l = [kut('#8f979f', [0, .03, 0], [1, .04, 1], 0), sil('#7a3524', [0, .62, 0], .37, .9), sil(S_, [0, .16, 0], .4, .08), sil(S_, [0, 1.08, 0], .42, .07), sil('#c9a24a', [0, .84, 0], .378, .03), kut(S_, [0, .5, .36], [.46, .32, .08], .01), kut('#c9a24a', [.17, .66, .41], [.08, .03, .04], 0)];
  for (const [a, b] of [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]]) l.push(sil(S_, [a, .08, b], .04, .14));
  l.push(sil(B_, [0, 1.8, -.2], .085, 1.5), sil(B_, [0, 2.52, -3.35], .085, 6.4, [Math.PI / 2, 0, 0]), top_(B_, [0, 2.52, -.2], .1)); for (const z of [-1.8, -3.6, -5.2]) l.push(sil('#7b838a', [0, 2.52, z], .1, .06, [Math.PI / 2, 0, 0]));
  // üstünde çaydanlık, yanında odun
  l.push(sil('#d9dde0', [.08, 1.22, .1], .17, .2), sil('#b8bec4', [.08, 1.34, .1], .13, .05), sil('#fffaf0', [.08, 1.44, .1], .11, .16), top_('#c4382c', [.08, 1.55, .1], .04), sil('#b8bec4', [.29, 1.26, .1], .03, .2, [0, 0, -.8]));
  for (let i = 0; i < 3; i++) l.push(sil(['#8a5f3a', '#a5763f', '#7a5233'][i], [-.62 + (i % 2) * .02, .1 + i * .12, .1 + (i % 2) * .08], .07, .5, [Math.PI / 2, 0, 0])); return birlestir(l);
}
function sedirYap() {                              // duvar dibinde minderli sedir, üstünde televizyon rafı ve radyo
  const l = [kut('#7d5230', [0, .2, 0], [3.5, .4, .8], .03), kut('#a8362c', [0, .47, .02], [3.4, .16, .74], .05), kut('#e8d5a8', [0, .4, .415], [3.4, .05, .02], 0)];
  for (let i = 0; i < 4; i++) l.push(kut(['#2d4a5f', '#a8362c'][i % 2], [-1.27 + i * .85, .74, -.24], [.72, .44, .2], .06, [-.2, 0, 0]), kut('#d9a23a', [-1.27 + i * .85, .74, -.13], [.24, .24, .03], 0, [-.2, 0, .785]));
  l.push(kut('#55361f', [.45, 1.46, -.25], [1.6, .07, .5], .01), kut('#3a2a20', [.45, 1.94, -.24], [1.46, .92, .4], .04), kut('#1c2230', [.45, 1.94, -.05], [1.3, .82, .03], 0), sil('#8f979f', [.3, 2.52, -.24], .012, .5, [0, 0, .5]), sil('#8f979f', [.62, 2.52, -.24], .012, .5, [0, 0, -.5]));
  l.push(kut('#55361f', [-1.15, 1.56, -.33], [.9, .06, .3], 0), kut('#8a5430', [-1.15, 1.77, -.33], [.62, .36, .24], .04), kut('#e8d5a8', [-1.23, 1.78, -.2], [.32, .24, .02], 0), sil('#e0b23a', [-.95, 1.72, -.2], .05, .03, [Math.PI / 2, 0, 0])); return birlestir(l);
}
function asmaYap() {                               // bahçedeki asma çardağı: yalnız kirişlerde yaprak, masalar görünür
  const l = []; for (const y of [-1, 1]) { for (const x of [1.7, 5.3, 9]) { for (const z of [7, 11.5]) l.push(kut('#6b4a2c', [y * x, 1.25, z], [.13, 2.5, .13], 0)); l.push(kut('#7d5230', [y * x, 2.56, 9.25], [.11, .11, 5], 0)); }
    for (const z of [11.5]) { l.push(kut('#7d5230', [y * 5.35, 2.5, z], [7.7, .12, .12], 0)); for (let i = 0; i < 9; i++) { const x = y * (1.7 + i * .91); l.push(parca(TOPLAR[0], i % 2 ? '#5f9a4a' : '#4f8840', [x, 2.6 + (i % 3) * .06, z + (i % 2) * .16 - .08], [.36, .24, .28], [0, i * .9, .2]), parca(TOPLAR[0], '#6aa653', [x + .42, 2.68, z + .06], [.24, .2, .22], [.3, i, 0])); if (i % 3 === 1) l.push(parca(KONI, '#6b3f7a', [x, 2.26, z], [.13, .34, .13], [Math.PI, 0, 0])); } }
    for (const x of [1.7, 5.3, 9]) for (let i = 1; i < 5; i++) l.push(parca(TOPLAR[0], i % 2 ? '#4f8840' : '#6aa653', [y * x + (i % 2) * .1, 2.66, 7.5 + i * .8], [.24, .2, .34], [0, i, .2])); }
  return birlestir(l);
}
/* ---------- DÜKKÂN ÖNÜ ---------- */
const HALKA = new THREE.TorusGeometry(1, .1, 4, 12);
function cimenYap() {                              // bahçe açılmadan önceki çimenlik: ot öbekleri ve kır çiçekleri
  const l = []; for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (2 + (i * 37 % 71) / 10), z = 6.9 + (i * 53 % 47) / 10; for (let k = 0; k < 3; k++) l.push(parca(KONI5, k % 2 ? '#7fb35a' : '#94c26c', [x + k * .09 - .09, .13, z + (k % 2) * .08], [.05, .28, .05], [0, k, (k - 1) * .35])); if (i % 2 || i % 3 === 0) for (let k = 0; k < 3; k++) l.push(parca(ELMAS, ['#ffffff', '#f0c23c', '#e8637a', '#d23a30'][i % 4], [x + .24 + k * .16, .13 + (k % 2) * .05, z + .12 - k * .1], [.075, .06, .075])); }
  return birlestir(l);
}
function bankYap(r) { const l = []; for (const x of [-.6, .6]) l.push(kut('#3a3d44', [x, .22, 0], [.07, .44, .42], 0), kut('#3a3d44', [x, .62, -.2], [.07, .5, .06], 0)); for (const z of [-.13, .02, .17]) l.push(kut(r, [0, .46, z], [1.5, .05, .12], 0)); for (const y of [.62, .79]) l.push(kut(r, [0, y, -.17], [1.5, .12, .05], 0)); return birlestir(l); }
function bisikletYap(r) { const l = []; for (const x of [-.5, .5]) l.push(parca(HALKA, '#26262b', [x, .36, 0], [.34, .34, .34]), parca(SILLER[0], '#b8bec4', [x, .36, 0], [.05, .06, .05], [Math.PI / 2, 0, 0])); const boru = (a, b, c = r) => { const dx = b[0] - a[0], dy = b[1] - a[1]; l.push(parca(SILLER[0], c, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], [.03, Math.hypot(dx, dy), .03], [0, 0, Math.atan2(dy, dx) - Math.PI / 2])); }; boru([-.5, .36], [-.18, .74]); boru([-.5, .36], [0, .34]); boru([0, .34], [-.2, .86]); boru([0, .34], [.36, .74]); boru([-.18, .74], [.36, .78]); boru([.5, .36], [.34, .98]); l.push(kut('#26262b', [-.21, .9, 0], [.26, .06, .14], 0), kut('#26262b', [.33, 1, 0], [.05, .05, .5], 0), kut('#c99a5b', [.6, .84, 0], [.28, .22, .34], .02)); return birlestir(l); }
function lambaYap(r) { return birlestir([sil(r, [0, .1, 0], .14, .2), sil(r, [0, 1.45, 0], .05, 2.8), kut(r, [0, 2.86, 0], [.7, .05, .05], 0), ...[-.32, .32].flatMap(x => [top_('#fff0a8', [x, 2.68, 0], .13), sil(r, [x, 2.82, 0], .1, .05)])]); }
function eskiFener() { return birlestir([sil('#26262b', [0, .12, 0], .16, .24), sil('#26262b', [0, 1.2, 0], .05, 2.2), kut('#fff0a8', [0, 2.5, 0], [.26, .36, .26], 0), parca(KONI, '#26262b', [0, 2.79, 0], [.27, .24, .27]), kut('#26262b', [0, 2.3, 0], [.32, .05, .32], 0), ...[-1, 1].flatMap(a => [-1, 1].map(b => kut('#26262b', [a * .14, 2.5, b * .14], [.03, .36, .03], 0)))]); }
function fenerYap() { return birlestir([kut('#7a5233', [0, .7, 0], [.16, 1.4, .16], .02), sil('#26262b', [0, 1.43, 0], .14, .05), sil('#ffe39a', [0, 1.58, 0], .1, .24), sil('#26262b', [0, 1.73, 0], .13, .06), parca(HALKA, '#26262b', [0, 1.8, 0], [.09, .09, .09])]); }
function copKutusu() { return birlestir([sil('#3f7a52', [0, .4, 0], .2, .7), sil('#2f5f40', [0, .77, 0], .22, .06), sil('#26262b', [0, .04, 0], .22, .06)]); }
function durakTabela() { return birlestir([sil('#b8bec4', [0, 1, 0], .035, 2), kut('#2468a8', [0, 2.05, 0], [.5, .5, .05], .02), kut('#fffaf0', [0, 2.09, .03], [.3, .2, .02], 0), kut('#fffaf0', [0, 1.9, .03], [.3, .04, .02], 0)]); }
function kediYap() { const r = '#e8943a', l = [parca(TOPLAR[1], r, [0, .16, 0], [.13, .17, .17]), parca(TOPLAR[1], r, [0, .38, .08], [.12, .11, .11]), parca(TOPLAR[0], '#fff6e2', [0, .15, .11], [.08, .12, .08]), parca(TOPLAR[0], '#fff6e2', [0, .35, .17], [.06, .04, .04]), sil(r, [.12, .06, -.16], .03, .34, [Math.PI / 2, 0, .8])]; for (const x of [-.07, .07]) l.push(parca(KONI, r, [x, .5, .06], [.045, .1, .04]), parca(ELMAS, '#26262b', [x * .7, .4, .18], [.018, .022, .012])); return birlestir(l); }
function dondurmaDolabi() { const l = [kut('#fffaf0', [0, .45, 0], [1.4, .8, .7], .04), kut('#d23a30', [0, .5, .36], [1.4, .3, .02], 0), kut('#9fd3e6', [0, .87, 0], [1.3, .05, .6], 0), kut('#c9ced4', [0, .9, 0], [.04, .05, .6], 0)]; for (const [x, r] of [[-.4, '#f3a6b4'], [0, '#fff1c9'], [.4, '#8a5a3a']]) l.push(parca(KONI, '#d99a4e', [x, .46, .39], [.07, .2, .03], [Math.PI, 0, 0]), parca(TOPLAR[0], r, [x, .6, .39], [.09, .09, .03])); return birlestir(l); }
function gazeteLik() { const l = [kut('#a5663c', [0, .4, -.1], [1.3, .8, .08], 0)]; for (const x of [-.62, .62]) l.push(kut('#7a4526', [x, .5, 0], [.06, 1, .5], 0)); for (let j = 0; j < 2; j++) { l.push(kut('#7a4526', [0, .3 + j * .42, .12], [1.24, .05, .3], 0)); for (let i = 0; i < 4; i++) l.push(kut(['#fffaf0', '#f3d9a0', '#cfe3ea', '#f2c4bd'][(i + j) % 4], [-.44 + i * .29, .5 + j * .42, .08], [.24, .32, .03], 0, [-.25, 0, 0]), kut(['#d23a30', '#2468a8'][(i + j) % 2], [-.44 + i * .29, .6 + j * .42, .075], [.24, .07, .035], 0, [-.25, 0, 0])); } return birlestir(l); }
function tersKayik() { const l = [parca(TOPLAR[2], '#2f9fb0', [0, .18, 0], [1.35, .48, .6]), kut('#fffaf0', [0, .16, 0], [2.5, .08, 1.1], .03), kut('#c4382c', [0, .62, 0], [1.9, .08, .08], 0)]; l.push(sil('#d9b27a', [.1, .5, .62], .03, 2, [.5, 0, 1.45])); return birlestir(l); }
function cankurtaran() { const l = [kut('#fffaf0', [0, 1.35, 0], [.9, .08, .8], 0), kut('#c4382c', [0, 1.75, -.36], [.9, .8, .07], 0), kut('#c4382c', [0, 2.55, 0], [1.2, .06, 1.1], 0)]; for (const x of [-.4, .4]) for (const z of [-.35, .35]) l.push(kut('#fffaf0', [x, z < 0 ? 1.27 : .68, z], [.08, z < 0 ? 2.54 : 1.36, .08], 0)); for (let i = 0; i < 3; i++) l.push(kut('#e6d3a3', [0, .3 + i * .35, .36], [.8, .06, .08], 0)); l.push(sil('#fffaf0', [.4, 1.95, .35], .03, 1.2)); return birlestir(l); }
function sezlong() { const l = [kut('#2f9fb0', [0, .3, .25], [.7, .07, 1.2], 0), kut('#2f9fb0', [0, .52, -.55], [.7, .07, .7], 0, [.75, 0, 0]), kut('#fffaf0', [0, .345, .25], [.2, .02, 1.2], 0)]; for (const x of [-.28, .28]) for (const z of [-.25, .75]) l.push(kut('#fffaf0', [x, .14, z], [.06, .28, .06], 0)); l.push(sil('#fffaf0', [.7, 1, -.3], .035, 2)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; l.push(kut(i % 2 ? '#fffaf0' : '#e8a72c', [.7 + Math.cos(a) * .48, 1.93, -.3 + Math.sin(a) * .48], [.86, .04, .42], 0, [0, -a, -.28])); } return birlestir(l); }
function sorfler() { const l = [kut('#7a5233', [0, .7, -.1], [1.5, .08, .08], 0)]; [['#e8a72c', '#fffaf0'], ['#2f9fb0', '#c4382c'], ['#e06a86', '#fffaf0']].forEach(([a, b], i) => l.push(parca(TOPLAR[1], a, [-.48 + i * .48, .85, 0], [.2, .85, .05], [-.1, 0, 0]), kut(b, [-.48 + i * .48, .85, .03], [.05, 1.3, .06], 0, [-.1, 0, 0]))); return birlestir(l); }
function kumKale() { const r = '#dcb872', l = [kut(r, [0, .15, 0], [.7, .3, .5], .02)]; for (const x of [-.36, .36]) for (const z of [-.24, .24]) l.push(sil(r, [x, .24, z], .12, .48), parca(KONI, '#e8c988', [x, .58, z], [.13, .22, .13])); l.push(sil('#7a5233', [0, .5, 0], .015, .5), kut('#c4382c', [.1, .68, 0], [.2, .13, .02], 0), parca(SILLER[1], '#2f9fb0', [.72, .12, .2], [.12, .24, .12])); return birlestir(l); }
function kabuklar() { const l = []; [[-2.2, 7.4], [2.4, 11.2], [-5.4, 11.3], [5.6, 6.9], [-9, 8], [9.4, 10.6], [-10, 12.1]].forEach(([x, z], k) => { if (k % 2) for (let i = 0; i < 5; i++) { const a = i * 1.257 + k; l.push(parca(TOPLAR[0], '#e8743a', [x + Math.cos(a) * .12, .04, z + Math.sin(a) * .12], [.13, .035, .05], [0, -a, 0])); } else l.push(parca(TOPLAR[0], '#fbe6dc', [x, .05, z], [.13, .06, .1]), parca(TOPLAR[0], '#f3b9a6', [x + .22, .04, z + .1], [.08, .05, .07])); }); l.push(parca(TOPLAR[2], '#fffaf0', [-9.9, .24, 9.3], [.24, .24, .24]), parca(TOPLAR[1], '#d23a30', [-9.82, .29, 9.35], [.2, .21, .2])); return birlestir(l); }
function cesmeYap() { const r = '#ddd6c6', l = [kut(r, [0, .95, -.2], [1.5, 1.9, .4], .03), kut('#c4bba6', [0, 1.98, -.2], [1.7, .16, .56], .02), kut('#c4bba6', [0, .1, 0], [1.7, .2, .9], .02), kut(r, [0, .4, .2], [1.2, .4, .5], .03), kut('#6fb6cc', [0, .59, .2], [1, .04, .34], 0), sil('#c4bba6', [0, 1.15, .02], .4, .04, [Math.PI / 2, 0, 0]), sil('#c9a24a', [0, 1.05, .12], .035, .22, [Math.PI / 2, 0, 0]), sil('#9fdcec', [0, .82, .22], .02, .44)]; for (const x of [-.55, .55]) l.push(kut('#2f6f9f', [x, 1.3, .01], [.22, .5, .03], 0), kut('#e0b23a', [x, 1.3, .03], [.1, .1, .02], 0, [0, 0, .785])); return birlestir(l); }
function tavlaKosesi() { const l = [kut('#7d5230', [0, .5, 0], [.8, .07, .6], .01), kut('#5f3a1e', [0, .57, 0], [.62, .07, .46], 0), kut('#e3c48e', [0, .61, 0], [.54, .02, .38], 0), kut('#5f3a1e', [0, .625, 0], [.03, .02, .4], 0)]; for (const x of [-.3, .3]) for (const z of [-.2, .2]) l.push(kut('#5f3a1e', [x, .24, z], [.06, .48, .06], 0)); for (let i = 0; i < 6; i++) l.push(parca(SILLER[0], i % 2 ? '#fffaf0' : '#26262b', [-.2 + i * .08, .635, i % 2 ? .13 : -.13], [.035, .02, .035])); for (const x of [-.8, .8]) { l.push(kut('#d9b27a', [x, .38, 0], [.42, .06, .42], .01), kut('#c4382c', [x, .42, 0], [.36, .04, .36], 0)); for (const a of [-.16, .16]) for (const b of [-.16, .16]) l.push(kut('#6d4025', [x + a, .18, b], [.045, .36, .045], 0)); } return birlestir(l); }
function ulucinar() {                               // avlunun koca çınarı: gövde, dallar, kat kat yaprak
  const l = [sil('#8a6a4a', [0, 1.5, 0], .42, 3), sil('#a08560', [.1, 1.2, .3], .16, .9), sil('#76583a', [-.28, 1.9, .16], .14, .7)];
  for (const [a, h] of [[.3, .75], [2.3, .7], [4.2, .8]]) l.push(sil('#8a6a4a', [Math.cos(a) * .55, 3.1, Math.sin(a) * .55], .16, 1.5, [Math.sin(a) * h, 0, -Math.cos(a) * h]));
  for (const [x, y, z, r, c] of [[0, 4.7, 0, 1.55, '#5f9a4a'], [1.5, 4.1, .3, 1.05, '#75b05a'], [-1.5, 4.15, .1, 1.1, '#538a40'], [.3, 4.05, 1.35, 1, '#6aa653'], [-.3, 4.2, -1.4, 1.05, '#4d8239'], [.9, 5.3, -.5, .85, '#75b05a'], [-.8, 5.4, .3, .8, '#6aa653']]) l.push(parca(TOPLAR[1], c, [x, y, z], [r, r * .8, r]));
  return birlestir(l);
}
function cinarBank(R) {                            // ağacın çevresinde taş saksı ve yuvarlak bank
  const l = [sil('#c4b797', [0, .16, 0], R - .5, .32), sil('#6b4a2e', [0, .325, 0], R - .6, .03)], n = 16;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, x = Math.cos(a), z = Math.sin(a), w = 2 * (R - .06) * Math.tan(Math.PI / n); l.push(kut(i % 2 ? '#a5713f' : '#b57f4a', [x * (R - .22), .45, z * (R - .22)], [.42, .08, w], 0, [0, -a, 0]), kut('#55361f', [x * (R - .22), .21, z * (R - .22)], [.3, .42, .09], 0, [0, -a, 0])); if (i % 2) l.push(parca(TOPLAR[0], i % 4 === 1 ? '#e8637a' : '#e0b23a', [x * (R - .68), .42, z * (R - .68)], [.13, .12, .13])); }
  return birlestir(l);
}
function avluYap() {                               // duvar dibi: küpler, sardunyalar, odunluk, duvardaki tabaklar
  const l = []; for (const x of [-10.5, 6.5]) l.push(parca(TOPLAR[1], '#b8653a', [x, .42, -15.5], [.36, .44, .36]), sil('#a5552f', [x, .86, -15.5], .2, .14), parca(TOPLAR[0], '#5f9a4a', [x, 1.12, -15.5], [.34, .3, .34]));
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) l.push(sil(i % 2 ? '#9a6a3c' : '#b07f4c', [-10.5, .15 + j * .25, -7.3 + j * .14 + i * .28], .13, .85, [0, 0, Math.PI / 2]));
  return birlestir(l);
}
function sundurmaYap() {                           // sacın arkası: direkler, un çuvalı, odun, asılı biber ve sarımsak
  const l = []; for (const x of [-1.5, 1.5]) l.push(kut('#6b4a2e', [x, 1.25, .5], [.14, 2.5, .14], 0)); l.push(kut('#6b4a2e', [0, 2.45, .5], [3.3, .14, .14], 0));
  l.push(parca(TOPLAR[1], '#efe6d2', [1.15, .32, -.35], [.34, .36, .3]), sil('#d9caa8', [1.15, .68, -.35], .14, .12), kut('#c4382c', [1.15, .35, -.04], [.26, .2, .03], 0));
  for (let i = 0; i < 5; i++) { const x = -1.1 + i * .55, k = i % 2; for (let j = 0; j < 4; j++) l.push(parca(k ? TOPLAR[0] : KONI5, k ? '#fff3e0' : '#c4281e', [x + (j % 2 ? .05 : -.05), 2.3 - j * .1, .5], k ? [.06, .06, .06] : [.045, .16, .045], k ? [0, 0, 0] : [Math.PI, 0, 0])); }
  return birlestir(l);
}
function sundurmaCati() {                          // kiremitli, öne eğimli çatı
  const l = [kut('#8a5a34', [0, 2.76, -.1], [3.7, .06, 1.45], 0, [.35, 0, 0])]; for (let i = 0; i < 13; i++) l.push(parca(SILLER[0], i % 2 ? '#c4603c' : '#b5522f', [-1.74 + i * .29, 2.82, -.1], [.15, 1.5, .09], [Math.PI / 2 + .35, 0, 0])); return birlestir(l);
}
const kupa = (x, y, z, s, r = '#f0c23c') => [parca(SILLER[1], '#3a2a20', [x, y + .05 * s, z], [.13 * s, .1 * s, .13 * s]), parca(SILLER[0], r, [x, y + .17 * s, z], [.035 * s, .16 * s, .035 * s]), parca(TOPLAR[0], r, [x, y + .34 * s, z], [.15 * s, .15 * s, .15 * s]), parca(SILLER[1], r, [x, y + .42 * s, z], [.16 * s, .1 * s, .16 * s]), ...[-1, 1].map(a => parca(KUTU, r, [x + a * .2 * s, y + .37 * s, z], [.05 * s, .16 * s, .04 * s], [0, 0, a * -.35]))];
const kupaGeo = birlestir(kupa(0, 0, 0, 1.2)).geometry;
function turnuvaDuvar() {                          // arka duvara bağlı olanlar: kupa dolabı, flamalar
  const l = [];
  l.push(kut('#4b2d1c', [13.15, 1.15, -15.86], [3, 2.3, .1], 0), kut('#5f3a1e', [13.15, .3, -15.6], [3.1, .6, .6], 0), kut('#5f3a1e', [13.15, 2.34, -15.6], [3.2, .12, .64], 0)); for (const x of [11.65, 14.65]) l.push(kut('#5f3a1e', [x, 1.4, -15.6], [.1, 1.8, .6], 0)); for (const y of [.62, 1.45]) l.push(kut('#8a5a34', [13.15, y, -15.6], [2.9, .06, .56], 0));
  for (let i = 0; i < 5; i++) l.push(...kupa(12.05 + i * .55, .65, -15.55, i === 2 ? 1.35 : 1, ['#d9dde0', '#c98d52', '#f0c23c'][(i + 1) % 3])); for (let i = 0; i < 4; i++) l.push(...kupa(12.3 + i * .57, 1.48, -15.55, i === 1 ? 1.4 : 1.1, ['#f0c23c', '#f0c23c', '#d9dde0', '#c98d52'][i]));
  for (let i = 0; i < 22; i++) { const x = 7.5 + i * .53; l.push(parca(KONI5, ['#c4382c', '#e8c04a', '#2f6f9f', '#fffaf0'][i % 4], [x, 2.5 - Math.abs(Math.sin(i * .57)) * .14, -15.88], [.17, .32, .03], [Math.PI, 0, 0])); }
  for (let i = 0; i < 10; i++) { const z = -15.3 + i * 1.03; l.push(parca(KONI5, ['#c4382c', '#e8c04a', '#2f6f9f', '#fffaf0'][i % 4], [18.92, 2.05, z], [.03, .32, .17], [Math.PI, 0, 0])); }
  return l;
}
function turnuvaYap() {                            // odanın sabit eşyaları tek model
  const l = [kut('#c9a24a', [13.15, .02, -10.4], [9.7, .02, 5.4], 0), kut('#7a1f2b', [13.15, .025, -10.4], [9.4, .025, 5.1], 0), kut('#8f2a36', [13.15, .03, -10.4], [8.8, .025, 4.5], 0)];
  [[17.7, .55, '#f0c23c'], [17, .38, '#d9dde0'], [18.4, .26, '#c98d52']].forEach(([x, h, r]) => l.push(kut('#fffaf0', [x, h / 2, -15.3], [.68, h, .8], 0), kut(r, [x, h - .06, -14.89], [.68, .12, .03], 0))); l.push(...kupa(17.7, .55, -15.3, 1.8));
  l.push(kut('#7d5230', [7.65, .42, -14.1], [.55, .09, 3], 0), kut('#a8362c', [7.65, .49, -14.1], [.5, .07, 2.9], 0)); for (const z of [-15.4, -12.8]) l.push(kut('#5f3a1e', [7.65, .2, z], [.5, .4, .1], 0));
  return birlestir(l);
}
function yerSofrasi() {                            // alçak yuvarlak sofra, altında örtü, üç minder
  const l = [parca(SILLER[2], '#a8362c', [0, .035, 0], [.8, .02, .8]), parca(SILLER[2], '#c98d52', [0, .27, 0], [.66, .06, .66]), parca(SILLER[2], '#d9a263', [0, .305, 0], [.56, .02, .56]), parca(SILLER[1], '#8a5a34', [0, .14, 0], [.3, .22, .3])];
  for (const [x, z, r] of [[-1, 0, '#2d4a5f'], [1, 0, '#a8362c'], [0, -1, '#d9a23a']]) l.push(kut(r, [x, .1, z], [.72, .16, .72], .06), kut('#e8d5a8', [x, .185, z], [.34, .02, .34], 0, [0, .785, 0]));
  return birlestir(l);
}
function cardakYap(c) {                            // çardağın gövdesi: taban, basamaklar, korkuluk, sırt yastıkları, testi
  const w = c.x1 - c.x0, b = c.z1 - c.z0, ox = (c.x0 + c.x1) / 2, oz = (c.z0 + c.z1) / 2, [k0, k1] = c.kapi, km = (k0 + k1) / 2, l = [kut('#7d5230', [ox, c.y / 2, oz], [w + .2, c.y, b + .2], 0), kut('#5f3a1e', [ox, c.y - .05, oz], [w + .3, .1, b + .3], 0)];
  for (const [x, h] of [[-11.35, .16], [-11.68, .3]]) l.push(kut('#9a6a3c', [x, h / 2, km], [.36, h, k1 - k0 - .1], 0)); l.push(kut('#b07f4c', [-11.9, .4, km], [.2, .1, k1 - k0 - .1], 0));
  const kor = (x0, z0, x1, z1) => { const u = Math.hypot(x1 - x0, z1 - z0), n = Math.round(u / .42), yan = x0 === x1; for (const [y, k] of [[.62, .1], [.12, .07]]) l.push(kut('#8a5a34', [(x0 + x1) / 2, c.y + y, (z0 + z1) / 2], yan ? [k, k, u] : [u, k, k], 0)); for (let i = 0; i <= n; i++) l.push(kut(i % 3 ? '#a5713f' : '#8a5a34', [x0 + (x1 - x0) * i / n, c.y + .36, z0 + (z1 - z0) * i / n], [.07, .5, .07], 0)); };
  kor(c.x0, c.z0, c.x1, c.z0); kor(c.x0, c.z0, c.x0, c.z1); kor(c.x0, c.z1, c.x1, c.z1); kor(c.x1, c.z0, c.x1, k0); kor(c.x1, k1, c.x1, c.z1);
  for (const x of [c.x0, ox, c.x1]) for (const z of [c.z0, c.z1]) if (x !== ox || z === c.z0) l.push(kut('#6b4a2e', [x, 1.5, z], [.18, 3, .18], 0));
  for (let i = 0; i < 8; i++) l.push(kut(['#a8362c', '#2d4a5f', '#d9a23a'][i % 3], [c.x0 + .55 + i * .82, c.y + .3, c.z0 + .2], [.68, .5, .2], .06, [-.15, 0, 0]));
  l.push(parca(TOPLAR[1], '#b8653a', [-12.5, c.y + .24, -6.1], [.22, .26, .22]), sil('#a5552f', [-12.5, c.y + .54, -6.1], .09, .16)); for (const [i, r] of [[0, '#3a2a20'], [1, '#6d4025'], [2, '#26262b']]) for (const y of [-.09, .09]) l.push(kut(r, [-10.8 + (i % 2) * .05, .05, -7.4 + i * .1 - .4 * i + y], [.3, .09, .12], 0));
  return birlestir(l);
}
function cardakUst(c) {                            // üstü açık kirişler, kenarlarında asma, sallanan fenerler
  const l = [], y = 3, ox = (c.x0 + c.x1) / 2, oz = (c.z0 + c.z1) / 2, w = c.x1 - c.x0, b = c.z1 - c.z0;
  for (const z of [c.z0, c.z1]) l.push(kut('#7d5230', [ox, y, z], [w + .8, .16, .16], 0)); for (const x of [c.x0, c.x1]) l.push(kut('#7d5230', [x, y, oz], [.16, .16, b + .5], 0));
  for (let i = 1; i < 5; i++) l.push(kut('#9a6a3c', [c.x0 + i * w / 5, y + .12, oz], [.1, .1, b + .7], 0));
  const asma = (x, z, i) => { l.push(parca(TOPLAR[0], i % 2 ? '#5f9a4a' : '#4f8840', [x, y + .1 + (i % 3) * .07, z], [.42, .24, .34], [0, i, .1])); if (i % 3 === 1) l.push(parca(KONI5, '#6b3f7a', [x, y - .3, z + .05], [.13, .36, .13], [Math.PI, 0, 0])); };
  for (let i = 0; i < 12; i++) asma(c.x0 + i * w / 11, c.z0 + (i % 2) * .3 - .1, i); for (let i = 1; i < 11; i++) asma(c.x0 + (i % 2) * .3 - .1, c.z0 + i * b / 11, i);
  for (const x of [c.x0 + w / 5, c.x0 + 4 * w / 5]) l.push(kut('#26262b', [x, y - .2, oz], [.02, .4, .02], 0), kut('#ffd97a', [x, y - .52, oz], [.2, .26, .2], 0), kut('#26262b', [x, y - .37, oz], [.26, .05, .26], 0));
  return birlestir(l);
}
function tavlaMasasi() {                           // iki tabureli tavla masası
  const l = [sil('#5f3820', [0, .36, 0], .07, .7), sil('#5f3820', [0, .03, 0], .3, .06), kut('#7a4a2a', [0, .72, 0], [.98, .08, .98], 0), kut('#55361f', [0, .79, -.05], [.8, .06, .56], 0)];
  for (const y of [-1, 1]) { l.push(kut('#e3c48e', [y * .19, .825, -.05], [.34, .012, .48], 0)); for (let i = 0; i < 4; i++) for (const q of [-1, 1]) l.push(kut((i + (q > 0)) % 2 ? '#a8362c' : '#3a2a20', [y * .19 - .12 + i * .08, .833, -.05 + q * .15], [.035, .006, .17], 0)); }
  for (const [x, z, r] of [[-.3, .12, 0], [-.22, .12, 1], [.26, -.22, 0], [.1, .12, 1], [.18, -.2, 1], [-.12, -.22, 0]]) l.push(parca(SILLER[0], r ? '#fffaf0' : '#26262b', [x, .85, z - .04], [.036, .025, .036]));
  for (const y of [-1, 1]) { l.push(kut('#c9a06a', [y, .42, 0], [.46, .07, .46], 0), kut('#2e6b4a', [y, .47, 0], [.4, .05, .4], 0)); for (const a of [-.17, .17]) for (const b of [-.17, .17]) l.push(kut('#6d4025', [y + a, .2, b], [.05, .4, .05], 0)); }
  return birlestir(l);
}
function cinarYap() { const l = [sil('#8a6a4a', [0, 1, 0], .3, 2), sil('#8a6a4a', [.35, 2, .1], .13, 1, [0, 0, -.7]), sil('#8a6a4a', [-.35, 2, 0], .13, 1, [0, 0, .7])]; for (const [x, y, z, r, c] of [[0, 3.1, 0, 1.2, '#5f9a4a'], [1, 2.7, .2, .85, '#75b05a'], [-1, 2.75, .1, .9, '#538a40'], [.2, 2.7, .9, .8, '#6aa653'], [-.1, 3.9, -.1, .75, '#75b05a']]) l.push(parca(TOPLAR[1], c, [x, y, z], [r, r * .85, r])); return birlestir(l); }
function berjerMasa() {                            // mermer sehpa ve iki berjer
  const l = [parca(SILLER[2], '#f6f2ea', [0, .74, 0], [.52, .06, .52]), sil('#d9a65a', [0, .37, 0], .05, .7), parca(SILLER[1], '#d9a65a', [0, .03, 0], [.3, .05, .3])];
  for (const y of [-1, 1]) { const r = y < 0 ? '#d99a3a' : '#2f6f6a', k = y < 0 ? '#c4862c' : '#275e5a'; l.push(kut(r, [y * 1.02, .3, 0], [.6, .3, .66], .06), kut(r, [y * 1.33, .66, 0], [.16, .74, .7], .06), kut(k, [y * 1.05, .5, .36], [.56, .3, .13], .05), kut(k, [y * 1.05, .5, -.36], [.56, .3, .13], .05)); for (const a of [-.2, .24]) for (const b of [-.26, .26]) l.push(kut('#5a3a24', [y * 1.05 + a, .08, b], [.05, .16, .05], 0)); }
  return birlestir(l);
}
function kitaplikYap(w) {
  const l = [kut('#4d3a2e', [0, 1.15, -.18], [w, 2.3, .05], 0)], R = ['#b0583a', '#2f6f6a', '#d9a23a', '#f0e6d2', '#5a6f9a', '#8a3f4a', '#6a8f5a'], n = Math.round(w / 1.05); for (let i = 0; i <= n; i++) l.push(kut('#5f4636', [-w / 2 + w * i / n, 1.15, 0], [.06, 2.3, .38], 0));
  for (let j = 0; j < 5; j++) { l.push(kut('#5f4636', [0, .05 + j * .56, 0], [w, .06, .38], 0)); if (j === 4) break; for (let i = 0; i < n; i++) { const a = -w / 2 + w * i / n + .1, u = w / n - .2, k = (i * 5 + j * 3) % 7; if (k === 2) { l.push(parca(SILLER[1], '#f0e6d2', [a + u * .3, .2 + j * .56, .02], [.1, .22, .1]), parca(TOPLAR[0], '#5f9a4a', [a + u * .3, .4 + j * .56, .02], [.17, .14, .14]), kut('#d9a23a', [a + u * .8, .17 + j * .56, 0], [.28, .16, .22], 0)); continue; } let x = a; for (let q = 0; x < a + u - .1; q++) { const g = .09 + (q * 7 + i + j) % 3 * .025, h = .3 + (q * 5 + j) % 4 * .035; l.push(kut(R[(q * 3 + i * 2 + j) % 7], [x + g / 2, .08 + j * .56 + h / 2, .02], [g - .012, h, .26], 0)); x += g; } } }
  return birlestir(l);
}
function buyukBitki() { const l = [parca(SILLER[1], '#f0e6d2', [0, .28, 0], [.32, .56, .32]), sil('#6d4c30', [0, 1, 0], .04, 1)]; for (let i = 0; i < 12; i++) { const a = i * 2.4, y = 1 + i * .1, r = .42 - i * .018; l.push(parca(TOPLAR[0], i % 2 ? '#3f7f4a' : '#569a56', [Math.cos(a) * r, y, Math.sin(a) * r], [.3, .05, .17], [0, -a, .5])); } return birlestir(l); }
function adaLambasi() { const l = [kut('#26262b', [0, 2.95, 0], [5.6, .07, .07], 0)]; for (const x of [-2.75, 2.75]) l.push(kut('#26262b', [x, 1.47, 0], [.07, 2.95, .07], 0)); for (const x of [-2.55, 0, 2.55]) l.push(kut('#26262b', [x, 2.65, 0], [.02, .6, .02], 0), parca(KONI, '#b0583a', [x, 2.3, 0], [.25, .26, .25])); for (const x of [-1.3, 1.3]) { l.push(kut('#26262b', [x, 2.86, 0], [.02, .14, .02], 0), parca(SILLER[1], '#f0e6d2', [x, 2.73, 0], [.13, .15, .13])); for (let i = 0; i < 4; i++) l.push(parca(TOPLAR[0], i % 2 ? '#569a56' : '#4a8a4a', [x + (i - 1.5) * .13, 2.72 - (i % 2) * .16, .1], [.1, .15, .1])); } return birlestir(l); }
function topAgac(k = 1) { return birlestir([parca(SILLER[1], '#33363c', [0, .24, 0], [.3, .48, .3]), sil('#7d5a3a', [0, .9 * k, 0], .05, 1.1 * k), parca(TOPLAR[1], '#4f8f45', [0, 1.6 * k, 0], [.46 * k, .46 * k, .46 * k]), parca(TOPLAR[0], '#6aa653', [.16 * k, 1.76 * k, .18 * k], [.28 * k, .26 * k, .26 * k])]); }
function ayakliTahta() { const l = []; for (const y of [-1, 1]) l.push(kut('#8a5f3a', [0, .5, y * .16], [.72, 1.05, .05], 0, [y * -.26, 0, 0])); l.push(kut('#26332e', [0, .52, .2], [.6, .86, .04], 0, [-.26, 0, 0]), kut('#fffaf0', [0, .74, .165], [.4, .05, .04], 0, [-.26, 0, 0]), kut('#ffd97a', [0, .6, .2], [.32, .04, .04], 0, [-.26, 0, 0]), kut('#fffaf0', [0, .48, .235], [.36, .04, .04], 0, [-.26, 0, 0]), kut('#ffd97a', [0, .34, .27], [.24, .04, .04], 0, [-.26, 0, 0])); return birlestir(l); }
function skuterYap(r) { const l = []; for (const x of [-.42, .42]) l.push(sil('#26262b', [x, .1, 0], .1, .06, [Math.PI / 2, 0, 0])); l.push(kut(r, [-.02, .16, 0], [.8, .06, .17], 0), sil(r, [.38, .62, 0], .03, 1, [0, 0, .12]), kut('#26262b', [.32, 1.12, 0], [.05, .05, .44], 0), kut('#fff0a8', [.4, .98, 0], [.05, .07, .07], 0)); return birlestir(l); }
/* ---------- KUAFÖR SÜSLERİ ---------- */
const CICEK3 = ['#f3a6b4', '#ffffff', '#e06a86'];
function yikamaYap() {                             // duvara dayalı iki saç yıkama koltuğu
  const l = [kut('#fbf3f0', [.55, .55, 0], [.36, 1.1, 2.3], 0), kut('#d9b25a', [.55, 1.12, 0], [.4, .05, 2.34], 0)];
  for (const z of [-.58, .58]) l.push(kut('#ffffff', [.28, .82, z], [.46, .2, .62], .05), kut('#cfe8f0', [.28, .925, z], [.32, .02, .46], 0), sil('#d9b25a', [.44, 1.06, z], .025, .24), kut('#d9b25a', [.36, 1.17, z], [.18, .04, .04], 0), kut('#7d3563', [-.36, .4, z], [.76, .16, .6], .05), kut('#7d3563', [-.02, .68, z], [.14, .56, .6], .05, [0, 0, -.25]), sil('#d9b25a', [-.36, .17, z], .16, .32), kut('#5f2549', [-.68, .22, z], [.1, .3, .5], 0));
  ['#f3a6b4', '#8fd19a', '#f2cf6a', '#ffffff', '#a5548f'].forEach((r, i) => l.push(sil(r, [.56, 1.27, -.9 + i * .45], .06, .24))); return birlestir(l);
}
function cicekVazosu() { const l = [parca(SILLER[1], '#fffaf6', [0, .3, 0], [.22, .6, .22]), parca(SILLER[1], '#d9b25a', [0, .58, 0], [.24, .05, .24])]; for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .08 + i * .022; l.push(parca(TOPLAR[0], i % 4 ? CICEK3[i % 3] : '#6aa653', [Math.cos(a) * r, 1.1 - i * .03, Math.sin(a) * r], [.13, .12, .13])); } return birlestir(l); }
function bambuYap() { const l = [parca(SILLER[1], '#4a4038', [0, .2, 0], [.3, .4, .3])]; for (let i = 0; i < 6; i++) { const x = Math.cos(i * 1.1) * .15, z = Math.sin(i * 1.1) * .15, h = 1.2 + i % 3 * .3; l.push(sil('#7fa84f', [x, .4 + h / 2, z], .035, h)); for (let k = 0; k < 3; k++) l.push(parca(TOPLAR[0], k % 2 ? '#6aa653' : '#8fc27a', [x + Math.cos(i + k * 2) * .16, .7 + h * .3 * k + .1, z + Math.sin(i + k * 2) * .16], [.17, .03, .06], [0, -(i + k * 2), .3])); } return birlestir(l); }
function berberDiregi() { return birlestir([sil('#d9b25a', [0, .1, 0], .24, .2), sil('#d9b25a', [0, .4, 0], .06, .5), sil('#d9b25a', [0, .63, 0], .19, .08), sil('#d9b25a', [0, 1.78, 0], .19, .08), top_('#fff0b8', [0, 1.95, 0], .17)]); }
function gulKemeri() {                             // kapının önündeki çiçekli kemer
  const l = []; for (const x of [-1.55, 1.55]) l.push(kut('#fffaf6', [x, 1.1, 0], [.09, 2.2, .09], 0));
  for (let i = 0; i <= 30; i++) { const u = i / 30, a = Math.PI * u, x = u < .2 ? -1.55 : u > .8 ? 1.55 : -Math.cos((u - .2) / .6 * Math.PI) * 1.55, y = u < .2 ? .5 + u * 8.5 : u > .8 ? .5 + (1 - u) * 8.5 : 2.2 + Math.sin((u - .2) / .6 * Math.PI) * .6; l.push(parca(TOPLAR[0], i % 2 ? '#6aa653' : '#558f42', [x, y, 0], [.21, .19, .17]), parca(ELMAS, CICEK3[i % 3], [x + Math.sin(i * 2) * .08, y + Math.cos(i * 3) * .08, .15], [.11, .11, .09])); }
  return birlestir(l);
}
function gulBahcesi(y) {                           // çalı çerçeveli gül bahçesi; solda fıskiye, sağda kalp budanmış çalı
  const l = [kut('#8dbb68', [0, .02, 0], [7.4, .04, 3.8], 0)], C = ['#558f42', '#5f9a4a']; for (const z of [-1.85, 1.85]) for (let i = 0; i < 6; i++) l.push(kut(C[i % 2], [-3.1 + i * 1.24, .22, z], [1.2, .44, .3], 0)); for (const x of [-3.6, 3.6]) for (let i = 0; i < 3; i++) l.push(kut(C[i % 2], [x, .22, -1.13 + i * 1.13], [.3, .44, 1.1], 0));
  for (let i = 0; i < 10; i++) { const x = -2.9 + (i % 5) * 1.45, z = i < 5 ? -1.1 : 1.1, r = CICEK3[(i + (i > 4 ? 1 : 0)) % 3]; l.push(parca(TOPLAR[0], '#4f8f45', [x, .26, z], [.4, .28, .34])); for (let k = 0; k < 5; k++) l.push(parca(ELMAS, r, [x + Math.cos(k * 1.26) * .24, .42 + (k % 2) * .08, z + Math.sin(k * 1.26) * .2], [.11, .1, .11])); }
  if (y < 0) l.push(parca(SILLER[2], '#f3ebe4', [0, .16, 0], [.8, .32, .8]), parca(SILLER[2], '#7cc4dc', [0, .33, 0], [.68, .02, .68]), sil('#f3ebe4', [0, .6, 0], .1, .6), parca(SILLER[2], '#f3ebe4', [0, .9, 0], [.4, .1, .4]), parca(SILLER[1], '#7cc4dc', [0, .96, 0], [.32, .02, .32]), parca(KONI, '#c9ecf4', [0, 1.15, 0], [.1, .4, .1]));
  else l.push(sil('#7d5a3a', [0, .3, 0], .07, .6), parca(TOPLAR[1], '#d65f82', [-.24, 1.15, 0], [.36, .36, .26]), parca(TOPLAR[1], '#d65f82', [.24, 1.15, 0], [.36, .36, .26]), parca(KONI, '#d65f82', [0, .82, 0], [.52, .62, .27], [Math.PI, 0, 0]));
  return birlestir(l);
}
function gelinArabasi() {                          // yol kenarında süslü gelin arabası
  const l = [kut('#fffdf8', [0, .5, 0], [2.7, .5, 1.05], .1), kut('#fffdf8', [-.12, .92, 0], [1.4, .46, .92], .1), kut('#9fcfe0', [-.12, .93, .01], [1.2, .3, .96], 0), kut('#d9b25a', [0, .36, 0], [2.74, .06, 1.08], 0)];
  for (const x of [-.85, .85]) for (const z of [-.5, .5]) l.push(sil('#26262b', [x, .26, z], .26, .16, [Math.PI / 2, 0, 0]), sil('#d9dde0', [x, .26, z * 1.16], .13, .03, [Math.PI / 2, 0, 0]));
  for (const q of [-1, 1]) l.push(kut('#e79ab4', [1, .77, q * .24], [.75, .03, .09], 0, [0, q * .5, 0]), sil('#fff0a8', [1.36, .56, q * .34], .1, .05, [0, 0, Math.PI / 2])); for (let i = 0; i < 7; i++) l.push(parca(ELMAS, CICEK3[i % 3], [.72 + Math.cos(i * .9) * .16, .84, Math.sin(i * .9) * .2], [.12, .11, .12])); for (let i = 0; i < 4; i++) l.push(sil('#c9ced4', [-1.6 - i * .16, .1, -.2 + i * .13], .06, .12, [0, 0, 1.2])); return birlestir(l);
}
function dolapYap() {                              // cam kapılı içecek dolabı
  const l = [kut('#c4302a', [0, 1.05, 0], [1.1, 2.1, .8], .04), kut('#dff1f6', [0, .98, .39], [.94, 1.6, .05], .01), kut('#fff8ec', [0, 1.94, .4], [.94, .2, .05], .01)];
  for (let r = 0; r < 4; r++) { l.push(kut('#9aa5ad', [0, .3 + r * .4, .43], [.92, .03, .06], 0)); for (let i = 0; i < 5; i++) l.push(sil(['#f4f8fb', '#d23a30', '#e8a72c', '#5f9a4a'][r], [-.34 + i * .17, .46 + r * .4, .44], .055, .26)); }
  l.push(kut('#f4f1ea', [.4, 1, .47], [.04, .5, .05], .01)); return birlestir(l);
}
function okeyMasasi(final) {                            // dört dayılık okey masası
  const l = [kut(final ? '#c9a24a' : '#7a4a2a', [0, .72, 0], [1.14, .09, 1.14], .03), kut(final ? '#7a1f2b' : '#2e7d53', [0, .765, 0], [1, .02, 1], .01)]; for (const a of [-.46, .46]) for (const b of [-.46, .46]) l.push(sil('#5f3820', [a, .35, b], .045, .7));
  const R_ = ['#d23a30', '#2f6fb0', '#26262b', '#e0a92e'];
  for (let i = 0; i < 4; i++) {
    const c = [1, 0, -1, 0][i], s = [0, 1, 0, -1][i], q = (x, z) => [x * c - z * s, x * s + z * c], y = i % 2, b = (w, h, d) => y ? [d, h, w] : [w, h, d], at = (x, h, z) => { const [a, e] = q(x, z); return [a, h, e]; };
    l.push(kut('#a5663c', at(.36, .81, 0), b(.09, .07, .56), .02)); for (let k = 0; k < 6; k++) l.push(kut('#fff8e6', at(.345, .87, -.22 + k * .088), b(.03, .09, .07), .008), kut(R_[(k + i) % 4], at(.328, .875, -.22 + k * .088), b(.006, .035, .03), .002));
    l.push(kut(final ? '#a8362c' : '#b98a4a', at(1, .43, 0), b(.5, .08, .5), .03), kut(final ? '#7a1f2b' : '#8a5a30', at(1.25, .74, 0), b(.06, .56, .48), .03)); for (const a of [-.19, .19]) for (const e of [-.19, .19]) l.push(sil('#6d4025', at(1 + a, .2, e), .028, .4));
  }
  for (const [x, z] of [[-.06, -.05], [.05, -.02], [-.02, .08]]) l.push(kut('#fff8e6', [x, .795, z], [.08, .04, .1], .01, [0, x * 9, 0])); const m = birlestir(l); if (final) m.geometry.scale(1.3, 1, 1.3); return m;
}
// Işıklı tabela: ayaklı olan kapının yanında, büyük olan tentenin üstünde durur
function tabelaYap(ad, renk, urun, cati) {
  const g = new THREE.Group(), w = cati ? 6.6 : 3, h = cati ? 1.05 : 1.15, y = cati ? 3.42 : 1.75, l = [kut('#4b2d1c', [0, y, 0], [w + .16, h + .16, .14], .05)];
  for (const a of [-1, 1]) l.push(cati ? kut('#4b2d1c', [a * 2.4, 2.8, 0], [.12, .5, .12], .02) : kut('#6d4025', [a * (w / 2 - .25), .65, 0], [.13, 1.3, .13], .03));
  const G_ = cati ? 1024 : 768, Y = Math.round(G_ * h / w), doku = tuval(G_, Y, x => {
    x.fillStyle = renk; x.fillRect(0, 0, G_, Y); x.strokeStyle = '#ffe9b8'; x.lineWidth = 9; x.beginPath(); x.roundRect(13, 13, G_ - 26, Y - 26, 24); x.stroke(); x.fillStyle = '#fff6e2'; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (cati) { let b = 104; x.font = YAZI(b); while (x.measureText(ad).width > G_ - 260) x.font = YAZI(b -= 3); x.fillText(ad, G_ / 2, Y / 2 + 5); for (const a of [78, G_ - 78]) ikon(x, urun, a, Y / 2, 2.1); }
    else { const n = ad.lastIndexOf(' '), s = [ad.slice(0, n), ad.slice(n + 1)]; ikon(x, urun, 112, Y / 2, 3.1); let b = 104; x.font = YAZI(b); while (Math.max(...s.map(t => x.measureText(t).width)) > G_ - 250) x.font = YAZI(b -= 3); s.forEach((t, i) => x.fillText(t, G_ / 2 + 92, Y / 2 + (i ? 1 : -1) * b * .55 + 5)); }
  });
  g.add(birlestir(l)); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: doku, toneMapped: false })); m.position.set(0, y, .08); g.add(m); return g;
}
// Kazık ve halat: iskeleler ve platform ortak kullanır
function halatAlet(l) {
  const kazik = (x, z, h = .95) => l.push(sil('#6f4a2d', [x, (h - 1.5) / 2, z], .13, h + 1.5), sil('#8d6240', [x, h + .02, z], .145, .06), sil('#f3ead6', [x, h - .22, z], .142, .1));
  const ip = (a, b) => { for (const y of [.72, .4]) for (let i = 0; i < 4; i++) { const f = q => [a[0] + (b[0] - a[0]) * q, y - Math.sin(q * Math.PI) * .13, a[1] + (b[1] - a[1]) * q], p = f(i / 4), r = f((i + 1) / 4), dx = r[0] - p[0], dy = r[1] - p[1], dz = r[2] - p[2], u = Math.hypot(dx, dy, dz), yat = Math.hypot(dx, dz); l.push(parca(KUTU, '#e6d3a3', [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2, (p[2] + r[2]) / 2], [.052, u + .02, .052], Math.abs(dx) > Math.abs(dz) ? [0, 0, -Math.PI / 2 * Math.sign(dx) + Math.atan2(dy, yat) * Math.sign(dx)] : [Math.PI / 2 * Math.sign(dz) - Math.atan2(dy, yat) * Math.sign(dz), 0, 0])); } };
  const sira = n => { n.forEach(([x, z, h]) => kazik(x, z, h)); for (let i = 1; i < n.length; i++) ip(n[i - 1], n[i]); };
  return { kazik, sira };
}
// Sahildeki ahşap iskele: boyun x 7.2-12.5, uçta geniş platform x 12.5-19
function iskeleYap(gecit, midye, fener) {                        // gecit: uzun iskeleye çıkan ara köprü için korkuluk açılır
  const l = [], T1 = ['#b98a58', '#ad7d4c', '#c2955f', '#a87848'], g = new THREE.Group(), amp = [];
  for (let x = 7.2, i = 0; x < 18.95; x += .347, i++) { const uc = x > 12.4, z0 = uc ? -3.8 : -1.4, z1 = uc ? 5.6 : 2.6; l.push(kut(T1[i * 7 % 4], [x + .17, -.045 + (i % 3) * .004, (z0 + z1) / 2 + (i % 2) * .03], [.32, .11, z1 - z0 + .16], .015)); }
  for (const [z, x0, x1] of [[-1.3, 7.2, 12.6], [2.5, 7.2, 12.6], [-3.7, 12.5, 19], [.9, 12.5, 19], [5.5, 12.5, 19]]) l.push(kut('#7a5233', [(x0 + x1) / 2, -.2, z], [x1 - x0, .2, .2], .03));
  const { kazik, sira } = halatAlet(l);
  if (gecit) sira([[7.5, -1.4], [10, -1.4], [12.5, -1.4], [12.5, -3.8, 2.7]]);
  sira([...(gecit ? [] : [[7.5, -1.4], [10, -1.4], [12.5, -1.4], [12.5, -3.8, 2.7]]), [14.7, -3.8], ...(midye ? [[15.15, -3.8]] : [[16.9, -3.8], [19, -3.8, 2.7]])]);
  sira([...(midye ? [[18.05, -3.8], [19, -3.8, 2.7]] : [[19, -3.8, 2.7]]), ...(fener ? [[19, -2.75]] : [[19, -1.5], [19, .9, 2.7]])]);
  sira([...(fener ? [[19, -.6]] : []), [19, .9, 2.7], [19, 3.3], [19, 5.6, 2.7], [16.9, 5.6], [14.7, 5.6], [12.5, 5.6, 2.7], [12.5, 2.6], [10, 2.6], [7.5, 2.6]]);
  // direkler arası ampuller
  for (const [a, b] of [[[12.5, -3.8], [19, -3.8]], [[19, -3.8], [19, .9]], [[19, .9], [19, 5.6]]]) for (let i = 0; i <= 9; i++) { const q = i / 9, x = a[0] + (b[0] - a[0]) * q, z = a[1] + (b[1] - a[1]) * q, y = 2.6 - Math.sin(q * Math.PI) * .45; amp.push(top_('#ffffff', [x, y - .07, z], .065)); if (i < 9) { const q2 = (i + 1) / 9, X = a[0] + (b[0] - a[0]) * q2, Z = a[1] + (b[1] - a[1]) * q2, Y = 2.6 - Math.sin(q2 * Math.PI) * .45; l.push(kut('#3b2a20', [(x + X) / 2, (y + Y) / 2, (z + Z) / 2], [Math.abs(X - x) + .02, .02, Math.abs(Z - z) + .02], .005, a[0] !== b[0] ? [0, 0, Math.atan2(Y - y, X - x)] : [-Math.atan2(Y - y, Math.abs(Z - z)) * Math.sign(Z - z), 0, 0])); } }
  // can simitleri, fıçı, kasalar, merdiven
  const SIM = new THREE.TorusGeometry(.24, .08, 8, 20); for (const [x, z] of [[14.7, 5.74], [10, 2.74]]) { l.push(parca(SIM, '#f7f3ea', [x, .55, z])); for (let i = 0; i < 4; i++) l.push(top_('#d23a30', [x + Math.cos(i * 1.571 + .785) * .24, .55 + Math.sin(i * 1.571 + .785) * .24, z], [.1, .1, .095])); }
  l.push(sil('#8a5430', [18.55, .38, -3.25], .3, .76), sil('#3b3f45', [18.55, .56, -3.25], .31, .06), sil('#3b3f45', [18.55, .2, -3.25], .31, .06), kut('#c99a5b', [18.4, .18, -2.98 + .1], [.5, .34, .34], .02), top_('#8fb4c7', [18.4, .4, -2.88], [.2, .05, .07]), top_('#8fb4c7', [18.32, .43, -2.8], [.2, .05, .07], [0, .5, 0]));
  for (const x of [16.55, 17.15]) l.push(kut('#8d6240', [x, -.4, 5.78], [.07, 1.3, .07], .02)); for (const y of [-.7, -.4, -.1]) l.push(kut('#8d6240', [16.85, y, 5.78], [.6, .06, .08], .02));
  // kazıkta oturan martılar
  for (const [x, z, a] of [[16.9, 5.6, .5], [10, -1.4, -.4], [19, 3.3, -1]]) { const c = Math.cos(a), s = Math.sin(a), y = 1.02; l.push(top_('#ffffff', [x, y + .13, z], [.12, .12, .2], [0, a, 0]), top_('#9aa7b3', [x - s * .04, y + .18, z - c * .04], [.13, .08, .2], [0, a, 0]), top_('#ffffff', [x + s * .16, y + .3, z + c * .16], .085), parca(KONI, '#f5b921', [x + s * .27, y + .29, z + c * .27], [.03, .1, .03], [Math.PI / 2, 0, -a])); }
  g.add(birlestir(l)); const a = new THREE.Mesh(THREE.mergeGeometries(amp), new THREE.MeshBasicMaterial({ color: '#ffe39a' })); g.add(a); return g;
}
// Balık Ekmek'in arka platformu: x -11.2..7.2, z -14.2..-5.9, solda tuvaletin arkasına iner
function platformYap(gecit) {
  const l = [], g = new THREE.Group(), amp = [], { sira } = halatAlet(l), K_ = '#8a6a48';
  for (const [x0, x1, z] of [[-11.2, 7.2, -14.15], [-11.2, 7.2, -10], [-5.7, 7.2, -5.95]]) l.push(kut(K_, [(x0 + x1) / 2, -.14, z], [x1 - x0, .26, .16], .02));
  for (const [x, z0, z1] of [[7.15, -14.2, -5.9], [-11.15, -14.2, -1.8], [-5.72, -5.9, -3]]) l.push(kut(K_, [x, -.14, (z0 + z1) / 2], [.16, .26, z1 - z0], .02));
  if (gecit) sira([[7.1, -6.1], [7.1, -7.7, 2.7]]);
  sira([...(gecit ? [[7.1, -11.3, 2.7]] : [[7.1, -6.1], [7.1, -8.1], [7.1, -10.1, 2.7], [7.1, -12.1]]), [7.1, -14.1, 2.7], [5, -14.1], [2.9, -14.1], [.9, -14.1, 2.7], [-1.3, -14.1], [-3.1, -14.1], [-4.9, -14.1, 2.7], [-7, -14.1], [-9.1, -14.1], [-11.1, -14.1, 2.7], [-11.1, -12], [-11.1, -9.9], [-11.1, -7.8, 2.7], [-11.1, -5.8], [-11.1, -3.8], [-11.1, -2, 2.7]]);
  const D_ = [[7.1, gecit ? -11.3 : -10.1], [7.1, -14.1], [.9, -14.1], [-4.9, -14.1], [-11.1, -14.1], [-11.1, -7.8], [-11.1, -2]];
  for (let n = 1; n < D_.length; n++) { const a = D_[n - 1], b = D_[n], f = q => [a[0] + (b[0] - a[0]) * q, 2.62 - Math.sin(q * Math.PI) * .42, a[1] + (b[1] - a[1]) * q]; if (n !== 3) for (let i = 0; i < 9; i++) { const p = f(i / 9), r = f((i + 1) / 9), dx = r[0] - p[0], dy = r[1] - p[1], dz = r[2] - p[2], u = Math.hypot(dx, dz); l.push(parca(KUTU, '#3b2a20', p.map((v, k) => (v + r[k]) / 2), [Math.hypot(u, dy) + .02, .022, .022], [0, -Math.atan2(dz, dx), Math.atan2(dy, u)])); if (i) amp.push(parca(TOPLAR[0], '#ffffff', [p[0], p[1] - .09, p[2]], [.085, .1, .085])); } }
  // köşede fıçı, balık kasaları ve kurutma ipinde balıklar
  l.push(sil('#a9723f', [-10.45, .4, -13.45], .32, .8), sil('#4b5560', [-10.45, .6, -13.45], .33, .06), sil('#4b5560', [-10.45, .2, -13.45], .33, .06), parca(TOPLAR[1], '#2f7f86', [-10.45, .86, -13.45], [.34, .16, .34])); for (const [x, y, z] of [[6.4, .2, -13.55], [6.3, .56, -13.5]]) { l.push(kut('#c99a5b', [x, y, z], [.86, .34, .6], .02), kut('#e9f6fa', [x, y + .17, z], [.76, .04, .5], 0)); } for (let i = 0; i < 3; i++) l.push(parca(TOPLAR[0], i % 2 ? '#7299ad' : '#9fc0cf', [6.05 + i * .25, .8, -13.5], [.1, .06, .22], [0, .25, 0]));
  for (const z of [-11.7, -9]) l.push(sil('#7a5233', [-10.75, .9, z], .06, 1.8)); l.push(sil('#d9c69a', [-10.75, 1.7, -10.35], .02, 2.7, [Math.PI / 2, 0, 0])); for (let i = 0; i < 6; i++) l.push(parca(TOPLAR[0], i % 2 ? '#8fb0c2' : '#b7cdd6', [-10.75, 1.42, -11.4 + i * .42], [.05, .24, .11]), parca(KONI, '#7299ad', [-10.75, 1.16, -11.4 + i * .42], [.03, .16, .11]));
  g.add(birlestir(l)); g.add(new THREE.Mesh(THREE.mergeGeometries(amp), new THREE.MeshBasicMaterial({ color: '#ffe39a' }))); return g;
}
// Uzun iskele: x 7.2..15, z -11.2..-7.8. Ara köprü x 12.6..14.6 eski iskeleye iner
function uzunYap(gecit, fener) {                          // gecit: yüzen salona biniş yeri
  const l = [], g = new THREE.Group(), amp = [], { sira } = halatAlet(l), T1 = ['#c9a677', '#bd9767', '#d3b388', '#b58f60'], K_ = '#7a5233';
  for (let x = 7.2, i = 0; x < 14.9; x += .355, i++) l.push(kut(T1[i * 7 % 4], [x + .17, -.045 + (i % 3) * .004, -9.5 + (i % 2) * .03], [.33, .11, 3.5], .015));
  for (let z = -7.72, i = 0; z < -3.9; z += .355, i++) l.push(kut(T1[i * 3 % 4], [13.6 + (i % 2) * .03, -.047 + (i % 3) * .004, z + .17], [2.12, .11, .33], .015));
  for (const z of [-11, -9.5, -8]) l.push(kut(K_, [11.1, -.2, z], [7.8, .2, .2], .03)); for (const x of [12.75, 14.45]) l.push(kut(K_, [x, -.2, -5.8], [.2, .2, 4], .03));
  if (gecit) sira([[9.2, -11.15], [10.35, -11.15]]);
  sira([...(gecit ? [[12.15, -11.15, 2.7]] : [[9.2, -11.15], [11.2, -11.15, 2.7]]), [13.2, -11.15], [14.95, -11.15, 2.7], ...(fener ? [[14.95, -9.95]] : [[14.95, -9.5], [14.95, -7.8, 2.7], [14.65, -6.4], [14.65, -5.1]])]); sira([[14.95, -7.8, 2.7], [14.65, -6.4], [14.65, -5.1]]); sira([[7.3, -7.8], [9.1, -7.8], [10.9, -7.8], [12.55, -7.8, 2.7], [12.55, -6.4], [12.55, -5.1]]);
  const D_ = [[7.1, -11.3], [gecit ? 12.15 : 11.2, -11.15], [14.95, -11.15], [14.95, -7.8], [12.55, -7.8], [7.1, -7.7]];
  for (let n = 1; n < D_.length; n++) { const a = D_[n - 1], b = D_[n], N_ = n === 4 ? 5 : 8, f = q => [a[0] + (b[0] - a[0]) * q, 2.62 - Math.sin(q * Math.PI) * .4, a[1] + (b[1] - a[1]) * q]; for (let i = 0; i < N_; i++) { const p = f(i / N_), r = f((i + 1) / N_), dx = r[0] - p[0], dy = r[1] - p[1], dz = r[2] - p[2], u = Math.hypot(dx, dz); l.push(parca(KUTU, '#3b2a20', p.map((v, k) => (v + r[k]) / 2), [Math.hypot(u, dy) + .02, .022, .022], [0, -Math.atan2(dz, dx), Math.atan2(dy, u)])); if (i) amp.push(parca(TOPLAR[0], '#ffffff', [p[0], p[1] - .09, p[2]], [.085, .1, .085])); } }
  // korkuluğa dayalı oltalar, balık kovası, can simidi
  for (const [x, z, a, r] of fener ? [] : [[14.85, -9.9, -.9, '#c4382c'], [14.85, -9.1, -.9, '#2b8fa3'], [14.85, -8.6, -.8, '#e0a92e']]) l.push(sil('#5a3a22', [x + .75, 1.35, z], .025, 2.3, [0, 0, a]), sil(r, [x - .02, .73, z], .05, .4, [0, 0, a]), sil('#e8f2f5', [x + 1.66, .7, z], .008, 2.6), parca(TOPLAR[0], '#d23a30', [x + 1.66, -.58, z], [.09, .09, .09]));
  l.push(sil('#5b7f95', [14.5, .2, -10.9], .2, .4), sil('#dfe9ee', [14.5, .4, -10.9], .21, .04), parca(TOPLAR[0], '#8fb0c2', [14.46, .45, -10.9], [.07, .06, .16], [0, .5, 0]), parca(TOPLAR[0], '#b7cdd6', [14.56, .46, -10.86], [.07, .06, .15], [0, -.4, 0]));
  const SIM = new THREE.TorusGeometry(.24, .08, 6, 14); l.push(parca(SIM, '#f7f3ea', [10, .55, -7.66])); for (let i = 0; i < 4; i++) l.push(top_('#d23a30', [10 + Math.cos(i * 1.571 + .785) * .24, .55 + Math.sin(i * 1.571 + .785) * .24, -7.66], [.1, .1, .095]));
  g.add(birlestir(l)); g.add(new THREE.Mesh(THREE.mergeGeometries(amp), new THREE.MeshBasicMaterial({ color: '#ffe39a' }))); return g;
}
function servisTahtasi() { return birlestir([kut('#8a5230', [0, .4, 0], [1.9, .78, .3], .03), kut('#e9d3a8', [0, .8, 0], [2.1, .07, .5], .03), ...[-.7, 0, .7].map(x => kut('#2b8fa3', [x, .42, -.16], [.56, .5, .04], .02))]); }
function kayikYap() {
  return birlestir([top_('#d23a30', [0, .12, 0], [1.25, .34, .55]), kut('#fffaf0', [0, .3, 0], [1.9, .07, .84], .03), kut('#a5703f', [0, .33, 0], [1.6, .05, .62], .02), kut('#c99a5b', [-.35, .4, 0], [.22, .06, .74], .02), kut('#c99a5b', [.4, .4, 0], [.22, .06, .74], .02), sil('#d9b27a', [.05, .47, .2], .025, 1.7, [0, .2, 1.45]), sil('#d9b27a', [.05, .47, -.2], .025, 1.7, [0, -.2, 1.45])]);
}
function tezgahYap(tur, cip) {                       // cip: yalnız üstündeki makine, dolapsız
  const soguk = tur === 'soguk', kafe = tur === 'kahve' || tur === 'kek' || soguk, l = [kut(soguk ? '#d98a9a' : kafe ? '#2f4a48' : '#8a5230', [0, .45, 0], [2.4, .9, .95], .05), kut(kafe ? '#f6f2ea' : '#e9d3a8', [0, .93, 0], [kafe ? 2.6 : 2.52, .09, 1.05], .03)];
  for (let i = -2; i <= 2; i++) l.push(kut(soguk ? i % 2 ? '#fff3ea' : '#e8a3b0' : kafe ? '#3f625e' : '#a5663c', [i * .46, .45, .47], [.38, .66, .05], .02));
  if (tur === 'tost' || tur === 'balik') l.push(kut('#3a3d44', [-.6, 1.06, 0], [.95, .2, .7], .05), kut('#ff7a2e', [-.6, 1.165, 0], [.84, .03, .58], .01), kut('#b9bfc7', [-.6, 1.4, -.27], [.95, .56, .12], .05, [-.3, 0, 0]), sil('#2a2c31', [-.6, 1.62, -.12], .035, .6, [0, 0, Math.PI / 2]), kut('#d23a30', [-.25, 1.06, .36], [.07, .07, .03], .02));
  else if (tur === 'midye') {                      // buz dolu tepside kara kabuklu midyeler, limon kâsesi
    l.push(kut('#9aa4ad', [-.55, 1.03, 0], [1.16, .14, .8], .03), kut('#e6f4f8', [-.55, 1.11, 0], [1.06, .05, .7], .01));
    for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) l.push(parca(TOPLAR[0], (i + k) % 3 ? '#2b2f45' : '#e9a94f', [-.98 + i * .17, 1.16, -.25 + k * .165], [.06, .045, .085], [0, (i * 3 + k) % 4 * .3, 0]));
    l.push(sil('#2b8fa3', [.12, 1.02, .3], .13, .1)); for (const [a, b] of [[.07, .3], [.17, .33], [.12, .24]]) l.push(parca(TOPLAR[0], '#f6d23c', [a, 1.1, b], [.06, .05, .05]));
  }
  else if (tur === 'soguk') {                      // iki blender, dondurma kapları, buz kovası
    for (const [x, r] of [[-1.05, '#f7a8bd'], [-.72, '#c99a6a']]) l.push(sil('#33363c', [x, 1.05, -.2], .13, .16), sil(r, [x, 1.28, -.2], .11, .3), sil('#eef6f8', [x, 1.46, -.2], .115, .06), sil('#26262b', [x, 1.51, -.2], .1, .05));
    l.push(kut('#dfe7ee', [-.62, 1.01, .22], [1.1, .08, .42], .02)); ['#f7a8bd', '#fff3d6', '#7a4a32', '#9fd8b8'].forEach((r, i) => l.push(sil('#c9ced4', [-1.03 + i * .27, 1.07, .22], .12, .06), top_(r, [-1.03 + i * .27, 1.11, .22], [.11, .08, .11])));
    l.push(sil('#c9ced4', [-.32, 1.1, -.2], .15, .24)); for (const [a, b] of [[-.38, -.24], [-.27, -.18], [-.32, -.13]]) l.push(kut('#e6f4f8', [a, 1.24, b], [.09, .09, .09], .01, [.4, a * 9, .3]));
  }
  else if (tur === 'gozleme') {                    // közün üstünde sac, pişen gözleme, hamur tahtası ve oklava
    l.push(kut('#8d7a66', [-.62, 1.03, 0], [1.08, .12, .86], .03), kut('#ff7a2e', [-.62, 1.1, 0], [.86, .03, .66], 0), parca(SILLER[2], '#33363c', [-.62, 1.16, 0], [.5, .07, .42]), parca(SILLER[2], '#4a4e55', [-.62, 1.2, 0], [.46, .02, .38]));
    l.push(parca(SILLER[2], '#f0d296', [-.62, 1.22, 0], [.36, .02, .3])); for (const [a, b] of [[-.8, .08], [-.6, -.12], [-.48, .1], [-.68, .14], [-.42, -.05]]) l.push(parca(SILLER[0], '#b87a35', [a, 1.233, b], [.05, .012, .04]));
    l.push(parca(SILLER[1], '#d9b27a', [.13, .995, -.3], [.2, .03, .18]), parca(TOPLAR[0], '#fff3d6', [.13, 1.05, -.3], [.11, .07, .1]), parca(SILLER[0], '#a5663c', [.12, 1, .22], [.025, .5, .025], [Math.PI / 2, 0, .25]));
  }
  else if (tur === 'sucuk') {                      // közlü ızgara, üstünde sucuklar, yanında maşa
    l.push(kut('#3a3d44', [-.55, 1.07, 0], [1.1, .22, .76], .04), kut('#ff6a1e', [-.55, 1.175, 0], [.98, .03, .64], .01), kut('#ffb347', [-.75, 1.185, .1], [.3, .03, .2], .01), kut('#ffb347', [-.3, 1.185, -.12], [.26, .03, .18], .01));
    for (let i = 0; i < 8; i++) l.push(kut('#8d99a5', [-1.0 + i * .13, 1.225, 0], [.025, .025, .7], 0)); for (const z of [-.33, .33]) l.push(kut('#5b646b', [-.55, 1.225, z], [1.06, .035, .035], 0));
    for (let i = 0; i < 4; i++) for (const z of [-.18, .02, .22]) l.push(sil((i + z * 5 | 0) % 2 ? '#a8321f' : '#c0452a', [-.92 + i * .24, 1.27, z], .075, .16, [0, 0, 1.57]));
    l.push(kut('#c9ced4', [.06, 1.0, .2], [.04, .03, .5], .01, [0, .25, 0]), kut('#c9ced4', [.1, 1.0, .2], [.04, .03, .5], .01, [0, .1, 0]));
  }
  else if (tur === 'kahve') { l.push(kut('#c9ced4', [-.6, 1.3, -.05], [1, .64, .62], .06), kut('#7a2f1c', [-.6, 1.64, -.05], [1.04, .08, .66], .03), kut('#26262b', [-.6, 1.06, .2], [.8, .06, .36], .02)); for (const a of [-.82, -.4]) l.push(sil('#26262b', [a, 1.33, .3], .07, .1), kut('#5a3420', [a, 1.33, .44], [.05, .05, .24], .015), parca(SIL, '#fffaf0', [a, 1.14, .28], [.06, .1, .06])); for (const a of [-.85, -.6, -.35]) l.push(sil('#fffaf0', [a, 1.74, -.05], .07, .12)); }
  else if (tur === 'kek') { l.push(kut('#fffaf0', [-.6, 1.02, 0], [1.1, .08, .7], .02), kut('#7a4a32', [-.6, 1.66, -.08], [1.1, .05, .56], .02), kut('#d9f1f5', [-.6, 1.35, -.33], [1.06, .58, .03], .01)); for (const a of [-1.13, -.07]) l.push(kut('#7a4a32', [a, 1.35, -.08], [.05, .62, .5], .02)); ['#f3a6b4', '#6b3a22', '#f6d77a'].forEach((r, i) => l.push(sil('#fffaf0', [-.94 + i * .34, 1.09, .05], .15, .05), sil(r, [-.94 + i * .34, 1.18, .05], .13, .14), top_('#d23a30', [-.94 + i * .34, 1.28, .05], .035))); }
  else if (tur === 'cay') l.push(kut('#8f979f', [-.6, 1.06, 0], [1, .2, .7], .04), sil('#d9a13a', [-.78, 1.42, -.05], .23, .5), top_('#e6b552', [-.78, 1.68, -.05], [.23, .1, .23]), sil('#fffaf0', [-.78, 1.85, -.05], .13, .18), sil('#fffaf0', [-.6, 1.87, -.05], .025, .2, [0, 0, -.9]), sil('#8a5a20', [-.78, 1.3, .24], .035, .16, [1.57, 0, 0]), sil('#c0392b', [-.3, 1.3, -.05], .17, .26), top_('#d9534a', [-.3, 1.45, -.05], [.17, .07, .17]), sil('#26262b', [-.3, 1.53, -.05], .03, .06));
  else if (tur === 'turk') { l.push(kut('#c9a24a', [-.6, 1.04, 0], [1.05, .16, .72], .03), kut('#e8d3a0', [-.6, 1.13, 0], [.95, .05, .62], .02)); for (const [a, b] of [[-.88, .1], [-.55, -.1], [-.3, .14]]) l.push(sil('#b5652a', [a, 1.24, b], .1, .18), sil('#4a2412', [a, 1.335, b], .085, .01), sil('#6d4025', [a - .02, 1.3, b + .22], .02, .3, [1.45, 0, 0])); }
  else if (tur === 'ikram') { l.push(sil('#c9ced4', [-.95, 1.3, -.22], .17, .56), top_('#dfe5ea', [-.95, 1.6, -.22], [.17, .08, .17]), sil('#d23a30', [-.95, 1.72, -.22], .1, .12), kut('#8a3f7a', [0, 1.72, -.4], [1.3, .34, .05], .02), sil('#6d4025', [-.55, 1.3, -.4], .025, .7), sil('#6d4025', [.55, 1.3, -.4], .025, .7)); for (const x of [-.6, 0, .6]) l.push(kut('#fffaf0', [x === -.6 ? -.45 : x + .12, 1, .1], [.56, .04, .7], .02)); return birlestir(l); }
  else l.push(sil(tur === 'limon' ? '#ffe36b' : '#dfe7ee', [-.6, 1.3, -.05], .33, .66), sil(tur === 'limon' ? '#7fb84c' : '#4b91c9', [-.6, 1.3, -.05], .337, .24), top_('#c5d0d9', [-.6, 1.63, -.05], [.33, .12, .33]), kut('#8d99a5', [-.6, 1.12, .33], [.09, .09, .18], .03));
  l.push(kut('#fffaf0', [.6, 1.0, 0], [.9, .05, .72], .02));
  return birlestir(cip ? l.slice(7) : l);
}
// Yuvarlak mutfağın gövdesi: halka tezgâh, kırmızı beyaz etek, ortada raflı direk
const halka = (r, n, renk) => parca(new THREE.LatheGeometry(n.map(a => new THREE.Vector2(...a)), 40), renk, [0, 0, 0]);
function yuvarlakYap() {
  const l = [parca(new THREE.CylinderGeometry(1.82, 1.82, .03, 32), '#5d6b70', [0, .03, 0]), parca(new THREE.CylinderGeometry(2.68, 2.62, .88, 40, 1, true), '#8a5230', [0, .44, 0]), halka(0, [[1.82, .9], [1.82, 0]], '#c9b08a'), halka(0, [[2.8, .86], [2.8, .95]], '#c79a62'), halka(0, [[2.8, .95], [1.76, .95]], '#e9d3a8'), halka(0, [[1.76, .95], [1.76, .86]], '#c79a62')];
  for (let i = 0; i < 30; i++) { const a = (i + .5) * Math.PI / 15; l.push(kut('#a5663c', [Math.sin(a) * 2.68, .38, Math.cos(a) * 2.68], [.45, .56, .05], .02, [0, a, 0])); }
  for (let i = 0; i < 48; i++) l.push(parca(new THREE.CylinderGeometry(2.81, 2.98, .26, 1, 1, true, i * Math.PI / 24, Math.PI / 24), i % 2 ? '#fff8ec' : '#d23a30', [0, .8, 0]));
  l.push(sil('#6d4025', [0, 1.3, 0], .11, 2.6), sil('#a5663c', [0, .5, 0], .42, 1), sil('#e9d3a8', [0, 1.02, 0], .5, .06), sil('#a5663c', [0, 1.62, 0], .46, .06));
  ['#c8423a', '#e0a92e', '#5f9a4a', '#c8423a', '#e0a92e', '#5f9a4a'].forEach((r, i) => { const a = i * Math.PI / 3; l.push(sil(r, [Math.sin(a) * .33, 1.78, Math.cos(a) * .33], .08, .24), sil('#f4efe4', [Math.sin(a) * .33, 1.92, Math.cos(a) * .33], .085, .05), top_('#d9a05a', [Math.sin(a + .5) * .32, 1.12, Math.cos(a + .5) * .32], [.14, .08, .1], [0, a, 0])); });
  return birlestir(l);
}
// Izgara gelene kadar öndeki bölmede duranlar: kesme tahtası, domates, marul, tabaklar, peçetelik
function yuvOnYap() {
  const l = [];
  const y = .95, z = 2.27; l.push(kut('#c98f55', [-.45, y + .03, z], [.8, .06, .5], .02), sil('#d23a30', [-.62, y + .1, z - .05], .11, .08), sil('#d23a30', [-.42, y + .1, z + .08], .11, .06), kut('#c9ced4', [-.2, y + .075, z], [.05, .02, .36], 0), kut('#3a2a20', [-.2, y + .085, z + .24], [.05, .04, .16], 0), top_('#75b05c', [.12, y + .13, z - .12], [.2, .16, .2]), top_('#5f9a4a', [.2, y + .1, z + .02], [.15, .12, .15]));
  for (let i = 0; i < 5; i++) l.push(sil(i % 2 ? '#eef2f4' : '#ffffff', [.62, y + .02 + i * .035, z], .2, .03)); l.push(kut('#d23a30', [.98, y + .12, z - .1], [.16, .24, .16], .03), kut('#ffffff', [.98, y + .25, z - .1], [.1, .08, .1], .01));
  return birlestir(l);
}
// Mutfağın üstünde asılı abajur tabela: yazı çepeçevre döner, dört salondan da okunur
function yuvTabelaYap(ad, renk, urun) {
  const g = new THREE.Group(), l = [parca(new THREE.CylinderGeometry(1.16, 1.2, .08, 32), '#4b2d1c', [0, 3.27, 0]), sil('#6d4025', [0, 2.9, 0], .09, .9), sil('#e0a92e', [0, 3.38, 0], .3, .16), top_('#e0a92e', [0, 3.52, 0], .14)], alt = [parca(new THREE.CylinderGeometry(1.56, 1.56, .07, 32, 1, true), '#e0a92e', [0, 2.62, 0])];
  for (let i = 0; i < 5; i++) { const a = (i * 72 + 36) * Math.PI / 180, x = Math.sin(a) * 1.5, z = Math.cos(a) * 1.5; alt.push(sil('#4b2d1c', [x, 2.45, z], .02, .34), parca(KONI, '#d23a30', [x, 2.27, z], [.2, .18, .2]), top_('#fff3b0', [x, 2.18, z], .1)); }
  const doku = tuval(1024, 256, x => { x.fillStyle = renk; x.fillRect(0, 0, 1024, 256); x.fillStyle = '#ffe9b8'; x.fillRect(0, 10, 1024, 9); x.fillRect(0, 237, 1024, 9); x.fillStyle = '#fff6e2'; x.textAlign = 'center'; x.textBaseline = 'middle'; let b = 150; x.font = YAZI(b); while (x.measureText(ad).width > 740) x.font = YAZI(b -= 4); x.fillText(ad, 512, 134); ikon(x, urun, 70, 128, 2.5); ikon(x, urun, 954, 128, 2.5); });
  doku.wrapS = THREE.RepeatWrapping; doku.repeat.set(3, 1); doku.offset.x = .5; const m = g.yazi = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.56, .68, 40, 1, true), new THREE.MeshBasicMaterial({ map: doku, toneMapped: false, side: THREE.DoubleSide })); m.position.y = 2.95;
  g.ustu = birlestir(l); g.add(g.ustu, birlestir(alt), m); return g;
}
// Mutfağın çevresindeki halka mozaik
function halkaDoku(x) {
  const c = 256, D = (r, renk) => { x.fillStyle = renk; x.beginPath(); x.arc(c, c, r, 0, 7); x.fill(); }; D(256, '#b8482f'); D(247, '#f6ead0');
  for (let i = 0; i < 48; i++) { const a = i * Math.PI / 24, b = a + Math.PI / 24; x.fillStyle = i % 2 ? '#d9705a' : '#f6ead0'; x.beginPath(); x.arc(c, c, 240, a, b); x.arc(c, c, 216, b, a, true); x.fill(); } D(214, '#b8482f'); D(209, '#efd9ae');
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, q = [Math.cos(a) * 187 + c, Math.sin(a) * 187 + c]; x.save(); x.translate(...q); x.rotate(a); x.fillStyle = i % 2 ? '#d9705a' : '#e8b04a'; x.beginPath(); x.moveTo(-15, 0); x.lineTo(0, -13); x.lineTo(15, 0); x.lineTo(0, 13); x.fill(); x.restore(); }
  D(168, '#8a4a30');
}
function kasaYap(ahsap) {                          // müşteri -x yanında, kasiyer +x yanında durur
  const l = [kut('#8a5230', [0, .45, 0], [.58, .9, 1.2], .05), kut('#e9d3a8', [0, .93, 0], [.7, .08, 1.32], .03)]; for (const z of [-.37, 0, .37]) l.push(kut(ahsap, [-.29, .45, z], [.05, .66, .31], .02));
  l.push(kut('#3a3d44', [.04, 1.07, .12], [.48, .2, .56], .04), kut('#d23a30', [.02, 1.24, .12], [.3, .16, .5], .05, [0, 0, .35]), kut('#bfe3ee', [-.12, 1.5, .12], [.05, .2, .4], .02), sil('#3a3d44', [-.1, 1.36, .12], .03, .2), sil('#d9f1f5', [-.05, 1.08, -.42], .13, .22), top_('#e0a92e', [-.05, 1.12, -.42], [.11, .1, .11]), sil('#c8423a', [-.05, 1.21, -.42], .135, .05));
  for (const y of [-.12, 0, .12]) l.push(top_('#fffaf0', [.17, 1.29, .12 + y], .035)); return birlestir(l);
}
// Büfenin uzun tuvaleti: arkada iki kabin, solda iki lavabo ve ayna, önde çöp kovası ve saksı
function wcYap() {
  const l = []; for (const x of [-10, -8]) l.push(sil('#ffffff', [x, .2, -4.35], .2, .4), top_('#ffffff', [x, .4, -4.3], [.32, .13, .38]), kut('#ffffff', [x, .72, -4.72], [.62, .62, .24], .06), kut('#c9d3da', [x, 1.05, -4.72], [.16, .05, .1], .02), sil('#fffdf6', [x + .6, .62, -4.78], .1, .16, [0, 0, Math.PI / 2]));
  l.push(kut('#5aa7b8', [-9, .85, -4.1], [.1, 1.5, 1.75], .02)); for (const x of [-10.92, -9, -7.1]) l.push(kut('#3f8496', [x, .85, -3.2], [.14, 1.6, .12], .02)); for (const x of [-10, -8.05]) l.push(kut('#3f8496', [x, 1.62, -3.2], [1.9, .1, .1], .02));
  l.push(kut('#a5663c', [-10.7, .4, 1.9], [.6, .8, 3.3], .03), kut('#ffffff', [-10.68, .84, 1.9], [.68, .09, 3.4], .03));
  for (const z of [1.1, 2.7]) l.push(top_('#d6e8ee', [-10.62, .89, z], [.24, .05, .34]), sil('#aebac3', [-10.92, 1, z], .03, .24), kut('#aebac3', [-10.84, 1.12, z], [.2, .04, .05], .01));
  l.push(sil('#5f9a4a', [-10.62, .97, 1.9], .07, .16), sil('#8b949b', [-7.55, .35, 5.55], .24, .7), sil('#5b646b', [-7.55, .72, 5.55], .25, .06), parca(SILLER[1], '#c9724a', [-10.55, .22, 5.55], [.26, .44, .26])); for (let i = 0; i < 6; i++) l.push(top_(i % 2 ? '#5f9a4a' : '#75b05c', [-10.55 + Math.cos(i) * .17, .66 + (i % 3) * .14, 5.55 + Math.sin(i) * .17], [.2, .18, .2])); return birlestir(l);
}
function klozetYap() {
  return birlestir([sil('#ffffff', [0, .2, 0], .2, .4), top_('#ffffff', [0, .4, .05], [.32, .13, .38]), kut('#ffffff', [0, .72, -.36], [.62, .62, .24], .06), kut('#c9d3da', [0, 1.05, -.36], [.16, .05, .1], .02),
    kut('#ffffff', [1.7, .78, -.2], [.72, .16, .5], .06), sil('#ffffff', [1.7, .36, -.25], .1, .72), kut('#aebac3', [1.7, .95, -.36], [.06, .22, .06], .02), kut('#bfe3ee', [1.7, 1.45, -.5], [.6, .7, .04], .02), sil('#fffdf6', [.62, .62, -.42], .1, .16, [0, 0, Math.PI / 2])]);
}
function agacYap() { return birlestir([sil('#7d5332', [0, .5, 0], .13, 1), top_('#5f9a4a', [0, 1.6, 0], [.8, .85, .8]), top_('#75b05a', [.3, 2.1, .1], [.5, .5, .5]), top_('#538a40', [-.38, 1.95, -.1], [.45, .45, .45])]); }

function palmiyeYap() {
  const l = []; for (let i = 0; i < 6; i++) l.push(sil(i % 2 ? '#a9784a' : '#956639', [i * i * .02, .25 + i * .45, 0], .13 - i * .008, .47));
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; l.push(parca(TOPLAR[1], i % 2 ? '#4f9d4a' : '#63b356', [.5 + Math.cos(a) * .62, 2.72, Math.sin(a) * .62], [.72, .06, .2], [0, -a, 0]), parca(TOPLAR[1], i % 2 ? '#4f9d4a' : '#63b356', [.5 + Math.cos(a) * 1.2, 2.52, Math.sin(a) * 1.2], [.34, .05, .13], [0, -a, 0])); }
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
  else if (tur === 'sucuk') { x.fillStyle = '#d8953a'; x.beginPath(); x.ellipse(0, 8, 24, 11, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#6fae4a'; x.fillRect(-20, 0, 40, 6); x.fillStyle = '#c0392b'; for (const a of [-13, 0, 13]) { x.beginPath(); x.arc(a, -4, 8.5, 0, 7); x.fill(); x.stroke(); } }
  else if (tur === 'soguk') { x.fillStyle = '#f7a8bd'; x.beginPath(); x.moveTo(-14, -8); x.lineTo(14, -8); x.lineTo(9, 24); x.lineTo(-9, 24); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(0, -8, 13, Math.PI, 0); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#d23a30'; x.beginPath(); x.arc(-3, -22, 4, 0, 7); x.fill(); x.lineWidth = 4; x.strokeStyle = '#2f9fb0'; x.beginPath(); x.moveTo(6, -14); x.lineTo(12, -27); x.stroke(); }
  else if (tur === 'gozleme') { x.fillStyle = '#f0d296'; x.beginPath(); x.moveTo(-23, 13); x.lineTo(-15, -13); x.lineTo(23, -13); x.lineTo(16, 13); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(-19, 1); x.lineTo(19, 1); x.stroke(); x.fillStyle = '#b87a35'; for (const [a, b] of [[-9, -6], [5, -7], [14, -5], [-11, 7], [1, 8], [11, 6]]) { x.beginPath(); x.ellipse(a, b, 3.4, 2.2, 0, 0, 7); x.fill(); } }
  else if (tur === 'midye') { x.fillStyle = '#2b2f45'; x.beginPath(); x.ellipse(-2, 3, 23, 14, -.35, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#f0b355'; x.beginPath(); x.ellipse(-1, 0, 17, 8.5, -.35, 0, 7); x.fill(); x.fillStyle = '#fff3d0'; for (const [a, b] of [[-9, 3], [-2, 0], [5, -4], [-4, 5]]) { x.beginPath(); x.arc(a, b, 2, 0, 7); x.fill(); } x.fillStyle = '#f6d23c'; x.beginPath(); x.arc(15, 11, 8, 0, 7); x.fill(); x.stroke(); }
  else if (tur === 'balik') { x.fillStyle = '#d8953a'; x.beginPath(); x.ellipse(0, 7, 24, 12, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#6fae4a'; x.fillRect(-20, 0, 40, 6); x.fillStyle = '#9cc3d6'; x.beginPath(); x.ellipse(4, -3, 18, 8, 0, 0, 7); x.moveTo(-12, -3); x.lineTo(-24, -12); x.lineTo(-24, 6); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#2a1710'; x.beginPath(); x.arc(13, -5, 2, 0, 7); x.fill(); }
  else if (tur === 'kahve') { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-14, -14); x.lineTo(14, -14); x.lineTo(10, 21); x.lineTo(-10, 21); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#b8653a'; x.fillRect(-12, -4, 24, 13); x.fillStyle = '#5a3420'; x.fillRect(-16, -21, 32, 8); }
  else if (tur === 'kek') { x.fillStyle = '#6b3a22'; x.beginPath(); x.moveTo(-20, 17); x.lineTo(20, 17); x.lineTo(20, -6); x.lineTo(-20, -6); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#fff1dc'; x.fillRect(-18, 3, 36, 5); x.fillStyle = '#f3a6b4'; x.fillRect(-20, -12, 40, 8); x.fillStyle = '#d23a30'; x.beginPath(); x.arc(5, -16, 5, 0, 7); x.fill(); }
  else if (tur === 'cay') { x.fillStyle = '#c4481f'; x.beginPath(); x.moveTo(-12, -20); x.quadraticCurveTo(-4, -4, -12, 12); x.lineTo(12, 12); x.quadraticCurveTo(4, -4, 12, -20); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(0, 16, 20, 5, 0, 0, 7); x.fill(); x.stroke(); }
  else if (tur === 'turk') { x.fillStyle = '#2f6f9f'; x.beginPath(); x.roundRect(-14, -10, 26, 22, 6); x.fill(); x.stroke(); x.beginPath(); x.arc(15, 0, 6, -1.5, 1.5); x.stroke(); x.fillStyle = '#4a2412'; x.fillRect(-11, -11, 20, 5); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(0, 16, 20, 5, 0, 0, 7); x.fill(); x.stroke(); }
  else if (tur === 'sac') { x.strokeStyle = '#6b7680'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(-8, 6); x.lineTo(12, -20); x.moveTo(8, 6); x.lineTo(-12, -20); x.stroke(); x.strokeStyle = '#d23a30'; x.lineWidth = 5; for (const a of [-11, 11]) { x.beginPath(); x.arc(a, 13, 7, 0, 7); x.stroke(); } }
  else if (tur === 'sakal') { x.fillStyle = '#eeb088'; x.beginPath(); x.arc(0, -3, 18, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#4b2a17'; x.beginPath(); x.moveTo(-18, -2); x.quadraticCurveTo(-17, 24, 0, 24); x.quadraticCurveTo(17, 24, 18, -2); x.quadraticCurveTo(8, 7, 0, 3); x.quadraticCurveTo(-8, 7, -18, -2); x.fill(); x.fillStyle = '#d8605a'; x.fillRect(-6, 9, 12, 4); }
  else if (tur === 'fon') { x.fillStyle = '#e06a86'; x.beginPath(); x.roundRect(-20, -17, 30, 19, 9); x.fill(); x.stroke(); x.beginPath(); x.roundRect(-14, 0, 10, 22, 4); x.fill(); x.stroke(); x.strokeStyle = '#4b91c9'; for (const a of [-14, -7, 0]) { x.beginPath(); x.moveTo(14, a); x.lineTo(24, a + (a + 7) * .5); x.stroke(); } }
  else if (tur === 'boya') { x.fillStyle = '#c98a4a'; x.beginPath(); x.roundRect(-4, -2, 8, 24, 4); x.fill(); x.stroke(); x.fillStyle = '#8e5bc0'; x.beginPath(); x.moveTo(-13, -2); x.lineTo(13, -2); x.lineTo(10, -21); x.lineTo(-10, -21); x.closePath(); x.fill(); x.stroke(); }
  else if (tur === 'cilt') { x.fillStyle = '#8fd19a'; x.beginPath(); x.ellipse(0, 0, 18, 21, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#e3f2b0'; for (const a of [-8, 8]) { x.beginPath(); x.arc(a, -4, 6, 0, 7); x.fill(); x.stroke(); } x.beginPath(); x.arc(0, 7, 6, .3, 2.8); x.stroke(); }
  else if (tur === 'bakim') { x.fillStyle = '#a5548f'; x.beginPath(); x.roundRect(-13, -8, 22, 31, 5); x.fill(); x.stroke(); x.fillStyle = '#d9b25a'; x.fillRect(-7, -20, 10, 12); x.strokeStyle = '#4b91c9'; x.lineWidth = 4; for (const a of [15, 23]) { x.beginPath(); x.moveTo(a, 12); x.quadraticCurveTo(a - 7, 3, a, -4); x.quadraticCurveTo(a + 6, -11, a, -19); x.stroke(); } }
  else if (tur === 'tirnak') { x.fillStyle = '#e0305a'; x.beginPath(); x.roundRect(-14, -1, 28, 24, 7); x.fill(); x.stroke(); x.fillStyle = '#26262b'; x.beginPath(); x.roundRect(-6, -25, 12, 24, 3); x.fill(); x.fillStyle = '#ffb3c6'; x.fillRect(-9, 5, 5, 12); }
  else if (tur === 'hamam') { x.fillStyle = '#d9a13a'; x.beginPath(); x.moveTo(-22, 2); x.lineTo(22, 2); x.quadraticCurveTo(18, 23, 0, 23); x.quadraticCurveTo(-18, 23, -22, 2); x.fill(); x.stroke(); x.strokeStyle = '#4b91c9'; x.lineWidth = 4; for (const a of [-10, 0, 10]) { x.beginPath(); x.moveTo(a, -4); x.quadraticCurveTo(a - 6, -10, a, -15); x.quadraticCurveTo(a + 5, -19, a, -25); x.stroke(); } }
  else if (tur === 'masaj') { x.fillStyle = '#6b7680'; for (const [y, w] of [[14, 20], [2, 15], [-9, 10]]) { x.beginPath(); x.ellipse(0, y, w, 7, 0, 0, 7); x.fill(); x.stroke(); } x.fillStyle = '#f3a6b4'; x.beginPath(); x.arc(0, -19, 5, 0, 7); x.fill(); }
  else if (tur === 'gelin') { x.fillStyle = '#ffd34d'; x.beginPath(); x.moveTo(-20, 14); x.lineTo(-22, -12); x.lineTo(-9, 0); x.lineTo(0, -19); x.lineTo(9, 0); x.lineTo(22, -12); x.lineTo(20, 14); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#e06a86'; x.beginPath(); x.arc(0, 6, 4, 0, 7); x.fill(); }
  else if (tur === 'kurabiye') { x.fillStyle = '#d99a4e'; x.beginPath(); x.arc(0, 0, 19, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#5a3018'; for (const [a, b] of [[-8, -7], [6, -9], [9, 5], [-4, 8], [0, -1]]) { x.beginPath(); x.arc(a, b, 3, 0, 7); x.fill(); } }
  else if (tur === 'limon') { x.fillStyle = '#ffe36b'; x.beginPath(); x.moveTo(-14, -16); x.lineTo(14, -16); x.lineTo(10, 20); x.lineTo(-10, 20); x.closePath(); x.fill(); x.stroke(); x.strokeStyle = '#d23a30'; x.beginPath(); x.moveTo(2, -10); x.lineTo(8, -25); x.stroke(); }
  else { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-14, -20); x.lineTo(14, -20); x.lineTo(10, 20); x.lineTo(-10, 20); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#4b91c9'; x.fillRect(-12, -6, 24, 12); }
  x.restore();
}
/* ---------- NURI COFFEE: CAM SALON ---------- */
function yaprak(l, x, y, z, n, u, r) {             // dibinden açılan iri yapraklar
  for (let i = 0; i < n; i++) { const a = i * 2.4, e = .45 + (i % 3) * .22, q = u * (.8 + (i % 2) * .3); l.push(parca(TOPLAR[0], r[i % r.length], [x + Math.cos(a) * q * .55, y + q * e, z + Math.sin(a) * q * .55], [q * .62, q * .07, q * .26], [0, -a, .75 - (i % 3) * .2])); }
}
function camBahceYap(y) {                          // yan duvar dibi çiçekliği
  const l = [], Y = ['#3f7f4a', '#569a56', '#6fb060'], C = ['#e86a5a', '#f2b84a', '#f3a6b4'];
  {
    l.push(kut('#6b4a35', [y * 6.55, .22, -8.75], [.84, .44, 3.8], 0), kut('#3b2a20', [y * 6.55, .445, -8.75], [.7, .03, 3.66], 0));
    for (let i = 0; i < 4; i++) { const z = -10.2 + i * .97; yaprak(l, y * 6.6, .45, z, 7, i % 2 ? .62 : .9, Y); if (i % 2) l.push(sil('#5a8a4a', [y * 6.4, .8, z + .3], .02, .6), parca(ELMAS, C[(i + (y > 0)) % 3], [y * 6.4, 1.14, z + .3], [.13, .13, .13])); }
  }
  return birlestir(l);
}
function camOrtaYap() {                            // ortadaki yuvarlak bitki adası
  const l = [parca(SILLER[1], '#6b4a35', [0, .22, 0], [1.45, .44, 1.45]), parca(SILLER[1], '#3b2a20', [0, .445, 0], [1.32, .03, 1.32])], Y = ['#3f7f4a', '#569a56', '#7fbf6a'];
  l.push(sil('#8a6a45', [0, 1.05, 0], .09, 1.2)); yaprak(l, 0, 1.45, 0, 11, 1.05, Y); for (let i = 0; i < 5; i++) { const a = i * 1.257; yaprak(l, Math.cos(a) * .85, .42, Math.sin(a) * .85, 6, .5, i % 2 ? Y : ['#8a74b8', '#569a56']); }
  return birlestir(l);
}
function camCati(c) {                              // üstteki çatı kirişleri, asılı saksılar
  const l = [], S_ = '#26262b', o = -9.1, cub = (a, b, k = .07) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], u = Math.hypot(dx, dy, dz); l.push(parca(KUTU, S_, a.map((v, i) => (v + b[i]) / 2), dx ? [u, k, k] : [k, k, u], dx ? [0, 0, 0] : [-Math.atan2(dy, dz), 0, 0])); };
  for (const x of [-7.1, -2.37, 2.37, 7.1]) { cub([x, 2.5, -13.1], [x, 3.35, o]); cub([x, 3.35, o], [x, 2.5, -5.1]); } cub([-7.1, 3.35, o], [7.1, 3.35, o]); for (const z of [-11.1, -7.1]) cub([-7.1, 2.93, z], [7.1, 2.93, z], .05);
  for (const x of [-4.7, 4.7]) { l.push(kut(S_, [x, 3.05, o], [.02, .6, .02], 0), parca(SILLER[1], '#f0e6d2', [x, 2.66, o], [.2, .22, .2])); for (let i = 0; i < 6; i++) { const a = i * 1.05; l.push(parca(TOPLAR[0], i % 2 ? '#569a56' : '#6fb060', [x + Math.cos(a) * .22, 2.6 - (i % 3) * .14, o + Math.sin(a) * .22], [.12, .24, .12])); } }
  return birlestir(l);
}
function barYap() {                                // uzun barın bir parçası: ahşap tabla, siyah ayak, iki tabure
  const l = [kut('#b9824f', [0, 1.04, 0], [3.4, .09, .7], 0), kut('#a26f41', [0, .985, .3], [3.4, .05, .08], 0), kut('#33363c', [0, .5, -.2], [3.2, .98, .08], 0), kut('#d9b25a', [0, .2, .1], [3.3, .04, .04], 0)];
  for (const x of [-1.5, 1.5]) l.push(kut('#26262b', [x, .5, 0], [.07, 1, .55], 0)); for (const x of [0]) l.push(parca(SILLER[1], '#f0e6d2', [x, 1.17, -.12], [.1, .18, .1]), parca(TOPLAR[0], '#5f9a4a', [x, 1.34, -.12], [.17, .15, .15]));
  for (const x of [-.82, .82]) { l.push(sil('#2f6f5c', [x, .75, .78], .27, .1), sil('#26262b', [x, .4, .78], .04, .7), sil('#26262b', [x, .03, .78], .22, .05), sil('#d9b25a', [x, .32, .78], .17, .03)); }
  return birlestir(l);
}
function sogukSusYap() {                           // soğuk barın iki yanı: tahtanın ayağı ve büyük saksı
  const l = []; for (const x of [-2.6, -1.6]) l.push(kut('#26262b', [x, .75, -.06], [.06, 1.5, .06], 0)); l.push(parca(SILLER[1], '#f0e6d2', [2.1, .28, 0], [.32, .56, .32])); yaprak(l, 2.1, .6, 0, 9, .85, ['#3f7f4a', '#569a56', '#7fbf6a']); return birlestir(l);
}
function terasKoltuk() {                           // alçak sehpa, iki tekli koltuk, arkada ikili kanepe
  const l = [parca(SILLER[2], '#c99a6a', [0, .42, 0], [.56, .07, .56]), parca(SILLER[1], '#33363c', [0, .2, 0], [.3, .4, .3]), parca(SILLER[1], '#f0e6d2', [0, .5, .22], [.07, .1, .07]), top_('#ffd97a', [0, .57, .22], [.05, .06, .05])], T_ = '#5a4634', M = '#f1e7d6';
  for (const y of [-1, 1]) l.push(kut(T_, [y * 1.05, .2, 0], [.78, .26, .84], .03), kut(M, [y * 1.02, .38, 0], [.62, .14, .66], .05), kut(T_, [y * 1.42, .55, 0], [.12, .56, .84], .03), kut(y < 0 ? '#d9824a' : '#2f6f6a', [y * 1.27, .62, 0], [.16, .4, .46], .06, [0, 0, y * -.2]));
  l.push(kut(T_, [0, .2, -1.08], [1.7, .26, .8], .03), kut(M, [0, .38, -1.04], [1.54, .14, .62], .05), kut(T_, [0, .55, -1.44], [1.7, .56, .12], .03)); for (const [x, r] of [[-.55, '#2f6f6a'], [.55, '#d9824a']]) l.push(kut(r, [x, .62, -1.3], [.42, .38, .16], .06, [.2, 0, 0]));
  return birlestir(l);
}
function terasYap(c) {                             // yüksek ahşap teras: gövde, basamaklar, siyah korkuluk, saksılar, ateş çanağı
  const w = c.x1 - c.x0, b = c.z1 - c.z0, ox = (c.x0 + c.x1) / 2, oz = (c.z0 + c.z1) / 2, [k0, k1] = c.kapi, km = (k0 + k1) / 2, S_ = '#26262b', l = [kut('#8a6a4c', [ox, c.y / 2, oz], [w + .2, c.y, b + .2], 0), kut('#4d3a2e', [ox, c.y - .05, oz], [w + .3, .1, b + .3], 0)];
  for (let i = 0; i < 5; i++) { const h = c.y * (i + .6) / 5, u = (c.x0 - .1 - 7.2) / 5; l.push(kut(i % 2 ? '#b98a5c' : '#a87a4e', [7.2 + u * (i + .5), h / 2, km], [u, h, k1 - k0], 0)); }
  for (const z of [k0, k1]) l.push(kut(S_, [7.9, 1.25, z], [1.6, .06, .06], 0, [0, 0, .52]));
  for (let i = 0; i < 14; i++) l.push(kut(i % 2 ? '#7d5c40' : '#94714f', [c.x0 + w * (i + .5) / 14, c.y / 2 - .06, c.z1 + .11], [w / 14 - .04, c.y - .12, .04], 0));
  const kor = (x0, z0, x1, z1) => { const u = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(u / 1.5)), yan = x0 === x1; l.push(kut('#c99a6a', [(x0 + x1) / 2, c.y + .84, (z0 + z1) / 2], yan ? [.12, .06, u + .1] : [u + .1, .06, .12], 0)); for (let i = 0; i <= n; i++) l.push(kut(S_, [x0 + (x1 - x0) * i / n, c.y + .42, z0 + (z1 - z0) * i / n], [.06, .84, .06], 0)); };
  kor(c.x0, c.z0, c.x1, c.z0); kor(c.x1, c.z0, c.x1, c.z1); kor(c.x0, c.z1, c.x1, c.z1); kor(c.x0, c.z0, c.x0, k0); kor(c.x0, k1, c.x0, c.z1);
  for (const x of [c.x0, c.x1]) for (const z of [c.z0, c.z1]) l.push(kut(S_, [x, c.y + 1.27, z], [.08, 2.54, .08], 0));
  for (const [x, z] of [[c.x0 + .5, c.z0 + .5], [c.x1 - .45, c.z0 + .5], [13.2, c.z0 + .45]]) { l.push(parca(SILLER[1], '#e8ddc8', [x, c.y + .24, z], [.28, .48, .28])); yaprak(l, x, c.y + .5, z, 7, .6, ['#3f7f4a', '#6fb060']); }
  for (let i = 0; i < 9; i++) l.push(parca(TOPLAR[1], i % 2 ? '#5f9a4a' : '#4f8840', [c.x0 + .5 + i * .95, .3, c.z1 + 1.1 + (i % 2) * .3], [.5, .45, .45]));
  return birlestir(l);
}
function terasCam(c) { const g = [], p = (x0, z0, x1, z1) => { const q = new THREE.PlaneGeometry(Math.hypot(x1 - x0, z1 - z0), .7); if (x0 === x1) q.rotateY(Math.PI / 2); q.translate((x0 + x1) / 2, c.y + .45, (z0 + z1) / 2); g.push(q); }; p(c.x0, c.z0, c.x1, c.z0); p(c.x1, c.z0, c.x1, c.z1); p(c.x0, c.z1, c.x1, c.z1); return THREE.mergeGeometries(g); }
function tadimMasasi() {                           // kalın ahşap masa, ortada tadım bardakları, dört tabure
  const l = [kut('#8a5f3a', [0, .72, 0], [1.24, .1, 1.24], .02), kut('#26262b', [0, .36, 0], [.14, .66, .14], 0), kut('#26262b', [0, .04, 0], [.8, .06, .8], 0), kut('#3a2d25', [0, .785, 0], [.46, .03, .46], 0)];
  for (const a of [-.11, .11]) for (const b of [-.11, .11]) l.push(sil('#fffaf0', [a, .83, b], .07, .07), sil('#5a3420', [a, .866, b], .058, .006));
  for (const [x, z] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) l.push(sil('#b0653a', [x, .45, z], .27, .09), sil('#26262b', [x, .22, z], .05, .4), sil('#26262b', [x, .03, z], .2, .05)); return birlestir(l);
}
function kavurmaDuvar(c) {                         // arka duvar: kahve kavanozlu raflar, dünya haritası yerine çuval kumaşları
  const l = [], z = c.z0 + .12; for (const y of [1.3, 1.95]) { l.push(kut('#8a5f3a', [-9.2, y, z + .08], [3.6, .07, .34], 0)); for (let i = 0; i < 9; i++) l.push(sil(['#5a3420', '#7a4a2a', '#3a2216', '#9a6a3c'][(i + (y > 1.5)) % 4], [-10.8 + i * .4, y + .2, z + .08], .12, .3), sil('#d9b25a', [-10.8 + i * .4, y + .37, z + .08], .125, .05)); }
  return l;
}
function kavurmaYap() {                            // kavurma makinesi, baca, soğutma teknesi, çuvallar, terazi
  const l = [], K_ = '#26262b', B = '#b5533a', S_ = '#d9b25a';
  l.push(kut(K_, [-13.05, .35, -12.1], [1.7, .7, 1.2], .04), sil(B, [-13.05, 1.25, -12.1], .62, 1.3, [0, 0, Math.PI / 2]), sil(S_, [-12.38, 1.25, -12.1], .64, .08, [0, 0, Math.PI / 2]), sil(K_, [-12.32, 1.25, -12.1], .5, .06, [0, 0, Math.PI / 2]), sil(S_, [-12.28, 1.25, -12.1], .12, .08, [0, 0, Math.PI / 2]), sil('#c9ced4', [-13.3, 2.25, -12.1], .13, 1.4), parca(KONI, S_, [-12.85, 2.08, -12.1], [.42, .5, .42], [Math.PI, 0, 0]), top_('#5a3420', [-12.85, 2.3, -12.1], [.36, .1, .36]));
  l.push(parca(SILLER[2], K_, [-12.1, .36, -11.35], [.6, .72, .6]), parca(SILLER[2], S_, [-12.1, .74, -11.35], [.84, .14, .84]), parca(SILLER[2], '#5a3420', [-12.1, .8, -11.35], [.76, .05, .76]));
  for (const [x, y, z, r] of [[-13.75, .3, -9.2, '#c9a878'], [-13.7, .3, -8.4, '#b8935f'], [-13.75, .3, -7.6, '#c9a878'], [-13.75, .8, -8.8, '#d2b488'], [-13.7, .3, -6.7, '#b8935f']]) l.push(parca(TOPLAR[1], r, [x, y, z], [.42, .34, .44]), kut('#8a5a34', [x + .34, y + .02, z], [.04, .16, .22], 0));
  l.push(kut('#8a5f3a', [-7.7, .45, -12.65], [.8, .9, .6], .03), kut('#c9ced4', [-7.7, .95, -12.65], [.5, .1, .4], .02), sil(S_, [-7.7, 1.04, -12.65], .16, .05), top_('#5a3420', [-7.7, 1.1, -12.65], [.13, .06, .13]));
  return birlestir(l);
}
function kavurmaKolu() { return birlestir([sil('#d9b25a', [0, .1, 0], .06, .24), kut('#c9ced4', [0, .08, 0], [1.4, .06, .08], 0), kut('#c9ced4', [0, .08, 0], [.08, .06, 1.1], 0), top_('#7a4a2a', [.4, .06, .3], [.12, .05, .1]), top_('#7a4a2a', [-.35, .06, -.35], [.12, .05, .1])]); }
/* ---------- KUAFÖRÜN BÜYÜYEN YERLERİ ---------- */
const pestemalGeo = birlestir([top_('#c4303c', [0, .55, 0], [.5, .44, .43]), sil('#ffffff', [0, .5, 0], .5, .05), sil('#ffffff', [0, .66, 0], .49, .04)]).geometry;
const ustaKiz = t => karakter(t ? { govde: '#f7f3ea', onluk: '#e0507a', sac: '#c4783a', topuz: 1, pantolon: '#5f2549' } : { govde: '#33333b', onluk: '#8a3f7a', sac: '#7a2f1c', topuz: 1, pantolon: '#26262b' });
const keseciYap = () => karakter({ govde: '#ffffff', onluk: '#c4303c', sac: '#26262b', biyik: '#26262b', pantolon: '#c4303c' });
function akvaryumYap() {                           // dolap üstünde balıklı akvaryum
  const l = [kut('#6b3f5f', [0, .36, 0], [1, .72, .55], .03), kut('#d9b25a', [0, .73, 0], [1.02, .04, .57], 0), kut('#e8d3a0', [0, .78, 0], [.9, .06, .44], 0), kut('#6b3f5f', [0, 1.33, 0], [1, .07, .55], .02)];
  for (const [x, h, r] of [[-.3, .3, '#4f9a4a'], [-.2, .2, '#6fb95a'], [.32, .26, '#4f9a4a']]) l.push(parca(KONI5, r, [x, .8 + h / 2, -.08], [.06, h, .06])); l.push(top_('#8d99a5', [.1, .82, .05], [.14, .08, .1]));
  for (const [x, y, z, r] of [[-.05, 1.1, .1, '#ff8a2e'], [.22, 1.02, .02, '#ffd34d'], [-.28, 1.17, .05, '#e0507a'], [.3, 1.2, .1, '#ff8a2e']]) l.push(top_(r, [x, y, z], [.07, .045, .03]), kut(r, [x - .08, y, z], [.04, .06, .015], 0)); return birlestir(l);
}
function bakimKoltugu() {                          // geniş koltuk, arkasında ayaklı buhar başlığı
  const Y = '#d9b25a', r = '#c9718f', l = [sil(Y, [0, .04, 0], .36, .07), sil('#aeb6bf', [0, .2, 0], .08, .34), kut(r, [0, .4, .02], [.72, .16, .68], .05), kut(r, [0, .86, -.36], [.7, .82, .16], .05, [-.1, 0, 0]), sil('#aeb6bf', [.46, 1, -.62], .035, 2), sil('#26262b', [.46, .04, -.62], .24, .06), kut('#aeb6bf', [.23, 1.98, -.6], [.5, .06, .06], 0), parca(TOPLAR[1], '#7cc4d0', [0, 1.94, -.42], [.42, .34, .36]), sil(Y, [0, 1.84, -.3], .4, .05, [.5, 0, 0]), top_('#4b91c9', [0, 2.2, -.3], .06)];
  for (const x of [-.42, .42]) l.push(kut('#7d3563', [x, .62, .02], [.12, .1, .56], .03), kut(r, [x, .5, .02], [.08, .2, .5], 0)); return birlestir(l);
}
function bakimRaf(l, z) {                          // arka duvarda ışıklı şampuan rafları
  for (const x of [-2, 2]) { l.push(kut('#d9b25a', [x, 1.75, z + .05], [1.9, 1.3, .06], .02), kut('#fbe9ef', [x, 1.75, z + .08], [1.78, 1.18, .04], 0)); for (const y of [1.25, 1.72, 2.12]) { l.push(kut('#ffffff', [x, y, z + .2], [1.7, .05, .26], 0)); for (let i = 0; i < 7; i++) l.push(sil(['#a5548f', '#f3a6b4', '#8fd19a', '#d9b25a', '#7cc4d0'][(i + (y * 10 | 0)) % 5], [x - .7 + i * .235, y + .14, z + .2], .065, .22), sil('#ffffff', [x - .7 + i * .235, y + .27, z + .2], .03, .05)); } }
}
function cicekAdasi() {                            // ortada yuvarlak oturak, içinden çiçek taşar
  const l = [parca(SILLER[2], '#6b3f5f', [0, .1, 0], [.92, .2, .92]), parca(SILLER[2], '#d98aa8', [0, .33, 0], [.95, .28, .95]), parca(SILLER[1], '#fff6f3', [0, .62, 0], [.42, .4, .42]), sil('#d9b25a', [0, .82, 0], .44, .05)];
  for (let i = 0; i < 9; i++) { const a = i * 2.4, q = .1 + (i % 3) * .14; l.push(parca(TOPLAR[0], i % 2 ? '#558f42' : '#6aa653', [Math.cos(a) * q, .95 + (i % 2) * .1, Math.sin(a) * q], [.2, .16, .2]), parca(ELMAS, ['#f3a6b4', '#ffffff', '#e06a86'][i % 3], [Math.cos(a + 1) * q * 1.2, 1.12 + (i % 3) * .08, Math.sin(a + 1) * q * 1.2], [.13, .13, .13])); } return birlestir(l);
}
function tirnakMasasi() {                          // duvardan duvara uzun beyaz masa, köşede oturma pufu ve bitki
  const l = [kut('#fffafa', [11.95, .78, -10.6], [6.1, .1, .84], .02), kut('#d9b25a', [11.95, .72, -10.6], [6.12, .04, .86], 0), kut('#f3c5d2', [11.95, .38, -10.6], [5.9, .66, .5], .02)]; for (let i = 0; i < 12; i++) l.push(kut('#e79ab4', [9.25 + i * .49, .38, -10.34], [.06, .62, .04], 0));
  l.push(parca(SILLER[1], '#fff6f3', [14.5, .25, -5.7], [.3, .5, .3])); yaprak(l, 14.5, .5, -5.7, 9, .75, ['#3f7f4a', '#6fb060', '#569a56']);
  return birlestir(l);
}
function tirnakYeri(i) {                           // bir kişilik yer: sandalye, minder, lamba, ojeler
  const r = ['#e0507a', '#7d3563', '#2f9f9a', '#d98a3a'][i % 4], l = [sil('#d9b25a', [0, .03, -11.45], .28, .05), sil('#d9b25a', [0, .22, -11.45], .05, .36), kut(r, [0, .42, -11.45], [.6, .13, .58], .05), kut(r, [0, .8, -11.76], [.58, .62, .1], .05), kut('#ffffff', [0, .86, -10.72], [.42, .06, .24], .02), sil('#aeb6bf', [.46, .86, -10.5], .1, .04), sil('#aeb6bf', [.46, 1.06, -10.5], .02, .42), kut('#fffaf0', [.33, 1.27, -10.56], [.34, .06, .12], .02)];
  ['#d23a30', '#f3a6b4', '#8e5bc0', '#4b91c9'].forEach((c, k) => l.push(sil(c, [-.55 + k * .11, .88, -10.4], .04, .1), sil('#26262b', [-.55 + k * .11, .97, -10.4], .02, .08))); return birlestir(l);
}
function ojeRafi(l, z) {                           // gökkuşağı gibi dizilmiş oje duvarı
  const R = ['#c4303c', '#e0507a', '#f3a6b4', '#f2a51c', '#ffd34d', '#8fd19a', '#2f9f9a', '#4b91c9', '#5b4bb0', '#8e5bc0', '#a5548f', '#6b3a22']; l.push(kut('#d9b25a', [11.1, 1.7, z + .05], [6.5, 1.36, .06], .02), kut('#ffffff', [11.1, 1.7, z + .08], [6.36, 1.24, .04], 0));
  for (const y of [1.18, 1.52, 1.86, 2.18]) { l.push(kut('#f3c5d2', [11.1, y, z + .18], [6.2, .04, .2], 0)); for (let i = 0; i < 24; i++) l.push(kut(R[i / 2 | 0], [8.2 + i * .252, y + .1, z + .18], [.12, .16, .1], 0), kut('#26262b', [8.2 + i * .252, y + .21, z + .18], [.05, .08, .05], 0)); }
  l.push(kut('#fff6f3', [11.1, .5, z + .02], [7.8, .96, .05], 0), kut('#d9b25a', [11.1, .96, z + .03], [7.8, .06, .07], 0));
}
function hamamDuvar(l, z) {                        // turkuaz çini kuşak, kemerli nişler, bakır taslar
  l.push(kut('#eef3f1', [-10.7, .6, z + .03], [7, 1.2, .06], 0), kut('#1f8f96', [-10.7, 1.28, z + .04], [7, .2, .08], 0), kut('#1f8f96', [-14.17, 1.28, -9.5], [.08, .2, 9], 0), kut('#eef3f1', [-14.18, .6, -9.5], [.06, 1.2, 9], 0)); for (let i = 0; i < 17; i++) l.push(parca(ELMAS, '#ffd97a', [-14 + i * .41, 1.28, z + .09], [.08, .08, .03]));
  for (const x of [-12.9, -10.7, -8.5]) { l.push(kut('#1f8f96', [x, 1.85, z + .04], [1, .8, .08], 0), parca(SILLER[1], '#1f8f96', [x, 2.2, z + .04], [.5, .08, .4], [Math.PI / 2, 0, 0]), kut('#fff3d0', [x, 1.8, z + .07], [.74, .66, .06], 0), sil('#d98a4a', [x, 1.62, z + .18], .16, .1), parca(SILLER[0], '#d98a4a', [x + .22, 1.72, z + .16], [.07, .24, .07])); }
}
function hamamYap() {                              // sekiz köşe göbek taşı, üç kurna, sekide havlular
  const M = '#f4f6f4', Y = '#d9a13a', G8 = new THREE.CylinderGeometry(1, 1, 1, 8), l = [parca(G8, '#1f8f96', [-10.7, .09, -9.6], [2.15, .18, 2.15], [0, Math.PI / 8, 0]), parca(G8, '#dfe8e5', [-10.7, .34, -9.6], [1.95, .36, 1.95], [0, Math.PI / 8, 0]), parca(G8, M, [-10.7, .56, -9.6], [2.08, .1, 2.08], [0, Math.PI / 8, 0])];
  for (const x of [-12.9, -10.7, -8.5]) l.push(kut(M, [x, .35, -13.62], [.9, .7, .66], .05), parca(SILLER[1], '#8fcfd6', [x, .705, -13.58], [.3, .02, .24]), sil(Y, [x, 1, -13.88], .05, .2, [Math.PI / 2, 0, 0]), sil(Y, [x, .94, -13.78], .035, .12), top_('#c4303c', [x - .1, 1.08, -13.86], .05));
  l.push(kut(M, [-13.85, .22, -6.6], [.62, .44, 1.9], .04), kut('#c4303c', [-13.85, .52, -7.1], [.44, .16, .4], .03), kut('#ffffff', [-13.85, .66, -7.1], [.42, .12, .38], .03), kut('#2f6f9f', [-13.85, .52, -6.5], [.44, .16, .4], .03), sil(Y, [-13.85, .5, -5.95], .17, .12)); for (const y of [-.08, .08]) l.push(kut('#8a5a34', [-13.3, .05, -6.3 + y], [.3, .08, .1], 0));
  return birlestir(l);
}
function keseYeri() { return birlestir([kut('#c4303c', [0, .625, 0], [.86, .03, 1.9], 0), kut('#ffffff', [0, .63, .8], [.87, .03, .1], 0), kut('#ffffff', [0, .63, -.8], [.87, .03, .1], 0), sil('#d9a13a', [.02, .68, 1.12], .13, .1)]); }
