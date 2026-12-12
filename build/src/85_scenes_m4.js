/* ==========================================================================
   Module 4 — Probability and random processes.

   Noise and messages are random signals. The module reviews the probability
   the course needs, defines a random process by its mean and autocorrelation,
   takes the power spectral density as the Fourier transform of the
   autocorrelation, follows a process through an LTI filter, and ends with
   white Gaussian noise and its bandpass form, the noise model of Module 5.

   Every result is derived step by step, one labelled equation a step, and
   every worked example is solved from the data to the final number. An
   example that does not fit one slide runs over two or three, titled
   (1/3), (2/3), (3/3). Each teaching section closes on a gallery, a
   laboratory and a code page.

   Colour, as everywhere in this course: cyan is a signal or a sample function
   of a signal process, amber a filter, violet an intermediate quantity (a
   mean, an autocorrelation, a density), green a filtered output, red an
   error or an excluded region. Noise takes no colour: its sample functions
   are drawn in the noise tone.

   Every random picture is drawn from one seeded generator, so a figure looks
   the same on every redraw, in both themes and in every screenshot.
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
const PAN = (h, o) => Object.assign({w:560,h,pad:{l:58,r:26,t:24,b:42}}, o);
/* the renderer tweens with fractional frames; these figures switch at the midpoint */
const frameOf = (v, last) => v && v.frame!=null ? Math.round(v.frame) : last;
const TAU = 2*Math.PI;

/* ---- seeded randomness -------------------------------------------------
   mulberry32 for uniforms and Box-Muller for Gaussians. A figure asks for a
   named draw; the draw is made once and kept, so a redraw never changes it. */
function rng(seed){ let a = seed>>>0;
  return () => { a = (a + 0x6D2B79F5)>>>0; let t = a;
    t = Math.imul(t ^ (t>>>15), t | 1); t ^= t + Math.imul(t ^ (t>>>7), t | 61);
    return ((t ^ (t>>>14))>>>0)/4294967296; }; }
const MEMO = {};
function uniforms(key, seed, n){ if(!MEMO[key]){ const r = rng(seed); MEMO[key] = Array.from({length:n}, r); } return MEMO[key]; }
function gaussians(key, seed, n){
  if(!MEMO[key]){ const r = rng(seed), out = [];
    while(out.length < n){ const u = Math.max(1e-12, r()), v = r(), R = Math.sqrt(-2*Math.log(u));
      out.push(R*Math.cos(TAU*v), R*Math.sin(TAU*v)); }
    MEMO[key] = out.slice(0, n); }
  return MEMO[key]; }

/* The Gaussian density and its tail Q(x). Q is computed from a rational
   approximation of the complementary error integral, accurate to 1.2e-7. */
const gpdf = (x, m, s) => Math.exp(-(x-m)*(x-m)/(2*s*s))/Math.sqrt(TAU*s*s);
function Qf(x){
  const z = Math.abs(x)/Math.SQRT2, t = 1/(1+0.5*z);
  const r = t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807
    +t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277)))))))));
  return x >= 0 ? r/2 : 1 - r/2;
}
/* Binomial coefficient and PMF. */
const choose = (n, k) => { let c = 1; for(let i=1;i<=k;i++) c = c*(n-k+i)/i; return c; };
const binom = (n, p, k) => choose(n, k)*Math.pow(p, k)*Math.pow(1-p, n-k);

/* A small filled dot for a scatter of samples. */
const dot = (a, x, y, col, r, op) => a.raw(`<circle cx="${a.sx(x).toFixed(2)}" cy="${a.sy(y).toFixed(2)}" r="${r||2.6}" fill="${col}" opacity="${op||0.55}"/>`);

/* ======================================================================
   4.0 · the navy opening
   ====================================================================== */
const NAVY = {axis:'rgba(239,231,216,.34)', tick:'#9EACB9', name:'#E6E2D9'};
const T_CY = '#4FBECE', T_GR = '#82C27B', T_VI = '#AC99DC', T_AM = '#E5B255';
function figOpenSamples(){
  const a = P.Axes({w:520,h:130,xr:[0,3],yr:[-1.3,1.3],grid:false,
    xlabel:'t\\;(\\text{ms})', ylabel:'x(t;\\omega_i)', chrome:NAVY, pad:{l:46,r:30,t:22,b:34}, xstep:1, ytarget:3});
  [[0.3,null],[2.2,'7 5'],[4.4,'2 4']].forEach(([th,d],i)=>
    a.curve(t=>Math.cos(TAU*t + th), {color:T_CY, width:2, dash:d, n:600, anim:{delay:0.3*i}}));
  return a.svg();
}
function figOpenAcf(){
  const a = P.Axes({w:520,h:130,xr:[-2,2],yr:[-0.7,0.7],grid:false,
    xlabel:'\\tau\\;(\\text{ms})', ylabel:'R_X(\\tau)', chrome:NAVY, pad:{l:46,r:30,t:22,b:34}, xstep:1, ytarget:3});
  a.curve(t=>0.5*Math.cos(TAU*t), {color:T_VI, width:2.4, n:500, anim:{delay:0.6}});
  return a.svg();
}
function figOpenPsd(){
  const a = P.Axes({w:520,h:130,xr:[-4,4],yr:[0,1.3],grid:false,
    xlabel:'f\\;(\\text{kHz})', ylabel:'S_Y(f)', chrome:NAVY, pad:{l:46,r:30,t:22,b:34}, xstep:1, yticksOverride:[]});
  a.curve(f=>0.4, {color:'#9EACB9', width:1.4, dash:'5 4', n:20});
  const H = f => 1/(1+Math.pow((Math.abs(f)-2.2)/0.45, 4));
  a.curve(f=>H(f), {color:T_AM, width:1.6, dash:'7 5', n:600});
  a.curve(f=>0.4*H(f)*H(f), {color:T_GR, width:2.4, n:600, anim:{delay:1.0}});
  return a.svg();
}

/* ======================================================================
   4.1 · probability review
   ====================================================================== */

/* A probability tree for a binary channel. L carries the edge labels:
   p0, p1 on the inputs; a00, a01, a10, a11 on the transitions; and the four
   leaf labels y00 ... y11. */
function figTree(L){
  P.hOverride = null;  /* a diagram keeps its own height */
  const Y = y => +(6 + 0.8*y).toFixed(1);   /* the tree is drawn on a 400 grid and pressed to 330 */
  const ln = (x1,y1,x2,y2,c) => ({t:'line', d:`M${x1},${Y(y1)} L${x2},${Y(y2)}`, color:c});
  const tx = (x,y,lab,anc,fs,c) => ({t:'text',x,y:Y(y),label:lab,tex:true,anchor:anc,fs,color:c});
  return P.blocks({w:560,h:330,items:[
    tx(22,226,'\\text{start}','middle',14,C.muted),
    ln(34,200,186,108,C.in), ln(34,200,186,292,C.in),
    tx(196,110,'X=0','start',17,C.in), tx(196,300,'X=1','start',17,C.in),
    tx(92,140,L.p0,'end',15,C.in), tx(92,280,L.p1,'end',15,C.in),
    ln(254,104,400,56,C.h), ln(254,112,400,156,C.h),
    ln(254,292,400,246,C.h), ln(254,300,400,346,C.h),
    tx(312,62,L.a00,'end',15,C.h), tx(326,164,L.a01,'end',15,C.h),
    tx(312,252,L.a10,'end',15,C.h), tx(326,354,L.a11,'end',15,C.h),
    tx(408,60,L.y00,'start',16,C.out), tx(408,160,L.y01,'start',16,C.out),
    tx(408,250,L.y10,'start',16,C.out), tx(408,350,L.y11,'start',16,C.out)
  ]});
}
const figTreeSym = () => figTree({p0:'p_0', p1:'p_1',
  a00:'1-\\epsilon_0', a01:'\\epsilon_0', a10:'\\epsilon_1', a11:'1-\\epsilon_1',
  y00:'Y=0', y01:'Y=1', y10:'Y=0', y11:'Y=1'});
const figTreeEx = () => figTree({p0:'0.4', p1:'0.6',
  a00:'0.98', a01:'0.02', a10:'0.05', a11:'0.95',
  y00:'Y=0:\\ 0.392', y01:'Y=1:\\ 0.008', y10:'Y=0:\\ 0.030', y11:'Y=1:\\ 0.570'});

/* The six outcomes of a die in two rows. E_2 = {4, 5, 6} is the lower row;
   the odd outcomes E_1 are ringed. The second frame fades what E_2 rules out. */
function figDie(v){
  const f = frameOf(v, 1);
  const a = P.Axes(SZ({xr:[0.2,3.8],yr:[0.2,2.9],xlabel:'',ylabel:'',grid:false,zeroAxes:false,xticksOverride:[],yticksOverride:[]}));
  const pos = k => [((k-1)%3)+1, k<=3 ? 2.2 : 1];
  a.rect(0.45, 0.55, 3.55, 1.45, {fill:C.dec.mid, stroke:C.mid, width:2});
  a.note(3.5, 0.36, 'E_2=\\{X>3\\}', {tex:true, anchor:'end', color:C.mid, fs:16});
  for(let k=1;k<=6;k++){ const [x,y] = pos(k), out = f===1 && k<=3, odd = k%2===1;
    a.raw(`<circle cx="${a.sx(x).toFixed(1)}" cy="${a.sy(y).toFixed(1)}" r="30" fill="none" stroke="${odd ? C.in : C.muted}" stroke-width="${odd ? 2.6 : 1.4}" opacity="${out ? 0.25 : 1}"/>`);
    a.note(x, y-0.12, String(k), {tex:true, anchor:'middle', color:out ? C.muted : C.ink, fs:22}); }
  a.note(0.4, 2.72, '\\text{ringed: }E_1=\\{\\text{odd}\\}', {tex:true, anchor:'start', color:C.in, fs:16});
  a.note(3.6, 2.72, '\\Omega', {tex:true, anchor:'end', color:C.muted, fs:18});
  return a.svg();
}

/* The joint probabilities of the worked example as four stems, the two
   errors in red. */
function figJointBars(){
  const a = P.Axes(SZ({xr:[0.4,4.6],yr:[0,0.68],xlabel:'(x,\\,y)',ylabel:'P(X=x,\\,Y=y)',
    xticksOverride:[1,2,3,4], xtickfmt:v=>['','(0,0)','(0,1)','(1,0)','(1,1)'][v]||'', yticksOverride:[0.2,0.4,0.6]}));
  a.stem([[1,0.392],[4,0.570]], {color:C.out});
  a.stem([[2,0.008],[3,0.030]], {color:C.err});
  a.note(1, 0.43, '0.392', {tex:true, anchor:'middle', color:C.out, fs:14});
  a.note(4, 0.61, '0.570', {tex:true, anchor:'middle', color:C.out, fs:14});
  a.note(2, 0.06, '0.008', {tex:true, anchor:'middle', color:C.err, fs:14});
  a.note(3, 0.08, '0.030', {tex:true, anchor:'middle', color:C.err, fs:14});
  return a.svg();
}

/* The number of bit errors in five bits, p = 0.2: its PMF, then its CDF. */
function figBinomCdf(v){
  const f = frameOf(v, 1), n = 5, p = 0.2;
  const pm = []; for(let k=0;k<=n;k++) pm.push([k, binom(n, p, k)]);
  if(f===0){
    const a = P.Axes(SZ({xr:[-0.6,5.6],yr:[0,0.5],xlabel:'k',ylabel:'P(X=k)',xstep:1,yticksOverride:[0.1,0.2,0.3,0.4]}));
    a.stem(pm, {color:C.mid});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-1,6],yr:[0,1.12],xlabel:'x',ylabel:'F_X(x)',xstep:1,yticksOverride:[0.25,0.5,0.75,1]}));
  let c = 0;
  for(let k=-1;k<=n;k++){ const lo = k, hi = k+1; if(k>=0) c += pm[k][1];
    a.poly([[Math.max(lo,-1), c],[Math.min(hi,6), c]], {color:C.mid, width:2.6});
    if(k>=0) a.point(k, c, {color:C.mid, r:4.5}); }
  a.hline(1, {color:C.muted});
  return a.svg();
}

/* N(m, sigma^2) with the tail above x shaded; the slider moves x. */
function figGauss(v){
  const m = 2, s = 1.5, x = v && v.x!=null ? v.x : 5;
  const a = P.Axes(SZ({xr:[-3,8],yr:[0,0.32],xlabel:'x',ylabel:'f_X(x)',xstep:1,yticksOverride:[0.1,0.2]}));
  a.area(u=>gpdf(u, m, s), x, 8, {color:C.dec.err});
  a.curve(u=>gpdf(u, m, s), {color:C.mid, width:2.6, n:500});
  a.vline(x, {color:C.err, dash:'5 4'});
  a.vline(m, {color:C.muted});
  a.note(m+0.12, 0.295, 'm', {tex:true, color:C.muted, fs:15});
  a.note(5.2, 0.16, 'Q\\bigl(\\tfrac{x-m}{\\sigma}\\bigr)='+Qf((x-m)/s).toFixed(4), {tex:true, anchor:'start', color:C.err, fs:15});
  return a.svg();
}

/* The worked Gaussian example, X ~ N(2, 9): the tail above 8, then the
   middle band from -1 to 5. */
function figExGauss(band){
  const m = 2, s = 3;
  const a = P.Axes(SZ({xr:[-8,12],yr:[0,0.16],xlabel:'x\\;(\\text{V})',ylabel:'f_X(x)',xstep:2,yticksOverride:[0.05,0.1]}));
  if(band){ a.area(u=>gpdf(u, m, s), -1, 5, {color:C.dec.out});
    a.vline(-1, {color:C.out, dash:'5 4'}); a.vline(5, {color:C.out, dash:'5 4'});
    a.note(2, 0.055, '0.683', {tex:true, anchor:'middle', color:C.out, fs:15}); }
  else { a.area(u=>gpdf(u, m, s), 8, 12, {color:C.dec.err});
    a.vline(8, {color:C.err, dash:'5 4'});
    a.note(8.6, 0.035, 'Q(2)=0.0228', {tex:true, anchor:'start', color:C.err, fs:15}); }
  a.curve(u=>gpdf(u, m, s), {color:C.mid, width:2.6, n:500});
  return a.svg();
}

/* Y = aX + 1 with X ~ N(0, 1): the input density and the output density
   for the gain chosen by the slider. */
function figLinear(v){
  const g = v && v.a!=null ? v.a : 2;
  const a = P.Axes(SZ({xr:[-6,8],yr:[0,0.45],xlabel:'x,\\;y',ylabel:'\\text{density}',xstep:2,yticksOverride:[0.1,0.2,0.3,0.4]}));
  a.curve(u=>gpdf(u, 0, 1), {color:C.in, width:2.4, dash:'7 5', n:500});
  a.curve(u=>gpdf(u, 1, Math.abs(g)), {color:C.mid, width:2.6, n:500});
  return a.svg();
}

/* A scatter of 260 pairs of jointly Gaussian variables, unit variances, with
   the correlation coefficient chosen by the slider. */
function figScatter(v){
  const r = v && v.r!=null ? v.r : 0.6;
  const u = gaussians('sc-u', 11, 260), w = gaussians('sc-w', 23, 260);
  const a = P.Axes(SZ({xr:[-3.4,3.4],yr:[-3.4,3.4],xlabel:'x',ylabel:'y',xstep:1,ystep:1}));
  for(let i=0;i<u.length;i++) dot(a, u[i], r*u[i] + Math.sqrt(1-r*r)*w[i], C.in, 2.8, 0.5);
  return a.svg();
}

/* The worked covariance example. X ~ N(2,1), Y ~ N(-1,4) independent; the
   first frame scatters (X, Y), the second (Z, W) = (X+Y, 2X-Y). */
function figCovEx(second){
  const u = gaussians('cv-u', 31, 260), w = gaussians('cv-w', 47, 260);
  const a = P.Axes(SZ(second
    ? {xr:[-6,8],yr:[-4,14],xlabel:'z',ylabel:'w',xstep:2,ystep:4}
    : {xr:[-2,6],yr:[-8,6],xlabel:'x',ylabel:'y',xstep:2,ystep:2}));
  for(let i=0;i<u.length;i++){ const X = 2 + u[i], Y = -1 + 2*w[i];
    if(second) dot(a, X+Y, 2*X-Y, C.mid, 2.8, 0.5); else dot(a, X, Y, C.in, 2.8, 0.5); }
  if(second){ a.point(1, 5, {color:C.err, r:5}); a.note(7.8, 13.0, '(E[Z],E[W])=(1,5)', {tex:true, anchor:'end', color:C.err, fs:14}); }
  else { a.point(2, -1, {color:C.err, r:5}); a.note(5.8, 5.0, '(E[X],E[Y])=(2,-1)', {tex:true, anchor:'end', color:C.err, fs:14}); }
  return a.svg();
}

/* The density of the average of n uniforms on [0, 1] (Irwin-Hall, scaled),
   against the Gaussian of the same mean and variance. */
function irwinHall(x, n){
  /* density of S = U_1 + ... + U_n at x */
  let s = 0; const fact = k => { let f = 1; for(let i=2;i<=k;i++) f *= i; return f; };
  for(let k=0;k<=Math.floor(x);k++) s += (k%2 ? -1 : 1)*choose(n, k)*Math.pow(x-k, n-1);
  return n===1 ? (x>=0 && x<=1 ? 1 : 0) : s/fact(n-1);
}
function figClt(v){
  const n = v && v.n!=null ? v.n : 4;
  const a = P.Axes(SZ({xr:[0,1],yr:[0,5.2],xlabel:'y',ylabel:'f_Y(y)',xstep:0.25,ystep:1}));
  const fy = y => (y<0 || y>1) ? 0 : n*irwinHall(n*y, n);
  a.curve(y=>gpdf(y, 0.5, Math.sqrt(1/(12*n))), {color:C.mid, width:2.2, dash:'7 5', n:500});
  a.curve(fy, {color:C.in, width:2.6, n:500});
  return a.svg();
}

/* ======================================================================
   4.2 · random processes and their averages
   ====================================================================== */
/* Four sample functions of X(t) = cos(2 pi t + Theta), Theta uniform on
   [0, 2 pi). The live time t0 picks one value from each: four values of
   the one random variable X(t0). */
const ENS_TH = () => uniforms('ens4', 7, 4).map(u=>TAU*u);
function figEnsemble(v){
  P.hOverride = null;  /* a stacked figure sets its own panel heights; a redraw's height cap would squash the first panel */
  const t0 = v && v.t0!=null ? v.t0 : 0.6, th = ENS_TH(), parts = [];
  th.forEach((p, k)=>{
    const last = k===3, h = last ? 128 : 92;
    const a = P.Axes(PAN(h, {xr:[0,2],yr:[-1.5,1.5],ylabel:`x_${k+1}(t)`,xlabel:last?'t\\;(\\text{s})':'',
      pad:{l:58,r:26,t:10,b:last?44:10},xstep:0.5,yticksOverride:[-1,1],xticksOverride:last?undefined:[]}));
    a.curve(t=>Math.cos(TAU*t + p), {color:C.in, width:2.2, n:300});
    a.vline(t0, {color:C.mid, dash:'5 4'});
    a.point(t0, Math.cos(TAU*t0 + p), {color:C.mid, r:5});
    parts.push([a.svg(), h]);
  });
  return stack(560, parts);
}

/* Eight sample functions with the ensemble mean. Frame 0: Theta on
   [0, 2 pi), mean 0. Frame 1: Theta on [0, pi), mean -(2/pi) sin(2 pi t). */
function figEnsMean(v){
  const f = frameOf(v, 0), u = uniforms('ens8', 21, 8);
  const a = P.Axes(SZ({xr:[0,2],yr:[-1.4,1.4],xlabel:'t\\;(\\text{s})',ylabel:'x(t)',xstep:0.5,yticksOverride:[-1,1]}));
  u.forEach(w=>{ const p = (f ? Math.PI : TAU)*w;
    a.curve(t=>Math.cos(TAU*t + p), {color:C.in, width:1.6, opacity:0.45, n:300}); });
  a.curve(t=>f ? -(2/Math.PI)*Math.sin(TAU*t) : 0, {color:C.mid, width:3, n:300});
  a.note(1.98, 1.22, f ? 'm_X(t)=-\\tfrac{2}{\\pi}\\sin 2\\pi t' : 'm_X(t)=0', {tex:true, anchor:'end', color:C.mid, fs:16});
  return a.svg();
}

/* The random-phase example, X(t) = 3 cos(2 pi 60 t + Theta). Part 1: sample
   functions over two periods and the zero mean. Part 2: R_X(tau). */
function figExPhase(part){
  if(!part){
    const u = uniforms('exph', 33, 5);
    const a = P.Axes(SZ({xr:[0,33.4],yr:[-4,4],xlabel:'t\\;(\\text{ms})',ylabel:'x(t)\\;(\\text{V})',xstep:5,yticksOverride:[-3,0,3]}));
    u.forEach(w=>a.curve(t=>3*Math.cos(TAU*0.06*t + TAU*w), {color:C.in, width:1.7, opacity:0.55, n:400}));
    a.curve(t=>0, {color:C.mid, width:3, n:20});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-25,25],yr:[-5.4,5.4],xlabel:'\\tau\\;(\\text{ms})',ylabel:'R_X(\\tau)\\;(\\text{V}^2)',xstep:5,yticksOverride:[-4.5,4.5]}));
  a.curve(t=>4.5*Math.cos(TAU*0.06*t), {color:C.mid, width:2.6, n:500});
  a.point(0, 4.5, {color:C.mid, r:5});
  a.note(1.2, 4.95, 'R_X(0)=4.5', {tex:true, anchor:'start', color:C.mid, fs:15});
  return a.svg();
}

/* Random amplitude and phase, X(t) = A cos(2 pi 50 t + Theta), A uniform on
   [0, 2]. Part 1: sample functions of different heights. Part 2: R_X(tau)
   against the value (1/2) cos(100 pi tau) that (E[A])^2 would give. */
function figExAmp(part){
  if(!part){
    const u = uniforms('examp', 45, 10);
    const a = P.Axes(SZ({xr:[0,40],yr:[-2.3,2.3],xlabel:'t\\;(\\text{ms})',ylabel:'x(t)',xstep:10,yticksOverride:[-2,-1,1,2]}));
    for(let k=0;k<5;k++){ const A = 2*u[2*k], p = TAU*u[2*k+1];
      a.curve(t=>A*Math.cos(TAU*0.05*t + p), {color:C.in, width:1.8, opacity:0.6, n:400}); }
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-20,20],yr:[-0.85,0.85],xlabel:'\\tau\\;(\\text{ms})',ylabel:'R_X(\\tau)',xstep:5,yticksOverride:[-0.5,0.5]}));
  a.curve(t=>0.5*Math.cos(TAU*0.05*t), {color:C.err, width:2, dash:'6 5', n:500});
  a.curve(t=>(2/3)*Math.cos(TAU*0.05*t), {color:C.mid, width:2.6, n:500});
  a.note(0.8, 0.76, 'R_X(0)=\\tfrac23', {tex:true, anchor:'start', color:C.mid, fs:15});
  a.note(19.5, -0.74, '(E[A])^2\\text{ gives }\\tfrac12', {tex:true, anchor:'end', color:C.err, fs:14});
  return a.svg();
}

/* ======================================================================
   4.3 · stationary processes and two processes
   ====================================================================== */
/* R_X(t1, t1 - tau) against tau at t1 = 0 (solid) and t1 = 0.3 s (dashed).
   Frame 0: cos(2 pi t + Theta), the curves agree. Frame 1: A cos(2 pi t),
   A uniform on [0, 2], the curves differ. */
function figWss(v){
  const f = frameOf(v, 0);
  const R = f ? (t1,t2)=>(4/3)*Math.cos(TAU*t1)*Math.cos(TAU*t2) : (t1,t2)=>0.5*Math.cos(TAU*(t1-t2));
  const a = P.Axes(SZ({xr:[-1,1],yr:[-1.5,1.6],xlabel:'\\tau\\;(\\text{s})',ylabel:'R_X(t_1,t_1-\\tau)',xstep:0.5,yticksOverride:[-1,1]}));
  a.curve(tau=>R(0.3, 0.3-tau), {color:C.mid, width:2.2, dash:'7 5', n:400});
  a.curve(tau=>R(0, -tau), {color:C.mid, width:2.6, n:400});
  return a.svg();
}

/* A WSS autocorrelation, R_X(tau) = 4 e^{-2|tau|}: even, largest at 0. */
function figAcfProps(){
  const a = P.Axes(SZ({xr:[-2,2],yr:[0,4.8],xlabel:'\\tau\\;(\\text{s})',ylabel:'R_X(\\tau)',xstep:0.5,yticksOverride:[1,2,3,4]}));
  a.area(t=>4*Math.exp(-2*Math.abs(t)), -2, 2, {color:C.dec.mid});
  a.curve(t=>4*Math.exp(-2*Math.abs(t)), {color:C.mid, width:2.6, n:500});
  a.point(0, 4, {color:C.mid, r:5});
  a.note(0.12, 4.45, 'R_X(0)=P_X', {tex:true, anchor:'start', color:C.mid, fs:15});
  a.point(-0.5, 4*Math.exp(-1), {color:C.mid, r:4}); a.point(0.5, 4*Math.exp(-1), {color:C.mid, r:4});
  a.note(0.62, 1.75, 'R_X(\\tau)=R_X(-\\tau)', {tex:true, anchor:'start', color:C.mid, fs:15});
  return a.svg();
}

/* The cyclostationary A cos(2 pi t): R(t + tau, t) against t for the live
   tau, and its average over one period (dashed). */
function figCyclo(v){
  const tau = v && v.tau!=null ? v.tau : 0.1;
  const R = t => (4/3)*Math.cos(TAU*(t+tau))*Math.cos(TAU*t), avg = (2/3)*Math.cos(TAU*tau);
  const a = P.Axes(SZ({xr:[0,2],yr:[-1.6,1.6],xlabel:'t\\;(\\text{s})',ylabel:'R_X(t+\\tau,t)',xstep:0.5,yticksOverride:[-1,1]}));
  a.curve(R, {color:C.mid, width:2.6, n:400});
  a.curve(()=>avg, {color:C.mid, width:2, dash:'7 5', n:10});
  a.note(1.98, 1.42, '\\bar R_X(\\tau)='+avg.toFixed(2), {tex:true, anchor:'end', color:C.mid, fs:15});
  return a.svg();
}

/* Time averages. Frame 0: a random-phase sinusoid and its running time
   average, which settles on m_X = 0. Frame 1: random levels X(t) = A, each
   sample function its own constant, so each time average is its own A. */
