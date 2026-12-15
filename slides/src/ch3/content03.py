# Section 3.3: angle modulation by an arbitrary message
part(3)
S = '3.3 · Angle modulation by an arbitrary message'
opener('3.3', 'Angle modulation by an arbitrary message', 'Carson\'s rule for any message, the narrowband and wideband limits, a message with a mean and a square-wave message.', ['PS 4.2.2'])

slide(S, 'Carson\'s rule for any message',
 cols(p('A general message has no single line to count. Carson\'s rule keeps the tone result, with $f_m$ replaced by the message bandwidth $W$.')
      + step(1, r'B_c=2(\beta+1)W,\qquad\beta=\begin{cases}k_p\max|m(t)|,&\text{PM}\\[2pt]\dfrac{k_f\max|m(t)|}{W},&\text{FM}\end{cases}', 'The index uses the peak magnitude of the message, as in Section 3.1.', size=32, mt=4)
      + step(2, r'B_c=2\Big(\frac{\Delta f_{\max}}{W}+1\Big)W=\R{2\big(\Delta f_{\max}+W\big)}', 'For FM, put $\\beta=\\Delta f_{\\max}/W$ and multiply $W$ into the bracket.', size=34)
      + box('A rule, not a theorem', '<p>$f_i$ stays within $f_c\\pm\\Delta f_{\\max}$, and the message adds about $W$ on each side. No exact result stands behind it, but it works well for real messages. <b>Example:</b> $\\Delta f_{\\max}=40$ kHz, $W=10$ kHz: $B_c=2(40+10)=\\R{100}$ kHz.</p>', 'green', f=True),
      fig('twoTone', 720, 400, 'FM by two tones, $\\phi(t)=4\\sin(2\\pi\\,1000\\,t)+\\sin(2\\pi\\,3000\\,t)$: $\\Delta f_{\\max}=7$ kHz, $W=3$ kHz. Lines inside Carson\'s band of $20$ kHz are cyan.')
      + p('$\\phi\'(t)/2\\pi=4000\\cos(2\\pi\\,1000\\,t)+3000\\cos(2\\pi\\,3000\\,t)$ Hz peaks at $t=0$: $\\Delta f_{\\max}=7$ kHz, $B_c=2(7+3)=20$ kHz.', 'tx sm', style='margin-top:8px'),
      '1fr', '720px', 44),
 aside='PS 4.2.2. Carson\'s rule for a general message is a rule of thumb.')

slide(S, 'Narrowband and wideband',
 cols(step(1, r'\beta\ll1:\qquad B_c=2(\beta+1)W\approx2W', 'Narrowband FM needs the band of AM, as the small-angle form of Section 3.1 showed.', size=34, mt=0)
      + step(2, r'\beta\gg1:\qquad B_c\approx2\beta W\ \ (=2\Delta f_{\max}\ \text{in FM})', 'The $1$ in $\\beta+1$ is now small. In FM, $\\beta W=\\Delta f_{\\max}$. The band is the swing of the frequency; $W$ hardly matters.', size=34)
      + box('FM bandwidth against AM', '<p>Broadcast FM uses $\\beta=5$, so it needs $12W$, six times the band of AM. Chapter 5 shows what this buys above a threshold: less noise at the output.</p>', 'green', f=True)
      + box('Example', '<p>FM broadcasting: $\\Delta f_{\\max}=75$ kHz, $W=15$ kHz. $B_c=2(75+15)=\\R{180}$ kHz against $2W=30$ kHz for AM, six times wider.</p>', f=True),
      fig('wide', 700, 500, 'Carson\'s band in units of $W$, $2(\\beta+1)$, against $\\beta$. Dashed: its wideband limit $2\\beta$. AM needs $2W$ at every $\\beta$.'),
      '1fr', '700px', 44),
 aside='PS 4.2.2.')

