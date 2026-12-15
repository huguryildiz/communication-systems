# Cover, course conventions, contents, chapter opening, results carried in, decibels, and Section 5.1
part(1)
add('''<section class="slide cover" data-p="">
 <div style="flex:1;display:grid;grid-template-columns:1fr auto;align-items:center">
  <div>
   <p class="cv-eb">EE 312 &nbsp;•&nbsp; Communication Systems I</p>
   <svg width="200" height="8" aria-label="Accent rule" style="display:block;margin:36px 0 52px"><rect width="200" height="8" fill="#C8102E"/></svg>
   <p class="cv-ch">CHAPTER 5</p>
   <p class="cv-t" style="margin-top:18px">Effect of Noise on<br>Analog Communication Systems</p>
  </div>
  <p class="bignum">5</p>
 </div>
 <div class="cv-band"><p><b>Dr. Huseyin Ugur Yildiz</b> &nbsp;·&nbsp; following Proakis &amp; Salehi, Chapter 6</p></div>
 <aside>Cover of the Chapter 5 deck: noise in baseband, DSB-SC, SSB, conventional AM, PM and FM, the FM threshold, pre-emphasis, the comparison of systems, noise figure and transmission loss. Textbook Chapter 6.</aside>
</section>''')

CONV = [
 ('Sinc', '$\\operatorname{sinc}(x)=\\dfrac{\\sin(\\pi x)}{\\pi x}$, with $\\operatorname{sinc}(0)=1$.'),
 ('Fourier transform', 'Taken in the frequency $f$, in hertz. The imaginary unit is $j$.'),
 ('Power', 'Delivered to a $1\\ \\Omega$ resistor. A ratio of powers in decibels is $10\\log_{10}$ of the ratio.'),
 ('Noise', 'White and Gaussian, with <b>two-sided</b> power spectral density $N_0/2$ watts per hertz.'),
 ('Bandwidths', '$W$ is the bandwidth of the message; $B_T$ is the bandwidth of the transmitted signal.'),
 ('Temperature', 'The standard temperature is $T_0=290$ K, so $kT_0=4.00\\times10^{-21}$ W/Hz.'),
 ('Textbook marker', '<b>PS 6.1.2</b> points to a section of Proakis and Salehi. Course chapter $n$ is textbook chapter $n+1$.')]
slide('Conventions', 'Course conventions',
 '<table class="tbl2"><tr><th>Item</th><th>Convention used in every chapter</th></tr>'
 + ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in CONV) + '</table>',
 aside='Conventions of the course, the same in every chapter and in the lecture notes.',
 sstyle='justify-content:flex-start;padding-top:16px')

slide('Contents', 'What this chapter covers', '''<div class="toc" style="display:grid;grid-template-columns:1fr 1fr;gap:0 80px">
 <div><p><b>5.1</b>Noise in baseband and DSB-SC systems</p><p><b>5.2</b>Noise in SSB and conventional AM</p><p><b>5.3</b>Noise in angle modulation</p><p><b>5.4</b>Threshold, pre-emphasis and de-emphasis</p></div>
 <div><p><b>5.5</b>Comparison of analog modulation systems</p><p><b>5.6</b>Thermal noise, noise figure and transmission loss</p><p><b>5.7</b>Summary of Chapter 5</p></div>
</div>''',
 aside='Chapter 5: sections 5.1 to 5.7. Textbook: Proakis and Salehi, Chapter 6 (PS 6.1 to PS 6.4).')

slide('Effect of Noise on Analog Communication Systems', 'Every receiver adds noise to the message',
 cols(p('Every receiver recovers the message with some noise on it. The <b>output signal-to-noise ratio</b> says how much, and it ranks the systems.')
      + p('Two results carry through the chapter:', 'tx')
      + '<p class="li"><span class="sq">■</span><span>DSB-SC and SSB reach the baseband ratio $(S/N)_b=P_R/(N_0W)$. Conventional AM falls short of it by its efficiency $\\eta$.</span></p>'
      + '<p class="li"><span class="sq">■</span><span>FM gives $3\\beta_f^2P_{m_n}(S/N)_b$ above a threshold. Bandwidth buys signal-to-noise ratio. For a source at $T_0$, a noisy receiver divides the SNR by its noise figure.</span></p>',
      fig('opAm', 760, 270, 'An AM wave in noise (thin) and its noise-free envelope (cyan), $t$ in ms.')
      + fig('opSpec', 760, 270, 'Output noise spectra: PM is flat, FM rises as $f^2$ across the message band $|f|<W$.', style='margin-top:6px'),
      '1fr', '760px', 48),
 aside='Chapter opening. The two results are derived in 5.1 to 5.3.')

