# Section 1.3 (first part): the transform, magnitude and phase, Examples 1.3 to 1.5
part(4)
S = '1.3 · Fourier transform'
opener('1.3', 'Fourier transform', 'The spectrum of a signal that does not repeat, its properties, its pairs, and the transform of a periodic signal.', ['PS 2.3.1', 'PS 2.3.2', 'PS 2.3.3', 'PS 2.3.4'])

slide(S, 'The Fourier transform',
 cols(p('A pulse of finite energy is not limited to harmonics. Its spectrum is a curve, not a set of lines.')
      + p('The <b>Fourier transform</b> $X(f)$ gives that curve. The pair is written $x(t)\\leftrightarrow X(f)$.')
      + eq(r'X(f)=\int_{-\infty}^{\infty}x(t)\,e^{-j2\pi ft}\,\mathrm{d}t', 'the transform: how much of each frequency $f$', size=38)
      + eq(r'x(t)=\int_{-\infty}^{\infty}X(f)\,e^{j2\pi ft}\,\mathrm{d}f', 'the inverse transform: build $x(t)$ from its frequencies', size=38)
      + p('With $\\omega=2\\pi f$ this is the transform in $\\omega$, written in hertz. Since $\\mathrm{d}\\omega=2\\pi\\,\\mathrm{d}f$, the inverse in $f$ has no factor $1/2\\pi$.', 'tx sm'),
      fig('ftLines', 760, 500, 'Pulses of $1$ ms repeated every $T_0$: the lines $T_0x_n$ sit at $nf_0$ on one curve (dashed). Top: $T_0=2$ ms. Bottom: $T_0=8$ ms.')
      + p('<b>Example.</b> With $T_0=8$ ms the lines are $f_0=1/(8\\ \\text{ms})=125$ Hz apart.', 'tx sm f', style='margin-top:8px'),
      '1fr', '760px', 44),
 aside='PS 2.3.1.')

slide(S, 'From the series to the transform (derivation)',
 p('Let $x(t)$ be zero outside a finite interval. Choose $T_0$ so that the interval lies inside $[-T_0/2,T_0/2]$, and repeat $x(t)$ every $T_0$ to get $x_{T_0}(t)$.')
 + step(1, r'\begin{aligned}T_0\,x_n&=\int_{-T_0/2}^{T_0/2}x(t)\,e^{-j2\pi nf_0t}\,\mathrm{d}t=\int_{-\infty}^{\infty}x(t)\,e^{-j2\pi nf_0t}\,\mathrm{d}t=\R{X(nf_0)}\end{aligned}',
        'On one period $x_{T_0}=x$, and $x$ is zero outside it. So the limits may run to $\\pm\\infty$: the integral is the transform at $f=nf_0$.', size=34, mt=6)
 + step(2, r'\begin{aligned}x_{T_0}(t)&=\sum_{n}x_n\,e^{j2\pi nf_0t}=\sum_{n}X(nf_0)\,e^{j2\pi nf_0t}\,f_0\ \longrightarrow\ \R{\int_{-\infty}^{\infty}X(f)\,e^{j2\pi ft}\,\mathrm{d}f}\end{aligned}',
        'By Step 1, $x_n=X(nf_0)/T_0=X(nf_0)\\,f_0$. As $T_0\\to\\infty$: $f_0$ becomes $\\mathrm{d}f$, $nf_0$ becomes $f$, the sum becomes an integral, and $x_{T_0}(t)$ becomes $x(t)$.', size=34)
 + cols(box('Reading the result', '<p>The series coefficient of the repeated signal is a sample of the transform: $x_n=X(nf_0)/T_0$. The transform is the envelope of the lines, scaled by $T_0$.</p>', 'green', f=True),
        box('Example', '<p>$1$ ms pulses repeated every $T_0=4$ ms: $T_0x_n=\\operatorname{sinc}(n/4)$ ms, the samples of $X(f)=T\\operatorname{sinc}(fT)$, $T=1$ ms, at $f=n\\cdot250$ Hz.</p>', f=True), gap=40, align='start'),
 aside='PS 2.3.1. Here sinc(x) = sin(πx)/(πx).')

