/* ==========================================================================
   Practice questions — Module 1.

   Thirty questions in the form of the midterm and final examination
   questions on signals and linear systems. Ten take the three examination
   shapes this chapter has: the two-path radio channel with its frequency
   response and impulse response, the bandpass signal written as a message
   on a carrier with its in-phase and quadrature parts and envelope, and the
   sliding integrator with its impulse response and transfer function. The
   examinations hold no other Chapter 2 shapes, so the other twenty take the
   shape of textbook problems: energy and power, even and odd parts,
   impulses, system properties, convolution, Fourier series and transforms,
   filters, and the Hilbert transform.

   Every number is new, and every stated number has an independent check in
   verify/drills_m1.py.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const NS = 'http://www.w3.org/2000/svg';
const TAU = 2*Math.PI;
const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI*x)/(Math.PI*x);
const tri = t => Math.max(0, 1 - Math.abs(t));

/* ---- figure helpers ---------------------------------------------------- */
const place = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const stack = (w, parts) => { let y = 0, s = '';
  parts.forEach(([svg, h]) => { s += place(svg, 0, y, w, h); y += h; });
  return `<svg viewBox="0 0 ${w} ${y}" xmlns="${NS}" role="img">${s}</svg>`; };
/* one set of axes of the standard practice-figure size */
const ax = o => P.Axes(Object.assign({w:760, h:250, pad:{l:58,r:26,t:24,b:44}}, o));
const pw = (a, pts, o) => a.poly(pts, o);

/* ======================================================================
   The taxonomy: the question types of this module.
   ====================================================================== */
CONTENT.DRILLTYPES.M1 = [
  { k:'sigsys', name:'Signals, impulses and system properties',
    asks:'A few signals or systems are given. Classify them, find their energy or power, or simplify expressions with impulses.',
    method:['Write the defining integral or the defining test first: $\\int|x|^2\\,dt$, the time average of $|x|^2$, or the response to a shifted or scaled input.',
            'For an impulse, use sifting $f(t)\\delta(t-t_0)=f(t_0)\\delta(t-t_0)$ and scaling $\\delta(at)=\\delta(t)/|a|$.',
            'A single counterexample is enough to show that a property fails.'],
    go:'m1-signals' },
  { k:'lti', name:'Convolution and the impulse response',
    asks:'An LTI system is given by an input–output relation or by one known response. Find its impulse response, its transfer function, and its output by convolution.',
    method:['The impulse response is the output for $x(t)=\\delta(t)$, and $H(f)$ is its Fourier transform.',
            'For a convolution, flip and slide one signal and split the time axis where the overlap changes.',
            'Check the result: the area of $x\\star h$ equals the product of the areas.'],
    go:'m1-ex-conv' },
  { k:'freq', name:'An LTI system in the frequency domain',
    asks:'A channel or a filter is described in time. Find its frequency response, its amplitude and phase spectra, the kind of filter, and its output for a sum of tones.',
    method:['Transform the input–output relation term by term: a delay $\\tau$ becomes $e^{-j2\\pi f\\tau}$.',
            'For $|H(f)|$, collect the real and imaginary parts and take $\\sqrt{\\operatorname{Re}^2+\\operatorname{Im}^2}$.',
            'A tone $A\\cos(2\\pi f_0t)$ leaves as $A|H(f_0)|\\cos(2\\pi f_0t+\\angle H(f_0))$.'],
    go:'m1-ft-conv' },
  { k:'fs', name:'Fourier series and periodic signals',
    asks:'A periodic signal is written out or drawn. Find its Fourier-series coefficients, its line spectrum and its power, and pass it through a filter.',
    method:['Find the period first, then $x_n=\\frac{1}{T_0}\\int_{T_0}x(t)e^{-j2\\pi nt/T_0}\\,dt$, or read the coefficients off a sum of cosines.',
            'Parseval: the power is $\\sum|x_n|^2$.',
            'An LTI system multiplies each line by $H(n/T_0)$.'],
    go:'m1-ex-fs' },
  { k:'ft', name:'The Fourier transform and its properties',
    asks:'Signals are given by formula or by a drawing. Find their transforms with the table and the properties, evaluate integrals, and find energies.',
    method:['Write the signal as shifted, scaled, modulated or convolved table entries.',
            'Apply one property at a time and name it.',
            'Check with $X(0)=\\int x\\,dt$, $x(0)=\\int X\\,df$, or Rayleigh\'s theorem.'],
    go:'m1-ft-props' },
  { k:'bp', name:'The Hilbert transform and bandpass signals',
    asks:'A bandpass signal or a Hilbert transform is given. Find the in-phase and quadrature components, the envelope, the complex envelope and the magnitude spectrum.',
    method:['Expand $\\cos(2\\pi f_ct+\\phi)$ and match with $x_I\\cos(2\\pi f_ct)-x_Q\\sin(2\\pi f_ct)$.',
            'The envelope is $V=\\sqrt{x_I^2+x_Q^2}$, and it is never negative.',
            'The Hilbert transform delays every positive frequency by $90^\\circ$: $\\cos\\to\\sin$, $\\sin\\to-\\cos$.'],
    go:'m1-ex-cenv' }
];

/* ======================================================================
   The questions.
   ====================================================================== */