slide('Effect of Noise on Analog Communication Systems', 'Results carried in from earlier chapters',
 '<table class="tbl2"><tr><th>Result</th><th>Statement used in this chapter</th><th>From</th></tr>'
 + ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in [
  ('White noise', '$S_{n_w}(f)=N_0/2$ for every $f$. Thermal noise has $N_0=kT$.', '4.5'),
  ('Filtered noise', 'An LTI filter gives $S_Y(f)=|H(f)|^2S_X(f)$, and $P_Y=\\int S_Y(f)\\,\\mathrm{d}f$.', '4.4'),
  ('Bandpass noise', '$n(t)=n_I(t)\\cos2\\pi f_ct-n_Q(t)\\sin2\\pi f_ct$, with $S_{n_I}=S_{n_Q}=$ the two bands of $S_n$ shifted to zero and added.', '4.6'),
  ('Powers of $n_I$, $n_Q$', '$P_{n_I}=P_{n_Q}=P_n$. When $S_n$ is symmetric about $f_c$, $n_I$ and $n_Q$ are uncorrelated (independent when Gaussian).', '4.6'),
  ('Sums of processes', 'Two uncorrelated zero-mean processes add their powers.', '4.3'),
  ('AM forms', 'DSB-SC $A_cm\\cos$; SSB with $\\hat{m}$; conventional AM $A_c[1+am_n]\\cos$, efficiency $\\eta$.', '2.2–2.4'),
  ('Angle modulation', '$\\phi(t)=k_pm(t)$ or $2\\pi k_f\\!\\int m$; $\\beta_p$, $\\beta_f$; Carson $B_T=2(\\beta+1)W$.', '3.1–3.3')]) + '</table>',
 aside='Each result is used as stated; its derivation is in the chapter named on the right.',
 sstyle='justify-content:flex-start;padding-top:16px')

slide('Effect of Noise on Analog Communication Systems', 'Decibels: a reminder',
 cols(p('A ratio of powers spans many powers of ten in this chapter. The <b>decibel</b> scale turns each factor of $10$ into a step of $10$ dB.')
      + eq(r'R\big|_{\text{dB}}=10\log_{10}R,\qquad R=10^{R|_{\text{dB}}/10}', 'A product of ratios becomes a sum in dB, and a quotient a difference.', size=38)
      + eq(r'P\big|_{\text{dBW}}=10\log_{10}\frac{P}{1\ \text{W}},\qquad P\big|_{\text{dBm}}=10\log_{10}\frac{P}{1\ \text{mW}}', 'An absolute power is given in dB above $1$ W (dBW) or $1$ mW (dBm).', size=34)
      + box('Loss in dB', r'<p>A channel that <b>attenuates</b> the power by $L$ dB divides it by $10^{L/10}$. In dB: $P_R=P_T-L$.</p>'),
      '<table class="tbl2"><tr><th>Ratio $R$</th><th>dB</th></tr>'
      + ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in [('$2$', '$3.0$'), ('$4$', '$6.0$'), ('$10$', '$10$'), ('$1/2$', '$-3.0$'), ('$10^{3}$', '$30$'), ('$10^{-10}$', '$-100$')]) + '</table>'
      + p(r'<b>Example.</b> $P_T=200$ W is $23.0$ dBW. After $100$ dB of loss, $P_R=23.0-100=-77.0$ dBW, that is $2\times10^{-8}$ W.', 'tx sm f', 'margin-top:14px'),
      '1fr', '520px', 56, 'start'),
 aside='Decibels are used throughout the chapter; this slide collects the rules before their first use.')

# ---------------------------------------------------------------- 5.1
S = '5.1 · Noise in baseband and DSB-SC systems'
opener('5.1', 'Noise in baseband and DSB-SC systems', 'The receiver model of the chapter, the baseband reference, and the coherent DSB-SC receiver in noise.', ['PS 6.1', 'PS 6.1.1', 'PS 6.1.2'])

