# Slides added to follow the lecture order, and the teaching order of the whole deck.
# Each added slide is one drawing in the converted deck.
S1 = '2.1 · Introduction to modulation'
SC = '2.3 · Conventional AM'
SD = '2.2 · Double-sideband suppressed-carrier AM'
SS = '2.4 · Single-sideband AM'
SV = '2.5 · Vestigial-sideband AM'

part(9)


def one(sec, title, body, aside=''):
    """A slide whose whole body is drawn as one graphic."""
    slide(sec, title, f'<div class="ctl grp">{body}</div>', aside=aside, sstyle='justify-content:flex-start;padding-top:12px')


def li(s):
    return f'<p class="li"><span class="sq">■</span><span>{s}</span></p>'


def st(n, t, why='', size=34, mt=14):
    return step(n, t, why, f=False, size=size, mt=mt)


def table(rows, size=29):
    head, *body = rows
    h = ''.join(f'<th>{c}</th>' for c in head)
    b = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in body)
    return f'<table class="tbl2" style="font-size:{size}px"><tr>{h}</tr>{b}</table>'


# ---------- 2.1 ----------
one(S1, 'Why modulate',
    p('<b>Modulation</b> varies a parameter of a carrier in step with the message. It is done for these reasons.')
    + table([['Reason', 'What the carrier gives'],
             ['Reach', 'The message is moved to a frequency that propagates over the wanted distance.'],
             ['Antenna size', 'An efficient antenna is a sizeable fraction of a wavelength; a high carrier makes it small.'],
             ['Sharing the spectrum', 'Stations on different carriers use the same medium at the same time.'],
             ['Multiplexing and multiple access', 'Many messages or users share one link.'],
             ['Robustness', 'Some schemes resist noise or fading better than the message sent directly; not every scheme does.'],
             ['Bandwidth efficiency', 'Some schemes carry more information in each hertz.'],
             ['Control of the transmitted wave', 'Power, frequency and phase can be set to suit the channel.']]),
    aside='Reasons for modulating. Robustness depends on the scheme.')

# ---------- conventional AM ----------
one(SC, 'Two notations for one wave',
    p('The same AM wave is often written with the <b>amplitude sensitivity</b> $k_a$ (in 1/V) and the index $\\mu$.')
    + eq(r's(t)=A_c\big[1+k_am(t)\big]\cos(2\pi f_ct)\qquad\Longleftrightarrow\qquad s(t)=A_c\big[1+a\,m_n(t)\big]\cos(2\pi f_ct)', size=38)
    + table([['Index', 'When it holds'],
             ['$\\mu=a=k_aA_m$', '$-A_m\\le m(t)\\le A_m$, $A_m=\\max|m(t)|$'],
             ['$\\mu=\\dfrac{V_{max}-V_{min}}{V_{max}+V_{min}}$', 'peaks symmetric, $\\mu\\le1$; $V_{max}$, $V_{min}$: largest and smallest envelope'],
             ['$\\mu=A_m/A_c$', 'only for a wave written as $[A_c+m(t)]\\cos(2\\pi f_ct)$, that is $k_a=1/A_c$']], 30)
    + p('The envelope is the factor $1+k_am(t)$. $|k_am(t)|\\le1$ for all $t$: no distortion. $k_am(t)<-1$ somewhere: <b>overmodulation</b>.', style='margin-top:18px'),
    aside='s(t)=s(t), mu=a, k_a m(t)=a m_n(t).')

one(SC, 'Choosing $k_a$ for a wanted index',
    cols(p('<b>Example.</b> $-3\\le m(t)\\le3$ and $A_c=5$. Find $k_a$ such that $\\mu=0.5$.')
         + st(1, r'\mu=k_aA_m\ \Rightarrow\ k_a=\frac{0.5}{3}=\R{\frac16\ \text{V}^{-1}}', '$A_m=3$ is the largest value of $|m(t)|$.')
         + st(2, r'V_{max}=5(1+0.5)=7.5,\qquad V_{min}=5(1-0.5)=2.5', 'Envelope $5[1+m(t)/6]$ at $m=\\pm3$.')
         + st(3, r'\mu=\frac{7.5-2.5}{7.5+2.5}=\R{0.5}', 'Check with the envelope formula.')
         + err('$A_m/A_c=3/5=0.6$ is not the index here: the wave is $A_c[1+k_am]$, not $[A_c+m]$.', f=False),
         fig('kaEx', 780, 580, 'A message between $-3$ and $3$, and the wave with $k_a=1/6$; dashed: $A_c=5$.'), '1fr', '780px', 40),
    aside='Index example with A_m=3, A_c=5.')

one(SC, 'One tone at five values of $k_a$',
    fig('kaSweep', 1660, 520, 'Message $\\cos(2\\pi100t)$, carrier $500$ Hz, $A_c=1$. Red: $\\pm(1+k_am)$.')
    + p('For this tone $\\mu=k_a$. At $k_a=0.25$: $\\mu=(1.25-0.75)/(1.25+0.75)=0.25$. At $k_a=1$ the envelope touches zero. At $k_a=1.5$ it crosses zero: <b>envelope distortion</b>.', style='margin-top:12px'),
    aside='Modulation index sweep.')

