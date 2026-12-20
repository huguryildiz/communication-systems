/* ==========================================================================
   Module 5 — Effect of noise on analog communication systems.

   White Gaussian noise from Module 4 is added at the receiver input, and the
   module asks one question of every system the course has built: how large is
   the signal-to-noise ratio at the demodulator output? The answer is compared
   with a baseband system of the same received power. Amplitude modulation is
   treated first (baseband, DSB-SC, SSB, conventional AM with both detectors),
   then angle modulation (the noise spectrum at the output of a phase and a
   frequency demodulator), the FM threshold and pre-emphasis, a comparison of
   the systems, and finally the noise of the receiver itself: effective noise
   temperature, noise figure, transmission loss and repeaters.

   Every result is derived step by step, one labelled equation a step, and
   every worked example is solved from the data to the final number. An
   example that does not fit one slide runs over two or three, titled
   (1/3), (2/3), (3/3). Each teaching section closes on a gallery, a
   laboratory and a code page.

   Notation follows Modules 2 to 4: bandpass noise is
   n(t) = n_I(t) cos(2 pi fc t) - n_Q(t) sin(2 pi fc t); white noise has the
   two-sided density N0/2; P_m is the power of the message, m_n(t) the
   normalised message and P_{m_n} its power; beta_f = Delta f_max / W and
   beta_p = k_p max|m|; expectations are E[.]. Planck's constant is h.

   Colour, as everywhere in this course: cyan the transmitted message, amber a
   filter, green the demodulated output, violet an intermediate quantity (a
   spectrum of a noise component, a mixer product), red an error or a loss.
   Noise takes no colour: its samples and densities are drawn in the noise
   tone.

   Every random picture is drawn from one seeded generator, so a figure looks
   the same on every redraw, in both themes and in every screenshot.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;

/* The canvas of a slide figure and of a gallery figure. */
const SZ  = o => Object.assign({w:560,h:380,pad:{l:58,r:26,t:24,b:44}}, o);
const EXO = o => Object.assign({w:520,h:250,pad:{l:60,r:26,t:24,b:40},ytarget:3}, o);
/* the renderer tweens with fractional frames; these figures switch at the midpoint */
const frameOf = (v, last) => v && v.frame!=null ? Math.round(v.frame) : last;
const TAU = 2*Math.PI;
const dB = x => 10*Math.log10(x);

/* ---- seeded randomness -------------------------------------------------
   mulberry32 for uniforms and Box-Muller for Gaussians. A figure asks for a
   named draw; the draw is made once and kept, so a redraw never changes it. */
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
/* A smooth noise record: a sum of K cosines with Gaussian weights and seeded
   phases at frequencies below fmax, scaled to unit power. Its value at any t
   is defined, so the record can be drawn at any resolution. */
function smoothNoise(key, seed, K, fmax){
  if(!MEMO[key]){ const g = gaussians(key+'g', seed, 2*K);
    const f = Array.from({length:K}, (_,k)=>fmax*(k+0.5)/K);
    let p = 0; for(let k=0;k<K;k++) p += (g[2*k]*g[2*k] + g[2*k+1]*g[2*k+1])/2;
    const s = 1/Math.sqrt(p);
    MEMO[key] = t => { let v = 0; for(let k=0;k<K;k++) v += g[2*k]*Math.cos(TAU*f[k]*t) + g[2*k+1]*Math.sin(TAU*f[k]*t); return s*v; }; }
  return MEMO[key]; }

/* ======================================================================
   5.0 · the navy opening
   ====================================================================== */
const NAVY = {axis:'rgba(239,231,216,.34)', tick:'#9EACB9', name:'#E6E2D9'};
const T_CY = '#4FBECE', T_GR = '#82C27B', T_VI = '#AC99DC', T_AM = '#E5B255', T_RD = '#E8785F', T_NO = '#6B7887';
function figOpenWave(){
  const nz = smoothNoise('open-n', 501, 40, 30);
  const a = P.Axes({w:520,h:130,xr:[0,1],yr:[-2.6,2.6],grid:false,
    xlabel:'t\\;(\\text{ms})', ylabel:'r(t)', chrome:NAVY, pad:{l:46,r:30,t:22,b:34}, xstep:0.25, yticksOverride:[]});
  a.curve(t=>(1 + 0.6*Math.cos(TAU*3*t))*Math.cos(TAU*40*t) + 0.35*nz(t), {color:T_NO, width:1.2, n:1400});
  a.curve(t=>1 + 0.6*Math.cos(TAU*3*t), {color:T_CY, width:2.2, n:300, anim:{delay:0.3}});
  return a.svg();
}
function figOpenNoise(){
  const a = P.Axes({w:520,h:130,xr:[-1.2,1.2],yr:[0,1.3],grid:false,
    xlabel:'f/W', ylabel:'S_{n_o}(f)', chrome:NAVY, pad:{l:46,r:30,t:22,b:34}, xstep:0.5, yticksOverride:[]});
  a.curve(f=>Math.abs(f) <= 1 ? 0.45 : NaN, {color:T_VI, width:2.2, n:200, anim:{delay:0.5}});
  a.curve(f=>Math.abs(f) <= 1 ? f*f : NaN, {color:T_GR, width:2.4, n:300, anim:{delay:0.8}});
  return a.svg();
}
function figOpenSnr(){
  const a = P.Axes({w:520,h:130,xr:[0,40],yr:[-10,60],grid:false,
    xlabel:'(S/N)_b\\;(\\text{dB})', ylabel:'(S/N)_o\\;(\\text{dB})', chrome:NAVY, pad:{l:46,r:30,t:22,b:34}, xstep:10, yticksOverride:[]});
  a.curve(x=>x, {color:T_CY, width:2, n:50, anim:{delay:0.3}});
  a.curve(x=>x - 7.4, {color:T_AM, width:2, dash:'6 4', n:50, anim:{delay:0.6}});
  a.curve(x=>x < 20.8 ? NaN : x + 15.7, {color:T_GR, width:2.4, n:200, anim:{delay:0.9}});
  return a.svg();
}

/* ======================================================================
   5.1 · noise in baseband and DSB-SC systems
   ====================================================================== */

/* The receiver model: the noise-limiting filter, the demodulator and the
   lowpass filter, with the received signal and the noise at the input. */
function figRx(){
  P.hOverride = null;  /* a block diagram keeps its own height */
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
    {t:'text',x:330,y:224,label:'r(t)=u(t)+n_I(t)\\cos 2\\pi f_ct-n_Q(t)\\sin 2\\pi f_ct',tex:true,anchor:'middle',fs:15,color:C.mid}]});
}

/* The baseband system: the white noise density, the message spectrum and the
   lowpass filter of width W. The slider moves W; the shaded area is N0 W. */
function figBase(v){
  const W = v && v.W!=null ? v.W : 4;
  const a = P.Axes(SZ({xr:[-9,9],yr:[0,1.5],xlabel:'f\\;(\\text{kHz})',ylabel:'S(f)',xstep:3,yticksOverride:[]}));
  a.area(f=>Math.abs(f) < W ? 0.3 : 0, -W, W, {color:C.dec.mid});
  a.curve(f=>0.3, {color:C.noise, width:2, dash:'6 4', n:20});
  a.curve(f=>Math.abs(f) < 4 ? 1.2*(1 - Math.abs(f)/4) : 0, {color:C.in, width:2.4, n:600});
  a.curve(f=>Math.abs(f) < W ? 1 : 0, {color:C.h, width:2, n:1200});
  a.note(-8.6, 0.38, '\\tfrac{N_0}{2}', {tex:true, anchor:'start', color:C.muted, fs:15});
  a.note(0, 0.12, 'N_0W', {tex:true, anchor:'middle', color:C.mid, fs:15});
  a.note(W + 0.2, 1.08, '|H(f)|', {tex:true, anchor:'start', color:C.h, fs:15});
  return a.svg();
}

/* The baseband worked example: the noise density 1e-14 W/Hz over |f| < 4 kHz
   (part 0), then the SNR in dB against the transmitter power (part 1). */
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

/* The DSB-SC coherent receiver: mixer, local carrier with phase phi, lowpass
   filter. */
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

/* The noise of a DSB-SC receiver in three frames: the bandpass noise after
   the filter, the in-phase part, and the output noise y_n = n_I / 2. */
function figDsbNoise(v){
  const f = frameOf(v, 2);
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
    a.note(0, -0.0 + Math.min(ht, 0.25)/2 - 0.04, 'W', {tex:true, anchor:'middle', color:C.muted, fs:13});
  }
  return a.svg();
}

/* The DSB-SC worked example. Part 0: the message spectrum, a triangle of
   height 1e-3 W/Hz on |f| < 4 kHz. Part 1: the noise at the filter output and
   its in-phase part. Part 2: the output signal and noise spectra in dB. */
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

/* ======================================================================
   5.2 · noise in SSB and conventional AM
   ====================================================================== */

/* An upper-sideband signal and the noise the filter lets through: the filter
   is W wide, the band of the signal, on each side of f = 0. */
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

/* The noise of an SSB receiver in three frames: the one-sided band, the
   in-phase part built from the two shifted bands, and the output noise. */
function figSsbNoise(v){
  const f = frameOf(v, 2);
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

/* The spectrum of conventional AM: the carrier lines, the two sidebands, and
   the noise in the filter band of width 2W. */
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

/* The efficiency of conventional AM in dB against the modulation index, for
   three message powers: a tone, music, speech. */
function figAmEta(){
  const a = P.Axes(SZ({xr:[0,1],yr:[-30,0],xlabel:'a',ylabel:'10\\log_{10}\\eta\\;(\\text{dB})',xstep:0.2,ystep:10}));
  [[0.5,C.out,null],[0.2,C.mid,'7 5'],[0.1,C.err,'3 4']].forEach(([p,c,d])=>
    a.curve(x=>x < 0.05 ? NaN : dB(x*x*p/(1 + x*x*p)), {color:c, width:2.4, dash:d, n:300}));
  a.point(0.9, dB(0.081/1.081), {color:C.err, r:5});
  a.note(0.98, dB(0.081/1.081) - 3.2, '-11.3\\ \\text{dB}', {tex:true, anchor:'end', color:C.err, fs:14});
  return a.svg();
}

/* The phasors at the envelope detector: frame 0 a strong carrier with a
   small noise phasor, frame 1 a weak carrier lost in the noise. */
function figAmPhasor(v){
  P.hOverride = null;
  const f = frameOf(v, 0);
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

/* The envelope-detector output against the message for a chosen baseband
   SNR: a tone with a = 0.5, and two lowpass noise records for n_I and n_Q.
   P_R = A^2 (1 + a^2/2)/2 with A = 1, and P_n = 2 N0 W = 2 P_R/(S/N)_b. */
function figAmEnvOut(v){
  const s = v && v.s!=null ? v.s : 20;
  const am = 0.5, PR = 0.5*(1 + am*am/2), sig = Math.sqrt(2*PR/Math.pow(10, s/10));
  const nI = smoothNoise('env-i', 521, 40, 8), nQ = smoothNoise('env-q', 522, 40, 8);
  const a = P.Axes(SZ({xr:[0,2],yr:[-1.6,3.2],xlabel:'t\\;(\\text{ms})',ylabel:'y(t)',xstep:0.5,yticksOverride:[-1,1,2]}));
  a.curve(t=>Math.hypot(1 + am*Math.cos(TAU*t) + sig*nI(t), sig*nQ(t)) - 1, {color:C.out, width:2, n:900});
  a.curve(t=>am*Math.cos(TAU*t), {color:C.in, width:2.2, dash:'7 5', n:300});
  return a.svg();
}

/* The worked example on transmitter power. Part 0: the message spectrum.
   Part 1: output SNR against transmitter power for DSB-SC or SSB, and for
   AM with a = 0.8. Part 2: the three powers as stems. */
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

/* ======================================================================
   Galleries
   ====================================================================== */
function realGallery(cfg){
  return { id:cfg.id, module:'M5', nav:cfg.nav, title:cfg.title,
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

/* 5.1. A wired intercom; the L-R channel of FM stereo, a DSB-SC subcarrier;
   the cost of a carrier phase error; hiss power at standard audio bandwidths. */
const REAL_DSB = realGallery({ id:'m5-real-dsb', nav:'Baseband and DSB-SC noise around us',
  title:'Baseband and DSB-SC noise around us', eyebrow:'Module 6 · Baseband and DSB-SC',
  objective:'Recognise the baseband signal-to-noise ratio, the DSB-SC receiver and the cost of a phase error in everyday systems.',
  keywords:'examples baseband snr intercom bandwidth fm stereo l minus r subcarrier dsb-sc 38 khz pilot phase error cos squared audio hiss bandwidth',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[1,16],yr:[0,30],xlabel:'W\\;(\\text{kHz})',ylabel:'(S/N)_b\\;(\\text{dB})',xstep:3,yticksOverride:[10,20]}));
      a.curve(w=>dB(1e-9/(1e-14*w*1e3)), {color:C.out, width:2.4, n:300});
      a.point(4, dB(25), {color:C.err, r:5});
      return a.svg(); }, 'A wired intercom receives $P_R=1$ nW of speech over a line with $N_0=10^{-14}$ W/Hz. With $W=4$ kHz, $(S/N)_b=P_R/(N_0W)=25$, or $14.0$ dB (red dot).'],
    [()=>{ const a=P.Axes(EXO({xr:[0,60],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'|M_s(f)|',xstep:10,yticksOverride:[]}));
      a.area(f=>f < 15 ? 1 : 0, 0, 15, {color:C.dec.in});
      a.curve(f=>f < 15 ? 1 : NaN, {color:C.in, width:2.2, n:200});
      a.area(f=>(f > 23 && f < 53) ? 0.5 : 0, 23, 53, {color:C.dec.mid});
      a.curve(f=>(f > 23 && f < 53) ? 0.5 : NaN, {color:C.mid, width:2.2, n:400});
      a.impulse(19, 0.35, {color:C.h, label:false});
      return a.svg(); }, 'FM stereo carries $L-R$ as DSB-SC on a $38$ kHz subcarrier, $(L-R)\\cos(2\\pi\\,38000t)$, between $23$ and $53$ kHz. The $19$ kHz pilot (amber) gives the receiver its coherent carrier.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,60],yr:[-7,0.5],xlabel:'\\phi\\;(\\text{degrees})',ylabel:'10\\log_{10}\\cos^2\\phi\\;(\\text{dB})',xstep:15,yticksOverride:[-6,-3]}));
      a.curve(d=>dB(Math.pow(Math.cos(d*Math.PI/180),2)), {color:C.err, width:2.4, n:300});
      a.point(25, dB(Math.pow(Math.cos(25*Math.PI/180),2)), {color:C.err, r:5});
      return a.svg(); }, 'A coherent receiver whose local carrier is $\\phi$ off keeps $\\tfrac12A_cm(t)\\cos\\phi$. A $25^\\circ$ error costs $10\\log_{10}\\cos^2 25^\\circ=-0.85$ dB of output SNR.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,22],yr:[0,2.6],xlabel:'W\\;(\\text{kHz})',ylabel:'N_0W\\;(\\text{nW})',xstep:5,yticksOverride:[1,2]}));
      a.stem([[3.4,0.34],[7,0.7],[10,1.0],[15,1.5],[20,2.0]], {color:C.mid});
      return a.svg(); }, 'Hiss of $N_0=10^{-13}$ W/Hz after an audio filter of width $W$ has power $N_0W$: $0.34$ nW for a $3.4$ kHz telephone band, $2$ nW for $20$ kHz hi-fi.']
  ],
  notes:[
    {t:'note', kind:'def', head:'The baseband reference', html:'A baseband system has $(S/N)_b=P_R/(N_0W)$. Every modulated system is compared with it at the same $P_R$.'},
    {t:'note', kind:'def', head:'DSB-SC', html:'A coherent DSB-SC receiver reaches $(S/N)_b$ exactly. It needs a carrier in phase with the transmitted one.'},
    {t:'note', kind:'warn', head:'Bandwidth', html:'Noise power grows with the filter width. A filter wider than the message adds noise and no signal.'}
  ]});

/* 5.2. AM broadcast of speech; SSB voice on short-wave radio; the noise
   envelope of an AM radio between stations; the power AM spends on its
   carrier. */
const REAL_AM = realGallery({ id:'m5-real-am', nav:'SSB and AM noise around us',
  title:'SSB and AM noise around us', eyebrow:'Module 6 · SSB and conventional AM',
  objective:'Recognise the efficiency loss of conventional AM, the narrow noise band of SSB and the envelope of noise alone in everyday radio.',
  keywords:'examples am broadcast speech efficiency 11 db ssb short wave voice 2.4 khz filter rayleigh envelope between stations carrier power penalty',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[0,1],yr:[-30,0],xlabel:'a',ylabel:'10\\log_{10}\\eta\\;(\\text{dB})',xstep:0.25,ystep:10}));
      a.curve(x=>x < 0.05 ? NaN : dB(0.1*x*x/(1 + 0.1*x*x)), {color:C.err, width:2.4, n:300});
      a.point(0.9, dB(0.081/1.081), {color:C.err, r:5});
      return a.svg(); }, 'Speech on AM radio has $P_{m_n}\\approx0.1$. At $a=0.9$, $\\eta=\\frac{0.081}{1.081}=0.075$: the output SNR sits $11.3$ dB below $(S/N)_b$.'],
    [()=>{ const a=P.Axes(EXO({xr:[-0.5,3.5],yr:[0,1.3],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'|U(f)|',xstep:1,yticksOverride:[]}));
      a.area(f=>(f > 0.3 && f < 2.7) ? 0.3 : 0, -0.5, 3.5, {color:C.dec.mid});
      a.curve(f=>(f > 0.3 && f < 2.7) ? 1 - 0.25*(f - 0.3) : NaN, {color:C.in, width:2.4, n:300});
      return a.svg(); }, 'Short-wave SSB voice fills $0.3$ to $2.7$ kHz above a suppressed carrier, $u=A_cm\\cos2\\pi f_ct-A_c\\hat m\\sin2\\pi f_ct$. Its filter collects noise in $2.4$ kHz only.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,4],yr:[0,0.75],xlabel:'v/\\sigma',ylabel:'\\sigma f_V(v)',xstep:1,yticksOverride:[0.2,0.4,0.6]}));
      a.area(u=>u*Math.exp(-u*u/2), 2, 4, {color:C.dec.err});
      a.curve(u=>u*Math.exp(-u*u/2), {color:C.mid, width:2.4, n:400});
      return a.svg(); }, 'Between stations an AM detector outputs the noise envelope $V_n=\\sqrt{n_I^2+n_Q^2}$, Rayleigh: $f_V(v)=\\frac{v}{\\sigma^2}e^{-v^2/2\\sigma^2}$. It passes $2\\sigma$ with probability $e^{-2}=0.135$.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,0.6],yr:[0,12],xlabel:'P_{m_n}',ylabel:'1/\\eta\\;(\\text{dB})',xstep:0.1,yticksOverride:[4,8]}));
      a.stem([[0.1,dB(11)],[0.2,dB(6)],[0.3,dB(1.3/0.3)],[0.5,dB(3)]], {color:C.h});
      return a.svg(); }, 'At $a=1$ an AM transmitter needs $1/\\eta=(1+P_{m_n})/P_{m_n}$ times the power of DSB-SC for the same output SNR: $4.8$ dB more for a tone, $10.4$ dB for speech.']
  ],
  notes:[
    {t:'note', kind:'def', head:'SSB', html:'SSB collects noise in $W$, half the band of DSB-SC, and reaches the same $(S/N)_b$.'},
    {t:'note', kind:'def', head:'Conventional AM', html:'The carrier carries no message, so only the fraction $\\eta$ of the received power counts.'},
    {t:'note', kind:'warn', head:'Threshold', html:'With no carrier, or a weak one, the envelope detector follows the noise. The message is then lost.'}
  ]});

/* ======================================================================
   5.3 Angle modulation
   ====================================================================== */
/* The received phasor of an angle-modulated wave plus noise. Frame 0: the
   carrier at angle phi and the noise phasor V_n at angle Phi_n added at its
   tip. Frame 1: the noise split along and across the carrier; only the part
   across it turns the phase. */
