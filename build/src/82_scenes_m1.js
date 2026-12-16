/* ==========================================================================
   Module 1 — Signals and linear systems.

   The tools the rest of the course is written in. The module follows the
   textbook order: a short review of signals and linear time-invariant
   systems, the Fourier series, the Fourier transform and its properties,
   filters and the ways of measuring bandwidth, power and energy, the Hilbert
   transform, and the description of a bandpass signal by two lowpass ones.

   Every teaching scene is a slide: one figure on the left, two to four cards
   on the right, a prediction card on each slide, and each teaching section
   closing on a gallery, a laboratory and a code page.

   Colour, as everywhere in this course: cyan is the input signal, amber a
   system or filter, violet an intermediate quantity (a shifted copy, a
   product before it is integrated), green the output, red an error. Noise
   takes no colour.

   Notation: the unit step is u_{-1}(t), because u(t) is the modulated wave
   of Module 2. sinc(x) = sin(pi x)/(pi x) wherever it appears.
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
const TAU = 2*Math.PI;
/* A sketch figure without its answer group, for the parts of a split worked
   example that come before the answer is drawn. Nested groups are counted so
   the cut ends at the group's own closing tag. */
const keyless = fn => () => {
  const s = fn(), i = s.indexOf('<g class="sk-key">');
  if(i < 0) return s;
  const re = /<g[\s>]|<\/g>/g; re.lastIndex = i;
  let d = 0, m, k = s.length;
  while((m = re.exec(s))){ d += m[0] === '</g>' ? -1 : 1; if(d === 0){ k = re.lastIndex; break; } }
  return s.slice(0, i) + s.slice(k);
};

/* A seeded generator, so every irregular figure is the same on every build. */
function rng(seed){ let a=seed>>>0; return function(){
  a=(a+0x6D2B79F5)>>>0; let t=Math.imul(a^(a>>>15),1|a);
  t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }

/* ---- the signals of the module ------------------------------------------
   Pi(t) is 1 on |t| < 1/2 and 1/2 at the two edges; Lambda(t) is the
   triangle of width 2; sinc(x) = sin(pi x)/(pi x) with sinc(0) = 1. */
const rect = t => Math.abs(t) < 0.5 ? 1 : Math.abs(t) === 0.5 ? 0.5 : 0;
const tri  = t => Math.abs(t) < 1 ? 1 - Math.abs(t) : 0;
const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI*x)/(Math.PI*x);
const sgn  = t => t > 0 ? 1 : t < 0 ? -1 : 0;
const step = t => t >= 0 ? 1 : 0;

/* A piecewise-constant signal drawn as a path with vertical edges:
   pts are [t, value] corners, joined in order. */
const pw = (a, pts, o) => a.poly(pts, o);

/* ======================================================================
   1.0 · the navy opening
   ====================================================================== */
const NAVY = {axis:'rgba(239,231,216,.34)', tick:'#9EACB9', name:'#E6E2D9'};
const T_CY = '#4FBECE', T_GR = '#82C27B', T_VI = '#AC99DC', T_AM = '#E0B560';
/* a 1 ms pulse, its spectrum with an ideal lowpass filter of 1.5 kHz, and
   the output: the pulse with its corners rounded */
function figOpenPulse(){
  const a = P.Axes({w:520,h:130,xr:[-2,2],yr:[-0.2,1.3],grid:false,
    xlabel:'t\\;(\\text{ms})', ylabel:'x(t)', chrome:NAVY, pad:{l:46,r:30,t:22,b:34}, xstep:1, ytarget:2});
  a.curve(t=>Math.abs(t)<0.5?1:0, {color:T_CY, width:2.4, n:1601, anim:{delay:0}});
  return a.svg();
}
function figOpenSpec(){
  const a = P.Axes({w:520,h:130,xr:[-4,4],yr:[-0.3,1.45],grid:false,
    xlabel:'f\\;(\\text{kHz})', ylabel:'X(f)', chrome:NAVY, pad:{l:46,r:30,t:22,b:34}, xstep:1, ytarget:2});
  a.poly([[-4,0],[-1.5,0],[-1.5,1.25],[1.5,1.25],[1.5,0],[4,0]], {color:T_AM, width:1.6, dash:'6 4'});
  a.curve(f=>sinc(f), {color:T_VI, width:2.2, n:800, anim:{delay:0.3}});
  return a.svg();
}
/* y(t) = x(t) * 2W sinc(2Wt) with W = 1.5 kHz, by the sine integral, done
   numerically on a fine grid once */
const OPEN_Y = (() => { const out = [], W = 1.5, N = 600;
  for(let i=0;i<=200;i++){ const t = -2 + 4*i/200; let s = 0;
    for(let k=0;k<N;k++){ const u = -0.5 + (k+0.5)/N; s += 2*W*sinc(2*W*(t-u))/N; }
    out.push([t, s]); }
  return out; })();
function figOpenOut(){
  const a = P.Axes({w:520,h:130,xr:[-2,2],yr:[-0.2,1.3],grid:false,
    xlabel:'t\\;(\\text{ms})', ylabel:'y(t)', chrome:NAVY, pad:{l:46,r:30,t:22,b:34}, xstep:1, ytarget:2});
  const yAt = t => { const u = (t+2)/4*200, k = Math.max(0, Math.min(199, Math.floor(u)));
    return OPEN_Y[k][1] + (u-k)*(OPEN_Y[k+1][1]-OPEN_Y[k][1]); };
  a.curve(yAt, {color:T_GR, width:2.4, n:400, anim:{delay:1.0}});
  return a.svg();
}

/* ======================================================================
   1.1 · signals and systems
   ====================================================================== */

/* The five signals, one a frame. */
function figSignals(v){
  const f = frameOf(v, 0);
  const a = P.Axes(SZ({xr:[-3,3],yr:[-1.4,1.4],xlabel:'t',ylabel:'\\text{amplitude}',xstep:1,ystep:0.5}));
  if(f===0){
    pw(a, [[-3,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[3,0]], {color:C.in, width:2.4});
    a.note(0.62, 1.12, '\\Pi(t)', {tex:true, color:C.in});
  }
  if(f===1){
    pw(a, [[-3,0],[-1,0],[0,1],[1,0],[3,0]], {color:C.in, width:2.4});
    a.note(0.35, 1.12, '\\Lambda(t)', {tex:true, color:C.in});
  }
  if(f===2){
    a.curve(sinc, {color:C.in, width:2.4, n:900});
    a.note(0.35, 1.12, '\\operatorname{sinc}(t)', {tex:true, color:C.in});
  }
  if(f===3){
    pw(a, [[-3,-1],[0,-1]], {color:C.in, width:2.4});
    pw(a, [[0,1],[3,1]], {color:C.in, width:2.4});
    a.point(0, 0, {color:C.in});
    a.note(0.35, 1.18, '\\operatorname{sgn}(t)', {tex:true, color:C.in});
  }
  if(f===4){
    pw(a, [[-3,0],[0,0],[0,1],[3,1]], {color:C.in, width:2.4});
    a.note(0.35, 1.18, 'u_{-1}(t)', {tex:true, color:C.in});
  }
  return a.svg();
}

/* The impulse, in frames: pulses of area 1 growing narrower, the arrow
   they tend to, and the product x(t) delta(t - 1). */
const xSift = t => 1 + 0.8*Math.sin(Math.PI*t/2);
function figImpulse(v){
  const f = frameOf(v, 0);
  const a = P.Axes(SZ({xr:[-2,3],yr:[0,4.6],xlabel:'t',ylabel:'\\text{amplitude}',xstep:1,ystep:1}));
  if(f===0){
    [[1,0.35],[0.5,0.6],[0.25,1]].forEach(([e,op])=>{
      a.raw(`<g opacity="${op}">`);
      pw(a, [[-2,0],[-e/2,0],[-e/2,1/e],[e/2,1/e],[e/2,0],[3,0]], {color:C.mid, width:2});
      a.raw('</g>');
    });
    a.note(0.2, 4.2, '\\varepsilon=\\tfrac14', {tex:true, color:C.mid, fs:13});
    a.note(0.32, 2.2, '\\varepsilon=\\tfrac12', {tex:true, color:C.mid, fs:13});
    a.note(0.56, 1.2, '\\varepsilon=1', {tex:true, color:C.mid, fs:13});
  }
  if(f===1){
    a.impulse(0, 1, {color:C.in, labelText:'1'});
    a.note(0.3, 2.0, '\\delta(t)', {tex:true, color:C.in});
  }
  if(f===2){
    a.curve(xSift, {color:C.in, width:1.4, dash:'6 4', n:500});
    a.note(-1.8, 1.5, 'x(t)', {tex:true, color:C.in});
    a.impulse(1, xSift(1), {color:C.out, labelText:'1.8'});
    a.note(1.32, 2.8, 'x(1)\\,\\delta(t-1)', {tex:true, color:C.out});
  }
  return a.svg();
}

/* An LTI system: the block diagram and its impulse response 3e^{-3t}u_{-1}(t). */
function figLti(){
  const d = P.blocks({w:560,h:150,items:[
    {t:'text',x:18,y:42,label:'\\delta(t)',tex:true,anchor:'start',fs:15,color:C.in},
    {t:'arrow',x1:64,y1:46,x2:190,y2:46,color:C.in},
    {t:'box',x:190,y:20,w:150,h:52,label:'\\text{LTI}',tex:true,color:C.h},
    {t:'arrow',x1:340,y1:46,x2:470,y2:46,label:'h(t)',tex:true,color:C.out},
    {t:'text',x:18,y:112,label:'x(t)',tex:true,anchor:'start',fs:15,color:C.in},
    {t:'arrow',x1:64,y1:116,x2:190,y2:116,color:C.in},
    {t:'box',x:190,y:90,w:150,h:52,label:'h(t)',tex:true,color:C.h},
    {t:'arrow',x1:340,y1:116,x2:470,y2:116,label:'x(t)*h(t)',tex:true,color:C.out}
  ]});
  const a = P.Axes({w:560,h:240,xr:[-0.5,2],yr:[0,3.4],xlabel:'t\\;(\\text{s})',ylabel:'h(t)',
    pad:{l:58,r:26,t:24,b:44},xstep:0.5,ystep:1});
  a.area(t=>t>=0?3*Math.exp(-3*t):0, 0, 2, {color:C.dec.h});
  pw(a, [[-0.5,0],[0,0]], {color:C.h, width:2.4});
  a.curve(t=>t>=0?3*Math.exp(-3*t):NaN, {color:C.h, width:2.4, n:500});
  a.note(0.32, 2.2, 'h(t)=3e^{-3t}u_{-1}(t)', {tex:true, color:C.h, fs:14});
  a.note(0.03, 0.35, '\\text{area }1', {tex:true, color:C.h, fs:13});
  return stack(560, [[d,150],[a.svg(),240]]);
}

/* The worked convolution: x(t) = 2 Pi(t/2), h(t) = Pi(t - 1/2), and the
   trapezoid they make, drawn as the answer key of a sketch. */
const yConv = t => t < -1 ? 0 : t < 0 ? 2*(t+1) : t < 1 ? 2 : t < 2 ? 2*(2-t) : 0;
function figExConv(){
  const a = P.Axes(SZ({xr:[-2,3],yr:[-0.2,2.6],xlabel:'t',ylabel:'\\text{amplitude}',xstep:1,ystep:1}));
  a.raw(`<rect class="sk-area" x="${a.x0}" y="${a.y1}" width="${a.x1-a.x0}" height="${a.y0-a.y1}" fill="none"/>`);
  pw(a, [[-2,0],[-1,0],[-1,2],[1,2],[1,0],[3,0]], {color:C.in, width:1.5, dash:'6 5'});
  a.note(-0.85, 2.25, 'x(t)', {tex:true, color:C.in, fs:14});
  pw(a, [[-2,0],[0,0],[0,1],[1,1],[1,0],[3,0]], {color:C.h, width:1.5, dash:'3 4'});
  a.note(0.25, 1.18, 'h(t)', {tex:true, color:C.h, fs:14});
  a.raw('<g class="sk-key">');
  pw(a, [[-2,0],[-1,0],[0,2],[1,2],[2,0],[3,0]], {color:C.out, width:2.6});
  a.note(1.62, 1.35, 'y(t)', {tex:true, color:C.out, fs:14});
  a.raw('</g>');
  return a.svg();
}

/* ======================================================================
   Galleries
   ====================================================================== */
function realGallery(cfg){
  return { id:cfg.id, module:'M1', nav:cfg.nav, title:cfg.title,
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

/* 1.1. A camera flash as a pulse; a hall's echoes as an impulse response;
   a capacitor charging after a switch; a moving average of heart rate. */
const HR = (() => { const r = rng(11), out = [];
  for(let i=0;i<=120;i++){ const t = i/2; out.push([t, 72 + 8*Math.sin(TAU*t/45) + 5*(r()-0.5)*2 + (t>30?6:0)]); }
  return out; })();
const HR_AVG = HR.map(([t]) => { const T = 10; let s = 0, n = 0;
  HR.forEach(([u,v]) => { if(u <= t && u > t - T){ s += v; n++; } });
  return [t, s/n]; });
const REAL_BASICS = realGallery({ id:'m1-real-basics', nav:'Signals and systems around us',
  title:'Signals and systems around us', eyebrow:'Module 2 · Signals and systems',
  objective:'Recognise pulses, impulse responses, steps and convolution in everyday signals.',
  keywords:'examples camera flash pulse rectangular hall echo impulse response capacitor charging step rc moving average heart rate convolution',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[-1,3],yr:[0,1.3],xlabel:'t\\;(\\text{ms})',ylabel:'p(t)',xstep:1,ystep:0.5}));
      pw(a,[[-1,0],[0,0],[0,1],[1,1],[1,0],[3,0]],{color:C.in,width:2.2});
      return a.svg(); }, 'A camera flash gives light for about $1$ ms. Its brightness is close to a pulse, $p(t)=\\Pi(t-0.5)$, with $t$ in ms.'],
    [()=>{ const a=P.Axes(EXO({xr:[-10,110],yr:[0,1.3],xlabel:'t\\;(\\text{ms})',ylabel:'h(t)',xticksOverride:[0,40,80],yticksOverride:[]}));
      [[0,1],[40,0.6],[80,0.36]].forEach(([t,w])=>a.impulse(t,w,{color:C.h,labelText:String(w)}));
      return a.svg(); }, 'A clap in a hall comes back as weaker, later copies. The hall acts as $h(t)=\\delta(t)+0.6\\,\\delta(t-40)+0.36\\,\\delta(t-80)$, with $t$ in ms.'],
    [()=>{ const a=P.Axes(EXO({xr:[-2,10],yr:[0,6],xlabel:'t\\;(\\text{ms})',ylabel:'v(t)',xstep:2,ystep:2}));
      pw(a,[[-2,0],[0,0]],{color:C.out,width:2.2});
      a.curve(t=>t>=0?5*(1-Math.exp(-t/2)):NaN,{color:C.out,width:2.2,n:400});
      a.hline(5,{color:C.muted});
      return a.svg(); }, 'A switch connects a $5$ V supply to an $RC$ circuit with $RC=2$ ms. The capacitor voltage is $v(t)=5\\,(1-e^{-t/2})\\,u_{-1}(t)$, with $t$ in ms.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,60],yr:[55,95],xlabel:'t\\;(\\text{s})',ylabel:'\\text{beats/min}',xstep:15,ystep:10}));
      a.poly(HR,{color:C.in,width:1.2});
      a.poly(HR_AVG.filter(([t])=>t>=10),{color:C.out,width:2.4});
      return a.svg(); }, 'A fitness band shows heart rate averaged over the last $10$ s. That is $y(t)=x(t)*h(t)$ with $h(t)=\\tfrac{1}{10}\\Pi\\big((t-5)/10\\big)$, $t$ in s.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Pulses and steps', html:'A flash, a switch and a key press are pulses and steps. $\\Pi(t)$ and $u_{-1}(t)$, shifted and scaled, describe them.'},
    {t:'note', kind:'def', head:'Impulse response', html:'The hall answers a clap, nearly an impulse, with its echoes. That answer is its $h(t)$, and it fixes the output for any sound.'},
    {t:'note', kind:'warn', head:'Convolution', html:'The moving average is a convolution with a pulse of area $1$. A wider pulse gives a smoother output that reacts later.'}
  ]});

/* ======================================================================
   1.2 · Fourier series
   ====================================================================== */

/* The illustration train: period T0 = 4 ms, pulses of height 1 and width
   1 ms centred on t = m T0, so x_n = (1/4) sinc(n/4). */
const fsX  = n => 0.25*sinc(n/4);
const fsTrain = t => { const u = ((t % 4) + 6) % 4 - 2; return Math.abs(u) < 0.5 ? 1 : 0; };
const fsSum = (N, t) => { let s = fsX(0); for(let n=1;n<=N;n++) s += 2*fsX(n)*Math.cos(TAU*n*t/4); return s; };

/* Partial sums with N = 1, 3 and 9 harmonics over the train, t in ms. */
function figFs(v){
  const f = frameOf(v, 2), N = [1,3,9][f];
  const a = P.Axes(SZ({xr:[-6,6],yr:[-0.3,1.35],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{amplitude}',xstep:2,ystep:0.5}));
  a.curve(fsTrain, {color:C.in, width:1.5, dash:'6 4', n:2400});
  a.curve(t=>fsSum(N, t), {color:C.mid, width:2.4, n:1200});
  a.note(2.1, 1.18, `N=${N}`, {tex:true, color:C.mid, fs:15});
  return a.svg();
}

/* The worked example's line spectrum, drawn as the key of a sketch, over
   its envelope (1/4) sinc(f tau), f in kHz. */
function figExFs(){
  const a = P.Axes(SZ({xr:[-3.2,3.2],yr:[-0.1,0.32],xlabel:'f\\;(\\text{kHz})',ylabel:'x_n',xstep:1,ystep:0.1}));
  a.raw(`<rect class="sk-area" x="${a.x0}" y="${a.y1}" width="${a.x1-a.x0}" height="${a.y0-a.y1}" fill="none"/>`);
  a.curve(f=>0.25*sinc(f), {color:C.muted, width:1.3, dash:'6 5', n:900});
  a.note(1.45, 0.17, '\\tfrac14\\operatorname{sinc}(f\\tau)', {tex:true, color:C.muted, fs:13});
  a.raw('<g class="sk-key">');
  const pts = []; for(let n=-12;n<=12;n++) pts.push([n/4, fsX(n)]);
  a.stem(pts, {color:C.in});
  a.raw('</g>');
  return a.svg();
}

/* The train through an ideal lowpass filter of cutoff 600 Hz: the input
   lines with the filter, then the lines that come out. f in kHz. */
function figFsLti(v){
  const f = frameOf(v, 1);
  const a = P.Axes(SZ({xr:[-2.2,2.2],yr:[-0.08,0.36],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{line weight}',xstep:0.5,ystep:0.1}));
  a.poly([[-2.2,0],[-0.6,0],[-0.6,0.28],[0.6,0.28],[0.6,0],[2.2,0]], {color:C.h, width:1.8, dash:'7 4'});
  a.note(0.66, 0.31, 'H(f)', {tex:true, color:C.h, fs:14});
  const pts = []; for(let n=-8;n<=8;n++) pts.push([n/4, fsX(n)]);
  if(f===0) a.stem(pts, {color:C.in});
  else { a.stem(pts.filter(([x])=>Math.abs(x)>0.6), {color:C.in, r:2.4, width:1});
    a.stem(pts.filter(([x])=>Math.abs(x)<0.6), {color:C.out}); }
  return a.svg();
}

/* 1.2. An LED dimmer, a full-wave rectifier, a note with its harmonics, a
   clock square wave. */
const REAL_FS = realGallery({ id:'m1-real-fs', nav:'Periodic signals around us',
  title:'Periodic signals around us', eyebrow:'Module 2 · Fourier series',
  objective:'Recognise harmonics and Fourier-series coefficients in everyday periodic signals.',
  keywords:'examples pwm led dimmer duty cycle full wave rectifier mains 100 Hz harmonics musical note 440 Hz clock square wave odd harmonics',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[0,3],yr:[0,1.3],xlabel:'t\\;(\\text{ms})',ylabel:'x(t)',xstep:0.5,ystep:0.5}));
      const pts=[[0,0]]; for(let k=0;k<3;k++) pts.push([k,0],[k,1],[k+0.25,1],[k+0.25,0]); pts.push([3,0]);
      a.poly(pts,{color:C.in,width:2});
      return a.svg(); }, 'An LED dimmer is on for $0.25$ ms in every $1$ ms: $x(t)=\\sum_m\\Pi\\big((t-m-0.125)/0.25\\big)$, $t$ in ms. Its average $x_0=0.25$ sets the brightness.'],
    [()=>{ const a=P.Axes(EXO({xr:[-550,550],yr:[-0.3,0.75],xlabel:'f\\;(\\text{Hz})',ylabel:'x_n',xticksOverride:[-400,-200,0,200,400],ystep:0.25}));
      const pts=[]; for(let n=-5;n<=5;n++) pts.push([100*n, 2/(Math.PI*(1-4*n*n))]);
      a.stem(pts,{color:C.in});
      return a.svg(); }, 'A full-wave rectifier turns the mains into $|\\sin(2\\pi\\,50\\,t)|$, of period $10$ ms. Its coefficients $x_n=2/\\big(\\pi(1-4n^2)\\big)$ sit at multiples of $100$ Hz.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,0.005],yr:[-1.9,1.9],xlabel:'t\\;(\\text{s})',ylabel:'x(t)',xticksOverride:[0,0.001,0.002,0.003,0.004,0.005],ystep:1}));
      a.curve(t=>Math.cos(TAU*440*t)+0.5*Math.cos(TAU*880*t)+0.25*Math.cos(TAU*1320*t),{color:C.in,width:1.8,n:900});
      return a.svg(); }, 'A plucked string at $440$ Hz also sounds $880$ and $1320$ Hz: $x(t)=\\cos(2\\pi\\,440\\,t)+0.5\\cos(2\\pi\\,880\\,t)+0.25\\cos(2\\pi\\,1320\\,t)$.'],
    [()=>{ const a=P.Axes(EXO({xr:[-7.6,7.6],yr:[-0.2,0.6],xlabel:'f\\;(\\text{MHz})',ylabel:'x_n',xstep:2,ystep:0.25}));
      const pts=[]; for(let n=-7;n<=7;n++) pts.push([n, 0.5*sinc(n/2)]);
      a.stem(pts,{color:C.in});
      return a.svg(); }, 'A $1$ MHz clock is a square wave of duty $\\tfrac12$, with $x_n=\\tfrac12\\operatorname{sinc}(n/2)$. Every even $n\\ne0$ is zero, so it radiates at odd multiples of $1$ MHz.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Harmonics', html:'Each signal repeats with period $T_0$, so it holds only the frequencies $nf_0$, with $f_0=1/T_0$.'},
    {t:'note', kind:'def', head:'Pulse trains', html:'A train of duty $d$ and height $1$ has $x_n=d\\,\\operatorname{sinc}(nd)$, where $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'},
    {t:'note', kind:'warn', head:'Average value', html:'$x_0$ is the average over one period. The rectified mains has $x_0=2/\\pi$ of its peak, the dc a power supply starts from.'}
  ]});

/* ======================================================================
   1.3 · the Fourier transform
   ====================================================================== */

/* From series to transform: the lines T0 x_n of a train of 1 ms pulses for
   T0 = 2, 4 and 8 ms, and then the transform tau sinc(f tau) they fill.
   f in kHz, the line heights in ms. */
function figFt(v){
  const f = frameOf(v, 3), T0 = [2,4,8][f];
  const a = P.Axes(SZ({xr:[-3.2,3.2],yr:[-0.3,1.2],xlabel:'f\\;(\\text{kHz})',ylabel:'T_0x_n,\\;X(f)\\;(\\text{ms})',xstep:1,ystep:0.5}));
  a.curve(sinc, {color:C.muted, width:1.2, dash:'6 5', n:900});
  if(f < 3){
    const pts = []; for(let n=-Math.floor(3.2*T0); n<=Math.floor(3.2*T0); n++) pts.push([n/T0, sinc(n/T0)]);
    a.stem(pts, {color:C.in, r:f===2?2.6:3.4, width:f===2?1.4:1.8});
    a.note(1.55, 0.95, `T_0=${T0}\\ \\text{ms}`, {tex:true, color:C.in, fs:14});
  } else {
    a.curve(sinc, {color:C.in, width:2.4, n:900});
    a.note(1.55, 0.95, 'T_0\\to\\infty', {tex:true, color:C.in, fs:14});
  }
  return a.svg();
}

/* The pulse 2 Pi(t/T) with T = 1 ms: its transform 2T sinc(fT), drawn as
   the key of a sketch. f in kHz, X(f) in ms. */
function figExRect(){
  const a = P.Axes(SZ({xr:[-4.3,4.3],yr:[-0.6,2.4],xlabel:'f\\;(\\text{kHz})',ylabel:'X(f)\\;(\\text{ms})',xstep:1,ystep:0.5}));
  a.raw(`<rect class="sk-area" x="${a.x0}" y="${a.y1}" width="${a.x1-a.x0}" height="${a.y0-a.y1}" fill="none"/>`);
  a.raw('<g class="sk-key">');
  a.curve(f=>2*sinc(f), {color:C.in, width:2.4, n:900});
  a.note(0.25, 2.2, '2T', {tex:true, color:C.in, fs:14});
  a.raw('</g>');
  return a.svg();
}

/* Magnitude over phase for X(f) = 1/(a + j 2 pi f) with a = 2 per second. */
function figExExp(){
  const A = 2;
  const m = P.Axes({w:560,h:200,xr:[-3,3],yr:[0,0.6],xlabel:'f\\;(\\text{Hz})',ylabel:'|X(f)|',pad:{l:58,r:26,t:24,b:40},xstep:1,ystep:0.25});
  m.curve(f=>1/Math.hypot(A, TAU*f), {color:C.in, width:2.4, n:600});
  m.hline(0.5/Math.SQRT2, {color:C.muted});
  m.note(0.38, 0.52, '1/a', {tex:true, color:C.in, fs:13});
  const p = P.Axes({w:560,h:200,xr:[-3,3],yr:[-100,100],xlabel:'f\\;(\\text{Hz})',ylabel:'\\angle X(f)\\;(^\\circ)',pad:{l:58,r:26,t:24,b:40},xstep:1,yticksOverride:[-90,0,90]});
  p.curve(f=>-Math.atan(TAU*f/A)*180/Math.PI, {color:C.in, width:2.4, n:600});
  p.hline(90, {color:C.muted}); p.hline(-90, {color:C.muted});
  return stack(560, [[m.svg(),200],[p.svg(),200]]);
}

/* Magnitude over phase for the sign function, X(f) = 1/(j pi f). */
function figExSgn(){
  const m = P.Axes({w:560,h:200,xr:[-3,3],yr:[0,1.6],xlabel:'f\\;(\\text{Hz})',ylabel:'|X(f)|',pad:{l:58,r:26,t:24,b:40},xstep:1,ystep:0.5});
  m.curve(f=>Math.abs(f)<0.1?NaN:1/(Math.PI*Math.abs(f)), {color:C.in, width:2.4, n:1200});
  m.note(0.55, 1.2, '\\frac{1}{\\pi|f|}', {tex:true, color:C.in, fs:13});
  const p = P.Axes({w:560,h:200,xr:[-3,3],yr:[-110,110],xlabel:'f\\;(\\text{Hz})',ylabel:'\\angle X(f)\\;(^\\circ)',pad:{l:58,r:26,t:24,b:40},xstep:1,yticksOverride:[-90,0,90]});
  p.poly([[-3,90],[0,90]], {color:C.in, width:2.4});
  p.poly([[0,-90],[3,-90]], {color:C.in, width:2.4});
  return stack(560, [[m.svg(),200],[p.svg(),200]]);
}

/* Shifts, in frames: |X(f)| of Pi(t) (t in ms, f in kHz), the same
   magnitude after a delay, and the copy moved to 4 kHz by e^{j 2 pi 4 t}. */
function figShiftFt(v){
  const f = frameOf(v, 2);
  const a = P.Axes(SZ({xr:[-7,7],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'|X(f)|\\;(\\text{ms})',xstep:2,ystep:0.5}));
  if(f===0){ a.curve(x=>Math.abs(sinc(x)), {color:C.in, width:2.4, n:1200});
    a.note(0.5, 1.08, '|X(f)|', {tex:true, color:C.in, fs:14}); }
  if(f===1){ a.curve(x=>Math.abs(sinc(x)), {color:C.in, width:2.4, n:1200});
    a.note(0.5, 1.08, '|X(f)\\,e^{-j2\\pi ft_0}|=|X(f)|', {tex:true, color:C.in, fs:14}); }
  if(f===2){ a.curve(x=>Math.abs(sinc(x)), {color:C.in, width:1.3, dash:'6 4', n:1200});
    a.curve(x=>Math.abs(sinc(x-4)), {color:C.mid, width:2.4, n:1200});
    a.note(4.5, 1.08, '|X(f-4)|', {tex:true, color:C.mid, fs:14}); }
  return a.svg();
}

/* The inverse transform of a flat band: g(t) = A sinc(2Wt) with A = 1 and
   W = 1 kHz, the key of a sketch. t in ms. */