one(SC, 'A message with unequal peaks',
    p('If $A_{min}\\le m(t)\\le A_{max}$ with $A_{max}\\neq-A_{min}$, the message is first mapped onto $[-1,1]$.')
    + eq(r'm_n(t)=2\,\frac{m(t)-A_{min}}{A_{max}-A_{min}}-1,\qquad s(t)=\big[1+\mu\,m_n(t)\big]c(t),\quad0<\mu<1', size=40)
    + st(1, r'm_n=-1\ \text{at}\ m=A_{min},\qquad m_n=+1\ \text{at}\ m=A_{max}', 'So the envelope uses the full range $1\\pm\\mu$.')
    + st(2, r'\overline{m_n}=-\frac{A_{max}+A_{min}}{A_{max}-A_{min}}\qquad(\overline{m}=0)', 'The shift leaves a constant term when the peaks are unequal.')
    + box('Which normalisation', '<p>This chapter otherwise uses $m_n=m/\\max|m|$, which keeps zero mean: $P_s=\\frac{A_c^2}{2}(1+a^2P_{m_n})$. With the mapping above, the constant term adds to the carrier, and that formula does not apply as written. The two agree for symmetric peaks.</p>'),
    aside='Min-max normalisation and its effect on the mean.')

one(SC, 'Unequal peaks: four values of $\\mu$',
    fig('mnSweep', 1660, 500, '$m(t)=\\cos(2\\pi100t)+2\\cos(2\\pi150t)$ (from $-2.57$ to $3$), $c(t)=5\\cos(2\\pi500t)$, $s=(1+\\mu m_n)c$.')
    + p('At $\\mu=0.25$ the envelope runs from $3.75$ to $6.25$: $\\mu=(6.25-3.75)/(6.25+3.75)=0.25$. With $\\mu\\le1$ the message is kept; a larger $\\mu$ gives the sidebands a larger share of the power.', style='margin-top:12px'),
    aside='The same min-max mapping for a two-tone message.')

one(SC, 'Home exercise: an exponential message',
    p('$m(t)=e^{-20t}u(t)$ modulates $c(t)=\\cos(2\\pi f_ct)$, $f_c=250$ Hz, $k_a=1$. Find and plot the spectra of $m(t)$ and $s(t)$.')
    + cols(st(1, r'M(f)=\int_0^\infty e^{-(20+j2\pi f)t}\,dt=\R{\frac{1}{20+j2\pi f}}', '$|M(0)|=0.05$.', 32)
           + st(2, r'\begin{aligned}S(f)&=\tfrac12\big[\delta(f-250)+\delta(f+250)\big]\\&+\tfrac12\big[M(f-250)+M(f+250)\big]\end{aligned}', '$s=(1+m)\\cos(2\\pi f_ct)$; each sideband peaks at $0.025$.', 32)
           + p('$0\\le k_am\\le1$: no overmodulation. $M(f)$ never ends, so $S(f)$ is not strictly band limited.', 'tx sm'),
           fig('heM', 780, 250, '$|M(f)|$') + fig('heS', 780, 265, '$|S(f)|$; violet: the carrier impulses.'), '1fr', '780px', 40),
    aside='Home exercise with solution.')

one(SC, 'Single-tone AM: the three lines',
    p('$m(t)=A_m\\cos(2\\pi f_mt)$, $c(t)=A_c\\cos(2\\pi f_ct)$, $f_c\\gg f_m$, $\\mu=k_aA_m$.')
    + st(1, r's(t)=A_c\cos(2\pi f_ct)+\mu A_c\cos(2\pi f_mt)\cos(2\pi f_ct)', 'Multiply out $[1+k_am]c$.')
    + st(2, r's(t)=A_c\cos(2\pi f_ct)+\tfrac{\mu A_c}{2}\cos\big(2\pi(f_c+f_m)t\big)+\tfrac{\mu A_c}{2}\cos\big(2\pi(f_c-f_m)t\big)', '$\\cos a\\cos b=\\tfrac12[\\cos(a+b)+\\cos(a-b)]$: carrier, upper side line, lower side line.')
    + fig('amLines', 1660, 320, 'Carrier impulses of weight $A_c/2$, side impulses of weight $\\mu A_c/4$; $B_T=2f_m$.'),
    aside='Single-tone AM spectrum.')

one(SC, 'Single-tone AM: power line by line',
    p('A cosine $A\\cos(2\\pi ft)$ has two series coefficients $A/2$. By Parseval its power is $|A/2|^2+|A/2|^2=A^2/2$.')
    + st(1, r'P_c=\frac{A_c^2}{2},\qquad P_{LSB}=P_{USB}=2\Big|\frac{\mu A_c}{4}\Big|^2=\frac{\mu^2A_c^2}{8}', 'Apply this to each of the three cosines.', 36)
    + st(2, r'P_{SB}=\frac{\mu^2A_c^2}{4},\qquad P_T=\frac{A_c^2}{2}+\frac{\mu^2A_c^2}{4}', 'Lines at different frequencies add their powers.', 36)
    + st(3, r'\eta=\frac{P_{SB}}{P_T}=\R{\frac{\mu^2}{2+\mu^2}},\qquad\eta(1)=\tfrac13\approx33\,\%', 'The efficiency rises with $\\mu$.', 36)
    + box('Observations', '<p>The carrier holds most of the power, above all for small $\\mu$, and carries no information. The sidebands carry the message; their power depends on $\\mu$.</p>', 'green'),
    aside='Power of single-tone AM from the Fourier series.')