function figAngleRx(v){
  P.hOverride = null;
  const f = frameOf(v, 1);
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

/* The noise that reaches the phase detector. Frame 0: white noise N0/2 in
   the receiver band ||f|-fc|<Bc/2. Frame 1: its in-phase part n_I, N0 on
   |f|<Bc/2. Frame 2: the phase noise Y_n, N0/Ac^2 on |f|<Bc/2. */
function figAngleBand(v){
  const f = frameOf(v, 2);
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

/* The output noise PSD before the lowpass filter, in the band |f| < Bc/2
   (Bc/2 = 6 kHz here) with the filter band |f| < W = 2 kHz shaded.
   Frame 0: PM, flat at N0/Ac^2. Frame 1: FM, N0 f^2/Ac^2. The FM curve is
   drawn in units of N0/Ac^2 times kHz^2, scaled by 1/36 so both fit. */
function figFmPsd(v){
  const f = frameOf(v, 1);
  const a = P.Axes(SZ({xr:[-7,7],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:f ? 'S_{n_o}(f)\\;(36N_0/A_c^2)' : 'S_{n_o}(f)\\;(N_0/A_c^2)',xstep:2,yticksOverride:f ? [0.5,1] : [1]}));
  const g = f ? (u=>Math.abs(u) < 6 ? u*u/36 : 0) : (u=>Math.abs(u) < 6 ? 1 : 0);
  a.area(u=>Math.abs(u) < 2 ? g(u) : 0, -2, 2, {color:C.dec.out});
  a.curve(g, {color:f ? C.err : C.mid, width:2.4, n:1600});
  a.vline(-2, {color:C.h, dash:'6 4'}); a.vline(2, {color:C.h, dash:'6 4'});
  a.note(2.2, 1.18, 'W', {tex:true, anchor:'start', color:C.h, fs:15});
  a.note(6.2, 1.08, '\\tfrac{B_c}{2}', {tex:true, anchor:'start', color:C.muted, fs:14});
  return a.svg();
}

/* The FM output noise N0 f^2/Ac^2 for |f| < W, with a live W in kHz, in
   units of N0/Ac^2 times kHz^2. The shaded area is P_no = 2 N0 W^3/(3 Ac^2). */
function figFmPower(v){
  const W = v && v.W!=null ? v.W : 3;
  const a = P.Axes(SZ({xr:[-5.5,5.5],yr:[0,28],xlabel:'f\\;(\\text{kHz})',ylabel:'S_{n_o}(f)\\;(N_0/A_c^2\\cdot\\text{kHz}^2)',xstep:1,yticksOverride:[5,10,15,20,25]}));
  a.area(u=>Math.abs(u) < W ? u*u : 0, -W, W, {color:C.dec.err});
  a.curve(u=>Math.abs(u) < W ? u*u : NaN, {color:C.err, width:2.6, n:900});
  a.curve(u=>Math.abs(u) <= 5.5 ? u*u : NaN, {color:C.err, width:1.2, dash:'4 4', n:600});
  a.note(0, 22, '\\text{area}=\\tfrac{2}{3}W^3='+(2*W*W*W/3).toFixed(1), {tex:true, anchor:'middle', color:C.err, fs:15});
  return a.svg();
}

/* The SNR gain over baseband against the deviation ratio for a tone
   (P_mn = 0.5): FM 3 beta^2 P_mn, PM beta^2 P_mn, with DSB-SC and AM
   (a = 1) as flat lines. */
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

/* The gain of FM over baseband against the bandwidth ratio Omega = Bc/W
   for a tone: 3 P_mn (Omega/2 - 1)^2, with SSB at Omega = 1 and DSB-SC at
   Omega = 2 as points on the 0 dB line. */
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

/* The worked FM example. Part 0: the gain over baseband against beta for
   FM and PM with the tone, beta = 4 marked. Part 1: output SNR against the
   transmitter power for FM and PM, with the 50 dB target. */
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

/* 5.3. FM broadcast output noise rising with f^2; narrowband two-way radio
   against broadcast FM; the bandwidth ratio of each system; FM broadcast
   against AM at the same received power. */
const REAL_FM = realGallery({ id:'m5-real-fm', nav:'Noise in angle modulation around us',
  title:'Noise in angle modulation around us', eyebrow:'Module 6 · Angle modulation',
  objective:'Recognise the f-squared output noise of FM, the gain of wideband FM and its bandwidth cost in everyday radio.',
  keywords:'examples fm broadcast 75 khz deviation 15 khz beta 5 output noise f squared two-way radio narrowband fm bandwidth ratio gain over am',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[0,15],yr:[-40,5],xlabel:'f\\;(\\text{kHz})',ylabel:'10\\log_{10}(f/W)^2\\;(\\text{dB})',xstep:3,ystep:10}));
      a.curve(f=>f < 0.3 ? NaN : dB(f*f/225), {color:C.err, width:2.4, n:300});
      return a.svg(); }, 'FM radio has $W=15$ kHz. Its output noise $N_0f^2/A_c^2$ is $34$ dB lower at $0.3$ kHz than at $15$ kHz, so the hiss sits in the treble.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,6],yr:[-10,15],xlabel:'\\beta',ylabel:'3\\beta^2P_{m_n}\\;(\\text{dB})',xstep:1,ystep:5}));
      a.curve(b=>b < 0.3 ? NaN : dB(0.3*b*b), {color:C.out, width:2.4, n:300});
      a.point(2.5/3, dB(0.3*25/36), {color:C.err, r:5}); a.point(5, dB(7.5), {color:C.out, r:5});
      return a.svg(); }, 'Speech ($P_{m_n}=0.1$) on two-way radio uses $\\Delta f=2.5$ kHz, $W=3$ kHz, $\\beta=0.83$: a loss of $6.8$ dB (red). Broadcast FM, $\\beta=5$, gains $8.8$ dB.'],
    [()=>{ const a=P.Axes(EXO({xr:[0.4,4.6],yr:[0,14],xlabel:'\\text{system}',ylabel:'\\Omega=B_T/W',xticksOverride:[1,2,3,4],xtickfmt:v=>['','SSB','AM','radio','FM'][v]||'',yticksOverride:[4,8,12]}));
      a.stem([[1,1],[2,2],[3,11/3],[4,12]], {color:C.h});
      return a.svg(); }, 'Bandwidth over message bandwidth: SSB $1$, AM $2$, two-way FM $2(0.83+1)=3.7$, broadcast FM $2(5+1)=12$. FM buys its gain with $\\Omega$.'],
    [()=>{ const a=P.Axes(EXO({xr:[20,50],yr:[0,70],xlabel:'(S/N)_b\\;(\\text{dB})',ylabel:'(S/N)_o\\;(\\text{dB})',xstep:10,ystep:20}));
      a.curve(x=>x + dB(37.5), {color:C.out, width:2.4, n:100});
      a.curve(x=>x + dB(1/3), {color:C.h, width:2.4, dash:'7 5', n:100});
      return a.svg(); }, 'A tone at the same received power: FM with $\\beta=5$ gives $(S/N)_o=37.5(S/N)_b$, AM with $a=1$ gives $\\tfrac13(S/N)_b$. FM is $20.5$ dB ahead.']
  ],
  notes:[
    {t:'note', kind:'def', head:'FM noise', html:'The discriminator differentiates the phase noise, so the output noise grows as $f^2$ across the message band.'},
    {t:'note', kind:'def', head:'Gain', html:'Above threshold, FM gives $3\\beta_f^2P_{m_n}(S/N)_b$ and PM gives $\\beta_p^2P_{m_n}(S/N)_b$.'},
    {t:'note', kind:'warn', head:'Cost', html:'The gain needs bandwidth $2(\\beta+1)W$. Narrowband FM, $\\beta<1$, can be worse than baseband.'}
  ]});

/* ======================================================================
   5.4 Threshold and pre-emphasis
   ====================================================================== */
/* Output SNR against baseband SNR, both in dB, for a tone with beta = 3 and
   beta = 6. Each line is solid above its threshold 20(beta+1) and dotted
   below it, where the formula no longer holds. */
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

/* The output SNR at threshold, 60 beta^2 (beta+1) P_mn, in dB against beta
   for a tone (P_mn = 0.5), with beta = 4 marked. */
function figThreshDesign(){
  const a = P.Axes(SZ({xr:[0,8],yr:[10,50],xlabel:'\\beta',ylabel:'(S/N)_{o,\\text{th}}\\;(\\text{dB})',xstep:1,ystep:10}));
  a.curve(b=>b < 0.4 ? NaN : dB(30*b*b*(b+1)), {color:C.out, width:2.6, n:300});
  a.point(4, dB(2400), {color:C.err, r:5});
  a.note(3.8, dB(2400) + 2.2, '33.8\\ \\text{dB}', {tex:true, anchor:'end', color:C.err, fs:14});
  return a.svg();
}

/* The worked threshold example, a message with P_mn = 0.25. Part 0: output
   SNR at threshold, 15 beta^2 (beta+1), against beta with the 40 dB target
   and the bandwidth limit beta = 6. Part 1: transmitter power against beta,
   20 (beta+1) above threshold, 10^4/(0.75 beta^2) where the target needs
   more than the threshold. */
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

/* Pre-emphasis in three frames, frequency in kHz up to W = 15 kHz, with
   f0 = 2.122 kHz (75 us). Frame 0: FM output noise f^2 against a message
   spectrum that falls with f. Frame 1: |H_p|^2 = 1 + f^2/f0^2 and
   |H_d|^2 = 1/(1 + f^2/f0^2) in dB. Frame 2: the noise after de-emphasis,
   f^2/(1 + f^2/f0^2), against f^2. */
function figPreemph(v){
  const f = frameOf(v, 2), f0 = 1e3/(TAU*75);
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

/* The noise reduction of de-emphasis, (W/f0)^3/(3[W/f0 - arctan(W/f0)]),
   in dB against W/f0, with 75 us and 50 us at W = 15 kHz marked. */
const preGain = x => x*x*x/(3*(x - Math.atan(x)));
function figPreGain(){
  const a = P.Axes(SZ({xr:[0,8],yr:[0,16],xlabel:'W/f_0',ylabel:'\\text{noise reduction}\\;(\\text{dB})',xstep:1,ystep:4}));
  a.curve(x=>x < 0.05 ? NaN : dB(preGain(x)), {color:C.out, width:2.6, n:300});
  const x75 = 15e3*TAU*75e-6, x50 = 15e3*TAU*50e-6;
  a.point(x75, dB(preGain(x75)), {color:C.err, r:5}); a.point(x50, dB(preGain(x50)), {color:C.h, r:5});
  a.note(x75 - 0.15, dB(preGain(x75)) + 1.4, '75\\ \\mu\\text{s}', {tex:true, anchor:'end', color:C.err, fs:14});
  a.note(x50 + 0.15, dB(preGain(x50)) - 1.6, '50\\ \\mu\\text{s}', {tex:true, anchor:'start', color:C.h, fs:14});
  return a.svg();
}

/* The worked pre-emphasis example, 50 us and W = 15 kHz. Part 0: the FM
   output noise with and without de-emphasis, relative. Part 1: the output
   SNR budget as stems: baseband 25 dB, FM gain 13.8 dB, de-emphasis 10.2 dB. */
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

/* 5.4. Pre-emphasis curves of FM broadcast; the clicks of FM below
   threshold; the threshold for each index; the de-emphasis gain at the two
   broadcast time constants. */
const REAL_PRE = realGallery({ id:'m5-real-pre', nav:'Threshold and pre-emphasis around us',
  title:'Threshold and pre-emphasis around us', eyebrow:'Module 6 · Threshold and pre-emphasis',
  objective:'Recognise the pre-emphasis of FM broadcasting, the clicks of a receiver below threshold and the threshold of each modulation index.',
  keywords:'examples fm broadcast pre-emphasis 75 us 50 us de-emphasis clicks threshold weak station 20 beta plus 1 noise reduction',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[0,15],yr:[0,20],xlabel:'f\\;(\\text{kHz})',ylabel:'|H_p(f)|^2\\;(\\text{dB})',xstep:3,ystep:5}));
      a.curve(x=>dB(1 + Math.pow(x*TAU*75e-3, 2)), {color:C.h, width:2.4, n:300});
      a.curve(x=>dB(1 + Math.pow(x*TAU*50e-3, 2)), {color:C.h, width:2.2, dash:'7 5', n:300});
      return a.svg(); }, 'FM stations boost the treble with $|H_p|^2=1+(2\\pi f\\tau)^2$: $\\tau=75$ $\\mu$s in the Americas (solid), $50$ $\\mu$s in Europe (dashed). At $15$ kHz: $17.1$ and $13.7$ dB.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,10],yr:[0,3.2],xlabel:'t\\;(\\text{ms})',ylabel:'y(t)\\;(\\text{relative})',xstep:2,yticksOverride:[]}));
      const n = smoothNoise('click', 541, 30, 3);
      a.curve(t=>1.6 + 0.18*n(t) + 1.3*Math.exp(-Math.pow((t - 3.1)/0.06, 2)) - 1.3*Math.exp(-Math.pow((t - 7.4)/0.06, 2)), {color:C.out, width:1.8, n:1500});
      return a.svg(); }, 'A weak FM station sounds of clicks. Each time the noise phasor circles the origin, the phase jumps by $2\\pi$ and the discriminator puts out a spike.'],
    [()=>{ const a=P.Axes(EXO({xr:[0.4,6.6],yr:[0,24],xlabel:'\\beta',ylabel:'(S/N)_{b,\\text{th}}\\;(\\text{dB})',xstep:1,yticksOverride:[8,16]}));
      a.stem([1,2,3,4,5,6].map(b=>[b, dB(20*(b + 1))]), {color:C.err});
      return a.svg(); }, 'The threshold $(S/N)_{b,\\text{th}}=20(\\beta+1)$ rises slowly with the index: $16.0$ dB at $\\beta=1$, $20.8$ dB at $\\beta=5$, the broadcast value.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,8],yr:[0,16],xlabel:'W/f_0',ylabel:'\\text{reduction}\\;(\\text{dB})',xstep:2,ystep:4}));
      a.curve(x=>x < 0.05 ? NaN : dB(preGain(x)), {color:C.out, width:2.4, n:300});
      const x75 = 15e3*TAU*75e-6; a.point(x75, dB(preGain(x75)), {color:C.err, r:5});
      return a.svg(); }, 'De-emphasis cuts the output noise by $\\frac{(W/f_0)^3}{3[W/f_0-\\arctan(W/f_0)]}$. Broadcast FM, $W/f_0=7.07$, gains $13.2$ dB (red).']
  ],
  notes:[
    {t:'note', kind:'def', head:'Pre-emphasis', html:'The transmitter lifts the high frequencies and the receiver lowers them again. The message is unchanged and the treble noise falls.'},
    {t:'note', kind:'def', head:'Threshold', html:'Below $(S/N)_b=20(\\beta+1)$, clicks appear and the output SNR collapses.'},
    {t:'note', kind:'warn', head:'Design', html:'A larger $\\beta$ gives more gain but raises the threshold. The best design sits just above it.'}
  ]});

/* ======================================================================
   5.5 Comparison
   ====================================================================== */
/* The transmission bandwidth over W of each system as stems: SSB 1,
   DSB-SC 2, AM 2, FM with beta = 2 and beta = 5. */
function figCmpBw(){
  const a = P.Axes(SZ({xr:[0.4,5.6],yr:[0,14],xlabel:'\\text{system}',ylabel:'B_T/W',
    xticksOverride:[1,2,3,4,5], xtickfmt:v=>['','SSB','DSB-SC','AM','FM 2','FM 5'][v]||'', yticksOverride:[2,4,6,8,10,12]}));
  a.stem([[1,1]], {color:C.out}); a.stem([[2,2],[3,2]], {color:C.in}); a.stem([[4,6],[5,12]], {color:C.mid});
  a.note(4, 7.2, '2(\\beta+1)', {tex:true, anchor:'middle', color:C.mid, fs:14});
  return a.svg();
}

/* Output SNR against baseband SNR for a tone: DSB-SC and SSB on the 0 dB
   line, AM with a = 1 at -4.8 dB, FM with beta = 2 and beta = 5, each solid
   above its threshold and dotted below it. */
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
  a.note(39, -2, '\\text{AM}', {tex:true, anchor:'end', color:C.h, fs:13});
  a.note(1, 46, '\\beta=2', {tex:true, anchor:'start', color:C.mid, fs:13});
  a.note(1, 54, '\\beta=5', {tex:true, anchor:'start', color:C.out, fs:13});
  return a.svg();
}

/* The three detectors as block diagrams: an envelope detector, a coherent
   detector with its carrier recovery, a limiter and discriminator. */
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

/* The worked comparison. Part 0: the three output SNRs as stems in dB.
   Part 1: the FM output SNR against beta at (S/N)_b = 3125, solid above
   threshold, with the bandwidth limit beta = 6.5. */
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

/* 5.5. Channel widths of broadcast systems; transmitter power for the same
   output SNR; AM against FM across the threshold; bandwidth efficiency. */
const REAL_CMP = realGallery({ id:'m5-real-cmp', nav:'Comparing systems around us',
  title:'Comparing systems around us', eyebrow:'Module 6 · Comparison',
  objective:'Compare the bandwidth, the power and the threshold behaviour of SSB, AM and FM as used in everyday radio.',
  keywords:'examples comparison channel width am 10 khz fm 200 khz ssb 2.4 khz transmitter power speech threshold crossover bandwidth efficiency',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[0.4,3.6],yr:[0,220],xlabel:'\\text{service}',ylabel:'B_T\\;(\\text{kHz})',xticksOverride:[1,2,3],xtickfmt:v=>['','SSB voice','AM radio','FM radio'][v]||'',yticksOverride:[100,200]}));
      a.stem([[1,2.4],[2,10],[3,180]], {color:C.h});
      return a.svg(); }, 'Bandwidth in use: SSB voice $2.4$ kHz, AM radio $2W=10$ kHz, FM radio $2(\\beta+1)W=2(6)(15)=180$ kHz inside its $200$ kHz channel.'],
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
      return a.svg(); }, 'Bandwidth efficiency $W/B_T$: SSB $1$, DSB-SC and AM $0.5$, FM with $\\beta=5$ only $1/12=0.083$. FM spends bandwidth to save power.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Bandwidth', html:'SSB is the most frugal. FM uses $2(\\beta+1)$ times the message bandwidth.'},
    {t:'note', kind:'def', head:'Power', html:'Above threshold and with $3\\beta_f^2P_{m_n}>1$, FM needs the least power and AM the most.'},
    {t:'note', kind:'warn', head:'Simplicity', html:'AM has the simplest receiver, an envelope detector. That is why broadcast AM keeps its carrier.'}
  ]});

/* ======================================================================
   5.6 Thermal noise, noise figure, loss and repeaters
   ====================================================================== */
const KB = 1.380649e-23, HP = 6.62607015e-34;
/* The thermal noise PSD over its low-frequency value, x/(e^x - 1) with
   x = h f/(k T), against f on a log axis from 1 GHz to 100 THz, at 290 K
   (solid) and 30 K (dashed). */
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

/* |H(f)|^2 of an RC lowpass filter, 1/(1 + (f/f3)^2), against f/f3, and
   the rectangle of the same area and height, width B_neq = pi f3/2. */
function figNoiseBw(){
  const a = P.Axes(SZ({xr:[-5,5],yr:[0,1.3],xlabel:'f/f_3',ylabel:'|H(f)|^2',xstep:1,yticksOverride:[0.5,1]}));
  const B = Math.PI/2;
  a.area(u=>Math.abs(u) < B ? 1 : 0, -5, 5, {color:C.dec.mid});
  a.curve(u=>Math.abs(u) < B ? 1 : 0, {color:C.mid, width:2, dash:'6 4', n:1600});
  a.curve(u=>1/(1 + u*u), {color:C.h, width:2.6, n:600});
  a.note(B + 0.12, 1.1, 'B_{\\text{neq}}=\\tfrac{\\pi}{2}f_3', {tex:true, anchor:'start', color:C.mid, fs:15});
  return a.svg();
}

/* An amplifier fed by a source at temperature T: the input noise kTB, the
   gain G, the internal noise referred to the input as k T_e B. */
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

/* (S/N)_o/(S/N)_i in dB against T_e for a source at T0 = 290 K: -10 log10 F,
   with T_e = 290 K (F = 2, -3 dB) marked. */
function figNoiseFig(){
  const a = P.Axes(SZ({xr:[0,1200],yr:[-8,0.5],xlabel:'T_e\\;(\\text{K})',ylabel:'(S/N)_o/(S/N)_i\\;(\\text{dB})',xstep:300,yticksOverride:[-6,-4,-2]}));
  a.curve(t=>-dB(1 + t/290), {color:C.err, width:2.6, n:300});
  a.point(290, -dB(2), {color:C.err, r:5});
  a.note(320, -dB(2) + 0.7, 'F=2,\\ 3\\ \\text{dB}', {tex:true, anchor:'start', color:C.err, fs:14});
  return a.svg();
}

/* A cascade of three stages, in frames. Frame 0: the chain with its gains
   and noise figures. Frame 1: the share of each stage in F - 1 as stems,
   for the worked example in the order LNA, mixer, IF amplifier. */
