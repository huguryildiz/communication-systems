/* ==========================================================================
   Module 3 — Angle modulation.

   The message changes the phase or the frequency of a sinusoidal carrier and
   leaves its amplitude alone. The module follows the textbook order: how FM
   and PM are written, the line spectrum a tone produces, the bandwidth of a
   general message, the circuits that make and undo these waves, and the FM
   broadcast system.

   Every result is derived step by step, one labelled equation a step, and
   every worked example is solved from the data to the final number. An
   example that does not fit one slide runs over two or three, titled
   (1/3), (2/3), (3/3). Each teaching section closes on a gallery, a
   laboratory and a code page.

   Colour, as everywhere in this course: cyan is the message and the
   transmitted wave, amber a filter or the channel, violet an intermediate
   quantity (the carrier, a phase, an instantaneous frequency), green the
   received or demodulated output, red an error. Noise takes no colour.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;

/* The canvas of a slide figure and of a gallery figure. */
const SZ  = o => Object.assign({w:560,h:380,pad:{l:58,r:26,t:24,b:44}}, o);
const EXO = o => Object.assign({w:520,h:250,pad:{l:60,r:26,t:24,b:40},ytarget:3}, o);
/* One panel placed inside a larger figure, for the stacked figures. */
const place = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const stack = (w, parts) => { let y = 0, s = '';
  parts.forEach(([svg, h]) => { s += place(svg, 0, y, w, h); y += h; });
  return `<svg viewBox="0 0 ${w} ${y}" xmlns="http://www.w3.org/2000/svg" role="img">${s}</svg>`; };
/* A panel of a stacked figure: the slide width, a given height. */
const PAN = (h, o) => Object.assign({w:560,h,pad:{l:58,r:26,t:24,b:42}}, o);
/* the renderer tweens with fractional frames; these figures switch at the midpoint */
const frameOf = (v, last) => v && v.frame!=null ? Math.round(v.frame) : last;
const TAU = 2*Math.PI;

/* An arrow from (x1, y1) to (x2, y2) in data coordinates, for phasors. */
function arrow(a, x1, y1, x2, y2, col, w){
  const X1 = a.sx(x1), Y1 = a.sy(y1), X2 = a.sx(x2), Y2 = a.sy(y2);
  const L = Math.hypot(X2-X1, Y2-Y1); if(L < 1) return;
  const ux = (X2-X1)/L, uy = (Y2-Y1)/L, hw = 5.5, hl = 12, f = v => v.toFixed(2);
  a.raw(`<line x1="${f(X1)}" y1="${f(Y1)}" x2="${f(X2-hl*0.8*ux)}" y2="${f(Y2-hl*0.8*uy)}" stroke="${col}" stroke-width="${w||2.4}" stroke-linecap="round"/>`);
  a.raw(`<path d="M${f(X2)},${f(Y2)} L${f(X2-hl*ux-hw*uy)},${f(Y2-hl*uy+hw*ux)} L${f(X2-hl*ux+hw*uy)},${f(Y2-hl*uy-hw*ux)} Z" fill="${col}"/>`);
}

/* The running integral of f over [0, T], tabulated on N steps, returned as a
   function of t. Every FM phase in this module is built with it, so the wave
   drawn is the wave the equation describes. */
function integral(f, T, N){
  N = N || 4000;
  const g = new Float64Array(N+1), h = T/N;
  for(let i=1;i<=N;i++) g[i] = g[i-1] + h*f((i-0.5)*h);
  return t => { const u = Math.max(0, Math.min(N, t/h)), k = Math.min(N-1, Math.floor(u));
    return g[k] + (u-k)*(g[k+1]-g[k]); };
}

/* ---- the illustration message ------------------------------------------
   Time in milliseconds. Two tones below 1.5 kHz, peak magnitude below 1 on
   [0, 4] ms. The same message as Module 2, so the two modules can be
   compared wave for wave. */
const msg = t => 0.62*Math.sin(TAU*0.5*t) + 0.32*Math.sin(TAU*1.3*t + 0.8);
const MSG_INT = integral(msg, 4);

/* A square wave of period 2 ms, +1 on the first half, and its running
   integral, a triangle between 0 and 1. */
const sq  = t => ((t % 2) + 2) % 2 < 1 ? 1 : -1;
const tri = t => { const u = ((t % 2) + 2) % 2; return u < 1 ? u : 2 - u; };

/* ======================================================================
   3.0 · the navy opening
   ====================================================================== */
const NAVY = {axis:'rgba(239,231,216,.34)', tick:'#9EACB9', name:'#E6E2D9'};
const T_CY = '#4FBECE', T_GR = '#82C27B', T_VI = '#AC99DC';
function figOpenMsg(){
  const a = P.Axes({w:520,h:130,xr:[0,4],yr:[-1.2,1.2],grid:false,
    xlabel:'t\\;(\\text{ms})', ylabel:'m(t)', chrome:NAVY, pad:{l:46,r:30,t:22,b:34}, xstep:1, ytarget:3});
  a.curve(msg, {color:T_CY, width:2.4, n:800, anim:{delay:0, sweep:'#D9F3F7'}});
  return a.svg();
}
function figOpenFm(){
  const a = P.Axes({w:520,h:130,xr:[0,4],yr:[-1.5,1.5],grid:false,
    xlabel:'t\\;(\\text{ms})', ylabel:'u(t)', chrome:NAVY, pad:{l:46,r:30,t:22,b:34}, xstep:1, ytarget:3});
  a.curve(t=>Math.cos(TAU*(4*t + 2.2*MSG_INT(t))), {color:T_CY, width:1.5, n:2400, anim:{delay:0.4}});
  return a.svg();
}
function figOpenFi(){
  const a = P.Axes({w:520,h:130,xr:[0,4],yr:[0,7],grid:false,
    xlabel:'t\\;(\\text{ms})', ylabel:'f_i\\;(\\text{kHz})', chrome:NAVY, pad:{l:46,r:30,t:22,b:34}, xstep:1, ystep:2});
  a.curve(t=>4, {color:T_VI, width:1.4, dash:'5 4', n:50});
  a.curve(t=>4 + 2.2*msg(t), {color:T_GR, width:2.4, n:800, anim:{delay:1.0}});
  return a.svg();
}

/* ======================================================================
   3.1 · representation of FM and PM
   ====================================================================== */

/* The wave on top; below it, in frames, its phase phi(t) and then its
   instantaneous frequency. f_c = 4 kHz, k_f = 2.2 kHz per unit of msg. */
