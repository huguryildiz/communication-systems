# Section 2.6: the Hilbert transform
part(3)
S = '2.6 · Hilbert transform'
opener('2.6', 'Hilbert transform', 'A filter that shifts each positive frequency by 90 degrees and keeps every nonzero-frequency amplitude.', ['PS 2.6'])

slide(S, 'The Hilbert transform',
 cols(p(r'The phase-shift single-sideband method and the analytic-signal envelope need a copy of $x(t)$ that is $90^\circ$ behind it at every positive frequency. The <b>Hilbert transform</b> $\hat{x}(t)$ is that copy.')
      + eq(r'\mathcal{F}[\hat{x}(t)]=-j\operatorname{sgn}(f)\,X(f)', r'$\operatorname{sgn}(f)=+1$ for $f>0$, $-1$ for $f<0$, and $0$ at $f=0$.', size=40)
      + box('A filter, not a change of domain', r'<p>$\hat{x}(t)$ is another signal of $t$: $x(t)$ passed through $H(f)=-j\operatorname{sgn}(f)$. For $f\neq0$, $|H(f)|=1$, so every nonzero-frequency amplitude stays the same.</p>')
      + p(r'For $f>0$, $-j=e^{-j\pi/2}$ delays the phase by $90^\circ$. For $f<0$, $+j=e^{+j\pi/2}$ advances it by $90^\circ$.', 'tx sm f'),
      fig('hH', 680, 265, r'$H(f)=-j\operatorname{sgn}(f)$, drawn as its imaginary part: $+j$ for $f<0$, $-j$ for $f>0$.')
      + fig('hCos', 680, 265, r'$x(t)=\cos(2\pi t)$ and its Hilbert transform $\sin(2\pi t)$, $t$ in ms: a quarter period later.', style='margin-top:8px'),
      '1fr', '680px', 40),
 aside='PS 2.6. The Hilbert transform as a 90 degree phase shift.')

slide(S, 'The impulse response by duality',
 cols(p(r'In time, the Hilbert transform is a convolution with an impulse response $h(t)$. Find $h(t)$ by reading a known pair backwards.')
      + p(r'From 2.3: Example 2.5 gives $\operatorname{sgn}(t)\leftrightarrow\dfrac{1}{j\pi f}$, and duality gives $X(t)\leftrightarrow x(-f)$.', 'tx sm')
      + step(1, r'\frac{1}{j\pi t}\ \leftrightarrow\ \operatorname{sgn}(-f)=-\operatorname{sgn}(f)', r'Duality with $x=\operatorname{sgn}$; $\operatorname{sgn}$ is odd.', size=34, mt=6)
      + step(2, r'\frac{1}{\pi t}\ \leftrightarrow\ j\cdot\big(-\operatorname{sgn}(f)\big)=\R{-j\operatorname{sgn}(f)}', r'Multiply both sides by $j$: $j\cdot\frac{1}{j\pi t}=\frac{1}{\pi t}$.', size=34)
      + step(3, r'\hat{x}(t)=\frac{1}{\pi t}*x(t)=\frac1\pi\,\mathrm{p.v.}\!\int_{-\infty}^{\infty}\frac{x(\tau)}{t-\tau}\,\mathrm{d}\tau', r'The <b>principal value</b> (p.v.): cut out a gap $|\tau-t|<\epsilon$, then let $\epsilon\to0$.', size=32),
      fig('hImp', 640, 420, r'The impulse response $h(t)=1/(\pi t)$. It is odd and has no finite value at $t=0$, so the integral needs the principal value.'),
      '1fr', '640px', 40),
 aside='PS 2.6. The principal-value form is stated, not derived.')

