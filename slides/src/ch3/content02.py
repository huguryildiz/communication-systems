# Section 3.2: angle modulation by a tone
part(2)
S = '3.2 · Angle modulation by a tone'
opener('3.2', 'Angle modulation by a tone', 'A tone gives a set of lines whose heights are Bessel functions. The power stays the same, and Carson\'s rule gives the band.', ['PS 4.2.1'])

slide(S, 'A tone gives lines (1/2)',
 p('A tone makes the phase $\\phi(t)$ periodic, and that makes the spectrum a set of lines. Take the FM form with $\\beta=\\beta_f$; PM follows on a later slide.')
 + step(1, r's(t)=A_c\cos\big(2\pi f_ct+\beta\sin(2\pi f_mt)\big)=\mathrm{Re}\big[A_c\,e^{j2\pi f_ct}\,e^{j\beta\sin(2\pi f_mt)}\big]', 'Use $\\cos x=\\mathrm{Re}[e^{jx}]$ and $e^{j(x+y)}=e^{jx}e^{jy}$.', size=36, mt=4)
 + step(2, r'e^{j\beta\sin(2\pi f_mt)}=\sum_{n=-\infty}^{\infty}c_n\,e^{j2\pi nf_mt}', 'The second exponential repeats every $T_m=1/f_m$, so it has a Fourier series with harmonics at $nf_m$.', size=36)
 + step(3, r'c_n=f_m\int_0^{1/f_m}e^{j\beta\sin(2\pi f_mt)}\,e^{-j2\pi nf_mt}\,\mathrm{d}t=\frac{1}{2\pi}\int_0^{2\pi}e^{j(\beta\sin u-nu)}\,\mathrm{d}u=J_n(\beta)', 'The analysis formula, then $u=2\\pi f_mt$: $\\mathrm{d}u=2\\pi f_m\\,\\mathrm{d}t$, limits $0$ and $2\\pi$. The last integral defines the <b>Bessel function</b> $J_n(\\beta)$ of order $n$. It holds no $f_m$.', size=34),
 aside='PS 4.2.1.')

slide(S, 'A tone gives lines (2/2)',
 cols(step(4, r'\begin{aligned}s(t)&=\mathrm{Re}\Big[A_c\sum_{n}J_n(\beta)\,e^{j2\pi(f_c+nf_m)t}\Big]\\&=\sum_{n=-\infty}^{\infty}A_cJ_n(\beta)\cos\big(2\pi(f_c+nf_m)t\big)\end{aligned}', 'Put the series back. The exponentials multiply, so their frequencies add. $J_n(\\beta)$ is real, so each term gives a cosine.', size=32, mt=0)
      + step(5, r'S(f)=\sum_{n=-\infty}^{\infty}\frac{A_cJ_n(\beta)}{2}\big[\delta(f-f_c-nf_m)+\delta(f+f_c+nf_m)\big]', 'A cosine of amplitude $A$ at $f_0$ has the transform $\\tfrac A2[\\delta(f-f_0)+\\delta(f+f_0)]$.', size=30)
      + box('Infinitely many lines', '<p>One tone gives lines at $f_c+nf_m$ for every integer $n$, so the bandwidth is infinite. The lines die out beyond $|n|\\approx\\beta+1$.</p>', 'green', f=True),
      fig('lines2', 760, 300, 'The two-sided spectrum for $A_c=1$, $f_c=100$ kHz, $f_m=5$ kHz, $\\beta=2$. Each impulse has weight $J_n(2)/2$; the carrier lines are violet. The axis is broken between $-70$ and $70$ kHz.')
      + fig('expSer', 760, 230, 'The coefficients $c_n=J_n(2)$ of $e^{j2\\sin(2\\pi f_mt)}$. They do not depend on $f_m$.', style='margin-top:6px'),
      '1fr', '760px', 40),
 aside='PS 4.2.1. Example: A_c = 10 V, beta = 2, J_3(2) = 0.129 gives a cosine of 1.29 V at f_c + 3 f_m, an impulse of weight 0.645.')