slide(S, 'The receiver and its noise',
 cols(p('Every receiver of a modulated wave in this chapter has the same front end. White noise joins the received signal, and a bandpass filter limits it. A demodulator and a lowpass filter then recover the message.')
      + p(r'The noise $n_w(t)$ is white and Gaussian, with two-sided power spectral density $N_0/2$. The <b>noise-limiting filter</b> is a bandpass filter of width $B_T$, the band of the modulated wave $s(t)$.')
      + box('Why a filter first', r'<p>It passes $s(t)$ whole and removes all noise outside the band of $s(t)$. What is left is <b>bandpass noise</b> $n(t)$.</p>'),
      fig('rxBlock', 820, 250, r'White noise $n_w(t)$ joins $s(t)$; the bandpass filter of width $B_T$ gives $r(t)=s(t)+n(t)$; the demodulator and the lowpass filter of width $W$ give $y(t)$.')
      + fig('bpNoise', 820, 250, r'The noise after the filter: height $N_0/2$ on two bands of width $B_T$ at $\pm f_c$.', style='margin-top:6px'),
      '1fr', '820px', 44),
 aside='PS 6.1. The model of every receiver in the chapter.')

slide(S, 'The received signal and the output SNR',
 cols(p('Chapter 4 (4.6) wrote bandpass noise through two lowpass parts, the in-phase part $n_I(t)$ and the quadrature part $n_Q(t)$. The filter output is the wave plus that noise.')
      + eq(r'r(t)=s(t)+n_I(t)\cos 2\pi f_ct-n_Q(t)\sin 2\pi f_ct', r'Each of $n_I(t)$ and $n_Q(t)$ has the power $P_n$ of $n(t)$.', size=36)
      + p('The demodulator output $y(t)$ holds a message part and a noise part. The ratio of their powers measures the quality of the system.')
      + eq(r'\Bigl(\frac{S}{N}\Bigr)_o=\frac{P_o}{P_{n_o}}', r'$P_o$: power of the message part of $y(t)$. $P_{n_o}$: power of its noise part. The ratio is defined only when the two parts add.', f=True, size=40),
      step(1, r'P_n=2\cdot\frac{N_0}{2}\cdot B_T=N_0B_T', 'Two bands, each of height $N_0/2$ and width $B_T$.', mt=0, size=34)
      + p(r'<b>Example.</b> A filter of width $B_T=20$ kHz passes noise of power $P_n=N_0B_T=2\times10^{4}N_0$.', 'tx sm f')
      + err(r'Counting only one band, at $+f_c$. One band gives $P_n=\tfrac12N_0B_T$, a $3$ dB error.'),
      '1fr', '700px', 48, 'start'),
 aside='PS 6.1. The output SNR is the figure of quality used for every system.')

slide(S, 'Noise in a baseband system',
 cols(p('A <b>baseband system</b> sends the message with no carrier. Its receiver is an ideal lowpass filter of width $W$. It is the reference for every modulated system.')
      + step(1, r'P_{n_o}=\int_{-W}^{W}\frac{N_0}{2}\,\mathrm{d}f=\frac{N_0}{2}\cdot2W=N_0W', 'The density is constant, so the integral is its height $N_0/2$ times the width $2W$.', mt=0, size=34)
      + step(2, r'P_o=P_R', 'The filter passes the message whole, so the output signal power is the received power.', size=34)
      + eq(r'\Bigl(\frac{S}{N}\Bigr)_b=\frac{P_R}{N_0W}', r'<b>Key result.</b> Every modulated system is compared with this ratio at the same received power $P_R$.', f=True, size=42),
      fig('base4', 720, 230, r'A message of width $4$ kHz (cyan), white noise $N_0/2$ (dashed) and a lowpass filter of width $W=4$ kHz. The shaded noise area is $N_0W$.')
      + fig('base8', 720, 230, r'The same message behind a filter of width $8$ kHz: the noise area doubles and the output SNR falls by $3$ dB; past $4$ kHz no signal is gained.', style='margin-top:6px'),
      '1fr', '720px', 44),
 aside='PS 6.1.1. The baseband reference.')

