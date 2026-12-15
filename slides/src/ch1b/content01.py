# Cover, course conventions, contents and Section 1.4 (filters and bandwidth)
part(1)
add('''<section class="slide cover" data-p="">
 <div style="flex:1;display:grid;grid-template-columns:1fr auto;align-items:center">
  <div>
   <p class="cv-eb">EE 312 &nbsp;•&nbsp; Communication Systems I</p>
   <svg width="200" height="8" aria-label="Accent rule" style="display:block;margin:36px 0 52px"><rect width="200" height="8" fill="#C8102E"/></svg>
   <p class="cv-ch">CHAPTER 1, PART 2 &nbsp;·&nbsp; TEXTBOOK CHAPTER 2 (PS 2)</p>
   <p class="cv-t" style="margin-top:18px">Signals and<br>Linear Systems</p>
  </div>
  <p class="bignum">1</p>
 </div>
 <div class="cv-band"><p><b>Dr. Huseyin Ugur Yildiz</b> &nbsp;·&nbsp; following Proakis &amp; Salehi, <i>Fundamentals of Communication Systems</i>, 2nd ed., Chapter 2</p></div>
 <aside>Cover of the Chapter 1 deck, Part 2: filters, bandwidth, power and energy, the Hilbert transform and bandpass signals. Textbook Chapter 2.</aside>
</section>''')

slide('Course conventions', 'Notation used in every chapter',
 cols(card('Transforms and signals',
           p(r'The Fourier transform uses the frequency $f$ in hertz:') + eq(r'X(f)=\int_{-\infty}^{\infty}x(t)\,e^{-j2\pi ft}\,\mathrm{d}t', size=36)
           + p(r'The course writes $\operatorname{sinc}(x)=\sin(\pi x)/(\pi x)$. The imaginary unit is $j$.')
           + p(r'The unit step is $u_{-1}(t)$, because $u(t)$ names the modulated wave in later chapters.'))
      + card('Energy and power', p(r'Energy and power are those a signal delivers to a $1\ \Omega$ resistor.')),
      card('Noise', p(r'Noise is white with a <b>two-sided</b> power spectral density $N_0/2$ watts per hertz.')
           + p(r'A bandpass noise is written $n(t)=n_I(t)\cos(2\pi f_ct)-n_Q(t)\sin(2\pi f_ct)$.')
           + p(r'For real, jointly stationary processes, $R_{XY}(\tau)=E[X(t+\tau)\,Y(t)]$.'))
      + card('Textbook anchors', p(r'A <b>PS</b> anchor, such as PS 2.5.1, points to a section of Proakis and Salehi, <i>Fundamentals of Communication Systems</i>, 2nd edition.')
           + p(r'Course chapter $n$ is textbook chapter $n+1$.')),
      '1fr', '1fr', 44, 'start'),
 aside='Course conventions, the same for every chapter. Worked examples use Given, Find, Method, Solution and Check.',
 sstyle='justify-content:flex-start;padding-top:12px')

slide('Contents', 'What this part covers', '''<div class="toc" style="display:grid;grid-template-columns:1fr 1fr;gap:0 80px">
 <div><p><b>1.4</b>Filters and bandwidth</p><p><b>1.5</b>Power and energy</p><p><b>1.6</b>Hilbert transform</p></div>
 <div><p><b>1.7</b>Lowpass and bandpass signals</p><p><b>1.8</b>Summary of Chapter 1</p></div>
</div>'''
 + p(r'Part 1 covered 1.1 signals and systems, 1.2 the Fourier series and 1.3 the Fourier transform. Each slide here states the Part 1 result it uses, with its section.', 'tx sm', style='margin-top:40px'),
 aside='Sections 1.4 to 1.8 of Chapter 1. Textbook: Proakis and Salehi, Chapter 2 (PS 2.3 to PS 2.7).')

# ---------------- 1.4 ----------------
S = '1.4 · Filters and bandwidth'
opener('1.4', 'Filters and bandwidth', 'Which frequencies a system passes, and how wide a band a signal needs.', ['PS 2.3.1', 'PS 2.3.2', 'PS 2.3.4', 'PS 2.4'])

