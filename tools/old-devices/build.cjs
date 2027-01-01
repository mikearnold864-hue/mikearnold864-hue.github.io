// Makes an old.html beside each game's index.html, for phones and tablets with an older browser.
// index.html stays the real game; never edit old.html by hand. Run after any game changes:  cd tools/old-devices && npm i && node build.cjs
const fs=require('fs'),path=require('path'),es=require('esbuild'),pc=require('postcss'),sharp=require('sharp'),ROOT=path.join(__dirname,'../..');
const T=['safari11','chrome61'],SNIP='<script>/* older browsers get old.html */if((![].at||!window.structuredClone)&&!/old\.html/.test(location.pathname))location.replace("old.html"+location.search+location.hash)</script>';
// small corrections for one game, only in its older-device copy
const MAIL='#stamps svg{flex:0 1 auto;width:21px;height:26px}',EXTRA={'mail-away-test':MAIL,'mail-away-new-test':MAIL};
const only=process.argv.slice(2),AR={},CQ={};
const js=(c,n,mod)=>{const r=es.transformSync(c,{target:T,minifyWhitespace:true,charset:'utf8',legalComments:'inline',supported:{'dynamic-import':true,'import-meta':true},loader:'js',...(mod?{format:'esm'}:{})});r.warnings.forEach(w=>console.log('  note',n,w.text,w.location&&w.location.line));return r.code};
// :is(a,b) written out in full
const is=s=>{for(let g=0;g<30;g++){const i=s.search(/:(is|where)\(/);if(i<0)return s;let j=s.indexOf('(',i),d=1,k=j+1;for(;d;k++){if(s[k]=='(')d++;if(s[k]==')')d--}const parts=pc.list.comma(s.slice(j+1,k-1));let a=0,b=s.length;{let q=0;for(let x=0;x<i;x++){if('(['.includes(s[x]))q++;if(')]'.includes(s[x]))q--;if(s[x]==','&&!q)a=x+1}q=0;for(let x=k;x<s.length;x++){if('(['.includes(s[x]))q++;if(')]'.includes(s[x]))q--;if(s[x]==','&&!q){b=x;break}}}const pre=s.slice(a,i),post=s.slice(k,b);s=s.slice(0,a)+parts.map(p=>/^[a-z]/i.test(p)&&/[\w\])]$/.test(pre)?pre.replace(/([^\s>+~]*)$/,p+'$1')+post:pre+p+post).join(',')+s.slice(b)}return s};
function css(c,D){const root=pc.parse(es.transformSync(c,{loader:'css',target:T,charset:'utf8'}).code),flex=new Map();
 root.walkRules(r=>{if(r.parent.type=='atrule'&&/keyframes/.test(r.parent.name))return;r.selector=is(r.selector);
  if(/:has\(/.test(r.selector)){const k=pc.list.comma(r.selector).filter(s=>!/:has\(/.test(s));if(k.length)r.selector=k.join(',');else return r.remove()}
  if(/:focus-visible/.test(r.selector)){const k=pc.list.comma(r.selector).filter(s=>!/:focus-visible/.test(s));if(k.length)r.selector=k.join(',');else return r.remove()}
  let dis,dir,gap,ord;r.walkDecls(d=>{if(d.prop=='display')dis=d.value;if(d.prop=='flex-direction')dir=d.value;if(d.prop=='flex-flow')dir=d.value.split(' ')[0];if(['gap','row-gap','column-gap'].includes(d.prop))gap=d.value;
   if(d.prop=='aspect-ratio'){const v=d.value.replace('!important','').trim(),m=v.match(/^([\d.]+)(?:\s*\/\s*([\d.]+))?$/);if(m)D.ar.push([r.selector,+(m[1]/(m[2]||1)).toFixed(4)])}
   if(d.prop=='container-type'||d.prop=='container'){if(d.prop=='container-type'||/\/\s*(size|inline)/.test(d.value))D.cq.push(r.selector)}if(/color-mix/.test(d.value))d.remove()});
  // letters with an outline behind them: older browsers draw the outline on top, so use soft copies instead
  {let po,st;r.walkDecls(d=>{if(d.prop=='paint-order')po=d;if(d.prop=='-webkit-text-stroke')st=d});if(po&&st){const m=st.value.match(/^([\d.]+)px\s+(.+)$/);if(m){const n=Math.min(6,m[1]/2),v=[];for(const k of[n,n/2])for(let a=0;a<12;a++)v.push(`${(Math.cos(a/6*Math.PI)*k).toFixed(1)}px ${(Math.sin(a/6*Math.PI)*k).toFixed(1)}px 0 ${m[2]}`);st.replaceWith({prop:'text-shadow',value:v.join(',')})}}r.walkDecls('-webkit-text-stroke-width',d=>d.remove())}
  for(const s of pc.list.comma(r.selector)){const f=flex.get(s)||{};if(dis)f.flex=/flex/.test(dis);if(dir)f.dir=dir;flex.set(s,f);
   if((gap||dir||dis)&&f.flex){if(gap)f.gap=gap;if(!f.gap||/::/.test(s))continue;const g=f.gap.split(/\s+(?![^(]*\))/),col=/column/.test(f.dir||'')||0,rev=/reverse/.test(f.dir||''),v=col?g[0]:g[1]||g[0];const n=pc.rule({selector:`.nogap ${s.replace(/^(html|:root)\b/,'')}>*+*`,source:r.source});n.append({prop:col?(rev?'margin-bottom':'margin-top'):(rev?'margin-right':'margin-left'),value:v});if(dir||dis)n.append({prop:col?'margin-left':'margin-top',value:'0'});(r._after=r._after||[]).push(n)}}});
 root.walkRules(r=>{if(r._after){let p=r;for(const n of r._after){p.after(n);p=n}delete r._after}});return root.toString()}
(async()=>{
 const faces=path.join(ROOT,'old/faces');
 for(const g of fs.readdirSync(ROOT).filter(d=>/-test$/.test(d)&&fs.existsSync(path.join(ROOT,d,'index.html'))&&(!only.length||only.includes(d)))){
  const dir=path.join(ROOT,g),f=path.join(dir,'index.html');let t=fs.readFileSync(f,'utf8');console.log(g);
  for(const s of['faces','faces/cut','faces/back']){const p=path.join(dir,s);if(fs.existsSync(p)){fs.mkdirSync(path.join(ROOT,'old',s),{recursive:true});for(const n of fs.readdirSync(p).filter(n=>/\.webp$/.test(n))){const o=path.join(ROOT,'old',s,n.replace('.webp','.png'));if(!fs.existsSync(o))await sharp(path.join(p,n)).resize(256,256,{fit:'inside'}).png({palette:true,quality:90}).toFile(o)}}}
  for(const n of fs.readdirSync(dir).filter(n=>/\.webp$/.test(n)))await sharp(path.join(dir,n)).png({palette:true}).toFile(path.join(dir,n.replace('.webp','.png')));
  if(!t.includes(SNIP)){t=t.replace(/<script>\/\* older browsers get old\.html \*\/[\s\S]*?<\/script>/,'').replace(/<meta charset="?utf-8"?>/i,m=>m+SNIP);if(!t.includes(SNIP))throw g+': no charset tag';fs.writeFileSync(f,t)}
  const files=fs.readdirSync(dir).filter(n=>/\.js$/.test(n)&&!/^(sw|three\.min)\.js$|\.old\.js$/.test(n));
  const D={ar:[],cq:[]},img=async s=>{const L=[...new Set(s.match(/data:image\/webp;base64,[A-Za-z0-9+\/=]+/g)||[])];for(const u of L)s=s.split(u).join('data:image/png;base64,'+(await sharp(Buffer.from(u.split(',')[1],'base64')).png({palette:true}).toBuffer()).toString('base64'));return s};
  const ref=s=>{s=s.replace(/(["'`(])(?:\.\/)?faces\//g,'$1/old/faces/').replace(/\.webp/g,'.png');for(const n of files)s=s.replace(new RegExp(`(["'\`/])${n.replace(/\./g,'\\.')}(?=["'\`?])`,'g'),'$1'+n.replace('.js','.old.js'));return s};
  for(const n of files){const c=fs.readFileSync(path.join(dir,n),'utf8');fs.writeFileSync(path.join(dir,n.replace('.js','.old.js')),ref(await img(js(c,n,/^\s*(import|export)\b/m.test(c)))))}
  let o=await img(t.replace(SNIP,'<!--OLD-->'));
  o=o.replace(/<style([^>]*)>([\s\S]*?)<\/style>/g,(m,a,c)=>`<style${a}>${css(c,D)}</style>`);
  for(const n of fs.readdirSync(dir).filter(n=>/\.css$/.test(n)&&!/\.old\.css$/.test(n)))o=o.replace(new RegExp(`<link[^>]*href="${n.replace('.','\\.')}"[^>]*>`),()=>`<style>${css(fs.readFileSync(path.join(dir,n),'utf8'),D)}</style>`);
  o=o.replace(/<script((?![^>]*\bsrc=)[^>]*)>([\s\S]*?)<\/script>/g,(m,a,c)=>/json/.test(a)?m:`<script${a}>${js(c,g,/module/.test(a)).replace(/<\/script/g,'<\\/script')}</script>`);
  o=ref(o).replace('<!--OLD-->',()=>`<script>OLD_AR=${JSON.stringify(D.ar)};OLD_CQ=${JSON.stringify([...new Set(D.cq)])}</script><script src="/old/old.js"></script>`);
  // old.js comes first of all; the looks are adjusted again once they have all been read
  const i=o.lastIndexOf('</style>');const h=o.search(/<\/head>/i);const at=i>0&&(h<0||i<h||1)?i+8:h;o=o.slice(0,at)+(EXTRA[g]?`<style>${EXTRA[g]}</style>`:'')+'<script>oldCss()</script>'+o.slice(at);
  fs.writeFileSync(path.join(dir,'old.html'),o)}
})().catch(e=>{console.error(e);process.exit(1)});
