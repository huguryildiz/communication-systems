# Sections 3.7 (multiplexing) and 3.8 (AM radio broadcasting)
part(7)
S = '3.7 · Multiplexing'
opener('3.7', 'Multiplexing', 'Many messages on one channel: side by side in frequency, or two on one carrier in quadrature.', ['PS 3.4', 'PS 3.4.1', 'PS 3.4.2'])

slide(S, 'Frequency-division multiplexing',
 cols(p('<b>Multiplexing</b> sends many messages over one channel. <b>Frequency-division multiplexing</b> (FDM) gives each of $K$ messages of bandwidth $W$ its own carrier.', 'tx sm')
      + p('Adjacent carriers are $\\Delta f$ apart: one channel width plus a <b>guard band</b> $g$, an empty gap that lets real filters separate the channels. Each channel is followed by one guard band.', 'tx sm')
      + eq(r'\Delta f=\begin{cases}2W+g, & \text{DSB}\\ W+g, & \text{SSB}\end{cases}\qquad B=K\,\Delta f', size=38)
      + box('The receiver', '<p>A bank of bandpass filters separates the channels; each output is demodulated and lowpass filtered as one AM signal.</p>')
      + p('<b>Example.</b> Eight messages, $W=3$ kHz, $g=1$ kHz, DSB: $\\Delta f=2(3)+1=7$ kHz and $B=8(7)=56$ kHz. SSB: $8(3+1)=32$ kHz.', 'tx sm f'),
      fig('fdmD', 640, 270, 'Three DSB channels, $W=4$ kHz, $2W+g$ apart; violet: a guard band $g=2$ kHz.') + fig('fdmS', 640, 270, 'Three SSB channels, only $W+g$ apart.'), '1fr', '640px', 36, 'start'),
 aside='PS 3.4.1.')

slide(S, 'Quadrature-carrier multiplexing',
 cols(p('Two DSB-SC waves can also share one band. <b>Quadrature-carrier multiplexing</b> (QCM) puts them on the cosine and the sine of the same carrier.')
      + eq(r's(t)=A_cm_1(t)\cos(2\pi f_ct)+A_cm_2(t)\sin(2\pi f_ct)', 'the two carriers are $90^\\circ$ apart: <b>quadrature</b>', size=38)
      + box('Bandwidth', '<p>Both waves occupy $f_c\\pm W$. Two messages share $2W$, so each takes $W$, as with SSB.</p>', 'green')
      + p('<b>Example.</b> Two audio messages with $W=5$ kHz occupy $B_T=2W=10$ kHz together; two DSB-SC waves on separate carriers would need $20$ kHz.', 'tx sm f', style='margin-top:12px'),
      fig('qcmTx', 740, 420, 'The QCM transmitter: two messages on the cosine and the sine of one carrier.'), '1fr', '740px', 40),
 aside='PS 3.4.2.')

slide(S, 'Demodulating QCM',
 cols(p('The receiver for $m_1(t)$ multiplies by a local cosine with phase error $\\phi$, then lowpass filters. Write $\\theta=2\\pi f_ct$.', 'tx sm')
      + step(1, r'\begin{aligned}u\cos(\theta+\phi)&=A_cm_1\cos\theta\cos(\theta+\phi)+A_cm_2\sin\theta\cos(\theta+\phi)\\&=\tfrac{A_c}{2}m_1\big[\cos\phi+\cos(2\theta+\phi)\big]+\tfrac{A_c}{2}m_2\big[\sin(2\theta+\phi)-\sin\phi\big]\end{aligned}', 'Product identities for $\\cos\\cos$ and $\\sin\\cos$.', size=29, mt=4)
      + step(2, r'y_1(t)=\R{\frac{A_c}{2}\big[m_1(t)\cos\phi-m_2(t)\sin\phi\big]}', 'The lowpass filter removes the terms at $2f_c$. With $\\phi=0$: $\\tfrac{A_c}{2}m_1(t)$.', size=34)
      + p('The leak of $m_2$ is <b>crosstalk</b>. For two messages of equal power the ratio of crosstalk to wanted power is $\\tan^2\\phi$. <b>Example:</b> $\\phi=10^\\circ$ gives $20\\log_{10}(\\tan10^\\circ)=20\\log_{10}0.176=-15.1$ dB.', 'tx sm f ctl'),
      fig('qcmRx', 620, 400, 'Output $y_1(t)$ (green) for $A_c=2$, $\\phi=20^\\circ$. Dashed: $m_1(t)$; red: crosstalk from $m_2(t)$.'), '1fr', '620px', 32),
 aside='PS 3.4.2.')

