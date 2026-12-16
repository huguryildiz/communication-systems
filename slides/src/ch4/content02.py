# Section 4.2: random processes and their averages
part(2)
S = '4.2 · Random processes and their averages'
opener('4.2', 'Random processes and their averages', 'A random waveform, described by averages over all the waveforms that could have appeared.', ['PS 5.2', 'PS 5.2.1'])

slide(S, 'Random processes',
 cols(p('A noise voltage is not one known waveform. It is one of many waveforms that could have appeared. A <b>random process</b> gives a whole waveform to each outcome of an experiment.')
      + p('The waveform for one outcome is a <b>sample function</b>. All of them together, with their probabilities, form the <b>ensemble</b>.')
      + eq(r'X(t)=\cos(2\pi f_0t+\Theta),\qquad\Theta\ \text{uniform on }[0,2\pi)', 'each value $\\theta$ of the phase gives one sample function $\\cos(2\\pi f_0t+\\theta)$, an ordinary cosine', size=36)
      + p('Fix one time $t_0$. Each outcome now gives one number, so $X(t_0)$ is a <b>random variable</b> with its own distribution.')
      + eq(r'X(t_0)=\cos(2\pi f_0t_0+\Theta)', size=38)
      + p('<b>Example.</b> Once one sample function $x_1(t)$ is drawn, the outcome is fixed and $x_1(t)$ is an ordinary function of time. The randomness is in which waveform appears.', 'tx sm'),
      fig('ensemble', 760, 620, 'Four sample functions of $\\cos(2\\pi t+\\Theta)$, one for each value of the phase. The dots at $t_0=0.6$ s are four values of the one random variable $X(t_0)$.'),
      '1fr', '760px', 44),
 aside='PS 5.2.')

slide(S, 'Mean and autocorrelation',
 cols(p('A random process is described by averages over the ensemble. The <b>mean</b> averages the values of all sample functions at one time $t$.')
      + eq(r'm_X(t)=E[X(t)]=\int_{-\infty}^{\infty}x\,f_{X(t)}(x)\,\mathrm{d}x', 'the mean is a function of $t$, not one number', size=36)
      + p('The mean says nothing about how fast the process changes. The <b>autocorrelation</b> measures how two samples, at $t_1$ and $t_2$, move together.')
      + eq(r'R_X(t_1,t_2)=E[X(t_1)X(t_2)],\qquad R_X(t,t)=E[X^2(t)]', 'at $t_1=t_2=t$ it is the mean square: the power of the process at time $t$', size=36)
      + p('The <b>autocovariance</b> removes the means: $C_X(t_1,t_2)=R_X(t_1,t_2)-m_X(t_1)\\,m_X(t_2)$.', 'tx sm')
      + p('For many processes $R_X$ falls as the two times move apart: samples far apart stop moving together.', 'tx sm'),
      fig('ensM0', 720, 300, 'Eight sample functions with $\\Theta$ uniform on $[0,2\\pi)$, and the ensemble mean (violet), which is $0$.')
      + fig('ensM1', 720, 300, 'The same with $\\Theta$ uniform on $[0,\\pi)$. The mean now changes with $t$.', style='margin-top:6px'),
      '1fr', '720px', 44),
 aside='PS 5.2.1.')

