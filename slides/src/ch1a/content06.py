# Section 1.3 (third part): Examples 1.6 and 1.7, periodic signals, the pairs, extra examples, gallery, Try it
part(6)
S = '1.3 · Fourier transform'

DG = '$G(f)=\\frac{A}{2W}$ for $|f|<W$ and $0$ elsewhere, with $A=1$ and $W=1$ kHz.'
DF = [('(a)', 'Find $g(t)$ and sketch it.'), ('(b)', 'Find its first zero for $t>0$.')]
example(S, 'Example 1.6: the signal of a flat band', 'Example 1.6 · part 1 of 2', 'EXAMPLE 1.6', DG, DF, [0],
 sol('SOLUTION (a): THE INVERSE INTEGRAL')
 + p('<b>Method.</b> Use the inverse transform. $G(f)$ is zero outside the band, so only $|f|<W$ adds to the integral. The variable of integration is $f$.', 'tx sm', style='margin:0 0 4px')
 + step(1, r'g(t)=\int_{-W}^{W}\frac{A}{2W}\,e^{j2\pi ft}\,\mathrm{d}f=\frac{A}{2W}\left[\frac{e^{j2\pi ft}}{j2\pi t}\right]_{-W}^{W}', 'Only the band adds to the integral; $t$ is a constant here, $t\\neq0$; at $t=0$ the integral is the area $A$.', mt=4, size=29)
 + step(2, r'\begin{aligned}g(t)&=\frac{A}{2W}\cdot\frac{e^{j2\pi Wt}-e^{-j2\pi Wt}}{j2\pi t}=\frac{A}{2W}\cdot\frac{2j\sin(2\pi Wt)}{j2\pi t}\\&=\frac{A}{2W}\cdot\frac{\sin(2\pi Wt)}{\pi t}=\R{A\,\frac{\sin(2\pi Wt)}{2\pi Wt}}\end{aligned}', 'Use $e^{j\\theta}-e^{-j\\theta}=2j\\sin\\theta$. Then join $2W$ and $\\pi t$ in the denominator.', size=29),
 below=fig('exDualK', 600, 215, 'The band $G(f)$, height $A/2W=0.5$ ms, $f$ in kHz.'),
 aside='Example 1.6, part 1.')

example(S, 'Example 1.6: the signal of a flat band', 'Example 1.6 · part 2 of 2', 'EXAMPLE 1.6', DG, DF, [0, 1],
 sol('SOLUTION AND CHECK')
 + step(3, r'g(t)=\R{A\operatorname{sinc}(2Wt)}', 'Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$, with $x=2Wt$.', mt=0, size=32)
 + step(4, r'\begin{aligned}g(0)&=A\operatorname{sinc}(0)=A=\R{1}\\g(t)&=0\ \ \text{at}\ \ t=\tfrac{k}{2W}=0.5k\ \text{ms},\ k\neq0\ \Rightarrow\ \text{first zero }\R{0.5\ \text{ms}}\end{aligned}', '$\\sin(2\\pi Wt)=0$ where $2Wt$ is a nonzero integer.', size=31)
 + p('<b>Check.</b> $g(0)=\\int G(f)\\,\\mathrm{d}f$ is the area of the band: $\\tfrac{A}{2W}\\cdot2W=A=1$. By duality this is the pair $\\operatorname{sinc}(t)\\leftrightarrow\\Pi(f)$, scaled.', 'tx sm', style='margin-top:6px')
 + err('Put the first zero at $1/(2W)$, not at $1/W$: the zeros of $\\operatorname{sinc}(2Wt)$ are at $t=k/(2W)$.'),
 below=fig('exDual', 600, 215, '$g(t)=\\operatorname{sinc}(2Wt)$, $t$ in ms: peak $1$, zeros every $0.5$ ms.'),
 aside='Example 1.6, part 2. sinc(x) = sin(πx)/(πx).')