function figExDual(){
  const a = P.Axes(SZ({xr:[-3.2,3.2],yr:[-0.35,1.25],xlabel:'t\\;(\\text{ms})',ylabel:'g(t)',xstep:0.5,ystep:0.5}));
  a.raw(`<rect class="sk-area" x="${a.x0}" y="${a.y1}" width="${a.x1-a.x0}" height="${a.y0-a.y1}" fill="none"/>`);
  a.raw('<g class="sk-key">');
  a.curve(t=>sinc(2*t), {color:C.in, width:2.4, n:900});
  a.raw('</g>');
  return a.svg();
}

/* A 1 ms pulse times cos(2 pi 5 t), t in ms: the given |X(f)| faint and the
   two half copies as the key of a sketch. f in kHz. */
function figExMod(){
  const a = P.Axes(SZ({xr:[-9,9],yr:[0,1.2],xlabel:'f\\;(\\text{kHz})',ylabel:'|G(f)|\\;(\\text{ms})',xstep:3,ystep:0.5}));
  a.raw(`<rect class="sk-area" x="${a.x0}" y="${a.y1}" width="${a.x1-a.x0}" height="${a.y0-a.y1}" fill="none"/>`);
  a.curve(x=>Math.abs(sinc(x)), {color:C.muted, width:1.3, dash:'6 5', n:1500});
  a.note(0.45, 1.06, '|X(f)|', {tex:true, color:C.muted, fs:13});
  a.raw('<g class="sk-key">');
  a.curve(x=>0.5*Math.abs(sinc(x-5)+sinc(x+5)), {color:C.in, width:2.4, n:1500});
  a.raw('</g>');
  return a.svg();
}

/* Convolution and multiplication, in frames: Pi(t) over sinc(f), then
   Lambda(t) = Pi * Pi over sinc^2(f). */
function figFtConv(v){
  P.hOverride = null;  /* a stacked figure sets its own panel heights; a redraw's height cap would squash the first panel */
  const f = frameOf(v, 1);
  const tA = P.Axes({w:560,h:190,xr:[-2,2],yr:[-0.1,1.3],xlabel:'t',ylabel:'x(t)',pad:{l:58,r:26,t:24,b:40},xstep:1,ystep:0.5});
  if(f===0) pw(tA, [[-2,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[2,0]], {color:C.in, width:2.4});
  else { pw(tA, [[-2,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[2,0]], {color:C.in, width:1.3, dash:'6 4'});
    pw(tA, [[-2,0],[-1,0],[0,1],[1,0],[2,0]], {color:C.out, width:2.4}); }
  tA.note(1.05, 1.08, f ? '\\Pi*\\Pi=\\Lambda' : '\\Pi(t)', {tex:true, color:f?C.out:C.in, fs:14});
  const fA = P.Axes({w:560,h:190,xr:[-4,4],yr:[-0.3,1.2],xlabel:'f',ylabel:'X(f)',pad:{l:58,r:26,t:24,b:40},xstep:1,ystep:0.5});
  if(f===0) fA.curve(sinc, {color:C.in, width:2.4, n:900});
  else { fA.curve(sinc, {color:C.in, width:1.3, dash:'6 4', n:900});
    fA.curve(x=>sinc(x)**2, {color:C.out, width:2.4, n:900}); }
  fA.note(1.3, 0.95, f ? '\\operatorname{sinc}^2(f)' : '\\operatorname{sinc}(f)', {tex:true, color:f?C.out:C.in, fs:14});
  return stack(560, [[tA.svg(),190],[fA.svg(),190]]);
}

/* An impulse train of period 2 and its transform, a train of period 1/2
   with weights 1/2. */
function figFtPeriodic(v){
  const f = frameOf(v, 1);
  if(f===0){
    const a = P.Axes(SZ({xr:[-5,5],yr:[0,1.35],xlabel:'t',ylabel:'x(t)',xstep:1,ystep:0.5}));
    for(let n=-2;n<=2;n++) a.impulse(2*n, 1, {color:C.in, labelText:'1'});
    a.span(0, 2, 1.22, 'T_0=2', {tex:true, color:C.muted});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-2.6,2.6],yr:[0,1.35],xlabel:'f',ylabel:'X(f)',xstep:0.5,ystep:0.5}));
  for(let n=-5;n<=5;n++) a.impulse(n/2, 0.5, {color:C.in, labelText:'1/2'});
  a.span(0, 0.5, 0.75, '1/T_0', {tex:true, color:C.muted});
  return a.svg();
}

/* 1.3. A camera flash, a lightning stroke, a radar pulse and a Gaussian
   pulse, each by its transform. */
const REAL_FT = realGallery({ id:'m1-real-ft', nav:'Spectra around us',
  title:'Spectra around us', eyebrow:'Module 2 · Fourier transform',
  objective:'Read the spectrum of a single event: a flash, a lightning stroke, a radar pulse and a smooth pulse.',
  keywords:'examples spectrum camera flash sinc lightning static exponential radar pulse modulated gaussian pulse transform pair',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[-3.3,3.3],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'|X(f)|\\;(\\text{ms})',xstep:1,ystep:0.5}));
      a.curve(x=>Math.abs(sinc(x)),{color:C.in,width:2,n:900});
      return a.svg(); }, 'A $1$ ms camera flash, $\\Pi(t/T)$ with $T=1$ ms, has $|X(f)|=T|\\operatorname{sinc}(fT)|$. Its first zero is at $1/T=1$ kHz.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,20],yr:[0,55],xlabel:'f\\;(\\text{kHz})',ylabel:'|X(f)|\\;(\\mu\\text{s})',xstep:5,ystep:25}));
      a.curve(x=>50/Math.hypot(1, TAU*x*0.05),{color:C.in,width:2,n:600});
      return a.svg(); }, 'A lightning current falls as $e^{-t/\\tau}u_{-1}(t)$, $\\tau=50\\ \\mu$s. $|X(f)|=\\tau/\\sqrt{1+(2\\pi f\\tau)^2}$ stays large far into the radio band: static.'],
    [()=>{ const a=P.Axes(EXO({xr:[-3.3,3.3],yr:[0,0.6],xlabel:'f-f_c\\;(\\text{MHz})',ylabel:'|G(f)|\\;(\\mu\\text{s})',xstep:1,ystep:0.25}));
      a.curve(x=>0.5*Math.abs(sinc(x)),{color:C.in,width:2,n:900});
      return a.svg(); }, 'A radar sends $\\Pi(t/T)\\cos(2\\pi f_ct)$ with $T=1\\ \\mu$s. Near $f_c$, $|G(f)|=\\tfrac T2|\\operatorname{sinc}\\big((f-f_c)T\\big)|$, about $2$ MHz wide.'],
    [()=>{ const a=P.Axes(EXO({xr:[-2.5,2.5],yr:[0,1.25],xlabel:'t,\\;f',ylabel:'x,\\;X',xstep:1,ystep:0.5}));
      a.curve(x=>Math.exp(-Math.PI*x*x),{color:C.in,width:2.2,n:600});
      return a.svg(); }, 'A smooth pulse $x(t)=e^{-\\pi t^2}$ has the transform $X(f)=e^{-\\pi f^2}$, the same shape. Laser and ultrasound pulses are close to it.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Short in time, wide in frequency', html:'The flash of $1$ ms spreads to about $1$ kHz. A pulse $1000$ times shorter, as in radar, spreads $1000$ times wider.'},
    {t:'note', kind:'def', head:'Sinc spectra', html:'A rectangular pulse has a sinc-shaped spectrum, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. Its sidelobes fall slowly, like $1/f$, because of the jumps at its edges.'},
    {t:'note', kind:'warn', head:'Moved by a carrier', html:'Multiplying by $\\cos(2\\pi f_ct)$ moves the same shape to $\\pm f_c$ with half the height.'}
  ]});

/* ======================================================================
   1.4 · filters and bandwidth
   ====================================================================== */

/* Ideal lowpass, highpass and bandpass magnitudes, then a Butterworth and a
   Chebyshev lowpass of order 5 with the same 3 dB edge. f in kHz. */
const cheb = (n, x) => Math.abs(x) <= 1 ? Math.cos(n*Math.acos(x)) : Math.cosh(n*Math.acosh(Math.abs(x)));
function figFilters(v){
  const f = frameOf(v, 3);
  const a = P.Axes(SZ({xr:[-6,6],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'|H(f)|',xstep:2,ystep:0.5}));
  const band = (lo, hi) => { a.rect(lo, 0, hi, 1, {fill:C.dec.h}); a.rect(-hi, 0, -lo, 1, {fill:C.dec.h}); };
  if(f===0){ band(0, 2); pw(a, [[-6,0],[-2,0],[-2,1],[2,1],[2,0],[6,0]], {color:C.h, width:2.4});
    a.note(-0.9, 1.12, '\\text{passband}', {tex:true, color:C.h, fs:13}); a.note(3.2, 0.12, '\\text{stopband}', {tex:true, color:C.muted, fs:13}); }
  if(f===1){ pw(a, [[-6,1],[-2,1],[-2,0],[2,0],[2,1],[6,1]], {color:C.h, width:2.4});
    a.note(3.0, 1.12, '\\text{passband}', {tex:true, color:C.h, fs:13}); a.note(-1.3, 0.12, '\\text{stopband}', {tex:true, color:C.muted, fs:13}); }
  if(f===2){ band(2, 4); pw(a, [[-6,0],[-4,0],[-4,1],[-2,1],[-2,0],[2,0],[2,1],[4,1],[4,0],[6,0]], {color:C.h, width:2.4});
    a.span(2, 4, 1.15, 'W_2-W_1', {tex:true, color:C.h}); }
  if(f===3){
    a.curve(x=>1/Math.sqrt(1 + Math.pow(Math.abs(x)/2, 10)), {color:C.h, width:2.4, n:800});
    const eps = 0.5;
    a.curve(x=>1/Math.sqrt(1 + eps*eps*cheb(5, Math.abs(x)/1.9326)**2), {color:C.mid, width:2.2, n:1600});
    a.note(2.5, 0.75, '\\text{Butterworth}', {tex:true, color:C.h, fs:13});
    a.note(-5.8, 1.15, '\\text{Chebyshev}', {tex:true, color:C.mid, fs:13});
  }
  return a.svg();
}

/* Bandwidth measures, in frames: absolute (a flat band), null-to-null of a
   baseband sinc, null-to-null of the same sinc moved to 6 kHz. f in kHz. */
function figBw(v){
  const f = frameOf(v, 2);
  const a = P.Axes(SZ({xr:[-9,9],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'|X(f)|',xstep:3,ystep:0.5}));
  if(f===0){ a.rect(-2, 0, 2, 1, {fill:C.dec.in}); pw(a, [[-9,0],[-2,0],[-2,1],[2,1],[2,0],[9,0]], {color:C.in, width:2.4});
    a.span(0, 2, 1.15, 'W', {tex:true, color:C.muted}); }
  if(f===1){ a.curve(x=>Math.abs(sinc(x/2)), {color:C.in, width:2.4, n:1200});
    a.span(0, 2, 1.15, '1/T', {tex:true, color:C.muted}); }
  if(f===2){ a.curve(x=>0.5*Math.abs(sinc((x-6)/2) + sinc((x+6)/2)), {color:C.in, width:2.4, n:1500});
    a.span(4, 8, 0.65, '2/T', {tex:true, color:C.muted}); }
  return a.svg();
}

/* The 3 dB example: |H(f)| = 1/sqrt(1 + (f/10 kHz)^2), with 1/sqrt(2). */
function fig3db(){
  const a = P.Axes(SZ({xr:[-40,40],yr:[0,1.2],xlabel:'f\\;(\\text{kHz})',ylabel:'|H(f)|',xticksOverride:[-30,-20,-10,0,10,20,30],ystep:0.25}));
  a.curve(x=>1/Math.sqrt(1 + (x/10)**2), {color:C.h, width:2.4, n:800});
  a.hline(1/Math.SQRT2, {color:C.muted});
  a.vline(10, {color:C.muted}); a.vline(-10, {color:C.muted});
  a.note(14, 0.79, '1/\\sqrt2', {tex:true, color:C.muted, fs:13});
  return a.svg();
}

/* The RMS example: G(f) = 1 on |f| <= 100 Hz, with the weight f^2 that the
   numerator integrates, scaled to the plot, and W_rms marked. */
function figRms(){
  const a = P.Axes(SZ({xr:[-160,160],yr:[0,1.35],xlabel:'f\\;(\\text{Hz})',ylabel:'\\text{amplitude}',xticksOverride:[-100,-50,0,50,100],ystep:0.5}));
  a.rect(-100, 0, 100, 1, {fill:C.dec.in});
  pw(a, [[-160,0],[-100,0],[-100,1],[100,1],[100,0],[160,0]], {color:C.in, width:2.4});
  a.curve(x=>Math.abs(x) <= 100 ? (x/100)**2 : NaN, {color:C.mid, width:1.8, dash:'6 4', n:600});
  a.note(104, 0.92, '(f/100)^2', {tex:true, color:C.mid, fs:13});
  a.vline(57.74, {color:C.out}); a.vline(-57.74, {color:C.out});
  a.span(0, 57.74, 1.18, 'W_{\\text{rms}}', {tex:true, color:C.out});
  return a.svg();
}

/* Duration against bandwidth, in frames: pulses of width 2, 1 and 0.5 ms
   over their spectra T sinc(fT), normalised to the same height. */
function figTbp(v){
  P.hOverride = null;  /* a stacked figure sets its own panel heights; a redraw's height cap would squash the first panel */
  const f = frameOf(v, 1), T = [2,1,0.5][f];
  const tA = P.Axes({w:560,h:190,xr:[-2,2],yr:[0,1.3],xlabel:'t\\;(\\text{ms})',ylabel:'x(t)',pad:{l:58,r:26,t:24,b:40},xstep:1,ystep:0.5});
  pw(tA, [[-2,0],[-T/2,0],[-T/2,1],[T/2,1],[T/2,0],[2,0]], {color:C.in, width:2.4});
  tA.span(-T/2, T/2, 1.15, '', {color:C.muted}).note(T/2 + 0.08, 1.12, `T=${T}\\ \\text{ms}`, {tex:true, color:C.muted});
  const fA = P.Axes({w:560,h:190,xr:[-4.5,4.5],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'|X(f)|/T',pad:{l:58,r:26,t:24,b:40},xstep:1,ystep:0.5});
  fA.curve(x=>Math.abs(sinc(x*T)), {color:C.in, width:2.4, n:1200});
  fA.span(0, 1/T, 1.15, '', {color:C.muted}).note(1/T + 0.1, 1.12, `1/T=${1/T}\\ \\text{kHz}`, {tex:true, color:C.muted});
  return stack(560, [[tA.svg(),190],[fA.svg(),190]]);
}

/* 1.4. A telephone line, a loudspeaker crossover, an audio amplifier and a
   10 ns pulse. */
const REAL_BW = realGallery({ id:'m1-real-bw', nav:'Bandwidth around us',
  title:'Bandwidth around us', eyebrow:'Module 2 · Filters and bandwidth',
  objective:'Read passbands and bandwidths from a telephone line, a loudspeaker crossover, an amplifier and a fast pulse.',
  keywords:'examples telephone channel 300 3400 hz bandpass loudspeaker crossover woofer tweeter butterworth audio amplifier 3 db bandwidth fast pulse first zero',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[0,5],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'|H(f)|',xstep:1,ystep:0.5}));
      a.rect(0.3,0,3.4,1,{fill:C.dec.h}); pw(a,[[0,0],[0.3,0],[0.3,1],[3.4,1],[3.4,0],[5,0]],{color:C.h,width:2});
      return a.svg(); }, 'A telephone line passes $300$ to $3400$ Hz: $|H(f)|=\\Pi\\big((|f|-1.85)/3.1\\big)$, $f$ in kHz. Its bandwidth is $3.1$ kHz.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,10],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'|H(f)|',xstep:2,ystep:0.5}));
      a.curve(x=>1/Math.sqrt(1+(x/2.5)**4),{color:C.h,width:2,n:400});
      a.curve(x=>(x/2.5)**2/Math.sqrt(1+(x/2.5)**4),{color:C.mid,width:2,n:400});
      a.hline(1/Math.SQRT2,{color:C.muted});
      return a.svg(); }, 'A loudspeaker sends $1/\\sqrt{1+(f/2.5)^4}$ of the signal to the woofer and $(f/2.5)^2/\\sqrt{1+(f/2.5)^4}$ to the tweeter. Both are $3$ dB down at $2.5$ kHz.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,80],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'|H(f)|',xstep:20,ystep:0.5}));
      a.curve(x=>1/Math.sqrt(1+(x/20)**2),{color:C.h,width:2,n:400});
      a.hline(1/Math.SQRT2,{color:C.muted}); a.vline(20,{color:C.muted});
      return a.svg(); }, 'An audio amplifier has $|H(f)|=1/\\sqrt{1+(f/20)^2}$, $f$ in kHz. Its $3$ dB bandwidth, $20$ kHz, covers what the ear hears.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,320],yr:[0,1.25],xlabel:'f\\;(\\text{MHz})',ylabel:'|X(f)|/T',xstep:100,ystep:0.5}));
      a.curve(x=>Math.abs(sinc(x/100)),{color:C.in,width:2,n:600});
      return a.svg(); }, 'A $10$ ns data pulse has $|X(f)|=T|\\operatorname{sinc}(fT)|$ with $T=10$ ns. Its first zero is at $1/T=100$ MHz.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Passband', html:'Each system passes a band of frequencies and stops the rest. Its bandwidth is the width of that band at positive $f$.'},
    {t:'note', kind:'def', head:'Half power', html:'A real filter has no sharp edge. The $3$ dB point, where $|H|=1/\\sqrt2$ of its peak, marks where it begins to stop.'},
    {t:'note', kind:'warn', head:'Fast means wide', html:'A pulse $T$ long needs a band about $1/T$ wide, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. Faster data needs more bandwidth.'}
  ]});

/* ======================================================================
   1.5 · Power and energy
   ====================================================================== */

/* Energy against power, in frames: |x(t)|^2 of the pulse 2 Pi(t), whose
   area is the energy 4, then of 2cos(2 pi t), whose average is the power 2.
   t in ms. */
function figEnergy(v){
  const f = frameOf(v, 1);
  const a = P.Axes(SZ({xr:[-3,3],yr:[0,4.8],xlabel:'t\\;(\\text{ms})',ylabel:'|x(t)|^2',xstep:1,ystep:1}));
  if(f === 0){
    a.rect(-0.5, 0, 0.5, 4, {fill:C.dec.in});
    pw(a, [[-3,0],[-0.5,0],[-0.5,4],[0.5,4],[0.5,0],[3,0]], {color:C.in, width:2.4});
    a.note(0.62, 2.2, '\\mathcal{E}_x=4\\times1=4', {tex:true, color:C.in, fs:14});
  } else {
    a.area(t=>4*Math.cos(TAU*t)**2, -3, 3, {color:C.dec.out, n:600});
    a.curve(t=>4*Math.cos(TAU*t)**2, {color:C.out, width:2.2, n:900});
    a.hline(2, {color:C.h, dash:'7 4', width:1.6});
    a.note(0.08, 4.5, 'P_x=2\\ \\text{(dashed)}', {tex:true, color:C.h, fs:14});
  }
  return a.svg();
}

/* The pulse Pi(t/T), T = 1 ms, in frames: its autocorrelation Lambda(tau)
   with R_x(0) = 1, then its energy spectral density sinc^2(f) with the
   thin band [0.6, 0.7] kHz shaded. */
function figEsd(v){
  const f = frameOf(v, 1);
  if(f === 0){
    const a = P.Axes(SZ({xr:[-2,2],yr:[0,1.3],xlabel:'\\tau\\;(\\text{ms})',ylabel:'R_x(\\tau)',xstep:0.5,ystep:0.5}));
    a.area(t=>Math.max(0, 1 - Math.abs(t)), -1, 1, {color:C.dec.in});
    pw(a, [[-2,0],[-1,0],[0,1],[1,0],[2,0]], {color:C.in, width:2.4});
    a.note(0.08, 1.12, 'R_x(0)=\\mathcal{E}_x=T', {tex:true, color:C.in, fs:14});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-3.2,3.2],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'\\mathcal{G}_x(f)/T^2',xstep:1,ystep:0.5}));
  a.area(x=>sinc(x)**2, 0.6, 0.7, {color:C.dec.h});
  a.area(x=>sinc(x)**2, -0.7, -0.6, {color:C.dec.h});
  [-0.7,-0.6,0.6,0.7].forEach(x=>a.vline(x, {color:C.h, dash:'2 3'}));
  a.curve(x=>sinc(x)**2, {color:C.in, width:2.4, n:1200});
  a.note(0.78, 0.42, '\\text{energy in }\\Delta W', {tex:true, color:C.h, fs:13});
  return a.svg();
}

/* The worked example's autocorrelation 0.5 e^{-4|tau|}, tau in s, drawn as
   the key of a sketch. */
function figExEsd(){
  const a = P.Axes(SZ({xr:[-1,1],yr:[0,0.62],xlabel:'\\tau\\;(\\text{s})',ylabel:'R_x(\\tau)',xstep:0.25,ystep:0.1}));
  a.raw(`<rect class="sk-area" x="${a.x0}" y="${a.y1}" width="${a.x1-a.x0}" height="${a.y0-a.y1}" fill="none"/>`);
  a.raw('<g class="sk-key">');
  a.curve(t=>0.5*Math.exp(-4*Math.abs(t)), {color:C.in, width:2.4, n:800});
  a.note(0.06, 0.53, 'R_x(0)=0.5', {tex:true, color:C.in, fs:13});
  a.raw('</g>');
  return a.svg();
}

/* The same example's energy spectral density 1/(4 + pi^2 f^2), f in Hz.
   With band:true the band |f| < 2/pi that holds half the energy is shaded. */
function figExEsdG(band){
  const G = f => 1/(4 + Math.PI*Math.PI*f*f), W = 2/Math.PI;
  const a = P.Axes(SZ({xr:[-3,3],yr:[0,0.3],xlabel:'f\\;(\\text{Hz})',ylabel:'\\mathcal{G}_x(f)',xstep:1,ystep:0.05}));
  if(band){
    a.area(G, -W, W, {color:C.dec.h});
    [-W, W].forEach(x=>a.vline(x, {color:C.h, dash:'2 3'}));
    a.note(0.75, 0.16, '\\text{area }0.25', {tex:true, color:C.h, fs:13});
  }
  a.curve(G, {color:C.in, width:2.4, n:800});
  a.note(0.12, 0.27, '\\mathcal{G}_x(0)=0.25', {tex:true, color:C.in, fs:13});
  return a.svg();
}

/* The power spectrum of a +-1 square wave of period 1 ms, in frames: the
   lines 4/(pi n)^2 at the odd harmonics, then what an ideal lowpass filter
   of cutoff 1.5 kHz leaves. f in kHz. */
const SQP = n => n % 2 ? 4/(Math.PI*n)**2 : 0;
function figPsd(v){
  const f = frameOf(v, 1);
  const a = P.Axes(SZ({xr:[-5.6,5.6],yr:[0,0.5],xlabel:'f\\;(\\text{kHz})',ylabel:'S_x(f)',xstep:1,ystep:0.1}));
  if(f === 1){
    pw(a, [[-5.6,0],[-1.5,0],[-1.5,0.46],[1.5,0.46],[1.5,0],[5.6,0]], {color:C.h, width:1.8, dash:'7 4'});
    a.note(1.6, 0.47, '|H(f)|^2', {tex:true, color:C.h, fs:13});
  }
  for(let n=-5;n<=5;n++){ if(!SQP(n)) continue;
    const keep = f === 0 || Math.abs(n) < 1.5;
    a.impulse(n, SQP(n), {color:keep ? (f ? C.out : C.in) : C.muted, opacity:keep ? 1 : 0.35, width:keep ? 2.1 : 1.2,
      label:f === 0 && n > 0 && n <= 3, labelText:SQP(n).toFixed(3)}); }
  return a.svg();
}

/* The worked example's output lines: the input lines 4 at +-50 Hz and 1 at
   +-200 Hz, the filter |H(f)|^2 = 1/(1+(f/100)^2), and the key, the output
   lines 3.2 and 0.2. */
function figExPsd(){
  const a = P.Axes(SZ({xr:[-260,260],yr:[0,4.6],xlabel:'f\\;(\\text{Hz})',ylabel:'S(f)',xticksOverride:[-200,-100,-50,0,50,100,200],ystep:1}));
  a.raw(`<rect class="sk-area" x="${a.x0}" y="${a.y1}" width="${a.x1-a.x0}" height="${a.y0-a.y1}" fill="none"/>`);
  a.curve(x=>4/(1 + (x/100)**2), {color:C.h, width:1.6, dash:'7 4', n:600});
  a.note(112, 2.55, '4\\,|H(f)|^2', {tex:true, color:C.h, fs:13});
  [[-200,1],[-50,4],[50,4],[200,1]].forEach(([x,w])=>a.impulse(x, w, {color:C.muted, opacity:0.4, width:1.2, label:false}));
  a.raw('<g class="sk-key">');
  [[-200,0.2],[200,0.2]].forEach(([x,w])=>a.impulse(x, w, {color:C.out, labelText:String(w)}));
  [-50,50].forEach(x=>a.impulse(x, 3.2, {color:C.out, label:false}));
  a.note(44, 2.5, '(3.2)', {color:C.out, fs:13, anchor:'end'}).note(-44, 2.5, '(3.2)', {color:C.out, fs:13});
  a.raw('</g>');
  return a.svg();
}

/* 1.5. A mains supply and its rms value, a transmitter spreading its power
   over a channel, a radar pulse's main lobe, a hum line under a notch. */
const REAL_PE = realGallery({ id:'m1-real-pe', nav:'Power and energy around us',
  title:'Power and energy around us', eyebrow:'Module 2 · Power and energy',
  objective:'Read power, energy and their spectra from a mains supply, a radio channel, a radar pulse and a notch filter.',
  keywords:'examples mains voltage rms value 230 v power spectral density channel transmitter radar pulse energy main lobe 90 percent hum notch filter',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[0,40],yr:[-400,400],xlabel:'t\\;(\\text{ms})',ylabel:'x(t)\\;(\\text{V})',xstep:10,ystep:200}));
      a.curve(t=>325*Math.cos(TAU*t/20),{color:C.in,width:2,n:600});
      a.hline(230,{color:C.h}); a.hline(-230,{color:C.h});
      return a.svg(); }, 'Mains voltage $325\\cos(2\\pi50t)$ V has $P_x=325^2/2=5.28\\times10^4$ V$^2$. Its rms value $\\sqrt{P_x}\\approx230$ V, dashed, is the number on the label.'],
    [()=>{ const a=P.Axes(EXO({xr:[-3.4,3.4],yr:[0,3.6],xlabel:'f\\;(\\text{GHz})',ylabel:'S_x(f)',xticksOverride:[-2.4,0,2.4],ystep:1}));
      [[-2.41,-2.39],[2.39,2.41]].forEach(([l,r])=>{ a.rect(l,0,r,2.5,{fill:C.dec.out}); pw(a,[[l,0],[l,2.5],[r,2.5],[r,0]],{color:C.out,width:2}); });
      return a.svg(); }, 'A transmitter spreads $100$ mW evenly over a $20$ MHz channel at $2.4$ GHz. Each copy at $\\pm f_c$ holds half: $S_x=100/(2\\times20)=2.5$ mW/MHz.'],
    [()=>{ const a=P.Axes(EXO({xr:[-3,3],yr:[0,1.2],xlabel:'f\\;(\\text{MHz})',ylabel:'\\mathcal{G}_x(f)/T^2',xstep:1,ystep:0.5}));
      a.area(x=>sinc(x)**2,-1,1,{color:C.dec.in}); a.curve(x=>sinc(x)**2,{color:C.in,width:2,n:800});
      return a.svg(); }, 'A $1\\ \\mu$s radar pulse has $\\mathcal{G}_x(f)=T^2\\operatorname{sinc}^2(fT)$. The main lobe, $|f|<1$ MHz, holds $90.3\\%$ of its energy.'],
    [()=>{ const a=P.Axes(EXO({xr:[-200,200],yr:[0,1.25],xlabel:'f\\;(\\text{Hz})',ylabel:'|H(f)|^2',xticksOverride:[-150,-50,50,150],ystep:0.5}));
      a.curve(x=>{ const d=(x*x-2500)/(40*Math.abs(x)+1e-9); return d*d/(1+d*d); },{color:C.h,width:2,n:1600});
      a.impulse(-50,0.01,{color:C.err,top:0.85,label:false}); a.impulse(50,0.01,{color:C.err,top:0.85,labelText:'0.01'});
      return a.svg(); }, 'A hum $0.2\\cos(2\\pi50t)$ V puts lines of weight $0.01$ at $\\pm50$ Hz. A notch with $H(\\pm50)=0$ removes them: $S_y=|H|^2S_x$.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Average power', html:'A periodic voltage is rated by its power. The rms value $\\sqrt{P_x}$ is the steady voltage that delivers the same power.'},
    {t:'note', kind:'def', head:'Spectra share power', html:'A spectrum says where the power or energy sits. The area under $S_x(f)$ is $P_x$, and a filter scales it by $|H(f)|^2$.'},
    {t:'note', kind:'warn', head:'Most, not all', html:'A time-limited pulse, such as a rectangle, has no finite band. With $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$, its main lobe holds most of the energy.'}
  ]});

/* ======================================================================
   1.6 · Hilbert transform
   ====================================================================== */

/* The Hilbert transform in frames: cos(2 pi t) with its transform
   sin(2 pi t), t in ms; the transfer function -j sgn(f), drawn as its
   imaginary part; the impulse response 1/(pi t). */
