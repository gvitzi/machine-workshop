/* Machine Workshop offline shell. Update APP and CACHE for each release.
   Install a complete new game before replacing the previous cache. */
const APP='machine-workshop-v0.35.html';
const CACHE='machine-workshop-dev-pwa-v0.35';
const SCOPE=new URL(self.registration.scope);
const url=path=>new URL(path,SCOPE).href;
const ASSETS=[APP,'manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','audio/music.mp3','audio/cannon.mp3','audio/success.mp3','audio/metal.mp3','audio/switch.mp3','audio/fan.mp3','audio/motor.mp3'];
const APP_URL=url(APP);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(ASSETS.map(path=>new Request(url(path),{cache:'reload'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('machine-workshop-dev-pwa-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});
async function cachedGame(){return (await caches.open(CACHE)).match(APP_URL)}
async function launch(request){
 // The permanent root URL serves the game itself online, and launches
 // the last completely downloaded version directly when offline.
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4000);
 try{
  const response=await fetch(request,{signal:controller.signal,cache:'no-cache'});
  if(response.ok)return response;
 }catch{}finally{clearTimeout(timer)}
 return await cachedGame()||new Response('Machine Workshop has not been downloaded yet. Connect to the internet and reopen the game.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
self.addEventListener('fetch',event=>{
 const request=event.request,target=new URL(request.url);
 if(request.method!=='GET'||target.origin!==SCOPE.origin||!target.pathname.startsWith(SCOPE.pathname))return;
 const cacheURL=target.origin+target.pathname;
 if(request.mode==='navigate'&&(cacheURL===url('./')||cacheURL===url('index.html'))){
  event.respondWith(launch(request));return;
 }
 if(ASSETS.some(path=>cacheURL===url(path))){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(cacheURL)||await fetch(request)})());
 }
 // Old version-specific share links remain network-resolved, so their
 // original simulation version is preserved rather than silently substituted.
});

