# Section 3.6: modulators and demodulators
part(6)
S = '3.6 · Modulators and demodulators'
opener('3.6', 'Modulators and demodulators', 'A recap: the receiver each kind of AM needs. The circuits are taught with each kind of AM.', ['PS 3.3'])

slide(S, 'The power-law modulator: the device',
 p('The product of message and carrier needs a circuit. A <b>nonlinear</b> device, whose output is not proportional to its input, can form it.')
 + step(1, r'v_o(t)=a_1v_i(t)+a_2v_i^2(t),\qquad v_i(t)=m(t)+A_c\cos(2\pi f_ct)', 'A diode used in its curved region behaves like this square law.', size=38, mt=6)
 + step(2, r'\begin{aligned}v_o&=a_1\big[m+A_c\cos\theta\big]+a_2\big[m+A_c\cos\theta\big]^2\\&=a_1m+a_1A_c\cos\theta+a_2m^2+\R{2a_2A_cm\cos\theta}+a_2A_c^2\cos^2\theta\end{aligned}', 'Substitute, with $\\theta=2\\pi f_ct$ and $m=m(t)$, and use $(x+y)^2=x^2+2xy+y^2$.', size=38)
 + p('<b>Example.</b> Only the cross term $2a_2A_cm(t)\\cos(2\\pi f_ct)$ multiplies the message by the carrier. Without $a_2$ the message could never reach $f_c$.', 'tx sm f'),
 aside='PS 3.3.')

slide(S, 'The power-law modulator: the filter',
 cols(step(3, r'a_1A_c\cos\theta+2a_2A_cm\cos\theta=A_ca_1\Big[1+\frac{2a_2}{a_1}m(t)\Big]\cos\theta', 'Group the two terms at $f_c$ ($a_1\\ne0$). The rest, $a_1m$, $a_2m^2$ and $\\tfrac{a_2A_c^2}{2}(1+\\cos2\\theta)$, sit near $0$ and $2f_c$.', size=31, mt=0)
      + step(4, r'\R{s(t)=A_ca_1\Big[1+\frac{2a_2}{a_1}m(t)\Big]\cos(2\pi f_ct)},\qquad a=\frac{2|a_2|\max|m(t)|}{|a_1|}', 'A bandpass filter of width $2W$ at $f_c$ keeps the grouped terms: conventional AM.', size=27)
      + box('Filter condition', '<p>$a_2m^2(t)$ reaches $2W$, and the AM band starts at $f_c-W$. They stay apart only if $f_c-W>2W$, that is $\\R{f_c>3W}$.</p>', 'red', f=True)
      + p('<b>Example.</b> $a_1=1$, $a_2=0.1$, $\\max|m|=2$: $a=2(0.1)(2)/1=0.4$.', 'tx sm f', style='margin-top:10px'),
      fig('powerLaw', 720, 470, 'The modulator, and $V_o(f)$ for $f>0$ with $a_1=1$, $a_2=0.3$, $A_c=1$. The filter keeps the band at $f_c$; faint terms are removed. Shapes sketched, not to scale.'), '1fr', '720px', 36),
 aside='PS 3.3. The constant term of the spectrum is not drawn.')