slide(S, 'PM by a tone: the same lines, turned in phase',
 cols(p('PM by a tone has a cosine in the angle. Shift it into the FM form and reuse the series.', 'tx sm')
      + step(1, r'\beta\cos(2\pi f_mt)=\beta\sin\big(2\pi f_mt+\tfrac{\pi}{2}\big)', 'A cosine is a sine a quarter period ahead.', size=33, mt=2)
      + step(2, r'e^{j\beta\sin(x+\pi/2)}=\sum_nJ_n(\beta)\,e^{jn(x+\pi/2)}=\sum_n j^nJ_n(\beta)\,e^{jnx}', 'Use the series of the last slide with $x=2\\pi f_mt$, and $e^{jn\\pi/2}=j^n$.', size=34)
      + step(3, r's_{PM}(t)=\sum_{n=-\infty}^{\infty}A_c\big|J_n(\beta)\big|\cos\big(2\pi(f_c+nf_m)t+\theta_n\big)', 'Each line keeps the magnitude $A_c|J_n(\\beta)|$. Its phase $\\theta_n$ is that of $j^nJ_n(\\beta)$: the FM phase plus $n\\pi/2$.', size=29)
      + box('Result', '<p>PM and FM by a tone with the same $\\beta$ have the same line magnitudes, the same bandwidth and the same power. Only the phases of the lines differ, by $n\\pi/2$.</p>', 'green', f=True),
      fig('pmPh', 700, 420, 'The phase added to line $n$ in PM, $n\\pi/2$, folded into $\\pm180^\\circ$. Line $n=0$ is unchanged.'),
      '1fr', '700px', 44),
 aside='PS 4.2.1. Shifting time by a quarter period of the tone turns the sine into a cosine; it changes no magnitude.')

slide(S, 'Bessel functions (1/2)',
 p('Two properties of $J_n(\\beta)$ shape every line spectrum: a symmetry in the order $n$, and a simple form for a small $\\beta$. Both follow from the defining integral.')
 + step(1, r'\begin{aligned}J_{-n}(\beta)&=\frac{1}{2\pi}\int_0^{2\pi}e^{j(\beta\sin u+nu)}\,\mathrm{d}u=\frac{1}{2\pi}\int_{-\pi}^{\pi}e^{j(\beta\sin v+n\pi-nv)}\,\mathrm{d}v\\&=e^{jn\pi}\,\frac{1}{2\pi}\int_{-\pi}^{\pi}e^{j(\beta\sin v-nv)}\,\mathrm{d}v=(-1)^nJ_n(\beta)\end{aligned}', 'Substitute $u=\\pi-v$: $\\sin u=\\sin v$, $\\mathrm{d}u=-\\mathrm{d}v$, limits $\\pi$ and $-\\pi$. Turning the limits round cancels the minus sign. The integrand has period $2\\pi$, so $[-\\pi,\\pi]$ gives the same integral as $[0,2\\pi]$.', size=34, mt=8)
 + cols(box('Symmetry', '<p>$J_{-n}(\\beta)=(-1)^nJ_n(\\beta)$: even lines are mirror images; every odd line below the carrier has its sign flipped.</p>', 'green', f=True),
        err('Give the line at $f_c-f_m$ the sign of $J_{-1}=-J_1$, not of $J_1$.'), gap=40, align='start'),
 aside='PS 4.2.1.')

slide(S, 'Bessel functions (2/2)',
 cols(step(2, r'\begin{aligned}e^{j\beta\sin u}&\approx1+j\beta\sin u,\qquad\beta\ll1\\J_0(\beta)&\approx\frac{1}{2\pi}\int_0^{2\pi}(1+j\beta\sin u)\,\mathrm{d}u=1\\J_1(\beta)&\approx\frac{j\beta}{2\pi}\int_0^{2\pi}\sin u\,e^{-ju}\,\mathrm{d}u=\frac{j\beta}{2\pi}(-j\pi)=\frac{\beta}{2}\end{aligned}', 'Keep two terms of $e^x=1+x+\\cdots$. Over a period $\\sin u$ and $e^{-ju}$ integrate to $0$, and $\\int_0^{2\\pi}\\sin u\\,e^{-ju}\\,\\mathrm{d}u=0-j\\pi$.', size=31, mt=0)
      + step(3, r'J_n(\beta)\approx\frac{\beta^n}{2^n\,n!},\qquad\beta\ll1,\ n\ge0', 'The term in $\\beta^n$ of the same series gives the general form. For $\\beta\\ll1$ only the carrier and the first pair of lines matter.', size=34)
      + box('Example', '<p>$\\beta=0.2$: the first sideband is about $J_1/J_0\\approx0.1$ of the carrier. The exact ratio is $0.0995/0.990=\\R{0.1005}$.</p>', f=True),
      fig('bessel', 720, 520, '$J_0$ to $J_4$ against $\\beta$. $J_0$ starts at $1$, the others at $0$; each higher order rises later. Red: the first two zeros of $J_0$, $2.405$ and $5.520$.'),
      '1fr', '720px', 44),
 aside='PS 4.2.1. The general small-index form is stated, not derived.')

