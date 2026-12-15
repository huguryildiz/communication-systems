# Section 1.5: power and energy
part(2)
S = '1.5 · Power and energy'
opener('1.5', 'Power and energy', 'How much energy or power a signal carries, and where in frequency it sits.', ['PS 2.2.3', 'PS 2.5', 'PS 2.5.1', 'PS 2.5.2'])

slide(S, 'Energy and power',
 cols(p(r'The <b>energy</b> of a signal is the area under $|x(t)|^2$. The <b>power</b> is the time average of $|x(t)|^2$.')
      + eq(r'\mathcal{E}_x=\int_{-\infty}^{\infty}|x(t)|^2\,\mathrm{d}t,\qquad P_x=\lim_{T\to\infty}\frac1T\int_{-T/2}^{T/2}|x(t)|^2\,\mathrm{d}t', r'These are the energy and the power $x(t)$ delivers to a $1\ \Omega$ resistor.', size=34)
      + box('Two kinds of signal', r'<p>An <b>energy-type</b> signal has $\mathcal{E}_x<\infty$, so $P_x=0$. A <b>power-type</b> signal has $0<P_x<\infty$, so $\mathcal{E}_x=\infty$. A periodic signal is power-type.</p>')
      + step(1, r'\mathcal{E}_x=\int_{-1/2}^{1/2}2^2\,\mathrm{d}t=4\times1=4', r'The pulse $2\,\Pi(t)$, $t$ in ms: $|x|^2=4$ on a width of $1$, so the energy is $4$ (unit$^2\cdot$ms).', size=32, mt=14),
      fig('fEnP', 680, 265, r'$|x(t)|^2$ of the pulse $2\,\Pi(t)$: its area is the energy.')
      + fig('fEnS', 680, 265, r'$|x(t)|^2=4\cos^2(2\pi t)$ of $2\cos(2\pi t)$: its average is the power $P_x=2$.', style='margin-top:8px'),
      '1fr', '680px', 40),
 aside='PS 2.5. Energy-type and power-type signals.')

slide(S, 'The power of a sinusoid',
 cols(p(r'A sinusoid ($A\neq0$, $f_0>0$) adds the same energy in every period, so its energy is infinite. Its power is the average of $A^2\cos^2$ over one period $T_0=1/f_0$.')
      + step(1, r'A^2\cos^2(2\pi f_0t+\theta)=\frac{A^2}{2}+\frac{A^2}{2}\cos(4\pi f_0t+2\theta)', r'Use $\cos^2\phi=\tfrac12(1+\cos2\phi)$.', size=34, mt=6)
      + step(2, r'\begin{aligned}P_x&=\frac{1}{T_0}\int_0^{T_0}\Big[\frac{A^2}{2}+\frac{A^2}{2}\cos(4\pi f_0t+2\theta)\Big]\mathrm{d}t\\&=\frac{A^2}{2}+0=\R{\frac{A^2}{2}}\end{aligned}', 'The cosine at $2f_0$ runs through two whole periods, so its average is zero.', size=34)
      + p(r'<b>Example.</b> $x(t)=5\cos(2\pi\,100t)$ is periodic, so it is power-type, with $P_x=25/2=12.5$.', 'tx sm f'),
      box('Why the limit reduces to one period', r'<p>Take $T=kT_0$. Each of the $k$ periods adds the same integral, so the average over $kT_0$ equals the average over one period. A part of a period left over adds a bounded amount, which vanishes once divided by $T\to\infty$.</p>', 'green')
      + err(r'Writing $P_x=A^2$. The square of a cosine averages to $\tfrac12$, so $P_x=A^2/2$.'),
      '1fr', '560px', 44, 'start'),
 aside='PS 2.5. The power of a sinusoid; the notes derive it with cos^2.')

