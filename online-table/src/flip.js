// Copied from flip-away-test/index.html by sync-rules.mjs. Do not edit here.
//ENGINE  Flip Away
// The board is a list of squares: 0 empty, 1 a disc for seat 0, 2 a disc for seat 1. Colors are only paint.
const DEF={match:1,size:8,win:'most',head:0,headTo:0,first:'turns'};
function rnd(n){const a=new Uint32Array(1),m=4294967296-4294967296%n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const DIR=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
// for each board size: the lines leading away from every square, the corners, and the squares next to each corner
const GEO={};for(const N of[6,8,10]){const L=N-1,ray=[...Array(N*N)].map((_,i)=>DIR.map(([y,x])=>{const o=[];let r=(i/N|0)+y,c=i%N+x;while(r>=0&&r<N&&c>=0&&c<N){o.push(r*N+c);r+=y;c+=x}return o}).filter(r=>r.length>1));
  const near={},corners=[0,N*N-1,L,N*L];for(const k of corners){const r=k/N|0,c=k%N,y=r?-1:1,x=c?-1:1;near[(r+y)*N+c+x]=[k,18];near[r*N+c+x]=[k,7];near[(r+y)*N+c]=[k,7]}GEO[N]={N,ray,corners,near}}
const geo=b=>GEO[Math.sqrt(b.length)];
function flips(b,i,p){const out=[];if(b[i])return out;for(const r of geo(b).ray[i]){let n=0;while(n<r.length&&b[r[n]]==3-p)n++;if(n&&n<r.length&&b[r[n]]==p)for(let j=0;j<n;j++)out.push(r[j])}return out}
function can(b,i,p){if(b[i])return false;for(const r of geo(b).ray[i]){let n=0;while(n<r.length&&b[r[n]]==3-p)n++;if(n&&n<r.length&&b[r[n]]==p)return true}return false}
const legal=(b,p)=>{const m=[];for(let i=0;i<b.length;i++)if(!b[i]&&can(b,i,p))m.push(i);return m};
const put=(b,i,p)=>{const n=b.slice();for(const k of flips(b,i,p))n[k]=p;n[i]=p;return n};
const count=(b,p)=>{let n=0;for(const v of b)n+=v==p;return n};
const isCorner=(b,i)=>geo(b).corners.includes(i),danger=(b,i)=>{const x=geo(b).near[i];return!!x&&!b[x[0]]};
function setBoard(R){const N=R.size,b=Array(N*N).fill(0),m=N/2;b[(m-1)*N+m-1]=b[m*N+m]=2;b[(m-1)*N+m]=b[m*N+m-1]=1;if(R.win=='most')for(let i=0;i<R.head;i++)b[GEO[N].corners[i]]=R.headTo+1;return b}
// ---- a match is one game, or the first to win 2 or 3. seats: [{id},{id}]
const needOf=R=>(R.match+1)/2;
function newGame(R,seats,first=rnd(2)){return{R:{...R},seats,b:setBoard(R),turn:first,first,over:false,win:-1,log:null,skip:null,n:0,score:[0,0],sum:[0,0],done:false,hist:[]}}
const tally=g=>[count(g.b,1),count(g.b,2)];
function play(g,i){const p=g.turn,f=flips(g.b,i,p+1);if(!f.length)return false;const far=k=>{const N=g.R.size;return Math.max(Math.abs((k/N|0)-(i/N|0)),Math.abs(k%N-i%N))};f.sort((a,b)=>far(a)-far(b));
  g.b=put(g.b,i,p+1);g.log={p,k:i,f,n:++g.n,corner:isCorner(g.b,i)};g.skip=null;
  if(legal(g.b,2-p).length)g.turn=1-p;else if(legal(g.b,p+1).length)g.skip=1-p;else finish(g);return true}
function finish(g){g.over=true;const[a,c]=tally(g);g.win=a==c?-1:(a>c)==(g.R.win=='most')?0:1;g.sum[0]+=a;g.sum[1]+=c;if(g.win>=0)g.score[g.win]++;g.done=g.win>=0?g.score[g.win]>=needOf(g.R):g.R.match==1&&!g.season}
// next game in the same match. A tie counts for nobody, so it's simply played again.
function again(g){const f=g.R.first=='loser'&&g.win>=0?1-g.win:1-g.first;return Object.assign(g,{b:setBoard(g.R),turn:f,first:f,over:false,win:-1,log:null,skip:null,told:false,hist:[]})}
export{DEF,rnd,legal,newGame,play,again};
