/* © 2026 TrixOn Games. All rights reserved. TrixOn Games™ and the TrixOn logo are trademarks of TrixOn Games. The original artwork, characters, logos, text, sounds and code in this game may not be copied, changed or redistributed without written permission. Fonts and other third-party software belong to their owners and are used under license. */
// Shared with every TrixOn game: the feedback form, full screen on iPhone, and loading the newest version.
{const sheet=(html,label)=>{const o=document.createElement('div');o.className='over';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',label);o.innerHTML='<div>'+html+'</div>';document.body.append(o);return o};
const installed=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const VER=window.TXVER;const tall=()=>{const on=installed&&/iPhone/.test(navigator.userAgent)&&innerWidth==screen.width&&screen.height-innerHeight<120;document.documentElement.classList.toggle('app',on);document.documentElement.style.setProperty('--full',screen.height+'px')};tall();addEventListener('resize',tall);
// See the whole screen: Android, iPad and computers can hide the browser bar. An iPhone only does it for a Home Screen icon.
{const D=document,R=D.documentElement,go=R.requestFullscreen||R.webkitRequestFullscreen,ok=D.fullscreenEnabled||D.webkitFullscreenEnabled,app=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true,ip=/iPhone/.test(navigator.userAgent);
if(!app&&(ok||ip))R.classList.add('fsx');
D.addEventListener('click',e=>{if(!e.target.closest('.bFull'))return;
  if(ok&&!ip){if(D.fullscreenElement||D.webkitFullscreenElement)(D.exitFullscreen||D.webkitExitFullscreen).call(D);else{const p=go.call(R,{navigationUI:'hide'});p&&p.catch&&p.catch(()=>{})}return}
  const o=sheet('<h2>See the whole screen</h2><p>An iPhone only hides the web address bar when the game opens from its own icon.</p><p><b>1.</b> Tap the Share button. In Safari it may be behind the ••• button.</p><p><b>2.</b> Tap <b>Add to Home Screen</b>.</p><p><b>3.</b> Open the game from the new icon.</p><p>The icon keeps its own scores.</p><button class="big go b">OK</button>','See the whole screen');o.querySelector('button').onclick=()=>o.remove()})}
//FEEDBACK  Same form in every TrixOn game. TESTING true: we ask who is writing. Set it to false at launch: players choose to stay anonymous or ask for a reply.
const TESTING=true,WHO='trixon-feedback';
document.addEventListener('click',e=>{if(!e.target.closest('#bFb'))return;
  let w={};try{w=JSON.parse(localStorage.getItem(WHO))||{}}catch(e){}let A={};try{A=JSON.parse(localStorage.getItem('pinochle-away')).A||{}}catch(e){}
  const esc2=s=>String(s||'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';');let reply=false;
  const o=sheet(`<h2>What did you think?</h2><textarea id="fbt" aria-label="What was fun, confusing or broken?" placeholder="What was fun, confusing or broken?" maxlength="2000"></textarea>
    ${TESTING?'':'<div class="fbw" role="group" aria-label="Would you like a reply?"><button data-w="0" aria-pressed="true">Stay anonymous</button><button data-w="1" aria-pressed="false">I’d like a reply</button></div>'}
    <div id="fbme"${TESTING?'':' hidden'}><label for="fbn">Your name</label><input id="fbn" maxlength="40" autocomplete="name" autocapitalize="words" value="${esc2(w.name||A.name)}"><label for="fbe">Your email${TESTING?' <span>(only if you’d like a reply)</span>':''}</label><input id="fbe" type="email" inputmode="email" maxlength="120" autocomplete="email" autocapitalize="off" spellcheck="false" value="${esc2(w.email)}"></div>
    <p class="fberr" role="alert" hidden></p><button class="b go full" id="fbs">Send</button><button class="b full" id="fbc">Cancel</button><p class="fine note" style="margin:0" role="status"></p>`,'Send feedback'),q=x=>o.querySelector(x);
  const note=()=>q('.note').textContent=(TESTING||reply?`This goes by email to TrixOn Games with your name${TESTING?', record':''} and email, if you add one.`:'This goes to TrixOn Games without your name, so we can’t write back.')+' Our form service, Web3Forms, keeps a copy.';note();const shot=window.FeedbackShot?.(q('#fbt'));
  const wrong=(t,f)=>{q('.fberr').textContent=t;q('.fberr').hidden=false;q(f).focus()};
  o.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;reply=b.dataset.w=='1';for(const x of o.querySelectorAll('[data-w]'))x.setAttribute('aria-pressed',x==b);q('#fbme').hidden=!reply;q('.fberr').hidden=true;note()});
  q('#fbc').onclick=()=>o.remove();
  q('#fbs').onclick=async()=>{const t=q('#fbt').value.trim(),who=TESTING||reply,name=who?q('#fbn').value.trim():'',mail=who?q('#fbe').value.trim():'';q('.fberr').hidden=true;
    if(!t)return wrong('Type your feedback first.','#fbt');
    if(who&&!name)return wrong('Please add your name so we know who to thank.','#fbn');
    if(reply&&!mail)return wrong('Add your email so we can write back.','#fbe');
    if(mail&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail))return wrong('That email doesn’t look right. Please check it.','#fbe');
    if(who)try{localStorage.setItem(WHO,JSON.stringify({name,email:mail}))}catch(e){}
    let me='';try{const L=A.L;if(L)me=`Player ${A.name}, season ${L.season}, ${L.rec[0].pt} points in ${L.rec[0].g} games`}catch(e){}
    const g='Pinochle Away',from=who?`From: ${name}\nReply to: ${mail||'no email given'}`:'From: anonymous player';
    const text=`${g} feedback\n\n${t}\n\n${from}\n${TESTING&&me?me+'\n':''}Demo version ${VER}, screen ${innerWidth}x${innerHeight}${installed?', Home Screen':''}`;
    const b=q('#fbs'),n=q('.note');
    if(!b.dataset.share){b.disabled=true;b.textContent='Sending...';await shot?.up();
      try{const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},signal:(c=>(setTimeout(()=>c.abort(),12000),c.signal))(new AbortController()),
          body:JSON.stringify({access_key:'42bf55eb-8761-4476-b26d-33bee88d3f88',subject:`${g} feedback from ${name||'an anonymous player'}`,from_name:g,...(name?{name}:{}),...(mail?{email:mail}:{}),message:shot?shot.words(text):text})}),d=await r.json();
        if(!r.ok||!d.success)throw 0;
        q('div').innerHTML=`<h2>Thank you${name?', '+esc2(name):''}!</h2><p>${shot?shot.sent():'Your feedback was sent.'}${mail?' If you asked a question, we’ll write back to '+esc2(mail)+'.':''}</p><button class="b go full">Done</button>`;q('button').onclick=()=>o.remove();q('button').focus();return}
      catch(e){b.disabled=false;b.dataset.share=1;b.textContent='Share instead';n.textContent='That didn\u2019t go through. Tap Share instead to text or email it to the person who invited you.'+(shot?shot.failed():'');return}}
    try{if(navigator.share){await navigator.share({text});return o.remove()}await navigator.clipboard.writeText(text);n.textContent='Copied. Paste it into a message to the person who invited you.'}
    catch(e){if(e.name!='AbortError'){q('#fbt').value=text;q('#fbt').select();n.textContent='Copy this and paste it into a message.'}}}});
//FEEDBACKEND

if(/github\.io$|trixongames\.com$/.test(location.hostname)){
// On the games site: load a newer version when someone comes back. The game in progress is already saved.
const vnum=v=>{const[a,b]=v.split(' ')[0].split('.');return a*1000+ +b};let tagSeen='',askedAt=0;
const freshen=async()=>{if(document.hidden||Date.now()-askedAt<20000)return;askedAt=Date.now();try{const h=await fetch('./',{method:'HEAD',cache:'no-store'}),tag=h.headers.get('etag')||'';if(!h.ok||tag&&tag==tagSeen)return;const t=await(await fetch('./',{cache:'no-store'})).text(),v=(t.match(/const VER='([^']+)'/)||[])[1];tagSeen=tag;if(!v||vnum(v)<=vnum(VER))return;
 const go=()=>{if(document.querySelector('.over')||/INPUT|TEXTAREA/.test(document.activeElement?.tagName))return setTimeout(go,3000);if(sessionStorage.getItem('updated')==location.pathname+v)return;sessionStorage.setItem('updated',location.pathname+v);location.reload()};go()}catch(e){}};
document.addEventListener('visibilitychange',freshen);addEventListener('pageshow',freshen);setInterval(freshen,1800000);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})}
}
