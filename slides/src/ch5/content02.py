# Section 5.2: noise in SSB and conventional AM
part(2)
S = '5.2 · Noise in SSB and conventional AM'
opener('5.2', 'Noise in SSB and conventional AM', 'SSB reaches the baseband SNR in half the band. Conventional AM falls short by its efficiency, and its envelope detector fails at low SNR.', ['PS 6.1.3', 'PS 6.1.4'])

slide(S, 'The SSB receiver with noise',
 cols(p(r'An SSB wave keeps one sideband of the message, so it fills only $W$ next to $f_c$. Its noise-limiting filter covers that band and no more.')
      + p(r'The wave is $s(t)=A_cm(t)\cos2\pi f_ct\mp A_c\hat m(t)\sin2\pi f_ct$ (2.4). $\hat m(t)$ is the Hilbert transform of $m(t)$; the upper sign gives the upper sideband.', 'tx sm')
      + step(1, r'\begin{aligned}r(t)&=\bigl[A_cm+n_I\bigr]\cos2\pi f_ct+\bigl[\mp A_c\hat m-n_Q\bigr]\sin2\pi f_ct\end{aligned}', 'Add the bandpass noise, then collect the cosine terms and the sine terms.', mt=4, size=30)
      + step(2, r'y(t)=\tfrac12A_cm(t)+\tfrac12n_I(t)', r'Multiply by $\cos2\pi f_ct$ and keep $|f|<W$: $\cos^2x=\tfrac12+\tfrac12\cos2x$, $\sin x\cos x=\tfrac12\sin2x$. The sine term leaves only terms at $2f_c$.', size=32),
      fig('ssbBand', 680, 250, r'An upper-sideband signal (cyan) fills $f_c<|f|<f_c+W$. The filter (amber) passes the noise $N_0/2$ on that band only.')
      + fig('ssbRx', 680, 170, r'The receiver: a filter $W$ wide, a mixer with $\cos2\pi f_ct$, a lowpass filter of width $W$.', style='margin-top:6px'),
      '1fr', '680px', 44),
 aside='PS 6.1.3. The coherent SSB receiver with noise at its input.')

slide(S, 'Output SNR of SSB',
 cols(step(3, r'\begin{aligned}P_o&=\frac{A_c^2}{4}P_m,\qquad P_n=\frac{N_0}{2}\cdot2W=N_0W\\P_{n_o}&=\tfrac14P_{n_I}=\tfrac14N_0W\end{aligned}', r'The filter passes $W$ at $+f_c$ and $W$ at $-f_c$. The in-phase part keeps the power, $P_{n_I}=P_n$ (4.6).', mt=0, size=30)
      + step(4, r'P_R=\frac{A_c^2}{2}P_m+\frac{A_c^2}{2}P_{\hat m}=A_c^2P_m', r'The Hilbert transform keeps the power of a message with no DC, $P_{\hat m}=P_m$; $m$ and $\hat m$ are orthogonal, so the cross term vanishes.', size=30)
      + step(5, r'\Bigl(\frac{S}{N}\Bigr)_o=\frac{A_c^2P_m/4}{N_0W/4}=\frac{A_c^2P_m}{N_0W}=\frac{P_R}{N_0W}=\R{\Bigl(\frac{S}{N}\Bigr)_b}', 'Divide the signal power by the noise power, then use Step 4.', size=30)
      + box('Key result', r'<p>SSB matches baseband and DSB-SC, in half the bandwidth of DSB-SC. Against DSB-SC it halves the noise and also halves the useful output power.</p>', 'green'),
      fig('ssbNoise1', 600, 230, r'The in-phase part: the band shifted down by $f_c$ and its mirror shifted up meet without overlap, so $S_{n_I}=N_0/2$ on $|f|<W$.')
      + fig('ssbNoise2', 600, 230, r'The output noise $\tfrac12n_I$: $N_0/8$ on $|f|<W$, of power $\tfrac14N_0W$.', style='margin-top:6px'),
      '1fr', '600px', 44),
 aside='PS 6.1.3. SSB equals baseband.')