slide(S, 'Magnitude and phase',
 cols(p('A transform is complex, so it is read as a <b>magnitude</b> and a <b>phase</b>: $X(f)=|X(f)|\\,e^{j\\angle X(f)}$.')
      + p('For a real $x(t)$, change $f$ to $-f$ in the definition.')
      + step(1, r'\begin{aligned}X(-f)&=\int_{-\infty}^{\infty}x(t)\,e^{j2\pi ft}\,\mathrm{d}t\\&=\Big[\int_{-\infty}^{\infty}x(t)\,e^{-j2\pi ft}\,\mathrm{d}t\Big]^*=\R{X^*(f)}\end{aligned}', 'The conjugate of a real $x(t)$ is $x(t)$ itself, so only the exponential changes sign.', size=32, mt=4)
      + step(2, r'|X(-f)|=|X(f)|,\qquad\angle X(-f)=-\angle X(f)', 'A number and its conjugate have the same magnitude and opposite angles.', size=34)
      + p('So for a real signal the magnitude is <b>even</b> and the phase is <b>odd</b>. A two-sided plot shows both halves.', 'tx sm'),
      fig('magPh', 740, 440, 'The magnitude (top, even) and phase (bottom, odd) of the transform of $e^{-2t}u_{-1}(t)$, $t$ in s.')
      + p('<b>Example.</b> A pulse of height $3$ V and width $2$ ms has $X(0)=\\int x(t)\\,\\mathrm{d}t$, its area: $3\\times2=\\R{6}$ V·ms.', 'tx sm f', style='margin-top:10px'),
      '1fr', '740px', 44),
 aside='PS 2.3.1. The area property X(0) = ∫x(t)dt follows from the definition at f = 0.')

RG = '$x(t)=A\\,\\Pi(t/T)$ with $A=2$ and $T=1$ ms.'
RF = [('(a)', 'Find $X(f)$ and sketch it.'), ('(b)', 'Find its first zero for $f>0$.')]
example(S, 'Example 1.3: the transform of a pulse', 'Example 1.3 · part 1 of 2', 'EXAMPLE 1.3', RG, RF, [0],
 sol('SOLUTION (a): THE INTEGRAL')
 + p('<b>Method.</b> Use the definition. The pulse is zero for $|t|>T/2$, so the integral runs over the pulse alone.', 'tx sm', style='margin:0 0 4px')
 + step(1, r'X(f)=\int_{-T/2}^{T/2}A\,e^{-j2\pi ft}\,\mathrm{d}t=A\left[\frac{e^{-j2\pi ft}}{-j2\pi f}\right]_{-T/2}^{T/2}', 'The limits shrink to the pulse; the antiderivative of $e^{ct}$ is $e^{ct}/c$, for $f\\neq0$. At $f=0$ the integral is the area $AT$.', mt=4, size=31)
 + step(2, r'\begin{aligned}X(f)&=A\,\frac{e^{-j\pi fT}-e^{j\pi fT}}{-j2\pi f}=A\,\frac{-2j\sin(\pi fT)}{-j2\pi f}=\R{A\,\frac{\sin(\pi fT)}{\pi f}}\end{aligned}', 'Put in the limits. Use $e^{-j\\theta}-e^{j\\theta}=-2j\\sin\\theta$ with $\\theta=\\pi fT$.', size=31),
 below=fig('exRectK', 600, 215, 'The axes for $X(f)$, $f$ in kHz.'),
 aside='Example 1.3, part 1.')

