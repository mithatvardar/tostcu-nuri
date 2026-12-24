// Oyunu telefona kaydeder: internet yokken de açılır. SURUM'u tek-dosya.py doldurur.
const SURUM = 'nuri-5967c3b19b', DOSYALAR = ["./", "lib/three.js", "manifest.webmanifest", "model.js?v=26", "oyun.js?v=26", "ses/coins.mp3", "ses/ding.mp3", "ses/fanfare.mp3", "ses/kasa.mp3", "ses/muzik.mp3", "ses/pop.mp3", "ses/sizzle.mp3", "ses/slide.mp3", "ses/thud.mp3", "ses/whoosh.mp3", "simge-180.png", "simge-192.png", "simge-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(a => a.startsWith('nuri-') && a !== SURUM).map(a => caches.delete(a)))).then(() => self.clients.claim())));
// Safari sesleri parça parça ister; kayıtlı dosyadan istenen parçayı (206) keseriz
async function parca(yanit, aralik) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(aralik || ''); if (!m || (!m[1] && !m[2])) return yanit;
  const v = await yanit.arrayBuffer(), n = v.byteLength;
  const bas = m[1] ? +m[1] : Math.max(0, n - m[2]), son = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (bas > son) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
  return new Response(v.slice(bas, son + 1), { status: 206, headers: { 'Content-Type': yanit.headers.get('Content-Type') || 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${bas}-${son}/${n}`, 'Content-Length': String(son - bas + 1) } });
}
// /2/ ayrı deneme sayfası, ona karışmaz
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || new URL(q.url).origin !== location.origin || new URL(q.url).pathname.includes('/2/')) return;
  if (q.mode === 'navigate') {   // önce internet (yeni sürüm hemen gelsin), 3 sn'de gelmezse kayıtlısı
    e.respondWith((async () => {
      const kayitli = await (await caches.open(SURUM)).match('./'), net = fetch(q, { cache: 'no-cache' }).then(r => r.ok || !kayitli ? r : kayitli);
      if (!kayitli) return net;
      return Promise.race([net.catch(() => kayitli), new Promise(r => setTimeout(r, 3000, kayitli))]);
    })()); return;
  }
  e.respondWith((async () => { const k = await (await caches.open(SURUM)).match(q.url); return k ? parca(k, q.headers.get('range')) : fetch(q); })());
});
