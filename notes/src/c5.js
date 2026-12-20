/* Course notes — Chapter 6, noise in analog communication.

   Chapter 6 carries the teaching slides of Module 6 in their order, one h3 to
   a slide, with the step each slide leaves out written back in. A slide split
   into parts is one h3 here, and a split worked example is one example. Every
   figure below is drawn from the same data as the slide figure it stands for;
   a figure played in frames is shown one panel a frame, and a figure with a
   slider is shown at the value its caption names. */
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
const dB = x => 10*Math.log10(x);
/* a gallery's four figures as two rows of two, each with its caption */
const gallery = figs => [0,2].map(i=>({t:'figrow', n:2, items:figs.slice(i,i+2).map(([svg,cap,short])=>({svg, cap, short}))}));
/* a figure function that reads its frame or its slider from v */
const frameOf = (v, last) => v && v.frame!=null ? Math.round(v.frame) : last;

/* ---- seeded randomness, as in the slides: mulberry32 and Box-Muller ------ */
function rng(seed){ let a = seed>>>0;
  return () => { a = (a + 0x6D2B79F5)>>>0; let t = a;
    t = Math.imul(t ^ (t>>>15), t | 1); t ^= t + Math.imul(t ^ (t>>>7), t | 61);
    return ((t ^ (t>>>14))>>>0)/4294967296; }; }
const MEMO = {};
function gaussians(key, seed, n){
  if(!MEMO[key]){ const r = rng(seed), out = [];
    while(out.length < n){ const u = Math.max(1e-12, r()), v = r(), R = Math.sqrt(-2*Math.log(u));
      out.push(R*Math.cos(TAU*v), R*Math.sin(TAU*v)); }
    MEMO[key] = out.slice(0, n); }
  return MEMO[key]; }
/* a smooth noise record of unit power: K cosines below fmax with Gaussian weights */
function smoothNoise(key, seed, K, fmax){
  if(!MEMO[key]){ const g = gaussians(key+'g', seed, 2*K);
    const f = Array.from({length:K}, (_,k)=>fmax*(k+0.5)/K);
    let p = 0; for(let k=0;k<K;k++) p += (g[2*k]*g[2*k] + g[2*k+1]*g[2*k+1])/2;
    const s = 1/Math.sqrt(p);
    MEMO[key] = t => { let v = 0; for(let k=0;k<K;k++) v += g[2*k]*Math.cos(TAU*f[k]*t) + g[2*k+1]*Math.sin(TAU*f[k]*t); return s*v; }; }
  return MEMO[key]; }

/* ---- the chapter opening: a noisy AM wave, two output noise spectra, and
   the output SNR of DSB-SC and of FM with beta = 5 above its threshold ---- */
function figOpen(){
  P.hOverride = null;
  const nz = smoothNoise('open-n', 501, 40, 30);
  const w = P.Axes(PAN(160, {xr:[0,1],yr:[-2.6,2.6],xlabel:'t\\;(\\text{ms})',ylabel:'r(t)',xticksOverride:[],yticksOverride:[]}));
  w.curve(t=>(1 + 0.6*Math.cos(TAU*3*t))*Math.cos(TAU*40*t) + 0.35*nz(t), {color:C.noise, width:1.2, n:1400});
  w.curve(t=>1 + 0.6*Math.cos(TAU*3*t), {color:C.in, width:2.4, n:300});
  const s = P.Axes(PAN(170, {xr:[-1.2,1.2],yr:[0,1.3],xlabel:'f/W',ylabel:'S_{n_o}(f)',xstep:0.5,yticksOverride:[]}));
  s.curve(f=>Math.abs(f) <= 1 ? 0.45 : NaN, {color:C.mid, width:2.4, n:200});
  s.curve(f=>Math.abs(f) <= 1 ? f*f : NaN, {color:C.out, width:2.6, n:300});
  s.note(-0.3, 0.55, '\\text{PM}', {tex:true, anchor:'middle', color:C.mid, fs:14});
  s.note(0.62, 1.05, '\\text{FM}', {tex:true, anchor:'end', color:C.out, fs:14});
  const g = P.Axes(PAN(190, {xr:[0,40],yr:[-10,60],xlabel:'(S/N)_b\\;(\\text{dB})',ylabel:'(S/N)_o\\;(\\text{dB})',xstep:10,ystep:20}));
  g.curve(x=>x, {color:C.in, width:2.2, n:50});
  g.curve(x=>x < 20.8 ? NaN : x + 15.7, {color:C.out, width:2.6, n:200});
  g.note(39, 22, '\\text{DSB-SC}', {tex:true, anchor:'end', color:C.in, fs:14});
  g.note(22, 52, '\\text{FM},\\ \\beta=5', {tex:true, anchor:'start', color:C.out, fs:14});
  return stack(560, [[w.svg(),160],[s.svg(),170],[g.svg(),190]]);
}

/* ======================================================================
   5.1 noise in baseband and DSB-SC systems
   ====================================================================== */
/* the receiver model: noise-limiting filter, demodulator, lowpass filter */
function figRx(){
  P.hOverride = null;
  return P.blocks({w:560,h:250,items:[
    {t:'text',x:8,y:62,label:'u(t)',tex:true,anchor:'start',fs:17,color:C.in},
    {t:'arrow',x1:52,y1:70,x2:106,y2:70,color:C.in},
    {t:'sum',x:120,y:70},
    {t:'arrow',x1:120,y1:138,x2:120,y2:86,color:C.muted},
    {t:'text',x:120,y:160,label:'n_w(t)',tex:true,anchor:'middle',fs:16,color:C.muted},
    {t:'text',x:120,y:186,label:'\\tfrac{N_0}{2}',tex:true,anchor:'middle',fs:15,color:C.muted},
    {t:'arrow',x1:134,y1:70,x2:168,y2:70,color:C.ink},
    {t:'box',x:168,y:44,w:110,h:52,label:'\\text{BPF}\\ B_T',tex:true,fs:15,color:C.h},
    {t:'arrow',x1:278,y1:70,x2:330,y2:70,label:'r(t)',tex:true,color:C.mid},
    {t:'box',x:330,y:44,w:110,h:52,label:'\\text{demod.}',tex:true,fs:15},
    {t:'arrow',x1:440,y1:70,x2:470,y2:70,color:C.mid},
    {t:'box',x:470,y:44,w:74,h:52,label:'\\text{LPF}\\ W',tex:true,fs:14,color:C.h},
    {t:'arrow',x1:507,y1:96,x2:507,y2:150,color:C.out},
    {t:'text',x:507,y:176,label:'y(t)',tex:true,anchor:'middle',fs:17,color:C.out},
    {t:'text',x:280,y:224,label:'r(t)=u(t)+n_I(t)\\cos 2\\pi f_ct-n_Q(t)\\sin 2\\pi f_ct',tex:true,anchor:'middle',fs:15,color:C.mid}]});
}
/* the baseband system: noise density, message spectrum, lowpass filter of width W */
function figBase(W){
  const a = P.Axes(SZ({xr:[-9,9],yr:[0,1.5],xlabel:'f\\;(\\text{kHz})',ylabel:'S(f)',xstep:3,yticksOverride:[]}));
  a.area(f=>Math.abs(f) < W ? 0.3 : 0, -W, W, {color:C.dec.mid});
  a.curve(f=>0.3, {color:C.noise, width:2, dash:'6 4', n:20});
  a.curve(f=>Math.abs(f) < 4 ? 1.2*(1 - Math.abs(f)/4) : 0, {color:C.in, width:2.4, n:600});
  a.curve(f=>Math.abs(f) < W ? 1 : 0, {color:C.h, width:2, n:1200});
  a.note(-8.6, 0.38, '\\tfrac{N_0}{2}', {tex:true, anchor:'start', color:C.muted, fs:15});
  a.note(0, 0.12, 'N_0W', {tex:true, anchor:'middle', color:C.mid, fs:15});
  a.note(W + 0.2, 1.08, '|H(f)|', {tex:true, anchor:W > 6 ? 'end' : 'start', color:C.h, fs:15});
  return a.svg();
}
/* Example 6.1: the noise density over |f| < 4 kHz, then (S/N)_b against P_T */
function figExBase(part){
  if(!part){
    const a = P.Axes(SZ({xr:[-8,8],yr:[0,2.4],xlabel:'f\\;(\\text{kHz})',ylabel:'S_n(f)\\;(10^{-14}\\,\\text{W/Hz})',xstep:2,yticksOverride:[1,2]}));
    a.area(f=>Math.abs(f) < 4 ? 1 : 0, -4, 4, {color:C.dec.mid});
    a.curve(f=>1, {color:C.noise, width:2, dash:'6 4', n:20});
    a.curve(f=>Math.abs(f) < 4 ? 1 : NaN, {color:C.mid, width:2.6, n:400});
    a.note(0, 0.45, '8\\times10^{-11}\\ \\text{W}', {tex:true, anchor:'middle', color:C.mid, fs:15});
    a.note(-4, 1.25, '-W', {tex:true, anchor:'middle', color:C.muted, fs:14});
    a.note(4, 1.25, 'W', {tex:true, anchor:'middle', color:C.muted, fs:14});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[1,3.5],yr:[10,40],xlabel:'P_T\\;(\\text{W})',ylabel:'(S/N)_b\\;(\\text{dB})',xstep:1,xtickfmt:P.decade,ystep:10}));
  a.curve(x=>10*x - 100 - dB(8e-11), {color:C.out, width:2.6, n:100});
  a.hline(30, {color:C.err, dash:'5 4'});
  a.point(Math.log10(200), dB(250), {color:C.out, r:5});
  a.point(Math.log10(800), 30, {color:C.err, r:5});
  a.note(Math.log10(200) + 0.08, dB(250) - 3.2, '200\\ \\text{W}:\\ 24.0\\ \\text{dB}', {tex:true, anchor:'start', color:C.out, fs:14});
  a.note(Math.log10(800) - 0.1, 33.2, '800\\ \\text{W}:\\ 30\\ \\text{dB}', {tex:true, anchor:'end', color:C.err, fs:14});
  return a.svg();
}
/* the coherent DSB-SC receiver with a local carrier of phase phi */
function figDsbRx(){
  P.hOverride = null;
  return P.blocks({w:560,h:250,items:[
    {t:'text',x:8,y:62,label:'r(t)',tex:true,anchor:'start',fs:17,color:C.mid},
    {t:'arrow',x1:50,y1:70,x2:150,y2:70,color:C.mid},
    {t:'box',x:150,y:48,w:44,h:44,label:'\\times',tex:true,fs:18},
    {t:'arrow',x1:172,y1:150,x2:172,y2:92,color:C.muted},
    {t:'text',x:172,y:176,label:'\\cos(2\\pi f_ct+\\phi)',tex:true,anchor:'middle',fs:15,color:C.muted},
    {t:'arrow',x1:194,y1:70,x2:290,y2:70,color:C.mid},
    {t:'text',x:242,y:24,label:'r(t)\\cos(2\\pi f_ct+\\phi)',tex:true,anchor:'middle',fs:14,color:C.mid},
    {t:'box',x:290,y:44,w:110,h:52,label:'\\text{LPF}\\ W',tex:true,fs:15,color:C.h},
    {t:'arrow',x1:400,y1:70,x2:470,y2:70,color:C.out},
    {t:'text',x:478,y:62,label:'y(t)',tex:true,anchor:'start',fs:17,color:C.out},
    {t:'text',x:280,y:226,label:'r(t)=A_cm(t)\\cos 2\\pi f_ct+n_I(t)\\cos 2\\pi f_ct-n_Q(t)\\sin 2\\pi f_ct',tex:true,anchor:'middle',fs:14,color:C.mid}]});
}
/* the noise of a DSB-SC receiver: f = 0 the band noise, 1 n_I, 2 the output n_I/2 */
function figDsbNoise(f){
  const lab = ['S_n(f)','S_{n_I}(f)','S_{n_o}(f)'][f];
  const a = P.Axes(SZ({xr:[-14,14],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:lab,xstep:4,yticksOverride:[]}));
  if(f === 0){
    const g = u => Math.abs(Math.abs(u) - 10) < 2 ? 0.5 : 0;
    a.area(g, -14, 14, {color:C.dec.mid});
    a.curve(g, {color:C.mid, width:2.4, n:1400});
    a.note(10, 0.58, '\\tfrac{N_0}{2}', {tex:true, anchor:'middle', color:C.mid, fs:15});
    a.note(-10, 0.58, '\\tfrac{N_0}{2}', {tex:true, anchor:'middle', color:C.mid, fs:15});
    a.note(10, 0.2, '2W', {tex:true, anchor:'middle', color:C.muted, fs:14});
  } else {
    const ht = f === 1 ? 1 : 0.25, g = u => Math.abs(u) < 2 ? ht : 0;
    a.area(g, -14, 14, {color:C.dec.mid});
    a.curve(g, {color:f === 1 ? C.mid : C.out, width:2.4, n:1400});
    a.note(2.4, ht + 0.06, f === 1 ? 'N_0' : '\\tfrac{N_0}{4}', {tex:true, anchor:'start', color:f === 1 ? C.mid : C.out, fs:15});
    a.note(0, Math.min(ht, 0.25)/2 - 0.04, 'W', {tex:true, anchor:'middle', color:C.muted, fs:13});
  }
  return a.svg();
}
/* Example 6.2: the message spectrum, the filtered noise and n_I, the output spectra in dB */
function figExDsb(part){
  if(part === 0){
    const a = P.Axes(SZ({xr:[-6,6],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'S_M(f)\\;(10^{-3}\\,\\text{W/Hz})',xstep:2,yticksOverride:[0.5,1]}));
    a.area(f=>Math.max(0, 1 - Math.abs(f)/4), -4, 4, {color:C.dec.in});
    a.curve(f=>Math.max(0, 1 - Math.abs(f)/4), {color:C.in, width:2.6, n:600});
    a.note(0.25, 1.12, 'P_m=4\\ \\text{W}', {tex:true, anchor:'start', color:C.in, fs:15});
    return a.svg();
  }
  if(part === 1){
    const a = P.Axes(SZ({xr:[-14,14],yr:[0,6.2],xlabel:'f\\;(\\text{kHz})',ylabel:'S(f)\\;(10^{-7}\\,\\text{W/Hz})',xstep:4,yticksOverride:[2.5,5]}));
    const bp = u => Math.abs(Math.abs(u) - 10) < 4 ? 2.5 : 0, lp = u => Math.abs(u) < 4 ? 5 : 0;
    a.area(bp, -14, 14, {color:C.dec.h});
    a.curve(bp, {color:C.noise, width:2.4, n:1400});
    a.curve(lp, {color:C.mid, width:2.6, n:1400});
    a.note(10, 2.9, 'S_n', {tex:true, anchor:'middle', color:C.muted, fs:15});
    a.note(4.4, 5.3, 'S_{n_I}=N_0', {tex:true, anchor:'start', color:C.mid, fs:15});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-6,6],yr:[-80,-20],xlabel:'f\\;(\\text{kHz})',ylabel:'S(f)\\;(\\text{dB W/Hz})',xstep:2,ystep:20}));
  a.curve(f=>Math.abs(f) < 3.98 ? dB(2.5e-4*(1 - Math.abs(f)/4)) : NaN, {color:C.out, width:2.6, n:600});
  a.curve(f=>Math.abs(f) < 4 ? dB(1.25e-7) : NaN, {color:C.noise, width:2.6, n:100});
  a.note(0.3, -32, '\\tfrac14S_M(f)', {tex:true, anchor:'start', color:C.out, fs:15});
  a.note(-3.6, -64.5, '\\tfrac{N_0}{4}=1.25\\times10^{-7}', {tex:true, anchor:'start', color:C.muted, fs:15});
  return a.svg();
}
const GAL_DSB = [
  [()=>{ const a=P.Axes(EXO({xr:[1,16],yr:[0,30],xlabel:'W\\;(\\text{kHz})',ylabel:'(S/N)_b\\;(\\text{dB})',xstep:3,yticksOverride:[10,20]}));
    a.curve(w=>dB(1e-9/(1e-14*w*1e3)), {color:C.out, width:2.4, n:300});
    a.point(4, dB(25), {color:C.err, r:5});
    return a.svg(); }, 'A wired intercom receives $P_R=1$ nW of speech over a line with $N_0=10^{-14}$ W/Hz. With $W=4$ kHz, $(S/N)_b=P_R/(N_0W)=25$, or $14.0$ dB (red dot).', 'A wired intercom and its baseband SNR.'],
  [()=>{ const a=P.Axes(EXO({xr:[0,60],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'|M_s(f)|',xstep:10,yticksOverride:[]}));
    a.area(f=>f < 15 ? 1 : 0, 0, 15, {color:C.dec.in});
    a.curve(f=>f < 15 ? 1 : NaN, {color:C.in, width:2.2, n:200});
    a.area(f=>(f > 23 && f < 53) ? 0.5 : 0, 23, 53, {color:C.dec.mid});
    a.curve(f=>(f > 23 && f < 53) ? 0.5 : NaN, {color:C.mid, width:2.2, n:400});
    a.impulse(19, 0.35, {color:C.h, label:false});
    return a.svg(); }, 'FM stereo carries $L-R$ as DSB-SC on a $38$ kHz subcarrier, $(L-R)\\cos(2\\pi\\,38000t)$, between $23$ and $53$ kHz. The $19$ kHz pilot (amber) gives the receiver its coherent carrier.', 'FM stereo: the $L-R$ signal as DSB-SC.'],
  [()=>{ const a=P.Axes(EXO({xr:[0,60],yr:[-7,0.5],xlabel:'\\phi\\;(\\text{degrees})',ylabel:'10\\log_{10}\\cos^2\\phi\\;(\\text{dB})',xstep:15,yticksOverride:[-6,-3]}));
    a.curve(d=>dB(Math.pow(Math.cos(d*Math.PI/180),2)), {color:C.err, width:2.4, n:300});
    a.point(25, dB(Math.pow(Math.cos(25*Math.PI/180),2)), {color:C.err, r:5});
    return a.svg(); }, 'A coherent receiver whose local carrier is $\\phi$ off keeps $\\tfrac12A_cm(t)\\cos\\phi$. A $25^\\circ$ error costs $10\\log_{10}\\cos^2 25^\\circ=-0.85$ dB of output SNR.', 'The SNR cost of a phase error.'],
  [()=>{ const a=P.Axes(EXO({xr:[0,22],yr:[0,2.6],xlabel:'W\\;(\\text{kHz})',ylabel:'N_0W\\;(\\text{nW})',xstep:5,yticksOverride:[1,2]}));
    a.stem([[3.4,0.34],[7,0.7],[10,1.0],[15,1.5],[20,2.0]], {color:C.mid});
    return a.svg(); }, 'Hiss of $N_0=10^{-13}$ W/Hz after an audio filter of width $W$ has power $N_0W$: $0.34$ nW for a $3.4$ kHz telephone band, $2$ nW for $20$ kHz hi-fi.', 'Hiss power against filter width.']
];

/* ======================================================================
   5.2 noise in SSB and conventional AM
   ====================================================================== */
