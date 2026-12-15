# Section 2.3: conventional AM
part(3)
S = '2.3 · Conventional AM'
opener('2.3', 'Conventional AM', 'A large carrier is added so that a diode and a capacitor can read the message from the envelope.', ['PS 3.2.2'])

slide(S, 'The conventional AM wave',
 cols(p('A suppressed-carrier wave needs a receiver that rebuilds the carrier. <b>Conventional AM</b> sends a large carrier with the message, so that the envelope itself follows the message.')
      + p('First scale the message to a peak magnitude of $1$: the <b>normalised message</b> is $m_n(t)=m(t)/\\max|m(t)|$. Take $m(t)$ of zero mean and $a\\ge0$.', 'tx sm')
      + eq(r'\begin{aligned}s(t)&=A_c\big[1+a\,m_n(t)\big]\cos(2\pi f_ct)\\&=\underbrace{A_c\cos(2\pi f_ct)}_{\text{carrier}}+\underbrace{A_ca\,m_n(t)\cos(2\pi f_ct)}_{\text{message times carrier}}\end{aligned}', 'the number $a$ is the <b>modulation index</b>', size=36)
      + step(1, r'1+a\,m_n(t)\ \ge\ 1-a\ \ge\ 0\quad\text{for}\quad a\le1', 'Since $m_n(t)\\ge-1$. So for $a\\le1$ the envelope is $A_c[1+a\\,m_n(t)]$: a constant plus the message.', size=34, mt=6),
      fig('am08', 760, 440, 'Conventional AM with $a=0.8$. The dashed curves $\\pm[1+a\\,m_n(t)]$ never cross zero.'), '1fr', '760px', 40),
 aside='PS 3.2.2.')

slide(S, 'Overmodulation',
 cols(fig('am14', 780, 440, 'The same message with $a=1.4$. Where $1+a\\,m_n(t)<0$ the true envelope (red) folds over.'),
      box('Overmodulation', '<p>For $a>1$ the factor $1+a\\,m_n(t)$ turns negative wherever $m_n(t)$ comes near $-1$. The envelope is then $A_c|1+a\\,m_n(t)|$, which folds the message.</p>', 'red')
      + p('<b>Example.</b> $A_c=10$ V and $a=0.5$, with $m_n(t)$ reaching both $1$ and $-1$:', style='margin-top:24px')
      + eq(r'\begin{aligned}A_{\max}&=A_c(1+a)=10(1.5)=\R{15\ \text{V}}\\ A_{\min}&=A_c(1-a)=10(0.5)=\R{5\ \text{V}}\end{aligned}', 'put $m_n=1$ and $m_n=-1$ into $A_c[1+a\\,m_n]$', size=36, f=True),
      '780px', '1fr', 48),
 aside='PS 3.2.2.')

slide(S, 'The envelope detector',
 p('An <b>envelope detector</b> follows the peaks of the wave. It returns the magnitude of the factor in front of the cosine, and it needs no local carrier.')
 + cols(eq(r'y(t)=A_c\big|1+a\,m_n(t)\big|', size=40)
        + box('Condition', '<p>$y(t)=A_c[1+a\\,m_n(t)]$ if $1+a\\,m_n(t)\\ge0$, true for $a\\le1$. For a zero-mean message a blocking capacitor then leaves $A_ca\\,m_n(t)$.</p>')
        + box('Without the carrier', '<p>$A_cm(t)\\cos(2\\pi f_ct)$ has the envelope $A_c|m(t)|$: every negative part of the message folds up. So a wave with no carrier (DSB-SC, next section) needs a coherent receiver.</p>', 'red', f=True),
        cols(fig('env07', 520, 330, '$a=0.7$: output (green) equals $1+a\\,m_n(t)$ (dashed).'), fig('env14', 520, 330, '$a=1.4$: red marks where the output folds up.'), gap=24),
        '560px', '1fr', 36, 'start'),
 aside='PS 3.2.2. Ideal envelope detector.')

