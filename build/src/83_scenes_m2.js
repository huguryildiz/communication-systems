/* ==========================================================================
   Module 2 — Amplitude modulation.

   The message changes the amplitude of a sinusoidal carrier. The module
   follows the textbook order: double-sideband suppressed-carrier AM, then
   conventional AM with its carrier, then the two ways of saving bandwidth
   (single and vestigial sideband), then the circuits that make and undo
   these signals, the ways many messages share one channel, and the AM
   broadcast receiver.

   Every teaching scene is a slide: one figure on the left, two to four cards
   on the right, a prediction card on each slide, and each teaching section
   closing on a gallery, a laboratory and a code page.

   Colour, as everywhere in this course: cyan is the message and the
   transmitted wave, amber a filter or the channel, violet an intermediate
   quantity (the carrier, a product before its filter), green the received or
   demodulated output, red an error or a distortion. Noise takes no colour.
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
/* the renderer tweens with fractional frames; these figures switch at the midpoint */
const frameOf = (v, last) => v && v.frame!=null ? Math.round(v.frame) : last;
/* draw() inside a group at opacity op; nothing at all below 1 % */
const fade = (a, op, draw) => { if(op < 0.01) return; a.raw(`<g opacity="${op.toFixed(3)}">`); draw(); a.raw('</g>'); };
const TAU = 2*Math.PI;