slide(S, 'Ideal filters',
 cols(p(r'A <b>filter</b> is an LTI system chosen for what it does to each frequency. Its magnitude response $|H(f)|$ says which frequencies pass.')
      + p(r'From 1.3, convolution in time is a product in frequency: $Y(f)=H(f)X(f)$.', 'tx sm')
      + box('Ideal filters', r'<p>$|H(f)|=1$ in the <b>passband</b> and $0$ in the <b>stopband</b>. Lowpass keeps $|f|<W$, highpass keeps $|f|>W$, bandpass keeps $W_1<|f|<W_2$.</p>')
      + eq(r'B=W\ \ \text{(lowpass)},\qquad B=W_2-W_1\ \ \text{(bandpass)}', 'The <b>bandwidth</b> $B$ of a filter counts positive frequencies only; for a real impulse response the negative half is a mirror image.', size=36)
      + p(r'<b>Example.</b> An ideal bandpass filter (not the one drawn) passes $2<|f|<5$ kHz. Its bandwidth is $B=W_2-W_1=5-2=3$ kHz.', 'tx sm f'),
      fig('fIdeal', 720, 600, 'Ideal lowpass, highpass and bandpass magnitudes. The shaded parts are the passbands.'),
      '1fr', '720px', 44),
 aside='PS 2.3.4, PS 2.4. Ideal filters and the bandwidth of a filter.')

slide(S, 'Practical filters',
 cols(p(r'An ideal filter jumps from $1$ to $0$. Its lowpass impulse response, a sinc, starts before $t=0$: no circuit builds it.')
      + box('Transition band', r'<p>A real filter has a <b>transition band</b> between the passband and the stopband. Its edge is usually the $3$ dB point, where $|H|$ is $1/\sqrt2$ of its peak.</p>')
      + box('Two common families', r'<p>A <b>Butterworth</b> filter is flat in the passband and rolls off slowly. A <b>Chebyshev</b> (type I) filter of equal order ripples in the passband and rolls off faster.</p>', 'green')
      + err(r'Do not count the negative frequencies. A lowpass filter with edge $W$ has bandwidth $W$, not $2W$.'),
      fig('fPract', 760, 460, r'Two lowpass filters of order $5$, both $3$ dB down at $2$ kHz: Butterworth $1/\sqrt{1+(f/2)^{10}}$ and a Chebyshev filter with $0.97$ dB ripple.'),
      '1fr', '760px', 44),
 aside='PS 2.4. Butterworth and Chebyshev behaviour is described, not derived. The ideal-filter sinc response follows from the pair Pi <-> sinc of 1.3 by duality.')

slide(S, 'Bandwidth of a signal',
 cols(p(r'The <b>bandwidth</b> $B$ of a signal is the range of positive frequencies it holds.')
      + eq(r'B=W_{\max}-W_{\min}', r'$W_{\min}$ and $W_{\max}$ are the lower and upper edges of the band $X(f)$ fills for $f\ge0$.', size=40)
      + p(r'A <b>baseband</b> signal has its spectrum around $f=0$, so $W_{\min}=0$ and $B=W_{\max}$. A <b>bandpass</b> signal has it around $\pm f_c$.')
      + box('Absolute bandwidth', r'<p>When $X(f)=0$ outside a band, $B$ is the width of that band. This is the <b>absolute</b> bandwidth.</p>')
      + p(r'<b>Example.</b> A spectrum fills $18<|f|<22$ kHz. Then $B=22-18=4$ kHz, a bandpass signal.', 'tx sm f'),
      fig('fAbs', 720, 420, r'A spectrum that is zero outside $|f|<W$ with $W=2$ kHz: its absolute bandwidth is $2$ kHz.'),
      '1fr', '720px', 44),
 aside='PS 2.3.1. Bandwidth of a signal.')

