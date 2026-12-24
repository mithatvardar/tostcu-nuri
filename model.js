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
function aynaYap() {                               // duvardaki ışıklı ayna, önünde raf
  const l = [kut('#d9b25a', [0, 1.75, 0], [1.5, 1.42, .07], .03), kut('#d3ecf3', [0, 1.75, .04], [1.3, 1.22, .03], .01), kut('#f2fafc', [-.25, 1.85, .058], [.12, .95, .01], .003, [0, 0, -.45]), kut('#f2fafc', [-.02, 1.8, .058], [.05, .95, .01], .003, [0, 0, -.45]), kut('#f7f3ea', [0, .84, .28], [1.8, .08, .5], .02), kut('#fbf3f0', [0, .44, .24], [1.66, .74, .4], .04), kut('#efc3d2', [-.4, .5, .45], [.72, .24, .03], .01), kut('#efc3d2', [.4, .5, .45], [.72, .24, .03], .01)];
  ['#4b91c9', '#f2a51c', '#6fae4a', '#e0503e'].forEach((r, i) => l.push(sil(r, [-.72 + i * .15, .98, .2], .05, .2 + i % 2 * .06), sil('#ffffff', [-.72 + i * .15, 1.12 + i % 2 * .03, .2], .025, .06))); l.push(kut('#26262b', [.55, .93, .26], [.34, .1, .1], .03, [0, .4, 0]), kut('#26262b', [.45, .93, .36], [.07, .07, .18], .02));
  const g = new THREE.Group(), a = []; for (const x of [-.7, .7]) for (let i = 0; i < 5; i++) a.push(top_('#ffffff', [x, 1.2 + i * .275, .07], .05)); g.add(birlestir(l)); g.add(new THREE.Mesh(THREE.mergeGeometries(a), new THREE.MeshBasicMaterial({ color: '#fff0b8' }))); return g;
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
const ESYA = { tost: { geo: tostGeo, h: .2 }, sucuk: { geo: sucukGeo, h: .23 }, ayran: { geo: ayranGeo, h: .3 }, balik: { geo: balikGeo, h: .22 }, limon: { geo: limonGeo, h: .3 }, kahve: { geo: kahveGeo, h: .34 }, kek: { geo: kekGeo, h: .24 }, cay: { geo: cayGeo, h: .27 }, turk: { geo: turkGeo, h: .2 }, kurabiye: { geo: kurabiyeGeo, h: .14 } };
const paraGeo = birlestir([kut('#4f9d57', [0, .03, 0], [.38, .055, .2], .015), kut('#e8f3df', [0, .034, 0], [.09, .058, .205], .01)]).geometry;
const kirliGeo = birlestir([sil('#f3ece0', [0, .02, 0], .2, .035), kut('#c98a3c', [.05, .05, .02], [.1, .05, .07], .02), kut('#8a4a1a', [-.07, .05, -.04], [.06, .04, .05], .015), top_('#d8402f', [0, .045, .1], [.05, .015, .04])]).geometry;
const copGeo = birlestir([top_('#fffdf6', [0, .07, 0], [.15, .08, .13]), kut('#f4f1ea', [.17, .03, .1], [.24, .03, .2], .01, [0, .5, .1]), sil('#d8402f', [-.19, .08, .06], .075, .2, [1.5, 0, .7]), top_('#9a7434', [.02, .015, -.12], [.2, .012, .12])]).geometry;
const lekeGeo = birlestir([top_('#b98a4a', [0, .012, 0], [.36, .012, .26]), top_('#b98a4a', [.36, .012, .16], [.15, .01, .12]), top_('#b98a4a', [-.3, .012, -.18], [.12, .01, .1]), top_('#d9b47a', [-.06, .02, -.03], [.2, .01, .13])], false).geometry;
const sacCopGeo = birlestir(Array.from({ length: 16 }, (_, i) => top_(['#4b2a17', '#20140f', '#8a5a30'][i % 3], [Math.cos(i * 2.4) * .06 * (i % 6), .025, Math.sin(i * 2.4) * .05 * (i % 6)], [.12, .02, .025], [0, i * 1.3, 0])), false).geometry;
function esya(geo) { return new THREE.Mesh(geo, MAT); }

/* ---------- MOBİLYA ---------- */
function masaYap(tur) {                            // 0 salon, 1 bahçe, 2 iskele, 3 okey, 4 kafe
  if (tur === 3) return okeyMasasi(); if (tur === 5) return bufeMasasi(); if (tur === 6) return makaraMasa(); if (tur === 8) return berjerMasa(); const bahce = tur === 1 || tur === 7 || tur === 9, [ust, ayak, otur, sirt] = [['#b57743', '#a4683a', '#c8423a', '#8a5430'], ['#d23a30', '#f4f1ea', '#f4f1ea', '#f4f1ea'], ['#f7f3e8', '#e9e2d0', '#2f9fb0', '#f7f3e8'], 0, ['#e9dcc3', '#3a2d25', '#b8653a', '#3a2d25'], 0, 0, ['#fffaf0', '#c0925a', '#2f9fb0', '#e2bd88'], 0, ['#c99a6a', '#26262b', '#33363c', '#c99a6a']][tur], l = [sil(ust, [0, .74, 0], .56, .07), sil(ayak, [0, .37, 0], .06, .7), sil(ayak, [0, .03, 0], .3, .05)];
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
function balikciKayigi() {
  const X0 = -5.6, X1 = 7.1, C = -4.35, en = x => { const q = (x - 3.4) / (X1 - 3.4), r = (X0 + 1.6 - x) / 1.6; return 1.33 * (q > 0 ? Math.sqrt(Math.max(0, 1 - q * q)) : r > 0 ? 1 - .22 * r * r : 1); }, kalk = x => x > 3.4 ? ((x - 3.4) / (X1 - 3.4)) ** 2 * .42 : 0;
  const govde = (r, y0, y1, k0, k1) => { const g = new THREE.BoxGeometry(X1 - X0, 1, 1, 20, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (X0 + X1) / 2, u = p.getY(i) > 0; p.setXYZ(i, x, u ? y1 : y0, C + p.getZ(i) * 2 * en(x) * (u ? k1 : k0)); } const d = g.toNonIndexed(); d.computeVertexNormals(); return parca(d, r, [0, 0, 0]); };
  const l = [govde('#c4382c', -.95, -.5, .7, .88), govde('#2b8fa3', -.5, -.03, .88, .98), govde('#c9965c', -.1, -.005, .97, .97)];
  for (let i = -5; i < 7; i++) l.push(kut('#a87642', [i, .002, C], [.03, .012, en(i) * 1.9], 0));
  const N_ = 20; for (const y of [-1, 1]) for (let i = 0; i < N_; i++) { const a = X0 + (X1 - X0) * (1 - (1 - i / N_) ** 1.6), b = X0 + (X1 - X0) * (1 - (1 - (i + 1) / N_) ** 1.6), za = y * en(a), zb = y * en(b), u = Math.hypot(b - a, zb - za) + .04, o = -Math.atan2(zb - za, b - a), h = (kalk(a) + kalk(b)) / 2, x = (a + b) / 2, z = C + (za + zb) / 2; l.push(kut('#fffaf0', [x, .14 + h / 2, z], [u, .3 + h, .09], 0, [0, o, 0]), kut('#c4382c', [x, .31 + h, z], [u, .07, .17], 0, [0, o, 0])); }
  l.push(kut('#fffaf0', [X0, .14, C], [.09, .3, 2.06], 0), kut('#c4382c', [X0, .31, C], [.17, .07, 2.12], 0), kut('#8a5430', [X1 + .02, .45, C], [.16, 1.1, .16], .03, [0, 0, -.2]));
  // tente direkleri, gönder, bayrak
  for (const x of [-3.8, 3.8]) for (const [z, h] of [[-5.25, 2.45], [-4.2, 2.8]]) l.push(sil('#fffaf0', [x, h / 2, z], .05, h)); l.push(sil('#8a5430', [0, 2.8, -5.35], .07, 5.6), kut('#c4382c', [.45, 5.1, -5.35], [.8, .42, .03], 0));
  // buzda balık kasaları, yedek ağ, can simidi
  for (const [x, z] of [[-4.75, -3.75], [4.35, -4.6]]) { l.push(kut('#b98a4a', [x, .2, z], [.9, .38, .62], .02), kut('#e9f6fa', [x, .39, z], [.8, .05, .52], 0)); for (let i = 0; i < 3; i++) l.push(parca(TOPLAR[0], i % 2 ? '#7299ad' : '#9fc0cf', [x - .26 + i * .26, .45, z], [.1, .06, .24], [0, .25, 0])); }
  l.push(parca(TOPLAR[1], '#2f7f86', [5.3, .16, -4.3], [.5, .22, .4])); for (const [x, z] of [[5, -4.1], [5.5, -4.5], [5.4, -4]]) l.push(parca(TOPLAR[0], '#f08a2e', [x, .36, z], [.1, .1, .1])); return birlestir(l);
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
function okeyMasasi() {                            // dört dayılık okey masası
  const l = [kut('#7a4a2a', [0, .72, 0], [1.14, .09, 1.14], .03), kut('#2e7d53', [0, .765, 0], [1, .02, 1], .01)]; for (const a of [-.46, .46]) for (const b of [-.46, .46]) l.push(sil('#5f3820', [a, .35, b], .045, .7));
  const R_ = ['#d23a30', '#2f6fb0', '#26262b', '#e0a92e'];
  for (let i = 0; i < 4; i++) {
    const c = [1, 0, -1, 0][i], s = [0, 1, 0, -1][i], q = (x, z) => [x * c - z * s, x * s + z * c], y = i % 2, b = (w, h, d) => y ? [d, h, w] : [w, h, d], at = (x, h, z) => { const [a, e] = q(x, z); return [a, h, e]; };
    l.push(kut('#a5663c', at(.36, .81, 0), b(.09, .07, .56), .02)); for (let k = 0; k < 6; k++) l.push(kut('#fff8e6', at(.345, .87, -.22 + k * .088), b(.03, .09, .07), .008), kut(R_[(k + i) % 4], at(.328, .875, -.22 + k * .088), b(.006, .035, .03), .002));
    l.push(kut('#b98a4a', at(1, .43, 0), b(.5, .08, .5), .03), kut('#8a5a30', at(1.25, .74, 0), b(.06, .56, .48), .03)); for (const a of [-.19, .19]) for (const e of [-.19, .19]) l.push(sil('#6d4025', at(1 + a, .2, e), .028, .4));
  }
  for (const [x, z] of [[-.06, -.05], [.05, -.02], [-.02, .08]]) l.push(kut('#fff8e6', [x, .795, z], [.08, .04, .1], .01, [0, x * 9, 0])); return birlestir(l);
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
// Sahildeki ahşap iskele: boyun x 7.2-12.5, uçta geniş platform x 12.5-19
function iskeleYap() {
  const l = [], T1 = ['#b98a58', '#ad7d4c', '#c2955f', '#a87848'], g = new THREE.Group(), amp = [];
  for (let x = 7.2, i = 0; x < 18.95; x += .347, i++) { const uc = x > 12.4, z0 = uc ? -3.8 : -1.4, z1 = uc ? 5.6 : 2.6; l.push(kut(T1[i * 7 % 4], [x + .17, -.045 + (i % 3) * .004, (z0 + z1) / 2 + (i % 2) * .03], [.32, .11, z1 - z0 + .16], .015)); }
  for (const [z, x0, x1] of [[-1.3, 7.2, 12.6], [2.5, 7.2, 12.6], [-3.7, 12.5, 19], [.9, 12.5, 19], [5.5, 12.5, 19]]) l.push(kut('#7a5233', [(x0 + x1) / 2, -.2, z], [x1 - x0, .2, .2], .03));
  const kazik = (x, z, h = .95) => l.push(sil('#6f4a2d', [x, (h - 1.5) / 2, z], .13, h + 1.5), sil('#8d6240', [x, h + .02, z], .145, .06), sil('#f3ead6', [x, h - .22, z], .142, .1));
  const ip = (a, b) => { for (const y of [.72, .4]) for (let i = 0; i < 4; i++) { const f = q => [a[0] + (b[0] - a[0]) * q, y - Math.sin(q * Math.PI) * .13, a[1] + (b[1] - a[1]) * q], p = f(i / 4), r = f((i + 1) / 4), dx = r[0] - p[0], dy = r[1] - p[1], dz = r[2] - p[2], u = Math.hypot(dx, dy, dz), yat = Math.hypot(dx, dz); l.push(parca(SIL, '#e6d3a3', [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2, (p[2] + r[2]) / 2], [.03, u + .02, .03], Math.abs(dx) > Math.abs(dz) ? [0, 0, -Math.PI / 2 * Math.sign(dx) + Math.atan2(dy, yat) * Math.sign(dx)] : [Math.PI / 2 * Math.sign(dz) - Math.atan2(dy, yat) * Math.sign(dz), 0, 0])); } };
  const sira = n => { n.forEach(([x, z, h]) => kazik(x, z, h)); for (let i = 1; i < n.length; i++) ip(n[i - 1], n[i]); };
  sira([[7.5, -1.4], [10, -1.4], [12.5, -1.4], [12.5, -3.8, 2.7], [14.7, -3.8], [16.9, -3.8], [19, -3.8, 2.7], [19, -1.5], [19, .9, 2.7], [19, 3.3], [19, 5.6, 2.7], [16.9, 5.6], [14.7, 5.6], [12.5, 5.6, 2.7], [12.5, 2.6], [10, 2.6], [7.5, 2.6]]);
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
function kayikYap() {
  return birlestir([top_('#d23a30', [0, .12, 0], [1.25, .34, .55]), kut('#fffaf0', [0, .3, 0], [1.9, .07, .84], .03), kut('#a5703f', [0, .33, 0], [1.6, .05, .62], .02), kut('#c99a5b', [-.35, .4, 0], [.22, .06, .74], .02), kut('#c99a5b', [.4, .4, 0], [.22, .06, .74], .02), sil('#d9b27a', [.05, .47, .2], .025, 1.7, [0, .2, 1.45]), sil('#d9b27a', [.05, .47, -.2], .025, 1.7, [0, -.2, 1.45])]);
}
function tezgahYap(tur, cip) {                       // cip: yalnız üstündeki makine, dolapsız
  const kafe = tur === 'kahve' || tur === 'kek', l = [kut(kafe ? '#2f4a48' : '#8a5230', [0, .45, 0], [2.4, .9, .95], .05), kut(kafe ? '#f6f2ea' : '#e9d3a8', [0, .93, 0], [kafe ? 2.6 : 2.52, .09, 1.05], .03)];
  for (let i = -2; i <= 2; i++) l.push(kut(kafe ? '#3f625e' : '#a5663c', [i * .46, .45, .47], [.38, .66, .05], .02));
  if (tur === 'tost' || tur === 'balik') l.push(kut('#3a3d44', [-.6, 1.06, 0], [.95, .2, .7], .05), kut('#ff7a2e', [-.6, 1.165, 0], [.84, .03, .58], .01), kut('#b9bfc7', [-.6, 1.4, -.27], [.95, .56, .12], .05, [-.3, 0, 0]), sil('#2a2c31', [-.6, 1.62, -.12], .035, .6, [0, 0, Math.PI / 2]), kut('#d23a30', [-.25, 1.06, .36], [.07, .07, .03], .02));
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
  else if (tur === 'sucuk') { x.fillStyle = '#d8953a'; x.beginPath(); x.ellipse(0, 8, 24, 11, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#6fae4a'; x.fillRect(-20, 0, 40, 6); x.fillStyle = '#c0392b'; for (const a of [-13, 0, 13]) { x.beginPath(); x.arc(a, -4, 8.5, 0, 7); x.fill(); x.stroke(); } }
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
  else if (tur === 'masaj') { x.fillStyle = '#6b7680'; for (const [y, w] of [[14, 20], [2, 15], [-9, 10]]) { x.beginPath(); x.ellipse(0, y, w, 7, 0, 0, 7); x.fill(); x.stroke(); } x.fillStyle = '#f3a6b4'; x.beginPath(); x.arc(0, -19, 5, 0, 7); x.fill(); }
  else if (tur === 'gelin') { x.fillStyle = '#ffd34d'; x.beginPath(); x.moveTo(-20, 14); x.lineTo(-22, -12); x.lineTo(-9, 0); x.lineTo(0, -19); x.lineTo(9, 0); x.lineTo(22, -12); x.lineTo(20, 14); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#e06a86'; x.beginPath(); x.arc(0, 6, 4, 0, 7); x.fill(); }
  else if (tur === 'kurabiye') { x.fillStyle = '#d99a4e'; x.beginPath(); x.arc(0, 0, 19, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#5a3018'; for (const [a, b] of [[-8, -7], [6, -9], [9, 5], [-4, 8], [0, -1]]) { x.beginPath(); x.arc(a, b, 3, 0, 7); x.fill(); } }
  else if (tur === 'limon') { x.fillStyle = '#ffe36b'; x.beginPath(); x.moveTo(-14, -16); x.lineTo(14, -16); x.lineTo(10, 20); x.lineTo(-10, 20); x.closePath(); x.fill(); x.stroke(); x.strokeStyle = '#d23a30'; x.beginPath(); x.moveTo(2, -10); x.lineTo(8, -25); x.stroke(); }
  else { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-14, -20); x.lineTo(14, -20); x.lineTo(10, 20); x.lineTo(-10, 20); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#4b91c9'; x.fillRect(-12, -6, 24, 12); }
  x.restore();
}