slide(S, 'The SSB chain in spectra',
 cols(p('Follow the signal and the noise through each block of the SSB receiver.')
      + '<ol class="steps" style="font-size:30px;line-height:1.38;margin:6px 0 14px 0;padding-left:40px">'
        r'<li><b>Input.</b> $s(t)$ fills $f_c<|f|<f_c+W$; white noise $N_0/2$ covers every $f$.</li>'
        r'<li><b>Bandpass filter.</b> $s(t)$ passes whole; noise $N_0/2$ on one band $W$ wide on each side, power $N_0W$. Input SNR $(S/N)_i=P_R/(N_0W)$.</li>'
        r'<li><b>Mixer and lowpass filter.</b> $\tfrac12A_cm(t)$, power $\tfrac{A_c^2}{4}P_m$; noise $\tfrac12n_I$ of density $N_0/8$, power $\tfrac14N_0W$.</li>'
        r'<li><b>Output.</b> $(S/N)_o=P_R/(N_0W)=(S/N)_i=(S/N)_b$.</li></ol>'
      + box('Input and output SNR', r'<p>SSB passes no extra noise, so the demodulator keeps the input SNR. DSB-SC doubles its input SNR, but starts from half: both end at $(S/N)_b$.</p>'),
      fig('ssbChain', 700, 560, r'Top: the upper sideband (cyan) and the noise $N_0/2$ (dashed), with the filter band (amber). Middle: after the filter. Bottom: the output message spectrum and the noise $N_0/8$ on $|f|<W$.'),
      '1fr', '700px', 44),
 aside='PS 6.1.3. The whole SSB receiver chain in one figure.')

slide(S, 'Conventional AM, coherent detection',
 cols(p(r'Conventional AM adds a carrier: $s(t)=A_c[1+am_n(t)]\cos2\pi f_ct$ (2.3). The <b>normalised message</b> is $m_n(t)=m(t)/\max|m(t)|$, so $|m_n|\le1$; $a$ is the modulation index.', 'tx sm')
      + step(1, r'r(t)=\bigl[A_c(1+am_n(t))+n_I(t)\bigr]\cos2\pi f_ct-n_Q(t)\sin2\pi f_ct', 'Add the bandpass noise. The carrier and the in-phase noise share the cosine.', mt=4, size=29)
      + step(2, r'\begin{aligned}y_1(t)&=\tfrac12\bigl[A_c+A_cam_n(t)+n_I(t)\bigr]\\y(t)&=\tfrac12A_cam_n(t)+\tfrac12n_I(t)\end{aligned}', r'Mix with $\cos2\pi f_ct$ and filter, as for DSB-SC. A series capacitor removes the constant $\tfrac12A_c$, which carries no message.', size=30)
      + step(3, r'\Bigl(\frac{S}{N}\Bigr)_o=\frac{\tfrac14A_c^2a^2P_{m_n}}{\tfrac14\cdot2N_0W}=\frac{A_c^2a^2P_{m_n}}{2N_0W}', r'$P_{m_n}$ is the power of $m_n$. The noise is that of DSB-SC: $P_n=2N_0W$, $P_{n_o}=\tfrac14P_n$.', size=30),
      fig('amSpec', 640, 280, r'Conventional AM spends part of its power on the carrier lines (arrows at $\pm f_c$). The filter passes $2W$ about $\pm f_c$, as for DSB-SC.')
      + p(r'<b>Example.</b> $a=1$ and a tone, $P_{m_n}=\tfrac12$: the sidebands hold $0.5/1.5=\tfrac13$ of the received power. Only that part carries the message.', 'tx sm f', 'margin-top:10px'),
      '1fr', '640px', 44),
 aside='PS 6.1.4. Coherent detection of conventional AM.')