slide(S, 'Main lobe and null-to-null bandwidth',
 cols(p(r'A rectangular pulse has a sinc spectrum, which never ends. So its <b>main lobe</b> is used: the band up to the first zeros.')
      + p(r'From 1.3: $\Pi(t/T)\leftrightarrow T\operatorname{sinc}(fT)$, and $x(t)\cos(2\pi f_ct)\leftrightarrow\tfrac12X(f-f_c)+\tfrac12X(f+f_c)$.', 'tx sm')
      + step(1, r'\operatorname{sinc}(fT)=\frac{\sin(\pi fT)}{\pi fT}=0\ \Rightarrow\ \pi fT=k\pi\ \Rightarrow\ f=\frac{k}{T},\ k\neq0', r'The sine is zero at whole multiples of $\pi$; $k=0$ is excluded, since $\operatorname{sinc}(0)=1$.', size=34, mt=6)
      + step(2, r'B_{\text{base}}=\frac1T,\qquad B_{\text{null}}=\Big(f_c+\frac1T\Big)-\Big(f_c-\frac1T\Big)=\frac2T', r'At baseband the main lobe ends at $1/T$. On a carrier with $f_c\gg1/T$, the copy at $+f_c$ has zeros at $f_c\pm1/T$.', size=34)
      + p(r'<b>Example.</b> $T=0.5$ ms on $f_c=100$ kHz: zeros at $98$ and $102$ kHz, so $B_{\text{null}}=2/T=4$ kHz.', 'tx sm f'),
      fig('fLobeB', 700, 300, r'A $0.5$ ms pulse at baseband: first zeros at $\pm1/T=\pm2$ kHz.')
      + fig('fLobeP', 700, 300, r'The same pulse on $f_c=6$ kHz: half copies at $\pm6$ kHz, each $2/T=4$ kHz wide between zeros.', style='margin-top:8px'),
      '1fr', '700px', 40),
 aside='PS 2.3.1. Main-lobe and null-to-null bandwidth. Two-sided plots: the copy at -f_c is the mirror of the copy at +f_c.')

GIV = r'A filter has $|H(f)|=1/\sqrt{1+(f/10^4)^2}$, with $f$ in Hz.'
FND = [('(a)', 'Find the type of the filter.'), ('(b)', 'Find its $3$ dB bandwidth.')]
example(S, 'Example 1.8: a 3 dB bandwidth', 'Example 1.8 · part 1 of 2', 'EXAMPLE 1.8', GIV, FND, [0],
 sol('SOLUTION (a)')
 + p(r'<b>Method.</b> Power goes as $|H|^2$, so work with $|H(f)|^2$. The <b>$3$ dB edge</b> $f_0$ is where the power gain falls to half its peak.', 'tx sm')
 + step(1, r'\begin{aligned}|H(f)|^2&=\frac{1}{1+(f/10^4)^2}\\|H(0)|^2&=1\end{aligned}', r'Square the magnitude. The peak is at $f=0$, and $|H|$ falls as $|f|$ grows: the filter is $\R{\text{lowpass}}$.', mt=4)
 + step(2, r'\begin{aligned}|H(f_0)|^2&=\tfrac12\,|H(0)|^2\\ \frac{1}{1+(f_0/10^4)^2}&=\frac12\end{aligned}', r'Half power is $10\log_{10}\tfrac12=-3.01$ dB, so this sets the $3$ dB edge.')
,
 aside='Example 1.8, part 1. PS 2.3.4.')

example(S, 'Example 1.8: a 3 dB bandwidth', 'Example 1.8 · part 2 of 2', 'EXAMPLE 1.8', GIV, FND, [1],
 sol('SOLUTION (b)')
 + cols(step(3, r'\begin{aligned}1+(f_0/10^4)^2&=2\\(f_0/10^4)^2&=1\\f_0&=10^4\ \text{Hz}\end{aligned}', 'Invert both sides, subtract $1$, and take the positive root.', mt=0, size=34)
        + p(r'$B_{3\text{dB}}=\R{10\ \text{kHz}}$.', 'tx')
        + p(r'<b>Check.</b> $|H(10^4)|=0.707$; $20\log_{10}0.707=-3.01$ dB.', 'tx sm'),
        fig('f3db', 540, 290, r'$|H(f)|$ and the level $1/\sqrt2$: they meet at $\pm10$ kHz.'), '1fr', '540px', 24)
 + err(r'Solving $|H(f_0)|=\tfrac12$. That is $6$ dB down: $1+(f_0/10^4)^2=4$ gives $f_0=\sqrt3\times10=17.3$ kHz.'),
 aside='Example 1.8, part 2. PS 2.3.4.')