/* an upper-sideband signal and the noise its filter lets through */
function figSsbBand(){
  const a = P.Axes(SZ({xr:[-16,16],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'S(f)',xstep:4,yticksOverride:[]}));
  const nb = u => (Math.abs(u) > 10 && Math.abs(u) < 14) ? 0.3 : 0;
  const sb = u => (Math.abs(u) > 10 && Math.abs(u) < 14) ? 1.05*(1 - (Math.abs(u) - 10)/4) : 0;
  a.area(nb, -16, 16, {color:C.dec.mid});
  a.curve(nb, {color:C.noise, width:2, n:1600});
  a.curve(sb, {color:C.in, width:2.4, n:1600});
  a.note(12, 1.16, '\\text{USB}', {tex:true, anchor:'middle', color:C.in, fs:15});
  a.note(-12, 1.16, '\\text{USB}', {tex:true, anchor:'middle', color:C.in, fs:15});
  a.note(14.3, 0.36, '\\tfrac{N_0}{2}', {tex:true, anchor:'start', color:C.muted, fs:15});
  a.note(9.4, 0.12, 'f_c', {tex:true, anchor:'end', color:C.muted, fs:14});
  return a.svg();
}
/* the noise of an SSB receiver: f = 0 the one-sided band, 1 n_I, 2 the output */
function figSsbNoise(f){
  const lab = ['S_n(f)','S_{n_I}(f)','S_{n_o}(f)'][f];
  const a = P.Axes(SZ({xr:[-16,16],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:lab,xstep:4,yticksOverride:[]}));
  if(f === 0){
    const g = u => (Math.abs(u) > 10 && Math.abs(u) < 14) ? 0.5 : 0;
    a.area(g, -16, 16, {color:C.dec.mid});
    a.curve(g, {color:C.mid, width:2.4, n:1600});
    a.note(12, 0.58, '\\tfrac{N_0}{2}', {tex:true, anchor:'middle', color:C.mid, fs:15});
    a.note(-12, 0.58, '\\tfrac{N_0}{2}', {tex:true, anchor:'middle', color:C.mid, fs:15});
    a.note(12, 0.2, 'W', {tex:true, anchor:'middle', color:C.muted, fs:14});
  } else {
    const ht = f === 1 ? 0.5 : 0.125;
    a.area(u=>Math.abs(u) < 4 ? ht : 0, -16, 16, {color:C.dec.mid});
    if(f === 1){
      a.curve(u=>(u > -4 && u < 0) ? 0.5 : NaN, {color:C.mid, width:2.4, n:400});
      a.curve(u=>(u >= 0 && u < 4) ? 0.5 : NaN, {color:C.mid, width:2.4, dash:'6 4', n:400});
      a.note(4.4, 0.58, '\\tfrac{N_0}{2}', {tex:true, anchor:'start', color:C.mid, fs:15});
    } else {
      a.curve(u=>Math.abs(u) < 4 ? ht : 0, {color:C.out, width:2.4, n:1600});
      a.note(4.4, 0.21, '\\tfrac{N_0}{8}', {tex:true, anchor:'start', color:C.out, fs:15});
    }
  }
  return a.svg();
}
/* the spectrum of conventional AM with the noise in its filter band 2W */
function figAmSpec(){
  const a = P.Axes(SZ({xr:[-16,16],yr:[0,1.5],xlabel:'f\\;(\\text{kHz})',ylabel:'S(f)',xstep:4,yticksOverride:[]}));
  const nb = u => Math.abs(Math.abs(u) - 10) < 4 ? 0.25 : 0;
  a.area(nb, -16, 16, {color:C.dec.mid});
  a.curve(nb, {color:C.noise, width:2, n:1600});
  a.curve(u=>Math.abs(Math.abs(u) - 10) < 4 ? 0.55*(1 - Math.abs(Math.abs(u) - 10)/4) : 0, {color:C.in, width:2.4, n:1600});
  a.impulse(10, 1.25, {color:C.in, label:false}); a.impulse(-10, 1.25, {color:C.in, label:false});
  a.note(10.6, 1.3, '\\text{carrier}', {tex:true, anchor:'start', color:C.in, fs:14});
  a.note(14.3, 0.32, '\\tfrac{N_0}{2}', {tex:true, anchor:'start', color:C.muted, fs:15});
  return a.svg();
}
/* 10 log10 eta against a for a tone, music and speech */
function figAmEta(){
  const a = P.Axes(SZ({xr:[0,1],yr:[-30,0],xlabel:'a',ylabel:'10\\log_{10}\\eta\\;(\\text{dB})',xstep:0.2,ystep:10}));
  [[0.5,C.out,null],[0.2,C.mid,'7 5'],[0.1,C.err,'3 4']].forEach(([p,c,d])=>
    a.curve(x=>x < 0.05 ? NaN : dB(x*x*p/(1 + x*x*p)), {color:c, width:2.4, dash:d, n:300}));
  a.point(0.9, dB(0.081/1.081), {color:C.err, r:5});
  a.note(0.98, dB(0.081/1.081) - 3.2, '-11.3\\ \\text{dB}', {tex:true, anchor:'end', color:C.err, fs:14});
  return a.svg();
}
/* the phasors at the envelope detector: f = 0 a strong carrier, 1 a weak one */
function figAmPhasor(f){
  P.hOverride = null;
  if(f === 0) return P.blocks({w:560,h:300,items:[
    {t:'line',d:'M30 230 H540',color:C.muted},
    {t:'arrow',x1:40,y1:230,x2:400,y2:230,color:C.in},
    {t:'text',x:200,y:262,label:'A_c[1+am_n(t)]',tex:true,anchor:'middle',fs:16,color:C.in},
    {t:'arrow',x1:400,y1:230,x2:470,y2:230,color:C.mid},
    {t:'text',x:436,y:262,label:'n_I',tex:true,anchor:'middle',fs:15,color:C.mid},
    {t:'arrow',x1:470,y1:230,x2:470,y2:180,color:C.mid},
    {t:'text',x:480,y:206,label:'n_Q',tex:true,anchor:'start',fs:15,color:C.mid},
    {t:'arrow',x1:40,y1:230,x2:470,y2:180,color:C.out},
    {t:'text',x:250,y:178,label:'V_r(t)\\approx A_c[1+am_n]+n_I',tex:true,anchor:'middle',fs:15,color:C.out},
    {t:'text',x:280,y:40,label:'\\text{strong carrier: }n_Q\\text{ tilts }V_r\\text{ but hardly changes its length}',tex:true,anchor:'middle',fs:14,color:C.muted}]});
  return P.blocks({w:560,h:300,items:[
    {t:'line',d:'M30 230 H540',color:C.muted},
    {t:'arrow',x1:40,y1:230,x2:110,y2:230,color:C.in},
    {t:'text',x:76,y:262,label:'A_c[1+am_n]',tex:true,anchor:'middle',fs:15,color:C.in},
    {t:'arrow',x1:110,y1:230,x2:420,y2:90,color:C.mid},
    {t:'text',x:300,y:176,label:'V_n(t)',tex:true,anchor:'start',fs:16,color:C.mid},
    {t:'arrow',x1:40,y1:230,x2:420,y2:90,color:C.out},
    {t:'text',x:196,y:132,label:'V_r(t)',tex:true,anchor:'middle',fs:16,color:C.out},
    {t:'text',x:280,y:40,label:'\\text{weak carrier: the length of }V_r\\text{ follows the noise}',tex:true,anchor:'middle',fs:14,color:C.muted}]});
}
/* the envelope-detector output against the message at a baseband SNR of s dB */
function figAmEnvOut(s){
  const am = 0.5, PR = 0.5*(1 + am*am/2), sig = Math.sqrt(2*PR/Math.pow(10, s/10));
  const nI = smoothNoise('env-i', 521, 40, 8), nQ = smoothNoise('env-q', 522, 40, 8);
  const a = P.Axes(SZ({xr:[0,2],yr:[-1.6,3.2],xlabel:'t\\;(\\text{ms})',ylabel:'y(t)',xstep:0.5,yticksOverride:[-1,1,2]}));
  a.curve(t=>Math.hypot(1 + am*Math.cos(TAU*t) + sig*nI(t), sig*nQ(t)) - 1, {color:C.out, width:2, n:900});
  a.curve(t=>am*Math.cos(TAU*t), {color:C.in, width:2.2, dash:'7 5', n:300});
  return a.svg();
}
/* Example 6.3: the message spectrum, (S/N)_o against P_T, the three powers */
function figExPower(part){
  if(part === 0){
    const a = P.Axes(SZ({xr:[-7,7],yr:[0,2],xlabel:'f\\;(\\text{kHz})',ylabel:'S_M(f)\\;(10^{-3}\\,\\text{W/Hz})',xstep:1,yticksOverride:[0.8,1.6]}));
    a.area(f=>1.6*Math.max(0, 1 - Math.abs(f)/5), -5, 5, {color:C.dec.in});
    a.curve(f=>1.6*Math.max(0, 1 - Math.abs(f)/5), {color:C.in, width:2.6, n:600});
    a.note(0.3, 1.75, 'P_M=8\\ \\text{W}', {tex:true, anchor:'start', color:C.in, fs:15});
    return a.svg();
  }
  if(part === 1){
    const eta = 0.32/1.32;
    const a = P.Axes(SZ({xr:[1,3],yr:[25,55],xlabel:'P_T\\;(\\text{W})',ylabel:'(S/N)_o\\;(\\text{dB})',xstep:1,xtickfmt:P.decade,ystep:10}));
    a.curve(x=>20 + 10*x, {color:C.out, width:2.6, n:100});
    a.curve(x=>20 + 10*x + dB(eta), {color:C.h, width:2.4, dash:'7 5', n:100});
    a.hline(40, {color:C.err, dash:'5 4'});
    a.point(2, 40, {color:C.out, r:5});
    a.point(Math.log10(412.5), 40, {color:C.h, r:5});
    a.note(1.95, 43, '100\\ \\text{W}', {tex:true, anchor:'end', color:C.out, fs:14});
    a.note(Math.log10(412.5) + 0.05, 37, '412.5\\ \\text{W}', {tex:true, anchor:'start', color:C.h, fs:14});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[0.4,3.6],yr:[0,500],xlabel:'\\text{system}',ylabel:'P_T\\;(\\text{W})',
    xticksOverride:[1,2,3], xtickfmt:v=>['','DSB-SC','SSB','AM'][v]||'', yticksOverride:[100,200,300,400]}));
  a.stem([[1,100],[2,100]], {color:C.out});
  a.stem([[3,412.5]], {color:C.h});
  a.note(1, 125, '10\\ \\text{kHz}', {tex:true, anchor:'middle', color:C.muted, fs:14});
  a.note(2, 125, '5\\ \\text{kHz}', {tex:true, anchor:'middle', color:C.muted, fs:14});
  a.note(3, 440, '10\\ \\text{kHz}', {tex:true, anchor:'middle', color:C.muted, fs:14});
  return a.svg();
}
const GAL_AM = [
  [()=>{ const a=P.Axes(EXO({xr:[0,1],yr:[-30,0],xlabel:'a',ylabel:'10\\log_{10}\\eta\\;(\\text{dB})',xstep:0.25,ystep:10}));
    a.curve(x=>x < 0.05 ? NaN : dB(0.1*x*x/(1 + 0.1*x*x)), {color:C.err, width:2.4, n:300});
    a.point(0.9, dB(0.081/1.081), {color:C.err, r:5});
    return a.svg(); }, 'Speech on AM radio has $P_{m_n}\\approx0.1$. At $a=0.9$, $\\eta=\\frac{0.081}{1.081}=0.075$: the output SNR sits $11.3$ dB below $(S/N)_b$.'],
  [()=>{ const a=P.Axes(EXO({xr:[-0.5,3.5],yr:[0,1.3],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'|U(f)|',xstep:1,yticksOverride:[]}));
    a.area(f=>(f > 0.3 && f < 2.7) ? 0.3 : 0, -0.5, 3.5, {color:C.dec.mid});
    a.curve(f=>(f > 0.3 && f < 2.7) ? 1 - 0.25*(f - 0.3) : NaN, {color:C.in, width:2.4, n:300});
    return a.svg(); }, 'Short-wave SSB voice fills $0.3$ to $2.7$ kHz above a suppressed carrier, $u=A_cm\\cos2\\pi f_ct-A_c\\hat m\\sin2\\pi f_ct$. Its filter collects noise in $2.4$ kHz only.', 'Short-wave SSB voice.'],
  [()=>{ const a=P.Axes(EXO({xr:[0,4],yr:[0,0.75],xlabel:'v/\\sigma',ylabel:'\\sigma f_V(v)',xstep:1,yticksOverride:[0.2,0.4,0.6]}));
    a.area(u=>u*Math.exp(-u*u/2), 2, 4, {color:C.dec.err});
    a.curve(u=>u*Math.exp(-u*u/2), {color:C.mid, width:2.4, n:400});
    return a.svg(); }, 'Between stations an AM detector outputs the noise envelope $V_n=\\sqrt{n_I^2+n_Q^2}$, Rayleigh: $f_V(v)=\\frac{v}{\\sigma^2}e^{-v^2/2\\sigma^2}$. It passes $2\\sigma$ with probability $e^{-2}=0.135$.', 'The noise envelope of an AM detector between stations.'],
  [()=>{ const a=P.Axes(EXO({xr:[0,0.6],yr:[0,12],xlabel:'P_{m_n}',ylabel:'1/\\eta\\;(\\text{dB})',xstep:0.1,yticksOverride:[4,8]}));
    a.stem([[0.1,dB(11)],[0.2,dB(6)],[0.3,dB(1.3/0.3)],[0.5,dB(3)]], {color:C.h});
    return a.svg(); }, 'At $a=1$ an AM transmitter needs $1/\\eta=(1+P_{m_n})/P_{m_n}$ times the power of DSB-SC for the same output SNR: $4.8$ dB more for a tone, $10.4$ dB for speech.', 'The power cost of conventional AM.']
];

/* ======================================================================
   5.3 noise in angle modulation
   ====================================================================== */
/* the received phasor: f = 0 the carrier and the noise phasor, 1 the noise split */
function figAngleRx(f){
  P.hOverride = null;
  const base = [
    {t:'line',d:'M40 250 H540',color:C.muted},
    {t:'arrow',x1:60,y1:250,x2:417,y2:120,color:C.in},
    {t:'text',x:230,y:214,label:'A_c',tex:true,anchor:'middle',fs:16,color:C.in},
    {t:'text',x:150,y:240,label:'\\phi',tex:true,anchor:'middle',fs:15,color:C.muted},
    {t:'arrow',x1:417,y1:120,x2:448,y2:35,color:C.mid},
    {t:'text',x:426,y:80,label:'V_n',tex:true,anchor:'end',fs:16,color:C.mid}];
  if(f === 0) return P.blocks({w:560,h:290,items:base.concat([
    {t:'arrow',x1:60,y1:250,x2:448,y2:35,color:C.out},
    {t:'text',x:200,y:120,label:'r(t)',tex:true,anchor:'middle',fs:16,color:C.out},
    {t:'text',x:280,y:22,label:'\\text{the noise phasor sits at angle }\\Phi_n',tex:true,anchor:'middle',fs:14,color:C.muted}])});
  return P.blocks({w:560,h:290,items:base.concat([
    {t:'line',d:'M417 120 L471 100',color:C.h,dash:'6 4'},
    {t:'text',x:482,y:144,label:'V_n\\cos(\\Phi_n-\\phi)',tex:true,anchor:'middle',fs:14,color:C.h},
    {t:'line',d:'M471 100 L448 35',color:C.err,dash:'6 4'},
    {t:'text',x:300,y:22,label:'V_n\\sin(\\Phi_n-\\phi)\\text{ turns the phase}',tex:true,anchor:'middle',fs:14,color:C.err}])});
}
/* the noise at the phase detector: f = 0 the band, 1 n_I, 2 the phase noise Y_n */
function figAngleBand(f){
  const lab = ['S_n(f)','S_{n_I}(f)','S_{Y_n}(f)'][f];
  const a = P.Axes(SZ({xr:[-16,16],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:lab,xstep:4,yticksOverride:[]}));
  if(f === 0){
    const g = u => Math.abs(Math.abs(u) - 10) < 4 ? 0.5 : 0;
    a.area(g, -16, 16, {color:C.dec.mid});
    a.curve(g, {color:C.mid, width:2.4, n:1600});
    a.note(10, 0.58, '\\tfrac{N_0}{2}', {tex:true, anchor:'middle', color:C.mid, fs:15});
    a.note(-10, 0.58, '\\tfrac{N_0}{2}', {tex:true, anchor:'middle', color:C.mid, fs:15});
    a.note(10, 0.22, 'B_c', {tex:true, anchor:'middle', color:C.muted, fs:14});
    return a.svg();
  }
  const ht = f === 1 ? 1 : 0.7, col = f === 1 ? C.mid : C.out;
  a.area(u=>Math.abs(u) < 4 ? ht : 0, -16, 16, {color:f === 1 ? C.dec.mid : C.dec.out});
  a.curve(u=>Math.abs(u) < 4 ? ht : 0, {color:col, width:2.4, n:1600});
  a.note(4.4, ht + 0.08, f === 1 ? 'N_0' : '\\tfrac{N_0}{A_c^2}', {tex:true, anchor:'start', color:col, fs:15});
  a.note(0, 0.22, '|f|<\\tfrac{B_c}{2}', {tex:true, anchor:'middle', color:C.muted, fs:14});
  return a.svg();
}
/* demodulated noise on |f| < Bc/2 = 6 kHz with the filter |f| < W = 2 kHz: f = 0 PM, 1 FM */
function figFmPsd(f){
  const a = P.Axes(SZ({xr:[-7,7],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:f ? 'S_{n_o}(f)\\;(36N_0/A_c^2)' : 'S_{n_o}(f)\\;(N_0/A_c^2)',xstep:2,yticksOverride:f ? [0.5,1] : [1]}));
  const g = f ? (u=>Math.abs(u) < 6 ? u*u/36 : 0) : (u=>Math.abs(u) < 6 ? 1 : 0);
  a.area(u=>Math.abs(u) < 2 ? g(u) : 0, -2, 2, {color:C.dec.out});
  a.curve(g, {color:f ? C.err : C.mid, width:2.4, n:1600});
  a.vline(-2, {color:C.h, dash:'6 4'}); a.vline(2, {color:C.h, dash:'6 4'});
  a.note(2.2, 1.18, 'W', {tex:true, anchor:'start', color:C.h, fs:15});
  a.note(6.2, 1.08, '\\tfrac{B_c}{2}', {tex:true, anchor:'start', color:C.muted, fs:14});
  return a.svg();
}
/* FM output noise over |f| < W, W in kHz, in units of N0/Ac^2 times kHz^2 */
function figFmPower(W){
  const a = P.Axes(SZ({xr:[-5.5,5.5],yr:[0,28],xlabel:'f\\;(\\text{kHz})',ylabel:'S_{n_o}(f)\\;(N_0/A_c^2\\cdot\\text{kHz}^2)',xstep:1,yticksOverride:[5,10,15,20,25]}));
  a.area(u=>Math.abs(u) < W ? u*u : 0, -W, W, {color:C.dec.err});
  a.curve(u=>Math.abs(u) < W ? u*u : NaN, {color:C.err, width:2.6, n:900});
  a.curve(u=>Math.abs(u) <= 5.5 ? u*u : NaN, {color:C.err, width:1.2, dash:'4 4', n:600});
  a.note(0, 22, '\\text{area}=\\tfrac{2}{3}W^3='+(2*W*W*W/3).toFixed(1), {tex:true, anchor:'middle', color:C.err, fs:15});
  return a.svg();
}
/* the gain over baseband for a tone: FM, PM, DSB-SC and AM at a = 1 */
function figFmGain(){
  const a = P.Axes(SZ({xr:[0,8],yr:[-10,25],xlabel:'\\beta',ylabel:'(S/N)_o/(S/N)_b\\;(\\text{dB})',xstep:1,ystep:5}));
  a.curve(b=>b < 0.2 ? NaN : dB(1.5*b*b), {color:C.out, width:2.6, n:300});
  a.curve(b=>b < 0.2 ? NaN : dB(0.5*b*b), {color:C.mid, width:2.4, dash:'7 5', n:300});
  a.hline(0, {color:C.in, dash:'4 4'});
  a.hline(dB(1/3), {color:C.h, dash:'2 4'});
  a.point(5, dB(37.5), {color:C.out, r:5});
  a.note(4.8, dB(37.5) + 2.4, '15.7\\ \\text{dB}', {tex:true, anchor:'end', color:C.out, fs:14});
  a.note(7.9, 1.2, '\\text{DSB-SC}', {tex:true, anchor:'end', color:C.in, fs:13});
  a.note(7.9, dB(1/3) - 2.6, '\\text{AM},\\ a=1', {tex:true, anchor:'end', color:C.h, fs:13});
  return a.svg();
}
/* the FM gain against the bandwidth ratio Omega = Bc/W for a tone */
function figBwTrade(){
  const a = P.Axes(SZ({xr:[0,22],yr:[-10,30],xlabel:'\\Omega=B_c/W',ylabel:'(S/N)_o/(S/N)_b\\;(\\text{dB})',xstep:4,ystep:10}));
  a.curve(o=>o < 2.5 ? NaN : dB(1.5*Math.pow(o/2 - 1, 2)), {color:C.out, width:2.6, n:300});
  a.curve(o=>o < 4 ? NaN : dB(0.375*o*o), {color:C.out, width:1.4, dash:'5 4', n:300});
  a.point(1, 0, {color:C.in, r:5}); a.point(2, 0, {color:C.in, r:5});
  a.point(12, dB(37.5), {color:C.out, r:5});
  a.note(0.3, 5, '\\text{SSB, DSB-SC}', {tex:true, anchor:'start', color:C.in, fs:13});
  a.note(12.6, dB(37.5) - 3, '\\beta=5', {tex:true, anchor:'start', color:C.out, fs:14});
  return a.svg();
}
/* Example 6.4: the gains against beta, then (S/N)_o against P_T */
function figExFm(part){
  if(part === 0){
    const a = P.Axes(SZ({xr:[0,6],yr:[-10,20],xlabel:'\\beta',ylabel:'(S/N)_o/(S/N)_b\\;(\\text{dB})',xstep:1,ystep:5}));
    a.curve(b=>b < 0.2 ? NaN : dB(1.5*b*b), {color:C.out, width:2.6, n:300});
    a.curve(b=>b < 0.2 ? NaN : dB(0.5*b*b), {color:C.mid, width:2.4, dash:'7 5', n:300});
    a.vline(4, {color:C.muted, dash:'4 4'});
    a.point(4, dB(24), {color:C.out, r:5}); a.point(4, dB(8), {color:C.mid, r:5});
    a.note(3.85, dB(24) + 1.6, '13.8\\ \\text{dB}', {tex:true, anchor:'end', color:C.out, fs:14});
    a.note(4.15, dB(8) - 2, '9.0\\ \\text{dB}', {tex:true, anchor:'start', color:C.mid, fs:14});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[0,2],yr:[35,65],xlabel:'P_T\\;(\\text{W})',ylabel:'(S/N)_o\\;(\\text{dB})',xstep:1,xtickfmt:P.decade,ystep:10}));
  a.curve(x=>dB(12000) + 10*x, {color:C.out, width:2.6, n:100});
  a.curve(x=>dB(4000) + 10*x, {color:C.mid, width:2.4, dash:'7 5', n:100});
  a.hline(50, {color:C.err, dash:'5 4'});
  a.point(Math.log10(25/3), 50, {color:C.out, r:5});
  a.point(Math.log10(25), 50, {color:C.mid, r:5});
  a.note(Math.log10(25/3) - 0.05, 53, '8.33\\ \\text{W}', {tex:true, anchor:'end', color:C.out, fs:14});
  a.note(Math.log10(25) + 0.05, 47, '25\\ \\text{W}', {tex:true, anchor:'start', color:C.mid, fs:14});
  return a.svg();
}
const GAL_FM = [
  [()=>{ const a=P.Axes(EXO({xr:[0,15],yr:[-40,5],xlabel:'f\\;(\\text{kHz})',ylabel:'10\\log_{10}(f/W)^2\\;(\\text{dB})',xstep:3,ystep:10}));
    a.curve(f=>f < 0.3 ? NaN : dB(f*f/225), {color:C.err, width:2.4, n:300});
    return a.svg(); }, 'FM radio has $W=15$ kHz. Its output noise $N_0f^2/A_c^2$ is $34$ dB lower at $0.3$ kHz than at $15$ kHz, so the hiss sits in the treble.'],
  [()=>{ const a=P.Axes(EXO({xr:[0,6],yr:[-10,15],xlabel:'\\beta',ylabel:'3\\beta^2P_{m_n}\\;(\\text{dB})',xstep:1,ystep:5}));
    a.curve(b=>b < 0.3 ? NaN : dB(0.3*b*b), {color:C.out, width:2.4, n:300});
    a.point(2.5/3, dB(0.3*25/36), {color:C.err, r:5}); a.point(5, dB(7.5), {color:C.out, r:5});
    return a.svg(); }, 'Speech ($P_{m_n}=0.1$) on two-way radio uses $\\Delta f=2.5$ kHz, $W=3$ kHz, $\\beta=0.83$: a loss of $6.8$ dB (red). Broadcast FM, $\\beta=5$, gains $8.8$ dB.', 'FM gain for speech on two-way and broadcast radio.'],
  [()=>{ const a=P.Axes(EXO({xr:[0.4,4.6],yr:[0,14],xlabel:'\\text{system}',ylabel:'\\Omega=B_T/W',xticksOverride:[1,2,3,4],xtickfmt:v=>['','SSB','AM','radio','FM'][v]||'',yticksOverride:[4,8,12]}));
    a.stem([[1,1],[2,2],[3,11/3],[4,12]], {color:C.h});
    return a.svg(); }, 'Bandwidth over message bandwidth: SSB $1$, AM $2$, two-way FM $2(0.83+1)=3.7$, broadcast FM $2(5+1)=12$. FM buys its gain with $\\Omega$.', 'Bandwidth over message bandwidth for each system.'],
  [()=>{ const a=P.Axes(EXO({xr:[20,50],yr:[0,70],xlabel:'(S/N)_b\\;(\\text{dB})',ylabel:'(S/N)_o\\;(\\text{dB})',xstep:10,ystep:20}));
    a.curve(x=>x + dB(37.5), {color:C.out, width:2.4, n:100});
    a.curve(x=>x + dB(1/3), {color:C.h, width:2.4, dash:'7 5', n:100});
    return a.svg(); }, 'A tone at the same received power: FM with $\\beta=5$ gives $(S/N)_o=37.5(S/N)_b$, AM with $a=1$ gives $\\tfrac13(S/N)_b$. FM is $20.5$ dB ahead.', 'FM and AM at the same received power.']
];

/* ======================================================================
   5.4 threshold, pre-emphasis and de-emphasis
   ====================================================================== */
