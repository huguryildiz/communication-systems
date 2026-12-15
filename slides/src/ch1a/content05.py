# Section 1.3 (second part): the thirteen properties of the transform, each derived, each with a figure
part(5)
S = '1.3 · Fourier transform'

PROPS = [
 ('1', 'Linearity', '$ax_1(t)+bx_2(t)\\leftrightarrow aX_1(f)+bX_2(f)$'),
 ('2', 'Time scaling', '$x(at)\\leftrightarrow\\frac{1}{|a|}X\\big(\\frac fa\\big)$, $a\\neq0$'),
 ('3', '<b>Duality</b>', '$X(t)\\leftrightarrow x(-f)$'),
 ('4', '<b>Time shift</b>', '$x(t-t_0)\\leftrightarrow X(f)\\,e^{-j2\\pi ft_0}$'),
 ('5', '<b>Frequency shift</b>', '$e^{j2\\pi f_ct}x(t)\\leftrightarrow X(f-f_c)$'),
 ('6', 'Area under $x$', '$\\int_{-\\infty}^{\\infty}x(t)\\,\\mathrm{d}t=X(0)$'),
 ('7', 'Area under $X$', '$x(0)=\\int_{-\\infty}^{\\infty}X(f)\\,\\mathrm{d}f$'),
 ('8', 'Differentiation', '$\\frac{\\mathrm{d}}{\\mathrm{d}t}x(t)\\leftrightarrow j2\\pi f\\,X(f)$'),
 ('9', 'Integration', '$\\int_{-\\infty}^{t}x(\\tau)\\,\\mathrm{d}\\tau\\leftrightarrow\\frac{X(f)}{j2\\pi f}+\\frac{X(0)}{2}\\delta(f)$'),
 ('10', 'Conjugate', '$x^*(t)\\leftrightarrow X^*(-f)$'),
 ('11', '<b>Multiplication</b>', '$x_1(t)\\,x_2(t)\\leftrightarrow X_1(f)*X_2(f)$'),
 ('12', '<b>Convolution</b>', '$x_1(t)*x_2(t)\\leftrightarrow X_1(f)\\,X_2(f)$'),
 ('13', 'Rayleigh', '$\\int_{-\\infty}^{\\infty}|x(t)|^2\\,\\mathrm{d}t=\\int_{-\\infty}^{\\infty}|X(f)|^2\\,\\mathrm{d}f$')]
rows = lambda a, b: ''.join(f'<tr><td>{n}</td><td>{k}</td><td>{v}</td></tr>' for n, k, v in PROPS[a:b])
slide(S, 'Properties of the Fourier transform',
 p('Each line holds for a pair $x(t)\\leftrightarrow X(f)$ whenever both sides exist; Rayleigh needs finite energy. The six in bold are the ones the course uses most. The next slides derive each one and show what it does to a signal and its spectrum.', 'tx sm')
 + cols(f'<table class="tbl2"><tr><th></th><th>Property</th><th>Statement</th></tr>{rows(0, 7)}</table>',
        f'<table class="tbl2"><tr><th></th><th>Property</th><th>Statement</th></tr>{rows(7, 13)}</table>', gap=36, align='start'),
 aside='PS 2.3.2.', sstyle='justify-content:flex-start;padding-top:8px')


def prop(title, left, fid, cap, aside, h=560):
    """A property slide: statement and derivation on the left, a figure of the signal and its spectrum before and after on the right."""
    slide(S, title, cols(left, fig(fid, 780, h, cap), '1fr', '780px', 40), aside=aside)


