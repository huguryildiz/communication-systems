/* ==========================================================================
   web/fig.js — Figure 1 on the cover page, drawn from the scroll position.

   Section 2.3 of the course, conventional AM, in three steps:
     1. the message m(t) = cos 2πf_m t, one tone, is traced out over three
        periods; one period is drawn when the page opens, the rest follow
        the scroll;
     2. it rides on a carrier: u(t) = A_c[1 + a m(t)] cos 2πf_c t with
        f_c = 12 f_m, drawn inside its envelope ±A_c[1 + a m(t)] (A_c = 1 on the plot), while the
        modulation index a rises from 0.2 to 1;
     3. the power efficiency of one-tone AM, η = a²/(2 + a²), the share of
        the transmitted power that sits in the sidebands, with the operating
        point moving from a = 0.2 (η = 2.0 %) to a = 1 (η = 1/3).
   Step 3 is the curve that step 2's waveform lives on: the carrier that
   makes the envelope easy to read is the power that carries no message.

   The drawing is a pure function of how far the reader has scrolled through
   #track, so it never runs on its own and needs no reduced-motion branch.
   index.html styles the canvas with CSS custom properties (--cyan, --green,
   --red, --fig-axis, --fig-text, --fig-grid) and data attributes
   (data-pad="L,R,T,B", data-glow), and receives the state through
   window.onFig(state) to update the caption and the label.
   ========================================================================== */