function figErgodic(v){
  const f = frameOf(v, 0);
  const a = P.Axes(SZ({xr:[0,10],yr:[-1.4,2.3],xlabel:'t\\;(\\text{s})',ylabel:'x(t)',xstep:2,yticksOverride:[-1,1,2]}));
  if(!f){
    const p = TAU*uniforms('erg1', 61, 1)[0];
    a.curve(t=>Math.cos(TAU*t + p), {color:C.in, width:1.8, opacity:0.6, n:600});
    a.curve(t=>t < 0.02 ? NaN : (Math.sin(TAU*t + p) - Math.sin(p))/(TAU*t), {color:C.mid, width:2.8, n:600});
    a.note(9.9, 1.25, '\\tfrac1t\\int_0^t x(s)\\,ds\\to 0', {tex:true, anchor:'end', color:C.mid, fs:15});
  } else {
    uniforms('erg2', 62, 4).forEach(w=>a.curve(()=>2*w, {color:C.in, width:2.4, n:10}));
    a.curve(()=>1, {color:C.mid, width:2.4, dash:'7 5', n:10});
    a.note(9.9, -1.05, 'E[A]=1', {tex:true, anchor:'end', color:C.mid, fs:15});
  }
  return a.svg();
}

/* The discrete-phase example, X(t) = 2 cos(20 pi t + Theta), Theta one of
   0, pi/2, pi, 3 pi/2: the four sample functions, then R_X(tau). */
function figExDisc(part){
  if(!part){
    const a = P.Axes(SZ({xr:[0,200],yr:[-2.6,2.6],xlabel:'t\\;(\\text{ms})',ylabel:'x(t)',xstep:50,yticksOverride:[-2,2]}));
    [0,1,2,3].forEach(k=>a.curve(t=>2*Math.cos(TAU*0.01*t + k*Math.PI/2), {color:C.in, width:1.9, opacity:0.65, n:400}));
    a.curve(()=>0, {color:C.mid, width:3, n:10});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-150,150],yr:[-2.5,2.7],xlabel:'\\tau\\;(\\text{ms})',ylabel:'R_X(\\tau)',xstep:50,yticksOverride:[-2,2]}));
  a.curve(t=>2*Math.cos(TAU*0.01*t), {color:C.mid, width:2.6, n:400});
  a.point(0, 2, {color:C.mid, r:5});
  return a.svg();
}

/* Two processes, X(t) = cos(2 pi t + Theta) and Y(t) = sin(2 pi t + Theta):
   R_XY(tau) = -(1/2) sin(2 pi tau) and its mirror R_YX(tau). */
function figCross(){
  const a = P.Axes(SZ({xr:[-1,1],yr:[-0.75,0.75],xlabel:'\\tau\\;(\\text{s})',ylabel:'R(\\tau)',xstep:0.5,yticksOverride:[-0.5,0.5]}));
  a.curve(t=>0.5*Math.sin(TAU*t), {color:C.mid, width:2.2, dash:'7 5', n:400});
  a.curve(t=>-0.5*Math.sin(TAU*t), {color:C.mid, width:2.6, n:400});
  return a.svg();
}

/* Z(t) = X(t) + X(t - 0.1) for X(t) = cos(2 pi t + Theta): the full R_Z
   against 2 R_X, the sum without the cross terms. */
function figSumAcf(){
  const RX = t => 0.5*Math.cos(TAU*t);
  const a = P.Axes(SZ({xr:[-1,1],yr:[-2.2,2.2],xlabel:'\\tau\\;(\\text{s})',ylabel:'R_Z(\\tau)',xstep:0.5,yticksOverride:[-1,1,1.81]}));
  a.curve(t=>2*RX(t), {color:C.err, width:2, dash:'7 5', n:400});
  a.curve(t=>2*RX(t) + RX(t+0.1) + RX(t-0.1), {color:C.mid, width:2.6, n:400});
  return a.svg();
}

/* The quadrature example, Z(t) = X cos(50 pi t) + Y sin(50 pi t). Part 1:
   sample functions for equal variances. Part 2: R_Z(t1, t1 - tau) at two t1
   for variances 4 and 1, which disagree. */
function figExQuad(part){
  if(!part){
    const g = gaussians('exq', 71, 10);
    const a = P.Axes(SZ({xr:[0,80],yr:[-5.5,5.5],xlabel:'t\\;(\\text{ms})',ylabel:'z(t)',xstep:20,yticksOverride:[-4,4]}));
    for(let k=0;k<5;k++){ const X = 2*g[2*k], Y = 2*g[2*k+1];
      a.curve(t=>X*Math.cos(TAU*0.025*t) + Y*Math.sin(TAU*0.025*t), {color:C.in, width:1.8, opacity:0.6, n:400}); }
    return a.svg();
  }
  const R = (t1,t2) => 4*Math.cos(TAU*25*t1)*Math.cos(TAU*25*t2) + Math.sin(TAU*25*t1)*Math.sin(TAU*25*t2);
  const a = P.Axes(SZ({xr:[-40,40],yr:[-4.8,4.8],xlabel:'\\tau\\;(\\text{ms})',ylabel:'R_Z(t_1,t_1-\\tau)',xstep:10,yticksOverride:[-4,-1,1,4]}));
  a.curve(t=>R(0.01, 0.01 - t/1000), {color:C.err, width:2.2, dash:'7 5', n:400});
  a.curve(t=>R(0, -t/1000), {color:C.err, width:2.6, n:400});
  return a.svg();
}

/* ======================================================================
   4.4 · random processes in LTI systems and the power spectrum
   ====================================================================== */
const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI*x)/(Math.PI*x);
const tri = x => Math.max(0, 1 - Math.abs(x));

/* A sample function of X(t) with mean 2 and its filtered version, a
   first-order lowpass with dc gain H(0) = 1.5, so m_Y = 3; the block
   diagram sits above. */
const LTI_X = () => { if(!MEMO.ltix){ const g = gaussians('ltig', 81, 400);
  MEMO.ltix = g.map(z=>2 + 0.6*z); const y = []; let s = 3;
  MEMO.ltix.forEach(x=>{ s += 0.12*(1.5*x - s); y.push(s); }); MEMO.ltiy = y; } return [MEMO.ltix, MEMO.ltiy]; };
function figLtiMean(){
  P.hOverride = null;  /* a stacked figure sets its own panel heights; a redraw's height cap would squash the first panel */
  const blk = P.blocks({w:560,h:110,items:[
    {t:'text',x:40,y:52,label:'X(t)',tex:true,anchor:'start',fs:17,color:C.in},
    {t:'arrow',x1:96,y1:56,x2:220,y2:56,color:C.in},
    {t:'box',x:220,y:28,w:120,h:56,label:'h(t),\\ H(f)',tex:true,fs:16,color:C.h},
    {t:'arrow',x1:340,y1:56,x2:464,y2:56,color:C.out},
    {t:'text',x:472,y:52,label:'Y(t)',tex:true,anchor:'start',fs:17,color:C.out}]});
  const [x, y] = LTI_X();
  const a = P.Axes(PAN(290, {xr:[0,400],yr:[-2.2,6.5],xlabel:'n',ylabel:'\\text{samples}',xstep:100,yticksOverride:[2,3]}));
  a.poly(x.map((v,i)=>[i, v]), {color:C.in, width:1.3});
  a.poly(y.map((v,i)=>[i, v]), {color:C.out, width:2.2});
  a.curve(()=>2, {color:C.mid, width:2, dash:'7 5', n:10});
  a.curve(()=>3, {color:C.mid, width:2, dash:'7 5', n:10});
  a.note(250, -1.5, 'm_X=2', {tex:true, anchor:'middle', color:C.mid, fs:15});
  a.note(396, 5.4, 'm_Y=H(0)\\,m_X=3', {tex:true, anchor:'end', color:C.mid, fs:15});
  return stack(560, [[blk, 110], [a.svg(), 290]]);
}

/* R_X(tau) = 4 tri(tau/T) and, through the moving average over T, R_Y(tau)
   = R_X * h * h(-t), computed numerically; tau in units of T. */
function figLtiAcf(){
  const RY = t => { let s = 0; const n = 400; for(let i=0;i<n;i++){ const u = -1 + 2*(i+0.5)/n; s += 4*tri(t-u)*tri(u); } return s*2/n; };
  const a = P.Axes(SZ({xr:[-2.5,2.5],yr:[0,4.6],xlabel:'\\tau/T',ylabel:'R(\\tau)',xstep:1,yticksOverride:[1,2,3,4]}));
  a.curve(t=>4*tri(t), {color:C.mid, width:2.2, dash:'7 5', n:400});
  a.curve(RY, {color:C.out, width:2.6, n:200});
  return a.svg();
}

/* Two power spectra. Frame 0: the random-phase sinusoid 3 cos(2 pi 60 t +
   Theta), two impulses of weight 9/4. Frame 1: R_X = 4 e^{-2|tau|}, whose
   transform is 16/(4 + 4 pi^2 f^2). */
function figPsd(v){
  const f = frameOf(v, 0);
  if(!f){
    const a = P.Axes(SZ({xr:[-100,100],yr:[0,3],xlabel:'f\\;(\\text{Hz})',ylabel:'S_X(f)',xstep:20,yticksOverride:[]}));
    a.impulse(-60, 2.25, {color:C.mid}); a.impulse(60, 2.25, {color:C.mid});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-2,2],yr:[0,4.8],xlabel:'f\\;(\\text{Hz})',ylabel:'S_X(f)',xstep:0.5,yticksOverride:[1,2,3,4]}));
  a.area(u=>16/(4 + 4*Math.PI*Math.PI*u*u), -2, 2, {color:C.dec.mid});
  a.curve(u=>16/(4 + 4*Math.PI*Math.PI*u*u), {color:C.mid, width:2.6, n:400});
  a.note(0.25, 4.3, '\\int S_X\\,df=R_X(0)=4', {tex:true, anchor:'start', color:C.mid, fs:15});
  return a.svg();
}

/* S_X flat over |f| < 1 kHz, |H|^2 of an RC lowpass with a 300 Hz corner,
   and S_Y = S_X |H|^2, in three frames. */
function figPsdLti(v){
  const f = frameOf(v, 2), H2 = u => 1/(1 + (u/0.3)*(u/0.3)), SX = u => Math.abs(u) < 1 ? 1 : 0;
  const a = P.Axes(SZ({xr:[-1.6,1.6],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{spectrum}',xstep:0.5,yticksOverride:[0.5,1]}));
  a.poly([[-1.6,0],[-1,0],[-1,1],[1,1],[1,0],[1.6,0]], {color:C.in, width:f ? 1.6 : 2.6});
  if(f >= 1) a.curve(H2, {color:C.h, width:f===1 ? 2.6 : 1.6, dash:f===2 ? '7 5' : null, n:400});
  if(f === 2){ a.area(u=>SX(u)*H2(u), -1, 1, {color:C.dec.out}); a.curve(u=>SX(u)*H2(u), {color:C.out, width:2.6, n:400}); }
  return a.svg();
}

/* Z(t) = X(t) + X(t - T) with S_X flat over |f| < W: S_Z = 2 S_X (1 +
   cos 2 pi f T), here W = 1 kHz and T = 1 ms. */
function figPsdSum(){
  const a = P.Axes(SZ({xr:[-1.4,1.4],yr:[0,4.6],xlabel:'f\\;(\\text{kHz})',ylabel:'S(f)',xstep:0.5,yticksOverride:[1,2,4]}));
  a.poly([[-1.4,0],[-1,0],[-1,1],[1,1],[1,0],[1.4,0]], {color:C.in, width:2, dash:'7 5'});
  a.curve(u=>Math.abs(u) < 1 ? 2*(1 + Math.cos(TAU*u)) : 0, {color:C.out, width:2.6, n:600});
  return a.svg();
}

/* The integrator example. Part 1: R_X = 4 tri(tau/T) and h(t) = (1/T) on
   [0, T]. Part 2: S_X = 4T sinc^2(fT) and S_Y = 4T sinc^4(fT). Part 3: the
   area under S_Y, 8/3. T = 1 ms. */
function figExInteg(part){
  if(part === 0){
    const a = P.Axes(SZ({xr:[-2,2],yr:[-0.6,4.8],xlabel:'\\tau,\\ t\\;(\\text{ms})',ylabel:'R_X(\\tau),\\ T\\,h(t)',xstep:0.5,yticksOverride:[1,4]}));
    a.curve(t=>4*tri(t), {color:C.mid, width:2.6, n:400});
    a.poly([[-2,0],[0,0],[0,1],[1,1],[1,0],[2,0]], {color:C.h, width:2.6});
    a.note(1.05, 1.25, 'T\\,h(t)=1', {tex:true, anchor:'start', color:C.h, fs:15});
    a.note(0.35, 3.3, 'R_X(\\tau)', {tex:true, anchor:'start', color:C.mid, fs:15});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-3,3],yr:[0,4.6],xlabel:'f\\;(\\text{kHz})',ylabel:'S(f)\\;(\\text{V}^2/\\text{kHz})',xstep:1,yticksOverride:[2,4]}));
  if(part === 2) a.area(u=>4*Math.pow(sinc(u),4), -3, 3, {color:C.dec.out});
  a.curve(u=>4*sinc(u)*sinc(u), {color:C.mid, width:2.2, dash:'7 5', n:600});
  a.curve(u=>4*Math.pow(sinc(u),4), {color:C.out, width:2.6, n:600});
  if(part === 2) a.note(0.45, 2.6, '\\text{area}=\\tfrac83', {tex:true, anchor:'start', color:C.out, fs:16});
  return a.svg();
}

/* ======================================================================
   4.5 · Gaussian and white processes
   ====================================================================== */
/* A Gaussian process: band-limited noise as a sum of 40 sinusoids with
   Gaussian weights, unit power. Frame 0: one sample function. Frame 1: the
   values of 400 sample functions at one time, as a histogram against the
   N(0, 1) density. */
function figGproc(v){
  const f = frameOf(v, 0);
  if(!f){
    const g = gaussians('gp', 91, 80), fk = Array.from({length:40}, (_,k)=>0.25*(k+1));
    const x = t => { let s = 0; for(let k=0;k<40;k++) s += g[2*k]*Math.cos(TAU*fk[k]*t) + g[2*k+1]*Math.sin(TAU*fk[k]*t); return s/Math.sqrt(40); };
    const a = P.Axes(SZ({xr:[0,4],yr:[-3.4,3.4],xlabel:'t\\;(\\text{s})',ylabel:'x(t)',xstep:1,yticksOverride:[-2,2]}));
    a.curve(x, {color:C.in, width:2, n:800});
    return a.svg();
  }
  const g = gaussians('gph', 92, 400), bins = new Array(16).fill(0);
  g.forEach(z=>{ const i = Math.floor((z + 4)/0.5); if(i>=0 && i<16) bins[i]++; });
  const a = P.Axes(SZ({xr:[-4,4],yr:[0,0.5],xlabel:'x',ylabel:'f_{X(t_0)}(x)',xstep:1,yticksOverride:[0.2,0.4]}));
  bins.forEach((c,i)=>{ if(c) a.rect(-4 + 0.5*i + 0.03, 0, -4 + 0.5*(i+1) - 0.03, c/(400*0.5), {fill:C.dec.in, stroke:C.in, width:1.2}); });
  a.curve(u=>gpdf(u, 0, 1), {color:C.mid, width:2.6, n:400});
  return a.svg();
}

/* The Gaussian-process example: Y = X(0) + X(0.5) ~ N(2, 10.94), with the
   tail above 8 shaded. The dashed curve drops the covariance term. */
function figExGproc(part){
  const s = Math.sqrt(8 + 8*Math.exp(-1));
  const a = P.Axes(SZ({xr:[-10,14],yr:[0,0.16],xlabel:'y',ylabel:'f_Y(y)',xstep:2,yticksOverride:[0.05,0.1]}));
  if(part) a.area(u=>gpdf(u, 2, s), 8, 14, {color:C.dec.err});
  if(part) a.curve(u=>gpdf(u, 2, Math.sqrt(8)), {color:C.err, width:1.8, dash:'6 5', n:400});
  a.curve(u=>gpdf(u, 2, s), {color:C.mid, width:2.6, n:400});
  if(part) a.vline(8, {color:C.err, dash:'5 4'});
  return a.svg();
}

/* The thermal noise spectrum against log10 f at 300 K, normalised to its
   flat value kT/2. */
function figThermal(){
  const kT = 1.380649e-23*300, h = 6.62607015e-34;
  const a = P.Axes(SZ({xr:[9,14],yr:[0,1.2],xlabel:'f\\;(\\text{Hz})',ylabel:'S_n(f)/(kT/2)',xstep:1,yticksOverride:[0.5,0.9,1],
    xtickfmt:P.decade}));
  a.curve(lf=>{ const x = h*Math.pow(10, lf)/kT; return x/Math.expm1(x); }, {color:C.mid, width:2.6, n:500});
  a.curve(()=>0.9, {color:C.err, width:1.6, dash:'6 5', n:10});
  a.vline(Math.log10(1.295e12), {color:C.err, dash:'5 4'});
  a.note(Math.log10(1.295e12) - 0.08, 0.35, '1.3\\times10^{12}', {tex:true, anchor:'end', color:C.err, fs:15});
  return a.svg();
}

/* White noise. Frame 0: S_n(f) = N0/2, flat. Frame 1: R_n(tau) =
   (N0/2) delta(tau). */
function figWhite(v){
  const f = frameOf(v, 0);
  if(!f){
    const a = P.Axes(SZ({xr:[-4,4],yr:[0,1.4],xlabel:'f',ylabel:'S_n(f)',xstep:1,xticksOverride:[],yticksOverride:[]}));
    a.curve(()=>1, {color:C.mid, width:2.8, n:10});
    a.note(1.5, 1.12, '\\tfrac{N_0}{2}', {tex:true, anchor:'start', color:C.mid, fs:17});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-4,4],yr:[0,1.4],xlabel:'\\tau',ylabel:'R_n(\\tau)',xstep:1,xticksOverride:[],yticksOverride:[]}));
  a.impulse(0, 1, {color:C.mid, label:false});
  a.note(0.2, 1.12, '\\tfrac{N_0}{2}\\,\\delta(\\tau)', {tex:true, anchor:'start', color:C.mid, fs:17});
  return a.svg();
}

/* White noise through an ideal lowpass filter of bandwidth W = 5 kHz.
   Part 1: S_Y = N0/2 on |f| < W. Part 2: R_Y = N0 W sinc(2 W tau), zero at
   multiples of 1/(2W) = 0.1 ms. */
function figExWhite(part){
  if(!part){
    const a = P.Axes(SZ({xr:[-10,10],yr:[0,1.5],xlabel:'f\\;(\\text{kHz})',ylabel:'S_Y(f)\\;(10^{-8}\\,\\text{W/Hz})',xstep:5,yticksOverride:[1]}));
    a.curve(()=>1, {color:C.mid, width:1.6, dash:'6 5', n:10});
    a.area(u=>Math.abs(u) < 5 ? 1 : 0, -5, 5, {color:C.dec.out});
    a.poly([[-10,0],[-5,0],[-5,1],[5,1],[5,0],[10,0]], {color:C.out, width:2.6});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-0.5,0.5],yr:[-0.35,1.25],xlabel:'\\tau\\;(\\text{ms})',ylabel:'R_Y(\\tau)\\;(10^{-4}\\,\\text{W})',xstep:0.1,yticksOverride:[1]}));
  a.curve(t=>sinc(10*t), {color:C.out, width:2.6, n:500});
  return a.svg();
}

/* ======================================================================
   4.6 · filtered noise and bandpass noise
   ====================================================================== */
/* |H(f)|^2 of an RC lowpass, f in units of the 3 dB frequency, and the
   rectangle of the same area and height: width 2 B_neq = pi f_3dB. */
function figBneq(){
  const a = P.Axes(SZ({xr:[-5,5],yr:[0,1.3],xlabel:'f/f_{3\\text{dB}}',ylabel:'|H(f)|^2',xstep:1,yticksOverride:[0.5,1]}));
  a.area(u=>1/(1+u*u), -5, 5, {color:C.dec.h});
  a.poly([[-5,0],[-Math.PI/2,0],[-Math.PI/2,1],[Math.PI/2,1],[Math.PI/2,0],[5,0]], {color:C.h, width:2, dash:'7 5'});
  a.curve(u=>1/(1+u*u), {color:C.h, width:2.6, n:500});
  a.note(Math.PI/2 + 0.1, 1.1, 'B_{neq}=\\tfrac\\pi2 f_{3\\text{dB}}', {tex:true, anchor:'start', color:C.h, fs:15});
  return a.svg();
}

/* The RC example: |H|^2 against f in kHz with the corner 1.59 kHz and
   B_neq = 2.5 kHz marked. Part 2 adds R_Y(tau) = (N0/4RC) e^{-|tau|/RC}. */
function figExRc(part){
  if(!part){
    const f3 = 1/(TAU*1e-4)/1e3;
    const a = P.Axes(SZ({xr:[-8,8],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'|H(f)|^2',xstep:2,yticksOverride:[0.5,1]}));
    a.curve(u=>1/(1+(u/f3)*(u/f3)), {color:C.h, width:2.6, n:500});
    a.poly([[-8,0],[-2.5,0],[-2.5,1],[2.5,1],[2.5,0],[8,0]], {color:C.h, width:1.8, dash:'7 5'});
    a.point(f3, 0.5, {color:C.err, r:5}); a.point(-f3, 0.5, {color:C.err, r:5});
    a.note(2.7, 1.12, 'B_{neq}=2.5\\ \\text{kHz}', {tex:true, anchor:'start', color:C.h, fs:15});
    a.note(2.75, 0.55, 'f_{3\\text{dB}}=1.59\\ \\text{kHz}', {tex:true, anchor:'start', color:C.err, fs:15});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-0.5,0.5],yr:[0,6],xlabel:'\\tau\\;(\\text{ms})',ylabel:'R_Y(\\tau)\\;(\\mu\\text{W})',xstep:0.1,yticksOverride:[5]}));
  a.area(t=>5*Math.exp(-Math.abs(t)/0.1), -0.5, 0.5, {color:C.dec.out});
  a.curve(t=>5*Math.exp(-Math.abs(t)/0.1), {color:C.out, width:2.6, n:500});
  return a.svg();
}

/* Bandpass noise as a sum of sinusoids near fc = 10 (units of W) with
   Gaussian weights: frame 0 n(t) and its envelope; frame 1 n_I(t); frame 2
   n_Q(t). */
const BP = () => { if(!MEMO.bp){ const g = gaussians('bp', 101, 80), d = Array.from({length:40}, (_,k)=>-1 + (k+0.5)/20);
  MEMO.bp = { I:t=>{ let s=0; for(let k=0;k<40;k++) s += g[2*k]*Math.cos(TAU*d[k]*t) + g[2*k+1]*Math.sin(TAU*d[k]*t); return s/Math.sqrt(40); },
              Q:t=>{ let s=0; for(let k=0;k<40;k++) s += g[2*k]*Math.sin(TAU*d[k]*t) - g[2*k+1]*Math.cos(TAU*d[k]*t); return s/Math.sqrt(40); } }; }
  return MEMO.bp; };
function figBpNoise(v){
  const f = frameOf(v, 0), B = BP(), fc = 10;
  const a = P.Axes(SZ({xr:[0,3],yr:[-3.6,3.6],xlabel:'t\\;(1/W)',ylabel:f===0 ? 'n(t)' : f===1 ? 'n_I(t)' : 'n_Q(t)',xstep:0.5,yticksOverride:[-2,2]}));
  if(f === 0){
    a.curve(t=>B.I(t)*Math.cos(TAU*fc*t) - B.Q(t)*Math.sin(TAU*fc*t), {color:C.noise, width:1.4, n:1500});
    a.curve(t=>Math.hypot(B.I(t), B.Q(t)), {color:C.mid, width:2.4, n:400});
    a.curve(t=>-Math.hypot(B.I(t), B.Q(t)), {color:C.mid, width:2.4, n:400});
  } else a.curve(f===1 ? B.I : B.Q, {color:C.mid, width:2.6, n:400});
  return a.svg();
}

/* Shift and add. A flat bandpass density N0/2 of width 2W about fc
   (H1), then its copies moved by -fc and +fc, then their sum N0 on
   |f| < W. Frame 3: the one-sided band fc..fc+W (H2) gives N0/2. */
function figIqPsd(v){
  const f = frameOf(v, 0), fc = 4, W = 1;
  const a = P.Axes(SZ({xr:[-6,6],yr:[0,2.5],xlabel:'f\\;(\\text{units of }W)',ylabel:'S(f)\\;(N_0/2)',xstep:1,yticksOverride:[1,2]}));
  const box = (lo, hi, h, col, dash) => a.poly([[lo,0],[lo,h],[hi,h],[hi,0]], {color:col, width:2.4, dash});
  if(f === 0 || f === 1){
    box(fc-W, fc+W, 1, C.in, f ? '6 5' : null); box(-fc-W, -fc+W, 1, C.in, f ? '6 5' : null);
    if(f === 1){ box(-W, W, 1, C.mid); a.note(0, 1.2, 'S_n(f\\pm f_c)', {tex:true, color:C.mid, fs:15}); }
  } else if(f === 2){
    box(fc-W, fc+W, 1, C.in, '6 5'); box(-fc-W, -fc+W, 1, C.in, '6 5');
    a.area(u=>Math.abs(u) < W ? 2 : 0, -W, W, {color:C.dec.mid}); box(-W, W, 2, C.mid);
    a.note(1.2, 2.2, 'S_{n_I}=N_0', {tex:true, anchor:'start', color:C.mid, fs:15});
  } else {
    box(fc, fc+W, 1, C.in, '6 5'); box(-fc-W, -fc, 1, C.in, '6 5');
    a.area(u=>Math.abs(u) < W ? 1 : 0, -W, W, {color:C.dec.mid}); box(-W, W, 1, C.mid);
    a.note(1.2, 1.2, 'S_{n_I}=N_0/2', {tex:true, anchor:'start', color:C.mid, fs:15});
  }
  return a.svg();
}

/* The sloped bandpass example: S_n rises across fc - W .. fc + W
   (fc = 1 MHz, W = 10 kHz, drawn with fc = 4 W). Part 0: S_n. Part 1: the
   two shifted ramps. Part 2: their flat sum N0/2. */