const preGain = x => x*x*x/(3*(x - Math.atan(x)));
/* (S/N)_o against (S/N)_b for a tone with beta = 3 and 6, dotted below threshold */
function figThreshold(){
  const a = P.Axes(SZ({xr:[10,35],yr:[10,60],xlabel:'(S/N)_b\\;(\\text{dB})',ylabel:'(S/N)_o\\;(\\text{dB})',xstep:5,ystep:10}));
  [[3,C.mid,'7 5'],[6,C.out,null]].forEach(([b,c,d])=>{
    const g = dB(1.5*b*b), th = dB(20*(b+1));
    a.curve(x=>x >= th ? x + g : NaN, {color:c, width:2.6, dash:d, n:300});
    a.curve(x=>x < th ? x + g : NaN, {color:c, width:1.4, dash:'2 4', n:300});
    a.point(th, th + g, {color:C.err, r:5});
  });
  a.note(dB(80) + 0.6, dB(80) + dB(13.5) - 3.2, '\\beta=3', {tex:true, anchor:'start', color:C.mid, fs:14});
  a.note(dB(140) - 0.6, dB(140) + dB(54) + 2, '\\beta=6', {tex:true, anchor:'end', color:C.out, fs:14});
  return a.svg();
}
/* the output SNR at threshold for a tone, 30 beta^2 (beta+1), in dB */
function figThreshDesign(){
  const a = P.Axes(SZ({xr:[0,8],yr:[10,50],xlabel:'\\beta',ylabel:'(S/N)_{o,\\text{th}}\\;(\\text{dB})',xstep:1,ystep:10}));
  a.curve(b=>b < 0.4 ? NaN : dB(30*b*b*(b+1)), {color:C.out, width:2.6, n:300});
  a.point(4, dB(2400), {color:C.err, r:5});
  a.note(3.8, dB(2400) + 2.2, '33.8\\ \\text{dB}', {tex:true, anchor:'end', color:C.err, fs:14});
  return a.svg();
}
/* Example 6.5: SNR at threshold against beta, then P_T against beta */
function figExThresh(part){
  if(part === 0){
    const a = P.Axes(SZ({xr:[0,10],yr:[10,50],xlabel:'\\beta',ylabel:'(S/N)_{o,\\text{th}}\\;(\\text{dB})',xstep:2,ystep:10}));
    a.curve(b=>b < 0.4 ? NaN : dB(15*b*b*(b+1)), {color:C.out, width:2.6, n:300});
    a.hline(40, {color:C.err, dash:'5 4'});
    a.vline(6, {color:C.h, dash:'6 4'});
    a.point(6, dB(15*36*7), {color:C.h, r:5});
    a.note(6.2, 17, '\\beta\\le6', {tex:true, anchor:'start', color:C.h, fs:14});
    return a.svg();
  }
  const PT = b => 0.05*Math.max(20*(b + 1), 1e4/(0.75*b*b));
  const a = P.Axes(SZ({xr:[4,12],yr:[0,50],xlabel:'\\beta',ylabel:'P_T\\;(\\text{W})',xstep:2,ystep:10}));
  a.curve(PT, {color:C.out, width:2.6, n:400});
  a.vline(6, {color:C.h, dash:'6 4'});
  a.point(6, 0.05*1e4/27, {color:C.h, r:5}); a.point(8.415, 0.05*20*9.415, {color:C.out, r:5});
  a.note(6.2, 23, '18.5\\ \\text{W}', {tex:true, anchor:'start', color:C.h, fs:14});
  a.note(8.6, 15, '9.4\\ \\text{W}', {tex:true, anchor:'start', color:C.out, fs:14});
  return a.svg();
}
/* pre-emphasis, W = 15 kHz, f0 = 2.122 kHz (75 us): f = 0 the problem, 1 the filters, 2 the result */
function figPreemph(f){
  const f0 = 1e3/(TAU*75);
  if(f === 1){
    const a = P.Axes(SZ({xr:[0,15],yr:[-20,20],xlabel:'f\\;(\\text{kHz})',ylabel:'|H(f)|^2\\;(\\text{dB})',xstep:3,ystep:10}));
    a.curve(x=>dB(1 + x*x/(f0*f0)), {color:C.h, width:2.6, n:300});
    a.curve(x=>-dB(1 + x*x/(f0*f0)), {color:C.out, width:2.6, dash:'7 5', n:300});
    a.vline(f0, {color:C.muted, dash:'4 4'});
    a.note(f0 + 0.3, -16, 'f_0', {tex:true, anchor:'start', color:C.muted, fs:15});
    a.note(14.6, 13.5, '|H_p|^2', {tex:true, anchor:'end', color:C.h, fs:15});
    a.note(14.6, -12, '|H_d|^2', {tex:true, anchor:'end', color:C.out, fs:15});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[0,15],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'S(f)\\;(\\text{relative})',xstep:3,yticksOverride:[]}));
  a.curve(x=>x*x/225, {color:C.err, width:2.4, dash:f === 2 ? '7 5' : null, n:300});
  if(f === 0){
    a.curve(x=>1/(1 + x*x/4), {color:C.in, width:2.6, n:300});
    a.note(5, 0.5, 'S_M(f)', {tex:true, anchor:'start', color:C.in, fs:15});
  } else {
    a.area(x=>x*x/(1 + x*x/(f0*f0))/225, 0, 15, {color:C.dec.out});
    a.curve(x=>x*x/(1 + x*x/(f0*f0))/225, {color:C.out, width:2.6, n:300});
    a.note(9, 0.09, '\\frac{N_0f^2/A_c^2}{1+f^2/f_0^2}', {tex:true, anchor:'start', color:C.out, fs:14});
  }
  a.note(12.4, 1.05, '\\frac{N_0f^2}{A_c^2}', {tex:true, anchor:'end', color:C.err, fs:15});
  return a.svg();
}
/* the noise reduction of de-emphasis against W/f0, with 75 us and 50 us marked */
function figPreGain(){
  const a = P.Axes(SZ({xr:[0,8],yr:[0,16],xlabel:'W/f_0',ylabel:'\\text{noise reduction}\\;(\\text{dB})',xstep:1,ystep:4}));
  a.curve(x=>x < 0.05 ? NaN : dB(preGain(x)), {color:C.out, width:2.6, n:300});
  const x75 = 15e3*TAU*75e-6, x50 = 15e3*TAU*50e-6;
  a.point(x75, dB(preGain(x75)), {color:C.err, r:5}); a.point(x50, dB(preGain(x50)), {color:C.h, r:5});
  a.note(x75 - 0.15, dB(preGain(x75)) + 1.4, '75\\ \\mu\\text{s}', {tex:true, anchor:'end', color:C.err, fs:14});
  a.note(x50 + 0.15, dB(preGain(x50)) - 1.6, '50\\ \\mu\\text{s}', {tex:true, anchor:'start', color:C.h, fs:14});
  return a.svg();
}
/* Example 6.6: the noise with and without de-emphasis, then the SNR budget */
function figExPre(part){
  const f0 = 1e3/(TAU*50);
  if(part === 0){
    const a = P.Axes(SZ({xr:[0,15],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'S_{n_o}(f)\\;(\\text{relative})',xstep:3,yticksOverride:[]}));
    a.area(x=>x*x/(1 + x*x/(f0*f0))/225, 0, 15, {color:C.dec.out});
    a.curve(x=>x*x/225, {color:C.err, width:2.4, dash:'7 5', n:300});
    a.curve(x=>x*x/(1 + x*x/(f0*f0))/225, {color:C.out, width:2.6, n:300});
    a.vline(f0, {color:C.muted, dash:'4 4'});
    a.note(f0 + 0.3, 0.9, 'f_0=3.18\\ \\text{kHz}', {tex:true, anchor:'start', color:C.muted, fs:14});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[0.4,3.6],yr:[0,55],xlabel:'\\text{stage}',ylabel:'(S/N)\\;(\\text{dB})',
    xticksOverride:[1,2,3], xtickfmt:v=>['','baseband','FM','de-emphasis'][v]||'', yticksOverride:[10,20,30,40,50]}));
  a.stem([[1,25]], {color:C.in}); a.stem([[2,25 + dB(24)]], {color:C.mid}); a.stem([[3,25 + dB(24) + dB(preGain(15/f0))]], {color:C.out});
  a.note(1, 28, '25.0', {tex:true, anchor:'middle', color:C.in, fs:14});
  a.note(2, 25 + dB(24) + 3, '38.8', {tex:true, anchor:'middle', color:C.mid, fs:14});
  a.note(3, 25 + dB(24) + dB(preGain(15/f0)) + 3, '49.0', {tex:true, anchor:'middle', color:C.out, fs:14});
  return a.svg();
}
const GAL_PRE = [
  [()=>{ const a=P.Axes(EXO({xr:[0,15],yr:[0,20],xlabel:'f\\;(\\text{kHz})',ylabel:'|H_p(f)|^2\\;(\\text{dB})',xstep:3,ystep:5}));
    a.curve(x=>dB(1 + Math.pow(x*TAU*75e-3, 2)), {color:C.h, width:2.4, n:300});
    a.curve(x=>dB(1 + Math.pow(x*TAU*50e-3, 2)), {color:C.h, width:2.2, dash:'7 5', n:300});
    return a.svg(); }, 'FM stations boost the treble with $|H_p|^2=1+(2\\pi f\\tau)^2$: $\\tau=75$ $\\mu$s in the Americas (solid), $50$ $\\mu$s in Europe (dashed). At $15$ kHz: $17.1$ and $13.7$ dB.', 'Pre-emphasis in FM broadcasting.'],
  [()=>{ const a=P.Axes(EXO({xr:[0,10],yr:[0,3.2],xlabel:'t\\;(\\text{ms})',ylabel:'y(t)\\;(\\text{relative})',xstep:2,yticksOverride:[]}));
    const n = smoothNoise('click', 541, 30, 3);
    a.curve(t=>1.6 + 0.18*n(t) + 1.3*Math.exp(-Math.pow((t - 3.1)/0.06, 2)) - 1.3*Math.exp(-Math.pow((t - 7.4)/0.06, 2)), {color:C.out, width:1.8, n:1500});
    return a.svg(); }, 'A weak FM station sounds of clicks. Each time the noise phasor circles the origin, the phase jumps by $2\\pi$ and the discriminator puts out a spike.'],
  [()=>{ const a=P.Axes(EXO({xr:[0.4,6.6],yr:[0,24],xlabel:'\\beta',ylabel:'(S/N)_{b,\\text{th}}\\;(\\text{dB})',xstep:1,yticksOverride:[8,16]}));
    a.stem([1,2,3,4,5,6].map(b=>[b, dB(20*(b + 1))]), {color:C.err});
    return a.svg(); }, 'The threshold $(S/N)_{b,\\text{th}}=20(\\beta+1)$ rises slowly with the index: $16.0$ dB at $\\beta=1$, $20.8$ dB at $\\beta=5$, the broadcast value.', 'The FM threshold against the index.'],
  [()=>{ const a=P.Axes(EXO({xr:[0,8],yr:[0,16],xlabel:'W/f_0',ylabel:'\\text{reduction}\\;(\\text{dB})',xstep:2,ystep:4}));
    a.curve(x=>x < 0.05 ? NaN : dB(preGain(x)), {color:C.out, width:2.4, n:300});
    const x75 = 15e3*TAU*75e-6; a.point(x75, dB(preGain(x75)), {color:C.err, r:5});
    return a.svg(); }, 'De-emphasis cuts the output noise by $\\frac{(W/f_0)^3}{3[W/f_0-\\arctan(W/f_0)]}$. Broadcast FM, $W/f_0=7.07$, gains $13.2$ dB (red).', 'The noise reduction of broadcast de-emphasis.']
];

/* ======================================================================
   5.5 comparison of analog modulation systems
   ====================================================================== */
/* B_T/W of each system as stems */
function figCmpBw(){
  const a = P.Axes(SZ({xr:[0.4,5.6],yr:[0,14],xlabel:'\\text{system}',ylabel:'B_T/W',
    xticksOverride:[1,2,3,4,5], xtickfmt:v=>['','SSB','DSB-SC','AM','FM 2','FM 5'][v]||'', yticksOverride:[2,4,6,8,10,12]}));
  a.stem([[1,1]], {color:C.out}); a.stem([[2,2],[3,2]], {color:C.in}); a.stem([[4,6],[5,12]], {color:C.mid});
  a.note(4, 7.2, '2(\\beta+1)', {tex:true, anchor:'middle', color:C.mid, fs:14});
  return a.svg();
}
/* (S/N)_o against (S/N)_b for a tone: SSB and DSB-SC, AM at a = 1, FM with beta = 2 and 5 */
function figCmpSnr(){
  const a = P.Axes(SZ({xr:[0,40],yr:[-10,60],xlabel:'(S/N)_b\\;(\\text{dB})',ylabel:'(S/N)_o\\;(\\text{dB})',xstep:10,ystep:20}));
  a.curve(x=>x, {color:C.in, width:2.4, n:100});
  a.curve(x=>x + dB(1/3), {color:C.h, width:2.4, dash:'7 5', n:100});
  [[2,C.mid],[5,C.out]].forEach(([b,c])=>{
    const g = dB(1.5*b*b), th = dB(20*(b+1));
    a.curve(x=>x >= th ? x + g : NaN, {color:c, width:2.6, n:300});
    a.curve(x=>x < th ? x + g : NaN, {color:c, width:1.4, dash:'2 4', n:300});
  });
  a.note(39, 6, '\\text{SSB, DSB-SC}', {tex:true, anchor:'end', color:C.in, fs:13});
  a.note(39, 26, '\\text{AM}', {tex:true, anchor:'end', color:C.h, fs:13});
  a.note(1, 46, '\\beta=2', {tex:true, anchor:'start', color:C.mid, fs:13});
  a.note(1, 54, '\\beta=5', {tex:true, anchor:'start', color:C.out, fs:13});
  return a.svg();
}
/* the three detectors as block diagrams */
function figCmpImpl(){
  P.hOverride = null;
  const row = (y, boxes, lab) => boxes.map((b,i)=>({t:'box',x:110 + i*150,y:y,w:120,h:44,label:b,tex:true}))
    .concat(boxes.slice(1).map((b,i)=>({t:'arrow',x1:230 + i*150,y1:y + 22,x2:260 + i*150,y2:y + 22})))
    .concat([{t:'arrow',x1:60,y1:y + 22,x2:110,y2:y + 22},
             {t:'arrow',x1:110 + boxes.length*150 - 30,y1:y + 22,x2:110 + boxes.length*150,y2:y + 22},
             {t:'text',x:20,y:y + 28,label:lab,tex:true,anchor:'start',fs:14,color:C.muted}]);
  return P.blocks({w:620,h:330,items:[].concat(
    row(30, ['\\text{diode}','RC'], '\\text{AM}'),
    row(130, ['\\times','\\text{LPF}'], '\\text{DSB}'),
    [{t:'box',x:110,y:200,w:120,h:40,label:'\\text{PLL}',tex:true},
     {t:'arrow',x1:170,y1:200,x2:170,y2:174}],
    row(260, ['\\text{limiter}','\\tfrac{1}{2\\pi}\\tfrac{d\\theta}{dt}','\\text{LPF}'], '\\text{FM}'))});
}
/* Example 6.7: the three output SNRs, then FM against beta at (S/N)_b = 3125 */
function figExCmp(part){
  const snrb = 3125;
  if(part === 0){
    const eta = 0.162/1.162;
    const a = P.Axes(SZ({xr:[0.4,3.6],yr:[0,55],xlabel:'\\text{system}',ylabel:'(S/N)_o\\;(\\text{dB})',
      xticksOverride:[1,2,3], xtickfmt:v=>['','AM','SSB','FM'][v]||'', yticksOverride:[10,20,30,40,50]}));
    a.stem([[1,dB(eta*snrb)]], {color:C.h}); a.stem([[2,dB(snrb)]], {color:C.in}); a.stem([[3,dB(25.35*snrb)]], {color:C.out});
    a.note(1, dB(eta*snrb) + 3, '26.4', {tex:true, anchor:'middle', color:C.h, fs:14});
    a.note(2, dB(snrb) + 3, '34.9', {tex:true, anchor:'middle', color:C.in, fs:14});
    a.note(3, dB(25.35*snrb) + 3, '49.0', {tex:true, anchor:'middle', color:C.out, fs:14});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[0,10],yr:[20,60],xlabel:'\\beta',ylabel:'(S/N)_o\\;(\\text{dB})',xstep:2,ystep:10}));
  const bth = snrb/20 - 1;
  a.curve(b=>b < 0.3 ? NaN : (b <= bth ? dB(0.6*b*b*snrb) : NaN), {color:C.out, width:2.6, n:300});
  a.vline(6.5, {color:C.h, dash:'6 4'});
  a.point(6.5, dB(25.35*snrb), {color:C.err, r:5});
  a.note(6.7, 25, '\\beta\\le6.5', {tex:true, anchor:'start', color:C.h, fs:14});
  return a.svg();
}
const GAL_CMP = [
  [()=>{ const a=P.Axes(EXO({xr:[0.4,3.6],yr:[0,220],xlabel:'\\text{service}',ylabel:'B_T\\;(\\text{kHz})',xticksOverride:[1,2,3],xtickfmt:v=>['','SSB voice','AM radio','FM radio'][v]||'',yticksOverride:[100,200]}));
    a.stem([[1,2.4],[2,10],[3,180]], {color:C.h});
    return a.svg(); }, 'Bandwidth in use: SSB voice $2.4$ kHz, AM radio $2W=10$ kHz, FM radio $2(\\beta+1)W=2(6)(15)=180$ kHz inside its $200$ kHz channel.', 'Bandwidth in use by SSB, AM and FM radio.'],
  [()=>{ const a=P.Axes(EXO({xr:[0.4,3.6],yr:[0,24],xlabel:'\\text{system}',ylabel:'P_T/P_{T,\\text{FM}}\\;(\\text{dB})',xticksOverride:[1,2,3],xtickfmt:v=>['','FM','SSB','AM'][v]||'',yticksOverride:[5,10,15,20]}));
    a.stem([[2,dB(7.5)]], {color:C.in}); a.stem([[3,dB(7.5) + dB(1.081/0.081)]], {color:C.h}); a.point(1, 0, {color:C.out, r:5});
    return a.svg(); }, 'Speech, $P_{m_n}=0.1$, at the same output SNR. Against FM with $\\beta=5$, SSB needs $8.8$ dB more power and AM with $a=0.9$ needs $20.0$ dB more.'],
  [()=>{ const a=P.Axes(EXO({xr:[0,40],yr:[-10,60],xlabel:'(S/N)_b\\;(\\text{dB})',ylabel:'(S/N)_o\\;(\\text{dB})',xstep:10,ystep:20}));
    a.curve(x=>x + dB(1/3), {color:C.h, width:2.2, dash:'7 5', n:100});
    a.curve(x=>x >= dB(120) ? x + dB(37.5) : NaN, {color:C.out, width:2.4, n:300});
    a.curve(x=>x < dB(120) ? x + dB(37.5) : NaN, {color:C.out, width:1.2, dash:'2 4', n:300});
    return a.svg(); }, 'A tone by AM ($a=1$, dashed) and by FM ($\\beta=5$). Above $20.8$ dB FM is $20.5$ dB ahead. Below its threshold (dotted) FM breaks down first.'],
  [()=>{ const a=P.Axes(EXO({xr:[0.4,4.6],yr:[0,1.2],xlabel:'\\text{system}',ylabel:'W/B_T',xticksOverride:[1,2,3,4],xtickfmt:v=>['','SSB','DSB','AM','FM'][v]||'',yticksOverride:[0.5,1]}));
    a.stem([[1,1],[2,0.5],[3,0.5],[4,1/12]], {color:C.mid});
    return a.svg(); }, 'Bandwidth efficiency $W/B_T$: SSB $1$, DSB-SC and AM $0.5$, FM with $\\beta=5$ only $1/12=0.083$. FM spends bandwidth to save power.', 'Bandwidth efficiency of each system.']
];

/* ======================================================================
   5.6 thermal noise, noise figure and transmission loss
   ====================================================================== */
const KB = 1.380649e-23, HP = 6.62607015e-34;
/* the thermal noise PSD over its flat value, x/(e^x - 1), x = h f/(k T), at 290 K and 30 K */
function figThermal(){
  const a = P.Axes(SZ({xr:[9,14],yr:[0,1.25],xlabel:'f\\;(\\text{Hz})',ylabel:'S_R(f)/(2RkT)',xstep:1,xtickfmt:P.decade,yticksOverride:[0.5,1]}));
  [[290,C.in,null],[30,C.mid,'7 5']].forEach(([T,c,d])=>
    a.curve(u=>{ const x = HP*Math.pow(10,u)/(KB*T); return x/Math.expm1(x); }, {color:c, width:2.6, dash:d, n:400}));
  a.vline(Math.log10(KB*290/HP), {color:C.muted, dash:'4 4'});
  a.note(Math.log10(KB*290/HP) + 0.08, 1.12, '\\tfrac{kT}{h}=6\\ \\text{THz}', {tex:true, anchor:'start', color:C.muted, fs:14});
  a.note(9.2, 1.08, '290\\ \\text{K}', {tex:true, anchor:'start', color:C.in, fs:14});
  a.note(11.2, 0.42, '30\\ \\text{K}', {tex:true, anchor:'end', color:C.mid, fs:14});
  return a.svg();
}
/* |H(f)|^2 of an RC lowpass filter and the rectangle of the same area, width pi f3/2 */
function figNoiseBw(){
  const a = P.Axes(SZ({xr:[-5,5],yr:[0,1.3],xlabel:'f/f_3',ylabel:'|H(f)|^2',xstep:1,yticksOverride:[0.5,1]}));
  const B = Math.PI/2;
  a.area(u=>Math.abs(u) < B ? 1 : 0, -5, 5, {color:C.dec.mid});
  a.curve(u=>Math.abs(u) < B ? 1 : 0, {color:C.mid, width:2, dash:'6 4', n:1600});
  a.curve(u=>1/(1 + u*u), {color:C.h, width:2.6, n:600});
  a.note(B + 0.12, 1.1, 'B_{\\text{neq}}=\\tfrac{\\pi}{2}f_3', {tex:true, anchor:'start', color:C.mid, fs:15});
  return a.svg();
}
/* an amplifier fed by a source at T, with its internal noise moved to the input */
function figNoiseTemp(){
  P.hOverride = null;
  return P.blocks({w:560,h:240,items:[
    {t:'text',x:20,y:70,label:'\\text{source at }T',tex:true,anchor:'start',fs:15,color:C.in},
    {t:'arrow',x1:60,y1:100,x2:150,y2:100,color:C.in},
    {t:'sum',x:164,y:100},
    {t:'arrow',x1:164,y1:170,x2:164,y2:116,color:C.muted},
    {t:'text',x:164,y:194,label:'kT_eB',tex:true,anchor:'middle',fs:16,color:C.muted},
    {t:'arrow',x1:178,y1:100,x2:240,y2:100,color:C.ink},
    {t:'box',x:240,y:72,w:150,h:56,label:'G,\\ B_{\\text{neq}}',tex:true,fs:16,color:C.h},
    {t:'arrow',x1:390,y1:100,x2:460,y2:100,color:C.out},
    {t:'text',x:470,y:106,label:'P_{n_o}',tex:true,anchor:'start',fs:16,color:C.out},
    {t:'text',x:280,y:228,label:'P_{n_o}=GkB_{\\text{neq}}(T+T_e)',tex:true,anchor:'middle',fs:16,color:C.out}]});
}
/* the SNR an amplifier costs, -10 log10 F, against T_e for a source at 290 K */
function figNoiseFig(){
  const a = P.Axes(SZ({xr:[0,1200],yr:[-8,0.5],xlabel:'T_e\\;(\\text{K})',ylabel:'(S/N)_o/(S/N)_i\\;(\\text{dB})',xstep:300,yticksOverride:[-6,-4,-2]}));
  a.curve(t=>-dB(1 + t/290), {color:C.err, width:2.6, n:300});
  a.point(290, -dB(2), {color:C.err, r:5});
  a.note(320, -dB(2) + 0.7, 'F=2,\\ 3\\ \\text{dB}', {tex:true, anchor:'start', color:C.err, fs:14});
  return a.svg();
}
/* a cascade: f = 0 the chain, 1 the share of each stage of Example 6.8 in F - 1 */
function figFriis(f){
  if(f === 0){
    P.hOverride = null;
    return P.blocks({w:560,h:220,items:[
      {t:'arrow',x1:20,y1:90,x2:70,y2:90,color:C.in},
      {t:'box',x:70,y:60,w:110,h:60,label:'G_1,\\ F_1',tex:true,fs:16,color:C.h},
      {t:'arrow',x1:180,y1:90,x2:225,y2:90},
      {t:'box',x:225,y:60,w:110,h:60,label:'G_2,\\ F_2',tex:true,fs:16,color:C.h},
      {t:'arrow',x1:335,y1:90,x2:380,y2:90},
      {t:'box',x:380,y:60,w:110,h:60,label:'G_3,\\ F_3',tex:true,fs:16,color:C.h},
      {t:'arrow',x1:490,y1:90,x2:540,y2:90,color:C.out},
      {t:'text',x:280,y:180,label:'F=F_1+\\frac{F_2-1}{G_1}+\\frac{F_3-1}{G_1G_2}',tex:true,anchor:'middle',fs:17,color:C.out}]});
  }
  const a = P.Axes(SZ({xr:[0.4,3.6],yr:[0,0.5],xlabel:'\\text{stage}',ylabel:'\\text{contribution to }F-1',
    xticksOverride:[1,2,3], xtickfmt:v=>['','LNA','mixer','IF amp'][v]||'', yticksOverride:[0.1,0.2,0.3,0.4]}));
  a.stem([[1,0.413],[2,0.0298],[3,0.358]], {color:C.h});
  return a.svg();
}
/* Example 6.8: F in dB and T_e for the two orders */
function figExFriis(part){
  const Fl = Math.pow(10,0.15), Fm = Math.pow(10,0.6), Gm = Math.pow(10,-0.6);
  const F1 = Fl + (Fm - 1)/100 + 9/(100*Gm), F2 = Fm + (Fl - 1)/Gm + 9/(Gm*100);
  if(part === 0){
    const a = P.Axes(SZ({xr:[0.4,2.6],yr:[0,10],xlabel:'\\text{order}',ylabel:'F\\;(\\text{dB})',
      xticksOverride:[1,2], xtickfmt:v=>['','LNA first','mixer first'][v]||'', yticksOverride:[2,4,6,8]}));
    a.stem([[1,dB(F1)]], {color:C.out}); a.stem([[2,dB(F2)]], {color:C.err});
    a.note(1, dB(F1) + 0.8, '2.55', {tex:true, anchor:'middle', color:C.out, fs:14});
    a.note(2, dB(F2) + 0.8, '7.77', {tex:true, anchor:'middle', color:C.err, fs:14});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[0.4,2.6],yr:[0,1700],xlabel:'\\text{order}',ylabel:'T_e\\;(\\text{K})',
    xticksOverride:[1,2], xtickfmt:v=>['','LNA first','mixer first'][v]||'', yticksOverride:[500,1000,1500]}));
  a.stem([[1,290*(F1 - 1)]], {color:C.out}); a.stem([[2,290*(F2 - 1)]], {color:C.err});
  a.note(1, 290*(F1 - 1) + 120, '232\\ \\text{K}', {tex:true, anchor:'middle', color:C.out, fs:14});
  a.note(2, 290*(F2 - 1) - 260, '1445\\ \\text{K}', {tex:true, anchor:'start', color:C.err, fs:14});
  return a.svg();
}
/* loss against distance: a 3 dB/km cable, and free space at 2 MHz */
function figTxLoss(){
  const lam = 3e8/2e6;
  const a = P.Axes(SZ({xr:[0,50],yr:[0,160],xlabel:'d\\;(\\text{km})',ylabel:'L\\;(\\text{dB})',xstep:10,ystep:40}));
  a.curve(d=>3*d, {color:C.h, width:2.6, n:100});
  a.curve(d=>d < 0.5 ? NaN : 20*Math.log10(4*Math.PI*d*1e3/lam), {color:C.mid, width:2.6, dash:'7 5', n:300});
  a.point(15, 45, {color:C.h, r:5}); a.point(25, 20*Math.log10(4*Math.PI*25e3/lam), {color:C.mid, r:5});
  a.note(16.5, 30, '45\\ \\text{dB}', {tex:true, anchor:'start', color:C.h, fs:14});
  a.note(27, 52, '66.4\\ \\text{dB}', {tex:true, anchor:'start', color:C.mid, fs:14});
  a.note(30, 112, '\\text{cable}', {tex:true, anchor:'end', color:C.h, fs:14});
  a.note(49, 84, '\\text{free space}', {tex:true, anchor:'end', color:C.mid, fs:14});
  return a.svg();
}
/* a lossy line and its amplifier: f = 0 one segment, 1 K segments */
function figLossyLine(f){
  P.hOverride = null;
  if(f === 0) return P.blocks({w:560,h:220,items:[
    {t:'text',x:16,y:96,label:'P_T',tex:true,anchor:'start',fs:16,color:C.in},
    {t:'arrow',x1:52,y1:90,x2:100,y2:90,color:C.in},
    {t:'box',x:100,y:60,w:160,h:60,label:'\\text{line: }\\tfrac{1}{L},\\ F=L',tex:true,fs:15,color:C.h},
    {t:'arrow',x1:260,y1:90,x2:310,y2:90},
    {t:'box',x:310,y:60,w:150,h:60,label:'G_a=L,\\ F_a',tex:true,fs:15,color:C.h},
    {t:'arrow',x1:460,y1:90,x2:520,y2:90,color:C.out},
    {t:'text',x:280,y:180,label:'F=L+\\frac{F_a-1}{1/L}=LF_a',tex:true,anchor:'middle',fs:17,color:C.out}]});
  return P.blocks({w:560,h:220,items:[
    {t:'arrow',x1:16,y1:90,x2:50,y2:90,color:C.in},
    {t:'box',x:50,y:62,w:96,h:56,label:'\\tfrac1L',tex:true,fs:16,color:C.h},
    {t:'arrow',x1:146,y1:90,x2:166,y2:90},
    {t:'box',x:166,y:62,w:70,h:56,label:'L',tex:true,fs:16,color:C.h},
    {t:'arrow',x1:236,y1:90,x2:256,y2:90},
    {t:'text',x:292,y:96,label:'\\cdots',tex:true,anchor:'middle',fs:18,color:C.muted},
    {t:'arrow',x1:326,y1:90,x2:346,y2:90},
    {t:'box',x:346,y:62,w:96,h:56,label:'\\tfrac1L',tex:true,fs:16,color:C.h},
    {t:'arrow',x1:442,y1:90,x2:462,y2:90},
    {t:'box',x:462,y:62,w:70,h:56,label:'L',tex:true,fs:16,color:C.h},
    {t:'text',x:280,y:30,label:'K\\ \\text{segments}',tex:true,anchor:'middle',fs:15,color:C.muted},
    {t:'text',x:280,y:180,label:'F=KLF_a-(K-1)\\approx KLF_a',tex:true,anchor:'middle',fs:17,color:C.out}]});
}
/* Example 6.9: (S/N)_o against K at P_T = 318 pW, 360 dB of loss, F_a = 6 dB */
function figRepK(){
  const PT = 3.177e-10, N0B = 4e-21*5e3, Fa = Math.pow(10, 0.6);
  const snr = K => dB(PT/((K*Math.pow(10, 36/K)*Fa - (K - 1))*N0B));
  const a = P.Axes(SZ({xr:[5,40],yr:[-20,45],xlabel:'K',ylabel:'(S/N)_o\\;(\\text{dB})',xstep:5,ystep:15}));
  a.curve(K=>snr(K), {color:C.out, width:2.6, n:400});
  a.point(20, snr(20), {color:C.err, r:5});
  a.note(21, snr(20) + 5, '35\\ \\text{dB at }K=20', {tex:true, anchor:'start', color:C.err, fs:14});
  return a.svg();
}
/* Example 6.9: the losses, then P_T in dBW for the two designs */
function figExRep(part){
  if(part === 0){
    const a = P.Axes(SZ({xr:[0.4,2.6],yr:[0,400],xlabel:'\\text{span}',ylabel:'L\\;(\\text{dB})',
      xticksOverride:[1,2], xtickfmt:v=>['','12 km','240 km'][v]||'', yticksOverride:[100,200,300]}));
    a.stem([[1,18]], {color:C.h}); a.stem([[2,360]], {color:C.err});
    a.note(1, 40, '18\\ \\text{dB}', {tex:true, anchor:'middle', color:C.h, fs:14});
    a.note(2.08, 330, '360\\ \\text{dB}', {tex:true, anchor:'start', color:C.err, fs:14});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[0.4,2.6],yr:[-130,270],xlabel:'\\text{design}',ylabel:'P_T\\;(\\text{dBW})',
    xticksOverride:[], yticksOverride:[-100,100,200]}));
  a.stem([[1,234.0]], {color:C.err}); a.stem([[2,-95.0]], {color:C.out});
  a.note(1.08, 215, '\\text{one link: }234\\ \\text{dBW}', {tex:true, anchor:'start', color:C.err, fs:14});
  a.note(1.92, -75, '\\text{20 repeaters: }-95\\ \\text{dBW}', {tex:true, anchor:'end', color:C.out, fs:14});
  return a.svg();
}
const GAL_LOSS = [
  [()=>{ const a=P.Axes(EXO({xr:[3,8],yr:[-140,-90],xlabel:'B\\;(\\text{Hz})',ylabel:'kT_0B\\;(\\text{dBm})',xstep:1,xtickfmt:P.decade,ystep:10}));
    a.curve(u=>-174 + 10*u, {color:C.mid, width:2.4, n:100});
    a.point(Math.log10(2e5), -174 + 10*Math.log10(2e5), {color:C.err, r:5});
    return a.svg(); }, 'At $290$ K, $kT_0=4\\times10^{-21}$ W/Hz, or $-174$ dBm/Hz. An FM receiver of $B=200$ kHz starts from a noise floor of $-121$ dBm (red).'],
  [()=>{ const a=P.Axes(EXO({xr:[0.4,3.6],yr:[0,10],xlabel:'\\text{receiver}',ylabel:'F\\;(\\text{dB})',xticksOverride:[1,2,3],xtickfmt:v=>['','LNA','phone','TV tuner'][v]||'',yticksOverride:[2,4,6,8]}));
    a.stem([[1,0.8],[2,6],[3,8]], {color:C.h});
    return a.svg(); }, 'Typical noise figures: a satellite low-noise amplifier $0.8$ dB ($T_e=59$ K), a phone receiver $6$ dB, a TV tuner $8$ dB. $T_e=(F-1)T_0$.', 'Typical noise figures.'],
  [()=>{ const a=P.Axes(EXO({xr:[2,5],yr:[160,220],xlabel:'d\\;(\\text{km})',ylabel:'L\\;(\\text{dB})',xstep:1,xtickfmt:P.decade,ystep:20}));
    a.curve(u=>20*Math.log10(4*Math.PI*Math.pow(10,u)*1e3/0.025), {color:C.mid, width:2.4, n:100});
    a.point(Math.log10(36000), 20*Math.log10(4*Math.PI*36e6/0.025), {color:C.err, r:5});
    return a.svg(); }, 'A satellite at $36000$ km sends at $12$ GHz, $\\lambda=2.5$ cm. Free space loses $L=(4\\pi d/\\lambda)^2$, about $205$ dB (red), and $6$ dB more each time $d$ doubles.'],
  [()=>{ const a=P.Axes(EXO({xr:[0,10],yr:[0,40],xlabel:'\\text{repeater}',ylabel:'P\\;(\\text{dBm})',xstep:2,ystep:10}));
    a.curve(x=>{ const r = x - Math.floor(x); return 30 - 20*r; }, {color:C.h, width:2.2, n:1000});
    return a.svg(); }, 'On a long cable each repeater restores what one span lost. With $20$ dB a span, the level saws between $30$ and $10$ dBm, and the noise grows by about $K$, not $L^K$.']
];