slide(S, 'The efficiency of conventional AM',
 cols(p(r'A fair comparison with $(S/N)_b$ needs the same received power. So first find $P_R$ of the AM wave.')
      + step(4, r'\begin{aligned}P_R&=\frac{A_c^2}{2}E\bigl[(1+am_n)^2\bigr]=\frac{A_c^2}{2}\bigl[1+2aE[m_n]+a^2P_{m_n}\bigr]\\&=\frac{A_c^2}{2}\bigl[1+a^2P_{m_n}\bigr]\end{aligned}', 'Expand the square. The message has zero mean, $E[m_n]=0$.', mt=4, size=30)
      + step(5, r'\Bigl(\frac{S}{N}\Bigr)_o=\frac{a^2P_{m_n}}{1+a^2P_{m_n}}\cdot\frac{\tfrac{A_c^2}{2}\bigl[1+a^2P_{m_n}\bigr]}{N_0W}=\R{\eta\Bigl(\frac{S}{N}\Bigr)_b}', 'Write Step 3 through $P_R$: multiply and divide by $1+a^2P_{m_n}$.', size=30)
      + box('Modulation efficiency', r'<p>$\eta=\dfrac{a^2P_{m_n}}{1+a^2P_{m_n}}$ is the share of $P_R$ in the sidebands. Since $\eta<1$, conventional AM is always below baseband.</p>', 'green'),
      fig('amEta', 640, 330, r'$10\log_{10}\eta$ against $a$ for a tone ($P_{m_n}=0.5$, green), music ($0.2$, dashed) and speech ($0.1$, dotted). Speech at $a=0.9$ loses $11.3$ dB (red).')
      + p(r'<b>Example.</b> Speech, $P_{m_n}=0.1$, at $a=0.9$: $\eta=0.081/1.081=0.075$, and $10\log_{10}(0.081/1.081)=-11.3$ dB.', 'tx sm f', 'margin-top:10px'),
      '1fr', '640px', 44),
 aside='PS 6.1.4. The efficiency is the price of the carrier.')

slide(S, 'The envelope detector at high SNR',
 cols(p(r'An envelope detector returns the length of the received phasor: the cosine part $A_c(1+am_n)+n_I$ and the sine part $n_Q$ are at right angles.', 'tx sm')
      + step(1, r'V_r(t)=\sqrt{\bigl[A_c(1+am_n(t))+n_I(t)\bigr]^2+n_Q^2(t)}', '', mt=4, size=27)
      + step(2, r'\begin{aligned}&A_c\bigl[1+am_n(t)\bigr]\gg V_n(t)\ \text{for nearly all }t\\&\Longrightarrow\ V_r(t)\approx A_c\bigl[1+am_n(t)\bigr]+n_I(t)\end{aligned}', r'Noise envelope $V_n=\sqrt{n_I^2+n_Q^2}$. With $X=A_c(1+am_n)+n_I\gg|n_Q|$: $\sqrt{X^2+n_Q^2}\approx X$.', size=27)
      + box('A strong carrier at every instant', r'<p>$1+am_n(t)\ge1-a$, so $A_c(1-a)$ far above the rms noise is enough. At $a=1$ the carrier term reaches $0$ where $m_n(t)=-1$, and there the condition fails.</p>')
,
      step(3, r'\begin{aligned}y(t)&=A_cam_n(t)+n_I(t)\\\Bigl(\frac{S}{N}\Bigr)_o&=\frac{A_c^2a^2P_{m_n}}{2N_0W}=\eta\Bigl(\frac{S}{N}\Bigr)_b\end{aligned}', 'Block the DC; the factor $\\tfrac12$ of the coherent result cancels in the ratio.', mt=8, size=24)
      + fig('amPhasor', 560, 300, r'The received phasor is the carrier term plus the noise. Strong carrier (top): only $n_I$ changes the length. Weak carrier (bottom): the noise sets the length.')
      + p(r'<b>Example.</b> $(S/N)_b=40$ dB, $\eta=0.1$: both detectors give $30$ dB.', 'tx sm f', 'margin-top:8px'),
      '1fr', '560px', 40, 'start'),
 aside='PS 6.1.4. The envelope detector equals the coherent one only while the carrier term dominates the noise at every instant.')

slide(S, 'The envelope detector at low SNR',
 cols(p('Now let the noise be stronger than the carrier.')
      + step(1, r'V_r(t)=\sqrt{A_c^2\bigl(1+am_n\bigr)^2+2A_c\bigl(1+am_n\bigr)n_I+n_I^2+n_Q^2}', r'Square out the envelope. With $A_c(1+am_n)\ll V_n$ the first term is of second order; drop it.', mt=4, size=28)
      + step(2, r'\begin{aligned}V_r(t)&\approx V_n\Bigl[1+\frac{2A_cn_I}{V_n^2}\bigl(1+am_n\bigr)\Bigr]^{1/2}\\&\approx V_n(t)+\frac{A_cn_I(t)}{V_n(t)}\bigl(1+am_n(t)\bigr)\end{aligned}', r'Take out $V_n=\sqrt{n_I^2+n_Q^2}$, then use $\sqrt{1+\epsilon}\approx1+\epsilon/2$ for a small $\epsilon$.', size=30)
      + box('Threshold effect', r'<p>The message is multiplied by noise, not added to it. The additive model and $\eta(S/N)_b$ no longer hold, and the output loses the message.</p>', 'red')
      + p(r'<b>Example.</b> A coherent demodulator is linear: its output is $\tfrac12A_cam_n+\tfrac12n_I$ at any SNR, so it has no threshold.', 'tx sm f'),
      fig('amEnv20', 640, 250, r'Envelope-detector output (green) and the message $0.5\cos2\pi t$ (dashed), $a=0.5$, $(S/N)_b=20$ dB, $t$ in ms: the output follows the message.')
      + fig('amEnv4', 640, 250, r'The same detector at $(S/N)_b=4$ dB. Below about $10$ dB the output stops following the message.', style='margin-top:6px'),
      '1fr', '640px', 44),
 aside='PS 6.1.4. The threshold near 10 dB is a measured value, not derived.')

