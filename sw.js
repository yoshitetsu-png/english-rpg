// オフライン対応。ファイルを更新したらCACHEの番号を上げる
const CACHE = 'eigo-rpg-v1';
const FILES = ['./', 'index.html', 'manifest.json', 'css/style.css',
  'js/main.js', 'js/state.js', 'js/progression.js', 'js/quiz.js', 'js/effects.js', 'js/events.js',
  'data/words.json', 'data/titles.json', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))));
