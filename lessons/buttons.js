// The Full screen, Sound, Submit feedback and Next chapter buttons, shared by every Follow the Steps lesson. How to add it to a new lesson: tools/stickers/README.md
// Kept in plain older-style script, so the same file runs on old phones. It goes after app.js.
(function () {
  var D = document, R = D.documentElement, nt = D.getElementById('nt'), GAME = D.title,
    q = function (i) { return D.getElementById(i); },
    safe = function (s) { return String(s || '').replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt() + ';'; }); },
    app = matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
  var css = D.createElement('style');
  css.textContent = '.sm3.six{grid-template-columns:repeat(3,1fr)!important}.sm3.six button{grid-column:auto!important}' +
    '.fbf textarea,.fbf input{display:block;width:100%;border:2px solid #177e8c;border-radius:14px;padding:11px 14px;margin:0 0 12px;font:500 17px Outfit,system-ui,sans-serif;color:#1b2a49;background:#fff;resize:none;-webkit-user-select:text;user-select:text;touch-action:auto}.fbf textarea{height:130px}.fbf label{display:block;font-weight:700;font-size:16px;margin-bottom:5px}.fbf label span{font-weight:500}.fbf .er{color:#a3122a;font-weight:700}.fbf .nt{font-size:14px;line-height:1.45}';
  D.head.appendChild(css);
  function page(title, body) {
    nt.innerHTML = '<div class="bar"><div><h2>' + title + '</h2><button data-a="close">Main menu</button></div></div><div class="sheet">' + body + '</div>';
    nt.hidden = false; nt.scrollTop = 0; nt.querySelector('button').focus({ preventScroll: true });
  }

  // Full screen. Android, iPad and computers can hide the browser bar. An iPhone only does it for a Home Screen icon, so there the button shows how.
  var go = R.requestFullscreen || R.webkitRequestFullscreen, can = go && (D.fullscreenEnabled || D.webkitFullscreenEnabled), ip = /iPhone|iPod/.test(navigator.userAgent), full;
  function isFull() { return D.fullscreenElement || D.webkitFullscreenElement; }
  function leave() { if (isFull()) (D.exitFullscreen || D.webkitExitFullscreen).call(D); }
  function icon() { page('See the whole screen', '<p>An iPhone only hides the web address bar when the lesson opens from its own icon.</p><ol class="hst"><li><b>Tap the Share button.</b>In Safari it may be behind the ••• button.</li><li><b>Tap Add to Home Screen.</b>You may need to scroll down to find it.</li><li><b>Open the lesson from the new icon.</b></li></ol><p>Each icon keeps its own sticker book, so stickers earned here won’t show there.</p><button class="b" data-a="close">OK</button>'); }
  function label() { if (full) full.textContent = isFull() ? 'Exit full screen' : 'Full screen'; }
  if (!app && (can || ip)) {
    var row = D.querySelector('#menu .sm3'); full = D.createElement('button'); full.setAttribute('data-full', '');
    row.insertBefore(full, row.querySelector('[data-a=exit]')); row.classList.add('six'); label();
    D.addEventListener('fullscreenchange', label); D.addEventListener('webkitfullscreenchange', label);
  }
  function toggle() {
    if (!can) return icon();
    if (isFull()) return leave();
    var p = go.call(R, { navigationUI: 'hide' });
    if (p && p.catch) p.catch(function () { if (ip) icon(); });
  }

  // Sound. One setting covers every lesson and is remembered, so one tap on the old "Sound on" button (people took it to mean "turn it on")
  // left all of them silent. The button now says what a tap does, it is gold while sound is off, and a silent walk starts with a reminder.
  // The lesson keeps the setting itself: aria-pressed on its front-page button is true while sound is on.
  var snd = D.querySelector('#menu [data-a=sound]'), top = q('top'), tip, hide;
  function isOn() { return snd.getAttribute('aria-pressed') !== 'false'; }
  function remind(yes) { clearTimeout(hide); tip.hidden = !yes; if (yes) hide = setTimeout(function () { tip.hidden = true; }, 30000); }
  function sound() { snd.textContent = isOn() ? 'Turn sound off' : 'Turn sound on'; if (isOn()) remind(false); }
  if (snd && top) {
    css.textContent += '.sm3 [data-a=sound][aria-pressed=false]{background:#ffd034}#top .sof{position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:10px;white-space:nowrap;background:#ffd034;color:#1b2a49;border-radius:22px;min-height:46px;padding:0 18px;font-weight:700;font-size:16px;box-shadow:0 4px 0 #c9920e}#top .sof[hidden]{display:none}#top .sof.nov{max-width:88vw;width:max-content;white-space:normal;padding:8px 18px;line-height:1.25;text-align:center}';
    tip = D.createElement('button'); tip.className = 'sof'; tip.hidden = true; tip.setAttribute('data-a', 'sound'); tip.textContent = 'Sound is off. Tap to turn it on'; top.appendChild(tip);
    snd.setAttribute('aria-label', 'Sound'); sound();
    // app.js says after each spoken line whether its voice loaded. Words without a voice look like a broken lesson, so this says what is wrong.
    var nov = D.createElement('div'); nov.className = 'sof nov'; nov.hidden = true; nov.setAttribute('role', 'status'); nov.textContent = 'The storyteller’s voice isn’t loading. Check the internet, then open the lesson again'; top.appendChild(nov);
    addEventListener('voice', function (e) { nov.hidden = e.detail || !isOn(); if (!nov.hidden) remind(false); });
    new MutationObserver(sound).observe(snd, { attributes: true, attributeFilter: ['aria-pressed'] });
    var was = top.hidden;
    new MutationObserver(function () { if (top.hidden !== was) { was = top.hidden; remind(!was && !isOn()); } }).observe(top, { attributes: true, attributeFilter: ['hidden'] });
  }

  // Send feedback. Same form as the other TrixOn games, but only a grown-up can reach it, past the sum.
  // TESTING true: we ask who is writing. Set it to false at launch: the name becomes optional.
  var TESTING = true, WHO = 'trixon-feedback';
  var shot = null, js = D.createElement('script'); js.src = '/feedback-shot.js'; D.head.appendChild(js);
  function feedback() {
    var w = {}; try { w = JSON.parse(localStorage.getItem(WHO)) || {}; } catch (e) { }
    // iPads show a warning when someone types while a web page is full screen
    if (/iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1)) leave();
    page('Submit feedback', '<div class="fbf"><label for="fbt">What was fun, confusing or broken?</label><textarea id="fbt" maxlength="2000"></textarea><label for="fbn">Your name' + (TESTING ? '' : ' <span>(optional)</span>') + '</label><input id="fbn" maxlength="40" autocomplete="name" autocapitalize="words" value="' + safe(w.name) + '"><label for="fbe">Your email <span>(only if you’d like a reply)</span></label><input id="fbe" type="email" inputmode="email" maxlength="120" autocomplete="email" autocapitalize="off" spellcheck="false" value="' + safe(w.email) + '"><p class="er" id="fber" role="alert" hidden></p><p class="nt" id="fbno" role="status">For grown-ups only. Please leave out your child’s name. This goes by email to TrixOn Storytelling with your name, and your email if you add one. Our form service, Web3Forms, keeps a copy.</p></div><button class="b" data-fb="send">Send</button><button class="b alt" data-a="grown">Cancel</button>');
    shot = window.FeedbackShot ? FeedbackShot(q('fbt'), { kids: true }) : null;
  }
  function wrong(t, f) { q('fber').textContent = t; q('fber').hidden = false; q(f).focus(); }
  function send(b) {
    var t = q('fbt').value.trim(), name = q('fbn').value.trim(), mail = q('fbe').value.trim(), n = q('fbno'); q('fber').hidden = true;
    if (!t) return wrong('Type your feedback first.', 'fbt');
    if (TESTING && !name) return wrong('Please add your name so we know who to thank.', 'fbn');
    if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return wrong('That email doesn’t look right. Please check it.', 'fbe');
    try { localStorage.setItem(WHO, JSON.stringify({ name: name, email: mail })); } catch (e) { }
    var text = GAME + ' feedback\n\n' + t + '\n\nFrom: ' + (name || 'anonymous') + '\nReply to: ' + (mail || 'no email given') + '\nDemo version, screen ' + innerWidth + 'x' + innerHeight + (app ? ', Home Screen' : '');
    if (b.dataset.share) return share(text, n);
    b.disabled = true; b.textContent = 'Sending...';
    var pic = shot, msg = { access_key: '42bf55eb-8761-4476-b26d-33bee88d3f88', subject: GAME + ' feedback from ' + (name || 'an anonymous player'), from_name: GAME, message: text }; if (name) msg.name = name; if (mail) msg.email = mail;
    var over = false, fail = function () { if (over) return; over = true; b.disabled = false; b.dataset.share = 1; b.textContent = 'Share instead'; n.textContent = 'That didn’t go through. Tap Share instead to text or email it to the person who invited you.' + (pic ? pic.failed() : ''); };
    (pic ? pic.up() : Promise.resolve()).then(function () {
      if (pic) msg.message = pic.words(text);
      setTimeout(fail, 12000);
      return fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(msg) });
    })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok || !d.success) throw 0; }); })
      .then(function () { over = true; if (D.contains(b)) page('Thank you' + (name ? ', ' + safe(name) : '') + '!', '<p>' + (pic ? pic.sent() : 'Your feedback was sent.') + (mail ? ' If you asked a question, we’ll write back to ' + safe(mail) + '.' : '') + '</p><button class="b" data-a="close">Done</button>'); })
      .catch(fail);
  }
  function share(text, n) {
    var hand = function () { q('fbt').value = text; q('fbt').select(); n.textContent = 'Copy this and paste it into a message.'; };
    if (navigator.share) navigator.share({ text: text }).catch(function (e) { if (e.name !== 'AbortError') hand(); });
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { n.textContent = 'Copied. Paste it into a message to the person who invited you.'; }, hand);
    else hand();
  }

  D.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b === full) toggle(); else if (b.dataset.fb === 'open') feedback(); else if (b.dataset.fb === 'send') send(b);
  });

  // Next chapter: on the last card of a lesson, a gold button to the lesson that follows, in Bible order.
  // Deliverance (the Moses story) has the plain folder name, follow-the-steps-test, so its name here is empty. The last lesson has nothing after it, so no button. Add a new lesson at the end.
  var PATH = [['beginnings', 'Beginnings'], ['', 'Deliverance'], ['wanderings', 'Wanderings'], ['promised-land', 'Promised Land'], ['kingdoms', 'Kingdoms'], ['captivity', 'Captivity'], ['jesus-comes', 'Jesus Comes'], ['jesus-ministers', 'Jesus Ministers'], ['jesus-dies-and-lives', 'Jesus Dies and Lives'], ['the-church-begins', 'The Church Begins'], ['the-letters-and-revelation', 'The Letters and Revelation']],
    here = (location.pathname.match(/\/follow-the-steps-(?:(.+)-)?test\//) || [])[1] || '', pn = q('pn'), then = null;
  PATH.forEach(function (l, i) { if (l[0] === here) then = PATH[i + 1]; });
  function offer() {
    var again = pn.querySelector('.two [data-a=start]'); if (!again || pn.querySelector('.nxc')) return;
    var a = D.createElement('a'); a.className = 'b nxc'; a.href = '/follow-the-steps-' + (then[0] && then[0] + '-') + 'test/';
    a.innerHTML = '<span><small>Next chapter</small>' + then[1] + '</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    pn.insertBefore(a, again.parentNode); fit();
  }
  // On a short screen the card scrolls, and the button could be out of sight. There it moves up, right under the questions.
  function fit() {
    var a = pn.querySelector('.nxc'), ul = pn.querySelector('ul'), two = pn.querySelector('.two'); if (!a || !ul || !two) return;
    pn.insertBefore(a, two); if (a.offsetTop + a.offsetHeight > pn.clientHeight) pn.insertBefore(a, ul.nextSibling);
  }
  if (then && pn) {
    css.textContent += '.b.nxc{display:flex;align-items:center;justify-content:center;text-align:center;text-decoration:none;background:#ffd034;color:#1b2a49;box-shadow:0 6px 0 #c9920e}.b.nxc:active{box-shadow:0 1px 0 #c9920e}.nxc small{display:block;font-size:14px;font-weight:700;margin-bottom:1px}.nxc svg{flex:none;width:28px;height:28px;margin-left:14px}';
    new MutationObserver(offer).observe(pn, { childList: true }); offer(); addEventListener('resize', fit);
  }
})();