slide(S, 'Autocorrelation of an energy signal',
 cols(p(r'The <b>autocorrelation</b> $R_x(\tau)$ compares a signal with a copy of itself delayed by $\tau$. At $\tau=0$ it is the energy.')
      + eq(r'R_x(\tau)=\int_{-\infty}^{\infty}x(t)\,x^*(t-\tau)\,\mathrm{d}t,\qquad R_x(0)=\int_{-\infty}^{\infty}|x(t)|^2\,\mathrm{d}t=\mathcal{E}_x', size=32)
      + p(r'<b>Example.</b> $x(t)=\Pi(t/T)$. The product $x(t)x(t-\tau)$ is $1$ where the pulse and its copy overlap.', 'tx sm')
      + step(1, r'0\le\tau<T:\quad R_x(\tau)=\int_{-T/2+\tau}^{T/2}1\,\mathrm{d}t=T-\tau', r'The copy spans $-T/2+\tau$ to $T/2+\tau$; the overlap runs from $-T/2+\tau$ to $T/2$.', size=32, mt=6)
      + step(2, r'R_x(\tau)=\begin{cases}T-|\tau|,&|\tau|<T\\0,&|\tau|\ge T\end{cases}=\R{T\Lambda(\tau/T)}', r'For $\tau<0$ the overlap has the same length $T-|\tau|$; for $|\tau|\ge T$ there is none.', size=32),
      fig('fRx', 640, 400, r'$R_x(\tau)=T\Lambda(\tau/T)$ for $T=1$ ms: even, and largest at $\tau=0$, where it equals the energy $T$.'),
      '1fr', '640px', 40),
 aside='PS 2.5.1. The autocorrelation of an energy-type signal; the overlap integral for the pulse.')

slide(S, 'Energy spectral density',
 cols(p(r'The transform of $R_x(\tau)$ is the <b>energy spectral density</b> (ESD) $\mathcal{G}_x(f)$. It says how the energy is spread over frequency.')
      + eq(r'\mathcal{G}_x(f)=\mathcal{F}[R_x(\tau)]=|X(f)|^2', r'The second equality is proved on the next slide.', size=38)
      + box('Energy in a thin band', r'<p>$\mathcal{G}_x(f)\,\Delta W$ is, nearly, the energy in a thin band of width $\Delta W$ at $f$. For a real signal the band at $-f$ holds the same amount.</p>')
      + p(r'<b>Example.</b> For $\Pi(t/T)$, $X(f)=T\operatorname{sinc}(fT)$ (from 1.3), so $\mathcal{G}_x(f)=T^2\operatorname{sinc}^2(fT)$ with $\operatorname{sinc}(x)=\sin(\pi x)/(\pi x)$.', 'tx sm')
      + p(r'$\mathcal{G}_x(0)=|X(0)|^2=T^2$. With $T=1$ ms, $X(0)$ is the pulse area $1$ ms, so $\mathcal{G}_x(0)=1\ \text{ms}^2$.', 'tx sm f'),
      fig('fEsd', 660, 420, r'$\mathcal{G}_x(f)/T^2=\operatorname{sinc}^2(fT)$, $T=1$ ms. The shaded bands, $0.6<|f|<0.7$ kHz, hold the energy of that range.'),
      '1fr', '660px', 40),
 aside='PS 2.5.1. Energy spectral density.')

slide(S, 'Energy spectral density: the derivation',
 p(r'Write $R_x$ as a convolution, then transform. From 1.3: convolution $\leftrightarrow$ product, and conjugation $x^*(t)\leftrightarrow X^*(-f)$.')
 + cols(step(1, r'\begin{aligned}R_x(\tau)&=\int_{-\infty}^{\infty}x(t)\,g(\tau-t)\,\mathrm{d}t=x(\tau)*g(\tau)\\ g(t)&=x^*(-t)\end{aligned}', r'With $g(t)=x^*(-t)$, $g(\tau-t)=x^*(t-\tau)$: the integral is the convolution $x*g$ at $\tau$.', size=32, mt=6)
        + step(2, r'\int_{-\infty}^{\infty}y(-t)e^{-j2\pi ft}\,\mathrm{d}t\overset{u=-t}{=}\int_{-\infty}^{\infty}y(u)e^{-j2\pi(-f)u}\,\mathrm{d}u=Y(-f)', r'Time reversal: $y(-t)\leftrightarrow Y(-f)$. The substitution swaps the limits and $\mathrm{d}t=-\mathrm{d}u$ swaps them back.', size=30),
        step(3, r'g(t)=x^*(-t)\ \leftrightarrow\ X^*(-(-f))=X^*(f)', r'Apply time reversal to $y(t)=x^*(t)$, whose transform is $Y(f)=X^*(-f)$.', size=32, mt=6)
        + step(4, r'\begin{aligned}\mathcal{G}_x(f)&=\mathcal{F}[x*g]=X(f)\,X^*(f)\\&=\R{|X(f)|^2}\end{aligned}', 'The convolution becomes a product of the two transforms.', size=32),
        '1fr', '1fr', 40, 'start')
 + err(r'Writing $\mathcal{G}_x(f)=X^2(f)$. The ESD is $X(f)X^*(f)=|X(f)|^2$: real and never negative.'),
 aside='PS 2.5.1. Time reversal is derived here, since the property list of 1.3 does not state it.')