slide(S, 'The mean of a sinusoid with a half-range phase',
 cols(p('Take $X(t)=\\cos(2\\pi t+\\Theta)$ with $\\Theta$ uniform on $[0,\\pi)$. The density of $\\Theta$ is $1/\\pi$ on that interval.')
      + step(1, r'm_X(t)=\frac1\pi\int_0^{\pi}\cos(2\pi t+\theta)\,\mathrm{d}\theta', 'The expectation of a function of $\\Theta$ is its integral against the density of $\\Theta$.', mt=4)
      + step(2, r'=\frac1\pi\Bigl[\sin(2\pi t+\theta)\Bigr]_0^{\pi}=\frac1\pi\bigl[\sin(2\pi t+\pi)-\sin(2\pi t)\bigr]', 'The antiderivative of $\\cos(2\\pi t+\\theta)$ in $\\theta$ is $\\sin(2\\pi t+\\theta)$.', size=36)
      + step(3, r'=\R{-\frac2\pi\sin(2\pi t)}', 'Use $\\sin(\\phi+\\pi)=-\\sin\\phi$.'),
      box('Result', '<p>With half the range of phases the mean depends on $t$. With the full range $[0,2\\pi)$ the same steps give $0$, because the sine takes the same value at both ends.</p>', 'green')
      + err('Find the mean from the density of the phase. Do not assume that a random phase always gives a mean of $0$.'),
      '1fr', '560px', 48, 'start'),
 aside='PS 5.2.1. The process of the lower figure on the previous slide.')

G44 = '$X(t)=3\\cos(2\\pi 60t+\\Theta)$ V, with $\\Theta$ uniform on $[0,2\\pi)$.'
F44 = [('(a)', 'Find $m_X(t)$.'), ('(b)', 'Find $R_X(t_1,t_2)$.')]
example(S, 'Example 4.4: a random-phase sinusoid', 'Example 4.4 · part 1 of 2', 'EXAMPLE 4.4', G44, F44, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> $\\Theta$ has density $f_\\Theta(\\theta)=1/(2\\pi)$ on $[0,2\\pi)$, an area of $1$. The expectation of a function of $\\Theta$ is its integral against $f_\\Theta$.', 'tx sm')
 + step(1, r'\begin{aligned}m_X(t)&=\int_0^{2\pi}3\cos(2\pi 60t+\theta)\,\frac{\mathrm{d}\theta}{2\pi}\\&=\frac{3}{2\pi}\Bigl[\sin(2\pi 60t+\theta)\Bigr]_0^{2\pi}=\R{0}\end{aligned}', 'The sine has period $2\\pi$, so the two ends cancel.', mt=4, size=34)
 + p('At every time the distribution of $X(t)$ is symmetric about $0$.', 'tx sm', style='margin-top:10px'),
 below=fig('exPhSf', 600, 200, ''),
 aside='Example 4.4, part 1. Five sample functions and the ensemble mean $m_X(t)$ (violet).')

example(S, 'Example 4.4: a random-phase sinusoid', 'Example 4.4 · part 2 of 2', 'EXAMPLE 4.4', G44, F44, [1],
 sol('SOLUTION (b)')
 + step(2, r'\begin{aligned}X(t_1)X(t_2)&=9\cos(\alpha_1+\Theta)\cos(\alpha_2+\Theta)\\&=\tfrac92\cos(\alpha_1-\alpha_2)+\tfrac92\cos(\alpha_1+\alpha_2+2\Theta)\end{aligned}', 'Write $\\alpha_i=2\\pi 60t_i$. Use $\\cos a\\cos b=\\tfrac12[\\cos(a-b)+\\cos(a+b)]$: $\\Theta$ moves into one term.', mt=4, size=30)
 + step(3, r'E[\cos(\beta+2\Theta)]=\int_0^{2\pi}\cos(\beta+2\theta)\,\frac{\mathrm{d}\theta}{2\pi}=\frac{1}{4\pi}\bigl[\sin(\beta+2\theta)\bigr]_0^{2\pi}=0', 'Write $\\beta=\\alpha_1+\\alpha_2$. The sine takes the same value at both limits.', size=29)
 + step(4, r'R_X(t_1,t_2)=\tfrac92\cos(\alpha_1-\alpha_2)=\R{4.5\cos\bigl(2\pi 60(t_1-t_2)\bigr)}\ \text{V}^2', 'The first term holds no $\\Theta$, so it is its own mean.', size=30)
 + p('<b>Check.</b> $R_X(t,t)=4.5$ V$^2=A^2/2$, the power of a sinusoid of amplitude $3$ V.', 'tx sm', style='margin-top:6px')
 + err('With $\\Theta$ uniform on $[0,\\pi)$ the mean is $m_X(t)=-\\tfrac{6}{\\pi}\\sin(2\\pi 60t)$, not $0$. Always find it from the density.'),
 below=fig('exPhR', 600, 200, ''),
 aside='Example 4.4, part 2. R_X peaks at tau = 0 with the power 4.5 V^2.')

