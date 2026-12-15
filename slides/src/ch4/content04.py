# Section 4.4: LTI systems and the power spectrum
part(4)
S = '4.4 · LTI systems and the power spectrum'
opener('4.4', 'LTI systems and the power spectrum', 'What a filter does to the mean and the autocorrelation of a process, and how power spreads over frequency.', ['PS 5.2.4', 'PS 5.2.5', 'PS 5.2.6'])

slide(S, 'A process through an LTI system',
 cols(p('A receiver filters its input. When the input is a random process, so is the output. Each sample function passes through the filter by convolution.')
      + eq(r'Y(t)=\int_{-\infty}^{\infty}X(s)\,h(t-s)\,\mathrm{d}s', '$h(t)$ is the impulse response of the filter, $H(f)$ its frequency response', size=38)
      + p('Take the mean of both sides. Expectation is linear; we take it inside the integral, where it acts on $X(s)$ only.')
      + step(1, r'm_Y(t)=\int_{-\infty}^{\infty}E[X(s)]\,h(t-s)\,\mathrm{d}s=m_X\int_{-\infty}^{\infty}h(u)\,\mathrm{d}u', 'A WSS input has a constant mean, which leaves the integral. Put $u=t-s$.', mt=4, size=32)
      + step(2, r'm_Y=\R{m_X\,H(0)}', 'The area of $h$ is $H(0)=\\int h(u)\\,e^{-j2\\pi 0u}\\,\\mathrm{d}u$, the gain at zero frequency.', size=36),
      fig('ltiMean', 760, 470, 'A sample function with mean $2$ (cyan) and the filter output (green). The filter has $H(0)=1.5$, so the output settles about $3$.')
      + p('<b>Example.</b> A WSS input with $m_X=2$ V enters a filter with $H(0)=1.5$: $m_Y=2\\times1.5=3$ V.', 'tx sm', style='margin-top:10px'),
      '1fr', '760px', 44, 'start'),
 aside='PS 5.2.4. Exchanging the expectation and the integral is taken as allowed.')

slide(S, 'Input-output cross-correlation',
 cols(p('The cross-correlation of the input and the output shows how the filter ties them together. Put the convolution in for $Y(t_2)$.')
      + step(1, r'\begin{aligned}R_{XY}(t_1,t_2)&=E\Bigl[X(t_1)\int X(s)h(t_2-s)\,\mathrm{d}s\Bigr]\\&=\int E[X(t_1)X(s)]\,h(t_2-s)\,\mathrm{d}s\\&=\int R_X(t_1-s)\,h(t_2-s)\,\mathrm{d}s\end{aligned}', 'The expectation passes inside the integral. The input is WSS, so $E[X(t_1)X(s)]=R_X(t_1-s)$.', mt=4, size=32),
      step(2, r'\begin{aligned}R_{XY}(t_1,t_2)&=\int R_X(\tau+u)\,h(u)\,\mathrm{d}u\\&=\int R_X(\tau-v)\,h(-v)\,\mathrm{d}v\\&=\R{R_X(\tau)*h(-\tau)}\end{aligned}', 'Put $u=t_2-s$; with $\\tau=t_1-t_2$, $t_1-s=\\tau+u$. Then put $v=-u$: a convolution with the reversed response $h(-\\tau)$.', mt=4, size=32)
      + box('Depends on $\\tau$ only', '<p>$R_{XY}$ depends only on $\\tau$. Once the output is shown to be WSS (next slide), input and output are jointly WSS.</p>', 'green')
      + p('<b>Example.</b> A white input with $R_X(\\tau)=\\delta(\\tau)$ gives $R_{XY}(\\tau)=\\delta(\\tau)*h(-\\tau)=h(-\\tau)$. So $R_{XY}$ reads out the impulse response, reversed; in the other order $R_{YX}(\\tau)=h(\\tau)$.', 'tx sm', style='margin-top:14px'),
      '1fr', '1fr', 56, 'start'),
 aside='PS 5.2.4.')

