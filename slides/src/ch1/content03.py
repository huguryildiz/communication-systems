# Section 2.2: Fourier series
part(3)
S = '2.2 · Fourier series'
opener('2.2', 'Fourier series', 'A periodic signal as a sum of harmonics, its coefficients, and what an LTI system does to each harmonic.', ['PS 2.2.1', 'PS 2.2.2'])

slide(S, 'The Fourier series',
 cols(p('A <b>periodic</b> signal repeats every $T_0$ seconds, with $T_0$ the smallest such time. It holds only the <b>harmonics</b> $nf_0$, where $f_0=1/T_0$ is the <b>fundamental frequency</b>.')
      + p('The <b>Fourier series</b> writes the signal as a sum of complex exponentials at the harmonics. The coefficient $x_n$ is the weight of the $n$th harmonic.')
      + eq(r'x(t)=\sum_{n=-\infty}^{\infty}x_n\,e^{j2\pi nf_0t}', 'synthesis: build $x(t)$ from its harmonics', size=36)
      + eq(r'x_n=\frac{1}{T_0}\int_{\alpha}^{\alpha+T_0}x(t)\,e^{-j2\pi nf_0t}\,\mathrm{d}t', 'analysis: any one period $[\\alpha,\\alpha+T_0]$ may be used', size=36)
,
      fig('fsSum', 760, 480, 'Sums of the harmonics $|n|\\le N$ of a pulse train with $T_0=4$ ms: $N=3$ (top) and $N=9$ (bottom). Dashed: the train.')
      + p('For a signal made of smooth pieces, the sum converges to $x(t)$ where $x$ is continuous, and to the mid-value at a jump.', 'tx sm', style='margin-top:12px'),
      '1fr', '760px', 44),
 aside='PS 2.2.1. Convergence of the series is stated, not proved.')

slide(S, 'The Fourier coefficients (derivation)',
 p('The analysis formula follows from one fact: over a period, every harmonic averages to zero except the one at $f=0$.')
 + step(1, r'\begin{aligned}\frac{1}{T_0}\int_{\alpha}^{\alpha+T_0}e^{j2\pi kf_0t}\,\mathrm{d}t&=\frac{1}{T_0}\left[\frac{e^{j2\pi kf_0t}}{j2\pi kf_0}\right]_{\alpha}^{\alpha+T_0}=\frac{e^{j2\pi kf_0\alpha}\big(e^{j2\pi k}-1\big)}{j2\pi k}=0,\qquad k\neq0\end{aligned}',
        'Integrate, put in the limits and use $f_0T_0=1$. Since $e^{j2\\pi k}=1$ for an integer $k$, the bracket is zero. For $k=0$ the integrand is $1$ and the average is $1$.', size=32, mt=6)
 + step(2, r'\begin{aligned}\frac{1}{T_0}\int_{\alpha}^{\alpha+T_0}x(t)\,e^{-j2\pi mf_0t}\,\mathrm{d}t&=\sum_{n=-\infty}^{\infty}x_n\,\frac{1}{T_0}\int_{\alpha}^{\alpha+T_0}e^{j2\pi(n-m)f_0t}\,\mathrm{d}t=\R{x_m}\end{aligned}',
        'Put in the series for $x(t)$, multiply by $e^{-j2\\pi mf_0t}$ and swap the sum and the integral. By Step 1 with $k=n-m$, only the term $n=m$ is left.', size=32)
 + cols(box('Example', '<p>$f_0=250$ Hz and $T_0=4$ ms. The average $\\frac{1}{T_0}\\int_0^{T_0}e^{j2\\pi\\,3f_0t}\\,\\mathrm{d}t$ is $0$: the exponential turns three whole times in one period. This is Step 1 with $k=3$.</p>', 'green', f=True),
        err('Use the factor $1/T_0$ in $x_n$. Without it the integral gives $T_0x_n$: off by the factor $T_0$, and in the wrong unit.'), gap=40, align='start'),
 aside='PS 2.2.1. Swapping the sum and the integral is taken as allowed.')

