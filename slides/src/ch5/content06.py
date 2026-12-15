# Section 5.6: thermal noise, noise figure and transmission loss
part(6)
S = '5.6 · Thermal noise, noise figure and transmission loss'
opener('5.6', 'Thermal noise, noise figure and transmission loss', 'Where $N_0$ comes from, how much noise each receiver stage adds, and how repeaters beat the loss of a long line.', ['PS 6.4.1', 'PS 6.4.2', 'PS 6.4.3', 'PS 6.4.4'])

slide(S, 'Thermal noise',
 cols(p(r'The random motion of electrons in a resistor makes a noise voltage, called <b>thermal noise</b>. Its power spectral density is known.', 'tx sm')
      + step(1, r'S_R(f)=\frac{2Rh|f|}{e^{h|f|/kT}-1}\ \ \text{V}^2/\text{Hz}', r"$k=1.38\times10^{-23}$ J/K (Boltzmann), $h=6.63\times10^{-34}$ J$\cdot$s (Planck), $T$ in kelvin.", mt=4, size=30)
      + step(2, r'\frac{h|f|}{kT}\ll1:\quad e^{h|f|/kT}-1\approx\frac{h|f|}{kT}\ \Longrightarrow\ S_R(f)\approx2RkT', r'Use $e^x\approx1+x$. At $290$ K, $kT/h=6\times10^{12}$ Hz, so the noise is white at radio frequencies.', size=28)
      + step(3, r'S_n(f)=\frac{S_R(f)}{4R}=\frac{kT}{2}\ \text{W/Hz}\ \Longrightarrow\ \R{N_0=kT}', r'A matched load $R$ gets half the voltage, so a quarter of $S_R/R$. At $T_0=290$ K, $N_0=4\times10^{-21}$ W/Hz.', size=30),
      fig('thermal', 620, 330, r'The noise spectrum of a resistor over its flat value, at $290$ K and at $30$ K, $f$ in Hz. It is flat while $hf\ll kT$; at $290$ K that covers every radio frequency.')
      + p(r'<b>Example.</b> Cooling the source resistor from $290$ K to $29$ K divides $N_0=kT$ by $10$: $-10$ dB.', 'tx sm f', 'margin-top:10px'),
      '1fr', '620px', 44),
 aside='PS 6.4.1. The thermal-noise spectrum and the matched-load factor are stated, not derived.')

slide(S, 'Noise-equivalent bandwidth',
 cols(p(r'A real filter has no sharp edges. Its noise output is described by the width of an ideal filter that passes the same noise power.', 'tx sm')
      + step(1, r'P_{n_o}=\frac{N_0}{2}\int_{-\infty}^{\infty}|H(f)|^2\,\mathrm{d}f', r'White noise through a filter: the output PSD is $\frac{N_0}{2}|H(f)|^2$ (4.4).', mt=4, size=30)
      + step(2, r'B_{\text{neq}}=\frac{1}{2G}\int_{-\infty}^{\infty}|H(f)|^2\,\mathrm{d}f,\quad G=\max|H(f)|^2,\quad P_{n_o}=GN_0B_{\text{neq}}', r'The <b>noise-equivalent bandwidth</b>: an ideal filter of gain $G$ and width $B_{\text{neq}}$ on each side passes $\frac{N_0}{2}\cdot2GB_{\text{neq}}$.', size=26)
      + step(3, r'\int_{-\infty}^{\infty}\frac{\mathrm{d}f}{1+(f/f_3)^2}=f_3\bigl[\arctan u\bigr]_{-\infty}^{\infty}=\pi f_3\ \Longrightarrow\ \R{B_{\text{neq}}=\frac{\pi}{2}f_3}', r'An $RC$ lowpass filter, $|H|^2=1/(1+(f/f_3)^2)$, $G=1$; put $u=f/f_3$, $\mathrm{d}f=f_3\mathrm{d}u$.', size=27),
      fig('noiseBw', 600, 320, r'$|H(f)|^2$ of an $RC$ lowpass filter (amber) and the ideal filter of the same peak and area (violet, dashed), width $B_{\text{neq}}=\tfrac{\pi}{2}f_3$.')
      + p(r'<b>Example.</b> $f_3=10$ kHz gives $B_{\text{neq}}=\tfrac{\pi}{2}\times10=15.7$ kHz.', 'tx sm f', 'margin-top:10px'),
      '1fr', '600px', 40),
 aside='PS 6.4.2. The noise-equivalent bandwidth of an RC filter.')