(function () {
  var cv = document.getElementById('plot'), ctx = cv.getContext('2d');
  var track = document.getElementById('track'), fig = document.getElementById('fig');
  var NP = 3, FC = 12;                    // message periods shown; carrier cycles per message period
  var N = 1800;                           // samples across the window
  var A_LO = 0.2, A_HI = 1;               // modulation index range
  var UP0 = 1;                            // message periods already drawn when the page opens
  var W = 0, H = 0, dpr = 1, C = {};
  var pad = (cv.dataset.pad || '40,16,24,40').split(',').map(Number);
  var L = pad[0], R = pad[1], T = pad[2], B = pad[3];
  var GLOW = cv.hasAttribute('data-glow');

  // one-tone efficiency: sideband power over total power
  function eta(a) { return a * a / (2 + a * a); }

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { return v * v * (3 - 2 * v); }
  function css(n) { return getComputedStyle(cv).getPropertyValue(n).trim(); }

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    C = { cyan: css('--cyan'), green: css('--green'), red: css('--red'),
          axis: css('--fig-axis'), text: css('--fig-text'), grid: css('--fig-grid') };
  }
  function progress() {
    var r = track.getBoundingClientRect();
    var st = parseFloat(getComputedStyle(fig).top) || 0;
    var span = r.height - fig.offsetHeight;
    return span > 0 ? clamp((st - r.top) / span) : 0;
  }
  function fx(u) { return L + u * (W - L - R); }
  function fy(v, lo, hi) { return T + (1 - (v - lo) / (hi - lo)) * (H - T - B); }

  function stroke(pts, color, width, alpha, glow, dash) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round';
    if (dash) ctx.setLineDash(dash);
    if (glow && GLOW) { ctx.shadowColor = color; ctx.shadowBlur = 10; }
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) i ? ctx.lineTo(pts[i][0], pts[i][1]) : ctx.moveTo(pts[i][0], pts[i][1]);
    ctx.stroke(); ctx.restore();
  }
  function text(txt, x, y, align, color, alpha, font) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.textAlign = align || 'left';
    ctx.font = font || 'italic 15px "Iowan Old Style", Palatino, Georgia, serif'; ctx.fillText(txt, x, y); ctx.restore();
  }

  // the message at position u in [0,1] of the window: one tone, NP periods
  function msg(u) { return Math.cos(2 * Math.PI * NP * u); }

  // samples of f(u) from u = 0 to u = upto
  function trace(f, upto, lo, hi) {
    var pts = [], n = Math.max(1, Math.round(N * upto));
    for (var i = 0; i <= n; i++) { var u = upto * i / n; pts.push([fx(u), fy(f(u), lo, hi)]); }
    return pts;
  }

  function drawTime(st, alpha) {
    var lo = -2.3, hi = 2.3, y0 = fy(0, lo, hi);
    ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = C.axis; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(L, y0); ctx.lineTo(W - R, y0); ctx.moveTo(L, T); ctx.lineTo(L, H - B); ctx.stroke();
    ctx.restore();
    text('t', W - R, y0 + 20, 'right', C.text, alpha);

    if (st.stage === 0) {
      // the whole message faint and dashed, the part sent so far bright
      stroke(trace(msg, 1, lo, hi), C.text, 1, .35 * alpha, false, [4, 5]);
      stroke(trace(msg, st.upto / NP, lo, hi), C.cyan, 2.2, alpha, true);
      text('m(t)', L + 8, T + 2, 'left', C.cyan, alpha);
    } else {
      var a = st.a;
      function env(u) { return 1 + a * msg(u); }
      // the modulated carrier, then its upper and lower envelopes
      stroke(trace(function (u) { return env(u) * Math.cos(2 * Math.PI * NP * FC * u); }, 1, lo, hi),
             C.green, 1.3, alpha, true);
      stroke(trace(env, 1, lo, hi), C.cyan, 1.6, .85 * alpha, false, [5, 4]);
      stroke(trace(function (u) { return -env(u); }, 1, lo, hi), C.cyan, 1.6, .85 * alpha, false, [5, 4]);
      text('u(t)', L + 8, T + 2, 'left', C.green, alpha);
      text('envelope ±[1 + a m(t)]', W - R, T + 2, 'right', C.cyan, alpha);
    }
  }

  function drawEta(sc, op, alpha) {
    var lo = 0, hi = 0.4;
    function ux(a) { return a; }
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath();
    for (var g = 0.1; g <= hi + 1e-9; g += 0.1) { var y = Math.round(fy(g, lo, hi)) + .5; ctx.moveTo(L, y); ctx.lineTo(W - R, y); }
    ctx.stroke();
    ctx.strokeStyle = C.axis; ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, H - B); ctx.lineTo(W - R, H - B); ctx.stroke();
    ctx.fillStyle = C.text; ctx.font = '12px Inter, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ['0', '0.25', '0.5', '0.75', '1'].forEach(function (t, x) { ctx.fillText(t, fx(ux(x / 4)), H - B + 16); });
    ctx.textAlign = 'right';
    [0.1, 0.2, 0.3, 0.4].forEach(function (v) { ctx.fillText(v.toFixed(1), L - 8, fy(v, lo, hi) + 4); });
    // the ceiling: one third at a = 1
    ctx.strokeStyle = C.text; ctx.setLineDash([2, 5]); ctx.beginPath();
    ctx.moveTo(L, fy(1 / 3, lo, hi)); ctx.lineTo(W - R, fy(1 / 3, lo, hi)); ctx.stroke();
    ctx.restore();
    text('a', W - R, H - B + 34, 'right', C.text, alpha);
    text('η', L + 8, T + 12, 'left', C.red, alpha);
    text('1/3', L + 8, fy(1 / 3, lo, hi) - 8, 'left', C.text, alpha, '12px Inter, -apple-system, sans-serif');

    var draw = ease(clamp((sc - .2) / .45));
    if (draw > 0) {
      var pts = [];
      for (var i = 0; i <= 240; i++) { var a = i / 240; pts.push([fx(ux(a)), fy(eta(a), lo, hi)]); }
      ctx.save(); ctx.beginPath(); ctx.rect(L, 0, (W - L - R) * draw + 1, H); ctx.clip();
      stroke(pts, C.red, 2.2, alpha, true);
      ctx.restore();
      text('η = a²/(2 + a²)', fx(ux(0.1)), fy(0.2, lo, hi), 'left', C.red, alpha * draw);
    }
    var g2 = clamp((sc - .45) / .1);
    if (g2 > 0) {
      var px = fx(ux(op)), py = fy(eta(op), lo, hi);
      ctx.save(); ctx.globalAlpha = alpha * g2; ctx.strokeStyle = C.text; ctx.setLineDash([3, 4]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(px, H - B); ctx.lineTo(px, py); ctx.lineTo(L, py); ctx.stroke();
      ctx.setLineDash([]); ctx.fillStyle = C.green;
      if (GLOW) { ctx.shadowColor = C.green; ctx.shadowBlur = 12; }
      ctx.beginPath(); ctx.arc(px, py, 5, 0, 7); ctx.fill(); ctx.restore();
    }
  }

  function render() {
    if (!W) size();
    var p = progress();
    var sa = clamp(p / .34), sb = clamp((p - .36) / .28), sc = clamp((p - .68) / .3);
    var s = p < .35 ? 0 : p < .67 ? 1 : 2;
    var upto = UP0 + ease(sa) * (NP - UP0);
    var a = A_LO + (A_HI - A_LO) * ease(sb);
    var op = A_LO + (A_HI - A_LO) * ease(clamp((sc - .5) / .5));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    var tA = 1 - ease(clamp(sc / .3)), fA = ease(clamp((sc - .12) / .3));
    if (tA > 0) drawTime({ stage: s === 0 ? 0 : 1, upto: upto, a: a }, tA);
    if (fA > 0) drawEta(sc, op, fA);
    if (window.onFig) window.onFig({
      p: p, s: s, sa: sa, sb: sb, sc: sc,
      periods: Math.min(NP, Math.floor(upto + .001)), nperiods: NP,
      // the label follows the operating point once it is drawn, the waveform's index before that
      a: s === 2 && sc >= .45 ? op : a, eta: eta(s === 2 && sc >= .45 ? op : a)
    });
  }

  var queued = false;
  function queue() { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; render(); }); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', function () { size(); queue(); });
  size(); render();
})();