function figExBpf(part){
  const fc = 4, W = 1, ramp = u => (u - fc + W)/(2*W);
  const a = P.Axes(SZ({xr:[-6,6],yr:[0,1.45],xlabel:'f\\;(\\text{units of }W)',ylabel:'S(f)\\;(10^{-8}\\,\\text{W/Hz})',xstep:1,
    yticksOverride:[1]}));
  const S = u => { const x = Math.abs(u); return x >= fc-W && x <= fc+W ? ramp(x) : 0; };
  a.curve(S, {color:C.in, width:part ? 1.6 : 2.6, dash:part ? '6 5' : null, n:1200});
  if(part >= 1){
    a.curve(u=>Math.abs(u) < W ? (u + W)/(2*W) : NaN, {color:C.mid, width:2, dash:'4 4', n:300});
    a.curve(u=>Math.abs(u) < W ? (W - u)/(2*W) : NaN, {color:C.mid, width:2, dash:'4 4', n:300});
  }
  if(part === 2){ a.area(u=>Math.abs(u) < W ? 1 : 0, -W, W, {color:C.dec.mid}); a.curve(u=>Math.abs(u) < W ? 1 : NaN, {color:C.mid, width:2.8, n:50}); }
  return a.svg();
}

/* ======================================================================
   4.7 · summary: the noise chain, and the glyphs of the recall and
   project decks (drawn on the dark card, in the navy tints)
   ====================================================================== */
function figChain(){
  P.hOverride = null;  /* a block diagram sets its own height */
  return P.blocks({w:560,h:300,items:[
    {t:'text',x:6,y:44,label:'n_w(t)',tex:true,anchor:'start',fs:16,color:C.noise},
    {t:'text',x:6,y:72,label:'\\tfrac{N_0}{2}',tex:true,anchor:'start',fs:15,color:C.muted},
    {t:'arrow',x1:66,y1:50,x2:108,y2:50,color:C.muted},
    {t:'box',x:108,y:24,w:148,h:52,label:'H(f)\\ \\text{bandpass}',tex:true,fs:15,color:C.h},
    {t:'arrow',x1:256,y1:50,x2:320,y2:50,label:'n(t)',tex:true,color:C.mid},
    {t:'text',x:148,y:100,label:'\\tfrac{N_0}{2}|H(f)|^2',tex:true,anchor:'start',fs:14,color:C.mid},
    {t:'line',d:'M320 50 V210',color:C.mid},
    {t:'arrow',x1:320,y1:50,x2:372,y2:50,color:C.mid},
    {t:'arrow',x1:320,y1:210,x2:372,y2:210,color:C.mid},
    {t:'box',x:372,y:28,w:44,h:44,label:'\\times',tex:true,fs:18},
    {t:'box',x:372,y:188,w:44,h:44,label:'\\times',tex:true,fs:18},
    {t:'text',x:350,y:122,label:'2\\cos 2\\pi f_ct',tex:true,anchor:'start',fs:14,color:C.muted},
    {t:'text',x:350,y:282,label:'-2\\sin 2\\pi f_ct',tex:true,anchor:'start',fs:14,color:C.muted},
    {t:'arrow',x1:394,y1:104,x2:394,y2:72,color:C.muted},
    {t:'arrow',x1:394,y1:264,x2:394,y2:232,color:C.muted},
    {t:'arrow',x1:416,y1:50,x2:440,y2:50,color:C.mid},
    {t:'arrow',x1:416,y1:210,x2:440,y2:210,color:C.mid},
    {t:'box',x:440,y:30,w:50,h:40,label:'\\text{LPF}',tex:true,fs:14,color:C.h},
    {t:'box',x:440,y:190,w:50,h:40,label:'\\text{LPF}',tex:true,fs:14,color:C.h},
    {t:'arrow',x1:490,y1:50,x2:524,y2:50,color:C.out},
    {t:'arrow',x1:490,y1:210,x2:524,y2:210,color:C.out},
    {t:'text',x:528,y:46,label:'n_I',tex:true,anchor:'start',fs:16,color:C.out},
    {t:'text',x:528,y:206,label:'n_Q',tex:true,anchor:'start',fs:16,color:C.out}]});
}

const G4 = (()=>{
  const sv = b => `<svg viewBox="0 0 92 44">${b}</svg>`;
  const ln = (d,c,w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w||2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const AX='rgba(239,231,216,.30)', CY='#4FBECE', GR='#82C27B', RD='#E8785F', VI='#AC99DC', AM='#E5B255';
  const curve = (f, col, w, n) => ln('M'+[...Array((n||88)+1)].map((_,k)=>(2+88*k/(n||88)).toFixed(1)+','+f(k/(n||88)).toFixed(1)).join('L'), col, w||1.6);
  const bell = (u, m, s) => 38 - 30*Math.exp(-(u-m)*(u-m)/(2*s*s));
  return {
    bayes:  sv(ln('M8 22 L40 10 M8 22 L40 34 M40 10 L80 4 M40 10 L80 16 M40 34 L80 28 M40 34 L80 40',AX,1.4)+ln('M8 22 L40 34 L80 28',CY,2)),
    gauss:  sv(ln('M1 38 H91',AX,1)+curve(u=>bell(u,0.45,0.13),VI,1.8)+ln('M72 38 V'+bell(0.78,0.45,0.13).toFixed(1),RD,1.6)
               +`<path d="M72 38 L72 ${bell(0.78,0.45,0.13).toFixed(1)} L90 38 Z" fill="rgba(232,120,95,.35)"/>`),
    rp:     sv(curve(u=>12-6*Math.cos(2*Math.PI*(2*u+0.1)),CY,1.4)+curve(u=>22-6*Math.cos(2*Math.PI*(2*u+0.45)),CY,1.4)
               +curve(u=>32-6*Math.cos(2*Math.PI*(2*u+0.8)),CY,1.4)+ln('M40 4 V40',VI,1.4)),
    acf:    sv(ln('M1 26 H91',AX,1)+curve(u=>26-16*Math.cos(2*Math.PI*3*(u-0.5)),VI,1.8)),
    wss:    sv(ln('M1 30 H91',AX,1)+curve(u=>30-20*Math.exp(-Math.abs(u-0.5)*8),VI,2)+curve(u=>30-20*Math.exp(-Math.abs(u-0.5)*8),CY,0.8)),
    sum:    sv(ln('M1 38 H91',AX,1)+curve(u=>38-14*(1+Math.cos(2*Math.PI*(u-0.5))),RD,1.2)+curve(u=>38-30*(0.5+0.5*Math.cos(2*Math.PI*(u-0.5)))*(1+0.6*Math.cos(2*Math.PI*0.6*(u-0.5))),VI,1.8)),
    lti:    sv(`<rect x="32" y="10" width="28" height="24" fill="none" stroke="${AM}" stroke-width="1.6"/>`+ln('M4 22 H32',CY,1.8)+ln('M60 22 H88',GR,1.8)),
    psd:    sv(ln('M1 38 H91',AX,1)+ln('M24 38 V12 M68 38 V12',VI,2)+ln('M20 16 L24 10 L28 16 M64 16 L68 10 L72 16',VI,1.6)),
    filt:   sv(ln('M1 38 H91',AX,1)+ln('M10 38 V14 H82 V38',CY,1.2)+curve(u=>38-24/(1+Math.pow((u-0.5)*6,2)),AM,1.4)+curve(u=>38-24/(1+Math.pow((u-0.5)*6,2)),GR,2.2)),
    white:  sv(ln('M1 38 H91',AX,1)+ln('M4 16 H88',VI,2)+curve(u=>26+6*Math.sin(37*u)*Math.cos(91*u),AX,1)),
    bneq:   sv(ln('M1 38 H91',AX,1)+curve(u=>38-28/(1+Math.pow((u-0.5)*7,2)),AM,1.8)+ln('M24 38 V10 H68 V38',AM,1.2)),
    iq:     sv(ln('M1 38 H91',AX,1)+ln('M6 38 V24 H22 V38 M70 38 V24 H86 V38',CY,1.4)+ln('M38 38 V12 H54 V38',VI,2)),
    dice:   sv(`<rect x="10" y="8" width="26" height="26" rx="4" fill="none" stroke="${CY}" stroke-width="1.6"/>`
               +`<circle cx="17" cy="15" r="2" fill="${CY}"/><circle cx="23" cy="21" r="2" fill="${CY}"/><circle cx="29" cy="27" r="2" fill="${CY}"/>`
               +ln('M44 38 H88',AX,1)+curve(u=>u<0.45?38:bell(u,0.72,0.1),VI,1.6)),
    mic:    sv(curve(u=>22+9*Math.sin(53*u)*Math.cos(17*u),CY,1.2)+ln('M1 40 H91',AX,1))
  };
})();

/* ---- FIGURES END ---- */

/* ======================================================================
   Galleries
   ====================================================================== */
function realGallery(cfg){
  return { id:cfg.id, module:'M4', nav:cfg.nav, title:cfg.title,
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

/* 4.1. Bit errors in a Wi-Fi frame; the noise voltage at a microphone
   input; the amplitude of a phone signal in a city; the sum of three dice. */
const REAL_PROB = realGallery({ id:'m4-real-prob', nav:'Random variables around us',
  title:'Random variables around us', eyebrow:'Module 4 · Probability review',
  objective:'Recognise the binomial, Gaussian and Rayleigh models and the central limit theorem in everyday measurements.',
  keywords:'examples binomial bit errors wifi frame gaussian noise voltage microphone rayleigh fading phone amplitude dice sum central limit',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[-0.6,6.6],yr:[0,0.42],xlabel:'k\\;(\\text{errors})',ylabel:'P(X=k)',xstep:1,yticksOverride:[0.1,0.2,0.3]}));
      const pm=[]; for(let k=0;k<=6;k++) pm.push([k, binom(12000, 1e-4, k)]);
      a.stem(pm, {color:C.mid});
      return a.svg(); }, 'A Wi-Fi frame of $12\\,000$ bits crosses a channel with bit-error probability $p=10^{-4}$. The error count is binomial with mean $np=1.2$, and $P(X=0)=0.301$.'],
    [()=>{ const a=P.Axes(EXO({xr:[-8,8],yr:[0,0.24],xlabel:'x\\;(\\mu\\text{V})',ylabel:'f_X(x)',xstep:2,yticksOverride:[]}));
      a.area(u=>gpdf(u,0,2), 6, 8, {color:C.dec.err}); a.area(u=>gpdf(u,0,2), -8, -6, {color:C.dec.err});
      a.curve(u=>gpdf(u,0,2), {color:C.mid, width:2.2, n:400});
      return a.svg(); }, 'The noise voltage at a microphone input is Gaussian with $\\sigma=2\\;\\mu$V. It passes $\\pm6\\;\\mu$V, three standard deviations, with probability $2Q(3)=0.0027$.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,4],yr:[0,0.75],xlabel:'v\\;(\\text{mV})',ylabel:'f_V(v)',xstep:1,yticksOverride:[0.2,0.4,0.6]}));
      a.area(u=>u*Math.exp(-u*u/2), 0, Math.sqrt(0.2), {color:C.dec.err});
      a.curve(u=>u*Math.exp(-u*u/2), {color:C.mid, width:2.2, n:400});
      return a.svg(); }, 'The amplitude of a phone signal among city buildings is Rayleigh, $f_V(v)=\\tfrac{v}{\\sigma^2}e^{-v^2/2\\sigma^2}$ with $\\sigma=1$ mV. It drops $10$ dB below its rms value with probability $1-e^{-0.1}=0.095$.'],
    [()=>{ const a=P.Axes(EXO({xr:[2,19],yr:[0,0.15],xlabel:'s\\;(\\text{dots})',ylabel:'P(S=s)',xstep:3,yticksOverride:[0.05,0.1]}));
      const pm=[]; for(let s=3;s<=18;s++){ let c=0; for(let i=1;i<=6;i++) for(let j=1;j<=6;j++){ const k=s-i-j; if(k>=1&&k<=6) c++; } pm.push([s, c/216]); }
      a.curve(u=>gpdf(u, 10.5, Math.sqrt(8.75)), {color:C.mid, width:1.8, dash:'6 4', n:300});
      a.stem(pm, {color:C.in});
      return a.svg(); }, 'The sum of three dice has mean $10.5$ and variance $3\\times\\tfrac{35}{12}=8.75$. Its PMF already follows the Gaussian $\\mathcal N(10.5,\\,8.75)$ (dashed).']
  ],
  notes:[
    {t:'note', kind:'def', head:'Discrete and continuous', html:'A count of errors or dots takes separate values and has a PMF. A voltage takes a continuum of values and has a PDF.'},
    {t:'note', kind:'def', head:'The Gaussian model', html:'A noise voltage is the sum of many small independent effects. The central limit theorem makes it Gaussian.'},
    {t:'note', kind:'warn', head:'The tail', html:'Errors and deep fades live in the tail of a density. $Q(x)$ measures that tail for a Gaussian.'}
  ]});

/* ======================================================================
   Scenes
   ====================================================================== */
/* 4.2. The mains voltage at a random switch-on time; room temperature over
   a day; data bits on a cable; the noise voltage of a resistor, sampled. */
const REAL_RP = realGallery({ id:'m4-real-rp', nav:'Random processes around us',
  title:'Random processes around us', eyebrow:'Module 4 · Random processes',
  objective:'Recognise a random process, its sample functions, its mean and its mean square in everyday signals.',
  keywords:'examples random process sample function ensemble mains voltage random phase room temperature daily cycle data bits cable resistor noise samples mean square',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[0,40],yr:[-420,420],xlabel:'t\\;(\\text{ms})',ylabel:'v(t)\\;(\\text{V})',xstep:10,yticksOverride:[-325,325]}));
      uniforms('rmains', 51, 3).forEach(w=>a.curve(t=>325*Math.cos(TAU*0.05*t + TAU*w), {color:C.in, width:1.8, opacity:0.7, n:400}));
      return a.svg(); }, 'Three outlets switched on at random moments give $v(t)=325\\cos(2\\pi 50t+\\Theta)$ V. The ensemble mean is $0$ and $E[V^2(t)]=325^2/2$, an rms value of $230$ V.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,48],yr:[15,26],xlabel:'t\\;(\\text{h})',ylabel:'x(t)\\;(^\\circ\\text{C})',xstep:12,yticksOverride:[18,21,24]}));
      uniforms('rtemp', 52, 3).forEach(w=>a.curve(t=>21 + 3*Math.cos(TAU*t/24 + TAU*w), {color:C.in, width:1.8, opacity:0.7, n:300}));
      a.hline(21, {color:C.mid, width:2.6});
      return a.svg(); }, 'Room temperature in three offices follows $x(t)=21+3\\cos(2\\pi t/24+\\Theta)$ °C, with $t$ in hours. Its mean is $m_X(t)=21$ °C at every hour.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,16],yr:[-1.6,1.6],xlabel:'t\\;(\\mu\\text{s})',ylabel:'x(t)\\;(\\text{V})',xstep:4,yticksOverride:[-1,1]}));
      const pts = [];
      [1,-1,-1,1,-1,1,1,1,-1,-1,1,-1,1,1,-1,-1].forEach((s,k)=>pts.push([k, s], [k+1, s]));
      a.poly(pts, {color:C.in, width:2.2});
      return a.svg(); }, 'Data bits on a cable are $\\pm1$ V pulses of $1\\;\\mu$s, $x(t)=\\sum_k a_k\\,p(t-k)$ with $a_k=\\pm1$ equally likely. The mean is $0$ and $E[X^2(t)]=1$ V$^2$.'],
    [()=>{ const a=P.Axes(EXO({xr:[-0.2,4.2],yr:[-4.4,4.4],xlabel:'t\\;(\\mu\\text{s})',ylabel:'n(t)\\;(\\mu\\text{V})',xstep:1,yticksOverride:[-2,2]}));
      const g = gaussians('rnoise', 54, 41), pts = g.map((z,i)=>[i/10, 1.3*z]);
      a.stem(pts, {color:C.noise});
      return a.svg(); }, 'The noise voltage of a resistor, sampled every $0.1\\;\\mu$s, has $E[n(t)]=0$ and $E[n^2(t)]=\\sigma^2$ with $\\sigma=1.3\\;\\mu$V. Each sample is one value of the random variable $n(t)$.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Sample functions', html:'Each outlet, office or cable shows one sample function. The process is the whole collection, with a probability on it.'},
    {t:'note', kind:'def', head:'Mean and mean square', html:'The mean $m_X(t)$ and the mean square $E[X^2(t)]$ average over the collection at one time $t$.'},
    {t:'note', kind:'warn', head:'A nonzero mean', html:'The temperature has $m_X(t)=21$ °C. A mains voltage, a bit stream and a noise voltage have mean $0$.'}
  ]});

/* 4.3. Mains hum on an audio cable; the filtered noise of a resistor; a bit
   stream with a random start; the load on a network over two days. */
const REAL_WSS = realGallery({ id:'m4-real-wss', nav:'Stationary processes around us',
  title:'Stationary processes around us', eyebrow:'Module 4 · Stationary processes',
  objective:'Recognise wide-sense stationary and cyclostationary processes in everyday signals by their autocorrelation or their mean.',
  keywords:'examples wide sense stationary autocorrelation hum audio cable filtered resistor noise exponential bit stream triangle random start network traffic daily cycle cyclostationary',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[-40,40],yr:[-62,62],xlabel:'\\tau\\;(\\text{ms})',ylabel:'R_X(\\tau)\\;(\\text{mV}^2)',xstep:20,yticksOverride:[-50,50]}));
      a.curve(t=>50*Math.cos(TAU*0.05*t), {color:C.mid, width:2.2, n:400});
      return a.svg(); }, 'Mains hum on an audio cable is $10\\cos(2\\pi 50t+\\Theta)$ mV. Its autocorrelation $R_X(\\tau)=50\\cos(2\\pi 50\\tau)$ (mV)$^2$ never dies out.'],
    [()=>{ const a=P.Axes(EXO({xr:[-4,4],yr:[0,1.25],xlabel:'\\tau\\;(\\mu\\text{s})',ylabel:'R_X(\\tau)\\;(\\mu\\text{V}^2)',xstep:1,yticksOverride:[0.5,1]}));
      a.curve(t=>Math.exp(-Math.abs(t)), {color:C.mid, width:2.2, n:400});
      return a.svg(); }, 'The noise of a resistor behind an RC filter has $R_X(\\tau)=e^{-|\\tau|/RC}$ $(\\mu\\text{V})^2$ with $RC=1\\;\\mu$s. Samples $3\\;\\mu$s apart are almost uncorrelated.'],
    [()=>{ const a=P.Axes(EXO({xr:[-2,2],yr:[0,1.25],xlabel:'\\tau\\;(\\mu\\text{s})',ylabel:'R_X(\\tau)\\;(\\text{V}^2)',xstep:0.5,yticksOverride:[0.5,1]}));
      a.curve(t=>Math.max(0, 1-Math.abs(t)), {color:C.mid, width:2.2, n:400});
      return a.svg(); }, 'A stream of $\\pm1$ V bits of $1\\;\\mu$s with a random start time is WSS. Its autocorrelation is the triangle $R_X(\\tau)=1-|\\tau|/T_b$ for $|\\tau|<T_b$.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,48],yr:[0,95],xlabel:'t\\;(\\text{h})',ylabel:'m_X(t)\\;(\\text{Gb/s})',xstep:12,yticksOverride:[20,50,80]}));
      a.curve(t=>50 + 30*Math.cos(TAU*(t-20)/24), {color:C.mid, width:2.2, n:300});
      return a.svg(); }, 'The mean load on a city network, $m_X(t)=50+30\\cos(2\\pi(t-20)/24)$ Gb/s, repeats every $24$ h. The process is not stationary. If its autocorrelation also repeats daily, it is cyclostationary.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Wide-sense stationary', html:'Hum, filtered noise and a bit stream have a constant mean and an autocorrelation that depends only on $\\tau$.'},
    {t:'note', kind:'def', head:'Correlation time', html:'The width of $R_X(\\tau)$ says how far apart two samples must be before they stop moving together.'},
    {t:'note', kind:'warn', head:'Cyclostationary', html:'Network load has a mean that repeats with the day. Its statistics are periodic in $t$.'}
  ]});

/* 4.4. Mains hum; a bit stream on a cable; filtered resistor noise; a
   voice through a telephone filter. */
const REAL_PSD = realGallery({ id:'m4-real-psd', nav:'Power spectra around us',
  title:'Power spectra around us', eyebrow:'Module 4 · Power spectral density',
  objective:'Read the power spectral density of everyday signals and the effect of a filter on it.',
  keywords:'examples power spectral density hum impulses bit stream sinc squared filtered noise lorentzian telephone voice band filter',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[-100,100],yr:[0,34],xlabel:'f\\;(\\text{Hz})',ylabel:'S_X(f)',xstep:50,yticksOverride:[]}));
      a.impulse(-50, 25, {color:C.mid}); a.impulse(50, 25, {color:C.mid});
      return a.svg(); }, 'Hum of $10\\cos(2\\pi 50t+\\Theta)$ mV has $S_X(f)=25[\\delta(f-50)+\\delta(f+50)]$ (mV)$^2$/Hz. The two weights add to its power, $50$ (mV)$^2$.'],
    [()=>{ const a=P.Axes(EXO({xr:[-3,3],yr:[0,1.2],xlabel:'f\\;(\\text{MHz})',ylabel:'S_X(f)\\;(\\text{V}^2/\\text{MHz})',xstep:1,yticksOverride:[0.5,1]}));
      a.area(u=>sinc(u)*sinc(u), -1, 1, {color:C.dec.mid});
      a.curve(u=>sinc(u)*sinc(u), {color:C.mid, width:2.2, n:500});
      return a.svg(); }, 'A stream of $\\pm1$ V bits of $T_b=1\\;\\mu$s has $S_X(f)=T_b\\,\\mathrm{sinc}^2(fT_b)$, with $\\mathrm{sinc}(x)=\\frac{\\sin\\pi x}{\\pi x}$. The band $|f|<1$ MHz holds $90.3\\,\\%$ of the power.'],
    [()=>{ const a=P.Axes(EXO({xr:[-600,600],yr:[0,2.4],xlabel:'f\\;(\\text{kHz})',ylabel:'S_X(f)\\;(\\mu\\text{V}^2/\\text{MHz})',xstep:200,yticksOverride:[1,2]}));
      a.curve(u=>2/(1 + Math.pow(TAU*u*1e-3, 2)), {color:C.mid, width:2.2, n:500});
      return a.svg(); }, 'Resistor noise behind an RC filter, $RC=1\\;\\mu$s, has $S_X(f)=\\dfrac{2RC\\,\\sigma^2}{1+(2\\pi fRC)^2}$. It falls to half at $f=1/(2\\pi RC)=159$ kHz.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,5],yr:[0,1.2],xlabel:'f\\;(\\text{kHz})',ylabel:'S(f)',xstep:1,yticksOverride:[0.5,1]}));
      const SX = u => 1/(1 + (u/0.5)*(u/0.5));
      a.curve(SX, {color:C.in, width:2.2, dash:'6 4', n:400});
      a.area(u=>u > 0.3 && u < 3.4 ? SX(u) : 0, 0.3, 3.4, {color:C.dec.out});
      a.curve(u=>u > 0.3 && u < 3.4 ? SX(u) : 0, {color:C.out, width:2.4, n:600});
      return a.svg(); }, 'A telephone line passes $300$ to $3400$ Hz. A voice with $S_X(f)=1/(1+(f/500)^2)$ (dashed) leaves as $S_Y(f)=S_X(f)|H(f)|^2$, cut to that band.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Power density', html:'$S_X(f)$ says how the power of a process is spread over frequency. Its area is the power $R_X(0)$.'},
    {t:'note', kind:'def', head:'Lines and continua', html:'A sinusoid puts its power in impulses. Noise and data spread their power over a band.'},
    {t:'note', kind:'warn', head:'A filter', html:'A filter multiplies the power spectrum by $|H(f)|^2$. Phase does not matter.'}
  ]});

/* 4.5. Resistor noise density; sampled noise voltages; noise power
   against receiver bandwidth; audio hiss through a 15 kHz filter. */
const REAL_WHITE = realGallery({ id:'m4-real-white', nav:'White and Gaussian noise around us',
  title:'White and Gaussian noise around us', eyebrow:'Module 4 · Gaussian and white processes',
  objective:'Recognise white Gaussian noise and its filtered forms in resistors, receivers and audio equipment.',
  keywords:'examples thermal noise resistor voltage density nanovolt root hertz gaussian histogram receiver noise power bandwidth dbm audio hiss filter',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[3,12],yr:[0,6],xlabel:'f\\;(\\text{Hz})',ylabel:'\\sqrt{S_v}\\;(\\text{nV}/\\sqrt{\\text{Hz}})',xstep:3,xtickfmt:P.decade,yticksOverride:[2,4]}));
      a.curve(()=>4.0, {color:C.mid, width:2.4, n:10});
      return a.svg(); }, 'A $1$ kΩ resistor at $290$ K has the open-circuit noise density $\\sqrt{4kTR}=4.0$ nV$/\\sqrt{\\text{Hz}}$, flat across every frequency an amplifier uses.'],
    [()=>{ const a=P.Axes(EXO({xr:[-4.2,4.2],yr:[0,0.5],xlabel:'v\\;(\\mu\\text{V})',ylabel:'\\text{fraction}',xstep:1,yticksOverride:[]}));
      const g = gaussians('rwh', 95, 600), bins = new Array(16).fill(0);
      g.forEach(z=>{ const i = Math.floor((z + 4)/0.5); if(i>=0 && i<16) bins[i]++; });
      bins.forEach((c,i)=>{ if(c) a.rect(-4 + 0.5*i + 0.03, 0, -4 + 0.5*(i+1) - 0.03, c/300, {fill:C.dec.in, stroke:C.in, width:1}); });
      a.curve(u=>gpdf(u, 0, 1), {color:C.mid, width:2.2, n:300});
      return a.svg(); }, '$600$ samples of an amplifier input, $\\sigma=1\\;\\mu$V, fall on the Gaussian density. Only $2Q(2)=4.6\\,\\%$ lie beyond $\\pm2\\;\\mu$V.'],
    [()=>{ const a=P.Axes(EXO({xr:[3,9],yr:[-140,-80],xlabel:'B\\;(\\text{Hz})',ylabel:'N_0B\\;(\\text{dBm})',xstep:1,xtickfmt:P.decade,yticksOverride:[-130,-110,-90]}));
      a.curve(lb=>-174 + 10*lb, {color:C.mid, width:2.4, n:100});
      a.point(Math.log10(20e6), -101, {color:C.err, r:5});
      return a.svg(); }, 'A receiver at $290$ K collects noise $N_0B$, which is $-174$ dBm in $1$ Hz. A $20$ MHz Wi-Fi channel collects $-101$ dBm (red dot).'],
    [()=>{ const a=P.Axes(EXO({xr:[-200,200],yr:[-0.35,1.2],xlabel:'\\tau\\;(\\mu\\text{s})',ylabel:'R_Y(\\tau)/R_Y(0)',xstep:100,yticksOverride:[0.5,1]}));
      a.curve(t=>sinc(2*15e3*t*1e-6), {color:C.out, width:2.2, n:500});
      return a.svg(); }, 'Hiss through a $15$ kHz audio filter has $R_Y(\\tau)=N_0W\\,\\mathrm{sinc}(2W\\tau)$, with $\\mathrm{sinc}(x)=\\frac{\\sin\\pi x}{\\pi x}$. Samples $33\\;\\mu$s apart are uncorrelated.']
  ],
  notes:[
    {t:'note', kind:'def', head:'White', html:'Thermal noise has a flat density $N_0/2$ far past any frequency in use, so it is modelled as white.'},
    {t:'note', kind:'def', head:'Gaussian', html:'It is the sum of many electron motions, so its samples are Gaussian.'},
    {t:'note', kind:'warn', head:'Bandwidth', html:'The noise power a receiver collects grows in step with its bandwidth: $10$ dB a decade.'}
  ]});