slide(S, 'The 1 % bandwidth',
 cols(p('A second measure counts lines. Keep every line whose size is above $1\\,\\%$ of the unmodulated carrier amplitude.')
      + step(1, r'B_{1\%}=2\,n_{\max}f_m,\qquad n_{\max}=\max\{n:|J_n(\beta)|>0.01\}', 'Line $n$ has the size $A_c|J_n(\\beta)|$. The band reaches $n_{\\max}f_m$ on each side.', f=False, size=33, mt=4)
      + step(2, r'\frac{B_{1\%}}{\Delta f_{\max}}=\frac{2\,n_{\max}f_m}{\beta f_m}=\frac{2\,n_{\max}}{\beta}', 'Divide by $\\Delta f_{\\max}=\\beta f_m$. The ratio depends on $\\beta$ only.', size=34)
      + box('Example', '<p>$\\beta=3$: $J_6=0.0114$ and $J_7=0.0025$, so $n_{\\max}=6$. With $f_m=5$ kHz, $B_{1\\%}=2(6)(5)=\\R{60}$ kHz.</p>', f=True),
      '<table class="tbl2" style="font-size:30px"><tr><th>$\\beta$</th><th>$2n_{\\max}$</th><th>$B_{1\\%}/\\Delta f_{\\max}$</th></tr>'
      + ''.join(f'<tr><td>{b}</td><td>{n}</td><td>{r}</td></tr>' for b, n, r in [('0.2', 2, '10'), ('0.5', 4, '8'), ('1.5', 8, '5.33'), ('3', 12, '4'), ('4', 14, '3.5'), ('7', 20, '2.86'), ('12', 32, '2.67'), ('25', 60, '2.4')])
      + '</table>', '1fr', '620px', 44, 'start'),
 aside='A counting rule for tone FM, in addition to Carson\'s rule.')

slide(S, 'The universal bandwidth curve',
 cols(p('The ratio $B_{1\\%}/\\Delta f_{\\max}$ against $\\beta$ is one curve for every tone, whatever $f_m$ and $\\Delta f_{\\max}$ are.')
      + p('For a general message, use the <b>deviation ratio</b> $D$ in place of $\\beta$ and $W$ in place of $f_m$. It is the index $\\beta_f$ of Section 3.1.', 'tx')
      + eq(r'D=\frac{\Delta f_{\max}}{W}', '$\\Delta f_{\\max}$ is reached when the message has its peak magnitude', size=40)
      + step(1, r'\text{Carson:}\quad\frac{B_c}{\Delta f_{\max}}=\frac{2(\Delta f_{\max}+W)}{\Delta f_{\max}}=2\Big(1+\frac1D\Big)', 'The same ratio from Carson\'s rule, for comparison.', size=31)
      + box('Reading the curves', '<p>Both fall towards $2$: a large index needs about $2\\Delta f_{\\max}$. From $\\beta=0.5$ up, Carson\'s band is the narrower one.</p>', 'green', f=True),
      fig('univ', 760, 560, 'Solid: the $1\\,\\%$ rule, at the values of $\\beta$ in the table. Dashed: Carson\'s rule, $2(1+1/\\beta)$.'),
      '1fr', '760px', 40),
 aside='The curve is exact only for one tone; for other messages it is an estimate.')