function figHilbert(v){
  const f = frameOf(v, 2);
  if(f === 0){
    const a = P.Axes(SZ({xr:[-1.5,1.5],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{amplitude}',xstep:0.5,ystep:0.5}));
    a.curve(t=>Math.cos(TAU*t), {color:C.in, width:2.4, n:900});
    a.curve(t=>Math.sin(TAU*t), {color:C.out, width:2.2, dash:'8 5', n:900});
    a.note(0.04, 1.18, 'x(t)=\\cos(2\\pi t)', {tex:true, color:C.in, fs:13});
    a.note(0.3, -1.2, '\\hat{x}(t)=\\sin(2\\pi t)', {tex:true, color:C.out, fs:13});
    return a.svg();
  }
  if(f === 1){
    const a = P.Axes(SZ({xr:[-3,3],yr:[-1.4,1.4],xlabel:'f',ylabel:'\\operatorname{Im}H(f)',xstep:1,ystep:0.5,xticksOverride:[0]}));
    pw(a, [[-3,1],[0,1],[0,-1],[3,-1]], {color:C.h, width:2.4});
    a.note(-2.7, 1.12, '+j\\ \\ (+90^\\circ)', {tex:true, color:C.h, fs:13});
    a.note(0.3, -1.2, '-j\\ \\ (-90^\\circ)', {tex:true, color:C.h, fs:13});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-3,3],yr:[-1.6,1.6],xlabel:'t',ylabel:'h(t)',xstep:1,ystep:0.5,xticksOverride:[-2,-1,0,1,2]}));
  a.curve(t=>Math.abs(t) < 0.2 ? NaN : 1/(Math.PI*t), {color:C.h, width:2.4, n:1200});
  a.note(0.4, 1.2, 'h(t)=\\dfrac{1}{\\pi t}', {tex:true, color:C.h, fs:14});
  return a.svg();
}

/* Two properties in frames: cos, its transform sin and the transform of
   that, -cos; then the product cos(2 pi t) sin(2 pi t), whose area over a
   period is zero. t in ms. */
function figHilProps(v){
  const f = frameOf(v, 1);
  const a = P.Axes(SZ({xr:[-1,1],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{amplitude}',xstep:0.5,ystep:0.5}));
  if(f === 0){
    a.curve(t=>Math.cos(TAU*t), {color:C.in, width:2.4, n:800});
    a.curve(t=>Math.sin(TAU*t), {color:C.muted, width:1.6, dash:'6 5', n:800});
    a.curve(t=>-Math.cos(TAU*t), {color:C.out, width:2.2, dash:'9 5', n:800});
    a.note(0.03, 1.15, 'x', {tex:true, color:C.in, fs:14});
    a.note(0.27, 1.15, '\\hat{x}', {tex:true, color:C.muted, fs:14});
    a.note(0.53, 1.15, '\\hat{\\hat{x}}=-x', {tex:true, color:C.out, fs:14});
    return a.svg();
  }
  a.area(t=>Math.max(0, 0.5*Math.sin(2*TAU*t)), -1, 1, {color:C.dec.in, n:600});
  a.area(t=>Math.min(0, 0.5*Math.sin(2*TAU*t)), -1, 1, {color:C.dec.err, n:600});
  a.curve(t=>0.5*Math.sin(2*TAU*t), {color:C.mid, width:2.4, n:800});
  a.note(0.04, 0.9, 'x(t)\\,\\hat{x}(t)=\\tfrac12\\sin(4\\pi t)', {tex:true, color:C.mid, fs:13});
  return a.svg();
}

/* The worked example: X(f) = 0.75 Pi(f/4) as a dashed guide and, as the key
   of a sketch, the imaginary part of the transform of x-hat, -0.75 sgn(f)
   on |f| < 2. f in Hz. */
function figExHil(){
  const a = P.Axes(SZ({xr:[-3,3],yr:[-1.05,1.05],xlabel:'f\\;(\\text{Hz})',ylabel:'\\operatorname{Im}\\mathcal{F}[\\hat{x}]',xstep:1,ystep:0.25}));
  a.raw(`<rect class="sk-area" x="${a.x0}" y="${a.y1}" width="${a.x1-a.x0}" height="${a.y0-a.y1}" fill="none"/>`);
  pw(a, [[-3,0],[-2,0],[-2,0.75],[2,0.75],[2,0],[3,0]], {color:C.muted, width:1.4, dash:'6 5'});
  a.note(1.05, 0.84, 'X(f)', {tex:true, color:C.muted, fs:13});
  a.raw('<g class="sk-key">');
  pw(a, [[-3,0],[-2,0],[-2,0.75],[0,0.75],[0,-0.75],[2,-0.75],[2,0],[3,0]], {color:C.out, width:2.4});
  a.raw('</g>');
  return a.svg();
}

/* 1.6. Single-sideband modulation, an envelope from the analytic signal, a
   90 degree phase shifter, the frequency of a chirp. */
const REAL_HIL = realGallery({ id:'m1-real-hilbert', nav:'The Hilbert transform around us',
  title:'The Hilbert transform around us', eyebrow:'Module 2 · Hilbert transform',
  objective:'See the Hilbert transform at work in single-sideband modulation, envelope detection, phase shifters and chirp analysis.',
  keywords:'examples hilbert transform single sideband ssb analytic signal envelope detection 90 degree phase shifter quadrature chirp instantaneous frequency',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[0,14],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'|X(f)|',xstep:2,ystep:0.5}));
      a.impulse(11,0.5,{color:C.out,labelText:'0.5'});
      a.vline(10,{color:C.muted});
      return a.svg(); }, 'Single sideband: $m(t)\\cos(2\\pi f_ct)-\\hat{m}(t)\\sin(2\\pi f_ct)$. With $m=\\cos(2\\pi\\,1000t)$ and $f_c=10$ kHz only $11$ kHz is left.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,0.4],yr:[-1.7,1.7],xlabel:'t\\;(\\text{s})',ylabel:'x(t)',xstep:0.1,ystep:1}));
      a.curve(t=>(1+0.5*Math.cos(TAU*5*t))*Math.cos(TAU*100*t),{color:C.in,width:1.2,n:1600});
      a.curve(t=>1+0.5*Math.cos(TAU*5*t),{color:C.out,width:2.2,n:400});
      return a.svg(); }, 'An envelope: for $x=(1+0.5\\cos2\\pi5t)\\cos2\\pi100t$, $|x+j\\hat{x}|=1+0.5\\cos(2\\pi5t)$, the thick curve.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,2],yr:[-1.3,1.3],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{amplitude}',xstep:0.5,ystep:1}));
      a.curve(t=>Math.cos(TAU*t),{color:C.in,width:2,n:500}); a.curve(t=>Math.sin(TAU*t),{color:C.out,width:2,dash:'7 4',n:500});
      return a.svg(); }, 'A $90^\\circ$ shifter turns a $1$ kHz cosine into a sine. A $0.25$ ms delay does the same at $1$ kHz only: at $2$ kHz it gives $180^\\circ$.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,0.5],yr:[0,350],xlabel:'t\\;(\\text{s})',ylabel:'f_i(t)\\;(\\text{Hz})',xstep:0.1,ystep:100}));
      a.curve(t=>100+400*t,{color:C.h,width:2.4,n:50});
      return a.svg(); }, 'A chirp $\\cos\\big(2\\pi(100t+200t^2)\\big)$. The phase of $x+j\\hat{x}$ gives the frequency $f_i(t)=100+400t$ Hz.']
  ],
  notes:[
    {t:'note', kind:'def', head:'A quadrature partner', html:'$\\hat{x}(t)$ is the signal $90^\\circ$ behind $x(t)$ at every frequency. Radios use the pair $x$, $\\hat{x}$ to cancel a sideband.'},
    {t:'note', kind:'def', head:'The analytic signal', html:'$x(t)+j\\hat{x}(t)$ has no negative frequencies. Its magnitude is the envelope and its phase gives the frequency.'},
    {t:'note', kind:'warn', head:'Not a delay', html:'A delay shifts the phase in proportion to $f$. The Hilbert transform shifts every frequency by the same $90^\\circ$.'}
  ]});

/* ======================================================================
   1.7 · Lowpass and bandpass signals
   ====================================================================== */

/* One side of a bandpass spectrum: a slanted block of half-width W around
   0, so that the complex envelope is not real. */
const BPW = 1.5, BPC = 8;
const bpShape = u => Math.abs(u) < BPW ? 0.55 + 0.3*u/BPW : 0;
const bpPoly = (a, c, k, opt) => pw(a, [[c-BPW-1e-6,0],[c-BPW,k*bpShape(-BPW+1e-6)],[c+BPW,k*bpShape(BPW-1e-6)],[c+BPW+1e-6,0]], opt);

/* A bandpass signal in frames: its spectrum, two blocks of width 2W at
   +-fc; then a waveform V(t) cos(2 pi fc t + theta(t)) inside its envelope. */
function figBandpass(v){
  const f = frameOf(v, 1);
  if(f === 0){
    const a = P.Axes(SZ({xr:[-11,11],yr:[0,1.25],xlabel:'f',ylabel:'|X(f)|',xticksOverride:[-8,0,8],ystep:0.5}));
    [[-BPC,1],[BPC,1]].forEach(([c])=>{ a.area(x=>c>0 ? bpShape(x-c) : bpShape(-(x-c)), c-BPW, c+BPW, {color:C.dec.in}); });
    pw(a, [[-11,0],[-9.5,0],[-9.5,0.85],[-6.5,0.25],[-6.5,0],[6.5,0],[6.5,0.25],[9.5,0.85],[9.5,0],[11,0]], {color:C.in, width:2.4});
    a.span(6.5, 9.5, 1.05, '2W', {tex:true, color:C.muted});
    return a.svg();
  }
  const Vt = t => 1 + 0.5*Math.cos(TAU*0.25*t);
  const a = P.Axes(SZ({xr:[0,8],yr:[-1.8,1.8],xlabel:'t\\;(\\text{ms})',ylabel:'x(t)',xstep:1,ystep:0.5}));
  a.curve(t=>Vt(t)*Math.cos(TAU*3*t + 0.6*Math.sin(TAU*0.2*t)), {color:C.in, width:1.6, n:2400});
  a.curve(Vt, {color:C.out, width:2, dash:'7 4', n:400});
  a.curve(t=>-Vt(t), {color:C.out, width:2, dash:'7 4', n:400});
  a.note(0.15, 1.62, 'V(t)', {tex:true, color:C.out, fs:14});
  return a.svg();
}

/* From X(f) to the complex envelope, in frames: the two-sided spectrum,
   twice its positive half (the analytic signal), and that half moved down
   by fc. */
function figCenv(v){
  const f = frameOf(v, 2);
  const a = P.Axes(SZ({xr:[-11,11],yr:[0,2.15],xlabel:'f',ylabel:['|X(f)|','|Z(f)|','|\\tilde{X}(f)|'][f],xticksOverride:[-8,0,8],yticksOverride:[0.5,1,1.5]}));
  if(f === 0){
    a.area(x=>bpShape(x-BPC), BPC-BPW, BPC+BPW, {color:C.dec.in}); a.area(x=>bpShape(-x-BPC), -BPC-BPW, -BPC+BPW, {color:C.dec.in});
    bpPoly(a, BPC, 1, {color:C.in, width:2.4});
    pw(a, [[-BPC-BPW-1e-6,0],[-BPC-BPW,0.85],[-BPC+BPW,0.25],[-BPC+BPW+1e-6,0]], {color:C.in, width:2.4});
  } else {
    const c = f === 1 ? BPC : 0;
    a.area(x=>2*bpShape(x-c), c-BPW, c+BPW, {color:C.dec.out});
    bpPoly(a, c, 2, {color:C.out, width:2.4});
    if(f === 2) a.span(-BPW, BPW, 1.86, '2W', {tex:true, color:C.muted});
  }
  return a.svg();
}

/* The worked example's magnitude spectrum, the key of a sketch: lines of
   height 0.5 at +-48 and +-52 Hz, with the carrier marked. */
function figExCenv(){
  const a = P.Axes(SZ({xr:[-62,62],yr:[0,0.72],xlabel:'f\\;(\\text{Hz})',ylabel:'|S(f)|',xticksOverride:[-50,0,50],ystep:0.25}));
  a.raw(`<rect class="sk-area" x="${a.x0}" y="${a.y1}" width="${a.x1-a.x0}" height="${a.y0-a.y1}" fill="none"/>`);
  a.vline(50, {color:C.muted}); a.vline(-50, {color:C.muted});
  a.note(50.8, 0.66, 'f_c', {tex:true, color:C.muted, fs:13});
  a.raw('<g class="sk-key">');
  [-52,-48,48,52].forEach(x=>a.impulse(x, 0.5, {color:C.out, label:x === 52, labelText:'0.5'}));
  a.raw('</g>');
  return a.svg();
}

/* 1.7. A radio channel, a mains phasor, an I/Q receiver's outputs, a
   constant-envelope phase-modulated carrier. */
const REAL_BP = realGallery({ id:'m1-real-bandpass', nav:'Bandpass signals around us',
  title:'Bandpass signals around us', eyebrow:'Module 2 · Lowpass and bandpass signals',
  objective:'Recognise bandpass signals, their envelopes and their in-phase and quadrature parts in radios and power systems.',
  keywords:'examples bandpass signal fm radio channel carrier phasor mains i q receiver in phase quadrature constant envelope phase modulation',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[97.5,98.5],yr:[0,1.3],xlabel:'f\\;(\\text{MHz})',ylabel:'|X(f)|',xticksOverride:[97.9,98,98.1],ystep:0.5}));
      a.area(x=>Math.abs(x-98)<0.1?Math.cos(Math.PI*(x-98)/0.2)**0.6:0,97.9,98.1,{color:C.dec.in});
      a.curve(x=>Math.abs(x-98)<0.1?Math.cos(Math.PI*(x-98)/0.2)**0.6:0,{color:C.in,width:2,n:600});
      return a.svg(); }, 'An FM station at $f_c=98$ MHz fills about $200$ kHz. Since $f_c$ is $490$ times that band, the signal is bandpass.'],
    [()=>{ const a=P.Axes(EXO({xr:[-400,400],yr:[-400,400],xlabel:'x_I',ylabel:'x_Q',xstep:200,ystep:200}));
      a.poly([[0,0],[230,230]],{color:C.out,width:2.4}); a.point(230,230,{color:C.out});
      return a.svg(); }, 'A $50$ Hz supply $325\\cos(2\\pi50t+\\pi/4)$ V is one tone. Its complex envelope is the constant phasor $\\tilde{x}=325e^{j\\pi/4}$.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,2],yr:[-1.3,1.3],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{output}',xstep:0.5,ystep:1}));
      a.curve(t=>Math.cos(TAU*t),{color:C.in,width:2,n:400}); a.curve(t=>Math.sin(TAU*t),{color:C.out,width:2,dash:'7 4',n:400});
      return a.svg(); }, 'An I/Q receiver multiplies by $2\\cos(2\\pi f_ct)$ and $-2\\sin(2\\pi f_ct)$, then lowpass filters. For $\\cos(2\\pi(f_c+1\\,\\text{kHz})t)$ it returns $\\cos$ and $\\sin$ at $1$ kHz.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,4],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'x(t)',xstep:1,ystep:1}));
      a.curve(t=>Math.cos(TAU*4*t + 2*Math.sin(TAU*0.5*t)),{color:C.in,width:1.6,n:1600});
      a.hline(1,{color:C.out}); a.hline(-1,{color:C.out});
      return a.svg(); }, 'Phase modulation keeps $V(t)=1$ and puts the message in $\\theta(t)=2\\sin(2\\pi\\,500t)$. Only the spacing of the zero crossings changes.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Narrow around a carrier', html:'A bandpass signal sits in a band $2W$ around $\\pm f_c$, with $W\\ll f_c$. All its information is in two slow signals.'},
    {t:'note', kind:'def', head:'Two slow signals', html:'$x_I(t)$ and $x_Q(t)$, or the envelope $V(t)$ and the phase $\\theta(t)$, carry the message. Receivers recover them by mixing and filtering.'},
    {t:'note', kind:'warn', head:'Envelope or phase', html:'AM puts the message in $V(t)$. FM and PM put it in $\\theta(t)$ and keep $V(t)$ constant.'}
  ]});

/* ======================================================================
   1.8 · Summary
   ====================================================================== */

/* The module as one chain, in frames: a 1 ms pulse; its spectrum
   |sinc(f)|; that spectrum through an ideal lowpass filter of 1 kHz, which
   keeps the main lobe; the same pulse on a carrier of 5 kHz. t in ms, f in
   kHz. */
function figChain(v){
  const f = frameOf(v, 3);
  if(f === 0){
    const a = P.Axes(SZ({xr:[-2,2],yr:[0,1.3],xlabel:'t\\;(\\text{ms})',ylabel:'x(t)',xstep:0.5,ystep:0.5}));
    a.rect(-0.5, 0, 0.5, 1, {fill:C.dec.in});
    pw(a, [[-2,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[2,0]], {color:C.in, width:2.4});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-7.5,7.5],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:['','|X(f)|','|Y(f)|','|U(f)|'][f],xstep:1,yticksOverride:f===3?[0.5,1]:[]}));
  if(f < 3) a.note(-0.5, 0.96, '1', {tex:true, color:f===1?C.in:C.out});
  if(f === 1) a.curve(x=>Math.abs(sinc(x)), {color:C.in, width:2.4, n:1600});
  if(f === 2){
    a.curve(x=>Math.abs(sinc(x)), {color:C.muted, width:1.2, dash:'5 4', n:1600});
    pw(a, [[-7.5,0],[-1,0],[-1,1.12],[1,1.12],[1,0],[7.5,0]], {color:C.h, width:1.8, dash:'7 4'});
    a.curve(x=>Math.abs(x) < 1 ? Math.abs(sinc(x)) : 0, {color:C.out, width:2.4, n:1600});
    a.note(1.1, 1.17, '|H(f)|', {tex:true, color:C.h, fs:13});
  }
  if(f === 3){
    const lobe = u => Math.abs(u) < 1 ? sinc(u) : 0;   // the filtered pulse keeps its main lobe only
    a.curve(x=>0.5*lobe(x-5) + 0.5*lobe(x+5), {color:C.in, width:2.4, n:2400});
    a.vline(5, {color:C.muted}); a.vline(-5, {color:C.muted});
  }
  return a.svg();
}

/* Glyphs for the recall cards and the projects, drawn on the dark summary
   slide. */
const G1 = (()=>{
  const sv = b => `<svg viewBox="0 0 92 44">${b}</svg>`;
  const ln = (d,c,w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w||2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const AX='rgba(239,231,216,.30)', CY='#4FBECE', GR='#82C27B', RD='#E8785F', VI='#AC99DC', AM='#E5B255';
  const wave = (f, col, w, n) => ln('M'+[...Array((n||88)+1)].map((_,k)=>(2+88*k/(n||88)).toFixed(1)+','+f(k/(n||88)).toFixed(1)).join('L'), col, w||1.6);
  const sc = u => Math.abs(u) < 1e-9 ? 1 : Math.sin(Math.PI*u)/(Math.PI*u);
  return {
    conv:   sv(ln('M1 38 H91',AX,1)+ln('M8 38 V16 H28 V38',CY)+ln('M34 38 V16 H54 V38',VI,1.6)+ln('M60 38 L72 12 L84 38',GR)),
    imp:    sv(ln('M1 38 H91',AX,1)+ln('M46 38 V8',AM)+ln('M41 14 L46 6 L51 14',AM)+wave(u=>38-18*Math.exp(-(((u-0.5)/0.12)**2)),CY,1.2)),
    fs:     sv(ln('M1 38 H91',AX,1)+[-4,-3,-2,-1,0,1,2,3,4].map(n=>ln(`M${46+9*n} 38 V${(38-28*Math.abs(sc(n/2.5))).toFixed(1)}`,CY,2)).join('')),
    sinc:   sv(ln('M1 30 H91',AX,1)+wave(u=>30-24*sc((u-0.5)*7),CY,1.8,200)),
    shift:  sv(ln('M1 38 H91',AX,1)+ln('M10 38 V16 H26 V38',AX,1.4)+ln('M52 38 V16 H68 V38',CY)+ln('M30 10 H48',AM,1.4)+ln('M44 6 L48 10 L44 14',AM,1.4)),
    mod:    sv(ln('M1 38 H91',AX,1)+ln('M36 38 L46 12 L56 38',AX,1.4)+ln('M6 38 L16 22 L26 38 M66 38 L76 22 L86 38',CY)),
    filt:   sv(ln('M1 38 H91',AX,1)+wave(u=>38-26*Math.abs(sc((u-0.5)*6)),AX,1,200)+ln('M30 38 V10 H62 V38',AM,1.6)+wave(u=>Math.abs(u-0.5)<0.18?38-26*Math.abs(sc((u-0.5)*6)):38,CY,2,200)),
    bw:     sv(ln('M1 38 H91',AX,1)+wave(u=>38-28/(1+((u-0.5)*8)**2),CY,1.8,200)+ln('M34 24 H58',AM,1.6)+ln('M34 20 V28 M58 20 V28',AM,1.4)),
    energy: sv(ln('M4 40 H90 M4 40 V4',AX,1)+`<rect x="12" y="12" width="28" height="28" fill="rgba(79,190,206,.25)" stroke="${CY}" stroke-width="1.6"/>`
               +ln('M44 26 H52',AX,1.4)+ln('M49 22 L53 26 L49 30',AX,1.4)+wave(u=>u>0.62?40-26*sc((u-0.81)*9)**2:40,VI,1.8,200)),
    psd:    sv(ln('M1 38 H91',AX,1)+[[22,24],[34,10],[58,10],[70,24]].map(([x,h])=>ln(`M${x} 38 V${h}`,CY,2)).join('')+wave(u=>38-30/(1+((u-0.5)*3)**2),AM,1.2,200)),
    hil:    sv(ln('M1 22 H91',AX,1)+wave(u=>22-14*Math.cos(2*Math.PI*2*u),CY,1.8)+wave(u=>22-14*Math.sin(2*Math.PI*2*u),RD,1.6)),
    cenv:   sv(ln('M1 22 H91',AX,1)+wave(u=>22-(10+6*Math.cos(2*Math.PI*1.2*u))*Math.cos(2*Math.PI*14*u+2*Math.sin(2*Math.PI*u)),CY,1.1,300)
               +wave(u=>22-(10+6*Math.cos(2*Math.PI*1.2*u)),GR,2)),
    echo:   sv(ln('M1 38 H91',AX,1)+ln('M10 38 V8 M34 38 V20 M58 38 V28 M82 38 V33',CY)),
    gibbs:  sv(ln('M1 22 H91',AX,1)+wave(u=>{ let s=0; for(let n=1;n<=9;n+=2) s+=Math.sin(2*Math.PI*2*n*u)/n; return 22-14*s*4/Math.PI*0.75; },CY,1.6,400)),
    iq:     sv(ln('M46 4 V40 M4 22 H88',AX,1)+`<circle cx="46" cy="22" r="14" fill="none" stroke="${AX}" stroke-width="1"/>`+ln('M46 22 L58 14',AM,2)+`<circle cx="58" cy="14" r="2.6" fill="${AM}"/>`)
  };
})();

/* ---- FIGURES END ---- */

const SC = [

/* ---------------------------------------------------------------- 1.0 ---- */
{ id:'m1-open', module:'M1', nav:'Module 2 opening', title:'Signals and Linear Systems',
  objective:'Describe a signal by its frequencies and a linear system by what it does to each frequency.',
  keywords:'module 2 overview signals linear systems fourier series fourier transform filter bandwidth power energy hilbert transform bandpass complex envelope',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Signals and linear systems'},
  {t:'title', level:1, text:'Signals and Linear Systems'},
  {t:'lede', text:'Every signal in this course is a sum of sinusoids. A linear system changes each sinusoid on its own.'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'stack', style:'--ts:1.6;gap:34px', items:[
      {t:'note', kind:'warn', head:'Result 1', html:'<span style="color:var(--graphite)">The Fourier transform $X(f)$ tells how much of each frequency a signal holds. A short pulse needs a wide band of frequencies.</span>'},
      {t:'note', kind:'warn', head:'Result 2', html:'<span style="color:var(--graphite)">A linear time-invariant system multiplies the spectrum by $H(f)$, so $Y(f)=X(f)H(f)$. A filter that cuts the high frequencies rounds the corners of the pulse.</span>'}
    ]}
  ], right:[
    {t:'grid', cols:1, gap:'10px', items:[
      [{t:'fig', svg:figOpenPulse}],
      [{t:'fig', svg:figOpenSpec}],
      [{t:'fig', svg:figOpenOut}]
    ]}
  ]}
]},

/* ---------------------------------------------------------------- 1.1 ---- */
{ id:'m1-signals', module:'M1', nav:'Five basic signals', title:'Five basic signals',
  objective:'Define the rectangular pulse, the triangle, the sinc, the sign and the unit step.',
  keywords:'rectangular pulse pi triangle lambda sinc sign signum unit step u_-1 width height zero crossings definitions',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Signals and systems'},
  {t:'title', text:'Five Basic Signals'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$\\Pi(t)$','$\\Lambda(t)$','$\\operatorname{sinc}(t)$','$\\operatorname{sgn}(t)$','$u_{-1}(t)$']},
      svg:figSignals,
      caption:'Step through the five signals. Each one, shifted and scaled, builds the signals of the later modules.'}
  ], right:[
    {t:'eq', label:'Pulse and triangle', tex:'\\Pi(t)=\\begin{cases}1,&|t|<\\tfrac12\\\\\\tfrac12,&|t|=\\tfrac12\\\\0,&\\text{otherwise}\\end{cases}\\qquad\\Lambda(t)=\\begin{cases}1-|t|,&|t|\\le1\\\\0,&\\text{otherwise}\\end{cases}',
      note:'$\\Pi(t)$ has height $1$ and width $1$. $\\Lambda(t)$ has height $1$ and width $2$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Sinc, sign and step', tex:'\\operatorname{sinc}(t)=\\frac{\\sin(\\pi t)}{\\pi t}\\qquad\\operatorname{sgn}(t)=\\begin{cases}1,&t>0\\\\0,&t=0\\\\-1,&t<0\\end{cases}\\qquad u_{-1}(t)=\\begin{cases}1,&t\\ge0\\\\0,&t<0\\end{cases}',
        note:'$\\operatorname{sinc}(0)=1$, and $\\operatorname{sinc}(t)=0$ at every nonzero integer $t$. The step is $u_{-1}(t)$, so $u(t)$ stays the modulated wave.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The pulse $\\Pi(t/4)$ is drawn on the time axis.<div class="nsep"></div>What is its width?',
        ask:{key:'m1-signals', choices:['$\\tfrac14$','$2$','$4$'], answer:2,
          why:'$\\Pi(t/4)=1$ where $|t/4|<\\tfrac12$, that is $|t|<2$: a width of $4$.'}}]}
  ]}
]},

{ id:'m1-impulse', module:'M1', nav:'The impulse', title:'The impulse',
  objective:'Define the impulse as the limit of narrow pulses of area one and use its sifting property.',
  keywords:'impulse delta dirac unit area limit narrow pulse sifting property shift convolution with delta weight arrow',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Signals and systems'},
  {t:'title', text:'The Impulse'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['narrow pulses','$\\delta(t)$','$x(t)\\,\\delta(t-1)$']},
      svg:figImpulse,
      caption:'Step through: pulses $\\tfrac1\\varepsilon\\Pi(t/\\varepsilon)$ of area $1$, the impulse they tend to, and an impulse at $t=1$ weighted by $x(1)$.'}
  ], right:[
    {t:'eq', label:'The impulse', tex:'\\delta(t)=0\\ \\text{for}\\ t\\neq0,\\qquad\\int_{-\\infty}^{\\infty}\\delta(t)\\,\\mathrm{d}t=1',
      note:'$\\delta(t)$ is the limit of $\\tfrac1\\varepsilon\\Pi(t/\\varepsilon)$ as $\\varepsilon\\to0$. The width shrinks and the area stays $1$. It is drawn as an arrow whose height is its weight.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Sifting property', tex:'\\begin{aligned}\\int_{-\\infty}^{\\infty}x(t)\\,\\delta(t-t_0)\\,\\mathrm{d}t&=x(t_0)\\int_{-\\infty}^{\\infty}\\delta(t-t_0)\\,\\mathrm{d}t\\\\&=x(t_0)\\end{aligned}',
        note:'The impulse is zero except at $t_0$, so $x(t)$ may be replaced by the constant $x(t_0)$. The impulse has area $1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The integral $\\int_{-\\infty}^{\\infty}(t^2+1)\\,\\delta(t-2)\\,\\mathrm{d}t$ is to be found.<div class="nsep"></div>What is its value?',
        ask:{key:'m1-impulse', choices:['$1$','$4$','$5$'], answer:2,
          why:'Sifting keeps the value at $t=2$: $2^2+1=5$.'}}]}
  ]}
]},