slide(S, 'Small and large index',
 p('One tone at a fixed $f_m$, with a small, a medium and a large index. The lines are $f_m$ apart in all three.', 'tx sm')
 + step(1, r'\beta\ll1:\quad s(t)\approx A_c\cos(2\pi f_ct)+\frac{A_c\beta}{2}\Big[\cos\big(2\pi(f_c+f_m)t\big)-\cos\big(2\pi(f_c-f_m)t\big)\Big]', 'Put $J_0\\approx1$, $J_1\\approx\\beta/2$, $J_{-1}=-J_1$ into the line series. This is the narrowband form of Section 3.1.', size=29, mt=2)
 + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;margin-top:8px">' + fig('idx0', 540, 320, '$\\beta=0.2$: a carrier and one pair.') + fig('idx1', 540, 320, '$\\beta=1$: the second pair appears.') + fig('idx5', 540, 320, '$\\beta=5$: many lines; the carrier is small.') + '</div>'
 + box('The carrier line', '<p>In conventional AM the carrier line keeps its height for every message. In FM it is $A_cJ_0(\\beta)$, so it changes with the index and can vanish.</p>', 'green', f=True, style='margin-top:12px'),
 aside='PS 4.2.1.')

slide(S, 'The power stays the same',
 cols(p('The amplitude never changes, so the power cannot depend on the message. The lines give the same result.', 'tx sm')
      + step(1, r'P_s=\sum_{n=-\infty}^{\infty}\frac{\big(A_cJ_n(\beta)\big)^2}{2}=\frac{A_c^2}{2}\sum_{n=-\infty}^{\infty}J_n^2(\beta)', 'The cosines have different frequencies, so their powers add. Each has power $A^2/2$ when $f_c$ is far above the band.', size=32, mt=4)
      + step(2, r'\sum_{n}|c_n|^2=\frac{1}{T_m}\int_0^{T_m}\big|e^{j\beta\sin(2\pi f_mt)}\big|^2\,\mathrm{d}t=1\ \Rightarrow\ \R{P_s=\frac{A_c^2}{2}}', 'Parseval for the periodic exponential: $|e^{j\\theta}|=1$, so $\\sum_nJ_n^2(\\beta)=1$ for every $\\beta$.', size=32)
      + box('Carrier and sidebands', '<p>For a tone, the carrier line holds $J_0^2(\\beta)$ of the power and the sidebands hold the rest. Modulation moves power; it adds none.</p>', 'green', f=True),
      fig('power', 700, 430, 'The share of the power in the carrier line (violet) and in all sideband lines (cyan). They add to one. At the red points the carrier carries nothing.')
      + box('Example', '<p>$A_c=10$ V, $\\beta=2.405$, a zero of $J_0$: the carrier line holds $0$ W; all $50$ W sit in the sidebands.</p>', f=True, style='margin-top:12px'),
      '1fr', '700px', 44),
 aside='PS 4.2.1. Power across 1 ohm.')

slide(S, 'Effective bandwidth of a tone',
 cols(p('A tone gives infinitely many lines, but the far ones are tiny. The useful bandwidth holds the lines with nearly all the power.')
      + step(1, r'\frac{P_k}{P_s}=J_0^2(\beta)+2\sum_{n=1}^{k}J_n^2(\beta)', 'Power of lines $-k$ to $k$ over $A_c^2/2$. From $J_{-n}=(-1)^nJ_n$, $J_{-n}^2=J_n^2$: each pair counts twice.', size=34, mt=4)
      + eq(r'B_c=2(\beta+1)f_m', '<b>Carson\'s rule</b>: keep the lines with $|n|\\le\\beta+1$, each $f_m$ from the next', size=42, f=True)
      + p('For a whole-number $\\beta$ up to $9$, these lines hold at least $99\\,\\%$ of the power. <b>Limits:</b> $\\beta\\ll1$ gives $B_c\\approx2f_m$; $\\beta\\gg1$ gives $B_c\\approx2\\beta f_m=2\\Delta f_{\\max}$.', 'tx sm f'),
      fig('carson3', 700, 420, 'Line heights $|J_n(3)|$ and the band $|n|\\le\\beta+1=4$ (amber). The cyan lines hold $99.6\\,\\%$ of the power.')
      + box('Example', '<p>$\\beta=3$, $f_m=5$ kHz: $B_c=2(3+1)(5)=\\R{40\\ \\text{kHz}}$, the lines $n=-4$ to $4$.</p>', f=True, style='margin-top:14px'),
      '1fr', '700px', 44),
 aside='PS 4.2.1. The 99 % figure is a numerical count of J_n squared; it holds for whole-number beta from 1 to 9.')