function figFriis(v){
  const f = frameOf(v, 0);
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

/* The worked cascade. Part 0: F in dB for the two orders as stems.
   Part 1: the system noise temperature T_e = 290 (F - 1) for both. */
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

/* Loss in dB against distance: a cable of 3 dB/km grows linearly, free
   space at 2 MHz grows as 20 log10 d. */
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

/* A lossy line followed by an amplifier that makes up its loss, and the
   same chain repeated K times. */
function figLossyLine(v){
  P.hOverride = null;
  const f = frameOf(v, 0);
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

/* Received SNR in dB against the number of segments K for the worked
   repeater example: P_T fixed at 318 pW, total loss 360 dB split into K
   equal segments, F_a = 6 dB. One segment gives a hopeless value; 20 give
   35 dB. */
function figRepK(){
  const PT = 3.177e-10, N0B = 4e-21*5e3, Fa = Math.pow(10, 0.6);
  const snr = K => dB(PT/((K*Math.pow(10, 36/K)*Fa - (K - 1))*N0B));
  const a = P.Axes(SZ({xr:[5,40],yr:[-20,45],xlabel:'K',ylabel:'(S/N)_o\\;(\\text{dB})',xstep:5,ystep:15}));
  a.curve(K=>snr(K), {color:C.out, width:2.6, n:400});
  a.point(20, snr(20), {color:C.err, r:5});
  a.note(21, snr(20) + 5, '35\\ \\text{dB at }K=20', {tex:true, anchor:'start', color:C.err, fs:14});
  return a.svg();
}

/* The repeater example. Part 0: the loss of one segment and of the whole
   line in dB as stems. Part 1: the transmitter power in dBW, single link
   against 20 repeaters. */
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

/* 5.6. Antenna noise temperature; coaxial cable loss per kilometre at a few
   frequencies; a satellite downlink free-space loss; repeater spacing on a
   long cable. */
const REAL_LOSS = realGallery({ id:'m5-real-loss', nav:'Noise and loss around us',
  title:'Noise and loss around us', eyebrow:'Module 6 · Noise figure and loss',
  objective:'Recognise thermal noise, noise figure, transmission loss and repeaters in everyday receivers and links.',
  keywords:'examples thermal noise kt minus 174 dbm per hz receiver noise floor bandwidth noise figure free space loss satellite 36000 km repeaters cable',
  figs:[
    [()=>{ const a=P.Axes(EXO({xr:[3,8],yr:[-140,-90],xlabel:'B\\;(\\text{Hz})',ylabel:'kT_0B\\;(\\text{dBm})',xstep:1,xtickfmt:P.decade,ystep:10}));
      a.curve(u=>-174 + 10*u, {color:C.mid, width:2.4, n:100});
      a.point(Math.log10(2e5), -174 + 10*Math.log10(2e5), {color:C.err, r:5});
      return a.svg(); }, 'At $290$ K, $kT_0=4\\times10^{-21}$ W/Hz, or $-174$ dBm/Hz. An FM receiver of $B=200$ kHz starts from a noise floor of $-121$ dBm (red).'],
    [()=>{ const a=P.Axes(EXO({xr:[0.4,3.6],yr:[0,10],xlabel:'\\text{receiver}',ylabel:'F\\;(\\text{dB})',xticksOverride:[1,2,3],xtickfmt:v=>['','LNA','phone','TV tuner'][v]||'',yticksOverride:[2,4,6,8]}));
      a.stem([[1,0.8],[2,6],[3,8]], {color:C.h});
      return a.svg(); }, 'Typical noise figures: a satellite low-noise amplifier $0.8$ dB ($T_e=59$ K), a phone receiver $6$ dB, a TV tuner $8$ dB. $T_e=(F-1)T_0$.'],
    [()=>{ const a=P.Axes(EXO({xr:[2,5],yr:[160,220],xlabel:'d\\;(\\text{km})',ylabel:'L\\;(\\text{dB})',xstep:1,xtickfmt:P.decade,ystep:20}));
      a.curve(u=>20*Math.log10(4*Math.PI*Math.pow(10,u)*1e3/0.025), {color:C.mid, width:2.4, n:100});
      a.point(Math.log10(36000), 20*Math.log10(4*Math.PI*36e6/0.025), {color:C.err, r:5});
      return a.svg(); }, 'A satellite at $36000$ km sends at $12$ GHz, $\\lambda=2.5$ cm. Free space loses $L=(4\\pi d/\\lambda)^2$, about $205$ dB (red), and $6$ dB more each time $d$ doubles.'],
    [()=>{ const a=P.Axes(EXO({xr:[0,10],yr:[0,40],xlabel:'\\text{repeater}',ylabel:'P\\;(\\text{dBm})',xstep:2,ystep:10}));
      a.curve(x=>{ const r = x - Math.floor(x); return 30 - 20*r; }, {color:C.h, width:2.2, n:1000});
      return a.svg(); }, 'On a long cable each repeater restores what one span lost. With $20$ dB a span, the level saws between $30$ and $10$ dBm, and the noise grows by about $K$, not $L^K$.']
  ],
  notes:[
    {t:'note', kind:'def', head:'Thermal noise', html:'A resistor at temperature $T$ delivers $kT/2$ W/Hz to a matched load, so $N_0=kT$.'},
    {t:'note', kind:'def', head:'Noise figure', html:'$F=1+T_e/T_0$. In a cascade, the first stage counts most.'},
    {t:'note', kind:'warn', head:'Loss', html:'Loss in dB adds along a line. Repeaters turn the factor $L^K$ into $KL$.'}
  ]});

/* ======================================================================
   5.7 Summary
   ====================================================================== */
/* The SNR chain of an analog link: transmitter, channel loss, receiver
   noise, demodulator gain. */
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

/* Glyphs for the recall deck and the projects, drawn for the dark card. */
const G5 = (()=>{
  const sv = b => `<svg viewBox="0 0 92 44">${b}</svg>`;
  const ln = (d,c,w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w||2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const AX='rgba(239,231,216,.30)', CY='#4FBECE', GR='#82C27B', RD='#E8785F', VI='#AC99DC', AM='#E5B255';
  const curve = (f, col, w, n) => ln('M'+[...Array((n||88)+1)].map((_,k)=>(2+88*k/(n||88)).toFixed(1)+','+f(k/(n||88)).toFixed(1)).join('L'), col, w||1.6);
  return {
    base:   sv(ln('M1 38 H91',AX,1)+ln('M26 38 V12 H66 V38',AM,1.4)+ln('M4 30 H88',VI,1.2)),
    dsb:    sv(ln('M1 38 H91',AX,1)+ln('M10 38 L28 14 L46 38 L64 14 L82 38',CY,1.8)),
    ssb:    sv(ln('M1 38 H91',AX,1)+ln('M46 38 L64 14 L82 38',CY,1.8)+ln('M46 38 V30 H82 V38',VI,1.1)),
    am:     sv(ln('M1 38 H91',AX,1)+ln('M46 38 V6 M42 11 L46 5 L50 11',AM,1.8)+ln('M18 38 L44 26 M48 26 L74 38',CY,1.6)),
    env:    sv(curve(u=>22-12*(1+0.5*Math.cos(2*Math.PI*u))*Math.cos(2*Math.PI*18*u)/1.5,CY,1)+curve(u=>22-12*(1+0.5*Math.cos(2*Math.PI*u))/1.5,GR,2)),
    phase:  sv(ln('M8 36 L70 14',CY,2)+ln('M70 14 L80 4',VI,1.8)+ln('M8 36 L80 4',GR,1.2)),
    fmpsd:  sv(ln('M1 38 H91',AX,1)+curve(u=>38-32*Math.pow(2*u-1,2),RD,1.8)+ln('M34 38 V30 M58 38 V30',AM,1.2)),
    gain:   sv(ln('M1 38 H91',AX,1)+curve(u=>38-34*Math.sqrt(u),GR,2)+curve(u=>38-34*Math.sqrt(u)*0.6,VI,1.4)),
    thresh: sv(ln('M40 38 L88 8',GR,2)+ln('M4 36 L40 34',GR,1)+ln('M40 4 V40',RD,1.2)),
    pre:    sv(ln('M1 38 H91',AX,1)+curve(u=>38-30*u*u/(1+12*u*u)*12/1.6,GR,2)+curve(u=>38-30*u*u,RD,1.2)),
    friis:  sv(`<rect x="6" y="14" width="20" height="16" fill="none" stroke="${AM}" stroke-width="1.6"/><rect x="36" y="14" width="20" height="16" fill="none" stroke="${AM}" stroke-width="1.6"/><rect x="66" y="14" width="20" height="16" fill="none" stroke="${AM}" stroke-width="1.6"/>`+ln('M26 22 H36 M56 22 H66',AX,1.4)),
    rep:    sv(ln('M2 8 L20 34 V8 L38 34 V8 L56 34 V8 L74 34 V8 L90 30',AM,1.6)),
    radio:  sv(`<rect x="14" y="12" width="64" height="26" rx="4" fill="none" stroke="${CY}" stroke-width="1.6"/>`+ln('M24 12 L60 2',AX,1.2)+`<circle cx="62" cy="25" r="6" fill="none" stroke="${GR}" stroke-width="1.6"/>`)
  };
})();

/* ======================================================================
   Scenes
   ====================================================================== */
const SC = [

/* ---------------------------------------------------------------- 5.0 ---- */
{ id:'m5-open', module:'M5', nav:'Module 6 opening', title:'Effect of Noise on Analog Communication Systems',
  objective:'Measure every analog system by the signal-to-noise ratio at its demodulator output.',
  keywords:'module 6 overview noise analog systems signal to noise ratio baseband dsb ssb am fm pm threshold pre-emphasis noise figure repeaters',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · Effect of noise on analog systems'},
  {t:'title', level:1, text:'Effect of Noise on Analog Communication Systems'},
  {t:'lede', text:'Every receiver adds noise to the message it recovers. The output signal-to-noise ratio says how much, and it ranks the systems.'},
  {t:'cols', ratio:'c-6-6', vcenter:true, left:[
    {t:'stack', style:'--ts:1.6;gap:34px', items:[
      {t:'note', kind:'warn', head:'Result 1', html:'<span style="color:var(--graphite)">DSB-SC and SSB reach the baseband ratio $(S/N)_b=P_R/(N_0W)$. Conventional AM falls short of it by the efficiency $\\eta$.</span>'},
      {t:'note', kind:'warn', head:'Result 2', html:'<span style="color:var(--graphite)">FM gives $3\\beta_f^2P_{m_n}(S/N)_b$ above a threshold. Bandwidth buys signal-to-noise ratio, and a noisy receiver divides it by its noise figure.</span>'}
    ]}
  ], right:[
    {t:'grid', cols:1, gap:'10px', items:[
      [{t:'fig', svg:figOpenWave}],
      [{t:'fig', svg:figOpenNoise}],
      [{t:'fig', svg:figOpenSnr}]
    ]}
  ]}
]},

/* ---------------------------------------------------------------- 5.1 ---- */
{ id:'m5-model', module:'M5', nav:'The receiver and its noise', title:'The receiver and its noise',
  objective:'Set up the receiver model of this module and define the output signal-to-noise ratio.',
  keywords:'receiver model noise limiting filter bandpass noise in phase quadrature demodulator lowpass output signal to noise ratio received power',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Baseband and DSB-SC'},
  {t:'title', text:'The Receiver and Its Noise'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figRx,
      caption:'White noise $n_w(t)$ joins the received signal $u(t)$. The bandpass filter keeps the band of $u(t)$, so it passes $u(t)$ whole and leaves bandpass noise $n(t)$.'}
  ], right:[
    {t:'eq', label:'Received signal', tex:'r(t)=u(t)+n_I(t)\\cos 2\\pi f_ct-n_Q(t)\\sin 2\\pi f_ct',
      note:'Module 5 split the filtered noise into lowpass parts $n_I(t)$ and $n_Q(t)$. Each has the power $P_n$ of $n(t)$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Output signal-to-noise ratio', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_o=\\frac{P_o}{P_{n_o}}',
        note:'$P_o$ is the power of the message part of $y(t)$ and $P_{n_o}$ the power of its noise part. The ratio is defined only when the two parts add.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'The bandpass filter has width $B_T=20$ kHz and the noise density is $N_0/2$.<div class="nsep"></div>What is the noise power $P_n$ at its output?',
        ask:{key:'m5-model', choices:['$10^4N_0$','$2\\times10^4N_0$','$4\\times10^4N_0$'], answer:1,
          why:'Two bands of width $B_T$ at height $N_0/2$ give $2\\cdot\\tfrac{N_0}{2}\\cdot B_T=N_0B_T=2\\times10^4N_0$.'}}]}
  ]}
]},

{ id:'m5-baseband', module:'M5', nav:'Noise in a baseband system', title:'Noise in a baseband system',
  objective:'Derive the noise power and the signal-to-noise ratio of a baseband system, the reference for every modulated system.',
  keywords:'baseband system no carrier ideal lowpass filter bandwidth w noise power n0 w signal to noise ratio received power reference',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Baseband and DSB-SC'},
  {t:'title', text:'Noise in a Baseband System'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figBase,
      live:{controls:[{k:'W', label:'Filter width $W$, kHz', min:2, max:8, step:1, v:4, show:v=>'$'+v+'$'}]},
      caption:'A message of width $4$ kHz (cyan) and white noise of density $N_0/2$ (dashed). Move $W$: the shaded noise area $N_0W$ grows with the filter, and past $4$ kHz no signal is gained.'}
  ], right:[
    {t:'eq', label:'Step 1 · Noise power after the lowpass filter', tex:'P_{n_o}=\\int_{-W}^{W}\\frac{N_0}{2}\\,df=\\frac{N_0}{2}\\cdot 2W=N_0W',
      note:'A baseband system has no carrier. The receiver is an ideal lowpass filter of width $W$, which passes the message and limits the noise.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Key result · Baseband SNR', result:true, tex:'\\Bigl(\\frac{S}{N}\\Bigr)_b=\\frac{P_R}{N_0W}',
        note:'The filter passes the message whole, so the output signal power is the received power $P_R$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A baseband system doubles its filter width $W$. The received power stays the same.<div class="nsep"></div>How does $(S/N)_b$ change?',
        ask:{key:'m5-baseband', choices:['$-3$ dB','$0$ dB','$+3$ dB'], answer:0,
          why:'$N_0W$ doubles and $P_R$ stays, so the ratio halves: $10\\log_{10}0.5=-3$ dB.'}}]}
  ]}
]},

{ id:'m5-ex-base', module:'M5', nav:'Worked example · a baseband link (1/2)', title:'Worked example: a baseband link (1/2)',
  objective:'Find the received power and the baseband signal-to-noise ratio of a link from its transmitter power and its attenuation.',
  keywords:'worked example baseband link transmitter power attenuation 100 db received power noise power n0 w snr decibels',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: A Baseband Link (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExBase(0),
      caption:'The noise density $N_0/2=10^{-14}$ W/Hz over the filter band $|f|<4$ kHz. Its shaded area is the output noise power, $8\\times10^{-11}$ W.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A baseband system of width $W=4$ kHz has $N_0=2\\times10^{-14}$ W/Hz. The transmitter sends $P_T=200$ W, and the channel attenuates the power by $100$ dB.<div class="nsep"></div>Find $(S/N)_b$, then the $P_T$ for $30$ dB. What is $P_R$?',
      ask:{key:'m5-ex-base', choices:['$2\\times10^{-8}$ W','$2\\times10^{-10}$ W','$2$ W'], answer:0,
        why:'$100$ dB is a factor $10^{10}$, so $P_R=200/10^{10}=2\\times10^{-8}$ W.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Received power and noise power', tex:'\\begin{aligned}P_R&=P_T\\cdot10^{-100/10}=200\\times10^{-10}=2\\times10^{-8}\\ \\text{W}\\\\N_0W&=2\\times10^{-14}\\times4\\times10^{3}=8\\times10^{-11}\\ \\text{W}\\end{aligned}',
        note:'An attenuation of $L$ dB divides the power by $10^{L/10}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Baseband SNR', tex:'\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_b&=\\frac{2\\times10^{-8}}{8\\times10^{-11}}=250\\\\10\\log_{10}250&=24.0\\ \\text{dB}\\end{aligned}',
        note:'The ratio of two powers in watts has no unit. In decibels it is $10\\log_{10}$ of that ratio.'}]}
  ]}
]},

{ id:'m5-ex-base-b', module:'M5', nav:'Worked example · a baseband link (2/2)', title:'Worked example: a baseband link (2/2)',
  objective:'Find the transmitter power a baseband link needs for a target signal-to-noise ratio, in watts and in decibels.',
  keywords:'worked example baseband link required transmitter power 30 db target dbw decibel budget common error n0 over 2',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: A Baseband Link (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExBase(1),
      caption:'$(S/N)_b$ in dB rises $10$ dB for each factor of $10$ in $P_T$. The link reaches $30$ dB at $P_T=800$ W (red).'}
  ], right:[
    {t:'eq', label:'Step 3 · Received power for 30 dB', tex:'\\begin{aligned}P_R&=10^{30/10}\\,N_0W=10^{3}\\times8\\times10^{-11}\\\\&=8\\times10^{-8}\\ \\text{W}\\end{aligned}',
      note:'Solve $(S/N)_b=P_R/(N_0W)$ for $P_R$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Transmitter power', tex:'\\begin{aligned}P_T&=P_R\\cdot10^{100/10}=8\\times10^{-8}\\times10^{10}=800\\ \\text{W}\\\\P_T\\big|_{\\text{dBW}}&=30+10\\log_{10}(8\\times10^{-11})+100=29.0\\ \\text{dBW}\\end{aligned}',
        note:'The decibel route adds the target, the noise power in dBW and the attenuation. Both routes give $800$ W.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Use $N_0W$, not $\\tfrac{N_0}{2}W$, for the noise power. The one-sided area gives $500$ and $P_T=400$ W, a $3$ dB error.'}]}
  ]}
]},

{ id:'m5-dsb-rx', module:'M5', nav:'The DSB-SC receiver with noise', title:'The DSB-SC receiver with noise',
  objective:'Derive the output of a coherent DSB-SC demodulator when the received signal carries bandpass noise.',
  keywords:'dsb-sc demodulator coherent local carrier phase mixer product to sum lowpass filter in phase noise quadrature noise output',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Baseband and DSB-SC'},
  {t:'title', text:'The DSB-SC Receiver with Noise'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figDsbRx,
      caption:'The coherent receiver multiplies $r(t)$ by a local carrier with phase error $\\phi$ and keeps the band $|f|<W$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Multiply by the local carrier', tex:'\\begin{aligned}r(t)\\cos(2\\pi f_ct+\\phi)&=\\tfrac12A_cm(t)\\bigl[\\cos\\phi+\\cos(4\\pi f_ct+\\phi)\\bigr]\\\\&+\\tfrac12n_I(t)\\bigl[\\cos\\phi+\\cos(4\\pi f_ct+\\phi)\\bigr]\\\\&+\\tfrac12n_Q(t)\\bigl[\\sin\\phi-\\sin(4\\pi f_ct+\\phi)\\bigr]\\end{aligned}',
      note:'Use $\\cos a\\cos b=\\tfrac12[\\cos(a-b)+\\cos(a+b)]$ and $-\\sin a\\cos b=\\tfrac12[\\sin(b-a)-\\sin(a+b)]$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Keep the band below W', tex:'y(t)=\\tfrac12A_cm(t)\\cos\\phi+\\tfrac12\\bigl[n_I(t)\\cos\\phi+n_Q(t)\\sin\\phi\\bigr]',
        note:'The lowpass filter removes every term at $2f_c$. The message and both noise parts lie in $|f|<W$ and pass.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · A coherent receiver', tex:'\\phi=0:\\qquad y(t)=\\tfrac12\\bigl[A_cm(t)+n_I(t)\\bigr]',
        note:'A phase-locked loop gives $\\phi=0$. The signal and the noise then add, and only $n_I$ reaches the output.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The local carrier is $60^\\circ$ off, $\\phi=\\pi/3$.<div class="nsep"></div>By what factor does the output signal power fall?',
        ask:{key:'m5-dsb-rx', choices:['$\\tfrac12$','$\\tfrac14$','$\\tfrac34$'], answer:1,
          why:'The amplitude carries $\\cos\\phi=\\tfrac12$, so the power carries $\\cos^2\\phi=\\tfrac14$.'}}]}
  ]}
]},

{ id:'m5-dsb-snr', module:'M5', nav:'Output SNR of DSB-SC (1/2)', title:'Output SNR of DSB-SC (1/2)',
  objective:'Derive the output signal-to-noise ratio of coherent DSB-SC and compare it with the baseband system.',
  keywords:'dsb-sc output snr signal power noise power bandpass noise 2 w n0 in phase power quarter received power equal to baseband',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 6 · Baseband and DSB-SC'},
  {t:'title', text:'Output SNR of DSB-SC (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$S_n(f)$','$S_{n_I}(f)$','$S_{n_o}(f)$']}, svg:figDsbNoise,
      caption:'The filter leaves $N_0/2$ on $\\bigl||f|-f_c\\bigr|<W$. Step back: $n_I$ has $N_0$ on $|f|<W$, and $\\tfrac12n_I$ has $N_0/4$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Signal and noise power', tex:'\\begin{aligned}P_o&=E\\bigl[(\\tfrac12A_cm)^2\\bigr]=\\tfrac{A_c^2}{4}P_m\\\\P_n&=\\int_{||f|-f_c|<W}\\tfrac{N_0}{2}\\,df=\\tfrac{N_0}{2}\\cdot4W=2N_0W\\\\P_R&=E\\bigl[A_c^2m^2(t)\\cos^2(2\\pi f_ct)\\bigr]=\\tfrac{A_c^2}{2}P_m\\end{aligned}',
      note:'The filter passes two bands of width $2W$, at $\\pm f_c$. The average of $\\cos^2$ is $\\tfrac12$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Output noise power', tex:'P_{n_o}=E\\bigl[(\\tfrac12n_I)^2\\bigr]=\\tfrac14P_{n_I}=\\tfrac14P_n=\\tfrac12N_0W',
        note:'The in-phase part carries the full power of the bandpass noise, $P_{n_I}=P_n$.'}]},
  ]}
]},

{ id:'m5-dsb-snr-b', module:'M5', nav:'Output SNR of DSB-SC (2/2)', title:'Output SNR of DSB-SC (2/2)',
  objective:'Divide the output signal power by the output noise power, and compare coherent DSB-SC with baseband.',
  keywords:'dsb-sc output snr coherent receiver baseband snr p r over n0 w key result',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 6 · Baseband and DSB-SC'},
  {t:'title', text:'Output SNR of DSB-SC (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$S_n(f)$','$S_{n_I}(f)$','$S_{n_o}(f)$']}, svg:figDsbNoise,
      caption:'The filter leaves $N_0/2$ on $\\bigl||f|-f_c\\bigr|<W$. Step back: $n_I$ has $N_0$ on $|f|<W$, and $\\tfrac12n_I$ has $N_0/4$.'}
  ], right:[
    {t:'eq', label:'Key result · DSB-SC', result:true, tex:'\\Bigl(\\frac{S}{N}\\Bigr)_o=\\frac{A_c^2P_m/4}{N_0W/2}=\\frac{P_R}{N_0W}=\\Bigl(\\frac{S}{N}\\Bigr)_b',
      note:'Use $A_c^2P_m=2P_R$ from Step 1. Coherent DSB-SC does exactly as well as baseband.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Given', html:'Baseband and coherent DSB-SC receive the same $P_R$ in the same noise.<div class="nsep"></div>Which output SNR is larger?',
        ask:{key:'m5-dsb-snr', choices:['baseband','DSB-SC','they are equal'], answer:2,
          why:'DSB-SC collects twice the noise in $2W$, but both sidebands add the message coherently. The ratio stays $P_R/(N_0W)$.'}}]}
  ]}
]},

{ id:'m5-ex-dsb', module:'M5', nav:'Worked example · a DSB-SC receiver (1/3)', title:'Worked example: a DSB-SC receiver (1/3)',
  objective:'Write the signals at each point of a DSB-SC receiver with a random message and a random carrier phase.',
  keywords:'worked example dsb-sc receiver random message autocorrelation sinc squared random phase bandpass filter mixer lowpass x y z',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: A DSB-SC Receiver (1/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExDsb(0),
      caption:'$S_M(f)=\\mathcal F[R_M(\\tau)]=10^{-3}\\Lambda(f/4000)$ W/Hz: a triangle that ends at $W=4$ kHz. Its area is $P_m=R_M(0)=4$ W.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$u(t)=m(t)\\cos(2\\pi f_ct+\\Theta)$, with $R_M(\\tau)=4\\,\\mathrm{sinc}^2(4000\\tau)$, $\\mathrm{sinc}(x)=\\frac{\\sin\\pi x}{\\pi x}$, and $\\Theta$ uniform, independent of $m$. The BPF has width $8$ kHz, $N_0/2=2.5\\times10^{-7}$ W/Hz, and the receiver multiplies by $\\cos(2\\pi f_ct+\\Theta)$, then keeps $|f|<4$ kHz.<div class="nsep"></div>Find $x$, $y$, $z$, the powers and the SNR. What is $W$?',
      ask:{key:'m5-ex-dsb', choices:['$2$ kHz','$4$ kHz','$8$ kHz'], answer:1,
        why:'$\\mathrm{sinc}^2(B\\tau)$ transforms to $\\frac1B\\Lambda(f/B)$, which ends at $|f|=B=4$ kHz.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · After the bandpass filter', tex:'x(t)=m(t)\\cos(2\\pi f_ct+\\Theta)+n_I(t)\\cos(2\\pi f_ct+\\Theta)-n_Q(t)\\sin(2\\pi f_ct+\\Theta)',
        note:'The filter passes $u(t)$ whole. The noise is split about the carrier the receiver uses, and $n_I$ and $n_Q$ keep the powers of Module 5.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Mixer and lowpass filter', tex:'\\begin{aligned}y(t)&=x(t)\\cos(2\\pi f_ct+\\Theta)\\\\&=\\tfrac12\\bigl[m(t)+n_I(t)\\bigr]+\\text{terms at }2f_c\\\\z(t)&=\\tfrac12m(t)+\\tfrac12n_I(t)\\end{aligned}',
        note:'This is the coherent receiver of the last slide with $A_c=1$ and $\\phi=0$.'}]}
  ]}
]},

