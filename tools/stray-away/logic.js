// Board: R[r*n+c] = patch number. State: 0 blank, 1 X, 2 cat.
function near(n,a,b){const r=Math.abs((a/n|0)-(b/n|0)),c=Math.abs(a%n-b%n);return r<2&&c<2}
function clash(R,n,a,b){return a!==b&&((a/n|0)===(b/n|0)||a%n===b%n||R[a]===R[b]||near(n,a,b))}
function units(R,n){const u=[];for(const k of ['row','col','patch'])for(let i=0;i<n;i++){const cells=[];for(let x=0;x<n*n;x++)if((k==='row'?x/n|0:k==='col'?x%n:R[x])===i)cells.push(x);u.push({k,i,cells})}return u}
function combos(a,k){if(!k)return[[]];const o=[];a.forEach((x,i)=>combos(a.slice(i+1),k-1).forEach(y=>o.push([x,...y])));return o}
// One step of reasoning. open[x]=could still hold a cat, cats=list placed.
function nextStep(R,n,open,cats,U){
  for(const c of cats){const out=[];for(let x=0;x<n*n;x++)if(open[x]&&x!==c&&clash(R,n,c,x))out.push(x);if(out.length)return{lv:0,t:'seen',c,out}}
  const left=U.filter(u=>!u.cells.some(x=>cats.includes(x))).map(u=>({...u,o:u.cells.filter(x=>open[x])}));
  const bad=left.find(u=>!u.o.length);if(bad)return{lv:9,t:'broken',u:bad};
  for(const u of left)if(u.o.length===1)return{lv:1,t:'only',u,put:u.o[0],out:[]};
  for(const u of left){const out=[];for(let x=0;x<n*n;x++)if(open[x]&&!u.o.includes(x)&&u.o.every(y=>clash(R,n,x,y)))out.push(x);if(out.length)return{lv:u.o.length<4?2:3,t:'covers',u,out}}
  for(let k=2;k<=4;k++)for(const line of ['row','col']){const P=left.filter(u=>u.k==='patch'),L=left.filter(u=>u.k===line);if(k>=P.length)continue;const at=x=>line==='row'?x/n|0:x%n;
    for(const g of combos(P,k)){const s=new Set;g.forEach(u=>u.o.forEach(x=>s.add(at(x))));if(s.size!==k)continue;const ids=g.map(u=>u.i),out=[];for(let x=0;x<n*n;x++)if(open[x]&&s.has(at(x))&&!ids.includes(R[x]))out.push(x);if(out.length)return{lv:2+k,t:'group',line,k,ids,lines:[...s],out}}
    for(const g of combos(L,k)){const s=new Set;g.forEach(u=>u.o.forEach(x=>s.add(R[x])));if(s.size!==k)continue;const ls=g.map(u=>u.i),out=[];for(let x=0;x<n*n;x++)if(open[x]&&s.has(R[x])&&!ls.includes(at(x)))out.push(x);if(out.length)return{lv:2+k,t:'group2',line,k,ids:[...s],lines:ls,out}}}
  return null}
function solve(R,n){const U=units(R,n),open=Array(n*n).fill(1),cats=[];let lv=0,hard=0;for(;;){const s=nextStep(R,n,open,cats,U);if(!s)return cats.length===n?{cats,lv,hard}:null;if(s.lv===9)return null;lv=Math.max(lv,s.lv);if(s.lv>=4)hard++;if(s.put!=null)cats.push(s.put);s.out.forEach(x=>open[x]=0)}}