slide(S, 'Autocorrelation of the output',
 cols(p('The output autocorrelation follows in the same way. Expand $Y(t_1)$ only, and keep $Y(t_2)$ as it is.')
      + step(1, r'\begin{aligned}R_Y(t_1,t_2)&=E\Bigl[\int X(s)h(t_1-s)\,\mathrm{d}s\;Y(t_2)\Bigr]\\&=\int R_{XY}(s-t_2)\,h(t_1-s)\,\mathrm{d}s\end{aligned}', 'The previous slide gives $E[X(s)Y(t_2)]=R_{XY}(s-t_2)$, a function of $s-t_2$ only.', mt=4, size=32)
      + step(2, r'\begin{aligned}R_Y(\tau)&=\int R_{XY}(v)\,h(\tau-v)\,\mathrm{d}v=R_{XY}(\tau)*h(\tau)\\&=\R{R_X(\tau)*h(\tau)*h(-\tau)}\end{aligned}', 'Put $v=s-t_2$, so $t_1-s=\\tau-v$: a convolution in $\\tau$. Then put in the cross-correlation.', size=32)
      + box('A WSS input gives a WSS output', '<p>$m_Y=m_XH(0)$ is constant and $R_Y$ depends only on $\\tau$.</p>', 'green'),
      fig('ltiAcf', 720, 420, '$R_X(\\tau)=4\\Lambda(\\tau/T)$ (dashed) and, after a moving average over $T$, the wider and lower $R_Y(\\tau)$ (green). The filter smooths it twice, by $h(\\tau)$ and by $h(-\\tau)$.')
      + p('<b>Example.</b> $R_X(\\tau)=\\delta(\\tau)$ and $h(t)=1$ on $[0,1]$, $0$ elsewhere: $R_Y(\\tau)=h(\\tau)*h(-\\tau)$, and $R_Y(0)=\\int_0^1 1\\cdot1\\,\\mathrm{d}u=1$.', 'tx sm', style='margin-top:10px'),
      '1fr', '720px', 44, 'start'),
 aside='PS 5.2.4.')

slide(S, 'Power spectral density',
 cols(p('The <b>power spectral density</b> (PSD) $S_X(f)$ says how the power of a WSS process is spread over frequency. It is the Fourier transform of the autocorrelation: the <b>Wiener–Khinchin theorem</b>.')
      + eq(r'S_X(f)=\mathcal F[R_X(\tau)]=\int_{-\infty}^{\infty}R_X(\tau)\,e^{-j2\pi f\tau}\,\mathrm{d}\tau', '$R_X(\\tau)$ is real and even, so $S_X(f)$ is real and even. It is never negative.', size=36)
      + p('The power is the autocorrelation at zero. Write $R_X$ as the inverse transform and set $\\tau=0$.')
      + step(1, r'\begin{aligned}R_X(\tau)&=\int_{-\infty}^{\infty}S_X(f)\,e^{j2\pi f\tau}\,\mathrm{d}f\\\R{P_X=R_X(0)}&=\R{\int_{-\infty}^{\infty}S_X(f)\,\mathrm{d}f}\end{aligned}', 'At $\\tau=0$ the exponential is $1$: the area under $S_X(f)$ is the power.', mt=4, size=30)
      + p('In the same way, when $R_X$ is integrable, setting $f=0$ gives $S_X(0)=\\int R_X(\\tau)\\,\\mathrm{d}\\tau$.', 'tx sm'),
      p('The random-phase sinusoid of Example 4.4 has all its power in two lines, at $\\pm60$ Hz.', 'tx sm')
      + step(2, r'\begin{aligned}S_X(f)&=\mathcal F[4.5\cos(2\pi 60\tau)]\\&=2.25\bigl[\delta(f-60)+\delta(f+60)\bigr]\end{aligned}', 'Use $\\mathcal F[\\cos 2\\pi f_0\\tau]=\\tfrac12[\\delta(f-f_0)+\\delta(f+f_0)]$. The weights add to the power $4.5$.', mt=4, size=30)
      + fig('psdLine', 720, 340, 'The PSD of $3\\cos(2\\pi 60t+\\Theta)$: two impulses of weight $\\tfrac94$ at $\\pm60$ Hz.'),
      '1fr', '760px', 40, 'start'),
 aside='PS 5.2.5. Wiener-Khinchin is taken as the definition of the power spectrum; S_X >= 0 is stated without proof.')