EX3 = 'The carrier $50\\cos(2\\pi\\,10^7t)$ is frequency-modulated by $m(t)=4\\cos(2\\pi\\,5000\\,t)$ with $\\Delta f_{\\max}=7.5$ kHz.'
Q3 = [('(a)', 'Find $\\beta$ and write $s(t)$ as a sum of lines.'), ('(b)', 'List every line with at least $5\\,\\%$ of the unmodulated carrier power.'), ('(c)', 'Find $B_c$ and check the power.')]
example(S, 'Example 3.3: the strong lines of an FM wave (1/3)', 'Example 3.3 · part 1 of 3', 'EXAMPLE 3.3', EX3, Q3, [0],
 sol('SOLUTION (a)')
 + step(1, r'\beta=\frac{\Delta f_{\max}}{f_m}=\frac{7500}{5000}=\R{1.5}', 'The index of a tone: peak deviation over tone frequency.', mt=0, size=36)
 + step(2, r'\begin{aligned}s(t)&=50\cos\big(2\pi\,10^7t+1.5\sin(2\pi\,5000\,t)\big)\\&=\sum_{n=-\infty}^{\infty}50J_n(1.5)\cos\big(2\pi(10^7+5000n)t\big)\end{aligned}', 'The FM phase of $4\\cos$ is a sine with peak $\\beta$. Step 4 of the line spectrum gives the sum.', size=29)
 + fig('exBesA', 600, 205, 'Signed amplitudes $50J_n(1.5)$ at $f_c+5n$ kHz; the carrier line is violet.', style='margin-top:4px'),
 aside='Example 3.3, part 1.')

example(S, 'Example 3.3: the strong lines of an FM wave (2/3)', 'Example 3.3 · part 2 of 3', 'EXAMPLE 3.3', EX3, Q3, [1],
 sol('SOLUTION (b)')
 + step(3, r'\begin{array}{c|cccc}n&0&\pm1&\pm2&\pm3\\\hline J_n(1.5)&0.5118&\pm0.5579&0.2321&\pm0.0610\\50J_n&25.59&\pm27.90&11.60&\pm3.05\\P_n\ (\text{W})&327.5&389.1&67.3&4.65\end{array}', 'Read $J_n(1.5)$ from a table or its series. For $n<0$ use $J_{-n}=(-1)^nJ_n$; the lower sign of $\\pm$ is for $n<0$. Each power is $(50J_n)^2/2$.', mt=0, size=26)
 + step(4, r'P_c=\frac{50^2}{2}=1250\ \text{W},\qquad0.05\,P_c=62.5\ \text{W}', 'Lines $0$, $\\pm1$, $\\pm2$ reach it, $67.3\\ge62.5$ W only just. Lines $\\pm3$ at $4.65$ W do not.', size=32)
 + cols(err('Give the line at $f_c-5$ kHz the amplitude $-27.90$ V, not $+27.90$ V. The odd lines below the carrier change sign.'),
        fig('exBesB', 600, 235, 'Line powers; amber: $62.5$ W.'), '1fr', '440px', 20),
 aside='Example 3.3, part 2. Series check: J_0(1.5) = 1 - 0.5625 + 0.07910 - 0.00494 + 0.00017 = 0.5118.')

example(S, 'Example 3.3: the strong lines of an FM wave (3/3)', 'Example 3.3 · part 3 of 3', 'EXAMPLE 3.3', EX3, Q3, [2],
 sol('SOLUTION (c)')
 + step(5, r'B_c=2(\beta+1)f_m=2(2.5)(5000)=\R{25\ \text{kHz}}', 'Carson\'s rule. The band reaches $\\pm12.5$ kHz, so it holds $n=-2$ to $2$: the same five lines.', mt=0, size=34)
 + step(6, r'\begin{aligned}&11.60\cos\big(2\pi(f_c-10^4)t\big)-27.90\cos\big(2\pi(f_c-5000)t\big)+25.59\cos(2\pi f_ct)\\&+27.90\cos\big(2\pi(f_c+5000)t\big)+11.60\cos\big(2\pi(f_c+10^4)t\big)\end{aligned}', 'The five strong lines, with $f_c=10^7$ Hz.', size=25)
 + step(7, r'327.5+2(389.1)+2(67.3)=1240.3\ \text{W}=\R{99.2\,\%}\ \text{of}\ 1250\ \text{W}', 'Check: Step 1 of the effective bandwidth with $k=2$.', size=29)
 + fig('exBesC', 600, 210, 'The five strong lines and Carson\'s band, $\\pm12.5$ kHz about $f_c$.', style='margin-top:6px'),
 aside='Example 3.3, part 3.')