G = r'$m(t)=3\cos(200\pi t)+\sin(600\pi t)$, $c(t)=\cos(2\pi10^5t)$, $\mu=0.85$. Find the carrier power, the sideband powers and the efficiency.'
one(SC, 'A two-tone AM wave: the peak of the message',
    p(G)
    + cols(st(1, r'\frac{dm}{dt}=-600\pi\sin(200\pi t)+600\pi\cos(600\pi t)=0', 'A maximum has zero slope.', 30)
           + st(2, r'\cos(600\pi t)=\sin(200\pi t)=\cos\big(\tfrac{\pi}{2}-200\pi t\big)', '', 30)
           + st(3, r'600\pi t=\tfrac{\pi}{2}-200\pi t\ \Rightarrow\ t=\tfrac{1}{1600}\ \text{s}', 'The root that gives the largest value.', 30)
           + st(4, r'm\big(\tfrac{1}{1600}\big)=3\cos\tfrac{\pi}{8}+\sin\tfrac{3\pi}{8}=\R{3.6955}', 'And $\\min m=-3.6955$: the peaks are symmetric.', 30),
           fig('m85', 700, 420, '$m(t)$ and its peaks $\\pm3.70$.'), '1fr', '700px', 36),
    aside='Peak of a two-tone message.')

one(SC, 'A two-tone AM wave: normalise and expand',
    p(G)
    + st(5, r'm_n(t)=\frac{m(t)}{3.6955}=0.8118\cos(200\pi t)+0.2706\sin(600\pi t)', 'Peak magnitude 1.')
    + st(6, r's(t)=\cos(2\pi10^5t)+0.69\cos(200\pi t)\cos(2\pi10^5t)+0.23\sin(600\pi t)\cos(2\pi10^5t)', '$s=[1+0.85\\,m_n]\\,c$.')
    + st(7, r'\begin{aligned}s(t)&=\cos(200000\pi t)+\tfrac{0.69}{2}\big[\cos(200200\pi t)+\cos(199800\pi t)\big]\\&+\tfrac{0.23}{2}\big[\sin(200600\pi t)-\sin(199400\pi t)\big]\end{aligned}', '$\\cos a\\cos b=\\tfrac12[\\cos(a+b)+\\cos(a-b)]$, $\\sin a\\cos b=\\tfrac12[\\sin(a+b)+\\sin(a-b)]$.'),
    aside='Expansion into carrier and four side lines.')

one(SC, 'A two-tone AM wave: powers and efficiency',
    p(G)
    + st(8, r'P_c=\frac{1^2}{2}=\R{0.5\ \text{W}}', 'Across $1\\ \\Omega$.', 36)
    + st(9, r'P_{USB}=P_{LSB}=\frac{(0.69/2)^2}{2}+\frac{(0.23/2)^2}{2}=\R{0.0661\ \text{W}}', 'Each cosine or sine of amplitude $A$ holds $A^2/2$.', 36)
    + st(10, r'\eta=\frac{P_{SB}}{P_T}=\frac{2(0.0661)}{0.5+2(0.0661)}=\R{0.209}\ (20.9\,\%)', '$P_{SB}=P_{USB}+P_{LSB}$.', 36)
    + box('Check', '<p>$P_{m_n}=(0.8118^2+0.2706^2)/2=0.366$ and $\\eta=\\dfrac{0.85^2(0.366)}{1+0.85^2(0.366)}=0.209$.</p>', 'green'),
    aside='Powers and efficiency.')

one(SC, 'Power-law modulator: every line at the output',
    cols(p('$a_1=1$, $a_2=0.5$, $A_c=1$, $m(t)=\\cos(2\\pi\\,500t)$, $f_c=5$ kHz. Index $2a_2/a_1=1$.')
         + table([['Term of $v_o$', 'Lines (kHz)'], ['$a_1m$', '$0.5$'], ['$a_2m^2$', '$0$ and $1$'], ['$a_2A_c^2\\cos^2$', '$0$ and $10$'],
                  ['$a_1A_c\\cos$', '$5$'], ['$2a_2A_cm\\cos$', '$4.5$ and $5.5$']])
         + p('The bandpass filter (width $2f_m$ at $f_c$) keeps $4.5$, $5$ and $5.5$ kHz.', style='margin-top:14px'),
         fig('plSpec', 940, 560, 'Two-sided weights of $V_o(f)$; boxes: the passbands.'), '1fr', '940px', 36),
    aside='Spectrum of the square-law output.')

