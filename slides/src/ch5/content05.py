# Section 5.5: comparison of analog modulation systems
part(5)
S = '5.5 · Comparison of analog modulation systems'
opener('5.5', 'Comparison of analog modulation systems', 'Three measures rank the systems: the bandwidth they use, the power they need, and the receiver they ask for.', ['PS 6.3'])

slide(S, 'Bandwidth efficiency',
 cols(p('Three measures compare the analog systems: bandwidth, power and ease of implementation. Bandwidth comes first.')
      + step(1, r'B_T=\begin{cases}W,&\text{SSB}\\2W,&\text{DSB-SC, AM}\\2(\beta+1)W,&\text{FM, PM}\end{cases}', "VSB lies between SSB and DSB-SC. The FM value is Carson's rule.", mt=4, size=32)
      + step(2, r'\frac{W}{B_T}=1,\quad\frac12,\quad\frac{1}{2(\beta+1)}', r'The <b>bandwidth efficiency</b> $W/B_T$ is the share of the channel the message itself would fill. A busy band, such as short-wave radio, favours SSB.', size=32)
      + p(r'<b>Example.</b> A $120$ kHz channel carries $W=8$ kHz by FM: $2(\beta+1)\times8=120$ gives $\beta+1=7.5$, so the largest index is $\beta=6.5$.', 'tx sm f'),
      fig('cmpBw', 640, 380, r'Transmission bandwidth over message bandwidth: SSB $1$, DSB-SC and AM $2$, FM $2(\beta+1)$: $6$ at $\beta=2$ and $12$ at $\beta=5$.'),
      '1fr', '640px', 44),
 aside='PS 6.3. Bandwidth efficiency.')

slide(S, 'Power efficiency',
 cols(p(r'The second measure is the output SNR each system gives at the same received power, as a gain over $(S/N)_b$.')
      + step(1, r'\frac{(S/N)_o}{(S/N)_b}=\begin{cases}1,&\text{DSB-SC, SSB}\\\eta<1,&\text{AM}\\3\beta_f^2P_{m_n},&\text{FM above threshold}\end{cases}', 'The key results of 5.1 to 5.3.', mt=4, size=30)
      + step(2, r'\frac{P_{T,\text{AM}}}{P_{T,\text{SSB}}}=\frac{1}{\eta},\qquad \frac{P_{T,\text{FM}}}{P_{T,\text{SSB}}}=\frac{1}{3\beta_f^2P_{m_n}}', r'$(S/N)_b$ grows in step with $P_T$, so a system with gain $g$ needs $1/g$ times the power of a system with gain $1$.', size=30)
      + box('Result', r'<p>Above threshold and with $3\beta_f^2P_{m_n}>1$, FM is the most power-efficient and AM the least. FM pays for it in bandwidth. A narrowband FM link with $3\beta_f^2P_{m_n}<1$ is worse than baseband.</p>', 'green'),
      fig('cmpSnr', 640, 400, r'$(S/N)_o$ of a tone against $(S/N)_b$: SSB and DSB-SC (green), AM with $a=1$ (amber, dashed), FM for $\beta=2$ and $\beta=5$, dotted below threshold.')
      + p(r'<b>Example.</b> A tone by AM, $a=1$, or by FM, $\beta=5$: gains $\tfrac13$ and $37.5$. Above threshold, FM needs $1/112.5$ of the AM power, $20.5$ dB less.', 'tx sm f', 'margin-top:8px'),
      '1fr', '640px', 44),
 aside='PS 6.3. Power efficiency.')

slide(S, 'Ease of implementation',
 cols(p('The third measure is the receiver each system needs.')
      + box('Conventional AM', r'<p>The envelope detector needs no locally generated carrier. One transmitter serves many cheap receivers, so broadcast AM spends power on the carrier.</p>')
      + box('DSB-SC and SSB', r'<p>A phase error multiplies the DSB-SC output SNR by $\cos^2\phi$, so the receiver must recover the carrier. In SSB a phase error mixes in $\hat m(t)$ and distorts the message. SSB also needs a sharp sideband filter.</p>')
      + box('FM', r'<p>The message is in the phase. A limiter removes amplitude changes, and the transmitter amplifier may be nonlinear.</p>', 'green'),
      fig('cmpImpl', 760, 560, r'Three receivers. AM: a diode and an $RC$ filter. DSB-SC and SSB: a local carrier in phase, from a phase-locked loop. FM: a limiter and a discriminator.'),
      '1fr', '760px', 44, 'start'),
 aside='PS 6.3. Ease of implementation.')