/* A seeded generator, so every noisy figure is the same on every build. */
function rng(seed){ let a=seed>>>0; return function(){
  a=(a+0x6D2B79F5)>>>0; let t=Math.imul(a^(a>>>15),1|a);
  t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }

/* ---- the illustration message ------------------------------------------
   Time in milliseconds. Two tones below 1.5 kHz, so the message changes sign
   several times in the window and its bandwidth is small next to the carrier
   frequencies the figures use. Its peak magnitude on [0, 4] ms is below 1. */
const msg = t => 0.62*Math.sin(TAU*0.5*t) + 0.32*Math.sin(TAU*1.3*t + 0.8);

/* ---- the illustration spectrum ------------------------------------------
   A lowpass message spectrum of bandwidth W: highest at f = 0 and falling to
   a step at |f| = W, so the band edge is visible in every copy. */
const Mshape = (f, W) => Math.abs(f) < W ? 1 - 0.5*Math.abs(f)/W : 0;

/* Speech for the listening buttons: 8 kHz mu-law samples in 77_sounds.js,
   decoded once. */
const SPEECH = {};
function speechRaw(name){
  if(!SPEECH[name]){
    const b = atob(SND[name]), x = new Float32Array(b.length);
    for(let i=0;i<b.length;i++){
      const u = ~b.charCodeAt(i) & 255, e = (u>>4) & 7, m = ((((u&15)<<3) + 0x84) << e) - 0x84;
      x[i] = (u & 128 ? -m : m)/32768;
    }
    SPEECH[name] = x;
  }
  return SPEECH[name];
}
/* Samples y at the rate fs as a signal of time, rebuilt with a windowed sinc,
   times an optional gain g(t). */
function asSound(y, fs, g){
  const K = 8;
  return { dur: y.length/fs, f: t => {
    const u = t*fs, n0 = Math.floor(u); let s = 0;
    for(let n=n0-K+1;n<=n0+K;n++){
      if(n<0 || n>=y.length) continue;
      const d = u-n;
      s += y[n]*(d ? Math.sin(Math.PI*d)/(Math.PI*d) : 1)*(0.5+0.5*Math.cos(Math.PI*d/K));
    }
    return g ? s*g(t) : s; } };
}

/* ======================================================================
   2.0 · the navy opening
   ====================================================================== */
const NAVY = {axis:'rgba(239,231,216,.34)', tick:'#9EACB9', name:'#E6E2D9'};
const T_CY = '#4FBECE', T_GR = '#82C27B', T_VI = '#AC99DC';
function figOpenMsg(){
  const a = P.Axes({w:520,h:130,xr:[0,4],yr:[-1.2,1.2],grid:false,
    xlabel:'t\\;(\\text{ms})', ylabel:'m(t)', chrome:NAVY, pad:{l:46,r:30,t:22,b:34}, xstep:1, ytarget:3});
  a.curve(msg, {color:T_CY, width:2.4, n:800, anim:{delay:0, sweep:'#D9F3F7'}});
  return a.svg();
}
function figOpenAm(){
  const a = P.Axes({w:520,h:130,xr:[0,4],yr:[-2,2],grid:false,
    xlabel:'t\\;(\\text{ms})', ylabel:'u(t)', chrome:NAVY, pad:{l:46,r:30,t:22,b:34}, xstep:1, ytarget:3});
  a.curve(t=>1+0.85*msg(t), {color:T_VI, width:1.4, dash:'5 4', n:600});
  a.curve(t=>(1+0.85*msg(t))*Math.cos(TAU*8*t), {color:T_CY, width:1.5, n:2400, anim:{delay:0.4}});
  return a.svg();
}
function figOpenRx(){
  const a = P.Axes({w:520,h:130,xr:[0,4],yr:[-0.2,2],grid:false,
    xlabel:'t\\;(\\text{ms})', ylabel:'y(t)', chrome:NAVY, pad:{l:46,r:30,t:22,b:34}, xstep:1, ytarget:3});
  a.curve(t=>1+0.85*msg(t), {color:T_GR, width:2.4, n:800, anim:{delay:1.0}});
  return a.svg();
}

/* ======================================================================
   2.1 · introduction to modulation
   ====================================================================== */

/* The carrier and two ways of changing it, in frames: the bare carrier, its
   amplitude following the message, its frequency following the message. */
function figCarrier(v){
  const f = frameOf(v, 2), fc = 4;
  const a = P.Axes(SZ({xr:[0,4],yr:[-1.9,1.9],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{amplitude}',xstep:1,ytarget:4}));
  /* the instantaneous phase of the frequency-modulated wave: the integral of
     fc + 1.6 m(t), taken numerically on a fine grid */
  const N = 4000, ph = new Float64Array(N+1);
  for(let i=1;i<=N;i++){ const t = 4*(i-0.5)/N; ph[i] = ph[i-1] + TAU*(fc + 1.6*msg(t))*4/N; }
  const phase = t => { const u = Math.max(0, Math.min(N, t/4*N)), k = Math.min(N-1, Math.floor(u)); return ph[k] + (u-k)*(ph[k+1]-ph[k]); };
  if(f===0) a.curve(t=>Math.cos(TAU*fc*t), {color:C.mid, width:2, n:1600});
  if(f===1){
    a.curve(t=>1+0.7*msg(t), {color:C.in, width:1.5, dash:'6 4', n:600});
    a.curve(t=>(1+0.7*msg(t))*Math.cos(TAU*fc*t), {color:C.in, width:2, n:1600});
  }
  if(f===2){
    a.curve(t=>Math.cos(phase(t)), {color:C.in, width:2, n:2400});
  }
  return a.svg();
}

/* The modulation property in frames: the message spectrum, the copy moved up
   by f_c, the copy moved down, and their sum with the factor one half. */
function figShift(v){
  const f = frameOf(v, 2), W = 4, fc = 20;
  const a = P.Axes(SZ({xr:[-30,30],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xstep:10,ystep:0.5}));
  const M = x => Mshape(x, W);
  if(f===0){
    a.area(M, -W, W, {color:C.dec.in}); a.curve(M, {color:C.in, width:2.2, n:1200});
    a.note(0, 1.1, '|M(f)|', {tex:true, anchor:'middle', color:C.in});
    a.span(-W, W, 0.3, '2W', {tex:true, color:C.muted});
  } else {
    a.curve(M, {color:C.in, width:1.4, dash:'5 4', n:1200});
    const up = x => 0.5*M(x-fc), dn = x => 0.5*M(x+fc);
    a.area(up, fc-W, fc+W, {color:C.dec.in}); a.curve(up, {color:C.in, width:2.4, n:1600});
    a.note(fc, 0.62, '\\tfrac12|M(f-f_c)|', {tex:true, anchor:'middle', color:C.in});
    if(f>=2){
      a.area(dn, -fc-W, -fc+W, {color:C.dec.in}); a.curve(dn, {color:C.in, width:2.4, n:1600});
      a.note(-fc, 0.62, '\\tfrac12|M(f+f_c)|', {tex:true, anchor:'middle', color:C.in});
    }
  }
  return a.svg();
}

/* ======================================================================
   2.2 · double-sideband suppressed-carrier AM
   ====================================================================== */

/* The product in three frames: the message, the carrier, the product with
   the message drawn as its envelope. The phase reversals sit where m(t)
   crosses zero. */
const DSB_ZEROS = (() => { const z = []; let p = msg(0);
  for(let i=1;i<=4000;i++){ const t = 4*i/4000, q = msg(t); if(p*q < 0) z.push(t); p = q; } return z; })();
function figDsb(v){
  const f = frameOf(v, 2), fc = 8;
  const a = P.Axes({w:560,h:120,xr:[0,4],yr:[-1.2,1.2],xlabel:'',ylabel:'m(t)',pad:{l:58,r:26,t:30,b:16},xstep:1,ytarget:3});
  a.curve(msg, {color:C.in, width:2.2, n:800});
  const b = P.Axes({w:560,h:120,xr:[0,4],yr:[-1.2,1.2],xlabel:'',ylabel:'c(t)',pad:{l:58,r:26,t:30,b:16},xstep:1,ytarget:3});
  fade(b, f>=1 ? 1 : 0.18, ()=>b.curve(t=>Math.cos(TAU*fc*t), {color:C.mid, width:1.6, n:1600}));
  const c = P.Axes({w:560,h:170,xr:[0,4],yr:[-1.2,1.2],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)',pad:{l:58,r:26,t:30,b:44},xstep:1,ytarget:3});
  fade(c, f>=2 ? 1 : 0.18, ()=>{
    c.curve(msg, {color:C.in, width:1.3, dash:'6 4', n:800});
    c.curve(t=>-msg(t), {color:C.in, width:1.3, dash:'6 4', n:800});
    c.curve(t=>msg(t)*Math.cos(TAU*fc*t), {color:C.in, width:1.8, n:2400});
    DSB_ZEROS.forEach(t=>c.vline(t, {color:C.err, width:1.2, dash:'3 3'}));
  });
  return stack(560, [[a.svg(),120],[b.svg(),120],[c.svg(),170]]);
}

/* The DSB-SC spectrum in frames: the message, the two half-height copies,
   then the two sidebands of the upper copy named and the bandwidth marked. */
function figDsbSpec(v){
  const f = frameOf(v, 2), W = 5, fc = 20;
  const a = P.Axes(SZ({xr:[-30,30],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xstep:10,ystep:0.5}));
  const M = x => Mshape(x, W), U = x => 0.5*M(x-fc) + 0.5*M(x+fc);
  if(f===0){
    a.area(M, -W, W, {color:C.dec.in}); a.curve(M, {color:C.in, width:2.2, n:1200});
    a.note(0, 1.12, '|M(f)|', {tex:true, anchor:'middle', color:C.in});
    a.span(0, W, 0.3, 'W', {tex:true, color:C.muted});
    return a.svg();
  }
  a.area(x=>0.5*M(x-fc), fc-W, fc+W, {color:C.dec.in});
  a.area(x=>0.5*M(x+fc), -fc-W, -fc+W, {color:C.dec.in});
  a.curve(U, {color:C.in, width:2.4, n:2000});
  a.note(fc, 0.86, '\\tfrac{A_c}{2}|M(f-f_c)|', {tex:true, anchor:'middle', color:C.in});
  a.note(-fc, 0.86, '\\tfrac{A_c}{2}|M(f+f_c)|', {tex:true, anchor:'middle', color:C.in});
  if(f>=2){
    a.vline(fc, {color:C.muted}); a.vline(-fc, {color:C.muted});
    a.note(fc+W/2, 0.6, '\\text{USB}', {tex:true, anchor:'middle', color:C.muted, fs:13});
    a.note(fc-W/2, 0.6, '\\text{LSB}', {tex:true, anchor:'middle', color:C.muted, fs:13});
    a.note(-fc-W/2, 0.6, '\\text{USB}', {tex:true, anchor:'middle', color:C.muted, fs:13});
    a.note(-fc+W/2, 0.6, '\\text{LSB}', {tex:true, anchor:'middle', color:C.muted, fs:13});
    a.span(fc-W, fc+W, 1.12, 'B_T=2W', {tex:true, color:C.h});
  }
  return a.svg();
}

/* The worked example: m(t) = 2cos(2 pi 1000 t), A_c = 5, f_c = 10 kHz. Frame
   one is the wave in time, frame two its spectrum: four impulses of weight
   A_c a/4 = 2.5 at +-9 and +-11 kHz. */
function figExDsb(v){
  const f = frameOf(v, 1);
  if(f===0){
    const a = P.Axes(SZ({xr:[0,2],yr:[-12,12],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)\\;(\\text{V})',xstep:0.5,ystep:5}));
    a.curve(t=>10*Math.cos(TAU*t), {color:C.in, width:1.3, dash:'6 4', n:600});
    a.curve(t=>-10*Math.cos(TAU*t), {color:C.in, width:1.3, dash:'6 4', n:600});
    a.curve(t=>10*Math.cos(TAU*t)*Math.cos(TAU*10*t), {color:C.in, width:1.8, n:2400});
    a.note(1.05, 10.5, '\\pm A_c\\,m(t)', {tex:true, color:C.in});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-14,14],yr:[0,3.3],xlabel:'f\\;(\\text{kHz})',ylabel:'U(f)',xstep:2,ystep:1}));
  [-11,-9,9,11].forEach(x=>a.impulse(x, 2.5, {color:C.in, label:false}));
  /* weights sit on the side away from the carrier lines at +-f_c */
  [-11,9].forEach(x=>a.note(x-0.25, 2.62, '(2.5)', {tex:true, anchor:'end', color:C.in, fs:13}));
  [-9,11].forEach(x=>a.note(x+0.25, 2.62, '(2.5)', {tex:true, anchor:'start', color:C.in, fs:13}));
  a.vline(10, {color:C.muted}); a.vline(-10, {color:C.muted});
  a.note(10, 3.05, 'f_c', {tex:true, anchor:'middle', color:C.muted});
  a.note(-10, 3.05, '-f_c', {tex:true, anchor:'middle', color:C.muted});
  return a.svg();
}

/* The power of the example wave: u^2(t) and its time average. */
function figDsbPower(){
  const a = P.Axes(SZ({xr:[0,2],yr:[0,110],xlabel:'t\\;(\\text{ms})',ylabel:'u^2(t)\\;(\\text{V}^2)',xstep:0.5,ystep:25}));
  a.curve(t=>{ const u = 10*Math.cos(TAU*t)*Math.cos(TAU*10*t); return u*u; }, {color:C.in, width:1.6, n:3000});
  a.hline(25, {color:C.mid, width:2, dash:'7 5', opacity:1});
  return a.svg();
}

/* Coherent demodulation: the block diagram above, the output below. The
   local carrier has phase error phi; the output is (A_c/2) m(t) cos(phi). */
function figDemod(v){
  const phi = (v && v.phi!=null ? v.phi : 30)*Math.PI/180;
  const d = P.blocks({w:560,h:130,items:[
    {t:'text',x:18,y:56,label:'u(t)',tex:true,anchor:'start',fs:15,color:C.in},
    {t:'arrow',x1:60,y1:60,x2:150,y2:60,color:C.in},
    {t:'box',x:150,y:36,w:48,h:48,label:'\\times',tex:true,fs:18},
    {t:'arrow',x1:174,y1:124,x2:174,y2:84,color:C.mid},
    {t:'text',x:190,y:118,label:'\\cos(2\\pi f_ct+\\phi)',tex:true,anchor:'start',fs:14,color:C.mid},
    {t:'arrow',x1:198,y1:60,x2:300,y2:60,color:C.mid},
    {t:'box',x:300,y:30,w:110,h:60,label:'\\text{LPF}',tex:true,color:C.h},
    {t:'arrow',x1:410,y1:60,x2:520,y2:60,label:'y(t)',tex:true,color:C.out}
  ]});
  const a = P.Axes({w:560,h:260,xr:[0,4],yr:[-0.6,0.6],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{amplitude}',
    pad:{l:58,r:26,t:30,b:44},xstep:1,ystep:0.3});
  a.curve(t=>0.5*msg(t), {color:C.in, width:1.5, dash:'6 4', n:800});
  a.curve(t=>0.5*msg(t)*Math.cos(phi), {color:C.out, width:2.6, n:800});
  return stack(560, [[d,130],[a.svg(),260]]);
}

/* A frequency error: the output is m(t) cos(2 pi df t), the message under a
   slow cosine. Time in seconds; the message here is a 10 Hz tone so that the
   slow factor can be seen over one second. */
function figSync(v){
  const df = v && v.df!=null ? v.df : 1;
  const a = P.Axes(SZ({xr:[0,1],yr:[-1.25,1.25],xlabel:'t\\;(\\text{s})',ylabel:'y(t)',xstep:0.25,ystep:0.5}));
  a.curve(t=>Math.cos(TAU*df*t), {color:C.err, width:1.4, dash:'6 4', n:600});
  a.curve(t=>-Math.cos(TAU*df*t), {color:C.err, width:1.4, dash:'6 4', n:600});
  a.curve(t=>Math.cos(TAU*10*t)*Math.cos(TAU*df*t), {color:C.out, width:2, n:1600});
  return a.svg();
}

/* ======================================================================
   2.3 · conventional AM
   ====================================================================== */

/* The normalised illustration message: msg(t) divided by its largest
   magnitude on [0, 4] ms, so that min m_n and max m_n reach -1 or +1. */
const MSG_PEAK = (() => { let p = 0; for(let i=0;i<=8000;i++) p = Math.max(p, Math.abs(msg(4*i/8000))); return p; })();
const msgN = t => msg(t)/MSG_PEAK;

/* Speech scaled to a peak of one, the normalised message of the listening
   buttons. */
function speechN(){
  const x = speechRaw('apollo11');
  if(!SPEECH.norm){ let pk = 0; for(let i=0;i<x.length;i++) pk = Math.max(pk, Math.abs(x[i]));
    SPEECH.norm = Float32Array.from(x, v => v/pk); }
  return SPEECH.norm;
}
/* What an ideal envelope detector hands on: |1 + a m_n| with its constant
   removed, or |m_n| for a wave with no carrier at all (a = Infinity). */
function envSound(a){
  const x = speechN(), y = new Float32Array(x.length);
  for(let i=0;i<x.length;i++) y[i] = isFinite(a) ? Math.abs(1 + a*x[i]) - 1 : Math.abs(x[i]);
  let m = 0; for(let i=0;i<y.length;i++) m += y[i]; m /= y.length;
  for(let i=0;i<y.length;i++) y[i] -= m;
  return asSound(y, 8000);
}

/* The conventional AM wave for an index a set by the slider. The envelope
   1 + a m_n(t) is dashed; where it goes negative the true envelope of the
   wave is its magnitude, drawn red. */
function figAm(v){
  const a = v && v.a!=null ? v.a : 0.8, fc = 8;
  const ax = P.Axes(SZ({xr:[0,4],yr:[-2.7,2.7],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)/A_c',xstep:1,ystep:1}));
  const e = t => 1 + a*msgN(t);
  ax.curve(t=>e(t)*Math.cos(TAU*fc*t), {color:C.in, width:1.6, n:2400});
  ax.curve(e, {color:C.in, width:1.4, dash:'6 4', n:800});
  ax.curve(t=>-e(t), {color:C.in, width:1.4, dash:'6 4', n:800});
  if(a > 1){
    ax.curve(t=>e(t) < 0 ? -e(t) : NaN, {color:C.err, width:2.6, n:1600});
    ax.curve(t=>e(t) < 0 ? e(t) : NaN, {color:C.err, width:2.6, n:1600});
  }
  ax.hline(0, {color:C.muted});
  return ax.svg();
}

/* The envelope detector in frames: its output |1 + a m_n| for a = 0.7, for
   a = 1.4, and |m_n| for a DSB-SC wave; the wanted 1 + a m_n is dashed. */
function figEnv(v){
  const f = frameOf(v, 2), a = [0.7, 1.4, 1][f];
  const ax = P.Axes(SZ({xr:[0,4],yr:[-1.6,2.7],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{detector output}',xstep:1,ystep:1}));
  if(f < 2){
    ax.curve(t=>1 + a*msgN(t), {color:C.in, width:1.5, dash:'6 4', n:800});
    ax.curve(t=>Math.abs(1 + a*msgN(t)), {color:C.out, width:2.6, n:1200});
    if(f===1) ax.curve(t=>1 + a*msgN(t) < 0 ? Math.abs(1 + a*msgN(t)) : NaN, {color:C.err, width:3, n:1200});
  } else {
    ax.curve(msgN, {color:C.in, width:1.5, dash:'6 4', n:800});
    ax.curve(t=>Math.abs(msgN(t)), {color:C.out, width:2.6, n:1200});
    ax.curve(t=>msgN(t) < 0 ? Math.abs(msgN(t)) : NaN, {color:C.err, width:3, n:1200});
  }
  return ax.svg();
}

/* The AM spectrum in frames: the normalised message spectrum, then the
   carrier impulses and the two scaled copies. A_c = 1 and a = 0.6. */
function figAmSpec(v){
  const f = frameOf(v, 1), W = 5, fc = 20, a = 0.6;
  const ax = P.Axes(SZ({xr:[-30,30],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xstep:10,ystep:0.5}));
  const M = x => Mshape(x, W);
  if(f===0){
    ax.area(M, -W, W, {color:C.dec.in}); ax.curve(M, {color:C.in, width:2.2, n:1200});
    ax.note(0, 1.12, '|M_n(f)|', {tex:true, anchor:'middle', color:C.in});
    return ax.svg();
  }
  const U = x => 0.5*a*M(x-fc) + 0.5*a*M(x+fc);
  ax.area(x=>0.5*a*M(x-fc), fc-W, fc+W, {color:C.dec.in});
  ax.area(x=>0.5*a*M(x+fc), -fc-W, -fc+W, {color:C.dec.in});
  ax.curve(U, {color:C.in, width:2.2, n:2000});
  ax.impulse(fc, 0.5, {color:C.mid, label:false}); ax.impulse(-fc, 0.5, {color:C.mid, label:false});
  ax.note(fc+0.8, 0.58, '\\tfrac{A_c}{2}\\delta(f-f_c)', {tex:true, color:C.mid});
  ax.note(-fc+0.8, 0.58, '\\tfrac{A_c}{2}\\delta(f+f_c)', {tex:true, color:C.mid});
  ax.note(fc+W, 0.42, '\\tfrac{A_ca}{2}|M_n(f-f_c)|', {tex:true, anchor:'middle', color:C.in, fs:13});
  return ax.svg();
}

/* Carrier and sideband power of one-tone AM with A_c = 1 against the index:
   the carrier stays at 1/2 while the sidebands grow as a^2/4. */
function figAmPower(){
  const ax = P.Axes(SZ({xr:[0,1],yr:[0,0.85],xlabel:'a',ylabel:'\\text{power (W)}',xstep:0.25,ystep:0.25}));
  ax.area(a=>0.5, 0, 1, {color:C.dec.mid});
  ax.area(a=>0.5+a*a/4, 0, 1, {color:C.dec.in});
  ax.curve(a=>0.5, {color:C.mid, width:2.2, n:50});
  ax.curve(a=>0.5+a*a/4, {color:C.in, width:2.6, n:300});
  ax.note(0.05, 0.3, '\\text{carrier }A_c^2/2', {tex:true, color:C.mid});
  ax.note(0.06, 0.74, '\\text{sidebands }A_c^2a^2/4', {tex:true, color:C.in});
  return ax.svg();
}

/* The share of the power in the sidebands against the index: one tone
   (P_mn = 1/2) and a speech-like message (P_mn = 0.1). */
function figEff(){
  const ax = P.Axes(SZ({xr:[0,1],yr:[0,0.4],xlabel:'a',ylabel:'\\eta',xstep:0.25,ystep:0.1}));
  ax.curve(a=>a*a*0.5/(1+a*a*0.5), {color:C.in, width:2.6, n:400});
  ax.curve(a=>a*a*0.1/(1+a*a*0.1), {color:C.in, width:2, dash:'6 4', n:400});
  ax.point(1, 1/3, {color:C.in, r:5});
  ax.note(0.97, 0.355, '\\tfrac13', {tex:true, anchor:'end', color:C.in});
  ax.point(0.5, 1/9, {color:C.mid, r:5});
  ax.note(0.56, 0.085, 'a=0.5', {tex:true, color:C.mid, fs:13});
  return ax.svg();
}

/* Reading the index off the wave: a tone at a = 0.5, with the largest and
   the smallest envelope values marked. */
function figIndex(){
  const a = 0.5, fc = 10;
  const ax = P.Axes(SZ({xr:[0,2],yr:[-1.9,1.9],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)/A_c',xstep:0.5,ystep:0.5,pad:{l:58,r:78,t:24,b:44}}));
  ax.curve(t=>(1+a*Math.cos(TAU*t))*Math.cos(TAU*fc*t), {color:C.in, width:1.6, n:2400});
  ax.curve(t=>1+a*Math.cos(TAU*t), {color:C.in, width:1.3, dash:'6 4', n:600});
  ax.hline(1.5, {color:C.mid, width:1.6, dash:'5 4', opacity:1});
  ax.hline(0.5, {color:C.mid, width:1.6, dash:'5 4', opacity:1});
  ax.note(2.03, 1.5, 'A_{\\max}', {tex:true, color:C.mid});
  ax.note(2.03, 0.5, 'A_{\\min}', {tex:true, color:C.mid});
  return ax.svg();
}

/* The worked example: u(t) = 3cos(2 pi 19k t) + 20cos(2 pi 20k t) +
   3cos(2 pi 21k t), drawn as lines. */
function figExAm(){
  const ax = P.Axes(SZ({xr:[-25,25],yr:[0,12],xlabel:'f\\;(\\text{kHz})',ylabel:'U(f)',xticksOverride:[-20,-10,0,10,20],yticksOverride:[]}));
  [-20,20].forEach(x=>ax.impulse(x, 10, {color:C.mid, label:false}));
  [-21,-19,19,21].forEach(x=>ax.impulse(x, 1.5, {color:C.in, label:false}));
  ax.note(20.6, 10.4, '10', {tex:true, color:C.mid});
  ax.note(-19.4, 10.4, '10', {tex:true, color:C.mid});
  ax.note(21.7, 1.9, '1.5', {tex:true, anchor:'start', color:C.in, fs:13});
  ax.note(-21.7, 1.9, '1.5', {tex:true, anchor:'end', color:C.in, fs:13});
  return ax.svg();
}

/* ======================================================================
   2.4 · single-sideband AM
   ====================================================================== */

/* The filter method in frames: the DSB-SC spectrum, an ideal sideband filter
   over the upper sideband, and the USB that is left. */
function figSsb(v){
  const f = frameOf(v, 2), W = 5, fc = 20;
  const ax = P.Axes(SZ({xr:[-30,30],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xstep:10,ystep:0.5}));
  const M = x => Mshape(x, W);
  const dsb = x => 0.5*M(x-fc) + 0.5*M(x+fc);
  const usb = x => (x>=fc ? 0.5*M(x-fc) : 0) + (x<=-fc ? 0.5*M(x+fc) : 0);
  if(f===0){
    ax.area(dsb, -fc-W, fc+W, {color:C.dec.in}); ax.curve(dsb, {color:C.in, width:2.2, n:2000});
    ax.note(fc, 0.72, '\\text{DSB-SC}', {tex:true, anchor:'middle', color:C.in, fs:13});
  }
  if(f===1){
    ax.curve(dsb, {color:C.in, width:1.8, n:2000});
    const H = x => (Math.abs(x) >= fc && Math.abs(x) <= fc+W+1) ? 1 : 0;
    ax.curve(H, {color:C.h, width:2.2, dash:'7 5', n:2400});
    ax.note(fc+W/2, 1.08, 'H(f)=1', {tex:true, anchor:'middle', color:C.h});
  }
  if(f===2){
    ax.area(usb, -fc-W, fc+W, {color:C.dec.in}); ax.curve(usb, {color:C.in, width:2.4, n:2400});
    ax.span(fc, fc+W, 0.68, 'B_T=W', {tex:true, color:C.h});
  }
  return ax.svg();
}

/* The phase-shift modulator: the message times cos, its Hilbert transform
   times sin, subtracted for the upper sideband. */
function figPhasing(){
  return P.blocks({w:560,h:330,items:[
    {t:'text',x:14,y:156,label:'m(t)',tex:true,anchor:'start',fs:16,color:C.in},
    {t:'line',d:'M66,160 H110 V70 H200',color:C.in},
    {t:'arrow',x1:190,y1:70,x2:240,y2:70,color:C.in},
    {t:'line',d:'M110,160 V250 H130',color:C.in},
    {t:'box',x:130,y:222,w:100,h:56,label:'\\text{Hilbert}',tex:true,fs:15,color:C.h},
    {t:'arrow',x1:230,y1:250,x2:280,y2:250,label:'\\hat m(t)',tex:true,color:C.mid},
    {t:'box',x:240,y:48,w:44,h:44,label:'\\times',tex:true,fs:18},
    {t:'box',x:280,y:228,w:44,h:44,label:'\\times',tex:true,fs:18},
    {t:'arrow',x1:262,y1:6,x2:262,y2:48,color:C.mid},
    {t:'text',x:274,y:20,label:'A_c\\cos(2\\pi f_ct)',tex:true,anchor:'start',fs:14,color:C.mid},
    {t:'arrow',x1:302,y1:322,x2:302,y2:272,color:C.mid},
    {t:'text',x:316,y:316,label:'A_c\\sin(2\\pi f_ct)',tex:true,anchor:'start',fs:14,color:C.mid},
    {t:'line',d:'M284,70 H400 V146',color:C.mid},
    {t:'line',d:'M324,250 H400 V174',color:C.mid},
    {t:'sum',x:400,y:160},
    {t:'text',x:386,y:134,label:'+',tex:true,fs:15},
    {t:'text',x:386,y:196,label:'-',tex:true,fs:15},
    {t:'arrow',x1:414,y1:160,x2:540,y2:160,label:'u(t)',tex:true,color:C.in},
    {t:'text',x:478,y:196,label:'\\text{USB}',tex:true,fs:13}
  ]});
}

/* The positive-frequency signal in frames: |M(f)|, the one-sided spectrum
   2M(f)u(f) of m + j m^, and that spectrum moved up to f_c. */
function figAnalytic(v){
  const f = frameOf(v, 2), W = 5, fc = 20;
  const ax = P.Axes(SZ({xr:[-30,30],yr:[0,2.5],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xstep:10,ystep:1}));
  const M = x => Mshape(x, W);
  /* the one-sided spectrum, shifted by s kHz */
  const one = s => x => (x - s > 0 ? 2*M(x - s) : 0);
  if(f===0){
    ax.area(M, -W, W, {color:C.dec.in}); ax.curve(M, {color:C.in, width:2.2, n:1200});
    ax.note(0, 1.25, '|M(f)|', {tex:true, anchor:'middle', color:C.in});
  } else {
    const s = f===1 ? 0 : fc;
    ax.curve(M, {color:C.in, width:1.4, dash:'5 4', n:1200});
    ax.area(one(s), s, s+W, {color:C.dec.mid}); ax.curve(one(s), {color:C.mid, width:2.4, n:2400});
    if(s) ax.note(s-1, 2.05, '2|M(f-f_c)|', {tex:true, anchor:'end', color:C.mid});
    else ax.note(W+1, 1.6, '2|M(f)|\\,u_{-1}(f)', {tex:true, anchor:'start', color:C.mid});
  }
  return ax.svg();
}

/* One tone through SSB: the DSB-SC lines, then the single line that remains,
   and in the last frame the wave in time, a pure sinusoid. */
function figSsbTone(v){
  const f = frameOf(v, 1);
  if(f===0){
    const ax = P.Axes(SZ({xr:[-14,14],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'U(f)',xticksOverride:[-12,-10,-8,0,8,10,12],yticksOverride:[]}));
    [-12,-8,8,12].forEach(x=>ax.impulse(x, 0.5, {color:C.in, opacity:0.35, label:false}));
    [-12,12].forEach(x=>ax.impulse(x, 1, {color:C.in, label:false}));
    ax.note(12.4, 1.06, '\\tfrac{A_c}{2}', {tex:true, color:C.in});
    ax.note(8, 0.62, '\\text{removed}', {tex:true, anchor:'middle', color:C.muted, fs:13});
    return ax.svg();
  }
  const ax = P.Axes(SZ({xr:[0,1],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)/A_c',xstep:0.25,ystep:0.5}));
  ax.curve(t=>Math.cos(TAU*12*t), {color:C.in, width:2, n:1600});
  ax.hline(1, {color:C.in, dash:'6 4'}); ax.hline(-1, {color:C.in, dash:'6 4'});
  return ax.svg();
}

/* A frequency error in the local carrier shifts every line of the output by
   df: three harmonics of 200 Hz land at 200+df, 400+df, 600+df. */
function figSsbShift(v){
  const df = v && v.df!=null ? v.df : 50;
  const ax = P.Axes(SZ({xr:[0,900],yr:[0,1.3],xlabel:'f\\;(\\text{Hz})',ylabel:'\\text{line amplitude}',xstep:200,yticksOverride:[]}));
  [[200,1],[400,0.7],[600,0.45]].forEach(([f,a])=>{
    ax.impulse(f, a, {color:C.in, opacity:0.4, label:false});
    ax.impulse(f+df, a, {color:C.out, label:false}); });
  return ax.svg();
}

/* A phase error in SSB: the output m cos(phi) + m^ sin(phi) for three
   harmonics of 200 Hz, so each harmonic is delayed by the same angle phi.
   Time in ms. */
const SSB_H = [[1,1],[2,0.7],[3,0.45]];
function figSsbPhase(v){
  const phi = (v && v.phi!=null ? v.phi : 30)*Math.PI/180;
  const ax = P.Axes(SZ({xr:[0,10],yr:[-2.4,2.4],xlabel:'t\\;(\\text{ms})',ylabel:'y(t)\\,/\\,\\tfrac{A_c}{2}',xstep:2,ystep:1}));
  const m = t => SSB_H.reduce((s,[k,a])=>s + a*Math.cos(TAU*0.2*k*t), 0);
  const y = t => SSB_H.reduce((s,[k,a])=>s + a*Math.cos(TAU*0.2*k*t - phi), 0);
  ax.curve(m, {color:C.in, width:1.5, dash:'6 4', n:1200});
  ax.curve(y, {color:C.out, width:2.6, n:1200});
  return ax.svg();
}

/* A short Hilbert filter for the listening button: h[k] = 2/(pi k) for odd k,
   with a Hamming window, applied to the speech samples. */
function hilbertFIR(x){
  const L = 31, h = [];
  for(let k=-L;k<=L;k++) h.push(k%2 ? 2/(Math.PI*k)*(0.54+0.46*Math.cos(Math.PI*k/L)) : 0);
  const y = new Float32Array(x.length);
  for(let n=0;n<x.length;n++){ let s = 0;
    for(let k=-L;k<=L;k+=1){ const i = n-k; if(i>=0 && i<x.length && h[k+L]) s += h[k+L]*x[i]; }
    y[n] = s; }
  return y;
}
/* Speech moved up by df hertz: m cos(2 pi df t) - m^ sin(2 pi df t). */
function shiftedSpeech(df){
  const x = speechRaw('apollo11');
  if(!SPEECH.hil) SPEECH.hil = hilbertFIR(x);
  const xh = SPEECH.hil, y = new Float32Array(x.length);
  for(let n=0;n<x.length;n++){ const w = TAU*df*n/8000; y[n] = x[n]*Math.cos(w) - xh[n]*Math.sin(w); }
  return asSound(y, 8000);
}

/* ======================================================================
   2.5 · vestigial-sideband AM
   ====================================================================== */

/* A VSB filter that keeps the upper sideband: zero below fc - fa, a straight
   ramp through 1/2 at fc, one above fc + fa, and the mirror image for f < 0.
   Frequencies in kHz. */
const VSB_W = 5, VSB_FC = 20, VSB_FA = 1.5;
const Hvsb = f => { const x = Math.abs(f) - VSB_FC;
  if(x <= -VSB_FA) return 0; if(x >= VSB_FA) return Math.abs(f) <= VSB_FC+VSB_W+0.6 ? 1 : 0;
  return 0.5 + 0.5*x/VSB_FA; };

/* The VSB wave in frames: the DSB-SC spectrum, the filter over it, and what
   the filter leaves: the upper sideband and a vestige of the lower one. */
function figVsb(v){
  const f = (frameOf(v, 2)), W = VSB_W, fc = VSB_FC;
  const ax = P.Axes(SZ({xr:[-30,30],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xstep:10,ystep:0.5}));
  const M = x => Mshape(x, W);
  const dsb = x => 0.5*M(x-fc) + 0.5*M(x+fc);
  if(f===0){ ax.area(dsb, -fc-W, fc+W, {color:C.dec.in}); ax.curve(dsb, {color:C.in, width:2.2, n:2000}); }
  if(f===1){
    ax.curve(dsb, {color:C.in, width:1.8, n:2000});
    ax.curve(Hvsb, {color:C.h, width:2.2, dash:'7 5', n:2400});
    ax.note(fc+W/2, 1.08, 'H(f)', {tex:true, anchor:'middle', color:C.h});
  }
  if(f===2){
    const vsb = x => dsb(x)*Hvsb(x);
    ax.area(vsb, -fc-W, fc+W, {color:C.dec.in}); ax.curve(vsb, {color:C.in, width:2.4, n:2400});
    ax.span(fc-VSB_FA, fc+W, 0.92, 'W+f_a', {tex:true, color:C.h});
  }
  return ax.svg();
}

/* The condition in frames: H(f - fc) near f = 0, then H(f + fc), then their
   sum, flat over |f| <= W. */
function figVsbCond(v){
  const f = frameOf(v, 2), W = VSB_W, fc = VSB_FC;
  const ax = P.Axes(SZ({xr:[-8,8],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{gain}',xstep:2,ystep:0.5}));
  const A = x => Hvsb(x - fc), B = x => Hvsb(x + fc);
  ax.curve(x=>Math.abs(x)<=W ? A(x) : NaN, {color:C.h, width:2, dash:'7 5', n:1600});
  if(f>=1) ax.curve(x=>Math.abs(x)<=W ? B(x) : NaN, {color:C.h, width:2, dash:'2 4', n:1600});
  if(f>=2) ax.curve(x=>Math.abs(x)<=W ? A(x)+B(x) : NaN, {color:C.out, width:2.8, n:1600});
  ax.vline(W, {color:C.muted}); ax.vline(-W, {color:C.muted});
  ax.note(W-0.1, 1.24, 'W', {tex:true, anchor:'end', color:C.muted});
  ax.note(-VSB_FA, 1.24, '-f_a', {tex:true, anchor:'middle', color:C.muted, fs:13});
  ax.note(VSB_FA, 1.24, 'f_a', {tex:true, anchor:'middle', color:C.muted, fs:13});
  return ax.svg();
}

/* The worked example: tones at 200, 400 and 700 Hz on a 5 kHz carrier, then
   an ideal filter that passes |f| >= 4.7 kHz. Positive frequencies only. */
function figExVsb(v){
  const f = frameOf(v, 1);
  const ax = P.Axes(SZ({xr:[4.1,5.9],yr:[0,0.42],xlabel:'f\\;(\\text{kHz})',ylabel:'U(f),\\;f>0',xticksOverride:[4.3,4.6,4.8,5,5.2,5.4,5.7],yticksOverride:[]}));
  [4.3,4.6,4.8,5.2,5.4,5.7].forEach(x=>{
    const keep = x >= 4.7;
    ax.impulse(x, 0.25, {color:C.in, opacity: f===0 || keep ? 1 : 0.2, label:false}); });
  if(f>=1){
    ax.raw(`<rect x="${ax.sx(4.7).toFixed(1)}" y="${ax.sy(0.37).toFixed(1)}" width="${(ax.sx(5.9)-ax.sx(4.7)).toFixed(1)}" height="${(ax.sy(0)-ax.sy(0.37)).toFixed(1)}" fill="${C.dec.h}" stroke="${C.h}" stroke-dasharray="6 4"/>`);
    ax.note(5.3, 0.385, 'H(f)=1', {tex:true, anchor:'middle', color:C.h, fs:13});
  }
  ax.vline(5, {color:C.muted});
  return ax.svg();
}

/* The worked example demodulated with 4 cos(2 pi fc t): the 200 Hz tone keeps
   both of its lines and comes out at amplitude 2; the others come out at 1.
   The faint lines are the message tones, amplitude 1 each. */
function figExVsbOut(){
  const ax = P.Axes(SZ({xr:[0,0.9],yr:[0,2.5],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{line amplitude}',xticksOverride:[0.2,0.4,0.7],ystep:1}));
  /* the message tones first, faint, then the output on top at the same frequencies */
  [0.2,0.4,0.7].forEach(x=>ax.impulse(x, 1, {color:C.in, opacity:0.35, label:false}));
  [[0.2,2],[0.4,1],[0.7,1]].forEach(([x,a])=>ax.impulse(x, a, {color:C.out, label:false}));
  return ax.svg();
}

/* ---- 2.6 modulators and demodulators -----------------------------------
   The figures of the implementation section. Spectra are drawn for f > 0
   with W = 2 kHz and f_c = 10 kHz. Time axes are in milliseconds. */
const MD_W = 2, MD_FC = 10;
const tri2 = (x, W) => Math.abs(x) < 2*W ? Math.pow(1 - Math.abs(x)/(2*W), 2) : 0;

/* The power-law modulator: its block diagram above, and in frames the
   spectrum of v_o(t) for f > 0, then the bandpass filter that keeps the AM
   band around f_c. a_1 = 1, a_2 = 0.3, A_c = 1; the constant is not drawn. */
function figPowerLaw(v){
  const f = frameOf(v, 1), W = MD_W, fc = MD_FC;
  const blk = P.blocks({w:560,h:130,items:[
    {t:'text',x:8,y:51,label:'m(t)',tex:true,anchor:'start',fs:16,color:C.in},
    {t:'arrow',x1:56,y1:55,x2:96,y2:55,color:C.in},
    {t:'sum',x:110,y:55},
    {t:'arrow',x1:110,y1:124,x2:110,y2:69,color:C.mid},
    {t:'text',x:124,y:112,label:'A_c\\cos(2\\pi f_ct)',tex:true,anchor:'start',fs:14,color:C.mid},
    {t:'arrow',x1:124,y1:55,x2:176,y2:55},
    {t:'box',x:176,y:30,w:124,h:50,label:'\\text{nonlinear}',tex:true,fs:15},
    {t:'arrow',x1:300,y1:55,x2:356,y2:55,label:'v_o',tex:true,color:C.mid},
    {t:'box',x:356,y:30,w:112,h:50,label:'\\text{BPF at }f_c',tex:true,fs:15,color:C.h},
    {t:'arrow',x1:468,y1:55,x2:548,y2:55,label:'u(t)',tex:true,color:C.in}
  ]});
  const ax = P.Axes(SZ({h:290,xr:[0,24],yr:[0,1.05],xlabel:'f\\;(\\text{kHz})',ylabel:'V_o(f),\\;f>0',
    xticksOverride:[0,4,8,10,12,20],yticksOverride:[]}));
  const off = f>=1 ? 0.2 : 1;
  fade(ax, off, ()=>{
    ax.area(x=>0.8*Mshape(x,W), 0, W, {color:C.dec.in}); ax.curve(x=>x<=W+0.01 ? 0.8*Mshape(x,W) : NaN, {color:C.in, width:2, n:600});
    ax.curve(x=>x<=2*W ? 0.22*tri2(x,W) : NaN, {color:C.mid, width:2, dash:'6 4', n:600});
    ax.impulse(2*fc, 0.075, {color:C.mid, label:false});
    ax.note(1.2, 0.86, 'a_1m(t)', {tex:true, color:C.in, fs:14});
    ax.note(3.2, 0.3, 'a_2m^2(t)', {tex:true, color:C.mid, fs:14});
  });
  ax.area(x=>0.24*Mshape(x-fc,W), fc-W, fc+W, {color:C.dec.in});
  ax.curve(x=>Math.abs(x-fc)<=W+0.01 ? 0.24*Mshape(x-fc,W) : NaN, {color:C.in, width:2.2, n:800});
  ax.impulse(fc, 0.5, {color:C.mid, label:false});
  if(f>=1){
    ax.rect(fc-W, 0, fc+W, 0.66, {fill:C.dec.h, stroke:C.h, dash:'6 4'});
    ax.note(fc, 0.71, 'H(f)', {tex:true, anchor:'middle', color:C.h, fs:14});
  }
  return stack(560, [[blk, 130], [ax.svg(), 290]]);
}

/* The switching modulator in frames: the input m(t) + A_c cos(2 pi f_c t)
   with the switching function s(t), then the output v_i(t) s(t). A_c = 1,
   f_c = 4 kHz, and the message is small next to the carrier. */
function figSwitch(v){
  const f = (frameOf(v, 1)), fc = 4;
  const m = t => 0.35*msgN(t), vi = t => m(t) + Math.cos(TAU*fc*t);
  const s = t => Math.cos(TAU*fc*t) > 0 ? 1 : 0;
  const ax = P.Axes(SZ({xr:[0,2],yr:[-1.5,1.75],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{voltage}',xstep:0.5,ystep:0.5}));
  fade(ax, f>=1 ? 0.25 : 1, ()=>ax.curve(vi, {color:C.in, width:1.8, n:2000}));
  if(f===0) ax.curve(s, {color:C.h, width:1.8, dash:'6 4', n:4000});
  if(f>=1) ax.curve(t=>vi(t)*s(t), {color:C.mid, width:2.4, n:4000});
  return ax.svg();
}

/* The balanced modulator: two AM modulators fed with m(t) and -m(t) share one
   carrier, and their difference keeps the sidebands and cancels the carrier. */
function figBalanced(){
  return P.blocks({w:560,h:300,items:[
    {t:'text',x:8,y:66,label:'m(t)',tex:true,anchor:'start',fs:16,color:C.in},
    {t:'arrow',x1:62,y1:70,x2:124,y2:70,color:C.in},
    {t:'box',x:124,y:44,w:96,h:52,label:'\\text{AM}',tex:true,fs:15},
    {t:'text',x:8,y:226,label:'-m(t)',tex:true,anchor:'start',fs:16,color:C.in},
    {t:'arrow',x1:62,y1:230,x2:124,y2:230,color:C.in},
    {t:'box',x:124,y:204,w:96,h:52,label:'\\text{AM}',tex:true,fs:15},
    {t:'arrow',x1:172,y1:150,x2:172,y2:96,color:C.mid},
    {t:'arrow',x1:172,y1:150,x2:172,y2:204,color:C.mid},
    {t:'text',x:184,y:150,label:'A_c\\cos(2\\pi f_ct)',tex:true,anchor:'start',fs:14,color:C.mid},
    {t:'line',d:'M220,70 H420 V146',color:C.in},
    {t:'line',d:'M220,230 H420 V174',color:C.in},
    {t:'text',x:230,y:52,label:'A_c[1+m(t)]\\cos(2\\pi f_ct)',tex:true,anchor:'start',fs:12,color:C.in},
    {t:'text',x:230,y:256,label:'A_c[1-m(t)]\\cos(2\\pi f_ct)',tex:true,anchor:'start',fs:12,color:C.in},
    {t:'sum',x:420,y:160},
    {t:'text',x:406,y:134,label:'+',tex:true,fs:15},
    {t:'text',x:406,y:196,label:'-',tex:true,fs:15},
    {t:'arrow',x1:434,y1:160,x2:552,y2:160,label:'u(t)',tex:true,color:C.in}
  ]});
}

/* The ring modulator in frames: m(t) with the square-wave carrier c(t), the
   product m(t)c(t), and the spectrum of the product for f > 0 with the
   bandpass filter at f_c. */
function figRing(v){
  const f = (frameOf(v, 2)), fc = 4;
  const c = t => Math.cos(TAU*fc*t) >= 0 ? 1 : -1, m = t => 0.8*msgN(t);
  if(f < 2){
    const ax = P.Axes(SZ({xr:[0,4],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{voltage}',xstep:1,ystep:0.5}));
    if(f===0){
      ax.curve(c, {color:C.mid, width:1.6, n:4000});
      ax.curve(m, {color:C.in, width:2.4, n:800});
    } else {
      ax.curve(m, {color:C.in, width:1.4, dash:'6 4', n:800});
      ax.curve(t=>-m(t), {color:C.in, width:1.4, dash:'6 4', n:800});
      ax.curve(t=>m(t)*c(t), {color:C.mid, width:2, n:4000});
    }
    return ax.svg();
  }
  const W = MD_W, F = MD_FC;
  const ax = P.Axes(SZ({xr:[0,56],yr:[0,0.9],xlabel:'f\\;(\\text{kHz})',ylabel:'V_o(f),\\;f>0',xticksOverride:[0,10,30,50],yticksOverride:[]}));
  [[1,1],[3,0.45],[5,0.45]].forEach(([k,op])=>fade(ax, op, ()=>{
    const h = 2/(Math.PI*k);
    ax.area(x=>h*Mshape(x-k*F,W), k*F-W, k*F+W, {color:C.dec.mid});
    ax.curve(x=>Math.abs(x-k*F)<=W+0.01 ? h*Mshape(x-k*F,W) : NaN, {color:C.mid, width:2, n:800}); }));
  ax.rect(F-W, 0, F+W, 0.8, {fill:C.dec.h, stroke:C.h, dash:'6 4'});
  ax.note(F+W+1, 0.68, '\\tfrac{2}{\\pi}M(f-f_c)', {tex:true, color:C.mid, fs:14});
  ax.note(3*F, 0.32, '\\tfrac{2}{3\\pi}', {tex:true, anchor:'middle', color:C.mid, fs:16});
  ax.note(5*F, 0.24, '\\tfrac{2}{5\\pi}', {tex:true, anchor:'middle', color:C.mid, fs:16});
  return ax.svg();
}

/* The envelope detector with a time constant RC chosen on a slider. A_c = 1,
   a = 0.6, a 0.5 kHz tone, f_c = 40 kHz, so 1/f_c = 0.025 ms. The diode charges the capacitor
   to the input whenever the input is higher, and the capacitor discharges
   through R otherwise. Red marks where the output misses the envelope. */
const ENV_RC = [0.05, 0.1, 0.2, 0.5, 1, 2, 5];
function envDetect(x, dt, RC){
  const y = new Float64Array(x.length), k = Math.exp(-dt/RC);
  let c = 0;
  for(let i=0;i<x.length;i++){ c = x[i] > c ? x[i] : c*k; y[i] = c; }
  return y;
}
function figEnvRC(v){
  const RC = ENV_RC[v && v.k!=null ? v.k : 3], fc = 40, a = 0.6, dt = 0.0002, T = 4;
  const N = Math.round(T/dt), e = t => 1 + a*Math.cos(TAU*0.5*t);
  const x = new Float64Array(N+1);
  for(let i=0;i<=N;i++){ const t = i*dt; x[i] = e(t)*Math.cos(TAU*fc*t); }
  const y = envDetect(x, dt, RC), Y = t => y[Math.min(N, Math.max(0, Math.round(t/dt)))];
  const ax = P.Axes(SZ({xr:[0,4],yr:[-2,2.3],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{voltage}',xstep:1,ystep:1}));
  fade(ax, 0.35, ()=>ax.curve(t=>e(t)*Math.cos(TAU*fc*t), {color:C.in, width:0.8, n:8000}));
  ax.curve(e, {color:C.in, width:1.4, dash:'6 4', n:800});
  ax.curve(Y, {color:C.out, width:2.4, n:4000});
  ax.curve(t=>Math.abs(Y(t) - e(t)) > 0.15 ? Y(t) : NaN, {color:C.err, width:3, n:4000});
  return ax.svg();
}

/* The worked example on a logarithmic RC axis: the two limits 1/f_c and 1/W,
   the window a factor of ten inside each, and the value chosen. */
function figExRC(v){
  const f = frameOf(v, 2), L = Math.log10;
  const ax = P.Axes(SZ({h:300,xr:[-0.5,3.5],yr:[0.02,1],zeroAxes:false,xlabel:'RC\\;(\\mu\\text{s}),\\ \\text{log scale}',ylabel:'',
    xticksOverride:[0,1,2,3],xtickfmt:x=>String(Math.round(Math.pow(10,x))),yticksOverride:[]}));
  ax.vline(L(1.25), {color:C.mid, dash:'6 4'}); ax.vline(L(250), {color:C.mid, dash:'6 4'});
  ax.note(L(1.25)+0.06, 0.9, '1/f_c=1.25', {tex:true, color:C.mid, fs:14});
  ax.note(L(250)+0.06, 0.9, '1/W=250', {tex:true, color:C.mid, fs:14});
  if(f>=1){
    ax.rect(L(12.5), 0, L(25), 0.7, {fill:C.dec.out, stroke:C.out});
    ax.note(L(12.5)-0.04, 0.6, '12.5', {tex:true, anchor:'end', color:C.out, fs:13});
    ax.note(L(25)+0.04, 0.6, '25', {tex:true, color:C.out, fs:13});
  }
  if(f>=2){
    ax.point(L(20), 0.35, {color:C.out, r:6});
    ax.note(L(25)+0.06, 0.33, 'RC=20', {tex:true, color:C.out, fs:14});
  }
  return ax.svg();
}

/* Coherent demodulation with a phase-locked loop: the loop rebuilds the
   carrier from the received wave and feeds the product demodulator. */
function figPll(){
  return P.blocks({w:560,h:250,items:[
    {t:'text',x:8,y:66,label:'r(t)',tex:true,anchor:'start',fs:16,color:C.in},
    {t:'arrow',x1:54,y1:70,x2:200,y2:70,color:C.in},
    {t:'box',x:200,y:48,w:44,h:44,label:'\\times',tex:true,fs:18},
    {t:'arrow',x1:244,y1:70,x2:310,y2:70,color:C.mid},
    {t:'box',x:310,y:44,w:120,h:52,label:'\\text{lowpass}',tex:true,fs:15,color:C.h},
    {t:'arrow',x1:430,y1:70,x2:548,y2:70,label:'y(t)',tex:true,color:C.out},
    {t:'line',d:'M100,70 V196 H140',color:C.in},
    {t:'box',x:140,y:170,w:124,h:52,label:'\\text{PLL}',tex:true,fs:15,color:C.mid},
    {t:'line',d:'M264,196 H300 V140',color:C.mid},
    {t:'arrow',x1:300,y1:140,x2:222,y2:92,color:C.mid},
    {t:'text',x:314,y:150,label:'\\cos(2\\pi f_ct+\\hat\\phi)',tex:true,anchor:'start',fs:14,color:C.mid}
  ]});
}

/* ---- 2.7 multiplexing -------------------------------------------------
   FDM spectra for f > 0 with W = 4 kHz and a guard band g = 2 kHz, the QCM
   transmitter, and the QCM receiver with a phase error. */
const FDM_W = 4, FDM_G = 2;

/* FDM in frames: one message spectrum, three DSB channels 2W + g apart, and
   three SSB channels W + g apart. */
function figFdm(v){
  const f = (frameOf(v, 2)), W = FDM_W, g = FDM_G;
  const ax = P.Axes(SZ({xr:[0,50],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude},\\;f>0',xstep:10,yticksOverride:[]}));
  if(f===0){
    ax.area(x=>Mshape(x,W), 0, W, {color:C.dec.in});
    ax.curve(x=>x<=W+0.01 ? Mshape(x,W) : NaN, {color:C.in, width:2.2, n:600});
    ax.note(W+0.6, 0.6, 'M_k(f)', {tex:true, color:C.in});
    return ax.svg();
  }
  const dsb = f===1, step = dsb ? 2*W+g : W+g, f0 = 20;
  [0,1,2].forEach(k=>{
    const fc = f0 + k*step;
    const S = dsb ? (x=>0.5*Mshape(x-fc,W)) : (x=>x>=fc ? Mshape(x-fc,W) : 0);
    const lo = dsb ? fc-W : fc;
    ax.area(S, lo, fc+W, {color:C.dec.in});
    ax.curve(x=>x>=lo-0.01 && x<=fc+W+0.01 ? S(x) : NaN, {color:C.in, width:2.2, n:900});
    ax.note(dsb ? fc : fc+W/2, dsb ? 0.62 : 1.12, String(k+1), {tex:true, anchor:'middle', color:C.in, fs:14});
  });
  const lo = dsb ? f0+W : f0+W, hi = lo + g;
  ax.rect(lo, 0, hi, dsb ? 0.5 : 0.95, {fill:C.dec.mid, stroke:'none'});
  ax.note((lo+hi)/2, dsb ? 0.56 : 1.0, 'g', {tex:true, anchor:'middle', color:C.mid, fs:14});
  return ax.svg();
}

/* The QCM transmitter: m_1 on the cosine, m_2 on the sine, one sum. */
function figQcmTx(){
  return P.blocks({w:560,h:330,items:[
    {t:'text',x:10,y:66,label:'m_1(t)',tex:true,anchor:'start',fs:16,color:C.in},
    {t:'arrow',x1:66,y1:70,x2:240,y2:70,color:C.in},
    {t:'text',x:10,y:246,label:'m_2(t)',tex:true,anchor:'start',fs:16,color:C.in},
    {t:'arrow',x1:66,y1:250,x2:280,y2:250,color:C.in},
    {t:'box',x:240,y:48,w:44,h:44,label:'\\times',tex:true,fs:18},
    {t:'box',x:280,y:228,w:44,h:44,label:'\\times',tex:true,fs:18},
    {t:'arrow',x1:262,y1:6,x2:262,y2:48,color:C.mid},
    {t:'text',x:274,y:20,label:'A_c\\cos(2\\pi f_ct)',tex:true,anchor:'start',fs:14,color:C.mid},
    {t:'arrow',x1:302,y1:322,x2:302,y2:272,color:C.mid},
    {t:'text',x:316,y:316,label:'A_c\\sin(2\\pi f_ct)',tex:true,anchor:'start',fs:14,color:C.mid},
    {t:'line',d:'M284,70 H400 V146',color:C.in},
    {t:'line',d:'M324,250 H400 V174',color:C.in},
    {t:'sum',x:400,y:160},
    {t:'text',x:386,y:134,label:'+',tex:true,fs:15},
    {t:'text',x:386,y:196,label:'+',tex:true,fs:15},
    {t:'arrow',x1:414,y1:160,x2:540,y2:160,label:'u(t)',tex:true,color:C.in}
  ]});
}

/* The in-phase output of a QCM receiver with phase error phi, A_c = 2:
   y_1 = m_1 cos(phi) - m_2 sin(phi), against m_1 (dashed). The crosstalk
   term -m_2 sin(phi) is drawn in red. Time in ms. */
const qcmM1 = t => Math.cos(TAU*0.5*t), qcmM2 = t => 0.9*Math.cos(TAU*1.5*t + 0.6);
function figQcmRx(v){
  const phi = (v && v.phi!=null ? v.phi : 20)*Math.PI/180;
  const ax = P.Axes(SZ({xr:[0,4],yr:[-1.6,1.9],xlabel:'t\\;(\\text{ms})',ylabel:'y_1(t)',xstep:1,ystep:0.5}));
  ax.curve(qcmM1, {color:C.in, width:1.4, dash:'6 4', n:600});
  ax.curve(t=>-qcmM2(t)*Math.sin(phi), {color:C.err, width:1.6, n:600});
  ax.curve(t=>qcmM1(t)*Math.cos(phi) - qcmM2(t)*Math.sin(phi), {color:C.out, width:2.6, n:800});
  return ax.svg();
}

/* The worked example: one-sided line amplitudes of y_1 for phi = 0 and for
   phi = 15 degrees. */
function figExQcm(v){
  const f = frameOf(v, 1), phi = f ? 15*Math.PI/180 : 0;
  const ax = P.Axes(SZ({xr:[0,4],yr:[-1,3.7],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{line amplitude of }y_1',xticksOverride:[1,2],yticksOverride:[]}));
  /* the 3 kHz line points down, so its tick label sits above the axis */
  ax.note(3.12, 0.12, '3', {tex:true, anchor:'start', color:C.muted, fs:14});
  const a1 = 3*Math.cos(phi), a2 = 2*Math.sin(phi);
  ax.impulse(1, a1, {color:C.out, label:false});
  ax.note(1.12, a1+0.1, a1.toFixed(2), {tex:true, color:C.out, fs:14});
  if(f){ ax.impulse(3, -a2, {color:C.err, label:false});
    ax.note(3.12, -a2-0.25, '-'+a2.toFixed(2), {tex:true, color:C.err, fs:14}); }
  return ax.svg();
}

/* ---- 2.8 AM radio broadcasting -----------------------------------------
   The superheterodyne receiver: its blocks, the image frequency, and the
   local-oscillator plan. f_IF = 455 kHz throughout. */
const F_IF = 455;

/* The superheterodyne receiver, Figure-style block diagram with AVC. */
function figSuperhet(){
  return P.blocks({w:560,h:260,items:[
    {t:'text',x:10,y:22,label:'r(t)',tex:true,anchor:'start',fs:15,color:C.in},
    {t:'line',d:'M28,32 V65 H40',color:C.in},
    {t:'box',x:40,y:40,w:70,h:50,label:'\\text{RF}',tex:true,fs:15,color:C.h},
    {t:'arrow',x1:110,y1:65,x2:150,y2:65,label:'f_c',tex:true,color:C.in},
    {t:'box',x:150,y:43,w:44,h:44,label:'\\times',tex:true,fs:18},
    {t:'arrow',x1:194,y1:65,x2:240,y2:65,label:'f_{IF}',tex:true,color:C.mid},
    {t:'box',x:240,y:40,w:70,h:50,label:'\\text{IF}',tex:true,fs:15,color:C.h},
    {t:'arrow',x1:310,y1:65,x2:346,y2:65,color:C.mid},
    {t:'box',x:346,y:40,w:100,h:50,label:'\\text{detector}',tex:true,fs:15},
    {t:'arrow',x1:446,y1:65,x2:478,y2:65,color:C.out},
    {t:'box',x:478,y:40,w:74,h:50,label:'\\text{audio}',tex:true,fs:15},
    {t:'box',x:132,y:168,w:80,h:46,label:'\\text{LO}',tex:true,fs:15,color:C.mid},
    {t:'arrow',x1:172,y1:168,x2:172,y2:87,color:C.mid},
    {t:'text',x:112,y:242,label:'f_{LO}=f_c+f_{IF}',tex:true,anchor:'start',fs:14,color:C.mid},
    {t:'line',d:'M396,90 V236 H275',color:C.out},
    {t:'arrow',x1:275,y1:236,x2:275,y2:90,color:C.out},
    {t:'text',x:404,y:200,label:'\\text{AVC}',tex:true,anchor:'start',fs:14,color:C.out}
  ]});
}

/* The image frequency in frames, for a station at 1000 kHz: the IF filter
   at 455 kHz, then the RF filter and the wanted station, then the local
   oscillator at 1455 kHz and the image station at 1910 kHz. Widths are
   drawn wider than scale so that the bands can be seen. */
function figImage(v){
  const f = frameOf(v, 2), fc = 1000, flo = fc + F_IF, fim = flo + F_IF;
  const ax = P.Axes(SZ({xr:[0,2300],yr:[0,1.45],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xticksOverride:[455,1000,1455,1910],yticksOverride:[]}));
  const band = (c, w) => x => Math.abs(x-c) < w ? 1 - Math.pow((x-c)/w, 8) : 0;
  const IF = band(F_IF, 40);
  ax.curve(x=>Math.abs(x-F_IF)<=40 ? IF(x) : NaN, {color:C.h, width:2.2, n:600});
  ax.note(F_IF, 1.1, '\\text{IF}', {tex:true, anchor:'middle', color:C.h, fs:14});
  if(f>=1){
    const RF = band(fc, 300);
    ax.curve(x=>Math.abs(x-fc)<=300 ? RF(x) : NaN, {color:C.h, width:2, dash:'7 5', n:800});
    ax.note(fc, 1.1, '\\text{RF}', {tex:true, anchor:'middle', color:C.h, fs:14});
    const S = x => 0.7*Mshape(x-fc, 30);
    ax.area(S, fc-30, fc+30, {color:C.dec.in}); ax.curve(x=>Math.abs(x-fc)<=30 ? S(x) : NaN, {color:C.in, width:2.2, n:300});
  }
  if(f>=2){
    ax.impulse(flo, 1.0, {color:C.mid, label:false});
    ax.note(flo+30, 1.05, 'f_{LO}', {tex:true, color:C.mid, fs:14});
    const I = x => 0.7*Mshape(x-fim, 30);
    ax.area(I, fim-30, fim+30, {color:C.dec.err}); ax.curve(x=>Math.abs(x-fim)<=30 ? I(x) : NaN, {color:C.err, width:2.2, n:300});
    ax.note(fim, 0.82, '\\text{image}', {tex:true, anchor:'middle', color:C.err, fs:14});
    ax.span(fc, fim, 1.32, '2f_{IF}', {tex:true, color:C.mid});
  }
  return ax.svg();
}

/* The local-oscillator plan in frames: f_LO = f_c + f_IF and the image
   f_c + 2 f_IF across the band, then the other choice f_LO = f_c - f_IF.
   The marked station is at 1200 kHz. */
function figExSuperhet(v){
  const f = frameOf(v, 1);
  const ax = P.Axes(SZ({xr:[500,1650],yr:[0,2700],xlabel:'f_c\\;(\\text{kHz})',ylabel:'\\text{frequency (kHz)}',xticksOverride:[540,800,1000,1200,1600],ystep:500}));
  ax.curve(x=>x>=540 && x<=1600 ? x+F_IF : NaN, {color:C.mid, width:2.4, n:200});
  ax.curve(x=>x>=540 && x<=1600 ? x+2*F_IF : NaN, {color:C.err, width:2, n:200});
  ax.note(620, 800, 'f_{LO}=f_c+455', {tex:true, color:C.mid, fs:14});
  ax.note(560, 1700, 'f_c+910', {tex:true, color:C.err, fs:14});
  ax.point(1200, 1655, {color:C.mid, r:5}); ax.point(1200, 2110, {color:C.err, r:5});
  ax.note(1240, 1480, '1655', {tex:true, color:C.mid, fs:13});
  ax.note(1240, 1940, '2110', {tex:true, color:C.err, fs:13});
  if(f>=1){
    ax.curve(x=>x>=540 && x<=1600 ? x-F_IF : NaN, {color:C.mid, width:2, dash:'6 4', n:200});
    ax.note(1100, 420, 'f_c-455', {tex:true, color:C.mid, fs:14});
  }
  return ax.svg();
}

/* ---- 2.9 summary --------------------------------------------------------
   The AM family for one message, W = 5 kHz at f_c = 20 kHz, f > 0. */
function figAmFamily(v){
  const f = (frameOf(v, 3)), W = 5, fc = 20;
  const ax = P.Axes(SZ({xr:[10,30],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'U(f),\\;f>0',xticksOverride:[15,20,25],yticksOverride:[]}));
  const D = x => 0.5*Mshape(x-fc, W);
  const S = [
    D,
    D,
    x => x >= fc ? D(x) : 0,
    x => D(x)*Hvsb(x)
  ][f];
  const lo = f===2 ? fc : f===3 ? fc-VSB_FA : fc-W;
  ax.area(S, lo, fc+W, {color:C.dec.in});
  ax.curve(x=>x>=lo-0.01 && x<=fc+W+0.01 ? S(x) : NaN, {color:C.in, width:2.4, n:1200});
  if(f===1) ax.impulse(fc, 1.1, {color:C.mid, label:false});
  const bw = [[fc-W,fc+W,'2W'],[fc-W,fc+W,'2W'],[fc,fc+W,'W'],[fc-VSB_FA,fc+W,'W+f_a']][f];
  ax.span(bw[0], bw[1], 1.25, bw[2], {tex:true, color:C.h});
  return ax.svg();
}

/* Small sketches for the summary and project cards, in the dark-page
   signal tints. */
const G2 = (()=>{
  const sv = b => `<svg viewBox="0 0 92 44">${b}</svg>`;
  const ln = (d,c,w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w||2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const AX='rgba(239,231,216,.30)', CY='#4FBECE', GR='#82C27B', RD='#E8785F', VI='#AC99DC', AM='#E5B255';
  const wave = (f, col, w, n) => ln('M'+[...Array((n||88)+1)].map((_,k)=>(2+88*k/(n||88)).toFixed(1)+','+f(k/(n||88)).toFixed(1)).join('L'), col, w||1.6);
  return {
    shift:  sv(ln('M1 38 H91',AX,1)+ln('M36 38 L46 12 L56 38',AX,1.4)+ln('M6 38 L16 20 L26 38 M66 38 L76 20 L86 38',CY)),
    dsb:    sv(ln('M1 22 H91',AX,1)+wave(u=>22-14*Math.sin(2*Math.PI*1.5*u)*Math.cos(2*Math.PI*14*u),CY,1.2,300)
               +wave(u=>22-14*Math.sin(2*Math.PI*1.5*u),CY,1)),
    phase:  sv(ln('M1 22 H91',AX,1)+wave(u=>22-16*Math.sin(2*Math.PI*1.5*u),CY,1.2)+wave(u=>22-9*Math.sin(2*Math.PI*1.5*u),GR,2)),
    am:     sv(ln('M1 22 H91',AX,1)+wave(u=>22-(10+6*Math.sin(2*Math.PI*1.5*u))*Math.cos(2*Math.PI*14*u),CY,1.2,300)
               +wave(u=>22-(10+6*Math.sin(2*Math.PI*1.5*u)),GR,2)),
    eff:    sv(ln('M4 40 H90 M4 40 V4',AX,1)+`<rect x="14" y="10" width="26" height="30" fill="rgba(172,153,220,.25)" stroke="${VI}" stroke-width="1.6"/>`
               +`<rect x="52" y="30" width="26" height="10" fill="rgba(79,190,206,.25)" stroke="${CY}" stroke-width="1.6"/>`),
    index:  sv(ln('M1 22 H91',AX,1)+wave(u=>22-(11+7*Math.cos(2*Math.PI*1.5*u))*Math.cos(2*Math.PI*14*u),CY,1.2,300)
               +ln('M2 4 H90 M2 18 H90',AM,1)),
    ssb:    sv(ln('M1 38 H91',AX,1)+ln('M46 38 V8',AX,1)+ln('M46 38 L46 12 L74 24 L74 38',CY)),
    vsb:    sv(ln('M1 38 H91',AX,1)+ln('M30 38 L46 26 L62 14 H80 V38',AM)+ln('M38 38 L46 24 L46 12 L78 24 L78 38',CY,1.6)),
    mods:   sv(`<rect x="6" y="12" width="26" height="20" fill="none" stroke="${AX}" stroke-width="1.4"/>`
               +`<circle cx="50" cy="22" r="8" fill="none" stroke="${AX}" stroke-width="1.4"/>`+ln('M45 17 L55 27 M55 17 L45 27',AX,1.4)
               +`<rect x="64" y="12" width="24" height="20" fill="none" stroke="${AM}" stroke-width="1.4"/>`+ln('M32 22 H42 M58 22 H64',CY,1.6)),
    rc:     sv(ln('M1 30 H91',AX,1)+wave(u=>30-14*Math.abs(Math.cos(2*Math.PI*8*u))*(1-0.2*u),AX,1,300)
               +ln('M2 16 L12 19 L13 16 L24 19 L25 16 L35 19 L36 16 L46 19',GR)+ln('M46 19 L47 16 L57 19 L58 17 L68 20 L69 17 L79 20 L80 18 L90 20',GR)),
    mux:    sv(ln('M1 38 H91',AX,1)+ln('M6 38 L14 16 L22 38 M32 38 L40 16 L48 38 M58 38 L66 16 L74 38',CY)
               +`<rect x="22" y="30" width="10" height="8" fill="rgba(172,153,220,.3)"/>`),
    superhet: sv(ln('M1 38 H91',AX,1)+ln('M12 38 V14',CY)+ln('M46 38 V8',VI)+ln('M80 38 V22',RD)+ln('M12 6 H80',AX,1)),
    radio:  sv(`<rect x="10" y="8" width="72" height="30" rx="4" fill="none" stroke="${AX}" stroke-width="1.4"/>`
               +`<circle cx="30" cy="23" r="9" fill="none" stroke="${CY}" stroke-width="1.6"/>`+ln('M50 16 H74 M50 23 H74 M50 30 H74',AX,1.2)),
    voice:  sv(wave(u=>22-12*Math.sin(2*Math.PI*3*u)*Math.sin(2*Math.PI*0.7*u),CY,1.6,200)+wave(u=>22-12*Math.sin(2*Math.PI*3.4*u)*Math.sin(2*Math.PI*0.7*u),RD,1.2,200))
  };
})();

/* ---- FIGURES END ---- */

/* ======================================================================
   Galleries
   ====================================================================== */
function realGallery(cfg){
  return { id:cfg.id, module:'M2', nav:cfg.nav, title:cfg.title,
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

/* 2.2. Two strings 4 Hz apart beat as a DSB-SC wave; a ring modulator in a
   synthesiser; the stereo multiplex of FM radio; a frequency-inversion voice
   scrambler. */
const REAL_DSB = realGallery({ id:'m2-real-dsb', nav:'Products around us',
  title:'Products around us', eyebrow:'Module 3 · Double-sideband AM',
  objective:'Recognise the product of two signals in music, FM stereo and old voice scramblers.',
  keywords:'examples beats tuning guitar strings ring modulator synthesiser fm stereo multiplex 38 kHz subcarrier 19 kHz pilot voice scrambler spectrum inversion',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[0,1],yr:[-2.3,2.3],xlabel:'t\\;(\\text{s})',ylabel:'x(t)',xstep:0.25,ystep:1}));
      a.curve(t=>2*Math.cos(TAU*2*t),{color:C.in,width:1.3,dash:'6 4',n:400});
      a.curve(t=>-2*Math.cos(TAU*2*t),{color:C.in,width:1.3,dash:'6 4',n:400});
      a.curve(t=>Math.cos(TAU*440*t)+Math.cos(TAU*444*t),{color:C.in,width:0.9,n:5000});
      return a.svg(); }, 'Two strings at $440$ and $444$ Hz sound together. Their sum is $2\\cos(2\\pi\\,442\\,t)\\cos(2\\pi\\,2\\,t)$, a carrier under a $2$ Hz message, heard as $4$ beats a second.'],
    [()=>{ const a=P.Axes(EXO({xr:[-1000,1000],yr:[0,0.36],xlabel:'f\\;(\\text{Hz})',ylabel:'X(f)',xticksOverride:[-800,-200,0,200,800],yticksOverride:[]}));
      [-800,-200,200,800].forEach(x=>a.impulse(x,0.25,{color:C.in,labelText:'1/4'}));
      return a.svg(); }, 'A ring modulator in a synthesiser multiplies a $300$ Hz note by a $500$ Hz sine. $\\cos(2\\pi\\,300\\,t)\\cos(2\\pi\\,500\\,t)$ holds only $200$ and $800$ Hz.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,60],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xstep:10,ytarget:3}));
      const LR = x => x<15 ? 1-0.4*x/15 : 0;
      a.area(LR,0,15,{color:C.dec.in}); a.curve(LR,{color:C.in,width:2,n:800});
      const D = x => Math.abs(x-38)<15 ? 0.5*(1-0.4*Math.abs(x-38)/15) : 0;
      a.area(D,23,53,{color:C.dec.in}); a.curve(D,{color:C.in,width:2,n:1200,});
      a.impulse(19,0.5,{color:C.mid,label:false});
      a.note(19,0.62,'\\text{pilot}',{tex:true,anchor:'middle',color:C.mid,fs:13});
      a.note(7.5,1.12,'L+R',{tex:true,anchor:'middle',color:C.in,fs:13});
      a.note(38,0.62,'L-R',{tex:true,anchor:'middle',color:C.in,fs:13});
      return a.svg(); }, 'FM stereo sends $L+R$ below $15$ kHz and $(L-R)\\cos(2\\pi\\,38\\,000\\,t)$, a DSB-SC wave from $23$ to $53$ kHz. A $19$ kHz pilot gives the receiver its carrier.'],
    [()=>{ const a=P.Axes(EXO({xr:[-4,4],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xstep:1,ytarget:3}));
      const S = x => Math.abs(x)>0.3 && Math.abs(x)<3.4 ? 1-0.6*(Math.abs(x)-0.3)/3.1 : 0;
      a.curve(S,{color:C.in,width:1.4,dash:'6 4',n:1200});
      const I = x => S(3.7-Math.abs(x));
      a.area(I,-3.4,3.4,{color:C.dec.out}); a.curve(I,{color:C.out,width:2.2,n:1200});
      return a.svg(); }, 'An old voice scrambler multiplies speech of band $0.3$ to $3.4$ kHz by $\\cos(2\\pi\\,3700\\,t)$ and keeps the part below $3.4$ kHz. Low tones come out high, and a second pass restores them.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Product of two signals', html:'Each case multiplies a message by a sinusoid. The product holds the sum and the difference frequencies, and no line at the carrier.'},
    {t:'note', kind:'def', head:'Sidebands', html:'A tone $f_m$ times a carrier $f_c$ gives $f_c-f_m$ and $f_c+f_m$. A band of tones gives two bands, one each side of $f_c$.'},
    {t:'note', kind:'warn', head:'A carrier for the receiver', html:'A DSB-SC wave carries no carrier line. FM stereo sends a small pilot at half the carrier frequency so the receiver can rebuild it.'}
  ]});

/* 2.3. Medium-wave stations 10 kHz apart; a tremolo effect; a crystal set's
   diode and capacitor; the power budget of a broadcast transmitter. */
const DIODE_RC = (() => { /* a diode and an RC load driven by an AM wave, time in ms */
  const dt = 0.0005, RC = 0.3, out = [];
  let v = 0;
  for(let t=0;t<=4;t+=dt){ const u = (1+0.5*Math.cos(TAU*0.5*t))*Math.cos(TAU*10*t);
    v = u > v ? u : v*Math.exp(-dt/RC); out.push([t, v]); }
  return out; })();
const REAL_AM = realGallery({ id:'m2-real-am', nav:'Conventional AM around us',
  title:'Conventional AM around us', eyebrow:'Module 3 · Conventional AM',
  objective:'Recognise conventional AM in broadcast radio, in a guitar effect and in a crystal radio.',
  keywords:'examples medium wave broadcast stations 10 kHz spacing tremolo guitar effect crystal radio diode envelope detector transmitter power carrier sidebands',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[985,1035],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xticksOverride:[990,1000,1010,1020,1030],yticksOverride:[]}));
      [1000,1010,1020].forEach(fc=>{ a.impulse(fc,1,{color:C.mid,label:false});
        const S = x => Math.abs(x-fc)<5 && Math.abs(x-fc)>0.1 ? 0.35*(1-0.5*Math.abs(x-fc)/5) : 0;
        a.area(S,fc-5,fc+5,{color:C.dec.in}); a.curve(S,{color:C.in,width:1.8,n:600}); });
      return a.svg(); }, 'Medium-wave stations sit $10$ kHz apart, from $540$ to $1600$ kHz. Each sends $A_c[1+a\\,m_n(t)]\\cos(2\\pi f_ct)$ with an audio band of $W=5$ kHz.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,1],yr:[-1.7,1.7],xlabel:'t\\;(\\text{s})',ylabel:'x(t)',xstep:0.25,ystep:1}));
      a.curve(t=>(1+0.5*Math.sin(TAU*5*t))*Math.cos(TAU*110*t),{color:C.in,width:1,n:4000});
      a.curve(t=>1+0.5*Math.sin(TAU*5*t),{color:C.in,width:1.3,dash:'6 4',n:400});
      return a.svg(); }, 'A tremolo pedal multiplies a guitar note by $1+0.5\\sin(2\\pi\\,5\\,t)$. The note is the carrier, and the $5$ Hz swell is a message with index $a=0.5$.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,4],yr:[-1.7,1.7],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{volts}',ynameAtAxis:true,xstep:1,ystep:1}));
      a.curve(t=>(1+0.5*Math.cos(TAU*0.5*t))*Math.cos(TAU*10*t),{color:C.in,width:1,n:2000});
      a.poly(DIODE_RC,{color:C.out,width:2.2});
      return a.svg(); }, 'A crystal radio has no battery. A diode charges a capacitor to each peak of $u(t)$, and the capacitor follows $1+a\\,m_n(t)$ into the earphone.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,0.5],yr:[0,0.4],xlabel:'a^2P_{m_n}',ylabel:'\\eta',xstep:0.1,ystep:0.1}));
      a.curve(x=>x/(1+x),{color:C.in,width:2.2,n:300});
      a.point(0.1,0.1/1.1,{color:C.mid,r:5});
      a.note(0.12,0.11,'0.091',{tex:true,color:C.mid,fs:13});
      return a.svg(); }, 'For speech, take $a^2P_{m_n}=0.1$. A $10$ kW station then puts $\\eta=0.1/1.1=9.1\\,\\%$, or $0.91$ kW, into its sidebands and the rest into the carrier.']
  ],
  notes:[
    {t:'note', kind:'def', head:'A carrier that is sent', html:'Each case keeps a large carrier and moves its amplitude with the message. The envelope is the message plus a constant.'},
    {t:'note', kind:'def', head:'A cheap receiver', html:'A diode and a capacitor recover the envelope. Broadcast AM pays carrier power at one transmitter so that millions of receivers stay simple.'},
    {t:'note', kind:'warn', head:'Wasted power', html:'Most of the power sits in the carrier, which carries no information. The sideband share stays small for speech.'}
  ]});

/* 2.4. SSB voice in a narrower band; the two-tone test; the telephone basic
   group; speech shifted by a mistuned receiver. */
const REAL_SSB = realGallery({ id:'m2-real-ssb', nav:'Single sideband around us',
  title:'Single sideband around us', eyebrow:'Module 3 · Single-sideband AM',
  objective:'Recognise single-sideband AM in amateur radio, transmitter tests and the old telephone network.',
  keywords:'examples amateur radio ssb voice bandwidth two-tone test telephone basic group 60 108 kHz twelve channels mistuning frequency shift',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[-6,6],yr:[0,1.25],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xstep:2,yticksOverride:[]}));
      const S = x => x>0.3 && x<2.7 ? 1-0.5*(x-0.3)/2.4 : 0;
      a.curve(x=>0.5*(S(x)+S(-x)),{color:C.in,width:1.4,dash:'6 4',n:1200});
      a.area(S,0.3,2.7,{color:C.dec.in}); a.curve(S,{color:C.in,width:2.2,n:1200});
      a.span(0.3,2.7,1.1,'2.4\\ \\text{kHz}',{tex:true,color:C.h});
      return a.svg(); }, 'A radio amateur sends speech of band $0.3$ to $2.7$ kHz on the upper sideband alone. It takes $2.4$ kHz. Double sideband (dashed) would take $5.4$ kHz.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,2],yr:[-2.3,2.3],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)',xstep:0.5,ystep:1}));
      a.curve(t=>Math.cos(TAU*(20+0.7)*t)+Math.cos(TAU*(20+1.9)*t),{color:C.in,width:1,n:4000});
      a.curve(t=>2*Math.abs(Math.cos(TAU*0.6*t)),{color:C.in,width:1.3,dash:'6 4',n:600});
      return a.svg(); }, 'A transmitter test feeds tones at $700$ and $1900$ Hz. The USB wave $\\cos(2\\pi(f_c+700)t)+\\cos(2\\pi(f_c+1900)t)$ has an envelope that beats at $1200$ Hz.'],
    [()=>{ const a=P.Axes(EXO({xr:[56,112],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xticksOverride:[60,72,84,96,108],yticksOverride:[]}));
      for(let k=0;k<12;k++){ const f0 = 60+4*k, S = x => x>f0+0.3 && x<f0+3.4 ? 1-0.5*(x-f0-0.3)/3.1 : 0;
        a.area(S,f0,f0+4,{color:C.dec.in}); a.curve(S,{color:C.in,width:1.4,n:400}); }
      return a.svg(); }, 'The analogue telephone network stacked $12$ voice channels as single sidebands, one every $4$ kHz, from $60$ to $108$ kHz. Twelve channels need $12\\times4=48$ kHz.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,800],yr:[0,1.25],xlabel:'f\\;(\\text{Hz})',ylabel:'\\text{magnitude}',xstep:200,yticksOverride:[]}));
      [[150,1],[300,0.7],[450,0.5],[600,0.35]].forEach(([f,w])=>{ a.impulse(f,w,{color:C.in,opacity:0.4,label:false}); a.impulse(f+100,w,{color:C.out,label:false}); });
      return a.svg(); }, 'A receiver tuned $100$ Hz off moves every line of a voice by $100$ Hz. Harmonics at $150$, $300$ and $450$ Hz land at $250$, $400$ and $550$ Hz, which no longer form a series.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Half the band', html:'Each case sends one sideband. A voice channel then needs about its own audio bandwidth instead of twice it.'},
    {t:'note', kind:'def', head:'A constant envelope for one tone', html:'One tone gives one line, a pure sinusoid. Two tones give two lines whose sum beats at their difference frequency.'},
    {t:'note', kind:'warn', head:'Tuning', html:'A small error in the local carrier shifts the voice in frequency. The receiver needs a pilot or careful tuning.'}
  ]});

/* 2.5. The analogue television channel; the digital 8-VSB channel; a VSB
   filter with a smooth roll-off; the bandwidth of the three AM schemes. */
const REAL_VSB = realGallery({ id:'m2-real-vsb', nav:'Vestigial sideband around us',
  title:'Vestigial sideband around us', eyebrow:'Module 3 · Vestigial-sideband AM',
  objective:'Recognise vestigial-sideband AM in analogue and digital television.',
  keywords:'examples analogue television ntsc 6 MHz channel picture carrier vestige 0.75 MHz sound carrier 4.5 MHz atsc 8-vsb pilot bandwidth comparison dsb vsb ssb',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[-0.5,6.5],yr:[0,1.3],xlabel:'f-f_{\\text{edge}}\\;(\\text{MHz})',ylabel:'\\text{magnitude}',xticksOverride:[0,1.25,5.75,6],yticksOverride:[]}));
      const pc = 1.25, H = x => x < pc-0.75 ? 0 : x < pc+0.75 ? 0.5+0.5*(x-pc)/0.75 : x <= pc+4.2 ? 1 : 0;
      const V = x => H(x)*(x>pc ? 1-0.6*(x-pc)/4.2 : 1);
      a.area(V,0,6,{color:C.dec.in}); a.curve(V,{color:C.in,width:1.8,n:1400});
      a.impulse(pc,1.05,{color:C.mid,label:false}); a.impulse(pc+4.5,0.4,{color:C.mid,label:false});
      a.note(pc+0.1,1.15,'\\text{picture}',{tex:true,color:C.mid,fs:13});
      a.note(pc+4.5,0.5,'\\text{sound}',{tex:true,anchor:'middle',color:C.mid,fs:13});
      return a.svg(); }, 'An analogue TV channel is $6$ MHz wide. The picture carrier sits $1.25$ MHz above its lower edge, with a $0.75$ MHz vestige below it and video up to $4.2$ MHz above it.'],
    [()=>{ const a=P.Axes(EXO({xr:[-0.5,6.5],yr:[0,1.3],xlabel:'f-f_{\\text{edge}}\\;(\\text{MHz})',ylabel:'\\text{magnitude}',xticksOverride:[0,0.31,3,6],yticksOverride:[]}));
      const R = x => x < 0 || x > 6 ? 0 : x < 0.62 ? 0.5-0.5*Math.cos(Math.PI*x/0.62) : x > 5.38 ? 0.5+0.5*Math.cos(Math.PI*(x-5.38)/0.62) : 1;
      a.area(R,0,6,{color:C.dec.in}); a.curve(R,{color:C.in,width:1.8,n:1400});
      a.impulse(0.31,1.15,{color:C.mid,label:false});
      a.note(0.45,1.2,'\\text{pilot}',{tex:true,color:C.mid,fs:13});
      return a.svg(); }, 'Digital television in North America uses 8-VSB in the same $6$ MHz channel. A small pilot at the suppressed carrier, about $0.31$ MHz above the edge, lets the receiver lock on.'],
    [()=>{ const a=P.Axes(EXO({xr:[-2.5,2.5],yr:[0,1.3],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'\\text{gain}',xstep:1,yticksOverride:[]}));
      const H = x => x <= -1 ? 0 : x >= 1 ? 1 : 0.5+0.5*Math.sin(Math.PI*x/2);
      a.curve(H,{color:C.h,width:2.4,n:600});
      a.curve(x=>1-H(-x),{color:C.h,width:1.4,dash:'6 4',n:600});
      a.point(0,0.5,{color:C.h,r:5});
      return a.svg(); }, 'A practical VSB filter rolls off smoothly, here as $\\tfrac12+\\tfrac12\\sin(\\pi x/2)$ over $|x|\\le1$ kHz. It passes $\\tfrac12$ at $f_c$ and is odd about that point, so it meets the VSB condition.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,3],yr:[0,9.5],xlabel:'',ylabel:'B_T\\;(\\text{MHz})',xticksOverride:[],ystep:2}));
      [[0.5,8.4,'DSB'],[1.5,4.95,'VSB'],[2.5,4.2,'SSB']].forEach(([x,h,l])=>{
        a.rect(x-0.3,0,x+0.3,h,{fill:C.dec.in,stroke:C.in}); a.note(x,h+0.4,String(h),{tex:true,anchor:'middle',color:C.in,fs:13});
        a.note(x,0.5,'\\text{'+l+'}',{tex:true,anchor:'middle',color:C.ink,fs:13}); });
      return a.svg(); }, 'For video of bandwidth $W=4.2$ MHz, DSB would need $2W=8.4$ MHz and SSB $W=4.2$ MHz. VSB with $f_a=0.75$ MHz needs $W+f_a=4.95$ MHz and keeps the low frequencies.']
  ],
  notes:[
    {t:'note', kind:'def', head:'A sideband and a trace', html:'Each case sends one full sideband and a small part of the other. The part kept near $f_c$ lets the filter roll off gently.'},
    {t:'note', kind:'def', head:'SSB for video', html:'Video has strong content near $0$ Hz. A filter that cuts sharply at $f_c$ to make SSB is hard to build, so television keeps a vestige.'},
    {t:'note', kind:'warn', head:'Odd symmetry', html:'The filter must pass $\\tfrac12$ at $f_c$ and be odd about that point over the vestige. Otherwise the low frequencies come out with the wrong gain.'}
  ]});