CONTENT.DRILL = CONTENT.DRILL.concat([

/* ---- energy-type and power-type signals ------------------------------- */
{ id:'D1-01', module:'M1', type:'sigsys', src:'PS P2.7',
  stem:'Classify the signals below into energy-type signals, power-type signals, and signals that are neither. For energy-type and power-type signals, find the energy or the power content.',
  parts:['[6 pts] $x_1(t)=3e^{-2t}u_{-1}(t)$.',
         '[6 pts] $x_2(t)=2\\cos(2\\pi\\,50t)+4\\sin(2\\pi\\,150t+\\pi/5)$.',
         '[6 pts] $x_3(t)=2\\operatorname{sgn}(t)$.',
         '[7 pts] $x_4(t)=e^{t}u_{-1}(t)$.'],
  sol:'<b>Given.</b> Four signals, each defined for all $t$.<br>'
     +'<b>Find.</b> The type of each signal, and its energy $\\mathcal{E}_x$ or power $P_x$.<br>'
     +'<b>Method.</b> Compute $\\mathcal{E}_x=\\int_{-\\infty}^{\\infty}|x(t)|^2dt$. If it is finite, the signal is energy-type. If not, compute $P_x=\\lim_{T\\to\\infty}\\frac1T\\int_{-T/2}^{T/2}|x(t)|^2dt$. If $0<P_x<\\infty$, the signal is power-type.<br>'
     +'<b>Solution — (a).</b> The signal is zero for $t<0$. $$\\begin{aligned}\\mathcal{E}_{x_1}&=\\int_0^{\\infty}9e^{-4t}\\,dt=9\\Bigl[-\\tfrac14e^{-4t}\\Bigr]_0^{\\infty}\\\\&=9\\Bigl(0+\\tfrac14\\Bigr)=2.25\\end{aligned}$$ '
     +'The energy is finite, so $x_1$ is energy-type with $\\mathcal{E}=2.25$ and $P=0$.<br>'
     +'<b>Solution — (b).</b> $x_2$ is periodic with period $20$ ms, so its energy is infinite. The two tones have different frequencies, so their cross term averages to zero. Each tone $A\\cos(\\cdot)$ has power $A^2/2$. $$P_{x_2}=\\frac{2^2}{2}+\\frac{4^2}{2}=2+8=10$$ '
     +'So $x_2$ is power-type with $P=10$.<br>'
     +'<b>Solution — (c).</b> $|x_3(t)|^2=4$ for every $t\\ne0$. The energy is $\\int4\\,dt=\\infty$. $$P_{x_3}=\\lim_{T\\to\\infty}\\frac1T\\int_{-T/2}^{T/2}4\\,dt=\\lim_{T\\to\\infty}\\frac{4T}{T}=4$$ '
     +'So $x_3$ is power-type with $P=4$.<br>'
     +'<b>Solution — (d).</b> For $t\\ge0$, $|x_4|^2=e^{2t}$, which grows. $$\\begin{aligned}\\frac1T\\int_{0}^{T/2}e^{2t}\\,dt&=\\frac1T\\Bigl[\\tfrac12e^{2t}\\Bigr]_0^{T/2}\\\\&=\\frac{e^{T}-1}{2T}\\end{aligned}$$ '
     +'This grows without bound as $T\\to\\infty$, so $P=\\infty$ and $\\mathcal{E}=\\infty$. The signal $x_4$ is neither type.<br>'
     +'<b>Check.</b> For (d) at $T=20$ the average is $(e^{20}-1)/40\\approx1.2\\times10^{7}$, already very large. For (c), $\\operatorname{sgn}^2(t)=1$, so the power of $2\\operatorname{sgn}(t)$ is $2^2=4$.',
  figSol: () => { const a = ax({h:220, xr:[-1,3], yr:[0,9.8], xlabel:'t', ylabel:'|x_1(t)|^2', xstep:1, ystep:3});
    a.area(t=>t>=0 ? 9*Math.exp(-4*t) : 0, 0, 3, {color:C.dec.in}); a.curve(t=>t>=0 ? 9*Math.exp(-4*t) : 0, {color:C.in, width:2.4, n:800});
    a.note(0.35, 5.2, '\\mathcal{E}=2.25', {tex:true, color:C.in});
    const b = ax({h:220, xr:[-1,3], yr:[0,22], xlabel:'t', ylabel:'|x_4(t)|^2', xstep:1, ystep:5});
    b.curve(t=>t>=0 ? Math.exp(2*t) : 0, {color:C.err, width:2.4, n:800});
    b.note(1.7, 6, '\\text{grows without bound}', {tex:true, color:C.err});
    return stack(760, [[a.svg(),220],[b.svg(),220]]); },
  err:'Common error: adding amplitudes before squaring in (b). $(2+4)^2/2=18$ is wrong, because tones at different frequencies add their powers, not their amplitudes.',
  teach:'Ask which of the four can carry a message that lasts forever. Only the power-type ones keep a finite power.' },

/* ---- even and odd parts ----------------------------------------------- */
{ id:'D1-02', module:'M1', type:'sigsys', src:'PS P2.10',
  stem:'Consider the signal $x(t)=2\\Lambda(t/2)\\,u_{-1}(t)$, which equals $2-t$ for $0\\le t<2$ and zero elsewhere. According to the information given above,',
  parts:['[8 pts] Find the even part $x_e(t)$ and the odd part $x_o(t)$ of $x(t)$.',
         '[5 pts] Sketch $x(t)$, $x_e(t)$ and $x_o(t)$.',
         '[7 pts] Calculate the energies of $x(t)$, $x_e(t)$ and $x_o(t)$.',
         '[5 pts] Show that $\\mathcal{E}_x=\\mathcal{E}_{x_e}+\\mathcal{E}_{x_o}$, and explain why.'],
  sol:'<b>Given.</b> $x(t)=2-t$ for $0\\le t<2$, and $0$ elsewhere.<br>'
     +'<b>Find.</b> $x_e$, $x_o$, their sketches and energies, and the reason the energies add.<br>'
     +'<b>Method.</b> Use $x_e(t)=\\tfrac12[x(t)+x(-t)]$ and $x_o(t)=\\tfrac12[x(t)-x(-t)]$. Then integrate the squares.<br>'
     +'<b>Solution — (a).</b> For $0<t<2$, $x(-t)=0$, so $x_e=x_o=\\tfrac12(2-t)=1-t/2$. For $-2<t<0$, $x(t)=0$ and $x(-t)=2+t$. $$x_e(t)=\\tfrac12(2+t),\\qquad x_o(t)=-\\tfrac12(2+t)$$ '
     +'Both can be written with one triangle of height $1$ and half-width $2$. $$x_e(t)=\\Lambda(t/2),\\qquad x_o(t)=\\operatorname{sgn}(t)\\,\\Lambda(t/2)$$<br>'
     +'<b>Solution — (b).</b> $x(t)$ is a ramp from $2$ down to $0$ on $[0,2)$. $x_e$ is a symmetric triangle of height $1$. $x_o$ is $+\\Lambda(t/2)$ for $t>0$ and $-\\Lambda(t/2)$ for $t<0$.<br>'
     +'<b>Solution — (c).</b> Integrate each square. $$\\begin{aligned}\\mathcal{E}_x&=\\int_0^2(2-t)^2dt=\\Bigl[-\\tfrac13(2-t)^3\\Bigr]_0^2=\\tfrac83\\\\ \\mathcal{E}_{x_e}&=2\\int_0^2\\Bigl(1-\\tfrac t2\\Bigr)^2dt=2\\Bigl[-\\tfrac23\\Bigl(1-\\tfrac t2\\Bigr)^3\\Bigr]_0^2=\\tfrac43\\end{aligned}$$ '
     +'$|x_o|^2=|x_e|^2$, so $\\mathcal{E}_{x_o}=\\tfrac43$ as well.<br>'
     +'<b>Solution — (d).</b> $\\tfrac43+\\tfrac43=\\tfrac83=\\mathcal{E}_x$. Expand $|x_e+x_o|^2=x_e^2+2x_ex_o+x_o^2$. The product $x_ex_o$ is odd, so its integral over all $t$ is zero.<br>'
     +'<b>Check.</b> At $t=1$: $x_e(1)=x_o(1)=0.5$, and $x_e+x_o=1=x(1)$. At $t=-1$: $0.5-0.5=0=x(-1)$.',
  figSol: () => { const a = ax({h:260, xr:[-2.6,2.6], yr:[-1.3,2.3], xlabel:'t', ylabel:'\\text{amplitude}', xstep:1, ystep:1});
    pw(a, [[-2.6,0],[0,0],[0,2],[2,0],[2.6,0]], {color:C.in, width:2.6});
    a.curve(t=>tri(t/2), {color:C.out, width:2, dash:'8 5', n:600});
    a.curve(t=>Math.sign(t)*tri(t/2), {color:C.mid, width:2, dash:'3 4', n:1200});
    a.note(0.08, 2.1, 'x(t)', {tex:true, color:C.in}); a.note(-1.9, 0.72, 'x_e', {tex:true, color:C.out}); a.note(-1.9, -0.95, 'x_o', {tex:true, color:C.mid}); a.note(0.35, 0.2, 'x_e=x_o', {tex:true, color:C.mid});
    return a.svg(); },
  err:'Common error: taking $x_e=x(t)$ for $t>0$. Each part is half of $x$ on each side, and $x_e+x_o$ must give back $x$.',
  teach:'Ask what the even part of $u_{-1}(t)$ is. It is $\\tfrac12$, and the odd part is $\\tfrac12\\operatorname{sgn}(t)$.' },

/* ---- impulses ---------------------------------------------------------- */
{ id:'D1-03', module:'M1', type:'sigsys', src:'PS P2.13',
  stem:'By using the properties of the impulse function, find the value or the simplest form of each expression.',
  parts:['[5 pts] $x_1(t)=(t^2+1)\\,\\delta(t-3)$.',
         '[5 pts] $x_2(t)=\\Lambda(t)\\star\\sum_{n=-\\infty}^{\\infty}\\delta(t-3n)$. Sketch $x_2(t)$ and give $x_2(3.5)$.',
         '[5 pts] $x_3(t)=\\Pi(t)\\star\\delta\'(t)$.',
         '[5 pts] $x_4(t)=\\cos(3t+\\pi/6)\\,\\delta(2t)$.',
         '[5 pts] $\\int_{-\\infty}^{\\infty}\\operatorname{sinc}(t+0.5)\\,\\delta(t)\\,dt$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'],
  sol:'<b>Given.</b> Five expressions with impulses.<br>'
     +'<b>Find.</b> Each in its simplest form.<br>'
     +'<b>Method.</b> Use four properties: sifting, $f(t)\\delta(t-t_0)=f(t_0)\\delta(t-t_0)$; shifting, $x(t)\\star\\delta(t-t_0)=x(t-t_0)$; derivative, $x\\star\\delta\'=x\'$; and scaling, $\\delta(at)=\\delta(t)/|a|$.<br>'
     +'<b>Solution — (a).</b> Evaluate the factor at $t=3$. $$x_1(t)=(3^2+1)\\,\\delta(t-3)=10\\,\\delta(t-3)$$<br>'
     +'<b>Solution — (b).</b> Convolve term by term and use shifting. $$x_2(t)=\\sum_{n=-\\infty}^{\\infty}\\Lambda(t-3n)$$ '
     +'This is a train of triangles of half-width $1$ centred at $0,\\pm3,\\pm6,\\dots$, with gaps of length $1$ between them. At $t=3.5$ only the triangle at $3$ is nonzero: $x_2(3.5)=\\Lambda(0.5)=0.5$.<br>'
     +'<b>Solution — (c).</b> Convolution with $\\delta\'$ differentiates. $\\Pi(t)$ jumps up by $1$ at $t=-\\tfrac12$ and down by $1$ at $t=\\tfrac12$. $$x_3(t)=\\frac{d}{dt}\\Pi(t)=\\delta\\bigl(t+\\tfrac12\\bigr)-\\delta\\bigl(t-\\tfrac12\\bigr)$$<br>'
     +'<b>Solution — (d).</b> Scale first, then sift at $t=0$. $$\\begin{aligned}x_4(t)&=\\cos(3t+\\tfrac\\pi6)\\cdot\\tfrac12\\delta(t)\\\\&=\\tfrac12\\cos\\tfrac\\pi6\\,\\delta(t)=0.433\\,\\delta(t)\\end{aligned}$$<br>'
     +'<b>Solution — (e).</b> Sift at $t=0$. $$\\int\\operatorname{sinc}(t+0.5)\\,\\delta(t)\\,dt=\\operatorname{sinc}(0.5)=\\frac{\\sin(\\pi/2)}{\\pi/2}=\\frac2\\pi=0.6366$$<br>'
     +'<b>Check.</b> In (d), $\\int\\delta(2t)\\,dt$: substitute $u=2t$, $dt=du/2$, so the area is $\\tfrac12$. That is the factor used.',
  figSol: () => { const a = ax({h:220, xr:[-4.5,7.5], yr:[0,1.35], xlabel:'t', ylabel:'x_2(t)', xticksOverride:[-3,0,3,3.5,6], yticksOverride:[1]});
    a.curve(t=>{ let s=0; for(let n=-3;n<=3;n++) s+=tri(t-3*n); return s; }, {color:C.out, width:2.4, n:1600});
    a.point(3.5, 0.5, {color:C.err}); a.note(3.65, 0.62, '0.5', {tex:true, color:C.err});
    const b = ax({h:220, xr:[-1.5,1.5], yr:[-1.4,1.4], xlabel:'t', ylabel:'x_3(t)', xticksOverride:[-0.5,0], ystep:1});
    b.impulse(-0.5, 1, {color:C.out, labelText:'1'}); b.impulse(0.5, -1, {color:C.out, labelText:'-1'});
    b.note(0.56, 0.16, '0.5', {tex:true, color:C.out});
    return stack(760, [[a.svg(),220],[b.svg(),220]]); },
  err:'Common error: writing $\\cos(3t+\\pi/6)\\delta(2t)=\\cos(\\pi/6)\\delta(t)$. The scaling $\\delta(2t)=\\tfrac12\\delta(t)$ halves the weight.',
  teach:'Ask what $x(t)\\star\\delta\'(t-1)$ is. The answer is $x\'(t-1)$, the two rules combined.' },

/* ---- linearity and time invariance -------------------------------------- */
{ id:'D1-04', module:'M1', type:'sigsys', src:'PS P2.24',
  stem:'Determine whether each system below is linear or nonlinear, and time-invariant or time-variant. Justify each answer with a short test or a counterexample.',
  parts:['[5 pts] $y(t)=3x(t)-2$.',
         '[5 pts] $y(t)=(t+1)\\,x(t)$.',
         '[5 pts] $y(t)=x(-t)$.',
         '[5 pts] $y(t)=x(t)\\,u_{-1}(t)$.',
         '[5 pts] $y(t)=\\int_{t-2}^{t}x(\\tau)\\,d\\tau$.'],
  sol:'<b>Given.</b> Five input–output relations.<br>'
     +'<b>Find.</b> Linear or not, time-invariant or not, for each.<br>'
     +'<b>Method.</b> A linear system maps $ax_1+bx_2$ to $ay_1+by_2$. In particular, a zero input gives a zero output. A time-invariant system maps $x(t-t_0)$ to $y(t-t_0)$. Apply both tests to each relation.<br>'
     +'<b>Solution — (a).</b> The input $x=0$ gives $y=-2\\ne0$, so the system is nonlinear. A shifted input gives $3x(t-t_0)-2=y(t-t_0)$, so it is time-invariant.<br>'
     +'<b>Solution — (b).</b> Linear: $(t+1)(ax_1+bx_2)=ay_1+by_2$. Time-variant: the response to $x(t-t_0)$ is $(t+1)x(t-t_0)$, but $y(t-t_0)=(t-t_0+1)x(t-t_0)$. The gain depends on $t$.<br>'
     +'<b>Solution — (c).</b> Linear, since reversal commutes with sums and scaling. Time-variant: the response to $x(t-t_0)$ is $x(-t-t_0)$, while $y(t-t_0)=x(-t+t_0)$.<br>'
     +'<b>Solution — (d).</b> Linear, since multiplying by a fixed function is linear. Time-variant: a pulse at $t<0$ is removed, but the same pulse shifted to $t>0$ passes.<br>'
     +'<b>Solution — (e).</b> Linear, since an integral is linear. Time-invariant: substitute $\\sigma=\\tau-t_0$ in the response to $x(t-t_0)$. The limits $t-2$ and $t$ become $t-t_0-2$ and $t-t_0$. $$\\int_{t-2}^{t}x(\\tau-t_0)\\,d\\tau=\\int_{t-t_0-2}^{t-t_0}x(\\sigma)\\,d\\sigma=y(t-t_0)$$ '
     +'It is an LTI system with $h(t)=\\Pi\\bigl((t-1)/2\\bigr)$.<br>'
     +'<b>Check.</b> For (b), take $x=\\Pi(t-0.3)$ and $t_0=2$. The response to the shifted pulse is $(t+1)$ on it, and the shifted response is $(t-1)$ on it. They differ by $2$ everywhere on the pulse.',
  figSol: () => { const a = ax({h:250, xr:[-1,3.6], yr:[0,4.2], xlabel:'t', ylabel:'\\text{(b), output}', xstep:1, ystep:1});
    a.curve(t=>Math.abs(t-2.3)<0.5 ? t+1 : 0, {color:C.out, width:2.4, n:1600});
    a.curve(t=>Math.abs(t-2.3)<0.5 ? t-1 : 0, {color:C.mid, width:2, dash:'7 4', n:1600});
    a.note(2.85, 3.7, '\\text{response to }x(t-2)', {tex:true, color:C.out}); a.note(2.85, 1.55, 'y(t-2)', {tex:true, color:C.mid});
    return a.svg(); },
  err:'Common error: calling $y=3x-2$ linear because its graph is a straight line. An affine map fails the zero-input test.',
  teach:'Part (e) is the sliding integrator of the next questions. Ask for its impulse response before moving on.' },

/* ---- convolution ------------------------------------------------------- */
{ id:'D1-05', module:'M1', type:'lti', src:'PS P2.34',
  stem:'Compute the following convolution integrals.',
  parts:['[10 pts] $y_1(t)=x(t)\\star h(t)$, where $x(t)=u_{-1}(t)-u_{-1}(t-3)$ and $h(t)=2e^{-2t}u_{-1}(t)$.',
         '[4 pts] Evaluate $y_1(1)$ and $y_1(4)$.',
         '[8 pts] $y_2(t)=\\Pi(t/2)\\star\\Pi(t)$.',
         '[3 pts] Check $y_1$ with the area rule $\\int y_1\\,dt=\\int x\\,dt\\cdot\\int h\\,dt$.'],
  sol:'<b>Given.</b> A pulse of length $3$ and a decaying exponential of area $1$. Then two rectangles of widths $2$ and $1$.<br>'
     +'<b>Find.</b> $y_1(t)$, two of its values, $y_2(t)$, and an area check.<br>'
     +'<b>Method.</b> Write $y(t)=\\int x(\\tau)h(t-\\tau)\\,d\\tau$. Split the $t$ axis where the overlap of $x(\\tau)$ and $h(t-\\tau)$ changes.<br>'
     +'<b>Solution — (a).</b> $h(t-\\tau)$ is nonzero for $\\tau\\le t$. For $t<0$ there is no overlap, so $y_1=0$. For $0\\le t<3$ the overlap is $[0,t]$. $$\\begin{aligned}y_1(t)&=\\int_0^t2e^{-2(t-\\tau)}d\\tau=e^{-2t}\\Bigl[e^{2\\tau}\\Bigr]_0^t\\\\&=1-e^{-2t}\\end{aligned}$$ '
     +'For $t\\ge3$ the overlap is all of $[0,3]$. $$y_1(t)=e^{-2t}\\Bigl[e^{2\\tau}\\Bigr]_0^3=e^{-2(t-3)}-e^{-2t}$$<br>'
     +'<b>Solution — (b).</b> $y_1(1)=1-e^{-2}=0.8647$. $y_1(4)=e^{-2}-e^{-8}=0.1353-0.0003=0.1350$.<br>'
     +'<b>Solution — (c).</b> Slide $\\Pi(t-\\tau)$, width $1$, across $\\Pi(\\tau/2)$, which covers $|\\tau|<1$. The overlap length is the output. $$y_2(t)=\\begin{cases}1,&|t|\\le\\tfrac12\\\\ \\tfrac32-|t|,&\\tfrac12<|t|<\\tfrac32\\\\0,&|t|\\ge\\tfrac32\\end{cases}$$ '
     +'It is a trapezoid: flat at $1$ in the middle, with ramps of width $1$. For example $y_2(1)=0.5$.<br>'
     +'<b>Solution — (d).</b> $\\int x\\,dt=3$ and $\\int h\\,dt=\\int_0^\\infty2e^{-2t}dt=1$. The area of $y_1$ is $$\\int_0^3(1-e^{-2t})dt+\\int_3^\\infty\\bigl(e^{-2(t-3)}-e^{-2t}\\bigr)dt=\\bigl(3-\\tfrac12+\\tfrac12e^{-6}\\bigr)+\\bigl(\\tfrac12-\\tfrac12e^{-6}\\bigr)=3$$<br>'
     +'<b>Check.</b> At $t=3$ both pieces of $y_1$ give $1-e^{-6}$, so $y_1$ is continuous, as the convolution of a pulse with a finite $h$ must be.',
  figSol: () => { const a = ax({h:230, xr:[-1,7], yr:[0,1.25], xlabel:'t', ylabel:'y_1(t)', xstep:1, ystep:0.5});
    a.area(t=>t<0?0:t<3?1-Math.exp(-2*t):Math.exp(-2*(t-3))-Math.exp(-2*t), 0, 7, {color:C.dec.out});
    a.curve(t=>t<0?0:t<3?1-Math.exp(-2*t):Math.exp(-2*(t-3))-Math.exp(-2*t), {color:C.out, width:2.4, n:1600});
    const b = ax({h:230, xr:[-2.2,2.2], yr:[0,1.25], xlabel:'t', ylabel:'y_2(t)', xticksOverride:[-1.5,-0.5,0,0.5,1.5], yticksOverride:[0.5]});
    pw(b, [[-2.2,0],[-1.5,0],[-0.5,1],[0.5,1],[1.5,0],[2.2,0]], {color:C.out, width:2.4});
    b.note(0.1, 1.1, '1', {tex:true, color:C.out});
    return stack(760, [[a.svg(),230],[b.svg(),230]]); },
  err:'Common error: using $[0,t]$ as the overlap for every $t>0$. Once $t>3$ the pulse has ended, and the upper limit stops at $3$.',
  teach:'Ask what $y_1$ tends to as the rate $2$ grows. $h$ becomes $\\delta(t)$, and $y_1$ becomes the pulse itself.' },

/* ---- an impulse response from one known response ------------------------ */
{ id:'D1-06', module:'M1', type:'lti', src:'PS P2.27',
  stem:'The response of an LTI system to the input $x(t)=e^{-3t}u_{-1}(t)$ is $\\delta(t)$. According to the information given above,',
  parts:['[7 pts] Using time-domain analysis, find the impulse response $h(t)$ of this system.',
         '[6 pts] Find the response of the system to a general input $x(t)$.',
         '[6 pts] Find the response to $x(t)=\\cos(3t)$, written as one cosine.',
         '[6 pts] Find the response to $x(t)=u_{-1}(t)$.'],
  sol:'<b>Given.</b> $e^{-3t}u_{-1}(t)\\mapsto\\delta(t)$, and the system is LTI.<br>'
     +'<b>Find.</b> $h(t)$ and the response to a general input, to $\\cos(3t)$ and to $u_{-1}(t)$.<br>'
     +'<b>Method.</b> For an LTI system, if $x\\mapsto y$ then $x\'\\mapsto y\'$. Write $\\delta(t)$ as a combination of $e^{-3t}u_{-1}(t)$ and its derivative.<br>'
     +'<b>Solution — (a).</b> Let $g(t)=e^{-3t}u_{-1}(t)$. Differentiate with the product rule, using $u_{-1}\'=\\delta$ and $e^{-3t}\\delta(t)=\\delta(t)$. $$g\'(t)=-3g(t)+\\delta(t)\\quad\\Longrightarrow\\quad\\delta(t)=g\'(t)+3g(t)$$ '
     +'By linearity the response to $\\delta$ is the response to $g\'$ plus three times the response to $g$. The response to $g$ is $\\delta(t)$, so the response to $g\'$ is $\\delta\'(t)$. $$h(t)=\\delta\'(t)+3\\delta(t)$$<br>'
     +'<b>Solution — (b).</b> Convolve with $h$: $x\\star\\delta\'=x\'$ and $x\\star\\delta=x$. $$y(t)=x\'(t)+3x(t)$$<br>'
     +'<b>Solution — (c).</b> Differentiate and add, then write the sum as one cosine with $3\\cos\\phi-3\\sin\\phi=3\\sqrt2\\cos(\\phi+\\pi/4)$. $$y(t)=-3\\sin(3t)+3\\cos(3t)=3\\sqrt2\\cos\\bigl(3t+\\tfrac\\pi4\\bigr)=4.243\\cos\\bigl(3t+\\tfrac\\pi4\\bigr)$$<br>'
     +'<b>Solution — (d).</b> $u_{-1}\'=\\delta$. $$y(t)=\\delta(t)+3u_{-1}(t)$$<br>'
     +'<b>Check.</b> In frequency, $H(f)=3+j2\\pi f$, and $G(f)=1/(3+j2\\pi f)$, so $G(f)H(f)=1$, the transform of $\\delta(t)$. At $\\omega=3$ rad/s, $H=3+3j=3\\sqrt2e^{j\\pi/4}$, as in (c).',
  figSol: () => { const a = ax({h:260, xr:[0,6.3], yr:[-5,6.4], xlabel:'t\\;(\\text{s})', ylabel:'\\text{amplitude}', xstep:1, ystep:2});
    a.curve(t=>Math.cos(3*t), {color:C.in, width:2, dash:'7 4', n:800});
    a.curve(t=>3*Math.SQRT2*Math.cos(3*t+Math.PI/4), {color:C.out, width:2.4, n:800});
    a.note(4.35, 5.5, '4.243\\cos(3t+\\pi/4)', {tex:true, color:C.out}); a.note(2.3, 5.5, '\\cos(3t)', {tex:true, color:C.in});
    return a.svg(); },
  err:'Common error: taking $h(t)=e^{-3t}u_{-1}(t)$. That is the input that gives $\\delta$, so the system is the inverse of that filter.',
  teach:'Ask whether this system is causal. It is, but it amplifies high frequencies without bound, since $|H(f)|$ grows with $f$.' },

/* ---- the sliding integrator -------------------------------------------- */
{ id:'D1-07', module:'M1', type:'lti', src:'Make-up Q3 A',
  stem:'A sliding integrator gives as its output the mean of its input over the last $T=2$ ms: $y(t)=\\frac1T\\int_{t-T}^{t}x(\\tau)\\,d\\tau$. According to the information given above,',
  parts:['[6 pts] Find the impulse response $h(t)$ of the system and sketch it.',
         '[7 pts] Find the transfer function $H(f)$ and sketch $|H(f)|$. Use $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.',
         '[7 pts] Find the output for $x(t)=\\cos(2\\pi\\,250t)+\\cos(2\\pi\\,500t)$.',
         '[5 pts] Find the 3 dB bandwidth of the system, the lowest frequency at which $|H(f)|=1/\\sqrt2$.'],
  sol:'<b>Given.</b> $y(t)=\\frac1T\\int_{t-T}^{t}x(\\tau)\\,d\\tau$ with $T=2$ ms.<br>'
     +'<b>Find.</b> $h(t)$, $H(f)$, the output for two tones, and $f_{3\\text{dB}}$.<br>'
     +'<b>Method.</b> Set $x=\\delta$ to find $h$, and transform $h$ to find $H$. A tone $A\\cos(2\\pi f_0t)$ leaves as $A|H(f_0)|\\cos(2\\pi f_0t+\\angle H(f_0))$.<br>'
     +'<b>Solution — (a).</b> Put $x(\\tau)=\\delta(\\tau)$. The integral of $\\delta$ over $[t-T,t]$ is $1$ when $0$ lies inside the interval, that is when $0\\le t\\le T$. $$h(t)=\\frac1T\\int_{t-T}^{t}\\delta(\\tau)\\,d\\tau=\\frac1T\\,\\Pi\\Bigl(\\frac{t-T/2}{T}\\Bigr)$$ '
     +'It is a rectangle of height $1/T=500$ and width $2$ ms, with area $1$.<br>'
     +'<b>Solution — (b).</b> Transform the rectangle, then take out the phase factor $e^{-j\\pi fT}$. $$\\begin{aligned}H(f)&=\\int_0^T\\frac1Te^{-j2\\pi ft}\\,dt=\\frac1T\\Bigl[\\frac{e^{-j2\\pi ft}}{-j2\\pi f}\\Bigr]_0^T=\\frac{1-e^{-j2\\pi fT}}{j2\\pi fT}\\\\&=e^{-j\\pi fT}\\,\\frac{e^{j\\pi fT}-e^{-j\\pi fT}}{j2\\pi fT}=e^{-j\\pi fT}\\,\\frac{\\sin(\\pi fT)}{\\pi fT}\\\\&=\\operatorname{sinc}(fT)\\,e^{-j\\pi fT}\\end{aligned}$$ '
     +'So $|H(f)|=|\\operatorname{sinc}(fT)|$. It is $1$ at $f=0$ and zero at $f=k/T=500k$ Hz for $k\\ne0$. The system is a lowpass filter.<br>'
     +'<b>Solution — (c).</b> At $f=250$ Hz, $fT=0.5$. $$H(250)=\\operatorname{sinc}(0.5)\\,e^{-j\\pi/2}=\\frac{\\sin(\\pi/2)}{\\pi/2}\\,(-j)=-0.6366j$$ '
     +'The gain is $0.6366$ and the phase is $-\\pi/2$. At $f=500$ Hz, $fT=1$ and $\\operatorname{sinc}(1)=0$, so that tone is removed. $$y(t)=0.6366\\cos\\bigl(2\\pi\\,250t-\\tfrac\\pi2\\bigr)=0.6366\\sin(2\\pi\\,250t)$$<br>'
     +'<b>Solution — (d).</b> Let $u=fT$ and solve $\\operatorname{sinc}(u)=1/\\sqrt2=0.7071$. This has no closed form, so try values: $\\operatorname{sinc}(0.44)=0.7106$ and $\\operatorname{sinc}(0.45)=0.6986$. Interpolate between them. $$u=0.44+0.01\\cdot\\frac{0.7106-0.7071}{0.7106-0.6986}=0.4429$$ '
     +'$$f_{3\\text{dB}}=\\frac{u}{T}=\\frac{0.4429}{2\\times10^{-3}}=221.5\\ \\text{Hz}$$<br>'
     +'<b>Check.</b> Average the $250$ Hz tone directly. Its period is $4$ ms, so $T$ is half a period. $$\\begin{aligned}\\frac1T\\int_{t-T}^{t}\\cos(2\\pi\\,250\\tau)\\,d\\tau&=\\frac{\\sin(2\\pi\\,250t)-\\sin(2\\pi\\,250t-\\pi)}{2\\pi\\,250\\,T}\\\\&=\\frac{2\\sin(2\\pi\\,250t)}{\\pi}=0.6366\\sin(2\\pi\\,250t)\\end{aligned}$$ '
     +'The $500$ Hz tone has period $2$ ms, so its mean over $T$ is zero.',
  figSol: () => { const T = 2e-3;
    const a = ax({h:240, xr:[0,1600], yr:[0,1.25], xlabel:'f\\;(\\text{Hz})', ylabel:'|H(f)|', xticksOverride:[0,221.5,500,1000,1500], yticksOverride:[0.5,0.7071,1]});
    a.curve(f=>Math.abs(sinc(f*T)), {color:C.h, width:2.4, n:1600});
    a.hline(Math.SQRT1_2, {}); a.vline(221.5, {});
    a.point(250, 0.6366, {color:C.out}); a.point(500, 0, {color:C.out});
    a.note(290, 0.78, '0.6366', {tex:true, color:C.out});
    return a.svg(); },
  err:'Common error: writing $y(t)=0.6366\\cos(2\\pi\\,250t)$ without the phase. The mean over the last $2$ ms lags the input by $1$ ms, a quarter period at $250$ Hz.',
  teach:'Ask which $T$ removes a $50$ Hz hum completely. Any whole multiple of $20$ ms does.' },

/* ---- the input minus its running mean ---------------------------------- */
{ id:'D1-08', module:'M1', type:'lti', src:'Make-up Q3 B',
  stem:'A system subtracts from its input the mean of the input over the last $T=1$ ms: $y(t)=x(t)-\\frac1T\\int_{t-T}^{t}x(\\tau)\\,d\\tau$. According to the information given above,',
  parts:['[6 pts] Find the impulse response $h(t)$ of the system.',
         '[8 pts] Find the transfer function $H(f)$, and evaluate $|H(f)|$ and $\\angle H(f)$ at $f=500$ Hz. Use $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.',
         '[6 pts] Find the output for $x(t)=2+\\cos(2\\pi\\,1000t)$.',
         '[5 pts] What kind of filter is this? What does $|H(f)|$ tend to as $f$ grows?'],
  sol:'<b>Given.</b> $y(t)=x(t)-\\frac1T\\int_{t-T}^{t}x(\\tau)\\,d\\tau$ with $T=1$ ms.<br>'
     +'<b>Find.</b> $h(t)$, $H(f)$, $H(500)$, the output for one input, and the kind of filter.<br>'
     +'<b>Method.</b> The system is the identity minus a sliding mean. By linearity, $h$ and $H$ are the differences of the two parts.<br>'
     +'<b>Solution — (a).</b> The identity has impulse response $\\delta(t)$. The sliding mean over $T$ has the rectangle of height $1/T$ on $[0,T]$. $$h(t)=\\delta(t)-\\frac1T\\,\\Pi\\Bigl(\\frac{t-T/2}{T}\\Bigr)$$<br>'
     +'<b>Solution — (b).</b> The transform of $\\delta$ is $1$. The rectangle gives $\\operatorname{sinc}(fT)e^{-j\\pi fT}$, as for any sliding mean. $$H(f)=1-\\operatorname{sinc}(fT)\\,e^{-j\\pi fT}$$ '
     +'At $f=500$ Hz, $fT=0.5$, $\\operatorname{sinc}(0.5)=2/\\pi=0.6366$ and $e^{-j\\pi/2}=-j$. $$\\begin{aligned}H(500)&=1-0.6366\\,(-j)=1+0.6366j\\\\|H(500)|&=\\sqrt{1+0.6366^2}=\\sqrt{1.4053}=1.1855\\\\\\angle H(500)&=\\arctan(0.6366)=0.5669\\ \\text{rad}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Evaluate $H$ at the two input frequencies. At $f=0$, $H(0)=1-\\operatorname{sinc}(0)=1-1=0$. At $f=1000$ Hz, $fT=1$ and $\\operatorname{sinc}(1)=0$, so $H(1000)=1$. $$y(t)=2\\cdot0+1\\cdot\\cos(2\\pi\\,1000t)=\\cos(2\\pi\\,1000t)$$<br>'
     +'<b>Solution — (d).</b> The filter removes DC, since $H(0)=0$. As $f$ grows, $\\operatorname{sinc}(fT)\\to0$, so $|H(f)|\\to1$. It is a highpass filter that blocks DC. It is not ideal, because $|H(f)|$ rises above $1$ near $500$ Hz.<br>'
     +'<b>Check.</b> Average the input directly. The period of the $1$ kHz tone is $1$ ms, so its mean over $T$ is zero. The mean of $x$ over the last $1$ ms is $2$, and $y=2+\\cos(2\\pi\\,1000t)-2=\\cos(2\\pi\\,1000t)$.',
  figSol: () => { const T = 1e-3;
    const H = f => { const s = sinc(f*T), p = -Math.PI*f*T; return Math.hypot(1 - s*Math.cos(p), s*Math.sin(p)); };
    const a = ax({h:240, xr:[0,4000], yr:[0,1.45], xlabel:'f\\;(\\text{Hz})', ylabel:'|H(f)|', xticksOverride:[0,500,1000,2000,3000,4000], yticksOverride:[0.5,1]});
    a.hline(1, {}); a.curve(H, {color:C.h, width:2.4, n:1600});
    a.point(0, 0, {color:C.out}); a.point(500, 1.1855, {color:C.out}); a.point(1000, 1, {color:C.out});
    a.note(560, 1.3, '1.1855', {tex:true, color:C.out});
    return a.svg(); },
  err:'Common error: writing $H(f)=1-\\operatorname{sinc}(fT)$ without the phase factor. The mean lags by $T/2$, and dropping $e^{-j\\pi fT}$ gives $|H(500)|=0.3634$ instead of $1.1855$.',
  teach:'Ask what the system does to a ramp $x(t)=t$. The mean of the last $T$ is $t-T/2$, so the output is the constant $T/2$.' },

/* ---- one known response ------------------------------------------------ */
{ id:'D1-09', module:'M1', type:'lti', src:'PS P2.61',
  stem:'The response of an LTI system to the input $x_1(t)=\\Pi(t/2)$ is $y_1(t)=2\\Lambda(t/2)$. According to the information given above,',
  parts:['[5 pts] Find the response of the system to $\\Pi\\bigl((t-3)/2\\bigr)$.',
         '[7 pts] Write $\\Pi(t/4)$ as a sum of shifted copies of $\\Pi(t/2)$. Find the response to $\\Pi(t/4)$ and sketch it.',
         '[7 pts] Show that $h_1(t)=\\Pi(t/2)$ and $h_2(t)=\\Pi(t/2)+\\cos(\\pi t)$ both give the response $y_1(t)$. What does this say about finding $h(t)$ from one response?',
         '[6 pts] With $h_1$, find the response to $x(t)=\\cos(\\pi t/2)$. Does $h_2$ give the same response?'],
  sol:'<b>Given.</b> An LTI system with $\\Pi(t/2)\\mapsto2\\Lambda(t/2)$.<br>'
     +'<b>Find.</b> The responses to a shifted and a wider pulse, a test of two impulse responses, and the response to a cosine.<br>'
     +'<b>Method.</b> Time invariance moves a response with its input. Linearity adds the responses of the pieces. A convolution with a cosine is a product with $H(f)$ at that frequency.<br>'
     +'<b>Solution — (a).</b> The input is $x_1(t-3)$. By time invariance the output is $y_1(t-3)$. $$y(t)=2\\Lambda\\Bigl(\\frac{t-3}{2}\\Bigr)$$<br>'
     +'<b>Solution — (b).</b> $\\Pi(t/4)$ is $1$ on $|t|<2$. $\\Pi\\bigl((t+1)/2\\bigr)$ covers $(-2,0)$ and $\\Pi\\bigl((t-1)/2\\bigr)$ covers $(0,2)$. $$\\Pi(t/4)=\\Pi\\Bigl(\\frac{t+1}{2}\\Bigr)+\\Pi\\Bigl(\\frac{t-1}{2}\\Bigr)$$ '
     +'Apply linearity and time invariance to each piece. $$y(t)=2\\Lambda\\Bigl(\\frac{t+1}{2}\\Bigr)+2\\Lambda\\Bigl(\\frac{t-1}{2}\\Bigr)$$ '
     +'For $|t|\\le1$ both triangles are on, and $y=4-|t+1|-|t-1|=4-2=2$. For $1<|t|<3$ only one is on, and $y=3-|t|$. The response is a trapezoid, flat at $2$ on $|t|\\le1$ and zero for $|t|\\ge3$.<br>'
     +'<b>Solution — (c).</b> With $h_1$, the output is $\\Pi(t/2)\\star\\Pi(t/2)$. Two rectangles of width $2$ overlap over a length $2-|t|$ for $|t|<2$. That is $2\\Lambda(t/2)$, as required. For $h_2$, add the response of the cosine branch. $$\\begin{aligned}\\int_{-1}^{1}\\cos\\bigl(\\pi(t-\\tau)\\bigr)\\,d\\tau&=\\Bigl[-\\frac{\\sin(\\pi(t-\\tau))}{\\pi}\\Bigr]_{\\tau=-1}^{1}\\\\&=\\frac{\\sin(\\pi t+\\pi)-\\sin(\\pi t-\\pi)}{\\pi}\\\\&=\\frac{-\\sin(\\pi t)+\\sin(\\pi t)}{\\pi}=0\\end{aligned}$$ '
     +'So $h_2$ gives the same $y_1$. One response does not fix $h$. The transform of $\\Pi(t/2)$ is $2\\operatorname{sinc}(2f)$, which is zero at $f=\\pm\\tfrac12$. So this input cannot show what $h$ does at those frequencies.<br>'
     +'<b>Solution — (d).</b> The transform of $h_1$ is $H_1(f)=2\\operatorname{sinc}(2f)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. The input is at $f=\\tfrac14$. $$H_1\\bigl(\\tfrac14\\bigr)=2\\operatorname{sinc}(0.5)=2\\cdot\\frac2\\pi=\\frac4\\pi=1.273$$ '
     +'It is real and positive, so $y(t)=1.273\\cos(\\pi t/2)$. In frequency, $H_2(f)=H_1(f)+\\tfrac12\\bigl[\\delta(f-\\tfrac12)+\\delta(f+\\tfrac12)\\bigr]$. The extra impulses sit at $\\pm\\tfrac12$, not at $\\pm\\tfrac14$, so $h_2$ gives the same response.<br>'
     +'<b>Check.</b> Evaluate (b) at $t=2$ by convolution. $\\Pi(\\tau/4)$ is on $(-2,2)$ and $h_1(2-\\tau)$ is on $(1,3)$. They overlap on $(1,2)$, of length $1$, so $y(2)=1=3-2$.',
  figSol: () => { const a = ax({h:260, xr:[-4,4], yr:[0,2.6], xlabel:'t', ylabel:'\\text{amplitude}', xstep:1, yticksOverride:[]});
    pw(a, [[-4,0],[-2,0],[-2,1],[2,1],[2,0],[4,0]], {color:C.in, width:2, dash:'7 4'});
    a.curve(t=>2*tri((t+1)/2), {color:C.mid, width:1.6, dash:'3 4', n:800});
    a.curve(t=>2*tri((t-1)/2), {color:C.mid, width:1.6, dash:'3 4', n:800});
    pw(a, [[-4,0],[-3,0],[-1,2],[1,2],[3,0],[4,0]], {color:C.out, width:2.6});
    a.note(1.25, 2.32, 'y(t)', {tex:true, color:C.out}); a.note(2.1, 1.15, '\\Pi(t/4)', {tex:true, color:C.in});
    a.note(0.15, 2.14, '2', {tex:true, color:C.out}); a.note(-2.5, 1.0, '1', {tex:true, color:C.in});
    return a.svg(); },
  err:'Common error: answering (b) with $2\\Lambda(t/4)$. Doubling the input width does not stretch the output. Split the input into shifted copies and add their responses.',
  teach:'Ask which input would reveal $h$ completely. An impulse would, or any input whose transform has no zeros.' },

/* ---- the two-path channel, equal paths --------------------------------- */
{ id:'D1-10', module:'M1', type:'freq', src:'S1617 MT1 Q1 A',
  stem:'A radio channel has a direct path and one reflected path of the same strength: $y(t)=x(t)+\\alpha\\,x(t-\\tau)$ with $\\alpha=1$ and $\\tau=0.25$ ms. According to the information given above,',
  parts:['[5 pts] Find the impulse response $h(t)$ of the channel and sketch it.',
         '[8 pts] Find the frequency response $H(f)$, its amplitude spectrum and its phase spectrum. Sketch $|H(f)|$ for $0\\le f\\le10$ kHz.',
         '[7 pts] Find the output for $x(t)=\\cos(2\\pi\\,2000t)+\\cos(2\\pi\\,4000t)$.',
         '[5 pts] Is the channel distortionless? Find the lowest positive frequency at which $|H(f)|=1$.'],
  sol:'<b>Given.</b> $y(t)=x(t)+x(t-\\tau)$ with $\\tau=0.25$ ms.<br>'
     +'<b>Find.</b> $h(t)$, $H(f)$ with $|H|$ and $\\angle H$, the output for two tones, and the lowest $f>0$ with $|H|=1$.<br>'
     +'<b>Method.</b> Set $x=\\delta$ for $h$. Transform term by term: a delay $\\tau$ becomes $e^{-j2\\pi f\\tau}$. Then factor out $e^{-j\\pi f\\tau}$ to see the magnitude.<br>'
     +'<b>Solution — (a).</b> Put $x(t)=\\delta(t)$. $$h(t)=\\delta(t)+\\delta(t-\\tau)$$ '
     +'These are two unit impulses, at $0$ and at $0.25$ ms.<br>'
     +'<b>Solution — (b).</b> Transform and factor. $$\\begin{aligned}H(f)&=1+e^{-j2\\pi f\\tau}=e^{-j\\pi f\\tau}\\bigl(e^{j\\pi f\\tau}+e^{-j\\pi f\\tau}\\bigr)\\\\&=2\\cos(\\pi f\\tau)\\,e^{-j\\pi f\\tau}\\end{aligned}$$ '
     +'So $|H(f)|=2|\\cos(\\pi f\\tau)|$. The phase is $-\\pi f\\tau$ where $\\cos(\\pi f\\tau)>0$, with an extra $\\pm\\pi$ where it is negative. '
     +'The nulls are where $\\pi f\\tau=\\pi/2+k\\pi$, that is at $f=(2k+1)/(2\\tau)=2,6,10$ kHz. The peaks of $2$ are at $f=k/\\tau=0,4,8$ kHz. $|H|$ is a comb with period $1/\\tau=4$ kHz.<br>'
     +'<b>Solution — (c).</b> At $2$ kHz, $\\pi f\\tau=\\pi\\cdot2000\\cdot0.25\\times10^{-3}=\\pi/2$, so $H(2000)=0$. At $4$ kHz, $\\pi f\\tau=\\pi$. $$H(4000)=2\\cos(\\pi)\\,e^{-j\\pi}=(-2)(-1)=2$$ '
     +'$$y(t)=0+2\\cos(2\\pi\\,4000t)=2\\cos(2\\pi\\,4000t)$$<br>'
     +'<b>Solution — (d).</b> The channel is not distortionless. $|H(f)|$ swings from $0$ to $2$, so the tones of a signal get different gains. Set $2\\cos(\\pi f\\tau)=1$. $$\\pi f\\tau=\\frac\\pi3\\quad\\Longrightarrow\\quad f=\\frac{1}{3\\tau}=\\frac{1}{0.75\\times10^{-3}}=1333.3\\ \\text{Hz}$$<br>'
     +'<b>Check.</b> Delay each tone by $0.25$ ms. The $2$ kHz tone shifts by $2\\pi\\cdot2000\\cdot0.25\\times10^{-3}=\\pi$ and becomes $-\\cos$, which cancels the direct path. The $4$ kHz tone shifts by $2\\pi$ and adds to itself.',
  figSol: () => { const tau = 0.25;
    const a = ax({h:200, xr:[-0.2,0.6], yr:[0,1.5], xlabel:'t\\;(\\text{ms})', ylabel:'h(t)', xticksOverride:[0,0.25], yticksOverride:[1]});
    a.impulse(0, 1, {color:C.h, labelText:'1'}); a.impulse(tau, 1, {color:C.h, labelText:'1'});
    const b = ax({h:240, xr:[0,10], yr:[0,2.5], xlabel:'f\\;(\\text{kHz})', ylabel:'|H(f)|', xticksOverride:[0,1.333,2,4,6,8,10], yticksOverride:[1,2]});
    b.hline(1, {}); b.vline(4/3, {});
    b.curve(f=>2*Math.abs(Math.cos(Math.PI*f*tau)), {color:C.h, width:2.4, n:1600});
    b.point(2, 0, {color:C.out}); b.point(4, 2, {color:C.out});
    return stack(760, [[a.svg(),200],[b.svg(),240]]); },
  err:'Common error: writing $|H(f)|=1+\\alpha$ and calling the channel all-pass. The paths add as phasors, so $|H(f)|=\\sqrt{1+\\alpha^2+2\\alpha\\cos(2\\pi f\\tau)}$, which changes with $f$.',
  teach:'Ask how a receiver can avoid the null at $2$ kHz. It can move the signal to another band, or use a second antenna with a different path delay.' },

/* ---- the two-path channel, subtracting --------------------------------- */
{ id:'D1-11', module:'M1', type:'freq', src:'S1617 MT1 Q1 B',
  stem:'A channel subtracts a delayed copy of its input: $y(t)=x(t)+\\alpha\\,x(t-\\tau)$ with $\\alpha=-1$ and $\\tau=0.1$ ms. According to the information given above,',
  parts:['[5 pts] Find the impulse response $h(t)$ of the channel.',
         '[8 pts] Find $H(f)$, $|H(f)|$ and $\\angle H(f)$. Sketch $|H(f)|$ for $0\\le f\\le20$ kHz.',
         '[7 pts] Find the output for $x(t)=3+\\cos(2\\pi\\,5000t)$.',
         '[5 pts] Find $|H(f)|$ and $\\angle H(f)$ at $f=1$ kHz. Which frequencies does the channel pass best?'],
  sol:'<b>Given.</b> $y(t)=x(t)-x(t-\\tau)$ with $\\tau=0.1$ ms.<br>'
     +'<b>Find.</b> $h$, $H$, the output for DC plus a tone, and $H(1000)$.<br>'
     +'<b>Method.</b> Transform term by term, then factor out $e^{-j\\pi f\\tau}$. The difference of two exponentials gives a sine.<br>'
     +'<b>Solution — (a).</b> Put $x=\\delta$. $$h(t)=\\delta(t)-\\delta(t-\\tau)$$<br>'
     +'<b>Solution — (b).</b> Transform and factor, then write $2j=2e^{j\\pi/2}$. $$\\begin{aligned}H(f)&=1-e^{-j2\\pi f\\tau}=e^{-j\\pi f\\tau}\\bigl(e^{j\\pi f\\tau}-e^{-j\\pi f\\tau}\\bigr)\\\\&=2j\\sin(\\pi f\\tau)\\,e^{-j\\pi f\\tau}\\\\&=2\\sin(\\pi f\\tau)\\,e^{j(\\pi/2-\\pi f\\tau)}\\end{aligned}$$ '
     +'So $|H(f)|=2|\\sin(\\pi f\\tau)|$. For $0<f<10$ kHz the sine is positive, and $\\angle H(f)=\\pi/2-\\pi f\\tau$. '
     +'The nulls are at $f=k/\\tau=0,10,20$ kHz. The peaks of $2$ are at $f=(2k+1)/(2\\tau)=5,15$ kHz.<br>'
     +'<b>Solution — (c).</b> At $f=0$, $H(0)=0$, so the DC term $3$ is removed. At $5$ kHz, $\\pi f\\tau=\\pi\\cdot5000\\cdot10^{-4}=\\pi/2$. $$H(5000)=2\\sin\\bigl(\\tfrac\\pi2\\bigr)\\,e^{j(\\pi/2-\\pi/2)}=2$$ '
     +'$$y(t)=2\\cos(2\\pi\\,5000t)$$<br>'
     +'<b>Solution — (d).</b> At $1$ kHz, $\\pi f\\tau=0.1\\pi$. $$\\begin{aligned}|H(1000)|&=2\\sin(0.1\\pi)=2(0.309)=0.618\\\\\\angle H(1000)&=\\frac\\pi2-0.1\\pi=0.4\\pi=1.2566\\ \\text{rad}\\end{aligned}$$ '
     +'The channel passes frequencies near $5$ kHz and $15$ kHz best, where $|H|=2$. It blocks DC, so near $f=0$ it acts as a highpass filter.<br>'
     +'<b>Check.</b> Apply the channel directly. DC gives $3-3=0$. The $5$ kHz tone delayed by $0.1$ ms shifts by $\\pi$ and becomes $-\\cos$, so $y=\\cos-(-\\cos)=2\\cos(2\\pi\\,5000t)$.',
  figSol: () => { const tau = 0.1;
    const a = ax({h:250, xr:[0,20], yr:[0,2.5], xlabel:'f\\;(\\text{kHz})', ylabel:'|H(f)|', xticksOverride:[0,1,5,10,15,20], yticksOverride:[0.618,2]});
    a.curve(f=>2*Math.abs(Math.sin(Math.PI*f*tau)), {color:C.h, width:2.4, n:1600});
    a.point(0, 0, {color:C.out}); a.point(5, 2, {color:C.out}); a.point(1, 0.618, {color:C.out});
    return a.svg(); },
  err:'Common error: reading $H(f)=1-e^{-j2\\pi f\\tau}$ as $|H|=1-1=0$ at every frequency. The magnitude of a difference is not the difference of the magnitudes.',
  teach:'Ask what this channel does to a slowly varying signal. For small $\\tau$, $x(t)-x(t-\\tau)\\approx\\tau\\,x\'(t)$, so it acts as a differentiator.' },

/* ---- the two-path channel, weaker reflection ------------------------------ */
{ id:'D1-12', module:'M1', type:'freq', src:'S1617 MT1 Q1 C',
  stem:'A channel has a direct path and a weaker reflection: $y(t)=x(t)+\\alpha\\,x(t-\\tau)$ with $\\alpha=0.5$ and $\\tau=2\\ \\mu$s. According to the information given above,',
  parts:['[6 pts] Find $H(f)$, and show that $|H(f)|=\\sqrt{1+\\alpha^2+2\\alpha\\cos(2\\pi f\\tau)}$.',
         '[6 pts] Find the largest and the smallest value of $|H(f)|$, and where they occur. Sketch $|H(f)|$ for $0\\le f\\le1$ MHz.',
         '[7 pts] Find the output for $x(t)=\\cos(2\\pi\\,250\\times10^{3}t)+\\cos(2\\pi\\,500\\times10^{3}t)$.',
         '[6 pts] Find the ratio of the largest to the smallest gain in dB. Does the channel have a null?'],
  sol:'<b>Given.</b> $y(t)=x(t)+0.5\\,x(t-\\tau)$ with $\\tau=2\\ \\mu$s.<br>'
     +'<b>Find.</b> $|H(f)|$, its extremes, the output for two tones, and the gain ratio.<br>'
     +'<b>Method.</b> Write $H$ in real and imaginary parts, then take $|H|^2=\\operatorname{Re}^2+\\operatorname{Im}^2$.<br>'
     +'<b>Solution — (a).</b> Transform term by term and expand with Euler\'s formula, using $\\theta=2\\pi f\\tau$. $$H(f)=1+\\alpha e^{-j\\theta}=(1+\\alpha\\cos\\theta)-j\\,\\alpha\\sin\\theta$$ '
     +'$$\\begin{aligned}|H(f)|^2&=(1+\\alpha\\cos\\theta)^2+\\alpha^2\\sin^2\\theta\\\\&=1+2\\alpha\\cos\\theta+\\alpha^2(\\cos^2\\theta+\\sin^2\\theta)\\\\&=1+\\alpha^2+2\\alpha\\cos\\theta\\end{aligned}$$ '
     +'With $\\alpha=0.5$, $|H(f)|=\\sqrt{1.25+\\cos(2\\pi f\\tau)}$.<br>'
     +'<b>Solution — (b).</b> The largest value is at $\\cos\\theta=1$: $\\sqrt{2.25}=1.5$, at $f=k/\\tau=0,500,1000$ kHz. The smallest is at $\\cos\\theta=-1$: $\\sqrt{0.25}=0.5$, at $f=(2k+1)/(2\\tau)=250,750$ kHz. $|H|$ repeats every $1/\\tau=500$ kHz.<br>'
     +'<b>Solution — (c).</b> At $250$ kHz, $\\theta=2\\pi\\cdot250\\times10^{3}\\cdot2\\times10^{-6}=\\pi$, so $H=1+0.5e^{-j\\pi}=0.5$. At $500$ kHz, $\\theta=2\\pi$, so $H=1+0.5=1.5$. Both values are real and positive, so neither tone changes phase. $$y(t)=0.5\\cos(2\\pi\\,250\\times10^{3}t)+1.5\\cos(2\\pi\\,500\\times10^{3}t)$$<br>'
     +'<b>Solution — (d).</b> $$20\\log_{10}\\frac{1.5}{0.5}=20\\log_{10}3=9.54\\ \\text{dB}$$ '
     +'There is no null, because $|H(f)|\\ge1-\\alpha=0.5>0$. A null needs $\\alpha=\\pm1$.<br>'
     +'<b>Check.</b> Apply the channel directly at $250$ kHz. The delay of $2\\ \\mu$s is half a period, so $x(t-\\tau)=-\\cos(2\\pi\\,250\\times10^{3}t)$ and $y=\\cos-0.5\\cos=0.5\\cos$.',
  figSol: () => { const tau = 2e-3;
    const a = ax({h:250, xr:[0,1000], yr:[0,1.9], xlabel:'f\\;(\\text{kHz})', ylabel:'|H(f)|', xticksOverride:[0,250,500,750,1000], yticksOverride:[0.5,1,1.5]});
    a.hline(0.5, {}); a.hline(1.5, {});
    a.curve(f=>Math.sqrt(1.25 + Math.cos(TAU*f*tau)), {color:C.h, width:2.4, n:1600});
    a.point(250, 0.5, {color:C.out}); a.point(500, 1.5, {color:C.out});
    return a.svg(); },
  err:'Common error: taking $|H(f)|=1+\\alpha=1.5$ at every frequency. That holds only where the two paths arrive in phase.',
  teach:'Ask how the swing changes as $\\alpha$ grows towards $1$. The gain runs from $1-\\alpha$ to $1+\\alpha$, so the ratio grows without bound and nulls appear.' },

/* ---- the two-path channel, three paths ---------------------------------- */
{ id:'D1-13', module:'M1', type:'freq', src:'S1617 MT1 Q1 D',
  stem:'A channel has three paths of equal strength, each delayed by $\\tau=1$ ms more than the one before: $y(t)=x(t)+x(t-\\tau)+x(t-2\\tau)$. According to the information given above,',
  parts:['[7 pts] Find the impulse response $h(t)$ and the frequency response $H(f)$. Show that $H(f)=\\bigl[1+2\\cos(2\\pi f\\tau)\\bigr]e^{-j2\\pi f\\tau}$.',
         '[6 pts] Sketch $|H(f)|$ for $0\\le f\\le2$ kHz, and find its nulls and its largest values there.',
         '[6 pts] Find the output for $x(t)=1+2\\cos(2\\pi\\,500t)$.',
         '[6 pts] Find the output for $x(t)=\\cos(2\\pi\\,250t)$, and explain the result as a delay.'],
  sol:'<b>Given.</b> $y(t)=x(t)+x(t-\\tau)+x(t-2\\tau)$ with $\\tau=1$ ms.<br>'
     +'<b>Find.</b> $h$, $H$, the nulls and peaks of $|H|$, and the outputs for two inputs.<br>'
     +'<b>Method.</b> Transform term by term. Then factor out the middle delay, $e^{-j2\\pi f\\tau}$, so the other two terms pair into a cosine.<br>'
     +'<b>Solution — (a).</b> Put $x=\\delta$. $$h(t)=\\delta(t)+\\delta(t-\\tau)+\\delta(t-2\\tau)$$ '
     +'Transform with $\\theta=2\\pi f\\tau$, and use $e^{j\\theta}+e^{-j\\theta}=2\\cos\\theta$. $$\\begin{aligned}H(f)&=1+e^{-j\\theta}+e^{-j2\\theta}=e^{-j\\theta}\\bigl(e^{j\\theta}+1+e^{-j\\theta}\\bigr)\\\\&=\\bigl[1+2\\cos(2\\pi f\\tau)\\bigr]e^{-j2\\pi f\\tau}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> $|H(f)|=|1+2\\cos\\theta|$. The largest value is $3$, at $\\cos\\theta=1$, that is at $f=k/\\tau=0,1,2$ kHz. '
     +'The nulls are at $\\cos\\theta=-\\tfrac12$, that is $\\theta=2\\pi/3$ or $4\\pi/3$. $$f=\\frac{1}{3\\tau}=333.3\\ \\text{Hz},\\qquad f=\\frac{2}{3\\tau}=666.7\\ \\text{Hz}$$ '
     +'They repeat at $1333.3$ and $1666.7$ Hz. Between the two nulls, at $500$ Hz, a small lobe of height $|1-2|=1$ appears.<br>'
     +'<b>Solution — (c).</b> At $f=0$, $H(0)=1+2=3$. At $500$ Hz, $\\theta=\\pi$. $$H(500)=\\bigl[1+2\\cos\\pi\\bigr]e^{-j\\pi}=(-1)(-1)=1$$ '
     +'$$y(t)=3\\cdot1+1\\cdot2\\cos(2\\pi\\,500t)=3+2\\cos(2\\pi\\,500t)$$<br>'
     +'<b>Solution — (d).</b> At $250$ Hz, $\\theta=\\pi/2$, so $1+2\\cos\\theta=1$. $$H(250)=e^{-j\\pi/2}=-j,\\qquad y(t)=\\cos\\bigl(2\\pi\\,250t-\\tfrac\\pi2\\bigr)=\\sin(2\\pi\\,250t)$$ '
     +'Where $1+2\\cos\\theta>0$, the phase is $-2\\pi f\\tau$. That is a pure delay of $\\tau=1$ ms. At $250$ Hz, $1$ ms is a quarter period, so the cosine becomes a sine.<br>'
     +'<b>Check.</b> Apply the channel directly at $250$ Hz. A delay of $1$ ms subtracts $\\pi/2$, and $2$ ms subtracts $\\pi$. $$\\cos(2\\pi\\,250t)+\\sin(2\\pi\\,250t)-\\cos(2\\pi\\,250t)=\\sin(2\\pi\\,250t)$$',
  figSol: () => { const tau = 1;
    const a = ax({h:250, xr:[0,2], yr:[0,3.4], xlabel:'f\\;(\\text{kHz})', ylabel:'|H(f)|', xticksOverride:[0.333,0.667,1,1.333,1.667,2], yticksOverride:[1,3]});
    a.vline(0.25, {}); a.vline(0.5, {});
    a.note(0.15, 3.25, '250\\;\\text{Hz}', {tex:true, color:C.out}); a.note(0.47, 3.25, '500\\;\\text{Hz}', {tex:true, color:C.out});
    a.curve(f=>Math.abs(1 + 2*Math.cos(TAU*f*tau)), {color:C.h, width:2.4, n:1600});
    a.point(0, 3, {color:C.out}); a.point(0.25, 1, {color:C.out}); a.point(0.5, 1, {color:C.out});
    return a.svg(); },
  err:'Common error: adding the three magnitudes and writing $|H(f)|=3$ at every frequency. The paths add as phasors, and at $333.3$ Hz they cancel.',
  teach:'Ask for the rule with $N$ equal paths. The magnitude is $|\\sin(N\\pi f\\tau)/\\sin(\\pi f\\tau)|$, with $N-1$ nulls between two peaks.' },

/* ---- the RC lowpass filter ------------------------------------------------ */
{ id:'D1-14', module:'M1', type:'freq', src:'PS P2.59',
  stem:'An RC lowpass filter has a resistor $R=1\\ \\text{k}\\Omega$ in series and a capacitor $C=0.1\\ \\mu\\text{F}$ across the output. According to the information given above,',
  parts:['[6 pts] Find the transfer function $H(f)=Y(f)/X(f)$ and the impulse response $h(t)$.',
         '[5 pts] Find the 3 dB cutoff frequency $f_{3\\text{dB}}$.',
         '[8 pts] Find the output for $x(t)=2\\cos(2\\pi\\,1000t)+\\cos(2\\pi\\,5000t)$.',
         '[6 pts] At which frequency is $|H(f)|=0.1$?'],
  sol:'<b>Given.</b> $R=10^{3}\\ \\Omega$ and $C=10^{-7}$ F, so $RC=10^{-4}$ s.<br>'
     +'<b>Find.</b> $H(f)$, $h(t)$, $f_{3\\text{dB}}$, the output for two tones, and the frequency where $|H|=0.1$.<br>'
     +'<b>Method.</b> Treat the circuit as a voltage divider with impedances $R$ and $1/(j2\\pi fC)$. Then read $h$ from the transform table.<br>'
     +'<b>Solution — (a).</b> The output is taken across the capacitor. $$H(f)=\\frac{1/(j2\\pi fC)}{R+1/(j2\\pi fC)}=\\frac{1}{1+j2\\pi fRC}$$ '
     +'Write it as $\\frac{1/RC}{1/RC+j2\\pi f}$ and use the pair $e^{-at}u_{-1}(t)\\leftrightarrow1/(a+j2\\pi f)$ with $a=1/RC$. $$h(t)=\\frac{1}{RC}e^{-t/RC}u_{-1}(t)=10^{4}e^{-10^{4}t}u_{-1}(t)$$<br>'
     +'<b>Solution — (b).</b> $|H(f)|=1/\\sqrt{1+(2\\pi fRC)^2}$. It equals $1/\\sqrt2$ when $2\\pi fRC=1$. $$f_{3\\text{dB}}=\\frac{1}{2\\pi RC}=\\frac{1}{2\\pi\\times10^{-4}}=1591.5\\ \\text{Hz}$$<br>'
     +'<b>Solution — (c).</b> At $1$ kHz, $2\\pi fRC=2\\pi\\cdot10^{3}\\cdot10^{-4}=0.6283$. $$\\begin{aligned}|H(1000)|&=\\frac{1}{\\sqrt{1+0.6283^2}}=\\frac{1}{\\sqrt{1.3948}}=0.8467\\\\\\angle H(1000)&=-\\arctan(0.6283)=-0.5609\\ \\text{rad}\\end{aligned}$$ '
     +'At $5$ kHz, $2\\pi fRC=\\pi=3.1416$. $$\\begin{aligned}|H(5000)|&=\\frac{1}{\\sqrt{1+9.8696}}=0.3033\\\\\\angle H(5000)&=-\\arctan(3.1416)=-1.2626\\ \\text{rad}\\end{aligned}$$ '
     +'Each tone is scaled by $|H|$ and shifted by $\\angle H$. $$y(t)=1.693\\cos(2\\pi\\,1000t-0.5609)+0.3033\\cos(2\\pi\\,5000t-1.2626)$$<br>'
     +'<b>Solution — (d).</b> Set $|H|=0.1$ and solve for $f$. $$\\begin{aligned}\\frac{1}{\\sqrt{1+(f/f_{3\\text{dB}})^2}}&=0.1\\\\1+(f/f_{3\\text{dB}})^2&=100\\\\f&=\\sqrt{99}\\,f_{3\\text{dB}}=9.950\\times1591.5=15\\,835\\ \\text{Hz}\\end{aligned}$$<br>'
     +'<b>Check.</b> Far above the cutoff, $|H(f)|\\approx f_{3\\text{dB}}/f$. At $15\\,835$ Hz this gives $1591.5/15\\,835=0.1005$, close to $0.1$.',
  figSol: () => { const f3 = 1.5915;
    const H = f => 1/Math.sqrt(1 + (f/f3)*(f/f3));
    const a = ax({h:250, xr:[0,20], yr:[0,1.2], xlabel:'f\\;(\\text{kHz})', ylabel:'|H(f)|', xticksOverride:[0,1.5915,5,10,15.835,20], yticksOverride:[0.1,0.3033,0.7071,1]});
    a.hline(Math.SQRT1_2, {}); a.hline(0.1, {});
    a.curve(H, {color:C.h, width:2.4, n:1600});
    a.point(1, H(1), {color:C.out}); a.point(5, H(5), {color:C.out}); a.point(15.835, 0.1, {color:C.out});
    a.note(1.25, 0.95, '0.8467', {tex:true, color:C.out});
    return a.svg(); },
  err:'Common error: writing $|H|=1/\\sqrt{1+(fRC)^2}$ without the $2\\pi$. That puts the cutoff at $10$ kHz instead of $1591.5$ Hz.',
  teach:'Ask for the phase at the cutoff. It is $-\\pi/4$, so a tone at $f_{3\\text{dB}}$ lags by an eighth of a period.' },

/* ---- a Fourier series read off a sum of cosines ---------------------------- */
{ id:'D1-15', module:'M1', type:'fs', src:'PS P2.39',
  stem:'Consider the periodic signal $x(t)=3\\cos^2(2\\pi\\,100t)+2\\sin(2\\pi\\,300t)$. According to the information given above,',
  parts:['[5 pts] Find the fundamental period $T_0$ and the fundamental frequency $f_0$.',
         '[8 pts] Find the exponential Fourier-series coefficients $x_n$.',
         '[6 pts] Sketch the magnitude and phase line spectra.',
         '[6 pts] Find the power of $x(t)$ with Parseval\'s relation. What share of it passes an ideal lowpass filter with cutoff $250$ Hz?'],
  sol:'<b>Given.</b> $x(t)=3\\cos^2(2\\pi\\,100t)+2\\sin(2\\pi\\,300t)$.<br>'
     +'<b>Find.</b> $T_0$, $f_0$, the $x_n$, the line spectra, the power, and the share below $250$ Hz.<br>'
     +'<b>Method.</b> Remove the square with $\\cos^2A=\\tfrac12+\\tfrac12\\cos2A$. Then write each term with Euler\'s formula and read off the coefficients.<br>'
     +'<b>Solution — (a).</b> Remove the square. $$x(t)=1.5+1.5\\cos(2\\pi\\,200t)+2\\sin(2\\pi\\,300t)$$ '
     +'The frequencies are $200$ and $300$ Hz. Their largest common divisor is $100$ Hz, since $200=2\\cdot100$ and $300=3\\cdot100$. So $f_0=100$ Hz and $T_0=10$ ms.<br>'
     +'<b>Solution — (b).</b> Use $\\cos\\theta=\\tfrac12(e^{j\\theta}+e^{-j\\theta})$ and $\\sin\\theta=\\tfrac1{2j}(e^{j\\theta}-e^{-j\\theta})$. $$x(t)=1.5+0.75e^{j2\\pi200t}+0.75e^{-j2\\pi200t}+\\frac1je^{j2\\pi300t}-\\frac1je^{-j2\\pi300t}$$ '
     +'The line at $n f_0$ has coefficient $x_n$. With $1/j=-j$: $$x_0=1.5,\\quad x_{\\pm2}=0.75,\\quad x_3=-j,\\quad x_{-3}=j$$ '
     +'All other coefficients are zero, $x_{\\pm1}$ included.<br>'
     +'<b>Solution — (c).</b> The magnitudes are $1.5$ at $n=0$, $0.75$ at $n=\\pm2$ and $1$ at $n=\\pm3$. The phases are $0$ at $n=0,\\pm2$, $-\\pi/2$ at $n=3$ and $+\\pi/2$ at $n=-3$.<br>'
     +'<b>Solution — (d).</b> Parseval\'s relation adds $|x_n|^2$ over all lines. $$P_x=1.5^2+2(0.75)^2+2(1)^2=2.25+1.125+2=5.375$$ '
     +'The filter keeps the lines at $0$ and $\\pm200$ Hz, with power $2.25+1.125=3.375$. $$\\frac{3.375}{5.375}=0.6279=62.79\\%$$<br>'
     +'<b>Check.</b> Add the powers in the time domain. The DC level $1.5$ gives $2.25$. A cosine of amplitude $A$ gives $A^2/2$: $1.5^2/2=1.125$ and $2^2/2=2$. The sum is $5.375$.',
  figSol: () => { const a = ax({h:230, xr:[-380,380], yr:[0,1.8], xlabel:'f\\;(\\text{Hz})', ylabel:'|x_n|', xticksOverride:[-300,-200,0,200,300], yticksOverride:[]});
    a.stem([[-300,1],[-200,0.75],[0,1.5],[200,0.75],[300,1]], {color:C.in});
    a.note(-290, 1.12, '1', {tex:true, color:C.in}); a.note(-190, 0.87, '0.75', {tex:true, color:C.in}); a.note(12, 1.6, '1.5', {tex:true, color:C.in});
    a.note(210, 0.87, '0.75', {tex:true, color:C.in}); a.note(310, 1.12, '1', {tex:true, color:C.in});
    const b = ax({h:230, xr:[-380,380], yr:[-2.1,2.1], xlabel:'f\\;(\\text{Hz})', ylabel:'\\angle x_n', xticksOverride:[-300,-200,0,200,300], yticksOverride:[]});
    b.stem([[-300,Math.PI/2],[300,-Math.PI/2]], {color:C.mid});
    b.note(-290, 1.75, '\\pi/2', {tex:true, color:C.mid}); b.note(310, -1.75, '-\\pi/2', {tex:true, color:C.mid});
    return stack(760, [[a.svg(),230],[b.svg(),230]]); },
  err:'Common error: taking $T_0=5$ ms from the $200$ Hz term alone, or dropping the DC part $1.5$ that $\\cos^2$ carries.',
  teach:'Ask what changes if the sine is at $250$ Hz. Then $f_0=50$ Hz and $T_0=20$ ms.' },

/* ---- a square wave, shifted and differentiated ------------------------------ */
{ id:'D1-16', module:'M1', type:'fs', src:'PS P2.41',
  stem:'A square wave $x(t)$ of period $T_0=1$ ms is even. Over one period it equals $+1$ for $|t|<T_0/4$ and $-1$ for $T_0/4<|t|<T_0/2$. According to the information given above,',
  parts:['[7 pts] Find the Fourier-series coefficients $x_n$, and give $x_0$, $x_1$ and $x_2$.',
         '[6 pts] Let $y(t)=x(t-0.25\\ \\text{ms})$. Find $y_n$ and $y_1$, and describe $y(t)$.',
         '[7 pts] Let $z(t)=dx(t)/dt$. Describe $z(t)$, and find $z_n$ and $z_1$.',
         '[5 pts] Find the power of $x(t)$ and the share of it in the fundamental, the lines $n=\\pm1$.'],
  sol:'<b>Given.</b> An even $\\pm1$ square wave with $T_0=1$ ms, so $f_0=1$ kHz.<br>'
     +'<b>Find.</b> $x_n$, the coefficients of a shifted copy and of the derivative, the power, and the share in the fundamental.<br>'
     +'<b>Method.</b> Compute $x_n$ once. A time shift by $t_0$ multiplies $x_n$ by $e^{-j2\\pi nt_0/T_0}$. A derivative multiplies $x_n$ by $j2\\pi nf_0$.<br>'
     +'<b>Solution — (a).</b> The wave is $+1$ for half of each period and $-1$ for the other half, so $x_0=0$. For $n\\ne0$, the wave is even, so only the cosine part remains. Let $a=2\\pi n/T_0$. $$\\begin{aligned}x_n&=\\frac2{T_0}\\Bigl[\\int_0^{T_0/4}\\cos(at)\\,dt-\\int_{T_0/4}^{T_0/2}\\cos(at)\\,dt\\Bigr]\\\\&=\\frac2{T_0}\\Bigl[\\frac{\\sin(\\pi n/2)}{a}-\\frac{\\sin(\\pi n)-\\sin(\\pi n/2)}{a}\\Bigr]\\\\&=\\frac{4\\sin(\\pi n/2)}{aT_0}=\\frac{2\\sin(\\pi n/2)}{\\pi n}\\end{aligned}$$ '
     +'So $x_1=2/\\pi=0.6366$ and $x_2=0$, since $\\sin\\pi=0$.<br>'
     +'<b>Solution — (b).</b> Here $t_0/T_0=\\tfrac14$. $$y_n=x_n\\,e^{-j2\\pi n/4}=x_n\\,e^{-j\\pi n/2},\\qquad y_1=0.6366\\,(-j)=-0.6366j$$ '
     +'$y(t)$ is the odd square wave: $+1$ on $(0,T_0/2)$ and $-1$ on $(-T_0/2,0)$. Its magnitudes $|y_n|=|x_n|$ do not change.<br>'
     +'<b>Solution — (c).</b> $x$ jumps up by $2$ at $t=-T_0/4$ and down by $2$ at $t=T_0/4$, once in each period. So $z(t)$ is a train of impulses of weight $+2$ and $-2$. $$z_n=j2\\pi nf_0\\,x_n,\\qquad z_1=j2\\pi\\cdot1000\\cdot\\frac2\\pi=4000j$$<br>'
     +'<b>Solution — (d).</b> $|x(t)|^2=1$ at every $t$, so $P_x=1$. The fundamental carries $|x_1|^2+|x_{-1}|^2$. $$2\\Bigl(\\frac2\\pi\\Bigr)^2=\\frac{8}{\\pi^2}=0.8106=81.06\\%$$<br>'
     +'<b>Check.</b> Find $z_1$ from the impulses directly. One period holds $+2\\delta(t+T_0/4)$ and $-2\\delta(t-T_0/4)$. $$\\begin{aligned}z_1&=\\frac1{T_0}\\Bigl[2e^{j\\pi/2}-2e^{-j\\pi/2}\\Bigr]=\\frac{4j\\sin(\\pi/2)}{T_0}\\\\&=\\frac{4j}{10^{-3}}=4000j\\end{aligned}$$',
  figSol: () => { const sq = t => { const u = ((t + 0.5) % 1 + 1) % 1 - 0.5; return Math.abs(u) < 0.25 ? 1 : -1; };
    const a = ax({h:210, xr:[-1.4,1.4], yr:[-1.6,1.6], xlabel:'t\\;(\\text{ms})', ylabel:'x(t)', xticksOverride:[-1,1], yticksOverride:[]});
    a.curve(sq, {color:C.in, width:2.4, n:2400});
    a.note(0.06, 1.28, '1', {tex:true, color:C.in}); a.note(0.45, -1.48, '-1', {tex:true, color:C.in});
    const b = ax({h:230, xr:[-1.4,1.4], yr:[-2.7,2.7], xlabel:'t\\;(\\text{ms})', ylabel:'z(t)', xticksOverride:[-1,-0.25,1], yticksOverride:[]});
    b.note(0.3, 0.4, '0.25', {tex:true, color:C.mid});
    [-1.25,-0.25,0.75].forEach(t=>b.impulse(t, 2, {color:C.mid, labelText:'2'}));
    [-0.75,0.25,1.25].forEach(t=>b.impulse(t, -2, {color:C.mid, labelText:'-2'}));
    return stack(760, [[a.svg(),210],[b.svg(),230]]); },
  err:'Common error: in (b), moving the lines along the frequency axis. A time shift keeps $|y_n|=|x_n|$ and only adds the phase $-\\pi n/2$.',
  teach:'Ask why $x_2=0$. The second half of each period is the negative of the first, and that symmetry removes every even harmonic.' },

/* ---- a triangle wave ---------------------------------------------------------- */
{ id:'D1-17', module:'M1', type:'fs', src:'PS P2.43',
  stem:'A triangle wave $x(t)$ of period $T_0=2$ ms rises from $0$ to $1$ and falls back. Over one period, $x(t)=1-|t|/(T_0/2)$ for $|t|\\le T_0/2$. According to the information given above,',
  parts:['[5 pts] Find the DC value $x_0$.',
         '[9 pts] Find $x_n$ for $n\\ne0$. Show that the even harmonics are zero, and give $x_1$ and $x_3$.',
         '[5 pts] Find the power of $x(t)$ in the time domain.',
         '[6 pts] What share of the power do the DC and the fundamental carry? Up to which harmonic must a filter pass to keep more than $99.9\\%$?'],
  sol:'<b>Given.</b> An even triangle wave from $0$ to $1$ with $T_0=2$ ms, so $f_0=500$ Hz.<br>'
     +'<b>Find.</b> $x_0$, $x_n$, $P_x$, and the power shares.<br>'
     +'<b>Method.</b> The wave is even, so $x_n$ is a cosine integral over half a period. Integrate by parts once.<br>'
     +'<b>Solution — (a).</b> $x_0$ is the mean, the area of one triangle over $T_0$. $$x_0=\\frac{\\tfrac12\\cdot T_0\\cdot1}{T_0}=\\frac12$$<br>'
     +'<b>Solution — (b).</b> Let $a=2\\pi n/T_0$, so $aT_0/2=\\pi n$. $$x_n=\\frac2{T_0}\\int_0^{T_0/2}\\Bigl(1-\\frac{2t}{T_0}\\Bigr)\\cos(at)\\,dt$$ '
     +'The first part is $\\int_0^{T_0/2}\\cos(at)\\,dt=\\sin(\\pi n)/a=0$. Integrate the second part by parts. $$\\begin{aligned}\\int_0^{T_0/2}t\\cos(at)\\,dt&=\\Bigl[\\frac{t\\sin(at)}{a}\\Bigr]_0^{T_0/2}+\\Bigl[\\frac{\\cos(at)}{a^2}\\Bigr]_0^{T_0/2}\\\\&=0+\\frac{\\cos(\\pi n)-1}{a^2}\\end{aligned}$$ '
     +'Put the parts together, with $a^2=4\\pi^2n^2/T_0^2$. $$x_n=\\frac2{T_0}\\cdot\\Bigl(-\\frac2{T_0}\\Bigr)\\cdot\\frac{\\cos(\\pi n)-1}{a^2}=\\frac{1-(-1)^n}{\\pi^2n^2}$$ '
     +'For even $n$, $1-(-1)^n=0$. For odd $n$, $x_n=2/(\\pi^2n^2)$. So $x_1=2/\\pi^2=0.2026$ and $x_3=2/(9\\pi^2)=0.0225$.<br>'
     +'<b>Solution — (c).</b> Use the symmetry and substitute $v=1-2t/T_0$, so $dt=-\\tfrac{T_0}2dv$ and $v$ runs from $1$ to $0$. $$P_x=\\frac2{T_0}\\int_0^{T_0/2}\\Bigl(1-\\frac{2t}{T_0}\\Bigr)^2dt=\\frac2{T_0}\\cdot\\frac{T_0}2\\int_0^1v^2\\,dv=\\frac13$$<br>'
     +'<b>Solution — (d).</b> The DC and the lines $n=\\pm1$ carry $0.25+2(0.2026)^2=0.25+0.0821=0.3321$. That is $0.3321/0.3333=99.64\\%$. '
     +'Adding $n=\\pm3$ adds $2(0.0225)^2=0.0010$, for $0.3331$ and $99.94\\%$. So a filter must pass up to the third harmonic, $1.5$ kHz.<br>'
     +'<b>Check.</b> Parseval with $\\sum_{n\\,\\text{odd}>0}1/n^4=\\pi^4/96$ gives the same power. $$\\frac14+2\\cdot\\frac{4}{\\pi^4}\\cdot\\frac{\\pi^4}{96}=\\frac14+\\frac1{12}=\\frac13$$',
  figSol: () => { const tw = t => { const u = ((t + 1) % 2 + 2) % 2 - 1; return 1 - Math.abs(u); };
    const a = ax({h:210, xr:[-3,3], yr:[0,1.3], xlabel:'t\\;(\\text{ms})', ylabel:'x(t)', xstep:1, yticksOverride:[0.5]});
    a.note(0.12, 1.12, '1', {tex:true, color:C.in});
    a.curve(tw, {color:C.in, width:2.4, n:1200});
    const b = ax({h:230, xr:[-3.3,3.3], yr:[0,0.6], xlabel:'f\\;(\\text{kHz})', ylabel:'x_n', xticksOverride:[-2.5,-1.5,-0.5,0,0.5,1.5,2.5], yticksOverride:[]});
    const pts = []; for(let n=-6;n<=6;n++) pts.push([n*0.5, n===0 ? 0.5 : (n%2 ? 2/(Math.PI*Math.PI*n*n) : 0)]);
    b.stem(pts, {color:C.in});
    b.note(0.08, 0.55, '0.5', {tex:true, color:C.in}); b.note(0.58, 0.25, '0.2026', {tex:true, color:C.in}); b.note(1.58, 0.07, '0.0225', {tex:true, color:C.in});
    return stack(760, [[a.svg(),210],[b.svg(),230]]); },
  err:'Common error: using $2/(\\pi^2n^2)$ for the even harmonics as well. For even $n$ the factor $1-(-1)^n$ is zero, so those lines vanish.',
  teach:'Ask why the triangle needs fewer harmonics than the square wave. Its coefficients fall as $1/n^2$, the square wave\'s as $1/n$, because the triangle has no jumps.' },

/* ---- a pulse train through an ideal lowpass filter ---------------------------- */
{ id:'D1-18', module:'M1', type:'fs', src:'PS P2.44',
  stem:'A periodic train of rectangular pulses has height $2$, pulse width $\\tau=1$ ms and period $T_0=5$ ms, with one pulse centred at $t=0$. It passes through an ideal lowpass filter with cutoff $500$ Hz and gain $1$ in the passband. According to the information given above,',
  parts:['[7 pts] Find the Fourier-series coefficients $x_n$ of the input. Use $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.',
         '[5 pts] Sketch the line spectrum of the input with the filter on it. Which lines pass?',
         '[7 pts] Find the output $y(t)$.',
         '[6 pts] Find the powers of the input and the output, and the share of the input power that passes.'],
  sol:'<b>Given.</b> Pulses of height $2$, width $\\tau=1$ ms, period $T_0=5$ ms, so $f_0=200$ Hz. An ideal lowpass filter passes $|f|<500$ Hz.<br>'
     +'<b>Find.</b> $x_n$, the lines that pass, $y(t)$, $P_x$, $P_y$ and their ratio.<br>'
     +'<b>Method.</b> Compute $x_n$ over one period. The filter multiplies the line at $nf_0$ by $H(nf_0)$, which is $1$ or $0$ here.<br>'
     +'<b>Solution — (a).</b> One pulse lies in the period $(-T_0/2,T_0/2)$. $$\\begin{aligned}x_n&=\\frac1{T_0}\\int_{-\\tau/2}^{\\tau/2}2e^{-j2\\pi nt/T_0}\\,dt=\\frac2{T_0}\\cdot\\frac{e^{j\\pi n\\tau/T_0}-e^{-j\\pi n\\tau/T_0}}{j2\\pi n/T_0}\\\\&=\\frac2{T_0}\\cdot\\frac{\\sin(\\pi n\\tau/T_0)}{\\pi n/T_0}=\\frac{2\\tau}{T_0}\\operatorname{sinc}\\Bigl(\\frac{n\\tau}{T_0}\\Bigr)=0.4\\operatorname{sinc}(n/5)\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> The lines sit at $f=200n$ Hz, under a $\\operatorname{sinc}$ envelope with its first zero at $n=5$, or $1$ kHz. The filter passes the lines at $0$, $\\pm200$ and $\\pm400$ Hz. '
     +'$$\\begin{aligned}x_0&=0.4\\\\x_{\\pm1}&=0.4\\operatorname{sinc}(0.2)=0.4\\cdot\\frac{\\sin(0.2\\pi)}{0.2\\pi}=0.4\\cdot0.9355=0.3742\\\\x_{\\pm2}&=0.4\\operatorname{sinc}(0.4)=0.4\\cdot0.7568=0.3027\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The coefficients are real, so each pair $x_{\\pm n}$ gives $2x_n\\cos(2\\pi nf_0t)$. $$y(t)=0.4+0.7484\\cos(2\\pi\\,200t)+0.6054\\cos(2\\pi\\,400t)$$<br>'
     +'<b>Solution — (d).</b> The input power is the mean of $|x|^2$. $$P_x=\\frac1{T_0}\\int_{-\\tau/2}^{\\tau/2}2^2\\,dt=\\frac{4\\tau}{T_0}=\\frac45=0.8$$ '
     +'The output power adds the powers of its terms. $$P_y=0.4^2+\\frac{0.7484^2}{2}+\\frac{0.6054^2}{2}=0.16+0.2801+0.1833=0.6234$$ '
     +'$$\\frac{P_y}{P_x}=\\frac{0.6234}{0.8}=0.779=77.9\\%$$<br>'
     +'<b>Check.</b> At $t=0$ the output is $0.4+0.7484+0.6054=1.754$. That is below the pulse height $2$, as a smoothed pulse should be.',
  figSol: () => { const a = ax({h:230, xr:[-1300,1300], yr:[0,0.55], xlabel:'f\\;(\\text{Hz})', ylabel:'x_n', xticksOverride:[-1000,-500,-400,-200,0,200,400,500,1000], yticksOverride:[]});
    a.rect(-500, 0, 500, 0.5, {fill:C.dec.h});
    const pts = []; for(let n=-6;n<=6;n++) pts.push([200*n, 0.4*sinc(n/5)]);
    a.stem(pts, {color:C.in});
    a.note(520, 0.47, 'H(f)', {tex:true, color:C.h});
    const b = ax({h:230, xr:[-6,6], yr:[-0.4,2.3], xlabel:'t\\;(\\text{ms})', ylabel:'\\text{amplitude}', xticksOverride:[-5,-0.5,0.5,5], yticksOverride:[1]});
    b.note(0.6, 2.1, '2', {tex:true, color:C.in});
    const pt = t => { const u = ((t + 2.5) % 5 + 5) % 5 - 2.5; return Math.abs(u) < 0.5 ? 2 : 0; };
    b.curve(pt, {color:C.in, width:2, dash:'7 4', n:2400});
    b.curve(t => 0.4 + 0.7484*Math.cos(TAU*0.2*t) + 0.6054*Math.cos(TAU*0.4*t), {color:C.out, width:2.4, n:1200});
    b.note(1.3, 1.6, 'y(t)', {tex:true, color:C.out});
    return stack(760, [[a.svg(),230],[b.svg(),230]]); },
  err:'Common error: using $x_n=2\\operatorname{sinc}(n/5)$ without the factor $\\tau/T_0$. The coefficient is a mean over one period, so $x_0=0.4$, not $2$.',
  teach:'Ask what cutoff keeps the whole main lobe of the $\\operatorname{sinc}$. Just under $1$ kHz, which keeps the lines up to $n=\\pm4$.' },

/* ---- transforms from the table and the properties --------------------------- */
{ id:'D1-19', module:'M1', type:'ft', src:'PS P2.46',
  stem:'Find the Fourier transform of each signal below, using the table of transform pairs and the properties of the Fourier transform. Use $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.',
  parts:['[5 pts] $x_1(t)=\\Pi\\bigl((t-2)/4\\bigr)$.',
         '[5 pts] $x_2(t)=e^{-3|t|}$.',
         '[5 pts] $x_3(t)=t\\,e^{-2t}u_{-1}(t)$.',
         '[5 pts] $x_4(t)=\\operatorname{sinc}^2(3t)$.',
         '[5 pts] $x_5(t)=\\cos(2\\pi\\,5t)\\,\\Pi(t)$.'],
  sol:'<b>Given.</b> Five signals, each a table entry changed by one or two properties.<br>'
     +'<b>Find.</b> $X_1(f)$ to $X_5(f)$.<br>'
     +'<b>Method.</b> Name the table pair first. Then apply one property at a time: scaling $x(at)\\leftrightarrow\\frac1{|a|}X(f/a)$, shift $x(t-t_0)\\leftrightarrow X(f)e^{-j2\\pi ft_0}$, modulation, duality or differentiation in frequency.<br>'
     +'<b>Solution — (a).</b> Start from $\\Pi(t)\\leftrightarrow\\operatorname{sinc}(f)$. Scaling by $\\tfrac14$ gives $\\Pi(t/4)\\leftrightarrow4\\operatorname{sinc}(4f)$. A shift by $2$ adds the phase factor. $$X_1(f)=4\\operatorname{sinc}(4f)\\,e^{-j4\\pi f}$$<br>'
     +'<b>Solution — (b).</b> Split the integral at $t=0$. $$\\begin{aligned}X_2(f)&=\\int_0^{\\infty}e^{-(3+j2\\pi f)t}dt+\\int_{-\\infty}^{0}e^{(3-j2\\pi f)t}dt\\\\&=\\frac1{3+j2\\pi f}+\\frac1{3-j2\\pi f}=\\frac{6}{9+4\\pi^2f^2}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Start from $e^{-2t}u_{-1}(t)\\leftrightarrow G(f)=1/(2+j2\\pi f)$. Multiplying by $t$ in time is $\\frac{j}{2\\pi}\\frac{d}{df}$ in frequency. $$X_3(f)=\\frac{j}{2\\pi}\\cdot\\frac{-j2\\pi}{(2+j2\\pi f)^2}=\\frac{1}{(2+j2\\pi f)^2}$$<br>'
     +'<b>Solution — (d).</b> The pair $\\Lambda(t)\\leftrightarrow\\operatorname{sinc}^2(f)$ and duality give $\\operatorname{sinc}^2(t)\\leftrightarrow\\Lambda(f)$, since $\\Lambda$ is even. Scaling by $3$ divides by $3$ and stretches by $3$. $$X_4(f)=\\frac13\\Lambda\\Bigl(\\frac f3\\Bigr)$$<br>'
     +'<b>Solution — (e).</b> Modulation moves half of $\\operatorname{sinc}(f)$ to each of $\\pm5$. $$X_5(f)=\\tfrac12\\bigl[\\operatorname{sinc}(f-5)+\\operatorname{sinc}(f+5)\\bigr]$$<br>'
     +'<b>Check.</b> $X(0)$ equals the area under $x(t)$. (a) The pulse has area $4$, and $X_1(0)=4$. (b) $\\int e^{-3|t|}dt=2/3$, and $X_2(0)=6/9$. (c) $\\int_0^\\infty te^{-2t}dt=1/4$, and $X_3(0)=1/4$. (d) $X_4(0)=1/3$. (e) $X_5(0)=\\tfrac12[\\operatorname{sinc}(-5)+\\operatorname{sinc}(5)]=0$, and $\\int_{-1/2}^{1/2}\\cos(10\\pi t)\\,dt=0$ as well.',
  figSol: () => { const a = ax({h:220, xr:[-4.5,4.5], yr:[0,0.45], xlabel:'f', ylabel:'X_4(f)', xticksOverride:[-3,0,3], yticksOverride:[]});
    a.curve(f=>tri(f/3)/3, {color:C.out, width:2.4, n:800});
    a.note(0.12, 0.38, '1/3', {tex:true, color:C.out});
    const b = ax({h:230, xr:[-9,9], yr:[-0.2,0.62], xlabel:'f', ylabel:'X_5(f)', xticksOverride:[-5,0,5], yticksOverride:[0.5]});
    b.curve(f=>0.5*(sinc(f-5)+sinc(f+5)), {color:C.out, width:2.4, n:1600});
    return stack(760, [[a.svg(),220],[b.svg(),230]]); },
  err:'Common error: writing $\\Lambda(f/3)$ in (d) without the factor $\\tfrac13$. Compressing time by $3$ stretches the spectrum by $3$ and divides its height by $3$.',
  teach:'Ask what (a) gives for $|X_1(f)|$. The shift changes only the phase, so $|X_1(f)|=4|\\operatorname{sinc}(4f)|$.' },

/* ---- a drawn spectrum moved by modulation ------------------------------------- */
{ id:'D1-20', module:'M1', type:'ft', src:'PS P2.47',
  stem:'A lowpass signal $x(t)$ has the spectrum $X(f)=3\\Lambda(f/400)$ drawn below: a triangle of height $3$ that ends at $\\pm400$ Hz. According to the information given above,',
  figure: () => { const a = ax({h:200, xr:[-700,700], yr:[0,3.6], xlabel:'f\\;(\\text{Hz})', ylabel:'X(f)', xticksOverride:[-400,0,400], yticksOverride:[]});
    pw(a, [[-700,0],[-400,0],[0,3],[400,0],[700,0]], {color:C.in, width:2.4});
    a.note(20, 3.25, '3', {tex:true, color:C.in});
    return a.svg(); },
  parts:['[6 pts] Find $x(t)$ and $x(0)$.',
         '[6 pts] Sketch the spectrum of $y_1(t)=x(t)\\cos(2\\pi\\,1000t)$.',
         '[7 pts] Sketch the spectrum of $y_2(t)=x(t)\\sin^2(2\\pi\\,1500t)$.',
         '[6 pts] Let $z(t)=2x(t)-y_1(t)+y_2(t)$. Find $Z(f)$, its values at $0$, $1000$ and $3000$ Hz, and the bandwidth of $z(t)$.'],
  sol:'<b>Given.</b> $X(f)=3\\Lambda(f/400)$, with $f$ in Hz.<br>'
     +'<b>Find.</b> $x(t)$, the spectra of $y_1$ and $y_2$, and $Z(f)$ with its bandwidth.<br>'
     +'<b>Method.</b> Use $\\Lambda(t)\\leftrightarrow\\operatorname{sinc}^2(f)$ with duality and scaling for $x(t)$. Multiplying by $e^{j2\\pi f_0t}$ moves a spectrum to $f_0$, so write every cosine and sine as exponentials.<br>'
     +'<b>Solution — (a).</b> Duality gives $\\operatorname{sinc}^2(t)\\leftrightarrow\\Lambda(f)$. Scaling gives $400\\operatorname{sinc}^2(400t)\\leftrightarrow\\Lambda(f/400)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. $$x(t)=1200\\operatorname{sinc}^2(400t),\\qquad x(0)=1200$$<br>'
     +'<b>Solution — (b).</b> Use $\\cos\\theta=\\tfrac12(e^{j\\theta}+e^{-j\\theta})$. $$Y_1(f)=\\tfrac12X(f-1000)+\\tfrac12X(f+1000)$$ '
     +'These are two triangles of height $1.5$, centred at $\\pm1000$ Hz, each $800$ Hz wide at the base.<br>'
     +'<b>Solution — (c).</b> Remove the square with $\\sin^2\\theta=\\tfrac12-\\tfrac12\\cos2\\theta$. $$y_2(t)=\\tfrac12x(t)-\\tfrac12x(t)\\cos(2\\pi\\,3000t)$$ '
     +'$$Y_2(f)=\\tfrac12X(f)-\\tfrac14X(f-3000)-\\tfrac14X(f+3000)$$ '
     +'That is a triangle of height $1.5$ at $0$ and two negative triangles of height $-0.75$ at $\\pm3000$ Hz.<br>'
     +'<b>Solution — (d).</b> Add the three spectra. The baseband terms combine as $2X-0+\\tfrac12X=2.5X$. $$Z(f)=2.5X(f)-0.5\\bigl[X(f-1000)+X(f+1000)\\bigr]-0.25\\bigl[X(f-3000)+X(f+3000)\\bigr]$$ '
     +'The pieces do not overlap, since each is $800$ Hz wide and their centres are $1000$ Hz apart or more. So $Z(0)=2.5\\cdot3=7.5$, $Z(1000)=-0.5\\cdot3=-1.5$ and $Z(3000)=-0.25\\cdot3=-0.75$. '
     +'The highest frequency in $z$ is $3000+400=3400$ Hz, so its bandwidth is $3400$ Hz.<br>'
     +'<b>Check.</b> In time, $z(0)=2x(0)-x(0)\\cos0+x(0)\\sin^20=x(0)=1200$. In frequency, each triangle $cX$ has area $1200c$. $$\\int Z\\,df=1200\\,(2.5-0.5-0.5-0.25-0.25)=1200$$',
  figSol: () => { const X = f => 3*tri(f/400);
    const Z = f => 2.5*X(f) - 0.5*(X(f-1000)+X(f+1000)) - 0.25*(X(f-3000)+X(f+3000));
    const a = ax({h:300, xr:[-3800,3800], yr:[-3,8.4], xlabel:'f\\;(\\text{Hz})', ylabel:'Z(f)', xticksOverride:[], yticksOverride:[]});
    a.curve(Z, {color:C.out, width:2.4, n:3000});
    a.note(80, 7.8, '7.5', {tex:true, color:C.out}); a.note(880, -2.45, '-1.5', {tex:true, color:C.out}); a.note(2840, -1.75, '-0.75', {tex:true, color:C.out});
    [-3000,-1000,1000,3000].forEach(f=>a.note(f-200, 0.75, String(f), {tex:true, color:C.muted}));
    return a.svg(); },
  err:'Common error: in (c), moving the whole spectrum to $\\pm3000$ Hz. $\\sin^2$ has a DC part $\\tfrac12$, so half of $X(f)$ stays at baseband.',
  teach:'Ask what goes wrong if $X(f)$ ends at $\\pm600$ Hz. The baseband piece and the pieces at $\\pm1000$ Hz then overlap.' },

/* ---- a doublet ---------------------------------------------------------------- */
{ id:'D1-21', module:'M1', type:'ft', src:'PS P2.49',
  stem:'Consider the signal $x(t)=\\Pi\\bigl((t-1)/2\\bigr)-\\Pi\\bigl((t+1)/2\\bigr)$. According to the information given above,',
  parts:['[7 pts] Sketch $x(t)$ and find $X(f)$. Use $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.',
         '[6 pts] Find every frequency at which $X(f)=0$. Explain why $X(0)=0$.',
         '[6 pts] Evaluate $|X(0.25)|$.',
         '[6 pts] Find the energy of $x(t)$. Why is $X(f)$ purely imaginary?'],
  sol:'<b>Given.</b> $x(t)=+1$ on $(0,2)$ and $-1$ on $(-2,0)$.<br>'
     +'<b>Find.</b> $X(f)$, its zeros, $|X(0.25)|$ and the energy.<br>'
     +'<b>Method.</b> Transform each rectangle with scaling and shift, then combine the two phase factors into a sine.<br>'
     +'<b>Solution — (a).</b> $\\Pi(t/2)\\leftrightarrow2\\operatorname{sinc}(2f)$. The shifts by $\\pm1$ add $e^{\\mp j2\\pi f}$. $$\\begin{aligned}X(f)&=2\\operatorname{sinc}(2f)\\bigl(e^{-j2\\pi f}-e^{j2\\pi f}\\bigr)=-4j\\operatorname{sinc}(2f)\\sin(2\\pi f)\\\\&=-4j\\,\\frac{\\sin(2\\pi f)}{2\\pi f}\\,\\sin(2\\pi f)=-\\frac{2j\\sin^2(2\\pi f)}{\\pi f}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> $\\sin^2(2\\pi f)=0$ at $f=k/2$ for every integer $k$. At $f=0$ the quotient $\\sin^2(2\\pi f)/f$ also tends to $0$. So $X(f)=0$ at $f=0,\\pm0.5,\\pm1,\\dots$. '
     +'$X(0)$ is the area under $x(t)$, and the positive and negative halves cancel.<br>'
     +'<b>Solution — (c).</b> At $f=0.25$, $\\sin(2\\pi\\cdot0.25)=\\sin(\\pi/2)=1$. $$|X(0.25)|=\\frac{2\\cdot1}{\\pi\\cdot0.25}=\\frac8\\pi=2.546$$<br>'
     +'<b>Solution — (d).</b> $|x(t)|^2=1$ on an interval of length $4$, so $\\mathcal{E}_x=4$. The signal is real and odd, $x(-t)=-x(t)$. The transform of a real odd signal is purely imaginary and odd.<br>'
     +'<b>Check.</b> Differentiate. $x$ jumps by $-1$ at $t=-2$, by $+2$ at $t=0$ and by $-1$ at $t=2$. $$x\'(t)=-\\delta(t+2)+2\\delta(t)-\\delta(t-2)\\leftrightarrow2-2\\cos(4\\pi f)=4\\sin^2(2\\pi f)$$ '
     +'Divide by $j2\\pi f$: $X(f)=4\\sin^2(2\\pi f)/(j2\\pi f)=-2j\\sin^2(2\\pi f)/(\\pi f)$, as in (a).',
  figSol: () => { const a = ax({h:200, xr:[-3,3], yr:[-1.5,1.5], xlabel:'t', ylabel:'x(t)', xticksOverride:[], yticksOverride:[]});
    a.note(-2.3, 0.3, '-2', {tex:true, color:C.muted}); a.note(2.08, 0.3, '2', {tex:true, color:C.muted});
    pw(a, [[-3,0],[-2,0],[-2,-1],[0,-1],[0,1],[2,1],[2,0],[3,0]], {color:C.in, width:2.4});
    a.note(0.95, 1.22, '1', {tex:true, color:C.in}); a.note(-1.05, -1.32, '-1', {tex:true, color:C.in});
    const b = ax({h:240, xr:[-2.2,2.2], yr:[0,3.6], xlabel:'f', ylabel:'|X(f)|', xticksOverride:[-1,-0.5,0.25,0.5,1,1.5], yticksOverride:[]});
    b.curve(f=>Math.abs(f)<1e-9 ? 0 : 2*Math.pow(Math.sin(TAU*f),2)/(Math.PI*Math.abs(f)), {color:C.out, width:2.4, n:1600});
    b.point(0.25, 8/Math.PI, {color:C.out}); b.note(0.32, 2.85, '2.546', {tex:true, color:C.out});
    return stack(760, [[a.svg(),200],[b.svg(),240]]); },
  err:'Common error: adding the two transforms as $2\\operatorname{sinc}(2f)\\bigl(e^{-j2\\pi f}+e^{j2\\pi f}\\bigr)$. The second pulse is subtracted, so the phase factors give a sine, not a cosine.',
  teach:'Ask what $\\Pi\\bigl((t-1)/2\\bigr)+\\Pi\\bigl((t+1)/2\\bigr)$ gives. That is $\\Pi(t/4)$, with transform $4\\operatorname{sinc}(4f)$, real and even.' },

/* ---- a trapezoid by convolution ----------------------------------------------- */
{ id:'D1-22', module:'M1', type:'ft', src:'PS P2.50',
  stem:'Let $y(t)=\\Pi(t)\\star\\Pi(t/3)$. According to the information given above,',
  parts:['[7 pts] Find $y(t)$ by convolution in time and sketch it.',
         '[6 pts] Find $Y(f)$ with the convolution theorem. Use $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.',
         '[6 pts] Find $Y(0)$ and the lowest positive frequency at which $Y(f)=0$.',
         '[6 pts] Find the energy of $y(t)$.'],
  sol:'<b>Given.</b> A rectangle of width $1$ convolved with one of width $3$, both of height $1$.<br>'
     +'<b>Find.</b> $y(t)$, $Y(f)$, $Y(0)$, the first zero and $\\mathcal{E}_y$.<br>'
     +'<b>Method.</b> The output at $t$ is the overlap length of $\\Pi(t-\\tau)$ with $\\Pi(\\tau/3)$. In frequency, convolution becomes a product.<br>'
     +'<b>Solution — (a).</b> $\\Pi(\\tau/3)$ covers $|\\tau|<1.5$ and $\\Pi(t-\\tau)$ covers $|\\tau-t|<0.5$. For $|t|\\le1$ the short pulse lies inside the long one, so $y=1$. For $1<|t|<2$ it sticks out, and the overlap is $2-|t|$. $$y(t)=\\begin{cases}1,&|t|\\le1\\\\2-|t|,&1<|t|<2\\\\0,&|t|\\ge2\\end{cases}$$ '
     +'It is a trapezoid with a flat top of width $2$ and ramps of width $1$.<br>'
     +'<b>Solution — (b).</b> $\\Pi(t)\\leftrightarrow\\operatorname{sinc}(f)$ and $\\Pi(t/3)\\leftrightarrow3\\operatorname{sinc}(3f)$. $$Y(f)=3\\operatorname{sinc}(f)\\operatorname{sinc}(3f)$$<br>'
     +'<b>Solution — (c).</b> $Y(0)=3\\cdot1\\cdot1=3$. $\\operatorname{sinc}(3f)$ is first zero at $f=1/3$, before $\\operatorname{sinc}(f)$ at $f=1$. So the first zero is at $f=1/3$.<br>'
     +'<b>Solution — (d).</b> Integrate $y^2$ piece by piece. $$\\begin{aligned}\\mathcal{E}_y&=\\int_{-1}^{1}1\\,dt+2\\int_1^2(2-t)^2dt=2+2\\Bigl[-\\tfrac13(2-t)^3\\Bigr]_1^2\\\\&=2+\\tfrac23=\\tfrac83\\end{aligned}$$<br>'
     +'<b>Check.</b> $Y(0)$ equals the area of $y$: the top gives $2\\cdot1=2$ and the two ramps give $2\\cdot\\tfrac12=1$. The sum is $3$. It also equals the product of the two areas, $1\\cdot3$.',
  figSol: () => { const a = ax({h:210, xr:[-2.8,2.8], yr:[0,1.35], xlabel:'t', ylabel:'y(t)', xticksOverride:[-2,-1,1,2], yticksOverride:[]});
    pw(a, [[-2.8,0],[-2,0],[-1,1],[1,1],[2,0],[2.8,0]], {color:C.out, width:2.4});
    a.note(0.1, 1.12, '1', {tex:true, color:C.out});
    const b = ax({h:240, xr:[-2.2,2.2], yr:[-0.75,3.4], xlabel:'f', ylabel:'Y(f)', xticksOverride:[-1,1], yticksOverride:[]});
    b.note(0.37, 0.3, '1/3', {tex:true, color:C.out});
    b.curve(f=>3*sinc(f)*sinc(3*f), {color:C.out, width:2.4, n:1600});
    b.note(0.1, 3.1, '3', {tex:true, color:C.out});
    return stack(760, [[a.svg(),210],[b.svg(),240]]); },
  err:'Common error: placing the first zero at $f=1$, the zero of the narrow pulse. The wider pulse has the narrower transform, so its zero at $1/3$ comes first.',
  teach:'Ask how $y$ changes if both pulses have width $1$. It becomes the triangle $\\Lambda(t)$, with transform $\\operatorname{sinc}^2(f)$.' },

/* ---- integrals by the transform ------------------------------------------------- */
{ id:'D1-23', module:'M1', type:'ft', src:'PS P2.53',
  stem:'Use Rayleigh\'s and Parseval\'s theorems, or $X(0)=\\int x(t)\\,dt$, to evaluate the integrals below. Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.',
  parts:['[6 pts] $\\int_{-\\infty}^{\\infty}\\operatorname{sinc}^2(4t)\\,dt$.',
         '[6 pts] $\\int_{-\\infty}^{\\infty}\\operatorname{sinc}(3t)\\,dt$.',
         '[7 pts] $\\int_{-\\infty}^{\\infty}\\frac{dt}{4+4\\pi^2t^2}$.',
         '[6 pts] $\\int_{-\\infty}^{\\infty}\\operatorname{sinc}(t)\\operatorname{sinc}(2t)\\,dt$.'],
  sol:'<b>Given.</b> Four integrals over the whole line.<br>'
     +'<b>Find.</b> Their values.<br>'
     +'<b>Method.</b> Each integrand is a table entry or a product of two. Move to the frequency domain, where the integral is the area of a rectangle or the value at one point.<br>'
     +'<b>Solution — (a).</b> $\\operatorname{sinc}(t)\\leftrightarrow\\Pi(f)$, so $\\operatorname{sinc}(4t)\\leftrightarrow\\tfrac14\\Pi(f/4)$. By Rayleigh\'s theorem, $\\int|x|^2dt=\\int|X|^2df$. $$\\int\\operatorname{sinc}^2(4t)\\,dt=\\int_{-2}^{2}\\Bigl(\\frac14\\Bigr)^2df=\\frac1{16}\\cdot4=0.25$$<br>'
     +'<b>Solution — (b).</b> $\\operatorname{sinc}(3t)\\leftrightarrow\\tfrac13\\Pi(f/3)$. The integral of $x$ is $X(0)$. $$\\int\\operatorname{sinc}(3t)\\,dt=\\tfrac13\\Pi(0)=\\tfrac13$$<br>'
     +'<b>Solution — (c).</b> Start from $e^{-a|t|}\\leftrightarrow2a/(a^2+4\\pi^2f^2)$ and use duality with $a=2$. $$\\frac{4}{4+4\\pi^2t^2}\\leftrightarrow e^{-2|f|}\\quad\\Longrightarrow\\quad\\frac{1}{4+4\\pi^2t^2}\\leftrightarrow\\tfrac14e^{-2|f|}$$ '
     +'The integral is the transform at $f=0$, which is $\\tfrac14e^{0}=0.25$.<br>'
     +'<b>Solution — (d).</b> By Parseval\'s theorem, $\\int x(t)y^*(t)\\,dt=\\int X(f)Y^*(f)\\,df$. Here $X=\\Pi(f)$ and $Y=\\tfrac12\\Pi(f/2)$. The product is $\\tfrac12$ on $|f|<\\tfrac12$ and zero elsewhere. $$\\int\\operatorname{sinc}(t)\\operatorname{sinc}(2t)\\,dt=\\int_{-1/2}^{1/2}\\tfrac12\\,df=0.5$$<br>'
     +'<b>Check.</b> In (c), substitute $u=\\pi t$, so $dt=du/\\pi$. $$\\int\\frac{dt}{4+4\\pi^2t^2}=\\frac1{4\\pi}\\int_{-\\infty}^{\\infty}\\frac{du}{1+u^2}=\\frac1{4\\pi}\\cdot\\pi=0.25$$',
  figSol: () => { const a = ax({h:240, xr:[-1.6,1.6], yr:[0,1.35], xlabel:'f', ylabel:'\\text{spectra in (d)}', xticksOverride:[-1,-0.5,0.5,1], yticksOverride:[]});
    a.rect(-0.5, 0, 0.5, 0.5, {fill:C.dec.out});
    pw(a, [[-1.6,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[1.6,0]], {color:C.in, width:2.4});
    pw(a, [[-1.6,0],[-1,0],[-1,0.5],[1,0.5],[1,0],[1.6,0]], {color:C.mid, width:2, dash:'7 4'});
    a.note(0.55, 1.08, '\\Pi(f)', {tex:true, color:C.in}); a.note(1.04, 0.62, '\\tfrac12\\Pi(f/2)', {tex:true, color:C.mid});
    a.note(-0.38, 0.22, '\\text{area }0.5', {tex:true, color:C.out});
    return a.svg(); },
  err:'Common error: in (a), using $\\operatorname{sinc}(4t)\\leftrightarrow\\Pi(f/4)$ without the factor $\\tfrac14$. Then the answer is $4$ instead of $0.25$.',
  teach:'Ask for $\\int\\operatorname{sinc}^2(t)\\,dt$ without a table. Rayleigh\'s theorem gives the area of $\\Pi^2(f)$, which is $1$.' },

/* ---- a filter output by partial fractions ---------------------------------------- */
{ id:'D1-24', module:'M1', type:'ft', src:'PS P2.54',
  stem:'An LTI system has impulse response $h(t)=2e^{-4t}u_{-1}(t)$. The input is $x(t)=e^{-t}u_{-1}(t)$. According to the information given above,',
  parts:['[8 pts] Find $Y(f)$ and, by partial fractions, the output $y(t)$.',
         '[6 pts] Find the time at which $y(t)$ is largest and its value there.',
         '[5 pts] Find the area under $y(t)$ from $Y(f)$, without integrating in time.',
         '[6 pts] Find the energy of $y(t)$.'],
  sol:'<b>Given.</b> $X(f)=1/(1+j2\\pi f)$ and $H(f)=2/(4+j2\\pi f)$.<br>'
     +'<b>Find.</b> $y(t)$, its peak, its area and its energy.<br>'
     +'<b>Method.</b> Multiply the transforms and split the product into two first-order terms. Each term is a table entry.<br>'
     +'<b>Solution — (a).</b> Write $s=j2\\pi f$. $$Y(f)=X(f)H(f)=\\frac{2}{(1+s)(4+s)}=\\frac{A}{1+s}+\\frac{B}{4+s}$$ '
     +'Cover each factor in turn: $A=\\frac{2}{4-1}=\\frac23$ at $s=-1$, and $B=\\frac{2}{1-4}=-\\frac23$ at $s=-4$. $$y(t)=\\frac23\\bigl(e^{-t}-e^{-4t}\\bigr)u_{-1}(t)$$<br>'
     +'<b>Solution — (b).</b> Set the derivative to zero for $t>0$. $$\\begin{aligned}y\'(t)&=\\frac23\\bigl(-e^{-t}+4e^{-4t}\\bigr)=0\\\\e^{3t}&=4\\quad\\Longrightarrow\\quad t=\\frac{\\ln4}{3}=0.4621\\end{aligned}$$ '
     +'$$y(0.4621)=\\frac23\\bigl(4^{-1/3}-4^{-4/3}\\bigr)=\\frac23(0.6300-0.1575)=0.3150$$<br>'
     +'<b>Solution — (c).</b> The area is $Y(0)=\\frac{2}{1\\cdot4}=0.5$.<br>'
     +'<b>Solution — (d).</b> Square and integrate term by term. $$\\begin{aligned}\\mathcal{E}_y&=\\frac49\\int_0^\\infty\\bigl(e^{-2t}-2e^{-5t}+e^{-8t}\\bigr)dt\\\\&=\\frac49\\Bigl[-\\frac{e^{-2t}}2+\\frac{2e^{-5t}}5-\\frac{e^{-8t}}8\\Bigr]_0^\\infty\\\\&=\\frac49\\Bigl(\\frac12-\\frac25+\\frac18\\Bigr)=\\frac49\\cdot0.225=0.1\\end{aligned}$$<br>'
     +'<b>Check.</b> The area is the product of the areas: $\\int x\\,dt=1$ and $\\int h\\,dt=2/4=0.5$. In time, $\\frac23\\bigl(1-\\frac14\\bigr)=0.5$ as well.',
  figSol: () => { const a = ax({h:250, xr:[-0.3,5], yr:[0,1.15], xlabel:'t', ylabel:'\\text{amplitude}', xticksOverride:[0,0.4621,1,2,3,4,5], yticksOverride:[0.315,1]});
    a.curve(t=>t<0?0:Math.exp(-t), {color:C.in, width:2, dash:'7 4', n:800});
    a.curve(t=>t<0?0:(2/3)*(Math.exp(-t)-Math.exp(-4*t)), {color:C.out, width:2.4, n:800});
    a.vline(Math.log(4)/3, {});
    a.note(1.5, 0.36, 'y(t)', {tex:true, color:C.out}); a.note(1.3, 0.62, 'x(t)', {tex:true, color:C.in});
    return a.svg(); },
  err:'Common error: in (a), getting $B=+\\tfrac23$. At $s=-4$ the other factor is $1+s=-3$, which is negative.',
  teach:'Ask what $y$ tends to as the rate $4$ in $h$ grows with the area fixed. $h$ becomes $0.5\\,\\delta(t)$ and $y$ becomes $0.5\\,x(t)$.' },

/* ---- Hilbert transforms ---------------------------------------------------------- */
{ id:'D1-25', module:'M1', type:'bp', src:'PS P2.62–2.64',
  stem:'The Hilbert transform $\\hat x(t)$ of a signal has the spectrum $-j\\operatorname{sgn}(f)X(f)$. According to the information given above,',
  parts:['[6 pts] Find the Hilbert transform of $x_1(t)=3\\cos(2\\pi\\,50t)+2\\sin(2\\pi\\,120t)$.',
         '[5 pts] Find the Hilbert transform of $x_2(t)=e^{-j2\\pi\\,5t}$.',
         '[7 pts] Show that $x_1(t)$ and $\\hat x_1(t)$ are orthogonal, and that they have the same power. Find that power.',
         '[7 pts] Using $\\frac{1}{1+t^2}\\leftrightarrow\\pi e^{-2\\pi|f|}$, show that the Hilbert transform of $x_3(t)=\\frac{1}{1+t^2}$ is $\\frac{t}{1+t^2}$.'],
  sol:'<b>Given.</b> $\\mathcal{F}[\\hat x]=-j\\operatorname{sgn}(f)X(f)$: every positive frequency is multiplied by $-j$, every negative frequency by $+j$.<br>'
     +'<b>Find.</b> $\\hat x_1$, $\\hat x_2$, the orthogonality and the power, and $\\hat x_3$.<br>'
     +'<b>Method.</b> For a real tone, the rule gives $\\cos\\to\\sin$ and $\\sin\\to-\\cos$. For other signals, apply $-j\\operatorname{sgn}(f)$ in frequency and transform back.<br>'
     +'<b>Solution — (a).</b> Shift each tone by $-90^\\circ$. $$\\hat x_1(t)=3\\sin(2\\pi\\,50t)-2\\cos(2\\pi\\,120t)$$<br>'
     +'<b>Solution — (b).</b> $x_2$ has a single line at $f=-5$. There $\\operatorname{sgn}(f)=-1$, so the factor is $-j(-1)=+j$. $$\\hat x_2(t)=j\\,e^{-j2\\pi\\,5t}$$<br>'
     +'<b>Solution — (c).</b> Multiply out $x_1\\hat x_1$ and average over a period of $0.1$ s. Every term is a product of a sine and a cosine, or of tones at different frequencies. Each of these averages to zero, so $\\overline{x_1\\hat x_1}=0$. '
     +'The Hilbert transform keeps every amplitude, so the powers agree. $$P=\\frac{3^2}{2}+\\frac{2^2}{2}=4.5+2=6.5$$<br>'
     +'<b>Solution — (d).</b> Multiply $X_3(f)=\\pi e^{-2\\pi|f|}$ by $-j\\operatorname{sgn}(f)$ and transform back, splitting at $f=0$. $$\\begin{aligned}\\hat x_3(t)&=-j\\pi\\Bigl[\\int_0^\\infty e^{-2\\pi f}e^{j2\\pi ft}df-\\int_0^\\infty e^{-2\\pi f}e^{-j2\\pi ft}df\\Bigr]\\\\&=-j\\pi\\Bigl[\\frac{1}{2\\pi(1-jt)}-\\frac{1}{2\\pi(1+jt)}\\Bigr]=-\\frac{j}{2}\\cdot\\frac{2jt}{1+t^2}=\\frac{t}{1+t^2}\\end{aligned}$$<br>'
     +'<b>Check.</b> Apply the transform twice to $x_1$. $\\hat{\\hat x}_1=-3\\cos(2\\pi\\,50t)-2\\sin(2\\pi\\,120t)=-x_1$, as two factors of $-j\\operatorname{sgn}(f)$ give $-1$.',
  figSol: () => { const a = ax({h:250, xr:[-6,6], yr:[-0.7,1.2], xlabel:'t', ylabel:'\\text{amplitude}', xticksOverride:[-4,-2,2,4], yticksOverride:[-0.5,0.5]});
    a.note(0.15, 1.08, '1', {tex:true, color:C.in});
    a.curve(t=>1/(1+t*t), {color:C.in, width:2.4, n:800});
    a.curve(t=>t/(1+t*t), {color:C.mid, width:2.4, dash:'7 4', n:800});
    a.note(-5.6, 0.32, '\\frac{1}{1+t^2}', {tex:true, color:C.in}); a.note(2.2, 0.66, '\\frac{t}{1+t^2}', {tex:true, color:C.mid});
    return a.svg(); },
  err:'Common error: in (b), multiplying by $-j$ for every frequency. The factor is $-j\\operatorname{sgn}(f)$, and at $f=-5$ it is $+j$.',
  teach:'Ask for the Hilbert transform of a constant. A constant sits at $f=0$, where $\\operatorname{sgn}(f)=0$, so the answer is zero.' },

/* ---- group delay and phase delay ------------------------------------------------- */
{ id:'D1-26', module:'M1', type:'bp', src:'PS P2.66',
  stem:'The narrowband signal $x(t)=4\\operatorname{sinc}(200t)\\cos(2\\pi\\,10^{4}t)$ passes through a filter. Near $f_0=10$ kHz the filter has $|H(f)|=0.5$ and phase $\\theta(f)=-\\pi/4-2\\pi(f-f_0)\\times10^{-3}$ for $f>0$, with $\\theta(-f)=-\\theta(f)$. Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. According to the information given above,',
  parts:['[6 pts] Find the spectrum of $x(t)$ and its bandwidth.',
         '[7 pts] Write $x(t)=\\operatorname{Re}\\bigl[\\tilde x(t)e^{j2\\pi f_0t}\\bigr]$ and find $\\tilde x(t)$. Show how the filter acts on the positive-frequency part of $x$.',
         '[6 pts] Find the output $y(t)$.',
         '[6 pts] Find the group delay and the phase delay. Which one delays the envelope?'],
  sol:'<b>Given.</b> $x(t)=4\\operatorname{sinc}(200t)\\cos(2\\pi f_0t)$ with $f_0=10^{4}$ Hz, and $H(f)=0.5e^{j\\theta(f)}$ near $\\pm f_0$.<br>'
     +'<b>Find.</b> $X(f)$, $\\tilde x(t)$, $y(t)$, the group delay $\\tau_g$ and the phase delay $\\tau_p$.<br>'
     +'<b>Method.</b> Work with the positive-frequency part. On it, the filter is a constant gain, a constant phase and a delay.<br>'
     +'<b>Solution — (a).</b> $\\operatorname{sinc}(200t)\\leftrightarrow\\frac1{200}\\Pi\\bigl(\\frac f{200}\\bigr)$, which is $100$ Hz wide on each side. Modulation moves half of it to $\\pm f_0$. $$X(f)=0.01\\Bigl[\\Pi\\Bigl(\\frac{f-f_0}{200}\\Bigr)+\\Pi\\Bigl(\\frac{f+f_0}{200}\\Bigr)\\Bigr]$$ '
     +'Each band covers $9.9$ to $10.1$ kHz, so the bandwidth is $200$ Hz.<br>'
     +'<b>Solution — (b).</b> The message multiplies a cosine with zero phase, so $\\tilde x(t)=4\\operatorname{sinc}(200t)$. The positive-frequency part of $x$ is $\\tfrac12\\tilde x(t)e^{j2\\pi f_0t}$, with spectrum $\\tfrac12\\tilde X(f-f_0)$. With $\\tau=10^{-3}$ s, the filter multiplies it by $$H(f)=0.5\\,e^{-j\\pi/4}\\,e^{-j2\\pi(f-f_0)\\tau}$$ '
     +'The factor $e^{-j2\\pi(f-f_0)\\tau}$ delays $\\tilde x$ by $\\tau$. So the output part is $\\tfrac12\\cdot0.5\\,e^{-j\\pi/4}\\,\\tilde x(t-\\tau)\\,e^{j2\\pi f_0t}$.<br>'
     +'<b>Solution — (c).</b> The negative-frequency part is the conjugate, so $y$ is twice the real part. $$\\begin{aligned}y(t)&=\\operatorname{Re}\\bigl[0.5\\,e^{-j\\pi/4}\\,\\tilde x(t-\\tau)\\,e^{j2\\pi f_0t}\\bigr]\\\\&=2\\operatorname{sinc}\\bigl(200(t-10^{-3})\\bigr)\\cos\\bigl(2\\pi\\,10^{4}t-\\tfrac\\pi4\\bigr)\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The group delay comes from the slope of the phase, and the phase delay from its value at $f_0$. $$\\begin{aligned}\\tau_g&=-\\frac1{2\\pi}\\frac{d\\theta}{df}=-\\frac{-2\\pi\\times10^{-3}}{2\\pi}=1\\ \\text{ms}\\\\\\tau_p&=-\\frac{\\theta(f_0)}{2\\pi f_0}=\\frac{\\pi/4}{2\\pi\\times10^{4}}=12.5\\ \\mu\\text{s}\\end{aligned}$$ '
     +'The envelope $V_y(t)=2\\bigl|\\operatorname{sinc}\\bigl(200(t-\\tau_g)\\bigr)\\bigr|$ is delayed by the group delay. The carrier is delayed by the phase delay.<br>'
     +'<b>Check.</b> At $t=1$ ms the envelope is at its peak $2$. The carrier there is $\\cos(20\\pi-\\pi/4)=\\cos(\\pi/4)$, so $y(1\\ \\text{ms})=2(0.7071)=1.414$.',
  figSol: () => { const a = ax({h:250, xr:[-12,14], yr:[0,4.4], xlabel:'t\\;(\\text{ms})', ylabel:'\\text{envelope}', xticksOverride:[-10,-5,1,5,10], yticksOverride:[]});
    a.note(-1.9, 4.12, '4', {tex:true, color:C.in}); a.note(1.5, 2.25, '2', {tex:true, color:C.out});
    a.curve(t=>4*Math.abs(sinc(0.2*t)), {color:C.in, width:2, dash:'7 4', n:1200});
    a.curve(t=>2*Math.abs(sinc(0.2*(t-1))), {color:C.out, width:2.4, n:1200});
    a.vline(1, {});
    a.note(-4.6, 3.6, '|\\tilde x(t)|', {tex:true, color:C.in}); a.note(5.4, 1.3, '|\\tilde y(t)|', {tex:true, color:C.out});
    return a.svg(); },
  err:'Common error: delaying the envelope by the phase delay $12.5\\ \\mu$s. The envelope moves with the slope of the phase, the group delay of $1$ ms.',
  teach:'Ask when the two delays are equal. They are equal when $\\theta(f)$ is a straight line through the origin, a pure delay.' },

/* ---- in-phase and quadrature parts --------------------------------------------- */
{ id:'D1-27', module:'M1', type:'bp', src:'S1718 MT1 Q2 A',
  stem:'Consider the bandpass signal $x(t)=4\\sin(3\\pi t)\\cos(300\\pi t-\\pi/3)$ with carrier frequency $f_c=150$ Hz. According to the information given above,',
  parts:['[8 pts] Find the in-phase component $x_I(t)$ and the quadrature component $x_Q(t)$, so that $x(t)=x_I(t)\\cos(2\\pi f_ct)-x_Q(t)\\sin(2\\pi f_ct)$.',
         '[6 pts] Find the envelope $V(t)$ and the phase $\\Theta(t)$.',
         '[5 pts] Find the complex envelope $\\tilde x(t)$.',
         '[6 pts] Sketch the magnitude spectrum of $x(t)$ and find its bandwidth.'],
  sol:'<b>Given.</b> $x(t)=4\\sin(3\\pi t)\\cos(2\\pi f_ct-\\pi/3)$ with $f_c=150$ Hz. The message $\\sin(3\\pi t)$ is a tone at $1.5$ Hz.<br>'
     +'<b>Find.</b> $x_I$, $x_Q$, $V$, $\\Theta$, $\\tilde x$ and $|X(f)|$.<br>'
     +'<b>Method.</b> Expand the carrier with $\\cos(a-b)=\\cos a\\cos b+\\sin a\\sin b$, then match terms with $x_I\\cos-x_Q\\sin$.<br>'
     +'<b>Solution — (a).</b> Expand, using $\\cos(\\pi/3)=\\tfrac12$ and $\\sin(\\pi/3)=\\tfrac{\\sqrt3}{2}$. $$x(t)=2\\sin(3\\pi t)\\cos(2\\pi f_ct)+2\\sqrt3\\sin(3\\pi t)\\sin(2\\pi f_ct)$$ '
     +'Match with $x_I\\cos-x_Q\\sin$. The sine term carries a plus sign, so $x_Q$ is negative. $$x_I(t)=2\\sin(3\\pi t),\\qquad x_Q(t)=-2\\sqrt3\\sin(3\\pi t)=-3.464\\sin(3\\pi t)$$<br>'
     +'<b>Solution — (b).</b> $$V(t)=\\sqrt{x_I^2+x_Q^2}=\\sqrt{4+12}\\,|\\sin(3\\pi t)|=4|\\sin(3\\pi t)|$$ '
     +'Where $\\sin(3\\pi t)>0$, $\\Theta=\\arctan(-\\sqrt3)=-\\pi/3$. Where $\\sin(3\\pi t)<0$, both parts change sign and $\\Theta=2\\pi/3$.<br>'
     +'<b>Solution — (c).</b> $$\\tilde x(t)=x_I+jx_Q=2\\sin(3\\pi t)\\bigl(1-j\\sqrt3\\bigr)=4\\sin(3\\pi t)\\,e^{-j\\pi/3}$$<br>'
     +'<b>Solution — (d).</b> Use $\\sin A\\cos B=\\tfrac12[\\sin(A+B)+\\sin(A-B)]$. $$x(t)=2\\sin\\bigl(2\\pi\\,151.5t-\\tfrac\\pi3\\bigr)-2\\sin\\bigl(2\\pi\\,148.5t-\\tfrac\\pi3\\bigr)$$ '
     +'Each sine of amplitude $2$ gives lines of magnitude $1$ at its $\\pm$ frequency. So $|X(f)|$ has lines of $1$ at $\\pm148.5$ and $\\pm151.5$ Hz, and none at the carrier. The bandwidth is $151.5-148.5=3$ Hz.<br>'
     +'<b>Check.</b> Rebuild $x$ from $\\tilde x$. $$\\operatorname{Re}\\bigl[\\tilde x(t)e^{j2\\pi f_ct}\\bigr]=4\\sin(3\\pi t)\\operatorname{Re}\\bigl[e^{j(2\\pi f_ct-\\pi/3)}\\bigr]=4\\sin(3\\pi t)\\cos\\bigl(2\\pi f_ct-\\tfrac\\pi3\\bigr)$$ '
     +'That is $x(t)$. With the wrong sign of $x_Q$, $\\tilde x$ would carry $e^{+j\\pi/3}$ and give $\\cos(2\\pi f_ct+\\pi/3)$.',
  figSol: () => { const a = ax({h:240, xr:[143,157], yr:[0,1.4], xlabel:'f\\;(\\text{Hz})', ylabel:'|X(f)|,\\ f>0', xticksOverride:[148.5,150,151.5], yticksOverride:[]});
    a.impulse(148.5, 1, {color:C.in, labelText:'1'}); a.impulse(151.5, 1, {color:C.in, labelText:'1'});
    const b = ax({h:220, xr:[0,1.4], yr:[-4.6,4.6], xlabel:'t\\;(\\text{s})', ylabel:'\\text{amplitude}', xticksOverride:[1/3,2/3,1], yticksOverride:[-4,4]});
    b.curve(t=>2*Math.sin(3*Math.PI*t), {color:C.in, width:2.2, n:600});
    b.curve(t=>-2*Math.sqrt(3)*Math.sin(3*Math.PI*t), {color:C.mid, width:2.2, dash:'7 4', n:600});
    b.curve(t=>4*Math.abs(Math.sin(3*Math.PI*t)), {color:C.out, width:2.4, n:600});
    b.note(0.27, 4.25, 'V(t)', {tex:true, color:C.out}); b.note(0.38, -4.25, 'x_Q(t)', {tex:true, color:C.mid}); b.note(0.2, -1.4, 'x_I(t)', {tex:true, color:C.in});
    return stack(760, [[a.svg(),240],[b.svg(),220]]); },
  err:'Common error: taking $x_Q=+2\\sqrt3\\sin(3\\pi t)$. The model subtracts $x_Q\\sin(2\\pi f_ct)$, so a plus sign in front of the sine term makes $x_Q$ negative.',
  teach:'Ask what the spectrum looks like if the carrier phase is $0$ instead of $-\\pi/3$. The magnitudes stay the same, and only the phases of the lines change.' },

/* ---- a single-sideband tone ----------------------------------------------------- */
{ id:'D1-28', module:'M1', type:'bp', src:'S1718 MT1 Q2 B',
  stem:'Consider the signal $x(t)=2\\cos(8\\pi t)\\cos(200\\pi t)+2\\sin(8\\pi t)\\sin(200\\pi t)$ with carrier frequency $f_c=100$ Hz. According to the information given above,',
  parts:['[7 pts] Find the in-phase and quadrature components $x_I(t)$ and $x_Q(t)$.',
         '[6 pts] Find the envelope $V(t)$ and the phase $\\Theta(t)$.',
         '[6 pts] Find the complex envelope $\\tilde x(t)$ and its spectrum.',
         '[6 pts] Write $x(t)$ as a single cosine. Sketch $|X(f)|$ and say which sideband is present.'],
  sol:'<b>Given.</b> $x(t)=2\\cos(2\\pi\\,4t)\\cos(2\\pi f_ct)+2\\sin(2\\pi\\,4t)\\sin(2\\pi f_ct)$ with $f_c=100$ Hz.<br>'
     +'<b>Find.</b> $x_I$, $x_Q$, $V$, $\\Theta$, $\\tilde x$ with its spectrum, and $|X(f)|$.<br>'
     +'<b>Method.</b> The signal is already written with $\\cos(2\\pi f_ct)$ and $\\sin(2\\pi f_ct)$. Match the two terms with $x_I\\cos-x_Q\\sin$.<br>'
     +'<b>Solution — (a).</b> The cosine term gives $x_I$ directly. The sine term has a plus sign, so $x_Q$ is its negative. $$x_I(t)=2\\cos(8\\pi t),\\qquad x_Q(t)=-2\\sin(8\\pi t)$$<br>'
     +'<b>Solution — (b).</b> $$V(t)=\\sqrt{4\\cos^2(8\\pi t)+4\\sin^2(8\\pi t)}=2$$ '
     +'$\\Theta(t)$ is the angle of the point $(x_I,x_Q)=\\bigl(2\\cos(8\\pi t),-2\\sin(8\\pi t)\\bigr)$. A ratio $x_Q/x_I$ alone loses the quadrant, so read the angle from both parts. The point turns clockwise at $4$ turns per second, so $\\Theta(t)=-8\\pi t$, up to multiples of $2\\pi$.<br>'
     +'<b>Solution — (c).</b> $$\\tilde x(t)=2\\cos(8\\pi t)-2j\\sin(8\\pi t)=2e^{-j2\\pi\\,4t}$$ '
     +'Its spectrum is a single impulse, $\\tilde X(f)=2\\delta(f+4)$, at $-4$ Hz.<br>'
     +'<b>Solution — (d).</b> Use $\\cos a\\cos b+\\sin a\\sin b=\\cos(b-a)$. $$x(t)=2\\cos(2\\pi\\,100t-2\\pi\\,4t)=2\\cos(2\\pi\\,96t)$$ '
     +'$|X(f)|$ has lines of $1$ at $\\pm96$ Hz only. The line at $104$ Hz is missing, so only the lower sideband is present.<br>'
     +'<b>Check.</b> $\\operatorname{Re}\\bigl[\\tilde x(t)e^{j2\\pi f_ct}\\bigr]=\\operatorname{Re}\\bigl[2e^{j2\\pi(100-4)t}\\bigr]=2\\cos(2\\pi\\,96t)$, the same signal.',
  figSol: () => { const a = ax({h:240, xr:[88,112], yr:[0,1.4], xlabel:'f\\;(\\text{Hz})', ylabel:'|X(f)|,\\ f>0', xticksOverride:[96,100,104], yticksOverride:[]});
    a.impulse(96, 1, {color:C.in, labelText:'1'});
    a.vline(100, {}); a.vline(104, {});
    a.note(100.4, 1.2, 'f_c', {tex:true, color:C.muted}); a.note(104.4, 0.5, '\\text{no line}', {tex:true, color:C.muted});
    return a.svg(); },
  err:'Common error: reading the second term as $x_Q=+2\\sin(8\\pi t)$. Then $\\tilde x=2e^{+j2\\pi\\,4t}$ and the line lands at $104$ Hz, the wrong sideband.',
  teach:'Ask what changes if the plus sign between the two terms becomes a minus. Then $x=2\\cos(2\\pi\\,104t)$, the upper sideband.' },

/* ---- a conventional AM wave with a phase offset ------------------------------------- */
{ id:'D1-29', module:'M1', type:'bp', src:'S1718 MT1 Q2 C',
  stem:'Consider the bandpass signal $x(t)=\\bigl[1+0.5\\cos(2\\pi\\,10t)\\bigr]\\cos(2\\pi\\,500t+\\pi/4)$ with carrier frequency $f_c=500$ Hz. According to the information given above,',
  parts:['[7 pts] Find $x_I(t)$ and $x_Q(t)$.',
         '[6 pts] Find the envelope $V(t)$ and the phase $\\Theta(t)$. Find the largest and the smallest value of $V(t)$.',
         '[6 pts] Sketch the magnitude spectrum of $x(t)$.',
         '[6 pts] Find the power of $x(t)$ from the spectrum, and check it with $P=\\tfrac12\\overline{V^2(t)}$.'],
  sol:'<b>Given.</b> $x(t)=a(t)\\cos(2\\pi f_ct+\\pi/4)$ with $a(t)=1+0.5\\cos(2\\pi\\,10t)$ and $f_c=500$ Hz.<br>'
     +'<b>Find.</b> $x_I$, $x_Q$, $V$, $\\Theta$, $|X(f)|$ and $P$.<br>'
     +'<b>Method.</b> Expand $\\cos(\\phi+\\pi/4)$ and match with $x_I\\cos-x_Q\\sin$. Then expand the product into three cosines for the spectrum.<br>'
     +'<b>Solution — (a).</b> $\\cos(\\phi+\\pi/4)=\\cos\\phi\\cos\\tfrac\\pi4-\\sin\\phi\\sin\\tfrac\\pi4$, with $\\cos\\tfrac\\pi4=\\sin\\tfrac\\pi4=0.7071$. $$x_I(t)=0.7071\\bigl[1+0.5\\cos(2\\pi\\,10t)\\bigr],\\qquad x_Q(t)=0.7071\\bigl[1+0.5\\cos(2\\pi\\,10t)\\bigr]$$<br>'
     +'<b>Solution — (b).</b> $a(t)$ stays between $0.5$ and $1.5$, so it is never negative. $$V(t)=\\sqrt{x_I^2+x_Q^2}=a(t)=1+0.5\\cos(2\\pi\\,10t),\\qquad\\Theta(t)=\\arctan1=\\frac\\pi4$$ '
     +'The largest value is $1.5$ and the smallest is $0.5$.<br>'
     +'<b>Solution — (c).</b> Expand the product with $\\cos A\\cos B=\\tfrac12[\\cos(A-B)+\\cos(A+B)]$. $$x(t)=\\cos\\bigl(2\\pi\\,500t+\\tfrac\\pi4\\bigr)+0.25\\cos\\bigl(2\\pi\\,490t+\\tfrac\\pi4\\bigr)+0.25\\cos\\bigl(2\\pi\\,510t+\\tfrac\\pi4\\bigr)$$ '
     +'$|X(f)|$ has lines of $0.5$ at $\\pm500$ Hz and lines of $0.125$ at $\\pm490$ and $\\pm510$ Hz.<br>'
     +'<b>Solution — (d).</b> From the spectrum, add $|x_n|^2$ over the six lines. $$P=2(0.5)^2+4(0.125)^2=0.5+0.0625=0.5625$$ '
     +'From the envelope, $\\overline{V^2}=1+\\overline{\\cos(2\\pi\\,10t)}+0.25\\,\\overline{\\cos^2(2\\pi\\,10t)}=1+0+0.125=1.125$. Half of it is $0.5625$, the same.<br>'
     +'<b>Check.</b> At $t=0$, $x(0)=1.5\\cos(\\pi/4)=1.061$. From the parts, $x_I(0)\\cos0-x_Q(0)\\sin0=0.7071\\cdot1.5=1.061$.',
  figSol: () => { const a = ax({h:240, xr:[475,525], yr:[0,0.68], xlabel:'f\\;(\\text{Hz})', ylabel:'|X(f)|,\\ f>0', xticksOverride:[490,500,510], yticksOverride:[]});
    a.impulse(490, 0.125, {color:C.in, labelText:'0.125'}); a.impulse(500, 0.5, {color:C.in, labelText:'0.5'}); a.impulse(510, 0.125, {color:C.in, labelText:'0.125'});
    const b = ax({h:220, xr:[0,0.25], yr:[-1.8,1.8], xlabel:'t\\;(\\text{s})', ylabel:'\\pm V(t)', xticksOverride:[0.1,0.2], yticksOverride:[-1.5,-0.5,0.5,1.5]});
    b.area(t=>1+0.5*Math.cos(TAU*10*t), 0, 0.25, {color:C.dec.in}); b.area(t=>-(1+0.5*Math.cos(TAU*10*t)), 0, 0.25, {color:C.dec.in});
    b.curve(t=>1+0.5*Math.cos(TAU*10*t), {color:C.out, width:2.4, n:600});
    b.curve(t=>-(1+0.5*Math.cos(TAU*10*t)), {color:C.out, width:2.4, n:600});
    return stack(760, [[a.svg(),240],[b.svg(),220]]); },
  err:'Common error: writing $x_I=a(t)$ and $x_Q=0$. The carrier phase $\\pi/4$ splits $a(t)$ equally between the two components.',
  teach:'Ask what $V(t)$ is if the index $0.5$ becomes $1.5$. Then $a(t)$ goes negative, and $V=|a(t)|$ no longer follows the message.' },

/* ---- envelope through the Hilbert transform ---------------------------------------- */
{ id:'D1-30', module:'M1', type:'bp', src:'S1718 MT1 Q2 D',
  stem:'Consider the bandpass signal $x(t)=6\\sin(2\\pi t)\\sin(2\\pi\\,60t+\\pi/6)$ with carrier frequency $f_c=60$ Hz. According to the information given above,',
  parts:['[7 pts] Find $x_I(t)$ and $x_Q(t)$.',
         '[5 pts] Find the envelope $V(t)$ and the complex envelope $\\tilde x(t)$.',
         '[6 pts] Write $x(t)$ as a sum of two cosines and sketch $|X(f)|$.',
         '[7 pts] Find the Hilbert transform $\\hat x(t)$, and show that $|x(t)+j\\hat x(t)|=V(t)$.'],
  sol:'<b>Given.</b> $x(t)=6\\sin(2\\pi t)\\sin(2\\pi f_ct+\\pi/6)$ with $f_c=60$ Hz and a $1$ Hz message.<br>'
     +'<b>Find.</b> $x_I$, $x_Q$, $V$, $\\tilde x$, $|X(f)|$ and $\\hat x$.<br>'
     +'<b>Method.</b> Expand $\\sin(\\phi+\\pi/6)$ and match with $x_I\\cos-x_Q\\sin$. For $\\hat x$, transform each cosine of the line spectrum.<br>'
     +'<b>Solution — (a).</b> $\\sin(\\phi+\\pi/6)=\\sin\\phi\\cos\\tfrac\\pi6+\\cos\\phi\\sin\\tfrac\\pi6$, with $\\cos\\tfrac\\pi6=0.866$ and $\\sin\\tfrac\\pi6=0.5$. $$x(t)=3\\sin(2\\pi t)\\cos(2\\pi f_ct)+5.196\\sin(2\\pi t)\\sin(2\\pi f_ct)$$ '
     +'$$x_I(t)=3\\sin(2\\pi t),\\qquad x_Q(t)=-5.196\\sin(2\\pi t)$$<br>'
     +'<b>Solution — (b).</b> $$V(t)=\\sqrt{3^2+5.196^2}\\,|\\sin(2\\pi t)|=\\sqrt{36}\\,|\\sin(2\\pi t)|=6|\\sin(2\\pi t)|$$ '
     +'$$\\tilde x(t)=x_I+jx_Q=6\\sin(2\\pi t)(0.5-j0.866)=6\\sin(2\\pi t)\\,e^{-j\\pi/3}$$<br>'
     +'<b>Solution — (c).</b> Use $\\sin A\\sin B=\\tfrac12[\\cos(A-B)-\\cos(A+B)]$ with $A=2\\pi\\,60t+\\pi/6$ and $B=2\\pi t$. $$x(t)=3\\cos\\bigl(2\\pi\\,59t+\\tfrac\\pi6\\bigr)-3\\cos\\bigl(2\\pi\\,61t+\\tfrac\\pi6\\bigr)$$ '
     +'$|X(f)|$ has lines of $1.5$ at $\\pm59$ and $\\pm61$ Hz.<br>'
     +'<b>Solution — (d).</b> Each cosine becomes a sine with the same argument. Then use $\\sin P-\\sin Q=2\\cos\\frac{P+Q}2\\sin\\frac{P-Q}2$. $$\\begin{aligned}\\hat x(t)&=3\\sin\\bigl(2\\pi\\,59t+\\tfrac\\pi6\\bigr)-3\\sin\\bigl(2\\pi\\,61t+\\tfrac\\pi6\\bigr)\\\\&=6\\cos\\bigl(2\\pi\\,60t+\\tfrac\\pi6\\bigr)\\sin(-2\\pi t)\\\\&=-6\\sin(2\\pi t)\\cos\\bigl(2\\pi\\,60t+\\tfrac\\pi6\\bigr)\\end{aligned}$$ '
     +'Write $c=2\\pi\\,60t+\\pi/6$. Then $x^2+\\hat x^2=36\\sin^2(2\\pi t)\\bigl[\\sin^2c+\\cos^2c\\bigr]=36\\sin^2(2\\pi t)$, so $|x+j\\hat x|=6|\\sin(2\\pi t)|=V(t)$.<br>'
     +'<b>Check.</b> Rebuild $x$ from $\\tilde x$, with $\\phi=2\\pi f_ct$. $$\\operatorname{Re}\\bigl[\\tilde xe^{j\\phi}\\bigr]=6\\sin(2\\pi t)\\cos\\bigl(\\phi-\\tfrac\\pi3\\bigr)=6\\sin(2\\pi t)\\sin\\bigl(\\phi+\\tfrac\\pi6\\bigr)$$ '
     +'The last step uses $\\cos(\\phi-\\pi/3)=\\sin(\\phi+\\pi/6)$. With the wrong sign of $x_Q$, the result would be $\\cos(\\phi+\\pi/3)$, a different signal.',
  figSol: () => { const a = ax({h:240, xr:[50,70], yr:[0,2], xlabel:'f\\;(\\text{Hz})', ylabel:'|X(f)|,\\ f>0', xticksOverride:[59,60,61], yticksOverride:[]});
    a.impulse(59, 1.5, {color:C.in, labelText:'1.5'}); a.impulse(61, 1.5, {color:C.in, labelText:'1.5'});
    const b = ax({h:220, xr:[0,1.05], yr:[-6.8,6.8], xlabel:'t\\;(\\text{s})', ylabel:'\\text{amplitude}', xticksOverride:[0.5,1], yticksOverride:[-6,6]});
    b.curve(t=>6*Math.sin(TAU*t)*Math.sin(TAU*60*t+Math.PI/6), {color:C.in, width:1.2, n:4000});
    b.curve(t=>6*Math.abs(Math.sin(TAU*t)), {color:C.out, width:2.4, n:600});
    b.note(0.3, 6.3, 'V(t)', {tex:true, color:C.out});
    return stack(760, [[a.svg(),240],[b.svg(),220]]); },
  err:'Common error: taking the envelope as $6\\sin(2\\pi t)$, which goes negative. The envelope is $\\sqrt{x_I^2+x_Q^2}$, so it is $6|\\sin(2\\pi t)|$.',
  teach:'Ask why the Hilbert-transform route gives the envelope here. The message is band-limited to $1$ Hz, far below $f_c$, so $\\hat x$ just turns the carrier cosine into a sine.' }

/* ---- QUESTIONS END ---- */
]);

window.DRILL_M1 = [

{ id:'m1-drill', module:'M1', nav:'Module 2 · practice questions',
  title:'Module 2 — practice questions',
  objective:'Thirty open-ended questions with worked solutions, in the form they are asked in.',
  keywords:'practice questions module 2 signals linear systems energy power impulse convolution impulse response frequency response multipath channel fourier series fourier transform hilbert transform bandpass envelope in phase quadrature',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 2 · Practice D1-01 … D1-30'},
  {t:'title', text:'Practice questions'},
  {t:'small', html:'Work each question before opening its solution. Use these checks:<ul><li>Tones at different frequencies add their powers, not their amplitudes.</li><li>A delay $\\tau$ multiplies a spectrum by $e^{-j2\\pi f\\tau}$ and leaves $|X(f)|$ alone.</li><li>$\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.</li><li>An envelope is never negative.</li></ul>'},
  {t:'rule', short:true},
  {t:'drill', module:'M1'}
]}

];
})();
