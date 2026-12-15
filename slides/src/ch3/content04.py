# Section 3.4: modulators and demodulators
part(4)
S = '3.4 · Modulators and demodulators'
opener('3.4', 'Modulators and demodulators', 'Direct FM with a VCO, indirect FM with a multiplier, the discriminator and the phase-locked loop.', ['PS 4.3'])

slide(S, 'Direct FM: the varactor VCO',
 cols(p('An angle modulator creates frequencies the message does not hold, so it cannot be a linear time-invariant system.', 'tx sm')
      + p('A <b>voltage-controlled oscillator</b> (VCO) makes FM directly. A <b>varactor</b> diode tunes it: $C(t)=C_0+k_0m(t)$.')
      + step(1, r'f_i(t)=\frac{1}{2\pi\sqrt{L_0\big(C_0+k_0m(t)\big)}}=\frac{f_c}{\sqrt{1+\epsilon(t)}},\qquad\epsilon(t)=\frac{k_0}{C_0}m(t)', 'An $LC$ circuit oscillates at $1/(2\\pi\\sqrt{LC})$. Factor $C_0$ out of the root; $f_c=1/(2\\pi\\sqrt{L_0C_0})$.', size=27, mt=4)
      + step(2, r'\frac{1}{\sqrt{1+\epsilon}}\approx1-\frac{\epsilon}{2}\ \Rightarrow\ f_i(t)\approx f_c-\frac{f_ck_0}{2C_0}\,m(t)', 'For $|\\epsilon|\\ll1$ keep two terms of $(1+\\epsilon)^{-1/2}$. This is FM with $k_f=-f_ck_0/(2C_0)$: more capacitance, lower frequency.', size=27),
      fig('vco', 700, 370, 'A VCO with $f_c=10$ MHz, $C_0=100$ pF, $k_0=0.5$ pF/V: the exact $f_i-f_c$ and its straight line (dashed). Inside $|m|\\le2$ V (shaded) they agree to within $0.4$ kHz.')
      + box('Example', '<p>$|m|\\le2$ V: $\\Delta f_{\\max}\\approx10^7(0.5)(2)/200=\\R{50}$ kHz. At $m=40$ V the line gives $-1000$ kHz, the exact form $f_c(1/\\sqrt{1.2}-1)=-871$ kHz.</p>', f=True, style='margin-top:10px'),
      '1fr', '700px', 44),
 aside='PS 4.3.')

slide(S, 'Indirect FM: narrowband, then multiply',
 cols(p('The <b>indirect</b> method starts from a crystal-steady narrowband stage that makes a small phase; a multiplier scales it, and a mixer sets the carrier.')
      + step(1, r's_n(t)=A_c\cos\big(2\pi f_ct+\phi(t)\big),\qquad|\phi(t)|\ll1', 'Narrowband stage: a carrier minus a small quadrature term, as in Section 3.1.', size=29, mt=4)
      + step(2, r'y(t)=A_c\cos\big(2\pi nf_ct+n\phi(t)\big)', 'A <b>frequency multiplier</b>: a nonlinearity makes harmonics of the whole angle; a bandpass filter at $nf_c$ keeps the $n$th. $\\Delta f$ and $\\beta$ grow by $n$.', size=29)
      + step(3, r's(t)=A_c\cos\big(2\pi(nf_c-f_{LO})t+n\phi(t)\big)', 'A <b>mixer</b>: multiply by $2\\cos(2\\pi f_{LO}t)$, use $2\\cos a\\cos b=\\cos(a-b)+\\cos(a+b)$ and keep the difference. The carrier moves; $n\\phi(t)$ does not change.', size=29),
      fig('indirect', 760, 420, 'Indirect FM. The multiplier scales the phase by $n$; the mixer moves the band to the wanted carrier.')
      + box('Example', '<p>A narrowband stage with $\\Delta f=20$ Hz must reach $80$ kHz: $n=80\\,000/20=\\R{4000}$. The mixer cannot help: it does not change $\\Delta f$.</p>', f=True, style='margin-top:10px'),
      '1fr', '760px', 40),
 aside='PS 4.3. The multiplier for a general n is stated; Example 3.7 works n = 2.')