slide(S, 'Rayleigh\'s theorem and a filter',
 cols(p(r'Two results follow. The energy is the area under the ESD, and a filter scales the ESD by $|H(f)|^2$.')
      + step(1, r'\mathcal{E}_x=R_x(0)=\int_{-\infty}^{\infty}\mathcal{G}_x(f)\,e^{j2\pi f\cdot0}\,\mathrm{d}f=\int_{-\infty}^{\infty}|X(f)|^2\,\mathrm{d}f', r'Invert $\mathcal{G}_x$ at $\tau=0$. This is <b>Rayleigh&#39;s theorem</b>.', size=32, mt=6)
      + step(2, r'\begin{aligned}y&=x*h\ \Rightarrow\ Y(f)=H(f)X(f)\\ \mathcal{G}_y(f)&=|H(f)X(f)|^2=\R{|H(f)|^2\,\mathcal{G}_x(f)}\end{aligned}', r'From 1.3, convolution in time is a product in frequency. The magnitude of a product is the product of the magnitudes.', size=32)
      + p(r'<b>Example.</b> An ideal lowpass filter with cutoff $1$ kHz keeps the main lobe of the $1$ ms pulse: $\int_{-1/T}^{1/T}T^2\operatorname{sinc}^2(fT)\,\mathrm{d}f$, which is $90.3\%$ of $\mathcal{E}_x=T$ (found numerically).', 'tx sm f'),
      fig('fEsdF', 680, 420, r'The ESD of the $1$ ms pulse (dashed) and what an ideal lowpass filter of $1$ kHz leaves (green): $|H|^2\mathcal{G}_x$. Here $\operatorname{sinc}(x)=\sin(\pi x)/(\pi x)$.'),
      '1fr', '680px', 40),
 aside='PS 2.5.1. Rayleigh\'s theorem and the ESD of a filter output. The 90.3 % share is a numerical integral.')

slide(S, 'Scaling and delay: energy before and after',
 cols(p(r'How does $y(t)=3x(t-2)$ change the energy? Work in frequency. From 1.3: $x(t-t_0)\leftrightarrow X(f)e^{-j2\pi ft_0}$.')
      + step(1, r'Y(f)=3X(f)\,e^{-j4\pi f}', 'Linearity gives the factor $3$; the delay of $2$ s gives the exponential.', size=34, mt=6)
      + step(2, r'\mathcal{G}_y(f)=|3|^2\,|X(f)|^2\,|e^{-j4\pi f}|^2=9\,\mathcal{G}_x(f)', r'$|e^{j\phi}|=1$: a delay changes only the phase of $X(f)$.', size=34)
      + step(3, r'\mathcal{E}_y=\int9\,\mathcal{G}_x(f)\,\mathrm{d}f=\R{9\,\mathcal{E}_x}', "Rayleigh's theorem.", size=34)
      + err(r'Writing $3\,\mathcal{E}_x$. Energy goes as the square of the amplitude.'),
      fig('fSc1', 640, 265, r'$x(t)=\Pi(t)$ (grey) and $y(t)=3x(t-2)$ (green), $t$ in s.')
      + fig('fSc2', 640, 265, r'Their ESDs: $\operatorname{sinc}^2(f)$ and $9\operatorname{sinc}^2(f)$, $\operatorname{sinc}(x)=\sin(\pi x)/(\pi x)$. The delay leaves no mark.', style='margin-top:8px'),
      '1fr', '640px', 40),
 aside='PS 2.5.1. Before and after: the signal and its ESD.')

