# Section 6.4: threshold, pre-emphasis and de-emphasis
part(4)
S = '6.4 · Threshold, pre-emphasis and de-emphasis'
opener('6.4', 'Threshold, pre-emphasis and de-emphasis', 'FM fails below a threshold that rises with the index. De-emphasis lowers the high-frequency noise that FM leaves.', ['PS 6.2.1', 'PS 6.2.2'])

slide(S, 'The threshold effect in FM',
 cols(p(r'The FM result needs a strong carrier, $V_n\ll A_c$. When the noise is as large as the carrier, the receiver fails in a new way.')
      + step(1, r'V_n(t)\gtrsim A_c\ \Longrightarrow\ \theta(t)\text{ can jump by }2\pi', 'The sum of the two phasors can circle the origin. The discriminator then puts out a spike, heard as a click.', mt=4, size=32)
      + step(2, r'\Bigl(\frac{S}{N}\Bigr)_{b,\text{th}}=20(\beta+1)', r'Clicks set in quickly as $(S/N)_b$ falls. This rule comes from measurement, not from a derivation. Above it $3\beta_f^2P_{m_n}(S/N)_b$ holds.', size=34)
      + step(3, r'\frac{P_R}{N_0B_c}=\frac{20(\beta+1)N_0W}{N_0\cdot2(\beta+1)W}=10\quad(10\ \text{dB})', r"At threshold $P_R=20(\beta+1)N_0W$; divide by the noise in Carson's band, $N_0B_c$.", size=30)
      + p(r'At threshold the carrier is $10$ dB above the noise in the band $B_c$. A phase-locked-loop demodulator (4.4) can work somewhat below this threshold.', 'tx sm'),
      fig('thresh', 660, 400, r'$(S/N)_o$ of a tone against $(S/N)_b$ for $\beta=3$ and $\beta=6$. Each line holds above its threshold (red dot); below it the output collapses, drawn qualitatively (dotted: the formula, no longer valid).')
      + p(r'<b>Example.</b> $\beta_f=6$: the threshold is $20(6+1)=140$, and $10\log_{10}140=21.5$ dB.', 'tx sm f', 'margin-top:10px'),
      '1fr', '660px', 44),
 aside='PS 6.2.1. The threshold rule and the click mechanism are stated, not derived.')

slide(S, 'Designing at the threshold',
 cols(p(r'A larger $\beta$ gives more gain, but it raises the threshold. The threshold must stay below the $(S/N)_b$ that the link provides.')
      + step(1, r'\Bigl(\frac{S}{N}\Bigr)_b\ge20(\beta+1)\ \Longrightarrow\ \beta\le\frac{(S/N)_b}{20}-1', 'The largest index the link allows.', mt=4, size=32)
      + step(2, r'\Bigl(\frac{S}{N}\Bigr)_o=3\beta^2P_{m_n}\cdot20(\beta+1)=60\beta^2(\beta+1)P_{m_n}', r'A system exactly at its threshold has $(S/N)_b=20(\beta+1)$; put this into the FM result.', size=30)
      + step(3, r'60\beta^2(\beta+1)P_{m_n}=\Bigl(\frac{S}{N}\Bigr)_{o,\text{target}},\qquad P_R=20(\beta+1)N_0W', r'A cubic in $\beta$. With no bandwidth limit: the target needs $P_R\propto1/\beta^2$, the threshold $P_R\propto\beta+1$; the least power is where they meet.', size=28),
      fig('threshDesign', 640, 360, r'The output SNR of a tone when the system sits at its threshold, $30\beta^2(\beta+1)$, in dB. At $\beta=4$ it is $33.8$ dB.')
      + p(r'<b>Example.</b> A tone with $\beta=4$ at its threshold: $(S/N)_o=60\times16\times5\times0.5=2400$, or $33.8$ dB.', 'tx sm f', 'margin-top:10px'),
      '1fr', '640px', 44),
 aside='PS 6.2.1. Design at the threshold gives the least power for a target.')