/* 2.6. A diode near its bias point; the square wave of a radio mixer; the
   detector of a pocket AM radio; the digital product demodulator of a
   software radio. */
const REAL_MOD = realGallery({ id:'m2-real-mod', nav:'Modulators around us',
  title:'Modulators around us', eyebrow:'Module 3 · Modulators and demodulators',
  objective:'Recognise the nonlinear parts, switches and detectors that modulate and demodulate AM in real equipment.',
  keywords:'examples diode exponential characteristic square law bias point double balanced mixer square wave local oscillator pocket radio 455 kHz detector software defined radio digital mixer',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[0.3,0.7],yr:[0,12],xlabel:'v\\;(\\text{V})',ylabel:'i\\;(\\text{mA})',xstep:0.1,ystep:4}));
      const VT=0.026, IS=1e-9, I=v=>IS*(Math.exp(v/VT)-1), vb=0.55, i0=I(vb);
      const q=v=>i0*(1+(v-vb)/VT+Math.pow((v-vb)/VT,2)/2);
      a.curve(I,{color:C.h,width:2.4,n:400});
      a.curve(v=>Math.abs(v-vb)<0.06?q(v):NaN,{color:C.mid,width:2,dash:'6 4',n:200});
      a.point(vb,i0,{color:C.mid,r:5});
      return a.svg(); }, 'A silicon diode follows $i=I_S(e^{v/V_T}-1)$ with $V_T\\approx26$ mV. Near a bias point the curve is close to $a_0+a_1v+a_2v^2$ (dashed), the power law of a modulator.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,3],yr:[-1.6,1.6],xlabel:'t\\;(\\mu\\text{s})',ylabel:'c(t)',xstep:1,ystep:1}));
      a.curve(t=>Math.cos(TAU*t)>=0?1:-1,{color:C.mid,width:2,n:2000});
      a.curve(t=>4/Math.PI*Math.cos(TAU*t),{color:C.mid,width:1.4,dash:'6 4',n:600});
      return a.svg(); }, 'A double-balanced mixer in a radio switches the signal with a $\\pm1$ square wave, here at $1$ MHz. Its first harmonic $\\tfrac{4}{\\pi}\\cos(2\\pi f_ct)$ (dashed) does the mixing.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,400],yr:[-1.8,1.8],xlabel:'t\\;(\\mu\\text{s})',ylabel:'\\text{voltage}',xstep:100,ystep:1}));
      const fc=0.455, dt=0.02, N=20000, e=t=>1+0.6*Math.cos(TAU*0.0025*t);
      const x=new Float64Array(N+1); for(let i=0;i<=N;i++){ const t=i*dt; x[i]=e(t)*Math.cos(TAU*fc*t); }
      const y=envDetect(x, dt, 47);
      fade(a, 0.35, ()=>a.curve(t=>e(t)*Math.cos(TAU*fc*t),{color:C.in,width:0.8,n:8000}));
      a.curve(t=>y[Math.min(N,Math.round(t/dt))],{color:C.out,width:2.2,n:2000});
      return a.svg(); }, 'An AM pocket radio detects at its $455$ kHz intermediate frequency. With $R=4.7\\,\\text{k}\\Omega$ and $C=10$ nF, $RC=47\\,\\mu$s lies between $1/f_c=2.2\\,\\mu$s and $1/W=200\\,\\mu$s for $W=5$ kHz.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,60],yr:[-0.2,3.3],xlabel:'n',ylabel:'y[n]',xstep:10,ystep:1}));
      const e=n=>1+0.5*Math.cos(TAU*n/50), pts=[];
      for(let n=0;n<=60;n++){ const c=Math.cos(TAU*0.2*n); pts.push([n, e(n)*c*2*c]); }
      a.curve(e,{color:C.in,width:1.6,dash:'6 4',n:400});
      a.stem(pts,{color:C.out});
      return a.svg(); }, 'A software radio multiplies the samples $r[n]$ by $2\\cos(2\\pi f_0n/f_s)$ in code. The product (stems) is the envelope $1+0.5\\cos(2\\pi n/50)$ (dashed) plus a copy at $2f_0$.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Products from nonlinear parts', html:'A diode, a transistor or a switch forms the product of message and carrier. A filter then keeps the band at $f_c$.'},
    {t:'note', kind:'def', head:'Detectors', html:'Most AM receivers still end in a diode and an $RC$ circuit. Its time constant sits between a carrier period and a message period.'},
    {t:'note', kind:'warn', head:'Leftover terms', html:'Every nonlinear modulator also makes terms near $0$, $2f_c$ or $3f_c$. The filter after it must remove them.'}
  ]});