slide(S, 'The AM chain in spectra',
 cols(p('Follow the signal and the noise through the envelope-detector receiver, at high SNR.')
      + '<ol class="steps" style="font-size:30px;line-height:1.38;margin:6px 0 14px 0;padding-left:40px">'
        r'<li><b>Input.</b> Carrier lines at $\pm f_c$ and two sidebands; white noise $N_0/2$.</li>'
        r'<li><b>Bandpass filter.</b> Band $2W$ about $\pm f_c$; noise power $2N_0W$.</li>'
        r'<li><b>Envelope detector.</b> $V_r\approx A_c[1+am_n]+n_I$ while the carrier term dominates the noise.</li>'
        r'<li><b>DC block.</b> $A_cam_n(t)+n_I(t)$: noise density $N_0$ on $|f|<W$, power $2N_0W$.</li>'
        r'<li><b>Output.</b> $(S/N)_o=\eta(S/N)_b$; the carrier power is the loss.</li></ol>'
      + box('Below threshold', r'<p>When the noise envelope is comparable to the carrier, step 3 fails and the message is multiplied by noise.</p>', 'red'),
      fig('amChain', 700, 560, r'Top: carrier lines, sidebands (cyan) and the noise $N_0/2$ (dashed), with the filter band (amber). Middle: after the filter. Bottom: after the DC block, the message spectrum and the noise $N_0$ on $|f|<W$.'),
      '1fr', '700px', 44),
 aside='PS 6.1.4. The whole AM envelope-detector chain in one figure.')

GIV = r'A message has $R_M(\tau)=8\operatorname{sinc}^2(5000\tau)$, $\operatorname{sinc}(x)=\frac{\sin\pi x}{\pi x}$, and $|m(t)|\le4$. The channel attenuates by $60$ dB and adds noise with $N_0/2=10^{-12}$ W/Hz.'
FND = [('(a)', r'Find $W$, $P_M$ and $(S/N)_b$ as a multiple of $P_T$.'), ('(b)', r'Find $P_T$ and $B_T$ for $(S/N)_o=40$ dB with DSB-SC and SSB.'), ('(c)', r'The same with conventional AM, $a=0.8$.')]
example(S, 'Example 5.3: transmitter power for each AM kind', 'Example 5.3 · part 1 of 3', 'EXAMPLE 5.3', GIV, FND, [0],
 sol('SOLUTION (a)')
 + step(1, r'\begin{aligned}S_M(f)&=1.6\times10^{-3}\Lambda(f/5000)\ \text{W/Hz}\\ \R{W}&\R{=5\ \text{kHz}},\quad \R{P_M=R_M(0)=8\ \text{W}}\end{aligned}', r'$\operatorname{sinc}^2(B\tau)\leftrightarrow\frac1B\Lambda(f/B)$, a triangle that ends at $|f|=B$.', mt=4, size=28)
 + step(2, r'\Bigl(\frac{S}{N}\Bigr)_b=\frac{P_R}{N_0W}=\frac{P_R}{2\times10^{-12}\times5\times10^{3}}=10^{8}P_R', r'Two-sided $N_0/2=10^{-12}$, so $N_0=2\times10^{-12}$ W/Hz.', size=28)
 + step(3, r'P_R=10^{-60/10}P_T=10^{-6}P_T\ \Longrightarrow\ \Bigl(\frac{S}{N}\Bigr)_b=\R{100\,P_T}', r'A loss of $60$ dB is a factor $10^6$; $P_T$ in watts.', size=28)
 + fig('exPow0', 900, 160, r'$S_M(f)=1.6\times10^{-3}\Lambda(f/5000)$ W/Hz: it ends at $W=5$ kHz, and its area is $P_M=8$ W.', style='margin-top:4px'),
 aside='Example 5.3, part 1. PS 6.1.3 and PS 6.1.4.', panel_cls='long')

