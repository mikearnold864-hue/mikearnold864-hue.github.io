// Pictures attached to feedback. © 2026 TrixOn Media. All rights reserved.
// People send these before they've joined anything, so there's no sign-in. What keeps it safe: small JPEGs only, a few per
// person and per day, a limit on how many are kept, and links too long to guess. Each one is erased after KEEP days.
import{DurableObject}from'cloudflare:workers';
import{code}from'./club.js';
const DAY=864e5,KEEP=90,MOST=300,PER_DAY=60,PER_HOUR=6,PATH='/feedback-picture';
const say=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});

export class Shots extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.who=new Map; // who sent lately: only in memory, never stored
    ctx.blockConcurrencyWhile(async()=>{this.at=await ctx.storage.get('at')||{};this.day=await ctx.storage.get('day')||{d:0,n:0}})}
  async fetch(q){const now=Date.now();
    if(q.method=='GET'){const id=new URL(q.url).pathname.slice(1),b=Object.hasOwn(this.at,id)&&this.at[id]>now-KEEP*DAY&&await this.ctx.storage.get('pic:'+id);
      return b?new Response(b,{headers:{'Content-Type':'image/jpeg'}}):new Response(`This picture isn’t here. Feedback pictures are erased after ${KEEP} days.`,{status:404,headers:{'Content-Type':'text/plain; charset=utf-8'}})}
    let b;try{b=Uint8Array.from(atob(JSON.parse(await q.text()).data),x=>x.charCodeAt(0))}catch(e){}
    if(!b||b.length>8e5||b[0]!=255||b[1]!=216||b[2]!=255)return say({err:'That picture couldn’t be used.'},409);
    const ip=q.headers.get('X-Who'),d=Math.floor(now/DAY);for(const[k,l]of this.who)if(l.at(-1)<now-36e5)this.who.delete(k);
    const mine=(this.who.get(ip)||[]).filter(t=>t>now-36e5),n=this.day.d==d?this.day.n:0;
    if(mine.length>=PER_HOUR||n>=PER_DAY||Object.keys(this.at).length>=MOST)return say({err:'Too many pictures right now.'},429);
    const id=code(24);this.who.set(ip,[...mine,now]);this.day={d,n:n+1};this.at[id]=now;
    try{await this.ctx.storage.put({['pic:'+id]:b,at:this.at,day:this.day})}catch(e){delete this.at[id];return say({err:'That picture couldn’t be saved.'},503)}
    if(await this.ctx.storage.getAlarm()==null)await this.ctx.storage.setAlarm(now+KEEP*DAY);return say({id})}
  async alarm(){const old=Date.now()-KEEP*DAY;for(const id in this.at)if(this.at[id]<=old){await this.ctx.storage.delete('pic:'+id);delete this.at[id]}
    await this.ctx.storage.put('at',this.at);const l=Object.values(this.at);if(l.length)await this.ctx.storage.setAlarm(Math.min(...l)+KEEP*DAY)}
}

// POST /feedback-picture keeps one and answers with its name. GET /feedback-picture/NAME shows it, for the link in the email.
export async function shots(q,env,ok){const p=new URL(q.url).pathname.slice(PATH.length),box=env.SHOTS.get(env.SHOTS.idFromName('all'));
  if(q.method=='GET'){const r=/^\/[A-Z0-9]{24}$/.test(p)?await box.fetch('https://shots'+p):new Response('Not found',{status:404}),h=new Headers(r.headers);
    for(const[k,v]of[['X-Content-Type-Options','nosniff'],['Cache-Control','no-store'],['X-Robots-Tag','noindex'],['Referrer-Policy','no-referrer'],['Content-Security-Policy',"default-src 'none'; img-src 'self'; style-src 'unsafe-inline'"]])h.set(k,v);return new Response(r.body,{status:r.status,headers:h})}
  const o=q.headers.get('Origin');if(!ok(o))return new Response('Not allowed',{status:403});const cors={'Access-Control-Allow-Origin':o,'Vary':'Origin'};
  if(q.method=='OPTIONS')return new Response(null,{status:204,headers:{...cors,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'86400'}});
  if(q.method!='POST'||p)return new Response('Not found',{status:404,headers:cors});
  const big=()=>new Response('{"err":"Too big"}',{status:413,headers:cors});if(+q.headers.get('Content-Length')>1.2e6)return big();const body=await q.text();if(body.length>1.2e6)return big();
  const r=await box.fetch('https://shots/',{method:'POST',body,headers:{'X-Who':q.headers.get('CF-Connecting-IP')||''}}),h=new Headers(r.headers);for(const k in cors)h.set(k,cors[k]);return new Response(r.body,{status:r.status,headers:h})}
