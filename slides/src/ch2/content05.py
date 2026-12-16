# Section 3.5: vestigial-sideband AM
part(5)
S = '3.5 · Vestigial-sideband AM'
opener('3.5', 'Vestigial-sideband AM', 'One sideband and a trace of the other: a gentle filter, and the condition it must meet.', ['PS 3.2.4'])

slide(S, 'The VSB wave',
 cols(p('For a message with content close to $0$ Hz, such as video, an SSB filter must cut from full gain to zero exactly at $f_c$. No real filter does that.')
      + p('A <b>vestigial-sideband</b> (VSB) wave is made by a gentler filter $H(f)$ after a DSB-SC modulator.')
      + eq(r'S(f)=\frac{A_c}{2}\big[M(f-f_c)+M(f+f_c)\big]H(f)', 'the filter rolls off over $f_c-f_a<|f|<f_c+f_a$', size=38)
      + box('Vestige and bandwidth', '<p>The wave keeps one sideband and a <b>vestige</b> of the other, of width $f_a$: $B_T=W+f_a$.</p>', 'green')
      + p('<b>Example.</b> Video with $W=4.2$ MHz and $f_a=0.75$ MHz: $B_T=4.2+0.75=4.95$ MHz.', 'tx sm f', style='margin-top:12px'),
      fig('vsbFilt', 640, 280, 'DSB-SC spectrum ($W=5$ kHz, $f_c=20$ kHz) under a VSB filter (dashed), $f_a=1.5$ kHz.')
      + fig('vsbSpec', 640, 280, 'The VSB spectrum: the USB and a vestige of the LSB.'), '1fr', '640px', 40, 'start'),
 aside='PS 3.2.4.')

slide(S, 'The VSB filter condition: demodulate',
 p('The filter must not distort the message. Demodulate the VSB wave coherently and look at the output spectrum.')
 + step(1, r'v(t)=s(t)\cos(2\pi f_ct)\ \longleftrightarrow\ V(f)=\tfrac12\big[S(f-f_c)+S(f+f_c)\big]', 'Multiplying by a cosine shifts $S(f)$ both ways with the factor $\\tfrac12$.', size=38, mt=8)
 + step(2, r'\begin{aligned}V(f)&=\tfrac{A_c}{4}\big[M(f-2f_c)+M(f)\big]H(f-f_c)\\&\quad+\tfrac{A_c}{4}\big[M(f)+M(f+2f_c)\big]H(f+f_c)\end{aligned}', 'Substitute $S(f)$ with $f\\mp f_c$ in place of $f$; the factors $\\tfrac12$ and $\\tfrac{A_c}{2}$ give $\\tfrac{A_c}{4}$.', size=38)
 + p('<b>Example.</b> $f_c=20$ kHz, $W=5$ kHz: $M(f-2f_c)$ sits at $2f_c=40$ kHz and fills $35$ to $45$ kHz.', 'tx sm f', style='margin-top:16px'),
 aside='PS 3.2.4.')

slide(S, 'The VSB filter condition',
 cols(step(3, r'V_\ell(f)=\frac{A_c}{4}\,M(f)\big[H(f-f_c)+H(f+f_c)\big]', 'A lowpass filter of bandwidth $W$ removes the terms at $\\pm2f_c$; the two $M(f)$ terms remain.', size=36, mt=0)
      + step(4, r'\R{H(f-f_c)+H(f+f_c)=\text{constant},\qquad|f|\le W}', 'Then $V_\\ell(f)$ is a constant times $M(f)$: no distortion.', size=36)
      + p('A real, even filter, flat in its passband, meets this if it passes $\\tfrac12$ of its passband gain at $f_c$ and its <b>difference from that half</b> is odd about $f_c$ over $f_c\\pm f_a$.', 'tx sm')
      + box('Example', '<p>Two straight pieces, passband gain $1$, but $H(f_c)=0.3$: at $f=0$ the sum is $H(-f_c)+H(f_c)=0.6$, against $1$ for $|f|\\ge f_a$. The gain is $0.6$ at $f=0$ and rises to $1$ at $|f|=f_a$.</p>', 'red', f=True),
      fig('vsbCond', 700, 440, 'The filter moved up (long dashes) and down (short dashes) by $f_c$; their sum (green) is flat over $|f|\\le W$.'), '1fr', '700px', 40),
 aside='PS 3.2.4. The odd-symmetry shape is stated as a sufficient shape; the course does not prove sufficiency in general.')