{ id:'m5-ex-dsb-b', module:'M5', nav:'Worked example · a DSB-SC receiver (2/3)', title:'Worked example: a DSB-SC receiver (2/3)',
  objective:'Find the signal power and the noise power at the output of the DSB-SC receiver.',
  keywords:'worked example dsb-sc output signal power quarter p m noise power bandpass 2 w n0 in phase spectrum n0 output noise quarter',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: A DSB-SC Receiver (2/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExDsb(1),
      caption:'The filter output noise $S_n$ is $2.5\\times10^{-7}$ W/Hz on two bands of $8$ kHz. Shifted and added, the in-phase part has $S_{n_I}=N_0=5\\times10^{-7}$ W/Hz on $|f|<4$ kHz.'}
  ], right:[
    {t:'eq', label:'Step 3 · Signal power', tex:'P_o=E\\bigl[(\\tfrac12m)^2\\bigr]=\\tfrac14R_M(0)=\\tfrac14\\times4=1\\ \\text{W}',
      note:'The power of a WSS process is its autocorrelation at $\\tau=0$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Noise power', tex:'\\begin{aligned}P_n&=2\\times2.5\\times10^{-7}\\times8\\times10^{3}=4\\times10^{-3}\\ \\text{W}\\\\P_{n_o}&=\\tfrac14P_{n_I}=\\tfrac14\\times4\\times10^{-3}=10^{-3}\\ \\text{W}\\end{aligned}',
        note:'Count both bands of the filter. Then $P_{n_I}=P_n$, and the factor $\\tfrac12$ in $z$ quarters the power.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Result so far', html:'The output carries $1$ W of message and $10^{-3}$ W of noise.'}]}
  ]}
]},

{ id:'m5-ex-dsb-c', module:'M5', nav:'Worked example · a DSB-SC receiver (3/3)', title:'Worked example: a DSB-SC receiver (3/3)',
  objective:'Find the output signal-to-noise ratio of the DSB-SC receiver and check it against the baseband formula.',
  keywords:'worked example dsb-sc output snr 1000 30 db check received power baseband formula common error one sided band',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: A DSB-SC Receiver (3/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExDsb(2),
      caption:'The output spectra in dB: the message $\\tfrac14S_M(f)$ (green) and the flat noise $N_0/4$. The areas are $1$ W and $10^{-3}$ W.'}
  ], right:[
    {t:'eq', label:'Step 5 · Output SNR', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_o=\\frac{P_o}{P_{n_o}}=\\frac{1}{10^{-3}}=1000=30\\ \\text{dB}',
      note:'Both parts of $z(t)$ add, so the ratio of their powers is the output SNR.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Check', html:'$P_R=\\tfrac12P_m=2$ W and $N_0W=5\\times10^{-7}\\times4000=2\\times10^{-3}$ W, so $P_R/(N_0W)=1000$, as the key result says.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Count one filter band only, $P_n=N_0W$. That halves the noise and claims $33$ dB, $3$ dB too much.'}]}
  ]}
]},

REAL_DSB,

{ id:'m5-lab-dsb', module:'M5', nav:'Laboratory {lab} · Noise in a DSB-SC receiver', title:'Laboratory {lab} · Noise in a DSB-SC receiver',
  objective:'Compare the output of a baseband and a DSB-SC receiver at a chosen signal-to-noise ratio, and measure the cost of a carrier phase error.',
  keywords:'laboratory dsb-sc baseband output snr noise record phase error cos squared demodulated message received power',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · Baseband and DSB-SC'},
  {t:'title', text:'Laboratory {lab} · Noise in a DSB-SC receiver'},
  {t:'lede', text:'Set the baseband SNR and the phase of the local carrier. Watch the demodulated message and read the output SNR.'},
  {t:'lab', id:'DS'}
]},

{ id:'m5-code-dsb', module:'M5', nav:'Code · baseband and DSB-SC', title:'Baseband and DSB-SC in code',
  objective:'Compute a baseband link budget, simulate a coherent DSB-SC receiver in white noise, and tabulate the cost of a phase error.',
  keywords:'code matlab python program baseband snr link budget dsb-sc simulation coherent demodulator noise phase error',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 6 · Baseband and DSB-SC in code'},
  {t:'title', text:'Baseband and DSB-SC in code'},
  {t:'raw', html:()=>CODEBANK.page('m5-code-dsb')}
]},

/* ---------------------------------------------------------------- 5.2 ---- */
{ id:'m5-ssb', module:'M5', nav:'The SSB receiver with noise', title:'The SSB receiver with noise',
  objective:'Derive the output of a coherent SSB demodulator when the received signal carries bandpass noise.',
  keywords:'ssb single sideband upper lower hilbert transform coherent demodulator noise filter width w in phase quadrature output',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · SSB and conventional AM'},
  {t:'title', text:'The SSB Receiver with Noise'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figSsbBand,
      caption:'An upper-sideband signal fills $f_c<|f|<f_c+W$. The noise-limiting filter covers that band and no more, so it is $W$ wide on each side of $f=0$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Received signal', tex:'\\begin{aligned}r(t)&=A_cm\\cos2\\pi f_ct\\mp A_c\\hat m\\sin2\\pi f_ct+n_I\\cos2\\pi f_ct-n_Q\\sin2\\pi f_ct\\\\&=\\bigl[A_cm+n_I\\bigr]\\cos2\\pi f_ct+\\bigl[\\mp A_c\\hat m-n_Q\\bigr]\\sin2\\pi f_ct\\end{aligned}',
      note:'$\\hat m(t)$ is the Hilbert transform of $m(t)$. The upper sign gives the upper sideband.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Mix with the carrier and filter', tex:'y(t)=\\tfrac12A_cm(t)+\\tfrac12n_I(t)',
        note:'Multiplying by $\\cos2\\pi f_ct$ keeps half of the in-phase term. The $\\sin$ term gives only components at $2f_c$, which the lowpass filter removes.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'An SSB receiver and a DSB-SC receiver carry the same message of width $W$.<div class="nsep"></div>How does the SSB noise power $P_n$ compare?',
        ask:{key:'m5-ssb', choices:['half','equal','double'], answer:0,
          why:'The SSB filter is $W$ wide instead of $2W$, so $P_n=N_0W$ instead of $2N_0W$.'}}]}
  ]}
]},

{ id:'m5-ssb-snr', module:'M5', nav:'Output SNR of SSB', title:'Output SNR of SSB',
  objective:'Derive the output signal-to-noise ratio of SSB and show that it equals the baseband value.',
  keywords:'ssb output snr signal power noise power n0 w received power a squared p m equal to baseband shift and add in phase spectrum',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · SSB and conventional AM'},
  {t:'title', text:'Output SNR of SSB'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['$S_n(f)$','$S_{n_I}(f)$','$S_{n_o}(f)$']}, svg:figSsbNoise,
      caption:'The one-sided band shifts down by $f_c$ (dashed half) and its mirror shifts up (solid half). They meet without overlap, so $S_{n_I}=N_0/2$ on $|f|<W$.'}
  ], right:[
    {t:'eq', label:'Step 3 · Signal and noise power', tex:'\\begin{aligned}P_o&=\\tfrac{A_c^2}{4}P_m\\\\P_n&=\\tfrac{N_0}{2}\\cdot2W=N_0W,\\qquad P_{n_o}=\\tfrac14P_{n_I}=\\tfrac14N_0W\\end{aligned}',
      note:'The filter passes $W$ at $+f_c$ and $W$ at $-f_c$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Received power', tex:'P_R=\\tfrac{A_c^2}{2}P_m+\\tfrac{A_c^2}{2}P_{\\hat m}=A_c^2P_m',
        note:'The Hilbert transform keeps the power, $P_{\\hat m}=P_m$, and $m$ and $\\hat m$ are orthogonal.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Key result · SSB', result:true, tex:'\\Bigl(\\frac{S}{N}\\Bigr)_o=\\frac{A_c^2P_m/4}{N_0W/4}=\\frac{P_R}{N_0W}=\\Bigl(\\frac{S}{N}\\Bigr)_b',
        note:'SSB matches baseband and DSB-SC, in half the bandwidth of DSB-SC.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'SSB and DSB-SC receive the same $P_R$ in the same noise.<div class="nsep"></div>Which has the larger output SNR?',
        ask:{key:'m5-ssb-snr', choices:['SSB','DSB-SC','they are equal'], answer:2,
          why:'Both give $P_R/(N_0W)$. SSB halves the noise and halves the useful output power.'}}]}
  ]}
]},

{ id:'m5-am-coh', module:'M5', nav:'Conventional AM, coherent detection', title:'Conventional AM, coherent detection',
  objective:'Derive the output signal-to-noise ratio of conventional AM with a coherent demodulator.',
  keywords:'conventional am modulation index normalised message coherent demodulator dc block output snr signal power noise power',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · SSB and conventional AM'},
  {t:'title', text:'Conventional AM, Coherent Detection'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figAmSpec,
      caption:'Conventional AM spends part of its power on the carrier lines. The filter passes $2W$ about $\\pm f_c$, as for DSB-SC.'}
  ], right:[
    {t:'eq', label:'Step 1 · Received signal', tex:'r(t)=\\bigl[A_c(1+am_n(t))+n_I(t)\\bigr]\\cos2\\pi f_ct-n_Q(t)\\sin2\\pi f_ct',
      note:'$m_n(t)$ is the normalised message, with $\\min m_n=-1$, and $a$ is the modulation index.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Mix, filter and block the DC', tex:'\\begin{aligned}y_1(t)&=\\tfrac12\\bigl[A_c+A_cam_n(t)+n_I(t)\\bigr]\\\\y(t)&=\\tfrac12A_cam_n(t)+\\tfrac12n_I(t)\\end{aligned}',
        note:'The constant $\\tfrac12A_c$ carries no message. A capacitor in series removes it.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Output SNR', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_o=\\frac{\\tfrac14A_c^2a^2P_{m_n}}{\\tfrac14\\cdot2N_0W}=\\frac{A_c^2a^2P_{m_n}}{2N_0W}',
        note:'The noise is that of DSB-SC: $P_n=2N_0W$ and $P_{n_o}=\\tfrac14P_n$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A conventional AM wave has $a=1$ and a tone message, $P_{m_n}=\\tfrac12$.<div class="nsep"></div>What part of $P_R$ carries the message?',
        ask:{key:'m5-am-coh', choices:['$\\tfrac13$','$\\tfrac12$','$\\tfrac23$'], answer:0,
          why:'The sidebands hold $a^2P_{m_n}/(1+a^2P_{m_n})=0.5/1.5=\\tfrac13$ of the power.'}}]}
  ]}
]},

{ id:'m5-am-eta', module:'M5', nav:'The efficiency of conventional AM', title:'The efficiency of conventional AM',
  objective:'Write the output SNR of conventional AM in terms of the received power and the modulation efficiency.',
  keywords:'conventional am received power modulation efficiency eta output snr baseband loss speech 0.075 11 db',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · SSB and conventional AM'},
  {t:'title', text:'The Efficiency of Conventional AM'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figAmEta,
      caption:'$10\\log_{10}\\eta$ against $a$ for a tone ($P_{m_n}=0.5$, green), music ($0.2$, dashed) and speech ($0.1$, dotted). Speech at $a=0.9$ loses $11.3$ dB (red).'}
  ], right:[
    {t:'eq', label:'Step 4 · Received power', tex:'\\begin{aligned}P_R&=\\tfrac{A_c^2}{2}E\\bigl[(1+am_n)^2\\bigr]=\\tfrac{A_c^2}{2}\\bigl[1+2aE[m_n]+a^2P_{m_n}\\bigr]\\\\&=\\tfrac{A_c^2}{2}\\bigl[1+a^2P_{m_n}\\bigr]\\end{aligned}',
      note:'Expand the square. The message has zero mean, $E[m_n]=0$, so the cross term drops.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Key result · Conventional AM', result:true, tex:'\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_o&=\\frac{a^2P_{m_n}}{1+a^2P_{m_n}}\\cdot\\frac{\\tfrac{A_c^2}{2}\\bigl[1+a^2P_{m_n}\\bigr]}{N_0W}\\\\&=\\eta\\,\\frac{P_R}{N_0W}=\\eta\\Bigl(\\frac{S}{N}\\Bigr)_b\\end{aligned}',
        note:'Multiply and divide by $1+a^2P_{m_n}$. Since $\\eta<1$, conventional AM is always below baseband.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'Speech with $P_{m_n}=0.1$ is sent at $a=0.9$.<div class="nsep"></div>How far below $(S/N)_b$ is the output SNR?',
        ask:{key:'m5-am-eta', choices:['about $3$ dB','about $11$ dB','about $20$ dB'], answer:1,
          why:'$\\eta=0.081/1.081=0.075$, and $10\\log_{10}0.075=-11.3$ dB.'}}]}
  ]}
]},

{ id:'m5-am-env', module:'M5', nav:'The envelope detector at high SNR', title:'The envelope detector at high SNR',
  objective:'Show that an envelope detector gives the coherent output SNR when the carrier is much stronger than the noise.',
  keywords:'envelope detector conventional am high snr approximation phasor n i n q square root output snr same as coherent condition',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · SSB and conventional AM'},
  {t:'title', text:'The Envelope Detector at High SNR'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['strong carrier','weak carrier']}, svg:figAmPhasor,
      caption:'The received phasor is the carrier plus the noise. With a strong carrier only $n_I$ changes the length. Step on: a weak carrier lets the noise set the length.'}
  ], right:[
    {t:'eq', label:'Step 1 · The envelope', tex:'V_r(t)=\\sqrt{\\bigl[A_c(1+am_n(t))+n_I(t)\\bigr]^2+n_Q^2(t)}',
      note:'The envelope detector returns the length of the received phasor. $n_Q$ is at right angles to the carrier.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · A strong carrier', tex:'P\\bigl(|n(t)|\\ll A_c[1+am_n(t)]\\bigr)\\approx1\\ \\Longrightarrow\\ V_r(t)\\approx A_c\\bigl[1+am_n(t)\\bigr]+n_I(t)',
        note:'When $n_Q$ is small against the first term, the square root of $X^2+n_Q^2$ is close to $X$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Output after the DC block', tex:'y(t)=A_cam_n(t)+n_I(t)\\ \\Longrightarrow\\ \\Bigl(\\frac{S}{N}\\Bigr)_o=\\frac{A_c^2a^2P_{m_n}}{2N_0W}=\\eta\\Bigl(\\frac SN\\Bigr)_b',
        note:'This is the coherent output without the factor $\\tfrac12$, which cancels in the ratio. The result holds only at high SNR.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'An AM receiver works at $(S/N)_b=40$ dB with $\\eta=0.1$.<div class="nsep"></div>Do the envelope and the coherent detector give the same output SNR?',
        ask:{key:'m5-am-env', choices:['yes, $30$ dB each','no, the envelope detector loses $3$ dB'], answer:0,
          why:'At high SNR both give $\\eta(S/N)_b$: $40-10=30$ dB.'}}]}
  ]}
]},

{ id:'m5-am-thresh', module:'M5', nav:'The envelope detector at low SNR', title:'The envelope detector at low SNR',
  objective:'Show that an envelope detector multiplies the message by noise when the noise is stronger than the carrier, and name the threshold effect.',
  keywords:'envelope detector low snr noise envelope rayleigh message multiplied by noise threshold effect mutilation no meaningful snr',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · SSB and conventional AM'},
  {t:'title', text:'The Envelope Detector at Low SNR'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figAmEnvOut,
      live:{controls:[{k:'s', label:'Baseband SNR $(S/N)_b$, dB', min:0, max:30, step:2, v:20, show:v=>'$'+v+'$'}]},
      caption:'The envelope-detector output (green) against the message $0.5\\cos2\\pi t$ (dashed), with $a=0.5$. Lower the SNR: below about $10$ dB the output stops following the message.'}
  ], right:[
    {t:'eq', label:'Step 1 · Square out the envelope', tex:'V_r(t)=\\sqrt{A_c^2\\bigl(1+am_n\\bigr)^2+2A_c\\bigl(1+am_n\\bigr)n_I+n_I^2+n_Q^2}',
      note:'This is the envelope of the last slide with the square written out. With noise stronger than the carrier, the first term is the smallest, so drop it.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The message rides on the noise', tex:'\\begin{aligned}V_r(t)&\\approx V_n\\Bigl[1+\\frac{2A_cn_I}{V_n^2}\\bigl(1+am_n\\bigr)\\Bigr]^{1/2}\\\\&\\approx V_n(t)+\\frac{A_cn_I(t)}{V_n(t)}\\bigl(1+am_n(t)\\bigr)\\end{aligned}',
        note:'Take out $V_n=\\sqrt{n_I^2+n_Q^2}$, then use $\\sqrt{1+\\epsilon}\\approx1+\\epsilon/2$. The message is multiplied by noise, so the additive-noise model and the formula $\\eta(S/N)_b$ no longer hold. This loss is the <b>threshold effect</b>.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'An AM receiver at low SNR switches from an envelope detector to a coherent one.<div class="nsep"></div>Does the threshold effect disappear?',
        ask:{key:'m5-am-thresh', choices:['yes','no'], answer:0,
          why:'A coherent demodulator is linear: its output is always $\\tfrac12A_cam_n+\\tfrac12n_I$, with additive noise at any SNR.'}}]}
  ]}
]},

{ id:'m5-ex-power', module:'M5', nav:'Worked example · transmitter power for each AM kind (1/3)', title:'Worked example: transmitter power for each AM kind (1/3)',
  objective:'Find the message bandwidth and power from its autocorrelation, and write the baseband SNR of a lossy channel in terms of the transmitter power.',
  keywords:'worked example transmitter power dsb ssb conventional am autocorrelation sinc squared bandwidth attenuation 60 db baseband snr',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: Transmitter Power for Each AM Kind (1/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExPower(0),
      caption:'$S_M(f)=\\mathcal F[8\\,\\mathrm{sinc}^2(5000\\tau)]=1.6\\times10^{-3}\\Lambda(f/5000)$ W/Hz. It ends at $W=5$ kHz, and its area is $P_M=8$ W.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'$R_M(\\tau)=8\\,\\mathrm{sinc}^2(5000\\tau)$, $\\mathrm{sinc}(x)=\\frac{\\sin\\pi x}{\\pi x}$, and $|m(t)|\\le4$. The channel attenuates by $60$ dB and adds noise with $N_0/2=10^{-12}$ W/Hz.<div class="nsep"></div>Find $P_T$ and the bandwidth for $(S/N)_o=40$ dB with DSB-SC, SSB and AM at $a=0.8$. What is $W$?',
      ask:{key:'m5-ex-power', choices:['$2.5$ kHz','$5$ kHz','$10$ kHz'], answer:1,
        why:'$\\mathrm{sinc}^2(B\\tau)$ transforms to a triangle that ends at $|f|=B=5$ kHz.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Baseband SNR', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_b=\\frac{P_R}{N_0W}=\\frac{P_R}{2\\times10^{-12}\\times5\\times10^{3}}=10^{8}P_R',
        note:'The noise is two-sided $N_0/2=10^{-12}$, so $N_0=2\\times10^{-12}$ W/Hz.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Through the channel', tex:'P_R=10^{-60/10}P_T=10^{-6}P_T\\ \\Longrightarrow\\ \\Bigl(\\frac{S}{N}\\Bigr)_b=100\\,P_T',
        note:'$P_T$ is in watts. Each system now gives its $(S/N)_o$ as a multiple of $100P_T$.'}]}
  ]}
]},

{ id:'m5-ex-power-b', module:'M5', nav:'Worked example · transmitter power for each AM kind (2/3)', title:'Worked example: transmitter power for each AM kind (2/3)',
  objective:'Find the transmitter power and the bandwidth of DSB-SC and SSB for a target output signal-to-noise ratio.',
  keywords:'worked example dsb-sc ssb transmitter power 100 w bandwidth 10 khz 5 khz output snr equals baseband',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: Transmitter Power for Each AM Kind (2/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExPower(1),
      caption:'$(S/N)_o$ against $P_T$: DSB-SC and SSB on one line (green), AM with $a=0.8$ dashed, $6.2$ dB lower. The red line is the $40$ dB target.'}
  ], right:[
    {t:'eq', label:'Step 3 · DSB-SC', tex:'\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_o&=\\Bigl(\\frac{S}{N}\\Bigr)_b=100P_T=10^{4}\\\\P_T&=100\\ \\text{W},\\qquad B_T=2W=10\\ \\text{kHz}\\end{aligned}',
      note:'$40$ dB is the ratio $10^{4}$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · SSB', tex:'P_T=100\\ \\text{W},\\qquad B_T=W=5\\ \\text{kHz}',
        note:'SSB has the same output SNR as DSB-SC, in half the bandwidth.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Result so far', html:'DSB-SC and SSB both need $100$ W. SSB uses $5$ kHz of channel instead of $10$ kHz.'}]}
  ]}
]},

{ id:'m5-ex-power-c', module:'M5', nav:'Worked example · transmitter power for each AM kind (3/3)', title:'Worked example: transmitter power for each AM kind (3/3)',
  objective:'Find the transmitter power conventional AM needs for the same output signal-to-noise ratio, through the normalised message and the efficiency.',
  keywords:'worked example conventional am normalised message power efficiency eta 0.242 transmitter power 412.5 w common error',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: Transmitter Power for Each AM Kind (3/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExPower(2),
      caption:'The transmitter power each system needs for $40$ dB, with its bandwidth above the stem. AM needs $4.1$ times the power of DSB-SC.'}
  ], right:[
    {t:'eq', label:'Step 5 · Normalised message and efficiency', tex:'\\begin{aligned}P_{m_n}&=\\frac{P_M}{(\\max|m|)^2}=\\frac{8}{16}=0.5\\\\\\eta&=\\frac{0.64\\times0.5}{1+0.64\\times0.5}=\\frac{0.32}{1.32}=0.242\\end{aligned}',
      note:'$m_n=m/\\max|m|$, so its power is $P_M$ divided by the square of the peak.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 6 · Conventional AM', tex:'\\eta\\cdot100P_T=10^{4}\\ \\Longrightarrow\\ P_T=\\frac{100}{\\eta}=\\frac{100\\times1.32}{0.32}=412.5\\ \\text{W}',
        note:'The bandwidth is $2W=10$ kHz, as for DSB-SC.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Use $P_{m_n}=0.5$, not $P_M=8$, in $\\eta$. With $P_M$ the efficiency comes out $0.837$ and $P_T=119.5$ W, far too low.'}]}
  ]}
]},