{ id:'m1-lti', module:'M1', nav:'Linear time-invariant systems', title:'Linear time-invariant systems',
  objective:'Define linearity, time invariance, causality and stability, and write the output as a convolution with the impulse response.',
  keywords:'lti system linear time invariant impulse response convolution integral causal stable bibo absolutely integrable superposition',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Signals and systems'},
  {t:'title', text:'Linear Time-Invariant Systems'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figLti,
      caption:'An LTI system answers $\\delta(t)$ with $h(t)$ and any input with $x(t)*h(t)$. The example $h(t)$ is zero before $t=0$ and has area $1$.'}
  ], right:[
    {t:'note', kind:'def', head:'LTI system', html:'A system is <b>linear</b> when a weighted sum of inputs gives the same weighted sum of outputs. It is <b>time-invariant</b> when a delayed input gives the same output, delayed.'},
    {t:'eq', label:'Convolution integral', tex:'y(t)=x(t)*h(t)=\\int_{-\\infty}^{\\infty}x(\\tau)\\,h(t-\\tau)\\,\\mathrm{d}\\tau',
      note:'$h(t)$ is the <b>impulse response</b>: the output when the input is $\\delta(t)$. It fixes the output for every input.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Causal and stable', html:'<b>Causal</b>: $h(t)=0$ for $t<0$, so the output never comes before the input. <b>Stable</b>: $\\int_{-\\infty}^{\\infty}|h(t)|\\,\\mathrm{d}t<\\infty$, so a bounded input gives a bounded output.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'An LTI system has $h(t)=e^{-3t}u_{-1}(t)$.<div class="nsep"></div>Is it causal, and is it stable?',
        ask:{key:'m1-lti', choices:['causal and stable','causal, not stable','stable, not causal'], answer:0,
          why:'$h(t)=0$ for $t<0$, and $\\int_0^\\infty e^{-3t}\\,\\mathrm{d}t=\\tfrac13$ is finite.'}}]}
  ]}
]},

{ id:'m1-lti-b', module:'M1', nav:'Linear time-invariant systems (derivation)', title:'Linear time-invariant systems (derivation)',
  objective:'Derive the convolution integral from the sifting property, linearity and time invariance.',
  keywords:'derivation convolution integral sifting property input as a sum of impulses linearity time invariance impulse response',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Signals and systems'},
  {t:'title', text:'Linear Time-Invariant Systems (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figLti,
      caption:'Each slice $x(\\tau)\\,\\mathrm{d}\\tau$ of the input is an impulse at $\\tau$. The system answers each slice with a copy of $h(t)$ moved to $\\tau$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Write the input as impulses', tex:'\\begin{aligned}x(t)*\\delta(t-t_0)&=\\int_{-\\infty}^{\\infty}x(\\tau)\\,\\delta(t-t_0-\\tau)\\,\\mathrm{d}\\tau\\\\&=x(t-t_0)\\end{aligned}',
      note:'The impulse is even, so sifting in $\\tau$ keeps the value at $\\tau=t-t_0$. With $t_0=0$, $x(t)$ is a sum of impulses $\\delta(t-\\tau)$ of weight $x(\\tau)\\,\\mathrm{d}\\tau$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Apply the system to each impulse', tex:'\\begin{aligned}y(t)&=\\mathcal{T}\\Big[\\int_{-\\infty}^{\\infty}x(\\tau)\\,\\delta(t-\\tau)\\,\\mathrm{d}\\tau\\Big]\\\\&=\\int_{-\\infty}^{\\infty}x(\\tau)\\,\\mathcal{T}\\big[\\delta(t-\\tau)\\big]\\,\\mathrm{d}\\tau\\\\&=\\int_{-\\infty}^{\\infty}x(\\tau)\\,h(t-\\tau)\\,\\mathrm{d}\\tau\\end{aligned}',
        note:'$\\mathcal{T}$ is the system. Linearity moves it inside the weighted sum. Time invariance turns the answer to $\\delta(t-\\tau)$ into $h(t-\\tau)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'An LTI system has $h(t)=\\delta(t-3)$.<div class="nsep"></div>What is its output for an input $x(t)$?',
        ask:{key:'m1-lti-b', choices:['$x(t-3)$','$x(t+3)$','$3\\,x(t)$'], answer:0,
          why:'$y(t)=\\int x(\\tau)\\,\\delta(t-3-\\tau)\\,\\mathrm{d}\\tau=x(t-3)$: the system is a delay of $3$.'}}]}
  ]}
]},

{ id:'m1-ex-conv', module:'M1', nav:'Worked example · two pulses (1/3)', title:'Worked example: convolving two pulses (1/3)',
  objective:'Set up the convolution of two rectangular pulses: flip one, slide it, and list the cases of overlap.',
  keywords:'worked example convolution two rectangular pulses flip slide overlap window cases set up',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: Convolving Two Pulses (1/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:keyless(figExConv),
      caption:'The dashed traces are $x(t)=2\\,\\Pi(t/2)$, of width $2$, and $h(t)=\\Pi(t-\\tfrac12)$, of width $1$.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$x(t)=2\\,\\Pi(t/2)$ and $h(t)=\\Pi(t-\\tfrac12)$.<div class="nsep"></div>Find and sketch $y(t)=x(t)*h(t)$. What is the largest value of $y(t)$?',
      ask:{key:'m1-ex-conv', choices:['$1$','$2$','$4$'], answer:1,
        why:'At most the whole width $1$ of $h$ overlaps $x$, where $x=2$, so the peak is $2\\cdot1=2$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Flip and slide', tex:'\\begin{aligned}y(t)&=\\int_{-\\infty}^{\\infty}x(\\tau)\\,h(t-\\tau)\\,\\mathrm{d}\\tau\\\\&=\\int_{[-1,1]\\cap[t-1,t]}2\\,\\mathrm{d}\\tau\\end{aligned}',
        note:'$x(\\tau)=2$ on $[-1,1]$. $h(t-\\tau)=1$ where $0<t-\\tau<1$, that is on $[t-1,t]$. The integral runs over the overlap of the two intervals, and is $0$ when they do not overlap.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · List the cases of overlap', tex:'\\begin{array}{ll}t<-1:&\\text{no overlap}\\\\-1\\le t<0:&\\text{overlap }[-1,t]\\\\0\\le t<1:&\\text{overlap }[t-1,t]\\\\1\\le t<2:&\\text{overlap }[t-1,1]\\\\t\\ge2:&\\text{no overlap}\\end{array}',
        note:'Slide the window $[t-1,t]$ from left to right. It enters $[-1,1]$ at $t=-1$, lies inside for $0\\le t<1$, and leaves at $t=2$.'}]}
  ]}
]},

{ id:'m1-ex-conv-b', module:'M1', nav:'Worked example · two pulses (2/3)', title:'Worked example: convolving two pulses (2/3)',
  objective:'Evaluate the convolution integral of the two pulses in each case of overlap.',
  keywords:'worked example convolution two rectangular pulses integral each case ramp flat top limits',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: Convolving Two Pulses (2/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:keyless(figExConv),
      caption:'The window $[t-1,t]$ of $h(t-\\tau)$ slides over $x(\\tau)$. The output at $t$ is $2$ times the length of the overlap.'}
  ], right:[
    {t:'eq', label:'Step 3 · Entering, $-1\\le t<0$', tex:'\\begin{aligned}y(t)&=\\int_{-1}^{t}2\\,\\mathrm{d}\\tau\\\\&=2(t+1)\\end{aligned}',
      note:'The overlap runs from the left edge of $x$ to the right edge of the window.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Inside, $0\\le t<1$', tex:'\\begin{aligned}y(t)&=\\int_{t-1}^{t}2\\,\\mathrm{d}\\tau\\\\&=2\\end{aligned}',
        note:'The whole window lies inside $[-1,1]$, so the overlap has its full length $1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 5 · Leaving, $1\\le t<2$', tex:'\\begin{aligned}y(t)&=\\int_{t-1}^{1}2\\,\\mathrm{d}\\tau\\\\&=2(2-t)\\end{aligned}',
        note:'The overlap runs from the left edge of the window to the right edge of $x$. Outside $-1\\le t<2$, $y(t)=0$.'}]}
  ]}
]},

{ id:'m1-ex-conv-c', module:'M1', nav:'Worked example · two pulses (3/3)', title:'Worked example: convolving two pulses (3/3)',
  objective:'Collect the cases of the pulse convolution into one trapezoid and check its area and width.',
  keywords:'worked example convolution two rectangular pulses trapezoid piecewise sketch area check width common error',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: Convolving Two Pulses (3/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, sketch:{label:'Sketch $y(t)$ on the axes, then check it.'}, svg:figExConv,
      caption:'The dashed traces are $x(t)$ and $h(t)$. Draw $y(t)=x(t)*h(t)$, then show the answer.'}
  ], right:[
    {t:'eq', label:'Solution', tex:'y(t)=\\begin{cases}2(t+1),&-1\\le t<0\\\\2,&0\\le t<1\\\\2(2-t),&1\\le t<2\\\\0,&\\text{otherwise}\\end{cases}',
      note:'A ramp up, a flat top of height $2$, and a ramp down: a trapezoid.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Check', html:'The area of a convolution is the product of the areas. The trapezoid has area $1+2+1=4$, and $4\\times1=4$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Taking the larger width for the output. The width of $y$ is the sum of the widths, $2+1=3$.'}]}
  ]}
]},

REAL_BASICS,

{ id:'m1-lab-conv', module:'M1', nav:'Laboratory {lab} · Convolution', title:'Laboratory {lab} · Convolution',
  objective:'Slide a flipped impulse response across an input and watch the convolution integral build the output.',
  keywords:'laboratory convolution flip slide overlap product integral pulse triangle exponential interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Signals and systems'},
  {t:'title', text:'Laboratory {lab} · Convolution'},
  {t:'lede', text:'Choose a pair of signals and move $t$. The shaded area under the product is the output at that $t$.'},
  {t:'lab', id:'C'}
]},

{ id:'m1-code-basics', module:'M1', nav:'Code · Signals and systems', title:'Signals and systems in code',
  objective:'Convolve two pulses numerically, approximate the sifting property, and test the stability integral.',
  keywords:'code matlab python program convolution numerical pulses impulse approximation sifting stability integral',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 2 · Signals and systems in code'},
  {t:'title', text:'Signals and systems in code'},
  {t:'raw', html:()=>CODEBANK.page('m1-code-basics')}
]},

/* ---------------------------------------------------------------- 1.2 ---- */
{ id:'m1-fs', module:'M1', nav:'The Fourier series', title:'The Fourier series',
  objective:'Write a periodic signal as a sum of complex exponentials at the harmonics, and find each coefficient.',
  keywords:'fourier series periodic signal fundamental frequency harmonics complex exponential coefficients synthesis analysis real signal conjugate symmetry partial sum',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier series'},
  {t:'title', text:'The Fourier Series'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$N=1$','$N=3$','$N=9$']}, svg:figFs,
      caption:'Step through the sums of the harmonics $|n|\\le N$ for a pulse train of period $T_0=4$ ms. The dashed curve is the train.'}
  ], right:[
    {t:'eq', label:'Synthesis and analysis', tex:'x(t)=\\sum_{n=-\\infty}^{\\infty}x_n\\,e^{j2\\pi nf_0t},\\qquad x_n=\\frac{1}{T_0}\\int_{\\alpha}^{\\alpha+T_0}x(t)\\,e^{-j2\\pi nf_0t}\\,\\mathrm{d}t',
      note:'A signal of period $T_0$ holds only the <b>harmonics</b> $nf_0$, with $f_0=1/T_0$. The coefficient $x_n$ is the weight of the $n$th one. Any one period can be integrated.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Real signals', tex:'\\begin{aligned}x_{-n}&=\\frac{1}{T_0}\\int_{\\alpha}^{\\alpha+T_0}x(t)\\,e^{j2\\pi nf_0t}\\,\\mathrm{d}t\\\\&=x_n^*\\\\x_ne^{j2\\pi nf_0t}+x_{-n}e^{-j2\\pi nf_0t}&=2\\operatorname{Re}\\big[x_ne^{j2\\pi nf_0t}\\big]\\\\&=2|x_n|\\cos(2\\pi nf_0t+\\angle x_n)\\end{aligned}',
        note:'For a real $x(t)$ the integrand of $x_{-n}$ is the conjugate of that of $x_n$. A number plus its conjugate is twice its real part. $x_0$ is the average over one period.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A periodic signal is $x(t)=3+4\\cos(2\\pi\\,100\\,t)$.<div class="nsep"></div>What is $x_1$?',
        ask:{key:'m1-fs', choices:['$2$','$3$','$4$'], answer:0,
          why:'$4\\cos(2\\pi\\,100\\,t)=2e^{j2\\pi\\,100\\,t}+2e^{-j2\\pi\\,100\\,t}$, so $x_1=x_{-1}=2$.'}}]}
  ]}
]},

{ id:'m1-fs-b', module:'M1', nav:'The Fourier series (derivation)', title:'The Fourier series (derivation)',
  objective:'Derive the coefficient formula of the Fourier series from the orthogonality of the harmonics, and the symmetry of a real signal.',
  keywords:'derivation fourier series coefficients orthogonality complex exponentials one period swap sum and integral real signal conjugate symmetry',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier series'},
  {t:'title', text:'The Fourier Series (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figFs,
      caption:'The sum of the harmonics $|n|\\le9$ of the $4$ ms pulse train. Each weight $x_n$ comes from one integral over a period.'}
  ], right:[
    {t:'eq', label:'Step 1 · Orthogonality of the harmonics', tex:'\\begin{aligned}\\frac{1}{T_0}\\int_{\\alpha}^{\\alpha+T_0}e^{j2\\pi kf_0t}\\,\\mathrm{d}t&=\\frac{e^{j2\\pi kf_0\\alpha}\\big(e^{j2\\pi k}-1\\big)}{j2\\pi k}\\\\&=0,\\qquad k\\neq0\\end{aligned}',
      note:'Integrate, put in the limits and use $f_0T_0=1$. Since $e^{j2\\pi k}=1$ for an integer $k$, the integral is $0$. For $k=0$ it is $1$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Multiply by $e^{-j2\\pi mf_0t}$ and integrate', tex:'\\begin{aligned}\\frac{1}{T_0}\\int_{\\alpha}^{\\alpha+T_0}x(t)\\,e^{-j2\\pi mf_0t}\\,\\mathrm{d}t&=\\sum_{n=-\\infty}^{\\infty}x_n\\,\\frac{1}{T_0}\\int_{\\alpha}^{\\alpha+T_0}e^{j2\\pi(n-m)f_0t}\\,\\mathrm{d}t\\\\&=x_m\\end{aligned}',
        note:'Put in the series for $x(t)$ and swap the sum and the integral. By Step 1 with $k=n-m$, only the term $n=m$ is left.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$f_0=250$ Hz and $T_0=4$ ms.<div class="nsep"></div>What is $\\frac{1}{T_0}\\int_0^{T_0}e^{j2\\pi\\,3f_0t}\\,\\mathrm{d}t$?',
        ask:{key:'m1-fs-b', choices:['$0$','$1$','$3$'], answer:0,
          why:'Over one period the exponential turns $3$ whole times, so its average is $0$. That is Step 1 with $k=3$.'}}]}
  ]}
]},

{ id:'m1-ex-fs', module:'M1', nav:'Worked example · a pulse train (1/2)', title:'Worked example: the series of a pulse train (1/2)',
  objective:'Set up the Fourier-series coefficient of a rectangular pulse train and evaluate the integral over the pulse.',
  keywords:'worked example fourier series rectangular pulse train coefficient integral over the pulse sinc set up',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: The Series of a Pulse Train (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:keyless(figExFs),
      caption:'The dashed guide is $\\tfrac14\\operatorname{sinc}(f\\tau)$, with $\\tau=1$ ms and $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. The lines will sit at the harmonics of $f_0=250$ Hz.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$x(t)$ has period $T_0=4$ ms. On $|t|<2$ ms it is $1$ for $|t|<0.5$ ms and $0$ elsewhere.<div class="nsep"></div>Find $x_n$ and sketch the lines. What is $x_0$?',
      ask:{key:'m1-ex-fs', choices:['$\\tfrac14$','$\\tfrac12$','$1$'], answer:0,
        why:'$x_0$ is the average: the train is $1$ for $1$ ms of every $4$ ms.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Integrate over the pulse', tex:'\\begin{aligned}x_n&=\\frac{1}{T_0}\\int_{-\\tau/2}^{\\tau/2}e^{-j2\\pi nf_0t}\\,\\mathrm{d}t\\\\&=\\frac{1}{T_0}\\cdot\\frac{e^{-j\\pi nf_0\\tau}-e^{j\\pi nf_0\\tau}}{-j2\\pi nf_0}\\end{aligned}',
        note:'Take the period $|t|<T_0/2$. The train is $1$ only on the pulse, of width $\\tau=1$ ms, so the limits shrink to $\\pm\\tau/2$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Simplify to a sinc', tex:'\\begin{aligned}x_n&=\\frac{1}{T_0}\\cdot\\frac{\\sin(\\pi nf_0\\tau)}{\\pi nf_0}\\\\&=\\frac{\\tau}{T_0}\\operatorname{sinc}(nf_0\\tau)\\end{aligned}',
        note:'Use $e^{-j\\theta}-e^{j\\theta}=-2j\\sin\\theta$. Then multiply top and bottom by $\\tau$.'}]}
  ]}
]},

{ id:'m1-ex-fs-b', module:'M1', nav:'Worked example · a pulse train (2/2)', title:'Worked example: the series of a pulse train (2/2)',
  objective:'Put the numbers of the pulse train into its coefficient formula, read the lines and check the average.',
  keywords:'worked example fourier series rectangular pulse train sinc n over 4 line spectrum missing harmonics sketch check average',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: The Series of a Pulse Train (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, sketch:{label:'Sketch the lines $x_n$ on the axes, then check them.'}, svg:figExFs,
      caption:'The dashed guide is $\\tfrac14\\operatorname{sinc}(f\\tau)$, with $\\tau=1$ ms and $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. Draw the lines at the harmonics of $f_0=250$ Hz.'}
  ], right:[
    {t:'eq', label:'Step 3 · Put in the numbers', tex:'\\begin{aligned}x_n&=\\frac{\\tau}{T_0}\\operatorname{sinc}(nf_0\\tau)\\\\&=\\tfrac14\\operatorname{sinc}(n/4)\\end{aligned}',
      note:'$\\tau/T_0=1/4$ and $nf_0\\tau=n\\times250\\times10^{-3}=n/4$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Read the lines', tex:'\\begin{aligned}x_0&=\\tfrac14\\operatorname{sinc}(0)=0.25\\\\x_{\\pm1}&=\\tfrac14\\operatorname{sinc}(\\tfrac14)=0.225\\\\x_{\\pm4}&=\\tfrac14\\operatorname{sinc}(1)=0\\end{aligned}',
        note:'$\\operatorname{sinc}(0)=1$ is the limit of $\\sin(\\pi x)/(\\pi x)$. The sinc is $0$ at every nonzero integer, so $x_{\\pm4}=x_{\\pm8}=0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$x_n=\\tfrac14\\operatorname{sinc}(n/4)$: lines every $250$ Hz under the guide, with every fourth line missing.<div class="nsep"></div>Check: $x_0=\\tfrac14$, the average of the train.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Dropping the $1/T_0$. The integral alone gives $x_0=1$ ms, not the average $\\tfrac14$.'}]}
  ]}
]},

{ id:'m1-fs-lti', module:'M1', nav:'A periodic signal through an LTI system (1/2)', title:'A periodic signal through an LTI system (1/2)',
  objective:'Derive the response of an LTI system to a complex exponential, and from it the output for a periodic input.',
  keywords:'periodic input lti system frequency response complex exponential eigenfunction convolution harmonics scaled',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier series'},
  {t:'title', text:'A Periodic Signal through an LTI System (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['input and $H(f)$','output']}, svg:figFsLti,
      caption:'Step through: the lines of the $4$ ms pulse train under an ideal lowpass filter of cutoff $600$ Hz, then the lines that come out.'}
  ], right:[
    {t:'eq', label:'Step 1 · An exponential at the input', tex:'\\begin{aligned}y(t)&=\\int_{-\\infty}^{\\infty}h(\\tau)\\,e^{j2\\pi f(t-\\tau)}\\,\\mathrm{d}\\tau\\\\&=e^{j2\\pi ft}\\int_{-\\infty}^{\\infty}h(\\tau)\\,e^{-j2\\pi f\\tau}\\,\\mathrm{d}\\tau\\\\&=H(f)\\,e^{j2\\pi ft}\\end{aligned}',
      note:'Write the convolution with $h$ first. $e^{j2\\pi ft}$ does not depend on $\\tau$, so it leaves the integral. $H(f)$ is the <b>frequency response</b>.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Each harmonic is scaled', tex:'y(t)=\\sum_{n=-\\infty}^{\\infty}x_n\\,H(nf_0)\\,e^{j2\\pi nf_0t}',
        note:'The input is a sum of exponentials, and the system is linear. So each harmonic is scaled by $H(nf_0)$, and $y_n=x_nH(nf_0)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The same train goes through an ideal lowpass filter of cutoff $900$ Hz.<div class="nsep"></div>How many lines, at positive and negative frequencies, come out?',
        ask:{key:'m1-fs-lti', choices:['$4$','$7$','$8$'], answer:1,
          why:'$|n|\\cdot250<900$ for $|n|\\le3$, and $x_3\\ne0$: the lines $n=0,\\pm1,\\pm2,\\pm3$.'}}]}
  ]}
]},

{ id:'m1-fs-lti-b', module:'M1', nav:'A periodic signal through an LTI system (2/2)', title:'A periodic signal through an LTI system (2/2)',
  objective:'Pass the pulse train through an ideal lowpass filter and write the output as a sum of cosines.',
  keywords:'pulse train ideal lowpass filter 600 hz lines inside the band cosines output coefficients 0.450 0.318',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier series'},
  {t:'title', text:'A Periodic Signal through an LTI System (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['input and $H(f)$','output']}, svg:figFsLti,
      caption:'Step through: the lines $x_n=\\tfrac14\\operatorname{sinc}(n/4)$ under the filter, then the five lines that come out.'}
  ], right:[
    {t:'eq', label:'Step 3 · Keep the lines in the band', tex:'\\begin{aligned}y(t)&=\\sum_{n=-2}^{2}x_n\\,e^{j2\\pi n\\,250\\,t}\\\\&=x_0+2x_1\\cos(2\\pi\\,250\\,t)+2x_2\\cos(2\\pi\\,500\\,t)\\end{aligned}',
      note:'$H(nf_0)=1$ where $|n|\\cdot250<600$, that is $|n|\\le2$, and $0$ elsewhere. The train is real and even, so $x_{-n}=x_n$ and each pair makes a cosine.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Put in the coefficients', tex:'\\begin{aligned}2x_1&=\\tfrac12\\operatorname{sinc}(\\tfrac14)=0.450\\\\2x_2&=\\tfrac12\\operatorname{sinc}(\\tfrac12)=0.318\\\\y(t)&=0.25+0.450\\cos(2\\pi\\,250\\,t)+0.318\\cos(2\\pi\\,500\\,t)\\end{aligned}',
        note:'Here $x_n=\\tfrac14\\operatorname{sinc}(n/4)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$, and $x_0=0.25$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The cutoff is lowered to $400$ Hz.<div class="nsep"></div>What is the output?',
        ask:{key:'m1-fs-lti-b', choices:['$0.25+0.450\\cos(2\\pi\\,250\\,t)$','$0.25$','$0.450\\cos(2\\pi\\,250\\,t)$'], answer:0,
          why:'Only $|n|\\cdot250<400$, that is $n=0,\\pm1$, passes. The average $0.25$ passes too.'}}]}
  ]}
]},

REAL_FS,

{ id:'m1-lab-fs', module:'M1', nav:'Laboratory {lab} · Fourier series', title:'Laboratory {lab} · Fourier series',
  objective:'Add harmonics one by one and watch the partial sum approach a periodic signal.',
  keywords:'laboratory fourier series partial sum harmonics pulse train duty triangle sawtooth gibbs overshoot line spectrum interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier series'},
  {t:'title', text:'Laboratory {lab} · Fourier series'},
  {t:'lede', text:'Choose a signal and the number of harmonics $N$. The partial sum uses every $|n|\\le N$.'},
  {t:'lab', id:'F'}
]},

{ id:'m1-code-fs', module:'M1', nav:'Code · Fourier series', title:'Fourier series in code',
  objective:'Compute Fourier-series coefficients numerically, watch the overshoot of partial sums, and filter a pulse train.',
  keywords:'code matlab python program fourier series coefficients numerical integration partial sums gibbs overshoot ideal lowpass filter fft',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier series in code'},
  {t:'title', text:'Fourier series in code'},
  {t:'raw', html:()=>CODEBANK.page('m1-code-fs')}
]},

/* ---------------------------------------------------------------- 1.3 ---- */
{ id:'m1-ft', module:'M1', nav:'The Fourier transform', title:'The Fourier transform',
  objective:'Reach the Fourier transform from the series as the period grows, and read a spectrum by its magnitude and phase.',
  keywords:'fourier transform inverse transform pair series to transform period to infinity continuous spectrum magnitude phase conjugate symmetry real signal area',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier transform'},
  {t:'title', text:'The Fourier Transform'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$T_0=2$ ms','$T_0=4$ ms','$T_0=8$ ms','$T_0\\to\\infty$']}, svg:figFt,
      caption:'Step through a train of $1$ ms pulses with a growing period. The lines $T_0x_n$ crowd together and fill one curve, $X(f)$.'}
  ], right:[
    {t:'eq', label:'The transform pair', tex:'X(f)=\\int_{-\\infty}^{\\infty}x(t)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t,\\qquad x(t)=\\int_{-\\infty}^{\\infty}X(f)\\,e^{j2\\pi ft}\\,\\mathrm{d}f',
      note:'A signal that never repeats is not limited to harmonics, so its spectrum is a curve, not lines. We write $x(t)\\leftrightarrow X(f)$. With $\\omega=2\\pi f$ this is the transform in $\\omega$, written in hertz.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Magnitude and phase', tex:'\\begin{aligned}X(-f)&=\\int_{-\\infty}^{\\infty}x(t)\\,e^{j2\\pi ft}\\,\\mathrm{d}t\\\\&=X^*(f)\\end{aligned}',
        note:'Write $X(f)=|X(f)|\\,e^{j\\angle X(f)}$. For a real $x(t)$ the integrand at $-f$ is the conjugate of that at $f$. So the magnitude is even and the phase is odd.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$x(t)$ is a pulse of height $3$ V and width $2$ ms.<div class="nsep"></div>What is $X(0)$?',
        ask:{key:'m1-ft', choices:['$1.5$ V·ms','$3$ V·ms','$6$ V·ms'], answer:2,
          why:'$X(0)=\\int x(t)\\,\\mathrm{d}t$, the area of the pulse: $3\\times2=6$ V·ms.'}}]}
  ]}
]},

{ id:'m1-ft-b', module:'M1', nav:'The Fourier transform (derivation)', title:'The Fourier transform (derivation)',
  objective:'Derive the Fourier transform pair from the Fourier series of a signal repeated with a growing period.',
  keywords:'derivation fourier transform from fourier series period to infinity line spacing integral sum riemann sum inverse transform',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier transform'},
  {t:'title', text:'The Fourier Transform (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$T_0=2$ ms','$T_0=4$ ms','$T_0=8$ ms','$T_0\\to\\infty$']}, svg:figFt,
      caption:'Step through: as $T_0$ grows, the lines $T_0x_n$ sit at $nf_0$, closer and closer, on one fixed curve $X(f)$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Scale the coefficients', tex:'\\begin{aligned}T_0\\,x_n&=\\int_{-T_0/2}^{T_0/2}x(t)\\,e^{-j2\\pi nf_0t}\\,\\mathrm{d}t\\\\&=X(nf_0)\\end{aligned}',
      note:'Let $x(t)$ be zero outside a finite interval, and choose $T_0$ so that this interval lies inside $[-T_0/2,T_0/2]$. Repeat $x(t)$ every $T_0$ to get $x_{T_0}(t)$. The integral is then $X(nf_0)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Let the period grow', tex:'\\begin{aligned}x_{T_0}(t)&=\\sum_{n}x_n\\,e^{j2\\pi nf_0t}\\\\&=\\sum_{n}X(nf_0)\\,e^{j2\\pi nf_0t}\\,f_0\\\\&\\to\\int_{-\\infty}^{\\infty}X(f)\\,e^{j2\\pi ft}\\,\\mathrm{d}f\\end{aligned}',
        note:'By Step 1, $x_n=X(nf_0)\\,f_0$. As $T_0\\to\\infty$, $f_0\\to\\mathrm{d}f$, $nf_0\\to f$, and the sum becomes an integral.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The $1$ ms pulses repeat every $T_0=8$ ms.<div class="nsep"></div>How far apart are the lines $T_0x_n$?',
        ask:{key:'m1-ft-b', choices:['$125$ Hz','$250$ Hz','$8$ kHz'], answer:0,
          why:'The lines sit at $nf_0$, and $f_0=1/T_0=1/(8\\ \\text{ms})=125$ Hz.'}}]}
  ]}
]},

{ id:'m1-ex-rect', module:'M1', nav:'Worked example · a pulse (1/2)', title:'Worked example: the transform of a pulse (1/2)',
  objective:'Set up the transform of a rectangular pulse from the definition and evaluate the integral.',
  keywords:'worked example fourier transform rectangular pulse definition limits integral exponential sine',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: The Transform of a Pulse (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:keyless(figExRect),
      caption:'The axes for $X(f)$, with $f$ in kHz. The pulse has height $A=2$ and width $T=1$ ms.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$x(t)=A\\,\\Pi(t/T)$ with $A=2$ and $T=1$ ms.<div class="nsep"></div>Find $X(f)$ and sketch it. Where is its first zero for $f>0$?',
      ask:{key:'m1-ex-rect', choices:['$0.5$ kHz','$1$ kHz','$2$ kHz'], answer:1,
        why:'$X(f)$ is zero where $fT$ is a nonzero integer, first at $f=1/T=1$ kHz.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The definition over the pulse', tex:'\\begin{aligned}X(f)&=\\int_{-T/2}^{T/2}A\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\&=A\\left[\\frac{e^{-j2\\pi ft}}{-j2\\pi f}\\right]_{-T/2}^{T/2}\\end{aligned}',
        note:'The pulse is zero outside $|t|<T/2$, so the limits shrink to the pulse.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Put in the limits', tex:'\\begin{aligned}X(f)&=A\\,\\frac{e^{-j\\pi fT}-e^{j\\pi fT}}{-j2\\pi f}\\\\&=A\\,\\frac{\\sin(\\pi fT)}{\\pi f}\\end{aligned}',
        note:'Use $e^{-j\\theta}-e^{j\\theta}=-2j\\sin\\theta$ with $\\theta=\\pi fT$.'}]}
  ]}
]},