GIV = r'A message with $W=5$ kHz and $P_{m_n}=0.25$ is sent by FM in at most $70$ kHz. The channel loses $50$ dB and adds noise with $N_0/2=0.5\times10^{-10}$ W/Hz.'
FND = [('(a)', r'Find $P_T$ for $(S/N)_o=40$ dB within the $70$ kHz limit.'), ('(b)', r'Find the least $P_T$ without the bandwidth limit.')]
example(S, 'Example 6.5: FM design with a threshold', 'Example 6.5 · part 1 of 2', 'EXAMPLE 6.5', GIV, FND, [0],
 sol('SOLUTION (a)')
 + step(1, r'2(\beta+1)\times5\le70\ \Longrightarrow\ \beta+1\le7,\quad \R{\beta=6}', "Carson's band must fit in $70$ kHz; the largest index gives the largest gain.", mt=4, size=28)
 + step(2, r'3\beta^2P_{m_n}=3\times36\times0.25=27\quad(14.3\ \text{dB})', '', size=28)
 + step(3, r'\Bigl(\frac{S}{N}\Bigr)_b=\frac{10^4}{27}=370.4\ (25.7\ \text{dB}),\qquad20(6+1)=140\ (21.5\ \text{dB})', r'$40$ dB is $10^4$. The link sits $4.2$ dB above its threshold, so the FM result holds.', size=27)
 + step(4, r'\begin{aligned}P_R&=370.4\times5\times10^{-7}=1.85\times10^{-4}\ \text{W}\\P_T&=10^{5}P_R=\R{18.5\ \text{W}}\end{aligned}', r'$N_0W=10^{-10}\times5000=5\times10^{-7}$ W; $50$ dB is a factor $10^5$.', size=28)
 + err(r'Using the FM result before checking the threshold. For $30$ dB with $\beta=6$, $(S/N)_b=37<140$.'),
 aside='Example 6.5, part 1. PS 6.2.1.')

example(S, 'Example 6.5: FM design with a threshold', 'Example 6.5 · part 2 of 2', 'EXAMPLE 6.5', GIV, FND, [1],
 sol('SOLUTION (b)')
 + step(5, r'60\beta^2(\beta+1)\times0.25=10^4\ \Longrightarrow\ 15\beta^3+15\beta^2=10^4\ \Longrightarrow\ \R{\beta=8.415}', 'Design at threshold. The cubic is solved numerically.', mt=4, size=27)
 + step(6, r'\begin{aligned}P_R&=20(9.415)\times5\times10^{-7}=9.4\times10^{-5}\ \text{W}\\P_T&=10^{5}P_R=\R{9.4\ \text{W}},\qquad B_c=2(9.415)(5)=\R{94\ \text{kHz}}\end{aligned}', 'The received power at threshold.', size=28)
 + p(r'<b>Check.</b> $(S/N)_b=20\times9.415=188.3$ and the gain $3(8.415)^2(0.25)=53.1$ multiply to $1.00\times10^4$.', 'tx sm')
 + fig('exTh1', 900, 170, r'$P_T$ for $40$ dB against $\beta$: left of $8.41$ the target sets it, right of it the threshold. The limit $\beta\le6$ (amber) gives $18.5$ W; the best design $9.4$ W.'),
 aside='Example 6.5, part 2. Without the limit the bandwidth grows to 94 kHz.')

slide(S, 'Pre-emphasis and de-emphasis (1/2)',
 cols(p(r'FM output noise grows as $f^2$, so it is worst at the top of the message band. Audio has little power there. So the transmitter lifts the high frequencies, and the receiver lowers them again.')
      + step(1, r'H_p(f)=1+j\frac{f}{f_0},\qquad H_d(f)=\frac{1}{1+jf/f_0}', r'$H_pH_d=1$, so the message passes both and comes out unchanged.', mt=4, size=34)
      + box('Deviation unchanged', r'<p>Audio has little power near $W$, so pre-emphasis barely raises the peak deviation. Take $\beta$ and the bandwidth as unchanged.</p>')
      + step(2, r'f_0=\frac{1}{2\pi\tau}=\frac{1}{2\pi\times75\times10^{-6}}=2122\ \text{Hz}', r'The <b>corner frequency</b> is set by the time constant $\tau=RC$. FM broadcasting in the Americas uses $\tau=75\ \mu$s.', size=30),
      fig('pre0', 640, 250, r'FM output noise $N_0f^2/A_c^2$ (red) and an audio spectrum $S_M(f)$ (cyan) that falls with $f$, up to $W=15$ kHz.')
      + fig('pre1', 640, 250, r'The filters for $75\ \mu$s: $|H_p|^2$ rises and $|H_d|^2$ falls by the same number of decibels, about the corner $f_0$.', style='margin-top:6px'),
      '1fr', '640px', 44),
 aside='PS 6.2.2. The pre-emphasis keeps the peak deviation; this is assumed.')