EX6 = 'A narrowband FM stage at $f_{c1}=100$ kHz has $\\Delta f_1=25$ Hz. The transmitter must reach $f_c=96$ MHz with $\\Delta f=75$ kHz, for audio from $50$ Hz to $15$ kHz. A down-converting mixer follows the multiplier.'
Q6 = [('(a)', 'Find $n$, the carrier after the multiplier, and $f_{LO}$.'), ('(b)', 'Find the index of the audio tones before and after the multiplier.')]
example(S, 'Example 3.6: an Armstrong transmitter (1/2)', 'Example 3.6 · part 1 of 2', 'EXAMPLE 3.6', EX6, Q6, [0],
 sol('SOLUTION (a)')
 + step(1, r'n=\frac{\Delta f}{\Delta f_1}=\frac{75\,000}{25}=\R{3000}', 'Only the multiplier changes the deviation.', mt=0, size=31)
 + step(2, r'nf_{c1}=3000\times100\ \text{kHz}=\R{300\ \text{MHz}}', 'The carrier is multiplied too, far from $96$ MHz.', size=31)
 + step(3, r'nf_{c1}-f_{LO}=96\ \text{MHz}\ \Rightarrow\ f_{LO}=300-96=\R{204\ \text{MHz}}', 'The mixer keeps the difference; its filter removes the sum at $300+204=504$ MHz.', size=32)
 + fig('armA', 760, 205, 'The chain with its numbers. The multiplier sets the deviation; the mixer sets the carrier.', style='--keep:1;margin-top:8px'),
 aside='Example 3.6, part 1.')

example(S, 'Example 3.6: an Armstrong transmitter (2/2)', 'Example 3.6 · part 2 of 2', 'EXAMPLE 3.6', EX6, Q6, [1],
 sol('SOLUTION (b)')
 + step(4, r'\beta_1=\frac{25}{50}=\R{0.5}\ \text{at }50\ \text{Hz},\qquad\beta_1=\frac{25}{15\,000}=\R{0.0017}\ \text{at }15\ \text{kHz}', 'The lowest tone has the largest index: the worst case.', mt=0, size=28)
 + step(5, r'\beta=n\beta_1=3000\times0.5=\R{1500}\ \text{at }50\ \text{Hz},\qquad\beta=\frac{75}{15}=\R{5}\ \text{at }15\ \text{kHz}', 'The multiplier multiplies every index by $n$.', size=27)
 + fig('armB2', 940, 190, 'The index of each audio tone before (left) and after (right) the multiplier, on log axes.', style='--keep:1;margin-top:2px')
 + err('Keep $\\Delta f=75$ kHz through the mixer: it keeps $n\\phi(t)$.'),
 aside='Example 3.6, part 2. Output: Delta f = 75 kHz and B_c = 2(75 + 15) = 180 kHz. Check: 3000 x 25 Hz = 75 kHz; 300 - 204 = 96 MHz.')

