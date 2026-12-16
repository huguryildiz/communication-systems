# Section 5.3: noise in angle modulation
part(3)
S = '5.3 · Noise in angle modulation'
opener('5.3', 'Noise in angle modulation', 'The noise turns the phase of the received wave. FM pushes that noise to high frequencies and trades bandwidth for output SNR.', ['PS 6.2'])

slide(S, 'The angle receiver with noise (1/2)',
 cols(p(r'An angle-modulated wave carries the message in its phase $\phi(t)$, with a fixed amplitude $A_c$. Its noise-limiting filter passes the Carson band $B_c=2(\beta+1)W$ (3.3).')
      + p(r'Write the filtered noise by its envelope $V_n=\sqrt{n_I^2+n_Q^2}$ and its phase $\Phi_n$: $n_I=V_n\cos\Phi_n$, $n_Q=V_n\sin\Phi_n$.', 'tx sm')
      + p(r'For this Gaussian noise, $\Phi_n$ is uniform on $[0,2\pi)$ and $V_n$, independent of it at the same time, is <b>Rayleigh</b>: $f_{V_n}(v)=\frac{v}{P_n}e^{-v^2/2P_n}$, $v\ge0$.', 'tx sm')
      + step(1, r'r(t)=A_c\cos\bigl(2\pi f_ct+\phi\bigr)+V_n\cos\bigl(2\pi f_ct+\Phi_n\bigr)', 'The received signal is the sum of two phasors.', mt=4, size=30)
      + box('The limiter', r'<p>A limiter fixes the amplitude of $r(t)$ (3.5). With a strong carrier, the noise part along the carrier changes the length of the phasor and has no first-order effect on its phase. The detector reads the phase alone.</p>'),
      fig('angRx', 700, 200, r'The receiver: a filter of width $B_c$, a limiter, a discriminator ($\frac{1}{2\pi}\frac{\mathrm{d}}{\mathrm{d}t}$ for FM) and a lowpass filter of width $W$.')
      + fig('angPhasor', 700, 330, r'The carrier $A_c$ at angle $\phi$ plus the noise phasor $V_n$. Only the part of $V_n$ across the carrier, $V_n\sin(\Phi_n-\phi)$, turns the phase.', style='margin-top:6px'),
      '1fr', '700px', 44),
 aside='PS 6.2. The received angle-modulated wave plus noise as one phasor.')

slide(S, 'The angle receiver with noise (2/2)',
 cols(p(r'Split $V_n$ into a part along the carrier, $V_n\cos(\Phi_n-\phi)$, and a part across it, $V_n\sin(\Phi_n-\phi)$. These are the two sides of a right triangle.')
      + step(2, r'\begin{aligned}\theta(t)&=\phi+\arctan\frac{V_n\sin(\Phi_n-\phi)}{A_c+V_n\cos(\Phi_n-\phi)}\\&\approx\phi+\underbrace{\frac{V_n}{A_c}\sin(\Phi_n-\phi)}_{Y_n(t)}\end{aligned}', r'With $V_n\ll A_c$ the denominator is about $A_c$, and $\arctan x\approx x$ for a small $x$.', mt=4, size=32),
      step(3, r'\phi=k_pm(t):\qquad y(t)=\theta(t)=k_pm(t)+Y_n(t)', 'A PM demodulator returns the phase $\\theta(t)$.', mt=0, size=32)
      + step(4, r'\begin{aligned}\phi&=2\pi k_f\int_{-\infty}^{t}m(\tau)\,\mathrm{d}\tau\\y(t)&=\frac{1}{2\pi}\,\frac{\mathrm{d}\theta}{\mathrm{d}t}=k_fm(t)+\frac{1}{2\pi}\,\frac{\mathrm{d}Y_n}{\mathrm{d}t}\end{aligned}', 'An FM demodulator returns the derivative of the phase over $2\\pi$. The derivative of the running integral gives back the message.', size=32)
      + box('Signal plus noise', r'<p>In both outputs the message and the noise add, as long as the carrier is strong. The noise term $Y_n$ is divided by $A_c$.</p>', 'green'),
      '1fr', '1fr', 56, 'start'),
 aside='PS 6.2. The small-angle step assumes a strong carrier; it is used, not proved.')

