const {chromium}=require('/opt/npm-tools/node_modules/playwright');const http=require('http'),fs=require('fs');const R='/home/claude/mikearnold864-hue.github.io';
(async()=>{const s=http.createServer((q,r)=>{let p=q.url.split('?')[0];if(p.endsWith('/'))p+='index.html';fs.readFile(R+p,(e,b)=>{r.writeHead(e?404:200,{'content-type':{js:'text/javascript',html:'text/html',svg:'image/svg+xml',json:'application/json'}[p.split('.').pop()]||'application/octet-stream'});r.end(b)})}).listen(0);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const [f,w,h] of [['first',+process.argv[2],+process.argv[3]],['first-wide',+process.argv[4],+process.argv[5]]]){const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'}),p=await c.newPage();await p.goto(`http://localhost:${s.address().port}/follow-the-steps-jesus-dies-and-lives-test/`);await p.waitForFunction('window.World&&World.ready(0)&&document.querySelector("#view.on")',null,{timeout:120000});await p.waitForTimeout(2500);
await p.screenshot({path:`/tmp/w/title-${f}.png`});
const d=await p.evaluate(()=>{World.settle(1);World.draw();return World.R.domElement.toDataURL('image/png')});fs.writeFileSync(`/tmp/w/${f}.png`,Buffer.from(d.split(',')[1],'base64'))}
await b.close();process.exit()})()
