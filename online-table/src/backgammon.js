// Copied from backgammon-away-test/index.html by sync-rules.mjs. Do not edit here.
//ENGINE  Backgammon
// Each player counts from their own side: 25 = the bar, 24..1 = the points, 0 = taken off. G.b[p][n] = checkers of p on p's n-point.
// My n-point is your (25-n)-point.
const DEF={match:'b3',pts:0,cube:false,gammon:true,craw:true,first:'roll',run:true};
const sum=a=>a.reduce((x,y)=>x+y,0);
function rnd(n){const a=new Uint32Array(1),m=4294967296-4294967296%n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n}
function shuffle(a,r=rnd){for(let i=a.length-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const die=()=>1+rnd(6);
const setup=()=>[0,1].map(()=>{const a=Array(26).fill(0);a[24]=2;a[13]=5;a[8]=3;a[6]=5;return a});
const copy=b=>[b[0].slice(),b[1].slice()];
const pips=(b,p)=>b[p].reduce((s,c,n)=>s+c*n,0);
const allHome=m=>{for(let i=7;i<26;i++)if(m[i])return false;return true};
// lock: points where a checker just hit and may not move on (only with the "no hit and run at home" house rule)
function can(b,p,f,d,lock){const m=b[p],o=b[1-p];if(!m[f]||f<25&&m[25])return false;if(lock&&lock.includes(f)&&m[f]<2)return false;
  const t=f-d;if(t>0)return o[25-t]<2;if(!allHome(m))return false;if(t==0)return true;for(let i=f+1;i<7;i++)if(m[i])return false;return true}
function put(b,p,f,d){const t=Math.max(0,f-d),m=b[p],o=b[1-p];m[f]--;m[t]++;let hit=false;if(t&&o[25-t]==1){o[25-t]=0;o[25]++;hit=true}return{f,t,d,hit}}
const relock=(lock,m,R)=>R.run?null:m.hit&&m.t<7?[...(lock||[]),m.t]:lock;
// every full way to play the dice: as many dice as possible, and the bigger one if only one can be used
function plays(b,p,dice,R=DEF,lock=null){let out=[],seen=new Set(),mx=-1,hi=0;const dbl=dice.length>1&&dice[0]==dice[1];
  const go=(b,ds,from,mv,lock)=>{let any=false;if(ds.length)for(let f=from;f>0;f--)if(can(b,p,f,ds[0],lock)){any=true;const c=copy(b),m=put(c,p,f,ds[0]);go(c,ds.slice(1),dbl?(c[p][25]?25:f):25,[...mv,m],relock(lock,m,R))}
    if(any)return;const one=mv.length==1&&dice.length==2&&!dbl?mv[0].d:0;
    if(mv.length>mx||mv.length==mx&&one>hi){mx=mv.length;hi=one;out=[];seen.clear()}
    if(mv.length<mx||one<hi)return;const k=b[p].join()+'|'+b[1-p].join();if(!seen.has(k)){seen.add(k);out.push({b,mv})}};
  if(!dice.length)return[{b:copy(b),mv:[]}];
  go(b,dice,25,[],lock);if(dice.length==2&&!dbl)go(b,[dice[1],dice[0]],25,[],lock);return out}
const reach=(b,p,dice,R,lock)=>plays(b,p,dice,R,lock)[0].mv.length;
// single steps allowed right now, so nobody can get stuck using fewer dice than the rules require
function steps(G){const p=G.turn,ds=G.dice,out=[];if(G.phase!='move'||!ds.length)return out;const best=reach(G.b,p,ds,G.R,G.lock);if(!best)return out;
  const kinds=[...new Set(ds)];let big=0;
  for(const d of kinds)for(let f=25;f>0;f--)if(can(G.b,p,f,d,G.lock)){const c=copy(G.b),m=put(c,p,f,d),rest=ds.slice();rest.splice(rest.indexOf(d),1);
    if(1+reach(c,p,rest,G.R,relock(G.lock,m,G.R))==best){out.push(m);big=Math.max(big,d)}}
  return best==1&&kinds.length==2?out.filter(m=>m.d==big):out}
// ---- a match
const needOf=R=>R.pts||{one:1,b3:2,b5:3}[R.match];
function newMatch(R,ids){const G={R:{...R},ids,score:[0,0],gam:[0,0],no:0,hist:[],st:[],loser:null,roll:[0,1].map(()=>({n:0,d:0,s:0}))};newGame(G);return G}
function newGame(G){const R=G.R;Object.assign(G,{b:setup(),no:G.no+1,phase:'open',turn:0,dice:[],rolled:null,open:null,cube:1,own:null,undo:[],lock:null,win:null,kind:0,log:null,craw:false});
  const n=needOf(R);if(R.pts&&R.cube&&R.craw&&!G.crawDone&&G.score.some(s=>s==n-1)){G.craw=true;G.crawDone=true}
  if(R.first=='loser'&&G.loser!=null){G.turn=G.loser;G.phase='roll'}}
function openRoll(G,r=die){const a=[r(),r()];G.open=a;G.log={a:'open',v:a};if(a[0]==a[1])return false;G.turn=a[0]>a[1]?0:1;const w=G.turn;setDice(G,[a[w],a[1-w]],true);return true}
function setDice(G,r,first){G.last=null;G.rolled=r;G.dice=r[0]==r[1]?[r[0],r[0],r[0],r[0]]:r.slice();G.phase='move';G.undo=[];G.lock=null;if(!first){const s=G.roll[G.turn];s.n++;s.s+=r[0]+r[1];if(r[0]==r[1])s.d++;(G.rl??=[]).push([G.turn,r[0],r[1]]);if(G.rl.length>40)G.rl.shift()}G.log={a:'roll',p:G.turn,v:r}}
// Even dice: each player works through all 36 ways two dice can land before any repeats, in random order. So every 36 rolls hold
// exactly 6 doubles, the normal odds. The next one is only picked at the moment of the roll; nothing is decided ahead of time.
const ALL36=[...Array(36).keys()];
function evenRoll(G){const L=(G.left??=[[],[]])[G.turn];if(!L.length)L.push(...ALL36);const k=L.splice(rnd(L.length),1)[0];return[1+(k/6|0),1+k%6]}
const rollDice=(G,even)=>setDice(G,even?evenRoll(G):[die(),die()]);
function step(G,f,d){G.undo.push({b:copy(G.b),dice:G.dice.slice(),lock:G.lock});const m=put(G.b,G.turn,f,d);G.dice.splice(G.dice.indexOf(d),1);G.lock=relock(G.lock,m,G.R);G.log={a:'move',p:G.turn,m};return m}
function takeBack(G){const u=G.undo.pop();if(u){G.b=u.b;G.dice=u.dice;G.lock=u.lock;G.log={a:'undo',p:G.turn}}}
function endTurn(G){const p=G.turn;G.last=G.undo.length?{p,rolled:G.rolled,undo:G.undo,dice:G.dice,lock:G.lock}:null;G.undo=[];G.dice=[];G.lock=null;if(G.b[p][0]==15){const o=G.b[1-p];let k=1;if(!o[0]){k=2;if(o[25]||[19,20,21,22,23,24].some(n=>o[n]))k=3}return finish(G,p,k)}G.turn=1-p;G.phase='roll'}
// Undo still works after the turn has passed, until the other player rolls (or offers to double)
const canReopen=G=>G.phase=='roll'&&G.last&&G.last.p!=G.turn;
function reopen(G){const l=G.last;G.last=null;G.turn=l.p;G.phase='move';G.rolled=l.rolled;G.dice=l.dice;G.undo=l.undo;G.lock=l.lock;G.justTook=false;takeBack(G)}
function finish(G,w,k,drop){const R=G.R,pts=R.pts?(drop?G.cube:G.cube*(R.gammon?k:1)):1;G.win=w;G.kind=k;G.drop=!!drop;G.got=pts;G.score[w]+=pts;if(k>1)G.gam[w]++;G.loser=1-w;G.hist.push({w,k,pts});G.phase=G.score[w]>=needOf(R)?'over':'done'}
const mayDouble=(G,p)=>G.R.cube&&G.R.pts>0&&!G.craw&&G.phase=='roll'&&G.turn==p&&(G.own==null||G.own==p)&&G.cube<64&&G.score[p]+G.cube<needOf(G.R);
function offer(G){G.last=null;G.phase='offer';G.log={a:'offer',p:G.turn}}
function answer(G,yes){const p=G.turn;if(!yes)return finish(G,p,1,true);G.cube*=2;G.own=1-p;G.phase='roll';G.log={a:'take',p:1-p};G.justTook=true}
export{DEF,die,rnd,newMatch,newGame,openRoll,rollDice,steps,step,takeBack,endTurn,canReopen,reopen,mayDouble,offer,answer};