G45 = '$X(t)=A\\cos(2\\pi 50t+\\Theta)$. $A$ is uniform on $[0,2]$, $\\Theta$ is uniform on $[0,2\\pi)$, and the two are independent.'
F45 = [('(a)', 'Find $m_X(t)$.'), ('(b)', 'Find $R_X(t_1,t_2)$ and $E[X^2(t)]$.')]
example(S, 'Example 4.5: random amplitude and phase', 'Example 4.5 · part 1 of 2', 'EXAMPLE 4.5', G45, F45, [0, 1],
 sol('SOLUTION (a), (b)')
 + p('<b>Method.</b> Independence splits each expectation into an $A$ part and a $\\Theta$ part. The $\\Theta$ part is the random-phase result of Example 4.4.', 'tx sm')
 + step(1, r'm_X(t)=E[A]\,E[\cos(2\pi 50t+\Theta)]=1\cdot0=\R{0}', 'Independent variables: the mean of a product is the product of the means. $E[A]=(0+2)/2=1$, the midpoint.', mt=4, size=32)
 + step(2, r'\begin{aligned}R_X(t_1,t_2)&=E[A^2]\,E[\cos(\alpha_1+\Theta)\cos(\alpha_2+\Theta)]\\&=E[A^2]\cdot\tfrac12\cos\bigl(100\pi(t_1-t_2)\bigr)\end{aligned}', 'Write $\\alpha_i=2\\pi 50t_i$. The phase factor is the random-phase result with amplitude $1$.', size=32),
 below=fig('exAmSf', 600, 200, ''),
 aside='Example 4.5, part 1. Each sample function has its own height A between 0 and 2 and its own phase.')

example(S, 'Example 4.5: random amplitude and phase', 'Example 4.5 · part 2 of 2', 'EXAMPLE 4.5', G45, F45, [1],
 sol('SOLUTION (b)')
 + step(3, r'E[A^2]=\int_0^2a^2\cdot\tfrac12\,\mathrm{d}a=\Bigl[\frac{a^3}{6}\Bigr]_0^2=\frac86=\frac43', '$A$ has density $\\tfrac12$ on $[0,2]$.', mt=4, size=32)
 + step(4, r'R_X(\tau)=\tfrac12\cdot\tfrac43\cos(100\pi\tau)=\R{\tfrac23\cos(100\pi\tau)},\qquad E[X^2(t)]=R_X(0)=\R{\tfrac23}', 'Put $E[A^2]$ into Step 2, with $\\tau=t_1-t_2$.', size=30)
 + p('<b>Check.</b> A uniform variable on an interval of length $2$ has variance $2^2/12=\\tfrac13$. So $E[A^2]=\\operatorname{VAR}(A)+(E[A])^2=\\tfrac13+1=\\tfrac43$.', 'tx sm', style='margin-top:10px')
 + err('Use $E[A^2]=\\tfrac43$, not $(E[A])^2=1$. The wrong value gives the power $\\tfrac12$ in place of $\\tfrac23$.'),
 below=fig('exAmR', 600, 200, ''),
 aside='Example 4.5, part 2. The dashed red curve uses (E[A])^2 = 1 and is too small.')