example(S, 'Example 5.3: transmitter power for each AM kind', 'Example 5.3 · part 2 of 3', 'EXAMPLE 5.3', GIV, FND, [1],
 sol('SOLUTION (b)')
 + step(4, r'100P_T=10^{4}\ \Longrightarrow\ \R{P_T=100\ \text{W}},\quad \R{B_T=2W=10\ \text{kHz}}', r'DSB-SC: $(S/N)_o=(S/N)_b$, and $40$ dB is the ratio $10^4$.', mt=4, size=30)
 + step(5, r'\R{P_T=100\ \text{W}},\quad \R{B_T=W=5\ \text{kHz}}', 'SSB has the same output SNR as DSB-SC, in half the bandwidth.', size=30)
 + fig('exPow1', 900, 230, r'$(S/N)_o$ against $P_T$: DSB-SC and SSB share one line (green); AM with $a=0.8$ (dashed) is $6.2$ dB lower. Red: the $40$ dB target.', style='margin-top:8px'),
 aside='Example 5.3, part 2.', panel_cls='long')

example(S, 'Example 5.3: transmitter power for each AM kind', 'Example 5.3 · part 3 of 3', 'EXAMPLE 5.3', GIV, FND, [2],
 sol('SOLUTION (c)')
 + step(6, r'P_{m_n}=\frac{P_M}{(\max|m|)^2}=\frac{8}{16}=0.5,\quad\eta=\frac{0.64\times0.5}{1.32}=0.242', r'The bound is reached, so $\max|m|=4$, and $m_n=m/\max|m|$, so its power is $P_M$ over the square of the peak.', mt=4, size=27)
 + step(7, r'\begin{aligned}\eta\cdot100P_T&=10^{4}\\P_T&=\frac{100}{\eta}=\frac{100\times1.32}{0.32}=\R{412.5\ \text{W}},\quad \R{B_T=10\ \text{kHz}}\end{aligned}', r'AM gives $(S/N)_o=\eta(S/N)_b$; its band is $2W$.', size=27)
 + p(r'<b>Check.</b> $412.5/100=4.125=1/\eta$, that is $6.2$ dB more power than DSB-SC.', 'tx sm')
 + err(r'Use $P_{m_n}=0.5$, not $P_M=8$, in $\eta$. With $P_M$, $\eta=5.12/6.12=0.837$ and $P_T=119.5$ W, far too low.'),
 aside='Example 5.3, part 3.', panel_cls='long')

GIV = r'An AM receiver with an envelope detector gets $P_R=10^{-9}$ W of a tone, $P_{m_n}=0.5$, with $a=0.5$. The message has $W=5$ kHz, and the noise has $N_0/2=5\times10^{-16}$ W/Hz.'
FND = [('(a)', r'Find $\eta$, $(S/N)_b$ and $(S/N)_o$ in dB.'), ('(b)', r'Check the strong-carrier condition: compare $A_c(1-a)$ with the rms of $n_I$.')]
example(S, 'An envelope detector above threshold', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'\begin{aligned}\Bigl(\frac{S}{N}\Bigr)_b&=\frac{10^{-9}}{10^{-15}\times5\times10^{3}}=200=23.0\ \text{dB}\\\Bigl(\frac{S}{N}\Bigr)_o&=\eta\Bigl(\frac{S}{N}\Bigr)_b=\R{22.2}=\R{13.5\ \text{dB}}\end{aligned}', r'$N_0=10^{-15}$ W/Hz; $\eta=\frac{0.25\times0.5}{1+0.125}=\R{0.111}$ ($-9.5$ dB).', mt=0, size=26)
 + step(2, r'A_c=\sqrt{\frac{2P_R}{1+a^2P_{m_n}}}=4.22\times10^{-5},\quad A_c(1-a)=2.11\times10^{-5}', '', size=27)
 + step(3, r'\sigma_{n_I}=\sqrt{2N_0W}=3.16\times10^{-6},\qquad\frac{A_c(1-a)}{\sigma_{n_I}}=\R{6.7}\ (16.5\ \text{dB})', r'$P_{n_I}=P_n=2N_0W=10^{-11}$ W. The smallest carrier term is $6.7$ rms values.', size=27)
 + err(r'Checking with $A_c$ alone. The carrier term falls to $A_c(1-a)$.'),
 aside='Extra example, new numbers. PS 6.1.4.')

