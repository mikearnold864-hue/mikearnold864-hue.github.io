// Newest version when online, saved copy when offline.
importScripts('/stickers/files.js');
const C='follow-the-steps-the-letters-and-revelation',F=[...STICKERS,'/lessons/buttons.js','./','outfit.woff2','three.min.js','people.js','world.js','app.js','script.json','people.json','animals.json','first.jpg','bg0.jpg','x_sand.jpg','n_sand.jpg','x_rock.jpg','n_rock.jpg','x_grass.jpg','n_grass.jpg','n_water.jpg','kid0.jpg','kid1.jpg','kid2.jpg','kid3.jpg','manifest.webmanifest','icon-192.png','icon-180.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(C),stop=new AbortController(),t=setTimeout(()=>stop.abort(),20000);
    try{const r=await fetch(e.request.url,{cache:'no-cache',signal:stop.signal});if(r.ok)c.put(e.request.url,r.clone());return r}
    catch(x){return await c.match(e.request.url)||(e.request.mode=='navigate'&&await c.match('./'))||Response.error()}finally{clearTimeout(t)}})())});
