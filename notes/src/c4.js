/* Course notes — Chapter 4, probability and random processes.

   Chapter 4 carries the teaching slides of Module 4 in their order, one h3 to
   a slide, with the step each slide leaves out written back in. A slide split
   into parts is one h3 here, and a split worked example is one example. Every
   figure below is drawn from the same data as the slide figure it stands for:
   the random pictures use the module's own seeded generator, with the same
   keys and seeds, so each one shows the same draws as its slide. A figure
   played in frames is shown at the frame its caption names, or as one panel a
   frame. */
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

/* ---- seeded randomness, the module's own generator ---------------------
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

/* the Gaussian density and its tail Q(x), from a rational approximation */
const gpdf = (x, m, s) => Math.exp(-(x-m)*(x-m)/(2*s*s))/Math.sqrt(TAU*s*s);
function Qf(x){
  const z = Math.abs(x)/Math.SQRT2, t = 1/(1+0.5*z);
  const r = t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807
    +t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277)))))))));
  return x >= 0 ? r/2 : 1 - r/2;
}
const choose = (n, k) => { let c = 1; for(let i=1;i<=k;i++) c = c*(n-k+i)/i; return c; };
const binom = (n, p, k) => choose(n, k)*Math.pow(p, k)*Math.pow(1-p, n-k);
const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI*x)/(Math.PI*x);
const tri = x => Math.max(0, 1 - Math.abs(x));
/* a small filled dot for a scatter of samples */
const dot = (a, x, y, col, r, op) => a.raw(`<circle cx="${a.sx(x).toFixed(2)}" cy="${a.sy(y).toFixed(2)}" r="${r||2.6}" fill="${col}" opacity="${op||0.55}"/>`);

/* ---- the chapter opening: sample functions, their autocorrelation and a
   filtered spectrum -------------------------------------------------------- */
