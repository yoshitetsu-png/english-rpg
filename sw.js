// オフライン対応。ファイルを更新したらCACHEの番号を上げる
const CACHE = 'eigo-rpg-v4';
const FILES = ['./', 'index.html', 'manifest.json', 'style.css',
  'main.js', 'state.js', 'progression.js', 'quiz.js', 'effects.js', 'events.js',
  'words.json', 'stages.json', 'titles.json', 'hero1.jpg', 'hero2.jpg', 'hero3.jpg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))));
