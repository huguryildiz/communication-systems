# Section 1.1: signals and systems
part(2)
S = '1.1 · Signals and systems'
opener('1.1', 'Signals and systems', 'Five basic signals, the impulse, and the convolution integral of a linear time-invariant system.', ['PS 2.1.3', 'PS 2.1.4', 'PS 2.1.5'])

slide(S, 'Five basic signals: the pulse and the triangle',
 cols(p('Five signals recur through the course. Each one, shifted and scaled, builds the signals of the later chapters.')
      + p('The <b>rectangular pulse</b> $\\Pi(t)$ has height $1$ and width $1$. The <b>triangle</b> $\\Lambda(t)$ has height $1$ and width $2$.')
      + eq(r'\Pi(t)=\begin{cases}1,&|t|<\tfrac12\\ \tfrac12,&|t|=\tfrac12\\ 0,&\text{otherwise}\end{cases}\qquad\Lambda(t)=\begin{cases}1-|t|,&|t|\le1\\ 0,&\text{otherwise}\end{cases}', size=30)
      + p('<b>Example.</b> Find the width of $\\Pi(t/4)$.', 'tx sm f', style='margin-top:10px')
      + step(1, r'\Pi(t/4)=1\iff\big|\tfrac t4\big|<\tfrac12\iff|t|<2', 'The pulse is $1$ where its argument lies inside $(-\\tfrac12,\\tfrac12)$; multiply by $4$.', size=34, mt=4)
      + step(2, r'\text{width}=2-(-2)=\R{4}', 'Dividing $t$ by $4$ stretches the pulse four times.', size=34, mt=8),
      fig('sigPL', 760, 560, 'The pulse $\\Pi(t)$ (top) and the triangle $\\Lambda(t)$ (bottom).'),
      '1fr', '760px', 48),
 aside='PS 2.1.3. The value 1/2 at the edges of Π(t) is a convention; it does not change any integral.')

slide(S, 'Five basic signals: sinc, sign and step',
 cols(p('The <b>sinc</b>, the <b>sign</b> function and the <b>unit step</b> complete the set.')
      + eq(r'\operatorname{sinc}(t)=\frac{\sin(\pi t)}{\pi t}', size=34) + cols(eq(r'\operatorname{sgn}(t)=\begin{cases}1,&t>0\\0,&t=0\\-1,&t<0\end{cases}', size=32), eq(r'u_{-1}(t)=\begin{cases}1,&t\ge0\\0,&t<0\end{cases}', size=32), gap=24)
      + p('The step is $u_{-1}(t)$, because $u(t)$ names the modulated wave.', 'tx sm')
      + step(1, r'\operatorname{sinc}(0)=\lim_{t\to0}\frac{\sin(\pi t)}{\pi t}=\R{1}', 'The value at $t=0$ is a limit: near $t=0$, $\\sin(\\pi t)\\approx\\pi t$.', size=32, mt=2)
      + p('At a nonzero integer $k$, $\\sin(\\pi k)=0$ and $\\pi k\\neq0$, so $\\operatorname{sinc}(k)=0$. A signal that is zero for $t<0$, such as $u_{-1}(t)$, is called <b>causal</b>.', 'tx sm f', style='margin-top:12px'),
      fig('sigSSU', 760, 570, 'From the top: $\\operatorname{sinc}(t)$ with zeros at the nonzero integers, $\\operatorname{sgn}(t)$, and $u_{-1}(t)$.'),
      '1fr', '760px', 44),
 aside='PS 2.1.3. Here sinc(x) = sin(πx)/(πx).')

slide(S, 'The impulse',
 cols(p('The <b>impulse</b> $\\delta(t)$ models an event so short that only its area matters. It is the limit of narrow pulses of area $1$.')
      + eq(r'\delta(t)=\lim_{\varepsilon\to0^+}\frac1\varepsilon\,\Pi\!\left(\frac t\varepsilon\right)', 'width $\\varepsilon$, height $1/\\varepsilon$, area $\\varepsilon\\cdot\\tfrac1\\varepsilon=1$ for every $\\varepsilon>0$', size=36)
      + p('In the limit the width shrinks to zero and the area stays $1$:')
      + eq(r'\delta(t)=0\ \ \text{for}\ t\neq0,\qquad\int_{-\infty}^{\infty}\delta(t)\,\mathrm{d}t=1', size=38)
      + box('Drawing an impulse', '<p>An impulse is drawn as an arrow. The height of the arrow is its <b>weight</b>, the area it carries.</p>', f=True)
      + p('<b>Example.</b> $\\int_{-\\infty}^{t}\\delta(\\tau)\\,\\mathrm{d}\\tau$ is $0$ for $t<0$ and $1$ for $t>0$: it is the step $u_{-1}(t)$.', 'tx sm f', style='margin-top:12px'),
      fig('imp', 760, 520, 'Left: pulses $\\tfrac1\\varepsilon\\Pi(t/\\varepsilon)$ for $\\varepsilon=1,\\tfrac12,\\tfrac14$, each of area $1$. Right: the limit $\\delta(t)$, an arrow of weight $1$.'),
      '1fr', '760px', 44),
 aside='PS 2.1.3.')

