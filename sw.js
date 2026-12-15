const CACHE = 'snaptopc-r78-v2';
const ROOT = new URL('./', self.location.href);
const SHELL = new URL('index.html', ROOT).href;
const CORE = [SHELL, new URL('manifest.webmanifest', ROOT).href, new URL('icon.svg', ROOT).href];
const LIBS = ['https://cdn.tailwindcss.com','https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js','https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'];
self.addEventListener('install', event => event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(CORE.map(url=>new Request(url,{cache:'reload'})));
 for(const url of LIBS){const response=await fetch(url,{mode:'no-cors',cache:'reload'});if(!response.ok&&response.type!=='opaque')throw new Error('Dependency unavailable');await cache.put(url,response);}
 await self.skipWaiting();
})()));
self.addEventListener('activate', event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('snaptopc-r78-')&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const req=event.request; if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(req.mode==='navigate' && url.origin===ROOT.origin && (url.pathname===ROOT.pathname||url.pathname===new URL(SHELL).pathname)){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   const controller=new AbortController();
   const timer=setTimeout(()=>controller.abort(),4000);
   try {
    const response=await fetch(req,{cache:'no-store',signal:controller.signal});
    if(!response.ok)throw new Error('Navigation unavailable');
    await cache.put(SHELL,response.clone());
    return response;
   } catch(error) {const cached=await cache.match(SHELL);if(cached)return cached;throw error;}
   finally {clearTimeout(timer);}
  })());return;
 }
 if(CORE.includes(url.href)||LIBS.includes(url.href))event.respondWith(caches.open(CACHE).then(cache=>cache.match(url.href)).then(response=>response||fetch(req)));
});