GIV = r'$x(t)=2e^{-4t}u_{-1}(t)$, with $t$ in s.'
FND = [('(a)', 'Find $\\mathcal{G}_x(f)$.'), ('(b)', 'Find $R_x(\\tau)$ and $\\mathcal{E}_x$.'), ('(c)', 'Find the energy an ideal lowpass filter of cutoff $W$ keeps, and the $W$ that keeps half.')]
example(S, 'Example 1.10: an energy spectrum', 'Example 1.10 · part 1 of 3', 'EXAMPLE 1.10', GIV, FND, [0],
 sol('SOLUTION (a)')
 + p(r'<b>Method.</b> Find $X(f)$ as in Example 1.4 (1.3) and square its magnitude.', 'tx sm')
 + step(1, r'\begin{aligned}X(f)&=\int_0^{\infty}2e^{-4t}e^{-j2\pi ft}\,\mathrm{d}t=2\Big[\frac{e^{-(4+j2\pi f)t}}{-(4+j2\pi f)}\Big]_0^{\infty}\\&=2\cdot\frac{0-1}{-(4+j2\pi f)}=\frac{2}{4+j2\pi f}\end{aligned}', r'The step makes the lower limit $0$. At $t\to\infty$, $|e^{-(4+j2\pi f)t}|=e^{-4t}\to0$.', mt=4, size=30)
 + step(2, r'\begin{aligned}\mathcal{G}_x(f)&=\frac{2}{4+j2\pi f}\cdot\frac{2}{4-j2\pi f}=\frac{4}{16+4\pi^2f^2}\\&=\R{\frac{1}{4+\pi^2f^2}}\end{aligned}', r'Multiply by the conjugate: $(4+jb)(4-jb)=16+b^2$ with $b=2\pi f$.', size=30),
 aside='Example 1.10, part 1. PS 2.5.1.', panel_cls='long')

example(S, 'Example 1.10: an energy spectrum', 'Example 1.10 · part 2 of 3', 'EXAMPLE 1.10', GIV, FND, [1],
 sol('SOLUTION (b)')
 + p(r'From 1.3, for $a>0$: $e^{-a|\tau|}\leftrightarrow\dfrac{2a}{a^2+4\pi^2f^2}$. With $a=4$ the right side is $\dfrac{8}{16+4\pi^2f^2}$.', 'tx sm')
 + cols(step(3, r'\begin{aligned}\mathcal{G}_x(f)&=\tfrac12\cdot\frac{8}{16+4\pi^2f^2}\\R_x(\tau)&=\R{0.5\,e^{-4|\tau|}}\end{aligned}', r'Pull out $\tfrac12$, then invert with the pair.', mt=4, size=30)
        + step(4, r'\mathcal{E}_x=R_x(0)=\R{0.5}', 'The energy is the peak of the autocorrelation.', size=30),
        fig('exRx', 480, 260, r'$R_x(\tau)=0.5\,e^{-4|\tau|}$: even, with its peak $0.5$ at $\tau=0$.'), '1fr', '480px', 20)
 + err(r'Writing $0.5\,e^{-4\tau}$: a real signal has an even $R_x(\tau)$, so use $|\tau|$.'),
 aside='Example 1.10, part 2.', panel_cls='long')

example(S, 'Example 1.10: an energy spectrum', 'Example 1.10 · part 3 of 3', 'EXAMPLE 1.10', GIV, FND, [2],
 sol('SOLUTION (c)')
 + step(5, r'\begin{aligned}\int_{-W}^{W}\frac{\mathrm{d}f}{4+\pi^2f^2}&=\Big[\frac{1}{2\pi}\arctan\frac{\pi f}{2}\Big]_{-W}^{W}=\frac1\pi\arctan\Big(\frac{\pi W}{2}\Big)\end{aligned}', r'Put $v=\pi f/2$: $\int\frac{\mathrm{d}f}{4(1+v^2)}=\frac{1}{2\pi}\arctan v$. The arctangent is odd, so the limits add.', mt=0, size=30)
 + cols(step(6, r'\frac1\pi\arctan\frac{\pi W}{2}=\frac14\ \Rightarrow\ \frac{\pi W}{2}=\tan\frac\pi4=1\ \Rightarrow\ W=\R{\frac2\pi}', r'Half of $\mathcal{E}_x=0.5$ is $0.25$; so $W\approx0.64$ Hz.', size=28)
        + p(r'<b>Check.</b> $W\to\infty$: $\tfrac1\pi\cdot\tfrac\pi2=0.5$. In time, $\int_0^\infty4e^{-8t}\,\mathrm{d}t=\big[-\tfrac12e^{-8t}\big]_0^\infty=0.5$.', 'tx sm'),
        fig('exGb', 460, 290, r'$\mathcal{G}_x(f)$; the band $|f|<2/\pi$ holds $0.25$.'), '1fr', '460px', 20),
 aside='Example 1.10, part 3.', panel_cls='long')