slide(S, 'The sifting property',
 cols(p('The <b>sifting property</b> picks one value of a signal out of an integral, where the signal is continuous. It is the main use of the impulse.')
      + step(1, r'x(t)\,\delta(t-t_0)=x(t_0)\,\delta(t-t_0)', 'The impulse is zero except at $t_0$. There, $x(t)$ equals the constant $x(t_0)$.', size=36, mt=4)
      + step(2, r'\begin{aligned}\int_{-\infty}^{\infty}x(t)\,\delta(t-t_0)\,\mathrm{d}t&=x(t_0)\int_{-\infty}^{\infty}\delta(t-t_0)\,\mathrm{d}t\\&=\R{x(t_0)}\end{aligned}', 'The constant leaves the integral. The shifted impulse still has area $1$.', size=36)
      + p('<b>Example.</b> Find $\\int_{-\\infty}^{\\infty}(t^2+1)\\,\\delta(t-2)\\,\\mathrm{d}t$.', 'tx sm f', style='margin-top:14px')
      + eq(r'\int_{-\infty}^{\infty}(t^2+1)\,\delta(t-2)\,\mathrm{d}t=2^2+1=\R{5}', 'sifting keeps the value of $t^2+1$ at $t=2$', size=34, style='margin-top:4px'),
      fig('sift', 760, 440, 'The signal $x(t)=1+0.8\\sin(\\pi t/2)$ (dashed) times $\\delta(t-1)$: an impulse at $t=1$ of weight $x(1)=1.8$.'),
      '1fr', '760px', 44),
 aside='PS 2.1.3.')

CAUSAL = box('Causal and stable', '<p><b>Causal</b>: $h(t)=0$ for $t<0$. <b>Stable</b>: $\\int_{-\\infty}^{\\infty}|h(t)|\\,\\mathrm{d}t<\\infty$, so a bounded input gives a bounded output.</p>', 'green', f=True)
slide(S, 'Linear time-invariant systems',
 cols(p('A <b>system</b> turns an input signal $x(t)$ into an output signal $y(t)$.')
      + box('LTI system', '<p><b>Linear</b>: a weighted sum of inputs gives the same weighted sum of outputs. <b>Time-invariant</b>: a delayed input gives the same output, delayed.</p>')
      + p('The <b>impulse response</b> $h(t)$ is the output for the input $\\delta(t)$. It fixes the output for every input, through the <b>convolution integral</b>:', style='margin-top:14px')
      + eq(r'y(t)=x(t)*h(t)=\int_{-\infty}^{\infty}x(\tau)\,h(t-\tau)\,\mathrm{d}\tau', size=38)
      + p('<b>Example.</b> $h(t)=e^{-3t}u_{-1}(t)$ is zero for $t<0$, so it is causal. And $\\int_0^{\\infty}e^{-3t}\\,\\mathrm{d}t=\\big[-\\tfrac13e^{-3t}\\big]_0^{\\infty}=\\tfrac13$ is finite, so it is stable.', 'tx sm f', style='margin-top:10px'),
      fig('lti', 760, 450, 'An LTI system answers $\\delta(t)$ with $h(t)$ and any input with $x(t)*h(t)$. Here $h(t)=3e^{-3t}u_{-1}(t)$, of area $1$.')
      + CAUSAL,
      '1fr', '760px', 44),
 aside='PS 2.1.4 and PS 2.1.5. The stability test on h(t) is stated, not proved.')