slide(S, 'Effective noise temperature',
 cols(p('An amplifier adds noise of its own. That noise is described by an equivalent temperature at its input.', 'tx sm')
      + step(1, r'P_{n_o}=GkTB_{\text{neq}}+P_{n_i}', r'The source noise $N_0=kT$ amplified by $G$ over $B_{\text{neq}}$, plus the noise $P_{n_i}$ the amplifier adds at its output.', mt=4, size=30)
      + step(2, r'T_e=\frac{P_{n_i}}{GkB_{\text{neq}}}\ \Longrightarrow\ P_{n_o}=GkB_{\text{neq}}(T+T_e)', r'The <b>effective noise temperature</b> $T_e$ is the source temperature that would give the same added noise.', size=30)
      + step(3, r'\Bigl(\frac{S}{N}\Bigr)_o=\frac{GP_s}{GkB_{\text{neq}}(T+T_e)}=\frac{(S/N)_i}{1+T_e/T}', r'A signal $P_s$ leaves with $GP_s$. $(S/N)_i=P_s/(kTB_{\text{neq}})$; the amplifier can only lower it.', size=30),
      fig('noiseTemp', 640, 300, r'The internal noise is moved to the input as a second source at $T_e$. The output noise is that of a noiseless amplifier fed at $T+T_e$.')
      + p(r'<b>Example.</b> $T_e=50$ K fed by an antenna at $T=50$ K: the SNR is divided by $1+T_e/T=2$, a cost of $3$ dB.', 'tx sm f', 'margin-top:10px'),
      '1fr', '640px', 44),
 aside='PS 6.4.2. The effective noise temperature of an amplifier.')

slide(S, 'Noise figure',
 cols(p(r'The cost of $T_e$ depends on the source temperature. The <b>noise figure</b> $F$ fixes the source at a standard $T_0=290$ K, so amplifiers can be compared.', 'tx sm')
      + step(1, r'F=1+\frac{T_e}{T_0},\qquad T_0=290\ \text{K}', 'The definition.', mt=4, size=32)
      + step(2, r'T=T_0:\quad \Bigl(\frac{S}{N}\Bigr)_o=\frac{(S/N)_i}{1+T_e/T_0}=\frac{(S/N)_i}{F}', r'Put $T=T_0$ into Step 3 of the previous slide. $F\ge1$; a noiseless amplifier has $F=1$.', size=30)
      + step(3, r'F_{\text{dB}}=10\log_{10}F,\qquad T_e=(F-1)T_0', r'For $F=6$ dB: $F=10^{0.6}=3.98$ and $T_e=(10^{0.6}-1)\times290=865$ K.', size=30)
      + err(r'Using $F=1+T_e/T$ with the actual source temperature. The noise figure always uses $T_0=290$ K.'),
      fig('noiseFig', 600, 340, r'The SNR an amplifier costs, $-10\log_{10}F$, against $T_e$ for a source at $290$ K. At $T_e=290$ K the SNR halves: $F=2$, or $3$ dB.')
      + p(r'<b>Example.</b> $T_e=145$ K gives $F=1+145/290=1.5$, and $10\log_{10}1.5=1.8$ dB.', 'tx sm f', 'margin-top:10px'),
      '1fr', '600px', 44),
 aside='PS 6.4.2. The noise figure at the standard temperature.')