slide(S, 'Power spectral density',
 cols(p(r'A power-type signal has infinite energy, so its autocorrelation is a <b>time average</b>. Its transform is the <b>power spectral density</b> (PSD) $S_x(f)$.')
      + eq(r'R_x(\tau)=\lim_{T\to\infty}\frac1T\int_{-T/2}^{T/2}x(t)\,x^*(t-\tau)\,\mathrm{d}t,\qquad S_x(f)=\mathcal{F}[R_x(\tau)]', size=32)
      + step(1, r'P_x=R_x(0)=\int_{-\infty}^{\infty}S_x(f)\,\mathrm{d}f', r'At $\tau=0$ the average is the power; inverting $S_x$ at $\tau=0$ gives its area.', size=34, mt=10)
      + box('Through a filter', r'<p>$S_y(f)=|H(f)|^2S_x(f)$. The next two slides derive it for a periodic signal.</p>', 'green'),
      fig('sq0', 680, 265, r'The PSD of a $\pm1$ square wave of period $1$ ms: lines $4/(\pi n)^2$ at odd $n$ kHz.')
      + fig('sq1', 680, 265, r'After an ideal lowpass filter with cutoff $1.5$ kHz (dashed): only $n=\pm1$ are left.', style='margin-top:8px'),
      '1fr', '680px', 40),
 aside='PS 2.5.2. Power-type signals and the power spectral density.')

slide(S, 'The PSD of a periodic signal (1/2)',
 p(r'From 1.2: a periodic signal is $x(t)=\sum_nx_ne^{j2\pi nt/T_0}$. Put this series into the time average.')
 + cols(step(1, r'R_x(\tau)=\frac{1}{T_0}\int_{-T_0/2}^{T_0/2}x(t)\,x^*(t-\tau)\,\mathrm{d}t', r'Take $T=kT_0$: the average over $k$ periods is the average over one.', size=32, mt=6)
        + step(2, r'x^*(t-\tau)=\sum_mx_m^*\,e^{-j2\pi m(t-\tau)/T_0}', 'Conjugate the series and replace $t$ by $t-\\tau$.', size=32)
        + step(3, r'\frac{1}{T_0}\int_{-T_0/2}^{T_0/2}e^{j2\pi(n-m)t/T_0}\,\mathrm{d}t=\begin{cases}1,&m=n\\ \dfrac{\sin(\pi(n-m))}{\pi(n-m)}=0,&m\neq n\end{cases}', 'Orthogonality of the harmonics: a whole number of periods averages to zero.', size=30),
        step(4, r'\begin{aligned}R_x(\tau)&=\sum_n\sum_mx_nx_m^*\,e^{j2\pi m\tau/T_0}\,\frac{1}{T_0}\int_{-T_0/2}^{T_0/2}e^{j2\pi(n-m)t/T_0}\,\mathrm{d}t\\&=\sum_nx_nx_n^*\,e^{j2\pi n\tau/T_0}=\R{\sum_n|x_n|^2\,e^{j2\pi n\tau/T_0}}\end{aligned}', 'Multiply the two series and swap sum and integral. Step 3 keeps only $m=n$.', size=30, mt=6)
        + p(r'<b>Example.</b> $x(t)=4\cos(2\pi\,50t)$ has $x_{\pm1}=2$. So $R_x(0)=2^2+2^2=8$, the power $16/2$ of the cosine.', 'tx sm f', style='margin-top:14px'),
        '1fr', '1fr', 40, 'start'),
 aside='PS 2.2.3, PS 2.5.2. Swapping the sum and the integral is taken as allowed.')

