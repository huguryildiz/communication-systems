/* ==========================================================================
   Practice questions — Module 2.

   Thirty questions in the form of the midterm and final examination
   questions on amplitude modulation. The examination shapes: a modulated
   wave written out as a sum of cosines, from which the message, the carrier,
   the index and the powers are found; a multi-tone conventional AM signal;
   a product modulator followed by a filter, with a drawn message spectrum; a
   filter that keeps part of the sidebands; a nonlinear device and a filter
   that generate a modulated wave; and the phasing modulator with its Hilbert
   branch. Questions on what the examinations never ask (the vestigial
   sideband filter, a pulse-train modulator, the envelope detector, the
   power budget of each AM kind, multiplexing, the image frequency) take
   their shape from textbook problems: seven of the thirty, under a quarter.

   Every number is new, and every stated number has an independent check in
   verify/drills_m2.py.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const NS = 'http://www.w3.org/2000/svg';
const TAU = 2*Math.PI;

/* ---- figure helpers ---------------------------------------------------- */
const place = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const stack = (w, parts) => { let y = 0, s = '';
  parts.forEach(([svg, h]) => { s += place(svg, 0, y, w, h); y += h; });
  return `<svg viewBox="0 0 ${w} ${y}" xmlns="${NS}" role="img">${s}</svg>`; };

/* A spectrum of lines: [f, weight] pairs drawn as impulses with their weights
   written beside them. */
function lines(o){
  const a = P.Axes({w:o.w||760, h:o.h||260, xr:o.xr, yr:o.yr, xlabel:o.xl||'f\\;(\\text{kHz})', ylabel:o.yl||'|U(f)|',
    pad:{l:58,r:26,t:24,b:44}, xticksOverride:o.xt, yticksOverride:[]});
  if(o.band) o.band.forEach(([f0,f1])=>{ a.rect(f0, 0, f1, o.yr[1]*0.92, {fill:C.dec.h}); });
  o.ls.forEach(([f,w,col])=>a.impulse(f, w, {color:col||C.in, labelText:String(w)}));
  return a.svg();
}

/* ======================================================================
   The taxonomy: the examination question types of this module.
   ====================================================================== */
CONTENT.DRILLTYPES.M2 = [
  { k:'amwave', name:'A modulated wave written as a sum of cosines',
    asks:'A DSB-SC or conventional AM wave is written out as cosines. Identify the message and the carrier, draw the spectrum, and find the bandwidth, the index and the powers.',
    method:['Pair the cosines symmetric about one frequency. That frequency is $f_c$, and the offsets are the message frequencies.',
            'Write the wave back as $A_c[\\,\\cdot\\,]\\cos(2\\pi f_ct)$ with $\\cos a\\cos b=\\tfrac12[\\cos(a-b)+\\cos(a+b)]$ read backwards.',
            'The power of a sum of cosines at different frequencies is the sum of their powers, $A^2/2$ each.'],
    go:'m2-ex-dsb' },
  { k:'mixer', name:'A product modulator followed by a filter',
    asks:'A message with a drawn spectrum is multiplied by a cosine and filtered. Sketch the spectra, find the bandwidths and the energies, and design a receiver.',
    method:['Multiplying by $2\\cos(2\\pi f_0t)$ gives $M(f-f_0)+M(f+f_0)$, with no factor one half.',
            'An ideal filter keeps the part of the spectrum inside its band and nothing else.',
            'Energy or power follows from the spectrum by Parseval\'s relation, piece by piece.'],
    go:'m2-dsb-spec' },
  { k:'nonlin', name:'A nonlinear device and a filter that make a modulated wave',
    asks:'A message and a carrier pass through a square-law device. Expand the output, draw its spectrum, and choose the filter that leaves a DSB-SC or a conventional AM wave.',
    method:['Expand the square term by term and turn each product of cosines into a sum.',
            'List every term by frequency: baseband, around $f_c$ and around $2f_c$.',
            'The filter passes $f_c\\pm W$ only. It works when the band around $f_c$ does not overlap the others, which needs $f_c>3W$.'],
    go:'m2-dsb' },
  { k:'ammulti', name:'Conventional AM with a two-tone message',
    asks:'A conventional AM wave carries a message made of two tones. Find the index from the true peak of the message, draw the spectrum, write each sideband, and find the power ratios.',
    method:['The index is $a=\\max|m(t)|/A_c$. Two tones rarely peak together, so find $\\max|m(t)|$ by calculus, not by adding amplitudes.',
            'Write $\\cos2\\theta$ in terms of $\\cos\\theta$ or $\\sin\\theta$ to turn $m$ into a quadratic, and check its stationary point and both ends.',
            'The sideband power is $P_m/2$ when $s(t)=[A_c+m(t)]\\cos(2\\pi f_ct)$.'],
    go:'m2-am-power' },
  { k:'sbfilter', name:'A filter that keeps part of the sidebands',
    asks:'A DSB-SC or AM wave passes a filter with a sharp edge near the carrier. Decide which lines survive, name the result, and find what a coherent receiver gives.',
    method:['List every line of the input by frequency and amplitude, then multiply each by the filter gain at that frequency.',
            'Lines all above the carrier make USB, all below make LSB, and a partial second sideband makes a vestige.',
            'A coherent receiver adds the two lines of each tone. The output is undistorted only if $H(f_c-f)+H(f_c+f)$ is the same for every tone.'],
    go:'m2-ssb' },
  { k:'phasing', name:'The phasing modulator and its Hilbert branch',
    asks:'A modulator with an in-phase and a quadrature branch is driven by a tone or two. Derive every intermediate signal, the output, and its complex envelope.',
    method:['The Hilbert transform turns $\\cos$ into $\\sin$ and $\\sin$ into $-\\cos$.',
            'Turn each product into a sum, and let each lowpass filter drop the term above its cutoff.',
            'The sign of the combiner picks the sideband. The complex envelope of a single line at $f_c\\pm f_m$ is $Ae^{\\pm j2\\pi f_mt}$.'],
    go:'m2-ssb-hilbert-b' },
  { k:'systems', name:'Filters, detectors, multiplexing and the receiver',
    asks:'One part of an AM system is designed or checked. It may be a VSB filter, a pulse-train modulator, an envelope detector, a multiplex plan, or a superheterodyne receiver.',
    method:['Write the defining condition first: $H(f_c-f)+H(f_c+f)=1$, $1/f_c\\ll RC\\ll1/W$, or $f_{image}=f_c+2f_{IF}$.',
            'Put the given numbers into that condition, one inequality at a time.',
            'Check the answer at an edge: the lowest station, the highest tone, or the last channel.'],
    go:'m2-superhet' }
];

/* ---- shared figures ---------------------------------------------------- */
/* message, times an oscillator, then a filter; the defaults draw a product
   with 2cos(12000 pi t) and an ideal lowpass filter */
const mixerBlocks = (osc='2\\cos(12\\,000\\pi t)', filt='\\text{ideal LPF}', cut='\\text{cutoff }6\\text{ kHz}', out='y(t)', mid='s(t)') => P.blocks({w:760,h:130,items:[
  {t:'text',x:20,y:58,label:'m(t)',tex:true,anchor:'start',fs:16,color:C.in},
  {t:'arrow',x1:76,y1:62,x2:210,y2:62,color:C.in},
  {t:'box',x:210,y:38,w:48,h:48,label:'\\times',tex:true,fs:18},
  {t:'arrow',x1:234,y1:126,x2:234,y2:86,color:C.mid},
  {t:'text',x:250,y:118,label:osc,tex:true,anchor:'start',fs:14,color:C.mid},
  {t:'arrow',x1:258,y1:62,x2:420,y2:62,label:mid,tex:true,color:C.mid},
  {t:'box',x:420,y:32,w:150,h:60,label:filt,tex:true,color:C.h},
  {t:'text',x:495,y:20,label:cut,tex:true,fs:13},
  {t:'arrow',x1:570,y1:62,x2:720,y2:62,label:out,tex:true,color:C.out}
]});
const vMsg = () => { const a = P.Axes({w:760,h:250,xr:[-9,9],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'M(f)',
    pad:{l:58,r:26,t:24,b:44},xticksOverride:[-6,0,6],yticksOverride:[]});
  a.curve(f=>Math.abs(f)<=6 ? Math.abs(f)/6 : 0, {color:C.in, width:2.4, n:1200});
  a.hline(1, {color:C.muted}); a.note(6.3, 1.02, 'A', {tex:true, color:C.in});
  return a.svg(); };

/* x(t) through a square-law device and a bandpass filter */
const nonlinBlocks = (dev) => P.blocks({w:760,h:120,items:[
  {t:'text',x:20,y:58,label:'x(t)',tex:true,anchor:'start',fs:16,color:C.in},
  {t:'arrow',x1:72,y1:62,x2:200,y2:62,color:C.in},
  {t:'box',x:200,y:30,w:190,h:64,label:dev,tex:true,fs:15},
  {t:'text',x:295,y:112,label:'\\text{nonlinear device}',tex:true,fs:13},
  {t:'arrow',x1:390,y1:62,x2:500,y2:62,label:'y(t)',tex:true,color:C.mid},
  {t:'box',x:500,y:32,w:120,h:60,label:'\\text{BPF}',tex:true,color:C.h},
  {t:'arrow',x1:620,y1:62,x2:730,y2:62,label:'z(t)',tex:true,color:C.in}
]});

/* A message spectrum drawn over |f| <= X kHz, with its height named. */
const mPlot = (fn, W, X, lab) => { const a = P.Axes({w:760,h:230,xr:[-X,X],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'M(f)',
    pad:{l:58,r:26,t:24,b:44},xticksOverride:[-W,0,W],yticksOverride:[]});
  a.curve(fn, {color:C.in, width:2.4, n:1600});
  a.note(0.12*X, 1.1, lab, {tex:true, color:C.in});
  return a.svg(); };

/* Spectra drawn as panels side by side, each with its own frequency range,
   so lines a few kilohertz apart near a high carrier stay readable. A panel
   carries lines [f, weight, colour], a shaded filter band, or a draw(axes)
   callback; panels without a width share what is left of 760. */
const panels = (ps, o) => { const h = o.h||250;
  const fixed = ps.reduce((s,p)=>s+(p.w||0), 0), nAuto = ps.filter(p=>!p.w).length;
  let x = 0, out = '';
  ps.forEach((p,i)=>{ const w = p.w || (760-fixed)/nAuto, yl = p.yl || (i===0 ? (o.yl||'') : '');
    const a = P.Axes({w, h, xr:p.xr, yr:o.yr, xlabel:p.xl||'f\\;(\\text{kHz})', ylabel:yl,
      pad:{l:yl?58:22, r:30, t:24, b:44}, xticksOverride:p.xt, yticksOverride:[]});
    (p.band||[]).forEach(([f0,f1])=>{ a.rect(f0, 0, f1, o.yr[1]*0.92, {fill:C.dec.h}); });
    (p.ls||[]).forEach(([f,wt,col])=>{ a.impulse(f, wt, {color:col||C.in, labelText:String(wt)}); });
    if(p.draw) p.draw(a);
    out += place(a.svg(), x, 0, w, h); x += w; });
  return `<svg viewBox="0 0 760 ${h}" xmlns="${NS}" role="img">${out}</svg>`; };

/* A two-sided line spectrum around a carrier: the negative half mirrored on
   the left, the positive half on the right. */
const pair = o => panels([
    {xr:[-o.xr[1],-o.xr[0]], xt:o.xt.map(f=>-f).reverse(), band:(o.band||[]).map(([a,b])=>[-b,-a]),
     ls:o.ls.map(([f,w,c])=>[-f,w,c])},
    {xr:o.xr, xt:o.xt, band:o.band, ls:o.ls}],
  {yr:o.yr, yl:o.yl||'|U(f)|', h:o.h});

/* the triangle (1-|f|/W) convolved with itself, scaled to a peak of 1 */
const tconv = (f, W) => { if(Math.abs(f)>=2*W) return 0;
  const n = 120, lo = Math.max(-W, f-W), hi = Math.min(W, f+W), dx = (hi-lo)/n;
  let s = 0;
  for(let i=0;i<n;i++){ const x = lo+(i+0.5)*dx; s += (1-Math.abs(x)/W)*(1-Math.abs(f-x)/W); }
  return s*dx/(2*W/3); };

/* two frequency translations in a row, each a product and a bandpass filter */
const twoStage = () => P.blocks({w:760,h:150,items:[
  {t:'text',x:10,y:58,label:'m(t)',tex:true,anchor:'start',fs:16,color:C.in},
  {t:'arrow',x1:56,y1:62,x2:100,y2:62,color:C.in},
  {t:'box',x:100,y:40,w:44,h:44,label:'\\times',tex:true,fs:18},
  {t:'arrow',x1:122,y1:140,x2:122,y2:84,color:C.mid},
  {t:'text',x:134,y:134,label:'2\\cos(2\\pi\\,20\\,000\\,t)',tex:true,anchor:'start',fs:13,color:C.mid},
  {t:'arrow',x1:144,y1:62,x2:210,y2:62,color:C.mid},
  {t:'box',x:210,y:34,w:110,h:56,label:'\\text{BPF}',tex:true,color:C.h},
  {t:'text',x:265,y:20,label:'20\\text{ to }23\\text{ kHz}',tex:true,fs:13},
  {t:'arrow',x1:320,y1:62,x2:420,y2:62,label:'x(t)',tex:true,color:C.in},
  {t:'box',x:420,y:40,w:44,h:44,label:'\\times',tex:true,fs:18},
  {t:'arrow',x1:442,y1:140,x2:442,y2:84,color:C.mid},
  {t:'text',x:454,y:134,label:'2\\cos(2\\pi\\,10^{5}t)',tex:true,anchor:'start',fs:13,color:C.mid},
  {t:'arrow',x1:464,y1:62,x2:530,y2:62,color:C.mid},
  {t:'box',x:530,y:34,w:120,h:56,label:'\\text{BPF}',tex:true,color:C.h},
  {t:'text',x:590,y:20,label:'120\\text{ to }123\\text{ kHz}',tex:true,fs:13},
  {t:'arrow',x1:650,y1:62,x2:740,y2:62,label:'y(t)',tex:true,color:C.out}
]});

/* a square-law device, a bandpass filter, a product and a lowpass filter */
const chainBlocks = () => P.blocks({w:760,h:130,items:[
  {t:'text',x:8,y:58,label:'x(t)',tex:true,anchor:'start',fs:16,color:C.in},
  {t:'arrow',x1:50,y1:62,x2:96,y2:62,color:C.in},
  {t:'box',x:96,y:34,w:90,h:56,label:'(\\,\\cdot\\,)^{2}',tex:true,fs:16},
  {t:'arrow',x1:186,y1:62,x2:266,y2:62,label:'y_1',tex:true,color:C.mid},
  {t:'box',x:266,y:34,w:90,h:56,label:'\\text{BPF}',tex:true,color:C.h},
  {t:'arrow',x1:356,y1:62,x2:430,y2:62,label:'y_2',tex:true,color:C.mid},
  {t:'box',x:430,y:40,w:44,h:44,label:'\\times',tex:true,fs:18},
  {t:'arrow',x1:452,y1:126,x2:452,y2:84,color:C.mid},
  {t:'text',x:466,y:120,label:'\\cos(2\\pi f_0t)',tex:true,anchor:'start',fs:13,color:C.mid},
  {t:'arrow',x1:474,y1:62,x2:560,y2:62,label:'y_3',tex:true,color:C.mid},
  {t:'box',x:560,y:34,w:90,h:56,label:'\\text{LPF}',tex:true,color:C.h},
  {t:'arrow',x1:650,y1:62,x2:740,y2:62,label:'y_4',tex:true,color:C.out}
]});

/* the two-branch modulator of the examination: one oscillator, a Hilbert
   transform of it for the lower branch, and a subtractor */
const weaverBlocks = () => P.blocks({w:760,h:330,items:[
  {t:'text',x:10,y:166,label:'m(t)',tex:true,anchor:'start',fs:16,color:C.in},
  {t:'line',d:'M62,170 H90 V60 H122',color:C.in},
  {t:'arrow',x1:116,y1:60,x2:130,y2:60,color:C.in},
  {t:'line',d:'M90,170 V280 H122',color:C.in},
  {t:'arrow',x1:116,y1:280,x2:130,y2:280,color:C.in},
  {t:'box',x:130,y:38,w:44,h:44,label:'\\times',tex:true,fs:18},
  {t:'arrow',x1:174,y1:60,x2:236,y2:60,label:'u_1',tex:true,color:C.mid},
  {t:'box',x:236,y:32,w:84,h:56,label:'\\text{LPF}',tex:true,color:C.h},
  {t:'arrow',x1:320,y1:60,x2:400,y2:60,label:'u_2',tex:true,color:C.mid},
  {t:'box',x:400,y:38,w:44,h:44,label:'\\times',tex:true,fs:18},
  {t:'line',d:'M444,60 H600 V156',color:C.mid},
  {t:'text',x:522,y:46,label:'u_3',tex:true,fs:15,color:C.mid},
  {t:'box',x:130,y:258,w:44,h:44,label:'\\times',tex:true,fs:18},
  {t:'arrow',x1:174,y1:280,x2:236,y2:280,label:'u_4',tex:true,color:C.mid},
  {t:'box',x:236,y:252,w:84,h:56,label:'\\text{LPF}',tex:true,color:C.h},
  {t:'arrow',x1:320,y1:280,x2:400,y2:280,label:'u_5',tex:true,color:C.mid},
  {t:'box',x:400,y:258,w:44,h:44,label:'\\times',tex:true,fs:18},
  {t:'line',d:'M444,280 H600 V184',color:C.mid},
  {t:'text',x:522,y:266,label:'u_6',tex:true,fs:15,color:C.mid},
  {t:'box',x:225,y:146,w:120,h:48,label:'2\\cos(2\\pi f_0t)',tex:true,fs:14,color:C.mid},
  {t:'line',d:'M285,146 V126 H152',color:C.mid},
  {t:'arrow',x1:152,y1:126,x2:152,y2:82,color:C.mid},
  {t:'line',d:'M285,126 H422',color:C.mid},
  {t:'arrow',x1:422,y1:126,x2:422,y2:82,color:C.mid},
  {t:'line',d:'M285,194 V202 H152 V206',color:C.mid},
  {t:'line',d:'M285,202 H422 V206',color:C.mid},
  {t:'box',x:132,y:206,w:40,h:32,label:'\\mathcal{H}',tex:true,fs:15},
  {t:'box',x:402,y:206,w:40,h:32,label:'\\mathcal{H}',tex:true,fs:15},
  {t:'arrow',x1:152,y1:238,x2:152,y2:258,color:C.mid},
  {t:'arrow',x1:422,y1:238,x2:422,y2:258,color:C.mid},
  {t:'sum',x:600,y:170},
  {t:'text',x:584,y:146,label:'+',tex:true,fs:15},
  {t:'text',x:584,y:202,label:'-',tex:true,fs:15},
  {t:'arrow',x1:614,y1:170,x2:740,y2:170,label:'s(t)',tex:true,color:C.in}
]});

/* the phasing modulator with its carriers named */
const phasingBlocks = (cosL, sinL) => P.blocks({w:560,h:330,items:[
  {t:'text',x:14,y:156,label:'m(t)',tex:true,anchor:'start',fs:16,color:C.in},
  {t:'line',d:'M66,160 H110 V70 H200',color:C.in},
  {t:'arrow',x1:190,y1:70,x2:240,y2:70,color:C.in},
  {t:'line',d:'M110,160 V250 H130',color:C.in},
  {t:'box',x:130,y:222,w:100,h:56,label:'\\text{Hilbert}',tex:true,fs:15,color:C.h},
  {t:'arrow',x1:230,y1:250,x2:280,y2:250,label:'\\hat m(t)',tex:true,color:C.mid},
  {t:'box',x:240,y:48,w:44,h:44,label:'\\times',tex:true,fs:18},
  {t:'box',x:280,y:228,w:44,h:44,label:'\\times',tex:true,fs:18},
  {t:'arrow',x1:262,y1:6,x2:262,y2:48,color:C.mid},
  {t:'text',x:274,y:20,label:cosL,tex:true,anchor:'start',fs:14,color:C.mid},
  {t:'arrow',x1:302,y1:322,x2:302,y2:272,color:C.mid},
  {t:'text',x:316,y:316,label:sinL,tex:true,anchor:'start',fs:14,color:C.mid},
  {t:'line',d:'M284,70 H400 V146',color:C.mid},
  {t:'line',d:'M324,250 H400 V174',color:C.mid},
  {t:'sum',x:400,y:160},
  {t:'text',x:386,y:134,label:'+',tex:true,fs:15},
  {t:'text',x:386,y:196,label:'-',tex:true,fs:15},
  {t:'arrow',x1:414,y1:160,x2:540,y2:160,label:'u(t)',tex:true,color:C.in}
]});