slide(S, 'The convolution integral (derivation)',
 p('The integral follows from the sifting property, linearity and time invariance. First write the input as a sum of impulses.')
 + step(1, r'\begin{aligned}x(t)*\delta(t-t_0)&=\int_{-\infty}^{\infty}x(\tau)\,\delta(t-t_0-\tau)\,\mathrm{d}\tau=\int_{-\infty}^{\infty}x(\tau)\,\delta\big(\tau-(t-t_0)\big)\,\mathrm{d}\tau\\&=x(t-t_0)\end{aligned}',
        'The impulse is even, so its argument may change sign. Sifting in $\\tau$ keeps the value at $\\tau=t-t_0$. With $t_0=0$: $x(t)=\\int x(\\tau)\\,\\delta(t-\\tau)\\,\\mathrm{d}\\tau$, impulses of weight $x(\\tau)\\,\\mathrm{d}\\tau$.', size=28, mt=2)
 + step(2, r'\begin{aligned}y(t)&=\mathcal{T}\Big[\int_{-\infty}^{\infty}x(\tau)\,\delta(t-\tau)\,\mathrm{d}\tau\Big]=\int_{-\infty}^{\infty}x(\tau)\,\mathcal{T}\big[\delta(t-\tau)\big]\,\mathrm{d}\tau\\&=\R{\int_{-\infty}^{\infty}x(\tau)\,h(t-\tau)\,\mathrm{d}\tau}\end{aligned}',
        '$\\mathcal{T}$ is the system. Linearity moves it inside the weighted sum. Time invariance turns its answer to $\\delta(t-\\tau)$ into $h(t-\\tau)$, a copy of $h$ moved to $\\tau$.', size=28)
 + cols(box('Example', '<p>A system has $h(t)=\\delta(t-3)$. By Step 1 with $t_0=3$, $y(t)=x(t)*\\delta(t-3)=x(t-3)$: the system is a <b>delay</b> of $3$.</p>', 'green', f=True),
        err('Do not convolve without flipping: the integrand holds $h(t-\\tau)$, the impulse response reversed in $\\tau$ and moved to $t$.'), gap=40, align='start'),
 aside='PS 2.1.5. The evenness of the impulse, δ(−t) = δ(t), is used in Step 1.')

CONV_GIVEN = '$x(t)=2\\,\\Pi(t/2)$, of height $2$ and width $2$, and $h(t)=\\Pi(t-\\tfrac12)$, of height $1$ and width $1$.'
CONV_FIND = [('(a)', 'Find and sketch $y(t)=x(t)*h(t)$.'), ('(b)', 'Find the largest value of $y(t)$.')]
example(S, 'Example 1.1: convolving two pulses', 'Example 1.1 · part 1 of 3', 'EXAMPLE 1.1', CONV_GIVEN, CONV_FIND, [0],
 sol('SOLUTION (a): SET-UP')
 + p('<b>Method.</b> Flip $h$, slide it across $x$, and integrate the product over the overlap. Both signals are constant where they are nonzero.', 'tx sm', style='margin:0 0 4px')
 + step(1, r'\begin{aligned}y(t)&=\int_{-\infty}^{\infty}x(\tau)\,h(t-\tau)\,\mathrm{d}\tau=\int_{[-1,1]\cap[t-1,t]}2\,\mathrm{d}\tau\end{aligned}', '$x(\\tau)=2$ on $[-1,1]$. $h(t-\\tau)=1$ where $0<t-\\tau<1$, that is on $[t-1,t]$.', mt=4, size=32)
 + cols(step(2, r'\begin{array}{ll}t<-1:&\text{no overlap}\\-1\le t<0:&[-1,t]\\0\le t<1:&[t-1,t]\\1\le t<2:&[t-1,1]\\t\ge2:&\text{no overlap}\end{array}', 'The window $[t-1,t]$ enters $[-1,1]$ at $t=-1$ and leaves at $t=2$.', size=29),
        fig('exConvK', 430, 260, 'Dashed: $x(t)$ and $h(t)$.'), '1fr', '430px', 20),
 aside='Example 1.1, part 1: the set-up.')