/* 4.6. Noise in an FM receiver's IF stage; the I/Q noise after down-
   conversion; narrowband noise and its envelope; an RC filter's noise
   bandwidth. */
const REAL_BP = realGallery({ id:'m4-real-bp', nav:'Bandpass noise around us',
  title:'Bandpass noise around us', eyebrow:'Module 4 · Filtered and bandpass noise',
  objective:'Recognise filtered and bandpass noise, its in-phase and quadrature parts and its noise bandwidth in receivers.',
  keywords:'examples bandpass noise fm receiver intermediate frequency 10.7 mhz in phase quadrature downconversion envelope narrowband noise equivalent noise bandwidth rc',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[-12,12],yr:[0,1.4],xlabel:'f\\;(\\text{MHz})',ylabel:'S_n(f)\\;(N_0/2)',xstep:4,yticksOverride:[1]}));
      a.area(u=>Math.abs(Math.abs(u)-10.7) < 0.1 ? 1 : 0, -12, 12, {color:C.dec.in});
      a.curve(u=>Math.abs(Math.abs(u)-10.7) < 0.1 ? 1 : 0, {color:C.in, width:2, n:2400});
      return a.svg(); }, 'The IF stage of an FM radio passes $200$ kHz about $f_c=10.7$ MHz. Its noise has $S_n(f)=N_0/2$ in two narrow bands, with power $N_0\\times200$ kHz.'],
    [()=>{ const a=P.Axes(EXO({xr:[-200,200],yr:[0,2.5],xlabel:'f\\;(\\text{kHz})',ylabel:'S_{n_I}(f)\\;(N_0/2)',xstep:100,yticksOverride:[1,2]}));
      a.area(u=>Math.abs(u) < 100 ? 2 : 0, -200, 200, {color:C.dec.mid});
      a.curve(u=>Math.abs(u) < 100 ? 2 : 0, {color:C.mid, width:2.2, n:800});
      return a.svg(); }, 'After down-conversion the in-phase noise $n_I(t)$ has $S_{n_I}(f)=N_0$ on $|f|<100$ kHz. Its power, $N_0\\times200$ kHz, equals that of $n(t)$.'],
    [()=>{ const B = BP(); const a=P.Axes(EXO({xr:[0,3],yr:[-4.8,4.8],xlabel:'t\\;(\\mu\\text{s})',ylabel:'n(t)\\;(\\mu\\text{V})',xstep:1,yticksOverride:[-2,2]}));
      a.curve(t=>B.I(t)*Math.cos(TAU*10*t) - B.Q(t)*Math.sin(TAU*10*t), {color:C.noise, width:1.2, n:1200});
      a.curve(t=>Math.hypot(B.I(t), B.Q(t)), {color:C.mid, width:2, n:300});
      return a.svg(); }, 'Narrowband noise at $10$ MHz looks like a carrier with a slowly wandering envelope $\\sqrt{n_I^2+n_Q^2}$ (violet), which is Rayleigh.'],
    [()=>{ const a=P.Axes(EXO({xr:[-60,60],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'|H(f)|^2',xstep:20,yticksOverride:[0.5,1]}));
      a.curve(u=>1/(1+(u/15.9)*(u/15.9)), {color:C.h, width:2.2, n:500});
      a.poly([[-60,0],[-25,0],[-25,1],[25,1],[25,0],[60,0]], {color:C.h, width:1.6, dash:'6 5'});
      return a.svg(); }, 'An RC filter with $RC=10\\;\\mu$s has $f_{3\\text{dB}}=15.9$ kHz but passes noise like an ideal filter of $B_{neq}=1/(4RC)=25$ kHz (dashed).']
  ],
  notes:[
    {t:'note', kind:'def', head:'Bandpass noise', html:'A receiver filter leaves noise in a band about $f_c$. It looks like a carrier with a random envelope and phase.'},
    {t:'note', kind:'def', head:'In-phase and quadrature', html:'Mixing down gives $n_I(t)$ and $n_Q(t)$, lowpass processes each with the full noise power.'},
    {t:'note', kind:'warn', head:'Noise bandwidth', html:'A real filter passes more noise than its $3$ dB width suggests. $B_{neq}$ counts it exactly.'}
  ]});

const SC = [

/* ---------------------------------------------------------------- 4.0 ---- */
{ id:'m4-open', module:'M4', nav:'Module 4 opening', title:'Probability and Random Processes',
  objective:'Describe a random signal by its averages and follow it through a linear filter.',
  keywords:'module 4 overview probability random variable random process autocorrelation power spectral density white gaussian noise bandpass noise',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Probability and random processes'},
  {t:'title', level:1, text:'Probability and Random Processes'},
  {t:'lede', text:'Noise and messages are random signals. Their averages, not their values, decide what a system does to them.'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'stack', style:'--ts:1.6;gap:34px', items:[
      {t:'note', kind:'warn', head:'Result 1', html:'<span style="color:var(--graphite)">A stationary process is described by its mean and its autocorrelation $R_X(\\tau)$. Its power spectral density is $S_X(f)=\\mathcal F[R_X(\\tau)]$, and a filter gives $S_Y(f)=S_X(f)|H(f)|^2$.</span>'},
      {t:'note', kind:'warn', head:'Result 2', html:'<span style="color:var(--graphite)">Thermal noise is white and Gaussian with $S_n(f)=N_0/2$. A bandpass filter turns it into $n_I(t)\\cos(2\\pi f_ct)-n_Q(t)\\sin(2\\pi f_ct)$.</span>'}
    ]}
  ], right:[
    {t:'grid', cols:1, gap:'10px', items:[
      [{t:'fig', svg:figOpenSamples}],
      [{t:'fig', svg:figOpenAcf}],
      [{t:'fig', svg:figOpenPsd}]
    ]}
  ]}
]},

/* ---------------------------------------------------------------- 4.1 ---- */
{ id:'m4-prob', module:'M4', nav:'Probability and conditional probability', title:'Probability and conditional probability',
  objective:'State the axioms of probability, define conditional probability and independence.',
  keywords:'probability axioms sample space event conditional probability independence die outcomes',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Probability review'},
  {t:'title', text:'Probability and Conditional Probability'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$\\Omega$','given $E_2$']}, svg:figDie,
      caption:'One throw of a die. Step to the condition $E_2$: the upper row is ruled out, and only $4$, $5$, $6$ remain.'}
  ], right:[
    {t:'eq', label:'Axioms', tex:'0\\le P(E)\\le1,\\qquad P(\\Omega)=1,\\qquad P\\Bigl(\\bigcup_iE_i\\Bigr)=\\sum_iP(E_i)',
      note:'$\\Omega$ holds every outcome, and the $E_i$ in the sum are disjoint. The course Probability and Random Variables develops this review in full.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Conditional probability', tex:'P(E_1|E_2)=\\frac{P(E_1\\cap E_2)}{P(E_2)},\\qquad P(E_2)>0',
        note:'Knowing that $E_2$ happened shrinks the outcomes to $E_2$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Independence', tex:'P(E_1\\cap E_2)=P(E_1)\\,P(E_2)\\quad\\Longleftrightarrow\\quad P(E_1|E_2)=P(E_1)',
        note:'Two events are <b>independent</b> when knowing one does not change the probability of the other.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A fair die is thrown once.<div class="nsep"></div>What is $P(\\text{odd}\\,|\\,X>3)$?',
        ask:{key:'m4-prob', choices:['$\\tfrac12$','$\\tfrac13$','$\\tfrac16$'], answer:1,
          why:'Only $5$ is odd among $4,5,6$: $\\tfrac{1/6}{3/6}=\\tfrac13$.'}}]}
  ]}
]},

{ id:'m4-bayes', module:'M4', nav:'Total probability and Bayes\' rule', title:'Total probability and Bayes\' rule',
  objective:'Derive the total probability theorem and Bayes\' rule, and read both off a probability tree.',
  keywords:'total probability theorem bayes rule partition binary channel tree posterior',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Probability review'},
  {t:'title', text:'Total Probability and Bayes\' Rule'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figTreeSym,
      caption:'A binary channel as a tree. The source sends $X=0$ or $1$, and the channel flips $0$ with probability $\\epsilon_0$ and $1$ with probability $\\epsilon_1$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Total probability', tex:'P(E)=\\sum_iP(E\\cap E_i)=\\sum_iP(E_i)\\,P(E|E_i)',
      note:'The $E_i$ are disjoint and cover $\\Omega$. Each term is one path of the tree, the product along it.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Bayes\' rule', tex:'P(E_j|E)=\\frac{P(E_j\\cap E)}{P(E)}=\\frac{P(E_j)\\,P(E|E_j)}{\\sum_iP(E_i)\\,P(E|E_i)}',
        note:'Conditional probability, with Step 1 in the denominator. It turns $P(E|E_j)$ round into $P(E_j|E)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A source sends $1$ with probability $0.6$. The channel delivers a $1$ correctly with probability $0.9$.<div class="nsep"></div>What is $P(X=1,\\,Y=1)$?',
        ask:{key:'m4-bayes', choices:['$0.54$','$0.6$','$0.9$'], answer:0,
          why:'$P(X=1)\\,P(Y=1|X=1)=0.6\\times0.9=0.54$: multiply along the branch of the tree.'}}]}
  ]}
]},

{ id:'m4-ex-bsc', module:'M4', nav:'Worked example · a binary channel (1/2)', title:'Worked example: a binary channel (1/2)',
  objective:'Find the probability of each channel output by the total probability theorem.',
  keywords:'worked example binary channel total probability output probability tree branch',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: a Binary Channel (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figTreeEx,
      caption:'The tree of the example. Each leaf carries the probability of its whole path, the product of the probabilities along it.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$P(X=0)=0.4$ and $P(X=1)=0.6$. A $0$ is received as $1$ with probability $0.02$, and a $1$ as $0$ with probability $0.05$.<div class="nsep"></div>Find $P(Y=1)$, $P(X=1|Y=1)$ and the error probability. First, $P(Y=1)$?',
      ask:{key:'m4-ex-bsc', choices:['$0.570$','$0.578$','$0.600$'], answer:1,
        why:'Both inputs can end at $Y=1$: $0.4\\times0.02+0.6\\times0.95=0.578$.'}},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Method', html:'<ol class="steps"><li>Multiply along each path to get $P(X=x,\\,Y=y)$.</li><li>Add the paths that end at $Y=1$.</li><li>Divide the right path by that sum for Bayes\' rule.</li></ol>'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 1 · Total probability', tex:'\\begin{aligned}P(Y=1)&=P(X=0)P(Y=1|X=0)+P(X=1)P(Y=1|X=1)\\\\&=0.4\\times0.02+0.6\\times0.95\\\\&=0.008+0.570=0.578\\end{aligned}',
        note:'$P(Y=1|X=1)=1-0.05=0.95$, because a $1$ either arrives as $1$ or is flipped.'}]}
  ]}
]},

{ id:'m4-ex-bsc-b', module:'M4', nav:'Worked example · a binary channel (2/2)', title:'Worked example: a binary channel (2/2)',
  objective:'Apply Bayes\' rule to the channel output and find the probability of a bit error.',
  keywords:'worked example bayes rule posterior probability error probability binary channel joint probability',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: a Binary Channel (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figJointBars,
      caption:'The four joint probabilities. They add to $1$. The red stems are the two ways a bit arrives wrong.'}
  ], right:[
    {t:'eq', label:'Step 2 · Bayes\' rule', tex:'\\begin{aligned}P(X=1|Y=1)&=\\frac{P(X=1)P(Y=1|X=1)}{P(Y=1)}\\\\&=\\frac{0.570}{0.578}=0.986\\end{aligned}',
      note:'The numerator is the one path from $X=1$ to $Y=1$. The denominator is Step 1.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 3 · Error probability', tex:'\\begin{aligned}P_e&=P(X=0)P(Y=1|X=0)+P(X=1)P(Y=0|X=1)\\\\&=0.008+0.030=0.038\\end{aligned}',
        note:'An error is either path that changes the bit. Check: $P(Y=0)=0.392+0.030=0.422$, and $0.422+0.578=1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$P(Y=1)=0.578$, $P(X=1|Y=1)=0.986$ and $P_e=0.038$. A received $1$ is wrong only $1.4\\,\\%$ of the time.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Divide by $P(X=1)=0.6$ in Bayes\' rule. The condition is $Y=1$, so the denominator is $P(Y=1)=0.578$.'}]}
  ]}
]},

{ id:'m4-rv', module:'M4', nav:'Random variables, CDF and PDF', title:'Random variables, CDF and PDF',
  objective:'Define a random variable, its CDF and its PDF or PMF, and its mean and variance.',
  keywords:'random variable cdf cumulative distribution function pdf probability density pmf mass function binomial mean expectation variance standard deviation',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Probability review'},
  {t:'title', text:'Random Variables, CDF and PDF'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['PMF','CDF']}, svg:figBinomCdf,
      caption:'The number of bit errors in five bits, each wrong with probability $0.2$. Step from its PMF to its CDF: every jump is the height of one stem.'}
  ], right:[
    {t:'eq', label:'Random variable and CDF', tex:'F_X(x)=P(X\\le x),\\qquad P(a<X\\le b)=F_X(b)-F_X(a)',
      note:'A <b>random variable</b> $X$ gives a number to each outcome. Its CDF rises from $0$ to $1$ and never falls.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'PDF and PMF', tex:'f_X(x)=\\frac{dF_X(x)}{dx},\\qquad\\int_{-\\infty}^{\\infty}f_X(x)\\,dx=1,\\qquad p_i=P(X=x_i)',
        note:'A continuous variable has a density $f_X$. A discrete one has a mass $p_i$ at each value $x_i$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Mean and variance', tex:'\\begin{aligned}m_X=E[X]&=\\int_{-\\infty}^{\\infty}x\\,f_X(x)\\,dx\\\\\\sigma_X^2=\\operatorname{VAR}(X)&=E[X^2]-(E[X])^2\\end{aligned}',
        note:'A discrete variable uses $E[X]=\\sum_ix_ip_i$. The standard deviation $\\sigma_X$ measures the spread about the mean.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'Five bits, each wrong with probability $0.2$, independently.<div class="nsep"></div>What is $F_X(1)=P(X\\le1)$?',
        ask:{key:'m4-rv', choices:['$0.328$','$0.410$','$0.737$'], answer:2,
          why:'$P(X=0)+P(X=1)=0.8^5+5(0.2)(0.8)^4=0.3277+0.4096=0.7373$.'}}]}
  ]}
]},

{ id:'m4-gauss', module:'M4', nav:'The Gaussian random variable and Q(x)', title:'The Gaussian random variable and Q(x)',
  objective:'Write the Gaussian density, define the tail function Q(x), and derive P(X > x) for any mean and variance.',
  keywords:'gaussian normal random variable density mean variance q function tail probability standardise substitution',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Probability review'},
  {t:'title', text:'The Gaussian Random Variable and $Q(x)$'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figGauss,
      live:{controls:[{k:'x', label:'Threshold $x$', min:2, max:7, step:0.5, v:5, show:v=>'$'+v.toFixed(1)+'$'}]},
      caption:'The density $\\mathcal N(2,\\,1.5^2)$. The red area is $P(X>x)$. Move $x$: one standard deviation more cuts the tail by a large factor.'}
  ], right:[
    {t:'eq', label:'Gaussian density', tex:'f_X(x)=\\frac{1}{\\sqrt{2\\pi\\sigma^2}}\\,e^{-(x-m)^2/2\\sigma^2}',
      note:'Written $\\mathcal N(m,\\sigma^2)$: mean $m$, variance $\\sigma^2$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'The tail function', tex:'Q(x)=\\frac{1}{\\sqrt{2\\pi}}\\int_{x}^{\\infty}e^{-t^2/2}\\,dt,\\qquad Q(-x)=1-Q(x)',
        note:'The area above $x$ under $\\mathcal N(0,1)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step · Standardise', tex:'\\begin{aligned}P(X>x)&=\\int_x^{\\infty}\\frac{1}{\\sqrt{2\\pi\\sigma^2}}e^{-(u-m)^2/2\\sigma^2}du\\\\&=\\frac{1}{\\sqrt{2\\pi}}\\int_{(x-m)/\\sigma}^{\\infty}e^{-t^2/2}dt=Q\\Bigl(\\frac{x-m}{\\sigma}\\Bigr)\\end{aligned}',
        note:'Substitute $t=(u-m)/\\sigma$ and $du=\\sigma\\,dt$. The limit $u=x$ becomes $t=(x-m)/\\sigma$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$X\\sim\\mathcal N(0,4)$.<div class="nsep"></div>Which value is $P(X>2)$?',
        ask:{key:'m4-gauss', choices:['$Q(0.5)$','$Q(1)$','$Q(2)$'], answer:1,
          why:'The variance is $4$, so $\\sigma=2$ and $(2-0)/2=1$.'}}]}
  ]}
]},

{ id:'m4-ex-gauss', module:'M4', nav:'Worked example · Gaussian probabilities (1/2)', title:'Worked example: Gaussian probabilities (1/2)',
  objective:'Find the probability that a Gaussian voltage exceeds a level, through Q(x).',
  keywords:'worked example gaussian probability tail q function standard deviation variance threshold',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: Gaussian Probabilities (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExGauss(false),
      caption:'$X\\sim\\mathcal N(2,9)$ in volts. The red tail above $8$ V starts two standard deviations above the mean.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A sensor voltage is $X\\sim\\mathcal N(2,9)$ V.<div class="nsep"></div>Find $P(X>8)$ and $P(-1<X<5)$. First, which form is $P(X>8)$?',
      ask:{key:'m4-ex-gauss', choices:['$Q(2)$','$Q(6)$','$Q(2/3)$'], answer:0,
        why:'$\\sigma=\\sqrt9=3$, so $(8-2)/3=2$.'}},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Method', html:'<ol class="steps"><li>Take $\\sigma$ as the square root of the variance.</li><li>Write each event through $P(X>x)=Q((x-m)/\\sigma)$.</li><li>Read $Q$ from a table or compute it.</li></ol>'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 1 · The tail above 8 V', tex:'\\begin{aligned}P(X>8)&=Q\\Bigl(\\frac{8-2}{3}\\Bigr)=Q(2)\\\\&=0.0228\\end{aligned}',
        note:'$Q(2)=0.02275$. About $2.3\\,\\%$ of the readings exceed $8$ V.'}]}
  ]}
]},

{ id:'m4-ex-gauss-b', module:'M4', nav:'Worked example · Gaussian probabilities (2/2)', title:'Worked example: Gaussian probabilities (2/2)',
  objective:'Find the probability that a Gaussian voltage lies in a band, through Q(x) and its symmetry.',
  keywords:'worked example gaussian band probability q symmetry one standard deviation 0.683',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: Gaussian Probabilities (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExGauss(true),
      caption:'The green band from $-1$ to $5$ V is one standard deviation on each side of the mean. It holds $68.3\\,\\%$ of the probability.'}
  ], right:[
    {t:'eq', label:'Step 2 · A band as two tails', tex:'\\begin{aligned}P(-1<X<5)&=P(X>-1)-P(X>5)\\\\&=Q\\Bigl(\\frac{-1-2}{3}\\Bigr)-Q\\Bigl(\\frac{5-2}{3}\\Bigr)\\\\&=Q(-1)-Q(1)\\end{aligned}',
      note:'The event $X>-1$ contains the event $X>5$. Their difference is the band.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 3 · Use the symmetry', tex:'\\begin{aligned}Q(-1)-Q(1)&=1-2Q(1)\\\\&=1-2(0.1587)=0.683\\end{aligned}',
        note:'$Q(-x)=1-Q(x)$ turns the negative argument into a positive one.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$P(X>8)=Q(2)=0.0228$ and $P(-1<X<5)=1-2Q(1)=0.683$.'},
      {t:'note', kind:'err', head:'Common error', html:'Divide by the variance $9$ instead of by $\\sigma=3$. That gives $P(X>8)=Q(0.67)=0.25$, eleven times too large.'}]}
  ]}
]},

{ id:'m4-func', module:'M4', nav:'A function of a random variable (1/2)', title:'A function of a random variable (1/2)',
  objective:'Derive the density of Y = aX + b from its CDF, and show that a linear function of a Gaussian is Gaussian.',
  keywords:'function of a random variable linear transformation y = ax + b cdf method density gaussian mean variance properties',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 4 · Probability review'},
  {t:'title', text:'A Function of a Random Variable (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figLinear,
      live:{controls:[{k:'a', label:'Gain $a$', min:0.5, max:3, step:0.5, v:2, show:v=>'$'+v.toFixed(1)+'$'}]},
      caption:'$X\\sim\\mathcal N(0,1)$ (dashed) and $Y=aX+1$ (solid). Move $a$: the density moves to $1$, widens by $a$ and drops by $1/a$.'}
  ], right:[
    {t:'eq', label:'Step 1 · CDF of Y, for a > 0', tex:'\\begin{aligned}F_Y(y)&=P(aX+b\\le y)\\\\&=P\\Bigl(X\\le\\frac{y-b}{a}\\Bigr)=F_X\\Bigl(\\frac{y-b}{a}\\Bigr)\\end{aligned}',
      note:'Dividing by $a>0$ keeps the direction of the inequality.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Differentiate', tex:'f_Y(y)=\\frac{1}{|a|}\\,f_X\\Bigl(\\frac{y-b}{a}\\Bigr)',
        note:'The chain rule gives the factor $1/a$. For $a<0$ the inequality turns over and the factor becomes $1/|a|$.'}]},
  ]}
]},

{ id:'m4-func-b', module:'M4', nav:'A function of a random variable (2/2)', title:'A function of a random variable (2/2)',
  objective:'Put the Gaussian density into the result for Y = aX + b, and read off its mean and variance.',
  keywords:'function of a random variable linear transformation gaussian in gaussian out mean variance a squared sigma squared',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 4 · Probability review'},
  {t:'title', text:'A Function of a Random Variable (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figLinear,
      live:{controls:[{k:'a', label:'Gain $a$', min:0.5, max:3, step:0.5, v:2, show:v=>'$'+v.toFixed(1)+'$'}]},
      caption:'$X\\sim\\mathcal N(0,1)$ (dashed) and $Y=aX+1$ (solid). Move $a$: the density moves to $1$, widens by $a$ and drops by $1/a$.'}
  ], right:[
    {t:'eq', label:'Result · Gaussian in, Gaussian out', tex:'\\begin{aligned}f_Y(y)&=\\frac{1}{|a|}\\frac{1}{\\sqrt{2\\pi\\sigma^2}}e^{-\\frac{((y-b)/a-m)^2}{2\\sigma^2}}\\\\&=\\frac{1}{\\sqrt{2\\pi a^2\\sigma^2}}e^{-\\frac{(y-b-am)^2}{2a^2\\sigma^2}}\\ \\Longrightarrow\\ Y\\sim\\mathcal N(am+b,\\;a^2\\sigma^2)\\end{aligned}',
      note:'Put the Gaussian density into Step 2 and use $((y-b)/a-m)^2=(y-b-am)^2/a^2$. In general $\\operatorname{VAR}(aX+b)=a^2\\operatorname{VAR}(X)$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Given', html:'$X\\sim\\mathcal N(1,4)$ and $Y=-3X+2$.<div class="nsep"></div>What is the distribution of $Y$?',
        ask:{key:'m4-func', choices:['$\\mathcal N(-1,36)$','$\\mathcal N(-1,-12)$','$\\mathcal N(5,36)$'], answer:0,
          why:'Mean $-3(1)+2=-1$, variance $(-3)^2\\times4=36$. A variance is never negative.'}}]}
  ]}
]},

{ id:'m4-joint', module:'M4', nav:'Two random variables', title:'Two random variables',
  objective:'Define the joint density, independence, the covariance and the correlation coefficient of two random variables.',
  keywords:'multiple random variables joint pdf independence covariance correlation coefficient uncorrelated jointly gaussian variance of a sum',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Probability review'},
  {t:'title', text:'Two Random Variables'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figScatter,
      live:{controls:[{k:'r', label:'Correlation $\\rho$', min:-0.9, max:0.9, step:0.3, v:0.6, show:v=>'$'+v.toFixed(1)+'$'}]},
      caption:'$260$ draws of jointly Gaussian $(X,Y)$ with unit variances. Move $\\rho$: the cloud tilts up, goes round at $\\rho=0$, and tilts down.'}
  ], right:[
    {t:'eq', label:'Joint density and independence', tex:'f_{X,Y}(x,y)=\\frac{\\partial^2F_{X,Y}(x,y)}{\\partial x\\,\\partial y},\\qquad f_{X,Y}=f_X(x)\\,f_Y(y)',
      note:'The second form holds exactly when $X$ and $Y$ are <b>independent</b>.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Covariance and correlation', tex:'\\begin{aligned}\\operatorname{COV}(X,Y)&=E[XY]-E[X]E[Y]\\\\\\rho_{X,Y}&=\\frac{\\operatorname{COV}(X,Y)}{\\sigma_X\\sigma_Y},\\qquad|\\rho_{X,Y}|\\le1\\end{aligned}',
        note:'$\\operatorname{VAR}(\\sum_ic_iX_i)=\\sum_ic_i^2\\operatorname{VAR}(X_i)$ when the $X_i$ are pairwise uncorrelated.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Uncorrelated and independent', html:'Independent variables are uncorrelated. The converse fails in general, but it holds for <b>jointly Gaussian</b> variables.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$X$ and $Y$ are independent with variances $4$ and $1$.<div class="nsep"></div>What is $\\operatorname{VAR}(X-2Y)$?',
        ask:{key:'m4-joint', choices:['$2$','$6$','$8$'], answer:2,
          why:'$1^2(4)+(-2)^2(1)=8$. The minus sign is squared away.'}}]}
  ]}
]},