{ id:'m1-ex-rect-b', module:'M1', nav:'Worked example · a pulse (2/2)', title:'Worked example: the transform of a pulse (2/2)',
  objective:'Write the transform of a pulse as a sinc, find its value at zero frequency and its zeros, and check the area.',
  keywords:'worked example fourier transform rectangular pulse sinc zero crossings l hopital area sketch check',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: The Transform of a Pulse (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, sketch:{label:'Sketch $X(f)$ on the axes, then check it.'}, svg:figExRect,
      caption:'Draw $X(f)$ for $A=2$ and $T=1$ ms: its height at $f=0$ and where it crosses zero. Then show the answer.'}
  ], right:[
    {t:'eq', label:'Step 3 · Write it as a sinc', tex:'\\begin{aligned}X(f)&=AT\\,\\frac{\\sin(\\pi fT)}{\\pi fT}\\\\&=AT\\operatorname{sinc}(fT)\\end{aligned}',
      note:'Multiply top and bottom by $T$. Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Height and zeros', tex:'\\begin{aligned}X(0)&=AT\\operatorname{sinc}(0)=AT=2\\ \\text{ms}\\\\X(f)&=0\\quad\\text{at}\\quad f=\\tfrac{k}{T}=k\\ \\text{kHz},\\ k\\neq0\\end{aligned}',
        note:'$\\operatorname{sinc}(0)=1$ by L\'Hôpital\'s rule. $\\sin(\\pi fT)=0$ where $fT$ is an integer, and $f=0$ is excluded.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'$X(0)=\\int x(t)\\,\\mathrm{d}t$ is the area of the pulse, $A\\times T=2\\times1=2$ ms.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Writing $\\sin(fT)/f$ and losing the $\\pi$. The zeros are at $f=k/T$, not at $k\\pi/T$.'}]}
  ]}
]},

{ id:'m1-ex-exp', module:'M1', nav:'Worked example · a decaying exponential (1/2)', title:'Worked example: a decaying exponential (1/2)',
  objective:'Find the transform of a one-sided exponential from the definition.',
  keywords:'worked example fourier transform one sided exponential decaying step integral limits convergence',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: A Decaying Exponential (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figExExp,
      caption:'The magnitude and the phase of $X(f)$ for $a=2\\ \\text{s}^{-1}$. The dotted line is $|X(0)|/\\sqrt2$, reached at $f=a/(2\\pi)$.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$x(t)=e^{-at}u_{-1}(t)$ with $a=2\\ \\text{s}^{-1}$.<div class="nsep"></div>Find $X(f)$, $|X(f)|$ and $\\angle X(f)$. What is $|X(0)|$?',
      ask:{key:'m1-ex-exp', choices:['$0.5$ s','$1$ s','$2$ s'], answer:0,
        why:'$X(0)=1/a=0.5$ s, the area under $e^{-2t}$ for $t\\ge0$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Cut the integral at zero', tex:'\\begin{aligned}X(f)&=\\int_{-\\infty}^{\\infty}e^{-at}u_{-1}(t)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\&=\\int_{0}^{\\infty}e^{-(a+j2\\pi f)t}\\,\\mathrm{d}t\\end{aligned}',
        note:'The step is $0$ for $t<0$ and $1$ after. The two exponentials combine into one.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Integrate', tex:'\\begin{aligned}X(f)&=\\left[\\frac{e^{-(a+j2\\pi f)t}}{-(a+j2\\pi f)}\\right]_{0}^{\\infty}\\\\&=\\frac{0-1}{-(a+j2\\pi f)}\\\\&=\\frac{1}{a+j2\\pi f}\\end{aligned}',
        note:'At the upper limit $|e^{-(a+j2\\pi f)t}|=e^{-at}\\to0$, because $a>0$.'}]}
  ]}
]},

{ id:'m1-ex-exp-b', module:'M1', nav:'Worked example · a decaying exponential (2/2)', title:'Worked example: a decaying exponential (2/2)',
  objective:'Find the magnitude and the phase of the transform of a one-sided exponential and check them.',
  keywords:'worked example fourier transform one sided exponential magnitude phase arctangent half power check',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: A Decaying Exponential (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figExExp,
      caption:'The magnitude and the phase of $X(f)$ for $a=2\\ \\text{s}^{-1}$. The dotted line is $|X(0)|/\\sqrt2$, reached at $f=a/(2\\pi)=0.318$ Hz.'}
  ], right:[
    {t:'eq', label:'Step 3 · The magnitude', tex:'\\begin{aligned}|X(f)|&=\\frac{1}{|a+j2\\pi f|}\\\\&=\\frac{1}{\\sqrt{a^2+4\\pi^2f^2}}\\end{aligned}',
      note:'The magnitude of a quotient is the quotient of the magnitudes.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The phase', tex:'\\begin{aligned}\\angle X(f)&=\\angle1-\\angle(a+j2\\pi f)\\\\&=-\\tan^{-1}\\!\\frac{2\\pi f}{a}\\end{aligned}',
        note:'The angle of a quotient is the difference of the angles. $a+j2\\pi f$ has a positive real part, so its angle is $\\tan^{-1}(2\\pi f/a)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'$|X(0)|=1/a=0.5$ s. At $f=a/(2\\pi)$ the magnitude is $|X(0)|/\\sqrt2$ and the phase is $-45^\\circ$. The phase is odd in $f$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Dropping the step and integrating from $-\\infty$. Then $e^{-at}$ grows without bound for $t<0$ and the integral does not exist.'}]}
  ]}
]},

{ id:'m1-ex-sgn', module:'M1', nav:'Worked example · the sign function (1/2)', title:'Worked example: the sign function (1/2)',
  objective:'Write the sign function as a limit of two exponentials and transform each of them.',
  keywords:'worked example fourier transform sign signum function limit exponentials not absolutely integrable time reversal',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: The Sign Function (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figExSgn,
      caption:'The magnitude $1/(\\pi|f|)$ and the phase of $X(f)=1/(j\\pi f)$. The phase is $-90^\\circ$ for $f>0$ and $+90^\\circ$ for $f<0$.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$x(t)=\\operatorname{sgn}(t)$, which is not absolutely integrable.<div class="nsep"></div>Find $X(f)$ as a limit. What is $\\angle X(f)$ at $f=2$ Hz?',
      ask:{key:'m1-ex-sgn', choices:['$+90^\\circ$','$0^\\circ$','$-90^\\circ$'], answer:2,
        why:'$X(2)=1/(j2\\pi)=-j/(2\\pi)$, a negative imaginary number.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · A limit of two exponentials', tex:'\\operatorname{sgn}(t)=\\lim_{a\\to0}\\big[e^{-at}u_{-1}(t)-e^{at}u_{-1}(-t)\\big]',
        note:'For $a>0$ both terms have finite area, so each has a transform. As $a\\to0$ they tend to $+1$ for $t>0$ and $-1$ for $t<0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Transform the second term', tex:'\\begin{aligned}\\int_{-\\infty}^{0}e^{at}e^{-j2\\pi ft}\\,\\mathrm{d}t&=\\left[\\frac{e^{(a-j2\\pi f)t}}{a-j2\\pi f}\\right]_{-\\infty}^{0}\\\\&=\\frac{1}{a-j2\\pi f}\\end{aligned}',
        note:'The first term has the transform $1/(a+j2\\pi f)$ of the last example. At $t\\to-\\infty$, $e^{at}\\to0$.'}]}
  ]}
]},

{ id:'m1-ex-sgn-b', module:'M1', nav:'Worked example · the sign function (2/2)', title:'Worked example: the sign function (2/2)',
  objective:'Take the limit of the two transforms to find the transform of the sign function, with its magnitude and phase.',
  keywords:'worked example fourier transform sign signum function common denominator limit magnitude phase 90 degrees check',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: The Sign Function (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figExSgn,
      caption:'The magnitude $1/(\\pi|f|)$ and the phase of $X(f)=1/(j\\pi f)$. The phase is $-90^\\circ$ for $f>0$ and $+90^\\circ$ for $f<0$.'}
  ], right:[
    {t:'eq', label:'Step 3 · Subtract and take the limit', tex:'\\begin{aligned}X(f)&=\\lim_{a\\to0}\\left[\\frac{1}{a+j2\\pi f}-\\frac{1}{a-j2\\pi f}\\right]\\\\&=\\lim_{a\\to0}\\frac{-j4\\pi f}{a^2+4\\pi^2f^2}\\\\&=\\frac{-j}{\\pi f}=\\frac{1}{j\\pi f}\\end{aligned}',
      note:'Put both terms over the common denominator $(a+j2\\pi f)(a-j2\\pi f)=a^2+4\\pi^2f^2$. Then set $a=0$, for $f\\neq0$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Magnitude and phase', tex:'|X(f)|=\\frac{1}{\\pi|f|},\\qquad\\angle X(f)=\\begin{cases}-90^\\circ,&f>0\\\\+90^\\circ,&f<0\\end{cases}',
        note:'$X(f)=-j/(\\pi f)$ is purely imaginary. It is negative for $f>0$ and positive for $f<0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'$X(-f)=X^*(f)$, as for every real signal. $|X(2)|=1/(2\\pi)$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Putting $\\operatorname{sgn}(t)$ into the definition directly. That integral does not converge, so the limit is needed.'}]}
  ]}
]},

{ id:'m1-ft-props', module:'M1', nav:'Properties of the transform', title:'Properties of the Fourier transform',
  objective:'Collect the thirteen properties of the Fourier transform that the course uses.',
  keywords:'properties fourier transform linearity scaling duality time shift frequency shift area differentiation integration conjugate multiplication convolution rayleigh parseval table',
  budget:'a reference slide: the property table as two cards, with no figure',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier transform'},
  {t:'title', text:'Properties of the Fourier Transform'},
  {t:'lede', text:'Each line holds for any pair $x(t)\\leftrightarrow X(f)$. The six in bold are the ones the course uses most.'},
  {t:'cols', ratio:'c-6-6', fill:true, left:[
    {t:'stack', style:'--ts:1.3', items:[{t:'note', kind:'def', head:'Properties 1 to 7', html:'<ol class="steps"><li>Linearity: $ax_1(t)+bx_2(t)\\leftrightarrow aX_1(f)+bX_2(f)$</li><li>Time scaling: $x(at)\\leftrightarrow\\frac{1}{|a|}X\\big(\\frac fa\\big)$</li><li><b>Duality</b>: $X(t)\\leftrightarrow x(-f)$</li><li><b>Time shift</b>: $x(t-t_0)\\leftrightarrow X(f)\\,e^{-j2\\pi ft_0}$</li><li><b>Frequency shift</b>: $e^{j2\\pi f_ct}x(t)\\leftrightarrow X(f-f_c)$</li><li>Area under $x$: $\\int_{-\\infty}^{\\infty}x(t)\\,\\mathrm{d}t=X(0)$</li><li>Area under $X$: $x(0)=\\int_{-\\infty}^{\\infty}X(f)\\,\\mathrm{d}f$</li></ol>'}]}
  ], right:[
    {t:'stack', style:'--ts:1.3', items:[{t:'note', kind:'warn', head:'Properties 8 to 13', html:'<ol class="steps" style="counter-reset:st 7"><li>Differentiation: $\\frac{\\mathrm{d}}{\\mathrm{d}t}x(t)\\leftrightarrow j2\\pi f\\,X(f)$</li><li>Integration: $\\int_{-\\infty}^{t}x(\\tau)\\,\\mathrm{d}\\tau\\leftrightarrow\\frac{X(f)}{j2\\pi f}+\\frac{X(0)}{2}\\delta(f)$</li><li>Conjugate: $x^*(t)\\leftrightarrow X^*(-f)$</li><li><b>Multiplication</b>: $x_1(t)\\,x_2(t)\\leftrightarrow X_1(f)*X_2(f)$</li><li><b>Convolution</b>: $x_1(t)*x_2(t)\\leftrightarrow X_1(f)\\,X_2(f)$</li><li><b>Rayleigh</b>: $\\int_{-\\infty}^{\\infty}|x(t)|^2\\,\\mathrm{d}t=\\int_{-\\infty}^{\\infty}|X(f)|^2\\,\\mathrm{d}f$</li></ol>'}]}
  ]}
]},

{ id:'m1-ft-shift', module:'M1', nav:'Shifts and duality', title:'Shifts and duality',
  objective:'Use the time shift, the frequency shift and duality to find new transform pairs from known ones.',
  keywords:'time shift linear phase frequency shift modulation complex exponential duality pair read backwards sinc pulse',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier transform'},
  {t:'title', text:'Shifts and Duality'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$\\Pi(t)$','delayed','times $e^{j2\\pi4t}$']}, svg:figShiftFt,
      caption:'Step through $|X(f)|$ of $\\Pi(t)$ with $t$ in ms, then after a delay, then after multiplying by $e^{j2\\pi4t}$, which moves it to $4$ kHz.'}
  ], right:[
    {t:'eq', label:'Two shifts', tex:'x(t-t_0)\\leftrightarrow X(f)\\,e^{-j2\\pi ft_0},\\qquad e^{j2\\pi f_ct}x(t)\\leftrightarrow X(f-f_c)',
      note:'A delay keeps $|X(f)|$ and adds the phase $-2\\pi ft_0$, a straight line in $f$. A complex exponential moves the whole spectrum by $f_c$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Duality', tex:'\\begin{aligned}x(-f)&=\\int_{-\\infty}^{\\infty}X(u)\\,e^{-j2\\pi fu}\\,\\mathrm{d}u\\\\&=\\mathcal{F}[X(t)]\\end{aligned}',
        note:'Write the inverse transform $x(t)=\\int X(u)\\,e^{j2\\pi ut}\\,\\mathrm{d}u$ at $t=-f$. So $X(t)\\leftrightarrow x(-f)$, and $\\Pi(t)\\leftrightarrow\\operatorname{sinc}(f)$ gives $\\operatorname{sinc}(t)\\leftrightarrow\\Pi(f)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The pulse $\\Pi(t)$ is delayed by $2$ ms.<div class="nsep"></div>Which part of its transform changes?',
        ask:{key:'m1-ft-shift', choices:['the magnitude','the phase','both'], answer:1,
          why:'The factor $e^{-j2\\pi ft_0}$ has magnitude $1$, so only the phase changes.'}}]}
  ]}
]},

{ id:'m1-ft-shift-b', module:'M1', nav:'Time and frequency shifts (derivation)', title:'Time and frequency shifts (derivation)',
  objective:'Derive the time-shift and frequency-shift properties from the definition of the transform.',
  keywords:'derivation time shift substitution linear phase frequency shift modulation complex exponential',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier transform'},
  {t:'title', text:'Time and Frequency Shifts (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$\\Pi(t)$','delayed','times $e^{j2\\pi4t}$']}, svg:figShiftFt,
      caption:'Step through $|X(f)|$ of $\\Pi(t)$ with $t$ in ms: a delay leaves it as it is, and $e^{j2\\pi4t}$ moves it to $4$ kHz.'}
  ], right:[
    {t:'eq', label:'Step 1 · Time shift', tex:'\\begin{aligned}\\mathcal{F}[x(t-t_0)]&=\\int_{-\\infty}^{\\infty}x(t-t_0)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\&=\\int_{-\\infty}^{\\infty}x(u)\\,e^{-j2\\pi f(u+t_0)}\\,\\mathrm{d}u\\\\&=e^{-j2\\pi ft_0}X(f)\\end{aligned}',
      note:'Substitute $u=t-t_0$. The limits stay $\\pm\\infty$, and $e^{-j2\\pi ft_0}$ leaves the integral.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Frequency shift', tex:'\\begin{aligned}\\mathcal{F}[e^{j2\\pi f_ct}x(t)]&=\\int_{-\\infty}^{\\infty}x(t)\\,e^{-j2\\pi(f-f_c)t}\\,\\mathrm{d}t\\\\&=X(f-f_c)\\end{aligned}',
        note:'Join the two exponentials. The integral is the definition with $f-f_c$ in place of $f$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$\\Pi(t)$, $t$ in ms, is delayed by $t_0=0.25$ ms.<div class="nsep"></div>What is the phase added at $f=0.5$ kHz?',
        ask:{key:'m1-ft-shift-b', choices:['$-45^\\circ$','$-90^\\circ$','$-180^\\circ$'], answer:0,
          why:'$-2\\pi ft_0=-2\\pi\\times0.5\\times0.25=-\\pi/4$, that is $-45^\\circ$.'}}]}
  ]}
]},

{ id:'m1-ex-dual', module:'M1', nav:'Worked example · a flat band (1/2)', title:'Worked example: the signal of a flat band (1/2)',
  objective:'Set up the inverse transform of a spectrum that is flat over a band, and evaluate the integral.',
  keywords:'worked example inverse fourier transform flat band ideal lowpass rectangular spectrum integral limits',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: The Signal of a Flat Band (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:keyless(figExDual),
      caption:'The axes for $g(t)$, with $t$ in ms. The band is $|f|<W$ with $W=1$ kHz.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$G(f)=\\frac{A}{2W}$ for $|f|<W$ and $0$ elsewhere, with $A=1$ and $W=1$ kHz.<div class="nsep"></div>Find $g(t)$. Where is its first zero for $t>0$?',
      ask:{key:'m1-ex-dual', choices:['$0.5$ ms','$1$ ms','$2$ ms'], answer:0,
        why:'$g(t)=A\\operatorname{sinc}(2Wt)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$, is zero where $2Wt=1$, at $t=1/(2W)=0.5$ ms.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The inverse transform over the band', tex:'\\begin{aligned}g(t)&=\\int_{-W}^{W}\\frac{A}{2W}\\,e^{j2\\pi ft}\\,\\mathrm{d}f\\\\&=\\frac{A}{2W}\\left[\\frac{e^{j2\\pi ft}}{j2\\pi t}\\right]_{-W}^{W}\\end{aligned}',
        note:'$G(f)$ is zero outside $|f|<W$, so only the band adds to the integral. The variable of integration is $f$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Put in the limits', tex:'\\begin{aligned}g(t)&=\\frac{A}{2W}\\cdot\\frac{e^{j2\\pi Wt}-e^{-j2\\pi Wt}}{j2\\pi t}\\\\&=\\frac{A}{2W}\\cdot\\frac{\\sin(2\\pi Wt)}{\\pi t}\\\\&=A\\,\\frac{\\sin(2\\pi Wt)}{2\\pi Wt}\\end{aligned}',
        note:'Use $e^{j\\theta}-e^{-j\\theta}=2j\\sin\\theta$. Then join $2W$ and $\\pi t$ in the denominator.'}]}
  ]}
]},

{ id:'m1-ex-dual-b', module:'M1', nav:'Worked example · a flat band (2/2)', title:'Worked example: the signal of a flat band (2/2)',
  objective:'Write the signal of a flat band as a sinc, find its peak and zeros, and check the peak against the area of the band.',
  keywords:'worked example inverse fourier transform flat band sinc pulse zero crossings peak duality sketch check',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: The Signal of a Flat Band (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, sketch:{label:'Sketch $g(t)$ on the axes, then check it.'}, svg:figExDual,
      caption:'Draw $g(t)$ for $A=1$ and $W=1$ kHz: its peak and its zero crossings. Then show the answer.'}
  ], right:[
    {t:'eq', label:'Step 3 · Write it as a sinc', tex:'g(t)=A\\operatorname{sinc}(2Wt)',
      note:'Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$, with $x=2Wt$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Peak and zeros', tex:'\\begin{aligned}g(0)&=A\\operatorname{sinc}(0)=A=1\\\\g(t)&=0\\quad\\text{at}\\quad t=\\tfrac{k}{2W}=0.5k\\ \\text{ms},\\ k\\neq0\\end{aligned}',
        note:'$\\operatorname{sinc}(0)=1$. $\\sin(2\\pi Wt)=0$ where $2Wt$ is a nonzero integer.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'$g(0)=\\int G(f)\\,\\mathrm{d}f$ is the area of the band: $\\tfrac{A}{2W}\\cdot2W=A=1$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Putting the first zero at $1/W$. The zeros of $\\operatorname{sinc}(2Wt)$ are at $t=k/(2W)$.'}]}
  ]}
]},

{ id:'m1-ex-mod', module:'M1', nav:'Worked example · a pulse on a carrier (1/2)', title:'Worked example: a pulse on a carrier (1/2)',
  objective:'Transform the carrier and use the multiplication property to write the spectrum of a pulse on a carrier.',
  keywords:'worked example multiplication property convolution with impulses cosine carrier transform sifting half copies',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: A Pulse on a Carrier (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:keyless(figExMod),
      caption:'The dashed curve is $|X(f)|=T|\\operatorname{sinc}(fT)|$ of the $1$ ms pulse, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$g(t)=x(t)\\cos(2\\pi f_ct)$ with $x(t)=\\Pi(t/T)$, $T=1$ ms and $f_c=5$ kHz.<div class="nsep"></div>Find and sketch $|G(f)|$. What is its value at $f=f_c$?',
      ask:{key:'m1-ex-mod', choices:['$0.25$ ms','$0.5$ ms','$1$ ms'], answer:1,
        why:'Each copy is $\\tfrac12X(f\\mp f_c)$, and $X(0)=T=1$ ms.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Write the carrier as exponentials', tex:'\\begin{aligned}g(t)&=x(t)\\cos(2\\pi f_ct)\\\\&=\\tfrac12x(t)\\,e^{j2\\pi f_ct}+\\tfrac12x(t)\\,e^{-j2\\pi f_ct}\\end{aligned}',
        note:'Euler\'s formula splits $\\cos(2\\pi f_ct)$ into two exponentials, each of weight $\\tfrac12$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Shift each term', tex:'G(f)=\\tfrac12X(f-f_c)+\\tfrac12X(f+f_c)',
        note:'By the frequency-shift property, $e^{j2\\pi f_ct}x(t)\\leftrightarrow X(f-f_c)$. The second term moves $X(f)$ to $-f_c$ in the same way.'}]}
  ]}
]},

{ id:'m1-ex-mod-b', module:'M1', nav:'Worked example · a pulse on a carrier (2/2)', title:'Worked example: a pulse on a carrier (2/2)',
  objective:'Put the transform of the pulse into the two copies, find the spectrum at the carrier and check it.',
  keywords:'worked example modulated pulse spectrum two sinc copies value at carrier sketch check half height',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: A Pulse on a Carrier (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, sketch:{label:'Sketch $|G(f)|$ on the axes, then check it.'}, svg:figExMod,
      caption:'The dashed curve is $|X(f)|$ of the $1$ ms pulse. Draw $|G(f)|$ for $f_c=5$ kHz, then show the answer.'}
  ], right:[
    {t:'eq', label:'Step 3 · Put in the pulse', tex:'G(f)=\\tfrac T2\\big[\\operatorname{sinc}\\big((f-f_c)T\\big)+\\operatorname{sinc}\\big((f+f_c)T\\big)\\big]',
      note:'The pulse has $X(f)=T\\operatorname{sinc}(fT)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The value at the carrier', tex:'\\begin{aligned}G(f_c)&=\\tfrac T2\\big[\\operatorname{sinc}(0)+\\operatorname{sinc}(2f_cT)\\big]\\\\&=\\tfrac T2\\big[1+\\operatorname{sinc}(10)\\big]\\\\&=\\tfrac T2=0.5\\ \\text{ms}\\end{aligned}',
        note:'$2f_cT=2\\times5\\times1=10$, a nonzero integer, so $\\operatorname{sinc}(10)=0$. The value at $-f_c$ is the same. The tail of the other copy moves the true maximum slightly, to $0.5008$ ms near $\\pm5.03$ kHz.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'The area under $G(f)$ is $g(0)$. Each copy has area $\\tfrac T2\\cdot\\tfrac1T=\\tfrac12$, so the area is $1$. Also $g(0)=x(0)\\cos0=1$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Leaving out the $\\tfrac12$. Each copy has half the height of $X(f)$.'}]}
  ]}
]},

{ id:'m1-ft-conv', module:'M1', nav:'Convolution and multiplication', title:'Convolution and multiplication',
  objective:'Use the convolution and multiplication properties, and write an LTI system as a product of spectra.',
  keywords:'convolution property multiplication property lti system frequency response output spectrum product triangle sinc squared filter',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier transform'},
  {t:'title', text:'Convolution and Multiplication'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, frames:{labels:['$\\Pi$ and its transform','$\\Pi*\\Pi$ and its transform']}, svg:figFtConv,
      caption:'Step through: $\\Pi(t)$ over $\\operatorname{sinc}(f)$, then $\\Pi*\\Pi=\\Lambda$ over $\\operatorname{sinc}^2(f)$. Convolving the pulses squares the spectrum.'}
  ], right:[
    {t:'eq', label:'Two properties', tex:'x_1(t)*x_2(t)\\leftrightarrow X_1(f)\\,X_2(f),\\qquad x_1(t)\\,x_2(t)\\leftrightarrow X_1(f)*X_2(f)',
      note:'Convolution in one domain is multiplication in the other. So $\\Lambda(t)\\leftrightarrow\\operatorname{sinc}^2(f)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'An LTI system in frequency', tex:'y(t)=x(t)*h(t)\\quad\\Longrightarrow\\quad Y(f)=X(f)\\,H(f)',
        note:'Filtering is multiplication by $H(f)$, the transform of $h(t)$. A frequency where $H(f)=0$ is missing from the output.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$X(f)$ fills $|f|<1$ kHz. The system has $H(f)=\\Pi(f/1000)$, $f$ in Hz.<div class="nsep"></div>What band does $Y(f)$ fill?',
        ask:{key:'m1-ft-conv', choices:['$|f|<500$ Hz','$|f|<1$ kHz','$|f|<1.5$ kHz'], answer:0,
          why:'$\\Pi(f/1000)$ is zero for $|f|>500$ Hz, so the product $X(f)H(f)$ is too.'}}]}
  ]}
]},

{ id:'m1-ft-conv-b', module:'M1', nav:'Convolution and multiplication (derivation)', title:'Convolution and multiplication (derivation)',
  objective:'Derive the convolution property of the Fourier transform from the definition, by swapping the order of integration.',
  keywords:'derivation convolution property swap order of integration time shift product of transforms triangle sinc squared',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier transform'},
  {t:'title', text:'Convolution and Multiplication (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, frames:{labels:['$\\Pi$ and its transform','$\\Pi*\\Pi$ and its transform']}, svg:figFtConv,
      caption:'Step through: $\\Pi(t)$ over $\\operatorname{sinc}(f)$, then $\\Pi*\\Pi=\\Lambda$ over $\\operatorname{sinc}^2(f)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Transform the convolution', tex:'\\begin{aligned}\\mathcal{F}[x_1*x_2]&=\\int_{-\\infty}^{\\infty}\\Big[\\int_{-\\infty}^{\\infty}x_1(\\tau)\\,x_2(t-\\tau)\\,\\mathrm{d}\\tau\\Big]e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\&=\\int_{-\\infty}^{\\infty}x_1(\\tau)\\Big[\\int_{-\\infty}^{\\infty}x_2(t-\\tau)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\Big]\\mathrm{d}\\tau\\end{aligned}',
      note:'Put the convolution integral into the definition. Then swap the order of integration.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The inner integral is a time shift', tex:'\\begin{aligned}\\mathcal{F}[x_1*x_2]&=\\int_{-\\infty}^{\\infty}x_1(\\tau)\\,e^{-j2\\pi f\\tau}X_2(f)\\,\\mathrm{d}\\tau\\\\&=X_1(f)\\,X_2(f)\\end{aligned}',
        note:'The inner integral is the transform of $x_2$ delayed by $\\tau$, that is $e^{-j2\\pi f\\tau}X_2(f)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$\\Lambda(t)=\\Pi(t)*\\Pi(t)$ and $\\Pi(t)\\leftrightarrow\\operatorname{sinc}(f)$.<div class="nsep"></div>What is the transform of $\\Lambda(t)$ at $f=0.5$?',
        ask:{key:'m1-ft-conv-b', choices:['$0.637$','$0.405$','$0.5$'], answer:1,
          why:'The transform is $\\operatorname{sinc}^2(f)$, and $\\operatorname{sinc}^2(0.5)=(2/\\pi)^2=0.405$.'}}]}
  ]}
]},