/* the VSB filter: zero below 99 kHz, a linear ramp to 101 kHz, one to 104 kHz */
const vsbGain = f => (f<99||f>104) ? 0 : f<101 ? (f-99)/2 : 1;
const vsbH = () => { const a = P.Axes({w:760,h:240,xr:[96,106],yr:[0,1.3],xlabel:'f\\;(\\text{kHz}),\\ f>0',ylabel:'H(f)',
    pad:{l:58,r:26,t:24,b:44},xticksOverride:[97,99,100,101,103,104],yticksOverride:[0,0.5,1]});
  a.curve(vsbGain, {color:C.h, width:2.4, n:1600});
  return a.svg(); };

/* twenty-four SSB channels in four groups of six, filling 60 to 156 kHz */
const fdmFig = () => { const a = P.Axes({w:760,h:240,xr:[54,162],yr:[0,1.6],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{FDM band}',
    pad:{l:58,r:26,t:24,b:44},xticksOverride:[60,84,108,132,156],yticksOverride:[]});
  [0,1,2,3].forEach(g=>{ const col = g%2 ? C.mid : C.in, f0 = 60+24*g;
    const on = f => (f>=f0 && f<f0+24 && ((f-f0)%4)<3.4) ? 1 : 0;
    a.area(on, f0, f0+24, {color:g%2 ? C.dec.mid : C.dec.in, n:1200});
    a.curve(on, {color:col, width:1.8, n:2400});
    a.note(f0+12, 1.3, 'F_{'+(g+1)+'}='+(48+24*g), {tex:true, anchor:'middle', color:col, fs:13}); });
  return a.svg(); };

/* the station, the oscillator and the image, each 450 kHz apart */
const imgFig = () => { const a = P.Axes({w:760,h:250,xr:[400,1800],yr:[0,1.45],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{RF input}',
    pad:{l:58,r:26,t:24,b:44},xticksOverride:[530,700,1150,1600,1700],yticksOverride:[]});
  a.rect(530, 0, 1700, 0.06, {fill:C.dec.in});
  a.impulse(700, 1, {color:C.in, label:false}); a.impulse(1150, 0.7, {color:C.mid, label:false}); a.impulse(1600, 1, {color:C.err, label:false});
  a.span(700, 1150, 1.15, '450', {tex:true, color:C.mid}); a.span(1150, 1600, 1.15, '450', {tex:true, color:C.mid});
  a.note(700, 1.32, '\\text{station}', {tex:true, anchor:'middle', color:C.in, fs:13});
  a.note(1150, 0.82, 'f_{LO}', {tex:true, anchor:'middle', color:C.mid, fs:13});
  a.note(1600, 1.32, '\\text{image}', {tex:true, anchor:'middle', color:C.err, fs:13});
  return a.svg(); };

/* an even pulse train of period 10 microseconds and duty cycle one half */
const pulseFig = () => { const a = P.Axes({w:760,h:220,xr:[-17,17],yr:[-0.2,1.35],xlabel:'t\\;(\\mu\\text{s})',ylabel:'p(t)',
    pad:{l:58,r:26,t:24,b:44},xticksOverride:[-10,-2.5,0,2.5,10],yticksOverride:[]});
  a.curve(t=>Math.abs(t-10*Math.round(t/10))<2.5 ? 1 : 0, {color:C.mid, width:2.2, n:3400});
  a.note(3.1, 1.08, '1', {tex:true, color:C.mid});
  return a.svg(); };

/* ======================================================================
   The questions.
   ====================================================================== */