{ id:'m4-ex-cov', module:'M4', nav:'Worked example · covariance of two sums (1/2)', title:'Worked example: covariance of two sums (1/2)',
  objective:'Find the means and the cross moment of two linear combinations of independent Gaussian variables.',
  keywords:'worked example covariance linear combination independent gaussian mean second moment cross moment',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: Covariance of Two Sums (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCovEx(false),
      caption:'$260$ draws of the independent pair $(X,Y)$. The cloud has no tilt, and its centre is the red point.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$X\\sim\\mathcal N(2,1)$ and $Y\\sim\\mathcal N(-1,4)$ are independent. Let $Z=X+Y$ and $W=2X-Y$.<div class="nsep"></div>Find $\\operatorname{COV}(W,Z)$ and $\\rho_{W,Z}$. First, $E[W]$?',
      ask:{key:'m4-ex-cov', choices:['$3$','$5$','$4$'], answer:1,
        why:'$E[W]=2E[X]-E[Y]=4-(-1)=5$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Means and second moments', tex:'\\begin{aligned}E[Z]&=2+(-1)=1,\\qquad E[W]=5\\\\E[X^2]&=\\operatorname{VAR}(X)+(E[X])^2=1+4=5\\\\E[Y^2]&=4+1=5,\\qquad E[XY]=E[X]E[Y]=-2\\end{aligned}',
        note:'$E[XY]=E[X]E[Y]$ because $X$ and $Y$ are independent.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The cross moment', tex:'\\begin{aligned}E[WZ]&=E[(2X-Y)(X+Y)]\\\\&=2E[X^2]+E[XY]-E[Y^2]\\\\&=10-2-5=3\\end{aligned}',
        note:'Expand the product: $2X^2+2XY-XY-Y^2$. The mean of a sum is the sum of the means.'}]}
  ]}
]},

{ id:'m4-ex-cov-b', module:'M4', nav:'Worked example · covariance of two sums (2/2)', title:'Worked example: covariance of two sums (2/2)',
  objective:'Complete the covariance and the correlation coefficient of two linear combinations.',
  keywords:'worked example covariance correlation coefficient variance of a sum negative correlation',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: Covariance of Two Sums (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figCovEx(true),
      caption:'The same draws as $(Z,W)$. The cloud tilts slightly down: $\\rho_{W,Z}=-0.32$.'}
  ], right:[
    {t:'eq', label:'Step 3 · The covariance', tex:'\\operatorname{COV}(W,Z)=E[WZ]-E[W]E[Z]=3-5\\times1=-2',
      note:'The definition of the covariance, with the numbers of Steps 1 and 2.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Variances and ρ', tex:'\\begin{aligned}\\operatorname{VAR}(Z)&=1+4=5,\\qquad\\operatorname{VAR}(W)=4(1)+4=8\\\\\\rho_{W,Z}&=\\frac{-2}{\\sqrt{5\\times8}}=-0.316\\end{aligned}',
        note:'Independent terms add their variances, each multiplied by the square of its coefficient.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$\\operatorname{COV}(W,Z)=-2$ and $\\rho_{W,Z}=-0.316$. Check: $|\\rho|\\le1$, as it must be.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Write $\\operatorname{COV}(W,Z)=E[WZ]=3$. The product of the means, $5$, must be taken away.'}]}
  ]}
]},

{ id:'m4-clt', module:'M4', nav:'Sums of random variables', title:'Sums of random variables',
  objective:'Derive the mean and variance of an average of independent variables and state the law of large numbers and the central limit theorem.',
  keywords:'sum of random variables average iid law of large numbers central limit theorem gaussian thermal noise variance sigma squared over n',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Probability review'},
  {t:'title', text:'Sums of Random Variables'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figClt,
      live:{controls:[{k:'n', label:'Number of terms $n$', min:1, max:10, step:1, v:4, show:v=>'$'+v+'$'}]},
      caption:'The density of the average of $n$ independent uniforms on $[0,1]$ (solid) and the Gaussian of the same mean and variance (dashed). Move $n$: the two merge.'}
  ], right:[
    {t:'eq', label:'Step 1 · Mean and variance of the average', tex:'\\begin{aligned}Y&=\\frac1n\\sum_{i=1}^nX_i,\\qquad E[Y]=\\frac1n\\sum_{i=1}^nm=m\\\\\\operatorname{VAR}(Y)&=\\frac{1}{n^2}\\sum_{i=1}^n\\sigma^2=\\frac{\\sigma^2}{n}\\end{aligned}',
      note:'The $X_i$ are independent, each with mean $m$ and variance $\\sigma^2$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Large numbers and the central limit theorem', tex:'\\begin{aligned}&\\lim_{n\\to\\infty}P\\bigl(|Y-m|>\\epsilon\\bigr)=0\\quad\\text{for every }\\epsilon>0\\\\&Y\\ \\approx\\ \\mathcal N\\Bigl(m,\\frac{\\sigma^2}{n}\\Bigr)\\quad\\text{for large } n\\end{aligned}',
        note:'The average settles on the mean and becomes Gaussian. Thermal noise, a sum of many electron currents, is Gaussian for this reason.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Twelve independent uniforms on $[0,1]$, each of variance $\\tfrac1{12}$.<div class="nsep"></div>What is the variance of their average?',
        ask:{key:'m4-clt', choices:['$\\tfrac1{12}$','$\\tfrac1{144}$','$1$'], answer:1,
          why:'$\\sigma^2/n=\\tfrac1{12}/12=\\tfrac1{144}$.'}}]}
  ]}
]},

REAL_PROB,

{ id:'m4-lab-prob', module:'M4', nav:'Laboratory {lab} · Sums of random variables', title:'Laboratory {lab} · Sums of random variables',
  objective:'Average n independent variables and compare the exact density and tail with the Gaussian of the same mean and variance.',
  keywords:'laboratory sum average random variables central limit theorem gaussian approximation tail probability q function uniform bernoulli exponential',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Probability review'},
  {t:'title', text:'Laboratory {lab} · Sums of random variables'},
  {t:'lede', text:'Pick a variable and the number of terms. Compare the exact density of the average and its tail with the Gaussian model.'},
  {t:'lab', id:'X'}
]},

{ id:'m4-code-prob', module:'M4', nav:'Code · probability review', title:'Probability in code',
  objective:'Simulate a binary channel, compute Gaussian probabilities by integration, and watch the variance of an average fall as 1/n.',
  keywords:'code matlab python program binary channel bayes simulation gaussian q function integration central limit variance average',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 4 · Probability in code'},
  {t:'title', text:'Probability in code'},
  {t:'raw', html:()=>CODEBANK.page('m4-code-prob')}
]},

/* ---------------------------------------------------------------- 4.2 ---- */
{ id:'m4-rp', module:'M4', nav:'Random processes', title:'Random processes',
  objective:'Define a random process as a collection of sample functions, and a sample at one time as a random variable.',
  keywords:'random process stochastic process sample function ensemble outcome random phase sinusoid sample at fixed time random variable',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Random processes'},
  {t:'title', text:'Random Processes'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figEnsemble,
      live:{controls:[{k:'t0', label:'Time $t_0$', min:0, max:2, step:0.05, v:0.6, show:v=>'$'+v.toFixed(2)+'$ s'}]},
      caption:'Four sample functions of $X(t)=\\cos(2\\pi t+\\Theta)$, one for each value of the phase $\\Theta$. The dots are four values of the one random variable $X(t_0)$.'}
  ], right:[
    {t:'eq', label:'Random process', tex:'X(t)=\\cos(2\\pi f_0t+\\Theta),\\qquad \\Theta\\ \\text{uniform on }[0,2\\pi)',
      note:'A <b>random process</b> gives a whole waveform to each outcome. That waveform is a <b>sample function</b>, and the collection of all of them is the ensemble.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'A sample is a random variable', tex:'X(t_0)=\\cos(2\\pi f_0t_0+\\Theta)',
        note:'Fix the time $t_0$. Each outcome gives one number, so $X(t_0)$ is a random variable with its own density.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'One sample function $x_1(t)$ is drawn and plotted.<div class="nsep"></div>What is $x_1(t)$?',
        ask:{key:'m4-rp', choices:['a random variable','an ordinary function of time','a density'], answer:1,
          why:'The outcome is fixed, so $x_1(t)$ is an ordinary waveform. The randomness is in which waveform appears.'}}]}
  ]}
]},

{ id:'m4-mean', module:'M4', nav:'Mean and autocorrelation', title:'Mean and autocorrelation',
  objective:'Define the mean and the autocorrelation function of a random process as ensemble averages.',
  keywords:'mean function ensemble average autocorrelation function correlation two times expectation random phase uniform zero mean half range',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Random processes'},
  {t:'title', text:'Mean and Autocorrelation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$\\Theta$ on $[0,2\\pi)$','$\\Theta$ on $[0,\\pi)$']}, svg:figEnsMean,
      caption:'Eight sample functions of $\\cos(2\\pi t+\\Theta)$ and their mean (violet). Step to a phase on $[0,\\pi)$: the mean now changes with $t$.'}
  ], right:[
    {t:'eq', label:'Mean', tex:'m_X(t)=E[X(t)]=\\int_{-\\infty}^{\\infty}x\\,f_{X(t)}(x)\\,dx',
      note:'The mean averages over the ensemble at one time $t$. It is a function of $t$, not one number.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Autocorrelation', tex:'R_X(t_1,t_2)=E[X(t_1)X(t_2)],\\qquad R_X(t,t)=E[X^2(t)]',
        note:'The <b>autocorrelation</b> measures how two samples of the process move together. At $t_1=t_2$ it is the mean square, the power at time $t$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$X(t)=\\cos(2\\pi t+\\Theta)$ with $\\Theta$ uniform on $[0,\\pi)$.<div class="nsep"></div>Is $m_X(t)$ the same at every $t$?',
        ask:{key:'m4-mean', choices:['yes, it is $0$','no, it changes with $t$'], answer:1,
          why:'$\\frac1\\pi\\int_0^\\pi\\cos(2\\pi t+\\theta)\\,d\\theta=-\\frac2\\pi\\sin 2\\pi t$, which depends on $t$.'}}]}
  ]}
]},

{ id:'m4-ex-phase', module:'M4', nav:'Worked example · a random-phase sinusoid (1/2)', title:'Worked example: a random-phase sinusoid (1/2)',
  objective:'Find the mean of a sinusoid with a uniform random phase.',
  keywords:'worked example random phase sinusoid mean uniform phase integral zero product to sum',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Random-Phase Sinusoid (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExPhase(0),
      caption:'Five sample functions of $X(t)=3\\cos(2\\pi 60t+\\Theta)$. At every time the values spread evenly about $0$, the mean (violet).'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$X(t)=3\\cos(2\\pi 60t+\\Theta)$ V, with $\\Theta$ uniform on $[0,2\\pi)$.<div class="nsep"></div>Find $m_X(t)$ and $R_X(t_1,t_2)$. What is $f_\\Theta(\\theta)$?',
      ask:{key:'m4-ex-phase', choices:['$\\frac{1}{2\\pi}$ on $[0,2\\pi)$','$1$ on $[0,2\\pi)$','$2\\pi$ on $[0,2\\pi)$'], answer:0,
        why:'A uniform density on an interval of length $2\\pi$ has height $1/(2\\pi)$, so its area is $1$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The mean', tex:'\\begin{aligned}m_X(t)&=\\int_0^{2\\pi}3\\cos(2\\pi 60t+\\theta)\\,\\frac{d\\theta}{2\\pi}\\\\&=\\frac{3}{2\\pi}\\Bigl[\\sin(2\\pi 60t+\\theta)\\Bigr]_0^{2\\pi}=0\\end{aligned}',
        note:'The expectation of a function of $\\Theta$ is its integral against $f_\\Theta$. The sine has period $2\\pi$, so the two ends cancel.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The product at two times', tex:'\\begin{aligned}X(t_1)X(t_2)&=9\\cos(\\alpha_1+\\Theta)\\cos(\\alpha_2+\\Theta)\\\\&=\\tfrac92\\cos(\\alpha_1-\\alpha_2)+\\tfrac92\\cos(\\alpha_1+\\alpha_2+2\\Theta)\\end{aligned}',
        note:'Write $\\alpha_i=2\\pi 60t_i$. The identity $\\cos a\\cos b=\\tfrac12[\\cos(a-b)+\\cos(a+b)]$ moves $\\Theta$ into one term.'}]}
  ]}
]},

{ id:'m4-ex-phase-b', module:'M4', nav:'Worked example · a random-phase sinusoid (2/2)', title:'Worked example: a random-phase sinusoid (2/2)',
  objective:'Find the autocorrelation and the mean square of a sinusoid with a uniform random phase.',
  keywords:'worked example random phase autocorrelation cosine time difference power mean square half range phase error',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Random-Phase Sinusoid (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExPhase(1),
      caption:'The autocorrelation $R_X(\\tau)=4.5\\cos(2\\pi 60\\tau)$. It depends only on $\\tau=t_1-t_2$ and peaks at $\\tau=0$ with the power $4.5$ V$^2$.'}
  ], right:[
    {t:'eq', label:'Step 3 · Take the expectation', tex:'\\begin{aligned}R_X(t_1,t_2)&=\\tfrac92\\cos(\\alpha_1-\\alpha_2)+\\tfrac92E[\\cos(\\beta+2\\Theta)]\\\\E[\\cos(\\beta+2\\Theta)]&=\\int_0^{2\\pi}\\cos(\\beta+2\\theta)\\,\\frac{d\\theta}{2\\pi}=\\frac{1}{4\\pi}\\bigl[\\sin(\\beta+2\\theta)\\bigr]_0^{2\\pi}=0\\\\R_X(t_1,t_2)&=4.5\\cos\\bigl(2\\pi 60(t_1-t_2)\\bigr)\\end{aligned}',
      note:'Here $\\beta=\\alpha_1+\\alpha_2$. The first term has no $\\Theta$ in it. The sine takes the same value at both limits.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$m_X(t)=0$ and $R_X(t_1,t_2)=4.5\\cos(2\\pi 60\\tau)$ V$^2$ with $\\tau=t_1-t_2$.<div class="nsep"></div>Check: $R_X(t,t)=4.5$ V$^2$ is the power $A^2/2=9/2$ of a sinusoid of amplitude $3$ V.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Do not assume the mean is $0$ for any random phase. With $\\Theta$ uniform on $[0,\\pi)$, $m_X(t)=-\\tfrac{6}{\\pi}\\sin(2\\pi 60t)$.'}]}
  ]}
]},

{ id:'m4-ex-amp', module:'M4', nav:'Worked example · random amplitude and phase (1/2)', title:'Worked example: random amplitude and phase (1/2)',
  objective:'Find the mean of a sinusoid whose amplitude and phase are independent random variables.',
  keywords:'worked example random amplitude random phase independent mean expectation product factor',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: Random Amplitude and Phase (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExAmp(0),
      caption:'Five sample functions of $X(t)=A\\cos(2\\pi 50t+\\Theta)$. Each has its own height $A$ between $0$ and $2$ and its own phase.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$X(t)=A\\cos(2\\pi 50t+\\Theta)$. $A$ is uniform on $[0,2]$, $\\Theta$ is uniform on $[0,2\\pi)$, and they are independent.<div class="nsep"></div>Find $m_X(t)$, $R_X(t_1,t_2)$ and $E[X^2(t)]$. What is $E[A]$?',
      ask:{key:'m4-ex-amp', choices:['$1$','$\\tfrac43$','$2$'], answer:0,
        why:'The mean of a uniform variable is the midpoint of its interval, $(0+2)/2=1$.'}},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Method', html:'<ol class="steps"><li>Independence splits each expectation into an $A$ part and a $\\Theta$ part.</li><li>The $\\Theta$ part is the random-phase result.</li><li>The $A$ part is a moment of $A$.</li></ol>'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 1 · The mean', tex:'\\begin{aligned}m_X(t)&=E[A]\\,E[\\cos(2\\pi 50t+\\Theta)]\\\\&=1\\cdot0=0\\end{aligned}',
        note:'The expectation of a product of independent variables is the product of their expectations.'}]}
  ]}
]},

{ id:'m4-ex-amp-b', module:'M4', nav:'Worked example · random amplitude and phase (2/2)', title:'Worked example: random amplitude and phase (2/2)',
  objective:'Find the autocorrelation of a sinusoid with a random amplitude and phase, through the second moment of the amplitude.',
  keywords:'worked example random amplitude second moment autocorrelation power mean square e a squared',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: Random Amplitude and Phase (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExAmp(1),
      caption:'$R_X(\\tau)=\\tfrac23\\cos(100\\pi\\tau)$ (violet). The dashed red curve uses $(E[A])^2=1$ in place of $E[A^2]$ and is too small.'}
  ], right:[
    {t:'eq', label:'Step 2 · Split the expectation', tex:'\\begin{aligned}R_X(t_1,t_2)&=E[A^2]\\,E[\\cos(\\alpha_1+\\Theta)\\cos(\\alpha_2+\\Theta)]\\\\&=E[A^2]\\cdot\\tfrac12\\cos\\bigl(100\\pi(t_1-t_2)\\bigr)\\end{aligned}',
      note:'The phase factor is the random-phase result with amplitude $1$: half the cosine of the difference.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 3 · The second moment of A', tex:'E[A^2]=\\int_0^2a^2\\cdot\\tfrac12\\,da=\\Bigl[\\frac{a^3}{6}\\Bigr]_0^2=\\frac43',
        note:'$A$ has density $\\tfrac12$ on $[0,2]$. So $R_X(\\tau)=\\tfrac23\\cos(100\\pi\\tau)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$m_X(t)=0$, $R_X(\\tau)=\\tfrac23\\cos(100\\pi\\tau)$ and $E[X^2(t)]=R_X(0)=\\tfrac23$.<div class="nsep"></div>Check: $E[A^2]=\\operatorname{VAR}(A)+(E[A])^2=\\tfrac{4}{12}+1=\\tfrac43$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Use $E[A^2]=\\tfrac43$, not $(E[A])^2=1$. The wrong value gives the power $\\tfrac12$ in place of $\\tfrac23$.'}]}
  ]}
]},

REAL_RP,

{ id:'m4-lab-rp', module:'M4', nav:'Laboratory {lab} · Ensemble averages', title:'Laboratory {lab} · Ensemble averages',
  objective:'Estimate the mean and the autocorrelation of a random process from a finite ensemble and compare them with the exact functions.',
  keywords:'laboratory ensemble average sample functions estimate mean autocorrelation random phase random amplitude half range cyclostationary',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Random processes'},
  {t:'title', text:'Laboratory {lab} · Ensemble averages'},
  {t:'lede', text:'Pick a process and the size of the ensemble. Average across the sample functions at one time and compare with the exact mean and autocorrelation.'},
  {t:'lab', id:'Y'}
]},

{ id:'m4-code-rp', module:'M4', nav:'Code · random processes', title:'Random processes in code',
  objective:'Estimate the mean and the autocorrelation of a random process by averaging over many sample functions.',
  keywords:'code matlab python program ensemble average random phase mean autocorrelation random amplitude simulation',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 4 · Random processes in code'},
  {t:'title', text:'Random processes in code'},
  {t:'raw', html:()=>CODEBANK.page('m4-code-rp')}
]},

/* ---------------------------------------------------------------- 4.3 ---- */
{ id:'m4-wss', module:'M4', nav:'Stationary processes', title:'Stationary processes',
  objective:'Define strict-sense and wide-sense stationarity, and test a process for wide-sense stationarity.',
  keywords:'stationary process strict sense wide sense stationary wss mean constant autocorrelation depends only on time difference tau shift',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Stationary processes'},
  {t:'title', text:'Stationary Processes'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['random phase','random amplitude']}, svg:figWss,
      caption:'$R_X(t_1,t_1-\\tau)$ at $t_1=0$ and at $t_1=0.3$ s. With a random phase the two agree. Step to $A\\cos 2\\pi t$: they differ.'},
    {t:'legend', items:[['mid','$t_1=0$'],['mid','$t_1=0.3$ s',true]], at:'tr'}
  ], right:[
    {t:'eq', label:'Strict-sense stationary', tex:'f_{X(t_1+\\Delta),\\dots,X(t_n+\\Delta)}=f_{X(t_1),\\dots,X(t_n)}\\quad\\text{for all }n,\\ \\Delta',
      note:'A shift of the time origin changes no joint density. This is hard to check, so a weaker test is used.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Wide-sense stationary', tex:'m_X(t)=m_X,\\qquad R_X(t_1,t_2)=R_X(\\tau),\\ \\ \\tau=t_1-t_2',
        note:'A <b>WSS</b> process has a constant mean and an autocorrelation that depends only on the time difference $\\tau$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$X(t)=\\cos(2\\pi t+\\Theta)$ with $\\Theta$ uniform on $[0,\\pi)$. Its mean is $-\\tfrac2\\pi\\sin 2\\pi t$.<div class="nsep"></div>Is $X(t)$ WSS?',
        ask:{key:'m4-wss', choices:['yes','no'], answer:1,
          why:'The mean changes with $t$, so the first condition fails.'}}]}
  ]}
]},

{ id:'m4-acf-props', module:'M4', nav:'Properties of the autocorrelation', title:'Properties of the autocorrelation',
  objective:'Prove that the autocorrelation of a WSS process is even, peaks at zero, and gives the power at zero.',
  keywords:'autocorrelation properties even symmetric maximum at zero power mean square wss proof',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Stationary processes'},
  {t:'title', text:'Properties of the Autocorrelation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figAcfProps,
      caption:'$R_X(\\tau)=4e^{-2|\\tau|}$. It is even in $\\tau$, largest at $\\tau=0$, and $R_X(0)=4$ is the power.'}
  ], right:[
    {t:'eq', label:'Even in $\\tau$', tex:'\\begin{aligned}R_X(-\\tau)&=E[X(t-\\tau)X(t)]\\\\&=E[X(s)X(s+\\tau)]=R_X(\\tau)\\end{aligned}',
      note:'Put $s=t-\\tau$. For a WSS process only the difference of the two times counts.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Largest at zero', tex:'\\begin{aligned}0&\\le E\\bigl[(X(t)\\pm X(t+\\tau))^2\\bigr]\\\\&=E[X^2(t)]\\pm2E[X(t)X(t+\\tau)]+E[X^2(t+\\tau)]\\\\&=2R_X(0)\\pm2R_X(\\tau)\\ \\Rightarrow\\ |R_X(\\tau)|\\le R_X(0)\\end{aligned}',
        note:'The mean square of any variable is non-negative. Expand the square and take each sign in turn.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Three candidate functions of $\\tau$.<div class="nsep"></div>Which can be the autocorrelation of a WSS process?',
        ask:{key:'m4-acf-props', choices:['$e^{-|\\tau|}$','$\\tau e^{-|\\tau|}$','$1+\\sin\\tau$'], answer:0,
          why:'$\\tau e^{-|\\tau|}$ is odd and $1+\\sin\\tau$ is not even. Only $e^{-|\\tau|}$ is even with its peak at $0$.'}}]}
  ]}
]},

{ id:'m4-cyclo', module:'M4', nav:'Cyclostationary processes', title:'Cyclostationary processes',
  objective:'Define a cyclostationary process and its average autocorrelation over one period.',
  keywords:'cyclostationary periodic mean autocorrelation period average autocorrelation random amplitude carrier',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Stationary processes'},
  {t:'title', text:'Cyclostationary Processes'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figCyclo,
      live:{controls:[{k:'tau', label:'Lag $\\tau$', min:0, max:0.5, step:0.05, v:0.1, show:v=>'$'+v.toFixed(2)+'$ s'}]},
      caption:'$R_X(t+\\tau,t)$ for $X(t)=A\\cos 2\\pi t$, $A$ uniform on $[0,2]$. It repeats every period. The dashed line is its average over one period.'}
  ], right:[
    {t:'eq', label:'Cyclostationary', tex:'m_X(t+T_0)=m_X(t),\\qquad R_X(t+\\tau+T_0,t+T_0)=R_X(t+\\tau,t)',
      note:'A <b>cyclostationary</b> process has a mean and an autocorrelation that repeat in $t$ with period $T_0$. A modulated carrier is one.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Average autocorrelation', tex:'\\begin{aligned}\\bar R_X(\\tau)&=\\frac1{T_0}\\int_0^{T_0}E[A^2]\\cos(2\\pi f_0(t+\\tau))\\cos(2\\pi f_0t)\\,dt\\\\&=\\frac{E[A^2]}{2}\\cos(2\\pi f_0\\tau)\\end{aligned}',
        note:'Product to sum gives $\\tfrac12[\\cos(2\\pi f_0\\tau)+\\cos(2\\pi f_0(2t+\\tau))]$. The second term averages to $0$ over a period.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$X(t)=A\\cos 2\\pi t$ with $A$ uniform on $[0,2]$, so $E[A^2]=\\tfrac43$.<div class="nsep"></div>What is $\\bar R_X(0)$?',
        ask:{key:'m4-cyclo', choices:['$\\tfrac23$','$\\tfrac43$','$1$'], answer:0,
          why:'$\\bar R_X(0)=E[A^2]/2=\\tfrac43\\cdot\\tfrac12=\\tfrac23$.'}}]}
  ]}
]},

{ id:'m4-ergodic', module:'M4', nav:'Time averages and ergodicity', title:'Time averages and ergodicity',
  objective:'Compare the time average of one sample function with the ensemble mean, and define ergodicity in the mean.',
  keywords:'time average ensemble average ergodic ergodicity in the mean one sample function random level dc not ergodic',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Stationary processes'},
  {t:'title', text:'Time Averages and Ergodicity'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['random phase','random level']}, svg:figErgodic,
      caption:'One sample function of $\\cos(2\\pi t+\\Theta)$ and its running time average, which tends to $0$. Step to random levels: each time average is its own level.'}
  ], right:[
    {t:'eq', label:'Time average', tex:'\\langle x(t)\\rangle=\\lim_{T\\to\\infty}\\frac1T\\int_{-T/2}^{T/2}x(t)\\,dt',
      note:'A time average uses one sample function over all time. An ensemble average uses all sample functions at one time.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Ergodic in the mean', tex:'\\langle x(t)\\rangle=m_X\\quad\\text{for every sample function}',
        note:'An <b>ergodic</b> process lets one long record stand for the ensemble. A random-phase sinusoid is ergodic in the mean.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$X(t)=A$ for all $t$, with $A$ uniform on $[0,2]$. It is WSS with $m_X=1$.<div class="nsep"></div>Is it ergodic in the mean?',
        ask:{key:'m4-ergodic', choices:['yes','no'], answer:1,
          why:'A sample function with $A=a$ has time average $a$, which is not $m_X=1$ in general.'}}]}
  ]}
]},