function figAngle(v){
  P.hOverride = null;  /* a stacked figure sets its own panel heights; a redraw's height cap would squash the first panel */
  const f = frameOf(v, 1), fc = 4, kf = 2.2;
  const top = P.Axes(PAN(190, {xr:[0,4],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)',xstep:1,ystep:1}));
  top.curve(t=>Math.cos(TAU*(fc*t + kf*MSG_INT(t))), {color:C.in, width:1.6, n:2400});
  let bot;
  if(f===0){
    bot = P.Axes(PAN(190, {xr:[0,4],yr:[-0.5,6.5],xlabel:'t\\;(\\text{ms})',ylabel:'\\phi(t)\\;(\\text{rad})',xstep:1,ystep:2}));
    bot.curve(t=>TAU*kf*MSG_INT(t), {color:C.mid, width:2.4, n:800});
  } else {
    bot = P.Axes(PAN(190, {xr:[0,4],yr:[0,7],xlabel:'t\\;(\\text{ms})',ylabel:'f_i(t)\\;(\\text{kHz})',xstep:1,ystep:2}));
    bot.hline(fc, {color:C.muted});
    bot.note(3.62, fc+0.35, 'f_c', {tex:true, color:C.muted, fs:14});
    bot.curve(t=>fc + kf*msg(t), {color:C.mid, width:2.4, n:800});
  }
  return stack(560, [[top.svg(),190],[bot.svg(),190]]);
}

/* The message on top; below it the carrier, then the PM wave, then the FM
   wave. f_c = 4 kHz, k_p = 2.5 rad, k_f = 2.2 kHz per unit. */
function figPmFm(v){
  P.hOverride = null;  /* a stacked figure sets its own panel heights; a redraw's height cap would squash the first panel */
  const f = frameOf(v, 2), fc = 4;
  const top = P.Axes(PAN(170, {xr:[0,4],yr:[-1.2,1.2],xlabel:'t\\;(\\text{ms})',ylabel:'m(t)',xstep:1,ystep:1}));
  top.curve(msg, {color:C.in, width:2.4, n:800});
  const bot = P.Axes(PAN(210, {xr:[0,4],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)',xstep:1,ystep:1}));
  const wave = [t=>Math.cos(TAU*fc*t),
                t=>Math.cos(TAU*fc*t + 2.5*msg(t)),
                t=>Math.cos(TAU*(fc*t + 2.2*MSG_INT(t)))][f];
  if(f>0) bot.curve(t=>Math.cos(TAU*fc*t), {color:C.mid, width:1.2, dash:'5 4', n:1600, opacity:0.7});
  bot.curve(wave, {color:f ? C.in : C.mid, width:1.7, n:2400});
  return stack(560, [[top.svg(),170],[bot.svg(),210]]);
}

/* A square message and, in frames, its PM wave and its FM wave. In the PM
   frame the phase jumps by pi at each edge; in the FM frame the frequency
   steps between f_c - 1 and f_c + 1 kHz. f_c = 4 kHz. */
function figLink(v){
  P.hOverride = null;  /* a stacked figure sets its own panel heights; a redraw's height cap would squash the first panel */
  const f = frameOf(v, 2), fc = 4;
  const top = P.Axes(PAN(170, {xr:[0,4],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'m(t)',xstep:1,ystep:1}));
  top.curve(sq, {color:C.in, width:2.4, n:1600});
  if(f===2){ top.curve(t=>2*tri(t)-1, {color:C.mid, width:1.8, dash:'6 4', n:800});
    top.note(0.55, -0.72, '\\textstyle\\int m', {tex:true, color:C.mid, fs:14}); }
  const bot = P.Axes(PAN(210, {xr:[0,4],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)',xstep:1,ystep:1}));
  if(f===0) bot.curve(t=>Math.cos(TAU*fc*t), {color:C.mid, width:1.7, n:1600});
  if(f===1) bot.curve(t=>Math.cos(TAU*fc*t + Math.PI/2*sq(t)), {color:C.in, width:1.7, n:2400});
  if(f===2) bot.curve(t=>Math.cos(TAU*fc*t + Math.PI*(2*tri(t)-1)), {color:C.in, width:1.7, n:2400});
  return stack(560, [[top.svg(),170],[bot.svg(),210]]);
}

/* The instantaneous frequency of a tone-modulated wave, f_c = 100 kHz,
   f_m = 1 kHz, with the band f_c +- Delta f marked. */
function figDev(v){
  const df = v && v.df!=null ? v.df : 4, fc = 100;
  const a = P.Axes(SZ({xr:[0,3],yr:[88,112],xlabel:'t\\;(\\text{ms})',ylabel:'f_i(t)\\;(\\text{kHz})',xstep:1,ystep:4}));
  a.hline(fc, {color:C.muted});
  a.hline(fc+df, {color:C.h, dash:'5 4', opacity:0.9}); a.hline(fc-df, {color:C.h, dash:'5 4', opacity:0.9});
  a.curve(t=>fc + df*Math.cos(TAU*t), {color:C.mid, width:2.6, n:600});
  a.note(2.62, fc+df+0.7, 'f_c+\\Delta f_{\\max}', {tex:true, anchor:'middle', color:C.h, fs:14});
  a.note(2.62, fc-df-1.9, 'f_c-\\Delta f_{\\max}', {tex:true, anchor:'middle', color:C.h, fs:14});
  a.note(0.06, fc+0.7, 'f_c', {tex:true, color:C.muted, fs:14});
  return a.svg();
}

/* A tone a cos(2 pi f_m t), a = 1 V, f_m = 1 kHz, on top; below it the PM
   phase k_p a cos (k_p = 2 rad/V) and then the FM phase (k_f a/f_m) sin
   (k_f = 2 kHz/V). */
function figTone(v){
  P.hOverride = null;  /* a stacked figure sets its own panel heights; a redraw's height cap would squash the first panel */
  const f = frameOf(v, 2);
  const top = P.Axes(PAN(170, {xr:[0,2],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'m(t)\\;(\\text{V})',xstep:0.5,ystep:1}));
  top.curve(t=>Math.cos(TAU*t), {color:C.in, width:2.4, n:400});
  const bot = P.Axes(PAN(210, {xr:[0,2],yr:[-2.8,2.8],xlabel:'t\\;(\\text{ms})',ylabel:'\\phi(t)\\;(\\text{rad})',xstep:0.5,ystep:1}));
  if(f>=1){ bot.curve(t=>2*Math.cos(TAU*t), {color:C.mid, width:2.4, n:400});
    bot.note(0.04, 2.35, '\\phi_{PM}', {tex:true, color:C.mid, fs:14}); }
  if(f>=2){ bot.curve(t=>2*Math.sin(TAU*t), {color:C.mid, width:2.4, dash:'7 5', n:400});
    bot.note(0.3, 2.35, '\\phi_{FM}', {tex:true, color:C.mid, fs:14}); }
  return stack(560, [[top.svg(),170],[bot.svg(),210]]);
}

/* The two phases of figTone for a message frequency f_m chosen by the
   slider: the PM phase keeps its height, the FM phase shrinks as 1/f_m. */
function figIndex(v){
  const fm = v && v.fm!=null ? v.fm : 1;
  const a = P.Axes(SZ({xr:[0,2],yr:[-4.6,4.6],xlabel:'t\\;(\\text{ms})',ylabel:'\\phi(t)\\;(\\text{rad})',xstep:0.5,ystep:2}));
  a.curve(t=>2*Math.cos(TAU*fm*t), {color:C.mid, width:2.4, n:800});
  a.curve(t=>2/fm*Math.sin(TAU*fm*t), {color:C.mid, width:2.4, dash:'7 5', n:800});
  return a.svg();
}

/* The worked example: m(t) = cos(6000 pi t) + 4 sin(3000 pi t), t in ms. */
const exM = t => Math.cos(TAU*3*t) + 4*Math.sin(TAU*1.5*t);
function figExFmA(){
  const a = P.Axes(SZ({xr:[0,4/3],yr:[-6,4.5],xlabel:'t\\;(\\text{ms})',ylabel:'m(t)\\;(\\text{V})',
    xticksOverride:[0,0.5,1],ystep:2}));
  a.hline(-5, {color:C.err, dash:'5 4'}); a.hline(3, {color:C.muted});
  a.curve(exM, {color:C.in, width:2.6, n:800});
  a.point(0.5, -5, {color:C.err, r:5}); a.point(1/6, 3, {color:C.in, r:5});
  a.note(0.56, -5.55, '-5', {tex:true, color:C.err, fs:14});
  a.note(0.23, 3.45, '3', {tex:true, color:C.in, fs:14});
  return a.svg();
}
/* The same message as a quadratic in s = sin(3000 pi t). */
function figExFmB(){
  const a = P.Axes(SZ({xr:[-1.2,1.2],yr:[-6,4.5],xlabel:'s',ylabel:'g(s)',xstep:0.5,ystep:2}));
  a.curve(s=>Math.abs(s)<=1 ? 1+4*s-2*s*s : NaN, {color:C.in, width:2.6, n:400});
  a.curve(s=>Math.abs(s)>1 && Math.abs(s)<1.2 ? 1+4*s-2*s*s : NaN, {color:C.muted, width:1.4, dash:'4 4', n:200});
  a.vline(-1, {color:C.muted}); a.vline(1, {color:C.muted});
  a.point(-1, -5, {color:C.err, r:5}); a.point(1, 3, {color:C.in, r:5});
  a.note(-0.92, -5.5, 'g(-1)=-5', {tex:true, color:C.err, fs:14});
  a.note(0.95, 3.55, 'g(1)=3', {tex:true, anchor:'end', color:C.in, fs:14});
  return a.svg();
}
/* Its instantaneous frequency deviation k_f m(t), k_f = 1.2 kHz/V. */
function figExFmC(){
  const a = P.Axes(SZ({xr:[0,4/3],yr:[-7.5,8.5],xlabel:'t\\;(\\text{ms})',ylabel:'f_i-f_c\\;(\\text{kHz})',
    xticksOverride:[0,0.5,1],yticksOverride:[-6,-3,0,3,6]}));
  a.hline(-6, {color:C.h, dash:'5 4'}); a.hline(6, {color:C.h, dash:'5 4'});
  a.curve(t=>1.2*exM(t), {color:C.mid, width:2.6, n:800});
  a.note(1.3, 6.8, '+\\Delta f_{\\max}', {tex:true, anchor:'end', color:C.h, fs:14});
  a.note(1.3, -7.2, '-\\Delta f_{\\max}', {tex:true, anchor:'end', color:C.h, fs:14});
  return a.svg();
}

/* Phasors relative to the carrier at the instant 2 pi f_m t = 50 degrees:
   conventional AM (the sidebands add along the carrier) and narrowband
   angle modulation (they add at right angles to it). */
function figPhasor(v){
  const f = frameOf(v, 1), th = 50*Math.PI/180, b = 0.42;
  const a = P.Axes(SZ({xr:[-0.25,1.45],yr:[-0.56,0.56],xlabel:'\\text{in phase}',ylabel:'\\text{quadrature}',
    xticksOverride:[1],yticksOverride:[-0.5,0.5],grid:false}));
  if(f===1){ /* the unit circle: a constant amplitude would stay on it */
    a.curve(x=>Math.abs(x)<=1 ? Math.sqrt(1-x*x) : NaN, {color:C.muted, width:1.2, dash:'4 5', n:400});
    a.curve(x=>Math.abs(x)<=1 ? -Math.sqrt(1-x*x) : NaN, {color:C.muted, width:1.2, dash:'4 5', n:400}); }
  arrow(a, 0, 0, 1, 0, C.mid, 2.8);
  const s1 = [b/2*Math.cos(th), b/2*Math.sin(th)];
  const s2 = f===0 ? [b/2*Math.cos(th), -b/2*Math.sin(th)] : [-b/2*Math.cos(th), b/2*Math.sin(th)];
  arrow(a, 1, 0, 1+s1[0], s1[1], C.in, 1.8);
  arrow(a, 1+s1[0], s1[1], 1+s1[0]+s2[0], s1[1]+s2[1], C.in, 1.8);
  arrow(a, 0, 0, 1+s1[0]+s2[0], s1[1]+s2[1], C.in, 3);
  a.note(0.45, 0.05, '\\text{carrier}', {tex:true, anchor:'middle', color:C.mid, fs:14});
  return a.svg();
}

/* The worked example s(t) = 20 cos(2 pi f_c t + 0.25 sin(3000 pi t)):
   its phase and the small-angle error, then its line spectrum. */
function figExNbA(){
  const a = P.Axes(SZ({xr:[0,4/3],yr:[-0.35,0.35],xlabel:'t\\;(\\text{ms})',ylabel:'\\phi(t)\\;(\\text{rad})',
    xticksOverride:[0,0.5,1],yticksOverride:[-0.25,0,0.25]}));
  a.hline(0.25, {color:C.muted}); a.hline(-0.25, {color:C.muted});
  a.curve(t=>0.25*Math.sin(TAU*1.5*t), {color:C.mid, width:2.6, n:600});
  return a.svg();
}
function figExNbB(){
  const a = P.Axes(SZ({xr:[497,503],yr:[-5.2,23],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{line amplitude}',
    xticksOverride:[498.5,500,501.5],yticksOverride:[0]}));
  a.impulse(500, 20, {color:C.mid, labelText:'20'});
  a.impulse(501.5, 2.5, {color:C.in, labelText:'2.5'});
  a.impulse(498.5, -2.5, {color:C.in, labelText:'-2.5'});
  return a.svg();
}

/* ======================================================================
   3.2 · angle modulation by a tone
   ====================================================================== */

/* The Bessel function of the first kind, from its integral form
   J_n(x) = (1/pi) * integral over [0, pi] of cos(n tau - x sin tau), by
   Simpson's rule. Negative orders follow from the same integral. */
function besselJ(n, x){
  const K = 400, h = Math.PI/K; let s = 0;
  for(let k=0;k<=K;k++){
    const t = k*h, w = k===0 || k===K ? 1 : k%2 ? 4 : 2;
    s += w*Math.cos(n*t - x*Math.sin(t));
  }
  return s*h/3/Math.PI;
}

/* The periodic exponential exp(j beta sin(2 pi f_m t)), beta = 2,
   f_m = 1 kHz: its real and imaginary parts, then its series coefficients. */
function figExpSeries(v){
  const f = frameOf(v, 1), b = 2;
  if(f===0){
    const a = P.Axes(SZ({xr:[0,2],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'e^{j\\beta\\sin(2\\pi f_mt)}',xstep:0.5,ystep:1}));
    a.curve(t=>Math.cos(b*Math.sin(TAU*t)), {color:C.mid, width:2.4, n:600});
    a.curve(t=>Math.sin(b*Math.sin(TAU*t)), {color:C.mid, width:2.2, dash:'7 5', n:600});
    a.note(0.06, 1.18, '\\text{real part}', {tex:true, color:C.mid, fs:14});
    a.note(1.12, 1.18, '\\text{imaginary part (dashed)}', {tex:true, color:C.mid, fs:14});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-6.5,6.5],yr:[-0.75,0.75],xlabel:'n',ylabel:'c_n=J_n(2)',xstep:1,ystep:0.25}));
  const pts = []; for(let n=-6;n<=6;n++) pts.push([n, besselJ(n, b)]);
  a.stem(pts, {color:C.mid});
  return a.svg();
}

/* The positive-frequency spectrum of a tone-modulated wave, A_c = 1,
   f_c = 100 kHz, f_m = 5 kHz, for the index chosen by the slider. Each line
   is an impulse of weight J_n(beta)/2; a negative weight points down. */
function figLines(v){
  const b = v && v.b!=null ? v.b : 2, fc = 100, fm = 5;
  const a = P.Axes(SZ({xr:[42,158],yr:[-0.32,0.62],xlabel:'f\\;(\\text{kHz})',ylabel:'U(f),\\;f>0',
    xticksOverride:[50,75,100,125,150],yticksOverride:[-0.25,0,0.25,0.5]}));
  for(let n=-11;n<=11;n++){ const w = besselJ(n, b)/2;
    if(Math.abs(w) > 0.002) a.impulse(fc + n*fm, w, {color:n ? C.in : C.mid, label:false}); }
  return a.svg();
}

/* J_0 to J_4 against beta, with the two first zeros of J_0 marked. */
function figBessel(){
  const a = P.Axes(SZ({xr:[0,10],yr:[-0.45,1.08],xlabel:'\\beta',ylabel:'J_n(\\beta)',xstep:2,ystep:0.5}));
  const dash = [null, '9 5', '3 4', '12 4 3 4', '6 3'];
  for(let n=0;n<=4;n++) a.curve(x=>besselJ(n, x), {color:C.mid, width:n ? 2 : 2.6, dash:dash[n], n:500});
  [[1.15,0.92,'J_0'],[1.55,0.66,'J_1'],[3.05,0.54,'J_2'],[4.25,0.49,'J_3'],[5.45,0.45,'J_4']]
    .forEach(([x,y,t])=>a.note(x, y, t, {tex:true, color:C.mid, fs:14}));
  [2.405, 5.520].forEach(z=>a.point(z, 0, {color:C.err, r:5}));
  a.note(2.5, -0.13, '2.405', {tex:true, color:C.err, fs:13});
  a.note(5.42, -0.13, '5.520', {tex:true, anchor:'end', color:C.err, fs:13});
  return a.svg();
}

/* The share of the power in the carrier line, J_0^2, and in all the
   sideband lines, 1 - J_0^2, against beta. */
function figPower(){
  const a = P.Axes(SZ({xr:[0,8],yr:[0,1.12],xlabel:'\\beta',ylabel:'\\text{share of }P_u',xstep:1,ystep:0.25}));
  a.curve(x=>besselJ(0,x)**2, {color:C.mid, width:2.6, n:500});
  a.curve(x=>1 - besselJ(0,x)**2, {color:C.in, width:2.6, n:500});
  a.note(2.6, 0.3, 'J_0^2(\\beta)\\;\\text{carrier}', {tex:true, color:C.mid, fs:14});
  a.note(1.25, 1.04, '1-J_0^2(\\beta)\\;\\text{sidebands}', {tex:true, color:C.in, fs:14});
  [2.405, 5.520].forEach(z=>a.point(z, 0, {color:C.err, r:5}));
  return a.svg();
}

/* |J_n(beta)| against n for the slider's beta, the Carson band +-(beta+1)
   marked, and the share of the power inside it. */
function figCarson(v){
  const b = v && v.b!=null ? v.b : 3;
  const a = P.Axes(SZ({xr:[-12.5,12.5],yr:[0,1.12],xlabel:'n',ylabel:'|J_n(\\beta)|',xstep:2,yticksOverride:[]}));
  const K = Math.floor(b + 1); let inside = 0;
  const pin = [], pout = [];
  for(let n=-12;n<=12;n++){ const j = besselJ(n, b);
    (Math.abs(n) <= K ? pin : pout).push([n, Math.abs(j)]); if(Math.abs(n) <= K) inside += j*j; }
  a.stem(pout, {color:C.muted});
  a.stem(pin, {color:C.in});
  a.span(-(b+1), b+1, 0.86, null, {color:C.h});
  a.note(0, 0.95, '\\text{Carson band, power inside }'+(100*inside).toFixed(1)+'\\,\\%', {tex:true, anchor:'middle', color:C.h, fs:14});
  return a.svg();
}

/* The worked example: 50 J_n(1.5) at f_c + 5n kHz, signed; the power of
   each line against the 5 % threshold; the kept lines and Carson's band. */
const EXB = n => 50*besselJ(n, 1.5);
function figExBesA(){
  const a = P.Axes(SZ({xr:[-22,22],yr:[-36,36],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'\\text{line amplitude (V)}',
    xticksOverride:[-15,-10,-5,0,5,10,15],yticksOverride:[]}));
  for(let n=-3;n<=3;n++) a.impulse(5*n, EXB(n), {color:n ? C.in : C.mid, labelText:EXB(n).toFixed(2), label:n!==0 && Math.abs(n)<3});
  a.note(-0.8, 18, '(25.59)', {tex:true, anchor:'end', color:C.mid, fs:14});
  return a.svg();
}
function figExBesB(){
  const a = P.Axes(SZ({xr:[-22,22],yr:[0,460],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'P_n\\;(\\text{W})',
    xticksOverride:[-15,-10,-5,0,5,10,15],yticksOverride:[200,400]}));
  a.hline(62.5, {color:C.h, dash:'6 4', opacity:1});
  const keep = [], drop = [];
  for(let n=-3;n<=3;n++){ const p = EXB(n)**2/2; (p >= 62.5 ? keep : drop).push([5*n, p]); }
  a.stem(drop, {color:C.muted}); a.stem(keep, {color:C.in});
  a.note(21, 82, '5\\,\\%\\text{ of }P_c', {tex:true, anchor:'end', color:C.h, fs:14});
  return a.svg();
}
function figExBesC(){
  const a = P.Axes(SZ({xr:[-22,22],yr:[-36,40],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'\\text{line amplitude (V)}',
    xticksOverride:[-12.5,-10,-5,0,5,10,12.5],yticksOverride:[]}));
  for(let n=-2;n<=2;n++) a.impulse(5*n, EXB(n), {color:n ? C.in : C.mid, label:false});
  a.span(-12.5, 12.5, 34, 'B_c=25\\;\\text{kHz}', {tex:true, color:C.h});
  return a.svg();
}

/* Carson's band for a tone in FM and in PM when the tone frequency doubles.
   Start: beta = 4 at f_m = 1 kHz. FM at 2 kHz: beta = 2. PM at 2 kHz:
   beta = 4, lines twice as far apart. */
function figFmPm(v){
  const f = frameOf(v, 2);
  const [b, fm] = [[4,1],[2,2],[4,2]][f];
  const a = P.Axes(SZ({xr:[-16,16],yr:[0,0.72],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'|J_n(\\beta)|',xstep:4,yticksOverride:[]}));
  const pts = []; for(let n=-15;n<=15;n++) if(Math.abs(n*fm) <= 16) pts.push([n*fm, Math.abs(besselJ(n, b))]);
  a.stem(pts, {color:C.in});
  const B = (b+1)*fm;
  a.span(-B, B, 0.64, 'B_c='+(2*B)+'\\;\\text{kHz}', {tex:true, color:C.h});
  return a.svg();
}

/* ======================================================================
   3.3 · angle modulation by an arbitrary message
   ====================================================================== */

/* FM by two tones, phi = 4 sin(2 pi 1k t) + sin(2 pi 3k t): the line at
   f_c + k kHz collects J_m(4) J_n(1) over every m + 3n = k. Carson's band
   for Delta f_max = 7 kHz and W = 3 kHz is +-10 kHz. */
function figTwoTone(){
  const J4 = [], J1 = [];
  for(let n=-24;n<=24;n++){ J4[n+24] = besselJ(n, 4); J1[n+24] = besselJ(n, 1); }
  const amp = {};
  for(let m=-24;m<=24;m++) for(let n=-8;n<=8;n++){ const k = m + 3*n;
    amp[k] = (amp[k] || 0) + J4[m+24]*J1[n+24]; }
  const a = P.Axes(SZ({xr:[-17,17],yr:[0,0.8],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'\\text{line height}',xstep:5,yticksOverride:[]}));
  let inside = 0;
  for(let k=-16;k<=16;k++){ const v = Math.abs(amp[k] || 0); if(Math.abs(k) <= 10) inside += v*v;
    if(v > 0.003) a.impulse(k, v, {color:Math.abs(k) <= 10 ? C.in : C.muted, label:false}); }
  a.span(-10, 10, 0.66, '', {color:C.h});
  a.note(0, 0.715, 'B_c=20\\;\\text{kHz}\\text{, power inside }'+(100*inside).toFixed(1)+'\\,\\%', {tex:true, anchor:'middle', color:C.h, fs:14});
  return a.svg();
}

/* Carson's band in units of W against beta, with the AM band 2W for
   reference and two services marked. */
function figWide(){
  const a = P.Axes(SZ({xr:[0,6.2],yr:[0,15],xlabel:'\\beta',ylabel:'B_c/W',xstep:1,ystep:2}));
  a.hline(2, {color:C.muted, dash:'6 4'});
  a.note(4.3, 2.55, '\\text{DSB or AM: }2W', {tex:true, color:C.muted, fs:14});
  a.curve(b=>2*(b+1), {color:C.in, width:2.6, n:200});
  a.point(2.5/3, 2*(2.5/3+1), {color:C.mid, r:5}); a.note(0.12, 5.3, '\\text{two-way radio}', {tex:true, color:C.mid, fs:14});
  a.point(5, 12, {color:C.mid, r:5}); a.note(4.85, 12.9, '\\text{FM broadcast}', {tex:true, anchor:'end', color:C.mid, fs:14});
  a.curve(b=>2*b, {color:C.in, width:1.4, dash:'4 4', n:100});
  a.note(5.15, 9.6, '2\\beta', {tex:true, color:C.in, fs:14});
  return a.svg();
}

/* The worked example with a constant in the message:
   m(t) = 6 cos^2(2000 pi t) = 3 + 3 cos(4000 pi t), k_f = 1000 Hz/V. */
function figExDcA(){
  const a = P.Axes(SZ({xr:[0,1],yr:[-0.8,7.2],xlabel:'t\\;(\\text{ms})',ylabel:'m(t)\\;(\\text{V})',xstep:0.25,ystep:2}));
  a.hline(3, {color:C.mid, dash:'6 4'});
  a.curve(t=>6*Math.cos(TAU*t)**2, {color:C.in, width:2.6, n:500});
  a.note(0.18, 3.35, '\\text{mean }3\\;\\text{V}', {tex:true, color:C.mid, fs:14});
  return a.svg();
}
function figExDcB(){
  const a = P.Axes(SZ({xr:[-11,13],yr:[0,84],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'\\text{line amplitude (V)}',
    xticksOverride:[-8,-2,0,3,8],yticksOverride:[]}));
  for(let n=-5;n<=5;n++){ const v = Math.abs(100*besselJ(n, 1.5)); if(v > 0.5) a.impulse(3+2*n, v, {color:C.in, label:false}); }
  a.span(-8, 8, 72, null, {color:C.h});
  a.note(0.6, 76, '\\text{rule: }f_c\\pm8\\;\\text{kHz}', {tex:true, color:C.h, fs:14});
  a.span(-2, 8, 63, null, {color:C.mid});
  a.note(-2.4, 63, '\\text{tone FM about }f_c+3', {tex:true, anchor:'end', color:C.mid, fs:14});
  return a.svg();
}

/* FM by a square wave of period 1 ms, Delta f = 4 kHz: the message and
   its triangular phase; then the power of each line, f_0 = 1 kHz. */
function figSquareA(){
  P.hOverride = null;  /* a stacked figure sets its own panel heights; a redraw's height cap would squash the first panel */
  const sq1 = t => (((t % 1) + 1) % 1) < 0.5 ? 1 : -1;
  const tri1 = t => { const u = ((t % 1) + 1) % 1; return u < 0.5 ? 4*u - 1 : 3 - 4*u; };
  const top = P.Axes(PAN(170, {xr:[0,2],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'m(t)',xticksOverride:[0.25,0.75,1.25,1.75],ystep:1}));
  top.curve(sq1, {color:C.in, width:2.4, n:1600});
  const bot = P.Axes(PAN(210, {xr:[0,2],yr:[-8.2,8.2],xlabel:'t\\;(\\text{ms})',ylabel:'\\phi(t)\\;(\\text{rad})',xstep:0.5,yticksOverride:[]}));
  bot.hline(TAU, {color:C.muted}); bot.hline(-TAU, {color:C.muted});
  bot.curve(t=>TAU*tri1(t), {color:C.mid, width:2.4, n:800});
  bot.note(1.97, TAU+0.6, '2\\pi', {tex:true, anchor:'end', color:C.muted, fs:14});
  bot.note(1.62, -TAU-1.5, '-2\\pi', {tex:true, anchor:'end', color:C.muted, fs:14});
  return stack(560, [[top.svg(),170],[bot.svg(),210]]);
}
/* The complex envelope exp(j phi) of the square-wave example over one
   period (t in ms): it turns forward at 4 kHz, then backward. */
function figSquareEnv(){
  const a = P.Axes(SZ({xr:[0,1],yr:[-1.45,1.45],xlabel:'t\\;(\\text{ms})',ylabel:'e^{j\\phi(t)}',xstep:0.25,yticksOverride:[-1,1]}));
  a.curve(t=>Math.cos(TAU*4*t), {color:C.in, width:2.4, n:600});
  a.curve(t=>(t < 0.5 ? 1 : -1)*Math.sin(TAU*4*t), {color:C.mid, width:2.2, dash:'7 5', n:600});
  a.note(0.02, 1.3, '\\mathrm{Re}', {tex:true, color:C.in, fs:14});
  a.note(0.16, 1.3, '\\mathrm{Im}', {tex:true, color:C.mid, fs:14});
  return a.svg();
}
/* |c_n|^2 of the complex envelope exp(j phi), by a Riemann sum over one
   period; lines at f_c + n kHz. */
function figSquareB(){
  const N = 4000, tri1 = u => u < 0.5 ? 4*u - 1 : 3 - 4*u, pw = {};
  for(let n=-10;n<=10;n++){ let re = 0, im = 0;
    for(let k=0;k<N;k++){ const u = (k+0.5)/N, ang = TAU*tri1(u) - TAU*n*u; re += Math.cos(ang); im += Math.sin(ang); }
    pw[n] = (re*re + im*im)/(N*N); }
  const a = P.Axes(SZ({xr:[-10.5,10.5],yr:[0,0.33],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'|c_n|^2',xstep:2,yticksOverride:[]}));
  const inn = [], out = [];
  for(let n=-10;n<=10;n++) (Math.abs(n) <= 7 ? inn : out).push([n, pw[n]]);
  a.stem(out, {color:C.muted}); a.stem(inn, {color:C.in});
  a.span(-7, 7, 0.29, null, {color:C.h});
  a.note(0.4, 0.305, 'B_c\\approx14\\;\\text{kHz}', {tex:true, color:C.h, fs:14});
  return a.svg();
}

/* ======================================================================
   3.4 · modulators and demodulators
   ====================================================================== */

/* The varactor VCO: f_c = 10 MHz, C_0 = 100 pF, k_0 = 0.5 pF/V. The exact
   f_i - f_c = f_c (1/sqrt(1 + k_0 m/C_0) - 1) against its straight-line
   approximation -f_c k_0 m/(2 C_0), over a wide range of m, with the
   +-2 V working range shaded. */
const VCO = { fc:10e3, C0:100, k0:0.5 };   /* f_c in kHz */
const vcoExact = m => VCO.fc*(1/Math.sqrt(1 + VCO.k0*m/VCO.C0) - 1);
const vcoLin   = m => -VCO.fc*VCO.k0*m/(2*VCO.C0);
function figVco(){
  const a = P.Axes(SZ({xr:[-40,40],yr:[-1300,1400],xlabel:'m\\;(\\text{V})',ylabel:'f_i-f_c\\;(\\text{kHz})',xstep:10,yticksOverride:[-1000,-500,500,1000]}));
  a.rect(-2, -1300, 2, 1400, {fill:C.dec.mid, stroke:'none'});
  a.curve(vcoLin, {color:C.muted, width:2, dash:'7 5', n:200});
  a.curve(vcoExact, {color:C.mid, width:2.6, n:400});
  a.note(-38, 1230, '\\text{exact}', {tex:true, color:C.mid, fs:14});
  a.note(-38, 380, '\\text{straight line}', {tex:true, color:C.muted, fs:14});
  a.note(3, -1150, '|m|\\le2\\;\\text{V}', {tex:true, color:C.mid, fs:14});
  return a.svg();
}

/* Indirect FM: the block diagram, then a sketch of the band after each
   stage. Arbitrary frequency units; only the shapes matter. */
function figIndirect(){
  P.hOverride = null;  /* a stacked figure sets its own panel heights; a redraw's height cap would squash the first panel */
  const blk = P.blocks({w:560,h:150,items:[
    {t:'text',x:4,y:56,label:'m(t)',tex:true,anchor:'start',fs:16,color:C.in},
    {t:'arrow',x1:46,y1:60,x2:70,y2:60,color:C.in},
    {t:'box',x:70,y:36,w:96,h:48,label:'\\text{NB angle}',tex:true,fs:15},
    {t:'arrow',x1:166,y1:60,x2:214,y2:60,label:'u_n',tex:true,color:C.mid},
    {t:'box',x:214,y:36,w:58,h:48,label:'\\times n',tex:true,fs:16},
    {t:'arrow',x1:272,y1:60,x2:322,y2:60,label:'y',tex:true,color:C.mid},
    {t:'box',x:322,y:38,w:44,h:44,label:'\\times',tex:true,fs:18},
    {t:'arrow',x1:344,y1:140,x2:344,y2:82,color:C.mid},
    {t:'text',x:356,y:132,label:'\\cos(2\\pi f_{LO}t)',tex:true,anchor:'start',fs:14,color:C.mid},
    {t:'arrow',x1:366,y1:60,x2:406,y2:60},
    {t:'box',x:406,y:36,w:64,h:48,label:'\\text{BPF}',tex:true,fs:15,color:C.h},
    {t:'arrow',x1:470,y1:60,x2:550,y2:60,label:'u(t)',tex:true,color:C.in},
    {t:'text',x:118,y:110,label:'f_c,\\ \\Delta f',tex:true,fs:14,color:C.muted},
    {t:'text',x:243,y:110,label:'nf_c,\\ n\\Delta f',tex:true,fs:14,color:C.muted},
    {t:'text',x:510,y:110,label:'nf_c-f_{LO}',tex:true,fs:14,color:C.muted}
  ]});
  const ax = P.Axes(PAN(230, {xr:[0,30],yr:[0,1.25],xlabel:'f',ylabel:'\\text{band}',xticksOverride:[],yticksOverride:[]}));
  /* narrowband: a carrier and one pair of lines */
  ax.impulse(4, 0.9, {color:C.mid, label:false});
  [-0.6, 0.6].forEach(d=>ax.impulse(4+d, 0.18, {color:C.in, label:false}));
  ax.note(4, 1.06, 'f_c', {tex:true, anchor:'middle', color:C.muted, fs:14});
  /* after the multiplier and after the mixer: the same wide band */
  [[24,'nf_c'],[14,'nf_c-f_{LO}']].forEach(([c, lab])=>{
    for(let k=-4;k<=4;k++) ax.impulse(c+0.6*k, 0.75*Math.abs(besselJ(k, 2.4))+0.02, {color:C.in, label:false});
    ax.note(c, 1.06, lab, {tex:true, anchor:'middle', color:C.muted, fs:14});
  });
  return stack(560, [[blk,150],[ax.svg(),230]]);
}

/* The Armstrong design example: the chain with its numbers. */
function figArmA(){
  return P.blocks({w:560,h:250,items:[
    {t:'box',x:8,y:40,w:104,h:52,label:'\\text{NB FM}',tex:true,fs:15},
    {t:'arrow',x1:112,y1:66,x2:180,y2:66,color:C.mid},
    {t:'box',x:180,y:40,w:84,h:52,label:'\\times3000',tex:true,fs:16},
    {t:'arrow',x1:264,y1:66,x2:330,y2:66,color:C.mid},
    {t:'box',x:330,y:44,w:44,h:44,label:'\\times',tex:true,fs:18},
    {t:'arrow',x1:352,y1:200,x2:352,y2:88,color:C.mid},
    {t:'text',x:364,y:196,label:'f_{LO}=204\\;\\text{MHz}',tex:true,anchor:'start',fs:15,color:C.mid},
    {t:'arrow',x1:374,y1:66,x2:420,y2:66},
    {t:'box',x:420,y:40,w:64,h:52,label:'\\text{BPF}',tex:true,fs:15,color:C.h},
    {t:'arrow',x1:484,y1:66,x2:552,y2:66,color:C.in},
    {t:'text',x:60,y:128,label:'100\\;\\text{kHz}',tex:true,fs:15,color:C.ink},
    {t:'text',x:60,y:154,label:'\\Delta f=25\\;\\text{Hz}',tex:true,fs:15,color:C.muted},
    {t:'text',x:222,y:128,label:'300\\;\\text{MHz}',tex:true,fs:15,color:C.ink},
    {t:'text',x:222,y:154,label:'\\Delta f=75\\;\\text{kHz}',tex:true,fs:15,color:C.muted},
    {t:'text',x:500,y:128,label:'96\\;\\text{MHz}',tex:true,fs:15,color:C.ink},
    {t:'text',x:500,y:154,label:'\\Delta f=75\\;\\text{kHz}',tex:true,fs:15,color:C.muted}
  ]});
}

/* The index of each tone before and after the multiplier: beta_1 = 25/f_m
   at the narrowband stage, beta = 75000/f_m at the output. */
function figArmB(){
  P.hOverride = null;  /* a stacked figure sets its own panel heights; a redraw's height cap would squash the first panel */
  /* both axes in decades: x = log10(f_m / Hz), y = log10(index) */
  const L10 = Math.log10, X0 = L10(50), X1 = L10(15000);
  const fx = v => String(Math.round(Math.pow(10, v)));
  const top = P.Axes(PAN(200, {xr:[1.5,4.4],yr:[-3.2,-0.02],xlabel:'f_m\\;(\\text{Hz})',ylabel:'\\beta_1',
    xticksOverride:[X0,2,3,4],xtickfmt:fx,yticksOverride:[-3,-2,-1,L10(0.5)],ytickfmt:v=>String(+Math.pow(10, v).toPrecision(1))}));
  top.curve(x=>x>=X0-1e-9 && x<=X1+1e-9 ? L10(25/Math.pow(10, x)) : NaN, {color:C.mid, width:2.6, n:300});
  top.point(X0, L10(0.5), {color:C.mid, r:5});
  top.note(X0+0.12, L10(0.5)+0.1, '\\beta_1=0.5\\text{ at }50\\;\\text{Hz}', {tex:true, color:C.mid, fs:14});
  const bot = P.Axes(PAN(200, {xr:[1.5,4.4],yr:[0.3,3.6],xlabel:'f_m\\;(\\text{Hz})',ylabel:'\\beta',
    xticksOverride:[X0,2,3,4],xtickfmt:fx,yticksOverride:[1,2,3],ytickfmt:fx}));
  bot.curve(x=>x>=X0-1e-9 && x<=X1+1e-9 ? L10(75000/Math.pow(10, x)) : NaN, {color:C.in, width:2.6, n:300});
  bot.point(X0, L10(1500), {color:C.in, r:5}); bot.point(X1, L10(5), {color:C.in, r:5});
  bot.note(X0+0.18, L10(1500)+0.12, '\\beta=1500', {tex:true, color:C.in, fs:14});
  bot.note(X1, 1.08, '\\beta=5', {tex:true, anchor:'middle', color:C.in, fs:14});
  return stack(560, [[top.svg(),200],[bot.svg(),200]]);
}

/* The square-law doubler example. s(t) = 4 cos(2 pi 1.5 MHz t + 1.5 sin(2 pi 5 kHz t)),
   y = 2 s^2 = 16 + 16 cos(2 pi 3 MHz t + 3 sin(2 pi 5 kHz t)). Frames: the
   lines of s about 1.5 MHz, then the lines of y about 3 MHz. */
function figDblA(v){
  const f = frameOf(v, 1);
  const A = f ? 16 : 4, b = f ? 3 : 1.5, K = f ? 6 : 4;
  const a = P.Axes(SZ({xr:[-33,33],yr:f ? [-6.5,9.2] : [-3.2,3.6],xlabel:f ? 'f-3\\;\\text{MHz}\\;(\\text{kHz})' : 'f-1.5\\;\\text{MHz}\\;(\\text{kHz})',
    ylabel:'\\text{line amplitude (V)}', xticksOverride:[-30,-20,-10,0,10,20,30], yticksOverride:[]}));
  for(let n=-K;n<=K;n++){ const j = A*besselJ(n, b);
    if(Math.abs(j) > 0.04) a.impulse(5*n, j, {color:n ? C.in : C.mid, labelText:Math.abs(j).toFixed(2), label:n>0 && Math.abs(j)>0.5}); }
  const j0 = A*besselJ(0, b);
  a.note(-0.9, j0/2, '('+Math.abs(j0).toFixed(2)+')', {tex:true, anchor:'end', color:C.mid, fs:14});
  return a.svg();
}

/* The ideal bandpass filter at 3.01 MHz, 6 kHz wide, over the lines of y:
   only n = 2 is inside. */
function figDblB(){
  const a = P.Axes(SZ({xr:[-33,33],yr:[0,10],xlabel:'f-3\\;\\text{MHz}\\;(\\text{kHz})',ylabel:'|\\text{line}|\\;(\\text{V})',
    xticksOverride:[-30,-20,-10,0,10,20,30], yticksOverride:[]}));
  a.rect(7, 0, 13, 9.2, {fill:C.dec.h, stroke:C.h, dash:'6 4'});
  for(let n=-6;n<=6;n++){ const j = Math.abs(16*besselJ(n, 3));
    if(j > 0.04) a.impulse(5*n, j, {color:n===2 ? C.out : C.muted, label:false}); }
  a.note(13.6, 7.4, '(7.78)', {tex:true, color:C.out, fs:14});
  a.note(13.6, 8.6, '\\text{BPF}', {tex:true, color:C.h, fs:14});
  return a.svg();
}

/* FM to AM: a straight-line |H(f)| across the swing of f_i, then the
   output of a differentiator, whose envelope is the instantaneous
   frequency. Time in ms, f_c = 20 kHz, k_f m(t) up to 8 kHz. */
function figDisc(){
  P.hOverride = null;  /* a stacked figure sets its own panel heights; a redraw's height cap would squash the first panel */
  const top = P.Axes(PAN(190, {xr:[0,40],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'|H(f)|',xticksOverride:[12,20,28],yticksOverride:[]}));
  top.rect(12, 0, 28, 1.25, {fill:C.dec.mid, stroke:'none'});
  top.curve(f=>f/32, {color:C.h, width:2.4, n:100});
  top.note(13, 1.08, 'f_c\\pm\\Delta f_{\\max}', {tex:true, color:C.mid, fs:14});
  const FC = 20, KF = 8;
  const th = t => TAU*FC*t + TAU*KF*MSG_INT(t);
  const fi = t => FC + KF*msg(t);
  const bot = P.Axes(PAN(200, {xr:[0,4],yr:[-1.6,1.6],xlabel:'t\\;(\\text{ms})',ylabel:'\\dot u(t)',xticksOverride:[],yticksOverride:[]}));
  bot.curve(t=>-(fi(t)/FC)*Math.sin(th(t)), {color:C.mid, width:1.2, n:3000});
  bot.curve(t=>fi(t)/FC, {color:C.out, width:2.4, n:400});
  bot.curve(t=>-fi(t)/FC, {color:C.out, width:2.4, n:400});
  return stack(560, [[top.svg(),190],[bot.svg(),200]]);
}

/* The balanced discriminator: two tuned circuits at f_c +- 1.5 b, each
   |H| = 1/sqrt(1 + ((f - f_0)/b)^2), and their difference. Frequency in
   units of the half-bandwidth b. */
const LOR = (f, f0) => 1/Math.sqrt(1 + (f - f0)**2);
function figBalanced(){
  const a = P.Axes(SZ({xr:[-5,5],yr:[-1.15,1.25],xlabel:'(f-f_c)/b',ylabel:'\\text{output}',xstep:1,yticksOverride:[-1,1]}));
  a.rect(-1.35, -1.15, 1.35, 1.25, {fill:C.dec.out, stroke:'none'});
  a.curve(f=>LOR(f, 1.5), {color:C.h, width:2, n:400});
  a.curve(f=>LOR(f, -1.5), {color:C.h, width:2, dash:'7 5', n:400});
  a.curve(f=>LOR(f, 1.5) - LOR(f, -1.5), {color:C.out, width:2.8, n:400});
  a.note(2.0, 1.08, '|H_1|', {tex:true, color:C.h, fs:14});
  a.note(-3.6, 1.08, '|H_2|', {tex:true, color:C.h, fs:14});
  a.note(2.4, -0.78, '|H_1|-|H_2|', {tex:true, color:C.out, fs:14});
  return a.svg();
}

/* The phase-locked loop, as a block diagram. */
function figPll(){
  return P.blocks({w:560,h:250,items:[
    {t:'text',x:4,y:66,label:'u(t)',tex:true,anchor:'start',fs:16,color:C.in},
    {t:'arrow',x1:42,y1:70,x2:66,y2:70,color:C.in},
    {t:'box',x:66,y:42,w:170,h:56,label:'\\text{phase comparator}',tex:true,fs:15},
    {t:'arrow',x1:236,y1:70,x2:290,y2:70,label:'e(t)',tex:true,color:C.mid},
    {t:'box',x:290,y:42,w:110,h:56,label:'\\text{loop filter}',tex:true,fs:15,color:C.h},
    {t:'arrow',x1:400,y1:70,x2:552,y2:70,label:'v(t)',tex:true,color:C.out},
    {t:'line',d:'M470,70 V186 H400',color:C.out},
    {t:'box',x:290,y:160,w:110,h:52,label:'\\text{VCO}',tex:true,fs:15},
    {t:'line',d:'M290,186 H156',color:C.mid},
    {t:'arrow',x1:156,y1:186,x2:156,y2:98,color:C.mid},
    {t:'text',x:166,y:240,label:'y_v(t)=-A_v\\sin\\bigl(2\\pi f_ct+\\phi_v(t)\\bigr)',tex:true,anchor:'start',fs:14,color:C.mid}
  ]});
}

/* The linearized loop with a constant loop filter g: V(f) = (jf/k_v)
   Phi(f)/(1 + jf/K), K = k_v g. For a tone at 1 kHz with k_f/k_v = 3, the
   steady-state v(t) against 3 m(t), for K = 20 kHz and K = 1 kHz. */
function figPllOut(v){
  const fr = frameOf(v, 1), K = fr ? 1 : 20, fm = 1;
  const g = 1/Math.sqrt(1 + (fm/K)**2), ph = Math.atan(fm/K);
  const a = P.Axes(SZ({xr:[0,3],yr:[-4.2,4.2],xlabel:'t\\;(\\text{ms})',ylabel:'v(t)\\;(\\text{V})',xstep:0.5,yticksOverride:[-3,3]}));
  a.curve(t=>3*Math.cos(TAU*fm*t), {color:C.in, width:2, dash:'7 5', n:600});
  a.curve(t=>3*g*Math.cos(TAU*fm*t - ph), {color:C.out, width:2.8, n:600});
  a.note(0.05, 3.75, fr ? 'K=1\\;\\text{kHz}:\\ \\text{gain }0.71' : 'K=20\\;\\text{kHz}:\\ \\text{gain }1.00', {tex:true, color:C.out, fs:14});
  return a.svg();
}

/* The linearized PLL: a subtraction, the loop filter, and the VCO as an
   integrator with gain 2 pi k_v in the feedback path. */
function figPllLin(){
  return P.blocks({w:560,h:250,items:[
    {t:'text',x:4,y:66,label:'\\phi(t)',tex:true,anchor:'start',fs:16,color:C.in},
    {t:'arrow',x1:50,y1:70,x2:112,y2:70,color:C.in},
    {t:'sum',x:126,y:70},
    {t:'text',x:104,y:52,label:'+',tex:true,fs:15},
    {t:'text',x:142,y:104,label:'-',tex:true,fs:15},
    {t:'arrow',x1:140,y1:70,x2:250,y2:70,label:'\\phi_e(t)',tex:true,color:C.mid},
    {t:'box',x:250,y:42,w:110,h:56,label:'G(f)',tex:true,fs:16,color:C.h},
    {t:'arrow',x1:360,y1:70,x2:552,y2:70,label:'v(t)',tex:true,color:C.out},
    {t:'line',d:'M460,70 V186 H400',color:C.out},
    {t:'box',x:250,y:158,w:150,h:56,label:'2\\pi k_v\\textstyle\\int_0^t(\\cdot)\\,d\\tau',tex:true,fs:15},
    {t:'line',d:'M250,186 H126',color:C.mid},
    {t:'arrow',x1:126,y1:186,x2:126,y2:84,color:C.mid},
    {t:'text',x:136,y:214,label:'\\phi_v(t)',tex:true,anchor:'start',fs:15,color:C.mid}
  ]});
}

/* ======================================================================
   3.5 · FM radio broadcasting
   ====================================================================== */

/* Six neighbouring channels: each 200 kHz channel (amber, dashed) holds a
   Carson band of 2(75 + 15) = 180 kHz (cyan). Frequency in MHz. */
function figFmBand(){
  const a = P.Axes(SZ({xr:[97.95,99.25],yr:[0,1.5],xlabel:'f\\;(\\text{MHz})',ylabel:'\\text{band}',
    xticksOverride:[98.1,98.3,98.5,98.7,98.9,99.1],xtickfmt:v=>v.toFixed(1),yticksOverride:[]}));
  for(let k=0;k<6;k++){ const c = 98.1 + 0.2*k;
    a.rect(c-0.1, 0, c+0.1, 1.05, {stroke:C.h, width:1.6, dash:'6 4'});
    a.rect(c-0.09, 0, c+0.09, 0.8, {fill:C.dec.in, stroke:C.in, width:2}); }
  a.span(98.5-0.1, 98.5+0.1, 1.2, '200\\;\\text{kHz}', {tex:true, color:C.h});
  a.span(98.9-0.09, 98.9+0.09, 0.9, '180', {tex:true, color:C.in});
  return a.svg();
}

/* The superheterodyne FM receiver. */
function figFmRx(){
  return P.blocks({w:560,h:270,items:[
    {t:'text',x:4,y:30,label:'r(t)',tex:true,anchor:'start',fs:15,color:C.in},
    {t:'line',d:'M22,40 V62 H34',color:C.in},
    {t:'box',x:34,y:38,w:64,h:48,label:'\\text{RF}',tex:true,fs:15,color:C.h},
    {t:'arrow',x1:98,y1:62,x2:134,y2:62,color:C.in},
    {t:'box',x:134,y:40,w:44,h:44,label:'\\times',tex:true,fs:18},
    {t:'arrow',x1:178,y1:62,x2:214,y2:62,color:C.mid},
    {t:'box',x:214,y:38,w:110,h:48,label:'IF 10.7 MHz',fs:14,color:C.h},
    {t:'arrow',x1:324,y1:62,x2:360,y2:62,color:C.mid},
    {t:'box',x:360,y:38,w:96,h:48,label:'limiter',fs:15},
    {t:'line',d:'M456,62 H530 V150 H14 V212',color:C.mid},
    {t:'arrow',x1:14,y1:212,x2:34,y2:212,color:C.mid},
    {t:'arrow',x1:156,y1:136,x2:156,y2:84,color:C.mid},
    {t:'box',x:120,y:100,w:72,h:36,label:'\\text{LO}',tex:true,fs:15,color:C.mid},
    {t:'text',x:200,y:122,label:'f_{LO}=f_c+10.7\\;\\text{MHz}',tex:true,anchor:'start',fs:14,color:C.mid},
    {t:'box',x:34,y:188,w:140,h:48,label:'discriminator',fs:15},
    {t:'arrow',x1:174,y1:212,x2:214,y2:212,color:C.out},
    {t:'box',x:214,y:188,w:130,h:48,label:'de-emphasis',fs:15,color:C.h},
    {t:'arrow',x1:344,y1:212,x2:384,y2:212,color:C.out},
    {t:'box',x:384,y:188,w:80,h:48,label:'audio',fs:15},
    {t:'arrow',x1:464,y1:212,x2:552,y2:212,label:'m(t)',tex:true,color:C.out}
  ]});
}

/* The limiter: an FM wave with an amplitude ripple, its hard-limited
   version, and the bandpass output (4/pi) cos(theta). Time in ms, a
   10 kHz carrier with 3 kHz deviation by a 1 kHz tone, ripple 1 + 0.4 cos. */
function figLimiter(){
  P.hOverride = null;  /* a stacked figure sets its own panel heights; a redraw's height cap would squash the first panel */
  const th = t => TAU*10*t + 3*Math.sin(TAU*t);
  const A = t => 1 + 0.4*Math.cos(TAU*3*t + 0.6);
  const mk = (h, yl, last) => P.Axes(PAN(h, {xr:[0,1],yr:[-1.6,1.6],xlabel:last ? 't\\;(\\text{ms})' : '',ylabel:yl,
    xticksOverride:[],yticksOverride:[]}));
  const p1 = mk(130, '\\text{input}'), p2 = mk(130, '\\text{limited}'), p3 = mk(150, '\\text{BPF}', true);
  p1.curve(t=>A(t)*Math.cos(th(t)), {color:C.in, width:1.6, n:1500});
  p1.curve(A, {color:C.muted, width:1.4, dash:'6 4', n:200});
  p2.curve(t=>Math.cos(th(t)) >= 0 ? 1 : -1, {color:C.mid, width:1.4, n:3000});
  p3.curve(t=>(4/Math.PI)/1.3*Math.cos(th(t)), {color:C.out, width:1.8, n:1500});
  return stack(560, [[p1.svg(),130],[p2.svg(),130],[p3.svg(),150]]);
}

/* The stereo composite baseband: L + R in 0-15 kHz, the pilot at 19 kHz,
   and L - R as DSB-SC about 38 kHz, in 23-53 kHz. */
function figStereo(){
  const a = P.Axes(SZ({xr:[0,60],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'X(f)',xticksOverride:[15,19,23,38,53],yticksOverride:[]}));
  const shape = x => 0.85*(1 - 0.55*x/15);
  a.area(x=>shape(x), 0, 15, {color:C.dec.in}); a.curve(x=>x<=15 ? shape(x) : NaN, {color:C.in, width:2.2, n:200});
  a.area(x=>0.5*shape(Math.abs(x-38)), 23, 53, {color:C.dec.mid});
  a.curve(x=>x>=23 && x<=53 ? 0.5*shape(Math.abs(x-38)) : NaN, {color:C.mid, width:2.2, n:300});
  a.impulse(19, 0.35, {color:C.h, label:false});
  a.note(1, 0.98, 'm_L+m_R', {tex:true, color:C.in, fs:14});
  a.note(19, 0.45, '\\text{pilot}', {tex:true, anchor:'middle', color:C.h, fs:14});
  a.note(38, 0.6, '(m_L-m_R)\\cos(2\\pi\\,38\\text{k}\\,t)', {tex:true, anchor:'middle', color:C.mid, fs:14});
  return a.svg();
}

/* The stereo decoder. */
function figStereoRx(){
  return P.blocks({w:560,h:300,items:[
    {t:'text',x:4,y:146,label:'x(t)',tex:true,anchor:'start',fs:15,color:C.in},
    {t:'line',d:'M40,150 H60 M60,40 V260',color:C.in},
    {t:'arrow',x1:60,y1:40,x2:96,y2:40,color:C.in},
    {t:'box',x:96,y:18,w:110,h:44,label:'LPF 0-15',fs:14,color:C.h},
    {t:'arrow',x1:206,y1:40,x2:430,y2:40,label:'S=m_L+m_R',tex:true,color:C.out},
    {t:'arrow',x1:60,y1:150,x2:96,y2:150,color:C.in},
    {t:'box',x:96,y:128,w:110,h:44,label:'BPF 19',fs:14,color:C.h},
    {t:'arrow',x1:206,y1:150,x2:236,y2:150,color:C.mid},
    {t:'box',x:236,y:128,w:80,h:44,label:'doubler',fs:14},
    {t:'line',d:'M316,150 H330 V238',color:C.mid},
    {t:'text',x:338,y:196,label:'38\\;\\text{kHz}',tex:true,anchor:'start',fs:14,color:C.mid},
    {t:'arrow',x1:60,y1:260,x2:96,y2:260,color:C.in},
    {t:'box',x:96,y:238,w:110,h:44,label:'BPF 23-53',fs:14,color:C.h},
    {t:'arrow',x1:206,y1:260,x2:308,y2:260,color:C.mid},
    {t:'box',x:308,y:238,w:44,h:44,label:'\\times',tex:true,fs:18},
    {t:'arrow',x1:352,y1:260,x2:380,y2:260,color:C.mid},
    {t:'box',x:380,y:238,w:60,h:44,label:'LPF',fs:14,color:C.h},
    {t:'line',d:'M440,260 H470 V172',color:C.out},
    {t:'text',x:478,y:232,label:'D',tex:true,anchor:'start',fs:15,color:C.out},
    {t:'line',d:'M430,40 H470 V128',color:C.out},
    {t:'box',x:440,y:128,w:76,h:44,label:'matrix',fs:14},
    {t:'arrow',x1:516,y1:140,x2:552,y2:140,label:'L',tex:true,color:C.out},
    {t:'arrow',x1:516,y1:162,x2:552,y2:162,color:C.out},
    {t:'text',x:540,y:184,label:'R',tex:true,fs:15,color:C.out}
  ]});
}

/* The worked example composite: m_L = cos(2 pi 2k t), m_R = cos(2 pi 5k t),
   pilot 0.2. One-sided line amplitudes, signed. */
const STX = [[2,1],[5,1],[19,0.2],[33,-0.5],[36,0.5],[40,0.5],[43,-0.5]];
function figExStA(){
  const a = P.Axes(SZ({xr:[0,50],yr:[-0.75,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{line amplitude}',
    xticksOverride:[2,5,19,33,36,40,43],yticksOverride:[]}));
  a.rect(0, -0.75, 15, 1.3, {fill:C.dec.in, stroke:'none'});
  a.rect(23, -0.75, 50, 1.3, {fill:C.dec.mid, stroke:'none'});
  STX.forEach(([f, v])=>a.impulse(f, v, {color:f===19 ? C.h : f<15 ? C.in : C.mid, labelText:String(Math.abs(v)), label:f!==33 && f!==43}));
  a.note(36.5, -0.62, '-0.5', {tex:true, anchor:'end', color:C.mid, fs:13});
  a.note(46.5, -0.62, '-0.5', {tex:true, anchor:'end', color:C.mid, fs:13});
  return a.svg();
}

/* The decoder outputs of the example over 1 ms, in frames: the sum S(t),
   the difference D(t), then L and R. */
function figExStB(v){
  const f = frameOf(v, 2);
  const mL = t => Math.cos(TAU*2*t), mR = t => Math.cos(TAU*5*t);
  const a = P.Axes(SZ({xr:[0,1],yr:[-2.5,2.9],xlabel:'t\\;(\\text{ms})',ylabel:f===2 ? '\\text{outputs}' : f ? 'D(t)' : 'S(t)',
    xticksOverride:[],yticksOverride:[-2,-1,1,2]}));
  if(f===0) a.curve(t=>mL(t)+mR(t), {color:C.out, width:2.6, n:500});
  if(f===1) a.curve(t=>mL(t)-mR(t), {color:C.out, width:2.6, n:500});
  if(f===2){ a.curve(mL, {color:C.out, width:2.6, n:500}); a.curve(mR, {color:C.in, width:2.2, dash:'7 5', n:500});
    a.note(0.02, 2.5, 'L(t)=\\cos(2\\pi\\,2000\\,t)', {tex:true, color:C.out, fs:14});
    a.note(0.98, 2.5, 'R(t)=\\cos(2\\pi\\,5000\\,t)', {tex:true, anchor:'end', color:C.in, fs:14}); }
  return a.svg();
}

/* The tuning example: the FM band, the station, the oscillator above it,
   the image, and the IF at 10.7 MHz. Frequency in MHz. */
function figExFmRx(){
  const a = P.Axes(SZ({xr:[0,128],yr:[0,1.35],xlabel:'f\\;(\\text{MHz})',ylabel:'\\text{lines}',
    xticksOverride:[10.7,88,98.1,119.5],xtickfmt:v=>String(v),yticksOverride:[]}));
  a.rect(88, 0, 108, 1.2, {fill:C.dec.h, stroke:C.h, dash:'6 4'});
  a.impulse(98.1, 0.8, {color:C.in, label:false});
  a.impulse(108.8, 1.0, {color:C.mid, label:false});
  a.impulse(119.5, 0.55, {color:C.err, label:false});
  a.impulse(10.7, 0.8, {color:C.out, label:false});
  a.note(89, 1.26, '\\text{FM band}', {tex:true, color:C.h, fs:14});
  a.note(110, 1.08, 'f_{LO}', {tex:true, color:C.mid, fs:14});
  a.note(121, 0.62, 'f_{im}', {tex:true, color:C.err, fs:14});
  a.note(12.5, 0.88, 'f_{IF}', {tex:true, color:C.out, fs:14});
  return a.svg();
}


/* ---- 3.6 summary --------------------------------------------------------
   One tone, f_m = 5 kHz, sent three ways: conventional AM with a = 0.5,
   narrowband FM with beta = 0.2, wideband FM with beta = 5. Lines about f_c. */
function figFmFamily(v){
  const f = frameOf(v, 2), fm = 5;
  const ax = P.Axes(SZ({xr:[-45,45],yr:[-0.55,1.35],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'\\text{line amplitude}',
    xticksOverride:[-30,-15,0,15,30],yticksOverride:[-0.5,0.5,1]}));
  let L;
  if(f===0) L = [[0,1],[-fm,0.25],[fm,0.25]];
  else {
    const b = f===1 ? 0.2 : 5, N = f===1 ? 1 : 8;
    L = [];
    for(let n=-N;n<=N;n++) L.push([n*fm, besselJ(n, b)]);
  }
  L.forEach(([x,w])=>{ if(Math.abs(w)>0.004) ax.impulse(x, w, {color:C.in, label:false}); });
  const bw = [[-fm,fm,'2W'],[-fm,fm,'2W'],[-30,30,'B_c=60\\;\\text{kHz}']][f];
  ax.span(bw[0], bw[1], 1.2, bw[2], {tex:true, color:C.h});
  return ax.svg();
}

/* Small sketches for the summary and project cards, in the dark-page
   signal tints. */
const G3 = (()=>{
  const sv = b => `<svg viewBox="0 0 92 44">${b}</svg>`;
  const ln = (d,c,w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w||2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const AX='rgba(239,231,216,.30)', CY='#4FBECE', GR='#82C27B', RD='#E8785F', VI='#AC99DC', AM='#E5B255';
  const wave = (f, col, w, n) => ln('M'+[...Array((n||88)+1)].map((_,k)=>(2+88*k/(n||88)).toFixed(1)+','+f(k/(n||88)).toFixed(1)).join('L'), col, w||1.6);
  const stems = (xs, hs, col) => ln(xs.map((x,i)=>`M${x} 38 V${(38-hs[i]).toFixed(1)}`).join(' '), col, 1.8);
  return {
    angle:  sv(ln('M1 22 H91',AX,1)+wave(u=>22-14*Math.cos(2*Math.PI*(10*u+2.2*Math.sin(2*Math.PI*1.2*u))),CY,1.2,400)),
    link:   sv(`<rect x="30" y="10" width="32" height="24" fill="none" stroke="${AM}" stroke-width="1.4"/>`
               +ln('M40 28 C42 14 46 14 46 22 C46 30 50 30 52 16',AM,1.4)+ln('M4 22 H30 M62 22 H88',CY,1.6)),
    dev:    sv(ln('M1 22 H91',AX,1)+wave(u=>22-12*Math.sin(2*Math.PI*1.5*u),CY,1.8)+ln('M6 10 H88 M6 34 H88',AM,1)),
    narrow: sv(ln('M10 34 H82',AX,1)+ln('M10 34 H64',CY,2.2)+ln('M64 34 V12',VI,2.2)+ln('M10 34 L64 12',GR,1.2)),
    bessel: sv(ln('M1 38 H91',AX,1)+stems([14,26,38,50,62,74],[8,20,26,14,24,10],CY)),
    power:  sv(ln('M1 38 H91',AX,1)+`<rect x="12" y="12" width="26" height="26" fill="rgba(79,190,206,.25)" stroke="${CY}" stroke-width="1.6"/>`
               +`<rect x="54" y="12" width="8" height="26" fill="rgba(79,190,206,.25)" stroke="${CY}" stroke-width="1.6"/>`
               +`<rect x="64" y="12" width="8" height="26" fill="rgba(79,190,206,.25)" stroke="${CY}" stroke-width="1.6"/>`
               +`<rect x="74" y="12" width="8" height="26" fill="rgba(79,190,206,.25)" stroke="${CY}" stroke-width="1.6"/>`),
    carson: sv(ln('M1 38 H91',AX,1)+stems([10,20,30,40,50,60,70,80],[3,9,18,24,22,16,8,3],CY)+ln('M18 6 H72 M18 3 V9 M72 3 V9',AM,1.4)),
    fmpm:   sv(ln('M6 38 H88 M6 38 V4',AX,1)+ln('M8 18 L86 14',CY,2)+ln('M8 34 L86 6',VI,2)),
    armstrong: sv(`<rect x="4" y="12" width="22" height="20" fill="none" stroke="${AX}" stroke-width="1.4"/>`
               +`<rect x="36" y="12" width="22" height="20" fill="none" stroke="${AM}" stroke-width="1.4"/>`
               +`<circle cx="76" cy="22" r="9" fill="none" stroke="${AX}" stroke-width="1.4"/>`+ln('M70 16 L82 28 M82 16 L70 28',AX,1.4)
               +ln('M26 22 H36 M58 22 H67',CY,1.6)),
    disc:   sv(ln('M6 38 H88',AX,1)+ln('M12 34 L80 8',AM,2)+wave(u=>36-(10+8*Math.sin(2*Math.PI*1.5*u)),GR,1.4)),
    pll:    sv(`<circle cx="18" cy="16" r="7" fill="none" stroke="${AX}" stroke-width="1.4"/>`+ln('M13 11 L23 21 M23 11 L13 21',AX,1.4)
               +`<rect x="38" y="8" width="20" height="16" fill="none" stroke="${AM}" stroke-width="1.4"/>`
               +`<rect x="38" y="28" width="20" height="12" fill="none" stroke="${VI}" stroke-width="1.4"/>`
               +ln('M25 16 H38 M58 16 H86 M70 16 V34 H58 M38 34 H18 V23',CY,1.4)),
    stereo: sv(ln('M1 38 H91',AX,1)+ln('M4 38 L4 14 L24 26 L24 38',CY,1.6)+ln('M34 38 V22',AM,1.8)
               +ln('M44 38 L44 26 L60 20 L76 26 L76 38',VI,1.6)),
    radio:  sv(`<rect x="10" y="8" width="72" height="30" rx="4" fill="none" stroke="${AX}" stroke-width="1.4"/>`
               +`<circle cx="30" cy="23" r="9" fill="none" stroke="${CY}" stroke-width="1.6"/>`+ln('M50 16 H74 M50 23 H74 M50 30 H74',AX,1.2)),
    zero:   sv(ln('M1 38 H91',AX,1)+stems([10,22,34,58,70,82],[10,20,24,24,20,10],CY)+ln('M46 38 V36',RD,2.4)
               +`<circle cx="46" cy="30" r="4" fill="none" stroke="${RD}" stroke-width="1.4"/>`)
  };
})();

/* ---- FIGURES END ---- */

/* ======================================================================
   Galleries
   ====================================================================== */
function realGallery(cfg){
  return { id:cfg.id, module:'M3', nav:cfg.nav, title:cfg.title,
    objective:cfg.objective, keywords:cfg.keywords,
    budget:cfg.budget||'a gallery of four everyday cases. Each figure is one example',
    slide:true, steps:cfg.notes.length-1, blocks:[
    {t:'eyebrow', text:cfg.eyebrow},
    {t:'title', text:cfg.title},
    {t:'cols', ratio:'c-8-4', fill:true, left:[
      {t:'grid', cols:2, gap:'18px 22px', items:cfg.figs.map(([svg,cap])=>[{t:'fig', frame:true, svg, caption:cap}])}
    ], right:cfg.notes.map((n,i)=>i ? {t:'reveal', at:i, items:[n]} : n)}
  ]};
}

/* 3.1. A violin vibrato; a two-tone siren; an FM station; a radar altimeter
   sweep. Each is drawn as its instantaneous frequency. */
const REAL_ANGLE = realGallery({ id:'m3-real-angle', nav:'Angle modulation around us',
  title:'Angle modulation around us', eyebrow:'Module 4 · Representation of FM and PM',
  objective:'Recognise a frequency that follows a signal in music, a siren, FM radio and a radar altimeter.',
  keywords:'examples vibrato violin siren two tone fm radio station deviation 75 kHz radar altimeter chirp sweep instantaneous frequency',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[0,1],yr:[430,450],xlabel:'t\\;(\\text{s})',ylabel:'f_i\\;(\\text{Hz})',xstep:0.25,ystep:5}));
      a.hline(440,{color:C.muted});
      a.curve(t=>440+6*Math.sin(TAU*5.5*t),{color:C.mid,width:2.2,n:600});
      return a.svg(); }, 'A violin vibrato moves a $440$ Hz note: $f_i(t)=440+6\\sin(2\\pi\\,5.5\\,t)$ Hz. It is FM by a $5.5$ Hz tone with $\\beta=6/5.5=1.09$.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,2],yr:[400,650],xlabel:'t\\;(\\text{s})',ylabel:'f_i\\;(\\text{Hz})',xstep:0.5,ystep:50}));
      a.curve(t=>525+75*(((t%1)+1)%1<0.5?1:-1),{color:C.mid,width:2.2,n:1600});
      return a.svg(); }, 'A two-tone siren switches between $600$ and $450$ Hz every half second. It is FM by a square wave: $f_i(t)=525\\pm75$ Hz.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,4],yr:[-90,90],xlabel:'t\\;(\\text{ms})',ylabel:'f_i-f_c\\;(\\text{kHz})',xstep:1,ystep:75}));
      a.hline(75,{color:C.h,dash:'5 4'}); a.hline(-75,{color:C.h,dash:'5 4'});
      a.curve(t=>75/0.92*msg(t),{color:C.mid,width:2.2,n:800});
      return a.svg(); }, 'An FM station at $98.4$ MHz moves its frequency with the music by at most $\\Delta f_{\\max}=75$ kHz. That swing is $0.076\\,\\%$ of the carrier.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,3],yr:[4.15,4.45],xlabel:'t\\;(\\text{ms})',ylabel:'f_i\\;(\\text{GHz})',xstep:1,ystep:0.1}));
      a.curve(t=>4.2+0.2*(((t%1)+1)%1),{color:C.mid,width:2.2,n:1500});
      return a.svg(); }, 'A radar altimeter sweeps from $4.2$ to $4.4$ GHz every millisecond. Its $f_i(t)$ is a ramp, so its phase $\\phi(t)$ grows as $t^2$.']
  ],
  notes:[
    {t:'note', kind:'def', head:'A frequency that follows a signal', html:'Each case keeps the amplitude fixed and moves the frequency. The instantaneous frequency $f_i(t)$ follows a slower signal.'},
    {t:'note', kind:'def', head:'Deviation and rate', html:'Two numbers describe each case: how far $f_i$ moves, $\\Delta f_{\\max}$, and how fast it moves, the message frequency.'},
    {t:'note', kind:'warn', head:'A small swing', html:'The swing is small next to the carrier. An FM station moves by $75$ kHz on a carrier near $100$ MHz.'}
  ]});

