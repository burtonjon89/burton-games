// Keeps the game picker and every game playable offline: fresh copy when online, saved copy when not.
const C='burton-games-v35';
const CORE=['./','index.html','theme.js','help.js','birthday.js','xmas.js','music.js','stats.js','saves.js','updates.js','stats/','stats/index.html','manifest.webmanifest','icon-192.png','icon-512.png',
 'tidy-house/','tidy-house/index.html','tidy-house/icon-192.png','car-jam/','car-jam/index.html','car-jam/icon-192.png','cooking-anita/','cooking-anita/index.html','cooking-anita/icon-192.png','daily-word/','daily-word/index.html','daily-word/words.js','daily-word/icon-192.png','cosmic-jellies/','cosmic-jellies/index.html','cosmic-jellies/icon-192.png','wriggle/','wriggle/index.html','wriggle/icon-192.png','mossling/','mossling/index.html','mossling/icon-192.png','gummy-drop/','gummy-drop/index.html','gummy-drop/icon-192.png','burrow-dash/','burrow-dash/index.html','burrow-dash/icon-192.png','beat-hop/','beat-hop/index.html','beat-hop/engine.js','beat-hop/icon-192.png','little-lookout/','little-lookout/index.html','little-lookout/art.js','little-lookout/maps.js','little-lookout/icon-192.png'
 ,'woodshop-words/','woodshop-words/index.html','woodshop-words/icon-192.png','picture-pieces/','picture-pieces/index.html','picture-pieces/art.js','picture-pieces/icon-192.png','robo-rush/','robo-rush/index.html','robo-rush/icon-192.png','colour-splash/','colour-splash/index.html','colour-splash/icon-192.png','rooms.js','vendor/supabase.js','snap-pals/','snap-pals/index.html','snap-pals/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k.startsWith('burton-games')).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  // The Baby Tracker is its own app with its own offline copy: leave its pages and its data traffic alone.
  const u=new URL(e.request.url);if(u.pathname.includes('/baby-tracker/')||u.hostname.endsWith('.supabase.co'))return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));});

// "Game Room updated" notifications (sent by the app-updates function after a deploy; turned on with the 🔔 chip).
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||'Game Room',{body:d.body||'',tag:d.tag||'update',renotify:true,
    icon:'icon-192.png',badge:'badge-96.png',data:{url:d.url||self.registration.scope}}));});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||self.registration.scope;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(c=>c.url.startsWith(self.registration.scope));
    return c?c.focus():self.clients.openWindow(url);}));});