GIV = '$m(t)=\\cos(2\\pi\\,200\\,t)+\\cos(2\\pi\\,400\\,t)+\\cos(2\\pi\\,700\\,t)$ multiplies $\\cos(2\\pi\\,5000\\,t)$. An ideal filter passes $|f|\\ge4.7$ kHz. The receiver multiplies by $4\\cos(2\\pi f_ct)$ and lowpass filters.'
FND = [('(a)', 'Which kind of AM is sent, and how many lines for $f>0$?'), ('(b)', 'Find the demodulated message.')]
example(S, 'Example 3.4: a filter after a product modulator', 'Example 3.4 · part 1 of 3', 'EXAMPLE 3.4', GIV, FND, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Expand into lines, keep those the filter passes, demodulate each line, add the lines of each tone.', 'tx sm')
 + step(1, r'\begin{aligned}m(t)\cos(2\pi f_ct)&=\sum_{k=1}^{3}\cos(2\pi f_kt)\cos(2\pi f_ct)\\&=\sum_{k=1}^{3}\tfrac12\big[\cos\big(2\pi(f_c-f_k)t\big)+\cos\big(2\pi(f_c+f_k)t\big)\big]\end{aligned}', 'Here $f_k=200$, $400$, $700$ Hz: one line in each sideband for each tone.', mt=4, size=32)
 + step(2, r'\begin{aligned}f_c-f_k&=4.8,\ 4.6,\ 4.3\ \text{kHz}\quad(\text{LSB})\\ f_c+f_k&=5.2,\ 5.4,\ 5.7\ \text{kHz}\quad(\text{USB})\end{aligned}', 'Six lines, each a cosine of amplitude $\\tfrac12$.', size=32),
 aside='Example 3.4, part 1.', panel_cls='long')

example(S, 'Example 3.4: a filter after a product modulator', 'Example 3.4 · part 2 of 3', 'EXAMPLE 3.4', GIV, FND, [0],
 sol('SOLUTION (a), continued')
 + step(3, r'\begin{aligned}u_{\text{U}}(t)&=\tfrac12\big[\cos(2\pi\,5200\,t)+\cos(2\pi\,5400\,t)+\cos(2\pi\,5700\,t)\big]\\ u_{\text{L}}(t)&=\tfrac12\cos(2\pi\,4800\,t)\end{aligned}', 'Every upper line lies above $4.7$ kHz; of the lower lines, only $4.8$ kHz does.', mt=0, size=32)
 + p('The whole USB and one LSB line, a vestige, survive: this is $\\R{\\text{VSB}}$, with $\\R{4}$ lines for $f>0$.', 'tx')
 + cols(fig('exVsb', 560, 250, 'The six lines before the filter, weight $\\tfrac14$; the filter keeps $|f|\\ge4.7$ kHz (box).'),
        err('Do not call this SSB. One lower line survives, so it is VSB.', f=False), '560px', '1fr', 20),
 aside='Example 3.4, part 2.', panel_cls='long')

example(S, 'Example 3.4: a filter after a product modulator', 'Example 3.4 · part 3 of 3', 'EXAMPLE 3.4', GIV, FND, [1],
 sol('SOLUTION (b)')
 + step(4, r'\tfrac12\cos\big(2\pi(f_c\pm f_k)t\big)\cdot4\cos(2\pi f_ct)=\cos(2\pi f_kt)+\cos\big(2\pi(2f_c\pm f_k)t\big)', 'Each surviving line gives $\\cos(2\\pi f_kt)$; the lowpass filter removes the line near $2f_c$.', mt=0, size=27)
 + step(5, r'y(t)=\R{2\cos(2\pi\,200\,t)+\cos(2\pi\,400\,t)+\cos(2\pi\,700\,t)}', 'The $200$ Hz tone kept both its lines ($4.8$ and $5.2$ kHz); the others kept one each.', size=32)
 + cols(p('<b>Check.</b> At $200$ Hz, $H(f-f_c)+H(f+f_c)=2$; at $400$ Hz it is $1$. Not constant: the VSB condition fails.', 'tx sm'),
        fig('exVsbOut', 460, 250, 'Output (green) over the message tones (faint).'), '1fr', '460px', 20),
 aside='Example 3.4, part 3.', panel_cls='long')