function figOpen(){
  P.hOverride = null;
  const s = P.Axes(PAN(160, {xr:[0,3],yr:[-1.3,1.3],xlabel:'t\\;(\\text{ms})',ylabel:'x(t)',xstep:1,yticksOverride:[-1,1]}));
  [[0.3,null],[2.2,'7 5'],[4.4,'2 4']].forEach(([th,d])=>s.curve(t=>Math.cos(TAU*t + th), {color:C.in, width:2, dash:d, n:600}));
  const r = P.Axes(PAN(160, {xr:[-2,2],yr:[-0.7,0.7],xlabel:'\\tau\\;(\\text{ms})',ylabel:'R_X(\\tau)',xstep:1,yticksOverride:[-0.5,0.5]}));
  r.curve(t=>0.5*Math.cos(TAU*t), {color:C.mid, width:2.4, n:500});
  const p = P.Axes(PAN(170, {xr:[-4,4],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{spectrum}',xstep:1,yticksOverride:[]}));
  const H = f => 1/(1+Math.pow((Math.abs(f)-2.2)/0.45, 4));
  p.curve(()=>0.4, {color:C.muted, width:1.4, dash:'5 4', n:20});
  p.curve(H, {color:C.h, width:1.6, dash:'7 5', n:600});
  p.curve(f=>0.4*H(f)*H(f), {color:C.out, width:2.4, n:600});
  return stack(560, [[s.svg(),160],[r.svg(),160],[p.svg(),170]]);
}

/* ---- 4.1 probability review --------------------------------------------- */
/* a probability tree for a binary channel; L carries the edge and leaf labels */
function figTree(L){
  P.hOverride = null;
  const Y = y => +(6 + 0.8*y).toFixed(1);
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
/* the six outcomes of a die; E_2 = {4, 5, 6} is the lower row, the odd ones ringed */
function figDie(f){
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
/* the joint probabilities of Example 4.1, the two errors in red */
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
/* the number of bit errors in five bits, p = 0.2: its PMF (0) or its CDF (1) */
function figBinomCdf(f){
  const n = 5, p = 0.2, pm = []; for(let k=0;k<=n;k++) pm.push([k, binom(n, p, k)]);
  if(f===0){
    const a = P.Axes(SZ({xr:[-0.6,5.6],yr:[0,0.5],xlabel:'k',ylabel:'P(X=k)',xstep:1,yticksOverride:[0.1,0.2,0.3,0.4]}));
    a.stem(pm, {color:C.mid});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-1,6],yr:[0,1.12],xlabel:'x',ylabel:'F_X(x)',xstep:1,yticksOverride:[0.25,0.5,0.75,1]}));
  let c = 0;
  for(let k=-1;k<=n;k++){ if(k>=0) c += pm[k][1];
    a.poly([[Math.max(k,-1), c],[Math.min(k+1,6), c]], {color:C.mid, width:2.6});
    if(k>=0) a.point(k, c, {color:C.mid, r:4.5}); }
  a.hline(1, {color:C.muted});
  return a.svg();
}
/* N(2, 1.5^2) with the tail above x shaded */
function figGauss(x){
  const m = 2, s = 1.5;
  const a = P.Axes(SZ({xr:[-3,8],yr:[0,0.32],xlabel:'x',ylabel:'f_X(x)',xstep:1,yticksOverride:[0.1,0.2]}));
  a.area(u=>gpdf(u, m, s), x, 8, {color:C.dec.err});
  a.curve(u=>gpdf(u, m, s), {color:C.mid, width:2.6, n:500});
  a.vline(x, {color:C.err, dash:'5 4'});
  a.vline(m, {color:C.muted});
  a.note(m+0.12, 0.295, 'm', {tex:true, color:C.muted, fs:15});
  a.note(5.2, 0.16, 'Q\\bigl(\\tfrac{x-m}{\\sigma}\\bigr)='+Qf((x-m)/s).toFixed(4), {tex:true, anchor:'start', color:C.err, fs:15});
  return a.svg();
}
/* Example 4.2, X ~ N(2, 9): the tail above 8, or the band from -1 to 5 */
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
/* Y = aX + 1 with X ~ N(0, 1): the input density (dashed) and the output */
function figLinear(g){
  const a = P.Axes(SZ({xr:[-6,8],yr:[0,0.45],xlabel:'x,\\;y',ylabel:'\\text{density}',xstep:2,yticksOverride:[0.1,0.2,0.3,0.4]}));
  a.curve(u=>gpdf(u, 0, 1), {color:C.in, width:2.4, dash:'7 5', n:500});
  a.curve(u=>gpdf(u, 1, Math.abs(g)), {color:C.mid, width:2.6, n:500});
  a.note(-1.6, 0.39, 'f_X', {tex:true, anchor:'end', color:C.in, fs:15});
  a.note(3.2, 0.2, 'f_Y', {tex:true, anchor:'start', color:C.mid, fs:15});
  return a.svg();
}
/* 260 pairs of jointly Gaussian variables, unit variances, correlation r */
function figScatter(r){
  const u = gaussians('sc-u', 11, 260), w = gaussians('sc-w', 23, 260);
  const a = P.Axes(SZ({xr:[-3.4,3.4],yr:[-3.4,3.4],xlabel:'x',ylabel:'y',xstep:1,ystep:1}));
  for(let i=0;i<u.length;i++) dot(a, u[i], r*u[i] + Math.sqrt(1-r*r)*w[i], C.in, 2.8, 0.5);
  return a.svg();
}
/* Example 4.3: X ~ N(2,1), Y ~ N(-1,4) independent; (X, Y), or (Z, W) = (X+Y, 2X-Y) */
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
/* the density of the average of n uniforms on [0, 1] against the Gaussian */
function irwinHall(x, n){
  let s = 0; const fact = k => { let f = 1; for(let i=2;i<=k;i++) f *= i; return f; };
  for(let k=0;k<=Math.floor(x);k++) s += (k%2 ? -1 : 1)*choose(n, k)*Math.pow(x-k, n-1);
  return n===1 ? (x>=0 && x<=1 ? 1 : 0) : s/fact(n-1);
}
function figClt(n){
  const a = P.Axes(SZ({xr:[0,1],yr:[0,5.2],xlabel:'y',ylabel:'f_Y(y)',xstep:0.25,ystep:1}));
  const fy = y => (y<0 || y>1) ? 0 : n*irwinHall(n*y, n);
  a.curve(y=>gpdf(y, 0.5, Math.sqrt(1/(12*n))), {color:C.mid, width:2.2, dash:'7 5', n:500});
  a.curve(fy, {color:C.in, width:2.6, n:500});
  a.note(0.97, 4.7, `n=${n}`, {tex:true, anchor:'end', color:C.in, fs:16});
  return a.svg();
}
const GAL_PROB = [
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
];

/* ---- 4.2 random processes and their averages ---------------------------- */
/* four sample functions of cos(2 pi t + Theta); the time t0 picks one value from each */
const ENS_TH = () => uniforms('ens4', 7, 4).map(u=>TAU*u);
function figEnsemble(t0){
  P.hOverride = null;
  const th = ENS_TH(), parts = [];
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
/* eight sample functions and the ensemble mean: Theta on [0, 2 pi) (0) or [0, pi) (1) */
function figEnsMean(f){
  const u = uniforms('ens8', 21, 8);
  const a = P.Axes(SZ({xr:[0,2],yr:[-1.4,1.4],xlabel:'t\\;(\\text{s})',ylabel:'x(t)',xstep:0.5,yticksOverride:[-1,1]}));
  u.forEach(w=>{ const p = (f ? Math.PI : TAU)*w;
    a.curve(t=>Math.cos(TAU*t + p), {color:C.in, width:1.6, opacity:0.45, n:300}); });
  a.curve(t=>f ? -(2/Math.PI)*Math.sin(TAU*t) : 0, {color:C.mid, width:3, n:300});
  a.note(1.98, 1.22, f ? 'm_X(t)=-\\tfrac{2}{\\pi}\\sin 2\\pi t' : 'm_X(t)=0', {tex:true, anchor:'end', color:C.mid, fs:16});
  return a.svg();
}
/* Example 4.4, 3 cos(2 pi 60 t + Theta): sample functions (0) or R_X(tau) (1) */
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
/* Example 4.5, A cos(2 pi 50 t + Theta), A uniform on [0, 2] */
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
  a.note(-10, 0.74, '(E[A])^2\\text{ gives }\\tfrac12', {tex:true, anchor:'middle', color:C.err, fs:14});
  return a.svg();
}
const GAL_RP = [
  [()=>{ const a=P.Axes(EXO({xr:[0,40],yr:[-420,420],xlabel:'t\\;(\\text{ms})',ylabel:'v(t)\\;(\\text{V})',xstep:10,yticksOverride:[-325,325]}));
    uniforms('rmains', 51, 3).forEach(w=>a.curve(t=>325*Math.cos(TAU*0.05*t + TAU*w), {color:C.in, width:1.8, opacity:0.7, n:400}));
    return a.svg(); }, 'Three outlets switched on at random moments give $v(t)=325\\cos(2\\pi 50t+\\Theta)$ V. The ensemble mean is $0$ and $E[V^2(t)]=325^2/2$, an rms value of $230$ V.'],
  [()=>{ const a=P.Axes(EXO({xr:[0,48],yr:[15,26],xlabel:'t\\;(\\text{h})',ylabel:'x(t)\\;(^\\circ\\text{C})',xstep:12,yticksOverride:[18,21,24]}));
    uniforms('rtemp', 52, 3).forEach(w=>a.curve(t=>21 + 3*Math.cos(TAU*t/24 + TAU*w), {color:C.in, width:1.8, opacity:0.7, n:300}));
    a.hline(21, {color:C.mid, width:2.6});
    return a.svg(); }, 'Room temperature in three offices follows $x(t)=21+3\\cos(2\\pi t/24+\\Theta)$ $^\\circ$C, with $t$ in hours. Its mean is $m_X(t)=21$ $^\\circ$C at every hour.'],
  [()=>{ const a=P.Axes(EXO({xr:[0,16],yr:[-1.6,1.6],xlabel:'t\\;(\\mu\\text{s})',ylabel:'x(t)\\;(\\text{V})',xstep:4,yticksOverride:[-1,1]}));
    const pts = [];
    [1,-1,-1,1,-1,1,1,1,-1,-1,1,-1,1,1,-1,-1].forEach((s,k)=>pts.push([k, s], [k+1, s]));
    a.poly(pts, {color:C.in, width:2.2});
    return a.svg(); }, 'Data bits on a cable are $\\pm1$ V pulses of $1\\;\\mu$s, $x(t)=\\sum_k a_k\\,p(t-k)$ with $a_k=\\pm1$ equally likely. The mean is $0$ and $E[X^2(t)]=1$ V$^2$.'],
  [()=>{ const a=P.Axes(EXO({xr:[-0.2,4.2],yr:[-4.4,4.4],xlabel:'t\\;(\\mu\\text{s})',ylabel:'n(t)\\;(\\mu\\text{V})',xstep:1,yticksOverride:[-2,2]}));
    const g = gaussians('rnoise', 54, 41), pts = g.map((z,i)=>[i/10, 1.3*z]);
    a.stem(pts, {color:C.noise});
    return a.svg(); }, 'The noise voltage of a resistor, sampled every $0.1\\;\\mu$s, has $E[n(t)]=0$ and $E[n^2(t)]=\\sigma^2$ with $\\sigma=1.3\\;\\mu$V. Each sample is one value of the random variable $n(t)$.']
];

/* ---- 4.3 stationary processes and two processes ------------------------- */
/* R_X(t1, t1 - tau) at t1 = 0 (solid) and t1 = 0.3 s (dashed): random phase (0)
   or random amplitude A cos(2 pi t) (1) */
function figWss(f){
  const R = f ? (t1,t2)=>(4/3)*Math.cos(TAU*t1)*Math.cos(TAU*t2) : (t1,t2)=>0.5*Math.cos(TAU*(t1-t2));
  const a = P.Axes(SZ({xr:[-1,1],yr:[-1.5,1.6],xlabel:'\\tau\\;(\\text{s})',ylabel:'R_X(t_1,t_1-\\tau)',xstep:0.5,yticksOverride:[-1,1]}));
  a.curve(tau=>R(0.3, 0.3-tau), {color:C.mid, width:2.2, dash:'7 5', n:400});
  a.curve(tau=>R(0, -tau), {color:C.mid, width:2.6, n:400});
  return a.svg();
}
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
/* the cyclostationary A cos(2 pi t): R(t + tau, t) against t, and its average */
function figCyclo(tau){
  const R = t => (4/3)*Math.cos(TAU*(t+tau))*Math.cos(TAU*t), avg = (2/3)*Math.cos(TAU*tau);
  const a = P.Axes(SZ({xr:[0,2],yr:[-1.6,1.6],xlabel:'t\\;(\\text{s})',ylabel:'R_X(t+\\tau,t)',xstep:0.5,yticksOverride:[-1,1]}));
  a.curve(R, {color:C.mid, width:2.6, n:400});
  a.curve(()=>avg, {color:C.mid, width:2, dash:'7 5', n:10});
  a.note(1.98, 1.42, '\\bar R_X(\\tau)='+avg.toFixed(2), {tex:true, anchor:'end', color:C.mid, fs:15});
  return a.svg();
}
/* a random-phase sinusoid and its running time average (0), or random levels (1) */
function figErgodic(f){
  const a = P.Axes(SZ({xr:[0,10],yr:[-1.4,2.3],xlabel:'t\\;(\\text{s})',ylabel:'x(t)',xstep:2,yticksOverride:[-1,1,2]}));
  if(!f){
    const p = TAU*uniforms('erg1', 61, 1)[0];
    a.curve(t=>Math.cos(TAU*t + p), {color:C.in, width:1.8, opacity:0.6, n:600});
    a.curve(t=>t < 0.02 ? NaN : (Math.sin(TAU*t + p) - Math.sin(p))/(TAU*t), {color:C.mid, width:2.8, n:600});
    a.note(9.9, 1.25, '\\tfrac1t\\int_0^t x(s)\\,\\mathrm{d}s\\to 0', {tex:true, anchor:'end', color:C.mid, fs:15});
  } else {
    uniforms('erg2', 62, 4).forEach(w=>a.curve(()=>2*w, {color:C.in, width:2.4, n:10}));
    a.curve(()=>1, {color:C.mid, width:2.4, dash:'7 5', n:10});
    a.note(9.9, -1.05, 'E[A]=1', {tex:true, anchor:'end', color:C.mid, fs:15});
  }
  return a.svg();
}
/* Example 4.6, 2 cos(20 pi t + Theta) with four phases */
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
/* cos(2 pi t + Theta) and sin(2 pi t + Theta): R_XY (solid) and R_YX (dashed) */
function figCross(){
  const a = P.Axes(SZ({xr:[-1,1],yr:[-0.75,0.75],xlabel:'\\tau\\;(\\text{s})',ylabel:'R(\\tau)',xstep:0.5,yticksOverride:[-0.5,0.5]}));
  a.curve(t=>0.5*Math.sin(TAU*t), {color:C.mid, width:2.2, dash:'7 5', n:400});
  a.curve(t=>-0.5*Math.sin(TAU*t), {color:C.mid, width:2.6, n:400});
  return a.svg();
}
/* Z(t) = X(t) + X(t - 0.1): the full R_Z against 2 R_X (red, dashed) */
function figSumAcf(){
  const RX = t => 0.5*Math.cos(TAU*t);
  const a = P.Axes(SZ({xr:[-1,1],yr:[-2.2,2.2],xlabel:'\\tau\\;(\\text{s})',ylabel:'R_Z(\\tau)',xstep:0.5,yticksOverride:[-1,1,1.81]}));
  a.curve(t=>2*RX(t), {color:C.err, width:2, dash:'7 5', n:400});
  a.curve(t=>2*RX(t) + RX(t+0.1) + RX(t-0.1), {color:C.mid, width:2.6, n:400});
  return a.svg();
}
/* Example 4.7, X cos(50 pi t) + Y sin(50 pi t): sample functions (0), or
   R_Z(t1, t1 - tau) at t1 = 0 and 10 ms for variances 4 and 1 (1) */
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
const GAL_WSS = [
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
];

/* ---- 4.4 random processes in LTI systems and the power spectrum --------- */
/* a sample function with mean 2 through a lowpass with H(0) = 1.5 */
const LTI_X = () => { if(!MEMO.ltix){ const g = gaussians('ltig', 81, 400);
  MEMO.ltix = g.map(z=>2 + 0.6*z); const y = []; let s = 3;
  MEMO.ltix.forEach(x=>{ s += 0.12*(1.5*x - s); y.push(s); }); MEMO.ltiy = y; } return [MEMO.ltix, MEMO.ltiy]; };
function figLtiMean(){
  P.hOverride = null;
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
/* R_X = 4 tri(tau/T) (dashed) and R_Y after the moving average over T (green) */
function figLtiAcf(){
  const RY = t => { let s = 0; const n = 400; for(let i=0;i<n;i++){ const u = -1 + 2*(i+0.5)/n; s += 4*tri(t-u)*tri(u); } return s*2/n; };
  const a = P.Axes(SZ({xr:[-2.5,2.5],yr:[0,4.6],xlabel:'\\tau/T',ylabel:'R(\\tau)',xstep:1,yticksOverride:[1,2,3,4]}));
  a.curve(t=>4*tri(t), {color:C.mid, width:2.2, dash:'7 5', n:400});
  a.curve(RY, {color:C.out, width:2.6, n:200});
  a.note(0.3, 4.2, 'R_X', {tex:true, anchor:'start', color:C.mid, fs:15});
  a.note(1.25, 1.2, 'R_Y', {tex:true, anchor:'start', color:C.out, fs:15});
  return a.svg();
}
/* two power spectra: the random-phase sinusoid (0), or R_X = 4 e^{-2|tau|} (1) */
function figPsd(f){
  if(!f){
    const a = P.Axes(SZ({xr:[-100,100],yr:[0,3],xlabel:'f\\;(\\text{Hz})',ylabel:'S_X(f)',xstep:20,yticksOverride:[]}));
    a.impulse(-60, 2.25, {color:C.mid}); a.impulse(60, 2.25, {color:C.mid});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-2,2],yr:[0,4.8],xlabel:'f\\;(\\text{Hz})',ylabel:'S_X(f)',xstep:0.5,yticksOverride:[1,2,3,4]}));
  a.area(u=>16/(4 + 4*Math.PI*Math.PI*u*u), -2, 2, {color:C.dec.mid});
  a.curve(u=>16/(4 + 4*Math.PI*Math.PI*u*u), {color:C.mid, width:2.6, n:400});
  a.note(0.25, 4.3, '\\int S_X\\,\\mathrm{d}f=R_X(0)=4', {tex:true, anchor:'start', color:C.mid, fs:15});
  return a.svg();
}
/* S_X flat over |f| < 1 kHz, |H|^2 of an RC lowpass with a 300 Hz corner, and S_Y */
function figPsdLti(){
  const H2 = u => 1/(1 + (u/0.3)*(u/0.3)), SX = u => Math.abs(u) < 1 ? 1 : 0;
  const a = P.Axes(SZ({xr:[-1.6,1.6],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{spectrum}',xstep:0.5,yticksOverride:[0.5,1]}));
  a.poly([[-1.6,0],[-1,0],[-1,1],[1,1],[1,0],[1.6,0]], {color:C.in, width:1.6});
  a.curve(H2, {color:C.h, width:1.6, dash:'7 5', n:400});
  a.area(u=>SX(u)*H2(u), -1, 1, {color:C.dec.out}); a.curve(u=>SX(u)*H2(u), {color:C.out, width:2.6, n:400});
  a.note(1.04, 1.12, 'S_X', {tex:true, anchor:'start', color:C.in, fs:15});
  a.note(0.5, 0.55, '|H|^2', {tex:true, anchor:'start', color:C.h, fs:15});
  a.note(-0.62, 0.42, 'S_Y', {tex:true, anchor:'end', color:C.out, fs:15});
  return a.svg();
}
/* Z(t) = X(t) + X(t - T) with S_X flat over |f| < W: S_Z = 2 S_X (1 + cos 2 pi f T) */
function figPsdSum(){
  const a = P.Axes(SZ({xr:[-1.4,1.4],yr:[0,4.6],xlabel:'f\\;(\\text{kHz})',ylabel:'S(f)',xstep:0.5,yticksOverride:[1,2,4]}));
  a.poly([[-1.4,0],[-1,0],[-1,1],[1,1],[1,0],[1.4,0]], {color:C.in, width:2, dash:'7 5'});
  a.curve(u=>Math.abs(u) < 1 ? 2*(1 + Math.cos(TAU*u)) : 0, {color:C.out, width:2.6, n:600});
  a.note(0.12, 4.25, 'S_Z', {tex:true, anchor:'start', color:C.out, fs:15});
  a.note(1.04, 1.25, 'S_X', {tex:true, anchor:'start', color:C.in, fs:15});
  return a.svg();
}
/* Example 4.8: R_X and T h(t) (0), or the two spectra with the output area (2); T = 1 ms */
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
  a.area(u=>4*Math.pow(sinc(u),4), -3, 3, {color:C.dec.out});
  a.curve(u=>4*sinc(u)*sinc(u), {color:C.mid, width:2.2, dash:'7 5', n:600});
  a.curve(u=>4*Math.pow(sinc(u),4), {color:C.out, width:2.6, n:600});
  a.note(0.45, 2.6, '\\text{area}=\\tfrac83', {tex:true, anchor:'start', color:C.out, fs:16});
  return a.svg();
}
const GAL_PSD = [
  [()=>{ const a=P.Axes(EXO({xr:[-100,100],yr:[0,34],xlabel:'f\\;(\\text{Hz})',ylabel:'S_X(f)',xstep:50,yticksOverride:[]}));
    a.impulse(-50, 25, {color:C.mid}); a.impulse(50, 25, {color:C.mid});
    return a.svg(); }, 'Hum of $10\\cos(2\\pi 50t+\\Theta)$ mV has $S_X(f)=25[\\delta(f-50)+\\delta(f+50)]$ (mV)$^2$/Hz. The two weights add to its power, $50$ (mV)$^2$.'],
  [()=>{ const a=P.Axes(EXO({xr:[-3,3],yr:[0,1.2],xlabel:'f\\;(\\text{MHz})',ylabel:'S_X(f)\\;(\\text{V}^2/\\text{MHz})',xstep:1,yticksOverride:[0.5,1]}));
    a.area(u=>sinc(u)*sinc(u), -1, 1, {color:C.dec.mid});
    a.curve(u=>sinc(u)*sinc(u), {color:C.mid, width:2.2, n:500});
    return a.svg(); }, 'A stream of $\\pm1$ V bits of $T_b=1\\;\\mu$s has $S_X(f)=T_b\\operatorname{sinc}^2(fT_b)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. The band $|f|<1$ MHz holds $90.3\\,\\%$ of the power.'],
  [()=>{ const a=P.Axes(EXO({xr:[-600,600],yr:[0,2.4],xlabel:'f\\;(\\text{kHz})',ylabel:'S_X(f)\\;(\\mu\\text{V}^2/\\text{MHz})',xstep:200,yticksOverride:[1,2]}));
    a.curve(u=>2/(1 + Math.pow(TAU*u*1e-3, 2)), {color:C.mid, width:2.2, n:500});
    return a.svg(); }, 'Resistor noise behind an RC filter, $RC=1\\;\\mu$s, has $S_X(f)=2RC\\,\\sigma^2/\\big(1+(2\\pi fRC)^2\\big)$. It falls to half at $f=1/(2\\pi RC)=159$ kHz.'],
  [()=>{ const a=P.Axes(EXO({xr:[0,5],yr:[0,1.2],xlabel:'f\\;(\\text{kHz})',ylabel:'S(f)',xstep:1,yticksOverride:[0.5,1]}));
    const SX = u => 1/(1 + (u/0.5)*(u/0.5));
    a.curve(SX, {color:C.in, width:2.2, dash:'6 4', n:400});
    a.area(u=>u > 0.3 && u < 3.4 ? SX(u) : 0, 0.3, 3.4, {color:C.dec.out});
    a.curve(u=>u > 0.3 && u < 3.4 ? SX(u) : 0, {color:C.out, width:2.4, n:600});
    return a.svg(); }, 'A telephone line passes $300$ to $3400$ Hz. A voice with $S_X(f)=1/\\big(1+(f/500)^2\\big)$ (dashed) leaves as $S_Y(f)=S_X(f)|H(f)|^2$, cut to that band.']
];

/* ---- 4.5 Gaussian and white processes ----------------------------------- */
/* a sample function of band-limited Gaussian noise (0), or the values of 400
   sample functions at one time against the N(0, 1) density (1) */
function figGproc(f){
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
/* Example 4.9: Y = X(0) + X(0.5) ~ N(2, 10.94), the tail above 8, and the
   density without the covariance term (dashed) */
function figExGproc(){
  const s = Math.sqrt(8 + 8*Math.exp(-1));
  const a = P.Axes(SZ({xr:[-10,14],yr:[0,0.16],xlabel:'y',ylabel:'f_Y(y)',xstep:2,yticksOverride:[0.05,0.1]}));
  a.area(u=>gpdf(u, 2, s), 8, 14, {color:C.dec.err});
  a.curve(u=>gpdf(u, 2, Math.sqrt(8)), {color:C.err, width:1.8, dash:'6 5', n:400});
  a.curve(u=>gpdf(u, 2, s), {color:C.mid, width:2.6, n:400});
  a.vline(8, {color:C.err, dash:'5 4'});
  return a.svg();
}
/* the thermal noise spectrum against log10 f at 300 K, over its flat value kT/2 */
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
/* white noise: S_n(f) = N0/2 (0), or R_n(tau) = (N0/2) delta(tau) (1) */
function figWhite(f){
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
/* Example 4.10, white noise through an ideal lowpass of W = 5 kHz */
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
const GAL_WHITE = [
  [()=>{ const a=P.Axes(EXO({xr:[3,12],yr:[0,6],xlabel:'f\\;(\\text{Hz})',ylabel:'\\sqrt{S_v}\\;(\\text{nV}/\\sqrt{\\text{Hz}})',xstep:3,xtickfmt:P.decade,yticksOverride:[2,4]}));
    a.curve(()=>4.0, {color:C.mid, width:2.4, n:10});
    return a.svg(); }, 'A $1$ k$\\Omega$ resistor at $290$ K has the open-circuit noise density $\\sqrt{4kTR}=4.0$ nV$/\\sqrt{\\text{Hz}}$, flat across every frequency an amplifier uses.'],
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
    return a.svg(); }, 'Hiss through a $15$ kHz audio filter has $R_Y(\\tau)=N_0W\\operatorname{sinc}(2W\\tau)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. Samples $33\\;\\mu$s apart are uncorrelated.']
];

/* ---- 4.6 filtered noise and bandpass noise ------------------------------ */
/* |H|^2 of an RC lowpass and the rectangle of the same height and area */
function figBneq(){
  const a = P.Axes(SZ({xr:[-5,5],yr:[0,1.3],xlabel:'f/f_{3\\text{dB}}',ylabel:'|H(f)|^2',xstep:1,yticksOverride:[0.5,1]}));
  a.area(u=>1/(1+u*u), -5, 5, {color:C.dec.h});
  a.poly([[-5,0],[-Math.PI/2,0],[-Math.PI/2,1],[Math.PI/2,1],[Math.PI/2,0],[5,0]], {color:C.h, width:2, dash:'7 5'});
  a.curve(u=>1/(1+u*u), {color:C.h, width:2.6, n:500});
  a.note(Math.PI/2 + 0.1, 1.1, 'B_{neq}=\\tfrac\\pi2 f_{3\\text{dB}}', {tex:true, anchor:'start', color:C.h, fs:15});
  return a.svg();
}
/* Example 4.11: |H|^2 with the corner and B_neq (0), or R_Y(tau) (1) */
function figExRc(part){
  if(!part){
    const f3 = 1/(TAU*1e-4)/1e3;
    const a = P.Axes(SZ({xr:[-8,8],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'|H(f)|^2',xstep:2,yticksOverride:[0.5,1]}));
    a.curve(u=>1/(1+(u/f3)*(u/f3)), {color:C.h, width:2.6, n:500});
    a.poly([[-8,0],[-2.5,0],[-2.5,1],[2.5,1],[2.5,0],[8,0]], {color:C.h, width:1.8, dash:'7 5'});
    a.point(f3, 0.5, {color:C.err, r:5}); a.point(-f3, 0.5, {color:C.err, r:5});
    a.note(3.1, 1.12, 'B_{neq}=2.5\\ \\text{kHz}', {tex:true, anchor:'start', color:C.h, fs:15});
    a.note(3.1, 0.62, 'f_{3\\text{dB}}=1.59\\ \\text{kHz}', {tex:true, anchor:'start', color:C.err, fs:15});
    return a.svg();
  }
  const a = P.Axes(SZ({xr:[-0.5,0.5],yr:[0,6],xlabel:'\\tau\\;(\\text{ms})',ylabel:'R_Y(\\tau)\\;(\\mu\\text{W})',xstep:0.1,yticksOverride:[5]}));
  a.area(t=>5*Math.exp(-Math.abs(t)/0.1), -0.5, 0.5, {color:C.dec.out});
  a.curve(t=>5*Math.exp(-Math.abs(t)/0.1), {color:C.out, width:2.6, n:500});
  return a.svg();
}
/* bandpass noise as a sum of sinusoids near fc = 10 (units of W): n(t) and its
   envelope (0), n_I(t) (1), n_Q(t) (2) */
const BP = () => { if(!MEMO.bp){ const g = gaussians('bp', 101, 80), d = Array.from({length:40}, (_,k)=>-1 + (k+0.5)/20);
  MEMO.bp = { I:t=>{ let s=0; for(let k=0;k<40;k++) s += g[2*k]*Math.cos(TAU*d[k]*t) + g[2*k+1]*Math.sin(TAU*d[k]*t); return s/Math.sqrt(40); },
              Q:t=>{ let s=0; for(let k=0;k<40;k++) s += g[2*k]*Math.sin(TAU*d[k]*t) - g[2*k+1]*Math.cos(TAU*d[k]*t); return s/Math.sqrt(40); } }; }
  return MEMO.bp; };
function figBpNoise(f){
  const B = BP(), fc = 10;
  const a = P.Axes(SZ({xr:[0,3],yr:[-3.6,3.6],xlabel:'t\\;(1/W)',ylabel:f===0 ? 'n(t)' : f===1 ? 'n_I(t)' : 'n_Q(t)',xstep:0.5,yticksOverride:[-2,2]}));
  if(f === 0){
    a.curve(t=>B.I(t)*Math.cos(TAU*fc*t) - B.Q(t)*Math.sin(TAU*fc*t), {color:C.noise, width:1.4, n:1500});
    a.curve(t=>Math.hypot(B.I(t), B.Q(t)), {color:C.mid, width:2.4, n:400});
    a.curve(t=>-Math.hypot(B.I(t), B.Q(t)), {color:C.mid, width:2.4, n:400});
  } else a.curve(f===1 ? B.I : B.Q, {color:C.mid, width:2.6, n:400});
  return a.svg();
}
/* shift and add: the band about fc (dashed) and the sum N0 on |f| < W (2),
   or the one-sided band fc..fc+W giving N0/2 (3) */
function figIqPsd(f){
  const fc = 4, W = 1;
  const a = P.Axes(SZ({xr:[-6,6],yr:[0,2.5],xlabel:'f\\;(\\text{units of }W)',ylabel:'S(f)\\;(N_0/2)',xstep:1,yticksOverride:[1,2]}));
  const box = (lo, hi, h, col, dash) => a.poly([[lo,0],[lo,h],[hi,h],[hi,0]], {color:col, width:2.4, dash});
  if(f === 2){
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
/* Example 4.12, the sloped bandpass density (fc = 4 W in the drawing): S_n (0),
   the two shifted ramps (1), their flat sum (2) */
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
const GAL_BP = [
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
];

/* ---- 4.7 summary: the noise chain --------------------------------------- */
function figChain(){
  P.hOverride = null;
  return P.blocks({w:560,h:300,items:[
    {t:'text',x:6,y:44,label:'n_w(t)',tex:true,anchor:'start',fs:16,color:C.muted},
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

window.C4 = [

/* ================= CHAPTER 4 ================= */
{t:'h1', num:'CHAPTER 4', text:'Probability and random processes'},
{t:'p', lead:true, text:'Noise and messages are random signals. Their averages, not their values, decide what a system does to them.'},
{t:'p', text:'Two results carry through the chapter. A stationary process is described by its mean and its autocorrelation $R_X(\\tau)$. Its power spectral density is $S_X(f)=\\mathcal F[R_X(\\tau)]$, and a filter gives $S_Y(f)=S_X(f)|H(f)|^2$.'},
{t:'p', text:'Thermal noise is white and Gaussian with $S_n(f)=N_0/2$. A bandpass filter turns it into $n_I(t)\\cos(2\\pi f_ct)-n_Q(t)\\sin(2\\pi f_ct)$, the noise model of Chapter 5.'},
{t:'fig', svg:()=>narrow(figOpen(),64), cap:'Three sample functions of a random-phase cosine, their autocorrelation $R_X(\\tau)$, and a flat spectrum (dashed) through a bandpass filter (amber). The output spectrum (green) takes the shape of the filter.', short:'Sample functions, an autocorrelation and a filtered spectrum.'},

/* ---------------------------------------------------------------- 4.1 */
{t:'h2', num:'4.1', text:'Review of probability'},

{t:'h3', text:'Probability and conditional probability'},
{t:'p', text:'A random experiment has outcomes that cannot be predicted. The <b>sample space</b> $\\Omega$ holds every outcome. An <b>event</b> is a set of outcomes.'},
{t:'p', text:'A <b>probability</b> gives each event a number. Three axioms fix how these numbers behave.'},
{t:'eqbox', cap:'Axioms', tex:'\\begin{aligned}&0\\le P(E)\\le1\\\\&P(\\Omega)=1\\\\&P\\Bigl(\\bigcup_iE_i\\Bigr)=\\sum_iP(E_i)\\end{aligned}',
 after:'The events $E_i$ in the last line are <b>disjoint</b>: no two of them share an outcome.'},
{t:'p', text:'Often we learn that one event has happened. The <b>conditional probability</b> $P(E_1|E_2)$ is the probability of $E_1$ once we know that $E_2$ happened.'},
{t:'eqbox', cap:'Step 1 · Conditional probability', tex:'P(E_1|E_2)=\\frac{P(E_1\\cap E_2)}{P(E_2)},\\qquad P(E_2)>0',
 after:'Knowing $E_2$ shrinks the outcomes to those in $E_2$. Dividing by $P(E_2)$ makes their probabilities add to $1$ again.'},
{t:'p', text:'Two events are <b>independent</b> when knowing one does not change the probability of the other. Put $P(E_1|E_2)=P(E_1)$ into Step 1 and multiply both sides by $P(E_2)$.'},
{t:'eqbox', cap:'Independence', tex:'P(E_1\\cap E_2)=P(E_1)\\,P(E_2)\\quad\\Longleftrightarrow\\quad P(E_1|E_2)=P(E_1)'},
{t:'fig', svg:()=>narrow(figDie(1),56), cap:'One throw of a fair die. The odd outcomes $E_1$ are ringed. Given $E_2=\\{X>3\\}$, the upper row is ruled out and only $4$, $5$ and $6$ remain.', short:'One throw of a die, given $E_2$.'},
{t:'p', text:'For example, throw a fair die once. Let $E_1$ be an odd outcome and $E_2=\\{X>3\\}$. Only $5$ lies in both, so $P(E_1\\cap E_2)=\\tfrac16$ and $P(E_1|E_2)=\\tfrac{1/6}{3/6}=\\tfrac13$.'},
{t:'p', text:'Here $P(E_1)=\\tfrac12$, which is not $\\tfrac13$. So the two events are not independent: $P(E_1)P(E_2)=\\tfrac14$, while $P(E_1\\cap E_2)=\\tfrac16$.'},

{t:'h3', text:'Total probability and Bayes\' rule'},
{t:'p', text:'A <b>partition</b> of $\\Omega$ is a set of disjoint events $E_i$ that together cover every outcome. Any event $E$ then splits into the disjoint pieces $E\\cap E_i$.'},
{t:'eqbox', cap:'Step 1 · Total probability', tex:'\\begin{aligned}P(E)&=\\sum_iP(E\\cap E_i)\\\\&=\\sum_iP(E_i)\\,P(E|E_i)\\end{aligned}',
 after:'The pieces are disjoint, so their probabilities add by the third axiom. Each piece is then written by the conditional probability: $P(E\\cap E_i)=P(E_i)P(E|E_i)$.'},
{t:'p', text:'Bayes\' rule turns a conditional probability round. It gives $P(E_j|E)$ from the probabilities $P(E|E_i)$, which are often the ones we know.'},
{t:'eqbox', cap:'Step 2 · Bayes\' rule', tex:'\\begin{aligned}P(E_j|E)&=\\frac{P(E_j\\cap E)}{P(E)}\\\\&=\\frac{P(E_j)\\,P(E|E_j)}{\\sum_iP(E_i)\\,P(E|E_i)}\\end{aligned}',
 after:'The numerator uses the conditional probability in the other order. The denominator is Step 1.'},
{t:'p', text:'A <b>binary channel</b> shows both results on a tree. The source sends $X=0$ or $X=1$. The channel flips a $0$ with probability $\\epsilon_0$ and a $1$ with probability $\\epsilon_1$.'},
{t:'fig', svg:()=>narrow(figTreeSym(),62), cap:'A binary channel as a tree. Each path is one term of Step 1: the product of the probabilities along it. Total probability adds the paths that end at the same output.', short:'A binary channel as a probability tree.'},
{t:'p', text:'For example, a source sends $1$ with probability $0.6$. The channel delivers a $1$ correctly with probability $0.9$. Multiply along the branch: $P(X=1,\\,Y=1)=P(X=1)\\,P(Y=1|X=1)=0.6\\times0.9=0.54$.'},

{t:'ex', hd:'Example 4.1 — a binary channel', rows:[
 ['Given','$P(X=0)=0.4$ and $P(X=1)=0.6$. A $0$ is received as $1$ with probability $0.02$. A $1$ is received as $0$ with probability $0.05$.'],
 ['Find','$P(Y=1)$, $P(X=1|Y=1)$ and the error probability $P_e$.'],
 ['Method','Multiply along each path of the tree to get $P(X=x,\\,Y=y)$. Add the paths that end at $Y=1$ for total probability. Divide the right path by that sum for Bayes\' rule.'],
 ['Step 1 · Total probability','A $1$ either arrives as $1$ or is flipped, so $P(Y=1|X=1)=1-0.05=0.95$. Two paths end at $Y=1$. $$\\begin{aligned}P(Y=1)&=P(X=0)P(Y=1|X=0)+P(X=1)P(Y=1|X=1)\\\\&=0.4\\times0.02+0.6\\times0.95\\\\&=0.008+0.570=0.578\\end{aligned}$$'],
 ['Step 2 · Bayes\' rule','The numerator is the one path from $X=1$ to $Y=1$. The denominator is Step 1. $$\\begin{aligned}P(X=1|Y=1)&=\\frac{P(X=1)P(Y=1|X=1)}{P(Y=1)}\\\\&=\\frac{0.570}{0.578}=0.986\\end{aligned}$$'],
 ['Step 3 · Error probability','An error is either path that changes the bit. The path from $1$ to $0$ is $0.6\\times0.05=0.030$. $$\\begin{aligned}P_e&=P(X=0)P(Y=1|X=0)+P(X=1)P(Y=0|X=1)\\\\&=0.008+0.030=0.038\\end{aligned}$$'],
 ['Solution','$P(Y=1)=0.578$, $P(X=1|Y=1)=0.986$ and $P_e=0.038$. A received $1$ is wrong only $1-0.986=1.4\\,\\%$ of the time.'],
 ['Check','The path from $0$ to $0$ is $0.4\\times0.98=0.392$. So $P(Y=0)=0.392+0.030=0.422$, and $0.422+0.578=1$.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figTreeEx(), cap:'Example 4.1: the tree. Each leaf carries the probability of its whole path, the product of the probabilities along it.'},
 {svg:()=>figJointBars(), cap:'Example 4.1: the four joint probabilities. They add to $1$. The red stems are the two ways a bit arrives wrong.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Divide by $P(Y=1)=0.578$ in Bayes\' rule, not by $P(X=1)=0.6$. The condition is $Y=1$.'},

{t:'h3', text:'Random variables, CDF and PDF'},
{t:'p', text:'A <b>random variable</b> $X$ gives a number to each outcome. Its <b>cumulative distribution function</b> (CDF) is the probability that $X$ is at most $x$.'},
{t:'eqbox', cap:'Random variable and CDF', tex:'F_X(x)=P(X\\le x)',
 after:'The CDF rises from $0$ to $1$ and never falls.'},
{t:'p', text:'The probability of an interval follows from two values of the CDF. The event $X\\le b$ splits into the disjoint events $X\\le a$ and $a<X\\le b$.'},
{t:'eqbox', cap:'Step · The probability of an interval', tex:'\\begin{aligned}P(X\\le b)&=P(X\\le a)+P(a<X\\le b)\\\\P(a<X\\le b)&=F_X(b)-F_X(a)\\end{aligned}'},
{t:'p', text:'A continuous variable has a <b>probability density function</b> (PDF) $f_X$, the slope of its CDF. A discrete variable takes separate values $x_i$. It has a <b>probability mass function</b> (PMF) $p_i$.'},
{t:'eqbox', cap:'PDF and PMF', tex:'\\begin{aligned}f_X(x)&=\\frac{\\mathrm{d}F_X(x)}{\\mathrm{d}x},\\qquad\\int_{-\\infty}^{\\infty}f_X(x)\\,\\mathrm{d}x=1\\\\p_i&=P(X=x_i)\\end{aligned}',
 after:'The total area of the density is $F_X(\\infty)-F_X(-\\infty)=1-0=1$.'},
{t:'p', text:'The <b>mean</b> $m_X=E[X]$ is the average value of $X$, weighted by its density. The <b>variance</b> $\\sigma_X^2$ is the mean square spread about the mean. The <b>standard deviation</b> $\\sigma_X$ is its square root.'},
{t:'eqbox', cap:'Mean and variance', tex:'\\begin{aligned}m_X=E[X]&=\\int_{-\\infty}^{\\infty}x\\,f_X(x)\\,\\mathrm{d}x\\\\\\sigma_X^2=\\operatorname{VAR}(X)&=E\\big[(X-m_X)^2\\big]\\\\&=E[X^2]-(E[X])^2\\end{aligned}',
 after:'Expand the square: $E[X^2]-2m_XE[X]+m_X^2=E[X^2]-m_X^2$. A discrete variable uses $E[X]=\\sum_ix_ip_i$.'},
{t:'p', text:'A count of bit errors is discrete. Send $5$ bits, each wrong with probability $0.2$, independently. The number of errors $X$ is <b>binomial</b>.'},
{t:'eqbox', cap:'Binomial PMF', tex:'P(X=k)=\\binom{5}{k}(0.2)^k(0.8)^{5-k},\\qquad k=0,1,\\dots,5',
 after:'A word with $k$ errors in given places has probability $(0.2)^k(0.8)^{5-k}$. There are $\\binom5k$ ways to place the $k$ errors.'},
{t:'figrow', n:2, items:[
 {svg:()=>figBinomCdf(0), cap:'The PMF of the number of bit errors in five bits, each wrong with probability $0.2$.'},
 {svg:()=>figBinomCdf(1), cap:'Its CDF. Every jump is the height of one stem of the PMF.'}
]},
{t:'p', text:'For example, $F_X(1)=P(X\\le1)=P(X=0)+P(X=1)$. Here $P(X=0)=0.8^5=0.3277$ and $P(X=1)=5(0.2)(0.8)^4=0.4096$. So $F_X(1)=0.7373$, about $0.737$.'},

{t:'h3', text:'The Gaussian random variable and $Q(x)$'},
{t:'p', text:'The <b>Gaussian</b> random variable is the model for noise. Its density is a bell centred at the mean $m$, with a width set by the standard deviation $\\sigma$.'},
{t:'eqbox', cap:'Gaussian density', tex:'f_X(x)=\\frac{1}{\\sqrt{2\\pi\\sigma^2}}\\,e^{-(x-m)^2/2\\sigma^2}',
 after:'It is written $\\mathcal N(m,\\sigma^2)$: mean $m$, variance $\\sigma^2$.'},
{t:'p', text:'The Gaussian CDF has no closed form. Its tail is tabulated once, for $\\mathcal N(0,1)$, as the function $Q(x)$.'},
{t:'eqbox', cap:'The tail function', tex:'\\begin{aligned}Q(x)&=\\frac{1}{\\sqrt{2\\pi}}\\int_{x}^{\\infty}e^{-t^2/2}\\,\\mathrm{d}t\\\\Q(-x)&=1-Q(x)\\end{aligned}',
 after:'$Q(x)$ is the area above $x$ under $\\mathcal N(0,1)$. The density is even, so the area above $-x$ equals the area below $x$, which is $1-Q(x)$.'},
{t:'p', text:'Any Gaussian tail reduces to $Q$ by one substitution. Start from the area above $x$ under $\\mathcal N(m,\\sigma^2)$.'},
{t:'eqbox', cap:'Step · Standardise', tex:'\\begin{aligned}P(X>x)&=\\int_x^{\\infty}\\frac{1}{\\sqrt{2\\pi\\sigma^2}}e^{-(u-m)^2/2\\sigma^2}\\,\\mathrm{d}u\\\\&=\\int_{(x-m)/\\sigma}^{\\infty}\\frac{1}{\\sqrt{2\\pi\\sigma^2}}e^{-t^2/2}\\,\\sigma\\,\\mathrm{d}t\\\\&=\\frac{1}{\\sqrt{2\\pi}}\\int_{(x-m)/\\sigma}^{\\infty}e^{-t^2/2}\\,\\mathrm{d}t\\\\&=Q\\Bigl(\\frac{x-m}{\\sigma}\\Bigr)\\end{aligned}',
 after:'Put $t=(u-m)/\\sigma$, so $\\mathrm{d}u=\\sigma\\,\\mathrm{d}t$. The lower limit $u=x$ becomes $t=(x-m)/\\sigma$, and the upper limit stays $\\infty$. The factor $\\sigma$ cancels the $\\sigma$ under the root.'},
{t:'fig', svg:()=>narrow(figGauss(5),60), cap:'The density $\\mathcal N(2,1.5^2)$ with the tail above $x=5$ shaded. Its area is $Q\\big((5-2)/1.5\\big)=Q(2)=0.0228$. One standard deviation more cuts the tail by a large factor.', short:'A Gaussian density and its tail.'},
{t:'p', text:'For example, $X\\sim\\mathcal N(0,4)$ has variance $4$, so $\\sigma=2$. Then $P(X>2)=Q\\big((2-0)/2\\big)=Q(1)$.'},

{t:'ex', hd:'Example 4.2 — Gaussian probabilities', rows:[
 ['Given','A sensor voltage is $X\\sim\\mathcal N(2,9)$, in volts.'],
 ['Find','$P(X>8)$ and $P(-1<X<5)$.'],
 ['Method','Take $\\sigma$ as the square root of the variance. Write each event through $P(X>x)=Q\\big((x-m)/\\sigma\\big)$, with $Q(x)=\\tfrac{1}{\\sqrt{2\\pi}}\\int_x^{\\infty}e^{-t^2/2}\\,\\mathrm{d}t$. Read $Q$ from a table or compute it.'],
 ['Step 1 · The tail above $8$ V','The variance is $9$, so $\\sigma=\\sqrt9=3$. $$\\begin{aligned}P(X>8)&=Q\\Bigl(\\frac{8-2}{3}\\Bigr)=Q(2)\\\\&=0.0228\\end{aligned}$$ $Q(2)=0.02275$, so about $2.3\\,\\%$ of the readings exceed $8$ V.'],
 ['Step 2 · A band as two tails','The event $X>-1$ contains the event $X>5$. Their difference is the band. $$\\begin{aligned}P(-1<X<5)&=P(X>-1)-P(X>5)\\\\&=Q\\Bigl(\\frac{-1-2}{3}\\Bigr)-Q\\Bigl(\\frac{5-2}{3}\\Bigr)\\\\&=Q(-1)-Q(1)\\end{aligned}$$'],
 ['Step 3 · Use the symmetry','$Q(-x)=1-Q(x)$ turns the negative argument into a positive one. $$\\begin{aligned}Q(-1)-Q(1)&=1-2Q(1)\\\\&=1-2(0.1587)=0.683\\end{aligned}$$'],
 ['Solution','$P(X>8)=Q(2)=0.0228$ and $P(-1<X<5)=1-2Q(1)=0.683$.'],
 ['Check','The band runs from $m-\\sigma=-1$ to $m+\\sigma=5$. Every Gaussian holds $68.3\\,\\%$ of its probability within one standard deviation of its mean.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExGauss(false), cap:'Example 4.2: $X\\sim\\mathcal N(2,9)$ in volts. The red tail above $8$ V starts two standard deviations above the mean.'},
 {svg:()=>figExGauss(true), cap:'Example 4.2: the green band from $-1$ to $5$ V, one standard deviation on each side of the mean. It holds $68.3\\,\\%$ of the probability.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Divide by $\\sigma=3$, not by the variance $9$. Dividing by $9$ gives $P(X>8)=Q(0.67)=0.25$, eleven times too large.'},

{t:'h3', text:'A function of a random variable'},
{t:'p', text:'A random voltage often passes an amplifier with a gain and an offset. Then $Y=aX+b$, and the density of $Y$ is needed.'},
{t:'p', text:'Start from the CDF of $Y$ and rewrite the event in terms of $X$. Take $a>0$ first.'},
{t:'eqbox', cap:'Step 1 · CDF of $Y$, for $a>0$', tex:'\\begin{aligned}F_Y(y)&=P(aX+b\\le y)\\\\&=P\\Bigl(X\\le\\frac{y-b}{a}\\Bigr)\\\\&=F_X\\Bigl(\\frac{y-b}{a}\\Bigr)\\end{aligned}',
 after:'Subtract $b$, then divide by $a>0$. A positive divisor keeps the direction of the inequality.'},
{t:'p', text:'The density is the derivative of the CDF. Differentiate Step 1 with the chain rule.'},
{t:'eqbox', cap:'Step 2 · Differentiate', tex:'\\begin{aligned}f_Y(y)&=\\frac{\\mathrm{d}}{\\mathrm{d}y}F_X\\Bigl(\\frac{y-b}{a}\\Bigr)=\\frac{1}{a}\\,f_X\\Bigl(\\frac{y-b}{a}\\Bigr),\\quad a>0\\\\f_Y(y)&=\\frac{1}{|a|}\\,f_X\\Bigl(\\frac{y-b}{a}\\Bigr),\\quad a\\ne0\\end{aligned}',
 after:'The inner function $(y-b)/a$ has slope $1/a$. For $a<0$ the inequality turns over, so $F_Y(y)=1-F_X\\big((y-b)/a\\big)$. Its derivative carries $-1/a=1/|a|$.'},
{t:'p', text:'Now put the Gaussian density $\\mathcal N(m,\\sigma^2)$ in for $f_X$.'},
{t:'eqbox', cap:'Step 3 · A Gaussian input', tex:'\\begin{aligned}f_Y(y)&=\\frac{1}{|a|}\\,\\frac{1}{\\sqrt{2\\pi\\sigma^2}}\\,e^{-\\frac{((y-b)/a-m)^2}{2\\sigma^2}}\\\\&=\\frac{1}{\\sqrt{2\\pi a^2\\sigma^2}}\\,e^{-\\frac{(y-b-am)^2}{2a^2\\sigma^2}}\\end{aligned}',
 after:'Move $|a|$ under the root as $a^2$. In the exponent use $\\big((y-b)/a-m\\big)^2=(y-b-am)^2/a^2$.'},
{t:'eqbox', cap:'Result · Gaussian in, Gaussian out', tex:'Y\\sim\\mathcal N\\bigl(am+b,\\;a^2\\sigma^2\\bigr)',
 after:'Step 3 is a Gaussian density with mean $am+b$ and variance $a^2\\sigma^2$. For any $X$, $\\operatorname{VAR}(aX+b)=a^2\\operatorname{VAR}(X)$.'},
{t:'fig', svg:()=>narrow(figLinear(2),60), cap:'$X\\sim\\mathcal N(0,1)$ (dashed) and $Y=2X+1$ (solid). The density moves to $1$, widens by $2$ and drops by $\\tfrac12$.', short:'A Gaussian density through a gain and an offset.'},
{t:'p', text:'For example, $X\\sim\\mathcal N(1,4)$ and $Y=-3X+2$. The mean is $-3(1)+2=-1$ and the variance is $(-3)^2\\times4=36$. So $Y\\sim\\mathcal N(-1,36)$. A variance is never negative.'},

{t:'h3', text:'Two random variables'},
{t:'p', text:'Two random variables $X$ and $Y$ are described together by a <b>joint density</b> $f_{X,Y}(x,y)$. It is the mixed derivative of the joint CDF $F_{X,Y}(x,y)=P(X\\le x,\\,Y\\le y)$.'},
{t:'eqbox', cap:'Joint density', tex:'f_{X,Y}(x,y)=\\frac{\\partial^2F_{X,Y}(x,y)}{\\partial x\\,\\partial y}'},
{t:'p', text:'$X$ and $Y$ are <b>independent</b> exactly when the joint density splits into the product of the two single densities.'},
{t:'eqbox', cap:'Independence', tex:'f_{X,Y}(x,y)=f_X(x)\\,f_Y(y)'},
{t:'p', text:'The <b>covariance</b> measures how $X$ and $Y$ move together about their means. The <b>correlation coefficient</b> $\\rho_{X,Y}$ is the covariance scaled to lie between $-1$ and $1$.'},
{t:'eqbox', cap:'Covariance and correlation', tex:'\\begin{aligned}\\operatorname{COV}(X,Y)&=E\\big[(X-m_X)(Y-m_Y)\\big]\\\\&=E[XY]-E[X]E[Y]\\\\\\rho_{X,Y}&=\\frac{\\operatorname{COV}(X,Y)}{\\sigma_X\\sigma_Y},\\qquad|\\rho_{X,Y}|\\le1\\end{aligned}',
 after:'Expand the product and average each term. The two middle terms give $-m_Xm_Y$ each, and the constant gives $+m_Xm_Y$.'},
{t:'p', text:'$X$ and $Y$ are <b>uncorrelated</b> when $\\operatorname{COV}(X,Y)=0$. Then the variance of a weighted sum adds the variances.'},
{t:'eqbox', cap:'Variance of a sum', tex:'\\operatorname{VAR}\\Bigl(\\sum_ic_iX_i\\Bigr)=\\sum_ic_i^2\\operatorname{VAR}(X_i)',
 after:'This holds when the $X_i$ are pairwise uncorrelated. The cross terms of the square are covariances, and they are zero.'},
{t:'box', kind:'warn', hd:'Uncorrelated and independent', html:'Independent variables are uncorrelated, because then $E[XY]=E[X]E[Y]$. The converse fails in general. It holds for <b>jointly Gaussian</b> variables.'},
{t:'figrow', n:2, items:[
 {svg:()=>figScatter(0.6), cap:'$260$ draws of jointly Gaussian $(X,Y)$ with unit variances and $\\rho=0.6$. The cloud tilts up.'},
 {svg:()=>figScatter(-0.6), cap:'The same draws with $\\rho=-0.6$. The cloud tilts down. At $\\rho=0$ it would be round.'}
]},
{t:'p', text:'For example, $X$ and $Y$ are independent with variances $4$ and $1$. Then $\\operatorname{VAR}(X-2Y)=1^2(4)+(-2)^2(1)=8$. The minus sign is squared away.'},

{t:'ex', hd:'Example 4.3 — covariance of two sums', rows:[
 ['Given','$X\\sim\\mathcal N(2,1)$ and $Y\\sim\\mathcal N(-1,4)$ are independent. Let $Z=X+Y$ and $W=2X-Y$.'],
 ['Find','$\\operatorname{COV}(W,Z)$ and $\\rho_{W,Z}$.'],
 ['Method','Find the means and second moments of $X$ and $Y$. Expand $E[WZ]$ term by term and subtract the product of the means. Then divide by the two standard deviations.'],
 ['Step 1 · Means and second moments','The mean of a sum is the sum of the means. A second moment is the variance plus the squared mean. $E[XY]=E[X]E[Y]$ because $X$ and $Y$ are independent. $$\\begin{aligned}E[Z]&=2+(-1)=1\\\\E[W]&=2(2)-(-1)=5\\\\E[X^2]&=\\operatorname{VAR}(X)+(E[X])^2=1+4=5\\\\E[Y^2]&=4+1=5\\\\E[XY]&=E[X]E[Y]=-2\\end{aligned}$$'],
 ['Step 2 · The cross moment','Expand the product: $(2X-Y)(X+Y)=2X^2+2XY-XY-Y^2$. $$\\begin{aligned}E[WZ]&=E[(2X-Y)(X+Y)]\\\\&=2E[X^2]+E[XY]-E[Y^2]\\\\&=10-2-5=3\\end{aligned}$$'],
 ['Step 3 · The covariance','Use the definition with the numbers of Steps 1 and 2. $$\\begin{aligned}\\operatorname{COV}(W,Z)&=E[WZ]-E[W]E[Z]\\\\&=3-5\\times1=-2\\end{aligned}$$'],
 ['Step 4 · Variances and $\\rho$','Independent terms add their variances, each multiplied by the square of its coefficient. $$\\begin{aligned}\\operatorname{VAR}(Z)&=1+4=5\\\\\\operatorname{VAR}(W)&=2^2(1)+(-1)^2(4)=8\\\\\\rho_{W,Z}&=\\frac{-2}{\\sqrt{5\\times8}}=-0.316\\end{aligned}$$'],
 ['Solution','$\\operatorname{COV}(W,Z)=-2$ and $\\rho_{W,Z}=-0.316$.'],
 ['Check','$|\\rho_{W,Z}|\\le1$, as it must be. Also $E[W^2]=4E[X^2]-4E[XY]+E[Y^2]=20+8+5=33$, and $33-5^2=8=\\operatorname{VAR}(W)$.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figCovEx(false), cap:'Example 4.3: $260$ draws of the independent pair $(X,Y)$. The cloud has no tilt, and its centre is the red point.'},
 {svg:()=>figCovEx(true), cap:'Example 4.3: the same draws as $(Z,W)$. The cloud tilts slightly down: $\\rho_{W,Z}=-0.32$.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Use $E[WZ]-E[W]E[Z]=-2$, not $E[WZ]=3$, for the covariance. The product of the means, $5$, must be taken away.'},

{t:'h3', text:'Sums of random variables'},
{t:'p', text:'Noise is often a sum of many small independent effects. Take $n$ independent variables $X_i$, each with mean $m$ and variance $\\sigma^2$, and average them.'},
{t:'eqbox', cap:'Step 1 · Mean of the average', tex:'\\begin{aligned}Y&=\\frac1n\\sum_{i=1}^nX_i\\\\E[Y]&=\\frac1n\\sum_{i=1}^nE[X_i]=\\frac1n\\,nm=m\\end{aligned}',
 after:'The mean of a sum is the sum of the means.'},
{t:'eqbox', cap:'Step 2 · Variance of the average', tex:'\\begin{aligned}\\operatorname{VAR}(Y)&=\\frac{1}{n^2}\\sum_{i=1}^n\\operatorname{VAR}(X_i)\\\\&=\\frac{1}{n^2}\\,n\\sigma^2=\\frac{\\sigma^2}{n}\\end{aligned}',
 after:'Independent variables are uncorrelated, so the variance of a sum applies with $c_i=1/n$.'},
{t:'p', text:'The average keeps the mean, and its spread shrinks as $n$ grows. Two limit results follow.'},
{t:'eqbox', cap:'Large numbers and the central limit theorem', tex:'\\begin{aligned}&\\lim_{n\\to\\infty}P\\bigl(|Y-m|>\\epsilon\\bigr)=0\\quad\\text{for every }\\epsilon>0\\\\&Y\\ \\approx\\ \\mathcal N\\Bigl(m,\\frac{\\sigma^2}{n}\\Bigr)\\quad\\text{for large } n\\end{aligned}',
 after:'The <b>law of large numbers</b> says the average settles on the mean. The <b>central limit theorem</b> says its density becomes Gaussian, whatever the density of each $X_i$.'},
{t:'box', kind:'ok', hd:'Thermal noise is Gaussian', html:'Thermal noise is the sum of the currents of very many electrons. The central limit theorem makes it Gaussian.'},
{t:'figrow', n:2, items:[
 {svg:()=>figClt(1), cap:'One uniform on $[0,1]$ (solid) against the Gaussian of the same mean and variance (dashed). The two differ.'},
 {svg:()=>figClt(4), cap:'The average of $n=4$ independent uniforms (solid) and its Gaussian (dashed). The two have almost merged.'}
]},
{t:'p', text:'For example, a uniform variable on $[0,1]$ has variance $\\int_0^1x^2\\,\\mathrm{d}x-\\big(\\tfrac12\\big)^2=\\tfrac13-\\tfrac14=\\tfrac1{12}$. The average of twelve of them has variance $\\sigma^2/n=\\tfrac1{12}/12=\\tfrac1{144}$.'},

{t:'h3', text:'Random variables around us'},
{t:'box', kind:'def', hd:'Discrete and continuous', html:'A count of errors or dots takes separate values and has a PMF. A voltage takes a continuum of values and has a PDF.'},
{t:'box', kind:'def', hd:'The Gaussian model', html:'A noise voltage is the sum of many small independent effects. The central limit theorem makes it Gaussian.'},
...gallery(GAL_PROB),
{t:'box', kind:'warn', hd:'The tail', html:'Errors and deep fades live in the tail of a density. $Q(x)$ measures that tail for a Gaussian.'},

/* ---------------------------------------------------------------- 4.2 */
{t:'h2', num:'4.2', text:'Random processes and their averages'},

{t:'h3', text:'Random processes'},
{t:'p', text:'A noise voltage is not one known waveform. It is one of many waveforms that could have appeared. A <b>random process</b> gives a whole waveform to each outcome of an experiment.'},
{t:'p', text:'The waveform for one outcome is a <b>sample function</b>. The collection of all of them, with their probabilities, is the <b>ensemble</b>.'},
{t:'eqbox', cap:'Random process', tex:'X(t)=\\cos(2\\pi f_0t+\\Theta),\\qquad \\Theta\\ \\text{uniform on }[0,2\\pi)',
 after:'Each value $\\theta$ of the phase gives one sample function $\\cos(2\\pi f_0t+\\theta)$, an ordinary cosine.'},
{t:'p', text:'Fix one time $t_0$. Each outcome now gives one number, so $X(t_0)$ is a random variable with its own density.'},
{t:'eqbox', cap:'A sample is a random variable', tex:'X(t_0)=\\cos(2\\pi f_0t_0+\\Theta)'},
{t:'fig', svg:()=>narrow(figEnsemble(0.6),60), cap:'Four sample functions of $X(t)=\\cos(2\\pi t+\\Theta)$, one for each value of the phase. The dots at $t_0=0.6$ s are four values of the one random variable $X(t_0)$.', short:'Four sample functions of a random-phase cosine.'},
{t:'p', text:'For example, one sample function $x_1(t)$ is drawn and plotted. The outcome is then fixed, so $x_1(t)$ is an ordinary function of time. The randomness is in which waveform appears.'},

{t:'h3', text:'Mean and autocorrelation'},
{t:'p', text:'A random process is described by averages over the ensemble. The <b>mean</b> averages the values of all sample functions at one time $t$.'},
{t:'eqbox', cap:'Mean', tex:'m_X(t)=E[X(t)]=\\int_{-\\infty}^{\\infty}x\\,f_{X(t)}(x)\\,\\mathrm{d}x',
 after:'The mean is a function of $t$, not one number.'},
{t:'p', text:'The mean says nothing about how fast the process changes. The <b>autocorrelation</b> measures how two samples, at $t_1$ and $t_2$, move together.'},
{t:'eqbox', cap:'Autocorrelation', tex:'\\begin{aligned}R_X(t_1,t_2)&=E[X(t_1)X(t_2)]\\\\R_X(t,t)&=E[X^2(t)]\\end{aligned}',
 after:'At $t_1=t_2=t$ it is the mean square, the power of the process at time $t$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figEnsMean(0), cap:'Eight sample functions of $\\cos(2\\pi t+\\Theta)$ with $\\Theta$ uniform on $[0,2\\pi)$, and their mean (violet), which is $0$.'},
 {svg:()=>figEnsMean(1), cap:'The same with $\\Theta$ uniform on $[0,\\pi)$. The mean now changes with $t$.'}
]},
{t:'p', text:'For example, take $X(t)=\\cos(2\\pi t+\\Theta)$ with $\\Theta$ uniform on $[0,\\pi)$. The density of $\\Theta$ is $1/\\pi$ on that interval.'},
{t:'eqbox', cap:'Step · A half-range phase', tex:'\\begin{aligned}m_X(t)&=\\frac1\\pi\\int_0^{\\pi}\\cos(2\\pi t+\\theta)\\,\\mathrm{d}\\theta\\\\&=\\frac1\\pi\\Bigl[\\sin(2\\pi t+\\theta)\\Bigr]_0^{\\pi}\\\\&=\\frac1\\pi\\bigl[\\sin(2\\pi t+\\pi)-\\sin(2\\pi t)\\bigr]\\\\&=-\\frac2\\pi\\sin(2\\pi t)\\end{aligned}',
 after:'The last line uses $\\sin(\\phi+\\pi)=-\\sin\\phi$. This mean depends on $t$.'},

{t:'ex', hd:'Example 4.4 — a random-phase sinusoid', rows:[
 ['Given','$X(t)=3\\cos(2\\pi 60t+\\Theta)$ V, with $\\Theta$ uniform on $[0,2\\pi)$.'],
 ['Find','$m_X(t)$ and $R_X(t_1,t_2)$.'],
 ['Method','$\\Theta$ has density $f_\\Theta(\\theta)=1/(2\\pi)$ on $[0,2\\pi)$, so its area is $1$. The expectation of a function of $\\Theta$ is its integral against $f_\\Theta$. A product-to-sum identity isolates the term of $X(t_1)X(t_2)$ that holds $\\Theta$.'],
 ['Step 1 · The mean','Integrate against $f_\\Theta$. The sine has period $2\\pi$, so the two ends cancel. $$\\begin{aligned}m_X(t)&=\\int_0^{2\\pi}3\\cos(2\\pi 60t+\\theta)\\,\\frac{\\mathrm{d}\\theta}{2\\pi}\\\\&=\\frac{3}{2\\pi}\\Bigl[\\sin(2\\pi 60t+\\theta)\\Bigr]_0^{2\\pi}\\\\&=0\\end{aligned}$$'],
 ['Step 2 · The product at two times','Write $\\alpha_i=2\\pi 60t_i$. The identity $\\cos a\\cos b=\\tfrac12[\\cos(a-b)+\\cos(a+b)]$ moves $\\Theta$ into one term. $$\\begin{aligned}X(t_1)X(t_2)&=9\\cos(\\alpha_1+\\Theta)\\cos(\\alpha_2+\\Theta)\\\\&=\\tfrac92\\cos(\\alpha_1-\\alpha_2)+\\tfrac92\\cos(\\alpha_1+\\alpha_2+2\\Theta)\\end{aligned}$$'],
 ['Step 3 · Take the expectation','Write $\\beta=\\alpha_1+\\alpha_2$. The first term holds no $\\Theta$, so it is its own mean. The sine takes the same value at both limits. $$\\begin{aligned}R_X(t_1,t_2)&=\\tfrac92\\cos(\\alpha_1-\\alpha_2)+\\tfrac92E[\\cos(\\beta+2\\Theta)]\\\\E[\\cos(\\beta+2\\Theta)]&=\\int_0^{2\\pi}\\cos(\\beta+2\\theta)\\,\\frac{\\mathrm{d}\\theta}{2\\pi}\\\\&=\\frac{1}{4\\pi}\\bigl[\\sin(\\beta+2\\theta)\\bigr]_0^{2\\pi}=0\\\\R_X(t_1,t_2)&=4.5\\cos\\bigl(2\\pi 60(t_1-t_2)\\bigr)\\end{aligned}$$'],
 ['Solution','$m_X(t)=0$ and $R_X(t_1,t_2)=4.5\\cos(2\\pi 60\\tau)$ V$^2$, with $\\tau=t_1-t_2$. The autocorrelation depends only on $\\tau$.'],
 ['Check','$R_X(t,t)=4.5$ V$^2$ is the power $A^2/2=9/2$ of a sinusoid of amplitude $3$ V.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExPhase(0), cap:'Example 4.4: five sample functions of $3\\cos(2\\pi 60t+\\Theta)$. At every time the values spread evenly about $0$, the mean (violet).'},
 {svg:()=>figExPhase(1), cap:'Example 4.4: $R_X(\\tau)=4.5\\cos(2\\pi 60\\tau)$. It peaks at $\\tau=0$ with the power $4.5$ V$^2$.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Find the mean from the density of the phase, not by assuming it is $0$. With $\\Theta$ uniform on $[0,\\pi)$, $m_X(t)=-\\tfrac{6}{\\pi}\\sin(2\\pi 60t)$.'},

{t:'ex', hd:'Example 4.5 — random amplitude and phase', rows:[
 ['Given','$X(t)=A\\cos(2\\pi 50t+\\Theta)$. $A$ is uniform on $[0,2]$, $\\Theta$ is uniform on $[0,2\\pi)$, and the two are independent.'],
 ['Find','$m_X(t)$, $R_X(t_1,t_2)$ and $E[X^2(t)]$.'],
 ['Method','Independence splits each expectation into an $A$ part and a $\\Theta$ part. The $\\Theta$ part is the random-phase result of Example 4.4. The $A$ part is a moment of $A$.'],
 ['Step 1 · The mean','The expectation of a product of independent variables is the product of their expectations. The mean of a uniform variable is the midpoint of its interval, so $E[A]=(0+2)/2=1$. $$\\begin{aligned}m_X(t)&=E[A]\\,E[\\cos(2\\pi 50t+\\Theta)]\\\\&=1\\cdot0=0\\end{aligned}$$'],
 ['Step 2 · Split the expectation','Write $\\alpha_i=2\\pi 50t_i$. The phase factor is the random-phase result with amplitude $1$: half the cosine of the difference. $$\\begin{aligned}R_X(t_1,t_2)&=E[A^2]\\,E[\\cos(\\alpha_1+\\Theta)\\cos(\\alpha_2+\\Theta)]\\\\&=E[A^2]\\cdot\\tfrac12\\cos\\bigl(100\\pi(t_1-t_2)\\bigr)\\end{aligned}$$'],
 ['Step 3 · The second moment of $A$','$A$ has density $\\tfrac12$ on $[0,2]$. $$\\begin{aligned}E[A^2]&=\\int_0^2a^2\\cdot\\tfrac12\\,\\mathrm{d}a=\\Bigl[\\frac{a^3}{6}\\Bigr]_0^2\\\\&=\\frac86=\\frac43\\end{aligned}$$ So $R_X(\\tau)=\\tfrac12\\cdot\\tfrac43\\cos(100\\pi\\tau)=\\tfrac23\\cos(100\\pi\\tau)$.'],
 ['Solution','$m_X(t)=0$, $R_X(\\tau)=\\tfrac23\\cos(100\\pi\\tau)$ and $E[X^2(t)]=R_X(0)=\\tfrac23$.'],
 ['Check','A uniform variable on an interval of length $2$ has variance $2^2/12=\\tfrac4{12}$. So $E[A^2]=\\operatorname{VAR}(A)+(E[A])^2=\\tfrac4{12}+1=\\tfrac43$.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExAmp(0), cap:'Example 4.5: five sample functions of $A\\cos(2\\pi 50t+\\Theta)$, each with its own height $A$ between $0$ and $2$ and its own phase.'},
 {svg:()=>figExAmp(1), cap:'Example 4.5: $R_X(\\tau)=\\tfrac23\\cos(100\\pi\\tau)$ (violet). The dashed red curve uses $(E[A])^2=1$ in place of $E[A^2]$ and is too small.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Use $E[A^2]=\\tfrac43$, not $(E[A])^2=1$. The wrong value gives the power $\\tfrac12$ in place of $\\tfrac23$.'},

{t:'h3', text:'Random processes around us'},
{t:'box', kind:'def', hd:'Sample functions', html:'Each outlet, office or cable shows one sample function. The process is the whole collection, with a probability on it.'},
{t:'box', kind:'def', hd:'Mean and mean square', html:'The mean $m_X(t)$ and the mean square $E[X^2(t)]$ average over the collection at one time $t$.'},
...gallery(GAL_RP),
{t:'box', kind:'warn', hd:'A nonzero mean', html:'The temperature has $m_X(t)=21$ $^\\circ$C. A mains voltage, a bit stream and a noise voltage have mean $0$.'},

/* ---------------------------------------------------------------- 4.3 */
{t:'h2', num:'4.3', text:'Stationary processes and two processes'},

{t:'h3', text:'Stationary processes'},
{t:'p', text:'Many processes look the same whatever time we start to watch them. Stationarity makes that precise.'},
{t:'p', text:'A process is <b>strict-sense stationary</b> when a shift of the time origin changes no joint density of its samples.'},
{t:'eqbox', cap:'Strict-sense stationary', tex:'\\begin{aligned}f_{X(t_1+\\Delta),\\dots,X(t_n+\\Delta)}&=f_{X(t_1),\\dots,X(t_n)}\\\\&\\text{for all }n\\text{ and }\\Delta\\end{aligned}',
 after:'This needs every joint density, which is hard to check. A weaker test uses only the mean and the autocorrelation.'},
{t:'p', text:'A process is <b>wide-sense stationary</b> (WSS) when its mean is constant and its autocorrelation depends only on the time difference $\\tau$.'},
{t:'eqbox', cap:'Wide-sense stationary', tex:'m_X(t)=m_X,\\qquad R_X(t_1,t_2)=R_X(\\tau),\\ \\ \\tau=t_1-t_2'},
{t:'p', text:'To test a process, draw $R_X(t_1,t_1-\\tau)$ against $\\tau$ at two starting times $t_1$. A WSS process gives the same curve at both.'},
{t:'figrow', n:2, items:[
 {svg:()=>figWss(0), cap:'$R_X(t_1,t_1-\\tau)$ of $\\cos(2\\pi t+\\Theta)$ at $t_1=0$ (solid) and $t_1=0.3$ s (dashed). With a random phase the two agree.'},
 {svg:()=>figWss(1), cap:'The same for $A\\cos(2\\pi t)$, $A$ uniform on $[0,2]$. The two curves differ, so the process is not WSS.'}
]},
{t:'p', text:'For example, take $X(t)=\\cos(2\\pi t+\\Theta)$ with $\\Theta$ uniform on $[0,\\pi)$. Its mean is $-\\tfrac2\\pi\\sin(2\\pi t)$, which changes with $t$. The first condition fails, so the process is not WSS.'},

{t:'h3', text:'Properties of the autocorrelation'},
{t:'p', text:'The autocorrelation of a WSS process has three properties. Each follows in a line or two from the definition, written as $R_X(\\tau)=E[X(t+\\tau)X(t)]$.'},
{t:'eqbox', cap:'Even in $\\tau$', tex:'\\begin{aligned}R_X(-\\tau)&=E[X(t-\\tau)X(t)]\\\\&=E[X(s)X(s+\\tau)]\\\\&=R_X(\\tau)\\end{aligned}',
 after:'Put $s=t-\\tau$. The two times then differ by $(s+\\tau)-s=\\tau$, and for a WSS process only that difference counts.'},
{t:'p', text:'The mean square of any variable is never negative. Apply this to the sum and to the difference of two samples.'},
{t:'eqbox', cap:'Largest at zero', tex:'\\begin{aligned}0&\\le E\\bigl[(X(t)\\pm X(t+\\tau))^2\\bigr]\\\\&=E[X^2(t)]\\pm2E[X(t)X(t+\\tau)]+E[X^2(t+\\tau)]\\\\&=2R_X(0)\\pm2R_X(\\tau)\\end{aligned}',
 after:'The plus sign gives $R_X(\\tau)\\ge-R_X(0)$. The minus sign gives $R_X(\\tau)\\le R_X(0)$. Together, $|R_X(\\tau)|\\le R_X(0)$.'},
{t:'eqbox', cap:'Power at zero', tex:'R_X(0)=E[X^2(t)]=P_X',
 after:'At $\\tau=0$ the autocorrelation is the mean square, the power of the process.'},
{t:'fig', svg:()=>narrow(figAcfProps(),60), cap:'$R_X(\\tau)=4e^{-2|\\tau|}$. It is even in $\\tau$, largest at $\\tau=0$, and $R_X(0)=4$ is the power.', short:'The properties of a WSS autocorrelation.'},
{t:'p', text:'For example, which of $e^{-|\\tau|}$, $\\tau e^{-|\\tau|}$ and $1+\\sin\\tau$ can be the autocorrelation of a WSS process? $\\tau e^{-|\\tau|}$ is odd and $1+\\sin\\tau$ is not even. Only $e^{-|\\tau|}$ is even with its peak at $0$.'},

{t:'h3', text:'Cyclostationary processes'},
{t:'p', text:'A carrier with a fixed phase is not WSS, because its statistics repeat with the carrier. A <b>cyclostationary</b> process has a mean and an autocorrelation that repeat in $t$ with a period $T_0$.'},
{t:'eqbox', cap:'Cyclostationary', tex:'\\begin{aligned}m_X(t+T_0)&=m_X(t)\\\\R_X(t+\\tau+T_0,\\,t+T_0)&=R_X(t+\\tau,\\,t)\\end{aligned}'},
{t:'p', text:'Such a process is described by its autocorrelation averaged over one period. Take $X(t)=A\\cos(2\\pi f_0t)$ with a random amplitude $A$, and $T_0=1/f_0$.'},
{t:'eqbox', cap:'Step 1 · The autocorrelation', tex:'\\begin{aligned}R_X(t+\\tau,t)&=E\\bigl[A\\cos(2\\pi f_0(t+\\tau))\\,A\\cos(2\\pi f_0t)\\bigr]\\\\&=E[A^2]\\cos(2\\pi f_0(t+\\tau))\\cos(2\\pi f_0t)\\end{aligned}',
 after:'Only $A$ is random. The cosines are fixed functions of time and leave the expectation.'},
{t:'eqbox', cap:'Step 2 · Product to sum', tex:'R_X(t+\\tau,t)=\\frac{E[A^2]}{2}\\bigl[\\cos(2\\pi f_0\\tau)+\\cos(2\\pi f_0(2t+\\tau))\\bigr]',
 after:'Use $\\cos a\\cos b=\\tfrac12[\\cos(a-b)+\\cos(a+b)]$. The second cosine depends on $t$, so the process is not WSS.'},
{t:'eqbox', cap:'Step 3 · Average over one period', tex:'\\begin{aligned}\\bar R_X(\\tau)&=\\frac1{T_0}\\int_0^{T_0}R_X(t+\\tau,t)\\,\\mathrm{d}t\\\\&=\\frac{E[A^2]}{2}\\cos(2\\pi f_0\\tau)\\end{aligned}',
 after:'The term in $2t$ runs through two whole periods of its own over $[0,T_0]$, so it averages to $0$.'},
{t:'fig', svg:()=>narrow(figCyclo(0.1),60), cap:'$R_X(t+\\tau,t)$ for $X(t)=A\\cos(2\\pi t)$, $A$ uniform on $[0,2]$, at $\\tau=0.1$ s. It repeats every period. The dashed line is its average over one period, $\\tfrac23\\cos(0.2\\pi)=0.54$.', short:'The autocorrelation of a cyclostationary process.'},
{t:'p', text:'For example, with $A$ uniform on $[0,2]$, $E[A^2]=\\tfrac43$. Then $\\bar R_X(0)=E[A^2]/2=\\tfrac43\\cdot\\tfrac12=\\tfrac23$.'},

{t:'h3', text:'Time averages and ergodicity'},
{t:'p', text:'In practice we see one sample function, not the ensemble. A <b>time average</b> uses that one sample function over all time.'},
{t:'eqbox', cap:'Time average', tex:'\\langle x(t)\\rangle=\\lim_{T\\to\\infty}\\frac1T\\int_{-T/2}^{T/2}x(t)\\,\\mathrm{d}t',
 after:'An ensemble average uses all sample functions at one time. A time average uses one sample function at all times.'},
{t:'p', text:'A process is <b>ergodic in the mean</b> when every sample function has the ensemble mean as its time average. Then one long record stands for the whole ensemble.'},
{t:'eqbox', cap:'Ergodic in the mean', tex:'\\langle x(t)\\rangle=m_X\\quad\\text{for every sample function}'},
{t:'p', text:'The random-phase sinusoid is ergodic in the mean. Each sample function is a cosine, which averages to $0$ over each period, and $m_X=0$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figErgodic(0), cap:'One sample function of $\\cos(2\\pi t+\\Theta)$ and its running time average (violet), which tends to $m_X=0$.'},
 {svg:()=>figErgodic(1), cap:'Four sample functions of a random level $X(t)=A$. Each time average is its own level, not $E[A]=1$ (dashed).'}
]},
{t:'p', text:'For example, take $X(t)=A$ for all $t$, with $A$ uniform on $[0,2]$. It is WSS with $m_X=E[A]=1$. A sample function with $A=a$ is the constant $a$, so its time average is $a$. That is not $1$ in general, so the process is not ergodic in the mean.'},

{t:'ex', hd:'Example 4.6 — a discrete random phase', rows:[
 ['Given','$X(t)=2\\cos(20\\pi t+\\Theta)$, with $\\Theta$ one of $0$, $\\tfrac\\pi2$, $\\pi$, $\\tfrac{3\\pi}2$, each with probability $\\tfrac14$.'],
 ['Find','$m_X(t)$ and $R_X(t_1,t_2)$. Decide whether $X(t)$ is WSS, and whether it is ergodic in the mean.'],
 ['Method','Each of the four phases gives one sample function, so there are four. A discrete phase turns each expectation into a sum of four terms, each weighted $\\tfrac14$. Product to sum isolates the term that holds $\\Theta$.'],
 ['Step 1 · The mean','Write $\\alpha=20\\pi t$. The four phases give $\\cos\\alpha$, $-\\sin\\alpha$, $-\\cos\\alpha$ and $\\sin\\alpha$. $$\\begin{aligned}m_X(t)&=\\tfrac14\\sum_{k=0}^{3}2\\cos\\bigl(\\alpha+\\tfrac{k\\pi}{2}\\bigr)\\\\&=\\tfrac12(\\cos\\alpha-\\sin\\alpha-\\cos\\alpha+\\sin\\alpha)\\\\&=0\\end{aligned}$$'],
 ['Step 2 · The product at two times','Product to sum, with $\\alpha_i=20\\pi t_i$, moves $\\Theta$ into the second term only. $$\\begin{aligned}X(t_1)X(t_2)&=4\\cos(\\alpha_1+\\Theta)\\cos(\\alpha_2+\\Theta)\\\\&=2\\cos(\\alpha_1-\\alpha_2)+2\\cos(\\alpha_1+\\alpha_2+2\\Theta)\\end{aligned}$$'],
 ['Step 3 · Average the double angle','Write $\\beta=\\alpha_1+\\alpha_2$. The angle $2\\Theta$ takes the values $0$, $\\pi$, $2\\pi$ and $3\\pi$, so the terms cancel in pairs. $$\\begin{aligned}E[\\cos(\\beta+2\\Theta)]&=\\tfrac14\\bigl[\\cos\\beta+\\cos(\\beta+\\pi)+\\cos(\\beta+2\\pi)+\\cos(\\beta+3\\pi)\\bigr]\\\\&=\\tfrac14(\\cos\\beta-\\cos\\beta+\\cos\\beta-\\cos\\beta)=0\\\\R_X(t_1,t_2)&=2\\cos(\\alpha_1-\\alpha_2)+2\\cdot0\\\\&=2\\cos(20\\pi\\tau)\\end{aligned}$$'],
 ['Step 4 · Time average of one sample function','A sinusoid averages to $0$ over its period, $2\\pi/(20\\pi)=0.1$ s, whatever its phase. $$\\langle 2\\cos(20\\pi t+\\theta_k)\\rangle=0=m_X$$'],
 ['Solution','$m_X=0$ and $R_X(\\tau)=2\\cos(20\\pi\\tau)$, so $X(t)$ is WSS. Every time average is $0=m_X$, so it is ergodic in the mean.'],
 ['Check','$R_X(0)=2$ is the power $A^2/2=4/2$ of a sinusoid of amplitude $2$.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExDisc(0), cap:'Example 4.6: the four sample functions. At every time they sum to $0$, so the mean (violet) is $0$.'},
 {svg:()=>figExDisc(1), cap:'Example 4.6: $R_X(\\tau)=2\\cos(20\\pi\\tau)$. It depends only on $\\tau$.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Use all four phases, not two. With $\\Theta$ in $\\{0,\\pi\\}$, $2\\Theta$ is $0$ or $2\\pi$ and $E[\\cos(\\beta+2\\Theta)]=\\cos\\beta$. Then $R_X$ depends on $t_1+t_2$, and that process is not WSS.'},

{t:'h3', text:'Two random processes'},
{t:'p', text:'A receiver often handles two processes at once, such as a signal and a noise. Their <b>cross-correlation</b> measures how they move together.'},
{t:'eqbox', cap:'Cross-correlation', tex:'R_{XY}(t_1,t_2)=E[X(t_1)Y(t_2)]'},
{t:'p', text:'Two processes are <b>jointly WSS</b> when each is WSS and $R_{XY}$ depends only on $\\tau=t_1-t_2$. Then write $R_{XY}(\\tau)=E[X(t+\\tau)Y(t)]$.'},
{t:'eqbox', cap:'Swap the order', tex:'\\begin{aligned}R_{XY}(-\\tau)&=E[X(t-\\tau)Y(t)]\\\\&=E[Y(s+\\tau)X(s)]\\\\&=R_{YX}(\\tau)\\end{aligned}',
 after:'Put $s=t-\\tau$. The cross-correlation is not even. Reversing $\\tau$ swaps the order of the two processes.'},
{t:'p', text:'Two processes are <b>uncorrelated</b> when $R_{XY}(\\tau)=m_Xm_Y$. They are <b>orthogonal</b> when $R_{XY}(\\tau)=0$.'},
{t:'p', text:'Take $X(t)=\\cos(2\\pi t+\\Theta)$ and $Y(t)=\\sin(2\\pi t+\\Theta)$, with one uniform phase $\\Theta$ shared by both.'},
{t:'eqbox', cap:'Step · A cosine and a sine', tex:'\\begin{aligned}R_{XY}(\\tau)&=E\\bigl[\\cos(2\\pi(t+\\tau)+\\Theta)\\sin(2\\pi t+\\Theta)\\bigr]\\\\&=\\tfrac12E\\bigl[\\sin(2\\pi(2t+\\tau)+2\\Theta)\\bigr]-\\tfrac12\\sin(2\\pi\\tau)\\\\&=-\\tfrac12\\sin(2\\pi\\tau)\\end{aligned}',
 after:'Use $\\cos a\\sin b=\\tfrac12[\\sin(a+b)-\\sin(a-b)]$, with $a-b=2\\pi\\tau$. The term in $2\\Theta$ averages to $0$, as in Example 4.4.'},
{t:'fig', svg:()=>narrow(figCross(),60), cap:'$R_{XY}(\\tau)=-\\tfrac12\\sin(2\\pi\\tau)$ (solid) is the mirror image of $R_{YX}(\\tau)=\\tfrac12\\sin(2\\pi\\tau)$ (dashed).', short:'A cross-correlation and its mirror image.'},
{t:'p', text:'For example, $X(t)$ and $Y(t)$ at the same time have $R_{XY}(0)=-\\tfrac12\\sin0=0$. So they are orthogonal: a cosine and a sine of the same phase are orthogonal at one time.'},

{t:'h3', text:'The sum of two processes'},
{t:'p', text:'Noise is added to a signal, so the autocorrelation of a sum is needed. Let $Z(t)=X(t)+Y(t)$, and write $X_i=X(t_i)$ and $Y_i=Y(t_i)$.'},
{t:'eqbox', cap:'Expand the product', tex:'\\begin{aligned}R_Z(t_1,t_2)&=E[(X_1+Y_1)(X_2+Y_2)]\\\\&=E[X_1X_2]+E[X_1Y_2]+E[Y_1X_2]+E[Y_1Y_2]\\\\&=R_X+R_{XY}+R_{YX}+R_Y\\end{aligned}',
 after:'Expectation is linear, so each of the four products averages on its own.'},
{t:'p', text:'The cross terms vanish when the two processes are uncorrelated with zero mean. These conditions are enough for the powers to add.'},
{t:'eqbox', cap:'Uncorrelated, zero mean', tex:'R_{XY}=R_{YX}=0\\ \\Rightarrow\\ R_Z(\\tau)=R_X(\\tau)+R_Y(\\tau)'},
{t:'p', text:'A delayed copy is the opposite case. Take $Y(t)=X(t-0.1)$ with $X(t)=\\cos(2\\pi t+\\Theta)$, so $R_X(\\tau)=\\tfrac12\\cos(2\\pi\\tau)$.'},
{t:'eqbox', cap:'Step · A delayed copy', tex:'\\begin{aligned}R_{XY}(\\tau)&=E[X(t+\\tau)X(t-0.1)]=R_X(\\tau+0.1)\\\\R_{YX}(\\tau)&=R_X(\\tau-0.1)\\\\R_Z(\\tau)&=2R_X(\\tau)+R_X(\\tau+0.1)+R_X(\\tau-0.1)\\\\R_Z(0)&=1+\\cos(0.2\\pi)=1.81\\end{aligned}',
 after:'The two times $t+\\tau$ and $t-0.1$ differ by $\\tau+0.1$. Without the cross terms, $R_Z(0)$ would be $2R_X(0)=1$.'},
{t:'fig', svg:()=>narrow(figSumAcf(),60), cap:'$Z(t)=X(t)+X(t-0.1)$. The full $R_Z(\\tau)$ (violet) has the peak $1.81$. Without the cross terms (red, dashed) it is only $1$.', short:'The autocorrelation of a sum with its cross terms.'},
{t:'p', text:'For example, $X(t)$ and $Y(t)$ are uncorrelated with zero mean, with powers $3$ W and $2$ W. The cross terms vanish, so the power of $Z$ is $R_Z(0)=R_X(0)+R_Y(0)=5$ W.'},

{t:'ex', hd:'Example 4.7 — a quadrature sum', rows:[
 ['Given','$Z(t)=X\\cos(50\\pi t)+Y\\sin(50\\pi t)$. $X$ and $Y$ have zero mean and variance $4$, and they are uncorrelated.'],
 ['Find','$m_Z(t)$ and $R_Z(t_1,t_2)$. Decide whether $Z(t)$ is WSS.'],
 ['Method','The cosine and sine are fixed functions of time, so only $X$ and $Y$ are averaged. Uncorrelated with zero means gives $E[XY]=E[X]E[Y]=0$. A zero mean makes each second moment equal the variance, $4$.'],
 ['Step 1 · The mean','Take the mean of each term. $$m_Z(t)=E[X]\\cos(50\\pi t)+E[Y]\\sin(50\\pi t)=0$$'],
 ['Step 2 · Expand the product','Write $c_i=\\cos(50\\pi t_i)$ and $s_i=\\sin(50\\pi t_i)$. Then $Z(t_1)Z(t_2)=(Xc_1+Ys_1)(Xc_2+Ys_2)$, and the middle term has $E[XY]=0$. $$\\begin{aligned}R_Z(t_1,t_2)&=E[X^2]c_1c_2+E[XY](c_1s_2+s_1c_2)+E[Y^2]s_1s_2\\\\&=4(c_1c_2+s_1s_2)\\end{aligned}$$'],
 ['Step 3 · The cosine of a difference','Use $\\cos a\\cos b+\\sin a\\sin b=\\cos(a-b)$. The absolute time drops out. $$\\begin{aligned}R_Z(t_1,t_2)&=4\\cos\\bigl(50\\pi(t_1-t_2)\\bigr)\\\\&=4\\cos(50\\pi\\tau)\\end{aligned}$$'],
 ['Solution','$m_Z=0$ and $R_Z(\\tau)=4\\cos(50\\pi\\tau)$, so $Z(t)$ is WSS with power $R_Z(0)=4$.'],
 ['Check','$E[Z^2(t)]=4\\cos^2(50\\pi t)+4\\sin^2(50\\pi t)=4$ at every $t$.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExQuad(0), cap:'Example 4.7: five sample functions with Gaussian weights of variance $4$. Each is a sinusoid of random height and phase.'},
 {svg:()=>figExQuad(1), cap:'With unequal variances $4$ and $1$, $R_Z(t_1,t_1-\\tau)$ at $t_1=0$ (solid) and $t_1=10$ ms (dashed) differ.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Check that the two variances are equal before calling $Z(t)$ WSS. With $4$ and $1$, $R_Z=2.5\\cos(50\\pi\\tau)+1.5\\cos\\bigl(50\\pi(t_1+t_2)\\bigr)$, which is not WSS.'},

{t:'h3', text:'Stationary processes around us'},
{t:'box', kind:'def', hd:'Wide-sense stationary', html:'Hum, filtered noise and a bit stream have a constant mean and an autocorrelation that depends only on $\\tau$.'},
{t:'box', kind:'def', hd:'Correlation time', html:'The width of $R_X(\\tau)$ says how far apart two samples must be before they stop moving together.'},
...gallery(GAL_WSS),
{t:'box', kind:'warn', hd:'Cyclostationary', html:'Network load has a mean that repeats with the day. Its statistics are periodic in $t$.'},

/* ---------------------------------------------------------------- 4.4 */
{t:'h2', num:'4.4', text:'LTI systems and the power spectrum'},

{t:'h3', text:'A process through an LTI system'},
{t:'p', text:'A receiver filters its input. When the input is a random process, so is the output. Each sample function passes through the filter by convolution.'},
{t:'eqbox', cap:'The output', tex:'Y(t)=\\int_{-\\infty}^{\\infty}X(s)\\,h(t-s)\\,\\mathrm{d}s',
 after:'Here $h(t)$ is the impulse response of the filter and $H(f)$ its frequency response.'},
{t:'p', text:'Take the mean of both sides. Expectation is linear, so it moves inside the integral and acts on $X(s)$ only.'},
{t:'eqbox', cap:'Mean of the output', tex:'\\begin{aligned}m_Y(t)&=\\int_{-\\infty}^{\\infty}E[X(s)]\\,h(t-s)\\,\\mathrm{d}s\\\\&=m_X\\int_{-\\infty}^{\\infty}h(u)\\,\\mathrm{d}u\\\\&=m_X\\,H(0)\\end{aligned}',
 after:'A WSS input has a constant mean $m_X$, which leaves the integral. Put $u=t-s$: the limits swap, and the sign of $\\mathrm{d}u=-\\mathrm{d}s$ swaps them back. The area of $h$ is $H(0)$.'},
{t:'fig', svg:()=>narrow(figLtiMean(),60), cap:'A sample function of $X(t)$ with mean $2$ (cyan) and the filter output (green). The filter has $H(0)=1.5$, so the output settles about $3$.', short:'The mean of a process through a filter.'},
{t:'p', text:'For example, a WSS input with $m_X=2$ V enters a filter with $H(0)=1.5$. The output mean is $m_Y=m_XH(0)=2\\times1.5=3$ V.'},

{t:'h3', text:'Input-output cross-correlation'},
{t:'p', text:'The cross-correlation of the input and the output shows how the filter ties them together. Put the convolution in for $Y(t_2)$.'},
{t:'eqbox', cap:'Step 1 · Correlate input and output', tex:'\\begin{aligned}R_{XY}(t_1,t_2)&=E\\Bigl[X(t_1)\\int X(s)h(t_2-s)\\,\\mathrm{d}s\\Bigr]\\\\&=\\int E[X(t_1)X(s)]\\,h(t_2-s)\\,\\mathrm{d}s\\\\&=\\int R_X(t_1-s)\\,h(t_2-s)\\,\\mathrm{d}s\\end{aligned}',
 after:'The expectation passes inside the integral. The input is WSS, so $E[X(t_1)X(s)]=R_X(t_1-s)$.'},
{t:'eqbox', cap:'Step 2 · Substitute $u=t_2-s$', tex:'\\begin{aligned}R_{XY}(t_1,t_2)&=\\int R_X(\\tau+u)\\,h(u)\\,\\mathrm{d}u\\\\&=\\int R_X(\\tau-v)\\,h(-v)\\,\\mathrm{d}v\\\\&=R_X(\\tau)*h(-\\tau)\\end{aligned}',
 after:'Here $\\tau=t_1-t_2$, so $t_1-s=\\tau+u$. Then put $v=-u$. The last integral is a convolution with the reversed response $h(-\\tau)$. It depends only on $\\tau$, so $X$ and $Y$ are jointly WSS.'},
{t:'p', text:'For example, a white input has $R_X(\\tau)=\\delta(\\tau)$. Then $R_{XY}(\\tau)=\\delta(\\tau)*h(-\\tau)=h(-\\tau)$. Correlating the output with a white input reads out the impulse response, reversed.'},

{t:'h3', text:'Autocorrelation of the output'},
{t:'p', text:'The output autocorrelation follows in the same way. Expand $Y(t_1)$ only, and keep $Y(t_2)$ as it is.'},
{t:'eqbox', cap:'Step 1 · Write the output at $t_1$', tex:'\\begin{aligned}R_Y(t_1,t_2)&=E\\Bigl[\\int X(s)h(t_1-s)\\,\\mathrm{d}s\\;Y(t_2)\\Bigr]\\\\&=\\int E[X(s)Y(t_2)]\\,h(t_1-s)\\,\\mathrm{d}s\\\\&=\\int R_{XY}(s-t_2)\\,h(t_1-s)\\,\\mathrm{d}s\\end{aligned}',
 after:'The input and the output are jointly WSS, so $E[X(s)Y(t_2)]=R_{XY}(s-t_2)$.'},
{t:'eqbox', cap:'Step 2 · Recognise two convolutions', tex:'\\begin{aligned}R_Y(\\tau)&=\\int R_{XY}(v)\\,h(\\tau-v)\\,\\mathrm{d}v\\\\&=R_{XY}(\\tau)*h(\\tau)\\\\&=R_X(\\tau)*h(\\tau)*h(-\\tau)\\end{aligned}',
 after:'Put $v=s-t_2$, so $t_1-s=\\tau-v$. The integral is a convolution in $\\tau=t_1-t_2$. The last line puts in the cross-correlation. A WSS input gives a WSS output.'},
{t:'fig', svg:()=>narrow(figLtiAcf(),60), cap:'$R_X(\\tau)=4(1-|\\tau|/T)$ (dashed) and, after a moving average over $T$, the wider and lower $R_Y(\\tau)$ (green). The filter smooths the triangle twice, once by $h(\\tau)$ and once by $h(-\\tau)$.', short:'An autocorrelation before and after a moving average.'},
{t:'p', text:'For example, take $R_X(\\tau)=\\delta(\\tau)$ and $h(t)=1$ on $[0,1]$, zero elsewhere. Then $R_Y(\\tau)=h(\\tau)*h(-\\tau)$, and $R_Y(0)=\\int h(u)h(u)\\,\\mathrm{d}u=\\int_0^11\\,\\mathrm{d}u=1$.'},

{t:'h3', text:'Power spectral density'},
{t:'p', text:'The <b>power spectral density</b> (PSD) $S_X(f)$ says how the power of a WSS process is spread over frequency. It is the Fourier transform of the autocorrelation, a result called the Wiener&ndash;Khinchin theorem.'},
{t:'eqbox', cap:'Wiener&ndash;Khinchin', tex:'S_X(f)=\\mathcal F[R_X(\\tau)]=\\int_{-\\infty}^{\\infty}R_X(\\tau)e^{-j2\\pi f\\tau}\\,\\mathrm{d}\\tau',
 after:'$S_X(f)$ is real and even, because $R_X(\\tau)$ is real and even. It is never negative.'},
{t:'p', text:'The power is the autocorrelation at zero. Write $R_X$ as the inverse transform of $S_X$ and set $\\tau=0$.'},
{t:'eqbox', cap:'Power', tex:'\\begin{aligned}R_X(\\tau)&=\\int_{-\\infty}^{\\infty}S_X(f)e^{j2\\pi f\\tau}\\,\\mathrm{d}f\\\\P_X=R_X(0)&=\\int_{-\\infty}^{\\infty}S_X(f)\\,\\mathrm{d}f\\end{aligned}',
 after:'At $\\tau=0$ the exponential is $1$. The area under $S_X(f)$ is the power.'},
{t:'p', text:'The random-phase sinusoid of Example 4.4 has all its power at one frequency. Its PSD is two impulses.'},
{t:'eqbox', cap:'Step · A sinusoid', tex:'\\begin{aligned}S_X(f)&=\\mathcal F[4.5\\cos(2\\pi 60\\tau)]\\\\&=2.25\\bigl[\\delta(f-60)+\\delta(f+60)\\bigr]\\end{aligned}',
 after:'Use $\\mathcal F[\\cos2\\pi f_0\\tau]=\\tfrac12[\\delta(f-f_0)+\\delta(f+f_0)]$. Each weight is $4.5/2=2.25$, and the two add to the power $4.5$.'},
{t:'p', text:'A process whose correlation dies out spreads its power over a band. Take $R_X(\\tau)=4e^{-2|\\tau|}$, and first transform $e^{-a|\\tau|}$ with $a>0$.'},
{t:'eqbox', cap:'Step · A decaying autocorrelation', tex:'\\begin{aligned}\\int_{-\\infty}^{\\infty}e^{-a|\\tau|}e^{-j2\\pi f\\tau}\\,\\mathrm{d}\\tau&=\\frac{1}{a-j2\\pi f}+\\frac{1}{a+j2\\pi f}=\\frac{2a}{a^2+4\\pi^2f^2}\\\\S_X(f)&=4\\cdot\\frac{2\\cdot2}{4+4\\pi^2f^2}=\\frac{16}{4+4\\pi^2f^2}\\end{aligned}',
 after:'Split the integral at $\\tau=0$: each half is the integral of a decaying exponential. Then put $a=2$ and multiply by $4$. $S_X(0)=16/4=4$, and its area is $R_X(0)=4$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figPsd(0), cap:'The PSD of $3\\cos(2\\pi 60t+\\Theta)$: two impulses of weight $\\tfrac94$ at $\\pm60$ Hz.'},
 {svg:()=>figPsd(1), cap:'The PSD of $R_X=4e^{-2|\\tau|}$: a spread spectrum of area $4$.'}
]},

{t:'h3', text:'Power spectra through an LTI system'},
{t:'p', text:'Transform the output autocorrelation $R_Y=R_X*h*h(-\\tau)$. A convolution in $\\tau$ becomes a product in $f$, so first transform the reversed response.'},
{t:'eqbox', cap:'Step 1 · Transform the reversed response', tex:'\\begin{aligned}\\mathcal F[h(-\\tau)]&=\\int_{-\\infty}^{\\infty}h(-\\tau)e^{-j2\\pi f\\tau}\\,\\mathrm{d}\\tau\\\\&=\\int_{-\\infty}^{\\infty}h(u)e^{j2\\pi fu}\\,\\mathrm{d}u\\\\&=H^*(f)\\end{aligned}',
 after:'Put $u=-\\tau$. For a real $h$, a change of sign in the exponent conjugates the transform.'},
{t:'eqbox', cap:'Step 2 · Transform the output autocorrelation', tex:'\\begin{aligned}S_Y(f)&=\\mathcal F[R_X*h*h(-\\tau)]\\\\&=S_X(f)H(f)H^*(f)\\\\&=S_X(f)\\,|H(f)|^2\\end{aligned}'},
{t:'p', text:'The <b>cross-spectrum</b> $S_{XY}(f)$ is the transform of the cross-correlation $R_{XY}(\\tau)=R_X(\\tau)*h(-\\tau)$.'},
{t:'eqbox', cap:'Cross-spectrum', tex:'S_{XY}(f)=\\mathcal F[R_X(\\tau)*h(-\\tau)]=S_X(f)\\,H^*(f)',
 after:'The cross-spectrum keeps the phase of the filter. The output spectrum $S_Y$ loses it.'},
{t:'fig', svg:()=>narrow(figPsdLti(),60), cap:'A flat input spectrum $S_X$ over $|f|<1$ kHz, $|H(f)|^2$ of an RC lowpass with a $300$ Hz corner (dashed), and their product $S_Y(f)$ (green).', short:'A power spectrum through an RC lowpass.'},
{t:'p', text:'For example, a differentiator has $H(f)=j2\\pi f$. Then $|H(f)|^2=4\\pi^2f^2$, so $S_Y(f)=4\\pi^2f^2S_X(f)$. The output spectrum is real and never negative.'},

{t:'h3', text:'Power spectrum of a sum'},
{t:'p', text:'Transform $R_Z=R_X+R_Y+R_{XY}+R_{YX}$ term by term.'},
{t:'eqbox', cap:'Transform the four terms', tex:'\\begin{aligned}S_Z(f)&=S_X(f)+S_Y(f)+S_{XY}(f)+S_{YX}(f)\\\\&=S_X(f)+S_Y(f)+2\\operatorname{Re}[S_{XY}(f)]\\end{aligned}',
 after:'Since $R_{YX}(\\tau)=R_{XY}(-\\tau)$, $S_{YX}=S_{XY}^*$ for real processes. A number plus its conjugate is twice its real part.'},
{t:'p', text:'For uncorrelated processes with zero mean, the cross-spectra vanish and the spectra add. A delayed copy is the opposite case. $Z(t)=X(t)+X(t-T)$ is $X$ through the filter $H(f)=1+e^{-j2\\pi fT}$.'},
{t:'eqbox', cap:'Example · a delayed copy', tex:'\\begin{aligned}S_Z(f)&=S_X(f)\\,\\bigl|1+e^{-j2\\pi fT}\\bigr|^2\\\\&=S_X(f)\\bigl(1+e^{-j2\\pi fT}\\bigr)\\bigl(1+e^{j2\\pi fT}\\bigr)\\\\&=S_X(f)\\bigl(2+e^{-j2\\pi fT}+e^{j2\\pi fT}\\bigr)\\\\&=2S_X(f)(1+\\cos 2\\pi fT)\\end{aligned}',
 after:'A squared magnitude is the number times its conjugate. The two exponentials add to $2\\cos2\\pi fT$. The cross terms make the ripple. Without them $S_Z$ would be $2S_X$.'},
{t:'fig', svg:()=>narrow(figPsdSum(),60), cap:'$S_X(f)$ flat over $|f|<1$ kHz (dashed) and $S_Z(f)=2S_X(f)(1+\\cos 2\\pi fT)$ with $T=1$ ms. The two copies cancel at $f=\\pm0.5$ kHz.', short:'The power spectrum of a signal plus its delayed copy.'},
{t:'p', text:'For example, with $T=1$ ms and $f=500$ Hz, $\\cos(2\\pi\\cdot500\\cdot0.001)=\\cos\\pi=-1$. So $1+\\cos2\\pi fT=0$ and $S_Z(500\\ \\text{Hz})=0$.'},

{t:'ex', hd:'Example 4.8 — a moving average', rows:[
 ['Given','$X(t)$ is WSS with zero mean and $R_X(\\tau)=4\\Lambda(\\tau/T)$ V$^2$, a triangle of height $4$ and half-width $T=1$ ms. $Y(t)=\\frac1T\\int_{t-T}^{t}X(s)\\,\\mathrm{d}s$.'],
 ['Find','$m_Y$, $H(f)$, $S_Y(f)$ and $E[Y^2]$.'],
 ['Method','Find $h(t)$ by feeding in $\\delta(t)$. Then use $m_Y=m_XH(0)$ and $S_Y=S_X|H|^2$. The area under $S_Y$ is the output power.'],
 ['Step 1 · The output mean','Feed in $\\delta(t)$. The integral over $[t-T,t]$ catches it for $0\\le t\\le T$, so $h(t)=\\tfrac1T$ on $[0,T]$. Its area is $H(0)=\\tfrac1T\\cdot T=1$. $$m_Y=m_X\\,H(0)=0\\cdot1=0$$'],
 ['Step 2 · The frequency response','Factor out $e^{-j\\pi fT}$ and use $e^{jx}-e^{-jx}=2j\\sin x$. Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. $$\\begin{aligned}H(f)&=\\frac1T\\int_0^Te^{-j2\\pi ft}\\,\\mathrm{d}t=\\frac1T\\Bigl[\\frac{e^{-j2\\pi ft}}{-j2\\pi f}\\Bigr]_0^T\\\\&=\\frac{1-e^{-j2\\pi fT}}{j2\\pi fT}=\\frac{e^{-j\\pi fT}\\bigl(e^{j\\pi fT}-e^{-j\\pi fT}\\bigr)}{j2\\pi fT}\\\\&=\\frac{e^{-j\\pi fT}\\,2j\\sin(\\pi fT)}{j2\\pi fT}=\\operatorname{sinc}(fT)\\,e^{-j\\pi fT}\\end{aligned}$$'],
 ['Step 3 · The input spectrum','Stretching time by $T$ squeezes frequency by $T$ and multiplies the transform by $T$. $$\\begin{aligned}\\Lambda(t)&\\leftrightarrow\\operatorname{sinc}^2(f)\\\\\\Lambda(\\tau/T)&\\leftrightarrow T\\operatorname{sinc}^2(fT)\\\\S_X(f)&=\\mathcal F\\bigl[4\\Lambda(\\tau/T)\\bigr]=4T\\operatorname{sinc}^2(fT)\\end{aligned}$$'],
 ['Step 4 · The output spectrum','The factor $e^{-j\\pi fT}$ has magnitude $1$, so it drops out of $|H(f)|^2$. $$\\begin{aligned}S_Y(f)&=S_X(f)\\,|H(f)|^2\\\\&=4T\\operatorname{sinc}^2(fT)\\cdot\\operatorname{sinc}^2(fT)\\\\&=4T\\operatorname{sinc}^4(fT)\\end{aligned}$$'],
 ['Step 5 · The area by Parseval','Put $u=fT$, so $\\mathrm{d}f=\\mathrm{d}u/T$. Parseval turns $\\int\\operatorname{sinc}^4$ into $\\int\\Lambda^2$, since $\\operatorname{sinc}^2\\leftrightarrow\\Lambda$. $\\Lambda^2$ is even, so take twice the integral over $[0,1]$. $$\\begin{aligned}E[Y^2]&=\\int_{-\\infty}^{\\infty}4T\\operatorname{sinc}^4(fT)\\,\\mathrm{d}f=4\\int_{-\\infty}^{\\infty}\\operatorname{sinc}^4(u)\\,\\mathrm{d}u\\\\&=4\\int_{-\\infty}^{\\infty}\\Lambda^2(t)\\,\\mathrm{d}t=4\\cdot2\\int_0^1(1-t)^2\\,\\mathrm{d}t\\\\&=8\\Bigl[-\\frac{(1-t)^3}{3}\\Bigr]_0^1=\\frac83\\end{aligned}$$'],
 ['Solution','$m_Y=0$, $H(f)=\\operatorname{sinc}(fT)\\,e^{-j\\pi fT}$, $S_Y(f)=4T\\operatorname{sinc}^4(fT)$ and $E[Y^2]=\\tfrac83=2.67$ V$^2$.'],
 ['Check','In time, $h(\\tau)*h(-\\tau)=\\tfrac1T\\Lambda(\\tau/T)$, so $R_Y(0)=\\int R_X(\\tau)\\tfrac1T\\Lambda(\\tau/T)\\,\\mathrm{d}\\tau$. $$\\frac1T\\int_{-T}^{T}\\Bigl(1-\\frac{|\\tau|}{T}\\Bigr)R_X(\\tau)\\,\\mathrm{d}\\tau=\\frac4T\\cdot\\frac{2T}{3}=\\frac83$$']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExInteg(0), cap:'Example 4.8: $R_X(\\tau)=4\\Lambda(\\tau/T)$ and the impulse response, drawn as $T\\,h(t)=1$ on $[0,T]$, with $T=1$ ms.'},
 {svg:()=>figExInteg(2), cap:'Example 4.8: $S_X=4T\\operatorname{sinc}^2(fT)$ (dashed) and $S_Y=4T\\operatorname{sinc}^4(fT)$ (green), with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. The green area is $\\tfrac83$ V$^2$.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Keep the $\\tfrac1T$ in $h(t)$. Without it the answer is $\\tfrac83T^2$, which has the wrong units.'},

{t:'h3', text:'Power spectra around us'},
{t:'box', kind:'def', hd:'Power density', html:'$S_X(f)$ says how the power of a process is spread over frequency. Its area is the power $R_X(0)$.'},
{t:'box', kind:'def', hd:'Lines and continua', html:'A sinusoid puts its power in impulses. Noise and data spread their power over a band.'},
...gallery(GAL_PSD),
{t:'box', kind:'warn', hd:'A filter', html:'A filter multiplies the power spectrum by $|H(f)|^2$. Its phase does not matter.'},

/* ---------------------------------------------------------------- 4.5 */
{t:'h2', num:'4.5', text:'Gaussian and white processes'},

{t:'h3', text:'Gaussian processes'},
{t:'p', text:'A <b>Gaussian process</b> has jointly Gaussian samples, for any number of samples taken at any times.'},
{t:'eqbox', cap:'Gaussian process', tex:'\\bigl(X(t_1),\\dots,X(t_n)\\bigr)\\ \\text{jointly Gaussian for every }n\\text{ and }t_1,\\dots,t_n',
 after:'A jointly Gaussian density is fixed by its means and covariances. So $m_X(t)$ and $R_X(t_1,t_2)$ fix every joint density of the process.'},
{t:'p', text:'Three properties make the Gaussian process the model for noise.'},
{t:'ol', items:[
 'A WSS Gaussian process is strict-sense stationary. Its mean and autocorrelation do not change with a time shift, and they fix every density.',
 'An LTI filter turns a Gaussian process into a Gaussian process. Each output sample is a limit of weighted sums of Gaussian samples.',
 'Uncorrelated jointly Gaussian samples are independent.'
]},
{t:'figrow', n:2, items:[
 {svg:()=>figGproc(0), cap:'One sample function of a Gaussian process.'},
 {svg:()=>figGproc(1), cap:'The values of $400$ sample functions at one time. They follow the Gaussian density (violet).'}
]},
{t:'p', text:'For example, $X(t)$ is Gaussian with zero mean and $R_X(0)=4$. The variance is $R_X(0)-m_X^2=4$, so $\\sigma=2$. Then $P(X(t)>4)=Q(4/2)=Q(2)$, with $Q$ the Gaussian tail.'},

{t:'ex', hd:'Example 4.9 — two samples of a Gaussian process', rows:[
 ['Given','$X(t)$ is a WSS Gaussian process with $m_X=1$ and $R_X(\\tau)=1+4e^{-2|\\tau|}$.'],
 ['Find','$P(X(0)>5)$, the density of $Y=X(0)+X(0.5)$, and $P(Y>8)$.'],
 ['Method','Remove the mean to get the covariance $C_X(\\tau)=R_X(\\tau)-m_X^2$. Its value at $0$ is the variance. The two samples are jointly Gaussian, so their sum is Gaussian. A tail is $P(X>x)=Q\\big((x-m)/\\sigma\\big)$, with $Q(x)=\\tfrac{1}{\\sqrt{2\\pi}}\\int_x^{\\infty}e^{-t^2/2}\\,\\mathrm{d}t$.'],
 ['Step 1 · One sample','The covariance at $0$ is the variance $4$, so $\\sigma=2$. $$\\begin{aligned}C_X(\\tau)&=R_X(\\tau)-m_X^2=4e^{-2|\\tau|}\\\\P(X(0)>5)&=Q\\Bigl(\\frac{5-1}{2}\\Bigr)=Q(2)=0.0228\\end{aligned}$$'],
 ['Step 2 · The sum of two samples','Write $X_1=X(0)$ and $X_2=X(0.5)$. Two samples $0.5$ apart have covariance $C_X(0.5)=4e^{-1}=1.47$. $$\\begin{aligned}E[Y]&=1+1=2\\\\\\operatorname{VAR}(Y)&=\\operatorname{VAR}(X_1)+\\operatorname{VAR}(X_2)+2\\operatorname{COV}(X_1,X_2)\\\\&=C_X(0)+C_X(0)+2C_X(0.5)\\\\&=4+4+8e^{-1}=10.94\\end{aligned}$$'],
 ['Step 3 · The tail of the sum','Standardise with the mean $2$ and the standard deviation $\\sqrt{10.94}=3.31$. $$\\begin{aligned}P(Y>8)&=Q\\Bigl(\\frac{8-2}{\\sqrt{10.94}}\\Bigr)=Q(1.814)\\\\&=0.0349\\end{aligned}$$'],
 ['Solution','$P(X(0)>5)=Q(2)=0.0228$. $Y\\sim\\mathcal N(2,\\,10.94)$ and $P(Y>8)=Q(1.814)=0.0349$.'],
 ['Check','The two samples have $\\rho=C_X(0.5)/C_X(0)=e^{-1}=0.37$. Independent samples would give $\\operatorname{VAR}(Y)=8$ and identical ones $16$. The value $10.94$ lies between.']
]},
{t:'fig', svg:()=>narrow(figExGproc(),60), cap:'Example 4.9: the density of $Y$, Gaussian with mean $2$ and variance $10.94$, and its tail above $8$ (red area). The dashed curve leaves out the covariance term.', short:'Example 4.9: the density of the sum of two samples.'},
{t:'box', kind:'err', hd:'Common error', html:'Keep $2C_X(0.5)$ in the variance. Treating the samples as independent gives $\\operatorname{VAR}(Y)=8$ and $P(Y>8)=Q(2.12)=0.017$, half the true value.'},

{t:'h3', text:'Thermal noise'},
{t:'p', text:'The electrons in a resistor move at random with the heat. The voltage they make is <b>thermal noise</b>, and every receiver has it.'},
{t:'eqbox', cap:'Thermal noise spectrum', tex:'S_n(f)=\\frac{h|f|}{2\\bigl(e^{h|f|/kT}-1\\bigr)}',
 after:'Here $h=6.6\\times10^{-34}$ J$\\,$s is Planck\'s constant, $k=1.38\\times10^{-23}$ J/K is Boltzmann\'s constant, and $T$ is the temperature in kelvin.'},
{t:'p', text:'At radio frequencies $h|f|$ is far smaller than $kT$. Use $e^x-1\\approx x$ for the small number $x=h|f|/kT$.'},
{t:'eqbox', cap:'Step · The low-frequency limit', tex:'\\begin{aligned}S_n(f)&\\approx\\frac{h|f|}{2\\,h|f|/kT}\\\\&=\\frac{kT}{2}\\end{aligned}',
 after:'The density is even in $f$. At $f=0$ it takes this limit value.'},
{t:'eqbox', cap:'The white model', tex:'S_n(f)=\\frac{N_0}{2},\\qquad N_0=kT',
 after:'The density is flat at $kT/2$, the <b>two-sided</b> value. Writing $N_0$ where $N_0/2$ belongs is a $3$ dB error.'},
{t:'p', text:'The flat value holds far past any radio frequency. The ratio $x/(e^x-1)$ falls to $0.9$ at $x\\approx0.21$. At $300$ K that is $f=0.21\\,kT/h\\approx1.3\\times10^{12}$ Hz.'},
{t:'fig', svg:()=>narrow(figThermal(),60), cap:'The thermal noise spectrum at $300$ K, divided by its flat value $kT/2$. It drops to $90\\,\\%$ only at $1.3\\times10^{12}$ Hz, far above any radio frequency.', short:'The thermal noise spectrum.'},
{t:'p', text:'For example, a receiver input at $T=290$ K has $N_0=kT=1.38\\times10^{-23}\\times290=4.0\\times10^{-21}$ W/Hz. The two-sided density is half of that, $2.0\\times10^{-21}$ W/Hz.'},

{t:'h3', text:'White processes'},
{t:'p', text:'A <b>white process</b> has a constant power spectrum, at every frequency. The inverse transform of a constant is an impulse.'},
{t:'eqbox', cap:'White process', tex:'S_n(f)=\\frac{N_0}{2}\\ \\Longrightarrow\\ R_n(\\tau)=\\frac{N_0}{2}\\,\\delta(\\tau)',
 after:'Use $\\mathcal F[\\delta(\\tau)]=1$. The power $\\int S_n\\,\\mathrm{d}f$ is infinite, so a white process is a model, not a signal. Every real receiver filters it first.'},
{t:'p', text:'Thermal noise has three properties. The noise model of the rest of the course takes all three.'},
{t:'ol', items:['Stationary, with zero mean.','Gaussian.','White, with $S_n(f)=N_0/2$.']},
{t:'p', text:'A process with all three is <b>white Gaussian noise</b>. Chapter 5 adds it to a modulated signal at the receiver input.'},
{t:'figrow', n:2, items:[
 {svg:()=>figWhite(0), cap:'A white process has a flat power spectrum $N_0/2$.'},
 {svg:()=>figWhite(1), cap:'Its autocorrelation is an impulse at $\\tau=0$ of weight $N_0/2$.'}
]},
{t:'p', text:'For example, take two times $t_1\\ne t_2$. Then $R_n(t_1-t_2)=0$, so $n(t_1)$ and $n(t_2)$ are uncorrelated. Being jointly Gaussian, they are independent.'},

{t:'ex', hd:'Example 4.10 — white noise through a lowpass filter', rows:[
 ['Given','White Gaussian noise with $N_0/2=10^{-8}$ W/Hz enters an ideal lowpass filter with $|H(f)|=1$ for $|f|<W=5$ kHz. The output $Y$ is a voltage across $1\\ \\Omega$.'],
 ['Find','$S_Y(f)$, $P_Y$, $R_Y(\\tau)$ and $P(Y(t)>0.02)$.'],
 ['Method','Multiply the flat density by $|H(f)|^2$. Integrate over both sides of the passband, $-W<f<W$, which is $10$ kHz wide. Transform back for $R_Y$. The output is Gaussian with zero mean, so a tail is a value of $Q$.'],
 ['Step 1 · Spectrum and power','The area of a rectangle of height $N_0/2$ and width $2W$ is $N_0W$. $$\\begin{aligned}S_Y(f)&=\\frac{N_0}{2}|H(f)|^2=10^{-8},\\quad|f|<5\\ \\text{kHz}\\\\P_Y&=\\int_{-W}^{W}\\frac{N_0}{2}\\,\\mathrm{d}f=\\frac{N_0}{2}\\cdot2W\\\\&=10^{-8}\\times10^{4}=10^{-4}\\ \\text{W}\\end{aligned}$$'],
 ['Step 2 · The autocorrelation','Integrate the exponential, then multiply and divide by $2W$. Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. $$\\begin{aligned}R_Y(\\tau)&=\\int_{-W}^{W}\\frac{N_0}{2}e^{j2\\pi f\\tau}\\,\\mathrm{d}f=\\frac{N_0}{2}\\cdot\\frac{e^{j2\\pi W\\tau}-e^{-j2\\pi W\\tau}}{j2\\pi\\tau}\\\\&=\\frac{N_0}{2}\\cdot\\frac{\\sin(2\\pi W\\tau)}{\\pi\\tau}=N_0W\\operatorname{sinc}(2W\\tau)\\\\&=10^{-4}\\operatorname{sinc}(10^4\\tau)\\end{aligned}$$'],
 ['Step 3 · A Gaussian tail','A filter keeps noise Gaussian. The output has zero mean and variance $P_Y$. $$\\begin{aligned}\\sigma&=\\sqrt{10^{-4}}=0.01\\ \\text{V}\\\\P(Y>0.02)&=Q\\Bigl(\\frac{0.02}{0.01}\\Bigr)=Q(2)=0.0228\\end{aligned}$$'],
 ['Solution','$S_Y=10^{-8}$ W/Hz on $|f|<5$ kHz, $P_Y=10^{-4}$ W, $R_Y(\\tau)=10^{-4}\\operatorname{sinc}(10^4\\tau)$ W and $P(Y>0.02)=Q(2)=0.0228$.'],
 ['Check','$R_Y(0)=10^{-4}$ W, which is $P_Y$. The zeros of $R_Y$ sit at multiples of $1/(2W)=0.1$ ms, so samples that far apart are uncorrelated.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExWhite(0), cap:'Example 4.10: the white input density $N_0/2=10^{-8}$ W/Hz (dashed) and the output $S_Y(f)$, cut to $|f|<5$ kHz. Its area is the output power.'},
 {svg:()=>figExWhite(1), cap:'Example 4.10: $R_Y(\\tau)=10^{-4}\\operatorname{sinc}(10^4\\tau)$ W, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. Its zeros sit at multiples of $0.1$ ms.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Integrate over $-W<f<W$, not $0<f<W$. The one-sided area gives $P_Y=N_0W/2$, a $3$ dB error, and $P(Y>0.02)=Q(2.83)$.'},

{t:'h3', text:'White and Gaussian noise around us'},
{t:'box', kind:'def', hd:'White', html:'Thermal noise has a flat density $N_0/2$ far past any frequency in use, so it is modelled as white.'},
{t:'box', kind:'def', hd:'Gaussian', html:'It is the sum of many electron motions, so its samples are Gaussian.'},
...gallery(GAL_WHITE),
{t:'box', kind:'warn', hd:'Bandwidth', html:'The noise power a receiver collects grows in step with its bandwidth: $10$ dB a decade.'},

/* ---------------------------------------------------------------- 4.6 */
{t:'h2', num:'4.6', text:'Filtered noise and bandpass noise'},

{t:'h3', text:'Filtered noise and noise bandwidth'},
{t:'p', text:'A receiver filter shapes white noise. The output density takes the shape of $|H(f)|^2$. Its power is the area of that shape times $N_0/2$.'},
{t:'eqbox', cap:'Output power', tex:'\\begin{aligned}S_Y(f)&=\\frac{N_0}{2}|H(f)|^2\\\\P_Y&=\\frac{N_0}{2}\\int_{-\\infty}^{\\infty}|H(f)|^2\\,\\mathrm{d}f\\end{aligned}'},
{t:'p', text:'A real filter has no sharp edges, so its width is not obvious. The <b>equivalent noise bandwidth</b> $B_{neq}$ is the one-sided width of an ideal filter with the same peak gain $H_{\\max}$ that passes the same noise power.'},
{t:'eqbox', cap:'Step · Match the power of an ideal filter', tex:'\\begin{aligned}\\frac{N_0}{2}H_{\\max}^2\\cdot2B_{neq}&=\\frac{N_0}{2}\\int_{-\\infty}^{\\infty}|H(f)|^2\\,\\mathrm{d}f\\\\B_{neq}&=\\frac{\\int_{-\\infty}^{\\infty}|H(f)|^2\\,\\mathrm{d}f}{2H_{\\max}^2}\\\\P_Y&=N_0B_{neq}H_{\\max}^2\\end{aligned}',
 after:'An ideal filter of gain $H_{\\max}$ over $|f|<B_{neq}$ passes a rectangle of height $\\tfrac{N_0}{2}H_{\\max}^2$ and width $2B_{neq}$.'},
{t:'fig', svg:()=>narrow(figBneq(),60), cap:'$|H(f)|^2$ of an RC lowpass and the rectangle of the same height and area (dashed). Its half-width is $B_{neq}=\\tfrac\\pi2f_{3\\text{dB}}$.', short:'The equivalent noise bandwidth of an RC lowpass.'},
{t:'p', text:'For example, an ideal lowpass filter with $|H(f)|=1$ for $|f|<W$ has $\\int|H|^2\\,\\mathrm{d}f=2W$ and $H_{\\max}=1$. So $B_{neq}=2W/2=W$, its own width.'},

{t:'ex', hd:'Example 4.11 — noise through an RC filter', rows:[
 ['Given','White noise with $N_0/2=10^{-9}$ W/Hz enters an RC lowpass, $H(f)=\\frac{1}{1+j2\\pi fRC}$, with $R=1$ k$\\Omega$ and $C=0.1\\ \\mu$F.'],
 ['Find','$B_{neq}$, $P_Y$ and $R_Y(\\tau)$.'],
 ['Method','First $RC=10^3\\times0.1\\times10^{-6}=10^{-4}$ s $=0.1$ ms. Integrate $|H|^2$ by an arctangent substitution, then divide by $2H_{\\max}^2$. Write $S_Y$ as a constant times a known transform pair to find $R_Y$.'],
 ['Step 1 · The area of $|H|^2$','$|H(f)|^2=1/\\big(1+(2\\pi fRC)^2\\big)$. Put $u=2\\pi fRC$, so $\\mathrm{d}f=\\mathrm{d}u/(2\\pi RC)$ and the limits stay $\\pm\\infty$. The arctangent rises by $\\pi$. $$\\begin{aligned}\\int_{-\\infty}^{\\infty}\\frac{\\mathrm{d}f}{1+(2\\pi fRC)^2}&=\\frac{1}{2\\pi RC}\\int_{-\\infty}^{\\infty}\\frac{\\mathrm{d}u}{1+u^2}\\\\&=\\frac{1}{2\\pi RC}\\Bigl[\\arctan u\\Bigr]_{-\\infty}^{\\infty}\\\\&=\\frac{\\pi}{2\\pi RC}=\\frac{1}{2RC}\\end{aligned}$$'],
 ['Step 2 · The noise bandwidth','The peak gain is $|H(0)|=1$. $$\\begin{aligned}B_{neq}&=\\frac{1/(2RC)}{2\\cdot1}=\\frac{1}{4RC}\\\\&=\\frac{1}{4\\times10^{-4}}=2500\\ \\text{Hz}\\end{aligned}$$'],
 ['Step 3 · The output power','Use the noise bandwidth of Step 2, $H_{\\max}=1$ and $N_0=2\\times10^{-9}$ W/Hz. $$\\begin{aligned}P_Y&=N_0B_{neq}H_{\\max}^2\\\\&=2\\times10^{-9}\\times2500=5\\ \\mu\\text{W}\\end{aligned}$$'],
 ['Step 4 · The autocorrelation','Write $S_Y$ as a constant times the known pair. The constant $\\tfrac{N_0}{4RC}$ carries over to $R_Y$. $$\\begin{aligned}e^{-|\\tau|/RC}&\\leftrightarrow\\frac{2RC}{1+(2\\pi fRC)^2}\\\\S_Y(f)&=\\frac{N_0/2}{1+(2\\pi fRC)^2}=\\frac{N_0}{4RC}\\cdot\\frac{2RC}{1+(2\\pi fRC)^2}\\\\R_Y(\\tau)&=\\frac{N_0}{4RC}e^{-|\\tau|/RC}=5\\times10^{-6}e^{-|\\tau|/RC}\\end{aligned}$$'],
 ['Solution','$B_{neq}=2.5$ kHz, $P_Y=5\\ \\mu$W and $R_Y(\\tau)=5e^{-|\\tau|/0.1\\,\\text{ms}}\\ \\mu$W.'],
 ['Check','$R_Y(0)=\\frac{2\\times10^{-9}}{4\\times10^{-4}}=5\\ \\mu$W, which is $P_Y$. Also $f_{3\\text{dB}}=1/(2\\pi RC)=1.59$ kHz, and $B_{neq}/f_{3\\text{dB}}=\\pi/2$.']
]},
{t:'figrow', n:2, items:[
 {svg:()=>figExRc(0), cap:'Example 4.11: $|H(f)|^2$ for $RC=0.1$ ms. It falls to half at $f_{3\\text{dB}}=1.59$ kHz (red dots), but the rectangle of equal area reaches $2.5$ kHz.'},
 {svg:()=>figExRc(1), cap:'Example 4.11: $R_Y(\\tau)=5e^{-|\\tau|/RC}\\ \\mu$W. Its peak $R_Y(0)=5\\ \\mu$W is the output power.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Use $B_{neq}$, not $f_{3\\text{dB}}=1.59$ kHz. The $3$ dB width gives $P_Y=3.2\\ \\mu$W, $36\\,\\%$ too low.'},

{t:'h3', text:'Bandpass noise'},
{t:'p', text:'A receiver filter that passes a band about a carrier $f_c$ leaves <b>bandpass noise</b>. It looks like a carrier with a slowly wandering envelope and phase.'},
{t:'p', text:'Like any bandpass signal, it is written with two lowpass processes. They are the <b>in-phase part</b> $n_I(t)$ and the <b>quadrature part</b> $n_Q(t)$.'},
{t:'eqbox', cap:'In-phase and quadrature parts', tex:'n(t)=n_I(t)\\cos(2\\pi f_ct)-n_Q(t)\\sin(2\\pi f_ct)',
 after:'Mix $n(t)$ with $2\\cos 2\\pi f_ct$ and with $-2\\sin 2\\pi f_ct$, then lowpass filter. The two outputs are $n_I(t)$ and $n_Q(t)$.'},
{t:'p', text:'Let $n(t)$ be zero-mean WSS Gaussian noise in a band of width $2W$ about $f_c$. Four properties of its parts carry into Chapter 5.'},
{t:'ol', items:[
 '$n_I$ and $n_Q$ have zero mean, and they are jointly WSS and jointly Gaussian.',
 '$P_{n_I}=P_{n_Q}=P_n$.',
 '$S_{n_I}=S_{n_Q}=S_n(f-f_c)+S_n(f+f_c)$ for $|f|<W$.',
 'If $S_n$ is symmetric about $f_c$, then $n_I$ and $n_Q$ are independent.'
]},
{t:'figrow', n:3, items:[
 {svg:()=>figBpNoise(0), cap:'Bandpass noise $n(t)$ and its envelope (violet).'},
 {svg:()=>figBpNoise(1), cap:'Its in-phase part $n_I(t)$, a lowpass process.'},
 {svg:()=>figBpNoise(2), cap:'Its quadrature part $n_Q(t)$, of the same power.'}
]},
{t:'p', text:'For example, bandpass noise with $P_n=2$ mW has $P_{n_I}=2$ mW. The $\\cos^2$ and $\\sin^2$ factors halve the power of each part, and the two halves add back to $P_n$.'},

{t:'h3', text:'Spectra of the in-phase and quadrature parts'},
{t:'p', text:'The spectrum of $n_I(t)$ follows from the mixer. First multiply $n(t)$ by $2\\cos(2\\pi f_ct)$, and write $\\phi=2\\pi f_ct$.'},
{t:'eqbox', cap:'Step 1 · Mix down', tex:'\\begin{aligned}2n(t)\\cos\\phi&=2n_I(t)\\cos^2\\phi-2n_Q(t)\\sin\\phi\\cos\\phi\\\\&=n_I(t)+n_I(t)\\cos2\\phi-n_Q(t)\\sin2\\phi\\end{aligned}',
 after:'Use $2\\cos^2\\phi=1+\\cos2\\phi$ and $2\\sin\\phi\\cos\\phi=\\sin2\\phi$. The last two terms sit near $\\pm2f_c$. A lowpass filter keeps $n_I(t)$ alone.'},
{t:'p', text:'The mixer output $Z(t)=2n(t)\\cos(2\\pi f_ct)$ is cyclostationary. Average its autocorrelation over one carrier period $T_c$, as for any cyclostationary process.'},
{t:'eqbox', cap:'Step 2 · Average over one period', tex:'\\begin{aligned}\\bar R_Z(\\tau)&=\\frac1{T_c}\\int_0^{T_c}4R_n(\\tau)\\cos\\bigl(2\\pi f_c(t+\\tau)\\bigr)\\cos(2\\pi f_ct)\\,\\mathrm{d}t\\\\&=2R_n(\\tau)\\cos(2\\pi f_c\\tau)\\\\\\bar S_Z(f)&=\\mathcal F\\bigl[2R_n(\\tau)\\cos(2\\pi f_c\\tau)\\bigr]\\\\&=S_n(f-f_c)+S_n(f+f_c)\\end{aligned}',
 after:'Product to sum gives $\\tfrac12\\cos(2\\pi f_c\\tau)$ plus a term in $2t$ that averages to $0$. A cosine factor shifts the spectrum by $\\pm f_c$ at half height.'},
{t:'p', text:'The lowpass filter keeps $|f|<W$ and removes the copies at $\\pm2f_c$. Integrate the result for the power.'},
{t:'eqbox', cap:'Step 3 · Filter and integrate', tex:'\\begin{aligned}S_{n_I}(f)&=S_n(f-f_c)+S_n(f+f_c),\\qquad |f|<W\\\\P_{n_I}&=\\int_{-W}^{W}\\bigl[S_n(f-f_c)+S_n(f+f_c)\\bigr]\\,\\mathrm{d}f\\\\&=\\int_{-\\infty}^{\\infty}S_n(f)\\,\\mathrm{d}f=P_n\\end{aligned}',
 after:'The two shifted copies are the two bands of $S_n$, brought to zero frequency. Their total area is the area of $S_n$.'},
{t:'eqbox', cap:'Shift and add', tex:'S_{n_I}(f)=S_{n_Q}(f)=\\begin{cases}S_n(f-f_c)+S_n(f+f_c),&|f|<W\\\\0,&\\text{otherwise}\\end{cases}',
 after:'The same steps with $-2\\sin(2\\pi f_ct)$ give the same spectrum for $n_Q(t)$.'},
{t:'p', text:'Two filters show how the result depends on where the band lies. $H_1$ passes $|f\\mp f_c|<W$, a band of width $2W$ centred on $f_c$. $H_2$ passes $f_c<|f|<f_c+W$, one side of $f_c$ only.'},
{t:'eqbox', cap:'Two filters', tex:'\\begin{aligned}H_1:&\\quad S_{n_I}=N_0,\\qquad P=2N_0W\\\\H_2:&\\quad S_{n_I}=\\tfrac{N_0}{2},\\qquad P=N_0W\\end{aligned}',
 after:'For $H_1$ the two copies overlap on all of $|f|<W$ and add to $N_0$. For $H_2$ the copy $S_n(f+f_c)$ covers $0<f<W$ and $S_n(f-f_c)$ covers $-W<f<0$. They do not overlap, so the height stays $N_0/2$. In both cases $P_{n_I}=P_n$.'},
{t:'figrow', n:2, items:[
 {svg:()=>figIqPsd(2), cap:'Filter $H_1$: the bands of width $2W$ about $\\pm f_c$ (dashed), shifted by $\\pm f_c$, add to $S_{n_I}=N_0$ on $|f|<W$.'},
 {svg:()=>figIqPsd(3), cap:'Filter $H_2$: the one-sided bands from $f_c$ to $f_c+W$ do not overlap after the shift, so $S_{n_I}=N_0/2$.'}
]},
{t:'p', text:'For example, white noise of density $N_0/2$ passes $H_1$. It has two bands, each of width $2W$ and height $N_0/2$. So $P_n=2\\cdot2W\\cdot N_0/2=2N_0W$, and $P_{n_I}=2N_0W$ too.'},

{t:'ex', hd:'Example 4.12 — a sloped bandpass spectrum', rows:[
 ['Given','Bandpass noise has $S_n(f)=\\frac{N_0}{2}\\cdot\\frac{|f|-f_c+W}{2W}$ for $f_c-W\\le|f|\\le f_c+W$, and $0$ elsewhere. $N_0/2=10^{-8}$ W/Hz, $f_c=1$ MHz and $W=10$ kHz.'],
 ['Find','$P_n$, $S_{n_I}(f)$ and $P_{n_I}$.'],
 ['Method','Each band is a triangle, so $P_n$ is two triangle areas. Shift and add: move each band to zero frequency, add the two, and integrate.'],
 ['Step 1 · Power of the bandpass noise','The density rises in a straight line from $0$ to $N_0/2$ across each band. Each band is a triangle of base $2W$ and height $N_0/2$, and there are two, at $\\pm f_c$. $$\\begin{aligned}P_n&=2\\cdot\\tfrac12\\cdot2W\\cdot\\frac{N_0}{2}=N_0W\\\\&=2\\times10^{-8}\\times10^{4}=2\\times10^{-4}\\ \\text{W}\\end{aligned}$$'],
 ['Step 2 · The upper band moved down','For $|f|<W$, $f+f_c>0$, so put $|f+f_c|=f+f_c$ in the ramp. It rises from $0$ at $f=-W$ to $N_0/2$ at $f=W$. $$\\begin{aligned}S_n(f+f_c)&=\\frac{N_0}{2}\\cdot\\frac{(f+f_c)-f_c+W}{2W}\\\\&=\\frac{N_0}{2}\\cdot\\frac{f+W}{2W},\\qquad|f|<W\\end{aligned}$$'],
 ['Step 3 · The lower band moved up','For $|f|<W$, $f-f_c<0$, so $|f-f_c|=f_c-f$. The ramp falls across the same interval. $$\\begin{aligned}S_n(f-f_c)&=\\frac{N_0}{2}\\cdot\\frac{(f_c-f)-f_c+W}{2W}\\\\&=\\frac{N_0}{2}\\cdot\\frac{W-f}{2W},\\qquad|f|<W\\end{aligned}$$'],
 ['Step 4 · Add and integrate','The $f$ terms cancel. $n_Q(t)$ has the same spectrum and power. $$\\begin{aligned}S_{n_I}(f)&=\\frac{N_0}{2}\\cdot\\frac{(f+W)+(W-f)}{2W}=\\frac{N_0}{2},\\qquad|f|<W\\\\P_{n_I}&=\\frac{N_0}{2}\\cdot2W=N_0W=2\\times10^{-4}\\ \\text{W}\\end{aligned}$$'],
 ['Solution','$P_n=2\\times10^{-4}$ W. $S_{n_I}=S_{n_Q}=10^{-8}$ W/Hz on $|f|<10$ kHz, so $P_{n_I}=P_{n_Q}=2\\times10^{-4}$ W.'],
 ['Check','$P_{n_I}=P_n$, as property 2 requires. $S_n$ is not symmetric about $f_c$, so property 4, which makes $n_I$ and $n_Q$ independent, does not apply here.']
]},
{t:'figrow', n:3, items:[
 {svg:()=>figExBpf(0), cap:'Example 4.12: $S_n(f)$ rises across each band, drawn with $f_c=4W$ so both bands show.'},
 {svg:()=>figExBpf(1), cap:'The two bands moved to zero frequency: one ramp rises and one falls (violet, dashed).'},
 {svg:()=>figExBpf(2), cap:'The two ramps add to a flat $S_{n_I}(f)=N_0/2=10^{-8}$ W/Hz on $|f|<W$.'}
]},
{t:'box', kind:'err', hd:'Common error', html:'Use $P_{n_I}=P_n$, not $P_n/2=10^{-4}$ W, for each part. The power is not halved between $n_I$ and $n_Q$.'},

{t:'h3', text:'Bandpass noise around us'},
{t:'box', kind:'def', hd:'Bandpass noise', html:'A receiver filter leaves noise in a band about $f_c$. It looks like a carrier with a random envelope and phase.'},
{t:'box', kind:'def', hd:'In-phase and quadrature', html:'Mixing down gives $n_I(t)$ and $n_Q(t)$, lowpass processes each with the full noise power.'},
...gallery(GAL_BP),
{t:'box', kind:'warn', hd:'Noise bandwidth', html:'A real filter passes more noise than its $3$ dB width suggests. $B_{neq}$ counts it exactly.'},

/* ---------------------------------------------------------------- 4.7 */
{t:'h2', num:'4.7', text:'Summary'},

{t:'h3', text:'The noise chain'},
{t:'p', text:'One chain carries white noise from the receiver input to the demodulator. It joins the results of the chapter in four steps.'},
{t:'ol', items:[
 'Thermal noise is white and Gaussian: $S_{n_w}(f)=N_0/2$.',
 'A filter shapes it: $S_n(f)=\\tfrac{N_0}{2}|H(f)|^2$, still Gaussian.',
 'Its power is $N_0B_{neq}H_{\\max}^2$.',
 'Shift and add gives $S_{n_I}=S_{n_Q}$, each with power $P_n$.'
]},
{t:'fig', svg:()=>narrow(figChain(),70), cap:'White Gaussian noise passes the receiver filter and becomes bandpass noise $n(t)$. Two mixers and lowpass filters split it into $n_I(t)$ and $n_Q(t)$.', short:'The noise chain of a receiver.'},
{t:'box', kind:'ok', hd:'Next chapter', html:'Chapter 5 adds this noise to an AM or FM signal at the receiver input. The signal-to-noise ratio at the output then follows from $P_n$ and the demodulator.'},
{t:'p', text:'For example, the receiver filter passes $2W$ about $f_c$ with gain $1$. Then $P_{n_I}=P_n=2\\cdot2W\\cdot N_0/2=2N_0W$.'},

{t:'h3', text:'Quick check'},
{t:'p', text:'Each question needs no calculation on paper. The answer and its reason follow the question.'},
{t:'q', n:'1', text:'Gaussian tail. $X\\sim\\mathcal N(3,4)$. What is $P(X>7)$ in terms of $Q$?', ans:'$Q(2)$. $\\sigma=2$, so $P(X>7)=Q\\big((7-3)/2\\big)=Q(2)$.'},
{t:'q', n:'2', text:'Random phase. $X(t)=5\\cos(2\\pi f_0t+\\Theta)$ with $\\Theta$ uniform on $[0,2\\pi)$. What is its power $R_X(0)$?', ans:'$12.5$. $R_X(\\tau)=\\tfrac{25}{2}\\cos(2\\pi f_0\\tau)$, so $R_X(0)=12.5$.'},
{t:'q', n:'3', text:'Autocorrelation. A WSS process has $R_X(\\tau)=9e^{-|\\tau|}$. What is the largest value of $|R_X(\\tau)|$?', ans:'$9$, at $\\tau=0$. $|R_X(\\tau)|\\le R_X(0)=9$ for every WSS process.'},
{t:'q', n:'4', text:'Mean through a filter. A WSS input with $m_X=4$ passes a filter with $H(0)=0.5$. What is the output mean?', ans:'$2$. $m_Y=m_XH(0)=4\\times0.5=2$.'},
{t:'q', n:'5', text:'Filtered white noise. White noise with $N_0/2=10^{-6}$ W/Hz passes an ideal lowpass filter of $W=1$ kHz. What is the output power?', ans:'$2$ mW. $P=N_0W=2\\times10^{-6}\\times10^3=2\\times10^{-3}$ W.'},
{t:'q', n:'6', text:'Quadrature part. Bandpass noise has $P_n=8$ mW. What is the power of $n_Q(t)$?', ans:'$8$ mW. $P_{n_Q}=P_{n_I}=P_n=8$ mW.'},

{t:'h3', text:'Summary of results'},
{t:'table', cap:'Summary of Chapter 4: probability and random processes.', head:['Question','Result','Anchor'], rows:[
 ['What are total probability and Bayes\' rule?','$P(E)=\\sum_iP(E_i)P(E|E_i)$ over a partition, and $P(E_j|E)=P(E_j)P(E|E_j)/P(E)$.','PS CH5.1.2'],
 ['How is a Gaussian probability found?','For $X\\sim\\mathcal N(m,\\sigma^2)$, $P(X>x)=Q\\big((x-m)/\\sigma\\big)$, with $Q(x)=\\tfrac{1}{\\sqrt{2\\pi}}\\int_x^\\infty e^{-t^2/2}\\,\\mathrm{d}t$ and $Q(-x)=1-Q(x)$.','PS CH5.1.3'],
 ['What are the mean and autocorrelation of a process?','$m_X(t)=E[X(t)]$ and $R_X(t_1,t_2)=E[X(t_1)X(t_2)]$, both averages over the ensemble.','PS CH5.2.1'],
 ['What are $m_X$ and $R_X$ of $A\\cos(2\\pi f_0t+\\Theta)$, $\\Theta$ uniform?','$m_X=0$ and $R_X(\\tau)=\\tfrac{A^2}{2}\\cos(2\\pi f_0\\tau)$. A random amplitude gives $\\tfrac{E[A^2]}{2}\\cos(2\\pi f_0\\tau)$.','PS CH5.2.1'],
 ['When is a process wide-sense stationary?','When $m_X$ is constant and $R_X(t_1,t_2)$ depends only on $\\tau=t_1-t_2$. Then $R_X$ is even and $|R_X(\\tau)|\\le R_X(0)=P_X$.','PS CH5.2.2'],
 ['What is the autocorrelation of a sum $X+Y$?','$R_Z=R_X+R_Y+R_{XY}+R_{YX}$ and $S_Z=S_X+S_Y+2\\operatorname{Re}S_{XY}$. The cross terms vanish for uncorrelated zero-mean processes.','PS CH5.2.3, 5.2.6'],
 ['What does an LTI system do to the mean and autocorrelation?','$m_Y=m_XH(0)$, $R_{XY}(\\tau)=R_X(\\tau)*h(-\\tau)$ and $R_Y(\\tau)=R_X(\\tau)*h(\\tau)*h(-\\tau)$.','PS CH5.2.4'],
 ['What is the power spectral density?','$S_X(f)=\\mathcal F[R_X(\\tau)]$ for a WSS process, and $P_X=R_X(0)=\\int S_X(f)\\,\\mathrm{d}f$.','PS CH5.2.5'],
 ['What does a filter do to a power spectrum?','$S_Y(f)=S_X(f)|H(f)|^2$ and $S_{XY}(f)=S_X(f)H^*(f)$.','PS CH5.2.5'],
 ['What is white Gaussian noise?','A zero-mean Gaussian process with $S_n(f)=N_0/2$ and $R_n(\\tau)=\\tfrac{N_0}{2}\\delta(\\tau)$, $N_0=kT$. Samples at different times are independent.','PS CH5.3.1, 5.3.2'],
 ['What is the equivalent noise bandwidth?','$B_{neq}=\\int|H(f)|^2\\,\\mathrm{d}f/(2H_{\\max}^2)$, so filtered white noise has power $N_0B_{neq}H_{\\max}^2$. An RC lowpass has $B_{neq}=1/(4RC)$.','PS CH5.3.3'],
 ['What are the in-phase and quadrature parts of bandpass noise?','$n=n_I\\cos2\\pi f_ct-n_Q\\sin2\\pi f_ct$, with $S_{n_I}=S_{n_Q}=S_n(f-f_c)+S_n(f+f_c)$ on $|f|<W$ and $P_{n_I}=P_{n_Q}=P_n$.','PS CH5.3.3']
]},
{t:'box', kind:'ok', hd:'Method', html:'Find the mean and the autocorrelation, check that the process is WSS, and transform to $S_X(f)$. Multiply by $|H(f)|^2$ at each filter and integrate for the power. Shift and add for the in-phase and quadrature parts. Chapter 5 uses this noise model.'},

{t:'h3', text:'Projects to try'},
{t:'p', text:'Four optional projects use the chapter on real and computed signals. Each gives an aim, what it practises, a few steps and what to look for.'},
{t:'box', kind:'def', hd:'The central limit theorem with dice', html:'Roll dice, add them, and watch the histogram of the sum take the Gaussian shape.<br><b>Practises:</b> The mean and variance of a sum of independent variables. The central limit theorem, and where it is poor. The tail $Q(x)$ against a counted tail.<ol><li>Roll one die many times, or simulate it, and draw the histogram.</li><li>Repeat for the sum of two, three and ten dice.</li><li>Draw the Gaussian of the same mean and variance over each histogram.</li><li>Count how often each sum exceeds its mean by two standard deviations.</li></ol><b>Look for:</b> The histogram turns from flat to bell-shaped within a few dice. The far tail stays shorter than the Gaussian one.'},
{t:'box', kind:'def', hd:'The noise spectrum of a microphone', html:'Record silence and estimate its power spectral density.<br><b>Practises:</b> A power spectrum as an average of many short spectra. Hum lines on top of a broadband floor. The power as the area under $S_X(f)$.<ol><li>Record ten seconds in a quiet room with the gain fixed.</li><li>Cut the record into short blocks, take the squared FFT of each and average them.</li><li>Plot the average on a decibel scale against frequency.</li><li>Integrate it and compare with the mean square of the record.</li></ol><b>Look for:</b> A flat floor with narrow lines at the mains frequency and its multiples. The area matches the mean square.'},
{t:'box', kind:'def', hd:'Bandpass noise in software', html:'Filter white noise to a band, split it into $n_I$ and $n_Q$, and test their properties.<br><b>Practises:</b> The mixer-and-lowpass split of bandpass noise. Equal powers of $n$, $n_I$ and $n_Q$. Shift and add for a band that is not symmetric.<ol><li>Make white Gaussian noise and keep a band about $f_c$ through the FFT.</li><li>Multiply by $2\\cos 2\\pi f_ct$ and by $-2\\sin 2\\pi f_ct$, then lowpass filter.</li><li>Compare the three powers, and the spectra of $n_I$ and $n_Q$.</li><li>Repeat with a band on one side of $f_c$ only.</li></ol><b>Look for:</b> The three powers agree. The one-sided band gives spectra of half the height over the same width.'},
{t:'box', kind:'def', hd:'The noise bandwidth of a real filter', html:'Measure $|H(f)|^2$ of a filter in your sound card or a simple RC circuit, and find its $B_{neq}$.<br><b>Practises:</b> The equivalent noise bandwidth as an area. Why $B_{neq}$ and the $3$ dB bandwidth differ. The output power of filtered white noise.<ol><li>Play white noise through the filter and record the output.</li><li>Estimate the output spectrum and divide by the input spectrum.</li><li>Integrate the result and divide by twice its peak.</li><li>Compare with the $3$ dB bandwidth read from the same curve.</li></ol><b>Look for:</b> For a first-order filter $B_{neq}$ comes out near $\\pi/2$ times the $3$ dB bandwidth. Steeper filters bring the two closer.'}

/* ---- END OF CHAPTER ---- */
];
})();