/* 2.7. A telephone supergroup; cable television channels; the colour
   subcarrier of analogue television; a 16-QAM constellation. */
const REAL_MUX = realGallery({ id:'m2-real-mux', nav:'Multiplexing around us',
  title:'Multiplexing around us', eyebrow:'Module 3 · Multiplexing',
  objective:'Recognise frequency-division and quadrature-carrier multiplexing in telephone, television and digital radio.',
  keywords:'examples telephone supergroup 312 552 kHz cable television 6 MHz channels colour subcarrier 3.58 MHz I Q quadrature 16-QAM constellation',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[300,565],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xticksOverride:[312,360,408,456,504,552],yticksOverride:[]}));
      for(let k=0;k<5;k++){ const lo=312+48*k;
        for(let c=0;c<12;c++){ const b=lo+4*c+0.3, S=x=>x>=b&&x<=b+3.1?1-0.4*(x-b)/3.1:0;
          a.area(S,b,b+3.1,{color:C.dec.in,n:20}); a.curve(x=>x>=b-0.01&&x<=b+3.11?S(x):NaN,{color:C.in,width:1,n:60}); } }
      return a.svg(); }, 'A telephone supergroup stacked five groups of $12$ voice channels from $312$ to $552$ kHz. That is $5\\times48=240$ kHz for $60$ calls.'],
    [()=>{ const a=P.Axes(EXO({xr:[52,74],yr:[0,1.3],xlabel:'f\\;(\\text{MHz})',ylabel:'\\text{magnitude}',xticksOverride:[54,60,66,72],yticksOverride:[]}));
      [54,60,66].forEach((e,k)=>{ const pc=e+1.25, H=x=>x<pc-0.75?0:x<pc+0.75?0.5+0.5*(x-pc)/0.75:x<=pc+4.2?1-0.5*(x-pc)/4.2:0;
        a.area(H,e,e+6,{color:C.dec.in}); a.curve(x=>x>=e&&x<=e+6?H(x):NaN,{color:C.in,width:1.6,n:600});
        a.impulse(pc,1.1,{color:C.mid,label:false}); a.note(e+3,1.18,String(k+2),{tex:true,anchor:'middle',color:C.in,fs:13}); });
      return a.svg(); }, 'Analogue cable television stacked $6$ MHz channels side by side, here channels $2$ to $4$ from $54$ to $72$ MHz.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,6],yr:[-1.3,1.3],xlabel:'t\\;(\\mu\\text{s})',ylabel:'\\text{chroma}',xstep:1,ystep:1}));
      const I=t=>t<3?0.6:-0.2, Q=t=>t<3?0.3:0.7, fc=3.58;
      a.curve(t=>I(t)*Math.cos(TAU*fc*t)+Q(t)*Math.sin(TAU*fc*t),{color:C.in,width:1.6,n:1200});
      a.curve(t=>Math.hypot(I(t),Q(t)),{color:C.in,width:1.2,dash:'6 4',n:400});
      return a.svg(); }, 'Analogue colour television sent two colour signals on one $3.58$ MHz subcarrier as $I(t)\\cos(2\\pi f_ct)+Q(t)\\sin(2\\pi f_ct)$. Each colour bar gives its own amplitude and phase.'],
    [()=>{ const a=P.Axes(EXO({xr:[-4.4,4.4],yr:[-4.4,4.4],xlabel:'\\cos\\text{ value}',ylabel:'\\sin\\text{ value}',xticksOverride:[-3,-1,1,3],yticksOverride:[-3,-1,1,3]}));
      [-3,-1,1,3].forEach(x=>[-3,-1,1,3].forEach(y=>a.point(x,y,{color:C.in,r:5})));
      return a.svg(); }, 'Digital radios use the same pair of carriers. In $16$-QAM the numbers sent on $\\cos$ and $\\sin$ each take one of four values, $\\pm1$ or $\\pm3$.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Sharing a channel', html:'FDM gives each signal its own band. QCM puts two signals in the same band on carriers $90^\\circ$ apart.'},
    {t:'note', kind:'def', head:'Hierarchies', html:'Groups of channels are stacked again into larger groups. One cable then carries thousands of calls.'},
    {t:'note', kind:'warn', head:'Carrier phase', html:'A QCM receiver needs the carrier phase. A phase error mixes the two signals, and a colour screen then shows the wrong hue.'}
  ]});

/* 2.8. The 455 kHz IF filter; the tuning dial; the image in an FM radio;
   automatic volume control. */
const REAL_RADIO = realGallery({ id:'m2-real-radio', nav:'Radio receivers around us',
  title:'Radio receivers around us', eyebrow:'Module 3 · AM radio broadcasting',
  objective:'Recognise the superheterodyne plan in AM and FM receivers: a fixed IF filter, a tuned oscillator, the image and the volume control.',
  keywords:'examples ceramic filter 455 kHz tuning dial local oscillator 995 2055 kHz fm radio 10.7 MHz image 119.5 MHz automatic volume control fading',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[435,475],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'|H(f)|',xticksOverride:[445,450,455,460,465],ystep:0.5}));
      const H=x=>1/Math.sqrt(1+Math.pow((x-455)/5.2,8));
      a.curve(H,{color:C.h,width:2.4,n:600});
      a.span(450,460,1.12,'10\\ \\text{kHz}',{tex:true,color:C.h});
      return a.svg(); }, 'The IF stage of an AM radio is a fixed filter at $455$ kHz, about $10$ kHz wide. Every station is moved to it, so one good filter serves the whole band.'],
    [()=>{ const a=P.Axes(EXO({xr:[500,1650],yr:[0,2700],xlabel:'f_c\\;(\\text{kHz})',ylabel:'\\text{kHz}',xticksOverride:[540,1000,1600],yticksOverride:[995,2055]}));
      a.curve(x=>x>=540&&x<=1600?x+455:NaN,{color:C.mid,width:2.2,n:100});
      a.curve(x=>x>=540&&x<=1600?x+910:NaN,{color:C.err,width:1.8,dash:'6 4',n:100});
      return a.svg(); }, 'Turning the dial moves $f_{LO}=f_c+455$ kHz from $995$ to $2055$ kHz. The image $f_c+910$ kHz (dashed) moves with it, always $910$ kHz above the station.'],
    [()=>{ const a=P.Axes(EXO({xr:[84,124],yr:[0,1.3],xlabel:'f\\;(\\text{MHz})',ylabel:'\\text{magnitude}',xticksOverride:[88,98.1,108.8,119.5],yticksOverride:[]}));
      a.rect(88,0,108,1.15,{fill:C.dec.in,stroke:'none'});
      a.impulse(98.1,0.9,{color:C.in,label:false}); a.impulse(108.8,1.0,{color:C.mid,label:false}); a.impulse(119.5,0.5,{color:C.err,label:false});
      a.note(109.3,1.05,'f_{LO}',{tex:true,color:C.mid,fs:13}); a.note(119.5,0.6,'\\text{image}',{tex:true,anchor:'middle',color:C.err,fs:13});
      return a.svg(); }, 'An FM radio uses $f_{IF}=10.7$ MHz. For a station at $98.1$ MHz, $f_{LO}=108.8$ MHz and the image at $119.5$ MHz lies outside the band from $88$ to $108$ MHz.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,10],yr:[-26,6],xlabel:'t\\;(\\text{s})',ylabel:'\\text{level (dB)}',xstep:2,ystep:10}));
      const inp=t=>-10-10*Math.sin(TAU*t/6)*Math.exp(-0.05*t), out=t=>0.08*inp(t)+0.8;
      a.curve(inp,{color:C.in,width:1.8,dash:'6 4',n:400});
      a.curve(out,{color:C.out,width:2.4,n:400});
      return a.svg(); }, 'Automatic volume control measures the detector output and sets the IF gain. A received level (dashed) that swings by about $20$ dB comes out almost flat (green).']
  ],
  notes:[
    {t:'note', kind:'def', head:'One filter for all stations', html:'The receiver moves every station to the same IF. The sharp filtering is done once, at a fixed frequency.'},
    {t:'note', kind:'def', head:'Two filters, two jobs', html:'The IF filter rejects the neighbouring channels. The RF filter rejects the image, $2f_{IF}$ above the station.'},
    {t:'note', kind:'warn', head:'Image', html:'A strong station at the image frequency comes through the IF filter as if it were the wanted one. Only the RF filter can stop it.'}
  ]});

/* ---- GALLERIES END ---- */

/* ======================================================================
   The scenes
   ====================================================================== */
const SC = [

/* ---------------------------------------------------------------- 2.0 ---- */
{ id:'m2-open', module:'M2', nav:'Module 3 opening', title:'Amplitude Modulation',
  objective:'Put a message on the amplitude of a carrier and take it off again.',
  keywords:'module 3 overview amplitude modulation dsb-sc conventional am ssb vsb envelope detector superheterodyne',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Amplitude modulation'},
  {t:'title', level:1, text:'Amplitude Modulation'},
  {t:'lede', text:'The message changes the amplitude of a sinusoidal carrier. The receiver moves it back to its own band.'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'stack', style:'--ts:1.6;gap:34px', items:[
      {t:'note', kind:'warn', head:'Result 1', html:'<span style="color:var(--graphite)">Multiplying by a carrier moves the message spectrum to $\\pm f_c$. Double-sideband AM needs a bandwidth of $2W$, and single-sideband AM needs only $W$.</span>'},
      {t:'note', kind:'warn', head:'Result 2', html:'<span style="color:var(--graphite)">Adding the carrier lets a diode and a capacitor recover the message. The price is power: for one tone at most a third of it carries the message.</span>'}
    ]}
  ], right:[
    {t:'grid', cols:1, gap:'10px', items:[
      [{t:'fig', svg:figOpenMsg}],
      [{t:'fig', svg:figOpenAm}],
      [{t:'fig', svg:figOpenRx}]
    ]}
  ]}
]},

/* ---------------------------------------------------------------- 2.1 ---- */
{ id:'m2-intro', module:'M2', nav:'The carrier', title:'The carrier',
  objective:'Name the three parameters of a sinusoidal carrier and the two families of analog modulation.',
  keywords:'carrier amplitude frequency phase modulation amplitude modulation angle modulation frequency modulation message',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Introduction to modulation'},
  {t:'title', text:'The Carrier'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['carrier $c(t)$','amplitude changed','frequency changed']},
      svg:figCarrier,
      caption:'Step through: the carrier alone, then its amplitude following a message, then its frequency following the same message.'}
  ], right:[
    {t:'eq', label:'The carrier', tex:'c(t)=A_c\\cos(2\\pi f_ct+\\phi_c)',
      note:'A sinusoid has three parameters: the amplitude $A_c$, the frequency $f_c$ and the phase $\\phi_c$. <b>Modulation</b> changes one of them in step with the message $m(t)$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Two families', html:'<b>Amplitude modulation</b> changes $A_c$. <b>Angle modulation</b> changes $f_c$ or $\\phi_c$. This module treats the first. Module 4 treats the second.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A message changes the carrier so that the peaks of the wave follow the message.<div class="nsep"></div>Which parameter changes?',
        ask:{key:'m2-intro', choices:['amplitude','frequency','phase'], answer:0,
          why:'The peaks of $A\\cos(\\cdot)$ are at $\\pm A$, so peaks that follow the message mean that the amplitude follows it.'}}]}
  ]}
]},

{ id:'m2-shift', module:'M2', nav:'Moving a spectrum', title:'Moving a spectrum',
  objective:'Derive the spectrum of a message times a cosine and see it move to plus and minus the carrier frequency.',
  keywords:'modulation property frequency shift euler cosine spectrum translation half copies',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · Introduction to modulation'},
  {t:'title', text:'Moving a Spectrum'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$M(f)$','$+f_c$ copy','both copies']},
      svg:figShift,
      caption:'Step through: the message spectrum of bandwidth $W=4$ kHz, its half copy at $f_c=20$ kHz, and the half copy at $-f_c$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Write the cosine as two exponentials', tex:'m(t)\\cos(2\\pi f_ct)=\\tfrac12m(t)e^{j2\\pi f_ct}+\\tfrac12m(t)e^{-j2\\pi f_ct}',
      note:'Euler\'s formula splits the cosine into two complex exponentials of frequency $f_c$ and $-f_c$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Transform one term from the definition', tex:'\\begin{aligned}\\mathcal F\\bigl[m(t)e^{j2\\pi f_ct}\\bigr]&=\\int_{-\\infty}^{\\infty}m(t)\\,e^{j2\\pi f_ct}\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\&=\\int_{-\\infty}^{\\infty}m(t)\\,e^{-j2\\pi(f-f_c)t}\\,\\mathrm{d}t=M(f-f_c)\\end{aligned}',
        note:'Join the two exponentials. The last integral is $M(f)$ with $f$ replaced by $f-f_c$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Add the two terms', tex:'m(t)\\cos(2\\pi f_ct)\\;\\leftrightarrow\\;\\tfrac12M(f-f_c)+\\tfrac12M(f+f_c)',
        note:'The $e^{-j2\\pi f_ct}$ term gives $M(f+f_c)$ the same way: two half-height copies.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A message occupies $|f|\\le5$ kHz and multiplies $\\cos(2\\pi f_ct)$ with $f_c=100$ kHz.<div class="nsep"></div>Which positive frequencies does the product occupy?',
        ask:{key:'m2-shift', choices:['$0$ to $5$ kHz','$95$ to $105$ kHz','$100$ to $105$ kHz'], answer:1,
          why:'The copy $\\tfrac12M(f-f_c)$ occupies $f_c-5$ to $f_c+5$ kHz, so $95$ to $105$ kHz.'}}]}
  ]}
]},

/* ---------------------------------------------------------------- 2.2 ---- */
{ id:'m2-dsb', module:'M2', nav:'The DSB-SC wave', title:'The DSB-SC wave',
  objective:'Form a double-sideband suppressed-carrier wave as a product and see its phase reverse where the message changes sign.',
  keywords:'dsb-sc double sideband suppressed carrier product modulator phase reversal envelope message sign',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Double-sideband AM'},
  {t:'title', text:'The DSB-SC Wave'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, frames:{labels:['$m(t)$','$c(t)$','$u(t)$']},
      svg:figDsb,
      caption:'Step through the message, the carrier at $8$ kHz and their product. The dashed curves are $\\pm m(t)$. Red lines mark where $m(t)$ changes sign.'},
    {t:'legend', items:[['in','$m(t)$, $u(t)$'],['mid','$c(t)$']], at:'tr'}
  ], right:[
    {t:'eq', label:'DSB-SC AM', tex:'u(t)=A_c\\,m(t)\\cos(2\\pi f_ct)',
      note:'The wave is the message times the carrier. Its name says that it has two sidebands and no carrier line.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Phase reversal', html:'Where $m(t)<0$ the wave is $|A_cm(t)|\\cos(2\\pi f_ct+\\pi)$. The phase jumps by $\\pi$ each time $m(t)$ changes sign. The envelope is $A_c|m(t)|$, not $A_cm(t)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A DSB-SC wave has $A_c=4$ and $m(t)=-0.5$ at some instant.<div class="nsep"></div>What are the amplitude and the phase of the carrier at that instant?',
        ask:{key:'m2-dsb', choices:['$2$ and $0$','$2$ and $\\pi$','$-2$ and $0$'], answer:1,
          why:'$A_cm(t)=4(-0.5)=-2$. A negative amplitude is the amplitude $2$ with the phase shifted by $\\pi$.'}}]}
  ]}
]},

{ id:'m2-dsb-spec', module:'M2', nav:'The DSB-SC spectrum', title:'The DSB-SC spectrum',
  objective:'Derive the spectrum of a DSB-SC wave, name its two sidebands and find its bandwidth.',
  keywords:'dsb-sc spectrum upper sideband lower sideband usb lsb bandwidth 2W transmission bandwidth',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Double-sideband AM'},
  {t:'title', text:'The DSB-SC Spectrum'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$M(f)$','$U(f)$','sidebands']},
      svg:figDsbSpec,
      caption:'Step through: a message of bandwidth $W=5$ kHz, the DSB-SC spectrum at $f_c=20$ kHz, and its two sidebands.'}
  ], right:[
    {t:'eq', label:'Take the transform', tex:'U(f)=\\frac{A_c}{2}\\bigl[M(f-f_c)+M(f+f_c)\\bigr]',
      note:'This is the modulation property with the factor $A_c$. The spectrum holds no impulse at $\\pm f_c$, so the carrier is suppressed.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Two sidebands', html:'Above $f_c$ lies the <b>upper sideband</b> (USB), the copy of $M(f)$ for $f>0$. Below $f_c$ lies the <b>lower sideband</b> (LSB), the copy for $f<0$. Each one alone holds the whole message.'},
      {t:'eq', label:'Transmission bandwidth', tex:'B_T=(f_c+W)-(f_c-W)=2W'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A voice message of bandwidth $W=4$ kHz is sent by DSB-SC.<div class="nsep"></div>What bandwidth does the channel need?',
        ask:{key:'m2-dsb-spec', choices:['$4$ kHz','$8$ kHz','$16$ kHz'], answer:1,
          why:'$B_T=2W=2(4)=8$ kHz: the two sidebands each take $W$.'}}]}
  ]}
]},

