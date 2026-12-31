// Plays many whole games against a running table (npm run dev), cheating on purpose along the way.
import*as F from'./src/flip.js';import*as B from'./src/backgammon.js';import assert from'node:assert';
const U=process.argv[2]||'ws://localhost:8787',WS=(await import('ws')).default;
class P{constructor(path,hello){this.in=[];this.w=[];this.ws=new WS(U+path,{headers:{Origin:'http://localhost'}});this.ws.onopen=()=>this.tx(hello);this.ws.onmessage=e=>{if(e.data=='pong')return;const m=JSON.parse(e.data);if(m.t=='seat')this.seat=m;if(m.t=='state')this.s=m;this.in.push(m);this.w.splice(0).forEach(f=>f())};this.ws.onclose=e=>{this.closed=e;this.w.splice(0).forEach(f=>f())}}
 tx(o){this.ws.send(JSON.stringify(o))}
 async til(f){const t=Date.now();while(!f()){if(Date.now()-t>8000)throw Error('timed out '+f);await new Promise(r=>{this.w.push(r);setTimeout(r,300)})}}}
const pick=a=>a[Math.random()*a.length|0];
async function pair(game,R){const a=new P('/new',{t:'open',game,R,paint:1,name:'Mike <b>',av:2});await a.til(()=>a.s);const code=a.s.code,b=new P('/room/'+code,{t:'join',game,name:'Trixi',av:4});await b.til(()=>b.s?.players[1]);await a.til(()=>a.s.players[1]);return[a,b,code]}
async function send(p,all,a){const n=p.s.n+1;p.tx({t:'move',n,a});await Promise.all(all.map(q=>q.til(()=>q.s.n>=n)))}
async function bad(p,a,n=p.s.n+1){const k=p.in.length,was=p.s.n;p.tx({t:'move',n,a});await p.til(()=>p.in.length>k);assert.equal(p.s.n,was,'cheat got through '+JSON.stringify(a))}
let cheats=0;
{const[a,b,code]=await pair('flip',{match:3,size:6,evil:9});assert.equal(a.s.players[0].name,'Mike b');assert.equal(a.s.g.R.evil,undefined);
 const c=new P('/room/'+code,{t:'join',game:'flip',name:'Third'});await c.til(()=>c.closed);assert(c.in.some(m=>m.why=='full'));
 for(let games=0;games<6;games++){while(!a.s.g.over){const P2=[a,b],g=a.s.g,me=P2[g.turn],ot=P2[1-g.turn],L=F.legal(g.b,g.turn+1);
   await bad(ot,{t:'move',k:L[0]});await bad(me,{t:'move',k:g.b.findIndex(x=>x)});cheats+=2;await send(me,P2,{t:'move',k:pick(L)});assert.deepEqual(a.s.g,b.s.g)}
  const no=a.s.no;a.tx({t:'ready',no});b.tx({t:'ready',no});await a.til(()=>a.s.no>no);await b.til(()=>b.s.no>no)}
 console.log('flip ok, matches won',a.s.tally);
 // drop off and come back
 const tok=b.seat.tok;b.ws.close();await a.til(()=>!a.s.on[1]);const b2=new P('/room/'+code,{t:'join',game:'flip',tok});await b2.til(()=>b2.s);assert.equal(b2.s.you,1);assert.deepEqual(b2.s.g,a.s.g);await a.til(()=>a.s.on[1]);
 b2.tx({t:'say',i:2});await a.til(()=>a.in.some(m=>m.t=='say'));b2.tx({t:'leave'});await a.til(()=>a.s.left==1);console.log('drop, return, say, leave ok')}
// come back from another browser: by name, or to the only empty seat; switch colors
{const[a,b,code]=await pair('backgammon',{match:'one'}),J=name=>new P('/room/'+code,{t:'join',game:'backgammon',name});
 const x=J('Someone');await x.til(()=>x.closed);assert(x.in.some(m=>m.why=='full'));
 const b2=J('trixi');await b2.til(()=>b2.s);assert.equal(b2.s.you,1);await b.til(()=>b.closed);assert.equal(b.closed.code,4000);
 b2.ws.close();await a.til(()=>!a.s.on[1]);const b3=J('Trix');await b3.til(()=>b3.s);assert.equal(b3.s.you,1);await a.til(()=>a.s.on[1]&&a.s.players[1].name=='Trix');
 const was=a.s.paint;b3.tx({t:'paint'});await a.til(()=>a.s.paint!=was);assert.equal(a.s.swap,1);
 a.ws.close();b3.ws.close();await new Promise(r=>setTimeout(r,400));const y=J('Nobody');await y.til(()=>y.closed);assert(y.in.some(m=>m.why=='who'));
 const a2=J('Mike b');await a2.til(()=>a2.s);assert.equal(a2.s.you,0);console.log('come back without a ticket, switch colors ok')}
let dbl=0,rolls=0,undos=0,cube=0;
for(const R of[{match:'b3'},{pts:5,cube:true},{match:'one',even:false,run:false,first:'loser'}]){const[a,b]=await pair('backgammon',R),P2=[a,b];
 for(let m=0;m<2;m++){while(a.s.g.phase!='over'){const g=a.s.g,me=P2[g.turn],ot=P2[1-g.turn];assert.equal(g.left,undefined);
  if(g.phase=='open')await send(pick(P2),P2,{t:'open'});
  else if(g.phase=='done'){const no=a.s.no;a.tx({t:'ready',no});b.tx({t:'ready',no});await a.til(()=>a.s.no>no);await b.til(()=>b.s.no>no)}
  else if(g.phase=='offer'){await bad(me,{t:'take'});cheats++;cube++;await send(ot,P2,{t:Math.random()<.7?'take':'drop'})}
  else if(g.phase=='roll'){await bad(ot,{t:'roll'});cheats++;if(B.mayDouble(g,g.turn)&&Math.random()<.1){await send(me,P2,{t:'double'});continue}
   if(g.last&&Math.random()<.05){await send(ot,P2,{t:'undo'});undos++;continue}
   await send(me,P2,{t:'roll',v:[6,6]});rolls++;dbl+=a.s.g.rolled[0]==a.s.g.rolled[1]}
  else{const L=B.steps(g);if(L.length){await bad(me,{t:'pass'});await bad(me,{t:'step',f:L[0].f,d:7});cheats+=2;if(g.undo.length&&Math.random()<.05){await send(me,P2,{t:'undo'});undos++;continue}const s=pick(L);await send(me,P2,{t:'step',f:s.f,d:s.d})}else await send(me,P2,{t:'pass'})}
  assert.deepEqual(a.s.g,b.s.g);assert(a.s.g.b.every(x=>x.reduce((p,c)=>p+c)==15))}
  const no=a.s.no;a.tx({t:'ready',no});b.tx({t:'ready',no});await a.til(()=>a.s.no>no);await b.til(()=>b.s.no>no)}
 console.log('backgammon ok',R,a.s.tally);a.ws.close();b.ws.close()}
console.log({rolls,doubles:(100*dbl/rolls).toFixed(1)+'%',undos,cube,cheats});
{const x=new P('/room/ZZZZZ',{t:'join',game:'flip',name:'x'});await x.til(()=>x.closed);assert(x.in.some(m=>m.why=='gone'));console.log('wrong code ok')}
process.exit(0)