GIV = r'A baseband system of width $W=4$ kHz has $N_0=2\times10^{-14}$ W/Hz. The transmitter sends $P_T=200$ W, and the channel attenuates the power by $100$ dB.'
FND = [('(a)', 'Find the baseband SNR $(S/N)_b$.'), ('(b)', 'Find the transmitter power that gives $30$ dB.')]
example(S, 'Example 5.1: a baseband link', 'Example 5.1 · part 1 of 2', 'EXAMPLE 5.1', GIV, FND, [0],
 sol('SOLUTION (a)')
 + step(1, r'P_R=P_T\cdot10^{-100/10}=200\times10^{-10}=2\times10^{-8}\ \text{W}', r'$100$ dB is a factor $10^{10}$.', mt=4, size=28)
 + step(2, r'N_0W=2\times10^{-14}\times4\times10^{3}=8\times10^{-11}\ \text{W}', 'The noise power of a baseband system is $N_0W$.', size=28)
 + step(3, r'\Bigl(\frac{S}{N}\Bigr)_b=\frac{2\times10^{-8}}{8\times10^{-11}}=\R{250},\qquad10\log_{10}250=\R{24.0\ \text{dB}}', 'A ratio of two powers in watts has no unit.', size=28)
 + fig('exBase0', 900, 180, r'The noise density $N_0/2=10^{-14}$ W/Hz over $|f|<4$ kHz. Its shaded area is the output noise power, $8\times10^{-11}$ W.', style='margin-top:8px'),
 aside='Example 5.1, part 1. PS 6.1.1.')

example(S, 'Example 5.1: a baseband link', 'Example 5.1 · part 2 of 2', 'EXAMPLE 5.1', GIV, FND, [1],
 sol('SOLUTION (b)')
 + step(4, r'P_R=10^{30/10}\,N_0W=10^{3}\times8\times10^{-11}=8\times10^{-8}\ \text{W}', r'Solve $(S/N)_b=P_R/(N_0W)$ for $P_R$; $30$ dB is the ratio $10^3$.', mt=4, size=28)
 + step(5, r'P_T=P_R\cdot10^{10}=8\times10^{-8}\times10^{10}=\R{800\ \text{W}}', 'Undo the attenuation.', size=28)
 + step(6, r'\begin{aligned}P_T\big|_{\text{dBW}}&=30+10\log_{10}(8\times10^{-11})+100\\&=30-101.0+100=\R{29.0\ \text{dBW}}\end{aligned}', 'The same in decibels: add the target, the noise power in dBW and the loss.', size=28)
 + p(r'<b>Check.</b> $10\log_{10}800=29.0$ dBW. Also $800/200=4$ is $6.0$ dB, the step from $24.0$ to $30$ dB.', 'tx sm')
 + err(r'Use $N_0W$, not $\tfrac{N_0}{2}W$, for the noise power. The one-sided area gives $(S/N)_b=500$ and $P_T=400$ W, a $3$ dB error.'),
 below=fig('exBase1', 560, 160, r'$(S/N)_b$ in dB against $P_T$: $10$ dB more for each factor of $10$; $30$ dB at $800$ W (red).'),
 aside='Example 5.1, part 2.', panel_cls='long')

slide(S, 'The DSB-SC receiver with noise',
 cols(p(r'A DSB-SC wave is $s(t)=A_cm(t)\cos2\pi f_ct$ (2.2). It fills $2W$ about $f_c$, so its noise-limiting filter has $B_T=2W$.')
      + p(r'The coherent receiver multiplies $r(t)$ by a local carrier and keeps $|f|<W$. Let the local carrier have a phase error $\phi$.')
      + eq(r'\begin{aligned}\cos a\cos b&=\tfrac12\bigl[\cos(a-b)+\cos(a+b)\bigr]\\-\sin a\cos b&=\tfrac12\bigl[\sin(b-a)-\sin(a+b)\bigr]\end{aligned}', r'Two identities, with $a=2\pi f_ct$ and $b=2\pi f_ct+\phi$: $b-a=\phi$, $a+b=4\pi f_ct+\phi$.', size=32)
      + step(1, r'\begin{aligned}r(t)\cos(2\pi f_ct+\phi)&=\tfrac12A_cm(t)\bigl[\cos\phi+\cos(4\pi f_ct+\phi)\bigr]\\&\quad+\tfrac12n_I(t)\bigl[\cos\phi+\cos(4\pi f_ct+\phi)\bigr]\\&\quad+\tfrac12n_Q(t)\bigl[\sin\phi-\sin(4\pi f_ct+\phi)\bigr]\end{aligned}', 'Multiply each term of $r(t)$ by the local carrier and use the identities.', size=28),
      fig('dsbRx', 700, 330, r'The coherent receiver: bandpass filter of width $2W$, a mixer with $\cos(2\pi f_ct+\phi)$, and a lowpass filter of width $W$.'),
      '1fr', '700px', 44),
 aside='PS 6.1.2. The receiver of Chapter 2 with noise at its input.')