slide(S, 'Real signals: lines in conjugate pairs',
 cols(p('For a real signal the coefficients come in conjugate pairs. Change $n$ to $-n$ in the analysis formula.')
      + step(1, r'x_{-n}=\frac{1}{T_0}\int_{\alpha}^{\alpha+T_0}x(t)\,e^{j2\pi nf_0t}\,\mathrm{d}t=\R{x_n^*}', 'The integrand is the conjugate of that of $x_n$, because $x(t)$ is real.', size=34, mt=4)
      + step(2, r'\begin{aligned}x_ne^{j2\pi nf_0t}+x_{-n}e^{-j2\pi nf_0t}&=2\operatorname{Re}\big[x_ne^{j2\pi nf_0t}\big]\\&=\R{2|x_n|\cos(2\pi nf_0t+\angle x_n)}\end{aligned}', 'A number plus its conjugate is twice its real part. Write $x_n=|x_n|e^{j\\angle x_n}$.', size=29)
      + p('So a real signal is $x_0$ plus cosines: $x(t)=x_0+\\sum_{n\\ge1}2|x_n|\\cos(2\\pi nf_0t+\\angle x_n)$. The coefficient $x_0$ is the average over one period.', 'tx sm f', style='margin-top:12px')
      + p('Expanding the cosine gives the sine and cosine form $a_n\\cos(2\\pi nf_0t)+b_n\\sin(2\\pi nf_0t)$ with $a_n=2\\operatorname{Re}x_n$ and $b_n=-2\\operatorname{Im}x_n$.', 'tx sm f'),
      fig('fsReal', 720, 380, 'The lines of $x(t)=3+4\\cos(2\\pi\\,100\\,t)$: $x_0=3$ and $x_{\\pm1}=2$.')
      + p('<b>Example.</b> $4\\cos(2\\pi\\,100\\,t)=2e^{j2\\pi\\,100\\,t}+2e^{-j2\\pi\\,100\\,t}$ by Euler\'s formula, so $x_0=3$ and $x_1=x_{-1}=2$, a conjugate pair.', 'tx sm f', style='margin-top:10px'),
      '1fr', '720px', 44),
 aside='PS 2.2.1. A line spectrum is drawn at negative and positive harmonics.')

PT_GIVEN = '$x(t)$ has period $T_0=4$ ms. On $|t|<2$ ms it is $1$ for $|t|<0.5$ ms and $0$ elsewhere. Each pulse has width $\\tau=1$ ms, and $f_0=1/T_0=250$ Hz.'
PT_FIND = [('(a)', 'Find the coefficients $x_n$.'), ('(b)', 'Sketch the lines and find the average $x_0$.')]
example(S, 'Example 2.2: the series of a pulse train', 'Example 2.2 · part 1 of 2', 'EXAMPLE 2.2', PT_GIVEN, PT_FIND, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Use the analysis formula over $|t|<T_0/2$; the train is $1$ only on the pulse.', 'tx sm', style='margin:0 0 4px')
 + step(1, r'\begin{aligned}x_n&=\frac{1}{T_0}\int_{-\tau/2}^{\tau/2}e^{-j2\pi nf_0t}\,\mathrm{d}t=\frac{1}{T_0}\left[\frac{e^{-j2\pi nf_0t}}{-j2\pi nf_0}\right]_{-\tau/2}^{\tau/2}\\&=\frac{1}{T_0}\cdot\frac{e^{-j\pi nf_0\tau}-e^{j\pi nf_0\tau}}{-j2\pi nf_0}\end{aligned}', 'The limits shrink to $\\pm\\tau/2$. This holds for $n\\neq0$.', mt=4, size=27)
 + step(2, r'\begin{aligned}x_n&=\frac{1}{T_0}\cdot\frac{-2j\sin(\pi nf_0\tau)}{-j2\pi nf_0}=\frac{1}{T_0}\cdot\frac{\sin(\pi nf_0\tau)}{\pi nf_0}\\&=\R{\frac{\tau}{T_0}\operatorname{sinc}(nf_0\tau)}\end{aligned}', 'Use $e^{-j\\theta}-e^{j\\theta}=-2j\\sin\\theta$, then multiply top and bottom by $\\tau$. For $n=0$ the integral is $\\tau/T_0$, which the formula also gives.', size=27)
,
 below=fig('exFsK', 600, 190, 'Dashed: the envelope $\\tfrac14\\operatorname{sinc}(f\\tau)$, $\\tau=1$ ms, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.'),
 aside='Example 2.2, part 1. sinc(x) = sin(πx)/(πx).')