prop('Linearity',
 p('The transform of a weighted sum is the same weighted sum of the transforms.')
 + eq(r'ax_1(t)+bx_2(t)\;\leftrightarrow\;aX_1(f)+bX_2(f)', size=36)
 + step(1, r'\begin{aligned}\mathcal{F}[ax_1+bx_2]&=\int\big[ax_1(t)+bx_2(t)\big]e^{-j2\pi ft}\,\mathrm{d}t\\&=a\!\int\!x_1e^{-j2\pi ft}\,\mathrm{d}t+b\!\int\!x_2e^{-j2\pi ft}\,\mathrm{d}t\\&=\R{aX_1(f)+bX_2(f)}\end{aligned}', 'The integral of a sum is the sum of the integrals; constants leave the integral. All integrals run over $(-\\infty,\\infty)$.', size=30, mt=4)
 + p('<b>Example.</b> $\\Pi(t)+\\Lambda(t)\\leftrightarrow\\operatorname{sinc}(f)+\\operatorname{sinc}^2(f)$ (the pair $\\Lambda\\leftrightarrow\\operatorname{sinc}^2$ is derived on the Convolution slide). At $f=0.5$: $0.637+0.405=\\R{1.042}$.', 'tx sm f', style='margin-top:12px'),
 'pLin', 'Before: $\\Pi(t)$, $\\Lambda(t)$ and their spectra. After: the sum and the sum of the spectra. $t$ in ms, $f$ in kHz.',
 'PS 2.3.2. Here sinc(x) = sin(πx)/(πx); the pair Λ(t) ↔ sinc²(f) is derived with the convolution property.')

prop('Time scaling',
 eq(r'x(at)\;\leftrightarrow\;\frac{1}{|a|}X\Big(\frac fa\Big),\qquad a\neq0', size=36)
 + step(1, r'\begin{aligned}a>0:\ \int_{-\infty}^{\infty}x(at)\,e^{-j2\pi ft}\,\mathrm{d}t&=\frac1a\int_{-\infty}^{\infty}x(u)\,e^{-j2\pi(f/a)u}\,\mathrm{d}u\\&=\frac1aX\Big(\frac fa\Big)\end{aligned}', 'Substitute $u=at$, $\\mathrm{d}t=\\mathrm{d}u/a$; the limits stay in order.', size=26, mt=4)
 + step(2, r'\begin{aligned}a<0:\ \int_{\infty}^{-\infty}x(u)\,e^{-j2\pi(f/a)u}\,\frac{\mathrm{d}u}{a}&=-\frac1aX\Big(\frac fa\Big)\\&=\R{\frac{1}{|a|}X\Big(\frac fa\Big)}\end{aligned}', 'Now $u$ runs from $+\\infty$ to $-\\infty$; swapping the limits gives a minus sign, and $-a=|a|$.', size=26)
 + p('<b>Example.</b> $\\Pi(t/2)$, $a=\\tfrac12$: $\\R{2\\operatorname{sinc}(2f)}$, twice as tall and half as wide. With $a=-1$: $x(-t)\\leftrightarrow X(-f)$.', 'tx sm f', style='margin-top:10px'),
 'pScale', 'Before: $\\Pi(t)$ and $\\operatorname{sinc}(f)$. After: $\\Pi(t/2)$ and $2\\operatorname{sinc}(2f)$, with zeros every $0.5$ kHz. $t$ in ms, $f$ in kHz.',
 'PS 2.3.2. Here sinc(x) = sin(πx)/(πx).')

prop('Time shift',
 p('A delay keeps $|X(f)|$ and adds the phase $-2\\pi ft_0$, a straight line in $f$.')
 + eq(r'x(t-t_0)\;\leftrightarrow\;X(f)\,e^{-j2\pi ft_0}', size=36)
 + step(1, r'\begin{aligned}\mathcal{F}[x(t-t_0)]&=\int_{-\infty}^{\infty}x(t-t_0)\,e^{-j2\pi ft}\,\mathrm{d}t\\&=\int_{-\infty}^{\infty}x(u)\,e^{-j2\pi f(u+t_0)}\,\mathrm{d}u\\&=\R{e^{-j2\pi ft_0}X(f)}\end{aligned}', 'Substitute $u=t-t_0$: the limits stay $\\pm\\infty$ and $\\mathrm{d}t=\\mathrm{d}u$. The factor $e^{-j2\\pi ft_0}$ leaves the integral.', size=29, mt=4)
 + p('<b>Example.</b> $\\Pi(t)$, $t$ in ms, delayed by $t_0=0.25$ ms. At $f=0.5$ kHz the added phase is $-2\\pi(0.5)(0.25)=-\\pi/4=\\R{-45^\\circ}$. The magnitude does not change: $|e^{-j2\\pi ft_0}|=1$.', 'tx sm f', style='margin-top:10px'),
 'pShift', 'Before and after: $\\Pi(t)$ and $\\Pi(t-0.25)$. The magnitude is the same; the phase after the delay falls by $90^\\circ$ per kHz, with jumps of $180^\\circ$ where the sinc changes sign.',
 'PS 2.3.2.')

