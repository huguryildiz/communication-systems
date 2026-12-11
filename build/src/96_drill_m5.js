/* ==========================================================================
   Practice questions — Module 5.

   Thirty questions in the form of the midterm and final examination
   questions on noise in analog systems. The examination shapes: a random
   message and white noise through an LTI receiver, with the output
   signal-to-noise ratio; a DSB-SC receiver with a bandpass filter, a mixer
   and a lowpass filter, read for the signal at each point, the signal power,
   the noise power and the output SNR; a two-tone message through a sideband
   filter, a noise-limiting filter and a coherent demodulator; the
   mean-square error of a coherent receiver whose local carrier carries phase
   noise; and the angle-modulation and AM questions of the earlier modules,
   carried on to their output SNR. Questions on what the examinations never
   ask (noise temperature, noise figure, repeaters, the transmitter power
   each system needs, a power budget with pre-emphasis, and FM, PM and AM in
   one channel) take their shape from textbook problems: seven of the
   thirty, under a quarter.

   Every number is new, and every stated number has an independent check in
   verify/drills_m5.py.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
const TAU = 2*Math.PI;
const dB = x => 10*Math.log10(x);

/* ---- figure helpers ---------------------------------------------------- */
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
CONTENT.DRILLTYPES.M5 = [
  { k:'basesnr', name:'A random message and noise through a receiver filter',
    asks:'A message with a given power spectrum and white noise pass the same LTI filter. Find the output spectra, the two powers and the output SNR.',
    method:['Multiply each input spectrum by $|H(f)|^2$.',
            'Integrate each output spectrum over both positive and negative frequencies.',
            'Divide the signal power by the noise power, then take $10\\log_{10}$.'],
    go:'m5-baseband' },
  { k:'dsbrx', name:'A DSB-SC receiver: signals, powers and SNR',
    asks:'A DSB-SC wave with a random message and phase passes a bandpass filter, a mixer and a lowpass filter. Write the signal at each point and find the output SNR.',
    method:['Write the filtered noise as $n_I\\cos-n_Q\\sin$ about the receiver\'s carrier.',
            'Multiply, use product-to-sum, and keep the terms below $W$.',
            'Average over every random variable for the signal power. Use $P_{n_I}=P_n$ for the noise.'],
    go:'m5-ex-dsb' },
  { k:'phasenoise', name:'Phase noise in a coherent receiver',
    asks:'The local carrier of a coherent receiver carries a small random phase. Find the output and its mean-square error from the ideal message term.',
    method:['Mix with $\\cos(2\\pi f_ct+\\theta)$ and keep the lowpass terms.',
            'Subtract the ideal output and expand the square. The cross terms average to zero.',
            'For a small phase use $1-\\cos\\theta\\approx\\theta^2/2$, then the fourth moment of its density: $3\\sigma_\\theta^4$ for a Gaussian, $\\theta_m^4/5$ for a uniform phase on $[-\\theta_m,\\theta_m]$.'],
    go:'m5-dsb-rx' },
  { k:'tonesnr', name:'A carrier and noise through a bandpass filter',
    asks:'A sinusoid with a random phase and white noise pass a bandpass filter, and perhaps a coherent detector. Find the mean, the autocorrelation, the spectrum, the two powers and the SNR.',
    method:['The filter passes the carrier whole and turns the noise into bandpass noise.',
            'Add the correlations of the two independent, zero-mean parts.',
            'Integrate the noise PSD over both bands, around $+f_c$ and $-f_c$.'],
    go:'m5-model' },
  { k:'sideband', name:'A sideband filter and a coherent demodulator',
    asks:'A tone message passes a sideband or vestigial filter, a noise-limiting filter and a coherent demodulator. Find the received lines, the powers and the SNR at two points.',
    method:['Take the spectral lines of the DSB-SC wave and weight each by $|H(f)|^2$.',
            'The noise power is $N_0/2$ times the total width of the noise-limiting filter.',
            'After demodulation, add the message terms that fold onto the same baseband frequency before squaring.'],
    go:'m5-ssb-snr' },
  { k:'amwave', name:'An AM wave read for its SNR',
    asks:'A conventional AM wave is given by its expression or its lines. Find the modulation index, the efficiency, the received power and the output SNR.',
    method:['Read $a$ and $P_{m_n}$ from the sideband and carrier amplitudes.',
            'Compute $\\eta=a^2P_{m_n}/(1+a^2P_{m_n})$.',
            'Multiply $(S/N)_b=P_R/(N_0W)$ by $\\eta$.'],
    go:'m5-am-eta' },
  { k:'txpower', name:'The transmitter power each system needs',
    asks:'A loss, a noise level, a bandwidth and a target output SNR are given. Find the transmitter power for DSB-SC, SSB and AM.',
    method:['Divide the target SNR by the system gain to find $(S/N)_b$.',
            'Multiply by $N_0W$ for $P_R$.',
            'Multiply by the loss for $P_T$.'],
    go:'m5-ex-power' },
  { k:'anglesnr', name:'The output SNR of FM and PM',
    asks:'An angle-modulated wave is given. Find the deviation constant, the index, the bandwidth and the output SNR of the FM or PM receiver.',
    method:['Find $\\beta$ and $\\max|m|$, then $P_{m_n}=P_M/\\max|m|^2$.',
            'FM: multiply $(S/N)_b$ by $3\\beta_f^2P_{m_n}$. PM: by $\\beta_p^2P_{m_n}$.',
            'Check the bandwidth $B_c=2(\\beta+1)W$.'],
    go:'m5-fm-snr' },
  { k:'threshold', name:'An FM design near threshold',
    asks:'A bandwidth limit, a channel and a target SNR are given. Choose $\\beta$, find the power, and check the threshold.',
    method:['The largest $\\beta$ from $B_c=2(\\beta+1)W$ gives the largest gain.',
            'Find $(S/N)_b$ from the target and the gain.',
            'Check $(S/N)_b\\ge20(\\beta+1)$. If it fails, design at the threshold.'],
    go:'m5-ex-thresh' },
  { k:'preemph', name:'Pre-emphasis and de-emphasis',
    asks:'A de-emphasis filter of corner $f_0$ follows the FM discriminator. Find the noise with and without it and the gain.',
    method:['The FM noise PSD grows as $f^2$. Multiply it by $1/(1+f^2/f_0^2)$.',
            'Integrate both over $|f|<W$.',
            'The gain is $\\dfrac{(W/f_0)^3}{3\\,[W/f_0-\\arctan(W/f_0)]}$.'],
    go:'m5-preemph-gain' },
  { k:'compare', name:'Comparing the analog systems',
    asks:'One channel and one message are given. Compare the output SNR, the bandwidth and the power of AM, DSB-SC, SSB, PM and FM.',
    method:['Compute $(S/N)_b$ once.',
            'Multiply it by each system\'s gain: $1$, $\\eta$, $\\beta_p^2P_{m_n}$ or $3\\beta_f^2P_{m_n}$.',
            'Check the FM threshold before trusting its gain.'],
    go:'m5-ex-cmp' },
  { k:'noisefig', name:'Noise temperature and noise figure',
    asks:'An amplifier or a cascade is given by gains and noise figures. Find the noise temperature, the noise figure and the output noise.',
    method:['Use $T_e=(F-1)T_0$ with $T_0=290$ K.',
            'Cascade with Friis: $F=F_1+(F_2-1)/G_1+\\cdots$.',
            'Output noise: $kG(T+T_e)B$.'],
    go:'m5-ex-friis' },
  { k:'repeater', name:'Transmission loss and repeaters',
    asks:'A cable or link of given loss is split by repeaters. Find the received SNR with and without them.',
    method:['Each section has the loss $L$ and the repeater the noise figure $F_a$.',
            'With $K$ sections, $F\\approx KLF_a$.',
            'The SNR is $P_T/(kT_0FB)$ in each case.'],
    go:'m5-ex-rep' }
];

/* ======================================================================
   The questions.
   ====================================================================== */