one(SC, 'Where the square law comes from: the diode',
    p('The diode current is given by the Shockley equation, with saturation current $I_s$ and thermal voltage $kT/q\\approx26$ mV at room temperature.')
    + st(1, r'I=I_s\Big(e^{qV/kT}-1\Big)', '')
    + st(2, r'e^{x}=1+x+\frac{x^2}{2!}+\frac{x^3}{3!}+\cdots,\qquad x=\frac{qV}{kT}', 'Maclaurin series of the exponential.')
    + st(3, r'I\approx I_s\frac{qV}{kT}+\frac{I_s}{2}\Big(\frac{qV}{kT}\Big)^2', 'For a small signal, $|x|\\ll1$, the terms from $x^3$ on are dropped; the $-1$ cancels.')
    + eq(r'a_1=\frac{I_sq}{kT},\qquad a_2=\frac{I_s}{2}\Big(\frac{q}{kT}\Big)^2', 'The linear term is the larger one. The square term is the first that multiplies the message by the carrier.', size=38),
    aside='Small-signal expansion of the diode.')

one(SC, 'Square-law and switching modulators compared',
    table([['', 'Power-law (square-law)', 'Switching'],
           ['Diode', 'stays in its curved region', 'switched on and off by the carrier'],
           ['Signal level', 'small: $|qV/kT|\\ll1$', 'large carrier: $A_c\\gg|m(t)|$'],
           ['Product formed by', 'the squared term $2a_2A_cm\\cos$', 'multiplication by the switching function $s(t)$'],
           ['Unwanted terms', 'near $0$ and $2f_c$', 'near $0$ and at multiples of $f_c$'],
           ['Filter condition', '$f_c>3W$', '$f_c>2W$'],
           ['Index', '$2|a_2|\\max|m|/|a_1|$', '$4\\max|m|/(\\pi A_c)$']], 30)
    + p('Both are easy to build. Both need a bandpass filter of width $2W$ at $f_c$.', style='margin-top:20px'),
    aside='Comparison of the two modulators.')

one(SC, 'The envelope detector at work',
    cols(p('The diode is a <b>half-wave rectifier</b>; the capacitor and resistor form a lowpass filter.')
         + li('Input above the capacitor voltage: the diode conducts and $C$ charges to the peak.')
         + li('Input below it: the diode is off and $C$ discharges slowly through $R$ until the next peak.')
         + eq(r'\frac{1}{f_c}\ll RC\ll\frac1W', size=40)
         + p('Here $1/f_c=0.2$ ms, $1/W=10$ ms and $RC=2$ ms.', 'tx sm'),
         fig('edWave', 1020, 660, '$f_m=100$ Hz, $f_c=5$ kHz, $\\mu=0.5$.'), '1fr', '1020px', 34),
    aside='Charging and discharging of the capacitor.')

one(SC, 'The square-law demodulator',
    p('Square the wave, lowpass filter, then take the square root:  $s(t)\\to(\\cdot)^2\\to$ lowpass $\\to\\sqrt{\\cdot}\\to$ envelope.')
    + st(1, r's^2(t)=A_c^2\big[1+k_am(t)\big]^2\cos^2(2\pi f_ct)', '')
    + st(2, r's^2(t)=\frac{A_c^2}{2}\big[1+k_am(t)\big]^2+\frac{A_c^2}{2}\big[1+k_am(t)\big]^2\cos(4\pi f_ct)', '$\\cos^2x=\\tfrac12+\\tfrac12\\cos2x$.')
    + st(3, r'y(t)=\frac{A_c^2}{2}\big[1+k_am(t)\big]^2', 'The lowpass filter removes the term at $2f_c$; it must pass $2W$, so $f_c>2W$.')
    + st(4, r'\sqrt{y(t)}=\R{\frac{A_c}{\sqrt2}\big[1+k_am(t)\big]}', 'Valid for $1+k_am(t)\\ge0$: the root returns a magnitude.'),
    aside='Square-law demodulation.')

one(SC, 'Envelope detector and square-law demodulator',
    table([['', 'Envelope detector', 'Square-law demodulator'],
           ['Principle', 'follows the peaks of the wave', 'squares, lowpass filters, takes the root'],
           ['Parts', 'diode, capacitor, resistor', 'squaring device, lowpass filter, square root'],
           ['Returns', '$A_c|1+k_am(t)|$', '$A_c|1+k_am(t)|/\\sqrt2$'],
           ['Carrier needed', 'yes, with $k_am(t)\\ge-1$', 'yes, with $k_am(t)\\ge-1$'],
           ['DSB-SC input', 'gives $|m(t)|$: the sign is lost', 'gives $|m(t)|$: the sign is lost'],
           ['Typical use', 'broadcast AM receivers', 'weak signals, where the diode works in its curved region']], 30)
    + p('Neither needs a local carrier. Neither can demodulate a suppressed-carrier wave.', style='margin-top:20px'),
    aside='Comparison of the two demodulators.')

# ---------- DSB-SC ----------
one(SD, 'Without and with a constant term',
    fig('dcPair', 1660, 520, '$m_1(t)=\\cos(2\\pi100t)+2\\cos(2\\pi140t)$, $f_c=1$ kHz. Red: $\\pm m(t)$.')
    + p('$m_1$ changes sign, so $s_1$ reverses its phase there. $m_2=5+m_1$ stays positive: the envelope is $m_2$ itself, as in conventional AM. DSB-SC sends no carrier and has no modulation index.', style='margin-top:12px'),
    aside='A constant added to the message turns DSB-SC into conventional AM.')

