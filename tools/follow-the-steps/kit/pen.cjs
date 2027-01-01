// node shot.cjs out W H  "stop:cue:sec ..."   (cue w = asking view, v = focus child)
const { chromium } = require('/opt/node-tools/node_modules/playwright'), http = require('http'), fs = require('fs'), path = require('path');
let L0; const root = process.env.ROOT || '/home/claude/mikearnold864-hue.github.io', T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
(async () => {
  const [, , out, W, H, ...L] = process.argv; const sv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } if (/follow-the-steps-[a-z-]*test\/world\.js$/.test(f) && !process.env.FULL) { const need = new Set(L.map(q => +q.split(':')[0] - 1)); let c = fs.readFileSync(f, 'utf8'); c = c.replace('const ready = [], waits', (process.env.P==='follow-the-steps-test'?[0,1,2,3,4,5]:[0,1,2,3,4,5,6,7]).map(n => `BUILD[${n}] = function* () { S[${n}] = { sky: () => 0, wide: [0,1.8,-5,3,0,.2], shots: [[0,1.8,-5,3,0,.2]] }; };`).join('') + '\nconst ready = [], waits').replace('if (R) yield* warm(roots);', ''); r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end(c); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1 });
  await pg.route(/web3forms/, r => r.abort()); pg.on('pageerror', e => console.log('ERR', e.stack.slice(0, 500))); pg.on('console', m => { if (m.type() === 'error' && !/404|ERR_/.test(m.text())) console.log('CON', m.text().slice(0, 300)); });
  await pg.addInitScript('window.__ts=['+(process.env.TS||'1,1.9,2.6,3.4,4.3,5.3')+'];window.__kid=0;window.__st=['+process.env.ST+']'); await pg.goto(`http://localhost:${sv.address().port}/${process.env.P}/`); const t0 = Date.now();
  await pg.waitForFunction(() => window.World && World.need && World.ready, null, { timeout: 45000 });
  await pg.evaluate(() => new Promise(r => setTimeout(r, 500)));
  const by = {}; L.forEach(q => { const [s, c, t, x] = q.split(':'); (by[s] = by[s] || []).push([c, +(t || 1), x]); });
  for (const s of Object.keys(by)) await pg.evaluate(async i => { World.title(false); await World.need(i); }, +s - 1);
  await pg.waitForTimeout(1500); console.log('all ready', ((Date.now() - t0) / 1000).toFixed(0));

  for(const k of (process.env.KIDS||'0').split(',').map(Number)){ await pg.waitForFunction(k=>{World.kid(k);return World.want==null},k,{timeout:60000}); await pg.waitForTimeout(1500);
  const u=await pg.evaluate(()=>{const W=World,R=W.R,sc=W.scene,cw=240,ch=270;window.requestAnimationFrame=()=>0;W.title(false);R.setPixelRatio(1);R.setSize(cw,ch);let w=null;sc.traverse(o=>{if(o.A&&o.A.o.child&&o.A.o.name)w=w||o.A});
  const st=window.__st,TS=window.__ts,cv=document.createElement('canvas');cv.width=cw*st.length;cv.height=ch*TS.length;const x=cv.getContext('2d'),cam=new THREE.PerspectiveCamera(20,cw/ch,.05,200);
  st.forEach((i,a)=>{W.go(i,null,true);W.reset(i);for(let n=0;n<20;n++)W.step(.04);W.finish(i);W.guard([]);W.motion(i,1);let t=0;TS.forEach((T,b)=>{while(t<T){W.step(.04);t+=.04}const p=w.g.getWorldPosition(new THREE.Vector3()),S=w.H*w.s;cam.position.set(p.x+S*(a?-.5:.35),p.y+S*1.1,p.z+S*1.3);cam.lookAt(p.x,p.y+S*.68,p.z+S*.15);R.render(sc,cam);x.drawImage(R.domElement,a*cw,b*ch);});});return cv.toDataURL('image/jpeg',.88)});
  fs.writeFileSync('/tmp/w/'+out+'-'+k+'.jpg',Buffer.from(u.split(',')[1],'base64')); 0; await pg.evaluate(()=>{delete window.requestAnimationFrame}); }
  await b.close(); sv.close(); console.log('done', ((Date.now() - t0) / 1000).toFixed(0));
})().catch(e => { console.log('FAIL', e.message.slice(0, 400)); process.exit(1); });
