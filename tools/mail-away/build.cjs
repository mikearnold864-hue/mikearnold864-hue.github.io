// Puts the master list (topics.txt) into both Mail Away versions. Run: node tools/mail-away/build.cjs
// topics.txt: three lines a topic. 1) title|character|what they say when the box is full  2) the words
// 3) words from OTHER topics that would also honestly fit here, so nobody loses a stamp for a fair answer.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'../..');
const NAME={rudy:'Rudy',brooks:'Younger',jerry:'Gary',patrice:'Patrice',ross:'Ross',harv:'Harv',judy:'Judy',helga:'Helga',popsie:'Popsie',jules:'Jules',steve:'Steve',mimi:'Mimi',mayor:'The Mayor',nashon:'Nashon',larry:'Doctor Larry'};
const L=fs.readFileSync(path.join(__dirname,'topics.txt'),'utf8').replace(/\n+$/,'').split('\n'),split=s=>(s||'').split(',').map(x=>x.trim()).filter(Boolean),T=[],bad=[];
for(let i=0;i<L.length;i+=3){const[t,f,s]=L[i].split('|');if(!NAME[f]||!s)bad.push('bad heading: '+L[i]);T.push({t,f,s,w:split(L[i+1]),x:split(L[i+2])})}
const all=new Set(T.flatMap(t=>t.w)),seen=new Set;
for(const t of T){if(seen.has(t.t))bad.push('twice: '+t.t);seen.add(t.t);
 if(t.w.length<10||new Set(t.w).size!==t.w.length)bad.push(t.t+': needs 10 different words');
 for(const w of[t.t,...t.w])if(w.split(' ').some(p=>p.length>10))bad.push('too long for a card: '+w);
 for(const w of t.w)if(seen.has(w))bad.push('word is also a title: '+w+' in '+t.t);
 t.x=[...new Set(t.x)].filter(w=>all.has(w)&&!t.w.includes(w))}
for(const f in NAME){const n=T.filter(t=>t.f===f).length;if(n<8)bad.push(f+' has only '+n+' topics')}
if(bad.length){console.error(bad.join('\n'));process.exit(1)}
const q=s=>"'"+s.replace(/'/g,"\\'")+"'",ls=a=>'['+a.map(q).join()+']',js='const T=[\n'+T.map(t=>`[${q(t.t)},${q(t.f)},${q(NAME[t.f])},${ls(t.w)},${q(t.s)},${q(t.x.join())}]`).join(',\n')+'\n].map(([t,f,n,w,s,x])=>({t,f,n,w,s,x:x.split(\',\')}));';
for(const d of['mail-away-test','mail-away-new-test']){const p=path.join(root,d,'index.html'),h=fs.readFileSync(p,'utf8'),a=h.indexOf('const T=[\n'),e=h.indexOf('}));',a)+4;if(a<0||e<4)throw Error(d);fs.writeFileSync(p,h.slice(0,a)+js+h.slice(e))}
console.log(T.length,'topics,',all.size,'different words,',T.reduce((n,t)=>n+t.w.length,0),'places');
