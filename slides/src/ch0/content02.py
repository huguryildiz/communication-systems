# Section 0.2: carrier modulation (why a carrier, antenna length, two worked examples)
part(2)
S = '0.2 · Carrier modulation'
opener('0.2', 'Carrier modulation', 'Why a message is moved to a carrier frequency, and how long an antenna must be.', ['PS 1.2', 'PS 1.3'])

slide(S, 'Why a carrier',
 cols(p('Speech and music hold their power at low frequencies, in the range we hear. A signal like this, centred on $0$ Hz, is a <b>baseband</b> signal. It is rarely sent as it is.', 'tx sm')
      + eq(r'c(t)=A_c\cos(2\pi f_ct)', 'the <b>carrier</b>: a sinusoid of amplitude $A_c$ and frequency $f_c$', size=40)
      + p('<b>Modulation</b> changes the amplitude, the frequency or the phase of the carrier as $m(t)$ changes. The message then sits in a band around $f_c$.', 'tx sm')
      + box('Two reasons', '<p><b>Antenna size.</b> An antenna radiates well only if it is not much shorter than the wavelength. A higher frequency needs a shorter antenna.</p>'
            '<p><b>Sharing.</b> Each station gets its own band around its own $f_c$. Many messages then share one channel and do not interfere.</p>', f=True),
      fig('shift', 720, 470, '$M(f)$ is the spectrum of a message of bandwidth $W=10$ kHz (dashed). Multiplying $m(t)$ by $\\cos(2\\pi f_ct)$, with $f_c=60$ kHz, gives two half-height copies at $\\pm f_c$ (solid).'),
      '1fr', '720px', 44, 'start'),
 aside='PS 1.2. Multiplying by cos(2 pi f_c t) puts half of M(f) at +f_c and half at -f_c; Chapter 2 derives this.')

slide(S, 'Antenna length',
 cols(p('An antenna turns a current into a radio wave. It radiates well only if its length is at least about a tenth of the wavelength. We use this rule without proof.', 'tx sm')
      + step(1, r'\lambda=\frac{c}{f},\qquad c=3\times10^{8}\ \text{m/s}', 'The <b>wavelength</b> $\\lambda$ is the distance the wave travels in one period $1/f$.', size=36, mt=4)
      + step(2, r'L_{\min}=\frac{\lambda}{10}=\frac{c}{10f}', 'The $\\lambda/10$ rule. The shortest antenna falls as $1/f$.', size=36)
      + '<table class="tbl2" style="margin-top:14px"><tr><th>Signal</th><th>$\\lambda=c/f$</th><th>$L_{\\min}=\\lambda/10$</th></tr>'
      + '<tr><td>AM station, $f=1$ MHz</td><td>$3\\times10^{8}/10^{6}=300$ m</td><td>$\\R{30\\ \\text{m}}$</td></tr>'
      + '<tr><td>voice tone with no carrier, $f=3$ kHz</td><td>$3\\times10^{8}/(3\\times10^{3})=10^{5}$ m</td><td>$\\R{10\\ \\text{km}}$: not practical</td></tr></table>',
      fig('ant', 700, 560, 'The shortest antenna $\\lambda/10$ against frequency, both on log scales. Ten times the frequency gives a tenth of the length.'),
      '1fr', '700px', 44, 'start'),
 aside='PS 1.3. The lambda/10 rule and c = 3e8 m/s are used throughout this chapter.')

EX1 = 'An FM station transmits at $f_c=100$ MHz. Take $c=3\\times10^{8}$ m/s and the $\\lambda/10$ rule.'
Q1 = [('(a)', 'Find the wavelength $\\lambda$ of the carrier.'), ('(b)', 'Find the shortest antenna that radiates well.')]
example(S, 'Example 0.1: the antenna of an FM station', 'Wavelength and antenna length', 'EXAMPLE 0.1', EX1, Q1, [0, 1],
 sol('SOLUTION')
 + step(1, r'f_c=100\ \text{MHz}=100\times10^{6}\ \text{Hz}=10^{8}\ \text{Hz}', 'Convert to hertz first: $1$ MHz $=10^{6}$ Hz.', mt=0, size=32)
 + step(2, r'\lambda=\frac{c}{f_c}=\frac{3\times10^{8}}{10^{8}}=\R{3\ \text{m}}', '(a) The definition of the wavelength.', size=32)
 + step(3, r'L_{\min}=\frac{\lambda}{10}=\frac{3}{10}=\R{0.3\ \text{m}}', '(b) The $\\lambda/10$ rule: about $30$ cm.', size=32)
 + step(4, r'\frac{100\ \text{MHz}}{1\ \text{MHz}}=100\ \Rightarrow\ \frac{30\ \text{m}}{100}=0.3\ \text{m}', 'Check: $100$ times the frequency of a $1$ MHz AM station, so $100$ times shorter.', size=30)
 + err('Put $f_c$ in hertz. With $f_c=100$ the wavelength is a million times too long.'),
 aside='Example 0.1: an FM station at 100 MHz. PS 1.3.')

EX2 = 'A voice signal has bandwidth $W=4$ kHz. A mobile handset sends it on a carrier at $f_c=900$ MHz. Take $c=3\\times10^{8}$ m/s.'
Q2 = [('(a)', 'Find the shortest antenna for the highest voice frequency, $4$ kHz, sent with no carrier.'), ('(b)', 'Find the shortest antenna at $f_c$.'),
      ('(c)', 'How many times shorter is the antenna in (b)?')]
example(S, 'Example 0.2: a voice on a mobile carrier', 'An antenna with and without a carrier', 'EXAMPLE 0.2', EX2, Q2, [0, 1, 2],
 sol('SOLUTION')
 + step(1, r'\begin{aligned}\lambda&=\tfrac{3\times10^{8}}{4\times10^{3}}=75\,000\ \text{m}\\L_{\min}&=\tfrac{\lambda}{10}=\R{7.5\ \text{km}}\end{aligned}', '(a) Wavelength at $4$ kHz, then the $\\lambda/10$ rule.', mt=0, size=27)
 + step(2, r'\begin{aligned}\lambda&=\tfrac{3\times10^{8}}{9\times10^{8}}=\tfrac{1}{3}\ \text{m}\\L_{\min}&=\tfrac{1}{30}\ \text{m}\approx\R{3.3\ \text{cm}}\end{aligned}', '(b) The same two steps at $f_c=900$ MHz $=9\\times10^{8}$ Hz.', size=27)
 + step(3, r'\tfrac{7500\ \text{m}}{1/30\ \text{m}}=\tfrac{f_c}{W}=\tfrac{9\times10^{8}}{4\times10^{3}}=\R{225\,000}', '(c) $L_{\\min}=c/(10f)$: lengths go in the inverse ratio of frequencies.', size=28)
 + step(4, r'(7500\ \text{m})(4\times10^{3}\ \text{Hz})=\big(\tfrac{1}{30}\ \text{m}\big)(9\times10^{8}\ \text{Hz})=3\times10^{7}\ \text{m/s}', 'Check: $L_{\\min}f=c/10$ at both frequencies.', size=26)
 + err('Do not invert the ratio: the higher frequency needs the <b>shorter</b> antenna.'),
 aside='Example 0.2: the lambda/10 rule at a baseband frequency and at a mobile carrier. PS 1.3.')