MG = '$g(t)=x(t)\\cos(2\\pi f_ct)$ with $x(t)=\\Pi(t/T)$, $T=1$ ms and $f_c=5$ kHz.'
MF = [('(a)', 'Find $G(f)$ and sketch $|G(f)|$.'), ('(b)', 'Find its value at $f=f_c$.')]
example(S, 'Example 1.7: a pulse on a carrier', 'Example 1.7 · part 1 of 2', 'EXAMPLE 1.7', MG, MF, [0],
 sol('SOLUTION (a): TWO SHIFTED COPIES')
 + p("<b>Method.</b> Split the carrier with Euler's formula. The frequency shift then moves $X(f)$ to $\\pm f_c$.", 'tx sm', style='margin:0 0 4px')
 + step(1, r'g(t)=x(t)\cos(2\pi f_ct)=\tfrac12x(t)\,e^{j2\pi f_ct}+\tfrac12x(t)\,e^{-j2\pi f_ct}', "Euler's formula: each exponential has weight $\\tfrac12$.", mt=4, size=31)
 + step(2, r'G(f)=\R{\tfrac12X(f-f_c)+\tfrac12X(f+f_c)}', 'By the frequency shift, $e^{j2\\pi f_ct}x(t)\\leftrightarrow X(f-f_c)$; the second term moves $X(f)$ to $-f_c$.', size=32)
 + step(3, r'G(f)=\R{\tfrac T2\Big[\operatorname{sinc}\big((f-f_c)T\big)+\operatorname{sinc}\big((f+f_c)T\big)\Big]}', 'Put in $X(f)=T\\operatorname{sinc}(fT)$ (Example 1.3 with $A=1$). Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.', size=30),
 below=fig('exModK', 600, 215, 'Dashed: $|X(f)|=T|\\operatorname{sinc}(fT)|$ of the $1$ ms pulse.'),
 aside='Example 1.7, part 1. sinc(x) = sin(πx)/(πx).')

example(S, 'Example 1.7: a pulse on a carrier', 'Example 1.7 · part 2 of 2', 'EXAMPLE 1.7', MG, MF, [1],
 sol('SOLUTION (b) AND CHECK')
 + step(4, r'\begin{aligned}G(f_c)&=\tfrac T2\big[\operatorname{sinc}(0)+\operatorname{sinc}(2f_cT)\big]=\tfrac T2\big[1+\operatorname{sinc}(10)\big]=\tfrac T2=\R{0.5\ \text{ms}}\end{aligned}', '$2f_cT=2\\times5\\times1=10$, a nonzero integer, so $\\operatorname{sinc}(10)=0$. The value at $-f_c$ is the same.', mt=0, size=29)
 + p('The tail of the other copy moves the true maximum a little: $|G|$ peaks at $0.5008$ ms near $\\pm5.03$ kHz.', 'tx sm', style='margin-top:4px')
 + p('<b>Check.</b> The area under $G(f)$ is $g(0)$. Each copy has area $\\tfrac T2\\cdot\\tfrac1T=\\tfrac12$, so the area is $1$; and $g(0)=x(0)\\cos0=1$.', 'tx sm')
 + err('Keep the factor $\\tfrac12$ in each copy: each has half the height of $X(f)$.'),
 below=fig('exMod', 600, 215, '$|G(f)|$: two copies of height $0.5$ ms at $\\pm5$ kHz (green); dashed: $|X(f)|$.'),
 aside='Example 1.7, part 2. The same result follows from the multiplication property.')

slide(S, 'Transform of a periodic signal',
 cols(p('A periodic signal has no finite energy, but it still has a transform, made of impulses. Start from one impulse in frequency.')
      + step(1, r'\begin{aligned}\mathcal{F}^{-1}[\delta(f-f_0)]&=\int_{-\infty}^{\infty}\delta(f-f_0)\,e^{j2\pi ft}\,\mathrm{d}f=e^{j2\pi f_0t}\\&\Rightarrow\ \R{e^{j2\pi f_0t}\leftrightarrow\delta(f-f_0)}\end{aligned}', 'Sifting in $f$ keeps the value at $f=f_0$.', size=27, mt=4)
      + step(2, r'x(t)=\sum_{n}x_n\,e^{j2\pi nt/T_0}\ \leftrightarrow\ \R{X(f)=\sum_{n}x_n\,\delta\big(f-\tfrac{n}{T_0}\big)}', 'A periodic signal is its Fourier series. The transform is linear: Step 1 at the frequency $n/T_0$ turns each term into an impulse of weight $x_n$.', size=29)
      + p('The lines of the series become impulses at the harmonics.')
      + p('<b>Example.</b> $4\\cos(2\\pi\\,50\\,t)=2e^{j2\\pi\\,50\\,t}+2e^{-j2\\pi\\,50\\,t}$: impulses of weight $\\R{2}$ at $\\pm50$ Hz.', 'tx sm f'),
      fig('ftPer', 760, 520, 'Before: the pulse train of Example 1.2 ($T_0=4$ ms). After: its transform, impulses of weight $\\tfrac14\\operatorname{sinc}(n/4)$ every $250$ Hz under the envelope (dashed).'),
      '1fr', '760px', 40),
 aside='PS 2.3.3. Here sinc(x) = sin(πx)/(πx).')

