# Section 4.5: FM radio broadcasting
part(5)
S = '4.5 · FM radio broadcasting'
opener('4.5', 'FM radio broadcasting', 'The broadcast band, the superheterodyne receiver, the limiter, and stereo that mono receivers can still play.', ['PS 4.4'])

slide(S, 'The FM broadcast band',
 cols(p('Broadcast FM uses $88$ to $108$ MHz, with carriers $200$ kHz apart. The peak deviation is fixed at $75$ kHz and the audio reaches $W=15$ kHz.')
      + step(1, r'\frac{108-88\ \text{MHz}}{200\ \text{kHz}}=\frac{20\,000}{200}=\R{100}\ \text{channels}', 'Divide the band by the channel spacing.', size=36, mt=4)
      + step(2, r'\beta=\frac{\Delta f_{\max}}{W}=\frac{75}{15}=5,\qquad B_c=2(75+15)=\R{180\ \text{kHz}}', 'Carson\'s rule gives the band of one station.', size=34)
      + box('Pre-emphasis', '<p>Transmitters lift the high audio frequencies before modulation; receivers lower them again. Chapter 6 shows why this reduces noise.</p>', 'green', f=True),
      fig('fmBand', 700, 420, 'Six neighbouring stations. Each $200$ kHz channel (amber, dashed) holds a Carson band of $180$ kHz (cyan).')
      + box('Example', '<p>A $200$ kHz channel with a $180$ kHz Carson band leaves $200-180=20$ kHz: $\\R{10}$ kHz of guard on each side.</p>', f=True, style='margin-top:12px'),
      '1fr', '700px', 44),
 aside='PS 4.4. The band, the spacing and the 75 kHz deviation are broadcast standards.')

slide(S, 'The FM superheterodyne receiver',
 cols(p('An FM receiver is a <b>superheterodyne</b>, as the AM receiver of Chapter 3 is. A mixer moves every station to one <b>intermediate frequency</b> (IF), $10.7$ MHz, where one fixed filter selects it.')
      + step(1, r'f_{LO}-f_c=f_{IF}=10.7\ \text{MHz}', 'The RF stage and the local oscillator tune together; every station reaches the same $200$ kHz IF filter.', size=36, mt=4)
      + step(2, r'f_{im}=f_{LO}+f_{IF}=f_c+2f_{IF}=f_c+21.4\ \text{MHz}', 'With the oscillator above, a signal at $f_{LO}+f_{IF}$ also mixes down to $f_{IF}$: the <b>image</b>. The RF stage must remove it.', size=34)
      + box('Amplitude carries no message', '<p>In FM the message is in the angle. Any amplitude change is noise or fading, so a limiter removes it before the discriminator.</p>', 'green', f=True),
      fig('fmRx', 760, 340, 'The FM superheterodyne. A limiter removes amplitude changes, a discriminator recovers $m(t)$, and de-emphasis undoes the pre-emphasis.')
      + box('Example', '<p>The band is $20$ MHz wide and $2f_{IF}=21.4$ MHz. The image lies more than a band width away, so it always falls outside $88$ to $108$ MHz.</p>', f=True, style='margin-top:16px'),
      '1fr', '760px', 40),
 aside='PS 4.4. The 10.7 MHz IF is a broadcast standard.')

