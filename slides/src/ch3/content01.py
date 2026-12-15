# Cover, course conventions, contents, chapter opening and Section 3.1 (representation of FM and PM)
part(1)
add('''<section class="slide cover" data-p="">
 <div style="flex:1;display:grid;grid-template-columns:1fr auto;align-items:center">
  <div>
   <p class="cv-eb">EE 312 &nbsp;•&nbsp; Communication Systems I</p>
   <svg width="200" height="8" aria-label="Accent rule" style="display:block;margin:36px 0 52px"><rect width="200" height="8" fill="#C8102E"/></svg>
   <p class="cv-ch">CHAPTER 3</p>
   <p class="cv-t" style="margin-top:18px">Angle<br>Modulation</p>
  </div>
  <p class="bignum">3</p>
 </div>
 <div class="cv-band"><p><b>Dr. Huseyin Ugur Yildiz</b> &nbsp;·&nbsp; following Proakis &amp; Salehi, Chapter 4</p></div>
 <aside>Cover of the Chapter 3 deck: angle modulation, textbook Chapter 4.</aside>
</section>''')

CONV = [
 ('Sinc', '$\\operatorname{sinc}(x)=\\dfrac{\\sin(\\pi x)}{\\pi x}$, with $\\operatorname{sinc}(0)=1$.'),
 ('Fourier transform', 'Taken in the frequency $f$, in hertz: $X(f)=\\int_{-\\infty}^{\\infty}x(t)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t$. The imaginary unit is $j$.'),
 ('Energy and power', 'Delivered to a $1\\ \\Omega$ resistor.'),
 ('Noise', 'White, with <b>two-sided</b> power spectral density $N_0/2$ watts per hertz.'),
 ('Bandwidths', '$W$ is the bandwidth of the message; $B_T$ is the bandwidth of the transmitted signal. For angle modulation, Carson\'s estimate of $B_T$ is written $B_c$.'),
 ('Textbook marker', '<b>PS 4.2.1</b> points to a section of Proakis and Salehi. Course chapter $n$ is textbook chapter $n+1$.')]
slide('Conventions', 'Course conventions',
 '<table class="tbl2"><tr><th>Item</th><th>Convention used in every chapter</th></tr>'
 + ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in CONV) + '</table>',
 aside='Conventions of the course, the same in every chapter and in the lecture notes.',
 sstyle='justify-content:flex-start;padding-top:16px')

slide('Contents', 'What this chapter covers', '''<div class="toc" style="display:grid;grid-template-columns:1fr 1fr;gap:0 80px">
 <div><p><b>3.1</b>Representation of FM and PM</p><p><b>3.2</b>Angle modulation by a tone</p><p><b>3.3</b>Angle modulation by an arbitrary message</p></div>
 <div><p><b>3.4</b>Modulators and demodulators</p><p><b>3.5</b>FM radio broadcasting</p><p><b>3.6</b>Summary</p></div>
</div>''', aside='Sections of Chapter 3. Textbook: Proakis and Salehi, Chapter 4 (PS 4.1 to PS 4.4).')

slide('Angle Modulation', 'The message in the angle of a carrier',
 cols(p('The message changes the <b>frequency</b> or the <b>phase</b> of a carrier. The amplitude stays fixed.')
      + p('Two results carry through the chapter:', 'tx')
      + '<p class="li"><span class="sq">■</span><span>In FM the instantaneous frequency is $f_c+k_fm(t)$. A tone gives an infinite set of lines at $f_c+nf_m$. Carson\'s rule gives the band that holds nearly all the power.</span></p>'
      + '<p class="li"><span class="sq">■</span><span>The power is $A_c^2/2$ whatever the message. The receiver reads the frequency, so a limiter can remove noise on the amplitude.</span></p>',
      fig('open', 760, 600, 'A message $m(t)$, its FM wave on a $4$ kHz carrier, and the instantaneous frequency $f_i(t)=4+2.2\\,m(t)$ kHz. The amplitude never changes.'),
      '1fr', '760px', 48),
 aside='Chapter opening.')

# ---------------- 3.1 ----------------
S = '3.1 · Representation of FM and PM'
opener('3.1', 'Representation of FM and PM', 'The angle of a carrier, its instantaneous frequency, and the two rules that tie it to the message.', ['PS 4.1'])