EX7 = 'The wave $s(t)=4\\cos\\big(2\\pi(1.5\\times10^6)t+1.5\\sin(2\\pi\\,5000\\,t)\\big)$ enters the square law $y(t)=2s^2(t)$. An ideal bandpass filter at $3.01$ MHz, $6$ kHz wide, gives $z(t)$.'
Q7 = [('(a)', 'Find $y(t)$ and its bandwidth.'), ('(b)', 'Find $z(t)$ and its bandwidth.')]
example(S, 'Example 3.7: a square-law doubler (1/2)', 'Example 3.7 · part 1 of 2', 'EXAMPLE 3.7', EX7, Q7, [0],
 sol('SOLUTION (a)')
 + step(1, r'y(t)=2\cdot16\cos^2\theta(t)=16+16\cos2\theta(t)', 'Write $s=4\\cos\\theta(t)$; use $\\cos^2\\theta=\\tfrac12(1+\\cos2\\theta)$.', mt=0, size=30)
 + step(2, r'y(t)=16+16\cos\big(2\pi(3\times10^6)t+3\sin(2\pi\,5000\,t)\big)', 'Doubling $\\theta$ doubles the carrier and the index: DC $16$ V plus FM at $3$ MHz, $\\beta=3$.', size=29)
 + step(3, r'y(t)=16+16\sum_{n}J_n(3)\cos\big(2\pi(3\times10^6+5000n)t\big),\quad B_c=2(3+1)(5)=\R{40\ \text{kHz}}', 'Lines $5$ kHz apart of height $16|J_n(3)|$ (signs as $J_n$): $4.16$, $5.42$, $7.78$, $4.95$, $2.11$ V for $n=0$ to $4$.', size=25)
 + fig('dblSY', 940, 230, 'The lines of $s(t)$ about $1.5$ MHz (left) and of $y(t)$, $16J_n(3)$, about $3$ MHz (right).', style='--keep:1;margin-top:2px'),
 aside='Example 3.7, part 1. The FM part has lines without end; Carson gives the useful band.')

example(S, 'Example 3.7: a square-law doubler (2/2)', 'Example 3.7 · part 2 of 2', 'EXAMPLE 3.7', EX7, Q7, [1],
 sol('SOLUTION (b)')
 + step(4, r'3.01\ \text{MHz}=3\ \text{MHz}+2(5\ \text{kHz})\ \Rightarrow\ z(t)=16J_2(3)\cos\big(2\pi(3.01\times10^6)t\big)', 'The filter passes $3.007$ to $3.013$ MHz: only the line $n=2$. Its neighbours at $3.005$ and $3.015$ MHz lie outside.', mt=0, size=29)
 + step(5, r'z(t)=\R{7.78\cos\big(2\pi(3.01\times10^6)t\big)},\qquad B_z=\R{0}', 'One sinusoid, so its bandwidth is zero.', size=32)
 + step(6, r'\frac{16^2}{2}J_2^2(3)=128(0.2363)=\R{30.2\ \text{W}}=\frac{7.777^2}{2}', 'Check: the FM part has $128$ W; the filter keeps the share $J_2^2(3)$.', size=32)
 + cols(err('Do not expect the message in $z(t)$. The filter reaches only $3$ kHz each side, less than the $5$ kHz spacing, so it keeps one line.'),
        fig('dblB', 600, 250, 'Only the line $n=2$ falls inside the filter.'), '1fr', '440px', 20),
 aside='Example 3.7, part 2.')

slide(S, 'FM to AM: the discriminator',
 cols(p('A <b>discriminator</b> recovers the message from the frequency. Its filter gain rises in a straight line across the FM band.')
      + step(1, r'|H(f)|=V_0+k(f-f_c),\qquad|f-f_c|<\frac{B_c}{2}', 'A slowly changing $f_i$ meets the gain $|H(f_i(t))|$.', size=32, mt=4)
      + step(2, r'|H(f_i(t))|=V_0+k\big(f_i(t)-f_c\big)=V_0+kk_fm(t)', 'Put in $f_i-f_c=k_fm(t)$. The output is AM; with $V_0\\ge k\\,\\Delta f_{\\max}$ an envelope detector and a DC block give $A_ckk_fm(t)$ for a zero-mean $m(t)$.', size=32)
      + step(3, r'\frac{\mathrm{d}u}{\mathrm{d}t}=-A_c\,\theta^{\prime}(t)\sin\theta(t)=-2\pi A_c\big(f_c+k_fm(t)\big)\sin\theta(t)', 'A differentiator, $|H(f)|=2\\pi|f|$, is such a line for $f>0$. Use the chain rule on $A_c\\cos\\theta(t)$.', size=31),
      fig('disc', 700, 390, 'Top: a straight-line $|H(f)|$ across the swing of $f_i$. Bottom: a differentiator output over $4$ ms; its envelope over $2\\pi A_cf_c$ (green) is $f_i/f_c$.')
      + box('Example', '<p>A differentiator, $f_c=100$ kHz, $\\Delta f_{\\max}=25$ kHz: the envelope ratio is $(100+25)/(100-25)=\\R{5/3}$.</p>', f=True, style='margin-top:10px'),
      '1fr', '700px', 44),
 aside='PS 4.3. The quasi-static view, a slowly changing f_i meeting |H(f_i)|, is stated.')