/* 3.2. The lines of a vibrato; setting the deviation by the carrier null;
   a two-way radio channel; an FM station with a 15 kHz test tone. */
const REAL_BESSEL = realGallery({ id:'m3-real-bessel', nav:'Line spectra around us',
  title:'Line spectra around us', eyebrow:'Module 4 · Angle modulation by a tone',
  objective:'Recognise the Bessel line spectrum in a vibrato, in a transmitter test and in radio channel plans.',
  keywords:'examples vibrato spectrum carrier null bessel zero 2.405 deviation calibration two-way radio 12.5 kHz channel carson fm broadcast 15 kHz tone 180 kHz',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[420,460],yr:[0,0.85],xlabel:'f\\;(\\text{Hz})',ylabel:'|J_n(\\beta)|',xstep:10,yticksOverride:[0.25,0.5,0.75]}));
      for(let n=-3;n<=3;n++) a.impulse(440+5.5*n, Math.abs(besselJ(n,6/5.5)), {color:n?C.in:C.mid, label:false});
      return a.svg(); }, 'A vibrato of $\\pm6$ Hz at $5.5$ Hz has $\\beta=1.09$. Its lines are $5.5$ Hz apart, at $440+5.5n$ Hz, too close for the ear to hear one by one.'],
    [()=>{ const a=P.Axes(EXO({xr:[-6.5,6.5],yr:[0,0.62],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'|J_n(\\beta)|',xstep:2,yticksOverride:[]}));
      for(let n=-6;n<=6;n++){ const j=Math.abs(besselJ(n,2.405)); if(j>0.005) a.impulse(n, j, {color:C.in, label:false}); }
      a.point(0, 0, {color:C.err, r:5});
      return a.svg(); }, 'A technician sets the deviation by raising it until the carrier line vanishes. With a $1$ kHz tone that happens at $\\beta=2.405$, so $\\Delta f_{\\max}=2.405$ kHz.'],
    [()=>{ const a=P.Axes(EXO({xr:[-8,8],yr:[0,0.95],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'|J_n(\\beta)|',xstep:3,yticksOverride:[]}));
      for(let n=-2;n<=2;n++) a.impulse(3*n, Math.abs(besselJ(n,2.5/3)), {color:n?C.in:C.mid, label:false});
      a.vline(-6.25, {color:C.h}); a.vline(6.25, {color:C.h});
      a.span(-5.5, 5.5, 0.86, 'B_c=11\\;\\text{kHz}', {tex:true, color:C.h});
      return a.svg(); }, 'A two-way radio channel is $12.5$ kHz wide. Voice up to $3$ kHz with $\\Delta f_{\\max}=2.5$ kHz gives $B_c=2(2.5+3)=11$ kHz, inside the channel edges (dashed).'],
    [()=>{ const a=P.Axes(EXO({xr:[-110,110],yr:[0,0.5],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'|J_n(\\beta)|',xstep:50,yticksOverride:[]}));
      for(let n=-7;n<=7;n++) a.impulse(15*n, Math.abs(besselJ(n,5)), {color:n?C.in:C.mid, label:false});
      a.vline(-100, {color:C.h}); a.vline(100, {color:C.h});
      a.span(-90, 90, 0.44, 'B_c=180\\;\\text{kHz}', {tex:true, color:C.h});
      return a.svg(); }, 'An FM station tested with a $15$ kHz tone at the full $75$ kHz deviation has $\\beta=5$. Carson gives $2(5+1)15=180$ kHz, inside its $200$ kHz channel.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Lines at $f_c+nf_m$', html:'A tone gives lines $f_m$ apart. Their heights are $A_c|J_n(\\beta)|$, so $\\beta$ alone sets the shape.'},
    {t:'note', kind:'def', head:'The carrier can vanish', html:'At $\\beta=2.405$ the carrier line is zero. All the power is in the sidebands, and the zero is an exact test of $\\beta$.'},
    {t:'note', kind:'warn', head:'A channel plan', html:'Carson\'s rule decides how close two transmitters can sit. Each band plan leaves room for $2(\\Delta f_{\\max}+W)$ and a guard.'}
  ]});