slide(S, 'Cascaded amplifiers (1/2)',
 cols(p(r'A receiver is a chain of stages. Each stage amplifies the noise before it and adds its own. Take two stages, of gains $G_1$, $G_2$ and temperatures $T_{e1}$, $T_{e2}$.', 'tx sm')
      + step(1, r'P_{n_o}=G_1G_2kB(T+T_{e1})+G_2kBT_{e2}', r'Stage 1 sees the source and its own noise; both pass $G_1G_2$. Stage 2 adds $kBT_{e2}$, amplified by $G_2$ only.', mt=4, size=30)
      + step(2, r'P_{n_o}=G_1G_2kB\Bigl(T+T_{e1}+\frac{T_{e2}}{G_1}\Bigr)\ \Longrightarrow\ T_e=T_{e1}+\frac{T_{e2}}{G_1}', r'Refer the output noise to the input: take out $G_1G_2kB$.', size=29)
      + step(3, r'F=1+\frac{T_e}{T_0}=\Bigl(1+\frac{T_{e1}}{T_0}\Bigr)+\frac{1}{G_1}\,\frac{T_{e2}}{T_0}=F_1+\frac{F_2-1}{G_1}', r'Divide by $T_0$, add $1$, and use $T_{ei}=(F_i-1)T_0$.', size=29),
      fig('friis0', 620, 230, r'Three stages in a chain, each with a gain $G_i$ and a noise figure $F_i$.'),
      '1fr', '620px', 44),
 aside='PS 6.4.2. Two stages are derived; one noise bandwidth is used for all stages.')

slide(S, 'Cascaded amplifiers (2/2)',
 cols(eq(r'F=F_1+\frac{F_2-1}{G_1}+\frac{F_3-1}{G_1G_2}+\cdots', r'<b>Key result: the Friis formula.</b> A third stage adds its own term in the same way, divided by the gain of both stages before it.', f=True, size=40)
      + box('Gains as ratios', r'<p>Gains and noise figures enter as ratios, not dB. A low-noise first stage with high gain sets the noise of the whole chain.</p>', 'green')
      + p(r'<b>Example.</b> $F_1=2$, $G_1=10$, $F_2=11$: $F=2+(11-1)/10=3$.', 'tx sm f')
      + err(r'Adding noise figures in dB: $1.5+6+10=17.5$ dB ignores the gain that divides each later stage.'),
      fig('friis1', 640, 360, r'The share of each stage in $F-1$ for Example 5.8, LNA first: $0.413$, $0.030$, $0.358$. A stage counts less the more gain sits before it.'),
      '1fr', '640px', 44),
 aside='PS 6.4.2. The Friis formula for three or more stages is stated by the same pattern.')

GIV = r'Three stages are in cascade. A low-noise amplifier (LNA) has $G=20$ dB and $F=1.5$ dB. A mixer has $G=-6$ dB and $F=6$ dB. An IF amplifier has $G=30$ dB and $F=10$ dB.'
FND = [('(a)', r'Find $F$ and $T_e$ of the chain in this order.'), ('(b)', r'Find both again with the mixer first.')]
example(S, 'Example 5.8: a receiver front end', 'Example 5.8 · part 1 of 2', 'EXAMPLE 5.8', GIV, FND, [0],
 sol('SOLUTION (a)')
 + step(1, r'\begin{aligned}F_1&=10^{1.5/10}=1.413,&G_1&=10^{20/10}=100\\F_2&=10^{6/10}=3.981,&G_2&=10^{-6/10}=0.251\\F_3&=10^{10/10}=10\end{aligned}', 'Each value in dB becomes $10^{x/10}$.', mt=4, size=28)
 + step(2, r'\begin{aligned}F&=1.413+\frac{2.981}{100}+\frac{9}{100\times0.251}\\&=1.413+0.030+0.358=\R{1.801}\ (\R{2.55\ \text{dB}})\end{aligned}', 'The mixer adds little, because the LNA gain divides it.', size=27)
 + step(3, r'T_e=(F-1)T_0=0.801\times290=\R{232\ \text{K}}', '', size=28)
 + err(r'Adding $1.5+6+10=17.5$ dB, or putting dB values into the formula.'),
 aside='Example 5.8, part 1. PS 6.4.2.')