{ id:'m2-ex-dsb', module:'M2', nav:'Worked example · a tone (1/2)', title:'Worked example: DSB-SC with one tone (1/2)',
  objective:'Write a DSB-SC wave whose message is one cosine as a sum of two cosines.',
  keywords:'worked example dsb-sc single tone sinusoidal message product to sum sum and difference frequencies',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: DSB-SC with One Tone (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExDsb({frame:0}),
      caption:'The wave $u(t)=10\\cos(2\\pi\\,1000\\,t)\\cos(2\\pi\\,10^{4}t)$ in time. The dashed envelope is $\\pm10\\cos(2\\pi\\,1000\\,t)$.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$m(t)=2\\cos(2\\pi\\,1000\\,t)$, $A_c=5$ and $f_c=10$ kHz.<div class="nsep"></div>Find $u(t)$ as a sum of cosines and $U(f)$. What weight does each impulse carry?',
      ask:{key:'m2-ex-dsb', choices:['$2.5$','$5$','$10$'], answer:0,
        why:'$A_c\\cdot2=10$ splits into two cosines of amplitude $5$, and each cosine gives two impulses of weight $5/2=2.5$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Substitute into the DSB-SC wave', tex:'\\begin{aligned}u(t)&=A_c\\,m(t)\\cos(2\\pi f_ct)\\\\&=5\\cdot2\\cos(2\\pi\\,1000\\,t)\\cos(2\\pi\\,10^{4}t)\\\\&=10\\cos(2\\pi\\,1000\\,t)\\cos(2\\pi\\,10^{4}t)\\end{aligned}',
        note:'Multiply the two constants. The wave is still a product.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Turn the product into a sum', tex:'\\begin{aligned}\\cos a\\cos b&=\\tfrac12\\bigl[\\cos(a-b)+\\cos(a+b)\\bigr]\\\\u(t)&=5\\cos(2\\pi\\,9000\\,t)+5\\cos(2\\pi\\,11\\,000\\,t)\\end{aligned}',
        note:'Take $a=2\\pi\\,10^{4}t$ and $b=2\\pi\\,1000\\,t$. The factor $\\tfrac12$ turns the amplitude $10$ into $5$.'}]}
  ]}
]},

{ id:'m2-ex-dsb-b', module:'M2', nav:'Worked example · a tone (2/2)', title:'Worked example: DSB-SC with one tone (2/2)',
  objective:'Transform the two cosines of the one-tone DSB-SC wave into its spectrum and check the bandwidth.',
  keywords:'worked example dsb-sc single tone spectrum impulses weight bandwidth check no carrier line',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: DSB-SC with One Tone (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExDsb({frame:1}),
      caption:'The spectrum $U(f)$: four impulses of weight $2.5$ at $\\pm9$ and $\\pm11$ kHz. The dashed lines mark $\\pm f_c$, where no impulse sits.'}
  ], right:[
    {t:'eq', label:'Step 3 · Transform each cosine', tex:'\\begin{aligned}A\\cos(2\\pi f_0t)&\\;\\leftrightarrow\\;\\tfrac A2\\bigl[\\delta(f-f_0)+\\delta(f+f_0)\\bigr]\\\\U(f)&=2.5\\bigl[\\delta(f-9000)+\\delta(f+9000)\\bigr]\\\\&\\quad+2.5\\bigl[\\delta(f-11\\,000)+\\delta(f+11\\,000)\\bigr]\\end{aligned}',
      note:'Use the first line with $A=5$ for each cosine. Each impulse has the weight $5/2=2.5$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$u(t)=5\\cos(2\\pi\\,9000\\,t)+5\\cos(2\\pi\\,11\\,000\\,t)$. $U(f)$ holds four impulses of weight $2.5$, at $\\pm9$ and $\\pm11$ kHz.<div class="nsep"></div>Check: the band runs from $9$ to $11$ kHz, so $B_T=2$ kHz $=2W$. Also $u(0)=\\int U(f)\\,\\mathrm{d}f=4(2.5)=10$, the value of $10\\cos0\\cos0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Draw no impulse at $f_c=10$ kHz. The product of two cosines holds only their sum and difference frequencies.'}]}
  ]}
]},

{ id:'m2-dsb-power', module:'M2', nav:'The power of a DSB-SC wave', title:'The power of a DSB-SC wave',
  objective:'Derive the power of a DSB-SC wave from the time average of its square.',
  keywords:'power dsb-sc time average message power half carrier squared cos squared double frequency',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Double-sideband AM'},
  {t:'title', text:'The Power of a DSB-SC Wave'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figDsbPower,
      caption:'The square of the wave of the worked example, $u(t)=10\\cos(2\\pi\\,1000\\,t)\\cos(2\\pi\\,10^{4}t)$. There $P_m=2^2/2=2$, so $P_u=\\tfrac{25}{2}(2)=25$ W, the dashed line.'},
    {t:'legend', items:[['in','$u^2(t)$'],['mid','$P_u=25$ W',true]], at:'tr'}
  ], right:[
    {t:'eq', label:'Step 1 · Average the square', tex:'\\begin{aligned}P_u&=\\lim_{T\\to\\infty}\\frac1T\\int_{-T/2}^{T/2}A_c^2m^2(t)\\cos^2(2\\pi f_ct)\\,\\mathrm{d}t\\\\&=\\frac{A_c^2}{2}\\lim_{T\\to\\infty}\\frac1T\\int_{-T/2}^{T/2}m^2(t)\\bigl[1+\\cos(4\\pi f_ct)\\bigr]\\mathrm{d}t\\end{aligned}',
      note:'The identity $\\cos^2x=\\tfrac12(1+\\cos2x)$ splits the square into a slow part and a part at $2f_c$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Split the average and drop the fast term', tex:'\\begin{aligned}P_u&=\\frac{A_c^2}{2}P_m+\\frac{A_c^2}{2}\\lim_{T\\to\\infty}\\frac1T\\int_{-T/2}^{T/2}m^2(t)\\cos(4\\pi f_ct)\\,\\mathrm{d}t\\\\&=\\frac{A_c^2}{2}P_m\\end{aligned}',
        note:'Here $P_m$ is the time average of $m^2(t)$. For $f_c\\gg W$, $m^2(t)$ is nearly constant over one period of $\\cos(4\\pi f_ct)$, so the second average is $0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The carrier amplitude $A_c$ of a DSB-SC transmitter is doubled.<div class="nsep"></div>By what factor does the transmitted power grow?',
        ask:{key:'m2-dsb-power', choices:['$2$','$4$','$8$'], answer:1,
          why:'$P_u=A_c^2P_m/2$ grows with $A_c^2$, so doubling $A_c$ multiplies it by $4$, or $6$ dB.'}}]}
  ]}
]},

{ id:'m2-dsb-demod', module:'M2', nav:'Coherent demodulation', title:'Coherent demodulation',
  objective:'Demodulate DSB-SC with a local carrier and a lowpass filter, and find the cost of a phase error.',
  keywords:'coherent demodulation synchronous detection local oscillator product lowpass filter phase error cos phi quadrature null',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · Double-sideband AM'},
  {t:'title', text:'Coherent Demodulation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figDemod,
      live:{controls:[{k:'phi', label:'$\\phi$', min:0, max:90, step:15, v:30, show:v=>'$'+v+'^\\circ$'}]},
      caption:'The receiver multiplies by a local carrier with phase error $\\phi$ and filters. The dashed curve is $\\tfrac{A_c}{2}m(t)$, the output for $\\phi=0$. The green curve is the output.'},
  ], right:[
    {t:'eq', label:'Multiply by the local carrier', tex:'\\begin{aligned}u(t)\\cos(2\\pi f_ct+\\phi)&=A_cm(t)\\cos(2\\pi f_ct)\\cos(2\\pi f_ct+\\phi)\\\\&=\\tfrac{A_c}{2}m(t)\\cos\\phi+\\tfrac{A_c}{2}m(t)\\cos(4\\pi f_ct+\\phi)\\end{aligned}',
      note:'Use $\\cos x\\cos y=\\tfrac12[\\cos(x-y)+\\cos(x+y)]$. This gives a copy of the message at baseband and a copy around $2f_c$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Filter', tex:'y(t)=\\frac{A_c}{2}\\,m(t)\\cos\\phi',
        note:'A lowpass filter of bandwidth $W$ removes the copy at $2f_c$. This is <b>coherent</b> (synchronous) <b>demodulation</b>: the receiver needs the carrier frequency and phase.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Phase error', html:'The output is scaled by $\\cos\\phi$, and its power by $\\cos^2\\phi$. At $\\phi=\\pi/2$ the output is zero.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The local carrier has a phase error $\\phi=60^\\circ$.<div class="nsep"></div>By how much does the output power fall?',
        ask:{key:'m2-dsb-demod', choices:['$1.25$ dB','$3$ dB','$6$ dB'], answer:2,
          why:'$\\cos60^\\circ=0.5$, so the power falls by $\\cos^2\\phi=0.25$, which is $10\\log_{10}4=6.02$ dB.'}}]}
  ]}
]},

{ id:'m2-dsb-sync', module:'M2', nav:'Carrier synchronisation', title:'Carrier synchronisation',
  objective:'See what a frequency error in the local carrier does to the output, and how a pilot tone supplies the carrier.',
  keywords:'carrier synchronisation frequency error offset beating pilot tone phase-locked loop local oscillator drift',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · Double-sideband AM'},
  {t:'title', text:'Carrier Synchronisation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figSync,
      live:{controls:[{k:'df', label:'$\\Delta f$', min:0, max:4, step:0.5, v:1, show:v=>'$'+v+'$ Hz'}]},
      listen:{items:[
        {label:'speech, $\\Delta f=0$', sound:()=>asSound(speechRaw('apollo11'), 8000)},
        {label:'speech, $\\Delta f$ as set', sound:v=>asSound(speechRaw('apollo11'), 8000, t=>Math.cos(TAU*v.df*t))}]},
      caption:'The output for a $10$ Hz tone message when the local carrier is $\\Delta f$ too high. The dashed curves are $\\pm\\cos(2\\pi\\Delta f\\,t)$. Listen to speech with the same error.'}
  ], right:[
    {t:'eq', label:'Step 1 · Write the frequency error as a phase error', tex:'\\cos\\bigl(2\\pi(f_c+\\Delta f)t\\bigr)=\\cos\\bigl(2\\pi f_ct+\\phi(t)\\bigr),\\qquad\\phi(t)=2\\pi\\,\\Delta f\\,t',
      note:'A local carrier that is $\\Delta f$ too high is the right carrier with a phase error that grows with time.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Use the coherent output', tex:'\\begin{aligned}y(t)&=\\frac{A_c}{2}\\,m(t)\\cos\\phi(t)\\\\&=\\frac{A_c}{2}\\,m(t)\\cos(2\\pi\\,\\Delta f\\,t)\\end{aligned}',
        note:'The identity holds at every $t$, so $\\phi$ may vary. Zeros of $\\cos(2\\pi\\Delta f\\,t)$ are $1/(2\\Delta f)$ apart, so it fades $2\\Delta f$ times a second.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Pilot tone', html:'The transmitter adds a small carrier, the <b>pilot</b>, outside the message band. The receiver filters it out as its local carrier. A <b>phase-locked loop</b> needs no pilot (Module 4).'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The local carrier is $\\Delta f=2$ Hz too high.<div class="nsep"></div>How many times a second does the output fade to zero?',
        ask:{key:'m2-dsb-sync', choices:['$1$','$2$','$4$'], answer:2,
          why:'$\\cos(2\\pi\\,2\\,t)$ is zero twice in each period of $0.5$ s, so $2\\cdot2=4$ times a second.'}}]}
  ]}
]},

REAL_DSB,

{ id:'m2-lab-dsb', module:'M2', nav:'Laboratory {lab} · DSB-SC AM', title:'Laboratory {lab} · DSB-SC AM',
  objective:'Build a DSB-SC wave, read its spectrum and demodulate it with a phase or frequency error.',
  keywords:'laboratory dsb-sc spectrum sidebands bandwidth power coherent demodulation phase error frequency error interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Double-sideband AM'},
  {t:'title', text:'Laboratory {lab} · DSB-SC AM'},
  {t:'lede', text:'Choose the message and the carrier, then demodulate. Compare the output with $\\tfrac{A_c}{2}m(t)$.'},
  {t:'lab', id:'D'}
]},

{ id:'m2-code-dsb', module:'M2', nav:'Code · DSB-SC AM', title:'DSB-SC AM in code',
  objective:'Build a DSB-SC wave, find its spectrum lines and power, and demodulate it with a phase error.',
  keywords:'code matlab python program dsb-sc spectrum fft power coherent demodulation phase error',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 3 · DSB-SC AM in code'},
  {t:'title', text:'DSB-SC AM in code'},
  {t:'raw', html:()=>CODEBANK.page('m2-code-dsb')}
]},

/* ---------------------------------------------------------------- 2.3 ---- */
{ id:'m2-am', module:'M2', nav:'The conventional AM wave', title:'The conventional AM wave',
  objective:'Add a carrier to the DSB-SC wave, define the modulation index, and see overmodulation.',
  keywords:'conventional am carrier plus sidebands normalised message modulation index envelope overmodulation a greater than one',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Conventional AM'},
  {t:'title', text:'The Conventional AM Wave'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figAm,
      live:{controls:[{k:'a', label:'$a$', min:0.2, max:1.6, step:0.1, v:0.8, show:v=>'$'+v.toFixed(1)+'$'}]},
      caption:'The wave for a modulation index $a$. The dashed curves are $\\pm[1+a\\,m_n(t)]$. Above $a=1$ that sum turns negative, and the true envelope (red) folds over.'}
  ], right:[
    {t:'eq', label:'Conventional AM', tex:'u(t)=A_c\\bigl[1+a\\,m_n(t)\\bigr]\\cos(2\\pi f_ct)',
      note:'The <b>normalised message</b> $m_n(t)=m(t)/\\max|m(t)|$ has its peak magnitude at $1$. The number $a$ is the <b>modulation index</b>. The wave is a carrier $A_c\\cos(2\\pi f_ct)$ plus a DSB-SC wave.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Overmodulation', html:'For $a\\le1$ the term $1+a\\,m_n(t)$ never goes negative, so the envelope is $A_c[1+a\\,m_n(t)]$. For $a>1$ it does wherever $m_n(t)$ comes near $-1$, and the envelope becomes $A_c|1+a\\,m_n(t)|$. That is <b>overmodulation</b>.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$A_c=10$ V, $a=0.5$, and $m_n(t)$ swings between $-1$ and $1$.<div class="nsep"></div>What are the largest and the smallest envelope values?',
        ask:{key:'m2-am', choices:['$15$ V and $5$ V','$10$ V and $0$ V','$20$ V and $0$ V'], answer:0,
          why:'$A_c(1+a)=10(1.5)=15$ V and $A_c(1-a)=10(0.5)=5$ V.'}}]}
  ]}
]},

{ id:'m2-am-env', module:'M2', nav:'The envelope detector', title:'The envelope detector',
  objective:'See why an envelope detector recovers the message of conventional AM only when the index is at most one.',
  keywords:'envelope detector diode capacitor condition a at most one overmodulation distortion dsb-sc absolute value listen speech',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Conventional AM'},
  {t:'title', text:'The Envelope Detector'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$a=0.7$','$a=1.4$','DSB-SC']},
      listen:{items:[
        {label:'speech, $a=0.7$', sound:()=>envSound(0.7)},
        {label:'speech, $a=1.4$', sound:()=>envSound(1.4)},
        {label:'DSB-SC', sound:()=>envSound(Infinity)}]},
      svg:figEnv,
      caption:'The output of an ideal envelope detector (green) against the wanted signal (dashed). Red marks where the two differ. Listen to speech through the same detector.'}
  ], right:[
    {t:'eq', label:'What the detector returns', tex:'y(t)=A_c\\bigl|1+a\\,m_n(t)\\bigr|',
      note:'An <b>envelope detector</b> follows the peaks of the wave and returns the magnitude of its amplitude. It needs no local carrier, so the receiver is cheap.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'The condition', html:'The output equals $A_c[1+a\\,m_n(t)]$ only if $1+a\\,m_n(t)\\ge0$, which holds for $a\\le1$. A blocking capacitor then removes the constant $A_c$ and leaves $A_ca\\,m_n(t)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A DSB-SC wave $A_cm(t)\\cos(2\\pi f_ct)$ enters an envelope detector.<div class="nsep"></div>What comes out?',
        ask:{key:'m2-am-env', choices:['$A_cm(t)$','$A_c|m(t)|$','zero'], answer:1,
          why:'The envelope of $A_cm(t)\\cos(2\\pi f_ct)$ is $A_c|m(t)|$. Every negative part of the message is folded up, so DSB-SC needs a coherent receiver.'}}]}
  ]}
]},

{ id:'m2-am-spec', module:'M2', nav:'The conventional AM spectrum', title:'The conventional AM spectrum',
  objective:'Derive the spectrum of a conventional AM wave and find its bandwidth.',
  keywords:'conventional am spectrum carrier impulses sidebands bandwidth 2W normalised message transform',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Conventional AM'},
  {t:'title', text:'The Conventional AM Spectrum'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$M_n(f)$','$U(f)$']}, svg:figAmSpec,
      caption:'Step through: the normalised message spectrum with $W=5$ kHz, then the AM spectrum for $A_c=1$, $a=0.6$ and $f_c=20$ kHz. The violet arrows are the carrier.'}
  ], right:[
    {t:'eq', label:'Transform term by term', tex:'\\begin{aligned}u(t)&=A_c\\cos(2\\pi f_ct)+A_ca\\,m_n(t)\\cos(2\\pi f_ct)\\\\U(f)&=\\frac{A_c}{2}\\bigl[\\delta(f-f_c)+\\delta(f+f_c)\\bigr]\\\\&\\quad+\\frac{A_ca}{2}\\bigl[M_n(f-f_c)+M_n(f+f_c)\\bigr]\\end{aligned}',
      note:'The carrier term gives two impulses. The second term is a DSB-SC wave, so it gives the two shifted copies.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Bandwidth', html:'The carrier adds lines but no width. The bandwidth stays that of DSB-SC, $B_T=2W$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'An AM wave has $A_c=8$.<div class="nsep"></div>What is the weight of the impulse at $f=f_c$?',
        ask:{key:'m2-am-spec', choices:['$2$','$4$','$8$'], answer:1,
          why:'$A_c\\cos(2\\pi f_ct)$ gives $\\tfrac{A_c}{2}\\delta(f-f_c)$, a weight of $8/2=4$.'}}]}
  ]}
]},

{ id:'m2-am-power', module:'M2', nav:'Power of a conventional AM wave', title:'Power of a conventional AM wave',
  objective:'Split the power of a conventional AM wave between the carrier and the sidebands.',
  keywords:'conventional am power carrier power sideband power time average normalised message power',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Conventional AM'},
  {t:'title', text:'Power of a Conventional AM Wave'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figAmPower,
      caption:'The power of a one-tone AM wave with $A_c=1$, split into the carrier (violet) and the two sidebands (cyan), against the index $a$.'}
  ], right:[
    {t:'eq', label:'Average the square', tex:'\\begin{aligned}P_u&=\\overline{A_c^2\\bigl[1+a\\,m_n(t)\\bigr]^2\\cos^2(2\\pi f_ct)}\\\\&=\\frac{A_c^2}{2}\\,\\overline{\\bigl[1+a\\,m_n(t)\\bigr]^2}\\\\&=\\frac{A_c^2}{2}\\Bigl(1+2a\\,\\overline{m_n(t)}+a^2P_{m_n}\\Bigr)\\\\&=\\frac{A_c^2}{2}+\\frac{A_c^2a^2P_{m_n}}{2}\\end{aligned}',
      note:'The bar is a time average, and $\\cos^2$ averages to $\\tfrac12$ as for DSB-SC. The message has zero mean, so the middle term vanishes.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Two parts', html:'The first term is the <b>carrier power</b> $A_c^2/2$. It does not depend on the message. The second term is the power of the two sidebands, the DSB-SC power with $m(t)=a\\,m_n(t)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$A_c=10$ V and one tone with $a=1$, so $P_{m_n}=\\tfrac12$.<div class="nsep"></div>What is the total power?',
        ask:{key:'m2-am-power', choices:['$50$ W','$62.5$ W','$75$ W'], answer:2,
          why:'$P_u=\\tfrac{100}{2}+\\tfrac{100(1)(0.5)}{2}=50+25=75$ W.'}}]}
  ]}
]},

{ id:'m2-am-eff', module:'M2', nav:'Efficiency', title:'Efficiency',
  objective:'Find the share of the power of a conventional AM wave that carries the message.',
  keywords:'conventional am efficiency eta sideband share one tone one third normalised message power',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · Conventional AM'},
  {t:'title', text:'Efficiency'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figEff,
      caption:'The share of the power in the sidebands against the index. Solid: one tone, $P_{m_n}=\\tfrac12$. Dashed: a message with $P_{m_n}=0.1$.'}
  ], right:[
      {t:'eq', label:'Step 1 · Divide the sideband power by the total', tex:'\\begin{aligned}\\eta&=\\frac{A_c^2a^2P_{m_n}/2}{A_c^2/2+A_c^2a^2P_{m_n}/2}\\\\&=\\frac{a^2P_{m_n}}{1+a^2P_{m_n}}\\end{aligned}',
        note:'Only the sidebands carry the message, so the <b>efficiency</b> $\\eta$ is their share of $P_u$. Cancel $A_c^2/2$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Put in one tone, $P_{m_n}=\\tfrac12$', tex:'\\begin{aligned}\\eta&=\\frac{a^2/2}{1+a^2/2}\\\\&=\\frac{a^2}{2+a^2}\\end{aligned}',
        note:'A unit cosine has $\\overline{\\cos^2}=\\tfrac12$. Multiply top and bottom by $2$. At $a=1$, $\\eta=\\tfrac13$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Use $a^2/(2+a^2)$ only for one tone. Any other message needs its own $P_{m_n}$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'One tone modulates a carrier with $a=0.5$.<div class="nsep"></div>What fraction of the power is in the sidebands?',
        ask:{key:'m2-am-eff', choices:['$0.111$','$0.25$','$0.333$'], answer:0,
          why:'$\\eta=a^2/(2+a^2)=0.25/2.25=0.111$, about one ninth.'}}]}
  ]}
]},

{ id:'m2-am-index', module:'M2', nav:'Reading the index from the wave', title:'Reading the index from the wave',
  objective:'Find the modulation index from the largest and smallest envelope values, and state when this works.',
  keywords:'modulation index measurement envelope maximum minimum oscilloscope symmetric message condition',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · Conventional AM'},
  {t:'title', text:'Reading the Index from the Wave'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figIndex,
      caption:'A tone at $a=0.5$. The envelope swings from $A_{\\min}=0.5A_c$ to $A_{\\max}=1.5A_c$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Read the two extremes of the envelope', tex:'A_{\\max}=A_c(1+a),\\qquad A_{\\min}=A_c(1-a)',
      note:'Put $m_n(t)=1$ and $m_n(t)=-1$ into the envelope $A_c[1+a\\,m_n(t)]$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Subtract, add and divide', tex:'\\begin{aligned}A_{\\max}-A_{\\min}&=2A_ca,\\qquad A_{\\max}+A_{\\min}=2A_c\\\\a&=\\frac{A_{\\max}-A_{\\min}}{A_{\\max}+A_{\\min}}\\end{aligned}',
        note:'The ratio cancels $2A_c$. The sum also gives the carrier amplitude, $A_c=(A_{\\max}+A_{\\min})/2$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Condition', html:'The formula assumes $\\min m_n(t)=-1$ as well as $\\max m_n(t)=1$. For a message whose negative peak is smaller than its positive one, use $a=\\max|A_c-\\text{envelope}|/A_c$ instead.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A tone-modulated AM wave has an envelope between $4$ V and $12$ V.<div class="nsep"></div>What is the modulation index?',
        ask:{key:'m2-am-index', choices:['$0.33$','$0.5$','$0.67$'], answer:1,
          why:'$a=(12-4)/(12+4)=8/16=0.5$, and $A_c=(12+4)/2=8$ V.'}}]}
  ]}
]},

{ id:'m2-ex-am', module:'M2', nav:'Worked example · an AM wave (1/2)', title:'Worked example: an AM wave written out (1/2)',
  objective:'Rewrite an AM wave given as three cosines in the form carrier times one plus index times message.',
  keywords:'worked example conventional am three cosines sum to product carrier message modulation index bandwidth',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: an AM Wave Written Out (1/2)'},
  {t:'cols', ratio:'c-4-8', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExAm,
      caption:'The spectrum of $u(t)=3\\cos(2\\pi\\,19\\,000\\,t)+20\\cos(2\\pi\\,20\\,000\\,t)+3\\cos(2\\pi\\,21\\,000\\,t)$. The carrier is violet.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$u(t)=3\\cos(2\\pi\\,19\\,000\\,t)+20\\cos(2\\pi\\,20\\,000\\,t)+3\\cos(2\\pi\\,21\\,000\\,t)$.<div class="nsep"></div>Find $c(t)$, $m(t)$, $a$, and the ratio of sideband power to carrier power. What is $a$?',
      ask:{key:'m2-ex-am', choices:['$0.15$','$0.3$','$0.6$'], answer:1,
        why:'The sidebands combine to $6\\cos(2\\pi\\,1000\\,t)\\cos(2\\pi\\,20\\,000\\,t)$. Divide by the carrier amplitude $20$ to get $0.3\\cos(2\\pi\\,1000\\,t)$, so $a=0.3$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Pair the outer cosines', tex:'\\begin{aligned}\\cos x+\\cos y&=2\\cos\\tfrac{y-x}{2}\\,\\cos\\tfrac{y+x}{2}\\\\3\\cos(2\\pi\\,19\\,000\\,t)+3\\cos(2\\pi\\,21\\,000\\,t)&=6\\cos(2\\pi\\,1000\\,t)\\cos(2\\pi\\,20\\,000\\,t)\\end{aligned}',
        note:'The two side cosines are $1$ kHz either side of $20$ kHz. Half their difference is $1$ kHz, and half their sum is $20$ kHz.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Factor out the carrier', tex:'\\begin{aligned}u(t)&=20\\cos(2\\pi f_ct)+6\\cos(2\\pi\\,1000\\,t)\\cos(2\\pi f_ct)\\\\&=20\\bigl[1+0.3\\cos(2\\pi\\,1000\\,t)\\bigr]\\cos(2\\pi f_ct)\\end{aligned}',
        note:'So $c(t)=20\\cos(2\\pi\\,20\\,000\\,t)$, $m_n(t)=\\cos(2\\pi\\,1000\\,t)$, $a=6/20=0.3$ and $B_T=2$ kHz.'}]}
  ]}
]},

{ id:'m2-ex-am-b', module:'M2', nav:'Worked example · an AM wave (2/2)', title:'Worked example: an AM wave written out (2/2)',
  objective:'Find the carrier power, the sideband power and their ratio for the AM wave written as three cosines.',
  keywords:'worked example conventional am carrier power sideband power ratio power of a cosine check index',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: an AM Wave Written Out (2/2)'},
  {t:'cols', ratio:'c-4-8', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExAm,
      caption:'The same spectrum. The power of a cosine of amplitude $A$ is $A^2/2$, so the violet carrier holds far more power than the two cyan sidebands.'}
  ], right:[
    {t:'eq', label:'Step 3 · The carrier power', tex:'P_c=\\frac{20^2}{2}=200\\ \\text{W}',
      note:'A cosine of amplitude $A$ has the time average $A^2/2$ of its square.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The sideband power and the ratio', tex:'\\begin{aligned}P_s&=\\frac{3^2}{2}+\\frac{3^2}{2}=9\\ \\text{W}\\\\\\frac{P_s}{P_c}&=\\frac{9}{200}=0.045\\end{aligned}',
        note:'Cosines at different frequencies add their powers, since their cross products average to $0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$c(t)=20\\cos(2\\pi\\,20\\,000\\,t)$, $m_n(t)=\\cos(2\\pi\\,1000\\,t)$, $a=0.3$, and $P_s/P_c=0.045$.<div class="nsep"></div>Check: the power split gives $P_s/P_c=a^2P_{m_n}=0.09(0.5)=0.045$, the same ratio.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Take $a$ from the ratio of amplitudes $6/20$, not $3/20$. The two side cosines of amplitude $3$ come from one message cosine of amplitude $6$.'}]}
  ]}
]},