GBW = 'A data line sends bits of length $T=1$ ms. Each bit is $+A$ or $-A$ with $A=2$ V, equally likely and independent of the others. The bit stream extends over all time. Its timing offset $t_d$ is uniform on $[0,T)$ and independent of the bits.'
FBW = [('(a)', 'Find $m_X(t)$.'), ('(b)', 'Find $R_X(\\tau)$ for $|\\tau|\\ge T$ and for $|\\tau|<T$.')]
example(S, 'A random binary wave', 'Extra example · part 1 of 2', 'EXTRA EXAMPLE', GBW, FBW, [0, 1],
 sol('SOLUTION (a), (b) for $|\\tau|\\ge T$')
 + step(1, r'm_X(t)=\tfrac12(+A)+\tfrac12(-A)=\R{0}', 'At any time $X(t)$ is the level of one bit: $\\pm A$ with probability $\\tfrac12$ each.', mt=0, size=34)
 + step(2, r'R_X(t_1,t_2)=E[X(t_1)]\,E[X(t_2)]=0\quad\text{for}\ |t_1-t_2|\ge T', 'Samples at least $T$ apart lie in different bits. Different bits are independent, each with mean $0$.', size=34)
 + p('For $|\\tau|<T$ the two samples may or may not lie in the same bit. Whether they do depends on where the random start $t_d$ puts the bit boundaries.', 'tx sm', style='margin-top:12px'),
 below=fig('bwave', 600, 180, ''),
 aside='Extra example, new numbers. One sample function: the levels are random and the start t_d is random.')

example(S, 'A random binary wave', 'Extra example · part 2 of 2', 'EXTRA EXAMPLE', GBW, FBW, [1],
 sol('SOLUTION (b) for $|\\tau|<T$')
 + step(3, r'P(\text{boundary between }t_1\text{ and }t_2)=\frac{|\tau|}{T},\quad|\tau|<T', 'The boundaries are $T$ apart and $t_d$ is uniform, so a boundary falls in an interval of length $|\\tau|$ with probability $|\\tau|/T$.', mt=0, size=32)
 + step(4, r'E[X(t_1)X(t_2)]=A^2\Bigl(1-\frac{|\tau|}{T}\Bigr)+0\cdot\frac{|\tau|}{T}', 'Total expectation over the two cases. In one bit the product is $(\\pm A)^2=A^2$. Across a boundary it averages to $0$, as in Step 2.', size=32)
 + step(5, r'R_X(\tau)=\R{4\Bigl(1-\frac{|\tau|}{T}\Bigr)}\ \text{V}^2,\ \ |\tau|<T;\qquad 0\ \ \text{otherwise}', 'Put $A^2=4$ V$^2$. It depends only on $\\tau$: a triangle of height $4$ and half-width $T=1$ ms.', size=30)
 + p('<b>Check.</b> $R_X(0)=A^2=4$ V$^2$: the wave is always at $\\pm2$ V. Example 4.8 uses this triangle, $4\\Lambda(\\tau/T)$, as its input.', 'tx sm', style='margin-top:8px'),
 below=fig('bwaveR', 600, 180, ''),
 aside='Extra example, new numbers.')