GIV6 = 'A QCM wave has $A_c=2$, $m_1(t)=3\\cos(2\\pi\\,1000\\,t)$ and $m_2(t)=2\\cos(2\\pi\\,3000\\,t)$. The receiver for $m_1$ multiplies by $\\cos(2\\pi f_ct+\\phi)$ with $\\phi=15^\\circ$ and lowpass filters.'
FND6 = [('(a)', 'Find the output $y_1(t)$.'), ('(b)', 'Find the crosstalk ratio in decibels.')]
example(S, 'Example 3.6: crosstalk in QCM', 'Example 3.6 · part 1 of 2', 'EXAMPLE 3.6', GIV6, FND6, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Use the QCM output with a phase error, put in the values, compare the amplitudes of the two tones.', 'tx sm')
 + step(1, r'y_1(t)=\frac{A_c}{2}\big[m_1(t)\cos\phi-m_2(t)\sin\phi\big]', 'The wanted term keeps the shape of $m_1$, the crosstalk the shape of $m_2$.', mt=4, size=34)
 + step(2, r'y_1(t)=3\cos15^\circ\cos(2\pi\,1000\,t)-2\sin15^\circ\cos(2\pi\,3000\,t)', 'Put in the values; the factor $A_c/2$ is $1$.', size=32)
 + step(3, r'y_1(t)=\R{2.90\cos(2\pi\,1000\,t)-0.52\cos(2\pi\,3000\,t)}', '$\\cos15^\\circ=0.966$ and $\\sin15^\\circ=0.259$: $3(0.966)=2.90$, $2(0.259)=0.52$.', size=32),
 aside='Example 3.6, part 1.')

example(S, 'Example 3.6: crosstalk in QCM', 'Example 3.6 · part 2 of 2', 'EXAMPLE 3.6', GIV6, FND6, [1],
 sol('SOLUTION (b)')
 + step(4, r'\frac{2\sin15^\circ}{3\cos15^\circ}=0.1786,\qquad20\log_{10}0.1786=\R{-15.0\ \text{dB}}', 'Use the unrounded amplitudes. Compare amplitudes, so use $20\\log_{10}$, not $10\\log_{10}$.', mt=0, size=34)
 + p('<b>Check.</b> The ratio is $(2\\sin\\phi)/(3\\cos\\phi)=\\tfrac23\\tan\\phi=\\tfrac23(0.2679)=0.1786$.', 'tx sm')
 + cols(fig('exQ0', 470, 226, 'Lines of $y_1$ with $\\phi=0$.'), fig('exQ1', 470, 226, 'At $\\phi=15^\\circ$: crosstalk line in red.'), gap=16)
 + err('$\\tan\\phi$ alone holds only for equal amplitudes; here the ratio is $\\tfrac23\\tan\\phi$.'),
 aside='Example 3.6, part 2.')

tryit(S, 'Try it: QCM',
 '<p><b>Shows:</b> the two outputs $y_1$ and $y_2$ against $m_1$ and $m_2$, with the crosstalk marked.</p><p><b>Change:</b> the phase error from $0^\\circ$ to $45^\\circ$; the amplitude $A_2$ of $m_2$ from $0$ to $2$.</p><p><b>Predict, then check:</b> at $\\phi=20^\\circ$ and $A_2=1$, $\\cos\\phi=0.940$ and both crosstalk readouts give $20\\log_{10}\\tan20^\\circ=-8.8$ dB.</p>',
 [('mux-fdm', 'Three tones on $20$, $30$, $40$ kHz carriers', 'lines at $19$, $21$, $28$, $32$, $37$, $43$ kHz; channel 2 returns only its $2000$ Hz tone ($1.0000$)'),
  ('mux-qcm', 'Two messages on cos and sin', '$y_1$: $1.0000$ at $1000$ Hz; $y_2$: $0.5000$ at $3000$ Hz; no leak'),
  ('mux-crosstalk', 'Example 3.6 at three phase errors', '$-24.7$, $-18.6$, $-15.0$ dB at $5^\\circ$, $10^\\circ$, $15^\\circ$')],
 aside='Laboratory and code page of Section 3.7 on the course site.')

