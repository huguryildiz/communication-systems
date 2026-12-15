# Cover, contents, chapter opening and Section 2.1 (introduction to modulation)
part(1)
add('''<section class="slide cover" data-p="">
 <div style="flex:1;display:grid;grid-template-columns:1fr auto;align-items:center">
  <div>
   <p class="cv-eb">EE 312 &nbsp;•&nbsp; Communication Systems I</p>
   <svg width="200" height="8" aria-label="Accent rule" style="display:block;margin:36px 0 52px"><rect width="200" height="8" fill="#C8102E"/></svg>
   <p class="cv-ch">CHAPTER 2</p>
   <p class="cv-t" style="margin-top:18px">Amplitude<br>Modulation</p>
  </div>
  <p class="bignum">2</p>
 </div>
 <div class="cv-band"><p><b>Dr. Huseyin Ugur Yildiz</b> &nbsp;·&nbsp; following Proakis &amp; Salehi, Chapter 3</p></div>
 <aside>Cover of the Chapter 2 deck: amplitude modulation, textbook Chapter 3.</aside>
</section>''')

slide('Contents', 'What this chapter covers', '''<div class="toc" style="display:grid;grid-template-columns:1fr 1fr;gap:0 80px">
 <div><p><b>2.1</b>Introduction to modulation</p><p><b>2.3</b>Conventional AM</p><p><b>2.2</b>Double-sideband suppressed-carrier AM</p><p><b>2.4</b>Single-sideband AM</p><p><b>2.5</b>Vestigial-sideband AM</p></div>
 <div><p><b>2.6</b>Modulators and demodulators</p><p><b>2.7</b>Multiplexing</p><p><b>2.8</b>AM radio broadcasting</p><p><b>2.9</b>Summary</p></div>
</div>
<p class="tx sm" style="margin-top:26px">Sections are taught in this order; their numbers, and the example numbers, match the course site.</p>''', aside='Sections of Chapter 2. Textbook: Proakis and Salehi, Chapter 3 (PS 3.1 to PS 3.5).')

slide('Amplitude Modulation', 'The message on the amplitude of a carrier',
 cols(p('The message changes the <b>amplitude</b> of a sinusoidal carrier. The receiver moves it back to its own band.')
      + p('Two results carry through the chapter:', 'tx')
      + '<p class="li"><span class="sq">■</span><span>Multiplying by a carrier moves the message spectrum to $\\pm f_c$, the carrier frequency.</span></p>'
      + '<p class="li"><span class="sq">■</span><span>For a message of bandwidth $W$, double sideband needs $2W$; single sideband needs only $W$.</span></p>'
      + p('Adding a large enough carrier lets a diode and a capacitor recover the message. The price is power: for one tone, at most a third of it carries the message.', 'tx sm'),
      fig('openAm', 760, 280, 'A conventional AM wave on an $8$ kHz carrier. Its envelope (dashed) follows the message.')
      + fig('openRx', 760, 280, 'A simple detector returns $y(t)=1+0.85\\,m(t)$ (green): the message (dashed), scaled and moved up by a constant.', style='margin-top:10px'),
      '1fr', '760px'),
 aside='Chapter opening. PS 3.1.')

# ---------------- 2.1 ----------------
S1 = '2.1 · Introduction to modulation'
opener('2.1', 'Introduction to modulation', 'Why a message rides on a carrier, and what a product with a cosine does to its spectrum.', ['PS 3.1', 'PS 3.2.1', 'PS 2.3.2'])

slide(S1, 'The carrier',
 cols(p('A radio channel passes only a band of frequencies far above the message. So the message rides on a <b>carrier</b>, a sinusoid at a high frequency $f_c$.')
      + eq(r'c(t)=A_c\cos(2\pi f_ct+\phi_c)', 'three parameters: amplitude $A_c$, frequency $f_c$, phase $\\phi_c$', size=46)
      + p('<b>Modulation</b> changes one of these parameters in step with the message $m(t)$. The receiver reads the change and rebuilds $m(t)$.')
      + box('Two families', '<p><b>Amplitude modulation</b> changes $A_c$. <b>Angle modulation</b> changes $f_c$ or $\\phi_c$. This chapter treats the first; Chapter 3 treats the second.</p>', f=True),
      fig('car0', 760, 400, 'An unmodulated carrier at $f_c=4$ kHz: constant amplitude, constant spacing of the cycles.'),
      '1fr', '760px'),
 aside='PS 3.1. A sinusoid has three parameters; modulation changes one of them.')

slide(S1, 'Amplitude or angle: what the message changes',
 cols(fig('carAM', 800, 400, 'The amplitude follows the message: the peaks of the wave follow the dashed curve.'),
      fig('carFM', 800, 400, 'The frequency follows the message: the peaks stay at $\\pm1$ and the spacing of the cycles changes.'), '1fr', '1fr', 40)
 + p('The peaks of $A\\cos(\\cdot)$ are at $\\pm A$. When the peaks follow the message, the amplitude carries it: this is amplitude modulation.', style='margin-top:24px'),
 aside='Both waves use a 4 kHz carrier and the same two-tone message.')