slide(S, 'A cosine becomes a sine',
 cols(p(r'Apply the filter to $x(t)=\cos(2\pi f_0t)$, $f_0>0$. From 2.3: $\cos(2\pi f_0t)\leftrightarrow\tfrac12\delta(f-f_0)+\tfrac12\delta(f+f_0)$.')
      + step(1, r'\begin{aligned}\mathcal{F}[\hat{x}]&=-j\operatorname{sgn}(f)\big[\tfrac12\delta(f-f_0)+\tfrac12\delta(f+f_0)\big]\\&=-\tfrac{j}{2}\,\delta(f-f_0)+\tfrac{j}{2}\,\delta(f+f_0)\end{aligned}', r'$\operatorname{sgn}$ is $+1$ at $f_0$ and $-1$ at $-f_0$.', size=32, mt=6)
      + step(2, r'\sin(2\pi f_0t)=\frac{e^{j2\pi f_0t}-e^{-j2\pi f_0t}}{2j}\ \leftrightarrow\ -\tfrac{j}{2}\,\delta(f-f_0)+\tfrac{j}{2}\,\delta(f+f_0)', r'$\tfrac{1}{2j}=-\tfrac{j}{2}$. The two spectra agree, so $\hat{x}(t)=\R{\sin(2\pi f_0t)}$.', size=30)
      + p(r'In the same way $A\cos(2\pi f_0t+\theta)$ becomes $A\sin(2\pi f_0t+\theta)$.', 'tx sm')
      + p(r'<b>Example.</b> $x(t)=\sin(2\pi f_0t)$: a $90^\circ$ delay gives $\sin(\phi-90^\circ)=-\cos\phi$, so $\hat{x}(t)=-\cos(2\pi f_0t)$.', 'tx sm f'),
      fig('hSpec0', 620, 265, r'Before: the cosine has real weights $\tfrac12$ at $\pm f_0$, here $f_0=1$ kHz.')
      + fig('hSpec1', 620, 265, r'After: imaginary weights $-\tfrac12$ at $+f_0$ (arrow down) and $+\tfrac12$ at $-f_0$.', style='margin-top:8px'),
      '1fr', '620px', 40),
 aside='PS 2.6. The weight at -f_0 is -j sgn(-f_0) times 1/2, that is +j/2.')

slide(S, 'Properties of the Hilbert transform',
 cols(p(r'Four properties hold for a real $x(t)$ whose spectrum has no impulse at $f=0$.')
      + '<ol class="steps" style="font-size:31px;line-height:1.38;margin:6px 0 14px 0;padding-left:40px">'
        r'<li><b>Even and odd.</b> $\hat{x}$ of an even $x$ is odd; $\hat{x}$ of an odd $x$ is even.</li>'
        r'<li><b>Sign reversal.</b> $\hat{\hat{x}}(t)=-x(t)$.</li>'
        r'<li><b>Energy.</b> $\mathcal{E}_{\hat{x}}=\mathcal{E}_x$.</li>'
        r'<li><b>Orthogonality.</b> $\int_{-\infty}^{\infty}x(t)\,\hat{x}(t)\,\mathrm{d}t=0$ for a finite-energy $x$. For a periodic $x$, the average of $x\hat{x}$ over a period is zero.</li></ol>'
      + p(r'<b>Example.</b> $x(t)$ has energy $3$. Then $\hat{x}(t)$ has energy $3$ too, since $|H(f)|=1$ leaves $|X(f)|^2$ unchanged.', 'tx sm f')
      + p(r'<b>Example.</b> $\int_0^1\cos(2\pi t)\sin(2\pi t)\,\mathrm{d}t=\int_0^1\tfrac12\sin(4\pi t)\,\mathrm{d}t=0$, since $\cos\theta\sin\theta=\tfrac12\sin2\theta$.', 'tx sm f'),
      fig('hTwice', 640, 265, r'Applied twice: $\cos$ becomes $\sin$, then $-\cos$.')
      + fig('hOrth', 640, 265, r'$x\hat{x}=\tfrac12\sin(4\pi t)$: the shaded areas cancel over each period.', style='margin-top:8px'),
      '1fr', '640px', 40),
 aside='PS 2.6. Each property is derived on the next two slides.')

slide(S, 'Sign reversal and energy: the derivation',
 cols(step(1, r'\mathcal{F}[\hat{\hat{x}}]=\big(-j\operatorname{sgn}f\big)^2X(f)=(-j)^2X(f)=\R{-X(f)}', r'Two passes through the filter multiply by $H^2$. For $f\neq0$, $\operatorname{sgn}^2f=1$ and $(-j)^2=-1$.', size=32, mt=0)
      + step(2, r'\begin{aligned}\mathcal{E}_{\hat{x}}&=\int_{-\infty}^{\infty}\big|-j\operatorname{sgn}f\big|^2|X(f)|^2\,\mathrm{d}f\\&=\int_{-\infty}^{\infty}|X(f)|^2\,\mathrm{d}f=\R{\mathcal{E}_x}\end{aligned}', r"Rayleigh's theorem (2.5) on both signals; $|-j\operatorname{sgn}f|=1$ except at the single point $f=0$.", size=32)
      + p(r'The point $f=0$ matters only if $X(f)$ has an impulse there, that is a DC term. Then $\hat{x}$ loses it, so the energy equality and the double reversal hold only for the part of $x$ without DC.', 'tx sm')
      + err(r'Writing $\hat{\hat{x}}=x$. Two $90^\circ$ delays make $180^\circ$, so $\hat{\hat{x}}=-x$.'),
      step(3, r'\begin{aligned}\hat{x}(-t)&=\frac1\pi\int\frac{x(\tau)\,\mathrm{d}\tau}{-t-\tau}\overset{\tau=-u}{=}\frac1\pi\int\frac{x(-u)\,\mathrm{d}u}{-t+u}\\&=-\frac1\pi\int\frac{x(-u)\,\mathrm{d}u}{t-u}\end{aligned}', r'Even and odd: use the time form. Swapping the limits cancels the sign of $\mathrm{d}\tau=-\mathrm{d}u$.', size=30, mt=0)
      + step(4, r'x(-u)=x(u)\ \Rightarrow\ \hat{x}(-t)=\R{-\hat{x}(t)}', r'For an even $x$ the last integral is $\pi\hat{x}(t)$, so $\hat{x}$ is odd. For an odd $x$, $x(-u)=-x(u)$ gives $\hat{x}(-t)=\hat{x}(t)$.', size=32),
      '1fr', '1fr', 48, 'start'),
 aside='PS 2.6. The even/odd property, stated without proof on the course site, is derived here in time.')