CONTENT.DRILL = CONTENT.DRILL.concat([

/* ---- a message and noise through an LTI receiver ------------------------ */
{ id:'D5-01', module:'M5', type:'basesnr', src:'S1617 Final Q3',
  stem:'Consider the receiver model in which $m(t)+w(t)$ is applied to an LTI system. In this system, $m(t)$ is a random signal with the PSD $S_M(f)=10^{-3}\\bigl(1-|f|/2000\\bigr)$ W/Hz for $|f|<2000$ Hz and $0$ otherwise. $w(t)$ is white noise with $S_w(f)=4\\times10^{-8}$ W/Hz for all $f$. The LTI system has $H(f)=0.5$ for $|f|<1000$ Hz and $0$ otherwise. According to this information,',
  parts:['[7 pts] Sketch the power spectral densities of the signal and the noise at the output.',
         '[6 pts] Find the power of the signal component at the output.',
         '[6 pts] Find the power of the noise component at the output.',
         '[6 pts] Find the output signal-to-noise ratio in ordinary scale and in dB.'],
  sol:'<b>Given.</b> $S_M(f)=10^{-3}(1-|f|/2000)$ W/Hz on $|f|<2000$ Hz, $S_w=4\\times10^{-8}$ W/Hz, $H(f)=0.5$ on $|f|<1000$ Hz.<br>'
     +'<b>Find.</b> The output spectra, $P_x$, $P_n$ and $P_x/P_n$.<br>'
     +'<b>Method.</b> A filter multiplies a power spectrum by $|H(f)|^2=0.25$ inside its band. The output power is the area of the output spectrum.<br>'
     +'<b>Solution — (a).</b> $$S_x(f)=0.25\\times10^{-3}\\Bigl(1-\\frac{|f|}{2000}\\Bigr),\\quad|f|<1000\\text{ Hz}$$ It falls from $2.5\\times10^{-4}$ W/Hz at $f=0$ to $1.25\\times10^{-4}$ W/Hz at $|f|=1000$ Hz, then drops to $0$. $$S_n(f)=0.25\\times4\\times10^{-8}=10^{-8}\\text{ W/Hz},\\quad|f|<1000\\text{ Hz}$$<br>'
     +'<b>Solution — (b).</b> The spectrum is even, so integrate over $0<f<1000$ and double. The antiderivative of $1-f/2000$ is $f-f^2/4000$. $$\\begin{aligned}P_x&=2\\times0.25\\times10^{-3}\\int_0^{1000}\\Bigl(1-\\frac{f}{2000}\\Bigr)df\\\\&=0.5\\times10^{-3}\\Bigl[f-\\frac{f^2}{4000}\\Bigr]_0^{1000}\\\\&=0.5\\times10^{-3}(1000-250)=0.375\\text{ W}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> $$P_n=10^{-8}\\times2000=2\\times10^{-5}\\text{ W}$$<br>'
     +'<b>Solution — (d).</b> $$\\begin{aligned}\\text{SNR}&=\\frac{0.375}{2\\times10^{-5}}=1.875\\times10^{4}\\\\10\\log_{10}(1.875\\times10^{4})&=42.73\\text{ dB}\\end{aligned}$$<br>'
     +'<b>Check.</b> The output signal spectrum is a trapezoid of width $2000$ Hz with heights $2.5\\times10^{-4}$ and $1.25\\times10^{-4}$ W/Hz. Its area is $2000\\times\\tfrac12(2.5+1.25)\\times10^{-4}=0.375$ W.',
  figSol: () => plot({xr:[-2500,2500], yr:[-100,-20], xl:'f\\;(\\text{Hz})', yl:'S(f)\\;(\\text{dB W/Hz})', xs:1000, yt:[-90,-70,-50],
      cs:[[f=>Math.abs(f)<2000 ? dB(1e-3*(1-Math.abs(f)/2000)) : NaN, C.in, '6 5'],
          [f=>Math.abs(f)<1000 ? dB(2.5e-4*(1-Math.abs(f)/2000)) : NaN, C.out],
          [f=>Math.abs(f)<1000 ? dB(1e-8) : NaN, C.noise]],
      draw:a=>{ a.note(300, -47, 'S_x(f)', {tex:true, anchor:'start', color:C.out, fs:14});
                a.note(-1900, -27, 'S_M(f)', {tex:true, anchor:'start', color:C.in, fs:14});
                a.note(1100, -80, 'S_n=10^{-8}', {tex:true, anchor:'start', color:C.muted, fs:14}); }}),
  err:'Common error: integrate the noise over $0<f<1000$ only and get $10^{-5}$ W. White noise lies on both sides of $f=0$.',
  teach:'Ask whether a filter of width $2000$ Hz would do better. It passes $0.5$ W of signal and $4\\times10^{-5}$ W of noise, so the SNR drops to $1.25\\times10^4$ ($41.0$ dB).' },

/* ---- a DSB-SC receiver with a random carrier phase --------------------- */
{ id:'D5-02', module:'M5', type:'dsbrx', src:'S1718 Final Q4',
  stem:'Consider a DSB-SC system in which $S(t)=M(t)\\cos(2\\pi f_ct+\\Theta)$ is added to white noise $N(t)$. The sum passes an ideal BPF, a multiplier by $\\cos(2\\pi f_ct)$ and an ideal LPF, with outputs $x(t)$, $y(t)$ and $z(t)$. $M(t)$ is a WSS message of bandwidth $2$ kHz with $R_M(\\tau)=3\\,\\mathrm{sinc}^2(2000\\tau)$, where $\\mathrm{sinc}(x)=\\frac{\\sin\\pi x}{\\pi x}$. $\\Theta$ is uniform on $(-\\pi,\\pi)$ and independent of $M(t)$. The BPF has centre $f_c$ and bandwidth $4$ kHz, the LPF has cut-off $2$ kHz, and $N(t)$ has the PSD $N_0/2=2\\times10^{-7}$ W/Hz. According to the information given above,',
  parts:['[9 pts] Derive the mathematical expressions for $x(t)$, $y(t)$ and $z(t)$.',
         '[5 pts] Calculate the power of the signal component in $z(t)$.',
         '[5 pts] Calculate the power of the noise component in $z(t)$.',
         '[6 pts] Obtain the signal-to-noise ratio at the output of the LPF.'],
  sol:'<b>Given.</b> $R_M(\\tau)=3\\,\\mathrm{sinc}^2(2000\\tau)$, so $P_M=R_M(0)=3$ W and $W=2$ kHz. $\\Theta$ uniform, BPF width $4$ kHz, $N_0/2=2\\times10^{-7}$ W/Hz, local carrier $\\cos(2\\pi f_ct)$.<br>'
     +'<b>Find.</b> $x$, $y$, $z$, the two powers in $z$ and the SNR.<br>'
     +'<b>Method.</b> The BPF passes $S(t)$ whole and leaves bandpass noise. Write that noise about the local carrier, mix, keep the band below $2$ kHz, and average over $M$ and $\\Theta$.<br>'
     +'<b>Solution — (a).</b> $$x(t)=M(t)\\cos(2\\pi f_ct+\\Theta)+n_I(t)\\cos(2\\pi f_ct)-n_Q(t)\\sin(2\\pi f_ct)$$ Multiply by $\\cos(2\\pi f_ct)$ and use product to sum. $$\\begin{aligned}y(t)&=\\tfrac12M(t)\\cos\\Theta+\\tfrac12M(t)\\cos(4\\pi f_ct+\\Theta)\\\\&\\quad+\\tfrac12n_I(t)+\\tfrac12n_I(t)\\cos(4\\pi f_ct)-\\tfrac12n_Q(t)\\sin(4\\pi f_ct)\\end{aligned}$$ The LPF removes the terms at $2f_c$. $$z(t)=\\tfrac12M(t)\\cos\\Theta+\\tfrac12n_I(t)$$<br>'
     +'<b>Solution — (b).</b> $M$ and $\\Theta$ are independent, and $E[\\cos^2\\Theta]=E[\\tfrac12+\\tfrac12\\cos2\\Theta]=\\tfrac12$. $$\\begin{aligned}P_s&=E\\bigl[\\tfrac14M^2(t)\\cos^2\\Theta\\bigr]=\\tfrac14E[M^2(t)]\\,E[\\cos^2\\Theta]\\\\&=\\tfrac14\\times3\\times\\tfrac12=0.375\\text{ W}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The noise at the BPF output has $N_0/2$ on $\\bigl||f|-f_c\\bigr|<2$ kHz. Shift and add: $S_{n_I}(f)=N_0=4\\times10^{-7}$ W/Hz on $|f|<2$ kHz. $$\\begin{aligned}P_{n_I}&=4\\times10^{-7}\\times4000=1.6\\times10^{-3}\\text{ W}\\\\P_{n_o}&=\\tfrac14P_{n_I}=4\\times10^{-4}\\text{ W}\\end{aligned}$$<br>'
     +'<b>Solution — (d).</b> $$\\begin{aligned}\\Bigl(\\frac SN\\Bigr)_o&=\\frac{0.375}{4\\times10^{-4}}=937.5\\\\10\\log_{10}937.5&=29.72\\text{ dB}\\end{aligned}$$<br>'
     +'<b>Check.</b> A receiver locked to $\\Theta$ would keep $\\tfrac12M$, with power $0.75$ W and SNR $1875$. That equals $P_R/(N_0W)=1.5/(4\\times10^{-7}\\times2000)$. The unlocked receiver loses the average factor $E[\\cos^2\\Theta]=\\tfrac12$, which is $3$ dB.',
  figSol: () => plot({xr:[-3,3], yr:[-80,-30], xl:'f\\;(\\text{kHz})', yl:'S(f)\\;(\\text{dB W/Hz})', xs:1, ys:10,
      cs:[[f=>Math.abs(f)<1.99 ? dB(0.125*1.5e-3*(1-Math.abs(f)/2)) : NaN, C.out],
          [f=>Math.abs(f)<2 ? dB(1e-7) : NaN, C.noise]],
      draw:a=>{ a.note(0.25, -34.5, '\\tfrac18S_M(f)', {tex:true, anchor:'start', color:C.out, fs:14});
                a.note(-1.9, -66, '\\tfrac{N_0}{4}=10^{-7}', {tex:true, anchor:'start', color:C.muted, fs:14}); }}),
  err:'Common error: drop $\\cos\\Theta$ from $z(t)$ and report $P_s=0.75$ W. The receiver\'s carrier is not locked to $\\Theta$, and the average costs a factor $\\tfrac12$.',
  teach:'For one transmission $\\Theta$ is fixed, and the SNR is $1875\\cos^2\\Theta$. It is $0$ when $\\Theta=\\pm\\pi/2$. The value $937.5$ is the average over $\\Theta$. This is why a DSB-SC receiver needs a phase-locked carrier.' },

/* ---- phase noise in a coherent DSB-SC receiver ------------------------- */
{ id:'D5-03', module:'M5', type:'phasenoise', src:'Make-up Q4',
  stem:'Consider a DSB-SC system in which $s(t)=A_cm(t)\\cos(2\\pi f_ct)$, with $A_c=2$ V and $P_m=E[m^2(t)]=0.5$ W, is added to white noise $w(t)$ of PSD $N_0/2=10^{-9}$ W/Hz. An ideal BPF of width $10$ kHz about $f_c$ gives $x(t)$. The receiver multiplies $x(t)$ by $\\cos(2\\pi f_ct+\\theta(t))$, and an ideal LPF of width $W=5$ kHz gives $y(t)$. The phase noise $\\theta(t)$ is a zero-mean Gaussian process with $\\sigma_\\theta=0.1$ rad, independent of $m$ and $w$, and small compared with unity. It varies slowly compared with $m(t)$. According to the information given above,',
  parts:['[8 pts] Derive the expression for $y(t)$.',
         '[9 pts] Show that the mean-square error $E[e^2(t)]$, with $e(t)=y(t)-\\tfrac12A_cm(t)$, is close to $\\tfrac{3}{16}A_c^2P_m\\sigma_\\theta^4+\\tfrac14\\sigma_N^2$, where $\\sigma_N^2$ is the power of the bandpass noise.',
         '[8 pts] Evaluate the mean-square error, and the ratio of $\\tfrac14A_c^2P_m$ to it in dB.'],
  sol:'<b>Given.</b> $A_c=2$ V, $P_m=0.5$ W, $N_0/2=10^{-9}$ W/Hz, BPF width $2W=10$ kHz, $\\sigma_\\theta=0.1$ rad.<br>'
     +'<b>Find.</b> $y(t)$, $E[e^2(t)]$ and the ratio of the ideal output power to it.<br>'
     +'<b>Method.</b> Write $x=s+n_I\\cos-n_Q\\sin$, mix with the noisy carrier and keep the lowpass terms. Expand $e^2$. Every cross term has a zero-mean factor that is independent of the rest.<br>'
     +'<b>Solution — (a).</b> $$x(t)=\\bigl[A_cm(t)+n_I(t)\\bigr]\\cos(2\\pi f_ct)-n_Q(t)\\sin(2\\pi f_ct)$$ Use $\\cos a\\cos b=\\tfrac12[\\cos(a-b)+\\cos(a+b)]$ and $-\\sin a\\cos b=\\tfrac12[\\sin(b-a)-\\sin(a+b)]$ with $b=2\\pi f_ct+\\theta$. The LPF removes the terms at $2f_c$. Because $\\theta$ varies slowly, the LPF passes $\\cos\\theta$ and $\\sin\\theta$ as they are. $$y(t)=\\tfrac12\\bigl[A_cm(t)+n_I(t)\\bigr]\\cos\\theta(t)+\\tfrac12n_Q(t)\\sin\\theta(t)$$<br>'
     +'<b>Solution — (b).</b> Subtract the ideal term. $$e(t)=-\\tfrac12A_cm(t)\\bigl[1-\\cos\\theta\\bigr]+\\tfrac12n_I(t)\\cos\\theta+\\tfrac12n_Q(t)\\sin\\theta$$ Square and average. $m$, $n_I$ and $n_Q$ have zero mean, are independent of each other and of $\\theta$, so every cross term is $0$. $$\\begin{aligned}E[e^2]&=\\tfrac14A_c^2P_m\\,E\\bigl[(1-\\cos\\theta)^2\\bigr]+\\tfrac14\\sigma_N^2E[\\cos^2\\theta]+\\tfrac14\\sigma_N^2E[\\sin^2\\theta]\\\\&=\\tfrac14A_c^2P_m\\,E\\bigl[(1-\\cos\\theta)^2\\bigr]+\\tfrac14\\sigma_N^2\\end{aligned}$$ Here $E[n_I^2]=E[n_Q^2]=\\sigma_N^2$. For small $\\theta$, $1-\\cos\\theta\\approx\\theta^2/2$, and a zero-mean Gaussian has $E[\\theta^4]=3\\sigma_\\theta^4$. $$E\\bigl[(1-\\cos\\theta)^2\\bigr]\\approx\\tfrac14E[\\theta^4]=\\tfrac34\\sigma_\\theta^4\\ \\Longrightarrow\\ E[e^2]\\approx\\tfrac{3}{16}A_c^2P_m\\sigma_\\theta^4+\\tfrac14\\sigma_N^2$$<br>'
     +'<b>Solution — (c).</b> The bandpass noise has power $\\sigma_N^2=2\\cdot\\tfrac{N_0}{2}\\cdot2W=2N_0W$. $$\\begin{aligned}\\sigma_N^2&=2\\times2\\times10^{-9}\\times5000=2\\times10^{-5}\\text{ W}\\\\\\tfrac{3}{16}A_c^2P_m\\sigma_\\theta^4&=\\tfrac{3}{16}\\times4\\times0.5\\times10^{-4}=3.75\\times10^{-5}\\\\E[e^2]&\\approx3.75\\times10^{-5}+5\\times10^{-6}=4.25\\times10^{-5}\\text{ W}\\end{aligned}$$ The ideal output power is $\\tfrac14A_c^2P_m=0.5$ W. $$\\frac{0.5}{4.25\\times10^{-5}}=1.18\\times10^{4}=40.7\\text{ dB}$$<br>'
     +'<b>Check.</b> Without the small-angle step, $E[(1-\\cos\\theta)^2]=\\tfrac32-2e^{-\\sigma_\\theta^2/2}+\\tfrac12e^{-2\\sigma_\\theta^2}=7.44\\times10^{-5}$ for $\\sigma_\\theta^2=0.01$. Times $\\tfrac14A_c^2P_m=0.5$ it gives $3.72\\times10^{-5}$, within $1\\,\\%$ of $3.75\\times10^{-5}$.',
  figSol: () => plot({xr:[0,0.3], yr:[-7,-3], xl:'\\sigma_\\theta\\;(\\text{rad})', yl:'\\log_{10}E[e^2]', xs:0.05, yt:[-6,-5,-4], yf:P.decade,
      cs:[[s=>Math.log10(0.1875*2*Math.pow(s,4) + 5e-6), C.err],
          [s=>Math.log10(5e-6), C.noise, '6 5']],
      draw:a=>{ a.point(0.1, Math.log10(4.25e-5), {color:C.err, r:5});
                a.note(0.105, Math.log10(4.25e-5) - 0.35, '4.25\\times10^{-5}', {tex:true, anchor:'start', color:C.err, fs:14});
                a.note(0.29, Math.log10(5e-6) - 0.3, '\\tfrac14\\sigma_N^2', {tex:true, anchor:'end', color:C.muted, fs:14}); }}),
  err:'Common error: keep a factor $A_c$ on the $n_Q\\sin\\theta$ term of $y(t)$. Only the message is scaled by $A_c$, and the noise enters the mixer as it is.',
  teach:'The phase-noise term grows as $\\sigma_\\theta^4$. Ask what $\\sigma_\\theta$ makes it equal to the additive term: $\\sigma_\\theta^4=5\\times10^{-6}/0.375$, so $\\sigma_\\theta=0.060$ rad.' },

/* ---- a DSB-SC receiver locked to the carrier phase --------------------- */
{ id:'D5-04', module:'M5', type:'dsbrx', src:'S1718 Final Q4',
  stem:'Consider a DSB-SC system in which $S(t)=M(t)\\cos(2\\pi f_ct+\\Theta)$ is added to white noise $N(t)$. The sum passes an ideal BPF of centre $f_c$ and bandwidth $3$ kHz, with output $x(t)$. A multiplier by $2\\cos(2\\pi f_ct+\\Theta)$ gives $y(t)$, and an ideal LPF of cut-off $1.5$ kHz gives $z(t)$. The receiver is locked to the phase $\\Theta$, which is uniform on $(0,2\\pi)$ and independent of $M(t)$. $M(t)$ is WSS with $R_M(\\tau)=4\\,\\mathrm{sinc}^2(1500\\tau)$, where $\\mathrm{sinc}(x)=\\frac{\\sin\\pi x}{\\pi x}$, and $N(t)$ has the PSD $N_0/2=10^{-6}$ W/Hz. According to the information given above,',
  parts:['[9 pts] Derive the mathematical expressions for $x(t)$, $y(t)$ and $z(t)$.',
         '[5 pts] Calculate the power of the signal component in $z(t)$.',
         '[5 pts] Calculate the power of the noise component in $z(t)$.',
         '[6 pts] Obtain the output SNR. Does it change if the LPF cut-off is raised to $3$ kHz?'],
  sol:'<b>Given.</b> $R_M(\\tau)=4\\,\\mathrm{sinc}^2(1500\\tau)$, so $P_M=R_M(0)=4$ W and $S_M(f)=\\frac{4}{1500}\\Lambda(f/1500)$, which ends at $W=1.5$ kHz. BPF width $3$ kHz, $N_0/2=10^{-6}$ W/Hz, local carrier $2\\cos(2\\pi f_ct+\\Theta)$.<br>'
     +'<b>Find.</b> $x$, $y$, $z$, the two powers in $z$ and the SNR, for a $1.5$ kHz and a $3$ kHz LPF.<br>'
     +'<b>Method.</b> Write the bandpass noise about the receiver\'s own carrier, $2\\pi f_ct+\\Theta$. Mix, keep the band below the cut-off, and take each power from its spectrum.<br>'
     +'<b>Solution — (a).</b> The BPF passes $S(t)$ whole, since $S$ occupies $\\bigl||f|-f_c\\bigr|<1.5$ kHz. $$x(t)=M(t)\\cos(2\\pi f_ct+\\Theta)+n_I(t)\\cos(2\\pi f_ct+\\Theta)-n_Q(t)\\sin(2\\pi f_ct+\\Theta)$$ Multiply by $2\\cos(2\\pi f_ct+\\Theta)$. Use $2\\cos^2a=1+\\cos2a$ and $-2\\sin a\\cos a=-\\sin2a$. $$y(t)=M(t)+n_I(t)+\\bigl[M(t)+n_I(t)\\bigr]\\cos(4\\pi f_ct+2\\Theta)-n_Q(t)\\sin(4\\pi f_ct+2\\Theta)$$ The LPF removes the terms at $2f_c$. $$z(t)=M(t)+n_I(t)$$<br>'
     +'<b>Solution — (b).</b> $$P_s=E[M^2(t)]=R_M(0)=4\\text{ W}$$<br>'
     +'<b>Solution — (c).</b> The BPF output noise has $N_0/2$ on $\\bigl||f|-f_c\\bigr|<1.5$ kHz. Shift and add: $S_{n_I}(f)=\\tfrac{N_0}{2}+\\tfrac{N_0}{2}=N_0=2\\times10^{-6}$ W/Hz on $|f|<1.5$ kHz. $$P_{n_I}=\\int_{-1500}^{1500}2\\times10^{-6}\\,df=2\\times10^{-6}\\times3000=6\\times10^{-3}\\text{ W}$$<br>'
     +'<b>Solution — (d).</b> $$\\begin{aligned}\\Bigl(\\frac SN\\Bigr)_o&=\\frac{4}{6\\times10^{-3}}=666.7\\\\10\\log_{10}666.7&=28.2\\text{ dB}\\end{aligned}$$ With a $3$ kHz LPF the SNR stays $666.7$. $M$ and $n_I$ already end at $1.5$ kHz, and every other term of $y$ sits near $2f_c$.<br>'
     +'<b>Check.</b> The received power is $P_R=E[M^2\\cos^2(2\\pi f_ct+\\Theta)]=\\tfrac12\\times4=2$ W, and $N_0W=2\\times10^{-6}\\times1500=3\\times10^{-3}$ W. So $P_R/(N_0W)=666.7$: a locked DSB-SC receiver reaches the baseband SNR.',
  figSol: () => plot({xr:[-2000,2000], yr:[-70,-20], xl:'f\\;(\\text{Hz})', yl:'S(f)\\;(\\text{dB W/Hz})', xs:500, ys:10,
      cs:[[f=>Math.abs(f)<1490 ? dB(4/1500*(1-Math.abs(f)/1500)) : NaN, C.out],
          [f=>Math.abs(f)<1500 ? dB(2e-6) : NaN, C.noise]],
      draw:a=>{ a.note(900, -24, 'S_M(f)', {tex:true, anchor:'start', color:C.out, fs:14});
                a.note(-1450, -53.5, 'S_{n_I}=2\\times10^{-6}', {tex:true, anchor:'start', color:C.muted, fs:14}); }}),
  err:'Common error: count only the positive band and take $S_{n_I}=N_0/2$. Both shifted copies of the bandpass noise land on $|f|<W$, so $S_{n_I}=N_0$.',
  teach:'On the decibel scale the message spectrum stays above the flat noise almost to $1.5$ kHz. Ask the class to compare the two areas: $4$ W against $6\\times10^{-3}$ W.' },
/* ---- a flat message through a triangular receiver filter -------------- */
{ id:'D5-05', module:'M5', type:'basesnr', src:'S1617 Final Q3',
  stem:'Consider the receiver model in which $m(t)+w(t)$ is applied to an LTI system. $m(t)$ is a random signal with the PSD $S_M(f)=2\\times10^{-4}$ W/Hz for $|f|<3000$ Hz and $0$ otherwise. $w(t)$ is white noise with $S_w(f)=5\\times10^{-9}$ W/Hz for all $f$. The LTI system has $H(f)=1-|f|/4000$ for $|f|<4000$ Hz and $0$ otherwise. According to this information,',
  parts:['[7 pts] Sketch the power spectral densities of the signal and the noise at the output.',
         '[6 pts] Find the power of the signal component at the output.',
         '[6 pts] Find the power of the noise component at the output.',
         '[6 pts] Find the output signal-to-noise ratio in ordinary scale and in dB.'],
  sol:'<b>Given.</b> $S_M=2\\times10^{-4}$ W/Hz on $|f|<3000$ Hz, $S_w=5\\times10^{-9}$ W/Hz, $H(f)=1-|f|/4000$ on $|f|<4000$ Hz.<br>'
     +'<b>Find.</b> The two output spectra, their powers and the SNR.<br>'
     +'<b>Method.</b> Multiply each input spectrum by $|H(f)|^2$, integrate over both sides, and divide.<br>'
     +'<b>Solution — (a).</b> $$S_x(f)=2\\times10^{-4}\\Bigl(1-\\frac{|f|}{4000}\\Bigr)^2,\\ |f|<3000;\\qquad S_n(f)=5\\times10^{-9}\\Bigl(1-\\frac{|f|}{4000}\\Bigr)^2,\\ |f|<4000$$ Both are parabolas falling from their value at $f=0$. The signal stops at $3000$ Hz at $2\\times10^{-4}/16=1.25\\times10^{-5}$ W/Hz.<br>'
     +'<b>Solution — (b).</b> The spectrum is even, so take twice the positive side. Substitute $u=1-f/4000$, $df=-4000\\,du$, with limits $u=1$ to $u=\\tfrac14$. $$\\begin{aligned}P_x&=2\\times2\\times10^{-4}\\int_0^{3000}\\Bigl(1-\\frac{f}{4000}\\Bigr)^2df=4\\times10^{-4}\\times4000\\int_{1/4}^{1}u^2du\\\\&=1.6\\Bigl[\\frac{u^3}{3}\\Bigr]_{1/4}^{1}=1.6\\times\\frac{1-1/64}{3}=0.525\\text{ W}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> The same substitution, now from $u=1$ to $u=0$. $$P_n=2\\times5\\times10^{-9}\\times4000\\int_0^1u^2du=4\\times10^{-5}\\times\\frac13=1.333\\times10^{-5}\\text{ W}$$<br>'
     +'<b>Solution — (d).</b> $$\\begin{aligned}\\text{SNR}&=\\frac{0.525}{1.333\\times10^{-5}}=3.94\\times10^{4}\\\\10\\log_{10}(3.94\\times10^{4})&=45.95\\text{ dB}\\end{aligned}$$<br>'
     +'<b>Check.</b> $\\int_{1/4}^1u^2du=\\tfrac13-\\tfrac{1}{192}=0.32813$, and $1.6\\times0.32813=0.525$. The noise integral is $\\tfrac13$, and $4\\times10^{-5}/3=1.333\\times10^{-5}$.',
  figSol: () => plot({xr:[-4500,4500], yr:[-90,-30], xl:'f\\;(\\text{Hz})', yl:'S(f)\\;(\\text{dB W/Hz})', xs:1000, ys:20,
      cs:[[f=>Math.abs(f)<3000 ? dB(2e-4*Math.pow(1-Math.abs(f)/4000,2)) : NaN, C.out],
          [f=>Math.abs(f)<3990 ? dB(5e-9*Math.pow(1-Math.abs(f)/4000,2)) : NaN, C.noise]],
      draw:a=>{ a.note(1300, -35, 'S_x(f)', {tex:true, anchor:'start', color:C.out, fs:14});
                a.note(400, -78, 'S_n(f)', {tex:true, anchor:'start', color:C.muted, fs:14}); }}),
  err:'Common error: multiply the input spectra by $H(f)$ instead of $|H(f)|^2$. That gives $P_x=0.75$ W and the wrong SNR.',
  teach:'Ask whether an ideal lowpass filter of gain $1$ up to $3000$ Hz does better. It passes $1.2$ W of signal and $3\\times10^{-5}$ W of noise, so the SNR is $4\\times10^4$ ($46.0$ dB), a little higher.' },

/* ---- a uniform phase error in a coherent DSB-SC receiver --------------- */
{ id:'D5-06', module:'M5', type:'phasenoise', src:'Make-up Q4',
  stem:'Consider a DSB-SC system in which $s(t)=A_cm(t)\\cos(2\\pi f_ct)$, with $A_c=3$ V and $P_m=E[m^2(t)]=0.4$ W, is added to white noise $w(t)$ of PSD $N_0/2=2\\times10^{-9}$ W/Hz. An ideal BPF of width $8$ kHz about $f_c$ gives $x(t)$. The receiver multiplies $x(t)$ by $\\cos(2\\pi f_ct+\\theta(t))$, and an ideal LPF of width $W=4$ kHz gives $y(t)$. The phase error $\\theta(t)$ is uniform on $[-0.3,0.3]$ rad at each $t$, independent of $m$ and $w$. It varies slowly compared with $m(t)$. According to the information given above,',
  parts:['[8 pts] Derive the expression for $y(t)$.',
         '[9 pts] With $e(t)=y(t)-\\tfrac12A_cm(t)$ and $1-\\cos\\theta\\approx\\theta^2/2$, show that $E[e^2(t)]\\approx\\tfrac{1}{80}A_c^2P_m\\theta_m^4+\\tfrac14\\sigma_N^2$, where $\\theta_m=0.3$ rad and $\\sigma_N^2$ is the power of the bandpass noise.',
         '[8 pts] Evaluate the mean-square error, and the ratio of $\\tfrac14A_c^2P_m$ to it in dB.'],
  sol:'<b>Given.</b> $A_c=3$ V, $P_m=0.4$ W, $N_0/2=2\\times10^{-9}$ W/Hz, BPF width $2W=8$ kHz, $\\theta$ uniform on $[-\\theta_m,\\theta_m]$ with $\\theta_m=0.3$ rad.<br>'
     +'<b>Find.</b> $y(t)$, $E[e^2(t)]$ and the ratio of the ideal output power to it.<br>'
     +'<b>Method.</b> Mix the bandpass signal with the carrier that has the phase error. Expand $e^2$. The cross terms have a zero-mean factor and vanish. Then take the moment $E[\\theta^4]$ of the uniform density.<br>'
     +'<b>Solution — (a).</b> $$x(t)=\\bigl[A_cm(t)+n_I(t)\\bigr]\\cos(2\\pi f_ct)-n_Q(t)\\sin(2\\pi f_ct)$$ Multiply by $\\cos(2\\pi f_ct+\\theta)$ and use product to sum. The LPF removes the terms at $2f_c$. Because $\\theta$ varies slowly, the LPF passes $\\cos\\theta$ and $\\sin\\theta$ as they are. $$y(t)=\\tfrac12\\bigl[A_cm(t)+n_I(t)\\bigr]\\cos\\theta(t)+\\tfrac12n_Q(t)\\sin\\theta(t)$$<br>'
     +'<b>Solution — (b).</b> $$e(t)=-\\tfrac12A_cm(t)\\bigl[1-\\cos\\theta\\bigr]+\\tfrac12n_I(t)\\cos\\theta+\\tfrac12n_Q(t)\\sin\\theta$$ The cross terms vanish, and $E[n_I^2]=E[n_Q^2]=\\sigma_N^2$. $$E[e^2]=\\tfrac14A_c^2P_m\\,E\\bigl[(1-\\cos\\theta)^2\\bigr]+\\tfrac14\\sigma_N^2$$ With $1-\\cos\\theta\\approx\\theta^2/2$, $E[(1-\\cos\\theta)^2]\\approx\\tfrac14E[\\theta^4]$. For the uniform density $1/(2\\theta_m)$: $$E[\\theta^4]=\\frac{1}{2\\theta_m}\\int_{-\\theta_m}^{\\theta_m}\\theta^4d\\theta=\\frac{1}{2\\theta_m}\\Bigl[\\frac{\\theta^5}{5}\\Bigr]_{-\\theta_m}^{\\theta_m}=\\frac{\\theta_m^4}{5}$$ $$E[e^2]\\approx\\tfrac14A_c^2P_m\\cdot\\tfrac14\\cdot\\tfrac{\\theta_m^4}{5}+\\tfrac14\\sigma_N^2=\\tfrac{1}{80}A_c^2P_m\\theta_m^4+\\tfrac14\\sigma_N^2$$<br>'
     +'<b>Solution — (c).</b> $\\sigma_N^2=2\\cdot\\tfrac{N_0}{2}\\cdot2W=2N_0W$. $$\\begin{aligned}\\sigma_N^2&=2\\times4\\times10^{-9}\\times4000=3.2\\times10^{-5}\\text{ W}\\\\\\tfrac{1}{80}A_c^2P_m\\theta_m^4&=\\tfrac{1}{80}\\times9\\times0.4\\times0.0081=3.645\\times10^{-4}\\\\E[e^2]&\\approx3.645\\times10^{-4}+8\\times10^{-6}=3.725\\times10^{-4}\\text{ W}\\end{aligned}$$ The ideal output power is $\\tfrac14A_c^2P_m=0.9$ W. $$\\frac{0.9}{3.725\\times10^{-4}}=2416=33.8\\text{ dB}$$<br>'
     +'<b>Check.</b> Without the small-angle step, $E[\\cos\\theta]=\\frac{\\sin\\theta_m}{\\theta_m}=0.98507$ and $E[\\cos^2\\theta]=\\tfrac12+\\frac{\\sin2\\theta_m}{4\\theta_m}=0.97054$. So $E[(1-\\cos\\theta)^2]=1-2(0.98507)+0.97054=4.01\\times10^{-4}$, against $\\theta_m^4/20=4.05\\times10^{-4}$.',
  figSol: () => plot({xr:[0,0.5], yr:[-6,-2], xl:'\\theta_m\\;(\\text{rad})', yl:'\\log_{10}E[e^2]', xs:0.1, yt:[-5,-4,-3], yf:P.decade,
      cs:[[s=>s < 0.005 ? NaN : Math.log10(3.6*Math.pow(s,4)/80 + 8e-6), C.err],
          [s=>Math.log10(8e-6), C.noise, '6 5']],
      draw:a=>{ a.point(0.3, Math.log10(3.725e-4), {color:C.err, r:5});
                a.note(0.29, Math.log10(3.725e-4) + 0.3, '3.73\\times10^{-4}', {tex:true, anchor:'end', color:C.err, fs:14});
                a.note(0.49, Math.log10(8e-6) - 0.5, '\\tfrac14\\sigma_N^2', {tex:true, anchor:'end', color:C.muted, fs:14}); }}),
  err:'Common error: use the Gaussian moment $E[\\theta^4]=3\\sigma^4$ for a uniform phase. The uniform density has $E[\\theta^4]=\\theta_m^4/5$.',
  teach:'A Gaussian phase with the same standard deviation, $\\theta_m/\\sqrt3=0.173$ rad, has $E[\\theta^4]=3\\sigma^4=2.7\\times10^{-3}$, larger than $\\theta_m^4/5=1.62\\times10^{-3}$. Its long tails cost more.' },

/* ---- a two-tone DSB-SC wave through a vestigial filter ----------------- */
{ id:'D5-07', module:'M5', type:'sideband', src:'S1617 Final Q4',
  stem:'A DSB-SC wave $u(t)=m(t)\\cos(2\\pi f_ct)$ with $f_c=100$ kHz carries $m(t)=6\\cos(2000\\pi t)+6\\cos(6000\\pi t)$. It passes a filter $H_1(f)$ that rises linearly from $0$ at $|f|=f_c-3$ kHz to $1$ at $|f|=f_c+3$ kHz. $H_1$ stays at $1$ up to $|f|=f_c+4$ kHz and is $0$ elsewhere. White noise of PSD $N_0/2=5\\times10^{-9}$ W/Hz is added to the filter output. An ideal BPF $H_2$ passes $f_c-1.5<|f|<f_c+3.5$ kHz. Its output is multiplied by $2\\cos(2\\pi f_ct)$ and passed through an ideal LPF of cut-off $4$ kHz. According to the information given above,',
  parts:['[5 pts] Find the signal $s(t)$ at the output of $H_1$.',
         '[5 pts] Find the power of $s(t)$.',
         '[7 pts] Find the noise power and the SNR at the output of $H_2$.',
         '[8 pts] Find the signal at the LPF output, the signal and noise powers there, and the output SNR in dB.'],
  sol:'<b>Given.</b> $u(t)$ has four lines of amplitude $3$. $H_1$ ramps over $f_c\\pm3$ kHz. $N_0/2=5\\times10^{-9}$ W/Hz. $H_2$ is $5$ kHz wide on each side of zero frequency.<br>'
     +'<b>Find.</b> $s(t)$, its power, and the SNR after $H_2$ and after the LPF.<br>'
     +'<b>Method.</b> Weight each line by $H_1$ at its frequency. Integrate the noise over both bands of $H_2$. After the mixer, add the terms that land on the same baseband frequency before squaring.<br>'
     +'<b>Solution — (a).</b> Product to sum gives four lines. $$u(t)=3\\cos2\\pi(f_c-1000)t+3\\cos2\\pi(f_c+1000)t+3\\cos2\\pi(f_c-3000)t+3\\cos2\\pi(f_c+3000)t$$ On the ramp, $H_1(f_c+\\delta)=(\\delta+3000)/6000$. $$H_1(f_c-1000)=\\tfrac13,\\quad H_1(f_c+1000)=\\tfrac23,\\quad H_1(f_c-3000)=0,\\quad H_1(f_c+3000)=1$$ $$s(t)=\\cos2\\pi(f_c-1000)t+2\\cos2\\pi(f_c+1000)t+3\\cos2\\pi(f_c+3000)t$$<br>'
     +'<b>Solution — (b).</b> A line of amplitude $A$ has power $A^2/2$. $$P_s=\\frac{1^2+2^2+3^2}{2}=7\\text{ W}$$<br>'
     +'<b>Solution — (c).</b> $H_2$ passes all three lines. The noise covers $5$ kHz around $+f_c$ and $5$ kHz around $-f_c$. $$P_n=5\\times10^{-9}\\times2\\times5000=5\\times10^{-5}\\text{ W}$$ $$\\text{SNR}_2=\\frac{7}{5\\times10^{-5}}=1.4\\times10^{5}\\ \\ (51.5\\text{ dB})$$<br>'
     +'<b>Solution — (d).</b> Multiply each line by $2\\cos(2\\pi f_ct)$ and keep the difference frequency. $$y_s(t)=\\cos(2000\\pi t)+2\\cos(2000\\pi t)+3\\cos(6000\\pi t)=3\\cos(2000\\pi t)+3\\cos(6000\\pi t)$$ $$P_{y_s}=\\frac{3^2+3^2}{2}=9\\text{ W}$$ The noise after the mixer is $n_I(t)$. Its PSD is the sum of the two shifted bands: $N_0=10^{-8}$ on $|f|<1.5$ kHz and $N_0/2$ on $1.5<|f|<3.5$ kHz. The LPF keeps all of it. $$P_{n_I}=10^{-8}\\times3000+5\\times10^{-9}\\times4000=5\\times10^{-5}\\text{ W}$$ $$\\begin{aligned}\\text{SNR}_o&=\\frac{9}{5\\times10^{-5}}=1.8\\times10^{5}\\\\10\\log_{10}(1.8\\times10^{5})&=52.6\\text{ dB}\\end{aligned}$$<br>'
     +'<b>Check.</b> $H_1(f_c-1000)+H_1(f_c+1000)=1$, the VSB condition. So the $1$ kHz tone returns with amplitude $3$, and $y_s=\\tfrac12m(t)$, as in DSB-SC. The noise power $P_{n_I}$ equals $P_n$, as it must.',
  figSol: () => plot({xr:[-5,5], yr:[0,3.8], xl:'f-f_c\\;(\\text{kHz})', yl:'\\text{amplitude}', xs:1, yt:[1,2,3],
      ar:[[f=>3.5, -1.5, 3.5, C.dec.mid]],
      cs:[[f=>f < -3 ? 0 : f < 3 ? (f+3)/2 : f < 4 ? 3 : 0, C.in, '6 5']],
      st:[[[[-3,3],[-1,3],[1,3],[3,3]], C.muted], [[[-1,1],[1,2],[3,3]], C.out]],
      draw:a=>{ a.note(-1.4, 3.62, 'H_2', {tex:true, anchor:'start', color:C.muted, fs:14});
                a.note(-4.9, 1.3, '3H_1(f)', {tex:true, anchor:'start', color:C.in, fs:14}); }}),
  err:'Common error: square the two $1$ kHz terms separately, $\\tfrac12+2=2.5$ W. That gives $7$ W and $51.5$ dB at the output. Add their amplitudes first: $1+2=3$.',
  teach:'Ask why the output SNR beats the SNR after $H_2$ by $9/7$, or $1.1$ dB. The two $1$ kHz lines add in amplitude, while the noise power stays $5\\times10^{-5}$ W.' },

/* ---- an upper-sideband system ----------------------------------------- */
{ id:'D5-08', module:'M5', type:'sideband', src:'S1617 Final Q4',
  stem:'An SSB system sends the upper sideband of $u(t)=m(t)\\cos(2\\pi f_ct)$, with $f_c=200$ kHz and $m(t)=6\\cos(2000\\pi t)+2\\cos(6000\\pi t)$. An ideal filter that passes $f_c<|f|<f_c+4$ kHz forms the transmitted signal $s(t)$. White noise of PSD $N_0/2=10^{-8}$ W/Hz is added. An ideal BPF $H_2$ passes $f_c+0.5<|f|<f_c+3.5$ kHz. Its output is multiplied by $2\\cos(2\\pi f_ct)$ and passed through an ideal LPF of cut-off $4$ kHz. According to the information given above,',
  parts:['[6 pts] Find $s(t)$, and show that it equals $\\tfrac12[m(t)\\cos(2\\pi f_ct)-\\hat m(t)\\sin(2\\pi f_ct)]$.',
         '[6 pts] Find the signal power, the noise power and the SNR at the output of $H_2$.',
         '[7 pts] Find the signal at the LPF output, the signal and noise powers there, and the output SNR.',
         '[6 pts] Compare the output SNR with $P_R/(N_0W)$. Find it again if $H_2$ passed $f_c<|f|<f_c+4$ kHz.'],
  sol:'<b>Given.</b> $u(t)$ has lines of amplitude $3$ at $f_c\\pm1$ kHz and $1$ at $f_c\\pm3$ kHz. $N_0/2=10^{-8}$ W/Hz. $H_2$ is $3$ kHz wide on each side.<br>'
     +'<b>Find.</b> $s(t)$, the SNR after $H_2$ and after the LPF, and the effect of a wider $H_2$.<br>'
     +'<b>Method.</b> Keep the upper lines. Integrate the noise over both bands of $H_2$. Mix, keep the difference frequencies, and integrate the PSD of $n_I$.<br>'
     +'<b>Solution — (a).</b> $$u(t)=3\\cos2\\pi(f_c-1000)t+3\\cos2\\pi(f_c+1000)t+\\cos2\\pi(f_c-3000)t+\\cos2\\pi(f_c+3000)t$$ $$s(t)=3\\cos2\\pi(f_c+1000)t+\\cos2\\pi(f_c+3000)t$$ Take $\\hat m(t)=6\\sin(2000\\pi t)+2\\sin(6000\\pi t)$ and expand with $\\cos(a+b)=\\cos a\\cos b-\\sin a\\sin b$. $$s(t)=\\tfrac12\\bigl[m(t)\\cos(2\\pi f_ct)-\\hat m(t)\\sin(2\\pi f_ct)\\bigr]$$<br>'
     +'<b>Solution — (b).</b> $$P_s=\\frac{3^2+1^2}{2}=5\\text{ W},\\qquad P_n=10^{-8}\\times2\\times3000=6\\times10^{-5}\\text{ W}$$ $$\\text{SNR}_2=\\frac{5}{6\\times10^{-5}}=8.33\\times10^{4}\\ \\ (49.2\\text{ dB})$$<br>'
     +'<b>Solution — (c).</b> $$y_s(t)=3\\cos(2000\\pi t)+\\cos(6000\\pi t)=\\tfrac12m(t),\\qquad P_{y_s}=\\frac{3^2+1^2}{2}=5\\text{ W}$$ The noise band lies on one side of $f_c$. Its two shifted copies give $n_I$ the PSD $N_0/2$ on $0.5<|f|<3.5$ kHz. $$P_{n_I}=10^{-8}\\times2\\times3000=6\\times10^{-5}\\text{ W}$$ $$\\text{SNR}_o=\\frac{5}{6\\times10^{-5}}=8.33\\times10^{4}\\ \\ (49.2\\text{ dB})$$<br>'
     +'<b>Solution — (d).</b> The message band is $W=3$ kHz. $$\\frac{P_R}{N_0W}=\\frac{5}{2\\times10^{-8}\\times3000}=8.33\\times10^{4}$$ SSB reaches the baseband SNR. With $H_2$ $4$ kHz wide, $P_n=10^{-8}\\times2\\times4000=8\\times10^{-5}$ W. $$\\text{SNR}_o=\\frac{5}{8\\times10^{-5}}=6.25\\times10^{4}\\ \\ (48.0\\text{ dB})$$ The extra $1$ kHz of noise costs $1.25$ dB.<br>'
     +'<b>Check.</b> The mixer with $2\\cos$ keeps the power of the signal and of the noise. So the SNR after $H_2$ equals the output SNR, the SSB result.',
  figSol: () => plot({xr:[-4,5], yr:[0,3.8], xl:'f-f_c\\;(\\text{kHz})', yl:'\\text{amplitude}', xs:1, yt:[1,2,3],
      ar:[[f=>3.5, 0.5, 3.5, C.dec.mid]],
      st:[[[[-3,1],[-1,3],[1,3],[3,1]], C.muted], [[[1,3],[3,1]], C.out]],
      draw:a=>{ a.note(3.6, 3.5, 'H_2', {tex:true, anchor:'start', color:C.muted, fs:14});
                a.note(-2.9, 3.3, '\\text{removed}', {tex:true, anchor:'start', color:C.muted, fs:14}); }}),
  err:'Common error: scale the signal by the mixer $2\\cos$ but take the output noise as $\\tfrac14P_n$, as for a mixer with $\\cos$. Use the same local carrier for both: here $P_{n_I}=P_n$.',
  teach:'Compare with the vestigial question, where the two $1$ kHz lines add and the detector gains $1.1$ dB. With one sideband nothing adds, and the SNR passes through the detector unchanged.' },

/* ---- a lower-sideband system with a phase error ------------------------ */
{ id:'D5-09', module:'M5', type:'sideband', src:'S1617 Final Q4',
  stem:'An SSB system sends the lower sideband of $u(t)=m(t)\\cos(2\\pi f_ct)$, with $f_c=150$ kHz and $m(t)=2\\cos(4000\\pi t)+3\\cos(10^4\\pi t)$. An ideal filter that passes $f_c-6<|f|<f_c$ kHz forms $s(t)$. White noise of PSD $N_0/2=2.5\\times10^{-9}$ W/Hz is added. An ideal BPF $H_2$ passes $f_c-5.5<|f|<f_c-1.5$ kHz. The receiver multiplies by $2\\cos(2\\pi f_ct+\\phi)$ and applies an ideal LPF of cut-off $6$ kHz. According to the information given above,',
  parts:['[6 pts] Find $s(t)$ and its power.',
         '[6 pts] Find the noise power and the SNR at the output of $H_2$.',
         '[6 pts] For $\\phi=0$, find the LPF output and its SNR in dB.',
         '[7 pts] For $\\phi=\\pi/6$, find the output signal, its power and the output SNR. What does the phase error change?'],
  sol:'<b>Given.</b> $u(t)$ has lines of amplitude $1$ at $f_c\\pm2$ kHz and $1.5$ at $f_c\\pm5$ kHz. $N_0/2=2.5\\times10^{-9}$ W/Hz. $H_2$ is $4$ kHz wide on each side.<br>'
     +'<b>Find.</b> $s(t)$, its power, the SNR after $H_2$, and the output for $\\phi=0$ and $\\phi=\\pi/6$.<br>'
     +'<b>Method.</b> Keep the lower lines. Mix each line with the local carrier and keep the difference frequency. Write the noise as $n_I\\cos-n_Q\\sin$ and mix it the same way.<br>'
     +'<b>Solution — (a).</b> $$u(t)=\\cos2\\pi(f_c\\pm2000)t+1.5\\cos2\\pi(f_c\\pm5000)t\\quad(\\text{both signs})$$ $$s(t)=\\cos2\\pi(f_c-2000)t+1.5\\cos2\\pi(f_c-5000)t$$ $$P_s=\\frac{1^2+1.5^2}{2}=1.625\\text{ W}$$<br>'
     +'<b>Solution — (b).</b> $$P_n=2.5\\times10^{-9}\\times2\\times4000=2\\times10^{-5}\\text{ W}$$ $$\\text{SNR}_2=\\frac{1.625}{2\\times10^{-5}}=8.125\\times10^{4}\\ \\ (49.1\\text{ dB})$$<br>'
     +'<b>Solution — (c).</b> $$y_s(t)=\\cos(4000\\pi t)+1.5\\cos(10^4\\pi t)=\\tfrac12m(t),\\qquad P_{y_s}=1.625\\text{ W}$$ $n_I$ has the PSD $N_0/2$ on $1.5<|f|<5.5$ kHz, so $P_{n_I}=2\\times10^{-5}$ W. $$\\text{SNR}_o=8.125\\times10^{4}\\ \\ (49.1\\text{ dB})$$<br>'
     +'<b>Solution — (d).</b> A line at $f_c-f_k$ times $2\\cos(2\\pi f_ct+\\phi)$ leaves $\\cos(2\\pi f_kt+\\phi)$. $$y_s(t)=\\cos(4000\\pi t+\\phi)+1.5\\cos(10^4\\pi t+\\phi),\\qquad P_{y_s}=1.625\\text{ W}$$ The noise term is $n_I\\cos\\phi+n_Q\\sin\\phi$. Here $E[n_I(t)n_Q(t)]=0$ and $P_{n_I}=P_{n_Q}=2\\times10^{-5}$ W. $$P_{n_o}=2\\times10^{-5}\\bigl(\\cos^2\\phi+\\sin^2\\phi\\bigr)=2\\times10^{-5}\\text{ W}$$ The SNR stays $8.125\\times10^{4}$. The phase error changes the waveform: every tone gets the same phase $\\pi/6$, which is a different time shift for each. The $2$ kHz tone moves by $41.7\\ \\mu$s and the $5$ kHz tone by $16.7\\ \\mu$s. Speech tolerates this, but a pulse shape would not survive it.<br>'
     +'<b>Check.</b> $y_s=\\tfrac12[m\\cos\\phi-\\hat m\\sin\\phi]$ and $E[m\\hat m]=0$. So $P_{y_s}=\\tfrac14P_m(\\cos^2\\phi+\\sin^2\\phi)=\\tfrac14\\times6.5=1.625$ W.',
  figSol: () => plot({xr:[0,1], yr:[-3,4.4], xl:'t\\;(\\text{ms})', yl:'y_s(t)', xs:0.2, yt:[-2,0,2],
      cs:[[t=>Math.cos(TAU*2*t) + 1.5*Math.cos(TAU*5*t), C.out],
          [t=>Math.cos(TAU*2*t + Math.PI/6) + 1.5*Math.cos(TAU*5*t + Math.PI/6), C.err, '6 5']],
      draw:a=>{ a.note(0.99, 4.0, '\\phi=0', {tex:true, anchor:'end', color:C.out, fs:14});
                a.note(0.99, 3.3, '\\phi=\\pi/6', {tex:true, anchor:'end', color:C.err, fs:14}); }}),
  err:'Common error: treat SSB like DSB-SC and multiply the signal power by $\\cos^2\\phi=0.75$, a $1.25$ dB loss. In SSB the in-phase part lost to $\\cos\\phi$ returns as the quadrature part $\\hat m\\sin\\phi$.',
  teach:'DSB-SC with the same $\\phi$ keeps its waveform but loses $\\cos^2\\phi$, or $1.25$ dB, of signal power. SSB keeps the power and distorts the waveform.' },

/* ---- an AM signal given by its lines ---------------------------------- */
{ id:'D5-10', module:'M5', type:'amwave', src:'S1718 Final Q1',
  stem:'A received conventional AM signal is $r(t)=25\\cos(2\\pi f_ct)+5\\cos2\\pi(f_c-4000)t+5\\cos2\\pi(f_c+4000)t$ mV. Powers are mean-square values. The message is a single tone of $4$ kHz, and an envelope detector follows an ideal bandpass filter of width $8$ kHz. The channel adds white noise of PSD $N_0/2=10^{-12}$ W/Hz. According to the information given above,',
  parts:['[6 pts] Write $r(t)$ as $A_c[1+a\\cos(2\\pi f_mt)]\\cos(2\\pi f_ct)$, and find $a$ and $P_{m_n}$.',
         '[5 pts] Find the efficiency $\\eta$.',
         '[7 pts] Find the received power and $(S/N)_b$.',
         '[7 pts] Find the output SNR in dB. Find the received power a DSB-SC system would need for the same output SNR.'],
  sol:'<b>Given.</b> A carrier of $25$ mV, two side lines of $5$ mV at $\\pm4$ kHz, $W=4$ kHz, $N_0/2=10^{-12}$ W/Hz.<br>'
     +'<b>Find.</b> $a$, $P_{m_n}$, $\\eta$, $P_R$, $(S/N)_b$, the output SNR and the DSB-SC power.<br>'
     +'<b>Method.</b> Combine the side lines with product to sum. Read $a$ and $P_{m_n}$, compute $\\eta$, and multiply $(S/N)_b$ by it.<br>'
     +'<b>Solution — (a).</b> Use $5\\cos(x-y)+5\\cos(x+y)=10\\cos x\\cos y$. $$r(t)=25\\cos(2\\pi f_ct)+10\\cos(8000\\pi t)\\cos(2\\pi f_ct)$$ $$r(t)=25\\bigl[1+0.4\\cos(8000\\pi t)\\bigr]\\cos(2\\pi f_ct)\\ \\text{mV}$$ So $a=0.4$ and $m_n(t)=\\cos(8000\\pi t)$, with $P_{m_n}=\\tfrac12$.<br>'
     +'<b>Solution — (b).</b> $$\\eta=\\frac{a^2P_{m_n}}{1+a^2P_{m_n}}=\\frac{0.16\\times0.5}{1+0.08}=\\frac{0.08}{1.08}=0.0741$$<br>'
     +'<b>Solution — (c).</b> $$P_R=\\frac{(0.025)^2}{2}+2\\times\\frac{(0.005)^2}{2}=3.125\\times10^{-4}+2.5\\times10^{-5}=3.375\\times10^{-4}\\text{ W}$$ $$N_0W=2\\times10^{-12}\\times4000=8\\times10^{-9}\\text{ W}$$ $$\\Bigl(\\frac SN\\Bigr)_b=\\frac{3.375\\times10^{-4}}{8\\times10^{-9}}=4.22\\times10^{4}\\ \\ (46.3\\text{ dB})$$<br>'
     +'<b>Solution — (d).</b> $(S/N)_b$ is far above threshold, so the envelope detector gives the coherent result. $$\\Bigl(\\frac SN\\Bigr)_o=0.0741\\times4.22\\times10^{4}=3125\\ \\ (34.9\\text{ dB})$$ DSB-SC has gain $1$. $$P_R=3125\\times8\\times10^{-9}=2.5\\times10^{-5}\\text{ W}$$ This is $13.5$ times, or $11.3$ dB, less than the AM signal.<br>'
     +'<b>Check.</b> The side lines carry $2.5\\times10^{-5}$ W, and $2.5\\times10^{-5}/3.375\\times10^{-4}=0.0741=\\eta$. DSB-SC needs exactly the sideband power.',
  figSol: () => plot({xr:[-6,6], yr:[0,30], xl:'f-f_c\\;(\\text{kHz})', yl:'\\text{amplitude (mV)}', xs:2, yt:[5,10,15,20,25],
      st:[[[[-4,5],[4,5]], C.out], [[[0,25]], C.in]],
      draw:a=>{ a.note(0.4, 26.5, '\\text{carrier}', {tex:true, anchor:'start', color:C.in, fs:14});
                a.note(4.3, 7.5, 'aA_c/2', {tex:true, anchor:'start', color:C.out, fs:14}); }}),
  err:'Common error: read $a=5/25=0.2$. Each side line carries $aA_c/2$, so $a=2\\times5/25=0.4$.',
  teach:'The DSB-SC power equals the sideband power of the AM signal. The carrier holds $92.6\\%$ of the power and no information.' },

/* ---- a two-tone AM transmitter ---------------------------------------- */
{ id:'D5-11', module:'M5', type:'amwave', src:'S1718 Final Q1',
  stem:'A conventional AM transmitter sends $u(t)=10\\bigl[1+0.4\\cos(4000\\pi t)+0.3\\cos(6000\\pi t)\\bigr]\\cos(2\\pi f_ct)$ V. Powers are mean-square values. The channel attenuates the power by $60$ dB and adds white noise of PSD $N_0/2=5\\times10^{-13}$ W/Hz. The receiver uses an envelope detector, and the message bandwidth is $W=3$ kHz. According to the information given above,',
  parts:['[6 pts] Find the modulation index $a$, the normalized message $m_n(t)$ and $P_{m_n}$.',
         '[6 pts] Find the transmitted power and the efficiency $\\eta$.',
         '[7 pts] Find $(S/N)_b$ and the output SNR in dB.',
         '[6 pts] Both tone amplitudes are scaled so that $a=1$, and the transmitted power is held at its value in (b). Find the new output SNR and the gain in dB.'],
  sol:'<b>Given.</b> $A_c=10$ V, a two-tone message, $60$ dB loss, $N_0/2=5\\times10^{-13}$ W/Hz, $W=3$ kHz.<br>'
     +'<b>Find.</b> $a$, $P_{m_n}$, $P_T$, $\\eta$, $(S/N)_b$, the output SNR, and the gain at $a=1$.<br>'
     +'<b>Method.</b> The index is the peak of the whole message term. Normalize, find $\\eta$, then multiply $(S/N)_b$ by $\\eta$.<br>'
     +'<b>Solution — (a).</b> Both cosines reach $1$ at $t=0$, so the peak is $0.4+0.3=0.7$. $$a=0.7,\\qquad m_n(t)=\\frac{0.4\\cos(4000\\pi t)+0.3\\cos(6000\\pi t)}{0.7}$$ $$P_{m_n}=\\frac{(0.4^2+0.3^2)/2}{0.7^2}=\\frac{0.125}{0.49}=0.2551$$<br>'
     +'<b>Solution — (b).</b> $a^2P_{m_n}=0.125$. $$P_T=\\frac{A_c^2}{2}\\bigl(1+a^2P_{m_n}\\bigr)=50\\times1.125=56.25\\text{ W}$$ $$\\eta=\\frac{0.125}{1.125}=0.111$$<br>'
     +'<b>Solution — (c).</b> $$P_R=56.25\\times10^{-6}=5.625\\times10^{-5}\\text{ W},\\qquad N_0W=10^{-12}\\times3000=3\\times10^{-9}\\text{ W}$$ $$\\Bigl(\\frac SN\\Bigr)_b=\\frac{5.625\\times10^{-5}}{3\\times10^{-9}}=1.875\\times10^{4}\\ \\ (42.7\\text{ dB})$$ $$\\Bigl(\\frac SN\\Bigr)_o=0.111\\times1.875\\times10^{4}=2083\\ \\ (33.2\\text{ dB})$$<br>'
     +'<b>Solution — (d).</b> Scaling the tones keeps $P_{m_n}=0.2551$, so $a^2P_{m_n}=0.2551$. $$\\eta=\\frac{0.2551}{1.2551}=0.2033$$ $(S/N)_b$ stays $1.875\\times10^{4}$, since $P_T$ is held. $$\\Bigl(\\frac SN\\Bigr)_o=0.2033\\times1.875\\times10^{4}=3811\\ \\ (35.8\\text{ dB})$$ $$10\\log_{10}\\frac{0.2033}{0.1111}=2.62\\text{ dB}$$<br>'
     +'<b>Check.</b> The sidebands carry $\\eta P_T=0.111\\times56.25=6.25$ W. Directly, the tones of $4$ V and $3$ V give side lines of $2$ V and $1.5$ V: $2\\times\\frac{2^2}{2}+2\\times\\frac{1.5^2}{2}=6.25$ W.',
  figSol: () => plot({xr:[0,1], yr:[0,0.25], xl:'a', yl:'\\eta', xs:0.2, yt:[0.1,0.2], yf:v=>v.toFixed(1),
      cs:[[a=>0.2551*a*a/(1+0.2551*a*a), C.out]],
      draw:a=>{ a.point(0.7, 0.1111, {color:C.out, r:5});
                a.point(1, 0.2033, {color:C.err, r:5});
                a.note(0.68, 0.135, '0.111', {tex:true, anchor:'end', color:C.out, fs:14});
                a.note(0.97, 0.225, '0.203', {tex:true, anchor:'end', color:C.err, fs:14}); }}),
  err:'Common error: use $a=0.4$, the larger tone alone. The index is the peak of the whole message, $0.4+0.3=0.7$.',
  teach:'Raising $a$ to $1$ almost doubles $\\eta$, yet $\\eta$ is only $0.20$. With this two-tone message, four-fifths of the AM power stays in the carrier.' },

/* ---- the transmitter power of DSB-SC, SSB and AM ---------------------- */
{ id:'D5-12', module:'M5', type:'txpower', src:'PS P6.4',
  stem:'A message $m(t)$ has amplitudes uniformly distributed on $[-2,2]$ and bandwidth $W=1$ MHz. The channel attenuates the power by $80$ dB and adds white noise of PSD $N_0/2=10^{-14}$ W/Hz. The output SNR must be $35$ dB. According to the information given above,',
  parts:['[5 pts] Find $P_M$, $\\max|m(t)|$ and $P_{m_n}$.',
         '[6 pts] Find the transmitter power for DSB-SC.',
         '[6 pts] Find the transmitter power for SSB.',
         '[8 pts] Find the transmitter power for conventional AM with $a=0.6$, and the factor by which it exceeds the DSB-SC power.'],
  sol:'<b>Given.</b> $m$ uniform on $[-2,2]$, $W=10^6$ Hz, $80$ dB loss, $N_0/2=10^{-14}$ W/Hz, $(S/N)_o=35$ dB, $a=0.6$.<br>'
     +'<b>Find.</b> $P_{m_n}$ and $P_T$ for DSB-SC, SSB and AM.<br>'
     +'<b>Method.</b> Divide the target by each system\'s gain for $(S/N)_b$. Multiply by $N_0W$ for $P_R$, then by the loss for $P_T$.<br>'
     +'<b>Solution — (a).</b> The density is $\\tfrac14$ on $[-2,2]$. $$P_M=\\int_{-2}^{2}\\frac{x^2}{4}\\,dx=\\frac14\\cdot\\frac{16}{3}=\\frac43,\\qquad\\max|m|=2,\\qquad P_{m_n}=\\frac{4/3}{2^2}=\\frac13$$<br>'
     +'<b>Solution — (b).</b> DSB-SC has gain $1$, so $(S/N)_b=10^{3.5}=3162$. $$N_0W=2\\times10^{-14}\\times10^{6}=2\\times10^{-8}\\text{ W}$$ $$P_R=3162\\times2\\times10^{-8}=6.32\\times10^{-5}\\text{ W},\\qquad P_T=10^{8}P_R=6325\\text{ W}$$<br>'
     +'<b>Solution — (c).</b> SSB also has gain $1$. $$P_T=6325\\text{ W}$$ It needs only the bandwidth $W$, half that of DSB-SC.<br>'
     +'<b>Solution — (d).</b> $$a^2P_{m_n}=0.36\\times\\tfrac13=0.12,\\qquad\\eta=\\frac{0.12}{1.12}=0.1071$$ $$P_T=\\frac{6325}{0.1071}=5.90\\times10^{4}\\text{ W}$$ The factor is $1/\\eta=9.33$, or $9.7$ dB.<br>'
     +'<b>Check.</b> In decibels: $35+10\\log_{10}(2\\times10^{-8})+80=35-77.0+80=38.0$ dBW, which is $6.3$ kW. Adding $9.7$ dB gives $47.7$ dBW, or $59$ kW.',
  figSol: () => plot({xr:[0.4,3.6], yr:[0,55], xl:'\\text{system}', yl:'P_T\\;(\\text{dBW})', xt:[1,2,3], xf:v=>['','DSB-SC','SSB','AM'][v]||'', yt:[10,20,30,40,50],
      st:[[[[1,38.0],[2,38.0]], C.out], [[[3,47.7]], C.err]],
      draw:a=>{ a.note(1.08, 41, '38.0', {tex:true, anchor:'start', color:C.out, fs:14});
                a.note(2.62, 50.7, '47.7', {tex:true, anchor:'end', color:C.err, fs:14}); }}),
  err:'Common error: take $P_{m_n}=P_M=4/3$. The normalized message has peak $1$, so $P_{m_n}=P_M/4=1/3$. With $4/3$, $\\eta$ would come out as $0.32$.',
  teach:'The power is large because $W=1$ MHz and the noise power $N_0W$ grows with the bandwidth. A $10$ kHz message would need only $63$ W for DSB-SC.' },

/* ---- an FM receiver with a squared-cosine message ---------------------- */
{ id:'D5-13', module:'M5', type:'anglesnr', src:'S1718 MT2 Q1',
  stem:'The message $m(t)=6\\cos^2(2000\\pi t)-3$ V frequency-modulates a carrier with modulation index $\\beta_f=4$. The received FM signal has amplitude $A_c=20$ mV, and the channel adds white noise of PSD $N_0/2=10^{-11}$ W/Hz. Powers are mean-square values. According to the information given above,',
  parts:['[5 pts] Write $m(t)$ as a single tone, and find $W$, $\\max|m(t)|$ and $P_{m_n}$.',
         '[6 pts] Find the deviation constant $k_f$ and the bandwidth $B_c$.',
         '[8 pts] Find the output signal power, the output noise power and the output SNR in dB.',
         '[6 pts] A PM system with $\\beta_p=4$ is used instead. Find its output SNR and compare.'],
  sol:'<b>Given.</b> $m(t)=6\\cos^2(2000\\pi t)-3$, $\\beta_f=4$, $A_c=0.02$ V, $N_0/2=10^{-11}$ W/Hz.<br>'
     +'<b>Find.</b> $W$, $P_{m_n}$, $k_f$, $B_c$, the two output powers and the SNR, and the PM result.<br>'
     +'<b>Method.</b> Reduce $m$ to a tone with $\\cos^2x=\\tfrac12(1+\\cos2x)$. Use $P_{so}=k_f^2P_M$ and $P_{no}=2N_0W^3/(3A_c^2)$, then check against $3\\beta_f^2P_{m_n}(S/N)_b$.<br>'
     +'<b>Solution — (a).</b> $$m(t)=6\\cdot\\tfrac12\\bigl[1+\\cos(4000\\pi t)\\bigr]-3=3\\cos(4000\\pi t)$$ So $W=2$ kHz and $\\max|m|=3$ V. $$P_M=\\frac{3^2}{2}=4.5,\\qquad P_{m_n}=\\frac{4.5}{9}=0.5$$<br>'
     +'<b>Solution — (b).</b> $$k_f=\\frac{\\beta_fW}{\\max|m|}=\\frac{4\\times2000}{3}=2667\\text{ Hz/V}$$ $$B_c=2(\\beta_f+1)W=2\\times5\\times2000=20\\text{ kHz}$$<br>'
     +'<b>Solution — (c).</b> $$P_{so}=k_f^2P_M=2667^2\\times4.5=3.2\\times10^{7}\\text{ Hz}^2$$ $$P_{no}=\\frac{2N_0W^3}{3A_c^2}=\\frac{2\\times2\\times10^{-11}\\times(2000)^3}{3\\times(0.02)^2}=266.7\\text{ Hz}^2$$ $$\\Bigl(\\frac SN\\Bigr)_o=\\frac{3.2\\times10^{7}}{266.7}=1.2\\times10^{5}\\ \\ (50.8\\text{ dB})$$<br>'
     +'<b>Solution — (d).</b> $$\\Bigl(\\frac SN\\Bigr)_b=\\frac{A_c^2/2}{N_0W}=\\frac{2\\times10^{-4}}{2\\times10^{-11}\\times2000}=5000$$ $$\\Bigl(\\frac SN\\Bigr)_{PM}=\\beta_p^2P_{m_n}\\Bigl(\\frac SN\\Bigr)_b=16\\times0.5\\times5000=4\\times10^{4}\\ \\ (46.0\\text{ dB})$$ FM is $3$ times, or $4.8$ dB, better at the same index.<br>'
     +'<b>Check.</b> $3\\beta_f^2P_{m_n}(S/N)_b=3\\times16\\times0.5\\times5000=1.2\\times10^{5}$, as in (c). The threshold is $20(\\beta_f+1)=100$, well below $5000$.',
  figSol: () => plot({xr:[0.4,3.6], yr:[0,60], xl:'\\text{receiver}', yl:'(S/N)\\;(\\text{dB})', xt:[1,2,3], xf:v=>['','baseband','PM','FM'][v]||'', yt:[10,20,30,40,50],
      st:[[[[1,37.0]], C.muted], [[[2,46.0]], C.in], [[[3,50.8]], C.out]],
      draw:a=>{ a.note(1.08, 39.5, '37.0', {tex:true, anchor:'start', color:C.muted, fs:14});
                a.note(2.08, 48.5, '46.0', {tex:true, anchor:'start', color:C.in, fs:14});
                a.note(2.92, 54.5, '50.8', {tex:true, anchor:'end', color:C.out, fs:14}); }}),
  err:'Common error: take $\\max|m|=6$ from the coefficient of $\\cos^2$. The constant $-3$ shifts the message to $3\\cos(4000\\pi t)$, whose peak is $3$.',
  teach:'Ask what the factor $3$ between FM and PM comes from. It is $\\int_{-W}^{W}f^2df$ against $W^2\\int_{-W}^{W}df$: the FM noise grows as $f^2$ but averages to a third of its edge value.' },

/* ---- an FM receiver with a two-tone message ---------------------------- */
{ id:'D5-14', module:'M5', type:'anglesnr', src:'S1617 MT2 Q1',
  stem:'The message $m(t)=3\\cos(2000\\pi t)+3\\cos(6000\\pi t)$ V frequency-modulates a carrier with modulation index $\\beta_f=5$. The received signal has amplitude $A_c=10$ mV, and the channel adds white noise of PSD $N_0/2=2.5\\times10^{-12}$ W/Hz. Powers are mean-square values. According to the information given above,',
  parts:['[5 pts] Find $W$, $\\max|m(t)|$, $P_M$ and $P_{m_n}$.',
         '[6 pts] Find $k_f$, the bandwidth $B_c$ and $(S/N)_b$.',
         '[7 pts] Find the output SNR in dB, and check the threshold.',
         '[7 pts] Find the output noise PSD at $1$ kHz and at $3$ kHz. Which tone is received with more noise around it, and by what factor?'],
  sol:'<b>Given.</b> Two tones of $3$ V at $1$ and $3$ kHz, $\\beta_f=5$, $A_c=0.01$ V, $N_0/2=2.5\\times10^{-12}$ W/Hz.<br>'
     +'<b>Find.</b> $P_{m_n}$, $k_f$, $B_c$, $(S/N)_b$, the output SNR, and the noise PSD at each tone.<br>'
     +'<b>Method.</b> Both tones peak together at $t=0$. Compute $(S/N)_b$, multiply by $3\\beta_f^2P_{m_n}$, and read the output noise PSD $N_0f^2/A_c^2$.<br>'
     +'<b>Solution — (a).</b> $W=3$ kHz, the higher tone. Both cosines equal $1$ at $t=0$, so $\\max|m|=6$ V. $$P_M=\\frac{3^2}{2}+\\frac{3^2}{2}=9,\\qquad P_{m_n}=\\frac{9}{6^2}=0.25$$<br>'
     +'<b>Solution — (b).</b> $$k_f=\\frac{\\beta_fW}{\\max|m|}=\\frac{5\\times3000}{6}=2500\\text{ Hz/V},\\qquad B_c=2(5+1)\\times3=36\\text{ kHz}$$ $$\\Bigl(\\frac SN\\Bigr)_b=\\frac{(0.01)^2/2}{5\\times10^{-12}\\times3000}=\\frac{5\\times10^{-5}}{1.5\\times10^{-8}}=3333\\ \\ (35.2\\text{ dB})$$<br>'
     +'<b>Solution — (c).</b> $$\\Bigl(\\frac SN\\Bigr)_o=3\\beta_f^2P_{m_n}\\Bigl(\\frac SN\\Bigr)_b=3\\times25\\times0.25\\times3333=6.25\\times10^{4}\\ \\ (48.0\\text{ dB})$$ The threshold is $20(\\beta_f+1)=120$, far below $3333$.<br>'
     +'<b>Solution — (d).</b> $$\\frac{N_0}{A_c^2}=\\frac{5\\times10^{-12}}{10^{-4}}=5\\times10^{-8}$$ $$S_{n_o}(1000)=5\\times10^{-8}\\times10^{6}=0.05\\text{ Hz}^2/\\text{Hz},\\qquad S_{n_o}(3000)=5\\times10^{-8}\\times9\\times10^{6}=0.45\\text{ Hz}^2/\\text{Hz}$$ The $3$ kHz tone sits in $9$ times the noise density. The two tones have equal power, so the upper one is received with $9.5$ dB less local SNR.<br>'
     +'<b>Check.</b> Integrate the noise PSD directly: $\\frac{2N_0W^3}{3A_c^2}=\\frac{2\\times5\\times10^{-12}\\times2.7\\times10^{10}}{3\\times10^{-4}}=900$ Hz$^2$. The signal is $k_f^2P_M=2500^2\\times9=5.625\\times10^{7}$ Hz$^2$, and the ratio is $6.25\\times10^{4}$.',
  figSol: () => plot({xr:[-3.5,3.5], yr:[0,0.6], xl:'f\\;(\\text{kHz})', yl:'S_{n_o}(f)\\;(\\text{Hz}^2/\\text{Hz})', xs:1, yt:[0.2,0.4], yf:v=>v.toFixed(1),
      ar:[[f=>Math.abs(f)<3 ? 0.05*f*f : 0, -3, 3, C.dec.mid]],
      cs:[[f=>Math.abs(f)<3 ? 0.05*f*f : NaN, C.noise]],
      draw:a=>{ a.point(1, 0.05, {color:C.out, r:5}); a.point(3, 0.45, {color:C.err, r:5});
                a.note(1.15, 0.12, '0.05', {tex:true, anchor:'start', color:C.out, fs:14});
                a.note(2.85, 0.51, '0.45', {tex:true, anchor:'end', color:C.err, fs:14}); }}),
  err:'Common error: take $\\max|m|=3$, the amplitude of one tone. The tones are in phase at $t=0$, so the peak is $6$ and $P_{m_n}=0.25$, not $1$.',
  teach:'The ratio $9$ is $(3/1)^2$. This uneven noise is the reason for pre-emphasis: boost the upper tones before the modulator and cut them back after the discriminator.' },

/* ---- a PM wave read as PM and as FM ----------------------------------- */
{ id:'D5-15', module:'M5', type:'anglesnr', src:'S1617 Final Q1',
  stem:'A PM transmitter with $k_p=1.5$ rad/V produces $s(t)=0.02\\cos\\bigl(4\\pi\\times10^{6}t+3\\cos(4000\\pi t)\\bigr)$ V. The channel adds white noise of PSD $N_0/2=10^{-13}$ W/Hz, and the received amplitude is that of $s(t)$. Powers are mean-square values. According to the information given above,',
  parts:['[6 pts] Find $m(t)$, $\\beta_p$, $W$ and the bandwidth $B_c$.',
         '[6 pts] Find the received power and $(S/N)_b$.',
         '[7 pts] Find the output signal power, the output noise power and the output SNR of the PM receiver in dB.',
         '[6 pts] The same $s(t)$ is fed to an FM receiver, as if it came from an FM modulator with a tone message. Find that output SNR and compare.'],
  sol:'<b>Given.</b> $A_c=0.02$ V, phase $3\\cos(4000\\pi t)$, $k_p=1.5$ rad/V, $N_0/2=10^{-13}$ W/Hz.<br>'
     +'<b>Find.</b> $m$, $\\beta_p$, $B_c$, $(S/N)_b$, the PM output SNR, and the FM output SNR.<br>'
     +'<b>Method.</b> For PM the phase is $k_pm(t)$. Use $P_{so}=k_p^2P_M$ and $P_{no}=2N_0W/A_c^2$. For FM, the output is the frequency deviation $\\frac{1}{2\\pi}\\frac{d\\phi}{dt}$.<br>'
     +'<b>Solution — (a).</b> $$k_pm(t)=3\\cos(4000\\pi t)\\ \\Longrightarrow\\ m(t)=2\\cos(4000\\pi t)\\text{ V}$$ $$\\beta_p=k_p\\max|m|=1.5\\times2=3,\\qquad W=2\\text{ kHz},\\qquad B_c=2(3+1)\\times2=16\\text{ kHz}$$<br>'
     +'<b>Solution — (b).</b> $$P_R=\\frac{(0.02)^2}{2}=2\\times10^{-4}\\text{ W},\\qquad\\Bigl(\\frac SN\\Bigr)_b=\\frac{2\\times10^{-4}}{2\\times10^{-13}\\times2000}=5\\times10^{5}\\ \\ (57.0\\text{ dB})$$<br>'
     +'<b>Solution — (c).</b> $$P_{so}=k_p^2P_M=2.25\\times2=4.5\\text{ rad}^2,\\qquad P_{no}=\\frac{2N_0W}{A_c^2}=\\frac{2\\times2\\times10^{-13}\\times2000}{4\\times10^{-4}}=2\\times10^{-6}\\text{ rad}^2$$ $$\\Bigl(\\frac SN\\Bigr)_o=\\frac{4.5}{2\\times10^{-6}}=2.25\\times10^{6}\\ \\ (63.5\\text{ dB})$$<br>'
     +'<b>Solution — (d).</b> The FM receiver outputs the frequency deviation. $$\\frac{1}{2\\pi}\\frac{d}{dt}\\bigl[3\\cos(4000\\pi t)\\bigr]=-6000\\sin(4000\\pi t)\\text{ Hz}$$ The peak deviation is $6$ kHz, so $\\beta_f=6000/2000=3$. $$P_{so}=\\frac{6000^2}{2}=1.8\\times10^{7}\\text{ Hz}^2,\\qquad P_{no}=\\frac{2N_0W^3}{3A_c^2}=\\frac{2\\times2\\times10^{-13}\\times8\\times10^{9}}{3\\times4\\times10^{-4}}=2.667\\text{ Hz}^2$$ $$\\Bigl(\\frac SN\\Bigr)_o=\\frac{1.8\\times10^{7}}{2.667}=6.75\\times10^{6}\\ \\ (68.3\\text{ dB})$$ The FM receiver gives $3$ times, or $4.8$ dB, more.<br>'
     +'<b>Check.</b> $\\beta_p^2P_{m_n}(S/N)_b=9\\times0.5\\times5\\times10^{5}=2.25\\times10^{6}$ and $3\\beta_f^2P_{m_n}(S/N)_b=6.75\\times10^{6}$. Both agree with the direct powers.',
  figSol: () => plot({xr:[0.4,3.6], yr:[0,80], xl:'\\text{receiver}', yl:'(S/N)\\;(\\text{dB})', xt:[1,2,3], xf:v=>['','baseband','PM','FM'][v]||'', yt:[20,40,60],
      st:[[[[1,57.0]], C.muted], [[[2,63.5]], C.in], [[[3,68.3]], C.out]],
      draw:a=>{ a.note(1.08, 60.5, '57.0', {tex:true, anchor:'start', color:C.muted, fs:14});
                a.note(2.08, 67, '63.5', {tex:true, anchor:'start', color:C.in, fs:14});
                a.note(2.92, 73, '68.3', {tex:true, anchor:'end', color:C.out, fs:14}); }}),
  err:'Common error: read $m(t)=3\\cos(4000\\pi t)$ from the phase. The phase is $k_pm(t)$, so $m=3/1.5=2$ V at its peak.',
  teach:'For a tone, the PM index and the FM index of the same wave are equal. The receivers differ: the FM discriminator sees noise rising as $f^2$, which averages to a third of its edge value.' },

/* ---- narrowband FM against baseband ----------------------------------- */
{ id:'D5-16', module:'M5', type:'anglesnr', src:'S1718 Final Q2',
  stem:'An FM transmitter with a tone message produces $s(t)=0.01\\cos\\bigl(2\\pi f_ct+0.6\\sin(4000\\pi t)\\bigr)$ V. The channel adds white noise of PSD $N_0/2=10^{-12}$ W/Hz, and the received amplitude is that of $s(t)$. Powers are mean-square values. According to the information given above,',
  parts:['[6 pts] Find the message frequency, the peak frequency deviation, $\\beta_f$ and the bandwidth $B_c$.',
         '[5 pts] Find $(S/N)_b$.',
         '[7 pts] Find the output SNR in dB and compare it with $(S/N)_b$.',
         '[7 pts] Find the index at which FM gives the baseband SNR. What does this say about narrowband FM?'],
  sol:'<b>Given.</b> $A_c=0.01$ V, phase $0.6\\sin(4000\\pi t)$, a tone message, $N_0/2=10^{-12}$ W/Hz.<br>'
     +'<b>Find.</b> $\\beta_f$, $B_c$, $(S/N)_b$, the output SNR, and the break-even index.<br>'
     +'<b>Method.</b> Differentiate the phase for the frequency deviation. Then use $(S/N)_o=3\\beta_f^2P_{m_n}(S/N)_b$ with $P_{m_n}=\\tfrac12$.<br>'
     +'<b>Solution — (a).</b> The message frequency is $2$ kHz, so $W=2$ kHz. $$\\frac{1}{2\\pi}\\frac{d}{dt}\\bigl[0.6\\sin(4000\\pi t)\\bigr]=1200\\cos(4000\\pi t)\\text{ Hz}$$ The peak deviation is $1200$ Hz. $$\\beta_f=\\frac{1200}{2000}=0.6,\\qquad B_c=2(0.6+1)\\times2000=6.4\\text{ kHz}$$<br>'
     +'<b>Solution — (b).</b> $$\\Bigl(\\frac SN\\Bigr)_b=\\frac{(0.01)^2/2}{2\\times10^{-12}\\times2000}=\\frac{5\\times10^{-5}}{4\\times10^{-9}}=12500\\ \\ (41.0\\text{ dB})$$<br>'
     +'<b>Solution — (c).</b> $$\\Bigl(\\frac SN\\Bigr)_o=3\\times0.36\\times0.5\\times12500=0.54\\times12500=6750\\ \\ (38.3\\text{ dB})$$ The output is $2.7$ dB below $(S/N)_b$.<br>'
     +'<b>Solution — (d).</b> $$3\\beta_f^2\\times\\tfrac12=1\\ \\Longrightarrow\\ \\beta_f=\\sqrt{2/3}=0.816$$ Below this index FM is worse than DSB-SC, and it still uses more bandwidth: $6.4$ kHz against $4$ kHz here. Narrowband FM buys no noise immunity.<br>'
     +'<b>Check.</b> Directly: $P_{so}=1200^2/2=7.2\\times10^{5}$ Hz$^2$ and $P_{no}=\\frac{2N_0W^3}{3A_c^2}=\\frac{2\\times2\\times10^{-12}\\times8\\times10^{9}}{3\\times10^{-4}}=106.7$ Hz$^2$. The ratio is $6750$.',
  figSol: () => plot({xr:[0,2], yr:[0,6.5], xl:'\\beta_f', yl:'3\\beta_f^2P_{m_n}', xs:0.2, yt:[1,2,4,6],
      hl:[[1, C.muted]],
      cs:[[b=>1.5*b*b, C.out]],
      draw:a=>{ a.point(0.6, 0.54, {color:C.err, r:5}); a.point(Math.sqrt(2/3), 1, {color:C.in, r:5});
                a.note(0.66, 0.25, '0.54', {tex:true, anchor:'start', color:C.err, fs:14});
                a.note(0.78, 1.45, '0.816', {tex:true, anchor:'end', color:C.in, fs:14}); }}),
  err:'Common error: use the PM gain $\\beta^2P_{m_n}=0.18$ because the phase is written out. For FM the gain is $3\\beta_f^2P_{m_n}=0.54$. The factor $3$ comes from the $f^2$ noise.',
  teach:'The FM gain $3\\beta^2P_{m_n}$ beats $1$ only for wideband FM. Ask the class what $\\beta_f=5$ would give here: $37.5$, or $15.7$ dB above $(S/N)_b$.' },

/* ---- a carrier and noise through a bandpass filter --------------------- */
{ id:'D5-17', module:'M5', type:'tonesnr', src:'S1718 Final Q3',
  stem:'Let $X(t)=2.5\\cos(2\\pi f_ct+\\Theta)+N(t)$ with $f_c=200$ kHz be applied to an ideal bandpass filter that passes $\\bigl||f|-f_c\\bigr|<1.5$ kHz, with output $Y(t)$. $\\Theta$ is uniform on $(0,2\\pi)$, and $N(t)$ is zero-mean white noise with $N_0/2=2\\times10^{-5}$ W/Hz, independent of $\\Theta$. According to the information given above,',
  parts:['[6 pts] Find the mean and the autocorrelation of $Y(t)$.',
         '[6 pts] Find and sketch the power spectral density of $Y(t)$.',
         '[7 pts] Find the power of the carrier and of the noise in $Y(t)$.',
         '[6 pts] Find the SNR at the filter output in dB. The carrier frequency then drifts by $\\delta$. For which drifts does this SNR hold, and what happens beyond them?'],
  sol:'<b>Given.</b> A carrier of amplitude $2.5$ with a uniform phase, white noise $N_0/2=2\\times10^{-5}$ W/Hz, and a filter of half-width $1.5$ kHz about $\\pm f_c$.<br>'
     +'<b>Find.</b> $m_Y$, $R_Y$, $S_Y$, the two powers, the SNR, and the drift the SNR tolerates.<br>'
     +'<b>Method.</b> The filter passes the carrier unchanged. The noise becomes bandpass noise. The two parts are independent and zero mean, so their correlations add.<br>'
     +'<b>Solution — (a).</b> $E[\\cos(2\\pi f_ct+\\Theta)]=0$ and $E[n(t)]=0$, so $m_Y=0$. The carrier has $R(\\tau)=\\tfrac{2.5^2}{2}\\cos(2\\pi f_c\\tau)=3.125\\cos(2\\pi f_c\\tau)$. The noise PSD is two rectangles of height $2\\times10^{-5}$ and width $3000$ Hz. Its inverse transform is $$R_n(\\tau)=2\\times2\\times10^{-5}\\times3000\\,\\mathrm{sinc}(3000\\tau)\\cos(2\\pi f_c\\tau)$$ $$R_Y(\\tau)=3.125\\cos(2\\pi f_c\\tau)+0.12\\,\\mathrm{sinc}(3000\\tau)\\cos(2\\pi f_c\\tau)$$ with $\\mathrm{sinc}(x)=\\frac{\\sin\\pi x}{\\pi x}$.<br>'
     +'<b>Solution — (b).</b> $$S_Y(f)=1.5625\\bigl[\\delta(f-f_c)+\\delta(f+f_c)\\bigr]+2\\times10^{-5},\\quad \\bigl||f|-f_c\\bigr|<1500\\text{ Hz}$$ Two impulses of weight $1.5625$ sit on two noise rectangles.<br>'
     +'<b>Solution — (c).</b> $$P_c=\\frac{2.5^2}{2}=3.125\\text{ W},\\qquad P_n=2\\times10^{-5}\\times2\\times3000=0.12\\text{ W}$$<br>'
     +'<b>Solution — (d).</b> $$\\begin{aligned}\\text{SNR}&=\\frac{3.125}{0.12}=26.04\\\\10\\log_{10}26.04&=14.2\\text{ dB}\\end{aligned}$$ The carrier stays inside the passband while $|\\delta|<1.5$ kHz, so the SNR holds for those drifts. Beyond $1.5$ kHz the filter removes the carrier, and only noise is left at its output.<br>'
     +'<b>Check.</b> $R_Y(0)=3.125+0.12=3.245$ W, the total power. The areas agree: $2\\times1.5625+0.12=3.245$.',
  figSol: () => plot({xr:[196,204], yr:[0,2.2], xl:'f\\;(\\text{kHz})', yl:'S_Y(f)', xs:1, yt:[1,2],
      ar:[[f=>Math.abs(f-200)<1.5 ? 0.3 : 0, 198.5, 201.5, C.dec.mid]],
      cs:[[f=>Math.abs(f-200)<1.5 ? 0.3 : 0, C.noise]],
      draw:a=>{ a.impulse(200, 1.5625, {color:C.in, label:false});
                a.note(200.15, 1.8, '1.5625', {tex:true, anchor:'start', color:C.in, fs:14});
                a.note(201.7, 0.42, '2\\times10^{-5}\\ (\\text{not to scale})', {tex:true, anchor:'start', color:C.muted, fs:13}); }}),
  err:'Common error: take the noise power as $N_0/2$ times $3000$ Hz. The filter passes two bands, around $+f_c$ and $-f_c$, so the width is $6000$ Hz.',
  teach:'Halving the filter width adds $3$ dB but halves the drift the receiver tolerates. The width is set by how well the carrier frequency is known, not by the tone itself.' },
/* ---- an FM design limited by bandwidth -------------------------------- */
{ id:'D5-18', module:'M5', type:'threshold', src:'S1617 MT2 Q1',
  stem:'The message $m(t)=\\cos(2000\\pi t)+\\cos(8000\\pi t)$ is sent by FM over a channel with $70$ dB loss and white noise of PSD $N_0/2=10^{-12}$ W/Hz. The bandwidth may not exceed $60$ kHz, and the output SNR must be $45$ dB. According to the information given above,',
  parts:['[5 pts] Find $W$, $P_{m_n}$ and the largest $\\beta_f$ the bandwidth allows.',
         '[6 pts] Find the FM gain and the $(S/N)_b$ the target needs.',
         '[6 pts] Find the transmitter power, and check the threshold.',
         '[8 pts] The target is lowered to $30$ dB. Show that $\\beta_f=6.5$ now leaves the receiver below threshold. Find $\\beta_f$ and $P_T$ for the design that sits at threshold.'],
  sol:'<b>Given.</b> Two unit tones at $1$ and $4$ kHz, $B_c\\le60$ kHz, $70$ dB loss, $N_0/2=10^{-12}$ W/Hz, target $45$ dB.<br>'
     +'<b>Find.</b> $\\beta_f$, $(S/N)_b$, $P_T$, and the design at threshold for $30$ dB.<br>'
     +'<b>Method.</b> Take the largest $\\beta_f$ from Carson\'s rule. Divide the target by the gain and check $(S/N)_b\\ge20(\\beta_f+1)$. If it fails, set $(S/N)_b=20(\\beta_f+1)$ and solve for $\\beta_f$.<br>'
     +'<b>Solution — (a).</b> $W=4$ kHz and $\\max|m|=2$. $$P_{m_n}=\\frac{(1+1)/2}{2^2}=0.25,\\qquad2(\\beta_f+1)\\times4=60\\ \\Longrightarrow\\ \\beta_f=6.5$$<br>'
     +'<b>Solution — (b).</b> $$3\\beta_f^2P_{m_n}=3\\times42.25\\times0.25=31.69\\ \\ (15.0\\text{ dB})$$ $$\\Bigl(\\frac SN\\Bigr)_b=\\frac{10^{4.5}}{31.69}=998\\ \\ (30.0\\text{ dB})$$<br>'
     +'<b>Solution — (c).</b> $$N_0W=2\\times10^{-12}\\times4000=8\\times10^{-9}\\text{ W},\\qquad P_R=998\\times8\\times10^{-9}=7.98\\times10^{-6}\\text{ W}$$ $$P_T=10^{7}P_R=79.8\\text{ W}$$ The threshold is $20(6.5+1)=150$, and $998>150$.<br>'
     +'<b>Solution — (d).</b> At $\\beta_f=6.5$, $(S/N)_b=10^3/31.69=31.6<150$: below threshold. At threshold, $(S/N)_b=20(\\beta_f+1)$. $$3\\beta_f^2\\times0.25\\times20(\\beta_f+1)=10^{3}\\ \\Longrightarrow\\ \\beta_f^2(\\beta_f+1)=66.7$$ Trial: $\\beta_f=3.75$ gives $66.8$. So $\\beta_f=3.75$. $$\\Bigl(\\frac SN\\Bigr)_b=20\\times4.75=95,\\qquad P_T=95\\times8\\times10^{-9}\\times10^{7}=7.6\\text{ W}$$ The bandwidth is $2\\times4.75\\times4=38$ kHz.<br>'
     +'<b>Check.</b> $3\\times3.75^2\\times0.25\\times95=1002$, or $30.0$ dB. Lowering the target by $15$ dB saves $10.2$ dB of power: $79.8$ W against $7.6$ W.',
  figSol: () => plot({xr:[1,8], yr:[10,45], xl:'\\beta_f', yl:'(S/N)_o\\text{ at threshold (dB)}', xs:1, yt:[20,30,40],
      hl:[[30, C.muted]],
      cs:[[b=>dB(15*b*b*(b+1)), C.out]],
      draw:a=>{ a.point(3.75, 30, {color:C.in, r:5}); a.point(6.5, dB(15*42.25*7.5), {color:C.err, r:5});
                a.note(3.9, 25.6, '\\beta_f=3.75', {tex:true, anchor:'start', color:C.in, fs:14});
                a.note(6.35, 39.3, '6.5', {tex:true, anchor:'end', color:C.err, fs:14}); }}),
  err:'Common error: keep $\\beta_f=6.5$ for the $30$ dB target and quote $P_T=10^{7}\\times31.6\\times8\\times10^{-9}=2.5$ W. That receiver sits below threshold, and its output is not $30$ dB.',
  teach:'The curve is the best output SNR at threshold, $15\\beta_f^2(\\beta_f+1)$ here. Any target below the curve at the bandwidth limit calls for a smaller $\\beta_f$.' },

/* ---- the largest index a received power supports ----------------------- */
{ id:'D5-19', module:'M5', type:'threshold', src:'S1718 MT2 Q1',
  stem:'The message $m(t)=4\\cos^2(1500\\pi t)-2$ V is sent by FM. The received signal has amplitude $A_c=12$ mV, and the channel adds white noise of PSD $N_0/2=10^{-10}$ W/Hz. Powers are mean-square values. According to the information given above,',
  parts:['[5 pts] Write $m(t)$ as a single tone, and find $W$ and $P_{m_n}$.',
         '[5 pts] Find $(S/N)_b$.',
         '[8 pts] Find the largest $\\beta_f$ that keeps the receiver above threshold, with its $k_f$, $B_c$ and output SNR in dB.',
         '[7 pts] The designer wants $\\beta_f=15$. Find the received amplitude this needs, and the output SNR then.'],
  sol:'<b>Given.</b> $m(t)=4\\cos^2(1500\\pi t)-2$, $A_c=0.012$ V, $N_0/2=10^{-10}$ W/Hz.<br>'
     +'<b>Find.</b> $W$, $P_{m_n}$, $(S/N)_b$, the largest $\\beta_f$ with its results, and the amplitude for $\\beta_f=15$.<br>'
     +'<b>Method.</b> The threshold rule $(S/N)_b\\ge20(\\beta_f+1)$ caps the index. Solve it for $\\beta_f$, then apply the FM gain.<br>'
     +'<b>Solution — (a).</b> $$m(t)=4\\cdot\\tfrac12\\bigl[1+\\cos(3000\\pi t)\\bigr]-2=2\\cos(3000\\pi t)$$ So $W=1.5$ kHz, $\\max|m|=2$ and $P_{m_n}=0.5$.<br>'
     +'<b>Solution — (b).</b> $$\\Bigl(\\frac SN\\Bigr)_b=\\frac{(0.012)^2/2}{2\\times10^{-10}\\times1500}=\\frac{7.2\\times10^{-5}}{3\\times10^{-7}}=240\\ \\ (23.8\\text{ dB})$$<br>'
     +'<b>Solution — (c).</b> $$20(\\beta_f+1)\\le240\\ \\Longrightarrow\\ \\beta_f\\le11$$ $$k_f=\\frac{11\\times1500}{2}=8250\\text{ Hz/V},\\qquad B_c=2(12)(1500)=36\\text{ kHz}$$ $$\\Bigl(\\frac SN\\Bigr)_o=3\\times11^2\\times0.5\\times240=4.36\\times10^{4}\\ \\ (46.4\\text{ dB})$$<br>'
     +'<b>Solution — (d).</b> $\\beta_f=15$ needs $(S/N)_b\\ge20\\times16=320$. $$P_R=320\\times3\\times10^{-7}=9.6\\times10^{-5}\\text{ W},\\qquad A_c=\\sqrt{2P_R}=13.9\\text{ mV}$$ $$\\Bigl(\\frac SN\\Bigr)_o=3\\times225\\times0.5\\times320=1.08\\times10^{5}\\ \\ (50.3\\text{ dB})$$ This costs $1.25$ dB more power and gives $3.9$ dB more SNR. The bandwidth grows to $48$ kHz.<br>'
     +'<b>Check.</b> At $\\beta_f=11$ the output is $60\\beta_f^2(\\beta_f+1)P_{m_n}=60\\times121\\times12\\times0.5=4.36\\times10^{4}$: the threshold design formula.',
  figSol: () => plot({xr:[0,16], yr:[20,60], xl:'\\beta_f', yl:'(S/N)_o\\;(\\text{dB})', xs:2, yt:[30,40,50],
      vl:[[11, C.err]],
      cs:[[b=>b>11 ? NaN : dB(1.5*b*b*240), C.out], [b=>b<11 ? NaN : dB(1.5*b*b*240), C.muted, '6 5']],
      draw:a=>{ a.point(11, dB(43560), {color:C.out, r:5});
                a.note(10.7, 53, '46.4\\text{ dB}', {tex:true, anchor:'end', color:C.out, fs:14});
                a.note(11.3, 25, '\\text{below threshold}', {tex:true, anchor:'start', color:C.err, fs:14}); }}),
  err:'Common error: use the formula beyond $\\beta_f=11$ and promise $49.1$ dB at the received $12$ mV. Above $\\beta_f=11$ the noise spikes take over, and the formula no longer holds.',
  teach:'A received power fixes the largest useful index, and with it the bandwidth. Ask what $(S/N)_b=1000$ would allow: $\\beta_f=49$.' },

/* ---- FM discriminator noise through a de-emphasis filter --------------- */
{ id:'D5-20', module:'M5', type:'preemph', src:'S1617 Final Q3',
  stem:'The noise at the output of an FM discriminator has the PSD $S_n(f)=N_0f^2/A_c^2$ for $|f|<W$, with $N_0/A_c^2=10^{-9}$ and $W=10$ kHz. It passes a de-emphasis filter $H_d(f)=1/(1+jf/f_0)$ with $f_0=2$ kHz, followed by an ideal LPF of cut-off $W$. According to this information,',
  parts:['[6 pts] Sketch the noise PSD at the output with and without $H_d$.',
         '[5 pts] Find the output noise power without $H_d$.',
         '[8 pts] Find the output noise power with $H_d$.',
         '[6 pts] Find the improvement in dB, and the time constant $\\tau$ of the filter.'],
  sol:'<b>Given.</b> $S_n(f)=10^{-9}f^2$ Hz$^2$/Hz on $|f|<10$ kHz, $|H_d|^2=1/(1+f^2/f_0^2)$ with $f_0=2$ kHz.<br>'
     +'<b>Find.</b> The two noise powers, their ratio in dB, and $\\tau$.<br>'
     +'<b>Method.</b> Multiply $S_n$ by $|H_d|^2$ and integrate over $|f|<W$. Split the integrand as $f_0^2\\bigl[1-1/(1+f^2/f_0^2)\\bigr]$.<br>'
     +'<b>Solution — (a).</b> $$S_{n_o}(f)=10^{-9}f^2,\\qquad S_{n_o,d}(f)=\\frac{10^{-9}f^2}{1+f^2/f_0^2},\\qquad|f|<W$$ The first is a parabola that reaches $0.1$ at $10$ kHz. The second follows it below $f_0$, then levels off at $10^{-9}f_0^2=4\\times10^{-3}$.<br>'
     +'<b>Solution — (b).</b> $$P_n=\\int_{-W}^{W}10^{-9}f^2\\,df=10^{-9}\\cdot\\frac{2W^3}{3}=10^{-9}\\cdot\\frac{2\\times10^{12}}{3}=666.7\\text{ Hz}^2$$<br>'
     +'<b>Solution — (c).</b> $$\\frac{f^2}{1+f^2/f_0^2}=f_0^2\\Bigl[1-\\frac{1}{1+f^2/f_0^2}\\Bigr]$$ $$\\int_{-W}^{W}\\frac{f^2\\,df}{1+f^2/f_0^2}=f_0^2\\Bigl[f-f_0\\arctan\\frac{f}{f_0}\\Bigr]_{-W}^{W}=2f_0^3\\Bigl[\\frac{W}{f_0}-\\arctan\\frac{W}{f_0}\\Bigr]$$ With $W/f_0=5$ and $\\arctan5=1.3734$: $$P_{n,d}=10^{-9}\\times2\\times(2000)^3\\times(5-1.3734)=16\\times3.6266=58.03\\text{ Hz}^2$$<br>'
     +'<b>Solution — (d).</b> $$\\frac{P_n}{P_{n,d}}=\\frac{666.7}{58.03}=11.49\\ \\ (10.6\\text{ dB})$$ $$\\tau=\\frac{1}{2\\pi f_0}=\\frac{1}{2\\pi\\times2000}=79.6\\ \\mu\\text{s}$$<br>'
     +'<b>Check.</b> The closed form $\\frac{(W/f_0)^3}{3[W/f_0-\\arctan(W/f_0)]}=\\frac{125}{3\\times3.6266}=11.49$ gives the same ratio.',
  figSol: () => plot({xr:[0,10], yr:[-5,-0.5], xl:'f\\;(\\text{kHz})', yl:'S_{n_o}(f)\\;(\\text{Hz}^2/\\text{Hz})', xs:2, yt:[-4,-3,-2,-1], yf:P.decade,
      vl:[[2, C.muted]],
      cs:[[f=>f < 0.06 ? NaN : Math.log10(1e-3*f*f), C.noise],
          [f=>f < 0.06 ? NaN : Math.log10(1e-3*f*f/(1+f*f/4)), C.out]],
      draw:a=>{ a.note(5.5, -0.95, '\\text{no }H_d', {tex:true, anchor:'end', color:C.muted, fs:14});
                a.note(9.8, -2.95, '\\text{with }H_d', {tex:true, anchor:'end', color:C.out, fs:14});
                a.note(2.15, -4.6, 'f_0', {tex:true, anchor:'start', color:C.muted, fs:14}); }}),
  err:'Common error: use $|H_d|$ instead of $|H_d|^2$. The power of filtered noise scales with $|H_d(f)|^2=1/(1+f^2/f_0^2)$.',
  teach:'The broadcast value $\\tau=75\\ \\mu$s gives $f_0=2122$ Hz. Ask why $f_0$ sits near the top of the speech band: the noise above it is where the parabola does the most damage.' },

/* ---- an FM link: power for two targets, with and without pre-emphasis --- */
{ id:'D5-21', module:'M5', type:'preemph', src:'PS P6.10',
  stem:'A message with $W=5$ kHz and $P_{m_n}=0.4$ is sent by FM over a channel of bandwidth $70$ kHz. The channel attenuates the power by $50$ dB and adds white noise of PSD $N_0/2=2\\times10^{-12}$ W/Hz. According to the information given above,',
  parts:['[5 pts] Find the largest $\\beta_f$ and the FM gain.',
         '[6 pts] Find the smallest transmitter power for an output SNR of $45$ dB, and check the threshold.',
         '[6 pts] Find the transmitter power for $55$ dB.',
         '[8 pts] A matched pre-emphasis and de-emphasis pair with $\\tau=75\\ \\mu$s is added. The message is audio with little power near $W$, so take the peak deviation as unchanged. Find its gain, the power for $55$ dB, and whether the $45$ dB design still clears threshold.'],
  sol:'<b>Given.</b> $W=5$ kHz, $P_{m_n}=0.4$, $B_c\\le70$ kHz, $50$ dB loss, $N_0/2=2\\times10^{-12}$ W/Hz, $\\tau=75\\ \\mu$s.<br>'
     +'<b>Find.</b> $\\beta_f$, the gain, $P_T$ for $45$ and $55$ dB, and the effect of pre-emphasis.<br>'
     +'<b>Method.</b> Carson\'s rule fixes $\\beta_f$. Each target gives $(S/N)_b$, then $P_R=(S/N)_bN_0W$ and $P_T=10^5P_R$. Pre-emphasis divides the required $(S/N)_b$ by its gain. This holds when the peak deviation, and so $\\beta_f$ and the bandwidth, stay about the same, as they do for audio.<br>'
     +'<b>Solution — (a).</b> $$2(\\beta_f+1)\\times5=70\\ \\Longrightarrow\\ \\beta_f=6,\\qquad3\\beta_f^2P_{m_n}=3\\times36\\times0.4=43.2\\ \\ (16.4\\text{ dB})$$<br>'
     +'<b>Solution — (b).</b> $$\\Bigl(\\frac SN\\Bigr)_b=\\frac{10^{4.5}}{43.2}=732.0,\\qquad N_0W=4\\times10^{-12}\\times5000=2\\times10^{-8}\\text{ W}$$ $$P_R=1.464\\times10^{-5}\\text{ W},\\qquad P_T=10^{5}P_R=1.46\\text{ W}$$ The threshold is $20(6+1)=140<732$, so the design holds.<br>'
     +'<b>Solution — (c).</b> $$\\Bigl(\\frac SN\\Bigr)_b=\\frac{10^{5.5}}{43.2}=7320,\\qquad P_T=10^{5}\\times7320\\times2\\times10^{-8}=14.6\\text{ W}$$<br>'
     +'<b>Solution — (d).</b> $$f_0=\\frac{1}{2\\pi\\tau}=2122\\text{ Hz},\\qquad\\frac{W}{f_0}=2.356,\\qquad\\arctan2.356=1.1694$$ $$\\frac{(W/f_0)^3}{3[W/f_0-\\arctan(W/f_0)]}=\\frac{13.08}{3\\times1.1868}=3.674\\ \\ (5.65\\text{ dB})$$ $$P_T(55\\text{ dB})=\\frac{14.64}{3.674}=3.98\\text{ W}$$ For $45$ dB the required $(S/N)_b$ falls to $732.0/3.674=199.2$. That is still above $140$, so the receiver clears threshold, at $P_T=0.398$ W.<br>'
     +'<b>Check.</b> In decibels: $55-16.4-5.65=33.0$ dB of $(S/N)_b$. Then $33.0-77.0+50=6.0$ dBW, which is $3.98$ W.',
  figSol: () => plot({xr:[35,65], yr:[-12,25], xl:'(S/N)_o\\text{ target (dB)}', yl:'P_T\\;(\\text{dBW})', xt:[50,60], yt:[-10,0,10,20],
      cs:[[s=>Math.max(s - 43.35, -5.53), C.out], [s=>Math.max(s - 49.0, -5.53), C.in, '6 5']],
      draw:a=>{ a.point(45, 1.65, {color:C.out, r:5}); a.point(55, 11.65, {color:C.out, r:5}); a.point(55, 6.0, {color:C.in, r:5});
                a.note(53.5, 14.5, '14.6\\text{ W}', {tex:true, anchor:'end', color:C.out, fs:14});
                a.note(56, 3, '3.98\\text{ W}', {tex:true, anchor:'start', color:C.in, fs:14});
                a.note(50, -8.5, '\\text{threshold floor}', {tex:true, anchor:'start', color:C.muted, fs:14}); }}),
  err:'Common error: take $f_0=1/\\tau=13.3$ kHz. Then $W/f_0<1$ and the gain is only $1.1$. The corner is $f_0=1/(2\\pi\\tau)$.',
  teach:'Pre-emphasis gives $5.65$ dB here with no extra power or bandwidth, as long as the message has little power near $W$. A tone at $W$ would be lifted by $\\sqrt{1+(W/f_0)^2}$ and would need a smaller $\\beta_f$. The gain is modest because $W/f_0=2.36$ is small. Wideband audio with $W=15$ kHz gains $13.2$ dB.' },
/* ---- an AM transmitter against FM at the same power -------------------- */
{ id:'D5-22', module:'M5', type:'compare', src:'S1718 Final Q1',
  stem:'An AM transmitter sends $u(t)=3\\cos(2\\pi\\,99000\\,t)+10\\cos(2\\pi\\,10^5t)+3\\cos(2\\pi\\,101000\\,t)$ V. Powers are mean-square values. The channel attenuates the power by $60$ dB and adds white noise of PSD $N_0/2=10^{-11}$ W/Hz. According to the information given above,',
  parts:['[6 pts] Find $A_c$, $a$, $W$, $P_{m_n}$ and $\\eta$.',
         '[6 pts] Find the transmitted power and $(S/N)_b$.',
         '[6 pts] Find the output SNR of the AM receiver in dB.',
         '[7 pts] An FM transmitter with $\\beta_f=5$ sends the same message at the same power. Find its output SNR, its bandwidth, and its gain over AM in dB.'],
  sol:'<b>Given.</b> A carrier of $10$ V at $100$ kHz, side lines of $3$ V at $\\pm1$ kHz, $60$ dB loss, $N_0/2=10^{-11}$ W/Hz.<br>'
     +'<b>Find.</b> The AM parameters, $P_T$, $(S/N)_b$, the AM output SNR, and the FM result.<br>'
     +'<b>Method.</b> Read the AM wave from its lines. Compute $(S/N)_b$ once, then multiply it by $\\eta$ for AM and by $3\\beta_f^2P_{m_n}$ for FM.<br>'
     +'<b>Solution — (a).</b> $A_c=10$ V. Each side line is $aA_c/2=3$, so $a=0.6$. The message is a $1$ kHz tone: $W=1$ kHz and $P_{m_n}=0.5$. $$\\eta=\\frac{0.36\\times0.5}{1+0.18}=\\frac{0.18}{1.18}=0.1525$$<br>'
     +'<b>Solution — (b).</b> $$P_T=\\frac{10^2}{2}+2\\times\\frac{3^2}{2}=50+9=59\\text{ W}$$ $$\\Bigl(\\frac SN\\Bigr)_b=\\frac{59\\times10^{-6}}{2\\times10^{-11}\\times1000}=2950\\ \\ (34.7\\text{ dB})$$<br>'
     +'<b>Solution — (c).</b> $$\\Bigl(\\frac SN\\Bigr)_{AM}=0.1525\\times2950=450\\ \\ (26.5\\text{ dB})$$<br>'
     +'<b>Solution — (d).</b> $$\\Bigl(\\frac SN\\Bigr)_{FM}=3\\times25\\times0.5\\times2950=1.11\\times10^{5}\\ \\ (50.4\\text{ dB})$$ $$B_c=2(5+1)\\times1=12\\text{ kHz},\\qquad\\text{gain}=50.4-26.5=23.9\\text{ dB}$$ The threshold is $20\\times6=120<2950$, so the FM result holds. FM uses $6$ times the AM bandwidth of $2$ kHz.<br>'
     +'<b>Check.</b> The ratio is $37.5/0.1525=245.8$, and $10\\log_{10}245.8=23.9$ dB.',
  figSol: () => plot({xr:[0.4,3.6], yr:[0,60], xl:'\\text{system}', yl:'(S/N)_o\\;(\\text{dB})', xt:[1,2,3], xf:v=>['','AM','DSB-SC','FM'][v]||'', yt:[10,20,30,40,50],
      st:[[[[1,26.5]], C.err], [[[2,34.7]], C.muted], [[[3,50.4]], C.out]],
      draw:a=>{ a.note(1.08, 29, '26.5', {tex:true, anchor:'start', color:C.err, fs:14});
                a.note(2.08, 37.2, '34.7', {tex:true, anchor:'start', color:C.muted, fs:14});
                a.note(2.92, 53.8, '50.4', {tex:true, anchor:'end', color:C.out, fs:14}); }}),
  err:'Common error: take $P_T=10^2/2=50$ W, the carrier alone. The side lines add $9$ W.',
  teach:'Ask what the $23.9$ dB costs: $6$ times the bandwidth, and a receiver that fails below threshold. AM fails gently, FM fails suddenly.' },
/* ---- FM, PM and AM in one channel ------------------------------------- */
{ id:'D5-23', module:'M5', type:'compare', src:'PS P6.8',
  stem:'A channel of bandwidth $90$ kHz carries a message with $W=5$ kHz and $P_{m_n}=0.2$. FM and PM fill the channel by Carson\'s rule, and AM uses $a=0.8$. All three receive the same power. According to the information given above,',
  parts:['[5 pts] Find $\\beta_f$ and the FM gain $3\\beta_f^2P_{m_n}$.',
         '[6 pts] Find $\\eta$ for AM, and the FM-to-AM ratio of output SNRs in dB.',
         '[6 pts] Find the PM-to-AM ratio in dB when PM uses the same bandwidth.',
         '[8 pts] Find the $\\beta_p$ that would give PM the SNR of FM, and the ratio of the PM bandwidth to the FM bandwidth.'],
  sol:'<b>Given.</b> $B_c=90$ kHz, $W=5$ kHz, $P_{m_n}=0.2$, $a=0.8$, equal received power.<br>'
     +'<b>Find.</b> $\\beta_f$, the FM, PM and AM gains, and the PM index and bandwidth that match FM.<br>'
     +'<b>Method.</b> At equal $P_R$ every system shares one $(S/N)_b$. Compare the gains: $3\\beta_f^2P_{m_n}$, $\\beta_p^2P_{m_n}$ and $\\eta$.<br>'
     +'<b>Solution — (a).</b> $$2(\\beta_f+1)\\times5=90\\ \\Longrightarrow\\ \\beta_f=8,\\qquad3\\times64\\times0.2=38.4$$<br>'
     +'<b>Solution — (b).</b> $$\\eta=\\frac{0.64\\times0.2}{1+0.128}=\\frac{0.128}{1.128}=0.1135$$ $$\\frac{38.4}{0.1135}=338.4\\ \\ (25.3\\text{ dB})$$<br>'
     +'<b>Solution — (c).</b> The same bandwidth gives $\\beta_p=8$. $$\\beta_p^2P_{m_n}=64\\times0.2=12.8,\\qquad\\frac{12.8}{0.1135}=112.8\\ \\ (20.5\\text{ dB})$$<br>'
     +'<b>Solution — (d).</b> $$\\beta_p^2P_{m_n}=3\\beta_f^2P_{m_n}\\ \\Longrightarrow\\ \\beta_p=\\sqrt3\\,\\beta_f=13.86$$ $$B_{PM}=2(13.86+1)\\times5=148.6\\text{ kHz},\\qquad\\frac{B_{PM}}{B_{FM}}=\\frac{148.6}{90}=1.65$$<br>'
     +'<b>Check.</b> FM over PM at equal index is $3$, or $4.8$ dB, and $25.3-20.5=4.8$ dB.',
  figSol: () => plot({xr:[0.4,3.6], yr:[-2,32], xl:'\\text{system}', yl:'\\text{gain over AM (dB)}', xt:[1,2,3], xf:v=>['','AM','PM','FM'][v]||'', yt:[10,20,30],
      st:[[[[1,0.001]], C.err], [[[2,20.5]], C.in], [[[3,25.3]], C.out]],
      draw:a=>{ a.note(1.08, 2.5, '0', {tex:true, anchor:'start', color:C.err, fs:14});
                a.note(2.08, 22.5, '20.5', {tex:true, anchor:'start', color:C.in, fs:14});
                a.note(2.92, 28, '25.3', {tex:true, anchor:'end', color:C.out, fs:14}); }}),
  err:'Common error: compare the gains in a different bandwidth for each system. The question fixes the channel, so $\\beta_f$ and $\\beta_p$ both come from $90$ kHz.',
  teach:'PM can match FM only by widening its bandwidth by $65\\%$. Ask what limits $\\beta_p$ in practice: the phase must stay within $\\pm\\pi$ for an unambiguous detector.' },

/* ---- AM and FM at a fixed transmitter power ---------------------------- */
{ id:'D5-24', module:'M5', type:'compare', src:'PS P6.9',
  stem:'A message with $W=4$ kHz and $P_{m_n}=0.25$ is sent over a channel of bandwidth $80$ kHz. The transmitter power is $20$ kW, the channel attenuates the power by $90$ dB, and it adds white noise of PSD $N_0/2=10^{-13}$ W/Hz. According to the information given above,',
  parts:['[5 pts] Find $(S/N)_b$.',
         '[6 pts] Find the output SNR of conventional AM with $a=0.7$.',
         '[6 pts] Find the output SNR of FM with the largest $\\beta_f$ the channel allows.',
         '[8 pts] Keep that $\\beta_f$. Find the smallest transmitter power that keeps the FM receiver above threshold, and its output SNR.'],
  sol:'<b>Given.</b> $W=4$ kHz, $P_{m_n}=0.25$, $B\\le80$ kHz, $P_T=2\\times10^{4}$ W, $90$ dB loss, $N_0/2=10^{-13}$ W/Hz.<br>'
     +'<b>Find.</b> $(S/N)_b$, the AM and FM output SNRs, and the least FM power at threshold.<br>'
     +'<b>Method.</b> Compute $(S/N)_b$ once and multiply by each gain. At threshold, $(S/N)_b=20(\\beta_f+1)$ fixes the power.<br>'
     +'<b>Solution — (a).</b> $$P_R=2\\times10^{4}\\times10^{-9}=2\\times10^{-5}\\text{ W},\\qquad N_0W=2\\times10^{-13}\\times4000=8\\times10^{-10}\\text{ W}$$ $$\\Bigl(\\frac SN\\Bigr)_b=\\frac{2\\times10^{-5}}{8\\times10^{-10}}=2.5\\times10^{4}\\ \\ (44.0\\text{ dB})$$<br>'
     +'<b>Solution — (b).</b> $$\\eta=\\frac{0.49\\times0.25}{1+0.1225}=0.1091,\\qquad\\Bigl(\\frac SN\\Bigr)_{AM}=0.1091\\times2.5\\times10^{4}=2728\\ \\ (34.4\\text{ dB})$$<br>'
     +'<b>Solution — (c).</b> $$2(\\beta_f+1)\\times4=80\\ \\Longrightarrow\\ \\beta_f=9,\\qquad3\\times81\\times0.25=60.75$$ $$\\Bigl(\\frac SN\\Bigr)_{FM}=60.75\\times2.5\\times10^{4}=1.52\\times10^{6}\\ \\ (61.8\\text{ dB})$$ The threshold is $20\\times10=200$, far below $2.5\\times10^{4}$.<br>'
     +'<b>Solution — (d).</b> $$\\Bigl(\\frac SN\\Bigr)_b=200\\ \\Longrightarrow\\ P_T=\\frac{200}{2.5\\times10^{4}}\\times2\\times10^{4}=160\\text{ W}$$ $$\\Bigl(\\frac SN\\Bigr)_o=60.75\\times200=12150\\ \\ (40.8\\text{ dB})$$ FM uses $1/125$ of the power, or $21$ dB less. It still beats AM by $6.5$ dB.<br>'
     +'<b>Check.</b> $(S/N)_b$ scales with $P_T$: $44.0-21.0=23.0$ dB, which is $200$.',
  figSol: () => plot({xr:[0.4,3.6], yr:[0,75], xl:'\\text{system}', yl:'(S/N)_o\\;(\\text{dB})', xt:[1,2,3], xf:v=>['','AM, 20 kW','FM, 20 kW','FM, 160 W'][v]||'', yt:[20,40,60],
      st:[[[[1,34.4]], C.err], [[[2,61.8]], C.out], [[[3,40.8]], C.in]],
      draw:a=>{ a.note(1.08, 37.5, '34.4', {tex:true, anchor:'start', color:C.err, fs:14});
                a.note(2.08, 65, '61.8', {tex:true, anchor:'start', color:C.out, fs:14});
                a.note(2.92, 44, '40.8', {tex:true, anchor:'end', color:C.in, fs:14}); }}),
  err:'Common error: scale the FM power down until FM equals AM, $2728/60.75=44.9$ for $(S/N)_b$. That is below the threshold of $200$, and the FM receiver would fail there.',
  teach:'A smaller $\\beta_f$ at its own threshold would need even less power. Ask the class to find it from $15\\beta_f^2(\\beta_f+1)=2728$.' },

/* ---- an amplifier read from its output noise --------------------------- */
{ id:'D5-25', module:'M5', type:'noisefig', src:'PS P6.15',
  stem:'An amplifier has power gain $G=40$ dB and noise-equivalent bandwidth $B=40$ kHz. Fed by a matched source at $T_0=290$ K, it delivers an output noise power of $3\\times10^{-12}$ W. Take $k=1.38\\times10^{-23}$ J/K. According to the information given above,',
  parts:['[6 pts] Find the effective noise temperature $T_e$.',
         '[6 pts] Find the noise figure $F$ as a ratio and in dB.',
         '[7 pts] A signal of $10^{-13}$ W enters with the source noise. Find the SNR at the input and at the output.',
         '[6 pts] The source is replaced by an antenna at $T=60$ K. Find the output noise power and the factor by which the amplifier now degrades the SNR.'],
  sol:'<b>Given.</b> $G=10^{4}$, $B=4\\times10^{4}$ Hz, $P_{no}=3\\times10^{-12}$ W at $T=T_0=290$ K, $k=1.38\\times10^{-23}$ J/K.<br>'
     +'<b>Find.</b> $T_e$, $F$, the two SNRs, and the output noise and degradation with a $60$ K source.<br>'
     +'<b>Method.</b> Use $P_{no}=GkB(T+T_e)$ and solve for $T_e$. Then $F=1+T_e/T_0$, and the SNR falls by $1+T_e/T$ for a source at $T$.<br>'
     +'<b>Solution — (a).</b> $$GkB=10^{4}\\times1.38\\times10^{-23}\\times4\\times10^{4}=5.52\\times10^{-15}\\text{ W/K}$$ $$T_0+T_e=\\frac{3\\times10^{-12}}{5.52\\times10^{-15}}=543.5\\text{ K},\\qquad T_e=543.5-290=253.5\\text{ K}$$<br>'
     +'<b>Solution — (b).</b> $$F=1+\\frac{T_e}{T_0}=1+\\frac{253.5}{290}=1.874\\ \\ (2.73\\text{ dB})$$<br>'
     +'<b>Solution — (c).</b> $$\\Bigl(\\frac SN\\Bigr)_i=\\frac{10^{-13}}{kT_0B}=\\frac{10^{-13}}{1.601\\times10^{-16}}=624.7$$ $$\\Bigl(\\frac SN\\Bigr)_o=\\frac{GP_s}{P_{no}}=\\frac{10^{4}\\times10^{-13}}{3\\times10^{-12}}=333.3$$<br>'
     +'<b>Solution — (d).</b> $$P_{no}=GkB(T+T_e)=5.52\\times10^{-15}\\times(60+253.5)=1.73\\times10^{-12}\\text{ W}$$ $$1+\\frac{T_e}{T}=1+\\frac{253.5}{60}=5.22\\ \\ (7.18\\text{ dB})$$ With a cold source the same amplifier costs $7.18$ dB, not $2.73$ dB.<br>'
     +'<b>Check.</b> $624.7/333.3=1.874=F$: at $T_0$ the SNR falls by exactly the noise figure.',
  figSol: () => plot({xr:[20,400], yr:[0,12], xl:'T\\;(\\text{K})', yl:'1+T_e/T\\;(\\text{dB})', xs:100, yt:[3,6,9],
      cs:[[T=>dB(1 + 253.5/T), C.out]],
      draw:a=>{ a.point(290, dB(1.874), {color:C.in, r:5}); a.point(60, dB(5.22), {color:C.err, r:5});
                a.note(290, 4.6, 'T_0:\\ 2.73\\text{ dB}', {tex:true, anchor:'middle', color:C.in, fs:14});
                a.note(75, 8.6, '7.18\\text{ dB}', {tex:true, anchor:'start', color:C.err, fs:14}); }}),
  err:'Common error: take $T_e=P_{no}/(GkB)=543.5$ K. That temperature includes the source. Subtract $T_0$ to keep only the amplifier\'s own noise.',
  teach:'The noise figure is defined at $T_0=290$ K. For a cold antenna, $T_e$ is the better figure of merit, since the SNR loss $1+T_e/T$ depends on the source.' },

/* ---- an antenna, a preamplifier and a second stage --------------------- */
{ id:'D5-26', module:'M5', type:'noisefig', src:'PS P6.14',
  stem:'An antenna of noise temperature $T_A=80$ K feeds a preamplifier with gain $30$ dB, noise figure $1.5$ dB and noise-equivalent bandwidth $B=5$ MHz. Take $k=1.38\\times10^{-23}$ J/K and $T_0=290$ K. According to the information given above,',
  parts:['[6 pts] Find the effective noise temperature of the preamplifier.',
         '[6 pts] Find the noise power at its output, in watts and in dBW.',
         '[6 pts] Find the factor, in dB, by which the preamplifier degrades the SNR of the antenna signal.',
         '[7 pts] A second stage with noise figure $10$ dB follows. Find the overall noise figure and noise temperature. Why does the second stage hardly matter?'],
  sol:'<b>Given.</b> $T_A=80$ K, $G_1=10^{3}$, $F_1=10^{0.15}$, $B=5\\times10^{6}$ Hz, $F_2=10$.<br>'
     +'<b>Find.</b> $T_e$, the output noise, the SNR degradation, and the cascade noise figure.<br>'
     +'<b>Method.</b> Convert $F$ to $T_e=(F-1)T_0$. Add the source and amplifier temperatures for the noise. Cascade with Friis: $F=F_1+(F_2-1)/G_1$.<br>'
     +'<b>Solution — (a).</b> $$F_1=10^{0.15}=1.4125,\\qquad T_e=(1.4125-1)\\times290=119.6\\text{ K}$$<br>'
     +'<b>Solution — (b).</b> $$P_{no}=G_1kB(T_A+T_e)=10^{3}\\times1.38\\times10^{-23}\\times5\\times10^{6}\\times199.6=1.38\\times10^{-11}\\text{ W}$$ $$10\\log_{10}(1.38\\times10^{-11})=-108.6\\text{ dBW}$$<br>'
     +'<b>Solution — (c).</b> $$1+\\frac{T_e}{T_A}=1+\\frac{119.6}{80}=2.50\\ \\ (3.97\\text{ dB})$$ The SNR at the output is $0.40$ of the SNR at the antenna.<br>'
     +'<b>Solution — (d).</b> $$F=F_1+\\frac{F_2-1}{G_1}=1.4125+\\frac{9}{1000}=1.4215\\ \\ (1.53\\text{ dB})$$ $$T_e=(1.4215-1)\\times290=122.2\\text{ K}$$ The second stage adds only $2.6$ K. The $30$ dB gain of the first stage divides its noise by $1000$.<br>'
     +'<b>Check.</b> In temperatures: $T_{e2}=9\\times290=2610$ K, and $2610/1000=2.6$ K. Then $119.6+2.6=122.2$ K.',
  figSol: () => plot({xr:[0.4,3.6], yr:[0,140], xl:'\\text{source of noise}', yl:'\\text{temperature (K)}', xt:[1,2,3], xf:v=>['','antenna','preamplifier','2nd stage'][v]||'', yt:[40,80,120],
      st:[[[[1,80]], C.in], [[[2,119.6]], C.out], [[[3,2.6]], C.err]],
      draw:a=>{ a.note(1.08, 86, '80', {tex:true, anchor:'start', color:C.in, fs:14});
                a.note(2.08, 126, '119.6', {tex:true, anchor:'start', color:C.out, fs:14});
                a.note(3.08, 12, '2.6', {tex:true, anchor:'start', color:C.err, fs:14}); }}),
  err:'Common error: add the noise figures in dB, $1.5+10=11.5$ dB. Friis adds $F_2-1$ as a ratio, divided by the gain before it.',
  teach:'Put the $10$ dB stage first and the cascade noise figure becomes $10.0$ dB. Ask the class to check it: $10+0.4125/G_2$ for any gain $G_2$ near $10$ dB or more.' },

/* ---- a repeatered cable ----------------------------------------------- */
{ id:'D5-27', module:'M5', type:'repeater', src:'PS P6.13',
  stem:'A cable of length $150$ km has a loss of $2.5$ dB/km. The transmitter sends $P_T=0$ dBm in a bandwidth $B=3$ kHz, and $N_0=kT_0=4\\times10^{-21}$ W/Hz. Each amplifier has a noise figure of $7$ dB. According to the information given above,',
  parts:['[5 pts] Find the total loss. Amplifiers of gain $25$ dB are placed so that each one makes up the loss of the cable before it. Find the number $K$ of line-plus-amplifier sections.',
         '[6 pts] Find the SNR in dB if a single amplifier at the receiver makes up the whole loss.',
         '[7 pts] Find the SNR in dB with the $K$ sections, using $F\\approx KLF_a$. Find the exact $F$ as well.',
         '[7 pts] Find the fewest equal sections that still give an SNR of at least $60$ dB, and their spacing.'],
  sol:'<b>Given.</b> $150$ km at $2.5$ dB/km, $P_T=10^{-3}$ W, $B=3000$ Hz, $N_0=4\\times10^{-21}$ W/Hz, $F_a=7$ dB.<br>'
     +'<b>Find.</b> The loss, $K$, the SNR without and with repeaters, and the fewest sections for $60$ dB.<br>'
     +'<b>Method.</b> Work in decibels. The SNR is $P_T/(FN_0B)$, with $F=LF_a$ for one section and $F\\approx KLF_a$ for $K$ equal sections.<br>'
     +'<b>Solution — (a).</b> $$L_{tot}=150\\times2.5=375\\text{ dB},\\qquad K=\\frac{375}{25}=15$$ Each section is $10$ km long.<br>'
     +'<b>Solution — (b).</b> $$10\\log_{10}(N_0B)=10\\log_{10}(1.2\\times10^{-17})=-169.2\\text{ dBW}$$ $$\\Bigl(\\frac SN\\Bigr)=-30-375-7+169.2=-242.8\\text{ dB}$$ The signal is buried $243$ dB below the noise. One amplifier cannot recover it.<br>'
     +'<b>Solution — (c).</b> $$F\\approx KLF_a=15\\times10^{2.5}\\times10^{0.7}=15\\times10^{3.2}=23773\\ \\ (43.76\\text{ dB})$$ $$\\Bigl(\\frac SN\\Bigr)=-30-43.76+169.2=95.5\\text{ dB}$$ Exactly, $F=KLF_a-(K-1)=23773-14=23759$, and the SNR changes by $0.003$ dB.<br>'
     +'<b>Solution — (d).</b> With $K$ sections each of loss $375/K$ dB: $$\\Bigl(\\frac SN\\Bigr)=169.2-30-7-10\\log_{10}K-\\frac{375}{K}\\ \\text{dB}$$ $$K=5:\\ 132.2-7.0-75.0=50.2\\text{ dB},\\qquad K=6:\\ 132.2-7.8-62.5=61.9\\text{ dB}$$ So $K=6$ sections, spaced $25$ km, each amplifier of gain $62.5$ dB.<br>'
     +'<b>Check.</b> $95.5$ dB as a ratio is $3.5\\times10^{9}$, and $10^{-3}/(23773\\times1.2\\times10^{-17})=3.51\\times10^{9}$.',
  figSol: () => plot({xr:[3,21], yr:[0,115], xl:'K\\;(\\text{sections})', yl:'(S/N)\\;(\\text{dB})', xs:3, yt:[40,60,80,100],
      hl:[[60, C.muted]],
      st:[[[4,5,7,8,9,10,11,12,13,14,16,17,18,19,20].map(K=>[K, 132.21 - dB(K) - 375/K]), C.muted],
          [[[6, 61.93]], C.in], [[[15, 95.45]], C.out]],
      draw:a=>{ a.note(5.8, 70, '61.9', {tex:true, anchor:'end', color:C.in, fs:14});
                a.note(14.7, 104, '95.5', {tex:true, anchor:'end', color:C.out, fs:14}); }}),
  err:'Common error: multiply the losses of all sections, $L^K$, instead of adding the noise figures. Repeaters turn the factor $10^{37.5}$ into $15\\times10^{2.5}$.',
  teach:'The SNR rises steeply from $K=5$ to $K=6$, then slowly: $375/K$ falls fast while $10\\log_{10}K$ grows slowly. Past a point, more repeaters buy little.' },
/* ---- an FM wave: message frequency doubled at fixed deviation ---------- */
{ id:'D5-28', module:'M5', type:'anglesnr', src:'S1617 Final Q1',
  stem:'An FM transmitter with a tone message produces $s(t)=0.05\\cos\\bigl(2\\pi\\times10^{7}t+4\\sin(6000\\pi t)\\bigr)$ V. The channel adds white noise of PSD $N_0/2=2.5\\times10^{-11}$ W/Hz, and the received amplitude is that of $s(t)$. Powers are mean-square values. According to the information given above,',
  parts:['[6 pts] Find the peak frequency deviation, $\\beta_f$, $W$ and the bandwidth $B_c$.',
         '[6 pts] Find $(S/N)_b$.',
         '[6 pts] Find the output SNR in dB.',
         '[7 pts] The message frequency is doubled and the peak deviation is kept. Find $\\beta_f$, $B_c$ and the output SNR, and explain the change.'],
  sol:'<b>Given.</b> $A_c=0.05$ V, phase $4\\sin(6000\\pi t)$, a tone message, $N_0/2=2.5\\times10^{-11}$ W/Hz.<br>'
     +'<b>Find.</b> $\\Delta f$, $\\beta_f$, $B_c$, $(S/N)_b$ and the output SNR, before and after the change.<br>'
     +'<b>Method.</b> Differentiate the phase for the deviation. Use $(S/N)_o=3\\beta_f^2P_{m_n}(S/N)_b$ with $P_{m_n}=\\tfrac12$.<br>'
     +'<b>Solution — (a).</b> $$\\frac{1}{2\\pi}\\frac{d}{dt}\\bigl[4\\sin(6000\\pi t)\\bigr]=12000\\cos(6000\\pi t)\\text{ Hz}$$ $$\\Delta f=12\\text{ kHz},\\qquad W=3\\text{ kHz},\\qquad\\beta_f=4,\\qquad B_c=2(4+1)\\times3=30\\text{ kHz}$$<br>'
     +'<b>Solution — (b).</b> $$\\Bigl(\\frac SN\\Bigr)_b=\\frac{(0.05)^2/2}{5\\times10^{-11}\\times3000}=\\frac{1.25\\times10^{-3}}{1.5\\times10^{-7}}=8333\\ \\ (39.2\\text{ dB})$$<br>'
     +'<b>Solution — (c).</b> $$\\Bigl(\\frac SN\\Bigr)_o=3\\times16\\times0.5\\times8333=2\\times10^{5}\\ \\ (53.0\\text{ dB})$$<br>'
     +'<b>Solution — (d).</b> Now $W=6$ kHz and $\\beta_f=12/6=2$. $$B_c=2(2+1)\\times6=36\\text{ kHz},\\qquad\\Bigl(\\frac SN\\Bigr)_b=\\frac{1.25\\times10^{-3}}{5\\times10^{-11}\\times6000}=4167$$ $$\\Bigl(\\frac SN\\Bigr)_o=3\\times4\\times0.5\\times4167=2.5\\times10^{4}\\ \\ (44.0\\text{ dB})$$ The SNR falls by $8$ times, or $9.0$ dB. The signal power $\\Delta f^2/2$ is unchanged, while the noise $2N_0W^3/(3A_c^2)$ grows as $W^3$.<br>'
     +'<b>Check.</b> Directly: $P_{so}=12000^2/2=7.2\\times10^{7}$ Hz$^2$ and $P_{no}=\\frac{2\\times5\\times10^{-11}\\times2.7\\times10^{10}}{3\\times2.5\\times10^{-3}}=360$ Hz$^2$. The ratio is $2\\times10^{5}$.',
  figSol: () => plot({xr:[1,8], yr:[30,70], xl:'f_m\\;(\\text{kHz})', yl:'(S/N)_o\\;(\\text{dB})', xs:1, yt:[40,50,60],
      cs:[[f=>dB(5.4e15/Math.pow(1000*f,3)), C.out]],
      draw:a=>{ a.point(3, dB(2e5), {color:C.out, r:5}); a.point(6, dB(2.5e4), {color:C.err, r:5});
                a.note(3.2, 55.5, '53.0', {tex:true, anchor:'start', color:C.out, fs:14});
                a.note(6.2, 46.5, '44.0', {tex:true, anchor:'start', color:C.err, fs:14}); }}),
  err:'Common error: keep $\\beta_f=4$ after the change. The index is $\\Delta f/W$, so doubling $W$ at the same deviation halves it.',
  teach:'At fixed peak deviation the output SNR falls as $1/W^3$, here $30$ dB per decade of message frequency. That is why the high audio tones need pre-emphasis.' },

/* ---- a raised-cosine message through a gain-2 lowpass filter ----------- */
{ id:'D5-29', module:'M5', type:'basesnr', src:'S1617 Final Q3',
  stem:'Consider the receiver model in which $m(t)+w(t)$ is applied to an LTI system. $m(t)$ is a random signal with the PSD $S_M(f)=5\\times10^{-4}\\cos^2(\\pi f/4000)$ W/Hz for $|f|<2000$ Hz and $0$ otherwise. $w(t)$ is white noise with $S_w(f)=2\\times10^{-8}$ W/Hz for all $f$. The LTI system has $H(f)=2$ for $|f|<1200$ Hz and $0$ otherwise. According to this information,',
  parts:['[7 pts] Sketch the power spectral densities of the signal and the noise at the output.',
         '[6 pts] Find the power of the signal component at the output.',
         '[6 pts] Find the power of the noise component at the output.',
         '[6 pts] Find the output SNR in dB, and say whether $H(f)=2$ on $|f|<2000$ Hz would do better.'],
  sol:'<b>Given.</b> $S_M=5\\times10^{-4}\\cos^2(\\pi f/4000)$ on $|f|<2000$ Hz, $S_w=2\\times10^{-8}$ W/Hz, $H=2$ on $|f|<1200$ Hz.<br>'
     +'<b>Find.</b> The two output spectra, their powers and the SNR, and the effect of a wider filter.<br>'
     +'<b>Method.</b> Multiply by $|H|^2=4$ inside the passband. Integrate $\\cos^2$ through $\\cos^2x=\\tfrac12(1+\\cos2x)$.<br>'
     +'<b>Solution — (a).</b> $$S_x(f)=2\\times10^{-3}\\cos^2\\Bigl(\\frac{\\pi f}{4000}\\Bigr),\\ |f|<1200;\\qquad S_n(f)=8\\times10^{-8},\\ |f|<1200$$ The signal falls from $2\\times10^{-3}$ at $f=0$ to $2\\times10^{-3}\\cos^2(3\\pi/10)=6.91\\times10^{-4}$ W/Hz at $1200$ Hz.<br>'
     +'<b>Solution — (b).</b> $$\\begin{aligned}P_x&=2\\times10^{-3}\\int_{-1200}^{1200}\\tfrac12\\Bigl[1+\\cos\\frac{\\pi f}{2000}\\Bigr]df=10^{-3}\\Bigl[f+\\frac{2000}{\\pi}\\sin\\frac{\\pi f}{2000}\\Bigr]_{-1200}^{1200}\\\\&=10^{-3}\\Bigl[2400+\\frac{4000}{\\pi}\\sin\\frac{3\\pi}{5}\\Bigr]=10^{-3}\\bigl[2400+1210.9\\bigr]=3.611\\text{ W}\\end{aligned}$$<br>'
     +'<b>Solution — (c).</b> $$P_n=8\\times10^{-8}\\times2400=1.92\\times10^{-4}\\text{ W}$$<br>'
     +'<b>Solution — (d).</b> $$\\begin{aligned}\\text{SNR}&=\\frac{3.611}{1.92\\times10^{-4}}=1.881\\times10^{4}\\\\10\\log_{10}(1.881\\times10^{4})&=42.7\\text{ dB}\\end{aligned}$$ With $H=2$ on $|f|<2000$ Hz the signal power is $10^{-3}[4000+0]=4$ W and the noise $3.2\\times10^{-4}$ W. The SNR falls to $1.25\\times10^4$ ($41.0$ dB). The band from $1200$ to $2000$ Hz has an SNR of about $3000$, below the $1.88\\times10^4$ already reached.<br>'
     +'<b>Check.</b> $\\sin(3\\pi/5)=0.95106$ and $\\frac{4000}{\\pi}\\times0.95106=1210.9$. The gain $2$ cancels in the SNR, which is the same for $H=1$.',
  figSol: () => plot({xr:[-2500,2500], yr:[0,2.4], xl:'f\\;(\\text{Hz})', yl:'S(f)\\;(10^{-3}\\,\\text{W/Hz})', xs:500, yt:[1,2],
      ar:[[f=>Math.abs(f)<1200 ? 2*Math.pow(Math.cos(Math.PI*f/4000),2) : 0, -1200, 1200, C.dec.out]],
      cs:[[f=>Math.abs(f)<1200 ? 2*Math.pow(Math.cos(Math.PI*f/4000),2) : NaN, C.out],
          [f=>Math.abs(f)<2000 ? 0.5*Math.pow(Math.cos(Math.PI*f/4000),2) : NaN, C.in, '6 5'],
          [f=>Math.abs(f)<1200 ? 8e-5 : NaN, C.noise]],
      draw:a=>{ a.note(-1100, 2.1, 'S_x(f)', {tex:true, anchor:'end', color:C.out, fs:14});
                a.note(1550, 0.55, 'S_M(f)', {tex:true, anchor:'start', color:C.in, fs:14}); }}),
  err:'Common error: forget that the gain enters as $|H|^2=4$. With a factor $2$ both powers halve, so the SNR is right only by luck. The powers are wrong.',
  teach:'A narrower filter raises the SNR further, since $S_M$ falls with $f$ while the noise stays flat. It also cuts away more of the message, so the SNR is not the only design goal.' },
/* ---- a carrier, detected coherently ------------------------------------ */
{ id:'D5-30', module:'M5', type:'tonesnr', src:'S1718 Final Q3',
  stem:'Let $X(t)=A\\cos(2\\pi f_ct+\\Theta)+N(t)$ be applied to an ideal bandpass filter that passes $\\bigl||f|-f_c\\bigr|<2$ kHz, with output $Y(t)$. $Y(t)$ is multiplied by $2\\cos(2\\pi f_ct+\\Theta)$ and passed through an ideal LPF of cut-off $2$ kHz, with output $Z(t)$. $\\Theta$ is uniform on $(0,2\\pi)$, and $N(t)$ is zero-mean white noise with $N_0/2=5\\times10^{-6}$ W/Hz, independent of $\\Theta$. According to the information given above,',
  parts:['[6 pts] Find the noise power in $Y(t)$.',
         '[6 pts] Find $A$ so that the SNR of $Y(t)$ is $20$ dB.',
         '[7 pts] Derive $Z(t)$, and find the power of its signal and of its noise.',
         '[6 pts] Find the SNR of $Z(t)$ in dB, and compare it with that of $Y(t)$.'],
  sol:'<b>Given.</b> A carrier of amplitude $A$, a filter of half-width $2$ kHz about $\\pm f_c$, $N_0/2=5\\times10^{-6}$ W/Hz, a receiver locked to $\\Theta$, an LPF of $2$ kHz.<br>'
     +'<b>Find.</b> $P_n$, $A$, $Z(t)$ with its two powers, and the two SNRs.<br>'
     +'<b>Method.</b> Integrate the noise over both bands. Write the bandpass noise about the receiver\'s carrier, mix, and keep the lowpass terms.<br>'
     +'<b>Solution — (a).</b> $$P_n=5\\times10^{-6}\\times2\\times4000=0.04\\text{ W}$$<br>'
     +'<b>Solution — (b).</b> $$\\frac{A^2/2}{0.04}=100\\ \\Longrightarrow\\ A^2=8,\\quad A=2\\sqrt2=2.83\\text{ V}$$<br>'
     +'<b>Solution — (c).</b> $$Y(t)=\\bigl[A+n_I(t)\\bigr]\\cos(2\\pi f_ct+\\Theta)-n_Q(t)\\sin(2\\pi f_ct+\\Theta)$$ Multiply by $2\\cos(2\\pi f_ct+\\Theta)$ and keep the terms below $2$ kHz. $$Z(t)=A+n_I(t)$$ The signal is the constant $A$, with power $A^2=8$ W. The noise $n_I$ has $S_{n_I}=N_0=10^{-5}$ W/Hz on $|f|<2$ kHz. $$P_{n_I}=10^{-5}\\times4000=0.04\\text{ W}$$<br>'
     +'<b>Solution — (d).</b> $$\\text{SNR}_Z=\\frac{8}{0.04}=200\\ \\ (23.0\\text{ dB})$$ It is $3$ dB above the $20$ dB of $Y$. The mixer doubles the carrier power against the noise, because $n_Q$ drops out.<br>'
     +'<b>Check.</b> The SNR of $Z$ equals $P_R/(N_0W)=4/(10^{-5}\\times2000)=200$, the baseband SNR of DSB-SC.',
  figSol: () => plot({xr:[-3,3], yr:[0,1.4], xl:'f\\;(\\text{kHz})', yl:'S_Z(f)\\;(\\text{relative})', xs:1, yt:[],
      ar:[[f=>Math.abs(f)<2 ? 0.3 : 0, -2, 2, C.dec.mid]],
      cs:[[f=>Math.abs(f)<2 ? 0.3 : 0, C.noise]],
      draw:a=>{ a.impulse(0, 1.1, {color:C.out, label:false});
                a.note(0.12, 1.2, 'A^2=8\\,\\delta(f)', {tex:true, anchor:'start', color:C.out, fs:14});
                a.note(2.1, 0.42, 'N_0=10^{-5}', {tex:true, anchor:'start', color:C.muted, fs:14}); }}),
  err:'Common error: take the noise in $Z$ as $\\tfrac12P_n$. The receiver keeps all of $n_I$, and $P_{n_I}=P_n$.',
  teach:'The $3$ dB is the DSB-SC result seen from the input: the filter output SNR is $P_R/(2N_0W)$ and the detector output $P_R/(N_0W)$.' }

]);

window.DRILL_M5 = [

{ id:'m5-drill', module:'M5', nav:'Module 5 · practice questions',
  title:'Module 5 — practice questions',
  objective:'Thirty open-ended questions with worked solutions, in the form they are asked in.',
  keywords:'practice questions module 5 noise output snr baseband dsb-sc ssb conventional am envelope detector fm pm threshold pre-emphasis noise figure friis transmission loss repeaters',
  steps:0, blocks:[
  {t:'eyebrow', text:'Module 5 · Practice D5-01 … D5-30'},
  {t:'title', text:'Practice questions'},
  {t:'small', html:'Work each question before opening its solution. Use these checks:<ul><li>White noise has the two-sided density $N_0/2$: integrate it over both the positive and the negative band.</li><li>The in-phase noise $n_I$ carries the full power of the bandpass noise.</li><li>Compare every answer with $(S/N)_b=P_R/(N_0W)$ at the same received power.</li></ul>'},
  {t:'rule', short:true},
  {t:'drill', module:'M5'}
]}

];
})();
