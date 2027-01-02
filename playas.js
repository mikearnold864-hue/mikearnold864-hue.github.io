// "Choose for me" at the top of the Play as page, in every TrixOn game. © 2026 TrixOn Games. All rights reserved.
// A game loads it once in the head: <script src="/playas.js" defer></script>
// It presses one of the game's own character buttons at random, never the one already chosen, so each game saves the choice its own way.
// Plain older-style script, so the same file runs on old phones.
(function () {
  var D = document, SEL = '.avs button[data-av],.av button[data-i]', css = D.createElement('style');
  css.textContent = '.avs .cfm,.av .cfm{grid-column:1/-1;display:flex!important;flex-direction:row!important;align-items:center;justify-content:center;width:100%;min-height:54px;margin:0 0 4px;padding:8px 14px!important;border:0!important;border-radius:16px!important;background:linear-gradient(#ffffff2e,#0000 55%),#231c6b!important;color:#fff!important;font-size:19px!important;font-weight:800!important;line-height:1.2;box-shadow:inset 0 2px 1px #ffffff50,0 4px 0 #120d40,0 6px 10px #0004!important;text-align:center;cursor:pointer}' +
    '.cfm svg{width:30px!important;height:30px!important;margin:0 10px 0 0!important;flex:none}.cfm:active{transform:translateY(3px)}.cfm:focus-visible{outline:3px solid #3fe0c5;outline-offset:2px}';
  D.head.appendChild(css);
  function picks(box) { return Array.prototype.slice.call(box.querySelectorAll(SEL)); }
  function add() {
    var b = D.querySelector(SEL), all = D.querySelectorAll('.avs,.av'), i, x;
    if (!b) return;
    for (i = 0; i < all.length; i++) {
      if (!picks(all[i]).length || all[i].querySelector('.cfm')) continue;
      x = D.createElement('button'); x.type = 'button'; x.className = 'cfm';
      x.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="26" height="26" rx="6" fill="#fff"/><g fill="#e8001f"><circle cx="10" cy="10" r="2.8"/><circle cx="22" cy="10" r="2.8"/><circle cx="16" cy="16" r="2.8"/><circle cx="10" cy="22" r="2.8"/><circle cx="22" cy="22" r="2.8"/></g></svg>Choose for me';
      all[i].insertBefore(x, all[i].firstChild);
    }
  }
  D.addEventListener('click', function (e) {
    var t = e.target, box, l, p;
    while (t && t.nodeType === 1 && !t.classList.contains('cfm')) t = t.parentNode;
    if (!t || t.nodeType !== 1) return;
    e.stopPropagation(); e.preventDefault(); box = t.parentNode;
    l = picks(box).filter(function (b) { return b.getAttribute('aria-pressed') !== 'true'; });
    p = l[Math.floor(Math.random() * l.length)]; if (!p) return; p.click();
    setTimeout(function () { var on = box.querySelector('[aria-pressed="true"]'); add(); if (on) { if (on.focus) on.focus({ preventScroll: true }); if (on.scrollIntoView) on.scrollIntoView({ block: 'center' }); } }, 30);
  }, true);
  function start() { add(); new MutationObserver(add).observe(D.body, { childList: true, subtree: true }); }
  if (D.body) start(); else D.addEventListener('DOMContentLoaded', start);
})();