/* 3.3. Carson's band against the channel of four services: television
   sound, an analog cellular channel, a land-mobile channel, and the sweep of
   a radar altimeter. Each panel draws the channel (amber) and the band
   2(Delta f_max + W) (cyan). */
function bandPanel(xr, ch, bc, unit, xt){
  const a = P.Axes(EXO({xr, yr:[0,1.25], xlabel:'f-f_c\\;(\\text{'+unit+'})', ylabel:'\\text{band}', xticksOverride:xt, yticksOverride:[]}));
  if(ch) a.rect(-ch/2, 0, ch/2, 1.05, {stroke:C.h, width:2, dash:'6 4'});
  a.rect(-bc/2, 0, bc/2, 0.8, {fill:C.dec.in, stroke:C.in, width:2});
  return a;
}
const REAL_CARSON = realGallery({ id:'m3-real-carson', nav:'Carson\'s rule around us',
  title:'Carson\'s rule around us', eyebrow:'Module 4 · Angle modulation by an arbitrary message',
  objective:'Apply Carson\'s rule to the channels of television sound, analog cellular telephony, land-mobile radio and a radar sweep.',
  keywords:'examples carson rule channel television sound 25 kHz deviation analog cellular 30 kHz 12 kHz land mobile 25 kHz channel radar altimeter sweep 200 MHz wideband limit',
  figs:[
    [()=>bandPanel([-50,50], 0, 80, 'kHz', [-40,0,40]).svg(),
      'Analog television sound used FM with $\\Delta f_{\\max}=25$ kHz and $W=15$ kHz. Carson gives $2(25+15)=80$ kHz.'],
    [()=>bandPanel([-20,20], 30, 30, 'kHz', [-15,0,15]).svg(),
      'An analog cellular voice channel was $30$ kHz wide, with $\\Delta f_{\\max}=12$ kHz and $W=3$ kHz. Carson gives exactly $2(12+3)=30$ kHz.'],
    [()=>bandPanel([-16,16], 25, 16, 'kHz', [-12.5,-8,0,8,12.5]).svg(),
      'A land-mobile radio in a $25$ kHz channel uses $\\Delta f_{\\max}=5$ kHz for voice up to $3$ kHz. Carson gives $16$ kHz, with room left as a guard.'],
    [()=>bandPanel([-130,130], 0, 200, 'MHz', [-100,0,100]).svg(),
      'The radar altimeter sweeps $\\pm100$ MHz a thousand times a second. Here $\\beta=10^5$, so $B_c\\approx2\\Delta f_{\\max}=200$ MHz: the sweep itself.']
  ],
  notes:[
    {t:'note', kind:'def', head:'One rule for every message', html:'Each service quotes a peak deviation and an audio band. $B_c=2(\\Delta f_{\\max}+W)$ then gives the band to plan for.'},
    {t:'note', kind:'def', head:'Channel and band', html:'The channel (dashed) must hold the Carson band. What is left over is a guard band against the neighbour.'},
    {t:'note', kind:'warn', head:'The wideband limit', html:'When $\\Delta f_{\\max}\\gg W$, the band is just the swing $2\\Delta f_{\\max}$. The radar sweep is that limit.'}
  ]});

/* 3.4. Four circuits: the tuning curve of a varactor oscillator, the
   harmonics of a clipped carrier that a frequency multiplier picks from,
   the S-curve of an FM tuner's discriminator, and the phase error of a PLL
   that tracks a broadcast tone. */
const REAL_MOD = realGallery({ id:'m3-real-mod', nav:'Modulators and demodulators around us',
  title:'Modulators and demodulators around us', eyebrow:'Module 4 · Modulators and demodulators',
  objective:'Recognise the VCO, the frequency multiplier, the discriminator and the PLL in the circuits of a radio.',
  keywords:'examples varactor tuning curve vco frequency multiplier clipped carrier harmonics tripler discriminator s curve 10.7 MHz pll phase error tracking',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[0,8],yr:[20,52],xlabel:'V\\;(\\text{V})',ylabel:'f\\;(\\text{MHz})',xstep:2,yticksOverride:[25,35,45]}));
      a.curve(V=>1/(TAU*Math.sqrt(1e-6*40e-12/Math.sqrt(1+V/0.7)))/1e6, {color:C.mid, width:2.4, n:300});
      return a.svg(); }, 'A tuning diode with $C(V)=40/\\sqrt{1+V/0.7}$ pF tunes a circuit with $L=1\\;\\mu$H. The frequency rises from $25.2$ MHz at $0$ V to $47.2$ MHz at $8$ V.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,10],yr:[0,1.5],xlabel:'f/f_c',ylabel:'\\text{line amplitude}',xstep:1,yticksOverride:[]}));
      a.rect(2.6, 0, 3.4, 1.38, {fill:C.dec.h, stroke:C.h, dash:'6 4'});
      [1,3,5,7,9].forEach(n=>a.impulse(n, 4/(Math.PI*n), {color:n===3 ? C.in : C.muted, label:false}));
      return a.svg(); }, 'A transistor driven hard clips its carrier into a square wave, with lines $4/(\\pi n)$ at odd $n$. A filter at $3f_c$ keeps the third line, which carries $3\\phi(t)$.'],
    [()=>{ const a=P.Axes(EXO({xr:[10.3,11.1],yr:[-1.15,1.15],xlabel:'f\\;(\\text{MHz})',ylabel:'\\text{output}',xticksOverride:[10.4,10.7,11],yticksOverride:[]}));
      a.rect(10.565, -1.15, 10.835, 1.15, {fill:C.dec.out, stroke:'none'});
      a.curve(f=>LOR((f-10.7)/0.1, 1.5) - LOR((f-10.7)/0.1, -1.5), {color:C.out, width:2.4, n:400});
      return a.svg(); }, 'The S-curve of an FM tuner: circuits at $10.7\\pm0.15$ MHz, each with $b=0.1$ MHz. It stays within $5\\,\\%$ of a line over $10.7\\pm0.135$ MHz, wider than the $\\pm75$ kHz swing.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,2],yr:[-0.22,0.22],xlabel:'t\\;(\\text{ms})',ylabel:'\\phi_e\\;(\\text{rad})',xstep:0.5,yticksOverride:[-0.15,0.15]}));
      a.curve(t=>0.15*Math.cos(TAU*t), {color:C.err, width:2.4, n:400});
      return a.svg(); }, 'A PLL with loop gain $K=500$ kHz tracks a $1$ kHz tone at $\\Delta f=75$ kHz. Its phase error is $\\phi_e\\approx(\\Delta f/K)\\cos(2\\pi f_mt)=0.15\\cos(2\\pi f_mt)$ rad.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Making FM', html:'A VCO makes FM directly. A narrowband stage, a multiplier and a mixer make it indirectly, with a steadier carrier.'},
    {t:'note', kind:'def', head:'Undoing FM', html:'A discriminator turns frequency into amplitude. A PLL makes its VCO copy the input phase and reads the control voltage.'},
    {t:'note', kind:'warn', head:'Small phase error', html:'The PLL analysis needs $\\sin\\phi_e\\approx\\phi_e$. A large loop gain $K$ keeps $\\phi_e\\approx\\Delta f/K$ small.'}
  ]});

/* 3.5. The FM dial, a composite signal with a data subcarrier, the
   pre-emphasis curves of two regions, and the transfer curve of a limiter
   amplifier. */
const REAL_FM = realGallery({ id:'m3-real-fm', nav:'FM broadcasting around us',
  title:'FM broadcasting around us', eyebrow:'Module 4 · FM radio broadcasting',
  objective:'Recognise the channel plan, the composite signal, pre-emphasis and the limiter in everyday FM radio.',
  keywords:'examples fm dial 88 108 MHz 100 channels composite rds 57 kHz third harmonic pilot preemphasis 50 75 microseconds limiter amplifier tanh',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[87,109],yr:[0,1.3],xlabel:'f\\;(\\text{MHz})',ylabel:'\\text{stations}',xticksOverride:[88,98,108],yticksOverride:[]}));
      a.rect(88, 0, 108, 1.1, {stroke:C.h, width:1.6, dash:'6 4'});
      [89.3,91.7,94.1,96.5,99.9,102.3,104.7,106.9].forEach(c=>a.rect(c-0.09, 0, c+0.09, 0.85, {fill:C.dec.in, stroke:C.in, width:2}));
      return a.svg(); }, 'The FM dial: $88$ to $108$ MHz in steps of $200$ kHz, so $(108-88)/0.2=100$ channels. Stations in one city are spaced wider than one channel.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,62],yr:[0,1.1],xlabel:'f\\;(\\text{kHz})',ylabel:'X(f)',xticksOverride:[15,19,38,57],yticksOverride:[]}));
      const sh = x => 0.8*(1 - 0.55*x/15);
      a.area(x=>sh(x), 0, 15, {color:C.dec.in}); a.curve(x=>x<=15 ? sh(x) : NaN, {color:C.in, width:2, n:200});
      a.area(x=>0.45*sh(Math.abs(x-38)), 23, 53, {color:C.dec.mid}); a.curve(x=>x>=23 && x<=53 ? 0.45*sh(Math.abs(x-38)) : NaN, {color:C.mid, width:2, n:300});
      a.impulse(19, 0.3, {color:C.h, label:false});
      a.area(x=>0.18*(1 - ((x-57)/2.4)**2), 54.6, 59.4, {color:C.dec.out}); a.curve(x=>Math.abs(x-57)<=2.4 ? 0.18*(1 - ((x-57)/2.4)**2) : NaN, {color:C.out, width:2, n:100});
      return a.svg(); }, 'Many stations add a data channel at $57=3\\times19$ kHz (green), locked to the pilot. It carries the station name shown on the display.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,15],yr:[0,19],xlabel:'f\\;(\\text{kHz})',ylabel:'|H(f)|\\;(\\text{dB})',xstep:5,yticksOverride:[5,10,15]}));
      const dB = tau => f => 10*Math.log10(1 + (TAU*f*1e3*tau)**2);
      a.curve(dB(75e-6), {color:C.h, width:2.4, n:200});
      a.curve(dB(50e-6), {color:C.h, width:2.4, dash:'7 5', n:200});
      return a.svg(); }, 'Pre-emphasis lifts high audio by $|H(f)|=\\sqrt{1+(2\\pi f\\tau)^2}$. Europe uses $\\tau=50\\;\\mu$s (dashed), the Americas $75\\;\\mu$s. At $15$ kHz the lift is $13.7$ and $17.1$ dB.'],
    [()=>{ const a=P.Axes(EXO({xr:[-0.5,0.5],yr:[-1.3,1.3],xlabel:'v_i\\;(\\text{V})',ylabel:'v_o',xstep:0.25,yticksOverride:[-1,1]}));
      a.curve(x=>Math.tanh(10*x), {color:C.mid, width:2.4, n:300});
      return a.svg(); }, 'A limiter amplifier: $v_o=\\tanh(10v_i)$, steep near zero and flat beyond. Every input above $0.2$ V gives an output within $4\\,\\%$ of its limit.']
  ],
  notes:[
    {t:'note', kind:'def', head:'One band, one plan', html:'Each station gets $200$ kHz. For a mono $15$ kHz message, its Carson band of $180$ kHz fits inside, with a small guard on each side.'},
    {t:'note', kind:'def', head:'Stereo that mono can hear', html:'The sum $m_L+m_R$ stays below $15$ kHz, where every receiver listens. Stereo receivers also decode the band above it.'},
    {t:'note', kind:'warn', head:'Noise and pre-emphasis', html:'FM noise grows with audio frequency. Lifting the high audio before transmission, and lowering it after detection, reduces that noise.'}
  ]});



/* ======================================================================
   Scenes
   ====================================================================== */
const SC = [

/* ---------------------------------------------------------------- 3.0 ---- */
{ id:'m3-open', module:'M3', nav:'Module 4 opening', title:'Angle Modulation',
  objective:'Put a message on the phase or the frequency of a carrier and take it off again.',
  keywords:'module 4 overview angle modulation frequency modulation phase modulation bessel carson bandwidth vco pll fm broadcasting',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Angle modulation'},
  {t:'title', level:1, text:'Angle Modulation'},
  {t:'lede', text:'The message changes the frequency or the phase of a carrier. The amplitude stays fixed.'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'stack', style:'--ts:1.6;gap:34px', items:[
      {t:'note', kind:'warn', head:'Result 1', html:'<span style="color:var(--graphite)">In FM the instantaneous frequency is $f_c+k_fm(t)$. A tone gives an infinite set of lines at $f_c+nf_m$, and Carson\'s rule gives the band that holds nearly all the power.</span>'},
      {t:'note', kind:'warn', head:'Result 2', html:'<span style="color:var(--graphite)">The power is $A_c^2/2$ whatever the message. The receiver reads the frequency, so noise on the amplitude can be removed with a limiter.</span>'}
    ]}
  ], right:[
    {t:'grid', cols:1, gap:'10px', items:[
      [{t:'fig', svg:figOpenMsg}],
      [{t:'fig', svg:figOpenFm}],
      [{t:'fig', svg:figOpenFi}]
    ]}
  ]}
]},

/* ---------------------------------------------------------------- 3.1 ---- */
{ id:'m3-angle', module:'M3', nav:'The angle of a carrier', title:'The angle of a carrier',
  objective:'Write an angle-modulated wave and derive its instantaneous frequency from its angle.',
  keywords:'angle modulation total angle theta phase phi instantaneous frequency derivative definition constant envelope',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Representation of FM and PM'},
  {t:'title', text:'The Angle of a Carrier'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$\\phi(t)$','$f_i(t)$']}, svg:figAngle,
      caption:'An angle-modulated wave with $f_c=4$ kHz. Step through its phase $\\phi(t)$ and its instantaneous frequency $f_i(t)$. The cycles bunch up where $f_i$ is high.'}
  ], right:[
    {t:'eq', label:'The angle-modulated wave', tex:'u(t)=A_c\\cos\\theta(t),\\qquad\\theta(t)=2\\pi f_ct+\\phi(t)',
      note:'The amplitude $A_c$ is fixed. The message moves only the <b>phase</b> $\\phi(t)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Define the instantaneous frequency', tex:'f_i(t)=\\frac{1}{2\\pi}\\,\\frac{d\\theta(t)}{dt}',
        note:'An angle that grows by $2\\pi$ each cycle grows at $2\\pi f$ per second.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Differentiate the angle', tex:'\\begin{aligned}f_i(t)&=\\frac{1}{2\\pi}\\Bigl(2\\pi f_c+\\frac{d\\phi(t)}{dt}\\Bigr)\\\\&=f_c+\\frac{1}{2\\pi}\\,\\frac{d\\phi(t)}{dt}\\end{aligned}',
        note:'A rising phase adds frequency. A falling phase removes it.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$\\phi(t)=2\\pi(50)\\,t$ rad, a phase that grows at a steady rate.<div class="nsep"></div>What is $f_i(t)-f_c$?',
        ask:{key:'m3-angle', choices:['$0$ Hz','$50$ Hz','$100\\pi$ Hz'], answer:1,
          why:'$\\tfrac{1}{2\\pi}\\tfrac{d}{dt}\\bigl[2\\pi(50)t\\bigr]=50$ Hz. A steadily growing phase is a fixed frequency offset.'}}]}
  ]}
]},

{ id:'m3-pmfm', module:'M3', nav:'Phase and frequency modulation', title:'Phase and frequency modulation',
  objective:'Define PM and FM, and derive the phase of an FM wave as the integral of the message.',
  keywords:'phase modulation pm frequency modulation fm deviation constant kp kf integral of message phase',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Representation of FM and PM'},
  {t:'title', text:'Phase and Frequency Modulation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['carrier','PM','FM']}, svg:figPmFm,
      caption:'One message, $f_c=4$ kHz. Step through the bare carrier, the PM wave with $k_p=2.5$ rad, and the FM wave with $k_f=2.2$ kHz. The dashed wave is the carrier.'}
  ], right:[
    {t:'eq', label:'PM: the phase follows the message', tex:'\\phi(t)=k_p\\,m(t)',
      note:'The <b>phase deviation constant</b> $k_p$ is in rad/V.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'FM: the frequency follows the message', tex:'f_i(t)-f_c=k_f\\,m(t)',
        note:'The <b>frequency deviation constant</b> $k_f$ is in Hz/V.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step · Solve the FM rule for the phase', tex:'\\begin{aligned}\\frac{1}{2\\pi}\\,\\frac{d\\phi(t)}{dt}&=k_f\\,m(t)\\\\\\phi(t)&=2\\pi k_f\\int_{-\\infty}^{t}m(\\tau)\\,d\\tau\\end{aligned}',
        note:'Put the FM rule into $f_i=f_c+\\tfrac{1}{2\\pi}\\phi\'$, then integrate both sides up to $t$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'FM with $k_f=100$ Hz/V. The message is $2$ V from $t=0$ on.<div class="nsep"></div>What is $f_i(t)-f_c$ for $t>0$?',
        ask:{key:'m3-pmfm', choices:['$100$ Hz','$200$ Hz','$400$ Hz'], answer:1,
          why:'$k_f\\,m(t)=100\\times2=200$ Hz. The phase then grows by $2\\pi(200)$ rad each second.'}}]}
  ]}
]},

{ id:'m3-link', module:'M3', nav:'FM and PM as one family', title:'FM and PM as one family',
  objective:'Show that FM of a message is PM of its integral, and PM of a message is FM of its derivative.',
  keywords:'relation fm pm integrator differentiator square wave triangle phase jumps two frequencies',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Representation of FM and PM'},
  {t:'title', text:'FM and PM as One Family'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$m(t)$','PM','FM']}, svg:figLink,
      caption:'A square message, $f_c=4$ kHz. PM with $k_p=\\pi/2$ jumps the phase by $\\pi$ at each edge. FM switches between two frequencies. The dashed triangle is the integral of $m(t)$, scaled to the same height.'}
  ], right:[
    {t:'eq', label:'Step 1 · Write both phases', tex:'\\phi(t)=\\begin{cases}k_p\\,m(t),&\\text{PM}\\\\[2pt]2\\pi k_f\\displaystyle\\int_{-\\infty}^{t}m(\\tau)\\,d\\tau,&\\text{FM}\\end{cases}',
      note:'Put the two definitions side by side. The only difference is the integral.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Differentiate both', tex:'\\frac{d\\phi(t)}{dt}=\\begin{cases}k_p\\,\\dfrac{dm(t)}{dt},&\\text{PM}\\\\[4pt]2\\pi k_f\\,m(t),&\\text{FM}\\end{cases}',
        note:'The frequency offset of a PM wave follows the slope of the message, not the message.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Two routes', html:'FM of $m(t)$ is PM of $\\int m$: put an integrator before a phase modulator. PM of $m(t)$ is FM of $m\'(t)$: put a differentiator before a frequency modulator.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A triangle message drives a phase modulator.<div class="nsep"></div>What does $f_i(t)$ look like?',
        ask:{key:'m3-link', choices:['a triangle','a square wave','a constant'], answer:1,
          why:'$f_i-f_c=\\tfrac{k_p}{2\\pi}\\,m\'(t)$, and the slope of a triangle is a square wave.'}}]}
  ]}
]},

{ id:'m3-dev', module:'M3', nav:'Deviation and the modulation index', title:'Deviation and the modulation index',
  objective:'Define the peak phase deviation, the peak frequency deviation and the modulation indices of PM and FM.',
  keywords:'peak phase deviation peak frequency deviation modulation index beta_p beta_f bandwidth W definition',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Representation of FM and PM'},
  {t:'title', text:'Deviation and the Modulation Index'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figDev,
      live:{controls:[{k:'df', label:'$\\Delta f_{\\max}$', min:1, max:10, step:1, v:4, show:v=>'$'+v+'$ kHz'}]},
      caption:'The instantaneous frequency of a carrier at $100$ kHz under a $1$ kHz tone. The amber lines mark how far it swings.'}
  ], right:[
    {t:'eq', label:'Peak deviations', tex:'\\begin{aligned}\\Delta\\phi_{\\max}&=k_p\\max|m(t)|\\\\\\Delta f_{\\max}&=k_f\\max|m(t)|\\end{aligned}',
      note:'Each is the largest value of $|\\phi(t)|$ in PM, or of $|f_i(t)-f_c|$ in FM. Both use the largest magnitude of the message.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Modulation indices', tex:'\\beta_p=\\Delta\\phi_{\\max},\\qquad\\beta_f=\\frac{\\Delta f_{\\max}}{W}',
        note:'$W$ is the bandwidth of the message. The FM index compares how far the frequency moves with how fast the message changes.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Use $\\max|m(t)|$, not the largest positive value. A message that reaches $3$ V and $-5$ V has $\\max|m(t)|=5$ V.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'FM with $k_f=4$ kHz/V and a message of peak magnitude $2$ V and bandwidth $W=2$ kHz.<div class="nsep"></div>What is $\\beta_f$?',
        ask:{key:'m3-dev', choices:['$2$','$4$','$8$'], answer:1,
          why:'$\\Delta f_{\\max}=4\\times2=8$ kHz, so $\\beta_f=8/2=4$.'}}]}
  ]}
]},

{ id:'m3-tone', module:'M3', nav:'A tone in PM and FM (1/2)', title:'A tone in PM and FM (1/2)',
  objective:'Derive the phase that a single tone produces in a PM wave and in an FM wave.',
  keywords:'sinusoidal message tone phase pm cosine fm integral sine antiderivative constant',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Representation of FM and PM'},
  {t:'title', text:'A Tone in PM and FM (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$m(t)$','PM phase','FM phase']}, svg:figTone,
      caption:'A $1$ kHz tone of $1$ V. Step through its PM phase with $k_p=2$ rad/V and its FM phase with $k_f=2$ kHz/V. The FM phase is a quarter period late.'}
  ], right:[
    {t:'eq', label:'Step 1 · PM: substitute the tone', tex:'\\phi(t)=k_p\\,m(t)=k_pa\\cos(2\\pi f_mt)',
      note:'The message is $m(t)=a\\cos(2\\pi f_mt)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · FM: substitute the tone', tex:'\\phi(t)=2\\pi k_f\\int^{t}a\\cos(2\\pi f_m\\tau)\\,d\\tau',
        note:'Take the antiderivative with no constant. A constant only turns the carrier by a fixed angle.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Integrate and simplify', tex:'\\begin{aligned}\\phi(t)&=2\\pi k_fa\\,\\frac{\\sin(2\\pi f_mt)}{2\\pi f_m}\\\\&=\\frac{k_fa}{f_m}\\,\\sin(2\\pi f_mt)\\end{aligned}',
        note:'The factors $2\\pi$ cancel.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'FM with $k_f=2$ kHz/V and the tone $1\\cdot\\cos(2\\pi\\,1000\\,t)$ V.<div class="nsep"></div>What is the peak of $\\phi(t)$?',
        ask:{key:'m3-tone', choices:['$1$ rad','$2$ rad','$4\\pi$ rad'], answer:1,
          why:'$k_fa/f_m=2000\\times1/1000=2$ rad.'}}]}
  ]}
]},

{ id:'m3-tone-b', module:'M3', nav:'A tone in PM and FM (2/2)', title:'A tone in PM and FM (2/2)',
  objective:'Read the modulation index of a tone in PM and in FM, and see how each depends on the tone frequency.',
  keywords:'modulation index tone beta_p k_p a beta_f k_f a over f_m same form sine cosine message frequency',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Representation of FM and PM'},
  {t:'title', text:'A Tone in PM and FM (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figIndex,
      live:{controls:[{k:'fm', label:'$f_m$', min:0.5, max:4, step:0.5, v:1, show:v=>'$'+v.toFixed(1)+'$ kHz'}]},
      caption:'The PM phase (solid, $k_p=2$ rad/V) and the FM phase (dashed, $k_f=2$ kHz/V) of a $1$ V tone. Move $f_m$: only the FM phase changes height.'}
  ], right:[
    {t:'eq', label:'Step 4 · Name the peak phase', tex:'\\beta_p=k_pa,\\qquad\\beta_f=\\frac{k_fa}{f_m}',
      note:'The peak of $|\\phi(t)|$ is $\\beta_p$ in PM. In FM it is $k_fa/f_m$, which is $\\Delta f_{\\max}/W$ with $\\Delta f_{\\max}=k_fa$ and $W=f_m$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Result · One form for both', tex:'u(t)=\\begin{cases}A_c\\cos\\bigl(2\\pi f_ct+\\beta_p\\cos(2\\pi f_mt)\\bigr),&\\text{PM}\\\\[2pt]A_c\\cos\\bigl(2\\pi f_ct+\\beta_f\\sin(2\\pi f_mt)\\bigr),&\\text{FM}\\end{cases}',
        note:'The two waves differ only in a cosine or a sine, a quarter period of delay. Section 4.2 treats both with one formula.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'The tone frequency', html:'Doubling $f_m$ leaves $\\beta_p$ unchanged and halves $\\beta_f$. In FM a faster tone has less time to push the phase before it turns back.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'FM with $k_f=3$ kHz/V and a $2$ V tone at $f_m=1.5$ kHz.<div class="nsep"></div>What is $\\beta_f$?',
        ask:{key:'m3-tone-b', choices:['$2$','$4$','$6$'], answer:1,
          why:'$\\beta_f=k_fa/f_m=3000\\times2/1500=4$.'}}]}
  ]}
]},