{ id:'m1-ft-conv-c', module:'M1', nav:'The product property (derivation)', title:'The product property (derivation)',
  objective:'Derive the multiplication property of the Fourier transform, then apply it to a pulse on a carrier.',
  keywords:'derivation multiplication property product in time convolution in frequency inverse transform swap order carrier modulation two copies',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier transform'},
  {t:'title', text:'The Product Property (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExMod,
      caption:'The $1$ ms pulse times $\\cos(2\\pi f_ct)$ with $f_c=5$ kHz. The dashed curve is $|X(f)|$, and the solid curve is $|G(f)|$, two copies of half height.'}
  ], right:[
    {t:'eq', label:'Step 1 · Transform the product', tex:'\\begin{aligned}\\mathcal{F}[x_1x_2]&=\\int_{-\\infty}^{\\infty}x_1(t)\\Big[\\int_{-\\infty}^{\\infty}X_2(\\nu)\\,e^{j2\\pi\\nu t}\\,\\mathrm{d}\\nu\\Big]e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\&=\\int_{-\\infty}^{\\infty}X_2(\\nu)\\Big[\\int_{-\\infty}^{\\infty}x_1(t)\\,e^{-j2\\pi(f-\\nu)t}\\,\\mathrm{d}t\\Big]\\mathrm{d}\\nu\\\\&=\\int_{-\\infty}^{\\infty}X_2(\\nu)\\,X_1(f-\\nu)\\,\\mathrm{d}\\nu=X_1(f)*X_2(f)\\end{aligned}',
        note:'Write $x_2$ as its inverse transform and swap the order. The inner integral is $X_1$ at $f-\\nu$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Multiply by a carrier', tex:'\\begin{aligned}x(t)\\cos(2\\pi f_ct)&\\leftrightarrow X(f)*\\big[\\tfrac12\\delta(f-f_c)+\\tfrac12\\delta(f+f_c)\\big]\\\\&=\\tfrac12X(f-f_c)+\\tfrac12X(f+f_c)\\end{aligned}',
        note:'Take $x_2(t)=\\cos(2\\pi f_ct)$, whose transform is two impulses of weight $\\tfrac12$. Convolving with $\\delta(f-f_c)$ moves $X(f)$ to $f_c$.'}]}
  ]}
]},

{ id:'m1-ft-periodic', module:'M1', nav:'Transform of a periodic signal', title:'Transform of a periodic signal',
  objective:'Write the transform of a periodic signal as impulses at the harmonics, and transform an impulse train.',
  keywords:'periodic signal fourier transform impulses harmonics line spectrum impulse train cosine transform weight',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier transform'},
  {t:'title', text:'Transform of a Periodic Signal'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['impulse train, $T_0=2$','its transform']}, svg:figFtPeriodic,
      caption:'Step through an impulse train of period $T_0=2$ and its transform: impulses every $1/T_0$, each of weight $1/T_0$.'}
  ], right:[
    {t:'eq', label:'Lines become impulses', tex:'x(t)=\\sum_{n}x_n\\,e^{j2\\pi nt/T_0}\\quad\\leftrightarrow\\quad X(f)=\\sum_{n}x_n\\,\\delta\\big(f-\\tfrac{n}{T_0}\\big)',
      note:'Each exponential $e^{j2\\pi f_0t}$ transforms to $\\delta(f-f_0)$. So the spectrum of a periodic signal is impulses at the harmonics, weighted by $x_n$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Impulse train', tex:'\\begin{aligned}x_n&=\\frac{1}{T_0}\\int_{-T_0/2}^{T_0/2}\\delta(t)\\,e^{-j2\\pi nt/T_0}\\,\\mathrm{d}t\\\\&=\\frac{1}{T_0}\\\\\\sum_{n}\\delta(t-nT_0)&\\leftrightarrow\\frac{1}{T_0}\\sum_{n}\\delta\\big(f-\\tfrac{n}{T_0}\\big)\\end{aligned}',
        note:'One period holds one impulse, at $t=0$, and sifting gives $e^{0}=1$. A cosine has only $x_{\\pm1}=\\tfrac12$, so $\\cos(2\\pi f_0t)\\leftrightarrow\\tfrac12\\delta(f-f_0)+\\tfrac12\\delta(f+f_0)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$x(t)=4\\cos(2\\pi\\,50\\,t)$.<div class="nsep"></div>What is the weight of the impulse at $f=50$ Hz?',
        ask:{key:'m1-ft-periodic', choices:['$1$','$2$','$4$'], answer:1,
          why:'$4\\cos(2\\pi\\,50\\,t)=2e^{j2\\pi\\,50\\,t}+2e^{-j2\\pi\\,50\\,t}$, so each impulse weighs $2$.'}}]}
  ]}
]},

{ id:'m1-ft-periodic-b', module:'M1', nav:'Transform of a periodic signal (derivation)', title:'Transform of a periodic signal (derivation)',
  objective:'Derive the transform of a complex exponential, and from it the transform of a periodic signal.',
  keywords:'derivation transform of complex exponential inverse transform sifting periodic signal impulses at harmonics impulse train',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier transform'},
  {t:'title', text:'Transform of a Periodic Signal (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['impulse train, $T_0=2$','its transform']}, svg:figFtPeriodic,
      caption:'Step through an impulse train of period $T_0=2$ and its transform: impulses every $1/T_0$, each of weight $1/T_0$.'}
  ], right:[
    {t:'eq', label:'Step 1 · One exponential', tex:'\\begin{aligned}\\mathcal{F}^{-1}[\\delta(f-f_0)]&=\\int_{-\\infty}^{\\infty}\\delta(f-f_0)\\,e^{j2\\pi ft}\\,\\mathrm{d}f\\\\&=e^{j2\\pi f_0t}\\end{aligned}',
      note:'Sifting in $f$ keeps the value at $f=f_0$. So $e^{j2\\pi f_0t}\\leftrightarrow\\delta(f-f_0)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Sum over the harmonics', tex:'\\mathcal{F}\\Big[\\sum_{n}x_n\\,e^{j2\\pi nt/T_0}\\Big]=\\sum_{n}x_n\\,\\delta\\big(f-\\tfrac{n}{T_0}\\big)',
        note:'The transform is linear. Step 1 with $f_0=n/T_0$ turns each term into one impulse of weight $x_n$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'An impulse train has period $T_0=0.5$ ms.<div class="nsep"></div>How far apart are the impulses of its transform?',
        ask:{key:'m1-ft-periodic-b', choices:['$0.5$ kHz','$1$ kHz','$2$ kHz'], answer:2,
          why:'The impulses sit at $n/T_0$, so they are $1/T_0=1/(0.5\\ \\text{ms})=2$ kHz apart.'}}]}
  ]}
]},

{ id:'m1-ft-pairs', module:'M1', nav:'Transform pairs', title:'Fourier transform pairs',
  objective:'Collect the transform pairs the course uses.',
  keywords:'fourier transform pairs table impulse constant exponential cosine sine rectangular sinc triangle sinc squared one sided exponential gaussian sign step impulse train',
  budget:'a reference slide: the pair table as two cards, with no figure',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier transform'},
  {t:'title', text:'Fourier Transform Pairs'},
  {t:'lede', text:'Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$ and $\\alpha>0$. A pair read backwards is again a pair, by duality.'},
  {t:'cols', ratio:'c-6-6', fill:true, left:[
    {t:'stack', style:'--ts:1.3', items:[{t:'note', kind:'def', head:'Impulses and periodic signals', html:'<ol class="steps"><li>$\\delta(t)\\leftrightarrow1$ and $1\\leftrightarrow\\delta(f)$</li><li>$\\delta(t-t_0)\\leftrightarrow e^{-j2\\pi ft_0}$</li><li>$e^{j2\\pi f_0t}\\leftrightarrow\\delta(f-f_0)$</li><li>$\\cos(2\\pi f_0t)\\leftrightarrow\\tfrac12\\delta(f-f_0)+\\tfrac12\\delta(f+f_0)$</li><li>$\\sin(2\\pi f_0t)\\leftrightarrow\\tfrac{1}{2j}\\delta(f-f_0)-\\tfrac{1}{2j}\\delta(f+f_0)$</li><li>$\\sum_n\\delta(t-nT_0)\\leftrightarrow\\tfrac{1}{T_0}\\sum_n\\delta\\big(f-\\tfrac{n}{T_0}\\big)$</li><li>$\\operatorname{sgn}(t)\\leftrightarrow\\frac{1}{j\\pi f}$ and $u_{-1}(t)\\leftrightarrow\\tfrac12\\delta(f)+\\frac{1}{j2\\pi f}$</li></ol>'}]}
  ], right:[
    {t:'stack', style:'--ts:1.3', items:[{t:'note', kind:'warn', head:'Pulses and decaying signals', html:'<ol class="steps" style="counter-reset:st 7"><li>$\\Pi(t)\\leftrightarrow\\operatorname{sinc}(f)$ and $\\operatorname{sinc}(t)\\leftrightarrow\\Pi(f)$</li><li>$\\Lambda(t)\\leftrightarrow\\operatorname{sinc}^2(f)$ and $\\operatorname{sinc}^2(t)\\leftrightarrow\\Lambda(f)$</li><li>$e^{-\\alpha t}u_{-1}(t)\\leftrightarrow\\frac{1}{\\alpha+j2\\pi f}$</li><li>$te^{-\\alpha t}u_{-1}(t)\\leftrightarrow\\frac{1}{(\\alpha+j2\\pi f)^2}$</li><li>$e^{-\\alpha|t|}\\leftrightarrow\\frac{2\\alpha}{\\alpha^2+(2\\pi f)^2}$</li><li>$e^{-\\pi t^2}\\leftrightarrow e^{-\\pi f^2}$</li></ol>'}]}
  ]}
]},

REAL_FT,

{ id:'m1-lab-ft', module:'M1', nav:'Laboratory {lab} · Fourier transform', title:'Laboratory {lab} · Fourier transform',
  objective:'Change the width, the delay and the carrier of a pulse and watch its magnitude and phase spectra.',
  keywords:'laboratory fourier transform pulse triangle exponential width delay carrier magnitude phase spectrum scaling shift modulation interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier transform'},
  {t:'title', text:'Laboratory {lab} · Fourier transform'},
  {t:'lede', text:'Pick a pulse, then stretch it, delay it and put it on a carrier. Watch which part of $X(f)$ each change moves.'},
  {t:'lab', id:'T'}
]},

{ id:'m1-code-ft', module:'M1', nav:'Code · Fourier transform', title:'Fourier transform in code',
  objective:'Compute a transform by numerical integration, read a delay from the phase, and move a pulse onto a carrier.',
  keywords:'code matlab python program fourier transform numerical integral sinc fft phase slope delay modulation carrier',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 2 · Fourier transform in code'},
  {t:'title', text:'Fourier transform in code'},
  {t:'raw', html:()=>CODEBANK.page('m1-code-ft')}
]},

/* ---------------------------------------------------------------- 1.4 ---- */
{ id:'m1-filters', module:'M1', nav:'Ideal and practical filters', title:'Ideal and practical filters',
  objective:'Name the ideal lowpass, highpass and bandpass filters, their bandwidths, and the trade-off of practical filters.',
  keywords:'ideal filter lowpass highpass bandpass passband stopband transition band butterworth chebyshev ripple roll off filter bandwidth',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Filters and bandwidth'},
  {t:'title', text:'Ideal and Practical Filters'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['lowpass','highpass','bandpass','practical']}, svg:figFilters,
      caption:'Step through ideal lowpass, highpass and bandpass magnitudes, then two practical lowpass filters with the same edge.'}
  ], right:[
    {t:'note', kind:'def', head:'Ideal filters', html:'An ideal filter has $|H(f)|=1$ in its <b>passband</b> and $0$ in its <b>stopband</b>. Lowpass keeps $|f|<W$, highpass keeps $|f|>W$, bandpass keeps $W_1<|f|<W_2$.'},
    {t:'eq', label:'Bandwidth of a filter', tex:'B=W\\ \\ \\text{(lowpass)},\\qquad B=W_2-W_1\\ \\ \\text{(bandpass)}',
      note:'The bandwidth counts positive frequencies only. The negative half is a mirror image.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Practical filters', html:'A real filter has a <b>transition band</b> between passband and stopband. A Butterworth filter is flat in the passband and rolls off slowly. A Chebyshev filter ripples in the passband and rolls off faster.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'An ideal bandpass filter passes $2<|f|<5$ kHz.<div class="nsep"></div>What is its bandwidth?',
        ask:{key:'m1-filters', choices:['$3$ kHz','$5$ kHz','$10$ kHz'], answer:0,
          why:'$B=W_2-W_1=5-2=3$ kHz, counted at positive frequencies.'}}]}
  ]}
]},

{ id:'m1-bw', module:'M1', nav:'Bandwidth of a signal', title:'Bandwidth of a signal',
  objective:'Define the bandwidth of a signal, and measure it as absolute, main-lobe or null-to-null bandwidth.',
  keywords:'bandwidth signal positive frequencies baseband bandpass absolute bandwidth main lobe null to null first zero sinc spectrum',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Filters and bandwidth'},
  {t:'title', text:'Bandwidth of a Signal'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['absolute','main lobe','null to null']}, svg:figBw,
      caption:'Step through a spectrum that ends at $W$, the sinc spectrum of a $0.5$ ms pulse, and the same pulse moved to $f_c=6$ kHz.'}
  ], right:[
    {t:'eq', label:'Bandwidth', tex:'B=W_{\\max}-W_{\\min}',
      note:'$B$ is the range of positive frequencies the signal holds. A <b>baseband</b> signal has its spectrum around $f=0$, a <b>bandpass</b> signal around $\\pm f_c$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Absolute and null-to-null', html:'The <b>absolute</b> bandwidth applies when $X(f)$ is zero outside a band. A sinc spectrum never ends, so its main lobe is used. At baseband that is the first zero, $1/T$. Around $f_c$ it is the gap between the two zeros, $2/T$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A pulse of width $T=0.5$ ms is moved to $f_c=100$ kHz.<div class="nsep"></div>What is its null-to-null bandwidth?',
        ask:{key:'m1-bw', choices:['$2$ kHz','$4$ kHz','$200$ kHz'], answer:1,
          why:'The zeros on each side of $f_c$ are $1/T=2$ kHz away, so $2/T=4$ kHz.'}}]}
  ]}
]},

{ id:'m1-ex-3db', module:'M1', nav:'Worked example · a 3 dB bandwidth (1/2)', title:'Worked example: a 3 dB bandwidth (1/2)',
  objective:'Find the type of a filter from its magnitude response and set up the condition for its 3 dB edge.',
  keywords:'worked example 3 db bandwidth half power filter type lowpass magnitude squared condition',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: A 3 dB Bandwidth (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:fig3db,
      caption:'$|H(f)|$ with the level $1/\\sqrt2$ of its peak. The dotted lines cross the curve at $\\pm10$ kHz.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A filter has $|H(f)|=1/\\sqrt{1+(f/10^4)^2}$, with $f$ in Hz.<div class="nsep"></div>Find its type and its $3$ dB bandwidth. What type is it?',
      ask:{key:'m1-ex-3db', choices:['lowpass','highpass','bandpass'], answer:0,
        why:'$|H(f)|$ is largest, $1$, at $f=0$ and falls to $0$ as $|f|$ grows.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Square the magnitude', tex:'\\begin{aligned}|H(f)|^2&=\\frac{1}{1+(f/10^4)^2}\\\\|H(0)|^2&=1\\end{aligned}',
        note:'Power goes as $|H|^2$. The peak is at $f=0$, so the filter is lowpass.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Set half the peak power', tex:'\\begin{aligned}|H(f_0)|^2&=\\tfrac12\\,|H(0)|^2\\\\\\frac{1}{1+(f_0/10^4)^2}&=\\frac12\\end{aligned}',
        note:'Half power is $10\\log_{10}\\tfrac12=-3$ dB. The edge $f_0$ is where the power gain falls to half its peak.'}]}
  ]}
]},

{ id:'m1-ex-3db-b', module:'M1', nav:'Worked example · a 3 dB bandwidth (2/2)', title:'Worked example: a 3 dB bandwidth (2/2)',
  objective:'Solve for the 3 dB edge of a lowpass filter and check it on the magnitude response.',
  keywords:'worked example 3 db bandwidth solve edge 10 khz check 0.707 minus 3 db six db common error',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: A 3 dB Bandwidth (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:fig3db,
      caption:'$|H(f)|$ with the level $1/\\sqrt2$ of its peak. The dotted lines cross the curve at $\\pm10$ kHz.'}
  ], right:[
    {t:'eq', label:'Step 3 · Solve for the edge', tex:'\\begin{aligned}1+(f_0/10^4)^2&=2\\\\(f_0/10^4)^2&=1\\\\f_0&=10^4\\ \\text{Hz}=10\\ \\text{kHz}\\end{aligned}',
      note:'Invert both sides, subtract $1$, and take the positive root. The bandwidth counts positive frequencies only.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Solution', html:'A lowpass filter with $B_{3\\text{dB}}=10$ kHz.<div class="nsep"></div>Check: $|H(10^4)|=1/\\sqrt2=0.707$, and $20\\log_{10}0.707=-3.01$ dB.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Solving $|H(f_0)|=\\tfrac12$. That is $6$ dB down, at $\\sqrt3\\times10=17.3$ kHz.'}]}
  ]}
]},

{ id:'m1-ex-rms', module:'M1', nav:'Worked example · an RMS bandwidth (1/2)', title:'Worked example: an RMS bandwidth (1/2)',
  objective:'Write the definition of the RMS bandwidth for a flat spectrum and evaluate its denominator.',
  keywords:'worked example rms bandwidth root mean square spectral spread definition denominator flat spectrum',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: An RMS Bandwidth (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figRms,
      caption:'$G(f)$ with the weight $f^2$ the numerator puts on it, scaled to fit. The dashed lines mark $\\pm W_{\\text{rms}}$.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$G(f)=1$ for $|f|\\le100$ Hz and $0$ elsewhere.<div class="nsep"></div>Find $W_{\\text{rms}}$. Is it smaller or larger than $100$ Hz?',
      ask:{key:'m1-ex-rms', choices:['smaller','equal','larger'], answer:0,
        why:'It is the root of the mean of $f^2$ over the band, and every $|f|\\le100$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The definition', tex:'W_{\\text{rms}}=\\sqrt{\\frac{\\int_{-\\infty}^{\\infty}f^2|G(f)|^2\\,\\mathrm{d}f}{\\int_{-\\infty}^{\\infty}|G(f)|^2\\,\\mathrm{d}f}}',
        note:'$W_{\\text{rms}}$ is the spread of $|G(f)|^2$ about $f=0$. It counts every frequency, outside the main lobe too.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The denominator', tex:'\\begin{aligned}\\int_{-\\infty}^{\\infty}|G(f)|^2\\,\\mathrm{d}f&=\\int_{-100}^{100}1\\,\\mathrm{d}f\\\\&=200\\ \\text{Hz}\\end{aligned}',
        note:'$|G(f)|^2=1$ on the band and $0$ outside it, so the integral is the width of the band.'}]}
  ]}
]},

{ id:'m1-ex-rms-b', module:'M1', nav:'Worked example · an RMS bandwidth (2/2)', title:'Worked example: an RMS bandwidth (2/2)',
  objective:'Evaluate the numerator of the RMS bandwidth of a flat spectrum, take the root and check the result.',
  keywords:'worked example rms bandwidth numerator second moment f cubed over 3 square root 57.74 hz check',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: An RMS Bandwidth (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figRms,
      caption:'$G(f)$ with the weight $f^2$ the numerator puts on it, scaled to fit. The dashed lines mark $\\pm W_{\\text{rms}}$.'}
  ], right:[
    {t:'eq', label:'Step 3 · The numerator', tex:'\\begin{aligned}\\int_{-100}^{100}f^2\\,\\mathrm{d}f&=\\Big[\\tfrac{f^3}{3}\\Big]_{-100}^{100}\\\\&=\\tfrac{10^6-(-10^6)}{3}\\\\&=\\tfrac23\\times10^6\\ \\text{Hz}^3\\end{aligned}',
      note:'The antiderivative of $f^2$ is $f^3/3$. The cube keeps the sign, so the two limits add.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Divide and take the root', tex:'\\begin{aligned}W_{\\text{rms}}^2&=\\frac{\\tfrac23\\times10^6}{200}=3333\\ \\text{Hz}^2\\\\W_{\\text{rms}}&=\\sqrt{3333}=57.74\\ \\text{Hz}\\end{aligned}',
        note:'The ratio is the mean of $f^2$ over the band.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'For a flat band of half-width $B$ the ratio is $B^2/3$, so $W_{\\text{rms}}=100/\\sqrt3=57.74$ Hz, smaller than $100$ Hz.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Leaving out the square root. $3333$ is $W_{\\text{rms}}^2$, in hertz squared.'}]}
  ]}
]},

{ id:'m1-tbp', module:'M1', nav:'Duration and bandwidth', title:'Duration and bandwidth',
  objective:'Relate the duration of a signal to its bandwidth through the time-bandwidth product.',
  keywords:'time bandwidth product duration bandwidth inverse relation scaling property short pulse wide spectrum',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Filters and bandwidth'},
  {t:'title', text:'Duration and Bandwidth'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, frames:{labels:['$T=2$ ms','$T=1$ ms','$T=0.5$ ms']}, svg:figTbp,
      caption:'Step through pulses of width $T$ over their spectra $|X(f)|/T=|\\operatorname{sinc}(fT)|$. As $T$ halves, the first zero $1/T$ doubles.'}
  ], right:[
    {t:'eq', label:'Step 1 · Scale time', tex:'\\begin{aligned}\\mathcal{F}[x(at)]&=\\int_{-\\infty}^{\\infty}x(at)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\&=\\frac1a\\int_{-\\infty}^{\\infty}x(u)\\,e^{-j2\\pi(f/a)u}\\,\\mathrm{d}u\\\\&=\\frac1a\\,X\\big(\\tfrac fa\\big)\\end{aligned}',
      note:'Substitute $u=at$ with $a>0$, so $\\mathrm{d}t=\\mathrm{d}u/a$. A squeeze in time by $a$ is a stretch in frequency by $a$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Time-bandwidth product', tex:'\\begin{aligned}\\Pi(t/T)&\\leftrightarrow T\\operatorname{sinc}(fT)\\\\T\\times\\tfrac1T&=1\\end{aligned}',
        note:'Use Step 1 with $a=1/T$ on $\\Pi(t)\\leftrightarrow\\operatorname{sinc}(f)$, where $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. The first zero is at $1/T$. No signal is both short in time and narrow in frequency, so faster data needs more bandwidth.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A pulse lasts $T=1\\ \\mu$s.<div class="nsep"></div>Where is the first zero of its spectrum?',
        ask:{key:'m1-tbp', choices:['$1$ kHz','$1$ MHz','$1$ GHz'], answer:1,
          why:'The first zero is at $1/T=10^6$ Hz.'}}]}
  ]}
]},

REAL_BW,

{ id:'m1-lab-bw', module:'M1', nav:'Laboratory {lab} · Bandwidth', title:'Laboratory {lab} · Bandwidth',
  objective:'Measure the 3 dB, null-to-null and RMS bandwidths of three pulses as their duration changes.',
  keywords:'laboratory bandwidth 3 db null to null rms pulse triangle gaussian duration time bandwidth product baseband bandpass interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Filters and bandwidth'},
  {t:'title', text:'Laboratory {lab} · Bandwidth'},
  {t:'lede', text:'Choose a pulse and its duration. Compare the three measures of bandwidth, and their product with the duration.'},
  {t:'lab', id:'B'}
]},

{ id:'m1-code-bw', module:'M1', nav:'Code · Filters and bandwidth', title:'Filters and bandwidth in code',
  objective:'Find a 3 dB bandwidth numerically, compute RMS bandwidths, and check the time-bandwidth product of pulses.',
  keywords:'code matlab python program 3 db bandwidth root finding rms bandwidth numerical integral time bandwidth product pulse',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 2 · Filters and bandwidth in code'},
  {t:'title', text:'Filters and bandwidth in code'},
  {t:'raw', html:()=>CODEBANK.page('m1-code-bw')}
]},

/* ---------------------------------------------------------------- 1.5 ---- */
{ id:'m1-energy', module:'M1', nav:'Energy and power', title:'Energy and power',
  objective:'Compute the energy and the power of a signal, and tell energy-type signals from power-type signals.',
  keywords:'energy power energy type power type signal one ohm resistor time average periodic signal pulse sinusoid',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Power and energy'},
  {t:'title', text:'Energy and Power'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['a pulse','a sinusoid']}, svg:figEnergy,
      caption:'Step from $|x(t)|^2$ of the pulse $2\\,\\Pi(t)$, whose area is its energy, to that of $2\\cos(2\\pi t)$, whose average is its power. $t$ in ms.'}
  ], right:[
    {t:'eq', label:'Energy and power', tex:'\\mathcal{E}_x=\\int_{-\\infty}^{\\infty}|x(t)|^2\\,\\mathrm{d}t,\\qquad P_x=\\lim_{T\\to\\infty}\\frac1T\\int_{-T/2}^{T/2}|x(t)|^2\\,\\mathrm{d}t',
      note:'These are the energy and the power $x(t)$ delivers to a $1\\ \\Omega$ resistor.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Two kinds of signal', html:'An <b>energy-type</b> signal has $\\mathcal{E}_x<\\infty$, so $P_x=0$. A <b>power-type</b> signal has $0<P_x<\\infty$, so $\\mathcal{E}_x=\\infty$. A periodic signal is power-type: $P_x$ is the average of $|x(t)|^2$ over one period.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$x(t)=5\\cos(2\\pi\\,100t)$.<div class="nsep"></div>Which kind is it, and how large?',
        ask:{key:'m1-energy', choices:['energy-type, $\\mathcal{E}_x=12.5$','power-type, $P_x=12.5$','power-type, $P_x=25$'], answer:1,
          why:'It is periodic, so power-type. The average of $25\\cos^2$ is $25/2=12.5$.'}}]}
  ]}
]},

{ id:'m1-esd', module:'M1', nav:'Energy spectral density', title:'Energy spectral density',
  objective:'Define the autocorrelation and the energy spectral density of an energy-type signal, and relate both to its energy.',
  keywords:'autocorrelation function energy spectral density esd rayleigh theorem energy spectrum filter output |x(f)|^2 energy in a band',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Power and energy'},
  {t:'title', text:'Energy Spectral Density'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$R_x(\\tau)$','$\\mathcal{G}_x(f)$']}, svg:figEsd,
      caption:'The pulse $\\Pi(t/T)$, $T=1$ ms. Step from its autocorrelation $T\\Lambda(\\tau/T)$ to its energy spectral density $T^2\\operatorname{sinc}^2(fT)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'}
  ], right:[
    {t:'eq', label:'Autocorrelation and energy spectral density', tex:'R_x(\\tau)=\\int_{-\\infty}^{\\infty}x(t)\\,x^*(t-\\tau)\\,\\mathrm{d}t,\\qquad \\mathcal{G}_x(f)=|X(f)|^2=\\mathcal{F}[R_x(\\tau)]',
      note:'$\\mathcal{G}_x(f)\\,\\Delta W$ is the energy $x(t)$ holds in a thin band $\\Delta W$ at $f$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Energy, and a filter', tex:'\\begin{aligned}\\mathcal{E}_x&=R_x(0)\\\\&=\\int_{-\\infty}^{\\infty}\\mathcal{G}_x(f)\\,\\mathrm{d}f\\\\\\mathcal{G}_y(f)&=|H(f)X(f)|^2\\\\&=|H(f)|^2\\,\\mathcal{G}_x(f)\\end{aligned}',
        note:'$R_x(0)=\\int|x(t)|^2\\,\\mathrm{d}t$, and the inverse transform at $\\tau=0$ is the area of $\\mathcal{G}_x$: Rayleigh\'s theorem. For $y(t)=x(t)*h(t)$, $Y(f)=H(f)X(f)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$x(t)$ has energy $\\mathcal{E}_x$.<div class="nsep"></div>What is the energy of $3x(t-2)$?',
        ask:{key:'m1-esd', choices:['$3\\,\\mathcal{E}_x$','$9\\,\\mathcal{E}_x$','$9\\,\\mathcal{E}_x\\,e^{-2}$'], answer:1,
          why:'$|X(f)|^2$ becomes $9|X(f)|^2$. The delay changes only the phase of $X(f)$.'}}]}
  ]}
]},

{ id:'m1-esd-b', module:'M1', nav:'Energy spectral density (derivation)', title:'Energy spectral density (derivation)',
  objective:'Derive that the transform of the autocorrelation of an energy-type signal is the squared magnitude of its transform.',
  keywords:'derivation autocorrelation as a convolution conjugate time reversal energy spectral density squared magnitude',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Power and energy'},
  {t:'title', text:'Energy Spectral Density (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$R_x(\\tau)$','$\\mathcal{G}_x(f)$']}, svg:figEsd,
      caption:'The pulse $\\Pi(t/T)$, $T=1$ ms. Step from its autocorrelation $T\\Lambda(\\tau/T)$ to its transform $T^2\\operatorname{sinc}^2(fT)=|X(f)|^2$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'}
  ], right:[
    {t:'eq', label:'Step 1 · The autocorrelation is a convolution', tex:'\\begin{aligned}R_x(\\tau)&=\\int_{-\\infty}^{\\infty}x(t)\\,x^*(t-\\tau)\\,\\mathrm{d}t\\\\&=x(\\tau)*x^*(-\\tau)\\end{aligned}',
      note:'Put $g(t)=x^*(-t)$. Then $g(\\tau-t)=x^*(t-\\tau)$, so the integral is $\\int x(t)\\,g(\\tau-t)\\,\\mathrm{d}t$, the convolution $x*g$ at $\\tau$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Transform both sides', tex:'\\begin{aligned}\\mathcal{F}[R_x(\\tau)]&=X(f)\\,X^*(f)\\\\&=|X(f)|^2\\end{aligned}',
        note:'The convolution becomes a product. The conjugate property gives $x^*(t)\\leftrightarrow X^*(-f)$, and the time reversal turns it into $x^*(-t)\\leftrightarrow X^*(f)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$x(t)=\\Pi(t/T)$ with $T=1$ ms.<div class="nsep"></div>What is $\\mathcal{G}_x(0)$?',
        ask:{key:'m1-esd-b', choices:['$0.5$ ms$^2$','$1$ ms$^2$','$2$ ms$^2$'], answer:1,
          why:'$\\mathcal{G}_x(0)=|X(0)|^2$, and $X(0)$ is the area of the pulse, $1$ ms.'}}]}
  ]}
]},

