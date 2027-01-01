// Pickle Away groups: one Durable Object holds one group. © 2026 TrixOn Media. All rights reserved.
// Every change goes through act() in club-rules.js, which checks who is asking. Sign-in tickets are only kept as fingerprints.
import{DurableObject}from'cloudflare:workers';
import{No,UNDO,act,clock,create,fill,full,guestName,isGuest,join,money,nice,owes,roundNow,seat,stale,todayIn,view}from'./club-rules.js';
import{newKeys,okSub,send}from'./push.js';
const YEAR=365*864e5,ABC='BCDFGHJKMNPQRTVWXYZ2346789';
export const code=n=>{let s='';while(s.length<n){const x=crypto.getRandomValues(new Uint8Array(1))[0];if(x<ABC.length*9)s+=ABC[x%ABC.length]}return s};
const print=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(s))))].map(b=>b.toString(16).padStart(2,'0')).join('');
const out=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});

export class Club extends DurableObject{
  constructor(ctx,env){super(ctx,env);ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'));
    ctx.blockConcurrencyWhile(async()=>{const g=await ctx.storage.get(['c','k','undo']);this.c=g.get('c')||null;this.k=g.get('k')||null;this.undo=g.get('undo')||null})}
  // k: {key: the join key, tok: {fingerprint: member}, one: {fingerprint: [member, last day it works, 1 if made while setting up an iPhone]}, push: {fingerprint of the device's ticket: {id, sub, on: which alerts}}}
  async keep(){await this.ctx.storage.put({c:this.c,k:this.k});const t=Date.now()+YEAR;if(!this.al||t-this.al>864e5){this.al=t;await this.ctx.storage.setAlarm(t)}}
  async alarm(){await this.wipe()}
  async wipe(){for(const w of this.ctx.getWebSockets())w.close(4001,'gone');this.c=this.k=this.undo=null;await this.ctx.storage.deleteAlarm();await this.ctx.storage.deleteAll()}
  see(id){const v=view(this.c,id);if(v&&!v.wait&&this.c.members.find(m=>m.id==id).r!='member'){v.key=this.k.key;v.buzz=[...new Set(Object.values(this.k.push||{}).filter(p=>p.on.news).map(p=>p.id))]}return v}
  all(){for(const w of this.ctx.getWebSockets()){const id=w.deserializeAttachment()?.id;if(!id)continue;const v=this.see(id);try{v?w.send(JSON.stringify({view:v})):w.close(4001,'gone')}catch(e){}}}
  async ticket(id){const t=crypto.randomUUID()+crypto.randomUUID(),f=await print(t);const mine=Object.keys(this.k.tok).filter(x=>this.k.tok[x]==id);if(mine.length>=8){delete this.k.tok[mine[0]];delete this.k.push?.[mine[0]]}this.k.tok[f]=id;return t}
  // One extra object, not a group, holds the key that signs alerts, and sends them. Groups hand it up to 40 at a time.
  async keys(){let v=await this.ctx.storage.get('vapid');if(!v){v=await newKeys();await this.ctx.storage.put('vapid',v)}return v}
  async pushKey(){return(await this.keys()).pub}
  async post(l){const v=await this.keys();return Promise.all(l.map(async([sub,msg])=>{try{return await send(v,sub,msg)}catch(e){return 0}}))}
  get mail(){return this.env.CLUB.get(this.env.CLUB.idFromName('push-keys'))}
  // l: [who, which kind of alert, title, words, the screen it opens]
  async alert(l){const P=this.k?.push;if(!P||!l.length)return[];const go=[];for(const[id,kind,title,body,tab]of l)for(const f in P)if(P[f].id==id&&(kind=='test'||P[f].on[kind]))go.push([f,P[f].sub,{title,body:body.slice(0,240),tab,code:this.name}]);
    const all=[];for(let i=0;i<go.length&&i<600;i+=40){const part=go.slice(i,i+40),got=await this.mail.post(part.map(([,sub,m])=>[sub,m]));got.forEach((s,j)=>all.push([part[j],s]))}
    let gone=false;for(const[[f,sub],s]of all)if((s==404||s==410)&&this.k?.push?.[f]?.sub.endpoint==sub.endpoint){delete this.k.push[f];gone=true}if(gone)await this.keep();return all.map(x=>x[1])}
  // What just happened that somebody would want to hear about.
  news(was,c,id,op){const l=[],n=x=>c.members.find(m=>m.id==x)?.n||'Someone',g=c.g.n,at=s=>`${full(s.d)}, ${clock(s.a)}, ${s.p}`,old=new Set(was.msgs.map(m=>m.id)),W=new Map(was.ses.map(s=>[s.id,s]));
    for(const m of c.msgs)if(!old.has(m.id)){if(m.rr){const s=c.ses.find(s=>s.id==m.rr);for(const to of m.to)l.push([to,'news',`Round robin, ${full(s.d)}, ${clock(s.a)}`,(seat(c,s,roundNow(s.rr),to)||m.t)+`. ${g}`,'rr-'+s.id]);continue}const s=m.sid&&c.ses.find(s=>s.id==m.sid);for(const to of m.to)l.push(m.k=='need'?[to,'ask',`${n(m.by)} needs ${m.need} more`,(s?at(s):`${m.when}, ${m.where}`)+(m.t?'. '+m.t:''),'ask']:[to,'news',g,m.t,'sched'])}
    if(op.t=='courtAsk'){const q=c.reqs[0];for(const m of c.members)if(m.r!='member'&&m.id!=id)l.push([m.id,'news',`${n(id)} asked for a new court`,`${q.n}, ${q.addr}. ${g}`,'places'])}
    if(op.t=='say'){const x=c.chat[c.chat.length-1];for(const m of c.members)if(m.id!=id&&m.s=='in')l.push([m.id,'chat',`${n(id)}, ${g}`,x.t||'Sent a photo','chat'])}
    if(op.t=='yes'){const m=c.msgs.find(m=>m.id===op.id),b=was.msgs.find(m=>m.id===op.id);if(m&&!b.yes.includes(id))l.push([m.by,'ask',`${n(id)} can play`,m.sid?at(c.ses.find(s=>s.id==m.sid)):`${m.when}, ${m.where}`,'ask'])}
    if(op.t=='fee'||op.t=='feeTell'){const f=op.t=='fee'?c.fees[0]:c.fees.find(f=>f.id===op.id);for(const x of f.to)if(x!=id&&!f.paid[x]&&!f.said[x])l.push([x,'news',`${op.t=='fee'?'':'Reminder: '}${money(owes(f,x))} for ${f.n}`,`${g}${f.due?'. Due '+nice(f.due):''}. Tap to see how to pay.`,'fees'])}
    if(op.t=='feeSaid'&&op.on){const f=c.fees.find(f=>f.id===op.id);if(f.by!=id)l.push([f.by,'news',`${n(id)} says they paid`,`${money(owes(f,id))} for ${f.n}. Check it came in, then mark it paid.`,'fees'])}
    // On the river nobody knows their next court until the scores are in, so each player hears where to go.
    if(op.t=='score'||op.t=='next'){const s=c.ses.find(s=>s.id===op.id),r=s.rr,i=r.r.length-1,b=W.get(s.id)?.rr;if(r.how=='river'&&r.buzz&&i&&JSON.stringify(b?.r[i])!=JSON.stringify(r.r[i]))for(const x of r.on)if(x!=id&&!isGuest(x)&&s.in.includes(x))l.push([x,'news',`Round ${i+1} is ready`,seat(c,s,i,x),'rr-'+s.id])}
    for(const s of c.ses){const b=W.get(s.id);if(b?.w.length)for(const x of s.in)if(x!=id&&b.w.includes(x))isGuest(x)?s.g?.[x]&&s.g[x].by!=id&&l.push([s.g[x].by,'news',guestName(c,s,x)+' is in! A spot opened up',at(s),'sched']):l.push([x,'news','You’re in! A spot opened up',at(s),'sched'])}return l}
  // Photos are kept one to a slot, next to the group. Once no chat message shows a photo, it's erased.
  async sweep(was,c){const on=new Set(c.chat.map(x=>x.pic?.id)),off=was.chat.filter(x=>x.pic&&!on.has(x.pic.id)).map(x=>'pic:'+x.pic.id);for(let i=0;i<off.length;i+=100)await this.ctx.storage.delete(off.slice(i,i+100))}
  slow(){const n=Date.now();if(!this.miss||n-this.miss.at>6e4)this.miss={at:n,n:0};return this.miss.n>=30}
  async fetch(q){const u=new URL(q.url);this.name=u.pathname.split('/').pop();
    if(q.headers.get('Upgrade')=='websocket'){if(!this.c)return new Response('Gone',{status:404});if(this.ctx.getWebSockets().length>=600)return new Response('Busy',{status:429});const[a,b]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(b);b.serializeAttachment({});return new Response(null,{status:101,webSocket:a})}
    let o;const raw=await q.text();try{o=JSON.parse(raw)}catch(e){return out({err:'Unreadable'},400)}
    if(raw.length>6e4&&o?.t!='photo')return out({err:'Too big'},413);
    if(!o||typeof o!='object')return out({err:'Unreadable'},400);
    try{return await this.answer(o,u.pathname.slice(1))}catch(e){if(e instanceof No)return out({err:e.message},409);console.error(e);return out({err:'Something went wrong. Please try again.'},500)}}
  async answer(o,name){
    if(o.t=='new'){if(this.c)return out({again:true},409);const c=create(o),id=c.members[0].id;this.c=c;this.k={key:code(8),tok:{},one:{}};const tok=await this.ticket(id);await this.keep();return out({code:name,tok,view:this.see(id)})}
    if(!this.c)return out({err:'That group isn’t there any more.',gone:true},404);
    const today=todayIn(this.c.g.tz);if(stale(this.c,today)){fill(this.c,today);await this.keep()}
    if(o.t=='peek'||o.t=='join'){if(this.slow())return out({err:'Too many tries. Wait a minute.'},429);if(o.key!==this.k.key){this.miss.n++;return out({err:'That invite link has been replaced. Ask your leader for a new one.'},403)}
      if(o.t=='peek')return out({n:this.c.g.n,by:this.c.members.find(m=>m.r=='leader')?.n||''});
      const c=structuredClone(this.c),m=join(c,o);this.c=c;const tok=await this.ticket(m.id);await this.keep();this.all();if(m.s=='wait')this.ctx.waitUntil(this.alert(c.members.filter(x=>x.r!='member').map(x=>[x.id,'news',m.n+' wants to join',this.c.g.n+'. Open Members to let them in.','people'])));return out({tok,view:this.see(m.id)})}
    if(o.t=='peekin'||o.t=='signin'||o.t=='notme'){if(this.slow())return out({err:'Too many tries. Wait a minute.'},429);const f=await print(o.k),one=this.k.one[f],m=one&&one[1]>=today&&this.c.members.find(m=>m.id==one[0]);if(!m){this.miss.n++;return out({err:'That sign-in link was already used or is too old. Ask your leader for a new one.'},403)}
      if(o.t=='peekin')return out({n:this.c.g.n,who:m.n});delete this.k.one[f];
      // Someone who was sent another person's private link by mistake: use it up and give them the ordinary invite.
      if(o.t=='notme'){await this.keep();return out({key:this.k.key})}
      const tok=await this.ticket(m.id);await this.keep();return out({tok,view:this.see(m.id)})}
    const f=await print(o.tok),id=Object.hasOwn(this.k.tok,f)?this.k.tok[f]:'',me=this.c.members.find(m=>m.id==id);if(!me)return out({err:'You’re signed out of this group.',gone:true},401);
    const alerts=()=>this.k.push?.[f]?{on:this.k.push[f].on,end:this.k.push[f].sub.endpoint}:null;
    if(o.t=='get')return out({view:this.see(id),alerts:alerts(),devices:Object.values(this.k.tok).filter(x=>x==id).length});
    if(me.s!='in')return out({err:'The leader hasn’t let you in yet.'},403);
    if(o.t=='link'){const who=o.who?this.c.members.find(m=>m.id===o.who):me;if(!who||who.s!='in')return out({err:'They need to join first.'},409);if(who!=me&&(who.r=='leader'||me.r=='member'||who.r=='admin'&&me.r!='leader'))return out({err:'Only the leader can do that.'},403);
      const quick=o.quick&&who==me?1:0;for(const k in this.k.one)if(this.k.one[k][0]==who.id&&(this.k.one[k][2]||0)==quick||this.k.one[k][1]<today)delete this.k.one[k];const k=code(12);this.k.one[await print(k)]=[who.id,new Date(Date.now()+(quick?1:who==me?365:7)*864e5).toISOString().slice(0,10),quick];await this.keep();return out({k})}
    if(o.t=='signout'){for(const x in this.k.tok)if(x!=f&&this.k.tok[x]==id){delete this.k.tok[x];delete this.k.push?.[x]}for(const k in this.k.one)if(this.k.one[k][0]==id)delete this.k.one[k];for(const w of this.ctx.getWebSockets()){const a=w.deserializeAttachment();if(a?.id==id&&a.f!=f)w.close(4001,'gone')}await this.keep();return out({devices:1,msg:'Every other phone and computer is signed out of your name'})}
    if(o.t=='pushkey')return out({pub:await this.mail.pushKey()});
    if(o.t=='push'){if(!o.sub){if(this.k.push)delete this.k.push[f]}else{if(!okSub(o.sub))return out({err:'This browser’s alerts aren’t supported yet.'},409);const{endpoint,keys:{p256dh,auth}}=o.sub,on={};for(const x of['ask','news','chat'])on[x]=!!o.on?.[x];this.k.push??={};for(const x in this.k.push)if(this.k.push[x].sub.endpoint==endpoint)delete this.k.push[x];this.k.push[f]={id,sub:{endpoint,keys:{p256dh,auth}},on}}await this.keep();return out({alerts:alerts()})}
    if(o.t=='testpush'){const p=this.k.push?.[f];if(!p)return out({err:'Turn alerts on first.'},409);if(Date.now()-(this.tested||0)<4000)return out({err:'One was just sent. Give it a few seconds.'},429);this.tested=Date.now();const[s]=await this.mail.post([[p.sub,{title:'Pickle Away alerts are on',body:this.c.g.n+'. This is what an alert looks like.',tab:'sched',code:name}]]);return s>=200&&s<300?out({msg:'Sent. It should show up in a few seconds.'}):out({err:`The alert service said no (${s||'no answer'}). Turn alerts off and on again.`},409)}
    if(o.t=='newkey'){if(me.r=='member')return out({err:'Only the leader and admins can do that.'},403);this.k.key=code(8);await this.keep();this.all();return out({view:this.see(id),msg:'New invite link made. The old one no longer works.'})}
    if(o.t=='wipe'){if(me.r!='leader')return out({err:'Only the leader can delete the group.'},403);if(o.name!==this.c.g.n)return out({err:'Type the group name exactly to delete it.'},409);await this.wipe();return out({gone:true,msg:'Group deleted'})}
    if(o.t=='undo'){const z=this.undo;if(!z||z.by!=id||z.rev!=this.c.rev)return out({err:'The group has changed since then, so that can’t be undone.'},409);this.c={...z.c,chat:this.c.chat,rev:this.c.rev+1};this.undo=null;await this.ctx.storage.delete('undo');await this.keep();this.all();return out({view:this.see(id),msg:'Undone'})}
    if(o.t=='pic'){const x=this.c.chat.find(x=>x.pic&&x.pic.id===o.id),b=x&&await this.ctx.storage.get('pic:'+x.pic.id);return b?new Response(b,{headers:{'Content-Type':'image/jpeg','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}}):out({err:'That photo is gone'},404)}
    let pic=null;if(o.t=='photo'){let b;try{b=Uint8Array.from(atob(o.data),x=>x.charCodeAt(0))}catch(e){}if(!b||b.length>8e5||b[0]!=255||b[1]!=216||b[2]!=255)return out({err:'That photo couldn’t be used. Try another one.'},409);
      pic={id:code(16),b};o={t:'do',op:{t:'say',text:o.text,pic:{id:pic.id,w:o.w,h:o.h}}}}else if(o.op)delete o.op.pic;
    if(o.t!='do')return out({err:'Update the page and try again.'},400);
    const c=structuredClone(this.c),msg=act(c,id,o.op,Date.now(),today),can=UNDO.has(o.op.t),chat=o.op.t=='say'||o.op.t=='unsay';
    if(pic)await this.ctx.storage.put('pic:'+pic.id,pic.b);const was=this.c;this.c=c;
    if(can){const{chat:_,...old}=was;this.undo={by:id,rev:c.rev,c:old};await this.ctx.storage.put('undo',this.undo)}else if(!chat&&this.undo){this.undo=null;await this.ctx.storage.delete('undo')}
    for(const k in this.k.tok)if(!c.members.some(m=>m.id==this.k.tok[k]))delete this.k.tok[k];for(const k in this.k.push||{})if(!this.k.tok[k])delete this.k.push[k];for(const k in this.k.one)if(!c.members.some(m=>m.id==this.k.one[k][0]))delete this.k.one[k];
    await this.sweep(was,c);await this.keep();this.all();this.ctx.waitUntil(this.alert(this.news(was,c,id,o.op)));return out({view:this.see(id),msg,undo:can})}
  async webSocketMessage(ws,raw){if(typeof raw!='string'||raw.length>400||ws.deserializeAttachment()?.id)return;let o;try{o=JSON.parse(raw)}catch(e){return ws.close(1003,'unreadable')}
    const f=await print(o?.tok),id=this.k&&Object.hasOwn(this.k.tok,f)&&this.k.tok[f];if(!id)return ws.close(4001,'gone');ws.serializeAttachment({id,f});ws.send(JSON.stringify({view:this.see(id)}))}
  webSocketClose(ws,c){try{ws.close(c>=1000&&c<5000&&![1004,1005,1006,1015].includes(c)?c:1000)}catch(e){}}
  webSocketError(ws){this.webSocketClose(ws,1000)}
}

// The web address of the groups: POST /club makes one, POST /club/CODE asks it something, and /club/CODE as a WebSocket hears every change.
export async function club(q,env,ok){
  const o=q.headers.get('Origin');if(!ok(o))return new Response('Not allowed',{status:403});
  const m=new URL(q.url).pathname.match(/^\/club(?:\/([A-Z0-9]{8}))?$/),cors={'Access-Control-Allow-Origin':o,'Vary':'Origin'};if(!m)return new Response('Not found',{status:404,headers:cors});
  const at=c=>env.CLUB.get(env.CLUB.idFromName(c));
  if(q.headers.get('Upgrade')=='websocket')return m[1]?at(m[1]).fetch(q):new Response('Not found',{status:404});
  if(q.method=='OPTIONS')return new Response(null,{status:204,headers:{...cors,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400'}});
  if(q.method!='POST')return new Response('Not found',{status:404,headers:cors});
  const body=await q.text();if(body.length>(new URL(q.url).searchParams.has('photo')?1.2e6:6e4))return new Response('{"err":"Too big"}',{status:413,headers:cors});
  if(!m[1]){let t;try{t=JSON.parse(body).t}catch(e){}if(t!='new')return new Response('{"err":"Unreadable"}',{status:400,headers:cors})}else if(/"t"\s*:\s*"new"/.test(body)){try{if(JSON.parse(body).t=='new')return new Response('{"err":"Not found"}',{status:404,headers:cors})}catch(e){}}
  const c=m[1]||code(8),r=await at(c).fetch('https://club/'+c,{method:'POST',body}),h=new Headers(r.headers);for(const k in cors)h.set(k,cors[k]);return new Response(r.body,{status:r.status,headers:h})}