slide(S, 'The conventional AM spectrum',
 cols(p('Write the wave as a carrier plus the message times the carrier. Transform the two terms one at a time.')
      + step(1, r'A_c\cos(2\pi f_ct)\ \longleftrightarrow\ \frac{A_c}{2}\big[\delta(f-f_c)+\delta(f+f_c)\big]', 'The carrier term: two impulses of weight $A_c/2$.', mt=4, size=34)
      + step(2, r'A_ca\,m_n(t)\cos(2\pi f_ct)\ \longleftrightarrow\ \frac{A_ca}{2}\big[M_n(f-f_c)+M_n(f+f_c)\big]', 'The message term: two shifted copies of $M_n(f)$, the transform of $m_n(t)$.', size=29)
      + box('Bandwidth', '<p>The copies run from $f_c-W$ to $f_c+W$ and the carrier adds no width: $B_T=2W$.</p>', 'green', f=True)
      + p('<b>Example.</b> $A_c=8$: the carrier term $8\\cos(2\\pi f_ct)$ gives a weight $8/2=4$ at $f=f_c$.', 'tx sm f', style='margin-top:14px'),
      fig('amSpec', 760, 460, 'The AM spectrum for $A_c=1$, $a=0.6$, $f_c=20$ kHz, $W=5$ kHz. Violet arrows: the carrier impulses.'), '1fr', '760px', 40),
 aside='PS 3.2.2.')

slide(S, 'Power of a conventional AM wave',
 cols(p('The power is the time average of $s^2(t)$, written with a bar. The factor $\\cos^2(2\\pi f_ct)$ averages to $\\tfrac12$ when the message is slow next to the carrier.')
      + step(1, r'P_s=\overline{A_c^2\big[1+a\,m_n(t)\big]^2\cos^2(2\pi f_ct)}=\frac{A_c^2}{2}\,\overline{\big[1+a\,m_n(t)\big]^2}', 'Average the square.', mt=4, size=32)
      + step(2, r'\overline{\big[1+a\,m_n\big]^2}=1+2a\,\overline{m_n}+a^2P_{m_n}=1+a^2P_{m_n}', 'Expand; the message has zero mean, $\\overline{m_n}=0$. $P_{m_n}$ is the power of $m_n(t)$.', size=32)
      + step(3, r'P_s=\R{\underbrace{\frac{A_c^2}{2}}_{\text{carrier}}+\underbrace{\frac{A_c^2a^2P_{m_n}}{2}}_{\text{sidebands}}}', 'The carrier power does not depend on the message.', size=32)
      + p('<b>Example.</b> $A_c=10$ V, one tone, $a=1$, $P_{m_n}=\\tfrac12$: $P_s=\\tfrac{100}{2}+\\tfrac{100(0.5)}{2}=50+25=75$ W.', 'tx sm f'),
      fig('amPow', 720, 440, 'One-tone AM with $A_c=1$: the carrier holds $A_c^2/2$ (violet), the sidebands add $A_c^2a^2/4$ (cyan).'), '1fr', '720px', 40),
 aside='PS 3.2.2. Power across 1 ohm.')

slide(S, 'Efficiency',
 cols(p('Only the sidebands carry the message. The <b>efficiency</b> $\\eta$ is their share of the total power.', 'tx ctl')
      + step(1, r'\eta=\frac{A_c^2a^2P_{m_n}/2}{A_c^2/2+A_c^2a^2P_{m_n}/2}=\R{\frac{a^2P_{m_n}}{1+a^2P_{m_n}}}', 'Divide the sideband power by the total; cancel $A_c^2/2$.', mt=4, size=34)
      + step(2, r'\eta=\frac{a^2/2}{1+a^2/2}=\R{\frac{a^2}{2+a^2}}', 'One tone, $m_n=\\cos(2\\pi f_mt)$, has $P_{m_n}=\\tfrac12$. Multiply top and bottom by $2$.', size=34)
      + p('$\\eta$ grows with $a\\le1$, so one tone peaks at $a=1$: $\\eta=\\tfrac13$. <b>Example:</b> $a=0.5$ gives $\\eta=0.25/2.25=0.111$.', 'tx sm')
      + err('Use $a^2/(2+a^2)$ only for one tone. Any other message needs its own $P_{m_n}$.'),
      fig('eff', 720, 440, 'Sideband share against the index. Solid: one tone, reaching $\\tfrac13$ at $a=1$. Dashed: $P_{m_n}=0.1$.'), '1fr', '720px', 40),
 aside='PS 3.2.2.')

slide(S, 'Reading the index from the wave',
 cols(p('On an oscilloscope, read the largest and the smallest value of the envelope.')
      + step(1, r'A_{\max}=A_c(1+a),\qquad A_{\min}=A_c(1-a)', 'Put $m_n(t)=1$ and $m_n(t)=-1$ into $A_c[1+a\\,m_n(t)]$.', mt=4, size=34)
      + step(2, r'A_{\max}-A_{\min}=2A_ca,\qquad A_{\max}+A_{\min}=2A_c', 'Subtract, then add the two extremes.', size=34)
      + step(3, r'\R{a=\frac{A_{\max}-A_{\min}}{A_{\max}+A_{\min}}},\qquad A_c=\frac{A_{\max}+A_{\min}}{2}', 'Divide: the ratio cancels $2A_c$.', size=34)
      + box('Condition', '<p>The formula needs $a\\le1$, $\\max m_n=1$ and $\\min m_n=-1$. If the two peaks differ, use $a=\\max|A_c-\\text{envelope}|/A_c$ with $A_c$ known. <b>Example:</b> envelope from $4$ to $12$ V gives $a=8/16=0.5$, $A_c=8$ V.</p>', f=True)
,
      fig('index', 740, 420, 'A tone at $a=0.5$: the envelope swings from $A_{\\min}=0.5A_c$ to $A_{\\max}=1.5A_c$.'), '1fr', '740px', 40),
 aside='PS 3.2.2.')