slide(S, 'The phase noise (1/2)',
 cols(p(r'The phase noise $Y_n$ is needed in terms of $n_I$ and $n_Q$, whose spectra are known (4.6).')
      + step(1, r'\begin{aligned}Y_n&=\frac{V_n}{A_c}\bigl[\sin\Phi_n\cos\phi-\cos\Phi_n\sin\phi\bigr]\\&=\frac{1}{A_c}\bigl[n_Q(t)\cos\phi(t)-n_I(t)\sin\phi(t)\bigr]\end{aligned}', r'Use $\sin(x-y)=\sin x\cos y-\cos x\sin y$, then $V_n\sin\Phi_n=n_Q$ and $V_n\cos\Phi_n=n_I$.', mt=4, size=32),
      p(r'The message phase $\phi(t)$ changes slowly against the noise. So hold $\phi$ fixed, find the autocorrelation of $Y_n$, then its spectrum.')
      + step(2, r'\begin{aligned}R_{Y_n}(\tau)&\approx\frac{\cos^2\phi\,R_{n_Q}(\tau)+\sin^2\phi\,R_{n_I}(\tau)}{A_c^2}\\S_{Y_n}(f)&\approx\frac{\cos^2\phi\,S_{n_Q}(f)+\sin^2\phi\,S_{n_I}(f)}{A_c^2}=\frac{S_{n_I}(f)}{A_c^2}\end{aligned}', r'The cross terms vanish: $n_I$ and $n_Q$ are uncorrelated. The two spectra are equal, and $\cos^2\phi+\sin^2\phi=1$ removes $\phi$.', mt=4, size=30),
      '1fr', '1fr', 56, 'start'),
 aside='PS 6.2. The slow-phase assumption is used as stated.')

slide(S, 'The phase noise (2/2)',
 cols(p(r'The filter passes $N_0/2$ on $\bigl||f|-f_c\bigr|<B_c/2$. Its two bands shifted to zero add, so $S_{n_I}=N_0$ on $|f|<B_c/2$.')
      + step(3, r'S_{Y_n}(f)=\frac{N_0}{A_c^2},\qquad |f|<\frac{B_c}{2}', 'Put $S_{n_I}=N_0$ into Step 2. It is zero outside that band.', mt=4, size=36)
      + p(r'<b>Example.</b> Double $A_c$. Then $S_{Y_n}=N_0/A_c^2$ is divided by $4$, which is $-6$ dB. A stronger carrier is turned less by the same noise.', 'tx sm f'),
      fig('angBand0', 640, 170, r'The noise the receiver filter passes: $N_0/2$ on $\bigl||f|-f_c\bigr|<B_c/2$.')
      + fig('angBand1', 640, 170, r'Its in-phase part: $N_0$ on $|f|<B_c/2$. The quadrature part has the same spectrum.', style='margin-top:4px')
      + fig('angBand2', 640, 170, r'The phase noise $Y_n$: $N_0/A_c^2$ on $|f|<B_c/2$.', style='margin-top:4px'),
      '1fr', '640px', 44),
 aside='PS 6.2. The phase noise is flat over half the Carson band.')

