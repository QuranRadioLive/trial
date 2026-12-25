/* نسخة تجريبية — service worker منفصل بنطاق /trial/ */
const C='qrtrial-v2';
const A=['./','index.html','adhkar.js','adhan.js','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.indexOf('qrtrial-')===0&&x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
 var o={body:d.body||'',icon:'https://quranradiolive.github.io/icon-192.png',badge:'https://quranradiolive.github.io/icon-192.png',tag:d.tag||('n-'+Date.now()),lang:'ar',dir:'rtl',silent:false,data:{url:d.url||'./'}};
 if(d.vibrate)o.vibrate=d.vibrate;if(o.tag)o.renotify=true;
 e.waitUntil((async()=>{try{const old=await self.registration.getNotifications();for(const n of old){if(n.tag&&n.tag.indexOf('adhkar-')===0)n.close()}}catch(x){}
 await self.registration.showNotification(d.title||'أذكار اليوم',o)})())});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||'./';e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('/trial/')))});