prop('Frequency shift',
 p('Multiplying by a complex exponential moves the whole spectrum by $f_c$.')
 + eq(r'e^{j2\pi f_ct}x(t)\;\leftrightarrow\;X(f-f_c)', size=36)
 + step(1, r'\begin{aligned}\mathcal{F}[e^{j2\pi f_ct}x(t)]&=\int_{-\infty}^{\infty}x(t)\,e^{j2\pi f_ct}\,e^{-j2\pi ft}\,\mathrm{d}t\\&=\int_{-\infty}^{\infty}x(t)\,e^{-j2\pi(f-f_c)t}\,\mathrm{d}t=\R{X(f-f_c)}\end{aligned}', 'Join the two exponentials. The last integral is the definition with $f-f_c$ in place of $f$.', size=30, mt=4)
 + p('<b>Example.</b> $e^{j2\\pi4t}\\,\\Pi(t)$, $t$ in ms, has $\\operatorname{sinc}(f-4)$: the same shape centred at $\\R{4}$ kHz. A real carrier $\\cos(2\\pi f_ct)$ holds both $e^{\\pm j2\\pi f_ct}$, so by linearity and this shift it makes two copies (see also property 11).', 'tx sm f', style='margin-top:10px'),
 'pFshift', 'Before: $\\Pi(t)$ and $|\\operatorname{sinc}(f)|$. After: the real part $\\Pi(t)\\cos(2\\pi4t)$ of $e^{j2\\pi4t}\\Pi(t)$ (the magnitude is still $\\Pi(t)$, dashed), and $|\\operatorname{sinc}(f-4)|$.',
 'PS 2.3.2. Here sinc(x) = sin(πx)/(πx).')

prop('Duality',
 p('A pair read backwards is again a pair, with $f$ reversed. Write the inverse transform with $u$ as the variable of integration, and put $t=-f$.')
 + eq(r'X(t)\;\leftrightarrow\;x(-f)', size=36)
 + step(1, r'\begin{aligned}x(t)&=\int_{-\infty}^{\infty}X(u)\,e^{j2\pi ut}\,\mathrm{d}u\\ x(-f)&=\int_{-\infty}^{\infty}X(u)\,e^{-j2\pi fu}\,\mathrm{d}u\end{aligned}', 'The inverse transform, evaluated at $t=-f$.', size=29, mt=4)
 + step(2, r'x(-f)=\R{\mathcal{F}[X(t)]}', 'The integral is the transform of the function $X$, used as a signal of time.', size=32)
 + p('<b>Example.</b> $\\Pi(t)\\leftrightarrow\\operatorname{sinc}(f)$ gives $\\operatorname{sinc}(t)\\leftrightarrow\\Pi(-f)=\\R{\\Pi(f)}$, since $\\Pi$ is even. And $\\delta(t)\\leftrightarrow1$ (by sifting) gives $1\\leftrightarrow\\delta(f)$.', 'tx sm f', style='margin-top:10px'),
 'pDual', 'Before: $\\Pi(t)\\leftrightarrow\\operatorname{sinc}(f)$. After, read backwards: $\\operatorname{sinc}(t)\\leftrightarrow\\Pi(f)$. Time and frequency swap their shapes.',
 'PS 2.3.2. Here sinc(x) = sin(πx)/(πx).')