slide(S, 'Orthogonality: the derivation',
 cols(p(r"First, Parseval's relation for two signals. It follows from the inverse transform $y^*(t)=\int Y^*(f)e^{-j2\pi ft}\,\mathrm{d}f$.")
      + step(1, r'\begin{aligned}\int x(t)\,y^*(t)\,\mathrm{d}t&=\int x(t)\Big[\int Y^*(f)\,e^{-j2\pi ft}\,\mathrm{d}f\Big]\mathrm{d}t\\&=\int Y^*(f)\Big[\int x(t)\,e^{-j2\pi ft}\,\mathrm{d}t\Big]\mathrm{d}f=\int X(f)\,Y^*(f)\,\mathrm{d}f\end{aligned}', 'Swap the order of integration; the inner integral is $X(f)$.', size=30, mt=6)
      + step(2, r'\begin{aligned}\int x\,\hat{x}\,\mathrm{d}t&=\int X(f)\big[-j\operatorname{sgn}(f)X(f)\big]^*\,\mathrm{d}f\\&=j\int\operatorname{sgn}(f)\,|X(f)|^2\,\mathrm{d}f=\R{0}\end{aligned}', r'Put $y=\hat{x}$, which is real, so $\hat{x}^*=\hat{x}$. The conjugate of $-j$ is $+j$.', size=30)
      + p(r'For a real $x$, $|X(-f)|=|X(f)|$, so $|X(f)|^2$ is even. $\operatorname{sgn}(f)$ is odd. Odd times even has zero area.', 'tx sm'),
      fig('hOrth', 600, 330, r'The periodic case: $\cos(2\pi t)\sin(2\pi t)$ has period $0.5$ ms and averages to zero.')
      + err(r'Thinking $\int x\hat{x}=0$ means $\hat{x}$ is small. It means $x$ and $\hat{x}$ are orthogonal; their energies are equal, by $|H|=1$.'),
      '1fr', '600px', 40),
 aside="PS 2.6. Parseval's relation for two signals is derived here; Section 2.3 states only Rayleigh's theorem. |X(-f)| = |X(f)| for a real x follows from X(-f) = X*(f), the conjugate property of 2.3.")

GIV = r'$x(t)=3\operatorname{sinc}(4t)$, with $t$ in s and $\operatorname{sinc}(x)=\sin(\pi x)/(\pi x)$.'
FND = [('(a)', 'Find $\\hat{x}(t)$.'), ('(b)', 'Find $\\hat{x}(0)$.')]
example(S, 'Example 2.12: the Hilbert transform of a sinc', 'Example 2.12 · part 1 of 2', 'EXAMPLE 2.12', GIV, FND, [0],
 sol('SOLUTION (a)')
 + p(r'<b>Method.</b> Transform to a rectangle, multiply by $-j\operatorname{sgn}(f)$, invert the two halves.', 'tx sm')
 + step(1, r'\begin{aligned}3\operatorname{sinc}(4t)&\leftrightarrow\tfrac34\,\Pi\big(\tfrac f4\big)\\X(f)&=0.75\,\Pi(f/4)\end{aligned}', r'From 2.3: $\operatorname{sinc}(t)\leftrightarrow\Pi(f)$, and scaling (2.4) with $a=4$: $x(at)\leftrightarrow\tfrac1aX(f/a)$.', mt=4, size=30)
 + cols(step(2, r'\begin{aligned}\mathcal{F}[\hat{x}]&=-j\operatorname{sgn}(f)\cdot0.75\,\Pi(f/4)\\&=-0.75j\,\Pi\Big(\frac{f-1}{2}\Big)+0.75j\,\Pi\Big(\frac{f+1}{2}\Big)\end{aligned}', r'The band $|f|<2$ splits into $0<f<2$ and $-2<f<0$: each half is $2$ wide, centred at $\pm1$ Hz.', size=30),
        fig('exHil', 420, 300, r'$X(f)$ (dashed) and $\operatorname{Im}\mathcal{F}[\hat{x}]$: $-0.75$ on $0<f<2$, $+0.75$ on $-2<f<0$.'), '1fr', '420px', 20),
 aside='Example 2.12, part 1. PS 2.6.')