REAL_AM,

{ id:'m2-lab-am', module:'M2', nav:'Laboratory {lab} · Conventional AM', title:'Laboratory {lab} · Conventional AM',
  objective:'Change the index and the message, and watch the envelope, the spectrum and the power split.',
  keywords:'laboratory conventional am modulation index overmodulation envelope detector spectrum carrier sideband power efficiency interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Conventional AM'},
  {t:'title', text:'Laboratory {lab} · Conventional AM'},
  {t:'lede', text:'Set the index and the message. Compare the envelope with the message, and read where the power goes.'},
  {t:'lab', id:'A'}
]},

{ id:'m2-code-am', module:'M2', nav:'Code · Conventional AM', title:'Conventional AM in code',
  objective:'Find the index of an AM wave, split its power, and run an envelope detector.',
  keywords:'code matlab python program conventional am modulation index power efficiency envelope detector diode rc',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 3 · Conventional AM in code'},
  {t:'title', text:'Conventional AM in code'},
  {t:'raw', html:()=>CODEBANK.page('m2-code-am')}
]},

/* ---------------------------------------------------------------- 2.4 ---- */
{ id:'m2-ssb', module:'M2', nav:'One sideband is enough', title:'One sideband is enough',
  objective:'See that one sideband carries the whole message, and generate single-sideband AM by filtering a DSB-SC wave.',
  keywords:'single sideband ssb redundant sidebands sideband filter bandwidth W filter method',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Single-sideband AM'},
  {t:'title', text:'One Sideband Is Enough'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['DSB-SC','sideband filter','USB']}, svg:figSsb,
      caption:'Step through: a DSB-SC spectrum with $W=5$ kHz at $f_c=20$ kHz, an ideal filter over the upper sideband, and the upper sideband that remains.'}
  ], right:[
    {t:'eq', label:'Step 1 · A real message has a mirrored spectrum', tex:'\\begin{aligned}M(-f)&=\\int_{-\\infty}^{\\infty}m(t)\\,e^{j2\\pi ft}\\,\\mathrm{d}t\\\\&=\\Bigl[\\int_{-\\infty}^{\\infty}m(t)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\Bigr]^{*}=M^{*}(f)\\end{aligned}',
      note:'Conjugation leaves a real $m(t)$ unchanged. So $|M(-f)|=|M(f)|$: the lower sideband mirrors the upper one, and either one fixes $M(f)$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Filter method', html:'Make a DSB-SC wave, then pass it through a filter that keeps one sideband. The result is <b>single-sideband</b> (SSB) AM: the <b>upper sideband</b> (USB) or the <b>lower sideband</b> (LSB). Its bandwidth is $B_T=W$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Speech of bandwidth $W=3.4$ kHz is sent by SSB.<div class="nsep"></div>What bandwidth does it occupy?',
        ask:{key:'m2-ssb', choices:['$1.7$ kHz','$3.4$ kHz','$6.8$ kHz'], answer:1,
          why:'One sideband is as wide as the message, $B_T=W=3.4$ kHz, half the $6.8$ kHz of DSB-SC.'}}]}
  ]}
]},

{ id:'m2-ssb-hilbert', module:'M2', nav:'SSB in time (1/2)', title:'The SSB wave in time (1/2)',
  objective:'Build a signal with only positive frequencies from the message and its Hilbert transform, and move it up to the carrier.',
  keywords:'ssb hilbert transform minus j sgn f positive frequencies unit step analytic signal shift by carrier upper sideband',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · Single-sideband AM'},
  {t:'title', text:'The SSB Wave in Time (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$M(f)$','$m+j\\hat m$','moved to $f_c$']}, svg:figAnalytic,
      caption:'Step through for $W=5$ kHz: the message spectrum, the one-sided spectrum of $m(t)+j\\hat m(t)$, and that spectrum moved up to $f_c=20$ kHz.'}
  ], right:[
    {t:'eq', label:'Step 1 · The Hilbert transform', tex:'\\hat m(t)\\;\\leftrightarrow\\;-j\\,\\mathrm{sgn}(f)\\,M(f)',
      note:'The <b>Hilbert transform</b> $\\hat m(t)$ multiplies $M(f)$ by $-j\\,\\mathrm{sgn}(f)$. It shifts every positive-frequency component by $-90^\\circ$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Add $j\\hat m(t)$ to the message', tex:'\\begin{aligned}m(t)+j\\hat m(t)&\\;\\leftrightarrow\\;M(f)+j\\bigl[-j\\,\\mathrm{sgn}(f)\\bigr]M(f)\\\\&=\\bigl[1+\\mathrm{sgn}(f)\\bigr]M(f)\\\\&=2M(f)\\,u_{-1}(f)\\end{aligned}',
        note:'Use $j(-j)=1$. The bracket is $0$ for $f<0$ and $2$ for $f>0$. Here $u_{-1}(f)$ is the unit step.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Move it up by $f_c$', tex:'\\bigl[m(t)+j\\hat m(t)\\bigr]e^{j2\\pi f_ct}\\;\\leftrightarrow\\;2M(f-f_c)\\,u_{-1}(f-f_c)',
        note:'Multiplying by $e^{j2\\pi f_ct}$ shifts the spectrum right by $f_c$. It now fills only $f_c<f\\le f_c+W$, the upper sideband.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The message occupies $|f|\\le5$ kHz.<div class="nsep"></div>Where is the spectrum of $m(t)+j\\hat m(t)$ nonzero?',
        ask:{key:'m2-ssb-hilbert', choices:['$-5$ to $5$ kHz','$0$ to $5$ kHz','$-5$ to $0$ kHz'], answer:1,
          why:'The factor $1+\\mathrm{sgn}(f)$ is $0$ for $f<0$, so only $0<f\\le5$ kHz is left.'}}]}
  ]}
]},

{ id:'m2-ssb-hilbert-b', module:'M2', nav:'SSB in time (2/2)', title:'The SSB wave in time (2/2)',
  objective:'Take the real part of the shifted positive-frequency signal to get the SSB wave in time, and draw the phase-shift modulator.',
  keywords:'ssb time domain real part conjugate mirror copy phase shift modulator upper sideband lower sideband sign',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Single-sideband AM'},
  {t:'title', text:'The SSB Wave in Time (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figPhasing,
      caption:'The phase-shift modulator. The lower branch shifts every component of $m(t)$ by $-90^\\circ$, multiplies it by $A_c\\sin(2\\pi f_ct)$, and subtracts it to leave the upper sideband.'}
  ], right:[
    {t:'eq', label:'Step 4 · Take the real part', tex:'\\begin{aligned}u(t)&=A_c\\,\\mathrm{Re}\\bigl\\{[m(t)+j\\hat m(t)]\\,e^{j2\\pi f_ct}\\bigr\\}\\\\U(f)&=A_cM(f-f_c)\\,u_{-1}(f-f_c)+A_cM(f+f_c)\\,u_{-1}(-f-f_c)\\end{aligned}',
      note:'Use $\\mathrm{Re}\\,z=\\tfrac12(z+z^*)$ and $z^*(t)\\leftrightarrow Z^*(-f)$, with $M^*(-f)=M(f)$. The conjugate adds the mirror copy below $-f_c$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 5 · Expand in time', tex:'\\begin{aligned}\\mathrm{Re}\\bigl\\{[m+j\\hat m][\\cos\\theta+j\\sin\\theta]\\bigr\\}&=m\\cos\\theta-\\hat m\\sin\\theta\\\\u(t)&=A_cm(t)\\cos(2\\pi f_ct)-A_c\\hat m(t)\\sin(2\\pi f_ct)\\end{aligned}',
        note:'Here $\\theta=2\\pi f_ct$, and $j\\cdot j=-1$ gives the minus sign. This is the USB. With $+A_c\\hat m(t)\\sin(2\\pi f_ct)$ the result is the LSB.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The adder of the phase-shift modulator is changed so that it adds the lower branch.<div class="nsep"></div>Which sideband comes out?',
        ask:{key:'m2-ssb-hilbert-b', choices:['upper','lower','both'], answer:1,
          why:'The plus sign in $A_cm\\cos(2\\pi f_ct)+A_c\\hat m\\sin(2\\pi f_ct)$ gives the lower sideband.'}}]}
  ]}
]},

{ id:'m2-ssb-tone', module:'M2', nav:'Worked example · SSB with one tone (1/2)', title:'Worked example: SSB with one tone (1/2)',
  objective:'Find the Hilbert transform of a tone and the upper-sideband wave it gives.',
  keywords:'worked example ssb single tone hilbert transform of cosine is sine upper sideband one line',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: SSB with One Tone (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSsbTone({frame:0}),
      caption:'The USB of a $2$ kHz tone on a $10$ kHz carrier keeps one line where DSB-SC had four (faint). With $u(t)=A_c\\cos(2\\pi(f_c+f_m)t)$ its weight is $A_c/2$, twice a DSB-SC line.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$m(t)=\\cos(2\\pi f_mt)$ with $f_m=2$ kHz, $A_c=3$ and $f_c=10$ kHz.<div class="nsep"></div>Find both SSB waves. At what frequency is the LSB?',
      ask:{key:'m2-ssb-tone', choices:['$2$ kHz','$8$ kHz','$12$ kHz'], answer:1,
        why:'The LSB is $3\\cos(2\\pi(f_c-f_m)t)$, at $10-2=8$ kHz.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The Hilbert transform of the tone', tex:'\\begin{aligned}M(f)&=\\tfrac12\\delta(f-f_m)+\\tfrac12\\delta(f+f_m)\\\\-j\\,\\mathrm{sgn}(f)\\,M(f)&=\\tfrac{1}{2j}\\bigl[\\delta(f-f_m)-\\delta(f+f_m)\\bigr]\\\\\\hat m(t)&=\\sin(2\\pi f_mt)\\end{aligned}',
        note:'Multiply the impulse at $+f_m$ by $-j$ and the one at $-f_m$ by $j$. Since $-\\tfrac j2=\\tfrac1{2j}$, the result is the transform of a sine.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The upper sideband', tex:'\\begin{aligned}u_{\\text{USB}}(t)&=3\\cos(2\\pi f_mt)\\cos(2\\pi f_ct)-3\\sin(2\\pi f_mt)\\sin(2\\pi f_ct)\\\\&=3\\cos\\bigl(2\\pi(f_c+f_m)t\\bigr)\\\\&=3\\cos(2\\pi\\,12\\,000\\,t)\\end{aligned}',
        note:'Put $\\hat m(t)$ into $A_cm\\cos(2\\pi f_ct)-A_c\\hat m\\sin(2\\pi f_ct)$. Then use $\\cos(b+a)=\\cos a\\cos b-\\sin a\\sin b$.'}]}
  ]}
]},

{ id:'m2-ssb-tone-b', module:'M2', nav:'Worked example · SSB with one tone (2/2)', title:'Worked example: SSB with one tone (2/2)',
  objective:'Find the lower-sideband wave of a one-tone message and check the power of both SSB waves.',
  keywords:'worked example ssb single tone lower sideband one sinusoid constant envelope power check',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: SSB with One Tone (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSsbTone({frame:1}),
      caption:'The USB in time: one sinusoid at $12$ kHz with the constant envelope $A_c$ (dashed). The LSB at $8$ kHz has the same envelope.'}
  ], right:[
    {t:'eq', label:'Step 3 · The lower sideband', tex:'\\begin{aligned}u_{\\text{LSB}}(t)&=3\\cos(2\\pi f_mt)\\cos(2\\pi f_ct)+3\\sin(2\\pi f_mt)\\sin(2\\pi f_ct)\\\\&=3\\cos\\bigl(2\\pi(f_c-f_m)t\\bigr)\\\\&=3\\cos(2\\pi\\,8000\\,t)\\end{aligned}',
      note:'The LSB takes the plus sign. Use $\\cos(b-a)=\\cos a\\cos b+\\sin a\\sin b$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$u_{\\text{USB}}(t)=3\\cos(2\\pi\\,12\\,000\\,t)$ and $u_{\\text{LSB}}(t)=3\\cos(2\\pi\\,8000\\,t)$. Each is one line, at $f_c+f_m$ or $f_c-f_m$.<div class="nsep"></div>Check: each wave has the power $3^2/2=4.5$ W, which is $A_c^{2}P_m=9(0.5)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Do not look for the message in the envelope. One-tone SSB has the constant envelope $A_c=3$. The message is in the frequency offset $f_m$.'}]}
  ]}
]},

{ id:'m2-ssb-demod', module:'M2', nav:'Demodulating SSB (1/2)', title:'Demodulating SSB (1/2)',
  objective:'Demodulate SSB coherently and derive what a phase error in the local carrier does to the output.',
  keywords:'ssb demodulation coherent product identities phase error hilbert term distortion',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Single-sideband AM'},
  {t:'title', text:'Demodulating SSB (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figSsbPhase,
      live:{controls:[{k:'phi', label:'$\\phi$', min:0, max:90, step:15, v:30, show:v=>'$'+v+'^\\circ$'}]},
      caption:'A message of three harmonics of $200$ Hz (dashed) and the output for a phase error $\\phi$ (green). Each harmonic is delayed by the same angle, so the shape changes.'}
  ], right:[
    {t:'eq', label:'Step 1 · Multiply the USB by the local carrier', tex:'\\begin{aligned}u(t)\\cos(\\theta+\\phi)&=A_cm\\cos\\theta\\cos(\\theta+\\phi)-A_c\\hat m\\sin\\theta\\cos(\\theta+\\phi)\\\\&=\\tfrac{A_c}{2}m\\bigl[\\cos\\phi+\\cos(2\\theta+\\phi)\\bigr]\\\\&\\quad+\\tfrac{A_c}{2}\\hat m\\bigl[\\sin\\phi-\\sin(2\\theta+\\phi)\\bigr]\\end{aligned}',
      note:'Here $\\theta=2\\pi f_ct$. Use $\\cos x\\cos y=\\tfrac12[\\cos(x-y)+\\cos(x+y)]$ and $\\sin x\\cos y=\\tfrac12[\\sin(x+y)+\\sin(x-y)]$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Remove the terms at $2f_c$', tex:'y(t)=\\frac{A_c}{2}\\,m(t)\\cos\\phi+\\frac{A_c}{2}\\,\\hat m(t)\\sin\\phi',
        note:'With $\\phi=0$ the output is $\\tfrac{A_c}{2}m(t)$, as for DSB-SC. Otherwise $\\hat m(t)\\sin\\phi$ adds a copy with every component shifted by $90^\\circ$, which distorts the shape.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The local carrier has the phase error $\\phi=90^\\circ$.<div class="nsep"></div>What does the receiver put out?',
        ask:{key:'m2-ssb-demod', choices:['zero','$\\tfrac{A_c}{2}\\hat m(t)$','$\\tfrac{A_c}{2}m(t)$'], answer:1,
          why:'$\\cos90^\\circ=0$ and $\\sin90^\\circ=1$, so only the Hilbert term is left. DSB-SC would give zero here.'}}]}
  ]}
]},

{ id:'m2-ssb-demod-b', module:'M2', nav:'Demodulating SSB (2/2)', title:'Demodulating SSB (2/2)',
  objective:'Derive what a frequency error in the local carrier does to a demodulated SSB wave.',
  keywords:'ssb demodulation frequency error offset shift every component donald duck pilot tuning by ear',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · Single-sideband AM'},
  {t:'title', text:'Demodulating SSB (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figSsbShift,
      live:{controls:[{k:'df', label:'$\\Delta f$', min:0, max:150, step:25, v:50, show:v=>'$'+v+'$ Hz'}]},
      listen:{items:[
        {label:'speech, $\\Delta f=0$', sound:()=>asSound(speechRaw('apollo11'), 8000)},
        {label:'speech, shifted by $\\Delta f$', sound:v=>shiftedSpeech(v.df)}]},
      caption:'Three harmonics of $200$ Hz (faint) after coherent demodulation with a local carrier $\\Delta f$ too low (green). Listen to speech with the same error.'}
  ], right:[
    {t:'eq', label:'Step 3 · Mix one line with a carrier $\\Delta f$ too low', tex:'\\begin{aligned}&\\cos\\bigl(2\\pi(f_c+f_k)t\\bigr)\\cos\\bigl(2\\pi(f_c-\\Delta f)t\\bigr)\\\\&\\quad=\\tfrac12\\cos\\bigl(2\\pi(f_k+\\Delta f)t\\bigr)+\\tfrac12\\cos\\bigl(2\\pi(2f_c+f_k-\\Delta f)t\\bigr)\\end{aligned}',
      note:'A message tone at $f_k$ is the USB line at $f_c+f_k$. The product identity gives the difference and the sum of the two frequencies.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Filter', tex:'f_k\\;\\longrightarrow\\;f_k+\\Delta f\\qquad\\text{for every }k',
        note:'The lowpass filter removes the line near $2f_c$. Every component moves up by the same $\\Delta f$, so harmonics of a voice stop being harmonics.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Frequency error', html:'Speech stays readable for small $\\Delta f$ but sounds wrong. SSB receivers are tuned by ear or sent a pilot.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A $1$ kHz tone is sent by USB, and the local carrier is $\\Delta f=50$ Hz too low.<div class="nsep"></div>What frequency comes out?',
        ask:{key:'m2-ssb-demod-b', choices:['$950$ Hz','$1000$ Hz','$1050$ Hz'], answer:2,
          why:'The USB line sits at $f_c+1000$. Mixing with $f_c-50$ leaves $1000+50=1050$ Hz.'}}]}
  ]}
]},

REAL_SSB,

{ id:'m2-lab-ssb', module:'M2', nav:'Laboratory {lab} · SSB AM', title:'Laboratory {lab} · SSB AM',
  objective:'Build an SSB wave with the phase-shift method, choose the sideband, and demodulate it with a phase or frequency error.',
  keywords:'laboratory ssb usb lsb hilbert phase shift modulator spectrum demodulation phase error frequency error interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Single-sideband AM'},
  {t:'title', text:'Laboratory {lab} · SSB AM'},
  {t:'lede', text:'Choose the sideband and the message, then demodulate. Compare the output with $\\tfrac{A_c}{2}m(t)$.'},
  {t:'lab', id:'S'}
]},

{ id:'m2-code-ssb', module:'M2', nav:'Code · SSB AM', title:'SSB AM in code',
  objective:'Build the Hilbert transform with an FFT, make USB and LSB waves, and demodulate SSB with a frequency error.',
  keywords:'code matlab python program ssb hilbert transform fft upper lower sideband demodulation frequency error',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 3 · SSB AM in code'},
  {t:'title', text:'SSB AM in code'},
  {t:'raw', html:()=>CODEBANK.page('m2-code-ssb')}
]},

/* ---------------------------------------------------------------- 2.5 ---- */
{ id:'m2-vsb', module:'M2', nav:'The VSB wave', title:'The VSB wave',
  objective:'Generate vestigial-sideband AM by passing DSB-SC through a filter that keeps one sideband and part of the other.',
  keywords:'vestigial sideband vsb filter vestige fa bandwidth W plus fa television gentle roll-off',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Vestigial-sideband AM'},
  {t:'title', text:'The VSB Wave'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['DSB-SC','VSB filter','VSB']}, svg:figVsb,
      caption:'Step through: a DSB-SC spectrum with $W=5$ kHz at $f_c=20$ kHz, a VSB filter over $f_c\\pm f_a$, and the VSB spectrum. Here $f_a=1.5$ kHz.'}
  ], right:[
    {t:'eq', label:'Filter a DSB-SC wave', tex:'U(f)=\\frac{A_c}{2}\\bigl[M(f-f_c)+M(f+f_c)\\bigr]H(f)',
      note:'An SSB filter must cut from full gain to zero exactly at $f_c$, which no real filter does. A <b>vestigial-sideband</b> (VSB) filter instead rolls off over a band $f_c-f_a<|f|<f_c+f_a$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Vestige and bandwidth', html:'The wave keeps one sideband and a <b>vestige</b> of the other, of width $f_a$. Its bandwidth is $B_T=W+f_a$, a little more than SSB and much less than DSB.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Video of bandwidth $W=4.2$ MHz is sent by VSB with $f_a=0.75$ MHz.<div class="nsep"></div>What bandwidth does it take?',
        ask:{key:'m2-vsb', choices:['$4.2$ MHz','$4.95$ MHz','$8.4$ MHz'], answer:1,
          why:'$B_T=W+f_a=4.2+0.75=4.95$ MHz.'}}]}
  ]}
]},

{ id:'m2-vsb-cond', module:'M2', nav:'The VSB filter condition (1/2)', title:'The VSB filter condition (1/2)',
  objective:'Demodulate a VSB wave coherently and write the spectrum of the product before the lowpass filter.',
  keywords:'vsb coherent demodulation multiply by carrier shifted spectra substitute filter terms at twice the carrier',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Vestigial-sideband AM'},
  {t:'title', text:'The VSB Filter Condition (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$H(f-f_c)$','$H(f+f_c)$']}, svg:figVsbCond,
      caption:'Step through: the VSB filter with $f_a=1.5$ kHz moved up by $f_c$, then moved down by $f_c$. Both are seen over $|f|\\le W$.'},
    {t:'legend', items:[['h','$H(f\\mp f_c)$',true]], at:'tr'}
  ], right:[
    {t:'eq', label:'Step 1 · Multiply by the carrier', tex:'V(f)=\\tfrac12\\bigl[U(f-f_c)+U(f+f_c)\\bigr]',
      note:'The receiver forms $v(t)=u(t)\\cos(2\\pi f_ct)$. Multiplying by a cosine shifts $U(f)$ both ways with the factor $\\tfrac12$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Substitute $U(f)$', tex:'\\begin{aligned}V(f)&=\\tfrac{A_c}{4}\\bigl[M(f-2f_c)+M(f)\\bigr]H(f-f_c)\\\\&\\quad+\\tfrac{A_c}{4}\\bigl[M(f)+M(f+2f_c)\\bigr]H(f+f_c)\\end{aligned}',
        note:'Put $f\\mp f_c$ in place of $f$ in $U(f)=\\tfrac{A_c}{2}[M(f-f_c)+M(f+f_c)]H(f)$. The two halves give $\\tfrac{A_c}{4}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$f_c=20$ kHz and $W=5$ kHz.<div class="nsep"></div>Which band does the term $M(f-2f_c)$ occupy?',
        ask:{key:'m2-vsb-cond', choices:['$15$ to $25$ kHz','$35$ to $45$ kHz','$-5$ to $5$ kHz'], answer:1,
          why:'$M(f-2f_c)$ is $M(f)$ moved to $2f_c=40$ kHz, so it fills $40\\pm5$ kHz. The lowpass filter removes it.'}}]}
  ]}
]},

{ id:'m2-vsb-cond-b', module:'M2', nav:'The VSB filter condition (2/2)', title:'The VSB filter condition (2/2)',
  objective:'Filter the demodulated VSB product and derive the condition the VSB filter must meet for an undistorted message.',
  keywords:'vsb condition H(f-fc)+H(f+fc) constant lowpass odd symmetry about carrier half gain at carrier',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Vestigial-sideband AM'},
  {t:'title', text:'The VSB Filter Condition (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figVsbCond({frame:2}),
      caption:'The two shifted copies of the filter (dashed) and their sum over $|f|\\le W$ (green). The sum is flat because the filter passes $\\tfrac12$ at $f_c$ and is odd about it.'},
    {t:'legend', items:[['h','$H(f\\mp f_c)$',true],['out','sum']], at:'tr'}
  ], right:[
    {t:'eq', label:'Step 3 · Keep $|f|\\le W$', tex:'V_\\ell(f)=\\frac{A_c}{4}\\,M(f)\\bigl[H(f-f_c)+H(f+f_c)\\bigr]',
      note:'The terms $M(f\\mp2f_c)$ sit at $\\pm2f_c$, and the lowpass filter removes them. The two $M(f)$ terms remain.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The condition', tex:'H(f-f_c)+H(f+f_c)=\\text{constant},\\qquad |f|\\le W',
        note:'Then $V_\\ell(f)$ is a constant times $M(f)$, and the message comes out undistorted. A filter that passes $\\tfrac12$ at $f_c$ and is odd about it over $f_c\\pm f_a$ meets this.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A VSB filter passes the upper band with gain $1$ and has $H(f_c)=0.3$.<div class="nsep"></div>What happens to the message component near $f=0$?',
        ask:{key:'m2-vsb-cond-b', choices:['it is passed correctly','it comes out too weak','it is removed'], answer:1,
          why:'At $f=0$ the sum is $H(f_c)+H(-f_c)=0.6$ against $1$ elsewhere, so the low frequencies come out at $0.6$ of their proper gain.'}}]}
  ]}
]},

{ id:'m2-ex-vsb', module:'M2', nav:'Worked example · a sideband filter (1/3)', title:'Worked example: a filter after a product modulator (1/3)',
  objective:'Expand the product of a three-tone message and a carrier into its six lines.',
  keywords:'worked example three tones product modulator product to sum six lines upper lower sideband',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: a Filter after a Product Modulator (1/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExVsb({frame:0}),
      caption:'The six lines of the product for $f>0$, each of weight $\\tfrac14$. Three lie below $f_c=5$ kHz and three above it.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$m(t)=\\cos(2\\pi\\,200\\,t)+\\cos(2\\pi\\,400\\,t)+\\cos(2\\pi\\,700\\,t)$ multiplies $\\cos(2\\pi\\,5000\\,t)$. The ideal filter passes $|f|\\ge4.7$ kHz.<div class="nsep"></div>Which kind of AM is this, and how many lines does the output hold for $f>0$?',
      ask:{key:'m2-ex-vsb', choices:['$3$','$4$','$6$'], answer:1,
        why:'Of the lines at $4.3$, $4.6$, $4.8$, $5.2$, $5.4$ and $5.7$ kHz, the filter keeps $4.8$ and the three above $5$ kHz.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Expand the product', tex:'\\begin{aligned}m(t)\\cos(2\\pi f_ct)&=\\sum_{k=1}^{3}\\cos(2\\pi f_kt)\\cos(2\\pi f_ct)\\\\&=\\sum_{k=1}^{3}\\tfrac12\\bigl[\\cos\\bigl(2\\pi(f_c-f_k)t\\bigr)+\\cos\\bigl(2\\pi(f_c+f_k)t\\bigr)\\bigr]\\end{aligned}',
        note:'Here $f_k=200$, $400$ and $700$ Hz. Each tone gives one line in each sideband.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · List the six lines', tex:'\\begin{aligned}f_c-f_k&=4.8,\\ 4.6,\\ 4.3\\ \\text{kHz}\\quad(\\text{lower sideband})\\\\f_c+f_k&=5.2,\\ 5.4,\\ 5.7\\ \\text{kHz}\\quad(\\text{upper sideband})\\end{aligned}',
        note:'Every line is a cosine of amplitude $\\tfrac12$.'}]}
  ]}
]},

{ id:'m2-ex-vsb-b', module:'M2', nav:'Worked example · a sideband filter (2/3)', title:'Worked example: a filter after a product modulator (2/3)',
  objective:'Apply the ideal filter to the six lines, write the two sidebands that remain and name the kind of AM.',
  keywords:'worked example ideal filter lines kept vestige vsb lower upper sideband expressions',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: a Filter after a Product Modulator (2/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExVsb({frame:1}),
      caption:'The filter keeps $|f|\\ge4.7$ kHz (amber box). The faint lines at $4.3$ and $4.6$ kHz are removed.'}
  ], right:[
    {t:'eq', label:'Step 3 · Apply the filter', tex:'\\begin{aligned}u_{\\text{U}}(t)&=\\tfrac12\\bigl[\\cos(2\\pi\\,5200\\,t)+\\cos(2\\pi\\,5400\\,t)+\\cos(2\\pi\\,5700\\,t)\\bigr]\\\\u_{\\text{L}}(t)&=\\tfrac12\\cos(2\\pi\\,4800\\,t)\\end{aligned}',
      note:'Every upper line lies above $4.7$ kHz. Of the lower lines, only $4.8$ kHz does.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Solution', html:'The output keeps the whole upper sideband and one line of the lower one, a <b>vestige</b>. This is VSB, with $4$ lines for $f>0$.'}]}
  ]}
]},