slide(S, 'A spread power spectrum',
 cols(p('A process whose correlation dies out spreads its power over a band. Take $R_X(\\tau)=4e^{-2|\\tau|}$. First transform $e^{-a|\\tau|}$ with $a>0$.')
      + step(1, r'\int_{-\infty}^{0}e^{a\tau}e^{-j2\pi f\tau}\,\mathrm{d}\tau+\int_{0}^{\infty}e^{-a\tau}e^{-j2\pi f\tau}\,\mathrm{d}\tau=\frac{1}{a-j2\pi f}+\frac{1}{a+j2\pi f}', 'Split the integral at $\\tau=0$. Each half is the integral of a decaying exponential.', mt=4, size=28)
      + step(2, r'\mathcal F\bigl[e^{-a|\tau|}\bigr]=\frac{(a+j2\pi f)+(a-j2\pi f)}{a^2+4\pi^2f^2}=\frac{2a}{a^2+4\pi^2f^2}', 'Put the two fractions over the common denominator $(a-j2\\pi f)(a+j2\\pi f)$.', size=30)
      + step(3, r'S_X(f)=4\cdot\frac{2\cdot2}{4+4\pi^2f^2}=\R{\frac{16}{4+4\pi^2f^2}}', 'Put $a=2$ and multiply by $4$.', size=32)
      + p('<b>Check.</b> $S_X(0)=16/4=4=\\int R_X\\,\\mathrm{d}\\tau=4\\cdot\\tfrac{2}{2}$, and the area under $S_X$ is $R_X(0)=4$.', 'tx sm', style='margin-top:10px'),
      fig('psdLor', 720, 460, 'The PSD of $R_X(\\tau)=4e^{-2|\\tau|}$: a spread spectrum of area $4$.'),
      '1fr', '720px', 44),
 aside='PS 5.2.5. The transform pair of exp(-a|tau|) is derived here.')

slide(S, 'Power spectra through an LTI system',
 cols(p('Transform the output autocorrelation $R_Y=R_X*h*h(-\\tau)$. A convolution in $\\tau$ becomes a product in $f$, so first transform the reversed response.')
      + step(1, r'\mathcal F[h(-\tau)]=\int_{-\infty}^{\infty}h(-\tau)e^{-j2\pi f\tau}\,\mathrm{d}\tau=\int_{-\infty}^{\infty}h(u)e^{j2\pi fu}\,\mathrm{d}u=H^*(f)', 'Put $u=-\\tau$. For a real $h$, a change of sign in the exponent conjugates the transform.', mt=4, size=28)
      + step(2, r'S_Y(f)=S_X(f)\,H(f)\,H^*(f)=\R{S_X(f)\,|H(f)|^2}', 'Transform the three factors of the convolution and multiply.', size=34)
      + p('The <b>cross-spectra</b> are the transforms of $R_{XY}=R_X*h(-\\tau)$ and $R_{YX}(\\tau)=R_{XY}(-\\tau)=R_X*h(\\tau)$:', 'tx sm', style='margin-top:10px')
      + eq(r'S_{XY}(f)=S_X(f)\,H^*(f),\qquad S_{YX}(f)=S_X(f)\,H(f)', '$S_{YX}$ has the phase of $H$, $S_{XY}$ its negative; $S_Y$ has none', size=34),
      fig('psdLti', 720, 420, 'A flat $S_X$ over $|f|<1$ kHz, $|H(f)|^2$ of an RC lowpass with a $300$ Hz corner (dashed), and their product $S_Y(f)$ (green).')
      + p('<b>Example.</b> A differentiator has $H(f)=j2\\pi f$ (when the output power is finite), so $|H|^2=4\\pi^2f^2$ and $S_Y(f)=4\\pi^2f^2S_X(f)$: real and never negative.', 'tx sm', style='margin-top:10px'),
      '1fr', '720px', 44, 'start'),
 aside='PS 5.2.5.')