slide(S, 'The DSB-SC receiver output',
 cols(step(2, r'y(t)=\tfrac12A_cm(t)\cos\phi+\tfrac12\bigl[n_I(t)\cos\phi+n_Q(t)\sin\phi\bigr]', 'The lowpass filter removes every term at $2f_c$. The message and both noise parts lie in $|f|<W$, so they pass.', mt=0, size=28)
      + p(r'The message is scaled by $\cos\phi$. The noise power stays $\tfrac14P_n$ for every $\phi$: $n_I$ and $n_Q$ are uncorrelated with equal power, and $\cos^2\phi+\sin^2\phi=1$.', 'tx sm')
      + step(3, r'\phi=0:\qquad y(t)=\tfrac12\bigl[A_cm(t)+n_I(t)\bigr]', 'A phase-locked loop gives a carrier in phase. The signal and the noise add, and only $n_I$ reaches the output.', size=34)
      + p(r'<b>Example.</b> A local carrier $60^\circ$ off, $\phi=\pi/3$, scales the message by $\cos\phi=\tfrac12$. The output signal power falls by $\cos^2\phi=\tfrac14$, that is $-6.0$ dB; the noise power does not change.', 'tx sm f'),
      fig('phaseLoss', 640, 290, r'The loss of output SNR, $10\log_{10}\cos^2\phi$ in dB, against the phase error $\phi$ in degrees: $-0.85$ dB at $25^\circ$, $-3.0$ dB at $45^\circ$, $-6.0$ dB at $60^\circ$.'),
      '1fr', '640px', 44),
 aside='PS 6.1.2. The phase error lowers the signal, not the noise.')

slide(S, 'Output SNR of DSB-SC (1/2)',
 cols(p(r'Three powers set the output SNR: the signal power, the noise power and the received power. $P_m$ is the power of the message.')
      + step(1, r'P_o=E\bigl[(\tfrac12A_cm)^2\bigr]=\frac{A_c^2}{4}P_m', r'The message part of $y(t)$ is $\tfrac12A_cm(t)$.', mt=4, size=34)
      + step(2, r'\begin{aligned}P_n&=\int_{||f|-f_c|<W}\frac{N_0}{2}\,\mathrm{d}f=\frac{N_0}{2}\cdot4W\\&=2N_0W\end{aligned}', 'The filter passes two bands of width $2W$, at $+f_c$ and at $-f_c$.', size=34)
      + step(3, r'P_R=\overline{E\bigl[A_c^2m^2(t)\cos^2(2\pi f_ct)\bigr]}=\frac{A_c^2}{2}P_m', r'The bar is the time average; the time average of $\cos^2(2\pi f_ct)$ is $\tfrac12$. So $A_c^2P_m=2P_R$.', size=34),
      fig('dsbNoise0', 640, 250, r'The noise after the bandpass filter: $N_0/2$ on $\bigl||f|-f_c\bigr|<W$, a band $2W$ wide on each side.')
      + fig('dsbNoise1', 640, 250, r'The in-phase part $n_I$: the two bands shifted to zero add, so $S_{n_I}=N_0$ on $|f|<W$.', style='margin-top:6px'),
      '1fr', '640px', 44),
 aside='PS 6.1.2. Signal, noise and received power.')

slide(S, 'Output SNR of DSB-SC (2/2)',
 cols(step(4, r'P_{n_o}=E\bigl[(\tfrac12n_I)^2\bigr]=\tfrac14P_{n_I}=\tfrac14P_n=\tfrac12N_0W', r'The in-phase part carries the full power of the bandpass noise, $P_{n_I}=P_n$ (4.6).', mt=0, size=34)
      + step(5, r'\begin{aligned}\Bigl(\frac{S}{N}\Bigr)_o&=\frac{A_c^2P_m/4}{N_0W/2}=\frac{A_c^2P_m}{2N_0W}\\&=\frac{P_R}{N_0W}=\R{\Bigl(\frac{S}{N}\Bigr)_b}\end{aligned}', r'Divide Step 1 by Step 4, then use $A_c^2P_m=2P_R$.', size=34)
      + box('Equal to baseband', r'<p>DSB-SC collects twice the noise of baseband, in $2W$. Both sidebands add the message coherently, so the ratio stays $P_R/(N_0W)$.</p>', 'green'),
      fig('dsbNoise2', 640, 250, r'The output noise $\tfrac12n_I$: $N_0/4$ on $|f|<W$, of power $\tfrac12N_0W$.')
      + p(r'<b>Example.</b> Baseband and coherent DSB-SC receive the same $P_R$ in the same noise. Both give $(S/N)_o=P_R/(N_0W)$, so neither is larger.', 'tx sm f', 'margin-top:10px'),
      '1fr', '640px', 44),
 aside='PS 6.1.2. Coherent DSB-SC does exactly as well as baseband.')