{ id:'m4-ex-disc', module:'M4', nav:'Worked example · a discrete random phase (1/2)', title:'Worked example: a discrete random phase (1/2)',
  objective:'Find the mean and autocorrelation of a sinusoid whose phase takes four equally likely values.',
  keywords:'worked example discrete phase four values equally likely mean autocorrelation sum over outcomes',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Discrete Random Phase (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExDisc(0),
      caption:'The four sample functions of $X(t)=2\\cos(20\\pi t+\\Theta)$. At every time they sum to $0$, so the mean (violet) is $0$.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$X(t)=2\\cos(20\\pi t+\\Theta)$, with $\\Theta$ one of $0,\\tfrac\\pi2,\\pi,\\tfrac{3\\pi}2$, each with probability $\\tfrac14$.<div class="nsep"></div>Find $m_X(t)$ and $R_X(t_1,t_2)$. Is $X(t)$ WSS, and ergodic in the mean? How many sample functions are there?',
      ask:{key:'m4-ex-disc', choices:['$2$','$4$','infinitely many'], answer:1,
        why:'Each of the four phases gives one waveform.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The mean', tex:'\\begin{aligned}m_X(t)&=\\tfrac14\\sum_{k=0}^{3}2\\cos\\bigl(\\alpha+\\tfrac{k\\pi}{2}\\bigr)\\\\&=\\tfrac12(\\cos\\alpha-\\sin\\alpha-\\cos\\alpha+\\sin\\alpha)=0\\end{aligned}',
        note:'A discrete phase turns the expectation into a sum of four terms, each weighted $\\tfrac14$. Here $\\alpha=20\\pi t$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The product at two times', tex:'X(t_1)X(t_2)=2\\cos(\\alpha_1-\\alpha_2)+2\\cos(\\alpha_1+\\alpha_2+2\\Theta)',
        note:'Product to sum, with $\\alpha_i=20\\pi t_i$, moves $\\Theta$ into the second term only.'}]}
  ]}
]},

{ id:'m4-ex-disc-b', module:'M4', nav:'Worked example · a discrete random phase (2/2)', title:'Worked example: a discrete random phase (2/2)',
  objective:'Average the double-angle term over four phases, and decide stationarity and ergodicity in the mean.',
  keywords:'worked example discrete phase autocorrelation double angle sum wss ergodic two phases not stationary',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Discrete Random Phase (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExDisc(1),
      caption:'$R_X(\\tau)=2\\cos(20\\pi\\tau)$. It depends only on $\\tau$, and $R_X(0)=2$ is the power of a sinusoid of amplitude $2$.'}
  ], right:[
    {t:'eq', label:'Step 3 · Average the double angle', tex:'\\begin{aligned}E[\\cos(\\beta+2\\Theta)]&=\\tfrac14\\bigl[\\cos\\beta+\\cos(\\beta+\\pi)+\\cos(\\beta+2\\pi)+\\cos(\\beta+3\\pi)\\bigr]\\\\&=\\tfrac14(\\cos\\beta-\\cos\\beta+\\cos\\beta-\\cos\\beta)=0\\\\R_X(t_1,t_2)&=2\\cos(\\alpha_1-\\alpha_2)+2\\cdot0=2\\cos(20\\pi\\tau)\\end{aligned}',
      note:'Here $\\beta=\\alpha_1+\\alpha_2$. The angle $2\\Theta$ steps by $\\pi$, so the terms cancel in pairs.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Time average of one sample function', tex:'\\langle 2\\cos(20\\pi t+\\theta_k)\\rangle=0=m_X',
        note:'A sinusoid averages to $0$ over its period of $0.1$ s, whatever its phase.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$m_X=0$ and $R_X(\\tau)=2\\cos(20\\pi\\tau)$, so $X(t)$ is WSS. Every time average is $0=m_X$, so it is ergodic in the mean.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'err', head:'Common error', html:'Two phases $\\{0,\\pi\\}$ are not enough. Then $E[\\cos(\\beta+2\\Theta)]=\\cos\\beta$ and $R_X$ depends on $t_1+t_2$, so the process is not WSS.'}]}
  ]}
]},

{ id:'m4-cross', module:'M4', nav:'Two random processes', title:'Two random processes',
  objective:'Define the cross-correlation of two processes, joint wide-sense stationarity, and uncorrelated and independent processes.',
  keywords:'cross correlation two processes jointly wide sense stationary uncorrelated orthogonal independent symmetry r xy r yx',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Two random processes'},
  {t:'title', text:'Two Random Processes'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figCross,
      caption:'$X(t)=\\cos(2\\pi t+\\Theta)$ and $Y(t)=\\sin(2\\pi t+\\Theta)$. $R_{XY}(\\tau)=-\\tfrac12\\sin 2\\pi\\tau$ (solid) is the mirror image of $R_{YX}(\\tau)$ (dashed).'},
    {t:'legend', items:[['mid','$R_{XY}(\\tau)$'],['mid','$R_{YX}(\\tau)$',true]], at:'tr'}
  ], right:[
    {t:'eq', label:'Cross-correlation', tex:'R_{XY}(t_1,t_2)=E[X(t_1)Y(t_2)]',
      note:'Two processes are <b>jointly WSS</b> when each is WSS and $R_{XY}$ depends only on $\\tau=t_1-t_2$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Swap the order', tex:'\\begin{aligned}R_{XY}(-\\tau)&=E[X(t-\\tau)Y(t)]\\\\&=E[Y(s+\\tau)X(s)]=R_{YX}(\\tau)\\end{aligned}',
        note:'Put $s=t-\\tau$. The cross-correlation is not even. It mirrors into the other order.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Uncorrelated means $R_{XY}(\\tau)=m_Xm_Y$. Orthogonal means $R_{XY}(\\tau)=0$.<div class="nsep"></div>Are $X(t)$ and $Y(t)$ at the same time orthogonal?',
        ask:{key:'m4-cross', choices:['yes, $R_{XY}(0)=0$','no'], answer:0,
          why:'$R_{XY}(0)=-\\tfrac12\\sin 0=0$. A cosine and a sine of the same phase are orthogonal at one time.'}}]}
  ]}
]},

{ id:'m4-sum-acf', module:'M4', nav:'The sum of two processes', title:'The sum of two processes',
  objective:'Derive the autocorrelation of the sum of two processes, with its cross terms.',
  keywords:'sum of two processes autocorrelation cross terms uncorrelated zero mean power adds delayed copy',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Two random processes'},
  {t:'title', text:'The Sum of Two Processes'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figSumAcf,
      caption:'$Z(t)=X(t)+X(t-0.1)$ with $X(t)=\\cos(2\\pi t+\\Theta)$. The full $R_Z(\\tau)$ (violet) has the peak $1.81$. Without the cross terms (red) it is only $1$.'},
    {t:'legend', items:[['mid','$R_Z(\\tau)$'],['err','$R_X+R_Y$',true]], at:'tr'}
  ], right:[
    {t:'eq', label:'Expand the product', tex:'\\begin{aligned}R_Z(t_1,t_2)&=E[(X_1+Y_1)(X_2+Y_2)]\\\\&=R_X+R_{XY}+R_{YX}+R_Y\\end{aligned}',
      note:'Write $X_i=X(t_i)$ and $Y_i=Y(t_i)$. Expectation is linear, so each of the four products averages on its own.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Uncorrelated, zero mean', tex:'R_{XY}=R_{YX}=0\\ \\Rightarrow\\ R_Z(\\tau)=R_X(\\tau)+R_Y(\\tau)',
        note:'These conditions are enough for the powers to add. For $Y(t)=X(t-0.1)$ the cross terms are $R_X(\\tau\\pm0.1)$, which are not zero.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$X(t)$ and $Y(t)$ are uncorrelated with zero mean. Their powers are $3$ W and $2$ W.<div class="nsep"></div>What is the power of $Z=X+Y$?',
        ask:{key:'m4-sum-acf', choices:['$5$ W','$6$ W','between $1$ and $5$ W'], answer:0,
          why:'$R_Z(0)=R_X(0)+R_Y(0)=3+2=5$ W, because the cross terms vanish.'}}]}
  ]}
]},

{ id:'m4-ex-quad', module:'M4', nav:'Worked example · a quadrature sum (1/2)', title:'Worked example: a quadrature sum (1/2)',
  objective:'Find the mean and autocorrelation of a cosine and a sine with random uncorrelated weights.',
  keywords:'worked example quadrature sum random weights cosine sine uncorrelated equal variance mean autocorrelation',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Quadrature Sum (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExQuad(0),
      caption:'Five sample functions of $Z(t)=X\\cos(50\\pi t)+Y\\sin(50\\pi t)$ with Gaussian weights of variance $4$. Each is a sinusoid of random height and phase.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$Z(t)=X\\cos(50\\pi t)+Y\\sin(50\\pi t)$. $X$ and $Y$ have zero mean, variance $4$, and are uncorrelated.<div class="nsep"></div>Find $m_Z(t)$ and $R_Z(t_1,t_2)$. Is $Z(t)$ WSS? What is $E[XY]$?',
      ask:{key:'m4-ex-quad', choices:['$0$','$4$','$16$'], answer:0,
        why:'Uncorrelated with zero means gives $E[XY]=E[X]E[Y]=0$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The mean', tex:'m_Z(t)=E[X]\\cos(50\\pi t)+E[Y]\\sin(50\\pi t)=0',
        note:'The cosine and sine are fixed functions of time. Only $X$ and $Y$ are averaged.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Expand the product', tex:'\\begin{aligned}R_Z(t_1,t_2)&=E[X^2]c_1c_2+E[XY](c_1s_2+s_1c_2)+E[Y^2]s_1s_2\\\\&=4(c_1c_2+s_1s_2)\\end{aligned}',
        note:'Write $c_i=\\cos(50\\pi t_i)$ and $s_i=\\sin(50\\pi t_i)$. The middle term has $E[XY]=0$.'}]}
  ]}
]},

{ id:'m4-ex-quad-b', module:'M4', nav:'Worked example · a quadrature sum (2/2)', title:'Worked example: a quadrature sum (2/2)',
  objective:'Reduce the autocorrelation of the quadrature sum to a function of tau, and see why unequal variances break stationarity.',
  keywords:'worked example quadrature sum autocorrelation cosine difference wss unequal variances not stationary',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Quadrature Sum (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExQuad(1),
      caption:'With unequal variances $4$ and $1$, $R_Z(t_1,t_1-\\tau)$ at $t_1=0$ (solid) and at $t_1=10$ ms (dashed) differ. Equal variances make them agree.'},
    {t:'legend', items:[['err','$t_1=0$'],['err','$t_1=10$ ms',true]], at:'tr'}
  ], right:[
    {t:'eq', label:'Step 3 · The cosine of a difference', tex:'\\begin{aligned}R_Z(t_1,t_2)&=4\\cos\\bigl(50\\pi(t_1-t_2)\\bigr)\\\\&=4\\cos(50\\pi\\tau)\\end{aligned}',
      note:'$\\cos a\\cos b+\\sin a\\sin b=\\cos(a-b)$. The absolute time drops out.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$m_Z=0$ and $R_Z(\\tau)=4\\cos(50\\pi\\tau)$, so $Z(t)$ is WSS with power $R_Z(0)=4$.<div class="nsep"></div>Check: $E[Z^2(t)]=4\\cos^2+4\\sin^2=4$ at every $t$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Equal variances are needed. With $4$ and $1$, $R_Z=2.5\\cos(50\\pi\\tau)+1.5\\cos(50\\pi(t_1+t_2))$, which is not WSS.'}]}
  ]}
]},

REAL_WSS,

{ id:'m4-lab-wss', module:'M4', nav:'Laboratory {lab} · Time and ensemble averages', title:'Laboratory {lab} · Time and ensemble averages',
  objective:'Compare the time averages of one sample function with the ensemble mean and autocorrelation, and decide whether a process is ergodic.',
  keywords:'laboratory time average ensemble average ergodic random phase random level discrete phase two phases autocorrelation wss',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Stationary processes'},
  {t:'title', text:'Laboratory {lab} · Time and ensemble averages'},
  {t:'lede', text:'Pick a process and one of its sample functions. Average it over time and compare with the ensemble mean and autocorrelation.'},
  {t:'lab', id:'Z'}
]},

{ id:'m4-code-wss', module:'M4', nav:'Code · stationary processes', title:'Stationary processes in code',
  objective:'Test a process for wide-sense stationarity by enumeration, compare a time average with an ensemble mean, and add two processes.',
  keywords:'code matlab python program wss test discrete phase enumeration time average ergodic sum of processes cross terms',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 4 · Stationary processes in code'},
  {t:'title', text:'Stationary processes in code'},
  {t:'raw', html:()=>CODEBANK.page('m4-code-wss')}
]},

/* ---------------------------------------------------------------- 4.4 ---- */
{ id:'m4-lti-mean', module:'M4', nav:'A process through an LTI system', title:'A process through an LTI system',
  objective:'Pass a random process through an LTI system and find the mean of the output.',
  keywords:'lti system linear time invariant filter random process input output convolution mean dc gain h of zero',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · LTI systems'},
  {t:'title', text:'A Process Through an LTI System'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figLtiMean,
      caption:'A sample function of $X(t)$ with mean $2$ (cyan) and the filter output (green). The filter has $H(0)=1.5$, so the output settles about $3$.'}
  ], right:[
    {t:'eq', label:'The output', tex:'Y(t)=\\int_{-\\infty}^{\\infty}X(s)\\,h(t-s)\\,ds',
      note:'Each sample function goes through the filter by convolution. The output is a new random process.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Mean of the output', tex:'\\begin{aligned}m_Y(t)&=\\int_{-\\infty}^{\\infty}E[X(s)]\\,h(t-s)\\,ds=m_X\\int_{-\\infty}^{\\infty}h(u)\\,du\\\\&=m_X\\,H(0)\\end{aligned}',
        note:'Move the expectation inside the integral. A WSS input has a constant mean, and the area of $h$ is $H(0)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A WSS input with $m_X=2$ V enters a filter with $H(0)=1.5$.<div class="nsep"></div>What is $m_Y$?',
        ask:{key:'m4-lti-mean', choices:['$2$ V','$3$ V','$1.5$ V'], answer:1,
          why:'$m_Y=m_XH(0)=2\\times1.5=3$ V.'}}]}
  ]}
]},

{ id:'m4-lti-xcorr', module:'M4', nav:'Input-output cross-correlation', title:'Input-output cross-correlation',
  objective:'Derive the cross-correlation between the input and the output of an LTI system driven by a WSS process.',
  keywords:'cross correlation input output lti system wss convolution time reversed impulse response jointly stationary',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · LTI systems'},
  {t:'title', text:'Input-Output Cross-Correlation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figLtiAcf,
      caption:'$R_X(\\tau)=4(1-|\\tau|/T)$ (dashed) and, after a moving average over $T$, the wider and lower $R_Y(\\tau)$ (green). The filter makes nearby samples move together.'},
    {t:'legend', items:[['mid','$R_X(\\tau)$',true],['out','$R_Y(\\tau)$']], at:'tr'}
  ], right:[
    {t:'eq', label:'Step 1 · Correlate input and output', tex:'\\begin{aligned}R_{XY}(t_1,t_2)&=E\\Bigl[X(t_1)\\int X(s)h(t_2-s)\\,ds\\Bigr]\\\\&=\\int R_X(t_1-s)\\,h(t_2-s)\\,ds\\end{aligned}',
      note:'The expectation passes inside the integral. The input is WSS, so $E[X(t_1)X(s)]=R_X(t_1-s)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Substitute $u=t_2-s$', tex:'\\begin{aligned}R_{XY}(t_1,t_2)&=\\int R_X(\\tau+u)\\,h(u)\\,du=\\int R_X(\\tau-v)\\,h(-v)\\,dv\\\\&=R_X(\\tau)\\star h(-\\tau)\\end{aligned}',
        note:'Here $\\tau=t_1-t_2$. Put $v=-u$ to see a convolution with the reversed response $h(-\\tau)$. $X$ and $Y$ are jointly WSS.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A white input with $R_X(\\tau)=\\delta(\\tau)$ enters a filter $h(t)$.<div class="nsep"></div>What is $R_{XY}(\\tau)$?',
        ask:{key:'m4-lti-xcorr', choices:['$h(\\tau)$','$h(-\\tau)$','$\\delta(\\tau)$'], answer:1,
          why:'$\\delta(\\tau)\\star h(-\\tau)=h(-\\tau)$. Correlating with a white input reads out the impulse response, reversed.'}}]}
  ]}
]},

{ id:'m4-lti-acf', module:'M4', nav:'Autocorrelation of the output', title:'Autocorrelation of the output',
  objective:'Derive the autocorrelation of the output of an LTI system driven by a WSS process.',
  keywords:'output autocorrelation lti system wss double convolution impulse response time reversed',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · LTI systems'},
  {t:'title', text:'Autocorrelation of the Output'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figLtiAcf,
      caption:'The same pair. $R_Y(\\tau)$ is $R_X(\\tau)$ convolved with $h(\\tau)$ and with $h(-\\tau)$. For $h=\\tfrac1T$ on $[0,T]$ that smooths the triangle twice.'},
    {t:'legend', items:[['mid','$R_X(\\tau)$',true],['out','$R_Y(\\tau)$']], at:'tr'}
  ], right:[
    {t:'eq', label:'Step 1 · Write the output at $t_1$', tex:'\\begin{aligned}R_Y(t_1,t_2)&=E\\Bigl[\\int X(s)h(t_1-s)\\,ds\\;Y(t_2)\\Bigr]\\\\&=\\int R_{XY}(s-t_2)\\,h(t_1-s)\\,ds\\end{aligned}',
      note:'Expand $Y(t_1)$ only, and use the cross-correlation of the previous slide.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Recognise two convolutions', tex:'\\begin{aligned}R_Y(\\tau)&=\\int R_{XY}(v)\\,h(\\tau-v)\\,dv=R_{XY}(\\tau)\\star h(\\tau)\\\\&=R_X(\\tau)\\star h(\\tau)\\star h(-\\tau)\\end{aligned}',
        note:'Put $v=s-t_2$, so $t_1-s=\\tau-v$. The integral is a convolution in $\\tau=t_1-t_2$. A WSS input gives a WSS output.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$R_X(\\tau)=\\delta(\\tau)$ and $h(t)=1$ on $[0,1]$, zero elsewhere.<div class="nsep"></div>What is $R_Y(0)$?',
        ask:{key:'m4-lti-acf', choices:['$1$','$\\tfrac12$','$2$'], answer:0,
          why:'$R_Y(0)=\\int h(u)h(u)\\,du=\\int_0^1 1\\,du=1$.'}}]}
  ]}
]},

{ id:'m4-psd', module:'M4', nav:'Power spectral density', title:'Power spectral density',
  objective:'Define the power spectral density of a WSS process as the Fourier transform of its autocorrelation, and read the power from it.',
  keywords:'power spectral density psd wiener khinchin fourier transform autocorrelation power area impulses random phase sinusoid',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Power spectral density'},
  {t:'title', text:'Power Spectral Density'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['sinusoid','$4e^{-2|\\tau|}$']}, svg:figPsd,
      caption:'The power spectrum of $3\\cos(2\\pi 60t+\\Theta)$: two impulses of weight $\\tfrac94$. Step to $R_X=4e^{-2|\\tau|}$: a spread spectrum of area $4$.'}
  ], right:[
    {t:'eq', label:'Wiener–Khinchin', tex:'S_X(f)=\\mathcal F[R_X(\\tau)]=\\int_{-\\infty}^{\\infty}R_X(\\tau)e^{-j2\\pi f\\tau}\\,d\\tau',
      note:'The <b>power spectral density</b> of a WSS process is the Fourier transform of its autocorrelation. It is real, even and never negative.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Power', tex:'P_X=R_X(0)=\\int_{-\\infty}^{\\infty}S_X(f)\\,df',
        note:'Set $\\tau=0$ in the inverse transform. The area under $S_X(f)$ is the power.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$R_X(\\tau)=4.5\\cos(2\\pi 60\\tau)$, the random-phase sinusoid of amplitude $3$.<div class="nsep"></div>What is the weight of the impulse at $f=60$ Hz?',
        ask:{key:'m4-psd', choices:['$2.25$','$4.5$','$9$'], answer:0,
          why:'$\\mathcal F[\\cos 2\\pi f_0\\tau]=\\tfrac12[\\delta(f-f_0)+\\delta(f+f_0)]$, so each weight is $4.5/2=2.25$.'}}]}
  ]}
]},

{ id:'m4-psd-lti', module:'M4', nav:'Power spectra through an LTI system', title:'Power spectra through an LTI system',
  objective:'Show that a filter multiplies the power spectrum by the squared magnitude of its frequency response, and find the cross-spectrum.',
  keywords:'output power spectral density squared magnitude frequency response cross spectral density conjugate filter rc lowpass differentiator',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Power spectral density'},
  {t:'title', text:'Power Spectra Through an LTI System'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$S_X$','$|H|^2$','$S_Y$']}, svg:figPsdLti,
      caption:'A flat input spectrum over $|f|<1$ kHz, an RC lowpass with a $300$ Hz corner, and their product $S_Y(f)$. Step through the three.'}
  ], right:[
    {t:'eq', label:'Transform the output autocorrelation', tex:'\\begin{aligned}S_Y(f)&=\\mathcal F[R_X\\star h\\star h(-\\tau)]=S_X(f)H(f)H^*(f)\\\\&=S_X(f)\\,|H(f)|^2\\end{aligned}',
      note:'A convolution becomes a product. For a real $h$, put $u=-\\tau$: $\\mathcal F[h(-\\tau)]=\\int h(u)e^{j2\\pi fu}du=H^*(f)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Cross-spectrum', tex:'S_{XY}(f)=\\mathcal F[R_X(\\tau)\\star h(-\\tau)]=S_X(f)\\,H^*(f)',
        note:'The cross-spectrum keeps the phase of the filter. The output spectrum $S_Y$ loses it.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A differentiator has $H(f)=j2\\pi f$.<div class="nsep"></div>What is $S_Y(f)$ for an input spectrum $S_X(f)$?',
        ask:{key:'m4-psd-lti', choices:['$4\\pi^2f^2S_X(f)$','$j2\\pi fS_X(f)$','$2\\pi fS_X(f)$'], answer:0,
          why:'$|j2\\pi f|^2=4\\pi^2f^2$. The output spectrum is real and never negative.'}}]}
  ]}
]},

{ id:'m4-psd-sum', module:'M4', nav:'Power spectrum of a sum', title:'Power spectrum of a sum',
  objective:'Find the power spectrum of the sum of two jointly WSS processes, with its cross-spectral terms.',
  keywords:'power spectral density of a sum cross spectral density real part delay and add comb uncorrelated processes',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Power spectral density'},
  {t:'title', text:'Power Spectrum of a Sum'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figPsdSum,
      caption:'$S_X(f)$ flat over $|f|<1$ kHz (dashed) and $S_Z(f)=2S_X(f)(1+\\cos 2\\pi fT)$ for $Z(t)=X(t)+X(t-T)$, $T=1$ ms. The copies cancel at $f=\\pm0.5$ kHz.'},
    {t:'legend', items:[['in','$S_X(f)$',true],['out','$S_Z(f)$']], at:'tr'}
  ], right:[
    {t:'eq', label:'Transform the four terms', tex:'\\begin{aligned}S_Z(f)&=S_X(f)+S_Y(f)+S_{XY}(f)+S_{YX}(f)\\\\&=S_X(f)+S_Y(f)+2\\operatorname{Re}[S_{XY}(f)]\\end{aligned}',
      note:'Transform $R_Z=R_X+R_Y+R_{XY}+R_{YX}$. Since $R_{YX}(\\tau)=R_{XY}(-\\tau)$, $S_{YX}=S_{XY}^*$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Example · a delayed copy', tex:'\\begin{aligned}S_Z(f)&=S_X(f)\\,\\bigl|1+e^{-j2\\pi fT}\\bigr|^2=S_X(f)\\bigl(1+e^{-j2\\pi fT}\\bigr)\\bigl(1+e^{j2\\pi fT}\\bigr)\\\\&=2S_X(f)(1+\\cos 2\\pi fT)\\end{aligned}',
        note:'$Z$ is $X$ through $H(f)=1+e^{-j2\\pi fT}$. The cross terms make the ripple. Without them $S_Z$ would be $2S_X$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$Z(t)=X(t)+X(t-T)$ with $T=1$ ms.<div class="nsep"></div>What is $S_Z(f)$ at $f=500$ Hz?',
        ask:{key:'m4-psd-sum', choices:['$0$','$2S_X(f)$','$4S_X(f)$'], answer:0,
          why:'$\\cos(2\\pi\\cdot500\\cdot0.001)=\\cos\\pi=-1$, so $1+\\cos 2\\pi fT=0$.'}}]}
  ]}
]},

{ id:'m4-ex-integ', module:'M4', nav:'Worked example · a moving average (1/3)', title:'Worked example: a moving average (1/3)',
  objective:'Set up a moving-average filter on a WSS process, and find the output mean and the frequency response.',
  keywords:'worked example moving average integrator rectangular impulse response sinc frequency response output mean',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Moving Average (1/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExInteg(0),
      caption:'The input autocorrelation $R_X(\\tau)=4(1-|\\tau|/T)$ for $|\\tau|<T$, and the impulse response $h(t)=\\tfrac1T$ on $[0,T]$ (amber). It is drawn as $T\\,h(t)=1$, since $h=1000\\ \\mathrm{s}^{-1}$ for $T=1$ ms.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$X(t)$ is WSS with zero mean and $R_X(\\tau)=4\\Lambda(\\tau/T)$ V$^2$, a triangle of height $4$ and half-width $T=1$ ms. $Y(t)=\\frac1T\\int_{t-T}^{t}X(s)\\,ds$.<div class="nsep"></div>Find $m_Y$, $H(f)$, $S_Y(f)$ and $E[Y^2]$. What is $h(t)$?',
      ask:{key:'m4-ex-integ', choices:['$\\tfrac1T$ on $[0,T]$','$1$ on $[0,T]$','$\\tfrac1T$ on $[-T,0]$'], answer:0,
        why:'Feed in $\\delta(t)$: the integral over $[t-T,t]$ catches it for $0\\le t\\le T$, scaled by $\\tfrac1T$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The output mean', tex:'m_Y=m_X\\,H(0)=0\\cdot1=0',
        note:'The area of $h$ is $H(0)=\\tfrac1T\\cdot T=1$, and the input mean is $0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The frequency response', tex:'\\begin{aligned}H(f)&=\\frac1T\\int_0^Te^{-j2\\pi ft}\\,dt=\\frac1T\\Bigl[\\frac{e^{-j2\\pi ft}}{-j2\\pi f}\\Bigr]_0^T=\\frac{1-e^{-j2\\pi fT}}{j2\\pi fT}\\\\&=\\frac{e^{-j\\pi fT}\\bigl(e^{j\\pi fT}-e^{-j\\pi fT}\\bigr)}{j2\\pi fT}=\\mathrm{sinc}(fT)\\,e^{-j\\pi fT}\\end{aligned}',
        note:'Factor out $e^{-j\\pi fT}$ and use $e^{jx}-e^{-jx}=2j\\sin x$. Here $\\mathrm{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'}]}
  ]}
]},

