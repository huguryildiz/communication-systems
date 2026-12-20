/* ==========================================================================
   web/backdrop.js — the cover page's backdrop.

   Radiant Shaders, "Analog Drift".

     MIT License. Copyright (c) 2025 Paul Bakaus.
     Permission is hereby granted, free of charge, to any person obtaining a
     copy of this software and associated documentation files (the "Software"),
     to deal in the Software without restriction, including without limitation
     the rights to use, copy, modify, merge, publish, distribute, sublicense,
     and/or sell copies of the Software, and to permit persons to whom the
     Software is furnished to do so, subject to the following conditions:
     The above copyright notice and this permission notice shall be included in
     all copies or substantial portions of the Software.
     THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
     IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
     FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL
     THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
     LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
     FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
     DEALINGS IN THE SOFTWARE.

   An oscilloscope in X–Y mode: two sinusoids drive the beam, one on each
   axis, and the trace drifts through Lissajous figures as their frequency
   ratio and phase change, with phosphor persistence behind it. It is the
   instrument an analog modulation lab reads, so it belongs to this course.

   Changed from the original: the traces use the signal tints (an amber
   trace with a cyan highlight, amber harmonics) on the cover's page colour,
   with fewer points per curve, and the figure
   sits in the left of the stage, where the CSS mask (`#backdrop` in
   `index.html`) lets it show. Mouse input and the standalone page's
   postMessage parameter channel are gone. Canvas 2D, no dependency. It draws
   at 30 frames a second, starts after the page has loaded, pauses when the
   tab is hidden or the canvas is off screen, and draws one still frame under
   reduced motion.
   ========================================================================== */
