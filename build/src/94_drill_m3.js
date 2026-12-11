/* ==========================================================================
   Practice questions — Module 3.

   Thirty questions in the form of the midterm and final examination
   questions on angle modulation. The examination shapes: an FM or PM wave
   built from a given message, with its instantaneous frequency, deviation and
   Carson bandwidth; an angle-modulated wave written out, read for its power,
   deviation, type and spectrum; the strong lines of a tone-modulated wave; an
   angle-modulated wave through a nonlinear device and a bandpass filter; and
   a square-wave message with its triangle phase and its line spectrum.
   Questions on what the examinations never ask (a pulse message in PM, FM
   against PM, the indirect transmitter, the balanced discriminator, the
   receiver's image band, the power a narrow filter passes) take their shape
   from textbook problems: seven of the thirty, under a quarter.

   Every number is new, and every stated number has an independent check in
   verify/drills_m3.py.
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

/* The Bessel function of the first kind from its integral form,
   J_n(x) = (1/pi) * integral over [0, pi] of cos(n t - x sin t), by Simpson's rule. */
function besJ(n, x){
  const K = 400, h = Math.PI/K; let s = 0;
  for(let k=0;k<=K;k++){ const t = k*h, w = k===0 || k===K ? 1 : k%2 ? 4 : 2;
    s += w*Math.cos(n*t - x*Math.sin(t)); }
  return s*h/3/Math.PI;
}

/* A signed line spectrum about a carrier: [offset, amplitude, colour, label]
   entries drawn as impulses, a label of false hides the number. An optional
   band [f0, f1] is shaded, and an optional span names it. */
function sgn(o){
  const a = P.Axes({w:o.w||760, h:o.h||270, xr:o.xr, yr:o.yr, xlabel:o.xl||'f-f_c\\;(\\text{kHz})',
    ylabel:o.yl||'\\text{line amplitude}', pad:{l:58,r:26,t:24,b:44}, xticksOverride:o.xt, yticksOverride:o.yt||[0]});
  if(o.band) a.rect(o.band[0], o.yr[0]*0.92, o.band[1], o.yr[1]*0.92, {fill:C.dec.h});
  o.ls.forEach(([f,w,col,lab])=>a.impulse(f, w, {color:col||C.in, labelText:lab, label:lab!==false && lab!==undefined}));
  /* the band's name sits above its left end, clear of the axis name right of f = f_c */
  if(o.span){ const y = o.spanY!=null ? o.spanY : o.yr[1]*0.86;
    a.span(o.band[0], o.band[1], y, '', {color:C.h});
    a.note(o.band[0], y+0.07*(o.yr[1]-o.yr[0]), o.span, {tex:true, anchor:'start', color:C.h, fs:14}); }
  if(o.draw) o.draw(a);
  return a.svg();
}

/* Spectra drawn as panels side by side, each with its own frequency range.
   A panel carries lines [f, weight, colour, label], a shaded band, or a
   draw(axes) callback. Panels without a width share what is left of 760. */
const panels = (ps, o) => { const h = o.h||250;
  const fixed = ps.reduce((s,p)=>s+(p.w||0), 0), nAuto = ps.filter(p=>!p.w).length;
  let x = 0, out = '';
  ps.forEach((p,i)=>{ const w = p.w || (760-fixed)/nAuto, yl = p.yl || (i===0 ? (o.yl||'') : '');
    const a = P.Axes({w, h, xr:p.xr, yr:o.yr, xlabel:p.xl||'f\\;(\\text{MHz})', ylabel:yl,
      pad:{l:yl?58:22, r:30, t:24, b:44}, xticksOverride:p.xt, yticksOverride:[]});
    (p.band||[]).forEach(([f0,f1])=>{ a.rect(f0, 0, f1, o.yr[1]*0.92, {fill:C.dec.h}); });
    (p.ls||[]).forEach(([f,wt,col,lab])=>{ a.impulse(f, wt, {color:col||C.in, labelText:lab, label:lab!==false && lab!==undefined}); });
    if(p.draw) p.draw(a);
    out += place(a.svg(), x, 0, w, h); x += w; });
  return `<svg viewBox="0 0 760 ${h}" xmlns="${NS}" role="img">${out}</svg>`; };

/* A time plot of one or more curves: [fn, colour, dash]. */
function tplot(o){
  const a = P.Axes({w:o.w||760, h:o.h||260, xr:o.xr, yr:o.yr, xlabel:o.xl||'t\\;(\\text{ms})', ylabel:o.yl,
    pad:{l:62,r:26,t:24,b:44}, xticksOverride:o.xt, yticksOverride:o.yt});
  (o.hl||[]).forEach(([v,col])=>a.hline(v, {color:col||C.muted}));
  (o.cs||[]).forEach(([fn,col,dash])=>a.curve(fn, {color:col||C.in, width:2.4, n:1600, dash}));
  if(o.draw) o.draw(a);
  return a.svg();
}

/* Line powers as stems against a threshold: keep = [offset, power] drawn in
   colour, drop = [offset, power] drawn muted, thr = the threshold in watts. */
function pstems(o){
  const a = P.Axes({w:760, h:o.h||260, xr:o.xr, yr:o.yr, xlabel:o.xl||'f-f_c\\;(\\text{kHz})', ylabel:o.yl||'P_n\\;(\\text{W})',
    pad:{l:62,r:26,t:24,b:44}, xticksOverride:o.xt, yticksOverride:o.yt});
  a.hline(o.thr, {color:C.h, dash:'6 4', opacity:1});
  a.stem(o.drop, {color:C.muted}); a.stem(o.keep, {color:o.col||C.in});
  a.note(o.xr[1]*0.97, o.thr+0.06*(o.yr[1]-o.yr[0]), o.thrLab, {tex:true, anchor:'end', color:C.h, fs:14});
  if(o.draw) o.draw(a);
  return a.svg();
}

/* An angle-modulated wave through a device and a bandpass filter. */
const devBlocks = (dev, bpf, inp='s(t)') => P.blocks({w:760,h:130,items:[
  {t:'text',x:20,y:58,label:inp,tex:true,anchor:'start',fs:16,color:C.in},
  {t:'arrow',x1:72,y1:62,x2:200,y2:62,color:C.in},
  {t:'box',x:200,y:30,w:190,h:64,label:dev,tex:true,fs:15},
  {t:'text',x:295,y:116,label:'\\text{nonlinear device}',tex:true,fs:13},
  {t:'arrow',x1:390,y1:62,x2:500,y2:62,label:'y(t)',tex:true,color:C.mid},
  {t:'box',x:500,y:32,w:120,h:60,label:'\\text{BPF}',tex:true,color:C.h},
  {t:'text',x:560,y:18,label:bpf,tex:true,fs:13},
  {t:'arrow',x1:620,y1:62,x2:730,y2:62,label:'z(t)',tex:true,color:C.out}
]});

/* The indirect transmitter: a narrowband stage, a first multiplier, and a
   mixer fed from the same oscillator through a second multiplier. L names
   the labels; an empty label is left out. */
const armBlocks = L => P.blocks({w:760,h:236,items:[
  {t:'text',x:14,y:48,label:'m(t)',tex:true,anchor:'start',fs:16,color:C.in},
  {t:'arrow',x1:62,y1:52,x2:140,y2:52,color:C.in},
  {t:'box',x:140,y:24,w:120,h:56,label:'\\text{NB FM}',tex:true,fs:15},
  {t:'arrow',x1:260,y1:52,x2:350,y2:52,label:L.d1,tex:true,color:C.mid},
  {t:'box',x:350,y:24,w:100,h:56,label:L.n1,tex:true,fs:15,color:C.h},
  {t:'arrow',x1:450,y1:52,x2:610,y2:52,label:L.c1,tex:true,color:C.mid},
  {t:'box',x:610,y:30,w:44,h:44,label:'\\times',tex:true,fs:18},
  {t:'arrow',x1:654,y1:52,x2:750,y2:52,label:'u(t)',tex:true,color:C.out},
  {t:'text',x:756,y:104,label:L.out,tex:true,anchor:'end',fs:13,color:C.out},
  {t:'box',x:130,y:154,w:140,h:52,label:'f_0=150\\text{ kHz}',tex:true,fs:14,color:C.mid},
  {t:'arrow',x1:200,y1:154,x2:200,y2:80,color:C.mid},
  {t:'arrow',x1:270,y1:180,x2:350,y2:180,color:C.mid},
  {t:'box',x:350,y:152,w:100,h:56,label:L.n2,tex:true,fs:15,color:C.h},
  {t:'line',d:'M450,180 H632',color:C.mid},
  {t:'arrow',x1:632,y1:180,x2:632,y2:74,color:C.mid},
  {t:'text',x:540,y:166,label:L.c2,tex:true,fs:13,color:C.mid}
].filter(it=>it.t!=='text' || it.label)});

/* ======================================================================
   The taxonomy: the examination question types of this module.
   ====================================================================== */
CONTENT.DRILLTYPES.M3 = [
  { k:'fmmsg', name:'An FM or PM wave from a given message',
    asks:'A message, a carrier and an index are given. Find the deviation constant, the instantaneous frequency, the peak deviation, the wave and its Carson bandwidth.',
    method:['Write the message in one variable and find $\\max|m(t)|$ at its stationary points and its ends.',
            'Rearrange $\\beta=k_f\\max|m(t)|/W$ or $\\beta=k_p\\max|m(t)|$ for the constant.',
            'Integrate the message for the FM phase, with no constant. Then $B_c=2(\\beta+1)W$.'],
    go:'m3-ex-fm' },
  { k:'wave', name:'An angle-modulated wave written out',
    asks:'A wave $A_c\\cos(2\\pi f_ct+\\phi(t))$ is given. Find its power, instantaneous frequency and peak deviation, decide narrowband or wideband, and sketch its spectrum.',
    method:['The power is $A_c^{2}/2$ whatever the phase.',
            'Simplify $\\phi(t)$, then $f_i(t)=f_c+\\tfrac{1}{2\\pi}\\,d\\phi/dt$.',
            'For $\\beta\\ll1$ use $\\cos\\phi\\approx1$ and $\\sin\\phi\\approx\\phi$. Otherwise the lines are $A_cJ_n(\\beta)$.'],
    go:'m3-ex-nb' },
  { k:'lines', name:'The strong lines of a tone-modulated wave',
    asks:'A carrier is modulated by a tone. List every line above a power threshold, with its sign, and compare the list with Carson\'s band.',
    method:['Find $\\beta$, then write $u(t)=\\sum_nA_cJ_n(\\beta)\\cos 2\\pi(f_c+nf_m)t$.',
            'The power of line $n$ is $(A_cJ_n)^{2}/2$. Compare it with the threshold, line by line.',
            'The lower lines take $J_{-n}=(-1)^nJ_n$, so every odd line below $f_c$ changes sign.'],
    go:'m3-ex-bes' },
  { k:'nonlin', name:'An angle-modulated wave through a nonlinear device',
    asks:'An FM wave passes a square-law, cube-law or hard-limiting device and a bandpass filter. Write the output, sketch its spectrum, and find what the filter keeps.',
    method:['Expand the power of the cosine: $\\cos^{2}\\theta=\\tfrac12(1+\\cos2\\theta)$, $\\cos^{3}\\theta=\\tfrac34\\cos\\theta+\\tfrac14\\cos3\\theta$.',
            'A term in $k\\theta$ is an FM wave at $kf_c$ with index $k\\beta$.',
            'List its lines at $kf_c+nf_m$ and keep the ones inside the filter band.'],
    go:'m3-ex-dbl' },
  { k:'square', name:'A square-wave message',
    asks:'A square or two-level message drives an FM or PM modulator. Sketch the phase, estimate the bandwidth, and find which lines carry power.',
    method:['In FM the phase is the integral of the message: a triangle for a square wave.',
            'The wave repeats with the message, so its lines are $f_0$ apart. Find each $c_n$ by integrating over the two halves of a period.',
            'A narrow filter passes power only where a line has a nonzero coefficient.'],
    go:'m3-ex-sq' },
  { k:'fmpm', name:'FM against PM',
    asks:'One message drives both modulators. Compare the phases, the instantaneous frequencies, the indices and the bandwidths, and say how they change with the message.',
    method:['$\\phi(t)=k_pm(t)$ in PM and $\\phi(t)=2\\pi k_f\\int m$ in FM.',
            'For a tone, $\\beta_p=k_pa$ and $\\beta_f=k_fa/f_m$.',
            'Carson\'s rule $2(\\beta+1)f_m$ then shows what a change in $a$ or $f_m$ does to each.'],
    go:'m3-fmpm-bw' },
  { k:'systems', name:'Transmitters and receivers',
    asks:'One block of an FM system is designed: an indirect transmitter, a balanced discriminator, or a superheterodyne receiver.',
    method:['A multiplier scales the deviation and the carrier by $n$. A mixer moves the carrier and keeps the deviation.',
            'A discriminator turns frequency into amplitude along a straight part of its response.',
            'With the oscillator above the station, $f_{LO}=f_c+f_{IF}$ and the image is $f_c+2f_{IF}$.'],
    go:'m3-ex-arm' }
];

/* ======================================================================
   The questions.
   ====================================================================== */