{ id:'m1-ex-esd', module:'M1', nav:'Worked example · an energy spectrum (1/3)', title:'Worked example: an energy spectrum (1/3)',
  objective:'Find the transform and the energy spectral density of a decaying exponential.',
  keywords:'worked example energy spectral density decaying exponential transform squared magnitude conjugate',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: An Energy Spectrum (1/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExEsdG(false),
      caption:'The energy spectral density $\\mathcal{G}_x(f)=1/(4+\\pi^2f^2)$ of $x(t)=2e^{-4t}u_{-1}(t)$. Its area is the energy.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$x(t)=2e^{-4t}u_{-1}(t)$, with $t$ in s.<div class="nsep"></div>Find $R_x(\\tau)$, $\\mathcal{G}_x(f)$ and $\\mathcal{E}_x$. What is $\\mathcal{E}_x$?',
      ask:{key:'m1-ex-esd', choices:['$0.5$','$1$','$2$'], answer:0,
        why:'$\\int_0^\\infty 4e^{-8t}\\,\\mathrm{d}t=4/8=0.5$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The transform', tex:'\\begin{aligned}X(f)&=2\\int_{0}^{\\infty}e^{-(4+j2\\pi f)t}\\,\\mathrm{d}t\\\\&=\\frac{2}{4+j2\\pi f}\\end{aligned}',
        note:'This is the decaying exponential worked before, with $a=4$ and a factor $2$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Square the magnitude', tex:'\\begin{aligned}\\mathcal{G}_x(f)&=X(f)\\,X^*(f)\\\\&=\\frac{4}{(4+j2\\pi f)(4-j2\\pi f)}\\\\&=\\frac{4}{16+4\\pi^2f^2}\\\\&=\\frac{1}{4+\\pi^2f^2}\\end{aligned}',
        note:'Multiply by the conjugate. The product $(4+jb)(4-jb)$ is $16+b^2$, with $b=2\\pi f$.'}]}
  ]}
]},

{ id:'m1-ex-esd-b', module:'M1', nav:'Worked example · an energy spectrum (2/3)', title:'Worked example: an energy spectrum (2/3)',
  objective:'Invert the energy spectral density of the decaying exponential to its autocorrelation, and read the energy.',
  keywords:'worked example autocorrelation inverse transform two sided exponential pair energy r x 0 sketch',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: An Energy Spectrum (2/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, sketch:{label:'Sketch $R_x(\\tau)$ on the axes, then check it.'}, svg:figExEsd,
      caption:'$\\tau$ in seconds. An autocorrelation is even and peaks at $\\tau=0$.'}
  ], right:[
    {t:'eq', label:'Step 3 · Invert with a known pair', tex:'\\begin{aligned}\\mathcal{G}_x(f)&=\\tfrac12\\cdot\\frac{8}{16+4\\pi^2f^2}\\\\R_x(\\tau)&=0.5\\,e^{-4|\\tau|}\\end{aligned}',
      note:'The pair is $e^{-a|\\tau|}\\leftrightarrow2a/(a^2+4\\pi^2f^2)$. With $a=4$ its right side is $8/(16+4\\pi^2f^2)$, so pull out $\\tfrac12$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The energy', tex:'\\begin{aligned}\\mathcal{E}_x&=R_x(0)\\\\&=0.5\\end{aligned}',
        note:'The energy is the autocorrelation at $\\tau=0$, the peak of $R_x$.'}]}
  ]}
]},

{ id:'m1-ex-esd-c', module:'M1', nav:'Worked example · an energy spectrum (3/3)', title:'Worked example: an energy spectrum (3/3)',
  objective:'Find the energy an ideal lowpass filter keeps from the decaying exponential, and check the total energy.',
  keywords:'worked example energy in a band ideal lowpass filter arctan half the energy rayleigh check common error even autocorrelation',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: An Energy Spectrum (3/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExEsdG(true),
      caption:'The shaded band $|f|<2/\\pi\\approx0.64$ Hz holds $0.25$, half the energy. An ideal lowpass filter with that cutoff keeps it.'}
  ], right:[
    {t:'eq', label:'Step 5 · The energy below $W$', tex:'\\begin{aligned}\\int_{-W}^{W}\\mathcal{G}_x(f)\\,\\mathrm{d}f&=\\Big[\\tfrac1{2\\pi}\\arctan\\tfrac{\\pi f}{2}\\Big]_{-W}^{W}\\\\&=\\tfrac1\\pi\\arctan\\!\\big(\\tfrac{\\pi W}{2}\\big)\\end{aligned}',
      note:'The antiderivative of $1/(4+\\pi^2f^2)$ is $\\tfrac{1}{2\\pi}\\arctan(\\pi f/2)$. The arctangent is odd, so the two limits add.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 6 · Half the energy', tex:'\\begin{aligned}W=\\tfrac2\\pi:\\quad\\tfrac1\\pi\\arctan(1)&=\\tfrac1\\pi\\cdot\\tfrac\\pi4\\\\&=0.25\\end{aligned}',
        note:'A lowpass filter with $W=2/\\pi\\approx0.64$ Hz keeps half of $\\mathcal{E}_x=0.5$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'As $W\\to\\infty$, $\\tfrac1\\pi\\arctan(\\infty)=\\tfrac1\\pi\\cdot\\tfrac\\pi2=0.5$, the energy. In time, $\\int_0^\\infty4e^{-8t}\\,\\mathrm{d}t=0.5$ too.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Writing $R_x(\\tau)=0.5\\,e^{-4\\tau}$ for all $\\tau$. An autocorrelation is even, so it needs $|\\tau|$.'}]}
  ]}
]},

{ id:'m1-psd', module:'M1', nav:'Power spectral density', title:'Power spectral density',
  objective:'Define the power spectral density of a power-type signal, find it for a periodic signal, and pass it through a filter.',
  keywords:'power spectral density psd power spectrum time average autocorrelation periodic signal parseval relation line spectrum filter |h(f)|^2 square wave',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Power and energy'},
  {t:'title', text:'Power Spectral Density'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['input','filtered']}, svg:figPsd,
      caption:'A $\\pm1$ square wave of period $1$ ms has lines $4/(\\pi n)^2$ at odd $n$ kHz. Step to an ideal lowpass filter with cutoff $1.5$ kHz.'}
  ], right:[
    {t:'eq', label:'Power spectral density', tex:'R_x(\\tau)=\\lim_{T\\to\\infty}\\frac1T\\int_{-T/2}^{T/2}x(t)\\,x^*(t-\\tau)\\,\\mathrm{d}t,\\qquad S_x(f)=\\mathcal{F}[R_x(\\tau)]',
      note:'$P_x=R_x(0)=\\int S_x(f)\\,\\mathrm{d}f$. A filter gives $S_y(f)=|H(f)|^2S_x(f)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'A periodic signal', tex:'S_x(f)=\\sum_{n=-\\infty}^{\\infty}|x_n|^2\\,\\delta\\!\\left(f-\\frac{n}{T_0}\\right),\\qquad P_x=\\sum_{n=-\\infty}^{\\infty}|x_n|^2',
        note:'The second is Parseval\'s relation. Each harmonic carries the power $|x_n|^2$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The square wave, with $P_x=1$, passes the filter in the figure.<div class="nsep"></div>What share of its power is left?',
        ask:{key:'m1-psd', choices:['$50\\%$','$81\\%$','$100\\%$'], answer:1,
          why:'Only $n=\\pm1$ pass: $2\\times4/\\pi^2=0.81$.'}}]}
  ]}
]},

{ id:'m1-psd-b', module:'M1', nav:'The power spectrum of a periodic signal (1/2)', title:'The power spectrum of a periodic signal (1/2)',
  objective:'Derive the time-average autocorrelation of a periodic signal from its Fourier series.',
  keywords:'derivation time average autocorrelation periodic signal one period fourier series orthogonality sum of squared coefficients',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Power and energy'},
  {t:'title', text:'The Power Spectrum of a Periodic Signal (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['input','filtered']}, svg:figPsd,
      caption:'The $\\pm1$ square wave of period $1$ ms: each line has the weight $|x_n|^2=4/(\\pi n)^2$ at odd $n$ kHz.'}
  ], right:[
    {t:'eq', label:'Step 1 · Average over one period', tex:'R_x(\\tau)=\\frac{1}{T_0}\\int_{-T_0/2}^{T_0/2}x(t)\\,x^*(t-\\tau)\\,\\mathrm{d}t',
      note:'Take $T=kT_0$ in the limit. Each of the $k$ periods adds the same integral, so the average over $kT_0$ is the average over one period.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Put in the series', tex:'\\begin{aligned}R_x(\\tau)&=\\sum_{n}\\sum_{m}x_nx_m^*\\,e^{j2\\pi m\\tau/T_0}\\,\\frac{1}{T_0}\\int_{-T_0/2}^{T_0/2}e^{j2\\pi(n-m)t/T_0}\\,\\mathrm{d}t\\\\&=\\sum_{n}|x_n|^2\\,e^{j2\\pi n\\tau/T_0}\\end{aligned}',
        note:'Write $x^*(t-\\tau)=\\sum_mx_m^*e^{-j2\\pi m(t-\\tau)/T_0}$. Orthogonality of the harmonics keeps only $m=n$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$x(t)=4\\cos(2\\pi\\,50\\,t)$.<div class="nsep"></div>What is $R_x(0)$?',
        ask:{key:'m1-psd-b', choices:['$4$','$8$','$16$'], answer:1,
          why:'$x_{\\pm1}=2$, so $R_x(0)=2^2+2^2=8$, the power of the cosine.'}}]}
  ]}
]},

{ id:'m1-psd-c', module:'M1', nav:'The power spectrum of a periodic signal (2/2)', title:'The power spectrum of a periodic signal (2/2)',
  objective:'Transform the autocorrelation of a periodic signal into its line power spectrum, and pass it through a filter.',
  keywords:'derivation power spectral density periodic signal impulses at harmonics parseval relation filter output squared magnitude',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Power and energy'},
  {t:'title', text:'The Power Spectrum of a Periodic Signal (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['input','filtered']}, svg:figPsd,
      caption:'Step through the square-wave lines, then what an ideal lowpass filter with cutoff $1.5$ kHz leaves: only $n=\\pm1$.'}
  ], right:[
    {t:'eq', label:'Step 3 · Transform term by term', tex:'\\begin{aligned}S_x(f)&=\\sum_{n}|x_n|^2\\,\\delta\\big(f-\\tfrac{n}{T_0}\\big)\\\\P_x&=R_x(0)=\\sum_{n}|x_n|^2\\end{aligned}',
      note:'Each $e^{j2\\pi n\\tau/T_0}$ transforms to $\\delta(f-n/T_0)$. At $\\tau=0$ every exponential is $1$: this is Parseval\'s relation.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Through a filter', tex:'\\begin{aligned}S_y(f)&=\\sum_{n}|H(\\tfrac{n}{T_0})|^2|x_n|^2\\,\\delta\\big(f-\\tfrac{n}{T_0}\\big)\\\\&=|H(f)|^2S_x(f)\\end{aligned}',
        note:'The output has $y_n=x_nH(n/T_0)$. Each impulse sits at $f=n/T_0$, so $H(n/T_0)$ may be written $H(f)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A periodic signal has $|x_1|^2=0.4$ at $1$ kHz. The filter has $|H(1\\ \\text{kHz})|=0.5$.<div class="nsep"></div>What is the weight of $S_y$ at $1$ kHz?',
        ask:{key:'m1-psd-c', choices:['$0.1$','$0.2$','$0.4$'], answer:0,
          why:'$|H|^2|x_1|^2=0.25\\times0.4=0.1$. The filter scales power by $|H|^2$, not $|H|$.'}}]}
  ]}
]},

{ id:'m1-ex-psd', module:'M1', nav:'Worked example · power through a filter (1/2)', title:'Worked example: power through a filter (1/2)',
  objective:'Find the power spectral density and the power of two tones.',
  keywords:'worked example power spectral density two tones line spectrum weights a squared over 4 input power parseval',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: Power Through a Filter (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:keyless(figExPsd),
      caption:'The faint lines are $S_x(f)$: weight $4$ at $\\pm50$ Hz and $1$ at $\\pm200$ Hz. The dashed guide is $4|H(f)|^2$.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$x(t)=4\\cos(2\\pi\\,50t)+2\\cos(2\\pi\\,200t)$ passes $H(f)=1/(1+jf/100)$, $f$ in Hz.<div class="nsep"></div>Find $P_x$ and $P_y$. What is $P_x$?',
      ask:{key:'m1-ex-psd', choices:['$6$','$10$','$20$'], answer:1,
        why:'Each tone gives $A^2/2$: $16/2+4/2=10$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The lines of the input', tex:'\\begin{aligned}A\\cos(2\\pi f_0t)&=\\tfrac A2e^{j2\\pi f_0t}+\\tfrac A2e^{-j2\\pi f_0t}\\\\S_x(f)&=4\\,\\delta(f\\mp50)+1\\,\\delta(f\\mp200)\\end{aligned}',
        note:'Each line has weight $|x_n|^2=(A/2)^2=A^2/4$: $16/4=4$ at $\\pm50$ Hz and $4/4=1$ at $\\pm200$ Hz.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The input power', tex:'\\begin{aligned}P_x&=\\sum_n|x_n|^2\\\\&=2\\times4+2\\times1\\\\&=10\\end{aligned}',
        note:'Parseval\'s relation: add the weights of all four lines.'}]}
  ]}
]},

{ id:'m1-ex-psd-b', module:'M1', nav:'Worked example · power through a filter (2/2)', title:'Worked example: power through a filter (2/2)',
  objective:'Scale each line of the two-tone spectrum by the squared filter response and add the output power.',
  keywords:'worked example power spectral density lowpass filter |h(f)|^2 output lines 3.2 0.2 output power 6.8 w sketch check',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: Power Through a Filter (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, sketch:{label:'Sketch the lines of $S_y(f)$ on the axes, then check them.'}, svg:figExPsd,
      caption:'The faint lines are $S_x(f)$. The dashed guide is $4|H(f)|^2$, so it meets the lines at $\\pm50$ Hz at the output weight.'}
  ], right:[
    {t:'eq', label:'Step 3 · The filter at each line', tex:'\\begin{aligned}|H(f)|^2&=\\frac{1}{1+(f/100)^2}\\\\|H(50)|^2&=\\frac{1}{1+0.25}=0.8\\\\|H(200)|^2&=\\frac{1}{1+4}=0.2\\end{aligned}',
      note:'$|1+jf/100|^2=1+(f/100)^2$. $|H|^2$ is even, so the lines at $-f_0$ get the same factor.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The output lines and power', tex:'\\begin{aligned}S_y(f)&=3.2\\,\\delta(f\\mp50)+0.2\\,\\delta(f\\mp200)\\\\P_y&=2\\times3.2+2\\times0.2\\\\&=6.8\\end{aligned}',
        note:'$S_y(f)=|H(f)|^2S_x(f)$: $4\\times0.8=3.2$ and $1\\times0.2=0.2$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'$P_y/P_x=6.8/10$: the filter keeps $68\\%$ of the power. The $200$ Hz tone keeps only $20\\%$ of its own power.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Scaling by $|H|$ instead of $|H|^2$. That gives $8.05$, too much.'}]}
  ]}
]},

REAL_PE,

{ id:'m1-lab-pe', module:'M1', nav:'Laboratory {lab} · Energy through a filter', title:'Laboratory {lab} · Energy through a filter',
  objective:'Measure the share of a signal\'s energy or power an ideal lowpass filter keeps as the cutoff and the duration change.',
  keywords:'laboratory energy spectral density power spectral density ideal lowpass filter cutoff share of energy pulse exponential square wave parseval interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Power and energy'},
  {t:'title', text:'Laboratory {lab} · Energy through a filter'},
  {t:'lede', text:'Choose a signal, its duration and a cutoff. Watch how much of the energy or power the filter keeps.'},
  {t:'lab', id:'E'}
]},

{ id:'m1-code-pe', module:'M1', nav:'Code · Power and energy', title:'Power and energy in code',
  objective:'Check Rayleigh\'s theorem and Parseval\'s relation numerically, and find the power a filter passes.',
  keywords:'code matlab python program rayleigh theorem parseval relation energy power spectral density filter output power',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 2 · Power and energy in code'},
  {t:'title', text:'Power and energy in code'},
  {t:'raw', html:()=>CODEBANK.page('m1-code-pe')}
]},

/* ---------------------------------------------------------------- 1.6 ---- */
{ id:'m1-hilbert', module:'M1', nav:'The Hilbert transform', title:'The Hilbert transform',
  objective:'Define the Hilbert transform as a 90 degree phase shift, in frequency and in time.',
  keywords:'hilbert transform x hat minus j sgn f 90 degree phase shift quadrature filter 1 over pi t cosine to sine',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Hilbert transform'},
  {t:'title', text:'The Hilbert Transform'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$\\cos\\to\\sin$','$-j\\operatorname{sgn}(f)$','$1/(\\pi t)$']}, svg:figHilbert,
      caption:'Step from a cosine and its Hilbert transform to the transfer function that makes it, and then to its impulse response.'}
  ], right:[
    {t:'eq', label:'Hilbert transform', tex:'\\mathcal{F}[\\hat{x}(t)]=-j\\operatorname{sgn}(f)\\,X(f),\\qquad \\hat{x}(t)=\\frac{1}{\\pi t}\\star x(t)=\\frac1\\pi\\,\\mathrm{p.v.}\\!\\int_{-\\infty}^{\\infty}\\frac{x(\\tau)}{t-\\tau}\\,\\mathrm{d}\\tau',
      note:'Every positive frequency is delayed by $90^\\circ$ and every negative one advanced by $90^\\circ$. Amplitudes do not change. The integral is a principal value (p.v.): cut out a gap of half-width $\\epsilon$ around $\\tau=t$, then let $\\epsilon\\to0$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Same domain', html:'Unlike the Fourier transform, $\\hat{x}(t)$ is another signal of $t$. It is $x(t)$ passed through a filter with $H(f)=-j\\operatorname{sgn}(f)$. So $A\\cos(2\\pi f_0t+\\theta)$ becomes $A\\sin(2\\pi f_0t+\\theta)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$x(t)=\\sin(2\\pi f_0t)$.<div class="nsep"></div>What is $\\hat{x}(t)$?',
        ask:{key:'m1-hilbert', choices:['$\\cos(2\\pi f_0t)$','$-\\cos(2\\pi f_0t)$','$-\\sin(2\\pi f_0t)$'], answer:1,
          why:'A $90^\\circ$ delay: $\\sin(\\phi-90^\\circ)=-\\cos\\phi$.'}}]}
  ]}
]},

{ id:'m1-hilbert-b', module:'M1', nav:'The Hilbert transform (derivation)', title:'The Hilbert transform (derivation)',
  objective:'Derive the impulse response of the Hilbert transform by duality, and show that it turns a cosine into a sine.',
  keywords:'derivation hilbert transform impulse response 1 over pi t duality sign function cosine to sine impulses minus j sgn',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Hilbert transform'},
  {t:'title', text:'The Hilbert Transform (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$\\cos\\to\\sin$','$-j\\operatorname{sgn}(f)$','$1/(\\pi t)$']}, svg:figHilbert,
      caption:'Step from a cosine and its Hilbert transform to the transfer function that makes it, and then to its impulse response.'}
  ], right:[
    {t:'eq', label:'Step 1 · The impulse response', tex:'\\begin{aligned}\\operatorname{sgn}(t)&\\leftrightarrow\\frac{1}{j\\pi f}\\\\\\frac{1}{j\\pi t}&\\leftrightarrow\\operatorname{sgn}(-f)=-\\operatorname{sgn}(f)\\\\\\frac{1}{\\pi t}&\\leftrightarrow-j\\operatorname{sgn}(f)\\end{aligned}',
      note:'The first pair is the sign-function example. Duality gives the second, since $\\operatorname{sgn}$ is odd. Multiply both sides by $j$ for the third.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · A cosine', tex:'\\begin{aligned}\\mathcal{F}[\\hat{x}]&=-j\\operatorname{sgn}(f)\\big[\\tfrac12\\delta(f-f_0)+\\tfrac12\\delta(f+f_0)\\big]\\\\&=-\\tfrac{j}{2}\\delta(f-f_0)+\\tfrac{j}{2}\\delta(f+f_0)\\\\&=\\mathcal{F}[\\sin(2\\pi f_0t)]\\end{aligned}',
        note:'$\\operatorname{sgn}$ is $+1$ at $f_0$ and $-1$ at $-f_0$. The sine has $\\tfrac{1}{2j}=-\\tfrac{j}{2}$ at $f_0$ and $+\\tfrac{j}{2}$ at $-f_0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$x(t)=\\cos(2\\pi f_0t)$, so $\\hat{x}(t)=\\sin(2\\pi f_0t)$.<div class="nsep"></div>What is the weight of the impulse of $\\mathcal{F}[\\hat{x}]$ at $f=-f_0$?',
        ask:{key:'m1-hilbert-b', choices:['$\\tfrac{j}{2}$','$-\\tfrac{j}{2}$','$\\tfrac12$'], answer:0,
          why:'$-j\\operatorname{sgn}(-f_0)=+j$ multiplies the weight $\\tfrac12$, giving $\\tfrac{j}{2}$.'}}]}
  ]}
]},

{ id:'m1-hilbert-props', module:'M1', nav:'Properties of the Hilbert transform', title:'Properties of the Hilbert transform',
  objective:'Use four properties of the Hilbert transform: evenness and oddness, sign reversal, energy and orthogonality.',
  keywords:'hilbert transform properties even odd sign reversal applied twice minus x energy same orthogonal inner product zero',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 2 · Hilbert transform'},
  {t:'title', text:'Properties of the Hilbert Transform'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['applied twice','orthogonal']}, svg:figHilProps,
      caption:'Step from a cosine transformed twice, which gives $-\\cos$, to the product $x\\hat{x}$, whose area over a period is zero.'}
  ], right:[
    {t:'stack', style:'--ts:1.3', items:[
      {t:'note', kind:'def', head:'Four properties, for real $x(t)$ with no impulse at $f=0$', html:'<ol class="steps"><li><b>Even and odd.</b> $\\hat{x}$ of an even $x$ is odd, and of an odd $x$ is even.</li><li><b>Sign reversal.</b> $\\hat{\\hat{x}}(t)=-x(t)$, since $(-j\\operatorname{sgn}f)^2=-1$.</li><li><b>Energy.</b> $\\mathcal{E}_{\\hat{x}}=\\mathcal{E}_x$, since $|-j\\operatorname{sgn}f|=1$.</li><li><b>Orthogonality.</b> $\\int_{-\\infty}^{\\infty}x(t)\\,\\hat{x}(t)\\,\\mathrm{d}t=0$ for a finite-energy $x$. For a periodic $x$, the average over a period is zero.</li></ol>'}]},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Given', html:'$x(t)$ has energy $3$.<div class="nsep"></div>What is the energy of $\\hat{x}(t)$?',
        ask:{key:'m1-hilbert-props', choices:['$0$','$3$','$-3$'], answer:1,
          why:'The filter has $|H(f)|=1$, so $|X(f)|^2$ and the energy stay the same.'}}]}
  ]}
]},

{ id:'m1-hilbert-props-b', module:'M1', nav:'Properties of the Hilbert transform (derivation)', title:'Properties of the Hilbert transform (derivation)',
  objective:'Derive the sign reversal, the energy and the orthogonality properties of the Hilbert transform in the frequency domain.',
  keywords:'derivation hilbert transform applied twice minus x energy rayleigh orthogonality parseval sgn odd |X|^2 even',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Hilbert transform'},
  {t:'title', text:'Properties of the Hilbert Transform (Derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['applied twice','orthogonal']}, svg:figHilProps,
      caption:'Step from a cosine transformed twice, which gives $-\\cos$, to the product $x\\hat{x}$, whose area over a period is zero.'}
  ], right:[
    {t:'eq', label:'Step 1 · Sign reversal and energy', tex:'\\begin{aligned}\\mathcal{F}[\\hat{\\hat{x}}]&=\\big(-j\\operatorname{sgn}f\\big)^2X(f)=-X(f)\\\\\\mathcal{E}_{\\hat{x}}&=\\int\\big|-j\\operatorname{sgn}f\\big|^2|X(f)|^2\\,\\mathrm{d}f\\\\&=\\mathcal{E}_x\\end{aligned}',
      note:'Integrals run over all $t$ or $f$. Twice through the filter gives $(-j)^2=-1$. Rayleigh\'s theorem gives the energy.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Orthogonality', tex:'\\begin{aligned}\\int x(t)\\,\\hat{x}(t)\\,\\mathrm{d}t&=\\int X(f)\\,\\big[-j\\operatorname{sgn}(f)X(f)\\big]^*\\,\\mathrm{d}f\\\\&=j\\int\\operatorname{sgn}(f)\\,|X(f)|^2\\,\\mathrm{d}f\\\\&=0\\end{aligned}',
        note:'Apply Parseval\'s relation $\\int x\\,y^*\\,\\mathrm{d}t=\\int X\\,Y^*\\,\\mathrm{d}f$ with $y=\\hat{x}$. Odd times even has zero area.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$x(t)=\\cos(2\\pi t)$, so $\\hat{x}(t)=\\sin(2\\pi t)$.<div class="nsep"></div>What is $\\int_0^1x(t)\\,\\hat{x}(t)\\,\\mathrm{d}t$?',
        ask:{key:'m1-hilbert-props-b', choices:['$0$','$0.5$','$1$'], answer:0,
          why:'$\\cos\\theta\\sin\\theta=\\tfrac12\\sin2\\theta$, and $\\sin(4\\pi t)$ has zero area over one period.'}}]}
  ]}
]},

{ id:'m1-ex-hilbert', module:'M1', nav:'Worked example · the Hilbert transform of a sinc (1/2)', title:'Worked example: the Hilbert transform of a sinc (1/2)',
  objective:'Transform a sinc pulse and multiply its spectrum by the transfer function of the Hilbert transform.',
  keywords:'worked example hilbert transform sinc pulse frequency domain scaling rectangle minus j sgn two halves sketch',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: The Hilbert Transform of a Sinc (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, sketch:{label:'Sketch $\\operatorname{Im}\\mathcal{F}[\\hat{x}(t)]$ on the axes, then check it.'}, svg:figExHil,
      caption:'The dashed guide is $X(f)=0.75\\,\\Pi(f/4)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. $\\mathcal{F}[\\hat{x}]$ is imaginary.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$x(t)=3\\operatorname{sinc}(4t)$, with $t$ in s.<div class="nsep"></div>Find $\\hat{x}(t)$. What is $\\hat{x}(0)$?',
      ask:{key:'m1-ex-hilbert', choices:['$0$','$3$','$-3$'], answer:0,
        why:'$x(t)$ is even, so $\\hat{x}(t)$ is odd and passes through zero at $t=0$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Transform the sinc', tex:'\\begin{aligned}3\\operatorname{sinc}(4t)&\\leftrightarrow\\tfrac34\\,\\Pi\\big(\\tfrac f4\\big)\\\\X(f)&=0.75\\,\\Pi(f/4)\\end{aligned}',
        note:'Start from $\\operatorname{sinc}(t)\\leftrightarrow\\Pi(f)$. Time scaling with $a=4$ gives $x(at)\\leftrightarrow\\tfrac1aX(f/a)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Multiply by $-j\\operatorname{sgn}(f)$', tex:'\\begin{aligned}\\mathcal{F}[\\hat{x}]&=-j\\operatorname{sgn}(f)\\cdot0.75\\,\\Pi(f/4)\\\\&=-0.75j\\,\\Pi\\!\\left(\\tfrac{f-1}{2}\\right)+0.75j\\,\\Pi\\!\\left(\\tfrac{f+1}{2}\\right)\\end{aligned}',
        note:'The band $|f|<2$ splits into $0<f<2$ and $-2<f<0$. Each half has width $2$ and is centred at $\\pm1$ Hz.'}]}
  ]}
]},

{ id:'m1-ex-hilbert-b', module:'M1', nav:'Worked example · the Hilbert transform of a sinc (2/2)', title:'Worked example: the Hilbert transform of a sinc (2/2)',
  objective:'Invert the two halves of the spectrum to find the Hilbert transform of a sinc pulse, and check it.',
  keywords:'worked example hilbert transform sinc inverse transform shifted rectangles sine times sinc analytic signal check',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: The Hilbert Transform of a Sinc (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figExHil,
      caption:'$\\operatorname{Im}\\mathcal{F}[\\hat{x}]$: $-0.75$ on $0<f<2$ and $+0.75$ on $-2<f<0$. The dashed guide is $X(f)$.'}
  ], right:[
    {t:'eq', label:'Step 3 · Invert each half', tex:'\\begin{aligned}\\hat{x}(t)&=2\\operatorname{sinc}(2t)\\big[-0.75j\\,e^{j2\\pi t}+0.75j\\,e^{-j2\\pi t}\\big]\\\\&=-1.5j\\operatorname{sinc}(2t)\\big(e^{j2\\pi t}-e^{-j2\\pi t}\\big)\\end{aligned}',
      note:'$\\Pi(f/2)\\leftrightarrow2\\operatorname{sinc}(2t)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. A shift by $\\pm1$ Hz multiplies it by $e^{\\pm j2\\pi t}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Simplify', tex:'\\begin{aligned}\\hat{x}(t)&=-1.5j\\cdot2j\\sin(2\\pi t)\\operatorname{sinc}(2t)\\\\&=3\\sin(2\\pi t)\\operatorname{sinc}(2t)\\end{aligned}',
        note:'Use $e^{j\\theta}-e^{-j\\theta}=2j\\sin\\theta$ and $j\\cdot j=-1$. At $t=0$, $\\sin0=0$, so $\\hat{x}(0)=0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'$x+j\\hat{x}$ has the spectrum $1.5$ on $0<f<2$. Its imaginary part is $\\int_0^2 1.5\\sin(2\\pi ft)\\,\\mathrm{d}f=3\\sin^2(2\\pi t)/(2\\pi t)$, the same.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Multiplying by $+j\\operatorname{sgn}(f)$. That gives $-3\\sin(2\\pi t)\\operatorname{sinc}(2t)$, with the wrong sign.'}]}
  ]}
]},