slide(S1, 'Moving a spectrum: the modulation property',
 p('Every AM wave starts from one product, the message times a cosine. Its spectrum follows in three steps.')
 + step(1, r'\begin{aligned}\cos(2\pi f_ct)&=\tfrac12e^{j2\pi f_ct}+\tfrac12e^{-j2\pi f_ct}\\ m(t)\cos(2\pi f_ct)&=\tfrac12m(t)e^{j2\pi f_ct}+\tfrac12m(t)e^{-j2\pi f_ct}\end{aligned}',
        "Euler's formula splits the cosine into exponentials at $+f_c$ and $-f_c$.", size=36, mt=6)
 + step(2, r'\begin{aligned}\mathcal{F}\big[m(t)e^{j2\pi f_ct}\big]&=\int_{-\infty}^{\infty}m(t)\,e^{j2\pi f_ct}\,e^{-j2\pi ft}\,\mathrm{d}t\\&=\int_{-\infty}^{\infty}m(t)\,e^{-j2\pi(f-f_c)t}\,\mathrm{d}t=M(f-f_c)\end{aligned}',
        'Use the definition of the transform and join the exponentials: this is $M(f)$ with $f$ replaced by $f-f_c$.', size=36)
 + step(3, r'm(t)\cos(2\pi f_ct)\;\longleftrightarrow\;\R{\tfrac12M(f-f_c)+\tfrac12M(f+f_c)}',
        'The term with $e^{-j2\\pi f_ct}$ gives $M(f+f_c)$ in the same way; add the two terms.', size=40),
 aside='PS 2.3.2 and PS 3.2.1: the modulation (frequency-shift) property.')

slide(S1, 'Two half copies at $\\pm f_c$',
 cols(fig('shift', 820, 440, 'A message spectrum of bandwidth $W=4$ kHz (dashed) and its two half copies at $\\pm f_c=\\pm20$ kHz.'),
      box('Modulation property', '<p>Multiplying by $\\cos(2\\pi f_ct)$ moves the spectrum to $\\pm f_c$ as two copies of half the height. For $f_c>W$ nothing is left at $f=0$.</p>', 'green')
      + p('<b>Example.</b> A message occupies $|f|\\le5$ kHz and multiplies $\\cos(2\\pi f_ct)$ with $f_c=100$ kHz.', style='margin-top:26px')
      + eq(r'\tfrac12M(f-f_c)\ \text{fills}\ f_c-5\ \text{to}\ f_c+5\ \text{kHz}', size=34)
      + p('So for $f>0$ the product occupies $95$ to $105$ kHz.', style='margin-top:8px')
      + err('Do not keep the full height. Each copy is $\\tfrac12M$, because the cosine splits its unit amplitude between $+f_c$ and $-f_c$.'),
      '820px', '1fr', 48),
 aside='PS 3.2.1. The copy at -f_c is the mirror of the copy at +f_c.')

example(S1, 'A voice band moved to a carrier', 'Extra example', 'EXTRA EXAMPLE',
 'A telephone voice occupies $300$ Hz to $3.4$ kHz, that is $0.3\\le|f|\\le3.4$ kHz. It multiplies $\\cos(2\\pi f_ct)$ with $f_c=64$ kHz.',
 [('(a)', 'Find the bands the product occupies for $f>0$.'), ('(b)', 'Find the span from the lowest to the highest frequency, and the empty gap around $f_c$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\tfrac12M(f-f_c)\neq0\ \text{for}\ 0.3\le|f-f_c|\le3.4\ \text{kHz}', 'The copy at $+f_c$ sits wherever $f-f_c$ lies in the message band.', mt=0)
 + step(2, r'\begin{aligned}f-64&\in[-3.4,\,-0.3]\ \Rightarrow\ \R{f\in[60.6,\,63.7]\ \text{kHz}}\\ f-64&\in[0.3,\,3.4]\ \Rightarrow\ \R{f\in[64.3,\,67.4]\ \text{kHz}}\end{aligned}', 'Add $64$ kHz to each end of the two halves of the message band.')
 + step(3, r'\begin{aligned}67.4-60.6&=\R{6.8\ \text{kHz}}=2(3.4)\\ 64.3-63.7&=\R{0.6\ \text{kHz}}=2(0.3)\end{aligned}', 'The span is twice the highest message frequency; the gap is twice the lowest.')
 + err('Do not write $64\\pm3.4$ kHz as one solid band: there is a $0.6$ kHz hole at $f_c$.'),
 aside='Extra example, new numbers.')

example(S1, 'Multiplying by the same cosine twice', 'Extra example', 'EXTRA EXAMPLE',
 'A message with $W=4$ kHz and $M(0)=1$ is multiplied by $\\cos(2\\pi f_1t)$ with $f_1=30$ kHz. The product is multiplied by $\\cos(2\\pi f_1t)$ again.',
 [('(a)', 'Find the spectrum after the second product.'), ('(b)', 'Give the height and position of each copy.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'x(t)=m(t)\cos(2\pi f_1t)\ \longleftrightarrow\ X(f)=\tfrac12M(f-f_1)+\tfrac12M(f+f_1)', 'First product: the modulation property.', mt=0, size=34)
 + step(2, r'\begin{aligned}Y(f)&=\tfrac12X(f-f_1)+\tfrac12X(f+f_1)\\&=\tfrac14M(f-2f_1)+\tfrac14M(f)+\tfrac14M(f)+\tfrac14M(f+2f_1)\end{aligned}', 'Apply the property again to $x(t)$; shift each half copy both ways.', size=34)
 + step(3, r'Y(f)=\R{\tfrac12M(f)}+\R{\tfrac14M(f-2f_1)+\tfrac14M(f+2f_1)}', 'Two quarter copies land back at $f=0$ and add. The others sit at $\\pm2f_1=\\pm60$ kHz.', size=34)
 + p('Bands: $|f|\\le4$ kHz and $56\\le|f|\\le64$ kHz. Heights at the centres: $Y(0)=\\tfrac12$, $Y(\\pm60\\text{ kHz})=\\tfrac14$. A lowpass filter would return $\\tfrac12m(t)$: this is the idea of the coherent receiver in 2.2.', 'tx sm', style='margin-top:14px'),
 aside='Extra example, new numbers. It previews coherent demodulation.')