/* ======================================================================
   5.7 summary: the SNR chain of an analog link
   ====================================================================== */
function figChain5(){
  P.hOverride = null;
  return P.blocks({w:560,h:290,items:[
    {t:'text',x:6,y:56,label:'P_T',tex:true,anchor:'start',fs:17,color:C.in},
    {t:'arrow',x1:44,y1:50,x2:80,y2:50,color:C.in},
    {t:'box',x:80,y:24,w:100,h:52,label:'\\tfrac1L',tex:true,fs:17,color:C.h},
    {t:'arrow',x1:180,y1:50,x2:240,y2:50,label:'P_R',tex:true,color:C.in},
    {t:'box',x:240,y:24,w:120,h:52,label:'N_0W',tex:true,fs:16,color:C.h},
    {t:'arrow',x1:360,y1:50,x2:410,y2:50,color:C.mid},
    {t:'text',x:385,y:100,label:'(S/N)_b',tex:true,anchor:'middle',fs:15,color:C.mid},
    {t:'box',x:410,y:24,w:110,h:52,label:'\\text{gain }g',tex:true,fs:16},
    {t:'arrow',x1:465,y1:76,x2:465,y2:140,color:C.out},
    {t:'text',x:465,y:164,label:'(S/N)_o',tex:true,anchor:'middle',fs:17,color:C.out},
    {t:'text',x:280,y:220,label:'g=1\\ (\\text{DSB, SSB}),\\quad\\eta\\ (\\text{AM}),\\quad3\\beta^2P_{m_n}\\ (\\text{FM})',tex:true,anchor:'middle',fs:15,color:C.muted},
    {t:'text',x:280,y:262,label:'\\Bigl(\\frac{S}{N}\\Bigr)_o=g\\,\\frac{P_T}{L\\,N_0W},\\qquad N_0=kT_0F',tex:true,anchor:'middle',fs:17,color:C.out}]});
}

window.C5 = [

/* ================= CHAPTER 6 ================= */
{t:'h1', num:'CHAPTER 6', text:'Noise in analog communication'},
{t:'p', lead:true, text:'Every receiver adds noise to the message it recovers. The output signal-to-noise ratio says how much, and it ranks the systems.'},
{t:'p', text:'Two results carry through the chapter. DSB-SC and SSB reach the baseband ratio $(S/N)_b=P_R/(N_0W)$. Conventional AM falls short of it by its efficiency $\\eta$.'},
{t:'p', text:'FM gives $3\\beta_f^2P_{m_n}(S/N)_b$ above a threshold. Bandwidth buys signal-to-noise ratio, and a noisy receiver divides it by its noise figure.'},
{t:'fig', svg:()=>narrow(figOpen(),64), cap:'An AM wave in noise and its envelope (cyan). Below it, the output noise spectra of PM (flat) and FM (rising as $f^2$). At the foot, the output SNR of DSB-SC and of FM with $\\beta=5$ above its threshold.', short:'Noise at the receiver, the output noise spectra and the output SNR.'},

/* ---------------------------------------------------------------- 6.1 */
{t:'h2', num:'6.1', text:'Noise in baseband and DSB-SC systems'},

{t:'h3', text:'The receiver and its noise'},
{t:'p', text:'Every receiver in this chapter has the same front end. White noise joins the received signal, and a bandpass filter limits it. A demodulator and a lowpass filter then recover the message.'},
{t:'p', text:'The noise $n_w(t)$ is white and Gaussian, with two-sided power spectral density $N_0/2$. The <b>noise-limiting filter</b> is a bandpass filter of width $B_T$, the band of the modulated wave $u(t)$.'},
{t:'fig', svg:()=>narrow(figRx(),64), cap:'White noise $n_w(t)$ joins the received signal $u(t)$. The bandpass filter keeps the band of $u(t)$, so it passes $u(t)$ whole and leaves bandpass noise $n(t)$.', short:'The receiver model of this chapter.'},
{t:'p', text:'Chapter 5 wrote bandpass noise through two lowpass parts, the in-phase part $n_I(t)$ and the quadrature part $n_Q(t)$. The filter output is the wave plus that noise.'},
{t:'eqbox', cap:'The received signal', tex:'r(t)=u(t)+n_I(t)\\cos 2\\pi f_ct-n_Q(t)\\sin 2\\pi f_ct',
 after:'Each of $n_I(t)$ and $n_Q(t)$ has the power $P_n$ of $n(t)$.'},
{t:'p', text:'The demodulator output $y(t)$ holds a message part and a noise part. The ratio of their powers measures the quality of the system.'},
{t:'eqbox', cap:'Output signal-to-noise ratio', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_o=\\frac{P_o}{P_{n_o}}',
 after:'$P_o$ is the power of the message part of $y(t)$ and $P_{n_o}$ the power of its noise part. The ratio is defined only when the two parts add.'},
{t:'p', text:'For example, let the bandpass filter have width $B_T=20$ kHz. It passes two bands of width $B_T$, at $\\pm f_c$, each of height $N_0/2$. So $P_n=2\\cdot\\tfrac{N_0}{2}\\cdot B_T=N_0B_T=2\\times10^4N_0$.'},

{t:'h3', text:'Noise in a baseband system'},
{t:'p', text:'A <b>baseband system</b> sends the message with no carrier. Its receiver is an ideal lowpass filter of width $W$, the message bandwidth. This system is the reference for every modulated system.'},
{t:'p', text:'The filter passes the message and limits the noise. The output noise power is the area under the noise density over $|f|<W$.'},
{t:'eqbox', cap:'Step 1 · Noise power after the lowpass filter', tex:'\\begin{aligned}P_{n_o}&=\\int_{-W}^{W}\\frac{N_0}{2}\\,\\mathrm{d}f\\\\&=\\frac{N_0}{2}\\cdot2W\\\\&=N_0W\\end{aligned}',
 after:'The density is constant, so the integral is its height $N_0/2$ times the width $2W$.'},
{t:'p', text:'The filter passes the message whole. So the output signal power is the received power $P_R$.'},
{t:'eqbox', cap:'Key result · Baseband SNR', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_b=\\frac{P_R}{N_0W}',
 after:'Every modulated system is compared with this ratio at the same received power $P_R$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figBase(4), cap:'A message of width $4$ kHz (cyan), white noise of density $N_0/2$ (dashed) and a lowpass filter of width $W=4$ kHz. The shaded noise area is $N_0W$.', short:'A message, white noise and a lowpass filter of width 4 kHz.'},
 {svg:()=>figBase(8), cap:'The same message behind a filter of width $W=8$ kHz. The noise area doubles, and past $4$ kHz no signal is gained.'}
]},
{t:'p', text:'For example, a baseband system doubles its filter width $W$ while $P_R$ stays the same. The noise power $N_0W$ doubles, so $(S/N)_b$ halves. The change is $10\\log_{10}0.5=-3$ dB.'},