CONTENT.DRILL = CONTENT.DRILL.concat([

/* ---- an FM wave from a two-tone message -------------------------------- */
{ id:'D3-01', module:'M3', type:'fmmsg', src:'S1617 MT2 Q1',
  stem:'The message $m(t)=2\\cos(4000\\pi t)+2\\sin(2000\\pi t)$ V frequency-modulates a carrier of frequency $5$ MHz. The FM wave has amplitude $20$ V and modulation index $\\beta=3$. According to the information given above,',
  parts:['[9 pts] Derive the expression for the instantaneous frequency $f_i(t)$.',
         '[5 pts] Determine the peak frequency deviation in Hz.',
         '[6 pts] Write the FM wave $u(t)$. Evaluate the integral.',
         '[5 pts] Estimate the bandwidth of $u(t)$ by Carson\'s rule.'],
  sol:'<b>Given.</b> $m(t)=2\\cos(4000\\pi t)+2\\sin(2000\\pi t)$ V, $f_c=5$ MHz, $A_c=20$ V and $\\beta=3$.<br>'
     +'<b>Find.</b> $f_i(t)$, $\\Delta f_{\\max}$, $u(t)$ and $B_c$.<br>'
     +'<b>Method.</b> The index is $\\beta=k_f\\max|m(t)|/W$. So find $W$ and $\\max|m(t)|$ first, then $k_f$. The two tones are a frequency and its double, so one variable carries both.<br>'
     +'<b>Solution — (a).</b> The tones are at $4000\\pi/2\\pi=2000$ Hz and $2000\\pi/2\\pi=1000$ Hz. The higher one sets $W=2$ kHz. '
     +'Let $s=\\sin(2000\\pi t)$, which runs over $[-1,1]$. Use $\\cos2x=1-2\\sin^{2}x$. $$\\begin{aligned}m(t)&=2(1-2s^{2})+2s\\\\&=g(s)=2+2s-4s^{2}\\end{aligned}$$ '
     +'Find the stationary point of $g$ and compare it with both ends. $$\\begin{aligned}g\'(s)&=2-8s=0\\quad\\Longrightarrow\\quad s=\\tfrac14\\\\g(\\tfrac14)&=2+0.5-0.25=2.25\\\\g(1)&=2+2-4=0\\\\g(-1)&=2-2-4=-4\\end{aligned}$$ '
     +'So $m(t)$ runs from $-4$ V to $2.25$ V, and $\\max|m(t)|=4$ V. Rearrange the index for $k_f$. $$k_f=\\frac{\\beta W}{\\max|m(t)|}=\\frac{3\\times2000}{4}=1500\\ \\text{Hz/V}$$ '
     +'The instantaneous frequency follows the message. $$\\begin{aligned}f_i(t)&=f_c+k_fm(t)\\\\&=5\\times10^{6}+3000\\cos(4000\\pi t)+3000\\sin(2000\\pi t)\\ \\text{Hz}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> The peak deviation uses the peak magnitude of the message. $$\\Delta f_{\\max}=k_f\\max|m(t)|=1500\\times4=6\\ \\text{kHz}$$ '
     +'The frequency reaches $f_c-6$ kHz but only $f_c+1500(2.25)=f_c+3.375$ kHz.<br>'
     +'<b>Solution — (c).</b> Integrate the message term by term, with no constant. The antiderivative of $\\sin(bt)$ is $-\\cos(bt)/b$. '
     +'$$\\begin{aligned}\\phi(t)&=2\\pi k_f\\int^{t}m(\\tau)\\,d\\tau\\\\&=2\\pi(1500)\\Bigl[\\frac{2\\sin(4000\\pi t)}{4000\\pi}-\\frac{2\\cos(2000\\pi t)}{2000\\pi}\\Bigr]\\\\&=1.5\\sin(4000\\pi t)-3\\cos(2000\\pi t)\\end{aligned}$$ '
     +'Put the phase into the wave. $$u(t)=20\\cos\\bigl(2\\pi(5\\times10^{6})t+1.5\\sin(4000\\pi t)-3\\cos(2000\\pi t)\\bigr)$$<br>'
     +'<b>Solution — (d).</b> Use Carson\'s rule with $\\beta=3$ and $W=2$ kHz. $$B_c=2(\\beta+1)W=2(4)(2)=16\\ \\text{kHz}$$<br>'
     +'<b>Check.</b> Differentiate the phase. $$\\frac{1}{2\\pi}\\,\\frac{d\\phi}{dt}=\\frac{1.5(4000\\pi)\\cos(4000\\pi t)+3(2000\\pi)\\sin(2000\\pi t)}{2\\pi}$$ This is $3000\\cos(4000\\pi t)+3000\\sin(2000\\pi t)=k_fm(t)$. Also $\\Delta f_{\\max}/W=6/2=3=\\beta$.',
  figSol: () => tplot({xr:[0,1], yr:[-7.5,5.5], xt:[0,0.25,0.5,0.75,1], yt:[-6,0,3.375], yl:'f_i-f_c\\;(\\text{kHz})',
      hl:[[-6,C.err],[3.375,C.muted]],
      cs:[[t=>3*Math.cos(4*Math.PI*t)+3*Math.sin(2*Math.PI*t), C.in]],
      draw:a=>{ a.note(0.36, -5.3, '-\\Delta f_{\\max}=-6\\text{ kHz}', {tex:true, anchor:'middle', color:C.err, fs:14});
                a.note(0.30, 4.4, '+3.375\\text{ kHz}', {tex:true, anchor:'middle', color:C.muted, fs:14}); }}),
  err:'Common error: use the largest positive value of $m(t)$, $2.25$ V. The deviation uses $\\max|m(t)|=4$ V, reached where $m(t)=-4$ V.',
  teach:'The swing is lopsided: $+3.375$ kHz against $-6$ kHz. Ask which side Carson\'s rule follows, and why it is the larger one.' },

/* ---- a PM wave from a two-tone message --------------------------------- */
{ id:'D3-02', module:'M3', type:'fmmsg', src:'S1617 MT2 Q1',
  stem:'The message $m(t)=\\cos(4000\\pi t)-4\\cos(2000\\pi t)$ V phase-modulates the carrier $15\\cos(2\\pi\\,2\\times10^{6}t)$. The peak phase deviation is $2.5$ rad. According to the information given above,',
  parts:['[7 pts] Find $\\max|m(t)|$ and the phase deviation constant $k_p$.',
         '[4 pts] Write the PM wave $u(t)$.',
         '[9 pts] Derive the instantaneous frequency $f_i(t)$ and find the peak frequency deviation.',
         '[5 pts] Estimate the bandwidth of $u(t)$ by Carson\'s rule.'],
  sol:'<b>Given.</b> $m(t)=\\cos(4000\\pi t)-4\\cos(2000\\pi t)$ V, $A_c=15$ V, $f_c=2$ MHz and a peak phase deviation $\\beta_p=2.5$ rad.<br>'
     +'<b>Find.</b> $\\max|m(t)|$, $k_p$, $u(t)$, $f_i(t)$, $\\Delta f_{\\max}$ and $B_c$.<br>'
     +'<b>Method.</b> In PM the phase is $k_pm(t)$, so $\\beta_p=k_p\\max|m(t)|$. The frequency follows the slope of the phase. So its peak comes from the derivative of the message, not from $\\max|m(t)|$.<br>'
     +'<b>Solution — (a).</b> Let $c=\\cos(2000\\pi t)$, which runs over $[-1,1]$. Use $\\cos2x=2\\cos^{2}x-1$. $$m(t)=2c^{2}-1-4c=g(c)$$ '
     +'Differentiate to see where $g$ turns. $$g\'(c)=4c-4\\le0\\quad\\text{for } c\\le1$$ '
     +'So $g$ falls over the whole interval, and its extremes are at the ends. $$g(-1)=2-1+4=5,\\qquad g(1)=2-1-4=-3$$ '
     +'So $\\max|m(t)|=5$ V. Rearrange the index for $k_p$. $$k_p=\\frac{\\beta_p}{\\max|m(t)|}=\\frac{2.5}{5}=0.5\\ \\text{rad/V}$$<br>'
     +'<b>Solution — (b).</b> The phase is $k_pm(t)$. $$u(t)=15\\cos\\bigl(2\\pi(2\\times10^{6})t+0.5\\cos(4000\\pi t)-2\\cos(2000\\pi t)\\bigr)$$<br>'
     +'<b>Solution — (c).</b> Differentiate the phase and divide by $2\\pi$. $$\\begin{aligned}\\frac{d\\phi}{dt}&=-0.5(4000\\pi)\\sin(4000\\pi t)+2(2000\\pi)\\sin(2000\\pi t)\\\\f_i(t)-f_c&=-1000\\sin(4000\\pi t)+2000\\sin(2000\\pi t)\\ \\text{Hz}\\end{aligned}$$ '
     +'Let $x=2000\\pi t$ and $h(x)=2000\\sin x-1000\\sin2x$. Set its derivative to zero and use $\\cos2x=2\\cos^{2}x-1$. '
     +'$$\\begin{aligned}h\'(x)&=2000\\cos x-2000\\cos2x=0\\\\2\\cos^{2}x-\\cos x-1&=0\\\\(2\\cos x+1)(\\cos x-1)&=0\\end{aligned}$$ '
     +'The root $\\cos x=1$ gives $\\sin x=0$ and $h=0$. The root $\\cos x=-\\tfrac12$ gives $\\sin x=\\pm\\tfrac{\\sqrt3}{2}$ and $\\sin2x=2\\sin x\\cos x=\\mp\\tfrac{\\sqrt3}{2}$. '
     +'$$\\begin{aligned}h&=\\pm\\Bigl[2000\\cdot\\frac{\\sqrt3}{2}+1000\\cdot\\frac{\\sqrt3}{2}\\Bigr]\\\\&=\\pm1500\\sqrt3=\\pm2598\\ \\text{Hz}\\end{aligned}$$ '
     +'So $\\Delta f_{\\max}=2.598$ kHz.<br>'
     +'<b>Solution — (d).</b> For PM, Carson\'s rule uses $\\beta_p$ and the message bandwidth $W=2$ kHz. $$B_c=2(\\beta_p+1)W=2(3.5)(2)=14\\ \\text{kHz}$$<br>'
     +'<b>Check.</b> At $x=2\\pi/3$, $\\sin x=0.866$ and $\\sin2x=-0.866$. Then $h=2000(0.866)+1000(0.866)=2598$ Hz, the peak found in (c).',
  figSol: () => tplot({xr:[0,1], yr:[-3.6,3.6], xt:[0,0.333,0.667,1], yt:[-2.598,0,2.598], yl:'f_i-f_c\\;(\\text{kHz})',
      hl:[[2.598,C.err],[-2.598,C.err]],
      cs:[[t=>2*Math.sin(TAU*t)-Math.sin(2*TAU*t), C.in]],
      draw:a=>{ a.note(0.84, 3.05, '\\Delta f_{\\max}=1500\\sqrt3\\text{ Hz}', {tex:true, anchor:'middle', color:C.err, fs:14}); }}),
  err:'Common error: take $\\Delta f_{\\max}=k_p\\max|m(t)|$. That product is the peak phase in radians. In PM the frequency follows the slope of the message.',
  teach:'Here $\\Delta f_{\\max}/W=1.3$, yet $\\beta_p=2.5$. Ask which number Carson\'s rule takes for PM, and why.' },

/* ---- a message with a mean: cos squared -------------------------------- */
{ id:'D3-03', module:'M3', type:'fmmsg', src:'S1718 MT2 Q1',
  stem:'In an FM system the message is $m(t)=8\\cos^{2}(1500\\pi t)$ V, the carrier is $c(t)=40\\cos(2\\pi f_ct)$, and the modulation index is $2$. According to the information given above,',
  parts:['[8 pts] Write an expression for the modulated wave $u(t)$.',
         '[6 pts] Find the peak frequency deviation, and the largest and smallest instantaneous frequency.',
         '[4 pts] Find the power of the modulated wave.',
         '[7 pts] Estimate the bandwidth by Carson\'s rule. State where the lines of $u(t)$ sit.'],
  sol:'<b>Given.</b> $m(t)=8\\cos^{2}(1500\\pi t)$ V, $A_c=40$ V and $\\beta=2$.<br>'
     +'<b>Find.</b> $u(t)$, $\\Delta f_{\\max}$, the range of $f_i(t)$, the power and $B_c$.<br>'
     +'<b>Method.</b> Write $\\cos^{2}$ as a constant plus a tone. The tone frequency is $W$, and the largest value of the message is $\\max|m(t)|$. Then find $k_f$ and integrate.<br>'
     +'<b>Solution — (a).</b> Use $\\cos^{2}x=\\tfrac12(1+\\cos2x)$. $$m(t)=4+4\\cos(3000\\pi t)$$ '
     +'The tone is at $3000\\pi/2\\pi=1500$ Hz, so $W=1.5$ kHz. The message runs from $0$ to $8$ V, so $\\max|m(t)|=8$ V. '
     +'$$k_f=\\frac{\\beta W}{\\max|m(t)|}=\\frac{2\\times1500}{8}=375\\ \\text{Hz/V}$$ '
     +'Integrate the message term by term, with no constant. $$\\begin{aligned}\\phi(t)&=2\\pi(375)\\int^{t}\\bigl[4+4\\cos(3000\\pi\\tau)\\bigr]d\\tau\\\\&=2\\pi(375)\\Bigl[4t+\\frac{4\\sin(3000\\pi t)}{3000\\pi}\\Bigr]\\\\&=2\\pi(1500)\\,t+\\sin(3000\\pi t)\\end{aligned}$$ '
     +'The first term adds $1500$ Hz to the carrier. $$u(t)=40\\cos\\bigl(2\\pi(f_c+1500)t+\\sin(3000\\pi t)\\bigr)$$<br>'
     +'<b>Solution — (b).</b> The peak deviation uses the peak of the whole message. $$\\Delta f_{\\max}=k_f\\max|m(t)|=375\\times8=3\\ \\text{kHz}$$ '
     +'The instantaneous frequency is $f_c+375m(t)=f_c+1500+1500\\cos(3000\\pi t)$. It runs from $f_c$ up to $f_c+3$ kHz.<br>'
     +'<b>Solution — (c).</b> The amplitude is fixed, so $P=A_c^{2}/2=40^{2}/2=800$ W.<br>'
     +'<b>Solution — (d).</b> Use Carson\'s rule with $\\beta=2$ and $W=1.5$ kHz. $$B_c=2(\\beta+1)W=2(3)(1.5)=9\\ \\text{kHz}$$ '
     +'The wave in (a) is a tone FM wave of index $1$ about $f_c+1.5$ kHz. So its lines sit at $f_c+1.5+1.5n$ kHz, centred $1.5$ kHz above the carrier.<br>'
     +'<b>Check.</b> Differentiate the phase: $\\tfrac{1}{2\\pi}\\tfrac{d}{dt}\\bigl[2\\pi(1500)t+\\sin(3000\\pi t)\\bigr]=1500+1500\\cos(3000\\pi t)$. This is $375m(t)$.',
  figSol: () => tplot({xr:[0,2], yr:[-0.6,3.9], xt:[0,0.667,1.333,2], yt:[0,1.5,3], yl:'f_i-f_c\\;(\\text{kHz})',
      hl:[[3,C.err],[1.5,C.muted]],
      cs:[[t=>1.5+1.5*Math.cos(3*Math.PI*t), C.in]],
      draw:a=>{ a.note(1.0, 3.35, '\\Delta f_{\\max}=3\\text{ kHz}', {tex:true, anchor:'middle', color:C.err, fs:14});
                a.note(1.0, 1.75, '\\text{mean }1.5\\text{ kHz}', {tex:true, anchor:'middle', color:C.muted, fs:13}); }}),
  err:'Common error: take $W=750$ Hz from the angle $1500\\pi t$ inside the square. Squaring doubles the frequency, so $W=1.5$ kHz.',
  teach:'Ask why the course still writes $\\Delta f_{\\max}=3$ kHz when the swing about the mean frequency is only $\\pm1.5$ kHz.' },

/* ---- a message with a negative minimum --------------------------------- */
{ id:'D3-04', module:'M3', type:'fmmsg', src:'S1718 MT2 Q1',
  stem:'The message $m(t)=4\\sin^{2}(2000\\pi t)-1$ V frequency-modulates the carrier $c(t)=25\\cos(2\\pi f_ct)$ with modulation index $\\beta=1.5$. According to the information given above,',
  parts:['[7 pts] Write $m(t)$ as a constant plus a tone. Find $W$, $\\max|m(t)|$ and $k_f$.',
         '[6 pts] Write $f_i(t)$, its range, and the peak frequency deviation.',
         '[7 pts] Write the modulated wave $u(t)$.',
         '[5 pts] Find the power of $u(t)$ and estimate its bandwidth by Carson\'s rule.'],
  sol:'<b>Given.</b> $m(t)=4\\sin^{2}(2000\\pi t)-1$ V, $A_c=25$ V and $\\beta=1.5$.<br>'
     +'<b>Find.</b> $W$, $\\max|m(t)|$, $k_f$, $f_i(t)$, $\\Delta f_{\\max}$, $u(t)$, the power and $B_c$.<br>'
     +'<b>Method.</b> Expand $\\sin^{2}$ into a constant and a tone. The constant moves the carrier, and the tone swings the frequency about it.<br>'
     +'<b>Solution — (a).</b> Use $\\sin^{2}x=\\tfrac12(1-\\cos2x)$. $$m(t)=2-2\\cos(4000\\pi t)-1=1-2\\cos(4000\\pi t)$$ '
     +'The tone is at $2$ kHz, so $W=2$ kHz. The message is $-1$ V where the cosine is $1$ and $3$ V where it is $-1$. So $\\max|m(t)|=3$ V. '
     +'$$k_f=\\frac{\\beta W}{\\max|m(t)|}=\\frac{1.5\\times2000}{3}=1000\\ \\text{Hz/V}$$<br>'
     +'<b>Solution — (b).</b> The frequency follows the message. $$f_i(t)=f_c+1000\\,m(t)=f_c+1000-2000\\cos(4000\\pi t)\\ \\text{Hz}$$ '
     +'It runs from $f_c-1$ kHz to $f_c+3$ kHz. $$\\Delta f_{\\max}=k_f\\max|m(t)|=1000\\times3=3\\ \\text{kHz}$$<br>'
     +'<b>Solution — (c).</b> Integrate the message, with no constant. $$\\begin{aligned}\\phi(t)&=2\\pi(1000)\\int^{t}\\bigl[1-2\\cos(4000\\pi\\tau)\\bigr]d\\tau\\\\&=2\\pi(1000)\\,t-\\frac{2\\pi(1000)(2)}{4000\\pi}\\sin(4000\\pi t)\\\\&=2\\pi(1000)\\,t-\\sin(4000\\pi t)\\end{aligned}$$ '
     +'$$u(t)=25\\cos\\bigl(2\\pi(f_c+1000)t-\\sin(4000\\pi t)\\bigr)$$<br>'
     +'<b>Solution — (d).</b> The power is $A_c^{2}/2=25^{2}/2=312.5$ W. Use Carson\'s rule with $\\beta=1.5$ and $W=2$ kHz. $$B_c=2(\\beta+1)W=2(2.5)(2)=10\\ \\text{kHz}$$<br>'
     +'<b>Check.</b> About its mean $f_c+1$ kHz the frequency swings by $\\pm2$ kHz at a rate of $2$ kHz. That index is $2/2=1$, the coefficient of the sine in (c).',
  figSol: () => tplot({xr:[0,1], yr:[-1.9,3.9], xt:[0,0.25,0.5,0.75,1], yt:[-1,0,1,3], yl:'f_i-f_c\\;(\\text{kHz})',
      hl:[[3,C.err],[-1,C.muted],[1,C.muted]],
      cs:[[t=>1-2*Math.cos(4*Math.PI*t), C.in]],
      draw:a=>{ a.note(0.5, 3.4, '\\Delta f_{\\max}=3\\text{ kHz}', {tex:true, anchor:'middle', color:C.err, fs:14}); }}),
  err:'Common error: take $\\max|m(t)|=2$ V, the amplitude of the tone. The constant $1$ V adds to it, so the peak is $3$ V.',
  teach:'Ask where the lines of $u(t)$ sit, and why they are centred on $f_c+1$ kHz rather than on $f_c$.' },

/* ---- a product message --------------------------------------------------- */
{ id:'D3-05', module:'M3', type:'fmmsg', src:'S1718 MT2 Q1',
  stem:'In an FM system the message is $m(t)=4\\cos(2\\pi\\,2000\\,t)\\cos(2\\pi\\,500\\,t)$ V, the carrier is $c(t)=30\\cos(2\\pi f_ct)$, and the modulation index is $3$. According to the information given above,',
  parts:['[6 pts] Write $m(t)$ as a sum of tones. Find $W$ and $\\max|m(t)|$.',
         '[7 pts] Find $k_f$, the instantaneous frequency and the peak frequency deviation.',
         '[7 pts] Write the modulated wave $u(t)$.',
         '[5 pts] Find the power of $u(t)$ and estimate its bandwidth by Carson\'s rule.'],
  sol:'<b>Given.</b> $m(t)=4\\cos(2\\pi\\,2000\\,t)\\cos(2\\pi\\,500\\,t)$ V, $A_c=30$ V and $\\beta=3$.<br>'
     +'<b>Find.</b> The tones, $W$, $\\max|m(t)|$, $k_f$, $f_i(t)$, $\\Delta f_{\\max}$, $u(t)$, the power and $B_c$.<br>'
     +'<b>Method.</b> A product of cosines is a sum of two tones. The higher tone sets $W$, and the phase is the integral of the two tones.<br>'
     +'<b>Solution — (a).</b> Use $\\cos a\\cos b=\\tfrac12[\\cos(a-b)+\\cos(a+b)]$. $$m(t)=2\\cos(2\\pi\\,1500\\,t)+2\\cos(2\\pi\\,2500\\,t)$$ '
     +'The higher tone gives $W=2.5$ kHz. Each cosine in the product is at most $1$ in size, so $|m(t)|\\le4$. At $t=0$, $m(0)=4$. So $\\max|m(t)|=4$ V.<br>'
     +'<b>Solution — (b).</b> Rearrange the index for $k_f$. $$k_f=\\frac{\\beta W}{\\max|m(t)|}=\\frac{3\\times2500}{4}=1875\\ \\text{Hz/V}$$ '
     +'$$\\begin{aligned}f_i(t)&=f_c+1875\\,m(t)\\\\&=f_c+3750\\cos(2\\pi\\,1500\\,t)+3750\\cos(2\\pi\\,2500\\,t)\\ \\text{Hz}\\end{aligned}$$ '
     +'$$\\Delta f_{\\max}=k_f\\max|m(t)|=1875\\times4=7.5\\ \\text{kHz}$$<br>'
     +'<b>Solution — (c).</b> Integrate each tone, with no constant. $$\\begin{aligned}\\phi(t)&=2\\pi(1875)\\Bigl[\\frac{2\\sin(2\\pi\\,1500\\,t)}{2\\pi(1500)}+\\frac{2\\sin(2\\pi\\,2500\\,t)}{2\\pi(2500)}\\Bigr]\\\\&=2.5\\sin(2\\pi\\,1500\\,t)+1.5\\sin(2\\pi\\,2500\\,t)\\end{aligned}$$ '
     +'$$u(t)=30\\cos\\bigl(2\\pi f_ct+2.5\\sin(2\\pi\\,1500\\,t)+1.5\\sin(2\\pi\\,2500\\,t)\\bigr)$$<br>'
     +'<b>Solution — (d).</b> The power is $30^{2}/2=450$ W. Use Carson\'s rule with $\\beta=3$ and $W=2.5$ kHz. $$B_c=2(\\beta+1)W=2(4)(2.5)=20\\ \\text{kHz}$$<br>'
     +'<b>Check.</b> Differentiate the phase: $2.5\\times1500=3750$ and $1.5\\times2500=3750$, the two terms of $f_i(t)-f_c$. Also $\\Delta f_{\\max}/W=7.5/2.5=3$.',
  figSol: () => tplot({xr:[0,2], yr:[-9.2,9.6], xt:[0,0.5,1,1.5,2], yt:[-7.5,0,7.5], yl:'f_i-f_c\\;(\\text{kHz})',
      hl:[[7.5,C.err],[-7.5,C.err]],
      cs:[[t=>7.5*Math.cos(TAU*2*t)*Math.cos(TAU*0.5*t), C.in]],
      draw:a=>{ a.note(0.5, 8.4, '\\Delta f_{\\max}=7.5\\text{ kHz}', {tex:true, anchor:'middle', color:C.err, fs:14}); }}),
  err:'Common error: take $W=2$ kHz or $500$ Hz from the product form. The message holds tones at $1.5$ and $2.5$ kHz, so $W=2.5$ kHz.',
  teach:'Ask what changes if the product were $\\cos(2\\pi\\,2000\\,t)\\sin(2\\pi\\,500\\,t)$, where the two tones no longer peak together.' },

/* ---- a stereo composite as the message ----------------------------------- */
{ id:'D3-06', module:'M3', type:'fmmsg', src:'S1617 MT2 Q1',
  stem:'An FM stereo transmitter sends $m_L(t)=0.4\\cos(2\\pi\\,3000\\,t)$ and $m_R(t)=0.2\\cos(2\\pi\\,3000\\,t)$. Its composite signal is $x(t)=S(t)+0.1\\cos(2\\pi\\,19\\,000\\,t)+D(t)\\cos(2\\pi\\,38\\,000\\,t)$, with $S=m_L+m_R$ and $D=m_L-m_R$. The composite frequency-modulates the carrier with $k_f=80$ kHz/V. According to the information given above,',
  parts:['[7 pts] Write $x(t)$ as a sum of cosines and find its bandwidth $W$.',
         '[6 pts] Derive the instantaneous frequency and the peak frequency deviation.',
         '[6 pts] Estimate the bandwidth of the FM wave by Carson\'s rule. Does it fit a $200$ kHz channel?',
         '[6 pts] Find what a mono receiver plays through a $15$ kHz lowpass filter, and the two outputs of the stereo decoder.'],
  sol:'<b>Given.</b> $m_L=0.4\\cos(2\\pi\\,3000\\,t)$, $m_R=0.2\\cos(2\\pi\\,3000\\,t)$, a pilot of amplitude $0.1$ at $19$ kHz, and $k_f=80$ kHz/V.<br>'
     +'<b>Find.</b> $x(t)$, $W$, $f_i(t)$, $\\Delta f_{\\max}$, $B_c$, and the receiver outputs.<br>'
     +'<b>Method.</b> Form $S$ and $D$, then turn the product $D(t)\\cos(2\\pi\\,38\\,000\\,t)$ into two cosines. The composite is the message of the FM wave.<br>'
     +'<b>Solution — (a).</b> Add and subtract the two channels. $$S(t)=0.6\\cos(2\\pi\\,3000\\,t),\\qquad D(t)=0.2\\cos(2\\pi\\,3000\\,t)$$ '
     +'Use $\\cos a\\cos b=\\tfrac12[\\cos(a-b)+\\cos(a+b)]$ on the difference term. $$D(t)\\cos(2\\pi\\,38\\,000\\,t)=0.1\\cos(2\\pi\\,35\\,000\\,t)+0.1\\cos(2\\pi\\,41\\,000\\,t)$$ '
     +'$$\\begin{aligned}x(t)&=0.6\\cos(2\\pi\\,3000\\,t)+0.1\\cos(2\\pi\\,19\\,000\\,t)\\\\&\\quad+0.1\\cos(2\\pi\\,35\\,000\\,t)+0.1\\cos(2\\pi\\,41\\,000\\,t)\\end{aligned}$$ '
     +'The highest line is at $41$ kHz, so $W=41$ kHz.<br>'
     +'<b>Solution — (b).</b> The frequency follows the composite: $f_i(t)=f_c+80\\,000\\,x(t)$ Hz. Each cosine is at most its amplitude, so $|x(t)|\\le0.9$. At $t=0$ every cosine is $1$, so $\\max|x(t)|=0.9$. '
     +'$$\\Delta f_{\\max}=k_f\\max|x(t)|=80\\times0.9=72\\ \\text{kHz}$$<br>'
     +'<b>Solution — (c).</b> Use Carson\'s rule in its deviation form. $$B_c=2(\\Delta f_{\\max}+W)=2(72+41)=226\\ \\text{kHz}$$ '
     +'This exceeds a $200$ kHz channel by $26$ kHz.<br>'
     +'<b>Solution — (d).</b> The discriminator returns $x(t)$. The $15$ kHz lowpass filter keeps only the $3$ kHz line, so a mono receiver plays $S(t)=0.6\\cos(2\\pi\\,3000\\,t)$. '
     +'The stereo decoder recovers $D(t)$ and forms the two channels. $$\\begin{aligned}L&=\\tfrac12(S+D)=0.4\\cos(2\\pi\\,3000\\,t)\\\\R&=\\tfrac12(S-D)=0.2\\cos(2\\pi\\,3000\\,t)\\end{aligned}$$<br>'
     +'<b>Check.</b> At $t=0$: $S=0.6$, the pilot is $0.1$ and $D\\cos0=0.2$, so $x(0)=0.9$. The four lines of (a) also sum to $0.9$.',
  figSol: () => sgn({xr:[0,46], yr:[0,0.78], xl:'f\\;(\\text{kHz})', yl:'\\text{line amplitude}', xt:[3,19,35,38,41], yt:[0,0.1,0.6],
      ls:[[3,0.6,C.in,'0.6'],[19,0.1,C.h,'0.1'],[35,0.1,C.mid,'0.1'],[41,0.1,C.mid,'0.1']],
      draw:a=>{ a.note(38, 0.24, '\\text{difference}', {tex:true, anchor:'middle', color:C.mid, fs:13});
                a.note(19, 0.24, '\\text{pilot}', {tex:true, anchor:'middle', color:C.h, fs:13});
                a.note(9, 0.66, '\\text{sum}', {tex:true, anchor:'middle', color:C.in, fs:13}); }}),
  err:'Common error: take $W=15$ kHz, the audio band. The composite reaches $41$ kHz, and that sets Carson\'s band.',
  teach:'Broadcast stereo uses $W=53$ kHz and $\\Delta f_{\\max}=75$ kHz. Ask what Carson\'s rule gives then, and why stations still fit.' },

/* ---- an angle-modulated wave with a cosine phase ------------------------- */
{ id:'D3-07', module:'M3', type:'wave', src:'S1617 Final Q1',
  stem:'An angle-modulated wave is given as $s(t)=8\\cos\\bigl(4\\pi\\times10^{6}t+2.5\\cos(6000\\pi t)\\bigr)$. According to the information given above,',
  parts:['[4 pts] Find the power of the modulated wave.',
         '[8 pts] Find the instantaneous frequency.',
         '[7 pts] Find the peak phase deviation and the peak frequency deviation. Find the message if the wave is PM with $k_p=0.5$ rad/V, and if it is FM with $k_f=1500$ Hz/V.',
         '[6 pts] Estimate the bandwidth by Carson\'s rule.'],
  sol:'<b>Given.</b> $s(t)=8\\cos\\theta(t)$ with $\\theta(t)=4\\pi\\times10^{6}t+2.5\\cos(6000\\pi t)$.<br>'
     +'<b>Find.</b> The power, $f_i(t)$, the two peak deviations, the message in each reading, and $B_c$.<br>'
     +'<b>Method.</b> Read $f_c=2$ MHz and $\\phi(t)=2.5\\cos(6000\\pi t)$. Differentiate the angle for $f_i$. A PM wave has $\\phi=k_pm$, and an FM wave has $\\phi\'=2\\pi k_fm$.<br>'
     +'<b>Solution — (a).</b> The amplitude is fixed at $8$, so $P=8^{2}/2=32$ W.<br>'
     +'<b>Solution — (b).</b> Differentiate the angle and divide by $2\\pi$. $$\\begin{aligned}f_i(t)&=\\frac{1}{2\\pi}\\Bigl[4\\pi\\times10^{6}-2.5(6000\\pi)\\sin(6000\\pi t)\\Bigr]\\\\&=2\\times10^{6}-7500\\sin(6000\\pi t)\\ \\text{Hz}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The phase peaks at $2.5$ rad, and $f_i$ swings by $7.5$ kHz. The wave alone does not tell PM from FM. '
     +'As PM, $m(t)=\\phi(t)/k_p=5\\cos(6000\\pi t)$ V. As FM, $k_fm(t)=f_i(t)-f_c$, which gives $m(t)=-7500\\sin(6000\\pi t)/1500=-5\\sin(6000\\pi t)$ V.<br>'
     +'<b>Solution — (d).</b> The tone is at $3$ kHz and $\\beta=7.5/3=2.5$. $$B_c=2(\\beta+1)f_m=2(3.5)(3)=21\\ \\text{kHz}$$<br>'
     +'<b>Check.</b> Integrate the FM message: $2\\pi(1500)\\int-5\\sin(6000\\pi\\tau)\\,d\\tau=2\\pi(1500)(5)\\cos(6000\\pi t)/(6000\\pi)=2.5\\cos(6000\\pi t)$. This is the given phase.',
  figSol: () => tplot({xr:[0,0.6667], yr:[-9.6,9.6], xt:[0,0.1667,0.3333,0.5,0.6667], yt:[-7.5,0,7.5], yl:'f_i-f_c\\;(\\text{kHz})',
      hl:[[7.5,C.err],[-7.5,C.err]],
      cs:[[t=>-7.5*Math.sin(6*Math.PI*t), C.in]],
      draw:a=>{ a.note(0.42, 8.5, '\\Delta f_{\\max}=7.5\\text{ kHz}', {tex:true, anchor:'middle', color:C.err, fs:14}); }}),
  err:'Common error: read $\\Delta f_{\\max}=2.5$ Hz from the coefficient. The coefficient is the peak phase. The peak frequency deviation is $\\beta f_m=7.5$ kHz.',
  teach:'Ask what extra fact decides between PM and FM here: only the message that produced the wave does.' },

/* ---- a narrowband wave with a sine phase -------------------------------- */
{ id:'D3-08', module:'M3', type:'wave', src:'S1718 Final Q2',
  stem:'An angle-modulated wave with carrier frequency $f_c=800$ kHz is $s(t)=12\\cos\\bigl(2\\pi f_ct+0.6\\sin(1500\\pi t)\\cos(1500\\pi t)\\bigr)$. According to the information given above,',
  parts:['[4 pts] Calculate the power of the modulated wave.',
         '[7 pts] Find the peak frequency deviation. Decide whether the wave is narrowband or wideband.',
         '[8 pts] Sketch the magnitude spectrum of $s(t)$ for $f>0$.',
         '[6 pts] Estimate the bandwidth by Carson\'s rule and compare it with the spectrum.'],
  sol:'<b>Given.</b> $A_c=12$, $f_c=800$ kHz, $\\phi(t)=0.6\\sin(1500\\pi t)\\cos(1500\\pi t)$.<br>'
     +'<b>Find.</b> The power, $\\Delta f_{\\max}$, the type, $|S(f)|$ and $B_c$.<br>'
     +'<b>Method.</b> Simplify the phase with $\\sin x\\cos x=\\tfrac12\\sin2x$. A small index lets $\\cos\\phi\\approx1$ and $\\sin\\phi\\approx\\phi$, which leaves a carrier and two sidebands.<br>'
     +'<b>Solution — (a).</b> $P=A_c^{2}/2=12^{2}/2=72$ W.<br>'
     +'<b>Solution — (b).</b> Simplify the phase. $$\\phi(t)=0.3\\sin(3000\\pi t)$$ '
     +'Differentiate it and divide by $2\\pi$. $$f_i(t)-f_c=\\frac{0.3(3000\\pi)}{2\\pi}\\cos(3000\\pi t)=450\\cos(3000\\pi t)\\ \\text{Hz}$$ '
     +'So $\\Delta f_{\\max}=450$ Hz with $f_m=1.5$ kHz, and $\\beta=0.3$. Since $\\beta\\ll1$, the wave is narrowband.<br>'
     +'<b>Solution — (c).</b> Expand the cosine of a sum and use the small angle. $$s(t)\\approx12\\cos(2\\pi f_ct)-12(0.3)\\sin(3000\\pi t)\\sin(2\\pi f_ct)$$ '
     +'Use $\\sin a\\sin b=\\tfrac12[\\cos(a-b)-\\cos(a+b)]$ with $a=2\\pi f_ct$ and $b=3000\\pi t$. '
     +'$$s(t)\\approx12\\cos(2\\pi f_ct)-1.8\\cos\\bigl(2\\pi(f_c-1500)t\\bigr)+1.8\\cos\\bigl(2\\pi(f_c+1500)t\\bigr)$$ '
     +'Each cosine of amplitude $B$ gives weight $|B|/2$ at $\\pm f$. So $|S(f)|$ has $6$ at $800$ kHz and $0.9$ at $798.5$ and $801.5$ kHz.<br>'
     +'<b>Solution — (d).</b> Use Carson\'s rule with $\\beta=0.3$ and $f_m=1.5$ kHz. $$B_c=2(\\beta+1)f_m=2(1.3)(1.5)=3.9\\ \\text{kHz}$$ '
     +'The three lines span $3$ kHz, which is $2f_m$. For $\\beta\\ll1$ Carson\'s band shrinks toward this value.<br>'
     +'<b>Check.</b> The three lines carry $72+2(1.8^{2}/2)=75.24$ W, which is $4.5\\,\\%$ above the true $72$ W. The excess is the error of the small-angle form.',
  figSol: () => sgn({xr:[797,803], yr:[0,7.6], xl:'f\\;(\\text{kHz})', yl:'|S(f)|', xt:[798.5,800,801.5], yt:[0],
      ls:[[798.5,0.9,C.in,'0.9'],[800,6,C.mid,'6'],[801.5,0.9,C.in,'0.9']]}),
  err:'Common error: give both sidebands a minus sign. Only the lower one is negative: $-\\tfrac12\\beta A_c\\cos2\\pi(f_c-f_m)t$ and $+\\tfrac12\\beta A_c\\cos2\\pi(f_c+f_m)t$.',
  teach:'Draw the three phasors. Ask why the two sidebands add at right angles to the carrier, unlike conventional AM.' },

/* ---- a narrowband wave with a cosine phase ------------------------------ */
{ id:'D3-09', module:'M3', type:'wave', src:'S1718 Final Q2',
  stem:'An angle-modulated wave with carrier frequency $f_c=3$ MHz is $s(t)=10\\cos\\bigl(2\\pi f_ct+0.2\\cos(8000\\pi t)\\bigr)$. According to the information given above,',
  parts:['[4 pts] Calculate the power of the modulated wave.',
         '[7 pts] Find the peak frequency deviation. Decide whether the wave is narrowband or wideband.',
         '[8 pts] Write the narrowband form of $s(t)$ as a sum of sinusoids, and sketch its magnitude spectrum for $f>0$.',
         '[6 pts] Estimate the bandwidth by Carson\'s rule.'],
  sol:'<b>Given.</b> $A_c=10$, $f_c=3$ MHz and $\\phi(t)=0.2\\cos(8000\\pi t)$.<br>'
     +'<b>Find.</b> The power, $\\Delta f_{\\max}$, the type, the narrowband form, $|S(f)|$ and $B_c$.<br>'
     +'<b>Method.</b> The phase is a cosine, not a sine. The small-angle form still gives a carrier and a DSB-SC term, but the sidebands come out as sines.<br>'
     +'<b>Solution — (a).</b> $P=A_c^{2}/2=10^{2}/2=50$ W.<br>'
     +'<b>Solution — (b).</b> Differentiate the phase and divide by $2\\pi$. $$f_i(t)-f_c=-\\frac{0.2(8000\\pi)}{2\\pi}\\sin(8000\\pi t)=-800\\sin(8000\\pi t)\\ \\text{Hz}$$ '
     +'So $\\Delta f_{\\max}=800$ Hz with $f_m=4$ kHz, and $\\beta=0.2$. Since $\\beta\\ll1$, the wave is narrowband.<br>'
     +'<b>Solution — (c).</b> Expand the cosine of a sum and use the small angle. $$s(t)\\approx10\\cos(2\\pi f_ct)-10(0.2)\\cos(8000\\pi t)\\sin(2\\pi f_ct)$$ '
     +'Use $\\sin a\\cos b=\\tfrac12[\\sin(a+b)+\\sin(a-b)]$ with $a=2\\pi f_ct$ and $b=8000\\pi t$. '
     +'$$s(t)\\approx10\\cos(2\\pi f_ct)-\\sin\\bigl(2\\pi(f_c+4000)t\\bigr)-\\sin\\bigl(2\\pi(f_c-4000)t\\bigr)$$ '
     +'Each sinusoid of amplitude $B$ gives weight $|B|/2$ at $\\pm f$. So $|S(f)|$ has $5$ at $3$ MHz and $0.5$ at $2.996$ and $3.004$ MHz.<br>'
     +'<b>Solution — (d).</b> Use Carson\'s rule with $\\beta=0.2$ and $f_m=4$ kHz. $$B_c=2(\\beta+1)f_m=2(1.2)(4)=9.6\\ \\text{kHz}$$ The three lines themselves span $8$ kHz.<br>'
     +'<b>Check.</b> The three lines carry $50+2(1^{2}/2)=51$ W, $2\\,\\%$ above the true $50$ W. The small-angle form causes the excess.',
  figSol: () => sgn({xr:[2.994,3.006], yr:[0,6.4], xl:'f\\;(\\text{MHz})', yl:'|S(f)|', xt:[2.996,3,3.004], yt:[0],
      ls:[[2.996,0.5,C.in,'0.5'],[3,5,C.mid,'5'],[3.004,0.5,C.in,'0.5']]}),
  err:'Common error: copy the sine-phase answer, a $+\\cos$ and a $-\\cos$ sideband. With a cosine phase both sidebands are $-\\sin$ terms of the same sign.',
  teach:'Compare with the sine phase. Ask why the magnitude spectrum is the same although the sidebands differ.' },

/* ---- a two-tone FM wave written out ------------------------------------ */
{ id:'D3-10', module:'M3', type:'wave', src:'S1617 Final Q1',
  stem:'An FM wave is given as $s(t)=10\\cos\\bigl(8\\pi\\times10^{6}t+2\\sin(2000\\pi t)+1.5\\sin(6000\\pi t)\\bigr)$. The frequency deviation constant is $k_f=500$ Hz/V. According to the information given above,',
  parts:['[4 pts] Find the power of the modulated wave.',
         '[8 pts] Find the instantaneous frequency.',
         '[7 pts] Find the peak frequency deviation and the message $m(t)$.',
         '[6 pts] Estimate the bandwidth by Carson\'s rule.'],
  sol:'<b>Given.</b> $A_c=10$, $f_c=4$ MHz, $\\phi(t)=2\\sin(2000\\pi t)+1.5\\sin(6000\\pi t)$ and $k_f=500$ Hz/V.<br>'
     +'<b>Find.</b> The power, $f_i(t)$, $\\Delta f_{\\max}$, $m(t)$ and $B_c$.<br>'
     +'<b>Method.</b> Differentiate the phase for $f_i$. The two terms of $f_i-f_c$ are a frequency and its triple, so write both in $\\cos x$ and find the peak by calculus.<br>'
     +'<b>Solution — (a).</b> $P=A_c^{2}/2=10^{2}/2=50$ W.<br>'
     +'<b>Solution — (b).</b> Differentiate the angle and divide by $2\\pi$. $$\\begin{aligned}f_i(t)&=4\\times10^{6}+\\frac{2(2000\\pi)\\cos(2000\\pi t)+1.5(6000\\pi)\\cos(6000\\pi t)}{2\\pi}\\\\&=4\\times10^{6}+2000\\cos(2000\\pi t)+4500\\cos(6000\\pi t)\\ \\text{Hz}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Let $c=\\cos(2000\\pi t)$ and use $\\cos3x=4\\cos^{3}x-3\\cos x$. $$h(c)=2000c+4500(4c^{3}-3c)=18\\,000c^{3}-11\\,500c$$ '
     +'Find the stationary points and compare them with both ends. $$\\begin{aligned}h\'(c)&=54\\,000c^{2}-11\\,500=0\\quad\\Longrightarrow\\quad c=\\pm0.4615\\\\h(0.4615)&=18\\,000(0.0983)-11\\,500(0.4615)=-3538\\\\h(\\pm1)&=\\pm6500\\end{aligned}$$ '
     +'So $\\Delta f_{\\max}=6.5$ kHz. The message is the frequency offset over $k_f$. $$m(t)=\\frac{f_i(t)-f_c}{k_f}=4\\cos(2000\\pi t)+9\\cos(6000\\pi t)\\ \\text{V}$$<br>'
     +'<b>Solution — (d).</b> The higher tone gives $W=3$ kHz. Use Carson\'s rule in its deviation form. $$B_c=2(\\Delta f_{\\max}+W)=2(6.5+3)=19\\ \\text{kHz}$$<br>'
     +'<b>Check.</b> $\\max|m(t)|=13$ V at $t=0$, and $k_f\\max|m(t)|=500\\times13=6500$ Hz. The index is $\\beta=6.5/3=2.17$.',
  figSol: () => tplot({xr:[0,1], yr:[-8.2,8.2], xt:[0,0.25,0.5,0.75,1], yt:[-6.5,0,6.5], yl:'f_i-f_c\\;(\\text{kHz})',
      hl:[[6.5,C.err],[-6.5,C.err]],
      cs:[[t=>2*Math.cos(TAU*t)+4.5*Math.cos(3*TAU*t), C.in]],
      draw:a=>{ a.note(0.25, 7.25, '\\Delta f_{\\max}=6.5\\text{ kHz}', {tex:true, anchor:'middle', color:C.err, fs:14}); }}),
  err:'Common error: read the peak deviation as $2+1.5=3.5$ kHz from the phase coefficients. Each coefficient is multiplied by its own tone frequency: $2(1)+1.5(3)=6.5$ kHz.',
  teach:'Here the two tones peak together, so the sum $2000+4500$ is right. Ask how the answer changes with $1.5\\cos(6000\\pi t)$ in the phase.' },

/* ---- a wideband wave and its Bessel lines ------------------------------ */
{ id:'D3-11', module:'M3', type:'wave', src:'S1718 Final Q2',
  stem:'An angle-modulated wave with carrier frequency $f_c=1.5$ MHz is $s(t)=5\\cos\\bigl(2\\pi f_ct+10\\sin(500\\pi t)\\cos(500\\pi t)\\bigr)$. Use $J_0(5)=-0.1776$, $J_1(5)=-0.3276$, $J_2(5)=0.0466$, $J_3(5)=0.3648$, $J_4(5)=0.3912$, $J_5(5)=0.2611$ and $J_6(5)=0.1310$. According to the information given above,',
  parts:['[4 pts] Calculate the power of the modulated wave.',
         '[6 pts] Find the peak frequency deviation. Decide whether the wave is narrowband or wideband.',
         '[6 pts] Estimate the bandwidth by Carson\'s rule.',
         '[9 pts] Sketch the line amplitudes inside the Carson band, with their signs, and find the fraction of the power they hold.'],
  sol:'<b>Given.</b> $A_c=5$, $f_c=1.5$ MHz and $\\phi(t)=10\\sin(500\\pi t)\\cos(500\\pi t)$.<br>'
     +'<b>Find.</b> The power, $\\Delta f_{\\max}$, the type, $B_c$, the lines inside $B_c$ and their power share.<br>'
     +'<b>Method.</b> Simplify the phase to one sine. A tone of index $\\beta$ gives lines $A_cJ_n(\\beta)$ at $f_c+nf_m$, with $J_{-n}=(-1)^nJ_n$.<br>'
     +'<b>Solution — (a).</b> $P=A_c^{2}/2=5^{2}/2=12.5$ W.<br>'
     +'<b>Solution — (b).</b> Use $\\sin x\\cos x=\\tfrac12\\sin2x$. $$\\phi(t)=5\\sin(1000\\pi t)$$ '
     +'So $\\beta=5$ and $f_m=500$ Hz. $$\\Delta f_{\\max}=\\beta f_m=5\\times500=2.5\\ \\text{kHz}$$ Since $\\beta=5>1$, the wave is wideband.<br>'
     +'<b>Solution — (c).</b> Use Carson\'s rule with $\\beta=5$. $$B_c=2(\\beta+1)f_m=2(6)(0.5)=6\\ \\text{kHz}$$<br>'
     +'<b>Solution — (d).</b> The band $f_c\\pm3$ kHz holds the lines $|n|\\le6$, every $500$ Hz. Their amplitudes are $5J_n(5)$, and a lower odd line changes sign. '
     +'$$\\begin{array}{c|ccccccc}n&0&1&2&3&4&5&6\\\\\\hline 5J_n&-0.888&-1.638&0.233&1.824&1.956&1.306&0.655\\\\5J_{-n}&-0.888&1.638&0.233&-1.824&1.956&-1.306&0.655\\end{array}$$ '
     +'The power share inside the band is the sum of $J_n^{2}$ over those lines. $$\\begin{aligned}\\frac{P_6}{P_u}&=J_0^{2}+2\\sum_{n=1}^{6}J_n^{2}\\\\&=0.0315+2(0.1073+0.0022+0.1331+0.1530+0.0682+0.0172)\\\\&=0.0315+2(0.4810)=0.9935\\end{aligned}$$ '
     +'So $99.4\\,\\%$ of the power lies inside the Carson band.<br>'
     +'<b>Check.</b> The carrier line $|5J_0(5)|=0.888$ holds only $J_0^{2}=3.2\\,\\%$ of the power. The strongest lines are $n=\\pm4$, close to $\\beta=5$, as a wideband wave requires.',
  figSol: () => { const L = [-0.888,-1.638,0.233,1.824,1.956,1.306,0.655], ls = [];
      for(let n=-6;n<=6;n++){ const k=Math.abs(n), v = n<0 && k%2 ? -L[k] : L[k];
        ls.push([0.5*n, v, n===0 ? C.mid : C.in, false]); }
      return sgn({xr:[-3.6,3.6], yr:[-2.4,3.1], xt:[-3,-2,-1,0,1,2,3], yt:[-1.638,0,1.956], band:[-3,3], span:'B_c=6\\;\\text{kHz}', spanY:2.45, ls}); },
  err:'Common error: draw every lower line with the sign of the upper one. The lower odd lines take $J_{-n}=-J_n$: here $n=-1$, $-3$ and $-5$ flip sign.',
  teach:'Ask which line is strongest and why it sits near $|n|=\\beta$, where the frequency spends most of its time.' },

/* ---- the strong lines of a tone-modulated FM wave ---------------------- */
{ id:'D3-12', module:'M3', type:'lines', src:'S1718 MT2 Q2',
  stem:'The carrier $c(t)=20\\cos(2\\pi\\,9\\times10^{7}t)$ is frequency-modulated by the message $m(t)=2\\cos(2\\pi\\,4000\\,t)$. The peak frequency deviation is $8$ kHz. Use $J_0(2)=0.2239$, $J_1(2)=0.5767$, $J_2(2)=0.3528$ and $J_3(2)=0.1289$. According to the information given above,',
  parts:['[5 pts] Find the modulation index and write $u(t)$ as a sum of cosines.',
         '[9 pts] Determine the amplitude and frequency of every line whose power is at least $10\\,\\%$ of the power of the unmodulated carrier.',
         '[5 pts] Estimate the bandwidth of $u(t)$ by Carson\'s rule.',
         '[6 pts] Find the fraction of the power of $u(t)$ that lies inside the Carson band.'],
  sol:'<b>Given.</b> $A_c=20$ V, $f_c=90$ MHz, a tone at $f_m=4$ kHz and $\\Delta f_{\\max}=8$ kHz.<br>'
     +'<b>Find.</b> $\\beta$, $u(t)$, the lines with at least $10\\,\\%$ of the carrier power, $B_c$, and the power share inside $B_c$.<br>'
     +'<b>Method.</b> A tone gives lines at $f_c+nf_m$ with amplitudes $A_cJ_n(\\beta)$. Each line is a cosine, so its power is its amplitude squared over two.<br>'
     +'<b>Solution — (a).</b> For a tone, $W=f_m$. $$\\beta=\\frac{\\Delta f_{\\max}}{f_m}=\\frac{8000}{4000}=2$$ '
     +'The phase is $2\\sin(2\\pi\\,4000\\,t)$, so the wave expands into lines. $$u(t)=\\sum_{n=-\\infty}^{\\infty}20J_n(2)\\cos\\bigl(2\\pi(9\\times10^{7}+4000n)t\\bigr)$$<br>'
     +'<b>Solution — (b).</b> The unmodulated carrier has $P_c=20^{2}/2=200$ W, so the threshold is $20$ W. Line $n$ has power $(20J_n)^{2}/2=200J_n^{2}$. '
     +'$$\\begin{array}{c|cccc}n&0&\\pm1&\\pm2&\\pm3\\\\\\hline 20J_n&4.478&\\pm11.53&7.056&\\pm2.578\\\\P_n\\ (\\text{W})&10.03&66.52&24.89&3.32\\end{array}$$ '
     +'The lines $n=\\pm1$ and $n=\\pm2$ pass the threshold. The carrier line, with $10.03$ W, does not. '
     +'The lower lines take $J_{-n}=(-1)^nJ_n$, so the line at $f_c-4$ kHz is negative. $$\\begin{aligned}&7.056\\cos\\bigl(2\\pi(f_c-8000)t\\bigr)-11.53\\cos\\bigl(2\\pi(f_c-4000)t\\bigr)\\\\&+11.53\\cos\\bigl(2\\pi(f_c+4000)t\\bigr)+7.056\\cos\\bigl(2\\pi(f_c+8000)t\\bigr)\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Use Carson\'s rule with $\\beta=2$ and $f_m=4$ kHz. $$B_c=2(\\beta+1)f_m=2(3)(4)=24\\ \\text{kHz}$$<br>'
     +'<b>Solution — (d).</b> The band $f_c\\pm12$ kHz holds the lines $|n|\\le3$. Divide their power by $A_c^{2}/2$. '
     +'$$\\begin{aligned}\\frac{P_3}{P_u}&=J_0^{2}+2\\bigl(J_1^{2}+J_2^{2}+J_3^{2}\\bigr)\\\\&=0.0501+2(0.3326+0.1245+0.0166)\\\\&=0.0501+0.9474=0.9975\\end{aligned}$$ '
     +'So $99.75\\,\\%$ of the power lies inside the Carson band.<br>'
     +'<b>Check.</b> The four kept lines carry $2(66.52+24.89)=182.8$ W, which is $91.4\\,\\%$ of $P_u=200$ W. Add the carrier and the lines $\\pm3$: $182.8+10.03+2(3.32)=199.5$ W, short of $200$ W by the lines $|n|\\ge4$.',
  figSol: () => sgn({xr:[-15,15], yr:[-15,19], xt:[-12,-8,-4,0,4,8,12], band:[-12,12], span:'B_c=24\\;\\text{kHz}',
      ls:[[-12,-2.578,C.muted,false],[-8,7.056,C.in,'7.056'],[-4,-11.53,C.in,'-11.53'],[0,4.478,C.mid,'4.478'],
          [4,11.53,C.in,'11.53'],[8,7.056,C.in,'7.056'],[12,2.578,C.muted,false]]}),
  err:'Common error: keep the carrier line because it is the carrier. Its power here is $10.03$ W, below the $20$ W threshold, so it is not on the list.',
  teach:'Ask what threshold would let the carrier line in, and how many lines would then be kept.' },

/* ---- a small index, and the amplitude that empties the carrier ---------- */
{ id:'D3-13', module:'M3', type:'lines', src:'S1718 MT2 Q2',
  stem:'The carrier $c(t)=10\\cos(2\\pi\\,5\\times10^{7}t)$ is frequency-modulated by $m(t)=4\\cos(2\\pi\\,2000\\,t)$ with $k_f=500$ Hz/V. Use $J_0(1)=0.7652$, $J_1(1)=0.4401$, $J_2(1)=0.1149$ and $J_3(1)=0.0196$. The first zero of $J_0$ is at $2.405$. According to the information given above,',
  parts:['[4 pts] Find the peak frequency deviation and the modulation index.',
         '[9 pts] Determine the amplitude and frequency of every line whose power is at least $5\\,\\%$ of the power of the unmodulated carrier.',
         '[5 pts] Estimate the bandwidth by Carson\'s rule, and find the fraction of the power inside it.',
         '[7 pts] Find the smallest tone amplitude for which the line at $f_c$ carries no power. Find Carson\'s bandwidth then.'],
  sol:'<b>Given.</b> $A_c=10$ V, $f_c=50$ MHz, a tone of amplitude $4$ V at $f_m=2$ kHz, and $k_f=500$ Hz/V.<br>'
     +'<b>Find.</b> $\\Delta f_{\\max}$, $\\beta$, the lines with at least $5\\,\\%$ of the carrier power, $B_c$ and its power share, and the amplitude that empties the carrier line.<br>'
     +'<b>Method.</b> A tone gives lines $A_cJ_n(\\beta)$ at $f_c+nf_m$. The carrier line is $A_cJ_0(\\beta)$, so it vanishes where $J_0(\\beta)=0$.<br>'
     +'<b>Solution — (a).</b> The deviation follows the tone amplitude. $$\\Delta f_{\\max}=k_f\\max|m(t)|=500\\times4=2\\ \\text{kHz},\\qquad\\beta=\\frac{2000}{2000}=1$$<br>'
     +'<b>Solution — (b).</b> The unmodulated carrier has $P_c=10^{2}/2=50$ W, so the threshold is $2.5$ W. Line $n$ has power $(10J_n)^{2}/2=50J_n^{2}$. '
     +'$$\\begin{array}{c|cccc}n&0&\\pm1&\\pm2&\\pm3\\\\\\hline 10J_n&7.652&\\pm4.401&1.149&\\pm0.196\\\\P_n\\ (\\text{W})&29.28&9.68&0.66&0.02\\end{array}$$ '
     +'Three lines pass: the carrier and $n=\\pm1$. The line below $f_c$ takes $J_{-1}=-J_1$. $$7.652\\cos(2\\pi f_ct)-4.401\\cos\\bigl(2\\pi(f_c-2000)t\\bigr)+4.401\\cos\\bigl(2\\pi(f_c+2000)t\\bigr)$$<br>'
     +'<b>Solution — (c).</b> Use Carson\'s rule with $\\beta=1$. $$B_c=2(\\beta+1)f_m=2(2)(2)=8\\ \\text{kHz}$$ '
     +'The band $f_c\\pm4$ kHz holds the lines $|n|\\le2$. $$\\begin{aligned}\\frac{P_2}{P_u}&=J_0^{2}+2(J_1^{2}+J_2^{2})\\\\&=0.5855+2(0.1937+0.0132)=0.9993\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The carrier line is $10J_0(\\beta)$. It first vanishes at $\\beta=2.405$. Solve $\\beta=k_fa/f_m$ for the tone amplitude $a$. '
     +'$$a=\\frac{\\beta f_m}{k_f}=\\frac{2.405\\times2000}{500}=9.62\\ \\text{V}$$ '
     +'Then all the power sits in the sidebands. $$B_c=2(\\beta+1)f_m=2(3.405)(2)=13.62\\ \\text{kHz}$$<br>'
     +'<b>Check.</b> The three kept lines carry $29.28+2(9.68)=48.64$ W, which is $97.3\\,\\%$ of $P_u=50$ W.',
  figSol: () => sgn({xr:[-7.5,7.5], yr:[-5.6,10.6], xt:[-6,-4,-2,0,2,4,6], band:[-4,4], span:'B_c=8\\;\\text{kHz}', spanY:9.2,
      ls:[[-6,-0.196,C.muted,false],[-4,1.149,C.muted,false],[-2,-4.401,C.in,'-4.401'],[0,7.652,C.mid,'7.652'],
          [2,4.401,C.in,'4.401'],[4,1.149,C.muted,false],[6,0.196,C.muted,false]]}),
  err:'Common error: compare the amplitudes $10J_n$ with $5\\,\\%$ of the carrier amplitude. The threshold is on power: compare $(10J_n)^{2}/2$ with $2.5$ W.',
  teach:'Part (d) is how the deviation of a transmitter is set in practice: raise the tone until the carrier line disappears on a spectrum analyser.' },

/* ---- a larger index, a lower threshold, and a PLL receiver ------------- */
{ id:'D3-14', module:'M3', type:'lines', src:'S1718 MT2 Q2',
  stem:'The carrier $c(t)=30\\cos(2\\pi\\,1.2\\times10^{8}t)$ is frequency-modulated by $m(t)=6\\cos(2\\pi\\,2500\\,t)$. The peak frequency deviation is $7.5$ kHz. Use $J_0(3)=-0.2601$, $J_1(3)=0.3391$, $J_2(3)=0.4861$, $J_3(3)=0.3091$, $J_4(3)=0.1320$ and $J_5(3)=0.0430$. According to the information given above,',
  parts:['[5 pts] Find the modulation index and the deviation constant $k_f$.',
         '[9 pts] Determine the amplitude and frequency of every line whose power is at least $2\\,\\%$ of the power of the unmodulated carrier.',
         '[5 pts] Estimate the bandwidth by Carson\'s rule. Do the lines of (b) all fall inside it?',
         '[6 pts] A phase-locked loop with VCO constant $k_v=2.5$ kHz/V and a large loop gain demodulates the wave. Find its output $v(t)$.'],
  sol:'<b>Given.</b> $A_c=30$ V, $f_c=120$ MHz, a tone of amplitude $6$ V at $f_m=2.5$ kHz, $\\Delta f_{\\max}=7.5$ kHz, and $k_v=2.5$ kHz/V.<br>'
     +'<b>Find.</b> $\\beta$, $k_f$, the lines with at least $2\\,\\%$ of the carrier power, $B_c$, and $v(t)$.<br>'
     +'<b>Method.</b> List the line powers $(A_cJ_n)^{2}/2$ against the threshold. A locked loop with large gain drives its VCO to follow the input frequency, so $k_vv(t)=k_fm(t)$.<br>'
     +'<b>Solution — (a).</b> For a tone, $W=f_m$. $$\\beta=\\frac{\\Delta f_{\\max}}{f_m}=\\frac{7.5}{2.5}=3,\\qquad k_f=\\frac{\\Delta f_{\\max}}{\\max|m(t)|}=\\frac{7500}{6}=1250\\ \\text{Hz/V}$$<br>'
     +'<b>Solution — (b).</b> The unmodulated carrier has $P_c=30^{2}/2=450$ W, so the threshold is $9$ W. Line $n$ has power $450J_n^{2}$. '
     +'$$\\begin{array}{c|cccccc}n&0&\\pm1&\\pm2&\\pm3&\\pm4&\\pm5\\\\\\hline 30J_n&-7.803&\\pm10.17&14.58&\\pm9.273&3.960&\\pm1.290\\\\P_n\\ (\\text{W})&30.44&51.75&106.3&42.99&7.84&0.83\\end{array}$$ '
     +'The lines $|n|\\le3$ pass, seven in all. The line $n=\\pm4$ falls just short at $7.84$ W. With their signs, the seven lines are: '
     +'$$\\begin{aligned}&-9.273\\ (f_c-7.5),\\ 14.58\\ (f_c-5),\\ -10.17\\ (f_c-2.5),\\ -7.803\\ (f_c),\\\\&10.17\\ (f_c+2.5),\\ 14.58\\ (f_c+5),\\ 9.273\\ (f_c+7.5)\\end{aligned}$$ '
     +'Each number is a cosine amplitude in volts, and each bracket is its frequency in kHz.<br>'
     +'<b>Solution — (c).</b> Use Carson\'s rule with $\\beta=3$. $$B_c=2(\\beta+1)f_m=2(4)(2.5)=20\\ \\text{kHz}$$ '
     +'The band $f_c\\pm10$ kHz holds $|n|\\le4$. So every line of (b) is inside it, and so is the pair $n=\\pm4$.<br>'
     +'<b>Solution — (d).</b> With a large loop gain the VCO frequency follows the input frequency, $f_c+k_vv(t)=f_c+k_fm(t)$. $$v(t)=\\frac{k_f}{k_v}\\,m(t)=\\frac{1250}{2500}\\times6\\cos(2\\pi\\,2500\\,t)=3\\cos(2\\pi\\,2500\\,t)\\ \\text{V}$$<br>'
     +'<b>Check.</b> The seven kept lines carry $30.44+2(51.75+106.3+42.99)=432.6$ W, which is $96.1\\,\\%$ of $P_u=450$ W.',
  figSol: () => pstems({xr:[-13.5,13.5], yr:[0,122], xt:[-12.5,-10,-7.5,-5,-2.5,0,2.5,5,7.5,10,12.5], yt:[0,50,100], thr:9, thrLab:'2\\,\\%\\text{ of }P_c=9\\text{ W}',
      keep:[[-7.5,42.99],[-5,106.3],[-2.5,51.75],[0,30.44],[2.5,51.75],[5,106.3],[7.5,42.99]],
      drop:[[-12.5,0.83],[-10,7.84],[10,7.84],[12.5,0.83]]}),
  err:'Common error: stop the list at Carson\'s band, $|n|\\le4$. The question asks for a power threshold, and the lines $n=\\pm4$ fall below it.',
  teach:'The carrier line is negative here because $J_0(3)<0$. Ask what a negative carrier line means for the phasor picture.' },

/* ---- a PM tone ------------------------------------------------------------ */
{ id:'D3-15', module:'M3', type:'lines', src:'S1718 MT2 Q2',
  stem:'The carrier $c(t)=10\\cos(2\\pi f_ct)$ is phase-modulated by $m(t)=2\\cos(2\\pi\\,4000\\,t)$. The peak phase deviation is $2.5$ rad. Use $J_0(2.5)=-0.0484$, $J_1(2.5)=0.4971$, $J_2(2.5)=0.4461$, $J_3(2.5)=0.2166$ and $J_4(2.5)=0.0738$. According to the information given above,',
  parts:['[5 pts] Find $k_p$. Explain why the line amplitudes are $10|J_n(2.5)|$ although the phase is a cosine.',
         '[9 pts] Determine the amplitude and frequency of every line whose power is at least $4\\,\\%$ of the power of the unmodulated carrier.',
         '[5 pts] Estimate the bandwidth by Carson\'s rule.',
         '[6 pts] The tone frequency is doubled to $8$ kHz. Find the new index and Carson\'s bandwidth.'],
  sol:'<b>Given.</b> $A_c=10$ V, a tone of amplitude $2$ V at $f_m=4$ kHz, PM with $\\beta_p=2.5$ rad.<br>'
     +'<b>Find.</b> $k_p$, the strong lines, $B_c$, and both again for $f_m=8$ kHz.<br>'
     +'<b>Method.</b> A cosine phase is a sine phase moved in time. A time shift changes the phase of each line, not its size, so the Bessel amplitudes still hold.<br>'
     +'<b>Solution — (a).</b> In PM, $\\beta_p=k_p\\max|m(t)|$. $$k_p=\\frac{2.5}{2}=1.25\\ \\text{rad/V}$$ '
     +'Write $\\cos x=\\sin(x+\\pi/2)$. The phase $2.5\\cos(2\\pi\\,4000\\,t)$ is $2.5\\sin(2\\pi\\,4000\\,t)$ moved earlier by a quarter period, $62.5\\ \\mu$s. The line sizes stay $10|J_n(2.5)|$.<br>'
     +'<b>Solution — (b).</b> The unmodulated carrier has $P_c=10^{2}/2=50$ W, so the threshold is $2$ W. Line $n$ has power $50J_n^{2}$. '
     +'$$\\begin{array}{c|ccccc}n&0&\\pm1&\\pm2&\\pm3&\\pm4\\\\\\hline 10|J_n|&0.484&4.971&4.461&2.166&0.738\\\\P_n\\ (\\text{W})&0.12&12.36&9.95&2.35&0.27\\end{array}$$ '
     +'Six lines pass: amplitude $4.971$ at $f_c\\pm4$ kHz, $4.461$ at $f_c\\pm8$ kHz, and $2.166$ at $f_c\\pm12$ kHz. The carrier line, at $0.12$ W, does not.<br>'
     +'<b>Solution — (c).</b> Use Carson\'s rule with $\\beta_p=2.5$ and $W=4$ kHz. $$B_c=2(\\beta_p+1)W=2(3.5)(4)=28\\ \\text{kHz}$$ The band $f_c\\pm14$ kHz holds all six lines.<br>'
     +'<b>Solution — (d).</b> In PM the index $k_pa$ does not depend on $f_m$, so it stays $2.5$. The lines move to $f_c\\pm8$, $\\pm16$, $\\pm24$ kHz. $$B_c=2(3.5)(8)=56\\ \\text{kHz}$$ The bandwidth doubles.<br>'
     +'<b>Check.</b> The six kept lines carry $2(12.36+9.95+2.35)=49.3$ W, which is $98.6\\,\\%$ of $P_u=50$ W.',
  figSol: () => pstems({xr:[-18,18], yr:[0,14.6], xt:[-16,-12,-8,-4,0,4,8,12,16], yt:[0,5,10], thr:2, thrLab:'4\\,\\%\\text{ of }P_c',
      keep:[[-12,2.35],[-8,9.95],[-4,12.36],[4,12.36],[8,9.95],[12,2.35]],
      drop:[[-16,0.27],[0,0.12],[16,0.27]]}),
  err:'Common error: halve the PM index when the tone frequency doubles, as in FM. In PM, $\\beta_p=k_pa$ has no $f_m$ in it.',
  teach:'Ask what the FM wave with the same index at $4$ kHz would do when $f_m$ doubles: $\\beta$ halves to $1.25$ and $B_c$ grows only to $36$ kHz.' },

/* ---- a larger index: the first pair goes missing ------------------------ */
{ id:'D3-16', module:'M3', type:'lines', src:'S1718 MT2 Q2',
  stem:'The carrier $c(t)=10\\cos(2\\pi\\,1.5\\times10^{8}t)$ is frequency-modulated by $m(t)=8\\cos(2\\pi\\,1500\\,t)$ with $k_f=750$ Hz/V. Use $J_0(4)=-0.3971$, $J_1(4)=-0.0660$, $J_2(4)=0.3641$, $J_3(4)=0.4302$, $J_4(4)=0.2811$, $J_5(4)=0.1321$ and $J_6(4)=0.0491$. The first zero of $J_1$ above zero is at $3.832$. According to the information given above,',
  parts:['[4 pts] Find the peak frequency deviation and the modulation index.',
         '[10 pts] Determine the amplitude and frequency of every line whose power is at least $5\\,\\%$ of the power of the unmodulated carrier.',
         '[5 pts] Estimate the bandwidth by Carson\'s rule, and find the fraction of the power inside it.',
         '[6 pts] Explain why the first sideband pair is missing from the list in (b). Find the tone amplitude at which that pair would vanish.'],
  sol:'<b>Given.</b> $A_c=10$ V, $f_c=150$ MHz, a tone of amplitude $8$ V at $f_m=1.5$ kHz, and $k_f=750$ Hz/V.<br>'
     +'<b>Find.</b> $\\Delta f_{\\max}$, $\\beta$, the strong lines with signs, $B_c$ and its power share, and the amplitude that empties the first pair.<br>'
     +'<b>Method.</b> List the line powers $50J_n^{2}$ against the threshold, one line at a time. A line vanishes where its Bessel function crosses zero.<br>'
     +'<b>Solution — (a).</b> $$\\Delta f_{\\max}=k_f\\max|m(t)|=750\\times8=6\\ \\text{kHz},\\qquad\\beta=\\frac{6}{1.5}=4$$<br>'
     +'<b>Solution — (b).</b> The unmodulated carrier has $P_c=50$ W, so the threshold is $2.5$ W. Line $n$ has power $(10J_n)^{2}/2=50J_n^{2}$. '
     +'$$\\begin{array}{c|cccccc}n&0&\\pm1&\\pm2&\\pm3&\\pm4&\\pm5\\\\\\hline 10J_n&-3.971&\\mp0.660&3.641&\\pm4.302&2.811&\\pm1.321\\\\P_n\\ (\\text{W})&7.88&0.22&6.63&9.25&3.95&0.87\\end{array}$$ '
     +'Seven lines pass: $n=0$, $\\pm2$, $\\pm3$ and $\\pm4$. Below $f_c$ the odd line $n=-3$ changes sign. '
     +'$$\\begin{aligned}&2.811\\ (f_c-6),\\ -4.302\\ (f_c-4.5),\\ 3.641\\ (f_c-3),\\ -3.971\\ (f_c),\\\\&3.641\\ (f_c+3),\\ 4.302\\ (f_c+4.5),\\ 2.811\\ (f_c+6)\\end{aligned}$$ '
     +'Each number is a cosine amplitude in volts, and each bracket is its frequency in kHz.<br>'
     +'<b>Solution — (c).</b> Use Carson\'s rule with $\\beta=4$. $$B_c=2(\\beta+1)f_m=2(5)(1.5)=15\\ \\text{kHz}$$ '
     +'The band $f_c\\pm7.5$ kHz holds $|n|\\le5$. $$\\begin{aligned}\\frac{P_5}{P_u}&=J_0^{2}+2\\sum_{n=1}^{5}J_n^{2}\\\\&=0.1577+2(0.0044+0.1326+0.1851+0.0790+0.0175)\\\\&=0.1577+2(0.4186)=0.9949\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> At $\\beta=4$ the index sits just above the zero of $J_1$ at $3.832$. So $|J_1(4)|=0.066$ is small, and the first pair holds only $0.4\\,\\%$ of the power each. '
     +'The pair vanishes at $\\beta=3.832$. $$a=\\frac{\\beta f_m}{k_f}=\\frac{3.832\\times1500}{750}=7.664\\ \\text{V}$$<br>'
     +'<b>Check.</b> The seven kept lines carry $7.88+2(6.63+9.25+3.95)=47.55$ W, which is $95.1\\,\\%$ of $P_u=50$ W.',
  figSol: () => pstems({xr:[-8.6,8.6], yr:[0,11.6], xt:[-7.5,-6,-4.5,-3,-1.5,0,1.5,3,4.5,6,7.5], yt:[0,5,10], thr:2.5, thrLab:'5\\,\\%\\text{ of }P_c',
      keep:[[-6,3.95],[-4.5,9.25],[-3,6.63],[0,7.88],[3,6.63],[4.5,9.25],[6,3.95]],
      drop:[[-7.5,0.87],[-1.5,0.22],[1.5,0.22],[7.5,0.87]]}),
  err:'Common error: assume the lines shrink steadily away from the carrier. The Bessel functions oscillate, so a line close to $f_c$ can be nearly empty.',
  teach:'Ask a student to sketch $J_1(\\beta)$ and mark $\\beta=4$ on it. The missing pair then explains itself.' },

/* ---- power through a narrow bandpass filter ----------------------------- */
{ id:'D3-17', module:'M3', type:'lines', src:'PS P4.18',
  stem:'An FM modulator with carrier frequency $10$ kHz and $k_f=75$ Hz/V is driven by $m(t)=4\\cos(2\\pi\\,100\\,t)$. Its output $u(t)=20\\cos\\bigl(2\\pi\\,10^{4}t+2\\pi k_f\\int_{-\\infty}^{t}m(\\tau)\\,d\\tau\\bigr)$ passes an ideal bandpass filter centred at $10$ kHz with a bandwidth of $450$ Hz. Use $J_0(3)=-0.2601$, $J_1(3)=0.3391$, $J_2(3)=0.4861$, $J_3(3)=0.3091$ and $J_4(3)=0.1320$. According to the information given above,',
  parts:['[6 pts] Find the modulation index and write $u(t)$ as a sum of lines.',
         '[5 pts] Determine which lines pass the filter.',
         '[8 pts] Find the power at the filter output and the percentage of the transmitted power it represents.',
         '[6 pts] The filter is widened to $900$ Hz. Repeat (c), and compare the width with Carson\'s rule.'],
  sol:'<b>Given.</b> $A_c=20$, $f_c=10$ kHz, a tone of amplitude $4$ V at $f_m=100$ Hz, $k_f=75$ Hz/V, and a filter of width $450$ Hz centred on $f_c$.<br>'
     +'<b>Find.</b> $\\beta$, the lines inside the filter, the output power and its share, and the same for $900$ Hz.<br>'
     +'<b>Method.</b> The lines are $100$ Hz apart. An ideal filter keeps each line inside its band whole and removes the rest. The output power is the sum of the kept line powers.<br>'
     +'<b>Solution — (a).</b> $$\\Delta f_{\\max}=k_f\\max|m(t)|=75\\times4=300\\ \\text{Hz},\\qquad\\beta=\\frac{300}{100}=3$$ '
     +'$$u(t)=\\sum_{n=-\\infty}^{\\infty}20J_n(3)\\cos\\bigl(2\\pi(10\\,000+100n)t\\bigr)$$<br>'
     +'<b>Solution — (b).</b> The filter passes $9775$ to $10\\,225$ Hz. A line at $10\\,000+100n$ Hz is inside when $|100n|<225$, so the lines $|n|\\le2$ pass. That is five lines.<br>'
     +'<b>Solution — (c).</b> The transmitted power is $20^{2}/2=200$ W. Each kept line holds the share $J_n^{2}$ of it. '
     +'$$\\begin{aligned}\\frac{P_{\\text{out}}}{P_u}&=J_0^{2}+2(J_1^{2}+J_2^{2})\\\\&=0.0677+2(0.1150+0.2363)\\\\&=0.0677+0.7026=0.7703\\end{aligned}$$ '
     +'So $P_{\\text{out}}=0.7703\\times200=154.1$ W, which is $77.0\\,\\%$ of the transmitted power.<br>'
     +'<b>Solution — (d).</b> A $900$ Hz filter passes $|100n|<450$, so $|n|\\le4$. Add the lines $n=\\pm3$ and $\\pm4$. '
     +'$$\\begin{aligned}\\frac{P_{\\text{out}}}{P_u}&=0.7703+2(J_3^{2}+J_4^{2})\\\\&=0.7703+2(0.0955+0.0174)=0.9961\\end{aligned}$$ '
     +'So $P_{\\text{out}}=199.2$ W, $99.6\\,\\%$. Carson\'s rule gives $2(\\beta+1)f_m=2(4)(100)=800$ Hz. Its edges fall exactly on the lines $n=\\pm4$, so the filter must be a little wider than $800$ Hz to keep them.<br>'
     +'<b>Check.</b> The kept line powers are $200J_n^{2}$: $13.53$, $2(23.00)$ and $2(47.26)$ W. They add to $13.53+46.00+94.52=154.1$ W.',
  figSol: () => { const J = [-0.2601,0.3391,0.4861,0.3091,0.1320,0.0430], ls = [];
      for(let n=-5;n<=5;n++){ const k=Math.abs(n), v = 20*(n<0 && k%2 ? -J[k] : J[k]);
        ls.push([100*n, v, k<=2 ? C.out : k<=4 ? C.in : C.muted, k<=2 && n>=0 ? v.toFixed(2) : false]); }
      return sgn({xr:[-560,560], yr:[-9.5,14.6], xl:'f-f_c\\;(\\text{Hz})', xt:[-400,-225,0,225,400], yt:[0], band:[-225,225], span:'450\\;\\text{Hz}', spanY:12.3, ls}); },
  err:'Common error: keep the lines $n=\\pm3$ because $300$ Hz equals $\\Delta f_{\\max}$. They sit at $\\pm300$ Hz, outside the $\\pm225$ Hz pass band.',
  teach:'Ask how wide the filter must be to pass $99\\,\\%$ of the power, and compare the answer with Carson\'s band.' },

/* ---- a square-law device and a narrow filter --------------------------- */
{ id:'D3-18', module:'M3', type:'nonlin', src:'S1617 MT2 Q2',
  stem:'The angle-modulated wave $s(t)=6\\cos\\bigl(2\\pi\\,10^{6}t+0.5\\sin(2\\pi\\,8000\\,t)\\bigr)$ is applied to the system below. The nonlinear device has the input–output relation $y(t)=0.5\\,x^{2}(t)$. The ideal bandpass filter is centred at $2.008$ MHz with a bandwidth of $10$ kHz. Use $J_0(1)=0.7652$, $J_1(1)=0.4401$ and $J_2(1)=0.1149$. According to the information given above,',
  figure: () => devBlocks('y=0.5\\,x^{2}', '2.008\\text{ MHz},\\ 10\\text{ kHz}'),
  parts:['[6 pts] Determine the expression for $y(t)$.',
         '[6 pts] Sketch the magnitude spectrum of $y(t)$ for $f\\ge0$.',
         '[7 pts] Determine the expression for $z(t)$.',
         '[6 pts] Find the bandwidths of $y(t)$ and $z(t)$ without Carson\'s rule.'],
  sol:'<b>Given.</b> $s(t)=6\\cos\\theta(t)$ with $\\theta(t)=2\\pi\\,10^{6}t+0.5\\sin(2\\pi\\,8000\\,t)$, a device $y=0.5x^{2}$, and a filter passing $2.003$ to $2.013$ MHz.<br>'
     +'<b>Find.</b> $y(t)$, its spectrum, $z(t)$, and both bandwidths.<br>'
     +'<b>Method.</b> Squaring a cosine doubles its angle. The doubled angle is an FM wave at $2f_c$ with twice the index, so its lines follow from the Bessel functions.<br>'
     +'<b>Solution — (a).</b> Square the wave and use $\\cos^{2}\\theta=\\tfrac12(1+\\cos2\\theta)$. $$\\begin{aligned}y(t)&=0.5\\times36\\cos^{2}\\theta(t)=9+9\\cos2\\theta(t)\\\\&=9+9\\cos\\bigl(2\\pi\\,2\\times10^{6}t+\\sin(2\\pi\\,8000\\,t)\\bigr)\\end{aligned}$$ '
     +'The second term is an FM wave at $2$ MHz with index $\\beta=1$ and tone $8$ kHz. There is no term at $1$ MHz.<br>'
     +'<b>Solution — (b).</b> Expand the FM term into lines. $$y(t)=9+\\sum_{n=-\\infty}^{\\infty}9J_n(1)\\cos\\bigl(2\\pi(2\\times10^{6}+8000n)t\\bigr)$$ '
     +'The constant gives an impulse of weight $9$ at $f=0$. A cosine of amplitude $B$ gives weight $|B|/2$ at $\\pm f$. So the weights near $2$ MHz are $4.5|J_n(1)|$: $3.443$ at $n=0$, $1.980$ at $n=\\pm1$, and $0.517$ at $n=\\pm2$.<br>'
     +'<b>Solution — (c).</b> The lines sit at $2.000$, $2.008$ and $2.016$ MHz and every $8$ kHz beyond. Only $2.008$ MHz, the line $n=1$, lies inside $2.003$ to $2.013$ MHz. '
     +'$$z(t)=9J_1(1)\\cos\\bigl(2\\pi\\,2.008\\times10^{6}t\\bigr)=3.961\\cos\\bigl(2\\pi\\,2.008\\times10^{6}t\\bigr)$$<br>'
     +'<b>Solution — (d).</b> The FM part of $y(t)$ has a line for every integer $n$, so its bandwidth is unbounded. The signal $z(t)$ is one sinusoid. It occupies a single frequency, so its bandwidth is zero.<br>'
     +'<b>Check.</b> The FM part of $y(t)$ has power $9^{2}/2=40.5$ W. The kept line holds $J_1^{2}(1)=0.1937$ of it, $7.845$ W, and $3.961^{2}/2=7.845$ W.',
  figSol: () => panels([
      {w:180, xr:[-0.2,0.6], xt:[0], ls:[[0,9,C.mid,'9']]},
      {xr:[1.976,2.024], xt:[1.984,1.992,2,2.008,2.016], band:[[2.003,2.013]],
       ls:[[1.984,0.517,C.mid,false],[1.992,1.980,C.mid,'1.98'],[2,3.443,C.mid,'3.443'],[2.008,1.980,C.out,'1.98'],[2.016,0.517,C.mid,false]]}],
    {yr:[0,10.2], yl:'|Y(f)|'}),
  err:'Common error: quote the bandwidth of $z(t)$ as $2.008$ MHz. That is its frequency. A single sinusoid occupies no band, and $z(t)$ no longer carries the message.',
  teach:'Ask what filter width would keep the whole FM term, and what that system then is: a frequency doubler.' },

/* ---- a cube-law device: the frequency tripler ---------------------------- */
{ id:'D3-19', module:'M3', type:'nonlin', src:'S1617 MT2 Q2',
  stem:'The FM wave $s(t)=2\\cos\\theta(t)$, with $\\theta(t)=2\\pi(5\\times10^{6})t+0.5\\sin(2\\pi\\,10^{4}t)$, is applied to the system below. The nonlinear device has the input–output relation $y(t)=x^{3}(t)$. The ideal bandpass filter is centred at $15$ MHz with a bandwidth of $50$ kHz. Use $J_0(0.5)=0.9385$, $J_1(0.5)=0.2423$, $J_2(0.5)=0.0306$, $J_0(1.5)=0.5118$, $J_1(1.5)=0.5579$ and $J_2(1.5)=0.2321$. According to the information given above,',
  figure: () => devBlocks('y=x^{3}', '15\\text{ MHz},\\ 50\\text{ kHz}'),
  parts:['[7 pts] Write $y(t)$ as the sum of two angle-modulated waves.',
         '[6 pts] Sketch the line amplitudes of $y(t)$ near $5$ MHz and near $15$ MHz, for $|n|\\le2$.',
         '[6 pts] Determine $z(t)$ and the fraction of the power of the $15$ MHz term that passes the filter.',
         '[6 pts] Find the peak frequency deviation of $s(t)$ and of the $15$ MHz term of $y(t)$. Name what the system does.'],
  sol:'<b>Given.</b> $s(t)=2\\cos\\theta(t)$ with $f_c=5$ MHz, $\\beta=0.5$, $f_m=10$ kHz, a device $y=x^{3}$, and a filter passing $14.975$ to $15.025$ MHz.<br>'
     +'<b>Find.</b> $y(t)$, its lines, $z(t)$ and its power share, and the peak deviations of $s(t)$ and of the $15$ MHz term.<br>'
     +'<b>Method.</b> Cubing a cosine gives the first and the third multiple of its angle. The tripled angle is an FM wave at $3f_c$ with three times the phase.<br>'
     +'<b>Solution — (a).</b> Use $\\cos^{3}\\theta=\\tfrac34\\cos\\theta+\\tfrac14\\cos3\\theta$. $$\\begin{aligned}y(t)&=8\\cos^{3}\\theta(t)=6\\cos\\theta(t)+2\\cos3\\theta(t)\\\\&=6\\cos\\bigl(2\\pi(5\\times10^{6})t+0.5\\sin(2\\pi\\,10^{4}t)\\bigr)\\\\&\\quad+2\\cos\\bigl(2\\pi(1.5\\times10^{7})t+1.5\\sin(2\\pi\\,10^{4}t)\\bigr)\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Each term expands into lines $10$ kHz apart. Near $5$ MHz the amplitudes are $6J_n(0.5)$: $5.631$ at $n=0$, $\\pm1.454$ at $n=\\pm1$, and $0.184$ at $n=\\pm2$. '
     +'Near $15$ MHz they are $2J_n(1.5)$: $1.024$ at $n=0$, $\\pm1.116$ at $n=\\pm1$, and $0.464$ at $n=\\pm2$.<br>'
     +'<b>Solution — (c).</b> The filter keeps the lines $15$ MHz $+10n$ kHz with $|n|\\le2$, and removes the whole $5$ MHz term. '
     +'$$z(t)=\\sum_{|n|\\le2}2J_n(1.5)\\cos\\bigl(2\\pi(1.5\\times10^{7}+10^{4}n)t\\bigr)\\approx2\\cos3\\theta(t)$$ '
     +'The share of the $15$ MHz term that passes is the sum of $J_n^{2}$ over those lines. $$\\begin{aligned}J_0^{2}+2(J_1^{2}+J_2^{2})&=0.2619+2(0.3113+0.0539)\\\\&=0.9922\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The peak deviation of an FM wave is $\\beta f_m$. The $15$ MHz term $2\\cos3\\theta(t)$ has $\\beta=1.5$. $$\\Delta f_s=0.5\\times10=5\\ \\text{kHz},\\qquad\\Delta f_{15}=1.5\\times10=15\\ \\text{kHz}$$ The filter drops the lines with $|n|\\ge3$. So $z(t)$ is close to this wave, but it is not exactly an FM wave. Its envelope ripples a little, and its own peak deviation is near $15$ kHz, not equal to it. '
     +'The system is a frequency tripler: it multiplies the carrier and the deviation by $3$. Carson\'s band of the $15$ MHz term is $2(1.5+1)(10)=50$ kHz, the filter width.<br>'
     +'<b>Check.</b> The two terms sit in separate bands, so their powers add: $6^{2}/2+2^{2}/2=20$ W. The mean of $64\\cos^{6}\\theta$ is $64\\times\\tfrac{5}{16}=20$ W as well.',
  figSol: () => panels([
      {xr:[4.972,5.028], xt:[4.98,4.99,5,5.01,5.02], ls:[[4.98,0.184,C.mid,false],[4.99,-1.454,C.mid,'-1.454'],[5,5.631,C.mid,'5.631'],[5.01,1.454,C.mid,'1.454'],[5.02,0.184,C.mid,false]]},
      {xr:[14.972,15.028], xt:[14.98,14.99,15,15.01,15.02], band:[[14.975,15.025]],
       ls:[[14.98,0.464,C.out,false],[14.99,-1.116,C.out,'-1.116'],[15,1.024,C.out,'1.024'],[15.01,1.116,C.out,false],[15.02,0.464,C.out,false]]}],
    {yr:[-2.2,6.6], yl:'\\text{line amplitude}'}),
  err:'Common error: keep the index $0.5$ after the device. Tripling the angle triples the phase, so the $15$ MHz term has $\\beta=1.5$, and $z(t)$ is close to it.',
  teach:'Ask why a transmitter uses a tripler instead of a modulator at $15$ MHz. The narrowband stage stays linear at the low frequency.' },

/* ---- a square-law device and a filter that keeps two lines -------------- */
{ id:'D3-20', module:'M3', type:'nonlin', src:'S1617 MT2 Q2',
  stem:'The angle-modulated wave $s(t)=10\\cos\\bigl(2\\pi(4\\times10^{6})t+0.75\\sin(2\\pi\\,4000\\,t)\\bigr)$ is applied to the system below. The nonlinear device has $y(t)=0.1\\,x^{2}(t)$. The ideal bandpass filter is centred at $8.002$ MHz with a bandwidth of $5$ kHz. Use $J_0(1.5)=0.5118$, $J_1(1.5)=0.5579$ and $J_2(1.5)=0.2321$. According to the information given above,',
  figure: () => devBlocks('y=0.1\\,x^{2}', '8.002\\text{ MHz},\\ 5\\text{ kHz}'),
  parts:['[6 pts] Determine the expression for $y(t)$.',
         '[6 pts] Sketch the line amplitudes of $y(t)$ near $8$ MHz for $|n|\\le2$.',
         '[7 pts] Determine $z(t)$, its power, and the share of the power of the FM term that it holds.',
         '[6 pts] Find the bandwidths of $y(t)$ and $z(t)$ without Carson\'s rule.'],
  sol:'<b>Given.</b> $s(t)=10\\cos\\theta(t)$, $y=0.1x^{2}$, and a filter passing $7.9995$ to $8.0045$ MHz.<br>'
     +'<b>Find.</b> $y(t)$, its lines near $8$ MHz, $z(t)$ with its power and share, and both bandwidths.<br>'
     +'<b>Method.</b> Squaring doubles the angle: an FM wave at $8$ MHz with index $1.5$. Then list the lines every $4$ kHz and keep those inside the filter.<br>'
     +'<b>Solution — (a).</b> Use $\\cos^{2}\\theta=\\tfrac12(1+\\cos2\\theta)$. $$\\begin{aligned}y(t)&=0.1\\times100\\cos^{2}\\theta(t)=5+5\\cos2\\theta(t)\\\\&=5+5\\cos\\bigl(2\\pi(8\\times10^{6})t+1.5\\sin(2\\pi\\,4000\\,t)\\bigr)\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> The FM term has lines $5J_n(1.5)$ at $8$ MHz $+4n$ kHz: $2.559$ at $n=0$, $\\pm2.790$ at $n=\\pm1$, and $1.161$ at $n=\\pm2$.<br>'
     +'<b>Solution — (c).</b> The lines sit at $7.992$, $7.996$, $8.000$, $8.004$ and $8.008$ MHz. Only $8.000$ and $8.004$ MHz lie inside $7.9995$ to $8.0045$ MHz. '
     +'$$z(t)=2.559\\cos\\bigl(2\\pi(8\\times10^{6})t\\bigr)+2.790\\cos\\bigl(2\\pi(8.004\\times10^{6})t\\bigr)$$ '
     +'Add the powers of the two cosines. $$P_z=\\frac{2.559^{2}}{2}+\\frac{2.790^{2}}{2}=3.274+3.892=7.166\\ \\text{W}$$ '
     +'The FM term has power $5^{2}/2=12.5$ W, so $z(t)$ holds $7.166/12.5=57.3\\,\\%$ of it.<br>'
     +'<b>Solution — (d).</b> The FM term of $y(t)$ has a line for every $n$, so its bandwidth is unbounded. The signal $z(t)$ holds two lines $4$ kHz apart, so its bandwidth is $4$ kHz.<br>'
     +'<b>Check.</b> The share is $J_0^{2}+J_1^{2}=0.2619+0.3113=0.5732$, and $12.5\\times0.5732=7.165$ W.',
  figSol: () => sgn({xr:[7.9895,8.0105], yr:[-3.4,4.4], xl:'f\\;(\\text{MHz})', xt:[7.992,7.996,8,8.004,8.008], yt:[0], band:[7.9995,8.0045],
      ls:[[7.992,1.161,C.mid,false],[7.996,-2.790,C.mid,'-2.79'],[8,2.559,C.out,'2.559'],[8.004,2.790,C.out,'2.79'],[8.008,1.161,C.mid,false]]}),
  err:'Common error: expect a symmetric pair around the filter centre. The filter keeps the carrier line and one upper line, so $z(t)$ has no lower sideband.',
  teach:'Ask what $z(t)$ looks like in time: two close cosines beat, so its envelope swings at $4$ kHz.' },

/* ---- a hard limiter -------------------------------------------------------- */
{ id:'D3-21', module:'M3', type:'nonlin', src:'S1617 MT2 Q2',
  stem:'The received FM wave $r(t)=A(t)\\cos\\theta(t)$, with $\\theta(t)=2\\pi(10.7\\times10^{6})t+2\\sin(2\\pi\\,3000\\,t)$, has a slowly varying amplitude $0.5\\le A(t)\\le1.5$. It is applied to a hard limiter, whose output is $+1$ for a positive input and $-1$ for a negative input. An ideal bandpass filter $200$ kHz wide follows. According to the information given above,',
  figure: () => devBlocks('\\text{hard limiter}', '\\text{ideal}', 'r(t)'),
  parts:['[7 pts] Show that the limiter output depends only on $\\theta(t)$, and expand it in a Fourier series in $\\theta$.',
         '[6 pts] The filter is centred at $10.7$ MHz. Find the output $v(t)$ and its Carson bandwidth.',
         '[6 pts] The filter is centred at $32.1$ MHz instead, with the same width. Find the output, its peak frequency deviation and its Carson bandwidth.',
         '[6 pts] Find the powers of the two outputs.'],
  sol:'<b>Given.</b> $r(t)=A(t)\\cos\\theta(t)$ with $A(t)>0$, $f_c=10.7$ MHz, $\\beta=2$, $f_m=3$ kHz, and a filter $200$ kHz wide.<br>'
     +'<b>Find.</b> The series of the limiter output, $v(t)$ and its band, the $32.1$ MHz output with its deviation and band, and both powers.<br>'
     +'<b>Method.</b> The limiter keeps only the sign of $\\cos\\theta$. That is a square wave in $\\theta$, and each of its harmonics $\\cos k\\theta$ is an FM wave at $kf_c$.<br>'
     +'<b>Solution — (a).</b> Since $A(t)>0$, $A\\cos\\theta$ has the sign of $\\cos\\theta$. So the output is $y=\\operatorname{sgn}(\\cos\\theta)$, free of $A(t)$. '
     +'It repeats every $2\\pi$ in $\\theta$ and is even, so it has a cosine series with zero mean. Each coefficient is $\\tfrac1\\pi\\int_{-\\pi}^{\\pi}y\\cos k\\theta\\,d\\theta$, twice the integral over $[0,\\pi]$. On that range $y=1$ up to $\\pi/2$ and $y=-1$ after it. $$\\begin{aligned}a_k&=\\frac{2}{\\pi}\\Bigl[\\int_0^{\\pi/2}\\cos k\\theta\\,d\\theta-\\int_{\\pi/2}^{\\pi}\\cos k\\theta\\,d\\theta\\Bigr]\\\\&=\\frac{2}{\\pi k}\\Bigl[\\sin\\frac{k\\pi}{2}-\\Bigl(\\sin k\\pi-\\sin\\frac{k\\pi}{2}\\Bigr)\\Bigr]=\\frac{4}{\\pi k}\\sin\\frac{k\\pi}{2}\\end{aligned}$$ '
     +'The even $k$ give zero. $$y=\\frac{4}{\\pi}\\Bigl[\\cos\\theta-\\frac13\\cos3\\theta+\\frac15\\cos5\\theta-\\cdots\\Bigr]$$<br>'
     +'<b>Solution — (b).</b> The term $\\cos\\theta$ is FM at $10.7$ MHz with $\\beta=2$ and $f_m=3$ kHz. The filter passes its lines with $|n|\\le33$. The lines beyond carry less than $10^{-20}$ of its power, so the filter passes this term whole and rejects the term at $32.1$ MHz. $$B_c=2(\\beta+1)f_m=2(3)(3)=18\\ \\text{kHz}$$ '
     +'$$v(t)=\\frac{4}{\\pi}\\cos\\theta(t)=1.273\\cos\\bigl(2\\pi(10.7\\times10^{6})t+2\\sin(2\\pi\\,3000\\,t)\\bigr)$$ The amplitude no longer changes with $A(t)$.<br>'
     +'<b>Solution — (c).</b> The term $-\\tfrac{4}{3\\pi}\\cos3\\theta$ sits at $32.1$ MHz with three times the phase. '
     +'$$z(t)=-0.4244\\cos\\bigl(2\\pi(32.1\\times10^{6})t+6\\sin(2\\pi\\,3000\\,t)\\bigr)$$ '
     +'The filter again passes the lines with $|n|\\le33$, and $J_n(6)$ beyond them is below $10^{-20}$. Its index is $6$, so $\\Delta f_{\\max}=6\\times3=18$ kHz. $$B_c=2(6+1)(3)=42\\ \\text{kHz}$$<br>'
     +'<b>Solution — (d).</b> Each output is a whole FM wave of fixed amplitude, so its power is half the square of that amplitude. $$P_v=\\frac{1.273^{2}}{2}=0.8106\\ \\text{W},\\qquad P_z=\\frac{0.4244^{2}}{2}=0.0901\\ \\text{W}$$<br>'
     +'<b>Check.</b> Since $y^{2}=1$, the limiter output has power $1$ W. The terms carry $\\tfrac{8}{\\pi^{2}}\\bigl(1+\\tfrac19+\\tfrac1{25}+\\cdots\\bigr)=\\tfrac{8}{\\pi^{2}}\\cdot\\tfrac{\\pi^{2}}{8}=1$ W, and the first two hold $0.8106+0.0901=0.9007$ W.',
  figSol: () => tplot({xr:[-6.6,6.6], yr:[-1.55,1.55], xl:'\\theta\\;(\\text{rad})', yl:'y', xt:[-6.283,-3.142,0,3.142,6.283], yt:[-1.273,-1,0,1,1.273],
      cs:[[th=>Math.cos(th)>=0 ? 1 : -1, C.mid],[th=>4/Math.PI*Math.cos(th), C.out],[th=>-4/(3*Math.PI)*Math.cos(3*th), C.in, '6 5']],
      draw:a=>{ a.note(0.5, 1.4, '\\tfrac{4}{\\pi}\\cos\\theta', {tex:true, color:C.out, fs:14});
                a.note(4.5, 0.7, '-\\tfrac{4}{3\\pi}\\cos3\\theta', {tex:true, anchor:'end', color:C.in, fs:14}); }}),
  err:'Common error: expect the limiter output to keep $A(t)$. The limiter keeps only the sign, so after the filter the amplitude is the constant $4/\\pi$.',
  teach:'Ask what the filter must reject. The next term sits at $32.1$ MHz, three times the carrier, so a filter at $10.7$ MHz removes it.' },

/* ---- a square-wave message: the triangle phase -------------------------- */
{ id:'D3-22', module:'M3', type:'square', src:'Make-up Q2',
  stem:'The message $m(t)$ is a square wave of period $T=0.4$ ms: $m(t)=1$ for $0<t<T/2$ and $m(t)=-1$ for $T/2<t<T$. It drives an FM modulator, $s(t)=4\\cos\\bigl(2\\pi f_ct+\\phi(t)\\bigr)$ with $\\phi(t)=2\\pi k_f\\int^{t}m(\\tau)\\,d\\tau$, $k_f=15$ kHz/V, and the constant of integration chosen so that $\\phi(t)$ has zero mean. According to the information given above,',
  parts:['[7 pts] Sketch $m(t)$ and $\\phi(t)$, and find the peak phase.',
         '[5 pts] Find the peak frequency deviation. Taking $W$ as the third harmonic of $m(t)$, estimate the bandwidth by Carson\'s rule.',
         '[8 pts] The lines of $s(t)$ sit at $f_c+nf_0$, $f_0=1/T$. Show that every even line is empty except $n=\\pm6$, and find the power share of each odd line.',
         '[5 pts] A very narrow bandpass filter is placed at $f_c+a$. Find its output power for $a=5$, $7.5$ and $15$ kHz.'],
  sol:'<b>Given.</b> A square wave of period $0.4$ ms, so $f_0=2.5$ kHz, $k_f=15$ kHz/V and $A_c=4$ V.<br>'
     +'<b>Find.</b> $\\phi(t)$ and its peak, $\\Delta f_{\\max}$, $B_c$, the line powers, and the output of the narrow filter.<br>'
     +'<b>Method.</b> The phase is the integral of a square wave: a triangle. The wave repeats with the message, so $e^{j\\phi(t)}$ has a Fourier series with lines $f_0$ apart.<br>'
     +'<b>Solution — (a).</b> The phase changes at the rate $2\\pi k_fm(t)=\\pm2\\pi(15\\,000)$ rad/s. Over a half period it changes by $2\\pi(15\\,000)(0.2\\times10^{-3})=6\\pi$ rad. '
     +'With zero mean, $\\phi(t)$ is a triangle that rises from $-3\\pi$ to $3\\pi$ while $m=1$ and falls back while $m=-1$. The peak phase is $3\\pi=9.42$ rad.<br>'
     +'<b>Solution — (b).</b> $\\Delta f_{\\max}=k_f\\max|m(t)|=15$ kHz. The third harmonic is $W=3f_0=7.5$ kHz. $$B_c=2(\\Delta f_{\\max}+W)=2(15+7.5)=45\\ \\text{kHz}$$<br>'
     +'<b>Solution — (c).</b> A constant added to $\\phi$ multiplies every $c_n$ by the same unit-size factor. So take $\\phi(0)=0$: $\\phi=2\\pi\\Delta f\\,t$ on the first half and $2\\pi\\Delta f(T-t)$ on the second, with $\\Delta f=15$ kHz $=6f_0$. '
     +'$$c_n=\\frac1T\\int_0^{T/2}e^{j2\\pi(\\Delta f-nf_0)t}dt+\\frac1T\\int_{T/2}^{T}e^{j2\\pi\\Delta f(T-t)}e^{-j2\\pi nf_0t}dt$$ '
     +'In the second integral put $\\tau=T-t$, so the limits become $T/2$ and $0$. Use $e^{-j2\\pi nf_0T}=1$. '
     +'$$\\begin{aligned}c_n&=\\frac1T\\bigl[I(\\Delta f-nf_0)+I(\\Delta f+nf_0)\\bigr]\\\\I(\\nu)&=\\int_0^{T/2}e^{j2\\pi\\nu t}dt=\\frac{e^{j\\pi\\nu T}-1}{j2\\pi\\nu}\\end{aligned}$$ '
     +'Here $\\nu T=6\\mp n$, a whole number. For even $n$, $e^{j\\pi\\nu T}=1$, so $I(\\nu)=0$ unless $\\nu=0$. That leaves $n=\\pm6$, where $I(0)=T/2$ and $c_{\\pm6}=\\tfrac12$: $25\\,\\%$ of the power each. '
     +'For odd $n$, $e^{j\\pi\\nu T}=-1$, so $I(\\nu)=j/(\\pi\\nu)$. Add the two terms and use $Tf_0=1$. '
     +'$$\\begin{aligned}c_n&=\\frac{j}{\\pi T}\\Bigl[\\frac{1}{(6-n)f_0}+\\frac{1}{(6+n)f_0}\\Bigr]=\\frac{j}{\\pi}\\cdot\\frac{12}{36-n^{2}}\\\\|c_n|^{2}&=\\frac{144}{\\pi^{2}(36-n^{2})^{2}}\\end{aligned}$$ '
     +'$$\\begin{array}{c|ccccc}n&\\pm1&\\pm3&\\pm5&\\pm7&\\pm9\\\\\\hline|c_n|^{2}&0.0119&0.0200&0.1206&0.0863&0.0072\\end{array}$$<br>'
     +'<b>Solution — (d).</b> The wave has power $4^{2}/2=8$ W, and line $n$ holds $8|c_n|^{2}$. At $a=5$ kHz, $n=2$ is even, so the output is $0$. At $a=7.5$ kHz, $n=3$ gives $8(0.0200)=0.160$ W. At $a=15$ kHz, $n=6$ gives $8(0.25)=2$ W.<br>'
     +'<b>Check.</b> Carson\'s band holds $|n|\\le9$, which carries $0.5+2(0.0119+0.0200+0.1206+0.0863+0.0072)=0.5+2(0.2460)=0.992$ of the power.',
  figSol: () => { const T = 0.4, tri = t => { const u = ((t%T)+T)%T/T; return u<0.5 ? -3+12*u : 3-12*(u-0.5); };
      const ph = tplot({h:240, xr:[0,0.8], yr:[-3.9,3.9], xt:[0,0.2,0.4,0.6,0.8], yt:[-3,0,3], yl:'\\phi(t)/\\pi',
        cs:[[tri, C.mid]], draw:a=>{ a.note(0.2, 3.35, '3\\pi', {tex:true, anchor:'middle', color:C.mid, fs:14}); }});
      const b = P.Axes({w:760,h:240,xr:[-24,24],yr:[0,0.3],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'|c_n|^{2}',pad:{l:62,r:26,t:24,b:44},
        xticksOverride:[-22.5,-15,-7.5,0,7.5,15,22.5],yticksOverride:[0,0.1,0.25]});
      const pts = []; for(let n=-9;n<=9;n++){ const v = Math.abs(n)===6 ? 0.25 : n%2 ? 144/(Math.PI**2*(36-n*n)**2) : 0; pts.push([2.5*n, v]); }
      b.rect(-22.5, 0, 22.5, 0.29, {fill:C.dec.h});
      b.stem(pts, {color:C.in});
      return stack(760, [[ph,240],[b.svg(),240]]); },
  err:'Common error: expect a line at every multiple of $f_0$. With $\\Delta f=6f_0$ every even line except $n=\\pm6$ is empty, the carrier included.',
  teach:'The two strongest lines are $f_c\\pm15$ kHz, the two frequencies the wave actually takes. Ask why they hold exactly a quarter each.' },

/* ---- a two-level message with a mean ------------------------------------ */
{ id:'D3-23', module:'M3', type:'square', src:'Make-up Q2',
  stem:'The message $m(t)$ has period $T=0.8$ ms: $m(t)=2$ V for $0<t<T/2$ and $m(t)=0$ for $T/2<t<T$. It drives an FM modulator, $s(t)=5\\cos\\bigl(2\\pi f_ct+\\phi(t)\\bigr)$ with $\\phi(t)=2\\pi k_f\\int^{t}m(\\tau)\\,d\\tau$ and $k_f=2.5$ kHz/V. According to the information given above,',
  parts:['[7 pts] Find the largest, smallest and mean instantaneous frequency. Show that $s(t)$ is an FM wave about $f_c+2.5$ kHz driven by a $\\pm1$ square wave.',
         '[5 pts] Find the peak deviation about that centre. Taking $W$ as the third harmonic of $m(t)$, estimate the bandwidth by Carson\'s rule.',
         '[8 pts] The lines sit at $f_c+2.5+1.25n$ kHz. Find which are empty and the power share of the rest.',
         '[5 pts] A very narrow bandpass filter is placed at $f_c$, at $f_c+1.25$ kHz, and at $f_c+2.5$ kHz. Find its output power in each place.'],
  sol:'<b>Given.</b> A two-level message of period $0.8$ ms, so $f_0=1.25$ kHz, $k_f=2.5$ kHz/V and $A_c=5$ V.<br>'
     +'<b>Find.</b> The range and mean of $f_i$, the centre and swing, $B_c$, the line powers, and the outputs of a narrow filter.<br>'
     +'<b>Method.</b> Split the message into its mean and a $\\pm1$ square wave. The mean moves the carrier, and the square wave gives the triangle phase and its lines.<br>'
     +'<b>Solution — (a).</b> The frequency follows the message: $f_i=f_c+2500\\,m(t)$. It is $f_c+5$ kHz on the first half and $f_c$ on the second. Its mean is $f_c+2.5$ kHz. '
     +'Write $m(t)=1+m_0(t)$ with $m_0=\\pm1$. Integrate each part. $$\\begin{aligned}\\phi(t)&=2\\pi(2500)\\,t+\\phi_0(t)\\\\s(t)&=5\\cos\\bigl(2\\pi(f_c+2500)t+\\phi_0(t)\\bigr)\\end{aligned}$$ '
     +'Here $\\phi_0=2\\pi k_f\\int m_0$, an FM phase driven by the $\\pm1$ square wave.<br>'
     +'<b>Solution — (b).</b> About $f_c+2.5$ kHz the frequency swings by $\\Delta f=2.5$ kHz. The third harmonic is $W=3f_0=3.75$ kHz. $$B_c=2(\\Delta f+W)=2(2.5+3.75)=12.5\\ \\text{kHz}$$ The band is centred on $f_c+2.5$ kHz.<br>'
     +'<b>Solution — (c).</b> The ratio is $\\Delta f/f_0=2$. Shift $\\phi_0$ by a constant so that $\\phi_0(0)=0$, which leaves every $|c_n|$ unchanged. Then $\\phi_0=2\\pi\\Delta f\\,t$ on the first half and $2\\pi\\Delta f(T-t)$ on the second. '
     +'Put $\\tau=T-t$ in the second half, with $e^{-j2\\pi nf_0T}=1$. $$\\begin{aligned}c_n&=\\frac1T\\bigl[I(\\Delta f-nf_0)+I(\\Delta f+nf_0)\\bigr]\\\\I(\\nu)&=\\int_0^{T/2}e^{j2\\pi\\nu t}dt=\\frac{e^{j\\pi\\nu T}-1}{j2\\pi\\nu}\\end{aligned}$$ '
     +'Here $\\nu T=2\\mp n$. For even $n$, $e^{j\\pi\\nu T}=1$, so every even line is empty except $n=\\pm2$. There $I(0)=T/2$, so $c_{\\pm2}=\\tfrac12$ and each holds $25\\,\\%$. These are $f_c$ and $f_c+5$ kHz. '
     +'For odd $n$, $I(\\nu)=j/(\\pi\\nu)$. Add the two terms and use $Tf_0=1$. $$|c_n|^{2}=\\Bigl|\\frac{1}{\\pi}\\cdot\\frac{4}{4-n^{2}}\\Bigr|^{2}=\\frac{16}{\\pi^{2}(4-n^{2})^{2}}$$ '
     +'$$\\begin{array}{c|ccc}n&\\pm1&\\pm3&\\pm5\\\\\\hline|c_n|^{2}&0.1801&0.0648&0.0037\\end{array}$$<br>'
     +'<b>Solution — (d).</b> The wave has power $5^{2}/2=12.5$ W. At $f_c$ the line is $n=-2$, so the output is $12.5(0.25)=3.125$ W. At $f_c+1.25$ kHz the line is $n=-1$, so the output is $12.5(0.1801)=2.251$ W. At $f_c+2.5$ kHz the line is $n=0$, which is empty.<br>'
     +'<b>Check.</b> Carson\'s band holds $|n|\\le5$, which carries $0.5+2(0.1801+0.0648+0.0037)=0.997$ of the power.',
  figSol: () => { const T = 0.8;
      const fi = tplot({h:220, xr:[0,1.6], yr:[-0.9,6.4], xt:[0,0.4,0.8,1.2,1.6], yt:[0,2.5,5], yl:'f_i-f_c\\;(\\text{kHz})', hl:[[2.5,C.muted]],
        cs:[[t=>(((t%T)+T)%T)<T/2 ? 5 : 0, C.in]], draw:a=>{ a.note(1.0, 2.95, '\\text{mean}', {tex:true, anchor:'middle', color:C.muted, fs:13}); }});
      const b = P.Axes({w:760,h:240,xr:[-5,10],yr:[0,0.3],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'|c_n|^{2}',pad:{l:62,r:26,t:24,b:44},
        xticksOverride:[-3.75,0,1.25,2.5,3.75,5,8.75],yticksOverride:[0,0.18,0.25]});
      const pts = []; for(let n=-5;n<=5;n++){ const v = Math.abs(n)===2 ? 0.25 : n%2 ? 16/(Math.PI**2*(4-n*n)**2) : 0; pts.push([2.5+1.25*n, v]); }
      b.rect(-3.75, 0, 8.75, 0.29, {fill:C.dec.h});
      b.stem(pts, {color:C.in});
      return stack(760, [[fi,220],[b.svg(),240]]); },
  err:'Common error: centre the lines on $f_c$. The message has a mean of $1$ V, so the lines are centred on $f_c+k_f(1)=f_c+2.5$ kHz, and that centre line is empty.',
  teach:'Ask a student to predict the filter output at $f_c$ before computing. Many expect zero, since the wave is never at $f_c$ on average.' },

/* ---- a square wave with an odd frequency ratio -------------------------- */
{ id:'D3-24', module:'M3', type:'square', src:'Make-up Q2',
  stem:'The message $m(t)$ is a square wave of period $T=0.5$ ms: $m(t)=1$ for $0<t<T/2$ and $m(t)=-1$ for $T/2<t<T$. It drives an FM modulator, $s(t)=6\\cos\\bigl(2\\pi f_ct+\\phi(t)\\bigr)$ with $\\phi(t)=2\\pi k_f\\int^{t}m(\\tau)\\,d\\tau$, $k_f=6$ kHz/V, and the constant chosen so that $\\phi(t)$ has zero mean. According to the information given above,',
  parts:['[7 pts] Sketch $\\phi(t)$ and find the peak phase.',
         '[5 pts] Find the peak frequency deviation. Taking $W$ as the third harmonic of $m(t)$, estimate the bandwidth by Carson\'s rule.',
         '[8 pts] The lines sit at $f_c+nf_0$. Show that every odd line is empty except $n=\\pm3$, and find the power share of each even line, the carrier included.',
         '[5 pts] A very narrow bandpass filter is placed at $f_c$, $f_c+2$, $f_c+4$ and $f_c+6$ kHz. Find its output power in each place.'],
  sol:'<b>Given.</b> A square wave of period $0.5$ ms, so $f_0=2$ kHz, $k_f=6$ kHz/V and $A_c=6$ V.<br>'
     +'<b>Find.</b> $\\phi(t)$ and its peak, $\\Delta f_{\\max}$, $B_c$, the line powers, and the narrow filter outputs.<br>'
     +'<b>Method.</b> Integrate the square wave for a triangle phase. Then find $c_n$ by splitting a period into its two halves, as for any periodic exponential.<br>'
     +'<b>Solution — (a).</b> The phase changes at $\\pm2\\pi(6000)$ rad/s. Over a half period it changes by $2\\pi(6000)(0.25\\times10^{-3})=3\\pi$ rad. '
     +'With zero mean, $\\phi(t)$ is a triangle between $-1.5\\pi$ and $1.5\\pi$. The peak phase is $1.5\\pi=4.71$ rad.<br>'
     +'<b>Solution — (b).</b> $\\Delta f_{\\max}=k_f\\max|m(t)|=6$ kHz, and $W=3f_0=6$ kHz. $$B_c=2(\\Delta f_{\\max}+W)=2(6+6)=24\\ \\text{kHz}$$<br>'
     +'<b>Solution — (c).</b> Take $\\phi(0)=0$ instead, which leaves every $|c_n|$ unchanged. Then $\\phi=2\\pi\\Delta f\\,t$ on the first half and $2\\pi\\Delta f(T-t)$ on the second, with $\\Delta f=3f_0$. '
     +'Put $\\tau=T-t$ in the second half, with $e^{-j2\\pi nf_0T}=1$. $$\\begin{aligned}c_n&=\\frac1T\\bigl[I(\\Delta f-nf_0)+I(\\Delta f+nf_0)\\bigr]\\\\I(\\nu)&=\\int_0^{T/2}e^{j2\\pi\\nu t}dt=\\frac{e^{j\\pi\\nu T}-1}{j2\\pi\\nu}\\end{aligned}$$ '
     +'Here $\\nu T=3\\mp n$. For odd $n$ this is even, so $e^{j\\pi\\nu T}=1$ and $I=0$ unless $\\nu=0$. Only $n=\\pm3$ survive, with $c_{\\pm3}=\\tfrac12$ and $25\\,\\%$ each. '
     +'For even $n$, $e^{j\\pi\\nu T}=-1$ and $I(\\nu)=j/(\\pi\\nu)$. Add the two terms and use $Tf_0=1$. $$|c_n|^{2}=\\Bigl|\\frac{1}{\\pi}\\cdot\\frac{6}{9-n^{2}}\\Bigr|^{2}=\\frac{36}{\\pi^{2}(9-n^{2})^{2}}$$ '
     +'$$\\begin{array}{c|cccc}n&0&\\pm2&\\pm4&\\pm6\\\\\\hline|c_n|^{2}&0.0450&0.1459&0.0744&0.0050\\end{array}$$<br>'
     +'<b>Solution — (d).</b> The wave has power $6^{2}/2=18$ W. At $f_c$: $18(0.0450)=0.811$ W. At $f_c+2$ kHz the line $n=1$ is empty, so the output is $0$. At $f_c+4$ kHz: $18(0.1459)=2.626$ W. At $f_c+6$ kHz: $18(0.25)=4.5$ W.<br>'
     +'<b>Check.</b> Carson\'s band holds $|n|\\le6$, which carries $0.5+0.0450+2(0.1459+0.0744+0.0050)=0.996$ of the power.',
  figSol: () => { const T = 0.5, tri = t => { const u = ((t%T)+T)%T/T; return u<0.5 ? -1.5+6*u : 1.5-6*(u-0.5); };
      const ph = tplot({h:220, xr:[0,1], yr:[-2,2], xt:[0,0.25,0.5,0.75,1], yt:[-1.5,0,1.5], yl:'\\phi(t)/\\pi', cs:[[tri, C.mid]]});
      const b = P.Axes({w:760,h:240,xr:[-14,14],yr:[0,0.3],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'|c_n|^{2}',pad:{l:62,r:26,t:24,b:44},
        xticksOverride:[-12,-6,-4,0,4,6,12],yticksOverride:[0,0.146,0.25]});
      const pts = []; for(let n=-7;n<=7;n++){ const v = Math.abs(n)===3 ? 0.25 : n%2 ? 0 : 36/(Math.PI**2*(9-n*n)**2); pts.push([2*n, v]); }
      b.rect(-12, 0, 12, 0.29, {fill:C.dec.h});
      b.stem(pts, {color:C.in});
      return stack(760, [[ph,220],[b.svg(),240]]); },
  err:'Common error: carry over the even-ratio pattern, with an empty carrier. With $\\Delta f/f_0=3$ the odd lines empty out instead, and the carrier keeps $4.5\\,\\%$.',
  teach:'Put this beside the even-ratio square wave. Ask what decides which half of the lines empties: whether $\\Delta f/f_0$ is even or odd.' },

/* ---- a square wave in PM --------------------------------------------------- */
{ id:'D3-25', module:'M3', type:'square', src:'PS P4.7',
  stem:'The carrier $10\\cos(2\\pi f_ct)$ is phase-modulated with $k_p=\\pi/3$ rad/V by a square wave $m(t)$ of period $T=0.2$ ms. In each period $m(t)=1$ for $|t|<T/4$ and $m(t)=-1$ for $T/4<|t|<T/2$. According to the information given above,',
  parts:['[7 pts] Show that $u(t)=A_c\\cos k_p\\cos(2\\pi f_ct)-A_c\\sin k_p\\,m(t)\\sin(2\\pi f_ct)$.',
         '[7 pts] Using the Fourier series of $m(t)$, find the amplitudes and frequencies of the lines up to $f_c\\pm5f_0$.',
         '[5 pts] Find the share of the power in the carrier line and in the first pair of sidebands.',
         '[6 pts] Find the smallest $k_p$ that removes the carrier line. What share does the first pair hold then?'],
  sol:'<b>Given.</b> $A_c=10$, $k_p=\\pi/3$, and an even square wave of period $0.2$ ms, so $f_0=5$ kHz.<br>'
     +'<b>Find.</b> The two-term form of $u(t)$, the lines, the power shares, and the $k_p$ that empties the carrier.<br>'
     +'<b>Method.</b> The phase takes only the values $\\pm k_p$. So $\\cos\\phi$ is constant and $\\sin\\phi$ follows $m(t)$, which turns PM into a carrier plus a DSB-SC wave.<br>'
     +'<b>Solution — (a).</b> Expand the cosine of a sum. $$u(t)=A_c\\cos(2\\pi f_ct)\\cos\\bigl(k_pm(t)\\bigr)-A_c\\sin(2\\pi f_ct)\\sin\\bigl(k_pm(t)\\bigr)$$ '
     +'With $m=\\pm1$, the cosine is even and the sine is odd: $\\cos(k_pm)=\\cos k_p$ and $\\sin(k_pm)=m\\sin k_p$. This gives the stated form. Here $$u(t)=5\\cos(2\\pi f_ct)-8.660\\,m(t)\\sin(2\\pi f_ct)$$<br>'
     +'<b>Solution — (b).</b> The square wave is even, so it has a cosine series. Integrate over one period with $Tf_0=1$. '
     +'$$\\begin{aligned}a_n&=\\frac{4}{T}\\Bigl[\\int_0^{T/4}\\cos(2\\pi nf_0t)\\,dt-\\int_{T/4}^{T/2}\\cos(2\\pi nf_0t)\\,dt\\Bigr]\\\\&=\\frac{4}{T}\\cdot\\frac{2\\sin(n\\pi/2)-\\sin n\\pi}{2\\pi nf_0}=\\frac{4}{\\pi n}\\sin\\frac{n\\pi}{2}\\end{aligned}$$ '
     +'Each term $-8.660\\,a_n\\cos(2\\pi nf_0t)\\sin(2\\pi f_ct)$ splits into two sines at $f_c\\pm nf_0$, each of amplitude $4.330|a_n|=5.513/n$. '
     +'So the lines are $5.513$ at $f_c\\pm5$ kHz, $1.838$ at $f_c\\pm15$ kHz and $1.103$ at $f_c\\pm25$ kHz. The carrier line is $5$, and the even harmonics are absent.<br>'
     +'<b>Solution — (c).</b> The total power is $10^{2}/2=50$ W. The carrier holds $5^{2}/2=12.5$ W, which is $25\\,\\%$. The first pair holds $2(5.513^{2}/2)=30.40$ W, which is $60.8\\,\\%$.<br>'
     +'<b>Solution — (d).</b> The carrier line is $A_c\\cos k_p$, which first vanishes at $k_p=\\pi/2$. Then $u=-10\\,m(t)\\sin(2\\pi f_ct)$, a DSB-SC wave of the square wave. '
     +'The first pair has amplitude $10(2/\\pi)=6.366$ each. $$\\frac{2(6.366^{2}/2)}{50}=\\frac{8}{\\pi^{2}}=0.811$$<br>'
     +'<b>Check.</b> The quadrature term has power $8.660^{2}/2=37.5$ W because $m^{2}=1$. With the carrier, $12.5+37.5=50$ W.',
  figSol: () => sgn({xr:[-30,30], yr:[0,7.2], yt:[0], xt:[-25,-15,-5,0,5,15,25],
      ls:[[-25,1.103,C.in,false],[-15,1.838,C.in,'1.838'],[-5,5.513,C.in,'5.513'],[0,5,C.mid,'5'],[5,5.513,C.in,'5.513'],[15,1.838,C.in,'1.838'],[25,1.103,C.in,'1.103']],
      yl:'|\\text{line amplitude}|'}),
  err:'Common error: look up Bessel functions for this wave. They belong to a sinusoidal phase. A phase that takes two values gives the cosine and sine of $k_p$ directly.',
  teach:'Ask what spectrum a smooth message of the same peak phase would give, and why the square wave spreads further: its edges need many harmonics.' },

/* ---- one message in FM and in PM ----------------------------------------- */
{ id:'D3-26', module:'M3', type:'fmpm', src:'PS P4.2',
  stem:'The message $m(t)$ is drawn below. It rises from $0$ at $t=0$ to $2$ V at $t=2$ ms and stays at $2$ V until $3$ ms. It is $-1$ V from $3$ to $5$ ms and zero elsewhere. It frequency-modulates a carrier with $k_f=125$ Hz/V. The same message also phase-modulates the same carrier. According to the information given above,',
  figure: () => tplot({h:230, xr:[-0.5,6.5], yr:[-1.6,2.6], xt:[0,1,2,3,4,5,6], yt:[-1,0,1,2], yl:'m(t)\\;(\\text{V})',
      cs:[[t=>t<0 ? 0 : t<2 ? t : t<3 ? 2 : t<5 ? -1 : 0, C.in]]}),
  parts:['[6 pts] Find and sketch the FM phase $\\phi_F(t)$, and find its largest value.',
         '[6 pts] Find $k_p$ so that the PM phase has the same largest value. Sketch $\\phi_P(t)$.',
         '[7 pts] Find $f_i(t)-f_c$ for each wave, and the largest value away from the jumps.',
         '[6 pts] Find the size of each jump in the PM phase. Explain why the FM phase has none.'],
  sol:'<b>Given.</b> The message of the figure, $k_f=125$ Hz/V, and PM with $\\phi_P=k_pm$.<br>'
     +'<b>Find.</b> $\\phi_F(t)$ and its peak, $k_p$, both instantaneous frequencies, and the PM phase jumps.<br>'
     +'<b>Method.</b> FM integrates the message, so its phase is continuous. PM follows the message, so its phase jumps wherever $m(t)$ jumps.<br>'
     +'<b>Solution — (a).</b> On $0\\le t\\le2$ ms, $m=1000t$ V with $t$ in seconds. Integrate it. $$\\int_0^{t}1000\\tau\\,d\\tau=500t^{2},\\qquad500(2\\times10^{-3})^{2}=2\\times10^{-3}\\ \\text{V s}$$ '
     +'From $2$ to $3$ ms add $2\\times10^{-3}$ V s, reaching $4\\times10^{-3}$. From $3$ to $5$ ms take away $2\\times10^{-3}$, back to $2\\times10^{-3}$, where it stays. Multiply by $2\\pi k_f=250\\pi$. '
     +'$$\\phi_F(2\\,\\text{ms})=\\frac{\\pi}{2},\\qquad\\phi_F(3\\,\\text{ms})=\\pi,\\qquad\\phi_F(t\\ge5\\,\\text{ms})=\\frac{\\pi}{2}$$ '
     +'The phase is a parabola up to $2$ ms, a rising line to $3$ ms, a falling line to $5$ ms, then flat. Its largest value is $\\pi$ rad.<br>'
     +'<b>Solution — (b).</b> The PM phase peaks at $k_p\\max|m(t)|=2k_p$. Set $2k_p=\\pi$, so $k_p=\\pi/2$ rad/V. Then $\\phi_P=(\\pi/2)m$: a ramp from $0$ to $\\pi$, a step to $-\\pi/2$ at $3$ ms, and a step to $0$ at $5$ ms.<br>'
     +'<b>Solution — (c).</b> For FM, $f_i-f_c=k_fm(t)=125\\,m(t)$: a ramp to $250$ Hz, then $250$ Hz, then $-125$ Hz, then $0$. The largest value is $250$ Hz. '
     +'For PM, $f_i-f_c=\\tfrac{k_p}{2\\pi}\\,\\tfrac{dm}{dt}=\\tfrac14\\,\\tfrac{dm}{dt}$. The ramp has slope $1000$ V/s, so $f_i-f_c=250$ Hz for $0<t<2$ ms and zero on the flat parts. The largest value is again $250$ Hz.<br>'
     +'<b>Solution — (d).</b> At $3$ ms the message drops by $3$ V, so $\\phi_P$ jumps by $(\\pi/2)(-3)=-3\\pi/2$ rad. At $5$ ms it rises by $1$ V, a jump of $+\\pi/2$ rad. '
     +'The FM phase is an integral of a bounded message, and such an integral cannot jump.<br>'
     +'<b>Check.</b> At $3$ ms, $2\\pi(125)(4\\times10^{-3})=\\pi$, the FM peak of (a). At $2$ ms the ramp area is $\\tfrac12(2\\times10^{-3})(2)=2\\times10^{-3}$ V s, as in (a).',
  figSol: () => tplot({xr:[-0.5,6.5], yr:[-0.75,1.3], xt:[0,1,2,3,4,5,6], yt:[-0.5,0,0.5,1], yl:'\\phi(t)/\\pi',
      cs:[[t=>t<0 ? 0 : t<2 ? 0.125*t*t : t<3 ? 0.5+0.5*(t-2) : t<5 ? 1-0.25*(t-3) : 0.5, C.in],
          [t=>t<0 ? 0 : t<2 ? t/2 : t<3 ? 1 : t<5 ? -0.5 : 0, C.mid, '7 5']],
      draw:a=>{ a.note(5.4, 0.62, '\\phi_F', {tex:true, color:C.in, fs:15}); a.note(0.75, 0.72, '\\phi_P', {tex:true, color:C.mid, fs:15}); }}),
  err:'Common error: write $f_i-f_c=k_pm(t)/2\\pi$ for PM. In PM the frequency follows the slope $dm/dt$, so it is zero wherever $m(t)$ is flat.',
  teach:'Ask what a receiver sees at a PM phase jump. It is an impulse in frequency, so PM of a message with edges needs a wide band.' },

/* ---- FM against PM: amplitude and frequency of the tone ----------------- */
{ id:'D3-27', module:'M3', type:'fmpm', src:'PS P4.10',
  stem:'The carrier $c(t)=10\\cos(2\\pi\\,6\\times10^{5}t)$ is angle-modulated by $m(t)=4\\cos(2\\pi\\,2500\\,t)$, once in PM with $k_p=0.5$ rad/V and once in FM with $k_f=1250$ Hz/V. Use $J_0(2)=0.2239$, $J_1(2)=0.5767$, $J_2(2)=0.3528$, $J_3(2)=0.1289$, $J_0(1)=0.7652$, $J_1(1)=0.4401$ and $J_2(1)=0.1149$. According to the information given above,',
  parts:['[5 pts] Determine $\\beta_p$ and $\\beta_f$.',
         '[8 pts] Determine the Carson bandwidth in each case, and the amplitudes of the lines inside it.',
         '[6 pts] The amplitude of $m(t)$ is halved. How do the answers to (a) and (b) change?',
         '[6 pts] Instead, the frequency of $m(t)$ is doubled. How do the answers to (a) and (b) change?'],
  sol:'<b>Given.</b> $A_c=10$, a tone of amplitude $a=4$ V at $f_m=2.5$ kHz, $k_p=0.5$ rad/V and $k_f=1250$ Hz/V.<br>'
     +'<b>Find.</b> Both indices, both Carson bands with their lines, and the changes when $a$ halves or $f_m$ doubles.<br>'
     +'<b>Method.</b> For a tone, $\\beta_p=k_pa$ and $\\beta_f=k_fa/f_m$. Carson\'s rule is $2(\\beta+1)f_m$ for both.<br>'
     +'<b>Solution — (a).</b> $$\\beta_p=k_pa=0.5\\times4=2,\\qquad\\beta_f=\\frac{k_fa}{f_m}=\\frac{1250\\times4}{2500}=2$$<br>'
     +'<b>Solution — (b).</b> Both indices are $2$. $$B_c=2(\\beta+1)f_m=2(3)(2.5)=15\\ \\text{kHz}$$ '
     +'The band $f_c\\pm7.5$ kHz holds $|n|\\le3$, every $2.5$ kHz. The amplitudes are $10|J_n(2)|$: $2.239$ at $f_c$, $5.767$ at $\\pm2.5$ kHz, $3.528$ at $\\pm5$ kHz, $1.289$ at $\\pm7.5$ kHz. Only the line phases differ between PM and FM.<br>'
     +'<b>Solution — (c).</b> With $a=2$ V both indices halve. $$\\beta_p=0.5\\times2=1,\\qquad\\beta_f=\\frac{1250\\times2}{2500}=1$$ '
     +'Both bands become $2(2)(2.5)=10$ kHz. The lines inside are $10|J_n(1)|$: $7.652$, $4.401$ at $\\pm2.5$ kHz and $1.149$ at $\\pm5$ kHz.<br>'
     +'<b>Solution — (d).</b> With $f_m=5$ kHz the PM index stays $2$, but the FM index halves. $$\\beta_p=2,\\qquad\\beta_f=\\frac{1250\\times4}{5000}=1$$ '
     +'$$B_{\\text{PM}}=2(3)(5)=30\\ \\text{kHz},\\qquad B_{\\text{FM}}=2(2)(5)=20\\ \\text{kHz}$$ '
     +'The PM band doubles with the same lines spread twice as far. The FM wave keeps fewer lines, $10|J_n(1)|$, $5$ kHz apart.<br>'
     +'<b>Check.</b> In FM, $\\Delta f_{\\max}=k_fa=5$ kHz in both (b) and (d). Then $2(\\Delta f_{\\max}+f_m)$ gives $15$ and $20$ kHz, as found.',
  figSol: () => { const J2 = [0.2239,0.5767,0.3528,0.1289], J1 = [0.7652,0.4401,0.1149];
      const pm = [], fm = [];
      for(let n=-3;n<=3;n++) pm.push([5*n, 10*J2[Math.abs(n)], n ? C.in : C.mid, false]);
      for(let n=-2;n<=2;n++) fm.push([5*n, 10*J1[Math.abs(n)], n ? C.in : C.mid, false]);
      const a = sgn({h:240, xr:[-19,19], yr:[0,10], xt:[-15,-10,-5,0,5,10,15], yt:[0], yl:'\\text{PM},\\ f_m=5\\text{ kHz}', band:[-15,15], span:'30\\;\\text{kHz}', spanY:8.4, ls:pm});
      const b = sgn({h:240, xr:[-19,19], yr:[0,10], xt:[-15,-10,-5,0,5,10,15], yt:[0], yl:'\\text{FM},\\ f_m=5\\text{ kHz}', band:[-10,10], span:'20\\;\\text{kHz}', spanY:8.4, ls:fm});
      return stack(760, [[a,240],[b,240]]); },
  err:'Common error: treat PM and FM alike when the tone frequency changes. Only the FM index has $f_m$ in its denominator.',
  teach:'Ask which of the two keeps a fixed bandwidth for a message whose frequency content changes: FM, close to $2\\Delta f_{\\max}$ when $\\beta$ is large.' },

/* ---- an indirect FM transmitter ------------------------------------------ */
{ id:'D3-28', module:'M3', type:'systems', src:'PS P4.6',
  stem:'An indirect FM transmitter has the structure below. One crystal oscillator at $f_0=150$ kHz drives the narrowband FM modulator and a second chain of frequency multipliers. The narrowband stage must keep its peak phase deviation at or below $0.2$ rad for every audio tone from $40$ Hz to $12$ kHz. The second chain gives the mixer a carrier below the first one. The mixer keeps the difference frequency, which must be $f_c=90$ MHz with a peak frequency deviation of $48$ kHz. According to the information given above,',
  figure: () => armBlocks({d1:'\\Delta f_1', n1:'\\times n_1', c1:'', n2:'\\times n_2', c2:'', out:'90\\text{ MHz},\\ 48\\text{ kHz}'}),
  parts:['[6 pts] Find the largest peak frequency deviation $\\Delta f_1$ of the narrowband stage.',
         '[6 pts] Find the multiplication $n_1$ and the carrier frequency after the first multiplier.',
         '[6 pts] Find the multiplication $n_2$ of the second chain.',
         '[7 pts] The output carrier must stay within $\\pm3$ Hz of $90$ MHz. Find the largest drift the oscillator may have.'],
  sol:'<b>Given.</b> $f_0=150$ kHz, a phase limit of $0.2$ rad for tones from $40$ Hz to $12$ kHz, and an output at $90$ MHz with $\\Delta f=48$ kHz.<br>'
     +'<b>Find.</b> $\\Delta f_1$, $n_1$, the carrier after the first multiplier, $n_2$, and the allowed oscillator drift.<br>'
     +'<b>Method.</b> A multiplier by $n$ multiplies both the carrier and the deviation by $n$. A mixer moves the carrier and keeps the deviation.<br>'
     +'<b>Solution — (a).</b> For a tone, the narrowband phase index is $\\beta_1=\\Delta f_1/f_m$. It is largest at the lowest tone. $$\\frac{\\Delta f_1}{40}\\le0.2\\quad\\Longrightarrow\\quad\\Delta f_1\\le8\\ \\text{Hz}$$<br>'
     +'<b>Solution — (b).</b> The mixer keeps the deviation, so the first multiplier alone must raise $8$ Hz to $48$ kHz. $$n_1=\\frac{48\\,000}{8}=6000,\\qquad n_1f_0=6000\\times150\\ \\text{kHz}=900\\ \\text{MHz}$$<br>'
     +'<b>Solution — (c).</b> The mixer output is the difference of its inputs. $$\\begin{aligned}n_1f_0-n_2f_0&=90\\ \\text{MHz}\\\\n_2f_0&=900-90=810\\ \\text{MHz}\\\\n_2&=\\frac{810}{0.15}=5400\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> Let the oscillator drift by $\\delta$. Both chains see it, so the output carrier is $(n_1-n_2)(f_0+\\delta)=600(f_0+\\delta)$. Its error is $600\\delta$. '
     +'$$|600\\,\\delta|\\le3\\ \\text{Hz}\\quad\\Longrightarrow\\quad|\\delta|\\le5\\ \\text{mHz}$$ That is $3.3\\times10^{-8}$ of $150$ kHz.<br>'
     +'<b>Check.</b> $(n_1-n_2)f_0=600\\times150$ kHz $=90$ MHz. At the $12$ kHz tone the output index is $48/12=4$, and Carson\'s band is $2(48+12)=120$ kHz.',
  figSol: () => armBlocks({d1:'8\\text{ Hz}', n1:'\\times6000', c1:'900\\text{ MHz},\\ 48\\text{ kHz}', n2:'\\times5400', c2:'810\\text{ MHz}', out:'90\\text{ MHz},\\ 48\\text{ kHz}'}),
  err:'Common error: size $\\Delta f_1$ at the highest tone, $0.2\\times12$ kHz $=2.4$ kHz. The phase index $\\Delta f_1/f_m$ is largest at the lowest tone, so $40$ Hz sets the limit.',
  teach:'Ask why one oscillator feeds both chains: a drift then scales by $n_1-n_2=600$, not by $n_1=6000$.' },

/* ---- a balanced discriminator ---------------------------------------------- */
{ id:'D3-29', module:'M3', type:'systems', src:'PS P4.14',
  stem:'A balanced discriminator demodulates an FM wave with carrier $f_c=10.7$ MHz and peak deviation $67.5$ kHz. It uses two tuned circuits at $f_1=f_c+1.5b$ and $f_2=f_c-1.5b$. Each is a series $RLC$ circuit with $R=20\\ \\Omega$ and its output across $R$. Near resonance $|H_i(f)|=1/\\sqrt{1+((f-f_i)/b)^{2}}$ with $b=R/(4\\pi L)$. The difference $D(f)=|H_1(f)|-|H_2(f)|$ stays within $5\\,\\%$ of a straight line for $|f-f_c|\\le1.35b$. According to the information given above,',
  parts:['[6 pts] Find the smallest $b$ that keeps the whole swing of $f_i$ in the straight part.',
         '[6 pts] Find the two tuning frequencies.',
         '[7 pts] Find $L$ and the two capacitors.',
         '[6 pts] Find $D(f)$ at $f_c$ and at $f_c+67.5$ kHz. Compare the second value with the straight line through $f_c$ of slope $D\'(f_c)$.'],
  sol:'<b>Given.</b> $f_c=10.7$ MHz, $\\Delta f_{\\max}=67.5$ kHz, $R=20\\ \\Omega$, and the tuned-circuit response with half-width $b=R/(4\\pi L)$.<br>'
     +'<b>Find.</b> $b$, $f_1$, $f_2$, $L$, $C_1$, $C_2$, and $D(f)$ at two frequencies.<br>'
     +'<b>Method.</b> The frequency swings over $f_c\\pm\\Delta f_{\\max}$. That range must fit inside $|f-f_c|\\le1.35b$. Each circuit resonates where $2\\pi f_i=1/\\sqrt{LC_i}$.<br>'
     +'<b>Solution — (a).</b> $$1.35b\\ge67.5\\ \\text{kHz}\\quad\\Longrightarrow\\quad b\\ge50\\ \\text{kHz}$$ The smallest choice is $b=50$ kHz.<br>'
     +'<b>Solution — (b).</b> $1.5b=75$ kHz, so $f_1=10.775$ MHz and $f_2=10.625$ MHz.<br>'
     +'<b>Solution — (c).</b> Solve $b=R/(4\\pi L)$ for $L$. $$L=\\frac{R}{4\\pi b}=\\frac{20}{4\\pi(5\\times10^{4})}=31.83\\ \\mu\\text{H}$$ '
     +'Solve the resonance condition for each capacitor. $$\\begin{aligned}C_1&=\\frac{1}{(2\\pi f_1)^{2}L}=\\frac{1}{(2\\pi\\times10.775\\times10^{6})^{2}(31.83\\times10^{-6})}=6.854\\ \\text{pF}\\\\C_2&=\\frac{1}{(2\\pi f_2)^{2}L}=7.049\\ \\text{pF}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> At $f_c$ both circuits are $1.5b$ from resonance, so $|H_1|=|H_2|$ and $D(f_c)=0$. At $f_c+67.5$ kHz the offsets are $(67.5-75)/50=-0.15$ and $(67.5+75)/50=2.85$. '
     +'$$D=\\frac{1}{\\sqrt{1.0225}}-\\frac{1}{\\sqrt{9.1225}}=0.9889-0.3311=0.6578$$ '
     +'For the slope, let $g(x)=(1+x^{2})^{-1/2}$, so $g\'(x)=-x(1+x^{2})^{-3/2}$. $$D\'(f_c)=\\frac{g\'(-1.5)-g\'(1.5)}{b}=\\frac{2(1.5)(3.25)^{-3/2}}{b}=\\frac{0.5120}{b}$$ '
     +'At $67.5$ kHz $=1.35b$ the line gives $0.5120\\times1.35=0.6912$. The curve is $0.6578/0.6912=0.952$ of it, $4.8\\,\\%$ low, inside the $5\\,\\%$ limit.<br>'
     +'<b>Check.</b> $LC_1=(31.83\\times10^{-6})(6.854\\times10^{-12})=2.182\\times10^{-16}$ s$^{2}$, and $1/(2\\pi\\sqrt{LC_1})=10.775$ MHz.',
  figSol: () => { const g = x => 1/Math.sqrt(1+x*x), D = f => g((f-75)/50) - g((f+75)/50);
      return tplot({xr:[-220,220], yr:[-1.05,1.05], xl:'f-f_c\\;(\\text{kHz})', yl:'D(f)', xt:[-150,-67.5,0,67.5,150], yt:[-0.658,0,0.658],
        cs:[[D, C.out],[f=>0.5120*f/50, C.muted, '6 5']],
        draw:a=>{ a.rect(-67.5, -1.0, 67.5, 1.0, {fill:C.dec.h});
                  a.note(150, 0.86, '\\text{straight line}', {tex:true, anchor:'middle', color:C.muted, fs:13}); }}); },
  err:'Common error: tune both circuits to $f_c$. Their responses are then equal, and the difference is zero at every frequency.',
  teach:'Ask what happens to an unmodulated carrier: $D(f_c)=0$, so the output has no constant term to remove, unlike a single slope circuit.' },

/* ---- the image band of an FM receiver ------------------------------------ */
{ id:'D3-30', module:'M3', type:'systems', src:'PS P4.20',
  stem:'A superheterodyne FM receiver tunes the band $76$ to $95$ MHz. Its local oscillator is above the station, $f_{LO}=f_c+f_{IF}$. The image of every station must fall outside the band. According to the information given above,',
  parts:['[7 pts] Find the smallest intermediate frequency that meets the requirement.',
         '[6 pts] With $f_{IF}=10.7$ MHz, find the range of the local oscillator and the ratio of its ends.',
         '[6 pts] The receiver is tuned to $82.5$ MHz. Find $f_{LO}$, the image, and the IF pass band for a $200$ kHz channel.',
         '[6 pts] Repeat (a) and (b) for an oscillator below the station, $f_{LO}=f_c-f_{IF}$.'],
  sol:'<b>Given.</b> A band of $76$ to $95$ MHz and $f_{LO}=f_c+f_{IF}$.<br>'
     +'<b>Find.</b> The smallest $f_{IF}$, the oscillator range and ratio, the oscillator and image for $82.5$ MHz, the IF band, and the same with the oscillator below.<br>'
     +'<b>Method.</b> The image is the other input that the mixer moves to $f_{IF}$. With the oscillator above, it lies $2f_{IF}$ above the station. Test the station whose image comes closest to the band.<br>'
     +'<b>Solution — (a).</b> The image is $f_{im}=f_{LO}+f_{IF}=f_c+2f_{IF}$. The lowest station gives the lowest image, so it decides. $$76+2f_{IF}>95\\quad\\Longrightarrow\\quad f_{IF}>9.5\\ \\text{MHz}$$<br>'
     +'<b>Solution — (b).</b> $$f_{LO}=76+10.7=86.7\\ \\text{MHz to }95+10.7=105.7\\ \\text{MHz}$$ The ratio of its ends is $105.7/86.7=1.219$.<br>'
     +'<b>Solution — (c).</b> $$f_{LO}=82.5+10.7=93.2\\ \\text{MHz},\\qquad f_{im}=93.2+10.7=103.9\\ \\text{MHz}$$ The image is above $95$ MHz, outside the band. The IF stage passes $10.7\\pm0.1$ MHz, that is $10.6$ to $10.8$ MHz.<br>'
     +'<b>Solution — (d).</b> Now $f_{im}=f_c-2f_{IF}$. The highest station gives the highest image. $$95-2f_{IF}<76\\quad\\Longrightarrow\\quad f_{IF}>9.5\\ \\text{MHz}$$ '
     +'With $f_{IF}=10.7$ MHz the oscillator runs from $76-10.7=65.3$ MHz to $95-10.7=84.3$ MHz, a ratio of $84.3/65.3=1.291$.<br>'
     +'<b>Check.</b> With the oscillator above and $f_{IF}=10.7$ MHz, the images run from $97.4$ to $116.4$ MHz, all above $95$ MHz.',
  figSol: () => { const a = P.Axes({w:760,h:250,xr:[70,122],yr:[0,1.45],xlabel:'f\\;(\\text{MHz})',ylabel:'\\text{RF input}',
        pad:{l:58,r:26,t:24,b:44},xticksOverride:[76,82.5,93.2,95,103.9,116.4],yticksOverride:[]});
      a.rect(76, 0, 95, 0.06, {fill:C.dec.in});
      a.rect(97.4, 0, 116.4, 0.06, {fill:C.dec.err});
      a.impulse(82.5, 1, {color:C.in, label:false}); a.impulse(93.2, 0.7, {color:C.mid, label:false}); a.impulse(103.9, 1, {color:C.err, label:false});
      a.span(82.5, 93.2, 1.15, '10.7', {tex:true, color:C.mid}); a.span(93.2, 103.9, 1.15, '10.7', {tex:true, color:C.mid});
      a.note(82.5, 1.32, '\\text{station}', {tex:true, anchor:'middle', color:C.in, fs:13});
      a.note(93.2, 0.82, 'f_{LO}', {tex:true, anchor:'middle', color:C.mid, fs:13});
      a.note(103.9, 1.32, '\\text{image}', {tex:true, anchor:'middle', color:C.err, fs:13});
      a.note(85.5, 0.14, '\\text{band}', {tex:true, anchor:'middle', color:C.in, fs:13});
      a.note(110, 0.14, '\\text{all images}', {tex:true, anchor:'middle', color:C.err, fs:13});
      return a.svg(); },
  err:'Common error: test the image of the highest station. With the oscillator above, the image closest to the band belongs to the lowest station, $76$ MHz.',
  teach:'Ask why broadcast receivers settle on $10.7$ MHz: it clears the $20$ MHz wide band with room left for the IF filter.' }
]);

window.DRILL_M3 = [

{ id:'m3-drill', module:'M3', nav:'Module 3 · practice questions',
  title:'Module 3 — practice questions',
  objective:'Thirty open-ended questions with worked solutions, in the form they are asked in.',
  keywords:'practice questions module 3 angle modulation fm pm instantaneous frequency peak deviation modulation index bessel lines carson rule narrowband wideband frequency multiplier armstrong discriminator pll superheterodyne image stereo',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 3 · Practice D3-01 … D3-30'},
  {t:'title', text:'Practice questions'},
  {t:'small', html:'Work each question before opening its solution. Use these checks:<ul><li>The index uses $\\max|m(t)|$, the peak magnitude, not the largest positive value.</li><li>FM integrates the message, PM does not. Write the antiderivative with no constant.</li><li>The power of an angle-modulated wave is $A_c^{2}/2$ whatever the message.</li><li>A line below the carrier takes $J_{-n}=(-1)^nJ_n$.</li></ul>'},
  {t:'rule', short:true},
  {t:'drill', module:'M3'}
]}

];
})();