example(S, 'Example 2.2: the series of a pulse train', 'Example 2.2 · part 2 of 2', 'EXAMPLE 2.2', PT_GIVEN, PT_FIND, [1],
 sol('SOLUTION (b) AND CHECK')
 + step(3, r'\frac{\tau}{T_0}=\frac14,\quad nf_0\tau=n\times250\times10^{-3}=\frac n4\quad\Rightarrow\quad x_n=\R{\tfrac14\operatorname{sinc}(n/4)}', 'Put in the numbers.', mt=0, size=28)
 + step(4, r'\begin{aligned}x_0&=\tfrac14\operatorname{sinc}(0)=\R{0.25},\qquad x_{\pm1}=\tfrac14\operatorname{sinc}(\tfrac14)=\frac{\sin(\pi/4)}{\pi}=\R{0.225}\\x_{\pm4}&=\tfrac14\operatorname{sinc}(1)=\R{0}\end{aligned}', 'The sinc is $0$ at every nonzero integer: $x_{\\pm4}=x_{\\pm8}=\\dots=0$, every fourth line.', size=28)
 + p('<b>Check.</b> The train is $1$ for $1$ ms of every $4$ ms, so its average is $\\tfrac14=x_0$.', 'tx sm', style='margin-top:4px')
 + err('Keep the $1/T_0$: the integral alone gives $x_0=1$ ms, not the average $\\tfrac14$.'),
 below=fig('exFs', 600, 225, 'The lines; those at $\\pm1$, $\\pm2$, $\\pm3$ kHz are zero.'),
 aside='Example 2.2, part 2. sinc(x) = sin(πx)/(πx).')

slide(S, 'A periodic signal through an LTI system',
 cols(p('A complex exponential passes a stable LTI system with only its size and phase changed.')
      + step(1, r'\begin{aligned}y(t)&=\int_{-\infty}^{\infty}h(\tau)\,e^{j2\pi f(t-\tau)}\,\mathrm{d}\tau\\&=e^{j2\pi ft}\int_{-\infty}^{\infty}h(\tau)\,e^{-j2\pi f\tau}\,\mathrm{d}\tau=\R{H(f)\,e^{j2\pi ft}}\end{aligned}', 'Write the convolution with $h$ first. $e^{j2\\pi ft}$ does not depend on $\\tau$, so it leaves the integral. $H(f)$ is the <b>frequency response</b>.', size=29, mt=4)
      + step(2, r'y(t)=\sum_{n=-\infty}^{\infty}x_n\,H(nf_0)\,e^{j2\pi nf_0t},\qquad\R{y_n=x_nH(nf_0)}', 'A periodic input is a sum of exponentials and the system is linear: each harmonic is scaled by $H(nf_0)$. $T_0$ is also a period of the output.', size=31)
      + p('<b>Example.</b> The pulse train of Example 2.2 enters an ideal lowpass filter with cutoff $900$ Hz. The lines with $|n|\\cdot250<900$ pass: $|n|\\le3$. All are nonzero, so $\\R{7}$ lines come out.', 'tx sm f'),
      fig('fsLti', 720, 510, 'Before: the lines of the train and an ideal lowpass filter of cutoff $600$ Hz (dashed, gain $1$, drawn to fit). After: the five lines that pass (green).'),
      '1fr', '720px', 40),
 aside='PS 2.2.2.')