slide(S, 'The impulse train',
 cols(p('An <b>impulse train</b> $\\sum_n\\delta(t-nT_0)$ is the simplest periodic signal. One period holds one impulse, at $t=0$.')
      + step(1, r'x_n=\frac{1}{T_0}\int_{-T_0/2}^{T_0/2}\delta(t)\,e^{-j2\pi nt/T_0}\,\mathrm{d}t=\frac{1}{T_0}e^{0}=\R{\frac{1}{T_0}}', 'Sifting at $t=0$. Every harmonic has the same weight.', size=30, mt=4)
      + step(2, r'\sum_{n}\delta(t-nT_0)\ \leftrightarrow\ \R{\frac{1}{T_0}\sum_{n}\delta\big(f-\tfrac{n}{T_0}\big)}', 'Put $x_n=1/T_0$ into the transform of a periodic signal.', size=31)
      + p('A cosine has only $x_{\\pm1}=\\tfrac12$, so $\\cos(2\\pi f_0t)\\leftrightarrow\\tfrac12\\delta(f-f_0)+\\tfrac12\\delta(f+f_0)$.', 'tx sm')
      + p('<b>Example.</b> A train of period $T_0=0.5$ ms has impulses at $n/T_0$: they are $1/T_0=\\R{2}$ kHz apart, each of weight $1/T_0=2000\\ \\text{s}^{-1}$.', 'tx sm f'),
      fig('ftTrain', 760, 520, 'Before: an impulse train of period $T_0=2$ s, each impulse of weight $1$. After: its transform, impulses every $1/T_0=0.5$ Hz, each of weight $1/T_0=0.5$.'),
      '1fr', '760px', 40),
 aside='PS 2.3.3.')

PAIRS = [
 ('1', '$\\delta(t)$ and $1$', '$1$ and $\\delta(f)$'),
 ('2', '$\\delta(t-t_0)$', '$e^{-j2\\pi ft_0}$'),
 ('3', '$e^{j2\\pi f_0t}$', '$\\delta(f-f_0)$'),
 ('4', '$\\cos(2\\pi f_0t)$', '$\\tfrac12\\delta(f-f_0)+\\tfrac12\\delta(f+f_0)$'),
 ('5', '$\\sin(2\\pi f_0t)$', '$\\tfrac{1}{2j}\\delta(f-f_0)-\\tfrac{1}{2j}\\delta(f+f_0)$'),
 ('6', '$\\sum_n\\delta(t-nT_0)$', '$\\tfrac{1}{T_0}\\sum_n\\delta\\big(f-\\tfrac{n}{T_0}\\big)$'),
 ('7', '$\\operatorname{sgn}(t)$ and $u_{-1}(t)$', '$\\frac{1}{j\\pi f}$ and $\\tfrac12\\delta(f)+\\frac{1}{j2\\pi f}$'),
 ('8', '$\\Pi(t)$ and $\\operatorname{sinc}(t)$', '$\\operatorname{sinc}(f)$ and $\\Pi(f)$'),
 ('9', '$\\Lambda(t)$ and $\\operatorname{sinc}^2(t)$', '$\\operatorname{sinc}^2(f)$ and $\\Lambda(f)$'),
 ('10', '$e^{-\\alpha t}u_{-1}(t)$', '$\\frac{1}{\\alpha+j2\\pi f}$'),
 ('11', '$te^{-\\alpha t}u_{-1}(t)$', '$\\frac{1}{(\\alpha+j2\\pi f)^2}$'),
 ('12', '$e^{-\\alpha|t|}$', '$\\frac{2\\alpha}{\\alpha^2+(2\\pi f)^2}$'),
 ('13', '$e^{-\\pi t^2}$', '$e^{-\\pi f^2}$')]
WHERE = {'1': 'sifting; duality', '2': 'sifting', '3': 'sifting in $f$', '4': 'Euler and 3', '5': 'Euler and 3', '6': 'series of the train',
         '7': 'Example 1.5; integration', '8': 'Example 1.3; duality', '9': '$\\Pi*\\Pi=\\Lambda$; duality', '10': 'Example 1.4',
         '11': 'next slide', '12': 'next slide', '13': 'Gaussian slide'}