one(SD, 'A DSB-SC tone: its spectrum',
    cols(p('$m(t)=10\\cos(2\\pi100t)$, $c(t)=2\\cos(2\\pi1000t)$, $s=mc$. Find and plot $S(f)$.')
         + st(1, r's(t)=20\cos(2\pi100t)\cos(2\pi1000t)', '')
         + st(2, r's(t)=\R{10\cos(2\pi1100t)+10\cos(2\pi900t)}', 'Product to sum.')
         + st(3, r'\begin{aligned}S(f)&=5\big[\delta(f-1100)+\delta(f+1100)\big]\\&+5\big[\delta(f-900)+\delta(f+900)\big]\end{aligned}', 'Upper side lines at $\\pm1100$ Hz, lower at $\\pm900$ Hz.'),
         fig('toneDsb', 820, 400, 'No line at $f_c=1000$ Hz (dashed).'), '1fr', '820px', 40),
    aside='DSB-SC single tone example.')

one(SD, 'Why the double-frequency term averages to zero',
    p('For a constant envelope, $m(t)=$ constant, the second average in the power is that of a cosine alone.')
    + st(1, r'\frac1T\int_{-T/2}^{T/2}\cos(4\pi f_ct)\,dt=\frac1T\Big[\frac{\sin(4\pi f_ct)}{4\pi f_c}\Big]_{-T/2}^{T/2}', '')
    + st(2, r'=\frac1T\cdot\frac{2\sin(2\pi f_cT)}{4\pi f_c}=\R{\frac{\sin(2\pi f_cT)}{2\pi f_cT}}', '$\\sin(-x)=-\\sin x$.')
    + st(3, r'\lim_{T\to\infty}\frac{\sin(2\pi f_cT)}{2\pi f_cT}=0', 'The sine stays between $-1$ and $1$; the denominator grows without bound.')
    + fig('cosAvg', 1100, 210, 'The average over a window of length $T$ dies out as $1/(2\\pi f_cT)$.', style='margin:8px auto 0;width:1100px'),
    aside='The limit used in the DSB-SC power.')

one(SD, 'Power of the DSB-SC tone',
    p('$m(t)=10\\cos(2\\pi100t)$, $c(t)=2\\cos(2\\pi1000t)$. Find the power in the DSB-SC wave and in each sideband.')
    + st(1, r'P_m=\frac{10^2}{2}=\R{50\ \text{W}}', 'A cosine of amplitude $A$ has power $A^2/2$.', 40)
    + st(2, r'P_s=\frac{A_c^2}{2}P_m=\frac{2^2}{2}(50)=\R{100\ \text{W}}', '', 40)
    + st(3, r'P_{USB}=P_{LSB}=\frac{P_s}{2}=\R{50\ \text{W}}', 'The sidebands are mirror images.', 40)
    + box('Check', '<p>Two cosines of amplitude $10$: $10^2/2+10^2/2=100$ W.</p>', 'green'),
    aside='Power of the single tone example.')

one(SD, 'The ring modulator: which diodes conduct',
    p('The four diodes are switched by a large square carrier $c(t)$. One pair conducts in each half period.')
    + fig('ringState', 1660, 270, 'Terminals a, c: the message side; b, d: the output side.')
    + fig('ringWave', 1660, 300, '$f_m=100$ Hz, square carrier at $1$ kHz; the filter is centred at $f_c$ with $B_T=2f_m$.'),
    aside='Diode states and waveforms.')

one(SD, 'The Costas loop',
    p('The Costas loop locks a voltage-controlled oscillator (VCO) to the carrier of a DSB-SC wave.')
    + fig('costas', 1500, 336, 'Upper arm: in phase. Lower arm: quadrature. Input $s=A_cm(t)\\cos(2\\pi f_ct)$; the oscillator has unit amplitude.', style='margin:0 auto;width:1500px')
    + st(1, r'e(t)=\Big(\frac{A_c}{2}m\cos\phi\Big)\Big(\frac{A_c}{2}m\sin\phi\Big)=\R{\frac{A_c^2}{8}m^2(t)\sin2\phi}', '$\\sin\\phi\\cos\\phi=\\tfrac12\\sin2\\phi$. The average of $e(t)$ has the sign of $\\sin2\\phi$, whatever the sign of $m$.')
    + p('The loop turns the oscillator until $e=0$ and settles at $\\phi=0$ (or $180^\\circ$, which flips the sign of $m$). $\\phi=\\pm90^\\circ$ also gives $e=0$, but the loop moves away from it.', 'tx sm'),
    aside='Costas loop and its error signal.')