slide(S, 'The angle of a carrier',
 cols(p('An <b>angle-modulated</b> wave keeps its amplitude fixed. The message moves its angle. The <b>total angle</b> $\\theta(t)$ is the carrier term $2\\pi f_ct$ plus a <b>phase</b> $\\phi(t)$.')
      + eq(r's(t)=A_c\cos\theta(t),\qquad\theta(t)=2\pi f_ct+\phi(t)', size=38)
      + p('A carrier turns its angle by $2\\pi$ each cycle. So the rate of growth of the angle, divided by $2\\pi$, is a frequency.', 'tx sm')
      + step(1, r'f_i(t)=\frac{1}{2\pi}\,\frac{\mathrm{d}\theta(t)}{\mathrm{d}t}', 'Define the <b>instantaneous frequency</b>. For the bare carrier, $\\theta=2\\pi f_ct$ gives $f_i=f_c$.', size=36, mt=6)
      + step(2, r'f_i(t)=\frac{1}{2\pi}\Big(2\pi f_c+\frac{\mathrm{d}\phi}{\mathrm{d}t}\Big)=f_c+\frac{1}{2\pi}\,\frac{\mathrm{d}\phi(t)}{\mathrm{d}t}', 'Differentiate the angle term by term. A rising phase adds frequency; a falling phase removes it.', size=34),
      fig('angle', 700, 620, 'An angle-modulated wave with $f_c=4$ kHz, its phase and its instantaneous frequency. The cycles bunch up where $f_i$ is high.'),
      '1fr', '700px', 44),
 aside='PS 4.1. Example: the phase 2 pi (50) t gives f_i - f_c = 50 Hz, a fixed offset.')

slide(S, 'Instantaneous frequency as a limit',
 cols(p('A frequency counts turns of the angle per second. When the rate changes, count over a short time $\\Delta t$, then let $\\Delta t$ shrink.')
      + step(1, r'f_{\Delta t}(t)=\frac{\theta(t+\Delta t)-\theta(t)}{2\pi\,\Delta t}', 'The <b>average frequency</b> over $(t,t+\\Delta t)$: the angle gained, in turns of $2\\pi$, over the time taken.', f=False, size=36, mt=6)
      + step(2, r'f_i(t)=\lim_{\Delta t\to0}f_{\Delta t}(t)=\frac{1}{2\pi}\,\frac{\mathrm{d}\theta(t)}{\mathrm{d}t}', 'The limit of the difference quotient is the derivative.', size=36)
      + box('Phasor view', '<p>$A_ce^{j\\theta(t)}$ is an arrow of length $A_c$ that turns at $\\theta^{\\prime}(t)$ rad/s. An unmodulated carrier turns at the constant speed $2\\pi f_c$.</p>', 'green', f=True),
      fig('rot', 700, 520, 'The phasor at $t$ and at $t+\\Delta t$. Its length stays $A_c$; only the angle moves.'),
      '1fr', '700px', 44),
 aside='PS 4.1.')

slide(S, 'Phase and frequency modulation',
 cols(p('Two rules tie the angle to the message $m(t)$. In <b>phase modulation</b> (PM) the phase follows the message. In <b>frequency modulation</b> (FM) the frequency offset follows it.')
      + eq(r'\begin{aligned}\text{PM:}\quad\phi(t)&=k_p\,m(t)\\\text{FM:}\quad f_i(t)-f_c&=k_f\,m(t)\end{aligned}', '$k_p$ is the <b>phase deviation constant</b> (rad/V); $k_f$ is the <b>frequency deviation constant</b> (Hz/V)', size=38)
      + step(1, r'\frac{1}{2\pi}\,\frac{\mathrm{d}\phi}{\mathrm{d}t}=k_f\,m(t)\ \Rightarrow\ \frac{\mathrm{d}\phi}{\mathrm{d}t}=2\pi k_f\,m(t)', 'The FM rule fixes the frequency. Put it into $f_i-f_c=\\tfrac{1}{2\\pi}\\phi\'(t)$ and multiply by $2\\pi$.', size=32, mt=2)
      + step(2, r'\phi(t)=2\pi k_f\int_{-\infty}^{t}m(\tau)\,\mathrm{d}\tau', 'Integrate up to $t$: the phase of an FM wave is the running integral of the message.', size=32),
      fig('pmfm', 700, 600, 'One message on $f_c=4$ kHz: the PM wave with $k_p=2.5$ rad/V and the FM wave with $k_f=2.2$ kHz/V. Dashed: the bare carrier.'),
      '1fr', '700px', 44),
 aside='PS 4.1.')