slide(S, 'Power spectrum of a sum',
 cols(p('For real, jointly WSS $X$ and $Y$, transform $R_Z=R_X+R_Y+R_{XY}+R_{YX}$ term by term.')
      + step(1, r'\begin{aligned}S_Z(f)&=S_X(f)+S_Y(f)+S_{XY}(f)+S_{YX}(f)\\&=S_X+S_Y+2\operatorname{Re}[S_{XY}(f)]\end{aligned}', 'Since $R_{YX}(\\tau)=R_{XY}(-\\tau)$, $S_{YX}=S_{XY}^*$ for real processes; a number plus its conjugate is twice its real part.', mt=4, size=28)
      + p('Uncorrelated zero-mean processes have no cross-spectra, and the spectra add. A delayed copy is the opposite case: $Z(t)=X(t)+X(t-T)$ is $X$ through $H(f)=1+e^{-j2\\pi fT}$.', 'tx sm')
      + step(2, r'\begin{aligned}S_Z(f)&=S_X(f)\bigl(1+e^{-j2\pi fT}\bigr)\bigl(1+e^{j2\pi fT}\bigr)\\&=S_X(f)\bigl(2+e^{-j2\pi fT}+e^{j2\pi fT}\bigr)=\R{2S_X(f)(1+\cos2\pi fT)}\end{aligned}', 'A squared magnitude is the number times its conjugate. The two exponentials add to $2\\cos2\\pi fT$.', size=30),
      fig('psdSum', 720, 420, '$S_X$ flat over $|f|<1$ kHz (cyan) and $S_Z=2S_X(1+\\cos2\\pi fT)$ with $T=1$ ms (green). The two copies cancel at $\\pm0.5$ kHz.')
      + p('<b>Example.</b> $T=1$ ms, $f=500$ Hz: $\\cos(2\\pi\\cdot500\\cdot0.001)=\\cos\\pi=-1$, so $S_Z(500\\ \\text{Hz})=0$. The cross terms make the ripple; without them $S_Z=2S_X$.', 'tx sm', style='margin-top:10px'),
      '1fr', '720px', 44, 'start'),
 aside='PS 5.2.6.')

G48 = '$X(t)$ is WSS with zero mean and $R_X(\\tau)=4\\Lambda(\\tau/T)$ V$^2$, a triangle of height $4$ and half-width $T=1$ ms. $Y(t)=\\frac1T\\int_{t-T}^{t}X(s)\\,\\mathrm{d}s$.'
F48 = [('(a)', 'Find $m_Y$ and $H(f)$.'), ('(b)', 'Find $S_Y(f)$.'), ('(c)', 'Find $E[Y^2]$.')]
example(S, 'Example 4.8: a moving average', 'Example 4.8 · part 1 of 3', 'EXAMPLE 4.8', G48, F48, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Find $h(t)$ by feeding in $\\delta(t)$. Then use $m_Y=m_XH(0)$ and $S_Y=S_X|H|^2$; the area under $S_Y$ is the power.', 'tx sm')
 + step(1, r'h(t)=\tfrac1T\ \ (0\le t\le T),\qquad H(0)=\tfrac1T\cdot T=1,\qquad m_Y=0\cdot1=\R{0}', 'The integral over $[t-T,t]$ catches $\\delta$ for $0\\le t\\le T$.', mt=4, size=30)
 + step(2, r'\begin{aligned}H(f)&=\frac1T\int_0^Te^{-j2\pi ft}\,\mathrm{d}t=\frac{1-e^{-j2\pi fT}}{j2\pi fT}\\&=\frac{e^{-j\pi fT}\,2j\sin(\pi fT)}{j2\pi fT}=\R{\operatorname{sinc}(fT)\,e^{-j\pi fT}}\end{aligned}', 'Integrate, factor out $e^{-j\\pi fT}$ and use $e^{jx}-e^{-jx}=2j\\sin x$. Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.', size=30),
 below=fig('exInT', 600, 200, ''),
 aside='Example 4.8, part 1. R_X and the impulse response, drawn as T h(t) = 1 on [0, T].')