example(S, 'Example 4.8: tuning an FM receiver', 'Example 4.8', 'EXAMPLE 4.8',
 'A receiver with $f_{IF}=10.7$ MHz and its oscillator above the station tunes to $98.1$ MHz.',
 [('(a)', 'Find $f_{LO}$ and the image.'), ('(b)', 'Find the IF band.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\begin{aligned}f_{LO}&=f_c+f_{IF}=98.1+10.7=\R{108.8\ \text{MHz}}\\f_{im}&=f_{LO}+f_{IF}=108.8+10.7=\R{119.5\ \text{MHz}}\end{aligned}', 'Add $f_{IF}$ twice. The image is outside $88$ to $108$ MHz, so the RF stage can reject it.', mt=0, size=32)
 + step(2, r'10.7\pm0.1\ \text{MHz}=\R{10.6\ \text{to}\ 10.8\ \text{MHz}}', 'The filter is one channel, $200$ kHz, wide about $f_{IF}$. The $180$ kHz Carson band fits.', size=32)
 + p('<b>Check.</b> $108.8-98.1=10.7$ MHz and $119.5-108.8=10.7$ MHz.', 'tx sm', style='margin-top:6px')
 + cols(err('Put the image at $f_c+2f_{IF}=119.5$ MHz, not at $f_c-f_{IF}=87.4$ MHz, which is $f_{LO}$ for an oscillator below.'),
        fig('exFmRx', 600, 250, 'Station, oscillator, image and IF.'), '1fr', '460px', 20),
 aside='Example 4.8.')

slide(S, 'AM and FM broadcast receivers',
 p('Both broadcast services use the superheterodyne. The numbers differ.', 'tx sm')
 + '<table class="tbl2"><tr><th>Quantity</th><th>AM broadcasting</th><th>FM broadcasting</th></tr>'
 + ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in [
     ('Carrier band', '$535$ to $1605$ kHz', '$88$ to $108$ MHz'), ('Intermediate frequency', '$455$ kHz', '$10.7$ MHz'),
     ('IF bandwidth', '$10$ kHz', '$200$ kHz'), ('Detector', 'envelope detector', 'limiter and discriminator')])
 + '</table>'
 + cols(p('The <b>RF filter</b> is wide: it passes the wanted channel and its neighbours but removes the image. The sharp <b>IF filter</b> then picks one channel.', 'tx sm', style='margin-top:26px'),
        box('Example', '<p>AM at $750$ kHz, oscillator above: $f_{LO}=750+455=\\R{1205}$ kHz and the image is $750+2(455)=\\R{1660}$ kHz.</p>', f=True), gap=40, align='start'),
 aside='PS 4.4 and PS 3.5. These are broadcast standards.')

slide(S, 'The limiter (1/2)',
 p('A <b>limiter</b> removes any change of amplitude in two steps: a hard limiter keeps only the sign, and a bandpass filter rebuilds a sinusoid.')
 + step(1, r'\operatorname{sgn}\big(A(t)\cos\theta(t)\big)=\operatorname{sgn}\big(\cos\theta(t)\big),\qquad A(t)>0', 'A positive amplitude does not change the sign, so $A(t)$ disappears.', size=38, mt=8)
 + step(2, r'\begin{aligned}\operatorname{sgn}(\cos\theta)&=\frac{4}{\pi}\Big(\cos\theta-\frac13\cos3\theta+\frac15\cos5\theta-\cdots\Big)\\a_1&=\frac1\pi\int_{-\pi}^{\pi}\operatorname{sgn}(\cos\theta)\cos\theta\,\mathrm{d}\theta=\frac1\pi\int_{-\pi}^{\pi}|\cos\theta|\,\mathrm{d}\theta=\frac4\pi\end{aligned}', 'In $\\theta$ the output is a square wave of period $2\\pi$. It is even, so only cosines; a shift by $\\pi$ flips its sign, so only odd harmonics. $\\int|\\cos\\theta|$ over a period is $4$.', size=34),
 aside='PS 4.4. The series beyond the first coefficient 4/pi is stated.')

slide(S, 'The limiter (2/2)',
 cols(p('The term $\\cos3\\theta$ sits near $3f_{IF}$. A bandpass filter at the IF removes it and every higher harmonic.')
      + step(3, r'v(t)=\frac{4}{\pi}\cos\theta(t)', 'The output keeps the angle and has a constant amplitude.', size=44, mt=6)
      + box('Example', '<p>An FM wave $A(t)\\cos\\theta(t)$ with $0.6\\le A(t)\\le1.4$ enters the limiter and its filter. The output amplitude is $4/\\pi\\approx\\R{1.27}$, whatever $A(t)$ was.</p>', f=True)
      + err('Do not expect the output amplitude to follow $A(t)$. After hard limiting only the sign of $\\cos\\theta$ remains.'),
      fig('limiter', 720, 560, 'An FM wave with a $\\pm40\\,\\%$ ripple (dashed), the limiter output, and the bandpass output: a sinusoid of constant amplitude with the same angle.'),
      '1fr', '720px', 44),
 aside='PS 4.4.')