GIV = r'$G(f)=1$ for $|f|\le100$ Hz and $0$ elsewhere.'
FND = [('(a)', 'Find the RMS bandwidth $W_{\\text{rms}}$.'), ('(b)', 'Is it smaller or larger than $100$ Hz?')]
example(S, 'Example 1.9: an RMS bandwidth', 'Example 1.9 · part 1 of 2', 'EXAMPLE 1.9', GIV, FND, [0],
 sol('SOLUTION (a)')
 + p(r'<b>Method.</b> The <b>RMS bandwidth</b> is the spread of $|G(f)|^2$ about $f=0$. It counts every frequency, outside the main lobe too. Find the denominator, then the numerator.', 'tx sm')
 + step(1, r'W_{\text{rms}}=\sqrt{\frac{\int_{-\infty}^{\infty}f^2|G(f)|^2\,\mathrm{d}f}{\int_{-\infty}^{\infty}|G(f)|^2\,\mathrm{d}f}}', r'The ratio is the mean of $f^2$, weighted by $|G(f)|^2$.', mt=4, size=36)
 + cols(step(2, r'\begin{aligned}\int_{-\infty}^{\infty}|G(f)|^2\,\mathrm{d}f&=\int_{-100}^{100}1\,\mathrm{d}f\\&=200\ \text{Hz}\end{aligned}', r'$|G(f)|^2=1$ on the band and $0$ outside it, so the integral is the width of the band.', size=30),
        fig('fRms', 460, 240, r'$|G(f)|^2$, the weight $(f/100)^2$, and $\pm W_{\text{rms}}$.'), '1fr', '460px', 20),
 aside='Example 1.9, part 1. RMS bandwidth has no textbook section.')

example(S, 'Example 1.9: an RMS bandwidth', 'Example 1.9 · part 2 of 2', 'EXAMPLE 1.9', GIV, FND, [0, 1],
 sol('SOLUTION (a), continued, and (b)')
 + step(3, r'\begin{aligned}\int_{-100}^{100}f^2\,\mathrm{d}f&=\Big[\tfrac{f^3}{3}\Big]_{-100}^{100}=\tfrac{10^6-(-10^6)}{3}\\&=\tfrac23\times10^6\ \text{Hz}^3\end{aligned}', 'The antiderivative of $f^2$ is $f^3/3$. The cube keeps the sign, so the two limits add.', mt=0, size=30)
 + step(4, r'\begin{aligned}W_{\text{rms}}^2&=\frac{\tfrac23\times10^6}{200}=\tfrac{10^4}{3}\ \text{Hz}^2\\W_{\text{rms}}&=\tfrac{100}{\sqrt3}=\R{57.74\ \text{Hz}}\end{aligned}', 'Divide, then take the square root.', size=29)
 + p(r'<b>Check.</b> A flat band of half-width $B$ gives $B^2/3$: $100/\sqrt3=57.74$ Hz, $\R{\text{smaller}}$ than $100$ Hz.', 'tx sm', style='margin-top:8px')
 + err(r'Leaving out the square root. $10^4/3\approx3333$ is $W_{\text{rms}}^2$, in hertz squared.'),
 aside='Example 1.9, part 2.')