{ id:'m4-ex-integ-b', module:'M4', nav:'Worked example · a moving average (2/3)', title:'Worked example: a moving average (2/3)',
  objective:'Find the input and output power spectra of the moving-average example.',
  keywords:'worked example moving average triangle transform sinc squared output spectrum sinc fourth power',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Moving Average (2/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExInteg(1),
      caption:'$S_X(f)=4T\\,\\mathrm{sinc}^2(fT)$ (dashed) and $S_Y(f)=4T\\,\\mathrm{sinc}^4(fT)$ (green), with $\\mathrm{sinc}(x)=\\sin(\\pi x)/(\\pi x)$ and $T=1$ ms. The filter removes the side lobes.'},
    {t:'legend', items:[['mid','$S_X(f)$',true],['out','$S_Y(f)$']], at:'tr'}
  ], right:[
    {t:'eq', label:'Step 3 · The input spectrum', tex:'\\begin{aligned}\\Lambda(t)\\leftrightarrow\\mathrm{sinc}^2(f)\\ &\\Longrightarrow\\ \\Lambda(\\tau/T)\\leftrightarrow T\\,\\mathrm{sinc}^2(fT)\\\\S_X(f)&=\\mathcal F\\bigl[4\\Lambda(\\tau/T)\\bigr]=4T\\,\\mathrm{sinc}^2(fT)\\end{aligned}',
      note:'Stretching time by $T$ squeezes frequency by $T$ and multiplies the transform by $T$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The output spectrum', tex:'\\begin{aligned}S_Y(f)&=S_X(f)\\,|H(f)|^2=4T\\,\\mathrm{sinc}^2(fT)\\cdot\\mathrm{sinc}^2(fT)\\\\&=4T\\,\\mathrm{sinc}^4(fT)\\end{aligned}',
        note:'The phase factor $e^{-j\\pi fT}$ has magnitude $1$, so it drops out of $|H(f)|^2$.'}]}
  ]}
]},

{ id:'m4-ex-integ-c', module:'M4', nav:'Worked example · a moving average (3/3)', title:'Worked example: a moving average (3/3)',
  objective:'Find the output power of the moving-average example from the spectrum and check it in the time domain.',
  keywords:'worked example moving average output power area parseval sinc fourth time domain check triangle squared',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Moving Average (3/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExInteg(2),
      caption:'The green area under $S_Y(f)$ is the output power, $\\tfrac83$ V$^2$. Almost all of it lies inside $|f|<1$ kHz.'}
  ], right:[
    {t:'eq', label:'Step 5 · The area by Parseval', tex:'\\begin{aligned}E[Y^2]&=\\int_{-\\infty}^{\\infty}4T\\,\\mathrm{sinc}^4(fT)\\,df=4\\int_{-\\infty}^{\\infty}\\mathrm{sinc}^4(u)\\,du=4\\int_{-\\infty}^{\\infty}\\Lambda^2(t)\\,dt\\\\&=4\\cdot2\\int_0^1(1-t)^2dt=8\\Bigl[-\\frac{(1-t)^3}{3}\\Bigr]_0^1=\\frac83\\end{aligned}',
      note:'Put $u=fT$, $df=du/T$. Parseval turns $\\int\\mathrm{sinc}^4$ into $\\int\\Lambda^2$, since $\\mathrm{sinc}^2\\leftrightarrow\\Lambda$, with $\\mathrm{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$m_Y=0$, $H(f)=\\mathrm{sinc}(fT)e^{-j\\pi fT}$, $S_Y(f)=4T\\,\\mathrm{sinc}^4(fT)$ and $E[Y^2]=\\tfrac83=2.67$ V$^2$.<div class="nsep"></div>Check: $\\frac1T\\int_{-T}^{T}(1-\\tfrac{|\\tau|}{T})R_X(\\tau)\\,d\\tau=\\frac4T\\cdot\\frac{2T}{3}=\\frac83$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Keep the $\\tfrac1T$ in $h(t)$. Without it the answer is $\\tfrac83T^2$, which has the wrong units.'}]}
  ]}
]},

REAL_PSD,

{ id:'m4-lab-psd', module:'M4', nav:'Laboratory {lab} · A process through a filter', title:'Laboratory {lab} · A process through a filter',
  objective:'Filter a WSS process and watch the power spectrum, the output autocorrelation and the output power change.',
  keywords:'laboratory filter power spectral density output autocorrelation output power rc lowpass ideal lowpass delay and add comb flat lorentzian sinc squared',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Power spectral density'},
  {t:'title', text:'Laboratory {lab} · A process through a filter'},
  {t:'lede', text:'Pick an input spectrum and a filter. The output spectrum is the product with $|H(f)|^2$, and its area is the output power.'},
  {t:'lab', id:'U'}
]},

{ id:'m4-code-psd', module:'M4', nav:'Code · power spectral density', title:'Power spectra in code',
  objective:'Transform an autocorrelation into a power spectrum, find the output power of a moving average, and add a delayed copy.',
  keywords:'code matlab python program power spectral density fourier transform autocorrelation moving average sinc output power delay and add',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 4 · Power spectra in code'},
  {t:'title', text:'Power spectra in code'},
  {t:'raw', html:()=>CODEBANK.page('m4-code-psd')}
]},

/* ---------------------------------------------------------------- 4.5 ---- */
{ id:'m4-gproc', module:'M4', nav:'Gaussian processes', title:'Gaussian processes',
  objective:'Define a Gaussian process and state the properties that make it the model for noise.',
  keywords:'gaussian process jointly gaussian samples mean autocorrelation determine strict sense stationary lti output gaussian uncorrelated independent',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Gaussian and white processes'},
  {t:'title', text:'Gaussian Processes'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['one sample function','values at $t_0$']}, svg:figGproc,
      caption:'One sample function of a Gaussian process. Step to the values of $400$ sample functions at one time: they follow the Gaussian density.'}
  ], right:[
    {t:'eq', label:'Gaussian process', tex:'\\bigl(X(t_1),\\dots,X(t_n)\\bigr)\\ \\text{jointly Gaussian for every }n\\text{ and }t_1,\\dots,t_n',
      note:'A <b>Gaussian process</b> has jointly Gaussian samples. Its mean $m_X(t)$ and autocorrelation $R_X(t_1,t_2)$ fix every joint density.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Three properties', html:'<ol class="steps"><li>A WSS Gaussian process is strict-sense stationary.</li><li>An LTI filter turns a Gaussian process into a Gaussian process.</li><li>Uncorrelated jointly Gaussian samples are independent.</li></ol>'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$X(t)$ is Gaussian with zero mean and $R_X(0)=4$.<div class="nsep"></div>What is $P(X(t)>4)$?',
        ask:{key:'m4-gproc', choices:['$Q(1)$','$Q(2)$','$Q(4)$'], answer:1,
          why:'The variance is $R_X(0)-m_X^2=4$, so $\\sigma=2$ and $P(X>4)=Q(4/2)$.'}}]}
  ]}
]},

{ id:'m4-ex-gproc', module:'M4', nav:'Worked example · two samples of a Gaussian process (1/2)', title:'Worked example: two samples of a Gaussian process (1/2)',
  objective:'Find a tail probability of one sample and the distribution of the sum of two samples of a Gaussian process.',
  keywords:'worked example gaussian process samples covariance mean variance sum of two samples linear combination tail q',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: Two Samples of a Gaussian Process (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExGproc(0),
      caption:'The density of $Y=X(0)+X(0.5)$: Gaussian with mean $2$ and variance $10.94$.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$X(t)$ is a WSS Gaussian process with $m_X=1$ and $R_X(\\tau)=1+4e^{-2|\\tau|}$.<div class="nsep"></div>Find $P(X(0)>5)$, the density of $Y=X(0)+X(0.5)$, and $P(Y>8)$. What is the variance of $X(0)$?',
      ask:{key:'m4-ex-gproc', choices:['$4$','$5$','$1$'], answer:0,
        why:'$\\sigma^2=R_X(0)-m_X^2=5-1=4$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · One sample', tex:'\\begin{aligned}C_X(\\tau)&=R_X(\\tau)-m_X^2=4e^{-2|\\tau|}\\\\P(X(0)>5)&=Q\\Bigl(\\frac{5-1}{2}\\Bigr)=Q(2)=0.0228\\end{aligned}',
        note:'The covariance $C_X$ removes the mean. Its value at $0$ is the variance $4$, so $\\sigma=2$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The sum of two samples', tex:'\\begin{aligned}E[Y]&=1+1=2\\\\\\operatorname{VAR}(Y)&=\\operatorname{VAR}(X_1)+\\operatorname{VAR}(X_2)+2\\operatorname{COV}(X_1,X_2)\\\\&=C_X(0)+C_X(0)+2C_X(0.5)\\\\&=4+4+8e^{-1}=10.94\\end{aligned}',
        note:'Here $X_1=X(0)$ and $X_2=X(0.5)$, jointly Gaussian, so their sum is Gaussian. The covariance is $C_X(0.5)=4e^{-1}=1.47$.'}]}
  ]}
]},

{ id:'m4-ex-gproc-b', module:'M4', nav:'Worked example · two samples of a Gaussian process (2/2)', title:'Worked example: two samples of a Gaussian process (2/2)',
  objective:'Find the tail probability of the sum of two correlated Gaussian samples.',
  keywords:'worked example gaussian sum tail probability q covariance term common error independent',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: Two Samples of a Gaussian Process (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExGproc(1),
      caption:'The tail of $Y$ above $8$ (red area). The dashed curve leaves out the covariance term and gives a tail half as large.'}
  ], right:[
    {t:'eq', label:'Step 3 · The tail of the sum', tex:'\\begin{aligned}P(Y>8)&=Q\\Bigl(\\frac{8-2}{\\sqrt{10.94}}\\Bigr)=Q(1.814)\\\\&=0.0349\\end{aligned}',
      note:'Standardise with the mean $2$ and the standard deviation $\\sqrt{10.94}=3.31$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$P(X(0)>5)=Q(2)=0.0228$. $Y\\sim\\mathcal N(2,\\,10.94)$ and $P(Y>8)=Q(1.814)=0.0349$.<div class="nsep"></div>Check: a seeded simulation of the two correlated samples gives the same tail.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Keep $2C_X(0.5)$. Treating the samples as independent gives $\\operatorname{VAR}(Y)=8$ and $P(Y>8)=Q(2.12)=0.017$, half the true value.'}]}
  ]}
]},

{ id:'m4-thermal', module:'M4', nav:'Thermal noise', title:'Thermal noise',
  objective:'State the power spectrum of thermal noise and why it is modelled as white with density N0/2.',
  keywords:'thermal noise power spectrum planck boltzmann flat kt over two white n0 room temperature terahertz',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Gaussian and white processes'},
  {t:'title', text:'Thermal Noise'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figThermal,
      caption:'The thermal noise spectrum at $300$ K, divided by its flat value $kT/2$. It drops to $90\\,\\%$ only at $1.3\\times10^{12}$ Hz, far above any radio frequency.'}
  ], right:[
    {t:'eq', label:'Thermal noise spectrum', tex:'S_n(f)=\\frac{h|f|}{2\\bigl(e^{h|f|/kT}-1\\bigr)}\\ \\approx\\ \\frac{kT}{2}\\quad(h|f|\\ll kT)',
      note:'Here $h=6.6\\times10^{-34}$ J·s is Planck\'s constant, $k=1.38\\times10^{-23}$ J/K is Boltzmann\'s constant, and $T$ is in kelvin.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'The white model', tex:'S_n(f)=\\frac{N_0}{2},\\qquad N_0=kT',
        note:'Use $e^x-1\\approx x$ for small $x=h|f|/kT$. The density is even in $f$, and at $f=0$ it takes the limit value $kT/2$. The density is flat at $kT/2$, the <b>two-sided</b> value.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A receiver input is at $T=290$ K.<div class="nsep"></div>What is $N_0=kT$?',
        ask:{key:'m4-thermal', choices:['$4.0\\times10^{-21}$ W/Hz','$2.0\\times10^{-21}$ W/Hz','$4.0\\times10^{-23}$ W/Hz'], answer:0,
          why:'$1.38\\times10^{-23}\\times290=4.0\\times10^{-21}$ W/Hz. The two-sided density is half of that.'}}]}
  ]}
]},

{ id:'m4-white', module:'M4', nav:'White processes', title:'White processes',
  objective:'Define a white process, its autocorrelation, and the properties of thermal noise used in the rest of the course.',
  keywords:'white process flat power spectrum n0 over two delta autocorrelation infinite power uncorrelated samples white gaussian noise properties',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Gaussian and white processes'},
  {t:'title', text:'White Processes'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$S_n(f)$','$R_n(\\tau)$']}, svg:figWhite,
      caption:'A white process has a flat power spectrum. Step to its autocorrelation: an impulse at $\\tau=0$ of weight $N_0/2$.'}
  ], right:[
    {t:'eq', label:'White process', tex:'S_n(f)=\\frac{N_0}{2}\\ \\Longrightarrow\\ R_n(\\tau)=\\frac{N_0}{2}\\,\\delta(\\tau)',
      note:'A <b>white process</b> has a constant power spectrum. Its power $\\int S_n\\,df$ is infinite, so it is a model, not a signal.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Thermal noise', html:'<ol class="steps"><li>Stationary, with zero mean.</li><li>Gaussian.</li><li>White, with $S_n(f)=N_0/2$.</li></ol><div class="nsep"></div>This is white Gaussian noise, the noise model for Modules 5 onward.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$n(t)$ is white Gaussian noise. Take two times $t_1\\ne t_2$.<div class="nsep"></div>How are $n(t_1)$ and $n(t_2)$ related?',
        ask:{key:'m4-white', choices:['independent','equal','perfectly correlated'], answer:0,
          why:'$R_n(t_1-t_2)=0$ for $t_1\\ne t_2$, so they are uncorrelated. Being jointly Gaussian, they are independent.'}}]}
  ]}
]},

{ id:'m4-ex-white', module:'M4', nav:'Worked example · white noise through a lowpass filter (1/2)', title:'Worked example: white noise through a lowpass filter (1/2)',
  objective:'Find the power spectrum, the power and the autocorrelation of white noise after an ideal lowpass filter.',
  keywords:'worked example white noise ideal lowpass filter output spectrum power n0 w autocorrelation sinc',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: White Noise Through a Lowpass Filter (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExWhite(0),
      caption:'The white input density $N_0/2=10^{-8}$ W/Hz (dashed) and the output $S_Y(f)$, the same height cut to $|f|<5$ kHz. Its area is the output power.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'White Gaussian noise with $N_0/2=10^{-8}$ W/Hz enters an ideal lowpass filter with $|H(f)|=1$ for $|f|<W=5$ kHz.<div class="nsep"></div>Find $S_Y(f)$, $P_Y$, $R_Y(\\tau)$ and $P(Y(t)>0.02)$, with $Y$ in volts across $1\\;\\Omega$. What is the width of the passband?',
      ask:{key:'m4-ex-white', choices:['$5$ kHz','$10$ kHz'], answer:1,
        why:'The passband runs from $-5$ kHz to $+5$ kHz in the two-sided picture, $10$ kHz in all.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Spectrum and power', tex:'\\begin{aligned}S_Y(f)&=\\frac{N_0}{2}|H(f)|^2=10^{-8},\\ |f|<5\\text{ kHz}\\\\P_Y&=\\int_{-W}^{W}\\frac{N_0}{2}\\,df=\\frac{N_0}{2}\\cdot2W=10^{-8}\\times10^{4}=10^{-4}\\ \\text{W}\\end{aligned}',
        note:'Integrate over both sides, $-W<f<W$. The area of a rectangle of height $N_0/2$ and width $2W$ is $N_0W$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The autocorrelation', tex:'\\begin{aligned}R_Y(\\tau)&=\\int_{-W}^{W}\\frac{N_0}{2}e^{j2\\pi f\\tau}\\,df=\\frac{N_0}{2}\\cdot\\frac{\\sin(2\\pi W\\tau)}{\\pi\\tau}\\\\&=N_0W\\,\\mathrm{sinc}(2W\\tau)=10^{-4}\\,\\mathrm{sinc}(10^4\\tau)\\end{aligned}',
        note:'Integrate the exponential, then multiply and divide by $2W$. Here $\\mathrm{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'}]}
  ]}
]},

{ id:'m4-ex-white-b', module:'M4', nav:'Worked example · white noise through a lowpass filter (2/2)', title:'Worked example: white noise through a lowpass filter (2/2)',
  objective:'Use the Gaussian output of a filtered white noise to find a tail probability, and read the zeros of its autocorrelation.',
  keywords:'worked example filtered white noise gaussian output standard deviation tail q sinc zeros uncorrelated samples one sided error',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: White Noise Through a Lowpass Filter (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExWhite(1),
      caption:'$R_Y(\\tau)=10^{-4}\\,\\mathrm{sinc}(10^4\\tau)$ W. Its zeros sit at multiples of $0.1$ ms, with $\\mathrm{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. Samples that far apart are uncorrelated.'}
  ], right:[
    {t:'eq', label:'Step 3 · A Gaussian tail', tex:'\\begin{aligned}\\sigma&=\\sqrt{10^{-4}}=0.01\\ \\text{V}\\\\P(Y>0.02)&=Q\\Bigl(\\frac{0.02}{0.01}\\Bigr)=Q(2)=0.0228\\end{aligned}',
      note:'A filter keeps noise Gaussian. The output has zero mean and variance $P_Y$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$S_Y=10^{-8}$ W/Hz on $|f|<5$ kHz, $P_Y=10^{-4}$ W, $R_Y(\\tau)=10^{-4}\\mathrm{sinc}(10^4\\tau)$ and $P(Y>0.02)=Q(2)=0.0228$.<div class="nsep"></div>Check: $R_Y(0)=10^{-4}$ W $=P_Y$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Integrate over $-W<f<W$, not $0<f<W$. The one-sided area gives $P_Y=N_0W/2$, a $3$ dB error, and $P(Y>0.02)=Q(2.83)$.'}]}
  ]}
]},

REAL_WHITE,

{ id:'m4-lab-white', module:'M4', nav:'Laboratory {lab} · Filtered white noise', title:'Laboratory {lab} · Filtered white noise',
  objective:'Build band-limited white Gaussian noise, and compare its power, histogram and autocorrelation with N0 W and the sinc.',
  keywords:'laboratory white gaussian noise filtered bandwidth power n0 w histogram gaussian autocorrelation sinc samples uncorrelated',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Gaussian and white processes'},
  {t:'title', text:'Laboratory {lab} · Filtered white noise'},
  {t:'lede', text:'Set the noise density and the filter bandwidth. Measure the power and the autocorrelation of one long record, and compare with $N_0W$ and the sinc.'},
  {t:'lab', id:'O'}
]},

{ id:'m4-code-white', module:'M4', nav:'Code · Gaussian and white processes', title:'Gaussian and white noise in code',
  objective:'Simulate two correlated samples of a Gaussian process, filter white noise, and locate the frequency where thermal noise stops being flat.',
  keywords:'code matlab python program gaussian process correlated samples white noise filter power n0 w thermal noise spectrum planck',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 4 · Gaussian and white noise in code'},
  {t:'title', text:'Gaussian and white noise in code'},
  {t:'raw', html:()=>CODEBANK.page('m4-code-white')}
]},

/* ---------------------------------------------------------------- 4.6 ---- */
{ id:'m4-filtered', module:'M4', nav:'Filtered noise and noise bandwidth', title:'Filtered noise and noise bandwidth',
  objective:'Find the power of white noise after a filter, and define the equivalent noise bandwidth.',
  keywords:'filtered noise white noise through filter output power equivalent noise bandwidth b neq rc lowpass rectangle same area',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Filtered and bandpass noise'},
  {t:'title', text:'Filtered Noise and Noise Bandwidth'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figBneq,
      caption:'$|H(f)|^2$ of an RC lowpass and the rectangle of the same height and area (dashed). Its half-width is $B_{neq}=\\tfrac\\pi2f_{3\\text{dB}}$.'}
  ], right:[
    {t:'eq', label:'Output power', tex:'S_Y(f)=\\frac{N_0}{2}|H(f)|^2,\\qquad P_Y=\\frac{N_0}{2}\\int_{-\\infty}^{\\infty}|H(f)|^2\\,df',
      note:'White noise takes the shape of $|H(f)|^2$. Its power is the area of that shape times $N_0/2$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Equivalent noise bandwidth', tex:'B_{neq}=\\frac{\\int_{-\\infty}^{\\infty}|H(f)|^2df}{2H_{\\max}^2}\\ \\Longrightarrow\\ P_Y=N_0B_{neq}H_{\\max}^2',
        note:'$B_{neq}$ is the one-sided width of an ideal filter with the same peak gain that passes the same noise power.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'An ideal lowpass filter has $|H(f)|=1$ for $|f|<W$.<div class="nsep"></div>What is its $B_{neq}$?',
        ask:{key:'m4-filtered', choices:['$W$','$2W$','$W/2$'], answer:0,
          why:'$\\int|H|^2df=2W$ and $H_{\\max}=1$, so $B_{neq}=2W/2=W$.'}}]}
  ]}
]},

{ id:'m4-ex-rc', module:'M4', nav:'Worked example · noise through an RC filter (1/2)', title:'Worked example: noise through an RC filter (1/2)',
  objective:'Find the equivalent noise bandwidth of an RC lowpass filter by integration.',
  keywords:'worked example rc lowpass equivalent noise bandwidth arctan substitution integral 1 over 4rc',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: Noise Through an RC Filter (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExRc(0),
      caption:'$|H(f)|^2$ for $RC=0.1$ ms. It falls to half at $f_{3\\text{dB}}=1.59$ kHz (red dots), but the rectangle of equal area reaches $2.5$ kHz.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'White noise with $N_0/2=10^{-9}$ W/Hz enters an RC lowpass, $H(f)=\\frac{1}{1+j2\\pi fRC}$, with $R=1$ kΩ and $C=0.1\\;\\mu$F.<div class="nsep"></div>Find $B_{neq}$, $P_Y$ and $R_Y(\\tau)$. What is $RC$?',
      ask:{key:'m4-ex-rc', choices:['$0.1$ ms','$1$ ms','$10\\;\\mu$s'], answer:0,
        why:'$10^3\\times0.1\\times10^{-6}=10^{-4}$ s $=0.1$ ms.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · The area of |H|²', tex:'\\begin{aligned}\\int_{-\\infty}^{\\infty}\\frac{df}{1+(2\\pi fRC)^2}&=\\frac{1}{2\\pi RC}\\int_{-\\infty}^{\\infty}\\frac{du}{1+u^2}\\\\&=\\frac{1}{2\\pi RC}\\Bigl[\\arctan u\\Bigr]_{-\\infty}^{\\infty}=\\frac{1}{2RC}\\end{aligned}',
        note:'Put $u=2\\pi fRC$, so $df=du/(2\\pi RC)$ and the limits stay $\\pm\\infty$. The arctangent rises by $\\pi$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The noise bandwidth', tex:'B_{neq}=\\frac{1/(2RC)}{2\\cdot1}=\\frac{1}{4RC}=\\frac{1}{4\\times10^{-4}}=2500\\ \\text{Hz}',
        note:'The peak gain is $|H(0)|=1$.'}]}
  ]}
]},

{ id:'m4-ex-rc-b', module:'M4', nav:'Worked example · noise through an RC filter (2/2)', title:'Worked example: noise through an RC filter (2/2)',
  objective:'Find the output noise power and autocorrelation of the RC example, and compare the noise bandwidth with the 3 dB bandwidth.',
  keywords:'worked example rc filter output noise power autocorrelation exponential three db bandwidth common error',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: Noise Through an RC Filter (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExRc(1),
      caption:'$R_Y(\\tau)=5e^{-|\\tau|/RC}\\;\\mu$W with $RC=0.1$ ms. Its peak $R_Y(0)=5\\;\\mu$W is the output power.'}
  ], right:[
    {t:'eq', label:'Step 3 · The output power', tex:'P_Y=N_0B_{neq}H_{\\max}^2=2\\times10^{-9}\\times2500=5\\ \\mu\\text{W}',
      note:'Use the noise bandwidth of Step 2 and $H_{\\max}=1$.'},
    {t:'eq', label:'Step 4 · The autocorrelation', tex:'\\begin{aligned}e^{-|\\tau|/RC}&\\leftrightarrow\\frac{2RC}{1+(2\\pi fRC)^2}\\\\S_Y(f)=\\frac{N_0/2}{1+(2\\pi fRC)^2}&=\\frac{N_0}{4RC}\\cdot\\frac{2RC}{1+(2\\pi fRC)^2}\\\\R_Y(\\tau)&=\\frac{N_0}{4RC}e^{-|\\tau|/RC}=5\\times10^{-6}e^{-|\\tau|/RC}\\end{aligned}',
      note:'Write $S_Y$ as a constant times the known pair. The constant $\\tfrac{N_0}{4RC}$ carries over to $R_Y$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$B_{neq}=2.5$ kHz, $P_Y=5\\;\\mu$W and $R_Y(\\tau)=5e^{-|\\tau|/0.1\\,\\text{ms}}\\;\\mu$W.<div class="nsep"></div>Check: $R_Y(0)=\\frac{2\\times10^{-9}}{4\\times10^{-4}}=5\\;\\mu$W.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Use $B_{neq}$, not $f_{3\\text{dB}}=1.59$ kHz. The $3$ dB width gives $P_Y=3.2\\;\\mu$W, $36\\,\\%$ too low.'}]}
  ]}
]},