slide(S, 'FM stereo: the composite signal',
 cols(p('FM stereo sends a left channel $m_L(t)$ and a right channel $m_R(t)$ on one carrier. A mono receiver must still play both, so the transmitter sends their sum and their difference.')
      + step(1, r'S(t)=m_L(t)+m_R(t),\qquad D(t)=m_L(t)-m_R(t)', 'Each channel has $W=15$ kHz. A mono listener needs only $S(t)$.', size=34, mt=4)
      + step(2, r'x(t)=S(t)+A_p\cos(2\pi f_pt)+D(t)\cos(4\pi f_pt),\qquad f_p=19\ \text{kHz}', '$D(t)$ is DSB-SC on $2f_p=38$ kHz. The <b>pilot</b> at $19$ kHz lets the receiver rebuild that carrier. $x(t)$ then frequency-modulates the carrier.', size=30)
      + step(3, r'38\pm15\ \text{kHz}=\R{23\ \text{to}\ 53\ \text{kHz}}', 'DSB-SC of a $15$ kHz signal fills $15$ kHz each side of $38$ kHz. The gap from $15$ to $23$ kHz leaves room for the pilot.', size=34),
      fig('stereo', 700, 420, 'The composite: the sum in $0$ to $15$ kHz, the pilot at $19$ kHz, and the difference as DSB-SC in $23$ to $53$ kHz.')
      + box('Example', '<p>A mono receiver passes the discriminator output through a $15$ kHz lowpass filter. Only $S=m_L+m_R$ lies there, so it plays the sum.</p>', f=True, style='margin-top:14px'),
      '1fr', '700px', 44),
 aside='PS 4.4. The 19 and 38 kHz frequencies are broadcast standards.')

slide(S, 'FM stereo: the transmitter',
 cols(p('The transmitter forms the sum and the difference, then moves the difference to $38$ kHz.')
      + step(1, r'S=m_L+m_R,\qquad D=m_L-m_R', 'A matrix of two adders.', f=False, size=36, mt=4)
      + step(2, r'2\cos^2(2\pi f_pt)-1=\cos(4\pi f_pt)', 'One $19$ kHz crystal oscillator gives the pilot. A frequency doubler gives the $38$ kHz carrier.', size=34)
      + box('Why one oscillator', '<p>The pilot and the $38$ kHz carrier stay locked in phase. So the receiver can rebuild the carrier from the pilot.</p>', 'green', f=True),
      fig('stereoTx', 800, 460, 'The stereo transmitter. Its output $x(t)$ is the message of the FM modulator.'),
      '1fr', '800px', 40),
 aside='PS 4.4.')

slide(S, 'FM stereo: the decoder',
 cols(p('A stereo receiver recovers $D(t)$ by synchronous demodulation. It needs a $38$ kHz carrier locked to the transmitter, and makes it from the pilot.')
      + step(1, r'\cos^2(2\pi f_pt)=\tfrac12+\tfrac12\cos(4\pi f_pt)', 'Scale the pilot to unit amplitude, square it, remove the constant and scale by $4$: $2\\cos(4\\pi f_pt)$, locked to the transmitter.', size=34, mt=4)
      + step(2, r'\begin{aligned}2D(t)\cos^2(4\pi f_pt)&=D(t)+D(t)\cos(8\pi f_pt)\\&\xrightarrow{\ \text{LPF}\ }\ D(t)\end{aligned}', 'Multiply the $23$ to $53$ kHz band by $2\\cos(4\\pi f_pt)$; use $2\\cos^2x=1+\\cos2x$. The term at $76$ kHz is filtered out.', size=31)
      + step(3, r'L=\tfrac12(S+D),\qquad R=\tfrac12(S-D)', 'The matrix: $S+D=2m_L$ and $S-D=2m_R$.', size=36),
      fig('stereoRx', 760, 360, 'The stereo decoder: a lowpass filter gives $S$; the doubled pilot demodulates the $23$ to $53$ kHz band to give $D$; a matrix forms $L$ and $R$.')
      + box('Example', '<p>At one instant $S=1.2$ and $D=-0.4$. Then $R=\\tfrac12(S-D)=\\tfrac12(1.2+0.4)=\\R{0.8}$.</p>', f=True, style='margin-top:14px'),
      '1fr', '760px', 40),
 aside='PS 4.4.')