slide(S, 'The PSD of a periodic signal (2/2)',
 cols(step(5, r'\begin{aligned}S_x(f)&=\sum_n|x_n|^2\,\delta\Big(f-\frac{n}{T_0}\Big)\\P_x&=R_x(0)=\R{\sum_n|x_n|^2}\end{aligned}', r'From 1.3: $e^{j2\pi f_0\tau}\leftrightarrow\delta(f-f_0)$. At $\tau=0$ every exponential is $1$: <b>Parseval&#39;s relation</b>.', size=32, mt=0)
      + step(6, r'\begin{aligned}y_n&=x_nH\Big(\frac{n}{T_0}\Big)\\S_y(f)&=\sum_n\Big|H\Big(\frac{n}{T_0}\Big)\Big|^2|x_n|^2\,\delta\Big(f-\frac{n}{T_0}\Big)=\R{|H(f)|^2S_x(f)}\end{aligned}', r'From 1.2, each line passes the filter scaled by $H(n/T_0)$. Each impulse sits at $f=n/T_0$, so $H(n/T_0)$ may be written $H(f)$.', size=30)
      + p(r'<b>Example.</b> A line $|x_1|^2=0.4$ at $1$ kHz meets $|H(1\ \text{kHz})|=0.5$: the output line is $0.25\times0.4=0.1$.', 'tx sm f'),
      p(r'<b>Square wave.</b> For $\pm1$ with $+1$ on $|t|<T_0/4$:', 'tx sm')
      + eq(r'x_n=\frac{2\sin(\pi n/2)}{\pi n},\quad|x_n|^2=\frac{4}{\pi^2n^2}\ \ (n\ \text{odd})', r'$x_n=\frac{1}{T_0}\big[2\int_{-T_0/4}^{T_0/4}-\int_{-T_0/2}^{T_0/2}\big]e^{-j2\pi nt/T_0}\,\mathrm{d}t$; the second term is $0$ for $n\neq0$, and $x_0=0$.', size=30)
      + eq(r'P_y=2\cdot\frac{4}{\pi^2}=0.811', r'With lines at $n$ kHz, only $n=\pm1$ pass $1.5$ kHz: $81\%$ of $P_x=1$.', size=34)
      + err(r'Scaling a line by $|H|$. Power scales by $|H|^2$.'),
      '1fr', '600px', 40, 'start'),
 aside='PS 2.2.3, PS 2.5.2. Parseval\'s relation and the PSD of a filtered periodic signal.')

GIV = r'$x(t)=4\cos(2\pi\,50t)+2\cos(2\pi\,200t)$ passes $H(f)=1/(1+jf/100)$, with $f$ in Hz.'
FND = [('(a)', 'Find $S_x(f)$ and the input power $P_x$.'), ('(b)', 'Find $S_y(f)$ and the output power $P_y$.')]
example(S, 'Example 1.11: power through a filter', 'Example 1.11 · part 1 of 2', 'EXAMPLE 1.11', GIV, FND, [0],
 sol('SOLUTION (a)')
 + p(r"<b>Method.</b> The input is periodic, so its spectrum is lines. Find the line weights $|x_n|^2$ and add them by Parseval's relation of 1.2. Then scale each line by $|H(f)|^2$.", 'tx sm')
 + step(1, r'\begin{aligned}A\cos(2\pi f_0t)&=\tfrac A2e^{j2\pi f_0t}+\tfrac A2e^{-j2\pi f_0t}\\S_x(f)&=4\,\delta(f\mp50)+1\,\delta(f\mp200)\end{aligned}', r'Here $\delta(f\mp a)$ means $\delta(f-a)+\delta(f+a)$. Each line has weight $(A/2)^2=A^2/4$: $16/4=4$ at $\pm50$ Hz and $4/4=1$ at $\pm200$ Hz.', mt=4, size=30)
 + step(2, r'P_x=\sum_n|x_n|^2=2\times4+2\times1=\R{10}', "Parseval's relation: add the weights of all four lines.", size=30)
 + p(r'<b>Check.</b> Each tone gives $A^2/2$: $16/2+4/2=10$.', 'tx sm', style='margin-top:10px'),
 aside='Example 1.11, part 1. PS 2.5.2.')

example(S, 'Example 1.11: power through a filter', 'Example 1.11 · part 2 of 2', 'EXAMPLE 1.11', GIV, FND, [1],
 sol('SOLUTION (b)')
 + cols(step(3, r'\begin{aligned}|H(f)|^2&=\frac{1}{1+(f/100)^2}\\|H(50)|^2&=\frac{1}{1.25}=0.8\\|H(200)|^2&=\frac{1}{5}=0.2\end{aligned}', r'$|1+jf/100|^2=1+(f/100)^2$.', mt=0, size=29)
        + step(4, r'\begin{aligned}S_y(f)&=3.2\,\delta(f\mp50)+0.2\,\delta(f\mp200)\\P_y&=2(3.2)+2(0.2)=\R{6.8}\end{aligned}', r'$4\times0.8=3.2$, $1\times0.2=0.2$. Check: $P_y/P_x=68\%$.', size=30),
        fig('exPsd', 480, 290, r'Input lines (faint), the guide $4|H(f)|^2$ (dashed), output lines (green).'), '1fr', '480px', 20)
 + err(r'Scaling by $|H|$, not $|H|^2$: that gives $8.05$, too much.'),
 aside='Example 1.11, part 2.')

