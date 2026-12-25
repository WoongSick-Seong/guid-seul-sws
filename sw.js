const CACHE='seoul-guide-2026-12-25-v1';
const CORE=[
 './','./index.html','./css/style.css','./js/app.js','./js/map.js','./data/content.json','./data/transit.json','./manifest.webmanifest',
 './assets/icon-192.png','./assets/icon-512.png','./assets/hero.png',
 './assets/comic-subway.png','./assets/comic-bus.png','./assets/comic-walk.png','./assets/transit-reference.png',
 './assets/photo-cheonggye.jpg','./assets/photo-gwangjang.jpg','./assets/photo-gyeongbok.jpg','./assets/photo-gimbap.jpg','./assets/photo-bindae.jpg','./assets/photo-dak.jpg','./assets/photo-bibim.jpg','./assets/photo-japchae.jpg','./assets/photo-tteok.jpg'
];
self.addEventListener('install', event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('seoul-guide-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
 if(event.request.mode==='navigate'){
  event.respondWith(fetch(event.request).then(response=>response.ok?response:Promise.reject()).catch(()=>caches.match('./index.html')));
  return;
 }
 if(!CORE.some(path=>new URL(path,self.registration.scope).pathname===url.pathname))return;
 event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)));
});