EX9 = 'A stereo transmitter sends $m_L(t)=\\cos(2\\pi\\,2000\\,t)$ and $m_R(t)=\\cos(2\\pi\\,5000\\,t)$, with a pilot $0.2\\cos(2\\pi\\,19000\\,t)$.'
Q9 = [('(a)', 'Find the composite $x(t)$, its lines and its bandwidth $W$.'), ('(b)', 'Find what a mono and a stereo receiver play.')]
example(S, 'Example 4.9: a stereo composite (1/2)', 'Example 4.9 · part 1 of 2', 'EXAMPLE 4.9', EX9, Q9, [0],
 sol('SOLUTION (a)')
 + step(1, r'\begin{aligned}S(t)&=\cos(2\pi\,2000\,t)+\cos(2\pi\,5000\,t)\\D(t)&=\cos(2\pi\,2000\,t)-\cos(2\pi\,5000\,t)\end{aligned}', 'Add and subtract the channels.', mt=0, size=29)
 + step(2, r'\begin{aligned}D(t)\cos(2\pi\,38\text{k}\,t)&=\tfrac12\cos(2\pi\,36\text{k}\,t)+\tfrac12\cos(2\pi\,40\text{k}\,t)\\&\quad-\tfrac12\cos(2\pi\,33\text{k}\,t)-\tfrac12\cos(2\pi\,43\text{k}\,t)\end{aligned}', 'Use $\\cos a\\cos b=\\tfrac12[\\cos(a-b)+\\cos(a+b)]$ on each tone.', size=29)
 + p('Lines: $1$ at $2$ and $5$ kHz; $0.2$ at $19$ kHz; $\\tfrac12$ at $36$, $40$ kHz; $-\\tfrac12$ at $33$, $43$ kHz. The highest gives $\\R{W=43\\ \\text{kHz}}$.', 'tx sm', style='margin-top:8px')
 + fig('exStA', 600, 250, 'The lines of $x(t)$ for $f>0$: sum (cyan), pilot (amber), difference (violet).', style='margin-top:4px'),
 aside='Example 4.9, part 1.')

example(S, 'Example 4.9: a stereo composite (2/2)', 'Example 4.9 · part 2 of 2', 'EXAMPLE 4.9', EX9, Q9, [1],
 sol('SOLUTION (b)')
 + step(3, r'x(t)\xrightarrow{\ \text{LPF }15\text{ kHz}\ }\R{\cos(2\pi\,2000\,t)+\cos(2\pi\,5000\,t)}', 'Mono: only the lines at $2$ and $5$ kHz pass. Both tones come from one speaker.', mt=0, size=31)
 + step(4, r'2\big[D(t)\cos(2\pi\,38\text{k}\,t)\big]\cos(2\pi\,38\text{k}\,t)=D(t)+D(t)\cos(2\pi\,76\text{k}\,t)\xrightarrow{\ \text{LPF}\ }D(t)', 'Stereo: multiply the band about $38$ kHz by $2\\cos(2\\pi\\,38\\text{k}\\,t)$ and filter.', size=26)
 + step(5, r'L=\tfrac12(S+D)=\R{\cos(2\pi\,2000\,t)},\qquad R=\tfrac12(S-D)=\R{\cos(2\pi\,5000\,t)}', 'The matrix. Check: $L+R=S$, $L-R=D$.', size=30)
 + cols(err('Demodulate the $23$ to $53$ kHz band with the doubled pilot at $38$ kHz, not the $19$ kHz pilot itself.'),
        fig('exStB', 600, 250, 'Decoder outputs over $1$ ms.'), '1fr', '440px', 20),
 aside='Example 4.9, part 2.')

example(S, 'A receiver with its oscillator below', 'Extra example', 'EXTRA EXAMPLE',
 'An FM receiver with $f_{IF}=10.7$ MHz has its local oscillator <b>below</b> the station. It tunes to $100.3$ MHz.',
 [('(a)', 'Find $f_{LO}$ and the image.'), ('(b)', 'Is the image inside $88$ to $108$ MHz? For which stations would it be?')], [0, 1],
 sol('SOLUTION')
 + step(1, r'f_{LO}=f_c-f_{IF}=100.3-10.7=\R{89.6\ \text{MHz}}', 'Oscillator below: it sits $f_{IF}$ under the station.', mt=0, size=34)
 + step(2, r'f_{im}=f_{LO}-f_{IF}=f_c-2f_{IF}=100.3-21.4=\R{78.9\ \text{MHz}}', 'A signal $f_{IF}$ below the oscillator also mixes to $f_{IF}$.', size=32)
 + step(3, r'f_c-21.4\ge88\ \Rightarrow\ f_c\ge109.4\ \text{MHz}', 'The image falls in the band only for stations at $109.4$ MHz or above: none. So no image is a broadcast station.', size=34)
 + err('Do not use $f_c+2f_{IF}$ for an oscillator below. The image is on the same side of the station as the oscillator.'),
 aside='Extra example, new numbers.')