slide(S, 'Duration and bandwidth: the scaling property',
 cols(p(r'A short signal has a wide spectrum. The <b>scaling property</b> makes this exact. Substitute $u=at$ in the transform of $x(at)$.')
      + step(1, r'\begin{aligned}\mathcal{F}[x(at)]&=\int_{-\infty}^{\infty}x(at)\,e^{-j2\pi ft}\,\mathrm{d}t\\&=\frac1a\int_{-\infty}^{\infty}x(u)\,e^{-j2\pi(f/a)u}\,\mathrm{d}u=\frac1a\,X\Big(\frac fa\Big)\end{aligned}', r'For $a>0$: $t=u/a$ and $\mathrm{d}t=\mathrm{d}u/a$; the limits stay $-\infty$ to $\infty$.', size=34, mt=6)
      + step(2, r'a<0:\quad\frac1a\int_{\infty}^{-\infty}(\cdot)\,\mathrm{d}u=\frac{1}{|a|}\int_{-\infty}^{\infty}(\cdot)\,\mathrm{d}u\ \Rightarrow\ x(at)\leftrightarrow\frac{1}{|a|}X\Big(\frac fa\Big)', 'For $a<0$ the limits swap; swapping them back gives a minus sign, and $-1/a=1/|a|$.', size=32)
      + box('Scaling property', r'<p>For $|a|>1$, a squeeze in time by $|a|$ is a stretch in frequency by $|a|$, and the height drops by $|a|$. A negative $a$ also reverses the axis.</p>', 'green'),
      fig('fTbpT', 660, 265, r'Pulses $\Pi(t/T)$ with $T=2$, $1$ and $0.5$ ms: each is half as long as the one before.')
      + fig('fTbpF', 660, 265, r'Their spectra $|X(f)|/T=|\operatorname{sinc}(fT)|$, $\operatorname{sinc}(x)=\sin(\pi x)/(\pi x)$: the first zero moves from $0.5$ to $1$ to $2$ kHz.', style='margin-top:8px'),
      '1fr', '660px', 40),
 aside='PS 2.3.2. Time scaling. The figure shows the signal and its spectrum before and after the squeeze.')

slide(S, 'Duration and bandwidth: the time-bandwidth product',
 cols(p(r'Apply the scaling property to the pulse pair of 1.3, $\Pi(t)\leftrightarrow\operatorname{sinc}(f)$, with $a=1/T$.')
      + step(3, r'\begin{aligned}\Pi(t/T)&\leftrightarrow\frac{1}{1/T}\operatorname{sinc}\Big(\frac{f}{1/T}\Big)=T\operatorname{sinc}(fT)\\T\times\frac1T&=1\end{aligned}', r'Here $\operatorname{sinc}(x)=\sin(\pi x)/(\pi x)$. The first zero is at $1/T$, so duration times first-zero bandwidth is $1$ for every $T$.', size=34, mt=6)
      + p(r'<b>Time-bandwidth product.</b> No signal is both short in time and narrow in band, so, with the same pulse shape, faster data needs more bandwidth.', 'tx sm')
      + p(r'<b>Example.</b> A pulse of $T=1\ \mu$s has its first spectral zero at $1/T=10^6$ Hz $=1$ MHz.', 'tx sm f')
      + p(r'The $3$ dB bandwidth scales the same way: $\operatorname{sinc}(u)=1/\sqrt2$ at $u=0.443$ (found numerically), so $T\,B_{3\text{dB}}=0.443$.', 'tx sm f'),
      fig('fTbpF', 660, 265, r'$|\operatorname{sinc}(fT)|$ for $T=2$, $1$ and $0.5$ ms. As $T$ halves, the first zero $1/T$ doubles.'),
      '1fr', '660px', 40),
 aside='PS 2.3.2. The value 0.443 is what the course program bw-tbp prints for T times the 3 dB bandwidth.')

GIV = r'A lowpass filter has $|H(f)|=1/\sqrt{1+(f/5000)^4}$, with $f$ in Hz.'
FND = [('(a)', 'Find its $3$ dB bandwidth.'), ('(b)', 'Find where $|H|$ falls to $\\tfrac12$, and compare with the first-order filter $1/\\sqrt{1+(f/5000)^2}$.')]
example(S, 'A second-order Butterworth filter', 'Extra example · part 1 of 2', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + p(r'<b>Method.</b> Set $|H|^2=\tfrac12$ for the $3$ dB edge, and $|H|=\tfrac12$, that is $|H|^2=\tfrac14$, for the $6$ dB point.', 'tx sm')
 + step(1, r'\begin{aligned}\frac{1}{1+(f_0/5000)^4}&=\frac12\\(f_0/5000)^4&=1\\ f_0&=\R{5\ \text{kHz}}\end{aligned}', r'The peak is $|H(0)|^2=1$. Take the positive real fourth root.', mt=4, size=31)
 + step(2, r'\begin{aligned}\frac{1}{1+(f_1/5000)^4}&=\frac14\\(f_1/5000)^4&=3\\ f_1&=5000\times3^{1/4}=\R{6.58\ \text{kHz}}\end{aligned}', r'Invert both sides and subtract $1$; $3^{1/4}=1.316$.', size=31),
 aside='Extra example, new numbers. PS 2.4.')