{ id:'m2-ex-vsb-c', module:'M2', nav:'Worked example · a sideband filter (3/3)', title:'Worked example: a filter after a product modulator (3/3)',
  objective:'Demodulate the filtered wave coherently and check the VSB condition for this sharp filter.',
  keywords:'worked example coherent demodulation 4 cos lowpass amplitudes 2 1 1 vsb condition broken distortion',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: a Filter after a Product Modulator (3/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExVsbOut,
      caption:'The demodulated output (green) over the message tones (faint, amplitude $1$). The $200$ Hz tone comes out twice as strong as the others.'}
  ], right:[
    {t:'eq', label:'Step 4 · Demodulate one line', tex:'\\begin{aligned}\\tfrac12\\cos\\bigl(2\\pi(f_c\\pm f_k)t\\bigr)\\cdot4\\cos(2\\pi f_ct)&=\\cos(2\\pi f_kt)\\\\&\\quad+\\cos\\bigl(2\\pi(2f_c\\pm f_k)t\\bigr)\\end{aligned}',
      note:'A receiver multiplies by $4\\cos(2\\pi f_ct)$ and lowpass filters. Each surviving line gives $\\cos(2\\pi f_kt)$, and the line near $2f_c$ is removed.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 5 · Add the lines of each tone', tex:'y(t)=2\\cos(2\\pi\\,200\\,t)+\\cos(2\\pi\\,400\\,t)+\\cos(2\\pi\\,700\\,t)',
        note:'The $200$ Hz tone kept both its lines, at $4.8$ and $5.2$ kHz. Check: $H(f-f_c)+H(f+f_c)$ is $2$ at $200$ Hz and $1$ at $400$ Hz, so the condition fails.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Calling it SSB. One lower line survives, so it is VSB. This sharp filter breaks the VSB condition, so the $200$ Hz tone comes out at amplitude $2$ and the others at $1$.'}]}
  ]}
]},

REAL_VSB,

{ id:'m2-lab-vsb', module:'M2', nav:'Laboratory {lab} · VSB AM', title:'Laboratory {lab} · VSB AM',
  objective:'Shape a VSB filter, test the condition on its shifted copies, and see the distortion when the condition fails.',
  keywords:'laboratory vsb filter vestige width gain at carrier condition H(f-fc)+H(f+fc) demodulated spectrum distortion interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Vestigial-sideband AM'},
  {t:'title', text:'Laboratory {lab} · VSB AM'},
  {t:'lede', text:'Set the vestige width and the gain at the carrier. Watch the sum $H(f-f_c)+H(f+f_c)$ and the demodulated spectrum.'},
  {t:'lab', id:'V'}
]},

{ id:'m2-code-vsb', module:'M2', nav:'Code · VSB AM', title:'VSB AM in code',
  objective:'Test a VSB filter against the condition, demodulate a VSB wave, and compare the bandwidths of the AM schemes.',
  keywords:'code matlab python program vsb filter condition demodulation bandwidth comparison',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 3 · VSB AM in code'},
  {t:'title', text:'VSB AM in code'},
  {t:'raw', html:()=>CODEBANK.page('m2-code-vsb')}
]},

/* ---------------------------------------------------------------- 2.6 ---- */
{ id:'m2-powerlaw', module:'M2', nav:'The power-law modulator (1/2)', title:'The power-law modulator (1/2)',
  objective:'Pass the message plus a carrier through a square-law device and expand the output term by term.',
  keywords:'power law modulator square law nonlinear device diode a1 a2 expand the square cross term',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Modulators and demodulators'},
  {t:'title', text:'The Power-Law Modulator (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:()=>figPowerLaw({frame:0}),
      caption:'Top: the power-law modulator. Below: the spectrum of $v_o(t)$ for $f>0$ with $a_1=1$, $a_2=0.3$ and $A_c=1$. The constant term is not drawn.'}
  ], right:[
    {t:'eq', label:'Step 1 · A square-law device', tex:'v_o(t)=a_1v_i(t)+a_2v_i^2(t),\\qquad v_i(t)=m(t)+A_c\\cos(2\\pi f_ct)',
      note:'A diode used in its curved region behaves like this. The squared term multiplies the message by the carrier.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Substitute and expand the square', tex:'\\begin{aligned}v_o&=a_1\\bigl[m+A_c\\cos\\theta\\bigr]+a_2\\bigl[m+A_c\\cos\\theta\\bigr]^2\\\\&=a_1m+a_1A_c\\cos\\theta+a_2m^2+2a_2A_cm\\cos\\theta+a_2A_c^2\\cos^2\\theta\\end{aligned}',
        note:'Here $\\theta=2\\pi f_ct$ and $m=m(t)$. Use $(x+y)^2=x^2+2xy+y^2$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A square-law device has $a_1\\ne0$ and $a_2\\ne0$.<div class="nsep"></div>Which term of $v_o(t)$ multiplies the message by the carrier?',
        ask:{key:'m2-powerlaw', choices:['$a_1m(t)$','$a_2m^2(t)$','$2a_2A_cm(t)\\cos(2\\pi f_ct)$'], answer:2,
          why:'Only the cross term of the square holds $m(t)\\cos(2\\pi f_ct)$. Without $a_2$ the message could never reach $f_c$.'}}]}
  ]}
]},

{ id:'m2-powerlaw-b', module:'M2', nav:'The power-law modulator (2/2)', title:'The power-law modulator (2/2)',
  objective:'Keep the terms of the square-law output that lie at the carrier, and find the index of the AM wave they form.',
  keywords:'power law modulator group terms at carrier bandpass filter conventional am index fc greater than 3W',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · Modulators and demodulators'},
  {t:'title', text:'The Power-Law Modulator (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, frames:{labels:['$v_o(t)$','filtered']}, svg:figPowerLaw,
      caption:'Top: the power-law modulator. Below, step through: the spectrum of $v_o(t)$ for $f>0$ with $a_1=1$, $a_2=0.3$ and $A_c=1$, then the bandpass filter. The constant term is not drawn.'}
  ], right:[
    {t:'eq', label:'Step 3 · Group the terms at $f_c$', tex:'a_1A_c\\cos\\theta+2a_2A_cm\\cos\\theta=A_ca_1\\Bigl[1+\\frac{2a_2}{a_1}m(t)\\Bigr]\\cos\\theta',
      note:'The rest, $a_1m$, $a_2m^2$ and $a_2A_c^2\\cos^2\\theta=\\tfrac{a_2A_c^2}{2}(1+\\cos2\\theta)$, sit near $0$ and $2f_c$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Bandpass filter at $f_c$', tex:'u(t)=A_ca_1\\Bigl[1+\\frac{2a_2}{a_1}m(t)\\Bigr]\\cos(2\\pi f_ct),\\qquad a=\\frac{2a_2\\max|m(t)|}{a_1}',
        note:'A filter of width $2W$ at $f_c$ keeps this term. It is conventional AM, and the index $a$ is the peak of $\\tfrac{2a_2}{a_1}|m(t)|$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Filter condition', html:'The term $a_2m^2(t)$ reaches $2W$, and the AM band starts at $f_c-W$. They stay apart only if $f_c-W>2W$, that is $f_c>3W$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$a_1=1$, $a_2=0.1$ and $\\max|m(t)|=2$.<div class="nsep"></div>What is the modulation index of the output?',
        ask:{key:'m2-powerlaw-b', choices:['$0.2$','$0.4$','$0.8$'], answer:1,
          why:'$a=2a_2\\max|m(t)|/a_1=2(0.1)(2)/1=0.4$.'}}]}
  ]}
]},

{ id:'m2-switching', module:'M2', nav:'The switching modulator (1/2)', title:'The switching modulator (1/2)',
  objective:'Model a diode switched by a strong carrier as a product with a switching function, and find the Fourier coefficients of that function.',
  keywords:'switching modulator diode switch strong carrier switching function pulse train fourier coefficient integral',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Modulators and demodulators'},
  {t:'title', text:'The Switching Modulator (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSwitch({frame:0}),
      caption:'The input $v_i(t)=m(t)+A_c\\cos(2\\pi f_ct)$ with the switching function $s(t)$ (dashed). $s(t)$ is $1$ while the carrier is positive.'}
  ], right:[
    {t:'eq', label:'Step 1 · The diode as a switch', tex:'v_o(t)=\\bigl[m(t)+A_c\\cos(2\\pi f_ct)\\bigr]\\,s(t)',
      note:'With $A_c\\gg|m(t)|$ the carrier decides when the diode conducts. The <b>switching function</b> $s(t)$ is $1$ while $\\cos(2\\pi f_ct)>0$ and $0$ otherwise.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The Fourier coefficients of $s(t)$', tex:'\\begin{aligned}a_k&=\\frac{2}{T}\\int_{-T/4}^{T/4}\\cos\\Bigl(\\frac{2\\pi kt}{T}\\Bigr)\\mathrm{d}t\\\\&=\\frac{2}{T}\\cdot\\frac{T}{2\\pi k}\\Bigl[\\sin\\frac{2\\pi kt}{T}\\Bigr]_{-T/4}^{T/4}\\\\&=\\frac{2}{\\pi k}\\sin\\frac{\\pi k}{2}\\end{aligned}',
        note:'$s(t)$ is even with period $T=1/f_c$ and is $1$ for $|t|<T/4$. Its cosine series is $s(t)=a_0+\\sum_{k\\ge1}a_k\\cos(2\\pi kf_ct)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$s(t)$ is $1$ for half of each period and $0$ for the other half.<div class="nsep"></div>What is its mean value $a_0$?',
        ask:{key:'m2-switching', choices:['$0$','$\\tfrac12$','$1$'], answer:1,
          why:'$a_0=\\frac1T\\int_{-T/4}^{T/4}1\\,\\mathrm{d}t=\\frac1T\\cdot\\frac T2=\\tfrac12$.'}}]}
  ]}
]},

{ id:'m2-switching-b', module:'M2', nav:'The switching modulator (2/2)', title:'The switching modulator (2/2)',
  objective:'Write the Fourier series of the switching function and keep the terms of the product that lie at the carrier.',
  keywords:'switching modulator square wave fourier series odd harmonics 4 over pi Ac terms at carrier bandpass conventional am index',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Modulators and demodulators'},
  {t:'title', text:'The Switching Modulator (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figSwitch({frame:1}),
      caption:'The output $v_o(t)$. The diode passes the input only while the carrier is positive.'}
  ], right:[
    {t:'eq', label:'Step 3 · The series of $s(t)$', tex:'s(t)=\\frac12+\\frac{2}{\\pi}\\sum_{n=1}^{\\infty}\\frac{(-1)^{n-1}}{2n-1}\\cos\\bigl(2\\pi f_c(2n-1)t\\bigr)',
      note:'$\\sin(\\pi k/2)$ is $0$ for even $k$ and $(-1)^{n-1}$ for odd $k=2n-1$. Only odd harmonics remain, with alternating signs.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Multiply and keep the terms at $f_c$', tex:'\\begin{aligned}v_o(t)&=\\tfrac12m+\\tfrac12A_c\\cos\\theta+\\tfrac2\\pi m\\cos\\theta+\\tfrac{2A_c}{\\pi}\\cos^2\\theta+\\dots\\\\&=\\frac{A_c}{2}\\Bigl[1+\\frac{4}{\\pi A_c}m(t)\\Bigr]\\cos\\theta+\\text{other terms}\\end{aligned}',
        note:'Here $\\theta=2\\pi f_ct$. Only $\\tfrac12A_c\\cos\\theta$ and $\\tfrac2\\pi m\\cos\\theta$ lie at $f_c$. A bandpass filter of width $2W$ at $f_c$ keeps them: conventional AM.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$A_c=4$ and $\\max|m(t)|=1$.<div class="nsep"></div>What is the modulation index of the output?',
        ask:{key:'m2-switching-b', choices:['$0.16$','$0.32$','$0.64$'], answer:1,
          why:'$a=4\\max|m(t)|/(\\pi A_c)=4/(4\\pi)=1/\\pi\\approx0.32$.'}}]}
  ]}
]},

{ id:'m2-balanced', module:'M2', nav:'The balanced modulator', title:'The balanced modulator',
  objective:'Build DSB-SC from two conventional AM modulators whose carrier terms cancel.',
  keywords:'balanced modulator two am modulators m(t) minus m(t) carrier cancels dsb-sc matching carrier leak',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Modulators and demodulators'},
  {t:'title', text:'The Balanced Modulator'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figBalanced,
      caption:'A balanced modulator. Two matched AM modulators share one carrier. One is fed with $m(t)$ and the other with $-m(t)$.'}
  ], right:[
    {t:'eq', label:'Subtract the two outputs', tex:'\\begin{aligned}u(t)&=A_c\\bigl[1+m(t)\\bigr]\\cos(2\\pi f_ct)-A_c\\bigl[1-m(t)\\bigr]\\cos(2\\pi f_ct)\\\\&=2A_cm(t)\\cos(2\\pi f_ct)\\end{aligned}',
      note:'The carrier terms cancel and the sidebands add. The result is DSB-SC, built from two conventional AM modulators.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Matching', html:'The carriers cancel only if the two modulators have the same gain. Any mismatch leaves a carrier line at $f_c$ in the output.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The upper modulator gives $10[1+m(t)]\\cos(2\\pi f_ct)$ and the lower one $9.6[1-m(t)]\\cos(2\\pi f_ct)$.<div class="nsep"></div>What carrier amplitude leaks into the output?',
        ask:{key:'m2-balanced', choices:['$0.2$','$0.4$','$9.8$'], answer:1,
          why:'The carrier terms give $(10-9.6)\\cos(2\\pi f_ct)=0.4\\cos(2\\pi f_ct)$. The message term is $(10+9.6)m(t)\\cos(2\\pi f_ct)$.'}}]}
  ]}
]},

{ id:'m2-ring', module:'M2', nav:'The ring modulator', title:'The ring modulator',
  objective:'Model the ring modulator as a product with a square-wave carrier and find the DSB-SC wave it produces.',
  keywords:'ring modulator four diodes square wave carrier c(t) plus minus one product m(t)c(t) fourier series 4 over pi odd harmonics dsb-sc mixer',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · Modulators and demodulators'},
  {t:'title', text:'The Ring Modulator'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$m(t)$, $c(t)$','product','spectrum']}, svg:figRing,
      caption:'Step through: the message with the square-wave carrier $c(t)$, their product, and the spectrum of the product for $f>0$. Only the copy at $f_c$ passes the filter.'}
  ], right:[
    {t:'note', kind:'def', head:'Ring modulator', html:'Four diodes in a ring pass $m(t)$ while $c(t)>0$ and $-m(t)$ while $c(t)<0$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · A product with a square wave', tex:'\\begin{aligned}v_o(t)&=m(t)\\,c(t),\\qquad c(t)=2s(t)-1\\\\c(t)&=\\frac{4}{\\pi}\\sum_{n=1}^{\\infty}\\frac{(-1)^{n-1}}{2n-1}\\cos\\bigl(2\\pi f_c(2n-1)t\\bigr)\\end{aligned}',
        note:'The square wave $c(t)=\\pm1$ is twice the switching function $s(t)$, less $1$. Its mean is $2\\cdot\\tfrac12-1=0$, and every harmonic of $s(t)$ doubles.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Keep the first harmonic', tex:'u(t)=\\frac{4}{\\pi}\\,m(t)\\cos(2\\pi f_ct)',
        note:'A bandpass filter of width $2W$ at $f_c$ keeps the $n=1$ term, a DSB-SC wave. No carrier appears, since $c(t)$ only multiplies $m(t)$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A ring modulator is driven by a square wave at $f_c$.<div class="nsep"></div>How strong is the copy of $M(f)$ at $3f_c$ next to the copy at $f_c$?',
        ask:{key:'m2-ring', choices:['$\\tfrac12$','$\\tfrac13$','$\\tfrac19$'], answer:1,
          why:'Harmonic $n$ has weight $1/(2n-1)$, so the copy at $3f_c$ is $\\tfrac13$ as strong as the copy at $f_c$.'}}]}
  ]}
]},

{ id:'m2-env-rc', module:'M2', nav:'The RC of an envelope detector', title:'The RC of an envelope detector',
  objective:'Choose the time constant of a diode envelope detector between the carrier period and the message period.',
  keywords:'envelope detector diode capacitor resistor time constant RC ripple 1/fc 1/W cannot follow envelope too large too small',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Modulators and demodulators'},
  {t:'title', text:'The RC of an Envelope Detector'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figEnvRC,
      live:{controls:[{k:'k', label:'$RC$', min:0, max:6, step:1, v:3, show:v=>'$'+ENV_RC[v]+'$ ms'}]},
      caption:'Move $RC$. The carrier is at $f_c=40$ kHz, so $1/f_c=0.025$ ms. The message is a $0.5$ kHz tone, so $1/W=2$ ms. Red marks where the output (green) leaves the envelope (dashed).'}
  ], right:[
    {t:'note', kind:'def', head:'The circuit', html:'A diode feeds a capacitor $C$ in parallel with a resistor $R$. On each positive peak the diode charges $C$ to the input. Between peaks $C$ discharges through $R$ with time constant $RC$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Choosing $RC$', tex:'\\frac{1}{f_c}\\ll RC\\ll\\frac{1}{W}',
        note:'If $RC$ is too small, the output falls back between carrier peaks and ripples at $f_c$. If $RC$ is too large, the output cannot fall as fast as the envelope does.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'An AM wave has $f_c=500$ kHz and $W=4$ kHz.<div class="nsep"></div>Which time constant suits the detector?',
        ask:{key:'m2-env-rc', choices:['$1\\,\\mu\\text{s}$','$20\\,\\mu\\text{s}$','$1\\,\\text{ms}$'], answer:1,
          why:'The limits are $1/f_c=2\\,\\mu$s and $1/W=250\\,\\mu$s. Only $20\\,\\mu$s is well inside both.'}}]}
  ]}
]},

{ id:'m2-ex-rc', module:'M2', nav:'Worked example · a detector RC (1/2)', title:'Worked example: choosing a detector RC (1/2)',
  objective:'Find the two limits on the detector time constant and the window a factor of ten inside them.',
  keywords:'worked example envelope detector RC range 1/fc 1/W factor of ten window',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: Choosing a Detector RC (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['limits','window']}, svg:figExRC,
      caption:'Step through on a logarithmic $RC$ axis: the two limits, then a window a factor of ten inside each.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'An AM receiver detects a wave with $f_c=800$ kHz and audio up to $W=4$ kHz. The capacitor is $C=10$ nF.<div class="nsep"></div>Choose $RC$ and $R$. What resistor gives $RC=20\\,\\mu$s?',
      ask:{key:'m2-ex-rc', choices:['$200\\,\\Omega$','$2\\,\\text{k}\\Omega$','$20\\,\\text{k}\\Omega$'], answer:1,
        why:'$R=RC/C=20\\times10^{-6}/(10\\times10^{-9})=2000\\,\\Omega$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The two limits', tex:'\\begin{aligned}\\frac{1}{f_c}&=\\frac{1}{800\\times10^{3}}\\ \\text{s}=1.25\\,\\mu\\text{s}\\\\\\frac{1}{W}&=\\frac{1}{4\\times10^{3}}\\ \\text{s}=250\\,\\mu\\text{s}\\end{aligned}',
        note:'The output must hold its value across one carrier period, $1/f_c$. It must still follow the message, which changes over about $1/W$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · A factor of ten inside each limit', tex:'\\begin{aligned}RC&\\ge10\\times1.25\\,\\mu\\text{s}=12.5\\,\\mu\\text{s}\\\\RC&\\le250\\,\\mu\\text{s}/10=25\\,\\mu\\text{s}\\end{aligned}',
        note:'Read $\\ll$ as a factor of at least ten. The window is $12.5\\,\\mu\\text{s}\\le RC\\le25\\,\\mu\\text{s}$.'}]}
  ]}
]},

{ id:'m2-ex-rc-b', module:'M2', nav:'Worked example · a detector RC (2/2)', title:'Worked example: choosing a detector RC (2/2)',
  objective:'Choose a time constant inside the window and find the resistor for the given capacitor.',
  keywords:'worked example envelope detector choose RC geometric middle capacitor 10 nF resistor 2 kOhm check ratios',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: Choosing a Detector RC (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExRC({frame:2}),
      caption:'The chosen $RC=20\\,\\mu$s on the logarithmic axis, inside the window and far from both limits.'}
  ], right:[
    {t:'eq', label:'Step 3 · Choose $RC$', tex:'\\sqrt{12.5\\times25}\\ \\mu\\text{s}\\approx17.7\\,\\mu\\text{s},\\qquad RC=20\\,\\mu\\text{s}',
      note:'For a moderate modulation index, any value well inside the window works. A value near its geometric middle sits furthest, in ratio, from both ends.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Find $R$', tex:'\\begin{aligned}R&=\\frac{RC}{C}=\\frac{20\\times10^{-6}}{10\\times10^{-9}}\\ \\Omega\\\\&=2000\\ \\Omega=2\\,\\text{k}\\Omega\\end{aligned}',
        note:'Divide the time constant by the given $C=10$ nF.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$RC=20\\,\\mu$s and $R=2\\,\\text{k}\\Omega$.<div class="nsep"></div>Check: $20\\,\\mu$s is $16$ times $1/f_c$ and $1/12.5$ of $1/W$, so both conditions hold by more than a factor of ten.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Taking $RC$ halfway between the limits, about $126\\,\\mu$s. The limits differ by a factor of $200$, so judge a value by ratios, not by differences.'}]}
  ]}
]},

{ id:'m2-demods', module:'M2', nav:'Demodulating each kind of AM', title:'Demodulating each kind of AM',
  objective:'Match each kind of AM to the receiver that recovers it: envelope detector, or coherent demodulator with a recovered carrier.',
  keywords:'demodulation dsb-sc phase locked loop pll coherent carrier recovery ssb pilot carrier vsb large carrier envelope detector television',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Modulators and demodulators'},
  {t:'title', text:'Demodulating Each Kind of AM'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figPll,
      caption:'A coherent demodulator. A phase-locked loop rebuilds the carrier from $r(t)$, with a phase $\\hat\\phi$ close to that of the received carrier.'}
  ], right:[
    {t:'note', kind:'def', head:'DSB-SC', html:'The receiver needs a carrier in phase with the one sent. A carrier-recovery loop built on a <b>phase-locked loop</b> (PLL), such as a Costas loop, recovers it from $r(t)$, and a product demodulator does the rest.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'SSB and VSB', html:'Speech sent by SSB has little power near $f_c$. The transmitter adds a small <b>pilot</b> carrier, and the receiver locks to it. VSB for television sends a large carrier instead.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A television picture signal is sent as VSB with a large carrier.<div class="nsep"></div>Which receiver recovers it most simply?',
        ask:{key:'m2-demods', choices:['an envelope detector','a PLL and a product demodulator','a Hilbert transformer'], answer:0,
          why:'With a large carrier the envelope follows the message closely, as in conventional AM. A diode and an $RC$ circuit are enough.'}}]}
  ]}
]},

REAL_MOD,

{ id:'m2-lab-mod', module:'M2', nav:'Laboratory {lab} · Envelope detector', title:'Laboratory {lab} · Envelope detector',
  objective:'Set the time constant of an envelope detector against the carrier and the message, and see ripple and lost envelope.',
  keywords:'laboratory envelope detector RC time constant ripple cannot follow index message frequency carrier period interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Modulators and demodulators'},
  {t:'title', text:'Laboratory {lab} · Envelope Detector'},
  {t:'lede', text:'Set $RC$, the index and the message frequency. Watch the detector output against the envelope and read the largest error.'},
  {t:'lab', id:'N'}
]},

{ id:'m2-code-mod', module:'M2', nav:'Code · Modulators and demodulators', title:'Modulators and demodulators in code',
  objective:'Simulate the power-law, switching and ring modulators and an envelope detector, and print the numbers of this section.',
  keywords:'code matlab python program power law modulator switching modulator ring modulator envelope detector RC simulation',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 3 · Modulators and demodulators in code'},
  {t:'title', text:'Modulators and demodulators in code'},
  {t:'raw', html:()=>CODEBANK.page('m2-code-mod')}
]},

/* ---------------------------------------------------------------- 2.7 ---- */
{ id:'m2-fdm', module:'M2', nav:'Frequency-division multiplexing', title:'Frequency-division multiplexing',
  objective:'Stack several AM signals in frequency, find the carrier spacing and the total bandwidth, and separate them at the receiver.',
  keywords:'frequency division multiplexing fdm carrier spacing 2W W guard band total bandwidth K channels bandpass filter bank telephone group',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Multiplexing'},
  {t:'title', text:'Frequency-Division Multiplexing'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['message','DSB','SSB']}, svg:figFdm,
      caption:'Step through: one message spectrum with $W=4$ kHz, three DSB channels, and three SSB channels. The violet strip is a guard band of $g=2$ kHz.'}
  ], right:[
    {t:'eq', label:'Carrier spacing', tex:'\\Delta f=\\begin{cases}2W+g, & \\text{DSB}\\\\ W+g, & \\text{SSB}\\end{cases}\\qquad B=K\\,\\Delta f',
      note:'Each of $K$ messages of bandwidth $W$ gets its own carrier. Adjacent carriers are $\\Delta f$ apart. The <b>guard band</b> $g$ is an empty gap that lets real filters separate the channels.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'The receiver', html:'A bank of bandpass filters separates the channels, one filter for each carrier. Each output is then demodulated and lowpass filtered as a single AM signal.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Eight messages of bandwidth $W=3$ kHz are sent by DSB with a guard band of $1$ kHz after each channel.<div class="nsep"></div>What bandwidth do they occupy?',
        ask:{key:'m2-fdm', choices:['$32$ kHz','$56$ kHz','$64$ kHz'], answer:1,
          why:'$\\Delta f=2W+g=2(3)+1=7$ kHz, so $B=8(7)=56$ kHz. SSB would need only $8(3+1)=32$ kHz.'}}]}
  ]}
]},

{ id:'m2-qcm', module:'M2', nav:'Quadrature-carrier multiplexing', title:'Quadrature-carrier multiplexing',
  objective:'Send two messages in one band on a cosine and a sine carrier of the same frequency.',
  keywords:'quadrature carrier multiplexing qcm cosine sine carrier 90 degrees two dsb-sc waves same band bandwidth 2W like ssb',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Multiplexing'},
  {t:'title', text:'Quadrature-Carrier Multiplexing'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figQcmTx,
      caption:'The QCM transmitter. Two messages modulate the cosine and the sine of the same carrier and share one band.'}
  ], right:[
    {t:'eq', label:'Two DSB-SC waves on one carrier', tex:'u(t)=A_cm_1(t)\\cos(2\\pi f_ct)+A_cm_2(t)\\sin(2\\pi f_ct)',
      note:'The two carriers are $90^\\circ$ apart, which is called <b>quadrature</b>. Each message is sent by DSB-SC.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Bandwidth', html:'Both waves occupy $f_c\\pm W$. Two messages share $2W$, so each takes $W$, as with SSB.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Two audio messages of bandwidth $W=5$ kHz are sent by QCM.<div class="nsep"></div>What bandwidth does the pair occupy?',
        ask:{key:'m2-qcm', choices:['$5$ kHz','$10$ kHz','$20$ kHz'], answer:1,
          why:'$B_T=2W=10$ kHz for both together. Two DSB-SC waves on separate carriers would need $20$ kHz.'}}]}
  ]}
]},