{ id:'m4-bpnoise', module:'M4', nav:'Bandpass noise', title:'Bandpass noise',
  objective:'Write bandpass noise through its in-phase and quadrature parts and state their properties.',
  keywords:'bandpass noise in phase quadrature components n i n q lowpass mixer properties gaussian equal power jointly stationary',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Filtered and bandpass noise'},
  {t:'title', text:'Bandpass Noise'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$n(t)$','$n_I(t)$','$n_Q(t)$']}, svg:figBpNoise,
      caption:'Bandpass noise $n(t)$ looks like a carrier at $f_c$ with a slowly wandering envelope (violet). Step to its lowpass parts $n_I(t)$ and $n_Q(t)$.'}
  ], right:[
    {t:'eq', label:'In-phase and quadrature parts', tex:'n(t)=n_I(t)\\cos(2\\pi f_ct)-n_Q(t)\\sin(2\\pi f_ct)',
      note:'Mix $n(t)$ with $2\\cos 2\\pi f_ct$ and with $-2\\sin 2\\pi f_ct$, then lowpass filter. The two outputs are $n_I(t)$ and $n_Q(t)$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Properties', html:'<ol class="steps"><li>$n_I$ and $n_Q$ have zero mean, are jointly WSS and jointly Gaussian.</li><li>$P_{n_I}=P_{n_Q}=P_n$.</li><li>$S_{n_I}=S_{n_Q}=S_n(f-f_c)+S_n(f+f_c)$ for $|f|<W$.</li><li>If $S_n$ is symmetric about $f_c$, $n_I$ and $n_Q$ are independent.</li></ol>'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Bandpass noise has power $P_n=2$ mW.<div class="nsep"></div>What is the power of $n_I(t)$?',
        ask:{key:'m4-bpnoise', choices:['$2$ mW','$1$ mW','$4$ mW'], answer:0,
          why:'Each part carries the full power. The $\\cos^2$ and $\\sin^2$ factors halve each, and the halves add back to $P_n$.'}}]}
  ]}
]},

{ id:'m4-iq-psd', module:'M4', nav:'Spectra of the in-phase and quadrature parts', title:'Spectra of the in-phase and quadrature parts',
  objective:'Find the power spectrum of the in-phase and quadrature parts by shifting the bandpass spectrum and adding.',
  keywords:'in phase quadrature power spectral density shift and add bandpass filter symmetric one sided n0 2n0w n0w',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Filtered and bandpass noise'},
  {t:'title', text:'Spectra of the In-Phase and Quadrature Parts'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$S_n$','shift','add','one-sided band']}, svg:figIqPsd,
      caption:'Shift $S_n$ by $\\pm f_c$ and keep $|f|<W$. A band of width $2W$ about $f_c$ adds to $N_0$. The last frame, a band from $f_c$ to $f_c+W$, gives $N_0/2$.'}
  ], right:[
    {t:'eq', label:'Shift and add', tex:'S_{n_I}(f)=S_{n_Q}(f)=\\begin{cases}S_n(f-f_c)+S_n(f+f_c),&|f|<W\\\\0,&\\text{otherwise}\\end{cases}',
      note:'Each copy brings one of the two bands of $S_n$ down to zero frequency.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Two filters', tex:'\\begin{aligned}H_1:\\ |f\\mp f_c|<W&\\ \\Rightarrow\\ S_{n_I}=N_0,\\ \\ P=2N_0W\\\\H_2:\\ f_c<|f|<f_c+W&\\ \\Rightarrow\\ S_{n_I}=\\tfrac{N_0}{2},\\ \\ P=N_0W\\end{aligned}',
        note:'For $H_2$ the copy $S_n(f+f_c)$ covers $0<f<W$ and $S_n(f-f_c)$ covers $-W<f<0$. They do not overlap, so the height stays $N_0/2$. In both cases $P_{n_I}=P_n$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'White noise of density $N_0/2$ passes $H_1$, a band of width $2W$ about $f_c$.<div class="nsep"></div>What is $P_n$?',
        ask:{key:'m4-iq-psd', choices:['$2N_0W$','$N_0W$','$4N_0W$'], answer:0,
          why:'Two bands, each of width $2W$ and height $N_0/2$: $2\\cdot2W\\cdot N_0/2=2N_0W$.'}}]}
  ]}
]},

{ id:'m4-iq-psd-b', module:'M4', nav:'Shift and add (derivation)', title:'Shift and add (derivation)',
  objective:'Derive the spectrum of the in-phase part from the mixer output, and show that the in-phase part carries the full power of the bandpass noise.',
  keywords:'shift and add derivation mixer lowpass in phase part time average cyclostationary autocorrelation spectrum power p n i equals p n',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Filtered and bandpass noise'},
  {t:'title', text:'Shift and Add (derivation)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$S_n$','shift','add','one-sided band']}, svg:figIqPsd,
      caption:'Shift $S_n$ by $\\pm f_c$ and keep $|f|<W$. A band of width $2W$ about $f_c$ adds to $N_0$. The last frame, a band from $f_c$ to $f_c+W$, gives $N_0/2$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Mix down', tex:'2n(t)\\cos(2\\pi f_ct)=n_I(t)+n_I(t)\\cos(4\\pi f_ct)-n_Q(t)\\sin(4\\pi f_ct)',
      note:'Put $n=n_I\\cos(2\\pi f_ct)-n_Q\\sin(2\\pi f_ct)$ and use the double-angle forms. A lowpass filter keeps $n_I$ alone.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Average over one period', tex:'\\begin{aligned}\\bar R_Z(\\tau)&=\\frac1{T_c}\\int_0^{T_c}4R_n(\\tau)\\cos\\bigl(2\\pi f_c(t+\\tau)\\bigr)\\cos(2\\pi f_ct)\\,dt\\\\&=2R_n(\\tau)\\cos(2\\pi f_c\\tau)\\\\\\bar S_Z(f)&=\\mathcal F\\bigl[2R_n(\\tau)\\cos(2\\pi f_c\\tau)\\bigr]=S_n(f-f_c)+S_n(f+f_c)\\end{aligned}',
        note:'$Z=2n\\cos$ is cyclostationary, so take its time average as on the cyclostationary slide. A cosine shifts the spectrum by $\\pm f_c$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Filter and integrate', tex:'\\begin{aligned}S_{n_I}(f)&=S_n(f-f_c)+S_n(f+f_c),\\qquad |f|<W\\\\P_{n_I}&=\\int_{-W}^{W}\\bigl[S_n(f-f_c)+S_n(f+f_c)\\bigr]df=\\int_{-\\infty}^{\\infty}S_n(f)\\,df=P_n\\end{aligned}',
        note:'The lowpass filter removes the copies at $\\pm2f_c$. The two shifted bands are the two bands of $S_n$, so $P_{n_I}=P_n$.'}]}
  ]}
]},

{ id:'m4-ex-bpf', module:'M4', nav:'Worked example · a sloped bandpass spectrum (1/3)', title:'Worked example: a sloped bandpass spectrum (1/3)',
  objective:'Find the power of bandpass noise whose density rises across the band.',
  keywords:'worked example bandpass noise sloped density ramp power area triangle',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Sloped Bandpass Spectrum (1/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExBpf(0),
      caption:'$S_n(f)$ rises from $0$ at $|f|=f_c-W$ to $N_0/2$ at $|f|=f_c+W$, drawn with $f_c=4W$ so both bands show.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'Bandpass noise has $S_n(f)=\\frac{N_0}{2}\\cdot\\frac{|f|-f_c+W}{2W}$ for $f_c-W\\le|f|\\le f_c+W$, and $0$ elsewhere. $N_0/2=10^{-8}$ W/Hz, $f_c=1$ MHz, $W=10$ kHz.<div class="nsep"></div>Find $P_n$, $S_{n_I}(f)$ and $P_{n_I}$. What shape is each band?',
      ask:{key:'m4-ex-bpf', choices:['a triangle','a rectangle','a sinc'], answer:0,
        why:'The density rises in a straight line from $0$ to $N_0/2$ across the band.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Power of the bandpass noise', tex:'\\begin{aligned}P_n&=2\\cdot\\tfrac12\\cdot2W\\cdot\\frac{N_0}{2}=N_0W\\\\&=2\\times10^{-8}\\times10^{4}=2\\times10^{-4}\\ \\text{W}\\end{aligned}',
        note:'Each band is a triangle of base $2W$ and height $N_0/2$. There are two bands, at $\\pm f_c$.'}]}
  ]}
]},

{ id:'m4-ex-bpf-b', module:'M4', nav:'Worked example · a sloped bandpass spectrum (2/3)', title:'Worked example: a sloped bandpass spectrum (2/3)',
  objective:'Shift the two bands of a sloped bandpass spectrum to zero frequency and add them.',
  keywords:'worked example shift and add ramp up ramp down flat sum in phase spectrum',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Sloped Bandpass Spectrum (2/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExBpf(1),
      caption:'The upper band moved down by $f_c$ rises across $|f|<W$. The lower band moved up falls. Their two ramps (violet, dashed) mirror each other.'}
  ], right:[
    {t:'eq', label:'Step 2 · The upper band moved down', tex:'S_n(f+f_c)=\\frac{N_0}{2}\\cdot\\frac{f+W}{2W},\\qquad|f|<W',
      note:'Put $|f+f_c|=f+f_c$ in the ramp. It rises from $0$ at $f=-W$ to $N_0/2$ at $f=W$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 3 · The lower band moved up', tex:'S_n(f-f_c)=\\frac{N_0}{2}\\cdot\\frac{W-f}{2W},\\qquad|f|<W',
        note:'For $f-f_c<0$, $|f-f_c|=f_c-f$, so the ramp falls across the same interval.'}]}
  ]}
]},

{ id:'m4-ex-bpf-c', module:'M4', nav:'Worked example · a sloped bandpass spectrum (3/3)', title:'Worked example: a sloped bandpass spectrum (3/3)',
  objective:'Add the two shifted ramps, find the in-phase power, and check it against the bandpass power.',
  keywords:'worked example in phase spectrum flat sum power equals bandpass power common error half',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Worked example'},
  {t:'title', text:'Worked Example: A Sloped Bandpass Spectrum (3/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExBpf(2),
      caption:'The two ramps add to a flat $S_{n_I}(f)=N_0/2=10^{-8}$ W/Hz on $|f|<W$ (violet area).'}
  ], right:[
    {t:'eq', label:'Step 4 · Add and integrate', tex:'\\begin{aligned}S_{n_I}(f)&=\\frac{N_0}{2}\\cdot\\frac{(f+W)+(W-f)}{2W}=\\frac{N_0}{2},\\ \\ |f|<W\\\\P_{n_I}&=\\frac{N_0}{2}\\cdot2W=N_0W=2\\times10^{-4}\\ \\text{W}\\end{aligned}',
      note:'The $f$ terms cancel. $n_Q(t)$ has the same spectrum and power.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Solution', html:'$P_n=2\\times10^{-4}$ W. $S_{n_I}=S_{n_Q}=10^{-8}$ W/Hz on $|f|<10$ kHz, so $P_{n_I}=P_{n_Q}=2\\times10^{-4}$ W.<div class="nsep"></div>Check: $P_{n_I}=P_n$, as property 2 requires. $S_n$ is not symmetric about $f_c$, so the property that makes $n_I$ and $n_Q$ uncorrelated does not apply here.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Do not halve the power for each part. $P_{n_I}=P_n$, not $P_n/2=10^{-4}$ W.'}]}
  ]}
]},

REAL_BP,

{ id:'m4-lab-bp', module:'M4', nav:'Laboratory {lab} · Bandpass noise', title:'Laboratory {lab} · Bandpass noise',
  objective:'Shape bandpass noise with a filter, and compare the spectra and powers of the noise and of its in-phase and quadrature parts.',
  keywords:'laboratory bandpass noise in phase quadrature spectrum shift and add power symmetric one sided sloped envelope',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Filtered and bandpass noise'},
  {t:'title', text:'Laboratory {lab} · Bandpass noise'},
  {t:'lede', text:'Pick a bandpass shape. The noise, its envelope and its in-phase part are drawn from one record, and the spectra show the shift and add.'},
  {t:'lab', id:'I'}
]},

{ id:'m4-code-bp', module:'M4', nav:'Code · filtered and bandpass noise', title:'Bandpass noise in code',
  objective:'Compute an equivalent noise bandwidth, split simulated bandpass noise into its in-phase and quadrature parts, and shift a sloped spectrum.',
  keywords:'code matlab python program equivalent noise bandwidth rc bandpass noise in phase quadrature mixer lowpass power shift and add',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 4 · Bandpass noise in code'},
  {t:'title', text:'Bandpass noise in code'},
  {t:'raw', html:()=>CODEBANK.page('m4-code-bp')}
]},

/* ---------------------------------------------------------------- 4.7 ---- */
{ id:'m4-chain', module:'M4', nav:'The noise chain', title:'The noise chain',
  objective:'Follow white Gaussian noise through a receiver filter and a mixer to its in-phase and quadrature parts.',
  keywords:'summary noise chain white gaussian noise receiver filter bandpass noise mixer in phase quadrature module 5',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 4 · Summary'},
  {t:'title', text:'The Noise Chain'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figChain,
      caption:'White Gaussian noise passes the receiver filter and becomes bandpass noise $n(t)$. Two mixers and lowpass filters split it into $n_I(t)$ and $n_Q(t)$.'}
  ], right:[
    {t:'note', kind:'def', head:'Four steps', html:'<ol class="steps"><li>Thermal noise is white and Gaussian: $S_{n_w}(f)=N_0/2$.</li><li>A filter shapes it: $S_n(f)=\\tfrac{N_0}{2}|H(f)|^2$, still Gaussian.</li><li>Its power is $N_0B_{neq}H_{\\max}^2$.</li><li>Shift and add gives $S_{n_I}=S_{n_Q}$, each with power $P_n$.</li></ol>'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Next module', html:'Module 5 adds this noise to an AM or FM signal at the receiver input. The signal-to-noise ratio at the output then follows from $P_n$ and the demodulator.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The receiver filter passes $2W$ about $f_c$ with gain $1$.<div class="nsep"></div>What is the power of $n_I(t)$?',
        ask:{key:'m4-chain', choices:['$2N_0W$','$N_0W$','$N_0W/2$'], answer:0,
          why:'$P_{n_I}=P_n=2\\cdot2W\\cdot N_0/2=2N_0W$.'}}]}
  ]}
]},

{ id:'m4-quick', module:'M4', nav:'Quick check', title:'Quick check',
  objective:'Check the module ideas with six short predictions.',
  keywords:'quick check predict gaussian tail q random phase power autocorrelation lti mean white noise lowpass power bandpass quadrature power',
  budget:'a set of six prediction cards. The questions carry no figure',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Quick check'},
  {t:'title', text:'Quick check'},
  {t:'grid', cols:3, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'Gaussian tail', html:'$X\\sim\\mathcal N(3,4)$. The probability $P(X>7)$ is',
      ask:{key:'m4-qc0', choices:['$Q(1)$','$Q(2)$','$Q(4)$'], answer:1,
        why:'$\\sigma=2$, so $P(X>7)=Q((7-3)/2)=Q(2)$.'}}],
    [{t:'note', kind:'def', head:'Random phase', html:'$X(t)=5\\cos(2\\pi f_0t+\\Theta)$ with $\\Theta$ uniform on $[0,2\\pi)$. Its power $R_X(0)$ is',
      ask:{key:'m4-qc1', choices:['$5$','$12.5$','$25$'], answer:1,
        why:'$R_X(\\tau)=\\tfrac{25}{2}\\cos(2\\pi f_0\\tau)$, so $R_X(0)=12.5$.'}}],
    [{t:'note', kind:'def', head:'Autocorrelation', html:'A WSS process has $R_X(\\tau)=9e^{-|\\tau|}$. The largest value of $|R_X(\\tau)|$ is',
      ask:{key:'m4-qc2', choices:['$9$, at $\\tau=0$','$9e^{-1}$','unbounded'], answer:0,
        why:'$|R_X(\\tau)|\\le R_X(0)=9$ for every WSS process.'}}],
    [{t:'note', kind:'def', head:'Mean through a filter', html:'A WSS input with $m_X=4$ passes a filter with $H(0)=0.5$. The output mean is',
      ask:{key:'m4-qc3', choices:['$2$','$4$','$8$'], answer:0,
        why:'$m_Y=m_XH(0)=4\\times0.5=2$.'}}],
    [{t:'note', kind:'def', head:'Filtered white noise', html:'White noise with $N_0/2=10^{-6}$ W/Hz passes an ideal lowpass filter of $W=1$ kHz. The output power is',
      ask:{key:'m4-qc4', choices:['$1$ mW','$2$ mW','$4$ mW'], answer:1,
        why:'$P=N_0W=2\\times10^{-6}\\times10^3=2\\times10^{-3}$ W.'}}],
    [{t:'note', kind:'def', head:'Quadrature part', html:'Bandpass noise has $P_n=8$ mW. The power of $n_Q(t)$ is',
      ask:{key:'m4-qc5', choices:['$4$ mW','$8$ mW','$16$ mW'], answer:1,
        why:'$P_{n_Q}=P_{n_I}=P_n=8$ mW.'}}]
  ]}
]},

{ id:'m4-synth', module:'M4', nav:'Summary', title:'Module 4 summary',
  objective:'Collect the results this module contributes to the rest of the course.',
  keywords:'summary bayes gaussian q random process mean autocorrelation wss cyclostationary lti psd wiener khinchin white noise thermal noise bandwidth bandpass in phase quadrature recall',
  dark:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 4 · Summary'},
  {t:'title', text:'Module 4 summary'},
  {t:'raw', html:()=>RECALL.deck('m4', [
    {q:'What are total probability and Bayes\' rule?', glyph:G4.bayes,
     a:'$P(A)=\\sum_iP(A|E_i)P(E_i)$ over a partition, and $P(E_j|A)=P(A|E_j)P(E_j)/P(A)$.'},
    {q:'How is a Gaussian probability found?', glyph:G4.gauss,
     a:'For $X\\sim\\mathcal N(m,\\sigma^2)$, $P(X>x)=Q\\bigl((x-m)/\\sigma\\bigr)$, with $Q(x)=\\frac{1}{\\sqrt{2\\pi}}\\int_x^\\infty e^{-t^2/2}dt$ and $Q(-x)=1-Q(x)$.'},
    {q:'What are the mean and autocorrelation of a process?', glyph:G4.rp,
     a:'$m_X(t)=E[X(t)]$ and $R_X(t_1,t_2)=E[X(t_1)X(t_2)]$, both averages over the ensemble.'},
    {q:'What are $m_X$ and $R_X$ of $A\\cos(2\\pi f_0t+\\Theta)$, $\\Theta$ uniform?', glyph:G4.acf,
     a:'$m_X=0$ and $R_X(\\tau)=\\frac{A^2}{2}\\cos(2\\pi f_0\\tau)$. A random amplitude gives $\\frac{E[A^2]}{2}\\cos(2\\pi f_0\\tau)$.'},
    {q:'When is a process wide-sense stationary?', glyph:G4.wss,
     a:'When $m_X$ is constant and $R_X(t_1,t_2)$ depends only on $\\tau=t_1-t_2$. Then $R_X$ is even and $|R_X(\\tau)|\\le R_X(0)=P_X$.'},
    {q:'What is the autocorrelation of a sum $X+Y$?', glyph:G4.sum,
     a:'$R_Z=R_X+R_Y+R_{XY}+R_{YX}$, and $S_Z=S_X+S_Y+2\\operatorname{Re}S_{XY}$. The cross terms vanish for uncorrelated zero-mean processes.'},
    {q:'What does an LTI system do to the mean and autocorrelation?', glyph:G4.lti,
     a:'$m_Y=m_XH(0)$, $R_{XY}(\\tau)=R_X(\\tau)\\star h(-\\tau)$ and $R_Y(\\tau)=R_X(\\tau)\\star h(\\tau)\\star h(-\\tau)$.'},
    {q:'What is the power spectral density?', glyph:G4.psd,
     a:'$S_X(f)=\\mathcal F[R_X(\\tau)]$ for a WSS process, and $P_X=R_X(0)=\\int S_X(f)\\,df$.'},
    {q:'What does a filter do to a power spectrum?', glyph:G4.filt,
     a:'$S_Y(f)=S_X(f)|H(f)|^2$ and $S_{XY}(f)=S_X(f)H^*(f)$.'},
    {q:'What is white Gaussian noise?', glyph:G4.white,
     a:'A zero-mean Gaussian process with $S_n(f)=N_0/2$ and $R_n(\\tau)=\\frac{N_0}{2}\\delta(\\tau)$, $N_0=kT$. Samples at different times are independent.'},
    {q:'What is the equivalent noise bandwidth?', glyph:G4.bneq,
     a:'$B_{neq}=\\int|H(f)|^2df/(2H_{\\max}^2)$, so white noise through $H$ has power $N_0B_{neq}H_{\\max}^2$. An RC lowpass has $B_{neq}=1/(4RC)$.'},
    {q:'What are the in-phase and quadrature parts of bandpass noise?', glyph:G4.iq,
     a:'$n=n_I\\cos2\\pi f_ct-n_Q\\sin2\\pi f_ct$, with $S_{n_I}=S_{n_Q}=S_n(f-f_c)+S_n(f+f_c)$ on $|f|<W$ and $P_{n_I}=P_{n_Q}=P_n$.'}
  ], {cols:2})},
  {t:'reveal', at:1, items:[
    {t:'note', kind:'ok', head:'Method', html:'<span style="color:var(--graphite)">Find the mean and autocorrelation, check that the process is WSS, and transform to $S_X(f)$. Multiply by $|H(f)|^2$ at each filter and integrate for the power. Shift and add for the in-phase and quadrature parts. Module 5 uses this noise model.</span>'}]}
]},

/* Four optional projects. They carry no grade and no code, and state no
   numerical answer, so they need no line in verify/. */
{ id:'m4-projects', module:'M4', nav:'Projects to try', title:'Projects to try',
  objective:'Offer four optional projects that use the module on real and computed signals.',
  keywords:'projects matlab python central limit dice power spectrum microphone noise welch bandpass noise in phase quadrature noise bandwidth sound card',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 4 · Projects'},
  {t:'title', text:'Projects to try'},
  {t:'raw', html:()=>PROJECTS.deck('m4', [
    {title:'The central limit theorem with dice', glyph:G4.dice,
     aim:'Roll dice, add them, and watch the histogram of the sum take the Gaussian shape.',
     learn:['The mean and variance of a sum of independent variables.',
            'The central limit theorem, and where it is poor.',
            'The tail $Q(x)$ against a counted tail.'],
     steps:['Roll one die many times, or simulate it, and draw the histogram.',
            'Repeat for the sum of two, three and ten dice.',
            'Draw the Gaussian of the same mean and variance over each histogram.',
            'Count how often each sum exceeds its mean by two standard deviations.'],
     look:'The histogram turns from flat to bell-shaped within a few dice. The far tail stays shorter than the Gaussian one.'},
    {title:'The noise spectrum of a microphone', glyph:G4.mic,
     aim:'Record silence and estimate its power spectral density.',
     learn:['A power spectrum as an average of many short spectra.',
            'Hum lines on top of a broadband floor.',
            'The power as the area under $S_X(f)$.'],
     steps:['Record ten seconds in a quiet room with the gain fixed.',
            'Cut the record into short blocks, take the squared FFT of each and average them.',
            'Plot the average on a decibel scale against frequency.',
            'Integrate it and compare with the mean square of the record.'],
     look:'A flat floor with narrow lines at the mains frequency and its multiples. The area matches the mean square.'},
    {title:'Bandpass noise in software', glyph:G4.iq,
     aim:'Filter white noise to a band, split it into $n_I$ and $n_Q$, and test their properties.',
     learn:['The mixer-and-lowpass split of bandpass noise.',
            'Equal powers of $n$, $n_I$ and $n_Q$.',
            'Shift and add for a band that is not symmetric.'],
     steps:['Make white Gaussian noise and keep a band about $f_c$ through the FFT.',
            'Multiply by $2\\cos 2\\pi f_ct$ and by $-2\\sin 2\\pi f_ct$, then lowpass filter.',
            'Compare the three powers, and the spectra of $n_I$ and $n_Q$.',
            'Repeat with a band on one side of $f_c$ only.'],
     look:'The three powers agree. The one-sided band gives spectra of half the height over the same width.'},
    {title:'The noise bandwidth of a real filter', glyph:G4.bneq,
     aim:'Measure $|H(f)|^2$ of a filter in your sound card or a simple RC circuit, and find its $B_{neq}$.',
     learn:['The equivalent noise bandwidth as an area.',
            'Why $B_{neq}$ and the $3$ dB bandwidth differ.',
            'The output power of filtered white noise.'],
     steps:['Play white noise through the filter and record the output.',
            'Estimate the output spectrum and divide by the input spectrum.',
            'Integrate the result and divide by twice its peak.',
            'Compare with the $3$ dB bandwidth read from the same curve.'],
     look:'For a first-order filter $B_{neq}$ comes out near $\\pi/2$ times the $3$ dB bandwidth. Steeper filters bring the two closer.'}
  ])}
]},

/* ---- END OF SECTIONS ---- */
];

/* ---- notation added by this module ------------------------------------ */
Object.assign(CONTENT.GLOSS, {
  Pcond:{ s:'P(E_1|E_2)', d:'The probability of $E_1$ given that $E_2$ happened: $P(E_1\\cap E_2)/P(E_2)$.', go:'m4-prob' },
  FX:{ s:'F_X(x),\\;f_X(x)', d:'The CDF $P(X\\le x)$ of a random variable $X$, and its density, the derivative of the CDF.', go:'m4-rv' },
  EX:{ s:'E[X],\\;\\sigma_X^2', d:'The mean of $X$, also written $m_X$, and its variance $E[X^2]-(E[X])^2$.', go:'m4-rv' },
  gaussN:{ s:'\\mathcal N(m,\\sigma^2)', d:'The Gaussian density with mean $m$ and variance $\\sigma^2$.', go:'m4-gauss' },
  Qx:{ s:'Q(x)', d:'The Gaussian tail $\\frac{1}{\\sqrt{2\\pi}}\\int_x^\\infty e^{-t^2/2}dt$, the probability that $\\mathcal N(0,1)$ exceeds $x$.', go:'m4-gauss' },
  cov:{ s:'\\operatorname{COV}(X,Y),\\;\\rho_{X,Y}', d:'The covariance $E[XY]-E[X]E[Y]$ and the correlation coefficient, the covariance divided by $\\sigma_X\\sigma_Y$.', go:'m4-joint' }
});

window.SCENES_M4 = SC;
})();