slide(S, 'The DSB-SC chain in spectra',
 cols(p('Follow the signal and the noise through each block of the receiver.')
      + '<ol class="steps" style="font-size:30px;line-height:1.38;margin:6px 0 14px 0;padding-left:40px">'
        r'<li><b>Input.</b> $s(t)$ fills $\bigl||f|-f_c\bigr|<W$; white noise $N_0/2$ covers every $f$.</li>'
        r'<li><b>Bandpass filter.</b> $s(t)$ passes whole; noise of power $2N_0W$ is left. Input SNR $(S/N)_i=P_R/(2N_0W)$.</li>'
        r'<li><b>Mixer and lowpass filter.</b> $\tfrac12A_cm(t)$ with power $\tfrac{A_c^2}{4}P_m$; noise $\tfrac12n_I$ of density $N_0/4$ and power $\tfrac12N_0W$.</li>'
        r'<li><b>Output.</b> $(S/N)_o=P_R/(N_0W)=2(S/N)_i$.</li></ol>'
      + box('Input and output SNR', r'<p>The demodulator doubles the SNR it receives: it discards $n_Q$, half the noise power in the band. The reference is still baseband, not $(S/N)_i$.</p>'),
      fig('dsbChain', 720, 600, r'Top: the spectrum of $s(t)$ (cyan) and the noise $N_0/2$ (dashed) at the input, with the filter band (amber). Middle: after the filter. Bottom: the output message spectrum and the noise $N_0/4$ on $|f|<W$.'),
      '1fr', '720px', 44),
 aside='PS 6.1.2. The input SNR in the band B_T is half the output SNR for DSB-SC.')

GIV = r'$s(t)=m(t)\cos(2\pi f_ct+\Theta)$, $R_M(\tau)=4\operatorname{sinc}^2(4000\tau)$, $\operatorname{sinc}(x)=\frac{\sin\pi x}{\pi x}$. $\Theta$ is uniform, independent of $m(t)$. Bandpass filter $8$ kHz wide; $N_0/2=2.5\times10^{-7}$ W/Hz. The receiver multiplies by $\cos(2\pi f_ct+\Theta)$, then keeps $|f|<4$ kHz.'
FND = [('(a)', r'$W$, and $x(t)$, $y(t)$, $z(t)$ after the filter, the mixer and the lowpass filter.'), ('(b)', 'The output signal and noise powers.'), ('(c)', 'The output SNR.')]
example(S, 'Example 5.2: a DSB-SC receiver', 'Example 5.2 · part 1 of 3', 'EXAMPLE 5.2', GIV, FND, [0],
 sol('SOLUTION (a)')
 + p(r'<b>Method.</b> Transform $R_M$ for the bandwidth and the power. The receiver is the coherent DSB-SC receiver with $A_c=1$ and $\phi=0$.', 'tx sm')
 + step(1, r'S_M(f)=\frac{4}{4000}\Lambda\Bigl(\frac{f}{4000}\Bigr)=10^{-3}\Lambda(f/4000)\ \text{W/Hz}', r'The pair $\operatorname{sinc}^2(B\tau)\leftrightarrow\frac1B\Lambda(f/B)$ (1.3), $\Lambda$ the unit triangle, $B=4000$. It ends at $|f|=4$ kHz, so $\R{W=4\ \text{kHz}}$; $P_m=R_M(0)=4$ W.', mt=4, size=28)
 + step(2, r'x(t)=\bigl[m(t)+n_I(t)\bigr]\cos(2\pi f_ct+\Theta)-n_Q(t)\sin(2\pi f_ct+\Theta)', 'The filter passes $s(t)$ whole. Split the noise about the carrier the receiver uses.', size=28)
 + fig('exDsb0', 900, 180, r'$S_M(f)=10^{-3}\Lambda(f/4000)$ W/Hz: a triangle that ends at $W=4$ kHz. Its area is $P_m=4$ W.', style='margin-top:6px'),
 aside='Example 5.2, part 1. PS 6.1.2.', panel_cls='long')