slide(S, 'The balanced discriminator',
 cols(p('A tuned circuit is straight over only a small part of its band. The <b>balanced discriminator</b> takes the difference of two tuned circuits, one above $f_c$ and one below.')
      + step(1, r'|H_1(f)|=\frac{1}{\sqrt{1+\big((f-f_1)/b\big)^2}}', 'One tuned circuit: centre $f_1$, half-bandwidth $b$. Its slope changes quickly.', size=34, mt=4)
      + step(2, r'\begin{aligned}D(f_c-x)&=h(-x-d)-h(-x+d)\\&=h(x+d)-h(x-d)=-D(f_c+x)\end{aligned}', 'Tune to $f_{1,2}=f_c\\pm d$; write $h(y)=1/\\sqrt{1+(y/b)^2}$, which is even. So $D=|H_1|-|H_2|$ is odd about $f_c$: no $x^2$ term, first bend of order $x^3$.', size=34)
      + box('Example', '<p>An unmodulated carrier: at $f_c$ both circuits are $1.5b$ from their peaks, so $|H_1|=|H_2|$ and the output is $0$. No DC block is needed.</p>', f=True),
      fig('balanced', 700, 400, 'Two tuned circuits at $f_c\\pm1.5b$. Their difference (green) stays within $5\\,\\%$ of a straight line over $|f-f_c|\\le1.35b$ (shaded).')
      + box('Noise in the band', '<p>Both discriminators pass the whole Carson band and the noise in it. Chapter 5 measures that cost.</p>', 'green', f=True, style='margin-top:10px'),
      '1fr', '700px', 44),
 aside='PS 4.3.')

slide(S, 'The phase-locked loop (1/4)',
 cols(fig('pll', 760, 340, 'A phase comparator, a loop filter and a VCO in a loop. The loop pulls the VCO until its phase follows the input phase.'),
      p('A <b>phase-locked loop</b> (PLL) demodulates FM by making a VCO copy the phase of the input.')
      + step(1, r'f_v(t)=f_c+k_v\,v(t),\qquad\phi_v(t)=2\pi k_v\int_0^tv(\tau)\,\mathrm{d}\tau', 'The VCO is an FM modulator driven by the control voltage $v(t)$; $k_v$ is in Hz/V. With $v=0$ it runs at $f_c$.', size=34, mt=4)
      + box('Example', '<p>A VCO with $k_v=10$ kHz/V sits at $f_c+25$ kHz when $v=25/10=\\R{2.5}$ V, since $f_v-f_c=k_vv$.</p>', f=True),
      '760px', '1fr', 48),
 aside='PS 4.3.')

slide(S, 'The phase-locked loop (2/4)',
 cols(fig('pll', 760, 340, 'The loop pulls the VCO until its phase follows the input phase.'),
      step(2, r'\begin{aligned}y_v(t)&=-A_v\sin\big(2\pi f_ct+\phi_v(t)\big)\\s\,y_v&=\tfrac12A_cA_v\big[\sin(\phi-\phi_v)-\sin(4\pi f_ct+\phi+\phi_v)\big]\\e(t)&=\tfrac12A_vA_c\sin\big(\phi(t)-\phi_v(t)\big)\end{aligned}', 'The comparator multiplies $u=A_c\\cos(2\\pi f_ct+\\phi)$ by $y_v$. Use $-\\cos a\\sin b=\\tfrac12[\\sin(a-b)-\\sin(a+b)]$; drop the term at $2f_c$.', size=32, mt=0)
      + step(3, r'\sin\phi_e(t)\approx\phi_e(t)=\phi(t)-\phi_v(t),\qquad|\phi_e|\ll1', 'The <b>phase error</b> $\\phi_e$ stays small when the loop tracks well. The loop is then linear: the <b>linearized PLL</b>.', size=34),
      '760px', '1fr', 48),
 aside='PS 4.3. Lock and capture are not treated.')