{ id:'m3-ex-fm', module:'M3', nav:'Worked example · an FM wave (1/3)', title:'Worked example: an FM wave from two tones (1/3)',
  objective:'Set up an FM wave from a two-tone message: its bandwidth and the form that makes its peak easy to find.',
  keywords:'worked example fm two tones message bandwidth peak magnitude substitution double angle',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: an FM Wave from Two Tones (1/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExFmA,
      caption:'The message over two of its periods. It reaches $3$ V at its highest and $-5$ V at its lowest.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$m(t)=\\cos(6000\\pi t)+4\\sin(3000\\pi t)$ V frequency-modulates a carrier of amplitude $50$ V at $f_c=2$ MHz, with $\\beta=2$.<div class="nsep"></div>Find $k_f$, $f_i(t)$, $\\Delta f_{\\max}$ and $u(t)$. First, what is $W$?',
      ask:{key:'m3-ex-fm', choices:['$1.5$ kHz','$3$ kHz','$4.5$ kHz'], answer:1,
        why:'The tones are at $6000\\pi/2\\pi=3000$ Hz and $3000\\pi/2\\pi=1500$ Hz. The higher one sets $W=3$ kHz.'}},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Method', html:'<ol class="steps"><li>Write $m(t)$ in one variable and find $\\max|m(t)|$.</li><li>Get $k_f$ from $\\beta=k_f\\max|m|/W$.</li><li>Write $f_i(t)$ and $\\Delta f_{\\max}$.</li><li>Integrate $m(t)$ for $\\phi(t)$ and $u(t)$.</li></ol>'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 1 · One variable', tex:'\\begin{aligned}\\cos(6000\\pi t)&=1-2\\sin^2(3000\\pi t)\\\\m(t)&=1+4s-2s^2,\\qquad s=\\sin(3000\\pi t)\\end{aligned}',
        note:'The double-angle formula $\\cos2x=1-2\\sin^2x$ turns both tones into powers of $s$, which runs over $[-1,1]$.'}]},
  ]}
]},

{ id:'m3-ex-fm-b', module:'M3', nav:'Worked example · an FM wave (2/3)', title:'Worked example: an FM wave from two tones (2/3)',
  objective:'Find the peak magnitude of the two-tone message, the deviation constant and the peak frequency deviation.',
  keywords:'worked example peak magnitude derivative quadratic deviation constant kf peak frequency deviation',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: an FM Wave from Two Tones (2/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExFmB,
      caption:'$g(s)=1+4s-2s^2$ on $-1\\le s\\le1$. It rises over the whole interval, so its extremes are at the two ends.'}
  ], right:[
    {t:'eq', label:'Step 2 · Find the extremes of g', tex:'\\begin{aligned}g\'(s)&=4-4s\\ \\ge 0\\quad\\text{for } s\\le1\\\\g(-1)&=1-4-2=-5,\\qquad g(1)=1+4-2=3\\\\\\max|m(t)|&=\\max(5,\\,3)=5\\ \\text{V}\\end{aligned}',
      note:'Common error: adding the amplitudes, $1+4$. It gives $5$ here only because both tones reach their troughs together.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 3 · The deviation constant', tex:'\\begin{aligned}k_f&=\\frac{\\beta\\,W}{\\max|m(t)|}=\\frac{2\\times3000}{5}\\\\&=1200\\ \\text{Hz/V}\\end{aligned}',
        note:'Rearrange $\\beta=k_f\\max|m(t)|/W$ for $k_f$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 4 · Instantaneous frequency and deviation', tex:'\\begin{aligned}f_i(t)&=f_c+k_fm(t)\\\\&=2\\times10^6+1200\\bigl[\\cos(6000\\pi t)+4\\sin(3000\\pi t)\\bigr]\\ \\text{Hz}\\\\\\Delta f_{\\max}&=k_f\\max|m(t)|=1200\\times5=6\\ \\text{kHz}\\end{aligned}',
        note:'Check: $\\Delta f_{\\max}/W=6/3=2=\\beta$.'}]}
  ]}
]},

{ id:'m3-ex-fm-c', module:'M3', nav:'Worked example · an FM wave (3/3)', title:'Worked example: an FM wave from two tones (3/3)',
  objective:'Integrate the two-tone message for the phase, write the FM wave, and check it by differentiating.',
  keywords:'worked example integrate message phase fm wave expression check derivative instantaneous frequency',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: an FM Wave from Two Tones (3/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExFmC,
      caption:'$f_i(t)-f_c=1200\\,m(t)$ Hz. It reaches $-6$ kHz, the peak deviation, and only $+3.6$ kHz on the other side.'}
  ], right:[
    {t:'eq', label:'Step 5 · Integrate term by term', tex:'\\begin{aligned}\\phi(t)&=2\\pi k_f\\int^{t}m(\\tau)\\,d\\tau\\\\&=2\\pi(1200)\\Bigl[\\frac{\\sin(6000\\pi t)}{6000\\pi}-\\frac{4\\cos(3000\\pi t)}{3000\\pi}\\Bigr]\\\\&=0.4\\sin(6000\\pi t)-3.2\\cos(3000\\pi t)\\end{aligned}',
      note:'The antiderivative of $\\sin(bt)$ is $-\\cos(bt)/b$, which gives the minus sign. The coefficients are $2400/6000=0.4$ and $9600/3000=3.2$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$u(t)=50\\cos\\bigl(2\\pi\\cdot2\\times10^6t+0.4\\sin(6000\\pi t)-3.2\\cos(3000\\pi t)\\bigr)$, with $k_f=1200$ Hz/V and $\\Delta f_{\\max}=6$ kHz.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Check', html:'Differentiate the phase: $\\tfrac{1}{2\\pi}\\phi\'(t)=\\tfrac{1}{2\\pi}\\bigl[2400\\pi\\cos(6000\\pi t)+9600\\pi\\sin(3000\\pi t)\\bigr]=1200\\bigl[\\cos(6000\\pi t)+4\\sin(3000\\pi t)\\bigr]$. This is $k_fm(t)$.'}]}
  ]}
]},

{ id:'m3-narrow', module:'M3', nav:'Narrowband angle modulation', title:'Narrowband angle modulation',
  objective:'Derive the small-angle form of an angle-modulated wave and compare it with conventional AM.',
  keywords:'narrowband angle modulation small angle approximation quadrature carrier phasor comparison conventional am bandwidth 2W',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Representation of FM and PM'},
  {t:'title', text:'Narrowband Angle Modulation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['conventional AM','narrowband angle']}, svg:figPhasor,
      caption:'Phasors against the carrier (violet). In AM the two sideband phasors add along the carrier. In narrowband angle modulation they add at right angles, so the length barely changes.'}
  ], right:[
    {t:'eq', label:'Step 1 · Expand the cosine of a sum', tex:'u(t)=A_c\\cos(2\\pi f_ct)\\cos\\phi(t)-A_c\\sin(2\\pi f_ct)\\sin\\phi(t)',
      note:'Use $\\cos(x+y)=\\cos x\\cos y-\\sin x\\sin y$ with $x=2\\pi f_ct$ and $y=\\phi(t)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Use a small angle', tex:'u(t)\\approx A_c\\cos(2\\pi f_ct)-A_c\\,\\phi(t)\\sin(2\\pi f_ct)',
        note:'When $|\\phi(t)|\\ll1$ for all $t$, $\\cos\\phi\\approx1$ and $\\sin\\phi\\approx\\phi$. This is <b>narrowband</b> angle modulation.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Like AM', html:'The result is a carrier plus a DSB-SC wave, as in conventional AM. The difference is the carrier of the second term: a sine, not a cosine. Its bandwidth is about twice that of $\\phi(t)$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'In narrowband PM, $\\phi(t)=k_pm(t)$ and $m(t)$ has bandwidth $W$.<div class="nsep"></div>What is the bandwidth of $u(t)$?',
        ask:{key:'m3-narrow', choices:['$W$','$2W$','$4W$'], answer:1,
          why:'$\\phi(t)\\sin(2\\pi f_ct)$ is a DSB-SC wave of a signal of bandwidth $W$, so it occupies $2W$.'}}]}
  ]}
]},

{ id:'m3-ex-nb', module:'M3', nav:'Worked example · a narrowband wave (1/2)', title:'Worked example: a narrowband wave (1/2)',
  objective:'Simplify a given angle-modulated wave, find its power and peak deviation, and decide whether it is narrowband.',
  keywords:'worked example angle modulated wave product to sum power peak frequency deviation narrowband test modulation index',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: a Narrowband Wave (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExNbA,
      caption:'The phase $\\phi(t)=0.25\\sin(3000\\pi t)$ rad. It never leaves $\\pm0.25$ rad, so the small-angle form applies.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$s(t)=20\\cos\\bigl(2\\pi f_ct+0.5\\sin(1500\\pi t)\\cos(1500\\pi t)\\bigr)$, $f_c=500$ kHz, read as FM.<div class="nsep"></div>Find the power, $\\Delta f_{\\max}$ and the type. First, the power?',
      ask:{key:'m3-ex-nb', choices:['$20$ W','$200$ W','$400$ W'], answer:1,
        why:'The amplitude is fixed at $20$, so $P=20^2/2=200$ W, whatever the phase.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Power and phase', tex:'\\begin{aligned}P&=\\frac{20^2}{2}=200\\ \\text{W}\\\\0.5\\sin x\\cos x&=0.25\\sin2x\\\\\\phi(t)&=0.25\\sin(3000\\pi t)\\end{aligned}',
        note:'Use $\\sin2x=2\\sin x\\cos x$. So $f_m=1.5$ kHz and $\\beta=0.25$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Peak frequency deviation', tex:'\\begin{aligned}f_i(t)-f_c&=\\frac{1}{2\\pi}\\,\\frac{d\\phi}{dt}=\\frac{0.25\\times3000\\pi}{2\\pi}\\cos(3000\\pi t)\\\\&=375\\cos(3000\\pi t)\\ \\text{Hz}\\\\\\Delta f_{\\max}&=375\\ \\text{Hz}=\\beta f_m\\end{aligned}'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$P=200$ W and $\\Delta f_{\\max}=375$ Hz. Since $\\beta=0.25\\ll1$, the wave is narrowband.'}]}
  ]}
]},

{ id:'m3-ex-nb-b', module:'M3', nav:'Worked example · a narrowband wave (2/2)', title:'Worked example: a narrowband wave (2/2)',
  objective:'Expand the narrowband wave into three cosines, draw its line spectrum, and check its power.',
  keywords:'worked example narrowband expansion product to sum three cosines line spectrum sidebands sign power check',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: a Narrowband Wave (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExNbB,
      caption:'The amplitudes of the three cosines near $f_c=500$ kHz. The lower sideband has a negative sign. A two-sided magnitude spectrum puts half of each amplitude at $+f$ and half at $-f$.'}
  ], right:[
    {t:'eq', label:'Step 3 · Small-angle form', tex:'s(t)\\approx20\\cos(2\\pi f_ct)-20(0.25)\\sin(3000\\pi t)\\sin(2\\pi f_ct)',
      note:'Use Step 2 of the narrowband slide with $\\phi(t)=0.25\\sin(3000\\pi t)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Product to sum', tex:'\\begin{aligned}\\sin a\\sin b&=\\tfrac12\\bigl[\\cos(a-b)-\\cos(a+b)\\bigr]\\\\-5\\sin a\\sin b&=-2.5\\cos(a-b)+2.5\\cos(a+b)\\\\s(t)&\\approx20\\cos(2\\pi f_ct)+2.5\\cos\\bigl(2\\pi(f_c+f_m)t\\bigr)\\\\&\\quad-2.5\\cos\\bigl(2\\pi(f_c-f_m)t\\bigr)\\end{aligned}',
        note:'Take $a=2\\pi f_ct$ and $b=3000\\pi t$. The term $-5\\sin b\\sin a$ gives $+2.5$ at $f_c+f_m$ and $-2.5$ at $f_c-f_m$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Check', html:'Power of the three cosines: $\\tfrac{20^2}{2}+2\\cdot\\tfrac{2.5^2}{2}=200+6.25=206.25$ W. The true power is $200$ W. The $3\\,\\%$ excess is the error of $\\sin\\phi\\approx\\phi$ and $\\cos\\phi\\approx1$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Give both sidebands a plus sign. The product $-\\sin a\\sin b$ is $-\\tfrac12\\cos(a-b)+\\tfrac12\\cos(a+b)$, so the lower sideband is negative.'}]}
  ]}
]},

REAL_ANGLE,

{ id:'m3-lab-angle', module:'M3', nav:'Laboratory {lab} · FM and PM', title:'Laboratory {lab} · FM and PM',
  objective:'Choose a message and a modulation, and watch the wave, its phase and its instantaneous frequency.',
  keywords:'laboratory fm pm phase instantaneous frequency deviation modulation index triangle tone interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Representation of FM and PM'},
  {t:'title', text:'Laboratory {lab} · FM and PM'},
  {t:'lede', text:'Pick a message and PM or FM. Read the phase and the instantaneous frequency, and compare their peaks with the deviations.'},
  {t:'lab', id:'G'}
]},

{ id:'m3-code-angle', module:'M3', nav:'Code · FM and PM', title:'FM and PM in code',
  objective:'Build an FM wave, measure its instantaneous frequency, and compare PM and FM indices.',
  keywords:'code matlab python program fm pm instantaneous frequency peak deviation modulation index narrowband',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 4 · FM and PM in code'},
  {t:'title', text:'FM and PM in code'},
  {t:'raw', html:()=>CODEBANK.page('m3-code-angle')}
]},

/* ---------------------------------------------------------------- 3.2 ---- */
{ id:'m3-bessel', module:'M3', nav:'A tone gives lines (1/2)', title:'A tone gives lines (1/2)',
  objective:'Write a tone-modulated wave through a periodic complex exponential and find its Fourier-series coefficients.',
  keywords:'sinusoidal message line spectrum complex exponential periodic fourier series coefficient bessel function integral substitution',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Angle modulation by a tone'},
  {t:'title', text:'A Tone Gives Lines (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['the exponential','its coefficients']}, svg:figExpSeries,
      caption:'For $\\beta=2$ and $f_m=1$ kHz: the exponential repeats every $1$ ms, so it has a Fourier series. Its coefficients are the values $J_n(2)$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Take the real part', tex:'\\begin{aligned}u(t)&=A_c\\cos\\bigl(2\\pi f_ct+\\beta\\sin(2\\pi f_mt)\\bigr)\\\\&=\\mathrm{Re}\\bigl[A_c\\,e^{j2\\pi f_ct}\\,e^{j\\beta\\sin(2\\pi f_mt)}\\bigr]\\end{aligned}'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The exponential is periodic', tex:'e^{j\\beta\\sin(2\\pi f_mt)}=\\sum_{n=-\\infty}^{\\infty}c_n\\,e^{j2\\pi nf_mt}',
        note:'It repeats every $T_m=1/f_m$. PM gives $j^nJ_n(\\beta)$ instead.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The coefficients are Bessel functions', tex:'\\begin{aligned}c_n&=f_m\\int_0^{1/f_m}e^{j\\beta\\sin(2\\pi f_mt)}\\,e^{-j2\\pi nf_mt}\\,dt\\\\&=\\frac{1}{2\\pi}\\int_0^{2\\pi}e^{j(\\beta\\sin u-nu)}\\,du=J_n(\\beta)\\end{aligned}',
        note:'Substitute $u=2\\pi f_mt$. This integral defines the <b>Bessel function</b> $J_n(\\beta)$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$f_m$ doubles and $\\beta$ stays.<div class="nsep"></div>What happens to $c_n$?',
        ask:{key:'m3-bessel', choices:['they halve','they do not change','they double'], answer:1,
          why:'After the substitution, $c_n=J_n(\\beta)$ holds no $f_m$. Only the line spacing $f_m$ changes.'}}]}
  ]}
]},

{ id:'m3-bessel-b', module:'M3', nav:'A tone gives lines (2/2)', title:'A tone gives lines (2/2)',
  objective:'Put the Fourier series back into the wave and read off its line spectrum.',
  keywords:'line spectrum sum of cosines f_c plus n f_m amplitude A_c J_n beta infinite bandwidth impulses',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Angle modulation by a tone'},
  {t:'title', text:'A Tone Gives Lines (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figLines,
      live:{controls:[{k:'b', label:'$\\beta$', min:0, max:8, step:0.1, v:2, show:v=>'$'+v.toFixed(1)+'$'}]},
      caption:'The spectrum for $A_c=1$, $f_c=100$ kHz and $f_m=5$ kHz. Each impulse has weight $J_n(\\beta)/2$. Raise $\\beta$ and watch the lines spread and the carrier (violet) shrink.'}
  ], right:[
    {t:'eq', label:'Step 4 · Substitute the series', tex:'\\begin{aligned}u(t)&=\\mathrm{Re}\\Bigl[A_c\\sum_{n}J_n(\\beta)\\,e^{j2\\pi(f_c+nf_m)t}\\Bigr]\\\\&=\\sum_{n=-\\infty}^{\\infty}A_cJ_n(\\beta)\\cos\\bigl(2\\pi(f_c+nf_m)t\\bigr)\\end{aligned}',
      note:'The frequencies add. $J_n(\\beta)$ is real, so each term is a cosine.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 5 · Transform each cosine', tex:'U(f)=\\sum_{n=-\\infty}^{\\infty}\\frac{A_cJ_n(\\beta)}{2}\\bigl[\\delta(f-f_c-nf_m)+\\delta(f+f_c+nf_m)\\bigr]',
        note:'Each cosine gives two half-height impulses.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Infinitely many lines', html:'One tone gives lines at $f_c+nf_m$ for every integer $n$, so the bandwidth is infinite. The lines die out beyond $|n|\\approx\\beta+1$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$A_c=10$ V and $\\beta=2$, with $J_3(2)=0.129$.<div class="nsep"></div>What is the amplitude of the cosine at $f_c+3f_m$?',
        ask:{key:'m3-bessel-b', choices:['$0.129$ V','$0.645$ V','$1.29$ V'], answer:2,
          why:'$A_cJ_3(2)=10\\times0.129=1.29$ V. On the two-sided spectrum this is an impulse of weight $0.645$.'}}]}
  ]}
]},

{ id:'m3-bessel-fn', module:'M3', nav:'Bessel functions (1/2)', title:'Bessel functions (1/2)',
  objective:'Derive the symmetry of the Bessel functions in their order from the integral that defines them.',
  keywords:'bessel function plot symmetry negative order minus one to the n substitution periodic integrand lower sideband sign',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 4 · Angle modulation by a tone'},
  {t:'title', text:'Bessel Functions (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figBessel,
      caption:'$J_0$ to $J_4$ against $\\beta$. $J_0$ starts at $1$ and the others at $0$. Each higher order rises later than the one before. The red points are the first two zeros of $J_0$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Symmetry in n', tex:'\\begin{aligned}J_{-n}(\\beta)&=\\frac{1}{2\\pi}\\int_0^{2\\pi}e^{j(\\beta\\sin u+nu)}\\,du\\\\&=\\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi}e^{j(\\beta\\sin v+n\\pi-nv)}\\,dv\\\\&=e^{jn\\pi}\\,\\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi}e^{j(\\beta\\sin v-nv)}\\,dv=(-1)^nJ_n(\\beta)\\end{aligned}',
      note:'Put $u=\\pi-v$, so $\\sin u=\\sin v$ and $du=-dv$. The limits run from $\\pi$ to $-\\pi$, and the two minus signs cancel. The integrand has period $2\\pi$, so the last integral is $J_n$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'err', head:'Common error', html:'Give the line at $f_c-f_m$ the sign of $J_1$. It is $J_{-1}=-J_1$: every odd line below the carrier is negated.'}]}
  ]}
]},

{ id:'m3-bessel-fn-b', module:'M3', nav:'Bessel functions (2/2)', title:'Bessel functions (2/2)',
  objective:'Derive the small-index form of the Bessel functions, and read their zeros from the plot.',
  keywords:'bessel function small beta approximation j0 approximately 1 j1 approximately beta over 2 carrier null zero 2.405 5.520',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Angle modulation by a tone'},
  {t:'title', text:'Bessel Functions (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figBessel,
      caption:'$J_0$ to $J_4$ against $\\beta$. $J_0$ starts at $1$ and the others at $0$. Each higher order rises later than the one before. The red points are the first two zeros of $J_0$.'}
  ], right:[
    {t:'eq', label:'Step 2 · Small index', tex:'\\begin{aligned}e^{j\\beta\\sin u}&\\approx1+j\\beta\\sin u,\\qquad \\beta\\ll1\\\\J_0(\\beta)&\\approx\\frac{1}{2\\pi}\\int_0^{2\\pi}(1+j\\beta\\sin u)\\,du=1\\\\J_1(\\beta)&\\approx\\frac{j\\beta}{2\\pi}\\int_0^{2\\pi}\\sin u\\,e^{-ju}\\,du=\\frac{j\\beta}{2\\pi}(-j\\pi)=\\frac{\\beta}{2}\\end{aligned}',
      note:'Keep the first two terms of the exponential series. The constant term of $J_1$ integrates $e^{-ju}$ over a period, which gives $0$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 3 · The general small-index form', tex:'J_n(\\beta)\\approx\\frac{\\beta^n}{2^n\\,n!},\\qquad \\beta\\ll1',
        note:'The term in $\\beta^n$ of the same series gives the general form. For $\\beta\\ll1$ only the carrier and the first pair of lines matter.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$\\beta=0.2$.<div class="nsep"></div>About how large is the first sideband next to the carrier?',
        ask:{key:'m3-bessel-fn', choices:['$0.01$','$0.1$','$0.2$'], answer:1,
          why:'$J_1/J_0\\approx(\\beta/2)/1=0.1$. The exact ratio is $0.0995/0.990=0.1005$.'}}]}
  ]}
]},

{ id:'m3-power', module:'M3', nav:'The power stays the same', title:'The power stays the same',
  objective:'Show that the power of a tone-modulated wave is A_c^2/2 for every index, and see it move from the carrier to the sidebands.',
  keywords:'power angle modulated wave sum of line powers parseval sum of J_n squared equals one carrier share J_0 squared constant envelope',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Angle modulation by a tone'},
  {t:'title', text:'The Power Stays the Same'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figPower,
      caption:'The share of the power in the carrier line (violet) and in all the sideband lines (cyan). The two always add to one. At the red points the carrier carries nothing.'}
  ], right:[
    {t:'eq', label:'Step 1 · Add the line powers', tex:'P_u=\\sum_{n=-\\infty}^{\\infty}\\frac{\\bigl(A_cJ_n(\\beta)\\bigr)^2}{2}=\\frac{A_c^2}{2}\\sum_{n=-\\infty}^{\\infty}J_n^2(\\beta)',
      note:'The cosines have different frequencies, so their powers add. A cosine of amplitude $A$ has power $A^2/2$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Parseval for the exponential', tex:'\\begin{aligned}\\sum_{n}|c_n|^2&=\\frac{1}{T_m}\\int_0^{T_m}\\bigl|e^{j\\beta\\sin(2\\pi f_mt)}\\bigr|^2dt=1\\\\P_u&=\\frac{A_c^2}{2}\\end{aligned}',
        note:'The magnitude of $e^{j\\theta}$ is $1$ for every $\\theta$. So $\\sum_nJ_n^2(\\beta)=1$ for every $\\beta$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Carrier and sidebands', html:'The carrier line holds $J_0^2(\\beta)$ of the power and the sidebands hold the rest. Modulation moves power, it does not add any.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$A_c=10$ V and $\\beta=2.405$, a zero of $J_0$.<div class="nsep"></div>What is the power in the carrier line?',
        ask:{key:'m3-power', choices:['$0$ W','$25$ W','$50$ W'], answer:0,
          why:'$J_0(2.405)=0$, so the carrier line is empty. All $50$ W sit in the sidebands.'}}]}
  ]}
]},

{ id:'m3-effbw', module:'M3', nav:'Effective bandwidth of a tone', title:'Effective bandwidth of a tone',
  objective:'Count the lines that hold nearly all the power and state Carson\'s rule for a tone.',
  keywords:'effective bandwidth power fraction lines carson rule tone 2 beta plus 1 f_m 98 percent number of harmonics',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Angle modulation by a tone'},
  {t:'title', text:'Effective Bandwidth of a Tone'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figCarson,
      live:{controls:[{k:'b', label:'$\\beta$', min:0.5, max:8, step:0.5, v:3, show:v=>'$'+v.toFixed(1)+'$'}]},
      caption:'The line heights $|J_n(\\beta)|$ and the band $|n|\\le\\beta+1$ (amber). The cyan lines are inside. Move $\\beta$: the share dips just below each whole number, where one more line is about to join.'}
  ], right:[
    {t:'eq', label:'Step 1 · Power inside k lines a side', tex:'\\frac{P_k}{P_u}=J_0^2(\\beta)+2\\sum_{n=1}^{k}J_n^2(\\beta)',
      note:'Divide the power of lines $-k$ to $k$ by $A_c^2/2$. The symmetry $J_{-n}^2=J_n^2$ gives the factor $2$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Carson\'s rule for a tone', tex:'B_c=2(\\beta+1)f_m',
        note:'Keep the lines with $|n|\\le\\beta+1$. For a whole-number $\\beta$ up to $9$ they hold at least $99\\,\\%$ of the power. Over all $\\beta\\le10$ the worst case is about $96\\,\\%$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Two limits', html:'For $\\beta\\ll1$, $B_c\\approx2f_m$: the narrowband case. For $\\beta\\gg1$, $B_c\\approx2\\beta f_m=2\\Delta f_{\\max}$: the frequency sweeps the band.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'FM by a tone with $\\beta=3$ and $f_m=5$ kHz.<div class="nsep"></div>What is $B_c$?',
        ask:{key:'m3-effbw', choices:['$30$ kHz','$40$ kHz','$80$ kHz'], answer:1,
          why:'$B_c=2(3+1)(5)=40$ kHz, lines $n=-4$ to $4$.'}}]}
  ]}
]},

{ id:'m3-ex-bes', module:'M3', nav:'Worked example · strong lines (1/3)', title:'Worked example: the strong lines of an FM wave (1/3)',
  objective:'Set up an FM wave from a carrier, a tone and a peak deviation, and write it as a sum of lines.',
  keywords:'worked example fm tone peak deviation modulation index bessel expansion lines carrier power threshold',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: the Strong Lines of an FM Wave (1/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExBesA,
      caption:'The signed amplitudes $50J_n(1.5)$ at $f_c+5n$ kHz. The carrier line is violet. The lines at $\\pm15$ kHz are only $\\pm3.05$ V.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'The carrier $50\\cos(2\\pi\\,10^7t)$ is frequency-modulated by $m(t)=4\\cos(2\\pi\\,5000\\,t)$ with $\\Delta f_{\\max}=7.5$ kHz.<div class="nsep"></div>Find every line with at least $5\\,\\%$ of the unmodulated carrier power, and $B_c$. What is $\\beta$?',
      ask:{key:'m3-ex-bes', choices:['$0.67$','$1.5$','$7.5$'], answer:1,
        why:'$\\beta=\\Delta f_{\\max}/f_m=7500/5000=1.5$.'}},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Method', html:'<ol class="steps"><li>Find $\\beta$ and write $u(t)$ as a sum of lines.</li><li>Tabulate $J_n(1.5)$, each amplitude and each power.</li><li>Keep the lines at or above the threshold, with their signs.</li></ol>'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 1 · The wave as lines', tex:'\\begin{aligned}\\beta&=\\frac{\\Delta f_{\\max}}{f_m}=\\frac{7500}{5000}=1.5\\\\u(t)&=50\\cos\\bigl(2\\pi\\,10^7t+1.5\\sin(2\\pi\\,5000\\,t)\\bigr)\\\\&=\\sum_{n=-\\infty}^{\\infty}50J_n(1.5)\\cos\\bigl(2\\pi(10^7+5000n)t\\bigr)\\end{aligned}',
        note:'The FM phase of $4\\cos$ is $(k_fa/f_m)\\sin$, so a sine with peak $\\beta$. Step 4 of the line spectrum then gives the sum.'}]}
  ]}
]},