example(S, 'Planning an FDM band', 'Extra example', 'EXTRA EXAMPLE',
 'Five music channels with $W=7.5$ kHz share a cable. Each channel is followed by a guard band $g=2$ kHz, and the first carrier is at $100$ kHz.',
 [('(a)', 'Find $\\Delta f$, the carriers and $B$ for DSB.'), ('(b)', 'Find $B$ for SSB and the saving.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\Delta f=2W+g=2(7.5)+2=\R{17\ \text{kHz}}', 'A DSB channel is $2W$ wide.', mt=0, size=34)
 + step(2, r'f_{c,k}=100+17(k-1):\ \R{100,\ 117,\ 134,\ 151,\ 168\ \text{kHz}}', 'Carriers $\\Delta f$ apart.', size=34)
 + step(3, r'B=K\,\Delta f=5(17)=\R{85\ \text{kHz}}', 'Five channels, each with its guard band.', size=34)
 + step(4, r'B_{\text{SSB}}=5(7.5+2)=\R{47.5\ \text{kHz}},\qquad85-47.5=37.5\ \text{kHz saved}', 'An SSB channel is $W$ wide; the guard bands stay.', size=30),
 aside='Extra example, new numbers.')

example(S, 'How small must the phase error be?', 'Extra example', 'EXTRA EXAMPLE',
 'A QCM link has $A_c=4$, $m_1(t)=\\cos(2\\pi\\,800\\,t)$ and $m_2(t)=\\cos(2\\pi\\,2000\\,t)$. The receiver for $m_1$ has a phase error $\\phi$.',
 [('(a)', 'Find $y_1(t)$ and the crosstalk ratio for $\\phi=5^\\circ$.'), ('(b)', 'Find the largest $\\phi$ for a crosstalk ratio of $-30$ dB.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\begin{aligned}y_1&=2\big[\cos5^\circ\,m_1-\sin5^\circ\,m_2\big]\\&=\R{1.992\cos(2\pi\,800\,t)-0.174\cos(2\pi\,2000\,t)}\end{aligned}', '$A_c/2=2$; $\\cos5^\\circ=0.9962$, $\\sin5^\\circ=0.0872$.', mt=0, size=31)
 + step(2, r'20\log_{10}\frac{0.174}{1.992}=20\log_{10}(\tan5^\circ)=20\log_{10}0.0875=\R{-21.2\ \text{dB}}', 'Equal amplitudes, so the amplitude ratio is $\\tan\\phi$.', size=31)
 + step(3, r'20\log_{10}|\tan\phi|\le-30\ \Rightarrow\ |\tan\phi|\le10^{-1.5}=0.0316\ \Rightarrow\ \R{|\phi|\le1.81^\circ}', 'Solve for $|\\phi|<90^\\circ$; an error of either sign counts.', size=27),
 aside='Extra example, new numbers.')

# ---------------- 3.8 ----------------
S = '3.8 · AM radio broadcasting'
opener('3.8', 'AM radio broadcasting', 'The superheterodyne receiver: every station moved to one fixed frequency, and the image that comes with it.', ['PS 3.5'])

slide(S, 'The superheterodyne receiver',
 cols(p('A radio must pick one station out of many. The <b>superheterodyne</b> receiver first moves the chosen station to one fixed frequency.', 'tx sm')
      + step(1, r'\begin{aligned}\cos(2\pi f_ct)\cos(2\pi f_{LO}t)&=\tfrac12\cos\big(2\pi(f_{LO}-f_c)t\big)\\&\quad+\tfrac12\cos\big(2\pi(f_{LO}+f_c)t\big)\end{aligned}', 'The <b>mixer</b> multiplies the station by a <b>local oscillator</b> (LO) at $f_{LO}$.', size=29, mt=4)
      + step(2, r'f_{LO}-f_c=f_{IF}\ \Rightarrow\ \R{f_{LO}=f_c+f_{IF}},\qquad f_{IF}=455\ \text{kHz}', 'The LO sits above the station (<b>high-side injection</b>). Tuning moves $f_{LO}$ with $f_c$, so the difference stays at $f_{IF}$; the sum $2f_c+f_{IF}$ is filtered out.', size=32)
      + box('The fixed IF stage', '<p>The <b>intermediate frequency</b> (IF) amplifier is a fixed filter about $10$ kHz wide, one AM station. An envelope detector follows it.</p>', f=True)
      + p('<b>Example.</b> Tuned to $1000$ kHz: $f_{LO}=1000+455=1455$ kHz.', 'tx sm f', style='margin-top:10px'),
      fig('superhet', 720, 320, 'Automatic volume control (AVC) sets the IF gain from the detector output.'), '1fr', '720px', 36),
 aside='PS 3.5.')

slide(S, 'The image frequency',
 cols(p('The difference term of the mixer depends only on $|f-f_{LO}|$. A station on the other side of the oscillator also lands at $f_{IF}$.', 'tx sm')
      + eq(r'f_c=f_{LO}-f_{IF},\qquad f_c^{\prime}=f_{LO}+f_{IF}=\R{f_c+2f_{IF}}', 'the <b>image frequency</b>: the IF filter cannot tell it from the wanted one', size=36)
      + p('So the image must be stopped before the mixer, by the radio-frequency (RF) filter centred on $f_c$. The image lies $2f_{IF}$ away.', 'tx sm')
      + eq(r'B_c<B_{RF}<2f_{IF}', 'design rule: pass the station of width $B_c$; keep the RF band well short of the image', size=36)
      + box('Two filters', '<p>The RF filter can be wide; how far it weakens the image depends on its shape. The narrow filter at the fixed IF removes adjacent channels.</p>', f=True)
      + p('<b>Example.</b> Tuned to $700$ kHz: image at $700+910=1610$ kHz.', 'tx sm f', style='margin-top:8px'),
      fig('image', 720, 420, 'Tuned to $1000$ kHz: IF filter at $455$, RF filter around the station, LO at $1455$, image at $1910$ kHz. Widths not to scale.'), '1fr', '720px', 36),
 aside='PS 3.5. The upper limit is a conservative design rule; how much the image is weakened also depends on the shape of the RF filter.')

GIV7 = 'An AM receiver with $f_{IF}=455$ kHz covers $540$ to $1600$ kHz and is tuned to $1200$ kHz.'
FND7 = [('(a)', 'Find the oscillator frequency, the image, and the RF bandwidth the design rule allows.'), ('(b)', 'Find the range the oscillator must cover, above and below the station.')]
example(S, 'Example 3.7: planning a receiver', 'Example 3.7 · part 1 of 2', 'EXAMPLE 3.7', GIV7, FND7, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Put the LO $f_{IF}$ above the station; the image is $f_{IF}$ above the LO; the RF filter must stop it.', 'tx sm')
 + step(1, r'f_{LO}=f_c+f_{IF}=1200+455=\R{1655\ \text{kHz}}', 'The difference frequency is then $f_{IF}$.', mt=4, size=34)
 + step(2, r'f_c^{\prime}=f_{LO}+f_{IF}=1655+455=\R{2110\ \text{kHz}}', 'Both land at the IF: $1655-1200=455$ and $2110-1655=455$ kHz.', size=34)
 + step(3, r'B_c<B_{RF}<2f_{IF}=2(455)=\R{910\ \text{kHz}}', 'The RF filter is centred on $f_c$; the image lies $2f_{IF}$ away.', size=34),
 aside='Example 3.7, part 1.')

example(S, 'Example 3.7: planning a receiver', 'Example 3.7 · part 2 of 2', 'EXAMPLE 3.7', GIV7, FND7, [1],
 sol('SOLUTION (b)')
 + step(4, r'540+455=995,\ \ 1600+455=2055\ \text{kHz},\qquad\frac{2055}{995}=\R{2.07}', 'Oscillator above the station, over the whole band.', mt=0, size=32)
 + step(5, r'540-455=85,\ \ 1600-455=1145\ \text{kHz},\qquad\frac{1145}{85}=\R{13.5}', 'Oscillator below the station: a far wider ratio.', size=32)
 + cols(err('Avoid the LO below the station. A tuned circuit needs a capacitor range of the frequency ratio squared: $(1145/85)^2\\approx181$ against $(2055/995)^2\\approx4.3$.'),
        fig('exSup', 520, 300, 'LO $f_c+455$ (violet), image $f_c+910$ (red), the other choice $f_c-455$ (dashed).'), '1fr', '520px', 20),
 aside='Example 3.7, part 2.')

tryit(S, 'Try it: the superheterodyne receiver',
 '<p><b>Shows:</b> the wanted station, the image station of equal strength, the RF filter and what reaches the IF.</p><p><b>Change:</b> the station from $540$ to $1600$ kHz; the RF bandwidth from $100$ to $1500$ kHz.</p><p><b>Predict, then check:</b> at $1000$ kHz the readouts give $f_{LO}=1455$ kHz and the image at $1910$ kHz; with $B_{RF}=400$ kHz the image is $26.3$ dB down.</p>',
 [('radio-plan', 'Oscillator and image ranges', 'LO above: $995$ to $2055$ kHz, ratio $2.07$; below: $85$ to $1145$, ratio $13.47$; tuned to $1200$: LO $1655$, image $2110$'),
  ('radio-image', 'Station at $1000$ kHz and image at $1910$ kHz', 'without an RF filter both reach $455$ kHz (line $1.000$); with one the image lines at $453$ and $457$ kHz vanish and $455$ kHz falls to $0.500$'),
  ('radio-chain', 'Mixer, IF filter and detector', 'IF carrier amplitude $0.5000$; recovered index $a=0.5000$')],
 aside='Laboratory and code page of Section 3.8 on the course site.')

example(S, 'A short-wave receiver', 'Extra example', 'EXTRA EXAMPLE',
 'A short-wave receiver uses $f_{IF}=1.6$ MHz with its oscillator above the station. It is tuned to $7.2$ MHz.',
 [('(a)', 'Find $f_{LO}$ and the image.'), ('(b)', 'Find the RF bandwidth the design rule allows.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'f_{LO}=f_c+f_{IF}=7.2+1.6=\R{8.8\ \text{MHz}}', 'Oscillator $f_{IF}$ above the station.', mt=0, size=34)
 + step(2, r'f_c^{\prime}=f_c+2f_{IF}=7.2+3.2=\R{10.4\ \text{MHz}}', 'Check: $10.4-8.8=1.6=f_{IF}$.', size=34)
 + step(3, r'B_c<B_{RF}<2f_{IF}=\R{3.2\ \text{MHz}}', 'A higher IF puts the image further away, so the RF filter may be wider.', size=34),
 aside='Extra example, new numbers.')

example(S, 'Which station is the image?', 'Extra example', 'EXTRA EXAMPLE',
 'A listener with an AM receiver ($f_{IF}=455$ kHz, oscillator above the station) hears a strong station at $1560$ kHz mixed into the wanted one.',
 [('(a)', 'To which frequency is the receiver tuned, if $1560$ kHz is its image?'), ('(b)', 'Find the oscillator frequency and check.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'f_c^{\prime}=f_c+2f_{IF}\ \Rightarrow\ f_c=1560-910=\R{650\ \text{kHz}}', 'Solve the image relation for $f_c$.', mt=0, size=34)
 + step(2, r'f_{LO}=650+455=\R{1105\ \text{kHz}}', 'Oscillator above the station.', size=34)
 + step(3, r'|650-1105|=455,\qquad|1560-1105|=455\ \text{kHz}', 'Check: both stations land at the IF.', size=34)
 + err('Do not subtract one $f_{IF}$: $1560-455=1105$ kHz is the oscillator, not the station.'),
 aside='Extra example, new numbers.')