slide(S, 'Output noise spectra of PM and FM',
 cols(p(r'The demodulator acts on $Y_n$ as it acts on the phase. Then the lowpass filter keeps $|f|<W$.')
      + step(1, r'\text{PM:}\qquad S_{n_o}(f)=S_{Y_n}(f)=\frac{N_0}{A_c^2},\qquad |f|<W', 'The PM detector passes $Y_n$ unchanged.', mt=4, size=30)
      + step(2, r'\frac{1}{2\pi}\,\frac{\mathrm{d}}{\mathrm{d}t}\ \longleftrightarrow\ H(f)=\frac{j2\pi f}{2\pi}=jf,\qquad|H(f)|^2=f^2', r'A derivative multiplies the transform by $j2\pi f$; a filter multiplies a PSD by $|H(f)|^2$ (4.4).', size=30)
      + step(3, r'\text{FM:}\qquad S_{n_o}(f)=\frac{N_0f^2}{A_c^2},\qquad |f|<W', 'High message frequencies get the most noise. Pre-emphasis (5.4) answers this.', size=30)
      + p(r'<b>Example.</b> With $W=15$ kHz the FM output noise near $15$ kHz is $(15/1.5)^2=100$ times, or $20$ dB, above its value at $1.5$ kHz. In a frequency-multiplexed FM baseband the upper channels are therefore the noisiest.', 'tx sm f'),
      fig('fmPsd0', 620, 250, r'PM: the demodulated noise is flat at $N_0/A_c^2$ on $|f|<B_c/2$. The lowpass filter keeps $|f|<W$ (shaded).')
      + fig('fmPsd1', 620, 250, r'FM: the demodulated noise grows as $f^2$. The filter keeps only its lowest part, $|f|<W$.', style='margin-top:6px'),
      '1fr', '620px', 44),
 aside='PS 6.2. FM noise grows as the square of frequency.')

slide(S, 'Output noise and signal power',
 cols(step(1, r'\text{PM:}\quad P_{n_o}=\int_{-W}^{W}\frac{N_0}{A_c^2}\,\mathrm{d}f=\frac{2WN_0}{A_c^2}', 'The area of a rectangle of height $N_0/A_c^2$ and width $2W$.', mt=0, size=32)
      + step(2, r'\begin{aligned}\text{FM:}\quad P_{n_o}&=\frac{N_0}{A_c^2}\int_{-W}^{W}f^2\,\mathrm{d}f=\frac{N_0}{A_c^2}\Bigl[\frac{f^3}{3}\Bigr]_{-W}^{W}\\&=\frac{N_0}{A_c^2}\cdot\frac{2W^3}{3}=\frac{2N_0W^3}{3A_c^2}\end{aligned}', r'The antiderivative of $f^2$ is $f^3/3$; at $\pm W$: $W^3/3-(-W^3/3)=2W^3/3$.', size=32)
      + step(3, r'\text{PM: }P_{s_o}=k_p^2P_M,\qquad \text{FM: }P_{s_o}=k_f^2P_M', r'The message parts of $y(t)$ are $k_pm(t)$ and $k_fm(t)$; $P_M$ is the message power.', size=32),
      fig('fmPow', 640, 330, r'FM output noise $N_0f^2/A_c^2$ over $|f|<W$, $W=3$ kHz. Its area is $\tfrac23W^3=18.0$ in units of $N_0/A_c^2\cdot\text{kHz}^3$.')
      + p(r'<b>Example.</b> Widening the message filter from $W$ to $2W$ (still inside $B_c/2$) multiplies the FM noise power by $2^3=8$, and the PM noise power by $2$.', 'tx sm f', 'margin-top:10px'),
      '1fr', '640px', 44),
 aside='PS 6.2. Output noise and signal powers of PM and FM.')

slide(S, 'Output SNR of PM and FM (1/2)',
 cols(step(1, r'\begin{aligned}\text{PM:}\quad\frac{k_p^2P_M}{2WN_0/A_c^2}&=\frac{k_p^2A_c^2P_M}{2N_0W}\\\text{FM:}\quad\frac{k_f^2P_M}{2N_0W^3/(3A_c^2)}&=\frac{3k_f^2A_c^2P_M}{2N_0W^3}\end{aligned}', 'Divide each signal power by its noise power.', mt=0, size=34)
      + p(r'Bring in the indices of Chapter 3 (3.1, 3.3): $\beta_p=k_p\max|m|$ and $\beta_f=k_f\max|m|/W$. Write $P_M=P_{m_n}(\max|m|)^2$. The wave has constant amplitude, so $P_R=A_c^2/2$.'),
      step(2, r'\begin{aligned}\text{PM:}\quad\frac{k_p^2A_c^2P_M}{2N_0W}&=(k_p\max|m|)^2P_{m_n}\,\frac{A_c^2/2}{N_0W}\\&=\beta_p^2P_{m_n}\,\frac{P_R}{N_0W}\\\text{FM:}\quad\frac{3k_f^2A_c^2P_M}{2N_0W^3}&=3\Bigl(\frac{k_f\max|m|}{W}\Bigr)^2P_{m_n}\,\frac{A_c^2/2}{N_0W}\\&=3\beta_f^2P_{m_n}\,\frac{P_R}{N_0W}\end{aligned}', r'For FM, split $W^3=W^2\cdot W$ and put $W^2$ under $k_f\max|m|$.', mt=0, size=30),
      '1fr', '1fr', 48, 'start'),
 aside='PS 6.2. The indices bring the result into the baseband form.')