slide(S, 'The switching modulator: the switching function',
 p('A diode can also act as a switch. If the carrier is much larger than the message, the carrier alone decides when the diode conducts.')
 + step(1, r'v_o(t)=\big[m(t)+A_c\cos(2\pi f_ct)\big]\,s(t)', 'With $A_c\\gg|m(t)|$, the <b>switching function</b> $s(t)$ is $1$ while $\\cos(2\\pi f_ct)>0$ and $0$ otherwise.', size=36, mt=4)
 + p('$s(t)$ is even, with period $T=1/f_c$, and equals $1$ for $|t|<T/4$. So it has a cosine series $s(t)=a_0+\\sum_{k\\ge1}a_k\\cos(2\\pi kf_ct)$.', 'tx sm')
 + step(2, r'\begin{aligned}a_k&=\frac{2}{T}\int_{-T/4}^{T/4}\cos\Big(\frac{2\pi kt}{T}\Big)\mathrm{d}t=\frac{2}{T}\cdot\frac{T}{2\pi k}\Big[\sin\frac{2\pi kt}{T}\Big]_{-T/4}^{T/4}\\&=\frac{1}{\pi k}\Big[\sin\frac{\pi k}{2}-\sin\Big(-\frac{\pi k}{2}\Big)\Big]=\R{\frac{2}{\pi k}\sin\frac{\pi k}{2}}\end{aligned}', 'The sine is odd, so the two limits add. The mean is $a_0=\\frac1T\\int_{-T/4}^{T/4}1\\,\\mathrm{d}t=\\tfrac12$.', size=34),
 aside='PS 3.3.')

slide(S, 'The switching modulator: the output',
 cols(step(3, r's(t)=\frac12+\frac{2}{\pi}\sum_{n=1}^{\infty}\frac{(-1)^{n-1}}{2n-1}\cos\big(2\pi f_c(2n-1)t\big)', '$\\sin(\\pi k/2)$ is $0$ for even $k$ and $(-1)^{n-1}$ for odd $k=2n-1$.', size=31, mt=0)
      + step(4, r'\begin{aligned}v_o&=\tfrac12m+\tfrac12A_c\cos\theta+\tfrac2\pi m\cos\theta+\tfrac{2A_c}{\pi}\cos^2\theta+\dots\\&=\R{\frac{A_c}{2}\Big[1+\frac{4}{\pi A_c}m(t)\Big]\cos\theta}+\text{other terms}\end{aligned}', 'With $\\theta=2\\pi f_ct$ and $f_c>2W$, only $\\tfrac12A_c\\cos\\theta$ and $\\tfrac2\\pi m\\cos\\theta$ lie at $f_c$; a bandpass filter keeps them. Index $a=4\\max|m|/(\\pi A_c)$.', size=31)
      + p('<b>Example.</b> $s(t)$ is $1$ half the time, so $a_0=\\tfrac12$. With $A_c=4$ and $\\max|m|=1$: $a=4/(4\\pi)=1/\\pi\\approx0.32$.', 'tx sm f'),
      fig('sw0', 640, 270, 'Input $m(t)+A_c\\cos(2\\pi f_ct)$ and $s(t)$ (dashed).') + fig('sw1', 640, 270, 'Output: the input passes only while the carrier is positive.'), '1fr', '640px', 32, 'start'),
 aside='PS 3.3.')

slide(S, 'The balanced modulator',
 cols(p('Two conventional AM modulators can make DSB-SC. Feed one with $m(t)$, the other with $-m(t)$, and subtract.')
      + step(1, r'\begin{aligned}s(t)&=A_c\big[1+m(t)\big]\cos(2\pi f_ct)-A_c\big[1-m(t)\big]\cos(2\pi f_ct)\\&=A_c\big[(1+m)-(1-m)\big]\cos(2\pi f_ct)=\R{2A_cm(t)\cos(2\pi f_ct)}\end{aligned}', 'The carrier terms cancel and the sidebands add: DSB-SC.', size=27, mt=4)
      + box('Matching', '<p>The carriers cancel only if the two modulators have the same gain. A mismatch leaves a carrier line at $f_c$.</p>')
      + box('Example', '<p>$10[1+m]\\cos$ minus $9.6[1-m]\\cos$ leaves the carrier $(10-9.6)\\cos(2\\pi f_ct)=0.4\\cos(2\\pi f_ct)$ and the message term $19.6\\,m(t)\\cos(2\\pi f_ct)$.</p>', 'green', f=True),
      fig('balanced', 700, 340, 'Two matched AM modulators share one carrier; one is fed with $m(t)$, the other with $-m(t)$.'), '1fr', '640px', 40),
 aside='PS 3.3.')