slide(S, 'The two waves',
 p('Put each phase into $s(t)=A_c\\cos\\big(2\\pi f_ct+\\phi(t)\\big)$. Both waves have the same amplitude $A_c$.')
 + eq(r'\begin{aligned}s_{PM}(t)&=A_c\cos\big(2\pi f_ct+k_p\,m(t)\big)\\u_{FM}(t)&=A_c\cos\Big(2\pi f_ct+2\pi k_f\int_{-\infty}^{t}m(\tau)\,\mathrm{d}\tau\Big)\end{aligned}', size=44)
 + cols(box('Example', '<p>FM with $k_f=100$ Hz/V and a message of $2$ V from $t=0$ on. For $t>0$, $f_i-f_c=k_fm=100\\times2=\\R{200\\ \\text{Hz}}$. The phase grows by $2\\pi(200)$ rad each second.</p>', f=True),
        err('Do not put $k_fm(t)$ directly into the phase of an FM wave. The phase is $2\\pi k_f$ times the <b>integral</b> of $m$; only $f_i-f_c$ equals $k_fm(t)$.'), gap=40, align='start'),
 aside='PS 4.1.')

slide(S, 'FM and PM as one family',
 cols(p('PM and FM differ only in how the phase is made from the message. Write both phases, then differentiate them.')
      + step(1, r'\phi(t)=\begin{cases}k_p\,m(t),&\text{PM}\\[2pt]2\pi k_f\displaystyle\int_{-\infty}^{t}m(\tau)\,\mathrm{d}\tau,&\text{FM}\end{cases}', 'The only difference is the integral.', size=34, mt=4)
      + step(2, r'\frac{\mathrm{d}\phi(t)}{\mathrm{d}t}=\begin{cases}k_p\,\dfrac{\mathrm{d}m(t)}{\mathrm{d}t},&\text{PM}\\[4pt]2\pi k_f\,m(t),&\text{FM}\end{cases}', 'The derivative of a running integral is its integrand. The frequency of a PM wave follows the <b>slope</b> of the message.', size=34)
      + box('Two routes', '<p>FM of $m$ is PM of $\\int m$. PM of $m$ is FM of $m\'$.</p>', 'green', f=True),
      fig('link', 700, 600, 'A $\\pm1$ V square message and its integral (dashed triangle, scaled). PM with $k_p=\\pi/2$ rad/V jumps the phase by $\\pi$ rad at each edge. FM switches between two frequencies.'),
      '1fr', '700px', 44),
 aside='PS 4.1. Example: a triangle message into a phase modulator gives f_i - f_c = (k_p / 2 pi) m\'(t), a square wave.')

slide(S, 'One modulator builds the other',
 p('An FM modulator and a PM modulator differ by one block in front of them.')
 + fig('routes', 1500, 340, 'Top: FM of $m$ is PM of the integral of $m$. Bottom: PM of $m$ is FM of the derivative of $m$.')
 + cols(step(1, r'\text{PM with }k_p=2\pi k_f:\quad\phi(t)=2\pi k_f\int_{-\infty}^{t}m(\tau)\,\mathrm{d}\tau', 'Feed the integral of $m$ into the phase modulator. The result is the FM phase.', size=31, mt=6),
        step(2, r'\text{FM with }k_f=\frac{k_p}{2\pi}:\quad\phi(t)=k_p\int_{-\infty}^{t}m^{\prime}(\tau)\,\mathrm{d}\tau=k_p\,m(t)', 'Feed $m^{\\prime}$ into the frequency modulator. Take $m(-\\infty)=0$.', size=31, mt=6), gap=40, align='start'),
 aside='PS 4.1.')

slide(S, 'Deviation and the modulation index',
 cols(p('Two numbers say how far the angle moves. The <b>peak phase deviation</b> $\\Delta\\phi_{\\max}$ is the largest $|\\phi(t)|$ in PM. The <b>peak frequency deviation</b> $\\Delta f_{\\max}$ is the largest $|f_i(t)-f_c|$ in FM.')
      + eq(r'\Delta\phi_{\max}=k_p\max|m(t)|,\qquad\Delta f_{\max}=k_f\max|m(t)|', 'each rule multiplies $m(t)$ by a constant', size=36)
      + p('A <b>modulation index</b> measures the deviation against a reference. In FM the reference is how fast the message changes: its bandwidth $W$.', 'tx sm')
      + eq(r'\beta_p=\Delta\phi_{\max},\qquad\beta_f=\frac{\Delta f_{\max}}{W}', 'both indices have no unit', size=38)
      + err('Use $\\max|m(t)|$, not the largest positive value. A message that reaches $3$ V and $-5$ V has $\\max|m(t)|=5$ V.'),
      fig('dev', 700, 420, 'The instantaneous frequency of a $100$ kHz carrier under a $1$ kHz tone with $\\Delta f_{\\max}=4$ kHz. Amber: how far it swings.')
      + box('Example', '<p>FM with $k_f=4$ kHz/V, a message of peak $2$ V and $W=2$ kHz: $\\Delta f_{\\max}=4\\times2=8$ kHz, so $\\beta_f=8/2=\\R{4}$.</p>', f=True, style='margin-top:18px'),
      '1fr', '700px', 44),
 aside='PS 4.1.')