# ---------- SSB ----------
one(SS, 'The spectrum of the lower sideband',
    p('Start from $s_{LSB}=A_cm\\cos(2\\pi f_ct)+A_c\\hat m\\sin(2\\pi f_ct)$, with $\\hat M(f)=-j\\,\\mathrm{sgn}(f)M(f)$.')
    + st(1, r'm(t)\sin(2\pi f_ct)\ \longleftrightarrow\ \frac{1}{2j}\big[M(f-f_c)-M(f+f_c)\big]', 'Multiplication in time is convolution with the two impulses of the sine.', 32)
    + st(2, r'\begin{aligned}S_{LSB}(f)&=\frac{A_c}{2}\big[M(f+f_c)+M(f-f_c)\big]+\frac{A_c}{2j}\big[\hat M(f-f_c)-\hat M(f+f_c)\big]\end{aligned}', '', 32)
    + st(3, r'\begin{aligned}\frac{A_c}{2j}\big[\hat M(f-f_c)-\hat M(f+f_c)\big]=\frac{A_c}{2}\big[&-\mathrm{sgn}(f-f_c)M(f-f_c)\\&+\mathrm{sgn}(f+f_c)M(f+f_c)\big]\end{aligned}', 'Put in $\\hat M$; $-j/j=-1$.', 32)
    + eq(r'S_{LSB}(f)=\frac{A_c}{2}M(f+f_c)\big[1+\mathrm{sgn}(f+f_c)\big]+\frac{A_c}{2}M(f-f_c)\big[1-\mathrm{sgn}(f-f_c)\big]', 'Each bracket is $0$ or $2$: only $|f|<f_c$ survives.', size=36),
    aside='LSB spectrum through the signum function.')

one(SS, 'The spectrum of the upper sideband',
    p('The upper sideband has the minus sign: $s_{USB}=A_cm\\cos(2\\pi f_ct)-A_c\\hat m\\sin(2\\pi f_ct)$.')
    + st(1, r'S_{USB}(f)=\frac{A_c}{2}\big[M(f+f_c)+M(f-f_c)\big]-\frac{A_c}{2j}\big[\hat M(f-f_c)-\hat M(f+f_c)\big]', '', 36)
    + st(2, r'\begin{aligned}S_{USB}(f)&=\frac{A_c}{2}\big[M(f+f_c)+M(f-f_c)\big]\\&+\frac{A_c}{2}\big[\mathrm{sgn}(f-f_c)M(f-f_c)-\mathrm{sgn}(f+f_c)M(f+f_c)\big]\end{aligned}', '', 36)
    + eq(r'S_{USB}(f)=\R{\frac{A_c}{2}M(f+f_c)\big[1-\mathrm{sgn}(f+f_c)\big]+\frac{A_c}{2}M(f-f_c)\big[1+\mathrm{sgn}(f-f_c)\big]}', 'Now only $|f|>f_c$ survives.', size=36),
    aside='USB spectrum.')

one(SS, 'Building the lower sideband by drawing',
    cols(fig('triM', 620, 270, 'A message spectrum with two triangles of height $A$.')
         + p('Adding the two lines of the LSB formula:', style='margin-top:18px')
         + li('below $f_c$ the two terms are equal and add;')
         + li('above $f_c$ they are opposite and cancel.')
         + p('The same happens around $-f_c$.', 'tx sm'),
         fig('triL', 980, 410, 'Each surviving triangle has height $A_cA$, twice that of $\\tfrac{A_c}{2}M$.'), '620px', '1fr', 40),
    aside='Graphical construction of the LSB spectrum.')

one(SS, 'Home exercise: the upper sideband',
    p('Plot $S_{USB}(f)$ for the message spectrum below. Mark the frequencies and the heights.')
    + fig('triM', 1100, 520, '$M(f)$: two triangles of height $A$ on $|f|\\le W$.', style='margin:20px auto;width:1100px')
    + p('Use $S_{USB}(f)=\\tfrac{A_c}{2}M(f+f_c)[1-\\mathrm{sgn}(f+f_c)]+\\tfrac{A_c}{2}M(f-f_c)[1+\\mathrm{sgn}(f-f_c)]$.'),
    aside='Home exercise.')

one(SS, 'A lowpass pulse as SSB',
    p('$m(t)=\\big[\\sin(200\\pi t)/(\\pi t)\\big]^2$ has a triangular spectrum of height $200$ on $|f|<200$ Hz. It is sent with $f_c=800$ Hz and $A_c=1$.')
    + fig('ssbTri', 1660, 530, 'DSB-SC would fill $600$ to $1000$ Hz. The LSB keeps $600$ to $800$, the USB $800$ to $1000$.'),
    aside='SSB spectra of a sinc-squared pulse.')

one(SS, 'The filter method for either sideband',
    fig('lsbBpf', 1660, 540, 'Left: a bandpass filter just inside $\\pm f_c$ keeps the lower sideband. Right: one just outside keeps the upper.')
    + p('First form DSB-SC, $A_cm(t)\\cos(2\\pi f_ct)$; then let a sharp bandpass filter select one sideband.', style='margin-top:12px'),
    aside='Sideband selection by filtering.')