slide(S, 'The ring modulator',
 cols(p('A <b>ring modulator</b> has four diodes in a ring. They pass $m(t)$ while $c(t)>0$ and $-m(t)$ while $c(t)<0$: the message times a square wave $c(t)=\\pm1=2s(t)-1$.', 'tx sm')
      + step(1, r'c(t)=\frac{4}{\pi}\sum_{n=1}^{\infty}\frac{(-1)^{n-1}}{2n-1}\cos\big(2\pi f_c(2n-1)t\big)', 'The mean is $2\\cdot\\tfrac12-1=0$ and every harmonic of $s(t)$ doubles.', size=31, mt=4)
      + step(2, r's(t)=\R{\frac{4}{\pi}\,m(t)\cos(2\pi f_ct)}', 'A bandpass filter of width $2W$ at $f_c$ keeps $n=1$: DSB-SC, with no carrier for a message of zero mean.', size=34)
      + p('<b>Example.</b> Harmonic $n$ has weight $1/(2n-1)$: the copy at $3f_c$ is $\\tfrac13$ as strong as the one at $f_c$.', 'tx sm f'),
      fig('ring1', 640, 270, 'The message (dashed, and its negative) times a $4$ kHz square wave.') + fig('ring2', 640, 270, 'Magnitude spectrum for $f>0$, a carrier of $10$ kHz: copies at $f_c$, $3f_c$, $5f_c$; only $f_c$ passes the filter.'), '1fr', '640px', 32, 'start'),
 aside='PS 3.3.')

slide(S, 'The RC of an envelope detector',
 p('A diode feeds a capacitor $C$ in parallel with a resistor $R$. On each positive peak the diode charges $C$; between peaks $C$ discharges through $R$ with time constant $RC$.', 'tx sm')
 + cols(eq(r'\frac{1}{f_c}\ll RC\ll\frac{1}{W}', 'long next to a carrier period, short next to the message', size=40)
        + p('Too small: ripple at $f_c$. Too large: the output cannot fall as fast as the envelope.', 'tx sm')
        + box('Index', '<p>The bound assumes a moderate index. Near $a=1$ stay at the low end of the window.</p>')
        + p('<b>Example.</b> $f_c=500$ kHz, $W=4$ kHz: limits $2$ and $250\\,\\mu$s; of $1\\,\\mu$s, $20\\,\\mu$s, $1$ ms only $20\\,\\mu$s fits.', 'tx sm f'),
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">' + fig('rc02', 330, 236, '$RC=0.2$ ms: ripple (red).') + fig('rc05', 330, 236, '$RC=0.5$ ms: within $0.15$.') + fig('rc1', 330, 236, '$RC=1$ ms: too slow.') + '</div>'
        + p('$f_c=40$ kHz ($1/f_c=0.025$ ms), a $0.5$ kHz tone ($1/W=2$ ms), $a=0.6$.', 'tx sm', style='margin-top:6px'),
        '600px', '1fr', 30, 'start'),
 aside='PS 3.3.')

GIV5 = 'An AM receiver detects a wave with $f_c=800$ kHz and audio up to $W=4$ kHz. The capacitor is $C=10$ nF.'
FND5 = [('(a)', 'Choose a time constant $RC$.'), ('(b)', 'Find the resistor $R$.')]
example(S, 'Example 3.5: choosing a detector RC', 'Example 3.5 · part 1 of 2', 'EXAMPLE 3.5', GIV5, FND5, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Assume a moderate index. Compute $1/f_c$ and $1/W$; read $\\ll$ as a factor of at least ten; choose near the middle of the window in ratio.', 'tx sm')
 + step(1, r'\frac{1}{f_c}=\frac{1}{800\times10^{3}}\ \text{s}=1.25\ \mu\text{s},\qquad\frac{1}{W}=\frac{1}{4\times10^{3}}\ \text{s}=250\ \mu\text{s}', 'Hold across one carrier period; follow a message that changes over about $1/W$.', mt=4, size=31)
 + step(2, r'RC\ge10\times1.25=12.5\ \mu\text{s},\qquad RC\le250/10=25\ \mu\text{s}', 'A factor of ten inside each limit gives the window.', size=33)
 + step(3, r'\sqrt{12.5\times25}\ \mu\text{s}\approx17.7\ \mu\text{s}\ \Rightarrow\ \R{RC=20\ \mu\text{s}}', 'The geometric middle sits furthest, in ratio, from both ends; take a round value near it.', size=33),
 aside='Example 3.5, part 1. The window is 12.5 to 25 microseconds; the choice is 20.')