slide(S, 'A tone in PM and FM (1/2)',
 p('A single tone $m(t)=a\\cos(2\\pi f_mt)$ shows how the two schemes differ. Put the tone into each phase rule in turn.')
 + step(1, r'\text{PM:}\quad\phi(t)=k_p\,m(t)=k_pa\cos(2\pi f_mt)', 'Substitute the tone into the PM rule.', size=40, mt=8)
 + step(2, r'\text{FM:}\quad\phi(t)=2\pi k_f\int^{t}a\cos(2\pi f_m\tau)\,\mathrm{d}\tau', 'Substitute into the FM rule. Take the antiderivative with no constant: a constant only turns the carrier by a fixed angle.', size=40)
 + step(3, r'\phi(t)=2\pi k_fa\,\frac{\sin(2\pi f_mt)}{2\pi f_m}=\frac{k_fa}{f_m}\,\sin(2\pi f_mt)', 'The antiderivative of $\\cos(2\\pi f_m\\tau)$ is $\\sin(2\\pi f_m\\tau)/(2\\pi f_m)$. The factors $2\\pi$ cancel.', size=40)
 + step(4, r'\beta_p=k_pa,\qquad\beta_f=\frac{k_fa}{f_m}', 'Each phase is a sinusoid at $f_m$; its peak is the index. In FM, $\\Delta f_{\\max}=k_fa$ and $W=f_m$, so $k_fa/f_m=\\Delta f_{\\max}/W$.', size=40),
 aside='PS 4.1.')

slide(S, 'A tone in PM and FM (2/2)',
 cols(eq(r's(t)=\begin{cases}A_c\cos\big(2\pi f_ct+\beta_p\cos(2\pi f_mt)\big),&\text{PM}\\[2pt]A_c\cos\big(2\pi f_ct+\beta_f\sin(2\pi f_mt)\big),&\text{FM}\end{cases}', 'with equal indices the two phases differ only in a cosine or a sine: a quarter message period of delay', size=34)
      + box('The tone frequency', '<p>Doubling $f_m$ leaves $\\beta_p$ unchanged and halves $\\beta_f$. In FM a faster tone has less time to push the phase before it turns back.</p>', 'green')
      + err('Do not write $\\beta_f=k_fa$. The FM index divides the frequency swing by $f_m$; $k_fa$ is $\\Delta f_{\\max}$ in hertz.'),
      fig('tone', 640, 330, 'A $1$ V tone at $1$ kHz; its PM phase ($k_p=2$ rad/V, solid) and FM phase ($k_f=2$ kHz/V, dashed, a quarter period late).')
      + fig('tone2', 640, 210, 'The same two phases for a $2$ kHz tone. The PM peak stays $2$ rad; the FM peak falls to $k_fa/f_m=1$ rad.', style='margin-top:8px'),
      '1fr', '640px', 44, 'start'),
 aside='PS 4.1. Example: k_f = 2 kHz/V and a 1 V tone at 1 kHz give a phase peak of 2 rad.')

