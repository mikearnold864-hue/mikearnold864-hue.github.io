// Tries the feedback pictures. Run `npm run dev`, then `node check-shots.mjs`. It uses up this hour's pictures, so restart dev before running it again.
const U='http://localhost:8787/feedback-picture',O='http://localhost:8080';let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n)};
const jpg=Buffer.concat([Buffer.from([255,216,255,224]),Buffer.alloc(5e5,7)]),post=(data,o=O,p='')=>fetch(U+p,{method:'POST',headers:{Origin:o,'Content-Type':'text/plain'},body:JSON.stringify({data})});
ok('other websites are refused',(await post(jpg.toString('base64'),'https://evil.example')).status==403);
ok('only JPEGs',(await post(Buffer.from('<svg onload=alert(1)>').toString('base64'))).status==409&&(await post('%%%')).status==409&&(await post()).status==409);
ok('not too big',(await post(Buffer.concat([jpg,jpg]).toString('base64'))).status==413);
let r=await post(jpg.toString('base64')),{id}=await r.json();ok('a picture is kept',r.status==200&&/^[A-Z0-9]{24}$/.test(id)&&r.headers.get('access-control-allow-origin')==O);
r=await fetch(U+'/'+id);const b=Buffer.from(await r.arrayBuffer());ok('its link shows it, and nothing else can run',b.equals(jpg)&&r.headers.get('content-type')=='image/jpeg'&&r.headers.get('x-content-type-options')=='nosniff'&&/noindex/.test(r.headers.get('x-robots-tag')));
ok('a wrong link shows nothing',(await fetch(U+'/'+'B'.repeat(24))).status==404&&(await fetch(U+'/constructor')).status==404&&(await fetch(U)).status==404);
let n=1;while(n<20&&(await post(jpg.toString('base64'))).status==200)n++;ok('six an hour for one person: '+n,n==6);
ok('the earlier one is still there',(await fetch(U+'/'+id)).status==200);
console.log(bad?bad+' FAILED':'All good');process.exit(bad?1:0);