example(S, 'Example 2.12: the Hilbert transform of a sinc', 'Example 2.12 · part 2 of 2', 'EXAMPLE 2.12', GIV, FND, [0, 1],
 sol('SOLUTION (a), continued, and (b)')
 + step(3, r'\begin{aligned}\hat{x}(t)&=2\operatorname{sinc}(2t)\big[-0.75j\,e^{j2\pi t}+0.75j\,e^{-j2\pi t}\big]\\&=-1.5j\operatorname{sinc}(2t)\big(e^{j2\pi t}-e^{-j2\pi t}\big)\end{aligned}', r'From 2.3: $\Pi(f/2)\leftrightarrow2\operatorname{sinc}(2t)$, and a shift by $\pm1$ Hz multiplies it by $e^{\pm j2\pi t}$.', mt=0, size=30)
 + cols(step(4, r'\begin{aligned}\hat{x}(t)&=-1.5j\cdot2j\sin(2\pi t)\operatorname{sinc}(2t)\\&=\R{3\sin(2\pi t)\operatorname{sinc}(2t)}\end{aligned}', r'$e^{j\theta}-e^{-j\theta}=2j\sin\theta$, $j\cdot j=-1$. So $\hat{x}(0)=\R{0}$.', size=29)
        + p(r'<b>Check.</b> $x$ is even and $\hat{x}$ is odd. The spectrum of $x+j\hat{x}$ is $1.5$ on $0<f<2$; the inverse has imaginary part $\int_0^21.5\sin(2\pi ft)\,\mathrm{d}f=\frac{3\sin^2(2\pi t)}{2\pi t}=\hat{x}$.', 'tx sm'),
        fig('exHilT', 430, 300, r'$x(t)$ (solid) and $\hat{x}(t)$ (dashed), $t$ in s.'), '1fr', '430px', 20)
 + err(r'Multiplying by $+j\operatorname{sgn}(f)$. That gives $-3\sin(2\pi t)\operatorname{sinc}(2t)$, the wrong sign.'),
 aside='Example 2.12, part 2.', panel_cls='long')

GIV = r'$x(t)=2\sin(2\pi\,40t)+3\cos(2\pi\,90t+\pi/4)$, with $t$ in s.'
FND = [('(a)', 'Find $\\hat{x}(t)$.'), ('(b)', 'Find the powers of $x$ and $\\hat{x}$, and the average of $x\\hat{x}$.')]
example(S, 'Two tones through the Hilbert filter', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + p(r'<b>Method.</b> The filter is linear: delay each tone by $90^\circ$, with $\cos(\phi-90^\circ)=\sin\phi$ and $\sin(\phi-90^\circ)=-\cos\phi$.', 'tx sm')
 + step(1, r'\hat{x}(t)=\R{-2\cos(2\pi\,40t)+3\sin(2\pi\,90t+\pi/4)}', r'Each tone keeps its amplitude; its phase drops by $90^\circ$.', mt=4, size=30)
 + step(2, r'P_x=\frac{2^2}{2}+\frac{3^2}{2}=\R{6.5},\qquad P_{\hat{x}}=\frac{2^2}{2}+\frac{3^2}{2}=\R{6.5}', r'Tones at different frequencies add their powers (2.5); $|H|=1$ keeps each amplitude.', size=30)
 + step(3, r'\overline{x\hat{x}}=\overline{-4\sin\phi_1\cos\phi_1}+\overline{9\cos\phi_2\sin\phi_2}+\text{cross terms}=\R{0}', r'$\phi_1=2\pi\,40t$, $\phi_2=2\pi\,90t+\pi/4$; the bar is the time average. $\sin\phi\cos\phi=\tfrac12\sin2\phi$ averages to zero; cross terms mix $40$ and $90$ Hz and average to zero too.', size=28)
 + err(r'Dropping or changing the $\pi/4$, or using a fixed time delay. Only a $90^\circ$ phase lag is added, the same at every positive frequency.'),
 aside='Extra example, new numbers. PS 2.6.', panel_cls='long')