EX1 = 'A message $m(t)=\\cos(6000\\pi t)+4\\sin(3000\\pi t)$ V frequency-modulates a carrier of amplitude $50$ V at $f_c=2$ MHz, with $\\beta=2$.'
Q1 = [('(a)', 'Find the message bandwidth $W$ and $\\max|m(t)|$.'), ('(b)', 'Find $k_f$, $f_i(t)$ and $\\Delta f_{\\max}$.'), ('(c)', 'Write $s(t)$.')]
example(S, 'Example 3.1: an FM wave from two tones (1/3)', 'Example 3.1 · part 1 of 3', 'EXAMPLE 3.1', EX1, Q1, [0],
 sol('SOLUTION (a)')
 + step(1, r'\frac{6000\pi}{2\pi}=3000\ \text{Hz},\qquad\frac{3000\pi}{2\pi}=1500\ \text{Hz}\ \Rightarrow\ \R{W=3\ \text{kHz}}', 'Each tone frequency is its angular rate over $2\\pi$. The higher tone sets $W$.', mt=0, size=32)
 + step(2, r'\begin{aligned}\cos(6000\pi t)&=1-2\sin^2(3000\pi t)\\m(t)&=1+4s-2s^2=g(s),\quad s=\sin(3000\pi t)\end{aligned}', 'Use $\\cos2x=1-2\\sin^2x$ with $x=3000\\pi t$. As $t$ runs, $s$ takes every value in $[-1,1]$.', size=32)
 + cols(step(3, r"\begin{aligned}g'(s)&=4-4s\ge0\\g(-1)&=-5,\ \ g(1)=3\\\max|m|&=\R{5\ \text{V}}\end{aligned}", 'The slope is never negative on $[-1,1]$, so the extremes are at the ends.', size=30),
        fig('exFmB', 600, 230, '$g(s)$ rises over $[-1,1]$.'), '1fr', '470px', 20),
 aside='Example 3.1, part 1.')

example(S, 'Example 3.1: an FM wave from two tones (2/3)', 'Example 3.1 · part 2 of 3', 'EXAMPLE 3.1', EX1, Q1, [1],
 sol('SOLUTION (b)')
 + step(4, r'k_f=\frac{\beta W}{\max|m(t)|}=\frac{2\times3000}{5}=\R{1200\ \text{Hz/V}}', 'Rearrange $\\beta=k_f\\max|m(t)|/W$ for $k_f$.', mt=0, size=34)
 + step(5, r'\begin{aligned}f_i(t)&=2\times10^6+1200\cos(6000\pi t)+4800\sin(3000\pi t)\ \text{Hz}\\\Delta f_{\max}&=k_f\max|m(t)|=1200\times5=\R{6\ \text{kHz}}\end{aligned}', 'Use the FM rule $f_i=f_c+k_fm(t)$, then the peak deviation.', size=30)
 + cols(err('Find $\\max|m(t)|$ from the extremes, not by adding the amplitudes $1+4$. The sum gives $5$ V here only because both tones reach their troughs together.'),
        fig('exFmC', 600, 230, '$f_i-f_c$ reaches $-6$ kHz, but only $+3.6$ kHz.'), '1fr', '470px', 20),
 aside='Example 3.1, part 2.')

example(S, 'Example 3.1: an FM wave from two tones (3/3)', 'Example 3.1 · part 3 of 3', 'EXAMPLE 3.1', EX1, Q1, [2],
 sol('SOLUTION (c)')
 + step(6, r'\begin{aligned}\phi(t)&=2\pi k_f\int^{t}m(\tau)\,\mathrm{d}\tau\\&=2\pi(1200)\Big[\frac{\sin(6000\pi t)}{6000\pi}-\frac{4\cos(3000\pi t)}{3000\pi}\Big]\\&=0.4\sin(6000\pi t)-3.2\cos(3000\pi t)\end{aligned}', 'The antiderivative of $\\cos(bt)$ is $\\sin(bt)/b$; that of $\\sin(bt)$ is $-\\cos(bt)/b$. Coefficients: $2400\\pi/6000\\pi=0.4$, $9600\\pi/3000\\pi=3.2$.', mt=0, size=31)
 + step(7, r's(t)=\R{50\cos\big(2\pi\cdot2\times10^6t+0.4\sin(6000\pi t)-3.2\cos(3000\pi t)\big)}', 'Put the phase into the FM wave.', size=30)
 + p('<b>Check.</b> $\\phi\'(t)/2\\pi=1200[\\cos(6000\\pi t)+4\\sin(3000\\pi t)]=k_fm(t)$, and $\\Delta f_{\\max}/W=6/3=2=\\beta$.', 'tx sm', style='margin-top:12px'),
 aside='Example 3.1, part 3.')