REAL_AM,

{ id:'m5-lab-am', module:'M5', nav:'Laboratory {lab} · The AM envelope detector in noise', title:'Laboratory {lab} · The AM envelope detector in noise',
  objective:'Measure the output SNR of conventional AM with a coherent and an envelope detector, and find the threshold of the envelope detector.',
  keywords:'laboratory conventional am envelope detector coherent detector modulation index output snr threshold efficiency simulation',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · SSB and conventional AM'},
  {t:'title', text:'Laboratory {lab} · The AM envelope detector in noise'},
  {t:'lede', text:'Set the modulation index and the SNR, then pick the detector. The output SNR is measured on the samples the detector returns.'},
  {t:'lab', id:'AE'}
]},

{ id:'m5-code-am', module:'M5', nav:'Code · SSB and conventional AM', title:'SSB and conventional AM in code',
  objective:'Compute the efficiency and output SNR of AM, the transmitter power of each AM kind, and simulate the envelope detector above and below threshold.',
  keywords:'code matlab python program am efficiency output snr transmitter power dsb ssb envelope detector threshold simulation',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 6 · SSB and conventional AM in code'},
  {t:'title', text:'SSB and conventional AM in code'},
  {t:'raw', html:()=>CODEBANK.page('m5-code-am')}
]},

/* ---------------------------------------------------------------- 5.3 ---- */
{ id:'m5-angle-rx', module:'M5', nav:'The angle receiver with noise (1/2)', title:'The angle receiver with noise (1/2)',
  objective:'Write the received angle-modulated wave plus noise as one phasor, and find the phase the demodulator sees when the carrier is strong.',
  keywords:'angle modulation fm pm receiver noise phasor envelope phase v n phi n high snr phase perturbation limiter discriminator',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Angle modulation'},
  {t:'title', text:'The Angle Receiver with Noise (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['the two phasors','along and across']}, svg:figAngleRx,
      caption:'The received phasor is the carrier $A_c$ at angle $\\phi$ plus the noise phasor $V_n$. Step on: only the part of $V_n$ across the carrier turns the phase.'}
  ], right:[
    {t:'eq', label:'Step 1 · Noise as a phasor', tex:'r(t)=A_c\\cos\\bigl(2\\pi f_ct+\\phi\\bigr)+V_n\\cos\\bigl(2\\pi f_ct+\\Phi_n\\bigr)',
      note:'The noise is written with its envelope $V_n=\\sqrt{n_I^2+n_Q^2}$ and phase $\\Phi_n$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · A strong carrier', tex:'\\begin{aligned}\\theta(t)&=\\phi+\\arctan\\frac{V_n\\sin(\\Phi_n-\\phi)}{A_c+V_n\\cos(\\Phi_n-\\phi)}\\\\&\\approx\\phi+\\frac{V_n}{A_c}\\sin(\\Phi_n-\\phi)\\end{aligned}',
        note:'Split $V_n$ into a part along the carrier and a part across it. With $V_n\\ll A_c$ the denominator is about $A_c$, and $\\arctan x\\approx x$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A limiter fixes the amplitude of $r(t)$.<div class="nsep"></div>Does the noise part along the carrier reach $y(t)$?',
        ask:{key:'m5-angle-rx', choices:['yes','no'], answer:1,
          why:'That part changes only the length of the phasor, and the detector reads the phase alone.'}}]}
  ]}
]},

{ id:'m5-angle-rx-b', module:'M5', nav:'The angle receiver with noise (2/2)', title:'The angle receiver with noise (2/2)',
  objective:'Find the PM and FM demodulator outputs when the received phase carries a small noise term.',
  keywords:'angle modulation demodulator output pm fm phase derivative discriminator noise y n phase error',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 6 · Angle modulation'},
  {t:'title', text:'The Angle Receiver with Noise (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['the two phasors','along and across']}, svg:figAngleRx,
      caption:'The received phasor is the carrier $A_c$ at angle $\\phi$ plus the noise phasor $V_n$. Step on: only the part of $V_n$ across the carrier turns the phase.'}
  ], right:[
    {t:'eq', label:'Step 3 · The PM output', tex:'\\phi=k_pm(t)\\ \\Longrightarrow\\ y(t)=\\theta(t)=k_pm(t)+Y_n(t)',
      note:'A PM demodulator returns the phase. $Y_n=\\tfrac{V_n}{A_c}\\sin(\\Phi_n-\\phi)$ is the phase error of Step 2.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · The FM output', tex:'\\begin{aligned}\\phi&=2\\pi k_f\\!\\int_{-\\infty}^{t}\\!m(\\tau)\\,d\\tau\\\\y(t)&=\\frac{1}{2\\pi}\\frac{d\\theta}{dt}=k_fm(t)+\\frac{1}{2\\pi}\\frac{dY_n}{dt}\\end{aligned}',
        note:'An FM demodulator returns the phase derivative over $2\\pi$. The derivative of the integral gives back $k_fm(t)$.'}]}
  ]}
]},

{ id:'m5-angle-noise', module:'M5', nav:'The phase noise (1/2)', title:'The phase noise (1/2)',
  objective:'Write the phase noise in terms of n_I and n_Q, and find its power spectral density.',
  keywords:'phase noise y n n i n q power spectral density n0 over a c squared carson bandwidth slowly varying phase uncorrelated',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 6 · Angle modulation'},
  {t:'title', text:'The Phase Noise (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['band noise','in-phase part','phase noise']}, svg:figAngleBand,
      caption:'The receiver filter passes $||f|-f_c|<B_c/2$. Its in-phase and quadrature parts have $N_0$ on $|f|<B_c/2$, and the phase noise has $N_0/A_c^2$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Expand the sine', tex:'\\begin{aligned}Y_n&=\\frac{V_n}{A_c}\\bigl[\\sin\\Phi_n\\cos\\phi-\\cos\\Phi_n\\sin\\phi\\bigr]\\\\&=\\frac{1}{A_c}\\bigl[n_Q(t)\\cos\\phi(t)-n_I(t)\\sin\\phi(t)\\bigr]\\end{aligned}',
      note:'Expand $\\sin(\\Phi_n-\\phi)$, then use $V_n\\sin\\Phi_n=n_Q$ and $V_n\\cos\\Phi_n=n_I$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Treat the phase as fixed', tex:'\\begin{aligned}R_{Y_n}(\\tau)&\\approx\\frac{\\cos^2\\phi\\,R_{n_Q}(\\tau)+\\sin^2\\phi\\,R_{n_I}(\\tau)}{A_c^2}\\\\S_{Y_n}(f)&\\approx\\frac{\\cos^2\\phi\\,S_{n_Q}(f)+\\sin^2\\phi\\,S_{n_I}(f)}{A_c^2}=\\frac{S_{n_I}(f)}{A_c^2}\\end{aligned}',
        note:'Hold $\\phi$ fixed, as it changes slowly against the noise. The cross terms vanish because $n_I$ and $n_Q$ are uncorrelated. Equal spectra and $\\cos^2\\phi+\\sin^2\\phi=1$ remove $\\phi$.'}]},
  ]}
]},

{ id:'m5-angle-noise-b', module:'M5', nav:'The phase noise (2/2)', title:'The phase noise (2/2)',
  objective:'Find the power spectral density of the phase noise from the spectra of n_I and n_Q.',
  keywords:'phase noise power spectral density n0 over a c squared carson bandwidth in-phase part',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 6 · Angle modulation'},
  {t:'title', text:'The Phase Noise (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['band noise','in-phase part','phase noise']}, svg:figAngleBand,
      caption:'The receiver filter passes $||f|-f_c|<B_c/2$. Its in-phase and quadrature parts have $N_0$ on $|f|<B_c/2$, and the phase noise has $N_0/A_c^2$.'}
  ], right:[
    {t:'eq', label:'Step 3 · The spectrum', tex:'S_{Y_n}(f)=\\frac{N_0}{A_c^2},\\qquad |f|<\\frac{B_c}{2}',
      note:'$S_{n_I}=N_0$ there, as two shifted copies of $N_0/2$ add. It is zero outside.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Given', html:'$A_c$ is doubled.<div class="nsep"></div>How does $S_{Y_n}$ change?',
        ask:{key:'m5-angle-noise', choices:['$-3$ dB','$-6$ dB','no change'], answer:1,
          why:'$S_{Y_n}=N_0/A_c^2$, so doubling $A_c$ divides it by $4$, or $-6$ dB.'}}]}
  ]}
]},

{ id:'m5-fm-psd', module:'M5', nav:'Output noise spectra of PM and FM', title:'Output noise spectra of PM and FM',
  objective:'Find the output noise spectrum of a PM and an FM demodulator, and show that FM noise grows as the square of frequency.',
  keywords:'output noise psd pm flat fm parabolic f squared differentiator j2pif lowpass filter w discriminator',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Angle modulation'},
  {t:'title', text:'Output Noise Spectra of PM and FM'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['PM','FM']}, svg:figFmPsd,
      caption:'The demodulated noise on $|f|<B_c/2$, with the lowpass filter $|f|<W$ dashed. PM noise is flat. Step on: FM noise grows as $f^2$, and the filter keeps only its lowest part.'}
  ], right:[
    {t:'eq', label:'Step 1 · PM', tex:'S_{n_o}(f)=S_{Y_n}(f)=\\frac{N_0}{A_c^2},\\qquad |f|<W',
      note:'The PM detector passes $Y_n$ unchanged. The lowpass filter then keeps $|f|<W$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The FM differentiator', tex:'\\frac{1}{2\\pi}\\frac{d}{dt}\\ \\longleftrightarrow\\ H(f)=\\frac{j2\\pi f}{2\\pi}=jf,\\qquad |H(f)|^2=f^2',
        note:'A derivative multiplies the transform by $j2\\pi f$. A filter multiplies a PSD by $|H(f)|^2$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · FM', tex:'S_{n_o}(f)=f^2\\,\\frac{N_0}{A_c^2}=\\frac{N_0f^2}{A_c^2},\\qquad |f|<W',
        note:'High message frequencies get the most noise. This is why FM uses pre-emphasis.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'An FM receiver has $W=15$ kHz.<div class="nsep"></div>How much stronger is the output noise PSD at $15$ kHz than at $1.5$ kHz?',
        ask:{key:'m5-fm-psd', choices:['$10$ dB','$20$ dB','$40$ dB'], answer:1,
          why:'The PSD goes as $f^2$, and $(15/1.5)^2=100$, or $20$ dB.'}}]}
  ]}
]},

{ id:'m5-fm-power', module:'M5', nav:'Output noise and signal power', title:'Output noise and signal power',
  objective:'Integrate the output noise spectra of PM and FM over the message band, and find the output signal powers.',
  keywords:'output noise power pm 2 w n0 over a squared fm 2 n0 w cubed over 3 a squared integral signal power k p squared k f squared',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Angle modulation'},
  {t:'title', text:'Output Noise and Signal Power'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figFmPower,
      live:{controls:[{k:'W', label:'Message bandwidth $W$, kHz', min:1, max:5, step:0.5, v:3, show:v=>'$'+v+'$'}]},
      caption:'FM output noise $N_0f^2/A_c^2$ over $|f|<W$. Its area is $\\tfrac23W^3$ in units of $N_0/A_c^2\\cdot\\text{kHz}^2$: double $W$ and the noise power grows $8$ times.'}
  ], right:[
    {t:'eq', label:'Step 1 · PM noise power', tex:'P_{n_o}=\\int_{-W}^{W}\\frac{N_0}{A_c^2}\\,df=\\frac{2WN_0}{A_c^2}',
      note:'The area of a rectangle of height $N_0/A_c^2$ and width $2W$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · FM noise power', tex:'\\begin{aligned}P_{n_o}&=\\frac{N_0}{A_c^2}\\int_{-W}^{W}f^2\\,df=\\frac{N_0}{A_c^2}\\Bigl[\\frac{f^3}{3}\\Bigr]_{-W}^{W}\\\\&=\\frac{N_0}{A_c^2}\\cdot\\frac{2W^3}{3}=\\frac{2N_0W^3}{3A_c^2}\\end{aligned}',
        note:'The antiderivative of $f^2$ is $f^3/3$. Evaluate it at $\\pm W$ and subtract.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Signal power', tex:'\\text{PM: }P_{s_o}=k_p^2P_M,\\qquad \\text{FM: }P_{s_o}=k_f^2P_M',
        note:'The message part of $y(t)$ is $k_pm(t)$ or $k_fm(t)$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'An FM receiver widens its message filter from $W$ to $2W$.<div class="nsep"></div>How many times larger is the output noise power?',
        ask:{key:'m5-fm-power', choices:['$2$','$4$','$8$'], answer:2,
          why:'$P_{n_o}$ grows as $W^3$, and $2^3=8$.'}}]}
  ]}
]},

{ id:'m5-fm-snr', module:'M5', nav:'Output SNR of PM and FM (1/2)', title:'Output SNR of PM and FM (1/2)',
  objective:'Divide the output signal power by the output noise power. Write the output SNR of PM and FM through the index and the baseband SNR.',
  keywords:'output snr pm fm beta p beta f squared normalised message power baseband snr 3 beta squared deviation ratio key result',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 6 · Angle modulation'},
  {t:'title', text:'Output SNR of PM and FM (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figFmGain,
      caption:'The gain over baseband for a tone, $P_{m_n}=0.5$: FM (green) and PM (dashed). DSB-SC is the $0$ dB line, AM at $a=1$ the amber line. At $\\beta=5$, FM gains $15.7$ dB.'}
  ], right:[
    {t:'eq', label:'Step 1 · Divide signal by noise', tex:'\\text{PM: }\\frac{k_p^2P_M}{2WN_0/A_c^2}=\\frac{k_p^2A_c^2P_M}{2N_0W},\\qquad \\text{FM: }\\frac{k_f^2P_M}{2N_0W^3/(3A_c^2)}=\\frac{3k_f^2A_c^2P_M}{2N_0W^3}',
      note:'Divide the signal power by the noise power of the last slide.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Bring in the indices', tex:'\\begin{aligned}\\text{PM: }\\frac{k_p^2A_c^2P_M}{2N_0W}&=(k_p\\max|m|)^2P_{m_n}\\,\\frac{A_c^2/2}{N_0W}=\\beta_p^2P_{m_n}\\frac{P_R}{N_0W}\\\\\\text{FM: }\\frac{3k_f^2A_c^2P_M}{2N_0W^3}&=3\\Bigl(\\frac{k_f\\max|m|}{W}\\Bigr)^2P_{m_n}\\,\\frac{A_c^2/2}{N_0W}=3\\beta_f^2P_{m_n}\\frac{P_R}{N_0W}\\end{aligned}',
        note:'Use $P_M=P_{m_n}(\\max|m|)^2$, $\\beta_p=k_p\\max|m|$ and $\\beta_f=k_f\\max|m|/W$. The wave has constant amplitude, so $P_R=A_c^2/2$. For FM, split $W^3=W^2\\cdot W$.'}]},
  ]}
]},

{ id:'m5-fm-snr-b', module:'M5', nav:'Output SNR of PM and FM (2/2)', title:'Output SNR of PM and FM (2/2)',
  objective:'Write the output SNR of PM and FM through the index and the baseband SNR, and read the FM gain.',
  keywords:'output snr pm fm beta p beta f squared baseband snr 3 beta squared key result deviation',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 6 · Angle modulation'},
  {t:'title', text:'Output SNR of PM and FM (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figFmGain,
      caption:'The gain over baseband for a tone, $P_{m_n}=0.5$: FM (green) and PM (dashed). DSB-SC is the $0$ dB line, AM at $a=1$ the amber line. At $\\beta=5$, FM gains $15.7$ dB.'}
  ], right:[
    {t:'eq', label:'Key result · PM and FM', result:true, tex:'\\text{PM: }\\Bigl(\\frac{S}{N}\\Bigr)_o=\\beta_p^2P_{m_n}\\Bigl(\\frac{S}{N}\\Bigr)_b,\\qquad \\text{FM: }\\Bigl(\\frac{S}{N}\\Bigr)_o=3\\beta_f^2P_{m_n}\\Bigl(\\frac{S}{N}\\Bigr)_b',
      note:'Write $P_R/(N_0W)$ as $(S/N)_b$. This holds while the carrier is strong, $V_n\\ll A_c$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Given', html:'An FM transmitter doubles its peak deviation, with the same $P_R$ and $W$.<div class="nsep"></div>How does $(S/N)_o$ change?',
        ask:{key:'m5-fm-snr', choices:['$+3$ dB','$+6$ dB','$+9$ dB'], answer:1,
          why:'$\\beta_f$ doubles, and $(S/N)_o$ goes as $\\beta_f^2$: $\\times4$, or $+6$ dB.'}}]}
  ]}
]},

{ id:'m5-bw-trade', module:'M5', nav:'Bandwidth for SNR', title:'Bandwidth for SNR',
  objective:'Write the FM gain over baseband through the bandwidth ratio, and show that FM trades bandwidth for output SNR.',
  keywords:'bandwidth expansion ratio omega carson 2 beta plus 1 trade bandwidth for snr square law ssb dsb am fixed',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Angle modulation'},
  {t:'title', text:'Bandwidth for SNR'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figBwTrade,
      caption:'FM gain for a tone against $\\Omega=B_c/W$ (green), and its large-$\\Omega$ form $\\tfrac34P_{m_n}\\Omega^2$ (thin dashed). SSB and DSB-SC stay at $0$ dB whatever their bandwidth.'}
  ], right:[
    {t:'eq', label:'Step 1 · The bandwidth ratio', tex:'\\Omega=\\frac{B_c}{W}=\\frac{2(\\beta+1)W}{W}=2(\\beta+1)\\ \\Longrightarrow\\ \\beta=\\frac{\\Omega}{2}-1',
      note:'$B_c$ is Carson\'s bandwidth. $\\Omega$ says how many times the message bandwidth the channel uses.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The gain in terms of bandwidth', tex:'\\frac{(S/N)_o}{(S/N)_b}=3P_{m_n}\\Bigl(\\frac{\\Omega}{2}-1\\Bigr)^2\\approx\\frac34P_{m_n}\\,\\Omega^2,\\qquad \\Omega\\gg2',
        note:'Double the bandwidth of wideband FM and the output SNR grows about $4$ times, or $6$ dB. AM, DSB-SC and SSB have no such trade.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A tone is sent by FM with $\\beta_f=5$.<div class="nsep"></div>What is $\\Omega$, and the gain over baseband?',
        ask:{key:'m5-bw-trade', choices:['$\\Omega=10$, $15.7$ dB','$\\Omega=12$, $15.7$ dB','$\\Omega=12$, $18.8$ dB'], answer:1,
          why:'$\\Omega=2(5+1)=12$ and $3\\times25\\times0.5=37.5$, or $15.7$ dB.'}}]}
  ]}
]},

{ id:'m5-ex-fm', module:'M5', nav:'Worked example · power for an FM link (1/2)', title:'Worked example: power for an FM link (1/2)',
  objective:'Find the bandwidth, the gain over baseband and the baseband SNR an FM link needs for a target output SNR.',
  keywords:'worked example fm link beta 4 w 10 khz carson bandwidth 100 khz gain 24 13.8 db required baseband snr 36.2 db',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: Power for an FM Link (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExFm(0),
      caption:'Gain over baseband for the tone: FM (green) and PM (dashed). At $\\beta=4$, FM gains $13.8$ dB and PM $9.0$ dB.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A tone with $W=10$ kHz is sent by FM with $\\beta_f=4$. The channel attenuates by $70$ dB and adds noise with $N_0/2=10^{-14}$ W/Hz.<div class="nsep"></div>Find $B_c$ and $P_T$ for $(S/N)_o=50$ dB. Then repeat for PM with $\\beta_p=4$. What is $B_c$?',
      ask:{key:'m5-ex-fm', choices:['$80$ kHz','$100$ kHz','$120$ kHz'], answer:1,
        why:'$B_c=2(\\beta+1)W=2\\times5\\times10=100$ kHz.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Bandwidth and gain', tex:'\\begin{aligned}B_c&=2(4+1)\\times10\\ \\text{kHz}=100\\ \\text{kHz}\\\\3\\beta_f^2P_{m_n}&=3\\times16\\times0.5=24\\ \\ (13.8\\ \\text{dB})\\end{aligned}',
        note:'A tone has $P_{m_n}=\\tfrac12$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The baseband SNR needed', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_b=\\frac{10^{5}}{24}=4167\\ \\ (36.2\\ \\text{dB})',
        note:'$50$ dB is $10^5$. In dB: $50-13.8=36.2$.'}]}
  ]}
]},

{ id:'m5-ex-fm-b', module:'M5', nav:'Worked example · power for an FM link (2/2)', title:'Worked example: power for an FM link (2/2)',
  objective:'Turn the baseband SNR into the transmitter power for FM and for PM, and check the strong-carrier condition.',
  keywords:'worked example fm transmitter power 8.33 w pm 25 w received power n0 w strong carrier check factor three common error',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: Power for an FM Link (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExFm(1),
      caption:'$(S/N)_o$ against $P_T$: FM (green) and PM (dashed), $4.8$ dB apart. The red line is the $50$ dB target.'}
  ], right:[
    {t:'eq', label:'Step 3 · FM transmitter power', tex:'\\begin{aligned}P_R&=\\Bigl(\\frac{S}{N}\\Bigr)_bN_0W=4167\\times2\\times10^{-10}=8.33\\times10^{-7}\\ \\text{W}\\\\P_T&=10^{7}P_R=8.33\\ \\text{W}\\end{aligned}',
      note:'$N_0W=2\\times10^{-14}\\times10^{4}$. A loss of $70$ dB is a factor $10^7$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · PM with the same index', tex:'\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_b&=\\frac{10^5}{\\beta_p^2P_{m_n}}=\\frac{10^5}{8}=12500\\\\P_R&=12500\\times2\\times10^{-10}=2.5\\times10^{-6}\\ \\text{W},\\quad P_T=10^7P_R=25\\ \\text{W}\\\\\\text{FM check: }\\frac{P_R}{N_0B_c}&=\\frac{8.33\\times10^{-7}}{2\\times10^{-14}\\times10^5}=417\\end{aligned}',
        note:'PM needs the same bandwidth and three times the power. The last line shows the FM carrier is strong.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Drop the $3$ in the FM result and $P_T$ comes out $25$ W. That is the PM answer, not the FM one.'}]}
  ]}
]},