GX = r'$m(t)=\sin(3000\pi t)+3\cos(4000\pi t)$ modulates a $600$ kHz carrier, $A_c=200$, as lower sideband. Find $\hat m(t)$, $s_{LSB}(t)$ and $S_{LSB}(f)$.'
one(SS, 'An SSB example: the wave',
    p(GX)
    + st(1, r'\mathcal{H}\{\cos(at)\}=\sin(at),\quad\mathcal{H}\{\sin(at)\}=-\cos(at)', 'For $a>0$.')
    + st(2, r'\hat m(t)=\R{-\cos(3000\pi t)+3\sin(4000\pi t)}', '')
    + st(3, r'\begin{aligned}s_{LSB}&=200\big[\sin(3000\pi t)+3\cos(4000\pi t)\big]\cos(2\pi f_ct)\\&+200\big[-\cos(3000\pi t)+3\sin(4000\pi t)\big]\sin(2\pi f_ct)\end{aligned}', '$s_{LSB}=A_c[m\\cos+\\hat m\\sin]$.', 32)
    + st(4, r's_{LSB}(t)=\R{-200\sin\big(2\pi(f_c-1500)t\big)+600\cos\big(2\pi(f_c-2000)t\big)}', '$\\sin a\\cos b-\\cos a\\sin b=\\sin(a-b)$, $\\cos a\\cos b+\\sin a\\sin b=\\cos(a-b)$.', 32),
    aside='SSB example, time domain.')

one(SS, 'An SSB example: the spectrum',
    p(GX)
    + st(5, r'\begin{aligned}|S_{LSB}(f)|&=100\big[\delta(f-598500)+\delta(f+598500)\big]\\&+300\big[\delta(f-598000)+\delta(f+598000)\big]\end{aligned}', 'A sine or cosine of amplitude $A$ gives two impulses of magnitude $A/2$.', 34)
    + fig('ssbEx', 1500, 255, 'Lines only below $f_c=600$ kHz in magnitude. Frequencies in kHz.', style='margin:10px auto;width:1500px')
    + box('Check', '<p>$P=200^2/2+600^2/2=200\\,000$ W $=A_c^2P_m=200^2\\big(\\tfrac12+\\tfrac92\\big)$.</p>', 'green'),
    aside='SSB example, spectrum.')

# ---------- VSB ----------
one(SV, 'A vestige on either side',
    fig('vsbPair', 1660, 520, 'Magnitude of the VSB filter. The roll-off at $f_c$ leaves a part of the unwanted sideband: the <b>vestige</b>.')
    + p('Both filters meet $H(f-f_c)+H(f+f_c)=$ constant for $|f|\\le W$. The gentle roll-off replaces the sharp edge that SSB needs; television broadcasting used this.', style='margin-top:12px'),
    aside='VSB filters for the two sidebands.')

GV = r'$m(t)=10+4\cos(2\pi t)+8\cos(4\pi t)+10\cos(20\pi t)$, $s=m\cos(2\pi f_ct)$. Specify a VSB filter that passes the USB and the first component of the LSB.'
one(SV, 'A VSB example: the lines',
    p(GV)
    + st(1, r's(t)=10\cos(2\pi f_ct)+4\cos(2\pi t)\cos(2\pi f_ct)+8\cos(4\pi t)\cos(2\pi f_ct)+10\cos(20\pi t)\cos(2\pi f_ct)', '', 32)
    + st(2, r'\begin{aligned}s(t)&=10\cos(2\pi f_ct)+2\cos\big(2\pi(f_c\pm1)t\big)\\&+4\cos\big(2\pi(f_c\pm2)t\big)+5\cos\big(2\pi(f_c\pm10)t\big)\end{aligned}', 'Each $\\pm$ stands for two terms.', 32)
    + st(3, r'\text{keep}\ f_c,\ f_c+1,\ f_c+2,\ f_c+10\ \text{and}\ f_c-1\ \text{Hz}', 'The first LSB component lies at $f_c-1$.', 32)
    + eq(r'H(f)=1\ \text{for}\ -1\le|f|-f_c\le10,\qquad H(f)=0\ \text{for}\ |f|-f_c\le-2', 'With a roll-off between $f_c-2$ and $f_c-1$.', size=36),
    aside='VSB example: lines and the required passband.')

one(SV, 'A VSB example: does the message survive?',
    fig('vsbEx', 1660, 450, 'Weights of $S(f)$ for $f>0$ and the filter gain (amber). Spacing not to scale.')
    + st(4, r'H(f_c-1)+H(f_c+1)=2\ \text{and}\ 2H(f_c)=2,\ \text{but}\ H(f_c-2)+H(f_c+2)=1', 'The first filter returns the constant and the $1$ Hz tone twice as strong as the other two.', 34)
    + p('A filter with $H=\\tfrac12$ from $f_c-1$ to $f_c+1$ and $1$ from $f_c+2$ passes the same lines, and $H(f-f_c)+H(f+f_c)$ equals $1$ at every message frequency.', style='margin-top:12px'),
    aside='The VSB condition applied to the example.')


# ---------- teaching order ----------
def key(h):
    m = re.search(r'<h2>(.*?)</h2>', h, re.S) or re.search(r'class="op-t"[^>]*>(.*?)</p>', h, re.S) or re.search(r'class="cv-t"[^>]*>(.*?)</p>', h, re.S)
    return re.sub(r'<[^>]+>', '', m.group(1)).strip() if m else ''


