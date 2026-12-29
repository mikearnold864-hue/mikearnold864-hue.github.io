/* Race Away puzzle engine. (c) 2026 TrixOn Games. All rights reserved.
 Cars are packed in a garage, each pointing one way: 0 up, 1 right, 2 down, 3 left. Tap one and it drives straight out, if nothing is in front of it, and takes a pit stall.
 Tires roll in one line. The front tire only fits a car of its own color. A car with all its tires leaves, and that is its place on the starting grid. */
const DX=[0,1,0,-1],DY=[-1,0,1,0],CAP={2:4,3:6},rnd=n=>Math.random()*n|0;
// easy: how often somebody who only looks at the front of the line should finish. top: your car has to be one of the first so many out. ahead: beat this rival out
// cold: cars that need a few others to go first. oil: a stall that stays shut until that many cars have left. tarp: covered cars. half: you see less of the line
const RECIPES=[
 {n:'Backyard Dash',v:'speedway',c:5,r:5,cars:5,colors:3,plan:2,run:4,top:3,easy:.82,say:'Five cars and three colors. Get your car out in the top 3.'},
 {n:'Main Street Sprint',v:'speedway',c:5,r:6,cars:7,colors:3,plan:3,run:4,top:3,easy:.62,say:'A tighter garage. Clear the way for your own car.'},
 {n:'Toy Box 100',v:'toys',c:6,r:6,cars:9,colors:4,plan:3,run:4,top:4,easy:.5,say:'New: big haulers. They take 6 tires, so they sit longer.'},
 {n:'Lemonade Loop',v:'toys',c:6,r:7,cars:10,colors:4,plan:3,run:4,top:4,cold:1,easy:.44,say:'New: a cold engine. Its number is how many cars have to go first.'},
 {n:'Cactus Hundred',v:'canyon',c:6,r:7,cars:11,colors:4,plan:3,run:4,ahead:1,easy:.4,say:'New: a rival. Get out ahead of the car with the red ring.'},
 {n:'Oil Can Alley',v:'canyon',c:6,r:7,cars:11,colors:5,plan:3,run:4,top:4,oil:3,easy:.34,say:'New: an oil spill. One stall is shut until 3 cars have left.'},
 {n:'Blue Ribbon 200',v:'speedway',c:6,r:7,cars:12,colors:5,plan:3,run:3,top:3,rocks:1,easy:.29,say:'Top 3 again, with a stack of old tires in the way.'},
 {n:'Moonlight Mile',v:'night',c:6,r:7,cars:12,colors:5,plan:3,run:3,top:4,tarp:3,easy:.24,say:'New: covered cars. You see the color once the way out is clear.'},
 {n:'Crayon Canyon',v:'toys',c:7,r:7,cars:13,colors:5,plan:4,run:3,ahead:1,cold:2,easy:.2,say:'A rival and two cold engines. Watch the numbers.'},
 {n:'Rattlesnake Run',v:'canyon',c:7,r:7,cars:13,colors:6,plan:4,run:3,top:2,rocks:1,easy:.16,say:'Front row only. Your car has to be 1st or 2nd.'},
 {n:'Neon Night 300',v:'neon',c:7,r:7,cars:14,colors:6,plan:4,run:3,top:4,oil:4,tarp:3,easy:.13,say:'Covered cars, and a stall that stays shut for 4 cars.'},
 {n:'Sunday Speedway',v:'speedway',c:7,r:8,cars:15,colors:6,plan:4,run:3,ahead:1,cold:3,rocks:1,easy:.1,say:'Three cold engines, and a rival who’d love to beat you out.'},
 {n:'Dizzy Desert',v:'canyon',c:7,r:8,cars:15,colors:6,plan:4,run:3,top:3,oil:4,cold:2,easy:.075,say:'Oil, cold engines and a top 3 start. Look far down the line.'},
 {n:'Midnight Marathon',v:'night',c:7,r:8,cars:16,colors:7,plan:4,run:3,top:4,tarp:4,cold:2,half:true,easy:.05,say:'All 7 colors, and you see less of the line.'},
 {n:'The Away Cup',v:'speedway',c:7,r:8,cars:16,colors:7,plan:4,run:3,top:2,tarp:3,cold:2,oil:4,half:true,easy:.032,say:'The big one, with everything in it. Front row or nothing.'}];
