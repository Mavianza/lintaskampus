// Demo web tetap terbuka tanpa sinyal setelah kunjungan pertama. Jaringan selalu didahulukan.
const CACHE='lintaskampus';
const page=new URL('./',self.location).pathname;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.add('./'))));
self.addEventListener('fetch',e=>{
  const path=new URL(e.request.url).pathname;
  if(e.request.mode!=='navigate'||(path!==page&&path!==page+'index.html'))return;
  e.respondWith(fetch(e.request).then(response=>{
    if(response.ok){
      const copy=response.clone();
      e.waitUntil(caches.open(CACHE).then(c=>c.put('./',copy)));
    }
    return response;
  }).catch(()=>caches.match('./')));
});
