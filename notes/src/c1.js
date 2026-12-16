/* Course notes — front matter and Chapter 2.

   The front matter lives here because Chapter 2 is the first chapter file the
   builder finds. Module 1 is an orientation and has no chapter of its own.

   Chapter 2 carries the teaching slides of Module 2 in their order, one h3 to a
   slide, with the step each slide leaves out written back in. A slide split
   into parts is one h3 here, and a split worked example is one example. Every
   figure below is drawn from the same data as the slide figure it stands for;
   a figure played in frames is shown at the frame its caption names. */
(function(){
const P=PLOT, C=P.COL;

/* ---- the canvas and the shared shapes of the module --------------------- */
const SZ  = o => Object.assign({w:560,h:380,pad:{l:58,r:26,t:24,b:44}}, o);
const EXO = o => Object.assign({w:520,h:250,pad:{l:60,r:26,t:24,b:40},ytarget:3}, o);
/* A slide figure is drawn for a column of the stage; on the page it is set
   narrower than the text so that its labels keep a readable size. */
const narrow = (s, pct) => `<div style="max-width:${pct}%;margin:0 auto">${s}</div>`;
const place = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
/* panels stacked top to bottom in one figure */
const stack = (w, parts) => { let y = 0, s = '';
  parts.forEach(([svg, h]) => { s += place(svg, 0, y, w, h); y += h; });
  return `<svg viewBox="0 0 ${w} ${y}" xmlns="http://www.w3.org/2000/svg" role="img">${s}</svg>`; };
const TAU = 2*Math.PI;
/* a seeded generator, so every irregular figure is the same on every build */
function rng(seed){ let a=seed>>>0; return function(){
  a=(a+0x6D2B79F5)>>>0; let t=Math.imul(a^(a>>>15),1|a);
  t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }

/* the signals of the module: Pi(t), Lambda(t), sinc(x) = sin(pi x)/(pi x) */
const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI*x)/(Math.PI*x);
/* a piecewise-constant signal: corners [t, value] joined in order */
const pw = (a, pts, o) => a.poly(pts, o);
/* a gallery's four figures as two rows of two, each with its caption */
const gallery = figs => [0,2].map(i=>({t:'figrow', n:2, items:figs.slice(i,i+2).map(([svg,cap])=>({svg, cap}))}));

/* ---- the chapter opening: a 1 ms pulse through a 1.5 kHz lowpass filter -- */
/* y(t) = x(t) * 2W sinc(2Wt) with W = 1.5 kHz, numerically on a fine grid */
const OPEN_Y = (() => { const out = [], W = 1.5, N = 600;
  for(let i=0;i<=200;i++){ const t = -2 + 4*i/200; let s = 0;
    for(let k=0;k<N;k++){ const u = -0.5 + (k+0.5)/N; s += 2*W*sinc(2*W*(t-u))/N; }
    out.push([t, s]); }
  return out; })();
function figOpenSpec(){
  const a = P.Axes(EXO({xr:[-4,4],yr:[-0.3,1.45],xlabel:'f\\;(\\text{kHz})',ylabel:'X(f)',xstep:1,ytarget:3}));
  a.poly([[-4,0],[-1.5,0],[-1.5,1.25],[1.5,1.25],[1.5,0],[4,0]], {color:C.h, width:1.6, dash:'6 4'});
  a.curve(f=>sinc(f), {color:C.mid, width:2.2, n:800});
  a.note(1.6, 1.3, 'H(f)', {tex:true, color:C.h, fs:13});
  return a.svg();
}
function figOpenOut(){
  const a = P.Axes(EXO({xr:[-2,2],yr:[-0.2,1.35],xlabel:'t\\;(\\text{ms})',ylabel:'x(t),\\;y(t)',xstep:1,ytarget:3}));
  const yAt = t => { const u = (t+2)/4*200, k = Math.max(0, Math.min(199, Math.floor(u)));
    return OPEN_Y[k][1] + (u-k)*(OPEN_Y[k+1][1]-OPEN_Y[k][1]); };
  a.curve(t=>Math.abs(t)<0.5?1:0, {color:C.in, width:1.5, dash:'6 4', n:1601});
  a.curve(yAt, {color:C.out, width:2.4, n:400});
  return a.svg();
}

/* ---- 1.1 signals and systems -------------------------------------------- */
/* The five signals, each on its own small axes, three over two. */
function figFive(){
  const W = 300, H = 180;
  const ax = () => P.Axes({w:W,h:H,xr:[-3,3],yr:[-1.4,1.4],xlabel:'t',pad:{l:40,r:16,t:20,b:36},xstep:1,ystep:1});
  const p = [];
  let a = ax(); pw(a, [[-3,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[3,0]], {color:C.in, width:2.2});
  a.note(0.7, 1.1, '\\Pi(t)', {tex:true, color:C.in, fs:14}); p.push(a.svg());
  a = ax(); pw(a, [[-3,0],[-1,0],[0,1],[1,0],[3,0]], {color:C.in, width:2.2});
  a.note(0.7, 1.1, '\\Lambda(t)', {tex:true, color:C.in, fs:14}); p.push(a.svg());
  a = ax(); a.curve(sinc, {color:C.in, width:2.2, n:900});
  a.note(0.7, 1.1, '\\operatorname{sinc}(t)', {tex:true, color:C.in, fs:14}); p.push(a.svg());
  a = ax(); pw(a, [[-3,-1],[0,-1]], {color:C.in, width:2.2}); pw(a, [[0,1],[3,1]], {color:C.in, width:2.2});
  a.point(0, 0, {color:C.in}); a.note(-2.7, 0.5, '\\operatorname{sgn}(t)', {tex:true, color:C.in, fs:14}); p.push(a.svg());
  a = ax(); pw(a, [[-3,0],[0,0],[0,1],[3,1]], {color:C.in, width:2.2});
  a.note(-2.7, 0.5, 'u_{-1}(t)', {tex:true, color:C.in, fs:14}); p.push(a.svg());
  let s = '';
  p.forEach((svg,i)=>{ const r = i<3 ? 0 : 1, c = i<3 ? i : i-3 + 0.5; s += place(svg, c*W, r*H, W, H); });
  return `<svg viewBox="0 0 ${3*W} ${2*H}" xmlns="http://www.w3.org/2000/svg" role="img">${s}</svg>`;
}
/* the impulse: pulses of area 1 growing narrower, then x(t) delta(t - 1) */
const xSift = t => 1 + 0.8*Math.sin(Math.PI*t/2);
function figImpulse(f){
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
  } else {
    a.curve(xSift, {color:C.in, width:1.4, dash:'6 4', n:500});
    a.note(-1.8, 1.5, 'x(t)', {tex:true, color:C.in});
    a.impulse(1, xSift(1), {color:C.out, labelText:'1.8'});
    a.note(1.32, 2.8, 'x(1)\\,\\delta(t-1)', {tex:true, color:C.out});
  }
  return a.svg();
}
/* an LTI system: the block diagram and the impulse response 3e^{-3t}u_{-1}(t) */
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
/* Example 2.1: x(t) = 2 Pi(t/2), h(t) = Pi(t - 1/2) and their trapezoid */
function figExConv(){
  const a = P.Axes(SZ({xr:[-2,3],yr:[-0.2,2.6],xlabel:'t',ylabel:'\\text{amplitude}',xstep:1,ystep:1}));
  pw(a, [[-2,0],[-1,0],[-1,2],[1,2],[1,0],[3,0]], {color:C.in, width:1.5, dash:'6 5'});
  a.note(-0.85, 2.25, 'x(t)', {tex:true, color:C.in, fs:14});
  pw(a, [[-2,0],[0,0],[0,1],[1,1],[1,0],[3,0]], {color:C.h, width:1.5, dash:'3 4'});
  a.note(0.25, 1.18, 'h(t)', {tex:true, color:C.h, fs:14});
  pw(a, [[-2,0],[-1,0],[0,2],[1,2],[2,0],[3,0]], {color:C.out, width:2.6});
  a.note(1.62, 1.35, 'y(t)', {tex:true, color:C.out, fs:14});
  return a.svg();
}
const HR = (() => { const r = rng(11), out = [];
  for(let i=0;i<=120;i++){ const t = i/2; out.push([t, 72 + 8*Math.sin(TAU*t/45) + 5*(r()-0.5)*2 + (t>30?6:0)]); }
  return out; })();
const HR_AVG = HR.map(([t]) => { const T = 10; let s = 0, n = 0;
  HR.forEach(([u,v]) => { if(u <= t && u > t - T){ s += v; n++; } });
  return [t, s/n]; });
const GAL_BASICS = [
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
];

/* ---- 1.2 Fourier series ------------------------------------------------- */
/* the train: period 4 ms, pulses of height 1 and width 1 ms, x_n = (1/4) sinc(n/4) */
const fsX  = n => 0.25*sinc(n/4);
const fsTrain = t => { const u = ((t % 4) + 6) % 4 - 2; return Math.abs(u) < 0.5 ? 1 : 0; };
const fsSum = (N, t) => { let s = fsX(0); for(let n=1;n<=N;n++) s += 2*fsX(n)*Math.cos(TAU*n*t/4); return s; };
function figFs(N){
  const a = P.Axes(SZ({xr:[-6,6],yr:[-0.3,1.35],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{amplitude}',xstep:2,ystep:0.5}));
  a.curve(fsTrain, {color:C.in, width:1.5, dash:'6 4', n:2400});
  a.curve(t=>fsSum(N, t), {color:C.mid, width:2.4, n:1200});
  a.note(2.1, 1.18, `N=${N}`, {tex:true, color:C.mid, fs:15});
  return a.svg();
}
function figExFs(){
  const a = P.Axes(SZ({xr:[-3.2,3.2],yr:[-0.1,0.32],xlabel:'f\\;(\\text{kHz})',ylabel:'x_n',xstep:1,ystep:0.1}));
  a.curve(f=>0.25*sinc(f), {color:C.muted, width:1.3, dash:'6 5', n:900});
  a.note(1.45, 0.17, '\\tfrac14\\operatorname{sinc}(f\\tau)', {tex:true, color:C.muted, fs:13});
  const pts = []; for(let n=-12;n<=12;n++) pts.push([n/4, fsX(n)]);
  a.stem(pts, {color:C.in});
  return a.svg();
}
/* the train through an ideal lowpass filter of cutoff 600 Hz, the output frame */
function figFsLti(){
  const a = P.Axes(SZ({xr:[-2.2,2.2],yr:[-0.08,0.36],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{line weight}',xstep:0.5,ystep:0.1}));
  a.poly([[-2.2,0],[-0.6,0],[-0.6,0.28],[0.6,0.28],[0.6,0],[2.2,0]], {color:C.h, width:1.8, dash:'7 4'});
  a.note(0.66, 0.31, 'H(f)', {tex:true, color:C.h, fs:14});
  const pts = []; for(let n=-8;n<=8;n++) pts.push([n/4, fsX(n)]);
  a.stem(pts.filter(([x])=>Math.abs(x)>0.6), {color:C.in, r:2.4, width:1});
  a.stem(pts.filter(([x])=>Math.abs(x)<0.6), {color:C.out});
  return a.svg();
}
const GAL_FS = [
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
];

/* ---- 1.3 the Fourier transform ------------------------------------------ */
/* the lines T0 x_n of a train of 1 ms pulses, or the transform they fill */
function figFt(T0){
  const a = P.Axes(SZ({xr:[-3.2,3.2],yr:[-0.3,1.2],xlabel:'f\\;(\\text{kHz})',ylabel:'T_0x_n,\\;X(f)\\;(\\text{ms})',xstep:1,ystep:0.5}));
  a.curve(sinc, {color:C.muted, width:1.2, dash:'6 5', n:900});
  if(T0){
    const pts = []; for(let n=-Math.floor(3.2*T0); n<=Math.floor(3.2*T0); n++) pts.push([n/T0, sinc(n/T0)]);
    a.stem(pts, {color:C.in, r:3.4, width:1.8});
    a.note(1.55, 0.95, `T_0=${T0}\\ \\text{ms}`, {tex:true, color:C.in, fs:14});
  } else {
    a.curve(sinc, {color:C.in, width:2.4, n:900});
    a.note(1.55, 0.95, 'T_0\\to\\infty', {tex:true, color:C.in, fs:14});
  }
  return a.svg();
}
function figExRect(){
  const a = P.Axes(SZ({xr:[-4.3,4.3],yr:[-0.6,2.4],xlabel:'f\\;(\\text{kHz})',ylabel:'X(f)\\;(\\text{ms})',xstep:1,ystep:0.5}));
  a.curve(f=>2*sinc(f), {color:C.in, width:2.4, n:900});
  a.note(0.25, 2.2, '2T', {tex:true, color:C.in, fs:14});
  return a.svg();
}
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
function figExSgn(){
  const m = P.Axes({w:560,h:200,xr:[-3,3],yr:[0,1.6],xlabel:'f\\;(\\text{Hz})',ylabel:'|X(f)|',pad:{l:58,r:26,t:24,b:40},xstep:1,ystep:0.5});
  m.curve(f=>Math.abs(f)<0.1?NaN:1/(Math.PI*Math.abs(f)), {color:C.in, width:2.4, n:1200});
  m.note(0.55, 1.2, '\\frac{1}{\\pi|f|}', {tex:true, color:C.in, fs:13});
  const p = P.Axes({w:560,h:200,xr:[-3,3],yr:[-110,110],xlabel:'f\\;(\\text{Hz})',ylabel:'\\angle X(f)\\;(^\\circ)',pad:{l:58,r:26,t:24,b:40},xstep:1,yticksOverride:[-90,0,90]});
  p.poly([[-3,90],[0,90]], {color:C.in, width:2.4});
  p.poly([[0,-90],[3,-90]], {color:C.in, width:2.4});
  return stack(560, [[m.svg(),200],[p.svg(),200]]);
}
/* |X(f)| of Pi(t) and the copy moved to 4 kHz by e^{j 2 pi 4 t} */
function figShiftFt(){
  const a = P.Axes(SZ({xr:[-7,7],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'|X(f)|\\;(\\text{ms})',xstep:2,ystep:0.5}));
  a.curve(x=>Math.abs(sinc(x)), {color:C.in, width:1.3, dash:'6 4', n:1200});
  a.curve(x=>Math.abs(sinc(x-4)), {color:C.mid, width:2.4, n:1200});
  a.note(4.5, 1.08, '|X(f-4)|', {tex:true, color:C.mid, fs:14});
  a.note(-3.6, 1.08, '|X(f)|', {tex:true, color:C.in, fs:14});
  return a.svg();
}
function figExDual(){
  const a = P.Axes(SZ({xr:[-3.2,3.2],yr:[-0.35,1.25],xlabel:'t\\;(\\text{ms})',ylabel:'g(t)',xstep:0.5,ystep:0.5}));
  a.curve(t=>sinc(2*t), {color:C.in, width:2.4, n:900});
  return a.svg();
}
function figExMod(){
  const a = P.Axes(SZ({xr:[-9,9],yr:[0,1.2],xlabel:'f\\;(\\text{kHz})',ylabel:'|G(f)|\\;(\\text{ms})',xstep:3,ystep:0.5}));
  a.curve(x=>Math.abs(sinc(x)), {color:C.muted, width:1.3, dash:'6 5', n:1500});
  a.note(0.45, 1.06, '|X(f)|', {tex:true, color:C.muted, fs:13});
  a.curve(x=>0.5*Math.abs(sinc(x-5)+sinc(x+5)), {color:C.in, width:2.4, n:1500});
  return a.svg();
}
/* Lambda(t) = Pi * Pi over sinc^2(f) */
function figFtConv(){
  P.hOverride = null;
  const tA = P.Axes({w:560,h:190,xr:[-2,2],yr:[-0.1,1.3],xlabel:'t',ylabel:'x(t)',pad:{l:58,r:26,t:24,b:40},xstep:1,ystep:0.5});
  pw(tA, [[-2,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[2,0]], {color:C.in, width:1.3, dash:'6 4'});
  pw(tA, [[-2,0],[-1,0],[0,1],[1,0],[2,0]], {color:C.out, width:2.4});
  tA.note(1.05, 1.08, '\\Pi*\\Pi=\\Lambda', {tex:true, color:C.out, fs:14});
  const fA = P.Axes({w:560,h:190,xr:[-4,4],yr:[-0.3,1.2],xlabel:'f',ylabel:'X(f)',pad:{l:58,r:26,t:24,b:40},xstep:1,ystep:0.5});
  fA.curve(sinc, {color:C.in, width:1.3, dash:'6 4', n:900});
  fA.curve(x=>sinc(x)**2, {color:C.out, width:2.4, n:900});
  fA.note(1.3, 0.95, '\\operatorname{sinc}^2(f)', {tex:true, color:C.out, fs:14});
  return stack(560, [[tA.svg(),190],[fA.svg(),190]]);
}
/* an impulse train of period 2 and its transform, impulses 1/2 apart of weight 1/2 */
function figFtPeriodic(f){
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
const GAL_FT = [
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
];

/* ---- 1.4 filters and bandwidth ------------------------------------------ */
const cheb = (n, x) => Math.abs(x) <= 1 ? Math.cos(n*Math.acos(x)) : Math.cosh(n*Math.acosh(Math.abs(x)));
function figFilters(f){
  const a = P.Axes(SZ({xr:[-6,6],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'|H(f)|',xstep:2,ystep:0.5}));
  const band = (lo, hi) => { a.rect(lo, 0, hi, 1, {fill:C.dec.h}); a.rect(-hi, 0, -lo, 1, {fill:C.dec.h}); };
  if(f===2){ band(2, 4); pw(a, [[-6,0],[-4,0],[-4,1],[-2,1],[-2,0],[2,0],[2,1],[4,1],[4,0],[6,0]], {color:C.h, width:2.4});
    a.span(2, 4, 1.15, 'W_2-W_1', {tex:true, color:C.h}); }
  if(f===3){
    a.curve(x=>1/Math.sqrt(1 + Math.pow(Math.abs(x)/2, 10)), {color:C.h, width:2.4, n:800});
    a.curve(x=>1/Math.sqrt(1 + 0.25*cheb(5, Math.abs(x)/1.9326)**2), {color:C.mid, width:2.2, n:1600});
    a.note(2.5, 0.75, '\\text{Butterworth}', {tex:true, color:C.h, fs:13});
    a.note(-5.8, 1.15, '\\text{Chebyshev}', {tex:true, color:C.mid, fs:13});
  }
  return a.svg();
}
/* main lobe of a 0.5 ms pulse at baseband, and the same pulse at 6 kHz */
function figBw(f){
  const a = P.Axes(SZ({xr:[-9,9],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'|X(f)|',xstep:3,ystep:0.5}));
  if(f===1){ a.curve(x=>Math.abs(sinc(x/2)), {color:C.in, width:2.4, n:1200});
    a.span(0, 2, 1.15, '1/T', {tex:true, color:C.muted}); }
  if(f===2){ a.curve(x=>0.5*Math.abs(sinc((x-6)/2) + sinc((x+6)/2)), {color:C.in, width:2.4, n:1500});
    a.span(4, 8, 0.65, '2/T', {tex:true, color:C.muted}); }
  return a.svg();
}
function fig3db(){
  const a = P.Axes(SZ({xr:[-40,40],yr:[0,1.2],xlabel:'f\\;(\\text{kHz})',ylabel:'|H(f)|',xticksOverride:[-30,-20,-10,0,10,20,30],ystep:0.25}));
  a.curve(x=>1/Math.sqrt(1 + (x/10)**2), {color:C.h, width:2.4, n:800});
  a.hline(1/Math.SQRT2, {color:C.muted});
  a.vline(10, {color:C.muted}); a.vline(-10, {color:C.muted});
  a.note(14, 0.79, '1/\\sqrt2', {tex:true, color:C.muted, fs:13});
  return a.svg();
}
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
function figTbp(T){
  P.hOverride = null;
  const tA = P.Axes({w:560,h:190,xr:[-2,2],yr:[0,1.3],xlabel:'t\\;(\\text{ms})',ylabel:'x(t)',pad:{l:58,r:26,t:24,b:40},xstep:1,ystep:0.5});
  pw(tA, [[-2,0],[-T/2,0],[-T/2,1],[T/2,1],[T/2,0],[2,0]], {color:C.in, width:2.4});
  tA.span(-T/2, T/2, 1.15, '', {color:C.muted}).note(T/2 + 0.08, 1.12, `T=${T}\\ \\text{ms}`, {tex:true, color:C.muted});
  const fA = P.Axes({w:560,h:190,xr:[-4.5,4.5],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'|X(f)|/T',pad:{l:58,r:26,t:24,b:40},xstep:1,ystep:0.5});
  fA.curve(x=>Math.abs(sinc(x*T)), {color:C.in, width:2.4, n:1200});
  fA.span(0, 1/T, 1.15, '', {color:C.muted}).note(1/T + 0.1, 1.12, `1/T=${1/T}\\ \\text{kHz}`, {tex:true, color:C.muted});
  return stack(560, [[tA.svg(),190],[fA.svg(),190]]);
}
const GAL_BW = [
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
];

/* ---- 1.5 power and energy ----------------------------------------------- */
function figEnergy(f){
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
function figEsd(f){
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
function figExEsd(){
  const a = P.Axes(SZ({xr:[-1,1],yr:[0,0.62],xlabel:'\\tau\\;(\\text{s})',ylabel:'R_x(\\tau)',xstep:0.25,ystep:0.1}));
  a.curve(t=>0.5*Math.exp(-4*Math.abs(t)), {color:C.in, width:2.4, n:800});
  a.note(0.06, 0.53, 'R_x(0)=0.5', {tex:true, color:C.in, fs:13});
  return a.svg();
}
function figExEsdG(){
  const G = f => 1/(4 + Math.PI*Math.PI*f*f), W = 2/Math.PI;
  const a = P.Axes(SZ({xr:[-3,3],yr:[0,0.3],xlabel:'f\\;(\\text{Hz})',ylabel:'\\mathcal{G}_x(f)',xstep:1,ystep:0.05}));
  a.area(G, -W, W, {color:C.dec.h});
  [-W, W].forEach(x=>a.vline(x, {color:C.h, dash:'2 3'}));
  a.note(0.75, 0.16, '\\text{area }0.25', {tex:true, color:C.h, fs:13});
  a.curve(G, {color:C.in, width:2.4, n:800});
  a.note(0.12, 0.27, '\\mathcal{G}_x(0)=0.25', {tex:true, color:C.in, fs:13});
  return a.svg();
}
const SQP = n => n % 2 ? 4/(Math.PI*n)**2 : 0;
function figPsd(f){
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
function figExPsd(){
  const a = P.Axes(SZ({xr:[-260,260],yr:[0,4.6],xlabel:'f\\;(\\text{Hz})',ylabel:'S(f)',xticksOverride:[-200,-100,-50,0,50,100,200],ystep:1}));
  a.curve(x=>4/(1 + (x/100)**2), {color:C.h, width:1.6, dash:'7 4', n:600});
  a.note(112, 2.55, '4\\,|H(f)|^2', {tex:true, color:C.h, fs:13});
  [[-200,1],[-50,4],[50,4],[200,1]].forEach(([x,w])=>a.impulse(x, w, {color:C.muted, opacity:0.4, width:1.2, label:false}));
  [[-200,0.2],[200,0.2]].forEach(([x,w])=>a.impulse(x, w, {color:C.out, labelText:String(w)}));
  [-50,50].forEach(x=>a.impulse(x, 3.2, {color:C.out, label:false}));
  a.note(44, 2.5, '(3.2)', {tex:true, color:C.out, fs:13, anchor:'end'}).note(-44, 2.5, '(3.2)', {tex:true, color:C.out, fs:13});
  return a.svg();
}
const GAL_PE = [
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
];

/* ---- 1.6 Hilbert transform ---------------------------------------------- */
function figHilbert(f){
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
function figHilProps(f){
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
function figExHil(){
  const a = P.Axes(SZ({xr:[-3,3],yr:[-1.05,1.05],xlabel:'f\\;(\\text{Hz})',ylabel:'\\operatorname{Im}\\mathcal{F}[\\hat{x}]',xstep:1,ystep:0.25}));
  pw(a, [[-3,0],[-2,0],[-2,0.75],[2,0.75],[2,0],[3,0]], {color:C.muted, width:1.4, dash:'6 5'});
  a.note(1.05, 0.84, 'X(f)', {tex:true, color:C.muted, fs:13});
  pw(a, [[-3,0],[-2,0],[-2,0.75],[0,0.75],[0,-0.75],[2,-0.75],[2,0],[3,0]], {color:C.out, width:2.4});
  return a.svg();
}
const GAL_HIL = [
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
];

/* ---- 1.7 lowpass and bandpass signals ----------------------------------- */
const BPW = 1.5, BPC = 8;
const bpShape = u => Math.abs(u) < BPW ? 0.55 + 0.3*u/BPW : 0;
const bpPoly = (a, c, k, opt) => pw(a, [[c-BPW-1e-6,0],[c-BPW,k*bpShape(-BPW+1e-6)],[c+BPW,k*bpShape(BPW-1e-6)],[c+BPW+1e-6,0]], opt);
function figBandpass(f){
  if(f === 0){
    const a = P.Axes(SZ({xr:[-11,11],yr:[0,1.25],xlabel:'f',ylabel:'|X(f)|',xticksOverride:[-8,0,8],ystep:0.5}));
    [BPC,-BPC].forEach(c=>{ a.area(x=>c>0 ? bpShape(x-c) : bpShape(-(x-c)), c-BPW, c+BPW, {color:C.dec.in}); });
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
function figCenv(f){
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
function figExCenv(){
  const a = P.Axes(SZ({xr:[-62,62],yr:[0,0.72],xlabel:'f\\;(\\text{Hz})',ylabel:'|S(f)|',xticksOverride:[-50,0,50],ystep:0.25}));
  a.vline(50, {color:C.muted}); a.vline(-50, {color:C.muted});
  a.note(50.8, 0.66, 'f_c', {tex:true, color:C.muted, fs:13});
  [-52,-48,48,52].forEach(x=>a.impulse(x, 0.5, {color:C.out, label:x === 52, labelText:'0.5'}));
  return a.svg();
}
const GAL_BP = [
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
];

/* ---- 1.8 summary: one pulse through the chain ----------------------------- */
function figChain(f){
  const a = P.Axes(SZ({xr:[-7.5,7.5],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:f===2?'|Y(f)|':'|U(f)|',xstep:1,yticksOverride:f===3?[0.5,1]:[]}));
  if(f === 2){
    a.note(-0.5, 0.96, '1', {tex:true, color:C.out});
    a.curve(x=>Math.abs(sinc(x)), {color:C.muted, width:1.2, dash:'5 4', n:1600});
    pw(a, [[-7.5,0],[-1,0],[-1,1.12],[1,1.12],[1,0],[7.5,0]], {color:C.h, width:1.8, dash:'7 4'});
    a.curve(x=>Math.abs(x) < 1 ? Math.abs(sinc(x)) : 0, {color:C.out, width:2.4, n:1600});
    a.note(1.1, 1.17, '|H(f)|', {tex:true, color:C.h, fs:13});
  } else {
    const lobe = u => Math.abs(u) < 1 ? sinc(u) : 0;
    a.curve(x=>0.5*lobe(x-5) + 0.5*lobe(x+5), {color:C.in, width:2.4, n:2400});
    a.vline(5, {color:C.muted}); a.vline(-5, {color:C.muted});
  }
  return a.svg();
}

window.C1 = [

/* ---------------- cover and contents ---------------- */
{t:'cover', kicker:'Signals &middot; Modulation &middot; Noise', text:'Communication Systems', sub:'Lecture Notes'},
{t:'page'},

{t:'h1', text:'Contents', rule:false},
{t:'toc', items:[
 ['2','Signals and linear systems','Five basic signals, the impulse and convolution. The Fourier series and the response of an LTI system to a periodic input. The Fourier transform, its properties and pairs, and the transform of a periodic signal. Ideal and practical filters and four measures of bandwidth. Energy and power and their spectral densities. The Hilbert transform. Bandpass signals, their in-phase and quadrature components, and the complex envelope.','PS CH2.1&ndash;2.7'],
 ['3','Amplitude modulation','The carrier and the modulation property. Double-sideband suppressed-carrier AM, its spectrum, power, coherent demodulation and carrier synchronisation. Conventional AM, the envelope detector, its spectrum, power, efficiency and modulation index. Single-sideband AM by filtering and by the Hilbert transform, and its demodulation. Vestigial-sideband AM and the VSB filter condition. Power-law, switching, balanced and ring modulators, and the choice of detector RC. Frequency-division and quadrature-carrier multiplexing. The superheterodyne receiver and the image frequency.','PS CH3.1&ndash;3.5'],
 ['4','Angle modulation','The angle of a carrier and the instantaneous frequency. Phase and frequency modulation, their relation, the peak deviations and the modulation indices, and narrowband angle modulation. Angle modulation by a tone: the Bessel line spectrum, the Bessel functions, the constant power and Carson\'s rule. Carson\'s rule for any message, and narrowband against wideband FM. Direct and indirect FM, the discriminator, the balanced discriminator and the phase-locked loop. FM broadcasting: the band plan, the superheterodyne receiver, the limiter and FM stereo.','PS CH4.1&ndash;4.4'],
 ['5','Probability and random processes','Probability, conditional probability, total probability and Bayes\' rule on a binary channel. Random variables, the CDF, PDF and PMF, mean and variance. The Gaussian variable and $Q(x)$. Functions of a random variable, two random variables, covariance and correlation, sums and the central limit theorem. Random processes, their mean and autocorrelation. Wide-sense stationary and cyclostationary processes, ergodicity in the mean, cross-correlation and sums of processes. Processes through LTI systems and the power spectral density. Gaussian processes, thermal noise and white noise. Filtered noise, the equivalent noise bandwidth, and bandpass noise with its in-phase and quadrature parts.','PS CH5.1&ndash;5.3'],
 ['6','Noise in analog communication','The receiver model and the output signal-to-noise ratio. Noise in baseband and coherent DSB-SC systems. Noise in SSB, and in conventional AM with coherent and envelope detection, its efficiency and the threshold effect. The phase noise of angle modulation, the output noise spectra of PM and FM, their output SNR and the trade of bandwidth for SNR. The FM threshold, design at threshold, and pre-emphasis and de-emphasis. A comparison of the analog systems by bandwidth, power and implementation. Thermal noise, noise-equivalent bandwidth, effective noise temperature, noise figure and the Friis formula, transmission loss and repeaters.','PS CH6.1&ndash;6.4'],
 ['A','Summary of formulas','The results each chapter carries forward, as question and answer, one table a chapter, in course order and without derivations.','&mdash;']
]},

{t:'h3', text:'Course conventions'},
{t:'p', text:'These notes are written for undergraduates. Read the plain explanation before the mathematics. Worked examples use the headings Given, Find, Method, Solution and Check.'},
{t:'p', text:'The course writes $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. The Fourier transform is taken in the frequency variable $f$, in hertz: $X(f)=\\int_{-\\infty}^{\\infty}x(t)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t$. The imaginary unit is $j$.'},
{t:'p', text:'Noise is white with <b>two-sided</b> power spectral density $N_0/2$ watts per hertz. A bandpass noise is written $n(t)=n_I(t)\\cos(2\\pi f_ct)-n_Q(t)\\sin(2\\pi f_ct)$. A cross-correlation is $R_{XY}(\\tau)=E[X(t+\\tau)\\,Y(t)]$.'},
{t:'p', text:'Energy and power are those delivered to a $1\\ \\Omega$ resistor. The unit step is written $u_{-1}(t)$, because $u(t)$ names the modulated wave.'},
{t:'p', text:'A <b>PS</b> marker points to the related section of Proakis and Salehi, <i>Fundamentals of Communication Systems</i>, second edition. Course chapter $n$ is textbook chapter $n$. Textbook Chapter 1 belongs to the orientation module, which has no chapter in these notes.'},

{t:'page'},

/* ================= CHAPTER 2 ================= */
{t:'h1', num:'CHAPTER 2', text:'Signals and linear systems'},
{t:'p', lead:true, text:'Every signal in this course is a sum of sinusoids. A linear system changes each sinusoid on its own.'},
{t:'p', text:'Two results carry through the chapter. The Fourier transform $X(f)$ tells how much of each frequency a signal holds. A short pulse needs a wide band of frequencies.'},
{t:'p', text:'A linear time-invariant system multiplies the spectrum by $H(f)$, so $Y(f)=X(f)H(f)$. A filter that cuts the high frequencies rounds the corners of a pulse.'},
{t:'figrow', n:2, items:[
 {svg:()=>figOpenSpec(), cap:'The spectrum $X(f)$ of a $1$ ms pulse and an ideal lowpass filter $H(f)$ (dashed) that keeps $|f|<1.5$ kHz.'},
 {svg:()=>figOpenOut(), cap:'The pulse (dashed) and the filter output $y(t)$. Without its high frequencies the pulse loses its sharp corners.'}
]},

/* ---------------------------------------------------------------- 2.1 */
{t:'h2', num:'2.1', text:'Signals and systems'},

{t:'h3', text:'Five basic signals'},
{t:'p', text:'Five signals recur through the course. Each one, shifted and scaled, builds the signals of the later chapters.'},
{t:'p', text:'The <b>rectangular pulse</b> $\\Pi(t)$ has height $1$ and width $1$. The <b>triangle</b> $\\Lambda(t)$ has height $1$ and width $2$.'},
{t:'eqbox', cap:'Pulse and triangle', tex:'\\begin{aligned}\\Pi(t)&=\\begin{cases}1,&|t|<\\tfrac12\\\\\\tfrac12,&|t|=\\tfrac12\\\\0,&\\text{otherwise}\\end{cases}\\\\[6pt]\\Lambda(t)&=\\begin{cases}1-|t|,&|t|\\le1\\\\0,&\\text{otherwise}\\end{cases}\\end{aligned}'},
{t:'p', text:'The <b>sinc</b> function, the <b>sign</b> function and the <b>unit step</b> complete the set. The course writes $\\operatorname{sinc}(t)=\\sin(\\pi t)/(\\pi t)$.'},
{t:'eqbox', cap:'Sinc, sign and step', tex:'\\begin{aligned}\\operatorname{sinc}(t)&=\\frac{\\sin(\\pi t)}{\\pi t}\\\\[4pt]\\operatorname{sgn}(t)&=\\begin{cases}1,&t>0\\\\0,&t=0\\\\-1,&t<0\\end{cases}\\\\[4pt]u_{-1}(t)&=\\begin{cases}1,&t\\ge0\\\\0,&t<0\\end{cases}\\end{aligned}',
 after:'The step is written $u_{-1}(t)$, so that $u(t)$ stays free for the modulated wave.'},
{t:'p', text:'The sinc at $t=0$ is a limit. Near $t=0$, $\\sin(\\pi t)\\approx\\pi t$, so the ratio tends to $1$ and $\\operatorname{sinc}(0)=1$. At every nonzero integer $t$, $\\sin(\\pi t)=0$, so $\\operatorname{sinc}(t)=0$ there.'},
{t:'fig', svg:()=>figFive(), cap:'The five basic signals. Top: $\\Pi(t)$, $\\Lambda(t)$ and $\\operatorname{sinc}(t)$. Bottom: $\\operatorname{sgn}(t)$ and $u_{-1}(t)$.', short:'The five basic signals.'},
{t:'p', text:'For example, the pulse $\\Pi(t/4)$ equals $1$ where $|t/4|<\\tfrac12$. That is $|t|<2$, so its width is $4$.'},

{t:'h3', text:'The impulse'},
{t:'p', text:'The <b>impulse</b> $\\delta(t)$ models an event so short that only its area matters. It is the limit of narrow pulses of area $1$.'},
{t:'eqbox', cap:'Pulses of area one', tex:'\\delta(t)=\\lim_{\\varepsilon\\to0}\\frac1\\varepsilon\\,\\Pi\\!\\left(\\frac t\\varepsilon\\right)',
 after:'The pulse $\\tfrac1\\varepsilon\\Pi(t/\\varepsilon)$ has width $\\varepsilon$ and height $1/\\varepsilon$. Its area is $\\varepsilon\\cdot\\tfrac1\\varepsilon=1$ for every $\\varepsilon$. The width shrinks and the area stays $1$.'},
{t:'p', text:'In the limit the impulse is zero everywhere except at $t=0$, and it keeps its unit area.'},
{t:'eqbox', cap:'The impulse', tex:'\\delta(t)=0\\ \\ \\text{for}\\ t\\neq0,\\qquad\\int_{-\\infty}^{\\infty}\\delta(t)\\,\\mathrm{d}t=1',
 after:'It is drawn as an arrow whose height is its weight.'},
{t:'figrow', n:2, items:[
 {svg:()=>figImpulse(0), cap:'Pulses $\\tfrac1\\varepsilon\\Pi(t/\\varepsilon)$ for $\\varepsilon=1,\\tfrac12,\\tfrac14$. Each has area $1$.'},
 {svg:()=>figImpulse(2), cap:'The product $x(t)\\,\\delta(t-1)$ is an impulse at $t=1$ of weight $x(1)=1.8$.'}
]},
{t:'p', text:'The <b>sifting property</b> picks one value of a signal out of an integral. The impulse $\\delta(t-t_0)$ is zero except at $t_0$. So $x(t)$ may be replaced by the constant $x(t_0)$, which then leaves the integral.'},
{t:'eqbox', cap:'Sifting property', tex:'\\begin{aligned}\\int_{-\\infty}^{\\infty}x(t)\\,\\delta(t-t_0)\\,\\mathrm{d}t&=x(t_0)\\int_{-\\infty}^{\\infty}\\delta(t-t_0)\\,\\mathrm{d}t\\\\&=x(t_0)\\end{aligned}',
 after:'The last step uses the unit area of the impulse.'},
{t:'p', text:'For example, $\\int_{-\\infty}^{\\infty}(t^2+1)\\,\\delta(t-2)\\,\\mathrm{d}t$ keeps the value of $t^2+1$ at $t=2$. It equals $2^2+1=5$.'},

{t:'h3', text:'Linear time-invariant systems'},
{t:'p', text:'A <b>system</b> turns an input signal $x(t)$ into an output signal $y(t)$. Two properties make a system simple to describe.'},
{t:'box', kind:'def', hd:'LTI system', html:'A system is <b>linear</b> when a weighted sum of inputs gives the same weighted sum of outputs. It is <b>time-invariant</b> when a delayed input gives the same output, delayed.'},
{t:'p', text:'The <b>impulse response</b> $h(t)$ is the output when the input is $\\delta(t)$. For an LTI system it fixes the output for every input, through the <b>convolution integral</b>.'},
{t:'eqbox', cap:'Convolution integral', tex:'y(t)=x(t)*h(t)=\\int_{-\\infty}^{\\infty}x(\\tau)\\,h(t-\\tau)\\,\\mathrm{d}\\tau'},
{t:'p', text:'The integral follows from the sifting property in two steps. First write the input as a sum of impulses.'},
{t:'eqbox', cap:'Step 1 · Write the input as impulses', tex:'\\begin{aligned}x(t)*\\delta(t-t_0)&=\\int_{-\\infty}^{\\infty}x(\\tau)\\,\\delta(t-t_0-\\tau)\\,\\mathrm{d}\\tau\\\\&=\\int_{-\\infty}^{\\infty}x(\\tau)\\,\\delta\\big(\\tau-(t-t_0)\\big)\\,\\mathrm{d}\\tau\\\\&=x(t-t_0)\\end{aligned}',
 after:'The impulse is even, so its argument may change sign. Sifting in $\\tau$ then keeps the value at $\\tau=t-t_0$.'},
{t:'p', text:'With $t_0=0$ the step reads $x(t)=\\int_{-\\infty}^{\\infty}x(\\tau)\\,\\delta(t-\\tau)\\,\\mathrm{d}\\tau$. The input is a sum of impulses $\\delta(t-\\tau)$, each of weight $x(\\tau)\\,\\mathrm{d}\\tau$. Then apply the system, written $\\mathcal{T}$, to this sum.'},
{t:'eqbox', cap:'Step 2 · Apply the system to each impulse', tex:'\\begin{aligned}y(t)&=\\mathcal{T}\\Big[\\int_{-\\infty}^{\\infty}x(\\tau)\\,\\delta(t-\\tau)\\,\\mathrm{d}\\tau\\Big]\\\\&=\\int_{-\\infty}^{\\infty}x(\\tau)\\,\\mathcal{T}\\big[\\delta(t-\\tau)\\big]\\,\\mathrm{d}\\tau\\\\&=\\int_{-\\infty}^{\\infty}x(\\tau)\\,h(t-\\tau)\\,\\mathrm{d}\\tau\\end{aligned}',
 after:'Linearity moves $\\mathcal{T}$ inside the weighted sum. Time invariance turns the answer to $\\delta(t-\\tau)$ into $h(t-\\tau)$, a copy of $h$ moved to $\\tau$.'},
{t:'fig', svg:()=>narrow(figLti(),64), cap:'An LTI system answers $\\delta(t)$ with $h(t)$ and any input with $x(t)*h(t)$. The example $h(t)=3e^{-3t}u_{-1}(t)$ is zero before $t=0$ and has area $1$.', short:'An LTI system and its impulse response.'},
{t:'box', kind:'warn', hd:'Causal and stable', html:'<b>Causal</b>: $h(t)=0$ for $t<0$, so the output never comes before the input. <b>Stable</b>: $\\int_{-\\infty}^{\\infty}|h(t)|\\,\\mathrm{d}t<\\infty$, so a bounded input gives a bounded output.'},
{t:'p', text:'For example, $h(t)=e^{-3t}u_{-1}(t)$ is causal, because it is zero for $t<0$. It is stable, because $\\int_0^{\\infty}e^{-3t}\\,\\mathrm{d}t=\\big[-\\tfrac13e^{-3t}\\big]_0^{\\infty}=\\tfrac13$ is finite.'},
{t:'p', text:'A second example: the system with $h(t)=\\delta(t-3)$ has the output $y(t)=\\int_{-\\infty}^{\\infty}x(\\tau)\\,\\delta(t-3-\\tau)\\,\\mathrm{d}\\tau=x(t-3)$. The system is a delay of $3$.'},

{t:'ex', hd:'Example 2.1 — convolving two pulses', rows:[
 ['Given','$x(t)=2\\,\\Pi(t/2)$, of height $2$ and width $2$, and $h(t)=\\Pi(t-\\tfrac12)$, of height $1$ and width $1$.'],
 ['Find','$y(t)=x(t)*h(t)$, its sketch, and its largest value.'],
 ['Method','Use the convolution integral: flip $h$, slide it across $x$, and integrate the product over the overlap. Both signals are constant where they are nonzero, so each integral is a height times a length.'],
 ['Step 1 · Flip and slide','$x(\\tau)=2$ on $[-1,1]$. $h(t-\\tau)=1$ where $0<t-\\tau<1$, that is on $[t-1,t]$. The integral runs over the overlap of the two intervals. $$\\begin{aligned}y(t)&=\\int_{-\\infty}^{\\infty}x(\\tau)\\,h(t-\\tau)\\,\\mathrm{d}\\tau\\\\&=\\int_{[-1,1]\\cap[t-1,t]}2\\,\\mathrm{d}\\tau\\end{aligned}$$ It is $0$ when the two intervals do not overlap.'],
 ['Step 2 · List the cases of overlap','Slide the window $[t-1,t]$ from left to right. It enters $[-1,1]$ at $t=-1$, lies inside for $0\\le t<1$, and leaves at $t=2$. $$\\begin{array}{ll}t<-1:&\\text{no overlap}\\\\-1\\le t<0:&\\text{overlap }[-1,t]\\\\0\\le t<1:&\\text{overlap }[t-1,t]\\\\1\\le t<2:&\\text{overlap }[t-1,1]\\\\t\\ge2:&\\text{no overlap}\\end{array}$$'],
 ['Step 3 · Entering, $-1\\le t<0$','The overlap runs from the left edge of $x$ to the right edge of the window. $$\\begin{aligned}y(t)&=\\int_{-1}^{t}2\\,\\mathrm{d}\\tau\\\\&=2\\big(t-(-1)\\big)\\\\&=2(t+1)\\end{aligned}$$'],
 ['Step 4 · Inside, $0\\le t<1$','The whole window lies inside $[-1,1]$, so the overlap has its full length $1$. $$\\begin{aligned}y(t)&=\\int_{t-1}^{t}2\\,\\mathrm{d}\\tau\\\\&=2\\big(t-(t-1)\\big)\\\\&=2\\end{aligned}$$'],
 ['Step 5 · Leaving, $1\\le t<2$','The overlap runs from the left edge of the window to the right edge of $x$. $$\\begin{aligned}y(t)&=\\int_{t-1}^{1}2\\,\\mathrm{d}\\tau\\\\&=2\\big(1-(t-1)\\big)\\\\&=2(2-t)\\end{aligned}$$ Outside $-1\\le t<2$, $y(t)=0$.'],
 ['Solution','Collect the cases. $$y(t)=\\begin{cases}2(t+1),&-1\\le t<0\\\\2,&0\\le t<1\\\\2(2-t),&1\\le t<2\\\\0,&\\text{otherwise}\\end{cases}$$ A ramp up, a flat top of height $2$, and a ramp down: a trapezoid. Its largest value is $2$.'],
 ['Check','The area of a convolution is the product of the areas. $x$ has area $2\\times2=4$ and $h$ has area $1$, so $y$ must have area $4\\times1=4$. The two ramps have area $\\tfrac12\\cdot1\\cdot2=1$ each and the top has area $1\\cdot2=2$. The total is $1+2+1=4$.']
]},
{t:'fig', svg:()=>narrow(figExConv(),60), cap:'Example 2.1: $x(t)$ and $h(t)$ (dashed) and their convolution $y(t)$, a trapezoid of height $2$ from $t=-1$ to $t=2$.', short:'Example 2.1: the convolution of two pulses.'},
{t:'box', kind:'err', hd:'Common error', html:'Use the sum of the widths, $2+1=3$, not the larger width, for the width of $y$.'},

{t:'h3', text:'Signals and systems around us'},
{t:'box', kind:'def', hd:'Pulses and steps', html:'A flash, a switch and a key press are pulses and steps. $\\Pi(t)$ and $u_{-1}(t)$, shifted and scaled, describe them.'},
{t:'box', kind:'def', hd:'Impulse response', html:'A hall answers a clap, nearly an impulse, with its echoes. That answer is its $h(t)$, and it fixes the output for any sound.'},
...gallery(GAL_BASICS),
{t:'box', kind:'warn', hd:'Convolution', html:'The moving average is a convolution with a pulse of area $1$. A wider pulse gives a smoother output that reacts later.'},

/* ---------------------------------------------------------------- 2.2 */
{t:'h2', num:'2.2', text:'Fourier series'},

{t:'h3', text:'The Fourier series'},
{t:'p', text:'A <b>periodic</b> signal repeats every $T_0$ seconds. It holds only the <b>harmonics</b> $nf_0$, where $f_0=1/T_0$ is the <b>fundamental frequency</b>.'},
{t:'p', text:'The <b>Fourier series</b> writes the signal as a sum of complex exponentials at the harmonics. The coefficient $x_n$ is the weight of the $n$th harmonic.'},
{t:'eqbox', cap:'Synthesis', tex:'x(t)=\\sum_{n=-\\infty}^{\\infty}x_n\\,e^{j2\\pi nf_0t}'},
{t:'eqbox', cap:'Analysis', tex:'x_n=\\frac{1}{T_0}\\int_{\\alpha}^{\\alpha+T_0}x(t)\\,e^{-j2\\pi nf_0t}\\,\\mathrm{d}t',
 after:'Any one period $[\\alpha,\\alpha+T_0]$ may be integrated.'},
{t:'p', text:'The analysis formula follows from one fact. Over a period, every harmonic averages to zero except the one at $f=0$.'},
{t:'eqbox', cap:'Step 1 · Orthogonality of the harmonics', tex:'\\begin{aligned}\\frac{1}{T_0}\\int_{\\alpha}^{\\alpha+T_0}e^{j2\\pi kf_0t}\\,\\mathrm{d}t&=\\frac{1}{T_0}\\left[\\frac{e^{j2\\pi kf_0t}}{j2\\pi kf_0}\\right]_{\\alpha}^{\\alpha+T_0}\\\\&=\\frac{e^{j2\\pi kf_0\\alpha}\\big(e^{j2\\pi kf_0T_0}-1\\big)}{j2\\pi kf_0T_0}\\\\&=\\frac{e^{j2\\pi kf_0\\alpha}\\big(e^{j2\\pi k}-1\\big)}{j2\\pi k}\\\\&=0,\\qquad k\\neq0\\end{aligned}',
 after:'Integrate, put in the limits and use $f_0T_0=1$. Since $e^{j2\\pi k}=1$ for an integer $k$, the bracket is zero. For $k=0$ the integrand is $1$, and the average is $1$.'},
{t:'p', text:'Now put the series in for $x(t)$, multiply by $e^{-j2\\pi mf_0t}$ and average over one period.'},
{t:'eqbox', cap:'Step 2 · Multiply by $e^{-j2\\pi mf_0t}$ and integrate', tex:'\\begin{aligned}\\frac{1}{T_0}\\int_{\\alpha}^{\\alpha+T_0}x(t)\\,e^{-j2\\pi mf_0t}\\,\\mathrm{d}t&=\\sum_{n=-\\infty}^{\\infty}x_n\\,\\frac{1}{T_0}\\int_{\\alpha}^{\\alpha+T_0}e^{j2\\pi(n-m)f_0t}\\,\\mathrm{d}t\\\\&=x_m\\end{aligned}',
 after:'The sum and the integral swap. By Step 1 with $k=n-m$, every term is zero except $n=m$, whose average is $1$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figFs(1), cap:'The sum of the harmonics $|n|\\le1$ of a pulse train of period $T_0=4$ ms (violet), against the train (dashed).'},
 {svg:()=>figFs(9), cap:'The same sum with $|n|\\le9$. More harmonics bring the sum closer to the train.'}
]},
{t:'p', text:'For a real signal the coefficients come in conjugate pairs. Change $n$ to $-n$ in the analysis formula. The integrand becomes the conjugate of the integrand of $x_n$.'},
{t:'eqbox', cap:'Real signals', tex:'\\begin{aligned}x_{-n}&=\\frac{1}{T_0}\\int_{\\alpha}^{\\alpha+T_0}x(t)\\,e^{j2\\pi nf_0t}\\,\\mathrm{d}t\\\\&=x_n^*\\\\x_ne^{j2\\pi nf_0t}+x_{-n}e^{-j2\\pi nf_0t}&=x_ne^{j2\\pi nf_0t}+\\big(x_ne^{j2\\pi nf_0t}\\big)^*\\\\&=2\\operatorname{Re}\\big[x_ne^{j2\\pi nf_0t}\\big]\\\\&=2|x_n|\\cos(2\\pi nf_0t+\\angle x_n)\\end{aligned}',
 after:'A number plus its conjugate is twice its real part. The last line writes $x_n=|x_n|\\,e^{j\\angle x_n}$. The coefficient $x_0$ is the average of $x(t)$ over one period.'},
{t:'p', text:'For example, $x(t)=3+4\\cos(2\\pi\\,100\\,t)$ has $4\\cos(2\\pi\\,100\\,t)=2e^{j2\\pi\\,100\\,t}+2e^{-j2\\pi\\,100\\,t}$. So $x_0=3$ and $x_1=x_{-1}=2$.'},
{t:'p', text:'A second example: with $f_0=250$ Hz and $T_0=4$ ms, the average $\\frac{1}{T_0}\\int_0^{T_0}e^{j2\\pi\\,3f_0t}\\,\\mathrm{d}t$ is $0$. The exponential turns three whole times in one period. That is Step 1 with $k=3$.'},

{t:'ex', hd:'Example 2.2 — the series of a pulse train', rows:[
 ['Given','$x(t)$ has period $T_0=4$ ms. On $|t|<2$ ms it is $1$ for $|t|<0.5$ ms and $0$ elsewhere. Each pulse has width $\\tau=1$ ms, and $f_0=1/T_0=250$ Hz.'],
 ['Find','The coefficients $x_n$, a sketch of the lines, and the average $x_0$.'],
 ['Method','Use the analysis formula over the period $|t|<T_0/2$. The train is $1$ only on the pulse, so the integral runs over the pulse alone. The result is a sinc, whose zeros are easy to read.'],
 ['Step 1 · Integrate over the pulse','The train is $1$ only on the pulse, so the limits shrink to $\\pm\\tau/2$. For $n\\neq0$: $$\\begin{aligned}x_n&=\\frac{1}{T_0}\\int_{-\\tau/2}^{\\tau/2}e^{-j2\\pi nf_0t}\\,\\mathrm{d}t\\\\&=\\frac{1}{T_0}\\left[\\frac{e^{-j2\\pi nf_0t}}{-j2\\pi nf_0}\\right]_{-\\tau/2}^{\\tau/2}\\\\&=\\frac{1}{T_0}\\cdot\\frac{e^{-j\\pi nf_0\\tau}-e^{j\\pi nf_0\\tau}}{-j2\\pi nf_0}\\end{aligned}$$'],
 ['Step 2 · Simplify to a sinc','Use $e^{-j\\theta}-e^{j\\theta}=-2j\\sin\\theta$ with $\\theta=\\pi nf_0\\tau$. Then multiply top and bottom by $\\tau$. $$\\begin{aligned}x_n&=\\frac{1}{T_0}\\cdot\\frac{-2j\\sin(\\pi nf_0\\tau)}{-j2\\pi nf_0}\\\\&=\\frac{1}{T_0}\\cdot\\frac{\\sin(\\pi nf_0\\tau)}{\\pi nf_0}\\\\&=\\frac{\\tau}{T_0}\\operatorname{sinc}(nf_0\\tau)\\end{aligned}$$ Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. For $n=0$ the integral is $\\tau/T_0$, which the formula gives too, since $\\operatorname{sinc}(0)=1$.'],
 ['Step 3 · Put in the numbers','$\\tau/T_0=1/4$ and $nf_0\\tau=n\\times250\\times10^{-3}=n/4$. $$\\begin{aligned}x_n&=\\frac{\\tau}{T_0}\\operatorname{sinc}(nf_0\\tau)\\\\&=\\tfrac14\\operatorname{sinc}(n/4)\\end{aligned}$$'],
 ['Step 4 · Read the lines','$\\operatorname{sinc}(0)=1$ is the limit of $\\sin(\\pi x)/(\\pi x)$. The sinc is $0$ at every nonzero integer, so $x_{\\pm4}=x_{\\pm8}=0$. $$\\begin{aligned}x_0&=\\tfrac14\\operatorname{sinc}(0)=0.25\\\\x_{\\pm1}&=\\tfrac14\\operatorname{sinc}(\\tfrac14)=\\frac{\\sin(\\pi/4)}{\\pi}=0.225\\\\x_{\\pm4}&=\\tfrac14\\operatorname{sinc}(1)=0\\end{aligned}$$'],
 ['Solution','$x_n=\\tfrac14\\operatorname{sinc}(n/4)$: lines every $250$ Hz under the envelope $\\tfrac14\\operatorname{sinc}(f\\tau)$, with every fourth line missing. The average is $x_0=\\tfrac14$.'],
 ['Check','$x_0$ must be the average of the train. The train is $1$ for $1$ ms of every $4$ ms, so its average is $1/4$.']
]},
{t:'fig', svg:()=>narrow(figExFs(),60), cap:'Example 2.2: the lines $x_n=\\tfrac14\\operatorname{sinc}(n/4)$ every $250$ Hz under the envelope $\\tfrac14\\operatorname{sinc}(f\\tau)$ (dashed), with $\\tau=1$ ms. The lines at $\\pm1$, $\\pm2$ and $\\pm3$ kHz are zero.', short:'Example 2.2: the lines of a pulse train.'},
{t:'box', kind:'err', hd:'Common error', html:'Use the factor $1/T_0$, not the integral alone, for $x_n$. The integral alone gives $x_0=1$ ms, not the average $\\tfrac14$.'},

{t:'h3', text:'A periodic signal through an LTI system'},
{t:'p', text:'A complex exponential passes an LTI system with only its size and phase changed. Write the convolution with $h$ first, and put in the input $e^{j2\\pi ft}$.'},
{t:'eqbox', cap:'Step 1 · An exponential at the input', tex:'\\begin{aligned}y(t)&=\\int_{-\\infty}^{\\infty}h(\\tau)\\,e^{j2\\pi f(t-\\tau)}\\,\\mathrm{d}\\tau\\\\&=e^{j2\\pi ft}\\int_{-\\infty}^{\\infty}h(\\tau)\\,e^{-j2\\pi f\\tau}\\,\\mathrm{d}\\tau\\\\&=H(f)\\,e^{j2\\pi ft}\\end{aligned}',
 after:'$e^{j2\\pi ft}$ does not depend on $\\tau$, so it leaves the integral. The integral left is the <b>frequency response</b> $H(f)$.'},
{t:'p', text:'A periodic input is a sum of exponentials at the harmonics, and the system is linear. So each harmonic is scaled by $H(nf_0)$.'},
{t:'eqbox', cap:'Step 2 · Each harmonic is scaled', tex:'y(t)=\\sum_{n=-\\infty}^{\\infty}x_n\\,H(nf_0)\\,e^{j2\\pi nf_0t}',
 after:'The output is periodic with the same $T_0$, and its coefficients are $y_n=x_nH(nf_0)$.'},
{t:'p', text:'Now pass the pulse train of Example 2.2 through an ideal lowpass filter with cutoff $600$ Hz. The filter has $H(f)=1$ for $|f|<600$ Hz and $0$ elsewhere.'},
{t:'eqbox', cap:'Step 3 · Keep the lines in the band', tex:'\\begin{aligned}y(t)&=\\sum_{n=-2}^{2}x_n\\,e^{j2\\pi n\\,250\\,t}\\\\&=x_0+2x_1\\cos(2\\pi\\,250\\,t)+2x_2\\cos(2\\pi\\,500\\,t)\\end{aligned}',
 after:'$H(nf_0)=1$ where $|n|\\cdot250<600$, that is $|n|\\le2$, and $0$ elsewhere. The train is real and even, so $x_{-n}=x_n$ and each pair makes a cosine.'},
{t:'p', text:'Put in $x_n=\\tfrac14\\operatorname{sinc}(n/4)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$ and $x_0=0.25$.'},
{t:'eqbox', cap:'Step 4 · Put in the coefficients', tex:'\\begin{aligned}2x_1&=\\tfrac12\\operatorname{sinc}(\\tfrac14)=\\frac{2\\sin(\\pi/4)}{\\pi}=0.450\\\\2x_2&=\\tfrac12\\operatorname{sinc}(\\tfrac12)=\\frac{1}{\\pi}=0.318\\\\y(t)&=0.25+0.450\\cos(2\\pi\\,250\\,t)+0.318\\cos(2\\pi\\,500\\,t)\\end{aligned}'},
{t:'fig', svg:()=>narrow(figFsLti(),60), cap:'The lines of the pulse train under the ideal lowpass filter $H(f)$ (dashed) with cutoff $600$ Hz. The five lines inside the band (green) pass, and the rest are removed.', short:'The pulse train through an ideal lowpass filter.'},
{t:'p', text:'For example, with a cutoff of $900$ Hz the lines with $|n|\\cdot250<900$ pass, that is $|n|\\le3$. All of $x_0,x_{\\pm1},x_{\\pm2},x_{\\pm3}$ are nonzero, so $7$ lines come out.'},
{t:'p', text:'With a cutoff of $400$ Hz only $n=0,\\pm1$ pass. The output is $0.25+0.450\\cos(2\\pi\\,250\\,t)$.'},

{t:'h3', text:'Periodic signals around us'},
{t:'box', kind:'def', hd:'Harmonics', html:'Each signal repeats with period $T_0$, so it holds only the frequencies $nf_0$, with $f_0=1/T_0$.'},
{t:'box', kind:'def', hd:'Pulse trains', html:'A train of duty $d$ and height $1$ has $x_n=d\\,\\operatorname{sinc}(nd)$, where $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'},
...gallery(GAL_FS),
{t:'box', kind:'warn', hd:'Average value', html:'$x_0$ is the average over one period. The rectified mains has $x_0=2/\\pi$ of its peak, the dc a power supply starts from.'},

/* ---------------------------------------------------------------- 2.3 */
{t:'h2', num:'2.3', text:'Fourier transform'},

{t:'h3', text:'The Fourier transform'},
{t:'p', text:'A signal that never repeats is not limited to harmonics. Its spectrum is a curve, not a set of lines.'},
{t:'p', text:'The <b>Fourier transform</b> $X(f)$ gives that curve. The pair is written $x(t)\\leftrightarrow X(f)$.'},
{t:'eqbox', cap:'The transform pair', tex:'\\begin{aligned}X(f)&=\\int_{-\\infty}^{\\infty}x(t)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\x(t)&=\\int_{-\\infty}^{\\infty}X(f)\\,e^{j2\\pi ft}\\,\\mathrm{d}f\\end{aligned}',
 after:'With $\\omega=2\\pi f$ this is the transform in $\\omega$, written in hertz. Since $\\mathrm{d}\\omega=2\\pi\\,\\mathrm{d}f$, the inverse in $f$ has no factor $1/2\\pi$.'},
{t:'p', text:'The pair follows from the Fourier series. Let $x(t)$ be zero outside a finite interval. Choose $T_0$ so that this interval lies inside $[-T_0/2,T_0/2]$, and repeat $x(t)$ every $T_0$ to get $x_{T_0}(t)$.'},
{t:'eqbox', cap:'Step 1 · Scale the coefficients', tex:'\\begin{aligned}T_0\\,x_n&=\\int_{-T_0/2}^{T_0/2}x(t)\\,e^{-j2\\pi nf_0t}\\,\\mathrm{d}t\\\\&=\\int_{-\\infty}^{\\infty}x(t)\\,e^{-j2\\pi nf_0t}\\,\\mathrm{d}t\\\\&=X(nf_0)\\end{aligned}',
 after:'On one period $x_{T_0}=x$, and $x$ is zero outside it. So the limits may run to $\\pm\\infty$, and the integral is the transform at $f=nf_0$.'},
{t:'eqbox', cap:'Step 2 · Let the period grow', tex:'\\begin{aligned}x_{T_0}(t)&=\\sum_{n}x_n\\,e^{j2\\pi nf_0t}\\\\&=\\sum_{n}X(nf_0)\\,e^{j2\\pi nf_0t}\\,f_0\\\\&\\to\\int_{-\\infty}^{\\infty}X(f)\\,e^{j2\\pi ft}\\,\\mathrm{d}f\\end{aligned}',
 after:'By Step 1, $x_n=X(nf_0)/T_0=X(nf_0)\\,f_0$. As $T_0\\to\\infty$, $f_0$ becomes $\\mathrm{d}f$, $nf_0$ becomes $f$, and the sum becomes an integral. At the same time $x_{T_0}(t)$ becomes $x(t)$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figFt(4), cap:'The lines $T_0x_n$ of a train of $1$ ms pulses with period $T_0=4$ ms. They sit on the curve $X(f)$ (dashed).'},
 {svg:()=>figFt(0), cap:'As $T_0\\to\\infty$ the lines crowd together and fill the curve $X(f)$ of a single pulse.'}
]},
{t:'p', text:'A transform is complex, so it is read as a <b>magnitude</b> and a <b>phase</b>: $X(f)=|X(f)|\\,e^{j\\angle X(f)}$. For a real $x(t)$, change $f$ to $-f$ in the definition.'},
{t:'eqbox', cap:'Magnitude and phase', tex:'\\begin{aligned}X(-f)&=\\int_{-\\infty}^{\\infty}x(t)\\,e^{j2\\pi ft}\\,\\mathrm{d}t\\\\&=X^*(f)\\end{aligned}',
 after:'The integrand at $-f$ is the conjugate of that at $f$, because $x(t)$ is real. So $|X(f)|$ is even and $\\angle X(f)$ is odd.'},
{t:'p', text:'For example, a pulse of height $3$ V and width $2$ ms has $X(0)=\\int_{-\\infty}^{\\infty}x(t)\\,\\mathrm{d}t$, the area of the pulse: $3\\times2=6$ V·ms.'},
{t:'p', text:'With $1$ ms pulses repeated every $T_0=8$ ms, the lines $T_0x_n$ sit at $nf_0$. They are $f_0=1/T_0=1/(8\\ \\text{ms})=125$ Hz apart.'},

{t:'ex', hd:'Example 2.3 — the transform of a pulse', rows:[
 ['Given','$x(t)=A\\,\\Pi(t/T)$ with $A=2$ and $T=1$ ms.'],
 ['Find','$X(f)$, its sketch, and its first zero for $f>0$.'],
 ['Method','Use the definition of the transform. The pulse is zero outside $|t|<T/2$, so the integral runs over the pulse alone. Euler\'s formula then turns the result into a sinc.'],
 ['Step 1 · The definition over the pulse','The pulse is zero outside $|t|<T/2$, so the limits shrink to the pulse. $$\\begin{aligned}X(f)&=\\int_{-T/2}^{T/2}A\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\&=A\\left[\\frac{e^{-j2\\pi ft}}{-j2\\pi f}\\right]_{-T/2}^{T/2}\\end{aligned}$$'],
 ['Step 2 · Put in the limits','Use $e^{-j\\theta}-e^{j\\theta}=-2j\\sin\\theta$ with $\\theta=\\pi fT$. $$\\begin{aligned}X(f)&=A\\,\\frac{e^{-j\\pi fT}-e^{j\\pi fT}}{-j2\\pi f}\\\\&=A\\,\\frac{-2j\\sin(\\pi fT)}{-j2\\pi f}\\\\&=A\\,\\frac{\\sin(\\pi fT)}{\\pi f}\\end{aligned}$$'],
 ['Step 3 · Write it as a sinc','Multiply top and bottom by $T$. Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. $$\\begin{aligned}X(f)&=AT\\,\\frac{\\sin(\\pi fT)}{\\pi fT}\\\\&=AT\\operatorname{sinc}(fT)\\end{aligned}$$'],
 ['Step 4 · Height and zeros','$\\operatorname{sinc}(0)=1$ by L\'Hôpital\'s rule. $\\sin(\\pi fT)=0$ where $fT$ is an integer, and $f=0$ is excluded. $$\\begin{aligned}X(0)&=AT\\operatorname{sinc}(0)=AT=2\\ \\text{ms}\\\\X(f)&=0\\quad\\text{at}\\quad f=\\tfrac{k}{T}=k\\ \\text{kHz},\\ k\\neq0\\end{aligned}$$'],
 ['Solution','$X(f)=AT\\operatorname{sinc}(fT)=2\\operatorname{sinc}(fT)$ ms. Its height at $f=0$ is $2$ ms, and its first zero for $f>0$ is at $1/T=1$ kHz.'],
 ['Check','$X(0)=\\int_{-\\infty}^{\\infty}x(t)\\,\\mathrm{d}t$ is the area of the pulse, $A\\times T=2\\times1=2$ ms.']
]},
{t:'fig', svg:()=>narrow(figExRect(),60), cap:'Example 2.3: $X(f)=2T\\operatorname{sinc}(fT)$ with $T=1$ ms. The height at $f=0$ is $2T=2$ ms, and the zeros fall at every nonzero multiple of $1$ kHz.', short:'Example 2.3: the transform of a pulse.'},
{t:'box', kind:'err', hd:'Common error', html:'Use $\\sin(\\pi fT)/(\\pi f)$, not $\\sin(fT)/f$. Losing the $\\pi$ puts the zeros at $k\\pi/T$ instead of $k/T$.'},

{t:'ex', hd:'Example 2.4 — a decaying exponential', rows:[
 ['Given','$x(t)=e^{-at}u_{-1}(t)$ with $a=2\\ \\text{s}^{-1}$.'],
 ['Find','$X(f)$, $|X(f)|$ and $\\angle X(f)$, and the value $|X(0)|$.'],
 ['Method','Use the definition. The step cuts the integral at $t=0$, and the two exponentials combine into one. Then read the magnitude and the angle of a quotient.'],
 ['Step 1 · Cut the integral at zero','The step is $0$ for $t<0$ and $1$ after. $$\\begin{aligned}X(f)&=\\int_{-\\infty}^{\\infty}e^{-at}u_{-1}(t)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\&=\\int_{0}^{\\infty}e^{-(a+j2\\pi f)t}\\,\\mathrm{d}t\\end{aligned}$$'],
 ['Step 2 · Integrate','At the upper limit $|e^{-(a+j2\\pi f)t}|=e^{-at}\\to0$, because $a>0$. $$\\begin{aligned}X(f)&=\\left[\\frac{e^{-(a+j2\\pi f)t}}{-(a+j2\\pi f)}\\right]_{0}^{\\infty}\\\\&=\\frac{0-1}{-(a+j2\\pi f)}\\\\&=\\frac{1}{a+j2\\pi f}\\end{aligned}$$'],
 ['Step 3 · The magnitude','The magnitude of a quotient is the quotient of the magnitudes. $$\\begin{aligned}|X(f)|&=\\frac{1}{|a+j2\\pi f|}\\\\&=\\frac{1}{\\sqrt{a^2+4\\pi^2f^2}}\\end{aligned}$$'],
 ['Step 4 · The phase','The angle of a quotient is the difference of the angles. $a+j2\\pi f$ has a positive real part, so its angle is $\\tan^{-1}(2\\pi f/a)$. $$\\begin{aligned}\\angle X(f)&=\\angle1-\\angle(a+j2\\pi f)\\\\&=-\\tan^{-1}\\!\\frac{2\\pi f}{a}\\end{aligned}$$'],
 ['Solution','$X(f)=1/(a+j2\\pi f)$, $|X(f)|=1/\\sqrt{a^2+4\\pi^2f^2}$ and $\\angle X(f)=-\\tan^{-1}(2\\pi f/a)$. With $a=2\\ \\text{s}^{-1}$, $|X(0)|=1/a=0.5$ s.'],
 ['Check','$|X(0)|=0.5$ s is the area under $e^{-2t}$ for $t\\ge0$. At $f=a/(2\\pi)=0.318$ Hz, $|X|=1/\\sqrt{a^2+a^2}=|X(0)|/\\sqrt2$ and $\\angle X=-\\tan^{-1}(1)=-45^\\circ$. The phase is odd in $f$.']
]},
{t:'fig', svg:()=>narrow(figExExp(),60), cap:'Example 2.4: the magnitude and the phase of $X(f)$ for $a=2\\ \\text{s}^{-1}$. The dotted line is $|X(0)|/\\sqrt2$, reached at $f=a/(2\\pi)=0.318$ Hz.', short:'Example 2.4: the transform of a decaying exponential.'},
{t:'box', kind:'err', hd:'Common error', html:'Keep the step, and integrate from $0$, not from $-\\infty$. Without the step, $e^{-at}$ grows without bound for $t<0$ and the integral does not exist.'},

{t:'ex', hd:'Example 2.5 — the sign function', rows:[
 ['Given','$x(t)=\\operatorname{sgn}(t)$, which is not absolutely integrable.'],
 ['Find','$X(f)$ as a limit, its magnitude and phase, and $\\angle X(f)$ at $f=2$ Hz.'],
 ['Method','The definition does not converge for $\\operatorname{sgn}(t)$. So write it as the limit of two decaying exponentials, transform each, and take the limit of the transforms.'],
 ['Step 1 · A limit of two exponentials','For $a>0$ both terms have finite area, so each has a transform. As $a\\to0$ they tend to $+1$ for $t>0$ and $-1$ for $t<0$. $$\\operatorname{sgn}(t)=\\lim_{a\\to0}\\big[e^{-at}u_{-1}(t)-e^{at}u_{-1}(-t)\\big]$$'],
 ['Step 2 · Transform the second term','The first term has the transform $1/(a+j2\\pi f)$ of Example 2.4. The second term is nonzero for $t<0$ only. At $t\\to-\\infty$, $e^{at}\\to0$. $$\\begin{aligned}\\int_{-\\infty}^{0}e^{at}e^{-j2\\pi ft}\\,\\mathrm{d}t&=\\left[\\frac{e^{(a-j2\\pi f)t}}{a-j2\\pi f}\\right]_{-\\infty}^{0}\\\\&=\\frac{1}{a-j2\\pi f}\\end{aligned}$$'],
 ['Step 3 · Subtract and take the limit','Put both terms over the common denominator $(a+j2\\pi f)(a-j2\\pi f)=a^2+4\\pi^2f^2$. Then set $a=0$, for $f\\neq0$. $$\\begin{aligned}X(f)&=\\lim_{a\\to0}\\left[\\frac{1}{a+j2\\pi f}-\\frac{1}{a-j2\\pi f}\\right]\\\\&=\\lim_{a\\to0}\\frac{(a-j2\\pi f)-(a+j2\\pi f)}{a^2+4\\pi^2f^2}\\\\&=\\lim_{a\\to0}\\frac{-j4\\pi f}{a^2+4\\pi^2f^2}\\\\&=\\frac{-j}{\\pi f}=\\frac{1}{j\\pi f}\\end{aligned}$$'],
 ['Step 4 · Magnitude and phase','$X(f)=-j/(\\pi f)$ is purely imaginary. Its imaginary part is negative for $f>0$ and positive for $f<0$. $$\\begin{aligned}|X(f)|&=\\frac{1}{\\pi|f|}\\\\\\angle X(f)&=\\begin{cases}-90^\\circ,&f>0\\\\+90^\\circ,&f<0\\end{cases}\\end{aligned}$$'],
 ['Solution','$\\operatorname{sgn}(t)\\leftrightarrow1/(j\\pi f)$. At $f=2$ Hz, $X(2)=1/(j2\\pi)=-j/(2\\pi)$, a negative imaginary number, so $\\angle X(2)=-90^\\circ$.'],
 ['Check','$X(-f)=1/(-j\\pi f)=X^*(f)$, as for every real signal. $|X(2)|=1/(2\\pi)$.']
]},
{t:'fig', svg:()=>narrow(figExSgn(),60), cap:'Example 2.5: the magnitude $1/(\\pi|f|)$ and the phase of $X(f)=1/(j\\pi f)$. The phase is $-90^\\circ$ for $f>0$ and $+90^\\circ$ for $f<0$.', short:'Example 2.5: the transform of the sign function.'},
{t:'box', kind:'err', hd:'Common error', html:'Use a limit of exponentials, not the definition directly, for $\\operatorname{sgn}(t)$. The integral of the definition does not converge.'},

{t:'h3', text:'Properties of the Fourier transform'},
{t:'p', text:'Each property below holds for any pair $x(t)\\leftrightarrow X(f)$. The six in bold are the ones the course uses most.'},
{t:'table', cap:'Properties of the Fourier transform.', head:['','Property','Statement'], rows:[
 ['1','Linearity','$ax_1(t)+bx_2(t)\\leftrightarrow aX_1(f)+bX_2(f)$'],
 ['2','Time scaling','$x(at)\\leftrightarrow\\frac{1}{|a|}X\\big(\\frac fa\\big)$'],
 ['3','<b>Duality</b>','$X(t)\\leftrightarrow x(-f)$'],
 ['4','<b>Time shift</b>','$x(t-t_0)\\leftrightarrow X(f)\\,e^{-j2\\pi ft_0}$'],
 ['5','<b>Frequency shift</b>','$e^{j2\\pi f_ct}x(t)\\leftrightarrow X(f-f_c)$'],
 ['6','Area under $x$','$\\int_{-\\infty}^{\\infty}x(t)\\,\\mathrm{d}t=X(0)$'],
 ['7','Area under $X$','$x(0)=\\int_{-\\infty}^{\\infty}X(f)\\,\\mathrm{d}f$'],
 ['8','Differentiation','$\\frac{\\mathrm{d}}{\\mathrm{d}t}x(t)\\leftrightarrow j2\\pi f\\,X(f)$'],
 ['9','Integration','$\\int_{-\\infty}^{t}x(\\tau)\\,\\mathrm{d}\\tau\\leftrightarrow\\frac{X(f)}{j2\\pi f}+\\frac{X(0)}{2}\\delta(f)$'],
 ['10','Conjugate','$x^*(t)\\leftrightarrow X^*(-f)$'],
 ['11','<b>Multiplication</b>','$x_1(t)\\,x_2(t)\\leftrightarrow X_1(f)*X_2(f)$'],
 ['12','<b>Convolution</b>','$x_1(t)*x_2(t)\\leftrightarrow X_1(f)\\,X_2(f)$'],
 ['13','Rayleigh','$\\int_{-\\infty}^{\\infty}|x(t)|^2\\,\\mathrm{d}t=\\int_{-\\infty}^{\\infty}|X(f)|^2\\,\\mathrm{d}f$']
]},

{t:'h3', text:'Shifts and duality'},
{t:'p', text:'Three properties make new pairs from known ones. The first two move a signal in time or in frequency.'},
{t:'eqbox', cap:'Two shifts', tex:'\\begin{aligned}x(t-t_0)&\\leftrightarrow X(f)\\,e^{-j2\\pi ft_0}\\\\e^{j2\\pi f_ct}x(t)&\\leftrightarrow X(f-f_c)\\end{aligned}',
 after:'A delay keeps $|X(f)|$ and adds the phase $-2\\pi ft_0$, a straight line in $f$. A complex exponential moves the whole spectrum by $f_c$.'},
{t:'p', text:'Both shifts follow from the definition. For the time shift, substitute $u=t-t_0$.'},
{t:'eqbox', cap:'Step 1 · Time shift', tex:'\\begin{aligned}\\mathcal{F}[x(t-t_0)]&=\\int_{-\\infty}^{\\infty}x(t-t_0)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\&=\\int_{-\\infty}^{\\infty}x(u)\\,e^{-j2\\pi f(u+t_0)}\\,\\mathrm{d}u\\\\&=e^{-j2\\pi ft_0}X(f)\\end{aligned}',
 after:'With $u=t-t_0$ the limits stay $\\pm\\infty$ and $\\mathrm{d}t=\\mathrm{d}u$. The factor $e^{-j2\\pi ft_0}$ does not depend on $u$, so it leaves the integral.'},
{t:'p', text:'For the frequency shift, join the two exponentials.'},
{t:'eqbox', cap:'Step 2 · Frequency shift', tex:'\\begin{aligned}\\mathcal{F}[e^{j2\\pi f_ct}x(t)]&=\\int_{-\\infty}^{\\infty}x(t)\\,e^{j2\\pi f_ct}\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\&=\\int_{-\\infty}^{\\infty}x(t)\\,e^{-j2\\pi(f-f_c)t}\\,\\mathrm{d}t\\\\&=X(f-f_c)\\end{aligned}',
 after:'The last integral is the definition with $f-f_c$ in place of $f$.'},
{t:'fig', svg:()=>narrow(figShiftFt(),60), cap:'$|X(f)|$ of $\\Pi(t)$ with $t$ in ms (dashed), and the copy moved to $4$ kHz by the factor $e^{j2\\pi4t}$. A delay alone would leave $|X(f)|$ as it is.', short:'A frequency shift.'},
{t:'p', text:'The third property, <b>duality</b>, reads a pair backwards. Write the inverse transform $x(t)=\\int X(u)\\,e^{j2\\pi ut}\\,\\mathrm{d}u$, with $u$ as the variable of integration, and put $t=-f$.'},
{t:'eqbox', cap:'Duality', tex:'\\begin{aligned}x(-f)&=\\int_{-\\infty}^{\\infty}X(u)\\,e^{-j2\\pi fu}\\,\\mathrm{d}u\\\\&=\\mathcal{F}[X(t)]\\end{aligned}',
 after:'The integral is the transform of the function $X$, used as a signal of time. So $X(t)\\leftrightarrow x(-f)$.'},
{t:'p', text:'For example, $\\Pi(t)\\leftrightarrow\\operatorname{sinc}(f)$ gives $\\operatorname{sinc}(t)\\leftrightarrow\\Pi(-f)=\\Pi(f)$, since $\\Pi$ is even. Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'},
{t:'p', text:'A delay of $2$ ms changes only the phase of the transform of $\\Pi(t)$. The factor $e^{-j2\\pi ft_0}$ has magnitude $1$.'},
{t:'p', text:'With $t$ in ms and a delay $t_0=0.25$ ms, the phase added at $f=0.5$ kHz is $-2\\pi ft_0=-2\\pi\\times0.5\\times0.25=-\\pi/4$, that is $-45^\\circ$.'},

{t:'ex', hd:'Example 2.6 — the signal of a flat band', rows:[
 ['Given','$G(f)=\\frac{A}{2W}$ for $|f|<W$ and $0$ elsewhere, with $A=1$ and $W=1$ kHz.'],
 ['Find','$g(t)$, its sketch, and its first zero for $t>0$.'],
 ['Method','Use the inverse transform. $G(f)$ is zero outside the band, so only $|f|<W$ adds to the integral. The variable of integration is $f$, and Euler\'s formula turns the result into a sinc.'],
 ['Step 1 · The inverse transform over the band','$G(f)$ is zero outside $|f|<W$, so only the band adds to the integral. $$\\begin{aligned}g(t)&=\\int_{-W}^{W}\\frac{A}{2W}\\,e^{j2\\pi ft}\\,\\mathrm{d}f\\\\&=\\frac{A}{2W}\\left[\\frac{e^{j2\\pi ft}}{j2\\pi t}\\right]_{-W}^{W}\\end{aligned}$$'],
 ['Step 2 · Put in the limits','Use $e^{j\\theta}-e^{-j\\theta}=2j\\sin\\theta$. Then join $2W$ and $\\pi t$ in the denominator. $$\\begin{aligned}g(t)&=\\frac{A}{2W}\\cdot\\frac{e^{j2\\pi Wt}-e^{-j2\\pi Wt}}{j2\\pi t}\\\\&=\\frac{A}{2W}\\cdot\\frac{2j\\sin(2\\pi Wt)}{j2\\pi t}\\\\&=\\frac{A}{2W}\\cdot\\frac{\\sin(2\\pi Wt)}{\\pi t}\\\\&=A\\,\\frac{\\sin(2\\pi Wt)}{2\\pi Wt}\\end{aligned}$$'],
 ['Step 3 · Write it as a sinc','Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$, with $x=2Wt$. $$g(t)=A\\operatorname{sinc}(2Wt)$$'],
 ['Step 4 · Peak and zeros','$\\operatorname{sinc}(0)=1$. $\\sin(2\\pi Wt)=0$ where $2Wt$ is a nonzero integer. $$\\begin{aligned}g(0)&=A\\operatorname{sinc}(0)=A=1\\\\g(t)&=0\\quad\\text{at}\\quad t=\\tfrac{k}{2W}=0.5k\\ \\text{ms},\\ k\\neq0\\end{aligned}$$'],
 ['Solution','$g(t)=A\\operatorname{sinc}(2Wt)$, a sinc pulse of peak $1$. Its first zero for $t>0$ is at $t=1/(2W)=0.5$ ms.'],
 ['Check','$g(0)=\\int_{-\\infty}^{\\infty}G(f)\\,\\mathrm{d}f$ is the area of the band: $\\tfrac{A}{2W}\\cdot2W=A=1$.']
]},
{t:'fig', svg:()=>narrow(figExDual(),60), cap:'Example 2.6: $g(t)=\\operatorname{sinc}(2Wt)$ for $W=1$ kHz, with $t$ in ms. The peak is $1$ and the zeros fall every $0.5$ ms.', short:'Example 2.6: the signal of a flat band.'},
{t:'box', kind:'err', hd:'Common error', html:'Put the first zero at $1/(2W)$, not at $1/W$. The zeros of $\\operatorname{sinc}(2Wt)$ are at $t=k/(2W)$.'},

{t:'ex', hd:'Example 2.7 — a pulse on a carrier', rows:[
 ['Given','$g(t)=x(t)\\cos(2\\pi f_ct)$ with $x(t)=\\Pi(t/T)$, $T=1$ ms and $f_c=5$ kHz.'],
 ['Find','$|G(f)|$, its sketch, and its value at $f=f_c$.'],
 ['Method','Split the carrier into two exponentials with Euler\'s formula. The frequency-shift property then moves $X(f)$ to $\\pm f_c$. Finally put in the transform of the pulse.'],
 ['Step 1 · Write the carrier as exponentials','Euler\'s formula splits $\\cos(2\\pi f_ct)$ into two exponentials, each of weight $\\tfrac12$. $$\\begin{aligned}g(t)&=x(t)\\cos(2\\pi f_ct)\\\\&=\\tfrac12x(t)\\,e^{j2\\pi f_ct}+\\tfrac12x(t)\\,e^{-j2\\pi f_ct}\\end{aligned}$$'],
 ['Step 2 · Shift each term','By the frequency-shift property, $e^{j2\\pi f_ct}x(t)\\leftrightarrow X(f-f_c)$. The second term moves $X(f)$ to $-f_c$ in the same way. $$G(f)=\\tfrac12X(f-f_c)+\\tfrac12X(f+f_c)$$'],
 ['Step 3 · Put in the pulse','The pulse has $X(f)=T\\operatorname{sinc}(fT)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. $$G(f)=\\tfrac T2\\big[\\operatorname{sinc}\\big((f-f_c)T\\big)+\\operatorname{sinc}\\big((f+f_c)T\\big)\\big]$$'],
 ['Step 4 · The value at the carrier','$2f_cT=2\\times5\\times1=10$, a nonzero integer, so $\\operatorname{sinc}(10)=0$. $$\\begin{aligned}G(f_c)&=\\tfrac T2\\big[\\operatorname{sinc}(0)+\\operatorname{sinc}(2f_cT)\\big]\\\\&=\\tfrac T2\\big[1+\\operatorname{sinc}(10)\\big]\\\\&=\\tfrac T2=0.5\\ \\text{ms}\\end{aligned}$$ The value at $-f_c$ is the same. The tail of the other copy moves the true maximum slightly, to $0.5008$ ms near $\\pm5.03$ kHz.'],
 ['Solution','$|G(f)|$ is two sinc copies of height $\\tfrac T2=0.5$ ms, centred at $\\pm5$ kHz. $G(f_c)=0.5$ ms.'],
 ['Check','The area under $G(f)$ is $g(0)$. Each copy has area $\\tfrac T2\\cdot\\tfrac1T=\\tfrac12$, so the total area is $1$. Also $g(0)=x(0)\\cos0=1$.']
]},
{t:'fig', svg:()=>narrow(figExMod(),60), cap:'Example 2.7: $|X(f)|$ of the $1$ ms pulse (dashed) and $|G(f)|$ after multiplying by $\\cos(2\\pi f_ct)$ with $f_c=5$ kHz: two copies of half height.', short:'Example 2.7: the spectrum of a pulse on a carrier.'},
{t:'box', kind:'err', hd:'Common error', html:'Keep the factor $\\tfrac12$ in each copy. Each copy has half the height of $X(f)$, not its full height.'},

{t:'h3', text:'Convolution and multiplication'},
{t:'p', text:'Convolution in one domain is multiplication in the other. These two properties carry most of the course.'},
{t:'eqbox', cap:'Two properties', tex:'\\begin{aligned}x_1(t)*x_2(t)&\\leftrightarrow X_1(f)\\,X_2(f)\\\\x_1(t)\\,x_2(t)&\\leftrightarrow X_1(f)*X_2(f)\\end{aligned}'},
{t:'p', text:'The convolution property follows from the definition. Put the convolution integral into the transform, then swap the order of integration.'},
{t:'eqbox', cap:'Step 1 · Transform the convolution', tex:'\\begin{aligned}\\mathcal{F}[x_1*x_2]&=\\int_{-\\infty}^{\\infty}\\Big[\\int_{-\\infty}^{\\infty}x_1(\\tau)\\,x_2(t-\\tau)\\,\\mathrm{d}\\tau\\Big]e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\&=\\int_{-\\infty}^{\\infty}x_1(\\tau)\\Big[\\int_{-\\infty}^{\\infty}x_2(t-\\tau)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\Big]\\mathrm{d}\\tau\\end{aligned}'},
{t:'eqbox', cap:'Step 2 · The inner integral is a time shift', tex:'\\begin{aligned}\\mathcal{F}[x_1*x_2]&=\\int_{-\\infty}^{\\infty}x_1(\\tau)\\,e^{-j2\\pi f\\tau}X_2(f)\\,\\mathrm{d}\\tau\\\\&=X_2(f)\\int_{-\\infty}^{\\infty}x_1(\\tau)\\,e^{-j2\\pi f\\tau}\\,\\mathrm{d}\\tau\\\\&=X_1(f)\\,X_2(f)\\end{aligned}',
 after:'The inner integral is the transform of $x_2$ delayed by $\\tau$, that is $e^{-j2\\pi f\\tau}X_2(f)$. $X_2(f)$ does not depend on $\\tau$, and the integral left is $X_1(f)$.'},
{t:'p', text:'The multiplication property has its own two steps. Write $x_2$ as its inverse transform, with $\\nu$ as the frequency variable, and swap the order.'},
{t:'eqbox', cap:'Step 1 · Transform the product', tex:'\\begin{aligned}\\mathcal{F}[x_1x_2]&=\\int_{-\\infty}^{\\infty}x_1(t)\\Big[\\int_{-\\infty}^{\\infty}X_2(\\nu)\\,e^{j2\\pi\\nu t}\\,\\mathrm{d}\\nu\\Big]e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\&=\\int_{-\\infty}^{\\infty}X_2(\\nu)\\Big[\\int_{-\\infty}^{\\infty}x_1(t)\\,e^{-j2\\pi(f-\\nu)t}\\,\\mathrm{d}t\\Big]\\mathrm{d}\\nu\\\\&=\\int_{-\\infty}^{\\infty}X_2(\\nu)\\,X_1(f-\\nu)\\,\\mathrm{d}\\nu\\\\&=X_1(f)*X_2(f)\\end{aligned}',
 after:'The inner integral is the definition of $X_1$ at $f-\\nu$.'},
{t:'p', text:'Take $x_2(t)=\\cos(2\\pi f_ct)$, whose transform is two impulses of weight $\\tfrac12$. Convolving with $\\delta(f-f_c)$ moves $X(f)$ to $f_c$.'},
{t:'eqbox', cap:'Step 2 · Multiply by a carrier', tex:'\\begin{aligned}x(t)\\cos(2\\pi f_ct)&\\leftrightarrow X(f)*\\big[\\tfrac12\\delta(f-f_c)+\\tfrac12\\delta(f+f_c)\\big]\\\\&=\\tfrac12X(f-f_c)+\\tfrac12X(f+f_c)\\end{aligned}',
 after:'This is the result of Example 2.7, reached a second way.'},
{t:'p', text:'An LTI system is a convolution with $h(t)$. In frequency it is a product with $H(f)$, the transform of $h(t)$.'},
{t:'eqbox', cap:'An LTI system in frequency', tex:'y(t)=x(t)*h(t)\\quad\\Longrightarrow\\quad Y(f)=X(f)\\,H(f)',
 after:'Filtering is multiplication by $H(f)$. A frequency where $H(f)=0$ is missing from the output.'},
{t:'fig', svg:()=>narrow(figFtConv(),60), cap:'Top: $\\Pi(t)$ (dashed) and $\\Pi*\\Pi=\\Lambda(t)$. Bottom: $\\operatorname{sinc}(f)$ (dashed) and $\\operatorname{sinc}^2(f)$. Convolving the pulses squares the spectrum, so $\\Lambda(t)\\leftrightarrow\\operatorname{sinc}^2(f)$.', short:'Convolution in time, multiplication in frequency.'},
{t:'p', text:'For example, let $X(f)$ fill $|f|<1$ kHz and let $H(f)=\\Pi(f/1000)$, with $f$ in Hz. $\\Pi(f/1000)$ is zero for $|f|>500$ Hz, so $Y(f)=X(f)H(f)$ fills $|f|<500$ Hz.'},
{t:'p', text:'With $\\Pi(t)\\leftrightarrow\\operatorname{sinc}(f)$, the triangle has $\\Lambda(t)\\leftrightarrow\\operatorname{sinc}^2(f)$. At $f=0.5$ its value is $\\operatorname{sinc}^2(0.5)=\\big(\\sin(\\pi/2)/(\\pi/2)\\big)^2=(2/\\pi)^2=0.405$.'},

{t:'h3', text:'Transform of a periodic signal'},
{t:'p', text:'A periodic signal has no finite energy, but it still has a transform made of impulses. Start from one impulse in frequency and take the inverse transform.'},
{t:'eqbox', cap:'Step 1 · One exponential', tex:'\\begin{aligned}\\mathcal{F}^{-1}[\\delta(f-f_0)]&=\\int_{-\\infty}^{\\infty}\\delta(f-f_0)\\,e^{j2\\pi ft}\\,\\mathrm{d}f\\\\&=e^{j2\\pi f_0t}\\end{aligned}',
 after:'Sifting in $f$ keeps the value at $f=f_0$. So $e^{j2\\pi f_0t}\\leftrightarrow\\delta(f-f_0)$.'},
{t:'p', text:'A periodic signal is a sum of such exponentials, its Fourier series. The transform is linear, so it acts term by term.'},
{t:'eqbox', cap:'Step 2 · Sum over the harmonics', tex:'\\mathcal{F}\\Big[\\sum_{n}x_n\\,e^{j2\\pi nt/T_0}\\Big]=\\sum_{n}x_n\\,\\delta\\big(f-\\tfrac{n}{T_0}\\big)',
 after:'Step 1 with $f_0=n/T_0$ turns each term into one impulse of weight $x_n$. The lines of the series become impulses at the harmonics.'},
{t:'p', text:'An <b>impulse train</b> $\\sum_n\\delta(t-nT_0)$ is the simplest periodic signal. One period holds one impulse, at $t=0$, and sifting gives $e^{0}=1$.'},
{t:'eqbox', cap:'Impulse train', tex:'\\begin{aligned}x_n&=\\frac{1}{T_0}\\int_{-T_0/2}^{T_0/2}\\delta(t)\\,e^{-j2\\pi nt/T_0}\\,\\mathrm{d}t\\\\&=\\frac{1}{T_0}\\\\\\sum_{n}\\delta(t-nT_0)&\\leftrightarrow\\frac{1}{T_0}\\sum_{n}\\delta\\big(f-\\tfrac{n}{T_0}\\big)\\end{aligned}',
 after:'A cosine has only $x_{\\pm1}=\\tfrac12$, so $\\cos(2\\pi f_0t)\\leftrightarrow\\tfrac12\\delta(f-f_0)+\\tfrac12\\delta(f+f_0)$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figFtPeriodic(0), cap:'An impulse train of period $T_0=2$, each impulse of weight $1$.'},
 {svg:()=>figFtPeriodic(1), cap:'Its transform: impulses every $1/T_0=\\tfrac12$, each of weight $1/T_0=\\tfrac12$.'}
]},
{t:'p', text:'For example, $4\\cos(2\\pi\\,50\\,t)=2e^{j2\\pi\\,50\\,t}+2e^{-j2\\pi\\,50\\,t}$. Its transform has an impulse of weight $2$ at $f=50$ Hz and another at $-50$ Hz.'},
{t:'p', text:'An impulse train of period $T_0=0.5$ ms has a transform with impulses at $n/T_0$. They are $1/T_0=1/(0.5\\ \\text{ms})=2$ kHz apart.'},

{t:'h3', text:'Fourier transform pairs'},
{t:'p', text:'The pairs below are the ones the course uses. Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$ and $\\alpha>0$.'},
{t:'table', cap:'Fourier transform pairs.', head:['','$x(t)$','$X(f)$'], rows:[
 ['1','$\\delta(t)$ and $1$','$1$ and $\\delta(f)$'],
 ['2','$\\delta(t-t_0)$','$e^{-j2\\pi ft_0}$'],
 ['3','$e^{j2\\pi f_0t}$','$\\delta(f-f_0)$'],
 ['4','$\\cos(2\\pi f_0t)$','$\\tfrac12\\delta(f-f_0)+\\tfrac12\\delta(f+f_0)$'],
 ['5','$\\sin(2\\pi f_0t)$','$\\tfrac{1}{2j}\\delta(f-f_0)-\\tfrac{1}{2j}\\delta(f+f_0)$'],
 ['6','$\\sum_n\\delta(t-nT_0)$','$\\tfrac{1}{T_0}\\sum_n\\delta\\big(f-\\tfrac{n}{T_0}\\big)$'],
 ['7','$\\operatorname{sgn}(t)$ and $u_{-1}(t)$','$\\frac{1}{j\\pi f}$ and $\\tfrac12\\delta(f)+\\frac{1}{j2\\pi f}$'],
 ['8','$\\Pi(t)$ and $\\operatorname{sinc}(t)$','$\\operatorname{sinc}(f)$ and $\\Pi(f)$'],
 ['9','$\\Lambda(t)$ and $\\operatorname{sinc}^2(t)$','$\\operatorname{sinc}^2(f)$ and $\\Lambda(f)$'],
 ['10','$e^{-\\alpha t}u_{-1}(t)$','$\\frac{1}{\\alpha+j2\\pi f}$'],
 ['11','$te^{-\\alpha t}u_{-1}(t)$','$\\frac{1}{(\\alpha+j2\\pi f)^2}$'],
 ['12','$e^{-\\alpha|t|}$','$\\frac{2\\alpha}{\\alpha^2+(2\\pi f)^2}$'],
 ['13','$e^{-\\pi t^2}$','$e^{-\\pi f^2}$']
]},
{t:'p', text:'A pair read backwards is again a pair, by duality. Pairs 8 and 9 show both readings.'},

{t:'h3', text:'Spectra around us'},
{t:'box', kind:'def', hd:'Short in time, wide in frequency', html:'The flash of $1$ ms spreads to about $1$ kHz. A pulse $1000$ times shorter, as in radar, spreads $1000$ times wider.'},
{t:'box', kind:'def', hd:'Sinc spectra', html:'A rectangular pulse has a sinc-shaped spectrum, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. Its sidelobes fall slowly, like $1/f$, because of the jumps at its edges.'},
...gallery(GAL_FT),
{t:'box', kind:'warn', hd:'Moved by a carrier', html:'Multiplying by $\\cos(2\\pi f_ct)$ moves the same shape to $\\pm f_c$ with half the height.'},

/* ---------------------------------------------------------------- 2.4 */
{t:'h2', num:'2.4', text:'Filters and bandwidth'},

{t:'h3', text:'Ideal and practical filters'},
{t:'p', text:'A <b>filter</b> is an LTI system chosen for what it does to each frequency. Its magnitude response $|H(f)|$ says which frequencies pass.'},
{t:'box', kind:'def', hd:'Ideal filters', html:'An ideal filter has $|H(f)|=1$ in its <b>passband</b> and $0$ in its <b>stopband</b>. Lowpass keeps $|f|<W$, highpass keeps $|f|>W$, and bandpass keeps $W_1<|f|<W_2$.'},
{t:'p', text:'The <b>bandwidth</b> of a filter is the width of its passband, counted at positive frequencies only. The negative half is a mirror image of the positive half.'},
{t:'eqbox', cap:'Bandwidth of a filter', tex:'\\begin{aligned}B&=W&&\\text{(lowpass)}\\\\B&=W_2-W_1&&\\text{(bandpass)}\\end{aligned}'},
{t:'box', kind:'warn', hd:'Practical filters', html:'A real filter has a <b>transition band</b> between passband and stopband. A Butterworth filter is flat in the passband and rolls off slowly. A Chebyshev filter ripples in the passband and rolls off faster.'},
{t:'figrow', n:2, items:[
 {svg:()=>figFilters(2), cap:'An ideal bandpass filter that keeps $2<|f|<4$ kHz. Its bandwidth is $W_2-W_1=2$ kHz.'},
 {svg:()=>figFilters(3), cap:'Two practical lowpass filters of order $5$ with the same edge: a Butterworth filter and a Chebyshev filter.'}
]},
{t:'p', text:'For example, an ideal bandpass filter that passes $2<|f|<5$ kHz has $B=W_2-W_1=5-2=3$ kHz.'},

{t:'h3', text:'Bandwidth of a signal'},
{t:'p', text:'The <b>bandwidth</b> $B$ of a signal is the range of positive frequencies it holds. A <b>baseband</b> signal has its spectrum around $f=0$. A <b>bandpass</b> signal has it around $\\pm f_c$.'},
{t:'eqbox', cap:'Bandwidth', tex:'B=W_{\\max}-W_{\\min}',
 after:'$W_{\\min}$ and $W_{\\max}$ are the lowest and highest positive frequencies the signal holds.'},
{t:'box', kind:'def', hd:'Absolute and null-to-null', html:'The <b>absolute</b> bandwidth applies when $X(f)$ is zero outside a band. A sinc spectrum never ends, so its main lobe is used instead. At baseband the main lobe ends at the first zero, $1/T$. Around $f_c$ it spans the gap between two zeros, $2/T$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figBw(1), cap:'The sinc spectrum of a $0.5$ ms pulse. Its main lobe ends at $1/T=2$ kHz.'},
 {svg:()=>figBw(2), cap:'The same pulse moved to $f_c=6$ kHz. Its null-to-null bandwidth is $2/T=4$ kHz.'}
]},
{t:'p', text:'For example, a pulse of width $T=0.5$ ms moved to $f_c=100$ kHz has zeros $1/T=2$ kHz on each side of $f_c$. Its null-to-null bandwidth is $2/T=4$ kHz.'},

{t:'ex', hd:'Example 2.8 — a 3 dB bandwidth', rows:[
 ['Given','A filter has $|H(f)|=1/\\sqrt{1+(f/10^4)^2}$, with $f$ in Hz.'],
 ['Find','The type of the filter and its $3$ dB bandwidth.'],
 ['Method','Power goes as $|H|^2$, so work with $|H(f)|^2$. The <b>$3$ dB edge</b> $f_0$ is where the power gain falls to half its peak.'],
 ['Step 1 · Square the magnitude','The peak is at $f=0$, and $|H(f)|$ falls as $|f|$ grows, so the filter is lowpass. $$\\begin{aligned}|H(f)|^2&=\\frac{1}{1+(f/10^4)^2}\\\\|H(0)|^2&=1\\end{aligned}$$'],
 ['Step 2 · Set half the peak power','Half power is $10\\log_{10}\\tfrac12=-3$ dB. $$\\begin{aligned}|H(f_0)|^2&=\\tfrac12\\,|H(0)|^2\\\\\\frac{1}{1+(f_0/10^4)^2}&=\\frac12\\end{aligned}$$'],
 ['Step 3 · Solve for the edge','Invert both sides, subtract $1$, and take the positive root. $$\\begin{aligned}1+(f_0/10^4)^2&=2\\\\(f_0/10^4)^2&=1\\\\f_0&=10^4\\ \\text{Hz}=10\\ \\text{kHz}\\end{aligned}$$'],
 ['Solution','A lowpass filter with $B_{3\\text{dB}}=10$ kHz. The bandwidth counts positive frequencies only.'],
 ['Check','$|H(10^4)|=1/\\sqrt{1+1}=1/\\sqrt2=0.707$, and $20\\log_{10}0.707=-3.01$ dB.']
]},
{t:'fig', svg:()=>narrow(fig3db(),60), cap:'Example 2.8: $|H(f)|$ with the level $1/\\sqrt2$ of its peak. The dotted lines cross the curve at $\\pm10$ kHz.', short:'Example 2.8: a 3 dB bandwidth.'},
{t:'box', kind:'err', hd:'Common error', html:'Solve $|H(f_0)|^2=\\tfrac12$, not $|H(f_0)|=\\tfrac12$. The second is $6$ dB down: $1+(f_0/10^4)^2=4$ gives $f_0=\\sqrt3\\times10=17.3$ kHz.'},

{t:'ex', hd:'Example 2.9 — an RMS bandwidth', rows:[
 ['Given','$G(f)=1$ for $|f|\\le100$ Hz and $0$ elsewhere.'],
 ['Find','The RMS bandwidth $W_{\\text{rms}}$, and whether it is smaller or larger than $100$ Hz.'],
 ['Method','The <b>RMS bandwidth</b> is the spread of $|G(f)|^2$ about $f=0$. It counts every frequency, outside the main lobe too. Evaluate its numerator and denominator one at a time.'],
 ['Step 1 · The definition','The ratio inside the root is the mean of $f^2$, weighted by $|G(f)|^2$. $$W_{\\text{rms}}=\\sqrt{\\frac{\\int_{-\\infty}^{\\infty}f^2|G(f)|^2\\,\\mathrm{d}f}{\\int_{-\\infty}^{\\infty}|G(f)|^2\\,\\mathrm{d}f}}$$'],
 ['Step 2 · The denominator','$|G(f)|^2=1$ on the band and $0$ outside it, so the integral is the width of the band. $$\\begin{aligned}\\int_{-\\infty}^{\\infty}|G(f)|^2\\,\\mathrm{d}f&=\\int_{-100}^{100}1\\,\\mathrm{d}f\\\\&=200\\ \\text{Hz}\\end{aligned}$$'],
 ['Step 3 · The numerator','The antiderivative of $f^2$ is $f^3/3$. The cube keeps the sign, so the two limits add. $$\\begin{aligned}\\int_{-100}^{100}f^2\\,\\mathrm{d}f&=\\Big[\\tfrac{f^3}{3}\\Big]_{-100}^{100}\\\\&=\\tfrac{10^6-(-10^6)}{3}\\\\&=\\tfrac23\\times10^6\\ \\text{Hz}^3\\end{aligned}$$'],
 ['Step 4 · Divide and take the root','The ratio is the mean of $f^2$ over the band. $$\\begin{aligned}W_{\\text{rms}}^2&=\\frac{\\tfrac23\\times10^6}{200}=3333\\ \\text{Hz}^2\\\\W_{\\text{rms}}&=\\sqrt{3333}=57.74\\ \\text{Hz}\\end{aligned}$$'],
 ['Solution','$W_{\\text{rms}}=57.74$ Hz, smaller than $100$ Hz.'],
 ['Check','For a flat band of half-width $B$ the ratio is $\\frac{2B^3/3}{2B}=B^2/3$. So $W_{\\text{rms}}=100/\\sqrt3=57.74$ Hz. It must be below $100$ Hz, because every $|f|$ in the band is at most $100$.']
]},
{t:'fig', svg:()=>narrow(figRms(),60), cap:'Example 2.9: $G(f)$ with the weight $f^2$ that the numerator puts on it, scaled to fit. The lines mark $\\pm W_{\\text{rms}}=\\pm57.74$ Hz.', short:'Example 2.9: an RMS bandwidth.'},
{t:'box', kind:'err', hd:'Common error', html:'Take the square root of the ratio. $3333$ is $W_{\\text{rms}}^2$, in hertz squared, not $W_{\\text{rms}}$.'},

{t:'h3', text:'Duration and bandwidth'},
{t:'p', text:'A short signal has a wide spectrum. The scaling property makes this exact. Substitute $u=at$ with $a>0$, so $\\mathrm{d}t=\\mathrm{d}u/a$.'},
{t:'eqbox', cap:'Step 1 · Scale time', tex:'\\begin{aligned}\\mathcal{F}[x(at)]&=\\int_{-\\infty}^{\\infty}x(at)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\&=\\frac1a\\int_{-\\infty}^{\\infty}x(u)\\,e^{-j2\\pi(f/a)u}\\,\\mathrm{d}u\\\\&=\\frac1a\\,X\\big(\\tfrac fa\\big)\\end{aligned}',
 after:'A squeeze in time by $a$ is a stretch in frequency by $a$.'},
{t:'p', text:'Use Step 1 with $a=1/T$ on $\\Pi(t)\\leftrightarrow\\operatorname{sinc}(f)$, where $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. The pulse of width $T$ has its first zero at $1/T$.'},
{t:'eqbox', cap:'Step 2 · Time-bandwidth product', tex:'\\begin{aligned}\\Pi(t/T)&\\leftrightarrow T\\operatorname{sinc}(fT)\\\\T\\times\\tfrac1T&=1\\end{aligned}',
 after:'The duration times the first-zero bandwidth is $1$ for every $T$. No signal is both short in time and narrow in frequency, so faster data needs more bandwidth.'},
{t:'figrow', n:2, items:[
 {svg:()=>figTbp(2), cap:'A pulse of width $T=2$ ms over its spectrum $|X(f)|/T=|\\operatorname{sinc}(fT)|$. The first zero is at $0.5$ kHz.'},
 {svg:()=>figTbp(0.5), cap:'A pulse of width $T=0.5$ ms. Its first zero moves out to $1/T=2$ kHz.'}
]},
{t:'p', text:'For example, a pulse that lasts $T=1\\ \\mu$s has its first spectral zero at $1/T=10^6$ Hz, that is $1$ MHz.'},

{t:'h3', text:'Bandwidth around us'},
{t:'box', kind:'def', hd:'Passband', html:'Each system passes a band of frequencies and stops the rest. Its bandwidth is the width of that band at positive $f$.'},
{t:'box', kind:'def', hd:'Half power', html:'A real filter has no sharp edge. The $3$ dB point, where $|H|=1/\\sqrt2$ of its peak, marks where it begins to stop.'},
...gallery(GAL_BW),
{t:'box', kind:'warn', hd:'Fast means wide', html:'A pulse $T$ long needs a band about $1/T$ wide, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. Faster data needs more bandwidth.'},

/* ---------------------------------------------------------------- 2.5 */
{t:'h2', num:'2.5', text:'Power and energy'},

{t:'h3', text:'Energy and power'},
{t:'p', text:'The <b>energy</b> of a signal is the area under $|x(t)|^2$. The <b>power</b> is the time average of $|x(t)|^2$.'},
{t:'eqbox', cap:'Energy and power', tex:'\\begin{aligned}\\mathcal{E}_x&=\\int_{-\\infty}^{\\infty}|x(t)|^2\\,\\mathrm{d}t\\\\P_x&=\\lim_{T\\to\\infty}\\frac1T\\int_{-T/2}^{T/2}|x(t)|^2\\,\\mathrm{d}t\\end{aligned}',
 after:'These are the energy and the power $x(t)$ delivers to a $1\\ \\Omega$ resistor.'},
{t:'box', kind:'def', hd:'Two kinds of signal', html:'An <b>energy-type</b> signal has $\\mathcal{E}_x<\\infty$, so $P_x=0$. A <b>power-type</b> signal has $0<P_x<\\infty$, so $\\mathcal{E}_x=\\infty$. A periodic signal is power-type: $P_x$ is the average of $|x(t)|^2$ over one period.'},
{t:'figrow', n:2, items:[
 {svg:()=>figEnergy(0), cap:'$|x(t)|^2$ of the pulse $2\\,\\Pi(t)$, $t$ in ms. Its area is the energy $4\\times1=4$.'},
 {svg:()=>figEnergy(1), cap:'$|x(t)|^2=4\\cos^2(2\\pi t)$ of the sinusoid $2\\cos(2\\pi t)$. Its average is the power $P_x=2$ (dashed).'}
]},
{t:'p', text:'The power of a sinusoid comes from $\\cos^2\\theta=\\tfrac12(1+\\cos2\\theta)$. The second term averages to zero over a period. So $A^2\\cos^2$ has the average $A^2/2$.'},
{t:'p', text:'For example, $x(t)=5\\cos(2\\pi\\,100t)$ is periodic, so it is power-type. The average of $25\\cos^2$ is $25/2=12.5$, so $P_x=12.5$.'},

{t:'h3', text:'Energy spectral density'},
{t:'p', text:'The <b>autocorrelation</b> $R_x(\\tau)$ compares a signal with a copy of itself delayed by $\\tau$. Its transform is the <b>energy spectral density</b> $\\mathcal{G}_x(f)$.'},
{t:'eqbox', cap:'Autocorrelation and energy spectral density', tex:'\\begin{aligned}R_x(\\tau)&=\\int_{-\\infty}^{\\infty}x(t)\\,x^*(t-\\tau)\\,\\mathrm{d}t\\\\\\mathcal{G}_x(f)&=|X(f)|^2=\\mathcal{F}[R_x(\\tau)]\\end{aligned}',
 after:'$\\mathcal{G}_x(f)\\,\\Delta W$ is the energy $x(t)$ holds in a thin band $\\Delta W$ at $f$.'},
{t:'p', text:'The middle equality needs a proof. First write the autocorrelation as a convolution.'},
{t:'eqbox', cap:'Step 1 · The autocorrelation is a convolution', tex:'\\begin{aligned}R_x(\\tau)&=\\int_{-\\infty}^{\\infty}x(t)\\,x^*(t-\\tau)\\,\\mathrm{d}t\\\\&=x(\\tau)*x^*(-\\tau)\\end{aligned}',
 after:'Put $g(t)=x^*(-t)$. Then $g(\\tau-t)=x^*(t-\\tau)$, so the integral is $\\int x(t)\\,g(\\tau-t)\\,\\mathrm{d}t$, the convolution $x*g$ at $\\tau$.'},
{t:'p', text:'Then transform both sides. The convolution becomes a product.'},
{t:'eqbox', cap:'Step 2 · Transform both sides', tex:'\\begin{aligned}\\mathcal{F}[R_x(\\tau)]&=X(f)\\,X^*(f)\\\\&=|X(f)|^2\\end{aligned}',
 after:'The conjugate property gives $x^*(t)\\leftrightarrow X^*(-f)$. Time reversal turns it into $x^*(-t)\\leftrightarrow X^*(f)$.'},
{t:'p', text:'Two results follow. The energy is the autocorrelation at $\\tau=0$, and also the area under $\\mathcal{G}_x(f)$. A filter scales the energy spectral density by $|H(f)|^2$.'},
{t:'eqbox', cap:'Energy, and a filter', tex:'\\begin{aligned}\\mathcal{E}_x&=R_x(0)\\\\&=\\int_{-\\infty}^{\\infty}\\mathcal{G}_x(f)\\,\\mathrm{d}f\\\\\\mathcal{G}_y(f)&=|H(f)X(f)|^2\\\\&=|H(f)|^2\\,\\mathcal{G}_x(f)\\end{aligned}',
 after:'$R_x(0)=\\int|x(t)|^2\\,\\mathrm{d}t$. The inverse transform at $\\tau=0$ is the area of $\\mathcal{G}_x$: this is Rayleigh\'s theorem. For $y(t)=x(t)*h(t)$, $Y(f)=H(f)X(f)$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figEsd(0), cap:'The autocorrelation $T\\Lambda(\\tau/T)$ of the pulse $\\Pi(t/T)$, $T=1$ ms. Its peak $R_x(0)=T$ is the energy.'},
 {svg:()=>figEsd(1), cap:'The energy spectral density $T^2\\operatorname{sinc}^2(fT)$ of the same pulse. The shaded band holds the energy between $0.6$ and $0.7$ kHz.'}
]},
{t:'p', text:'For example, $3x(t-2)$ has energy $9\\,\\mathcal{E}_x$. Its transform is $3X(f)e^{-j4\\pi f}$, so $|X(f)|^2$ becomes $9|X(f)|^2$. The delay changes only the phase.'},
{t:'p', text:'For $x(t)=\\Pi(t/T)$ with $T=1$ ms, $\\mathcal{G}_x(0)=|X(0)|^2$. $X(0)$ is the area of the pulse, $1$ ms, so $\\mathcal{G}_x(0)=1$ ms$^2$.'},

{t:'ex', hd:'Example 2.10 — an energy spectrum', rows:[
 ['Given','$x(t)=2e^{-4t}u_{-1}(t)$, with $t$ in s.'],
 ['Find','$\\mathcal{G}_x(f)$, $R_x(\\tau)$ and $\\mathcal{E}_x$. Then the energy that an ideal lowpass filter of cutoff $W$ keeps.'],
 ['Method','Find $X(f)$ as in Example 2.4 and square its magnitude. Invert $\\mathcal{G}_x$ with a known pair to get $R_x$, and read the energy at $\\tau=0$. The energy in a band is the area of $\\mathcal{G}_x$ over it.'],
 ['Step 1 · The transform','This is the decaying exponential of Example 2.4, with $a=4$ and a factor $2$. $$\\begin{aligned}X(f)&=2\\int_{0}^{\\infty}e^{-(4+j2\\pi f)t}\\,\\mathrm{d}t\\\\&=\\frac{2}{4+j2\\pi f}\\end{aligned}$$'],
 ['Step 2 · Square the magnitude','Multiply by the conjugate. The product $(4+jb)(4-jb)$ is $16+b^2$, with $b=2\\pi f$. $$\\begin{aligned}\\mathcal{G}_x(f)&=X(f)\\,X^*(f)\\\\&=\\frac{4}{(4+j2\\pi f)(4-j2\\pi f)}\\\\&=\\frac{4}{16+4\\pi^2f^2}\\\\&=\\frac{1}{4+\\pi^2f^2}\\end{aligned}$$'],
 ['Step 3 · Invert with a known pair','The pair is $e^{-a|\\tau|}\\leftrightarrow2a/(a^2+4\\pi^2f^2)$. With $a=4$ its right side is $8/(16+4\\pi^2f^2)$, so pull out $\\tfrac12$. $$\\begin{aligned}\\mathcal{G}_x(f)&=\\tfrac12\\cdot\\frac{8}{16+4\\pi^2f^2}\\\\R_x(\\tau)&=0.5\\,e^{-4|\\tau|}\\end{aligned}$$'],
 ['Step 4 · The energy','The energy is the autocorrelation at $\\tau=0$, the peak of $R_x$. $$\\begin{aligned}\\mathcal{E}_x&=R_x(0)\\\\&=0.5\\end{aligned}$$'],
 ['Step 5 · The energy below $W$','The antiderivative of $1/(4+\\pi^2f^2)$ is $\\tfrac{1}{2\\pi}\\arctan(\\pi f/2)$. The arctangent is odd, so the two limits add. $$\\begin{aligned}\\int_{-W}^{W}\\mathcal{G}_x(f)\\,\\mathrm{d}f&=\\Big[\\tfrac1{2\\pi}\\arctan\\tfrac{\\pi f}{2}\\Big]_{-W}^{W}\\\\&=\\tfrac1\\pi\\arctan\\!\\big(\\tfrac{\\pi W}{2}\\big)\\end{aligned}$$'],
 ['Step 6 · Half the energy','Choose $W=2/\\pi\\approx0.64$ Hz, so that $\\pi W/2=1$. $$\\begin{aligned}W=\\tfrac2\\pi:\\quad\\tfrac1\\pi\\arctan(1)&=\\tfrac1\\pi\\cdot\\tfrac\\pi4\\\\&=0.25\\end{aligned}$$'],
 ['Solution','$\\mathcal{G}_x(f)=1/(4+\\pi^2f^2)$, $R_x(\\tau)=0.5\\,e^{-4|\\tau|}$ and $\\mathcal{E}_x=0.5$. A lowpass filter with $W=2/\\pi\\approx0.64$ Hz keeps $0.25$, half of the energy.'],
 ['Check','As $W\\to\\infty$, $\\tfrac1\\pi\\arctan(\\infty)=\\tfrac1\\pi\\cdot\\tfrac\\pi2=0.5$, the whole energy. In time, $\\int_0^{\\infty}4e^{-8t}\\,\\mathrm{d}t=\\big[-\\tfrac12e^{-8t}\\big]_0^{\\infty}=0.5$ too.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExEsd(), cap:'Example 2.10: $R_x(\\tau)=0.5\\,e^{-4|\\tau|}$, $\\tau$ in s. It is even and peaks at $R_x(0)=\\mathcal{E}_x=0.5$.'},
 {svg:()=>figExEsdG(), cap:'Example 2.10: $\\mathcal{G}_x(f)=1/(4+\\pi^2f^2)$. The shaded band $|f|<2/\\pi\\approx0.64$ Hz holds $0.25$, half the energy.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Write $R_x(\\tau)=0.5\\,e^{-4|\\tau|}$, not $0.5\\,e^{-4\\tau}$ for all $\\tau$. An autocorrelation is even, so it needs $|\\tau|$.'},

{t:'h3', text:'Power spectral density'},
{t:'p', text:'A power-type signal has infinite energy, so its autocorrelation is a time average. Its transform is the <b>power spectral density</b> $S_x(f)$.'},
{t:'eqbox', cap:'Power spectral density', tex:'\\begin{aligned}R_x(\\tau)&=\\lim_{T\\to\\infty}\\frac1T\\int_{-T/2}^{T/2}x(t)\\,x^*(t-\\tau)\\,\\mathrm{d}t\\\\S_x(f)&=\\mathcal{F}[R_x(\\tau)]\\end{aligned}',
 after:'$P_x=R_x(0)=\\int S_x(f)\\,\\mathrm{d}f$. A filter gives $S_y(f)=|H(f)|^2S_x(f)$.'},
{t:'p', text:'For a periodic signal the time average reduces to one period. Take $T=kT_0$ in the limit. Each of the $k$ periods adds the same integral, so the average over $kT_0$ is the average over one period.'},
{t:'eqbox', cap:'Step 1 · Average over one period', tex:'R_x(\\tau)=\\frac{1}{T_0}\\int_{-T_0/2}^{T_0/2}x(t)\\,x^*(t-\\tau)\\,\\mathrm{d}t'},
{t:'p', text:'Put in the Fourier series of $x(t)$ and of $x^*(t-\\tau)=\\sum_mx_m^*e^{-j2\\pi m(t-\\tau)/T_0}$.'},
{t:'eqbox', cap:'Step 2 · Put in the series', tex:'\\begin{aligned}R_x(\\tau)&=\\sum_{n}\\sum_{m}x_nx_m^*\\,e^{j2\\pi m\\tau/T_0}\\\\&\\qquad\\times\\frac{1}{T_0}\\int_{-T_0/2}^{T_0/2}e^{j2\\pi(n-m)t/T_0}\\,\\mathrm{d}t\\\\&=\\sum_{n}|x_n|^2\\,e^{j2\\pi n\\tau/T_0}\\end{aligned}',
 after:'Orthogonality of the harmonics keeps only $m=n$, where the average is $1$. Then $x_nx_n^*=|x_n|^2$.'},
{t:'p', text:'Each exponential $e^{j2\\pi n\\tau/T_0}$ transforms to $\\delta(f-n/T_0)$. At $\\tau=0$ every exponential is $1$.'},
{t:'eqbox', cap:'Step 3 · Transform term by term', tex:'\\begin{aligned}S_x(f)&=\\sum_{n}|x_n|^2\\,\\delta\\big(f-\\tfrac{n}{T_0}\\big)\\\\P_x&=R_x(0)=\\sum_{n}|x_n|^2\\end{aligned}',
 after:'The second line is <b>Parseval\'s relation</b>. Each harmonic carries the power $|x_n|^2$.'},
{t:'p', text:'Through a filter the output has $y_n=x_nH(n/T_0)$, so each line weight is multiplied by $|H(n/T_0)|^2$.'},
{t:'eqbox', cap:'Step 4 · Through a filter', tex:'\\begin{aligned}S_y(f)&=\\sum_{n}|H(\\tfrac{n}{T_0})|^2|x_n|^2\\,\\delta\\big(f-\\tfrac{n}{T_0}\\big)\\\\&=|H(f)|^2S_x(f)\\end{aligned}',
 after:'Each impulse sits at $f=n/T_0$, so $H(n/T_0)$ may be written $H(f)$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figPsd(0), cap:'A $\\pm1$ square wave of period $1$ ms has lines $4/(\\pi n)^2$ at odd $n$ kHz.'},
 {svg:()=>figPsd(1), cap:'An ideal lowpass filter with cutoff $1.5$ kHz (dashed) leaves only the lines at $n=\\pm1$.'}
]},
{t:'p', text:'For example, the square wave has $P_x=1$. Only $n=\\pm1$ pass the filter, which keeps $2\\times4/\\pi^2=0.81$, that is $81\\%$ of the power.'},
{t:'p', text:'The cosine $x(t)=4\\cos(2\\pi\\,50\\,t)$ has $x_{\\pm1}=2$. So $R_x(0)=2^2+2^2=8$, the power of the cosine.'},
{t:'p', text:'A periodic signal with $|x_1|^2=0.4$ at $1$ kHz passes a filter with $|H(1\\ \\text{kHz})|=0.5$. The output line has weight $|H|^2|x_1|^2=0.25\\times0.4=0.1$.'},

{t:'ex', hd:'Example 2.11 — power through a filter', rows:[
 ['Given','$x(t)=4\\cos(2\\pi\\,50t)+2\\cos(2\\pi\\,200t)$ passes $H(f)=1/(1+jf/100)$, with $f$ in Hz.'],
 ['Find','The input power $P_x$ and the output power $P_y$.'],
 ['Method','The input is periodic, so its spectrum is lines. Find the line weights $|x_n|^2$ and add them by Parseval\'s relation. Then scale each line by $|H(f)|^2$ at its frequency.'],
 ['Step 1 · The lines of the input','Each line has weight $|x_n|^2=(A/2)^2=A^2/4$: $16/4=4$ at $\\pm50$ Hz and $4/4=1$ at $\\pm200$ Hz. $$\\begin{aligned}A\\cos(2\\pi f_0t)&=\\tfrac A2e^{j2\\pi f_0t}+\\tfrac A2e^{-j2\\pi f_0t}\\\\S_x(f)&=4\\,\\delta(f\\mp50)+1\\,\\delta(f\\mp200)\\end{aligned}$$'],
 ['Step 2 · The input power','Parseval\'s relation: add the weights of all four lines. $$\\begin{aligned}P_x&=\\sum_n|x_n|^2\\\\&=2\\times4+2\\times1\\\\&=10\\end{aligned}$$'],
 ['Step 3 · The filter at each line','$|1+jf/100|^2=1+(f/100)^2$. $|H|^2$ is even, so the lines at $-f_0$ get the same factor. $$\\begin{aligned}|H(f)|^2&=\\frac{1}{1+(f/100)^2}\\\\|H(50)|^2&=\\frac{1}{1+0.25}=0.8\\\\|H(200)|^2&=\\frac{1}{1+4}=0.2\\end{aligned}$$'],
 ['Step 4 · The output lines and power','$S_y(f)=|H(f)|^2S_x(f)$: $4\\times0.8=3.2$ and $1\\times0.2=0.2$. $$\\begin{aligned}S_y(f)&=3.2\\,\\delta(f\\mp50)+0.2\\,\\delta(f\\mp200)\\\\P_y&=2\\times3.2+2\\times0.2\\\\&=6.8\\end{aligned}$$'],
 ['Solution','$P_x=10$ and $P_y=6.8$.'],
 ['Check','$P_y/P_x=6.8/10$, so the filter keeps $68\\%$ of the power. The $200$ Hz tone keeps only $20\\%$ of its own power.']
]},
{t:'fig', svg:()=>narrow(figExPsd(),60), cap:'Example 2.11: the input lines (faint), the guide $4|H(f)|^2$ (dashed) and the output lines $3.2$ at $\\pm50$ Hz and $0.2$ at $\\pm200$ Hz.', short:'Example 2.11: power through a filter.'},
{t:'box', kind:'err', hd:'Common error', html:'Scale the lines by $|H|^2$, not by $|H|$. Scaling by $|H|$ gives $2\\times4\\sqrt{0.8}+2\\times1\\sqrt{0.2}=8.05$, too much.'},

{t:'h3', text:'Power and energy around us'},
{t:'box', kind:'def', hd:'Average power', html:'A periodic voltage is rated by its power. The rms value $\\sqrt{P_x}$ is the steady voltage that delivers the same power.'},
{t:'box', kind:'def', hd:'Spectra share power', html:'A spectrum says where the power or energy sits. The area under $S_x(f)$ is $P_x$, and a filter scales it by $|H(f)|^2$.'},
...gallery(GAL_PE),
{t:'box', kind:'warn', hd:'Most, not all', html:'A time-limited pulse, such as a rectangle, has no finite band. With $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$, its main lobe holds most of the energy.'},

/* ---------------------------------------------------------------- 2.6 */
{t:'h2', num:'2.6', text:'Hilbert transform'},

{t:'h3', text:'The Hilbert transform'},
{t:'p', text:'The <b>Hilbert transform</b> $\\hat{x}(t)$ delays every positive frequency of $x(t)$ by $90^\\circ$. It advances every negative frequency by $90^\\circ$ and leaves the amplitudes as they are.'},
{t:'eqbox', cap:'Hilbert transform in frequency', tex:'\\mathcal{F}[\\hat{x}(t)]=-j\\operatorname{sgn}(f)\\,X(f)'},
{t:'p', text:'In time, the same operation is a convolution with $1/(\\pi t)$.'},
{t:'eqbox', cap:'Hilbert transform in time', tex:'\\begin{aligned}\\hat{x}(t)&=\\frac{1}{\\pi t}*x(t)\\\\&=\\frac1\\pi\\,\\mathrm{p.v.}\\!\\int_{-\\infty}^{\\infty}\\frac{x(\\tau)}{t-\\tau}\\,\\mathrm{d}\\tau\\end{aligned}',
 after:'The integral is a <b>principal value</b> (p.v.). Cut out a gap of half-width $\\epsilon$ around $\\tau=t$, then let $\\epsilon\\to0$.'},
{t:'box', kind:'def', hd:'Same domain', html:'Unlike the Fourier transform, $\\hat{x}(t)$ is another signal of $t$. It is $x(t)$ passed through a filter with $H(f)=-j\\operatorname{sgn}(f)$. So $A\\cos(2\\pi f_0t+\\theta)$ becomes $A\\sin(2\\pi f_0t+\\theta)$.'},
{t:'p', text:'The impulse response comes from the sign-function pair of Example 2.5, read backwards by duality.'},
{t:'eqbox', cap:'Step 1 · The impulse response', tex:'\\begin{aligned}\\operatorname{sgn}(t)&\\leftrightarrow\\frac{1}{j\\pi f}\\\\\\frac{1}{j\\pi t}&\\leftrightarrow\\operatorname{sgn}(-f)=-\\operatorname{sgn}(f)\\\\\\frac{1}{\\pi t}&\\leftrightarrow-j\\operatorname{sgn}(f)\\end{aligned}',
 after:'Duality gives the second line, and $\\operatorname{sgn}$ is odd. Multiply both sides by $j$ for the third, since $j\\cdot(-\\operatorname{sgn}f)=-j\\operatorname{sgn}f$.'},
{t:'p', text:'Now apply the filter to a cosine. Its transform is two impulses of weight $\\tfrac12$.'},
{t:'eqbox', cap:'Step 2 · A cosine', tex:'\\begin{aligned}\\mathcal{F}[\\hat{x}]&=-j\\operatorname{sgn}(f)\\big[\\tfrac12\\delta(f-f_0)+\\tfrac12\\delta(f+f_0)\\big]\\\\&=-\\tfrac{j}{2}\\delta(f-f_0)+\\tfrac{j}{2}\\delta(f+f_0)\\\\&=\\mathcal{F}[\\sin(2\\pi f_0t)]\\end{aligned}',
 after:'$\\operatorname{sgn}$ is $+1$ at $f_0$ and $-1$ at $-f_0$. The sine has $\\tfrac{1}{2j}=-\\tfrac{j}{2}$ at $f_0$ and $+\\tfrac{j}{2}$ at $-f_0$.'},
{t:'figrow', n:3, items:[
 {svg:()=>figHilbert(0), cap:'$x(t)=\\cos(2\\pi t)$ and its Hilbert transform $\\sin(2\\pi t)$ (dashed), $t$ in ms.'},
 {svg:()=>figHilbert(1), cap:'The transfer function $-j\\operatorname{sgn}(f)$, drawn as its imaginary part.'},
 {svg:()=>figHilbert(2), cap:'The impulse response $h(t)=1/(\\pi t)$.'}
]},
{t:'p', text:'For example, $x(t)=\\sin(2\\pi f_0t)$ is delayed by $90^\\circ$. Since $\\sin(\\phi-90^\\circ)=-\\cos\\phi$, $\\hat{x}(t)=-\\cos(2\\pi f_0t)$.'},
{t:'p', text:'For $x(t)=\\cos(2\\pi f_0t)$, the impulse of $\\mathcal{F}[\\hat{x}]$ at $f=-f_0$ has weight $\\tfrac{j}{2}$. The factor $-j\\operatorname{sgn}(-f_0)=+j$ multiplies the weight $\\tfrac12$.'},

{t:'h3', text:'Properties of the Hilbert transform'},
{t:'p', text:'Four properties hold for a real $x(t)$ with no impulse at $f=0$.'},
{t:'ol', items:[
 '<b>Even and odd.</b> $\\hat{x}$ of an even $x$ is odd, and $\\hat{x}$ of an odd $x$ is even.',
 '<b>Sign reversal.</b> $\\hat{\\hat{x}}(t)=-x(t)$, since $(-j\\operatorname{sgn}f)^2=-1$.',
 '<b>Energy.</b> $\\mathcal{E}_{\\hat{x}}=\\mathcal{E}_x$, since $|-j\\operatorname{sgn}f|=1$.',
 '<b>Orthogonality.</b> $\\int_{-\\infty}^{\\infty}x(t)\\,\\hat{x}(t)\\,\\mathrm{d}t=0$ for a finite-energy $x$. For a periodic $x$, the average over a period is zero.'
]},
{t:'p', text:'The second and third properties come from the transfer function. Twice through the filter multiplies by $(-j)^2=-1$ at every $f\\neq0$. Rayleigh\'s theorem gives the energy. All integrals run over all $t$ or all $f$.'},
{t:'eqbox', cap:'Step 1 · Sign reversal and energy', tex:'\\begin{aligned}\\mathcal{F}[\\hat{\\hat{x}}]&=\\big(-j\\operatorname{sgn}f\\big)^2X(f)=-X(f)\\\\\\mathcal{E}_{\\hat{x}}&=\\int\\big|-j\\operatorname{sgn}f\\big|^2|X(f)|^2\\,\\mathrm{d}f\\\\&=\\int|X(f)|^2\\,\\mathrm{d}f=\\mathcal{E}_x\\end{aligned}'},
{t:'p', text:'For orthogonality, apply Parseval\'s relation $\\int x\\,y^*\\,\\mathrm{d}t=\\int X\\,Y^*\\,\\mathrm{d}f$ with $y=\\hat{x}$. Since $\\hat{x}$ is real, $\\hat{x}^*=\\hat{x}$.'},
{t:'eqbox', cap:'Step 2 · Orthogonality', tex:'\\begin{aligned}\\int x(t)\\,\\hat{x}(t)\\,\\mathrm{d}t&=\\int X(f)\\,\\big[-j\\operatorname{sgn}(f)X(f)\\big]^*\\,\\mathrm{d}f\\\\&=j\\int\\operatorname{sgn}(f)\\,|X(f)|^2\\,\\mathrm{d}f\\\\&=0\\end{aligned}',
 after:'$|X(f)|^2$ is even for a real $x$, and $\\operatorname{sgn}(f)$ is odd. Odd times even has zero area.'},
{t:'figrow', n:2, items:[
 {svg:()=>figHilProps(0), cap:'A cosine $x$, its transform $\\hat{x}$ (dashed), and the transform applied twice, $\\hat{\\hat{x}}=-x$.'},
 {svg:()=>figHilProps(1), cap:'The product $x(t)\\,\\hat{x}(t)=\\tfrac12\\sin(4\\pi t)$. Its positive and negative areas cancel over each period.'}
]},
{t:'p', text:'For example, if $x(t)$ has energy $3$, then $\\hat{x}(t)$ has energy $3$ too. The filter has $|H(f)|=1$, so $|X(f)|^2$ does not change.'},
{t:'p', text:'For $x(t)=\\cos(2\\pi t)$, $\\hat{x}(t)=\\sin(2\\pi t)$. Then $\\int_0^1x(t)\\,\\hat{x}(t)\\,\\mathrm{d}t=\\int_0^1\\tfrac12\\sin(4\\pi t)\\,\\mathrm{d}t=0$, because $\\cos\\theta\\sin\\theta=\\tfrac12\\sin2\\theta$.'},

{t:'ex', hd:'Example 2.12 — the Hilbert transform of a sinc', rows:[
 ['Given','$x(t)=3\\operatorname{sinc}(4t)$, with $t$ in s and $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'],
 ['Find','$\\hat{x}(t)$, and its value $\\hat{x}(0)$.'],
 ['Method','Work in frequency. Transform the sinc to a rectangle, multiply by $-j\\operatorname{sgn}(f)$, and invert the two halves that result.'],
 ['Step 1 · Transform the sinc','Start from $\\operatorname{sinc}(t)\\leftrightarrow\\Pi(f)$. Time scaling with $a=4$ gives $x(at)\\leftrightarrow\\tfrac1aX(f/a)$. $$\\begin{aligned}3\\operatorname{sinc}(4t)&\\leftrightarrow\\tfrac34\\,\\Pi\\big(\\tfrac f4\\big)\\\\X(f)&=0.75\\,\\Pi(f/4)\\end{aligned}$$'],
 ['Step 2 · Multiply by $-j\\operatorname{sgn}(f)$','The band $|f|<2$ splits into $0<f<2$ and $-2<f<0$. Each half has width $2$ and is centred at $\\pm1$ Hz. $$\\begin{aligned}\\mathcal{F}[\\hat{x}]&=-j\\operatorname{sgn}(f)\\cdot0.75\\,\\Pi(f/4)\\\\&=-0.75j\\,\\Pi\\!\\left(\\tfrac{f-1}{2}\\right)+0.75j\\,\\Pi\\!\\left(\\tfrac{f+1}{2}\\right)\\end{aligned}$$'],
 ['Step 3 · Invert each half','$\\Pi(f/2)\\leftrightarrow2\\operatorname{sinc}(2t)$. A shift by $\\pm1$ Hz multiplies it by $e^{\\pm j2\\pi t}$. $$\\begin{aligned}\\hat{x}(t)&=2\\operatorname{sinc}(2t)\\big[-0.75j\\,e^{j2\\pi t}+0.75j\\,e^{-j2\\pi t}\\big]\\\\&=-1.5j\\operatorname{sinc}(2t)\\big(e^{j2\\pi t}-e^{-j2\\pi t}\\big)\\end{aligned}$$'],
 ['Step 4 · Simplify','Use $e^{j\\theta}-e^{-j\\theta}=2j\\sin\\theta$ and $j\\cdot j=-1$. $$\\begin{aligned}\\hat{x}(t)&=-1.5j\\cdot2j\\sin(2\\pi t)\\operatorname{sinc}(2t)\\\\&=3\\sin(2\\pi t)\\operatorname{sinc}(2t)\\end{aligned}$$'],
 ['Solution','$\\hat{x}(t)=3\\sin(2\\pi t)\\operatorname{sinc}(2t)$. At $t=0$, $\\sin0=0$, so $\\hat{x}(0)=0$.'],
 ['Check','$x$ is even, so $\\hat{x}$ must be odd, and it is. Also $x+j\\hat{x}$ has the spectrum $1.5$ on $0<f<2$. Its imaginary part is $\\int_0^2 1.5\\sin(2\\pi ft)\\,\\mathrm{d}f=1.5\\,\\frac{1-\\cos(4\\pi t)}{2\\pi t}=3\\sin^2(2\\pi t)/(2\\pi t)$, the same.']
]},
{t:'fig', svg:()=>narrow(figExHil(),60), cap:'Example 2.12: $\\operatorname{Im}\\mathcal{F}[\\hat{x}]$ is $-0.75$ on $0<f<2$ and $+0.75$ on $-2<f<0$. The dashed guide is $X(f)=0.75\\,\\Pi(f/4)$.', short:'Example 2.12: the Hilbert transform of a sinc.'},
{t:'box', kind:'err', hd:'Common error', html:'Multiply by $-j\\operatorname{sgn}(f)$, not by $+j\\operatorname{sgn}(f)$. The wrong sign gives $-3\\sin(2\\pi t)\\operatorname{sinc}(2t)$.'},

{t:'h3', text:'The Hilbert transform around us'},
{t:'box', kind:'def', hd:'A quadrature partner', html:'$\\hat{x}(t)$ is the signal $90^\\circ$ behind $x(t)$ at every frequency. Radios use the pair $x$, $\\hat{x}$ to cancel a sideband.'},
{t:'box', kind:'def', hd:'The analytic signal', html:'$x(t)+j\\hat{x}(t)$ has no negative frequencies. Its magnitude is the envelope, and its phase gives the frequency.'},
...gallery(GAL_HIL),
{t:'box', kind:'warn', hd:'Not a delay', html:'A delay shifts the phase in proportion to $f$. The Hilbert transform shifts every frequency by the same $90^\\circ$.'},

/* ---------------------------------------------------------------- 2.7 */
{t:'h2', num:'2.7', text:'Lowpass and bandpass signals'},

{t:'h3', text:'Lowpass and bandpass signals'},
{t:'box', kind:'def', hd:'Lowpass and bandpass', html:'A <b>lowpass</b> signal has its spectrum around $f=0$. A <b>bandpass</b> signal has it in a band $2W$ around $\\pm f_c$, with $W\\ll f_c$.'},
{t:'p', text:'A bandpass signal is a carrier at $f_c$ whose <b>envelope</b> $V(t)$ and <b>phase</b> $\\theta(t)$ change slowly. Expand the cosine of the sum with $\\cos(a+b)=\\cos a\\cos b-\\sin a\\sin b$.'},
{t:'eqbox', cap:'Envelope and phase, in-phase and quadrature', tex:'\\begin{aligned}x(t)&=V(t)\\cos\\big(2\\pi f_ct+\\theta(t)\\big)\\\\&=V\\cos\\theta\\cos(2\\pi f_ct)-V\\sin\\theta\\sin(2\\pi f_ct)\\\\&=x_I(t)\\cos(2\\pi f_ct)-x_Q(t)\\sin(2\\pi f_ct)\\\\x_I^2+x_Q^2&=V^2(\\cos^2\\theta+\\sin^2\\theta)\\\\&=V^2\\end{aligned}',
 after:'The <b>in-phase component</b> is $x_I=V\\cos\\theta$ and the <b>quadrature component</b> is $x_Q=V\\sin\\theta$. Both are lowpass. $\\theta$ is the angle of the point $(x_I,x_Q)$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figBandpass(0), cap:'A bandpass spectrum: two blocks of width $2W$ at $\\pm f_c$.'},
 {svg:()=>figBandpass(1), cap:'A bandpass waveform, $t$ in ms, inside its envelope $\\pm V(t)$ (dashed).'}
]},
{t:'p', text:'For example, $x(t)=3\\cos(2\\pi f_ct+\\pi/2)$ has $V=3$ and $\\theta=\\pi/2$. So $x_I=3\\cos(\\pi/2)=0$ and $x_Q=3\\sin(\\pi/2)=3$.'},

{t:'h3', text:'The complex envelope'},
{t:'p', text:'The two lowpass components can be joined into one complex signal, the <b>complex envelope</b> $\\tilde{x}(t)$. It holds the whole bandpass signal.'},
{t:'eqbox', cap:'Complex envelope', tex:'\\begin{aligned}\\tilde{x}(t)&=x_I(t)+jx_Q(t)=V(t)\\,e^{j\\theta(t)}\\\\x(t)&=\\operatorname{Re}\\big[\\tilde{x}(t)\\,e^{j2\\pi f_ct}\\big]\\end{aligned}',
 after:'$V=|\\tilde{x}|$ and $\\theta=\\angle\\tilde{x}$.'},
{t:'p', text:'The second line can be checked by multiplying out. Write $\\phi=2\\pi f_ct$ and use $j^2=-1$.'},
{t:'eqbox', cap:'Step 1 · The real part on the carrier', tex:'\\begin{aligned}\\tilde{x}\\,e^{j\\phi}&=(x_I+jx_Q)(\\cos\\phi+j\\sin\\phi)\\\\&=x_I\\cos\\phi-x_Q\\sin\\phi+j(x_I\\sin\\phi+x_Q\\cos\\phi)\\\\\\operatorname{Re}\\big[\\tilde{x}\\,e^{j\\phi}\\big]&=x_I\\cos\\phi-x_Q\\sin\\phi\\end{aligned}',
 after:'The real part is the in-phase and quadrature form of $x(t)$.'},
{t:'p', text:'Use $\\operatorname{Re}[w]=\\tfrac12(w+w^*)$ to split $x(t)$ into two exponentials.'},
{t:'eqbox', cap:'Step 2 · Split into two exponentials', tex:'x(t)=\\tfrac12\\tilde{x}(t)\\,e^{j2\\pi f_ct}+\\tfrac12\\tilde{x}^*(t)\\,e^{-j2\\pi f_ct}',
 after:'$\\tilde{x}$ is lowpass with band $|f|<W$. So the first term lies near $+f_c$ and the second near $-f_c$.'},
{t:'p', text:'Transform Step 2 with the frequency shift and $\\tilde{x}^*(t)\\leftrightarrow\\tilde{X}^*(-f)$. Since $f_c>W$, only the first term is nonzero for $f>0$.'},
{t:'eqbox', cap:'Step 3 · Keep the positive frequencies', tex:'\\begin{aligned}X(f)&=\\tfrac12\\tilde{X}(f-f_c)+\\tfrac12\\tilde{X}^*(-f-f_c)\\\\X(f)&=\\tfrac12\\tilde{X}(f-f_c),\\quad f>0\\\\\\tilde{X}(f)&=2X(f+f_c)\\,u_{-1}(f+f_c)\\end{aligned}',
 after:'The last line replaces $f$ by $f+f_c$ and keeps only $f+f_c>0$.'},
{t:'p', text:'The same spectrum comes from the Hilbert transform. The <b>analytic signal</b> $z(t)=x(t)+j\\hat{x}(t)$ keeps the positive frequencies of $x$ and doubles them.'},
{t:'eqbox', cap:'Step 4 · The analytic signal', tex:'\\begin{aligned}Z(f)&=X(f)+j\\big[-j\\operatorname{sgn}(f)\\big]X(f)\\\\&=\\big[1+\\operatorname{sgn}(f)\\big]X(f)\\\\&=2X(f)\\,u_{-1}(f)=\\tilde{X}(f-f_c)\\end{aligned}',
 after:'The bracket is $2$ for $f>0$ and $0$ for $f<0$. So $z(t)=\\tilde{x}(t)\\,e^{j2\\pi f_ct}$.'},
{t:'eqbox', cap:'From the Hilbert transform', tex:'\\begin{aligned}\\tilde{x}(t)&=\\big[x(t)+j\\hat{x}(t)\\big]\\,e^{-j2\\pi f_ct}\\\\\\tilde{X}(f)&=2X(f+f_c)\\,u_{-1}(f+f_c)\\end{aligned}',
 after:'$x+j\\hat{x}$ removes the negative frequencies and doubles the rest. The factor $e^{-j2\\pi f_ct}$ moves the band from $f_c$ to $0$.'},
{t:'figrow', n:3, items:[
 {svg:()=>figCenv(0), cap:'$|X(f)|$: the band at $\\pm f_c$.'},
 {svg:()=>figCenv(1), cap:'$|Z(f)|$: twice the positive half, the analytic signal.'},
 {svg:()=>figCenv(2), cap:'$|\\tilde{X}(f)|$: that half moved down by $f_c$, of width $2W$.'}
]},
{t:'p', text:'For example, if $x(t)$ fills a band $2W$ around $\\pm f_c$, then $\\tilde{X}(f)$ is the band moved down by $f_c$. It fills $|f|<W$, so the highest frequency in $\\tilde{x}(t)$ is $W$.'},
{t:'p', text:'A constant complex envelope $\\tilde{x}=3e^{j\\pi/2}=3j$ has $x_I=0$ and $x_Q=3$. So $x(t)=x_I\\cos\\phi-x_Q\\sin\\phi=-3\\sin(2\\pi f_ct)$.'},
{t:'p', text:'If $X(f)$ fills $95<|f|<105$ kHz and $f_c=100$ kHz, then $\\tilde{X}(f)=2X(f+f_c)$ keeps the band at $+f_c$. Moved down by $100$ kHz, it fills $|f|<5$ kHz.'},

{t:'ex', hd:'Example 2.13 — in-phase, quadrature and envelope', rows:[
 ['Given','$s(t)=2\\cos(4\\pi t)\\cos(100\\pi t+\\pi/3)$, with $t$ in s.'],
 ['Find','$s_I(t)$, $s_Q(t)$, the envelope $V(t)$ and $|S(f)|$.'],
 ['Method','Expand the carrier with the cosine of a sum and match the in-phase and quadrature form, with $f_c=50$ Hz. The envelope is the magnitude of the two components. The spectrum follows from a product-to-sum identity.'],
 ['Step 1 · Expand the carrier','Use $\\cos(a+b)=\\cos a\\cos b-\\sin a\\sin b$, with $\\cos\\tfrac\\pi3=\\tfrac12$ and $\\sin\\tfrac\\pi3=\\tfrac{\\sqrt3}{2}$. $$\\begin{aligned}\\cos(100\\pi t+\\tfrac\\pi3)&=\\cos\\tfrac\\pi3\\cos(100\\pi t)-\\sin\\tfrac\\pi3\\sin(100\\pi t)\\\\&=\\tfrac12\\cos(100\\pi t)-\\tfrac{\\sqrt3}{2}\\sin(100\\pi t)\\end{aligned}$$'],
 ['Step 2 · Match the in-phase and quadrature form','Multiply Step 1 by $2\\cos(4\\pi t)$. Then compare with $s_I\\cos(2\\pi f_ct)-s_Q\\sin(2\\pi f_ct)$, with $f_c=50$ Hz. $$\\begin{aligned}s(t)&=\\cos(4\\pi t)\\cos(100\\pi t)-\\sqrt3\\cos(4\\pi t)\\sin(100\\pi t)\\\\s_I(t)&=\\cos(4\\pi t)\\\\s_Q(t)&=\\sqrt3\\cos(4\\pi t)\\end{aligned}$$'],
 ['Step 3 · The envelope','The root of a square is a magnitude, so the envelope is never negative. $$\\begin{aligned}V(t)&=\\sqrt{s_I^2+s_Q^2}\\\\&=\\sqrt{\\cos^2(4\\pi t)+3\\cos^2(4\\pi t)}\\\\&=2|\\cos(4\\pi t)|\\end{aligned}$$'],
 ['Step 4 · The spectrum','Use $2\\cos a\\cos b=\\cos(a+b)+\\cos(a-b)$ on the given $s(t)$, with $104\\pi=2\\pi\\,52$ and $96\\pi=2\\pi\\,48$. Each cosine of amplitude $1$ gives two lines of height $\\tfrac12$. $$\\begin{aligned}s(t)&=\\cos\\big(2\\pi\\,52\\,t+\\tfrac\\pi3\\big)+\\cos\\big(2\\pi\\,48\\,t+\\tfrac\\pi3\\big)\\\\|S(f)|&=0.5\\ \\text{at}\\ \\pm48\\ \\text{and}\\ \\pm52\\ \\text{Hz}\\end{aligned}$$'],
 ['Solution','$s_I(t)=\\cos(4\\pi t)$, $s_Q(t)=\\sqrt3\\cos(4\\pi t)$ and $V(t)=2|\\cos(4\\pi t)|$. $|S(f)|$ has four lines of height $0.5$, at $\\pm48$ and $\\pm52$ Hz.'],
 ['Check','The message $2\\cos(4\\pi t)$ has lines of height $1$ at $\\pm2$ Hz. Each moves to $\\pm f_c$ at half height. That gives $0.5$ at $50\\pm2$ Hz, as in Step 4.']
]},
{t:'fig', svg:()=>narrow(figExCenv(),60), cap:'Example 2.13: $|S(f)|$ has lines of height $0.5$ at $\\pm48$ and $\\pm52$ Hz. The dotted lines mark $\\pm f_c=\\pm50$ Hz.', short:'Example 2.13: the spectrum of a bandpass signal.'},
{t:'box', kind:'err', hd:'Common error', html:'Keep the phase $\\pi/3$, and do not write $s_Q=0$. The phase splits $s(t)$ between both components.'},

{t:'h3', text:'Bandpass signals around us'},
{t:'box', kind:'def', hd:'Narrow around a carrier', html:'A bandpass signal sits in a band $2W$ around $\\pm f_c$, with $W\\ll f_c$. All its information is in two slow signals.'},
{t:'box', kind:'def', hd:'Two slow signals', html:'$x_I(t)$ and $x_Q(t)$, or the envelope $V(t)$ and the phase $\\theta(t)$, carry the message. Receivers recover them by mixing and filtering.'},
...gallery(GAL_BP),
{t:'box', kind:'warn', hd:'Envelope or phase', html:'AM puts the message in $V(t)$. FM and PM put it in $\\theta(t)$ and keep $V(t)$ constant.'},

/* ---------------------------------------------------------------- 2.8 */
{t:'h2', num:'2.8', text:'Summary'},

{t:'h3', text:'From signal to spectrum'},
{t:'p', text:'One $1$ ms pulse can be followed through all the tools of the chapter.'},
{t:'ol', items:[
 'Convolution gives the output of an LTI system: $y=x*h$.',
 'The Fourier transform turns it into a product: $Y=XH$.',
 'Bandwidth, energy and power are read off the spectrum.',
 'A bandpass signal is carried by its complex envelope $\\tilde{x}(t)$.'
]},
{t:'figrow', n:2, items:[
 {svg:()=>figChain(2), cap:'The spectrum $|\\operatorname{sinc}(f)|$ of the pulse (dashed) through an ideal lowpass filter of $1$ kHz, which keeps the main lobe.'},
 {svg:()=>figChain(3), cap:'The filtered pulse on a carrier at $5$ kHz: two copies of half height at $\\pm5$ kHz.'}
]},
{t:'box', kind:'ok', hd:'The thread', html:'Every later chapter sends a lowpass message on a carrier. Its bandwidth, its power and the filters it meets are all found with these tools.'},
{t:'p', text:'For example, a $2$ ms pulse has the spectrum $T\\operatorname{sinc}(fT)$, whose first zero is at $1/T=500$ Hz. A lowpass filter that keeps exactly its main lobe has a cutoff of $500$ Hz.'},

{t:'h3', text:'Quick check'},
{t:'p', text:'Each question needs no calculation on paper. The answer and its reason follow the question.'},
{t:'q', n:'1', text:'Convolution. What is the peak of $\\Pi(t)*\\Pi(t)$?', ans:'$1$. The result is $\\Lambda(t)$. At $t=0$ the two pulses overlap fully, over a length of $1$.'},
{t:'q', n:'2', text:'Fourier series. A train of pulses of height $2$ and duty cycle $25\\%$ has what $x_0$?', ans:'$0.5$. $x_0$ is the average: $2\\times0.25=0.5$.'},
{t:'q', n:'3', text:'3 dB bandwidth. What is the $3$ dB bandwidth of $H(f)=1/(1+jf/2000)$?', ans:'$2$ kHz. $|H(2000)|^2=1/2$, so half power falls at $2$ kHz.'},
{t:'q', n:'4', text:'Power. What is the power of $3\\cos(2\\pi\\,100t)+4\\sin(2\\pi\\,300t)$?', ans:'$12.5$. Tones at different frequencies add their powers: $9/2+16/2=12.5$.'},
{t:'q', n:'5', text:'Hilbert transform. What is the Hilbert transform of $\\cos(2\\pi f_0t+\\pi/6)$?', ans:'$\\sin(2\\pi f_0t+\\pi/6)$. The phase falls by $90^\\circ$, and $\\cos(\\phi-90^\\circ)=\\sin\\phi$.'},
{t:'q', n:'6', text:'In-phase component. For $x(t)=4\\cos(2\\pi f_ct+\\pi)$, what is $x_I(t)$?', ans:'$-4$. $x_I=V\\cos\\theta=4\\cos\\pi=-4$.'},

{t:'h3', text:'Summary of results'},
{t:'table', cap:'Summary of Chapter 2: signals and linear systems.', head:['Question','Result','Anchor'], rows:[
 ['How is the output of an LTI system found in time?','$y(t)=x(t)*h(t)=\\int x(\\tau)h(t-\\tau)\\,\\mathrm{d}\\tau$, with $h(t)$ the response to $\\delta(t)$.','PS CH2.1.5'],
 ['What does an impulse do inside an integral?','It sifts: $\\int x(t)\\delta(t-t_0)\\,\\mathrm{d}t=x(t_0)$.','PS CH2.1.3'],
 ['How are the Fourier-series coefficients found?','$x_n=\\tfrac{1}{T_0}\\int_{T_0}x(t)e^{-j2\\pi nt/T_0}\\,\\mathrm{d}t$. Through an LTI system each line is scaled by $H(n/T_0)$.','PS CH2.2.1&ndash;2.2.2'],
 ['What is the transform of a pulse?','$\\Pi(t/T)\\leftrightarrow T\\operatorname{sinc}(fT)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$ and the first zero at $1/T$.','PS CH2.3.1'],
 ['What do a delay and duality do to a transform?','$x(t-t_0)\\leftrightarrow e^{-j2\\pi ft_0}X(f)$, and $X(t)\\leftrightarrow x(-f)$.','PS CH2.3.2'],
 ['What does a carrier do to a spectrum?','$x(t)\\cos(2\\pi f_ct)\\leftrightarrow\\tfrac12X(f-f_c)+\\tfrac12X(f+f_c)$.','PS CH2.3.2'],
 ['What does a filter do in frequency?','It multiplies: $Y(f)=X(f)H(f)$. An ideal filter keeps its band and removes the rest.','PS CH2.3.4'],
 ['Which bandwidth measures were used?','Absolute, null-to-null or main lobe, $3$ dB, and RMS: $W_{\\text{rms}}^2=\\int f^2|G|^2\\,\\mathrm{d}f/\\int|G|^2\\,\\mathrm{d}f$.','PS CH2.3.1, 2.3.4'],
 ['How is energy read from the spectrum?','Rayleigh: $\\mathcal{E}_x=\\int|X(f)|^2\\,\\mathrm{d}f$. $\\mathcal{G}_x(f)=|X(f)|^2$ is the transform of $R_x(\\tau)$.','PS CH2.5.1'],
 ['How does power pass a filter?','$S_y(f)=|H(f)|^2S_x(f)$ and $P=\\int S(f)\\,\\mathrm{d}f$. A periodic signal has $P_x=\\sum|x_n|^2$.','PS CH2.2.3, 2.5.2'],
 ['What is the Hilbert transform?','$\\mathcal{F}[\\hat{x}]=-j\\operatorname{sgn}(f)X(f)$: every positive frequency $90^\\circ$ late, so $\\cos\\to\\sin$ and $\\hat{\\hat{x}}=-x$.','PS CH2.6'],
 ['How is a bandpass signal written by lowpass signals?','$x=x_I\\cos(2\\pi f_ct)-x_Q\\sin(2\\pi f_ct)=\\operatorname{Re}[\\tilde{x}e^{j2\\pi f_ct}]$, with $\\tilde{x}=x_I+jx_Q=Ve^{j\\theta}$.','PS CH2.7']
]},
{t:'box', kind:'ok', hd:'Method', html:'Move to the frequency domain whenever a system or a carrier is involved. Read the bandwidth, the energy or the power from the spectrum. Write a bandpass signal by its complex envelope. Chapter 3 uses these steps for amplitude modulation.'},

{t:'h3', text:'Projects to try'},
{t:'p', text:'Four optional projects use the chapter on real and computed signals. Each gives an aim, what it practises, a few steps and what to look for.'},
{t:'box', kind:'def', hd:'Hear a Fourier series', html:'Build a square wave from its harmonics, one at a time, and listen as it sharpens.<br><b>Practises:</b> The coefficients $x_n$ of a square wave. How the partial sum approaches the wave. The overshoot at each jump that does not go away.<ol><li>Write the coefficients of a $\\pm1$ square wave at $220$ Hz.</li><li>Play the partial sums with $1$, $3$, $5$ and $15$ harmonics, each for a second.</li><li>Plot one period of each sum beside the square wave.</li><li>Measure the peak of each sum near a jump.</li></ol><b>Look for:</b> The tone turns from a flute to a buzz. The overshoot near each jump does not shrink as harmonics are added. It only moves closer to the jump.'},
{t:'box', kind:'def', hd:'The echo of a room', html:'Record a clap in a room and use it as the impulse response of the room.<br><b>Practises:</b> An impulse response measured from a short sound. Convolution as the output of an LTI system. The same output by multiplying spectra.<ol><li>Record a sharp clap in a large room and in a small one.</li><li>Record a few seconds of dry speech close to the microphone.</li><li>Convolve the speech with each clap and listen.</li><li>Repeat with the FFT, multiplying the spectra, and compare the two outputs.</li></ol><b>Look for:</b> The speech takes on the sound of each room. The two methods give the same output up to rounding, and the FFT is much faster for long recordings.'},
{t:'box', kind:'def', hd:'The bandwidth of a voice', html:'Measure the bandwidth of speech and of music by more than one definition.<br><b>Practises:</b> The energy spectral density of a recording. Bandwidth that holds a set share of the energy. Why different definitions give different numbers.<ol><li>Record speech and a piece of music, each about ten seconds long.</li><li>Compute $|X(f)|^2$ with the FFT and plot it in decibels.</li><li>Find the band that holds $90\\%$ and $99\\%$ of the energy, and the RMS bandwidth.</li><li>Lowpass filter each recording at those bands and listen.</li></ol><b>Look for:</b> Speech holds most of its energy below a few kilohertz, so a telephone band keeps it clear. Music loses its brightness at the same cutoff. The RMS figure sits well inside the $99\\%$ band.'},
{t:'box', kind:'def', hd:'An envelope from a recording', html:'Find the envelope of a plucked string with the analytic signal.<br><b>Practises:</b> The Hilbert transform computed with the FFT. The analytic signal $x+j\\hat{x}$ and its magnitude. The complex envelope and its slowly changing phase.<ol><li>Record one note of a guitar or a piano.</li><li>Form $\\hat{x}$ with the FFT and the magnitude $|x+j\\hat{x}|$.</li><li>Plot the note with its envelope on the same axes.</li><li>Multiply by $e^{-j2\\pi f_ct}$ at the pitch of the note and plot the phase.</li></ol><b>Look for:</b> The envelope rises fast and decays slowly, as the ear hears it. The phase drifts a little, because the string is not exactly at the pitch you chose.'}

/* ---- END OF CHAPTER ---- */
];
})();