example(S, 'Example 5.8: a receiver front end', 'Example 5.8 · part 2 of 2', 'EXAMPLE 5.8', GIV, FND, [1],
 sol('SOLUTION (b)')
 + step(4, r'\begin{aligned}F&=3.981+\frac{0.4125}{0.2512}+\frac{9}{0.2512\times100}\\&=3.9811+1.6423+0.3583=\R{5.982}\ (\R{7.77\ \text{dB}})\end{aligned}', 'The LNA term is now divided by the mixer gain $0.251$, so it counts four times more; the IF term keeps the same product of gains. Keep four figures of $F$.', mt=4, size=26)
 + step(5, r'T_e=(F-1)T_0=4.982\times290=\R{1445\ \text{K}}', '', size=28)
 + p(r'<b>Check.</b> The two orders differ by $7.77-2.55=5.2$ dB. LNA first, the shares $0.413+0.030+0.358=0.801=F-1$.', 'tx sm')
 + cols(fig('exFriis0', 440, 200, r'$F$ in the two orders: $2.55$ and $7.77$ dB.'),
        fig('exFriis1', 440, 200, r'$T_e$ in the two orders: $232$ and $1445$ K.'), '1fr', '1fr', 16, 'start'),
 aside='Example 5.8, part 2. The LNA goes first.')

slide(S, 'Transmission loss',
 cols(p(r'The channel between the transmitter and the receiver loses power. The <b>loss</b> $L$ is the ratio of the sent power to the received power.', 'tx sm')
      + step(1, r'L=\frac{P_T}{P_R},\qquad L_{\text{dB}}=10\log_{10}L=P_{T,\text{dBW}}-P_{R,\text{dBW}}', 'In dB, the losses of parts in a row add.', mt=4, size=30)
      + step(2, r'L_{\text{dB}}=\alpha d=3\ \tfrac{\text{dB}}{\text{km}}\times15\ \text{km}=45\ \text{dB}', 'A cable loses the same share of the power in each kilometre: its loss in dB grows in step with $d$.', size=30)
      + step(3, r'L=\Bigl(\frac{4\pi d}{\lambda}\Bigr)^2=\Bigl(\frac{4\pi\times25000}{150}\Bigr)^2=4.39\times10^6\ (66.4\ \text{dB})', r'Free space, isotropic antennas: the power spreads over a sphere. At $2$ MHz, $\lambda=c/f=150$ m.', size=28),
      fig('txLoss', 620, 340, r'Loss against distance: a cable at $3$ dB/km (amber) and free space at $2$ MHz (violet, dashed): $45$ dB at $15$ km and $66.4$ dB at $25$ km.')
      + p(r'<b>Example.</b> Twice as long: the cable adds another $45$ dB; free space adds only $6$ dB, because it goes as $d^2$.', 'tx sm f', 'margin-top:10px'),
      '1fr', '620px', 44),
 aside='PS 6.4.3. The free-space loss is stated, not derived.')

slide(S, 'A lossy line and its amplifier',
 cols(p(r'A line at room temperature is itself a noisy two-port. A matched line at $T_0$ delivers $kT_0$ noise, as the source did. The signal falls by $L$, so the SNR falls by $L$.', 'tx sm')
      + step(1, r'G_\ell=\frac1L,\qquad F_\ell=L\quad(\text{line at }T_0)', 'An SNR divided by $L$ is a noise figure of $L$.', mt=4, size=30)
      + step(2, r'F=F_\ell+\frac{F_a-1}{G_\ell}=L+\frac{F_a-1}{1/L}=L+LF_a-L=LF_a', r'An amplifier of gain $G_a=L$ restores the level; Friis with the line first.', size=29)
      + step(3, r'\Bigl(\frac{S}{N}\Bigr)_1=\frac{1}{LF_a}\cdot\frac{P_T}{N_0B},\qquad N_0=kT_0', r'The SNR at the line input is $P_T/(N_0B)$; the segment divides it by its noise figure.', size=30),
      fig('lossy', 640, 360, r'A line of loss $L$ followed by an amplifier of gain $L$ (top), and the same segment repeated $K$ times (bottom).')
      + p(r'<b>Example.</b> A $20$ dB line and an amplifier with $F_a=5$ dB: $F=LF_a$, that is $20+5=25$ dB.', 'tx sm f', 'margin-top:10px'),
      '1fr', '640px', 44),
 aside='PS 6.4.4. A lossy line at T_0 has F = L; this is stated.')

