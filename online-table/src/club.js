// Pickle Away groups: one Durable Object holds one group. © 2026 TrixOn Media. All rights reserved.
// Every change goes through act() in club-rules.js, which checks who is asking. Sign-in tickets are only kept as fingerprints.
import{DurableObject}from'cloudflare:workers';
import{No,UNDO,act,create,fill,join,stale,todayIn,view}from'./club-rules.js';
const YEAR=365*864e5,ABC='BCDFGHJKMNPQRTVWXYZ2346789';
export const code=n=>{let s='';while(s.length<n){const x=crypto.getRandomValues(new Uint8Array(1))[0];if(x<ABC.length*9)s+=ABC[x%ABC.length]}return s};
const print=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(s))))].map(b=>b.toString(16).padStart(2,'0')).join('');
const out=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});

export class Club extends DurableObject{
  constructor(ctx,env){super(ctx,env);ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'));
    ctx.blockConcurrencyWhile(async()=>{const g=await ctx.storage.get(['c','k','undo']);this.c=g.get('c')||null;this.k=g.get('k')||null;this.undo=g.get('undo')||null})}
  // k: {key: the join key, tok: {fingerprint: member}, one: {fingerprint: [member, last day it works]}}
  async keep(){await this.ctx.storage.put({c:this.c,k:this.k});const t=Date.now()+YEAR;if(!this.al||t-this.al>864e5){this.al=t;await this.ctx.storage.setAlarm(t)}}
  async alarm(){await this.wipe()}
  async wipe(){for(const w of this.ctx.getWebSockets())w.close(4001,'gone');this.c=this.k=this.undo=null;await this.ctx.storage.deleteAlarm();await this.ctx.storage.deleteAll()}
  see(id){const v=view(this.c,id);if(v&&!v.wait&&this.c.members.find(m=>m.id==id).r!='member')v.key=this.k.key;return v}
  all(){for(const w of this.ctx.getWebSockets()){const id=w.deserializeAttachment()?.id;if(!id)continue;const v=this.see(id);try{v?w.send(JSON.stringify({view:v})):w.close(4001,'gone')}catch(e){}}}
  async ticket(id){const t=crypto.randomUUID()+crypto.randomUUID(),f=await print(t);const mine=Object.keys(this.k.tok).filter(x=>this.k.tok[x]==id);if(mine.length>=8)delete this.k.tok[mine[0]];this.k.tok[f]=id;return t}
  slow(){const n=Date.now();if(!this.miss||n-this.miss.at>6e4)this.miss={at:n,n:0};return this.miss.n>=30}
  async fetch(q){const u=new URL(q.url);
    if(q.headers.get('Upgrade')=='websocket'){if(!this.c)return new Response('Gone',{status:404});if(this.ctx.getWebSockets().length>=600)return new Response('Busy',{status:429});const[a,b]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(b);b.serializeAttachment({});return new Response(null,{status:101,webSocket:a})}
    let o;try{o=JSON.parse(await q.text())}catch(e){return out({err:'Unreadable'},400)}
    if(!o||typeof o!='object')return out({err:'Unreadable'},400);
    try{return await this.answer(o,u.pathname.slice(1))}catch(e){if(e instanceof No)return out({err:e.message},409);console.error(e);return out({err:'Something went wrong. Please try again.'},500)}}
  async answer(o,name){
    if(o.t=='new'){if(this.c)return out({again:true},409);const c=create(o),id=c.members[0].id;this.c=c;this.k={key:code(8),tok:{},one:{}};const tok=await this.ticket(id);await this.keep();return out({code:name,tok,view:this.see(id)})}
    if(!this.c)return out({err:'That group isn’t there any more.',gone:true},404);
    const today=todayIn(this.c.g.tz);if(stale(this.c,today)){fill(this.c,today);await this.keep()}
    if(o.t=='peek'||o.t=='join'){if(this.slow())return out({err:'Too many tries. Wait a minute.'},429);if(o.key!==this.k.key){this.miss.n++;return out({err:'That invite link has been replaced. Ask your leader for a new one.'},403)}
      if(o.t=='peek')return out({n:this.c.g.n,by:this.c.members.find(m=>m.r=='leader')?.n||''});
      const c=structuredClone(this.c),m=join(c,o);this.c=c;const tok=await this.ticket(m.id);await this.keep();this.all();return out({tok,view:this.see(m.id)})}
    if(o.t=='peekin'||o.t=='signin'){if(this.slow())return out({err:'Too many tries. Wait a minute.'},429);const f=await print(o.k),one=this.k.one[f],m=one&&one[1]>=today&&this.c.members.find(m=>m.id==one[0]);if(!m){this.miss.n++;return out({err:'That sign-in link was already used or is too old. Ask your leader for a new one.'},403)}
      if(o.t=='peekin')return out({n:this.c.g.n,who:m.n});delete this.k.one[f];const tok=await this.ticket(m.id);await this.keep();return out({tok,view:this.see(m.id)})}
    const f=await print(o.tok),id=Object.hasOwn(this.k.tok,f)?this.k.tok[f]:'',me=this.c.members.find(m=>m.id==id);if(!me)return out({err:'You’re signed out of this group.',gone:true},401);
    if(o.t=='get')return out({view:this.see(id)});
    if(me.s!='in')return out({err:'The leader hasn’t let you in yet.'},403);
    if(o.t=='link'){const who=o.who?this.c.members.find(m=>m.id===o.who):me;if(!who||who.s!='in')return out({err:'They need to join first.'},409);if(who!=me&&(who.r=='leader'||me.r=='member'||who.r=='admin'&&me.r!='leader'))return out({err:'Only the leader can do that.'},403);
      for(const k in this.k.one)if(this.k.one[k][0]==who.id||this.k.one[k][1]<today)delete this.k.one[k];const k=code(12);this.k.one[await print(k)]=[who.id,new Date(Date.now()+(who==me?365:7)*864e5).toISOString().slice(0,10)];await this.keep();return out({k})}
    if(o.t=='newkey'){if(me.r=='member')return out({err:'Only the leader and admins can do that.'},403);this.k.key=code(8);await this.keep();this.all();return out({view:this.see(id),msg:'New invite link made. The old one no longer works.'})}
    if(o.t=='wipe'){if(me.r!='leader')return out({err:'Only the leader can delete the group.'},403);if(o.name!==this.c.g.n)return out({err:'Type the group name exactly to delete it.'},409);await this.wipe();return out({gone:true,msg:'Group deleted'})}
    if(o.t=='undo'){const z=this.undo;if(!z||z.by!=id||z.rev!=this.c.rev)return out({err:'The group has changed since then, so that can’t be undone.'},409);this.c={...z.c,chat:this.c.chat,rev:this.c.rev+1};this.undo=null;await this.ctx.storage.delete('undo');await this.keep();this.all();return out({view:this.see(id),msg:'Undone'})}
    if(o.t!='do')return out({err:'Update the page and try again.'},400);
    const c=structuredClone(this.c),msg=act(c,id,o.op,Date.now(),today),can=UNDO.has(o.op.t),chat=o.op.t=='say'||o.op.t=='unsay';
    const was=this.c;this.c=c;
    if(can){const{chat:_,...old}=was;this.undo={by:id,rev:c.rev,c:old};await this.ctx.storage.put('undo',this.undo)}else if(!chat&&this.undo){this.undo=null;await this.ctx.storage.delete('undo')}
    for(const k in this.k.tok)if(!c.members.some(m=>m.id==this.k.tok[k]))delete this.k.tok[k];for(const k in this.k.one)if(!c.members.some(m=>m.id==this.k.one[k][0]))delete this.k.one[k];
    await this.keep();this.all();return out({view:this.see(id),msg,undo:can})}
  async webSocketMessage(ws,raw){if(typeof raw!='string'||raw.length>400||ws.deserializeAttachment()?.id)return;let o;try{o=JSON.parse(raw)}catch(e){return ws.close(1003,'unreadable')}
    const f=await print(o?.tok),id=this.k&&Object.hasOwn(this.k.tok,f)&&this.k.tok[f];if(!id)return ws.close(4001,'gone');ws.serializeAttachment({id});ws.send(JSON.stringify({view:this.see(id)}))}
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
  const body=await q.text();if(body.length>6e4)return new Response('{"err":"Too big"}',{status:413,headers:cors});
  if(!m[1]){let t;try{t=JSON.parse(body).t}catch(e){}if(t!='new')return new Response('{"err":"Unreadable"}',{status:400,headers:cors})}else if(/"t"\s*:\s*"new"/.test(body)){try{if(JSON.parse(body).t=='new')return new Response('{"err":"Not found"}',{status:404,headers:cors})}catch(e){}}
  const c=m[1]||code(8),r=await at(c).fetch('https://club/'+c,{method:'POST',body}),h=new Headers(r.headers);for(const k in cors)h.set(k,cors[k]);return new Response(r.body,{status:r.status,headers:h})}