REAL_FM,

{ id:'m5-lab-fm', module:'M5', nav:'Laboratory {lab} · Noise in FM and PM', title:'Laboratory {lab} · Noise in FM and PM',
  objective:'Compare the output noise of PM and FM across the receiver band. See how the lowpass filter and the index set the output SNR.',
  keywords:'laboratory fm pm output noise psd f squared lowpass filter fraction of noise kept modulation index gain bandwidth ratio',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · Angle modulation'},
  {t:'title', text:'Laboratory {lab} · Noise in FM and PM'},
  {t:'lede', text:'Pick PM or FM and set the modulation index. Watch how much of the demodulated noise the message filter keeps.'},
  {t:'lab', id:'FN'}
]},

{ id:'m5-code-fm', module:'M5', nav:'Code · angle modulation', title:'Angle modulation in code',
  objective:'Compute the gain of FM and PM over baseband, the transmitter power of an FM link, and simulate the noise at an FM discriminator.',
  keywords:'code matlab python program fm pm gain beta transmitter power discriminator simulation output noise power w cubed',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 6 · Angle modulation in code'},
  {t:'title', text:'Angle modulation in code'},
  {t:'raw', html:()=>CODEBANK.page('m5-code-fm')}
]},

/* ---------------------------------------------------------------- 5.4 ---- */
{ id:'m5-threshold', module:'M5', nav:'The threshold effect in FM', title:'The threshold effect in FM',
  objective:'Explain why FM fails when the noise is comparable to the carrier, and state the threshold rule with its meaning in the transmission band.',
  keywords:'threshold effect fm clicks phase jump 2 pi noise phasor circles origin 20 beta plus 1 carrier to noise ratio 10 db empirical',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Threshold and pre-emphasis'},
  {t:'title', text:'The Threshold Effect in FM'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figThreshold,
      caption:'$(S/N)_o$ of a tone against $(S/N)_b$ for $\\beta=3$ and $\\beta=6$. Each line holds above its threshold (red dot). Below it (dotted) the formula fails and the output collapses.'}
  ], right:[
    {t:'eq', label:'Step 1 · A weak carrier', tex:'V_n(t)\\gtrsim A_c\\ \\Longrightarrow\\ \\theta(t)\\text{ can jump by }2\\pi',
      note:'When the noise phasor is as long as the carrier, the sum can circle the origin. The discriminator then puts out a spike, heard as a click.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The threshold rule', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_{b,\\text{th}}=20(\\beta+1)',
        note:'This rule comes from measurement, not from a derivation. Above it the result $3\\beta_f^2P_{m_n}(S/N)_b$ holds.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Meaning in the transmission band', tex:'\\frac{P_R}{N_0B_c}=\\frac{20(\\beta+1)N_0W}{N_0\\cdot2(\\beta+1)W}=10\\quad(10\\ \\text{dB})',
        note:'At threshold, $P_R=20(\\beta+1)N_0W$. The carrier is then $10$ dB above the noise in the band $B_c$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'An FM link uses $\\beta_f=6$.<div class="nsep"></div>What is the threshold $(S/N)_{b,\\text{th}}$ in dB?',
        ask:{key:'m5-threshold', choices:['$18.5$ dB','$21.5$ dB','$24.5$ dB'], answer:1,
          why:'$20(6+1)=140$, and $10\\log_{10}140=21.5$ dB.'}}]}
  ]}
]},

{ id:'m5-thresh-design', module:'M5', nav:'Designing at the threshold', title:'Designing at the threshold',
  objective:'Find the largest modulation index a received power allows, and the output SNR of an FM system that works at its threshold.',
  keywords:'threshold design largest beta received power output snr at threshold 60 beta squared beta plus 1 p mn minimum power',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Threshold and pre-emphasis'},
  {t:'title', text:'Designing at the Threshold'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figThreshDesign,
      caption:'The output SNR of a tone when the system sits at its threshold, $30\\beta^2(\\beta+1)$, in dB. At $\\beta=4$ it is $33.8$ dB.'}
  ], right:[
    {t:'eq', label:'Step 1 · The largest index', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_b\\ge20(\\beta+1)\\ \\Longrightarrow\\ \\beta\\le\\frac{(S/N)_b}{20}-1',
      note:'A larger $\\beta$ gives more gain, but its threshold must stay below the baseband SNR the link provides.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Output SNR at threshold', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_o=3\\beta^2P_{m_n}\\cdot20(\\beta+1)=60\\beta^2(\\beta+1)P_{m_n}',
        note:'Put $(S/N)_b=20(\\beta+1)$ into the FM result.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Using it', tex:'60\\beta^2(\\beta+1)P_{m_n}=\\Bigl(\\frac{S}{N}\\Bigr)_{o,\\text{target}}\\ \\Longrightarrow\\ \\beta,\\quad P_R=20(\\beta+1)N_0W',
        note:'Solve the cubic for $\\beta$. The received power at threshold is then the least power that meets the target.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A tone is sent by FM with $\\beta=4$, at its threshold.<div class="nsep"></div>What is $(S/N)_o$?',
        ask:{key:'m5-thresh-design', choices:['$27.8$ dB','$33.8$ dB','$39.8$ dB'], answer:1,
          why:'$60\\times16\\times5\\times0.5=2400$, and $10\\log_{10}2400=33.8$ dB.'}}]}
  ]}
]},

{ id:'m5-ex-thresh', module:'M5', nav:'Worked example · FM design with a threshold (1/2)', title:'Worked example: FM design with a threshold (1/2)',
  objective:'Find the modulation index a bandwidth limit allows, the baseband SNR needed for a target, and check it against the threshold.',
  keywords:'worked example fm design bandwidth limit 70 khz beta 6 gain 27 baseband snr 370 threshold 140 check',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: FM Design with a Threshold (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExThresh(0),
      caption:'Output SNR at threshold, $15\\beta^2(\\beta+1)$, against $\\beta$. The red line is the $40$ dB target, and the amber line the bandwidth limit $\\beta\\le6$.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A message with $W=5$ kHz and $P_{m_n}=0.25$ is sent by FM in at most $70$ kHz. The channel loses $50$ dB and adds $N_0/2=0.5\\times10^{-10}$ W/Hz.<div class="nsep"></div>Find $P_T$ for $(S/N)_o=40$ dB, then without the bandwidth limit. What is the largest $\\beta$?',
      ask:{key:'m5-ex-thresh', choices:['$6$','$7$','$13$'], answer:0,
        why:'$2(\\beta+1)\\times5\\le70$ gives $\\beta+1\\le7$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Index and gain', tex:'\\begin{aligned}2(\\beta+1)W\\le70\\ \\text{kHz}\\ &\\Rightarrow\\ \\beta+1\\le\\frac{70}{2\\times5}=7\\ \\Rightarrow\\ \\beta=6\\\\3\\beta^2P_{m_n}&=3\\times36\\times0.25=27\\ \\ (14.3\\ \\text{dB})\\end{aligned}',
        note:'The bandwidth $2(\\beta+1)W$ limits the index. The largest index gives the largest gain inside the band.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Baseband SNR and the threshold', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_b=\\frac{10^4}{27}=370.4\\ \\ (25.7\\ \\text{dB})\\ >\\ 20(6+1)=140',
        note:'The link sits $4.2$ dB above its threshold of $21.5$ dB, so the FM result holds.'}]}
  ]}
]},

{ id:'m5-ex-thresh-b', module:'M5', nav:'Worked example · FM design with a threshold (2/2)', title:'Worked example: FM design with a threshold (2/2)',
  objective:'Find the transmitter power with the bandwidth limit, and the least power without it by designing at the threshold.',
  keywords:'worked example fm transmitter power 18.5 w threshold design cubic beta 8.41 9.4 w bandwidth 94 khz common error',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: FM Design with a Threshold (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExThresh(1),
      caption:'$P_T$ for $40$ dB against $\\beta$. Left of $\\beta=8.41$ the target sets it, right of it the threshold does. The bandwidth limit gives $18.5$ W, the best design $9.4$ W.'}
  ], right:[
    {t:'eq', label:'Step 3 · With the bandwidth limit', tex:'\\begin{aligned}P_R&=370.4\\times N_0W=370.4\\times5\\times10^{-7}=1.85\\times10^{-4}\\ \\text{W}\\\\P_T&=10^{5}P_R=18.5\\ \\text{W}\\end{aligned}',
      note:'$N_0W=10^{-10}\\times5000$. A loss of $50$ dB is a factor $10^5$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Without it: design at threshold', tex:'\\begin{aligned}60\\beta^2(\\beta+1)\\times0.25&=10^4\\ \\Longrightarrow\\ \\beta=8.415\\\\\\text{Check: }15(8.415)^3+15(8.415)^2&=1.00\\times10^4\\\\P_T&=10^5\\times20(9.415)\\times5\\times10^{-7}=9.4\\ \\text{W}\\end{aligned}',
        note:'Solve $15\\beta^3+15\\beta^2=10^4$ numerically. The bandwidth grows to $2(9.415)(5)=94$ kHz.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Skip the threshold check. For a $30$ dB target with $\\beta=6$, $(S/N)_b=37$ falls below $140$, and the FM result no longer holds.'}]}
  ]}
]},

{ id:'m5-preemph', module:'M5', nav:'Pre-emphasis and de-emphasis', title:'Pre-emphasis and de-emphasis',
  objective:'Explain why FM lifts the high message frequencies before sending, and write the pre-emphasis and de-emphasis filters.',
  keywords:'pre-emphasis de-emphasis filter h p h d 1 plus j f over f0 rc time constant 75 us 2122 hz noise psd after de-emphasis',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Threshold and pre-emphasis'},
  {t:'title', text:'Pre-emphasis and De-emphasis'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['the problem','the filters','the result']}, svg:figPreemph,
      caption:'Audio has little power at high frequency, where FM noise is largest. Step on: the two filters, then the noise after de-emphasis (green), flat above $f_0$.'}
  ], right:[
    {t:'eq', label:'Step 1 · The two filters', tex:'H_p(f)=1+j\\frac{f}{f_0},\\qquad H_d(f)=\\frac{1}{1+jf/f_0}',
      note:'$H_pH_d=1$, so the message passes both and comes out unchanged. Audio has little power near $W$, so pre-emphasis barely raises the peak deviation. We take $\\beta$ and the bandwidth as unchanged.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The corner frequency', tex:'f_0=\\frac{1}{2\\pi\\tau}=\\frac{1}{2\\pi\\times75\\times10^{-6}}=2122\\ \\text{Hz}',
        note:'$\\tau=RC$ is the time constant of the filter. FM broadcasting in the Americas uses $75$ $\\mu$s.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The noise after de-emphasis', tex:'S_{n_{PD}}(f)=\\frac{N_0f^2}{A_c^2}\\,|H_d(f)|^2=\\frac{N_0f^2/A_c^2}{1+f^2/f_0^2},\\qquad |f|<W',
        note:'The noise passes only $H_d$. Above $f_0$ the noise PSD levels off at $N_0f_0^2/A_c^2$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A de-emphasis filter has $\\tau=50$ $\\mu$s.<div class="nsep"></div>What is its corner frequency?',
        ask:{key:'m5-preemph', choices:['$2122$ Hz','$3183$ Hz','$20$ kHz'], answer:1,
          why:'$f_0=1/(2\\pi\\times50\\times10^{-6})=3183$ Hz.'}}]}
  ]}
]},

{ id:'m5-preemph-gain', module:'M5', nav:'The gain of de-emphasis', title:'The gain of de-emphasis',
  objective:'Integrate the de-emphasised noise spectrum, and find the factor by which pre-emphasis lowers the output noise of FM.',
  keywords:'de-emphasis gain integral arctan noise power 2 n0 f0 cubed ratio w over f0 cubed over 3 w over f0 minus arctan 13 db',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Threshold and pre-emphasis'},
  {t:'title', text:'The Gain of De-emphasis'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figPreGain,
      caption:'Noise reduction against $W/f_0$. At $W=15$ kHz, $75$ $\\mu$s ($W/f_0=7.07$) gives $13.2$ dB and $50$ $\\mu$s ($4.71$) gives $10.2$ dB.'}
  ], right:[
    {t:'eq', label:'Step 1 · Split the integrand', tex:'\\frac{f^2}{1+f^2/f_0^2}=\\frac{f_0^2f^2}{f_0^2+f^2}=f_0^2\\Bigl[1-\\frac{f_0^2}{f_0^2+f^2}\\Bigr]',
      note:'Multiply top and bottom by $f_0^2$, then write $f^2=(f_0^2+f^2)-f_0^2$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Integrate', tex:'\\begin{aligned}P_{n_{PD}}&=\\frac{2N_0}{A_c^2}\\,f_0^2\\Bigl[f-f_0\\arctan\\frac{f}{f_0}\\Bigr]_0^W\\\\&=\\frac{2N_0f_0^3}{A_c^2}\\Bigl[\\frac{W}{f_0}-\\arctan\\frac{W}{f_0}\\Bigr]\\end{aligned}',
        note:'The integrand is even, so take twice $\\int_0^W$. Use $\\int\\frac{df}{f_0^2+f^2}=\\frac{1}{f_0}\\arctan\\frac{f}{f_0}$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Key result · Noise reduction', result:true, tex:'\\frac{2N_0W^3/(3A_c^2)}{P_{n_{PD}}}=\\frac{(W/f_0)^3}{3\\bigl[W/f_0-\\arctan(W/f_0)\\bigr]}',
        note:'The signal is unchanged, so $(S/N)_o$ grows by this factor.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'$f_0$ is moved above $W$.<div class="nsep"></div>Does the noise reduction grow or shrink?',
        ask:{key:'m5-preemph-gain', choices:['grow','shrink'], answer:1,
          why:'With $W/f_0<1$ the filter hardly acts inside the band, and the factor falls toward $1$.'}}]}
  ]}
]},

{ id:'m5-ex-preemph', module:'M5', nav:'Worked example · de-emphasis in an FM receiver (1/2)', title:'Worked example: de-emphasis in an FM receiver (1/2)',
  objective:'Find the corner frequency of a de-emphasis filter and the noise reduction it gives an FM receiver.',
  keywords:'worked example de-emphasis 50 us 3183 hz w 15 khz w over f0 4.712 arctan 1.3617 noise reduction 10.4 10.2 db',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: De-emphasis in an FM Receiver (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExPre(0),
      caption:'Output noise without de-emphasis (dashed) and with it (green, shaded). The shaded area is $10.4$ times smaller than the area under the dashed curve.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'An FM receiver with $W=15$ kHz, $\\beta_f=4$ and an audio message with $P_{m_n}=0.5$ uses a matched pre-emphasis and de-emphasis pair with $\\tau=50$ $\\mu$s. The audio has little power near $W$, so take the peak deviation as unchanged. It works at $(S/N)_b=25$ dB.<div class="nsep"></div>Find the noise reduction and $(S/N)_o$. Is the link above threshold?',
      ask:{key:'m5-ex-preemph', choices:['yes','no'], answer:0,
        why:'$20(4+1)=100$, or $20$ dB, which is below $25$ dB.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Corner and ratio', tex:'f_0=\\frac{1}{2\\pi\\times50\\times10^{-6}}=3183\\ \\text{Hz},\\qquad \\frac{W}{f_0}=2\\pi(50\\times10^{-6})(15000)=4.7124',
        note:'$f_0=1/(2\\pi\\tau)$, with $\\tau$ in seconds.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Noise reduction', tex:'\\frac{4.7124^3}{3\\,[4.7124-\\arctan4.7124]}=\\frac{104.6}{3\\times3.351}=10.41\\ \\ (10.2\\ \\text{dB})',
        note:'$\\arctan4.712=1.3617$ rad. Set the calculator to radians.'}]}
  ]}
]},

{ id:'m5-ex-preemph-b', module:'M5', nav:'Worked example · de-emphasis in an FM receiver (2/2)', title:'Worked example: de-emphasis in an FM receiver (2/2)',
  objective:'Add the FM gain and the de-emphasis gain to the baseband SNR, and check the noise reduction by its two integrals.',
  keywords:'worked example fm gain 24 13.8 db de-emphasis 10.2 db output snr 49 db check integrals common error f0 equals 1 over tau',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: De-emphasis in an FM Receiver (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExPre(1),
      caption:'The SNR at each stage: $25.0$ dB at baseband, $38.8$ dB after the FM gain, $49.0$ dB after de-emphasis.'}
  ], right:[
    {t:'eq', label:'Step 3 · Add the gains in dB', tex:'\\begin{aligned}3\\beta_f^2P_{m_n}&=3\\times16\\times0.5=24\\ \\ (13.8\\ \\text{dB})\\\\\\Bigl(\\frac{S}{N}\\Bigr)_o&=25+13.8+10.2=49.0\\ \\text{dB}\\end{aligned}',
      note:'Gains multiply, so their decibels add.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Check · The two integrals', tex:'\\frac{W^3/3}{f_0^3\\bigl[W/f_0-\\arctan(W/f_0)\\bigr]}=\\frac{1.125\\times10^{12}}{3.225\\times10^{10}\\times3.351}=10.41',
        note:'The same ratio from the noise powers of the last slides, with $2N_0/A_c^2$ cancelled.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Take $f_0=1/\\tau=20$ kHz. Then $W/f_0=0.75$ and the gain comes out $1.32$, or $1.2$ dB, far too small.'}]}
  ]}
]},

REAL_PRE,

{ id:'m5-lab-thresh', module:'M5', nav:'Laboratory {lab} · Threshold and de-emphasis', title:'Laboratory {lab} · Threshold and de-emphasis',
  objective:'Move an FM receiver across its threshold, and see how de-emphasis lowers the output noise.',
  keywords:'laboratory fm threshold 20 beta plus 1 baseband snr output snr valid region de-emphasis 75 us 50 us noise psd',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · Threshold and pre-emphasis'},
  {t:'title', text:'Laboratory {lab} · Threshold and de-emphasis'},
  {t:'lede', text:'Set the index and the baseband SNR, and switch the pre-emphasis and de-emphasis pair on. The output SNR is shown only where the receiver is above threshold.'},
  {t:'lab', id:'TH'}
]},

{ id:'m5-code-thresh', module:'M5', nav:'Code · threshold and pre-emphasis', title:'Threshold and pre-emphasis in code',
  objective:'Design an FM link at its threshold, compute the gain of de-emphasis, and simulate the clicks of a discriminator below threshold.',
  keywords:'code matlab python program fm threshold design cubic roots de-emphasis gain arctan simulation clicks carrier to noise ratio',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 6 · Threshold and pre-emphasis in code'},
  {t:'title', text:'Threshold and pre-emphasis in code'},
  {t:'raw', html:()=>CODEBANK.page('m5-code-thresh')}
]},

/* ---------------------------------------------------------------- 5.5 ---- */
{ id:'m5-cmp-bw', module:'M5', nav:'Bandwidth efficiency', title:'Bandwidth efficiency',
  objective:'Compare the transmission bandwidth of SSB, DSB-SC, conventional AM and FM, and define the bandwidth efficiency.',
  keywords:'comparison bandwidth efficiency ssb w dsb-sc am 2w vsb fm carson 2 beta plus 1 w over b t',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Comparison'},
  {t:'title', text:'Bandwidth Efficiency'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figCmpBw,
      caption:'Transmission bandwidth over message bandwidth. SSB uses $W$, DSB-SC and AM use $2W$, and FM uses $2(\\beta+1)W$: $6W$ at $\\beta=2$, $12W$ at $\\beta=5$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Transmission bandwidth', tex:'B_T=\\begin{cases}W,&\\text{SSB}\\\\2W,&\\text{DSB-SC, AM}\\\\2(\\beta+1)W,&\\text{FM, PM}\\end{cases}',
      note:'VSB lies between SSB and DSB-SC. The FM value is Carson\'s rule.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Bandwidth efficiency', tex:'\\frac{W}{B_T}=1,\\quad\\frac12,\\quad\\frac{1}{2(\\beta+1)}',
        note:'This is the share of the channel the message itself would fill. A busy band, such as short-wave radio, favours SSB.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'A $120$ kHz channel carries a message with $W=8$ kHz by FM.<div class="nsep"></div>What is the largest $\\beta$?',
        ask:{key:'m5-cmp-bw', choices:['$6.5$','$7.5$','$15$'], answer:0,
          why:'$2(\\beta+1)\\times8=120$ gives $\\beta+1=7.5$.'}}]}
  ]}
]},

{ id:'m5-cmp-snr', module:'M5', nav:'Power efficiency', title:'Power efficiency',
  objective:'Compare the output SNR of each system at the same received power, and turn the comparison into transmitter power.',
  keywords:'comparison power efficiency output snr over baseband snr dsb ssb 1 am eta fm 3 beta squared p mn threshold transmitter power ratio',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Comparison'},
  {t:'title', text:'Power Efficiency'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figCmpSnr,
      caption:'$(S/N)_o$ of a tone against $(S/N)_b$: SSB and DSB-SC on one line, AM with $a=1$ dashed, FM with $\\beta=2$ and $\\beta=5$. The FM lines are dotted below threshold.'}
  ], right:[
    {t:'eq', label:'Step 1 · Gain over baseband', tex:'\\frac{(S/N)_o}{(S/N)_b}=\\begin{cases}1,&\\text{DSB-SC, SSB}\\\\\\eta<1,&\\text{AM}\\\\3\\beta_f^2P_{m_n},&\\text{FM above threshold}\\end{cases}',
      note:'These are the key results of the earlier sections, at the same received power.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Transmitter power for equal output', tex:'\\frac{P_{T,\\text{AM}}}{P_{T,\\text{SSB}}}=\\frac{1}{\\eta},\\qquad \\frac{P_{T,\\text{FM}}}{P_{T,\\text{SSB}}}=\\frac{1}{3\\beta_f^2P_{m_n}}',
        note:'$(S/N)_b$ grows in step with $P_T$. A system with gain $g$ needs $1/g$ times the power.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Result', html:'Above threshold and with $3\\beta_f^2P_{m_n}>1$, FM is the most power-efficient and AM the least. FM pays for it in bandwidth.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A tone is sent by AM with $a=1$ or by FM with $\\beta=5$.<div class="nsep"></div>How many dB of power does FM save?',
        ask:{key:'m5-cmp-snr', choices:['$15.7$ dB','$20.5$ dB','$25.2$ dB'], answer:1,
          why:'$37.5\\div\\tfrac13=112.5$, or $20.5$ dB.'}}]}
  ]}
]},

