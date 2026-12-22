const prefix='dojo-math-'+self.registration.scope+'-';
const cacheName=prefix+'20261222-1';
const index=new URL('index.html',self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const response=await fetch(index,{cache:'reload'});
  if(!response.ok)throw Error('No se pudo descargar el dojo');
  const html=await response.clone().text();
  const files=new Set(['assets/fonts/PlaywriteES.ttf','assets/branding/web-app-manifest-192x192.png','assets/branding/web-app-manifest-512x512.png']);
  for(const [,path] of html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|webmanifest|png|svg|ico))"/g)){
    if(!path.includes('firebase-config')&&new URL(path,index).href.startsWith(self.registration.scope))files.add(path);
  }
  const cache=await caches.open(cacheName);
  await cache.addAll([...files].map(path=>new Request(new URL(path,index),{cache:'reload'})));
  await cache.put(index,response);
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
  url.search='';url.hash='';
  const key=url.href===self.registration.scope?index:url.href;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const saved=await cache.match(key);
    if(!saved)return fetch(request);
    try{
      const response=await fetch(request);
      if(response.ok)return response;
    }catch{}
    return saved;
  })());
});