example(S, 'Example 1.3: the transform of a pulse', 'Example 1.3 · part 2 of 2', 'EXAMPLE 1.3', RG, RF, [0, 1],
 sol('SOLUTION AND CHECK')
 + step(3, r'X(f)=AT\,\frac{\sin(\pi fT)}{\pi fT}=\R{AT\operatorname{sinc}(fT)}', 'Multiply top and bottom by $T$. Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.', mt=0, size=31)
 + step(4, r'\begin{aligned}X(0)&=AT\operatorname{sinc}(0)=AT=\R{2\ \text{ms}}\\X(f)&=0\ \ \text{at}\ \ f=\tfrac{k}{T}=k\ \text{kHz},\ k\neq0\ \Rightarrow\ \text{first zero }\R{1\ \text{kHz}}\end{aligned}', "$\\operatorname{sinc}(0)=1$ by L'Hôpital's rule. $\\sin(\\pi fT)=0$ where $fT$ is a nonzero integer.", size=31)
 + p('<b>Check.</b> $X(0)=\\int x(t)\\,\\mathrm{d}t$ is the area of the pulse, $A\\times T=2\\times1=2$ ms.', 'tx sm', style='margin-top:8px')
 + err('Use $\\sin(\\pi fT)/(\\pi f)$, not $\\sin(fT)/f$. Losing the $\\pi$ puts the zeros at $k\\pi/T$ instead of $k/T$.'),
 below=fig('exRect', 600, 215, '$X(f)=2\\operatorname{sinc}(fT)$ ms: height $2$ ms, zeros every $1$ kHz.'),
 aside='Example 1.3, part 2. sinc(x) = sin(πx)/(πx).')

EG = '$x(t)=e^{-at}u_{-1}(t)$ with $a=2\\ \\text{s}^{-1}$.'
EF = [('(a)', 'Find $X(f)$.'), ('(b)', 'Find $|X(f)|$, $\\angle X(f)$ and $|X(0)|$.')]
example(S, 'Example 1.4: a decaying exponential', 'Example 1.4 · part 1 of 2', 'EXAMPLE 1.4', EG, EF, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Use the definition. The step cuts the integral at $t=0$, and the two exponentials combine into one.', 'tx sm', style='margin:0 0 4px')
 + step(1, r'X(f)=\int_{-\infty}^{\infty}e^{-at}u_{-1}(t)\,e^{-j2\pi ft}\,\mathrm{d}t=\int_{0}^{\infty}e^{-(a+j2\pi f)t}\,\mathrm{d}t', 'The step is $0$ for $t<0$ and $1$ after.', mt=4, size=31)
 + step(2, r'X(f)=\left[\frac{e^{-(a+j2\pi f)t}}{-(a+j2\pi f)}\right]_{0}^{\infty}=\frac{0-1}{-(a+j2\pi f)}=\R{\frac{1}{a+j2\pi f}}', 'At the upper limit $|e^{-(a+j2\\pi f)t}|=e^{-at}\\to0$, because $a>0$.', size=31)
 + err('Keep the step and integrate from $0$, not from $-\\infty$. Without the step, $e^{-at}$ grows without bound for $t<0$ and the integral does not exist.'),
 below=fig('exExpH', 600, 260, 'Magnitude and phase for $a=2\\ \\text{s}^{-1}$. Dotted: $|X(0)|/\\sqrt2$ and $-45^\\circ$.'),
 aside='Example 1.4, part 1.')

example(S, 'Example 1.4: a decaying exponential', 'Example 1.4 · part 2 of 2', 'EXAMPLE 1.4', EG, EF, [1],
 sol('SOLUTION (b) AND CHECK')
 + step(3, r'|X(f)|=\frac{1}{|a+j2\pi f|}=\R{\frac{1}{\sqrt{a^2+4\pi^2f^2}}}', 'The magnitude of a quotient is the quotient of the magnitudes.', mt=0, size=31)
 + step(4, r'\angle X(f)=\angle1-\angle(a+j2\pi f)=\R{-\tan^{-1}\!\frac{2\pi f}{a}}', 'The angle of a quotient is the difference of the angles; $a+j2\\pi f$ has a positive real part.', size=31)
 + step(5, r'|X(0)|=\frac1a=\R{0.5\ \text{s}}', 'The area under $e^{-2t}$ for $t\\ge0$.', size=31),
 below=p('<b>Check.</b> At $f=a/(2\\pi)=0.318$ Hz: $|X|=1/\\sqrt{a^2+a^2}=|X(0)|/\\sqrt2$ and $\\angle X=-\\tan^{-1}1=-45^\\circ$. The phase is odd in $f$, as for every real signal.', 'tx sm', style='margin-top:10px'),
 aside='Example 1.4, part 2.')

