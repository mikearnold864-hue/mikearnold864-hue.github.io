/* Mail Away: "Morning Route", an original tune. (c) 2026 TrixOn Games. All rights reserved. The page plays it from this score, so there is no recording to download. */
(root=>{
const BPM=104,BARS=32,BEAT=60/BPM,hz=m=>440*2**((m-69)/12);
// chords: bass note, then the strummed notes
const G=[43,55,59,62,67],Em=[40,55,59,64,67],C=[48,55,60,64,67],D=[50,57,62,66,69],Am=[45,57,60,64,69];
const CH=[G,Em,C,D,G,Em,Am,[...D],C,G,Am,D,C,G,Am,D];
// melody: beat, length, note, for each of 16 bars
const MEL=[[[0,1,71],[1,.5,74],[1.5,.5,76],[2,1.6,74]],[[0,1,79],[1,.5,76],[1.5,.5,74],[2,1.6,71]],[[0,1,72],[1,.5,76],[1.5,.5,79],[2,1,76],[3,.6,74]],[[0,1,69],[1,.5,71],[1.5,.5,72],[2,1.6,74]],
[[0,1,71],[1,.5,74],[1.5,.5,76],[2,1.6,74]],[[0,1,79],[1,.5,81],[1.5,.5,79],[2,1.6,76]],[[0,.5,72],[.5,.5,74],[1,1,76],[2,.5,74],[2.5,.5,72],[3,1,69]],[[0,1,74],[1,.5,69],[1.5,.5,71],[2,1.8,67]],
[[0,1.5,76],[1.5,.5,79],[2,1,76],[3,1,72]],[[0,1.5,74],[1.5,.5,71],[2,1.6,67]],[[0,.5,69],[.5,.5,72],[1,1,76],[2,1,81],[3,.5,79],[3.5,.5,76]],[[0,1.5,78],[1.5,.5,76],[2,1.8,74]],
[[0,1,79],[1,.5,76],[1.5,.5,72],[2,1.6,76]],[[0,1,74],[1,.5,71],[1.5,.5,74],[2,1.6,79]],[[0,.5,76],[.5,.5,74],[1,1,72],[2,.5,71],[2.5,.5,72],[3,1,69]],[[0,1.5,74],[1.5,.5,72],[2,1,69]]];
function render(R,done,slow){const N=Math.round(BARS*4*BEAT*R),o=new Float32Array(N);let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647*2-1;
 const sw=b=>{const f=b%1;return Math.floor(b)+(Math.abs(f-.5)<.01?.6:f)},at=(bar,b)=>Math.round((bar*4+sw(b))*BEAT*R),add=(i,v)=>{o[i%N]+=v};
 const pluck=(s,m,v,d,br=.5)=>{const T=R/hz(m),p=Math.round(T),b=new Float32Array(p),r=(p-.5)/T;let z=0,mean=0;for(let i=0;i<p;i++){z+=br*(rnd()-z);b[i]=z;mean+=z/p}for(let i=0;i<p;i++)b[i]-=mean;
  // a plucked string, read back at the exact speed that puts it in tune
  const L=Math.round(d*R),M=Math.ceil(L*r)+3,y=new Float32Array(M),k=.996-.0009*(m-48)/12;for(let i=0;i<M;i++){const a=i%p,x=b[a];b[a]=(x+b[(i+1)%p])*.5*k;y[i]=x}
  for(let i=0;i<L;i++){const q=i*r,a=q|0,x=y[a]+(y[a+1]-y[a])*(q-a);add(s+i,x*v*Math.min(1,i/70)*Math.min(1,(L-i)/900))}};
 const whistle=(s,m,d,v)=>{const f=hz(m),L=Math.round((d+.07)*R);let ph=0;for(let i=0;i<L;i++){const t=i/R,e=Math.min(1,t/.05)*Math.min(1,(L-i)/R/.09),vb=Math.min(1,Math.max(0,t-.18)*5);ph+=2*Math.PI*f*(1+.0055*vb*Math.sin(t*34)-.018*Math.exp(-t*38))/R;add(s+i,(Math.sin(ph)+.1*Math.sin(2*ph)+.012*rnd())*v*e)}};
 const bell=(s,m,v)=>{const f=hz(m),L=Math.round(1.3*R);for(let i=0;i<L;i++){const t=i/R,w=2*Math.PI*f*t;add(s+i,v*Math.min(1,i/30)*(Math.sin(w)*Math.exp(-t*3.6)+.32*Math.sin(w*3.01)*Math.exp(-t*9)+.1*Math.sin(w*6.1)*Math.exp(-t*20)))}};
 const bass=(s,m,d,v)=>{const f=hz(m),L=Math.round(d*R);for(let i=0;i<L;i++){const t=i/R,w=2*Math.PI*f*t;add(s+i,v*Math.min(1,i/150)*Math.min(1,(L-i)/700)*Math.exp(-t*2.1)*(Math.sin(w)+.35*Math.sin(2*w)+.1*Math.sin(3*w)))}};
 const brush=(s,v,d)=>{const L=Math.round(d*R);let l=0;for(let i=0;i<L;i++){const x=rnd();l+=.35*(x-l);add(s+i,(x-l)*v*Math.min(1,i/90)*Math.exp(-i/R*28))}};
 function bar(n){const k=n%16,c=CH[k],second=n>=16,last=k===7;
  const half=last?G:c;bass(at(n,0),c[0],BEAT*1.7,.3);bass(at(n,2),last?G[0]:c[0]+(c[0]<45?7:-5),BEAT*1.7,.24);
  for(const[b,v]of[[1,.2],[1.5,.11],[3,.2],[3.5,.12]]){const q=b>=2?half:c;q.slice(1).forEach((m,i)=>pluck(at(n,b)+(b%1?3-i:i)*Math.round(R*.011),m+12*(m<57),v*(b%1?.8:1),.55,.42))}
  brush(at(n,1),.05,.16);brush(at(n,3),.055,.16);for(const b of[.5,1.5,2.5,3.5])brush(at(n,b),.022,.08);
  for(const[b,d,m]of MEL[k]){if(second){bell(at(n,b),m+12,.085);if(k<8)pluck(at(n,b),m,.3,.9,.6)}else if(k<8)whistle(at(n,b),m+12,d*BEAT*.92,.062);else{pluck(at(n,b),m,.42,1,.65);whistle(at(n,b),m+12,d*BEAT*.9,.03)}}
  if(second&&k>=8&&k%2)[0,.5,1].forEach((b,i)=>bell(at(n,b+2.5-.5),half[2+i]+24,.022))}
 let n=0;const finish=()=>{let l=o[N-1],l2=l;for(let i=0;i<N;i++){l+=.72*(o[i]-l);l2+=.72*(l-l2);o[i]=l2}let p=0;for(const x of o)p=Math.max(p,Math.abs(x));const g=.85/p;for(let i=0;i<N;i++)o[i]*=g;done(o)};
 if(!slow){for(;n<BARS;n++)bar(n);finish()}else{const step=()=>{bar(n++);n<BARS?setTimeout(step,14):finish()};step()}}
root.Tune={render,R:24000};
})(typeof window==='undefined'?globalThis:window);