slide(S, 'The phase-locked loop (3/4)',
 cols(fig('pllLin', 760, 340, 'The linearized loop. The comparator becomes a subtraction; the VCO becomes an integrator with gain $2\\pi k_v$.')
      + box('Example', '<p>A constant loop filter $g=2$ V/rad with $k_v=10$ kHz/V: the <b>loop gain</b> $K=k_vg=10\\times2=\\R{20}$ kHz. It has the units of frequency.</p>', f=True, style='margin-top:16px'),
      step(4, r'\begin{aligned}\phi_e(t)&=\phi(t)-2\pi k_v\int_0^tv(\tau)\,\mathrm{d}\tau\\\frac{\mathrm{d}\phi_e}{\mathrm{d}t}+2\pi k_v\,v(t)&=\frac{\mathrm{d}\phi}{\mathrm{d}t}\end{aligned}', 'Substitute $\\phi_v$ from Step 1, then differentiate. The loop filter gives $v=g*\\phi_e$, with the gain $\\tfrac12A_vA_c$ taken into $g$.', size=32, mt=0)
      + step(5, r'\begin{aligned}j2\pi f\,\Phi_e+2\pi k_vG\,\Phi_e&=j2\pi f\,\Phi\\\Phi_e&=\frac{\Phi(f)}{1+k_vG(f)/(jf)}\\V=G\,\Phi_e&=\frac{G(f)}{1+k_vG(f)/(jf)}\,\Phi(f)\end{aligned}', 'Transform: $\\mathrm{d}/\\mathrm{d}t\\leftrightarrow j2\\pi f$, $g*\\phi_e\\leftrightarrow G\\Phi_e$. Divide by $j2\\pi f$, then multiply by $G$.', size=32),
      '760px', '1fr', 48),
 aside='PS 4.3.')

slide(S, 'The phase-locked loop (4/4)',
 cols(step(6, r'\Big|\frac{k_vG(f)}{jf}\Big|\gg1:\quad V(f)\approx\frac{1}{2\pi k_v}\,j2\pi f\,\Phi(f)\ \Rightarrow\ \R{v(t)\approx\frac{1}{2\pi k_v}\frac{\mathrm{d}\phi}{\mathrm{d}t}=\frac{k_f}{k_v}m(t)}', 'Large loop gain over $|f|<W$: drop the $1$. For FM, $\\phi\'(t)=2\\pi k_fm(t)$.', size=26, mt=0)
      + step(7, r'G(f)=g:\quad V(f)=\frac{g\,jf}{jf+K}\,\Phi(f)=\frac{jf/k_v}{1+jf/K}\,\Phi(f),\quad K=k_vg', 'Multiply top and bottom by $jf$, then divide by $K$ using $g/K=1/k_v$: $(k_f/k_v)m(t)$ through a first-order lowpass with corner $K$.', size=26)
      + box('Two conditions', '<p>The loop follows $m(t)$ when $K\\gg W$. For a slow message $\\sin\\phi_e\\approx k_fm(t)/K$, so a small error also needs $\\Delta f_{\\max}\\ll K$. <b>Example:</b> $k_v=10$ kHz/V and $k_f=30$ kHz/V give $v=\\R{3m(t)}$.</p>', 'green', f=True),
      fig('pllOut20', 640, 270, 'The linearized loop. A $1$ kHz tone, $k_f/k_v=3$, $K=20$ kHz: the output follows $3m(t)$ (dashed).')
      + fig('pllOut1', 640, 270, '$K=1$ kHz $=W$: the output falls to $0.71$ of $3m(t)$ and lags by $45^\\circ$.', style='margin-top:6px'),
      '1fr', '640px', 40),
 aside='PS 4.3. The small-error linearisation and the large-loop-gain condition are stated.')