{ id:'m3-ex-bes-b', module:'M3', nav:'Worked example · strong lines (2/3)', title:'Worked example: the strong lines of an FM wave (2/3)',
  objective:'Tabulate the line powers of the example and compare each with five per cent of the carrier power.',
  keywords:'worked example bessel table J_n 1.5 line amplitude line power threshold 62.5 W comparison',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: the Strong Lines of an FM Wave (2/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExBesB,
      caption:'The power of each line, $(50J_n)^2/2$. The amber line is $5\\,\\%$ of the carrier power, $62.5$ W. Cyan lines reach it and grey ones do not.'}
  ], right:[
    {t:'eq', label:'Step 2 · Tabulate the lines', tex:'\\begin{array}{c|cccc}n&0&\\pm1&\\pm2&\\pm3\\\\\\hline J_n(1.5)&0.5118&\\pm0.5579&0.2321&\\pm0.0610\\\\50J_n&25.59&\\pm27.90&11.60&\\pm3.05\\\\P_n\\ (\\text{W})&327.5&389.1&67.3&4.65\\end{array}',
      note:'Read $J_n(1.5)$ from a Bessel table or its series, e.g. $J_0(1.5)=1-0.5625+0.07910-0.00494+0.00017=0.5118$. For $n<0$ use $J_{-n}=(-1)^nJ_n$. Each power is $(50J_n)^2/2$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 3 · The threshold', tex:'\\begin{aligned}P_c&=\\frac{50^2}{2}=1250\\ \\text{W}\\\\0.05\\,P_c&=62.5\\ \\text{W}\\end{aligned}',
        note:'Lines $0$, $\\pm1$ and $\\pm2$ reach it: $67.3\\ \\text{W}\\ge62.5$ W only just. Lines $\\pm3$ at $4.65$ W do not.'}]}
  ]}
]},

{ id:'m3-ex-bes-c', module:'M3', nav:'Worked example · strong lines (3/3)', title:'Worked example: the strong lines of an FM wave (3/3)',
  objective:'Write the strong lines of the example with their signs, check their power, and compare them with Carson\'s band.',
  keywords:'worked example solution signed lines power check 99 percent carson bandwidth 25 kHz sign of lower sideband',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: the Strong Lines of an FM Wave (3/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExBesC,
      caption:'The five strong lines and Carson\'s band, $\\pm12.5$ kHz about $f_c$. Every strong line is inside it.'}
  ], right:[
    {t:'note', kind:'ok', head:'Solution', html:'$11.60\\cos(2\\pi(f_c-10^4)t)-27.90\\cos(2\\pi(f_c-5000)t)+25.59\\cos(2\\pi f_ct)$ $+27.90\\cos(2\\pi(f_c+5000)t)+11.60\\cos(2\\pi(f_c+10^4)t)$, with $f_c=10^7$ Hz.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Carson\'s band', tex:'B_c=2(\\beta+1)f_m=2(2.5)(5000)=25\\ \\text{kHz}',
        note:'The band reaches $\\pm12.5$ kHz, so it holds $n=-2$ to $2$: the same five lines.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Check', html:'Power of the five lines: $327.5+2(389.1)+2(67.3)=1240.3$ W. That is $99.2\\,\\%$ of $P_u=1250$ W, as Step 1 of the effective bandwidth slide predicts for $k=2$.'}]}
  ]}
]},

{ id:'m3-fmpm-bw', module:'M3', nav:'Tone frequency in FM and PM', title:'Tone frequency in FM and PM',
  objective:'Compare how the bandwidth of FM and of PM grows with the amplitude and the frequency of the tone.',
  keywords:'bandwidth fm pm tone amplitude frequency carson 2 k_p a plus 1 f_m 2 k_f a plus f_m number of harmonics doubling f_m',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Angle modulation by a tone'},
  {t:'title', text:'Tone Frequency in FM and PM'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$\\beta=4$, $f_m=1$ kHz','FM, $f_m=2$ kHz','PM, $f_m=2$ kHz']}, svg:figFmPm,
      caption:'Start from $\\beta=4$ at $f_m=1$ kHz, then double $f_m$. FM halves $\\beta$ and spaces the lines wider. PM keeps $\\beta$, so the whole spectrum stretches.'}
  ], right:[
    {t:'eq', label:'Step 1 · Put each index into Carson\'s rule', tex:'B_c=\\begin{cases}2(k_pa+1)f_m,&\\text{PM}\\\\[2pt]2\\Bigl(\\dfrac{k_fa}{f_m}+1\\Bigr)f_m=2(k_fa+f_m),&\\text{FM}\\end{cases}',
      note:'Use $\\beta_p=k_pa$ and $\\beta_f=k_fa/f_m$ from Section 4.1.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Doubling $f_m$', html:'In PM the bandwidth doubles: $\\beta$ and the number of lines stay, the spacing doubles. In FM it grows only by $2f_m$: fewer lines, wider apart.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Raising $a$', html:'A louder tone raises $\\beta$ in both, and with it the number of lines inside the band, about $2\\lfloor\\beta\\rfloor+3$ with the carrier.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'FM with $k_fa=50$ kHz. The tone goes from $10$ to $20$ kHz.<div class="nsep"></div>What is $B_c$ at $20$ kHz?',
        ask:{key:'m3-fmpm-bw', choices:['$120$ kHz','$140$ kHz','$240$ kHz'], answer:1,
          why:'$2(k_fa+f_m)=2(50+20)=140$ kHz, up from $120$ kHz. PM would have doubled.'}}]}
  ]}
]},

REAL_BESSEL,

{ id:'m3-lab-bessel', module:'M3', nav:'Laboratory {lab} · Bessel lines', title:'Laboratory {lab} · Bessel lines',
  objective:'Set the index and the tone frequency, and read the lines, the power inside a band and Carson\'s band.',
  keywords:'laboratory bessel line spectrum modulation index tone frequency carson band power fraction carrier null interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Angle modulation by a tone'},
  {t:'title', text:'Laboratory {lab} · Bessel lines'},
  {t:'lede', text:'Set $\\beta$ and $f_m$. Count the lines that hold the power, and compare your count with Carson\'s rule.'},
  {t:'lab', id:'J'}
]},

{ id:'m3-code-bessel', module:'M3', nav:'Code · Bessel lines', title:'Bessel lines in code',
  objective:'Measure the lines of a tone-modulated wave, check them against the Bessel functions, and find the power inside a band.',
  keywords:'code matlab python program bessel line spectrum fft power fraction carson strong lines threshold',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 4 · Bessel lines in code'},
  {t:'title', text:'Bessel lines in code'},
  {t:'raw', html:()=>CODEBANK.page('m3-code-bessel')}
]},

/* ---------------------------------------------------------------- 3.3 ---- */
{ id:'m3-carson', module:'M3', nav:'Carson\'s rule for any message', title:'Carson\'s rule for any message',
  objective:'Extend Carson\'s rule from a tone to any message and write it in terms of the peak deviation.',
  keywords:'carson rule arbitrary message bandwidth W modulation index general peak frequency deviation 2 delta f plus W',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Angle modulation by an arbitrary message'},
  {t:'title', text:'Carson\'s Rule for Any Message'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figTwoTone,
      caption:'FM by two tones, $\\phi(t)=4\\sin(2\\pi\\,1000\\,t)+\\sin(2\\pi\\,3000\\,t)$. Here $\\Delta f_{\\max}=7$ kHz and $W=3$ kHz. The lines inside Carson\'s band are cyan.'}
  ], right:[
    {t:'eq', label:'Step 1 · Replace the tone by the message band', tex:'B_c=2(\\beta+1)W,\\qquad\\beta=\\begin{cases}k_p\\max|m(t)|,&\\text{PM}\\\\[2pt]\\dfrac{k_f\\max|m(t)|}{W},&\\text{FM}\\end{cases}',
      note:'A general message has no single line to count. The rule keeps the tone result, with $f_m$ replaced by the message bandwidth $W$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · FM in terms of the deviation', tex:'\\begin{aligned}B_c&=2\\Bigl(\\frac{\\Delta f_{\\max}}{W}+1\\Bigr)W\\\\&=2\\bigl(\\Delta f_{\\max}+W\\bigr)\\end{aligned}',
        note:'Substitute $\\beta=\\Delta f_{\\max}/W$ and multiply out.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'A rule, not a theorem', html:'$f_i$ swings over $\\pm\\Delta f_{\\max}$, and the message adds about $W$ on each side. No exact result stands behind it, but it works well for real messages.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'FM with $\\Delta f_{\\max}=40$ kHz and a message of bandwidth $W=10$ kHz.<div class="nsep"></div>What is $B_c$?',
        ask:{key:'m3-carson', choices:['$80$ kHz','$100$ kHz','$120$ kHz'], answer:1,
          why:'$B_c=2(40+10)=100$ kHz.'}}]}
  ]}
]},

{ id:'m3-wideband', module:'M3', nav:'Narrowband and wideband', title:'Narrowband and wideband',
  objective:'Read the two limits of Carson\'s rule and compare the bandwidth of FM with that of AM.',
  keywords:'narrowband wideband limit carson 2W 2 delta f comparison am bandwidth broadcast fm 180 kHz six times',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Angle modulation by an arbitrary message'},
  {t:'title', text:'Narrowband and Wideband'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figWide,
      caption:'Carson\'s band in units of $W$, $2(\\beta+1)$, against $\\beta$. The dashed line $2\\beta$ is its wideband limit. AM needs $2W$ at every $\\beta$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Small index', tex:'\\beta\\ll1:\\qquad B_c=2(\\beta+1)W\\approx2W',
      note:'Narrowband FM needs the band of AM. Section 4.1 found the same from the small-angle form.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Large index', tex:'\\beta\\gg1:\\qquad B_c\\approx2\\beta W=2\\Delta f_{\\max}',
        note:'The band is the swing of the frequency. The message bandwidth hardly matters.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'FM bandwidth against AM', html:'Wideband FM uses $\\beta$ of about $5$, so it needs about $12W$, six times the band of AM. Module 6 shows what this buys: less noise at the output.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'FM broadcasting: $\\Delta f_{\\max}=75$ kHz and $W=15$ kHz.<div class="nsep"></div>How many times wider than AM is the Carson band?',
        ask:{key:'m3-wideband', choices:['$3$','$6$','$12$'], answer:1,
          why:'$B_c=2(75+15)=180$ kHz against $2W=30$ kHz: six times.'}}]}
  ]}
]},

{ id:'m3-ex-dc', module:'M3', nav:'Worked example · a message with a mean (1/2)', title:'Worked example: a message with a mean (1/2)',
  objective:'Write the FM wave of a squared cosine message, with its deviation constant, power and phase.',
  keywords:'worked example fm cos squared message mean value dc bandwidth peak magnitude deviation constant power phase integral',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: a Message with a Mean (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExDcA,
      caption:'$m(t)=6\\cos^2(2000\\pi t)$ never goes negative. It swings between $0$ and $6$ V about a mean of $3$ V, once every $0.5$ ms.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$m(t)=6\\cos^2(2000\\pi t)$ V frequency-modulates $c(t)=100\\cos(2\\pi f_ct)$ with $\\beta=3$.<div class="nsep"></div>Find $u(t)$, $\\Delta f_{\\max}$, the power and $B_c$. First, what is $W$?',
      ask:{key:'m3-ex-dc', choices:['$1$ kHz','$2$ kHz','$4$ kHz'], answer:1,
        why:'$6\\cos^2x=3+3\\cos2x$, so the only tone is $\\cos(4000\\pi t)$, at $2$ kHz.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Rewrite the message', tex:'\\begin{aligned}m(t)&=3+3\\cos(4000\\pi t)\\\\W&=2\\ \\text{kHz},\\qquad\\max|m(t)|=6\\ \\text{V}\\end{aligned}',
        note:'Use $\\cos^2x=\\tfrac12(1+\\cos2x)$. The largest value is $3+3$, at the tone\'s peaks.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Deviation constant and deviation', tex:'\\begin{aligned}k_f&=\\frac{\\beta W}{\\max|m(t)|}=\\frac{3\\times2000}{6}=1000\\ \\text{Hz/V}\\\\\\Delta f_{\\max}&=k_f\\max|m(t)|=6\\ \\text{kHz}\\end{aligned}'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Integrate for the phase', tex:'\\begin{aligned}\\phi(t)&=2\\pi(1000)\\int^{t}\\bigl[3+3\\cos(4000\\pi\\tau)\\bigr]d\\tau\\\\&=2\\pi(3000)\\,t+1.5\\sin(4000\\pi t)\\end{aligned}',
        note:'The constant $3$ integrates to $3t$. The tone gives $2\\pi(3000)/(4000\\pi)=1.5$.'}]}
  ]}
]},

{ id:'m3-ex-dc-b', module:'M3', nav:'Worked example · a message with a mean (2/2)', title:'Worked example: a message with a mean (2/2)',
  objective:'Finish the example: the wave, its power, and its Carson band, and see what the mean of the message does to the spectrum.',
  keywords:'worked example fm wave power 5000 W carson 16 kHz mean shifts carrier tone fm at shifted centre 10 kHz occupied band',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: a Message with a Mean (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExDcB,
      caption:'The lines $100|J_n(1.5)|$ sit at $f_c+3+2n$ kHz: a tone FM about $f_c+3$ kHz. The rule\'s band $f_c\\pm8$ kHz (amber) holds $99.6\\,\\%$ of the power.'}
  ], right:[
    {t:'note', kind:'ok', head:'Solution', html:'$u(t)=100\\cos\\bigl(2\\pi(f_c+3000)t+1.5\\sin(4000\\pi t)\\bigr)$, $\\Delta f_{\\max}=6$ kHz, $P_u=100^2/2=5000$ W, and $B_c=2(\\beta+1)W=2(4)(2)=16$ kHz.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Mean, power and bandwidth', tex:'\\begin{aligned}f_i(t)&=f_c+3000+3000\\cos(4000\\pi t)\\ \\text{Hz}\\\\P_u&=\\frac{100^2}{2}=5000\\ \\text{W}\\\\B_c&=2(\\beta+1)W=2(3+1)(2)=16\\ \\text{kHz}\\end{aligned}',
        note:'The mean of $3$ V moves the centre to $f_c+3$ kHz. About that centre the wave is a tone FM with $\\beta=3000/2000=1.5$. Its own Carson band, $2(1.5+1)(2)=10$ kHz, lies inside the rule\'s $16$ kHz.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Take $\\Delta f_{\\max}=k_f(3)=3$ kHz from the tone alone. The peak deviation uses the peak of the whole message, $6$ V, so $\\Delta f_{\\max}=6$ kHz.'}]}
  ]}
]},

{ id:'m3-ex-sq', module:'M3', nav:'Worked example · a square-wave message (1/3)', title:'Worked example: a square-wave message (1/3)',
  objective:'Sketch the phase of an FM wave driven by a square wave and estimate its Carson band.',
  keywords:'worked example fm square wave message triangle phase periodic slope two frequencies carson third harmonic bandwidth estimate',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: a Square-Wave Message (1/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figSquareA,
      caption:'The square wave of period $1$ ms and its phase. On each half period the phase is a straight line of slope $\\pm2\\pi(4000)$ rad/s, so it is a triangle between $-2\\pi$ and $2\\pi$.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A square wave $m(t)=\\pm1$ of period $1$ ms gives $u(t)=10\\cos(2\\pi f_ct+\\phi(t))$, $\\phi(t)=2\\pi(4000)\\int^t m(\\tau)\\,d\\tau$, with zero mean.<div class="nsep"></div>Sketch $\\phi$, estimate $B_c$, and find which lines carry power. What is $\\Delta f_{\\max}$?',
      ask:{key:'m3-ex-sq', choices:['$1$ kHz','$4$ kHz','$8$ kHz'], answer:1,
        why:'$\\Delta f_{\\max}=k_f\\max|m(t)|=4000\\times1=4$ kHz.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The phase on each half period', tex:'\\begin{aligned}\\phi\'(t)&=2\\pi(4000)\\,m(t)=\\pm8000\\pi\\ \\text{rad/s}\\\\\\Delta\\phi&=8000\\pi\\times0.5\\times10^{-3}=4\\pi\\ \\text{rad}\\end{aligned}',
        note:'A constant message gives a straight phase. Over half a period it rises by $4\\pi$, so with zero mean it runs from $-2\\pi$ to $2\\pi$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Carson\'s band', tex:'B_c\\approx2(\\Delta f_{\\max}+W)=2(4+3)=14\\ \\text{kHz}',
        note:'A square wave has no finite $W$. Its harmonics fall as $1/n$, so take $W$ at the third harmonic, $3$ kHz.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Take $W$ as the fundamental, $1$ kHz. The edges of a square wave need its harmonics, and $W=1$ kHz would give only $10$ kHz.'}]}
  ]}
]},

{ id:'m3-ex-sq-b', module:'M3', nav:'Worked example · a square-wave message (2/3)', title:'Worked example: a square-wave message (2/3)',
  objective:'Write the complex envelope of the square-wave FM wave on each half period and evaluate its Fourier coefficients.',
  keywords:'worked example periodic phase complex envelope fourier coefficient two half periods integral even lines zero c4 one half',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: a Square-Wave Message (2/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figSquareEnv,
      caption:'The complex envelope $e^{j\\phi(t)}$ over one period. Its real part (cyan) is the same on both halves. Its imaginary part (violet) changes sign: the phasor turns forward at $4$ kHz, then backward.'}
  ], right:[
    {t:'eq', label:'Step 3 · Lines every 1 kHz', tex:'e^{j\\phi(t)}=\\sum_{n}c_n\\,e^{j2\\pi n(1000)t},\\qquad c_n=\\frac{1}{T}\\int_0^{T}e^{j\\phi(t)}e^{-j2\\pi nt/T}\\,dt',
      note:'$\\phi(t)$ repeats every $T=1$ ms, so the complex envelope has lines at $f_c+n$ kHz.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The envelope on each half', tex:'e^{j\\phi(t)}=\\begin{cases}e^{j2\\pi(4000)t},&0\\le t<T/2\\\\[2pt]e^{-j2\\pi(4000)t},&T/2\\le t<T\\end{cases}',
        note:'On the first half $\\phi=-2\\pi+8000\\pi t$, and $e^{-j2\\pi}=1$. On the second half $\\phi=2\\pi-8000\\pi(t-T/2)=6\\pi-8000\\pi t$, and $e^{j6\\pi}=1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 5 · The two integrals', tex:'\\begin{aligned}c_n&=\\frac1T\\int_0^{T/2}e^{j2\\pi(4-n)t/T}\\,dt+\\frac1T\\int_{T/2}^{T}e^{-j2\\pi(4+n)t/T}\\,dt\\\\&=\\Bigl[\\frac{e^{j2\\pi(4-n)t/T}}{j2\\pi(4-n)}\\Bigr]_0^{T/2}+\\Bigl[\\frac{e^{-j2\\pi(4+n)t/T}}{-j2\\pi(4+n)}\\Bigr]_{T/2}^{T}\\\\&=\\frac{(-1)^n-1}{j2\\pi(4-n)}+\\frac{(-1)^n-1}{j2\\pi(4+n)},\\qquad n\\ne\\pm4\\end{aligned}',
        note:'The $\\tfrac1T$ cancels the $T$ of the chain rule. At the limits, $e^{\\pm j\\pi(4\\mp n)}=(-1)^n$. For even $n$ both terms vanish. At $n=4$ the first integrand is $1$, so $c_4=\\tfrac12$. At $n=-4$ the second one is, so $c_{-4}=\\tfrac12$.'}]}
  ]}
]},

{ id:'m3-ex-sq-c', module:'M3', nav:'Worked example · a square-wave message (3/3)', title:'Worked example: a square-wave message (3/3)',
  objective:'Find the power of the odd lines of the square-wave FM wave and the share inside Carson\'s band.',
  keywords:'worked example odd lines power 8 over 16 minus n squared carson band 14 kHz 99.4 percent parseval check narrow filter',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: a Square-Wave Message (3/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figSquareB,
      caption:'The power of each line, $|c_n|^2$, at $f_c+n$ kHz. Even lines are empty except $\\pm4$, the two frequencies the wave actually takes.'}
  ], right:[
    {t:'eq', label:'Step 6 · Odd lines', tex:'\\begin{aligned}c_n&=\\frac{-2}{j2\\pi}\\Bigl[\\frac{1}{4-n}+\\frac{1}{4+n}\\Bigr]=\\frac{j}{\\pi}\\cdot\\frac{8}{16-n^2}\\\\|c_n|^2&=\\frac{64}{\\pi^2(16-n^2)^2}\\end{aligned}',
      note:'For odd $n$, $(-1)^n-1=-2$. Put the two fractions over $16-n^2$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 7 · Power inside the band', tex:'\\begin{aligned}\\sum_{|n|\\le7}|c_n|^2&=2\\Bigl(\\frac14\\Bigr)+\\frac{128}{\\pi^2}\\Bigl[\\frac{1}{15^2}+\\frac{1}{7^2}+\\frac{1}{9^2}+\\frac{1}{33^2}\\Bigr]\\\\&=0.5+2(0.2472)=0.9944\\end{aligned}',
        note:'The $14$ kHz band holds $|n|\\le7$. The odd lines $n=\\pm1,\\pm3,\\pm5,\\pm7$ carry $0.0288$, $0.1323$, $0.0801$ and $0.0060$ each.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'Lines at $f_c\\pm4$ kHz hold $25\\,\\%$ each, and the odd lines hold the rest. A narrow filter at $f_c+2$ kHz passes nothing. The $14$ kHz band holds $99.4\\,\\%$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Check', html:'By Parseval, $\\sum_n|c_n|^2$ is the mean of $|e^{j\\phi}|^2=1$. The lines $c_{\\pm4}$ give $0.5$, so all odd lines hold $0.5$, and the eight inside the band hold $0.4944$ of it.'}]}
  ]}
]},

REAL_CARSON,

{ id:'m3-lab-carson', module:'M3', nav:'Laboratory {lab} · Carson\'s rule', title:'Laboratory {lab} · Carson\'s rule',
  objective:'Choose a message and a deviation, and compare the measured spectrum of the FM wave with Carson\'s band.',
  keywords:'laboratory carson rule fft spectrum fm two tones square wave triangle deviation power inside band interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Angle modulation by an arbitrary message'},
  {t:'title', text:'Laboratory {lab} · Carson\'s rule'},
  {t:'lede', text:'Pick a message and a peak deviation. The spectrum is measured with the FFT. Read how much of it Carson\'s band holds.'},
  {t:'lab', id:'K'}
]},

{ id:'m3-code-carson', module:'M3', nav:'Code · Carson\'s rule', title:'Carson\'s rule in code',
  objective:'Measure the spectrum of FM waves driven by general messages, and the share of their power inside Carson\'s band.',
  keywords:'code matlab python program carson rule fft two tones mean square wave lines power share',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 4 · Carson\'s rule in code'},
  {t:'title', text:'Carson\'s rule in code'},
  {t:'raw', html:()=>CODEBANK.page('m3-code-carson')}
]},

/* ---------------------------------------------------------------- 3.4 */
{ id:'m3-vco', module:'M3', nav:'Direct FM: the varactor VCO', title:'Direct FM: the varactor VCO',
  objective:'Derive the instantaneous frequency of a varactor-tuned oscillator and find its deviation constant.',
  keywords:'direct fm voltage controlled oscillator vco varactor diode capacitance tuned circuit instantaneous frequency approximation deviation constant negative',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Modulators and demodulators'},
  {t:'title', text:'Direct FM: the Varactor VCO'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figVco,
      caption:'A VCO with $f_c=10$ MHz, $C_0=100$ pF and $k_0=0.5$ pF/V. Inside $|m|\\le2$ V (shaded) the exact curve and the straight line agree to within $0.4$ kHz.'}
  ], right:[
    {t:'eq', label:'Step 1 · Frequency of the tuned circuit', tex:'\\begin{aligned}f_i(t)&=\\frac{1}{2\\pi\\sqrt{L_0\\bigl(C_0+k_0m(t)\\bigr)}}=\\frac{1}{2\\pi\\sqrt{L_0C_0}\\sqrt{1+\\epsilon(t)}}\\\\&=\\frac{f_c}{\\sqrt{1+\\epsilon(t)}},\\qquad\\epsilon(t)=\\frac{k_0}{C_0}m(t)\\end{aligned}',
      note:'The varactor gives $C(t)=C_0+k_0m(t)$. Factor $C_0$ out of the root and use $f_c=1/(2\\pi\\sqrt{L_0C_0})$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · A small change', tex:'\\begin{aligned}\\frac{1}{\\sqrt{1+\\epsilon}}&\\approx1-\\frac{\\epsilon}{2},\\qquad|\\epsilon|\\ll1\\\\f_i(t)&\\approx f_c-\\frac{f_ck_0}{2C_0}\\,m(t)\\end{aligned}',
        note:'This is FM with $k_f=-f_ck_0/(2C_0)$, negative: more capacitance lowers the frequency. Far from $m=0$ the line fails. At $40$ V it gives $-1000$ kHz, not $-871$ kHz.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The VCO of the figure is driven by $|m(t)|\\le2$ V.<div class="nsep"></div>What is $\\Delta f_{\\max}$?',
        ask:{key:'m3-vco', choices:['$25$ kHz','$50$ kHz','$100$ kHz'], answer:1,
          why:'$\\Delta f_{\\max}=f_ck_0\\max|m|/(2C_0)=10^7(0.5)(2)/200=50$ kHz.'}}]},
  ]}
]},

{ id:'m3-indirect', module:'M3', nav:'Indirect FM', title:'Indirect FM: narrowband, then multiply',
  objective:'Follow the carrier and the phase through the narrowband stage, the frequency multiplier and the mixer of the indirect method.',
  keywords:'indirect fm armstrong narrowband angle modulator frequency multiplier nonlinearity harmonic bandpass mixer local oscillator deviation multiplied',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Modulators and demodulators'},
  {t:'title', text:'Indirect FM: Narrowband, then Multiply'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figIndirect,
      caption:'A narrowband stage makes a small phase. The multiplier scales it by $n$, and the mixer moves the band to the wanted carrier.'}
  ], right:[
    {t:'eq', label:'Step 1 · Narrowband stage', tex:'u_n(t)=A_c\\cos\\bigl(2\\pi f_ct+\\phi(t)\\bigr),\\qquad|\\phi(t)|\\ll1',
      note:'Section 4.1 built this from an AM-like modulator: a carrier minus a small quadrature term.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Frequency multiplier', tex:'y(t)=A_c\\cos\\bigl(2\\pi nf_ct+n\\phi(t)\\bigr)',
        note:'A nonlinearity makes harmonics of the whole angle, and a bandpass filter at $nf_c$ keeps the $n$th. The phase is multiplied by $n$, so $\\Delta f$ and $\\beta$ are too.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Mixer', tex:'u(t)=A_c\\cos\\bigl(2\\pi(nf_c-f_{LO})t+n\\phi(t)\\bigr)',
        note:'Multiply by $2\\cos(2\\pi f_{LO}t)$ and keep the difference term. The carrier moves, but the phase $n\\phi(t)$ does not change.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The narrowband stage has $\\Delta f=20$ Hz. The output needs $\\Delta f=80$ kHz.<div class="nsep"></div>What is $n$?',
        ask:{key:'m3-indirect', choices:['$400$','$4000$','$40\\,000$'], answer:1,
          why:'$n=80\\,000/20=4000$. The mixer cannot help, because it does not change $\\Delta f$.'}}]}
  ]}
]},

