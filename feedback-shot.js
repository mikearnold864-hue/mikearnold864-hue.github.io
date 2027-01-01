// The "Attach a screenshot" button on the feedback form of every game and lesson. © 2026 TrixOn Games. All rights reserved.
// Each form stays the game's own, so this never names a game or app. Plain older-style script, so it runs on old phones too.
// The picture is kept for 90 days by online-table/src/shots.js, and the feedback email gets a link to it. Nobody who sends one sees that link.
//   var shot = FeedbackShot(textarea, {kids:true})   puts the button under the typing box. kids: for the children's games
//   shot.up()        saves the picture. Always finishes, even if it fails, so the words still go
//   shot.words(text) adds the link (or "it didn't go through") to the email, above "From:"
//   shot.sent()      what to say on the thank-you page
//   shot.failed()    the email failed: takes the button away and says what to add to "Share instead"
(function () {
  var D = document, LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), API = (LOCAL ? 'http://localhost:8787' : 'https://mikearnold864-hue-github-io.mikearnold864.workers.dev') + '/feedback-picture',
    MAIL = '<a href="mailto:admin@trixongames.com" style="color:inherit">admin@trixongames.com</a>';
  var EN = { add: 'Attach a screenshot (optional)', off: 'Remove screenshot', alt: 'Your screenshot', wait: 'Getting your picture...', bad: 'That picture couldn’t be used. Try another one.',
      note: 'Please check that it doesn’t show anything private. It’s kept on a server run for us by Cloudflare, and erased after 90 days.', kids: 'Please check that it doesn’t show your child’s name or face. It’s kept on a server run for us by Cloudflare, and erased after 90 days.',
      sent: 'Your feedback was sent.', both: 'Your feedback and screenshot were sent.', lost: 'Your words were sent, but the screenshot didn’t go through. You can email it to ' + MAIL + '.', share: ' Your screenshot isn’t in it, so add that yourself.' },
    ES = { add: 'Agregar una captura (opcional)', off: 'Quitar la captura', alt: 'Tu captura de pantalla', wait: 'Cargando la imagen...', bad: 'No se pudo usar esa imagen. Prueba con otra.',
      kids: 'Revisa que no muestre el nombre ni la cara de tu hijo o hija. Se guarda en un servidor de Cloudflare y se borra después de 90 días.',
      sent: 'Tu comentario fue enviado.', both: 'Tu comentario y la captura fueron enviados.', lost: 'Tu comentario fue enviado, pero la captura no. Puedes mandarla por correo a ' + MAIL + '.', share: ' La captura no va incluida, así que agrégala tú.' };
  ES.note = ES.kids;
  var css = D.createElement('style');
  css.textContent = '#fbshot{display:block;text-align:left;margin:0}#fbshot[hidden]{display:none}.fbf #fbshot{margin-bottom:12px}#fbshot .fbsb{display:inline-block;position:relative;box-sizing:border-box;width:auto;min-height:48px;margin:0;padding:10px 16px;border:2px solid currentColor;border-radius:14px;background:none;box-shadow:none;color:inherit;font:600 17px/24px Outfit,system-ui,sans-serif;text-shadow:none;cursor:pointer;touch-action:manipulation}' +
    '#fbshot .fbsb svg{display:inline-block;width:24px;height:24px;margin:0 10px 0 0;vertical-align:top}#fbshot input{position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;padding:0;border:0;margin:0}#fbshot .fbsb.on{outline:3px solid #1f6fd6;outline-offset:2px}' +
    '#fbshot .fbsp{display:flex;align-items:center}#fbshot img{display:block;height:84px;width:auto;max-width:110px;object-fit:cover;border-radius:10px;margin:0 12px 0 0;border:1px solid #0003}#fbshot p{margin:8px 0 0;font-size:14px;line-height:1.4;font-weight:500;text-align:left}#fbshot p.bad{font-weight:700;font-size:16px}';
  D.head.appendChild(css);

  // Made smaller before it's sent, which also leaves out where a photo was taken.
  function shrink(file, ok, no) {
    var u = URL.createObjectURL(file), i = new Image();
    i.onerror = function () { URL.revokeObjectURL(u); no(); };
    i.onload = function () {
      var W = i.naturalWidth, H = i.naturalHeight, k = Math.min(1, 2000 / Math.max(W, H)), c = D.createElement('canvas'), q = [.82, .65, .45, .3], n = 0;
      if (!W || !H) return no();
      c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(H * k)); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      (function go() { c.toBlob(function (b) {
        if (!b) return no(); if (b.size > 6e5 && ++n < q.length) return go(); if (b.size > 8e5) return no();
        var r = new FileReader(); r.onerror = no; r.onload = function () { ok({ data: r.result.split(',')[1], url: URL.createObjectURL(b) }); }; r.readAsDataURL(b);
      }, 'image/jpeg', q[n]); })();
    };
    i.src = u;
  }

  window.FeedbackShot = function (after, o) {
    var T = /^es/.test(D.documentElement.lang) ? ES : EN, pic = null, link = '', lost = false, reading = null, turn = 0, box = D.createElement('div'); o = o || {}; box.id = 'fbshot'; after.parentNode.insertBefore(box, after.nextSibling);
    function off() { if (pic) URL.revokeObjectURL(pic.url); pic = null; link = ''; }
    function draw(say, focus) {
      if (pic) {
        box.innerHTML = '<div class="fbsp"><img alt="' + T.alt + '"><button type="button" class="fbsb">' + T.off + '</button></div><p>' + (o.kids ? T.kids : T.note) + '</p>'; box.querySelector('img').src = pic.url;
        var b = box.querySelector('button'); b.onclick = function () { off(); draw('', true); }; if (focus) b.focus({ preventScroll: true });
      } else {
        box.innerHTML = '<label class="fbsb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v13H3Z"/><circle cx="12" cy="13" r="4"/></svg>' + T.add + '<input type="file" accept="image/*"></label><p role="alert" class="bad"' + (say ? '' : ' hidden') + '>' + (say || '') + '</p>';
        var f = box.querySelector('input'), l = box.querySelector('label'); f.onfocus = function () { l.className = 'fbsb on'; }; f.onblur = function () { l.className = 'fbsb'; }; f.onchange = function () { if (f.files[0]) take(f.files[0]); }; if (focus) f.focus({ preventScroll: true });
      }
    }
    function take(file) {
      var me = ++turn; draw(T.wait); box.querySelector('p').className = '';
      reading = new Promise(function (done) { shrink(file, function (p) { if (me == turn) { pic = p; link = ''; draw('', true); } done(); }, function () { if (me == turn) draw(T.bad, true); done(); }); });
    }
    draw('');
    return {
      up: function () {
        return Promise.resolve(reading).then(function () {
          if (!pic || link) return; var b = box.querySelector('button'); if (b) b.style.visibility = 'hidden';
          return new Promise(function (done) {
            var t = setTimeout(done, 45000);
            fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ data: pic.data }) }).then(function (r) { return r.json(); }).then(function (j) { if (j.id) link = 'https://trixongames.com/feedback-picture/#' + j.id; }).catch(function () { }).then(function () { clearTimeout(t); done(); });
          });
        }).then(function () { lost = !!pic && !link; });
      },
      words: function (t) { var s = link ? 'Screenshot: ' + link + '\n(erased after 90 days)' : lost ? 'Screenshot: they attached one, but it didn’t go through' : '', i = t.lastIndexOf('\n\nFrom: '); return s && i >= 0 ? t.slice(0, i) + '\n\n' + s + t.slice(i) : t; },
      sent: function () { return lost ? T.lost : pic ? T.both : T.sent; },
      failed: function () { box.hidden = true; return pic ? T.share : ''; }
    };
  };
})();
