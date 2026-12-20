/* Course notes — Chapter 3, amplitude modulation.

   Chapter 3 carries the teaching slides of Module 3 in their order, one h3 to
   a slide, with the step each slide leaves out written back in. A slide split
   into parts is one h3 here, and a split worked example is one example. Every
   figure below is drawn from the same data as the slide figure it stands for;
   a figure played in frames is shown at the frame its caption names, and a
   figure with a slider is shown at the value its caption names. */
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
/* draw() inside a group at opacity op */
const fade = (a, op, draw) => { a.raw(`<g opacity="${op.toFixed(3)}">`); draw(); a.raw('</g>'); };
const TAU = 2*Math.PI;
/* a gallery's four figures as two rows of two, each with its caption */
const gallery = figs => [0,2].map(i=>({t:'figrow', n:2, items:figs.slice(i,i+2).map(([svg,cap])=>({svg, cap}))}));

/* The illustration message, time in ms: two tones below 1.5 kHz, so that it
   changes sign several times in the window. Its normalised form m_n(t) has a
   peak magnitude of 1 on [0, 4] ms. */
const msg = t => 0.62*Math.sin(TAU*0.5*t) + 0.32*Math.sin(TAU*1.3*t + 0.8);
const MSG_PEAK = (() => { let p = 0; for(let i=0;i<=8000;i++) p = Math.max(p, Math.abs(msg(4*i/8000))); return p; })();
const msgN = t => msg(t)/MSG_PEAK;
/* a lowpass message spectrum of bandwidth W, falling to a step at |f| = W */
const Mshape = (f, W) => Math.abs(f) < W ? 1 - 0.5*Math.abs(f)/W : 0;