tryit(S, 'Try it: VSB AM',
 '<p><b>Shows:</b> the VSB filter on the DSB-SC spectrum and the sum $H(f-f_c)+H(f+f_c)$.</p><p><b>Change:</b> the vestige width $f_a$ from $0.5$ to $4$ kHz; the gain at the carrier from $0$ to $1$.</p><p><b>Predict, then check:</b> at gain $0.5$ the sum is flat ($1.00$ at $f=0$); at gain $0.3$ the sum at $f=0$ is $0.6$. The bandwidth reads $W+f_a$.</p>',
 [('vsb-check', 'Roll-off of two straight pieces, $f_a=1.5$ kHz', 'sum at $f=0$: $1.0000$ for $g=0.5$; $0.6000$ (range $0.6$ to $1$) for $g=0.3$'),
  ('vsb-demod', 'Example 3.4, demodulated with $2\\cos(2\\pi f_ct)$', 'amplitudes $1.0$, $0.5$, $0.5$ at $200$, $400$, $700$ Hz: the ratio $2:1:1$'),
  ('vsb-tv', 'Smooth vestige for video', 'flat sum; $B_T$: DSB $8.40$, VSB $4.95$, SSB $4.20$ MHz')],
 aside='Laboratory and code page of Section 3.5 on the course site. The demodulation program uses a carrier of amplitude 2, half that of Example 3.4, so its amplitudes are half.')

example(S, 'Testing a VSB filter', 'Extra example', 'EXTRA EXAMPLE',
 'A VSB filter at $f_c=250$ kHz rises in a straight line over $|f|-f_c\\in[-2,\\,2]$ kHz, from $0$ to $1$, and is $1$ above. A second filter has the same slope but rises over $[-1.5,\\,2.5]$ kHz.',
 [('(a)', 'Check the VSB condition at $f=0$, $1$ and $3$ kHz for the first filter.'), ('(b)', 'Find the low-frequency gain with the second filter.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'H(f)=\tfrac12+\frac{|f|-f_c}{4\ \text{kHz}},\qquad\big||f|-f_c\big|\le2\ \text{kHz}', 'A straight line from $0$ to $1$ over $4$ kHz passes $\\tfrac12$ at $f_c$.', mt=0, size=32)
 + step(2, r'\begin{aligned}f=0:&\ \tfrac12+\tfrac12=1\\ f=1:&\ H(f_c+1)+H(f_c-1)=0.75+0.25=1\\ f=3:&\ 1+0=1\end{aligned}', '$H(f+f_c)$ is the filter at $f_c+f$, $H(f-f_c)$ at $f_c-f$ (even filter).', size=30)
 + p('On the line $(\\tfrac12+\\tfrac f4)+(\\tfrac12-\\tfrac f4)=\\R{1}$ for all $|f|\\le2$ kHz: the condition holds.', 'tx sm')
 + step(3, r'H(f_c)=\frac{1.5}{4}=0.375\ \Rightarrow\ H(-f_c)+H(f_c)=\R{0.75}', 'The second filter is $0.375$ at $f_c$, not $\\tfrac12$. Low frequencies come out at $0.75$ of the gain of high ones.', size=32),
 aside='Extra example, new numbers.')

example(S, 'Lines, power and output of a VSB wave', 'Extra example', 'EXTRA EXAMPLE',
 'A DSB-SC wave with $A_c=2$, $f_c=60$ kHz and $m(t)=\\cos(2\\pi\\,500\\,t)+\\cos(2\\pi\\,2000\\,t)$ passes a real, even filter: for $f>0$ it is $0$ below $59$ kHz, a straight rise to $1$ at $61$ kHz, $1$ up to $63$ kHz.',
 [('(a)', 'Find the line amplitudes after the filter and the power.'), ('(b)', 'Find the output of a receiver that multiplies by $4\\cos(2\\pi f_ct)$ and lowpass filters.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\text{lines }f_c\pm f_k:\ 58,\ 59.5,\ 60.5,\ 62\ \text{kHz},\ \text{each of amplitude }A_c/2=1', 'Product to sum, as in Example 3.4.', mt=0, size=30)
 + step(2, r'H:\ 0,\ 0.25,\ 0.75,\ 1\quad\Rightarrow\quad\R{P_s=\tfrac{0.25^2+0.75^2+1^2}{2}=0.8125\ \text{W}}', 'The gain at $59.5$ kHz is $0.5/2=0.25$, at $60.5$ kHz $1.5/2=0.75$. A VSB wave has the power of the lines it keeps.', size=30)
 + step(3, r'y(t)=2(0.25+0.75)\cos(2\pi\,500\,t)+2(0+1)\cos(2\pi\,2000\,t)=\R{2m(t)}', 'A line of amplitude $b$ at $f_c\\pm f_k$ gives $2b\\cos(2\\pi f_kt)$; add the two lines of each tone.', size=30)
 + fig('exVsb2', 700, 250, 'Filter (dashed) and the lines before (faint) and after the filter.'),
 aside='Extra example, new numbers. The filter is 1/2 at f_c and odd about it, so the output is undistorted.')