example(S, 'A sinusoid on a constant level', 'Extra example', 'EXTRA EXAMPLE',
 '$X(t)=1+2\\cos(2\\pi 100t+\\Theta)$ V, with $\\Theta$ uniform on $[0,2\\pi)$.',
 [('(a)', 'Find $m_X(t)$.'), ('(b)', 'Find $R_X(t_1,t_2)$ and the power $E[X^2(t)]$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'm_X(t)=1+2E[\cos(2\pi 100t+\Theta)]=1+0=\R{1\ \text{V}}', 'The mean of a sum is the sum of the means; the random-phase cosine has mean $0$.', mt=0, size=32)
 + step(2, r'\begin{aligned}X(t_1)X(t_2)&=1+2\cos(\alpha_1+\Theta)+2\cos(\alpha_2+\Theta)\\&\quad+4\cos(\alpha_1+\Theta)\cos(\alpha_2+\Theta)\end{aligned}', 'Expand the product, with $\\alpha_i=2\\pi 100t_i$.', size=32)
 + step(3, r'R_X(t_1,t_2)=1+0+0+\tfrac42\cos(\alpha_1-\alpha_2)=\R{1+2\cos(200\pi\tau)}\ \text{V}^2', 'Single cosines average to $0$; the product gives $\\tfrac{A^2}{2}\\cos$ (Example 4.4). Here $\\tau=t_1-t_2$.', size=30)
 + p('<b>Power.</b> $E[X^2(t)]=R_X(0)=1+2=3$ V$^2$: the constant gives $m_X^2=1$ and the sinusoid $2^2/2=2$.', 'tx sm', style='margin-top:10px')
 + err('Keep the constant term $m_X^2=1$ in $R_X$. Without it the power comes out as $2$ V$^2$.'),
 aside='Extra example, new numbers. A nonzero mean adds the constant m_X^2 to the autocorrelation.')

example(S, 'A random ramp', 'Extra example', 'EXTRA EXAMPLE',
 '$X(t)=At$ for $t\\ge0$, with $A$ uniform on $[0,1]$.',
 [('(a)', 'Find $m_X(t)$ and $R_X(t_1,t_2)$.'), ('(b)', 'Find the power $E[X^2(t)]$ at $t=2$ s.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'm_X(t)=E[A]\,t=\R{\tfrac t2}', 'Only $A$ is random; $t$ is a fixed number in the average. $E[A]=\\tfrac12$, the midpoint.', mt=0, size=34)
 + step(2, r'E[A^2]=\int_0^1a^2\,\mathrm{d}a=\Bigl[\frac{a^3}{3}\Bigr]_0^1=\frac13', '$A$ has density $1$ on $[0,1]$.', size=32)
 + step(3, r'R_X(t_1,t_2)=E[At_1\cdot At_2]=E[A^2]\,t_1t_2=\R{\tfrac13t_1t_2}', 'Take the fixed times out of the expectation.', size=32)
 + step(4, r'E[X^2(2)]=R_X(2,2)=\tfrac13\cdot2\cdot2=\R{\tfrac43}', 'The power at time $t$ is $R_X(t,t)=t^2/3$; it grows with $t$.', size=32)
 + p('Each sample function is a straight line through the origin. The mean and the power both change with $t$.', 'tx sm', style='margin-top:8px'),
 below=fig('ramp', 600, 200, ''),
 aside='Extra example, new numbers. A process whose averages change with time.')

tryit(S, 'Try it: random processes on the course site',
 '<p><b>Laboratory: ensemble averages.</b> Pick a process and the size of the ensemble. Average the samples at one time to estimate the mean, and the products at two times to estimate the autocorrelation. Compare with the exact values.</p>'
 '<p><b>Change:</b> grow the ensemble from $10$ to $500$ sample functions and watch the estimates settle.</p>',
 [('The mean of a random-phase sinusoid', '$10^5$ sample functions of $3\\cos(2\\pi 60t+\\Theta)$, averaged at $t=1/240$ s, for a phase on $[0,2\\pi)$ and on $[0,\\pi)$.', 'exact mean: $0$ (full range), $-1.910$ (half range)'),
  ('The autocorrelation of a random amplitude and phase', '$2\\times10^5$ pairs $(A,\\Theta)$; averages $X(t_1)X(t_2)$ at two times $2$ ms apart.', '$R_X(2\\ \\text{ms})=0.539$, $E[X^2]=0.667$'),
  ('A mean that changes with time', 'The half-range mean $-\\tfrac6\\pi\\sin(2\\pi 60t)$, estimated at four times.', '$m_X=-0.703$, $-1.307$, $-1.906$, $-1.472$ at $1$, $2$, $4$, $6$ ms')],
 aside='The laboratory runs on the course site. The Python programs run there; the MATLAB versions run in MATLAB.')