slide(S, 'Output SNR of PM and FM (2/2)',
 cols(eq(r'\begin{aligned}\text{PM:}\quad\Bigl(\frac{S}{N}\Bigr)_o&=\beta_p^2P_{m_n}\Bigl(\frac{S}{N}\Bigr)_b\\\text{FM:}\quad\Bigl(\frac{S}{N}\Bigr)_o&=3\beta_f^2P_{m_n}\Bigl(\frac{S}{N}\Bigr)_b\end{aligned}', r'<b>Key result.</b> Write $P_R/(N_0W)$ as $(S/N)_b$. It holds while the carrier is strong, $V_n\ll A_c$.', f=True, size=40)
      + p(r'For a tone, $P_{m_n}=\tfrac12$, so the FM gain is $\tfrac32\beta_f^2$.', 'tx sm')
      + p(r'<b>Example.</b> Doubling the peak deviation at the same $P_R$ and $W$ doubles $\beta_f$. $(S/N)_o$ grows as $\beta_f^2$: $4$ times, or $+6$ dB.', 'tx sm f')
      + err(r'Using $\beta_f^2P_{m_n}$ for FM. The factor $3$ comes from the $f^2$ noise spectrum; without it FM looks $4.8$ dB worse.'),
      fig('fmGain', 680, 420, r'The gain over baseband for a tone: FM (green) and PM (dashed). DSB-SC is the $0$ dB line and AM at $a=1$ the amber line. At $\beta=5$, FM gains $15.7$ dB.'),
      '1fr', '680px', 44),
 aside='PS 6.2. The FM gain is 3 beta^2 P_mn over baseband.')

slide(S, 'Bandwidth for SNR',
 cols(p('FM gains SNR by spending bandwidth. Write its gain through the bandwidth the channel uses.')
      + step(1, r'\Omega=\frac{B_c}{W}=\frac{2(\beta+1)W}{W}=2(\beta+1),\qquad\beta=\frac{\Omega}{2}-1', r'$\Omega$ says how many times the message bandwidth the channel uses.', mt=4, size=30)
      + step(2, r'\frac{(S/N)_o}{(S/N)_b}=3P_{m_n}\Bigl(\frac{\Omega}{2}-1\Bigr)^2\approx\frac34P_{m_n}\,\Omega^2,\quad \Omega\gg2', r'Put $\beta=\Omega/2-1$ into $3\beta^2P_{m_n}$. For $\Omega\gg2$, $3(\Omega/2)^2=\tfrac34\Omega^2$.', size=30)
      + box('Bandwidth against SNR', r'<p>Double the bandwidth of wideband FM and the output SNR grows about $4$ times, or $6$ dB. AM, DSB-SC and SSB have no such trade.</p>', 'green')
      + p(r'<b>Example.</b> A tone with $\beta_f=5$: $\Omega=2(5+1)=12$, and the gain is $3\times25\times0.5=37.5$, or $15.7$ dB.', 'tx sm f'),
      fig('bwTrade', 660, 420, r'The FM gain for a tone against $\Omega=B_c/W$ (green), and its large-$\Omega$ form $\tfrac34P_{m_n}\Omega^2$ (thin dashed). SSB and DSB-SC stay at $0$ dB.'),
      '1fr', '660px', 44),
 aside='PS 6.2. FM trades bandwidth for output SNR.')

