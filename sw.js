// ゲームポータル（ゲーム一覧）: オフライン用の保存。扱うのは一覧そのもののファイルと、一覧に出す各ゲームのアイコンだけ。
// 各ゲーム（/kropki/・/dungeon-chain/ …）はそれぞれ自分の保存の仕組みを持つ（一覧を開いたときに、まとめて用意する）。
// ネットを先に見に行き、3秒たってもつながらなければ保存してある分ですぐ表示する。消すのは自分の古い保存（asobiba-…）だけ。
const C = 'asobiba-v51', EMO = 'asobiba-emo', WAIT = 3000, OWN = ['/', '/index.html', '/manifest.json', '/manifest.json?v=11', '/icon-192-v8.png', '/icon-512-v8.png', '/apple-touch-icon-v8.png', '/favicon-v8.png', '/icon-maskable-512-v8.png'], ICONS = ['/dungeon-chain/icon-192.png','/kropki/icon-192.png','/lapis/icon-192.png','/tower-battle/icon-192.png','/photon/icon-192-v4.png','/volta/icon-192.png','/the-town/icon-192.png'];
const ALL = OWN.concat(ICONS.map(u => u.split('?')[0]));
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(OWN).then(() => Promise.all(ICONS.map(u => c.add(u).catch(() => {}))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('asobiba-') && k !== C && k !== EMO).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
function netFirst(req, nav) {
  const mo = {ignoreSearch: true};   // the list asks for some icons with ?v=… ; the file is the same
  return new Promise(res => {
    let done = false; const fin = r => { if (!done && r) { done = true; res(r); } };
    const t = setTimeout(() => caches.match(req, mo).then(fin), WAIT);
    fetch(req, {cache: 'no-cache'}).then(r => { clearTimeout(t); if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(req, cp)); } fin(r); })
      .catch(() => { clearTimeout(t); caches.match(req, mo).then(m => fin(m || Response.error())); });
  });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // 絵文字の絵（/emo/）は中身が変わらないので、別の保存に一度だけ入れて、更新しても消さない
  if (e.request.method === 'GET' && u.origin === location.origin && u.pathname.startsWith('/emo/')) { e.respondWith(caches.open(EMO).then(c => c.match(e.request).then(m => m || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })))); return; }
  if (e.request.method !== 'GET' || u.origin !== location.origin || !ALL.includes(u.pathname)) return;
  e.respondWith(netFirst(e.request, e.request.mode === 'navigate'));
});
