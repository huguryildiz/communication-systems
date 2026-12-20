/* Course notes — Chapter 4, angle modulation.

   Chapter 4 carries the teaching slides of Module 4 in their order, one h3 to
   a slide, with the step each slide leaves out written back in. A slide split
   into parts is one h3 here, and a split worked example is one example. Every
   figure below is drawn from the same data as the slide figure it stands for;
   a figure played in frames is shown at the frame its caption names, or as
   one panel a frame. */
(function(){
const P=PLOT, C=P.COL;

/* ---- the canvas and the shared shapes of the module --------------------- */
const SZ  = o => Object.assign({w:560,h:380,pad:{l:58,r:26,t:24,b:44}}, o);
const EXO = o => Object.assign({w:520,h:250,pad:{l:60,r:26,t:24,b:40},ytarget:3}, o);
/* a panel of a stacked figure: the slide width, a given height */
const PAN = (h, o) => Object.assign({w:560,h,pad:{l:58,r:26,t:24,b:42}}, o);
/* A slide figure is drawn for a column of the stage; on the page it is set
   narrower than the text so that its labels keep a readable size. */
const narrow = (s, pct) => `<div style="max-width:${pct}%;margin:0 auto">${s}</div>`;
const place = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
/* panels stacked top to bottom in one figure */
const stack = (w, parts) => { let y = 0, s = '';
  parts.forEach(([svg, h]) => { s += place(svg, 0, y, w, h); y += h; });
  return `<svg viewBox="0 0 ${w} ${y}" xmlns="http://www.w3.org/2000/svg" role="img">${s}</svg>`; };
const TAU = 2*Math.PI;
/* a gallery's four figures as two rows of two, each with its caption */
const gallery = figs => [0,2].map(i=>({t:'figrow', n:2, items:figs.slice(i,i+2).map(([svg,cap])=>({svg, cap}))}));

/* an arrow from (x1, y1) to (x2, y2) in data coordinates, for phasors */
function arrow(a, x1, y1, x2, y2, col, w){
  const X1 = a.sx(x1), Y1 = a.sy(y1), X2 = a.sx(x2), Y2 = a.sy(y2);
  const L = Math.hypot(X2-X1, Y2-Y1); if(L < 1) return;
  const ux = (X2-X1)/L, uy = (Y2-Y1)/L, hw = 5.5, hl = 12, f = v => v.toFixed(2);
  a.raw(`<line x1="${f(X1)}" y1="${f(Y1)}" x2="${f(X2-hl*0.8*ux)}" y2="${f(Y2-hl*0.8*uy)}" stroke="${col}" stroke-width="${w||2.4}" stroke-linecap="round"/>`);
  a.raw(`<path d="M${f(X2)},${f(Y2)} L${f(X2-hl*ux-hw*uy)},${f(Y2-hl*uy+hw*ux)} L${f(X2-hl*ux+hw*uy)},${f(Y2-hl*uy-hw*ux)} Z" fill="${col}"/>`);
}
/* the running integral of f over [0, T] on N steps, as a function of t */
function integral(f, T, N){
  N = N || 4000;
  const g = new Float64Array(N+1), h = T/N;
  for(let i=1;i<=N;i++) g[i] = g[i-1] + h*f((i-0.5)*h);
  return t => { const u = Math.max(0, Math.min(N, t/h)), k = Math.min(N-1, Math.floor(u));
    return g[k] + (u-k)*(g[k+1]-g[k]); };
}
/* the illustration message of the module, t in ms, and its running integral */
const msg = t => 0.62*Math.sin(TAU*0.5*t) + 0.32*Math.sin(TAU*1.3*t + 0.8);
const MSG_INT = integral(msg, 4);
/* a square wave of period 2 ms and its integral, a triangle between 0 and 1 */
const sq  = t => ((t % 2) + 2) % 2 < 1 ? 1 : -1;
const tri = t => { const u = ((t % 2) + 2) % 2; return u < 1 ? u : 2 - u; };
/* the Bessel function J_n(x) = (1/pi) int_0^pi cos(n tau - x sin tau) d tau, by Simpson's rule */
function besselJ(n, x){
  const K = 400, h = Math.PI/K; let s = 0;
  for(let k=0;k<=K;k++){ const t = k*h, w = k===0 || k===K ? 1 : k%2 ? 4 : 2;
    s += w*Math.cos(n*t - x*Math.sin(t)); }
  return s*h/3/Math.PI;
}
/* one tuned circuit, frequency in units of its half-bandwidth */
const LOR = (f, f0) => 1/Math.sqrt(1 + (f - f0)**2);

/* ---- the chapter opening: one message, its FM wave, its frequency -------- */
function figOpen(){
  P.hOverride = null;
  const m = P.Axes(PAN(150, {xr:[0,4],yr:[-1.2,1.2],xlabel:'t\\;(\\text{ms})',ylabel:'m(t)',xstep:1,ystep:1}));
  m.curve(msg, {color:C.in, width:2.4, n:800});
  const u = P.Axes(PAN(150, {xr:[0,4],yr:[-1.5,1.5],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)',xstep:1,ystep:1}));
  u.curve(t=>Math.cos(TAU*(4*t + 2.2*MSG_INT(t))), {color:C.in, width:1.5, n:2400});
  const fi = P.Axes(PAN(170, {xr:[0,4],yr:[0,7],xlabel:'t\\;(\\text{ms})',ylabel:'f_i\\;(\\text{kHz})',xstep:1,ystep:2}));
  fi.curve(t=>4, {color:C.mid, width:1.4, dash:'5 4', n:50});
  fi.curve(t=>4 + 2.2*msg(t), {color:C.out, width:2.4, n:800});
  return stack(560, [[m.svg(),150],[u.svg(),150],[fi.svg(),170]]);
}

/* ---- 3.1 representation of FM and PM ------------------------------------ */
/* the wave, its phase and its instantaneous frequency; f_c = 4 kHz, k_f = 2.2 kHz */
function figAngle(){
  P.hOverride = null;
  const fc = 4, kf = 2.2;
  const u = P.Axes(PAN(170, {xr:[0,4],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)',xstep:1,ystep:1}));
  u.curve(t=>Math.cos(TAU*(fc*t + kf*MSG_INT(t))), {color:C.in, width:1.6, n:2400});
  const ph = P.Axes(PAN(170, {xr:[0,4],yr:[-0.5,6.5],xlabel:'t\\;(\\text{ms})',ylabel:'\\phi(t)\\;(\\text{rad})',xstep:1,ystep:2}));
  ph.curve(t=>TAU*kf*MSG_INT(t), {color:C.mid, width:2.4, n:800});
  const fi = P.Axes(PAN(170, {xr:[0,4],yr:[0,7],xlabel:'t\\;(\\text{ms})',ylabel:'f_i(t)\\;(\\text{kHz})',xstep:1,ystep:2}));
  fi.hline(fc, {color:C.muted});
  fi.note(3.62, fc+0.35, 'f_c', {tex:true, color:C.muted, fs:14});
  fi.curve(t=>fc + kf*msg(t), {color:C.mid, width:2.4, n:800});
  return stack(560, [[u.svg(),170],[ph.svg(),170],[fi.svg(),170]]);
}
/* the message, its PM wave (k_p = 2.5) and its FM wave (k_f = 2.2 kHz), carrier dashed */
function figPmFm(){
  P.hOverride = null;
  const fc = 4;
  const m = P.Axes(PAN(150, {xr:[0,4],yr:[-1.2,1.2],xlabel:'t\\;(\\text{ms})',ylabel:'m(t)',xstep:1,ystep:1}));
  m.curve(msg, {color:C.in, width:2.4, n:800});
  const wave = (yl, f) => { const a = P.Axes(PAN(170, {xr:[0,4],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:yl,xstep:1,ystep:1}));
    a.curve(t=>Math.cos(TAU*fc*t), {color:C.mid, width:1.2, dash:'5 4', n:1600, opacity:0.7});
    a.curve(f, {color:C.in, width:1.7, n:2400}); return a.svg(); };
  return stack(560, [[m.svg(),150],
    [wave('u_{PM}(t)', t=>Math.cos(TAU*fc*t + 2.5*msg(t))),170],
    [wave('u_{FM}(t)', t=>Math.cos(TAU*(fc*t + 2.2*MSG_INT(t)))),170]]);
}
/* a square message and its integral, then its PM wave and its FM wave */
function figLink(){
  P.hOverride = null;
  const fc = 4;
  const m = P.Axes(PAN(150, {xr:[0,4],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'m(t)',xstep:1,ystep:1}));
  m.curve(sq, {color:C.in, width:2.4, n:1600});
  m.curve(t=>2*tri(t)-1, {color:C.mid, width:1.8, dash:'6 4', n:800});
  m.note(0.55, -0.72, '\\textstyle\\int m', {tex:true, color:C.mid, fs:14});
  const pm = P.Axes(PAN(170, {xr:[0,4],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'u_{PM}(t)',xstep:1,ystep:1}));
  pm.curve(t=>Math.cos(TAU*fc*t + Math.PI/2*sq(t)), {color:C.in, width:1.7, n:2400});
  const fm = P.Axes(PAN(170, {xr:[0,4],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'u_{FM}(t)',xstep:1,ystep:1}));
  fm.curve(t=>Math.cos(TAU*fc*t + Math.PI*(2*tri(t)-1)), {color:C.in, width:1.7, n:2400});
  return stack(560, [[m.svg(),150],[pm.svg(),170],[fm.svg(),170]]);
}
/* f_i(t) of a carrier at 100 kHz under a 1 kHz tone, Delta f = 4 kHz */
function figDev(){
  const df = 4, fc = 100;
  const a = P.Axes(SZ({xr:[0,3],yr:[88,112],xlabel:'t\\;(\\text{ms})',ylabel:'f_i(t)\\;(\\text{kHz})',xstep:1,ystep:4}));
  a.hline(fc, {color:C.muted});
  a.hline(fc+df, {color:C.h, dash:'5 4', opacity:0.9}); a.hline(fc-df, {color:C.h, dash:'5 4', opacity:0.9});
  a.curve(t=>fc + df*Math.cos(TAU*t), {color:C.mid, width:2.6, n:600});
  a.note(2.62, fc+df+0.7, 'f_c+\\Delta f_{\\max}', {tex:true, anchor:'middle', color:C.h, fs:14});
  a.note(2.62, fc-df-1.9, 'f_c-\\Delta f_{\\max}', {tex:true, anchor:'middle', color:C.h, fs:14});
  a.note(0.06, fc+0.7, 'f_c', {tex:true, color:C.muted, fs:14});
  return a.svg();
}
/* a 1 V tone at 1 kHz; its PM phase (k_p = 2 rad/V) and FM phase (k_f = 2 kHz/V) */
function figTone(){
  P.hOverride = null;
  const top = P.Axes(PAN(170, {xr:[0,2],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'m(t)\\;(\\text{V})',xstep:0.5,ystep:1}));
  top.curve(t=>Math.cos(TAU*t), {color:C.in, width:2.4, n:400});
  const bot = P.Axes(PAN(210, {xr:[0,2],yr:[-2.8,2.8],xlabel:'t\\;(\\text{ms})',ylabel:'\\phi(t)\\;(\\text{rad})',xstep:0.5,ystep:1}));
  bot.curve(t=>2*Math.cos(TAU*t), {color:C.mid, width:2.4, n:400});
  bot.note(0.04, 2.35, '\\phi_{PM}', {tex:true, color:C.mid, fs:14});
  bot.curve(t=>2*Math.sin(TAU*t), {color:C.mid, width:2.4, dash:'7 5', n:400});
  bot.note(0.3, 2.35, '\\phi_{FM}', {tex:true, color:C.mid, fs:14});
  return stack(560, [[top.svg(),170],[bot.svg(),210]]);
}
/* the two phases for a tone frequency f_m in kHz */
function figIndex(fm){
  const a = P.Axes(SZ({xr:[0,2],yr:[-4.6,4.6],xlabel:'t\\;(\\text{ms})',ylabel:'\\phi(t)\\;(\\text{rad})',xstep:0.5,ystep:2}));
  a.curve(t=>2*Math.cos(TAU*fm*t), {color:C.mid, width:2.4, n:800});
  a.curve(t=>2/fm*Math.sin(TAU*fm*t), {color:C.mid, width:2.4, dash:'7 5', n:800});
  return a.svg();
}
/* Example 4.1: m(t) = cos(6000 pi t) + 4 sin(3000 pi t), t in ms */
const exM = t => Math.cos(TAU*3*t) + 4*Math.sin(TAU*1.5*t);
function figExFmA(){
  const a = P.Axes(SZ({xr:[0,4/3],yr:[-6,4.5],xlabel:'t\\;(\\text{ms})',ylabel:'m(t)\\;(\\text{V})',xticksOverride:[0,0.5,1],ystep:2}));
  a.hline(-5, {color:C.err, dash:'5 4'}); a.hline(3, {color:C.muted});
  a.curve(exM, {color:C.in, width:2.6, n:800});
  a.point(0.5, -5, {color:C.err, r:5}); a.point(1/6, 3, {color:C.in, r:5});
  a.note(0.56, -5.55, '-5', {tex:true, color:C.err, fs:14});
  a.note(0.23, 3.45, '3', {tex:true, color:C.in, fs:14});
  return a.svg();
}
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
function figExFmC(){
  const a = P.Axes(SZ({xr:[0,4/3],yr:[-7.5,8.5],xlabel:'t\\;(\\text{ms})',ylabel:'f_i-f_c\\;(\\text{kHz})',
    xticksOverride:[0,0.5,1],yticksOverride:[-6,-3,0,3,6]}));
  a.hline(-6, {color:C.h, dash:'5 4'}); a.hline(6, {color:C.h, dash:'5 4'});
  a.curve(t=>1.2*exM(t), {color:C.mid, width:2.6, n:800});
  a.note(1.3, 6.8, '+\\Delta f_{\\max}', {tex:true, anchor:'end', color:C.h, fs:14});
  a.note(1.3, -7.2, '-\\Delta f_{\\max}', {tex:true, anchor:'end', color:C.h, fs:14});
  return a.svg();
}
/* phasors against the carrier at 2 pi f_m t = 50 degrees: AM (f = 0), narrowband angle (f = 1) */
function figPhasor(f){
  const th = 50*Math.PI/180, b = 0.42;
  const a = P.Axes(SZ({xr:[-0.25,1.45],yr:[-0.56,0.56],xlabel:'\\text{in phase}',ylabel:'\\text{quadrature}',
    xticksOverride:[1],yticksOverride:[-0.5,0.5],grid:false}));
  if(f===1){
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
/* Example 4.2: phi(t) = 0.25 sin(3000 pi t) and the three lines near 500 kHz */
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
const GAL_ANGLE = [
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
];

/* ---- 3.2 angle modulation by a tone -------------------------------------- */
/* the coefficients c_n = J_n(2) of exp(j 2 sin(2 pi f_m t)) */
function figExpSeries(){
  const a = P.Axes(SZ({xr:[-6.5,6.5],yr:[-0.75,0.75],xlabel:'n',ylabel:'c_n=J_n(2)',xstep:1,ystep:0.25}));
  const pts = []; for(let n=-6;n<=6;n++) pts.push([n, besselJ(n, 2)]);
  a.stem(pts, {color:C.mid});
  return a.svg();
}
/* the positive-frequency spectrum, A_c = 1, f_c = 100 kHz, f_m = 5 kHz, weights J_n(beta)/2 */
function figLines(b){
  const fc = 100, fm = 5;
  const a = P.Axes(SZ({xr:[42,158],yr:[-0.32,0.62],xlabel:'f\\;(\\text{kHz})',ylabel:'U(f),\\;f>0',
    xticksOverride:[50,75,100,125,150],yticksOverride:[-0.25,0,0.25,0.5]}));
  for(let n=-11;n<=11;n++){ const w = besselJ(n, b)/2;
    if(Math.abs(w) > 0.002) a.impulse(fc + n*fm, w, {color:n ? C.in : C.mid, label:false}); }
  return a.svg();
}
/* J_0 to J_4 against beta, the two first zeros of J_0 marked */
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
/* the carrier share J_0^2 and the sideband share 1 - J_0^2 */
function figPower(){
  const a = P.Axes(SZ({xr:[0,8],yr:[0,1.12],xlabel:'\\beta',ylabel:'\\text{share of }P_u',xstep:1,ystep:0.25}));
  a.curve(x=>besselJ(0,x)**2, {color:C.mid, width:2.6, n:500});
  a.curve(x=>1 - besselJ(0,x)**2, {color:C.in, width:2.6, n:500});
  a.note(2.6, 0.3, 'J_0^2(\\beta)\\;\\text{carrier}', {tex:true, color:C.mid, fs:14});
  a.note(1.25, 1.04, '1-J_0^2(\\beta)\\;\\text{sidebands}', {tex:true, color:C.in, fs:14});
  [2.405, 5.520].forEach(z=>a.point(z, 0, {color:C.err, r:5}));
  return a.svg();
}
/* |J_n(beta)| against n, the band |n| <= beta + 1 and the power inside it */
function figCarson(b){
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
/* Example 4.3: 50 J_n(1.5) at f_c + 5n kHz */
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
/* Carson's band for a tone: f = 0 beta 4 at 1 kHz, f = 1 FM at 2 kHz, f = 2 PM at 2 kHz */
function figFmPm(f){
  const [b, fm] = [[4,1],[2,2],[4,2]][f];
  const a = P.Axes(SZ({xr:[-16,16],yr:[0,0.72],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'|J_n(\\beta)|',xstep:4,yticksOverride:[]}));
  const pts = []; for(let n=-15;n<=15;n++) if(Math.abs(n*fm) <= 16) pts.push([n*fm, Math.abs(besselJ(n, b))]);
  a.stem(pts, {color:C.in});
  const B = (b+1)*fm;
  a.span(-B, B, 0.64, 'B_c='+(2*B)+'\\;\\text{kHz}', {tex:true, color:C.h});
  return a.svg();
}
const GAL_BESSEL = [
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
];

/* ---- 3.3 angle modulation by an arbitrary message ------------------------ */
/* FM by two tones, phi = 4 sin(2 pi 1k t) + sin(2 pi 3k t): the line at f_c + k kHz
   collects J_m(4) J_n(1) over m + 3n = k; Carson's band is +-10 kHz */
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
/* Carson's band in units of W against beta, the AM band 2W, two services marked */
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
/* Example 4.4: m(t) = 6 cos^2(2000 pi t) = 3 + 3 cos(4000 pi t), k_f = 1000 Hz/V */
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
/* Example 4.5: a square wave of period 1 ms, Delta f = 4 kHz, its triangular phase */
function figSquareA(){
  P.hOverride = null;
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
/* its complex envelope exp(j phi) over one period, t in ms */
function figSquareEnv(){
  const a = P.Axes(SZ({xr:[0,1],yr:[-1.45,1.45],xlabel:'t\\;(\\text{ms})',ylabel:'e^{j\\phi(t)}',xstep:0.25,yticksOverride:[-1,1]}));
  a.curve(t=>Math.cos(TAU*4*t), {color:C.in, width:2.4, n:600});
  a.curve(t=>(t < 0.5 ? 1 : -1)*Math.sin(TAU*4*t), {color:C.mid, width:2.2, dash:'7 5', n:600});
  a.note(0.02, 1.3, '\\mathrm{Re}', {tex:true, color:C.in, fs:14});
  a.note(0.16, 1.3, '\\mathrm{Im}', {tex:true, color:C.mid, fs:14});
  return a.svg();
}
/* |c_n|^2 of exp(j phi) by a Riemann sum over one period, lines at f_c + n kHz */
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
function bandPanel(xr, ch, bc, unit, xt){
  const a = P.Axes(EXO({xr, yr:[0,1.25], xlabel:'f-f_c\\;(\\text{'+unit+'})', ylabel:'\\text{band}', xticksOverride:xt, yticksOverride:[]}));
  if(ch) a.rect(-ch/2, 0, ch/2, 1.05, {stroke:C.h, width:2, dash:'6 4'});
  a.rect(-bc/2, 0, bc/2, 0.8, {fill:C.dec.in, stroke:C.in, width:2});
  return a;
}
const GAL_CARSON = [
  [()=>bandPanel([-50,50], 0, 80, 'kHz', [-40,0,40]).svg(),
    'Analog television sound used FM with $\\Delta f_{\\max}=25$ kHz and $W=15$ kHz. Carson gives $2(25+15)=80$ kHz.'],
  [()=>bandPanel([-20,20], 30, 30, 'kHz', [-15,0,15]).svg(),
    'An analog cellular voice channel was $30$ kHz wide, with $\\Delta f_{\\max}=12$ kHz and $W=3$ kHz. Carson gives exactly $2(12+3)=30$ kHz.'],
  [()=>bandPanel([-16,16], 25, 16, 'kHz', [-12.5,-8,0,8,12.5]).svg(),
    'A land-mobile radio in a $25$ kHz channel uses $\\Delta f_{\\max}=5$ kHz for voice up to $3$ kHz. Carson gives $16$ kHz, with room left as a guard.'],
  [()=>bandPanel([-130,130], 0, 200, 'MHz', [-100,0,100]).svg(),
    'A radar altimeter sweeps $\\pm100$ MHz a thousand times a second. Here $\\beta=10^5$, so $B_c\\approx2\\Delta f_{\\max}=200$ MHz: the sweep itself.']
];

/* ---- 3.4 modulators and demodulators ------------------------------------- */
/* the varactor VCO, f_c = 10 MHz, C_0 = 100 pF, k_0 = 0.5 pF/V, f in kHz */
const VCO = { fc:10e3, C0:100, k0:0.5 };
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
/* indirect FM: the block diagram, then the band after each stage */
function figIndirect(){
  P.hOverride = null;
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
  ax.impulse(4, 0.9, {color:C.mid, label:false});
  [-0.6, 0.6].forEach(d=>ax.impulse(4+d, 0.18, {color:C.in, label:false}));
  ax.note(4, 1.06, 'f_c', {tex:true, anchor:'middle', color:C.muted, fs:14});
  [[24,'nf_c'],[14,'nf_c-f_{LO}']].forEach(([c, lab])=>{
    for(let k=-4;k<=4;k++) ax.impulse(c+0.6*k, 0.75*Math.abs(besselJ(k, 2.4))+0.02, {color:C.in, label:false});
    ax.note(c, 1.06, lab, {tex:true, anchor:'middle', color:C.muted, fs:14});
  });
  return stack(560, [[blk,150],[ax.svg(),230]]);
}
/* Example 4.6: the Armstrong chain with its numbers */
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
/* the index of each tone before (25/f_m) and after (75000/f_m) the multiplier, in decades */
function figArmB(){
  P.hOverride = null;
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
/* Example 4.7: the lines of s about 1.5 MHz (f = 0) and of y about 3 MHz (f = 1) */
function figDblA(f){
  const A = f ? 16 : 4, b = f ? 3 : 1.5, K = f ? 6 : 4;
  const a = P.Axes(SZ({xr:[-33,33],yr:f ? [-6.5,9.2] : [-3.2,3.6],xlabel:f ? 'f-3\\;\\text{MHz}\\;(\\text{kHz})' : 'f-1.5\\;\\text{MHz}\\;(\\text{kHz})',
    ylabel:'\\text{line amplitude (V)}', xticksOverride:[-30,-20,-10,0,10,20,30], yticksOverride:[]}));
  for(let n=-K;n<=K;n++){ const j = A*besselJ(n, b);
    if(Math.abs(j) > 0.04) a.impulse(5*n, j, {color:n ? C.in : C.mid, labelText:Math.abs(j).toFixed(2), label:n>0 && Math.abs(j)>0.5}); }
  const j0 = A*besselJ(0, b);
  a.note(-0.9, j0/2, '('+Math.abs(j0).toFixed(2)+')', {tex:true, anchor:'end', color:C.mid, fs:14});
  return a.svg();
}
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
/* FM to AM: a straight-line |H(f)|, then a differentiator output and its envelope f_i/f_c */
function figDisc(){
  P.hOverride = null;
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
/* two tuned circuits at f_c +- 1.5 b and their difference, f in units of b */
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
/* the phase-locked loop and its linear model */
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
/* the steady-state v(t) for a 1 kHz tone, k_f/k_v = 3, against 3 m(t), loop gain K in kHz */
function figPllOut(K){
  const fm = 1, g = 1/Math.sqrt(1 + (fm/K)**2), ph = Math.atan(fm/K);
  const a = P.Axes(SZ({xr:[0,3],yr:[-4.2,4.2],xlabel:'t\\;(\\text{ms})',ylabel:'v(t)\\;(\\text{V})',xstep:0.5,yticksOverride:[-3,3]}));
  a.curve(t=>3*Math.cos(TAU*fm*t), {color:C.in, width:2, dash:'7 5', n:600});
  a.curve(t=>3*g*Math.cos(TAU*fm*t - ph), {color:C.out, width:2.8, n:600});
  a.note(0.05, 3.75, K===1 ? 'K=1\\;\\text{kHz}:\\ \\text{gain }0.71' : 'K=20\\;\\text{kHz}:\\ \\text{gain }1.00', {tex:true, color:C.out, fs:14});
  return a.svg();
}
const GAL_MOD = [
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
];

/* ---- 3.5 FM radio broadcasting ------------------------------------------- */
/* six neighbouring 200 kHz channels, each holding a 180 kHz Carson band */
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
/* the superheterodyne FM receiver */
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
/* Example 4.8: the band, the station, the oscillator, the image and the IF, in MHz */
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
/* the limiter: an FM wave with a ripple, its sign, and the bandpass output */
function figLimiter(){
  P.hOverride = null;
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
/* the stereo composite baseband */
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
/* the stereo decoder */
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
/* Example 4.9: the composite of m_L = cos(2 pi 2k t), m_R = cos(2 pi 5k t), pilot 0.2 */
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
/* the decoder outputs L and R over 1 ms */
function figExStB(){
  const mL = t => Math.cos(TAU*2*t), mR = t => Math.cos(TAU*5*t);
  const a = P.Axes(SZ({xr:[0,1],yr:[-2.5,2.9],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{outputs}',
    xticksOverride:[],yticksOverride:[-2,-1,1,2]}));
  a.curve(mL, {color:C.out, width:2.6, n:500}); a.curve(mR, {color:C.in, width:2.2, dash:'7 5', n:500});
  a.note(0.02, 2.5, 'L(t)=\\cos(2\\pi\\,2000\\,t)', {tex:true, color:C.out, fs:14});
  a.note(0.98, 2.5, 'R(t)=\\cos(2\\pi\\,5000\\,t)', {tex:true, anchor:'end', color:C.in, fs:14});
  return a.svg();
}
const GAL_FM = [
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
];

/* ---- 3.6 summary: one tone sent three ways -------------------------------- */
/* f = 0 AM with a = 0.5, f = 1 FM with beta = 0.2, f = 2 FM with beta = 5; f_m = 5 kHz */
function figFmFamily(f){
  const fm = 5;
  const ax = P.Axes(SZ({xr:[-45,45],yr:[-0.55,1.35],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'\\text{line amplitude}',
    xticksOverride:[-30,-15,0,15,30],yticksOverride:[-0.5,0.5,1]}));
  let L;
  if(f===0) L = [[0,1],[-fm,0.25],[fm,0.25]];
  else { const b = f===1 ? 0.2 : 5, N = f===1 ? 1 : 8;
    L = []; for(let n=-N;n<=N;n++) L.push([n*fm, besselJ(n, b)]); }
  L.forEach(([x,w])=>{ if(Math.abs(w)>0.004) ax.impulse(x, w, {color:C.in, label:false}); });
  const bw = [[-fm,fm,'2W'],[-fm,fm,'2W'],[-30,30,'B_c=60\\;\\text{kHz}']][f];
  ax.span(bw[0], bw[1], 1.2, bw[2], {tex:true, color:C.h});
  return ax.svg();
}

window.C3 = [

/* ================= CHAPTER 4 ================= */
{t:'h1', num:'CHAPTER 4', text:'Angle modulation'},
{t:'p', lead:true, text:'The message changes the frequency or the phase of a carrier. The amplitude stays fixed.'},
{t:'p', text:'Two results carry through the chapter. In FM the instantaneous frequency is $f_c+k_fm(t)$. A tone gives an infinite set of lines at $f_c+nf_m$, and Carson\'s rule gives the band that holds nearly all the power.'},
{t:'p', text:'The power is $A_c^2/2$ whatever the message. The receiver reads the frequency, so a limiter can remove noise on the amplitude.'},
{t:'fig', svg:()=>narrow(figOpen(),64), cap:'A message $m(t)$, the FM wave it makes on a $4$ kHz carrier, and its instantaneous frequency $f_i(t)=4+2.2\\,m(t)$ kHz. The amplitude of the wave never changes.', short:'A message, its FM wave and its instantaneous frequency.'},

/* ---------------------------------------------------------------- 4.1 */
{t:'h2', num:'4.1', text:'Representation of FM and PM'},

{t:'h3', text:'The angle of a carrier'},
{t:'p', text:'An <b>angle-modulated</b> wave keeps its amplitude fixed and carries the message in its angle. The <b>total angle</b> $\\theta(t)$ is the carrier term $2\\pi f_ct$ plus a <b>phase</b> $\\phi(t)$ that the message moves.'},
{t:'eqbox', cap:'The angle-modulated wave', tex:'u(t)=A_c\\cos\\theta(t),\\qquad\\theta(t)=2\\pi f_ct+\\phi(t)',
 after:'The amplitude $A_c$ is fixed. The message moves only the phase $\\phi(t)$.'},
{t:'p', text:'A carrier turns its angle by $2\\pi$ in each cycle. At $f$ cycles a second the angle grows at $2\\pi f$ radians a second. So the rate of growth of the angle, divided by $2\\pi$, is a frequency.'},
{t:'eqbox', cap:'Step 1 · Define the instantaneous frequency', tex:'f_i(t)=\\frac{1}{2\\pi}\\,\\frac{\\mathrm{d}\\theta(t)}{\\mathrm{d}t}',
 after:'For the bare carrier, $\\theta=2\\pi f_ct$ and the definition gives $f_i=f_c$.'},
{t:'p', text:'Now put in the total angle and differentiate it term by term.'},
{t:'eqbox', cap:'Step 2 · Differentiate the angle', tex:'\\begin{aligned}f_i(t)&=\\frac{1}{2\\pi}\\Big(2\\pi f_c+\\frac{\\mathrm{d}\\phi(t)}{\\mathrm{d}t}\\Big)\\\\&=f_c+\\frac{1}{2\\pi}\\,\\frac{\\mathrm{d}\\phi(t)}{\\mathrm{d}t}\\end{aligned}',
 after:'The derivative of $2\\pi f_ct$ is $2\\pi f_c$, and the factor $\\tfrac{1}{2\\pi}$ cancels its $2\\pi$. A rising phase adds frequency. A falling phase removes it.'},
{t:'fig', svg:()=>narrow(figAngle(),64), cap:'An angle-modulated wave with $f_c=4$ kHz, its phase $\\phi(t)$ and its instantaneous frequency $f_i(t)$. The cycles bunch up where $f_i$ is high.', short:'An angle-modulated wave, its phase and its instantaneous frequency.'},
{t:'p', text:'For example, the phase $\\phi(t)=2\\pi(50)\\,t$ rad grows at a steady rate. Step 2 gives $f_i-f_c=\\tfrac{1}{2\\pi}\\cdot2\\pi(50)=50$ Hz. A steadily growing phase is a fixed frequency offset.'},

{t:'h3', text:'Phase and frequency modulation'},
{t:'p', text:'Two rules tie the angle to the message $m(t)$. In <b>phase modulation</b> (PM) the phase follows the message. In <b>frequency modulation</b> (FM) the frequency offset $f_i-f_c$ follows it.'},
{t:'eqbox', cap:'PM and FM', tex:'\\begin{aligned}\\text{PM:}\\quad\\phi(t)&=k_p\\,m(t)\\\\\\text{FM:}\\quad f_i(t)-f_c&=k_f\\,m(t)\\end{aligned}',
 after:'The <b>phase deviation constant</b> $k_p$ is in rad/V. The <b>frequency deviation constant</b> $k_f$ is in Hz/V.'},
{t:'p', text:'The FM rule fixes the frequency, not the phase. To write the wave, solve it for $\\phi(t)$. Put the FM rule into Step 2 of the instantaneous frequency.'},
{t:'eqbox', cap:'Step · Solve the FM rule for the phase', tex:'\\begin{aligned}\\frac{1}{2\\pi}\\,\\frac{\\mathrm{d}\\phi(t)}{\\mathrm{d}t}&=k_f\\,m(t)\\\\\\frac{\\mathrm{d}\\phi(t)}{\\mathrm{d}t}&=2\\pi k_f\\,m(t)\\\\\\phi(t)&=2\\pi k_f\\int_{-\\infty}^{t}m(\\tau)\\,\\mathrm{d}\\tau\\end{aligned}',
 after:'Subtract $f_c$ from both sides of $f_i=f_c+\\tfrac{1}{2\\pi}\\phi\'(t)$, multiply by $2\\pi$, then integrate both sides up to $t$. The phase of an FM wave is the running integral of the message.'},
{t:'eqbox', cap:'The two waves', tex:'\\begin{aligned}u_{PM}(t)&=A_c\\cos\\big(2\\pi f_ct+k_p\\,m(t)\\big)\\\\u_{FM}(t)&=A_c\\cos\\Big(2\\pi f_ct+2\\pi k_f\\int_{-\\infty}^{t}m(\\tau)\\,\\mathrm{d}\\tau\\Big)\\end{aligned}'},
{t:'fig', svg:()=>narrow(figPmFm(),64), cap:'One message on a carrier at $f_c=4$ kHz: the message, the PM wave with $k_p=2.5$ rad, and the FM wave with $k_f=2.2$ kHz. The dashed wave is the bare carrier.', short:'A message, its PM wave and its FM wave.'},
{t:'p', text:'For example, take FM with $k_f=100$ Hz/V and a message of $2$ V from $t=0$ on. For $t>0$, $f_i-f_c=k_fm(t)=100\\times2=200$ Hz. The phase then grows by $2\\pi(200)$ rad each second.'},

{t:'h3', text:'FM and PM as one family'},
{t:'p', text:'PM and FM differ only in how the phase is made from the message. Put the two phases side by side.'},
{t:'eqbox', cap:'Step 1 · Write both phases', tex:'\\phi(t)=\\begin{cases}k_p\\,m(t),&\\text{PM}\\\\[2pt]2\\pi k_f\\displaystyle\\int_{-\\infty}^{t}m(\\tau)\\,\\mathrm{d}\\tau,&\\text{FM}\\end{cases}',
 after:'The only difference is the integral.'},
{t:'p', text:'The frequency offset is the slope of the phase divided by $2\\pi$. So differentiate both phases.'},
{t:'eqbox', cap:'Step 2 · Differentiate both', tex:'\\frac{\\mathrm{d}\\phi(t)}{\\mathrm{d}t}=\\begin{cases}k_p\\,\\dfrac{\\mathrm{d}m(t)}{\\mathrm{d}t},&\\text{PM}\\\\[4pt]2\\pi k_f\\,m(t),&\\text{FM}\\end{cases}',
 after:'The derivative of a running integral is its integrand. The frequency offset of a PM wave follows the slope of the message, not the message.'},
{t:'box', kind:'warn', hd:'Two routes', html:'FM of $m(t)$ is PM of $\\int m$: put an integrator before a phase modulator. PM of $m(t)$ is FM of $m\'(t)$: put a differentiator before a frequency modulator.'},
{t:'fig', svg:()=>narrow(figLink(),64), cap:'A square message on $f_c=4$ kHz, with its integral (dashed triangle, scaled to the same height). PM with $k_p=\\pi/2$ jumps the phase by $\\pi$ at each edge. FM switches between two frequencies.', short:'A square message, its PM wave and its FM wave.'},
{t:'p', text:'For example, a triangle message drives a phase modulator. Step 2 gives $f_i-f_c=\\tfrac{k_p}{2\\pi}\\,m\'(t)$. The slope of a triangle is a square wave, so $f_i(t)$ is a square wave.'},

{t:'h3', text:'Deviation and the modulation index'},
{t:'p', text:'Two numbers say how far the angle moves. The <b>peak phase deviation</b> $\\Delta\\phi_{\\max}$ is the largest value of $|\\phi(t)|$ in PM. The <b>peak frequency deviation</b> $\\Delta f_{\\max}$ is the largest value of $|f_i(t)-f_c|$ in FM.'},
{t:'p', text:'Both rules multiply $m(t)$ by a constant. So each peak is the constant times the largest magnitude of the message.'},
{t:'eqbox', cap:'Peak deviations', tex:'\\begin{aligned}\\Delta\\phi_{\\max}&=k_p\\max|m(t)|\\\\\\Delta f_{\\max}&=k_f\\max|m(t)|\\end{aligned}'},
{t:'p', text:'A <b>modulation index</b> measures the deviation against a reference. In PM it is the peak phase deviation itself. In FM it compares how far the frequency moves with how fast the message changes, measured by its bandwidth $W$.'},
{t:'eqbox', cap:'Modulation indices', tex:'\\beta_p=\\Delta\\phi_{\\max},\\qquad\\beta_f=\\frac{\\Delta f_{\\max}}{W}',
 after:'$W$ is the bandwidth of the message. Both indices have no unit.'},
{t:'fig', svg:()=>narrow(figDev(),60), cap:'The instantaneous frequency of a carrier at $100$ kHz under a $1$ kHz tone, with $\\Delta f_{\\max}=4$ kHz. The amber lines mark how far it swings.', short:'Peak frequency deviation.'},
{t:'box', kind:'err', hd:'Common error', html:'Use $\\max|m(t)|$, not the largest positive value. A message that reaches $3$ V and $-5$ V has $\\max|m(t)|=5$ V.'},
{t:'p', text:'For example, take FM with $k_f=4$ kHz/V and a message of peak magnitude $2$ V and bandwidth $W=2$ kHz. Then $\\Delta f_{\\max}=4\\times2=8$ kHz, so $\\beta_f=8/2=4$.'},

{t:'h3', text:'A tone in PM and FM'},
{t:'p', text:'A single tone $m(t)=a\\cos(2\\pi f_mt)$ shows how the two schemes differ. Put the tone into each phase rule in turn.'},
{t:'eqbox', cap:'Step 1 · PM: substitute the tone', tex:'\\phi(t)=k_p\\,m(t)=k_pa\\cos(2\\pi f_mt)'},
{t:'eqbox', cap:'Step 2 · FM: substitute the tone', tex:'\\phi(t)=2\\pi k_f\\int^{t}a\\cos(2\\pi f_m\\tau)\\,\\mathrm{d}\\tau',
 after:'Take the antiderivative with no constant. A constant only turns the carrier by a fixed angle.'},
{t:'eqbox', cap:'Step 3 · Integrate and simplify', tex:'\\begin{aligned}\\phi(t)&=2\\pi k_fa\\,\\frac{\\sin(2\\pi f_mt)}{2\\pi f_m}\\\\&=\\frac{k_fa}{f_m}\\,\\sin(2\\pi f_mt)\\end{aligned}',
 after:'The antiderivative of $\\cos(2\\pi f_m\\tau)$ is $\\sin(2\\pi f_m\\tau)/(2\\pi f_m)$. The factors $2\\pi$ cancel.'},
{t:'p', text:'Each phase is a sinusoid at $f_m$. Its peak is the modulation index of the tone.'},
{t:'eqbox', cap:'Step 4 · Name the peak phase', tex:'\\beta_p=k_pa,\\qquad\\beta_f=\\frac{k_fa}{f_m}',
 after:'In FM, $\\Delta f_{\\max}=k_fa$ and $W=f_m$. So $k_fa/f_m$ is $\\Delta f_{\\max}/W$, the FM index.'},
{t:'eqbox', cap:'Result · One form for both', tex:'u(t)=\\begin{cases}A_c\\cos\\big(2\\pi f_ct+\\beta_p\\cos(2\\pi f_mt)\\big),&\\text{PM}\\\\[2pt]A_c\\cos\\big(2\\pi f_ct+\\beta_f\\sin(2\\pi f_mt)\\big),&\\text{FM}\\end{cases}',
 after:'The two waves differ only in a cosine or a sine, a quarter period of delay. Section 4.2 treats both with one formula.'},
{t:'figrow', n:2, items:[
 {svg:()=>figTone(), cap:'A $1$ kHz tone of $1$ V, its PM phase with $k_p=2$ rad/V (solid) and its FM phase with $k_f=2$ kHz/V (dashed). The FM phase is a quarter period late.'},
 {svg:()=>figIndex(2), cap:'The same two phases for a $2$ kHz tone. The PM phase keeps its peak of $2$ rad. The FM phase falls to $k_fa/f_m=1$ rad.'}
]},
{t:'box', kind:'warn', hd:'The tone frequency', html:'Doubling $f_m$ leaves $\\beta_p$ unchanged and halves $\\beta_f$. In FM a faster tone has less time to push the phase before it turns back.'},
{t:'p', text:'For example, FM with $k_f=2$ kHz/V and the tone $1\\cdot\\cos(2\\pi\\,1000\\,t)$ V has a phase of peak $k_fa/f_m=2000\\times1/1000=2$ rad.'},
{t:'p', text:'With $k_f=3$ kHz/V and a $2$ V tone at $f_m=1.5$ kHz, the index is $\\beta_f=k_fa/f_m=3000\\times2/1500=4$.'},

{t:'ex', hd:'Example 4.1 — an FM wave from two tones', rows:[
 ['Given','$m(t)=\\cos(6000\\pi t)+4\\sin(3000\\pi t)$ V frequency-modulates a carrier of amplitude $50$ V at $f_c=2$ MHz, with $\\beta=2$.'],
 ['Find','The message bandwidth $W$, then $k_f$, $f_i(t)$, $\\Delta f_{\\max}$ and $u(t)$.'],
 ['Method','Write $m(t)$ in one variable and find $\\max|m(t)|$. Get $k_f$ from $\\beta=k_f\\max|m(t)|/W$. Then write $f_i(t)$ and $\\Delta f_{\\max}$, and integrate $m(t)$ for $\\phi(t)$ and $u(t)$.'],
 ['Step 1 · The message bandwidth','The frequency of each tone is its angular rate divided by $2\\pi$. $$\\begin{aligned}\\frac{6000\\pi}{2\\pi}&=3000\\ \\text{Hz}\\\\\\frac{3000\\pi}{2\\pi}&=1500\\ \\text{Hz}\\end{aligned}$$ The higher tone sets $W=3$ kHz.'],
 ['Step 2 · One variable','The double-angle formula $\\cos2x=1-2\\sin^2x$, with $x=3000\\pi t$, turns both tones into powers of $s=\\sin(3000\\pi t)$. $$\\begin{aligned}\\cos(6000\\pi t)&=1-2\\sin^2(3000\\pi t)\\\\m(t)&=1+4s-2s^2=g(s)\\end{aligned}$$ As $t$ runs, $s$ takes every value in $[-1,1]$.'],
 ['Step 3 · The extremes of $g$','The slope of $g$ is never negative on $[-1,1]$, so its extremes are at the two ends. $$\\begin{aligned}g\'(s)&=4-4s\\ge0\\quad\\text{for } s\\le1\\\\g(-1)&=1-4-2=-5\\\\g(1)&=1+4-2=3\\\\\\max|m(t)|&=\\max(5,3)=5\\ \\text{V}\\end{aligned}$$'],
 ['Step 4 · The deviation constant','Rearrange $\\beta=k_f\\max|m(t)|/W$ for $k_f$. $$\\begin{aligned}k_f&=\\frac{\\beta W}{\\max|m(t)|}\\\\&=\\frac{2\\times3000}{5}\\\\&=1200\\ \\text{Hz/V}\\end{aligned}$$'],
 ['Step 5 · Frequency and deviation','Use the FM rule $f_i=f_c+k_fm(t)$, then the peak deviation. $$\\begin{aligned}f_i(t)&=2\\times10^6+1200\\cos(6000\\pi t)\\\\&\\quad+4800\\sin(3000\\pi t)\\ \\text{Hz}\\\\\\Delta f_{\\max}&=k_f\\max|m(t)|\\\\&=1200\\times5=6\\ \\text{kHz}\\end{aligned}$$'],
 ['Step 6 · Integrate term by term','The antiderivative of $\\cos(bt)$ is $\\sin(bt)/b$, and that of $\\sin(bt)$ is $-\\cos(bt)/b$. The second gives the minus sign. $$\\begin{aligned}\\phi(t)&=2\\pi k_f\\int^{t}m(\\tau)\\,\\mathrm{d}\\tau\\\\&=2\\pi(1200)\\Big[\\frac{\\sin(6000\\pi t)}{6000\\pi}-\\frac{4\\cos(3000\\pi t)}{3000\\pi}\\Big]\\\\&=0.4\\sin(6000\\pi t)-3.2\\cos(3000\\pi t)\\end{aligned}$$ The coefficients are $2400\\pi/6000\\pi=0.4$ and $9600\\pi/3000\\pi=3.2$.'],
 ['Solution','$W=3$ kHz, $k_f=1200$ Hz/V and $\\Delta f_{\\max}=6$ kHz. $$u(t)=50\\cos\\big(2\\pi\\cdot2\\times10^6t+0.4\\sin(6000\\pi t)-3.2\\cos(3000\\pi t)\\big)$$'],
 ['Check','Differentiate the phase and divide by $2\\pi$. $$\\begin{aligned}\\frac{\\phi\'(t)}{2\\pi}&=\\frac{2400\\pi\\cos(6000\\pi t)+9600\\pi\\sin(3000\\pi t)}{2\\pi}\\\\&=1200\\big[\\cos(6000\\pi t)+4\\sin(3000\\pi t)\\big]\\end{aligned}$$ This is $k_fm(t)$. Also $\\Delta f_{\\max}/W=6/3=2=\\beta$.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExFmA(), cap:'Example 4.1: the message over two of its periods. It reaches $3$ V at its highest and $-5$ V at its lowest.'},
 {svg:()=>figExFmB(), cap:'Example 4.1: $g(s)=1+4s-2s^2$ on $-1\\le s\\le1$. It rises over the whole interval, so its extremes are at the two ends.'}
]},
{t:'fig', svg:()=>narrow(figExFmC(),60), cap:'Example 4.1: $f_i(t)-f_c=1200\\,m(t)$ Hz. It reaches $-6$ kHz, the peak deviation, and only $+3.6$ kHz on the other side.', short:'Example 4.1: the frequency deviation.'},
{t:'box', kind:'err', hd:'Common error', html:'Find $\\max|m(t)|$ from the extremes of $m(t)$, not by adding the amplitudes $1+4$. The sum gives $5$ V here only because both tones reach their troughs together.'},

{t:'h3', text:'Narrowband angle modulation'},
{t:'p', text:'When the phase stays small, an angle-modulated wave looks like AM. First expand the cosine of the sum.'},
{t:'eqbox', cap:'Step 1 · Expand the cosine of a sum', tex:'u(t)=A_c\\cos(2\\pi f_ct)\\cos\\phi(t)-A_c\\sin(2\\pi f_ct)\\sin\\phi(t)',
 after:'Use $\\cos(x+y)=\\cos x\\cos y-\\sin x\\sin y$ with $x=2\\pi f_ct$ and $y=\\phi(t)$.'},
{t:'p', text:'Now let $|\\phi(t)|\\ll1$ for all $t$. Near zero, $\\cos\\phi\\approx1$ and $\\sin\\phi\\approx\\phi$, the first terms of their power series.'},
{t:'eqbox', cap:'Step 2 · Use a small angle', tex:'u(t)\\approx A_c\\cos(2\\pi f_ct)-A_c\\,\\phi(t)\\sin(2\\pi f_ct)',
 after:'This is <b>narrowband</b> angle modulation.'},
{t:'box', kind:'warn', hd:'Like AM', html:'The result is a carrier plus a DSB-SC wave, as in conventional AM. The difference is the carrier of the second term: a sine, not a cosine. Its bandwidth is about twice that of $\\phi(t)$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figPhasor(0), cap:'Conventional AM: the two sideband phasors (cyan) add along the carrier (violet), so the length of the sum changes.'},
 {svg:()=>figPhasor(1), cap:'Narrowband angle modulation: the sideband phasors add at right angles to the carrier, so the length barely changes.'}
]},
{t:'p', text:'For example, in narrowband PM, $\\phi(t)=k_pm(t)$ and $m(t)$ has bandwidth $W$. The term $\\phi(t)\\sin(2\\pi f_ct)$ is a DSB-SC wave of a signal of bandwidth $W$, so $u(t)$ occupies $2W$.'},

{t:'ex', hd:'Example 4.2 — a narrowband wave', rows:[
 ['Given','$s(t)=20\\cos\\big(2\\pi f_ct+0.5\\sin(1500\\pi t)\\cos(1500\\pi t)\\big)$ with $f_c=500$ kHz, read as FM.'],
 ['Find','The power, $\\Delta f_{\\max}$, the type of modulation, and the line spectrum.'],
 ['Method','The amplitude is fixed, so the power follows at once. A double-angle identity turns the phase into one sinusoid, whose index decides whether the small-angle form applies. A product-to-sum identity then gives the lines.'],
 ['Step 1 · Power and phase','The amplitude is $20$ whatever the phase. Then use $\\sin2x=2\\sin x\\cos x$ with $x=1500\\pi t$. $$\\begin{aligned}P&=\\frac{20^2}{2}=200\\ \\text{W}\\\\0.5\\sin x\\cos x&=0.25\\sin2x\\\\\\phi(t)&=0.25\\sin(3000\\pi t)\\end{aligned}$$ So $f_m=3000\\pi/2\\pi=1.5$ kHz and $\\beta=0.25$.'],
 ['Step 2 · Peak frequency deviation','Differentiate the phase and divide by $2\\pi$. $$\\begin{aligned}f_i(t)-f_c&=\\frac{1}{2\\pi}\\,\\frac{\\mathrm{d}\\phi}{\\mathrm{d}t}\\\\&=\\frac{0.25\\times3000\\pi}{2\\pi}\\cos(3000\\pi t)\\\\&=375\\cos(3000\\pi t)\\ \\text{Hz}\\\\\\Delta f_{\\max}&=375\\ \\text{Hz}=\\beta f_m\\end{aligned}$$ Since $\\beta=0.25\\ll1$, the wave is narrowband.'],
 ['Step 3 · Small-angle form','Use Step 2 of the narrowband form with $\\phi(t)=0.25\\sin(3000\\pi t)$. $$s(t)\\approx20\\cos(2\\pi f_ct)-20(0.25)\\sin(3000\\pi t)\\sin(2\\pi f_ct)$$'],
 ['Step 4 · Product to sum','Take $a=2\\pi f_ct$ and $b=3000\\pi t$, and use $\\sin a\\sin b=\\tfrac12[\\cos(a-b)-\\cos(a+b)]$. $$\\begin{aligned}-5\\sin a\\sin b&=-2.5\\cos(a-b)+2.5\\cos(a+b)\\\\s(t)&\\approx20\\cos(2\\pi f_ct)+2.5\\cos\\big(2\\pi(f_c+f_m)t\\big)\\\\&\\quad-2.5\\cos\\big(2\\pi(f_c-f_m)t\\big)\\end{aligned}$$ The upper sideband is $+2.5$ and the lower one is $-2.5$.'],
 ['Solution','$P=200$ W, $\\Delta f_{\\max}=375$ Hz, and the wave is narrowband FM. Its lines are $20$ at $500$ kHz, $2.5$ at $501.5$ kHz and $-2.5$ at $498.5$ kHz.'],
 ['Check','The three cosines have power $\\tfrac{20^2}{2}+2\\cdot\\tfrac{2.5^2}{2}=200+6.25=206.25$ W. The true power is $200$ W. The $3\\,\\%$ excess is the error of $\\sin\\phi\\approx\\phi$ and $\\cos\\phi\\approx1$.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExNbA(), cap:'Example 4.2: the phase $\\phi(t)=0.25\\sin(3000\\pi t)$ rad. It never leaves $\\pm0.25$ rad, so the small-angle form applies.'},
 {svg:()=>figExNbB(), cap:'Example 4.2: the amplitudes of the three cosines near $f_c=500$ kHz. The lower sideband has a negative sign.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Give the lower sideband a minus sign, not a plus sign. The product $-\\sin a\\sin b$ is $-\\tfrac12\\cos(a-b)+\\tfrac12\\cos(a+b)$.'},

{t:'h3', text:'Angle modulation around us'},
{t:'box', kind:'def', hd:'A frequency that follows a signal', html:'Each case keeps the amplitude fixed and moves the frequency. The instantaneous frequency $f_i(t)$ follows a slower signal.'},
{t:'box', kind:'def', hd:'Deviation and rate', html:'Two numbers describe each case: how far $f_i$ moves, $\\Delta f_{\\max}$, and how fast it moves, the message frequency.'},
...gallery(GAL_ANGLE),
{t:'box', kind:'warn', hd:'A small swing', html:'The swing is small next to the carrier. An FM station moves by $75$ kHz on a carrier near $100$ MHz.'},

/* ---------------------------------------------------------------- 4.2 */
{t:'h2', num:'4.2', text:'Angle modulation by a tone'},

{t:'h3', text:'A tone gives lines'},
{t:'p', text:'A tone makes the phase deviation periodic, and that makes its spectrum a set of lines. Take the FM form $u(t)=A_c\\cos\\big(2\\pi f_ct+\\beta\\sin(2\\pi f_mt)\\big)$, with $\\beta=\\beta_f$. For PM by a tone the angle holds a cosine instead. The same steps then give the coefficients $j^nJ_n(\\beta)$ (see the note under Step 2).'},
{t:'p', text:'First write the cosine as the real part of an exponential. Use $\\cos x=\\mathrm{Re}[e^{jx}]$ and $e^{j(x+y)}=e^{jx}e^{jy}$.'},
{t:'eqbox', cap:'Step 1 · Take the real part', tex:'\\begin{aligned}u(t)&=A_c\\cos\\big(2\\pi f_ct+\\beta\\sin(2\\pi f_mt)\\big)\\\\&=\\mathrm{Re}\\big[A_c\\,e^{j2\\pi f_ct}\\,e^{j\\beta\\sin(2\\pi f_mt)}\\big]\\end{aligned}'},
{t:'p', text:'The second exponential repeats every $T_m=1/f_m$, because $\\sin(2\\pi f_mt)$ does. A periodic signal has a Fourier series, with harmonics at $nf_m$.'},
{t:'eqbox', cap:'Step 2 · The exponential is periodic', tex:'e^{j\\beta\\sin(2\\pi f_mt)}=\\sum_{n=-\\infty}^{\\infty}c_n\\,e^{j2\\pi nf_mt}',
 after:'For PM, write $\\cos x=\\sin(x+\\pi/2)$. Each coefficient becomes $j^nJ_n(\\beta)$: the same magnitudes as for FM, with line $n$ turned by $n\\pi/2$.'},
{t:'p', text:'The analysis formula of the Fourier series gives each coefficient. Then substitute $u=2\\pi f_mt$. So $\\mathrm{d}u=2\\pi f_m\\,\\mathrm{d}t$, and the limits $0$ and $1/f_m$ become $0$ and $2\\pi$.'},
{t:'eqbox', cap:'Step 3 · The coefficients are Bessel functions', tex:'\\begin{aligned}c_n&=f_m\\int_0^{1/f_m}e^{j\\beta\\sin(2\\pi f_mt)}\\,e^{-j2\\pi nf_mt}\\,\\mathrm{d}t\\\\&=\\frac{1}{2\\pi}\\int_0^{2\\pi}e^{j(\\beta\\sin u-nu)}\\,\\mathrm{d}u\\\\&=J_n(\\beta)\\end{aligned}',
 after:'The factor $f_m$ times $\\mathrm{d}t=\\mathrm{d}u/(2\\pi f_m)$ leaves $\\tfrac{1}{2\\pi}$. The last integral defines the <b>Bessel function</b> $J_n(\\beta)$ of order $n$. It holds no $f_m$.'},
{t:'p', text:'Now put the series back into the wave. The exponentials multiply, so their frequencies add.'},
{t:'eqbox', cap:'Step 4 · Substitute the series', tex:'\\begin{aligned}u(t)&=\\mathrm{Re}\\Big[A_c\\sum_{n}J_n(\\beta)\\,e^{j2\\pi(f_c+nf_m)t}\\Big]\\\\&=\\sum_{n=-\\infty}^{\\infty}A_cJ_n(\\beta)\\cos\\big(2\\pi(f_c+nf_m)t\\big)\\end{aligned}',
 after:'$J_n(\\beta)$ is real, so the real part of each term is a cosine.'},
{t:'p', text:'A cosine of amplitude $A$ at $f_0$ has the transform $\\tfrac A2[\\delta(f-f_0)+\\delta(f+f_0)]$. Transform the sum term by term.'},
{t:'eqbox', cap:'Step 5 · Transform each cosine', tex:'U(f)=\\sum_{n=-\\infty}^{\\infty}\\frac{A_cJ_n(\\beta)}{2}\\big[\\delta(f-f_c-nf_m)+\\delta(f+f_c+nf_m)\\big]',
 after:'Each cosine gives two half-height impulses.'},
{t:'box', kind:'warn', hd:'Infinitely many lines', html:'One tone gives lines at $f_c+nf_m$ for every integer $n$, so the bandwidth is infinite. The lines die out beyond $|n|\\approx\\beta+1$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figExpSeries(), cap:'The coefficients $c_n=J_n(2)$ of $e^{j\\beta\\sin(2\\pi f_mt)}$ for $\\beta=2$. They do not depend on $f_m$.'},
 {svg:()=>figLines(2), cap:'The spectrum for $f>0$ with $A_c=1$, $f_c=100$ kHz, $f_m=5$ kHz and $\\beta=2$. Each impulse has weight $J_n(\\beta)/2$, and the carrier line is violet.'}
]},
{t:'p', text:'For example, let $f_m$ double while $\\beta$ stays. After the substitution, $c_n=J_n(\\beta)$ holds no $f_m$, so the coefficients do not change. Only the line spacing $f_m$ changes.'},
{t:'p', text:'With $A_c=10$ V, $\\beta=2$ and $J_3(2)=0.129$, the cosine at $f_c+3f_m$ has amplitude $A_cJ_3(2)=10\\times0.129=1.29$ V. On the two-sided spectrum it is an impulse of weight $0.645$.'},

{t:'h3', text:'Bessel functions'},
{t:'p', text:'Two properties of $J_n(\\beta)$ shape every line spectrum: a symmetry in the order $n$, and a simple form for a small $\\beta$. Both follow from the integral that defines $J_n$.'},
{t:'p', text:'For the symmetry, write $J_{-n}$ from the definition and substitute $u=\\pi-v$. Then $\\sin u=\\sin(\\pi-v)=\\sin v$ and $\\mathrm{d}u=-\\mathrm{d}v$, and the limits $0$ and $2\\pi$ become $\\pi$ and $-\\pi$.'},
{t:'eqbox', cap:'Step 1 · Symmetry in $n$', tex:'\\begin{aligned}J_{-n}(\\beta)&=\\frac{1}{2\\pi}\\int_0^{2\\pi}e^{j(\\beta\\sin u+nu)}\\,\\mathrm{d}u\\\\&=\\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi}e^{j(\\beta\\sin v+n\\pi-nv)}\\,\\mathrm{d}v\\\\&=e^{jn\\pi}\\,\\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi}e^{j(\\beta\\sin v-nv)}\\,\\mathrm{d}v\\\\&=(-1)^nJ_n(\\beta)\\end{aligned}',
 after:'Turning the limits round, from $\\pi\\to-\\pi$ to $-\\pi\\to\\pi$, cancels the minus sign of $\\mathrm{d}u$. The factor $e^{jn\\pi}=(-1)^n$ leaves the integral. The integrand has period $2\\pi$, so the integral over $[-\\pi,\\pi]$ is the one over $[0,2\\pi]$.'},
{t:'box', kind:'err', hd:'Common error', html:'Give the line at $f_c-f_m$ the sign of $J_{-1}=-J_1$, not of $J_1$. Every odd line below the carrier is negated.'},
{t:'p', text:'For a small index, keep the first two terms of the series $e^x=1+x+\\tfrac{x^2}{2}+\\cdots$, with $x=j\\beta\\sin u$.'},
{t:'eqbox', cap:'Step 2 · Small index', tex:'\\begin{aligned}e^{j\\beta\\sin u}&\\approx1+j\\beta\\sin u,\\qquad\\beta\\ll1\\\\J_0(\\beta)&\\approx\\frac{1}{2\\pi}\\int_0^{2\\pi}(1+j\\beta\\sin u)\\,\\mathrm{d}u=1\\\\J_1(\\beta)&\\approx\\frac{1}{2\\pi}\\int_0^{2\\pi}(1+j\\beta\\sin u)\\,e^{-ju}\\,\\mathrm{d}u\\\\&=\\frac{j\\beta}{2\\pi}\\int_0^{2\\pi}\\sin u\\,e^{-ju}\\,\\mathrm{d}u\\\\&=\\frac{j\\beta}{2\\pi}(-j\\pi)=\\frac{\\beta}{2}\\end{aligned}',
 after:'In $J_0$ the term $\\sin u$ integrates to zero over a period. In $J_1$ the constant term integrates $e^{-ju}$ over a period, which also gives $0$. The last integral is $\\int_0^{2\\pi}\\sin u\\cos u\\,\\mathrm{d}u-j\\int_0^{2\\pi}\\sin^2u\\,\\mathrm{d}u=0-j\\pi$.'},
{t:'eqbox', cap:'Step 3 · The general small-index form', tex:'J_n(\\beta)\\approx\\frac{\\beta^n}{2^n\\,n!},\\qquad\\beta\\ll1',
 after:'The term in $\\beta^n$ of the same series gives the general form. For $\\beta\\ll1$ only the carrier and the first pair of lines matter.'},
{t:'fig', svg:()=>narrow(figBessel(),60), cap:'The Bessel functions $J_0$ to $J_4$ against $\\beta$. $J_0$ starts at $1$ and the others at $0$. Each higher order rises later than the one before. The red points are the first two zeros of $J_0$, at $2.405$ and $5.520$.', short:'The Bessel functions $J_0$ to $J_4$.'},
{t:'p', text:'For example, take $\\beta=0.2$. The first sideband next to the carrier is about $J_1/J_0\\approx(\\beta/2)/1=0.1$ of it. The exact ratio is $0.0995/0.990=0.1005$.'},

{t:'h3', text:'The power stays the same'},
{t:'p', text:'The amplitude of an angle-modulated wave never changes, so its power cannot depend on the message. The line spectrum gives the same result in a second way.'},
{t:'p', text:'The cosines of Step 4 have different frequencies, so their powers add. A cosine of amplitude $A$ has power $A^2/2$.'},
{t:'eqbox', cap:'Step 1 · Add the line powers', tex:'P_u=\\sum_{n=-\\infty}^{\\infty}\\frac{\\big(A_cJ_n(\\beta)\\big)^2}{2}=\\frac{A_c^2}{2}\\sum_{n=-\\infty}^{\\infty}J_n^2(\\beta)'},
{t:'p', text:'The sum $\\sum_nJ_n^2(\\beta)$ is $\\sum_n|c_n|^2$ for the periodic exponential of Step 2. Parseval\'s relation sets that sum equal to the mean of the squared magnitude over one period.'},
{t:'eqbox', cap:'Step 2 · Parseval for the exponential', tex:'\\begin{aligned}\\sum_{n}|c_n|^2&=\\frac{1}{T_m}\\int_0^{T_m}\\big|e^{j\\beta\\sin(2\\pi f_mt)}\\big|^2\\,\\mathrm{d}t\\\\&=\\frac{1}{T_m}\\int_0^{T_m}1\\,\\mathrm{d}t=1\\\\P_u&=\\frac{A_c^2}{2}\\end{aligned}',
 after:'The magnitude of $e^{j\\theta}$ is $1$ for every $\\theta$. So $\\sum_nJ_n^2(\\beta)=1$ for every $\\beta$.'},
{t:'box', kind:'warn', hd:'Carrier and sidebands', html:'The carrier line holds $J_0^2(\\beta)$ of the power and the sidebands hold the rest. Modulation moves power, it does not add any.'},
{t:'fig', svg:()=>narrow(figPower(),60), cap:'The share of the power in the carrier line (violet) and in all the sideband lines (cyan). The two always add to one. At the red points the carrier carries nothing.', short:'The carrier and sideband shares of the power.'},
{t:'p', text:'For example, take $A_c=10$ V and $\\beta=2.405$, a zero of $J_0$. The carrier line holds $\\tfrac{A_c^2}{2}J_0^2(2.405)=0$ W. All $50$ W sit in the sidebands.'},

{t:'h3', text:'Effective bandwidth of a tone'},
{t:'p', text:'A tone gives infinitely many lines, but the far ones are tiny. The useful bandwidth is the band of the lines that hold nearly all the power.'},
{t:'p', text:'Divide the power of lines $-k$ to $k$ by $A_c^2/2$. The symmetry $J_{-n}=(-1)^nJ_n$ gives $J_{-n}^2=J_n^2$, so each pair of lines counts twice.'},
{t:'eqbox', cap:'Step 1 · Power inside $k$ lines a side', tex:'\\frac{P_k}{P_u}=J_0^2(\\beta)+2\\sum_{n=1}^{k}J_n^2(\\beta)'},
{t:'p', text:'Keep the $\\beta+1$ lines on each side of the carrier, each $f_m$ from the next. The total band is <b>Carson\'s rule</b>.'},
{t:'eqbox', cap:'Carson\'s rule for a tone', tex:'B_c=2(\\beta+1)f_m',
 after:'Keep the lines with $|n|\\le\\beta+1$. For a whole-number $\\beta$ up to $9$ they hold at least $99\\,\\%$ of the power. Over all $\\beta\\le10$ the worst case is about $96\\,\\%$.'},
{t:'box', kind:'warn', hd:'Two limits', html:'For $\\beta\\ll1$, $B_c\\approx2f_m$: the narrowband case. For $\\beta\\gg1$, $B_c\\approx2\\beta f_m=2\\Delta f_{\\max}$: the frequency sweeps the band.'},
{t:'fig', svg:()=>narrow(figCarson(3),60), cap:'The line heights $|J_n(\\beta)|$ for $\\beta=3$ and the band $|n|\\le\\beta+1=4$ (amber). The cyan lines inside it hold $99.6\\,\\%$ of the power.', short:'The lines inside Carson\'s band for $\\beta=3$.'},
{t:'p', text:'For example, FM by a tone with $\\beta=3$ and $f_m=5$ kHz has $B_c=2(3+1)(5)=40$ kHz. That band holds the lines $n=-4$ to $4$.'},

{t:'ex', hd:'Example 4.3 — the strong lines of an FM wave', rows:[
 ['Given','The carrier $50\\cos(2\\pi\\,10^7t)$ is frequency-modulated by $m(t)=4\\cos(2\\pi\\,5000\\,t)$ with $\\Delta f_{\\max}=7.5$ kHz.'],
 ['Find','Every line with at least $5\\,\\%$ of the unmodulated carrier power, and the band $B_c$.'],
 ['Method','Find $\\beta$ and write $u(t)$ as a sum of lines. Tabulate $J_n(1.5)$, each amplitude and each power. Keep the lines at or above the threshold, with their signs.'],
 ['Step 1 · The index','The index of a tone is its peak deviation over its frequency. $$\\beta=\\frac{\\Delta f_{\\max}}{f_m}=\\frac{7500}{5000}=1.5$$'],
 ['Step 2 · The wave as lines','The FM phase of $4\\cos$ is $(k_fa/f_m)\\sin$, a sine with peak $\\beta$. Step 4 of the line spectrum then gives the sum. $$\\begin{aligned}u(t)&=50\\cos\\big(2\\pi\\,10^7t+1.5\\sin(2\\pi\\,5000\\,t)\\big)\\\\&=\\sum_{n=-\\infty}^{\\infty}50J_n(1.5)\\cos\\big(2\\pi(10^7+5000n)t\\big)\\end{aligned}$$'],
 ['Step 3 · Tabulate the lines','Read $J_n(1.5)$ from a Bessel table or its series. For $n<0$ use $J_{-n}=(-1)^nJ_n$. Each power is $(50J_n)^2/2$. $$\\begin{array}{c|cccc}n&0&\\pm1&\\pm2&\\pm3\\\\\\hline J_n(1.5)&0.5118&\\pm0.5579&0.2321&\\pm0.0610\\\\50J_n&25.59&\\pm27.90&11.60&\\pm3.05\\\\P_n\\ (\\text{W})&327.5&389.1&67.3&4.65\\end{array}$$ For example, the series $J_0(x)=\\sum_k(-1)^k(x/2)^{2k}/(k!)^2$ gives $J_0(1.5)=1-0.5625+0.07910-0.00494+0.00017=0.5118$.'],
 ['Step 4 · The threshold','The unmodulated carrier has power $50^2/2$. $$\\begin{aligned}P_c&=\\frac{50^2}{2}=1250\\ \\text{W}\\\\0.05\\,P_c&=62.5\\ \\text{W}\\end{aligned}$$ Lines $0$, $\\pm1$ and $\\pm2$ reach it, with $67.3\\ \\text{W}\\ge62.5$ W only just. Lines $\\pm3$ at $4.65$ W do not.'],
 ['Step 5 · Carson\'s band','Apply Carson\'s rule for a tone. $$B_c=2(\\beta+1)f_m=2(2.5)(5000)=25\\ \\text{kHz}$$ The band reaches $\\pm12.5$ kHz, so it holds $n=-2$ to $2$: the same five lines.'],
 ['Solution','Five lines, with $f_c=10^7$ Hz, and $B_c=25$ kHz. $$\\begin{aligned}&11.60\\cos\\big(2\\pi(f_c-10^4)t\\big)-27.90\\cos\\big(2\\pi(f_c-5000)t\\big)\\\\&+25.59\\cos(2\\pi f_ct)+27.90\\cos\\big(2\\pi(f_c+5000)t\\big)\\\\&+11.60\\cos\\big(2\\pi(f_c+10^4)t\\big)\\end{aligned}$$'],
 ['Check','The five lines hold $327.5+2(389.1)+2(67.3)=1240.3$ W. That is $99.2\\,\\%$ of $P_u=1250$ W, as Step 1 of the effective bandwidth predicts for $k=2$.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExBesA(), cap:'Example 4.3: the signed amplitudes $50J_n(1.5)$ at $f_c+5n$ kHz. The carrier line is violet. The lines at $\\pm15$ kHz are only $\\pm3.05$ V.'},
 {svg:()=>figExBesB(), cap:'Example 4.3: the power of each line, $(50J_n)^2/2$. The amber line is $5\\,\\%$ of the carrier power, $62.5$ W. Cyan lines reach it and grey ones do not.'}
]},
{t:'fig', svg:()=>narrow(figExBesC(),60), cap:'Example 4.3: the five strong lines and Carson\'s band, $\\pm12.5$ kHz about $f_c$. Every strong line is inside it.', short:'Example 4.3: the strong lines and Carson\'s band.'},
{t:'box', kind:'err', hd:'Common error', html:'Give the line at $f_c-5$ kHz the amplitude $50J_{-1}(1.5)=-27.90$ V, not $+27.90$ V. The odd lines below the carrier change sign.'},

{t:'h3', text:'Tone frequency in FM and PM'},
{t:'p', text:'The index of a tone depends on its frequency in FM but not in PM. So the two schemes react differently when $f_m$ changes. Put each index into Carson\'s rule.'},
{t:'eqbox', cap:'Step 1 · Put each index into Carson\'s rule', tex:'B_c=\\begin{cases}2(k_pa+1)f_m,&\\text{PM}\\\\[2pt]2\\Big(\\dfrac{k_fa}{f_m}+1\\Big)f_m=2(k_fa+f_m),&\\text{FM}\\end{cases}',
 after:'Use $\\beta_p=k_pa$ and $\\beta_f=k_fa/f_m$ from Section 4.1. In FM the factor $f_m$ multiplies into the bracket.'},
{t:'box', kind:'warn', hd:'Doubling $f_m$', html:'In PM the bandwidth doubles: $\\beta$ and the number of lines stay, and the spacing doubles. In FM it grows only by $2f_m$: fewer lines, wider apart.'},
{t:'box', kind:'def', hd:'Raising $a$', html:'A louder tone raises $\\beta$ in both, and with it the number of lines inside the band, about $2\\lfloor\\beta\\rfloor+3$ with the carrier.'},
{t:'figrow', n:3, items:[
 {svg:()=>figFmPm(0), cap:'A tone with $\\beta=4$ at $f_m=1$ kHz: $B_c=10$ kHz.'},
 {svg:()=>figFmPm(1), cap:'FM at $f_m=2$ kHz: $\\beta$ halves to $2$, the lines spread, and $B_c=12$ kHz.'},
 {svg:()=>figFmPm(2), cap:'PM at $f_m=2$ kHz: $\\beta$ stays $4$, the spectrum stretches, and $B_c=20$ kHz.'}
]},
{t:'p', text:'For example, FM with $k_fa=50$ kHz and a tone at $10$ kHz has $B_c=2(50+10)=120$ kHz. At $20$ kHz it has $2(50+20)=140$ kHz. PM would have doubled.'},

{t:'h3', text:'Line spectra around us'},
{t:'box', kind:'def', hd:'Lines at $f_c+nf_m$', html:'A tone gives lines $f_m$ apart. Their heights are $A_c|J_n(\\beta)|$, so $\\beta$ alone sets the shape.'},
{t:'box', kind:'def', hd:'The carrier can vanish', html:'At $\\beta=2.405$ the carrier line is zero. All the power is in the sidebands, and the zero is an exact test of $\\beta$.'},
...gallery(GAL_BESSEL),
{t:'box', kind:'warn', hd:'A channel plan', html:'Carson\'s rule decides how close two transmitters can sit. Each band plan leaves room for $2(\\Delta f_{\\max}+W)$ and a guard.'},

/* ---------------------------------------------------------------- 4.3 */
{t:'h2', num:'4.3', text:'Angle modulation by an arbitrary message'},

{t:'h3', text:'Carson\'s rule for any message'},
{t:'p', text:'A general message has no single line to count. Carson\'s rule keeps the tone result, with the tone frequency $f_m$ replaced by the message bandwidth $W$.'},
{t:'eqbox', cap:'Step 1 · Replace the tone by the message band', tex:'B_c=2(\\beta+1)W,\\qquad\\beta=\\begin{cases}k_p\\max|m(t)|,&\\text{PM}\\\\[2pt]\\dfrac{k_f\\max|m(t)|}{W},&\\text{FM}\\end{cases}',
 after:'The index uses the peak magnitude of the message, as in Section 4.1.'},
{t:'p', text:'For FM the index is $\\beta=\\Delta f_{\\max}/W$. Substitute it and multiply out.'},
{t:'eqbox', cap:'Step 2 · FM in terms of the deviation', tex:'\\begin{aligned}B_c&=2\\Big(\\frac{\\Delta f_{\\max}}{W}+1\\Big)W\\\\&=2\\big(\\Delta f_{\\max}+W\\big)\\end{aligned}',
 after:'The factor $W$ multiplies into the bracket.'},
{t:'box', kind:'warn', hd:'A rule, not a theorem', html:'$f_i$ swings over $\\pm\\Delta f_{\\max}$, and the message adds about $W$ on each side. No exact result stands behind it, but it works well for real messages.'},
{t:'fig', svg:()=>narrow(figTwoTone(),60), cap:'FM by two tones, $\\phi(t)=4\\sin(2\\pi\\,1000\\,t)+\\sin(2\\pi\\,3000\\,t)$, with $\\Delta f_{\\max}=7$ kHz and $W=3$ kHz. The lines inside Carson\'s band of $20$ kHz are cyan.', short:'FM by two tones and Carson\'s band.'},
{t:'p', text:'In the figure, the phase has the slope $2\\pi\\big[4000\\cos(2\\pi\\,1000\\,t)+3000\\cos(2\\pi\\,3000\\,t)\\big]$. Both cosines reach $1$ at $t=0$, so $\\Delta f_{\\max}=4+3=7$ kHz and $B_c=2(7+3)=20$ kHz.'},
{t:'p', text:'For example, FM with $\\Delta f_{\\max}=40$ kHz and a message of bandwidth $W=10$ kHz has $B_c=2(40+10)=100$ kHz.'},

{t:'h3', text:'Narrowband and wideband'},
{t:'p', text:'Carson\'s rule has two limits, one for a small index and one for a large one.'},
{t:'eqbox', cap:'Step 1 · Small index', tex:'\\beta\\ll1:\\qquad B_c=2(\\beta+1)W\\approx2W',
 after:'Narrowband FM needs the band of AM. Section 4.1 found the same from the small-angle form.'},
{t:'eqbox', cap:'Step 2 · Large index', tex:'\\beta\\gg1:\\qquad B_c\\approx2\\beta W=2\\Delta f_{\\max}',
 after:'The $1$ in $\\beta+1$ is now small, and $\\beta W=\\Delta f_{\\max}$. The band is the swing of the frequency, and the message bandwidth hardly matters.'},
{t:'box', kind:'warn', hd:'FM bandwidth against AM', html:'Wideband FM uses $\\beta$ of about $5$, so it needs about $12W$, six times the band of AM. Chapter 6 shows what this buys: less noise at the output.'},
{t:'fig', svg:()=>narrow(figWide(),60), cap:'Carson\'s band in units of $W$, $2(\\beta+1)$, against $\\beta$. The dashed line $2\\beta$ is its wideband limit. AM needs $2W$ at every $\\beta$.', short:'Carson\'s band against the index.'},
{t:'p', text:'For example, FM broadcasting has $\\Delta f_{\\max}=75$ kHz and $W=15$ kHz. Then $B_c=2(75+15)=180$ kHz against $2W=30$ kHz for AM, six times wider.'},

{t:'ex', hd:'Example 4.4 — a message with a mean', rows:[
 ['Given','$m(t)=6\\cos^2(2000\\pi t)$ V frequency-modulates $c(t)=100\\cos(2\\pi f_ct)$ with $\\beta=3$.'],
 ['Find','$W$, $k_f$, $\\Delta f_{\\max}$, $u(t)$, the power and $B_c$.'],
 ['Method','Rewrite the message as a mean plus a tone, which gives $W$ and $\\max|m(t)|$. Get $k_f$ from the index, integrate for the phase, and apply Carson\'s rule.'],
 ['Step 1 · Rewrite the message','Use $\\cos^2x=\\tfrac12(1+\\cos2x)$ with $x=2000\\pi t$. $$\\begin{aligned}m(t)&=3+3\\cos(4000\\pi t)\\\\W&=2\\ \\text{kHz}\\\\\\max|m(t)|&=3+3=6\\ \\text{V}\\end{aligned}$$ The only tone is at $4000\\pi/2\\pi=2$ kHz. The largest value is reached at the peaks of the tone.'],
 ['Step 2 · Deviation constant and deviation','Rearrange the index for $k_f$, then take the peak deviation. $$\\begin{aligned}k_f&=\\frac{\\beta W}{\\max|m(t)|}=\\frac{3\\times2000}{6}\\\\&=1000\\ \\text{Hz/V}\\\\\\Delta f_{\\max}&=k_f\\max|m(t)|\\\\&=1000\\times6=6\\ \\text{kHz}\\end{aligned}$$'],
 ['Step 3 · Integrate for the phase','The constant $3$ integrates to $3t$. The tone gives $2\\pi(1000)\\cdot3/(4000\\pi)=1.5$. $$\\begin{aligned}\\phi(t)&=2\\pi(1000)\\int^{t}\\big[3+3\\cos(4000\\pi\\tau)\\big]\\,\\mathrm{d}\\tau\\\\&=2\\pi(3000)\\,t+1.5\\sin(4000\\pi t)\\end{aligned}$$'],
 ['Step 4 · Mean, power and bandwidth','The term $2\\pi(3000)t$ moves the carrier up by $3$ kHz. $$\\begin{aligned}f_i(t)&=f_c+3000+3000\\cos(4000\\pi t)\\ \\text{Hz}\\\\P_u&=\\frac{100^2}{2}=5000\\ \\text{W}\\\\B_c&=2(\\beta+1)W=2(3+1)(2)=16\\ \\text{kHz}\\end{aligned}$$ About the centre $f_c+3$ kHz the wave is a tone FM with $\\beta=3000/2000=1.5$. Its own Carson band, $2(1.5+1)(2)=10$ kHz, lies inside the rule\'s $16$ kHz.'],
 ['Solution','$u(t)=100\\cos\\big(2\\pi(f_c+3000)t+1.5\\sin(4000\\pi t)\\big)$, with $k_f=1000$ Hz/V, $\\Delta f_{\\max}=6$ kHz, $P_u=5000$ W and $B_c=16$ kHz.'],
 ['Check','Differentiate the phase and divide by $2\\pi$: $3000+\\tfrac{1.5\\times4000\\pi}{2\\pi}\\cos(4000\\pi t)=3000+3000\\cos(4000\\pi t)$ Hz. This is $k_fm(t)$, and its peak of $6000$ Hz is $\\Delta f_{\\max}$.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExDcA(), cap:'Example 4.4: $m(t)=6\\cos^2(2000\\pi t)$ never goes negative. It swings between $0$ and $6$ V about a mean of $3$ V, once every $0.5$ ms.'},
 {svg:()=>figExDcB(), cap:'Example 4.4: the lines $100|J_n(1.5)|$ sit at $f_c+3+2n$ kHz, a tone FM about $f_c+3$ kHz. The rule\'s band $f_c\\pm8$ kHz (amber) holds $99.6\\,\\%$ of the power.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Use the peak of the whole message, $6$ V, not the tone alone, for $\\Delta f_{\\max}$. The tone alone gives $k_f(3)=3$ kHz, but $\\Delta f_{\\max}=6$ kHz.'},

{t:'ex', hd:'Example 4.5 — a square-wave message', rows:[
 ['Given','A square wave $m(t)=\\pm1$ of period $T=1$ ms gives $u(t)=10\\cos\\big(2\\pi f_ct+\\phi(t)\\big)$, with $\\phi(t)=2\\pi(4000)\\int^tm(\\tau)\\,\\mathrm{d}\\tau$ of zero mean.'],
 ['Find','$\\Delta f_{\\max}$, a sketch of $\\phi(t)$, the Carson band, and which lines carry power.'],
 ['Method','A constant message gives a straight phase, so the phase is a triangle. A square wave has no finite $W$, so take $W$ at a harmonic for Carson\'s rule. The phase is periodic, so $e^{j\\phi(t)}$ has a Fourier series, whose coefficients give the lines.'],
 ['Step 1 · Peak deviation','The message has $\\max|m(t)|=1$. $$\\Delta f_{\\max}=k_f\\max|m(t)|=4000\\times1=4\\ \\text{kHz}$$'],
 ['Step 2 · The phase on each half period','A constant message gives a phase of constant slope. $$\\begin{aligned}\\phi\'(t)&=2\\pi(4000)\\,m(t)=\\pm8000\\pi\\ \\text{rad/s}\\\\\\Delta\\phi&=8000\\pi\\times0.5\\times10^{-3}=4\\pi\\ \\text{rad}\\end{aligned}$$ Over half a period the phase rises by $4\\pi$. With zero mean it runs from $-2\\pi$ to $2\\pi$: a triangle.'],
 ['Step 3 · Carson\'s band','A square wave has no finite $W$. Its harmonics fall as $1/n$, so take $W$ at the third harmonic, $3$ kHz. $$B_c\\approx2(\\Delta f_{\\max}+W)=2(4+3)=14\\ \\text{kHz}$$'],
 ['Step 4 · Lines every $1$ kHz','$\\phi(t)$ repeats every $T=1$ ms, so the complex envelope $e^{j\\phi(t)}$ has lines at $f_c+n$ kHz. $$\\begin{aligned}e^{j\\phi(t)}&=\\sum_{n}c_n\\,e^{j2\\pi n(1000)t}\\\\c_n&=\\frac{1}{T}\\int_0^{T}e^{j\\phi(t)}e^{-j2\\pi nt/T}\\,\\mathrm{d}t\\end{aligned}$$'],
 ['Step 5 · The envelope on each half','On the first half $\\phi=-2\\pi+8000\\pi t$, and $e^{-j2\\pi}=1$. On the second half $\\phi=2\\pi-8000\\pi(t-T/2)=6\\pi-8000\\pi t$, and $e^{j6\\pi}=1$. $$e^{j\\phi(t)}=\\begin{cases}e^{j2\\pi(4000)t},&0\\le t<T/2\\\\[2pt]e^{-j2\\pi(4000)t},&T/2\\le t<T\\end{cases}$$'],
 ['Step 6 · The two integrals','Put Step 5 into $c_n$, with $4000t=4t/T$. $$\\begin{aligned}c_n&=\\frac1T\\int_0^{T/2}e^{j2\\pi(4-n)t/T}\\,\\mathrm{d}t+\\frac1T\\int_{T/2}^{T}e^{-j2\\pi(4+n)t/T}\\,\\mathrm{d}t\\\\&=\\Big[\\frac{e^{j2\\pi(4-n)t/T}}{j2\\pi(4-n)}\\Big]_0^{T/2}+\\Big[\\frac{e^{-j2\\pi(4+n)t/T}}{-j2\\pi(4+n)}\\Big]_{T/2}^{T}\\\\&=\\frac{(-1)^n-1}{j2\\pi(4-n)}+\\frac{(-1)^n-1}{j2\\pi(4+n)},\\quad n\\ne\\pm4\\end{aligned}$$ The $\\tfrac1T$ cancels the $T$ of the chain rule. At $t=T/2$, $e^{\\pm j\\pi(4\\mp n)}=(-1)^n$. At $t=0$ and $t=T$ the exponentials are $1$.'],
 ['Step 7 · Even lines','For even $n$, $(-1)^n-1=0$, so both terms vanish. At $n=4$ the first integrand is $1$, so $c_4=\\tfrac1T\\cdot\\tfrac T2=\\tfrac12$. At $n=-4$ the second integrand is $1$, so $c_{-4}=\\tfrac12$.'],
 ['Step 8 · Odd lines','For odd $n$, $(-1)^n-1=-2$. Put the two fractions over $16-n^2$ and use $1/j=-j$. $$\\begin{aligned}c_n&=\\frac{-2}{j2\\pi}\\Big[\\frac{1}{4-n}+\\frac{1}{4+n}\\Big]\\\\&=\\frac{j}{\\pi}\\cdot\\frac{8}{16-n^2}\\\\|c_n|^2&=\\frac{64}{\\pi^2(16-n^2)^2}\\end{aligned}$$'],
 ['Step 9 · Power inside the band','The $14$ kHz band holds $|n|\\le7$. The factor $128=2\\times64$ counts each odd line with its mirror, and $16-n^2$ is $15$, $7$, $-9$ and $-33$. $$\\begin{aligned}\\sum_{|n|\\le7}|c_n|^2&=2\\Big(\\frac14\\Big)+\\frac{128}{\\pi^2}\\Big[\\frac{1}{15^2}+\\frac{1}{7^2}+\\frac{1}{9^2}+\\frac{1}{33^2}\\Big]\\\\&=0.5+2(0.2472)=0.9944\\end{aligned}$$ The odd lines $n=\\pm1,\\pm3,\\pm5,\\pm7$ carry $0.0288$, $0.1323$, $0.0801$ and $0.0060$ each.'],
 ['Solution','$\\Delta f_{\\max}=4$ kHz, the phase is a triangle between $-2\\pi$ and $2\\pi$, and $B_c\\approx14$ kHz. The lines at $f_c\\pm4$ kHz hold $25\\,\\%$ each, and the odd lines hold the rest. A narrow filter at $f_c+2$ kHz passes nothing. The $14$ kHz band holds $99.4\\,\\%$.'],
 ['Check','By Parseval, $\\sum_n|c_n|^2$ is the mean of $|e^{j\\phi}|^2=1$. The lines $c_{\\pm4}$ give $0.5$, so all odd lines hold $0.5$. The eight inside the band hold $0.4944$ of it.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figSquareA(), cap:'Example 4.5: the square wave of period $1$ ms and its phase. On each half period the phase is a line of slope $\\pm2\\pi(4000)$ rad/s, a triangle between $-2\\pi$ and $2\\pi$.'},
 {svg:()=>figSquareEnv(), cap:'Example 4.5: $e^{j\\phi(t)}$ over one period. Its real part (cyan) is the same on both halves. Its imaginary part (violet) changes sign: the phasor turns forward at $4$ kHz, then backward.'}
]},
{t:'fig', svg:()=>narrow(figSquareB(),60), cap:'Example 4.5: the power of each line, $|c_n|^2$, at $f_c+n$ kHz. The even lines are empty except $\\pm4$, the two frequencies the wave actually takes.', short:'Example 4.5: the line powers of square-wave FM.'},
{t:'box', kind:'err', hd:'Common error', html:'Take $W$ at the third harmonic, $3$ kHz, not at the fundamental, $1$ kHz. The edges of a square wave need its harmonics, and $W=1$ kHz would give only $10$ kHz.'},

{t:'h3', text:'Carson\'s rule around us'},
{t:'box', kind:'def', hd:'One rule for every message', html:'Each service quotes a peak deviation and an audio band. $B_c=2(\\Delta f_{\\max}+W)$ then gives the band to plan for.'},
{t:'box', kind:'def', hd:'Channel and band', html:'The channel (dashed) must hold the Carson band. What is left over is a guard band against the neighbour.'},
...gallery(GAL_CARSON),
{t:'box', kind:'warn', hd:'The wideband limit', html:'When $\\Delta f_{\\max}\\gg W$, the band is just the swing $2\\Delta f_{\\max}$. The radar sweep is that limit.'},

/* ---------------------------------------------------------------- 4.4 */
{t:'h2', num:'4.4', text:'Modulators and demodulators'},

{t:'h3', text:'Direct FM: the varactor VCO'},
{t:'p', text:'A <b>voltage-controlled oscillator</b> (VCO) makes FM directly. Its frequency is set by a tuned circuit whose capacitance follows the message. A <b>varactor</b> is a diode whose capacitance changes with its voltage, here $C(t)=C_0+k_0m(t)$.'},
{t:'p', text:'An $LC$ circuit oscillates at $1/(2\\pi\\sqrt{LC})$. Put in the varactor and factor $C_0$ out of the root.'},
{t:'eqbox', cap:'Step 1 · Frequency of the tuned circuit', tex:'\\begin{aligned}f_i(t)&=\\frac{1}{2\\pi\\sqrt{L_0\\big(C_0+k_0m(t)\\big)}}\\\\&=\\frac{1}{2\\pi\\sqrt{L_0C_0}\\sqrt{1+\\epsilon(t)}}\\\\&=\\frac{f_c}{\\sqrt{1+\\epsilon(t)}},\\qquad\\epsilon(t)=\\frac{k_0}{C_0}m(t)\\end{aligned}',
 after:'Here $f_c=1/(2\\pi\\sqrt{L_0C_0})$ is the frequency with no message.'},
{t:'p', text:'The message changes the capacitance only a little, so $|\\epsilon|\\ll1$. Keep the first two terms of $(1+\\epsilon)^{-1/2}=1-\\tfrac{\\epsilon}{2}+\\cdots$.'},
{t:'eqbox', cap:'Step 2 · A small change', tex:'\\begin{aligned}\\frac{1}{\\sqrt{1+\\epsilon}}&\\approx1-\\frac{\\epsilon}{2},\\qquad|\\epsilon|\\ll1\\\\f_i(t)&\\approx f_c-\\frac{f_ck_0}{2C_0}\\,m(t)\\end{aligned}',
 after:'This is FM with $k_f=-f_ck_0/(2C_0)$. It is negative: more capacitance lowers the frequency.'},
{t:'p', text:'Far from $m=0$ the straight line fails. Take $f_c=10$ MHz, $C_0=100$ pF and $k_0=0.5$ pF/V. At $m=40$ V the line gives $-1000$ kHz, but the exact form gives $f_c(1/\\sqrt{1.2}-1)=-871$ kHz.'},
{t:'fig', svg:()=>narrow(figVco(),60), cap:'A VCO with $f_c=10$ MHz, $C_0=100$ pF and $k_0=0.5$ pF/V: the exact $f_i-f_c$ and its straight line (dashed). Inside $|m|\\le2$ V (shaded) they agree to within $0.4$ kHz.', short:'The tuning curve of a varactor VCO.'},
{t:'p', text:'For example, drive this VCO with $|m(t)|\\le2$ V. Then $\\Delta f_{\\max}=f_ck_0\\max|m|/(2C_0)=10^7(0.5)(2)/200=50$ kHz.'},

{t:'h3', text:'Indirect FM'},
{t:'p', text:'The <b>indirect</b> method makes FM in three stages, with a steadier carrier than a VCO gives. A narrowband stage makes a small phase, a multiplier scales it, and a mixer sets the carrier.'},
{t:'eqbox', cap:'Step 1 · Narrowband stage', tex:'u_n(t)=A_c\\cos\\big(2\\pi f_ct+\\phi(t)\\big),\\qquad|\\phi(t)|\\ll1',
 after:'Section 4.1 built this from an AM-like modulator: a carrier minus a small quadrature term.'},
{t:'p', text:'A <b>frequency multiplier</b> is a nonlinearity followed by a bandpass filter. The nonlinearity makes harmonics of the whole angle, and the filter at $nf_c$ keeps the $n$th.'},
{t:'eqbox', cap:'Step 2 · Frequency multiplier', tex:'y(t)=A_c\\cos\\big(2\\pi nf_ct+n\\phi(t)\\big)',
 after:'The phase is multiplied by $n$, so $\\Delta f$ and $\\beta$ are too. The carrier is multiplied as well.'},
{t:'p', text:'A <b>mixer</b> then moves the carrier to the wanted frequency. Multiply by $2\\cos(2\\pi f_{LO}t)$ and use $2\\cos a\\cos b=\\cos(a-b)+\\cos(a+b)$.'},
{t:'eqbox', cap:'Step 3 · Mixer', tex:'u(t)=A_c\\cos\\big(2\\pi(nf_c-f_{LO})t+n\\phi(t)\\big)',
 after:'A bandpass filter keeps the difference term. The carrier moves, but the phase $n\\phi(t)$ does not change.'},
{t:'fig', svg:()=>narrow(figIndirect(),64), cap:'Indirect FM. A narrowband stage makes a small phase. The multiplier scales it by $n$, and the mixer moves the band to the wanted carrier.', short:'Indirect FM.'},
{t:'p', text:'For example, a narrowband stage with $\\Delta f=20$ Hz must reach $\\Delta f=80$ kHz at the output. Then $n=80\\,000/20=4000$. The mixer cannot help, because it does not change $\\Delta f$.'},

{t:'ex', hd:'Example 4.6 — an Armstrong transmitter', rows:[
 ['Given','A narrowband FM stage at $f_{c1}=100$ kHz has $\\Delta f_1=25$ Hz. The transmitter must reach $f_c=96$ MHz with $\\Delta f=75$ kHz, for audio from $50$ Hz to $15$ kHz. A down-converting mixer follows the multiplier.'],
 ['Find','The factor $n$, the carrier after the multiplier, $f_{LO}$, and the index of the audio tones before and after the multiplier.'],
 ['Method','Only the multiplier changes the deviation, so the two deviations fix $n$. The multiplier moves the carrier too, and the mixer brings it to $96$ MHz. Then check the index at both ends of the audio band.'],
 ['Step 1 · Multiplication factor','The multiplier must supply the whole factor of the deviation. $$n=\\frac{\\Delta f}{\\Delta f_1}=\\frac{75\\,000}{25}=3000$$'],
 ['Step 2 · Carrier after the multiplier','The carrier is multiplied too, and it lands far from $96$ MHz. $$nf_{c1}=3000\\times100\\ \\text{kHz}=300\\ \\text{MHz}$$'],
 ['Step 3 · Local oscillator','The mixer keeps the difference term. Its bandpass filter removes the sum, at $300+204=504$ MHz. $$\\begin{aligned}nf_{c1}-f_{LO}&=96\\ \\text{MHz}\\\\f_{LO}&=300-96=204\\ \\text{MHz}\\end{aligned}$$'],
 ['Step 4 · Index at the narrowband stage','The index is $\\Delta f_1/f_m$, so the lowest tone has the largest index. $$\\beta_1=\\frac{\\Delta f_1}{f_m}=\\frac{25}{50}=0.5\\quad\\text{at }f_m=50\\ \\text{Hz}$$ The stage is narrowband only while $\\beta_1$ stays small, and $0.5$ rad is its worst case.'],
 ['Step 5 · Index at the output','The multiplier multiplies every index by $n$. $$\\begin{aligned}\\beta&=n\\beta_1=3000\\times0.5=1500\\quad\\text{at }50\\ \\text{Hz}\\\\\\beta&=\\frac{75}{15}=5\\quad\\text{at }15\\ \\text{kHz}\\end{aligned}$$'],
 ['Solution','$n=3000$, the multiplier output is at $300$ MHz, and $f_{LO}=204$ MHz. The output has $\\Delta f=75$ kHz and $B_c=2(75+15)=180$ kHz.'],
 ['Check','$3000\\times25$ Hz $=75$ kHz, and $300-204=96$ MHz.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figArmA(), cap:'Example 4.6: the chain with its numbers. The multiplier sets the deviation, and the mixer sets the carrier.'},
 {svg:()=>figArmB(), cap:'Example 4.6: the index of each audio tone, on logarithmic axes. The narrowband stage is worst at $50$ Hz, where $\\beta_1=0.5$. The output index runs from $1500$ down to $5$.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Keep $\\Delta f=75$ kHz through the mixer, and do not divide it there. A mixer shifts the band and keeps $n\\phi(t)$.'},

{t:'ex', hd:'Example 4.7 — a square-law doubler', rows:[
 ['Given','The wave $s(t)=4\\cos\\big(2\\pi(1.5\\times10^6)t+1.5\\sin(2\\pi\\,5000\\,t)\\big)$ enters the square law $y(t)=2s^2(t)$. An ideal bandpass filter at $3.01$ MHz, $6$ kHz wide, gives $z(t)$.'],
 ['Find','$y(t)$, $z(t)$ and their bandwidths.'],
 ['Method','Write $s(t)=4\\cos\\theta(t)$. A double-angle identity shows that squaring doubles the whole angle. The doubled wave is a tone FM, so the Bessel expansion gives its lines, and the filter keeps the lines inside its window.'],
 ['Step 1 · Square the wave','Here $\\theta(t)$ is the whole angle of $s(t)$. Use $\\cos^2\\theta=\\tfrac12(1+\\cos2\\theta)$. $$\\begin{aligned}y(t)&=2\\cdot16\\cos^2\\theta(t)\\\\&=16+16\\cos2\\theta(t)\\end{aligned}$$'],
 ['Step 2 · Double the angle','Doubling $\\theta$ doubles the carrier and the index. $$y(t)=16+16\\cos\\big(2\\pi(3\\times10^6)t+3\\sin(2\\pi\\,5000\\,t)\\big)$$ This is a DC term of $16$ V, plus FM at $f_c=3$ MHz with $\\beta=3$ and $f_m=5$ kHz.'],
 ['Step 3 · Line spectrum','Expand the FM part in Bessel functions. $$y(t)=16+16\\sum_{n}J_n(3)\\cos\\big(2\\pi(3\\times10^6+5000n)t\\big)$$ The lines are $5$ kHz apart about $3$ MHz, of height $16|J_n(3)|$. A Bessel table gives $4.16$, $5.42$, $7.78$, $4.95$ and $2.11$ V for $n=0$ to $4$.'],
 ['Step 4 · Bandwidth of $y$','The FM part has lines without end, so its exact bandwidth is unbounded. Carson\'s rule gives the useful band. $$B_c=2(3+1)(5\\ \\text{kHz})=40\\ \\text{kHz}$$'],
 ['Step 5 · What the filter keeps','The filter passes $3.007$ to $3.013$ MHz. $$\\begin{aligned}3.01\\ \\text{MHz}&=3\\ \\text{MHz}+2(5\\ \\text{kHz})\\\\z(t)&=16J_2(3)\\cos\\big(2\\pi(3.01\\times10^6)t\\big)\\\\&=7.78\\cos\\big(2\\pi(3.01\\times10^6)t\\big)\\end{aligned}$$ The neighbours at $3.005$ and $3.015$ MHz lie outside the $\\pm3$ kHz window.'],
 ['Solution','$y(t)=16+16\\cos\\big(2\\pi(3\\times10^6)t+3\\sin(2\\pi\\,5000\\,t)\\big)$, with a Carson band of $40$ kHz. $z(t)=7.78\\cos\\big(2\\pi(3.01\\times10^6)t\\big)$ is one sinusoid, so its bandwidth is zero.'],
 ['Check','The FM part of $y$ has power $16^2/2=128$ W. The filter keeps $128\\,J_2^2(3)=128(0.2363)=30.2$ W. The line of $z$ has amplitude $16J_2(3)=7.777$, and indeed $7.777^2/2=30.2$ W.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figDblA(0), cap:'Example 4.7: the lines of $s(t)$, $4|J_n(1.5)|$ every $5$ kHz about $1.5$ MHz.'},
 {svg:()=>figDblA(1), cap:'Example 4.7: the lines of $y(t)$, $16|J_n(3)|$ every $5$ kHz about $3$ MHz.'}
]},
{t:'fig', svg:()=>narrow(figDblB(),60), cap:'Example 4.7: the filter passes $3.007$ to $3.013$ MHz. Only the line $n=2$, at $3.010$ MHz, falls inside.', short:'Example 4.7: the bandpass filter keeps one line.'},
{t:'box', kind:'err', hd:'Common error', html:'Expect one line in $z(t)$, not the message. The filter reaches only $3$ kHz each side of its centre, less than the $5$ kHz line spacing. It keeps one line, and the message is lost.'},

{t:'h3', text:'FM to AM: the discriminator'},
{t:'p', text:'A <b>discriminator</b> recovers the message from the frequency. It uses a filter whose gain rises in a straight line across the band of the FM wave.'},
{t:'eqbox', cap:'Step 1 · A straight-line filter', tex:'|H(f)|=V_0+k(f-f_c),\\qquad|f-f_c|<\\frac{B_c}{2}',
 after:'A slowly changing $f_i$ meets the gain $|H(f_i(t))|$.'},
{t:'p', text:'Put the instantaneous frequency into the gain. The FM rule gives $f_i(t)-f_c=k_fm(t)$.'},
{t:'eqbox', cap:'Step 2 · Output amplitude', tex:'\\begin{aligned}|H(f_i(t))|&=V_0+k\\big(f_i(t)-f_c\\big)\\\\&=V_0+kk_fm(t)\\end{aligned}',
 after:'The output is AM. An envelope detector and a DC block give $m(t)$.'},
{t:'p', text:'A differentiator is such a filter: $\\mathrm{d}/\\mathrm{d}t\\leftrightarrow j2\\pi f$ gives $|H(f)|=2\\pi f$, a straight line. Differentiate $u(t)=A_c\\cos\\theta(t)$ with the chain rule.'},
{t:'eqbox', cap:'Step 3 · The differentiator', tex:'\\begin{aligned}\\frac{\\mathrm{d}u}{\\mathrm{d}t}&=-A_c\\,\\theta\'(t)\\sin\\theta(t)\\\\&=-2\\pi A_c\\big(f_c+k_fm(t)\\big)\\sin\\theta(t)\\end{aligned}',
 after:'Here $\\theta\'(t)=2\\pi f_i(t)=2\\pi\\big(f_c+k_fm(t)\\big)$. The envelope follows $m(t)$.'},
{t:'fig', svg:()=>narrow(figDisc(),64), cap:'Top: a straight-line $|H(f)|$ across the swing of $f_i$. Bottom: the output of a differentiator over $4$ ms. Its envelope (green) is $f_i(t)/f_c$, a constant plus the message.', short:'FM to AM by a straight-line filter.'},
{t:'p', text:'For example, a differentiator demodulates FM with $f_c=100$ kHz and $\\Delta f_{\\max}=25$ kHz. The envelope is proportional to $f_i$. The ratio of the largest envelope to the smallest is $(100+25)/(100-25)=125/75=5/3$.'},

{t:'h3', text:'The balanced discriminator'},
{t:'p', text:'A tuned circuit can serve as the straight-line filter, but it is straight over only a small part of its band. The <b>balanced discriminator</b> takes the difference of two tuned circuits, one above $f_c$ and one below.'},
{t:'eqbox', cap:'Step 1 · One tuned circuit', tex:'|H_1(f)|=\\frac{1}{\\sqrt{1+\\big((f-f_1)/b\\big)^2}}',
 after:'Here $f_1$ is its centre and $b$ its half-bandwidth. Its rising side has a slope, but the slope changes quickly.'},
{t:'p', text:'Tune the two circuits to $f_{1,2}=f_c\\pm d$ and write $h(y)=1/\\sqrt{1+(y/b)^2}$. The function $h$ is even: $h(-y)=h(y)$.'},
{t:'eqbox', cap:'Step 2 · Take the difference', tex:'\\begin{aligned}D(f)&=|H_1(f)|-|H_2(f)|=h(f-f_1)-h(f-f_2)\\\\D(f_c-x)&=h(-x-d)-h(-x+d)\\\\&=h(x+d)-h(x-d)\\\\&=-D(f_c+x)\\end{aligned}',
 after:'The second line puts $f=f_c-x$ into $D$. Evenness turns $h(-x-d)$ into $h(x+d)$ and $h(-x+d)$ into $h(x-d)$. So $D$ is odd about $f_c$. An odd curve has no $x^2$ term, so its first bend is of order $x^3$.'},
{t:'box', kind:'warn', hd:'Noise in the band', html:'Both discriminators pass the whole Carson band $B_c$, and the noise inside it. Chapter 6 measures what that costs.'},
{t:'fig', svg:()=>narrow(figBalanced(),60), cap:'Two tuned circuits at $f_c\\pm1.5b$, where $b$ is the half-bandwidth of each. Their difference (green) stays within $5\\,\\%$ of a straight line over $|f-f_c|\\le1.35b$ (shaded).', short:'The balanced discriminator.'},
{t:'p', text:'For example, the balanced discriminator of the figure receives an unmodulated carrier. At $f_c$ both circuits are $1.5b$ from their peaks, so $|H_1|=|H_2|$ and the output is $0$. No DC block is needed.'},

{t:'h3', text:'The phase-locked loop'},
{t:'p', text:'A <b>phase-locked loop</b> (PLL) demodulates FM by making a VCO copy the phase of the input. It has a phase comparator, a loop filter and a VCO in a loop.'},
{t:'fig', svg:()=>narrow(figPll(),64), cap:'A phase comparator, a loop filter and a VCO in a loop. The loop pulls the VCO until its phase follows the input phase.', short:'The phase-locked loop.'},
{t:'p', text:'The VCO is an FM modulator driven by the control voltage $v(t)$. With $v=0$ it runs at $f_c$. Its phase is the running integral of its frequency offset, as for any FM wave.'},
{t:'eqbox', cap:'Step 1 · VCO phase', tex:'\\begin{aligned}f_v(t)&=f_c+k_v\\,v(t)\\\\\\phi_v(t)&=2\\pi k_v\\int_0^tv(\\tau)\\,\\mathrm{d}\\tau\\end{aligned}',
 after:'The VCO constant $k_v$ is in Hz/V.'},
{t:'p', text:'The phase comparator multiplies the input $u(t)=A_c\\cos\\big(2\\pi f_ct+\\phi(t)\\big)$ by the VCO output $y_v(t)$. Use $-\\cos a\\sin b=\\tfrac12\\big[\\sin(a-b)-\\sin(a+b)\\big]$.'},
{t:'eqbox', cap:'Step 2 · Phase comparator', tex:'\\begin{aligned}y_v(t)&=-A_v\\sin\\big(2\\pi f_ct+\\phi_v(t)\\big)\\\\u\\,y_v&=\\tfrac12A_cA_v\\big[\\sin(\\phi-\\phi_v)\\\\&\\qquad-\\sin(4\\pi f_ct+\\phi+\\phi_v)\\big]\\\\e(t)&=\\tfrac12A_vA_c\\sin\\big(\\phi(t)-\\phi_v(t)\\big)\\end{aligned}',
 after:'The minus sign of $y_v$ gives $+\\sin(\\phi-\\phi_v)$. Drop the term at $2f_c$.'},
{t:'p', text:'The <b>phase error</b> is $\\phi_e(t)=\\phi(t)-\\phi_v(t)$. When the loop tracks well, it stays small.'},
{t:'eqbox', cap:'Step 3 · Small phase error', tex:'\\sin\\phi_e(t)\\approx\\phi_e(t)=\\phi(t)-\\phi_v(t),\\qquad|\\phi_e|\\ll1',
 after:'The loop is then linear. This is the <b>linearized PLL</b>.'},
{t:'fig', svg:()=>narrow(figPllLin(),64), cap:'The linearized loop. The comparator becomes a subtraction, and the VCO becomes an integrator with gain $2\\pi k_v$.', short:'The linearized PLL.'},
{t:'p', text:'Now relate the error to the input phase. Substitute $\\phi_v$ from Step 1, then differentiate both sides.'},
{t:'eqbox', cap:'Step 4 · Error equation', tex:'\\begin{aligned}\\phi_e(t)&=\\phi(t)-2\\pi k_v\\int_0^tv(\\tau)\\,\\mathrm{d}\\tau\\\\\\frac{\\mathrm{d}\\phi_e}{\\mathrm{d}t}+2\\pi k_v\\,v(t)&=\\frac{\\mathrm{d}\\phi}{\\mathrm{d}t}\\end{aligned}',
 after:'The loop filter gives $v=g*\\phi_e$, with the gain $\\tfrac12A_vA_c$ taken into $g$.'},
{t:'p', text:'Take the Fourier transform of the error equation. Use $\\mathrm{d}/\\mathrm{d}t\\leftrightarrow j2\\pi f$ and $g*\\phi_e\\leftrightarrow G\\Phi_e$.'},
{t:'eqbox', cap:'Step 5 · Fourier transform', tex:'\\begin{aligned}j2\\pi f\\,\\Phi_e+2\\pi k_vG\\,\\Phi_e&=j2\\pi f\\,\\Phi\\\\\\Phi_e&=\\frac{j2\\pi f}{j2\\pi f+2\\pi k_vG(f)}\\,\\Phi(f)\\\\&=\\frac{\\Phi(f)}{1+k_vG(f)/(jf)}\\\\V=G\\,\\Phi_e&=\\frac{G(f)}{1+k_vG(f)/(jf)}\\,\\Phi(f)\\end{aligned}',
 after:'Divide top and bottom by $j2\\pi f$ to reach the third line. Then multiply by $G$ for the control voltage.'},
{t:'p', text:'Two cases follow. In the first, the loop gain is large over the whole message band.'},
{t:'eqbox', cap:'Step 6 · Large loop gain', tex:'\\begin{aligned}\\Big|\\frac{k_vG(f)}{jf}\\Big|\\gg1:\\quad V(f)&\\approx\\frac{jf}{k_v}\\Phi(f)=\\frac{1}{2\\pi k_v}\\,j2\\pi f\\,\\Phi(f)\\\\v(t)&=\\frac{1}{2\\pi k_v}\\,\\frac{\\mathrm{d}\\phi}{\\mathrm{d}t}=\\frac{k_f}{k_v}\\,m(t)\\end{aligned}',
 after:'The $1$ in the denominator is negligible, so $V\\approx G\\Phi\\,jf/(k_vG)$. Put the $2\\pi$ back to use $\\mathrm{d}/\\mathrm{d}t\\leftrightarrow j2\\pi f$. The condition must hold for $|f|<W$. For FM, $\\phi\'(t)=2\\pi k_fm(t)$.'},
{t:'p', text:'In the second case the loop filter is a constant gain $g$, so $G(f)=g$. The <b>loop gain</b> is $K=k_vg$, in hertz.'},
{t:'eqbox', cap:'Step 7 · A constant loop filter', tex:'\\begin{aligned}V(f)&=\\frac{g}{1+K/(jf)}\\,\\Phi(f)\\\\&=\\frac{g\\,jf}{jf+K}\\,\\Phi(f)\\\\&=\\frac{jf/k_v}{1+jf/K}\\,\\Phi(f)\\end{aligned}',
 after:'Multiply top and bottom by $jf$, then divide by $K$, using $g/K=1/k_v$. This is $(k_f/k_v)m(t)$ through a first-order lowpass with corner $K$. It follows $m(t)$ when $K\\gg W$.'},
{t:'p', text:'For a slow message the error is $\\sin\\phi_e\\approx k_fm(t)/K$. So a small error also needs $\\Delta f_{\\max}\\ll K$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figPllOut(20), cap:'A constant loop filter, a $1$ kHz tone and $k_f/k_v=3$, with $K=20$ kHz. The output follows $3m(t)$ (dashed).'},
 {svg:()=>figPllOut(1), cap:'The same loop with $K=1$ kHz, equal to $W$. The output falls to $0.71$ of $3m(t)$ and lags by $45^\\circ$.'}
]},
{t:'p', text:'For example, a VCO with $k_v=10$ kHz/V sits at $f_c+25$ kHz when $v=25/10=2.5$ V, since $f_v-f_c=k_vv$.'},
{t:'p', text:'With a constant loop filter $g=2$ V/rad and $k_v=10$ kHz/V, the loop gain is $K=k_vg=10\\times2=20$ kHz. It has the units of frequency.'},
{t:'p', text:'A PLL with $k_v=10$ kHz/V that demodulates FM with $k_f=30$ kHz/V gives $v(t)=(k_f/k_v)m(t)=(30/10)m(t)=3m(t)$.'},

{t:'h3', text:'Modulators and demodulators around us'},
{t:'box', kind:'def', hd:'Making FM', html:'A VCO makes FM directly. A narrowband stage, a multiplier and a mixer make it indirectly, with a steadier carrier.'},
{t:'box', kind:'def', hd:'Undoing FM', html:'A discriminator turns frequency into amplitude. A PLL makes its VCO copy the input phase and reads the control voltage.'},
...gallery(GAL_MOD),
{t:'box', kind:'warn', hd:'Small phase error', html:'The PLL analysis needs $\\sin\\phi_e\\approx\\phi_e$. A large loop gain $K$ keeps $\\phi_e\\approx\\Delta f/K$ small.'},

/* ---------------------------------------------------------------- 4.5 */
{t:'h2', num:'4.5', text:'FM radio broadcasting'},

{t:'h3', text:'The FM broadcast band'},
{t:'p', text:'Broadcast FM uses the band from $88$ to $108$ MHz, with carriers $200$ kHz apart. Divide the band by the spacing to count the channels.'},
{t:'eqbox', cap:'Step 1 · Number of channels', tex:'\\frac{108-88\\ \\text{MHz}}{200\\ \\text{kHz}}=\\frac{20\\,000}{200}=100'},
{t:'p', text:'The peak deviation is fixed at $75$ kHz, and the audio reaches $W=15$ kHz. Carson\'s rule then gives the band of one station.'},
{t:'eqbox', cap:'Step 2 · Index and Carson band', tex:'\\begin{aligned}\\beta&=\\frac{\\Delta f_{\\max}}{W}=\\frac{75}{15}=5\\\\B_c&=2(75+15)=180\\ \\text{kHz}\\end{aligned}'},
{t:'box', kind:'warn', hd:'Pre-emphasis', html:'Transmitters lift the high audio frequencies before modulation, and receivers lower them again. Chapter 6 shows why this reduces noise.'},
{t:'fig', svg:()=>narrow(figFmBand(),60), cap:'Six neighbouring stations. Each $200$ kHz channel (amber, dashed) holds a Carson band of $180$ kHz (cyan), with $20$ kHz to spare.', short:'Channels of the FM broadcast band.'},
{t:'p', text:'For example, a station with a $200$ kHz channel and a Carson band of $180$ kHz has $200-180=20$ kHz to spare. The two edges share it: $10$ kHz on each side.'},

{t:'h3', text:'The FM superheterodyne receiver'},
{t:'p', text:'An FM receiver is a <b>superheterodyne</b>, as the AM receiver of Chapter 3 is. A mixer moves every station to one <b>intermediate frequency</b> (IF), here $10.7$ MHz, where one fixed filter selects it.'},
{t:'eqbox', cap:'Step 1 · Mixer', tex:'f_{LO}-f_c=f_{IF}=10.7\\ \\text{MHz}',
 after:'The RF stage and the local oscillator are tuned together. Every station then reaches the same IF filter, $200$ kHz wide.'},
{t:'p', text:'A second frequency also reaches the IF. With the oscillator above the station, a signal at $f_{LO}+f_{IF}$ also mixes down to $f_{IF}$. It is the <b>image</b>.'},
{t:'eqbox', cap:'Step 2 · Image', tex:'f_{im}=f_{LO}+f_{IF}=f_c+2f_{IF}=f_c+21.4\\ \\text{MHz}',
 after:'A station at $f_{im}$ also lands at $10.7$ MHz. The RF stage must remove it.'},
{t:'box', kind:'warn', hd:'Amplitude carries no message', html:'In FM the message is in the angle. Any amplitude change is noise or fading, so the limiter removes it before the discriminator.'},
{t:'fig', svg:()=>narrow(figFmRx(),64), cap:'The FM superheterodyne receiver. The mixer moves every station to $10.7$ MHz. A limiter removes amplitude changes, a discriminator recovers $m(t)$, and de-emphasis undoes the pre-emphasis of the transmitter.', short:'The FM superheterodyne receiver.'},
{t:'p', text:'For example, the FM band is $20$ MHz wide and $2f_{IF}=21.4$ MHz. The image lies $21.4$ MHz from the station, more than the width of the band. So it always falls outside $88$ to $108$ MHz.'},

{t:'ex', hd:'Example 4.8 — tuning an FM receiver', rows:[
 ['Given','A receiver with $f_{IF}=10.7$ MHz and its oscillator above the station tunes to $98.1$ MHz.'],
 ['Find','$f_{LO}$, the image and the IF band.'],
 ['Method','The oscillator sits $f_{IF}$ above the station, and the image sits $f_{IF}$ above the oscillator. The IF filter is centred on $f_{IF}$ and has the width of one channel.'],
 ['Step 1 · Oscillator and image','Add $f_{IF}$ twice. $$\\begin{aligned}f_{LO}&=f_c+f_{IF}=98.1+10.7=108.8\\ \\text{MHz}\\\\f_{im}&=f_{LO}+f_{IF}=108.8+10.7=119.5\\ \\text{MHz}\\end{aligned}$$ The image is outside $88$ to $108$ MHz, so the RF stage can reject it.'],
 ['Step 2 · IF band','The channel is $200$ kHz wide, so the filter spans $\\pm0.1$ MHz about $f_{IF}$. $$10.7\\pm0.1\\ \\text{MHz}=10.6\\text{ to }10.8\\ \\text{MHz}$$ The $180$ kHz Carson band of the station fits inside it.'],
 ['Solution','$f_{LO}=108.8$ MHz, $f_{im}=119.5$ MHz, and the IF band is $10.6$ to $10.8$ MHz.'],
 ['Check','$f_{LO}-f_c=108.8-98.1=10.7$ MHz, and $f_{im}-f_{LO}=119.5-108.8=10.7$ MHz.']
]},
{t:'fig', svg:()=>narrow(figExFmRx(),60), cap:'Example 4.8: the FM band (amber) holds the station at $98.1$ MHz (cyan). The oscillator is $10.7$ MHz above it (violet), and the image another $10.7$ MHz up (red).', short:'Example 4.8: station, oscillator and image.'},
{t:'box', kind:'err', hd:'Common error', html:'Put the image at $f_c+2f_{IF}=119.5$ MHz, not at $f_c-f_{IF}=87.4$ MHz. The value $87.4$ MHz is $f_{LO}$ for an oscillator below the station.'},

{t:'h3', text:'The limiter'},
{t:'p', text:'Any change of amplitude in an FM wave is noise or fading. A <b>limiter</b> removes it in two steps: a hard limiter keeps only the sign, and a bandpass filter rebuilds a sinusoid.'},
{t:'eqbox', cap:'Step 1 · Hard limiting', tex:'\\operatorname{sgn}\\big(A(t)\\cos\\theta(t)\\big)=\\operatorname{sgn}\\big(\\cos\\theta(t)\\big),\\qquad A(t)>0',
 after:'A positive amplitude does not change the sign, so $A(t)$ disappears.'},
{t:'p', text:'As a function of $\\theta$, the output is a square wave of period $2\\pi$. It is even in $\\theta$, so its series has only cosines. A shift of $\\theta$ by $\\pi$ changes its sign, which leaves only odd harmonics.'},
{t:'eqbox', cap:'Step 2 · Fourier series in the angle', tex:'\\begin{aligned}\\operatorname{sgn}(\\cos\\theta)&=\\frac{4}{\\pi}\\Big(\\cos\\theta-\\frac13\\cos3\\theta+\\frac15\\cos5\\theta-\\cdots\\Big)\\\\a_1&=\\frac1\\pi\\int_{-\\pi}^{\\pi}\\operatorname{sgn}(\\cos\\theta)\\cos\\theta\\,\\mathrm{d}\\theta\\\\&=\\frac1\\pi\\int_{-\\pi}^{\\pi}|\\cos\\theta|\\,\\mathrm{d}\\theta=\\frac4\\pi\\end{aligned}',
 after:'The filter keeps the fundamental, so its coefficient $a_1$ is the one needed. The product $\\operatorname{sgn}(\\cos\\theta)\\cos\\theta$ is $|\\cos\\theta|$, whose integral over a period is $4$.'},
{t:'p', text:'The term $\\cos3\\theta$ sits near $3f_{IF}$, so a bandpass filter at the IF removes it and every higher harmonic.'},
{t:'eqbox', cap:'Step 3 · Bandpass filter at the IF', tex:'v(t)=\\frac{4}{\\pi}\\cos\\theta(t)',
 after:'The output keeps the angle and has constant amplitude.'},
{t:'fig', svg:()=>narrow(figLimiter(),64), cap:'An FM wave whose amplitude changes by $\\pm40\\,\\%$ (dashed), the limiter output, which keeps only its sign, and the bandpass output. The last is a sinusoid of constant amplitude with the same angle.', short:'The limiter.'},
{t:'p', text:'For example, an FM wave $A(t)\\cos\\theta(t)$ with $0.6\\le A(t)\\le1.4$ enters the limiter and its filter. The output amplitude is $4/\\pi\\approx1.27$, whatever $A(t)$ was.'},

{t:'h3', text:'FM stereo: the composite signal'},
{t:'p', text:'FM stereo sends a left channel $m_L(t)$ and a right channel $m_R(t)$ on one carrier. A mono receiver must still play both, so the transmitter sends their sum and their difference.'},
{t:'eqbox', cap:'Step 1 · Sum and difference', tex:'S(t)=m_L(t)+m_R(t),\\qquad D(t)=m_L(t)-m_R(t)',
 after:'Each channel has $W=15$ kHz. A mono listener needs only $S(t)$.'},
{t:'p', text:'The difference is moved above the audio band as DSB-SC on $38$ kHz. A <b>pilot</b> tone at half that frequency goes with it.'},
{t:'eqbox', cap:'Step 2 · Composite signal', tex:'x(t)=S(t)+A_p\\cos(2\\pi f_pt)+D(t)\\cos(4\\pi f_pt),\\qquad f_p=19\\ \\text{kHz}',
 after:'$D(t)$ is DSB-SC on $2f_p=38$ kHz. The pilot at $19$ kHz lets the receiver rebuild that carrier. The composite $x(t)$ then frequency-modulates the carrier.'},
{t:'eqbox', cap:'Step 3 · Band of the composite', tex:'38\\pm15\\ \\text{kHz}=23\\text{ to }53\\ \\text{kHz}',
 after:'DSB-SC of a $15$ kHz signal fills $15$ kHz on each side of $38$ kHz. The gap from $15$ to $23$ kHz leaves room for the pilot, which a narrow filter can pick out.'},
{t:'fig', svg:()=>narrow(figStereo(),60), cap:'The composite signal that frequency-modulates the carrier. The sum sits in $0$ to $15$ kHz, the pilot at $19$ kHz, and the difference as DSB-SC in $23$ to $53$ kHz.', short:'The FM stereo composite signal.'},
{t:'p', text:'For example, a mono receiver passes the discriminator output through a $15$ kHz lowpass filter. Only $S(t)=m_L+m_R$ lies below $15$ kHz, so it plays the sum. That is why stereo FM works with mono receivers.'},

{t:'h3', text:'FM stereo: the decoder'},
{t:'p', text:'A stereo receiver recovers $D(t)$ by synchronous demodulation. That needs a $38$ kHz carrier locked to the one of the transmitter, and the receiver makes it from the pilot.'},
{t:'eqbox', cap:'Step 1 · Double the pilot', tex:'\\cos^2(2\\pi f_pt)=\\tfrac12+\\tfrac12\\cos(4\\pi f_pt)',
 after:'Square the pilot and remove the constant. This gives a $38$ kHz carrier locked to the one of the transmitter.'},
{t:'eqbox', cap:'Step 2 · Synchronous demodulation', tex:'\\begin{aligned}2D(t)\\cos^2(4\\pi f_pt)&=D(t)+D(t)\\cos(8\\pi f_pt)\\\\&\\xrightarrow{\\ \\text{LPF}\\ }D(t)\\end{aligned}',
 after:'Multiply the $23$ to $53$ kHz band, $D(t)\\cos(4\\pi f_pt)$, by $2\\cos(4\\pi f_pt)$, and use $2\\cos^2x=1+\\cos2x$. The term at $76$ kHz is filtered out.'},
{t:'eqbox', cap:'Step 3 · Matrix', tex:'L=\\tfrac12(S+D),\\qquad R=\\tfrac12(S-D)',
 after:'Add and subtract: $S+D=2m_L$ and $S-D=2m_R$.'},
{t:'fig', svg:()=>narrow(figStereoRx(),64), cap:'The stereo decoder, in three branches. A lowpass filter gives $S$. The pilot, doubled, demodulates the $23$ to $53$ kHz band to give $D$. A matrix forms $L$ and $R$.', short:'The FM stereo decoder.'},
{t:'p', text:'For example, at one instant the decoder has $S=1.2$ and $D=-0.4$. Then $R=\\tfrac12(S-D)=\\tfrac12(1.2+0.4)=0.8$.'},

{t:'ex', hd:'Example 4.9 — a stereo composite', rows:[
 ['Given','A stereo transmitter sends $m_L(t)=\\cos(2\\pi\\,2000\\,t)$ and $m_R(t)=\\cos(2\\pi\\,5000\\,t)$, with a pilot $0.2\\cos(2\\pi\\,19000\\,t)$.'],
 ['Find','The composite $x(t)$, its lines and its bandwidth $W$, and what a mono and a stereo receiver play.'],
 ['Method','Form $S$ and $D$, then shift $D$ to $38$ kHz with a product-to-sum identity to list the lines. Decode with a lowpass filter for mono, and with synchronous demodulation and the matrix for stereo.'],
 ['Step 1 · Sum and difference','Add and subtract the two channels. $$\\begin{aligned}S(t)&=\\cos(2\\pi\\,2000\\,t)+\\cos(2\\pi\\,5000\\,t)\\\\D(t)&=\\cos(2\\pi\\,2000\\,t)-\\cos(2\\pi\\,5000\\,t)\\end{aligned}$$'],
 ['Step 2 · Shift the difference','Use $\\cos a\\cos b=\\tfrac12[\\cos(a-b)+\\cos(a+b)]$ on each tone. Each tone moves to $38$ kHz plus and minus its frequency. $$\\begin{aligned}D(t)\\cos(2\\pi\\,38\\text{k}\\,t)&=\\tfrac12\\cos(2\\pi\\,36\\text{k}\\,t)+\\tfrac12\\cos(2\\pi\\,40\\text{k}\\,t)\\\\&\\quad-\\tfrac12\\cos(2\\pi\\,33\\text{k}\\,t)-\\tfrac12\\cos(2\\pi\\,43\\text{k}\\,t)\\end{aligned}$$'],
 ['Step 3 · The lines','Collect the composite. $$x(t)=S(t)+0.2\\cos(2\\pi\\,19\\text{k}\\,t)+D(t)\\cos(2\\pi\\,38\\text{k}\\,t)$$ Its lines are $1$ at $2$ and $5$ kHz and $0.2$ at $19$ kHz. The difference gives $\\tfrac12$ at $36$ and $40$ kHz and $-\\tfrac12$ at $33$ and $43$ kHz. The highest line gives $W=43$ kHz.'],
 ['Step 4 · Mono receiver','A $15$ kHz lowpass filter passes only the lines at $2$ and $5$ kHz. $$x(t)\\xrightarrow{\\ \\text{LPF }15\\text{ kHz}\\ }\\cos(2\\pi\\,2000\\,t)+\\cos(2\\pi\\,5000\\,t)$$ The listener hears both tones from one speaker.'],
 ['Step 5 · Difference channel','Multiply the band about $38$ kHz by $2\\cos(2\\pi\\,38\\text{k}\\,t)$ and lowpass filter. $$\\begin{aligned}2\\big[D(t)\\cos(2\\pi\\,38\\text{k}\\,t)\\big]\\cos(2\\pi\\,38\\text{k}\\,t)&=D(t)+D(t)\\cos(2\\pi\\,76\\text{k}\\,t)\\\\&\\xrightarrow{\\ \\text{LPF}\\ }D(t)\\end{aligned}$$'],
 ['Step 6 · Matrix','Add and subtract $S$ and $D$. $$\\begin{aligned}L&=\\tfrac12(S+D)=\\cos(2\\pi\\,2000\\,t)\\\\R&=\\tfrac12(S-D)=\\cos(2\\pi\\,5000\\,t)\\end{aligned}$$'],
 ['Solution','$W=43$ kHz. The mono receiver plays $\\cos(2\\pi\\,2000\\,t)+\\cos(2\\pi\\,5000\\,t)$. The stereo receiver gives $L=\\cos(2\\pi\\,2000\\,t)$ and $R=\\cos(2\\pi\\,5000\\,t)$.'],
 ['Check','$L+R=S$ and $L-R=D$ at every $t$.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExStA(), cap:'Example 4.9: the lines of $x(t)$ for $f>0$. The sum (cyan) is below $15$ kHz, the pilot (amber) at $19$ kHz, and the difference (violet) about $38$ kHz.'},
 {svg:()=>figExStB(), cap:'Example 4.9: the decoder outputs over $1$ ms. The left channel is the $2$ kHz tone and the right channel the $5$ kHz tone (dashed).'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Demodulate the $23$ to $53$ kHz band with the doubled pilot at $38$ kHz, not with the $19$ kHz pilot itself. The band is centred on $38$ kHz.'},

{t:'h3', text:'FM broadcasting around us'},
{t:'box', kind:'def', hd:'One band, one plan', html:'Each station gets $200$ kHz. For a mono $15$ kHz message, its Carson band of $180$ kHz fits inside, with a small guard on each side.'},
{t:'box', kind:'def', hd:'Stereo that mono can hear', html:'The sum $m_L+m_R$ stays below $15$ kHz, where every receiver listens. Stereo receivers also decode the band above it.'},
...gallery(GAL_FM),
{t:'box', kind:'warn', hd:'Noise and pre-emphasis', html:'FM noise grows with audio frequency. Lifting the high audio before transmission, and lowering it after detection, reduces that noise.'},

/* ---------------------------------------------------------------- 4.6 */
{t:'h2', num:'4.6', text:'Summary'},

{t:'h3', text:'AM and FM compared'},
{t:'p', text:'One tone with $f_m=5$ kHz can be sent three ways. Each way trades bandwidth against what the receiver must do.'},
{t:'ol', items:[
 'Conventional AM: the amplitude carries the message. $B_T=2W$, and an envelope detector receives it.',
 'Narrowband FM, $\\beta\\ll1$: the same $2W$, with the sidebands in quadrature to the carrier.',
 'Wideband FM: $B_c=2(\\beta+1)W$. The amplitude stays constant, and a discriminator or a PLL receives it.'
]},
{t:'figrow', n:3, items:[
 {svg:()=>figFmFamily(0), cap:'Conventional AM with $a=0.5$: the carrier and two sidebands of $0.25$, in $2W$.'},
 {svg:()=>figFmFamily(1), cap:'Narrowband FM with $\\beta=0.2$: the same $2W$, with the lower sideband negative.'},
 {svg:()=>figFmFamily(2), cap:'Wideband FM with $\\beta=5$: many lines, in a Carson band of $60$ kHz.'}
]},
{t:'box', kind:'ok', hd:'The trade', html:'Wideband FM spends bandwidth. In return the amplitude carries nothing, so a limiter removes amplitude changes from the channel. Chapter 6 measures what the extra bandwidth buys against noise.'},
{t:'p', text:'For example, a channel changes the amplitude of the wave slowly, by up to $\\pm30\\,\\%$. Wideband FM with a limiter still gives the message exactly, because the limiter removes the change. An envelope detector would pass it to the AM output.'},

{t:'h3', text:'Quick check'},
{t:'p', text:'Each question needs no calculation on paper. The answer and its reason follow the question.'},
{t:'q', n:'1', text:'Modulation index. FM by $m(t)=\\cos(2\\pi\\,1000\\,t)$ with $k_f=4$ kHz per unit of $m$. What is the index?', ans:'$4$. $\\beta=k_f\\max|m|/f_m=4000/1000=4$.'},
{t:'q', n:'2', text:'Carson bandwidth. FM by a tone with $\\beta=3$ and $f_m=10$ kHz occupies about how much?', ans:'$80$ kHz. $B_c=2(\\beta+1)f_m=2\\cdot4\\cdot10=80$ kHz.'},
{t:'q', n:'3', text:'Zero carrier. As $\\beta$ grows from $0$, where does the carrier line of tone FM first vanish?', ans:'At $\\beta\\approx2.405$. The carrier line is $A_cJ_0(\\beta)$, and the first zero of $J_0$ is at $2.405$.'},
{t:'q', n:'4', text:'Frequency multiplier. An FM wave with $\\Delta f_{\\max}=2$ kHz passes a $\\times8$ frequency multiplier. What is the new peak deviation?', ans:'$16$ kHz. The multiplier multiplies the whole angle by $8$, so $\\Delta f_{\\max}$ becomes $8\\cdot2=16$ kHz.'},
{t:'q', n:'5', text:'FM power. An FM wave of amplitude $10$ V with $\\beta=5$ drives $1\\ \\Omega$. What is its power?', ans:'$50$ W. $P_u=A_c^2/2=100/2=50$ W for every $\\beta$.'},
{t:'q', n:'6', text:'Image frequency. An FM receiver with $f_{IF}=10.7$ MHz and its oscillator above the station tunes to $90.1$ MHz. Where is the image?', ans:'At $111.5$ MHz. $f_{im}=f_c+2f_{IF}=90.1+21.4=111.5$ MHz.'},

{t:'h3', text:'Summary of results'},
{t:'table', cap:'Summary of Chapter 4: angle modulation.', head:['Question','Result','Anchor'], rows:[
 ['How are PM and FM written through the phase $\\phi(t)$?','PM: $\\phi(t)=k_p\\,m(t)$. FM: $\\phi(t)=2\\pi k_f\\int_{-\\infty}^{t}m(\\tau)\\,\\mathrm{d}\\tau$, so $f_i(t)=f_c+k_f\\,m(t)$.','PS CH4.1'],
 ['How are FM and PM related?','FM by $m(t)$ is PM by the integral of $m(t)$. PM by $m(t)$ is FM by the derivative of $m(t)$.','PS CH4.1'],
 ['How are the deviations and indices defined?','$\\Delta\\phi_{\\max}=k_p\\max|m(t)|$ and $\\Delta f_{\\max}=k_f\\max|m(t)|$. Then $\\beta_p=\\Delta\\phi_{\\max}$ and $\\beta_f=\\Delta f_{\\max}/W$.','PS CH4.1'],
 ['What does narrowband angle modulation look like?','For $|\\phi(t)|\\ll1$, $u(t)\\approx A_c\\cos(2\\pi f_ct)-A_c\\,\\phi(t)\\sin(2\\pi f_ct)$. It occupies $2W$, as AM does.','PS CH4.1'],
 ['What is the spectrum of angle modulation by a tone?','$u(t)=\\sum_{n}A_cJ_n(\\beta)\\cos\\big(2\\pi(f_c+nf_m)t\\big)$: lines $f_m$ apart, with $J_{-n}(\\beta)=(-1)^nJ_n(\\beta)$.','PS CH4.2.1'],
 ['What is the power of an angle-modulated wave?','$P_u=A_c^2/2$ for every $\\beta$, because $\\sum_nJ_n^2(\\beta)=1$. The message only moves power between lines.','PS CH4.2.1'],
 ['What is Carson\'s rule?','$B_c=2(\\beta+1)W=2(\\Delta f_{\\max}+W)$. For a tone with a whole-number $\\beta$ up to $9$ it holds at least $99\\,\\%$ of the power.','PS CH4.2.1, 4.2.2'],
 ['How does the bandwidth of a tone change with $f_m$?','FM: $B_c=2(k_fa+f_m)$, almost fixed when $k_fa\\gg f_m$. PM: $B_c=2(k_pa+1)f_m$, which grows in proportion to $f_m$.','PS CH4.2.1'],
 ['How does Armstrong FM reach a large deviation?','It makes narrowband FM and multiplies the frequency by $n$, which multiplies $f_c$ and $\\phi(t)$ by $n$. A mixer then moves the carrier.','PS CH4.3'],
 ['How does a discriminator recover $m(t)$?','A filter with $|H(f)|$ linear about $f_c$ turns the frequency into the envelope $V_0+kk_f\\,m(t)$. An envelope detector reads it.','PS CH4.3'],
 ['What does a phase-locked loop give out?','With a large loop gain, $v(t)=(k_f/k_v)\\,m(t)$. With $G(f)=g$ the loop is a first-order lowpass with corner $K=k_vg$.','PS CH4.3'],
 ['How is FM stereo built and received?','$x(t)=S(t)+A_p\\cos(2\\pi f_pt)+D(t)\\cos(4\\pi f_pt)$, $f_p=19$ kHz. Mono keeps $S$. Stereo doubles the pilot to recover $D$.','PS CH4.4']
]},
{t:'box', kind:'ok', hd:'Method', html:'Write the phase, find $\\beta$, and read the lines and the bandwidth from Carson\'s rule. The power does not depend on the message. At the receiver, turn frequency into amplitude, or track the phase with a loop. Chapter 5 adds the random processes that model noise.'},

{t:'h3', text:'Projects to try'},
{t:'p', text:'Four optional projects use the chapter on real and computed signals. Each gives an aim, what it practises, a few steps and what to look for.'},
{t:'box', kind:'def', hd:'An FM radio in software', html:'Send a recording by wideband FM and receive it with a limiter and a discriminator.<br><b>Practises:</b> The FM wave $A_c\\cos\\big(2\\pi f_ct+2\\pi k_f\\int m\\big)$. The differentiator followed by an envelope detector. Why a limiter makes FM blind to amplitude changes.<ol><li>Record a few seconds of speech and normalise it so that $\\max|m(t)|=1$.</li><li>Upsample it and frequency-modulate a carrier well above the audio band, with $\\beta$ near $5$.</li><li>Multiply the wave by a slow random gain, then hard-limit it and filter it about $f_c$.</li><li>Differentiate, detect the envelope, remove the constant and play the result.</li></ol><b>Look for:</b> With the limiter the voice is clean, however the gain moves. Without it the gain changes come through as a loud flutter.'},
{t:'box', kind:'def', hd:'Find the zeros of the carrier', html:'Raise the index of a tone FM wave and watch the carrier line vanish and return.<br><b>Practises:</b> The lines $A_cJ_n(\\beta)$ of tone FM. How the power moves between lines as $\\beta$ grows. A way to measure $k_f$ of a modulator from its spectrum.<ol><li>Frequency-modulate a carrier by a $1$ kHz tone and take a long FFT.</li><li>Raise the tone amplitude in small steps and record the carrier line each time.</li><li>Note each amplitude where the carrier line drops into the noise floor.</li><li>Compare those points with the zeros of $J_0$ and solve for $k_f$.</li></ol><b>Look for:</b> The carrier falls to nothing at a few separate values of $\\beta$, and the total power stays the same throughout.'},
{t:'box', kind:'def', hd:'A PLL demodulator', html:'Build a first-order phase-locked loop sample by sample and demodulate FM with it.<br><b>Practises:</b> The loop: a multiplier, a loop filter and a VCO. The linear model and its gain $K=k_vg$. Losing lock when the deviation is too fast for the loop.<ol><li>Write the loop equations with a small time step.</li><li>Feed it FM by a tone and plot the VCO input against $m(t)$.</li><li>Lower $K$ step by step toward $f_m$ and record the output gain and lag.</li><li>Raise $\\Delta f_{\\max}$ until the phase error no longer stays small.</li></ol><b>Look for:</b> For $K$ well above $f_m$ the output follows $m(t)$. Near $K=f_m$ it shrinks and lags. Too much deviation makes the loop slip cycles, heard as clicks.'},
{t:'box', kind:'def', hd:'A stereo decoder', html:'Build an FM stereo composite from two recordings and decode it.<br><b>Practises:</b> The sum, the pilot and the DSB-SC difference. Rebuilding the $38$ kHz carrier from the pilot. Why a mono receiver still works.<ol><li>Take two different recordings as $m_L$ and $m_R$, sampled well above $106$ kHz.</li><li>Form $S$, $D$ and the composite with a $19$ kHz pilot.</li><li>Decode it: a lowpass filter for $S$, the doubled pilot for $D$, then the matrix.</li><li>Shift the phase of the rebuilt carrier and listen to each channel.</li></ol><b>Look for:</b> With the right phase each channel holds one recording. As the phase error grows, the other recording leaks in and the stereo image narrows.'}

/* ---- END OF CHAPTER ---- */
];
})();