/* ---- the chapter opening: one AM wave and what a detector returns ------- */
function figOpenAm(){
  const a = P.Axes(EXO({xr:[0,4],yr:[-2,2],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)',xstep:1,ystep:1}));
  a.curve(t=>1+0.85*msg(t), {color:C.mid, width:1.4, dash:'5 4', n:600});
  a.curve(t=>-(1+0.85*msg(t)), {color:C.mid, width:1.4, dash:'5 4', n:600});
  a.curve(t=>(1+0.85*msg(t))*Math.cos(TAU*8*t), {color:C.in, width:1.5, n:2400});
  return a.svg();
}
function figOpenRx(){
  const a = P.Axes(EXO({xr:[0,4],yr:[-1,2],xlabel:'t\\;(\\text{ms})',ylabel:'m(t),\\;y(t)',xstep:1,ystep:1}));
  a.curve(msg, {color:C.in, width:1.5, dash:'6 4', n:800});
  a.curve(t=>1+0.85*msg(t), {color:C.out, width:2.4, n:800});
  return a.svg();
}

/* ---- 2.1 introduction to modulation ------------------------------------- */
/* the carrier (f = 0), its amplitude following the message (1), its frequency
   following the message (2) */
function figCarrier(f){
  const fc = 4;
  const a = P.Axes(SZ({xr:[0,4],yr:[-1.9,1.9],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{amplitude}',xstep:1,ytarget:4}));
  const N = 4000, ph = new Float64Array(N+1);
  for(let i=1;i<=N;i++){ const t = 4*(i-0.5)/N; ph[i] = ph[i-1] + TAU*(fc + 1.6*msg(t))*4/N; }
  const phase = t => { const u = Math.max(0, Math.min(N, t/4*N)), k = Math.min(N-1, Math.floor(u)); return ph[k] + (u-k)*(ph[k+1]-ph[k]); };
  if(f===0) a.curve(t=>Math.cos(TAU*fc*t), {color:C.mid, width:2, n:1600});
  if(f===1){
    a.curve(t=>1+0.7*msg(t), {color:C.in, width:1.5, dash:'6 4', n:600});
    a.curve(t=>(1+0.7*msg(t))*Math.cos(TAU*fc*t), {color:C.in, width:2, n:1600});
  }
  if(f===2) a.curve(t=>Math.cos(phase(t)), {color:C.in, width:2, n:2400});
  return a.svg();
}
/* the message spectrum (dashed) and its two half copies at -+f_c */
function figShift(){
  const W = 4, fc = 20;
  const a = P.Axes(SZ({xr:[-30,30],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xstep:10,ystep:0.5}));
  const M = x => Mshape(x, W), up = x => 0.5*M(x-fc), dn = x => 0.5*M(x+fc);
  a.curve(M, {color:C.in, width:1.4, dash:'5 4', n:1200});
  a.note(0, 1.1, '|M(f)|', {tex:true, anchor:'middle', color:C.in});
  a.area(up, fc-W, fc+W, {color:C.dec.in}); a.curve(up, {color:C.in, width:2.4, n:1600});
  a.note(fc, 0.62, '\\tfrac12|M(f-f_c)|', {tex:true, anchor:'middle', color:C.in});
  a.area(dn, -fc-W, -fc+W, {color:C.dec.in}); a.curve(dn, {color:C.in, width:2.4, n:1600});
  a.note(-fc, 0.62, '\\tfrac12|M(f+f_c)|', {tex:true, anchor:'middle', color:C.in});
  return a.svg();
}

/* ---- 2.2 DSB-SC ---------------------------------------------------------- */
const DSB_ZEROS = (() => { const z = []; let p = msg(0);
  for(let i=1;i<=4000;i++){ const t = 4*i/4000, q = msg(t); if(p*q < 0) z.push(t); p = q; } return z; })();
/* the message, the 8 kHz carrier and their product, stacked */
function figDsb(){
  const fc = 8;
  P.hOverride = null;
  const a = P.Axes({w:560,h:120,xr:[0,4],yr:[-1.2,1.2],xlabel:'',ylabel:'m(t)',pad:{l:58,r:26,t:30,b:16},xstep:1,ytarget:3});
  a.curve(msg, {color:C.in, width:2.2, n:800});
  const b = P.Axes({w:560,h:120,xr:[0,4],yr:[-1.2,1.2],xlabel:'',ylabel:'c(t)',pad:{l:58,r:26,t:30,b:16},xstep:1,ytarget:3});
  b.curve(t=>Math.cos(TAU*fc*t), {color:C.mid, width:1.6, n:1600});
  const c = P.Axes({w:560,h:170,xr:[0,4],yr:[-1.2,1.2],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)',pad:{l:58,r:26,t:30,b:44},xstep:1,ytarget:3});
  c.curve(msg, {color:C.in, width:1.3, dash:'6 4', n:800});
  c.curve(t=>-msg(t), {color:C.in, width:1.3, dash:'6 4', n:800});
  c.curve(t=>msg(t)*Math.cos(TAU*fc*t), {color:C.in, width:1.8, n:2400});
  DSB_ZEROS.forEach(t=>c.vline(t, {color:C.err, width:1.2, dash:'3 3'}));
  return stack(560, [[a.svg(),120],[b.svg(),120],[c.svg(),170]]);
}
/* the DSB-SC spectrum with its sidebands named and its bandwidth marked */
function figDsbSpec(){
  const W = 5, fc = 20;
  const a = P.Axes(SZ({xr:[-30,30],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xstep:10,ystep:0.5}));
  const M = x => Mshape(x, W), U = x => 0.5*M(x-fc) + 0.5*M(x+fc);
  a.area(x=>0.5*M(x-fc), fc-W, fc+W, {color:C.dec.in});
  a.area(x=>0.5*M(x+fc), -fc-W, -fc+W, {color:C.dec.in});
  a.curve(U, {color:C.in, width:2.4, n:2000});
  a.note(fc, 0.86, '\\tfrac{A_c}{2}|M(f-f_c)|', {tex:true, anchor:'middle', color:C.in});
  a.note(-fc, 0.86, '\\tfrac{A_c}{2}|M(f+f_c)|', {tex:true, anchor:'middle', color:C.in});
  a.vline(fc, {color:C.muted}); a.vline(-fc, {color:C.muted});
  a.note(fc+W/2, 0.6, '\\text{USB}', {tex:true, anchor:'middle', color:C.muted, fs:13});
  a.note(fc-W/2, 0.6, '\\text{LSB}', {tex:true, anchor:'middle', color:C.muted, fs:13});
  a.note(-fc-W/2, 0.6, '\\text{USB}', {tex:true, anchor:'middle', color:C.muted, fs:13});
  a.note(-fc+W/2, 0.6, '\\text{LSB}', {tex:true, anchor:'middle', color:C.muted, fs:13});
  a.span(fc-W, fc+W, 1.12, 'B_T=2W', {tex:true, color:C.h});
  return a.svg();
}
/* Example 3.1: the wave in time (f = 0) and its four impulses (f = 1) */
function figExDsb(f){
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
  [-11,9].forEach(x=>a.note(x-0.25, 2.62, '(2.5)', {tex:true, anchor:'end', color:C.in, fs:13}));
  [-9,11].forEach(x=>a.note(x+0.25, 2.62, '(2.5)', {tex:true, anchor:'start', color:C.in, fs:13}));
  a.vline(10, {color:C.muted}); a.vline(-10, {color:C.muted});
  a.note(10, 3.05, 'f_c', {tex:true, anchor:'middle', color:C.muted});
  a.note(-10, 3.05, '-f_c', {tex:true, anchor:'middle', color:C.muted});
  return a.svg();
}
/* the square of the wave of Example 3.1 and its time average, 25 W */
function figDsbPower(){
  const a = P.Axes(SZ({xr:[0,2],yr:[0,110],xlabel:'t\\;(\\text{ms})',ylabel:'u^2(t)\\;(\\text{V}^2)',xstep:0.5,ystep:25}));
  a.curve(t=>{ const u = 10*Math.cos(TAU*t)*Math.cos(TAU*10*t); return u*u; }, {color:C.in, width:1.6, n:3000});
  a.hline(25, {color:C.mid, width:2, dash:'7 5', opacity:1});
  return a.svg();
}
/* coherent demodulation with a phase error phi (degrees): the receiver above,
   the output (A_c/2) m(t) cos(phi) below */
function figDemod(deg){
  const phi = deg*Math.PI/180;
  P.hOverride = null;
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
/* a frequency error df (Hz): a 10 Hz tone under the slow factor cos(2 pi df t) */
function figSync(df){
  const a = P.Axes(SZ({xr:[0,1],yr:[-1.25,1.25],xlabel:'t\\;(\\text{s})',ylabel:'y(t)',xstep:0.25,ystep:0.5}));
  a.curve(t=>Math.cos(TAU*df*t), {color:C.err, width:1.4, dash:'6 4', n:600});
  a.curve(t=>-Math.cos(TAU*df*t), {color:C.err, width:1.4, dash:'6 4', n:600});
  a.curve(t=>Math.cos(TAU*10*t)*Math.cos(TAU*df*t), {color:C.out, width:2, n:1600});
  return a.svg();
}
const GAL_DSB = [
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
    a.area(D,23,53,{color:C.dec.in}); a.curve(D,{color:C.in,width:2,n:1200});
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
];

/* ---- 2.3 conventional AM ------------------------------------------------- */
/* the AM wave for an index a; where 1 + a m_n < 0 the true envelope is drawn red */
function figAm(a){
  const fc = 8;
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
/* an ideal envelope detector: |1 + a m_n| for a = 0.7 (f = 0) and a = 1.4 (1),
   and |m_n| for a DSB-SC wave (2), against the wanted signal (dashed) */
function figEnv(f){
  const a = [0.7, 1.4, 1][f];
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
/* the AM spectrum for A_c = 1, a = 0.6, f_c = 20 kHz, W = 5 kHz */
function figAmSpec(){
  const W = 5, fc = 20, a = 0.6;
  const ax = P.Axes(SZ({xr:[-30,30],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xstep:10,ystep:0.5}));
  const M = x => Mshape(x, W), U = x => 0.5*a*M(x-fc) + 0.5*a*M(x+fc);
  ax.area(x=>0.5*a*M(x-fc), fc-W, fc+W, {color:C.dec.in});
  ax.area(x=>0.5*a*M(x+fc), -fc-W, -fc+W, {color:C.dec.in});
  ax.curve(U, {color:C.in, width:2.2, n:2000});
  ax.impulse(fc, 0.5, {color:C.mid, label:false}); ax.impulse(-fc, 0.5, {color:C.mid, label:false});
  ax.note(fc+0.8, 0.58, '\\tfrac{A_c}{2}\\delta(f-f_c)', {tex:true, color:C.mid});
  ax.note(-fc+0.8, 0.58, '\\tfrac{A_c}{2}\\delta(f+f_c)', {tex:true, color:C.mid});
  ax.note(fc+W, 0.42, '\\tfrac{A_ca}{2}|M_n(f-f_c)|', {tex:true, anchor:'middle', color:C.in, fs:13});
  return ax.svg();
}
/* carrier and sideband power of one-tone AM, A_c = 1, against the index */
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
/* the sideband share against the index: one tone (solid), P_mn = 0.1 (dashed) */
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
/* a tone at a = 0.5 with the two extremes of its envelope */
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
/* Example 3.2: the lines of 3cos(19k) + 20cos(20k) + 3cos(21k) */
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
/* a diode and an RC load driven by an AM wave, time in ms */
const DIODE_RC = (() => { const dt = 0.0005, RC = 0.3, out = []; let v = 0;
  for(let t=0;t<=4;t+=dt){ const u = (1+0.5*Math.cos(TAU*0.5*t))*Math.cos(TAU*10*t);
    v = u > v ? u : v*Math.exp(-dt/RC); out.push([t, v]); }
  return out; })();
const GAL_AM = [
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
];

/* ---- 2.4 SSB ------------------------------------------------------------- */
/* the filter method: the DSB-SC spectrum under the filter (f = 1), the USB (2) */
function figSsb(f){
  const W = 5, fc = 20;
  const ax = P.Axes(SZ({xr:[-30,30],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xstep:10,ystep:0.5}));
  const M = x => Mshape(x, W), dsb = x => 0.5*M(x-fc) + 0.5*M(x+fc);
  const usb = x => (x>=fc ? 0.5*M(x-fc) : 0) + (x<=-fc ? 0.5*M(x+fc) : 0);
  if(f===1){
    ax.curve(dsb, {color:C.in, width:1.8, n:2000});
    ax.curve(x => (Math.abs(x) >= fc && Math.abs(x) <= fc+W+1) ? 1 : 0, {color:C.h, width:2.2, dash:'7 5', n:2400});
    ax.note(fc+W/2, 1.08, 'H(f)=1', {tex:true, anchor:'middle', color:C.h});
  } else {
    ax.area(usb, -fc-W, fc+W, {color:C.dec.in}); ax.curve(usb, {color:C.in, width:2.4, n:2400});
    ax.span(fc, fc+W, 0.68, 'B_T=W', {tex:true, color:C.h});
  }
  return ax.svg();
}
/* the phase-shift modulator */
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
/* the one-sided spectrum 2M(f)u(f) of m + j m^ (f = 1), moved up to f_c (2) */
function figAnalytic(f){
  const W = 5, fc = 20, s = f===1 ? 0 : fc;
  const ax = P.Axes(SZ({xr:[-30,30],yr:[0,2.5],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xstep:10,ystep:1}));
  const M = x => Mshape(x, W), one = x => (x - s > 0 ? 2*M(x - s) : 0);
  ax.curve(M, {color:C.in, width:1.4, dash:'5 4', n:1200});
  ax.area(one, s, s+W, {color:C.dec.mid}); ax.curve(one, {color:C.mid, width:2.4, n:2400});
  if(s) ax.note(s-1, 2.05, '2|M(f-f_c)|', {tex:true, anchor:'end', color:C.mid});
  else ax.note(W+1, 1.6, '2|M(f)|\\,u_{-1}(f)', {tex:true, anchor:'start', color:C.mid});
  return ax.svg();
}
/* Example 3.3: the one USB line among the four DSB-SC lines (f = 0), the wave (1) */
function figSsbTone(f){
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
/* three harmonics of 200 Hz (faint) moved up by df after demodulation (green) */
function figSsbShift(df){
  const ax = P.Axes(SZ({xr:[0,900],yr:[0,1.3],xlabel:'f\\;(\\text{Hz})',ylabel:'\\text{line amplitude}',xstep:200,yticksOverride:[]}));
  [[200,1],[400,0.7],[600,0.45]].forEach(([f,a])=>{
    ax.impulse(f, a, {color:C.in, opacity:0.4, label:false});
    ax.impulse(f+df, a, {color:C.out, label:false}); });
  return ax.svg();
}
/* m cos(phi) + m^ sin(phi) for three harmonics of 200 Hz, time in ms */
const SSB_H = [[1,1],[2,0.7],[3,0.45]];
function figSsbPhase(deg){
  const phi = deg*Math.PI/180;
  const ax = P.Axes(SZ({xr:[0,10],yr:[-2.4,2.4],xlabel:'t\\;(\\text{ms})',ylabel:'y(t)\\,/\\,\\tfrac{A_c}{2}',xstep:2,ystep:1}));
  const m = t => SSB_H.reduce((s,[k,a])=>s + a*Math.cos(TAU*0.2*k*t), 0);
  const y = t => SSB_H.reduce((s,[k,a])=>s + a*Math.cos(TAU*0.2*k*t - phi), 0);
  ax.curve(m, {color:C.in, width:1.5, dash:'6 4', n:1200});
  ax.curve(y, {color:C.out, width:2.6, n:1200});
  return ax.svg();
}
const GAL_SSB = [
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
];

/* ---- 2.5 VSB ------------------------------------------------------------- */
/* A VSB filter that keeps the upper sideband: zero below f_c - f_a, a straight
   ramp through 1/2 at f_c, one above f_c + f_a. Frequencies in kHz. */
const VSB_W = 5, VSB_FC = 20, VSB_FA = 1.5;
const Hvsb = f => { const x = Math.abs(f) - VSB_FC;
  if(x <= -VSB_FA) return 0; if(x >= VSB_FA) return Math.abs(f) <= VSB_FC+VSB_W+0.6 ? 1 : 0;
  return 0.5 + 0.5*x/VSB_FA; };
/* the DSB-SC spectrum under the VSB filter (f = 1), the VSB spectrum (2) */
function figVsb(f){
  const W = VSB_W, fc = VSB_FC;
  const ax = P.Axes(SZ({xr:[-30,30],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xstep:10,ystep:0.5}));
  const M = x => Mshape(x, W), dsb = x => 0.5*M(x-fc) + 0.5*M(x+fc);
  if(f===1){
    ax.curve(dsb, {color:C.in, width:1.8, n:2000});
    ax.curve(Hvsb, {color:C.h, width:2.2, dash:'7 5', n:2400});
    ax.note(fc+W/2, 1.08, 'H(f)', {tex:true, anchor:'middle', color:C.h});
  } else {
    const vsb = x => dsb(x)*Hvsb(x);
    ax.area(vsb, -fc-W, fc+W, {color:C.dec.in}); ax.curve(vsb, {color:C.in, width:2.4, n:2400});
    ax.span(fc-VSB_FA, fc+W, 0.92, 'W+f_a', {tex:true, color:C.h});
  }
  return ax.svg();
}
/* H(f - f_c) and H(f + f_c) over |f| <= W (dashed) and their sum (green) */
function figVsbCond(){
  const W = VSB_W, fc = VSB_FC;
  const ax = P.Axes(SZ({xr:[-8,8],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{gain}',xstep:2,ystep:0.5}));
  const A = x => Hvsb(x - fc), B = x => Hvsb(x + fc);
  ax.curve(x=>Math.abs(x)<=W ? A(x) : NaN, {color:C.h, width:2, dash:'7 5', n:1600});
  ax.curve(x=>Math.abs(x)<=W ? B(x) : NaN, {color:C.h, width:2, dash:'2 4', n:1600});
  ax.curve(x=>Math.abs(x)<=W ? A(x)+B(x) : NaN, {color:C.out, width:2.8, n:1600});
  ax.vline(W, {color:C.muted}); ax.vline(-W, {color:C.muted});
  ax.note(W-0.1, 1.24, 'W', {tex:true, anchor:'end', color:C.muted});
  ax.note(-VSB_FA, 1.24, '-f_a', {tex:true, anchor:'middle', color:C.muted, fs:13});
  ax.note(VSB_FA, 1.24, 'f_a', {tex:true, anchor:'middle', color:C.muted, fs:13});
  return ax.svg();
}
/* Example 3.4: the six product lines and the filter that keeps |f| >= 4.7 kHz */
function figExVsb(){
  const ax = P.Axes(SZ({xr:[4.1,5.9],yr:[0,0.42],xlabel:'f\\;(\\text{kHz})',ylabel:'U(f),\\;f>0',xticksOverride:[4.3,4.6,4.8,5,5.2,5.4,5.7],yticksOverride:[]}));
  [4.3,4.6,4.8,5.2,5.4,5.7].forEach(x=>ax.impulse(x, 0.25, {color:C.in, opacity: x >= 4.7 ? 1 : 0.2, label:false}));
  ax.raw(`<rect x="${ax.sx(4.7).toFixed(1)}" y="${ax.sy(0.37).toFixed(1)}" width="${(ax.sx(5.9)-ax.sx(4.7)).toFixed(1)}" height="${(ax.sy(0)-ax.sy(0.37)).toFixed(1)}" fill="${C.dec.h}" stroke="${C.h}" stroke-dasharray="6 4"/>`);
  ax.note(5.3, 0.385, 'H(f)=1', {tex:true, anchor:'middle', color:C.h, fs:13});
  ax.vline(5, {color:C.muted});
  return ax.svg();
}
/* Example 3.4 demodulated: the 200 Hz tone at 2, the others at 1 (green),
   over the message tones (faint) */
function figExVsbOut(){
  const ax = P.Axes(SZ({xr:[0,0.9],yr:[0,2.5],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{line amplitude}',xticksOverride:[0.2,0.4,0.7],ystep:1}));
  [0.2,0.4,0.7].forEach(x=>ax.impulse(x, 1, {color:C.in, opacity:0.35, label:false}));
  [[0.2,2],[0.4,1],[0.7,1]].forEach(([x,a])=>ax.impulse(x, a, {color:C.out, label:false}));
  return ax.svg();
}
const GAL_VSB = [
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
];

/* ---- 2.6 modulators and demodulators ------------------------------------ */
const MD_W = 2, MD_FC = 10;
const tri2 = (x, W) => Math.abs(x) < 2*W ? Math.pow(1 - Math.abs(x)/(2*W), 2) : 0;
/* the power-law modulator: its blocks, and the spectrum of v_o(t) for f > 0
   with the bandpass filter at f_c. a_1 = 1, a_2 = 0.3, A_c = 1. */
function figPowerLaw(){
  const W = MD_W, fc = MD_FC;
  P.hOverride = null;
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
  fade(ax, 0.45, ()=>{
    ax.area(x=>0.8*Mshape(x,W), 0, W, {color:C.dec.in}); ax.curve(x=>x<=W+0.01 ? 0.8*Mshape(x,W) : NaN, {color:C.in, width:2, n:600});
    ax.curve(x=>x<=2*W ? 0.22*tri2(x,W) : NaN, {color:C.mid, width:2, dash:'6 4', n:600});
    ax.impulse(2*fc, 0.075, {color:C.mid, label:false});
    ax.note(1.2, 0.86, 'a_1m(t)', {tex:true, color:C.in, fs:14});
    ax.note(3.2, 0.3, 'a_2m^2(t)', {tex:true, color:C.mid, fs:14});
  });
  ax.area(x=>0.24*Mshape(x-fc,W), fc-W, fc+W, {color:C.dec.in});
  ax.curve(x=>Math.abs(x-fc)<=W+0.01 ? 0.24*Mshape(x-fc,W) : NaN, {color:C.in, width:2.2, n:800});
  ax.impulse(fc, 0.5, {color:C.mid, label:false});
  ax.rect(fc-W, 0, fc+W, 0.66, {fill:C.dec.h, stroke:C.h, dash:'6 4'});
  ax.note(fc, 0.71, 'H(f)', {tex:true, anchor:'middle', color:C.h, fs:14});
  return stack(560, [[blk, 130], [ax.svg(), 290]]);
}
/* the switching modulator: the input with s(t) (f = 0), the output v_i s (1) */
function figSwitch(f){
  const fc = 4;
  const m = t => 0.35*msgN(t), vi = t => m(t) + Math.cos(TAU*fc*t);
  const s = t => Math.cos(TAU*fc*t) > 0 ? 1 : 0;
  const ax = P.Axes(SZ({xr:[0,2],yr:[-1.5,1.75],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{voltage}',xstep:0.5,ystep:0.5}));
  fade(ax, f>=1 ? 0.25 : 1, ()=>ax.curve(vi, {color:C.in, width:1.8, n:2000}));
  if(f===0) ax.curve(s, {color:C.h, width:1.8, dash:'6 4', n:4000});
  if(f>=1) ax.curve(t=>vi(t)*s(t), {color:C.mid, width:2.4, n:4000});
  return ax.svg();
}
/* the balanced modulator */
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
/* the ring modulator: the product m(t)c(t) (f = 1), its spectrum for f > 0 (2) */
function figRing(f){
  const fc = 4;
  const c = t => Math.cos(TAU*fc*t) >= 0 ? 1 : -1, m = t => 0.8*msgN(t);
  if(f < 2){
    const ax = P.Axes(SZ({xr:[0,4],yr:[-1.4,1.4],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{voltage}',xstep:1,ystep:0.5}));
    ax.curve(m, {color:C.in, width:1.4, dash:'6 4', n:800});
    ax.curve(t=>-m(t), {color:C.in, width:1.4, dash:'6 4', n:800});
    ax.curve(t=>m(t)*c(t), {color:C.mid, width:2, n:4000});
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
/* the envelope detector: the diode charges C to the input when the input is
   higher, and C discharges through R otherwise */
function envDetect(x, dt, RC){
  const y = new Float64Array(x.length), k = Math.exp(-dt/RC);
  let c = 0;
  for(let i=0;i<x.length;i++){ c = x[i] > c ? x[i] : c*k; y[i] = c; }
  return y;
}
/* A_c = 1, a = 0.6, a 0.5 kHz tone on f_c = 40 kHz, RC in ms; red marks
   where the output misses the envelope by more than 0.15 */
function figEnvRC(RC){
  const fc = 40, a = 0.6, dt = 0.0002, T = 4;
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
/* Example 3.5 on a logarithmic RC axis: the limits, the window, the choice */
function figExRC(){
  const L = Math.log10;
  const ax = P.Axes(SZ({h:300,xr:[-0.5,3.5],yr:[0.02,1],zeroAxes:false,xlabel:'RC\\;(\\mu\\text{s}),\\ \\text{log scale}',ylabel:'',
    xticksOverride:[0,1,2,3],xtickfmt:x=>String(Math.round(Math.pow(10,x))),yticksOverride:[]}));
  ax.vline(L(1.25), {color:C.mid, dash:'6 4'}); ax.vline(L(250), {color:C.mid, dash:'6 4'});
  ax.note(L(1.25)+0.06, 0.9, '1/f_c=1.25', {tex:true, color:C.mid, fs:14});
  ax.note(L(250)+0.06, 0.9, '1/W=250', {tex:true, color:C.mid, fs:14});
  ax.rect(L(12.5), 0, L(25), 0.7, {fill:C.dec.out, stroke:C.out});
  ax.note(L(12.5)-0.04, 0.6, '12.5', {tex:true, anchor:'end', color:C.out, fs:13});
  ax.note(L(25)+0.04, 0.6, '25', {tex:true, color:C.out, fs:13});
  ax.point(L(20), 0.35, {color:C.out, r:6});
  ax.note(L(25)+0.06, 0.33, 'RC=20', {tex:true, color:C.out, fs:14});
  return ax.svg();
}
/* coherent demodulation with a phase-locked loop */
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
const GAL_MOD = [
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
];

/* ---- 2.7 multiplexing ----------------------------------------------------- */
const FDM_W = 4, FDM_G = 2;
/* three DSB channels 2W + g apart (dsb true) or three SSB channels W + g apart */
function figFdm(dsb){
  const W = FDM_W, g = FDM_G, step = dsb ? 2*W+g : W+g, f0 = 20;
  const ax = P.Axes(SZ({xr:[0,50],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude},\\;f>0',xstep:10,yticksOverride:[]}));
  [0,1,2].forEach(k=>{
    const fc = f0 + k*step;
    const S = dsb ? (x=>0.5*Mshape(x-fc,W)) : (x=>x>=fc ? Mshape(x-fc,W) : 0);
    const lo = dsb ? fc-W : fc;
    ax.area(S, lo, fc+W, {color:C.dec.in});
    ax.curve(x=>x>=lo-0.01 && x<=fc+W+0.01 ? S(x) : NaN, {color:C.in, width:2.2, n:900});
    ax.note(dsb ? fc : fc+W/2, dsb ? 0.62 : 1.12, String(k+1), {tex:true, anchor:'middle', color:C.in, fs:14});
  });
  const lo = f0+W, hi = lo + g;
  ax.rect(lo, 0, hi, dsb ? 0.5 : 0.95, {fill:C.dec.mid, stroke:'none'});
  ax.note((lo+hi)/2, dsb ? 0.56 : 1.0, 'g', {tex:true, anchor:'middle', color:C.mid, fs:14});
  return ax.svg();
}
/* the QCM transmitter */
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
/* y_1 = m_1 cos(phi) - m_2 sin(phi) with A_c = 2, the crosstalk in red */
const qcmM1 = t => Math.cos(TAU*0.5*t), qcmM2 = t => 0.9*Math.cos(TAU*1.5*t + 0.6);
function figQcmRx(deg){
  const phi = deg*Math.PI/180;
  const ax = P.Axes(SZ({xr:[0,4],yr:[-1.6,1.9],xlabel:'t\\;(\\text{ms})',ylabel:'y_1(t)',xstep:1,ystep:0.5}));
  ax.curve(qcmM1, {color:C.in, width:1.4, dash:'6 4', n:600});
  ax.curve(t=>-qcmM2(t)*Math.sin(phi), {color:C.err, width:1.6, n:600});
  ax.curve(t=>qcmM1(t)*Math.cos(phi) - qcmM2(t)*Math.sin(phi), {color:C.out, width:2.6, n:800});
  return ax.svg();
}
/* Example 3.6: one-sided line amplitudes of y_1 for phi = 0 (f = 0) and 15 deg (1) */
function figExQcm(f){
  const phi = f ? 15*Math.PI/180 : 0;
  const ax = P.Axes(SZ({xr:[0,4],yr:[-1,3.7],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{line amplitude of }y_1',xticksOverride:[1,2],yticksOverride:[]}));
  ax.note(3.12, 0.12, '3', {tex:true, anchor:'start', color:C.muted, fs:14});
  const a1 = 3*Math.cos(phi), a2 = 2*Math.sin(phi);
  ax.impulse(1, a1, {color:C.out, label:false});
  ax.note(1.12, a1+0.1, a1.toFixed(2), {tex:true, color:C.out, fs:14});
  if(f){ ax.impulse(3, -a2, {color:C.err, label:false});
    ax.note(3.12, -a2-0.25, '-'+a2.toFixed(2), {tex:true, color:C.err, fs:14}); }
  return ax.svg();
}
const GAL_MUX = [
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
];

/* ---- 2.8 AM radio broadcasting -------------------------------------------- */
const F_IF = 455;
/* the superheterodyne receiver */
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
/* a station at 1000 kHz: the IF filter, the RF filter and the station, the
   oscillator at 1455 kHz and the image at 1910 kHz; widths not to scale */
function figImage(){
  const fc = 1000, flo = fc + F_IF, fim = flo + F_IF;
  const ax = P.Axes(SZ({xr:[0,2300],yr:[0,1.45],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',xticksOverride:[455,1000,1455,1910],yticksOverride:[]}));
  const band = (c, w) => x => Math.abs(x-c) < w ? 1 - Math.pow((x-c)/w, 8) : 0;
  const IF = band(F_IF, 40), RF = band(fc, 300);
  ax.curve(x=>Math.abs(x-F_IF)<=40 ? IF(x) : NaN, {color:C.h, width:2.2, n:600});
  ax.note(F_IF, 1.1, '\\text{IF}', {tex:true, anchor:'middle', color:C.h, fs:14});
  ax.curve(x=>Math.abs(x-fc)<=300 ? RF(x) : NaN, {color:C.h, width:2, dash:'7 5', n:800});
  ax.note(fc, 1.1, '\\text{RF}', {tex:true, anchor:'middle', color:C.h, fs:14});
  const S = x => 0.7*Mshape(x-fc, 30);
  ax.area(S, fc-30, fc+30, {color:C.dec.in}); ax.curve(x=>Math.abs(x-fc)<=30 ? S(x) : NaN, {color:C.in, width:2.2, n:300});
  ax.impulse(flo, 1.0, {color:C.mid, label:false});
  ax.note(flo+30, 1.05, 'f_{LO}', {tex:true, color:C.mid, fs:14});
  const I = x => 0.7*Mshape(x-fim, 30);
  ax.area(I, fim-30, fim+30, {color:C.dec.err}); ax.curve(x=>Math.abs(x-fim)<=30 ? I(x) : NaN, {color:C.err, width:2.2, n:300});
  ax.note(fim, 0.82, '\\text{image}', {tex:true, anchor:'middle', color:C.err, fs:14});
  ax.span(fc, fim, 1.32, '2f_{IF}', {tex:true, color:C.mid});
  return ax.svg();
}
/* Example 3.7: f_LO = f_c + 455 and the image f_c + 910 across the band, and
   the other choice f_c - 455 (dashed); the station at 1200 kHz marked */
function figExSuperhet(){
  const ax = P.Axes(SZ({xr:[500,1650],yr:[0,2700],xlabel:'f_c\\;(\\text{kHz})',ylabel:'\\text{frequency (kHz)}',xticksOverride:[540,800,1000,1200,1600],ystep:500}));
  ax.curve(x=>x>=540 && x<=1600 ? x+F_IF : NaN, {color:C.mid, width:2.4, n:200});
  ax.curve(x=>x>=540 && x<=1600 ? x+2*F_IF : NaN, {color:C.err, width:2, n:200});
  ax.note(620, 800, 'f_{LO}=f_c+455', {tex:true, color:C.mid, fs:14});
  ax.note(560, 1700, 'f_c+910', {tex:true, color:C.err, fs:14});
  ax.point(1200, 1655, {color:C.mid, r:5}); ax.point(1200, 2110, {color:C.err, r:5});
  ax.note(1240, 1480, '1655', {tex:true, color:C.mid, fs:13});
  ax.note(1240, 1940, '2110', {tex:true, color:C.err, fs:13});
  ax.curve(x=>x>=540 && x<=1600 ? x-F_IF : NaN, {color:C.mid, width:2, dash:'6 4', n:200});
  ax.note(1100, 420, 'f_c-455', {tex:true, color:C.mid, fs:14});
  return ax.svg();
}
const GAL_RADIO = [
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
];

/* ---- 2.9 summary: one message sent four ways, f > 0 ---------------------- */
function figAmFamily(f){
  const W = 5, fc = 20;
  const ax = P.Axes(SZ({xr:[10,30],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'U(f),\\;f>0',xticksOverride:[15,20,25],yticksOverride:[]}));
  const D = x => 0.5*Mshape(x-fc, W);
  const S = [D, D, x => x >= fc ? D(x) : 0, x => D(x)*Hvsb(x)][f];
  const lo = f===2 ? fc : f===3 ? fc-VSB_FA : fc-W;
  ax.area(S, lo, fc+W, {color:C.dec.in});
  ax.curve(x=>x>=lo-0.01 && x<=fc+W+0.01 ? S(x) : NaN, {color:C.in, width:2.4, n:1200});
  if(f===1) ax.impulse(fc, 1.1, {color:C.mid, label:false});
  const bw = [[fc-W,fc+W,'2W'],[fc-W,fc+W,'2W'],[fc,fc+W,'W'],[fc-VSB_FA,fc+W,'W+f_a']][f];
  ax.span(bw[0], bw[1], 1.25, bw[2], {tex:true, color:C.h});
  return ax.svg();
}

window.C2 = [

/* ================= CHAPTER 3 ================= */
{t:'h1', num:'CHAPTER 3', text:'Amplitude modulation'},
{t:'p', lead:true, text:'The message changes the amplitude of a sinusoidal carrier. The receiver moves it back to its own band.'},
{t:'p', text:'Two results carry through the chapter. Multiplying by a carrier moves the message spectrum to $\\pm f_c$. Double-sideband AM needs a bandwidth of $2W$, and single-sideband AM needs only $W$.'},
{t:'p', text:'Adding the carrier lets a diode and a capacitor recover the message. The price is power: for one tone at most a third of it carries the message.'},
{t:'figrow', n:2, items:[
 {svg:()=>figOpenAm(), cap:'A conventional AM wave $u(t)$ on an $8$ kHz carrier. Its envelope (dashed) follows the message.'},
 {svg:()=>figOpenRx(), cap:'The output of a simple detector, $y(t)=1+0.85\\,m(t)$ (green). It is the message (dashed), scaled and moved up by a constant.'}
]},

/* ---------------------------------------------------------------- 3.1 */
{t:'h2', num:'3.1', text:'Introduction to modulation'},

{t:'h3', text:'The carrier'},
{t:'p', text:'A radio channel passes only a band of frequencies far above the message. So the message rides on a <b>carrier</b>, a sinusoid at a high frequency $f_c$.'},
{t:'eqbox', cap:'The carrier', tex:'c(t)=A_c\\cos(2\\pi f_ct+\\phi_c)',
 after:'A sinusoid has three parameters: the amplitude $A_c$, the frequency $f_c$ and the phase $\\phi_c$.'},
{t:'p', text:'<b>Modulation</b> changes one of these parameters in step with the message $m(t)$. The receiver reads the change and rebuilds $m(t)$.'},
{t:'box', kind:'def', hd:'Two families', html:'<b>Amplitude modulation</b> changes $A_c$. <b>Angle modulation</b> changes $f_c$ or $\\phi_c$. This chapter treats the first. Chapter 4 treats the second.'},
{t:'figrow', n:2, items:[
 {svg:()=>figCarrier(1), cap:'A $4$ kHz carrier with its amplitude changed by a message. The peaks of the wave follow the dashed curve.'},
 {svg:()=>figCarrier(2), cap:'The same carrier with its frequency changed by the message. The peaks stay at $\\pm1$, and the spacing of the cycles changes.'}
]},
{t:'p', text:'For example, a message may change the carrier so that the peaks of the wave follow it. The peaks of $A\\cos(\\cdot)$ are at $\\pm A$. So the amplitude follows the message, and this is amplitude modulation.'},

{t:'h3', text:'Moving a spectrum'},
{t:'p', text:'Every AM wave is built from one product, the message times a cosine. Its spectrum follows in three steps. First write the cosine as two exponentials.'},
{t:'eqbox', cap:'Step 1 · Write the cosine as two exponentials', tex:'\\begin{aligned}\\cos(2\\pi f_ct)&=\\tfrac12e^{j2\\pi f_ct}+\\tfrac12e^{-j2\\pi f_ct}\\\\m(t)\\cos(2\\pi f_ct)&=\\tfrac12m(t)e^{j2\\pi f_ct}+\\tfrac12m(t)e^{-j2\\pi f_ct}\\end{aligned}',
 after:'Euler\'s formula splits the cosine into two complex exponentials, of frequency $f_c$ and $-f_c$.'},
{t:'p', text:'Then transform one term from the definition of the Fourier transform.'},
{t:'eqbox', cap:'Step 2 · Transform one term from the definition', tex:'\\begin{aligned}\\mathcal{F}\\big[m(t)e^{j2\\pi f_ct}\\big]&=\\int_{-\\infty}^{\\infty}m(t)\\,e^{j2\\pi f_ct}\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\\\&=\\int_{-\\infty}^{\\infty}m(t)\\,e^{-j2\\pi(f-f_c)t}\\,\\mathrm{d}t\\\\&=M(f-f_c)\\end{aligned}',
 after:'Join the two exponentials. The last integral is $M(f)$ with $f$ replaced by $f-f_c$.'},
{t:'p', text:'The term with $e^{-j2\\pi f_ct}$ gives $M(f+f_c)$ in the same way. Now add the two terms.'},
{t:'eqbox', cap:'Step 3 · Add the two terms', tex:'m(t)\\cos(2\\pi f_ct)\\;\\leftrightarrow\\;\\tfrac12M(f-f_c)+\\tfrac12M(f+f_c)',
 after:'This is the <b>modulation property</b>. The spectrum moves to $\\pm f_c$ as two copies of half the height.'},
{t:'fig', svg:()=>narrow(figShift(),60), cap:'A message spectrum of bandwidth $W=4$ kHz (dashed) and its two half copies at $\\pm f_c=\\pm20$ kHz.', short:'The modulation property moves a spectrum to $\\pm f_c$.'},
{t:'p', text:'For example, a message occupies $|f|\\le5$ kHz and multiplies $\\cos(2\\pi f_ct)$ with $f_c=100$ kHz. The copy $\\tfrac12M(f-f_c)$ fills $f_c-5$ to $f_c+5$ kHz. So for $f>0$ the product occupies $95$ to $105$ kHz.'},

/* ---------------------------------------------------------------- 3.2 */
{t:'h2', num:'3.2', text:'Double-sideband suppressed-carrier AM'},

{t:'h3', text:'The DSB-SC wave'},
{t:'p', text:'The simplest AM wave is the message times the carrier. It is called <b>double-sideband suppressed-carrier</b> AM, or DSB-SC.'},
{t:'eqbox', cap:'DSB-SC AM', tex:'u(t)=A_c\\,m(t)\\cos(2\\pi f_ct)',
 after:'The name says that the spectrum has two sidebands and no carrier line.'},
{t:'p', text:'The message may be negative. A negative amplitude is a positive amplitude with the phase moved by $\\pi$, because $\\cos(\\theta+\\pi)=-\\cos\\theta$.'},
{t:'eqbox', cap:'Phase reversal', tex:'\\begin{aligned}u(t)&=-\\big|A_cm(t)\\big|\\cos(2\\pi f_ct)\\\\&=\\big|A_cm(t)\\big|\\cos(2\\pi f_ct+\\pi),\\qquad m(t)<0\\end{aligned}',
 after:'The phase jumps by $\\pi$ each time $m(t)$ changes sign.'},
{t:'box', kind:'warn', hd:'Envelope', html:'The envelope of a DSB-SC wave is $A_c|m(t)|$, not $A_cm(t)$. The sign of the message is carried by the phase, not by the envelope.'},
{t:'fig', svg:()=>narrow(figDsb(),64), cap:'The message $m(t)$, the carrier $c(t)$ at $8$ kHz and their product $u(t)$. The dashed curves are $\\pm m(t)$. Red lines mark where $m(t)$ changes sign and the phase of $u(t)$ jumps.', short:'A DSB-SC wave and its phase reversals.'},
{t:'p', text:'For example, take $A_c=4$ and $m(t)=-0.5$ at some instant. Then $A_cm(t)=4(-0.5)=-2$. At that instant the carrier has the amplitude $2$ and the phase $\\pi$.'},

{t:'h3', text:'The DSB-SC spectrum'},
{t:'p', text:'The spectrum follows from the modulation property. The factor $A_c$ scales both copies.'},
{t:'eqbox', cap:'Take the transform', tex:'U(f)=\\frac{A_c}{2}\\big[M(f-f_c)+M(f+f_c)\\big]',
 after:'For a message with no DC term, the spectrum holds no impulse at $\\pm f_c$, so the carrier is <b>suppressed</b>.'},
{t:'box', kind:'def', hd:'Two sidebands', html:'Above $f_c$ lies the <b>upper sideband</b> (USB), the copy of $M(f)$ for $f>0$. Below $f_c$ lies the <b>lower sideband</b> (LSB), the copy for $f<0$. Each one alone holds the whole message.'},
{t:'p', text:'Let $W$ be the bandwidth of the message. The copy at $f_c$ then runs from $f_c-W$ to $f_c+W$, and its width is the <b>transmission bandwidth</b> $B_T$.'},
{t:'eqbox', cap:'Transmission bandwidth', tex:'\\begin{aligned}B_T&=(f_c+W)-(f_c-W)\\\\&=2W\\end{aligned}'},
{t:'fig', svg:()=>narrow(figDsbSpec(),60), cap:'The DSB-SC spectrum of a message with $W=5$ kHz at $f_c=20$ kHz. Each copy holds an upper and a lower sideband, and $B_T=2W$.', short:'The DSB-SC spectrum and its sidebands.'},
{t:'p', text:'For example, a voice message of bandwidth $W=4$ kHz sent by DSB-SC needs $B_T=2W=2(4)=8$ kHz. Each of the two sidebands takes $W$.'},

{t:'ex', hd:'Example 3.1 — DSB-SC with one tone', rows:[
 ['Given','$m(t)=2\\cos(2\\pi\\,1000\\,t)$, $A_c=5$ and $f_c=10$ kHz.'],
 ['Find','$u(t)$ as a sum of cosines, and its spectrum $U(f)$ with the weight of each impulse.'],
 ['Method','Put the values into $u(t)=A_cm(t)\\cos(2\\pi f_ct)$. Turn the product of two cosines into a sum. Then transform each cosine, which gives two impulses.'],
 ['Step 1 · Substitute into the DSB-SC wave','Multiply the two constants. The wave is still a product. $$\\begin{aligned}u(t)&=A_c\\,m(t)\\cos(2\\pi{f_c}t)\\\\&=5\\cdot2\\cos(2\\pi\\,1000\\,t)\\cos(2\\pi\\,10^{4}t)\\\\&=10\\cos(2\\pi\\,1000\\,t)\\cos(2\\pi\\,10^{4}t)\\end{aligned}$$'],
 ['Step 2 · Turn the product into a sum','Use $\\cos a\\cos b=\\tfrac12[\\cos(a-b)+\\cos(a+b)]$ with $a=2\\pi\\,10^4t$ and $b=2\\pi\\,1000\\,t$. The factor $\\tfrac12$ turns the amplitude $10$ into $5$. $$\\begin{aligned}u(t)&=10\\cdot\\tfrac12\\big[\\cos\\big(2\\pi(10^4-1000)t\\big)+\\cos\\big(2\\pi(10^4+1000)t\\big)\\big]\\\\&=5\\cos(2\\pi\\,9000\\,t)+5\\cos(2\\pi\\,11\\,000\\,t)\\end{aligned}$$'],
 ['Step 3 · Transform each cosine','A cosine of amplitude $A$ gives two impulses of weight $A/2$. Here $A=5$, so each weight is $5/2=2.5$. $$\\begin{aligned}A\\cos(2\\pi{f_0}t)&\\leftrightarrow\\tfrac{A}{2}\\big[\\delta(f-f_0)+\\delta(f+f_0)\\big]\\\\U(f)&=2.5\\big[\\delta(f-9000)+\\delta(f+9000)\\big]\\\\&\\quad+2.5\\big[\\delta(f-11\\,000)+\\delta(f+11\\,000)\\big]\\end{aligned}$$'],
 ['Solution','$u(t)=5\\cos(2\\pi\\,9000\\,t)+5\\cos(2\\pi\\,11\\,000\\,t)$. $U(f)$ holds four impulses of weight $2.5$, at $\\pm9$ and $\\pm11$ kHz.'],
 ['Check','The band runs from $9$ to $11$ kHz, so $B_T=2$ kHz, which is $2W$ with $W=1$ kHz. Also $u(0)=\\int U(f)\\,\\mathrm{d}f=4(2.5)=10$, the value of $10\\cos0\\cos0$.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExDsb(0), cap:'Example 3.1: $u(t)=10\\cos(2\\pi\\,1000\\,t)\\cos(2\\pi\\,10^4t)$ in time. The dashed envelope is $\\pm10\\cos(2\\pi\\,1000\\,t)$.'},
 {svg:()=>figExDsb(1), cap:'Example 3.1: the spectrum $U(f)$, four impulses of weight $2.5$ at $\\pm9$ and $\\pm11$ kHz. No impulse sits at $\\pm f_c$ (dashed).'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Draw no impulse at $f_c=10$ kHz. The product of two cosines holds only their sum and difference frequencies.'},

{t:'h3', text:'The power of a DSB-SC wave'},
{t:'p', text:'The <b>power</b> of a signal is the time average of its square. For a DSB-SC wave the identity $\\cos^2x=\\tfrac12(1+\\cos2x)$ splits the square into a slow part and a part at $2f_c$.'},
{t:'eqbox', cap:'Step 1 · Average the square', tex:'\\begin{aligned}P_u&=\\lim_{T\\to\\infty}\\frac1T\\int_{-T/2}^{T/2}A_c^2m^2(t)\\cos^2(2\\pi f_ct)\\,\\mathrm{d}t\\\\&=\\frac{A_c^2}{2}\\lim_{T\\to\\infty}\\frac1T\\int_{-T/2}^{T/2}m^2(t)\\big[1+\\cos(4\\pi f_ct)\\big]\\,\\mathrm{d}t\\end{aligned}',
 after:'The constant $A_c^2$ leaves the integral, and $\\cos^2$ becomes $\\tfrac12(1+\\cos(4\\pi f_ct))$.'},
{t:'p', text:'Split the average into two. The first part is the power of the message.'},
{t:'eqbox', cap:'Step 2 · Split the average and drop the fast term', tex:'\\begin{aligned}P_u&=\\frac{A_c^2}{2}\\lim_{T\\to\\infty}\\frac1T\\int_{-T/2}^{T/2}m^2(t)\\,\\mathrm{d}t\\\\&\\quad+\\frac{A_c^2}{2}\\lim_{T\\to\\infty}\\frac1T\\int_{-T/2}^{T/2}m^2(t)\\cos(4\\pi f_ct)\\,\\mathrm{d}t\\\\&=\\frac{A_c^2}{2}P_m\\end{aligned}',
 after:'Here $P_m$ is the time average of $m^2(t)$. For $f_c\\gg W$, $m^2(t)$ is nearly constant over one period of $\\cos(4\\pi f_ct)$. So the second average is $0$.'},
{t:'fig', svg:()=>narrow(figDsbPower(),60), cap:'The square of the wave of Example 3.1. There $P_m=2^2/2=2$, so $P_u=\\tfrac{25}{2}(2)=25$ W, the dashed line.', short:'The power of the DSB-SC wave of Example 3.1.'},
{t:'p', text:'For example, doubling the carrier amplitude $A_c$ multiplies $P_u=A_c^2P_m/2$ by $2^2=4$. That is $10\\log_{10}4=6.02$ dB more power.'},

{t:'h3', text:'Coherent demodulation'},
{t:'p', text:'The receiver must move the message back to baseband. It multiplies the wave by a local carrier, which may have a phase error $\\phi$.'},
{t:'eqbox', cap:'Multiply by the local carrier', tex:'\\begin{aligned}u(t)\\cos(2\\pi f_ct+\\phi)&=A_cm(t)\\cos(2\\pi f_ct)\\cos(2\\pi f_ct+\\phi)\\\\&=\\tfrac{A_c}{2}m(t)\\cos\\phi+\\tfrac{A_c}{2}m(t)\\cos(4\\pi f_ct+\\phi)\\end{aligned}',
 after:'Use $\\cos x\\cos y=\\tfrac12[\\cos(x-y)+\\cos(x+y)]$, with $\\cos(-\\phi)=\\cos\\phi$. This gives a copy of the message at baseband and a copy around $2f_c$.'},
{t:'p', text:'A lowpass filter of bandwidth $W$ keeps the baseband copy and removes the one at $2f_c$.'},
{t:'eqbox', cap:'Filter', tex:'y(t)=\\frac{A_c}{2}\\,m(t)\\cos\\phi',
 after:'This is <b>coherent</b>, or synchronous, <b>demodulation</b>. The receiver needs the frequency and the phase of the carrier.'},
{t:'box', kind:'warn', hd:'Phase error', html:'The output is scaled by $\\cos\\phi$, and its power by $\\cos^2\\phi$. At $\\phi=\\pi/2$ the output is zero.'},
{t:'fig', svg:()=>narrow(figDemod(30),64), cap:'A coherent demodulator and its output (green) for a phase error $\\phi=30^\\circ$. The dashed curve is $\\tfrac{A_c}{2}m(t)$, the output for $\\phi=0$.', short:'A coherent demodulator with a phase error.'},
{t:'p', text:'For example, a phase error $\\phi=60^\\circ$ gives $\\cos\\phi=0.5$. The output power falls by the factor $\\cos^2\\phi=0.25$, which is $10\\log_{10}4=6.02$ dB.'},

{t:'h3', text:'Carrier synchronisation'},
{t:'p', text:'A local carrier can also have the wrong frequency. A carrier that is $\\Delta f$ too high is the right carrier with a phase error that grows with time.'},
{t:'eqbox', cap:'Step 1 · Write the frequency error as a phase error', tex:'\\begin{aligned}\\cos\\big(2\\pi(f_c+\\Delta f)t\\big)&=\\cos(2\\pi f_ct+2\\pi\\,\\Delta f\\,t)\\\\&=\\cos\\big(2\\pi f_ct+\\phi(t)\\big),\\qquad\\phi(t)=2\\pi\\,\\Delta f\\,t\\end{aligned}'},
{t:'p', text:'The product identity of coherent demodulation holds at every instant, so $\\phi$ may change with time. Put $\\phi(t)$ into the coherent output.'},
{t:'eqbox', cap:'Step 2 · Use the coherent output', tex:'\\begin{aligned}y(t)&=\\frac{A_c}{2}\\,m(t)\\cos\\phi(t)\\\\&=\\frac{A_c}{2}\\,m(t)\\cos(2\\pi\\,\\Delta f\\,t)\\end{aligned}',
 after:'The zeros of $\\cos(2\\pi\\Delta f\\,t)$ are $1/(2\\Delta f)$ apart. So the output fades to zero $2\\Delta f$ times a second.'},
{t:'box', kind:'def', hd:'Pilot tone', html:'The transmitter adds a small carrier, the <b>pilot</b>, outside the message band. The receiver filters it out and uses it as its local carrier. A <b>phase-locked loop</b> needs no pilot. Chapter 4 treats it.'},
{t:'fig', svg:()=>narrow(figSync(1),60), cap:'The output for a $10$ Hz tone message when the local carrier is $\\Delta f=1$ Hz too high. The dashed curves are $\\pm\\cos(2\\pi\\Delta f\\,t)$.', short:'The output with a frequency error in the local carrier.'},
{t:'p', text:'For example, with $\\Delta f=2$ Hz the factor $\\cos(2\\pi\\,2\\,t)$ has the period $0.5$ s. It is zero twice in each period, so the output fades $2\\cdot2=4$ times a second.'},

{t:'h3', text:'Products around us'},
{t:'box', kind:'def', hd:'Product of two signals', html:'Each case multiplies a message by a sinusoid. The product holds the sum and the difference frequencies, and no line at the carrier.'},
{t:'box', kind:'def', hd:'Sidebands', html:'A tone $f_m$ times a carrier $f_c$ gives $f_c-f_m$ and $f_c+f_m$. A band of tones gives two bands, one each side of $f_c$.'},
...gallery(GAL_DSB),
{t:'box', kind:'warn', hd:'A carrier for the receiver', html:'A DSB-SC wave carries no carrier line. FM stereo sends a small pilot at half the carrier frequency, so the receiver can rebuild the carrier.'},

/* ---------------------------------------------------------------- 3.3 */
{t:'h2', num:'3.3', text:'Conventional AM'},

{t:'h3', text:'The conventional AM wave'},
{t:'p', text:'DSB-SC needs a coherent receiver. <b>Conventional AM</b> adds a large carrier to the DSB-SC wave, so that the envelope itself follows the message.'},
{t:'p', text:'The message is first scaled to a peak magnitude of $1$. This <b>normalised message</b> is $m_n(t)=m(t)/\\max|m(t)|$.'},
{t:'eqbox', cap:'Conventional AM', tex:'\\begin{aligned}u(t)&=A_c\\big[1+a\\,m_n(t)\\big]\\cos(2\\pi f_ct)\\\\&=A_c\\cos(2\\pi f_ct)+A_ca\\,m_n(t)\\cos(2\\pi f_ct)\\end{aligned}',
 after:'The number $a$ is the <b>modulation index</b>. The second line shows the wave as a carrier plus a DSB-SC wave.'},
{t:'p', text:'The envelope is the magnitude of the factor in front of the cosine. Since $m_n(t)\\ge-1$, that factor has a lower bound.'},
{t:'eqbox', cap:'A positive envelope', tex:'\\begin{aligned}1+a\\,m_n(t)&\\ge1-a\\\\&\\ge0,\\qquad a\\le1\\end{aligned}',
 after:'So for $a\\le1$ the envelope is $A_c[1+a\\,m_n(t)]$, a constant plus the message.'},
{t:'box', kind:'warn', hd:'Overmodulation', html:'For $a>1$ the factor $1+a\\,m_n(t)$ turns negative wherever $m_n(t)$ comes near $-1$. The envelope is then $A_c|1+a\\,m_n(t)|$, which folds the message. This is <b>overmodulation</b>.'},
{t:'figrow', n:2, items:[
 {svg:()=>figAm(0.8), cap:'Conventional AM with $a=0.8$. The dashed curves are $\\pm[1+a\\,m_n(t)]$, and they never cross zero.'},
 {svg:()=>figAm(1.4), cap:'The same message with $a=1.4$. Where $1+a\\,m_n(t)<0$, the true envelope (red) folds over.'}
]},
{t:'p', text:'For example, take $A_c=10$ V and $a=0.5$, with $m_n(t)$ between $-1$ and $1$. The largest envelope is $A_c(1+a)=10(1.5)=15$ V. The smallest is $A_c(1-a)=10(0.5)=5$ V.'},

{t:'h3', text:'The envelope detector'},
{t:'p', text:'An <b>envelope detector</b> follows the peaks of the wave. It returns the magnitude of the factor in front of the cosine.'},
{t:'eqbox', cap:'What the detector returns', tex:'y(t)=A_c\\big|1+a\\,m_n(t)\\big|',
 after:'The detector needs no local carrier, so the receiver is cheap.'},
{t:'box', kind:'warn', hd:'The condition', html:'The output equals $A_c[1+a\\,m_n(t)]$ only if $1+a\\,m_n(t)\\ge0$, which holds for $a\\le1$. A blocking capacitor then removes the constant $A_c$ and leaves $A_ca\\,m_n(t)$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figEnv(0), cap:'The output of an ideal envelope detector (green) for $a=0.7$. It equals the wanted signal $1+a\\,m_n(t)$ (dashed).'},
 {svg:()=>figEnv(1), cap:'The same detector for $a=1.4$. Red marks where the output folds up and differs from the wanted signal.'}
]},
{t:'p', text:'For example, a DSB-SC wave $A_cm(t)\\cos(2\\pi f_ct)$ has the envelope $A_c|m(t)|$. An envelope detector folds every negative part of the message up. So DSB-SC needs a coherent receiver.'},

{t:'h3', text:'The conventional AM spectrum'},
{t:'p', text:'Write the wave as a carrier plus a DSB-SC wave. Then transform the two terms one at a time.'},
{t:'eqbox', cap:'Transform term by term', tex:'\\begin{aligned}u(t)&=A_c\\cos(2\\pi f_ct)+A_ca\\,m_n(t)\\cos(2\\pi f_ct)\\\\U(f)&=\\frac{A_c}{2}\\big[\\delta(f-f_c)+\\delta(f+f_c)\\big]\\\\&\\quad+\\frac{A_ca}{2}\\big[M_n(f-f_c)+M_n(f+f_c)\\big]\\end{aligned}',
 after:'The carrier term gives two impulses of weight $A_c/2$. The second term is a DSB-SC wave, so it gives two shifted copies of $M_n(f)$, the transform of $m_n(t)$.'},
{t:'box', kind:'def', hd:'Bandwidth', html:'The carrier adds lines but no width. The bandwidth stays that of DSB-SC, $B_T=2W$.'},
{t:'fig', svg:()=>narrow(figAmSpec(),60), cap:'The AM spectrum for $A_c=1$, $a=0.6$, $f_c=20$ kHz and $W=5$ kHz. The violet arrows are the carrier impulses.', short:'The spectrum of conventional AM.'},
{t:'p', text:'For example, an AM wave with $A_c=8$ has the carrier term $8\\cos(2\\pi f_ct)$. It gives $\\tfrac{A_c}{2}\\delta(f-f_c)$, a weight of $8/2=4$ at $f=f_c$.'},

{t:'h3', text:'Power of a conventional AM wave'},
{t:'p', text:'The power is the time average of $u^2(t)$, written here with a bar. As for DSB-SC, $\\cos^2(2\\pi f_ct)$ averages to $\\tfrac12$ when the message is slow next to the carrier.'},
{t:'eqbox', cap:'Step 1 · Average the square', tex:'\\begin{aligned}P_u&=\\overline{A_c^2\\big[1+a\\,m_n(t)\\big]^2\\cos^2(2\\pi f_ct)}\\\\&=\\frac{A_c^2}{2}\\,\\overline{\\big[1+a\\,m_n(t)\\big]^2}\\end{aligned}'},
{t:'p', text:'Expand the square and average each term.'},
{t:'eqbox', cap:'Step 2 · Expand and average', tex:'\\begin{aligned}\\overline{\\big[1+a\\,m_n(t)\\big]^2}&=\\overline{1+2a\\,m_n(t)+a^2m_n^2(t)}\\\\&=1+2a\\,\\overline{m_n(t)}+a^2P_{m_n}\\\\&=1+a^2P_{m_n}\\\\P_u&=\\frac{A_c^2}{2}+\\frac{A_c^2a^2P_{m_n}}{2}\\end{aligned}',
 after:'Here $P_{m_n}$ is the power of $m_n(t)$. The message has zero mean, $\\overline{m_n(t)}=0$, so the middle term vanishes.'},
{t:'box', kind:'def', hd:'Two parts', html:'The first term is the <b>carrier power</b> $A_c^2/2$. It does not depend on the message. The second term is the power of the two sidebands, the DSB-SC power with $m(t)=a\\,m_n(t)$.'},
{t:'fig', svg:()=>narrow(figAmPower(),60), cap:'The power of a one-tone AM wave with $A_c=1$ against the index $a$. The carrier (violet) holds $A_c^2/2$, and the two sidebands (cyan) add $A_c^2a^2/4$.', short:'Carrier and sideband power of one-tone AM.'},
{t:'p', text:'For example, take $A_c=10$ V and one tone with $a=1$, so $P_{m_n}=\\tfrac12$. Then $P_u=\\tfrac{100}{2}+\\tfrac{100(1)(0.5)}{2}=50+25=75$ W.'},

{t:'h3', text:'Efficiency'},
{t:'p', text:'Only the sidebands carry the message. The <b>efficiency</b> $\\eta$ is their share of the total power $P_u$.'},
{t:'eqbox', cap:'Step 1 · Divide the sideband power by the total', tex:'\\begin{aligned}\\eta&=\\frac{A_c^2a^2P_{m_n}/2}{A_c^2/2+A_c^2a^2P_{m_n}/2}\\\\&=\\frac{a^2P_{m_n}}{1+a^2P_{m_n}}\\end{aligned}',
 after:'Cancel the common factor $A_c^2/2$ from the top and the bottom.'},
{t:'p', text:'Now put in one tone, $m_n(t)=\\cos(2\\pi f_mt)$, whose power is $P_{m_n}=\\overline{\\cos^2}=\\tfrac12$.'},
{t:'eqbox', cap:'Step 2 · Put in one tone, $P_{m_n}=\\tfrac12$', tex:'\\begin{aligned}\\eta&=\\frac{a^2/2}{1+a^2/2}\\\\&=\\frac{a^2}{2+a^2}\\end{aligned}',
 after:'Multiply the top and the bottom by $2$.'},
{t:'p', text:'The efficiency grows with $a$, and $a$ may not pass $1$. So one tone reaches its largest efficiency at $a=1$, where $\\eta=1/(2+1)=\\tfrac13$.'},
{t:'fig', svg:()=>narrow(figEff(),60), cap:'The sideband share $\\eta$ against the index. Solid: one tone, $P_{m_n}=\\tfrac12$, which reaches $\\tfrac13$ at $a=1$. Dashed: a message with $P_{m_n}=0.1$.', short:'The efficiency of conventional AM against the index.'},
{t:'box', kind:'err', hd:'Common error', html:'Use $a^2/(2+a^2)$ only for one tone. Any other message needs its own $P_{m_n}$.'},
{t:'p', text:'For example, one tone at $a=0.5$ gives $\\eta=a^2/(2+a^2)=0.25/2.25=0.111$. Only about one ninth of the power is in the sidebands.'},

{t:'h3', text:'Reading the index from the wave'},
{t:'p', text:'The index can be read from the wave on an oscilloscope. Take the largest and the smallest value of the envelope.'},
{t:'eqbox', cap:'Step 1 · Read the two extremes of the envelope', tex:'A_{\\max}=A_c(1+a),\\qquad A_{\\min}=A_c(1-a)',
 after:'Put $m_n(t)=1$ and $m_n(t)=-1$ into the envelope $A_c[1+a\\,m_n(t)]$.'},
{t:'p', text:'Subtract the two extremes, add them, and divide the first result by the second.'},
{t:'eqbox', cap:'Step 2 · Subtract, add and divide', tex:'\\begin{aligned}A_{\\max}-A_{\\min}&=A_c(1+a)-A_c(1-a)\\\\&=2A_ca\\\\A_{\\max}+A_{\\min}&=A_c(1+a)+A_c(1-a)\\\\&=2A_c\\\\a&=\\frac{A_{\\max}-A_{\\min}}{A_{\\max}+A_{\\min}}\\end{aligned}',
 after:'The ratio cancels $2A_c$. The sum also gives the carrier amplitude, $A_c=(A_{\\max}+A_{\\min})/2$.'},
{t:'box', kind:'warn', hd:'Condition', html:'The formula assumes $\\min m_n(t)=-1$ as well as $\\max m_n(t)=1$. For a message whose negative peak is smaller than its positive one, use $a=\\max|A_c-\\text{envelope}|/A_c$ instead.'},
{t:'fig', svg:()=>narrow(figIndex(),60), cap:'A tone at $a=0.5$. The envelope swings from $A_{\\min}=0.5A_c$ to $A_{\\max}=1.5A_c$.', short:'Reading the index from the envelope.'},
{t:'p', text:'For example, a tone-modulated envelope runs between $4$ V and $12$ V. Then $a=(12-4)/(12+4)=8/16=0.5$, and $A_c=(12+4)/2=8$ V.'},

{t:'ex', hd:'Example 3.2 — an AM wave written out', rows:[
 ['Given','$u(t)=3\\cos(2\\pi\\,19\\,000\\,t)+20\\cos(2\\pi\\,20\\,000\\,t)+3\\cos(2\\pi\\,21\\,000\\,t)$.'],
 ['Find','The carrier $c(t)$, the message $m_n(t)$, the index $a$, and the ratio of the sideband power to the carrier power.'],
 ['Method','Pair the two outer cosines into a product with the carrier. Then factor out the carrier to reach the form $A_c[1+a\\,m_n(t)]\\cos(2\\pi f_ct)$. Each power is the power of a cosine.'],
 ['Step 1 · Pair the outer cosines','The two side cosines are $1$ kHz either side of $20$ kHz. Half their difference is $1$ kHz, and half their sum is $20$ kHz. $$\\begin{aligned}\\cos{x}+\\cos{y}&=2\\cos\\tfrac{y-x}{2}\\cos\\tfrac{y+x}{2}\\\\3\\cos(2\\pi\\,19\\,000\\,t)+3\\cos(2\\pi\\,21\\,000\\,t)&=6\\cos(2\\pi\\,1000\\,t)\\cos(2\\pi\\,20\\,000\\,t)\\end{aligned}$$'],
 ['Step 2 · Factor out the carrier','Write $f_c=20$ kHz and take $20\\cos(2\\pi f_ct)$ out of both terms. $$\\begin{aligned}u(t)&=20\\cos(2\\pi{f_c}t)+6\\cos(2\\pi\\,1000\\,t)\\cos(2\\pi{f_c}t)\\\\&=20\\big[1+0.3\\cos(2\\pi\\,1000\\,t)\\big]\\cos(2\\pi{f_c}t)\\end{aligned}$$ So $c(t)=20\\cos(2\\pi\\,20\\,000\\,t)$, $m_n(t)=\\cos(2\\pi\\,1000\\,t)$ and $a=6/20=0.3$. The bandwidth is $B_T=21-19=2$ kHz.'],
 ['Step 3 · The carrier power','A cosine of amplitude $A$ has the time average $A^2/2$ of its square. $$P_c=\\frac{20^2}{2}=200~\\text{W}$$'],
 ['Step 4 · The sideband power and the ratio','Cosines at different frequencies add their powers, since their cross products average to $0$. $$\\begin{aligned}P_s&=\\frac{3^2}{2}+\\frac{3^2}{2}=9~\\text{W}\\\\\\frac{P_s}{P_c}&=\\frac{9}{200}=0.045\\end{aligned}$$'],
 ['Solution','$c(t)=20\\cos(2\\pi\\,20\\,000\\,t)$, $m_n(t)=\\cos(2\\pi\\,1000\\,t)$, $a=0.3$, and $P_s/P_c=0.045$.'],
 ['Check','The two parts of the power are $A_c^2/2$ and $A_c^2a^2P_{m_n}/2$, so $P_s/P_c=a^2P_{m_n}$. Here $a^2P_{m_n}=0.09(0.5)=0.045$, the same ratio.']
]},
{t:'fig', svg:()=>narrow(figExAm(),60), cap:'Example 3.2: the lines of $u(t)$. The carrier lines (violet) have the weight $10$ and the four side lines the weight $1.5$. A cosine of amplitude $A$ gives two lines of weight $A/2$.', short:'Example 3.2: the lines of an AM wave.'},
{t:'box', kind:'err', hd:'Common error', html:'Take $a$ from the ratio of amplitudes $6/20$, not $3/20$. The two side cosines of amplitude $3$ come from one message cosine of amplitude $6$.'},

{t:'h3', text:'Conventional AM around us'},
{t:'box', kind:'def', hd:'A carrier that is sent', html:'Each case keeps a large carrier and moves its amplitude with the message. The envelope is the message plus a constant.'},
{t:'box', kind:'def', hd:'A cheap receiver', html:'A diode and a capacitor recover the envelope. Broadcast AM pays carrier power at one transmitter so that millions of receivers stay simple.'},
...gallery(GAL_AM),
{t:'box', kind:'warn', hd:'Wasted power', html:'Most of the power sits in the carrier, which carries no information. The sideband share stays small for speech.'},

/* ---------------------------------------------------------------- 3.4 */
{t:'h2', num:'3.4', text:'Single-sideband AM'},

{t:'h3', text:'One sideband is enough'},
{t:'p', text:'A DSB-SC wave sends two sidebands, but one is enough. The reason is a property of the spectrum of every real message.'},
{t:'eqbox', cap:'Step 1 · A real message has a mirrored spectrum', tex:'\\begin{aligned}M(-f)&=\\int_{-\\infty}^{\\infty}m(t)\\,e^{j2\\pi ft}\\,\\mathrm{d}t\\\\&=\\Big[\\int_{-\\infty}^{\\infty}m(t)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t\\Big]^{*}\\\\&=M^{*}(f)\\end{aligned}',
 after:'Conjugation leaves a real $m(t)$ unchanged. So $|M(-f)|=|M(f)|$: the lower sideband mirrors the upper one, and either one fixes $M(f)$.'},
{t:'box', kind:'def', hd:'Filter method', html:'Make a DSB-SC wave, then pass it through a filter that keeps one sideband. The result is <b>single-sideband</b> (SSB) AM: the <b>upper sideband</b> (USB) or the <b>lower sideband</b> (LSB). Its bandwidth is $B_T=W$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figSsb(1), cap:'A DSB-SC spectrum with $W=5$ kHz at $f_c=20$ kHz, under an ideal filter $H(f)$ (dashed) that keeps the upper sideband.'},
 {svg:()=>figSsb(2), cap:'The upper sideband that the filter leaves. It is $W$ wide, half the width of DSB-SC.'}
]},
{t:'p', text:'For example, speech of bandwidth $W=3.4$ kHz sent by SSB occupies $B_T=W=3.4$ kHz. That is half the $6.8$ kHz of DSB-SC.'},

{t:'h3', text:'The SSB wave in time'},
{t:'p', text:'The filter method needs a very sharp filter. Writing the SSB wave in time gives a second way to make it. The tool is the Hilbert transform.'},
{t:'eqbox', cap:'Step 1 · The Hilbert transform', tex:'\\hat m(t)\\;\\leftrightarrow\\;-j\\,\\mathrm{sgn}(f)\\,M(f)',
 after:'The <b>Hilbert transform</b> $\\hat m(t)$ multiplies $M(f)$ by $-j\\,\\mathrm{sgn}(f)$. It shifts every positive-frequency component by $-90^\\circ$.'},
{t:'p', text:'Add $j\\hat m(t)$ to the message. The negative frequencies cancel.'},
{t:'eqbox', cap:'Step 2 · Add $j\\hat m(t)$ to the message', tex:'\\begin{aligned}m(t)+j\\hat m(t)&\\;\\leftrightarrow\\;M(f)+j\\big[-j\\,\\mathrm{sgn}(f)\\big]M(f)\\\\&=\\big[1+\\mathrm{sgn}(f)\\big]M(f)\\\\&=2M(f)\\,u_{-1}(f)\\end{aligned}',
 after:'Use $j(-j)=1$. The bracket is $0$ for $f<0$ and $2$ for $f>0$. Here $u_{-1}(f)$ is the unit step.'},
{t:'p', text:'Multiply by $e^{j2\\pi f_ct}$. This shifts the one-sided spectrum up by $f_c$.'},
{t:'eqbox', cap:'Step 3 · Move it up by $f_c$', tex:'\\big[m(t)+j\\hat m(t)\\big]e^{j2\\pi f_ct}\\;\\leftrightarrow\\;2M(f-f_c)\\,u_{-1}(f-f_c)',
 after:'The spectrum now fills only $f_c<f\\le f_c+W$, the upper sideband.'},
{t:'figrow', n:2, items:[
 {svg:()=>figAnalytic(1), cap:'The one-sided spectrum $2M(f)u_{-1}(f)$ of $m(t)+j\\hat m(t)$, for $W=5$ kHz. The dashed curve is $|M(f)|$.'},
 {svg:()=>figAnalytic(2), cap:'The same spectrum moved up to $f_c=20$ kHz. It fills only the upper sideband.'}
]},
{t:'p', text:'A real wave also needs the mirror copy below $-f_c$. Taking the real part adds it.'},
{t:'eqbox', cap:'Step 4 · Take the real part', tex:'\\begin{aligned}u(t)&=A_c\\,\\mathrm{Re}\\big\\{[m(t)+j\\hat m(t)]\\,e^{j2\\pi f_ct}\\big\\}\\\\U(f)&=\\tfrac{A_c}{2}\\big[2M(f-f_c)\\,u_{-1}(f-f_c)+2M^*(-f-f_c)\\,u_{-1}(-f-f_c)\\big]\\\\&=A_cM(f-f_c)\\,u_{-1}(f-f_c)+A_cM(f+f_c)\\,u_{-1}(-f-f_c)\\end{aligned}',
 after:'Use $\\mathrm{Re}\\,z=\\tfrac12(z+z^*)$ and $z^*(t)\\leftrightarrow Z^*(-f)$. Then $M^*(-f-f_c)=M(f+f_c)$, because the spectrum of a real message is mirrored. The conjugate adds the copy below $-f_c$.'},
{t:'p', text:'Finally expand the real part in time. Write $\\theta=2\\pi f_ct$ and $e^{j\\theta}=\\cos\\theta+j\\sin\\theta$.'},
{t:'eqbox', cap:'Step 5 · Expand in time', tex:'\\begin{aligned}\\mathrm{Re}\\big\\{[m+j\\hat m][\\cos\\theta+j\\sin\\theta]\\big\\}&=m\\cos\\theta-\\hat m\\sin\\theta\\\\u(t)&=A_cm(t)\\cos(2\\pi f_ct)-A_c\\hat m(t)\\sin(2\\pi f_ct)\\end{aligned}',
 after:'The product $j\\cdot j=-1$ gives the minus sign. This is the USB. With $+A_c\\hat m(t)\\sin(2\\pi f_ct)$ the result is the LSB.'},
{t:'p', text:'The second line is a recipe for a circuit. This <b>phase-shift modulator</b> needs no sharp filter, but it needs a $-90^\\circ$ shift at every message frequency.'},
{t:'fig', svg:()=>narrow(figPhasing(),64), cap:'The phase-shift modulator. The lower branch shifts every component of $m(t)$ by $-90^\\circ$ and multiplies it by $A_c\\sin(2\\pi f_ct)$. Subtracting it leaves the upper sideband.', short:'The phase-shift SSB modulator.'},
{t:'p', text:'For example, a message occupies $|f|\\le5$ kHz. The factor $1+\\mathrm{sgn}(f)$ is $0$ for $f<0$. So the spectrum of $m(t)+j\\hat m(t)$ is nonzero only for $0<f\\le5$ kHz.'},
{t:'p', text:'A second example: change the adder of the modulator so that it adds the lower branch. The output $A_cm\\cos(2\\pi f_ct)+A_c\\hat m\\sin(2\\pi f_ct)$ is the lower sideband.'},

{t:'ex', hd:'Example 3.3 — SSB with one tone', rows:[
 ['Given','$m(t)=\\cos(2\\pi f_mt)$ with $f_m=2$ kHz, $A_c=3$ and $f_c=10$ kHz.'],
 ['Find','The upper and the lower sideband waves, and the frequency of each.'],
 ['Method','Find $\\hat m(t)$ from its spectrum. Put it into $A_cm\\cos(2\\pi f_ct)\\mp A_c\\hat m\\sin(2\\pi f_ct)$, and join each pair of products with an angle identity.'],
 ['Step 1 · The Hilbert transform of the tone','Multiply the impulse at $+f_m$ by $-j$ and the one at $-f_m$ by $j$. Since $-\\tfrac{j}{2}=\\tfrac{1}{2j}$, the result is the transform of a sine. $$\\begin{aligned}M(f)&=\\tfrac12\\delta(f-f_m)+\\tfrac12\\delta(f+f_m)\\\\-j\\,\\mathrm{sgn}(f)M(f)&=\\tfrac{1}{2j}\\big[\\delta(f-f_m)-\\delta(f+f_m)\\big]\\\\\\hat{m}(t)&=\\sin(2\\pi{f_m}t)\\end{aligned}$$'],
 ['Step 2 · The upper sideband','Put $\\hat m(t)$ into the USB wave. Then use $\\cos(b+a)=\\cos a\\cos b-\\sin a\\sin b$. $$\\begin{aligned}u_{\\text{USB}}(t)&=3\\cos(2\\pi{f_m}t)\\cos(2\\pi{f_c}t)-3\\sin(2\\pi{f_m}t)\\sin(2\\pi{f_c}t)\\\\&=3\\cos\\big(2\\pi(f_c+f_m)t\\big)\\\\&=3\\cos(2\\pi\\,12\\,000\\,t)\\end{aligned}$$'],
 ['Step 3 · The lower sideband','The LSB takes the plus sign. Use $\\cos(b-a)=\\cos a\\cos b+\\sin a\\sin b$. $$\\begin{aligned}u_{\\text{LSB}}(t)&=3\\cos(2\\pi{f_m}t)\\cos(2\\pi{f_c}t)+3\\sin(2\\pi{f_m}t)\\sin(2\\pi{f_c}t)\\\\&=3\\cos\\big(2\\pi(f_c-f_m)t\\big)\\\\&=3\\cos(2\\pi\\,8000\\,t)\\end{aligned}$$'],
 ['Solution','$u_{\\text{USB}}(t)=3\\cos(2\\pi\\,12\\,000\\,t)$ and $u_{\\text{LSB}}(t)=3\\cos(2\\pi\\,8000\\,t)$. Each is one line, at $f_c+f_m=12$ kHz or $f_c-f_m=8$ kHz.'],
 ['Check','Each wave has the power $3^2/2=4.5$ W. The signals $m(t)$ and $\\hat m(t)$ have the same power $P_m$, so an SSB wave has the power $A_c^2P_m=9(0.5)=4.5$ W.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figSsbTone(0), cap:'Example 3.3: the USB keeps one line at $12$ kHz where DSB-SC had four (faint). Its weight is $A_c/2$, twice a DSB-SC line.'},
 {svg:()=>figSsbTone(1), cap:'Example 3.3: the USB in time, one sinusoid at $12$ kHz with the constant envelope $A_c$ (dashed). The LSB at $8$ kHz has the same envelope.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Do not look for the message in the envelope. One-tone SSB has the constant envelope $A_c=3$. The message is in the frequency offset $f_m$.'},

{t:'h3', text:'Demodulating SSB'},
{t:'p', text:'SSB is demodulated like DSB-SC: multiply by a local carrier, then lowpass filter. A phase error $\\phi$ now has a different effect. Write $\\theta=2\\pi f_ct$.'},
{t:'eqbox', cap:'Step 1 · Multiply the USB by the local carrier', tex:'\\begin{aligned}u(t)\\cos(\\theta+\\phi)&=A_cm\\cos\\theta\\cos(\\theta+\\phi)-A_c\\hat m\\sin\\theta\\cos(\\theta+\\phi)\\\\&=\\tfrac{A_c}{2}m\\big[\\cos\\phi+\\cos(2\\theta+\\phi)\\big]\\\\&\\quad+\\tfrac{A_c}{2}\\hat m\\big[\\sin\\phi-\\sin(2\\theta+\\phi)\\big]\\end{aligned}',
 after:'Use $\\cos x\\cos y=\\tfrac12[\\cos(x-y)+\\cos(x+y)]$ and $\\sin x\\cos y=\\tfrac12[\\sin(x+y)+\\sin(x-y)]$. With $x=\\theta$, $\\sin(x-y)=\\sin(-\\phi)=-\\sin\\phi$.'},
{t:'p', text:'The lowpass filter removes every term at $2f_c$.'},
{t:'eqbox', cap:'Step 2 · Remove the terms at $2f_c$', tex:'y(t)=\\frac{A_c}{2}\\,m(t)\\cos\\phi+\\frac{A_c}{2}\\,\\hat m(t)\\sin\\phi',
 after:'With $\\phi=0$ the output is $\\tfrac{A_c}{2}m(t)$, as for DSB-SC. Otherwise $\\hat m(t)\\sin\\phi$ adds a copy with every component shifted by $90^\\circ$, which distorts the shape.'},
{t:'p', text:'A frequency error moves every line instead. Take one message tone at $f_k$, which the USB sends as a line at $f_c+f_k$, and a carrier $\\Delta f$ too low.'},
{t:'eqbox', cap:'Step 3 · Mix one line with a carrier $\\Delta f$ too low', tex:'\\begin{aligned}&\\cos\\big(2\\pi(f_c+f_k)t\\big)\\cos\\big(2\\pi(f_c-\\Delta f)t\\big)\\\\&\\quad=\\tfrac12\\cos\\big(2\\pi(f_k+\\Delta f)t\\big)+\\tfrac12\\cos\\big(2\\pi(2f_c+f_k-\\Delta f)t\\big)\\end{aligned}',
 after:'The product identity gives the difference and the sum of the two frequencies.'},
{t:'eqbox', cap:'Step 4 · Filter', tex:'f_k\\;\\longrightarrow\\;f_k+\\Delta f\\qquad\\text{for every }k',
 after:'The lowpass filter removes the line near $2f_c$. Every component moves up by the same $\\Delta f$, so the harmonics of a voice stop being harmonics.'},
{t:'box', kind:'warn', hd:'Frequency error', html:'Speech stays readable for small $\\Delta f$ but sounds wrong. SSB receivers are tuned by ear or sent a pilot.'},
{t:'figrow', n:2, items:[
 {svg:()=>figSsbPhase(30), cap:'A message of three harmonics of $200$ Hz (dashed) and the output for $\\phi=30^\\circ$ (green). Each harmonic is delayed by the same angle, so the shape changes.'},
 {svg:()=>figSsbShift(50), cap:'The same three harmonics (faint) after demodulation with a carrier $\\Delta f=50$ Hz too low (green). Every line moves up by $50$ Hz.'}
]},
{t:'p', text:'For example, a phase error $\\phi=90^\\circ$ gives $\\cos\\phi=0$ and $\\sin\\phi=1$. The output is $\\tfrac{A_c}{2}\\hat m(t)$, the Hilbert term alone. DSB-SC would give zero here.'},
{t:'p', text:'A second example: a $1$ kHz tone sent by USB is the line at $f_c+1000$ Hz. Mixed with a carrier $\\Delta f=50$ Hz too low, it comes out at $1000+50=1050$ Hz.'},

{t:'h3', text:'Single sideband around us'},
{t:'box', kind:'def', hd:'Half the band', html:'Each case sends one sideband. A voice channel then needs about its own audio bandwidth instead of twice it.'},
{t:'box', kind:'def', hd:'A constant envelope for one tone', html:'One tone gives one line, a pure sinusoid. Two tones give two lines whose sum beats at their difference frequency.'},
...gallery(GAL_SSB),
{t:'box', kind:'warn', hd:'Tuning', html:'A small error in the local carrier shifts the voice in frequency. The receiver needs a pilot or careful tuning.'},

/* ---------------------------------------------------------------- 3.5 */
{t:'h2', num:'3.5', text:'Vestigial-sideband AM'},

{t:'h3', text:'The VSB wave'},
{t:'p', text:'An SSB filter must cut from full gain to zero exactly at $f_c$. No real filter does that, and a message such as video has strong content near $0$ Hz.'},
{t:'p', text:'A <b>vestigial-sideband</b> (VSB) wave is made by a gentler filter $H(f)$ after a DSB-SC modulator.'},
{t:'eqbox', cap:'Filter a DSB-SC wave', tex:'U(f)=\\frac{A_c}{2}\\big[M(f-f_c)+M(f+f_c)\\big]H(f)',
 after:'The VSB filter rolls off over a band $f_c-f_a<|f|<f_c+f_a$ instead of at one frequency.'},
{t:'box', kind:'def', hd:'Vestige and bandwidth', html:'The wave keeps one sideband and a <b>vestige</b> of the other, of width $f_a$. Its bandwidth is $B_T=W+f_a$, a little more than SSB and much less than DSB.'},
{t:'figrow', n:2, items:[
 {svg:()=>figVsb(1), cap:'A DSB-SC spectrum with $W=5$ kHz at $f_c=20$ kHz, under a VSB filter $H(f)$ (dashed) with $f_a=1.5$ kHz.'},
 {svg:()=>figVsb(2), cap:'The VSB spectrum: the upper sideband and a vestige of the lower one. Its bandwidth is $W+f_a$.'}
]},
{t:'p', text:'For example, video of bandwidth $W=4.2$ MHz sent by VSB with $f_a=0.75$ MHz takes $B_T=W+f_a=4.2+0.75=4.95$ MHz.'},

{t:'h3', text:'The VSB filter condition'},
{t:'p', text:'The filter must not distort the message. To find the condition, demodulate the VSB wave coherently and look at the output spectrum.'},
{t:'eqbox', cap:'Step 1 · Multiply by the carrier', tex:'V(f)=\\tfrac12\\big[U(f-f_c)+U(f+f_c)\\big]',
 after:'The receiver forms $v(t)=u(t)\\cos(2\\pi f_ct)$. Multiplying by a cosine shifts $U(f)$ both ways with the factor $\\tfrac12$.'},
{t:'p', text:'Substitute the VSB spectrum, with $f\\mp f_c$ in place of $f$.'},
{t:'eqbox', cap:'Step 2 · Substitute $U(f)$', tex:'\\begin{aligned}V(f)&=\\tfrac{A_c}{4}\\big[M(f-2f_c)+M(f)\\big]H(f-f_c)\\\\&\\quad+\\tfrac{A_c}{4}\\big[M(f)+M(f+2f_c)\\big]H(f+f_c)\\end{aligned}',
 after:'The factors $\\tfrac12$ and $\\tfrac{A_c}{2}$ give $\\tfrac{A_c}{4}$.'},
{t:'p', text:'A lowpass filter of bandwidth $W$ follows the multiplier. The terms $M(f\\mp2f_c)$ sit at $\\pm2f_c$, so the filter removes them.'},
{t:'eqbox', cap:'Step 3 · Keep $|f|\\le W$', tex:'V_\\ell(f)=\\frac{A_c}{4}\\,M(f)\\big[H(f-f_c)+H(f+f_c)\\big]',
 after:'The two $M(f)$ terms remain. Each carries its own shifted copy of the filter.'},
{t:'p', text:'The output is undistorted when the bracket is the same at every message frequency.'},
{t:'eqbox', cap:'Step 4 · The condition', tex:'H(f-f_c)+H(f+f_c)=\\text{constant},\\qquad |f|\\le W',
 after:'Then $V_\\ell(f)$ is a constant times $M(f)$. A filter that passes $\\tfrac12$ at $f_c$ and is odd about it over $f_c\\pm f_a$ meets this.'},
{t:'fig', svg:()=>narrow(figVsbCond(),60), cap:'The VSB filter with $f_a=1.5$ kHz moved up by $f_c$ (long dashes) and down by $f_c$ (short dashes), over $|f|\\le W$. Their sum (green) is flat, because the filter passes $\\tfrac12$ at $f_c$ and is odd about it.', short:'The VSB condition: the two shifted filters add to a constant.'},
{t:'p', text:'For example, take $f_c=20$ kHz and $W=5$ kHz. The term $M(f-2f_c)$ is $M(f)$ moved to $2f_c=40$ kHz, so it fills $35$ to $45$ kHz. The lowpass filter removes it.'},
{t:'p', text:'A second example: a filter passes the upper band with gain $1$ and has $H(f_c)=0.3$. At $f=0$ the sum is $H(-f_c)+H(f_c)=0.6$, against $1$ elsewhere. So the low frequencies come out at $0.6$ of their proper gain.'},

{t:'ex', hd:'Example 3.4 — a filter after a product modulator', rows:[
 ['Given','$m(t)=\\cos(2\\pi\\,200\\,t)+\\cos(2\\pi\\,400\\,t)+\\cos(2\\pi\\,700\\,t)$ multiplies $\\cos(2\\pi\\,5000\\,t)$. An ideal filter then passes $|f|\\ge4.7$ kHz. The receiver multiplies by $4\\cos(2\\pi f_ct)$ and lowpass filters.'],
 ['Find','The kind of AM, the number of output lines for $f>0$, and the demodulated message.'],
 ['Method','Expand the product into lines, one in each sideband for each tone. Keep the lines the filter passes. Then demodulate each line and add the lines of each tone.'],
 ['Step 1 · Expand the product','Here $f_k=200$, $400$ and $700$ Hz. Each tone gives one line in each sideband. $$\\begin{aligned}m(t)\\cos(2\\pi{f_c}t)&=\\sum_{k=1}^{3}\\cos(2\\pi{f_k}t)\\cos(2\\pi{f_c}t)\\\\&=\\sum_{k=1}^{3}\\tfrac12\\big[\\cos\\big(2\\pi(f_c-f_k)t\\big)+\\cos\\big(2\\pi(f_c+f_k)t\\big)\\big]\\end{aligned}$$'],
 ['Step 2 · List the six lines','Every line is a cosine of amplitude $\\tfrac12$. $$\\begin{aligned}f_c-f_k&=4.8,~4.6,~4.3~\\text{kHz}\\quad(\\text{lower~sideband})\\\\f_c+f_k&=5.2,~5.4,~5.7~\\text{kHz}\\quad(\\text{upper~sideband})\\end{aligned}$$'],
 ['Step 3 · Apply the filter','Every upper line lies above $4.7$ kHz. Of the lower lines, only $4.8$ kHz does. $$\\begin{aligned}u_{\\text{U}}(t)&=\\tfrac12\\big[\\cos(2\\pi\\,5200\\,t)+\\cos(2\\pi\\,5400\\,t)+\\cos(2\\pi\\,5700\\,t)\\big]\\\\u_{\\text{L}}(t)&=\\tfrac12\\cos(2\\pi\\,4800\\,t)\\end{aligned}$$'],
 ['Step 4 · Demodulate one line','Multiply a surviving line by $4\\cos(2\\pi f_ct)$ and use the product identity. Each line gives $\\cos(2\\pi f_kt)$, and the lowpass filter removes the line near $2f_c$. $$\\begin{aligned}\\tfrac12\\cos\\big(2\\pi(f_c\\pm{f_k})t\\big)\\cdot4\\cos(2\\pi{f_c}t)&=\\cos(2\\pi{f_k}t)\\\\&\\quad+\\cos\\big(2\\pi(2f_c\\pm{f_k})t\\big)\\end{aligned}$$'],
 ['Step 5 · Add the lines of each tone','The $200$ Hz tone kept both its lines, at $4.8$ and $5.2$ kHz. The other two tones kept one line each. $$y(t)=2\\cos(2\\pi\\,200\\,t)+\\cos(2\\pi\\,400\\,t)+\\cos(2\\pi\\,700\\,t)$$'],
 ['Solution','The output keeps the whole upper sideband and one line of the lower one, a vestige. This is VSB, with $4$ lines for $f>0$. The receiver returns $y(t)=2\\cos(2\\pi\\,200\\,t)+\\cos(2\\pi\\,400\\,t)+\\cos(2\\pi\\,700\\,t)$.'],
 ['Check','At $200$ Hz both $4.8$ and $5.2$ kHz pass, so $H(f-f_c)+H(f+f_c)=2$. At $400$ Hz only $5.4$ kHz passes, so the sum is $1$. The sum is not constant, so the VSB condition fails.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExVsb(), cap:'Example 3.4: the six product lines for $f>0$, each of weight $\\tfrac14$. The filter keeps $|f|\\ge4.7$ kHz (amber box), so the faint lines at $4.3$ and $4.6$ kHz are removed.'},
 {svg:()=>figExVsbOut(), cap:'Example 3.4: the demodulated output (green) over the message tones (faint, amplitude $1$). The $200$ Hz tone comes out twice as strong as the others.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Do not call this SSB. One lower line survives, so it is VSB. This sharp filter breaks the VSB condition, so the $200$ Hz tone comes out at amplitude $2$ and the others at $1$.'},

{t:'h3', text:'Vestigial sideband around us'},
{t:'box', kind:'def', hd:'A sideband and a trace', html:'Each case sends one full sideband and a small part of the other. The part kept near $f_c$ lets the filter roll off gently.'},
{t:'box', kind:'def', hd:'SSB for video', html:'Video has strong content near $0$ Hz. A filter that cuts sharply at $f_c$ to make SSB is hard to build, so television keeps a vestige.'},
...gallery(GAL_VSB),
{t:'box', kind:'warn', hd:'Odd symmetry', html:'The filter must pass $\\tfrac12$ at $f_c$ and be odd about that point over the vestige. Otherwise the low frequencies come out with the wrong gain.'},

/* ---------------------------------------------------------------- 3.6 */
{t:'h2', num:'3.6', text:'Modulators and demodulators'},

{t:'h3', text:'The power-law modulator'},
{t:'p', text:'The product of message and carrier needs a circuit. A <b>nonlinear</b> device, whose output is not proportional to its input, can form it.'},
{t:'eqbox', cap:'Step 1 · A square-law device', tex:'v_o(t)=a_1v_i(t)+a_2v_i^2(t),\\qquad v_i(t)=m(t)+A_c\\cos(2\\pi f_ct)',
 after:'A diode used in its curved region behaves like this. The squared term multiplies the message by the carrier.'},
{t:'p', text:'Substitute the input and expand the square. Write $\\theta=2\\pi f_ct$ and $m=m(t)$.'},
{t:'eqbox', cap:'Step 2 · Substitute and expand the square', tex:'\\begin{aligned}v_o&=a_1\\big[m+A_c\\cos\\theta\\big]+a_2\\big[m+A_c\\cos\\theta\\big]^2\\\\&=a_1m+a_1A_c\\cos\\theta+a_2m^2\\\\&\\quad+2a_2A_cm\\cos\\theta+a_2A_c^2\\cos^2\\theta\\end{aligned}',
 after:'Use $(x+y)^2=x^2+2xy+y^2$. The cross term $2a_2A_cm\\cos\\theta$ is the product of the message and the carrier.'},
{t:'p', text:'Two terms sit at $f_c$. Group them and take $A_ca_1\\cos\\theta$ out.'},
{t:'eqbox', cap:'Step 3 · Group the terms at $f_c$', tex:'a_1A_c\\cos\\theta+2a_2A_cm\\cos\\theta=A_ca_1\\Big[1+\\frac{2a_2}{a_1}m(t)\\Big]\\cos\\theta',
 after:'The rest, $a_1m$, $a_2m^2$ and $a_2A_c^2\\cos^2\\theta=\\tfrac{a_2A_c^2}{2}(1+\\cos2\\theta)$, sit near $0$ and $2f_c$.'},
{t:'p', text:'A bandpass filter of width $2W$ at $f_c$ keeps the grouped terms.'},
{t:'eqbox', cap:'Step 4 · Bandpass filter at $f_c$', tex:'u(t)=A_ca_1\\Big[1+\\frac{2a_2}{a_1}m(t)\\Big]\\cos(2\\pi f_ct),\\qquad a=\\frac{2a_2\\max|m(t)|}{a_1}',
 after:'This is conventional AM. The index $a$ is the peak of $\\tfrac{2a_2}{a_1}|m(t)|$.'},
{t:'box', kind:'warn', hd:'Filter condition', html:'The term $a_2m^2(t)$ reaches $2W$, and the AM band starts at $f_c-W$. They stay apart only if $f_c-W>2W$, that is $f_c>3W$.'},
{t:'fig', svg:()=>narrow(figPowerLaw(),64), cap:'The power-law modulator, and the spectrum of $v_o(t)$ for $f>0$ with $a_1=1$, $a_2=0.3$ and $A_c=1$. The bandpass filter $H(f)$ keeps the AM band at $f_c$ and removes the faint terms. The constant term is not drawn.', short:'The power-law modulator and its output spectrum.'},
{t:'p', text:'For example, take a square-law device with $a_1\\ne0$ and $a_2\\ne0$. Only the cross term $2a_2A_cm(t)\\cos(2\\pi f_ct)$ multiplies the message by the carrier. Without $a_2$ the message could never reach $f_c$.'},
{t:'p', text:'A second example: $a_1=1$, $a_2=0.1$ and $\\max|m(t)|=2$ give the index $a=2a_2\\max|m(t)|/a_1=2(0.1)(2)/1=0.4$.'},

{t:'h3', text:'The switching modulator'},
{t:'p', text:'A diode can also act as a switch. If the carrier is much larger than the message, the carrier alone decides when the diode conducts.'},
{t:'eqbox', cap:'Step 1 · The diode as a switch', tex:'v_o(t)=\\big[m(t)+A_c\\cos(2\\pi f_ct)\\big]\\,s(t)',
 after:'With $A_c\\gg|m(t)|$ the <b>switching function</b> $s(t)$ is $1$ while $\\cos(2\\pi f_ct)>0$ and $0$ otherwise.'},
{t:'p', text:'The switching function is even, with period $T=1/f_c$, and it is $1$ for $|t|<T/4$. So it has a cosine series $s(t)=a_0+\\sum_{k\\ge1}a_k\\cos(2\\pi kf_ct)$.'},
{t:'eqbox', cap:'Step 2 · The Fourier coefficients of $s(t)$', tex:'\\begin{aligned}a_k&=\\frac{2}{T}\\int_{-T/4}^{T/4}\\cos\\Big(\\frac{2\\pi kt}{T}\\Big)\\mathrm{d}t\\\\&=\\frac{2}{T}\\cdot\\frac{T}{2\\pi k}\\Big[\\sin\\frac{2\\pi kt}{T}\\Big]_{-T/4}^{T/4}\\\\&=\\frac{1}{\\pi k}\\Big[\\sin\\frac{\\pi k}{2}-\\sin\\Big(-\\frac{\\pi k}{2}\\Big)\\Big]\\\\&=\\frac{2}{\\pi k}\\sin\\frac{\\pi k}{2}\\end{aligned}',
 after:'The sine is odd, so the two limits add. The mean is $a_0=\\frac1T\\int_{-T/4}^{T/4}1\\,\\mathrm{d}t=\\tfrac12$.'},
{t:'p', text:'Now read off the harmonics. $\\sin(\\pi k/2)$ is $0$ for even $k$ and $(-1)^{n-1}$ for odd $k=2n-1$.'},
{t:'eqbox', cap:'Step 3 · The series of $s(t)$', tex:'s(t)=\\frac12+\\frac{2}{\\pi}\\sum_{n=1}^{\\infty}\\frac{(-1)^{n-1}}{2n-1}\\cos\\big(2\\pi f_c(2n-1)t\\big)',
 after:'Only odd harmonics remain, with alternating signs.'},
{t:'p', text:'Multiply the input by this series, with $\\theta=2\\pi f_ct$, and keep the terms at $f_c$.'},
{t:'eqbox', cap:'Step 4 · Multiply and keep the terms at $f_c$', tex:'\\begin{aligned}v_o(t)&=\\tfrac12m+\\tfrac12A_c\\cos\\theta+\\tfrac2\\pi m\\cos\\theta+\\tfrac{2A_c}{\\pi}\\cos^2\\theta+\\dots\\\\&=\\frac{A_c}{2}\\Big[1+\\frac{4}{\\pi A_c}m(t)\\Big]\\cos\\theta+\\text{other terms}\\end{aligned}',
 after:'Only $\\tfrac12A_c\\cos\\theta$ and $\\tfrac2\\pi m\\cos\\theta$ lie at $f_c$. A bandpass filter of width $2W$ at $f_c$ keeps them: conventional AM with the index $a=4\\max|m(t)|/(\\pi A_c)$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figSwitch(0), cap:'The input $v_i(t)=m(t)+A_c\\cos(2\\pi f_ct)$ with the switching function $s(t)$ (dashed). $s(t)$ is $1$ while the carrier is positive.'},
 {svg:()=>figSwitch(1), cap:'The output $v_o(t)$. The diode passes the input only while the carrier is positive.'}
]},
{t:'p', text:'For example, $s(t)$ is $1$ for half of each period and $0$ for the other half. So its mean is $a_0=\\tfrac12$, as Step 2 found.'},
{t:'p', text:'A second example: $A_c=4$ and $\\max|m(t)|=1$ give the index $a=4\\max|m(t)|/(\\pi A_c)=4/(4\\pi)=1/\\pi\\approx0.32$.'},

{t:'h3', text:'The balanced modulator'},
{t:'p', text:'Two conventional AM modulators can make DSB-SC. One is fed with $m(t)$ and the other with $-m(t)$, and the outputs are subtracted.'},
{t:'eqbox', cap:'Subtract the two outputs', tex:'\\begin{aligned}u(t)&=A_c\\big[1+m(t)\\big]\\cos(2\\pi f_ct)-A_c\\big[1-m(t)\\big]\\cos(2\\pi f_ct)\\\\&=A_c\\big[(1+m(t))-(1-m(t))\\big]\\cos(2\\pi f_ct)\\\\&=2A_cm(t)\\cos(2\\pi f_ct)\\end{aligned}',
 after:'The carrier terms cancel and the sidebands add. The result is DSB-SC, built from two conventional AM modulators.'},
{t:'box', kind:'warn', hd:'Matching', html:'The carriers cancel only if the two modulators have the same gain. Any mismatch leaves a carrier line at $f_c$ in the output.'},
{t:'fig', svg:()=>narrow(figBalanced(),64), cap:'A balanced modulator. Two matched AM modulators share one carrier. One is fed with $m(t)$ and the other with $-m(t)$.', short:'The balanced modulator.'},
{t:'p', text:'For example, the upper modulator gives $10[1+m(t)]\\cos(2\\pi f_ct)$ and the lower one $9.6[1-m(t)]\\cos(2\\pi f_ct)$. The carrier terms leave $(10-9.6)\\cos(2\\pi f_ct)=0.4\\cos(2\\pi f_ct)$. The message term is $(10+9.6)m(t)\\cos(2\\pi f_ct)$.'},

{t:'h3', text:'The ring modulator'},
{t:'p', text:'A <b>ring modulator</b> has four diodes in a ring. They pass $m(t)$ while the carrier $c(t)>0$ and $-m(t)$ while $c(t)<0$.'},
{t:'p', text:'So the output is the message times a square wave $c(t)=\\pm1$. That square wave is twice the switching function, less $1$.'},
{t:'eqbox', cap:'Step 1 · A product with a square wave', tex:'\\begin{aligned}v_o(t)&=m(t)\\,c(t),\\qquad c(t)=2s(t)-1\\\\c(t)&=\\frac{4}{\\pi}\\sum_{n=1}^{\\infty}\\frac{(-1)^{n-1}}{2n-1}\\cos\\big(2\\pi f_c(2n-1)t\\big)\\end{aligned}',
 after:'The mean of $c(t)$ is $2\\cdot\\tfrac12-1=0$, and every harmonic of $s(t)$ doubles.'},
{t:'p', text:'A bandpass filter of width $2W$ at $f_c$ keeps the $n=1$ term.'},
{t:'eqbox', cap:'Step 2 · Keep the first harmonic', tex:'u(t)=\\frac{4}{\\pi}\\,m(t)\\cos(2\\pi f_ct)',
 after:'This is a DSB-SC wave. No carrier appears, since $c(t)$ only multiplies $m(t)$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figRing(1), cap:'The message (dashed, with its negative) times a square-wave carrier $c(t)$ at $4$ kHz. The product switches between $m(t)$ and $-m(t)$.'},
 {svg:()=>figRing(2), cap:'The spectrum of the product for $f>0$, with $W=2$ kHz and $f_c=10$ kHz. Copies sit at $f_c$, $3f_c$ and $5f_c$, and only the one at $f_c$ passes the filter.'}
]},
{t:'p', text:'For example, harmonic $n$ of $c(t)$ has the weight $1/(2n-1)$. So the copy of $M(f)$ at $3f_c$ is $\\tfrac13$ as strong as the copy at $f_c$.'},

{t:'h3', text:'The RC of an envelope detector'},
{t:'p', text:'An envelope detector is a diode that feeds a capacitor $C$ in parallel with a resistor $R$. On each positive peak the diode charges $C$ to the input.'},
{t:'p', text:'Between peaks $C$ discharges through $R$ with the time constant $RC$. That time constant must be long next to a carrier period and short next to the message.'},
{t:'eqbox', cap:'Choosing $RC$', tex:'\\frac{1}{f_c}\\ll RC\\ll\\frac{1}{W}',
 after:'If $RC$ is too small, the output falls back between carrier peaks and ripples at $f_c$. If $RC$ is too large, the output cannot fall as fast as the envelope does.'},
{t:'p', text:'The three figures use $f_c=40$ kHz, so $1/f_c=0.025$ ms, and a $0.5$ kHz message tone, so $1/W=2$ ms. The index is $a=0.6$.'},
{t:'figrow', n:3, items:[
 {svg:()=>figEnvRC(0.2), cap:'$RC=0.2$ ms: the output (green) ripples at the carrier. Red marks where it leaves the envelope (dashed).'},
 {svg:()=>figEnvRC(0.5), cap:'$RC=0.5$ ms: the output stays within $0.15$ of the envelope everywhere.'},
 {svg:()=>figEnvRC(1), cap:'$RC=1$ ms: the output cannot fall as fast as the envelope.'}
]},
{t:'p', text:'For example, an AM wave with $f_c=500$ kHz and $W=4$ kHz has the limits $1/f_c=2\\,\\mu$s and $1/W=250\\,\\mu$s. Of $1\\,\\mu$s, $20\\,\\mu$s and $1$ ms, only $20\\,\\mu$s lies well inside both.'},

{t:'ex', hd:'Example 3.5 — choosing a detector RC', rows:[
 ['Given','An AM receiver detects a wave with $f_c=800$ kHz and audio up to $W=4$ kHz. The capacitor is $C=10$ nF.'],
 ['Find','A time constant $RC$ and the resistor $R$.'],
 ['Method','Compute the two limits $1/f_c$ and $1/W$. Read $\\ll$ as a factor of at least ten, which gives a window. Choose $RC$ near the middle of the window in ratio, then divide by $C$.'],
 ['Step 1 · The two limits','The output must hold its value across one carrier period, $1/f_c$. It must still follow the message, which changes over about $1/W$. $$\\begin{aligned}\\frac{1}{f_c}&=\\frac{1}{800\\times10^{3}}~\\text{s}=1.25~\\mu\\text{s}\\\\\\frac{1}{W}&=\\frac{1}{4\\times10^{3}}~\\text{s}=250~\\mu\\text{s}\\end{aligned}$$'],
 ['Step 2 · A factor of ten inside each limit','Multiply the lower limit by ten and divide the upper limit by ten. $$\\begin{aligned}RC&\\ge10\\times1.25~\\mu\\text{s}=12.5~\\mu\\text{s}\\\\RC&\\le250~\\mu\\text{s}/10=25~\\mu\\text{s}\\end{aligned}$$ The window is $12.5\\,\\mu\\text{s}\\le RC\\le25\\,\\mu\\text{s}$.'],
 ['Step 3 · Choose $RC$','For a moderate modulation index, any value well inside the window works. The geometric middle of the window sits furthest, in ratio, from both ends. A round value near it is $20\\,\\mu$s. $$\\sqrt{12.5\\times25}~\\mu\\text{s}\\approx17.7~\\mu\\text{s},\\qquad{RC}=20~\\mu\\text{s}$$'],
 ['Step 4 · Find $R$','Divide the time constant by the given $C=10$ nF. $$\\begin{aligned}R&=\\frac{RC}{C}=\\frac{20\\times10^{-6}}{10\\times10^{-9}}~\\Omega\\\\&=2000~\\Omega=2~\\text{k}\\Omega\\end{aligned}$$'],
 ['Solution','$RC=20\\,\\mu$s and $R=2\\,\\text{k}\\Omega$.'],
 ['Check','$20\\,\\mu$s is $16$ times $1/f_c$ and $1/12.5$ of $1/W$. So both conditions hold by more than a factor of ten.']
]},
{t:'fig', svg:()=>narrow(figExRC(),60), cap:'Example 3.5 on a logarithmic $RC$ axis. The dashed lines are the limits $1/f_c$ and $1/W$, the green box is the window, and the dot is the chosen $RC=20\\,\\mu$s.', short:'Example 3.5: the window for the detector time constant.'},
{t:'box', kind:'err', hd:'Common error', html:'Do not take $RC$ halfway between the limits, about $126\\,\\mu$s. The limits differ by a factor of $200$, so judge a value by ratios, not by differences.'},

{t:'h3', text:'Demodulating each kind of AM'},
{t:'p', text:'Conventional AM with $a\\le1$ needs only an envelope detector. The other kinds need a coherent receiver, and so a carrier in phase with the one sent.'},
{t:'box', kind:'def', hd:'DSB-SC', html:'A Costas loop or a squaring loop recovers the carrier from the received wave $r(t)$. Each is built on a <b>phase-locked loop</b> (PLL). A product demodulator does the rest.'},
{t:'box', kind:'def', hd:'SSB and VSB', html:'Speech sent by SSB has little power near $f_c$. The transmitter adds a small <b>pilot</b> carrier, and the receiver locks to it. VSB for television sends a large carrier instead.'},
{t:'fig', svg:()=>narrow(figPll(),64), cap:'A coherent demodulator. A phase-locked loop rebuilds the carrier from $r(t)$, with a phase $\\hat\\phi$ close to that of the received carrier.', short:'A coherent demodulator with a phase-locked loop.'},
{t:'p', text:'For example, a television picture signal is sent as VSB with a large carrier. Its envelope then follows the message closely, as in conventional AM. So a diode and an $RC$ circuit are enough.'},

{t:'h3', text:'Modulators around us'},
{t:'box', kind:'def', hd:'Products from nonlinear parts', html:'A diode, a transistor or a switch forms the product of message and carrier. A filter then keeps the band at $f_c$.'},
{t:'box', kind:'def', hd:'Detectors', html:'Most AM receivers still end in a diode and an $RC$ circuit. Its time constant sits between a carrier period and a message period.'},
...gallery(GAL_MOD),
{t:'box', kind:'warn', hd:'Leftover terms', html:'Every nonlinear modulator also makes terms near $0$, $2f_c$ or $3f_c$. The filter after it must remove them.'},

/* ---------------------------------------------------------------- 3.7 */
{t:'h2', num:'3.7', text:'Multiplexing'},

{t:'h3', text:'Frequency-division multiplexing'},
{t:'p', text:'<b>Multiplexing</b> sends many messages over one channel. <b>Frequency-division multiplexing</b> (FDM) gives each of $K$ messages of bandwidth $W$ its own carrier.'},
{t:'p', text:'Adjacent carriers are $\\Delta f$ apart. The spacing is the width of one channel plus a <b>guard band</b> $g$, an empty gap that lets real filters separate the channels.'},
{t:'eqbox', cap:'Carrier spacing', tex:'\\Delta f=\\begin{cases}2W+g, & \\text{DSB}\\\\ W+g, & \\text{SSB}\\end{cases}\\qquad B=K\\,\\Delta f',
 after:'A DSB channel is $2W$ wide and an SSB channel $W$ wide. With $K$ channels the total bandwidth is $B=K\\Delta f$.'},
{t:'box', kind:'def', hd:'The receiver', html:'A bank of bandpass filters separates the channels, one filter for each carrier. Each output is then demodulated and lowpass filtered as a single AM signal.'},
{t:'figrow', n:2, items:[
 {svg:()=>figFdm(true), cap:'Three DSB channels with $W=4$ kHz, $2W+g$ apart. The violet strip is a guard band of $g=2$ kHz.'},
 {svg:()=>figFdm(false), cap:'Three SSB channels with the same $W$ and $g$, now only $W+g$ apart.'}
]},
{t:'p', text:'For example, eight messages of bandwidth $W=3$ kHz are sent by DSB with a guard band of $1$ kHz after each channel. Then $\\Delta f=2W+g=2(3)+1=7$ kHz, and $B=8(7)=56$ kHz.'},
{t:'p', text:'SSB would need only $8(3+1)=32$ kHz for the same eight messages.'},

{t:'h3', text:'Quadrature-carrier multiplexing'},
{t:'p', text:'Two DSB-SC waves can also share one band. <b>Quadrature-carrier multiplexing</b> (QCM) puts them on the cosine and the sine of the same carrier.'},
{t:'eqbox', cap:'Two DSB-SC waves on one carrier', tex:'u(t)=A_cm_1(t)\\cos(2\\pi f_ct)+A_cm_2(t)\\sin(2\\pi f_ct)',
 after:'The two carriers are $90^\\circ$ apart, which is called <b>quadrature</b>. Each message is sent by DSB-SC.'},
{t:'box', kind:'def', hd:'Bandwidth', html:'Both waves occupy $f_c\\pm W$. Two messages share $2W$, so each takes $W$, as with SSB.'},
{t:'fig', svg:()=>narrow(figQcmTx(),64), cap:'The QCM transmitter. Two messages modulate the cosine and the sine of the same carrier and share one band.', short:'The QCM transmitter.'},
{t:'p', text:'For example, two audio messages of bandwidth $W=5$ kHz sent by QCM occupy $B_T=2W=10$ kHz together. Two DSB-SC waves on separate carriers would need $20$ kHz.'},

{t:'h3', text:'Demodulating QCM'},
{t:'p', text:'The receiver for $m_1(t)$ multiplies by a local cosine, which may have a phase error $\\phi$. Write $\\theta=2\\pi f_ct$.'},
{t:'eqbox', cap:'Step 1 · Multiply by the local carrier', tex:'\\begin{aligned}u(t)\\cos(\\theta+\\phi)&=A_cm_1\\cos\\theta\\cos(\\theta+\\phi)+A_cm_2\\sin\\theta\\cos(\\theta+\\phi)\\\\&=\\tfrac{A_c}{2}m_1\\big[\\cos\\phi+\\cos(2\\theta+\\phi)\\big]\\\\&\\quad+\\tfrac{A_c}{2}m_2\\big[\\sin(2\\theta+\\phi)-\\sin\\phi\\big]\\end{aligned}',
 after:'Use $\\cos x\\cos y=\\tfrac12[\\cos(x-y)+\\cos(x+y)]$ and $\\sin x\\cos y=\\tfrac12[\\sin(x+y)+\\sin(x-y)]$.'},
{t:'p', text:'The lowpass filter removes the terms at $2f_c$.'},
{t:'eqbox', cap:'Step 2 · Remove the terms at $2f_c$', tex:'y_1(t)=\\frac{A_c}{2}\\big[m_1(t)\\cos\\phi-m_2(t)\\sin\\phi\\big]',
 after:'With $\\phi=0$ the output is $\\tfrac{A_c}{2}m_1(t)$, and a sine carrier gives $\\tfrac{A_c}{2}m_2(t)$ the same way. A phase error shrinks the wanted message by $\\cos\\phi$ and lets part of $m_2(t)$ leak in.'},
{t:'p', text:'This leak is <b>crosstalk</b>. For two messages of equal power, the crosstalk power goes as $\\sin^2\\phi$ and the wanted power as $\\cos^2\\phi$. Their ratio is $\\tan^2\\phi$.'},
{t:'fig', svg:()=>narrow(figQcmRx(20),60), cap:'The output $y_1(t)$ (green) for $A_c=2$ and a phase error $\\phi=20^\\circ$. The dashed curve is $m_1(t)$, and the red curve is the crosstalk from $m_2(t)$.', short:'Crosstalk in a QCM receiver with a phase error.'},
{t:'p', text:'For example, take $\\phi=10^\\circ$ and two messages of equal power. The power ratio is $\\tan^2\\phi$, and $10\\log_{10}(\\tan^210^\\circ)=20\\log_{10}0.176=-15.1$ dB.'},

{t:'ex', hd:'Example 3.6 — crosstalk in QCM', rows:[
 ['Given','A QCM wave has $A_c=2$, $m_1(t)=3\\cos(2\\pi\\,1000\\,t)$ and $m_2(t)=2\\cos(2\\pi\\,3000\\,t)$. The receiver for $m_1$ multiplies by $\\cos(2\\pi f_ct+\\phi)$ with $\\phi=15^\\circ$ and lowpass filters.'],
 ['Find','The output $y_1(t)$ and the crosstalk ratio in decibels.'],
 ['Method','Use the output of a QCM receiver with a phase error. Put in the values, then compare the amplitudes of the two tones.'],
 ['Step 1 · The phase-error output','The wanted term keeps the shape of $m_1(t)$, and the crosstalk term the shape of $m_2(t)$. $$y_1(t)=\\frac{A_c}{2}\\big[m_1(t)\\cos\\phi-m_2(t)\\sin\\phi\\big]$$'],
 ['Step 2 · Substitute the given values','Put in $A_c=2$, the two tones and $\\phi=15^\\circ$. The factor $A_c/2$ is $1$. $$\\begin{aligned}y_1(t)&=\\tfrac22\\big[3\\cos15^\\circ\\cos(2\\pi\\,1000\\,t)-2\\sin15^\\circ\\cos(2\\pi\\,3000\\,t)\\big]\\\\&=3\\cos15^\\circ\\cos(2\\pi\\,1000\\,t)-2\\sin15^\\circ\\cos(2\\pi\\,3000\\,t)\\end{aligned}$$'],
 ['Step 3 · Evaluate the amplitudes','Use $\\cos15^\\circ=0.966$ and $\\sin15^\\circ=0.259$. $$\\begin{aligned}3\\cos15^\\circ&=3(0.966)=2.90\\\\2\\sin15^\\circ&=2(0.259)=0.52\\end{aligned}$$ So $y_1(t)=2.90\\cos(2\\pi\\,1000\\,t)-0.52\\cos(2\\pi\\,3000\\,t)$.'],
 ['Step 4 · The crosstalk ratio','Compare amplitudes, so use $20\\log_{10}$, not $10\\log_{10}$. $$\\begin{aligned}\\frac{0.52}{2.90}&=0.179\\\\20\\log_{10}0.179&=-15.0~\\text{dB}\\end{aligned}$$'],
 ['Solution','$y_1(t)=2.90\\cos(2\\pi\\,1000\\,t)-0.52\\cos(2\\pi\\,3000\\,t)$. The crosstalk is $15.0$ dB below the wanted tone.'],
 ['Check','The ratio is $(2\\sin\\phi)/(3\\cos\\phi)=(2/3)\\tan\\phi$. With $\\tan15^\\circ=0.268$ it is $0.667(0.268)=0.179$, the same ratio.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExQcm(0), cap:'Example 3.6: the lines of $y_1(t)$ with no phase error. Only the $1$ kHz tone of $m_1(t)$ comes out, at amplitude $3$.'},
 {svg:()=>figExQcm(1), cap:'Example 3.6: the lines of $y_1(t)$ at $\\phi=15^\\circ$. The wanted line drops to $2.90$, and the red line is crosstalk from $m_2(t)$.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Do not use $\\tan\\phi$ alone as the crosstalk ratio. That holds only for equal amplitudes. Here the ratio is $(2/3)\\tan\\phi$.'},

{t:'h3', text:'Multiplexing around us'},
{t:'box', kind:'def', hd:'Sharing a channel', html:'FDM gives each signal its own band. QCM puts two signals in the same band on carriers $90^\\circ$ apart.'},
{t:'box', kind:'def', hd:'Hierarchies', html:'Groups of channels are stacked again into larger groups. One cable then carries thousands of calls.'},
...gallery(GAL_MUX),
{t:'box', kind:'warn', hd:'Carrier phase', html:'A QCM receiver needs the carrier phase. A phase error mixes the two signals, and a colour screen then shows the wrong hue.'},

/* ---------------------------------------------------------------- 3.8 */
{t:'h2', num:'3.8', text:'AM radio broadcasting'},

{t:'h3', text:'The superheterodyne receiver'},
{t:'p', text:'A radio receiver must pick one station out of many. The <b>superheterodyne</b> receiver first moves the chosen station to one fixed frequency.'},
{t:'eqbox', cap:'Step 1 · The mixer forms a product', tex:'\\begin{aligned}\\cos(2\\pi f_ct)\\cos(2\\pi f_{LO}t)&=\\tfrac12\\cos\\big(2\\pi(f_{LO}-f_c)t\\big)\\\\&\\quad+\\tfrac12\\cos\\big(2\\pi(f_{LO}+f_c)t\\big)\\end{aligned}',
 after:'The <b>mixer</b> multiplies the station by a <b>local oscillator</b> (LO) at $f_{LO}$. The product identity gives the difference and the sum frequencies.'},
{t:'p', text:'Choose the oscillator so that the difference frequency is the same for every station.'},
{t:'eqbox', cap:'Step 2 · Move every station to one frequency', tex:'f_{LO}-f_c=f_{IF}\\quad\\Longrightarrow\\quad f_{LO}=f_c+f_{IF},\\qquad f_{IF}=455\\ \\text{kHz}',
 after:'Tuning moves $f_{LO}$ with $f_c$, so the difference stays at $f_{IF}$. The sum $2f_c+f_{IF}$ is far above it and is filtered out.'},
{t:'box', kind:'def', hd:'The fixed IF stage', html:'The <b>intermediate frequency</b> (IF) amplifier is a fixed filter about $10$ kHz wide, the bandwidth of one AM station. A conventional AM envelope detector follows it.'},
{t:'fig', svg:()=>narrow(figSuperhet(),64), cap:'The superheterodyne receiver. The mixer moves the tuned station from $f_c$ to the fixed frequency $f_{IF}$. Automatic volume control (AVC) sets the IF gain from the detector output.', short:'The superheterodyne receiver.'},
{t:'p', text:'For example, a receiver with $f_{IF}=455$ kHz tuned to a station at $1000$ kHz needs $f_{LO}=f_c+f_{IF}=1000+455=1455$ kHz.'},

{t:'h3', text:'The image frequency'},
{t:'p', text:'The mixer output depends only on the distance $|f-f_{LO}|$. So a second station, on the other side of the oscillator, also lands at $f_{IF}$.'},
{t:'eqbox', cap:'Two stations, one IF', tex:'\\begin{aligned}f_c&=f_{LO}-f_{IF}\\\\f_c\'&=f_{LO}+f_{IF}\\\\&=f_c+2f_{IF}\\end{aligned}',
 after:'The station at $f_c\'$ is the <b>image frequency</b>. The IF filter cannot tell it from the wanted one.'},
{t:'p', text:'So the image must be stopped before the mixer, by the RF filter. The RF filter is centred on $f_c$, and the image lies $2f_{IF}$ away.'},
{t:'eqbox', cap:'Reject the image before the mixer', tex:'B_c<B_{RF}<2f_{IF}',
 after:'The RF filter must pass the station of width $B_c$ and stop $f_c+2f_{IF}$. The IF filter then removes the adjacent channels.'},
{t:'box', kind:'warn', hd:'Two filters', html:'The RF filter can be wide, since it only has to stop the image. The narrow, sharp filter works at the fixed IF.'},
{t:'fig', svg:()=>narrow(figImage(),60), cap:'A receiver tuned to $1000$ kHz. The IF filter sits at $455$ kHz and the RF filter around the station. The oscillator is at $1455$ kHz and the image at $1910$ kHz, and widths are not to scale.', short:'The image frequency of a superheterodyne receiver.'},
{t:'p', text:'For example, a receiver tuned to $700$ kHz with $f_{IF}=455$ kHz has its image at $f_c\'=f_c+2f_{IF}=700+910=1610$ kHz. A station at $1610$ kHz would reach the IF together with the wanted one.'},

{t:'ex', hd:'Example 3.7 — planning a receiver', rows:[
 ['Given','An AM receiver with $f_{IF}=455$ kHz covers $540$ to $1600$ kHz and is tuned to $1200$ kHz.'],
 ['Find','The oscillator frequency, the image, the RF bandwidth the design rule allows, and the range the oscillator must cover.'],
 ['Method','Put the oscillator $f_{IF}$ above the station. The image is $f_{IF}$ above the oscillator, and the RF filter must stop it. Then compare the two possible oscillator ranges.'],
 ['Step 1 · The local oscillator','The oscillator sits $f_{IF}$ above the station, so the difference frequency is $f_{IF}$. $$f_{LO}=f_c+f_{IF}=1200+455=1655~\\text{kHz}$$'],
 ['Step 2 · The image','The image lies $f_{IF}$ above the oscillator. Both stations land at the IF: $1655-1200=455$ and $2110-1655=455$ kHz. $$\\begin{aligned}f_c\'&=f_{LO}+f_{IF}=1655+455\\\\&=2110~\\text{kHz}\\end{aligned}$$'],
 ['Step 3 · The RF bandwidth','The RF filter is centred on $f_c$ and must stop the image, $2f_{IF}$ away. The design rule keeps its bandwidth below $2f_{IF}$, so the image falls well outside the passband. $$B_{RF}<2f_{IF}=2(455)=910~\\text{kHz}$$'],
 ['Step 4 · Oscillator above the station','The oscillator must cover the whole band of stations, $540$ to $1600$ kHz. $$\\begin{aligned}f_{LO,\\min}&=540+455=995~\\text{kHz}\\\\f_{LO,\\max}&=1600+455=2055~\\text{kHz}\\\\\\frac{2055}{995}&=2.07\\end{aligned}$$'],
 ['Step 5 · Oscillator below the station','The choice $f_{LO}=f_c-f_{IF}$ reaches the same IF over a far wider range. $$\\begin{aligned}f_{LO,\\min}&=540-455=85~\\text{kHz}\\\\f_{LO,\\max}&=1600-455=1145~\\text{kHz}\\\\\\frac{1145}{85}&=13.5\\end{aligned}$$'],
 ['Solution','$f_{LO}=1655$ kHz, the image is at $2110$ kHz and $B_{RF}<910$ kHz. The oscillator spans $995$ to $2055$ kHz, a ratio of $2.07$.'],
 ['Check','$|1200-1655|=455$ and $|2110-1655|=455$ kHz, so both stations land at the IF.']
]},
{t:'fig', svg:()=>narrow(figExSuperhet(),60), cap:'Example 3.7: the oscillator $f_c+455$ kHz (violet), the image $f_c+910$ kHz (red) and the other choice $f_c-455$ kHz (dashed) across the band. The dots mark the station at $1200$ kHz.', short:'Example 3.7: the oscillator and the image across the band.'},
{t:'box', kind:'err', hd:'Common error', html:'Do not place the oscillator below the station, at $f_{LO}=f_c-455$ kHz. It must then run from $85$ to $1145$ kHz, a ratio of $13.5$ that one tuning capacitor cannot cover.'},

{t:'h3', text:'Radio receivers around us'},
{t:'box', kind:'def', hd:'One filter for all stations', html:'The receiver moves every station to the same IF. The sharp filtering is done once, at a fixed frequency.'},
{t:'box', kind:'def', hd:'Two filters, two jobs', html:'The IF filter rejects the neighbouring channels. The RF filter rejects the image, $2f_{IF}$ above the station.'},
...gallery(GAL_RADIO),
{t:'box', kind:'warn', hd:'Image', html:'A strong station at the image frequency comes through the IF filter as if it were the wanted one. Only the RF filter can stop it.'},

/* ---------------------------------------------------------------- 3.9 */
{t:'h2', num:'3.9', text:'Summary'},

{t:'h3', text:'The AM family'},
{t:'p', text:'One message with $W=5$ kHz can be sent on a carrier at $f_c=20$ kHz in four ways.'},
{t:'ol', items:[
 'DSB-SC: $B_T=2W$, all power in the sidebands, a coherent receiver.',
 'Conventional AM: $B_T=2W$, most power in the carrier, an envelope detector.',
 'SSB: $B_T=W$, a coherent receiver with a pilot.',
 'VSB: $B_T=W+f_a$, a gentle filter, a large carrier for television.'
]},
{t:'figrow', n:2, items:[
 {svg:()=>figAmFamily(0), cap:'DSB-SC: two sidebands, $B_T=2W$ (amber bracket).'},
 {svg:()=>figAmFamily(1), cap:'Conventional AM: the same band and a carrier line (violet).'}
]},
{t:'figrow', n:2, items:[
 {svg:()=>figAmFamily(2), cap:'SSB: the upper sideband alone, $B_T=W$.'},
 {svg:()=>figAmFamily(3), cap:'VSB: the upper sideband and a vestige, $B_T=W+f_a$.'}
]},
{t:'box', kind:'ok', hd:'The trade', html:'Bandwidth, power and receiver cost cannot all be small at once. Broadcasting pays in power to keep receivers simple. Point-to-point links pay in receiver cost to save power and bandwidth.'},
{t:'p', text:'For example, a receiver with only a diode and an $RC$ circuit can demodulate conventional AM with $a\\le1$. The envelope $A_c[1+a\\,m_n(t)]$ follows the message only when $1+a\\,m_n(t)\\ge0$.'},

{t:'h3', text:'Quick check'},
{t:'p', text:'Each question needs no calculation on paper. The answer and its reason follow the question.'},
{t:'q', n:'1', text:'DSB-SC bandwidth. A message with $W=8$ kHz is sent by DSB-SC. What band does it occupy?', ans:'$16$ kHz. $B_T=2W=16$ kHz: one sideband each side of $f_c$.'},
{t:'q', n:'2', text:'Efficiency. One tone at $a=0.8$ puts what share of the power in the sidebands?', ans:'$0.24$. $\\eta=a^2/(2+a^2)=0.64/2.64=0.24$.'},
{t:'q', n:'3', text:'Index from the envelope. A tone-modulated envelope swings from $2$ V to $18$ V. What is the index?', ans:'$0.8$. $a=(18-2)/(18+2)=0.8$.'},
{t:'q', n:'4', text:'SSB frequency error. A $2$ kHz tone sent by USB is received with a carrier $100$ Hz too low. At what frequency does it come out?', ans:'$2.1$ kHz. The line at $f_c+2000$ mixed with $f_c-100$ leaves $2100$ Hz.'},
{t:'q', n:'5', text:'VSB filter. For the VSB condition, what is the filter gain at $f_c$?', ans:'Half the passband gain. $H(f_c)+H(-f_c)$ must equal the passband gain, so each term is half of it.'},
{t:'q', n:'6', text:'Image frequency. With $f_{IF}=455$ kHz, where is the image of a receiver tuned to $1500$ kHz?', ans:'$2410$ kHz. $f_c\'=f_c+2f_{IF}=1500+910=2410$ kHz.'},

{t:'h3', text:'Summary of results'},
{t:'table', cap:'Summary of Chapter 3: amplitude modulation.', head:['Question','Result','Anchor'], rows:[
 ['What does multiplying by $\\cos(2\\pi f_ct)$ do to a spectrum?','It moves it to $\\pm f_c$ with half the height: $m(t)\\cos(2\\pi f_ct)\\leftrightarrow\\tfrac12M(f-f_c)+\\tfrac12M(f+f_c)$.','PS CH2.3.2, 3.2.1'],
 ['What are the bandwidth and power of DSB-SC?','$B_T=2W$ and $P_u=A_c^2P_m/2$, for a message of power $P_m$.','PS CH3.2.1'],
 ['What does a phase error do to DSB-SC demodulation?','The output is $\\tfrac{A_c}{2}m(t)\\cos\\phi$. At $\\phi=90^\\circ$ it vanishes.','PS CH3.2.1'],
 ['When can an envelope detector recover conventional AM?','When $a\\le1$, so that $1+a\\,m_n(t)\\ge0$. Then the envelope is $A_c[1+a\\,m_n(t)]$.','PS CH3.2.2'],
 ['What share of the AM power carries the message?','$\\eta=a^2P_{m_n}/(1+a^2P_{m_n})$. For one tone at most $\\tfrac13$, at $a=1$.','PS CH3.2.2'],
 ['How is the index read from the envelope?','$a=(A_{\\max}-A_{\\min})/(A_{\\max}+A_{\\min})$, for a message with $\\min m_n=-1$.','PS CH3.2.2'],
 ['How is an SSB wave written in time?','$u(t)=A_cm(t)\\cos(2\\pi f_ct)\\mp A_c\\hat m(t)\\sin(2\\pi f_ct)$: minus for the USB. $B_T=W$.','PS CH3.2.3'],
 ['What condition must a VSB filter meet?','$H(f-f_c)+H(f+f_c)$ is constant for $|f|\\le W$. The bandwidth is $W+f_a$.','PS CH3.2.4'],
 ['How do real modulators form the product?','A square law, a switch or a ring of diodes makes the product with the carrier. A bandpass filter at $f_c$ keeps it.','PS CH3.3'],
 ['How is the RC of an envelope detector chosen?','$1/f_c\\ll RC\\ll1/W$: slow next to the carrier, fast next to the message.','PS CH3.3'],
 ['What does a phase error do in QCM?','$y_1=\\tfrac{A_c}{2}[m_1\\cos\\phi-m_2\\sin\\phi]$: the other message leaks in as crosstalk.','PS CH3.4.2'],
 ['Where are the oscillator and the image of a superheterodyne?','$f_{LO}=f_c+f_{IF}$ and $f_c\'=f_c+2f_{IF}$. The RF filter needs $B_{RF}<2f_{IF}$.','PS CH3.5']
]},
{t:'box', kind:'ok', hd:'Method', html:'Write the wave, transform it term by term, and read the bandwidth off the spectrum. Find the power from the time average. Check what the receiver needs: a carrier in phase, or only the envelope. Chapter 4 changes the phase or the frequency of the carrier instead.'},

{t:'h3', text:'Projects to try'},
{t:'p', text:'Four optional projects use the chapter on recorded and computed signals. Each gives an aim, what it practises, a few steps and what to look for.'},
{t:'box', kind:'def', hd:'An AM radio in software', html:'Send a recording by conventional AM and receive it with a simulated diode detector.<br><b>Practises:</b> The AM wave $A_c[1+a\\,m_n(t)]\\cos(2\\pi f_ct)$. The envelope detector and the choice of $RC$. Overmodulation, heard and seen.<ol><li>Record a few seconds of speech and normalise it so that $\\max|m_n(t)|=1$.</li><li>Upsample it and modulate a carrier well above the audio band, for three values of $a$ up to $1.5$.</li><li>Pass each wave through a diode and an $RC$ circuit simulated sample by sample.</li><li>Remove the constant, play the output, and plot it against $m_n(t)$.</li></ol><b>Look for:</b> For $a\\le1$ the voice is clean apart from a little ripple. Above $1$ the loud parts break up. A badly chosen $RC$ either buzzes or loses the high notes.'},
{t:'box', kind:'def', hd:'Hear a detuned SSB voice', html:'Send speech by SSB and demodulate it with a carrier that is slightly off.<br><b>Practises:</b> The phase-shift SSB modulator with a Hilbert transform. Coherent demodulation of SSB. A frequency error that shifts every component by the same amount.<ol><li>Build $\\hat m(t)$ of a speech recording with the FFT and form the USB.</li><li>Demodulate it with the exact carrier, then with carriers $50$, $100$ and $200$ Hz too low and too high.</li><li>Listen to each output and plot its spectrum against the original.</li><li>Repeat with a phase error of $90^\\circ$ and no frequency error.</li></ol><b>Look for:</b> The voice moves up or down and sounds unnatural, because its harmonics stop being multiples of one pitch. The phase error changes the waveform but hardly the sound.'},
{t:'box', kind:'def', hd:'Design a VSB filter', html:'Shape a vestigial-sideband filter, test the condition, and see the distortion when it fails.<br><b>Practises:</b> The condition $H(f-f_c)+H(f+f_c)=\\text{constant}$. Odd symmetry about $f_c$ over the vestige. The cost in bandwidth of a wider vestige.<ol><li>Write a filter whose roll-off is two straight pieces over $f_c\\pm f_a$: from $0$ up to $g$ at $f_c$, then from $g$ up to $1$.</li><li>Plot $H(f-f_c)+H(f+f_c)$ for $g=0.5$ and for two other values.</li><li>Filter a DSB-SC wave of a square-wave message, limited to $W$ and with its fundamental below $f_a$, and demodulate it coherently.</li><li>Repeat with a smooth sine-shaped roll-off.</li></ol><b>Look for:</b> With $g=0.5$ the square wave comes back undistorted, only scaled. Other values tilt the low frequencies, and the flat tops sag or bulge.'},
{t:'box', kind:'def', hd:'Two stations and an image', html:'Build a superheterodyne receiver in software and watch an image station get through.<br><b>Practises:</b> The mixer and the choice $f_{LO}=f_c+f_{IF}$. The image frequency $f_c+2f_{IF}$. The separate jobs of the RF and IF filters.<ol><li>Make two AM stations with different tones: one at $f_c$ and one at $f_c+2f_{IF}$.</li><li>Mix the sum with $f_{LO}$ and keep the band at $f_{IF}$ with an IF filter.</li><li>Detect the envelope and look at its spectrum.</li><li>Put an RF filter before the mixer and narrow it step by step.</li></ol><b>Look for:</b> Without the RF filter both tones come out of the detector. As the RF filter narrows below $2f_{IF}$, the image tone fades and only the wanted one stays.'}

/* ---- END OF CHAPTER ---- */
];
})();