example(S, 'A second-order Butterworth filter', 'Extra example · part 2 of 2', 'EXTRA EXAMPLE', GIV, FND, [1],
 sol('SOLUTION, continued')
 + step(3, r'\begin{aligned}\frac{1}{1+(f_1/5000)^2}&=\frac14\ \Rightarrow\ (f_1/5000)^2=3\\ f_1&=5000\sqrt3=8.66\ \text{kHz}\end{aligned}', r'The first-order filter has the same $3$ dB edge, $5$ kHz, but reaches $\tfrac12$ later.', mt=0, size=32)
 + cols(p(r'<b>Check.</b> $|H(6580)|^2=1/(1+1.316^4)=1/(1+3.00)=0.25$.', 'tx sm')
        + err(r'Judging a filter by its edge alone. Both edges are at $5$ kHz; the second order falls faster after it.'),
        fig('exBw', 520, 300, r'Second order (solid), first order (dashed): both $0.707$ at $5$ kHz.'), '1fr', '520px', 20, 'start'),
 aside='Extra example, part 2.')

GIV = r'$G(f)=\Lambda(f/50)$, with $f$ in Hz: $G(f)=1-|f|/50$ for $|f|<50$ and $0$ elsewhere.'
FND = [('(a)', 'Find $W_{\\text{rms}}$.'), ('(b)', 'Compare it with a flat band to the same edge, $50$ Hz, whose $W_{\\text{rms}}$ is $50/\\sqrt3$ Hz.')]
example(S, 'RMS bandwidth of a triangle', 'Extra example · part 1 of 2', 'EXTRA EXAMPLE', GIV, FND, [0],
 sol('SOLUTION (a)')
 + p(r'<b>Method.</b> Both integrands are even: integrate over $0<f<50$ and double. Put $u=f/50$, so $\mathrm{d}f=50\,\mathrm{d}u$ and $u$ runs from $0$ to $1$.', 'tx sm')
 + step(1, r'\begin{aligned}\int|G|^2\,\mathrm{d}f&=2\int_0^{50}\Big(1-\frac{f}{50}\Big)^2\mathrm{d}f=2(50)\int_0^1(1-u)^2\,\mathrm{d}u\\&=100\Big[-\frac{(1-u)^3}{3}\Big]_0^1=\frac{100}{3}\end{aligned}', 'The denominator. The antiderivative of $(1-u)^2$ is $-(1-u)^3/3$.', mt=4, size=32)
 + step(2, r'\begin{aligned}\int f^2|G|^2\,\mathrm{d}f&=2(50)^3\int_0^1u^2(1-2u+u^2)\,\mathrm{d}u\\&=2.5\times10^5\Big(\frac13-\frac12+\frac15\Big)=\frac{2.5\times10^5}{30}=\frac{25000}{3}\end{aligned}', r'The numerator: $f^2\,\mathrm{d}f=50^3u^2\,\mathrm{d}u$; expand and integrate term by term.', size=32),
 aside='Extra example, new numbers.')

example(S, 'RMS bandwidth of a triangle', 'Extra example · part 2 of 2', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION (a), continued, and (b)')
 + cols(step(3, r'\begin{aligned}W_{\text{rms}}&=\sqrt{\frac{25000/3}{100/3}}=\sqrt{250}\\&=\R{15.81\ \text{Hz}}\end{aligned}', r'The ratio is $50^2/10$, so $W_{\text{rms}}=50/\sqrt{10}$.', mt=0, size=32)
        + p(r'A flat band to $50$ Hz gives $50/\sqrt3=28.87$ Hz. The triangle puts less weight near the edge, so its RMS width is $\R{\text{smaller}}$.', 'tx sm'),
        fig('exTri', 520, 320, r'$|G(f)|^2$ (solid), $G(f)$ (faint), the weight $(f/50)^2$ and $\pm W_{\text{rms}}$.'), '1fr', '520px', 20)
 + err(r'Weighting by $G$ instead of $|G|^2$. The weight is $(1-|f|/50)^2$, not $1-|f|/50$.'),
 aside='Extra example, part 2.')