prop('The two area properties',
 p('The value of a transform at zero is an area, and so is the value of the signal at zero.')
 + eq(r'X(0)=\int_{-\infty}^{\infty}x(t)\,\mathrm{d}t,\qquad x(0)=\int_{-\infty}^{\infty}X(f)\,\mathrm{d}f', size=34)
 + step(1, r'X(0)=\int_{-\infty}^{\infty}x(t)\,e^{-j2\pi\cdot0\cdot t}\,\mathrm{d}t=\int_{-\infty}^{\infty}x(t)\,\mathrm{d}t', 'Put $f=0$ in the definition: $e^0=1$.', size=30, mt=4)
 + step(2, r'x(0)=\int_{-\infty}^{\infty}X(f)\,e^{j2\pi f\cdot0}\,\mathrm{d}f=\int_{-\infty}^{\infty}X(f)\,\mathrm{d}f', 'Put $t=0$ in the inverse transform ($x$ continuous at $0$).', size=30)
 + p('<b>Example.</b> $x(t)=2\\,\\Pi(t)$, $t$ in ms: $X(0)=\\R{2}$ ms, the area of the pulse. And $\\int2\\operatorname{sinc}(f)\\,\\mathrm{d}f=x(0)=\\R{2}$: the sinc has area $1$.', 'tx sm f', style='margin-top:10px'),
 'pArea', 'Top: $x(t)=2\\Pi(t)$; its area (shaded) is $X(0)=2$. Bottom: $X(f)=2\\operatorname{sinc}(f)$; its net area is $x(0)=2$.',
 'PS 2.3.2. Here sinc(x) = sin(πx)/(πx).', h=540)

prop('Conjugate',
 p('Conjugating a signal conjugates its spectrum and reflects it about $f=0$.')
 + eq(r'x^*(t)\;\leftrightarrow\;X^*(-f)', size=36)
 + step(1, r'\begin{aligned}\mathcal{F}[x^*(t)]&=\int_{-\infty}^{\infty}x^*(t)\,e^{-j2\pi ft}\,\mathrm{d}t\\&=\Big[\int_{-\infty}^{\infty}x(t)\,e^{-j2\pi(-f)t}\,\mathrm{d}t\Big]^*=\R{X^*(-f)}\end{aligned}', 'Conjugate the whole integrand: $(e^{-j2\\pi ft})^*=e^{-j2\\pi(-f)t}$.', size=27, mt=4)
 + step(2, r'x\ \text{real}:\ x^*=x\ \Rightarrow\ \R{X(-f)=X^*(f)}', 'This is the symmetry of a real signal: even magnitude, odd phase.', size=29)
 + p('<b>Example.</b> $x(t)=e^{j2\\pi2t}\\,\\Pi(t)\\leftrightarrow\\operatorname{sinc}(f-2)$, centred at $+2$. Its conjugate $e^{-j2\\pi2t}\\,\\Pi(t)\\leftrightarrow\\operatorname{sinc}(-f-2)=\\R{\\operatorname{sinc}(f+2)}$, centred at $-2$.', 'tx sm f', style='margin-top:10px'),
 'pConj', 'Before: $e^{j2\\pi2t}\\Pi(t)$ (real part solid, imaginary part dashed) and its spectrum at $+2$ kHz. After: the conjugate, whose imaginary part changes sign, with its spectrum at $-2$ kHz.',
 'PS 2.3.2. Here sinc(x) = sin(πx)/(πx).')