slide(S, 'Repeaters',
 cols(p(r'Split a long line into $K$ equal segments, each a line of loss $L$ and an amplifier of gain $L$. Each amplifier is a <b>repeater</b>. Each segment has $F_s=LF_a$ and gain $1$.', 'tx sm')
      + step(1, r'F=LF_a+(K-1)(LF_a-1)=KLF_a-(K-1)', r'Friis adds $K-1$ terms $F_s-1$ to the first $F_s$, each divided by a gain of $1$.', mt=4, size=30)
      + step(2, r'\Bigl(\frac{S}{N}\Bigr)_o\approx\frac{1}{KLF_a}\cdot\frac{P_T}{N_0B}', r'<b>Key result.</b> It holds when $LF_a\gg1$, so $K-1$ is small against $KLF_a$.', size=32)
      + step(3, r'\text{one line: }L^K\Rightarrow K\,L_{\text{dB}};\qquad\text{repeaters: }KL\Rightarrow10\log_{10}K+L_{\text{dB}}', 'Without repeaters the losses multiply. With them the noise grows only $K$ times.', size=27),
      fig('repK', 620, 340, r'The output SNR of Example 5.9 against $K$, for a fixed $P_T=318$ pW and $360$ dB of total loss. More repeaters mean less loss per segment.')
      + p(r'<b>Example.</b> At a fixed segment loss, doubling the number of segments doubles $F\approx KLF_a$, so $P_T$ must double: $+3$ dB.', 'tx sm f', 'margin-top:10px'),
      '1fr', '620px', 44),
 aside='PS 6.4.4. Repeaters on a long line.')

GIV = r'A cable of $240$ km loses $1.5$ dB/km. It carries $B=5$ kHz with $N_0=kT_0=4\times10^{-21}$ W/Hz, and needs $(S/N)_o=35$ dB. Every amplifier has $F_a=6$ dB.'
FND = [('(a)', r'Find the losses and the noise floor $N_0B$ in dBW.'), ('(b)', r'Find $P_T$ with one amplifier at the end of the line.'), ('(c)', r'Find $P_T$ with a repeater every $12$ km.')]
example(S, 'Example 5.9: a repeatered cable', 'Example 5.9 · part 1 of 3', 'EXAMPLE 5.9', GIV, FND, [0],
 sol('SOLUTION (a)')
 + p(r'<b>Method.</b> Work in dB, so every product becomes a sum. One segment needs $P_T=(S/N)_oLF_aN_0B$; with $K$ segments, $LF_a$ becomes $KL_sF_a$.', 'tx sm')
 + step(1, r'\begin{aligned}L_{\text{dB}}&=1.5\times240=360\ \text{dB},\quad K=\frac{240}{12}=20\\L_{s,\text{dB}}&=1.5\times12=18\ \text{dB}\end{aligned}', r'The loss grows with length. One segment loses $10^{1.8}=63.1$.', mt=4, size=27)
 + step(2, r'10\log_{10}(N_0B)=10\log_{10}(4\times10^{-21}\times5000)=\R{-167.0\ \text{dBW}}', 'The noise floor.', size=28)
 + fig('exRep0', 900, 190, r'The loss of one $12$ km segment ($18$ dB) and of the whole line ($360$ dB): a factor $K=20$ in dB.', style='margin-top:6px'),
 aside='Example 5.9, part 1. PS 6.4.4.', panel_cls='long')