slide(S, 'Narrowband angle modulation',
 cols(p('When the phase stays small, an angle-modulated wave looks like AM. First expand the cosine of the sum.')
      + step(1, r's(t)=A_c\cos(2\pi f_ct)\cos\phi(t)-A_c\sin(2\pi f_ct)\sin\phi(t)', 'Use $\\cos(x+y)=\\cos x\\cos y-\\sin x\\sin y$ with $x=2\\pi f_ct$, $y=\\phi(t)$.', size=32, mt=4)
      + step(2, r's(t)\approx A_c\cos(2\pi f_ct)-A_c\,\phi(t)\sin(2\pi f_ct),\qquad|\phi(t)|\ll1', 'Near zero, $\\cos\\phi\\approx1$ and $\\sin\\phi\\approx\\phi$: the first terms of their power series. This is <b>narrowband</b> angle modulation.', size=32)
      + box('Like AM', '<p>A carrier plus a DSB-SC wave, as in conventional AM, but on a sine, not a cosine. Its bandwidth is about twice that of $\\phi(t)$. For narrowband PM of a message with bandwidth $W$, $s(t)$ occupies $2W$; so does narrowband FM of a message with no DC term.</p>', 'green', f=True),
      fig('phAM', 700, 280, 'Conventional AM: the two sideband phasors (cyan) add along the carrier (violet), so the length of the sum changes.')
      + fig('phNB', 700, 280, 'Narrowband angle modulation: the sideband phasors add at right angles to the carrier, so the length barely changes.', style='margin-top:10px'),
      '1fr', '700px', 44),
 aside='PS 4.1.')

slide(S, 'The narrowband modulator',
 cols(p('The narrowband form can be built directly from a carrier, one product modulator and one adder.')
      + step(1, r's(t)\approx A_c\cos(2\pi f_ct)-\phi(t)\,A_c\sin(2\pi f_ct)', 'A carrier minus a product of the phase and a carrier shifted by $90^\\circ$.', size=32, mt=6)
      + step(2, r'\text{PM:}\ \phi=k_p\,m(t)\qquad\text{FM:}\ \phi=2\pi k_f\int_{-\infty}^{t}m(\tau)\,\mathrm{d}\tau', 'For FM, put an integrator in front of the same circuit.', size=30)
      + box('Where it is used', '<p>This circuit holds only while $|\\phi|\\ll1$. Indirect FM starts with it and then multiplies the small phase (Section 3.4).</p>', 'green', f=True),
      fig('nbMod', 760, 440, 'Narrowband FM modulator. Without the integrator it is a narrowband phase modulator.'),
      '1fr', '760px', 40),
 aside='PS 4.1 and PS 4.3.')

slide(S, 'Narrowband FM and AM for one tone',
 p('Send the tone $\\cos(2\\pi f_mt)$ both ways: AM with index $a$, and narrowband FM with index $\\beta$.', 'tx sm')
 + step(1, r's_{AM}(t)=A_c\cos(2\pi f_ct)+\frac{aA_c}{2}\Big[\cos\big(2\pi(f_c+f_m)t\big)+\cos\big(2\pi(f_c-f_m)t\big)\Big]', 'Conventional AM: both sidebands have the same sign.', f=False, size=30, mt=2)
 + step(2, r's_{FM}(t)\approx A_c\cos(2\pi f_ct)+\frac{\beta A_c}{2}\Big[\cos\big(2\pi(f_c+f_m)t\big)-\cos\big(2\pi(f_c-f_m)t\big)\Big]', 'Narrowband FM: the lower sideband is turned by $180^\\circ$. Both waves occupy $2f_m$.', size=30, mt=6)
 + cols(fig('cmpAM', 700, 215, 'AM, $a=0.2$. The carrier line, $A_c$, is cut off.'), fig('cmpFM', 700, 215, 'Narrowband FM, $\\beta=0.2$: the lower sideband is negative.'), gap=40)
 + box('Example', '<p>$A_c=12$ V and $a=\\beta=0.2$: both have lines of $12$ V and $1.2$ V in size. AM has $+1.2$ and $+1.2$; FM has $+1.2$ above and $\\R{-1.2}$ V below. Each three-line power is $72+1.44=\\R{73.44}$ W.</p>', f=True, style='margin-top:10px'),
 aside='PS 4.1. The three-line power of the FM approximation is slightly above A_c^2/2, because cos(phi) was set to 1.')