slide(S, 'The FM chain in spectra',
 cols(p('Follow the noise through each block of the FM receiver.')
      + '<ol class="steps" style="font-size:27px;line-height:1.3;margin:6px 0 14px 0;padding-left:40px">'
        r'<li><b>Input.</b> The FM wave fills about $B_c$ around $\pm f_c$; white noise $N_0/2$ covers every $f$.</li>'
        r'<li><b>Filter and limiter.</b> Noise $N_0/2$ on the band $B_c$; the limiter keeps only the phase.</li>'
        r'<li><b>Phase.</b> $\theta=\phi+Y_n$, with $S_{Y_n}=N_0/A_c^2$ flat on $|f|<B_c/2$.</li>'
        r'<li><b>Discriminator.</b> $|H|^2=f^2$: noise $N_0f^2/A_c^2$, message $k_fm(t)$.</li>'
        r'<li><b>Lowpass filter.</b> Keeps $|f|<W$: noise power $2N_0W^3/(3A_c^2)$, so $(S/N)_o=3\beta_f^2P_{m_n}(S/N)_b$.</li></ol>'
      + box('Why FM wins', r'<p>The lowpass filter removes the $f^2$ noise between $W$ and $B_c/2$: a share $1-1/(\beta+1)^3$, which is $99\%$ at $\beta=4$.</p>'),
      fig('fmChain', 700, 560, r'Top: the FM band $B_c$ (cyan) at $\pm f_c$ and the noise $N_0/2$ it passes (amber). Middle: the flat phase noise and, after the discriminator, $f^2$ noise on $|f|<B_c/2$. Bottom: what the lowpass filter keeps, $|f|<W$.'),
      '1fr', '700px', 44),
 aside='PS 6.2. The whole FM receiver chain in one figure.')

GIV = r'A tone with $W=10$ kHz is sent by FM with $\beta_f=4$. The channel attenuates by $70$ dB and adds noise with $N_0/2=10^{-14}$ W/Hz.'
FND = [('(a)', r'Find $B_c$ and $P_T$ for $(S/N)_o=50$ dB.'), ('(b)', r'Find $P_T$ for PM with $\beta_p=4$, and check the strong-carrier condition.')]
example(S, 'Example 5.4: power for an FM link', 'Example 5.4 · part 1 of 2', 'EXAMPLE 5.4', GIV, FND, [0],
 sol('SOLUTION (a)')
 + step(1, r'B_c=2(\beta+1)W=2(4+1)\times10=\R{100\ \text{kHz}}', "Carson's rule.", mt=4, size=28)
 + step(2, r'3\beta_f^2P_{m_n}=3\times16\times0.5=24\quad(13.8\ \text{dB})', r'A tone has $P_{m_n}=\tfrac12$.', size=28)
 + step(3, r'\Bigl(\frac{S}{N}\Bigr)_b=\frac{10^{5}}{24}=4167\quad(36.2\ \text{dB})', r'$50$ dB is $10^5$; in dB the step is $50-13.8=36.2$.', size=28)
 + step(4, r'\begin{aligned}P_R&=4167\times2\times10^{-10}=8.33\times10^{-7}\ \text{W}\\P_T&=10^{7}P_R=\R{8.33\ \text{W}}\end{aligned}', r'$N_0W=2\times10^{-14}\times10^{4}=2\times10^{-10}$ W; $70$ dB is a factor $10^7$.', size=28)
 + err(r'Dropping the factor $3$: that gives $25$ W, the PM answer.'),
 below=fig('exFm0', 560, 140, r'Gain over baseband: FM (green), PM (dashed).'),
 aside='Example 5.4, part 1. PS 6.2.')

example(S, 'Example 5.4: power for an FM link', 'Example 5.4 · part 2 of 2', 'EXAMPLE 5.4', GIV, FND, [1],
 sol('SOLUTION (b)')
 + step(5, r'\begin{aligned}\Bigl(\frac{S}{N}\Bigr)_b&=10^5/8=12500\\P_R&=12500\times2\times10^{-10}=2.5\times10^{-6}\ \text{W}\\P_T&=10^7P_R=\R{25\ \text{W}}\end{aligned}', r'PM gains only $\beta_p^2P_{m_n}=16\times0.5=8$.', mt=4, size=28)
 + step(6, r'\frac{P_R}{N_0B_c}=\frac{8.33\times10^{-7}}{2\times10^{-14}\times10^{5}}=\R{417}', r'Strong carrier in the band $B_c$: the FM result holds. For PM, $2.5\times10^{-6}/(2\times10^{-9})=1250$.', size=28)
 + fig('exFm1', 900, 150, r'<b>Check.</b> $(S/N)_o$ against $P_T$: FM (green) and PM (dashed) are $10\log_{10}(24/8)=4.8$ dB apart. Red: the $50$ dB target.'),
 aside='Example 5.4, part 2.')

