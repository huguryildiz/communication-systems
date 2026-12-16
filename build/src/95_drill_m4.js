/* ==========================================================================
   Practice questions — Module 4.

   Thirty questions in the form of the midterm and final examination
   questions on random processes. The examination shapes: a sinusoid with a
   random phase or a random amplitude, read for its mean, autocorrelation,
   stationarity and spectrum; a sum of two quadrature terms with random
   weights; a process through an ideal bandpass filter, with the output
   spectrum, its power and its in-phase and quadrature parts; a sinusoid in
   white noise through a bandpass filter, with the output signal-to-noise
   ratio; a signal and white noise through an LTI system; and a short-term
   integrator. Questions on what the examinations never ask (conditional
   probability, a Gaussian tail, a process that grows with time, a
   difference filter, a Gaussian process at two instants, the
   noise-equivalent bandwidth) take their shape from textbook problems:
   seven of the thirty, under a quarter.

   Every number is new, and every stated number has an independent check in
   verify/drills_m4.py.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const NS = 'http://www.w3.org/2000/svg';
const TAU = 2*Math.PI;

/* ---- figure helpers ---------------------------------------------------- */
const gpdf = (x, m, s) => Math.exp(-(x-m)*(x-m)/(2*s*s))/Math.sqrt(TAU*s*s);

/* A plot of curves, areas and stems: o.cs = [[fn, colour, dash]], o.ar =
   [[fn, a, b, fill]], o.st = [[pairs, colour]]. */
function plot(o){
  const opt = {w:o.w||760, h:o.h||270, xr:o.xr, yr:o.yr, xlabel:o.xl, ylabel:o.yl, pad:{l:62,r:26,t:24,b:44}};
  /* only the options a question sets, so the defaults of Axes stay in force */
  [['xticksOverride','xt'],['yticksOverride','yt'],['xtickfmt','xf'],['ytickfmt','yf'],['xstep','xs'],['ystep','ys']]
    .forEach(([k,q])=>{ if(o[q]!==undefined) opt[k] = o[q]; });
  const a = P.Axes(opt);
  (o.ar||[]).forEach(([fn,a0,b0,fill])=>a.area(fn, a0, b0, {color:fill}));
  (o.hl||[]).forEach(([v,col])=>a.hline(v, {color:col||C.muted}));
  (o.vl||[]).forEach(([v,col])=>a.vline(v, {color:col||C.muted, dash:'5 4'}));
  (o.cs||[]).forEach(([fn,col,dash])=>a.curve(fn, {color:col||C.in, width:2.4, n:1200, dash}));
  (o.st||[]).forEach(([pairs,col])=>a.stem(pairs, {color:col||C.in}));
  if(o.draw) o.draw(a);
  return a.svg();
}

/* ======================================================================
   The taxonomy: the examination question types of this module.
   ====================================================================== */
CONTENT.DRILLTYPES.M4 = [
  { k:'bayes', name:'Conditional probability and Bayes\' rule',
    asks:'Several sources each produce an event with a given probability. Find the total probability of the event and the probability of each source given the event.',
    method:['Multiply along each path: $P(E_i\\cap A)=P(E_i)P(A|E_i)$.',
            'Add the paths for the total probability $P(A)$.',
            'Divide one path by $P(A)$ for Bayes\' rule. The answers add to $1$.'],
    go:'m4-ex-bsc' },
  { k:'gauss', name:'Gaussian probabilities',
    asks:'A Gaussian voltage with a given mean and variance. Find the probability of a tail, a band and a conditional event, and the level for a given tail.',
    method:['Take $\\sigma$ as the square root of the variance.',
            'Write each event through $P(X>x)=Q((x-m)/\\sigma)$.',
            'Use $Q(-x)=1-Q(x)$ for a band, and divide by the condition for a conditional event.'],
    go:'m4-ex-gauss' },
  { k:'rpamp', name:'A sinusoid with a random amplitude and phase',
    asks:'A sinusoid whose amplitude and phase are independent random variables. Find its mean, autocorrelation and power, and decide whether it is WSS.',
    method:['Split each expectation into an amplitude factor and a phase factor.',
            'The phase factor of the product is $\\tfrac12\\cos(2\\pi f_0\\tau)$.',
            'The amplitude enters through $E[A^2]$, not $(E[A])^2$.'],
    go:'m4-ex-amp' },
  { k:'rpgrow', name:'A process that changes with time',
    asks:'A process built from random coefficients and fixed functions of time. Find its mean and autocorrelation and test for stationarity.',
    method:['Expand $X(t_1)X(t_2)$ into products of the random coefficients.',
            'Take the moments of each coefficient.',
            'WSS needs a constant mean and $R_X$ that depends on $t_1-t_2$ only.'],
    go:'m4-wss' },
  { k:'rpdisc', name:'A sinusoid with a discrete random phase',
    asks:'A sinusoid whose phase takes a few equally likely values. Find its mean, autocorrelation and power spectrum, and decide whether it is WSS and ergodic in the mean.',
    method:['Each expectation is an average over the listed phases.',
            'Product to sum leaves a term in $2\\Theta$. Check whether its average is zero.',
            'Compare one time average with the ensemble mean for ergodicity.'],
    go:'m4-ex-disc' },
  { k:'rpquad', name:'A quadrature sum with random weights',
    asks:'A cosine and a sine of one frequency with random weights. Find the mean, autocorrelation and power spectrum, and test for stationarity.',
    method:['Expand the product into $c_1c_2$, $s_1s_2$ and cross terms.',
            'Use the means, variances and correlation of the weights.',
            'Equal variances and zero correlation leave a function of $\\tau$ alone.'],
    go:'m4-ex-quad' },
  { k:'comb', name:'Spectra of sums and differences',
    asks:'Processes built by adding, delaying or differentiating a WSS process. Find their power spectra and powers.',
    method:['Write each new process as the input through some $H(f)$.',
            'Multiply the input spectrum by $|H(f)|^2$.',
            'For a sum of two outputs, keep the cross-spectral terms.'],
    go:'m4-psd-sum' },
  { k:'integ', name:'A short-term integrator',
    asks:'A process averaged over a window of length $T$. Find the impulse response, the transfer function, the output spectrum and the output power.',
    method:['Feed in $\\delta(t)$ to get $h(t)$, and transform it.',
            'Multiply the input spectrum by $|H(f)|^2$.',
            'Integrate the output spectrum, or use $R_Y(0)$, for the power.'],
    go:'m4-ex-integ' },
  { k:'ltisnr', name:'Signal and noise through an LTI system',
    asks:'A random signal with a given spectrum and white noise pass one LTI system. Find the output signal and noise powers and the signal-to-noise ratio.',
    method:['Multiply each input spectrum by $|H(f)|^2$.',
            'Integrate each output spectrum for its power.',
            'Divide, and give the ratio also in decibels.'],
    go:'m4-psd-lti' },
  { k:'gproc', name:'Samples of a Gaussian process',
    asks:'A WSS Gaussian process with a given autocorrelation. Find its power, spectrum and bandwidth, the density of a sample, and which samples are independent.',
    method:['The power is $R_X(0)$ and the spectrum is $\\mathcal F[R_X]$.',
            'A sample is $\\mathcal N(m_X,\\,R_X(0)-m_X^2)$.',
            'Jointly Gaussian samples with zero covariance are independent.'],
    go:'m4-ex-gproc' },
  { k:'bneq', name:'Filtered noise and noise bandwidth',
    asks:'White noise through a filter. Find the output spectrum and power, the equivalent noise bandwidth and the output autocorrelation.',
    method:['$S_Y=\\tfrac{N_0}{2}|H(f)|^2$.',
            '$B_{neq}=\\int|H|^2df/(2H_{\\max}^2)$ and $P_Y=N_0B_{neq}H_{\\max}^2$.',
            'Invert $S_Y$ for $R_Y(\\tau)$.'],
    go:'m4-ex-rc' },
  { k:'bpfpsd', name:'Noise through a bandpass filter',
    asks:'Noise with a given spectrum passes an ideal bandpass filter. Find the output power and the spectra and powers of the in-phase and quadrature parts.',
    method:['Keep the two bands of $S_n$ that the filter passes, and integrate them.',
            'Shift both bands to zero frequency and add them on $|f|<W$.',
            'Check that $P_{n_I}=P_{n_Q}=P_n$.'],
    go:'m4-ex-bpf' },
  { k:'bpfA', name:'A bandpass filter on a shaped spectrum',
    asks:'A process with a shaped spectrum passes an ideal bandpass filter. Sketch the output spectrum and find a constant from the output power.',
    method:['Draw the input spectrum and keep the two bands the filter passes.',
            'Integrate the kept bands in terms of the unknown constant.',
            'Set the integral equal to the given power and solve.'],
    go:'m4-psd-lti' },
  { k:'sinenoise', name:'A sinusoid in white noise through a bandpass filter',
    asks:'A random-phase sinusoid plus white noise passes an ideal bandpass filter. Find the autocorrelation and spectrum of the input, the output spectrum, and the output signal-to-noise ratio.',
    method:['The two parts are independent with zero mean, so their autocorrelations add.',
            'The sinusoid gives two impulses. The noise gives a flat floor.',
            'Keep what the filter passes and divide the powers.'],
    go:'m4-psd-sum' },
  { k:'bpfiq', name:'In-phase and quadrature parts of filtered white noise',
    asks:'White noise through an ideal bandpass filter. Find the noise power and the spectra and powers of the in-phase and quadrature parts for a given carrier.',
    method:['The output spectrum is $N_0/2$ on the passband.',
            'Shift both bands by $\\pm f_c$ and add on $|f|<W$.',
            'A carrier off the centre of the band changes the shape. Whether the sum is flat depends on how the two shifted bands fit together.'],
    go:'m4-iq-psd' }
];

/* ======================================================================
   The questions.
   ====================================================================== */