example(S, 'Example 4.8: a moving average', 'Example 4.8 · part 2 of 3', 'EXAMPLE 4.8', G48, F48, [1],
 sol('SOLUTION (b)')
 + step(3, r'\Lambda(t)\leftrightarrow\operatorname{sinc}^2(f)\ \Rightarrow\ \Lambda(\tau/T)\leftrightarrow T\operatorname{sinc}^2(fT)', 'Stretching time by $T$ squeezes frequency by $T$ and multiplies the transform by $T$. $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.', mt=4, size=32)
 + step(4, r'S_X(f)=\mathcal F\bigl[4\Lambda(\tau/T)\bigr]=4T\operatorname{sinc}^2(fT)', 'Multiply by the height $4$.', size=32)
 + step(5, r'S_Y(f)=S_X(f)\,|H(f)|^2=4T\operatorname{sinc}^2(fT)\cdot\operatorname{sinc}^2(fT)=\R{4T\operatorname{sinc}^4(fT)}', 'The factor $e^{-j\\pi fT}$ has magnitude $1$ and drops out of $|H|^2$. Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.', size=30),
 below=fig('exInS', 600, 200, ''),
 aside='Example 4.8, part 2. S_X (dashed) and S_Y (green), with sinc(x) = sin(pi x)/(pi x).')

example(S, 'Example 4.8: a moving average', 'Example 4.8 · part 3 of 3', 'EXAMPLE 4.8', G48, F48, [2],
 sol('SOLUTION (c)')
 + step(6, r'\begin{aligned}E[Y^2]&=\int_{-\infty}^{\infty}4T\operatorname{sinc}^4(fT)\,\mathrm{d}f=4\int_{-\infty}^{\infty}\operatorname{sinc}^4(u)\,\mathrm{d}u\\&=4\int_{-\infty}^{\infty}\Lambda^2(t)\,\mathrm{d}t=8\int_0^1(1-t)^2\,\mathrm{d}t=8\Bigl[-\frac{(1-t)^3}{3}\Bigr]_0^1=\R{\frac83}\ \text{V}^2\end{aligned}', 'Put $u=fT$ ($\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$). Parseval turns $\\int\\operatorname{sinc}^4$ into $\\int\\Lambda^2$, since $\\operatorname{sinc}^2\\leftrightarrow\\Lambda$. $\\Lambda^2$ is even: twice $[0,1]$.', mt=4, size=26)
 + p('<b>Check in time.</b> $h(\\tau)*h(-\\tau)=\\tfrac1T\\Lambda(\\tau/T)$, so $R_Y(0)=\\tfrac1T\\int_{-T}^{T}\\big(1-\\tfrac{|\\tau|}{T}\\big)R_X(\\tau)\\,\\mathrm{d}\\tau=\\tfrac4T\\cdot\\tfrac{2T}{3}=\\tfrac83$.', 'tx sm', style='margin-top:10px')
 + err('Keep the $\\tfrac1T$ in $h(t)$. Without it the answer is $\\tfrac83T^2$, which has the wrong units.'),
 below=fig('exInS', 600, 200, ''),
 aside='Example 4.8, part 3. The green area is 8/3 V^2 = 2.67 V^2.')