{ id:'m2-qcm-demod', module:'M2', nav:'Demodulating QCM', title:'Demodulating QCM',
  objective:'Recover each QCM message with a coherent demodulator, and find the crosstalk that a phase error causes.',
  keywords:'qcm demodulation in phase quadrature carrier lowpass phase error crosstalk cos phi sin phi tan phi decibel',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Multiplexing'},
  {t:'title', text:'Demodulating QCM'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figQcmRx,
      live:{controls:[{k:'phi', label:'$\\phi$', min:0, max:45, step:5, v:20, show:v=>'$'+v+'^\\circ$'}]},
      caption:'The output $y_1(t)$ (green) for $A_c=2$ and a local carrier with phase error $\\phi$. The dashed curve is $m_1(t)$, and the red curve is the crosstalk from $m_2(t)$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Multiply by the local carrier', tex:'\\begin{aligned}u(t)\\cos(\\theta+\\phi)&=A_cm_1\\cos\\theta\\cos(\\theta+\\phi)+A_cm_2\\sin\\theta\\cos(\\theta+\\phi)\\\\&=\\tfrac{A_c}{2}m_1\\bigl[\\cos\\phi+\\cos(2\\theta+\\phi)\\bigr]\\\\&\\quad+\\tfrac{A_c}{2}m_2\\bigl[\\sin(2\\theta+\\phi)-\\sin\\phi\\bigr]\\end{aligned}',
      note:'Here $\\theta=2\\pi f_ct$. Use $\\cos x\\cos y=\\tfrac12[\\cos(x-y)+\\cos(x+y)]$ and $\\sin x\\cos y=\\tfrac12[\\sin(x+y)+\\sin(x-y)]$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Remove the terms at $2f_c$', tex:'y_1(t)=\\frac{A_c}{2}\\bigl[m_1(t)\\cos\\phi-m_2(t)\\sin\\phi\\bigr]',
        note:'With $\\phi=0$ the output is $\\tfrac{A_c}{2}m_1(t)$, and a sine carrier gives $\\tfrac{A_c}{2}m_2(t)$ the same way. A phase error shrinks the wanted message by $\\cos\\phi$ and lets part of $m_2(t)$ leak in. This leak is <b>crosstalk</b>.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The local carrier has $\\phi=10^\\circ$, and the two messages have equal power.<div class="nsep"></div>How far below the wanted message is the crosstalk?',
        ask:{key:'m2-qcm-demod', choices:['$-6$ dB','$-15$ dB','$-35$ dB'], answer:1,
          why:'The power ratio is $\\tan^2\\phi$, and $20\\log_{10}(\\tan10^\\circ)=20\\log_{10}0.176=-15.1$ dB.'}}]}
  ]}
]},

{ id:'m2-ex-qcm', module:'M2', nav:'Worked example · QCM crosstalk (1/2)', title:'Worked example: crosstalk in QCM (1/2)',
  objective:'Write the output of a QCM receiver with a phase error for two given tones.',
  keywords:'worked example qcm phase error 15 degrees output two tones substitute',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: Crosstalk in QCM (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExQcm({frame:0}),
      caption:'The lines of $y_1(t)$ with no phase error: only the $1$ kHz tone of $m_1(t)$, at amplitude $3$.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A QCM wave has $A_c=2$, $m_1(t)=3\\cos(2\\pi\\,1000\\,t)$ and $m_2(t)=2\\cos(2\\pi\\,3000\\,t)$. The receiver for $m_1$ multiplies by $\\cos(2\\pi f_ct+\\phi)$ with $\\phi=15^\\circ$ and lowpass filters.<div class="nsep"></div>Find $y_1(t)$ and the crosstalk ratio. What is the amplitude of the $3$ kHz term?',
      ask:{key:'m2-ex-qcm', choices:['$0.26$','$0.52$','$1.93$'], answer:1,
        why:'$\\tfrac{A_c}{2}\\cdot2\\sin15^\\circ=2(0.259)=0.52$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The phase-error output', tex:'y_1(t)=\\frac{A_c}{2}\\bigl[m_1(t)\\cos\\phi-m_2(t)\\sin\\phi\\bigr]',
        note:'This is the receiver output with a phase error $\\phi$. The wanted term keeps the shape of $m_1(t)$, and the crosstalk term the shape of $m_2(t)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Substitute the given values', tex:'\\begin{aligned}y_1(t)&=\\tfrac22\\bigl[3\\cos15^\\circ\\cos(2\\pi\\,1000\\,t)-2\\sin15^\\circ\\cos(2\\pi\\,3000\\,t)\\bigr]\\\\&=3\\cos15^\\circ\\cos(2\\pi\\,1000\\,t)-2\\sin15^\\circ\\cos(2\\pi\\,3000\\,t)\\end{aligned}',
        note:'Put in $A_c=2$, the two tones and $\\phi=15^\\circ$. The factor $A_c/2$ is $1$.'}]}
  ]}
]},

{ id:'m2-ex-qcm-b', module:'M2', nav:'Worked example · QCM crosstalk (2/2)', title:'Worked example: crosstalk in QCM (2/2)',
  objective:'Evaluate the two amplitudes of the QCM output and the crosstalk ratio in decibels.',
  keywords:'worked example qcm crosstalk amplitude ratio decibel cos 15 sin 15 tan phi check',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: Crosstalk in QCM (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExQcm({frame:1}),
      caption:'The lines of $y_1(t)$ at $\\phi=15^\\circ$. The wanted line drops to $2.90$, and the red line is crosstalk from $m_2(t)$.'}
  ], right:[
    {t:'eq', label:'Step 3 · Evaluate the amplitudes', tex:'\\begin{aligned}3\\cos15^\\circ&=3(0.966)=2.90\\\\2\\sin15^\\circ&=2(0.259)=0.52\\end{aligned}',
      note:'So $y_1(t)=2.90\\cos(2\\pi\\,1000\\,t)-0.52\\cos(2\\pi\\,3000\\,t)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The crosstalk ratio', tex:'\\begin{aligned}\\frac{0.52}{2.90}&=0.179\\\\20\\log_{10}0.179&=-15.0\\ \\text{dB}\\end{aligned}',
        note:'Compare amplitudes, so use $20\\log_{10}$, not $10\\log_{10}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$y_1(t)=2.90\\cos(2\\pi\\,1000\\,t)-0.52\\cos(2\\pi\\,3000\\,t)$. The crosstalk is $15.0$ dB below the wanted tone.<div class="nsep"></div>Check: $(2/3)\\tan15^\\circ=0.667(0.268)=0.179$, the same ratio.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Using $\\tan\\phi$ alone as the crosstalk ratio. That holds only for equal amplitudes. Here the ratio is $(2/3)\\tan\\phi$.'}]}
  ]}
]},

REAL_MUX,

{ id:'m2-lab-mux', module:'M2', nav:'Laboratory {lab} · QCM', title:'Laboratory {lab} · QCM',
  objective:'Demodulate both QCM messages with a phase error and read the crosstalk in each output.',
  keywords:'laboratory qcm quadrature carrier multiplexing phase error crosstalk amplitude ratio decibel two outputs interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Multiplexing'},
  {t:'title', text:'Laboratory {lab} · QCM'},
  {t:'lede', text:'Set the phase error and the amplitude of $m_2(t)$. Watch both outputs against the messages they should return.'},
  {t:'lab', id:'Q'}
]},

{ id:'m2-code-mux', module:'M2', nav:'Code · Multiplexing', title:'Multiplexing in code',
  objective:'Stack and separate FDM channels, send two messages by QCM, and measure the crosstalk a phase error causes.',
  keywords:'code matlab python program fdm channels bandpass filter qcm demodulation crosstalk phase error',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 3 · Multiplexing in code'},
  {t:'title', text:'Multiplexing in code'},
  {t:'raw', html:()=>CODEBANK.page('m2-code-mux')}
]},

/* ---------------------------------------------------------------- 2.8 ---- */
{ id:'m2-superhet', module:'M2', nav:'The superheterodyne receiver', title:'The superheterodyne receiver',
  objective:'Follow an AM station through the blocks of a superheterodyne receiver, and find the local-oscillator frequency.',
  keywords:'superheterodyne receiver rf amplifier mixer local oscillator intermediate frequency 455 kHz if amplifier envelope detector audio automatic volume control am broadcast',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · AM radio broadcasting'},
  {t:'title', text:'The Superheterodyne Receiver'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figSuperhet,
      caption:'The superheterodyne receiver. The mixer moves the tuned station from $f_c$ to the fixed frequency $f_{IF}$. Automatic volume control (AVC) sets the IF gain from the detector output.'}
  ], right:[
    {t:'eq', label:'Step 1 · The mixer forms a product', tex:'\\begin{aligned}\\cos(2\\pi f_ct)\\cos(2\\pi f_{LO}t)&=\\tfrac12\\cos\\bigl(2\\pi(f_{LO}-f_c)t\\bigr)\\\\&\\quad+\\tfrac12\\cos\\bigl(2\\pi(f_{LO}+f_c)t\\bigr)\\end{aligned}',
      note:'The mixer multiplies the station by the local oscillator. The product identity gives the difference and the sum frequencies.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Move every station to one frequency', tex:'f_{LO}-f_c=f_{IF}\\quad\\Longrightarrow\\quad f_{LO}=f_c+f_{IF},\\qquad f_{IF}=455\\ \\text{kHz}',
        note:'Tuning moves $f_{LO}$ with $f_c$, so the difference stays at $f_{IF}$. The sum $2f_c+f_{IF}$ is far above it and is filtered out.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'The fixed IF stage', html:'The <b>intermediate frequency</b> (IF) amplifier is a fixed filter about $10$ kHz wide, the bandwidth of one AM station. A conventional AM envelope detector follows it.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'An AM receiver with $f_{IF}=455$ kHz is tuned to a station at $1000$ kHz.<div class="nsep"></div>What is the local-oscillator frequency?',
        ask:{key:'m2-superhet', choices:['$545$ kHz','$1455$ kHz','$1910$ kHz'], answer:1,
          why:'$f_{LO}=f_c+f_{IF}=1000+455=1455$ kHz.'}}]}
  ]}
]},

{ id:'m2-image', module:'M2', nav:'The image frequency', title:'The image frequency',
  objective:'Find the image frequency of a superheterodyne receiver and the RF bandwidth that rejects it.',
  keywords:'image frequency fc plus 2 fIF mixer difference both stations land at IF rf filter bandwidth B_RF less than 2 fIF adjacent channel IF filter',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · AM radio broadcasting'},
  {t:'title', text:'The Image Frequency'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['IF','RF','image']}, svg:figImage,
      caption:'Step through for a station at $1000$ kHz. The frames show the IF filter, the RF filter with the station, then the oscillator and the image. Widths are not to scale.'}
  ], right:[
    {t:'eq', label:'Two stations, one IF', tex:'\\begin{aligned}f_c&=f_{LO}-f_{IF}\\\\f_c\'&=f_{LO}+f_{IF}=f_c+2f_{IF}\\end{aligned}',
      note:'The mixer output depends on $|f-f_{LO}|$. A station at $f_c\'$ also lands at $f_{IF}$, and the IF filter cannot tell it from the wanted one. $f_c\'$ is the <b>image frequency</b>.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Reject the image before the mixer', tex:'B_c<B_{RF}<2f_{IF}',
        note:'The RF filter, centred on $f_c$, must pass the station of width $B_c$ and stop $f_c+2f_{IF}$. The IF filter then removes the adjacent channels.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Two filters', html:'The RF filter can be wide, since it only has to stop the image. The narrow, sharp filter works at the fixed IF.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The receiver is tuned to $700$ kHz with $f_{IF}=455$ kHz.<div class="nsep"></div>At what frequency is the image?',
        ask:{key:'m2-image', choices:['$245$ kHz','$1155$ kHz','$1610$ kHz'], answer:2,
          why:'$f_c\'=f_c+2f_{IF}=700+910=1610$ kHz. A station there would reach the IF together with the wanted one.'}}]}
  ]}
]},

{ id:'m2-ex-superhet', module:'M2', nav:'Worked example · a receiver plan (1/2)', title:'Worked example: planning a receiver (1/2)',
  objective:'Find the local oscillator, the image and the RF bandwidth limit for a tuned station.',
  keywords:'worked example superheterodyne 1200 kHz local oscillator 1655 image 2110 rf bandwidth 910 kHz',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: Planning a Receiver (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExSuperhet({frame:0}),
      caption:'The local oscillator $f_c+455$ kHz (violet) and the image $f_c+910$ kHz (red) across the band. The dots mark the station at $1200$ kHz.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'An AM receiver with $f_{IF}=455$ kHz covers $540$ to $1600$ kHz and is tuned to $1200$ kHz.<div class="nsep"></div>Find $f_{LO}$, the image and the RF bandwidth the design rule allows. Where is the image?',
      ask:{key:'m2-ex-superhet', choices:['$745$ kHz','$1655$ kHz','$2110$ kHz'], answer:2,
        why:'$f_c\'=f_c+2f_{IF}=1200+910=2110$ kHz.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The local oscillator', tex:'f_{LO}=f_c+f_{IF}=1200+455=1655\\ \\text{kHz}',
        note:'The oscillator sits $f_{IF}$ above the station, so the difference frequency is $f_{IF}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The image', tex:'\\begin{aligned}f_c\'&=f_{LO}+f_{IF}=1655+455\\\\&=2110\\ \\text{kHz}\\end{aligned}',
        note:'The image lies $f_{IF}$ above the oscillator. Both stations land at the IF: $1655-1200=455$ and $2110-1655=455$ kHz.'}]},
    {t:'reveal', at:3, items:[
      {t:'eq', label:'Step 3 · The RF bandwidth', tex:'B_{RF}<2f_{IF}=2(455)=910\\ \\text{kHz}',
        note:'The RF filter is centred on $f_c$ and must stop the image, $2f_{IF}$ away.'}]}
  ]}
]},

{ id:'m2-ex-superhet-b', module:'M2', nav:'Worked example · a receiver plan (2/2)', title:'Worked example: planning a receiver (2/2)',
  objective:'Find the tuning range of the local oscillator over the band for both choices, above and below the station.',
  keywords:'worked example superheterodyne local oscillator tuning range ratio 2.07 13.5 oscillator above below station',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 3 · Worked example'},
  {t:'title', text:'Worked Example: Planning a Receiver (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExSuperhet({frame:1}),
      caption:'The two choices of oscillator across the band: $f_c+455$ kHz (solid) and $f_c-455$ kHz (dashed). The dashed line starts very low, at $85$ kHz.'}
  ], right:[
    {t:'eq', label:'Step 4 · Oscillator above the station', tex:'\\begin{aligned}f_{LO,\\min}&=540+455=995\\ \\text{kHz}\\\\f_{LO,\\max}&=1600+455=2055\\ \\text{kHz}\\\\\\frac{2055}{995}&=2.07\\end{aligned}',
      note:'The oscillator must cover the whole band of stations, $540$ to $1600$ kHz.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 5 · Oscillator below the station', tex:'\\begin{aligned}f_{LO,\\min}&=540-455=85\\ \\text{kHz}\\\\f_{LO,\\max}&=1600-455=1145\\ \\text{kHz}\\\\\\frac{1145}{85}&=13.5\\end{aligned}',
        note:'$f_{LO}=f_c-f_{IF}$ reaches the same IF over a far wider range.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$f_{LO}=1655$ kHz, the image is at $2110$ kHz and $B_{RF}<910$ kHz. The oscillator spans $995$ to $2055$ kHz.<div class="nsep"></div>Check: $|1200-1655|=455$ and $|2110-1655|=455$ kHz, both at the IF.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Placing the oscillator below the station, $f_{LO}=f_c-455$ kHz. It must then run from $85$ to $1145$ kHz, a ratio of $13.5$ that one tuning capacitor cannot cover.'}]}
  ]}
]},

REAL_RADIO,

{ id:'m2-lab-radio', module:'M2', nav:'Laboratory {lab} · Superheterodyne', title:'Laboratory {lab} · Superheterodyne',
  objective:'Tune a superheterodyne receiver, place an image station, and read how much the RF filter rejects it.',
  keywords:'laboratory superheterodyne tuning local oscillator image station rf filter bandwidth image rejection decibel if output interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · AM radio broadcasting'},
  {t:'title', text:'Laboratory {lab} · Superheterodyne'},
  {t:'lede', text:'Tune the receiver and set the RF bandwidth. A second station always sits at the image. Watch what reaches the IF.'},
  {t:'lab', id:'R'}
]},

{ id:'m2-code-radio', module:'M2', nav:'Code · AM radio', title:'AM radio in code',
  objective:'Plan the oscillator and image of an AM receiver, show the image reaching the IF, and run a complete receiver chain.',
  keywords:'code matlab python program superheterodyne local oscillator image frequency mixer rf filter receiver chain envelope detector',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 3 · AM radio in code'},
  {t:'title', text:'AM radio in code'},
  {t:'raw', html:()=>CODEBANK.page('m2-code-radio')}
]},

/* ---------------------------------------------------------------- 2.9 ---- */
{ id:'m2-chain', module:'M2', nav:'The AM family', title:'The AM family',
  objective:'Compare DSB-SC, conventional AM, SSB and VSB by bandwidth, power and the receiver each needs.',
  keywords:'summary am family dsb-sc conventional am ssb vsb bandwidth power efficiency envelope detector coherent receiver comparison',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 3 · Summary'},
  {t:'title', text:'The AM Family'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['DSB-SC','AM','SSB','VSB']}, svg:figAmFamily,
      caption:'Step through one message with $W=5$ kHz on $f_c=20$ kHz, sent four ways. The amber bracket is the bandwidth.'}
  ], right:[
    {t:'note', kind:'def', head:'Four ways to send one message', html:'<ol class="steps"><li>DSB-SC: $B_T=2W$, all power in the sidebands, a coherent receiver.</li><li>Conventional AM: $B_T=2W$, most power in the carrier, an envelope detector.</li><li>SSB: $B_T=W$, a coherent receiver with a pilot.</li><li>VSB: $B_T=W+f_a$, a gentle filter, a large carrier for television.</li></ol>'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'The trade', html:'Bandwidth, power and receiver cost cannot all be small at once. Broadcasting pays in power to keep receivers simple. Point-to-point links pay in receiver cost to save power and bandwidth.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A receiver has only a diode and an $RC$ circuit.<div class="nsep"></div>Which of the four can it demodulate without distortion?',
        ask:{key:'m2-chain', choices:['DSB-SC','conventional AM with $a\\le1$','SSB'], answer:1,
          why:'The envelope $A_c[1+a\\,m_n(t)]$ follows the message only when $1+a\\,m_n(t)\\ge0$, that is $a\\le1$.'}}]}
  ]}
]},

{ id:'m2-quick', module:'M2', nav:'Quick check', title:'Quick check',
  objective:'Check the module ideas with six short predictions.',
  keywords:'quick check predict dsb bandwidth am efficiency modulation index ssb frequency error vsb filter image frequency',
  budget:'a set of six prediction cards. The questions carry no figure',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Quick check'},
  {t:'title', text:'Quick check'},
  {t:'grid', cols:3, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'DSB-SC bandwidth', html:'A message with $W=8$ kHz sent by DSB-SC occupies',
      ask:{key:'m2-qc0', choices:['$8$ kHz','$16$ kHz','$32$ kHz'], answer:1,
        why:'$B_T=2W=16$ kHz: one sideband each side of $f_c$.'}}],
    [{t:'note', kind:'def', head:'Efficiency', html:'One tone at $a=0.8$ puts this share of the power in the sidebands',
      ask:{key:'m2-qc1', choices:['$0.24$','$0.32$','$0.64$'], answer:0,
        why:'$\\eta=a^2/(2+a^2)=0.64/2.64=0.24$.'}}],
    [{t:'note', kind:'def', head:'Index from the envelope', html:'A tone-modulated envelope swings from $2$ V to $18$ V. The index is',
      ask:{key:'m2-qc2', choices:['$0.8$','$0.9$','$1.25$'], answer:0,
        why:'$a=(18-2)/(18+2)=0.8$.'}}],
    [{t:'note', kind:'def', head:'SSB frequency error', html:'A $2$ kHz tone sent by USB is received with a carrier $100$ Hz too low. It comes out at',
      ask:{key:'m2-qc3', choices:['$1.9$ kHz','$2$ kHz','$2.1$ kHz'], answer:2,
        why:'The line at $f_c+2000$ mixed with $f_c-100$ leaves $2100$ Hz.'}}],
    [{t:'note', kind:'def', head:'VSB filter', html:'For the VSB condition, the filter gain at $f_c$ is',
      ask:{key:'m2-qc4', choices:['$0$','half the passband gain','the passband gain'], answer:1,
        why:'$H(f_c)+H(-f_c)$ must equal the passband gain, so each term is half of it.'}}],
    [{t:'note', kind:'def', head:'Image frequency', html:'With $f_{IF}=455$ kHz, a receiver tuned to $1500$ kHz has its image at',
      ask:{key:'m2-qc5', choices:['$1045$ kHz','$1955$ kHz','$2410$ kHz'], answer:2,
        why:'$f_c\'=f_c+2f_{IF}=1500+910=2410$ kHz.'}}]
  ]}
]},

{ id:'m2-synth', module:'M2', nav:'Summary', title:'Module 3 summary',
  objective:'Collect the results this module contributes to the rest of the course.',
  keywords:'summary amplitude modulation dsb-sc conventional am ssb vsb modulators demodulators multiplexing superheterodyne recall',
  dark:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 3 · Summary'},
  {t:'title', text:'Module 3 summary'},
  /* Twelve results as prompts, in the order of the module: the student answers
     each one aloud, then opens the card. */
  {t:'raw', html:()=>RECALL.deck('m2', [
    {q:'What does multiplying by $\\cos(2\\pi f_ct)$ do to a spectrum?', glyph:G2.shift,
     a:'It moves it to $\\pm f_c$ with half the height: $m(t)\\cos(2\\pi f_ct)\\leftrightarrow\\tfrac12M(f-f_c)+\\tfrac12M(f+f_c)$.'},
    {q:'What are the bandwidth and power of DSB-SC?', glyph:G2.dsb,
     a:'$B_T=2W$ and $P_u=A_c^2P_m/2$, for a message of power $P_m$.'},
    {q:'What does a phase error do to DSB-SC demodulation?', glyph:G2.phase,
     a:'The output is $\\tfrac{A_c}{2}m(t)\\cos\\phi$. At $\\phi=90^\\circ$ it vanishes.'},
    {q:'When can an envelope detector recover conventional AM?', glyph:G2.am,
     a:'When $a\\le1$, so that $1+a\\,m_n(t)\\ge0$. Then the envelope is $A_c[1+a\\,m_n(t)]$.'},
    {q:'What share of the AM power carries the message?', glyph:G2.eff,
     a:'$\\eta=a^2P_{m_n}/(1+a^2P_{m_n})$. For one tone at most $\\tfrac13$, at $a=1$.'},
    {q:'How is the index read from the envelope?', glyph:G2.index,
     a:'$a=(A_{\\max}-A_{\\min})/(A_{\\max}+A_{\\min})$, for a message with $\\min m_n=-1$.'},
    {q:'How is an SSB wave written in time?', glyph:G2.ssb,
     a:'$u(t)=A_cm(t)\\cos(2\\pi f_ct)\\mp A_c\\hat m(t)\\sin(2\\pi f_ct)$: minus for the USB. $B_T=W$.'},
    {q:'What condition must a VSB filter meet?', glyph:G2.vsb,
     a:'$H(f-f_c)+H(f+f_c)$ is constant for $|f|\\le W$. The bandwidth is $W+f_a$.'},
    {q:'How do real modulators form the product?', glyph:G2.mods,
     a:'A square law, a switch or a ring of diodes makes the product with the carrier. A bandpass filter at $f_c$ keeps it.'},
    {q:'How is the RC of an envelope detector chosen?', glyph:G2.rc,
     a:'$1/f_c\\ll RC\\ll1/W$: slow next to the carrier, fast next to the message.'},
    {q:'What does a phase error do in QCM?', glyph:G2.mux,
     a:'$y_1=\\tfrac{A_c}{2}[m_1\\cos\\phi-m_2\\sin\\phi]$: the other message leaks in as crosstalk.'},
    {q:'Where are the oscillator and the image of a superheterodyne?', glyph:G2.superhet,
     a:'$f_{LO}=f_c+f_{IF}$ and $f_c\'=f_c+2f_{IF}$. The RF filter needs $B_{RF}<2f_{IF}$.'}
  ], {cols:2})},
  {t:'reveal', at:1, items:[
    {t:'note', kind:'ok', head:'Method', html:'<span style="color:var(--graphite)">Write the wave, transform it term by term, and read the bandwidth off the spectrum. Find the power from the time average. Check what the receiver needs: a carrier in phase, or only the envelope. Module 4 changes the phase or frequency of the carrier instead.</span>'}]}
]},

/* Four optional projects for students who want to try the module on their own
   computer. They carry no grade and no code. The briefs state no numerical
   answer, so they need no line in verify/. */
{ id:'m2-projects', module:'M2', nav:'Projects to try', title:'Projects to try',
  objective:'Offer four optional projects that use the module on real and computed signals.',
  keywords:'projects matlab python am radio in software envelope detector ssb detuning speech vsb filter design superheterodyne image',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Projects'},
  {t:'title', text:'Projects to try'},
  {t:'raw', html:()=>PROJECTS.deck('m2', [
    {title:'An AM radio in software', glyph:G2.radio,
     aim:'Send a recording by conventional AM and receive it with a simulated diode detector.',
     learn:['The AM wave $A_c[1+a\\,m_n(t)]\\cos(2\\pi f_ct)$.',
            'The envelope detector and the choice of $RC$.',
            'Overmodulation, heard and seen.'],
     steps:['Record a few seconds of speech and normalise it so that $\\max|m_n(t)|=1$.',
            'Upsample it and modulate a carrier well above the audio band, for three values of $a$ up to $1.5$.',
            'Pass each wave through a diode and an $RC$ circuit simulated sample by sample.',
            'Remove the constant, play the output, and plot it against $m_n(t)$.'],
     look:'For $a\\le1$ the voice is clean apart from a little ripple. Above $1$ the loud parts break up. A badly chosen $RC$ either buzzes or loses the high notes.'},
    {title:'Hear a detuned SSB voice', glyph:G2.voice,
     aim:'Send speech by SSB and demodulate it with a carrier that is slightly off.',
     learn:['The phase-shift SSB modulator with a Hilbert transform.',
            'Coherent demodulation of SSB.',
            'Why a frequency error shifts every component by the same amount.'],
     steps:['Build $\\hat m(t)$ of a speech recording with the FFT and form the USB.',
            'Demodulate it with the exact carrier, then with carriers $50$, $100$ and $200$ Hz too low and too high.',
            'Listen to each output and plot its spectrum against the original.',
            'Repeat with a phase error of $90^\\circ$ and no frequency error.'],
     look:'The voice moves up or down and sounds unnatural, because its harmonics stop being multiples of one pitch. The phase error changes the waveform but hardly the sound.'},
    {title:'Design a VSB filter', glyph:G2.vsb,
     aim:'Shape a vestigial-sideband filter, test the condition, and see the distortion when it fails.',
     learn:['The condition $H(f-f_c)+H(f+f_c)=\\text{constant}$.',
            'Odd symmetry about $f_c$ over the vestige.',
            'The cost in bandwidth of a wider vestige.'],
     steps:['Write a filter whose roll-off is two straight pieces over $f_c\\pm f_a$: from $0$ up to $g$ at $f_c$, then from $g$ up to $1$.',
            'Plot $H(f-f_c)+H(f+f_c)$ for $g=0.5$ and for two other values.',
            'Filter a DSB-SC wave of a square-wave message, limited to $W$ and with its fundamental below $f_a$, and demodulate it coherently.',
            'Repeat with a smooth sine-shaped roll-off.'],
     look:'With $g=0.5$ the square wave comes back undistorted, only scaled. Other values tilt the low frequencies, and the flat tops sag or bulge.'},
    {title:'Two stations and an image', glyph:G2.superhet,
     aim:'Build a superheterodyne receiver in software and watch an image station get through.',
     learn:['The mixer and the choice $f_{LO}=f_c+f_{IF}$.',
            'The image frequency $f_c+2f_{IF}$.',
            'The separate jobs of the RF and IF filters.'],
     steps:['Make two AM stations with different tones: one at $f_c$ and one at $f_c+2f_{IF}$.',
            'Mix the sum with $f_{LO}$ and keep the band at $f_{IF}$ with an IF filter.',
            'Detect the envelope and look at its spectrum.',
            'Put an RF filter before the mixer and narrow it step by step.'],
     look:'Without the RF filter both tones come out of the detector. As the RF filter narrows below $2f_{IF}$, the image tone fades and only the wanted one stays.'}
  ])}
]},

/* ---- END OF SECTIONS ---- */
];

window.SCENES_M2 = SC;
})();
