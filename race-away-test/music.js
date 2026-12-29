/* Race Away: "Checkered Shuffle", an original tune. (c) 2026 TrixOn Games. All rights reserved. The page plays it from this score, so there is no recording to download. */
(root=>{
const BPM=126,BARS=24,BEAT=60/BPM,hz=m=>440*2**((m-69)/12);
// a 12 bar shuffle in G. chords: bass note, then the strummed notes
const G=[43,55,59,62,65],C=[48,55,58,60,64],D=[50,57,60,62,66];
const CH=[G,C,G,G,C,C,G,G,D,C,G,D,G,C,G,G,C,C,G,G,D,C,G,G];
// melody: beat, length, note, for each of 12 bars
const M12=[[[0,.5,67],[.5,.5,71],[1,.5,74],[1.5,1,76],[3,.8,74]],[[0,.5,72],[.5,.5,76],[1,.5,79],[1.5,1.4,76]],[[0,.5,74],[.5,.5,71],[1,1,67],[2.5,.5,70],[3,.8,71]],[[.5,.5,74],[1,.5,76],[1.5,1.6,74]],
[[0,.5,72],[.5,.5,76],[1,.5,79],[1.5,1,81],[3,.8,79]],[[0,1,76],[1,.5,75],[1.5,1.4,72]],[[0,.5,67],[.5,.5,71],[1,.5,74],[1.5,1,76],[3,.8,74]],[[.5,.5,71],[1,.5,69],[1.5,1.6,67]],
[[0,1,74],[1,.5,78],[1.5,.5,81],[2,1.4,78]],[[0,1,76],[1,.5,79],[1.5,.5,76],[2,1.4,72]],[[0,.5,71],[.5,.5,74],[1,.5,71],[1.5,1.6,67]],[[0,.5,69],[1,.5,72],[2,.5,74],[2.5,1,78]]];
const MEL=[...M12,...M12];
function render(R,done,slow){const N=Math.round(BARS*4*BEAT*R),o=new Float32Array(N);let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647*2-1;
 const sw=b=>{const f=b%1;return Math.floor(b)+(Math.abs(f-.5)<.01?.66:f)},at=(bar,b)=>Math.round((bar*4+sw(b))*BEAT*R),add=(i,v)=>{o[i%N]+=v};
 const pluck=(s,m,v,d,br=.5)=>{const T=R/hz(m),p=Math.round(T),b=new Float32Array(p),r=(p-.5)/T;let z=0,mean=0;for(let i=0;i<p;i++){z+=br*(rnd()-z);b[i]=z;mean+=z/p}for(let i=0;i<p;i++)b[i]-=mean;
  // a plucked string, read back at the exact speed that puts it in tune
  const L=Math.round(d*R),M=Math.ceil(L*r)+3,y=new Float32Array(M),k=.996-.0009*(m-48)/12;for(let i=0;i<M;i++){const a=i%p,x=b[a];b[a]=(x+b[(i+1)%p])*.5*k;y[i]=x}
  for(let i=0;i<L;i++){const q=i*r,a=q|0,x=y[a]+(y[a+1]-y[a])*(q-a);add(s+i,x*v*Math.min(1,i/70)*Math.min(1,(L-i)/900))}};
 const whistle=(s,m,d,v)=>{const f=hz(m),L=Math.round((d+.07)*R);let ph=0;for(let i=0;i<L;i++){const t=i/R,e=Math.min(1,t/.05)*Math.min(1,(L-i)/R/.09),vb=Math.min(1,Math.max(0,t-.18)*5);ph+=2*Math.PI*f*(1+.0055*vb*Math.sin(t*34)-.018*Math.exp(-t*38))/R;add(s+i,(Math.sin(ph)+.1*Math.sin(2*ph)+.012*rnd())*v*e)}};
 const bell=(s,m,v)=>{const f=hz(m),L=Math.round(1.3*R);for(let i=0;i<L;i++){const t=i/R,w=2*Math.PI*f*t;add(s+i,v*Math.min(1,i/30)*(Math.sin(w)*Math.exp(-t*3.6)+.32*Math.sin(w*3.01)*Math.exp(-t*9)+.1*Math.sin(w*6.1)*Math.exp(-t*20)))}};
 const bass=(s,m,d,v)=>{const f=hz(m),L=Math.round(d*R);for(let i=0;i<L;i++){const t=i/R,w=2*Math.PI*f*t;add(s+i,v*Math.min(1,i/150)*Math.min(1,(L-i)/700)*Math.exp(-t*2.1)*(Math.sin(w)+.35*Math.sin(2*w)+.1*Math.sin(3*w)))}};
 const brush=(s,v,d)=>{const L=Math.round(d*R);let l=0;for(let i=0;i<L;i++){const x=rnd();l+=.35*(x-l);add(s+i,(x-l)*v*Math.min(1,i/90)*Math.exp(-i/R*28))}};
 function bar(n){const k=n%12,c=CH[n],second=n>=12;
  // a rolling bass and a light strum, with the tune on top: whistled first, then picked with little bells
  [0,4,7,9].forEach((s,i)=>bass(at(n,i),c[0]+s-(c[0]+s>54?12:0),BEAT*.9,.27));
  for(const b of[.5,1.5,2.5,3.5])c.slice(1).forEach((m,i)=>pluck(at(n,b)+i*Math.round(R*.008),m+12*(m<57),.13,.34,.5));
  brush(at(n,1),.05,.14);brush(at(n,3),.055,.14);for(const b of[0,.5,1.5,2,2.5,3.5])brush(at(n,b),.02,.06);
  for(const[b,d,m]of MEL[n]){if(second){pluck(at(n,b),m,.4,.9,.62);bell(at(n,b),m+12,.045)}else{whistle(at(n,b),m+12,d*BEAT*.9,.045);pluck(at(n,b),m,.22,.7,.6)}}}
 let n=0;const finish=()=>{let l=o[N-1],l2=l;for(let i=0;i<N;i++){l+=.72*(o[i]-l);l2+=.72*(l-l2);o[i]=l2}let p=0;for(const x of o)p=Math.max(p,Math.abs(x));const g=.85/p;for(let i=0;i<N;i++)o[i]*=g;done(o)};
 if(!slow){for(;n<BARS;n++)bar(n);finish()}else{const step=()=>{bar(n++);n<BARS?setTimeout(step,14):finish()};step()}}
root.Tune={render,R:24000};
})(typeof window==='undefined'?globalThis:window);
