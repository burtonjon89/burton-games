// Keeps Snap Pals playable offline: fresh copy when online, saved copy when not.
const C='snap-pals-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(['./','index.html','../theme.js','../help.js','../birthday.js','../xmas.js','../music.js','../stats.js','../rooms.js','../vendor/supabase.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(u=>c.add(u).catch(()=>{})))));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k.startsWith('snap-pals')).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);if(u.hostname.endsWith('.supabase.co'))return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));});