example(S, 'Example 5.9: a repeatered cable', 'Example 5.9 · part 2 of 3', 'EXAMPLE 5.9', GIV, FND, [1, 2],
 sol('SOLUTION (b) and (c)')
 + step(3, r'P_{T,\text{dBW}}=35+360+6-167.0=\R{234.0\ \text{dBW}}', r'Solve the one-segment result for $P_T=(S/N)_oLF_aN_0B$ and add the dB values.', mt=4, size=30)
 + step(4, r'\begin{aligned}KL_sF_a&=20\times63.1\times3.981=5024\quad(37.0\ \text{dB})\\P_{T,\text{dBW}}&=35+37.0-167.0=\R{-95.0\ \text{dBW}}\end{aligned}', 'Twenty repeaters.', size=28)
 + step(5, r'P_T=10^{3.5}\times5024\times2\times10^{-17}=3.18\times10^{-10}\ \text{W}=\R{318\ \text{pW}}', r'As a ratio: $1$ pW $=10^{-12}$ W.', size=28)
 + fig('exRep1', 900, 180, r'$P_T$ in dBW: $234$ with one amplifier at the end, $-95$ with $20$ repeaters, $329$ dB less.', style='margin-top:6px'),
 aside='Example 5.9, part 2.', panel_cls='long')

example(S, 'Example 5.9: a repeatered cable', 'Example 5.9 · part 3 of 3', 'EXAMPLE 5.9', GIV, FND, [2],
 sol('CHECK')
 + step(6, r'F=KL_sF_a-(K-1)=5024-19=5005', r'The exact Friis sum; only $10\log_{10}(5024/5005)=0.02$ dB less, because $L_sF_a=251\gg1$.', mt=4, size=30)
 + step(7, r'\Bigl(\frac{S}{N}\Bigr)_o=\frac{3.177\times10^{-10}}{5005\times2\times10^{-17}}=3174\quad(\R{35.0\ \text{dB}})', 'The target is met.', size=30)
 + p(r'<b>Solution.</b> One amplifier at the end needs $234.0$ dBW, about $2.5\times10^{23}$ W: impossible. Twenty repeaters need $-95.0$ dBW, or $318$ pW.', 'tx sm')
 + err(r'Reading $3.18\times10^{-10}$ W as $0.318$ pW. $1$ pW $=10^{-12}$ W, so it is $318$ pW.'),
 aside='Example 5.9, part 3.', panel_cls='long')

GIV = r'An antenna at $T=50$ K feeds an LNA with $T_e=35$ K and $G=25$ dB, followed by a mixer with $F=10$ dB.'
FND = [('(a)', r'Find $T_e$ of the two stages.'), ('(b)', r'Find how much the receiver lowers the SNR of the antenna signal, in dB.')]
example(S, 'A cold antenna and a low-noise amplifier', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'T_{e2}=(10-1)\times290=2610\ \text{K},\qquad G_1=10^{2.5}=316.2', r'$F=10$ dB is the ratio $10$.', mt=0, size=28)
 + step(2, r'T_e=T_{e1}+\frac{T_{e2}}{G_1}=35+\frac{2610}{316.2}=35+8.25=\R{43.3\ \text{K}}', 'Two-stage noise temperature.', size=28)
 + step(3, r'1+\frac{T_e}{T}=1+\frac{43.25}{50}=1.865\quad(\R{2.7\ \text{dB}})', r'The source is at $50$ K, not $T_0$, so use the temperature form, not $F$.', size=28)
 + p(r'The noise figure $F=1+43.3/290=1.149$ ($0.6$ dB) would understate the cost: it assumes a source at $290$ K.', 'tx sm')
 + err(r'Using $F$ for a cold source: $0.6$ dB instead of $2.7$ dB.'),
 aside='Extra example, new numbers. PS 6.4.2.')