GIV = r'$x(t)=1+2\cos(2\pi\,1000t)+2\sin(2\pi\,3000t)$ passes an ideal lowpass filter with cutoff $2$ kHz.'
FND = [('(a)', 'Find the lines of $S_x(f)$ and $P_x$.'), ('(b)', 'Find $P_y$.')]
example(S, 'Power of a DC term and two tones', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + p(r'<b>Method.</b> Write each term as exponentials (the Fourier series of 1.2), square the magnitude of each coefficient, and keep the lines inside $|f|<2$ kHz.', 'tx sm')
 + step(1, r'x(t)=1+e^{j2\pi1000t}+e^{-j2\pi1000t}-j\,e^{j2\pi3000t}+j\,e^{-j2\pi3000t}', r'$\sin\phi=\tfrac{1}{2j}(e^{j\phi}-e^{-j\phi})$, and $\tfrac{2}{2j}=-j$.', mt=4, size=30)
 + cols(step(2, r'\begin{aligned}S_x(f)&=\delta(f)+\delta(f\mp1000)+\delta(f\mp3000)\\P_x&=1+2+2=\R{5}\\P_y&=1+2=\R{3}\end{aligned}', r'Every weight is $1$, since $|1|^2=|{-j}|^2=1$. The filter removes the lines at $\pm3$ kHz.', size=30)
        + err('Forgetting the DC line. It carries power $1^2=1$, and it passes.'),
        fig('exL1', 440, 300, 'Lines of weight $1$; the filter (dashed) keeps $0$ and $\\pm1$ kHz.'), '1fr', '440px', 20),
 aside='Extra example, new numbers. PS 2.2.3.', panel_cls='long')

GIV = r'$x(t)=\operatorname{sinc}(1000t)$, with $t$ in s and $\operatorname{sinc}(x)=\sin(\pi x)/(\pi x)$. It passes an ideal lowpass filter with cutoff $250$ Hz.'
FND = [('(a)', 'Find $\\mathcal{E}_x$.'), ('(b)', 'Find the energy at the filter output.')]
example(S, 'Energy of a sinc pulse', 'Extra example · part 1 of 2', 'EXTRA EXAMPLE', GIV, FND, [0],
 sol('SOLUTION (a)')
 + p(r'<b>Method.</b> The time integral of $\operatorname{sinc}^2$ is hard, but the spectrum is flat. From 1.3, by duality and scaling: $\operatorname{sinc}(Bt)\leftrightarrow\frac1B\Pi(f/B)$.', 'tx sm')
 + step(1, r'X(f)=10^{-3}\,\Pi\Big(\frac{f}{1000}\Big),\qquad\mathcal{G}_x(f)=|X(f)|^2=10^{-6}\ \text{on}\ |f|<500\ \text{Hz}', r'$B=1000$: height $1/B$, width $B$.', mt=4, size=30)
 + step(2, r'\mathcal{E}_x=\int_{-500}^{500}10^{-6}\,\mathrm{d}f=10^{-6}\times1000=\R{10^{-3}}', "Rayleigh's theorem: height times width.", size=30)
 + err(r'Writing $\mathcal{G}_x=10^{-3}$. Square the height: $(10^{-3})^2=10^{-6}$.'),
 aside='Extra example, new numbers. PS 2.5.1.', panel_cls='long')

example(S, 'Energy of a sinc pulse', 'Extra example · part 2 of 2', 'EXTRA EXAMPLE', GIV, FND, [1],
 sol('SOLUTION (b)')
 + step(3, r'\mathcal{G}_y(f)=|H(f)|^2\mathcal{G}_x(f)=10^{-6}\ \text{on}\ |f|<250\ \text{Hz}', 'The ideal filter has $|H|^2=1$ below $250$ Hz and $0$ above.', mt=0, size=30)
 + step(4, r'\mathcal{E}_y=\int_{-250}^{250}10^{-6}\,\mathrm{d}f=\R{5\times10^{-4}}', 'The filter keeps half the band, so half the energy.', size=30)
 + fig('exSinc', 860, 280, r'$\mathcal{G}_x(f)$ (light) and the part $|f|<250$ Hz the filter keeps (green).', style='margin-top:10px'),
 aside='Extra example, part 2.', panel_cls='long')

