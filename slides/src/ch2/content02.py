# Section 3.2: double-sideband suppressed-carrier AM
part(2)
S = '3.2 · DSB-SC AM'
opener('3.2', 'Double-sideband suppressed-carrier AM', 'The message times the carrier: its wave, spectrum, bandwidth, power and coherent receiver.', ['PS 3.2.1'])

slide(S, 'The DSB-SC wave',
 cols(p('The simplest AM wave is the message times the carrier. It is called <b>double-sideband suppressed-carrier</b> AM, or DSB-SC.')
      + eq(r's(t)=A_c\,m(t)\cos(2\pi f_ct)', 'the name: for a message of zero mean, two sidebands and no carrier line', size=48)
      + p('The amplitude of the carrier is $A_cm(t)$. It follows the message, sign included.')
      + p('The message may be negative, so the factor in front of the cosine changes sign. The red lines mark these instants.', 'tx sm'),
      fig('dsbStack', 820, 560, 'The message $m(t)$, the carrier $c(t)$ at $8$ kHz and their product $s(t)$ with $A_c=1$. Dashed: $\\pm A_cm(t)$.'),
      '1fr', '820px'),
 aside='PS 3.2.1. The message is the same two-tone signal used throughout the chapter.')

slide(S, 'Phase reversal and the envelope',
 p('A negative amplitude is a positive amplitude with the phase moved by $\\pi$, because $\\cos(\\theta+\\pi)=-\\cos\\theta$.')
 + step(1, r's(t)=-\big|A_cm(t)\big|\cos(2\pi f_ct),\qquad m(t)<0', 'For $m(t)<0$ the factor $A_cm(t)$ equals $-|A_cm(t)|$.', mt=4)
 + step(2, r's(t)=\big|A_cm(t)\big|\cos(2\pi f_ct+\pi),\qquad m(t)<0', 'Use $-\\cos\\theta=\\cos(\\theta+\\pi)$: the phase jumps by $\\pi$ each time $m(t)$ changes sign.')
 + cols(box('Envelope', '<p>The envelope of a DSB-SC wave is $A_c|m(t)|$, not $A_cm(t)$. The sign of the message is carried by the phase.</p>', f=True),
        box('Example', '<p>$A_c=4$ and $m(t)=-0.5$ at some instant: $A_cm(t)=4(-0.5)=-2$. The carrier there has amplitude $2$ and a phase offset of $\\pi$.</p>', 'green', f=True), gap=40, align='start'),
 aside='PS 3.2.1.')

slide(S, 'The DSB-SC spectrum and its bandwidth',
 cols(p('Take the transform with the modulation property. The factor $A_c$ scales both copies.')
      + eq(r'S(f)=\frac{A_c}{2}\big[M(f-f_c)+M(f+f_c)\big]', size=42)
      + p('If the message has no DC term, $M(f)$ holds no impulse at $f=0$. Then $S(f)$ holds none at $\\pm f_c$: the carrier is <b>suppressed</b>.', 'tx sm')
      + p('For $f>0$ and $f_c>W$: above $f_c$ lies the <b>upper sideband</b> (USB), below it the <b>lower sideband</b> (LSB). Each one alone holds the whole message.', 'tx sm')
      + eq(r'B_T=(f_c+W)-(f_c-W)=\R{2W}', 'the copy at $f_c$ runs from $f_c-W$ to $f_c+W$', size=40)
      + p('<b>Example.</b> Voice with $W=4$ kHz needs $B_T=2(4)=8$ kHz.', 'tx sm'),
      fig('dsbSpec', 820, 470, 'DSB-SC spectrum of a message with $W=5$ kHz at $f_c=20$ kHz.'), '1fr', '820px'),
 aside='PS 3.2.1. W is the message bandwidth, B_T the transmission bandwidth.')