prs = lambda a, b: ''.join(f'<tr><td>{n}</td><td>{x}</td><td>{X}</td><td>{WHERE[n]}</td></tr>' for n, x, X in PAIRS[a:b])
slide(S, 'Fourier transform pairs',
 p('Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$ and $\\alpha>0$. A pair read backwards, with $f$ reversed, is again a pair, by duality. The last column says where each pair comes from.', 'tx sm')
 + cols(f'<table class="tbl2"><tr><th></th><th>$x(t)$</th><th>$X(f)$</th><th>From</th></tr>{prs(0, 7)}</table>',
        f'<table class="tbl2"><tr><th></th><th>$x(t)$</th><th>$X(f)$</th><th>From</th></tr>{prs(7, 13)}</table>', gap=32, align='start'),
 aside='PS 2.3.2 and PS 2.3.3.', sstyle='justify-content:flex-start;padding-top:8px')

slide(S, 'Three pairs from the definition (derivation)',
 cols(p('<b>Pair 5.</b> Write the sine with Euler\'s formula and use pair 3 on each term.', 'tx sm')
      + step(1, r'\begin{aligned}\sin(2\pi f_0t)&=\frac{e^{j2\pi f_0t}-e^{-j2\pi f_0t}}{2j}\\&\leftrightarrow\ \R{\frac{1}{2j}\big[\delta(f-f_0)-\delta(f+f_0)\big]}\end{aligned}', 'Linearity and $e^{\\pm j2\\pi f_0t}\\leftrightarrow\\delta(f\\mp f_0)$.', size=27, mt=2)
      + p('<b>Pair 12.</b> Split $e^{-\\alpha|t|}$ at $t=0$ into the two exponentials of Example 1.5.', 'tx sm', style='margin-top:12px')
      + step(2, r'\begin{aligned}e^{-\alpha|t|}&=e^{-\alpha t}u_{-1}(t)+e^{\alpha t}u_{-1}(-t),\ t\neq0\\&\leftrightarrow\ \frac{1}{\alpha+j2\pi f}+\frac{1}{\alpha-j2\pi f}\\&=\frac{(\alpha-j2\pi f)+(\alpha+j2\pi f)}{\alpha^2+4\pi^2f^2}=\R{\frac{2\alpha}{\alpha^2+(2\pi f)^2}}\end{aligned}', 'Examples 1.4 and 1.5 give the two terms; add them over the common denominator.', size=27),
      p('<b>Pair 11.</b> Integrate by parts with $s=\\alpha+j2\\pi f$, whose real part $\\alpha$ is positive.', 'tx sm')
      + step(3, r'\begin{aligned}\int_0^{\infty}t\,e^{-st}\,\mathrm{d}t&=\Big[-\frac{t\,e^{-st}}{s}\Big]_0^{\infty}+\frac1s\int_0^{\infty}e^{-st}\,\mathrm{d}t\\&=0+\frac1s\cdot\frac1s=\R{\frac{1}{(\alpha+j2\pi f)^2}}\end{aligned}', '$u=t$, $\\mathrm{d}v=e^{-st}\\mathrm{d}t$. At $\\infty$, $t\\,e^{-\\alpha t}\\to0$; at $0$ the bracket is $0$.', size=27, mt=2)
      + p('<b>Example.</b> For $\\alpha=1$, pair 12 at $f=0$ is $2$, the area under $e^{-|t|}$; pair 11 at $f=0$ is $1$, the area under $te^{-t}$ for $t\\ge0$.', 'tx sm f', style='margin-top:10px'),
      '1fr', '1fr', 48, 'start'),
 aside='PS 2.3.2. The Gaussian pair is derived on the next slide.')

