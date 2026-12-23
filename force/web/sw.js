const version='force42-v2'
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','./index.html','./hero.png','./sea.png','./fort.png','./targets.png','./base.png','./planes.png','./icon.png','./manifest.webmanifest','./BarlowCondensed-BlackItalic.ttf','./BarlowCondensed-Bold.ttf','./game.js','./game.css'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('force42-')&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(version).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))}