example(S, 'Example 1.1: convolving two pulses', 'Example 1.1 · part 2 of 3', 'EXAMPLE 1.1', CONV_GIVEN, CONV_FIND, [0],
 sol('SOLUTION (a): EACH CASE')
 + step(3, r'-1\le t<0:\quad y(t)=\int_{-1}^{t}2\,\mathrm{d}\tau=2\big(t-(-1)\big)=\R{2(t+1)}', 'Entering: the overlap runs from the left edge of $x$ to the right edge of the window.', mt=0, size=32)
 + step(4, r'0\le t<1:\quad y(t)=\int_{t-1}^{t}2\,\mathrm{d}\tau=2\big(t-(t-1)\big)=\R{2}', 'Inside: the whole window lies in $[-1,1]$, so the overlap has its full length $1$.', size=32)
 + step(5, r'1\le t<2:\quad y(t)=\int_{t-1}^{1}2\,\mathrm{d}\tau=2\big(1-(t-1)\big)=\R{2(2-t)}', 'Leaving: from the left edge of the window to the right edge of $x$. Outside $-1\\le t<2$, $y(t)=0$.', size=32),
 aside='Example 1.1, part 2: the integral in each case of overlap.')

example(S, 'Example 1.1: convolving two pulses', 'Example 1.1 · part 3 of 3', 'EXAMPLE 1.1', CONV_GIVEN, CONV_FIND, [0, 1],
 sol('SOLUTION AND CHECK')
 + cols(eq(r'y(t)=\begin{cases}2(t+1),&-1\le t<0\\2,&0\le t<1\\2(2-t),&1\le t<2\\0,&\text{otherwise}\end{cases}', 'a ramp up, a flat top, a ramp down: a trapezoid', size=32)
        + p('(b) The largest value is $\\R{2}$, on $0\\le t\\le1$.', 'tx sm'),
        fig('exConv', 430, 260, 'Green: $y(t)$, from $t=-1$ to $t=2$.'), '1fr', '430px', 20)
 + p('<b>Check.</b> Area of $y$ = (area of $x$)(area of $h$) $=4\\times1=4$. The trapezoid: $\\tfrac12\\cdot1\\cdot2+1\\cdot2+\\tfrac12\\cdot1\\cdot2=4$.', 'tx sm', style='margin-top:4px'),
 below=err('Use the sum of the widths, $2+1=3$, not the larger width, for the width of $y$.', ),
 aside='Example 1.1, part 3: the answer, its sketch and the area check.')