example(S, 'Example 3.1: DSB-SC with one tone', 'Example 3.1 · part 1 of 2', 'EXAMPLE 3.1',
 'A DSB-SC wave has $m(t)=2\\cos(2\\pi\\,1000\\,t)$, $A_c=5$ and $f_c=10$ kHz.',
 [('(a)', 'Write $s(t)$ as a sum of cosines.'), ('(b)', 'Find $S(f)$ with the weight of each impulse.')], [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Substitute, turn the product into a sum, transform each cosine.', 'tx sm', style='margin:0 0 4px')
 + step(1, r'\begin{aligned}s(t)&=A_c\,m(t)\cos(2\pi f_ct)\\&=5\cdot2\cos(2\pi\,1000\,t)\cos(2\pi\,10^4t)\\&=10\cos(2\pi\,1000\,t)\cos(2\pi\,10^4t)\end{aligned}', 'Substitute and multiply the two constants.', mt=4, size=31)
 + step(2, r'\begin{aligned}s(t)&=10\cdot\tfrac12\big[\cos\big(2\pi(10^4-1000)t\big)+\cos\big(2\pi(10^4+1000)t\big)\big]\\&=\R{5\cos(2\pi\,9000\,t)+5\cos(2\pi\,11\,000\,t)}\end{aligned}', 'Use $\\cos a\\cos b=\\tfrac12[\\cos(a-b)+\\cos(a+b)]$; the $\\tfrac12$ turns $10$ into $5$.', size=31)
 + err('Draw no impulse at $f_c=10$ kHz: a product of cosines holds only sum and difference frequencies.', style='margin-top:4px'),
 aside='Example 3.1, part 1.')

example(S, 'Example 3.1: DSB-SC with one tone', 'Example 3.1 · part 2 of 2', 'EXAMPLE 3.1',
 'A DSB-SC wave has $m(t)=2\\cos(2\\pi\\,1000\\,t)$, $A_c=5$ and $f_c=10$ kHz.',
 [('(a)', 'Write $s(t)$ as a sum of cosines.'), ('(b)', 'Find $S(f)$ with the weight of each impulse.')], [1],
 sol('SOLUTION (b)')
 + step(3, r'\begin{aligned}S(f)&=\R{2.5\big[\delta(f-9000)+\delta(f+9000)\big]}\\&\quad\R{+\,2.5\big[\delta(f-11\,000)+\delta(f+11\,000)\big]}\end{aligned}', 'A cosine of amplitude $A$ gives $\\tfrac{A}{2}[\\delta(f-f_0)+\\delta(f+f_0)]$; here $A=5$, so each weight is $2.5$.', mt=0, size=31)
 + cols(fig('exDsbT', 520, 240, 'The wave; dashed curves $\\pm10\\cos(2\\pi\\,1000\\,t)$.'), fig('exDsbF', 520, 240, 'Four impulses of weight $2.5$.'), gap=20)
 + p('<b>Check.</b> Band $9$ to $11$ kHz: $B_T=2$ kHz $=2W$. And $u(0)=\\int S(f)\\,\\mathrm{d}f=4(2.5)=10$.', 'tx sm', style='margin-top:4px'),
 aside='Example 3.1, part 2. Left: s(t) between the curves ±10cos(2π1000t). Right: four impulses of weight 2.5.')

slide(S, 'The power of a DSB-SC wave',
 cols(p('The <b>power</b> of a signal is the time average of its square, across $1\\ \\Omega$.')
      + step(1, r'P_s=\frac{A_c^2}{2}\lim_{T\to\infty}\frac1T\int_{-T/2}^{T/2}m^2(t)\big[1+\cos(4\pi f_ct)\big]\,\mathrm{d}t', 'Square $s(t)$; use $\\cos^2x=\\tfrac12(1+\\cos2x)$; $A_c^2$ leaves the integral.', size=32, mt=4)
      + step(2, r'P_s=\frac{A_c^2}{2}\underbrace{\overline{m^2(t)}}_{P_m}+\frac{A_c^2}{2}\underbrace{\overline{m^2(t)\cos(4\pi f_ct)}}_{=0}=\R{\frac{A_c^2}{2}P_m}', 'Split the average. $m^2(t)$ holds frequencies up to $2W$ only; for $f_c>W$ none of them reaches $2f_c$, so the second average is $0$.', size=32)
      + p('<b>Example.</b> Doubling $A_c$ multiplies $P_s$ by $2^2=4$: $10\\log_{10}4=6.02$ dB more power.', 'tx sm f'),
      fig('dsbPow', 740, 440, 'The square of the wave of Example 3.1. $P_m=2^2/2=2$, so $P_s=\\tfrac{25}{2}(2)=25$ W (dashed).'), '1fr', '740px', 40),
 aside='PS 3.2.1. A bar denotes the time average.')

slide(S, 'Coherent demodulation',
 cols(p('The receiver multiplies by a local carrier, which may have a phase error $\\phi$, then lowpass filters.')
      + step(1, r'\begin{aligned}s(t)\cos(2\pi f_ct+\phi)&=A_cm(t)\cos(2\pi f_ct)\cos(2\pi f_ct+\phi)\\&=\tfrac{A_c}{2}m(t)\cos\phi+\tfrac{A_c}{2}m(t)\cos(4\pi f_ct+\phi)\end{aligned}', 'Use $\\cos x\\cos y=\\tfrac12[\\cos(x-y)+\\cos(x+y)]$ and $\\cos(-\\phi)=\\cos\\phi$.', size=32, mt=4)
      + step(2, r'y(t)=\R{\frac{A_c}{2}\,m(t)\cos\phi}', 'A lowpass filter of bandwidth $W$ keeps the baseband copy and removes the one at $2f_c$.', size=36)
      + box('Phase error', '<p>The output scales by $\\cos\\phi$, its power by $\\cos^2\\phi$. At $\\phi=\\pi/2$ the output is zero. <b>Example:</b> $\\phi=60^\\circ$ gives $\\cos^2\\phi=0.25$, a loss of $6.02$ dB.</p>', f=True),
      fig('demod', 720, 520, 'Coherent demodulator and its output (green) for $\\phi=30^\\circ$. Dashed: $\\tfrac{A_c}{2}m(t)$, the output for $\\phi=0$.'), '1fr', '720px', 40),
 aside='PS 3.2.1. Coherent, or synchronous, demodulation needs the carrier frequency and phase.')

slide(S, 'Carrier synchronisation',
 cols(p('A local carrier that is $\\Delta f$ too high is the right carrier with a phase error that grows with time.')
      + step(1, r'\cos\big(2\pi(f_c+\Delta f)t\big)=\cos\big(2\pi f_ct+\phi(t)\big),\quad\phi(t)=2\pi\,\Delta f\,t', 'Write the frequency error as a phase error.', size=32, mt=4)
      + step(2, r'y(t)=\frac{A_c}{2}m(t)\cos\phi(t)=\R{\frac{A_c}{2}\,m(t)\cos(2\pi\,\Delta f\,t)}', 'The product identity holds at every instant, so put $\\phi(t)$ into the coherent output. The lowpass filter must pass $W+\\Delta f$.', size=32)
      + p('The zeros of $\\cos(2\\pi\\Delta f\\,t)$ are $1/(2\\Delta f)$ apart: the output fades $2\\Delta f$ times a second. <b>Example:</b> $\\Delta f=2$ Hz gives $4$ fades a second.', 'tx sm')
      + box('Pilot tone', '<p>The transmitter adds a small carrier, the <b>pilot</b>, where the spectrum leaves room; the receiver filters it out and uses it. A <b>Costas loop</b> or a squaring loop recovers the carrier without a pilot (3.6).</p>', f=True),
      fig('sync', 740, 440, 'Output for a $10$ Hz tone when the local carrier is $\\Delta f=1$ Hz too high. Dashed: $\\pm\\cos(2\\pi\\Delta f\\,t)$.'), '1fr', '740px', 40),
 aside='PS 3.2.1.')

tryit(S, 'Try it: DSB-SC AM',
 '<p><b>Shows:</b> the message, the DSB-SC wave, its spectrum and the coherent output.</p><p><b>Change:</b> the message (one, two or five tones), $f_c$ from $6$ to $18$ kHz, a phase error up to $180^\\circ$, a frequency error up to $500$ Hz.</p><p><b>Predict, then check:</b> at $\\phi=60^\\circ$ and $\\Delta f=0$ the readout shows $6.02$ dB of output power lost; with $\\Delta f>0$ the output fades $2\\Delta f$ times a second.</p>',
 [('dsb-spectrum', 'Lines of Example 3.1', 'four lines of weight $2.5$ at $\\pm9$ and $\\pm11$ kHz; $B_T=2000$ Hz'),
  ('dsb-power', 'Two-tone message, $A_c=4$', '$P_m=0.625$ W; $P_s=5.000$ W $=A_c^2P_m/2$'),
  ('dsb-demod', 'Output amplitude against $\\phi$', '$1.000$, $0.866$, $0.500$, $0.000$ at $0^\\circ$, $30^\\circ$, $60^\\circ$, $90^\\circ$, equal to $\\cos\\phi$')],
 aside='Laboratory and code page of Section 3.2 on the course site; each program exists in MATLAB and Python.')

example(S, 'A two-tone DSB-SC wave', 'Extra example', 'EXTRA EXAMPLE',
 'A DSB-SC wave has $A_c=2$, $f_c=40$ kHz and $m(t)=3\\cos(2\\pi\\,800\\,t)+\\cos(2\\pi\\,2500\\,t)$.',
 [('(a)', 'List the lines of $s(t)$ for $f>0$ and give $B_T$.'), ('(b)', 'Find $P_s$ two ways.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\begin{aligned}s(t)&=3\cos\big(2\pi(f_c-800)t\big)+3\cos\big(2\pi(f_c+800)t\big)\\&\quad+\cos\big(2\pi(f_c-2500)t\big)+\cos\big(2\pi(f_c+2500)t\big)\end{aligned}', 'Each tone $A_k\\cos(2\\pi f_kt)$ gives two cosines of amplitude $A_cA_k/2$: $2(3)/2=3$ and $2(1)/2=1$.', mt=0, size=32)
 + step(2, r'\begin{aligned}&\R{39.2,\ 40.8\ \text{kHz (amplitude 3)};\ \ 37.5,\ 42.5\ \text{kHz (amplitude 1)}}\\ &B_T=2W=2(2.5)=\R{5\ \text{kHz}}\end{aligned}', 'Lines at $f_c\\mp f_k$. The highest message frequency is $W=2.5$ kHz.', size=30)
 + step(3, r'P_m=\tfrac{3^2}{2}+\tfrac{1^2}{2}=5\ \text{W},\qquad P_s=\tfrac{A_c^2}{2}P_m=\tfrac{4}{2}(5)=\R{10\ \text{W}}', 'Tones at different frequencies add their powers.', size=32)
 + step(4, r'2\cdot\tfrac{3^2}{2}+2\cdot\tfrac{1^2}{2}=9+1=10\ \text{W}', 'Check: add the powers of the four lines of $s(t)$.', size=32),
 aside='Extra example, new numbers.')

example(S, 'A phase error in the receiver', 'Extra example', 'EXTRA EXAMPLE',
 'A DSB-SC wave $s(t)=6\\cos(2\\pi\\,500\\,t)\\cos(2\\pi f_ct)$ is multiplied by $2\\cos(2\\pi f_ct+\\phi)$ with $\\phi=40^\\circ$, then lowpass filtered.',
 [('(a)', 'Find the output $y(t)$.'), ('(b)', 'Find the loss of output power in dB against $\\phi=0$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'y(t)=2\cdot\frac{A_c}{2}m(t)\cos\phi=A_c\,m(t)\cos\phi', 'The coherent output for a local carrier $\\cos(\\cdot)$ is $\\tfrac{A_c}{2}m\\cos\\phi$; the factor $2$ doubles it. Here $A_cm(t)=6\\cos(2\\pi\\,500\\,t)$.', mt=0, size=34)
 + step(2, r'y(t)=6\cos40^\circ\cos(2\pi\,500\,t)=\R{4.60\cos(2\pi\,500\,t)}', 'Use $\\cos40^\\circ=0.76604$.', size=34)
 + step(3, r'10\log_{10}\cos^240^\circ=20\log_{10}0.76604=\R{-2.31\ \text{dB}}', 'Output power goes as $\\cos^2\\phi$: $4.60^2/2=10.6$ W against $6^2/2=18$ W.', size=34)
 + err('Do not use $10\\log_{10}\\cos\\phi$. The power ratio is $\\cos^2\\phi$, so the power change is $20\\log_{10}|\\cos\\phi|$: here a loss of $2.31$ dB.'),
 aside='Extra example, new numbers.')

example(S, 'A message with a DC term', 'Extra example', 'EXTRA EXAMPLE',
 'The product $s(t)=A_c\\,m(t)\\cos(2\\pi f_ct)$ is formed with $A_c=4$, $f_c=20$ kHz and $m(t)=1+\\cos(2\\pi\\,1000\\,t)$.',
 [('(a)', 'Find the lines of $S(f)$.'), ('(b)', 'Is the carrier suppressed?')], [0, 1],
 sol('SOLUTION')
 + step(1, r's(t)=4\cos(2\pi f_ct)+4\cos(2\pi\,1000\,t)\cos(2\pi f_ct)', 'Multiply out: the DC term of $m(t)$ gives a pure carrier term.', mt=0, size=34)
 + step(2, r's(t)=4\cos(2\pi\,20\,000\,t)+2\cos(2\pi\,19\,000\,t)+2\cos(2\pi\,21\,000\,t)', 'Product to sum on the second term.', size=32)
 + step(3, r'S(f):\ \R{2\ \text{at}\ \pm20\ \text{kHz}},\quad\R{1\ \text{at}\ \pm19\ \text{and}\ \pm21\ \text{kHz}}', 'Each cosine of amplitude $A$ gives two impulses of weight $A/2$.', size=32)
 + p('(b) <b>No.</b> $M(f)$ has an impulse $\\delta(f)$ from the DC term, so $S(f)$ has one at $\\pm f_c$. The carrier is suppressed only for a message of zero mean. This wave is conventional AM, Section 3.3.', 'tx sm', style='margin-top:14px'),
 aside='Extra example, new numbers. It leads into conventional AM.')