example(S, 'Example 5.2: a DSB-SC receiver', 'Example 5.2 · part 2 of 3', 'EXAMPLE 5.2', GIV, FND, [0, 1],
 sol('SOLUTION (a), continued, and (b)')
 + step(3, r'\begin{aligned}y(t)&=x(t)\cos(2\pi f_ct+\Theta)=\tfrac12\bigl[m(t)+n_I(t)\bigr]+\text{terms at }2f_c\\z(t)&=\R{\tfrac12m(t)+\tfrac12n_I(t)}\end{aligned}', r'Use $\cos^2x=\tfrac12+\tfrac12\cos2x$ and $\sin x\cos x=\tfrac12\sin2x$; the lowpass filter removes the terms at $2f_c$.', mt=4, size=28)
 + step(4, r'P_o=E\bigl[(\tfrac12m)^2\bigr]=\tfrac14R_M(0)=\tfrac14\times4=\R{1\ \text{W}}', r'The power of a WSS process is its autocorrelation at $\tau=0$.', size=28)
 + step(5, r'\begin{aligned}P_n&=2\times2.5\times10^{-7}\times8\times10^{3}=4\times10^{-3}\ \text{W}\\P_{n_o}&=\tfrac14P_{n_I}=\tfrac14\times4\times10^{-3}=\R{10^{-3}\ \text{W}}\end{aligned}', r'Count both bands of the filter; $P_{n_I}=P_n$, and the factor $\tfrac12$ in $z(t)$ quarters it.', size=28)
,
 aside='Example 5.2, part 2.', panel_cls='long')

example(S, 'Example 5.2: a DSB-SC receiver', 'Example 5.2 · part 3 of 3', 'EXAMPLE 5.2', GIV, FND, [2],
 sol('SOLUTION (c)')
 + step(6, r'\Bigl(\frac{S}{N}\Bigr)_o=\frac{P_o}{P_{n_o}}=\frac{1}{10^{-3}}=\R{1000}=\R{30\ \text{dB}}', r'Both parts of $z(t)$ add, so the ratio of their powers is the output SNR.', mt=4, size=28)
 + p(r'<b>Check.</b> $P_R=\tfrac12P_m=2$ W and $N_0W=2\times10^{-3}$ W, so $P_R/(N_0W)=1000$, the DSB-SC key result.', 'tx sm')
 + fig('exDsb2', 900, 150, r'The output spectra in dB: the message $\tfrac14S_M(f)$ (green) and the flat noise $N_0/4$ (dashed). Integrated in W/Hz they give $1$ W and $10^{-3}$ W.')
 + err(r'Counting one filter band, $P_n=N_0W$: it claims $33$ dB, $3$ dB too much.'),
 aside='Example 5.2, part 3.', panel_cls='long')

GIV = r'A DSB-SC receiver gets $P_R=5\times10^{-7}$ W with message bandwidth $W=5$ kHz. The noise has $N_0/2=5\times10^{-14}$ W/Hz. The local carrier has a phase error $\phi=30^\circ$.'
FND = [('(a)', 'Find the noise power after the bandpass filter and the input SNR $(S/N)_i$.'), ('(b)', r'Find $(S/N)_o$ with $\phi=0$ and with $\phi=30^\circ$, in dB.')]
example(S, 'A DSB-SC receiver with a phase error', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'\begin{aligned}P_n&=N_0B_T=10^{-13}\times10^{4}=10^{-9}\ \text{W}\\(S/N)_i&=\frac{5\times10^{-7}}{10^{-9}}=\R{500}=\R{27.0\ \text{dB}}\end{aligned}', r'$N_0=2\times5\times10^{-14}=10^{-13}$ W/Hz and $B_T=10$ kHz.', mt=4, size=28)
 + step(2, r'(S/N)_o\big|_{\phi=0}=\frac{P_R}{N_0W}=\frac{5\times10^{-7}}{5\times10^{-10}}=\R{1000}=\R{30.0\ \text{dB}}', r'Coherent DSB-SC equals baseband; it is twice $(S/N)_i$.', size=28)
 + step(3, r'(S/N)_o\big|_{\phi=30^\circ}=1000\cos^2 30^\circ=750=\R{28.75\ \text{dB}}', r'$\cos^230^\circ=0.75$, a loss of $10\log_{10}0.75=-1.25$ dB.', size=28)
 + err(r'Lowering the noise by $\cos^2\phi$ too. The noise $\tfrac12[n_I\cos\phi+n_Q\sin\phi]$ keeps the power $\tfrac14P_n$ for every $\phi$.'),
 aside='Extra example, new numbers. PS 6.1.2.')