example(S, 'A limiter as a frequency tripler', 'Extra example', 'EXTRA EXAMPLE',
 'An FM wave $A(t)\\cos\\theta(t)$ with $f_c=10$ MHz and $\\Delta f_{\\max}=5$ kHz, $A(t)>0$, enters a hard limiter with output $\\pm1$ V. A unity-gain bandpass filter follows; it passes one harmonic band.',
 [('(a)', 'The filter is at $10$ MHz. Find the output.'), ('(b)', 'The filter is at $30$ MHz. Find the output, its carrier and its deviation.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\operatorname{sgn}(\cos\theta)=\frac4\pi\Big(\cos\theta-\frac13\cos3\theta+\cdots\Big)', 'The limiter output does not depend on $A(t)$.', mt=0, size=34)
 + step(2, r'\text{at }10\ \text{MHz}:\quad v(t)=\frac4\pi\cos\theta(t)=\R{1.273\cos\theta(t)}', 'The fundamental keeps $\\theta$: $f_c=10$ MHz, $\\Delta f=5$ kHz.', size=32)
 + step(3, r'\text{at }30\ \text{MHz}:\quad v(t)=-\frac{4}{3\pi}\cos3\theta(t)=\R{-0.424\cos3\theta(t)}', 'The third harmonic has the angle $3\\theta$: carrier $30$ MHz, deviation $3\\times5=\\R{15\\ \\text{kHz}}$.', size=32)
 + err('Do not keep $\\Delta f=5$ kHz at the third harmonic. Multiplying the angle by $3$ multiplies the deviation by $3$.'),
 aside='Extra example, new numbers. The harmonic at 3 f_c is the frequency multiplier of Section 4.4.')

example(S, 'The deviation budget of a stereo composite', 'Extra example', 'EXTRA EXAMPLE',
 'A stereo composite $x(t)=S+0.1\\cos(2\\pi\\,19\\text{k}\\,t)+D\\cos(2\\pi\\,38\\text{k}\\,t)$ has $|m_L|,|m_R|\\le0.45$. It drives FM with $k_f=75$ kHz per unit of $x$.',
 [('(a)', 'Find the largest $|S+D\\cos(\\cdot)|$.'), ('(b)', 'Find $\\Delta f_{\\max}$ and the deviation from the pilot alone.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'|S+D\cos(\cdot)|\le|S|+|D|=|m_L+m_R|+|m_L-m_R|', 'The cosine lies in $[-1,1]$.', mt=0, size=34)
 + step(2, r'|m_L+m_R|+|m_L-m_R|=2\max(|m_L|,|m_R|)\le2(0.45)=\R{0.9}', 'The sum and difference of two numbers have magnitudes adding to twice the larger.', size=32)
 + step(3, r'\Delta f_{\max}=k_f(0.9+0.1)=75\times1=\R{75\ \text{kHz}}', 'Add the pilot peak $0.1$. $|x|=1$ when $m_L=m_R=0.45$ at a pilot peak.', size=34)
 + step(4, r'\Delta f_{\text{pilot}}=k_f(0.1)=\R{7.5\ \text{kHz}}', 'The pilot uses $10\\,\\%$ of the deviation.', size=34)
 + err('Do not add $|S|\\le0.9$ and $|D|\\le0.9$ to get $1.8$. $S$ and $D$ cannot both be at $0.9$ at once.'),
 aside='Extra example, new numbers.')

tryit(S, 'Try it: FM stereo',
 '<p><b>Shows:</b> the composite spectrum from $0$ to $60$ kHz and the receiver outputs over $1$ ms.</p><p><b>Change:</b> the amplitude and tone of each channel ($1$ to $15$ kHz), and a mono or stereo receiver.</p><p><b>Predict, then check:</b> with tones of $2$ and $5$ kHz the difference lines sit at $33$, $36$, $40$ and $43$ kHz; a mono receiver plays both tones from one speaker.</p>',
 [('The FM band plan', '$100$ carriers from $88.1$ to $107.9$ MHz', '$\\beta=5$, $180$ kHz, guard $10$ kHz each side; lowest image $109.5$ MHz; $0$ images in band'),
  ('A limiter removes the amplitude', '$\\pm40\\,\\%$ ripple, sign, filter', 'envelope $0.60$ to $1.40$ in; $1.27$ to $1.28$ out'),
  ('A stereo composite', 'Example 4.9, built and decoded', 'lines $+1$, $+1$, $+0.2$, $-0.5$, $+0.5$, $+0.5$, $-0.5$; error in $L$, $R$: $0.000$')],
 aside='Laboratory and code page of Section 4.5 on the course site.')
