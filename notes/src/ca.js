/* Course notes — Appendix A.

   The results each chapter carries forward, and nothing else: one table a
   chapter, one row for each card of that module's summary slide (m<N>-synth),
   in the module's order, with the card's question and its result in the
   notation of the slide. Each row names its chapter and the textbook chapter
   it belongs to. No derivations. A card changed on a summary slide is changed
   here too.

   `editions.js` slices this file at the APPENDIX heading and makes it Part 2
   of the Formula and Notation Reference, so the appendix and that part are one
   source rather than two copies to keep in step. */
(function(){

window.CA = [

{t:'h1', num:'APPENDIX A', text:'Summary of formulas'},
{t:'p', lead:true, text:'The results each chapter carries forward, in course order and without derivations.'},

/* ---------------------------------------------------------------- 1 ------ */
{t:'h2', num:'A.1', text:'Signals and linear systems — Chapter 2'},
{t:'table', cap:'The results of Chapter 2.', head:['Question','Result','Source'], rows:[
 ['How is the output of an LTI system found in time?','$y(t)=x(t)* h(t)=\\int x(\\tau)h(t-\\tau)\\,\\mathrm{d}\\tau$, with $h(t)$ the response to $\\delta(t)$.','Ch. 2 &middot; PS CH2'],
 ['What does an impulse do inside an integral?','It sifts: $\\int x(t)\\delta(t-t_0)\\,\\mathrm{d}t=x(t_0)$.','Ch. 2 &middot; PS CH2'],
 ['How are the Fourier-series coefficients found?','$x_n=\\tfrac{1}{T_0}\\int_{T_0}x(t)e^{-j2\\pi nt/T_0}\\,\\mathrm{d}t$. Through an LTI system each line is scaled by $H(n/T_0)$.','Ch. 2 &middot; PS CH2'],
 ['What is the transform of a pulse?','$\\Pi(t/T)\\leftrightarrow T\\operatorname{sinc}(fT)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$ and the first zero at $1/T$.','Ch. 2 &middot; PS CH2'],
 ['What do a delay and duality do to a transform?','$x(t-t_0)\\leftrightarrow e^{-j2\\pi ft_0}X(f)$, and $X(t)\\leftrightarrow x(-f)$.','Ch. 2 &middot; PS CH2'],
 ['What does a carrier do to a spectrum?','$x(t)\\cos(2\\pi f_ct)\\leftrightarrow\\tfrac12X(f-f_c)+\\tfrac12X(f+f_c)$.','Ch. 2 &middot; PS CH2'],
 ['What does a filter do in frequency?','It multiplies: $Y(f)=X(f)H(f)$. An ideal filter keeps its band and removes the rest.','Ch. 2 &middot; PS CH2'],
 ['Which bandwidth measures were used?','Absolute, null-to-null or main lobe, $3$ dB, and RMS: $W_{\\text{rms}}^2=\\int f^2|G|^2\\,\\mathrm{d}f/\\int|G|^2\\,\\mathrm{d}f$.','Ch. 2 &middot; PS CH2'],
 ['How is energy read from the spectrum?','Rayleigh: $\\mathcal{E}_x=\\int|X(f)|^2\\,\\mathrm{d}f$. $\\mathcal{G}_x(f)=|X(f)|^2$ is the transform of $R_x(\\tau)$.','Ch. 2 &middot; PS CH2'],
 ['How does power pass a filter?','$S_y(f)=|H(f)|^2S_x(f)$ and $P=\\int S(f)\\,\\mathrm{d}f$. A periodic signal has $P_x=\\sum|x_n|^2$.','Ch. 2 &middot; PS CH2'],
 ['What is the Hilbert transform?','$\\mathcal{F}[\\hat{x}]=-j\\operatorname{sgn}(f)X(f)$: every frequency $90^\\circ$ late, so $\\cos\\to\\sin$ and $\\hat{\\hat{x}}=-x$.','Ch. 2 &middot; PS CH2'],
 ['How is a bandpass signal written by lowpass signals?','$x=x_I\\cos(2\\pi f_ct)-x_Q\\sin(2\\pi f_ct)=\\operatorname{Re}[\\tilde{x}e^{j2\\pi f_ct}]$, with $\\tilde{x}=x_I+jx_Q=Ve^{j\\theta}$.','Ch. 2 &middot; PS CH2']
]},

/* ---------------------------------------------------------------- 2 ------ */
{t:'h2', num:'A.2', text:'Amplitude modulation — Chapter 3'},
{t:'table', cap:'The results of Chapter 3.', head:['Question','Result','Source'], rows:[
 ['What does multiplying by $\\cos(2\\pi f_ct)$ do to a spectrum?','It moves it to $\\pm f_c$ with half the height: $m(t)\\cos(2\\pi f_ct)\\leftrightarrow\\tfrac12M(f-f_c)+\\tfrac12M(f+f_c)$.','Ch. 3 &middot; PS CH3'],
 ['What are the bandwidth and power of DSB-SC?','$B_T=2W$ and $P_u=A_c^2P_m/2$, for a message of power $P_m$.','Ch. 3 &middot; PS CH3'],
 ['What does a phase error do to DSB-SC demodulation?','The output is $\\tfrac{A_c}{2}m(t)\\cos\\phi$. At $\\phi=90^\\circ$ it vanishes.','Ch. 3 &middot; PS CH3'],
 ['When can an envelope detector recover conventional AM?','When $a\\le1$, so that $1+a\\,m_n(t)\\ge0$. Then the envelope is $A_c[1+a\\,m_n(t)]$.','Ch. 3 &middot; PS CH3'],
 ['What share of the AM power carries the message?','$\\eta=a^2P_{m_n}/(1+a^2P_{m_n})$. For one tone at most $\\tfrac13$, at $a=1$.','Ch. 3 &middot; PS CH3'],
 ['How is the index read from the envelope?','$a=(A_{\\max}-A_{\\min})/(A_{\\max}+A_{\\min})$, for a message with $\\min m_n=-1$.','Ch. 3 &middot; PS CH3'],
 ['How is an SSB wave written in time?','$u(t)=A_cm(t)\\cos(2\\pi f_ct)\\mp A_c\\hat m(t)\\sin(2\\pi f_ct)$: minus for the USB. $B_T=W$.','Ch. 3 &middot; PS CH3'],
 ['What condition must a VSB filter meet?','$H(f-f_c)+H(f+f_c)$ is constant for $|f|\\le W$. The bandwidth is $W+f_a$.','Ch. 3 &middot; PS CH3'],
 ['How do real modulators form the product?','A square law, a switch or a ring of diodes makes the product with the carrier. A bandpass filter at $f_c$ keeps it.','Ch. 3 &middot; PS CH3'],
 ['How is the RC of an envelope detector chosen?','$1/f_c\\ll RC\\ll1/W$: slow next to the carrier, fast next to the message.','Ch. 3 &middot; PS CH3'],
 ['What does a phase error do in QCM?','$y_1=\\tfrac{A_c}{2}[m_1\\cos\\phi-m_2\\sin\\phi]$: the other message leaks in as crosstalk.','Ch. 3 &middot; PS CH3'],
 ['Where are the oscillator and the image of a superheterodyne?','$f_{LO}=f_c+f_{IF}$ and $f_c\'=f_c+2f_{IF}$. The RF filter needs $B_{RF}<2f_{IF}$.','Ch. 3 &middot; PS CH3']
]},

/* ---------------------------------------------------------------- 3 ------ */
{t:'h2', num:'A.3', text:'Angle modulation — Chapter 4'},
{t:'table', cap:'The results of Chapter 4.', head:['Question','Result','Source'], rows:[
 ['How are PM and FM written through the phase $\\phi(t)$?','PM: $\\phi(t)=k_p\\,m(t)$. FM: $\\phi(t)=2\\pi k_f\\int_{-\\infty}^{t}m(\\tau)\\,d\\tau$, so $f_i(t)=f_c+k_f\\,m(t)$.','Ch. 4 &middot; PS CH4'],
 ['How are FM and PM related?','FM by $m(t)$ is PM by the integral of $m(t)$. PM by $m(t)$ is FM by the derivative of $m(t)$.','Ch. 4 &middot; PS CH4'],
 ['How are the peak deviations and the indices defined?','$\\Delta\\phi_{\\max}=k_p\\max|m(t)|$ and $\\Delta f_{\\max}=k_f\\max|m(t)|$. Then $\\beta_p=\\Delta\\phi_{\\max}$ and $\\beta_f=\\Delta f_{\\max}/W$.','Ch. 4 &middot; PS CH4'],
 ['What does narrowband angle modulation look like?','For $|\\phi(t)|\\ll1$, $u(t)\\approx A_c\\cos(2\\pi f_ct)-A_c\\,\\phi(t)\\sin(2\\pi f_ct)$. It occupies $2W$, as AM does.','Ch. 4 &middot; PS CH4'],
 ['What is the spectrum of angle modulation by a tone?','$u(t)=\\sum_{n}A_cJ_n(\\beta)\\cos\\bigl(2\\pi(f_c+nf_m)t\\bigr)$: lines $f_m$ apart, with $J_{-n}(\\beta)=(-1)^nJ_n(\\beta)$.','Ch. 4 &middot; PS CH4'],
 ['What is the power of an angle-modulated wave?','$P_u=A_c^2/2$ for every $\\beta$, because $\\sum_nJ_n^2(\\beta)=1$. The message only moves power between lines.','Ch. 4 &middot; PS CH4'],
 ['What is Carson\'s rule?','$B_c=2(\\beta+1)W=2(\\Delta f_{\\max}+W)$. For a tone with a whole-number $\\beta$ it holds over $99\\,\\%$ of the power.','Ch. 4 &middot; PS CH4'],
 ['How does the bandwidth change with $f_m$ for a tone?','FM: $B_c=2(k_fa+f_m)$, almost fixed when $k_fa\\gg f_m$. PM: $B_c=2(k_pa+1)f_m$, which grows in proportion to $f_m$.','Ch. 4 &middot; PS CH4'],
 ['How does the Armstrong transmitter reach a large deviation?','It makes narrowband FM, then multiplies the frequency by $n$, which multiplies $f_c$ and $\\phi(t)$ by $n$. A mixer then moves $nf_c$ without changing $\\phi$.','Ch. 4 &middot; PS CH4'],
 ['How does a discriminator recover $m(t)$?','A filter with $|H(f)|$ linear about $f_c$ turns the frequency into the envelope $V_0+kk_f\\,m(t)$. An envelope detector reads it.','Ch. 4 &middot; PS CH4'],
 ['What does a phase-locked loop give out?','When the loop gain is large over the message band, $v(t)=(k_f/k_v)\\,m(t)$. With $G(f)=g$ the loop is a first-order lowpass with $K=k_vg$.','Ch. 4 &middot; PS CH4'],
 ['How is FM stereo built and received?','$x(t)=S(t)+A_p\\cos(2\\pi f_pt)+D(t)\\cos(4\\pi f_pt)$, with $f_p=19$ kHz. A mono receiver keeps $S$ below $15$ kHz, and a stereo one doubles the pilot to recover $D$.','Ch. 4 &middot; PS CH4']
]},

/* ---------------------------------------------------------------- 4 ------ */
{t:'h2', num:'A.4', text:'Probability and random processes — Chapter 5'},
{t:'table', cap:'The results of Chapter 5.', head:['Question','Result','Source'], rows:[
 ['What are total probability and Bayes\' rule?','$P(A)=\\sum_iP(A|E_i)P(E_i)$ over a partition, and $P(E_j|A)=P(A|E_j)P(E_j)/P(A)$.','Ch. 5 &middot; PS CH5'],
 ['How is a Gaussian probability found?','For $X\\sim\\mathcal N(m,\\sigma^2)$, $P(X>x)=Q\\bigl((x-m)/\\sigma\\bigr)$, with $Q(x)=\\frac{1}{\\sqrt{2\\pi}}\\int_x^\\infty e^{-t^2/2}dt$ and $Q(-x)=1-Q(x)$.','Ch. 5 &middot; PS CH5'],
 ['What are the mean and autocorrelation of a process?','$m_X(t)=E[X(t)]$ and $R_X(t_1,t_2)=E[X(t_1)X(t_2)]$, both averages over the ensemble.','Ch. 5 &middot; PS CH5'],
 ['What are $m_X$ and $R_X$ of $A\\cos(2\\pi f_0t+\\Theta)$, $\\Theta$ uniform?','$m_X=0$ and $R_X(\\tau)=\\frac{A^2}{2}\\cos(2\\pi f_0\\tau)$. A random amplitude gives $\\frac{E[A^2]}{2}\\cos(2\\pi f_0\\tau)$.','Ch. 5 &middot; PS CH5'],
 ['When is a process wide-sense stationary?','When $m_X$ is constant and $R_X(t_1,t_2)$ depends only on $\\tau=t_1-t_2$. Then $R_X$ is even and $|R_X(\\tau)|\\le R_X(0)=P_X$.','Ch. 5 &middot; PS CH5'],
 ['What is the autocorrelation of a sum $X+Y$?','$R_Z=R_X+R_Y+R_{XY}+R_{YX}$, and $S_Z=S_X+S_Y+2\\operatorname{Re}S_{XY}$. The cross terms vanish for uncorrelated zero-mean processes.','Ch. 5 &middot; PS CH5'],
 ['What does an LTI system do to the mean and autocorrelation?','$m_Y=m_XH(0)$, $R_{XY}(\\tau)=R_X(\\tau)* h(-\\tau)$ and $R_Y(\\tau)=R_X(\\tau)* h(\\tau)* h(-\\tau)$.','Ch. 5 &middot; PS CH5'],
 ['What is the power spectral density?','$S_X(f)=\\mathcal F[R_X(\\tau)]$ for a WSS process, and $P_X=R_X(0)=\\int S_X(f)\\,df$.','Ch. 5 &middot; PS CH5'],
 ['What does a filter do to a power spectrum?','$S_Y(f)=S_X(f)|H(f)|^2$ and $S_{XY}(f)=S_X(f)H^*(f)$.','Ch. 5 &middot; PS CH5'],
 ['What is white Gaussian noise?','A zero-mean Gaussian process with $S_n(f)=N_0/2$ and $R_n(\\tau)=\\frac{N_0}{2}\\delta(\\tau)$, $N_0=kT$. Samples at different times are independent.','Ch. 5 &middot; PS CH5'],
 ['What is the equivalent noise bandwidth?','$B_{neq}=\\int|H(f)|^2df/(2H_{\\max}^2)$, so white noise through $H$ has power $N_0B_{neq}H_{\\max}^2$. An RC lowpass has $B_{neq}=1/(4RC)$.','Ch. 5 &middot; PS CH5'],
 ['What are the in-phase and quadrature parts of bandpass noise?','$n=n_I\\cos2\\pi f_ct-n_Q\\sin2\\pi f_ct$, with $S_{n_I}=S_{n_Q}=S_n(f-f_c)+S_n(f+f_c)$ on $|f|<W$ and $P_{n_I}=P_{n_Q}=P_n$.','Ch. 5 &middot; PS CH5']
]},

/* ---------------------------------------------------------------- 5 ------ */
{t:'h2', num:'A.5', text:'Noise in analog communication — Chapter 6'},
{t:'table', cap:'The results of Chapter 6.', head:['Question','Result','Source'], rows:[
 ['What is the baseband SNR?','$(S/N)_b=P_R/(N_0W)$, the output SNR of a system with no carrier and an ideal lowpass filter of width $W$. Every system is compared with it at the same $P_R$.','Ch. 6 &middot; PS CH6'],
 ['What is the output SNR of coherent DSB-SC?','$(S/N)_o=(S/N)_b$. The signal gives $A_c^2P_m/4$ and the noise $N_0W/2$. A phase error $\\phi$ multiplies it by $\\cos^2\\phi$.','Ch. 6 &middot; PS CH6'],
 ['What is the output SNR of SSB?','$(S/N)_o=(S/N)_b$, in half the bandwidth of DSB-SC.','Ch. 6 &middot; PS CH6'],
 ['What is the output SNR of conventional AM?','$(S/N)_o=\\eta(S/N)_b$ with $\\eta=a^2P_{m_n}/(1+a^2P_{m_n})<1$, for a coherent detector and for an envelope detector at high SNR.','Ch. 6 &middot; PS CH6'],
 ['What happens to an envelope detector at low SNR?','The message is multiplied by the noise, $V_r\\approx V_n+\\frac{A_cn_I}{V_n}(1+am_n)$. The formula $\\eta(S/N)_b$ no longer holds: this is the threshold effect.','Ch. 6 &middot; PS CH6'],
 ['What is the phase noise of an angle receiver?','With a strong carrier, $Y_n=\\frac{1}{A_c}(n_Q\\cos\\phi-n_I\\sin\\phi)$ with $S_{Y_n}=N_0/A_c^2$ on $|f|<B_c/2$.','Ch. 6 &middot; PS CH6'],
 ['What is the output noise spectrum of FM?','$S_{n_o}=N_0f^2/A_c^2$ on $|f|<W$, with power $2N_0W^3/(3A_c^2)$. PM has the flat $N_0/A_c^2$ and power $2N_0W/A_c^2$.','Ch. 6 &middot; PS CH6'],
 ['What is the output SNR of PM and FM?','$\\beta_p^2P_{m_n}(S/N)_b$ for PM and $3\\beta_f^2P_{m_n}(S/N)_b$ for FM, above threshold. FM trades bandwidth $2(\\beta+1)W$ for SNR.','Ch. 6 &middot; PS CH6'],
 ['Where is the FM threshold?','At $(S/N)_b=20(\\beta+1)$, a rule from measurement. At threshold, $(S/N)_o=60\\beta^2(\\beta+1)P_{m_n}$.','Ch. 6 &middot; PS CH6'],
 ['What does pre-emphasis gain?','De-emphasis $H_d=1/(1+jf/f_0)$ cuts the FM noise by $\\frac{(W/f_0)^3}{3[W/f_0-\\arctan(W/f_0)]}$, with $f_0=1/(2\\pi\\tau)$.','Ch. 6 &middot; PS CH6'],
 ['What are the noise figure and the Friis formula?','$F=1+T_e/T_0$ with $T_0=290$ K, so $(S/N)_o=(S/N)_i/F$ at $T_0$. A cascade has $F=F_1+\\frac{F_2-1}{G_1}+\\frac{F_3-1}{G_1G_2}+\\cdots$.','Ch. 6 &middot; PS CH6'],
 ['What do repeaters do on a lossy line?','A line of loss $L$ and its amplifier have $F=LF_a$. $K$ segments give $F\\approx KLF_a$, so $(S/N)_o\\approx P_T/(KLF_aN_0B)$, against $L^K$ for one line.','Ch. 6 &middot; PS CH6']
]},

];
})();
