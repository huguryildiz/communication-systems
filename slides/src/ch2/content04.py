# Section 3.4: single-sideband AM
part(4)
S = '3.4 · Single-sideband AM'
opener('3.4', 'Single-sideband AM', 'One sideband holds the whole message: half the bandwidth, built with a filter or with the Hilbert transform.', ['PS 3.2.3', 'PS 2.6'])

slide(S, 'One sideband is enough',
 p('A DSB-SC wave sends two sidebands. The spectrum of every real message is mirrored, so one is enough.')
 + cols(step(1, r'\begin{aligned}M(-f)&=\int_{-\infty}^{\infty}m(t)\,e^{j2\pi ft}\,\mathrm{d}t\\&=\Big[\int_{-\infty}^{\infty}m(t)\,e^{-j2\pi ft}\,\mathrm{d}t\Big]^{*}=\R{M^{*}(f)}\end{aligned}', 'Conjugation leaves a real $m(t)$ unchanged. So $|M(-f)|=|M(f)|$: the LSB mirrors the USB.', size=32, mt=0)
        + box('Filter method', '<p>Make a DSB-SC wave, then keep one sideband with a filter: <b>single-sideband</b> (SSB) AM, upper (USB) or lower (LSB). $B_T=W$.</p>', f=True)
        + p('<b>Example.</b> Speech with $W=3.4$ kHz: SSB takes $3.4$ kHz, half the $6.8$ kHz of DSB-SC.', 'tx sm f', style='margin-top:12px'),
        fig('ssbFilt', 620, 248, 'A DSB-SC spectrum ($W=5$ kHz, $f_c=20$ kHz) under an ideal filter (dashed).') + fig('ssbUSB', 620, 248, 'The USB that is left, $W$ wide; gain $2$ gives the scale used next.'),
        '1fr', '620px', 40, 'start'),
 aside='PS 3.2.3.')

slide(S, 'The SSB wave in time: the analytic signal',
 cols(p('The filter method needs a very sharp filter. Writing SSB in time gives a second way to make it.', 'tx sm')
      + step(1, r'\hat m(t)\ \longleftrightarrow\ -j\,\operatorname{sgn}(f)\,M(f)', 'The <b>Hilbert transform</b> shifts every positive-frequency component by $-90^\\circ$.', size=34, mt=4)
      + step(2, r'm(t)+j\hat m(t)\ \longleftrightarrow\ \big[1+\operatorname{sgn}(f)\big]M(f)=2M(f)\,u(f)', 'Use $j(-j)=1$. The bracket is $0$ for $f<0$ and $2$ for $f>0$; $u$ is the unit step.', size=32)
      + step(3, r'\big[m(t)+j\hat m(t)\big]e^{j2\pi f_ct}\ \longleftrightarrow\ 2M(f-f_c)\,u(f-f_c)', 'Multiplying by $e^{j2\\pi f_ct}$ shifts the one-sided spectrum up by $f_c$: only the USB is left.', size=32)
      + p('<b>Example.</b> For a message in $|f|\\le5$ kHz with no DC term, the spectrum of $m+j\\hat m$, the <b>analytic signal</b>, is nonzero only for $0<f\\le5$ kHz.', 'tx sm f ctl'),
      fig('an0', 640, 290, 'The one-sided spectrum $2M(f)u(f)$; dashed: $|M(f)|$.') + fig('an1', 640, 290, 'The same spectrum moved up to $f_c=20$ kHz.'),
      '1fr', '640px', 36, 'start'),
 aside='PS 2.6 and PS 3.2.3. Hilbert transform and analytic signal.')

slide(S, 'The SSB wave in time: the real part',
 p('A real wave also needs the mirror copy below $-f_c$. Taking the real part adds it.')
 + step(4, r'\begin{aligned}s(t)&=A_c\,\mathrm{Re}\big\{[m(t)+j\hat m(t)]\,e^{j2\pi f_ct}\big\}\\ S(f)&=A_cM(f-f_c)\,u(f-f_c)+A_cM(f+f_c)\,u(-f-f_c)\end{aligned}', 'Use $\\mathrm{Re}\\,z=\\tfrac12(z+z^*)$ and $z^*(t)\\leftrightarrow Z^*(-f)$; then $M^*(-f-f_c)=M(f+f_c)$ for a real message.', size=34, mt=4)
 + step(5, r'\mathrm{Re}\big\{[m+j\hat m][\cos\theta+j\sin\theta]\big\}=m\cos\theta-\hat m\sin\theta,\qquad\theta=2\pi f_ct', 'Expand $e^{j\\theta}=\\cos\\theta+j\\sin\\theta$; the product $j\\cdot j=-1$ gives the minus sign. Starting from $m-j\\hat m$ gives $+$: the LSB.', size=34)
 + eq(r'\R{s(t)=A_cm(t)\cos(2\pi f_ct)\mp A_c\hat m(t)\sin(2\pi f_ct)}\qquad(-:\ \text{USB},\ +:\ \text{LSB})', size=40, f=True),
 aside='PS 3.2.3.')