GIV = r'An FM receiver gets $P_R=1.2\times10^{-12}$ W of music with $W=15$ kHz and $P_{m_n}=0.1$, sent with $\beta_f=5$. The noise has $N_0=8\times10^{-21}$ W/Hz.'
FND = [('(a)', r'Find $B_c$, $(S/N)_b$ and $(S/N)_o$ in dB.'), ('(b)', r'Check the strong-carrier condition in the band $B_c$.')]
example(S, 'FM music above threshold', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'B_c=2(5+1)\times15=\R{180\ \text{kHz}}', "Carson's rule.", mt=0, size=28)
 + step(2, r'\Bigl(\frac{S}{N}\Bigr)_b=\frac{1.2\times10^{-12}}{8\times10^{-21}\times1.5\times10^{4}}=10^{4}=40.0\ \text{dB}', r'$N_0W=1.2\times10^{-16}$ W.', size=27)
 + step(3, r'\Bigl(\frac{S}{N}\Bigr)_o=3\times25\times0.1\times10^4=7.5\times10^4=\R{48.75\ \text{dB}}', r'The gain $3\beta_f^2P_{m_n}=7.5$ is only $8.75$ dB: music has a small $P_{m_n}$.', size=27)
 + step(4, r'\frac{P_R}{N_0B_c}=\frac{1.2\times10^{-12}}{8\times10^{-21}\times1.8\times10^{5}}=\R{833}\ (29.2\ \text{dB})', 'The carrier is far above the noise in the band, so the result holds.', size=27)
 + err(r'Using the tone value $P_{m_n}=\tfrac12$ for music: $7$ dB too much.'),
 aside='Extra example, new numbers. PS 6.2.')

GIV = r'An FM receiver has $A_c=10^{-3}$ V, $N_0=2\times10^{-15}$ W/Hz and $W=5$ kHz. The message is a tone of amplitude $1$ V with $k_f=10$ kHz/V.'
FND = [('(a)', r'Find the output noise power and the output signal power.'), ('(b)', r'Find $(S/N)_o$, and check it with $3\beta_f^2P_{m_n}(S/N)_b$.')]
example(S, 'FM output noise from its spectrum', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'P_{n_o}=\frac{2N_0W^3}{3A_c^2}=\frac{2\times2\times10^{-15}\times1.25\times10^{11}}{3\times10^{-6}}=\R{166.7\ \text{Hz}^2}', r'$W^3=(5\times10^3)^3=1.25\times10^{11}$. The output is a frequency, so its power is in Hz$^2$.', mt=0, size=26)
 + step(2, r'P_{s_o}=k_f^2P_M=(10^4)^2\times0.5=\R{5\times10^{7}\ \text{Hz}^2}', r'A tone of amplitude $1$ V has $P_M=0.5$ V$^2$.', size=27)
 + step(3, r'\Bigl(\frac{S}{N}\Bigr)_o=\frac{5\times10^{7}}{166.7}=\R{3.0\times10^{5}}=\R{54.8\ \text{dB}}', 'Divide signal power by noise power.', size=27)
 + step(4, r'\begin{aligned}\beta_f&=\frac{10^4}{5\times10^3}=2,\quad\Bigl(\frac{S}{N}\Bigr)_b=\frac{A_c^2/2}{N_0W}=\frac{5\times10^{-7}}{10^{-11}}=5\times10^4\\3\beta_f^2P_{m_n}\Bigl(\frac{S}{N}\Bigr)_b&=3\cdot4\cdot\tfrac12\cdot5\times10^4=3\times10^5\end{aligned}', 'The formula gives the same value.', size=26),
 aside='Extra example, new numbers. PS 6.2.')