slide(S, 'Pre-emphasis and de-emphasis (2/2)',
 cols(p(r'The noise enters after the transmitter, so it passes only $H_d$. Multiply the FM noise PSD by $|H_d(f)|^2=1/(1+f^2/f_0^2)$.')
      + step(3, r'S_{n_{PD}}(f)=\frac{N_0f^2}{A_c^2}\,|H_d(f)|^2=\frac{N_0f^2/A_c^2}{1+f^2/f_0^2},\qquad |f|<W', r'Above $f_0$ the noise PSD levels off at $N_0f_0^2/A_c^2$.', mt=4, size=30)
      + p(r'The de-emphasis filter is a series $R$ and a shunt $C$: $H_d(f)=1/(1+j2\pi fRC)$, so $f_0=1/(2\pi RC)$. The pre-emphasis filter is its inverse, built from an $RC$ network and an amplifier.', 'tx sm')
      + p(r'<b>Example.</b> A de-emphasis filter with $\tau=50\ \mu$s has $f_0=1/(2\pi\times50\times10^{-6})=3183$ Hz.', 'tx sm f'),
      fig('pre2', 640, 260, r'The noise after de-emphasis (green): it levels off toward $N_0f_0^2/A_c^2$ above $f_0$, far below $N_0f^2/A_c^2$ (dashed).')
      + fig('rcDe', 640, 200, r'The de-emphasis filter: series $R$, shunt $C$, $\tau=RC$.', style='margin-top:6px'),
      '1fr', '640px', 44),
 aside='PS 6.2.2. The noise after de-emphasis.')

slide(S, 'The gain of de-emphasis',
 cols(p('The signal passes both filters unchanged. So the SNR gain is the ratio of the noise powers without and with de-emphasis.', 'tx sm')
      + step(1, r'\frac{f^2}{1+f^2/f_0^2}=\frac{f_0^2f^2}{f_0^2+f^2}=f_0^2\Bigl[1-\frac{f_0^2}{f_0^2+f^2}\Bigr]', r'Multiply top and bottom by $f_0^2$, then write $f^2=(f_0^2+f^2)-f_0^2$.', mt=4, size=28)
      + step(2, r'\begin{aligned}P_{n_{PD}}&=\frac{2N_0}{A_c^2}\,f_0^2\Bigl[f-f_0\arctan\frac{f}{f_0}\Bigr]_0^W=\frac{2N_0f_0^3}{A_c^2}\Bigl[\frac{W}{f_0}-\arctan\frac{W}{f_0}\Bigr]\end{aligned}', r'Even integrand: twice $\int_0^W$. Use $\int\frac{\mathrm{d}f}{f_0^2+f^2}=\frac{1}{f_0}\arctan\frac{f}{f_0}$.', size=27)
      + step(3, r'\frac{2N_0W^3/(3A_c^2)}{P_{n_{PD}}}=\R{\frac{(W/f_0)^3}{3\bigl[W/f_0-\arctan(W/f_0)\bigr]}}', r'<b>Key result.</b> Divide the FM noise power by Step 2; $2N_0/A_c^2$ cancels. $(S/N)_o$ grows by this factor.', size=30),
      fig('preGain', 600, 330, r'Noise reduction against $W/f_0$. At $W=15$ kHz, $75\ \mu$s ($W/f_0=7.07$) gives $13.2$ dB and $50\ \mu$s ($4.71$) gives $10.2$ dB.')
      + p(r'<b>Example.</b> With $W/f_0\ll1$ the filter hardly acts inside the band, so the reduction shrinks toward $1$ ($0$ dB).', 'tx sm f', 'margin-top:10px'),
      '1fr', '600px', 40),
 aside='PS 6.2.2. The noise reduction of a first-order de-emphasis filter.')