slide(S, 'The Gaussian pair (derivation)',
 cols(p('The Gaussian pulse $e^{-\\pi t^2}$ is its own transform. Complete the square in the exponent.')
      + step(1, r'X(f)=\int_{-\infty}^{\infty}e^{-\pi t^2}e^{-j2\pi ft}\,\mathrm{d}t=\int_{-\infty}^{\infty}e^{-\pi(t^2+j2ft)}\,\mathrm{d}t', 'Join the two exponentials.', size=30, mt=4)
      + step(2, r'-\pi\big(t^2+j2ft\big)=-\pi\big(t+jf\big)^2-\pi f^2', 'Expand: $(t+jf)^2=t^2+j2ft-f^2$, so the extra $-f^2$ is put back as $-\\pi f^2$.', size=30)
      + step(3, r'X(f)=e^{-\pi f^2}\int_{-\infty}^{\infty}e^{-\pi(t+jf)^2}\,\mathrm{d}t=\R{e^{-\pi f^2}}', 'The constant leaves the integral. The integral left is the Gaussian area $\\int e^{-\\pi u^2}\\mathrm{d}u=1$; moving $u$ by the constant $jf$ does not change it, a result taken here from complex analysis.', size=30)
      + p('<b>Example.</b> $X(0)=1$ is the area under $e^{-\\pi t^2}$. At $f=1$: $e^{-\\pi}=\\R{0.0432}$.', 'tx sm f', style='margin-top:10px'),
      fig('gauss', 720, 440, 'The pulse $e^{-\\pi t^2}$ and its transform $e^{-\\pi f^2}$ have the same shape. $t$ in s, $f$ in Hz.'),
      '1fr', '720px', 40),
 aside='PS 2.3.2. The value of the Gaussian area is stated, not derived.')