GIV = r'Speech with $W=4$ kHz and $P_{m_n}=0.1$ must reach $(S/N)_o=30$ dB. The channel loses $80$ dB and adds noise with $N_0/2=10^{-13}$ W/Hz.'
FND = [('(a)', r'Find $P_T$ for SSB.'), ('(b)', r'Find $P_T$ for conventional AM at $a=0.9$, and the ratio of the two in dB.')]
example(S, 'The price of the carrier for speech', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'N_0W=2\times10^{-13}\times4\times10^{3}=8\times10^{-10}\ \text{W}', r'$N_0=2\times10^{-13}$ W/Hz.', mt=0, size=28)
 + step(2, r'P_R=10^{3}N_0W=8\times10^{-7}\ \text{W},\qquad P_T=P_R\cdot10^{8}=\R{80\ \text{W}}', r'SSB: $(S/N)_o=(S/N)_b=10^3$; undo the $80$ dB loss.', size=28)
 + step(3, r'\eta=\frac{0.81\times0.1}{1+0.081}=0.0749,\qquad P_T=\frac{80}{0.0749}=\R{1068\ \text{W}}', r'AM needs $(S/N)_b=10^3/\eta$.', size=28)
 + step(4, r'10\log_{10}\frac{1068}{80}=\R{11.3\ \text{dB}}', r'The ratio is $1/\eta$: the $-11.3$ dB of the efficiency slide.', size=28)
 + err(r'Using $a^2=0.9$ instead of $0.81$. Then $\eta=0.0826$ and $P_T=969$ W.'),
 aside='Extra example, new numbers. PS 6.1.3 and PS 6.1.4.')

GIV = r'A tone is sent by conventional AM at $(S/N)_b=30$ dB, with a coherent detector.'
FND = [('(a)', r'Find $\eta$ and $(S/N)_o$ for $a=0.5$ and for $a=0.8$.'), ('(b)', r'How many dB does the larger index gain?')]
example(S, 'The modulation index and the output SNR', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'a=0.5:\ \eta=\frac{0.25\times0.5}{1+0.125}=0.111,\quad(S/N)_o=30-9.54=\R{20.5\ \text{dB}}', r'A tone has $P_{m_n}=\tfrac12$; $10\log_{10}0.111=-9.54$ dB.', mt=0, size=27)
 + step(2, r'a=0.8:\ \eta=\frac{0.64\times0.5}{1+0.32}=0.242,\quad(S/N)_o=30-6.15=\R{23.8\ \text{dB}}', r'$10\log_{10}0.242=-6.15$ dB.', size=27)
 + step(3, r'10\log_{10}\frac{0.242}{0.111}=\R{3.4\ \text{dB}}', 'A deeper index puts more of the received power into the sidebands.', size=28)
 + err(r'Taking $a=1$ "for the best SNR" with an envelope detector: the carrier term then reaches $0$ and the detector fails there.'),
 aside='Extra example, new numbers. PS 6.1.4.')

tryit(S, 'Try it: SSB and conventional AM',
 r'<p><b>Shows:</b> the output SNR of conventional AM with a coherent and with an envelope detector, against $(S/N)_b$.</p><p><b>Change:</b> the index $a$, the detector and $(S/N)_b$.</p><p><b>Predict, then check:</b> above threshold the two detectors agree at $\eta(S/N)_b$; below about $10$ dB the envelope detector falls away.</p>',
 [('The efficiency of conventional AM', r'$\eta$ and $(S/N)_o$ for a tone and for speech', r'tone, $a=1$: $\eta=0.333$, $35.2$ dB; speech, $a=0.9$: $\eta=0.075$, $28.7$ dB'),
  ('Transmitter power for each AM kind', 'Example 5.3 in code', r'DSB-SC $100$ W, $10$ kHz; SSB $100$ W, $5$ kHz; AM $412.5$ W, $10$ kHz'),
  ('The envelope detector above and below threshold', 'Simulates the detector at two SNRs', r'at $30$ dB within $0.2$ dB of $\eta(S/N)_b$; at $2$ dB more than $1$ dB below it')],
 aside='Laboratory and code pages of Section 5.2 on the course site.')
