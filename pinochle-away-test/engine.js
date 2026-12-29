/* © 2026 TrixOn Games. All rights reserved. TrixOn Games™ and the TrixOn logo are trademarks of TrixOn Games. The original artwork, characters, logos, text, sounds and code in this game may not be copied, changed or redistributed without written permission. Fonts and other third-party software belong to their owners and are used under license. */
// Pinochle rules and computer players. No drawing in here.
// A card is a number: copy*24 + suit*6 + rank. Ranks: 0 nine, 1 jack, 2 queen, 3 king, 4 ten, 5 ace. Suits: 0 spades, 1 hearts, 2 clubs, 3 diamonds.
// Seats 0 and 2 are partners, 1 and 3 are partners. Play goes 0, 1, 2, 3.
(function(root){
const T=c=>c%24,S=c=>T(c)/6|0,R=c=>T(c)%6,PT=c=>R(c)>2?10:0,team=p=>p%2;
const RULES={decks:1,pass:4,beat:'trump',len:0},base=r=>r.decks==2?{open:500,goal:[5000,3500,2000][r.len||0],hand:20,last:20,jump:[600,50],tricks:500}:{open:250,goal:[1500,1000,500][r.len||0],hand:12,last:10,jump:[1e9,10],tricks:250};
function rnd(n){const a=new Uint32Array(1),m=4294967296-4294967296%n;do root.crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const deck=r=>r.decks==2?[...Array(96).keys()].filter(c=>R(c)):[...Array(48).keys()];
const order=(a,t)=>[...a].sort((x,y)=>S(x)-S(y)||R(y)-R(x)||x-y);
// ---- meld
const TAB={run:[0,150,1500,2250,3000],royal:[0,40,80,120,160],marriage:[0,20,40,60,80],pinochle:[0,40,300,600,900],a5:[0,100,1000,1500,2000],a3:[0,80,800,1200,1600],a2:[0,60,600,900,1200],a1:[0,40,400,600,800]};
function count(h){const n=new Int8Array(24);for(const c of h)n[T(c)]++;return n}
function meldPts(n,t){let s=0;const m=(a)=>Math.min(...a.map(i=>n[i]));if(t>=0){const b=t*6,r=m([b+1,b+2,b+3,b+4,b+5]);s+=TAB.run[r]+TAB.royal[Math.min(n[b+2],n[b+3])-r]+n[b]*10}for(let q=0;q<4;q++)if(q!=t)s+=TAB.marriage[Math.min(n[q*6+2],n[q*6+3])];s+=TAB.pinochle[Math.min(n[2],n[19])];for(const k of[5,3,2,1])s+=TAB['a'+k][Math.min(n[k],n[k+6],n[k+12],n[k+18])];return s}
const SN=['spades','hearts','clubs','diamonds'],AN={5:'Aces around',3:'Kings around',2:'Queens around',1:'Jacks around'},MX=['','','Double ','Triple ','Four-way '];
function melds(h,t){const by=Array.from({length:24},()=>[]);for(const c of[...h].sort((a,b)=>a-b))by[T(c)].push(c);const n=i=>by[i].length,o=[],add=(name,pts,cs)=>o.push({name,pts,cards:cs}),b=t*6;let r=0;
  if(t>=0){r=Math.min(n(b+1),n(b+2),n(b+3),n(b+4),n(b+5));if(r)add(r>1?MX[r]+'run':'Run in '+SN[t],TAB.run[r],[5,4,3,2,1].flatMap(k=>by[b+k].slice(0,r)));const m=Math.min(n(b+2),n(b+3))-r;if(m)add(m>1?MX[m]+'trump marriage':'Trump marriage',TAB.royal[m],[...by[b+3].slice(r,r+m),...by[b+2].slice(r,r+m)])}
  const p=Math.min(n(2),n(19));if(p)add(MX[p]?MX[p]+'pinochle':'Pinochle',TAB.pinochle[p],[...by[2].slice(0,p),...by[19].slice(0,p)]);
  for(const k of[5,3,2,1]){const m=Math.min(n(k),n(k+6),n(k+12),n(k+18));if(m)add(m>1?MX[m]+AN[k].toLowerCase():AN[k],TAB['a'+k][m],[0,1,2,3].flatMap(s=>by[s*6+k].slice(0,m)))}
  for(let s=0;s<4;s++)if(s!=t){const m=Math.min(n(s*6+2),n(s*6+3));if(m)add((m>1?MX[m]+'marriage':'Marriage')+' in '+SN[s],TAB.marriage[m],[...by[s*6+3].slice(0,m),...by[s*6+2].slice(0,m)])}
  if(t>=0&&n(b))add(n(b)>1?'Two trump nines':'Trump nine',10*n(b),by[b]);return o}
// ---- tricks
const beats=(a,b,t)=>S(a)==S(b)?R(a)>R(b):S(a)==t; // does a beat b, where b is winning
function winner(tr,t){let w=0;for(let i=1;i<tr.length;i++)if(beats(tr[i].c,tr[w].c,t))w=i;return w}
function legal(h,tr,t,beat){if(!tr.length)return h;const led=S(tr[0].c),w=tr[winner(tr,t)].c;let f=h.filter(c=>S(c)==led);if(f.length){if((led==t||beat=='all')&&S(w)==led){const u=f.filter(c=>R(c)>R(w));if(u.length)f=u}return f}f=h.filter(c=>S(c)==t);if(f.length){if(S(w)==t){const u=f.filter(c=>R(c)>R(w));if(u.length)f=u}return f}return h}
function whyNot(G,c,v=0){const h=G.hands[v],tr=G.trick,led=S(tr[0].c),t=G.trump;if(S(c)!=led&&h.some(x=>S(x)==led))return`You have ${SN[led]}, so play one.`;if(S(c)!=led&&S(c)!=t&&h.some(x=>S(x)==t))return`You’re out of ${SN[led]}, so play a trump.`;return'You can beat the winning card, so you must.'}
// ---- game
function newGame(rules,seats){const G={R:{...RULES,...rules},seats,tot:[0,0],dealer:rnd(4),hist:[],over:false,win:-1};deal(G);return G}
function deal(G){const B=base(G.R),d=shuffle(deck(G.R));G.hands=[0,1,2,3].map(p=>order(d.slice(p*B.hand,(p+1)*B.hand)));G.dealt=G.hands.map(h=>[...h]);G.phase='bid';G.dealer=(G.dealer+1)%4;G.turn=(G.dealer+1)%4;G.bid=0;G.bidder=-1;G.out=[false,false,false,false];G.bids=[0,0,0,0];G.trump=-1;G.pass=[];G.meld=null;G.trick=[];G.lead=-1;G.pts=[0,0];G.won=[0,0];G.played=[];G.voids=[0,0,0,0];G.shown=[[],[],[],[]];G.last=null;G.res=null}
const nextBid=G=>{const B=base(G.R);return!G.bid?B.open:G.bid+(G.bid>=B.jump[0]?B.jump[1]:10)};
function doBid(G,p,b){if(b){G.bid=b;G.bidder=p;G.bids[p]=b}else G.out[p]=true;const live=[0,1,2,3].filter(x=>!G.out[x]);if(!live.length||(live.length==1&&(G.bidder==live[0]||live[0]==G.dealer&&!G.bid))){if(!G.bid){G.bid=base(G.R).open;G.bidder=G.dealer;G.bids[G.dealer]=G.bid;G.stuck=true}else G.stuck=false;G.phase='trump';G.turn=G.bidder;return}do G.turn=(G.turn+1)%4;while(G.out[G.turn])}
function doTrump(G,t){G.trump=t;G.phase=G.R.pass?'give':'meld';G.turn=G.R.pass?(G.bidder+2)%4:G.bidder}
function move(G,a,b,cs){G.hands[a]=G.hands[a].filter(c=>!cs.includes(c));G.hands[b]=order([...G.hands[b],...cs])}
function doGive(G,cs){const p=G.phase=='give'?(G.bidder+2)%4:G.bidder,q=(p+2)%4;move(G,p,q,cs);G.pass.push({from:p,to:q,cards:cs});if(G.phase=='give'){G.phase='back';G.turn=G.bidder}else{G.phase='meld';G.turn=G.bidder}}
function doMeld(G){G.meld=G.hands.map(h=>{const m=melds(h,G.trump);return{list:m,pts:m.reduce((a,x)=>a+x.pts,0)}});G.shown=G.meld.map(m=>[...new Set(m.list.flatMap(x=>x.cards))])}
const teamMeld=(G,t)=>G.meld?G.meld[t].pts+G.meld[t+2].pts:0,need=G=>Math.max(10,G.bid-teamMeld(G,team(G.bidder)));
const hopeless=G=>need(G)>base(G.R).tricks||(G.R.decks==2&&![2,3].every(k=>G.hands[G.bidder].some(c=>S(c)==G.trump&&R(c)==k)));
function startPlay(G){G.phase='play';G.lead=G.turn=G.bidder}
function doPlay(G,p,c){const led=G.trick.length?S(G.trick[0].c):-1;if(led>=0&&S(c)!=led){G.voids[p]|=1<<led;if(S(c)!=G.trump)G.voids[p]|=1<<G.trump}G.hands[p]=G.hands[p].filter(x=>x!=c);G.shown[p]=G.shown[p].filter(x=>x!=c);G.played.push(c);G.trick.push({p,c});G.turn=(p+1)%4}
function endTrick(G){const w=G.trick[winner(G.trick,G.trump)].p,done=!G.hands.some(h=>h.length),pts=G.trick.reduce((a,x)=>a+PT(x.c),0)+(done?base(G.R).last:0);G.pts[team(w)]+=pts;G.won[team(w)]++;G.last={w,pts,cards:G.trick};G.trick=[];G.lead=G.turn=w;if(done)score(G);return G.last}
function score(G,gaveUp){const b=team(G.bidder),B=base(G.R),r={bid:G.bid,bidder:G.bidder,trump:G.trump,meld:[teamMeld(G,0),teamMeld(G,1)],pts:[...G.pts],add:[0,0],gaveUp:!!gaveUp};for(const t of[0,1]){const ok=G.pts[t]>0||(gaveUp&&t!=b);r.add[t]=ok?r.meld[t]+G.pts[t]:0}r.made=!gaveUp&&r.add[b]>=G.bid;if(!r.made)r.add[b]=-G.bid;G.tot[0]+=r.add[0];G.tot[1]+=r.add[1];G.hist.push(r);G.res=r;G.phase='score';const g=G.tot.map(x=>x>=B.goal);if(g[0]||g[1]){G.over=true;G.win=g[0]&&g[1]?b:g[0]?0:1}}
// ---- computer players. They only use what a person at that seat could know.
function worth(G,h,p){const n=count(h),two=G.R.decks==2,k=two?2:1;let best={v:-1,t:0};for(let t=0;t<4;t++){const b=t*6;if(two&&!(n[b+2]&&n[b+3]))continue;let v=meldPts(n,t);const miss=[1,2,3,4,5].filter(i=>!n[b+i]).length,len=n[b]+n[b+1]+n[b+2]+n[b+3]+n[b+4]+n[b+5];
    if(G.R.pass){if(miss==1)v+=two?100:88;else if(miss==2)v+=two?55:34;v+=n[2]&&n[19]?0:n[2]||n[19]?12:0;if(!two&&n[2]+n[19]==3)v+=95}else if(miss==1)v+=5;
    let a=0;for(let s=0;s<4;s++)a+=n[s*6+5];const tr=two?(G.R.pass?270:215)+a*17+Math.max(0,len-5)*20+n[b+5]*8:66+a*15+Math.max(0,len-3)*14+n[b+5]*7;v+=(two?tr:Math.min(215,tr))+(two?(G.R.pass?75:55):(G.R.pass?38:32));if(v>best.v)best={v,t,len}}return best}
function aiBid(G,p,lvl){const w=worth(G,G.hands[p],p),pal=(p+2)%4,nb=nextBid(G),noise=lvl==0?(rnd(61)-30):(rnd(21)-10);let lim=w.v+noise-(lvl==0?6:0);if(w.v<0)return 0;if(G.bids[pal])lim+=14;
  if(G.bidder==pal){if(G.out[(p+1)%4]&&G.out[(p+3)%4])return 0;if(w.v<nb+(G.R.decks==2?330:75))return 0} // never fight your own partner without a much better hand
  const t=G.tot,g=base(G.R).goal,o=t[1-team(p)];if(o>g*.8&&G.bidder>=0&&team(G.bidder)!=team(p))lim+=25;return nb<=lim?nb:0}
const aiTrump=(G,p)=>worth(G,G.hands[p],p).t;
function aiGive(G,p){const k=G.R.pass,t=G.trump,h=[...G.hands[p]],o=[];const n=count(h),v=c=>{const s=S(c),r=R(c),dup=o.some(x=>T(x)==T(c));let x=0;if(s==t)x=r?(dup?46:90)+[0,4,3,2,6,9][r]:18;else if(r==5)x=dup?52:62;else if(r==4)x=8;if((T(c)==2||T(c)==19)&&s!=t)x=Math.max(x,(t==0||t==3?70:42));return x};while(o.length<k){h.sort((a,b)=>v(b)-v(a));o.push(h.shift())}return o}
function aiBack(G,p){const k=G.R.pass,t=G.trump;let h=[...G.hands[p]];const o=[];while(o.length<k){const m=meldPts(count(h),t);let b=null,bv=1e9;for(const c of h){const s=S(c),r=R(c),len=h.filter(x=>S(x)==s).length;let v=(m-meldPts(count(h.filter(x=>x!=c)),t))*1.1;v+=s==t?60+r*6:r==5?55:r==4?9:r*1.2;v+=s==t?0:(len-1)*1.5;if((T(c)==2||T(c)==19)&&s!=t)v+=3;if(v<bv){bv=v;b=c}}o.push(b);h=h.filter(x=>x!=b)}return o}
function quick(h,tr,t,beat,bt,p){const L=legal(h,tr,t,beat);if(L.length==1)return L[0];let b=L[0],bv=-1e9;
  if(!tr.length){const n=[0,0,0,0];let ta=0;for(const c of h){n[S(c)]++;if(T(c)==t*6+5)ta++}for(const c of L){const s=S(c),r=R(c);let v;if(r==5)v=s==t?(team(p)==bt?50:18):60-n[s]*2;else if(s==t)v=team(p)==bt&&n[t]>5?12-r:-12-r*3;else v=6-(r>2?10+r:r)+n[s]*.5;if(v>bv){bv=v;b=c}}return b}
  const wi=winner(tr,t),w=tr[wi],mate=team(w.p)==team(p),end=tr.length==3,sure=end||R(w.c)==5&&(S(w.c)==t||S(w.c)==S(tr[0].c)&&tr.length>1);
  for(const c of L){const win=beats(c,w.c,t),r=R(c),tp=S(c)==t;let v;if(win&&!mate)v=30+(end?(r>2&&r<5?6:0)-r*.5:r==5?4:-r)-(tp&&S(tr[0].c)!=t?1:0);else if(win&&mate)v=(r>2&&r<5?3:0)-(tp?5:0)-(r==5?8:0);else if(mate)v=sure?(r==3?14:r==4?13:r==5?1:4)-(tp?4:0):(r==3?6:r==4?3:r==5?-6:5)-(tp?4:0);else v=-(r>2?10+r*1.5:r)-(tp?3:0);if(v>bv){bv=v;b=c}}return b}
function aiPlay(G,p,sims,budget){const h=G.hands[p],L0=legal(h,G.trick,G.trump,G.R.beat),L=[];for(const c of L0)if(!L.some(x=>T(x)==T(c)))L.push(c);if(L.length==1)return{c:L[0]};const t=G.trump,bt=team(G.bidder),beat=G.R.beat,seen=new Set([...h,...G.played]),known=[[],[],[],[]];
  for(let q=0;q<4;q++)if(q!=p){for(const c of G.shown[q])if(!seen.has(c)){known[q].push(c);seen.add(c)}}
  for(const x of G.pass)if(x.from==p)for(const c of x.cards)if(!seen.has(c)&&G.hands[x.to].includes(c)){const back=G.pass.some(y=>y.from==x.to);if(!back){known[x.to].push(c);seen.add(c)}}
  const pool=deck(G.R).filter(c=>!seen.has(c)),size=G.hands.map(x=>x.length),sc=L.map(()=>0),end=Date.now()+(budget||140),nd=need(G);let k=0;
  for(;k<sims&&(k<6||Date.now()<end);k++){let H;for(let a=0;a<12;a++){H=known.map(x=>[...x]);H[p]=h;const q=shuffle([...pool]);let ok=true;q.sort((a,b)=>cnt(G.voids,p,S(b))-cnt(G.voids,p,S(a)));for(const c of q){const o=[1,2,3].map(d=>(p+d)%4).filter(z=>H[z].length<size[z]&&(a>9||!(G.voids[z]>>S(c)&1)));if(!o.length){ok=false;break}let tot=0;for(const z of o)tot+=size[z]-H[z].length;let r=rnd(tot),z=0;while((r-=size[o[z]]-H[o[z]].length)>=0)z++;H[o[z]].push(c)}if(ok)break;H=null}
    if(!H){H=known.map(x=>[...x]);H[p]=h;const q=shuffle([...pool]);for(let z=0;z<4;z++)if(z!=p)while(H[z].length<size[z])H[z].push(q.pop())}
    L.forEach((c,i)=>{sc[i]+=roll(H,G.trick,p,c,t,beat,bt,G.pts,base(G.R).last,nd,team(p))})}
  let b=0;for(let i=1;i<L.length;i++)if(sc[i]>sc[b]+1e-9||Math.abs(sc[i]-sc[b])<1e-9&&R(L[i])<R(L[b]))b=i;return{c:L[b],sc:sc.map(x=>x/k),L}}
// plays a whole game by itself, for the other tables in the season
function playOut(R,seats,sims=3){const G=newGame(R,seats);let n=0;while(!G.over&&n++<80){while(G.phase=='bid')doBid(G,G.turn,aiBid(G,G.turn,1));doTrump(G,aiTrump(G,G.bidder));while(G.phase=='give'||G.phase=='back')doGive(G,G.phase=='give'?aiGive(G,G.turn):aiBack(G,G.turn));doMeld(G);if(hopeless(G))score(G,true);else{startPlay(G);while(G.phase=='play'){doPlay(G,G.turn,aiPlay(G,G.turn,sims,1e9).c);if(G.trick.length==4)endTrick(G)}}if(!G.over)deal(G)}if(!G.over){G.over=true;G.win=G.tot[0]>=G.tot[1]?0:1}return G}
const cnt=(v,p,s)=>{let n=0;for(let i=0;i<4;i++)if(i!=p&&v[i]>>s&1)n++;return n};
function roll(H0,tr0,p,c,t,beat,bt,pts0,last,nd,me){const H=H0.map(x=>x.slice()),pts=[pts0[0],pts0[1]];let tr=tr0.slice(),q=p,first=c;for(;;){const x=first!=null?first:quick(H[q],tr,t,beat,bt,q);first=null;const a=H[q];a[a.indexOf(x)]=a[a.length-1];a.pop();tr.push({p:q,c:x});if(tr.length<4){q=(q+1)%4;continue}const w=tr[winner(tr,t)].p;let s=0;for(const y of tr)s+=PT(y.c);tr=[];q=w;if(!H[w].length){pts[w%2]+=s+last;break}pts[w%2]+=s}
  const made=pts[bt]>=nd,d=pts[me]-pts[1-me];return d+(made==(me==bt)?160:-160)+(pts[me]>0?40:0)}
root.PIN={T,S,R,PT,RULES,SN,base,rnd,shuffle,order,melds,meldPts,count,winner,legal,whyNot,newGame,deal,nextBid,doBid,doTrump,doGive,doMeld,teamMeld,need,hopeless,startPlay,doPlay,endTrick,score,worth,aiBid,aiTrump,aiGive,aiBack,aiPlay,beats,playOut};
})(typeof window=='undefined'?globalThis:window);