EX2 = '$s(t)=20\\cos\\big(2\\pi f_ct+0.5\\sin(1500\\pi t)\\cos(1500\\pi t)\\big)$ with $f_c=500$ kHz, read as FM.'
Q2 = [('(a)', 'Find the power and $\\Delta f_{\\max}$.'), ('(b)', 'Decide the type of modulation and find the line spectrum.')]
example(S, 'Example 3.2: a narrowband wave (1/2)', 'Example 3.2 · part 1 of 2', 'EXAMPLE 3.2', EX2, Q2, [0],
 sol('SOLUTION (a)')
 + step(1, r'P=\frac{20^2}{2}=\R{200\ \text{W}}', 'The amplitude is $20$ whatever the phase.', mt=0, size=34)
 + step(2, r'0.5\sin x\cos x=0.25\sin2x\ \Rightarrow\ \phi(t)=0.25\sin(3000\pi t)', 'Use $\\sin2x=2\\sin x\\cos x$ with $x=1500\\pi t$. So $f_m=1.5$ kHz and $\\beta=0.25$.', size=34)
 + step(3, r'\begin{aligned}f_i(t)-f_c&=\frac{1}{2\pi}\,\frac{\mathrm{d}\phi}{\mathrm{d}t}=\frac{0.25\times3000\pi}{2\pi}\cos(3000\pi t)\\&=375\cos(3000\pi t)\ \text{Hz}\ \Rightarrow\ \R{\Delta f_{\max}=375\ \text{Hz}}=\beta f_m\end{aligned}', 'Differentiate the phase and divide by $2\\pi$.', size=29)
 + fig('exNbA', 600, 250, 'The phase never leaves $\\pm0.25$ rad, so the small-angle form applies.', style='margin-top:6px'),
 aside='Example 3.2, part 1.')

example(S, 'Example 3.2: a narrowband wave (2/2)', 'Example 3.2 · part 2 of 2', 'EXAMPLE 3.2', EX2, Q2, [1],
 sol('SOLUTION (b)')
 + step(4, r's(t)\approx20\cos(2\pi f_ct)-20(0.25)\sin(3000\pi t)\sin(2\pi f_ct)', 'Since $\\beta=0.25\\ll1$, the wave is narrowband FM. Use the small-angle form.', mt=0, size=32)
 + step(5, r'\begin{aligned}-5\sin a\sin b&=-2.5\cos(a-b)+2.5\cos(a+b)\\s(t)&\approx20\cos(2\pi f_ct)+2.5\cos\big(2\pi(f_c+f_m)t\big)-2.5\cos\big(2\pi(f_c-f_m)t\big)\end{aligned}', 'Use $\\sin a\\sin b=\\tfrac12[\\cos(a-b)-\\cos(a+b)]$ with $a=2\\pi f_ct$, $b=3000\\pi t$.', size=28)
 + cols(p('Lines: $\\R{20}$, $\\R{2.5}$ and $\\R{-2.5}$ at $500$, $501.5$, $498.5$ kHz. <b>Check:</b> $200+2(2.5^2/2)=206.25$ W, $3\\,\\%$ high, mostly because $\\cos\\phi\\approx1$ keeps the full carrier; its exact amplitude is $19.69$ V.', 'tx sm')
        + err('Give the lower sideband a minus sign: $-\\sin a\\sin b=-\\tfrac12\\cos(a-b)+\\tfrac12\\cos(a+b)$.'),
        fig('exNbB', 600, 250, 'The three cosine amplitudes near $f_c$.'), '1fr', '400px', 20),
 aside='Example 3.2, part 2.')

example(S, 'Deviation constant from a measured swing', 'Extra example', 'EXTRA EXAMPLE',
 'An FM transmitter swings between $99.95$ and $100.05$ MHz when a tone of amplitude $2.5$ V at $10$ kHz drives it.',
 [('(a)', 'Find $\\Delta f_{\\max}$, $k_f$ and $\\beta_f$.'), ('(b)', 'Find the $k_p$ of a PM transmitter with the same peak phase for this tone.'), ('(c)', 'The tone moves to $20$ kHz. Find both indices.')], [0, 1, 2],
 sol('SOLUTION')
 + step(1, r'\Delta f_{\max}=\frac{100.05-99.95}{2}\ \text{MHz}=\R{50\ \text{kHz}}', 'The swing is symmetric about $f_c=100$ MHz.', mt=0, size=30)
 + step(2, r'k_f=\frac{\Delta f_{\max}}{a}=\frac{50}{2.5}=\R{20\ \text{kHz/V}},\qquad\beta_f=\frac{50}{10}=\R{5}', 'Use $\\Delta f_{\\max}=k_fa$ and $\\beta_f=\\Delta f_{\\max}/f_m$.', size=30)
 + step(3, r'k_pa=\beta_f=5\ \Rightarrow\ k_p=\frac{5}{2.5}=\R{2\ \text{rad/V}}', 'The peak phase of the FM wave is $\\beta_f$; in PM it is $k_pa$.', size=32)
 + step(4, r'\beta_f=\frac{50}{20}=\R{2.5},\qquad\beta_p=k_pa=\R{5}', 'At $20$ kHz the FM index halves; the PM index does not depend on $f_m$.', size=32)
 + err('Do not halve $\\Delta f_{\\max}$ when $f_m$ doubles. Only the index $k_fa/f_m$ halves.'),
 aside='Extra example, new numbers.')