slide(S, 'The pulse train through a lowpass filter',
 cols(p('Pass the pulse train of Example 2.2 through an ideal lowpass filter with $H(f)=1$ for $|f|<600$ Hz and $0$ elsewhere.')
      + step(3, r'\begin{aligned}y(t)&=\sum_{n=-2}^{2}x_n\,e^{j2\pi n\,250\,t}\\&=x_0+2x_1\cos(2\pi\,250\,t)+2x_2\cos(2\pi\,500\,t)\end{aligned}', '$H(nf_0)=1$ where $|n|\\cdot250<600$, that is $|n|\\le2$. The train is real and even, so $x_{-n}=x_n$ and each pair makes a cosine.', size=29, mt=4)
      + step(4, r'\begin{aligned}2x_1&=\tfrac12\operatorname{sinc}(\tfrac14)=\frac{2\sin(\pi/4)}{\pi}=0.450\\2x_2&=\tfrac12\operatorname{sinc}(\tfrac12)=\frac1\pi=0.318\\y(t)&=\R{0.25+0.450\cos(2\pi\,250\,t)+0.318\cos(2\pi\,500\,t)}\end{aligned}', 'Put in $x_n=\\tfrac14\\operatorname{sinc}(n/4)$, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.', size=29)
      + p('<b>Example.</b> With a cutoff of $400$ Hz only $n=0,\\pm1$ pass: $y(t)=0.25+0.450\\cos(2\\pi\\,250\\,t)$.', 'tx sm f', style='margin-top:10px'),
      fig('fsLtiT', 700, 400, 'Before: the train (dashed). After: the filter output $y(t)$ (green), a smooth wave of the same period. $y(0)=0.25+0.450+0.318=1.018$.'),
      '1fr', '700px', 40),
 aside='PS 2.2.2. Here sinc(x) = sin(πx)/(πx).')