example(S, 'Example 3.5: choosing a detector RC', 'Example 3.5 · part 2 of 2', 'EXAMPLE 3.5', GIV5, FND5, [1],
 sol('SOLUTION (b)')
 + step(4, r'R=\frac{RC}{C}=\frac{20\times10^{-6}}{10\times10^{-9}}\ \Omega=\R{2000\ \Omega=2\ \text{k}\Omega}', 'Divide the time constant by the given $C$.', mt=0, size=32)
 + fig('exRC', 900, 215, 'Log-scale $RC$ axis: limits (dashed), window (box), choice $20\\,\\mu$s.')
 + p('<b>Check.</b> $20\\,\\mu$s is $16$ times $1/f_c$ and $1/12.5$ of $1/W$.', 'tx sm', style='margin-top:4px')
 + err('Do not take $RC$ halfway, about $126\\,\\mu$s: the limits differ by a factor of $200$, so judge by ratios.'),
 aside='Example 3.5, part 2.')

slide(S, 'Demodulating each kind of AM',
 cols(p('Conventional AM with $a\\le1$ needs only an envelope detector. A wave with a suppressed carrier needs a coherent receiver: a carrier in phase with the one sent.')
      + box('DSB-SC', '<p>A Costas loop or a squaring loop recovers the carrier from the received signal $r(t)$. Each is built on a <b>phase-locked loop</b> (PLL); a product demodulator does the rest.</p>')
      + box('SSB and VSB', '<p>Speech by SSB has little power near $f_c$: the transmitter may add a small <b>pilot</b> carrier, or the receiver is tuned by ear. VSB for television sends a large carrier instead.</p>')
      + p('<b>Example.</b> A TV picture sent as VSB with a large carrier has an envelope that follows the message closely: a diode and an $RC$ circuit are enough.', 'tx sm f'),
      fig('pll', 720, 300, 'A Costas or squaring loop, built on a PLL, rebuilds the carrier from $r(t)$, up to a $180^\\circ$ ambiguity.'), '1fr', '720px', 40),
 aside='PS 3.3. The PLL is treated in Chapter 4.')

tryit(S, 'Try it: modulators and the envelope detector',
 '<p><b>Shows:</b> the AM wave, its envelope and the output of a diode and $RC$ detector at $f_c=40$ kHz.</p><p><b>Change:</b> $RC$ from $0.01$ to $5$ ms; the index from $0.1$ to $1$; the message frequency from $0.1$ to $1$ kHz.</p><p><b>Predict, then check:</b> at the default ($RC=0.5$ ms, $a=0.5$, $0.5$ kHz) the largest error is $0.088$ (shown as $0.09$), inside the $0.1$ limit of the readout; raise the index and watch it grow.</p>',
 [('mod-powerlaw', 'Square law, $a_1=1$, $a_2=0.1$', 'carrier $1.0000$; index $0.4000=2a_2\\max|m|/a_1$'),
  ('mod-switching', 'Switch with $A_c=4$', 'carrier $2.000$; index $0.318=4/(\\pi A_c)$'),
  ('mod-ring', '$1$ kHz tone times a $\\pm1$ wave at $10$ kHz', '$0.637$ at $9$, $11$ kHz; $0.212$ at $29$, $31$ kHz; $0.000$ at $f_c$'),
  ('mod-envelope', 'Detector at $50$ kHz, $a=0.5$', 'largest error $1.175$, $0.101$, $0.607$ for $RC=10$, $300$, $3000\\,\\mu$s')],
 aside='Laboratory and code page of Section 3.6 on the course site.')