example(S, 'PM of a triangle message', 'Extra example', 'EXTRA EXAMPLE',
 'A triangle message swings between $-2$ and $2$ V with period $2$ ms: it rises for $1$ ms and falls for $1$ ms. It phase-modulates a carrier with $k_p=0.5$ rad/V.',
 [('(a)', 'Find the peak phase deviation.'), ('(b)', 'Find $f_i(t)-f_c$ and its peak.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\Delta\phi_{\max}=k_p\max|m(t)|=0.5\times2=\R{1\ \text{rad}}', 'PM: the phase is the message times $k_p$.', mt=0, size=34)
 + step(2, r'\frac{\mathrm{d}m}{\mathrm{d}t}=\pm\frac{4\ \text{V}}{1\ \text{ms}}=\pm4000\ \text{V/s}', 'The message rises by $4$ V in $1$ ms, then falls by $4$ V.', size=34)
 + step(3, r'f_i(t)-f_c=\frac{k_p}{2\pi}\,\frac{\mathrm{d}m}{\mathrm{d}t}=\pm\frac{0.5\times4000}{2\pi}=\R{\pm318.3\ \text{Hz}}', 'PM moves the frequency with the slope of the message: $f_i(t)$ is a square wave.', size=34)
 + err('Do not read the frequency from the message value in PM. Here $f_i-f_c$ stays at $+318.3$ Hz along the whole rise and jumps to $-318.3$ Hz at the peak, where the slope turns.'),
 aside='Extra example, new numbers.')

example(S, 'Lines of a narrowband FM tone', 'Extra example', 'EXTRA EXAMPLE',
 'A tone $2\\cos(2\\pi\\,2500\\,t)$ V frequency-modulates $8\\cos(2\\pi f_ct)$ with $k_f=150$ Hz/V.',
 [('(a)', 'Find $\\beta$ and decide if the wave is narrowband.'), ('(b)', 'Find the three lines and the bandwidth.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\beta=\frac{k_fa}{f_m}=\frac{150\times2}{2500}=\R{0.12}\ll1', 'The tone index. The phase is $0.12\\sin(2\\pi\\,2500\\,t)$, so the small-angle form applies.', mt=0, size=34)
 + step(2, r's(t)\approx8\cos(2\pi f_ct)-8(0.12)\sin(2\pi\,2500\,t)\sin(2\pi f_ct)', 'Narrowband form with $\\phi(t)=0.12\\sin(2\\pi\\,2500\\,t)$.', size=32)
 + step(3, r's(t)\approx8\cos(2\pi f_ct)+0.48\cos\big(2\pi(f_c+2500)t\big)-0.48\cos\big(2\pi(f_c-2500)t\big)', 'Product to sum: each sideband has amplitude $A_c\\beta/2=8(0.12)/2=0.48$ V.', size=28)
 + p('Lines: $\\R{8}$ V at $f_c$ and $\\R{\\pm0.48}$ V at $f_c\\pm2.5$ kHz, so $B_T=2f_m=\\R{5\\ \\text{kHz}}$.', 'tx sm', style='margin-top:10px')
 + err('Do not give both sidebands the same sign. The lower sideband of narrowband FM is negative; in AM both are positive.'),
 aside='Extra example, new numbers.')

tryit(S, 'Try it: FM and PM',
 '<p><b>Shows:</b> the wave, its phase $\\phi(t)$ and its instantaneous frequency $f_i(t)$.</p><p><b>Change:</b> the message (one tone, two tones, a triangle), PM or FM, and the deviation constant.</p><p><b>Predict, then check:</b> for a triangle message, PM gives a square-wave $f_i(t)$ and FM gives a triangle.</p>',
 [('Instantaneous frequency', 'Example 3.1 by a running sum, then differentiated', '$\\max|m|=5$ V; peak deviation $6000$ Hz; $\\beta=2$'),
  ('PM and FM indices of a tone', '$1$ V tone, $k_p=2$ rad/V, $k_f=2$ kHz/V', '$\\beta_p=2$ at every $f_m$; $\\beta_f=4$, $2$, $1$, $0.5$ at $0.5$, $1$, $2$, $4$ kHz'),
  ('How good is the narrowband form?', 'Example 3.2 and its three cosines', 'powers $200$ and $206.25$ W; line at $f_c+f_m$: $2.4805$ exact, $2.5$ approximate')],
 aside='Laboratory and code page of Section 3.1 on the course site.')
