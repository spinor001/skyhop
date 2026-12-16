const version='skyhop-3.1'
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','index.html','style.css','game.js','rules.js','merge.js','three.module.min.js','app.webmanifest','icon.png','small.png']))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('skyhop-')&&k!==version).map(k=>caches.delete(k))))))
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))))