GIV = r'A data link sends pulses $\Pi(t/T)$ with $T=50\ \mu$s. Each pulse is then put on a carrier at $f_c=1$ MHz.'
FND = [('(a)', 'Find the main-lobe bandwidth at baseband and the null-to-null bandwidth on the carrier.'), ('(b)', 'Find both if the pulses are made twice as short.')]
example(S, 'Bandwidth of a fast pulse', 'Extra example · part 1 of 2', 'EXTRA EXAMPLE', GIV, FND, [0],
 sol('SOLUTION (a)')
 + p(r'<b>Method.</b> The spectrum is $T\operatorname{sinc}(fT)$, $\operatorname{sinc}(x)=\sin(\pi x)/(\pi x)$, with first zeros at $\pm1/T$. On a carrier the main lobe sits at $f_c$, with zeros on both sides.', 'tx sm')
 + step(1, r'B_{\text{base}}=\frac1T=\frac{1}{50\times10^{-6}\ \text{s}}=\R{20\ \text{kHz}}', r'The first zero of $\operatorname{sinc}(fT)$.', mt=4, size=34)
 + step(2, r'\begin{aligned}B_{\text{null}}&=\Big(f_c+\frac1T\Big)-\Big(f_c-\frac1T\Big)\\&=\frac2T=\R{40\ \text{kHz}}\end{aligned}', 'Zeros at $980$ and $1020$ kHz.', size=34),
 aside='Extra example, new numbers. PS 2.3.1.')

example(S, 'Bandwidth of a fast pulse', 'Extra example · part 2 of 2', 'EXTRA EXAMPLE', GIV, FND, [1],
 sol('SOLUTION (b)')
 + step(3, r'T=25\ \mu\text{s}:\quad B_{\text{base}}=\frac{1}{25\times10^{-6}}=\R{40\ \text{kHz}},\quad B_{\text{null}}=\R{80\ \text{kHz}}', 'Halving $T$ doubles every bandwidth: the time-bandwidth product.', mt=0, size=32)
 + fig('exPulseP', 860, 260, r'The main lobe at $f_c=1$ MHz for $T=50\ \mu$s, only the copy at $+f_c$ is drawn: zeros at $980$ and $1020$ kHz.', style='margin-top:10px')
 + err(r'Using $1/T$ on the carrier. The lobe there spans both sides of $f_c$, so its width is $2/T$.'),
 aside='Extra example, part 2.')

tryit(S, 'Try it: bandwidth',
 r'<p><b>Shows:</b> a pulse, a triangle or a Gaussian, its spectrum, and three bandwidths: $3$ dB, null-to-null and RMS.</p><p><b>Change:</b> the duration from $0.3$ to $2$ ms; baseband or a carrier at $8$ kHz.</p><p><b>Predict, then check:</b> halve the duration and every finite bandwidth doubles. On the carrier the $3$ dB and null-to-null widths of the copy at $+f_c$ double. The rectangular pulse has no finite RMS bandwidth, since $|X|^2$ falls only as $1/f^2$.</p>',
 [('bw-3db', r'The $3$ dB edge of Example 1.8, by bisection', r'$3$ dB bandwidth $10000.0$ Hz; $6$ dB point $17320.5$ Hz'),
  ('bw-rms', r'$W_{\text{rms}}$ as sums for a flat band and a triangle, both to $100$ Hz', r'$57.74$ Hz and $31.62$ Hz, the closed forms $100/\sqrt3$ and $100/\sqrt{10}$'),
  ('bw-tbp', r'$3$ dB bandwidth of pulses $T=2$, $1$, $0.5$ ms', r'$221.5$, $442.9$, $885.9$ Hz; $T\,B_{3\text{dB}}=0.443$, $T\times$ first zero $=1.000$')],
 aside='Laboratory and code page of Section 1.4. The interactive figure and the programs, in MATLAB and Python, are on the course site.')