slide(S, 'The loop as a filter on the phase',
 cols(p('With a constant loop filter the VCO phase is the input phase passed through a lowpass filter. This is the <b>first-order PLL</b>.')
      + step(1, r'\Phi_v(f)=\Phi(f)-\Phi_e(f)', 'The phase error is $\\phi_e=\\phi-\\phi_v$.', f=False, size=34, mt=4)
      + step(2, r'\Phi_e(f)=\frac{\Phi(f)}{1+K/(jf)}=\frac{jf}{jf+K}\,\Phi(f)', 'The linearized loop with $G=g$ and $K=k_vg$.', size=32)
      + step(3, r'H_1(f)=\frac{\Phi_v(f)}{\Phi(f)}=1-\frac{jf}{jf+K}=\frac{K}{K+jf}', 'Subtract and take the common denominator.', size=32)
      + box('Example', '<p>$K=12$ kHz, $f=5$ kHz: $|H_1|=12/13=\\R{0.923}$, with a lag of $\\arctan(5/12)=\\R{22.6^\\circ}$.</p>', f=True),
      fig('pllH', 720, 380, 'The size of $H_1(f)$. A larger $K$ widens the loop, so $\\phi_v$ follows faster changes of $\\phi$.')
      + box('In practice', '<p>One number, $K$, sets both the bandwidth and the tracking error. So the first-order loop is seldom used; practical loops have a filter $G(f)$.</p>', 'green', f=True, style='margin-top:12px'),
      '1fr', '720px', 44),
 aside='PS 4.3.')