example(S, 'Example 2.2: an AM wave written out', 'Example 2.2 · part 1 of 2', 'EXAMPLE 2.2',
 '$s(t)=3\\cos(2\\pi\\,19\\,000\\,t)+20\\cos(2\\pi\\,20\\,000\\,t)+3\\cos(2\\pi\\,21\\,000\\,t)$.',
 [('(a)', 'Find the carrier $c(t)$, the message $m_n(t)$ and the index $a$.'), ('(b)', 'Find the ratio of the sideband power to the carrier power.')], [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Pair the outer cosines into a product with the carrier, then factor the carrier out.', 'tx sm')
 + step(1, r'\begin{aligned}\cos x+\cos y&=2\cos\tfrac{y-x}{2}\cos\tfrac{y+x}{2}\\ 3\cos(2\pi\,19\,000\,t)+3\cos(2\pi\,21\,000\,t)&=6\cos(2\pi\,1000\,t)\cos(2\pi\,20\,000\,t)\end{aligned}', 'Half the difference is $1$ kHz, half the sum is $20$ kHz.', mt=4, size=27)
 + step(2, r'\begin{aligned}s(t)&=20\cos(2\pi f_ct)+6\cos(2\pi\,1000\,t)\cos(2\pi f_ct)\\&=20\big[1+0.3\cos(2\pi\,1000\,t)\big]\cos(2\pi f_ct)\end{aligned}', 'Take $20\\cos(2\\pi f_ct)$, $f_c=20$ kHz, out of both terms.', size=31)
 + p('$\\R{c(t)=20\\cos(2\\pi\\,20\\,000\\,t)}$, $\\R{m_n(t)=\\cos(2\\pi\\,1000\\,t)}$, $\\R{a=6/20=0.3}$, and $B_T=21-19=2$ kHz.', 'tx sm', style='margin-top:10px'),
 aside='Example 2.2, part 1.')

example(S, 'Example 2.2: an AM wave written out', 'Example 2.2 · part 2 of 2', 'EXAMPLE 2.2',
 '$s(t)=3\\cos(2\\pi\\,19\\,000\\,t)+20\\cos(2\\pi\\,20\\,000\\,t)+3\\cos(2\\pi\\,21\\,000\\,t)$.',
 [('(a)', 'Find the carrier $c(t)$, the message $m_n(t)$ and the index $a$.'), ('(b)', 'Find the ratio of the sideband power to the carrier power.')], [1],
 sol('SOLUTION (b)')
 + step(3, r'P_c=\frac{20^2}{2}=200\ \text{W}', 'A cosine of amplitude $A$ has power $A^2/2$.', mt=0, size=34)
 + step(4, r'P_s=\frac{3^2}{2}+\frac{3^2}{2}=9\ \text{W},\qquad\frac{P_s}{P_c}=\frac{9}{200}=\R{0.045}', 'Cosines at different frequencies add their powers.', size=34)
 + cols(p('<b>Check.</b> $P_s/P_c=a^2P_{m_n}=0.09(0.5)=0.045$.', 'tx sm')
        + err('Take $a$ from $6/20$, not $3/20$. The two side cosines of amplitude $3$ come from one message cosine of amplitude $6$.'),
        fig('exAm', 520, 270, 'Carrier lines (violet) of weight $10$, side lines of weight $1.5$.'), '1fr', '520px', 24),
 aside='Example 2.2, part 2.')

tryit(S, 'Try it: conventional AM',
 '<p><b>Shows:</b> the AM wave with its envelope, the spectrum, and the detector output.</p><p><b>Change:</b> the index $a$ from $0.1$ to $1.6$; the message (one tone, or unequal peaks).</p><p><b>Predict, then check:</b> at $a=0.8$ for one tone the readouts give $\\eta=24.2\\,\\%$ and $(A_{\\max}-A_{\\min})/(A_{\\max}+A_{\\min})=0.800$. For one tone the envelope folds above $a=1$.</p>',
 [('am-index', 'Reads the wave of Example 2.2', '$a=0.3000$; $P_c=200$ W, $P_s=9$ W, $P_s/P_c=0.0450$'),
  ('am-efficiency', 'Measured $\\eta$ against $a^2/(2+a^2)$', '$0.0303$, $0.1111$, $0.2195$, $0.3333$ at $a=0.25$, $0.5$, $0.75$, $1$'),
  ('am-envelope', 'Diode and $RC$ on a $20$ kHz carrier', 'rms error $0.795$, $0.129$, $0.411$ for $RC=0.005$, $0.2$, $5$ ms')],
 aside='Laboratory and code page of Section 2.3 on the course site.')

example(S, 'Lines and powers of a one-tone AM wave', 'Extra example', 'EXTRA EXAMPLE',
 'An AM station sends $s(t)=50\\big[1+0.6\\cos(2\\pi\\,3000\\,t)\\big]\\cos(2\\pi f_ct)$ V with $f_c=850$ kHz, across $1\\ \\Omega$.',
 [('(a)', 'List the lines for $f>0$ with their amplitudes.'), ('(b)', 'Find the carrier power, the sideband power and $\\eta$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r's(t)=50\cos(2\pi f_ct)+15\cos\big(2\pi(f_c-3000)t\big)+15\cos\big(2\pi(f_c+3000)t\big)', 'Multiply out; each side cosine has amplitude $A_ca/2=50(0.6)/2=15$ V.', mt=0, size=27)
 + p('Lines: $\\R{850}$ kHz (amplitude $50$ V), $\\R{847}$ and $\\R{853}$ kHz (amplitude $15$ V). $B_T=6$ kHz.', 'tx sm')
 + step(2, r'P_c=\frac{50^2}{2}=\R{1250\ \text{W}},\qquad P_s=2\cdot\frac{15^2}{2}=\R{225\ \text{W}}', 'Power of each cosine is $A^2/2$.', size=32)
 + step(3, r'\eta=\frac{225}{1250+225}=\R{0.153}=\frac{0.6^2}{2+0.6^2}=\frac{0.36}{2.36}', 'Check with the one-tone formula.', size=32),
 aside='Extra example, new numbers.')

example(S, 'Power of a speech AM transmitter', 'Extra example', 'EXTRA EXAMPLE',
 'A speech message has $P_{m_n}=0.2$. It is sent by conventional AM with $A_c=100$ V and $a=0.9$, across $1\\ \\Omega$.',
 [('(a)', 'Find the carrier and sideband powers.'), ('(b)', 'Find $\\eta$ and compare it with one tone at the same index.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'P_c=\frac{A_c^2}{2}=\frac{100^2}{2}=\R{5000\ \text{W}}', 'Carrier power does not depend on the message.', mt=0, size=34)
 + step(2, r'P_s=\frac{A_c^2a^2P_{m_n}}{2}=\frac{10^4(0.81)(0.2)}{2}=\R{810\ \text{W}}', 'Sideband power.', size=34)
 + step(3, r'\eta=\frac{a^2P_{m_n}}{1+a^2P_{m_n}}=\frac{0.162}{1.162}=\R{0.139}', 'Same as $810/5810$.', size=34)
 + step(4, r'\eta_{\text{tone}}=\frac{0.81}{2.81}=0.288', 'One tone at $a=0.9$ has $P_{m_n}=\\tfrac12$. Using it for speech would give about twice the true share.', size=34),
 aside='Extra example, new numbers.')

example(S, 'The index from the transmitter power', 'Extra example', 'EXTRA EXAMPLE',
 'An AM transmitter delivers $40$ kW with no modulation. With one tone its output power rises to $48$ kW.',
 [('(a)', 'Find the index $a$.'), ('(b)', 'Find $\\eta$ and the power in each sideband.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'P_s=\frac{A_c^2}{2}\Big(1+\frac{a^2}{2}\Big)=P_c\Big(1+\frac{a^2}{2}\Big)', 'One tone has $P_{m_n}=\\tfrac12$; $P_c=A_c^2/2=40$ kW.', mt=0, size=34)
 + step(2, r'1+\frac{a^2}{2}=\frac{48}{40}=1.2\ \Rightarrow\ a^2=0.4\ \Rightarrow\ \R{a=0.632}', 'Divide by $P_c$ and solve.', size=34)
 + step(3, r'\eta=\frac{48-40}{48}=\R{0.167}=\frac{0.4}{2.4}', 'The extra $8$ kW is the sideband power; check with $a^2/(2+a^2)$.', size=34)
 + p('Each of the two sidebands carries $8/2=\\R{4}$ kW.', 'tx sm'),
 aside='Extra example, new numbers.')