GIV = r'$x(t)=e^{-3|t|}$, with $t$ in s.'
FND = [('(a)', 'Find $\\mathcal{E}_x$ in time.'), ('(b)', "Find $\\mathcal{G}_x(f)$ and check Rayleigh's theorem.")]
example(S, "Rayleigh's theorem for a two-sided exponential", 'Extra example · part 1 of 2', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + p(r'<b>Method.</b> Integrate $|x|^2$ in time. Then take $X(f)$ from the pair of 1.3, $e^{-a|t|}\leftrightarrow\frac{2a}{a^2+4\pi^2f^2}$ ($a>0$), and integrate $|X|^2$.', 'tx sm')
 + step(1, r'\mathcal{E}_x=2\int_0^{\infty}e^{-6t}\,\mathrm{d}t=2\Big[-\frac{e^{-6t}}{6}\Big]_0^{\infty}=2\cdot\frac16=\R{\frac13}', r'$|x|^2=e^{-6|t|}$ is even: integrate over $t>0$ and double.', mt=4, size=30)
 + cols(step(2, r'X(f)=\frac{6}{9+4\pi^2f^2},\qquad\mathcal{G}_x(f)=\R{\frac{36}{(9+4\pi^2f^2)^2}}', r'Use the pair with $a=3$. $X$ is real, so $|X|^2=X^2$.', size=30),
        fig('exTwoF', 440, 280, r'$\mathcal{G}_x(f)$, with $\mathcal{G}_x(0)=36/81$.'), '1fr', '440px', 20),
 aside='Extra example, new numbers. PS 2.5.1.')

example(S, "Rayleigh's theorem for a two-sided exponential", 'Extra example · part 2 of 2', 'EXTRA EXAMPLE', GIV, FND, [1],
 sol('SOLUTION, continued')
 + step(3, r'\int_{-\infty}^{\infty}\frac{36\,\mathrm{d}f}{(9+4\pi^2f^2)^2}=\frac{36}{81}\cdot\frac{3}{2\pi}\int_{-\infty}^{\infty}\frac{\mathrm{d}v}{(1+v^2)^2}', r'Put $v=2\pi f/3$: $9+4\pi^2f^2=9(1+v^2)$ and $\mathrm{d}f=\tfrac{3}{2\pi}\mathrm{d}v$.', mt=0, size=30)
 + step(4, r'\int_{-\infty}^{\infty}\frac{\mathrm{d}v}{(1+v^2)^2}\overset{v=\tan\theta}{=}\int_{-\pi/2}^{\pi/2}\cos^2\theta\,\mathrm{d}\theta=\frac\pi2', r'$\mathrm{d}v=\mathrm{d}\theta/\cos^2\theta$ and $1+v^2=1/\cos^2\theta$. The average of $\cos^2$ is $\tfrac12$ over a length $\pi$.', size=30)
 + step(5, r'\int\mathcal{G}_x\,\mathrm{d}f=\frac{36}{81}\cdot\frac{3}{2\pi}\cdot\frac{\pi}{2}=\frac{108}{324}=\R{\frac13}', 'The same energy as in time: Rayleigh\'s theorem holds.', size=30)
 + err(r'Integrating $X(f)$ instead of $|X(f)|^2$. That gives $x(0)=1$, not the energy.'),
 aside='Extra example, part 2.')

tryit(S, 'Try it: energy through a filter',
 r'<p><b>Shows:</b> a pulse, a one-sided exponential or a square wave, its ESD or PSD, and the share an ideal lowpass filter keeps.</p><p><b>Change:</b> the duration or period from $0.5$ to $2$ ms; the cutoff $W$ from $0.1$ to $4$ kHz.</p><p><b>Predict, then check:</b> for the pulse with $WT=1$ the main lobe keeps about $90\%$; for the square wave a cutoff between the first and third harmonics keeps $81\%$.</p>',
 [('pe-rayleigh', r"Rayleigh's theorem for $2e^{-4t}u_{-1}(t)$, both ways", r'energy $0.5000$ from $|x|^2$ and from $\mathcal{G}(f)$; $0.2500$ below $W=2/\pi$ Hz'),
  ('pe-parseval', r"Parseval's relation for the $\pm1$ square wave of period $1$ ms", r'power $1.0000$; lines up to $n=1$, $3$, $5$, $7$: $0.8106$, $0.9006$, $0.9331$, $0.9496$'),
  ('pe-filter', r'Example 1.11, one tone at a time', r'$P_x=10.0000$; $|H|^2=0.8000$, $0.2000$; $P_y=6.8000$')],
 aside='Laboratory and code page of Section 1.5. The interactive figure and the programs are on the course site.')
