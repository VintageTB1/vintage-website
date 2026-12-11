/* Vintage Advertising: house walk-through.
   Scrolling moves a video through the house (currentTime follows scroll, eased) and fades in the plaque of the room you are standing in.
   Falls back to stacked still photographs when motion is reduced, data saver is on, or the video cannot load.
   Animates opacity and transform only. Never blocks the page. */
(function () {
  'use strict';
  var walk = document.getElementById('walk');
  if (!walk) return;
  var root = document.documentElement;
  var stage = walk.querySelector('.walk__stage');
  var video = walk.querySelector('.walk__video');
  var rooms = Array.prototype.slice.call(walk.querySelectorAll('.room'));
  var bar = walk.querySelector('.walk__progress i');
  var index = walk.querySelector('.walk__index');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn = navigator.connection;
  var saveData = !!(conn && conn.saveData);

  function stills() {
    root.classList.remove('has-walk');
    rooms.forEach(function (r) { r.removeAttribute('inert'); r.classList.remove('is-active'); });
    if (video) { try { video.pause(); video.removeAttribute('src'); while (video.firstChild) video.removeChild(video.firstChild); video.load(); } catch (e) { /* nothing to undo */ } }
  }
  if (reduce || saveData || !video || !root.classList.contains('has-walk')) { stills(); return; }

  var small = matchMedia('(max-width: 760px)').matches;
  var DUR = 16.7, tCur = 0, tTar = 0, ready = false, running = false, lastTs = 0, primed = false;
  var SPAN = 15;   // scroll length in screens of 60% height: more = slower walk (set on the section too)
  walk.style.setProperty('--walk-vh', small ? 11 : SPAN);

  video.muted = true; video.setAttribute('playsinline', ''); video.preload = 'auto';
  video.src = small ? video.getAttribute('data-mobile') : video.getAttribute('data-desktop');
  video.addEventListener('loadedmetadata', function () { if (video.duration && isFinite(video.duration)) DUR = video.duration; ready = true; kick(); });
  video.addEventListener('seeked', kick);
  video.addEventListener('error', stills);
  setTimeout(function () { if (video.readyState < 2 && root.classList.contains('has-walk')) stills(); }, 20000);

  var from = rooms.map(function (r) { return parseFloat(r.getAttribute('data-from')); });
  var to = rooms.map(function (r) { return parseFloat(r.getAttribute('data-to')); });
  rooms.forEach(function (r) { r.setAttribute('inert', ''); });

  /* Some phones will not scrub a video until it has been started once by a touch: prime it silently. */
  function prime() {
    if (primed) return; primed = true;
    var p = video.play(); if (p && p.then) p.then(function () { video.pause(); kick(); }).catch(function () { /* scrubbing may still work */ });
  }
  addEventListener('touchstart', prime, { passive: true, once: true });
  addEventListener('pointerdown', prime, { passive: true, once: true });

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
  function frame(ts) {
    var dt = Math.min(0.1, (ts - (lastTs || ts)) / 1000); lastTs = ts;
    var p = progress();
    tTar = p * Math.max(0, DUR - 0.04);
    var k = 1 - Math.exp(-dt * 12);          // frame-rate independent easing
    tCur += (tTar - tCur) * k;
    if (Math.abs(tTar - tCur) < 0.004) tCur = tTar;
    /* Every frame in the file is a keyframe, so a seek is cheap. Never queue a new seek while one is still running, and only seek when the picture would actually change (one frame is 1/24 s). */
    if (ready && !video.seeking && Math.abs(video.currentTime - tCur) >= 0.02) {
      try { video.currentTime = Math.round(tCur * 24) / 24 + 0.001; } catch (e) { /* seeking not ready yet */ }
    }
    var idx = -1;
    for (var i = 0; i < rooms.length; i++) if (tTar >= from[i] && tTar <= to[i]) { idx = i; break; }
    setActive(idx);
    if (bar) bar.style.transform = 'scaleY(' + p.toFixed(4) + ')';
    if (tCur !== tTar || video.seeking) requestAnimationFrame(frame); else { running = false; lastTs = 0; }
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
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