// the three classes for a quick race
const CLASS=[{n:'Rookie',c:6,r:7,cars:11,colors:4,plan:3,run:4,top:4,easy:.42},{n:'Pro',c:7,r:7,cars:14,colors:6,plan:4,run:3,top:3,cold:2,rocks:1,easy:.15},{n:'Champion',c:7,r:8,cars:16,colors:7,plan:4,run:3,top:3,cold:2,tarp:4,oil:3,half:true,easy:.032}];
const cells=b=>Array.from({length:b.l},(_,i)=>[b.x+DX[b.d]*i,b.y+DY[b.d]*i]);
function ray(P,b){const o=[];let x=b.x+DX[b.d]*b.l,y=b.y+DY[b.d]*b.l;while(x>=0&&y>=0&&x<P.c&&y<P.r){o.push(y*P.c+x);x+=DX[b.d];y+=DY[b.d]}return o}
function layout(L){for(let z=0;z<60;z++){const P={c:L.c,r:L.r,cars:[],rocks:[]},g=new Int8Array(L.c*L.r);
 for(let i=0;i<(L.rocks||0);i++){const x=1+rnd(L.c-2),y=1+rnd(L.r-2);g[y*L.c+x]=2;P.rocks.push([x,y])}
 // the first car placed is the last that can leave, so every garage can be emptied
 while(P.cars.length<L.cars){let best=null,bs=1e9;for(let t=0;t<220;t++){const b={x:rnd(L.c),y:rnd(L.r),d:rnd(4),l:Math.random()<(L.cars<9?0:L.cars>14?.24:.32)?3:2},cs=cells(b);if(cs.some(([x,y])=>x<0||y<0||x>=L.c||y>=L.r||g[y*L.c+x]))continue;const r=ray(P,b);if(r.some(k=>g[k]))continue;
   const hit=P.cars.reduce((s,o)=>s+(o.ray.some(k=>cs.some(([x,y])=>y*L.c+x==k))?1:0),0),s=cs.reduce((s,[x,y])=>s+Math.hypot(x-(L.c-1)/2,y-(L.r-1)/2),0)/b.l*1.3-hit*1.1+Math.random()*1.6;if(s<bs){bs=s;best=b;best.ray=r}}
  if(!best)break;cells(best).forEach(([x,y])=>g[y*L.c+x]=1);P.cars.push(best)}
 if(P.cars.length==L.cars)return P}return null}
const wire=P=>{const at={};P.cars.forEach(b=>b.ray??=ray(P,b));P.cars.forEach((b,i)=>cells(b).forEach(([x,y])=>at[y*P.c+x]=i));P.cars.forEach(b=>{b.by=[...new Set(b.ray.map(k=>at[k]).filter(k=>k!=null))]});return P};
const start=(P,berths=4)=>({out:P.cars.map(()=>false),n:0,dock:[],q:0,berths,ord:[]});
const cp=s=>({out:s.out.slice(),n:s.n,dock:s.dock.map(d=>({...d})),q:s.q,berths:s.berths,ord:s.ord.slice()});
const clear=(P,s,i)=>!s.out[i]&&P.cars[i].by.every(j=>s.out[j]),warm=(P,s,i)=>s.n>=(P.cars[i].cold||0),free=(P,s,i)=>clear(P,s,i)&&warm(P,s,i);
const shut=(P,s)=>P.oil&&s.ord.length<P.oil?1:0,stalls=(P,s)=>s.berths-shut(P,s),room=(P,s)=>stalls(P,s)-s.dock.length;
// sends car i out, then fits every tire that can go on. Returns what happened, in order, for the screen to act out
function drive(P,s,i){const ev=[];s.out[i]=true;s.n++;s.dock.push({b:i,n:0});
 for(;s.q<P.queue.length;){const c=P.queue[s.q];let d=null;for(const e of s.dock)if(P.cars[e.b].k===c&&(!d||e.n>d.n))d=e;if(!d)break;ev.push({t:'tire',b:d.b,p:s.q,seat:d.n});d.n++;s.q++;if(d.n==CAP[P.cars[d.b].l]){s.dock.splice(s.dock.indexOf(d),1);s.ord.push(d.b);ev.push({t:'go',b:d.b,p:s.ord.length})}}return ev}
const lost=(P,s)=>{if(P.hero==null)return false;const h=s.ord.indexOf(P.hero);if(P.rival!=null){const r=s.ord.indexOf(P.rival);return r>=0&&(h<0||r<h)}return h<0?s.ord.length>=P.top:h>=P.top};
const won=(P,s)=>s.q>=P.queue.length&&!lost(P,s),full=(P,s)=>s.q<P.queue.length&&room(P,s)<=0,stuck=(P,s)=>lost(P,s)||full(P,s);
const none=(P,s)=>!P.cars.some((_,i)=>free(P,s,i))&&s.q<P.queue.length;
function fill(P,L){const s={out:P.cars.map(()=>false),n:0},D=[],q=[],used=Array(L.colors).fill(0),ord=[],at=[];
 for(;;){while(D.length<L.plan-(P.oil&&ord.length<P.oil?0:0)){const mv=P.cars.map((_,i)=>i).filter(i=>clear(P,s,i));if(!mv.length)break;const i=mv[rnd(mv.length)],ks=[...Array(L.colors).keys()].filter(k=>!D.some(d=>d.k==k)).sort((a,b)=>used[a]-used[b]||Math.random()-.5),k=ks[Math.random()<.7?0:rnd(Math.min(3,ks.length))];P.cars[i].k=k;used[k]++;at[i]=s.n;s.out[i]=true;s.n++;D.push({k,i,left:CAP[P.cars[i].l]})}
  if(!D.length)break;const d=D[rnd(D.length)],n=Math.min(d.left,1+rnd(L.run));for(let j=0;j<n;j++)q.push(d.k);d.left-=n;if(!d.left){D.splice(D.indexOf(d),1);ord.push(d.i)}}
 P.queue=q;return{ord,at}}