example(S, 'Two bandwidth estimates for one station', 'Extra example', 'EXTRA EXAMPLE',
 'A broadcast link sends audio with $W=8$ kHz by FM with $\\Delta f_{\\max}=24$ kHz.',
 [('(a)', 'Find $D$ and the Carson band.'), ('(b)', 'Find the $1\\,\\%$ band and compare the two.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'D=\frac{\Delta f_{\max}}{W}=\frac{24}{8}=\R{3},\qquad B_c=2(24+8)=\R{64\ \text{kHz}}', 'The deviation ratio, then Carson\'s rule.', mt=0, size=32)
 + step(2, r'B_{1\%}=4\,\Delta f_{\max}=4\times24=\R{96\ \text{kHz}}', 'Read the ratio at $\\beta=D=3$ from the table.', size=34)
 + step(3, r'\frac{96-64}{96}=\R{33\,\%}', 'Carson\'s band is one third narrower.', size=34)
 + p('For a tone with $\\beta=3$, the lines inside Carson\'s band still hold $99.6\\,\\%$ of the power.', 'tx sm', style='margin-top:8px')
 + err('Do not treat the two numbers as a contradiction. One rule counts power, the other counts line heights.'),
 aside='Extra example, new numbers.')

EX4 = '$m(t)=6\\cos^2(2000\\pi t)$ V frequency-modulates $c(t)=100\\cos(2\\pi f_ct)$ with $\\beta=3$.'
Q4 = [('(a)', 'Find $W$, $k_f$ and $\\Delta f_{\\max}$.'), ('(b)', 'Write $s(t)$, and find its power and $B_c$.')]
example(S, 'Example 3.4: a message with a mean (1/2)', 'Example 3.4 · part 1 of 2', 'EXAMPLE 3.4', EX4, Q4, [0],
 sol('SOLUTION (a)')
 + step(1, r'm(t)=3+3\cos(4000\pi t),\qquad W=2\ \text{kHz},\qquad\max|m(t)|=3+3=6\ \text{V}', 'Use $\\cos^2x=\\tfrac12(1+\\cos2x)$ with $x=2000\\pi t$. The one tone is at $4000\\pi/2\\pi=2$ kHz.', mt=0, size=29)
 + step(2, r'k_f=\frac{\beta W}{\max|m(t)|}=\frac{3\times2000}{6}=\R{1000\ \text{Hz/V}}', 'Rearrange the index for $k_f$.', size=32)
 + step(3, r'\Delta f_{\max}=k_f\max|m(t)|=1000\times6=\R{6\ \text{kHz}}', 'The peak deviation uses the whole message.', size=32)
 + cols(err('Use the peak of the whole message, $6$ V, not the tone alone. The tone alone gives $k_f(3)=3$ kHz.'),
        fig('exDcA', 600, 250, 'The message swings from $0$ to $6$ V about its mean.'), '1fr', '420px', 20),
 aside='Example 3.4, part 1.')

example(S, 'Example 3.4: a message with a mean (2/2)', 'Example 3.4 · part 2 of 2', 'EXAMPLE 3.4', EX4, Q4, [1],
 sol('SOLUTION (b)')
 + step(4, r'\phi(t)=2\pi(1000)\int^{t}\big[3+3\cos(4000\pi\tau)\big]\,\mathrm{d}\tau=2\pi(3000)\,t+1.5\sin(4000\pi t)', 'The constant integrates to $3t$; the tone gives $2\\pi(1000)\\cdot3/(4000\\pi)=1.5$.', mt=0, size=27)
 + step(5, r's(t)=\R{100\cos\big(2\pi(f_c+3000)t+1.5\sin(4000\pi t)\big)},\quad P_s=\frac{100^2}{2}=\R{5000\ \text{W}}', 'The term $2\\pi(3000)t$ moves the carrier up by $3$ kHz. The amplitude is fixed.', size=27)
 + step(6, r'B_c=2(\beta+1)W=2(3+1)(2)=\R{16\ \text{kHz}}', 'Carson\'s rule. About $f_c+3$ kHz the wave is tone FM with $\\beta=1.5$, whose own band $2(2.5)(2)=10$ kHz lies inside.', size=29)
 + fig('exDcB', 600, 250, 'The lines $100|J_n(1.5)|$ at $f_c+3+2n$ kHz. The rule\'s band $f_c\\pm8$ kHz holds $99.6\\,\\%$ of the power.', style='margin-top:6px'),
 aside='Example 3.4, part 2. Check: phi\'(t)/2 pi = 3000 + 3000 cos(4000 pi t) Hz = k_f m(t).')

EX5 = 'A square wave $m(t)=\\pm1$ of period $T=1$ ms gives $s(t)=10\\cos\\big(2\\pi f_ct+\\phi(t)\\big)$, with $\\phi(t)=2\\pi(4000)\\int^tm(\\tau)\\,\\mathrm{d}\\tau$ of zero mean.'
Q5 = [('(a)', 'Find $\\Delta f_{\\max}$ and sketch $\\phi(t)$.'), ('(b)', 'Find the Carson band.'), ('(c)', 'Find which lines carry power, and the power inside the band.')]
example(S, 'Example 3.5: a square-wave message (1/3)', 'Example 3.5 · part 1 of 3', 'EXAMPLE 3.5', EX5, Q5, [0, 1],
 sol('SOLUTION (a), (b)')
 + step(1, r'\Delta f_{\max}=k_f\max|m(t)|=4000\times1=\R{4\ \text{kHz}}', 'The message has $\\max|m(t)|=1$.', mt=0, size=32)
 + step(2, r'\phi^{\prime}(t)=2\pi(4000)\,m(t)=\pm8000\pi\ \text{rad/s},\qquad8000\pi\times0.5\ \text{ms}=4\pi\ \text{rad}', 'A constant message gives a phase of constant slope. In half a period it moves $4\\pi$; with zero mean, a triangle from $-2\\pi$ to $2\\pi$.', size=28)
 + step(3, r'B_c\approx2(\Delta f_{\max}+W)=2(4+3)=\R{14\ \text{kHz}}', 'A square wave has no finite $W$. Its harmonics fall as $1/n$; take $W$ at the third harmonic, $3$ kHz.', size=30)
 + fig('sqA', 600, 232, 'The phase: a triangle from $-2\\pi$ to $2\\pi$.'),
 aside='Example 3.5, part 1.')

example(S, 'Example 3.5: a square-wave message (2/3)', 'Example 3.5 · part 2 of 3', 'EXAMPLE 3.5', EX5, Q5, [2],
 sol('SOLUTION (c), the coefficients')
 + step(4, r'e^{j\phi(t)}=\sum_{n}c_n\,e^{j2\pi n(1000)t},\qquad c_n=\frac{1}{T}\int_0^{T}e^{j\phi(t)}e^{-j2\pi nt/T}\,\mathrm{d}t', '$\\phi(t)$ repeats every $1$ ms, so $e^{j\\phi(t)}$ has lines at $n$ kHz and $s(t)$ at $f_c+n$ kHz.', mt=0, size=27)
 + step(5, r'e^{j\phi(t)}=\begin{cases}e^{j2\pi(4000)t},&0\le t<T/2\\e^{-j2\pi(4000)t},&T/2\le t<T\end{cases}', 'First half: $\\phi=-2\\pi+8000\\pi t$ and $e^{-j2\\pi}=1$. Second half: $\\phi=6\\pi-8000\\pi t$ and $e^{j6\\pi}=1$.', size=27)
 + step(6, r'c_n=\frac{(-1)^n-1}{j2\pi(4-n)}+\frac{(-1)^n-1}{j2\pi(4+n)},\qquad n\ne\pm4', 'Put Step 5 into $c_n$ with $4000t=4t/T$ and integrate each half. At $t=T/2$, $e^{\\pm j\\pi(4\\mp n)}=(-1)^n$.', size=27)
 + fig('sqEnv', 600, 220, '$e^{j\\phi(t)}$ over one period: the phasor turns forward at $4$ kHz, then backward.', style='margin-top:4px'),
 aside='Example 3.5, part 2. The 1/T cancels the T of the chain rule; at t = 0 and t = T the exponentials are 1.')

example(S, 'Example 3.5: a square-wave message (3/3)', 'Example 3.5 · part 3 of 3', 'EXAMPLE 3.5', EX5, Q5, [2],
 sol('SOLUTION (c), the lines')
 + step(7, r'n\ \text{even}:\ c_n=0\ \ (n\ne\pm4),\qquad c_{\pm4}=\tfrac1T\cdot\tfrac T2=\R{\tfrac12}', 'For even $n$, $(-1)^n-1=0$. At $n=\\pm4$ one integrand is $1$ over half a period; the other holds whole cycles and gives $0$.', mt=0, size=28)
 + step(8, r'n\ \text{odd}:\ c_n=\frac{-2}{j2\pi}\Big[\frac{1}{4-n}+\frac{1}{4+n}\Big]=\frac{j}{\pi}\cdot\frac{8}{16-n^2},\quad|c_n|^2=\frac{64}{\pi^2(16-n^2)^2}', 'Put the fractions over $16-n^2$ and use $1/j=-j$.', size=25)
 + step(9, r'\sum_{|n|\le7}|c_n|^2=2\Big(\frac14\Big)+\frac{128}{\pi^2}\Big[\frac{1}{15^2}+\frac{1}{7^2}+\frac{1}{9^2}+\frac{1}{33^2}\Big]=0.5+0.4943=\R{0.9943}', 'The $14$ kHz band holds $|n|\\le7$. Odd lines $\\pm1,\\pm3,\\pm5,\\pm7$: $0.0288$, $0.1323$, $0.0801$, $0.0060$ each. With $P_s=10^2/2=50$ W the band holds $\\R{49.7}$ W.', size=24)
 + cols(err('Take $W$ at the third harmonic, $3$ kHz, not the fundamental, $1$ kHz, which gives only $10$ kHz.'),
        fig('sqB', 600, 235, '$|c_n|^2$ at $f_c+n$ kHz.'), '1fr', '440px', 20),
 aside='Example 3.5, part 3. Lines at f_c +- 4 kHz hold 25 % each, the two frequencies the wave takes. Parseval: all lines sum to 1.')

example(S, 'Carson band of a voice FM link', 'Extra example', 'EXTRA EXAMPLE',
 'A two-way radio sends voice with $W=3.4$ kHz by FM with $\\Delta f_{\\max}=5$ kHz.',
 [('(a)', 'Find $\\beta$ and $B_c$.'), ('(b)', 'Compare with AM, and find $B_c$ if $\\Delta f_{\\max}$ is doubled.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\beta=\frac{\Delta f_{\max}}{W}=\frac{5}{3.4}=\R{1.47}', 'The FM index for a message of bandwidth $W$.', mt=0, size=32)
 + step(2, r'B_c=2(\Delta f_{\max}+W)=2(5+3.4)=\R{16.8\ \text{kHz}}', 'Carson\'s rule in deviation form.', size=34)
 + step(3, r'B_{AM}=2W=6.8\ \text{kHz},\qquad\frac{16.8}{6.8}=2.47', 'Conventional AM or DSB-SC needs $2W$.', size=32)
 + step(4, r'\Delta f_{\max}=10\ \text{kHz}:\quad B_c=2(10+3.4)=\R{26.8\ \text{kHz}}', 'Doubling the swing adds $2\\times5=10$ kHz; it does not double $B_c$.', size=34)
 + err('Do not use $2\\beta W$ here. With $\\beta=1.47$ the $1$ in $\\beta+1$ still matters: $2\\beta W=10$ kHz is far too small.'),
 aside='Extra example, new numbers.')

example(S, 'Carson band of a two-tone PM wave', 'Extra example', 'EXTRA EXAMPLE',
 'The message $m(t)=\\cos(2\\pi\\,1000\\,t)+0.5\\cos(2\\pi\\,2500\\,t)$ V phase-modulates a carrier with $k_p=2$ rad/V.',
 [('(a)', 'Find $\\max|m(t)|$, $\\beta$, $W$ and $B_c$.'), ('(b)', 'Find the $\\Delta f_{\\max}$ an FM wave needs for the same $B_c$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\max|m(t)|=1+0.5=\R{1.5\ \text{V}}', 'Both cosines reach $1$ together at $t=0$, so the peaks add.', mt=0, size=34)
 + step(2, r'\beta=k_p\max|m(t)|=2\times1.5=\R{3},\qquad W=\R{2.5\ \text{kHz}}', 'The PM index is the peak phase. $W$ is the highest tone.', size=34)
 + step(3, r'B_c=2(\beta+1)W=2(4)(2.5)=\R{20\ \text{kHz}}', 'Carson\'s rule with the PM index.', size=34)
 + step(4, r'2(\Delta f_{\max}+2.5)=20\ \Rightarrow\ \R{\Delta f_{\max}=7.5\ \text{kHz}}', 'Solve the FM form of the rule for the swing.', size=34)
 + err('Do not add $1$ and $0.5$ unless both peaks meet. Here they meet at $t=0$; in general, find the extremes of $m(t)$.'),
 aside='Extra example, new numbers.')

tryit(S, 'Try it: Carson\'s rule',
 '<p><b>Shows:</b> $f_i(t)-f_c$, the line spectrum measured with the FFT, and the share of the power inside a band of half-width $b$.</p><p><b>Change:</b> the message (two tones, square, triangle) and $k_f$ from $0.5$ to $10$ kHz/V.</p><p><b>Predict, then check:</b> for the square wave the lines bunch near $f_c\\pm\\Delta f_{\\max}$; for the triangle the frequency sweeps evenly between them; Carson uses $W=3$ kHz.</p>',
 [('Two tones and Carson\'s band', 'FFT of FM with the phase $4\\sin(2000\\pi t)+\\sin(6000\\pi t)$', 'peak deviation $7000$ Hz; band $20000$ Hz; $99.8\\,\\%$ inside'),
  ('A message with a DC part', 'Example 3.4, $k_f=1000$ Hz/V', 'centre offset $3000$ Hz; deviation $6000$ Hz; band $16000$ Hz; $99.6\\,\\%$ inside'),
  ('FM by a square wave', 'Example 3.5, $k_f=4$ kHz/V', '$|c_n|^2$: $0.0288$, $0$, $0.1323$, $0.25$, $0.0801$ for $n=1$ to $5$; $99.4\\,\\%$ inside $\\pm7$ kHz')],
 aside='Laboratory and code page of Section 3.3 on the course site.')