GIV = r'A receiver fed from a source at $T_0$ has noise figure $F=8$ dB and noise-equivalent bandwidth $B_{\text{neq}}=200$ kHz. Its demodulator needs $(S/N)=15$ dB at its input.'
FND = [('(a)', r'Find the noise floor in dBm.'), ('(b)', r'Find the smallest received power it can use, in dBm.')]
example(S, 'The noise floor of a receiver', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'kT_0=4.00\times10^{-21}\ \text{W/Hz}\ \Longrightarrow\ 10\log_{10}\frac{kT_0}{1\ \text{mW}}=-174.0\ \text{dBm/Hz}', r'$4\times10^{-21}$ W is $4\times10^{-18}$ mW.', mt=0, size=27)
 + step(2, r'\begin{aligned}N&=kT_0FB_{\text{neq}}:\quad-174.0+8+10\log_{10}(2\times10^5)\\&=-174.0+8+53.0=\R{-113.0\ \text{dBm}}\end{aligned}', r'The receiver noise referred to its input; products become sums.', size=26)
 + step(3, r'P_{R,\min}=-113.0+15=\R{-98.0\ \text{dBm}}', 'Add the SNR the demodulator needs.', size=28)
 + err(r'Leaving out $F$: the floor would be $8$ dB too low.'),
 aside='Extra example, new numbers. PS 6.4.2.')

GIV = r'A $100$ km cable loses $2$ dB/km and carries $B=4$ kHz with $N_0=kT_0=4\times10^{-21}$ W/Hz. It has $K=10$ equal segments, each with an amplifier of $F_a=5$ dB, and needs $(S/N)_o=40$ dB.'
FND = [('(a)', r'Find the segment loss and $KL_sF_a$ in dB.'), ('(b)', r'Find $P_T$ in dBW.')]
example(S, 'A cable with ten repeaters', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + step(1, r'L_{s,\text{dB}}=2\times10=20\ \text{dB},\quad KL_sF_a=10\times100\times3.162=3162\ (\R{35.0\ \text{dB}})', r'Each segment is $10$ km; $F_a=10^{0.5}=3.162$.', mt=0, size=27)
 + step(2, r'10\log_{10}(N_0B)=10\log_{10}(4\times10^{-21}\times4000)=-168.0\ \text{dBW}', 'The noise floor.', size=28)
 + step(3, r'P_{T,\text{dBW}}=40+35.0-168.0=\R{-93.0\ \text{dBW}}', r'$(S/N)_o\approx P_T/(KL_sF_aN_0B)$, in dB.', size=28)
 + err(r'Using the whole loss $200$ dB instead of $10\log_{10}K+L_{s,\text{dB}}=30$ dB.'),
 aside='Extra example, new numbers. PS 6.4.4.')

tryit(S, 'Try it: noise figure, loss and repeaters',
 r'<p><b>Shows:</b> a cable link built from segments and amplifiers, with the transmitter power it needs.</p><p><b>Change:</b> the cable length, the number of repeaters $K$ and the amplifier noise figure $F_a$.</p><p><b>Predict, then check:</b> more repeaters cut $P_T$ until the segments are short; each dB of $F_a$ adds about one dB to $P_T$ when $LF_a\gg1$.</p>',
 [('Noise figure of a receiver front end', 'Example 5.8 in code', r'LNA first: $2.55$ dB, $232$ K; mixer first: $7.77$ dB, $1445$ K'),
  ('A repeatered cable', 'Example 5.9 in code', r'one amplifier $234.0$ dBW; $20$ repeaters: $F=37.0$ dB, $-95.0$ dBW $=318$ pW'),
  ('Thermal noise floor and noise bandwidth', r'$N_0$, $B_{\text{neq}}$ of an $RC$ filter, a noise floor', r'$-174.0$ dBm/Hz; $15.71$ kHz; $-126.0$ dBm with $F=6$ dB')],
 aside='Laboratory and code pages of Section 5.6 on the course site.')