example(S, 'Reading coefficients from a sum of sinusoids', 'Extra example', 'EXTRA EXAMPLE',
 '$x(t)=1+4\\cos(2\\pi\\,50\\,t)+6\\sin(2\\pi\\,150\\,t)$.',
 [('(a)', 'Find $T_0$ and $f_0$.'), ('(b)', 'Find every nonzero $x_n$ with its magnitude and phase.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'f_0=\gcd(50,150)=\R{50\ \text{Hz}},\qquad T_0=\frac{1}{f_0}=\R{20\ \text{ms}}', 'Both tones are harmonics of $50$ Hz: $50=1\\cdot f_0$ and $150=3\\cdot f_0$.', mt=0, size=30)
 + step(2, r'4\cos(2\pi\,50\,t)=2e^{j2\pi\,50\,t}+2e^{-j2\pi\,50\,t}\ \Rightarrow\ \R{x_{\pm1}=2}', "Euler's formula for the cosine.", size=30)
 + step(3, r'\begin{aligned}6\sin(2\pi\,150\,t)&=\frac{6}{2j}\big(e^{j2\pi\,150\,t}-e^{-j2\pi\,150\,t}\big)\\&\Rightarrow\ \R{x_3=-3j,\ \ x_{-3}=3j}\end{aligned}', "Euler's formula for the sine; $1/j=-j$.", size=30)
 + step(4, r'x_0=\R{1},\quad x_{\pm1}=2\angle0^\circ,\quad x_{\pm3}=3\angle\mp90^\circ;\quad x_{\pm2}=0', 'The constant is the average. No tone sits at $100$ Hz.', size=30)
 + p('<b>Check.</b> $2|x_3|\\cos(2\\pi\\,150\\,t-90^\\circ)=6\\sin(2\\pi\\,150\\,t)$, and $x_{-3}=x_3^*$.', 'tx sm', style='margin-top:6px'),
 below=fig('exRead', 600, 230, 'The magnitudes $|x_n|$ at $nf_0$, $f_0=50$ Hz.'),
 aside='Extra example, new numbers.')

example(S, 'A periodic signal through a first-order filter', 'Extra example', 'EXTRA EXAMPLE',
 '$x(t)=1+3\\cos(2\\pi\\,200\\,t)$ passes an LTI system with $H(f)=1/(1+jf/200)$, $f$ in Hz.',
 [('(a)', 'Find $H(0)$ and $H(\\pm200)$.'), ('(b)', 'Find the output $y(t)$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'H(0)=\R{1},\qquad H(200)=\frac{1}{1+j}=\frac{1}{\sqrt2}e^{-j\pi/4}=\R{0.707\angle-45^\circ}', 'Magnitude $1/\\sqrt{1^2+1^2}$; angle $-\\tan^{-1}(1)$. Also $H(-200)=H^*(200)$.', mt=0, size=27)
 + step(2, r'y_0=x_0H(0)=1,\qquad y_1=x_1H(200)=1.5\cdot\tfrac{1}{\sqrt2}e^{-j\pi/4}=1.061\,e^{-j\pi/4}', 'Each line is scaled by $H(nf_0)$; here $x_{\\pm1}=1.5$.', size=27)
 + step(3, r'y(t)=1+2|y_1|\cos(2\pi\,200\,t+\angle y_1)=\R{1+2.121\cos(2\pi\,200\,t-45^\circ)}', 'Pair $y_1$ with $y_{-1}=y_1^*$. Check: the tone keeps $1/\\sqrt2$ of its amplitude, $3/\\sqrt2=2.121$.', size=27)
,
 below=fig('exFilt', 600, 215, 'Dashed: $x(t)$. Green: $y(t)$, smaller and delayed by $45^\\circ$ of the $200$ Hz tone.'),
 aside='Extra example, new numbers.')

example(S, 'The series of a sawtooth', 'Extra example', 'EXTRA EXAMPLE',
 'A sawtooth has period $T_0=2$ s and equals $x(t)=t$ for $0\\le t<2$.',
 [('(a)', 'Find $x_0$ and $x_n$ for $n\\neq0$.'), ('(b)', 'Write $x(t)$ as a sum of sines and check it at $t=1$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'f_0=\tfrac12\ \text{Hz},\qquad x_0=\frac12\int_0^2t\,\mathrm{d}t=\frac12\cdot\frac{2^2}{2}=\R{1}', 'The average over one period.', mt=0, size=27)
 + step(2, r'\begin{aligned}x_n&=\frac12\int_0^2t\,e^{-j\pi nt}\,\mathrm{d}t=\frac12\Big[\frac{t\,e^{-j\pi nt}}{-j\pi n}\Big]_0^2-\frac12\int_0^2\frac{e^{-j\pi nt}}{-j\pi n}\,\mathrm{d}t\\&=\frac{e^{-j2\pi n}}{-j\pi n}-0=\R{\frac{j}{\pi n}}\end{aligned}', 'Integrate by parts with $u=t$. The second integral covers whole turns of the exponential, so it is $0$; $e^{-j2\\pi n}=1$.', size=27)
 + step(3, r'x(t)=1+\sum_{n\ge1}\frac{2}{\pi n}\cos\big(\pi nt+90^\circ\big)=\R{1-\sum_{n\ge1}\frac{2}{\pi n}\sin(\pi nt)}', 'Use $2|x_n|\\cos(2\\pi nf_0t+\\angle x_n)$ with $|x_n|=1/(\\pi n)$, $\\angle x_n=90^\\circ$. This holds for $0<t<2$; at the jumps the series gives the mid-value $1$.', size=27)
 + p('<b>Check.</b> At $t=1$ every $\\sin(\\pi n)=0$, so the series gives $1=x(1)$.', 'tx sm', style='margin-top:4px'),
 below=fig('exSaw', 600, 230, 'The sawtooth (dashed) and the sum of its first $10$ harmonics (violet).'),
 aside='Extra example, new numbers.')


tryit(S, 'Try it: Fourier series',
 '<p><b>Shows:</b> one signal of period $1$ ms with its partial sum over $|n|\\le N$, and the lines $|x_n|$.</p><p><b>Change:</b> the signal (pulse train, triangle, sawtooth), the number of harmonics $N$ from $1$ to $30$, and the duty cycle of the train from $10$ to $90\\%$.</p><p><b>Predict, then check:</b> as $N$ grows, the peak of the sum near a jump overshoots by about $9\\%$ of the jump; more harmonics make the bump narrower, not lower.</p>',
 [('fs-coeffs', '$x_n$ of the $4$ ms train by numerical integration', '$x_0=0.2500$, $x_1=0.2251$, $x_2=0.1592$, $x_3=0.0750$, $x_4=0.0000$, $x_5=-0.0450$, each equal to $\\tfrac14\\operatorname{sinc}(n/4)$'),
  ('fs-gibbs', 'Peak of the partial sum of a square wave of duty $\\tfrac12$', '$1.0912$, $1.0896$, $1.0895$ for $N=9$, $49$, $199$: about $9\\%$ of the jump'),
  ('fs-filter', 'The $4$ ms train through a $600$ Hz lowpass filter, by the FFT', 'lines $0.2500$, $0.2251$, $0.1592$ at $0$, $250$, $500$ Hz; $y(0)=1.018$')],
 aside='Laboratory and code page of Section 2.2 on the course site; each program exists in MATLAB and Python.')