{ id:'m3-ex-arm', module:'M3', nav:'Worked example · an Armstrong transmitter (1/2)', title:'Worked example: an Armstrong transmitter (1/2)',
  objective:'Choose the multiplication factor and the local oscillator of an indirect FM transmitter.',
  keywords:'worked example armstrong indirect fm design multiplication factor 3000 carrier 300 MHz local oscillator 204 MHz 96 MHz deviation 75 kHz',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: an Armstrong Transmitter (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figArmA,
      caption:'The chain with its numbers. The multiplier sets the deviation, and the mixer sets the carrier.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A narrowband FM stage at $f_{c1}=100$ kHz has $\\Delta f_1=25$ Hz. The transmitter must reach $f_c=96$ MHz with $\\Delta f=75$ kHz, for audio from $50$ Hz to $15$ kHz. A down-converting mixer follows the multiplier.<div class="nsep"></div>Find $n$, the carrier after the multiplier and $f_{LO}$. First, what is $n$?',
      ask:{key:'m3-ex-arm', choices:['$750$','$960$','$3000$'], answer:2,
        why:'$n=\\Delta f/\\Delta f_1=75\\,000/25=3000$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Multiplication factor', tex:'n=\\frac{\\Delta f}{\\Delta f_1}=\\frac{75\\,000}{25}=3000',
        note:'Only the multiplier changes the deviation, so it must supply the whole factor.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Carrier after the multiplier', tex:'nf_{c1}=3000\\times100\\;\\text{kHz}=300\\;\\text{MHz}',
        note:'The carrier is multiplied too, and it lands far from $96$ MHz.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Local oscillator', tex:'\\begin{aligned}nf_{c1}-f_{LO}&=96\\;\\text{MHz}\\\\f_{LO}&=300-96=204\\;\\text{MHz}\\end{aligned}',
        note:'The mixer keeps the difference term. Its bandpass filter removes the sum, at $504$ MHz.'}]}
  ]}
]},

{ id:'m3-ex-arm-b', module:'M3', nav:'Worked example · an Armstrong transmitter (2/2)', title:'Worked example: an Armstrong transmitter (2/2)',
  objective:'Check the index of every audio tone before and after the multiplier, and state the design.',
  keywords:'worked example armstrong narrowband index lowest tone 50 Hz 0.5 output index 1500 5 carson 180 kHz mixer keeps deviation',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: an Armstrong Transmitter (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figArmB,
      caption:'The index of each audio tone, on logarithmic axes. The narrowband stage is worst at $50$ Hz, where $\\beta_1=0.5$. The output index runs from $1500$ down to $5$.'}
  ], right:[
    {t:'eq', label:'Step 4 · Index at the narrowband stage', tex:'\\beta_1=\\frac{\\Delta f_1}{f_m}=\\frac{25}{50}=0.5\\quad\\text{at }f_m=50\\;\\text{Hz}',
      note:'The lowest tone has the largest index. The stage is narrowband only while $\\beta_1$ stays small, and $0.5$ rad is its worst case.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 5 · Index at the output', tex:'\\begin{aligned}\\beta&=n\\beta_1=3000\\times0.5=1500\\quad\\text{at }50\\;\\text{Hz}\\\\\\beta&=\\frac{75}{15}=5\\quad\\text{at }15\\;\\text{kHz}\\end{aligned}'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$n=3000$, the multiplier output is at $300$ MHz, and $f_{LO}=204$ MHz. The output has $\\Delta f=75$ kHz and $B_c=2(75+15)=180$ kHz.<div class="nsep"></div>Check: $3000\\times25$ Hz $=75$ kHz, and $300-204=96$ MHz.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Divide $\\Delta f$ by the mixer as well. A mixer shifts the band and keeps $n\\phi(t)$, so the deviation stays $75$ kHz.'}]}
  ]}
]},

{ id:'m3-ex-dbl', module:'M3', nav:'Worked example · a square-law doubler (1/2)', title:'Worked example: a square-law doubler (1/2)',
  objective:'Square an angle-modulated wave and find the carrier, the index and the line spectrum of the result.',
  keywords:'worked example square law nonlinearity frequency doubler cos squared angle doubled index 3 carrier 3 MHz bessel lines 5 kHz',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: a Square-Law Doubler (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$s(t)$','$y(t)$']}, svg:figDblA,
      caption:'The lines of $s(t)$, $4|J_n(1.5)|$ every $5$ kHz about $1.5$ MHz. Then those of $y(t)$, $16|J_n(3)|$ about $3$ MHz.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'The wave $s(t)=4\\cos\\bigl(2\\pi(1.5\\times10^6)t+1.5\\sin(2\\pi\\,5000\\,t)\\bigr)$ enters $y(t)=2s^2(t)$. An ideal bandpass filter at $3.01$ MHz, $6$ kHz wide, gives $z(t)$.<div class="nsep"></div>Find $y(t)$, $z(t)$ and their bandwidths. What is the index of $y(t)$?',
      ask:{key:'m3-ex-dbl', choices:['$1.5$','$3$','$6$'], answer:1,
        why:'Squaring doubles the whole angle, so the index doubles: $2\\times1.5=3$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Square the wave', tex:'\\begin{aligned}y(t)&=2\\cdot16\\cos^2\\theta(t)\\\\&=16+16\\cos2\\theta(t)\\end{aligned}',
        note:'Here $\\theta(t)$ is the whole angle of $s(t)$. Use $\\cos^2\\theta=\\tfrac12(1+\\cos2\\theta)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Double the angle', tex:'y(t)=16+16\\cos\\bigl(2\\pi(3\\times10^6)t+3\\sin(2\\pi\\,5000\\,t)\\bigr)',
        note:'A DC term of $16$ V, plus FM at $f_c=3$ MHz with $\\beta=3$ and $f_m=5$ kHz.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · Line spectrum', tex:'y(t)=16+16\\sum_{n}J_n(3)\\cos\\bigl(2\\pi(3\\times10^6+5000n)t\\bigr)',
        note:'Lines every $5$ kHz about $3$ MHz, of height $16|J_n(3)|$, with $J_n(3)$ from a Bessel table: $4.16$, $5.42$, $7.78$, $4.95$ and $2.11$ for $n=0$ to $4$.'}]}
  ]}
]},

{ id:'m3-ex-dbl-b', module:'M3', nav:'Worked example · a square-law doubler (2/2)', title:'Worked example: a square-law doubler (2/2)',
  objective:'Find what a narrow bandpass filter keeps from the doubled wave, and the bandwidths of both signals.',
  keywords:'worked example bandpass filter one line n 2 3.01 MHz J2(3) 7.78 V power 30.2 W bandwidth unbounded single sinusoid',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: a Square-Law Doubler (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figDblB,
      caption:'The filter passes $3.007$ to $3.013$ MHz. Only the line $n=2$, at $3.010$ MHz, falls inside.'}
  ], right:[
    {t:'eq', label:'Step 4 · Bandwidth and what the filter keeps', tex:'\\begin{aligned}B_c&=2(3+1)(5\\;\\text{kHz})=40\\;\\text{kHz}\\\\3.01\\;\\text{MHz}&=3\\;\\text{MHz}+2(5\\;\\text{kHz})\\\\z(t)&=16J_2(3)\\cos\\bigl(2\\pi(3.01\\times10^6)t\\bigr)\\\\&=7.78\\cos\\bigl(2\\pi(3.01\\times10^6)t\\bigr)\\end{aligned}',
      note:'The neighbours at $3.005$ and $3.015$ MHz lie outside the $\\pm3$ kHz window.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$z(t)=7.78\\cos\\bigl(2\\pi(3.01\\times10^6)t\\bigr)$. The FM part of $y(t)$ has lines without end, so its exact bandwidth is unbounded. Carson gives $2(3+1)(5)=40$ kHz. $z(t)$ is one sinusoid, so its bandwidth is zero.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Check', html:'The FM part of $y$ has power $16^2/2=128$ W. The filter keeps $128\\,J_2^2(3)=128(0.2363)=30.2$ W. The line has amplitude $16J_2(3)=7.777$, and $7.777^2/2=30.2$ W.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Expect $z(t)$ to carry the message. The filter reaches only $3$ kHz each side of its centre, less than the $5$ kHz line spacing. It keeps one line, and the message is lost.'}]}
  ]}
]},

{ id:'m3-disc', module:'M3', nav:'FM to AM: the discriminator', title:'FM to AM: the discriminator',
  objective:'Show that a filter with a straight-line gain turns FM into AM, and that a differentiator is such a filter.',
  keywords:'fm demodulator discriminator fm to am conversion straight line frequency response slope envelope detector differentiator 2 pi f envelope instantaneous frequency',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Modulators and demodulators'},
  {t:'title', text:'FM to AM: the Discriminator'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figDisc,
      caption:'Top: a straight-line $|H(f)|$ across the swing of $f_i$. Bottom: the output of a differentiator over $4$ ms. Its envelope (green) is $f_i(t)/f_c$, a constant plus the message.'}
  ], right:[
    {t:'eq', label:'Step 1 · A straight-line filter', tex:'|H(f)|=V_0+k(f-f_c),\\qquad|f-f_c|<\\frac{B_c}{2}',
      note:'A slowly changing $f_i$ meets the gain $|H(f_i(t))|$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Output amplitude', tex:'\\begin{aligned}|H(f_i(t))|&=V_0+k\\bigl(f_i(t)-f_c\\bigr)\\\\&=V_0+kk_fm(t)\\end{aligned}',
        note:'The output is AM. An envelope detector and a DC block give $m(t)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The differentiator', tex:'\\begin{aligned}\\frac{du}{dt}&=-A_c\\,\\theta\'(t)\\sin\\theta(t)\\\\&=-2\\pi A_c\\bigl(f_c+k_fm(t)\\bigr)\\sin\\theta(t)\\end{aligned}',
        note:'Here $|H(f)|=2\\pi f$, a straight line, and the envelope follows $m(t)$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A differentiator demodulates FM with $f_c=100$ kHz and $\\Delta f_{\\max}=25$ kHz.<div class="nsep"></div>What is the ratio of the largest envelope to the smallest?',
        ask:{key:'m3-disc', choices:['$1.25$','$5/3$','$2$'], answer:1,
          why:'The envelope is proportional to $f_i$: $(100+25)/(100-25)=125/75=5/3$.'}}]}
  ]}
]},

{ id:'m3-balanced', module:'M3', nav:'The balanced discriminator', title:'The balanced discriminator',
  objective:'Explain why the difference of two tuned circuits is straight over a wider band than either circuit.',
  keywords:'balanced discriminator two tuned circuits resonance half bandwidth difference odd function linear region cancel bend noise carson band',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Modulators and demodulators'},
  {t:'title', text:'The Balanced Discriminator'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figBalanced,
      caption:'Two tuned circuits at $f_c\\pm1.5b$, where $b$ is the half-bandwidth of each. Their difference (green) stays within $5\\,\\%$ of a straight line over $|f-f_c|\\le1.35b$ (shaded).'}
  ], right:[
    {t:'eq', label:'Step 1 · One tuned circuit', tex:'|H_1(f)|=\\frac{1}{\\sqrt{1+\\bigl((f-f_1)/b\\bigr)^2}}',
      note:'Its rising side has a slope, but the slope changes quickly. It is straight over only a small part of the band.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Take the difference', tex:'\\begin{aligned}D(f)&=|H_1(f)|-|H_2(f)|=h(f-f_1)-h(f-f_2)\\\\D(f_c-x)&=h(-x-d)-h(-x+d)=h(x+d)-h(x-d)=-D(f_c+x)\\end{aligned}',
        note:'Here $f_{1,2}=f_c\\pm d$ and $h(y)=1/\\sqrt{1+(y/b)^2}$ is even, so $D$ is odd. An odd curve has no $x^2$ term, so its first bend is of order $x^3$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Noise in the band', html:'Both discriminators pass the whole Carson band $B_c$, and the noise inside it. Module 6 measures what that costs.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The balanced discriminator of the figure receives an unmodulated carrier.<div class="nsep"></div>What is its output at $f=f_c$?',
        ask:{key:'m3-balanced', choices:['$0$','$|H_1(f_c)|$','$2|H_1(f_c)|$'], answer:0,
          why:'At $f_c$ both circuits are $1.5b$ from their peaks, so $|H_1|=|H_2|$ and $D=0$. No DC block is needed.'}}]}
  ]}
]},

{ id:'m3-pll', module:'M3', nav:'The phase-locked loop (1/4)', title:'The phase-locked loop (1/4)',
  objective:'Write the VCO phase and the phase comparator output of a PLL, and reduce the loop to its linear model.',
  keywords:'phase locked loop pll vco phase comparator multiplier loop filter phase error sin small lock linearized model k_v control voltage',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 4 · Modulators and demodulators'},
  {t:'title', text:'The Phase-Locked Loop (1/4)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figPll,
      caption:'A phase comparator, a loop filter and a VCO in a loop. The loop pulls the VCO until its phase follows the input phase.'}
  ], right:[
    {t:'eq', label:'Step 1 · VCO phase', tex:'\\begin{aligned}f_v(t)&=f_c+k_v\\,v(t)\\\\\\phi_v(t)&=2\\pi k_v\\int_0^tv(\\tau)\\,d\\tau\\end{aligned}',
      note:'The VCO is an FM modulator driven by $v(t)$. With $v=0$ it runs at $f_c$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Given', html:'A VCO has $k_v=10$ kHz/V.<div class="nsep"></div>What control voltage holds it at $f_c+25$ kHz?',
        ask:{key:'m3-pll', choices:['$0.4$ V','$2.5$ V','$25$ V'], answer:1,
          why:'$f_v-f_c=k_vv$, so $v=25/10=2.5$ V.'}}]}
  ]}
]},

{ id:'m3-pll-cmp', module:'M3', nav:'The phase-locked loop (2/4)', title:'The phase-locked loop (2/4)',
  objective:'Find the phase comparator output from the VCO output, and linearise the loop for a small phase error.',
  keywords:'phase-locked loop phase comparator vco output product to sum small phase error linearized pll',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 4 · Modulators and demodulators'},
  {t:'title', text:'The Phase-Locked Loop (2/4)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figPll,
      caption:'A phase comparator, a loop filter and a VCO in a loop. The loop pulls the VCO until its phase follows the input phase.'}
  ], right:[
    {t:'eq', label:'Step 2 · Phase comparator', tex:'\\begin{aligned}y_v(t)&=-A_v\\sin\\bigl(2\\pi f_ct+\\phi_v(t)\\bigr)\\\\u\\,y_v&=\\tfrac12A_cA_v\\bigl[\\sin(\\phi-\\phi_v)-\\sin(4\\pi f_ct+\\phi+\\phi_v)\\bigr]\\\\e(t)&=\\tfrac12A_vA_c\\sin\\bigl(\\phi(t)-\\phi_v(t)\\bigr)\\end{aligned}',
        note:'Use $-\\cos a\\sin b=\\tfrac12\\bigl[\\sin(a-b)-\\sin(a+b)\\bigr]$. The minus sign of $y_v$ gives $+\\sin(\\phi-\\phi_v)$. Drop the term at $2f_c$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 3 · Small phase error', tex:'\\sin\\phi_e(t)\\approx\\phi_e(t)=\\phi(t)-\\phi_v(t),\\qquad|\\phi_e|\\ll1',
        note:'When the loop tracks well, the phase error stays small and $\\sin\\phi_e\\approx\\phi_e$. The loop is then linear. This is the linearized PLL.'}]}
  ]}
]},

{ id:'m3-pll-b', module:'M3', nav:'The phase-locked loop (3/4)', title:'The phase-locked loop (3/4)',
  objective:'Write the error equation of the linearized loop and solve it in the frequency domain.',
  keywords:'phase locked loop linearized model error equation fourier transform loop filter G(f) phase error transfer control voltage loop gain K',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Modulators and demodulators'},
  {t:'title', text:'The Phase-Locked Loop (3/4)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figPllLin,
      caption:'The linearized loop. The comparator becomes a subtraction, and the VCO becomes an integrator with gain $2\\pi k_v$.'}
  ], right:[
    {t:'eq', label:'Step 4 · Error equation', tex:'\\begin{aligned}\\phi_e(t)&=\\phi(t)-2\\pi k_v\\int_0^tv(\\tau)\\,d\\tau\\\\\\frac{d\\phi_e}{dt}+2\\pi k_v\\,v(t)&=\\frac{d\\phi}{dt}\\end{aligned}',
      note:'Substitute $\\phi_v$ from Step 1 and differentiate. The loop filter gives $v=g*\\phi_e$, with the gain $\\tfrac12A_vA_c$ taken into $g$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 5 · Fourier transform', tex:'\\begin{aligned}j2\\pi f\\,\\Phi_e+2\\pi k_vG\\,\\Phi_e&=j2\\pi f\\,\\Phi\\\\\\Phi_e&=\\frac{j2\\pi f}{j2\\pi f+2\\pi k_vG(f)}\\,\\Phi(f)=\\frac{\\Phi(f)}{1+k_vG(f)/(jf)}\\\\V=G\\,\\Phi_e&=\\frac{G(f)}{1+k_vG(f)/(jf)}\\,\\Phi(f)\\end{aligned}',
        note:'Use $d/dt\\leftrightarrow j2\\pi f$ and $g*\\phi_e\\leftrightarrow G\\Phi_e$. Divide through by $j2\\pi f$, then multiply by $G$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The loop filter is a constant gain $g=2$ V/rad, and $k_v=10$ kHz/V.<div class="nsep"></div>What is the loop gain $K=k_vg$?',
        ask:{key:'m3-pll-b', choices:['$5$ kHz','$20$ kHz','$0.2$ kHz'], answer:1,
          why:'$K=k_vg=10\\times2=20$ kHz. It has the units of frequency.'}}]}
  ]}
]},

{ id:'m3-pll-c', module:'M3', nav:'The phase-locked loop (4/4)', title:'The phase-locked loop (4/4)',
  objective:'Show that the control voltage of a PLL with a large loop gain is the message, and what a finite loop gain does.',
  keywords:'phase locked loop large loop gain control voltage k_f over k_v m(t) demodulated constant loop filter first order lowpass corner K tracking',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Modulators and demodulators'},
  {t:'title', text:'The Phase-Locked Loop (4/4)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$K=20$ kHz','$K=1$ kHz']}, svg:figPllOut,
      caption:'A constant loop filter, a $1$ kHz tone and $k_f/k_v=3$. Dashed: $3m(t)$. With $K\\gg W$ the output follows it. With $K=W$ it falls to $0.71$ and lags by $45^\\circ$.'}
  ], right:[
    {t:'eq', label:'Step 6 · Large loop gain', tex:'\\begin{aligned}\\Bigl|\\frac{k_vG(f)}{jf}\\Bigr|\\gg1:\\quad V(f)&\\approx\\frac{jf}{k_v}\\Phi(f)=\\frac{1}{2\\pi k_v}\\,j2\\pi f\\,\\Phi(f)\\\\v(t)&=\\frac{1}{2\\pi k_v}\\frac{d\\phi}{dt}=\\frac{k_f}{k_v}m(t)\\end{aligned}',
      note:'Put the $2\\pi$ back to use $d/dt\\leftrightarrow j2\\pi f$. The condition must hold for $|f|<W$. For FM, $\\phi\'(t)=2\\pi k_fm(t)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 7 · A constant loop filter', tex:'\\begin{aligned}V(f)&=\\frac{g}{1+K/(jf)}\\,\\Phi(f)=\\frac{g\\,jf}{jf+K}\\,\\Phi(f)\\\\&=\\frac{jf/k_v}{1+jf/K}\\,\\Phi(f),\\qquad G(f)=g,\\ K=k_vg\\end{aligned}',
        note:'Multiply top and bottom by $jf$, then divide by $K$, using $g/K=1/k_v$. This is $(k_f/k_v)m(t)$ through a first-order lowpass with corner $K$. It follows $m(t)$ when $K\\gg W$. For a slow message $\\sin\\phi_e\\approx k_fm(t)/K$, so a small error also needs $\\Delta f_{\\max}\\ll K$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A PLL with $k_v=10$ kHz/V demodulates FM with $k_f=30$ kHz/V.<div class="nsep"></div>What is $v(t)$?',
        ask:{key:'m3-pll-c', choices:['$m(t)/3$','$3m(t)$','$30m(t)$'], answer:1,
          why:'$v=(k_f/k_v)m=(30/10)m=3m(t)$.'}}]}
  ]}
]},

REAL_MOD,

{ id:'m3-lab-demod', module:'M3', nav:'Laboratory {lab} · FM demodulators', title:'Laboratory {lab} · FM demodulators',
  objective:'Demodulate an FM wave with a differentiator and with a PLL, and see where each one fails.',
  keywords:'laboratory fm demodulator differentiator envelope pll phase error loop gain lock cycle slip deviation interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Modulators and demodulators'},
  {t:'title', text:'Laboratory {lab} · FM demodulators'},
  {t:'lede', text:'Pick a demodulator, a peak deviation and, for the PLL, a loop gain. Compare the recovered message with the true one.'},
  {t:'lab', id:'P'}
]},

{ id:'m3-code-mod', module:'M3', nav:'Code · modulators and demodulators', title:'Modulators and demodulators in code',
  objective:'Simulate a varactor VCO, a square-law doubler, a differentiator demodulator and a phase-locked loop.',
  keywords:'code matlab python program varactor vco doubler square law bessel line discriminator differentiator envelope pll loop simulation',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 4 · Modulators and demodulators in code'},
  {t:'title', text:'Modulators and demodulators in code'},
  {t:'raw', html:()=>CODEBANK.page('m3-code-mod')}
]},

/* ---------------------------------------------------------------- 3.5 */
{ id:'m3-fmband', module:'M3', nav:'The FM broadcast band', title:'The FM broadcast band',
  objective:'Find the number of FM broadcast channels, the Carson band of a station and the guard between stations.',
  keywords:'fm broadcasting band 88 108 MHz channel spacing 200 kHz peak deviation 75 kHz audio 15 kHz carson 180 kHz guard index 5 preemphasis',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · FM radio broadcasting'},
  {t:'title', text:'The FM Broadcast Band'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figFmBand,
      caption:'Six neighbouring stations. Each $200$ kHz channel (amber, dashed) holds a Carson band of $180$ kHz (cyan), with $20$ kHz to spare.'}
  ], right:[
    {t:'eq', label:'Step 1 · Number of channels', tex:'\\frac{108-88\\;\\text{MHz}}{200\\;\\text{kHz}}=\\frac{20\\,000}{200}=100',
      note:'Broadcast FM uses $88$ to $108$ MHz, with carriers $200$ kHz apart.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Index and Carson band', tex:'\\begin{aligned}\\beta&=\\frac{\\Delta f_{\\max}}{W}=\\frac{75}{15}=5\\\\B_c&=2(75+15)=180\\;\\text{kHz}\\end{aligned}',
        note:'The peak deviation is fixed at $75$ kHz, and the audio reaches $W=15$ kHz.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Pre-emphasis', html:'Transmitters lift the high audio frequencies before modulation, and receivers lower them again. Module 6 shows why this reduces noise.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'An FM station has a $200$ kHz channel and a Carson band of $180$ kHz.<div class="nsep"></div>How much guard is left on each side?',
      ask:{key:'m3-fmband', choices:['$10$ kHz','$20$ kHz','$90$ kHz'], answer:0,
        why:'The spare $200-180=20$ kHz is shared by the two edges: $10$ kHz on each side.'}}]}
  ]}
]},

{ id:'m3-fmrx', module:'M3', nav:'The FM superheterodyne receiver', title:'The FM superheterodyne receiver',
  objective:'Follow an FM station through the stages of a superheterodyne receiver and state what each stage does.',
  keywords:'fm receiver superheterodyne rf amplifier mixer local oscillator common tuning if 10.7 MHz 200 kHz limiter discriminator de-emphasis audio',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · FM radio broadcasting'},
  {t:'title', text:'The FM Superheterodyne Receiver'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figFmRx,
      caption:'The mixer moves every station to $10.7$ MHz. A limiter removes amplitude changes, a discriminator recovers $m(t)$, and de-emphasis undoes the transmitter\'s pre-emphasis.'}
  ], right:[
    {t:'eq', label:'Step 1 · Mixer', tex:'f_{LO}-f_c=f_{IF}=10.7\\;\\text{MHz}',
      note:'The RF stage and the local oscillator are tuned together. Every station then reaches the same IF filter, $200$ kHz wide.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Image', tex:'f_{im}=f_{LO}+f_{IF}=f_c+2f_{IF}=f_c+21.4\\;\\text{MHz}',
        note:'A station at $f_{im}$ also lands at $10.7$ MHz. The RF stage must remove it.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Amplitude carries no message', html:'In FM the message is in the angle. Any amplitude change is noise or fading, so the limiter removes it before the discriminator.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The FM band is $20$ MHz wide, and $2f_{IF}=21.4$ MHz.<div class="nsep"></div>Can the image of one FM station be another FM station?',
      ask:{key:'m3-fmrx', choices:['Yes, always','Only near $98$ MHz','No, never'], answer:2,
        why:'The image is $21.4$ MHz from the station, more than the $20$ MHz width of the band. It always falls outside $88$ to $108$ MHz.'}}]}
  ]}
]},