GLR = 'The process of Example 4.4, $X(t)=3\\cos(2\\pi 60t+\\Theta)$ V, enters an RC lowpass with $H(f)=\\dfrac{1}{1+jf/100}$, $f$ in hertz.'
example(S, 'A random-phase sinusoid through a lowpass', 'Extra example', 'EXTRA EXAMPLE', GLR,
 [('(a)', 'Find $S_Y(f)$.'), ('(b)', 'Find $P_Y$ and $R_Y(\\tau)$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'|H(f)|^2=\frac{1}{1+(f/100)^2},\qquad |H(\pm60)|^2=\frac{1}{1+0.36}=0.735', 'The squared magnitude of $1/(1+jx)$ is $1/(1+x^2)$; it is even in $f$.', mt=0, size=30)
 + step(2, r'\begin{aligned}S_Y(f)&=2.25\,|H(f)|^2\bigl[\delta(f-60)+\delta(f+60)\bigr]\\&=\R{1.654\bigl[\delta(f-60)+\delta(f+60)\bigr]}\end{aligned}', 'An impulse times a function keeps only its value at the impulse: $2.25\\times0.735=1.654$.', size=27)
 + step(3, r'P_Y=2\times1.654=\R{3.31\ \text{V}^2},\qquad R_Y(\tau)=\R{3.31\cos(2\pi 60\tau)}\ \text{V}^2', 'The area of $S_Y$ is the sum of the weights. Transform back: two impulses give a cosine.', size=29)
 + p('Chain: $R_X=4.5\\cos(2\\pi60\\tau)$, $S_X=2.25[\\delta(f-60)+\\delta(f+60)]$, $S_Y=S_X|H|^2$. The sinusoid stays at $60$ Hz; only its amplitude and phase change.', 'tx sm', style='margin-top:6px')
 + err('Use $|H|^2=0.735$, not $|H|=0.857$, for the power. Power follows the squared magnitude.'),
 below=fig('lineRC', 600, 200, ''),
 aside='Extra example, new numbers: Example 4.4 continued through a filter.')

GMS = '$X(t)$ is WSS with zero mean and $R_X(\\tau)=2e^{-1000|\\tau|}$ W ($\\tau$ in seconds). $Y(t)=X(t)\\cos(2\\pi f_ct+\\Theta)$ with $f_c=10$ kHz and $\\Theta$ uniform on $[0,2\\pi)$, independent of $X(t)$.'
example(S, 'A random process on a carrier', 'Extra example', 'EXTRA EXAMPLE', GMS,
 [('(a)', 'Find $R_Y(\\tau)$.'), ('(b)', 'Find $S_X(f)$ and $S_Y(f)$.'), ('(c)', 'Find $P_Y$.')], [0, 1, 2],
 sol('SOLUTION')
 + step(1, r'R_Y(\tau)=R_X(\tau)\,E\bigl[\cos(\phi+2\pi f_c\tau)\cos\phi\bigr]=\R{\tfrac12R_X(\tau)\cos(2\pi f_c\tau)}', 'Write $\\phi=2\\pi f_ct+\\Theta$. Independence splits the expectation; the phase factor is half the cosine of the difference.', mt=0, size=28)
 + step(2, r'S_X(f)=2\cdot\frac{2\cdot1000}{1000^2+4\pi^2f^2}=\frac{4000}{10^6+4\pi^2f^2}\ \text{W/Hz}', 'The pair $e^{-a|\\tau|}\\leftrightarrow 2a/(a^2+4\\pi^2f^2)$ with $a=1000$ s$^{-1}$.', size=28)
 + step(3, r'S_Y(f)=\R{\tfrac14\bigl[S_X(f-f_c)+S_X(f+f_c)\bigr]}', 'A factor $\\cos(2\\pi f_c\\tau)$ shifts a spectrum to $\\pm f_c$ at half height; with the $\\tfrac12$ of Step 1 that is $\\tfrac14$.', size=30)
 + step(4, r'P_Y=R_Y(0)=\tfrac12R_X(0)=\R{1\ \text{W}}', 'Half the power of $X(t)$: the carrier averages $\\cos^2$ to $\\tfrac12$.', size=30),
 below=fig('modS', 600, 180, ''),
 aside='Extra example, new numbers. The spectrum of a modulated random signal: two quarter-height copies at plus and minus f_c.')

slide(S, 'Power spectra of the earlier processes',
 cols(p('Five WSS processes of Sections 4.2 and 4.3 now get their power spectra: transform each autocorrelation. A cosine gives two impulses, a constant gives one at $f=0$.')
      + '<table class="tbl2" style="font-size:25px"><tr><th>Process</th><th>$R_X(\\tau)$</th><th>$S_X(f)$</th><th>$P_X$</th></tr>'
      + '<tr><td>Example 4.5</td><td>$\\tfrac23\\cos(100\\pi\\tau)$</td><td>$\\tfrac13[\\delta(f-50)+\\delta(f+50)]$</td><td>$\\tfrac23$</td></tr>'
      + '<tr><td>Example 4.6</td><td>$2\\cos(20\\pi\\tau)$</td><td>$\\delta(f-10)+\\delta(f+10)$</td><td>$2$</td></tr>'
      + '<tr><td>Example 4.7</td><td>$4\\cos(50\\pi\\tau)$</td><td>$2[\\delta(f-25)+\\delta(f+25)]$</td><td>$4$</td></tr>'
      + '<tr><td>Sinusoid on a level</td><td>$1+2\\cos(200\\pi\\tau)$</td><td>$\\delta(f)+\\delta(f-100)+\\delta(f+100)$</td><td>$3$</td></tr>'
      + '<tr><td>Binary wave</td><td>$4\\Lambda(\\tau/T)$, $T=1$ ms</td><td>$4T\\operatorname{sinc}^2(fT)$</td><td>$4$</td></tr></table>'
      + p('Use $\\mathcal F[\\cos 2\\pi f_0\\tau]=\\tfrac12[\\delta(f-f_0)+\\delta(f+f_0)]$, $\\mathcal F[1]=\\delta(f)$ and $\\Lambda(\\tau/T)\\leftrightarrow T\\operatorname{sinc}^2(fT)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. Each power is the total weight or area: $R_X(0)$.', 'tx sm', style='margin-top:14px'),
      fig('lines', 720, 280, 'The line spectra of Examples 4.5 (green), 4.6 (cyan) and 4.7 (violet). Arrow heights are the weights.')
      + fig('bwaveS', 720, 280, 'The binary wave: $S_X(f)=4T\\operatorname{sinc}^2(fT)$ with $T=1$ ms. The band $|f|<1/T$ holds $90.3\\,\\%$ of the power.', style='margin-top:6px'),
      '1fr', '720px', 44),
 aside='The whole chain for the processes of 4.2 and 4.3: from the autocorrelation to the power spectrum.')

tryit(S, 'Try it: power spectra on the course site',
 '<p><b>Laboratory: a process through a filter.</b> Pick an input spectrum and a filter. The output spectrum is the product with $|H(f)|^2$, and its area is the output power.</p>'
 '<p><b>Change:</b> move the corner of the filter and watch the output power and the width of $R_Y(\\tau)$ change.</p>',
 [('From autocorrelation to power spectrum', 'Transforms $R_X=4e^{-2|\\tau|}$ numerically and compares with $16/(4+4\\pi^2f^2)$.', '$S_X(0)=4.000$, $S_X(0.5)=1.154$; area $4$'),
  ('The output power of a moving average', 'Example 4.8 from the area under $4T\\operatorname{sinc}^4(fT)$ and in time.', '$E[Y^2]=2.667$ both ways'),
  ('Adding a delayed copy', '$S_Z=2S_X(1+\\cos2\\pi fT)$ for a flat $S_X$ of power $1$ over $|f|<1$ kHz, $T=0.25$ ms.', '$P_Z=3.273$ from the spectrum and from $2R_X(0)+2R_X(T)$')],
 aside='The laboratory runs on the course site. The Python programs run there; the MATLAB versions run in MATLAB.')