slide(S, 'The phase-shift modulator',
 cols(fig('phasing', 760, 420, 'The lower branch delays every cosine component of $m(t)$ by $90^\\circ$ and multiplies it by $A_c\\sin(2\\pi f_ct)$. Subtracting leaves the USB.'),
      p('The time form is a recipe for a circuit. This <b>phase-shift modulator</b>, also called the <b>Hartley modulator</b>, needs no sharp filter.')
      + box('Its difficulty', '<p>It needs a $-90^\\circ$ shift at every message frequency, from the lowest to $W$.</p>')
      + p('<b>Example.</b> Change the adder so that it <b>adds</b> the lower branch:', style='margin-top:22px')
      + eq(r'A_cm\cos(2\pi f_ct)+A_c\hat m\sin(2\pi f_ct)', 'this is the lower sideband', size=36, f=True),
      '760px', '1fr', 48),
 aside='PS 3.2.3.')

slide(S, 'The power of an SSB wave',
 p('Square the USB wave and average it, with $\\theta=2\\pi f_ct$. The message is slow next to the carrier.')
 + step(1, r'u^2=A_c^2\big[m^2\cos^2\theta+\hat m^2\sin^2\theta-2m\hat m\sin\theta\cos\theta\big]', 'Expand $(a-b)^2$.', size=36, mt=4)
 + step(2, r'P_s=A_c^2\Big[\tfrac12P_m+\tfrac12P_{\hat m}-\overline{m\hat m\sin2\theta}\Big]=\tfrac{A_c^2}{2}\big(P_m+P_{\hat m}\big)', '$\\cos^2\\theta$ and $\\sin^2\\theta$ average to $\\tfrac12$; $2\\sin\\theta\\cos\\theta=\\sin2\\theta$ is fast, so its product with $m\\hat m$ averages to $0$.', size=36)
 + step(3, r'P_{\hat m}=P_m\quad\Rightarrow\quad\R{P_s=A_c^2P_m}', 'For $f\\ne0$ the factor $-j\\,\\operatorname{sgn}(f)$ has magnitude $1$. A message with no DC term therefore gives $\\hat m$ the same power spectrum.', size=36)
 + box('Compare', '<p>DSB-SC with the same $A_c$ has $A_c^2P_m/2$. The SSB wave adds the $\\hat m$ term of equal power, so its power is twice that, in half the bandwidth.</p>', f=True),
 aside='PS 3.2.3. Equal power of m and its Hilbert transform; no cross term after averaging.')