flat = [h for n in sorted(PARTS) for h in PARTS[n]]
# circuit slides of Section 2.6 are taught with the kind of AM they serve: give them that section's label
OLD = '<p class="eb">2.6 \u00b7 Modulators and demodulators</p>'
keep = ('Demodulating each kind of AM', 'Try it: modulators and the envelope detector')
for i, h in enumerate(flat):
    k = key(h)
    if OLD in h and k not in keep:
        flat[i] = h.replace(OLD, f'<p class="eb">{SD if "balanced" in k or "ring" in k else SC}</p>')
pool = {}
for h in flat:
    pool.setdefault(key(h), []).append(h)

ORDER = [
    'AmplitudeModulation', 'What this chapter covers', 'The message on the amplitude of a carrier',
    # 2.1
    'Introduction to modulation', 'Why modulate', 'The carrier', 'Amplitude or angle: what the message changes',
    'Moving a spectrum: the modulation property', 'Two half copies at ', 'A voice band moved to a carrier', 'Multiplying by the same cosine twice',
    # conventional AM with its modulators and demodulators
    'Conventional AM', 'The conventional AM wave', 'Two notations for one wave', 'Overmodulation', 'One tone at five values of ',
    'Choosing ', 'A message with unequal peaks', 'Unequal peaks: four values of ', 'Reading the index from the wave',
    'The conventional AM spectrum', 'Home exercise: an exponential message', 'Single-tone AM: the three lines',
    'Power of a conventional AM wave', 'Efficiency', 'Single-tone AM: power line by line', 'Example 2.2: an AM wave written out',
    'A two-tone AM wave: the peak of the message', 'A two-tone AM wave: normalise and expand', 'A two-tone AM wave: powers and efficiency',
    'Lines and powers of a one-tone AM wave', 'Power of a speech AM transmitter', 'The index from the transmitter power',
    'The power-law modulator: the device', 'Where the square law comes from: the diode', 'The power-law modulator: the filter',
    'Power-law modulator: every line at the output', 'The switching modulator: the switching function', 'The switching modulator: the output',
    'Square-law and switching modulators compared', 'A square-law modulator designed',
    'The envelope detector', 'The envelope detector at work', 'The RC of an envelope detector', 'Example 2.5: choosing a detector RC',
    'A detector for a medium-wave receiver', 'The square-law demodulator', 'Envelope detector and square-law demodulator',
    # DSB-SC
    'Double-sideband suppressed-carrier AM', 'The DSB-SC wave', 'Phase reversal and the envelope', 'A message with a DC term',
    'Without and with a constant term', 'The DSB-SC spectrum and its bandwidth', 'Example 2.1: DSB-SC with one tone', 'A DSB-SC tone: its spectrum',
    'The power of a DSB-SC wave', 'Why the double-frequency term averages to zero', 'Power of the DSB-SC tone', 'A two-tone DSB-SC wave',
    'The balanced modulator', 'The ring modulator', 'The ring modulator: which diodes conduct', 'Coherent demodulation',
    'A phase error in the receiver', 'Carrier synchronisation', 'The Costas loop',
    # SSB
    'Single-sideband AM', 'One sideband is enough', 'The SSB wave in time: the analytic signal', 'The SSB wave in time: the real part',
    'The phase-shift modulator', 'The spectrum of the lower sideband', 'Building the lower sideband by drawing', 'The spectrum of the upper sideband',
    'A lowpass pulse as SSB', 'Home exercise: the upper sideband', 'The filter method for either sideband', 'The power of an SSB wave',
    'Example 2.3: SSB with one tone', 'An SSB example: the wave', 'An SSB example: the spectrum', 'Demodulating SSB: a phase error',
    'Demodulating SSB: a frequency error', 'A two-tone lower sideband', 'An SSB receiver tuned too high',
    # VSB
    'Vestigial-sideband AM', 'The VSB wave', 'The VSB filter condition: demodulate', 'The VSB filter condition', 'A vestige on either side',
    'Example 2.4: a filter after a product modulator', 'A VSB example: the lines', 'A VSB example: does the message survive?',
    'Testing a VSB filter', 'Lines, power and output of a VSB wave',
    # 2.6 to 2.9
    'Modulators and demodulators', 'Demodulating each kind of AM',
]
used, out = set(), []
for t in ORDER:
    if t not in pool:   # a title that ends in maths is given by its opening words
        hits = [k for k in pool if t.endswith(' ') and k.startswith(t.strip())]
        t = hits[0] if len(hits) == 1 else t
    if t not in pool:
        raise KeyError(f'no slide titled {t!r}; have {sorted(pool)}')
    for h in pool[t]:
        if h not in used:
            used.add(h)
            out.append(h)
out += [h for h in flat if h not in used]        # multiplexing, broadcasting and summary keep their order
assert len(out) == len(flat)
PARTS.clear()
size = (len(out) + 7) // 8
for i in range(8):
    PARTS[i + 1] = out[i * size:(i + 1) * size]
for n in [n for n, v in PARTS.items() if not v]:
    del PARTS[n]