{ id:'m3-ex-fmrx', module:'M3', nav:'Worked example · tuning an FM receiver', title:'Worked example: tuning an FM receiver',
  objective:'Find the local oscillator, the image and the IF band for a station, and check where the image falls.',
  keywords:'worked example fm receiver 98.1 MHz local oscillator 108.8 MHz image 119.5 MHz if band 10.6 10.8 MHz high side low side',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: Tuning an FM Receiver'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExFmRx,
      caption:'The FM band (amber) holds the station at $98.1$ MHz (cyan). The oscillator is $10.7$ MHz above it (violet), and the image another $10.7$ MHz up (red).'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A receiver with $f_{IF}=10.7$ MHz and its oscillator above the station tunes to $98.1$ MHz.<div class="nsep"></div>Find $f_{LO}$, the image and the IF band. First, what is $f_{LO}$?',
      ask:{key:'m3-ex-fmrx', choices:['$87.4$ MHz','$108.8$ MHz','$119.5$ MHz'], answer:1,
        why:'$f_{LO}=f_c+f_{IF}=98.1+10.7=108.8$ MHz.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Oscillator and image', tex:'\\begin{aligned}f_{LO}&=98.1+10.7=108.8\\;\\text{MHz}\\\\f_{im}&=108.8+10.7=119.5\\;\\text{MHz}\\end{aligned}',
        note:'The image is outside $88$ to $108$ MHz, so the RF stage can reject it.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · IF band', tex:'10.7\\pm0.1\\;\\text{MHz}=10.6\\text{ to }10.8\\;\\text{MHz}',
        note:'The $180$ kHz Carson band of the station fits inside this $200$ kHz IF filter. Check: $f_{LO}-f_c=108.8-98.1=10.7$ MHz, and $f_{im}-f_{LO}=10.7$ MHz.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Put the image at $f_c-f_{IF}=87.4$ MHz. That is $f_{LO}$ for an oscillator below the station. With the oscillator above, the image is $f_c+2f_{IF}=119.5$ MHz.'}]}
  ]}
]},

{ id:'m3-limiter', module:'M3', nav:'The limiter (1/2)', title:'The limiter (1/2)',
  objective:'Show that a hard limiter followed by a bandpass filter removes amplitude changes from an FM wave.',
  keywords:'limiter hard limiting sign function square wave fourier series odd harmonics 4 over pi bandpass filter constant amplitude fm',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 4 · FM radio broadcasting'},
  {t:'title', text:'The Limiter (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figLimiter,
      caption:'An FM wave whose amplitude changes by $\\pm40\\,\\%$ (dashed). The limiter keeps only its sign. The bandpass filter returns a sinusoid of constant amplitude with the same angle.'}
  ], right:[
    {t:'eq', label:'Step 1 · Hard limiting', tex:'\\operatorname{sgn}\\bigl(A(t)\\cos\\theta(t)\\bigr)=\\operatorname{sgn}\\bigl(\\cos\\theta(t)\\bigr),\\qquad A(t)>0',
      note:'A positive amplitude does not change the sign, so $A(t)$ disappears.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Fourier series in the angle', tex:'\\begin{aligned}\\operatorname{sgn}(\\cos\\theta)&=\\frac{4}{\\pi}\\Bigl(\\cos\\theta-\\frac13\\cos3\\theta+\\frac15\\cos5\\theta-\\cdots\\Bigr)\\\\a_1&=\\frac1\\pi\\int_{-\\pi}^{\\pi}\\operatorname{sgn}(\\cos\\theta)\\cos\\theta\\,d\\theta=\\frac1\\pi\\int_{-\\pi}^{\\pi}|\\cos\\theta|\\,d\\theta=\\frac4\\pi\\end{aligned}',
        note:'As a function of $\\theta$, the output is a square wave of period $2\\pi$ with only odd harmonics. The filter keeps the fundamental, so compute its coefficient $a_1$.'}]}
  ]}
]},

{ id:'m3-limiter-b', module:'M3', nav:'The limiter (2/2)', title:'The limiter (2/2)',
  objective:'Filter the limiter output at the IF and find the constant-amplitude FM wave it leaves.',
  keywords:'limiter bandpass filter if constant amplitude four over pi fundamental fm receiver',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 4 · FM radio broadcasting'},
  {t:'title', text:'The Limiter (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figLimiter,
      caption:'An FM wave whose amplitude changes by $\\pm40\\,\\%$ (dashed). The limiter keeps only its sign. The bandpass filter returns a sinusoid of constant amplitude with the same angle.'}
  ], right:[
    {t:'eq', label:'Step 3 · Bandpass filter at the IF', tex:'v(t)=\\frac{4}{\\pi}\\cos\\theta(t)',
        note:'The term $\\cos3\\theta$ sits near $3f_{IF}$, so the filter removes it. The output keeps the angle and has constant amplitude.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Given', html:'An FM wave $A(t)\\cos\\theta(t)$ with $0.6\\le A(t)\\le1.4$ enters the limiter and its filter.<div class="nsep"></div>What is the output amplitude?',
      ask:{key:'m3-limiter', choices:['$0.6$ to $1.4$','$1$','$4/\\pi\\approx1.27$'], answer:2,
        why:'After limiting, the fundamental of the square wave has amplitude $4/\\pi$, whatever $A(t)$ was.'}}]}
  ]}
]},

{ id:'m3-stereo', module:'M3', nav:'FM stereo: the composite signal', title:'FM stereo: the composite signal',
  objective:'Build the stereo composite baseband from the left and right channels and find its bandwidth.',
  keywords:'fm stereo multiplex composite baseband left right sum difference pilot 19 kHz dsb-sc 38 kHz 23 53 kHz compatibility mono receiver',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · FM radio broadcasting'},
  {t:'title', text:'FM Stereo: the Composite Signal'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figStereo,
      caption:'The composite signal that frequency-modulates the carrier. The sum sits in $0$ to $15$ kHz, the pilot at $19$ kHz, and the difference as DSB-SC in $23$ to $53$ kHz.'}
  ], right:[
    {t:'eq', label:'Step 1 · Sum and difference', tex:'S(t)=m_L(t)+m_R(t),\\qquad D(t)=m_L(t)-m_R(t)',
      note:'Each channel has $W=15$ kHz. A mono listener needs only $S(t)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Composite signal', tex:'x(t)=S(t)+A_p\\cos(2\\pi f_pt)+D(t)\\cos(4\\pi f_pt),\\qquad f_p=19\\;\\text{kHz}',
        note:'$D(t)$ is DSB-SC on $2f_p=38$ kHz. The pilot at $19$ kHz lets the receiver rebuild that carrier.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Band of the composite', tex:'38\\pm15\\;\\text{kHz}=23\\text{ to }53\\;\\text{kHz}',
        note:'The gap from $15$ to $23$ kHz leaves room for the pilot, which a narrow filter can pick out.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A mono receiver passes the discriminator output through a $15$ kHz lowpass filter.<div class="nsep"></div>What does it play?',
      ask:{key:'m3-stereo', choices:['$m_L(t)$','$m_L(t)+m_R(t)$','$m_L(t)-m_R(t)$'], answer:1,
        why:'Only $S(t)=m_L+m_R$ lies below $15$ kHz. That is why stereo FM works with mono receivers.'}}]}
  ]}
]},

{ id:'m3-stereo-rx', module:'M3', nav:'FM stereo: the decoder', title:'FM stereo: the decoder',
  objective:'Recover the left and right channels from the composite signal with the pilot, a frequency doubler and a synchronous demodulator.',
  keywords:'fm stereo decoder pilot filter frequency doubler 38 kHz synchronous demodulation bandpass 23 53 kHz matrix left right',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · FM radio broadcasting'},
  {t:'title', text:'FM Stereo: the Decoder'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figStereoRx,
      caption:'Three branches. A lowpass filter gives $S$. The pilot, doubled, demodulates the $23$ to $53$ kHz band to give $D$. A matrix forms $L$ and $R$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Double the pilot', tex:'\\cos^2(2\\pi f_pt)=\\tfrac12+\\tfrac12\\cos(4\\pi f_pt)',
      note:'Square the pilot and remove the constant. This gives a $38$ kHz carrier locked to the transmitter\'s.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Synchronous demodulation', tex:'\\begin{aligned}2D(t)\\cos^2(4\\pi f_pt)&=D(t)+D(t)\\cos(8\\pi f_pt)\\\\&\\xrightarrow{\\ \\text{LPF}\\ }D(t)\\end{aligned}',
        note:'Multiply the $23$ to $53$ kHz band by $2\\cos(4\\pi f_pt)$. The term at $76$ kHz is filtered out.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Matrix', tex:'L=\\tfrac12(S+D),\\qquad R=\\tfrac12(S-D)',
        note:'Add and subtract: $S+D=2m_L$ and $S-D=2m_R$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'At one instant the decoder has $S=1.2$ and $D=-0.4$.<div class="nsep"></div>What is $R$ at that instant?',
      ask:{key:'m3-stereo-rx', choices:['$0.4$','$0.8$','$1.6$'], answer:1,
        why:'$R=\\tfrac12(S-D)=\\tfrac12(1.2+0.4)=0.8$.'}}]}
  ]}
]},

{ id:'m3-ex-stereo', module:'M3', nav:'Worked example · a stereo composite (1/2)', title:'Worked example: a stereo composite (1/2)',
  objective:'Write the composite signal of two tones, list its spectral lines and find its bandwidth.',
  keywords:'worked example fm stereo composite two tones 2 kHz 5 kHz pilot 0.2 lines 33 36 40 43 kHz bandwidth 43 kHz product to sum',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: a Stereo Composite (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExStA,
      caption:'The lines of $x(t)$ for $f>0$. The sum (cyan) is below $15$ kHz, the pilot (amber) at $19$ kHz, and the difference (violet) about $38$ kHz.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A stereo transmitter sends $m_L(t)=\\cos(2\\pi\\,2000\\,t)$ and $m_R(t)=\\cos(2\\pi\\,5000\\,t)$, with a pilot $0.2\\cos(2\\pi\\,19000\\,t)$.<div class="nsep"></div>Write $x(t)$, list its lines, and find $W$. Where do the lines of $D(t)$ go?',
      ask:{key:'m3-ex-stereo', choices:['$2$ and $5$ kHz','$36,40$ and $33,43$ kHz','$38$ kHz only'], answer:1,
        why:'Each tone of $D(t)$ moves to $38$ kHz plus and minus its frequency: $38\\pm2$ and $38\\pm5$ kHz.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Sum and difference', tex:'\\begin{aligned}S(t)&=\\cos(2\\pi\\,2000\\,t)+\\cos(2\\pi\\,5000\\,t)\\\\D(t)&=\\cos(2\\pi\\,2000\\,t)-\\cos(2\\pi\\,5000\\,t)\\end{aligned}'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Shift the difference', tex:'\\begin{aligned}D(t)\\cos(2\\pi\\,38\\text{k}\\,t)&=\\tfrac12\\cos(2\\pi\\,36\\text{k}\\,t)+\\tfrac12\\cos(2\\pi\\,40\\text{k}\\,t)\\\\&\\quad-\\tfrac12\\cos(2\\pi\\,33\\text{k}\\,t)-\\tfrac12\\cos(2\\pi\\,43\\text{k}\\,t)\\end{aligned}',
        note:'Use $\\cos a\\cos b=\\tfrac12[\\cos(a-b)+\\cos(a+b)]$ on each tone.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$x(t)=S(t)+0.2\\cos(2\\pi\\,19\\text{k}\\,t)+D(t)\\cos(2\\pi\\,38\\text{k}\\,t)$. Lines: $1$ at $2$ and $5$ kHz, $0.2$ at $19$ kHz, $\\tfrac12$ at $36$ and $40$ kHz, $-\\tfrac12$ at $33$ and $43$ kHz. The highest line gives $W=43$ kHz.'}]}
  ]}
]},

{ id:'m3-ex-stereo-b', module:'M3', nav:'Worked example · a stereo composite (2/2)', title:'Worked example: a stereo composite (2/2)',
  objective:'Decode the example composite in a mono receiver and in a stereo receiver.',
  keywords:'worked example fm stereo decode mono receiver sum stereo decoder difference matrix left right recovered tones',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: a Stereo Composite (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$S(t)$','$D(t)$','$L$, $R$']}, svg:figExStB,
      caption:'The decoder outputs over $1$ ms: the sum, the difference, then the two channels.'}
  ], right:[
    {t:'eq', label:'Step 3 · Mono receiver', tex:'x(t)\\xrightarrow{\\ \\text{LPF }15\\text{ kHz}\\ }\\cos(2\\pi\\,2000\\,t)+\\cos(2\\pi\\,5000\\,t)',
      note:'Only the lines at $2$ and $5$ kHz pass. The listener hears both tones from one speaker.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Difference channel', tex:'\\begin{aligned}2\\bigl[D(t)\\cos(2\\pi\\,38\\text{k}\\,t)\\bigr]\\cos(2\\pi\\,38\\text{k}\\,t)&=D(t)+D(t)\\cos(2\\pi\\,76\\text{k}\\,t)\\\\&\\xrightarrow{\\ \\text{LPF}\\ }D(t)\\end{aligned}'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 5 · Matrix', tex:'\\begin{aligned}L&=\\tfrac12(S+D)=\\cos(2\\pi\\,2000\\,t)\\\\R&=\\tfrac12(S-D)=\\cos(2\\pi\\,5000\\,t)\\end{aligned}', note:'Check: $L+R=S$ and $L-R=D$ at every $t$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Demodulate the $23$ to $53$ kHz band with the $19$ kHz pilot itself. The band is centred on $38$ kHz, so the pilot must be doubled first.'}]}
  ]}
]},

REAL_FM,

{ id:'m3-lab-stereo', module:'M3', nav:'Laboratory {lab} · FM stereo', title:'Laboratory {lab} · FM stereo',
  objective:'Build a stereo composite from two tones, see its spectrum, and decode it in a mono and a stereo receiver.',
  keywords:'laboratory fm stereo composite spectrum pilot 19 kHz 38 kHz subcarrier left right tones mono stereo decoder interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · FM radio broadcasting'},
  {t:'title', text:'Laboratory {lab} · FM stereo'},
  {t:'lede', text:'Set a tone in each channel. Watch where its lines go in the composite, and what each receiver plays.'},
  {t:'lab', id:'W'}
]},

{ id:'m3-code-fm', module:'M3', nav:'Code · FM broadcasting', title:'FM broadcasting in code',
  objective:'Plan the FM band, show what a limiter does to an FM wave, and build and decode a stereo composite.',
  keywords:'code matlab python program fm band channels carson guard image limiter sign fundamental stereo composite decode left right',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 4 · FM broadcasting in code'},
  {t:'title', text:'FM broadcasting in code'},
  {t:'raw', html:()=>CODEBANK.page('m3-code-fm')}
]},


/* ---------------------------------------------------------------- 3.6 ---- */
{ id:'m3-chain', module:'M3', nav:'AM and FM compared', title:'AM and FM compared',
  objective:'Compare conventional AM, narrowband FM and wideband FM by bandwidth, power and the receiver each needs.',
  keywords:'summary comparison am narrowband fm wideband fm bandwidth carson constant amplitude limiter discriminator pll trade',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Summary'},
  {t:'title', text:'AM and FM Compared'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['AM, $a=0.5$','FM, $\\beta=0.2$','FM, $\\beta=5$']}, svg:figFmFamily,
      caption:'Step through one tone with $f_m=5$ kHz, sent three ways. The lines are drawn about the carrier, and the amber bracket is the bandwidth.'}
  ], right:[
    {t:'note', kind:'def', head:'Three ways to send one tone', html:'<ol class="steps"><li>Conventional AM: the amplitude carries the message. $B_T=2W$, and an envelope detector receives it.</li><li>Narrowband FM, $\\beta\\ll1$: the same $2W$, with the sidebands in quadrature to the carrier.</li><li>Wideband FM: $B_c=2(\\beta+1)W$. The amplitude stays constant, and a discriminator or a PLL receives it.</li></ol>'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'The trade', html:'Wideband FM spends bandwidth. In return the amplitude carries nothing, so a limiter removes amplitude changes from the channel. Module 6 measures what the extra bandwidth buys against noise.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A channel changes the amplitude of the wave slowly, by up to $\\pm30\\,\\%$.<div class="nsep"></div>Which wave still gives the message exactly after the receiver?',
        ask:{key:'m3-chain', choices:['conventional AM','wideband FM with a limiter','both'], answer:1,
          why:'FM carries the message in the angle. A limiter removes the amplitude change, while an envelope detector passes it to the AM output.'}}]}
  ]}
]},

{ id:'m3-quick', module:'M3', nav:'Quick check', title:'Quick check',
  objective:'Check the module ideas with six short predictions.',
  keywords:'quick check predict modulation index carson bandwidth bessel zero carrier frequency multiplier deviation fm power image frequency',
  budget:'a set of six prediction cards. The questions carry no figure',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Quick check'},
  {t:'title', text:'Quick check'},
  {t:'grid', cols:3, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'Modulation index', html:'FM by $m(t)=\\cos(2\\pi\\,1000\\,t)$ with $k_f=4$ kHz per unit of $m$. The index is',
      ask:{key:'m3-qc0', choices:['$0.25$','$4$','$4000$'], answer:1,
        why:'$\\beta=k_f\\max|m|/f_m=4000/1000=4$.'}}],
    [{t:'note', kind:'def', head:'Carson bandwidth', html:'FM by a tone with $\\beta=3$ and $f_m=10$ kHz occupies about',
      ask:{key:'m3-qc1', choices:['$60$ kHz','$80$ kHz','$160$ kHz'], answer:1,
        why:'$B_c=2(\\beta+1)f_m=2\\cdot4\\cdot10=80$ kHz.'}}],
    [{t:'note', kind:'def', head:'Zero carrier', html:'As $\\beta$ grows from $0$, the carrier line of tone FM first vanishes at',
      ask:{key:'m3-qc2', choices:['$\\beta=1$','$\\beta\\approx2.405$','$\\beta\\approx3.83$'], answer:1,
        why:'The carrier line is $A_cJ_0(\\beta)$, and the first zero of $J_0$ is at $2.405$.'}}],
    [{t:'note', kind:'def', head:'Frequency multiplier', html:'An FM wave with $\\Delta f_{\\max}=2$ kHz passes a $\\times8$ frequency multiplier. The new peak deviation is',
      ask:{key:'m3-qc3', choices:['$2$ kHz','$8$ kHz','$16$ kHz'], answer:2,
        why:'The multiplier multiplies the whole angle by $8$, so $\\Delta f_{\\max}$ becomes $8\\cdot2=16$ kHz.'}}],
    [{t:'note', kind:'def', head:'FM power', html:'An FM wave of amplitude $10$ V with $\\beta=5$ drives $1\\;\\Omega$. Its power is',
      ask:{key:'m3-qc4', choices:['$25$ W','$50$ W','$100$ W'], answer:1,
        why:'$P_u=A_c^2/2=100/2=50$ W for every $\\beta$.'}}],
    [{t:'note', kind:'def', head:'Image frequency', html:'An FM receiver with $f_{IF}=10.7$ MHz and its oscillator above the station tunes to $90.1$ MHz. The image is at',
      ask:{key:'m3-qc5', choices:['$79.4$ MHz','$100.8$ MHz','$111.5$ MHz'], answer:2,
        why:'$f_{im}=f_c+2f_{IF}=90.1+21.4=111.5$ MHz.'}}]
  ]}
]},

{ id:'m3-synth', module:'M3', nav:'Summary', title:'Module 4 summary',
  objective:'Collect the results this module contributes to the rest of the course.',
  keywords:'summary angle modulation pm fm deviation index narrowband bessel power carson armstrong discriminator pll stereo recall',
  dark:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 4 · Summary'},
  {t:'title', text:'Module 4 summary'},
  /* Twelve results as prompts, in the order of the module: the student answers
     each one aloud, then opens the card. */
  {t:'raw', html:()=>RECALL.deck('m3', [
    {q:'How are PM and FM written through the phase $\\phi(t)$?', glyph:G3.angle,
     a:'PM: $\\phi(t)=k_p\\,m(t)$. FM: $\\phi(t)=2\\pi k_f\\int_{-\\infty}^{t}m(\\tau)\\,d\\tau$, so $f_i(t)=f_c+k_f\\,m(t)$.'},
    {q:'How are FM and PM related?', glyph:G3.link,
     a:'FM by $m(t)$ is PM by the integral of $m(t)$. PM by $m(t)$ is FM by the derivative of $m(t)$.'},
    {q:'How are the peak deviations and the indices defined?', glyph:G3.dev,
     a:'$\\Delta\\phi_{\\max}=k_p\\max|m(t)|$ and $\\Delta f_{\\max}=k_f\\max|m(t)|$. Then $\\beta_p=\\Delta\\phi_{\\max}$ and $\\beta_f=\\Delta f_{\\max}/W$.'},
    {q:'What does narrowband angle modulation look like?', glyph:G3.narrow,
     a:'For $|\\phi(t)|\\ll1$, $u(t)\\approx A_c\\cos(2\\pi f_ct)-A_c\\,\\phi(t)\\sin(2\\pi f_ct)$. It occupies $2W$, as AM does.'},
    {q:'What is the spectrum of angle modulation by a tone?', glyph:G3.bessel,
     a:'$u(t)=\\sum_{n}A_cJ_n(\\beta)\\cos\\bigl(2\\pi(f_c+nf_m)t\\bigr)$: lines $f_m$ apart, with $J_{-n}(\\beta)=(-1)^nJ_n(\\beta)$.'},
    {q:'What is the power of an angle-modulated wave?', glyph:G3.power,
     a:'$P_u=A_c^2/2$ for every $\\beta$, because $\\sum_nJ_n^2(\\beta)=1$. The message only moves power between lines.'},
    {q:'What is Carson\'s rule?', glyph:G3.carson,
     a:'$B_c=2(\\beta+1)W=2(\\Delta f_{\\max}+W)$. For a tone with a whole-number $\\beta$ it holds over $99\\,\\%$ of the power.'},
    {q:'How does the bandwidth change with $f_m$ for a tone?', glyph:G3.fmpm,
     a:'FM: $B_c=2(k_fa+f_m)$, almost fixed when $k_fa\\gg f_m$. PM: $B_c=2(k_pa+1)f_m$, which grows in proportion to $f_m$.'},
    {q:'How does the Armstrong transmitter reach a large deviation?', glyph:G3.armstrong,
     a:'It makes narrowband FM, then multiplies the frequency by $n$, which multiplies $f_c$ and $\\phi(t)$ by $n$. A mixer then moves $nf_c$ without changing $\\phi$.'},
    {q:'How does a discriminator recover $m(t)$?', glyph:G3.disc,
     a:'A filter with $|H(f)|$ linear about $f_c$ turns the frequency into the envelope $V_0+kk_f\\,m(t)$. An envelope detector reads it.'},
    {q:'What does a phase-locked loop give out?', glyph:G3.pll,
     a:'When the loop gain is large over the message band, $v(t)=(k_f/k_v)\\,m(t)$. With $G(f)=g$ the loop is a first-order lowpass with $K=k_vg$.'},
    {q:'How is FM stereo built and received?', glyph:G3.stereo,
     a:'$x(t)=S(t)+A_p\\cos(2\\pi f_pt)+D(t)\\cos(4\\pi f_pt)$, with $f_p=19$ kHz. A mono receiver keeps $S$ below $15$ kHz, and a stereo one doubles the pilot to recover $D$.'}
  ], {cols:2})},
  {t:'reveal', at:1, items:[
    {t:'note', kind:'ok', head:'Method', html:'<span style="color:var(--graphite)">Write the phase, find $\\beta$, and read the lines and the bandwidth from Carson\'s rule. The power does not depend on the message. At the receiver, turn frequency into amplitude, or track the phase with a loop. Module 5 adds the random processes that model noise.</span>'}]}
]},

/* Four optional projects for students who want to try the module on their own
   computer. They carry no grade and no code. The briefs state no numerical
   answer, so they need no line in verify/. */
{ id:'m3-projects', module:'M3', nav:'Projects to try', title:'Projects to try',
  objective:'Offer four optional projects that use the module on real and computed signals.',
  keywords:'projects matlab python fm radio in software bessel zero carrier calibration pll demodulator stereo decoder pilot',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Projects'},
  {t:'title', text:'Projects to try'},
  {t:'raw', html:()=>PROJECTS.deck('m3', [
    {title:'An FM radio in software', glyph:G3.radio,
     aim:'Send a recording by wideband FM and receive it with a limiter and a discriminator.',
     learn:['The FM wave $A_c\\cos\\bigl(2\\pi f_ct+2\\pi k_f\\int m\\bigr)$.',
            'The differentiator followed by an envelope detector.',
            'Why a limiter makes FM blind to amplitude changes.'],
     steps:['Record a few seconds of speech and normalise it so that $\\max|m(t)|=1$.',
            'Upsample it and frequency-modulate a carrier well above the audio band, with $\\beta$ near $5$.',
            'Multiply the wave by a slow random gain, then hard-limit it and filter it about $f_c$.',
            'Differentiate, detect the envelope, remove the constant and play the result.'],
     look:'With the limiter the voice is clean, however the gain moves. Without it the gain changes come through as a loud flutter.'},
    {title:'Find the zeros of the carrier', glyph:G3.zero,
     aim:'Raise the index of a tone FM wave and watch the carrier line vanish and return.',
     learn:['The lines $A_cJ_n(\\beta)$ of tone FM.',
            'How the power moves between lines as $\\beta$ grows.',
            'A way to measure $k_f$ of a modulator from its spectrum.'],
     steps:['Frequency-modulate a carrier by a $1$ kHz tone and take a long FFT.',
            'Raise the tone amplitude in small steps and record the carrier line each time.',
            'Note each amplitude where the carrier line drops into the noise floor.',
            'Compare those points with the zeros of $J_0$ and solve for $k_f$.'],
     look:'The carrier falls to nothing at a few separate values of $\\beta$, and the total power stays the same throughout.'},
    {title:'A PLL demodulator', glyph:G3.pll,
     aim:'Build a first-order phase-locked loop sample by sample and demodulate FM with it.',
     learn:['The loop: a multiplier, a loop filter and a VCO.',
            'The linear model and its gain $K=k_vg$.',
            'Losing lock when the deviation is too fast for the loop.'],
     steps:['Write the loop equations with a small time step, as in the laboratory.',
            'Feed it FM by a tone and plot the VCO input against $m(t)$.',
            'Lower $K$ step by step toward $f_m$ and record the output gain and lag.',
            'Raise $\\Delta f_{\\max}$ until the phase error no longer stays small.'],
     look:'For $K$ well above $f_m$ the output follows $m(t)$. Near $K=f_m$ it shrinks and lags. Too much deviation makes the loop slip cycles, heard as clicks.'},
    {title:'A stereo decoder', glyph:G3.stereo,
     aim:'Build an FM stereo composite from two recordings and decode it.',
     learn:['The sum, the pilot and the DSB-SC difference.',
            'Rebuilding the $38$ kHz carrier from the pilot.',
            'Why a mono receiver still works.'],
     steps:['Take two different recordings as $m_L$ and $m_R$, sampled well above $106$ kHz.',
            'Form $S$, $D$ and the composite with a $19$ kHz pilot.',
            'Decode it: a lowpass filter for $S$, the doubled pilot for $D$, then the matrix.',
            'Shift the phase of the rebuilt carrier and listen to each channel.'],
     look:'With the right phase each channel holds one recording. As the phase error grows, the other recording leaks in and the stereo image narrows.'}
  ])}
]},

/* ---- END OF SECTIONS ---- */
];

window.SCENES_M3 = SC;
})();
