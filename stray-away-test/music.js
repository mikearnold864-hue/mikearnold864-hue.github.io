/* Stray Away: "Porch Light", an original front porch tune. (c) 2027 TrixOn Games. All rights reserved. The page plays it from this score, so there is no recording to download. */
(root=>{
const BPM=84,BARS=24,BEAT=60/BPM,hz=m=>440*2**((m-69)/12);
// chords for the fingers: bass, fifth, then three high strings
const G=[43,50,59,62,67],Em=[40,47,55,59,64],C=[48,43,60,64,67],D=[50,45,57,62,66],Bm=[47,54,59,62,66],Am=[45,52,57,60,64],D7=[50,45,60,62,66],CG=[48,43,55,60,64];
const A1=[G,Em,C,D,G,Bm,C,D7],B1=[Em,C,G,D,Em,Am,C,D7],CH=[...A1,...B1,...A1];
// melody: beat, length, note
const T=[[[0,1.5,74],[1.5,.5,71],[2,1.5,67]],[[0,1,71],[1,1,69],[2,2,67]],[[0,1.5,72],[1.5,.5,71],[2,1,69],[3,1,67]],[[0,3,69]],[[0,1.5,74],[1.5,.5,76],[2,1.5,79]],[[0,1,78],[1,1,76],[2,2,74]],[[0,1,72],[1,1,71],[2,1,69],[3,1,72]],[[0,1,71],[1,1,69],[2,1.5,66]]];
const U=[[[0,2,76],[2,1,79],[3,1,76]],[[0,2,76],[2,2,72]],[[0,1,74],[1,1,71],[2,2,74]],[[0,3,69],[3,1,71]],[[0,2,76],[2,1,79],[3,1,83]],[[0,2,81],[2,2,76]],[[0,1,79],[1,1,76],[2,1,72],[3,1,76]],[[0,2,74],[2,1.5,69]]];
const MEL=[...T,...U,...T];
function render(R,done,slow){const N=Math.round(BARS*4*BEAT*R),o=new Float32Array(N),PI2=2*Math.PI;let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647*2-1;
 const add=(i,v)=>{o[((i%N)+N)%N]+=v},at=(bar,b)=>Math.round((bar*4+b)*BEAT*R+rnd()*R*.004);
 // a plucked string: a burst of noise going round a short loop, a little duller each time
 const pluck=(s,m,len,v,soft=.5)=>{const p=R/hz(m)-.5,n=Math.floor(p),fr=p-n,b=new Float32Array(n+1);let l=0;for(let i=0;i<=n;i++){l+=soft*(rnd()-l);b[i]=l}const L=Math.round(len*R),dec=.9985-Math.max(0,m-60)*.00008;let i0=0,prev=0,ap=0,px=0;const c=(1-fr)/(1+fr);
  for(let i=0;i<L;i++){const x=b[i0],y=(x*.5+prev*.5)*dec;prev=x;const q=c*(y-ap)+px;px=y;ap=q;b[i0]=q;i0=(i0+1)%n;add(s+i,x*v*Math.min(1,(L-i)/(R*.08)))}};
 const bell=(s,m,v)=>{const w=PI2*hz(m)/R,L=Math.round(1.6*R);for(let i=0;i<L;i++){const t=i/R;add(s+i,v*Math.min(1,i/40)*Math.min(1,(L-i)/900)*(Math.sin(w*i)*Math.exp(-t*2.6)+.18*Math.sin(w*3*i)*Math.exp(-t*8)))}};
 const pad=(s,m,d,v)=>{const w=PI2*hz(m)/R,L=Math.round(d*R);for(let i=0;i<L;i++){const e=Math.min(1,i/(R*.5))*Math.min(1,(L-i)/(R*.5));add(s+i,v*e*(Math.sin(w*i)+.3*Math.sin(w*1.003*i)))}};
 // two crickets, far off in the yard
 const cricket=(s,f,v)=>{for(let k=0;k<3;k++){const q=s+Math.round(k*.055*R),L=Math.round(.034*R);for(let i=0;i<L;i++)add(q+i,v*Math.sin(Math.PI*i/L)*Math.sin(PI2*f*i/R))}};
 function bar(n){const c=CH[n],mid=n>=8&&n<16;
  // thumb on the beat, fingers in between
  [[0,0,.30],[.5,3,.13],[1,2,.15],[1.5,4,.14],[2,1,.25],[2.5,3,.13],[3,2,.15],[3.5,4,.12]].forEach(([b,k,v])=>pluck(at(n,b),c[k],k<2?1.9:1.3,v,k<2?.32:.5));
  for(const[b,d,m]of MEL[n])if(mid){bell(at(n,b),m,.085);pluck(at(n,b),m-12,1.2,.10)}else{pluck(at(n,b),m,Math.max(1,d*BEAT+.5),.34,.62);if(n>=16)bell(at(n,b),m+12,.022)}
  if(mid)c.slice(2).forEach(m=>pad(at(n,0),m,BEAT*4.1,.014));
  if(n%2)cricket(at(n,1.2),4300,.006);if(n%4==2)cricket(at(n,3.1),4750,.004)}
 let n=0;const finish=()=>{const w=new Float32Array(N);for(const[d,g]of[[.037,.15],[.061,.11],[.097,.08]]){const k=Math.round(d*R);for(let i=0;i<N;i++)w[(i+k)%N]+=o[i]*g}let l=0;for(let i=0;i<N;i++){l+=.3*(w[i]-l);o[i]+=l}
  let p=0;for(const x of o)p=Math.max(p,Math.abs(x));const g=.8/p;for(let i=0;i<N;i++)o[i]*=g;done(o)};
 if(!slow){for(;n<BARS;n++)bar(n);finish()}else{const step=()=>{bar(n++);n<BARS?setTimeout(step,14):finish()};step()}}
root.Tune={render,R:24000,CH,MEL};
})(typeof window==='undefined'?globalThis:window);