GIV = r'An FM receiver with $W=15$ kHz and $\beta_f=4$ carries audio with $P_{m_n}=0.5$. It uses a matched pre-emphasis and de-emphasis pair with $\tau=50\ \mu$s, and works at $(S/N)_b=25$ dB. The peak deviation is unchanged by pre-emphasis.'
FND = [('(a)', 'Is the link above threshold?'), ('(b)', 'Find the noise reduction.'), ('(c)', r'Find $(S/N)_o$.')]
example(S, 'Example 6.6: de-emphasis in an FM receiver', 'Example 6.6 · part 1 of 2', 'EXAMPLE 6.6', GIV, FND, [0, 1],
 sol('SOLUTION (a) and (b)')
 + step(1, r'20(4+1)=100\quad(20\ \text{dB})<25\ \text{dB}', 'Compare $(S/N)_b$ with the threshold: the link is above it.', mt=4, size=28)
 + step(2, r'\begin{aligned}f_0&=\frac{1}{2\pi\times50\times10^{-6}}=3183\ \text{Hz}\\\frac{W}{f_0}&=2\pi\tau W=2\pi\times50\times10^{-6}\times15000=4.712\end{aligned}', r'Use $2\pi\tau W$ rather than $15000/3183$: the rounded $f_0$ moves the fourth figure.', size=28)
 + step(3, r'\frac{4.7124^3}{3\,[4.7124-\arctan4.7124]}=\frac{104.65}{3\times3.3507}=\R{10.41}\quad(\R{10.2\ \text{dB}})', r'$\arctan4.7124=1.3617$ rad, with the calculator in radians.', size=28)
 + err(r'Using $f_0=1/\tau=20$ kHz. Then $W/f_0=0.75$ and the gain is only $1.32$, or $1.2$ dB.'),
 aside='Example 6.6, part 1. PS 6.2.1 and PS 6.2.2.', panel_cls='long')

example(S, 'Example 6.6: de-emphasis in an FM receiver', 'Example 6.6 · part 2 of 2', 'EXAMPLE 6.6', GIV, FND, [2],
 sol('SOLUTION (c)')
 + step(4, r'3\beta_f^2P_{m_n}=3\times16\times0.5=24\quad(13.8\ \text{dB})', 'The FM gain.', mt=4, size=28)
 + step(5, r'\Bigl(\frac{S}{N}\Bigr)_o=25+13.8+10.2=\R{49.0\ \text{dB}}', 'Gains multiply, so their decibels add to $(S/N)_b$.', size=30)
 + p(r'<b>Check.</b> From the two noise integrals: $\frac{W^3/3}{f_0^3[W/f_0-\arctan(W/f_0)]}=\frac{1.125\times10^{12}}{3.225\times10^{10}\times3.351}=10.41$.', 'tx sm')
 + cols(fig('exPre0', 430, 200, r'Output noise without (dashed) and with de-emphasis (green): $10.4$ times less area.'),
        fig('exPre1', 430, 200, r'The SNR at each stage: $25.0$, $38.8$ and $49.0$ dB.'), '1fr', '1fr', 16, 'start'),
 aside='Example 6.6, part 2.', panel_cls='long')

GIV = r'An FM link carries audio with $W=12$ kHz and $P_{m_n}=0.3$, with $\beta_f=5$ and a matched pre-emphasis and de-emphasis pair of $\tau=75\ \mu$s; the peak deviation is unchanged. It works at $(S/N)_b=30$ dB.'
FND = [('(a)', 'Check the threshold.'), ('(b)', r'Find the de-emphasis gain and $(S/N)_o$ in dB.')]
example(S, 'De-emphasis on a 12 kHz audio channel', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'20(5+1)=120\quad(20.8\ \text{dB})<30\ \text{dB}', 'Above threshold, so the FM result holds.', mt=0, size=28)
 + step(2, r'\frac{W}{f_0}=2\pi\tau W=2\pi\times75\times10^{-6}\times12000=5.655', r'$f_0=2122$ Hz.', size=28)
 + step(3, r'\frac{5.655^3}{3\,[5.655-\arctan5.655]}=\frac{180.8}{3\times4.259}=\R{14.15}\quad(\R{11.5\ \text{dB}})', r'$\arctan5.655=1.396$ rad.', size=28)
 + step(4, r'\Bigl(\frac{S}{N}\Bigr)_o=30+10\log_{10}(3\times25\times0.3)+11.5=30+13.5+11.5=\R{55.0\ \text{dB}}', r'The FM gain is $22.5$, or $13.5$ dB.', size=26)
 + err(r'Adding the de-emphasis gain below threshold.'),
 aside='Extra example, new numbers. PS 6.2.2.')