GIV = r'$x(t)=3\cos(2\pi\,200t)\cos(2\pi\,2000t)$, with $t$ in s: a message $m(t)=3\cos(2\pi\,200t)$ on a carrier $f_c=2$ kHz.'
FND = [('(a)', 'Find $\\hat{x}(t)$.'), ('(b)', 'Show that $\\hat{x}(t)=m(t)\\sin(2\\pi f_ct)$.')]
example(S, 'The Hilbert transform of a signal on a carrier', 'Extra example · part 1 of 2', 'EXTRA EXAMPLE', GIV, FND, [0],
 sol('SOLUTION (a)')
 + p(r'<b>Method.</b> Write $x(t)$ as a sum of cosines, then turn each cosine into a sine.', 'tx sm')
 + step(1, r'x(t)=1.5\cos(2\pi\,1800t)+1.5\cos(2\pi\,2200t)', r'Use $\cos a\cos b=\tfrac12\cos(a-b)+\tfrac12\cos(a+b)$.', mt=4, size=32)
 + step(2, r'\hat{x}(t)=\R{1.5\sin(2\pi\,1800t)+1.5\sin(2\pi\,2200t)}', 'Both frequencies are positive: each cosine becomes a sine.', size=32)
 + fig('exHm0', 860, 260, r'The spectrum of $x(t)$: real weights $0.75$ at $\pm1.8$ and $\pm2.2$ kHz.', style='margin-top:10px'),
 aside='Extra example, new numbers. It prepares the single-sideband wave of Chapter 3.')

example(S, 'The Hilbert transform of a signal on a carrier', 'Extra example · part 2 of 2', 'EXTRA EXAMPLE', GIV, FND, [1],
 sol('SOLUTION (b)')
 + step(3, r'\begin{aligned}m(t)\sin(2\pi f_ct)&=3\cos(2\pi\,200t)\sin(2\pi\,2000t)\\&=1.5\sin(2\pi\,2200t)+1.5\sin(2\pi\,1800t)\end{aligned}', r'Use $\sin a\cos b=\tfrac12\sin(a+b)+\tfrac12\sin(a-b)$ with $a$ at $2000$ Hz and $b$ at $200$ Hz.', mt=0, size=30)
 + p(r'This equals $\hat{x}(t)$. It holds for any message with $M(f)=0$ for $|f|>W$, $W<f_c$: $\operatorname{sgn}(f)=+1$ on the whole copy at $+f_c$ and $-1$ on the copy at $-f_c$.', 'tx sm')
 + fig('exHm1', 860, 190, r'The spectrum of $\hat{x}(t)$: imaginary, $-0.75$ at $+1.8$, $+2.2$ kHz and $+0.75$ at $-1.8$, $-2.2$ kHz.', style='margin-top:6px')
 + err(r'Transforming $m(t)$ instead of the carrier. For $W<f_c$ only the carrier turns.'),
 aside='Extra example, part 2.')

tryit(S, 'Try it: the Hilbert transform',
 r'<p><b>Shows:</b> a tone, a square wave, a pulse or a sinc, with its Hilbert transform, and readouts of the energy ratio and of $\int x\hat{x}$.</p><p><b>Change:</b> the signal; once or twice; the highest odd harmonic $N$ of the square wave, $1$ to $15$.</p><p><b>Predict, then check:</b> twice gives $-x$; the readouts compare $x$ with its first transform: the energy ratio stays $1$ and $\int x\hat{x}$ stays $0$. The pulse gives $\hat{x}=\frac1\pi\ln\big|\frac{t+1/2}{t-1/2}\big|$, which grows without bound at the edges.</p>',
 [('hil-fft', r'Two tones through $-j\operatorname{sgn}(f)$ by the FFT', r'matches $\sin(2\pi5t)+0.5\sin(2\pi40t)$; energy ratio $1.0000$; sum of $x\hat{x}$ $0.0000$'),
  ('hil-sinc', 'Example 2.12 by the FFT', r'$\hat{x}=0$, $1.9099$, $1.9099$, $0.4124$ at $t=0$, $0.125$, $0.25$, $0.4$ s, as the closed form'),
  ('hil-envelope', r'$|x+j\hat{x}|$ for $(1+0.5\cos2\pi5t)\cos2\pi100t$', r'$1.5$, $1.0$, $0.5$ at $t=0$, $0.05$, $0.1$ s: equal to $1+0.5\cos(2\pi5t)$')],
 aside='Laboratory and code page of Section 2.6. The interactive figure and the programs are on the course site.')