GIV = r'A message with $W=8$ kHz and $P_{m_n}=0.2$ is sent with $P_T=5$ kW over a $120$ kHz channel. The loss is $80$ dB, and $N_0/2=10^{-12}$ W/Hz.'
FND = [('(a)', r'Find $(S/N)_b$, and $(S/N)_o$ for SSB and for AM with $a=0.9$.'), ('(b)', r'Find $(S/N)_o$ for FM with the largest $\beta$ the channel allows.')]
example(S, 'Example 5.7: AM, SSB and FM in one channel', 'Example 5.7 · part 1 of 2', 'EXAMPLE 5.7', GIV, FND, [0],
 sol('SOLUTION (a)')
 + p(r'<b>Method.</b> Find $(S/N)_b$ once, then multiply it by the gain of each system. For FM, take $\beta$ from Carson and check the threshold first.', 'tx sm')
 + step(1, r'P_R=P_T\cdot10^{-80/10}=5\times10^{3}\times10^{-8}=5\times10^{-5}\ \text{W}', r'$80$ dB is a factor $10^8$.', mt=4, size=28)
 + step(2, r'\Bigl(\frac{S}{N}\Bigr)_b=\frac{5\times10^{-5}}{2\times10^{-12}\times8000}=\R{3125}\quad(\R{34.9\ \text{dB}})', r'$N_0=2\times10^{-12}$ W/Hz. This is also the SSB output SNR, in $8$ kHz of the channel.', size=28)
 + step(3, r'\eta=\frac{0.81\times0.2}{1+0.162}=0.1394,\quad\Bigl(\frac{S}{N}\Bigr)_o=0.1394\times3125=435.6\ (\R{26.4\ \text{dB}})', r'Use $a^2=0.81$. AM uses $16$ kHz and loses $8.6$ dB against SSB.', size=27)
 + err(r'Using $a=0.9$ in $\eta$ instead of $a^2=0.81$: the AM answer is $0.4$ dB too high.'),
 aside='Example 5.7, part 1. PS 6.3.')

example(S, 'Example 5.7: AM, SSB and FM in one channel', 'Example 5.7 · part 2 of 2', 'EXAMPLE 5.7', GIV, FND, [1],
 sol('SOLUTION (b)')
 + step(4, r'2(\beta+1)\times8=120\Rightarrow\R{\beta=6.5},\qquad20(\beta+1)=150<3125', '$13.2$ dB above threshold: the FM result holds.', mt=4, size=28)
 + step(5, r'\Bigl(\frac{S}{N}\Bigr)_o=3\times6.5^2\times0.2\times3125=25.35\times3125=79219\ (\R{49.0\ \text{dB}})', 'FM fills the whole $120$ kHz.', size=27)
 + p(r'<b>Check.</b> FM over AM is $25.35/0.1394=182$, or $22.6$ dB; and $49.0-26.4=22.6$.', 'tx sm')
 + cols(fig('exCmp0', 440, 180, r'The output SNR of each system, same $5$ kW transmitter.'),
        fig('exCmp1', 440, 180, r'FM $(S/N)_o$ against $\beta$ at $(S/N)_b=3125$; the channel limits $\beta$ to $6.5$ (amber).'), '1fr', '1fr', 16, 'start'),
 aside='Example 5.7, part 2.')

GIV = r'A tone with $W=5$ kHz must reach $(S/N)_o=40$ dB over a channel that loses $90$ dB and adds noise with $N_0/2=5\times10^{-15}$ W/Hz.'
FND = [('(a)', r'Find $P_T$ and $B_T$ for SSB and for AM with $a=1$.'), ('(b)', r'Find $P_T$ and $B_T$ for FM with $\beta_f=4$, and check the threshold.')]
example(S, 'One target, three systems', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'N_0W=10^{-14}\times5\times10^{3}=5\times10^{-11}\ \text{W},\qquad P_T=10^{9}\,P_R', r'$N_0=10^{-14}$ W/Hz; $90$ dB is a factor $10^9$.', mt=0, size=28)
 + step(2, r'\text{SSB: }P_R=10^4\times5\times10^{-11}=5\times10^{-7}\ \text{W},\quad \R{P_T=500\ \text{W}},\ B_T=5\ \text{kHz}', r'$40$ dB is $10^4$ and the SSB gain is $1$.', size=27)
 + step(3, r'\text{AM: }\eta=\frac{0.5}{1.5}=\frac13,\quad \R{P_T=1500\ \text{W}},\ B_T=10\ \text{kHz}', r'A tone at $a=1$.', size=27)
 + step(4, r'\begin{aligned}\text{FM: }&(S/N)_b=10^4/24=416.7>20(4+1)=100\\&P_R=2.08\times10^{-8}\ \text{W},\quad \R{P_T=20.8\ \text{W}},\ B_T=50\ \text{kHz}\end{aligned}', r'Gain $3\times16\times0.5=24$; above threshold.', size=27)
 + err(r'Skipping the threshold check for FM.'),
 aside='Extra example, new numbers. PS 6.3.')

