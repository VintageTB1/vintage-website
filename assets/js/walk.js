/* Vintage Advertising: house walk-through.
   Scrolling moves through a sequence of pre-cut pictures of the house (drawn on a canvas, eased) and fades in the plaque of the room you are standing in.
   No video seeking, so it stays smooth. Pictures load coarse to fine, so the walk works while it is still loading.
   Only a small window of pictures around the current one is kept decoded, so memory stays low on phones.
   Falls back to stacked still photographs when motion is reduced, data saver is on, or the pictures cannot load.
   Animates opacity and transform only. Never blocks the page. */
(function () {
  'use strict';
  var walk = document.getElementById('walk');
  if (!walk) return;
  var root = document.documentElement;
  var canvas = walk.querySelector('.walk__video');
  var rooms = Array.prototype.slice.call(walk.querySelectorAll('.room'));
  var bar = walk.querySelector('.walk__progress i');
  var index = walk.querySelector('.walk__index');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn = navigator.connection;
  var saveData = !!(conn && conn.saveData);

  function stills() {
    root.classList.remove('has-walk');
    rooms.forEach(function (r) { r.removeAttribute('inert'); r.classList.remove('is-active'); });
    closeAll();
  }
  var bitmaps = {};
  function closeAll() {
    Object.keys(bitmaps).forEach(function (k) { try { bitmaps[k].close(); } catch (e) { /* already closed */ } });
    bitmaps = {};
  }
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d', { alpha: false }) : null;
  if (reduce || saveData || !ctx || !window.createImageBitmap || !window.fetch || !root.classList.contains('has-walk')) { stills(); return; }

  var small = matchMedia('(max-width: 760px)').matches;
  var dir = canvas.getAttribute(small ? 'data-mobile' : 'data-desktop');
  var N = parseInt(canvas.getAttribute(small ? 'data-mobile-count' : 'data-desktop-count'), 10);
  var FW = parseInt(canvas.getAttribute(small ? 'data-mobile-w' : 'data-desktop-w'), 10);
  var FH = parseInt(canvas.getAttribute(small ? 'data-mobile-h' : 'data-desktop-h'), 10);
  var DUR = parseFloat(canvas.getAttribute('data-duration')) || 16.7;
  if (!dir || !N || N < 2 || !FW || !FH) { stills(); return; }
  canvas.width = FW; canvas.height = FH;

  var SPAN = 15;   // scroll length in screens of 60% height: more = slower walk (set on the section too)
  walk.style.setProperty('--walk-vh', small ? 11 : SPAN);

  var WIN = small ? 8 : 5;          // how many pictures either side of the current one stay decoded
  var blobs = new Array(N);         // compressed pictures, kept for the whole visit (small)
  var pending = {};                 // decode requests in flight
  var drawn = { i: -1, a: -1 };
  var tCur = 0, tTar = 0, running = false, lastTs = 0, firstShown = false, failed = 0, loadedCount = 0;

  function name(i) { var s = String(i); while (s.length < 4) s = '0' + s; return dir + s + '.webp'; }

  /* load order: first and last, then every 16th, 8th, 4th, 2nd, then the rest, so a coarse walk works straight away */
  var order = [], seen = {};
  function add(i) { if (i >= 0 && i < N && !seen[i]) { seen[i] = 1; order.push(i); } }
  add(0); add(N - 1);
  [16, 8, 4, 2, 1].forEach(function (step) { for (var i = 0; i < N; i += step) add(i); });
  var next = 0, active = 0, MAXPAR = small ? 4 : 6;
  function pump() {
    while (active < MAXPAR && next < order.length) {
      (function (i) {
        active++;
        fetch(name(i)).then(function (r) { if (!r.ok) throw new Error('http'); return r.blob(); }).then(function (b) {
          blobs[i] = b; loadedCount++; active--; decodeNear(); kick(); pump();
        }).catch(function () {
          active--; failed++;
          if (i === 0 || failed > 12) { if (!firstShown) stills(); }
          pump();
        });
      })(order[next++]);
    }
  }

  function wantWindow(center) {
    var lo = Math.max(0, center - WIN), hi = Math.min(N - 1, center + WIN);
    return { lo: lo, hi: hi };
  }
  function decodeNear() {
    var c = Math.round(curFrame());
    var w = wantWindow(c);
    Object.keys(bitmaps).forEach(function (k) {
      var n = Number(k);
      if (n < w.lo || n > w.hi) { try { bitmaps[k].close(); } catch (e) { /* already closed */ } delete bitmaps[k]; }
    });
    /* nearest first, so what you are looking at decodes before what is further away */
    for (var d = 0; d <= WIN; d++) {
      [c - d, c + d].forEach(function (i) {
        if (i < w.lo || i > w.hi || bitmaps[i] || pending[i] || !blobs[i]) return;
        pending[i] = true;
        createImageBitmap(blobs[i]).then(function (bm) {
          delete pending[i];
          var cc = Math.round(curFrame()), ww = wantWindow(cc);
          if (i < ww.lo || i > ww.hi) { try { bm.close(); } catch (e) { /* nothing */ } return; }
          bitmaps[i] = bm; drawn.i = -1; kick();
        }).catch(function () { delete pending[i]; });
      });
    }
  }
  function curFrame() { return Math.max(0, Math.min(N - 1, (tCur / Math.max(0.1, DUR - 0.04)) * (N - 1))); }

  /* nearest decoded picture to a frame number (or -1) */
  function nearest(i) {
    if (bitmaps[i]) return i;
    for (var d = 1; d <= WIN; d++) { if (bitmaps[i - d]) return i - d; if (bitmaps[i + d]) return i + d; }
    return -1;
  }
  function paint(atRest) {
    var f = curFrame(), i0 = Math.floor(f), a = f - i0;
    if (i0 >= N - 1) { i0 = N - 1; a = 0; }
    /* while moving, blend neighbouring pictures for smoothness; when you stop, snap to one sharp picture (no double image) */
    if (atRest) { if (a >= 0.5 && i0 < N - 1) i0++; a = 0; }
    var qa = Math.round(a * 16) / 16;
    if (drawn.i === i0 && drawn.a === qa) return;
    var b0 = nearest(i0);
    if (b0 < 0) return;
    ctx.globalAlpha = 1;
    ctx.drawImage(bitmaps[b0], 0, 0, FW, FH);
    if (qa > 0 && bitmaps[i0 + 1]) { ctx.globalAlpha = qa; ctx.drawImage(bitmaps[i0 + 1], 0, 0, FW, FH); ctx.globalAlpha = 1; }
    drawn.i = i0; drawn.a = qa;
    if (!firstShown) { firstShown = true; canvas.style.backgroundImage = 'none'; }
  }

  var from = rooms.map(function (r) { return parseFloat(r.getAttribute('data-from')); });
  var to = rooms.map(function (r) { return parseFloat(r.getAttribute('data-to')); });
  rooms.forEach(function (r) { r.setAttribute('inert', ''); });

  function progress() {
    var r = walk.getBoundingClientRect();
    var total = r.height - innerHeight;
    return total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
  }
  var activeIdx = -1;
  function setActive(i) {
    if (i === activeIdx) return;
    activeIdx = i;
    rooms.forEach(function (r, k) {
      var on = k === i;
      r.classList.toggle('is-active', on);
      if (on) r.removeAttribute('inert'); else r.setAttribute('inert', '');
    });
    if (index) Array.prototype.forEach.call(index.children, function (b) {
      b.setAttribute('aria-current', String(Number(b.getAttribute('data-room')) === i));
    });
  }
  var lastDecodeAt = -1;
  function frame(ts) {
    var dt = Math.min(0.1, (ts - (lastTs || ts)) / 1000); lastTs = ts;
    var p = progress();
    tTar = p * Math.max(0, DUR - 0.04);
    var k = 1 - Math.exp(-dt * 12);          // frame-rate independent easing
    tCur += (tTar - tCur) * k;
    if (Math.abs(tTar - tCur) < 0.004) tCur = tTar;
    var c = Math.round(curFrame());
    if (c !== lastDecodeAt) { lastDecodeAt = c; decodeNear(); }
    paint(tCur === tTar);
    var idx = -1;
    for (var i = 0; i < rooms.length; i++) if (tTar >= from[i] && tTar <= to[i]) { idx = i; break; }
    setActive(idx);
    if (bar) bar.style.transform = 'scaleY(' + p.toFixed(4) + ')';
    if (tCur !== tTar) requestAnimationFrame(frame); else { running = false; lastTs = 0; paint(true); }
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  /* if nothing has been drawn after a while, show the stills instead of an empty stage */
  setTimeout(function () { if (!firstShown && root.classList.contains('has-walk')) stills(); }, 20000);
  pump();
  kick();

  /* room index: jump to the middle of a room */
  if (index) index.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button'); if (!b) return;
    var i = Number(b.getAttribute('data-room'));
    var mid = (from[i] + to[i]) / 2;
    var r = walk.getBoundingClientRect(), total = r.height - innerHeight;
    var y = scrollY + r.top + (mid / Math.max(0.1, DUR - 0.04)) * total;
    scrollTo({ top: y, behavior: 'smooth' });
  });
})();
