/* Shared behaviour for the Home mockup tiles.
   The Home page tells each tile to play or pause (so only the one you are looking at moves). */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var paused = false;
  var tile = document.querySelector('.tile');

  function setPaused(p) {
    paused = p;
    (document.getAnimations ? document.getAnimations() : []).forEach(function (a) {
      if (a.constructor && a.constructor.name === 'CSSTransition') return;
      if (p) a.pause(); else if (a.playState === 'paused') a.play();
    });
    Array.prototype.forEach.call(document.querySelectorAll('video'), function (v) {
      if (p) v.pause(); else { var r = v.play(); if (r && r.catch) r.catch(function () {}); }
    });
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== 'valideity-motion') return;
    setPaused(e.data.action === 'pause');
  });

  /* runs fn after ms of playing time (the clock stops while paused) */
  function later(ms, fn) {
    var left = ms;
    var t = setInterval(function () {
      if (paused) return;
      left -= 100;
      if (left <= 0) { clearInterval(t); fn(); }
    }, 100);
  }

  function el(tag, cls, parent) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (parent) parent.appendChild(n);
    return n;
  }

  /* shows the shots one after another; tall ones scroll to their end while on screen */
  function sequence(box, shots, onShow) {
    var imgs = shots.map(function (s) {
      var img = el('img', 'shot', box);
      img.alt = '';
      img.src = s.src;
      if (s.pos) { img.style.height = '100%'; img.style.objectFit = 'cover'; img.style.objectPosition = s.pos; }
      return img;
    });
    var i = 0;
    function show(n) {
      var s = shots[n], img = imgs[n], hold = s.hold || 2800;
      imgs.forEach(function (m, k) { m.classList.toggle('is-on', k === n); });
      if (onShow) onShow(s, n);
      if (reduce) return;
      function pan() {
        var extra = img.offsetHeight - box.offsetHeight;
        img.getAnimations().forEach(function (a) { if (!(a.constructor && a.constructor.name === 'CSSTransition')) a.cancel(); });
        if (extra > 8) {
          var a = img.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(0)', offset: .18 }, { transform: 'translateY(-' + extra + 'px)', offset: .88 }, { transform: 'translateY(-' + extra + 'px)' }], { duration: hold, easing: 'ease-in-out', fill: 'forwards' });
          if (paused) a.pause();
        }
      }
      if (img.complete && img.naturalWidth) pan(); else img.addEventListener('load', pan, { once: true });
    }
    show(0);
    if (!reduce && shots.length > 1) (function next() { later(shots[i].hold || 2800, function () { i = (i + 1) % shots.length; show(i); next(); }); })();
  }

  var STATUS = '<span>9:41</span><span><svg viewBox="0 0 54 14" aria-hidden="true"><rect x="0" y="9" width="3" height="5" rx="1"/><rect x="5" y="6" width="3" height="8" rx="1"/><rect x="10" y="3" width="3" height="11" rx="1"/><rect x="15" y="0" width="3" height="14" rx="1"/><path d="M30 13l-3-3.2a4.4 4.4 0 0 1 6 0zM24.6 7.3a8 8 0 0 1 10.8 0l-1.6 1.7a5.6 5.6 0 0 0-7.6 0z"/><rect x="38" y="2" width="13" height="10" rx="2.5"/><rect x="52" y="5" width="2" height="4" rx="1"/></svg></span>';

  /* a phone with a status bar; options: sa (screen width / height), shots, label */
  function phone(o) {
    el('div', 'floor', tile);
    var p = el('div', 'phone', tile);
    if (o.sa) p.style.setProperty('--sa', o.sa);
    [['l', 17, 4.2], ['l', 24.5, 8], ['l', 34, 8], ['r', 27, 12.5]].forEach(function (b) {
      var i = el('i', 'btn btn--' + b[0], p);
      i.style.top = b[1] + '%';
      i.style.height = b[2] + '%';
    });
    var glass = el('div', 'glass', el('div', 'lip', el('div', 'band', p)));
    var screen = el('div', 'screen', glass);
    el('div', 'status', screen).innerHTML = STATUS;
    var view = el('div', 'view', screen);
    el('i', 'island', glass);
    el('i', 'lens', glass);
    el('i', 'shine', glass);
    [['left:0;top:11%'], ['right:0;top:11%'], ['left:0;bottom:11%'], ['right:0;bottom:11%']].forEach(function (s) { el('i', 'seam', p).style.cssText = s[0]; });
    var pill = o.shots.some(function (s) { return s.label; }) ? el('div', 'pill', tile) : null;
    sequence(view, o.shots, function (s) { if (pill) pill.textContent = s.label; });
  }

  /* a browser window; options: address, shots (with optional label or score) */
  function browser(o) {
    var w = el('div', 'window', tile);
    var bar = el('div', 'bar', w);
    bar.innerHTML = '<i></i><i></i><i></i><span></span>';
    bar.querySelector('span').textContent = o.address;
    var page = el('div', 'page', w);
    var pill = o.shots.some(function (s) { return s.label; }) ? el('div', 'pill', tile) : null;
    var score = o.shots.some(function (s) { return s.score; }) ? el('div', 'score', tile) : null;
    var shown = 0;
    sequence(page, o.shots, function (s) {
      if (pill) pill.textContent = s.label;
      if (!score) return;
      score.innerHTML = '<small></small><b></b>';
      score.firstChild.textContent = s.score.label;
      var b = score.lastChild, from = shown, to = s.score.value, t0 = null;
      shown = to;
      if (reduce) { b.textContent = to + '%'; return; }
      b.textContent = from + '%';
      requestAnimationFrame(function step(t) {
        if (t0 === null) t0 = t;
        var k = Math.min(1, (t - t0) / 900);
        b.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))) + '%';
        if (k < 1) requestAnimationFrame(step);
      });
    });
  }

  /* four panels; each moves between its views. A view is [image, zoom (% of the panel), focus x, focus y] */
  function grid(o) {
    var g = el('div', 'grid', el('div', 'gridwrap', tile));
    o.cells.forEach(function (views, i) {
      var cell = el('div', 'cell', g);
      cell.style.setProperty('--gx', (i % 3) * 45 + '%');
      cell.style.setProperty('--gy', (i % 2) * 100 + '%');
      var card = el('div', 'card', cell);
      var imgs = views.map(function (v, k) {
        var img = el('img', k ? '' : 'is-on', card);
        img.alt = '';
        img.src = v[0];
        img.style.width = v[1] + '%';
        img.style.transform = 'translate(-' + v[2] + '%, -' + v[3] + '%)';
        return img;
      });
      if (reduce) return;
      card.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-4%)' }, { transform: 'translateY(0)' }], { duration: 4200 + i * 370, delay: -i * 600, iterations: Infinity, easing: 'ease-in-out' });
      var on = 0;
      function zoom(k) { imgs[k].animate([{ width: views[k][1] + '%' }, { width: views[k][1] * 1.12 + '%' }], { duration: 3600, easing: 'ease-out', fill: 'forwards' }); }
      zoom(0);
      later(1200 + [0, 2, 3, 1][i % 4] * 700, function swap() {
        var next = (on + 1) % imgs.length;
        zoom(next);
        imgs[next].classList.add('is-on');
        imgs[on].classList.remove('is-on');
        on = next;
        later(3000, swap);
      });
    });
  }

  window.Mock = { phone: phone, browser: browser, grid: grid };
})();