example(S, 'A square-law modulator designed', 'Extra example', 'EXTRA EXAMPLE',
 'A square-law device has $a_1=2$ and $a_2=0.25$. Its input is $m(t)+3\\cos(2\\pi f_ct)$ with $m(t)=1.5\\cos(2\\pi\\,2000\\,t)$ and $f_c=20$ kHz.',
 [('(a)', 'Find the AM wave after the bandpass filter and its index.'), ('(b)', 'Check the filter condition and give the passband.')], [0, 1],
 sol('SOLUTION')
 + step(1, r's(t)=A_ca_1\Big[1+\frac{2a_2}{a_1}m(t)\Big]\cos(2\pi f_ct)=6\big[1+0.25\,m(t)\big]\cos(2\pi f_ct)', 'Put $A_c=3$, $a_1=2$, $a_2=0.25$ into the power-law result: $2a_2/a_1=0.25$.', mt=0, size=27)
 + step(2, r's(t)=\R{6\big[1+0.375\cos(2\pi\,2000\,t)\big]\cos(2\pi f_ct)},\qquad\R{a=0.375}', '$0.25\\times1.5=0.375$, the same as $2a_2\\max|m|/a_1=2(0.25)(1.5)/2$.', size=31)
 + step(3, r'f_c-W=18\ \text{kHz}>2W=4\ \text{kHz}\quad\Rightarrow\quad\text{passband }\R{18\text{ to }22\ \text{kHz}}', '$a_2m^2$ reaches $2W=4$ kHz; $f_c=20>3W=6$ kHz, so the bands stay apart.', size=31)
 + p('The term $\\tfrac{a_2A_c^2}{2}\\cos(4\\pi f_ct)$ at $40$ kHz is also outside the passband.', 'tx sm'),
 aside='Extra example, new numbers.')

example(S, 'A detector for a medium-wave receiver', 'Extra example', 'EXTRA EXAMPLE',
 'An AM receiver detects a wave at $f_c=1.5$ MHz with audio up to $W=5$ kHz. The capacitor is $C=4.7$ nF, and $R$ must be a standard value.',
 [('(a)', 'Find the window for $RC$.'), ('(b)', 'Choose $R$ from $2.2$, $2.7$, $3.3$ k$\\Omega$ and check it.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\frac{1}{f_c}=0.667\ \mu\text{s},\qquad\frac{1}{W}=200\ \mu\text{s}', 'The two limits.', mt=0, size=34)
 + step(2, r'10\times0.667=6.67\ \mu\text{s}\ \le RC\le\ 200/10=20\ \mu\text{s}', 'A factor of ten inside each limit.', size=34)
 + step(3, r'\sqrt{6.667\times20}=11.55\ \mu\text{s}\ \Rightarrow\ R\approx\frac{11.55\times10^{-6}}{4.7\times10^{-9}}=2.46\ \text{k}\Omega', 'Aim at the geometric middle, then divide by $C$.', size=34)
 + step(4, r'R=\R{2.7\ \text{k}\Omega}:\ RC=2700\times4.7\times10^{-9}=\R{12.7\ \mu\text{s}}', '$2.7$ is $0.24$ k$\\Omega$ away, $2.2$ is $0.26$ away ($10.3\\,\\mu$s, also inside). $12.7\\,\\mu$s is $19$ times $1/f_c$ and $1/15.8$ of $1/W$.', size=34),
 aside='Extra example, new numbers.')