REAL_HIL,

{ id:'m1-lab-hilbert', module:'M1', nav:'Laboratory {lab} · Hilbert transform', title:'Laboratory {lab} · Hilbert transform',
  objective:'Compare signals with their Hilbert transforms, apply the transform twice, and check energy and orthogonality.',
  keywords:'laboratory hilbert transform tone square wave pulse sinc applied twice orthogonality energy envelope analytic signal interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Hilbert transform'},
  {t:'title', text:'Laboratory {lab} · Hilbert transform'},
  {t:'lede', text:'Choose a signal and see its Hilbert transform. Apply the transform twice, and read the energy and the product integral.'},
  {t:'lab', id:'H'}
]},

{ id:'m1-code-hilbert', module:'M1', nav:'Code · Hilbert transform', title:'The Hilbert transform in code',
  objective:'Compute a Hilbert transform with the FFT, check the worked example, and find an envelope from the analytic signal.',
  keywords:'code matlab python program hilbert transform fft minus j sgn analytic signal envelope sinc',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 2 · Hilbert transform in code'},
  {t:'title', text:'The Hilbert transform in code'},
  {t:'raw', html:()=>CODEBANK.page('m1-code-hilbert')}
]},

/* ---------------------------------------------------------------- 1.7 ---- */
{ id:'m1-bandpass', module:'M1', nav:'Lowpass and bandpass signals', title:'Lowpass and bandpass signals',
  objective:'Write a bandpass signal by its envelope and phase, and by its in-phase and quadrature components.',
  keywords:'lowpass signal bandpass signal carrier envelope phase in phase quadrature components x_i x_q phasor narrowband',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Lowpass and bandpass signals'},
  {t:'title', text:'Lowpass and Bandpass Signals'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['spectrum','waveform']}, svg:figBandpass,
      caption:'Step from a bandpass spectrum, two blocks of width $2W$ at $\\pm f_c$, to a bandpass waveform inside its envelope $\\pm V(t)$.'}
  ], right:[
    {t:'note', kind:'def', head:'Lowpass and bandpass', html:'A <b>lowpass</b> signal has its spectrum around $f=0$. A <b>bandpass</b> signal has it in a band $2W$ around $\\pm f_c$, with $W\\ll f_c$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Envelope and phase, in-phase and quadrature', tex:'\\begin{aligned}x(t)&=V(t)\\cos\\big(2\\pi f_ct+\\theta(t)\\big)\\\\&=V\\cos\\theta\\cos(2\\pi f_ct)-V\\sin\\theta\\sin(2\\pi f_ct)\\\\&=x_I(t)\\cos(2\\pi f_ct)-x_Q(t)\\sin(2\\pi f_ct)\\\\x_I^2+x_Q^2&=V^2(\\cos^2\\theta+\\sin^2\\theta)\\\\&=V^2\\end{aligned}',
        note:'Expand with $\\cos(a+b)=\\cos a\\cos b-\\sin a\\sin b$. Name $x_I=V\\cos\\theta$ and $x_Q=V\\sin\\theta$, both lowpass. $\\theta$ is the angle of the point $(x_I,x_Q)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$x(t)=3\\cos(2\\pi f_ct+\\pi/2)$.<div class="nsep"></div>What are $x_I(t)$ and $x_Q(t)$?',
        ask:{key:'m1-bandpass', choices:['$x_I=3$, $x_Q=0$','$x_I=0$, $x_Q=3$','$x_I=0$, $x_Q=-3$'], answer:1,
          why:'$V=3$ and $\\theta=\\pi/2$: $x_I=3\\cos(\\pi/2)=0$ and $x_Q=3\\sin(\\pi/2)=3$.'}}]}
  ]}
]},

{ id:'m1-cenv', module:'M1', nav:'The complex envelope (1/3)', title:'The complex envelope (1/3)',
  objective:'Define the complex envelope of a bandpass signal and state how its spectrum follows from the spectrum of the signal.',
  keywords:'complex envelope lowpass equivalent x tilde analytic signal pre envelope hilbert transform spectrum shift 2x(f+fc) u(f+fc)',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Lowpass and bandpass signals'},
  {t:'title', text:'The Complex Envelope (1/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$X(f)$','$Z(f)$','$\\tilde{X}(f)$']}, svg:figCenv,
      caption:'Step from $X(f)$ to the analytic signal $z(t)=x(t)+j\\hat{x}(t)$, which keeps twice the positive half, and then down by $f_c$ to $\\tilde{X}(f)$.'}
  ], right:[
    {t:'eq', label:'Complex envelope', tex:'\\tilde{x}(t)=x_I(t)+jx_Q(t)=V(t)\\,e^{j\\theta(t)},\\qquad x(t)=\\operatorname{Re}\\big[\\tilde{x}(t)\\,e^{j2\\pi f_ct}\\big]',
      note:'One lowpass, complex signal holds the whole bandpass signal. $V=|\\tilde{x}|$ and $\\theta=\\angle\\tilde{x}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'From the Hilbert transform', tex:'\\tilde{x}(t)=\\big[x(t)+j\\hat{x}(t)\\big]\\,e^{-j2\\pi f_ct},\\qquad \\tilde{X}(f)=2X(f+f_c)\\,u_{-1}(f+f_c)',
        note:'$x+j\\hat{x}$ removes the negative frequencies and doubles the rest. The factor $e^{-j2\\pi f_ct}$ moves the band from $f_c$ to $0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$x(t)$ fills a band $2W$ around $\\pm f_c$.<div class="nsep"></div>What is the highest frequency in $\\tilde{x}(t)$?',
        ask:{key:'m1-cenv', choices:['$W$','$2W$','$f_c+W$'], answer:0,
          why:'$\\tilde{X}(f)$ is the band moved down by $f_c$, so it fills $|f|<W$.'}}]}
  ]}
]},

{ id:'m1-cenv-b', module:'M1', nav:'The complex envelope (2/3)', title:'The complex envelope (2/3)',
  objective:'Show that the real part of the complex envelope on the carrier is the bandpass signal, and split it into two exponentials.',
  keywords:'derivation complex envelope real part carrier in phase quadrature expansion conjugate two exponentials positive negative frequencies',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Lowpass and bandpass signals'},
  {t:'title', text:'The Complex Envelope (2/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$X(f)$','$Z(f)$','$\\tilde{X}(f)$']}, svg:figCenv,
      caption:'The term $\\tfrac12\\tilde{x}\\,e^{j2\\pi f_ct}$ makes the band at $+f_c$, and its conjugate the band at $-f_c$. Step through to $\\tilde{X}(f)$.'}
  ], right:[
    {t:'eq', label:'Step 1 · The real part on the carrier', tex:'\\begin{aligned}\\tilde{x}\\,e^{j\\phi}&=(x_I+jx_Q)(\\cos\\phi+j\\sin\\phi)\\\\&=x_I\\cos\\phi-x_Q\\sin\\phi+j(x_I\\sin\\phi+x_Q\\cos\\phi)\\\\\\operatorname{Re}\\big[\\tilde{x}\\,e^{j\\phi}\\big]&=x_I\\cos\\phi-x_Q\\sin\\phi\\end{aligned}',
      note:'Write $\\phi=2\\pi f_ct$ and multiply out with $j^2=-1$. The real part is the in-phase and quadrature form of $x(t)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Split into two exponentials', tex:'x(t)=\\tfrac12\\tilde{x}(t)\\,e^{j2\\pi f_ct}+\\tfrac12\\tilde{x}^*(t)\\,e^{-j2\\pi f_ct}',
        note:'Use $\\operatorname{Re}[w]=\\tfrac12(w+w^*)$. $\\tilde{x}$ is lowpass with band $|f|<W$, so the first term lies near $+f_c$ and the second near $-f_c$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A bandpass signal has the constant complex envelope $\\tilde{x}=3e^{j\\pi/2}=3j$.<div class="nsep"></div>What is $x(t)$?',
        ask:{key:'m1-cenv-b', choices:['$3\\cos(2\\pi f_ct)$','$3\\sin(2\\pi f_ct)$','$-3\\sin(2\\pi f_ct)$'], answer:2,
          why:'$x_I=0$ and $x_Q=3$, so $x=x_I\\cos\\phi-x_Q\\sin\\phi=-3\\sin(2\\pi f_ct)$.'}}]}
  ]}
]},

{ id:'m1-cenv-c', module:'M1', nav:'The complex envelope (3/3)', title:'The complex envelope (3/3)',
  objective:'Derive the spectrum of the complex envelope from the spectrum of the bandpass signal, and link it to the analytic signal.',
  keywords:'derivation complex envelope spectrum positive frequencies shift down analytic signal hilbert transform one plus sgn twice the positive half',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Lowpass and bandpass signals'},
  {t:'title', text:'The Complex Envelope (3/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$X(f)$','$Z(f)$','$\\tilde{X}(f)$']}, svg:figCenv,
      caption:'Step from $X(f)$ to $Z(f)$, twice the positive half, and then down by $f_c$ to $\\tilde{X}(f)$.'}
  ], right:[
    {t:'eq', label:'Step 3 · Keep the positive frequencies', tex:'\\begin{aligned}X(f)&=\\tfrac12\\tilde{X}(f-f_c)+\\tfrac12\\tilde{X}^*(-f-f_c)\\\\X(f)&=\\tfrac12\\tilde{X}(f-f_c),\\quad f>0\\\\\\tilde{X}(f)&=2X(f+f_c)\\,u_{-1}(f+f_c)\\end{aligned}',
      note:'Transform Step 2 with the frequency shift and $\\tilde{x}^*\\leftrightarrow\\tilde{X}^*(-f)$. Since $f_c>W$, only the first term is nonzero for $f>0$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The analytic signal', tex:'\\begin{aligned}Z(f)&=X(f)+j\\big[-j\\operatorname{sgn}(f)\\big]X(f)\\\\&=\\big[1+\\operatorname{sgn}(f)\\big]X(f)\\\\&=2X(f)\\,u_{-1}(f)=\\tilde{X}(f-f_c)\\end{aligned}',
        note:'$z=x+j\\hat{x}$. The bracket is $2$ for $f>0$ and $0$ for $f<0$. So $z(t)=\\tilde{x}(t)\\,e^{j2\\pi f_ct}$, and $\\tilde{x}=z\\,e^{-j2\\pi f_ct}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$X(f)$ fills $95<|f|<105$ kHz, and $f_c=100$ kHz.<div class="nsep"></div>Which band does $\\tilde{X}(f)$ fill?',
        ask:{key:'m1-cenv-c', choices:['$|f|<5$ kHz','$|f|<10$ kHz','$95<f<105$ kHz'], answer:0,
          why:'$\\tilde{X}(f)=2X(f+f_c)$ keeps the band at $+f_c$ and moves it down by $100$ kHz.'}}]}
  ]}
]},

{ id:'m1-ex-cenv', module:'M1', nav:'Worked example · in-phase, quadrature and envelope (1/2)', title:'Worked example: in-phase, quadrature and envelope (1/2)',
  objective:'Expand the carrier of a bandpass signal and read off its in-phase and quadrature components.',
  keywords:'worked example passband signal in phase quadrature components expand carrier cosine of a sum phase shift s_i s_q',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: In-Phase, Quadrature and Envelope (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:keyless(figExCenv),
      caption:'The dotted lines mark $\\pm f_c=\\pm50$ Hz. The message $2\\cos(4\\pi t)$ has lines at $\\pm2$ Hz.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$s(t)=2\\cos(4\\pi t)\\cos(100\\pi t+\\pi/3)$.<div class="nsep"></div>Find $s_I(t)$, $s_Q(t)$, the envelope and $|S(f)|$. What is the envelope?',
      ask:{key:'m1-ex-cenv', choices:['$2\\cos(4\\pi t)$','$2|\\cos(4\\pi t)|$','$2$'], answer:1,
        why:'An envelope is a magnitude, $\\sqrt{s_I^2+s_Q^2}$, so it cannot be negative.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Expand the carrier', tex:'\\begin{aligned}\\cos(100\\pi t+\\tfrac\\pi3)&=\\cos\\tfrac\\pi3\\cos(100\\pi t)-\\sin\\tfrac\\pi3\\sin(100\\pi t)\\\\&=\\tfrac12\\cos(100\\pi t)-\\tfrac{\\sqrt3}{2}\\sin(100\\pi t)\\end{aligned}',
        note:'Use $\\cos(a+b)=\\cos a\\cos b-\\sin a\\sin b$, with $\\cos\\tfrac\\pi3=\\tfrac12$ and $\\sin\\tfrac\\pi3=\\tfrac{\\sqrt3}{2}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Match the in-phase and quadrature form', tex:'\\begin{aligned}s(t)&=\\cos(4\\pi t)\\cos(100\\pi t)-\\sqrt3\\cos(4\\pi t)\\sin(100\\pi t)\\\\s_I(t)&=\\cos(4\\pi t)\\\\s_Q(t)&=\\sqrt3\\cos(4\\pi t)\\end{aligned}',
        note:'Multiply Step 1 by $2\\cos(4\\pi t)$. Then compare with $s_I\\cos(2\\pi f_ct)-s_Q\\sin(2\\pi f_ct)$, with $f_c=50$ Hz.'}]}
  ]}
]},

{ id:'m1-ex-cenv-b', module:'M1', nav:'Worked example · in-phase, quadrature and envelope (2/2)', title:'Worked example: in-phase, quadrature and envelope (2/2)',
  objective:'Find the envelope and the magnitude spectrum of the bandpass signal from its in-phase and quadrature components.',
  keywords:'worked example envelope square root s_i s_q magnitude spectrum product to sum lines 48 52 hz sketch',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 2 · Worked example'},
  {t:'title', text:'Worked Example: In-Phase, Quadrature and Envelope (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, sketch:{label:'Sketch $|S(f)|$ on the axes, then check it.'}, svg:figExCenv,
      caption:'The dotted lines mark $\\pm f_c=\\pm50$ Hz. The message $2\\cos(4\\pi t)$ has lines at $\\pm2$ Hz.'}
  ], right:[
    {t:'eq', label:'Step 3 · The envelope', tex:'\\begin{aligned}V(t)&=\\sqrt{s_I^2+s_Q^2}\\\\&=\\sqrt{\\cos^2(4\\pi t)+3\\cos^2(4\\pi t)}\\\\&=2|\\cos(4\\pi t)|\\end{aligned}',
      note:'The root of a square is a magnitude, so the envelope is never negative.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The spectrum', tex:'\\begin{aligned}s(t)&=\\cos\\big(2\\pi\\,52\\,t+\\tfrac\\pi3\\big)+\\cos\\big(2\\pi\\,48\\,t+\\tfrac\\pi3\\big)\\\\|S(f)|&=0.5\\ \\text{at}\\ \\pm48\\ \\text{and}\\ \\pm52\\ \\text{Hz}\\end{aligned}',
        note:'Use $2\\cos a\\cos b=\\cos(a+b)+\\cos(a-b)$ on the given $s(t)$. Each cosine of amplitude $1$ gives two lines of height $\\tfrac12$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Check', html:'Each line of the message at $\\pm2$ Hz, of height $1$, moves to $\\pm f_c$ at half height. That gives $0.5$ at $50\\pm2$ Hz, as in Step 4.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Dropping the $\\pi/3$ and writing $s_Q=0$. The phase splits $s(t)$ between both components.'}]}
  ]}
]},

REAL_BP,

{ id:'m1-lab-bandpass', module:'M1', nav:'Laboratory {lab} · Complex envelope', title:'Laboratory {lab} · Complex envelope',
  objective:'Build bandpass signals from their in-phase and quadrature parts and watch the complex envelope trace its path.',
  keywords:'laboratory complex envelope in phase quadrature envelope phase phasor locus dsb am ssb phase modulation carrier interactive',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Lowpass and bandpass signals'},
  {t:'title', text:'Laboratory {lab} · Complex envelope'},
  {t:'lede', text:'Choose how the message enters $x_I$ and $x_Q$. Watch the waveform, its envelope, and the path of $\\tilde{x}(t)$.'},
  {t:'lab', id:'L'}
]},

{ id:'m1-code-bandpass', module:'M1', nav:'Code · Bandpass signals', title:'Bandpass signals in code',
  objective:'Recover the in-phase and quadrature components by mixing, form the complex envelope with the Hilbert transform, and read a bandpass spectrum.',
  keywords:'code matlab python program in phase quadrature mixing lowpass filter complex envelope hilbert transform fft spectrum',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 2 · Bandpass signals in code'},
  {t:'title', text:'Bandpass signals in code'},
  {t:'raw', html:()=>CODEBANK.page('m1-code-bandpass')}
]},

/* ---------------------------------------------------------------- 1.8 ---- */
{ id:'m1-chain', module:'M1', nav:'From signal to spectrum', title:'From signal to spectrum',
  objective:'Follow one pulse through the tools of the module: its spectrum, a filter, its bandwidth and its place on a carrier.',
  keywords:'summary signal spectrum fourier transform filter bandwidth main lobe carrier bandpass chain tools of the module',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 2 · Summary'},
  {t:'title', text:'From Signal to Spectrum'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$x(t)$','$|X(f)|$','filter','carrier']}, svg:figChain,
      caption:'Step one $1$ ms pulse through its spectrum, an ideal lowpass filter that keeps the main lobe, and a carrier at $5$ kHz.'}
  ], right:[
    {t:'note', kind:'def', head:'The tools of the module', html:'<ol class="steps"><li>Convolution gives the output of an LTI system: $y=x\\star h$.</li><li>The Fourier transform turns it into a product: $Y=XH$.</li><li>Bandwidth, energy and power are read off the spectrum.</li><li>A bandpass signal is carried by its complex envelope $\\tilde{x}(t)$.</li></ol>'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'The thread', html:'Every later module sends a lowpass message on a carrier. Its bandwidth, its power and the filters it meets are all found with these tools.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A $2$ ms pulse passes an ideal lowpass filter that keeps exactly its main lobe.<div class="nsep"></div>What is the cutoff?',
        ask:{key:'m1-chain', choices:['$250$ Hz','$500$ Hz','$1000$ Hz'], answer:1,
          why:'The first zero of $T\\operatorname{sinc}(fT)$ is at $1/T=500$ Hz.'}}]}
  ]}
]},

{ id:'m1-quick', module:'M1', nav:'Quick check', title:'Quick check',
  objective:'Check the module ideas with six short predictions.',
  keywords:'quick check predict convolution fourier series dc coefficient 3 db bandwidth power of two tones hilbert transform in phase component',
  budget:'a set of six prediction cards. The questions carry no figure',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Quick check'},
  {t:'title', text:'Quick check'},
  {t:'grid', cols:3, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'Convolution', html:'The peak of $\\Pi(t)\\star\\Pi(t)$ is',
      ask:{key:'m1-qc0', choices:['$0.5$','$1$','$2$'], answer:1,
        why:'The result is $\\Lambda(t)$. At $t=0$ the two pulses overlap fully, over a length of $1$.'}}],
    [{t:'note', kind:'def', head:'Fourier series', html:'A train of pulses of height $2$ and duty cycle $25\\%$ has $x_0$ equal to',
      ask:{key:'m1-qc1', choices:['$0.25$','$0.5$','$2$'], answer:1,
        why:'$x_0$ is the average: $2\\times0.25=0.5$.'}}],
    [{t:'note', kind:'def', head:'3 dB bandwidth', html:'The filter $H(f)=1/(1+jf/2000)$ has a $3$ dB bandwidth of',
      ask:{key:'m1-qc2', choices:['$1$ kHz','$2$ kHz','$4$ kHz'], answer:1,
        why:'$|H(2000)|^2=1/2$, so half power falls at $2$ kHz.'}}],
    [{t:'note', kind:'def', head:'Power', html:'$3\\cos(2\\pi\\,100t)+4\\sin(2\\pi\\,300t)$ has power',
      ask:{key:'m1-qc3', choices:['$7$','$12.5$','$25$'], answer:1,
        why:'Tones at different frequencies add their powers: $9/2+16/2=12.5$.'}}],
    [{t:'note', kind:'def', head:'Hilbert transform', html:'The Hilbert transform of $\\cos(2\\pi f_0t+\\pi/6)$ is',
      ask:{key:'m1-qc4', choices:['$\\sin(2\\pi f_0t+\\pi/6)$','$-\\sin(2\\pi f_0t+\\pi/6)$','$-\\cos(2\\pi f_0t+\\pi/6)$'], answer:0,
        why:'The phase falls by $90^\\circ$, and $\\cos(\\phi-90^\\circ)=\\sin\\phi$.'}}],
    [{t:'note', kind:'def', head:'In-phase component', html:'For $x(t)=4\\cos(2\\pi f_ct+\\pi)$, $x_I(t)$ is',
      ask:{key:'m1-qc5', choices:['$4$','$0$','$-4$'], answer:2,
        why:'$x_I=V\\cos\\theta=4\\cos\\pi=-4$.'}}]
  ]}
]},

{ id:'m1-synth', module:'M1', nav:'Summary', title:'Module 2 summary',
  objective:'Collect the results this module contributes to the rest of the course.',
  keywords:'summary signals linear systems convolution fourier series fourier transform filters bandwidth energy power spectral density hilbert transform complex envelope recall',
  dark:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 2 · Summary'},
  {t:'title', text:'Module 2 summary'},
  /* Twelve results as prompts, in the order of the module: the student answers
     each one aloud, then opens the card. */
  {t:'raw', html:()=>RECALL.deck('m1', [
    {q:'How is the output of an LTI system found in time?', glyph:G1.conv,
     a:'$y(t)=x(t)\\star h(t)=\\int x(\\tau)h(t-\\tau)\\,\\mathrm{d}\\tau$, with $h(t)$ the response to $\\delta(t)$.'},
    {q:'What does an impulse do inside an integral?', glyph:G1.imp,
     a:'It sifts: $\\int x(t)\\delta(t-t_0)\\,\\mathrm{d}t=x(t_0)$.'},
    {q:'How are the Fourier-series coefficients found?', glyph:G1.fs,
     a:'$x_n=\\tfrac{1}{T_0}\\int_{T_0}x(t)e^{-j2\\pi nt/T_0}\\,\\mathrm{d}t$. Through an LTI system each line is scaled by $H(n/T_0)$.'},
    {q:'What is the transform of a pulse?', glyph:G1.sinc,
     a:'$\\Pi(t/T)\\leftrightarrow T\\operatorname{sinc}(fT)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$ and the first zero at $1/T$.'},
    {q:'What do a delay and duality do to a transform?', glyph:G1.shift,
     a:'$x(t-t_0)\\leftrightarrow e^{-j2\\pi ft_0}X(f)$, and $X(t)\\leftrightarrow x(-f)$.'},
    {q:'What does a carrier do to a spectrum?', glyph:G1.mod,
     a:'$x(t)\\cos(2\\pi f_ct)\\leftrightarrow\\tfrac12X(f-f_c)+\\tfrac12X(f+f_c)$.'},
    {q:'What does a filter do in frequency?', glyph:G1.filt,
     a:'It multiplies: $Y(f)=X(f)H(f)$. An ideal filter keeps its band and removes the rest.'},
    {q:'Which bandwidth measures were used?', glyph:G1.bw,
     a:'Absolute, null-to-null or main lobe, $3$ dB, and RMS: $W_{\\text{rms}}^2=\\int f^2|G|^2\\,\\mathrm{d}f/\\int|G|^2\\,\\mathrm{d}f$.'},
    {q:'How is energy read from the spectrum?', glyph:G1.energy,
     a:'Rayleigh: $\\mathcal{E}_x=\\int|X(f)|^2\\,\\mathrm{d}f$. $\\mathcal{G}_x(f)=|X(f)|^2$ is the transform of $R_x(\\tau)$.'},
    {q:'How does power pass a filter?', glyph:G1.psd,
     a:'$S_y(f)=|H(f)|^2S_x(f)$ and $P=\\int S(f)\\,\\mathrm{d}f$. A periodic signal has $P_x=\\sum|x_n|^2$.'},
    {q:'What is the Hilbert transform?', glyph:G1.hil,
     a:'$\\mathcal{F}[\\hat{x}]=-j\\operatorname{sgn}(f)X(f)$: every frequency $90^\\circ$ late, so $\\cos\\to\\sin$ and $\\hat{\\hat{x}}=-x$.'},
    {q:'How is a bandpass signal written by lowpass signals?', glyph:G1.cenv,
     a:'$x=x_I\\cos(2\\pi f_ct)-x_Q\\sin(2\\pi f_ct)=\\operatorname{Re}[\\tilde{x}e^{j2\\pi f_ct}]$, with $\\tilde{x}=x_I+jx_Q=Ve^{j\\theta}$.'}
  ], {cols:2})},
  {t:'reveal', at:1, items:[
    {t:'note', kind:'ok', head:'Method', html:'<span style="color:var(--graphite)">Move to the frequency domain whenever a system or a carrier is involved. Read the bandwidth, the energy or the power from the spectrum. Write a bandpass signal by its complex envelope. Module 3 uses these steps for amplitude modulation.</span>'}]}
]},

/* Four optional projects for students who want to try the module on their own
   computer. They carry no grade and no code. The briefs state no numerical
   answer, so they need no line in verify/. */
{ id:'m1-projects', module:'M1', nav:'Projects to try', title:'Projects to try',
  objective:'Offer four optional projects that use the module on real and computed signals.',
  keywords:'projects matlab python gibbs phenomenon square wave audio room echo convolution impulse response bandwidth of speech and music analytic signal envelope',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Projects'},
  {t:'title', text:'Projects to try'},
  {t:'raw', html:()=>PROJECTS.deck('m1', [
    {title:'Hear a Fourier series', glyph:G1.gibbs,
     aim:'Build a square wave from its harmonics, one at a time, and listen as it sharpens.',
     learn:['The coefficients $x_n$ of a square wave.',
            'How the partial sum approaches the wave.',
            'The overshoot at each jump that does not go away.'],
     steps:['Write the coefficients of a $\\pm1$ square wave at $220$ Hz.',
            'Play the partial sums with $1$, $3$, $5$ and $15$ harmonics, each for a second.',
            'Plot one period of each sum beside the square wave.',
            'Measure the peak of each sum near a jump.'],
     look:'The tone turns from a flute to a buzz. The overshoot near each jump does not shrink as harmonics are added. It only moves closer to the jump.'},
    {title:'The echo of a room', glyph:G1.echo,
     aim:'Record a clap in a room and use it as the impulse response of the room.',
     learn:['An impulse response measured from a short sound.',
            'Convolution as the output of an LTI system.',
            'The same output by multiplying spectra.'],
     steps:['Record a sharp clap in a large room and in a small one.',
            'Record a few seconds of dry speech close to the microphone.',
            'Convolve the speech with each clap and listen.',
            'Repeat with the FFT, multiplying the spectra, and compare the two outputs.'],
     look:'The speech takes on the sound of each room. The two methods give the same output up to rounding, and the FFT is much faster for long recordings.'},
    {title:'The bandwidth of a voice', glyph:G1.bw,
     aim:'Measure the bandwidth of speech and of music by more than one definition.',
     learn:['The energy spectral density of a recording.',
            'Bandwidth that holds a set share of the energy.',
            'Why different definitions give different numbers.'],
     steps:['Record speech and a piece of music, each about ten seconds long.',
            'Compute $|X(f)|^2$ with the FFT and plot it in decibels.',
            'Find the band that holds $90\\%$ and $99\\%$ of the energy, and the RMS bandwidth.',
            'Lowpass filter each recording at those bands and listen.'],
     look:'Speech holds most of its energy below a few kilohertz, so a telephone band keeps it clear. Music loses its brightness at the same cutoff. The RMS figure sits well inside the $99\\%$ band.'},
    {title:'An envelope from a recording', glyph:G1.iq,
     aim:'Find the envelope of a plucked string with the analytic signal.',
     learn:['The Hilbert transform computed with the FFT.',
            'The analytic signal $x+j\\hat{x}$ and its magnitude.',
            'The complex envelope and its slowly changing phase.'],
     steps:['Record one note of a guitar or a piano.',
            'Form $\\hat{x}$ with the FFT and the magnitude $|x+j\\hat{x}|$.',
            'Plot the note with its envelope on the same axes.',
            'Multiply by $e^{-j2\\pi f_ct}$ at the pitch of the note and plot the phase.'],
     look:'The envelope rises fast and decays slowly, as the ear hears it. The phase drifts a little, because the string is not exactly at the pitch you chose.'}
  ])}
]},

/* ---- END OF SECTIONS ---- */
];

window.SCENES_M1 = SC;
})();