SG = '$x(t)=\\operatorname{sgn}(t)$. Its definition integral does not converge.'
SF = [('(a)', 'Find $X(f)$ as a limit.'), ('(b)', 'Find its magnitude and phase, and $\\angle X(f)$ at $f=2$ Hz.')]
example(S, 'Example 1.5: the sign function', 'Example 1.5 · part 1 of 2', 'EXAMPLE 1.5', SG, SF, [0],
 sol('SOLUTION (a): TWO EXPONENTIALS')
 + p('<b>Method.</b> Write $\\operatorname{sgn}(t)$ as a limit of two decaying exponentials, transform each, then take the limit.', 'tx sm', style='margin:0 0 4px')
 + step(1, r'\operatorname{sgn}(t)=\lim_{a\to0}\big[e^{-at}u_{-1}(t)-e^{at}u_{-1}(-t)\big]', 'For $a>0$ both terms have finite area. As $a\\to0$ they tend to $+1$ for $t>0$ and $-1$ for $t<0$.', mt=4, size=31)
 + step(2, r'\int_{-\infty}^{0}e^{at}e^{-j2\pi ft}\,\mathrm{d}t=\left[\frac{e^{(a-j2\pi f)t}}{a-j2\pi f}\right]_{-\infty}^{0}=\R{\frac{1}{a-j2\pi f}}', 'The first term has the transform $1/(a+j2\\pi f)$ of Example 1.4. For the second, $e^{at}\\to0$ as $t\\to-\\infty$.', size=31),
 below=fig('sgnLim', 600, 215, '$e^{-at}u_{-1}(t)-e^{at}u_{-1}(-t)$ for $a=1$ and $a=0.2$ (violet), and $\\operatorname{sgn}(t)$.'),
 aside='Example 1.5, part 1.')

example(S, 'Example 1.5: the sign function', 'Example 1.5 · part 2 of 2', 'EXAMPLE 1.5', SG, SF, [0, 1],
 sol('SOLUTION AND CHECK')
 + step(3, r'\begin{aligned}X(f)&=\lim_{a\to0}\left[\frac{1}{a+j2\pi f}-\frac{1}{a-j2\pi f}\right]=\lim_{a\to0}\frac{-j4\pi f}{a^2+4\pi^2f^2}=\R{\frac{1}{j\pi f}}\end{aligned}', 'Common denominator $a^2+4\\pi^2f^2$; then set $a=0$, for $f\\neq0$.', mt=0, size=29)
 + step(4, r'|X(f)|=\frac{1}{\pi|f|},\qquad\angle X(f)=\begin{cases}-90^\circ,&f>0\\+90^\circ,&f<0\end{cases}', '$X(f)=-j/(\\pi f)$ is imaginary: negative for $f>0$, positive for $f<0$. So $\\angle X(2)=\\R{-90^\\circ}$.', size=30)
 + p('<b>Check.</b> $X(-f)=X^*(f)$, as for every real signal; $|X(2)|=1/(2\\pi)$.', 'tx sm', style='margin-top:6px')
 + err('Use a limit of exponentials for $\\operatorname{sgn}(t)$, not the definition directly: that integral does not converge.'),
 below=fig('exSgnIm', 600, 230, '$X(f)=-j/(\\pi f)$ is imaginary. Its imaginary part is negative for $f>0$.'),
 aside='Example 1.5, part 2.')
