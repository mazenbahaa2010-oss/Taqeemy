/* تقييمي — service worker v21: كاش للتطبيق + خط Cairo أوفلاين + إشعارات Push */
var VER='taqeemy-v21',FONTS='taqeemy-fonts-v1';
var SHELL=['./','index.html','manifest.webmanifest','favicon.png','apple-touch-icon.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(VER).then(function(c){return Promise.all(SHELL.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==VER&&k!==FONTS}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
 var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);
 // خط Cairo: من الكاش أولاً ثم الشبكة (يتخزن أول مرة يتحمل فيها)
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
  e.respondWith(caches.open(FONTS).then(function(c){return c.match(r).then(function(h){var f=fetch(r).then(function(n){if(n&&(n.ok||n.type==='opaque'))c.put(r,n.clone());return n}).catch(function(){return h});return h||f})}));return}
 if(u.origin!==location.origin)return; // Supabase وغيره: مباشرة من الشبكة
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(function(n){var cp=n.clone();caches.open(VER).then(function(c){c.put('index.html',cp)});return n}).catch(function(){return caches.match('index.html').then(function(h){return h||caches.match('./')})}));return}
 e.respondWith(caches.match(r).then(function(h){return h||fetch(r).then(function(n){if(n&&n.ok){var cp=n.clone();caches.open(VER).then(function(c){c.put(r,cp)})}return n})}));
});
self.addEventListener('push',function(e){
 var d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data?e.data.text():''}}
 var t=d.title||'المدرسة الإلكترونية';
 e.waitUntil(self.registration.showNotification(t,{body:d.body||d.text||'',dir:'rtl',lang:'ar',tag:d.tag||'school-note',icon:'icons/icon-192.png',badge:'icons/icon-192.png',data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',function(e){
 e.notification.close();var url=(e.notification.data&&e.notification.data.url)||'./';
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){for(var i=0;i<l.length;i++){if('focus' in l[i])return l[i].focus()}return self.clients.openWindow(url)}));
});