slide(S, 'Tone frequency in FM and PM',
 p('The index of a tone depends on $f_m$ in FM but not in PM. Put each index into Carson\'s rule.', 'tx sm')
 + cols(step(1, r'B_c=\begin{cases}2(k_pa+1)f_m,&\text{PM}\\[2pt]2\Big(\dfrac{k_fa}{f_m}+1\Big)f_m=2(k_fa+f_m),&\text{FM}\end{cases}', 'Use $\\beta_p=k_pa$ and $\\beta_f=k_fa/f_m$. In FM the factor $f_m$ multiplies into the bracket.', size=27, mt=0)
        + box('Doubling $f_m$', '<p>PM: same lines, double spacing: $B_c$ doubles. FM: $\\beta$ halves; $B_c$ grows by $2f_m$. A louder tone raises $\\beta$ in both: about $2\\lfloor\\beta\\rfloor+3$ lines in the band.</p>', 'green', f=True),
        box('Example', '<p>FM with $k_fa=50$ kHz: a $10$ kHz tone gives $B_c=2(50+10)=\\R{120}$ kHz; a $20$ kHz tone gives $2(50+20)=\\R{140}$ kHz. PM would have doubled.</p>', f=True),
        '1fr', '1fr', 40, 'start')
 + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;margin-top:6px">' + fig('fmpm0', 540, 200, '$\\beta=4$ at $f_m=1$ kHz: $B_c=10$ kHz.') + fig('fmpm1', 540, 200, 'FM at $f_m=2$ kHz: $\\beta=2$, $B_c=12$ kHz.') + fig('fmpm2', 540, 200, 'PM at $f_m=2$ kHz: $\\beta=4$, $B_c=20$ kHz.') + '</div>',
 aside='PS 4.2.1.')