(function () {
  var canvas = document.getElementById('backdrop');
  if (!canvas) return;
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  // drift speed through the figures, and where the scope sits on the stage
  var DRIFT_SPEED = 0.5;
  var CENTER_X = 0.24, CENTER_Y = 0.5, SCALE = 1.0;
  // the cover's page colour, the signal tints
  var BG = '4, 5, 15', CYAN = '79, 190, 206', AMBER = '230, 179, 84';

  var W = 0, H = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'rgb(' + BG + ')'; ctx.fillRect(0, 0, W, H);
  }

  // waypoints in (a, b, delta): the figure eases from one to the next
  var waypoints = [
    { a: 1, b: 1, d: Math.PI / 2 }, { a: 1, b: 2, d: 0 },
    { a: 2, b: 3, d: Math.PI / 4 }, { a: 3, b: 2, d: Math.PI / 3 },
    { a: 3, b: 4, d: Math.PI / 6 }, { a: 2, b: 5, d: Math.PI / 2 },
    { a: 1, b: 3, d: Math.PI / 5 }, { a: 4, b: 3, d: Math.PI / 7 },
    { a: 3, b: 5, d: Math.PI / 3 }, { a: 1, b: 1, d: 0 }
  ];
  function waypoint(t) {
    var n = waypoints.length, c = ((t % n) + n) % n, i = Math.floor(c), f = c - i;
    f = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;   // ease in and out
    var p = waypoints[i], q = waypoints[(i + 1) % n];
    return { a: p.a + (q.a - p.a) * f, b: p.b + (q.b - p.b) * f, d: p.d + (q.d - p.d) * f };
  }

  // the graticule, breathing slowly
  function drawGrid(alpha) {
    var cx = W * CENTER_X, cy = H * CENTER_Y, s = Math.min(W, H) * 0.4 * SCALE;
    var div = 8, step = 2 * s / div, i, o;
    ctx.lineWidth = 0.5;
    ctx.strokeStyle = 'rgba(' + AMBER + ',' + alpha * 0.5 + ')';
    ctx.beginPath(); ctx.moveTo(cx - s, cy); ctx.lineTo(cx + s, cy); ctx.moveTo(cx, cy - s); ctx.lineTo(cx, cy + s); ctx.stroke();
    ctx.strokeStyle = 'rgba(' + AMBER + ',' + alpha * 0.25 + ')';
    ctx.beginPath();
    for (i = 1; i < div; i++) {
      if (i === div / 2) continue;
      o = -s + step * i;
      ctx.moveTo(cx + o, cy - s); ctx.lineTo(cx + o, cy + s);
      ctx.moveTo(cx - s, cy + o); ctx.lineTo(cx + s, cy + o);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(' + AMBER + ',' + alpha * 0.4 + ')';
    ctx.strokeRect(cx - s, cy - s, 2 * s, 2 * s);
  }

  // one Lissajous curve, with an optional glow pass under it
  var px = new Float64Array(1601), py = new Float64Array(1601);
  function drawCurve(a, b, delta, scale, rgb, alpha, lw, bloom, n) {
    var cx = W * CENTER_X, cy = H * CENTER_Y, s = Math.min(W, H) * scale * SCALE;
    var step = Math.PI * 2 * Math.max(Math.ceil(a), Math.ceil(b)) / n, i, k;
    for (i = 0; i <= n; i++) { px[i] = cx + Math.sin(a * i * step + delta) * s; py[i] = cy + Math.sin(b * i * step) * s; }
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgb(' + rgb + ')';
    if (bloom > 0) {
      ctx.globalAlpha = alpha * 0.15; ctx.lineWidth = lw + bloom;
      ctx.shadowColor = 'rgb(' + rgb + ')'; ctx.shadowBlur = bloom * 2;
      ctx.beginPath(); ctx.moveTo(px[0], py[0]);
      for (i = 1; i <= n; i++) ctx.lineTo(px[i], py[i]);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    // the beam is thicker where it moves slowly, as on a real tube
    ctx.globalAlpha = alpha;
    for (i = 0; i < n; i += 20) {
      var m = Math.min(i + 10, n - 1), dx = px[m + 1] - px[m], dy = py[m + 1] - py[m];
      ctx.lineWidth = lw * (0.6 + 1.2 / (1 + Math.sqrt(dx * dx + dy * dy) * 0.25));
      ctx.beginPath(); ctx.moveTo(px[i], py[i]);
      for (k = i + 1; k <= Math.min(i + 20, n); k++) ctx.lineTo(px[k], py[k]);
      ctx.stroke();
    }
    ctx.restore();
  }

  // state of the drift
  var time = 0, drift = 0, A = 1, B = 1, D = Math.PI / 2;
  function frame(dt, clear) {
    time += dt;
    drift += dt * DRIFT_SPEED * 0.06;
    var w = waypoint(drift);
    // the figure eases toward the waypoint only while time moves, so a still frame stays still
    if (dt > 0) { A += (w.a - A) * 0.03; B += (w.b - B) * 0.03; D += (w.d - D) * 0.03; }
    // phosphor persistence: each frame fades what was drawn before
    ctx.fillStyle = 'rgba(' + BG + ',' + (clear ? 1 : 0.05) + ')';
    ctx.fillRect(0, 0, W, H);
    drawGrid(0.04 + Math.sin(time * 0.3) * 0.02);
    // harmonics behind, then the main trace in amber with a cyan highlight
    drawCurve(A * 2, B * 2, D + time * 0.15, 0.32, AMBER, 0.12, 0.8, 0, 800);
    drawCurve(A * 3, B * 2, D * 1.5 + time * 0.08, 0.28, AMBER, 0.08, 0.6, 0, 800);
    drawCurve(A * 0.5, B * 0.5, D * 0.7 - time * 0.05, 0.38, AMBER, 0.06, 0.5, 0, 600);
    drawCurve(A, B, D, 0.35, AMBER, 0.7, 1.5, 0, 1600);
    drawCurve(A, B, D + 0.01, 0.35, CYAN, 0.35, 1.0, 12, 1600);   // one blurred pass is enough for the glow
  }

  var last = 0, prev = 0, running = true, needsResize = true, raf = 0;
  function render(now) {
    if (!running) return;
    if (now - last < 33) { raf = requestAnimationFrame(render); return; }
    if (needsResize) { resize(); needsResize = false; }
    var dt = prev ? Math.min((now - prev) / 1000, 0.05) : 0.033;
    prev = now; last = now;
    frame(dt, false);
    raf = requestAnimationFrame(render);
  }
  window.addEventListener('resize', function () {
    needsResize = true;
    if (prefersReduced) { resize(); needsResize = false; frame(0, true); }
  });

  var onScreen = true;
  function wake() {
    var want = onScreen && !document.hidden;
    // one pending frame at a time: a pause cancels it, a resume asks for a fresh one
    if (want && !running) { running = true; prev = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(render); }
    else if (!want) { running = false; cancelAnimationFrame(raf); }
  }

  function start() {
    resize(); needsResize = false;
    canvas.classList.add('is-on');
    // under reduced motion one settled figure is drawn and left still
    if (prefersReduced) { drift = 1.4; A = 2; B = 3; D = Math.PI / 4; frame(0, true); return; }
    raf = requestAnimationFrame(render);
    document.addEventListener('visibilitychange', wake);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; wake(); })
        .observe(canvas);
    }
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', function () { setTimeout(start, 120); });
})();