GIV = r'An FM link sends a tone with $W=4$ kHz and provides $(S/N)_b=200$.'
FND = [('(a)', r'Find the largest index $\beta$ that keeps the link at or above threshold, the bandwidth and $(S/N)_o$.'), ('(b)', r'What happens with $\beta=12$?')]
example(S, 'The largest index a link allows', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'\beta\le\frac{200}{20}-1=\R{9}', 'Design Step 1.', mt=0, size=30)
 + step(2, r'B_c=2(9+1)\times4=\R{80\ \text{kHz}}', "Carson's rule.", size=30)
 + step(3, r'\Bigl(\frac{S}{N}\Bigr)_o=3\times81\times0.5\times200=\R{24300}=\R{43.9\ \text{dB}}', r'A tone has $P_{m_n}=\tfrac12$.', size=30)
 + step(4, r'20(12+1)=260>200', r'With $\beta=12$ the link is below its threshold: the output fills with clicks, although the formula would promise $46.4$ dB.', size=30)
 + err(r'Raising $\beta$ without checking the threshold.'),
 aside='Extra example, new numbers. PS 6.2.1.')

GIV = r'An FM receiver with $W=15$ kHz uses a matched de-emphasis filter with $\tau=25\ \mu$s.'
FND = [('(a)', r'Find $f_0$ and $W/f_0$.'), ('(b)', r'Find the noise reduction in dB, and compare it with $50\ \mu$s.')]
example(S, 'A short de-emphasis time constant', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'f_0=\frac{1}{2\pi\times25\times10^{-6}}=\R{6366\ \text{Hz}},\qquad\frac{W}{f_0}=2\pi\tau W=2.356', r'$f_0=1/(2\pi\tau)$.', mt=0, size=28)
 + step(2, r'\frac{2.356^3}{3\,[2.356-\arctan2.356]}=\frac{13.08}{3\times1.187}=\R{3.67}\ (\R{5.7\ \text{dB}})', r'$\arctan2.356=1.169$ rad.', size=28)
 + step(3, r'10\log_{10}\frac{10.41}{3.67}=4.5\ \text{dB}\ \text{less than }50\ \mu\text{s}', r'Halving $\tau$ doubles $f_0$; less of the band lies above $f_0$, so the reduction shrinks.', size=28)
 + err(r'Taking $\arctan$ in degrees: $\arctan2.356=67.0$ gives a negative bracket.'),
 aside='Extra example, new numbers. PS 6.2.2.')

tryit(S, 'Try it: threshold and de-emphasis',
 r'<p><b>Shows:</b> an FM receiver moved across its threshold, and the output noise with and without de-emphasis.</p><p><b>Change:</b> $(S/N)_b$, the index $\beta$ and the time constant $\tau$.</p><p><b>Predict, then check:</b> below $20(\beta+1)$ the formula no longer holds and the output fills with clicks; $75\ \mu$s gives more reduction than $50\ \mu$s at $W=15$ kHz.</p>',
 [('FM design with a threshold', 'Example 6.5 in code', r'$\beta=6$, $(S/N)_b=370.4$, threshold $140$; $18.5$ W; at threshold $\beta=8.41$, $9.4$ W'),
  ('The gain of de-emphasis', r'$f_0$ and the gain for $75$ and $50\ \mu$s', r'$2122$ Hz, $20.88=13.2$ dB; $3183$ Hz, $10.41=10.2$ dB'),
  ('Clicks below threshold', 'Simulates the discriminator noise at two CNRs', r'at $20$ dB within $5\%$ of the formula; at $3$ dB more than $5$ times it')],
 aside='Laboratory and code pages of Section 6.4 on the course site.')