prop('Differentiation',
 p('Differentiating a signal multiplies its spectrum by $j2\\pi f$: high frequencies grow, and the value at $f=0$ goes to zero when $X(0)$ is finite.')
 + eq(r'\frac{\mathrm{d}}{\mathrm{d}t}x(t)\;\leftrightarrow\;j2\pi f\,X(f)', size=36)
 + step(1, r'\frac{\mathrm{d}}{\mathrm{d}t}x(t)=\frac{\mathrm{d}}{\mathrm{d}t}\int_{-\infty}^{\infty}X(f)\,e^{j2\pi ft}\,\mathrm{d}f=\int_{-\infty}^{\infty}\R{j2\pi f\,X(f)}\,e^{j2\pi ft}\,\mathrm{d}f', 'Differentiate the inverse transform; only $e^{j2\\pi ft}$ depends on $t$. The integrand holds the new transform.', size=27, mt=4)
 + p('<b>Example.</b> $\\frac{\\mathrm{d}}{\\mathrm{d}t}\\Lambda(t)=\\Pi(t+\\tfrac12)-\\Pi(t-\\tfrac12)$, except at $t=0,\\pm1$. By the time shift its transform is $\\operatorname{sinc}(f)\\big(e^{j\\pi f}-e^{-j\\pi f}\\big)=2j\\sin(\\pi f)\\operatorname{sinc}(f)=\\R{j2\\pi f\\operatorname{sinc}^2(f)}$, as the property says with $\\Lambda\\leftrightarrow\\operatorname{sinc}^2$ (Convolution slide).', 'tx sm f', style='margin-top:10px')
 + p('In the same way, differentiating the definition in $f$ gives $t\\,x(t)\\leftrightarrow\\frac{j}{2\\pi}\\frac{\\mathrm{d}}{\\mathrm{d}f}X(f)$.', 'tx sm f'),
 'pDiff', 'Before: $\\Lambda(t)$ and $\\operatorname{sinc}^2(f)$. After: its derivative, two pulses of height $\\pm1$, and $|2\\pi f|\\operatorname{sinc}^2(f)$, which is zero at $f=0$.',
 'PS 2.3.2. Here sinc(x) = sin(πx)/(πx); 2j sin(πf) sinc(f) = j2πf sinc²(f) because sinc(f) = sin(πf)/(πf).')

prop('Convolution',
 eq(r'x_1(t)*x_2(t)\;\leftrightarrow\;X_1(f)\,X_2(f)', size=36)
 + step(1, r'\begin{aligned}\mathcal{F}[x_1*x_2]&=\int_{-\infty}^{\infty}\Big[\int_{-\infty}^{\infty}x_1(\tau)\,x_2(t-\tau)\,\mathrm{d}\tau\Big]e^{-j2\pi ft}\,\mathrm{d}t\\&=\int_{-\infty}^{\infty}x_1(\tau)\Big[\int_{-\infty}^{\infty}x_2(t-\tau)\,e^{-j2\pi ft}\,\mathrm{d}t\Big]\mathrm{d}\tau\end{aligned}', 'Put the convolution integral into the definition and swap the order of integration.', size=26, mt=2)
 + step(2, r'\begin{aligned}&=\int_{-\infty}^{\infty}x_1(\tau)\,e^{-j2\pi f\tau}X_2(f)\,\mathrm{d}\tau\\&=X_2(f)\int_{-\infty}^{\infty}x_1(\tau)\,e^{-j2\pi f\tau}\,\mathrm{d}\tau=\R{X_1(f)\,X_2(f)}\end{aligned}', 'The inner integral is the transform of $x_2$ delayed by $\\tau$: $e^{-j2\\pi f\\tau}X_2(f)$ by the time shift.', size=26)
 + p('<b>Example.</b> $\\Pi*\\Pi$: the overlap of $\\Pi(\\tau)$ and $\\Pi(t-\\tau)$ has length $1-|t|$ for $|t|\\le1$, so $\\Pi*\\Pi=\\Lambda$. Hence $\\R{\\Lambda(t)\\leftrightarrow\\operatorname{sinc}^2(f)}$; at $f=0.5$ it is $(2/\\pi)^2=0.405$.', 'tx sm f', style='margin-top:8px'),
 'pConv', 'Before: $\\Pi(t)$ and $\\operatorname{sinc}(f)$. After: $\\Pi*\\Pi=\\Lambda(t)$ and $\\operatorname{sinc}^2(f)$. Convolving the pulses squares the spectrum.',
 'PS 2.3.2 and PS 2.3.4. Here sinc(x) = sin(πx)/(πx).')