example(S, 'A shifted and stretched pulse', 'Extra example', 'EXTRA EXAMPLE',
 '$x(t)=3\\,\\Pi\\big((t-2)/4\\big)$, with $t$ in s: a pulse of height $3$ and width $4$ s, centred at $t=2$ s.',
 [('(a)', 'Find $X(f)$ from the pairs and properties.'), ('(b)', 'Find $|X(0)|$, the first zero, and $|X|$ and $\\angle X$ at $f=0.125$ Hz.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\Pi(t/4)\leftrightarrow4\operatorname{sinc}(4f)', 'Time scaling with $a=\\tfrac14$ on $\\Pi(t)\\leftrightarrow\\operatorname{sinc}(f)$.', mt=0, size=30)
 + step(2, r'3\,\Pi\big((t-2)/4\big)\leftrightarrow\R{12\operatorname{sinc}(4f)\,e^{-j4\pi f}}', 'Linearity (factor $3$) and the time shift with $t_0=2$ s.', size=30)
 + step(3, r'|X(0)|=\R{12\ \text{s}},\qquad 4f=1\Rightarrow\text{first zero }\R{0.25\ \text{Hz}}', '$X(0)$ is the area $3\\times4=12$. The sinc is first zero where its argument is $1$.', size=30)
 + step(4, r'\begin{aligned}|X(0.125)|&=12\operatorname{sinc}(0.5)=\frac{24}{\pi}=\R{7.64\ \text{s}}\\\angle X(0.125)&=-4\pi(0.125)=-\tfrac{\pi}{2}\ \text{rad}=\R{-90^\circ}\end{aligned}', '$\\operatorname{sinc}(0.5)=2/\\pi>0$, so the phase is the delay term alone.', size=27)
 + err('Scale first, then shift: $\\Pi((t-2)/4)$ is $\\Pi(t/4)$ delayed by $2$, not by $8$.'),
 below=fig('exShift', 600, 200, '$|X(f)|=12|\\operatorname{sinc}(4f)|$, $f$ in Hz; the delay leaves it unchanged.'),
 aside='Extra example, new numbers. sinc(x) = sin(πx)/(πx).')

example(S, 'A triangle from the pairs', 'Extra example', 'EXTRA EXAMPLE',
 '$x(t)=3\\,\\Lambda(t/2)$, with $t$ in ms: a triangle of height $3$ that reaches zero at $t=\\pm2$ ms.',
 [('(a)', 'Find $X(f)$.'), ('(b)', 'Find $X(0)$, the first zero and $X(0.25\\ \\text{kHz})$, and check $X(0)$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\Lambda(t/2)\leftrightarrow2\operatorname{sinc}^2(2f)\ \Rightarrow\ \R{X(f)=6\operatorname{sinc}^2(2f)}', 'Pair 9 and time scaling with $a=\\tfrac12$; then linearity. $f$ in kHz, $X$ in ms.', mt=0, size=30)
 + step(2, r'X(0)=\R{6\ \text{ms}},\qquad2f=1\Rightarrow\text{first zero }\R{0.5\ \text{kHz}}', '$\\operatorname{sinc}^2$ is zero where $\\operatorname{sinc}$ is.', size=30)
 + step(3, r'X(0.25)=6\operatorname{sinc}^2(0.5)=6\Big(\frac2\pi\Big)^2=\frac{24}{\pi^2}=\R{2.43\ \text{ms}}', '$\\operatorname{sinc}(0.5)=\\sin(\\pi/2)/(\\pi/2)=2/\\pi$.', size=30)
 + p('<b>Check.</b> $X(0)$ is the area of the triangle: $\\tfrac12\\times4\\times3=6$ ms.', 'tx sm', style='margin-top:6px')
 + err('Use the half-width $2$, not the full width $4$, for the scale: $\\Lambda(t/2)$ ends at $|t|=2$.'),
 below=fig('exTri', 600, 200, '$X(f)=6\\operatorname{sinc}^2(2f)$, zeros at multiples of $0.5$ kHz.'),
 aside='Extra example, new numbers. sinc(x) = sin(πx)/(πx).')

example(S, 'A sinc pulse on a carrier', 'Extra example', 'EXTRA EXAMPLE',
 '$g(t)=2\\operatorname{sinc}(1000t)\\cos(2\\pi\\,5000\\,t)$, with $t$ in s and $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.',
 [('(a)', 'Find $G(f)$.'), ('(b)', 'Give the band it fills and its height, and check $g(0)$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\operatorname{sinc}(1000t)\leftrightarrow\frac{1}{1000}\Pi\Big(\frac{f}{1000}\Big)', 'Duality gives $\\operatorname{sinc}(t)\\leftrightarrow\\Pi(f)$; time scaling with $a=1000$.', mt=0, size=30)
 + step(2, r'G(f)=\R{10^{-3}\Big[\Pi\Big(\frac{f-5000}{1000}\Big)+\Pi\Big(\frac{f+5000}{1000}\Big)\Big]}', 'Factor $2$, then the carrier makes two half copies at $\\pm5$ kHz.', size=30)
 + step(3, r'\text{band } 4.5<|f|<5.5\ \text{kHz},\qquad\text{height }\R{1\ \text{ms}}', 'Each flat band is $1000$ Hz wide; $2\\times\\tfrac12\\times10^{-3}$ s.', size=30)
 + p('<b>Check.</b> $g(0)=2$, and the area under $G$ is $2\\times1000\\times10^{-3}=2$.', 'tx sm', style='margin-top:6px')
 + err('Keep the $1/1000$ from time scaling: $\\operatorname{sinc}(1000t)$ is not $\\Pi(f/1000)$ but $\\tfrac{1}{1000}\\Pi(f/1000)$.'),
 below=fig('exSincMod', 600, 200, 'Two flat bands of height $1$ ms at $\\pm5$ kHz.'),
 aside='Extra example, new numbers.')


tryit(S, 'Try it: Fourier transform',
 '<p><b>Shows:</b> a pulse $x(t)$ with the magnitude $|X(f)|$ and the phase $\\angle X(f)$ of its transform.</p><p><b>Change:</b> the pulse (rectangle, triangle, exponential), its width from $0.3$ to $3$ ms, a delay up to $2$ ms, and a carrier up to $5$ kHz.</p><p><b>Predict, then check:</b> with the carrier off, doubling the width of a rectangle or triangle halves its first zero, and a delay changes only the phase; a carrier splits $X$ into two half-height copies centred at $\\pm f_c$.</p>',
 [('ft-rect', '$X(f)$ of $2\\,\\Pi(t/T)$, $T=1$ ms, by the integral', '$2.0000$, $1.2732$, $0.0000$, $-0.4244$ ms at $0$, $500$, $1000$, $1500$ Hz, equal to $2T\\operatorname{sinc}(fT)$'),
  ('ft-delay', 'A $1$ ms pulse delayed by $t_0=2$ ms', '$|X|=0.9836$, $0.9355$, $0.8584$ ms and phase $-1.2566$, $-2.5133$, $-3.7699$ rad at $100$, $200$, $300$ Hz; delay $2.000$ ms'),
  ('ft-carrier', '$\\Pi(t/T)\\cos(2\\pi f_ct)$, $T=1$ ms, $f_c=5$ kHz', '$|G|=0.5000$, $0.0000$, $0.5000$ ms at $-5000$, $0$, $5000$ Hz')],
 aside='Laboratory and code page of Section 1.3 on the course site; each program exists in MATLAB and Python.')