{ id:'m5-cmp-impl', module:'M5', nav:'Ease of implementation', title:'Ease of implementation',
  objective:'Compare the receivers each system needs, and see why broadcast AM keeps its carrier and FM uses a limiter.',
  keywords:'comparison implementation envelope detector diode rc coherent detector pll carrier recovery ssb filter limiter discriminator',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Comparison'},
  {t:'title', text:'Ease of Implementation'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figCmpImpl,
      caption:'Three receivers. AM needs a diode and an RC filter. DSB-SC and SSB need a local carrier in phase, from a phase-locked loop. FM needs a limiter and a discriminator.'}
  ], right:[
    {t:'note', kind:'def', head:'Conventional AM', html:'The envelope detector needs no carrier at the receiver. One transmitter serves many cheap receivers, so broadcast AM spends power on the carrier.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'DSB-SC and SSB', html:'A phase error costs a DSB-SC detector $\\cos^2\\phi$ of its SNR, so the receiver must recover the carrier. In SSB it mixes in $\\hat m(t)$ and distorts the message. SSB also needs a sharp sideband filter.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'FM', html:'The message is in the phase, so a limiter removes amplitude changes and the transmitter amplifier may be nonlinear.'}]}
  ]}
]},

{ id:'m5-ex-cmp', module:'M5', nav:'Worked example · AM, SSB and FM in one channel (1/2)', title:'Worked example: AM, SSB and FM in one channel (1/2)',
  objective:'Find the baseband SNR of a link, and the output SNR it gives with conventional AM and with SSB.',
  keywords:'worked example comparison channel 120 khz baseband snr 3125 am a 0.9 eta 0.139 output snr 26.4 db ssb 34.9 db',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: AM, SSB and FM in One Channel (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExCmp(0),
      caption:'The output SNR of each system in dB, from the same $5$ kW transmitter.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A message with $W=8$ kHz and $P_{m_n}=0.2$ is sent with $P_T=5$ kW over a $120$ kHz channel. The loss is $80$ dB and $N_0/2=10^{-12}$ W/Hz.<div class="nsep"></div>Find $(S/N)_o$ for AM with $a=0.9$, for SSB, and for FM with the largest $\\beta$. What is $(S/N)_b$?',
      ask:{key:'m5-ex-cmp', choices:['$1563$','$3125$','$6250$'], answer:1,
        why:'$P_R=5\\times10^{3}\\times10^{-8}=5\\times10^{-5}$ W and $N_0W=1.6\\times10^{-8}$ W.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Received power and baseband SNR', tex:'\\begin{aligned}P_R&=P_T\\cdot10^{-80/10}=5\\times10^{3}\\times10^{-8}=5\\times10^{-5}\\ \\text{W}\\\\\\Bigl(\\frac{S}{N}\\Bigr)_b&=\\frac{P_R}{N_0W}=\\frac{5\\times10^{-5}}{2\\times10^{-12}\\times8000}=3125\\ \\ (34.9\\ \\text{dB})\\end{aligned}',
        note:'This is also the SSB output SNR, in $8$ kHz of the channel.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Conventional AM', tex:'\\eta=\\frac{0.81\\times0.2}{1+0.162}=0.1394,\\qquad \\Bigl(\\frac{S}{N}\\Bigr)_o=0.1394\\times3125=435.6\\ \\ (26.4\\ \\text{dB})',
        note:'AM uses $16$ kHz and loses $8.6$ dB against SSB.'}]}
  ]}
]},

{ id:'m5-ex-cmp-b', module:'M5', nav:'Worked example · AM, SSB and FM in one channel (2/2)', title:'Worked example: AM, SSB and FM in one channel (2/2)',
  objective:'Find the largest FM index the channel allows, check the threshold, and compare the FM output SNR with AM.',
  keywords:'worked example fm beta 6.5 threshold 150 output snr 49 db gain over am 22.6 db common error',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: AM, SSB and FM in One Channel (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExCmp(1),
      caption:'FM output SNR at $(S/N)_b=3125$ against $\\beta$. The channel limits $\\beta$ to $6.5$ (amber), where $(S/N)_o=49.0$ dB.'}
  ], right:[
    {t:'eq', label:'Step 3 · Index and threshold', tex:'2(\\beta+1)\\times8=120\\ \\Longrightarrow\\ \\beta=6.5,\\qquad 20(\\beta+1)=150<3125',
      note:'The link is $13.2$ dB above its threshold, so the FM result holds.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · FM output and the comparison', tex:'\\begin{aligned}\\Bigl(\\frac{S}{N}\\Bigr)_o&=3\\times6.5^2\\times0.2\\times3125=25.35\\times3125=79219\\ \\ (49.0\\ \\text{dB})\\\\\\frac{25.35}{0.139}&=182\\ \\ (22.6\\ \\text{dB over AM})\\end{aligned}',
        note:'FM fills the whole $120$ kHz to earn this gain.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Use $a^2=0.9$ in $\\eta$ instead of $0.81$. The efficiency then comes out $0.153$ and the AM answer $0.4$ dB too high.'}]}
  ]}
]},

REAL_CMP,

{ id:'m5-lab-cmp', module:'M5', nav:'Laboratory {lab} · Comparing analog systems', title:'Laboratory {lab} · Comparing analog systems',
  objective:'Compare the output SNR and the bandwidth of SSB, conventional AM and FM at one received power.',
  keywords:'laboratory comparison ssb am fm output snr baseband snr modulation index threshold bandwidth ratio power efficiency',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · Comparison'},
  {t:'title', text:'Laboratory {lab} · Comparing analog systems'},
  {t:'lede', text:'Set the baseband SNR, the AM index and the FM index. The three systems are compared at the same received power.'},
  {t:'lab', id:'CP'}
]},

{ id:'m5-code-cmp', module:'M5', nav:'Code · comparison', title:'Comparison in code',
  objective:'Compute the output SNR of AM, SSB and FM in one channel and the power each needs for a target. Compare the two efficiencies.',
  keywords:'code matlab python program comparison am ssb fm output snr transmitter power bandwidth efficiency power efficiency table',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 6 · Comparison in code'},
  {t:'title', text:'Comparison in code'},
  {t:'raw', html:()=>CODEBANK.page('m5-code-cmp')}
]},

/* ---------------------------------------------------------------- 5.6 ---- */
{ id:'m5-thermal', module:'M5', nav:'Thermal noise', title:'Thermal noise',
  objective:'Write the spectrum of the noise voltage of a resistor and find its flat low-frequency form. Find the noise density it delivers to a matched load.',
  keywords:'thermal noise resistor planck spectrum 2rkt kt over h 6 thz matched load kt over 2 n0 equals kt 290 k 4e-21 boltzmann',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Noise figure and loss'},
  {t:'title', text:'Thermal Noise'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figThermal,
      caption:'The noise spectrum of a resistor over its flat value, at $290$ K and at $30$ K. It is flat while $hf\\ll kT$, which holds at every radio frequency.'}
  ], right:[
    {t:'eq', label:'Step 1 · The noise voltage of a resistor', tex:'S_R(f)=\\frac{2Rh|f|}{e^{h|f|/kT}-1}\\ \\ \\text{V}^2/\\text{Hz}',
      note:'$k=1.38\\times10^{-23}$ J/K is Boltzmann\'s constant, $h=6.63\\times10^{-34}$ J$\\cdot$s Planck\'s constant, and $T$ is in kelvin.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Below a few terahertz', tex:'\\frac{h|f|}{kT}\\ll1:\\quad e^{h|f|/kT}-1\\approx\\frac{h|f|}{kT}\\ \\Longrightarrow\\ S_R(f)\\approx2RkT',
        note:'Use $e^x\\approx1+x$ for small $x$. At $290$ K, $kT/h=6\\times10^{12}$ Hz, so the noise is white at radio frequencies.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Into a matched load', tex:'S_n(f)=\\frac{S_R(f)}{4R}=\\frac{kT}{2}\\ \\ \\text{W/Hz}\\ \\Longrightarrow\\ N_0=kT',
        note:'A source of resistance $R$ gives a load $R$ half its voltage, so a quarter of $S_R/R$. At $T_0=290$ K, $N_0=4\\times10^{-21}$ W/Hz.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A receiver is cooled from $290$ K to $29$ K.<div class="nsep"></div>By how much does $N_0$ fall?',
        ask:{key:'m5-thermal', choices:['$3$ dB','$10$ dB','$20$ dB'], answer:1,
          why:'$N_0=kT$ falls with $T$, by a factor $10$, or $10$ dB.'}}]}
  ]}
]},

{ id:'m5-noise-bw', module:'M5', nav:'Noise-equivalent bandwidth', title:'Noise-equivalent bandwidth',
  objective:'Define the noise-equivalent bandwidth of a filter, and find it for an RC lowpass filter.',
  keywords:'noise equivalent bandwidth b neq filter output noise power g n0 b neq rc lowpass pi over 2 f3 rectangle same area',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Noise figure and loss'},
  {t:'title', text:'Noise-Equivalent Bandwidth'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figNoiseBw,
      caption:'$|H(f)|^2$ of an RC lowpass filter (amber) and the ideal filter of the same peak and the same area (violet, dashed). Its width is $B_{\\text{neq}}=\\tfrac{\\pi}{2}f_3$.'}
  ], right:[
    {t:'eq', label:'Step 1 · White noise through a filter', tex:'P_{n_o}=\\frac{N_0}{2}\\int_{-\\infty}^{\\infty}|H(f)|^2\\,df',
      note:'The output PSD is $\\frac{N_0}{2}|H(f)|^2$. Its area is the output power.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · The definition', tex:'B_{\\text{neq}}=\\frac{1}{2G}\\int_{-\\infty}^{\\infty}|H(f)|^2\\,df,\\quad G=\\max|H(f)|^2\\ \\Longrightarrow\\ P_{n_o}=GN_0B_{\\text{neq}}',
        note:'An ideal filter of gain $G$ and width $B_{\\text{neq}}$ passes the same noise power.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · An RC lowpass filter', tex:'\\int_{-\\infty}^{\\infty}\\frac{df}{1+(f/f_3)^2}=f_3\\bigl[\\arctan u\\bigr]_{-\\infty}^{\\infty}=\\pi f_3\\ \\Longrightarrow\\ B_{\\text{neq}}=\\frac{\\pi}{2}f_3',
        note:'Substitute $u=f/f_3$, $df=f_3\\,du$, with the same infinite limits. Here $G=1$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'An RC filter has $f_3=10$ kHz.<div class="nsep"></div>What is its noise-equivalent bandwidth?',
        ask:{key:'m5-noise-bw', choices:['$10$ kHz','$15.7$ kHz','$31.4$ kHz'], answer:1,
          why:'$B_{\\text{neq}}=\\tfrac{\\pi}{2}\\times10=15.7$ kHz.'}}]}
  ]}
]},

{ id:'m5-noise-temp', module:'M5', nav:'Effective noise temperature', title:'Effective noise temperature',
  objective:'Describe the internal noise of an amplifier by an input temperature, and find its effect on the signal-to-noise ratio.',
  keywords:'effective noise temperature t e amplifier internal noise referred to input g k b t plus t e snr degradation one plus t e over t',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Noise figure and loss'},
  {t:'title', text:'Effective Noise Temperature'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figNoiseTemp,
      caption:'The internal noise of the amplifier is moved to its input as a second source of temperature $T_e$. The output noise is then that of a noiseless amplifier fed at $T+T_e$.'}
  ], right:[
    {t:'eq', label:'Step 1 · Output noise of a real amplifier', tex:'P_{n_o}=GkTB_{\\text{neq}}+P_{n_i}',
      note:'The first term is the source noise, $N_0=kT$, amplified. $P_{n_i}$ is the noise the amplifier adds.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Define the temperature', tex:'T_e=\\frac{P_{n_i}}{GkB_{\\text{neq}}}\\ \\Longrightarrow\\ P_{n_o}=GkB_{\\text{neq}}(T+T_e)',
        note:'$T_e$ is the source temperature that would give the same added noise.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · The SNR it costs', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_o=\\frac{GP_s}{GkB_{\\text{neq}}(T+T_e)}=\\frac{(S/N)_i}{1+T_e/T}',
        note:'$(S/N)_i=P_s/(kTB_{\\text{neq}})$ is the SNR at the input. The amplifier can only lower it.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'An amplifier with $T_e=50$ K is fed by an antenna at $T=50$ K.<div class="nsep"></div>How many dB of SNR does it cost?',
        ask:{key:'m5-noise-temp', choices:['$1$ dB','$3$ dB','$6$ dB'], answer:1,
          why:'$1+T_e/T=2$, or $3$ dB.'}}]}
  ]}
]},

{ id:'m5-noise-fig', module:'M5', nav:'Noise figure', title:'Noise figure',
  objective:'Define the noise figure from the effective noise temperature at the standard temperature, and relate it to the loss of SNR.',
  keywords:'noise figure f equals 1 plus t e over t0 290 k snr in over snr out decibels noise figure db',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Noise figure and loss'},
  {t:'title', text:'Noise Figure'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figNoiseFig,
      caption:'The SNR an amplifier costs, $-10\\log_{10}F$, against $T_e$ for a source at $290$ K. At $T_e=290$ K the SNR halves: $F=2$, or $3$ dB.'}
  ], right:[
    {t:'eq', label:'Step 1 · The definition', tex:'F=1+\\frac{T_e}{T_0},\\qquad T_0=290\\ \\text{K}',
      note:'The noise figure fixes the source temperature at $T_0$, so amplifiers can be compared.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Meaning', tex:'T=T_0:\\quad \\Bigl(\\frac{S}{N}\\Bigr)_o=\\frac{(S/N)_i}{1+T_e/T_0}=\\frac{(S/N)_i}{F}',
        note:'Put $T=T_0$ in the last slide. $F\\ge1$, and a noiseless amplifier has $F=1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · In decibels', tex:'F_{\\text{dB}}=10\\log_{10}F,\\qquad T_e=(F-1)T_0',
        note:'For $F=6$ dB, $F=3.98$ and $T_e=(10^{0.6}-1)\\times290=865$ K.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'An amplifier has $T_e=145$ K.<div class="nsep"></div>What is its noise figure?',
        ask:{key:'m5-noise-fig', choices:['$1.0$ dB','$1.8$ dB','$3.0$ dB'], answer:1,
          why:'$F=1+145/290=1.5$, and $10\\log_{10}1.5=1.8$ dB.'}}]}
  ]}
]},

{ id:'m5-friis', module:'M5', nav:'Cascaded amplifiers', title:'Cascaded amplifiers',
  objective:'Derive the effective noise temperature and the noise figure of two amplifiers in cascade, and extend the result to any number of stages.',
  keywords:'friis formula cascade noise figure f1 plus f2 minus 1 over g1 effective noise temperature te1 plus te2 over g1 first stage',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Noise figure and loss'},
  {t:'title', text:'Cascaded Amplifiers'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['the chain','each stage\'s part']}, svg:figFriis,
      caption:'Three stages in a chain. Step on: the contribution of each stage to $F-1$ for the worked example. A stage counts less the more gain sits before it.'}
  ], right:[
    {t:'eq', label:'Step 1 · Two stages', tex:'P_{n_o}=G_1G_2kB(T+T_{e1})+G_2kBT_{e2}',
      note:'Stage 1 sees the source and its own noise. Stage 2 adds $kBT_{e2}$, amplified by $G_2$ only.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Refer it to the input', tex:'\\begin{aligned}P_{n_o}&=G_1G_2kB\\Bigl(T+T_{e1}+\\frac{T_{e2}}{G_1}\\Bigr)\\ \\Longrightarrow\\ T_e=T_{e1}+\\frac{T_{e2}}{G_1}\\\\F&=1+\\frac{T_e}{T_0}=\\Bigl(1+\\frac{T_{e1}}{T_0}\\Bigr)+\\frac{1}{G_1}\\,\\frac{T_{e2}}{T_0}=F_1+\\frac{F_2-1}{G_1}\\end{aligned}',
        note:'Take out $G_1G_2kB$. Then divide by $T_0$, add $1$, and use $T_{ei}=(F_i-1)T_0$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Key result · Friis formula', result:true, tex:'F=F_1+\\frac{F_2-1}{G_1}+\\frac{F_3-1}{G_1G_2}+\\cdots',
        note:'Gains are ratios, not dB. A low-noise first stage with high gain sets the noise of the whole chain.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'Stage 1 has $F_1=2$, $G_1=10$. Stage 2 has $F_2=11$.<div class="nsep"></div>What is $F$?',
        ask:{key:'m5-friis', choices:['$2$','$3$','$13$'], answer:1,
          why:'$F=2+(11-1)/10=3$.'}}]}
  ]}
]},

{ id:'m5-ex-friis', module:'M5', nav:'Worked example · a receiver front end (1/2)', title:'Worked example: a receiver front end (1/2)',
  objective:'Find the noise figure and noise temperature of a three-stage receiver with the low-noise amplifier first.',
  keywords:'worked example friis lna 20 db 1.5 db mixer loss 6 db if amplifier 30 db 10 db noise figure 2.55 db 232 k',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: A Receiver Front End (1/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExFriis(0),
      caption:'Noise figure of the chain in the two orders. With the LNA first it is $2.55$ dB, with the mixer first $7.77$ dB.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'An LNA ($G=20$ dB, $F=1.5$ dB), a mixer ($G=-6$ dB, $F=6$ dB) and an IF amplifier ($G=30$ dB, $F=10$ dB) are in cascade.<div class="nsep"></div>Find $F$ and $T_e$, then for the mixer first. What is the LNA gain as a ratio?',
      ask:{key:'m5-ex-friis', choices:['$20$','$100$','$1000$'], answer:1,
        why:'$10^{20/10}=100$.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Ratios', tex:'\\begin{aligned}F_1&=10^{1.5/10}=1.413,&G_1&=10^{20/10}=100\\\\F_2&=10^{6/10}=3.981,&G_2&=10^{-6/10}=0.251\\\\F_3&=10^{10/10}=10\\end{aligned}',
        note:'Every gain and figure is a ratio $10^{x/10}$ before Friis is used.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Friis', tex:'\\begin{aligned}F&=1.413+\\frac{2.981}{100}+\\frac{9}{100\\times0.251}=1.413+0.030+0.358\\\\&=1.801\\ \\ (2.55\\ \\text{dB}),\\qquad T_e=0.801\\times290=232\\ \\text{K}\\end{aligned}',
        note:'The mixer adds little, because the LNA gain divides it.'}]}
  ]}
]},

{ id:'m5-ex-friis-b', module:'M5', nav:'Worked example · a receiver front end (2/2)', title:'Worked example: a receiver front end (2/2)',
  objective:'Put the mixer first, find the noise figure again, and see why the low-noise amplifier goes first.',
  keywords:'worked example friis mixer first noise figure 7.77 db 1445 k order of stages common error adding decibels',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: A Receiver Front End (2/2)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExFriis(1),
      caption:'System noise temperature in the two orders: $232$ K with the LNA first, $1445$ K with the mixer first.'}
  ], right:[
    {t:'eq', label:'Step 3 · Mixer first', tex:'\\begin{aligned}F&=3.981+\\frac{0.41254}{0.25119}+\\frac{9}{0.25119\\times100}=3.9811+1.6423+0.3583\\\\&=5.982\\ \\ (7.77\\ \\text{dB}),\\qquad T_e=4.982\\times290=1445\\ \\text{K}\\end{aligned}',
      note:'The LNA term is now divided by the mixer gain $0.251$, so it counts four times more. The IF term keeps the same divisor, $G_1G_2$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Result', html:'The LNA first gives $5.2$ dB less noise figure. The first stage needs low noise and high gain.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Add the noise figures in dB, $1.5+6+10=17.5$ dB. Friis works with ratios, and later stages are divided by the gain before them.'}]}
  ]}
]},

{ id:'m5-tx-loss', module:'M5', nav:'Transmission loss', title:'Transmission loss',
  objective:'Define the loss of a channel, and compare the loss of a cable with the loss of free space as the distance grows.',
  keywords:'transmission loss l equals p t over p r decibels cable db per km free space 4 pi d over lambda squared 20 log d',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Noise figure and loss'},
  {t:'title', text:'Transmission Loss'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figTxLoss,
      caption:'Loss against distance: a cable at $3$ dB/km (amber) and free space at $2$ MHz (violet, dashed). At $15$ km the cable loses $45$ dB, and free space $66.4$ dB at $25$ km.'}
  ], right:[
    {t:'eq', label:'Step 1 · The definition', tex:'L=\\frac{P_T}{P_R},\\qquad L_{\\text{dB}}=10\\log_{10}L=P_{T,\\text{dBW}}-P_{R,\\text{dBW}}',
      note:'In dB, the losses of parts in a row add.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · A cable', tex:'L_{\\text{dB}}=\\alpha d=3\\ \\tfrac{\\text{dB}}{\\text{km}}\\times15\\ \\text{km}=45\\ \\text{dB}',
        note:'Each kilometre loses the same share of the power, so the dB loss grows in step with $d$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · Free space', tex:'L=\\Bigl(\\frac{4\\pi d}{\\lambda}\\Bigr)^2=\\Bigl(\\frac{4\\pi\\times25000}{150}\\Bigr)^2=4.39\\times10^6\\ \\ (66.4\\ \\text{dB})',
        note:'At $2$ MHz, $\\lambda=c/f=150$ m. Doubling $d$ adds $6$ dB.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'Both paths are made twice as long.<div class="nsep"></div>How much loss does each add?',
        ask:{key:'m5-tx-loss', choices:['cable $6$ dB, free space $6$ dB','cable $45$ dB, free space $6$ dB','cable $45$ dB, free space $66$ dB'], answer:1,
          why:'The cable adds $3\\times15$ dB more. Free space goes as $d^2$: $\\times4$, or $6$ dB.'}}]}
  ]}
]},