slide(S, 'An LTI system in frequency',
 cols(p('An LTI system is a convolution with $h(t)$. By the convolution property it is a product in frequency.')
      + eq(r'y(t)=x(t)*h(t)\quad\Longrightarrow\quad Y(f)=X(f)\,H(f)', 'filtering is multiplication by $H(f)$, the transform of $h(t)$', size=36)
      + p('A frequency where $H(f)=0$ is missing from the output. This is why filters are described in frequency (Section 1.4).')
      + p('<b>Example.</b> $X(f)$ fills $|f|<1$ kHz and $H(f)=\\Pi(f/1000)$, $f$ in Hz. $\\Pi(f/1000)$ is zero for $|f|>500$ Hz, so $Y(f)=X(f)H(f)$ fills $\\R{|f|<500\\ \\text{Hz}}$.', 'tx sm f')
      + box('Same result, two domains', '<p>In time: a convolution integral for every $t$. In frequency: one product for every $f$. The second is usually easier.</p>', 'green', f=True),
      fig('ltiF', 780, 560, 'Before: a $1$ ms pulse and its spectrum, with an ideal lowpass $H(f)$ of cutoff $1.5$ kHz (dashed, gain $1$, drawn to fit). After: $Y(f)=X(f)H(f)$ and the output $y(t)$, its corners rounded.'),
      '1fr', '780px', 40),
 aside='PS 2.3.4. Here sinc(x) = sin(πx)/(πx).')

prop('Integration',
 p('Integrating a signal divides its spectrum by $j2\\pi f$, and half its area, $X(0)/2$, becomes an impulse at $f=0$.')
 + step(1, r'\int_{-\infty}^{t}x(\tau)\,\mathrm{d}\tau=\int_{-\infty}^{\infty}x(\tau)\,u_{-1}(t-\tau)\,\mathrm{d}\tau=x(t)*u_{-1}(t)', '$u_{-1}(t-\\tau)=1$ for $\\tau\\le t$ and $0$ after.', size=28, mt=2)
 + step(2, r'u_{-1}(t)=\tfrac12+\tfrac12\operatorname{sgn}(t),\ t\neq0\ \leftrightarrow\ \tfrac12\delta(f)+\frac{1}{j2\pi f}', 'Linearity, $1\\leftrightarrow\\delta(f)$ (duality), and $\\operatorname{sgn}(t)\\leftrightarrow1/(j\\pi f)$ (Example 1.5).', size=28)
 + step(3, r'X(f)\Big[\tfrac12\delta(f)+\frac{1}{j2\pi f}\Big]=\R{\frac{X(f)}{j2\pi f}+\frac{X(0)}{2}\delta(f)}', 'Convolution property; then $X(f)\\,\\delta(f)=X(0)\\,\\delta(f)$, since the impulse is zero for $f\\neq0$.', size=28)
 + p('<b>Example.</b> $\\int_{-\\infty}^t\\Pi(\\tau)\\,\\mathrm{d}\\tau$ has $\\frac{\\operatorname{sinc}(f)}{j2\\pi f}+\\R{\\tfrac12\\delta(f)}$: the final value $1$ of the ramp is $X(0)=1$.', 'tx sm f', style='margin-top:6px'),
 'pInt', 'Before: $\\Pi(t)$ and $|\\operatorname{sinc}(f)|$. After: its running integral, a ramp from $0$ to $1$, and $|\\operatorname{sinc}(f)/(2\\pi f)|$ with an impulse of weight $\\tfrac12$ at $f=0$.',
 'PS 2.3.2. The pair of the step is listed again in the table of pairs.')