GIV = r'A baseband receiver gets $P_R=1.2\times10^{-13}$ W of a message with $W=3$ kHz, in noise with $N_0=4\times10^{-21}$ W/Hz. A cheap receiver uses a lowpass filter $10$ kHz wide instead of $3$ kHz.'
FND = [('(a)', 'Find $(S/N)_b$ with the ideal lowpass filter of width $3$ kHz.'), ('(b)', 'Find the output SNR with the $10$ kHz filter and the loss in dB.')]
example(S, 'A baseband filter that is too wide', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'\Bigl(\frac{S}{N}\Bigr)_b=\frac{1.2\times10^{-13}}{4\times10^{-21}\times3\times10^{3}}=\frac{1.2\times10^{-13}}{1.2\times10^{-17}}=\R{10^{4}}=\R{40.0\ \text{dB}}', r'Baseband noise power $N_0W$.', mt=4, size=28)
 + step(2, r'\Bigl(\frac{S}{N}\Bigr)_o=\frac{1.2\times10^{-13}}{4\times10^{-21}\times10^{4}}=\R{3000}=\R{34.8\ \text{dB}}', r'The noise power is now $N_0\times10$ kHz $=4\times10^{-17}$ W.', size=28)
 + step(3, r'10\log_{10}\frac{3}{10}=\R{-5.2\ \text{dB}}', 'The loss is the ratio of the two filter widths.', size=28)
 + err(r'Widening the filter "to be safe". Past $W$ a filter passes no more message, only more noise.'),
 aside='Extra example, new numbers. PS 6.1.1.')

GIV = r'A DSB-SC receiver gets $P_R=10^{-6}$ W of a message with $W=5$ kHz, in noise with $N_0/2=10^{-12}$ W/Hz. Its bandpass filter is $20$ kHz wide instead of $2W=10$ kHz.'
FND = [('(a)', r'Find the input SNR $(S/N)_i$ in the filter band.'), ('(b)', r'Find $(S/N)_o$ and compare it with $(S/N)_b$.')]
example(S, 'A bandpass filter wider than needed', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'\begin{aligned}P_n&=N_0B=2\times10^{-12}\times2\times10^{4}=4\times10^{-8}\ \text{W}\\(S/N)_i&=\frac{10^{-6}}{4\times10^{-8}}=\R{25}\ (\R{14.0\ \text{dB}})\end{aligned}', r'$N_0=2\times10^{-12}$ W/Hz; two bands of $20$ kHz at height $N_0/2$.', mt=0, size=26)
 + step(2, r'(S/N)_o=\frac{P_R}{N_0W}=\frac{10^{-6}}{2\times10^{-12}\times5\times10^{3}}=\R{100}\ (\R{20.0\ \text{dB}})=(S/N)_b', r'After the mixer, noise from outside $\bigl||f|-f_c\bigr|<W$ lands outside $|f|<W$, and the lowpass filter removes it.', size=26)
 + p(r'The wide filter lowers the input SNR by $3$ dB, but the output SNR is set by the lowpass filter of width $W$.', 'tx sm')
 + err(r'Computing $(S/N)_o$ from the input SNR in the $20$ kHz band.'),
 aside='Extra example, new numbers. PS 6.1.2.')

tryit(S, 'Try it: baseband and DSB-SC',
 r'<p><b>Shows:</b> the output of a baseband and of a coherent DSB-SC receiver at a chosen signal-to-noise ratio, with the output SNR.</p><p><b>Change:</b> $(S/N)_b$ and the phase error $\phi$ of the local carrier.</p><p><b>Predict, then check:</b> at $\phi=0$ the two outputs have the same SNR; at $\phi=60^\circ$ DSB-SC loses $6.0$ dB.</p>',
 [('A baseband link budget', r'Example 5.1 in code', r'$P_R=2.0\times10^{-8}$ W; $(S/N)_b=250=24.0$ dB; $P_T=800$ W for $30$ dB'),
  ('A coherent DSB-SC receiver in white noise', r'Simulates the receiver and measures $(S/N)_o$', r'$(S/N)_b=15.9$ dB; simulated $(S/N)_o$ within $0.3$ dB of it'),
  ('The cost of a carrier phase error', r'$(S/N)_o$ against $\phi$', r'$0$, $-0.13$, $-0.85$, $-3.01$ dB at $\phi=0$, $10^\circ$, $25^\circ$, $45^\circ$')],
 aside='Laboratory and code pages of Section 5.1 on the course site.')
