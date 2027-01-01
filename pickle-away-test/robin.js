// Pickle Away: makes a round robin where partners change every game. © 2026 TrixOn Media. All rights reserved.
// n: how many players are in the list. on: the places in that list of the people still playing. done: rounds already played, which count toward who has met.
// Gives back rounds of courts, each [a,b,c,d]: a and b play c and d. Sitting out is shared first; then repeat partners and repeat opponents are kept as low as it can find.
export function robin(n,on,courts,rounds,done=[],ms=450){const C=Math.min(courts,Math.floor(on.length/4)),sits=on.length-4*C;if(C<1||rounds<1)return[];
  const mix=l=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l},P0=new Int16Array(n*n),O0=new Int16Array(n*n),sat0=new Array(n).fill(0),last0=new Array(n).fill(-9),seen=new Set(done.flat(2));
  // Eight players on two courts have a perfect answer: everyone partners everyone once and plays against everyone twice.
  if(!done.length&&on.length==8&&C==2&&rounds<=7){const w=mix([...on]);return Array.from({length:rounds},(_,i)=>[[7,0,1,3],[2,6,4,5]].map(g=>g.map(x=>w[x==7?7:(x+i)%7])))}
  const pair=(P,O,g,k)=>{const[a,b,c,d]=g,p=(M,x,y)=>{M[x*n+y]+=k;M[y*n+x]+=k};p(P,a,b);p(P,c,d);p(O,a,c);p(O,a,d);p(O,b,c);p(O,b,d)};
  done.forEach((r,i)=>{r.forEach(g=>pair(P0,O0,g,1));const play=new Set(r.flat());for(const x of seen)if(!play.has(x)){sat0[x]++;last0[x]=i}});
  const old=on.filter(x=>seen.has(x)),avg=old.length?Math.round(old.reduce((t,x)=>t+sat0[x],0)/old.length):0;for(const x of on)if(!seen.has(x))sat0[x]=avg;
  const PW=8,cost=(P,O,g)=>{const[a,b,c,d]=g,s=(M,x,y,w)=>w*(2*M[x*n+y]+1);return s(P,a,b,PW)+s(P,c,d,PW)+s(O,a,c,1)+s(O,a,d,1)+s(O,b,c,1)+s(O,b,d,1)};
  let best=null,low=Infinity;const end=Date.now()+ms;
  do{const sat=[...sat0],last=[...last0],P=P0.slice(),O=O0.slice(),R=[];let now=0;
    for(let i=0;i<rounds;i++){const off=new Set(mix([...on]).sort((x,y)=>sat[x]-sat[y]||last[x]-last[y]).slice(0,sits));for(const x of off){sat[x]++;last[x]=done.length+i}const l=mix(on.filter(x=>!off.has(x))),r=[];for(let c=0;c<C;c++){const g=l.slice(4*c,4*c+4);now+=cost(P,O,g);pair(P,O,g,1);r.push(g)}R.push(r)}
    const N=40000;for(let k=0;k<N;k++){const T=7*(1-k/N)**2+.05,r=R[Math.floor(Math.random()*rounds)],i=Math.floor(Math.random()*4*C),j=Math.floor(Math.random()*4*C),g=r[i>>2],h=r[j>>2];if(i==j||g==h&&(i>>1)==(j>>1))continue;
      let was=0,is=0;const swap=()=>{const t=g[i&3];g[i&3]=h[j&3];h[j&3]=t},two=g==h?[g]:[g,h];for(const x of two){pair(P,O,x,-1);was+=cost(P,O,x)}swap();for(const x of two){is+=cost(P,O,x);pair(P,O,x,1)}
      if(is<=was||Math.random()<Math.exp((was-is)/T))now+=is-was;else{for(const x of two)pair(P,O,x,-1);swap();for(const x of two)pair(P,O,x,1)}
      if(now<low){low=now;best=R.map(r=>r.map(g=>[...g]))}}
  }while(Date.now()<end);
  return best}