prop('Multiplication',
 p('Multiplication in time is convolution in frequency. Write $x_2$ as its inverse transform, with $\\nu$ as the frequency variable, and swap the order.')
 + eq(r'x_1(t)\,x_2(t)\;\leftrightarrow\;X_1(f)*X_2(f)', size=34)
 + step(1, r'\begin{aligned}\mathcal{F}[x_1x_2]&=\int x_1(t)\Big[\int X_2(\nu)\,e^{j2\pi\nu t}\,\mathrm{d}\nu\Big]e^{-j2\pi ft}\,\mathrm{d}t\\&=\int X_2(\nu)\Big[\int x_1(t)\,e^{-j2\pi(f-\nu)t}\,\mathrm{d}t\Big]\mathrm{d}\nu\\&=\int X_2(\nu)\,X_1(f-\nu)\,\mathrm{d}\nu\end{aligned}', 'All integrals run over $(-\\infty,\\infty)$. The inner integral is the definition of $X_1$ at $f-\\nu$; the result is $X_1*X_2$.', size=25, mt=2)
 + step(2, r'\begin{aligned}x(t)\cos(2\pi f_ct)&\leftrightarrow X(f)*\big[\tfrac12\delta(f-f_c)+\tfrac12\delta(f+f_c)\big]\\&=\R{\tfrac12X(f-f_c)+\tfrac12X(f+f_c)}\end{aligned}', 'By $1\\leftrightarrow\\delta(f)$ and the frequency shift, a cosine transforms to two impulses of weight $\\tfrac12$; convolving with $\\delta(f-f_c)$ moves $X(f)$ to $f_c$. This is the modulation property of Chapter 2.', size=25),
 'pMult', 'Before: $\\Pi(t)$ and $\\operatorname{sinc}(f)$. After: $\\Pi(t)\\cos(2\\pi5t)$ and two half-height copies at $\\pm5$ kHz. $t$ in ms, $f$ in kHz.',
 'PS 2.3.2. Here sinc(x) = sin(πx)/(πx).')

prop("Rayleigh's theorem",
 p('For a signal of finite energy, the energy can be read from its spectrum. Section 1.5 builds on this.')
 + eq(r'\int_{-\infty}^{\infty}|x(t)|^2\,\mathrm{d}t=\int_{-\infty}^{\infty}|X(f)|^2\,\mathrm{d}f', size=34)
 + step(1, r'\int_{-\infty}^{\infty}x(t)\,x^*(t)\,\mathrm{d}t=\int_{-\infty}^{\infty}x(t)\Big[\int_{-\infty}^{\infty}X^*(f)\,e^{-j2\pi ft}\,\mathrm{d}f\Big]\mathrm{d}t', 'Write $|x|^2=x\\,x^*$, and $x^*$ as the conjugate of the inverse transform.', size=28, mt=4)
 + step(2, r'\begin{aligned}&=\int_{-\infty}^{\infty}X^*(f)\Big[\int_{-\infty}^{\infty}x(t)\,e^{-j2\pi ft}\,\mathrm{d}t\Big]\mathrm{d}f\\&=\int_{-\infty}^{\infty}X^*(f)\,X(f)\,\mathrm{d}f=\R{\int_{-\infty}^{\infty}|X(f)|^2\,\mathrm{d}f}\end{aligned}', 'Swap the order: the inner integral is $X(f)$.', size=27)
 + p('<b>Example.</b> $\\Pi(t)$ has $\\int\\Pi^2\\,\\mathrm{d}t=1$. So $\\int_{-\\infty}^{\\infty}\\operatorname{sinc}^2(f)\\,\\mathrm{d}f=\\R{1}$, an integral that is hard to do directly.', 'tx sm f', style='margin-top:10px'),
 'pRay', 'Top: $|\\Pi(t)|^2$, area $1$. Bottom: $|X(f)|^2=\\operatorname{sinc}^2(f)$, also area $1$.',
 'PS 2.3.2. Here sinc(x) = sin(πx)/(πx).', h=540)