{ id:'m5-lossy-line', module:'M5', nav:'A lossy line and its amplifier', title:'A lossy line and its amplifier',
  objective:'Treat a lossy line at room temperature as a noisy two-port whose noise figure is its loss. Find the noise figure of a line followed by an amplifier.',
  keywords:'lossy line noise figure equals l attenuator 290 k line followed by amplifier f equals l f a gain 1 over l friis snr after one segment',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Noise figure and loss'},
  {t:'title', text:'A Lossy Line and Its Amplifier'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, frames:{labels:['one segment','K segments']}, svg:figLossyLine,
      caption:'A line of loss $L$ followed by an amplifier of gain $L$ that restores the level. Step on: the same segment repeated $K$ times.'}
  ], right:[
    {t:'eq', label:'Step 1 · The line as a two-port', tex:'G_\\ell=\\frac1L,\\qquad F_\\ell=L\\quad(\\text{line at }T_0)',
      note:'A matched line at $T_0$ delivers $kT_0$ noise, as the source did. The signal falls by $L$, so the SNR falls by $L$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 2 · Line then amplifier', tex:'F=F_\\ell+\\frac{F_a-1}{G_\\ell}=L+\\frac{F_a-1}{1/L}=LF_a',
        note:'Friis with the line first. The amplifier noise is divided by the gain of the line, $1/L$, which multiplies it by $L$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 3 · SNR after one segment', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_1=\\frac{1}{LF_a}\\cdot\\frac{P_T}{N_0B},\\qquad N_0=kT_0',
        note:'$P_T/(N_0B)$ is the SNR at the input of the line. The segment divides it by $F$.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'A line of $20$ dB is followed by an amplifier with $F_a=5$ dB.<div class="nsep"></div>What is $F$ of the pair?',
        ask:{key:'m5-lossy-line', choices:['$5$ dB','$20$ dB','$25$ dB'], answer:2,
          why:'$F=LF_a$, so in dB $20+5=25$ dB.'}}]}
  ]}
]},

{ id:'m5-repeaters', module:'M5', nav:'Repeaters', title:'Repeaters',
  objective:'Find the noise figure of K identical line-and-repeater segments, and compare a repeatered line with one long line.',
  keywords:'repeaters k segments noise figure k l f a minus k minus 1 approximately k l f a snr single link l to the k analog repeater',
  slide:true, steps:3, blocks:[
  {t:'eyebrow', text:'Module 6 · Noise figure and loss'},
  {t:'title', text:'Repeaters'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figRepK,
      caption:'Output SNR of the worked example against the number of segments $K$, for a fixed $P_T$ and $360$ dB of total loss. More repeaters mean less loss per segment.'}
  ], right:[
    {t:'eq', label:'Step 1 · K segments', tex:'F=LF_a+\\frac{LF_a-1}{1}+\\cdots=K\\,LF_a-(K-1)',
      note:'Each segment has $F_s=LF_a$ and gain $\\frac1L\\cdot L=1$. Friis adds $K$ terms $F_s-1$ to the first $1$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Key result · Repeatered line', result:true, tex:'\\Bigl(\\frac{S}{N}\\Bigr)_o\\approx\\frac{1}{K\\,LF_a}\\cdot\\frac{P_T}{N_0B}',
        note:'This holds when $LF_a\\gg1$, so $K-1$ is small against $KLF_a$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · Against one long line', tex:'\\text{one line: }L^K,\\qquad \\text{repeaters: }KL\\quad\\Longrightarrow\\quad K\\,L_{\\text{dB}}\\ \\text{vs}\\ 10\\log_{10}K+L_{\\text{dB}}',
        note:'Without repeaters the losses multiply. With them the noise grows only $K$ times.'}]},
    {t:'reveal', at:3, items:[
      {t:'note', kind:'def', head:'Given', html:'The number of identical segments doubles at a fixed segment loss.<div class="nsep"></div>How much more $P_T$ is needed?',
        ask:{key:'m5-repeaters', choices:['$3$ dB','$6$ dB','$L_{\\text{dB}}$'], answer:0,
          why:'$F\\approx KLF_a$ doubles, so $P_T$ doubles: $3$ dB.'}}]}
  ]}
]},

{ id:'m5-ex-rep', module:'M5', nav:'Worked example · a repeatered cable (1/3)', title:'Worked example: a repeatered cable (1/3)',
  objective:'Set up a long cable link, and find its total loss and the loss of one repeater segment.',
  keywords:'worked example cable 240 km 1.5 db per km 360 db repeaters every 12 km 20 segments 18 db noise figure 6 db',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: A Repeatered Cable (1/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExRep(0),
      caption:'The loss of one $12$ km segment and of the whole $240$ km line. In dB they differ by the factor $K=20$.'}
  ], right:[
    {t:'note', kind:'def', head:'Given', html:'A cable of $240$ km loses $1.5$ dB/km. It carries $B=5$ kHz with $N_0=kT_0=4\\times10^{-21}$ W/Hz, and needs $(S/N)_o=35$ dB. Amplifiers have $F_a=6$ dB.<div class="nsep"></div>Find $P_T$ with one amplifier at the end, then with repeaters every $12$ km. What is the total loss?',
      ask:{key:'m5-ex-rep', choices:['$180$ dB','$360$ dB','$720$ dB'], answer:1,
        why:'$1.5\\times240=360$ dB.'}},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 1 · Losses', tex:'L_{\\text{dB}}=1.5\\times240=360\\ \\text{dB},\\qquad K=\\frac{240}{12}=20,\\quad L_{s,\\text{dB}}=1.5\\times12=18\\ \\text{dB}',
        note:'Each segment is $12$ km, and its loss is $10^{1.8}=63.1$.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Step 2 · The noise floor in dB', tex:'10\\log_{10}(N_0B)=10\\log_{10}(4\\times10^{-21}\\times5000)=-167.0\\ \\text{dBW}',
        note:'Working in dB turns every product of the link into a sum.'}]}
  ]}
]},

{ id:'m5-ex-rep-b', module:'M5', nav:'Worked example · a repeatered cable (2/3)', title:'Worked example: a repeatered cable (2/3)',
  objective:'Find the transmitter power with one amplifier at the end of the line and with twenty repeaters.',
  keywords:'worked example transmitter power single link 234 dbw repeaters k l f a 37 db minus 95 dbw 318 pw',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: A Repeatered Cable (2/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:()=>figExRep(1),
      caption:'$P_T$ in dBW: $234$ dBW with one amplifier at the end, $-95$ dBW with $20$ repeaters.'}
  ], right:[
    {t:'eq', label:'Step 3 · One amplifier at the end', tex:'\\begin{aligned}P_T&=\\Bigl(\\frac{S}{N}\\Bigr)_oLF_aN_0B\\\\P_{T,\\text{dBW}}&=35+360+6-167.0=234.0\\ \\text{dBW}\\end{aligned}',
      note:'Solve the one-segment result for $P_T$, then add the dB values.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Step 4 · Twenty repeaters', tex:'\\begin{aligned}KL_sF_a&=20\\times63.1\\times3.981=5024\\ \\ (37.0\\ \\text{dB})\\\\P_{T,\\text{dBW}}&=35+37.0-167.0=-95.0\\ \\text{dBW}\\end{aligned}',
        note:'As a ratio, $P_T=10^{3.5}\\times5024\\times2\\times10^{-17}=3.18\\times10^{-10}$ W, or $318$ pW.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Result', html:'Repeaters lower the power needed by $329$ dB. One amplifier at the end would need $2.5\\times10^{23}$ W.'}]}
  ]}
]},

{ id:'m5-ex-rep-c', module:'M5', nav:'Worked example · a repeatered cable (3/3)', title:'Worked example: a repeatered cable (3/3)',
  objective:'Check the repeater result with the exact Friis sum, and name the error of reading picowatts.',
  keywords:'worked example check exact k l f a minus k minus 1 5005 difference 0.02 db picowatt common error',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Worked example'},
  {t:'title', text:'Worked Example: A Repeatered Cable (3/3)'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figRepK,
      caption:'At $P_T=318$ pW the output SNR is $35$ dB with $K=20$. Fewer, longer segments fall far below it.'}
  ], right:[
    {t:'eq', label:'Check · The exact sum', tex:'\\begin{aligned}F&=KL_sF_a-(K-1)=5024-19=5005\\\\10\\log_{10}\\frac{5024}{5005}&=0.02\\ \\text{dB}\\end{aligned}',
      note:'The approximation $F\\approx KL_sF_a$ is good because $L_sF_a=251\\gg1$.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Check · Back to the SNR', tex:'\\Bigl(\\frac{S}{N}\\Bigr)_o=\\frac{3.177\\times10^{-10}}{5005\\times2\\times10^{-17}}=3174\\ \\ (35.0\\ \\text{dB})',
        note:'Put $P_T$ back into the key result with the exact $F$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'err', head:'Common error', html:'Read $3.18\\times10^{-10}$ W as $0.318$ pW. One picowatt is $10^{-12}$ W, so it is $318$ pW.'}]}
  ]}
]},

REAL_LOSS,

{ id:'m5-lab-rep', module:'M5', nav:'Laboratory {lab} · Noise figure, loss and repeaters', title:'Laboratory {lab} · Noise figure, loss and repeaters',
  objective:'Build a cable link from segments and amplifiers, and see how the number of repeaters and the amplifier noise figure set the transmitter power.',
  keywords:'laboratory repeaters cable loss segments noise figure friis transmitter power snr k l f a',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · Noise figure and loss'},
  {t:'title', text:'Laboratory {lab} · Noise figure, loss and repeaters'},
  {t:'lede', text:'Set the cable length, the number of segments and the amplifier noise figure. Read the transmitter power the link needs for $35$ dB.'},
  {t:'lab', id:'FR'}
]},

{ id:'m5-code-loss', module:'M5', nav:'Code · noise figure and loss', title:'Noise figure and loss in code',
  objective:'Compute the noise figure of a cascade, the transmitter power of a repeatered cable, and the noise floor of a receiver.',
  keywords:'code matlab python program friis cascade noise figure repeaters transmitter power dbw thermal noise floor kt b',
  slide:true, steps:0, budget:'a code page: the program draws its own figure', blocks:[
  {t:'eyebrow', text:'Module 6 · Noise figure and loss in code'},
  {t:'title', text:'Noise figure and loss in code'},
  {t:'raw', html:()=>CODEBANK.page('m5-code-loss')}
]},

/* ---------------------------------------------------------------- 5.7 ---- */
{ id:'m5-chain', module:'M5', nav:'The SNR chain', title:'The SNR chain',
  objective:'Follow the signal-to-noise ratio of an analog link from the transmitter power to the demodulator output.',
  keywords:'summary snr chain transmitter power loss noise figure baseband snr demodulator gain dsb ssb am fm link budget',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 6 · Summary'},
  {t:'title', text:'The SNR Chain'},
  {t:'cols', ratio:'c-5-7', fill:true, left:[
    {t:'fig', frame:true, svg:figChain5,
      caption:'The channel divides $P_T$ by $L$. The receiver noise $N_0W$, with $N_0=kT_0F$, sets $(S/N)_b$. The demodulator multiplies it by the gain $g$ of the modulation.'}
  ], right:[
    {t:'note', kind:'def', head:'Four steps', html:'<ol class="steps"><li>The channel loses $L$: $P_R=P_T/L$.</li><li>The receiver adds noise of density $N_0=kT_0F$, so $(S/N)_b=P_R/(N_0W)$.</li><li>The modulation sets $g$: $1$, $\\eta$ or $3\\beta^2P_{m_n}$.</li><li>FM needs $(S/N)_b$ above $20(\\beta+1)$.</li></ol>'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Next course', html:'Digital communication replaces the output SNR by the probability of a wrong symbol. The same $P_R/N_0$ sets it.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'$P_T=10$ W, $L=100$ dB, $N_0W=10^{-13}$ W, and a tone by FM with $\\beta=5$.<div class="nsep"></div>What is $(S/N)_o$?',
        ask:{key:'m5-chain', choices:['$40.0$ dB','$55.7$ dB','$60.0$ dB'], answer:1,
          why:'$(S/N)_b=10^{-9}/10^{-13}=10^4$, or $40$ dB, and the gain $37.5$ adds $15.7$ dB.'}}]}
  ]}
]},

{ id:'m5-quick', module:'M5', nav:'Quick check', title:'Quick check',
  objective:'Check the module ideas with six short predictions.',
  keywords:'quick check predict baseband snr dsb ssb same am efficiency tone fm gain threshold friis noise figure',
  budget:'a set of six prediction cards. The questions carry no figure',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · Quick check'},
  {t:'title', text:'Quick check'},
  {t:'grid', cols:3, gap:'22px 20px', style:'flex:1;grid-auto-rows:1fr;padding-bottom:8px', items:[
    [{t:'note', kind:'def', head:'Baseband', html:'$P_R=1$ $\\mu$W, $N_0=10^{-12}$ W/Hz and $W=10$ kHz. The baseband SNR is',
      ask:{key:'m5-qc0', choices:['$10$ dB','$20$ dB','$30$ dB'], answer:1,
        why:'$P_R/(N_0W)=10^{-6}/10^{-8}=100$, or $20$ dB.'}}],
    [{t:'note', kind:'def', head:'DSB-SC and SSB', html:'Both receive the same power in the same noise. SSB gives',
      ask:{key:'m5-qc1', choices:['$3$ dB more','the same','$3$ dB less'], answer:1,
        why:'Both reach $(S/N)_o=P_R/(N_0W)$. SSB saves bandwidth, not power.'}}],
    [{t:'note', kind:'def', head:'AM efficiency', html:'A tone by AM with $a=1$. Against $(S/N)_b$ the output SNR is',
      ask:{key:'m5-qc2', choices:['$-3.0$ dB','$-4.8$ dB','$-6.0$ dB'], answer:1,
        why:'$\\eta=\\frac{0.5}{1.5}=\\tfrac13$, or $-4.8$ dB.'}}],
    [{t:'note', kind:'def', head:'FM gain', html:'A tone by FM with $\\beta_f=3$, above threshold. The gain over baseband is',
      ask:{key:'m5-qc3', choices:['$6.5$ dB','$9.5$ dB','$11.3$ dB'], answer:2,
        why:'$3\\times9\\times0.5=13.5$, or $11.3$ dB.'}}],
    [{t:'note', kind:'def', head:'Threshold', html:'An FM link uses $\\beta=4$. Its threshold $(S/N)_{b,\\text{th}}$ is',
      ask:{key:'m5-qc4', choices:['$17$ dB','$20$ dB','$23$ dB'], answer:1,
        why:'$20(4+1)=100$, or $20$ dB.'}}],
    [{t:'note', kind:'def', head:'Friis', html:'Stage 1 has $F_1=2$ and $G_1=100$, stage 2 has $F_2=11$. The cascade has',
      ask:{key:'m5-qc5', choices:['$F=2.1$','$F=3$','$F=13$'], answer:0,
        why:'$F=2+(11-1)/100=2.1$.'}}]
  ]}
]},

{ id:'m5-synth', module:'M5', nav:'Summary', title:'Module 6 summary',
  objective:'Collect the results this module contributes to the rest of the course.',
  keywords:'summary baseband snr dsb ssb am efficiency envelope threshold phase noise fm psd fm snr threshold pre-emphasis noise figure friis repeaters recall',
  dark:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 6 · Summary'},
  {t:'title', text:'Module 6 summary'},
  {t:'raw', html:()=>RECALL.deck('m5', [
    {q:'What is the baseband SNR?', glyph:G5.base,
     a:'$(S/N)_b=P_R/(N_0W)$, the output SNR of a system with no carrier and an ideal lowpass filter of width $W$. Every system is compared with it at the same $P_R$.'},
    {q:'What is the output SNR of coherent DSB-SC?', glyph:G5.dsb,
     a:'$(S/N)_o=(S/N)_b$. The signal gives $A_c^2P_m/4$ and the noise $N_0W/2$. A phase error $\\phi$ multiplies it by $\\cos^2\\phi$.'},
    {q:'What is the output SNR of SSB?', glyph:G5.ssb,
     a:'$(S/N)_o=(S/N)_b$, in half the bandwidth of DSB-SC.'},
    {q:'What is the output SNR of conventional AM?', glyph:G5.am,
     a:'$(S/N)_o=\\eta(S/N)_b$ with $\\eta=a^2P_{m_n}/(1+a^2P_{m_n})<1$, for a coherent detector and for an envelope detector at high SNR.'},
    {q:'What happens to an envelope detector at low SNR?', glyph:G5.env,
     a:'The message is multiplied by the noise, $V_r\\approx V_n+\\frac{A_cn_I}{V_n}(1+am_n)$. The formula $\\eta(S/N)_b$ no longer holds: this is the threshold effect.'},
    {q:'What is the phase noise of an angle receiver?', glyph:G5.phase,
     a:'With a strong carrier, $Y_n=\\frac{1}{A_c}(n_Q\\cos\\phi-n_I\\sin\\phi)$ with $S_{Y_n}=N_0/A_c^2$ on $|f|<B_c/2$.'},
    {q:'What is the output noise spectrum of FM?', glyph:G5.fmpsd,
     a:'$S_{n_o}=N_0f^2/A_c^2$ on $|f|<W$, with power $2N_0W^3/(3A_c^2)$. PM has the flat $N_0/A_c^2$ and power $2N_0W/A_c^2$.'},
    {q:'What is the output SNR of PM and FM?', glyph:G5.gain,
     a:'$\\beta_p^2P_{m_n}(S/N)_b$ for PM and $3\\beta_f^2P_{m_n}(S/N)_b$ for FM, above threshold. FM trades bandwidth $2(\\beta+1)W$ for SNR.'},
    {q:'Where is the FM threshold?', glyph:G5.thresh,
     a:'At $(S/N)_b=20(\\beta+1)$, a rule from measurement. At threshold, $(S/N)_o=60\\beta^2(\\beta+1)P_{m_n}$.'},
    {q:'What does pre-emphasis gain?', glyph:G5.pre,
     a:'De-emphasis $H_d=1/(1+jf/f_0)$ cuts the FM noise by $\\frac{(W/f_0)^3}{3[W/f_0-\\arctan(W/f_0)]}$, with $f_0=1/(2\\pi\\tau)$.'},
    {q:'What are the noise figure and the Friis formula?', glyph:G5.friis,
     a:'$F=1+T_e/T_0$ with $T_0=290$ K, so $(S/N)_o=(S/N)_i/F$ at $T_0$. A cascade has $F=F_1+\\frac{F_2-1}{G_1}+\\frac{F_3-1}{G_1G_2}+\\cdots$.'},
    {q:'What do repeaters do on a lossy line?', glyph:G5.rep,
     a:'A line of loss $L$ and its amplifier have $F=LF_a$. $K$ segments give $F\\approx KLF_a$, so $(S/N)_o\\approx P_T/(KLF_aN_0B)$, against $L^K$ for one line.'}
  ], {cols:2})},
  {t:'reveal', at:1, items:[
    {t:'note', kind:'ok', head:'Method', html:'<span style="color:var(--graphite)">Find $P_R$ from $P_T$ and the loss, and $(S/N)_b$ from $N_0W$ and the noise figure. Multiply by the gain of the modulation. For FM, check the threshold first.</span>'}]}
]},

/* Four optional projects. They carry no grade and no code, and state no
   numerical answer, so they need no line in verify/. */
{ id:'m5-projects', module:'M5', nav:'Projects to try', title:'Projects to try',
  objective:'Offer four optional projects that use the module on real and computed signals.',
  keywords:'projects fm radio hiss weak station de-emphasis envelope detector threshold simulation link budget noise figure repeaters',
  dark:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 6 · Projects'},
  {t:'title', text:'Projects to try'},
  {t:'raw', html:()=>PROJECTS.deck('m5', [
    {title:'Listen to FM noise', glyph:G5.radio,
     aim:'Tune an FM radio to a weak station and listen to the noise change as the signal fades.',
     learn:['The hiss of FM above threshold.',
            'The clicks of FM near and below threshold.',
            'Why the hiss sits in the treble.'],
     steps:['Tune between stations and listen to the noise alone.',
            'Tune to a weak station and move the antenna to weaken it further.',
            'Note where smooth hiss turns into clicks.',
            'Turn the treble down and listen to how much of the hiss goes.'],
     look:'A strong station is quiet. As it fades, the hiss grows slowly and then clicks appear all at once: the threshold.'},
    {title:'The AM threshold in software', glyph:G5.env,
     aim:'Simulate an envelope detector and find where its output stops following the message.',
     learn:['The envelope of a carrier plus noise.',
            'The output SNR measured from samples.',
            'The threshold of an envelope detector.'],
     steps:['Make a tone, modulate it by AM and add independent $n_I$ and $n_Q$ samples.',
            'Take the envelope and remove its mean.',
            'Fit the message to the output and measure the SNR for many $(S/N)_b$.',
            'Plot the measured SNR against $\\eta(S/N)_b$.'],
     look:'The two agree at high SNR. Below a point they part quickly, and the measured SNR falls far under the line.'},
    {title:'FM with and without de-emphasis', glyph:G5.pre,
     aim:'Simulate an FM discriminator and measure the gain of a de-emphasis filter.',
     learn:['The $f^2$ shape of FM output noise.',
            'The noise reduction of de-emphasis.',
            'Why the message must be pre-emphasised.'],
     steps:['Add noise to an unmodulated carrier and differentiate its phase.',
            'Estimate the PSD of the output and fit it with $cf^2$.',
            'Pass the output through $1/(1+jf/f_0)$ and measure the power in $|f|<W$.',
            'Compare the ratio of the two powers with the formula.'],
     look:'The PSD rises as $f^2$, and de-emphasis flattens it above $f_0$. The measured ratio follows the formula.'},
    {title:'A link budget', glyph:G5.rep,
     aim:'Write the link budget of a real link, a satellite downlink or a long cable, from its data sheet values.',
     learn:['Loss in dB along a path.',
            'Noise figure and noise temperature of a receiver.',
            'The margin above a threshold.'],
     steps:['Find the transmitter power, the distance or cable length, and the frequency.',
            'Add the losses in dB to get $P_R$.',
            'Find $N_0W$ in dBW from $N_0=kT_0F$ and the bandwidth.',
            'Subtract to get $(S/N)_b$ and compare it with what the modulation needs.'],
     look:'Every product turns into a sum in dB. The margin shows how much rain, distance or ageing the link can absorb.'}
  ])}
]},

/* ---- END OF SECTIONS ---- */
];

/* ---- notation added by this module ------------------------------------ */
Object.assign(CONTENT.GLOSS, {
  SNRo:{ s:'(S/N)_o', d:'The output signal-to-noise ratio: the power of the message part of the demodulator output over the power of its noise part.', go:'m5-model' },
  SNRb:{ s:'(S/N)_b', d:'The baseband signal-to-noise ratio $P_R/(N_0W)$ of a system with no carrier, the reference for every modulated system.', go:'m5-baseband' }
});

window.SCENES_M5 = SC;
})();