CONTENT.DRILL = CONTENT.DRILL.concat([

/* ---- total probability and Bayes' rule --------------------------------- */
{ id:'D4-01', module:'M4', type:'bayes', src:'PS P5.3',
  stem:'A network operator buys its routers from three vendors, A, B and C, in the shares $25\\,\\%$, $35\\,\\%$ and $40\\,\\%$. A router from A, B or C fails in its first year with probability $4\\,\\%$, $2\\,\\%$ or $6\\,\\%$. One router is chosen at random. According to the information given above,',
  parts:['[8 pts] Find the probability that the router fails in its first year.',
         '[7 pts] The router failed. Find the probability that it came from vendor A.',
         '[5 pts] The router failed. Which vendor is the most likely, and with what probability?',
         '[5 pts] The router did not fail. Find the probability that it came from vendor C.'],
  sol:'<b>Given.</b> $P(A)=0.25$, $P(B)=0.35$, $P(C)=0.40$. With $F$ the event that the router fails, $P(F|A)=0.04$, $P(F|B)=0.02$ and $P(F|C)=0.06$.<br>'
     +'<b>Find.</b> $P(F)$, $P(A|F)$, the largest of $P(A|F)$, $P(B|F)$, $P(C|F)$, and $P(C|F^c)$.<br>'
     +'<b>Method.</b> The three vendors are disjoint and cover every router. So the total probability theorem gives $P(F)$, and Bayes\' rule turns each path into a conditional probability.<br>'
     +'<b>Solution — (a).</b> Multiply along each path, then add the three paths. $$\\begin{aligned}P(F)&=P(A)P(F|A)+P(B)P(F|B)+P(C)P(F|C)\\\\&=0.25(0.04)+0.35(0.02)+0.40(0.06)\\\\&=0.010+0.007+0.024=0.041\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Bayes\' rule divides the path through A by the total. $$P(A|F)=\\frac{P(A)P(F|A)}{P(F)}=\\frac{0.010}{0.041}=0.244$$<br>'
     +'<b>Solution — (c).</b> Do the same for B and C. $$\\begin{aligned}P(B|F)&=\\frac{0.007}{0.041}=0.171\\\\P(C|F)&=\\frac{0.024}{0.041}=0.585\\end{aligned}$$ '
     +'Vendor C is the most likely, with probability $0.585$. It supplies $40\\,\\%$ of the routers but $58.5\\,\\%$ of the failures.<br>'
     +'<b>Solution — (d).</b> A router that did not fail took the other branch at each vendor. $$\\begin{aligned}P(F^c)&=1-0.041=0.959\\\\P(C|F^c)&=\\frac{P(C)\\bigl(1-P(F|C)\\bigr)}{P(F^c)}=\\frac{0.40(0.94)}{0.959}\\\\&=\\frac{0.376}{0.959}=0.392\\end{aligned}$$<br>'
     +'<b>Check.</b> The posteriors given a failure add to one: $\\tfrac{0.010+0.007+0.024}{0.041}=\\tfrac{0.041}{0.041}=1$. And $P(F^c)$ from its own paths is $0.25(0.96)+0.35(0.98)+0.40(0.94)=0.240+0.343+0.376=0.959$.',
  figSol: () => plot({xr:[0.4,3.6], yr:[0,0.68], xl:'\\text{vendor}', yl:'\\text{probability}',
      xt:[1,2,3], xf:v=>['','A','B','C'][v]||'', yt:[0.2,0.4,0.6],
      st:[[[[0.88,0.25],[1.88,0.35],[2.88,0.40]], C.muted], [[[1.12,0.244],[2.12,0.171],[3.12,0.585]], C.err]],
      draw:a=>{ a.note(3.2, 0.62, 'P(C|F)=0.585', {tex:true, anchor:'end', color:C.err, fs:14});
                a.note(0.55, 0.40, 'P(\\text{vendor})', {tex:true, anchor:'start', color:C.muted, fs:14}); }}),
  err:'Common error: answer (b) with $P(F|A)=0.04$. The question gives the failure and asks for the vendor, so it needs Bayes\' rule and the denominator $P(F)$.',
  teach:'Ask the class to guess the most likely vendor before computing. Many pick A or B from the shares alone.' },

/* ---- a Gaussian voltage ------------------------------------------------- */
{ id:'D4-02', module:'M4', type:'gauss', src:'PS P5.10',
  stem:'The voltage at the input of a detector is a Gaussian random variable $X$ with mean $1.5$ V and variance $0.25$ V$^2$. Use $Q(1)=0.1587$, $Q(2)=0.02275$ and $Q(3)=0.00135$. According to the information given above,',
  parts:['[6 pts] Find $P(X>2.5)$.',
         '[7 pts] Find $P(0.5<X<2)$.',
         '[6 pts] Find the probability that $X$ exceeds $2.5$ V, given that it exceeds its mean.',
         '[6 pts] Find the level $t$ that $X$ exceeds with probability $0.00135$.'],
  sol:'<b>Given.</b> $X\\sim\\mathcal N(1.5,\\,0.25)$, so $m=1.5$ V and $\\sigma=\\sqrt{0.25}=0.5$ V. $Q(x)=\\frac{1}{\\sqrt{2\\pi}}\\int_x^\\infty e^{-t^2/2}dt$.<br>'
     +'<b>Find.</b> $P(X>2.5)$, $P(0.5<X<2)$, $P(X>2.5\\,|\\,X>1.5)$ and the level $t$.<br>'
     +'<b>Method.</b> Substitute $u=(x-m)/\\sigma$ in the density. Every tail then becomes $P(X>x)=Q\\bigl((x-m)/\\sigma\\bigr)$. A band is a difference of two tails.<br>'
     +'<b>Solution — (a).</b> Standardise the level. $$P(X>2.5)=Q\\Bigl(\\frac{2.5-1.5}{0.5}\\Bigr)=Q(2)=0.02275$$<br>'
     +'<b>Solution — (b).</b> Write the band as two tails, then use $Q(-x)=1-Q(x)$. $$\\begin{aligned}P(0.5<X<2)&=P(X>0.5)-P(X>2)\\\\&=Q\\Bigl(\\frac{0.5-1.5}{0.5}\\Bigr)-Q\\Bigl(\\frac{2-1.5}{0.5}\\Bigr)\\\\&=Q(-2)-Q(1)=1-Q(2)-Q(1)\\\\&=1-0.02275-0.1587=0.819\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The event $X>2.5$ lies inside the event $X>1.5$, so their intersection is $X>2.5$. $$\\begin{aligned}P(X>2.5\\,|\\,X>1.5)&=\\frac{P(X>2.5)}{P(X>1.5)}=\\frac{Q(2)}{Q(0)}\\\\&=\\frac{0.02275}{0.5}=0.0455\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The tail $0.00135$ is $Q(3)$. So the level is three standard deviations above the mean. $$\\begin{aligned}\\frac{t-1.5}{0.5}&=3\\\\t&=1.5+3(0.5)=3\\ \\text{V}\\end{aligned}$$<br>'
     +'<b>Check.</b> The three regions below $0.5$, between $0.5$ and $2$, and above $2$ add to one: $Q(2)+0.819+Q(1)=0.02275+0.819+0.1587=1.000$. In (c), conditioning on half the outcomes doubles the probability: $2\\times0.02275=0.0455$.',
  figSol: () => plot({xr:[-0.5,3.5], yr:[0,0.95], xl:'x\\;(\\text{V})', yl:'f_X(x)', xs:0.5, yt:[0.4,0.8],
      ar:[[x=>gpdf(x,1.5,0.5), 0.5, 2, C.dec.out], [x=>gpdf(x,1.5,0.5), 2.5, 3.5, C.dec.err]],
      vl:[[0.5,C.out],[2,C.out],[2.5,C.err],[3,C.mid]],
      cs:[[x=>gpdf(x,1.5,0.5), C.mid]],
      draw:a=>{ a.note(1.25, 0.25, '0.819', {tex:true, anchor:'middle', color:C.out, fs:15});
                a.note(2.6, 0.2, 'Q(2)', {tex:true, anchor:'start', color:C.err, fs:15});
                a.note(3.05, 0.6, 't=3', {tex:true, anchor:'start', color:C.mid, fs:15}); }}),
  err:'Common error: standardise with the variance, $(2.5-1.5)/0.25=4$. The divisor is the standard deviation $\\sigma=0.5$ V.',
  teach:'Part (c) shows that conditioning on $X>m$ doubles every tail above the mean. Ask why the factor is exactly two.' },

/* ---- a sinusoid with a random amplitude and phase ----------------------- */
{ id:'D4-03', module:'M4', type:'rpamp', src:'S1718 MT2 Q3',
  stem:'Let $X(t)=A\\cos(400\\pi t+\\Theta)$ be a random process. $A$ is a continuous uniform random variable between $-3$ and $3$, and $\\Theta$ is uniform between $0$ and $2\\pi$. Assume that $A$ and $\\Theta$ are independent. According to the information given above,',
  parts:['[6 pts] Determine the ensemble average of $X(t)$.',
         '[7 pts] Determine the autocorrelation function of $X(t)$.',
         '[6 pts] Find the average power of $X(t)$.',
         '[6 pts] Is $X(t)$ a wide-sense stationary (WSS) process? Justify your answer.'],
  sol:'<b>Given.</b> $f_A(a)=\\tfrac16$ on $[-3,3]$, $f_\\Theta(\\theta)=\\tfrac1{2\\pi}$ on $[0,2\\pi)$, independent.<br>'
     +'<b>Find.</b> $m_X(t)$, $R_X(t_1,t_2)$, $P_X$, and whether $X(t)$ is WSS.<br>'
     +'<b>Method.</b> Independence splits every expectation into an $A$ factor and a $\\Theta$ factor. The $\\Theta$ factor is the random-phase average.<br>'
     +'<b>Solution — (a).</b> $$\\begin{aligned}m_X(t)&=E[A]\\,E[\\cos(400\\pi t+\\Theta)]\\\\E[A]&=\\int_{-3}^{3}\\frac a6\\,da=\\Bigl[\\frac{a^2}{12}\\Bigr]_{-3}^{3}=0\\\\m_X(t)&=0\\cdot0=0\\end{aligned}$$ The phase average is $\\frac1{2\\pi}\\int_0^{2\\pi}\\cos(400\\pi t+\\theta)\\,d\\theta=0$ as well.<br>'
     +'<b>Solution — (b).</b> Write $\\alpha_i=400\\pi t_i$ and use product to sum. $$\\begin{aligned}R_X(t_1,t_2)&=E[A^2]\\,E[\\cos(\\alpha_1+\\Theta)\\cos(\\alpha_2+\\Theta)]\\\\&=E[A^2]\\cdot\\tfrac12\\bigl(\\cos(\\alpha_1-\\alpha_2)+E[\\cos(\\alpha_1+\\alpha_2+2\\Theta)]\\bigr)\\\\&=E[A^2]\\cdot\\tfrac12\\cos\\bigl(400\\pi(t_1-t_2)\\bigr)\\end{aligned}$$ The second moment of $A$ is $$E[A^2]=\\int_{-3}^{3}\\frac{a^2}{6}\\,da=\\Bigl[\\frac{a^3}{18}\\Bigr]_{-3}^{3}=\\frac{27+27}{18}=3$$ So $R_X(\\tau)=1.5\\cos(400\\pi\\tau)$ with $\\tau=t_1-t_2$.<br>'
     +'<b>Solution — (c).</b> $$P_X=R_X(0)=1.5\\ \\text{W}$$<br>'
     +'<b>Solution — (d).</b> The mean is the constant $0$ and $R_X$ depends on $\\tau$ only. So $X(t)$ is WSS.<br>'
     +'<b>Check.</b> $E[A^2]=\\operatorname{VAR}(A)+(E[A])^2=\\frac{6^2}{12}+0=3$, the variance of a uniform variable on an interval of length $6$.',
  figSol: () => plot({xr:[-6,6], yr:[-1.9,1.9], xl:'\\tau\\;(\\text{ms})', yl:'R_X(\\tau)', xs:1, yt:[-1.5],
      cs:[[t=>1.5*Math.cos(0.4*Math.PI*t), C.mid]],
      draw:a=>{ a.point(0, 1.5, {color:C.mid, r:5}); a.note(0.3, 1.72, 'P_X=R_X(0)=1.5', {tex:true, anchor:'start', color:C.mid, fs:14}); }}),
  err:'Common error: use $(E[A])^2=0$ in place of $E[A^2]=3$ and conclude that $R_X=0$. A zero-mean amplitude still has power.',
  teach:'Ask why $E[A]=0$ makes the mean zero even before the phase is averaged.' },

{ id:'D4-04', module:'M4', type:'rpamp', src:'S1718 MT2 Q3',
  stem:'Let $X(t)=A\\sin(100\\pi t+\\Theta)$ be a random process. $A$ is a continuous uniform random variable between $1$ and $3$, and $\\Theta$ is uniform between $0$ and $2\\pi$. Assume that $A$ and $\\Theta$ are independent. According to the information given above,',
  parts:['[6 pts] Determine the ensemble average of $X(t)$.',
         '[7 pts] Determine the autocorrelation function of $X(t)$.',
         '[6 pts] Find the average power of $X(t)$.',
         '[6 pts] The phase is now fixed at $\\Theta=0$. Find the new mean and decide whether that process is WSS.'],
  sol:'<b>Given.</b> $f_A(a)=\\tfrac12$ on $[1,3]$, $f_\\Theta(\\theta)=\\tfrac1{2\\pi}$ on $[0,2\\pi)$, independent.<br>'
     +'<b>Find.</b> $m_X(t)$, $R_X(t_1,t_2)$, $P_X$, and the mean and stationarity for $\\Theta=0$.<br>'
     +'<b>Method.</b> Split each expectation into an $A$ factor and a $\\Theta$ factor. For part (d) only $A$ is random.<br>'
     +'<b>Solution — (a).</b> $$\\begin{aligned}E[A]&=\\int_1^3\\frac a2\\,da=\\Bigl[\\frac{a^2}{4}\\Bigr]_1^3=\\frac{9-1}{4}=2\\\\E[\\sin(100\\pi t+\\Theta)]&=\\frac1{2\\pi}\\Bigl[-\\cos(100\\pi t+\\theta)\\Bigr]_0^{2\\pi}=0\\\\m_X(t)&=2\\cdot0=0\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> With $\\beta_i=100\\pi t_i$, $\\sin a\\sin b=\\tfrac12[\\cos(a-b)-\\cos(a+b)]$. $$\\begin{aligned}R_X(t_1,t_2)&=E[A^2]\\cdot\\tfrac12\\bigl(\\cos(\\beta_1-\\beta_2)-E[\\cos(\\beta_1+\\beta_2+2\\Theta)]\\bigr)\\\\&=E[A^2]\\cdot\\tfrac12\\cos\\bigl(100\\pi(t_1-t_2)\\bigr)\\\\E[A^2]&=\\int_1^3\\frac{a^2}{2}\\,da=\\Bigl[\\frac{a^3}{6}\\Bigr]_1^3=\\frac{27-1}{6}=\\frac{13}{3}\\end{aligned}$$ So $R_X(\\tau)=\\frac{13}{6}\\cos(100\\pi\\tau)$.<br>'
     +'<b>Solution — (c).</b> $$P_X=R_X(0)=\\frac{13}{6}=2.17\\ \\text{W}$$<br>'
     +'<b>Solution — (d).</b> With $\\Theta=0$, $X(t)=A\\sin(100\\pi t)$. $$m_X(t)=E[A]\\sin(100\\pi t)=2\\sin(100\\pi t)$$ The mean changes with $t$, so this process is not WSS. It is cyclostationary, with period $20$ ms.<br>'
     +'<b>Check.</b> $E[A^2]=\\operatorname{VAR}(A)+(E[A])^2=\\frac{2^2}{12}+4=\\frac13+4=\\frac{13}{3}$.',
  figSol: () => plot({xr:[0,40], yr:[-2.6,2.6], xl:'t\\;(\\text{ms})', yl:'m_X(t)', xs:10, yt:[-2,2],
      cs:[[t=>0, C.mid], [t=>2*Math.sin(0.1*Math.PI*t), C.err, '7 5']],
      draw:a=>{ a.note(39, 0.35, '\\Theta\\ \\text{uniform}', {tex:true, anchor:'end', color:C.mid, fs:14});
                a.note(5.5, 2.25, '\\Theta=0', {tex:true, anchor:'start', color:C.err, fs:14}); }}),
  err:'Common error: in (b), put $(E[A])^2=4$ for $E[A^2]$. That gives $P_X=2$ in place of $\\frac{13}{6}$.',
  teach:'Part (d) shows that the random phase is what makes the mean constant. Ask what the mean is with $\\Theta$ uniform on $[0,\\pi)$.' },

{ id:'D4-05', module:'M4', type:'rpamp', src:'S1718 MT2 Q3',
  stem:'Let $X(t)=A\\cos(2000\\pi t+\\Theta)$ be a random process. $A$ takes the values $1$ and $3$ with equal probability, and $\\Theta$ is uniform between $-\\pi$ and $\\pi$. Assume that $A$ and $\\Theta$ are independent. According to the information given above,',
  parts:['[6 pts] Determine the ensemble average of $X(t)$.',
         '[7 pts] Determine the autocorrelation function of $X(t)$.',
         '[6 pts] Find the average power and the rms value of $X(t)$.',
         '[6 pts] Is $X(t)$ a wide-sense stationary (WSS) process? Justify your answer.'],
  sol:'<b>Given.</b> $P(A=1)=P(A=3)=\\tfrac12$, $f_\\Theta(\\theta)=\\tfrac1{2\\pi}$ on $[-\\pi,\\pi)$, independent.<br>'
     +'<b>Find.</b> $m_X(t)$, $R_X(t_1,t_2)$, $P_X$ and $X_{\\text{rms}}$, and whether $X(t)$ is WSS.<br>'
     +'<b>Method.</b> $A$ is discrete, so its moments are sums. The phase is uniform over one full period, so its averages are the usual ones.<br>'
     +'<b>Solution — (a).</b> $$\\begin{aligned}E[A]&=\\tfrac12(1)+\\tfrac12(3)=2\\\\E[\\cos(2000\\pi t+\\Theta)]&=\\frac1{2\\pi}\\Bigl[\\sin(2000\\pi t+\\theta)\\Bigr]_{-\\pi}^{\\pi}=0\\\\m_X(t)&=2\\cdot0=0\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> $$\\begin{aligned}E[A^2]&=\\tfrac12(1)+\\tfrac12(9)=5\\\\R_X(t_1,t_2)&=E[A^2]\\cdot\\tfrac12\\cos\\bigl(2000\\pi(t_1-t_2)\\bigr)=2.5\\cos(2000\\pi\\tau)\\end{aligned}$$ The double-angle term $E[\\cos(\\alpha_1+\\alpha_2+2\\Theta)]$ is $0$, since $2\\Theta$ runs over two full periods.<br>'
     +'<b>Solution — (c).</b> $$\\begin{aligned}P_X&=R_X(0)=2.5\\ \\text{W}\\\\X_{\\text{rms}}&=\\sqrt{2.5}=1.58\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The mean is constant and $R_X$ depends only on $\\tau$, so $X(t)$ is WSS.<br>'
     +'<b>Check.</b> Average the power of the two possible sinusoids: $\\tfrac12\\cdot\\tfrac{1^2}{2}+\\tfrac12\\cdot\\tfrac{3^2}{2}=0.25+2.25=2.5$ W.',
  figSol: () => plot({xr:[-1.5,1.5], yr:[-3.1,3.1], xl:'\\tau\\;(\\text{ms})', yl:'R_X(\\tau)', xs:0.5, yt:[-2.5],
      cs:[[t=>2.5*Math.cos(2*Math.PI*t), C.mid]],
      draw:a=>{ a.point(0, 2.5, {color:C.mid, r:5}); a.note(0.2, 2.3, 'R_X(0)=2.5', {tex:true, anchor:'start', color:C.mid, fs:14}); }}),
  err:'Common error: take the amplitude as its mean, $2$, and give $P_X=2^2/2=2$ W. Power averages $A^2$, not $A$.',
  teach:'The check in the solution is a useful habit: average the power of each sample function.' },

/* ---- a process that grows with time ------------------------------------ */
{ id:'D4-06', module:'M4', type:'rpgrow', src:'PS P5.33',
  stem:'Let $X(t)=A+Bt$, where $A$ is uniform on $[0,2]$ and $B$ is uniform on $[-2,2]$, and $A$ and $B$ are independent. According to the information given above,',
  parts:['[6 pts] Find the mean $m_X(t)$.',
         '[8 pts] Find the autocorrelation $R_X(t_1,t_2)$.',
         '[5 pts] Find the mean square $E[X^2(t)]$ at $t=2$ s.',
         '[6 pts] Is $X(t)$ WSS? Justify your answer.'],
  sol:'<b>Given.</b> $f_A(a)=\\tfrac12$ on $[0,2]$, $f_B(b)=\\tfrac14$ on $[-2,2]$, independent.<br>'
     +'<b>Find.</b> $m_X(t)$, $R_X(t_1,t_2)$, $E[X^2(2)]$, and whether $X(t)$ is WSS.<br>'
     +'<b>Method.</b> Each sample function is a straight line. Expand the product $X(t_1)X(t_2)$ and use the moments of $A$ and $B$.<br>'
     +'<b>Solution — (a).</b> $$\\begin{aligned}E[A]&=\\int_0^2\\frac a2\\,da=1,\\qquad E[B]=\\int_{-2}^{2}\\frac b4\\,db=0\\\\m_X(t)&=E[A]+E[B]\\,t=1\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> $$\\begin{aligned}X(t_1)X(t_2)&=A^2+AB(t_1+t_2)+B^2t_1t_2\\\\E[A^2]&=\\int_0^2\\frac{a^2}{2}\\,da=\\frac43,\\qquad E[B^2]=\\int_{-2}^{2}\\frac{b^2}{4}\\,db=\\frac43\\\\E[AB]&=E[A]E[B]=0\\\\R_X(t_1,t_2)&=\\frac43+\\frac43\\,t_1t_2\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Put $t_1=t_2=2$. $$E[X^2(2)]=\\frac43+\\frac43\\cdot4=\\frac{20}{3}=6.67$$<br>'
     +'<b>Solution — (d).</b> The mean is constant, but $R_X$ depends on the product $t_1t_2$, not on $t_1-t_2$ alone. For example $R_X(1,1)=\\tfrac83$ and $R_X(3,3)=\\tfrac{40}{3}$, both at $\\tau=0$. So $X(t)$ is not WSS.<br>'
     +'<b>Check.</b> $\\operatorname{VAR}(X(2))=\\operatorname{VAR}(A)+4\\operatorname{VAR}(B)=\\tfrac13+\\tfrac{16}3=\\tfrac{17}3$, and $\\tfrac{17}3+m_X^2=\\tfrac{17}3+1=\\tfrac{20}3$.',
  figSol: () => plot({xr:[-3,3], yr:[0,14.5], xl:'t\\;(\\text{s})', yl:'E[X^2(t)]', xs:1, yt:[4,8,12],
      cs:[[t=>4/3 + 4*t*t/3, C.mid]],
      draw:a=>{ a.point(2, 20/3, {color:C.mid, r:5}); a.note(2.15, 5.2, '\\tfrac{20}{3}', {tex:true, anchor:'start', color:C.mid, fs:15}); }}),
  err:'Common error: call $X(t)$ WSS because its mean is constant. The autocorrelation must also depend on $t_1-t_2$ only.',
  teach:'Ask the class to sketch a few sample functions. Lines that fan out from $t=0$ show at once why the power grows with $|t|$.' },

/* ---- a sinusoid with a discrete random phase --------------------------- */
{ id:'D4-07', module:'M4', type:'rpdisc', src:'S1617 Final Q2',
  stem:'Let $X(t)=3\\cos(40\\pi t+\\Theta)$, where $\\Theta$ takes values with equal probability in the set $\\{\\tfrac\\pi4,\\tfrac{3\\pi}4,\\tfrac{5\\pi}4,\\tfrac{7\\pi}4\\}$. According to the information given above,',
  parts:['[5 pts] Find the ensemble-averaged mean function of $X(t)$.',
         '[7 pts] Determine the autocorrelation function of $X(t)$.',
         '[6 pts] Obtain the power spectral density (PSD) of $X(t)$.',
         '[7 pts] Is $X(t)$ a wide-sense stationary process? Is it ergodic in the mean? Justify your answers.'],
  sol:'<b>Given.</b> Four phases, each with probability $\\tfrac14$. Write $\\alpha=40\\pi t$.<br>'
     +'<b>Find.</b> $m_X(t)$, $R_X(t_1,t_2)$, $S_X(f)$, stationarity and ergodicity in the mean.<br>'
     +'<b>Method.</b> Each expectation is the average over the four phases. The phases are $\\pi/2$ apart, so the sums cancel in pairs.<br>'
     +'<b>Solution — (a).</b> $\\cos(\\alpha+\\theta+\\pi)=-\\cos(\\alpha+\\theta)$, so the phases $\\tfrac\\pi4$ and $\\tfrac{5\\pi}4$ cancel, and so do $\\tfrac{3\\pi}4$ and $\\tfrac{7\\pi}4$. $$m_X(t)=\\tfrac34\\sum_{k}\\cos(\\alpha+\\theta_k)=0$$<br>'
     +'<b>Solution — (b).</b> Product to sum, with $\\alpha_i=40\\pi t_i$: $$\\begin{aligned}X(t_1)X(t_2)&=\\tfrac92\\cos(\\alpha_1-\\alpha_2)+\\tfrac92\\cos(\\alpha_1+\\alpha_2+2\\Theta)\\\\E[\\cos(\\beta+2\\Theta)]&=\\tfrac14\\bigl[\\cos(\\beta+\\tfrac\\pi2)+\\cos(\\beta+\\tfrac{3\\pi}2)+\\cos(\\beta+\\tfrac{5\\pi}2)+\\cos(\\beta+\\tfrac{7\\pi}2)\\bigr]\\\\&=\\tfrac14(-\\sin\\beta+\\sin\\beta-\\sin\\beta+\\sin\\beta)=0\\\\R_X(t_1,t_2)&=4.5\\cos\\bigl(40\\pi(t_1-t_2)\\bigr)\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> Transform $R_X(\\tau)=4.5\\cos(40\\pi\\tau)$ with $\\mathcal F[\\cos 2\\pi f_0\\tau]=\\tfrac12[\\delta(f-f_0)+\\delta(f+f_0)]$. $$S_X(f)=2.25\\,\\delta(f-20)+2.25\\,\\delta(f+20)$$<br>'
     +'<b>Solution — (d).</b> The mean is constant and $R_X$ depends only on $\\tau$, so $X(t)$ is WSS. Each sample function is a sinusoid of period $0.05$ s, whose time average is $0=m_X$. So $X(t)$ is ergodic in the mean.<br>'
     +'<b>Check.</b> The power from the spectrum is $2.25+2.25=4.5=R_X(0)$, the power $3^2/2$ of every sample function.',
  figSol: () => plot({xr:[-40,40], yr:[0,3], xl:'f\\;(\\text{Hz})', yl:'S_X(f)', xs:10, yt:[],
      draw:a=>{ a.impulse(-20, 2.25, {color:C.mid}); a.impulse(20, 2.25, {color:C.mid}); }}),
  err:'Common error: in (b), keep the term $\\tfrac92\\cos(\\alpha_1+\\alpha_2+2\\Theta)$ without averaging it. Its average over the four phases is $0$.',
  teach:'Ask whether the two phases $\\{\\tfrac\\pi4,\\tfrac{5\\pi}4\\}$ alone would still give a WSS process.' },

{ id:'D4-08', module:'M4', type:'rpdisc', src:'S1617 Final Q2',
  stem:'Let $X(t)=4\\sin(100\\pi t+\\Theta)$, where $\\Theta$ takes values with equal probability in the set $\\{0,\\tfrac{2\\pi}3,\\tfrac{4\\pi}3\\}$. According to the information given above,',
  parts:['[5 pts] Find the ensemble-averaged mean function of $X(t)$.',
         '[8 pts] Determine the autocorrelation function of $X(t)$.',
         '[5 pts] Obtain the power spectral density (PSD) of $X(t)$.',
         '[7 pts] Is $X(t)$ a wide-sense stationary process? Is it ergodic in the mean? Justify your answers.'],
  sol:'<b>Given.</b> Three phases, each with probability $\\tfrac13$. Write $\\beta=100\\pi t$.<br>'
     +'<b>Find.</b> $m_X(t)$, $R_X(t_1,t_2)$, $S_X(f)$, stationarity and ergodicity in the mean.<br>'
     +'<b>Method.</b> Average over the three phases. Three unit vectors $120°$ apart add to zero, so a sum of $\\sin(x+\\theta_k)$ or $\\cos(x+\\theta_k)$ over them is $0$.<br>'
     +'<b>Solution — (a).</b> $$\\begin{aligned}m_X(t)&=\\tfrac43\\bigl[\\sin\\beta+\\sin(\\beta+\\tfrac{2\\pi}3)+\\sin(\\beta+\\tfrac{4\\pi}3)\\bigr]\\\\&=\\tfrac43\\bigl[\\sin\\beta-\\tfrac12\\sin\\beta+\\tfrac{\\sqrt3}2\\cos\\beta-\\tfrac12\\sin\\beta-\\tfrac{\\sqrt3}2\\cos\\beta\\bigr]=0\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> Use $\\sin a\\sin b=\\tfrac12[\\cos(a-b)-\\cos(a+b)]$ with $\\beta_i=100\\pi t_i$. $$\\begin{aligned}R_X(t_1,t_2)&=8\\cos(\\beta_1-\\beta_2)-8E[\\cos(\\beta_1+\\beta_2+2\\Theta)]\\end{aligned}$$ The angles $2\\theta_k$ are $0,\\tfrac{4\\pi}3,\\tfrac{8\\pi}3$, again three directions $120°$ apart, so the second average is $0$. $$R_X(t_1,t_2)=8\\cos\\bigl(100\\pi(t_1-t_2)\\bigr)$$<br>'
     +'<b>Solution — (c).</b> $$S_X(f)=4\\,\\delta(f-50)+4\\,\\delta(f+50)$$<br>'
     +'<b>Solution — (d).</b> $m_X=0$ is constant and $R_X$ depends on $\\tau$ only, so $X(t)$ is WSS. Each sample function averages to $0$ over its $20$ ms period, which equals $m_X$, so it is ergodic in the mean.<br>'
     +'<b>Check.</b> $R_X(0)=8$ is the power $4^2/2$ of each sample function, and the two impulse weights add to $8$.',
  figSol: () => plot({xr:[-100,100], yr:[0,5.4], xl:'f\\;(\\text{Hz})', yl:'S_X(f)', xs:25, yt:[],
      draw:a=>{ a.impulse(-50, 4, {color:C.mid}); a.impulse(50, 4, {color:C.mid}); }}),
  err:'Common error: think three phases are too few for stationarity. Any set with $E[e^{j\\Theta}]=E[e^{j2\\Theta}]=0$ works, and three equally spaced phases pass both tests.',
  teach:'Draw the three phasors. Then double the angles and draw them again: they still sum to zero.' },

{ id:'D4-09', module:'M4', type:'rpdisc', src:'S1617 Final Q2',
  stem:'Let $X(t)=\\cos(30\\pi t+\\Theta)$, where $\\Theta$ takes values with equal probability in the set $\\{0,\\pi\\}$. According to the information given above,',
  parts:['[5 pts] Find the ensemble-averaged mean function of $X(t)$.',
         '[7 pts] Determine the autocorrelation function $R_X(t_1,t_2)$.',
         '[6 pts] Is $X(t)$ a wide-sense stationary process? Justify your answer.',
         '[7 pts] Find the autocorrelation averaged over one period, and the power spectral density it gives.'],
  sol:'<b>Given.</b> $\\Theta=0$ or $\\pi$, each with probability $\\tfrac12$. Write $\\alpha_i=30\\pi t_i$.<br>'
     +'<b>Find.</b> $m_X(t)$, $R_X(t_1,t_2)$, stationarity, $\\bar R_X(\\tau)$ and its spectrum.<br>'
     +'<b>Method.</b> Average over the two phases. A phase of $\\pi$ flips the sign of the sinusoid, but doubling it gives $2\\pi$, which changes nothing.<br>'
     +'<b>Solution — (a).</b> $$m_X(t)=\\tfrac12\\bigl[\\cos\\alpha+\\cos(\\alpha+\\pi)\\bigr]=\\tfrac12(\\cos\\alpha-\\cos\\alpha)=0$$<br>'
     +'<b>Solution — (b).</b> $$\\begin{aligned}X(t_1)X(t_2)&=\\tfrac12\\cos(\\alpha_1-\\alpha_2)+\\tfrac12\\cos(\\alpha_1+\\alpha_2+2\\Theta)\\\\E[\\cos(\\alpha_1+\\alpha_2+2\\Theta)]&=\\tfrac12\\bigl[\\cos(\\alpha_1+\\alpha_2)+\\cos(\\alpha_1+\\alpha_2+2\\pi)\\bigr]=\\cos(\\alpha_1+\\alpha_2)\\\\R_X(t_1,t_2)&=\\tfrac12\\cos\\bigl(30\\pi(t_1-t_2)\\bigr)+\\tfrac12\\cos\\bigl(30\\pi(t_1+t_2)\\bigr)\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The mean is constant, but $R_X$ depends on $t_1+t_2$ as well as on $\\tau$. For example $R_X(0,0)=1$, while at $t_1=t_2=\\tfrac1{60}$ s the second cosine is $\\cos\\pi$, so $R_X=\\tfrac12-\\tfrac12=0$. So $X(t)$ is not WSS.<br>'
     +'<b>Solution — (d).</b> Put $t_1=t+\\tau$, $t_2=t$ and average over $t$ across one period $T_0=\\tfrac1{15}$ s. $$\\begin{aligned}\\bar R_X(\\tau)&=\\tfrac12\\cos(30\\pi\\tau)+\\frac{1}{T_0}\\int_0^{T_0}\\tfrac12\\cos\\bigl(30\\pi(2t+\\tau)\\bigr)\\,dt\\\\&=\\tfrac12\\cos(30\\pi\\tau)+0\\\\\\bar S_X(f)&=\\tfrac14\\delta(f-15)+\\tfrac14\\delta(f+15)\\end{aligned}$$ The integral covers two full periods of the cosine in $t$, so it is $0$.<br>'
     +'<b>Check.</b> Each sample function is $\\pm\\cos(30\\pi t)$, with power $\\tfrac12$. The two impulse weights add to $\\tfrac12$.',
  figSol: () => plot({xr:[0,200/3], yr:[-0.2,1.2], xl:'t\\;(\\text{ms})', yl:'R_X(t,t)', xs:10, yt:[0.5,1],
      cs:[[t=>0.5 + 0.5*Math.cos(60*Math.PI*t/1000), C.err], [t=>0.5, C.mid, '7 5']],
      draw:a=>{ a.note(50/3, 0.74, '\\bar R_X(0)=\\tfrac12', {tex:true, anchor:'middle', color:C.mid, fs:14}); }}),
  err:'Common error: stop at $m_X=0$ and call the process WSS. With two phases the term in $2\\Theta$ does not average out.',
  teach:'The figure shows $E[X^2(t)]$ moving between $0$ and $1$. Ask why it is $0$ at $t=\\tfrac1{60}$ s.' },

/* ---- a quadrature sum with random weights ------------------------------- */
{ id:'D4-10', module:'M4', type:'rpquad', src:'S1617 MT2 Q3',
  stem:'Consider the random process $Z(t)=X\\cos(60\\pi t)+Y\\sin(60\\pi t)$, where $X$ and $Y$ are zero-mean random variables with variance $2$ such that $E[XY]=0$. According to the information given above,',
  parts:['[5 pts] Find the ensemble-averaged mean function of $Z(t)$.',
         '[10 pts] Determine the autocorrelation function of $Z(t)$.',
         '[5 pts] Is $Z(t)$ a wide-sense stationary process? Justify your answer.',
         '[5 pts] Obtain the power spectral density of $Z(t)$.'],
  sol:'<b>Given.</b> $E[X]=E[Y]=0$, $E[X^2]=E[Y^2]=2$, $E[XY]=0$. Write $c_i=\\cos(60\\pi t_i)$ and $s_i=\\sin(60\\pi t_i)$.<br>'
     +'<b>Find.</b> $m_Z(t)$, $R_Z(t_1,t_2)$, stationarity and $S_Z(f)$.<br>'
     +'<b>Method.</b> The cosine and sine are fixed functions of time. Expand the product and average only $X$ and $Y$.<br>'
     +'<b>Solution — (a).</b> $$m_Z(t)=E[X]\\cos(60\\pi t)+E[Y]\\sin(60\\pi t)=0$$<br>'
     +'<b>Solution — (b).</b> $$\\begin{aligned}R_Z(t_1,t_2)&=E[X^2]c_1c_2+E[XY](c_1s_2+s_1c_2)+E[Y^2]s_1s_2\\\\&=2c_1c_2+0+2s_1s_2\\\\&=2\\cos\\bigl(60\\pi(t_1-t_2)\\bigr)\\end{aligned}$$ The last line uses $\\cos a\\cos b+\\sin a\\sin b=\\cos(a-b)$.<br>'
     +'<b>Solution — (c).</b> $m_Z=0$ is constant and $R_Z$ depends only on $\\tau=t_1-t_2$. So $Z(t)$ is WSS.<br>'
     +'<b>Solution — (d).</b> $$S_Z(f)=\\mathcal F[2\\cos(60\\pi\\tau)]=\\delta(f-30)+\\delta(f+30)$$<br>'
     +'<b>Check.</b> $E[Z^2(t)]=2\\cos^2(60\\pi t)+2\\sin^2(60\\pi t)=2$ at every $t$, equal to $R_Z(0)$ and to the total impulse weight.',
  figSol: () => plot({xr:[-60,60], yr:[0,1.4], xl:'f\\;(\\text{Hz})', yl:'S_Z(f)', xs:15, yt:[],
      draw:a=>{ a.impulse(-30, 1, {color:C.mid}); a.impulse(30, 1, {color:C.mid}); }}),
  err:'Common error: write $R_Z=2c_1c_2+2s_1s_2$ and stop. Combine it into $2\\cos(60\\pi\\tau)$ to see that it depends on $\\tau$ only.',
  teach:'Ask what changes if the variances were $2$ and $1$. The answer is in D4-12.' },

{ id:'D4-11', module:'M4', type:'rpquad', src:'S1617 MT2 Q3',
  stem:'Consider the random process $Z(t)=X\\cos(200\\pi t)-Y\\sin(200\\pi t)$, where $X$ and $Y$ are zero-mean random variables with variance $5$ such that $E[XY]=0$. According to the information given above,',
  parts:['[5 pts] Find the ensemble-averaged mean function of $Z(t)$.',
         '[10 pts] Determine the autocorrelation function of $Z(t)$.',
         '[5 pts] Is $Z(t)$ a wide-sense stationary process? Justify your answer.',
         '[5 pts] Obtain the power spectral density and the power of $Z(t)$.'],
  sol:'<b>Given.</b> $E[X]=E[Y]=0$, $E[X^2]=E[Y^2]=5$, $E[XY]=0$. Write $c_i=\\cos(200\\pi t_i)$ and $s_i=\\sin(200\\pi t_i)$.<br>'
     +'<b>Find.</b> $m_Z(t)$, $R_Z(t_1,t_2)$, stationarity, $S_Z(f)$ and $P_Z$.<br>'
     +'<b>Method.</b> Expand the product of the two samples and take the moments of $X$ and $Y$. The minus sign enters only the cross terms.<br>'
     +'<b>Solution — (a).</b> $$m_Z(t)=E[X]c-E[Y]s=0$$<br>'
     +'<b>Solution — (b).</b> $$\\begin{aligned}R_Z(t_1,t_2)&=E[X^2]c_1c_2-E[XY](c_1s_2+s_1c_2)+E[Y^2]s_1s_2\\\\&=5(c_1c_2+s_1s_2)=5\\cos\\bigl(200\\pi(t_1-t_2)\\bigr)\\end{aligned}$$ The product $(-Y s_1)(-Y s_2)$ is $+Y^2s_1s_2$.<br>'
     +'<b>Solution — (c).</b> The mean is constant and $R_Z$ depends on $\\tau$ only, so $Z(t)$ is WSS.<br>'
     +'<b>Solution — (d).</b> $$\\begin{aligned}S_Z(f)&=2.5\\,\\delta(f-100)+2.5\\,\\delta(f+100)\\\\P_Z&=R_Z(0)=5\\end{aligned}$$<br>'
     +'<b>Check.</b> $E[Z^2(t)]=5\\cos^2+5\\sin^2=5$, and the two impulse weights add to $5$.',
  figSol: () => plot({xr:[-200,200], yr:[0,3.2], xl:'f\\;(\\text{Hz})', yl:'S_Z(f)', xs:50, yt:[],
      draw:a=>{ a.impulse(-100, 2.5, {color:C.mid}); a.impulse(100, 2.5, {color:C.mid}); }}),
  err:'Common error: give the minus sign to the $Y^2$ term and get $5\\cos(200\\pi(t_1+t_2))$. A product of two negative terms is positive.',
  teach:'Compare with D4-10: the sign in front of the sine changes nothing when $E[XY]=0$.' },

{ id:'D4-12', module:'M4', type:'rpquad', src:'S1617 MT2 Q3',
  stem:'Consider the random process $Z(t)=X\\cos(80\\pi t)+Y\\sin(80\\pi t)$, where $X$ and $Y$ are zero-mean random variables with variance $2$ such that $E[XY]=0.8$. According to the information given above,',
  parts:['[5 pts] Find the ensemble-averaged mean function of $Z(t)$.',
         '[10 pts] Determine the autocorrelation function of $Z(t)$.',
         '[5 pts] Is $Z(t)$ a wide-sense stationary process? Justify your answer.',
         '[5 pts] Average the autocorrelation over one period, and find the power spectral density it gives.'],
  sol:'<b>Given.</b> $E[X]=E[Y]=0$, $E[X^2]=E[Y^2]=2$, $E[XY]=0.8$. Write $c_i=\\cos(80\\pi t_i)$ and $s_i=\\sin(80\\pi t_i)$.<br>'
     +'<b>Find.</b> $m_Z(t)$, $R_Z(t_1,t_2)$, stationarity, $\\bar R_Z(\\tau)$ and its spectrum.<br>'
     +'<b>Method.</b> Expand the product. This time the cross term carries $E[XY]\\ne0$.<br>'
     +'<b>Solution — (a).</b> $$m_Z(t)=0\\cdot c+0\\cdot s=0$$<br>'
     +'<b>Solution — (b).</b> $$\\begin{aligned}R_Z(t_1,t_2)&=2c_1c_2+0.8(c_1s_2+s_1c_2)+2s_1s_2\\\\&=2\\cos\\bigl(80\\pi(t_1-t_2)\\bigr)+0.8\\sin\\bigl(80\\pi(t_1+t_2)\\bigr)\\end{aligned}$$ Here $c_1s_2+s_1c_2=\\sin(a+b)$.<br>'
     +'<b>Solution — (c).</b> The mean is constant, but $R_Z$ has a term in $t_1+t_2$. At $\\tau=0$: $E[Z^2(t)]=2+0.8\\sin(160\\pi t)$, which moves between $1.2$ and $2.8$. So $Z(t)$ is not WSS.<br>'
     +'<b>Solution — (d).</b> With $t_1=t+\\tau$, $t_2=t$, average over $T_0=25$ ms. $$\\begin{aligned}\\bar R_Z(\\tau)&=2\\cos(80\\pi\\tau)+\\frac{0.8}{T_0}\\int_0^{T_0}\\sin\\bigl(80\\pi(2t+\\tau)\\bigr)dt=2\\cos(80\\pi\\tau)\\\\\\bar S_Z(f)&=\\delta(f-40)+\\delta(f+40)\\end{aligned}$$<br>'
     +'<b>Check.</b> The time average of $E[Z^2(t)]=2+0.8\\sin(160\\pi t)$ over a period is $2=\\bar R_Z(0)$.',
  figSol: () => plot({xr:[0,25], yr:[0,3.6], xl:'t\\;(\\text{ms})', yl:'E[Z^2(t)]', xs:5, yt:[1,2,3],
      cs:[[t=>2 + 0.8*Math.sin(160*Math.PI*t/1000), C.err], [t=>2, C.mid, '7 5']],
      draw:a=>{ a.note(3.125, 1.45, '\\bar R_Z(0)=2', {tex:true, anchor:'middle', color:C.mid, fs:14}); }}),
  err:'Common error: drop the cross term because $X$ and $Y$ have zero mean. Zero means do not make $E[XY]$ zero.',
  teach:'Ask what correlation between $X$ and $Y$ does to the shape of a sample function.' },

/* ---- spectra of a difference and a sum ---------------------------------- */
{ id:'D4-13', module:'M4', type:'comb', src:'PS P5.45',
  stem:'A zero-mean WSS process $X(t)$ has the power spectral density $S_X(f)=10^{-3}$ W/Hz for $|f|\\le500$ Hz and $S_X(f)=0$ elsewhere. Let $Y(t)=X(t)-X(t-T)$ and $V(t)=X(t)+X(t-T)$ with $T=0.5$ ms. According to the information given above,',
  parts:['[6 pts] Find the transfer function $H(f)$ that maps $X(t)$ to $Y(t)$, and $|H(f)|^2$.',
         '[6 pts] Find and sketch the power spectral density $S_Y(f)$.',
         '[7 pts] Find the power of $Y(t)$.',
         '[6 pts] Find the power spectral density and the power of $V(t)$.'],
  sol:'<b>Given.</b> $S_X(f)=10^{-3}$ W/Hz on $|f|\\le500$ Hz, $T=0.5$ ms.<br>'
     +'<b>Find.</b> $H(f)$, $|H(f)|^2$, $S_Y(f)$, $P_Y$, $S_V(f)$ and $P_V$.<br>'
     +'<b>Method.</b> A delay by $T$ multiplies the transform by $e^{-j2\\pi fT}$. So $Y(t)$ is $X(t)$ through an LTI system, and $S_Y=|H|^2S_X$.<br>'
     +'<b>Solution — (a).</b> Feed in $\\delta(t)$: $h(t)=\\delta(t)-\\delta(t-T)$. $$\\begin{aligned}H(f)&=1-e^{-j2\\pi fT}\\\\|H(f)|^2&=\\bigl(1-\\cos 2\\pi fT\\bigr)^2+\\sin^2 2\\pi fT\\\\&=2-2\\cos 2\\pi fT\\\\&=4\\sin^2(\\pi fT)\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> With $\\pi fT=\\pi f/2000$: $$S_Y(f)=4\\times10^{-3}\\sin^2\\Bigl(\\frac{\\pi f}{2000}\\Bigr),\\quad |f|\\le500\\text{ Hz}$$ It is $0$ at $f=0$ and rises to $4\\times10^{-3}\\sin^2(\\pi/4)=2\\times10^{-3}$ W/Hz at $|f|=500$ Hz.<br>'
     +'<b>Solution — (c).</b> Write $4\\sin^2\\theta=2(1-\\cos2\\theta)$ and integrate term by term. $$\\begin{aligned}P_Y&=\\int_{-500}^{500}2\\times10^{-3}\\Bigl(1-\\cos\\frac{\\pi f}{1000}\\Bigr)df\\\\&=2\\times10^{-3}\\Bigl[f-\\frac{1000}{\\pi}\\sin\\frac{\\pi f}{1000}\\Bigr]_{-500}^{500}\\\\&=2\\times10^{-3}\\Bigl(1000-\\frac{2000}{\\pi}\\Bigr)\\\\&=2-\\frac4\\pi=0.727\\text{ W}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> Now $H(f)=1+e^{-j2\\pi fT}$. $$\\begin{aligned}|H(f)|^2&=2+2\\cos2\\pi fT=4\\cos^2(\\pi fT)\\\\S_V(f)&=4\\times10^{-3}\\cos^2\\Bigl(\\frac{\\pi f}{2000}\\Bigr),\\quad|f|\\le500\\text{ Hz}\\\\P_V&=2\\times10^{-3}\\Bigl(1000+\\frac{2000}{\\pi}\\Bigr)=2+\\frac4\\pi=3.273\\text{ W}\\end{aligned}$$<br>'
     +'<b>Check.</b> Take the inverse transform: $R_X(\\tau)=\\mathrm{sinc}(1000\\tau)$, with $\\mathrm{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. Then $R_X(0)=1$ and $R_X(T)=\\mathrm{sinc}(0.5)=2/\\pi$. In the time domain, $$\\begin{aligned}P_Y&=E[(X(t)-X(t-T))^2]=2R_X(0)-2R_X(T)=2-\\tfrac4\\pi\\\\P_V&=2R_X(0)+2R_X(T)=2+\\tfrac4\\pi\\end{aligned}$$',
  figSol: () => plot({xr:[-800,800], yr:[0,4.6], xl:'f\\;(\\text{Hz})', yl:'S(f)\\;(10^{-3}\\,\\text{W/Hz})', xs:250, yt:[2,3],
      cs:[[f=>Math.abs(f)<=500 ? 1 : 0, C.in, '6 5'],
          [f=>Math.abs(f)<=500 ? 4*Math.pow(Math.sin(Math.PI*f/2000),2) : 0, C.mid],
          [f=>Math.abs(f)<=500 ? 4*Math.pow(Math.cos(Math.PI*f/2000),2) : 0, C.out]],
      draw:a=>{ a.note(180, 4.25, 'S_V', {tex:true, anchor:'start', color:C.out, fs:15});
                a.note(-330, 0.2, 'S_Y', {tex:true, anchor:'middle', color:C.mid, fs:15});
                a.note(-640, 1.25, 'S_X', {tex:true, color:C.in, fs:15}); }}),
  err:'Common error: add the powers of $X(t)$ and $X(t-T)$ and give $P_Y=2$ W. The two samples are correlated, so the term $-2R_X(T)$ stays.',
  teach:'Ask which delays make $P_Y=P_V=2$ W. They are the nonzero multiples of $1$ ms, where $R_X(T)=0$.' },

/* ---- a short-term integrator ------------------------------------------- */
{ id:'D4-14', module:'M4', type:'integ', src:'Make-up Q3',
  stem:'A WSS process $X(t)$ with autocorrelation $R_X(\\tau)=6\\Lambda(\\tau/T)$, where $\\Lambda(x)=1-|x|$ for $|x|\\le1$ and $0$ elsewhere, enters the short-term integrator $$Y(t)=\\frac1T\\int_{t-T}^{t}X(u)\\,du$$ with $T=2$ ms. According to the information given above,',
  parts:['[7 pts] Find the impulse response $h(t)$ and the transfer function $H(f)$ of the integrator.',
         '[6 pts] Find the power spectral density $S_Y(f)$ of the output.',
         '[6 pts] Write $R_Y(\\tau)$ as a convolution, and evaluate it at $\\tau=T$.',
         '[6 pts] Find the output power $E[Y^2(t)]$.'],
  sol:'<b>Given.</b> $R_X(\\tau)=6\\Lambda(\\tau/T)$, $T=2$ ms. The sinc convention is $\\mathrm{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.<br>'
     +'<b>Find.</b> $h(t)$, $H(f)$, $S_Y(f)$, $R_Y(T)$ and $E[Y^2]$.<br>'
     +'<b>Method.</b> The integrator is LTI. Find $h$ from a unit impulse, then use $S_Y=|H|^2S_X$ and $R_Y=R_X\\star R_h$, where $R_h(\\tau)=\\int h(t)h(t+\\tau)dt$.<br>'
     +'<b>Solution — (a).</b> With $X(u)=\\delta(u)$, the integral is $1$ when $0\\le t\\le T$ and $0$ otherwise. $$\\begin{aligned}h(t)&=\\frac1T,\\quad 0\\le t\\le T\\\\H(f)&=\\int_0^T\\frac1T e^{-j2\\pi ft}dt=\\frac{1-e^{-j2\\pi fT}}{j2\\pi fT}\\\\&=e^{-j\\pi fT}\\,\\frac{\\sin\\pi fT}{\\pi fT}=\\mathrm{sinc}(fT)\\,e^{-j\\pi fT}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> The transform of $\\Lambda(\\tau/T)$ is $T\\,\\mathrm{sinc}^2(fT)$. $$\\begin{aligned}S_X(f)&=6T\\,\\mathrm{sinc}^2(fT)=0.012\\,\\mathrm{sinc}^2(0.002f)\\\\S_Y(f)&=|H(f)|^2S_X(f)=0.012\\,\\mathrm{sinc}^4(0.002f)\\text{ W/Hz}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The pulse $h$ has height $1/T$ and length $T$, so its overlap with a copy shifted by $\\tau$ has length $T-|\\tau|$. $$\\begin{aligned}R_h(\\tau)&=\\frac{T-|\\tau|}{T^2}=\\frac1T\\Lambda(\\tau/T),\\quad|\\tau|\\le T\\\\R_Y(\\tau)&=\\int R_h(s)R_X(\\tau-s)\\,ds=\\frac6T\\int\\Lambda(s/T)\\Lambda\\bigl((\\tau-s)/T\\bigr)ds\\end{aligned}$$ At $\\tau=T$ put $s=Tx$. Both factors are nonzero only for $0\\le x\\le1$, where they are $1-x$ and $x$. $$\\begin{aligned}R_Y(T)&=6\\int_0^1(1-x)\\,x\\,dx=6\\Bigl[\\frac{x^2}2-\\frac{x^3}3\\Bigr]_0^1\\\\&=6\\cdot\\frac16=1\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> At $\\tau=0$ the two factors are both $\\Lambda(x)$. $$\\begin{aligned}E[Y^2]&=R_Y(0)=6\\int_{-1}^{1}\\Lambda^2(x)\\,dx=12\\int_0^1(1-x)^2dx\\\\&=12\\Bigl[-\\frac{(1-x)^3}{3}\\Bigr]_0^1=12\\cdot\\frac13=4\\text{ W}\\end{aligned}$$<br>'
     +'<b>Check.</b> Integrate the spectrum with $x=0.002f$ and $df=500\\,dx$. By Parseval, $\\int\\mathrm{sinc}^4(x)dx=\\int\\Lambda^2(x)dx=\\tfrac23$, the integral already met in (d). $$\\int S_Y(f)df=0.012\\cdot500\\cdot\\tfrac23=4\\text{ W}$$ The output power is below $P_X=6$ W because averaging removes the fast part of $X$.',
  figSol: () => plot({xr:[-5,5], yr:[0,7], xl:'\\tau\\;(\\text{ms})', yl:'R(\\tau)\\;(\\text{W})', xs:1, yt:[1,2,3],
      cs:[[t=>6*Math.max(0,1-Math.abs(t)/2), C.in, '6 5'],
          [t=>{ const u=Math.abs(t)/2; return u<=1 ? 4-6*u*u+3*u*u*u : (u<=2 ? Math.pow(2-u,3) : 0); }, C.mid]],
      draw:a=>{ a.point(2, 1, {color:C.mid, r:5}); a.point(0, 4, {color:C.mid, r:5});
                a.note(2.2, 1.5, 'R_Y(T)=1', {tex:true, anchor:'start', color:C.mid, fs:14});
                a.note(0.8, 4.8, 'R_Y(0)=4', {tex:true, anchor:'start', color:C.mid, fs:14});
                a.note(-1.4, 5.4, 'R_X', {tex:true, anchor:'end', color:C.in, fs:14}); }}),
  err:'Common error: drop the $1/T$ in $h(t)$ and get $E[Y^2]=4T^2$. The integrator averages, so its gain at $f=0$ is $1$.',
  teach:'The output autocorrelation spreads to $|\\tau|=2T$. Ask why: two windows of length $T$ still overlap a correlated stretch of $X$ until they are $2T$ apart.' },

{ id:'D4-15', module:'M4', type:'integ', src:'Make-up Q3',
  stem:'White noise $X(t)$ with power spectral density $N_0/2=2\\times10^{-6}$ W/Hz enters the short-term integrator $$Y(t)=\\frac1T\\int_{t-T}^{t}X(u)\\,du$$ with $T=10$ ms. According to the information given above,',
  parts:['[7 pts] Find the impulse response $h(t)$ and the transfer function $H(f)$.',
         '[6 pts] Find the power spectral density $S_Y(f)$ of the output.',
         '[6 pts] Find the output autocorrelation $R_Y(\\tau)$.',
         '[6 pts] Find $E[Y^2(t)]$, and the correlation of $Y(t)$ and $Y(t+10\\text{ ms})$.'],
  sol:'<b>Given.</b> $R_X(\\tau)=\\tfrac{N_0}{2}\\delta(\\tau)$ with $N_0/2=2\\times10^{-6}$ W/Hz, $T=10$ ms. The sinc convention is $\\mathrm{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.<br>'
     +'<b>Find.</b> $h(t)$, $H(f)$, $S_Y(f)$, $R_Y(\\tau)$, $E[Y^2]$ and $R_Y(T)$.<br>'
     +'<b>Method.</b> The integrator is LTI. For a white input, $S_Y=\\tfrac{N_0}2|H|^2$ and $R_Y=\\tfrac{N_0}2R_h$.<br>'
     +'<b>Solution — (a).</b> A unit impulse at $u=0$ lies inside the window for $0\\le t\\le T$. $$\\begin{aligned}h(t)&=\\frac1T=100,\\quad0\\le t\\le T\\\\H(f)&=\\frac{1-e^{-j2\\pi fT}}{j2\\pi fT}=\\mathrm{sinc}(0.01f)\\,e^{-j0.01\\pi f}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> $$S_Y(f)=\\frac{N_0}2|H(f)|^2=2\\times10^{-6}\\,\\mathrm{sinc}^2(0.01f)\\text{ W/Hz}$$ Its first zeros are at $f=\\pm1/T=\\pm100$ Hz.<br>'
     +'<b>Solution — (c).</b> The overlap of $h(t)$ and $h(t+\\tau)$ has length $T-|\\tau|$ and height $1/T^2$. $$\\begin{aligned}R_h(\\tau)&=\\frac{T-|\\tau|}{T^2}=\\frac1T\\Lambda(\\tau/T),\\quad|\\tau|\\le T\\\\R_Y(\\tau)&=\\frac{N_0}{2T}\\Lambda(\\tau/T)=2\\times10^{-4}\\,\\Lambda\\Bigl(\\frac{\\tau}{0.01}\\Bigr)\\end{aligned}$$ Here $\\Lambda(x)=1-|x|$ for $|x|\\le1$ and $0$ elsewhere.<br>'
     +'<b>Solution — (d).</b> $$\\begin{aligned}E[Y^2]&=R_Y(0)=2\\times10^{-4}\\text{ W}\\\\R_Y(10\\text{ ms})&=2\\times10^{-4}\\Lambda(1)=0\\end{aligned}$$ Two windows $10$ ms apart do not overlap, so the two outputs are uncorrelated.<br>'
     +'<b>Check.</b> Integrate the spectrum with $x=0.01f$ and $df=100\\,dx$. By Parseval, $\\int\\mathrm{sinc}^2(x)dx=\\int\\Pi^2(x)dx=1$, where $\\Pi$ is the unit rectangle. $$\\int S_Y(f)df=2\\times10^{-6}\\cdot100\\cdot1=2\\times10^{-4}\\text{ W}$$',
  figSol: () => plot({xr:[-300,300], yr:[0,2.4], xl:'f\\;(\\text{Hz})', yl:'S_Y(f)\\;(10^{-6}\\,\\text{W/Hz})', xs:100, yt:[1],
      cs:[[f=>2, C.muted, '6 5'], [f=>{ const x=0.01*f; return x===0 ? 2 : 2*Math.pow(Math.sin(Math.PI*x)/(Math.PI*x),2); }, C.out]],
      draw:a=>{ a.note(290, 2.12, '\\tfrac{N_0}{2}', {tex:true, anchor:'end', color:C.muted, fs:15}); }}),
  err:'Common error: call the output power infinite because white noise has infinite power. The window passes only a band about $1/T$ wide.',
  teach:'Ask how $E[Y^2]$ changes when $T$ doubles. It halves: a longer average holds less noise.' },

/* ---- signal and noise through an LTI system ----------------------------- */
{ id:'D4-16', module:'M4', type:'ltisnr', src:'S1617 Final Q3',
  stem:'In a receiver, a random signal $m(t)$ and white noise $w(t)$ are added and pass an LTI system $H(f)$. The signal has $S_M(f)=5\\times10^{-3}$ W/Hz for $|f|<500$ Hz, $S_M(f)=1.2\\times10^{-3}$ W/Hz for $500<|f|<3000$ Hz, and $0$ elsewhere. The noise has $S_W(f)=2\\times10^{-8}$ W/Hz for all $f$. The system is $H(f)=0.5$ for $|f|<2000$ Hz and $0$ elsewhere. According to the information given above,',
  parts:['[8 pts] Find the power spectral density and the power of the signal at the output.',
         '[8 pts] Find the power spectral density and the power of the noise at the output.',
         '[5 pts] Find the output signal-to-noise ratio, in ordinary scale and in dB.',
         '[4 pts] The gain $0.5$ is changed to $5$. How does the output SNR change?'],
  sol:'<b>Given.</b> $S_M$ in two levels, $S_W=2\\times10^{-8}$ W/Hz, $H(f)=0.5$ on $|f|<2000$ Hz.<br>'
     +'<b>Find.</b> $P_s$, $P_n$ and the SNR at the output.<br>'
     +'<b>Method.</b> Each part passes the system on its own: $S_{out}=|H(f)|^2S_{in}$. Integrate each output spectrum for its power.<br>'
     +'<b>Solution — (a).</b> $|H|^2=0.25$ on $|f|<2000$ Hz, so the upper level is cut at $2000$ Hz. $$\\begin{aligned}S_{s}(f)&=\\begin{cases}1.25\\times10^{-3}, & |f|<500\\\\3\\times10^{-4}, & 500<|f|<2000\\\\0, & \\text{otherwise}\\end{cases}\\\\P_s&=1.25\\times10^{-3}\\cdot1000+3\\times10^{-4}\\cdot2\\cdot1500\\\\&=1.25+0.9=2.15\\text{ W}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> $$\\begin{aligned}S_{n}(f)&=0.25\\cdot2\\times10^{-8}=5\\times10^{-9}\\text{ W/Hz},\\quad|f|<2000\\\\P_n&=5\\times10^{-9}\\cdot4000=2\\times10^{-5}\\text{ W}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> $$\\begin{aligned}\\mathrm{SNR}&=\\frac{2.15}{2\\times10^{-5}}=107\\,500\\\\\\mathrm{SNR}_{\\mathrm{dB}}&=10\\log_{10}107\\,500=50.3\\text{ dB}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> Both powers grow by $(5/0.5)^2=100$. The ratio stays $107\\,500$, or $50.3$ dB. A gain cannot separate signal from noise.<br>'
     +'<b>Check.</b> Before the gain, the signal power inside $|f|<2000$ Hz is $5\\times10^{-3}\\cdot1000+1.2\\times10^{-3}\\cdot3000=8.6$ W, and $0.25\\cdot8.6=2.15$ W.',
  figSol: () => plot({xr:[-3500,3500], yr:[0,1.6], xl:'f\\;(\\text{Hz})', yl:'S_s(f)\\;(10^{-3}\\,\\text{W/Hz})', xs:1000, yt:[0.3],
      ar:[[f=>Math.abs(f)<500 ? 1.25 : (Math.abs(f)<2000 ? 0.3 : 0), -2000, 2000, C.dec.out]],
      cs:[[f=>Math.abs(f)<500 ? 1.25 : (Math.abs(f)<2000 ? 0.3 : 0), C.out],
          [f=>Math.abs(f)<2000 ? 1.4 : 0, C.h, '6 5']],
      draw:a=>{ a.note(2050, 1.43, '\\text{passband}', {tex:true, anchor:'start', color:C.h, fs:13});
                a.note(560, 1.0, 'S_s=1.25', {tex:true, anchor:'start', color:C.out, fs:13}); }}),
  err:'Common error: integrate the noise over all frequencies. Only the band $|f|<2000$ Hz reaches the output.',
  teach:'Ask whether a cut-off at $500$ Hz is better. It gives $P_s=1.25$ W and $P_n=5\\times10^{-6}$ W, so the SNR is $54.0$ dB, but the outer band of the signal is lost.' },

{ id:'D4-17', module:'M4', type:'ltisnr', src:'S1617 Final Q3',
  stem:'A random signal $m(t)$ with $S_M(f)=2\\times10^{-3}(1-|f|/3000)$ W/Hz for $|f|<3000$ Hz, and $0$ elsewhere, is added to white noise with $S_W(f)=5\\times10^{-9}$ W/Hz. The sum passes an LTI system $H(f)=2$ for $|f|<1500$ Hz and $0$ elsewhere. According to the information given above,',
  parts:['[8 pts] Find the power of the signal at the output.',
         '[8 pts] Find the power of the noise at the output.',
         '[5 pts] Find the output SNR in ordinary scale and in dB.',
         '[4 pts] The cut-off is moved to $3000$ Hz. Find the new SNR in dB, and say which cut-off is better.'],
  sol:'<b>Given.</b> A triangular $S_M$ of height $2\\times10^{-3}$ W/Hz and half-width $3000$ Hz, $S_W=5\\times10^{-9}$ W/Hz, $|H|^2=4$ on $|f|<1500$ Hz.<br>'
     +'<b>Find.</b> $P_s$, $P_n$ and the SNR, for two cut-offs.<br>'
     +'<b>Method.</b> Multiply each input spectrum by $|H|^2=4$ inside the passband and integrate. The triangle is even, so integrate over $f>0$ and double.<br>'
     +'<b>Solution — (a).</b> $$\\begin{aligned}P_s&=2\\cdot4\\int_0^{1500}2\\times10^{-3}\\Bigl(1-\\frac{f}{3000}\\Bigr)df\\\\&=1.6\\times10^{-2}\\Bigl[f-\\frac{f^2}{6000}\\Bigr]_0^{1500}\\\\&=1.6\\times10^{-2}(1500-375)=18\\text{ W}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> $$P_n=4\\cdot5\\times10^{-9}\\cdot3000=6\\times10^{-5}\\text{ W}$$<br>'
     +'<b>Solution — (c).</b> $$\\begin{aligned}\\mathrm{SNR}&=\\frac{18}{6\\times10^{-5}}=3\\times10^{5}\\\\\\mathrm{SNR}_{\\mathrm{dB}}&=10\\log_{10}(3\\times10^5)=54.8\\text{ dB}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> The whole triangle now passes. $$\\begin{aligned}P_s&=1.6\\times10^{-2}\\Bigl[f-\\frac{f^2}{6000}\\Bigr]_0^{3000}=1.6\\times10^{-2}\\cdot1500=24\\text{ W}\\\\P_n&=4\\cdot5\\times10^{-9}\\cdot6000=1.2\\times10^{-4}\\text{ W}\\\\\\mathrm{SNR}&=2\\times10^5,\\ \\text{or }53.0\\text{ dB}\\end{aligned}$$ The $1500$ Hz cut-off is better by $1.8$ dB. The outer band doubles the noise but adds only a third more signal.<br>'
     +'<b>Check.</b> The area of the whole triangle is $\\tfrac12\\cdot6000\\cdot2\\times10^{-3}=6$ W, and $4\\cdot6=24$ W as in (d).',
  figSol: () => plot({xr:[-3600,3600], yr:[0,9.4], xl:'f\\;(\\text{Hz})', yl:'S_s(f)\\;(10^{-3}\\,\\text{W/Hz})', xs:1000, yt:[4,6],
      ar:[[f=>8*(1-Math.abs(f)/3000), -1500, 1500, C.dec.out]],
      cs:[[f=>Math.abs(f)<1500 ? 8*(1-Math.abs(f)/3000) : 0, C.out],
          [f=>Math.abs(f)<3000 ? 2*(1-Math.abs(f)/3000) : 0, C.in, '6 5']],
      draw:a=>{ a.vline(-1500, {color:C.h, dash:'5 4'}); a.vline(1500, {color:C.h, dash:'5 4'});
                a.note(1650, 7.2, '|f|=1500', {tex:true, anchor:'start', color:C.h, fs:13}); }}),
  err:'Common error: assume a wider filter always helps because it passes more signal. Here it passes twice the noise for a third more signal.',
  teach:'Ask what happens as the cut-off shrinks toward $0$. The SNR rises toward $2\\times10^{-3}/(5\\times10^{-9})=4\\times10^5$, or $56.0$ dB, but the signal itself is lost. A cut-off is set by the signal band first.' },

{ id:'D4-18', module:'M4', type:'ltisnr', src:'S1617 Final Q3',
  stem:'A random signal $m(t)$ with $S_M(f)=4\\times10^{-4}$ W/Hz for $|f|<800$ Hz, and $0$ elsewhere, is added to white noise with $S_W(f)=5\\times10^{-8}$ W/Hz. The sum passes the first-order lowpass filter $H(f)=1/(1+jf/1600)$. According to the information given above,',
  parts:['[5 pts] Find $|H(f)|^2$.',
         '[8 pts] Find the power of the signal at the output.',
         '[7 pts] Find the power of the noise at the output.',
         '[5 pts] Find the output SNR in ordinary scale and in dB.'],
  sol:'<b>Given.</b> $S_M=4\\times10^{-4}$ W/Hz on $|f|<800$ Hz, $S_W=5\\times10^{-8}$ W/Hz, $H(f)=1/(1+jf/f_0)$ with $f_0=1600$ Hz.<br>'
     +'<b>Find.</b> $|H|^2$, $P_s$, $P_n$ and the SNR.<br>'
     +'<b>Method.</b> Use $S_{out}=|H|^2S_{in}$ for each part. Both integrals use the antiderivative $\\int\\frac{df}{1+(f/f_0)^2}=f_0\\arctan(f/f_0)$.<br>'
     +'<b>Solution — (a).</b> $$|H(f)|^2=\\frac{1}{1+(f/1600)^2}$$<br>'
     +'<b>Solution — (b).</b> $$\\begin{aligned}P_s&=\\int_{-800}^{800}\\frac{4\\times10^{-4}}{1+(f/1600)^2}df\\\\&=4\\times10^{-4}\\cdot1600\\Bigl[\\arctan\\frac{f}{1600}\\Bigr]_{-800}^{800}\\\\&=0.64\\cdot2\\arctan(0.5)=1.28\\cdot0.4636=0.593\\text{ W}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The noise is white, so it passes at every frequency. $$\\begin{aligned}P_n&=\\int_{-\\infty}^{\\infty}\\frac{5\\times10^{-8}}{1+(f/1600)^2}df\\\\&=5\\times10^{-8}\\cdot1600\\Bigl[\\arctan\\frac{f}{1600}\\Bigr]_{-\\infty}^{\\infty}\\\\&=8\\times10^{-5}\\cdot\\pi=2.51\\times10^{-4}\\text{ W}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> $$\\begin{aligned}\\mathrm{SNR}&=\\frac{0.593}{2.51\\times10^{-4}}=2361\\\\\\mathrm{SNR}_{\\mathrm{dB}}&=10\\log_{10}2361=33.7\\text{ dB}\\end{aligned}$$<br>'
     +'<b>Check.</b> The noise bandwidth of this filter is $B_{neq}=\\tfrac\\pi2 f_0=2513$ Hz, and $P_n=N_0B_{neq}=10^{-7}\\cdot2513=2.51\\times10^{-4}$ W.',
  figSol: () => plot({xr:[-6400,6400], yr:[0,1.25], xl:'f\\;(\\text{Hz})', yl:'|H(f)|^2', xs:1600, yt:[0.5],
      ar:[[f=>1/(1+f*f/2.56e6), -800, 800, C.dec.out]],
      cs:[[f=>1/(1+f*f/2.56e6), C.h]],
      draw:a=>{ a.note(950, 0.95, '\\text{signal band}', {tex:true, anchor:'start', color:C.out, fs:13});
                a.note(1750, 0.55, '|H|^2=\\tfrac12\\ \\text{at}\\ 1600', {tex:true, anchor:'start', color:C.h, fs:13}); }}),
  err:'Common error: integrate the noise only over $|f|<800$ Hz. The filter has no sharp edge, so the noise passes at every frequency.',
  teach:'Ask what an ideal lowpass filter at $800$ Hz would give. The signal power rises to $0.64$ W and the noise falls to $8\\times10^{-5}$ W, so the SNR rises to $39.0$ dB.' },

/* ---- samples of a Gaussian process -------------------------------------- */
{ id:'D4-19', module:'M4', type:'gproc', src:'PS P5.50',
  stem:'A zero-mean WSS Gaussian process $X(t)$ has the autocorrelation $R_X(\\tau)=8\\,\\mathrm{sinc}(4000\\tau)$, where $\\mathrm{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. According to the information given above,',
  parts:['[6 pts] Find the power, the power spectral density and the bandwidth of $X(t)$.',
         '[7 pts] $X(t)$ passes an ideal lowpass filter of gain $1$ and cut-off $1$ kHz. Find the output power spectral density, power and autocorrelation.',
         '[5 pts] Find the probability density functions of $X(0)$ and of $X(0.25\\text{ ms})$.',
         '[7 pts] Are $X(0)$ and $X(0.25\\text{ ms})$ independent? Are $X(0)$ and $X(0.375\\text{ ms})$ independent? Justify your answers.'],
  sol:'<b>Given.</b> $m_X=0$, $R_X(\\tau)=8\\,\\mathrm{sinc}(4000\\tau)$, and $X(t)$ is Gaussian.<br>'
     +'<b>Find.</b> $P_X$, $S_X(f)$, the bandwidth, the filter output, two densities and two independence tests.<br>'
     +'<b>Method.</b> The power is $R_X(0)$ and the spectrum is $\\mathcal F[R_X]$. Samples of a Gaussian process are jointly Gaussian, so zero covariance means independence.<br>'
     +'<b>Solution — (a).</b> Use $\\mathcal F[\\mathrm{sinc}(W\\tau)]=\\tfrac1W\\Pi(f/W)$, where $\\Pi(x)=1$ for $|x|\\le\\tfrac12$ and $0$ elsewhere. $$\\begin{aligned}P_X&=R_X(0)=8\\text{ W}\\\\S_X(f)&=\\frac{8}{4000}\\Pi\\Bigl(\\frac{f}{4000}\\Bigr)=2\\times10^{-3}\\text{ W/Hz},\\quad|f|\\le2000\\text{ Hz}\\end{aligned}$$ The spectrum stops at $2000$ Hz, so the bandwidth is $2$ kHz.<br>'
     +'<b>Solution — (b).</b> The filter keeps $|f|\\le1000$ Hz. $$\\begin{aligned}S_Y(f)&=2\\times10^{-3}\\text{ W/Hz},\\quad|f|\\le1000\\text{ Hz}\\\\P_Y&=2\\times10^{-3}\\cdot2000=4\\text{ W}\\\\R_Y(\\tau)&=2\\times10^{-3}\\cdot2000\\,\\mathrm{sinc}(2000\\tau)=4\\,\\mathrm{sinc}(2000\\tau)\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The process is WSS, so every sample has mean $0$ and variance $R_X(0)-m_X^2=8$. $$f_{X(0)}(x)=f_{X(0.25\\text{ ms})}(x)=\\frac{1}{\\sqrt{16\\pi}}\\,e^{-x^2/16}$$<br>'
     +'<b>Solution — (d).</b> The covariance of $X(0)$ and $X(t_0)$ is $R_X(t_0)$, since the mean is zero. $$\\begin{aligned}R_X(0.25\\text{ ms})&=8\\,\\mathrm{sinc}(1)=0\\\\R_X(0.375\\text{ ms})&=8\\,\\mathrm{sinc}(1.5)=8\\cdot\\frac{\\sin1.5\\pi}{1.5\\pi}=-\\frac{16}{3\\pi}=-1.70\\end{aligned}$$ The first pair is uncorrelated and jointly Gaussian, so it is independent. The second pair has covariance $-1.70$, so it is not independent.<br>'
     +'<b>Check.</b> The area of the spectrum is $2\\times10^{-3}\\cdot4000=8$ W $=R_X(0)$. The smallest $t_0$ with independent samples is $1/4000$ s, the first zero of the sinc.',
  figSol: () => plot({xr:[-1.2,1.2], yr:[-3.4,9], xl:'\\tau\\;(\\text{ms})', yl:'R_X(\\tau)', xs:0.25, yt:[-2,4],
      hl:[[0]],
      cs:[[t=>{ const x=4*t; return x===0 ? 8 : 8*Math.sin(Math.PI*x)/(Math.PI*x); }, C.in]],
      draw:a=>{ a.point(0.25, 0, {color:C.out, r:5}); a.point(0.375, -16/(3*Math.PI), {color:C.err, r:5});
                a.note(0.3, 1.2, '\\text{independent}', {tex:true, anchor:'start', color:C.out, fs:13});
                a.note(0.42, -2.7, '-1.70', {tex:true, anchor:'start', color:C.err, fs:13}); }}),
  err:'Common error: call $X(0)$ and $X(0.375\\text{ ms})$ independent because the sinc is small there. Independence needs a covariance of exactly zero.',
  teach:'Ask for every $t_0$ that gives independent samples. They are the nonzero multiples of $0.25$ ms.' },

/* ---- filtered white noise and the noise bandwidth ----------------------- */
{ id:'D4-20', module:'M4', type:'bneq', src:'PS P5.47',
  stem:'White noise $X(t)$ with power spectral density $N_0/2=10^{-6}$ W/Hz passes an LTI system with impulse response $h(t)=e^{-at}u(t)$, where $a=1000$ s$^{-1}$. Call the output $Y(t)$. According to the information given above,',
  parts:['[6 pts] Find $H(f)$ and $|H(f)|^2$.',
         '[7 pts] Find the power spectral density and the power of $Y(t)$.',
         '[6 pts] Find the noise-equivalent bandwidth $B_{neq}$ of the system.',
         '[6 pts] Find the output autocorrelation $R_Y(\\tau)$.'],
  sol:'<b>Given.</b> $S_X=N_0/2=10^{-6}$ W/Hz and $h(t)=e^{-1000t}u(t)$.<br>'
     +'<b>Find.</b> $H(f)$, $S_Y(f)$, $P_Y$, $B_{neq}$ and $R_Y(\\tau)$.<br>'
     +'<b>Method.</b> For a white input, $S_Y=\\tfrac{N_0}2|H|^2$ and $R_Y(\\tau)=\\tfrac{N_0}2\\int h(t)h(t+\\tau)dt$.<br>'
     +'<b>Solution — (a).</b> $$\\begin{aligned}H(f)&=\\int_0^\\infty e^{-at}e^{-j2\\pi ft}dt=\\frac{1}{a+j2\\pi f}\\\\|H(f)|^2&=\\frac{1}{a^2+4\\pi^2f^2}\\end{aligned}$$ At $f=0$, $|H(0)|=1/a=10^{-3}$.<br>'
     +'<b>Solution — (b).</b> Use $\\int\\frac{df}{a^2+4\\pi^2f^2}=\\frac{1}{2\\pi a}\\arctan\\frac{2\\pi f}{a}$. $$\\begin{aligned}S_Y(f)&=\\frac{10^{-6}}{10^{6}+4\\pi^2f^2}\\text{ W/Hz}\\\\P_Y&=10^{-6}\\cdot\\frac{1}{2\\pi a}\\Bigl[\\arctan\\frac{2\\pi f}{a}\\Bigr]_{-\\infty}^{\\infty}\\\\&=10^{-6}\\cdot\\frac{\\pi}{2\\pi a}=\\frac{10^{-6}}{2000}=5\\times10^{-10}\\text{ W}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The integral of $|H|^2$ is $1/(2a)$ from (b). $$\\begin{aligned}B_{neq}&=\\frac{\\int|H(f)|^2df}{2|H(0)|^2}=\\frac{1/(2a)}{2/a^2}\\\\&=\\frac a4=250\\text{ Hz}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> For $\\tau\\ge0$ the overlap starts at $t=0$. $$\\begin{aligned}\\int_0^\\infty e^{-at}e^{-a(t+\\tau)}dt&=e^{-a\\tau}\\Bigl[-\\frac{e^{-2at}}{2a}\\Bigr]_0^\\infty=\\frac{e^{-a\\tau}}{2a}\\\\R_Y(\\tau)&=\\frac{N_0}{2}\\cdot\\frac{e^{-a|\\tau|}}{2a}=5\\times10^{-10}e^{-1000|\\tau|}\\end{aligned}$$ $R_Y$ is even, so $|\\tau|$ covers $\\tau<0$.<br>'
     +'<b>Check.</b> $R_Y(0)=5\\times10^{-10}$ W $=P_Y$. Also $N_0B_{neq}|H(0)|^2=2\\times10^{-6}\\cdot250\\cdot10^{-6}=5\\times10^{-10}$ W.',
  figSol: () => plot({xr:[-1500,1500], yr:[0,1.3], xl:'f\\;(\\text{Hz})', yl:'|H(f)|^2/|H(0)|^2', xs:250, yt:[0.5],
      ar:[[f=>1/(1+Math.pow(2*Math.PI*f/1000,2)), -1500, 1500, C.dec.out]],
      cs:[[f=>1/(1+Math.pow(2*Math.PI*f/1000,2)), C.out], [f=>Math.abs(f)<=250 ? 1 : 0, C.mid, '6 5']],
      draw:a=>{ a.note(300, 1.1, 'B_{neq}=250\\ \\text{Hz}', {tex:true, anchor:'start', color:C.mid, fs:14}); }}),
  err:'Common error: take $B_{neq}$ as the $3$ dB bandwidth $a/(2\\pi)=159$ Hz. The noise bandwidth is wider, $a/4=250$ Hz.',
  teach:'The dashed rectangle and the curve enclose equal areas. Ask why the rectangle is wider than the $3$ dB bandwidth.' },

/* ---- noise through a bandpass filter ----------------------------------- */
{ id:'D4-21', module:'M4', type:'bpfpsd', src:'S1617 MT2 Q4',
  stem:'Let $n(t)$ be white noise with power spectral density $S_n(f)=4\\times10^{-9}$ W/Hz. It passes an ideal bandpass filter with centre frequency $20$ MHz and bandwidth $2$ MHz. Take $f_c=20$ MHz for the in-phase and quadrature parts of the output. According to the information given above,',
  parts:['[10 pts] Find the power of the noise at the filter output.',
         '[10 pts] Sketch the power spectral density of the in-phase and quadrature components.',
         '[5 pts] Find the powers of the in-phase and quadrature components.'],
  sol:'<b>Given.</b> $S_n=4\\times10^{-9}$ W/Hz, passband $19$–$21$ MHz, $f_c=20$ MHz, $W=1$ MHz.<br>'
     +'<b>Find.</b> $P_n$, $S_{n_I}(f)=S_{n_Q}(f)$, and $P_{n_I}=P_{n_Q}$.<br>'
     +'<b>Method.</b> The output spectrum is $S_n$ on the two passbands. For the in-phase and quadrature parts, $S_{n_I}(f)=S_n(f-f_c)+S_n(f+f_c)$ for $|f|<W$.<br>'
     +'<b>Solution — (a).</b> Count both the positive and the negative band. $$P_n=2\\cdot4\\times10^{-9}\\cdot2\\times10^{6}=0.016\\text{ W}$$<br>'
     +'<b>Solution — (b).</b> The positive band shifts down by $f_c$ and the negative band shifts up by $f_c$. Both land on $|f|<1$ MHz. $$S_{n_I}(f)=S_{n_Q}(f)=4\\times10^{-9}+4\\times10^{-9}=8\\times10^{-9}\\text{ W/Hz},\\quad|f|<1\\text{ MHz}$$ It is $0$ elsewhere.<br>'
     +'<b>Solution — (c).</b> $$P_{n_I}=P_{n_Q}=8\\times10^{-9}\\cdot2\\times10^{6}=0.016\\text{ W}$$<br>'
     +'<b>Check.</b> Each part carries the full noise power, $P_{n_I}=P_{n_Q}=P_n$.',
  figSol: () => plot({xr:[-25,25], yr:[0,10.4], xl:'f\\;(\\text{MHz})', yl:'S(f)\\;(10^{-9}\\,\\text{W/Hz})', xs:5, yt:[],
      ar:[[f=>Math.abs(f)<1 ? 8 : 0, -1, 1, C.dec.mid]],
      cs:[[f=>(Math.abs(f)>19 && Math.abs(f)<21) ? 4 : 0, C.out], [f=>Math.abs(f)<1 ? 8 : 0, C.mid]],
      draw:a=>{ a.note(1.6, 8.6, 'S_{n_I}=S_{n_Q}=8', {tex:true, anchor:'start', color:C.mid, fs:14});
                a.note(20, 5.1, 'S_n=4', {tex:true, color:C.out, fs:14}); a.note(-20, 5.1, 'S_n=4', {tex:true, color:C.out, fs:14}); }}),
  err:'Common error: halve the power of each part, $P_{n_I}=P_n/2$. Each part carries the full power $P_n$.',
  teach:'Ask what the in-phase spectrum would be for $f_c=19$ MHz. It is $4\\times10^{-9}$ W/Hz on $|f|<2$ MHz, with the same power.' },

{ id:'D4-22', module:'M4', type:'bpfpsd', src:'S1617 MT2 Q4',
  stem:'Let $n(t)$ be a noise process with power spectral density $S_n(f)=1.5\\times10^{-15}|f|$ W/Hz. It passes an ideal bandpass filter with centre frequency $10$ MHz and bandwidth $2$ MHz. Take $f_c=10$ MHz for the in-phase and quadrature parts of the output. According to the information given above,',
  parts:['[10 pts] Find the power of the noise at the filter output.',
         '[10 pts] Sketch the power spectral density of the in-phase and quadrature components.',
         '[5 pts] Find the powers of the in-phase and quadrature components.'],
  sol:'<b>Given.</b> $S_n(f)=1.5\\times10^{-15}|f|$ W/Hz, passband $9$–$11$ MHz, $f_c=10$ MHz, $W=1$ MHz.<br>'
     +'<b>Find.</b> $P_n$, $S_{n_I}(f)$ and $P_{n_I}$.<br>'
     +'<b>Method.</b> Integrate $S_n$ over both passbands. Then add the two shifted bands on $|f|<W$.<br>'
     +'<b>Solution — (a).</b> The spectrum is even, so integrate over the positive band and double. $$\\begin{aligned}P_n&=2\\int_{9\\times10^6}^{11\\times10^6}1.5\\times10^{-15}f\\,df=1.5\\times10^{-15}\\bigl[f^2\\bigr]_{9\\times10^6}^{11\\times10^6}\\\\&=1.5\\times10^{-15}(121-81)\\times10^{12}=0.06\\text{ W}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> For $|f|<1$ MHz, the positive band gives $S_n(f+f_c)$ and the negative band gives $S_n(f-f_c)$. $$\\begin{aligned}S_n(f+f_c)&=1.5\\times10^{-15}(10^7+f)\\\\S_n(f-f_c)&=1.5\\times10^{-15}|f-10^7|=1.5\\times10^{-15}(10^7-f)\\\\S_{n_I}(f)&=1.5\\times10^{-15}\\cdot2\\times10^{7}=3\\times10^{-8}\\text{ W/Hz},\\quad|f|<1\\text{ MHz}\\end{aligned}$$ The rising and the falling slope cancel, so the result is flat. $S_{n_Q}=S_{n_I}$.<br>'
     +'<b>Solution — (c).</b> $$P_{n_I}=P_{n_Q}=3\\times10^{-8}\\cdot2\\times10^{6}=0.06\\text{ W}$$<br>'
     +'<b>Check.</b> $P_{n_I}=P_n=0.06$ W. The output spectrum runs from $1.35\\times10^{-8}$ to $1.65\\times10^{-8}$ W/Hz, so its mean level $1.5\\times10^{-8}$ times $4$ MHz also gives $0.06$ W.',
  figSol: () => plot({xr:[-14,14], yr:[0,3.9], xl:'f\\;(\\text{MHz})', yl:'S(f)\\;(10^{-8}\\,\\text{W/Hz})', xs:2, yt:[1,2],
      ar:[[f=>Math.abs(f)<1 ? 3 : 0, -1, 1, C.dec.mid]],
      cs:[[f=>0.15*Math.abs(f), C.in, '6 5'],
          [f=>(Math.abs(f)>9 && Math.abs(f)<11) ? 0.15*Math.abs(f) : 0, C.out],
          [f=>Math.abs(f)<1 ? 3 : 0, C.mid]],
      draw:a=>{ a.note(1.4, 3.3, 'S_{n_I}=S_{n_Q}=3', {tex:true, anchor:'start', color:C.mid, fs:14});
                a.note(-12.2, 2.3, 'S_n', {tex:true, anchor:'middle', color:C.in, fs:14}); }}),
  err:'Common error: draw $S_{n_I}$ as a slope copied from one band. The two shifted bands slope in opposite directions and add to a constant.',
  teach:'Ask when $S_{n_I}$ is flat. It is flat when $S_n$ inside the band is a constant plus a part that is odd about $f_c$, as here. D4-23 shows a case that fails.' },

{ id:'D4-23', module:'M4', type:'bpfpsd', src:'S1617 MT2 Q4',
  stem:'Let $n(t)$ be a noise process with $S_n(f)=3\\times10^{-9}$ W/Hz for $|f|\\le59$ MHz, $S_n(f)=10^{-9}$ W/Hz for $59<|f|\\le100$ MHz, and $0$ elsewhere. It passes an ideal bandpass filter with centre frequency $60$ MHz and bandwidth $6$ MHz. Take $f_c=60$ MHz for the in-phase and quadrature parts. According to the information given above,',
  parts:['[10 pts] Find the power of the noise at the filter output.',
         '[10 pts] Sketch the power spectral density of the in-phase and quadrature components.',
         '[5 pts] Find the powers of the in-phase and quadrature components.'],
  sol:'<b>Given.</b> A step in $S_n$ at $59$ MHz, passband $57$–$63$ MHz, $f_c=60$ MHz, $W=3$ MHz.<br>'
     +'<b>Find.</b> $P_n$, $S_{n_I}(f)$ and $P_{n_I}$.<br>'
     +'<b>Method.</b> Split each band at the step. Then add the two shifted bands piece by piece on $|f|<W$.<br>'
     +'<b>Solution — (a).</b> The positive band holds $2$ MHz at $3\\times10^{-9}$ and $4$ MHz at $10^{-9}$ W/Hz. $$\\begin{aligned}P_n&=2\\bigl(3\\times10^{-9}\\cdot2\\times10^{6}+10^{-9}\\cdot4\\times10^{6}\\bigr)\\\\&=2(6+4)\\times10^{-3}=0.02\\text{ W}\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> The positive band shifted down, $S_n(f+f_c)$, is $3\\times10^{-9}$ on $-3<f<-1$ MHz and $10^{-9}$ on $-1<f<3$ MHz. The negative band shifted up is its mirror image. $$S_{n_I}(f)=\\begin{cases}3\\times10^{-9}+10^{-9}=4\\times10^{-9}, & 1<|f|<3\\text{ MHz}\\\\10^{-9}+10^{-9}=2\\times10^{-9}, & |f|<1\\text{ MHz}\\end{cases}$$ It is $0$ elsewhere, and $S_{n_Q}=S_{n_I}$. This spectrum is not flat.<br>'
     +'<b>Solution — (c).</b> $$\\begin{aligned}P_{n_I}&=4\\times10^{-9}\\cdot4\\times10^{6}+2\\times10^{-9}\\cdot2\\times10^{6}\\\\&=1.6\\times10^{-2}+4\\times10^{-3}=0.02\\text{ W}=P_{n_Q}\\end{aligned}$$<br>'
     +'<b>Check.</b> $P_{n_I}=P_n=0.02$ W, as it must be for every bandpass noise.',
  figSol: () => plot({xr:[-4,4], yr:[0,5.2], xl:'f\\;(\\text{MHz})', yl:'S(f)\\;(10^{-9}\\,\\text{W/Hz})', xs:1, yt:[3,4],
      ar:[[f=>Math.abs(f)<1 ? 2 : (Math.abs(f)<3 ? 4 : 0), -3, 3, C.dec.mid]],
      cs:[[f=>Math.abs(f)<1 ? 2 : (Math.abs(f)<3 ? 4 : 0), C.mid],
          [f=>(f>-3 && f<-1) ? 3 : ((f>=-1 && f<3) ? 1 : 0), C.out, '6 5']],
      draw:a=>{ a.note(1.2, 4.25, 'S_{n_I}=S_{n_Q}', {tex:true, anchor:'start', color:C.mid, fs:14});
                a.note(-0.95, 1.15, 'S_n(f+f_c)', {tex:true, anchor:'start', color:C.out, fs:13}); }}),
  err:'Common error: assume $S_{n_I}$ is always flat. It is flat only when $S_n$ inside the band is a constant plus a part that is odd about $f_c$.',
  teach:'Ask the class to repeat (b) with $f_c=59$ MHz. The parts then spread over $|f|<4$ MHz and are still not flat, but each still carries $0.02$ W.' },

/* ---- a bandpass filter on a shaped spectrum ----------------------------- */
{ id:'D4-24', module:'M4', type:'bpfA', src:'S1718 MT2 Q4',
  stem:'Let $X(t)$ be a random process with the triangular power spectral density $S_X(f)=A(1-|f|/f_1)$ for $|f|\\le f_1$ and $0$ elsewhere, where $f_1=2$ MHz. The process passes an ideal bandpass filter with centre frequency $1.5$ MHz and bandwidth $200$ kHz. According to the information given above,',
  parts:['[10 pts] Sketch the power spectral density of the output process.',
         '[6 pts] Find the output power in terms of $A$.',
         '[5 pts] The output power is $20$ W. Find $A$.',
         '[4 pts] Find the power of $X(t)$, and the fraction that reaches the output.'],
  sol:'<b>Given.</b> A triangle of height $A$ and half-width $2$ MHz, passband $1.4$–$1.6$ MHz.<br>'
     +'<b>Find.</b> $S_Y(f)$, $P_Y$ in terms of $A$, the value of $A$, and $P_X$.<br>'
     +'<b>Method.</b> The filter keeps $S_X$ on the two passbands. Inside each band $S_X$ is a straight line, so each piece is a trapezoid.<br>'
     +'<b>Solution — (a).</b> Evaluate $S_X$ at the two band edges. $$\\begin{aligned}S_X(1.4\\text{ MHz})&=A(1-0.7)=0.3A\\\\S_X(1.6\\text{ MHz})&=A(1-0.8)=0.2A\\end{aligned}$$ The output is a trapezoid from $0.3A$ down to $0.2A$ on $1.4<|f|<1.6$ MHz. The negative side is its mirror image, and $S_Y=0$ elsewhere.<br>'
     +'<b>Solution — (b).</b> Each trapezoid has area $\\tfrac12(0.3A+0.2A)\\cdot2\\times10^5$. $$P_Y=2\\cdot0.25A\\cdot2\\times10^{5}=10^{5}A$$<br>'
     +'<b>Solution — (c).</b> $$10^{5}A=20\\ \\Rightarrow\\ A=2\\times10^{-4}\\text{ W/Hz}$$<br>'
     +'<b>Solution — (d).</b> The area of the whole triangle is half the base times the height. $$\\begin{aligned}P_X&=\\tfrac12\\cdot4\\times10^{6}\\cdot A=2\\times10^{6}\\cdot2\\times10^{-4}=400\\text{ W}\\\\\\frac{P_Y}{P_X}&=\\frac{20}{400}=0.05\\end{aligned}$$<br>'
     +'<b>Check.</b> Integrate one band directly. $$\\begin{aligned}\\int_{1.4\\times10^6}^{1.6\\times10^6}A\\Bigl(1-\\frac{f}{2\\times10^6}\\Bigr)df&=A\\Bigl[f-\\frac{f^2}{4\\times10^6}\\Bigr]_{1.4\\times10^6}^{1.6\\times10^6}\\\\&=A(2\\times10^5-1.5\\times10^5)=5\\times10^4A\\end{aligned}$$ Two bands give $10^5A$.',
  figSol: () => plot({xr:[-2.5,2.5], yr:[0,1.25], xl:'f\\;(\\text{MHz})', yl:'S(f)/A', xs:0.5, yt:[0.2,0.3,1],
      ar:[[f=>1-Math.abs(f)/2, 1.4, 1.6, C.dec.out], [f=>1-Math.abs(f)/2, -1.6, -1.4, C.dec.out]],
      cs:[[f=>Math.abs(f)<=2 ? 1-Math.abs(f)/2 : 0, C.in, '6 5'],
          [f=>(Math.abs(f)>1.4 && Math.abs(f)<1.6) ? 1-Math.abs(f)/2 : 0, C.out]],
      draw:a=>{ a.note(1.5, 0.45, 'S_Y', {tex:true, color:C.out, fs:14}); a.note(-1.5, 0.45, 'S_Y', {tex:true, color:C.out, fs:14});
                a.note(0.3, 1.08, 'S_X', {tex:true, anchor:'start', color:C.in, fs:14}); }}),
  err:'Common error: count only the positive band and get $A=4\\times10^{-4}$ W/Hz. The negative band carries half of the output power.',
  teach:'Ask for the output power if the filter is centred at $0.5$ MHz with the same bandwidth. The mean level is then $0.75A$, so $P_Y=3\\times10^5A$.' },

{ id:'D4-25', module:'M4', type:'bpfA', src:'S1718 MT2 Q4',
  stem:'Let $X(t)$ be a random process with power spectral density $S_X(f)=A$ for $|f|<1$ MHz, $S_X(f)=A/2$ for $1<|f|<2$ MHz, and $0$ elsewhere. The process passes an ideal bandpass filter with centre frequency $1$ MHz and bandwidth $400$ kHz. According to the information given above,',
  parts:['[10 pts] Sketch the power spectral density of the output process.',
         '[6 pts] Find the output power in terms of $A$.',
         '[5 pts] The output power is $30$ W. Find $A$.',
         '[4 pts] Find the power of $X(t)$, and the fraction that reaches the output.'],
  sol:'<b>Given.</b> A two-level $S_X$ with a step at $1$ MHz, passband $0.8$–$1.2$ MHz.<br>'
     +'<b>Find.</b> $S_Y(f)$, $P_Y$ in terms of $A$, the value of $A$, and $P_X$.<br>'
     +'<b>Method.</b> The passband straddles the step, so each band of the output has two levels. Add the rectangles.<br>'
     +'<b>Solution — (a).</b> $$S_Y(f)=\\begin{cases}A, & 0.8<|f|<1\\text{ MHz}\\\\A/2, & 1<|f|<1.2\\text{ MHz}\\\\0, & \\text{otherwise}\\end{cases}$$<br>'
     +'<b>Solution — (b).</b> Each band has two rectangles $200$ kHz wide. $$P_Y=2\\bigl(A\\cdot2\\times10^5+\\tfrac A2\\cdot2\\times10^5\\bigr)=2\\cdot3\\times10^5A=6\\times10^5A$$<br>'
     +'<b>Solution — (c).</b> $$6\\times10^5A=30\\ \\Rightarrow\\ A=5\\times10^{-5}\\text{ W/Hz}$$<br>'
     +'<b>Solution — (d).</b> $$\\begin{aligned}P_X&=2\\bigl(A\\cdot10^6+\\tfrac A2\\cdot10^6\\bigr)=3\\times10^6A=150\\text{ W}\\\\\\frac{P_Y}{P_X}&=\\frac{30}{150}=0.2\\end{aligned}$$<br>'
     +'<b>Check.</b> The mean level in the passband is $\\tfrac34A$, and $2\\cdot\\tfrac34A\\cdot4\\times10^5=6\\times10^5A$.',
  figSol: () => plot({xr:[-2.5,2.5], yr:[0,1.3], xl:'f\\;(\\text{MHz})', yl:'S(f)/A', xs:0.5, yt:[0.5],
      ar:[[f=>Math.abs(f)<1 ? 1 : 0.5, 0.8, 1.2, C.dec.out], [f=>Math.abs(f)<1 ? 1 : 0.5, -1.2, -0.8, C.dec.out]],
      cs:[[f=>Math.abs(f)<1 ? 1 : (Math.abs(f)<2 ? 0.5 : 0), C.in, '6 5'],
          [f=>(Math.abs(f)>0.8 && Math.abs(f)<1.2) ? (Math.abs(f)<1 ? 1 : 0.5) : 0, C.out]],
      draw:a=>{ a.note(0.15, 1.1, 'S_X', {tex:true, anchor:'start', color:C.in, fs:14}); a.note(1.45, 0.7, 'S_Y', {tex:true, anchor:'start', color:C.out, fs:14}); }}),
  err:'Common error: take the level $A$ over the whole passband and get $A=3.75\\times10^{-5}$ W/Hz. Half of each band sits on the lower level $A/2$.',
  teach:'Ask what the in-phase spectrum of this output would be for $f_c=1$ MHz. The two levels add to a flat $\\tfrac32A$ on $|f|<200$ kHz.' },

{ id:'D4-26', module:'M4', type:'bpfA', src:'S1718 MT2 Q4',
  stem:'Let $X(t)$ be a random process with the triangular power spectral density $S_X(f)=A(1-|f|/f_1)$ for $|f|\\le f_1$ and $0$ elsewhere, where $f_1=1.2$ MHz. The process passes an ideal bandpass filter with centre frequency $1.15$ MHz and bandwidth $200$ kHz. According to the information given above,',
  parts:['[10 pts] Sketch the power spectral density of the output process.',
         '[6 pts] Find the output power in terms of $A$.',
         '[5 pts] The output power is $15$ W. Find $A$.',
         '[4 pts] Find the power of $X(t)$, and the fraction that reaches the output.'],
  sol:'<b>Given.</b> A triangle of height $A$ and half-width $1.2$ MHz, passband $1.05$–$1.25$ MHz.<br>'
     +'<b>Find.</b> $S_Y(f)$, $P_Y$ in terms of $A$, the value of $A$, and $P_X$.<br>'
     +'<b>Method.</b> The passband runs past the end of the triangle. Only $1.05<|f|<1.2$ MHz carries power, so integrate there.<br>'
     +'<b>Solution — (a).</b> $S_X(1.05\\text{ MHz})=0.125A$ and $S_X(1.2\\text{ MHz})=0$. $$S_Y(f)=\\begin{cases}A(1-|f|/(1.2\\times10^6)), & 1.05<|f|<1.2\\text{ MHz}\\\\0, & \\text{otherwise}\\end{cases}$$ Each band is a small triangle from $0.125A$ down to $0$.<br>'
     +'<b>Solution — (b).</b> $$\\begin{aligned}P_Y&=2\\int_{1.05\\times10^6}^{1.2\\times10^6}A\\Bigl(1-\\frac{f}{1.2\\times10^6}\\Bigr)df=2A\\Bigl[f-\\frac{f^2}{2.4\\times10^6}\\Bigr]_{1.05\\times10^6}^{1.2\\times10^6}\\\\&=2A\\bigl(6\\times10^5-5.90625\\times10^5\\bigr)=2A\\cdot9375=18\\,750A\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> $$18\\,750A=15\\ \\Rightarrow\\ A=8\\times10^{-4}\\text{ W/Hz}$$<br>'
     +'<b>Solution — (d).</b> $$\\begin{aligned}P_X&=\\tfrac12\\cdot2.4\\times10^6\\cdot A=1.2\\times10^6\\cdot8\\times10^{-4}=960\\text{ W}\\\\\\frac{P_Y}{P_X}&=\\frac{15}{960}=0.0156\\end{aligned}$$<br>'
     +'<b>Check.</b> Each small triangle has area $\\tfrac12\\cdot1.5\\times10^5\\cdot0.125A=9375A$.',
  figSol: () => plot({xr:[-1.6,1.6], yr:[0,1.25], xl:'f\\;(\\text{MHz})', yl:'S(f)/A', xs:0.4, yt:[0.125],
      ar:[[f=>Math.max(0,1-Math.abs(f)/1.2), 1.05, 1.2, C.dec.out], [f=>Math.max(0,1-Math.abs(f)/1.2), -1.2, -1.05, C.dec.out]],
      cs:[[f=>Math.max(0,1-Math.abs(f)/1.2), C.in, '6 5'],
          [f=>(Math.abs(f)>1.05 && Math.abs(f)<1.2) ? 1-Math.abs(f)/1.2 : 0, C.out]],
      draw:a=>{ [-1.25,-1.05,1.05,1.25].forEach(v=>a.vline(v, {color:C.h, dash:'5 4'}));
                a.note(1.29, 0.4, '\\text{passband}', {tex:true, anchor:'start', color:C.h, fs:13});
                a.note(0.2, 1.05, 'S_X', {tex:true, anchor:'start', color:C.in, fs:14}); }}),
  err:'Common error: integrate $A(1-|f|/f_1)$ over the whole band $1.05$–$1.25$ MHz. Past $1.2$ MHz the formula turns negative, but $S_X$ is $0$ there.',
  teach:'Ask for the answer of the common error. It gives $16\\,667A$ and $A=9\\times10^{-4}$ W/Hz, which is $12.5\\,\\%$ too high.' },

/* ---- a sinusoid in white noise through a bandpass filter ---------------- */
{ id:'D4-27', module:'M4', type:'sinenoise', src:'S1718 Final Q3',
  stem:'Let $X(t)=2\\cos(2\\pi f_ct+\\Theta)+N(t)$ with $f_c=100$ kHz be applied to an ideal bandpass filter that passes $\\bigl||f|-f_c\\bigr|<2$ kHz. $\\Theta$ is uniform on $(0,2\\pi)$, and $N(t)$ is zero-mean white noise with $N_0/2=10^{-5}$ W/Hz. $\\Theta$ and $N(t)$ are independent. According to the information given above,',
  parts:['[7 pts] Obtain the autocorrelation function of $X(t)$.',
         '[6 pts] Sketch the power spectral density of $X(t)$.',
         '[6 pts] Sketch the power spectral density of the filter output.',
         '[6 pts] Determine the output signal-to-noise ratio, in ordinary scale and in dB.'],
  sol:'<b>Given.</b> $s(t)=2\\cos(2\\pi f_ct+\\Theta)$ with $f_c=100$ kHz, $N_0/2=10^{-5}$ W/Hz, passband $98$–$102$ kHz.<br>'
     +'<b>Find.</b> $R_X(\\tau)$, $S_X(f)$, the output spectrum and the output SNR.<br>'
     +'<b>Method.</b> The two parts are independent and $N(t)$ has zero mean, so the cross terms vanish and the autocorrelations add.<br>'
     +'<b>Solution — (a).</b> $$\\begin{aligned}R_X(\\tau)&=R_s(\\tau)+E[s(t+\\tau)]E[N(t)]+E[N(t+\\tau)]E[s(t)]+R_N(\\tau)\\\\&=R_s(\\tau)+0+0+R_N(\\tau)\\\\R_s(\\tau)&=\\frac{2^2}{2}\\cos(2\\pi f_c\\tau)=2\\cos(2\\pi\\cdot10^5\\tau)\\\\R_X(\\tau)&=2\\cos(2\\pi\\cdot10^5\\tau)+10^{-5}\\,\\delta(\\tau)\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> $$S_X(f)=\\delta(f-10^5)+\\delta(f+10^5)+10^{-5}\\text{ W/Hz}$$ Two impulses of weight $1$ sit on a flat floor at $10^{-5}$ W/Hz.<br>'
     +'<b>Solution — (c).</b> The filter keeps both impulses and the floor on $98<|f|<102$ kHz. The floor is $0$ elsewhere.<br>'
     +'<b>Solution — (d).</b> $$\\begin{aligned}P_s&=1+1=2\\text{ W}\\\\P_n&=2\\cdot10^{-5}\\cdot4\\times10^{3}=0.08\\text{ W}\\\\\\mathrm{SNR}&=\\frac{2}{0.08}=25,\\quad 10\\log_{10}25=14.0\\text{ dB}\\end{aligned}$$<br>'
     +'<b>Check.</b> $R_s(0)=2$ W is the power $2^2/2$ of the sinusoid, and the impulse weights add to $2$.',
  figSol: () => plot({xr:[-130,130], yr:[0,1.5], xl:'f\\;(\\text{kHz})', yl:'S_Y(f)', xs:50, yt:[],
      draw:a=>{ a.rect(-102, 0, -98, 0.22, {fill:C.dec.out, stroke:C.muted});
                a.rect(98, 0, 102, 0.22, {fill:C.dec.out, stroke:C.muted});
                a.impulse(-100, 1, {color:C.in}); a.impulse(100, 1, {color:C.in});
                a.note(5, 0.35, '\\tfrac{N_0}{2}=10^{-5}\\ \\text{on}\\ 98<|f|<102', {tex:true, anchor:'start', color:C.muted, fs:13}); }}),
  err:'Common error: count the noise in one band only and get $P_n=0.04$ W. The two-sided density $N_0/2$ covers both bands.',
  teach:'The figure is not to scale: the impulses carry power and the floor carries power per hertz.' },

{ id:'D4-28', module:'M4', type:'sinenoise', src:'S1718 Final Q3',
  stem:'Let $X(t)=0.5\\cos(2\\pi f_ct+\\Theta)+N(t)$ with $f_c=50$ kHz be applied to an ideal bandpass filter that passes $\\bigl||f|-f_c\\bigr|<10$ kHz. $\\Theta$ is uniform on $(0,2\\pi)$, and $N(t)$ is zero-mean white noise with $N_0/2=5\\times10^{-7}$ W/Hz, independent of $\\Theta$. According to the information given above,',
  parts:['[7 pts] Obtain the autocorrelation function of $X(t)$.',
         '[6 pts] Sketch the power spectral density of $X(t)$.',
         '[6 pts] Sketch the power spectral density of the filter output.',
         '[6 pts] Determine the output SNR in dB, and the SNR when the filter passes $\\bigl||f|-f_c\\bigr|<4$ kHz instead.'],
  sol:'<b>Given.</b> Amplitude $0.5$, $f_c=50$ kHz, $N_0/2=5\\times10^{-7}$ W/Hz, passband $40$–$60$ kHz.<br>'
     +'<b>Find.</b> $R_X(\\tau)$, $S_X(f)$, the output spectrum and the SNR for two bandwidths.<br>'
     +'<b>Method.</b> Independence and zero mean remove the cross terms. Only the noise power depends on the bandwidth.<br>'
     +'<b>Solution — (a).</b> $$\\begin{aligned}R_s(\\tau)&=\\frac{0.5^2}{2}\\cos(2\\pi f_c\\tau)=0.125\\cos(2\\pi\\cdot5\\times10^4\\tau)\\\\R_X(\\tau)&=0.125\\cos(10^5\\pi\\tau)+5\\times10^{-7}\\,\\delta(\\tau)\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> $$S_X(f)=0.0625\\,\\delta(f-5\\times10^4)+0.0625\\,\\delta(f+5\\times10^4)+5\\times10^{-7}$$<br>'
     +'<b>Solution — (c).</b> The output keeps both impulses and the floor $5\\times10^{-7}$ W/Hz on $40<|f|<60$ kHz.<br>'
     +'<b>Solution — (d).</b> $$\\begin{aligned}P_s&=0.0625+0.0625=0.125\\text{ W}\\\\P_n&=2\\cdot5\\times10^{-7}\\cdot2\\times10^4=0.02\\text{ W}\\\\\\mathrm{SNR}&=\\frac{0.125}{0.02}=6.25,\\ \\text{or }7.96\\text{ dB}\\end{aligned}$$ With $\\bigl||f|-f_c\\bigr|<4$ kHz each band is $8$ kHz wide: $$\\begin{aligned}P_n&=2\\cdot5\\times10^{-7}\\cdot8\\times10^3=8\\times10^{-3}\\text{ W}\\\\\\mathrm{SNR}&=15.625,\\ \\text{or }11.94\\text{ dB}\\end{aligned}$$<br>'
     +'<b>Check.</b> The bandwidth falls by $20/8=2.5$, which adds $10\\log_{10}2.5=3.98$ dB, and $7.96+3.98=11.94$ dB.',
  figSol: () => plot({xr:[-80,80], yr:[0,0.085], xl:'f\\;(\\text{kHz})', yl:'S_Y(f)', xs:20, yt:[],
      draw:a=>{ a.rect(-60, 0, -40, 0.012, {fill:C.dec.out, stroke:C.muted});
                a.rect(40, 0, 60, 0.012, {fill:C.dec.out, stroke:C.muted});
                a.impulse(-50, 0.0625, {color:C.in, label:false}); a.impulse(50, 0.0625, {color:C.in, label:false});
                a.note(-48, 0.068, '0.0625', {tex:true, anchor:'start', color:C.in, fs:13});
                a.note(52, 0.068, '0.0625', {tex:true, anchor:'start', color:C.in, fs:13});
                a.note(3, 0.02, '\\tfrac{N_0}{2}\\ \\text{on}\\ 40<|f|<60', {tex:true, anchor:'start', color:C.muted, fs:13}); }}),
  err:'Common error: take the signal power as $0.5^2=0.25$ W. A sinusoid of amplitude $a$ has power $a^2/2$.',
  teach:'Ask how narrow the filter can be. It must still pass $f_c$, so in principle very narrow, but a real oscillator drifts.' },

{ id:'D4-29', module:'M4', type:'sinenoise', src:'S1718 Final Q3',
  stem:'Let $X(t)=3\\cos(2\\pi f_ct+\\Theta)+N(t)$ with $f_c=20$ kHz be applied to an ideal bandpass filter that passes $\\bigl||f|-f_c\\bigr|<B$. $\\Theta$ is uniform on $(0,2\\pi)$, and $N(t)$ is zero-mean white noise with $N_0/2=2\\times10^{-6}$ W/Hz, independent of $\\Theta$. According to the information given above,',
  parts:['[6 pts] Obtain the autocorrelation function of $X(t)$.',
         '[6 pts] Sketch the power spectral density of $X(t)$.',
         '[7 pts] Determine the output SNR in dB for $B=1$ kHz.',
         '[6 pts] Find the half-width $B$ that gives an output SNR of $30$ dB.'],
  sol:'<b>Given.</b> Amplitude $3$, $f_c=20$ kHz, $N_0/2=2\\times10^{-6}$ W/Hz, passband $\\bigl||f|-f_c\\bigr|<B$.<br>'
     +'<b>Find.</b> $R_X(\\tau)$, $S_X(f)$, the SNR for $B=1$ kHz, and $B$ for $30$ dB.<br>'
     +'<b>Method.</b> The signal power does not depend on $B$. The noise power is $2\\cdot\\tfrac{N_0}2\\cdot2B$, so the SNR falls as $1/B$.<br>'
     +'<b>Solution — (a).</b> $$\\begin{aligned}R_s(\\tau)&=\\frac{3^2}{2}\\cos(2\\pi f_c\\tau)=4.5\\cos(4\\times10^4\\pi\\tau)\\\\R_X(\\tau)&=4.5\\cos(4\\times10^4\\pi\\tau)+2\\times10^{-6}\\,\\delta(\\tau)\\end{aligned}$$<br>'
     +'<b>Solution — (b).</b> $$S_X(f)=2.25\\,\\delta(f-2\\times10^4)+2.25\\,\\delta(f+2\\times10^4)+2\\times10^{-6}$$<br>'
     +'<b>Solution — (c).</b> $$\\begin{aligned}P_s&=4.5\\text{ W}\\\\P_n&=2\\cdot2\\times10^{-6}\\cdot2\\cdot10^3=8\\times10^{-3}\\text{ W}\\\\\\mathrm{SNR}&=\\frac{4.5}{8\\times10^{-3}}=562.5,\\ \\text{or }27.5\\text{ dB}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> $30$ dB is a ratio of $1000$. $$\\begin{aligned}\\frac{4.5}{8\\times10^{-6}B}&=1000\\\\B&=\\frac{4.5}{8\\times10^{-3}}=562.5\\text{ Hz}\\end{aligned}$$<br>'
     +'<b>Check.</b> Going from $B=1000$ to $562.5$ Hz adds $10\\log_{10}(1000/562.5)=2.5$ dB, and $27.5+2.5=30$ dB.',
  figSol: () => plot({xr:[100,3000], yr:[20,40], xl:'B\\;(\\text{Hz})', yl:'\\mathrm{SNR}\\;(\\text{dB})', xs:500, yt:[25,30,35],
      cs:[[b=>10*Math.log10(4.5/(8e-6*b)), C.out]],
      draw:a=>{ a.hline(30, {color:C.muted}); a.point(562.5, 30, {color:C.mid, r:5}); a.point(1000, 10*Math.log10(562.5), {color:C.out, r:5});
                a.note(640, 31.3, 'B=562.5', {tex:true, anchor:'start', color:C.mid, fs:14});
                a.note(1080, 23.2, '27.5\\ \\text{dB}', {tex:true, anchor:'start', color:C.out, fs:14}); }}),
  err:'Common error: use one band only in the noise power and get $B=1125$ Hz. Both the positive and the negative band carry $N_0/2$.',
  teach:'Each halving of $B$ adds $3$ dB. Ask for the SNR at $B=500$ Hz: it is $30.5$ dB.' },

/* ---- in-phase and quadrature parts of filtered white noise ------------- */
{ id:'D4-30', module:'M4', type:'bpfiq', src:'PS P5.58',
  stem:'White noise with power spectral density $N_0/2=10^{-8}$ W/Hz passes an ideal filter that passes $20\\le|f|\\le30$ kHz. The output is written $n(t)=n_I(t)\\cos2\\pi f_ct-n_Q(t)\\sin2\\pi f_ct$. According to the information given above,',
  parts:['[6 pts] Find the power of $n(t)$.',
         '[7 pts] Find and sketch $S_{n_I}(f)$ and $S_{n_Q}(f)$ for $f_c=25$ kHz.',
         '[7 pts] Find and sketch $S_{n_I}(f)$ and $S_{n_Q}(f)$ for $f_c=20$ kHz.',
         '[5 pts] Find the powers of $n_I(t)$ and $n_Q(t)$ in both cases.'],
  sol:'<b>Given.</b> $N_0/2=10^{-8}$ W/Hz, passband $20$–$30$ kHz, and two choices of $f_c$.<br>'
     +'<b>Find.</b> $P_n$, $S_{n_I}=S_{n_Q}$ for each $f_c$, and $P_{n_I}=P_{n_Q}$.<br>'
     +'<b>Method.</b> Shift the positive band down by $f_c$ and the negative band up by $f_c$, then add them.<br>'
     +'<b>Solution — (a).</b> $$P_n=2\\cdot10^{-8}\\cdot10^4=2\\times10^{-4}\\text{ W}$$<br>'
     +'<b>Solution — (b).</b> With $f_c=25$ kHz, the positive band lands on $-5<f<5$ kHz and so does the negative band. $$S_{n_I}(f)=S_{n_Q}(f)=2\\times10^{-8}\\text{ W/Hz},\\quad|f|<5\\text{ kHz}$$<br>'
     +'<b>Solution — (c).</b> With $f_c=20$ kHz, the positive band lands on $0<f<10$ kHz and the negative band on $-10<f<0$ kHz. They do not overlap. $$S_{n_I}(f)=S_{n_Q}(f)=10^{-8}\\text{ W/Hz},\\quad|f|<10\\text{ kHz}$$<br>'
     +'<b>Solution — (d).</b> $$\\begin{aligned}f_c=25\\text{ kHz}:&\\quad P_{n_I}=2\\times10^{-8}\\cdot10^4=2\\times10^{-4}\\text{ W}\\\\f_c=20\\text{ kHz}:&\\quad P_{n_I}=10^{-8}\\cdot2\\times10^4=2\\times10^{-4}\\text{ W}\\end{aligned}$$ $P_{n_Q}=P_{n_I}$ in both cases.<br>'
     +'<b>Check.</b> Both choices give $P_{n_I}=P_n$. The choice of $f_c$ changes the shape of the spectrum, not the power.',
  figSol: () => plot({xr:[-12,12], yr:[0,2.6], xl:'f\\;(\\text{kHz})', yl:'S_{n_I}(f)\\;(10^{-8}\\,\\text{W/Hz})', xs:5, yt:[],
      ar:[[f=>Math.abs(f)<5 ? 2 : 0, -5, 5, C.dec.mid]],
      cs:[[f=>Math.abs(f)<5 ? 2 : 0, C.mid], [f=>Math.abs(f)<10 ? 1 : 0, C.in, '6 5']],
      draw:a=>{ a.note(0.4, 2.3, 'f_c=25\\ \\text{kHz}:\\ 2', {tex:true, anchor:'start', color:C.mid, fs:14});
                a.note(7.5, 1.25, 'f_c=20\\ \\text{kHz}:\\ 1', {tex:true, color:C.in, fs:14}); }}),
  err:'Common error: for $f_c=20$ kHz, add the two shifted bands as if they overlapped and get $2\\times10^{-8}$ W/Hz on $|f|<10$ kHz. That doubles the power.',
  teach:'With $f_c$ at the band edge, $n(t)$ looks like a single-sideband signal. Ask how $n_I$ and $n_Q$ are related then.' },

]);

window.DRILL_M4 = [

{ id:'m4-drill', module:'M4', nav:'Module 5 · practice questions',
  title:'Module 5 — practice questions',
  objective:'Thirty open-ended questions with worked solutions, in the form they are asked in.',
  keywords:'practice questions module 5 probability random variable gaussian q function random process mean autocorrelation wide sense stationary power spectral density lti filter white noise bandpass noise in-phase quadrature noise equivalent bandwidth',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 5 · Practice D4-01 … D4-30'},
  {t:'title', text:'Practice questions'},
  {t:'small', html:'Work each question before opening its solution. Use these checks:<ul><li>Standardise a Gaussian with $\\sigma$, the square root of the variance.</li><li>Average over every random variable in the process, one at a time when they are independent.</li><li>A WSS process has a constant mean and an autocorrelation that depends on $\\tau$ alone.</li><li>White noise has the two-sided density $N_0/2$: integrate it over both the positive and the negative band.</li></ul>'},
  {t:'rule', short:true},
  {t:'drill', module:'M4'}
]}

];
})();