example(S, 'Lines and powers of a tone FM wave', 'Extra example', 'EXTRA EXAMPLE',
 'A tone $3\\cos(2\\pi\\,4000\\,t)$ V frequency-modulates $20\\cos(2\\pi f_ct)$ with $k_f=1600$ Hz/V. Use $J_0(1.2)=0.6711$, $J_1(1.2)=0.4983$, $J_2(1.2)=0.1593$, $J_3(1.2)=0.0329$.',
 [('(a)', 'Find $\\beta$ and the amplitudes of the lines $n=0$ to $\\pm3$.'), ('(b)', 'Find the share of the power inside Carson\'s band.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\Delta f_{\max}=k_fa=1600\times3=4800\ \text{Hz},\qquad\beta=\frac{4800}{4000}=\R{1.2}', 'Peak deviation, then the tone index.', mt=0, size=32)
 + step(2, r'20J_n(1.2):\quad13.42,\ \ \pm9.97,\ \ 3.19,\ \ \pm0.66\ \text{V}\quad(n=0,\pm1,\pm2,\pm3)', 'Multiply each $J_n$ by $A_c=20$. Odd lines below $f_c$ are negative.', size=30)
 + step(3, r'B_c=2(1.2+1)(4)=17.6\ \text{kHz}\ \Rightarrow\ |n|\le2', 'Carson: the band reaches $\\pm8.8$ kHz, so it holds $n=-2$ to $2$.', size=32)
 + step(4, r'\frac{P_2}{P_s}=0.6711^2+2(0.4983^2+0.1593^2)=0.4504+0.4966+0.0508=\R{0.998}', 'Step 1 of the effective bandwidth with $k=2$.', size=29)
 + err('Do not count $|n|\\le3$ because $\\beta+1=2.2$ rounds up. Only whole lines inside $\\pm(\\beta+1)f_m$ count: $n=0,\\pm1,\\pm2$.'),
 aside='Extra example, new numbers.')

example(S, 'Setting the deviation with a carrier null', 'Extra example', 'EXTRA EXAMPLE',
 'A technician drives an FM modulator with a $2.5$ kHz tone. She raises the tone amplitude from $0$ until the carrier line first vanishes, at $a=0.8$ V.',
 [('(a)', 'Find $\\beta$, $\\Delta f_{\\max}$ and $k_f$ at that point.'), ('(b)', 'With $A_c=8$ V, find the power in the sidebands.'), ('(c)', 'Find the amplitude that gives the second null.')], [0, 1, 2],
 sol('SOLUTION')
 + step(1, r'J_0(\beta)=0\ \Rightarrow\ \R{\beta=2.4048}', 'The carrier line is $A_cJ_0(\\beta)$; the first zero of $J_0$ is $2.4048$.', mt=0, size=30)
 + step(2, r'\Delta f_{\max}=\beta f_m=2.4048\times2.5=\R{6.012\ \text{kHz}},\qquad k_f=\frac{6012}{0.8}=\R{7515\ \text{Hz/V}}', 'Use $\\beta=\\Delta f_{\\max}/f_m$ and $\\Delta f_{\\max}=k_fa$.', size=28)
 + step(3, r'P_{\text{sb}}=P_s-\frac{A_c^2}{2}J_0^2=\frac{8^2}{2}-0=\R{32\ \text{W}}', 'The total stays $A_c^2/2$; the carrier line holds none of it.', size=32)
 + step(4, r'\beta=5.5201\ \Rightarrow\ a=\frac{5.5201\times2500}{7515}=\R{1.836\ \text{V}}', 'The second zero of $J_0$. The index grows in proportion to $a$.', size=32)
 + err('Do not read $\\beta=1$ at the first null; it is $\\beta=2.4048$.'),
 aside='Extra example, new numbers.')

example(S, 'PM and FM by the same tone', 'Extra example', 'EXTRA EXAMPLE',
 'A tone $2\\cos(2\\pi\\,3000\\,t)$ V drives a PM modulator with $k_p=1.5$ rad/V and, separately, an FM modulator with $k_f=4.5$ kHz/V.',
 [('(a)', 'Find both indices and both Carson bands.'), ('(b)', 'The tone moves to $6$ kHz. Find both bands again.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\beta_p=k_pa=1.5\times2=\R{3},\qquad\beta_f=\frac{k_fa}{f_m}=\frac{9000}{3000}=\R{3}', 'Same index at $3$ kHz, so the same line magnitudes.', mt=0, size=30)
 + step(2, r'B_c=2(3+1)(3)=\R{24\ \text{kHz}}\ \text{for both}', 'Carson for a tone.', size=32)
 + step(3, r'\text{PM: }\beta=3,\ B_c=2(4)(6)=\R{48\ \text{kHz}};\qquad\text{FM: }\beta=1.5,\ B_c=2(9+6)=\R{30\ \text{kHz}}', 'At $6$ kHz the PM index stays; the FM index halves. FM uses $2(k_fa+f_m)$.', size=27)
 + err('Do not keep $\\beta_f=3$ when $f_m$ doubles. Only the PM index is independent of $f_m$.'),
 aside='Extra example, new numbers.')

tryit(S, 'Try it: Bessel lines',
 '<p><b>Shows:</b> the line spectrum for $f>0$, the power inside $k$ lines a side, and $J_n(\\beta)$ against $\\beta$.</p><p><b>Change:</b> the index $\\beta$ from $0$ to $10$ and the tone frequency $f_m$ from $1$ to $10$ kHz.</p><p><b>Predict, then check:</b> at $\\beta=3$ the lines $|n|\\le4$ hold $99.6\\,\\%$; near $\\beta=2.4$ the carrier line almost vanishes.</p>',
 [('The lines of a tone-modulated wave', 'FFT of $\\cos(2\\pi f_ct+2\\sin2\\pi f_mt)$', '$|J_n(2)|$: $0.2239$, $0.5767$, $0.3528$, $0.1289$ for $n=0$ to $3$'),
  ('The power inside Carson\'s band', '$J_0^2+2\\sum J_n^2$ for $|n|\\le\\beta+1$', '$99.92$, $99.60$, $99.36\\,\\%$ at $\\beta=1$, $3$, $5$'),
  ('The strong lines of an FM wave', 'Example 3.3: lines at or above $5\\,\\%$ of $P_c$', '$11.60$, $-27.90$, $25.59$, $27.90$, $11.60$ V; $1240.35$ of $1250$ W')],
 aside='Laboratory and code page of Section 3.2 on the course site.')