CONTENT.DRILL = CONTENT.DRILL.concat([

/* ---- a product modulator followed by a filter ------------------------- */
{ id:'D2-01', module:'M2', type:'mixer', src:'S1718 MT1 Q1',
  stem:'Consider the following communication system. The message $m(t)$ is an energy signal whose Fourier transform is $M(f)=A|f|/W$ for $|f|\\le W$ and zero elsewhere, with $W=6$ kHz, as drawn below. The lowpass filter is ideal with a cutoff frequency of $6$ kHz. According to the information given above,',
  figure: () => stack(760, [[mixerBlocks(),130],[vMsg(),250]]),
  parts:['[6 pts] Sketch the magnitude spectrum of $s(t)$ and determine its bandwidth.',
         '[6 pts] Sketch the magnitude spectrum of $y(t)$ and determine its bandwidth.',
         '[7 pts] If the energy of the message is $0.4$ J, determine the value of $A$, and calculate the energy of $y(t)$.',
         '[6 pts] Design a demodulating system that recovers $m(t)$ from $y(t)$.'],
  sol:'<b>Given.</b> $M(f)=A|f|/W$ for $|f|\\le W$, $W=6$ kHz. The carrier is $2\\cos(12\\,000\\pi t)=2\\cos(2\\pi\\,6000\\,t)$, so $f_0=6$ kHz. The ideal lowpass filter passes $|f|<6$ kHz.<br>'
     +'<b>Find.</b> $|S(f)|$ and its bandwidth, $|Y(f)|$ and its bandwidth, $A$, the energy of $y(t)$, and a demodulator.<br>'
     +'<b>Method.</b> A product with $2\\cos(2\\pi f_0t)$ moves $M(f)$ to $\\pm f_0$ with no factor one half. The filter then keeps the part below $6$ kHz. Parseval\'s relation gives the energy from $|M(f)|^2$.<br>'
     +'<b>Solution — (a).</b> Write the cosine as two exponentials and shift. $$\\begin{aligned}s(t)&=m(t)\\,e^{j2\\pi f_0t}+m(t)\\,e^{-j2\\pi f_0t}\\\\S(f)&=M(f-f_0)+M(f+f_0)\\end{aligned}$$ '
     +'For $0<f<12$ kHz only the first copy is nonzero, and it equals $A|f-6|/6$ with $f$ in kHz. It is $A$ at $f=0$, falls to $0$ at $f=6$ kHz and rises to $A$ at $f=12$ kHz. The negative frequencies are the mirror image. '
     +'This is a DSB-SC wave of a message of bandwidth $W=6$ kHz, so its bandwidth is $B_T=2W=12$ kHz.<br>'
     +'<b>Solution — (b).</b> The filter keeps $|f|<6$ kHz. There $S(f)=A|f-6|/6=A(6-f)/6$ for $0\\le f<6$. $$Y(f)=A\\Bigl(1-\\frac{|f|}{W}\\Bigr),\\quad |f|<W$$ '
     +'The low frequencies of $m(t)$ now sit at the top of the band and the high ones at the bottom. The spectrum is inverted, and the bandwidth of $y(t)$ is still $6$ kHz.<br>'
     +'<b>Solution — (c).</b> Use Parseval\'s relation with $f$ in hertz. The integrand is even, so take twice the integral over $f>0$. '
     +'$$\\begin{aligned}E_m&=\\int_{-W}^{W}\\Bigl(\\frac{A|f|}{W}\\Bigr)^{2}df=\\frac{2A^{2}}{W^{2}}\\int_{0}^{W}f^{2}\\,df\\\\&=\\frac{2A^{2}}{W^{2}}\\cdot\\frac{W^{3}}{3}=\\frac{2A^{2}W}{3}\\end{aligned}$$ '
     +'Set this equal to $0.4$ J and solve. $$A^{2}=\\frac{3(0.4)}{2(6000)}=10^{-4},\\qquad A=0.01$$ '
     +'For $y(t)$, substitute $u=W-f$, so $u$ runs from $W$ to $0$ as $f$ runs from $0$ to $W$. $$E_y=2A^{2}\\int_{0}^{W}\\Bigl(1-\\frac{f}{W}\\Bigr)^{2}df=\\frac{2A^{2}}{W^{2}}\\int_{0}^{W}u^{2}\\,du=\\frac{2A^{2}W}{3}=0.4\\ \\text{J}$$<br>'
     +'<b>Solution — (d).</b> Pass $y(t)$ through the same system: multiply by $2\\cos(2\\pi\\,6000\\,t)$ and keep $|f|<6$ kHz. Inside $|f|<W$ the filter keeps one copy from each side. '
     +'$$\\begin{aligned}Y(f-f_0)&=A\\Bigl(1-\\frac{f_0-f}{W}\\Bigr)=\\frac{Af}{W},\\quad 0<f<W\\\\Y(f+f_0)&=A\\Bigl(1-\\frac{f+f_0}{W}\\Bigr)=\\frac{A|f|}{W},\\quad -W<f<0\\end{aligned}$$ '
     +'Here $f_0=W=6$ kHz. Together they give $A|f|/W=M(f)$, so the output is $m(t)$.<br>'
     +'<b>Check.</b> Inversion only reorders the frequencies, so it cannot change the energy: $E_y=E_m=0.4$ J. At $f=0$, $|Y(0)|=A=|M(\\pm W)|$, as the inversion requires.',
  figSol: () => {
    const a = P.Axes({w:760,h:250,xr:[-14,14],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'|S(f)|',pad:{l:58,r:26,t:24,b:44},
      xticksOverride:[-12,-6,0,6,12],yticksOverride:[]});
    a.curve(f=>Math.abs(f)<=12 ? Math.abs(Math.abs(f)-6)/6 : 0, {color:C.mid, width:2.4, n:1600});
    a.rect(-6, 0, 6, 1.2, {fill:C.dec.h});
    a.note(6.3, 1.02, 'A', {tex:true, color:C.mid});
    const b = P.Axes({w:760,h:250,xr:[-14,14],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'|Y(f)|',pad:{l:58,r:26,t:24,b:44},
      xticksOverride:[-12,-6,0,6,12],yticksOverride:[]});
    b.area(f=>Math.abs(f)<6 ? 1-Math.abs(f)/6 : 0, -6, 6, {color:C.dec.out});
    b.curve(f=>Math.abs(f)<6 ? 1-Math.abs(f)/6 : 0, {color:C.out, width:2.4, n:1600});
    b.note(0.4, 1.06, 'A', {tex:true, color:C.out});
    return stack(760, [[a.svg(),250],[b.svg(),250]]); },
  err:'Common error: halving the copies. The carrier here is $2\\cos(2\\pi f_0t)$, so each copy keeps the full height $A$, not $A/2$.',
  teach:'This is a speech scrambler. Ask what a listener hears from $y(t)$, then why a second pass undoes it.' },

/* ---- a nonlinear device that makes DSB-SC ----------------------------- */
{ id:'D2-02', module:'M2', type:'nonlin', src:'S1617 MT1 Q4',
  stem:'Consider the AM scheme below, in which the nonlinear device has the input–output relation $y(t)=0.5\\,x^{2}(t)$. The input is $x(t)=m(t)+4\\cos(2\\pi f_ct)$ with $f_c=20$ kHz, and the message is $m(t)=2\\cos(2\\pi\\,3000\\,t)$. It is desired that $z(t)$ be a double-sideband suppressed-carrier (DSB-SC) wave. According to the information given above,',
  figure: () => nonlinBlocks('y=0.5\\,x^{2}'),
  parts:['[8 pts] Derive the mathematical expression for $y(t)$ as a sum of cosines.',
         '[6 pts] Sketch the amplitude spectrum of $y(t)$.',
         '[6 pts] Design the filter such that $z(t)$ is a DSB-SC wave. State its type, center frequency, bandwidth and cutoff frequencies, and write $z(t)$.',
         '[5 pts] For a message of bandwidth $W$, find the smallest carrier frequency for which such a filter exists.'],
  sol:'<b>Given.</b> $y=0.5x^{2}$, $x(t)=2\\cos a+4\\cos b$ with $a=2\\pi\\,3000\\,t$ and $b=2\\pi\\,20\\,000\\,t$.<br>'
     +'<b>Find.</b> $y(t)$, its spectrum, the filter and $z(t)$, and the condition on $f_c$.<br>'
     +'<b>Method.</b> Square the sum, then turn every product of cosines into a sum. Sort the terms by frequency and keep the pair around $f_c$.<br>'
     +'<b>Solution — (a).</b> Expand the square. $$\\begin{aligned}y(t)&=0.5\\bigl(4\\cos^{2}a+16\\cos a\\cos b+16\\cos^{2}b\\bigr)\\\\&=2\\cos^{2}a+8\\cos a\\cos b+8\\cos^{2}b\\end{aligned}$$ '
     +'Use $\\cos^{2}x=\\tfrac12(1+\\cos2x)$ and $\\cos a\\cos b=\\tfrac12[\\cos(b-a)+\\cos(b+a)]$. $$\\begin{aligned}y(t)&=1+\\cos2a+4\\cos(b-a)+4\\cos(b+a)+4+4\\cos2b\\\\&=5+\\cos(2\\pi\\,6000\\,t)+4\\cos(2\\pi\\,17\\,000\\,t)\\\\&\\quad+4\\cos(2\\pi\\,23\\,000\\,t)+4\\cos(2\\pi\\,40\\,000\\,t)\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> A constant $5$ gives an impulse of weight $5$ at $f=0$. Each cosine $B\\cos(2\\pi f_0t)$ gives two impulses of weight $B/2$ at $\\pm f_0$: weight $0.5$ at $\\pm6$ kHz and weight $2$ at $\\pm17$, $\\pm23$ and $\\pm40$ kHz.<br>'
     +'<b>Solution — (c).</b> The DSB-SC part is the pair at $f_c\\mp3$ kHz. $$z(t)=4\\cos(2\\pi\\,17\\,000\\,t)+4\\cos(2\\pi\\,23\\,000\\,t)=8\\cos(2\\pi\\,3000\\,t)\\cos(2\\pi\\,20\\,000\\,t)$$ '
     +'So $z(t)=4\\,m(t)\\cos(2\\pi f_ct)$. Use an ideal bandpass filter centred at $20$ kHz with bandwidth $2W=6$ kHz, so cutoffs $17$ and $23$ kHz. Any lower edge between $6$ and $17$ kHz and any upper edge between $23$ and $40$ kHz also works.<br>'
     +'<b>Solution — (d).</b> The square $m^{2}(t)$ occupies $|f|\\le2W$, and the band of interest starts at $f_c-W$. They must not overlap. $$f_c-W>2W\\quad\\Longrightarrow\\quad f_c>3W$$ '
     +'The term at $2f_c$ starts at $2f_c$, which is above $f_c+W$ whenever $f_c>W$. So the smallest carrier frequency is $3W$.<br>'
     +'<b>Check.</b> Here $3W=9$ kHz $<20$ kHz, so the filter exists. The DSB-SC term is $2(0.5)\\,m(t)\\cdot4\\cos b=4m(t)\\cos b$, the same as $z(t)$.',
  figSol: () => lines({xr:[-45,45], yr:[0,6.2], xt:[-40,-23,-17,-6,0,6,17,23,40], yl:'|Y(f)|', band:[[17,23],[-23,-17]],
    ls:[[0,5,C.mid],[-6,0.5,C.mid],[6,0.5,C.mid],[-17,2],[17,2],[-23,2],[23,2],[-40,2,C.mid],[40,2,C.mid]]}),
  err:'Common error: keeping the linear term. A device $y=x+0.5x^{2}$ also passes $4\\cos(2\\pi f_ct)$ through the filter, and the result is conventional AM, not DSB-SC.',
  teach:'Compare with the make-up question, where the device has a linear term. Ask which term of the expansion decides between DSB-SC and conventional AM.' },

/* ---- a DSB-SC wave written out --------------------------------------- */
{ id:'D2-03', module:'M2', type:'amwave', src:'S1617 MT1 Q3',
  stem:'A DSB-SC AM wave is given as $u(t)=6\\cos(19\\,000\\pi t)+6\\cos(21\\,000\\pi t)$. The carrier amplitude is $A_c=4$. According to the information given above,',
  parts:['[7 pts] Determine the message signal $m(t)$ and the carrier $c(t)$.',
         '[6 pts] Sketch the magnitude spectrum of $u(t)$ and find its bandwidth.',
         '[6 pts] Calculate the power of $u(t)$ in two ways: from its cosines and from $A_c^{2}P_m/2$.',
         '[6 pts] The receiver multiplies $u(t)$ by $\\cos(2\\pi f_ct+40^\\circ)$ and filters with an ideal lowpass filter. Find the output and the loss of output power in dB.'],
  sol:'<b>Given.</b> $u(t)=6\\cos(2\\pi\\,9500\\,t)+6\\cos(2\\pi\\,10\\,500\\,t)$ and $A_c=4$.<br>'
     +'<b>Find.</b> $m(t)$, $c(t)$, $U(f)$, $B_T$, $P_u$, the demodulated output and its power loss.<br>'
     +'<b>Method.</b> The two frequencies are symmetric about $10$ kHz. Read $\\cos a\\cos b=\\tfrac12[\\cos(a-b)+\\cos(a+b)]$ backwards to write $u(t)$ as a product.<br>'
     +'<b>Solution — (a).</b> The centre is $f_c=(9500+10\\,500)/2=10$ kHz and the offset is $500$ Hz. $$u(t)=12\\cos(2\\pi\\,500\\,t)\\cos(2\\pi\\,10^{4}t)$$ '
     +'Match this with $A_cm(t)\\cos(2\\pi f_ct)$ and $A_c=4$. $$m(t)=3\\cos(2\\pi\\,500\\,t),\\qquad c(t)=4\\cos(2\\pi\\,10^{4}t)$$<br>'
     +'<b>Solution — (b).</b> Each cosine of amplitude $6$ gives two impulses of weight $3$. $$U(f)=3\\bigl[\\delta(f\\mp9500)+\\delta(f\\mp10\\,500)\\bigr]$$ '
     +'The positive band runs from $9.5$ to $10.5$ kHz, so $B_T=1$ kHz $=2W$ with $W=500$ Hz.<br>'
     +'<b>Solution — (c).</b> A cosine of amplitude $6$ has power $6^{2}/2=18$ W, so $P_u=18+18=36$ W. From the formula, $P_m=3^{2}/2=4.5$ W. $$P_u=\\frac{A_c^{2}P_m}{2}=\\frac{16(4.5)}{2}=36\\ \\text{W}$$<br>'
     +'<b>Solution — (d).</b> The coherent output with phase error $\\phi$ is $\\tfrac{A_c}{2}m(t)\\cos\\phi$. $$y(t)=\\frac42\\cdot3\\cos(2\\pi\\,500\\,t)\\cos40^\\circ=4.596\\cos(2\\pi\\,500\\,t)$$ '
     +'Its power is $4.596^{2}/2=10.56$ W, against $6^{2}/2=18$ W for $\\phi=0$. $$10\\log_{10}\\frac{18}{10.56}=-10\\log_{10}\\cos^{2}40^\\circ=2.32\\ \\text{dB}$$<br>'
     +'<b>Check.</b> $\\cos^{2}40^\\circ=0.5868$ and $18(0.5868)=10.56$ W, the same output power.',
  figSol: () => { const a = P.Axes({w:760,h:260,xr:[-12.5,12.5],yr:[0,4.2],xlabel:'f\\;(\\text{kHz})',ylabel:'|U(f)|',
      pad:{l:58,r:26,t:24,b:44},xticksOverride:[-10.5,-9.5,0,9.5,10.5],yticksOverride:[]});
    [-10.5,-9.5,9.5,10.5].forEach(f=>a.impulse(f, 3, {color:C.in, label:false}));
    a.note(10, 3.55, '3\\ \\text{each}', {tex:true, anchor:'middle', color:C.in});
    a.note(-10, 3.55, '3\\ \\text{each}', {tex:true, anchor:'middle', color:C.in});
    return a.svg(); },
  err:'Common error: taking $m(t)=12\\cos(2\\pi\\,500\\,t)$. The amplitude $12$ is $A_c$ times the message amplitude, so with $A_c=4$ the message amplitude is $3$.',
  teach:'Without $A_c$ the split between carrier and message is not unique. Ask what changes in (a) and what does not if $A_c=2$.' },

/* ---- conventional AM and DSB-SC waves written out --------------------- */
{ id:'D2-04', module:'M2', type:'amwave', src:'S1718 Final Q1',
  stem:'A conventional AM wave is given as $u(t)=4\\cos(19\\,000\\pi t)+20\\cos(20\\,000\\pi t)+4\\cos(21\\,000\\pi t)$. According to the information given above,',
  parts:['[6 pts] Sketch the magnitude spectrum of $u(t)$ and find its bandwidth.',
         '[7 pts] Write $u(t)$ as $A_c[1+a\\,m_n(t)]\\cos(2\\pi f_ct)$ with $\\max|m_n(t)|=1$. Determine the carrier $c(t)$ and the normalised message $m_n(t)$.',
         '[5 pts] Find the modulation index $a$.',
         '[7 pts] Determine the ratio of the sideband power to the carrier power, and the power efficiency.'],
  sol:'<b>Given.</b> Three cosines at $9.5$, $10$ and $10.5$ kHz with amplitudes $4$, $20$ and $4$.<br>'
     +'<b>Find.</b> $|U(f)|$, $B_T$, $c(t)$, $m_n(t)$, $a$, $P_{sb}/P_c$ and the efficiency $\\eta$.<br>'
     +'<b>Method.</b> The middle cosine is the carrier. The pair symmetric about it is the two sidebands. Read $\\cos x\\cos y=\\tfrac12[\\cos(x-y)+\\cos(x+y)]$ backwards to rebuild the product.<br>'
     +'<b>Solution — (a).</b> A cosine $B\\cos(2\\pi f_0t)$ gives two impulses of weight $B/2$ at $\\pm f_0$. So $|U(f)|$ has weight $10$ at $\\pm10$ kHz and weight $2$ at $\\pm9.5$ and $\\pm10.5$ kHz. '
     +'$$B_T=10.5-9.5=1\\ \\text{kHz}$$<br>'
     +'<b>Solution — (b).</b> Combine the two sidebands into one product, with $x=2\\pi\\,500\\,t$ and $y=2\\pi\\,10^{4}t$. '
     +'$$\\begin{aligned}4\\cos(2\\pi\\,9500\\,t)+4\\cos(2\\pi\\,10\\,500\\,t)&=4\\cdot2\\cos x\\cos y\\\\&=8\\cos(2\\pi\\,500\\,t)\\cos(2\\pi\\,10^{4}t)\\end{aligned}$$ '
     +'Add the carrier and take $20$ out of the bracket. $$\\begin{aligned}u(t)&=\\bigl[20+8\\cos(2\\pi\\,500\\,t)\\bigr]\\cos(2\\pi\\,10^{4}t)\\\\&=20\\bigl[1+0.4\\cos(2\\pi\\,500\\,t)\\bigr]\\cos(2\\pi\\,10^{4}t)\\end{aligned}$$ '
     +'So $c(t)=20\\cos(2\\pi\\,10^{4}t)$ and $m_n(t)=\\cos(2\\pi\\,500\\,t)$, whose largest magnitude is $1$.<br>'
     +'<b>Solution — (c).</b> The factor in front of $m_n(t)$ is the index, so $a=0.4$.<br>'
     +'<b>Solution — (d).</b> A cosine of amplitude $B$ has power $B^{2}/2$. $$P_c=\\frac{20^{2}}{2}=200\\ \\text{W},\\qquad P_{sb}=2\\cdot\\frac{4^{2}}{2}=16\\ \\text{W}$$ '
     +'$$\\frac{P_{sb}}{P_c}=\\frac{16}{200}=0.08,\\qquad \\eta=\\frac{P_{sb}}{P_c+P_{sb}}=\\frac{16}{216}=7.41\\%$$<br>'
     +'<b>Check.</b> For a tone, $P_{sb}/P_c=a^{2}/2=0.16/2=0.08$. The efficiency is $a^{2}/(2+a^{2})=0.16/2.16=0.0741$.',
  figSol: () => pair({xr:[9.2,10.8], yr:[0,12], xt:[9.5,10,10.5], ls:[[9.5,2],[10,10,C.mid],[10.5,2]]}),
  err:'Common error: taking $a=4/20=0.2$. Each sideband has amplitude $A_ca/2$, so $a=2(4)/20=0.4$.',
  teach:'Ask which index makes the sidebands carry one third of the total power, and why $a\\le1$ caps the efficiency there.' },

{ id:'D2-05', module:'M2', type:'amwave', src:'S1617 MT1 Q3',
  stem:'A conventional AM wave is $u(t)=[A+6\\cos(4000\\pi t)]\\cos(10^{5}\\pi t)$, where $A>0$ is a constant. According to the information given above,',
  parts:['[6 pts] Find $A$ so that the modulation index is $a=0.75$.',
         '[6 pts] With this $A$, sketch the magnitude spectrum of $u(t)$ and find its bandwidth.',
         '[7 pts] Calculate the carrier power, the sideband power and the power efficiency.',
         '[6 pts] Find the largest and the smallest value of the envelope. Repeat for $A=4$, and state what an envelope detector gives then.'],
  sol:'<b>Given.</b> $u(t)=[A+6\\cos(2\\pi\\,2000\\,t)]\\cos(2\\pi\\,50\\,000\\,t)$, so $f_c=50$ kHz and the tone is at $2$ kHz.<br>'
     +'<b>Find.</b> $A$, $|U(f)|$, $B_T$, $P_c$, $P_{sb}$, $\\eta$, and the envelope for two values of $A$.<br>'
     +'<b>Method.</b> Take $A$ out of the bracket to read the index. Then expand the product into cosines for the spectrum and the powers.<br>'
     +'<b>Solution — (a).</b> Write the bracket with a leading $1$. $$u(t)=A\\Bigl[1+\\frac{6}{A}\\cos(2\\pi\\,2000\\,t)\\Bigr]\\cos(2\\pi\\,50\\,000\\,t)$$ '
     +'The cosine has largest magnitude $1$, so $a=6/A$. Set $6/A=0.75$, which gives $A=8$.<br>'
     +'<b>Solution — (b).</b> Expand with $\\cos x\\cos y=\\tfrac12[\\cos(y-x)+\\cos(y+x)]$. $$u(t)=8\\cos(2\\pi\\,50\\,000\\,t)+3\\cos(2\\pi\\,48\\,000\\,t)+3\\cos(2\\pi\\,52\\,000\\,t)$$ '
     +'The spectrum has weight $4$ at $\\pm50$ kHz and weight $1.5$ at $\\pm48$ and $\\pm52$ kHz. $$B_T=52-48=4\\ \\text{kHz}$$<br>'
     +'<b>Solution — (c).</b> Each cosine of amplitude $B$ has power $B^{2}/2$. $$P_c=\\frac{8^{2}}{2}=32\\ \\text{W},\\qquad P_{sb}=2\\cdot\\frac{3^{2}}{2}=9\\ \\text{W}$$ '
     +'$$\\eta=\\frac{P_{sb}}{P_c+P_{sb}}=\\frac{9}{41}=21.95\\%$$<br>'
     +'<b>Solution — (d).</b> The envelope is $8+6\\cos(2\\pi\\,2000\\,t)$. It runs from $8+6=14$ down to $8-6=2$. '
     +'For $A=4$ the bracket is $4+6\\cos(2\\pi\\,2000\\,t)$, which runs from $10$ down to $-2$. The index is $6/4=1.5$, so the wave is overmodulated. '
     +'The envelope is $|4+6\\cos(2\\pi\\,2000\\,t)|$. Its largest value is $10$, and its smallest is $0$, where $\\cos(2\\pi\\,2000\\,t)=-2/3$. '
     +'An envelope detector gives $|4+6\\cos(2\\pi\\,2000\\,t)|$. Where the bracket is negative, the output folds up instead of following it, so the message is distorted.<br>'
     +'<b>Check.</b> For a tone, $\\eta=a^{2}/(2+a^{2})=0.5625/2.5625=0.2195$. The total power is $32+9=41$ W.',
  figSol: () => pair({xr:[47,53], yr:[0,5], xt:[48,50,52], ls:[[48,1.5],[50,4,C.mid],[52,1.5]]}),
  err:'Common error: reading the index as $A/6$. The index is the message peak over the carrier amplitude, $6/A$.',
  teach:'Draw $|4+6\\cos\\theta|$ beside $4+6\\cos\\theta$ over one period. Ask where the two differ, and how long that part lasts.' },

{ id:'D2-06', module:'M2', type:'amwave', src:'S1617 MT1 Q3',
  stem:'A modulated wave is $u(t)=10\\cos(2\\pi\\,98\\,000\\,t)+5\\cos(2\\pi\\,99\\,000\\,t)+5\\cos(2\\pi\\,101\\,000\\,t)+10\\cos(2\\pi\\,102\\,000\\,t)$. It was made with a carrier of amplitude $A_c=5$. According to the information given above,',
  parts:['[7 pts] Identify the type of modulation. Determine the carrier frequency and the message $m(t)$.',
         '[6 pts] Sketch the magnitude spectrum of $u(t)$ and find its bandwidth.',
         '[6 pts] Calculate the power of $u(t)$ from its cosines, and again from $A_c^{2}P_m/2$.',
         '[6 pts] The receiver multiplies $u(t)$ by $2\\cos(2\\pi\\,100\\,100\\,t)$ and keeps $|f|<5$ kHz with an ideal lowpass filter. Find the output and list its frequencies.'],
  sol:'<b>Given.</b> Four cosines at $98$, $99$, $101$ and $102$ kHz with amplitudes $10$, $5$, $5$ and $10$, and $A_c=5$.<br>'
     +'<b>Find.</b> The modulation type, $f_c$, $m(t)$, $|U(f)|$, $B_T$, $P_u$, and the output of a receiver whose carrier is $100$ Hz off.<br>'
     +'<b>Method.</b> Pair the cosines symmetric about one frequency. There is no cosine at the centre, so the carrier is suppressed.<br>'
     +'<b>Solution — (a).</b> The pairs $98$, $102$ and $99$, $101$ kHz are symmetric about $100$ kHz. No line sits at $100$ kHz, so this is DSB-SC with $f_c=100$ kHz. '
     +'Rebuild each pair as a product with $\\cos x\\cos y=\\tfrac12[\\cos(y-x)+\\cos(y+x)]$. $$\\begin{aligned}u(t)&=20\\cos(2\\pi\\,2000\\,t)\\cos(2\\pi\\,10^{5}t)+10\\cos(2\\pi\\,1000\\,t)\\cos(2\\pi\\,10^{5}t)\\\\&=5\\bigl[4\\cos(2\\pi\\,2000\\,t)+2\\cos(2\\pi\\,1000\\,t)\\bigr]\\cos(2\\pi\\,10^{5}t)\\end{aligned}$$ '
     +'Match this with $A_cm(t)\\cos(2\\pi f_ct)$ and $A_c=5$. $$m(t)=4\\cos(2\\pi\\,2000\\,t)+2\\cos(2\\pi\\,1000\\,t)$$<br>'
     +'<b>Solution — (b).</b> The spectrum has weight $5$ at $\\pm98$ and $\\pm102$ kHz and weight $2.5$ at $\\pm99$ and $\\pm101$ kHz. The message bandwidth is $W=2$ kHz. $$B_T=102-98=4\\ \\text{kHz}=2W$$<br>'
     +'<b>Solution — (c).</b> Add the powers $B^{2}/2$ of the four cosines. $$P_u=2\\cdot\\frac{10^{2}}{2}+2\\cdot\\frac{5^{2}}{2}=100+25=125\\ \\text{W}$$ '
     +'The message power is $P_m=4^{2}/2+2^{2}/2=8+2=10$ W. $$\\frac{A_c^{2}P_m}{2}=\\frac{25(10)}{2}=125\\ \\text{W}$$<br>'
     +'<b>Solution — (d).</b> Let $\\Delta f=100$ Hz. Multiply $A_cm(t)\\cos(2\\pi f_ct)$ by $2\\cos(2\\pi(f_c+\\Delta f)t)$. '
     +'$$\\begin{aligned}v(t)&=A_cm(t)\\bigl[\\cos(2\\pi\\Delta f\\,t)+\\cos(2\\pi(2f_c+\\Delta f)t)\\bigr]\\\\y(t)&=A_cm(t)\\cos(2\\pi\\Delta f\\,t)\\end{aligned}$$ '
     +'The filter removes the term near $200$ kHz. Expand each product of cosines. $$\\begin{aligned}y(t)&=20\\cos(2\\pi\\,2000\\,t)\\cos(2\\pi\\,100\\,t)+10\\cos(2\\pi\\,1000\\,t)\\cos(2\\pi\\,100\\,t)\\\\&=10\\cos(2\\pi\\,1900\\,t)+10\\cos(2\\pi\\,2100\\,t)+5\\cos(2\\pi\\,900\\,t)+5\\cos(2\\pi\\,1100\\,t)\\end{aligned}$$ '
     +'The output frequencies are $900$, $1100$, $1900$ and $2100$ Hz. Each tone is split into two tones $100$ Hz either side of it.<br>'
     +'<b>Check.</b> The output power is $2(10^{2}/2)+2(5^{2}/2)=125$ W. This equals $A_c^{2}P_m/2$, half the power $A_c^{2}P_m=250$ W of the correct output $A_cm(t)$.',
  figSol: () => pair({xr:[97.4,102.6], yr:[0,6.2], xt:[98,99,100,101,102], ls:[[98,5],[99,2.5],[101,2.5],[102,5]]}),
  err:'Common error: calling it conventional AM because there are four lines. A conventional AM wave always has a line at $f_c$, and this one has none.',
  teach:'Play the two-tone output with a $1$ Hz error instead of $100$ Hz. Ask what a listener hears, and why this needs a carrier phase-locked to the transmitter.' },

{ id:'D2-07', module:'M2', type:'amwave', src:'S1718 Final Q1',
  stem:'An AM transmitter feeds a $50\\ \\Omega$ load with the voltage $u(t)=25\\cos(2\\pi f_ct)+5\\sin\\bigl(2\\pi(f_c+3000)t\\bigr)-5\\sin\\bigl(2\\pi(f_c-3000)t\\bigr)$ volts, where $f_c=1$ MHz. According to the information given above,',
  parts:['[7 pts] Write $u(t)$ as $A_c[1+a\\,m_n(t)]\\cos(2\\pi f_ct)$. Determine $A_c$, the normalised message $m_n(t)$ and the modulation index $a$.',
         '[5 pts] Sketch the magnitude spectrum of $u(t)$ and find its bandwidth.',
         '[7 pts] Calculate the average power delivered to the load by the carrier and by the sidebands.',
         '[6 pts] Find the peak instantaneous power delivered to the load.'],
  sol:'<b>Given.</b> A carrier of amplitude $25$ V at $f_c=1$ MHz and two sines of amplitude $5$ V at $f_c\\pm3$ kHz, into $R=50\\ \\Omega$.<br>'
     +'<b>Find.</b> $A_c$, $m_n(t)$, $a$, $|U(f)|$, $B_T$, the average powers and the peak power.<br>'
     +'<b>Method.</b> Combine the two sines with $\\sin x-\\sin y=2\\cos\\frac{x+y}{2}\\sin\\frac{x-y}{2}$. A voltage cosine of amplitude $V$ delivers $V^{2}/(2R)$ to a resistor $R$.<br>'
     +'<b>Solution — (a).</b> Take $x=2\\pi(f_c+3000)t$ and $y=2\\pi(f_c-3000)t$. Then $(x+y)/2=2\\pi f_ct$ and $(x-y)/2=2\\pi\\,3000\\,t$. '
     +'$$\\begin{aligned}5\\sin x-5\\sin y&=10\\cos(2\\pi f_ct)\\sin(2\\pi\\,3000\\,t)\\\\u(t)&=\\bigl[25+10\\sin(2\\pi\\,3000\\,t)\\bigr]\\cos(2\\pi f_ct)\\\\&=25\\bigl[1+0.4\\sin(2\\pi\\,3000\\,t)\\bigr]\\cos(2\\pi f_ct)\\end{aligned}$$ '
     +'So $A_c=25$ V, $m_n(t)=\\sin(2\\pi\\,3000\\,t)$ and $a=0.4$.<br>'
     +'<b>Solution — (b).</b> A sine of amplitude $5$ has impulses of magnitude $2.5$, like a cosine. The magnitude spectrum has $12.5$ at $\\pm1000$ kHz and $2.5$ at $\\pm997$ and $\\pm1003$ kHz. '
     +'$$B_T=1003-997=6\\ \\text{kHz}$$ The sine message changes only the phases of the sidebands, not their magnitudes.<br>'
     +'<b>Solution — (c).</b> Use $V^{2}/(2R)$ with $2R=100\\ \\Omega$. $$P_c=\\frac{25^{2}}{100}=6.25\\ \\text{W},\\qquad P_{sb}=2\\cdot\\frac{5^{2}}{100}=0.5\\ \\text{W}$$ The total average power is $6.75$ W.<br>'
     +'<b>Solution — (d).</b> The envelope is $25[1+0.4\\sin(2\\pi\\,3000\\,t)]$, with largest value $25(1.4)=35$ V. The peak instantaneous power is reached at a carrier crest where the envelope is largest. '
     +'$$p_{\\max}=\\frac{35^{2}}{50}=24.5\\ \\text{W}$$<br>'
     +'<b>Check.</b> For a tone, $P_{sb}/P_c=a^{2}/2=0.08$, and $0.5/6.25=0.08$.',
  figSol: () => pair({xr:[995.5,1004.5], yr:[0,15], xt:[997,1000,1003], ls:[[997,2.5],[1000,12.5,C.mid],[1003,2.5]]}),
  err:'Common error: using $V^{2}/R$ for the average power. That is the peak power of a cosine. The average is half of it.',
  teach:'Ask why a transmitter rated by its average power still needs components that survive $24.5$ W.' },

/* ---- conventional AM with a two-tone message --------------------------- */
{ id:'D2-08', module:'M2', type:'ammulti', src:'S1718 MT1 Q3',
  stem:'Consider the conventional AM wave $s(t)=[20+6\\cos(2000\\pi t)+2\\cos(6000\\pi t)]\\cos(10^{5}\\pi t)$. Let $m(t)=6\\cos(2000\\pi t)+2\\cos(6000\\pi t)$. According to the information given above,',
  parts:['[7 pts] Find $\\max|m(t)|$ and the modulation index.',
         '[6 pts] Sketch the magnitude spectrum of $s(t)$ and find its bandwidth.',
         '[6 pts] Write the upper sideband and the lower sideband as sums of cosines.',
         '[6 pts] Find the ratio of the sideband power to the total power.'],
  sol:'<b>Given.</b> $A_c=20$, $f_c=50$ kHz, and $m(t)=6\\cos\\theta+2\\cos3\\theta$ with $\\theta=2\\pi\\,1000\\,t$.<br>'
     +'<b>Find.</b> $\\max|m(t)|$, $a$, $|S(f)|$, $B_T$, both sidebands and $P_{sb}/P_{total}$.<br>'
     +'<b>Method.</b> The index is $a=\\max|m(t)|/A_c$. Bound $|m(t)|$ with the triangle inequality, then find where the bound is reached.<br>'
     +'<b>Solution — (a).</b> The magnitude of a sum is at most the sum of the magnitudes. $$|m(t)|\\le6|\\cos\\theta|+2|\\cos3\\theta|\\le6+2=8$$ '
     +'At $\\theta=0$ both cosines equal $1$, so $m=8$ there and the bound is reached. $$a=\\frac{\\max|m(t)|}{A_c}=\\frac{8}{20}=0.4$$<br>'
     +'<b>Solution — (b).</b> Expand each product with $\\cos x\\cos y=\\tfrac12[\\cos(y-x)+\\cos(y+x)]$. $$\\begin{aligned}s(t)&=20\\cos(2\\pi\\,50\\,000\\,t)\\\\&\\quad+3\\cos(2\\pi\\,49\\,000\\,t)+3\\cos(2\\pi\\,51\\,000\\,t)\\\\&\\quad+\\cos(2\\pi\\,47\\,000\\,t)+\\cos(2\\pi\\,53\\,000\\,t)\\end{aligned}$$ '
     +'The weights are $10$ at $\\pm50$ kHz, $1.5$ at $\\pm49$ and $\\pm51$ kHz, and $0.5$ at $\\pm47$ and $\\pm53$ kHz. $$B_T=53-47=6\\ \\text{kHz}=2W,\\quad W=3\\ \\text{kHz}$$<br>'
     +'<b>Solution — (c).</b> The upper sideband holds the lines above $f_c$, the lower sideband those below. $$\\begin{aligned}s_{USB}(t)&=3\\cos(2\\pi\\,51\\,000\\,t)+\\cos(2\\pi\\,53\\,000\\,t)\\\\s_{LSB}(t)&=3\\cos(2\\pi\\,49\\,000\\,t)+\\cos(2\\pi\\,47\\,000\\,t)\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> Add the powers $B^{2}/2$. $$P_c=\\frac{20^{2}}{2}=200\\ \\text{W},\\qquad P_{sb}=2\\cdot\\frac{3^{2}}{2}+2\\cdot\\frac{1^{2}}{2}=9+1=10\\ \\text{W}$$ '
     +'$$\\frac{P_{sb}}{P_c+P_{sb}}=\\frac{10}{210}=0.0476$$<br>'
     +'<b>Check.</b> The sidebands carry half the message power. $P_m=6^{2}/2+2^{2}/2=18+2=20$ W, and $P_m/2=10$ W.',
  figSol: () => pair({yl:'|S(f)|', xr:[46.2,53.8], yr:[0,12], xt:[47,49,50,51,53], ls:[[47,0.5],[49,1.5],[50,10,C.mid],[51,1.5],[53,0.5]]}),
  err:'Common error: taking the index of the larger tone alone, $6/20=0.3$. The index uses the peak of the whole message, $8/20=0.4$.',
  teach:'Change the second tone to $2\\sin(6000\\pi t)$. Ask whether the peak is still $8$, and why the triangle bound is no longer reached.' },

{ id:'D2-09', module:'M2', type:'ammulti', src:'S1718 MT1 Q3',
  stem:'Consider the conventional AM wave $s(t)=[12+4\\sin(1000\\pi t)+2\\cos(2000\\pi t)]\\cos(40\\,000\\pi t)$. Let $m(t)=4\\sin(1000\\pi t)+2\\cos(2000\\pi t)$. According to the information given above,',
  parts:['[8 pts] Find $\\max|m(t)|$ by writing $m(t)$ as a function of $x=\\sin(1000\\pi t)$. Then find the modulation index.',
         '[6 pts] Sketch the magnitude spectrum of $s(t)$ and find its bandwidth.',
         '[5 pts] Write the upper sideband and the lower sideband.',
         '[6 pts] Find the ratio of the sideband power to the carrier power. Can an envelope detector recover $m(t)$?'],
  sol:'<b>Given.</b> $A_c=12$, $f_c=20$ kHz, and $m(t)=4\\sin\\theta+2\\cos2\\theta$ with $\\theta=2\\pi\\,500\\,t$.<br>'
     +'<b>Find.</b> $\\max|m(t)|$, $a$, $|S(f)|$, $B_T$, both sidebands and $P_{sb}/P_c$.<br>'
     +'<b>Method.</b> Use $\\cos2\\theta=1-2\\sin^{2}\\theta$ to turn $m$ into a quadratic in $x=\\sin\\theta$ on $-1\\le x\\le1$. Its extremes sit at the stationary point or at an end.<br>'
     +'<b>Solution — (a).</b> Substitute $\\cos2\\theta=1-2x^{2}$. $$m=4x+2(1-2x^{2})=-4x^{2}+4x+2$$ '
     +'Set the derivative to zero: $-8x+4=0$, so $x=0.5$, where $m=-1+2+2=3$. At the ends, $m(1)=2$ and $m(-1)=-4-4+2=-6$. '
     +'The largest magnitude is at $x=-1$. $$\\max|m(t)|=6,\\qquad a=\\frac{6}{12}=0.5$$<br>'
     +'<b>Solution — (b).</b> Expand the products with $\\sin x\\cos y=\\tfrac12[\\sin(y+x)-\\sin(y-x)]$ and the cosine rule. $$\\begin{aligned}s(t)&=12\\cos(2\\pi\\,20\\,000\\,t)\\\\&\\quad+2\\sin(2\\pi\\,20\\,500\\,t)-2\\sin(2\\pi\\,19\\,500\\,t)\\\\&\\quad+\\cos(2\\pi\\,21\\,000\\,t)+\\cos(2\\pi\\,19\\,000\\,t)\\end{aligned}$$ '
     +'The magnitudes are $6$ at $\\pm20$ kHz, $1$ at $\\pm19.5$ and $\\pm20.5$ kHz, and $0.5$ at $\\pm19$ and $\\pm21$ kHz. $$B_T=21-19=2\\ \\text{kHz}$$<br>'
     +'<b>Solution — (c).</b> $$\\begin{aligned}s_{USB}(t)&=2\\sin(2\\pi\\,20\\,500\\,t)+\\cos(2\\pi\\,21\\,000\\,t)\\\\s_{LSB}(t)&=-2\\sin(2\\pi\\,19\\,500\\,t)+\\cos(2\\pi\\,19\\,000\\,t)\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> $$P_c=\\frac{12^{2}}{2}=72\\ \\text{W},\\qquad P_{sb}=2\\cdot\\frac{2^{2}}{2}+2\\cdot\\frac{1^{2}}{2}=4+1=5\\ \\text{W}$$ '
     +'$$\\frac{P_{sb}}{P_c}=\\frac{5}{72}=0.0694$$ The envelope $12+m(t)$ is at least $12-6=6>0$, since $a=0.5\\le1$. So an envelope detector recovers $m(t)$.<br>'
     +'<b>Check.</b> $P_m=4^{2}/2+2^{2}/2=10$ W, and $P_m/2=5$ W, the sideband power.',
  figSol: () => pair({yl:'|S(f)|', xr:[18.6,21.4], yr:[0,7.4], xt:[19,19.5,20,20.5,21], ls:[[19,0.5],[19.5,1],[20,6,C.mid],[20.5,1],[21,0.5]]}),
  err:'Common error: taking $\\max m(t)=3$ for the index. The index uses $\\max|m(t)|$, here $6$ at the negative peak.',
  teach:'Ask for the index if the sign of the sine term is reversed. The answer stays $0.5$; ask why.' },

{ id:'D2-10', module:'M2', type:'ammulti', src:'S1718 MT1 Q3',
  stem:'Consider the conventional AM wave $s(t)=[10+4\\cos(2000\\pi t)+4\\cos(4000\\pi t)]\\cos(2\\times10^{5}\\pi t)$. According to the information given above,',
  parts:['[7 pts] Find the largest and the smallest value of $m(t)=4\\cos(2000\\pi t)+4\\cos(4000\\pi t)$, and the modulation index.',
         '[6 pts] Sketch the magnitude spectrum of $s(t)$ and find its bandwidth.',
         '[6 pts] Find the power efficiency of $s(t)$.',
         '[6 pts] Both tones keep the same amplitude $B$. Find the largest $B$ for which the index does not exceed $1$, and the smallest envelope value at that $B$.'],
  sol:'<b>Given.</b> $A_c=10$, $f_c=100$ kHz, and $m(t)=4\\cos\\theta+4\\cos2\\theta$ with $\\theta=2\\pi\\,1000\\,t$.<br>'
     +'<b>Find.</b> $\\max m$, $\\min m$, $a$, $|S(f)|$, $B_T$, $\\eta$, the largest $B$, and the envelope minimum.<br>'
     +'<b>Method.</b> Use $\\cos2\\theta=2\\cos^{2}\\theta-1$ to write $m$ as a quadratic in $y=\\cos\\theta$ on $-1\\le y\\le1$.<br>'
     +'<b>Solution — (a).</b> Substitute $\\cos2\\theta=2y^{2}-1$. $$m=4y+4(2y^{2}-1)=8y^{2}+4y-4$$ '
     +'Set the derivative to zero: $16y+4=0$, so $y=-1/4$. There $m=8/16-1-4=-4.5$. At the ends, $m(1)=8$ and $m(-1)=8-4-4=0$. '
     +'So $\\max m=8$ and $\\min m=-4.5$. $$\\max|m(t)|=8,\\qquad a=\\frac{8}{10}=0.8$$<br>'
     +'<b>Solution — (b).</b> Each product $4\\cos(2\\pi f_mt)\\cos(2\\pi f_ct)$ gives $2\\cos(2\\pi(f_c\\pm f_m)t)$. The weights are $5$ at $\\pm100$ kHz and $1$ at $\\pm98$, $\\pm99$, $\\pm101$ and $\\pm102$ kHz. '
     +'$$B_T=102-98=4\\ \\text{kHz}$$<br>'
     +'<b>Solution — (c).</b> $$P_c=\\frac{10^{2}}{2}=50\\ \\text{W},\\qquad P_{sb}=4\\cdot\\frac{2^{2}}{2}=8\\ \\text{W}$$ $$\\eta=\\frac{8}{50+8}=13.79\\%$$<br>'
     +'<b>Solution — (d).</b> With amplitude $B$ the message is $B(\\cos\\theta+\\cos2\\theta)$. Part (a) with $4$ replaced by $B$ gives $\\max|m|=2B$ and $\\min m=-1.125B$. '
     +'The index is $2B/10\\le1$, so $B\\le5$. At $B=5$ the envelope minimum is $$10+\\min m=10-1.125(5)=4.375$$<br>'
     +'<b>Check.</b> Two tones of amplitude $4$ give $P_m=2(4^{2}/2)=16$ W, and $P_m/2=8$ W, the sideband power.',
  figSol: () => pair({yl:'|S(f)|', xr:[97.3,102.7], yr:[0,6.2], xt:[98,99,100,101,102], ls:[[98,1],[99,1],[100,5,C.mid],[101,1],[102,1]]}),
  err:'Common error: taking the index from the minimum, $4.5/10=0.45$. The index uses $\\max|m(t)|=8$, reached at $t=0$.',
  teach:'Point out that the envelope stays positive up to $B=10/1.125$. Ask why the index is still defined from $\\max|m(t)|$.' },

{ id:'D2-11', module:'M2', type:'ammulti', src:'S1718 MT1 Q3',
  stem:'A conventional AM wave is $s(t)=[A_c+3\\sin(500\\pi t)+\\cos(1000\\pi t)]\\cos(2\\times10^{4}\\pi t)$. According to the information given above,',
  parts:['[7 pts] Find $\\max|m(t)|$ for $m(t)=3\\sin(500\\pi t)+\\cos(1000\\pi t)$. Find the $A_c$ that gives the modulation index $a=0.5$.',
         '[6 pts] With this $A_c$, sketch the magnitude spectrum of $s(t)$ and find its bandwidth.',
         '[6 pts] Write the upper sideband and the lower sideband.',
         '[6 pts] Calculate the power efficiency, and check the sideband power against $P_m/2$.'],
  sol:'<b>Given.</b> $f_c=10$ kHz and $m(t)=3\\sin\\theta+\\cos2\\theta$ with $\\theta=2\\pi\\,250\\,t$, and $a=0.5$.<br>'
     +'<b>Find.</b> $\\max|m(t)|$, $A_c$, $|S(f)|$, $B_T$, both sidebands and $\\eta$.<br>'
     +'<b>Method.</b> Write $m$ as a quadratic in $x=\\sin\\theta$ on $-1\\le x\\le1$. Then $A_c=\\max|m(t)|/a$.<br>'
     +'<b>Solution — (a).</b> Substitute $\\cos2\\theta=1-2x^{2}$. $$m=3x+1-2x^{2}$$ '
     +'Set the derivative to zero: $3-4x=0$, so $x=3/4$. There $m=9/4+1-9/8=2.125$. At the ends, $m(1)=2$ and $m(-1)=-3+1-2=-4$. '
     +'$$\\max|m(t)|=4,\\qquad A_c=\\frac{4}{0.5}=8$$<br>'
     +'<b>Solution — (b).</b> Expand the products. $$\\begin{aligned}s(t)&=8\\cos(2\\pi\\,10^{4}t)\\\\&\\quad+1.5\\sin(2\\pi\\,10\\,250\\,t)-1.5\\sin(2\\pi\\,9750\\,t)\\\\&\\quad+0.5\\cos(2\\pi\\,10\\,500\\,t)+0.5\\cos(2\\pi\\,9500\\,t)\\end{aligned}$$ '
     +'The magnitudes are $4$ at $\\pm10$ kHz, $0.75$ at $\\pm9.75$ and $\\pm10.25$ kHz, and $0.25$ at $\\pm9.5$ and $\\pm10.5$ kHz. $$B_T=10.5-9.5=1\\ \\text{kHz}$$<br>'
     +'<b>Solution — (c).</b> $$\\begin{aligned}s_{USB}(t)&=1.5\\sin(2\\pi\\,10\\,250\\,t)+0.5\\cos(2\\pi\\,10\\,500\\,t)\\\\s_{LSB}(t)&=-1.5\\sin(2\\pi\\,9750\\,t)+0.5\\cos(2\\pi\\,9500\\,t)\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> $$P_c=\\frac{8^{2}}{2}=32\\ \\text{W},\\qquad P_{sb}=2\\cdot\\frac{1.5^{2}}{2}+2\\cdot\\frac{0.5^{2}}{2}=2.25+0.25=2.5\\ \\text{W}$$ '
     +'$$\\eta=\\frac{2.5}{32+2.5}=7.25\\%$$<br>'
     +'<b>Check.</b> $P_m=3^{2}/2+1^{2}/2=5$ W, so $P_m/2=2.5$ W, the sideband power found above.',
  figSol: () => pair({yl:'|S(f)|', xr:[9.3,10.7], yr:[0,5], xt:[9.5,9.75,10,10.25,10.5], ls:[[9.5,0.25],[9.75,0.75],[10,4,C.mid],[10.25,0.75],[10.5,0.25]]}),
  err:'Common error: taking $\\max m(t)=2.125$ from the stationary point. The index uses the largest magnitude, $4$, at the negative end $x=-1$.',
  teach:'Ask for the efficiency at $a=1$ with the same message. Compare it with the single-tone limit of $1/3$.' },

/* ---- a product modulator followed by a filter, continued -------------- */
{ id:'D2-12', module:'M2', type:'mixer', src:'S1718 MT1 Q1',
  stem:'In the system below, the message $m(t)$ is an energy signal with $M(f)=B(1-|f|/W)$ for $|f|\\le W$ and zero elsewhere, where $W=3$ kHz. The highpass filter is ideal with a cutoff frequency of $10$ kHz. According to the information given above,',
  figure: () => stack(760, [[mixerBlocks('\\cos(20\\,000\\pi t)', '\\text{ideal HPF}', '\\text{cutoff }10\\text{ kHz}'),130],
                            [mPlot(f=>Math.abs(f)<=3 ? 1-Math.abs(f)/3 : 0, 3, 5, 'B'),230]]),
  parts:['[6 pts] Sketch $|S(f)|$ and find the bandwidth of $s(t)$.',
         '[6 pts] Sketch $|Y(f)|$, name the type of modulated wave $y(t)$, and find its bandwidth.',
         '[7 pts] The message energy is $0.2$ J. Find $B$, and the energies of $s(t)$ and $y(t)$.',
         '[6 pts] Design a coherent receiver that recovers exactly $m(t)$ from $y(t)$.'],
  sol:'<b>Given.</b> A triangular $M(f)$ of height $B$ and bandwidth $W=3$ kHz, a carrier $\\cos(2\\pi f_0t)$ with $f_0=10$ kHz, and a highpass filter that keeps $|f|>10$ kHz.<br>'
     +'<b>Find.</b> $|S(f)|$ and its bandwidth, $|Y(f)|$ and its type, $B$, $E_s$, $E_y$, and a receiver.<br>'
     +'<b>Method.</b> A product with $\\cos(2\\pi f_0t)$ gives $\\tfrac12[M(f-f_0)+M(f+f_0)]$. The filter keeps the part of each copy outside $\\pm10$ kHz. Parseval\'s relation gives each energy.<br>'
     +'<b>Solution — (a).</b> Write the cosine as two exponentials. $$S(f)=\\tfrac12M(f-f_0)+\\tfrac12M(f+f_0)$$ '
     +'Each copy is a triangle of height $B/2$. The positive copy runs from $7$ to $13$ kHz with its peak at $10$ kHz. The bandwidth of $s(t)$ is $2W=6$ kHz.<br>'
     +'<b>Solution — (b).</b> The filter keeps $10<|f|<13$ kHz, the outer half of each copy. $$Y(f)=\\tfrac{B}{2}\\Bigl(1-\\frac{|f|-f_0}{W}\\Bigr),\\quad f_0<|f|<f_0+W$$ '
     +'Only the frequencies above the carrier survive, so $y(t)$ is an upper-sideband SSB wave. Its bandwidth is $W=3$ kHz.<br>'
     +'<b>Solution — (c).</b> Use Parseval\'s relation. The integrand is even, so take twice the integral over $f>0$. '
     +'$$\\begin{aligned}E_m&=2\\int_{0}^{W}B^{2}\\Bigl(1-\\frac{f}{W}\\Bigr)^{2}df=2B^{2}\\Bigl[-\\frac{W}{3}\\Bigl(1-\\frac{f}{W}\\Bigr)^{3}\\Bigr]_{0}^{W}\\\\&=2B^{2}\\cdot\\frac{W}{3}=\\frac{2B^{2}W}{3}\\end{aligned}$$ '
     +'Set this equal to $0.2$ J with $W=3000$ Hz. $$B^{2}=\\frac{3(0.2)}{2(3000)}=10^{-4},\\qquad B=0.01$$ '
     +'Each copy in $S(f)$ has half the height, so a quarter of the energy, $E_m/4$. Two copies give $E_s=E_m/2=0.1$ J. '
     +'The filter keeps half of each copy, and the triangle is symmetric, so $E_y=E_s/2=0.05$ J.<br>'
     +'<b>Solution — (d).</b> Multiply $y(t)$ by $4\\cos(2\\pi f_0t)$. This gives $2Y(f-f_0)+2Y(f+f_0)$. '
     +'Near $f=0$ the shifted halves of height $2(B/2)=B$ meet: the positive half from $+f_0$ moved down and the negative half from $-f_0$ moved up. Together they rebuild $M(f)$. '
     +'An ideal lowpass filter with cutoff $W=3$ kHz removes the copies near $\\pm2f_0$, so the output is $m(t)$.<br>'
     +'<b>Check.</b> Integrate $|Y(f)|^{2}$ directly, with $u=|f|-f_0$ running from $0$ to $W$. $$E_y=2\\int_{0}^{W}\\frac{B^{2}}{4}\\Bigl(1-\\frac{u}{W}\\Bigr)^{2}du=\\frac{B^{2}}{2}\\cdot\\frac{W}{3}=\\frac{10^{-4}(3000)}{6}=0.05\\ \\text{J}$$',
  figSol: () => {
    const tri = f => Math.max(0, 1-Math.abs(Math.abs(f)-10)/3)/2;
    const a = P.Axes({w:760,h:240,xr:[-15,15],yr:[0,0.75],xlabel:'f\\;(\\text{kHz})',ylabel:'|S(f)|',pad:{l:58,r:26,t:24,b:44},
      xticksOverride:[-13,-10,-7,0,7,10,13],yticksOverride:[]});
    a.curve(tri, {color:C.mid, width:2.4, n:1600});
    a.note(10.4, 0.55, 'B/2', {tex:true, color:C.mid});
    const b = P.Axes({w:760,h:240,xr:[-15,15],yr:[0,0.75],xlabel:'f\\;(\\text{kHz})',ylabel:'|Y(f)|',pad:{l:58,r:26,t:24,b:44},
      xticksOverride:[-13,-10,0,10,13],yticksOverride:[]});
    b.area(f=>Math.abs(f)>10 ? tri(f) : 0, -15, 15, {color:C.dec.out});
    b.curve(f=>Math.abs(f)>10 ? tri(f) : 0, {color:C.out, width:2.4, n:1600});
    b.note(10.4, 0.55, 'B/2', {tex:true, color:C.out});
    return stack(760, [[a.svg(),240],[b.svg(),240]]); },
  err:'Common error: giving each copy the height $B$. The carrier here is $\\cos(2\\pi f_0t)$, not $2\\cos(2\\pi f_0t)$, so each copy has height $B/2$.',
  teach:'Ask why the receiver needs $4\\cos$ and not $2\\cos$. Point to the two factors of one half: one from the modulator, one from the filter.' },

{ id:'D2-13', module:'M2', type:'mixer', src:'S1718 MT1 Q1',
  stem:'In the system below, the message $m(t)$ is an energy signal with $M(f)=A$ for $|f|\\le W$ and zero elsewhere, where $W=5$ kHz. The lowpass filter is ideal with a cutoff frequency of $5$ kHz. According to the information given above,',
  figure: () => stack(760, [[mixerBlocks('2\\cos(16\\,000\\pi t)', '\\text{ideal LPF}', '\\text{cutoff }5\\text{ kHz}'),130],
                            [mPlot(f=>Math.abs(f)<=5 ? 1 : 0, 5, 9, 'A'),230]]),
  parts:['[6 pts] Sketch $|S(f)|$ and find the band that $s(t)$ occupies.',
         '[6 pts] Sketch $|Y(f)|$ and find the band that $y(t)$ occupies.',
         '[7 pts] The message energy is $1$ J. Find $A$, and the energies of $s(t)$ and $y(t)$.',
         '[6 pts] Find the smallest oscillator frequency $f_0$ for which $y(t)=0$.'],
  sol:'<b>Given.</b> A flat $M(f)=A$ on $|f|\\le5$ kHz, a carrier $2\\cos(2\\pi f_0t)$ with $f_0=8$ kHz, and a lowpass filter that keeps $|f|<5$ kHz.<br>'
     +'<b>Find.</b> $|S(f)|$, $|Y(f)|$, $A$, $E_s$, $E_y$, and the smallest $f_0$ that empties the filter output.<br>'
     +'<b>Method.</b> A product with $2\\cos(2\\pi f_0t)$ gives $M(f-f_0)+M(f+f_0)$ at full height. The filter keeps whatever part of the copies falls inside $\\pm5$ kHz.<br>'
     +'<b>Solution — (a).</b> $$S(f)=M(f-8)+M(f+8),\\quad f\\text{ in kHz}$$ '
     +'The positive copy is a rectangle of height $A$ on $3<f<13$ kHz. The negative copy is its mirror on $-13<f<-3$ kHz. So $s(t)$ occupies $3$ to $13$ kHz, a band $2W=10$ kHz wide.<br>'
     +'<b>Solution — (b).</b> Inside $|f|<5$ kHz the copies cover $3<|f|<5$ kHz. $$Y(f)=A,\\quad 3<|f|<5\\ \\text{kHz}$$ '
     +'So $y(t)$ is a bandpass signal on $3$ to $5$ kHz, a band $2$ kHz wide.<br>'
     +'<b>Solution — (c).</b> Use Parseval\'s relation with $f$ in hertz. $$E_m=\\int_{-W}^{W}A^{2}\\,df=2A^{2}W=2A^{2}(5000)$$ '
     +'Set this equal to $1$ J. $$A^{2}=\\frac{1}{10\\,000}=10^{-4},\\qquad A=0.01$$ '
     +'The two copies in $S(f)$ have full height and do not overlap, so $E_s=2E_m=2$ J. '
     +'For $y(t)$, two rectangles of height $A$ and width $2000$ Hz remain. $$E_y=2A^{2}(2000)=2(10^{-4})(2000)=0.4\\ \\text{J}$$<br>'
     +'<b>Solution — (d).</b> The positive copy starts at $f_0-W$. The output is zero when this edge is at or above the cutoff $W$. $$f_0-W\\ge W\\quad\\Longrightarrow\\quad f_0\\ge2W=10\\ \\text{kHz}$$<br>'
     +'<b>Check.</b> The fraction of the message energy that reaches $y(t)$ is $0.4/1=0.4$. It equals the kept width over the message width, $2(2)/(2\\cdot5)=0.4$.',
  figSol: () => {
    const rc = f => (Math.abs(Math.abs(f)-8)<5) ? 1 : 0;
    const a = P.Axes({w:760,h:240,xr:[-15,15],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'|S(f)|',pad:{l:58,r:26,t:24,b:44},
      xticksOverride:[-13,-8,-5,-3,0,3,5,8,13],yticksOverride:[]});
    a.rect(-5, 0, 5, 1.24, {fill:C.dec.h});
    a.curve(rc, {color:C.mid, width:2.4, n:2400});
    a.note(8, 1.1, 'A', {tex:true, anchor:'middle', color:C.mid});
    const b = P.Axes({w:760,h:240,xr:[-15,15],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'|Y(f)|',pad:{l:58,r:26,t:24,b:44},
      xticksOverride:[-5,-3,0,3,5],yticksOverride:[]});
    b.area(f=>Math.abs(f)<5 ? rc(f) : 0, -15, 15, {color:C.dec.out});
    b.curve(f=>Math.abs(f)<5 ? rc(f) : 0, {color:C.out, width:2.4, n:2400});
    b.note(4, 1.1, 'A', {tex:true, anchor:'middle', color:C.out});
    return stack(760, [[a.svg(),240],[b.svg(),240]]); },
  err:'Common error: taking the bandwidth of $y(t)$ as $5$ kHz because of the filter. The filter passes up to $5$ kHz, but the signal only fills $3$ to $5$ kHz.',
  teach:'Ask what $y(t)$ is if $f_0=5$ kHz. The two copies then overlap at $f=0$. Ask how the overlap adds.' },

{ id:'D2-14', module:'M2', type:'mixer', src:'S1718 MT1 Q1',
  stem:'The system below moves a message to a higher band in two steps. The message $m(t)$ has $M(f)=A$ for $|f|\\le3$ kHz and zero elsewhere. Both bandpass filters are ideal, one passing $20$ to $23$ kHz and the other $120$ to $123$ kHz. According to the information given above,',
  figure: () => stack(760, [[twoStage(),150],[mPlot(f=>Math.abs(f)<=3 ? 1 : 0, 3, 6, 'A'),230]]),
  parts:['[6 pts] Sketch $|X(f)|$ and name the type of modulated wave $x(t)$.',
         '[7 pts] Sketch the spectrum of the second product, before the second filter. Then sketch $|Y(f)|$.',
         '[6 pts] For $A=0.01$, find the energies of $m(t)$, $x(t)$ and $y(t)$.',
         '[6 pts] The second filter is moved to pass $77$ to $80$ kHz. Name the wave at its output and its carrier frequency.'],
  sol:'<b>Given.</b> A flat $M(f)=A$ on $|f|\\le W$, $W=3$ kHz. Oscillators $2\\cos(2\\pi\\,20\\,000\\,t)$ and $2\\cos(2\\pi\\,10^{5}t)$.<br>'
     +'<b>Find.</b> $|X(f)|$, the second product, $|Y(f)|$, $E_m$, $E_x$, $E_y$, and the wave in the $77$ to $80$ kHz band.<br>'
     +'<b>Method.</b> Each product with $2\\cos(2\\pi f_0t)$ copies the spectrum to $\\pm f_0$ at full height. Each filter keeps one band of the copies.<br>'
     +'<b>Solution — (a).</b> The first product has copies of height $A$ on $17$ to $23$ kHz and on $-23$ to $-17$ kHz. The filter keeps $20<|f|<23$ kHz. '
     +'$$X(f)=A,\\quad 20<|f|<23\\ \\text{kHz}$$ Only frequencies above $20$ kHz survive, so $x(t)$ is an upper-sideband SSB wave with carrier $20$ kHz.<br>'
     +'<b>Solution — (b).</b> The second product is $X(f-100)+X(f+100)$, with $f$ in kHz. For $f>0$ it holds two rectangles of height $A$. '
     +'The band $20<f<23$ moves up to $120<f<123$. The band $-23<f<-20$ moves up to $77<f<80$. '
     +'The second filter keeps $120<|f|<123$ kHz. $$Y(f)=A,\\quad 120<|f|<123\\ \\text{kHz}$$ So $y(t)$ is an upper-sideband wave with carrier $120$ kHz.<br>'
     +'<b>Solution — (c).</b> Use Parseval\'s relation with $f$ in hertz. $$E_m=\\int_{-3000}^{3000}A^{2}\\,df=6000A^{2}=6000(10^{-4})=0.6\\ \\text{J}$$ '
     +'$X(f)$ is two rectangles of height $A$ and width $3000$ Hz, so $E_x=2(3000)A^{2}=0.6$ J. $Y(f)$ has the same heights and widths, so $E_y=0.6$ J.<br>'
     +'<b>Solution — (d).</b> The $77$ to $80$ kHz band came from $-23<f<-20$. A message frequency $f_m$ sits at $-(20+f_m)$ kHz there, and moves to $100-20-f_m=80-f_m$ kHz. '
     +'So the band holds the lower sideband of a carrier at $80$ kHz: an LSB wave with carrier $100-20=80$ kHz.<br>'
     +'<b>Check.</b> Each step doubles the energy with the factor $2$ and then keeps half with the filter. So $E_y=2\\cdot\\tfrac12\\cdot2\\cdot\\tfrac12E_m=E_m=0.6$ J.',
  figSol: () => {
    const a = P.Axes({w:760,h:230,xr:[-30,30],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'|X(f)|',pad:{l:58,r:26,t:24,b:44},
      xticksOverride:[-23,-20,0,20,23],yticksOverride:[]});
    const xb = f => (Math.abs(f)>20 && Math.abs(f)<23) ? 1 : 0;
    a.area(xb, -30, 30, {color:C.dec.in}); a.curve(xb, {color:C.in, width:2.4, n:2400});
    a.note(21.5, 1.1, 'A', {tex:true, anchor:'middle', color:C.in});
    const b = P.Axes({w:760,h:230,xr:[70,130],yr:[0,1.35],xlabel:'f\\;(\\text{kHz}),\\ f>0',ylabel:'\\text{second product}',pad:{l:58,r:26,t:24,b:44},
      xticksOverride:[77,80,120,123],yticksOverride:[]});
    const yb = f => ((f>77&&f<80)||(f>120&&f<123)) ? 1 : 0;
    b.rect(120, 0, 123, 1.24, {fill:C.dec.h});
    b.curve(yb, {color:C.mid, width:2.4, n:2400});
    b.note(78.5, 1.1, '\\text{LSB}', {tex:true, anchor:'middle', color:C.mid, fs:13});
    b.note(121.5, 1.1, '\\text{kept}', {tex:true, anchor:'middle', color:C.out, fs:13});
    return stack(760, [[a.svg(),230],[b.svg(),230]]); },
  err:'Common error: missing the band at $77$ to $80$ kHz. The negative-frequency half of $X(f)$ also moves up by $100$ kHz.',
  teach:'Ask why a radio builds a high carrier in steps. Hint: a sharp filter at $20$ kHz is easy, and at $120$ kHz the same sharpness is a much smaller fraction of the carrier.' },

/* ---- a filter that keeps part of the sidebands ------------------------ */
{ id:'D2-15', module:'M2', type:'sbfilter', src:'S1718 MT1 Q4',
  stem:'The message $m(t)=\\cos(2000\\pi t)+2\\cos(4000\\pi t)+\\cos(6000\\pi t)$ is multiplied by $\\cos(40\\,000\\pi t)$ to give $u(t)$. Then $u(t)$ passes through a filter with $H(f)=1$ for $|f|\\ge20.5$ kHz and $H(f)=0$ otherwise, giving $v(t)$. According to the information given above,',
  figure: () => mixerBlocks('\\cos(40\\,000\\pi t)', 'H(f)', 'H=1\\text{ for }|f|\\ge20.5\\text{ kHz}', 'v(t)', 'u(t)'),
  parts:['[6 pts] Sketch the magnitude spectrum of $u(t)$.',
         '[7 pts] Write $v(t)$ as a sum of cosines, and name the type of modulation.',
         '[6 pts] Find the powers of $u(t)$ and $v(t)$.',
         '[6 pts] Design a coherent receiver that recovers exactly $m(t)$ from $v(t)$.'],
  sol:'<b>Given.</b> Three tones at $1$, $2$ and $3$ kHz with amplitudes $1$, $2$ and $1$. The carrier is $\\cos(2\\pi f_ct)$ with $f_c=20$ kHz, and the filter keeps $|f|\\ge20.5$ kHz.<br>'
     +'<b>Find.</b> $|U(f)|$, $v(t)$, the modulation type, $P_u$, $P_v$, and a receiver.<br>'
     +'<b>Method.</b> Each tone $B\\cos(2\\pi f_mt)$ times $\\cos(2\\pi f_ct)$ gives $\\tfrac B2$ at $f_c-f_m$ and at $f_c+f_m$. The filter then keeps the lines above $20.5$ kHz.<br>'
     +'<b>Solution — (a).</b> $$\\begin{aligned}u(t)&=0.5\\cos(2\\pi\\,19\\,000\\,t)+0.5\\cos(2\\pi\\,21\\,000\\,t)\\\\&\\quad+\\cos(2\\pi\\,18\\,000\\,t)+\\cos(2\\pi\\,22\\,000\\,t)\\\\&\\quad+0.5\\cos(2\\pi\\,17\\,000\\,t)+0.5\\cos(2\\pi\\,23\\,000\\,t)\\end{aligned}$$ '
     +'The weights are $0.25$ at $\\pm17$, $\\pm19$, $\\pm21$ and $\\pm23$ kHz, and $0.5$ at $\\pm18$ and $\\pm22$ kHz. No line sits at $20$ kHz: this is DSB-SC.<br>'
     +'<b>Solution — (b).</b> The filter keeps $21$, $22$ and $23$ kHz. $$v(t)=0.5\\cos(2\\pi\\,21\\,000\\,t)+\\cos(2\\pi\\,22\\,000\\,t)+0.5\\cos(2\\pi\\,23\\,000\\,t)$$ '
     +'Every line is above the carrier, so $v(t)$ is an upper-sideband SSB wave.<br>'
     +'<b>Solution — (c).</b> Add the powers $B^{2}/2$. $$\\begin{aligned}P_u&=2\\Bigl(\\frac{0.5^{2}}{2}+\\frac{1^{2}}{2}+\\frac{0.5^{2}}{2}\\Bigr)=2(0.125+0.5+0.125)=1.5\\ \\text{W}\\\\P_v&=0.125+0.5+0.125=0.75\\ \\text{W}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> Multiply $v(t)$ by $4\\cos(2\\pi f_ct)$ and use an ideal lowpass filter with cutoff $3$ kHz. For one line, $$0.5\\cos(2\\pi\\,21\\,000\\,t)\\cdot4\\cos(2\\pi\\,20\\,000\\,t)=\\cos(2\\pi\\,1000\\,t)+\\cos(2\\pi\\,41\\,000\\,t)$$ '
     +'The filter keeps the first term. The other two lines give $2\\cos(2\\pi\\,2000\\,t)$ and $\\cos(2\\pi\\,3000\\,t)$ the same way, so the output is $m(t)$.<br>'
     +'<b>Check.</b> $P_m=1/2+4/2+1/2=3$ W. A product with $\\cos$ gives $P_u=P_m/2=1.5$ W, and SSB keeps half, $0.75$ W.',
  figSol: () => panels([{xr:[16.4,23.6], xt:[17,18,19,20,21,22,23], band:[[20.5,23.6]],
    ls:[[17,0.25],[18,0.5],[19,0.25],[21,0.25,C.out],[22,0.5,C.out],[23,0.25,C.out]]}], {yr:[0,0.62], yl:'|U(f)|,\\ f>0'}),
  err:'Common error: using $2\\cos$ in the receiver. The modulator and the filter each halve the amplitude, so the receiver needs the factor $4$.',
  teach:'Move the filter edge to $19.5$ kHz. Ask which line now leaks through and what the receiver output becomes.' },

{ id:'D2-16', module:'M2', type:'sbfilter', src:'S1718 MT1 Q4',
  stem:'The message $m(t)=\\cos(2000\\pi t)+2\\cos(4000\\pi t)+\\cos(6000\\pi t)$ is multiplied by $\\cos(20\\,000\\pi t)$. The product passes through a filter with $H(f)=1$ for $|f|\\ge8.5$ kHz and $H(f)=0$ otherwise, giving $v(t)$. According to the information given above,',
  figure: () => mixerBlocks('\\cos(20\\,000\\pi t)', 'H(f)', 'H=1\\text{ for }|f|\\ge8.5\\text{ kHz}', 'v(t)', 'u(t)'),
  parts:['[6 pts] Sketch the magnitude spectrum of the product and mark the lines that the filter keeps.',
         '[6 pts] Write $v(t)$ as a sum of cosines and describe what kind of wave it is.',
         '[7 pts] A receiver multiplies $v(t)$ by $4\\cos(20\\,000\\pi t)$ and keeps $|f|<3.5$ kHz. Find its output and compare it with $m(t)$.',
         '[6 pts] A new filter has gain $0.3$ at $9$ kHz. Find its gain at $11$ kHz so that the receiver output is $m(t)$. State the general condition.'],
  sol:'<b>Given.</b> Tones at $1$, $2$ and $3$ kHz with amplitudes $1$, $2$ and $1$, a carrier at $f_c=10$ kHz, and a filter that keeps $|f|\\ge8.5$ kHz.<br>'
     +'<b>Find.</b> The kept lines, $v(t)$, the receiver output, and the filter gain that removes the distortion.<br>'
     +'<b>Method.</b> List the six lines of the product, apply the filter line by line, and demodulate each kept line separately.<br>'
     +'<b>Solution — (a).</b> The lines are at $7$, $8$, $9$, $11$, $12$ and $13$ kHz, with amplitudes $0.5$, $1$, $0.5$, $0.5$, $1$ and $0.5$. The filter keeps $9$, $11$, $12$ and $13$ kHz.<br>'
     +'<b>Solution — (b).</b> $$v(t)=0.5\\cos(2\\pi\\,9000\\,t)+0.5\\cos(2\\pi\\,11\\,000\\,t)+\\cos(2\\pi\\,12\\,000\\,t)+0.5\\cos(2\\pi\\,13\\,000\\,t)$$ '
     +'It is the whole upper sideband plus one line of the lower sideband. It looks like a VSB wave, but the edge of the filter is a sharp step.<br>'
     +'<b>Solution — (c).</b> Demodulate each line with $\\cos x\\cdot4\\cos y=2\\cos(x-y)+2\\cos(x+y)$ and keep the difference term. '
     +'$$\\begin{aligned}9\\ \\text{kHz}&\\to\\cos(2\\pi\\,1000\\,t),\\qquad 11\\ \\text{kHz}\\to\\cos(2\\pi\\,1000\\,t)\\\\12\\ \\text{kHz}&\\to2\\cos(2\\pi\\,2000\\,t),\\qquad 13\\ \\text{kHz}\\to\\cos(2\\pi\\,3000\\,t)\\end{aligned}$$ '
     +'$$y(t)=2\\cos(2\\pi\\,1000\\,t)+2\\cos(2\\pi\\,2000\\,t)+\\cos(2\\pi\\,3000\\,t)$$ The $1$ kHz tone arrives twice, from both sidebands, so its amplitude is doubled. The output is distorted.<br>'
     +'<b>Solution — (d).</b> The $1$ kHz output amplitude is $2[H(9)+H(11)]\\cdot0.5$. It must equal $1$, so $H(9)+H(11)=1$. $$H(11)=1-0.3=0.7$$ '
     +'The general condition is the VSB condition: $H(f_c-f)+H(f_c+f)$ is constant for every message frequency $|f|\\le W$.<br>'
     +'<b>Check.</b> The $2$ kHz tone gives $2[H(8)+H(12)]\\cdot1=2[0+1]=2$, which matches $m(t)$. The $3$ kHz tone gives $2[0+1]\\cdot0.5=1$.',
  figSol: () => panels([{xr:[6.4,13.6], xt:[7,8,9,10,11,12,13], band:[[8.5,13.6]],
    ls:[[7,0.25],[8,0.5],[9,0.25,C.out],[11,0.25,C.out],[12,0.5,C.out],[13,0.25,C.out]]}], {yr:[0,1.24], yl:'|U(f)|,\\ f>0'}),
  err:'Common error: treating any filter with a vestige as VSB. The vestige must be matched by a dip in the other sideband, $H(f_c-f)+H(f_c+f)=1$.',
  teach:'Ask what the filter must do between $9$ and $11$ kHz if the message also had a $0.5$ kHz tone.' },

{ id:'D2-17', module:'M2', type:'sbfilter', src:'S1718 MT1 Q4',
  stem:'The message $m(t)=4\\cos(1600\\pi t)+2\\sin(3200\\pi t)$ modulates the carrier $10\\cos(10^{5}\\pi t)$ to give the DSB-SC wave $u(t)$. Then $u(t)$ passes through an ideal lowpass filter with cutoff $50$ kHz, giving $v(t)$. According to the information given above,',
  figure: () => mixerBlocks('10\\cos(10^{5}\\pi t)', '\\text{ideal LPF}', '\\text{cutoff }50\\text{ kHz}', 'v(t)', 'u(t)'),
  parts:['[6 pts] Sketch the magnitude spectrum of $u(t)$.',
         '[7 pts] Write $v(t)$, name the type of modulation, and find its bandwidth.',
         '[6 pts] Calculate the power of $v(t)$ and check it against $A_c^{2}P_m/4$.',
         '[6 pts] A receiver multiplies $v(t)$ by $\\cos(10^{5}\\pi t)$ and keeps $|f|<2$ kHz. Find the output.'],
  sol:'<b>Given.</b> $A_c=10$, $f_c=50$ kHz, a tone of amplitude $4$ at $800$ Hz and a sine of amplitude $2$ at $1600$ Hz. The filter keeps $|f|<50$ kHz.<br>'
     +'<b>Find.</b> $|U(f)|$, $v(t)$, its type and bandwidth, $P_v$, and the receiver output.<br>'
     +'<b>Method.</b> Expand $u(t)$ into single sinusoids. Keep the ones below $50$ kHz. Use $\\sin x\\cos y=\\tfrac12[\\sin(x+y)+\\sin(x-y)]$ for the sine term.<br>'
     +'<b>Solution — (a).</b> Take $y=2\\pi\\,50\\,000\\,t$. $$\\begin{aligned}u(t)&=40\\cos(2\\pi\\,800\\,t)\\cos y+20\\sin(2\\pi\\,1600\\,t)\\cos y\\\\&=20\\cos(2\\pi\\,49\\,200\\,t)+20\\cos(2\\pi\\,50\\,800\\,t)\\\\&\\quad+10\\sin(2\\pi\\,51\\,600\\,t)-10\\sin(2\\pi\\,48\\,400\\,t)\\end{aligned}$$ '
     +'The magnitudes are $10$ at $\\pm49.2$ and $\\pm50.8$ kHz, and $5$ at $\\pm48.4$ and $\\pm51.6$ kHz.<br>'
     +'<b>Solution — (b).</b> The filter keeps the two lines below $50$ kHz. $$v(t)=20\\cos(2\\pi\\,49\\,200\\,t)-10\\sin(2\\pi\\,48\\,400\\,t)$$ '
     +'Only the lower sideband is left, so $v(t)$ is an LSB SSB wave. It runs from $48.4$ to $50$ kHz, so its bandwidth is $W=1.6$ kHz.<br>'
     +'<b>Solution — (c).</b> $$P_v=\\frac{20^{2}}{2}+\\frac{10^{2}}{2}=200+50=250\\ \\text{W}$$ '
     +'The message power is $P_m=4^{2}/2+2^{2}/2=10$ W. $$\\frac{A_c^{2}P_m}{4}=\\frac{100(10)}{4}=250\\ \\text{W}$$<br>'
     +'<b>Solution — (d).</b> Multiply each line by $\\cos y$ and keep the difference term. '
     +'$$\\begin{aligned}20\\cos(y-x_1)\\cos y&\\to10\\cos x_1,\\qquad x_1=2\\pi\\,800\\,t\\\\-10\\sin(y-x_2)\\cos y&\\to-5\\sin(-x_2)=5\\sin x_2,\\qquad x_2=2\\pi\\,1600\\,t\\end{aligned}$$ '
     +'$$y_d(t)=10\\cos(2\\pi\\,800\\,t)+5\\sin(2\\pi\\,1600\\,t)=2.5\\,m(t)$$<br>'
     +'<b>Check.</b> The gain is $A_c/4=2.5$: one half from the filter and one half from the receiver. The output power is $50+12.5=62.5=2.5^{2}(10)$ W.',
  figSol: () => pair({xr:[47.8,52.2], yr:[0,12.4], xt:[48.4,49.2,50,50.8,51.6], yl:'|U(f)|', band:[[47.8,50]],
    ls:[[48.4,5,C.out],[49.2,10,C.out],[50.8,10],[51.6,5]]}),
  err:'Common error: dropping the sign of the sine sideband. The lower line of $\\sin x\\cos y$ is $-\\tfrac12\\sin(y-x)$, and the receiver turns it back into $+\\sin x$.',
  teach:'Ask what the LSB filter does to a message with a DC component, and why speech, with almost nothing below $300$ Hz, suits SSB.' },

{ id:'D2-18', module:'M2', type:'sbfilter', src:'S1718 MT1 Q4',
  stem:'The conventional AM wave $u(t)=[10+4\\cos(2000\\pi t)+2\\cos(6000\\pi t)]\\cos(2\\times10^{5}\\pi t)$ passes through an ideal bandpass filter that keeps $99.5\\le|f|\\le104$ kHz, giving $v(t)$. According to the information given above,',
  parts:['[6 pts] Sketch the magnitude spectrum of $u(t)$ and mark the band of the filter.',
         '[6 pts] Write $v(t)$ and describe what kind of wave it is.',
         '[7 pts] Find the powers of $u(t)$ and $v(t)$, and the bandwidths of both.',
         '[6 pts] A coherent receiver multiplies $v(t)$ by $2\\cos(2\\times10^{5}\\pi t)$, keeps $|f|<4$ kHz, and removes the DC value. Find the output.'],
  sol:'<b>Given.</b> $A_c=10$, $f_c=100$ kHz, tones of amplitude $4$ at $1$ kHz and $2$ at $3$ kHz. The filter keeps $99.5$ to $104$ kHz.<br>'
     +'<b>Find.</b> $|U(f)|$, $v(t)$, $P_u$, $P_v$, both bandwidths, and the receiver output.<br>'
     +'<b>Method.</b> Expand $u(t)$ into cosines, keep those inside the band, and demodulate the kept lines one at a time.<br>'
     +'<b>Solution — (a).</b> $$\\begin{aligned}u(t)&=10\\cos(2\\pi\\,10^{5}t)+2\\cos(2\\pi\\,99\\,000\\,t)+2\\cos(2\\pi\\,101\\,000\\,t)\\\\&\\quad+\\cos(2\\pi\\,97\\,000\\,t)+\\cos(2\\pi\\,103\\,000\\,t)\\end{aligned}$$ '
     +'The weights are $5$ at $\\pm100$ kHz, $1$ at $\\pm99$ and $\\pm101$ kHz, and $0.5$ at $\\pm97$ and $\\pm103$ kHz. The filter band covers $100$, $101$ and $103$ kHz.<br>'
     +'<b>Solution — (b).</b> $$v(t)=10\\cos(2\\pi\\,10^{5}t)+2\\cos(2\\pi\\,101\\,000\\,t)+\\cos(2\\pi\\,103\\,000\\,t)$$ '
     +'The carrier and the upper sideband remain. It is an SSB wave with the full carrier added.<br>'
     +'<b>Solution — (c).</b> Add the powers $B^{2}/2$. $$\\begin{aligned}P_u&=50+2(2)+2(0.5)=55\\ \\text{W}\\\\P_v&=50+2+0.5=52.5\\ \\text{W}\\end{aligned}$$ '
     +'$u(t)$ occupies $97$ to $103$ kHz, a bandwidth of $6$ kHz. $v(t)$ occupies $100$ to $103$ kHz, a bandwidth of $3$ kHz.<br>'
     +'<b>Solution — (d).</b> Each line $B\\cos(2\\pi(f_c+f_m)t)$ times $2\\cos(2\\pi f_ct)$ leaves $B\\cos(2\\pi f_mt)$ after the filter. '
     +'$$y(t)=10+2\\cos(2\\pi\\,1000\\,t)+\\cos(2\\pi\\,3000\\,t)$$ Removing the DC value $10$ leaves $2\\cos(2\\pi\\,1000\\,t)+\\cos(2\\pi\\,3000\\,t)=\\tfrac12m(t)$.<br>'
     +'<b>Check.</b> The upper lines carry $2+0.5=2.5$ W, half of the $5$ W sideband power of $u(t)$. The output $\\tfrac12m(t)$ has power $2^{2}/2+1^{2}/2=2.5$ W, a quarter of $P_m=10$ W.',
  figSol: () => pair({xr:[96.4,104.6], yr:[0,6.2], xt:[97,99,100,101,103], yl:'|U(f)|', band:[[99.5,104]],
    ls:[[97,0.5],[99,1],[100,5,C.out],[101,1,C.out],[103,0.5,C.out]]}),
  err:'Common error: expecting the full message from one sideband. With one sideband the coherent output has half the amplitude it has with both.',
  teach:'Ask whether an envelope detector still works on $v(t)$. Its envelope has the message plus a small distortion. Ask where the distortion comes from.' },

/* ---- a nonlinear device and a filter, continued ----------------------- */
{ id:'D2-19', module:'M2', type:'nonlin', src:'Make-up Q1',
  stem:'In the scheme below, the nonlinear device has the input–output relation $y=\\beta x^{2}+x$, with $\\beta>0$. The input is $x(t)=m(t)+\\cos(2\\pi f_ct)$ with $f_c=600$ kHz. The message has $M(f)=10^{-4}(1-|f|/W)$ for $|f|\\le W$ and zero elsewhere, with $W=5$ kHz. According to the information given above,',
  figure: () => stack(760, [[nonlinBlocks('y=\\beta x^{2}+x'),120],[mPlot(f=>Math.abs(f)<=5 ? 1-Math.abs(f)/5 : 0, 5, 9, '10^{-4}'),230]]),
  parts:['[7 pts] Expand $y(t)$ and group its terms by the band they occupy.',
         '[6 pts] Sketch the magnitude spectrum of $y(t)$ for $f>0$.',
         '[6 pts] Specify the bandpass filter that makes $z(t)$ a conventional AM wave. Write $z(t)$.',
         '[6 pts] The message peaks at $t=0$, where $m(0)$ equals the area under $M(f)$. Find $\\max|m(t)|$, and the $\\beta$ that gives the modulation index $0.8$.'],
  sol:'<b>Given.</b> $y=\\beta x^{2}+x$, $x(t)=m(t)+\\cos(2\\pi f_ct)$ with $f_c=600$ kHz, and a triangular $M(f)$ of height $10^{-4}$ and bandwidth $W=5$ kHz.<br>'
     +'<b>Find.</b> $y(t)$, its spectrum, the filter, $z(t)$, $\\max|m(t)|$ and $\\beta$.<br>'
     +'<b>Method.</b> Square the sum and sort the terms into baseband, the band around $f_c$, and $2f_c$. The linear term of the device supplies the carrier.<br>'
     +'<b>Solution — (a).</b> Expand the square with $\\cos^{2}\\theta=\\tfrac12(1+\\cos2\\theta)$. $$\\begin{aligned}y(t)&=m+\\cos(2\\pi f_ct)+\\beta\\bigl[m^{2}+2m\\cos(2\\pi f_ct)+\\cos^{2}(2\\pi f_ct)\\bigr]\\\\&=\\underbrace{m+\\beta m^{2}+\\tfrac{\\beta}{2}}_{\\text{baseband}}+\\underbrace{\\bigl[1+2\\beta m(t)\\bigr]\\cos(2\\pi f_ct)}_{\\text{around }f_c}+\\underbrace{\\tfrac{\\beta}{2}\\cos(4\\pi f_ct)}_{\\text{at }2f_c}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> At baseband, $M(f)$ fills $|f|\\le5$ kHz, $\\beta M(f)*M(f)$ fills $|f|\\le2W=10$ kHz, and an impulse of weight $\\beta/2$ sits at $f=0$. '
     +'Around $f_c$ there is an impulse of weight $1/2$ at $600$ kHz and the copy $\\beta M(f-f_c)$ on $595$ to $605$ kHz. At $2f_c=1200$ kHz there is an impulse of weight $\\beta/4$.<br>'
     +'<b>Solution — (c).</b> Use an ideal bandpass filter centred at $600$ kHz with bandwidth $2W=10$ kHz, so cutoffs at $595$ and $605$ kHz. $$z(t)=\\bigl[1+2\\beta m(t)\\bigr]\\cos(2\\pi f_ct)$$ '
     +'This is conventional AM with $A_c=1$. The carrier term comes from the linear part $x$ of the device.<br>'
     +'<b>Solution — (d).</b> The area of a triangle of height $10^{-4}$ and base $2W=10^{4}$ Hz is $$m(0)=\\int_{-W}^{W}M(f)\\,df=\\tfrac12(10^{4})(10^{-4})=0.5$$ '
     +'The inverse transform is $m(t)=0.5\\,\\mathrm{sinc}^{2}(Wt)$, with $\\mathrm{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. It never exceeds $m(0)$, so $\\max|m(t)|=0.5$. '
     +'$$a=2\\beta\\max|m(t)|=2\\beta(0.5)=\\beta,\\qquad \\beta=0.8$$<br>'
     +'<b>Check.</b> The filter band $595$ to $605$ kHz is far from the baseband terms, which end at $10$ kHz, and from $1200$ kHz. So no other term leaks into $z(t)$.',
  figSol: () => panels([
      {xr:[-12,12], xt:[-10,-5,0,5,10], draw:a=>{
        a.curve(f=>Math.abs(f)<=5 ? 1-Math.abs(f)/5 : 0, {color:C.in, width:2.2, n:900});
        a.curve(f=>0.55*tconv(f,5), {color:C.mid, width:2.2, n:900});
        a.impulse(0, 1.25, {color:C.mid, label:false});
        a.note(0.6, 1.3, '\\beta/2', {tex:true, color:C.mid}); }},
      {xr:[592,608], xt:[595,600,605], band:[[595,605]], draw:a=>{
        a.curve(f=>Math.abs(f-600)<=5 ? 0.7*(1-Math.abs(f-600)/5) : 0, {color:C.out, width:2.2, n:900});
        a.impulse(600, 1.25, {color:C.out, label:false});
        a.note(600.5, 1.3, '1/2', {tex:true, color:C.out}); }},
      {xr:[1194,1206], xt:[1200], w:180, draw:a=>{
        a.impulse(1200, 0.6, {color:C.mid, label:false});
        a.note(1200.6, 0.66, '\\beta/4', {tex:true, color:C.mid}); }}],
    {yr:[0,1.55], yl:'|Y(f)|'}),
  err:'Common error: dropping the linear term. Without $x$ in the device the output has no carrier, and the filter leaves DSB-SC instead of conventional AM.',
  teach:'Compare with the square-law question whose device has no linear term. Ask which term of the expansion carries the carrier here.' },

{ id:'D2-20', module:'M2', type:'nonlin', src:'S1617 MT1 Q4',
  stem:'A square-law device has $y(t)=x^{2}(t)$. Its input is $x(t)=m(t)+2\\cos(2\\pi f_ct)$ with $f_c=50$ kHz and $m(t)=\\cos(2\\pi\\,4000\\,t)+\\cos(2\\pi\\,6000\\,t)$. A bandpass filter follows, and $z(t)$ must be a DSB-SC wave. According to the information given above,',
  figure: () => nonlinBlocks('y=x^{2}'),
  parts:['[8 pts] Expand $y(t)$ as a constant plus a sum of cosines.',
         '[6 pts] Sketch the magnitude spectrum of $y(t)$ for $f\\ge0$.',
         '[6 pts] Specify the bandpass filter and write $z(t)$.',
         '[5 pts] Find the power of $z(t)$. Then find the smallest carrier frequency for which such a filter exists.'],
  sol:'<b>Given.</b> $y=x^{2}$, $x=m+2\\cos c$ with $c=2\\pi\\,50\\,000\\,t$, and $m=\\cos a+\\cos b$ with $a=2\\pi\\,4000\\,t$ and $b=2\\pi\\,6000\\,t$.<br>'
     +'<b>Find.</b> $y(t)$, its spectrum, the filter, $z(t)$, $P_z$, and the smallest $f_c$.<br>'
     +'<b>Method.</b> Write $y=m^{2}+4m\\cos c+4\\cos^{2}c$. Expand each part into cosines and sort them by frequency.<br>'
     +'<b>Solution — (a).</b> Expand $m^{2}$ with $\\cos^{2}\\theta=\\tfrac12(1+\\cos2\\theta)$ and $2\\cos a\\cos b=\\cos(b-a)+\\cos(b+a)$. '
     +'$$m^{2}=1+\\tfrac12\\cos2a+\\tfrac12\\cos2b+\\cos(b-a)+\\cos(b+a)$$ '
     +'The cross term gives four sideband lines, and the carrier term gives a constant and a line at $2f_c$. '
     +'$$\\begin{aligned}4m\\cos c&=2\\cos(c-a)+2\\cos(c+a)+2\\cos(c-b)+2\\cos(c+b)\\\\4\\cos^{2}c&=2+2\\cos2c\\end{aligned}$$ '
     +'Collect the terms, with frequencies in kHz. $$\\begin{aligned}y(t)&=3+\\cos(2\\pi\\,2\\text{k}\\,t)+\\tfrac12\\cos(2\\pi\\,8\\text{k}\\,t)+\\cos(2\\pi\\,10\\text{k}\\,t)+\\tfrac12\\cos(2\\pi\\,12\\text{k}\\,t)\\\\&\\quad+2\\cos(2\\pi\\,44\\text{k}\\,t)+2\\cos(2\\pi\\,46\\text{k}\\,t)+2\\cos(2\\pi\\,54\\text{k}\\,t)+2\\cos(2\\pi\\,56\\text{k}\\,t)\\\\&\\quad+2\\cos(2\\pi\\,100\\text{k}\\,t)\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> The constant gives weight $3$ at $f=0$. Each cosine of amplitude $B$ gives weight $B/2$: $0.5$ at $2$ and $10$ kHz, $0.25$ at $8$ and $12$ kHz, and $1$ at $44$, $46$, $54$, $56$ and $100$ kHz.<br>'
     +'<b>Solution — (c).</b> The DSB-SC part is the four lines around $50$ kHz. Use an ideal bandpass filter centred at $50$ kHz with bandwidth $2W=12$ kHz, so cutoffs at $44$ and $56$ kHz. '
     +'$$z(t)=4m(t)\\cos(2\\pi\\,50\\,000\\,t)$$<br>'
     +'<b>Solution — (d).</b> Four cosines of amplitude $2$ carry $2^{2}/2=2$ W each, so $P_z=8$ W. '
     +'The term $m^{2}$ reaches $2W=12$ kHz, and the wanted band starts at $f_c-W$. It must start above $2W$. $$f_c-W>2W\\quad\\Longrightarrow\\quad f_c>3W=18\\ \\text{kHz}$$<br>'
     +'<b>Check.</b> $P_m=\\tfrac12+\\tfrac12=1$ W, and $A_c^{2}P_m/2$ with $A_c=4$ gives $16(1)/2=8$ W.',
  figSol: () => stack(760, [
    [panels([{xr:[-0.5,13], xt:[0,2,8,10,12], ls:[[0,3,C.mid],[2,0.5,C.mid],[8,0.25,C.mid],[10,0.5,C.mid],[12,0.25,C.mid]]}], {yr:[0,3.6], yl:'|Y(f)|,\\ f\\ge0', h:230}),230],
    [panels([{xr:[42,58], xt:[44,46,50,54,56], band:[[44,56]], ls:[[44,1,C.out],[46,1,C.out],[54,1,C.out],[56,1,C.out]]},
             {xr:[96,104], xt:[100], w:220, ls:[[100,1,C.mid]]}], {yr:[0,1.5], yl:'|Y(f)|', h:230}),230]]),
  err:'Common error: forgetting the cross term $2\\cos a\\cos b$ of $m^{2}$. It adds lines at $2$ and $10$ kHz.',
  teach:'Ask what $z(t)$ becomes if the filter is widened to $40$ to $60$ kHz. Nothing changes; ask why.' },

{ id:'D2-21', module:'M2', type:'nonlin', src:'PS P3.18',
  stem:'In the system below, $x(t)=m(t)+\\cos(2\\pi f_0t)$ with $f_0=20$ kHz, and the message has bandwidth $W=2$ kHz. The device is $y_1=x^{2}$. The bandpass filter is ideal, centred at $f_0$ with bandwidth $2W$. The lowpass filter is ideal with cutoff $W$. According to the information given above,',
  figure: () => stack(760, [[chainBlocks(),130],[mPlot(f=>Math.abs(f)<=2 ? 1-Math.abs(f)/2 : 0, 2, 4, 'M(0)'),230]]),
  parts:['[7 pts] Write $y_1(t)$ and list the bands its spectrum occupies.',
         '[6 pts] Write $y_2(t)$ and name the type of wave.',
         '[6 pts] Write $y_3(t)$ and $y_4(t)$, and give the bandwidth of each of $y_2$, $y_3$ and $y_4$.',
         '[6 pts] The second oscillator has a phase error, $\\cos(2\\pi f_0t+\\phi)$. Find $y_4(t)$, and the smallest $f_0$ for which the bandpass filter can separate its band.'],
  sol:'<b>Given.</b> $x=m+\\cos(2\\pi f_0t)$ with $f_0=20$ kHz and $W=2$ kHz. A square law and a bandpass filter on $18$ to $22$ kHz follow. Then come a product with $\\cos(2\\pi f_0t)$ and a lowpass filter with cutoff $2$ kHz.<br>'
     +'<b>Find.</b> $y_1$ to $y_4$, their bands, the effect of a phase error, and the smallest $f_0$.<br>'
     +'<b>Method.</b> Expand the square, keep the term the filter passes, and apply $\\cos^{2}\\theta=\\tfrac12(1+\\cos2\\theta)$ at the second product.<br>'
     +'<b>Solution — (a).</b> $$y_1(t)=m^{2}(t)+\\tfrac12+2m(t)\\cos(2\\pi f_0t)+\\tfrac12\\cos(4\\pi f_0t)$$ '
     +'The bands are: $m^{2}$ and the constant on $|f|\\le2W=4$ kHz, the product term on $18$ to $22$ kHz, and a line at $2f_0=40$ kHz.<br>'
     +'<b>Solution — (b).</b> The filter keeps $18$ to $22$ kHz. $$y_2(t)=2m(t)\\cos(2\\pi f_0t)$$ This is a DSB-SC wave with carrier $20$ kHz.<br>'
     +'<b>Solution — (c).</b> Multiply by the oscillator again. $$\\begin{aligned}y_3(t)&=2m(t)\\cos^{2}(2\\pi f_0t)\\\\&=m(t)+m(t)\\cos(4\\pi f_0t)\\end{aligned}$$ '
     +'The lowpass filter keeps the first term, so $y_4(t)=m(t)$. '
     +'The bandwidth of $y_2$ is $2W=4$ kHz. $y_3$ fills $|f|\\le2$ kHz and $38$ to $42$ kHz. $y_4$ has bandwidth $W=2$ kHz.<br>'
     +'<b>Solution — (d).</b> With the phase error, use $2\\cos\\theta\\cos(\\theta+\\phi)=\\cos\\phi+\\cos(2\\theta+\\phi)$. '
     +'$$y_3(t)=m(t)\\cos\\phi+m(t)\\cos(4\\pi f_0t+\\phi),\\qquad y_4(t)=m(t)\\cos\\phi$$ '
     +'The band of $m^{2}$ ends at $2W$, and the wanted band starts at $f_0-W$. They separate when $f_0-W>2W$, that is $f_0>3W=6$ kHz.<br>'
     +'<b>Check.</b> With $\\phi=0$ the output is $m(t)$ with gain $1$. With $\\phi=90^\\circ$ it is zero, the quadrature null.',
  figSol: () => panels([
      {xr:[-5,5], xt:[-4,-2,0,2,4], draw:a=>{
        a.curve(f=>0.35*tconv(f,2), {color:C.mid, width:2.2, n:900});
        a.impulse(0, 0.8, {color:C.mid, label:false});
        a.note(0.3, 0.88, '1/2', {tex:true, color:C.mid}); }},
      {xr:[17,23], xt:[18,20,22], band:[[18,22]], draw:a=>{
        a.curve(f=>Math.abs(f-20)<=2 ? 1-Math.abs(f-20)/2 : 0, {color:C.out, width:2.2, n:900});
        a.note(20.3, 1.05, 'M(f-f_0)', {tex:true, color:C.out}); }},
      {xr:[38,42], xt:[40], w:180, draw:a=>{
        a.impulse(40, 0.25, {color:C.mid, label:false});
        a.note(40.3, 0.34, '1/4', {tex:true, color:C.mid}); }}],
    {yr:[0,1.3], yl:'|Y_1(f)|'}),
  err:'Common error: letting the second product halve the message. $2m\\cos^{2}\\theta$ gives $m$, because the first stage already supplied the factor $2$.',
  teach:'Ask what $y_4$ is if the second oscillator runs at $20.1$ kHz. Compare with the phase error: a frequency error is a phase error that grows with time.' },

/* ---- the phasing modulator ------------------------------------------- */
{ id:'D2-22', module:'M2', type:'phasing', src:'S1617 MT1 Q2',
  stem:'Consider the modulator below, where the in-phase and quadrature signals $u_3(t)$ and $u_6(t)$ are subtracted to give the bandpass signal $s(t)=u_3(t)-u_6(t)$. The message is $m(t)=3\\cos(2\\pi\\,2000\\,t)$, $\\mathcal{H}$ denotes the Hilbert transform, and the oscillator is $2\\cos(2\\pi f_0t)$ with $f_0=40$ kHz. The lowpass filters are ideal with cutoff $f_0$. According to the information given above,',
  figure: () => weaverBlocks(),
  parts:['[8 pts] Derive $u_1(t)$, $u_2(t)$ and $u_3(t)$.',
         '[8 pts] Derive $u_4(t)$, $u_5(t)$ and $u_6(t)$.',
         '[5 pts] Find $s(t)$. Name the type of wave and its carrier frequency.',
         '[4 pts] Obtain the complex envelope of $s(t)$ with respect to the carrier $2f_0$.'],
  sol:'<b>Given.</b> $m(t)=3\\cos x$ with $x=2\\pi\\,2000\\,t$, and the oscillator $2\\cos y$ with $y=2\\pi\\,40\\,000\\,t$. The Hilbert transform of $2\\cos y$ is $2\\sin y$. The lowpass filters pass $|f|<40$ kHz.<br>'
     +'<b>Find.</b> $u_1$ to $u_6$, $s(t)$, its type and carrier, and its complex envelope.<br>'
     +'<b>Method.</b> Turn each product into a sum, then let each filter remove the term above $40$ kHz.<br>'
     +'<b>Solution — (a).</b> Use $2\\cos x\\cos y=\\cos(y-x)+\\cos(y+x)$. $$\\begin{aligned}u_1(t)&=3\\cos x\\cdot2\\cos y=3\\cos(2\\pi\\,38\\text{k}\\,t)+3\\cos(2\\pi\\,42\\text{k}\\,t)\\\\u_2(t)&=3\\cos(2\\pi\\,38\\text{k}\\,t)\\end{aligned}$$ '
     +'The filter removes $42$ kHz. Multiply by $2\\cos y$ again. $$u_3(t)=3\\cos(2\\pi\\,78\\text{k}\\,t)+3\\cos(2\\pi\\,2\\text{k}\\,t)$$<br>'
     +'<b>Solution — (b).</b> Use $2\\cos x\\sin y=\\sin(y+x)+\\sin(y-x)$. $$\\begin{aligned}u_4(t)&=3\\cos x\\cdot2\\sin y=3\\sin(2\\pi\\,42\\text{k}\\,t)+3\\sin(2\\pi\\,38\\text{k}\\,t)\\\\u_5(t)&=3\\sin(2\\pi\\,38\\text{k}\\,t)\\end{aligned}$$ '
     +'Multiply by $2\\sin y$ and use $2\\sin p\\sin q=\\cos(p-q)-\\cos(p+q)$. $$u_6(t)=3\\cos(2\\pi\\,2\\text{k}\\,t)-3\\cos(2\\pi\\,78\\text{k}\\,t)$$<br>'
     +'<b>Solution — (c).</b> Subtract. The $2$ kHz terms cancel and the $78$ kHz terms add. $$s(t)=u_3(t)-u_6(t)=6\\cos(2\\pi\\,78\\,000\\,t)$$ '
     +'A message tone at $2$ kHz below $2f_0=80$ kHz: $s(t)$ is a lower-sideband SSB wave with carrier $80$ kHz.<br>'
     +'<b>Solution — (d).</b> Write $s(t)=\\mathrm{Re}\\{\\tilde s(t)\\,e^{j2\\pi(80\\,000)t}\\}$. Since $78\\,000=80\\,000-2000$, $$\\tilde s(t)=6\\,e^{-j2\\pi\\,2000\\,t}$$<br>'
     +'<b>Check.</b> $\\mathrm{Re}\\{6e^{-j2\\pi\\,2000\\,t}e^{j2\\pi\\,80\\,000\\,t}\\}=6\\cos(2\\pi\\,78\\,000\\,t)$. A negative frequency in the complex envelope marks the lower sideband.',
  figSol: () => panels([
      {xr:[-82,-74], xt:[-80,-78,-76], ls:[[-78,3,C.out]]},
      {xr:[74,82], xt:[76,78,80], ls:[[78,3,C.out]]}],
    {yr:[0,3.7], yl:'|S(f)|'}),
  err:'Common error: keeping the $2$ kHz terms in $s(t)$. They appear in both $u_3$ and $u_6$ with the same sign, so the subtraction cancels them.',
  teach:'Ask what $s(t)$ becomes if the subtractor is replaced by an adder. The $78$ kHz terms cancel, and a $2$ kHz tone of amplitude $6$ remains.' },

{ id:'D2-23', module:'M2', type:'phasing', src:'S1617 MT1 Q2',
  stem:'The phasing modulator below has $A_c=5$ and $f_c=100$ kHz. The message is $m(t)=2\\cos(2\\pi\\,1000\\,t)+\\sin(2\\pi\\,3000\\,t)$, and $\\hat m(t)$ is its Hilbert transform. According to the information given above,',
  figure: () => phasingBlocks('5\\cos(2\\pi f_ct)', '5\\sin(2\\pi f_ct)'),
  parts:['[6 pts] Find $\\hat m(t)$.',
         '[7 pts] Write $u(t)=A_cm(t)\\cos(2\\pi f_ct)-A_c\\hat m(t)\\sin(2\\pi f_ct)$ as a sum of single sinusoids, and name the sideband.',
         '[6 pts] The subtractor is changed to an adder. Write the new output, and sketch both magnitude spectra for $f>0$.',
         '[6 pts] Find the complex envelope of $u(t)$ and the largest and smallest values of its envelope.'],
  sol:'<b>Given.</b> $m=2\\cos a+\\sin b$ with $a=2\\pi\\,1000\\,t$ and $b=2\\pi\\,3000\\,t$, $A_c=5$, and $y=2\\pi\\,10^{5}t$.<br>'
     +'<b>Find.</b> $\\hat m(t)$, the upper and lower sideband outputs, the complex envelope, and its magnitude range.<br>'
     +'<b>Method.</b> The Hilbert transform shifts every positive frequency by $-90^\\circ$: $\\cos\\to\\sin$ and $\\sin\\to-\\cos$. Then use the angle-sum identities.<br>'
     +'<b>Solution — (a).</b> $$\\hat m(t)=2\\sin(2\\pi\\,1000\\,t)-\\cos(2\\pi\\,3000\\,t)$$<br>'
     +'<b>Solution — (b).</b> Treat the two tones separately. $$\\begin{aligned}2\\cos a\\cos y-2\\sin a\\sin y&=2\\cos(y+a)\\\\\\sin b\\cos y+\\cos b\\sin y&=\\sin(y+b)\\end{aligned}$$ '
     +'Multiply by $A_c=5$. $$u(t)=10\\cos(2\\pi\\,101\\,000\\,t)+5\\sin(2\\pi\\,103\\,000\\,t)$$ Both lines are above $f_c$, so this is the upper sideband.<br>'
     +'<b>Solution — (c).</b> With the adder, $u=A_c[m\\cos y+\\hat m\\sin y]$. $$\\begin{aligned}2\\cos a\\cos y+2\\sin a\\sin y&=2\\cos(y-a)\\\\\\sin b\\cos y-\\cos b\\sin y&=-\\sin(y-b)\\end{aligned}$$ '
     +'$$u_{LSB}(t)=10\\cos(2\\pi\\,99\\,000\\,t)-5\\sin(2\\pi\\,97\\,000\\,t)$$ '
     +'The USB spectrum has magnitude $5$ at $101$ kHz and $2.5$ at $103$ kHz. The LSB spectrum has $5$ at $99$ kHz and $2.5$ at $97$ kHz.<br>'
     +'<b>Solution — (d).</b> The USB complex envelope is $\\tilde u=A_c(m+j\\hat m)$. Each tone becomes one exponential. '
     +'$$\\begin{aligned}2\\cos a+j2\\sin a&=2e^{ja}\\\\\\sin b-j\\cos b&=-je^{jb}\\\\\\tilde u(t)&=10e^{j2\\pi\\,1000\\,t}-5j\\,e^{j2\\pi\\,3000\\,t}\\end{aligned}$$ '
     +'Take out $e^{ja}$, which has magnitude $1$, and let $\\varphi=b-a=2\\pi\\,2000\\,t$. $$|\\tilde u|^{2}=|10-5je^{j\\varphi}|^{2}=(10+5\\sin\\varphi)^{2}+(5\\cos\\varphi)^{2}=125+100\\sin\\varphi$$ '
     +'So $|\\tilde u|$ runs from $\\sqrt{25}=5$ to $\\sqrt{225}=15$.<br>'
     +'<b>Check.</b> $P_u=10^{2}/2+5^{2}/2=62.5$ W. This equals $A_c^{2}P_m=25(2+0.5)=62.5$ W.',
  figSol: () => panels([
      {xr:[96,104], xt:[97,99,100,101,103], ls:[[101,5,C.in],[103,2.5,C.in]], yl:'|U(f)|'},
      {xr:[96,104], xt:[97,99,100,101,103], ls:[[97,2.5,C.out],[99,5,C.out]], yl:'|U_{LSB}(f)|'}],
    {yr:[0,6.2]}),
  err:'Common error: taking the Hilbert transform of $\\sin$ as $\\cos$. It is $-\\cos$, and with the wrong sign the $3$ kHz tone lands in the wrong sideband.',
  teach:'Ask why the envelope of an SSB wave varies even though each tone gives a constant-envelope line. The answer is the beat between the two lines, $2$ kHz apart.' },

{ id:'D2-24', module:'M2', type:'phasing', src:'S1617 MT1 Q2',
  stem:'A phasing modulator should produce the upper sideband of $m(t)=\\cos(2\\pi\\,2000\\,t)$ with $A_c=4$ and $f_c=60$ kHz. Its quadrature carrier is faulty: it is $A_c\\sin(2\\pi f_ct+\\theta)$ with $\\theta=10^\\circ$ instead of $A_c\\sin(2\\pi f_ct)$. According to the information given above,',
  figure: () => phasingBlocks('4\\cos(2\\pi f_ct)', '4\\sin(2\\pi f_ct+\\theta)'),
  parts:['[5 pts] Write the output when $\\theta=0$.',
         '[8 pts] For $\\theta\\ne0$, write the output as one tone above $f_c$ plus one tone below $f_c$.',
         '[6 pts] For $\\theta=10^\\circ$, find the amplitudes of both tones and the suppression of the unwanted sideband in dB.',
         '[6 pts] Find the largest $\\theta$ that keeps the unwanted sideband at least $30$ dB below the wanted one.'],
  sol:'<b>Given.</b> $u=A_c\\cos x\\cos y-A_c\\sin x\\sin(y+\\theta)$ with $x=2\\pi\\,2000\\,t$, $y=2\\pi\\,60\\,000\\,t$ and $A_c=4$.<br>'
     +'<b>Find.</b> The ideal output, the two tones for $\\theta\\ne0$, their amplitudes, the suppression, and the largest $\\theta$ for $30$ dB.<br>'
     +'<b>Method.</b> Expand both products into sums. Then pair the terms at the same frequency with the sum-to-product identities.<br>'
     +'<b>Solution — (a).</b> With $\\theta=0$, $\\cos x\\cos y-\\sin x\\sin y=\\cos(y+x)$. $$u(t)=4\\cos(2\\pi\\,62\\,000\\,t)$$<br>'
     +'<b>Solution — (b).</b> Expand each product. $$\\begin{aligned}\\cos x\\cos y&=\\tfrac12[\\cos(y-x)+\\cos(y+x)]\\\\\\sin x\\sin(y+\\theta)&=\\tfrac12[\\cos(y-x+\\theta)-\\cos(y+x+\\theta)]\\end{aligned}$$ '
     +'Subtract and group by frequency. $$u=\\tfrac{A_c}{2}\\bigl[\\cos(y+x)+\\cos(y+x+\\theta)\\bigr]+\\tfrac{A_c}{2}\\bigl[\\cos(y-x)-\\cos(y-x+\\theta)\\bigr]$$ '
     +'Use $\\cos p+\\cos q=2\\cos\\frac{p+q}{2}\\cos\\frac{p-q}{2}$ and $\\cos p-\\cos q=-2\\sin\\frac{p+q}{2}\\sin\\frac{p-q}{2}$. '
     +'$$u(t)=A_c\\cos\\tfrac{\\theta}{2}\\,\\cos\\bigl(y+x+\\tfrac{\\theta}{2}\\bigr)+A_c\\sin\\tfrac{\\theta}{2}\\,\\sin\\bigl(y-x+\\tfrac{\\theta}{2}\\bigr)$$<br>'
     +'<b>Solution — (c).</b> With $\\theta/2=5^\\circ$: the $62$ kHz tone has amplitude $4\\cos5^\\circ=3.985$, and the $58$ kHz tone has $4\\sin5^\\circ=0.3486$. '
     +'$$\\frac{0.3486}{3.985}=\\tan5^\\circ=0.0875,\\qquad 20\\log_{10}\\frac{1}{0.0875}=21.16\\ \\text{dB}$$<br>'
     +'<b>Solution — (d).</b> Require $20\\log_{10}\\cot(\\theta/2)\\ge30$. $$\\tan\\frac{\\theta}{2}\\le10^{-1.5}=0.0316,\\qquad \\theta\\le2\\arctan(0.0316)=3.62^\\circ$$<br>'
     +'<b>Check.</b> The total power is $A_c^{2}(\\cos^{2}5^\\circ+\\sin^{2}5^\\circ)/2=8$ W, the same as the ideal output. The error moves power between sidebands. It does not lose any.',
  figSol: () => panels([{xr:[56,64], xt:[58,60,62], ls:[[58,0.17,C.err],[62,1.99,C.in]]}], {yr:[0,2.4], yl:'|U(f)|'}),
  err:'Common error: expecting the error to reduce only the wanted tone. A quadrature error also lets part of the unwanted sideband through.',
  teach:'Ask what a $\\theta$ error in the Hilbert branch does instead, a $90^\\circ-\\theta$ shift for every message frequency. The result is the same pair of tones.' },

/* ---- modulators, detectors, multiplexing and the receiver ------------- */
{ id:'D2-25', module:'M2', type:'systems', src:'PS P3.21',
  stem:'A VSB transmitter passes the DSB-SC wave $u(t)=4m(t)\\cos(2\\pi f_ct)$ through the bandpass filter $H(f)$ drawn below, with $f_c=100$ kHz. The message is $m(t)=\\cos(2\\pi\\,500\\,t)+2\\cos(2\\pi\\,3000\\,t)$. For $f>0$ the filter is $0$ below $99$ kHz, rises linearly to $1$ at $101$ kHz, and stays $1$ up to $104$ kHz. According to the information given above,',
  figure: () => vsbH(),
  parts:['[6 pts] Show that $H(f_c-f)+H(f_c+f)=1$ for $0\\le f\\le3$ kHz.',
         '[7 pts] Write the filter output $v(t)$ as a sum of cosines.',
         '[6 pts] A receiver multiplies $v(t)$ by $2\\cos(2\\pi f_ct)$ and keeps $|f|<4$ kHz. Find its output.',
         '[6 pts] Find the bandwidth of $v(t)$ and compare it with DSB-SC and SSB.'],
  sol:'<b>Given.</b> $u(t)=4m(t)\\cos(2\\pi f_ct)$, $f_c=100$ kHz, tones at $0.5$ and $3$ kHz, and $H(f)=(f-99)/2$ for $99\\le f\\le101$ kHz with $f$ in kHz.<br>'
     +'<b>Find.</b> The VSB condition, $v(t)$, the receiver output, and the bandwidth.<br>'
     +'<b>Method.</b> The filter scales each line of $u(t)$ by its gain at that frequency. The receiver adds the two lines of each tone back together.<br>'
     +'<b>Solution — (a).</b> For $0\\le f\\le1$ kHz both points are on the ramp. $$H(100-f)+H(100+f)=\\frac{1-f}{2}+\\frac{1+f}{2}=1$$ '
     +'For $1<f\\le3$ kHz, $H(100-f)=0$ and $H(100+f)=1$, so the sum is again $1$.<br>'
     +'<b>Solution — (b).</b> $u(t)$ has lines of amplitude $2$ at $99.5$ and $100.5$ kHz, and $4$ at $97$ and $103$ kHz. The gains are $H(99.5)=0.25$, $H(100.5)=0.75$, $H(97)=0$ and $H(103)=1$. '
     +'$$v(t)=0.5\\cos(2\\pi\\,99\\,500\\,t)+1.5\\cos(2\\pi\\,100\\,500\\,t)+4\\cos(2\\pi\\,103\\,000\\,t)$$<br>'
     +'<b>Solution — (c).</b> A line $B\\cos(2\\pi(f_c\\pm f_m)t)$ times $2\\cos(2\\pi f_ct)$ leaves $B\\cos(2\\pi f_mt)$ after the filter. '
     +'$$\\begin{aligned}y(t)&=(0.5+1.5)\\cos(2\\pi\\,500\\,t)+4\\cos(2\\pi\\,3000\\,t)\\\\&=2\\cos(2\\pi\\,500\\,t)+4\\cos(2\\pi\\,3000\\,t)=2m(t)\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The signal runs from $f_c-f_v=99$ kHz to $f_c+W=103$ kHz, with $f_v=1$ kHz. $$B_T=W+f_v=3+1=4\\ \\text{kHz}$$ DSB-SC needs $2W=6$ kHz and SSB needs $W=3$ kHz.<br>'
     +'<b>Check.</b> Each tone returns with gain $2[H(f_c-f_m)+H(f_c+f_m)]=2=A_c/2$. The same receiver on the unfiltered DSB-SC wave gives $A_c=4$. Part (a) makes the gain equal for both tones.',
  figSol: () => panels([{xr:[96,105], xt:[97,99,99.5,100.5,101,103], draw:a=>{
      a.curve(f=>vsbGain(f)*2.6, {color:C.h, width:2, n:900, dash:'6 4'});
      a.impulse(99.5, 0.25, {color:C.out}); a.impulse(100.5, 0.75, {color:C.out}); a.impulse(103, 2, {color:C.out});
      a.note(101.3, 2.75, 'H(f)', {tex:true, color:C.h}); }}], {yr:[0,3.1], yl:'|V(f)|,\\ f>0'}),
  err:'Common error: giving the $500$ Hz tone gain $1$ at both lines. The ramp passes $0.25$ and $0.75$ of the two lines, and only their sum is $1$.',
  teach:'Ask why television used VSB: picture signals have energy near $0$ Hz, where an SSB filter would need an impossible step.' },

{ id:'D2-26', module:'M2', type:'systems', src:'PS P3.24',
  stem:'Twenty-four voice signals, each band-limited to $3.4$ kHz, are combined by frequency-division multiplexing. A guard band of $0.6$ kHz follows each channel. According to the information given above,',
  parts:['[6 pts] Find the total bandwidth when each channel uses USB SSB, and when each uses DSB-SC.',
         '[6 pts] The channels are split into $L$ groups of $K$, with $LK=24$. A group needs $K$ subcarriers and the groups need $L$ group carriers. Find $L$ and $K$ that minimise $L+K$.',
         '[7 pts] Take $K=6$, with USB subcarriers at $12$, $16$, $20$, $24$, $28$ and $32$ kHz. Find the band that one group occupies.',
         '[6 pts] Each group is moved up by USB modulation so that the four groups fill $60$ to $156$ kHz without gaps. Find the four group carrier frequencies.'],
  sol:'<b>Given.</b> $24$ channels, $W=3.4$ kHz each, and a guard band of $0.6$ kHz after each.<br>'
     +'<b>Find.</b> The SSB and DSB-SC totals, the best $L$ and $K$, the group band, and the group carriers.<br>'
     +'<b>Method.</b> Each channel takes its signal band plus its guard band. A USB carrier $F$ moves a band $[a,b]$ to $[F+a,F+b]$.<br>'
     +'<b>Solution — (a).</b> With SSB each channel takes $3.4+0.6=4$ kHz. With DSB-SC it takes $6.8+0.6=7.4$ kHz. '
     +'$$B_{SSB}=24(4)=96\\ \\text{kHz},\\qquad B_{DSB}=24(7.4)=177.6\\ \\text{kHz}$$<br>'
     +'<b>Solution — (b).</b> List the factor pairs of $24$ and their sums. $$(1,24)\\to25,\\quad(2,12)\\to14,\\quad(3,8)\\to11,\\quad(4,6)\\to10$$ '
     +'The smallest sum is $10$, with $\\{L,K\\}=\\{4,6\\}$. So $10$ oscillator frequencies replace $24$.<br>'
     +'<b>Solution — (c).</b> Channel $i$ occupies $f_{ci}$ to $f_{ci}+3.4$ kHz, then a guard band to $f_{ci}+4$ kHz. The first starts at $12$ kHz and the last ends at $32+4=36$ kHz. '
     +'$$\\text{group band}=12\\text{ to }36\\ \\text{kHz},\\quad\\text{width }6(4)=24\\ \\text{kHz}$$<br>'
     +'<b>Solution — (d).</b> Group $j$ with carrier $F_j$ occupies $F_j+12$ to $F_j+36$ kHz. The groups follow each other every $24$ kHz from $60$ kHz. '
     +'$$\\begin{aligned}F_1+12&=60\\ \\Rightarrow\\ F_1=48\\ \\text{kHz}\\\\F_2&=72,\\quad F_3=96,\\quad F_4=120\\ \\text{kHz}\\end{aligned}$$<br>'
     +'<b>Check.</b> The last group ends at $120+36=156$ kHz. The total, $156-60=96$ kHz, matches the SSB bandwidth of part (a).',
  figSol: () => fdmFig(),
  err:'Common error: leaving out the guard bands. Each channel takes $4$ kHz, not $3.4$ kHz, so the total is $96$ kHz and not $81.6$ kHz.',
  teach:'Ask where the lower sideband of each group modulation falls, and why each group needs a filter after its modulator.' },

{ id:'D2-27', module:'M2', type:'systems', src:'PS P3.12',
  stem:'A DSB-SC wave $u(t)=A_cm(t)\\cos(2\\pi f_ct)$ with $f_c=1$ MHz is fed to an envelope detector. The detector is a diode followed by a capacitor $C=1$ nF in parallel with a resistor $R$. The message bandwidth is $W=5$ kHz. According to the information given above,',
  parts:['[7 pts] Show that the envelope of $u(t)$ is $A_c|m(t)|$.',
         '[6 pts] Take $A_c=1$ and $m(t)=\\cos(2\\pi\\,2000\\,t)$. Find the detector output, its fundamental frequency and its mean value. Is $m(t)$ recovered?',
         '[6 pts] Take $A_c=1$ and $m(t)=2+\\cos(2\\pi\\,2000\\,t)$. Find the detector output, and name the wave $u(t)$ with its index.',
         '[6 pts] State the range that $RC$ must lie in. Choose $RC$ as the geometric mean of its limits, and find $R$.'],
  sol:'<b>Given.</b> $u(t)=A_cm(t)\\cos(2\\pi f_ct)$, $f_c=10^{6}$ Hz, $W=5000$ Hz and $C=10^{-9}$ F.<br>'
     +'<b>Find.</b> The envelope, the detector output for two messages, the wave type, the range of $RC$, and $R$.<br>'
     +'<b>Method.</b> The envelope is the magnitude of the complex envelope. An ideal envelope detector outputs the envelope, which is never negative.<br>'
     +'<b>Solution — (a).</b> Write $u(t)$ with its complex envelope $\\tilde u(t)$. $$u(t)=\\mathrm{Re}\\bigl\\{A_cm(t)\\,e^{j2\\pi f_ct}\\bigr\\},\\qquad\\tilde u(t)=A_cm(t)$$ '
     +'The complex envelope is real, and the envelope is its magnitude. $$V(t)=|\\tilde u(t)|=A_c|m(t)|$$<br>'
     +'<b>Solution — (b).</b> The output is $|\\cos(2\\pi\\,2000\\,t)|$. It repeats every $T=0.25$ ms, half the tone period, so its fundamental is $4$ kHz. Take its mean over one repeat, with $\\theta=2\\pi\\,2000\\,t$ running from $-\\pi/2$ to $\\pi/2$. '
     +'$$\\begin{aligned}\\bar y&=\\frac{1}{T}\\int_{-T/2}^{T/2}\\cos(2\\pi\\,2000\\,t)\\,dt=\\frac{1}{T}\\cdot\\frac{1}{4000\\pi}\\Bigl[\\sin\\theta\\Bigr]_{-\\pi/2}^{\\pi/2}\\\\&=\\frac{2}{4000\\pi T}=\\frac{2}{\\pi}=0.637\\end{aligned}$$ '
     +'The output is a rectified tone, not $m(t)$: the negative half cycles are folded up.<br>'
     +'<b>Solution — (c).</b> Now $m(t)\\ge2-1=1>0$, so $|m(t)|=m(t)$ and the output is $2+\\cos(2\\pi\\,2000\\,t)$. Removing the DC value $2$ leaves the tone. '
     +'$$u(t)=2\\bigl[1+0.5\\cos(2\\pi\\,2000\\,t)\\bigr]\\cos(2\\pi f_ct)$$ This is conventional AM with index $a=0.5$.<br>'
     +'<b>Solution — (d).</b> $$\\frac{1}{f_c}=1\\ \\mu\\text{s},\\qquad\\frac{1}{W}=200\\ \\mu\\text{s},\\qquad1\\ \\mu\\text{s}\\ll RC\\ll200\\ \\mu\\text{s}$$ '
     +'$$\\begin{aligned}RC&=\\sqrt{(1\\ \\mu\\text{s})(200\\ \\mu\\text{s})}=14.14\\ \\mu\\text{s}\\\\R&=\\frac{14.14\\times10^{-6}}{10^{-9}}=14.14\\ \\text{k}\\Omega\\end{aligned}$$<br>'
     +'<b>Check.</b> The chosen $RC$ is $14.14$ times $1/f_c$ and $1/14.14$ of $1/W$, so it is equally far from both limits on a ratio scale.',
  figSol: () => { const a = P.Axes({w:760,h:250,xr:[0,1],yr:[-1.3,1.3],xlabel:'t\\;(\\text{ms})',ylabel:'y(t)',pad:{l:58,r:26,t:24,b:44},
      xstep:0.25,yticksOverride:[-1,0,0.637,1]});
    a.curve(t=>Math.cos(TAU*2*t), {color:C.in, width:1.8, n:900, dash:'6 4'});
    a.curve(t=>Math.abs(Math.cos(TAU*2*t)), {color:C.out, width:2.4, n:900});
    a.hline(2/Math.PI, {color:C.out});
    a.note(0.04, -0.75, 'm(t)', {tex:true, color:C.in}); a.note(0.56, 1.12, '|m(t)|', {tex:true, color:C.out});
    return a.svg(); },
  err:'Common error: using an envelope detector on DSB-SC. It returns $|m(t)|$, which equals $m(t)$ only when the message never goes negative.',
  teach:'Ask how much DC must be added to $\\cos(2\\pi\\,2000\\,t)$ before the detector works. The answer, $1$, is the boundary $a=1$.' },

{ id:'D2-28', module:'M2', type:'systems', src:'PS P4.20',
  stem:'A superheterodyne AM receiver tunes the band $530$ to $1700$ kHz. Its intermediate frequency is $f_{IF}=450$ kHz, and the local oscillator is above the station, $f_{LO}=f_c+f_{IF}$. According to the information given above,',
  parts:['[6 pts] Find the local-oscillator range and the ratio of its largest to smallest frequency. Repeat for $f_{LO}=f_c-f_{IF}$.',
         '[6 pts] The receiver is tuned to $700$ kHz. Find $f_{LO}$ and the image frequency. Is the image inside the band?',
         '[7 pts] Show that a station at the image gives the same intermediate frequency. For a channel bandwidth of $10$ kHz, give the limits on the RF filter bandwidth.',
         '[6 pts] Find the smallest $f_{IF}$ for which no image lies inside the band, and the local-oscillator range then.'],
  sol:'<b>Given.</b> A band from $530$ to $1700$ kHz, $f_{IF}=450$ kHz, a channel bandwidth $B_c=10$ kHz, and $f_{LO}=f_c+f_{IF}$.<br>'
     +'<b>Find.</b> The oscillator ranges, $f_{LO}$ and the image at $700$ kHz, the RF filter limits, and the smallest $f_{IF}$ with no image in the band.<br>'
     +'<b>Method.</b> The mixer output contains $|f-f_{LO}|$. Every input with $|f-f_{LO}|=f_{IF}$ reaches the IF stage: the station and its image $f_c+2f_{IF}$.<br>'
     +'<b>Solution — (a).</b> High side: $530+450=980$ kHz to $1700+450=2150$ kHz, a ratio $2150/980=2.19$. '
     +'Low side: $530-450=80$ kHz to $1700-450=1250$ kHz, a ratio $1250/80=15.6$. The smaller ratio is easier to cover with one tuning capacitor.<br>'
     +'<b>Solution — (b).</b> $$f_{LO}=700+450=1150\\ \\text{kHz},\\qquad f_{image}=f_{LO}+f_{IF}=1600\\ \\text{kHz}$$ The image $1600$ kHz is inside the band.<br>'
     +'<b>Solution — (c).</b> The mixer gives $|1600-1150|=450$ kHz, the same as $|700-1150|=450$ kHz. The IF filter cannot tell them apart, so the RF filter must remove the image. '
     +'It must pass the channel and reject a signal $2f_{IF}$ away. $$B_c<B_{RF}<2f_{IF}\\quad\\Longrightarrow\\quad10\\ \\text{kHz}<B_{RF}<900\\ \\text{kHz}$$<br>'
     +'<b>Solution — (d).</b> The image is $f_c+2f_{IF}$. The lowest image belongs to the lowest station, $530$ kHz, and it must lie above $1700$ kHz. '
     +'$$530+2f_{IF}>1700\\quad\\Longrightarrow\\quad f_{IF}>585\\ \\text{kHz}$$ '
     +'So $585$ kHz is the lower bound, and any larger IF works. With $f_{IF}=586$ kHz the oscillator runs from $530+586=1116$ kHz to $1700+586=2286$ kHz.<br>'
     +'<b>Check.</b> With $f_{IF}=450$ kHz the image $f_c+900$ is in the band for $f_c\\le800$ kHz, so stations from $530$ to $800$ kHz are exposed. With $586$ kHz the image of $530$ kHz is $1702$ kHz, just outside.',
  figSol: () => imgFig(),
  err:'Common error: placing the image at $f_{LO}-f_{IF}$. That is the wanted station. The image is on the other side of the oscillator, at $f_{LO}+f_{IF}$.',
  teach:'Ask why FM receivers use $f_{IF}=10.7$ MHz: the image then lies $21.4$ MHz away, outside the FM band altogether.' },

{ id:'D2-29', module:'M2', type:'systems', src:'PS P3.23',
  stem:'A zero-mean normalised message $m_n(t)$, with $\\max|m_n(t)|=1$, has bandwidth $8$ kHz and power $P_{m_n}=0.4$ W. The carrier $A_c\\cos(2\\pi f_ct)$ has power $50$ W. According to the information given above,',
  parts:['[6 pts] For DSB-SC, $u(t)=A_cm_n(t)\\cos(2\\pi f_ct)$, find the bandwidth and the power of $u(t)$.',
         '[6 pts] For SSB, made by keeping one sideband of the DSB-SC wave of (a), find the bandwidth and the power.',
         '[7 pts] For conventional AM with index $a=0.5$, $u(t)=A_c[1+a\\,m_n(t)]\\cos(2\\pi f_ct)$, find the bandwidth, the power and the power efficiency.',
         '[6 pts] Find the index for which the AM sideband power equals the DSB-SC power of (a). How much carrier power does AM send on top?'],
  sol:'<b>Given.</b> $W=8$ kHz, $P_{m_n}=0.4$ W, and $A_c^{2}/2=50$ W, so $A_c=10$.<br>'
     +'<b>Find.</b> The bandwidth and the power for DSB-SC, SSB and AM, the AM efficiency, and an index.<br>'
     +'<b>Method.</b> Multiplying by $\\cos(2\\pi f_ct)$ halves the power when $f_c\\gg W$. The carrier and the sidebands of AM add their powers, since their cross term averages to zero.<br>'
     +'<b>Solution — (a).</b> $$B_T=2W=16\\ \\text{kHz},\\qquad P_u=\\frac{A_c^{2}P_{m_n}}{2}=\\frac{100(0.4)}{2}=20\\ \\text{W}$$<br>'
     +'<b>Solution — (b).</b> One sideband takes half the band and half the power. $$B_T=W=8\\ \\text{kHz},\\qquad P_u=\\frac{20}{2}=10\\ \\text{W}$$<br>'
     +'<b>Solution — (c).</b> The bandwidth is $2W=16$ kHz. Expand $u(t)$ into a carrier term and a sideband term. '
     +'$$\\begin{aligned}P_u&=\\frac{A_c^{2}}{2}+\\frac{A_c^{2}a^{2}P_{m_n}}{2}=50+\\frac{100(0.25)(0.4)}{2}\\\\&=50+5=55\\ \\text{W}\\end{aligned}$$ '
     +'$$\\eta=\\frac{5}{55}=9.09\\%$$<br>'
     +'<b>Solution — (d).</b> Set the AM sideband power equal to $20$ W. $$\\frac{A_c^{2}a^{2}P_{m_n}}{2}=50(0.4)a^{2}=20\\quad\\Longrightarrow\\quad a^{2}=1,\\ a=1$$ '
     +'Even at the largest index, AM sends $50$ W of carrier on top of the $20$ W that carries the message.<br>'
     +'<b>Check.</b> The efficiency formula $a^{2}P_{m_n}/(1+a^{2}P_{m_n})$ gives $0.1/1.1=0.0909$ at $a=0.5$ and $0.4/1.4=0.286$ at $a=1$.',
  figSol: () => { const a = P.Axes({w:760,h:260,xr:[0,4],yr:[0,68],xlabel:'\\text{modulation}',ylabel:'P_u\\;(\\text{W})',
      pad:{l:66,r:26,t:24,b:44},xticksOverride:[],yticksOverride:[0,10,20,50,55]});
    a.rect(0.6, 0, 1.2, 20, {fill:C.dec.in, stroke:C.in});
    a.rect(1.7, 0, 2.3, 10, {fill:C.dec.in, stroke:C.in});
    a.rect(2.8, 0, 3.4, 50, {fill:C.dec.mid, stroke:C.mid});
    a.rect(2.8, 50, 3.4, 55, {fill:C.dec.in, stroke:C.in});
    a.note(0.9, 23, '\\text{DSB-SC},\\ 16\\ \\text{kHz}', {tex:true, anchor:'middle', color:C.in, fs:13});
    a.note(2.0, 13, '\\text{SSB},\\ 8\\ \\text{kHz}', {tex:true, anchor:'middle', color:C.in, fs:13});
    a.note(3.1, 59, '\\text{AM},\\ 16\\ \\text{kHz}', {tex:true, anchor:'middle', color:C.in, fs:13});
    a.note(3.1, 25, '\\text{carrier}', {tex:true, anchor:'middle', color:C.mid, fs:13});
    return a.svg(); },
  err:'Common error: adding the carrier power to DSB-SC. The carrier is suppressed there. Only the term $A_c^{2}P_{m_n}/2$ remains.',
  teach:'Ask why broadcasters still use conventional AM despite the efficiency. The receiver needs only a diode and an $RC$.' },

{ id:'D2-30', module:'M2', type:'systems', src:'PS P3.9',
  stem:'The message $m(t)=4\\cos(2\\pi\\,5000\\,t)$ is multiplied by the periodic pulse train $p(t)$ drawn below. In each period $T_p=10\\ \\mu$s, $p(t)=1$ for $|t|<T_p/4$ and $p(t)=0$ otherwise. An ideal bandpass filter centred at $f_0=1/T_p$ with bandwidth $10$ kHz follows. According to the information given above,',
  figure: () => pulseFig(),
  parts:['[7 pts] Find the Fourier series of $p(t)$ in cosine form.',
         '[6 pts] List the frequencies and amplitudes of the product $x(t)=m(t)p(t)$ up to $310$ kHz.',
         '[6 pts] Write the filter output $u(t)$ and name the type of wave.',
         '[6 pts] Repeat (c) for pulses of width $T_p/4$, so $p(t)=1$ for $|t|<T_p/8$. State the condition on $f_0$ for this modulator to work.'],
  sol:'<b>Given.</b> An even pulse train with period $T_p=10\\ \\mu$s, so $f_0=100$ kHz, and duty cycle $d=1/2$. The message is a $5$ kHz tone of amplitude $4$.<br>'
     +'<b>Find.</b> The series of $p(t)$, the lines of $m(t)p(t)$, $u(t)$, and the effect of $d=1/4$.<br>'
     +'<b>Method.</b> An even signal has a cosine series $a_0+\\sum a_n\\cos(2\\pi nf_0t)$. Each term $a_n\\cos(2\\pi nf_0t)$ copies the message to $nf_0$.<br>'
     +'<b>Solution — (a).</b> The mean is the duty cycle, $a_0=1/2$. For $n\\ge1$, integrate over the pulse. '
     +'$$\\begin{aligned}a_n&=\\frac{2}{T_p}\\int_{-T_p/4}^{T_p/4}\\cos\\frac{2\\pi nt}{T_p}\\,dt=\\frac{2}{T_p}\\Bigl[\\frac{T_p}{2\\pi n}\\sin\\frac{2\\pi nt}{T_p}\\Bigr]_{-T_p/4}^{T_p/4}\\\\&=\\frac{2}{\\pi n}\\sin\\frac{n\\pi}{2}\\end{aligned}$$ '
     +'$$p(t)=\\frac12+\\frac{2}{\\pi}\\Bigl[\\cos(2\\pi f_0t)-\\frac13\\cos(6\\pi f_0t)+\\frac15\\cos(10\\pi f_0t)-\\cdots\\Bigr]$$<br>'
     +'<b>Solution — (b).</b> The term $\\tfrac12$ gives $2\\cos(2\\pi\\,5000\\,t)$. The term $\\tfrac{2}{\\pi}\\cos(2\\pi f_0t)$ gives lines of amplitude $\\tfrac{4}{\\pi}=1.273$ at $95$ and $105$ kHz. '
     +'There is no line near $200$ kHz, since $a_2=0$. The term $-\\tfrac{2}{3\\pi}\\cos(6\\pi f_0t)$ gives lines of amplitude $\\tfrac{4}{3\\pi}=0.424$ at $295$ and $305$ kHz.<br>'
     +'<b>Solution — (c).</b> The filter keeps $95$ to $105$ kHz. $$u(t)=\\frac{2}{\\pi}m(t)\\cos(2\\pi f_0t)=2.546\\cos(2\\pi\\,5000\\,t)\\cos(2\\pi\\,10^{5}t)$$ This is a DSB-SC wave with carrier $100$ kHz.<br>'
     +'<b>Solution — (d).</b> The pulse now ends at $\\pm T_p/8$. Integrate over it with $n=1$. '
     +'$$\\begin{aligned}a_1&=\\frac{2}{T_p}\\int_{-T_p/8}^{T_p/8}\\cos\\frac{2\\pi t}{T_p}\\,dt=\\frac{2}{T_p}\\Bigl[\\frac{T_p}{2\\pi}\\sin\\frac{2\\pi t}{T_p}\\Bigr]_{-T_p/8}^{T_p/8}\\\\&=\\frac{2}{\\pi}\\sin\\frac{\\pi}{4}=\\frac{2}{\\pi}(0.7071)=0.4502\\end{aligned}$$ '
     +'$$u(t)=0.4502\\,m(t)\\cos(2\\pi f_0t)=1.801\\cos(2\\pi\\,5000\\,t)\\cos(2\\pi\\,10^{5}t)$$ '
     +'The wave is still DSB-SC, only smaller. The copy at $f_0$ starts at $f_0-W$ and must clear the baseband term, which ends at $W$. So $f_0>2W=10$ kHz.<br>'
     +'<b>Check.</b> At $d=1/2$, $a_1=\\tfrac{2}{\\pi}\\sin\\tfrac{\\pi}{2}=0.6366$, and $0.6366(4)=2.546$, the amplitude found in (c).',
  figSol: () => panels([
      {xr:[0,10], xt:[0,5], ls:[[5,1,C.mid]]},
      {xr:[92,108], xt:[95,100,105], band:[[95,105]], ls:[[95,0.637,C.out],[105,0.637,C.out]]},
      {xr:[292,308], xt:[295,300,305], ls:[[295,0.212,C.mid],[305,0.212,C.mid]]}],
    {yr:[0,1.25], yl:'|X(f)|,\\ f\\ge0'}),
  err:'Common error: expecting a copy at $2f_0$. With a duty cycle of one half, every even harmonic of $p(t)$ is zero.',
  teach:'Ask why the pulse shape does not matter, only its period: any periodic $p(t)$ has a line at $f_0$ unless $a_1=0$.' }

]);

window.DRILL_M2 = [

{ id:'m2-drill', module:'M2', nav:'Module 3 · practice questions',
  title:'Module 3 — practice questions',
  objective:'Thirty open-ended questions with worked solutions, in the form they are asked in.',
  keywords:'practice questions module 3 amplitude modulation dsb-sc conventional am modulation index sideband power ssb vsb product modulator square law envelope detector superheterodyne image frequency',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Practice D2-01 … D2-30'},
  {t:'title', text:'Practice questions'},
  {t:'small', html:'Work each question before opening its solution. Use these checks:<ul><li>A product with $\\cos(2\\pi f_ct)$ halves each copy. A product with $2\\cos(2\\pi f_ct)$ does not.</li><li>The power of cosines at different frequencies adds.</li><li>The modulation index uses the normalised message $m_n(t)=m(t)/\\max|m(t)|$.</li><li>Draw every impulse with its weight.</li></ul>'},
  {t:'rule', short:true},
  {t:'drill', module:'M2'}
]}

];
})();