GIV = r'A radio channel is $30$ kHz wide. Messages are tones with $W=5$ kHz.'
FND = [('(a)', r'How many SSB messages fit in the channel, side by side?'), ('(b)', r'With one FM message in the whole channel, find $\beta$ and its gain over baseband in dB.')]
example(S, 'A channel shared or spent', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'\frac{30}{5}=\R{6}\ \text{SSB messages}', r'Each SSB message needs $B_T=W=5$ kHz.', mt=0, size=30)
 + step(2, r'2(\beta+1)\times5=30\ \Longrightarrow\ \R{\beta=2}', "Carson's band fills the channel.", size=30)
 + step(3, r'3\beta^2P_{m_n}=3\times4\times0.5=6\quad(\R{7.8\ \text{dB}})', r'A tone has $P_{m_n}=\tfrac12$.', size=30)
 + p(r'At the same received power per message, the channel either carries six messages at $(S/N)_b$ each, or one FM message $7.8$ dB better, if $(S/N)_b\ge60$ (its threshold). Bandwidth and power trade against each other.', 'tx sm')
 + err(r'Comparing FM and SSB at different received powers. The gain is defined at the same $P_R$.'),
 aside='Extra example, new numbers. PS 6.3.')

GIV = r'A tone must reach $(S/N)_o=40$ dB. Compare SSB, AM with $a=1$, and FM with $\beta_f=3$.'
FND = [('(a)', r'Find the $(S/N)_b$ each system needs, in dB.'), ('(b)', r'Check the FM threshold.')]
example(S, 'The baseband SNR each system needs', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'\text{SSB: }\R{40.0\ \text{dB}},\qquad\text{AM: }40+4.8=\R{44.8\ \text{dB}}', r'SSB gain $1$; AM gain $\eta=\tfrac13$, that is $-4.8$ dB.', mt=0, size=28)
 + step(2, r'\text{FM: }3\times9\times0.5=13.5\ (11.3\ \text{dB}),\qquad40-11.3=\R{28.7\ \text{dB}}', 'The FM gain.', size=28)
 + step(3, r'20(3+1)=80\ (19.0\ \text{dB})<28.7\ \text{dB}', 'FM is above its threshold, so its result holds.', size=28)
 + p(r'FM needs $16.1$ dB less $(S/N)_b$ than AM, in $B_c=8W$ instead of $2W$.', 'tx sm')
 + err(r'Subtracting the AM loss instead of adding it: AM needs more $(S/N)_b$, not less.'),
 aside='Extra example, new numbers. PS 6.3.')

tryit(S, 'Try it: comparing analog systems',
 r'<p><b>Shows:</b> the output SNR and the bandwidth of SSB, conventional AM and FM at one received power.</p><p><b>Change:</b> $(S/N)_b$, the AM index $a$, the FM index $\beta$ and the message power.</p><p><b>Predict, then check:</b> SSB sits on the baseband line; AM is below it by $\eta$; FM is above it when $3\beta^2P_{m_n}>1$, until its threshold.</p>',
 [('AM, SSB and FM in one channel', 'Example 5.7 in code', r'$(S/N)_b=34.9$ dB; AM $26.4$, SSB $34.9$, FM $49.0$ dB'),
  ('Power for one target, three systems', r'$P_T$ of each system for one target', r'SSB $16000$ W; AM $114765$ W; FM $631$ W, above threshold'),
  ('Bandwidth and power efficiency side by side', r'$B_T/W$, $W/B_T$ and the gain of each system', r'SSB $1.0$, $0$ dB; AM $2.0$, $-8.6$ dB; FM $15.0$, $14.0$ dB')],
 aside='Laboratory and code pages of Section 5.5 on the course site.')
