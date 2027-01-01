const fs=require('fs');const {solve}=new Function(fs.readFileSync('logic.js','utf8')+';return {solve}')();
const rnd=k=>Math.random()*k|0;
function sols(R,n,max){const o=[];(function go(r,p,cs,rs){if(o.length>=max)return;if(r===n){o.push(p.slice());return}for(let c=0;c<n;c++){if(cs&1<<c||r&&Math.abs(p[r-1]-c)<2||rs&1<<R[r*n+c])continue;p[r]=c;go(r+1,p,cs|1<<c,rs|1<<R[r*n+c])}})(0,[],0,0);return o}
const nb=(n,x)=>{const o=[],r=x/n|0,c=x%n;r&&o.push(x-n);r<n-1&&o.push(x+n);c&&o.push(x-1);c<n-1&&o.push(x+1);return o};
function joined(R,n,g,skip){const cs=[];R.forEach((v,i)=>v===g&&i!==skip&&cs.push(i));if(!cs.length)return false;const s=new Set([cs[0]]),q=[cs[0]];while(q.length)for(const y of nb(n,q.pop()))if(R[y]===g&&y!==skip&&!s.has(y)){s.add(y);q.push(y)}return s.size===cs.length}
function make(n){let p;do{p=[...Array(n).keys()].sort(()=>Math.random()-.5)}while(p.some((c,i)=>i&&Math.abs(c-p[i-1])<2));
 const R=Array(n*n).fill(-1);p.forEach((c,r)=>R[r*n+c]=r);const w=p.map(()=>.15+Math.random());
 while(R.includes(-1)){const g=rnd(n);if(Math.random()>w[g])continue;const e=[];R.forEach((v,i)=>v===g&&nb(n,i).forEach(y=>R[y]<0&&e.push(y)));if(e.length)R[e[rnd(e.length)]]=g}
 for(let t=0;t<150;t++){const s=sols(R,n,3).find(s=>s.some((c,r)=>c!==p[r]));if(!s)return{R,p};const mv=[];s.forEach((c,r)=>{if(c===p[r])return;const x=r*n+c;for(const y of nb(n,x))if(R[y]!==R[x]&&joined(R,n,R[x],x))mv.push([x,R[y]])});if(!mv.length)return null;const m=mv[rnd(mv.length)];R[m[0]]=m[1]}return null}





const seen=new Set();
function pool(n,a,b,q,minH=0){const o=[];let t=0;while(o.length<q){t++;const m=make(n);if(!m)continue;const k=m.R.join('');if(seen.has(k))continue;const s=solve(m.R,n);if(!s||s.lv<a||s.lv>b||s.hard<minH)continue;const sz=Array(n).fill(0);m.R.forEach(v=>sz[v]++);const ones=sz.filter(v=>v===1).length;if(ones>(n<8?1:0)||Math.max(...sz)>n*n*.42)continue;
 const all=sols(m.R,n,3);if(all.length!==1||all[0].some((c,r)=>!s.cats.includes(r*n+c)))throw 'bad';seen.add(k);o.push({g:k,d:s.lv*10+s.hard*3+(s.steps||0)})}
 o.sort((x,y)=>x.d-y.d);console.error(n,a,b,'made',q,'tries',t,'difficulty',o[0].d,o[o.length>>1].d,o[o.length-1].d);return o.map(x=>x.g)}
const L=[pool(6,1,3,100),pool(7,2,4,100),pool(8,3,5,100),pool(9,4,5,100),pool(10,4,6,100,2)];
const season=[pool(7,3,4,24),pool(8,3,4,40),pool(9,4,5,40)],daily=pool(8,3,5,180);
fs.writeFileSync('boards.js','// Stray Away boards, made by tools/stray-away/gen.js. Each is solved by logic alone before it is kept. (c) 2027 TrixOn Games. All rights reserved.\nvar BOARDS='+JSON.stringify({L,season,daily})+';\n');