example(S, 'Example 3.3: SSB with one tone', 'Example 3.3 · part 1 of 2', 'EXAMPLE 3.3',
 '$m(t)=\\cos(2\\pi f_mt)$ with $f_m=2$ kHz, $A_c=3$ and $f_c=10$ kHz.',
 [('(a)', 'Find $\\hat m(t)$.'), ('(b)', 'Find the USB and LSB waves and the frequency of each.')], [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Find $\\hat m$ from its spectrum, put it into $A_cm\\cos\\mp A_c\\hat m\\sin$, join with an angle identity.', 'tx sm')
 + step(1, r'M(f)=\tfrac12\delta(f-f_m)+\tfrac12\delta(f+f_m)', 'Transform of the tone.', mt=4, size=34)
 + step(2, r'-j\,\operatorname{sgn}(f)M(f)=\tfrac{1}{2j}\big[\delta(f-f_m)-\delta(f+f_m)\big]', 'Multiply the impulse at $+f_m$ by $-j$, the one at $-f_m$ by $j$; $-\\tfrac{j}{2}=\\tfrac{1}{2j}$.', size=34)
 + step(3, r'\R{\hat m(t)=\sin(2\pi f_mt)}', 'This is the transform of a sine.', size=36),
 aside='Example 3.3, part 1.')

example(S, 'Example 3.3: SSB with one tone', 'Example 3.3 · part 2 of 2', 'EXAMPLE 3.3',
 '$m(t)=\\cos(2\\pi f_mt)$ with $f_m=2$ kHz, $A_c=3$ and $f_c=10$ kHz.',
 [('(a)', 'Find $\\hat m(t)$.'), ('(b)', 'Find the USB and LSB waves and the frequency of each.')], [1],
 sol('SOLUTION (b)')
 + step(4, r'\begin{aligned}u_{\text{USB}}&=3\cos(2\pi f_mt)\cos(2\pi f_ct)-3\sin(2\pi f_mt)\sin(2\pi f_ct)\\&=\R{3\cos(2\pi\,12\,000\,t)}\end{aligned}', 'Use $\\cos(b+a)=\\cos a\\cos b-\\sin a\\sin b$.', mt=0, size=31)
 + step(5, r'\begin{aligned}u_{\text{LSB}}&=3\cos(2\pi f_mt)\cos(2\pi f_ct)+3\sin(2\pi f_mt)\sin(2\pi f_ct)\\&=\R{3\cos(2\pi\,8000\,t)}\end{aligned}', 'The LSB takes the plus sign; use $\\cos(b-a)$.', size=31)
 + cols(p('<b>Check.</b> Each wave has power $3^2/2=4.5$ W $=A_c^2P_m=9(0.5)$.', 'tx sm')
        + err('One-tone SSB has a constant envelope $A_c=3$: the message is in the offset $f_m$.'),
        fig('ssbToneF', 470, 226, 'USB: two lines at $\\pm12$ kHz, where DSB-SC had four (faint).'), '1fr', '470px', 20),
 aside='Example 3.3, part 2.')

slide(S, 'Demodulating SSB: a phase error',
 cols(p('SSB is demodulated like DSB-SC: multiply by a local carrier, then lowpass filter. Take the USB wave and write $\\theta=2\\pi f_ct$.', 'tx sm')
      + step(1, r'\begin{aligned}u\cos(\theta+\phi)&=A_cm\cos\theta\cos(\theta+\phi)-A_c\hat m\sin\theta\cos(\theta+\phi)\\&=\tfrac{A_c}{2}m\big[\cos\phi+\cos(2\theta+\phi)\big]+\tfrac{A_c}{2}\hat m\big[\sin\phi-\sin(2\theta+\phi)\big]\end{aligned}', 'Product identities; $\\sin(\\theta-(\\theta+\\phi))=-\\sin\\phi$.', size=29, mt=4)
      + step(2, r'y(t)=\R{\frac{A_c}{2}\,m(t)\cos\phi+\frac{A_c}{2}\,\hat m(t)\sin\phi}', 'The lowpass filter removes every term at $2f_c$.', size=34)
      + p('$\\phi=0$ gives $\\tfrac{A_c}{2}m(t)$. When $\\sin\\phi\\ne0$, $\\hat m\\sin\\phi$ adds a $90^\\circ$-shifted copy, which changes the shape of a message with several tones. For the LSB the sign of this term flips. <b>Example:</b> $\\phi=90^\\circ$ gives $\\tfrac{A_c}{2}\\hat m(t)$; DSB-SC would give zero.', 'tx sm f'),
      fig('ssbPhase', 640, 400, 'Three harmonics of $200$ Hz (dashed) and the output for $\\phi=30^\\circ$ (green).'), '1fr', '640px', 32),
 aside='PS 3.2.3.')

slide(S, 'Demodulating SSB: a frequency error',
 cols(p('A frequency error moves every line instead. A message tone at $f_k$ is the USB line at $f_c+f_k$; take a carrier $\\Delta f$ too low.')
      + step(3, r'\begin{aligned}&\cos\big(2\pi(f_c+f_k)t\big)\cos\big(2\pi(f_c-\Delta f)t\big)\\&=\tfrac12\cos\big(2\pi(f_k+\Delta f)t\big)+\tfrac12\cos\big(2\pi(2f_c+f_k-\Delta f)t\big)\end{aligned}', 'The product gives the difference and the sum frequencies.', size=32, mt=4)
      + step(4, r'f_k\ \longrightarrow\ \R{f_k+\Delta f}\qquad\text{for every }k', 'The filter removes the line near $2f_c$. Every line moves by the same $\\Delta f$, so the lines are no longer harmonics of the original fundamental.', size=34)
      + p('<b>Example.</b> A $1$ kHz tone with a carrier $50$ Hz too low comes out at $1050$ Hz.', 'tx sm f')
      + box('Frequency error', '<p>Speech stays readable for small $\\Delta f$ but sounds wrong. SSB receivers are tuned by ear or sent a pilot.</p>', f=True),
      fig('ssbShift', 620, 400, 'The three harmonics (faint) after demodulation with a carrier $\\Delta f=50$ Hz too low (green).'), '1fr', '620px', 36),
 aside='PS 3.2.3.')

tryit(S, 'Try it: SSB AM',
 '<p><b>Shows:</b> the line spectrum, the output against $\\tfrac{A_c}{2}m(t)$, and the output lines.</p><p><b>Change:</b> upper or lower sideband; one tone or three; a phase error up to $90^\\circ$; a carrier up to $200$ Hz too low.</p><p><b>Predict, then check:</b> with the carrier $50$ Hz low every USB output line moves up by $50$ Hz (LSB: down); with several tones a phase error changes the shape, not the lines.</p>',
 [('ssb-hilbert', 'Builds $\\hat m$ by the FFT, then the USB', 'error $0.0000$; lines at $10\\,500$ Hz ($0.5$) and $11\\,500$ Hz ($0.2$)'),
  ('ssb-phase', 'USB demodulated with a phase error', 'output power $0.1450$ W at $\\phi=0^\\circ$, $30^\\circ$, $60^\\circ$, $90^\\circ$'),
  ('ssb-offset', 'Carrier $50$ Hz too low', 'lines at $550$ Hz and $1550$ Hz for message lines at $500$ and $1500$ Hz')],
 aside='Laboratory and code page of Section 3.4 on the course site.')

example(S, 'A two-tone lower sideband', 'Extra example', 'EXTRA EXAMPLE',
 'A message $m(t)=2\\cos(2\\pi\\,300\\,t)+\\cos(2\\pi\\,1200\\,t)$ is sent as the LSB with $A_c=4$ and $f_c=50$ kHz.',
 [('(a)', 'Find $s(t)$ and its lines.'), ('(b)', 'Find $B_T$ and the power two ways.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\hat m(t)=2\sin(2\pi\,300\,t)+\sin(2\pi\,1200\,t)', 'The Hilbert transform turns each cosine into a sine (Example 3.3).', mt=0, size=33)
 + step(2, r's(t)=4m\cos\theta+4\hat m\sin\theta=\R{8\cos\big(2\pi(f_c-300)t\big)+4\cos\big(2\pi(f_c-1200)t\big)}', 'LSB: plus sign, $\\theta=2\\pi f_ct$; $\\cos a\\cos b+\\sin a\\sin b=\\cos(b-a)$ for each tone.', size=26)
 + p('Lines at $\\R{49.7}$ kHz (amplitude $8$) and $\\R{48.8}$ kHz (amplitude $4$). $B_T=W=\\R{1.2}$ kHz, the message bandwidth; the two lines lie $0.9$ kHz apart.', 'tx sm')
 + step(3, r'P_s=\tfrac{8^2}{2}+\tfrac{4^2}{2}=\R{40\ \text{W}},\qquad A_c^2P_m=16\Big(\tfrac{2^2}{2}+\tfrac{1^2}{2}\Big)=16(2.5)=40\ \text{W}', 'Sum of line powers, then the SSB formula.', size=30),
 aside='Extra example, new numbers.')

example(S, 'An SSB receiver tuned too high', 'Extra example', 'EXTRA EXAMPLE',
 'A USB wave $s(t)=2\\cos(2\\pi\\,1500\\,t)\\cos\\theta-2\\sin(2\\pi\\,1500\\,t)\\sin\\theta$, $\\theta=2\\pi f_ct$, is multiplied by $\\cos\\big(2\\pi(f_c+30)t\\big)$ and lowpass filtered.',
 [('(a)', 'Write $s(t)$ as one line.'), ('(b)', 'Find the output frequency and amplitude.')], [0, 1],
 sol('SOLUTION')
 + step(1, r's(t)=2\cos\big(2\pi(f_c+1500)t\big)', 'Join the two products with $\\cos(b+a)$.', mt=0, size=34)
 + step(2, r'\begin{aligned}&2\cos\big(2\pi(f_c+1500)t\big)\cos\big(2\pi(f_c+30)t\big)\\&=\cos\big(2\pi(1470)t\big)+\cos\big(2\pi(2f_c+1530)t\big)\end{aligned}', 'Product to sum: difference and sum frequencies.', size=32)
 + step(3, r'y(t)=\R{\cos(2\pi\,1470\,t)}', 'The filter keeps the difference term: amplitude $A_c/2=1$, frequency $1500-30$ Hz.', size=34)
 + err('For the USB, a carrier that is too <b>high</b> moves the lines <b>down</b>: $f_k\\to|f_k-\\Delta f|$. For the LSB they move up.'),
 aside='Extra example, new numbers.')