GIV = r'A tone is sent at $(S/N)_b=30$ dB in a channel band $B_c=6W$. Compare PM and FM with the same Carson band.'
FND = [('(a)', r'Find $\beta$ for $B_c=6W$, and the gain of PM and of FM.'), ('(b)', r'Find both output SNRs in dB.')]
example(S, 'PM against FM in one band', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'2(\beta+1)W=6W\ \Longrightarrow\ \R{\beta=2}', "Carson's rule for both.", mt=0, size=30)
 + step(2, r'\text{PM: }\beta_p^2P_{m_n}=4\times0.5=2\ (3.0\ \text{dB}),\qquad\text{FM: }3\beta_f^2P_{m_n}=6\ (7.8\ \text{dB})', r'A tone has $P_{m_n}=\tfrac12$.', size=27)
 + step(3, r'(S/N)_o:\ \text{PM }\R{33.0\ \text{dB}},\qquad\text{FM }\R{37.8\ \text{dB}}', r'Add the gains in dB to $30$ dB; FM is $10\log_{10}3=4.8$ dB better.', size=28)
 + err(r'Using the PM gain $\beta^2P_{m_n}$ for FM: it drops the factor $3$.'),
 aside='Extra example, new numbers. PS 6.2.')

tryit(S, 'Try it: noise in FM and PM',
 r'<p><b>Shows:</b> the output noise spectra of PM and FM across the receiver band, with the lowpass filter and the SNR gain over baseband.</p><p><b>Change:</b> PM or FM, and the index $\beta$.</p><p><b>Predict, then check:</b> FM noise rises as $f^2$; doubling $\beta$ adds about $6$ dB to the FM output SNR.</p>',
 [('Gain of FM and PM over baseband', r'$\Omega$ and both gains for $\beta=1$ to $5$', r'$\beta=4$: $\Omega=10$, FM $13.8$ dB, PM $9.0$ dB'),
  ('Transmitter power for an FM link', 'Example 5.4 in code', r'$B_c=100$ kHz; $(S/N)_b=36.2$ dB; FM $8.33$ W; PM $25.00$ W'),
  ('Noise at an FM discriminator', 'Simulates the discriminator noise', r'theory $P_{n_o}=833$ Hz$^2$; simulation within $5\%$')],
 aside='Laboratory and code pages of Section 5.3 on the course site.')

slide(S, 'The capture effect in FM',
 cols(p(r'Now a second FM station in the same band replaces the noise. The wanted wave has amplitude $A_1$ and phase $\phi_1$, the other one $A_2$ and $\phi_2$.')
      + step(1, r'r(t)=A_1\cos\bigl(2\pi f_ct+\phi_1\bigr)+A_2\cos\bigl(2\pi f_ct+\phi_2\bigr)', 'Two phasors add, as for the carrier and the noise.', mt=4, size=30)
      + step(2, r'\theta=\phi_1+\arctan\frac{\rho\sin\psi}{1+\rho\cos\psi},\qquad\rho=\frac{A_2}{A_1},\ \ \psi=\phi_2-\phi_1', 'The same right triangle as for the noise phasor. The limiter removes the amplitude.', size=30)
      + step(3, r'\rho\ll1:\quad\theta\approx\phi_1+\rho\sin\psi', 'The weaker station only disturbs the phase slightly. The output follows the stronger message.', size=32),
      box('Capture effect', r'<p>An FM receiver reproduces the <b>stronger</b> station and suppresses the weaker one. With $\rho>1$ the roles swap, and the output follows $\phi_2$.</p>', 'green')
      + p(r'When the two are nearly equal, $\rho\approx1$, small changes of the amplitudes move the output from one station to the other, with strong distortion.')
      + p(r'<b>Example.</b> $\rho=0.1$, a station $20$ dB weaker: the phase error is at most $\arcsin 0.1=0.100$ rad, or $5.7^\circ$.'),
      '1fr', '620px', 48, 'start'),
 aside='The capture effect, from the two-phasor picture of the noisy angle receiver.')