example(S, 'A varactor VCO design', 'Extra example', 'EXTRA EXAMPLE',
 'A VCO has $f_c=5$ MHz with $C_0=200$ pF. Its varactor gives $C=C_0+k_0m$ with $k_0=1$ pF/V, and $|m(t)|\\le3$ V.',
 [('(a)', 'Find $L_0$ and $k_f$.'), ('(b)', 'Find $\\Delta f_{\\max}$ from the straight line and the exact $f_i-f_c$ at $m=3$ V.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'L_0=\frac{1}{(2\pi f_c)^2C_0}=\frac{1}{(2\pi\cdot5\times10^6)^2(200\times10^{-12})}=\R{5.07\ \mu\text{H}}', 'Solve $f_c=1/(2\\pi\\sqrt{L_0C_0})$ for $L_0$.', mt=0, size=28)
 + step(2, r'k_f=-\frac{f_ck_0}{2C_0}=-\frac{5\times10^6\times1}{400}=\R{-12.5\ \text{kHz/V}}', 'The straight-line constant of the varactor VCO.', size=30)
 + step(3, r'\Delta f_{\max}=|k_f|\max|m|=12.5\times3=\R{37.5\ \text{kHz}}', 'Peak deviation from the line.', size=30)
 + step(4, r'f_c\Big(\frac{1}{\sqrt{1+3/200}}-1\Big)=5\times10^6(0.992583-1)=\R{-37.08\ \text{kHz}}', 'Exact form with $\\epsilon=k_0m/C_0=0.015$. The line is $0.42$ kHz off.', size=30)
 + err('Keep the sign of $k_f$: a positive $m$ lowers the frequency.'),
 aside='Extra example, new numbers.')

example(S, 'An indirect FM transmitter plan', 'Extra example', 'EXTRA EXAMPLE',
 'A narrowband stage at $120$ kHz has $\\Delta f_1=15$ Hz. The output must be at $91.5$ MHz with $\\Delta f=75$ kHz. Audio runs from $30$ Hz to $15$ kHz; a down-converting mixer follows the multiplier.',
 [('(a)', 'Find $n$ and the carrier after the multiplier.'), ('(b)', 'Find $f_{LO}$ and the worst index at the narrowband stage.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'n=\frac{75\,000}{15}=\R{5000}', 'Only the multiplier changes the deviation.', mt=0, size=34)
 + step(2, r'nf_{c1}=5000\times120\ \text{kHz}=\R{600\ \text{MHz}}', 'The multiplier scales the carrier by the same $n$.', size=34)
 + step(3, r'f_{LO}=600-91.5=\R{508.5\ \text{MHz}}', 'The mixer keeps the difference $nf_{c1}-f_{LO}$.', size=34)
 + step(4, r'\beta_1=\frac{15}{30}=\R{0.5}\ \text{at }30\ \text{Hz}', 'The lowest tone has the largest narrowband index.', size=34)
 + err('Do not take the worst index at $15$ kHz. There $\\beta_1=0.001$; the lowest audio tone sets the limit.'),
 aside='Extra example, new numbers.')

example(S, 'A PLL with a constant loop filter', 'Extra example', 'EXTRA EXAMPLE',
 'A PLL has $k_v=25$ kHz/V and a constant loop filter $g=0.8$ V/rad. It receives FM with $k_f=50$ kHz/V by the tone $m(t)=0.1\\cos(2\\pi\\,2000\\,t)$ V.',
 [('(a)', 'Find $K$ and the output $v(t)$ for a large loop gain.'), ('(b)', 'Find the lowpass factor at $2$ kHz, the output amplitude and the peak phase error.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'K=k_vg=25\times0.8=\R{20\ \text{kHz}},\qquad v(t)\approx\frac{k_f}{k_v}m(t)=\R{2m(t)}', 'Loop gain, then the large-gain output.', mt=0, size=32)
 + step(2, r'\Big|\frac{1}{1+jf/K}\Big|=\frac{1}{\sqrt{1+(2/20)^2}}=\R{0.995}', 'The first-order lowpass with corner $K$, at $f=2$ kHz. Output amplitude: $2(0.1)(0.995)=\\R{0.199}$ V.', size=32)
 + step(3, r'\Delta f_{\max}=k_f(0.1)=5\ \text{kHz},\qquad\phi_e\approx\frac{\Delta f_{\max}}{K}=\frac{5}{20}=\R{0.25\ \text{rad}}', 'For a slow message $\\sin\\phi_e\\approx k_fm/K$. $\\sin(0.25)$ is $1\\,\\%$ below $0.25$.', size=30)
 + err('Do not read $K$ in rad/s. $K=k_vg$ has Hz/V times V/rad: hertz per radian, compared with $W$ in hertz.'),
 aside='Extra example, new numbers.')

slide(S, 'Nonlinear devices and FM (1/2)',
 p('A cheap power amplifier is not linear. Model it with a cube law, and put an FM wave $s(t)=A_c\\cos\\theta(t)$ into it.', 'tx sm')
 + step(1, r'y(t)=a_1s(t)+a_2s^2(t)+a_3s^3(t)', 'The device has no memory: the output at $t$ depends on the input at $t$ only.', f=False, size=36, mt=2)
 + step(2, r'\cos^2\theta=\tfrac12(1+\cos2\theta),\qquad\cos^3\theta=\tfrac34\cos\theta+\tfrac14\cos3\theta', 'Two power-reduction identities.', size=34)
 + step(3, r'\begin{aligned}y(t)&=\tfrac12a_2A_c^2+\Big(a_1A_c+\tfrac34a_3A_c^3\Big)\cos\theta(t)\\&\quad+\tfrac12a_2A_c^2\cos2\theta(t)+\tfrac14a_3A_c^3\cos3\theta(t)\end{aligned}', 'Collect the terms by the multiple of $\\theta$: DC, the carrier band, and bands about $2f_c$ and $3f_c$.', size=34),
 aside='Nonlinear distortion of an FM wave.')

slide(S, 'Nonlinear devices and FM (2/2)',
 cols(p('A bandpass filter at $f_c$, as wide as Carson\'s band, keeps one term.')
      + step(4, r'v(t)=\Big(a_1A_c+\tfrac34a_3A_c^3\Big)\cos\theta(t)', 'Only the gain changed. The angle, and so the message, is untouched.', f=False, size=34, mt=4)
      + step(5, r'2f_c-(2\Delta f_{\max}+W)>f_c+\Delta f_{\max}+W\ \Leftarrow\ f_c>3\Delta f_{\max}+2W', 'The bands must not overlap. The $2f_c$ band has deviation $2\\Delta f_{\\max}$.', size=29)
      + box('Result', '<p>FM stands amplitude nonlinearity: satellite transmitters can run their amplifiers hard. It does not stand <b>phase</b> errors: phase noise of an oscillator adds to $\\phi(t)$ and reaches the output.</p>', 'green', f=True),
      fig('nonlin', 700, 420, 'The bands at the output of the cube law. The filter (dashed) keeps the band at $f_c$.'),
      '1fr', '700px', 44),
 aside='Nonlinear distortion of an FM wave.')

example(S, 'An FM wave through a cube law', 'Extra example', 'EXTRA EXAMPLE',
 'An FM wave with $A_c=2$ V, $f_c=2$ MHz, $\\Delta f_{\\max}=20$ kHz and $W=5$ kHz enters $y=10u+0.4u^2-0.2u^3$.',
 [('(a)', 'Find the output of a unity-gain bandpass filter at $f_c$, and its bandwidth.'), ('(b)', 'Find the term about $2f_c$ and its deviation.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'a_1A_c+\tfrac34a_3A_c^3=10(2)+\tfrac34(-0.2)(8)=20-1.2=\R{18.8\ \text{V}}', 'The amplitude of the term in $\\cos\\theta(t)$.', mt=0, size=30)
 + step(2, r'v(t)=18.8\cos\theta(t),\qquad B_c=2(20+5)=\R{50\ \text{kHz}}', 'The angle is unchanged, so the bandwidth is that of the input.', size=32)
 + step(3, r'\tfrac12a_2A_c^2\cos2\theta(t)=\R{0.8\cos2\theta(t)}\ \text{V},\qquad2\Delta f_{\max}=\R{40\ \text{kHz}}', 'Doubling the angle doubles the carrier and the deviation.', size=30)
 + step(4, r'3\Delta f_{\max}+2W=70\ \text{kHz}<f_c=2\ \text{MHz}', 'The bands are far apart, so the filter separates them.', size=32)
 + err('Do not say the cube term is removed by the filter. Three quarters of it, at $\\cos\\theta$, stay and here lower the gain.'),
 aside='Extra example, new numbers. cos^3 = (3/4) cos + (1/4) cos 3: three quarters of the cube term stay at the carrier.')

tryit(S, 'Try it: FM demodulators',
 '<p><b>Shows:</b> $k_fm(t)$ with the recovered message, and the phase error of the PLL or the differentiator output.</p><p><b>Change:</b> the demodulator (differentiator or PLL), $\\Delta f_{\\max}$ from $1$ to $20$ kHz, and the loop gain $K$ from $1$ to $40$ kHz.</p><p><b>Predict, then check:</b> with $K=20$ kHz and $\\Delta f_{\\max}=8$ kHz the PLL tracks; with $K=5$ kHz the phase error grows past $1$ rad and the loop slips.</p>',
 [('The varactor VCO', '$f_c=10$ MHz, $C_0=100$ pF, $m=\\pm2$ V', '$L_0=2.533\\ \\mu$H; exact $-49.63$ and $+50.38$ kHz against $\\mp50$ kHz'),
  ('A square-law doubler', 'Example 3.7 by the FFT', 'DC $16$ V; lines $4.16$, $5.42$, $7.78$ V; $z$: $7.78$ V, $30.24$ W'),
  ('Differentiator', '$f_c=100$ kHz, $\\Delta f=25$ kHz', 'envelope ratio $1.667$; recovered deviation $25$ kHz'),
  ('PLL that tracks, then slips', 'tone $1$ kHz, $\\Delta f=8$ kHz', '$K=20$: $|\\phi_e|\\le0.41$ rad, peak $7.99$ kHz; $K=5$: $7.90$ rad, $5.00$ kHz')],
 aside='Laboratory and code page of Section 3.4 on the course site.')
