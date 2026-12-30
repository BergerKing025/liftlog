const C='liftlog-v3';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','app.js','manifest.webmanifest','icon-180.png'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const put=(req,r)=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp));}return r};
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  // Sprites, fonts and images: their URLs change when they do (sprites carry ?v=),
  // so the cached copy is always right: serve it at once, fetch only on a miss.
  if(/\/(kaiju|fonts)\//.test(u.pathname)||/\.(png|woff2?|ttf)$/.test(u.pathname)){
    e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>put(e.request,r))));
    return;
  }
  // The app itself: network first so updates arrive, but don't wait more than
  // 3 s on a bad connection (the gym) before using the cached copy.
  e.respondWith(new Promise(res=>{
    let done=false;const fall=()=>caches.match(e.request).then(m=>m||caches.match('index.html'));
    const t=setTimeout(()=>fall().then(m=>{if(m&&!done){done=true;res(m)}}),3000);
    fetch(e.request.url,{cache:'no-cache'}).then(r=>{put(e.request,r);if(!done){done=true;clearTimeout(t);res(r)}})
      .catch(()=>{if(!done){fall().then(m=>{done=true;clearTimeout(t);res(m||Response.error())})}});
  }));
});