// looks for a way to finish. Returns the taps, null when there is none, undefined when it gave up looking
function solve(P,s0,max=30000){const seen=new Set(),path=[];let n=0,out=false;
 const go=s=>{if(lost(P,s))return false;if(won(P,s))return true;if(room(P,s)<=0)return false;if(++n>max){out=true;return false}
  const k=s.out.map(x=>+x).join('')+s.dock.map(d=>d.b+':'+d.n).sort().join();if(seen.has(k))return false;seen.add(k);
  const need=new Map();for(let j=s.q;j<P.queue.length&&need.size<P.nc;j++)if(!need.has(P.queue[j]))need.set(P.queue[j],j-s.q);
  const mv=[];for(let i=0;i<P.cars.length;i++)if(free(P,s,i)){const b=P.cars[i];mv.push([(need.get(b.k)??99)+(s.dock.some(d=>P.cars[d.b].k==b.k)?6:0)-(i==P.hero?5:0),i])}
  mv.sort((a,b)=>a[0]-b[0]);for(const[,i]of mv){const t=cp(s);drive(P,t,i);path.push(i);if(go(t))return true;path.pop();if(out)return false}return false};
 return go(cp(s0))?path:out?undefined:null}
// somebody who only looks at the front of the line. How often they finish tells us how hard a garage is
function casual(P,tries){let w=0;for(let t=0;t<tries;t++){const s=start(P);while(!won(P,s)&&!stuck(P,s)){const mv=P.cars.map((_,i)=>i).filter(i=>free(P,s,i));if(!mv.length)break;const m=mv.filter(i=>P.cars[i].k==P.queue[s.q]),pick=m.length?m:mv;drive(P,s,pick[rnd(pick.length)])}if(won(P,s))w++}return w/tries}
// builds a garage from a recipe. lv is the class, for the talk on screen. R is the house rules
function make(L,R={},tries=140){let best=null,bd=9;for(let t=0;t<tries;t++){const P=layout(L);if(!P)continue;wire(P);P.nc=L.colors;const{ord,at}=fill(P,L);if(P.cars.some(b=>b.k==null))continue;
  // your car: one that makes the goal with some work, and is always red
  const N=P.cars.length;let h;if(L.ahead){const a=2+rnd(Math.max(1,N>>1)-1);h=ord[a];P.rival=ord[Math.min(N-1,a+1+rnd(2))]}else{h=ord[Math.max(0,L.top-1-(Math.random()<.35?1:0))];P.top=L.top}
  P.hero=h;const kh=P.cars[h].k,sw=k=>k==kh?0:k==0?kh:k;P.cars.forEach(b=>b.k=sw(b.k));P.queue=P.queue.map(sw);
  if(P.rival!=null&&P.cars[h].by.includes(P.rival))continue;
  if(L.oil)P.oil=L.oil;if(L.cold){const c=P.cars.map((_,i)=>i).filter(i=>at[i]>=4&&i!=h);for(let j=0;j<L.cold&&c.length;j++){const i=c.splice(rnd(c.length),1)[0];P.cars[i].cold=Math.max(3,at[i]-rnd(3))}}
  let e=casual(P,60);const lo=L.easy*.8,hi=L.easy*1.22;if(e>hi*2+.05||e<lo*.3-.01)continue;if(!solve(P,start(P),9000))continue;e=casual(P,500);const off=e<lo?lo-e:e>hi?e-hi:0;if(off<bd){bd=off;best=P;P.easy=+e.toFixed(3)}if(!off)break}
 if(!best)return make(L,R,tries);const tarp=R.cover=='off'?0:R.cover=='on'?Math.max(4,L.tarp||0):L.tarp||0;best.show=(R.see=='half'||R.see!='all'&&L.half)?14:28;
 const c=best.cars.map((b,i)=>i).filter(i=>best.cars[i].by.length&&i!=best.hero&&i!=best.rival);for(let i=0;i<tarp&&c.length;i++)best.cars[c.splice(rnd(c.length),1)[0]].fog=true;best.v=L.v;best.n=L.n;return best}
if(typeof module!='undefined')module.exports={RECIPES,CLASS,make,solve,start,casual,drive,won,stuck,none,free,lost,wire,cp,room};
