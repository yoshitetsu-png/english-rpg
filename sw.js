// オフライン対応。常に最新を優先し、つながらないときだけ保存分を使う
const CACHE = 'eigo-rpg-v5';
const FILES = ['./', 'index.html', 'manifest.json', 'style.css',
  'main.js', 'state.js', 'progression.js', 'quiz.js', 'effects.js', 'events.js',
  'words.json', 'stages.json', 'titles.json', 'hero1.jpg', 'hero2.jpg', 'hero3.jpg', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  // 1つ失敗しても全体が止まらないように、1ファイルずつ保存する
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request)));
});