example(S, 'The step response of a system', 'Extra example', 'EXTRA EXAMPLE',
 'An LTI system has $h(t)=4e^{-2t}u_{-1}(t)$, with $t$ in s. The input is the step $x(t)=u_{-1}(t)$.',
 [('(a)', 'Find the output $y(t)$.'), ('(b)', 'Find $y(0.5)$ and the value $y(t)$ settles at.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'y(t)=\int_{-\infty}^{\infty}u_{-1}(\tau)\,4e^{-2(t-\tau)}u_{-1}(t-\tau)\,\mathrm{d}\tau=\int_{0}^{t}4e^{-2(t-\tau)}\,\mathrm{d}\tau,\quad t\ge0', '$u_{-1}(\\tau)=1$ for $\\tau\\ge0$ and $u_{-1}(t-\\tau)=1$ for $\\tau\\le t$. For $t<0$ there is no overlap and $y=0$.', mt=0, size=29)
 + step(2, r'\begin{aligned}y(t)&=4e^{-2t}\Big[\frac{e^{2\tau}}{2}\Big]_0^t=2e^{-2t}\big(e^{2t}-1\big)=\R{2\big(1-e^{-2t}\big)u_{-1}(t)}\end{aligned}', '$e^{-2t}$ does not depend on $\\tau$, so it leaves the integral.', size=29)
 + step(3, r'y(0.5)=2\big(1-e^{-1}\big)=\R{1.264},\qquad y(t)\to\R{2}\ \ (t\to\infty)', 'Use $e^{-1}=0.3679$. The final value $2$ equals the area of $h$: $\\int_0^\\infty4e^{-2t}\\,\\mathrm{d}t=2$.', size=29),
 below=fig('stepResp', 600, 225, 'The step (dashed), $h(t)$ (amber) and the output $y(t)$ (green), which rises to $2$.'),
 aside='Extra example, new numbers.')

example(S, 'Causal or stable?', 'Extra example', 'EXTRA EXAMPLE',
 'Three LTI systems have $h_1(t)=5e^{-2t}u_{-1}(t)$, $h_2(t)=e^{3t}u_{-1}(-t)$ and $h_3(t)=u_{-1}(t-1)$.',
 [('(a)', 'Which systems are causal?'), ('(b)', 'Which systems are stable?')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\int_{-\infty}^{\infty}|h_1|\,\mathrm{d}t=\int_0^{\infty}5e^{-2t}\,\mathrm{d}t=\Big[-\tfrac52e^{-2t}\Big]_0^{\infty}=\R{2.5}', '$h_1=0$ for $t<0$: causal. Its area is finite: stable.', mt=0, size=29)
 + step(2, r'\int_{-\infty}^{\infty}|h_2|\,\mathrm{d}t=\int_{-\infty}^{0}e^{3t}\,\mathrm{d}t=\Big[\tfrac13e^{3t}\Big]_{-\infty}^{0}=\R{\tfrac13}', '$h_2\\neq0$ for $t<0$: <b>not causal</b>. Its area is finite: stable.', size=29)
 + step(3, r'\int_{-\infty}^{T}|h_3|\,\mathrm{d}t=\int_{1}^{T}1\,\mathrm{d}t=T-1\ \to\ \R{\infty}', '$h_3=0$ for $t<1$, so also for $t<0$: causal. The area grows without bound: <b>not stable</b>.', size=29)

 + p('Causal: $h_1$ and $h_3$. Stable: $h_1$ and $h_2$. Only $h_1$ is both.', 'tx sm', style='margin-top:10px'),
 below=err('Test the area of $|h(t)|$, not how long $h(t)$ lasts: $e^{-2t}u_{-1}(t)$ never ends and has area $\\tfrac12$.', style='margin-top:4px'),
 aside='Extra example, new numbers.')

example(S, 'Convolving with impulses', 'Extra example', 'EXTRA EXAMPLE',
 'Find $y(t)=\\Lambda(t)*\\big[2\\,\\delta(t-1)+\\delta(t+2)\\big]$.',
 [('(a)', 'Write $y(t)$ with shifted triangles.'), ('(b)', 'Find $y(1)$, $y(-2)$ and $y(0.5)$, and check the area.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'y(t)=2\,\Lambda(t)*\delta(t-1)+\Lambda(t)*\delta(t+2)=\R{2\,\Lambda(t-1)+\Lambda(t+2)}', 'Convolution is linear, and $x(t)*\\delta(t-t_0)=x(t-t_0)$: each impulse places a copy of $\\Lambda$ at its position.', mt=0, size=29)
 + step(2, r'\begin{aligned}y(1)&=2\Lambda(0)+\Lambda(3)=\R{2},\quad y(-2)=2\Lambda(-3)+\Lambda(0)=\R{1}\\ y(0.5)&=2\Lambda(-0.5)+\Lambda(2.5)=2(0.5)+0=\R{1}\end{aligned}', 'Use $\\Lambda(t)=1-|t|$ for $|t|\\le1$ and $0$ elsewhere.', size=29)
 + step(3, r'\int y\,\mathrm{d}t=\Big(\int\Lambda\,\mathrm{d}t\Big)(2+1)=1\cdot3=3', 'Check: the area of a convolution is the product of the areas.', size=29),
 below=fig('impConv', 600, 225, 'The copies $2\\Lambda(t-1)$ and $\\Lambda(t+2)$ (green) at the impulses (amber).'),
 aside='Extra example, new numbers.')


tryit(S, 'Try it: convolution',
 '<p><b>Shows:</b> $x(\\tau)$ and the flipped, shifted $h(t-\\tau)$; their product; and the output $y(t)$ built up to the chosen $t$.</p><p><b>Change:</b> the pair of signals ($\\Pi*\\Pi$; the pair of Example 1.1; $e^{-2t}u_{-1}(t)*\\Pi(t-\\tfrac12)$) and the shift $t$ (for Example 1.1 from $-2$ to $3$).</p><p><b>Predict, then check:</b> for Example 1.1 at $t=0.5$ the overlap is $[-0.5,\\,0.5]$ and $y=2$.</p>',
 [('conv-pulses', 'Example 1.1 as a sum with step $1$ ms', '$y(-0.5)=1.00$, $y(0.5)=2.00$, $y(1.5)=1.00$; area $4.000$'),
  ('impulse-sift', '$(t^2+1)$ times a pulse of area $1$ and width $\\varepsilon$ at $t=2$', '$5.083333$, $5.000833$, $5.000008$ for $\\varepsilon=1$, $0.1$, $0.01$; limit $5$'),
  ('lti-stable', 'Area of $|h|$ up to $T$ for $e^{-3t}u_{-1}(t)$ and $u_{-1}(t)$', '$0.3167$, $0.3333$, $0.3333$ for the exponential at $T=1$, $10$, $100$; $T$ for the step, so only the first is stable')],
 aside='Laboratory and code page of Section 1.1 on the course site; each program exists in MATLAB and Python.')
