// Pickle Away: shows alerts. Nothing is saved here, so the page is always the newest one. © 2026 TrixOn Media. All rights reserved.
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('push',e=>{let m={};try{m=e.data.json()}catch(x){}e.waitUntil(registration.showNotification(m.title||'Pickle Away',{body:m.body||'',icon:'icon-192.png',tag:/^(chat|rr-)/.test(m.tab)?m.tab+'-'+m.code:undefined,renotify:/^(chat|rr-)/.test(m.tab)?true:undefined,data:{go:`#open-${m.code}-${m.tab}`}}))});
addEventListener('notificationclick',e=>{e.notification.close();const go=e.notification.data?.go||'';e.waitUntil((async()=>{const l=await clients.matchAll({type:'window',includeUncontrolled:true}),w=l.find(c=>c.url.startsWith(registration.scope));if(w){w.postMessage({go});return w.focus()}return clients.openWindow('./'+go)})())});
