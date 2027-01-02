// The "Add to Home Screen" button, shared by every TrixOn app. Each page loads it once: <script src="/homescreen.js" defer></script>
// It puts a small button on the title screen, and any button with the class "bAdd" does the same job.
// Android, and Chrome or Edge on a computer, can add the icon right from the button. An iPhone or iPad never lets a web page do that, so there it shows the steps.
// Kept in plain older-style script, so the same file runs on old phones.
(function () {
  var W = window, D = document, N = navigator, UA = N.userAgent, KEY = 'a2hs' + location.pathname.replace(/[^\/]*$/, ''),
    ES = /^es/.test(D.documentElement.lang), STORY = /^\/(follow-the-steps|ark-away)/.test(location.pathname),
    app = matchMedia('(display-mode:standalone)').matches || N.standalone === true,
    IOS = /iPhone|iPad|iPod/.test(UA) || (N.platform === 'MacIntel' && N.maxTouchPoints > 1), AND = /Android/.test(UA),
    inside = /FBAN|FBAV|Instagram|; wv\)/.test(UA) || (IOS && !/Safari\//.test(UA)),
    offer = null, box = null, was = null, chip = null, hub = app && other();
  if (hub) app = false;
  // Opened from an icon, but not this app's own: the icon is for the front page or another app, and the person came here from there.
  // The first page of the visit is remembered, because a reload or a trip back to the front page would lose it. /pickle/ only passes invites on
  function other() {
    var dir = location.pathname.replace(/[^\/]*$/, ''), from = dir, r = D.referrer, first = '';
    if (r.indexOf(location.origin + '/') === 0) from = r.slice(location.origin.length).replace(/[?#].*$/, '').replace(/[^\/]*$/, '');
    if (from === '/pickle/') from = dir;
    try { first = sessionStorage.getItem('a2first'); if (!first) sessionStorage.setItem('a2first', from); } catch (e) { }
    return (first || from) !== dir;
  }
  function T(en, es) { return ES ? es : en; }
  function meta(s, a) { var e = D.querySelector(s); return e ? e.getAttribute(a) : ''; }
  function safe(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function mark() { try { localStorage.setItem(KEY, '1'); } catch (e) { } }
  function marked() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  var NAME = meta('meta[name=apple-mobile-web-app-title]', 'content') || D.title, ICON = meta('link[rel=apple-touch-icon]', 'href'), ADD = T('Add to Home Screen', 'Añadir a la pantalla de inicio');

  var css = D.createElement('style');
  css.textContent = '.bAdd+.bFull{margin-top:12px!important}' +
    '@media(max-width:359px){#title h1{pointer-events:none}}#a2hs.chip{cursor:pointer}#a2hs svg{display:block;width:30px;height:34px;margin:2px auto 4px}#a2hs.chip{width:78px!important;padding-left:0!important;padding-right:0!important;font-size:12px!important;line-height:1.1!important;text-align:center;white-space:normal!important}' +
    '#a2hs.own{position:absolute;z-index:3;width:76px;padding:6px 2px 7px;border:0;border-radius:18px;background:#fff;color:#1b2a49;font:700 12px/1.1 Outfit,system-ui,sans-serif;text-align:center;box-shadow:0 4px 0 #0003,0 7px 10px #0003;cursor:pointer}' +
    '.a2o{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000;display:flex;background:#0a0f20b8;background:rgba(10,15,32,.72);padding:12px;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:auto}' +
    '.a2c{box-sizing:border-box;margin:auto;width:100%;max-width:430px;background:#fff;color:#1b2a49;border-radius:24px;padding:20px;font:500 17px/1.4 Outfit,system-ui,sans-serif;text-align:left;text-shadow:none}' +
    '.a2c *{box-sizing:border-box}.a2h{display:flex;align-items:center;margin-bottom:14px}.a2h img{flex:none;width:64px;height:64px;border-radius:15px;margin-right:14px;box-shadow:0 2px 6px #0004}.a2c h2{margin:0;font:700 22px/1.2 Outfit,system-ui,sans-serif;color:#1b2a49;text-shadow:none}' +
    '.a2c ol{list-style:none;margin:0 0 14px;padding:0;counter-reset:a}.a2c li{position:relative;padding:0 0 0 44px;margin:0 0 12px;min-height:32px;counter-increment:a}.a2c li:before{content:counter(a);position:absolute;left:0;top:0;width:32px;height:32px;border-radius:50%;background:#1b2a49;color:#fff;font-weight:700;text-align:center;line-height:32px}' +
    '.a2c li b{display:block;font-weight:700}.a2c li svg{width:24px;height:26px;vertical-align:-6px;margin-left:6px;color:#0a66d8}.a2c p{margin:0 0 14px;font-size:16px;color:#1b2a49}' +
    '.a2c button{display:block;width:100%;min-height:52px;margin:10px 0 0;border:2px solid #1b2a49;border-radius:16px;background:#fff;color:#1b2a49;font:700 18px Outfit,system-ui,sans-serif;text-shadow:none;cursor:pointer}.a2c button.y{background:#1b2a49;color:#fff}.a2c button[hidden]{display:none}';
  D.head.appendChild(css);
  var PHONE = '<svg viewBox="0 0 30 34" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3h7M22 2v12M16 8h12M10 27h3"/></svg>',
    SHARE = '<svg viewBox="0 0 24 26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9H5v14h14V9h-3M12 16V2M7.500 6.500 12 2l4.500 4.500"/></svg>';

  function close() { if (!box) return; box.parentNode.removeChild(box); box = null; if (was && was.focus) was.focus(); }
  function open(head, body, extra) {
    close(); was = D.activeElement; box = D.createElement('div'); box.className = 'a2o';
    box.innerHTML = '<div class="a2c" role="dialog" aria-modal="true" aria-labelledby="a2t"><div class="a2h">' + (ICON ? '<img src="' + safe(ICON) + '" alt="">' : '') + '<h2 id="a2t">' + head + '</h2></div>' + body + (extra || '') + '<button type="button" data-x="ok" class="y">OK</button></div>';
    // The games listen for taps on the whole page, so taps in here stay in here
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'keydown'].forEach(function (k) { box.addEventListener(k, function (e) { e.stopPropagation(); if (k === 'keydown' && e.key === 'Escape') close(); }); });
    box.addEventListener('click', function (e) {
      e.stopPropagation(); var b = e.target.closest('button');
      if (e.target === box || (b && b.getAttribute('data-x') === 'ok')) close();
      else if (b && b.getAttribute('data-x') === 'now') ask();
      else if (b && b.getAttribute('data-x') === 'copy') copy(b);
    });
    (D.querySelector('dialog[open]') || D.body).appendChild(box); box.querySelector('[data-x=ok]').focus();
  }
  function copy(b) {
    var u = b.getAttribute('data-u'), ok = function () { b.textContent = T('Link copied', 'Enlace copiado'); }, no = function () { W.prompt(T('Copy this link', 'Copia este enlace'), u); };
    if (N.clipboard && N.clipboard.writeText) N.clipboard.writeText(u).then(ok, no); else no();
  }
  function li(a, b) { return '<li><b>' + a + '</b>' + (b || '') + '</li>'; }
  // o.note replaces the line under the steps, o.url is a link to offer for copying
  function steps(o) {
    var s, BROW = IOS ? 'Safari' : AND ? 'Chrome' : T('your browser', 'tu navegador'), n = o.note, url = o.url || (inside || hub ? location.origin + location.pathname.replace(/old\.html$/, '') : '');
    if (inside) s = li(T('Copy the link below.', 'Copia el enlace de abajo.')) + li(T('Open ' + (IOS ? 'Safari' : 'Chrome') + ' and paste it in.', 'Abre ' + (IOS ? 'Safari' : 'Chrome') + ' y pégalo.')) + li(T('Tap ' + ADD + ' there.', 'Toca ' + ADD + ' ahí.'), T('This app you’re in can’t add icons.', 'La app en la que estás no puede añadir íconos.'));
    else if (hub) s = li(T('Copy the link below.', 'Copia el enlace de abajo.')) + li(T('Open ' + BROW + ' and paste it in the address bar.', 'Abre ' + BROW + ' y pégalo en la barra de direcciones.')) + li(T('Tap ' + ADD + ' there.', 'Toca ' + ADD + ' ahí.'), T('You opened ' + safe(NAME) + ' from another icon, and that one can’t add icons.', 'Abriste ' + safe(NAME) + ' desde otro ícono, y ese no puede añadir íconos.'));
    else if (IOS) s = li(T('Tap the Share button.', 'Toca el botón Compartir.') + SHARE, /CriOS/.test(UA) ? T('It’s beside the web address.', 'Está junto a la dirección web.') : T('It may be behind the ••• button.', 'Puede estar detrás del botón •••.')) +
      li(T('Tap Add to Home Screen.', 'Toca Agregar a Inicio.'), T('You may need to scroll down or tap More to find it.', 'Quizás tengas que bajar o tocar Más para verlo.')) + li(T('Tap Add.', 'Toca Agregar.'), T('If you see Open as Web App, leave it on.', 'Si ves Abrir como app web, déjalo activado.'));
    else if (AND) s = li(T('Open your browser’s menu.', 'Abre el menú del navegador.'), T('Look for ⋮ at the top, or ☰ at the bottom.', 'Busca ⋮ arriba o ☰ abajo.')) + li(T('Tap Add to Home screen.', 'Toca Agregar a la pantalla principal.'), T('It may say Install app.', 'Puede decir Instalar app.')) + li(T('Tap Install or Add.', 'Toca Instalar o Agregar.'));
    else s = li(T('In Chrome or Edge, click the install button.', 'En Chrome o Edge, haz clic en el botón de instalar.'), T('It’s at the right end of the address bar.', 'Está al final de la barra de direcciones.')) + li(T('In Safari on a Mac, open the File menu.', 'En Safari en una Mac, abre el menú Archivo.'), T('Then choose Add to Dock.', 'Luego elige Agregar al Dock.'));
    if (n === undefined) n = !IOS || inside || hub ? '' : STORY ? T('The icon keeps its own sticker book, so stickers earned here won’t show there.', 'El ícono guarda su propio libro de calcomanías, así que las de aquí no aparecerán allí.') : T('The icon keeps its own scores, so add it before you start a season.', 'El ícono guarda sus propios puntos.');
    open(ES ? 'Añade ' + safe(NAME) + ' a tu pantalla' : 'Add ' + safe(NAME) + ' to your ' + (IOS || AND ? 'Home Screen' : 'computer'), '<ol>' + s + '</ol>' + (n ? '<p>' + n + '</p>' : ''),
      (url ? '<button type="button" data-x="copy" data-u="' + safe(url) + '">' + T('Copy link', 'Copiar enlace') + '</button>' : '') + '<button type="button" data-x="now" hidden>' + T('Add it now', 'Añadir ahora') + '</button>');
  }
  function ask() {
    var e = offer; if (!e) return; offer = null; close();
    e.prompt(); // the browser sends a fresh offer if the person says no
  }
  // Opened from the icon already: say so, and say how to add it somewhere else
  function here() {
    var site = location.host + location.pathname.replace(/(index|old)\.html$/, '');
    open(T('You’re using the icon now', 'Ya estás usando el ícono'), '<p>' + T(safe(NAME) + ' is already on this device, so there’s nothing more to add here.', safe(NAME) + ' ya está en este dispositivo, así que no hay nada más que añadir aquí.') + '</p><p>' +
      T('To add it to another phone, tablet or computer, open this address in its browser, then tap ' + ADD + ':', 'Para añadirlo a otro teléfono, tableta o computadora, abre esta dirección en su navegador y toca ' + ADD + ':') + '<br><b style="overflow-wrap:anywhere">' + safe(site) + '</b></p>');
  }
  function start(o) { if (app) here(); else if (offer) ask(); else steps(o || {}); }
  W.addToHome = start; start.hub = hub;

  W.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); offer = e; var b = box && box.querySelector('[data-x=now]'); if (b) b.hidden = false; });
  W.addEventListener('appinstalled', function () {
    offer = null; mark(); if (chip) chip.hidden = true, chip.style.setProperty('display', 'none', 'important');
    open(T('Your icon is on the way', 'Tu ícono está en camino'), '<p>' + (AND ? T('Look for ' + safe(NAME) + ' on your Home Screen or with your other apps. It can take a few seconds.', 'Busca ' + safe(NAME) + ' en tu pantalla de inicio o con tus otras apps. Puede tardar unos segundos.') : T('Look for ' + safe(NAME) + ' with your other apps.', 'Busca ' + safe(NAME) + ' con tus otras apps.')) + '</p>');
  });

  D.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.bAdd')) start(); });
  if (hub) try { localStorage.removeItem(KEY); } catch (e) { } // older versions took the other icon for this app's own
  if (app) { mark(); D.documentElement.classList.add('a2no'); return; } // already opened from its icon, so no button on the title screen

  // The button on the title screen: in the row of small buttons in a Follow the Steps lesson, and opposite "Play as" everywhere else
  var title = D.getElementById('title'), row = D.querySelector('#menu .sm3'), me = D.getElementById('bMe');
  if (!title || marked()) return;
  chip = D.createElement('button'); chip.type = 'button'; chip.id = 'a2hs';
  chip.addEventListener('click', function (e) { e.stopPropagation(); start(); });
  if (row) { chip.textContent = ADD; row.insertBefore(chip, row.querySelector('[data-a=exit]')); row.classList.add('six'); return; }
  chip.innerHTML = PHONE + T('Add to Home Screen', 'Añadir a inicio'); chip.setAttribute('aria-label', ADD);
  chip.className = me ? me.className : 'own';
  function place() {
    var s = chip.style, r, t, gap = 12, top = 'calc(env(safe-area-inset-top,0px) + 12px)', left = true, hide = false;
    if (me) {
      r = me.getBoundingClientRect(); if (!r.width) return; t = title.getBoundingClientRect(); top = getComputedStyle(me).top;
      if (r.left + r.width / 2 > t.left + t.width / 2) gap = Math.round(t.right - r.right);
      // Sideways, some games move "Play as" to the left and put Play on the right, so this goes underneath. Pinochle's logo is there, so it waits in Settings
      else { gap = Math.round(r.left - t.left); top = Math.round(parseFloat(top) + r.height + 12) + 'px'; hide = /pinochle/.test(location.pathname); }
    }
    s.setProperty('top', top, 'important'); s.setProperty('left', gap + 'px', 'important'); s.setProperty('right', 'auto', 'important');
    if (!marked()) s.setProperty('display', hide ? 'none' : 'block', 'important');
  }
  // The games measure what is on the title screen to size their logo. In a wrapper that has no box of its own, this button isn't counted
  var wrap = D.createElement('div'); wrap.style.setProperty('display', 'contents', 'important'); wrap.appendChild(chip);
  title.insertBefore(wrap, me ? me.nextSibling : title.firstChild); place(); W.addEventListener('resize', place); W.addEventListener('load', place);
  if (me && W.MutationObserver) new MutationObserver(place).observe(title, { attributes: true, attributeFilter: ['hidden'] });
})();
