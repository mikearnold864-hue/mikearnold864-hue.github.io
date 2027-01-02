// The copyright line and the Legal page on the front of every TrixOn game. © 2026 TrixOn Games. All rights reserved.
// A game loads it once in the head: <script src="/legal.js" data-year="2026" data-uses="digits three online" defer></script>
//   data-year  the year in that game's own notice      data-uses  extra things to credit or mention: digits, three, lilita, online
// It turns the TrixOn logo on the title screen into a plaque: logo on one side, copyright line and Legal button on the other. The logo still opens the games page.
// Children's games and lessons belong to TrixOn Storytelling, so they don't load this. Stray Away has its own Legal page.
// Plain older-style script, so the same file runs on old phones.
(function () {
  var D = document, me = D.currentScript, Y = (me && me.getAttribute('data-year')) || '2026', USES = ' ' + ((me && me.getAttribute('data-uses')) || '') + ' ', box = null, was = null;
  function has(k) { return USES.indexOf(' ' + k + ' ') >= 0; }
  var css = D.createElement('style');
  css.textContent = '#title .txl{display:flex!important;align-items:center;justify-content:center;background:#231c6b!important;color:#fff;border-radius:18px;padding:3px 15px 3px 13px!important;line-height:1.3;max-width:100%;width:-webkit-max-content;width:max-content;box-sizing:border-box;box-shadow:inset 0 0 0 1.5px #3fe0c566,0 3px 9px #0005;filter:none!important;opacity:1!important;cursor:default}' +
    '#title .txl a{display:block;flex:none;line-height:0;border-radius:10px}#title .txl a:focus-visible,.txl button:focus-visible{outline:3px solid #fff;outline-offset:3px}#title .txl a svg,#title .txl a img{width:96px!important;height:auto!important;display:block;margin:0!important}#title .txl a *{background:none!important;box-shadow:none!important}' +
    '#title .txl path:first-child{fill:#fff!important}.txl p{margin:0 0 0 13px!important;padding:0!important;font:600 12.5px/1.2 Outfit,system-ui,sans-serif!important;color:#fff!important;text-align:left;text-shadow:none!important;letter-spacing:0;text-transform:none}' +
    '.txl button,.tm .txb{all:unset;box-sizing:border-box;display:inline-block;cursor:pointer;color:#7df0dc!important;font:700 13px/1.2 Outfit,system-ui,sans-serif!important;text-decoration:underline!important;text-underline-offset:2px;padding:1px 0 2px!important;position:relative;touch-action:manipulation;text-shadow:none!important}' +
    '.txl button:after,.tm .txb:after{content:"";position:absolute;left:-10px;right:-14px;top:-7px;bottom:-12px}.tm .txb{color:inherit!important;margin-left:8px}' +
    '@media(orientation:landscape) and (max-height:480px){#title .txl{padding:2px 11px!important}#title .txl a svg,#title .txl a img{width:72px!important}.txl p{font-size:11.5px!important;line-height:1.15!important;margin-left:10px!important}.txl p br:first-of-type{display:none}.txl button{padding:0 0 1px!important;font-size:12px!important}}' +
    '@media(min-width:700px) and (min-height:640px){#title .txl a svg,#title .txl a img{width:108px!important}.txl p{font-size:13.5px!important;margin-left:16px!important}.txl button{font-size:14px!important}}' +
    '.txo{position:fixed;left:0;right:0;top:0;bottom:0;z-index:2147483000;background:#0b0930cc;display:flex;overflow:auto;padding:16px;padding-top:calc(16px + env(safe-area-inset-top,0px));-webkit-overflow-scrolling:touch}.txc{box-sizing:border-box;margin:auto;width:100%;max-width:540px;background:#fff;color:#1f1b46;border-radius:24px;padding:22px 20px;font:500 16px/1.45 Outfit,system-ui,sans-serif;text-align:left;text-shadow:none}.txc *{box-sizing:border-box}' +
    '.txc h2{margin:0 0 12px;font:800 25px/1.2 Outfit,system-ui,sans-serif;color:#231c6b;text-shadow:none}.txc h3{margin:16px 0 4px;font:700 17px/1.25 Outfit,system-ui,sans-serif;color:#231c6b;text-shadow:none}.txc p{margin:0;font-size:15.5px;color:#1f1b46}.txc button{all:unset;box-sizing:border-box;display:block;width:100%;min-height:52px;margin:20px 0 0;border-radius:16px;background:#231c6b;color:#fff;font:700 18px/52px Outfit,system-ui,sans-serif;text-align:center;cursor:pointer}.txc button:focus-visible{outline:3px solid #3fe0c5;outline-offset:3px}';
  D.head.appendChild(css);

  function close() { if (!box) return; box.parentNode.removeChild(box); box = null; if (was && was.focus) was.focus(); }
  function open() {
    close(); was = D.activeElement; box = D.createElement('div'); box.className = 'txo';
    var S = [['Copyright and trademarks', '© ' + Y + ' TrixOn Games. All rights reserved. TrixOn Games™ and the TrixOn logo are trademarks of TrixOn Games. The original artwork, characters, logos, text, sounds and code in this game may not be copied, changed or redistributed without written permission. Fonts and other third-party software belong to their owners and are used under license.'],
      ['The characters', 'Characters are fictional. Some honor family members we have lost, and others were inspired by real people. Any other resemblance is coincidental.'],
      ['This version', 'This is a demo version for testing. Features and scores may change or be cleared before the game is released.'],
      ['Your information', 'Your name, scores and settings are saved on this device.' + (has('online') ? ' When you play a friend on two devices, your name and your moves go through a server run for us by Cloudflare.' : '') +
        ' If you send feedback, your message, your name and your email, if you add it, go to TrixOn Games by email through a service called Web3Forms, which keeps a copy. A screenshot you attach is kept on a server run for us by Cloudflare and erased after 90 days.'],
      ['Made with', 'Outfit font' + (has('lilita') ? ', Lilita One and Abril Fatface fonts' : '') + ': SIL Open Font License 1.1.' + (has('digits') ? ' Digits font: Apache License 2.0.' : '') + (has('three') ? ' three.js: MIT License.' : '')]];
    box.innerHTML = '<div class="txc" role="dialog" aria-modal="true" aria-labelledby="txt"><h2 id="txt">Legal and disclaimers</h2>' + S.map(function (s) { return '<h3>' + s[0] + '</h3><p>' + s[1] + '</p>'; }).join('') + '<button type="button">Done</button></div>';
    // The games listen for taps and keys on the whole page, so the ones in here stay in here
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'keydown'].forEach(function (k) { box.addEventListener(k, function (e) { e.stopPropagation(); if (k === 'keydown' && e.key === 'Escape') close(); }); });
    box.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === box || e.target.closest('button')) close(); });
    D.body.appendChild(box); box.querySelector('button').focus({ preventScroll: true });
  }
  function button(t) { var b = D.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', function (e) { e.stopPropagation(); open(); }); return b; }

  var title = D.getElementById('title'); if (!title) return;
  var tm = title.querySelector('.tm'), logo = title.querySelector('.logohome,#home3'), b;
  if (tm) { b = button('Legal'); b.className = 'txb'; tm.appendChild(b); return; } // Mail Away already has the line
  if (!logo) return;
  var wrap = D.createElement('div'), p = D.createElement('p');
  // the plaque takes over the logo's name and place, so each game's own layout still applies to it
  wrap.className = logo.className + ' txl'; if (logo.id) { wrap.id = logo.id; logo.removeAttribute('id'); } logo.className = '';
  logo.parentNode.insertBefore(wrap, logo); wrap.appendChild(logo); wrap.appendChild(p);
  p.appendChild(D.createTextNode('© ' + Y + ' TrixOn Games. ')); p.appendChild(D.createElement('br')); p.appendChild(D.createTextNode('All rights reserved.')); p.appendChild(D.createElement('br')); p.appendChild(button('Legal and disclaimers'));
})();