{t:'ex', hd:'Example 6.1 — a baseband link', rows:[
 ['Given','A baseband system of width $W=4$ kHz has $N_0=2\\times10^{-14}$ W/Hz. The transmitter sends $P_T=200$ W, and the channel attenuates the power by $100$ dB.'],
 ['Find','The baseband SNR $(S/N)_b$, then the transmitter power that gives $30$ dB.'],
 ['Method','Find $P_R$ and $N_0W$ and divide them. Then solve the key result for $P_R$ and undo the attenuation. An attenuation of $L$ dB divides the power by $10^{L/10}$.'],
 ['Step 1 · Received power','$100$ dB is a factor $10^{10}$. $$\\begin{aligned}P_R&=P_T\\cdot10^{-100/10}\\\\&=200\\times10^{-10}\\\\&=2\\times10^{-8}\\,\\text{W}\\end{aligned}$$'],
 ['Step 2 · Noise power','The noise power of a baseband system is $N_0W$. $$N_0W=2\\times10^{-14}\\times4\\times10^{3}=8\\times10^{-11}\\,\\text{W}$$'],
 ['Step 3 · Baseband SNR','The ratio of two powers in watts has no unit. In decibels it is $10\\log_{10}$ of the ratio. $$\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_b&=\\frac{2\\times10^{-8}}{8\\times10^{-11}}=250\\\\10\\log_{10}250&=24.0\\,\\text{dB}\\end{aligned}$$'],
 ['Step 4 · Received power for 30 dB','Solve $(S/N)_b=P_R/(N_0W)$ for $P_R$. $30$ dB is the ratio $10^3$. $$\\begin{aligned}P_R&=10^{30/10}\\,N_0W\\\\&=10^{3}\\times8\\times10^{-11}\\\\&=8\\times10^{-8}\\,\\text{W}\\end{aligned}$$'],
 ['Step 5 · Transmitter power','Undo the attenuation. $$P_T=P_R\\cdot10^{10}=8\\times10^{-8}\\times10^{10}=800\\,\\text{W}$$ In decibels, add the target, the noise power in dBW and the attenuation. $$\\begin{aligned}P_T\\big|_{\\text{dBW}}&=30+10\\log_{10}(8\\times10^{-11})+100\\\\&=30-101.0+100=29.0\\,\\text{dBW}\\end{aligned}$$'],
 ['Solution','$(S/N)_b=250$, or $24.0$ dB. A target of $30$ dB needs $P_T=800$ W, or $29.0$ dBW.'],
 ['Check','$10\\log_{10}800=29.0$ dBW, as the decibel route gave. Also $800/200=4$ is $6.0$ dB, the step from $24.0$ to $30$ dB.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExBase(0), cap:'Example 6.1: the noise density $N_0/2=10^{-14}$ W/Hz over the filter band $|f|<4$ kHz. Its shaded area is the output noise power, $8\\times10^{-11}$ W.', short:'Example 6.1: the output noise power.'},
 {svg:()=>figExBase(1), cap:'Example 6.1: $(S/N)_b$ in dB rises $10$ dB for each factor of $10$ in $P_T$. The link reaches $30$ dB at $P_T=800$ W (red).'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Use $N_0W$, not $\\tfrac{N_0}{2}W$, for the noise power. The one-sided area gives $(S/N)_b=500$ and $P_T=400$ W, a $3$ dB error.'},

{t:'h3', text:'The DSB-SC receiver with noise'},
{t:'p', text:'A DSB-SC wave is $u(t)=A_cm(t)\\cos2\\pi f_ct$. It fills $2W$ about $f_c$, so its noise-limiting filter has $B_T=2W$.'},
{t:'p', text:'The coherent receiver multiplies $r(t)$ by a local carrier and keeps the band $|f|<W$. Let the local carrier have a phase error $\\phi$.'},
{t:'fig', svg:()=>narrow(figDsbRx(),64), cap:'The coherent receiver multiplies $r(t)$ by a local carrier with phase error $\\phi$ and keeps the band $|f|<W$.', short:'The coherent DSB-SC receiver.'},
{t:'p', text:'First multiply each term of $r(t)$ by $\\cos(2\\pi f_ct+\\phi)$. Two product-to-sum identities do the work.'},
{t:'eqbox', cap:'Two identities', tex:'\\begin{aligned}\\cos a\\cos b&=\\tfrac12\\bigl[\\cos(a-b)+\\cos(a+b)\\bigr]\\\\-\\sin a\\cos b&=\\tfrac12\\bigl[\\sin(b-a)-\\sin(a+b)\\bigr]\\end{aligned}',
 after:'Here $a=2\\pi f_ct$ and $b=2\\pi f_ct+\\phi$, so $b-a=\\phi$ and $a+b=4\\pi f_ct+\\phi$.'},
{t:'eqbox', cap:'Step 1 · Multiply by the local carrier', tex:'\\begin{aligned}r(t)\\cos(2\\pi f_ct+\\phi)&=\\tfrac12A_cm(t)\\bigl[\\cos\\phi+\\cos(4\\pi f_ct+\\phi)\\bigr]\\\\&\\quad+\\tfrac12n_I(t)\\bigl[\\cos\\phi+\\cos(4\\pi f_ct+\\phi)\\bigr]\\\\&\\quad+\\tfrac12n_Q(t)\\bigl[\\sin\\phi-\\sin(4\\pi f_ct+\\phi)\\bigr]\\end{aligned}'},
{t:'p', text:'The lowpass filter removes every term at $2f_c$. The message and both noise parts lie in $|f|<W$, so they pass.'},
{t:'eqbox', cap:'Step 2 · Keep the band below $W$', tex:'\\begin{aligned}y(t)&=\\tfrac12A_cm(t)\\cos\\phi\\\\&\\quad+\\tfrac12\\bigl[n_I(t)\\cos\\phi+n_Q(t)\\sin\\phi\\bigr]\\end{aligned}',
 after:'The message is scaled by $\\cos\\phi$. The noise power stays $\\tfrac14P_n$ for every $\\phi$, because $n_I$ and $n_Q$ are uncorrelated with equal power.'},
{t:'p', text:'A phase-locked loop gives the receiver a carrier in phase, $\\phi=0$. Put $\\phi=0$ into Step 2.'},
{t:'eqbox', cap:'Step 3 · A coherent receiver', tex:'\\phi=0:\\qquad y(t)=\\tfrac12\\bigl[A_cm(t)+n_I(t)\\bigr]',
 after:'The signal and the noise add, and only $n_I$ reaches the output.'},
{t:'p', text:'For example, let the local carrier be $60^\\circ$ off, $\\phi=\\pi/3$. The message amplitude carries $\\cos\\phi=\\tfrac12$, so the output signal power falls by $\\cos^2\\phi=\\tfrac14$.'},

{t:'h3', text:'Output SNR of DSB-SC'},
{t:'p', text:'Three powers set the output SNR: the signal power, the noise power and the received power. The message part of $y(t)$ is $\\tfrac12A_cm(t)$. $P_m$ is the power of the message.'},
{t:'eqbox', cap:'Step 1 · Signal power', tex:'P_o=E\\bigl[(\\tfrac12A_cm)^2\\bigr]=\\frac{A_c^2}{4}P_m'},
{t:'p', text:'The filter passes two bands of width $2W$, at $+f_c$ and at $-f_c$. The noise power is the area under $N_0/2$ over both.'},
{t:'eqbox', cap:'Step 2 · Noise power at the filter output', tex:'\\begin{aligned}P_n&=\\int_{||f|-f_c|<W}\\frac{N_0}{2}\\,\\mathrm{d}f\\\\&=\\frac{N_0}{2}\\cdot4W\\\\&=2N_0W\\end{aligned}'},
{t:'p', text:'The received power is the mean of $u^2(t)$. The average of $\\cos^2(2\\pi f_ct)$ is $\\tfrac12$.'},
{t:'eqbox', cap:'Step 3 · Received power', tex:'P_R=E\\bigl[A_c^2m^2(t)\\cos^2(2\\pi f_ct)\\bigr]=\\frac{A_c^2}{2}P_m',
 after:'So $A_c^2P_m=2P_R$.'},
{t:'p', text:'The in-phase part carries the full power of the bandpass noise, $P_{n_I}=P_n$. The factor $\\tfrac12$ in $y(t)$ quarters it.'},
{t:'eqbox', cap:'Step 4 · Output noise power', tex:'\\begin{aligned}P_{n_o}&=E\\bigl[(\\tfrac12n_I)^2\\bigr]=\\tfrac14P_{n_I}\\\\&=\\tfrac14P_n=\\tfrac12N_0W\\end{aligned}'},
{t:'figrow', n:3, items:[
 {svg:()=>figDsbNoise(0), cap:'The noise after the bandpass filter: $N_0/2$ on $\\bigl||f|-f_c\\bigr|<W$, a band $2W$ wide on each side.', short:'The noise after the bandpass filter.'},
 {svg:()=>figDsbNoise(1), cap:'The in-phase part $n_I$: the two bands shifted to zero add, so it has $N_0$ on $|f|<W$.', short:'The in-phase noise of a DSB-SC receiver.'},
 {svg:()=>figDsbNoise(2), cap:'The output noise $\\tfrac12n_I$: $N_0/4$ on $|f|<W$, of power $\\tfrac12N_0W$.', short:'The output noise of a DSB-SC receiver.'}
]},
{t:'p', text:'Divide the signal power by the noise power. Then use $A_c^2P_m=2P_R$ from Step 3.'},
{t:'eqbox', cap:'Key result · DSB-SC', tex:'\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_o&=\\frac{A_c^2P_m/4}{N_0W/2}=\\frac{A_c^2P_m}{2N_0W}\\\\&=\\frac{P_R}{N_0W}=\\Bigl(\\frac{S}{N}\\Bigr)_b\\end{aligned}',
 after:'Coherent DSB-SC does exactly as well as baseband.'},
{t:'box', kind:'warn', hd:'Equal to baseband', html:'DSB-SC collects twice the noise of baseband, in $2W$. Both sidebands add the message coherently, so the ratio stays $P_R/(N_0W)$.'},
{t:'p', text:'For example, baseband and coherent DSB-SC receive the same $P_R$ in the same noise. Both give $(S/N)_o=P_R/(N_0W)$, so neither is larger.'},

{t:'ex', hd:'Example 6.2 — a DSB-SC receiver', rows:[
 ['Given','$u(t)=m(t)\\cos(2\\pi f_ct+\\Theta)$ with $R_M(\\tau)=4\\,\\mathrm{sinc}^2(4000\\tau)$, where $\\mathrm{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. $\\Theta$ is uniform and independent of $m(t)$. The bandpass filter is $8$ kHz wide, and $N_0/2=2.5\\times10^{-7}$ W/Hz. The receiver multiplies by $\\cos(2\\pi f_ct+\\Theta)$, then keeps $|f|<4$ kHz.'],
 ['Find','The message bandwidth $W$ and the signals $x(t)$, $y(t)$ and $z(t)$ after the filter, the mixer and the lowpass filter. Then the output powers and the output SNR.'],
 ['Method','Transform $R_M$ for the bandwidth and the power. The receiver is the coherent DSB-SC receiver with $A_c=1$ and $\\phi=0$. Then add up the powers.'],
 ['Step 1 · The message spectrum','The pair $\\mathrm{sinc}^2(B\\tau)\\leftrightarrow\\frac1B\\Lambda(f/B)$, with $\\Lambda$ the unit triangle and $B=4000$, gives a triangle. $$\\begin{aligned}S_M(f)&=\\frac{4}{4000}\\Lambda\\Bigl(\\frac{f}{4000}\\Bigr)\\\\&=10^{-3}\\Lambda(f/4000)\\,\\text{W/Hz}\\end{aligned}$$ It ends at $|f|=4$ kHz, so $W=4$ kHz. The power is $P_m=R_M(0)=4$ W.'],
 ['Step 2 · After the bandpass filter','The filter passes $u(t)$ whole. Split the noise about the carrier the receiver uses. $$\\begin{aligned}x(t)&=m(t)\\cos(2\\pi f_ct+\\Theta)\\\\&\\quad+n_I(t)\\cos(2\\pi f_ct+\\Theta)\\\\&\\quad-n_Q(t)\\sin(2\\pi f_ct+\\Theta)\\end{aligned}$$ $n_I$ and $n_Q$ keep the powers of Chapter 5.'],
 ['Step 3 · Mixer and lowpass filter','Use $\\cos^2x=\\tfrac12+\\tfrac12\\cos2x$ and $\\sin x\\cos x=\\tfrac12\\sin2x$. $$\\begin{aligned}y(t)&=x(t)\\cos(2\\pi f_ct+\\Theta)\\\\&=\\tfrac12\\bigl[m(t)+n_I(t)\\bigr]+\\text{terms at }2f_c\\\\z(t)&=\\tfrac12m(t)+\\tfrac12n_I(t)\\end{aligned}$$ The lowpass filter removes the terms at $2f_c$.'],
 ['Step 4 · Signal power','The power of a WSS process is its autocorrelation at $\\tau=0$. $$P_o=E\\bigl[(\\tfrac12m)^2\\bigr]=\\tfrac14R_M(0)=\\tfrac14\\times4=1\\,\\text{W}$$'],
 ['Step 5 · Noise power','Count both bands of the filter. Then $P_{n_I}=P_n$, and the factor $\\tfrac12$ in $z(t)$ quarters it. $$\\begin{aligned}P_n&=2\\times2.5\\times10^{-7}\\times8\\times10^{3}\\\\&=4\\times10^{-3}\\,\\text{W}\\\\P_{n_o}&=\\tfrac14P_{n_I}=\\tfrac14\\times4\\times10^{-3}\\\\&=10^{-3}\\,\\text{W}\\end{aligned}$$'],
 ['Step 6 · Output SNR','Both parts of $z(t)$ add, so the ratio of their powers is the output SNR. $$\\Bigl(\\frac{S}{N}\\Bigr)_o=\\frac{P_o}{P_{n_o}}=\\frac{1}{10^{-3}}=1000=30\\,\\text{dB}$$'],
 ['Solution','$W=4$ kHz, with $x$, $y$ and $z$ as in Steps 2 and 3. $P_o=1$ W, $P_{n_o}=10^{-3}$ W, and $(S/N)_o=1000$, or $30$ dB.'],
 ['Check','With a random phase, $P_R=\\tfrac12P_m=2$ W. Also $N_0W=5\\times10^{-7}\\times4000=2\\times10^{-3}$ W. So $P_R/(N_0W)=1000$, as the key result for DSB-SC says.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExDsb(0), cap:'Example 6.2: $S_M(f)=10^{-3}\\Lambda(f/4000)$ W/Hz, a triangle that ends at $W=4$ kHz. Its area is $P_m=R_M(0)=4$ W.', short:'Example 6.2: the message spectrum.'},
 {svg:()=>figExDsb(1), cap:'Example 6.2: the filter output noise $S_n$ is $2.5\\times10^{-7}$ W/Hz on two bands of $8$ kHz. Shifted and added, $S_{n_I}=N_0=5\\times10^{-7}$ W/Hz on $|f|<4$ kHz.', short:'Example 6.2: the noise after the filter and its in-phase part.'}
]},
{t:'fig', svg:()=>narrow(figExDsb(2),60), cap:'Example 6.2: the output spectra in dB, the message $\\tfrac14S_M(f)$ (green) and the flat noise $N_0/4$. Their areas are $1$ W and $10^{-3}$ W.', short:'Example 6.2: the output signal and noise spectra.'},
{t:'box', kind:'err', hd:'Common error', html:'Use both filter bands, $P_n=2N_0W$, not one band, $P_n=N_0W$. One band halves the noise and claims $33$ dB, $3$ dB too much.'},

{t:'h3', text:'Baseband and DSB-SC noise around us'},
{t:'box', kind:'def', hd:'The baseband reference', html:'A baseband system has $(S/N)_b=P_R/(N_0W)$. Every modulated system is compared with it at the same $P_R$.'},
{t:'box', kind:'def', hd:'DSB-SC', html:'A coherent DSB-SC receiver reaches $(S/N)_b$ exactly. It needs a carrier in phase with the transmitted one.'},
...gallery(GAL_DSB),
{t:'box', kind:'warn', hd:'Bandwidth', html:'Noise power grows with the filter width. A filter wider than the message adds noise and no signal.'},

/* ---------------------------------------------------------------- 6.2 */
{t:'h2', num:'6.2', text:'Noise in SSB and conventional AM'},

{t:'h3', text:'The SSB receiver with noise'},
{t:'p', text:'An SSB wave keeps one sideband of the message, so it fills only $W$ next to $f_c$. Its noise-limiting filter covers that band and no more.'},
{t:'fig', svg:()=>narrow(figSsbBand(),60), cap:'An upper-sideband signal fills $f_c<|f|<f_c+W$. The noise-limiting filter covers that band and no more, so it is $W$ wide on each side of $f=0$.', short:'An SSB signal and the noise its filter passes.'},
{t:'p', text:'The SSB wave is $u(t)=A_cm(t)\\cos2\\pi f_ct\\mp A_c\\hat m(t)\\sin2\\pi f_ct$. Here $\\hat m(t)$ is the Hilbert transform of $m(t)$, and the upper sign gives the upper sideband.'},
{t:'p', text:'Add the bandpass noise, then collect the cosine terms and the sine terms.'},
{t:'eqbox', cap:'Step 1 · Received signal', tex:'\\begin{aligned}r(t)&=A_cm\\cos2\\pi f_ct\\mp A_c\\hat m\\sin2\\pi f_ct\\\\&\\quad+n_I\\cos2\\pi f_ct-n_Q\\sin2\\pi f_ct\\\\&=\\bigl[A_cm+n_I\\bigr]\\cos2\\pi f_ct\\\\&\\quad+\\bigl[\\mp A_c\\hat m-n_Q\\bigr]\\sin2\\pi f_ct\\end{aligned}'},
{t:'p', text:'The receiver multiplies by $\\cos2\\pi f_ct$ and keeps $|f|<W$. The cosine term leaves half of its coefficient at baseband. The sine term gives only components at $2f_c$.'},
{t:'eqbox', cap:'Step 2 · Mix with the carrier and filter', tex:'y(t)=\\tfrac12A_cm(t)+\\tfrac12n_I(t)',
 after:'Use $\\cos^2x=\\tfrac12+\\tfrac12\\cos2x$ and $\\sin x\\cos x=\\tfrac12\\sin2x$. The lowpass filter removes the terms at $2f_c$.'},
{t:'p', text:'For example, an SSB and a DSB-SC receiver carry the same message of width $W$. The SSB filter is $W$ wide instead of $2W$. So SSB has $P_n=N_0W$, half the $2N_0W$ of DSB-SC.'},

{t:'h3', text:'Output SNR of SSB'},
{t:'p', text:'The output has the same form as for DSB-SC. Only the noise band and the received power change.'},
{t:'eqbox', cap:'Step 3 · Signal and noise power', tex:'\\begin{aligned}P_o&=\\frac{A_c^2}{4}P_m\\\\P_n&=\\frac{N_0}{2}\\cdot2W=N_0W\\\\P_{n_o}&=\\tfrac14P_{n_I}=\\tfrac14N_0W\\end{aligned}',
 after:'The filter passes $W$ at $+f_c$ and $W$ at $-f_c$. The in-phase part keeps the power, $P_{n_I}=P_n$.'},
{t:'figrow', n:3, items:[
 {svg:()=>figSsbNoise(0), cap:'The noise after the SSB filter: $N_0/2$ on one band $W$ wide on each side of zero.', short:'The noise after the SSB filter.'},
 {svg:()=>figSsbNoise(1), cap:'The in-phase part: the band shifted down by $f_c$ (dashed) and its mirror shifted up (solid) meet without overlap. So $S_{n_I}=N_0/2$ on $|f|<W$.', short:'The in-phase noise of an SSB receiver.'},
 {svg:()=>figSsbNoise(2), cap:'The output noise $\\tfrac12n_I$: $N_0/8$ on $|f|<W$, of power $\\tfrac14N_0W$.', short:'The output noise of an SSB receiver.'}
]},
{t:'p', text:'The SSB wave holds $m$ on the cosine and $\\hat m$ on the sine. Their powers add.'},
{t:'eqbox', cap:'Step 4 · Received power', tex:'P_R=\\frac{A_c^2}{2}P_m+\\frac{A_c^2}{2}P_{\\hat m}=A_c^2P_m',
 after:'The Hilbert transform keeps the power, $P_{\\hat m}=P_m$. The cross term vanishes because $m$ and $\\hat m$ are orthogonal.'},
{t:'p', text:'Now divide the signal power by the noise power, and use Step 4.'},
{t:'eqbox', cap:'Key result · SSB', tex:'\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_o&=\\frac{A_c^2P_m/4}{N_0W/4}=\\frac{A_c^2P_m}{N_0W}\\\\&=\\frac{P_R}{N_0W}=\\Bigl(\\frac{S}{N}\\Bigr)_b\\end{aligned}',
 after:'SSB matches baseband and DSB-SC, in half the bandwidth of DSB-SC.'},
{t:'p', text:'For example, SSB and DSB-SC receive the same $P_R$ in the same noise. Both give $P_R/(N_0W)$. Against DSB-SC, SSB halves the noise and also halves the useful output power.'},

{t:'h3', text:'Conventional AM, coherent detection'},
{t:'p', text:'Conventional AM adds a carrier to the DSB-SC wave: $u(t)=A_c[1+am_n(t)]\\cos2\\pi f_ct$. The <b>normalised message</b> is $m_n(t)=m(t)/\\max|m(t)|$, so $|m_n(t)|\\le1$. $a$ is the modulation index.'},
{t:'fig', svg:()=>narrow(figAmSpec(),60), cap:'Conventional AM spends part of its power on the carrier lines. The filter passes $2W$ about $\\pm f_c$, as for DSB-SC.', short:'The spectrum of conventional AM and the noise in its band.'},
{t:'p', text:'Add the bandpass noise. The carrier and the in-phase noise share the cosine.'},
{t:'eqbox', cap:'Step 1 · Received signal', tex:'r(t)=\\bigl[A_c(1+am_n(t))+n_I(t)\\bigr]\\cos2\\pi f_ct-n_Q(t)\\sin2\\pi f_ct'},
{t:'p', text:'Mix with $\\cos2\\pi f_ct$ and filter, as for DSB-SC. Then block the constant.'},
{t:'eqbox', cap:'Step 2 · Mix, filter and block the DC', tex:'\\begin{aligned}y_1(t)&=\\tfrac12\\bigl[A_c+A_cam_n(t)+n_I(t)\\bigr]\\\\y(t)&=\\tfrac12A_cam_n(t)+\\tfrac12n_I(t)\\end{aligned}',
 after:'The constant $\\tfrac12A_c$ carries no message. A capacitor in series removes it.'},
{t:'p', text:'The signal power is $\\tfrac14A_c^2a^2P_{m_n}$, where $P_{m_n}$ is the power of $m_n(t)$. The noise is that of DSB-SC: $P_n=2N_0W$ and $P_{n_o}=\\tfrac14P_n$.'},
{t:'eqbox', cap:'Step 3 · Output SNR', tex:'\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_o&=\\frac{\\tfrac14A_c^2a^2P_{m_n}}{\\tfrac14\\cdot2N_0W}\\\\&=\\frac{A_c^2a^2P_{m_n}}{2N_0W}\\end{aligned}'},
{t:'p', text:'For example, take $a=1$ and a tone message, $P_{m_n}=\\tfrac12$. The sidebands hold $a^2P_{m_n}/(1+a^2P_{m_n})=0.5/1.5=\\tfrac13$ of the received power. Only that part carries the message.'},

{t:'h3', text:'The efficiency of conventional AM'},
{t:'p', text:'A fair comparison with $(S/N)_b$ needs the same received power. So first find $P_R$ of the AM wave.'},
{t:'eqbox', cap:'Step 4 · Received power', tex:'\\begin{aligned}P_R&=\\frac{A_c^2}{2}E\\bigl[(1+am_n)^2\\bigr]\\\\&=\\frac{A_c^2}{2}\\bigl[1+2aE[m_n]+a^2P_{m_n}\\bigr]\\\\&=\\frac{A_c^2}{2}\\bigl[1+a^2P_{m_n}\\bigr]\\end{aligned}',
 after:'Expand the square. The message has zero mean, $E[m_n]=0$, so the cross term drops.'},
{t:'p', text:'Now write Step 3 through $P_R$. Multiply and divide by $1+a^2P_{m_n}$.'},
{t:'eqbox', cap:'Key result · Conventional AM', tex:'\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_o&=\\frac{a^2P_{m_n}}{1+a^2P_{m_n}}\\cdot\\frac{\\tfrac{A_c^2}{2}\\bigl[1+a^2P_{m_n}\\bigr]}{N_0W}\\\\&=\\eta\\,\\frac{P_R}{N_0W}=\\eta\\Bigl(\\frac{S}{N}\\Bigr)_b\\end{aligned}',
 after:'The <b>modulation efficiency</b> $\\eta=a^2P_{m_n}/(1+a^2P_{m_n})$ is the share of $P_R$ in the sidebands. Since $\\eta<1$, conventional AM is always below baseband.'},
{t:'fig', svg:()=>narrow(figAmEta(),60), cap:'$10\\log_{10}\\eta$ against $a$ for a tone ($P_{m_n}=0.5$, green), music ($0.2$, dashed) and speech ($0.1$, dotted). Speech at $a=0.9$ loses $11.3$ dB (red).', short:'The efficiency of conventional AM against the index.'},
{t:'p', text:'For example, speech with $P_{m_n}=0.1$ is sent at $a=0.9$. Then $\\eta=0.081/1.081=0.075$, and $10\\log_{10}0.075=-11.3$ dB. The output SNR is $11.3$ dB below $(S/N)_b$.'},

{t:'h3', text:'The envelope detector at high SNR'},
{t:'p', text:'Most AM receivers use an envelope detector, not a coherent one. It returns the length of the received phasor.'},
{t:'p', text:'The received signal of Step 1 has the cosine part $A_c(1+am_n)+n_I$ and the sine part $n_Q$. The two are at right angles, so the envelope is the length of their sum.'},
{t:'eqbox', cap:'Step 1 · The envelope', tex:'V_r(t)=\\sqrt{\\bigl[A_c(1+am_n(t))+n_I(t)\\bigr]^2+n_Q^2(t)}'},
{t:'fig', svg:()=>narrow(stack(560, [[figAmPhasor(0),300],[figAmPhasor(1),300]]),60), cap:'The received phasor is the carrier plus the noise. With a strong carrier (top) only $n_I$ changes the length. A weak carrier (bottom) lets the noise set the length.', short:'The received phasor with a strong and a weak carrier.'},
{t:'p', text:'Let the noise be small against the carrier term for nearly all $t$. Write $X=A_c(1+am_n)+n_I$. Then $n_Q^2$ is small next to $X^2$, and the square root is close to $X$.'},
{t:'eqbox', cap:'Step 2 · A strong carrier', tex:'\\begin{aligned}&P\\bigl(|n(t)|\\ll A_c[1+am_n(t)]\\bigr)\\approx1\\\\&\\Longrightarrow\\ V_r(t)\\approx A_c\\bigl[1+am_n(t)\\bigr]+n_I(t)\\end{aligned}',
 after:'With $X>0$ and $|n_Q|\\ll X$, $\\sqrt{X^2+n_Q^2}=X\\sqrt{1+n_Q^2/X^2}\\approx X$.'},
{t:'p', text:'The detector then blocks the DC, as the coherent receiver did.'},
{t:'eqbox', cap:'Step 3 · Output after the DC block', tex:'\\begin{aligned}y(t)&=A_cam_n(t)+n_I(t)\\\\\\Bigl(\\frac{S}{N}\\Bigr)_o&=\\frac{A_c^2a^2P_{m_n}}{P_{n_I}}=\\frac{A_c^2a^2P_{m_n}}{2N_0W}\\\\&=\\eta\\Bigl(\\frac{S}{N}\\Bigr)_b\\end{aligned}',
 after:'This is the coherent output without the factor $\\tfrac12$, which cancels in the ratio. The result holds only at high SNR.'},
{t:'p', text:'For example, an AM receiver works at $(S/N)_b=40$ dB with $\\eta=0.1$. At this high SNR both detectors give $\\eta(S/N)_b$, which is $40-10=30$ dB.'},

{t:'h3', text:'The envelope detector at low SNR'},
{t:'p', text:'Now let the noise be stronger than the carrier. First write out the square inside the envelope.'},
{t:'eqbox', cap:'Step 1 · Square out the envelope', tex:'V_r(t)=\\sqrt{A_c^2\\bigl(1+am_n\\bigr)^2+2A_c\\bigl(1+am_n\\bigr)n_I+n_I^2+n_Q^2}',
 after:'With noise stronger than the carrier, the first term is the smallest, so drop it.'},
{t:'p', text:'Take out the noise envelope $V_n=\\sqrt{n_I^2+n_Q^2}$. Then use $\\sqrt{1+\\epsilon}\\approx1+\\epsilon/2$ for a small $\\epsilon$.'},
{t:'eqbox', cap:'Step 2 · The message rides on the noise', tex:'\\begin{aligned}V_r(t)&\\approx V_n\\Bigl[1+\\frac{2A_cn_I}{V_n^2}\\bigl(1+am_n\\bigr)\\Bigr]^{1/2}\\\\&\\approx V_n(t)+\\frac{A_cn_I(t)}{V_n(t)}\\bigl(1+am_n(t)\\bigr)\\end{aligned}',
 after:'The message is multiplied by noise, not added to it.'},
{t:'p', text:'The additive-noise model no longer holds, and neither does $\\eta(S/N)_b$. The output loses the message. This loss at low SNR is the <b>threshold effect</b>.'},
{t:'figrow', n:2, items:[
 {svg:()=>figAmEnvOut(20), cap:'The envelope-detector output (green) and the message $0.5\\cos2\\pi t$ (dashed), with $a=0.5$ and $(S/N)_b=20$ dB. The output follows the message.', short:'The envelope-detector output at 20 dB.'},
 {svg:()=>figAmEnvOut(4), cap:'The same detector at $(S/N)_b=4$ dB. Below about $10$ dB the output stops following the message.'}
]},
{t:'p', text:'For example, an AM receiver at low SNR switches from an envelope detector to a coherent one. The threshold effect disappears. A coherent demodulator is linear, so its output is $\\tfrac12A_cam_n+\\tfrac12n_I$ at any SNR.'},

{t:'ex', hd:'Example 6.3 — transmitter power for each AM kind', rows:[
 ['Given','A message has $R_M(\\tau)=8\\,\\mathrm{sinc}^2(5000\\tau)$, with $\\mathrm{sinc}(x)=\\sin(\\pi x)/(\\pi x)$, and $|m(t)|\\le4$. The channel attenuates by $60$ dB and adds noise with $N_0/2=10^{-12}$ W/Hz.'],
 ['Find','$P_T$ and the bandwidth for $(S/N)_o=40$ dB with DSB-SC, with SSB and with conventional AM at $a=0.8$.'],
 ['Method','Transform $R_M$ for $W$ and $P_M$. Write $(S/N)_b$ as a multiple of $P_T$. Each system then multiplies it by its gain: $1$ for DSB-SC and SSB, $\\eta$ for AM.'],
 ['Step 1 · Bandwidth and power','$\\mathrm{sinc}^2(B\\tau)$ transforms to $\\frac1B\\Lambda(f/B)$, a triangle that ends at $|f|=B$. $$\\begin{aligned}S_M(f)&=1.6\\times10^{-3}\\Lambda(f/5000)\\,\\text{W/Hz}\\\\W&=5\\,\\text{kHz},\\quad P_M=R_M(0)=8\\,\\text{W}\\end{aligned}$$'],
 ['Step 2 · Baseband SNR','The noise is two-sided, $N_0/2=10^{-12}$, so $N_0=2\\times10^{-12}$ W/Hz. $$\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_b&=\\frac{P_R}{N_0W}=\\frac{P_R}{2\\times10^{-12}\\times5\\times10^{3}}\\\\&=10^{8}P_R\\end{aligned}$$'],
 ['Step 3 · Through the channel','A loss of $60$ dB is a factor $10^6$, with $P_T$ in watts. $$\\begin{aligned}P_R&=10^{-60/10}P_T=10^{-6}P_T\\\\\\Bigl(\\frac{S}{N}\\Bigr)_b&=100\\,P_T\\end{aligned}$$'],
 ['Step 4 · DSB-SC','$40$ dB is the ratio $10^4$, and DSB-SC gives $(S/N)_o=(S/N)_b$. $$\\begin{aligned}100P_T&=10^{4}\\\\P_T&=100\\,\\text{W},\\quad B_T=2W=10\\,\\text{kHz}\\end{aligned}$$'],
 ['Step 5 · SSB','SSB has the same output SNR as DSB-SC, in half the bandwidth. $$P_T=100\\,\\text{W},\\quad B_T=W=5\\,\\text{kHz}$$'],
 ['Step 6 · Normalised message and efficiency','$m_n=m/\\max|m|$, so its power is $P_M$ over the square of the peak. $$\\begin{aligned}P_{m_n}&=\\frac{P_M}{(\\max|m|)^2}=\\frac{8}{16}=0.5\\\\\\eta&=\\frac{0.64\\times0.5}{1+0.64\\times0.5}=\\frac{0.32}{1.32}=0.242\\end{aligned}$$'],
 ['Step 7 · Conventional AM','AM gives $(S/N)_o=\\eta(S/N)_b$. $$\\begin{aligned}\\eta\\cdot100P_T&=10^{4}\\\\P_T&=\\frac{100}{\\eta}=\\frac{100\\times1.32}{0.32}=412.5\\,\\text{W}\\end{aligned}$$ The bandwidth is $2W=10$ kHz, as for DSB-SC.'],
 ['Solution','DSB-SC needs $100$ W in $10$ kHz, SSB $100$ W in $5$ kHz, and AM $412.5$ W in $10$ kHz.'],
 ['Check','AM needs $412.5/100=4.1$ times the power of DSB-SC. That is $1/\\eta=1.32/0.32=4.125$, or $6.2$ dB.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExPower(0), cap:'Example 6.3: $S_M(f)=1.6\\times10^{-3}\\Lambda(f/5000)$ W/Hz. It ends at $W=5$ kHz, and its area is $P_M=8$ W.'},
 {svg:()=>figExPower(1), cap:'Example 6.3: $(S/N)_o$ against $P_T$. DSB-SC and SSB share one line (green), and AM with $a=0.8$ is dashed, $6.2$ dB lower. The red line is the $40$ dB target.'}
]},
{t:'fig', svg:()=>narrow(figExPower(2),60), cap:'Example 6.3: the transmitter power each system needs for $40$ dB, with its bandwidth above the stem. AM needs $4.1$ times the power of DSB-SC.', short:'Example 6.3: the transmitter power of each system.'},
{t:'box', kind:'err', hd:'Common error', html:'Use $P_{m_n}=0.5$, not $P_M=8$, in $\\eta$. With $P_M$ the efficiency comes out $5.12/6.12=0.837$ and $P_T=119.5$ W, far too low.'},

{t:'h3', text:'SSB and AM noise around us'},
{t:'box', kind:'def', hd:'SSB', html:'SSB collects noise in $W$, half the band of DSB-SC, and reaches the same $(S/N)_b$.'},
{t:'box', kind:'def', hd:'Conventional AM', html:'The carrier carries no message, so only the fraction $\\eta$ of the received power counts.'},
...gallery(GAL_AM),
{t:'box', kind:'warn', hd:'Threshold', html:'With no carrier, or a weak one, the envelope detector follows the noise. The message is then lost.'},

/* ---------------------------------------------------------------- 6.3 */
{t:'h2', num:'6.3', text:'Noise in angle modulation'},

{t:'h3', text:'The angle receiver with noise'},
{t:'p', text:'An angle-modulated wave carries the message in its phase $\\phi(t)$, with a fixed amplitude $A_c$. Its noise-limiting filter passes the Carson band $B_c$.'},
{t:'p', text:'Write the filtered noise by its envelope $V_n=\\sqrt{n_I^2+n_Q^2}$ and its phase $\\Phi_n$. The received signal is then the sum of two phasors.'},
{t:'eqbox', cap:'Step 1 · Noise as a phasor', tex:'r(t)=A_c\\cos\\bigl(2\\pi f_ct+\\phi\\bigr)+V_n\\cos\\bigl(2\\pi f_ct+\\Phi_n\\bigr)',
 after:'Here $n_I=V_n\\cos\\Phi_n$ and $n_Q=V_n\\sin\\Phi_n$.'},
{t:'fig', svg:()=>narrow(stack(560, [[figAngleRx(0),290],[figAngleRx(1),290]]),60), cap:'The received phasor is the carrier $A_c$ at angle $\\phi$ plus the noise phasor $V_n$ (top). Only the part of $V_n$ across the carrier turns the phase (bottom).', short:'The received phasor of an angle-modulated wave in noise.'},
{t:'p', text:'Split $V_n$ into a part along the carrier, $V_n\\cos(\\Phi_n-\\phi)$, and a part across it, $V_n\\sin(\\Phi_n-\\phi)$. The angle of the sum is set by these two sides of a right triangle.'},
{t:'eqbox', cap:'Step 2 · A strong carrier', tex:'\\begin{aligned}\\theta(t)&=\\phi+\\arctan\\frac{V_n\\sin(\\Phi_n-\\phi)}{A_c+V_n\\cos(\\Phi_n-\\phi)}\\\\&\\approx\\phi+\\frac{V_n}{A_c}\\sin(\\Phi_n-\\phi)\\end{aligned}',
 after:'With $V_n\\ll A_c$ the denominator is about $A_c$, and $\\arctan x\\approx x$ for a small $x$.'},
{t:'p', text:'A PM demodulator returns the phase $\\theta(t)$. Call the noise term of Step 2 $Y_n(t)$.'},
{t:'eqbox', cap:'Step 3 · The PM output', tex:'\\begin{aligned}\\phi&=k_pm(t)\\\\y(t)&=\\theta(t)=k_pm(t)+Y_n(t)\\end{aligned}',
 after:'$Y_n=\\tfrac{V_n}{A_c}\\sin(\\Phi_n-\\phi)$ is the phase error of Step 2.'},
{t:'p', text:'An FM demodulator returns the derivative of the phase over $2\\pi$. The derivative of the running integral gives back the message.'},
{t:'eqbox', cap:'Step 4 · The FM output', tex:'\\begin{aligned}\\phi&=2\\pi k_f\\int_{-\\infty}^{t}m(\\tau)\\,\\mathrm{d}\\tau\\\\y(t)&=\\frac{1}{2\\pi}\\,\\frac{\\mathrm{d}\\theta}{\\mathrm{d}t}=k_fm(t)+\\frac{1}{2\\pi}\\,\\frac{\\mathrm{d}Y_n}{\\mathrm{d}t}\\end{aligned}'},
{t:'p', text:'For example, a limiter fixes the amplitude of $r(t)$. The noise part along the carrier then never reaches $y(t)$. It changes only the length of the phasor, and the detector reads the phase alone.'},

{t:'h3', text:'The phase noise'},
{t:'p', text:'The phase noise $Y_n$ is needed in terms of $n_I$ and $n_Q$, whose spectra are known. Expand the sine of a difference.'},
{t:'eqbox', cap:'Step 1 · Expand the sine', tex:'\\begin{aligned}Y_n&=\\frac{V_n}{A_c}\\bigl[\\sin\\Phi_n\\cos\\phi-\\cos\\Phi_n\\sin\\phi\\bigr]\\\\&=\\frac{1}{A_c}\\bigl[n_Q(t)\\cos\\phi(t)-n_I(t)\\sin\\phi(t)\\bigr]\\end{aligned}',
 after:'Use $\\sin(x-y)=\\sin x\\cos y-\\cos x\\sin y$. Then put $V_n\\sin\\Phi_n=n_Q$ and $V_n\\cos\\Phi_n=n_I$.'},
{t:'p', text:'The message phase $\\phi(t)$ changes slowly against the noise. So hold $\\phi$ fixed and find the autocorrelation of $Y_n$, then its spectrum.'},
{t:'eqbox', cap:'Step 2 · Treat the phase as fixed', tex:'\\begin{aligned}R_{Y_n}(\\tau)&\\approx\\frac{\\cos^2\\phi\\,R_{n_Q}(\\tau)+\\sin^2\\phi\\,R_{n_I}(\\tau)}{A_c^2}\\\\S_{Y_n}(f)&\\approx\\frac{\\cos^2\\phi\\,S_{n_Q}(f)+\\sin^2\\phi\\,S_{n_I}(f)}{A_c^2}\\\\&=\\frac{S_{n_I}(f)}{A_c^2}\\end{aligned}',
 after:'The cross terms vanish because $n_I$ and $n_Q$ are uncorrelated. The two spectra are equal, and $\\cos^2\\phi+\\sin^2\\phi=1$ removes $\\phi$.'},
{t:'p', text:'The filter passes $N_0/2$ on $\\bigl||f|-f_c\\bigr|<B_c/2$. Its two bands shifted to zero add, so $S_{n_I}=N_0$ on $|f|<B_c/2$.'},
{t:'eqbox', cap:'Step 3 · The spectrum', tex:'S_{Y_n}(f)=\\frac{N_0}{A_c^2},\\qquad |f|<\\frac{B_c}{2}',
 after:'It is zero outside that band.'},
{t:'figrow', n:3, items:[
 {svg:()=>figAngleBand(0), cap:'The noise the receiver filter passes: $N_0/2$ on $\\bigl||f|-f_c\\bigr|<B_c/2$.', short:'The noise the angle receiver passes.'},
 {svg:()=>figAngleBand(1), cap:'Its in-phase part: $N_0$ on $|f|<B_c/2$. The quadrature part has the same spectrum.'},
 {svg:()=>figAngleBand(2), cap:'The phase noise $Y_n$: $N_0/A_c^2$ on $|f|<B_c/2$.'}
]},
{t:'p', text:'For example, double $A_c$. Then $S_{Y_n}=N_0/A_c^2$ is divided by $4$, which is $-6$ dB. A stronger carrier is turned less by the same noise.'},

{t:'h3', text:'Output noise spectra of PM and FM'},
{t:'p', text:'The demodulator acts on $Y_n$ as it acts on the phase. Then the lowpass filter keeps $|f|<W$.'},
{t:'eqbox', cap:'Step 1 · PM', tex:'S_{n_o}(f)=S_{Y_n}(f)=\\frac{N_0}{A_c^2},\\qquad |f|<W',
 after:'The PM detector passes $Y_n$ unchanged.'},
{t:'p', text:'The FM detector differentiates and divides by $2\\pi$. A derivative multiplies the transform by $j2\\pi f$. A filter multiplies a PSD by $|H(f)|^2$.'},
{t:'eqbox', cap:'Step 2 · The FM differentiator', tex:'\\begin{aligned}\\frac{1}{2\\pi}\\,\\frac{\\mathrm{d}}{\\mathrm{d}t}\\ &\\longleftrightarrow\\ H(f)=\\frac{j2\\pi f}{2\\pi}=jf\\\\|H(f)|^2&=f^2\\end{aligned}'},
{t:'eqbox', cap:'Step 3 · FM', tex:'S_{n_o}(f)=f^2\\,\\frac{N_0}{A_c^2}=\\frac{N_0f^2}{A_c^2},\\qquad |f|<W',
 after:'High message frequencies get the most noise. Pre-emphasis, in Section 6.4, answers this.'},
{t:'figrow', n:2, items:[
 {svg:()=>figFmPsd(0), cap:'PM: the demodulated noise is flat at $N_0/A_c^2$ on $|f|<B_c/2$. The lowpass filter keeps $|f|<W$ (dashed).'},
 {svg:()=>figFmPsd(1), cap:'FM: the demodulated noise grows as $f^2$. The filter keeps only its lowest part, $|f|<W$.'}
]},
{t:'p', text:'For example, an FM receiver has $W=15$ kHz. Its output noise PSD goes as $f^2$. At $15$ kHz it is $(15/1.5)^2=100$ times, or $20$ dB, above its value at $1.5$ kHz.'},

{t:'h3', text:'Output noise and signal power'},
{t:'p', text:'Each output noise power is the area under its spectrum over $|f|<W$.'},
{t:'eqbox', cap:'Step 1 · PM noise power', tex:'P_{n_o}=\\int_{-W}^{W}\\frac{N_0}{A_c^2}\\,\\mathrm{d}f=\\frac{2WN_0}{A_c^2}',
 after:'This is the area of a rectangle of height $N_0/A_c^2$ and width $2W$.'},
{t:'eqbox', cap:'Step 2 · FM noise power', tex:'\\begin{aligned}P_{n_o}&=\\frac{N_0}{A_c^2}\\int_{-W}^{W}f^2\\,\\mathrm{d}f=\\frac{N_0}{A_c^2}\\Bigl[\\frac{f^3}{3}\\Bigr]_{-W}^{W}\\\\&=\\frac{N_0}{A_c^2}\\cdot\\frac{2W^3}{3}=\\frac{2N_0W^3}{3A_c^2}\\end{aligned}',
 after:'The antiderivative of $f^2$ is $f^3/3$. Evaluate it at $\\pm W$ and subtract: $W^3/3-(-W^3/3)=2W^3/3$.'},
{t:'fig', svg:()=>narrow(figFmPower(3),60), cap:'FM output noise $N_0f^2/A_c^2$ over $|f|<W$ with $W=3$ kHz. Its area is $\\tfrac23W^3=18.0$ in units of $N_0/A_c^2\\cdot\\text{kHz}^2$. Doubling $W$ makes it $8$ times larger.', short:'The FM output noise power over the message band.'},
{t:'p', text:'The message part of $y(t)$ is $k_pm(t)$ for PM and $k_fm(t)$ for FM. $P_M$ is the power of the message.'},
{t:'eqbox', cap:'Step 3 · Signal power', tex:'\\text{PM: }P_{s_o}=k_p^2P_M,\\qquad \\text{FM: }P_{s_o}=k_f^2P_M'},
{t:'p', text:'For example, an FM receiver widens its message filter from $W$ to $2W$. $P_{n_o}$ grows as $W^3$, so it grows $2^3=8$ times.'},

{t:'h3', text:'Output SNR of PM and FM'},
{t:'p', text:'Divide each signal power by its noise power.'},
{t:'eqbox', cap:'Step 1 · Divide signal by noise', tex:'\\begin{aligned}\\text{PM:}\\quad\\frac{k_p^2P_M}{2WN_0/A_c^2}&=\\frac{k_p^2A_c^2P_M}{2N_0W}\\\\\\text{FM:}\\quad\\frac{k_f^2P_M}{2N_0W^3/(3A_c^2)}&=\\frac{3k_f^2A_c^2P_M}{2N_0W^3}\\end{aligned}'},
{t:'p', text:'Now bring in the indices of Chapter 4, $\\beta_p=k_p\\max|m|$ and $\\beta_f=k_f\\max|m|/W$. Write $P_M=P_{m_n}(\\max|m|)^2$. The wave has constant amplitude, so $P_R=A_c^2/2$.'},
{t:'eqbox', cap:'Step 2 · Bring in the indices', tex:'\\begin{aligned}\\text{PM:}\\quad\\frac{k_p^2A_c^2P_M}{2N_0W}&=(k_p\\max|m|)^2P_{m_n}\\,\\frac{A_c^2/2}{N_0W}\\\\&=\\beta_p^2P_{m_n}\\,\\frac{P_R}{N_0W}\\\\\\text{FM:}\\quad\\frac{3k_f^2A_c^2P_M}{2N_0W^3}&=3\\Bigl(\\frac{k_f\\max|m|}{W}\\Bigr)^2P_{m_n}\\,\\frac{A_c^2/2}{N_0W}\\\\&=3\\beta_f^2P_{m_n}\\,\\frac{P_R}{N_0W}\\end{aligned}',
 after:'For FM, split $W^3=W^2\\cdot W$ and put $W^2$ under $k_f\\max|m|$.'},
{t:'p', text:'Write $P_R/(N_0W)$ as $(S/N)_b$.'},
{t:'eqbox', cap:'Key result · PM and FM', tex:'\\begin{aligned}\\text{PM:}\\quad\\Bigl(\\frac{S}{N}\\Bigr)_o&=\\beta_p^2P_{m_n}\\Bigl(\\frac{S}{N}\\Bigr)_b\\\\\\text{FM:}\\quad\\Bigl(\\frac{S}{N}\\Bigr)_o&=3\\beta_f^2P_{m_n}\\Bigl(\\frac{S}{N}\\Bigr)_b\\end{aligned}',
 after:'This holds while the carrier is strong, $V_n\\ll A_c$.'},
{t:'fig', svg:()=>narrow(figFmGain(),60), cap:'The gain over baseband for a tone, $P_{m_n}=0.5$: FM (green) and PM (dashed). DSB-SC is the $0$ dB line and AM at $a=1$ the amber line. At $\\beta=5$, FM gains $15.7$ dB.', short:'The gain of FM and PM over baseband against the index.'},
{t:'p', text:'For example, an FM transmitter doubles its peak deviation, with the same $P_R$ and $W$. Then $\\beta_f$ doubles, and $(S/N)_o$ grows as $\\beta_f^2$: $4$ times, or $+6$ dB.'},

{t:'h3', text:'Bandwidth for SNR'},
{t:'p', text:'FM gains SNR by spending bandwidth. Write its gain through the bandwidth the channel uses.'},
{t:'eqbox', cap:'Step 1 · The bandwidth ratio', tex:'\\begin{aligned}\\Omega&=\\frac{B_c}{W}=\\frac{2(\\beta+1)W}{W}=2(\\beta+1)\\\\\\beta&=\\frac{\\Omega}{2}-1\\end{aligned}',
 after:'$B_c$ is Carson\'s bandwidth. $\\Omega$ says how many times the message bandwidth the channel uses.'},
{t:'p', text:'Put $\\beta=\\Omega/2-1$ into the FM gain $3\\beta^2P_{m_n}$.'},
{t:'eqbox', cap:'Step 2 · The gain in terms of bandwidth', tex:'\\begin{aligned}\\frac{(S/N)_o}{(S/N)_b}&=3P_{m_n}\\Bigl(\\frac{\\Omega}{2}-1\\Bigr)^2\\\\&\\approx\\frac34P_{m_n}\\,\\Omega^2,\\qquad \\Omega\\gg2\\end{aligned}',
 after:'For $\\Omega\\gg2$ the $1$ is small next to $\\Omega/2$, and $3(\\Omega/2)^2=\\tfrac34\\Omega^2$.'},
{t:'box', kind:'warn', hd:'Bandwidth against SNR', html:'Double the bandwidth of wideband FM and the output SNR grows about $4$ times, or $6$ dB. AM, DSB-SC and SSB have no such trade.'},
{t:'fig', svg:()=>narrow(figBwTrade(),60), cap:'The FM gain for a tone against $\\Omega=B_c/W$ (green), and its large-$\\Omega$ form $\\tfrac34P_{m_n}\\Omega^2$ (thin dashed). SSB and DSB-SC stay at $0$ dB whatever their bandwidth.', short:'The FM gain against the bandwidth ratio.'},
{t:'p', text:'For example, a tone is sent by FM with $\\beta_f=5$. Then $\\Omega=2(5+1)=12$, and the gain is $3\\times25\\times0.5=37.5$, or $15.7$ dB.'},

{t:'ex', hd:'Example 6.4 — power for an FM link', rows:[
 ['Given','A tone with $W=10$ kHz is sent by FM with $\\beta_f=4$. The channel attenuates by $70$ dB and adds noise with $N_0/2=10^{-14}$ W/Hz.'],
 ['Find','$B_c$ and $P_T$ for $(S/N)_o=50$ dB. Then $P_T$ for PM with $\\beta_p=4$.'],
 ['Method','Carson\'s rule gives the band. The gain over baseband gives the $(S/N)_b$ needed. Then $P_R=(S/N)_bN_0W$, and the loss gives $P_T$.'],
 ['Step 1 · Bandwidth','Use Carson\'s rule. $$B_c=2(\\beta+1)W=2(4+1)\\times10=100\\,\\text{kHz}$$'],
 ['Step 2 · Gain','A tone has $P_{m_n}=\\tfrac12$. $$3\\beta_f^2P_{m_n}=3\\times16\\times0.5=24\\quad(13.8\\,\\text{dB})$$'],
 ['Step 3 · Baseband SNR needed','$50$ dB is $10^5$. In dB the step is $50-13.8=36.2$. $$\\Bigl(\\frac{S}{N}\\Bigr)_b=\\frac{10^{5}}{24}=4167\\quad(36.2\\,\\text{dB})$$'],
 ['Step 4 · FM transmitter power','$N_0W=2\\times10^{-14}\\times10^{4}=2\\times10^{-10}$ W. A loss of $70$ dB is a factor $10^7$. $$\\begin{aligned}P_R&=\\Bigl(\\frac{S}{N}\\Bigr)_bN_0W=4167\\times2\\times10^{-10}\\\\&=8.33\\times10^{-7}\\,\\text{W}\\\\P_T&=10^{7}P_R=8.33\\,\\text{W}\\end{aligned}$$'],
 ['Step 5 · PM with the same index','PM gains only $\\beta_p^2P_{m_n}=16\\times0.5=8$. $$\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_b&=\\frac{10^5}{8}=12500\\\\P_R&=12500\\times2\\times10^{-10}=2.5\\times10^{-6}\\,\\text{W}\\\\P_T&=10^7P_R=25\\,\\text{W}\\end{aligned}$$'],
 ['Solution','$B_c=100$ kHz for both. FM needs $P_T=8.33$ W, and PM needs $25$ W, three times as much.'],
 ['Check','The FM result needs a strong carrier. In the band $B_c$ the carrier is far above the noise. $$\\frac{P_R}{N_0B_c}=\\frac{8.33\\times10^{-7}}{2\\times10^{-14}\\times10^{5}}=417$$ The two powers differ by $10\\log_{10}3=4.8$ dB, the ratio of the gains $24/8$.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExFm(0), cap:'Example 6.4: the gain over baseband for the tone, FM (green) and PM (dashed). At $\\beta=4$, FM gains $13.8$ dB and PM $9.0$ dB.'},
 {svg:()=>figExFm(1), cap:'Example 6.4: $(S/N)_o$ against $P_T$, FM (green) and PM (dashed), $4.8$ dB apart. The red line is the $50$ dB target.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Use the factor $3$ of the FM result, not the PM form $\\beta^2P_{m_n}$. Without it $P_T$ comes out $25$ W, the PM answer.'},

{t:'h3', text:'Noise in angle modulation around us'},
{t:'box', kind:'def', hd:'FM noise', html:'The discriminator differentiates the phase noise, so the output noise grows as $f^2$ across the message band.'},
{t:'box', kind:'def', hd:'Gain', html:'Above threshold, FM gives $3\\beta_f^2P_{m_n}(S/N)_b$ and PM gives $\\beta_p^2P_{m_n}(S/N)_b$.'},
...gallery(GAL_FM),
{t:'box', kind:'warn', hd:'Cost', html:'The gain needs the bandwidth $2(\\beta+1)W$. Narrowband FM, with $\\beta<1$, can be worse than baseband.'},

/* ---------------------------------------------------------------- 6.4 */
{t:'h2', num:'6.4', text:'Threshold, pre-emphasis and de-emphasis'},

{t:'h3', text:'The threshold effect in FM'},
{t:'p', text:'The FM result needs a strong carrier, $V_n\\ll A_c$. When the noise is as large as the carrier, the receiver fails in a new way.'},
{t:'eqbox', cap:'Step 1 · A weak carrier', tex:'V_n(t)\\gtrsim A_c\\ \\Longrightarrow\\ \\theta(t)\\text{ can jump by }2\\pi',
 after:'The sum of the two phasors can circle the origin. The discriminator then puts out a spike, heard as a click.'},
{t:'p', text:'Clicks set in quickly as $(S/N)_b$ falls. Measurements place the onset at a <b>threshold</b> that rises with the index.'},
{t:'eqbox', cap:'Step 2 · The threshold rule', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_{b,\\text{th}}=20(\\beta+1)',
 after:'This rule comes from measurement, not from a derivation. Above it the result $3\\beta_f^2P_{m_n}(S/N)_b$ holds.'},
{t:'p', text:'The rule has a plain meaning in the transmission band. At threshold, $P_R=20(\\beta+1)N_0W$. Divide it by the noise in Carson\'s band, $N_0B_c$.'},
{t:'eqbox', cap:'Step 3 · Meaning in the transmission band', tex:'\\begin{aligned}\\frac{P_R}{N_0B_c}&=\\frac{20(\\beta+1)N_0W}{N_0\\cdot2(\\beta+1)W}\\\\&=10\\quad(10\\,\\text{dB})\\end{aligned}',
 after:'At threshold the carrier is $10$ dB above the noise in the band $B_c$.'},
{t:'fig', svg:()=>narrow(figThreshold(),60), cap:'$(S/N)_o$ of a tone against $(S/N)_b$ for $\\beta=3$ and $\\beta=6$. Each line holds above its threshold (red dot). Below it (dotted) the formula fails and the output collapses.', short:'The FM threshold for two indices.'},
{t:'p', text:'For example, an FM link uses $\\beta_f=6$. Its threshold is $20(6+1)=140$, and $10\\log_{10}140=21.5$ dB.'},

{t:'h3', text:'Designing at the threshold'},
{t:'p', text:'A larger $\\beta$ gives more gain, but it raises the threshold. The threshold must stay below the $(S/N)_b$ that the link provides.'},
{t:'eqbox', cap:'Step 1 · The largest index', tex:'\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_b&\\ge20(\\beta+1)\\\\\\Longrightarrow\\quad\\beta&\\le\\frac{(S/N)_b}{20}-1\\end{aligned}'},
{t:'p', text:'A system that sits exactly at its threshold has $(S/N)_b=20(\\beta+1)$. Put this into the FM result.'},
{t:'eqbox', cap:'Step 2 · Output SNR at threshold', tex:'\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_o&=3\\beta^2P_{m_n}\\cdot20(\\beta+1)\\\\&=60\\beta^2(\\beta+1)P_{m_n}\\end{aligned}'},
{t:'p', text:'To meet a target with the least power, set this equal to the target and solve for $\\beta$.'},
{t:'eqbox', cap:'Step 3 · Using it', tex:'\\begin{aligned}60\\beta^2(\\beta+1)P_{m_n}&=\\Bigl(\\frac{S}{N}\\Bigr)_{o,\\text{target}}\\\\P_R&=20(\\beta+1)N_0W\\end{aligned}',
 after:'The first equation is a cubic in $\\beta$. The received power at threshold is then the least power that meets the target.'},
{t:'fig', svg:()=>narrow(figThreshDesign(),60), cap:'The output SNR of a tone when the system sits at its threshold, $30\\beta^2(\\beta+1)$, in dB. At $\\beta=4$ it is $33.8$ dB.', short:'The output SNR at threshold against the index.'},
{t:'p', text:'For example, a tone is sent by FM with $\\beta=4$, at its threshold. Then $(S/N)_o=60\\times16\\times5\\times0.5=2400$, or $33.8$ dB.'},

{t:'ex', hd:'Example 6.5 — FM design with a threshold', rows:[
 ['Given','A message with $W=5$ kHz and $P_{m_n}=0.25$ is sent by FM in at most $70$ kHz. The channel loses $50$ dB and adds noise with $N_0/2=0.5\\times10^{-10}$ W/Hz.'],
 ['Find','$P_T$ for $(S/N)_o=40$ dB, then the least $P_T$ without the bandwidth limit.'],
 ['Method','Carson\'s rule bounds $\\beta$. The FM gain gives the $(S/N)_b$ needed, which must pass the threshold. Without the limit, design at the threshold.'],
 ['Step 1 · The largest index','The band $2(\\beta+1)W$ must fit in $70$ kHz. $$\\begin{aligned}2(\\beta+1)\\times5&\\le70\\\\\\beta+1&\\le\\frac{70}{2\\times5}=7\\\\\\beta&=6\\end{aligned}$$ The largest index gives the largest gain inside the band.'],
 ['Step 2 · Gain','Use the FM result. $$3\\beta^2P_{m_n}=3\\times36\\times0.25=27\\quad(14.3\\,\\text{dB})$$'],
 ['Step 3 · Baseband SNR and the threshold','$40$ dB is $10^4$. $$\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_b&=\\frac{10^4}{27}=370.4\\quad(25.7\\,\\text{dB})\\\\20(6+1)&=140\\quad(21.5\\,\\text{dB})\\end{aligned}$$ The link sits $4.2$ dB above its threshold, so the FM result holds.'],
 ['Step 4 · Power with the limit','$N_0W=10^{-10}\\times5000=5\\times10^{-7}$ W, and $50$ dB is a factor $10^5$. $$\\begin{aligned}P_R&=370.4\\times5\\times10^{-7}=1.85\\times10^{-4}\\,\\text{W}\\\\P_T&=10^{5}P_R=18.5\\,\\text{W}\\end{aligned}$$'],
 ['Step 5 · Without the limit','Design at threshold, so $60\\beta^2(\\beta+1)\\times0.25=10^4$. That is $15\\beta^3+15\\beta^2=10^4$, solved numerically by $\\beta=8.415$. $$\\begin{aligned}P_R&=20(9.415)\\times5\\times10^{-7}=9.4\\times10^{-5}\\,\\text{W}\\\\P_T&=10^{5}P_R=9.4\\,\\text{W}\\end{aligned}$$ The bandwidth grows to $2(9.415)(5)=94$ kHz.'],
 ['Solution','With the $70$ kHz limit, $\\beta=6$ and $P_T=18.5$ W. Without it, $\\beta=8.415$, the band is $94$ kHz and $P_T=9.4$ W.'],
 ['Check','Put $\\beta=8.415$ back: $15(8.415)^3+15(8.415)^2=1.00\\times10^4$. At threshold, $(S/N)_b=20\\times9.415=188.3$ and the gain is $3(8.415)^2(0.25)=53.1$. Their product is $1.00\\times10^4$, the target.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExThresh(0), cap:'Example 6.5: the output SNR at threshold, $15\\beta^2(\\beta+1)$, against $\\beta$. The red line is the $40$ dB target, and the amber line the bandwidth limit $\\beta\\le6$.', short:'Example 6.5: the output SNR at threshold against the index.'},
 {svg:()=>figExThresh(1), cap:'Example 6.5: $P_T$ for $40$ dB against $\\beta$. Left of $\\beta=8.41$ the target sets it, right of it the threshold. The limit gives $18.5$ W, the best design $9.4$ W.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Check the threshold before using the FM result, not after. For a $30$ dB target with $\\beta=6$, $(S/N)_b=37$ falls below $140$, and the FM result no longer holds.'},

{t:'h3', text:'Pre-emphasis and de-emphasis'},
{t:'p', text:'FM output noise grows as $f^2$, so it is worst at the top of the message band. Audio has little power there. So the transmitter lifts the high frequencies, and the receiver lowers them again.'},
{t:'eqbox', cap:'Step 1 · The two filters', tex:'H_p(f)=1+j\\frac{f}{f_0},\\qquad H_d(f)=\\frac{1}{1+jf/f_0}',
 after:'$H_pH_d=1$, so the message passes both and comes out unchanged.'},
{t:'box', kind:'warn', hd:'Deviation unchanged', html:'Audio has little power near $W$, so pre-emphasis barely raises the peak deviation. Take $\\beta$ and the bandwidth as unchanged.'},
{t:'p', text:'The <b>corner frequency</b> $f_0$ is set by the time constant $\\tau=RC$ of the filter. FM broadcasting in the Americas uses $\\tau=75\\ \\mu$s.'},
{t:'eqbox', cap:'Step 2 · The corner frequency', tex:'\\begin{aligned}f_0&=\\frac{1}{2\\pi\\tau}\\\\&=\\frac{1}{2\\pi\\times75\\times10^{-6}}=2122\\ \\text{Hz}\\end{aligned}'},
{t:'p', text:'The noise enters after the transmitter, so it passes only $H_d$. Multiply the FM noise PSD by $|H_d(f)|^2=1/(1+f^2/f_0^2)$.'},
{t:'eqbox', cap:'Step 3 · The noise after de-emphasis', tex:'\\begin{aligned}S_{n_{PD}}(f)&=\\frac{N_0f^2}{A_c^2}\\,|H_d(f)|^2\\\\&=\\frac{N_0f^2/A_c^2}{1+f^2/f_0^2},\\qquad |f|<W\\end{aligned}',
 after:'Above $f_0$ the noise PSD levels off at $N_0f_0^2/A_c^2$.'},
{t:'figrow', n:3, items:[
 {svg:()=>figPreemph(0), cap:'FM output noise $N_0f^2/A_c^2$ (red) and an audio spectrum $S_M(f)$ that falls with $f$, up to $W=15$ kHz.', short:'FM output noise and an audio spectrum.'},
 {svg:()=>figPreemph(1), cap:'The filters for $75\\ \\mu$s. $|H_p|^2$ rises and $|H_d|^2$ falls by the same number of decibels, about the corner $f_0$.'},
 {svg:()=>figPreemph(2), cap:'The noise after de-emphasis (green): flat above $f_0$, far below $N_0f^2/A_c^2$ (dashed).', short:'The noise after de-emphasis.'}
]},
{t:'p', text:'For example, a de-emphasis filter with $\\tau=50\\ \\mu$s has $f_0=1/(2\\pi\\times50\\times10^{-6})=3183$ Hz.'},

{t:'h3', text:'The gain of de-emphasis'},
{t:'p', text:'The signal passes both filters unchanged. So the SNR gain is the ratio of the noise powers without and with de-emphasis. First rewrite the integrand.'},
{t:'eqbox', cap:'Step 1 · Split the integrand', tex:'\\begin{aligned}\\frac{f^2}{1+f^2/f_0^2}&=\\frac{f_0^2f^2}{f_0^2+f^2}\\\\&=f_0^2\\Bigl[1-\\frac{f_0^2}{f_0^2+f^2}\\Bigr]\\end{aligned}',
 after:'Multiply top and bottom by $f_0^2$, then write $f^2=(f_0^2+f^2)-f_0^2$.'},
{t:'eqbox', cap:'Step 2 · Integrate', tex:'\\begin{aligned}P_{n_{PD}}&=\\frac{N_0}{A_c^2}\\int_{-W}^{W}\\frac{f^2}{1+f^2/f_0^2}\\,\\mathrm{d}f\\\\&=\\frac{2N_0}{A_c^2}\\,f_0^2\\Bigl[f-f_0\\arctan\\frac{f}{f_0}\\Bigr]_0^W\\\\&=\\frac{2N_0f_0^3}{A_c^2}\\Bigl[\\frac{W}{f_0}-\\arctan\\frac{W}{f_0}\\Bigr]\\end{aligned}',
 after:'The integrand is even, so take twice $\\int_0^W$. Use $\\int\\frac{\\mathrm{d}f}{f_0^2+f^2}=\\frac{1}{f_0}\\arctan\\frac{f}{f_0}$.'},
{t:'p', text:'Divide the FM noise power $2N_0W^3/(3A_c^2)$ by this result. The factors $2N_0/A_c^2$ cancel.'},
{t:'eqbox', cap:'Key result · Noise reduction', tex:'\\begin{aligned}\\frac{2N_0W^3/(3A_c^2)}{P_{n_{PD}}}&=\\frac{W^3}{3f_0^3\\bigl[W/f_0-\\arctan(W/f_0)\\bigr]}\\\\&=\\frac{(W/f_0)^3}{3\\bigl[W/f_0-\\arctan(W/f_0)\\bigr]}\\end{aligned}',
 after:'The signal is unchanged, so $(S/N)_o$ grows by this factor.'},
{t:'fig', svg:()=>narrow(figPreGain(),60), cap:'Noise reduction against $W/f_0$. At $W=15$ kHz, $75\\ \\mu$s ($W/f_0=7.07$) gives $13.2$ dB and $50\\ \\mu$s ($4.71$) gives $10.2$ dB.', short:'The noise reduction of de-emphasis.'},
{t:'p', text:'For example, move $f_0$ above $W$. With $W/f_0<1$ the filter hardly acts inside the band, so the reduction shrinks toward $1$.'},

{t:'ex', hd:'Example 6.6 — de-emphasis in an FM receiver', rows:[
 ['Given','An FM receiver with $W=15$ kHz and $\\beta_f=4$ carries audio with $P_{m_n}=0.5$. It uses a matched pre-emphasis and de-emphasis pair with $\\tau=50\\ \\mu$s, and works at $(S/N)_b=25$ dB. Take the peak deviation as unchanged by pre-emphasis.'],
 ['Find','Whether the link is above threshold, the noise reduction, and $(S/N)_o$.'],
 ['Method','Compare $(S/N)_b$ with $20(\\beta+1)$. Find $f_0$ and $W/f_0$, then the reduction. Gains multiply, so their decibels add to $(S/N)_b$.'],
 ['Step 1 · Threshold','$20(4+1)=100$, or $20$ dB. This is below $25$ dB, so the link is above threshold.'],
 ['Step 2 · Corner and ratio','$f_0=1/(2\\pi\\tau)$, with $\\tau$ in seconds. $$\\begin{aligned}f_0&=\\frac{1}{2\\pi\\times50\\times10^{-6}}=3183\\,\\text{Hz}\\\\\\frac{W}{f_0}&=2\\pi\\tau W=2\\pi\\times50\\times10^{-6}\\times15000\\\\&=4.712\\end{aligned}$$ Use $2\\pi\\tau W$ rather than $15000/3183$. The rounded $f_0$ moves the fourth figure.'],
 ['Step 3 · Noise reduction','Carry one more figure, $W/f_0=4.7124$. Then $\\arctan4.7124=1.3617$ rad, with the calculator set to radians. $$\\begin{aligned}\\frac{4.7124^3}{3\\,[4.7124-\\arctan4.7124]}&=\\frac{104.6}{3\\times3.351}\\\\&=10.41\\quad(10.2\\,\\text{dB})\\end{aligned}$$'],
 ['Step 4 · Add the gains in dB','The FM gain is $24$. $$\\begin{aligned}3\\beta_f^2P_{m_n}&=3\\times16\\times0.5=24\\quad(13.8\\,\\text{dB})\\\\\\Bigl(\\frac{S}{N}\\Bigr)_o&=25+13.8+10.2=49.0\\,\\text{dB}\\end{aligned}$$'],
 ['Solution','The link is above threshold. De-emphasis lowers the noise $10.41$ times, or $10.2$ dB, and $(S/N)_o=49.0$ dB.'],
 ['Check','Take the same ratio from the two noise integrals, with $2N_0/A_c^2$ cancelled. $$\\frac{W^3/3}{f_0^3[W/f_0-\\arctan(W/f_0)]}=\\frac{1.125\\times10^{12}}{3.225\\times10^{10}\\times3.351}=10.41$$']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExPre(0), cap:'Example 6.6: the output noise without de-emphasis (dashed) and with it (green, shaded). The shaded area is $10.4$ times smaller than the area under the dashed curve.', short:'Example 6.6: the output noise with and without de-emphasis.'},
 {svg:()=>figExPre(1), cap:'Example 6.6: the SNR at each stage, $25.0$ dB at baseband, $38.8$ dB after the FM gain and $49.0$ dB after de-emphasis.', short:'Example 6.6: the SNR at each stage.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Use $f_0=1/(2\\pi\\tau)=3183$ Hz, not $f_0=1/\\tau=20$ kHz. With $1/\\tau$, $W/f_0=0.75$ and the gain comes out $1.32$, or $1.2$ dB, far too small.'},

{t:'h3', text:'Threshold and pre-emphasis around us'},
{t:'box', kind:'def', hd:'Pre-emphasis', html:'The transmitter lifts the high frequencies and the receiver lowers them again. The message is unchanged and the treble noise falls.'},
{t:'box', kind:'def', hd:'Threshold', html:'Below $(S/N)_b=20(\\beta+1)$, clicks appear and the output SNR collapses.'},
...gallery(GAL_PRE),
{t:'box', kind:'warn', hd:'Design', html:'A larger $\\beta$ gives more gain but raises the threshold. The best design sits just above it.'},

/* ---------------------------------------------------------------- 6.5 */
{t:'h2', num:'6.5', text:'Comparison of analog modulation systems'},

{t:'h3', text:'Bandwidth efficiency'},
{t:'p', text:'Three measures compare the analog systems: bandwidth, power and ease of implementation. Bandwidth comes first.'},
{t:'eqbox', cap:'Step 1 · Transmission bandwidth', tex:'B_T=\\begin{cases}W,&\\text{SSB}\\\\2W,&\\text{DSB-SC, AM}\\\\2(\\beta+1)W,&\\text{FM, PM}\\end{cases}',
 after:'VSB lies between SSB and DSB-SC. The FM value is Carson\'s rule.'},
{t:'p', text:'The <b>bandwidth efficiency</b> $W/B_T$ is the share of the channel that the message itself would fill.'},
{t:'eqbox', cap:'Step 2 · Bandwidth efficiency', tex:'\\frac{W}{B_T}=1,\\quad\\frac12,\\quad\\frac{1}{2(\\beta+1)}',
 after:'A busy band, such as short-wave radio, favours SSB.'},
{t:'fig', svg:()=>narrow(figCmpBw(),60), cap:'Transmission bandwidth over message bandwidth. SSB uses $W$, DSB-SC and AM use $2W$, and FM uses $2(\\beta+1)W$: $6W$ at $\\beta=2$ and $12W$ at $\\beta=5$.', short:'The transmission bandwidth of each system.'},
{t:'p', text:'For example, a $120$ kHz channel carries a message with $W=8$ kHz by FM. Then $2(\\beta+1)\\times8=120$ gives $\\beta+1=7.5$, so the largest index is $\\beta=6.5$.'},

{t:'h3', text:'Power efficiency'},
{t:'p', text:'The second measure is the output SNR each system gives at the same received power. The key results of the earlier sections give it as a gain over $(S/N)_b$.'},
{t:'eqbox', cap:'Step 1 · Gain over baseband', tex:'\\frac{(S/N)_o}{(S/N)_b}=\\begin{cases}1,&\\text{DSB-SC, SSB}\\\\\\eta<1,&\\text{AM}\\\\3\\beta_f^2P_{m_n},&\\text{FM above threshold}\\end{cases}'},
{t:'p', text:'$(S/N)_b$ grows in step with $P_T$. So a system with gain $g$ needs $1/g$ times the power of a system with gain $1$.'},
{t:'eqbox', cap:'Step 2 · Transmitter power for equal output', tex:'\\frac{P_{T,\\text{AM}}}{P_{T,\\text{SSB}}}=\\frac{1}{\\eta},\\qquad \\frac{P_{T,\\text{FM}}}{P_{T,\\text{SSB}}}=\\frac{1}{3\\beta_f^2P_{m_n}}'},
{t:'box', kind:'ok', hd:'Result', html:'Above threshold and with $3\\beta_f^2P_{m_n}>1$, FM is the most power-efficient and AM the least. FM pays for it in bandwidth.'},
{t:'fig', svg:()=>narrow(figCmpSnr(),60), cap:'$(S/N)_o$ of a tone against $(S/N)_b$. SSB and DSB-SC share one line, AM with $a=1$ is dashed, and FM is drawn for $\\beta=2$ and $\\beta=5$. The FM lines are dotted below threshold.', short:'The output SNR of each system against the baseband SNR.'},
{t:'p', text:'For example, a tone is sent by AM with $a=1$ or by FM with $\\beta=5$. FM gains $37.5$ and AM $\\tfrac13$. So FM needs $37.5\\div\\tfrac13=112.5$ times less power, or $20.5$ dB less.'},

{t:'h3', text:'Ease of implementation'},
{t:'p', text:'The third measure is the receiver each system needs.'},
{t:'fig', svg:()=>narrow(figCmpImpl(),64), cap:'Three receivers. AM needs a diode and an RC filter. DSB-SC and SSB need a local carrier in phase, from a phase-locked loop. FM needs a limiter and a discriminator.', short:'The receivers of AM, DSB-SC and FM.'},
{t:'box', kind:'def', hd:'Conventional AM', html:'The envelope detector needs no carrier at the receiver. One transmitter serves many cheap receivers, so broadcast AM spends power on the carrier.'},
{t:'box', kind:'warn', hd:'DSB-SC and SSB', html:'A phase error costs a DSB-SC detector $\\cos^2\\phi$ of its SNR, so the receiver must recover the carrier. In SSB it mixes in $\\hat m(t)$ and distorts the message. SSB also needs a sharp sideband filter.'},
{t:'box', kind:'ok', hd:'FM', html:'The message is in the phase. So a limiter removes amplitude changes, and the transmitter amplifier may be nonlinear.'},

{t:'ex', hd:'Example 6.7 — AM, SSB and FM in one channel', rows:[
 ['Given','A message with $W=8$ kHz and $P_{m_n}=0.2$ is sent with $P_T=5$ kW over a $120$ kHz channel. The loss is $80$ dB, and $N_0/2=10^{-12}$ W/Hz.'],
 ['Find','$(S/N)_o$ for AM with $a=0.9$, for SSB, and for FM with the largest $\\beta$ the channel allows.'],
 ['Method','Find $(S/N)_b$ once, then multiply it by the gain of each system. For FM, take $\\beta$ from Carson\'s rule and check the threshold first.'],
 ['Step 1 · Received power','$80$ dB is a factor $10^8$. $$P_R=P_T\\cdot10^{-80/10}=5\\times10^{3}\\times10^{-8}=5\\times10^{-5}\\,\\text{W}$$'],
 ['Step 2 · Baseband SNR','$N_0=2\\times10^{-12}$ W/Hz. $$\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_b&=\\frac{P_R}{N_0W}=\\frac{5\\times10^{-5}}{2\\times10^{-12}\\times8000}\\\\&=3125\\quad(34.9\\,\\text{dB})\\end{aligned}$$ This is also the SSB output SNR, in $8$ kHz of the channel.'],
 ['Step 3 · Conventional AM','Use $a^2=0.81$. $$\\begin{aligned}\\eta&=\\frac{0.81\\times0.2}{1+0.162}=0.1394\\\\\\Bigl(\\frac{S}{N}\\Bigr)_o&=0.1394\\times3125=435.6\\quad(26.4\\,\\text{dB})\\end{aligned}$$ AM uses $16$ kHz and loses $8.6$ dB against SSB.'],
 ['Step 4 · Index and threshold','$$\\begin{aligned}2(\\beta+1)\\times8&=120\\ \\Longrightarrow\\ \\beta=6.5\\\\20(\\beta+1)&=150<3125\\end{aligned}$$ The link is $13.2$ dB above its threshold, so the FM result holds.'],
 ['Step 5 · FM output','$$\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_o&=3\\times6.5^2\\times0.2\\times3125\\\\&=25.35\\times3125=79219\\quad(49.0\\,\\text{dB})\\end{aligned}$$ FM fills the whole $120$ kHz to earn this gain.'],
 ['Solution','AM gives $26.4$ dB, SSB $34.9$ dB and FM $49.0$ dB.'],
 ['Check','FM over AM is $25.35/0.1394=182$, or $22.6$ dB. The dB values agree: $49.0-26.4=22.6$.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExCmp(0), cap:'Example 6.7: the output SNR of each system in dB, from the same $5$ kW transmitter.', short:'Example 6.7: the output SNR of each system.'},
 {svg:()=>figExCmp(1), cap:'Example 6.7: the FM output SNR at $(S/N)_b=3125$ against $\\beta$. The channel limits $\\beta$ to $6.5$ (amber), where $(S/N)_o=49.0$ dB.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Use $a^2=0.81$ in $\\eta$, not $a=0.9$. With $0.9$ the efficiency comes out $0.153$ and the AM answer $0.4$ dB too high.'},

{t:'h3', text:'Comparing systems around us'},
{t:'box', kind:'def', hd:'Bandwidth', html:'SSB is the most frugal. FM uses $2(\\beta+1)$ times the message bandwidth.'},
{t:'box', kind:'def', hd:'Power', html:'Above threshold and with $3\\beta_f^2P_{m_n}>1$, FM needs the least power and AM the most.'},
...gallery(GAL_CMP),
{t:'box', kind:'warn', hd:'Simplicity', html:'AM has the simplest receiver, an envelope detector. That is why broadcast AM keeps its carrier.'},

/* ---------------------------------------------------------------- 6.6 */
{t:'h2', num:'6.6', text:'Thermal noise, noise figure and transmission loss'},

{t:'h3', text:'Thermal noise'},
{t:'p', text:'The noise of a receiver starts in its own parts. The random motion of electrons in a resistor makes a noise voltage, called <b>thermal noise</b>. Its power spectral density is known.'},
{t:'eqbox', cap:'Step 1 · The noise voltage of a resistor', tex:'S_R(f)=\\frac{2Rh|f|}{e^{h|f|/kT}-1}\\ \\ \\text{V}^2/\\text{Hz}',
 after:'$k=1.38\\times10^{-23}$ J/K is Boltzmann\'s constant and $h=6.63\\times10^{-34}$ J$\\cdot$s is Planck\'s constant. $T$ is the temperature in kelvin.'},
{t:'p', text:'At radio frequencies $h|f|$ is far below $kT$. Use $e^x\\approx1+x$ for a small $x$.'},
{t:'eqbox', cap:'Step 2 · Below a few terahertz', tex:'\\begin{aligned}\\frac{h|f|}{kT}\\ll1:\\quad e^{h|f|/kT}-1&\\approx\\frac{h|f|}{kT}\\\\\\Longrightarrow\\quad S_R(f)&\\approx2RkT\\end{aligned}',
 after:'At $290$ K, $kT/h=6\\times10^{12}$ Hz, so the noise is white at radio frequencies.'},
{t:'fig', svg:()=>narrow(figThermal(),60), cap:'The noise spectrum of a resistor over its flat value, at $290$ K and at $30$ K. It is flat while $hf\\ll kT$, which holds at every radio frequency.', short:'The thermal noise spectrum of a resistor.'},
{t:'p', text:'A source of resistance $R$ gives a matched load $R$ half its voltage. So the load receives a quarter of $S_R/R$.'},
{t:'eqbox', cap:'Step 3 · Into a matched load', tex:'S_n(f)=\\frac{S_R(f)}{4R}=\\frac{kT}{2}\\ \\ \\text{W/Hz}\\ \\Longrightarrow\\ N_0=kT',
 after:'At $T_0=290$ K, $N_0=1.38\\times10^{-23}\\times290=4\\times10^{-21}$ W/Hz.'},
{t:'p', text:'For example, a receiver is cooled from $290$ K to $29$ K. $N_0=kT$ falls by a factor $10$, or $10$ dB.'},

{t:'h3', text:'Noise-equivalent bandwidth'},
{t:'p', text:'A real filter has no sharp edges. Its noise output is described by the width of an ideal filter that passes the same noise power.'},
{t:'eqbox', cap:'Step 1 · White noise through a filter', tex:'P_{n_o}=\\frac{N_0}{2}\\int_{-\\infty}^{\\infty}|H(f)|^2\\,\\mathrm{d}f',
 after:'The output PSD is $\\frac{N_0}{2}|H(f)|^2$, and its area is the output power.'},
{t:'p', text:'Compare it with an ideal filter of gain $G$, the peak of $|H(f)|^2$, and width $B_{\\text{neq}}$ on each side. That filter passes $\\frac{N_0}{2}\\cdot2GB_{\\text{neq}}$.'},
{t:'eqbox', cap:'Step 2 · The definition', tex:'\\begin{aligned}B_{\\text{neq}}&=\\frac{1}{2G}\\int_{-\\infty}^{\\infty}|H(f)|^2\\,\\mathrm{d}f,\\qquad G=\\max|H(f)|^2\\\\P_{n_o}&=GN_0B_{\\text{neq}}\\end{aligned}',
 after:'The <b>noise-equivalent bandwidth</b> $B_{\\text{neq}}$ makes the ideal filter pass the same noise power.'},
{t:'p', text:'An RC lowpass filter has $|H(f)|^2=1/(1+(f/f_3)^2)$, with $f_3$ its $3$ dB frequency, so $G=1$. Substitute $u=f/f_3$, $\\mathrm{d}f=f_3\\,\\mathrm{d}u$, with the same infinite limits.'},
{t:'eqbox', cap:'Step 3 · An RC lowpass filter', tex:'\\begin{aligned}\\int_{-\\infty}^{\\infty}\\frac{\\mathrm{d}f}{1+(f/f_3)^2}&=f_3\\int_{-\\infty}^{\\infty}\\frac{\\mathrm{d}u}{1+u^2}\\\\&=f_3\\bigl[\\arctan u\\bigr]_{-\\infty}^{\\infty}=\\pi f_3\\\\B_{\\text{neq}}&=\\frac{\\pi}{2}f_3\\end{aligned}',
 after:'$\\arctan u$ runs from $-\\pi/2$ to $\\pi/2$.'},
{t:'fig', svg:()=>narrow(figNoiseBw(),60), cap:'$|H(f)|^2$ of an RC lowpass filter (amber) and the ideal filter of the same peak and the same area (violet, dashed). Its width is $B_{\\text{neq}}=\\tfrac{\\pi}{2}f_3$.', short:'The noise-equivalent bandwidth of an RC filter.'},
{t:'p', text:'For example, an RC filter with $f_3=10$ kHz has $B_{\\text{neq}}=\\tfrac{\\pi}{2}\\times10=15.7$ kHz.'},

{t:'h3', text:'Effective noise temperature'},
{t:'p', text:'An amplifier adds noise of its own. That noise is described by an equivalent temperature at its input.'},
{t:'eqbox', cap:'Step 1 · Output noise of a real amplifier', tex:'P_{n_o}=GkTB_{\\text{neq}}+P_{n_i}',
 after:'The first term is the source noise, $N_0=kT$, amplified by $G$ over $B_{\\text{neq}}$. $P_{n_i}$ is the noise the amplifier adds at its output.'},
{t:'eqbox', cap:'Step 2 · Define the temperature', tex:'\\begin{aligned}T_e&=\\frac{P_{n_i}}{GkB_{\\text{neq}}}\\\\P_{n_o}&=GkB_{\\text{neq}}(T+T_e)\\end{aligned}',
 after:'The <b>effective noise temperature</b> $T_e$ is the source temperature that would give the same added noise.'},
{t:'fig', svg:()=>narrow(figNoiseTemp(),64), cap:'The internal noise of the amplifier is moved to its input as a second source of temperature $T_e$. The output noise is that of a noiseless amplifier fed at $T+T_e$.', short:'The effective noise temperature of an amplifier.'},
{t:'p', text:'A signal of power $P_s$ at the input leaves with the power $GP_s$. Divide it by the output noise.'},
{t:'eqbox', cap:'Step 3 · The SNR it costs', tex:'\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_o&=\\frac{GP_s}{GkB_{\\text{neq}}(T+T_e)}\\\\&=\\frac{P_s}{kTB_{\\text{neq}}}\\cdot\\frac{1}{1+T_e/T}=\\frac{(S/N)_i}{1+T_e/T}\\end{aligned}',
 after:'$(S/N)_i=P_s/(kTB_{\\text{neq}})$ is the SNR at the input. The amplifier can only lower it.'},
{t:'p', text:'For example, an amplifier with $T_e=50$ K is fed by an antenna at $T=50$ K. It divides the SNR by $1+T_e/T=2$, a cost of $3$ dB.'},

{t:'h3', text:'Noise figure'},
{t:'p', text:'The cost of $T_e$ depends on the source temperature. The <b>noise figure</b> $F$ fixes the source at a standard $T_0=290$ K, so amplifiers can be compared.'},
{t:'eqbox', cap:'Step 1 · The definition', tex:'F=1+\\frac{T_e}{T_0},\\qquad T_0=290\\ \\text{K}'},
{t:'p', text:'Put $T=T_0$ into Step 3 of the effective noise temperature.'},
{t:'eqbox', cap:'Step 2 · Meaning', tex:'T=T_0:\\quad \\Bigl(\\frac{S}{N}\\Bigr)_o=\\frac{(S/N)_i}{1+T_e/T_0}=\\frac{(S/N)_i}{F}',
 after:'$F\\ge1$, and a noiseless amplifier has $F=1$.'},
{t:'eqbox', cap:'Step 3 · In decibels', tex:'F_{\\text{dB}}=10\\log_{10}F,\\qquad T_e=(F-1)T_0',
 after:'For $F=6$ dB, $F=10^{0.6}=3.98$ and $T_e=(10^{0.6}-1)\\times290=865$ K.'},
{t:'fig', svg:()=>narrow(figNoiseFig(),60), cap:'The SNR an amplifier costs, $-10\\log_{10}F$, against $T_e$ for a source at $290$ K. At $T_e=290$ K the SNR halves: $F=2$, or $3$ dB.', short:'The SNR an amplifier costs against its noise temperature.'},
{t:'p', text:'For example, an amplifier with $T_e=145$ K has $F=1+145/290=1.5$, and $10\\log_{10}1.5=1.8$ dB.'},

{t:'h3', text:'Cascaded amplifiers'},
{t:'p', text:'A receiver is a chain of stages. Each stage amplifies the noise before it and adds its own. Start with two stages, of gains $G_1$, $G_2$ and temperatures $T_{e1}$, $T_{e2}$.'},
{t:'eqbox', cap:'Step 1 · Two stages', tex:'P_{n_o}=G_1G_2kB(T+T_{e1})+G_2kBT_{e2}',
 after:'Stage 1 sees the source and its own noise, and both pass $G_1G_2$. Stage 2 adds $kBT_{e2}$, amplified by $G_2$ only.'},
{t:'p', text:'Refer the output noise to the input. Take out the factor $G_1G_2kB$.'},
{t:'eqbox', cap:'Step 2 · Refer it to the input', tex:'\\begin{aligned}P_{n_o}&=G_1G_2kB\\Bigl(T+T_{e1}+\\frac{T_{e2}}{G_1}\\Bigr)\\\\T_e&=T_{e1}+\\frac{T_{e2}}{G_1}\\end{aligned}'},
{t:'p', text:'Divide by $T_0$, add $1$, and use $T_{ei}=(F_i-1)T_0$ for each stage.'},
{t:'eqbox', cap:'Step 3 · The noise figure', tex:'\\begin{aligned}F&=1+\\frac{T_e}{T_0}\\\\&=\\Bigl(1+\\frac{T_{e1}}{T_0}\\Bigr)+\\frac{1}{G_1}\\,\\frac{T_{e2}}{T_0}\\\\&=F_1+\\frac{F_2-1}{G_1}\\end{aligned}'},
{t:'p', text:'A third stage adds its own term in the same way, divided by the gain of both stages before it.'},
{t:'eqbox', cap:'Key result · Friis formula', tex:'F=F_1+\\frac{F_2-1}{G_1}+\\frac{F_3-1}{G_1G_2}+\\cdots',
 after:'Gains are ratios, not dB. A low-noise first stage with high gain sets the noise of the whole chain.'},
{t:'figrow', n:2, items:[
 {svg:()=>figFriis(0), cap:'Three stages in a chain, each with a gain and a noise figure.'},
 {svg:()=>figFriis(1), cap:'The share of each stage in $F-1$ for Example 6.8, LNA first. A stage counts less the more gain sits before it.'}
]},
{t:'p', text:'For example, stage 1 has $F_1=2$ and $G_1=10$, and stage 2 has $F_2=11$. Then $F=2+(11-1)/10=3$.'},

{t:'ex', hd:'Example 6.8 — a receiver front end', rows:[
 ['Given','Three stages are in cascade. A low-noise amplifier (LNA) has $G=20$ dB and $F=1.5$ dB. A mixer has $G=-6$ dB and $F=6$ dB. An IF amplifier has $G=30$ dB and $F=10$ dB.'],
 ['Find','$F$ and $T_e$ of the chain in this order, then both again with the mixer first.'],
 ['Method','Turn every gain and noise figure into a ratio $10^{x/10}$. Then apply the Friis formula in each order, and use $T_e=(F-1)T_0$.'],
 ['Step 1 · Ratios','Each value in dB becomes $10^{x/10}$. $$\\begin{aligned}F_1&=10^{1.5/10}=1.413,&G_1&=10^{20/10}=100\\\\F_2&=10^{6/10}=3.981,&G_2&=10^{-6/10}=0.251\\\\F_3&=10^{10/10}=10\\end{aligned}$$'],
 ['Step 2 · LNA first','The mixer adds little, because the LNA gain divides it. $$\\begin{aligned}F&=1.413+\\frac{2.981}{100}+\\frac{9}{100\\times0.251}\\\\&=1.413+0.030+0.358\\\\&=1.801\\quad(2.55\\,\\text{dB})\\end{aligned}$$'],
 ['Step 3 · Its temperature','$$T_e=(F-1)T_0=0.801\\times290=232\\,\\text{K}$$'],
 ['Step 4 · Mixer first','The LNA term is now divided by the mixer gain $0.251$, so it counts four times more. The IF term keeps the same divisor, $G_1G_2$. $$\\begin{aligned}F&=3.981+\\frac{0.41254}{0.25119}+\\frac{9}{0.25119\\times100}\\\\&=3.9811+1.6423+0.3583\\\\&=5.982\\quad(7.77\\,\\text{dB})\\end{aligned}$$'],
 ['Step 5 · Its temperature','Keep four figures of $F$ here: $F=5.982$. $$T_e=(F-1)T_0=4.982\\times290=1445\\,\\text{K}$$'],
 ['Solution','LNA first: $F=1.801$, or $2.55$ dB, and $T_e=232$ K. Mixer first: $F=5.98$, or $7.77$ dB, and $T_e=1445$ K.'],
 ['Check','The two orders differ by $7.77-2.55=5.2$ dB. With the LNA first, the three shares of $F-1$ are $0.413+0.030+0.358=0.801$, as Step 2 gives.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExFriis(0), cap:'Example 6.8: the noise figure of the chain in the two orders, $2.55$ dB with the LNA first and $7.77$ dB with the mixer first.', short:'Example 6.8: the noise figure in the two orders.'},
 {svg:()=>figExFriis(1), cap:'Example 6.8: the system noise temperature, $232$ K with the LNA first and $1445$ K with the mixer first.', short:'Example 6.8: the system noise temperature in the two orders.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Use ratios in the Friis formula, not noise figures in dB. Adding $1.5+6+10=17.5$ dB ignores the gain that divides each later stage.'},

{t:'h3', text:'Transmission loss'},
{t:'p', text:'The channel between the transmitter and the receiver loses power. The <b>loss</b> $L$ is the ratio of the sent power to the received power.'},
{t:'eqbox', cap:'Step 1 · The definition', tex:'\\begin{aligned}L&=\\frac{P_T}{P_R}\\\\L_{\\text{dB}}&=10\\log_{10}L=P_{T,\\text{dBW}}-P_{R,\\text{dBW}}\\end{aligned}',
 after:'In dB, the losses of parts in a row add.'},
{t:'p', text:'A cable loses the same share of the power in each kilometre. So its loss in dB grows in step with the length $d$.'},
{t:'eqbox', cap:'Step 2 · A cable', tex:'L_{\\text{dB}}=\\alpha d=3\\ \\tfrac{\\text{dB}}{\\text{km}}\\times15\\ \\text{km}=45\\ \\text{dB}'},
{t:'p', text:'In free space the power spreads out over a sphere. The loss grows as the square of the distance over the wavelength $\\lambda$.'},
{t:'eqbox', cap:'Step 3 · Free space', tex:'\\begin{aligned}L&=\\Bigl(\\frac{4\\pi d}{\\lambda}\\Bigr)^2=\\Bigl(\\frac{4\\pi\\times25000}{150}\\Bigr)^2\\\\&=4.39\\times10^6\\quad(66.4\\ \\text{dB})\\end{aligned}',
 after:'At $2$ MHz, $\\lambda=c/f=3\\times10^8/(2\\times10^6)=150$ m. Doubling $d$ multiplies $L$ by $4$, which adds $6$ dB.'},
{t:'fig', svg:()=>narrow(figTxLoss(),60), cap:'Loss against distance: a cable at $3$ dB/km (amber) and free space at $2$ MHz (violet, dashed). The cable loses $45$ dB at $15$ km, and free space $66.4$ dB at $25$ km.', short:'The loss of a cable and of free space against distance.'},
{t:'p', text:'For example, make both paths twice as long. The cable adds another $3\\times15=45$ dB. Free space adds only $6$ dB, because it goes as $d^2$.'},

{t:'h3', text:'A lossy line and its amplifier'},
{t:'p', text:'A line at room temperature is itself a noisy two-port. A matched line at $T_0$ delivers $kT_0$ noise, as the source did. The signal falls by $L$, so the SNR falls by $L$.'},
{t:'eqbox', cap:'Step 1 · The line as a two-port', tex:'G_\\ell=\\frac1L,\\qquad F_\\ell=L\\quad(\\text{line at }T_0)',
 after:'An SNR divided by $L$ is a noise figure of $L$.'},
{t:'p', text:'An amplifier of gain $G_a=L$ follows the line and restores the level. Apply the Friis formula with the line first.'},
{t:'eqbox', cap:'Step 2 · Line then amplifier', tex:'\\begin{aligned}F&=F_\\ell+\\frac{F_a-1}{G_\\ell}=L+\\frac{F_a-1}{1/L}\\\\&=L+LF_a-L=LF_a\\end{aligned}',
 after:'The amplifier noise is divided by the gain of the line, $1/L$, which multiplies it by $L$.'},
{t:'p', text:'The SNR at the input of the line is $P_T/(N_0B)$. The segment divides it by its noise figure.'},
{t:'eqbox', cap:'Step 3 · SNR after one segment', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_1=\\frac{1}{LF_a}\\cdot\\frac{P_T}{N_0B},\\qquad N_0=kT_0'},
{t:'fig', svg:()=>narrow(stack(560, [[figLossyLine(0),220],[figLossyLine(1),220]]),64), cap:'A line of loss $L$ followed by an amplifier of gain $L$ that restores the level (top), and the same segment repeated $K$ times (bottom).', short:'A lossy line with its amplifier, and K segments.'},
{t:'p', text:'For example, a line of $20$ dB is followed by an amplifier with $F_a=5$ dB. Then $F=LF_a$, and in dB $20+5=25$ dB.'},

{t:'h3', text:'Repeaters'},
{t:'p', text:'A long line can be split into $K$ equal segments, each a line of loss $L$ and an amplifier of gain $L$. Each amplifier is a <b>repeater</b>.'},
{t:'p', text:'Each segment has the noise figure $F_s=LF_a$ and the gain $\\frac1L\\cdot L=1$. The Friis formula adds $K-1$ terms $F_s-1$ to the first $F_s$, each divided by a gain of $1$.'},
{t:'eqbox', cap:'Step 1 · K segments', tex:'\\begin{aligned}F&=LF_a+\\frac{LF_a-1}{1}+\\cdots+\\frac{LF_a-1}{1}\\\\&=LF_a+(K-1)(LF_a-1)\\\\&=KLF_a-(K-1)\\end{aligned}'},
{t:'eqbox', cap:'Key result · Repeatered line', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_o\\approx\\frac{1}{KLF_a}\\cdot\\frac{P_T}{N_0B}',
 after:'This holds when $LF_a\\gg1$, so $K-1$ is small against $KLF_a$.'},
{t:'p', text:'Without repeaters the whole line is one loss $L^K$. Compare the two designs in dB.'},
{t:'eqbox', cap:'Step 2 · Against one long line', tex:'\\begin{aligned}\\text{one line: }&L^K\\ \\Longrightarrow\\ K\\,L_{\\text{dB}}\\\\\\text{repeaters: }&KL\\ \\Longrightarrow\\ 10\\log_{10}K+L_{\\text{dB}}\\end{aligned}',
 after:'Without repeaters the losses multiply. With them the noise grows only $K$ times.'},
{t:'fig', svg:()=>narrow(figRepK(),60), cap:'The output SNR of Example 6.9 against the number of segments $K$, for a fixed $P_T=318$ pW and $360$ dB of total loss. More repeaters mean less loss per segment.', short:'The output SNR of a repeatered line against the number of segments.'},
{t:'p', text:'For example, double the number of identical segments at a fixed segment loss. $F\\approx KLF_a$ doubles, so $P_T$ must double, which is $3$ dB.'},

{t:'ex', hd:'Example 6.9 — a repeatered cable', rows:[
 ['Given','A cable of $240$ km loses $1.5$ dB/km. It carries $B=5$ kHz with $N_0=kT_0=4\\times10^{-21}$ W/Hz, and needs $(S/N)_o=35$ dB. Every amplifier has $F_a=6$ dB.'],
 ['Find','$P_T$ with one amplifier at the end of the line, then with a repeater every $12$ km.'],
 ['Method','Work in dB, so that every product of the link becomes a sum. One segment needs $P_T=(S/N)_oLF_aN_0B$. With $K$ segments, $LF_a$ becomes $KL_sF_a$.'],
 ['Step 1 · Losses','The loss grows with length. $$\\begin{aligned}L_{\\text{dB}}&=1.5\\times240=360\\,\\text{dB}\\\\K&=240/12=20\\\\L_{s,\\text{dB}}&=1.5\\times12=18\\,\\text{dB}\\end{aligned}$$ One segment loses $10^{1.8}=63.1$.'],
 ['Step 2 · The noise floor','$$\\begin{aligned}10\\log_{10}(N_0B)&=10\\log_{10}(4\\times10^{-21}\\times5000)\\\\&=-167.0\\,\\text{dBW}\\end{aligned}$$'],
 ['Step 3 · One amplifier at the end','Solve the one-segment result for $P_T$, then add the dB values. $$\\begin{aligned}P_T&=\\Bigl(\\frac{S}{N}\\Bigr)_oLF_aN_0B\\\\P_{T,\\text{dBW}}&=35+360+6-167.0=234.0\\,\\text{dBW}\\end{aligned}$$'],
 ['Step 4 · Twenty repeaters','$$\\begin{aligned}KL_sF_a&=20\\times63.1\\times3.981=5024\\quad(37.0\\,\\text{dB})\\\\P_{T,\\text{dBW}}&=35+37.0-167.0=-95.0\\,\\text{dBW}\\end{aligned}$$ As a ratio, $P_T=10^{3.5}\\times5024\\times2\\times10^{-17}=3.18\\times10^{-10}$ W, or $318$ pW.'],
 ['Solution','One amplifier at the end needs $234.0$ dBW, about $2.5\\times10^{23}$ W. Twenty repeaters need $-95.0$ dBW, or $318$ pW, which is $329$ dB less.'],
 ['Check','The exact sum is $F=KL_sF_a-(K-1)=5024-19=5005$. It is only $10\\log_{10}(5024/5005)=0.02$ dB less, because $L_sF_a=251\\gg1$. $$\\Bigl(\\frac{S}{N}\\Bigr)_o=\\frac{3.177\\times10^{-10}}{5005\\times2\\times10^{-17}}=3174\\quad(35.0\\,\\text{dB})$$']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExRep(0), cap:'Example 6.9: the loss of one $12$ km segment and of the whole $240$ km line. In dB they differ by the factor $K=20$.'},
 {svg:()=>figExRep(1), cap:'Example 6.9: $P_T$ in dBW, $234$ dBW with one amplifier at the end and $-95$ dBW with $20$ repeaters.', short:'Example 6.9: the transmitter power in dBW.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Use $1$ pW $=10^{-12}$ W, not $10^{-9}$ W. So $3.18\\times10^{-10}$ W is $318$ pW, not $0.318$ pW.'},

{t:'h3', text:'Noise and loss around us'},
{t:'box', kind:'def', hd:'Thermal noise', html:'A resistor at temperature $T$ delivers $kT/2$ W/Hz to a matched load, so $N_0=kT$.'},
{t:'box', kind:'def', hd:'Noise figure', html:'$F=1+T_e/T_0$. In a cascade, the first stage counts most.'},
...gallery(GAL_LOSS),
{t:'box', kind:'warn', hd:'Loss', html:'Loss in dB adds along a line. Repeaters turn the factor $L^K$ into $KL$.'},

/* ---------------------------------------------------------------- 6.7 */
{t:'h2', num:'6.7', text:'Summary'},

{t:'h3', text:'The SNR chain'},
{t:'p', text:'One chain links the results of the chapter, from the transmitter power to the demodulator output.'},
{t:'fig', svg:()=>narrow(figChain5(),64), cap:'The channel divides $P_T$ by $L$. The receiver noise $N_0W$, with $N_0=kT_0F$, sets $(S/N)_b$. The demodulator multiplies it by the gain $g$ of the modulation.', short:'The SNR chain of an analog link.'},
{t:'ol', items:[
 'The channel loses $L$: $P_R=P_T/L$.',
 'The receiver adds noise of density $N_0=kT_0F$, so $(S/N)_b=P_R/(N_0W)$.',
 'The modulation sets the gain $g$: $1$, $\\eta$ or $3\\beta^2P_{m_n}$.',
 'FM needs $(S/N)_b$ above $20(\\beta+1)$.'
]},
{t:'box', kind:'ok', hd:'Digital communication', html:'Digital communication replaces the output SNR by the probability of a wrong symbol. The same $P_R/N_0$ sets it.'},
{t:'p', text:'For example, take $P_T=10$ W, $L=100$ dB, $N_0W=10^{-13}$ W and a tone by FM with $\\beta=5$. Then $(S/N)_b=10^{-9}/10^{-13}=10^4$, or $40$ dB, far above the threshold $120$. The gain $37.5$ adds $15.7$ dB, so $(S/N)_o=55.7$ dB.'},

{t:'h3', text:'Quick check'},
{t:'p', text:'Each question needs no calculation on paper. The answer and its reason follow the question.'},
{t:'q', n:'1', text:'Baseband. $P_R=1\\ \\mu$W, $N_0=10^{-12}$ W/Hz and $W=10$ kHz. What is the baseband SNR?', ans:'$20$ dB. $P_R/(N_0W)=10^{-6}/10^{-8}=100$.'},
{t:'q', n:'2', text:'DSB-SC and SSB. Both receive the same power in the same noise. How does the SSB output SNR compare?', ans:'The same. Both reach $(S/N)_o=P_R/(N_0W)$. SSB saves bandwidth, not power.'},
{t:'q', n:'3', text:'AM efficiency. A tone by AM with $a=1$. How far below $(S/N)_b$ is the output SNR?', ans:'$4.8$ dB. $\\eta=0.5/1.5=\\tfrac13$, and $10\\log_{10}\\tfrac13=-4.8$ dB.'},
{t:'q', n:'4', text:'FM gain. A tone by FM with $\\beta_f=3$, above threshold. What is the gain over baseband?', ans:'$11.3$ dB. $3\\times9\\times0.5=13.5$.'},
{t:'q', n:'5', text:'Threshold. An FM link uses $\\beta=4$. Where is its threshold $(S/N)_{b,\\text{th}}$?', ans:'$20$ dB. $20(4+1)=100$.'},
{t:'q', n:'6', text:'Friis. Stage 1 has $F_1=2$ and $G_1=100$, and stage 2 has $F_2=11$. What is $F$ of the cascade?', ans:'$2.1$. $F=2+(11-1)/100=2.1$.'},

{t:'h3', text:'Summary of results'},
{t:'table', cap:'Summary of Chapter 6: noise in analog communication.', head:['Question','Result','Anchor'], rows:[
 ['What is the baseband SNR?','$(S/N)_b=P_R/(N_0W)$ for no carrier and an ideal lowpass filter of width $W$. Every system is compared with it at the same $P_R$.','PS CH6.1.1'],
 ['What is the output SNR of coherent DSB-SC?','$(S/N)_o=(S/N)_b$, from $A_c^2P_m/4$ over $N_0W/2$. A phase error $\\phi$ multiplies the signal power by $\\cos^2\\phi$.','PS CH6.1.2'],
 ['What is the output SNR of SSB?','$(S/N)_o=(S/N)_b$, in half the bandwidth of DSB-SC.','PS CH6.1.3'],
 ['What is the output SNR of conventional AM?','$(S/N)_o=\\eta(S/N)_b$ with $\\eta=a^2P_{m_n}/(1+a^2P_{m_n})<1$, for a coherent detector and for an envelope detector at high SNR.','PS CH6.1.4'],
 ['What does an envelope detector do at low SNR?','It multiplies the message by noise, $V_r\\approx V_n+\\frac{A_cn_I}{V_n}(1+am_n)$. This is the threshold effect.','PS CH6.1.4'],
 ['What is the phase noise of an angle receiver?','$Y_n=\\frac{1}{A_c}(n_Q\\cos\\phi-n_I\\sin\\phi)$, with $S_{Y_n}=N_0/A_c^2$ on $|f|<B_c/2$, for a strong carrier.','PS CH6.2'],
 ['What is the output noise of PM and FM?','PM: $N_0/A_c^2$, of power $2N_0W/A_c^2$. FM: $N_0f^2/A_c^2$ on $|f|<W$, of power $2N_0W^3/(3A_c^2)$.','PS CH6.2'],
 ['What is the output SNR of PM and FM?','$\\beta_p^2P_{m_n}(S/N)_b$ for PM and $3\\beta_f^2P_{m_n}(S/N)_b$ for FM, above threshold, in the band $2(\\beta+1)W$.','PS CH6.2'],
 ['Where is the FM threshold?','At $(S/N)_b=20(\\beta+1)$, a rule from measurement. At threshold, $(S/N)_o=60\\beta^2(\\beta+1)P_{m_n}$.','PS CH6.2.1'],
 ['What does de-emphasis gain?','It cuts the FM noise by $\\frac{(W/f_0)^3}{3[W/f_0-\\arctan(W/f_0)]}$, with $f_0=1/(2\\pi\\tau)$.','PS CH6.2.2'],
 ['What are the noise figure and the Friis formula?','$F=1+T_e/T_0$, $T_0=290$ K. A cascade has $F=F_1+\\frac{F_2-1}{G_1}+\\frac{F_3-1}{G_1G_2}+\\cdots$.','PS CH6.4.2'],
 ['What do repeaters do on a lossy line?','$K$ segments give $F\\approx KLF_a$, so $(S/N)_o\\approx P_T/(KLF_aN_0B)$, against a loss $L^K$ for one line.','PS CH6.4.4']
]},
{t:'box', kind:'ok', hd:'Method', html:'Find $P_R$ from $P_T$ and the loss, and $(S/N)_b$ from $N_0W$ and the noise figure. Multiply by the gain of the modulation. For FM, check the threshold first.'},

{t:'h3', text:'Projects to try'},
{t:'p', text:'Four optional projects use the chapter on real and computed signals. Each gives an aim, what it practises, a few steps and what to look for.'},
{t:'box', kind:'def', hd:'Listen to FM noise', html:'Tune an FM radio to a weak station and listen to the noise change as the signal fades.<br><b>Practises:</b> The hiss of FM above threshold. The clicks of FM near and below threshold. Why the hiss sits in the treble.<ol><li>Tune between stations and listen to the noise alone.</li><li>Tune to a weak station and move the antenna to weaken it further.</li><li>Note where smooth hiss turns into clicks.</li><li>Turn the treble down and listen to how much of the hiss goes.</li></ol><b>Look for:</b> A strong station is quiet. As it fades, the hiss grows slowly and then clicks appear all at once: the threshold.'},
{t:'box', kind:'def', hd:'The AM threshold in software', html:'Simulate an envelope detector and find where its output stops following the message.<br><b>Practises:</b> The envelope of a carrier plus noise. The output SNR measured from samples. The threshold of an envelope detector.<ol><li>Make a tone, modulate it by AM and add independent $n_I$ and $n_Q$ samples.</li><li>Take the envelope and remove its mean.</li><li>Fit the message to the output and measure the SNR for many $(S/N)_b$.</li><li>Plot the measured SNR against $\\eta(S/N)_b$.</li></ol><b>Look for:</b> The two agree at high SNR. Below a point they part quickly, and the measured SNR falls far under the line.'},
{t:'box', kind:'def', hd:'FM with and without de-emphasis', html:'Simulate an FM discriminator and measure the gain of a de-emphasis filter.<br><b>Practises:</b> The $f^2$ shape of FM output noise. The noise reduction of de-emphasis. Why the message must be pre-emphasised.<ol><li>Add noise to an unmodulated carrier and differentiate its phase.</li><li>Estimate the PSD of the output and fit it with $cf^2$.</li><li>Pass the output through $1/(1+jf/f_0)$ and measure the power in $|f|<W$.</li><li>Compare the ratio of the two powers with the formula.</li></ol><b>Look for:</b> The PSD rises as $f^2$, and de-emphasis flattens it above $f_0$. The measured ratio follows the formula.'},
{t:'box', kind:'def', hd:'A link budget', html:'Write the link budget of a real link, a satellite downlink or a long cable, from its data sheet values.<br><b>Practises:</b> Loss in dB along a path. Noise figure and noise temperature of a receiver. The margin above a threshold.<ol><li>Find the transmitter power, the distance or cable length, and the frequency.</li><li>Add the losses in dB to get $P_R$.</li><li>Find $N_0W$ in dBW from $N_0=kT_0F$ and the bandwidth.</li><li>Subtract to get $(S/N)_b$ and compare it with what the modulation needs.</li></ol><b>Look for:</b> Every product turns into a sum in dB. The margin shows how much rain, distance or ageing the link can absorb.'}

/* ---- END OF CHAPTER ---- */
];
})();
