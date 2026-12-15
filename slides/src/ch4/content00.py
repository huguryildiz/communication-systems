# Cover, course conventions, contents and the chapter opening (4.0)
part(0)
add('''<section class="slide cover" data-p="">
 <div style="flex:1;display:grid;grid-template-columns:1fr auto;align-items:center">
  <div>
   <p class="cv-eb">EE 312 &nbsp;•&nbsp; Communication Systems I</p>
   <svg width="200" height="8" aria-label="Accent rule" style="display:block;margin:36px 0 52px"><rect width="200" height="8" fill="#C8102E"/></svg>
   <p class="cv-ch">CHAPTER 4</p>
   <p class="cv-t" style="margin-top:18px">Probability and<br>Random Processes</p>
  </div>
  <p class="bignum">4</p>
 </div>
 <div class="cv-band"><p><b>Dr. Huseyin Ugur Yildiz</b> &nbsp;·&nbsp; following Proakis &amp; Salehi, Chapter 5</p></div>
 <aside>Cover of the Chapter 4 deck: probability, random processes, power spectra, white Gaussian noise and bandpass noise. Textbook Chapter 5.</aside>
</section>''')

CONV = [
 ('Sinc', r'$\operatorname{sinc}(x)=\dfrac{\sin(\pi x)}{\pi x}$, with $\operatorname{sinc}(0)=1$.'),
 ('Fourier transform', r'Taken in the frequency $f$, in hertz: $X(f)=\int_{-\infty}^{\infty}x(t)\,e^{-j2\pi ft}\,\mathrm{d}t$. The imaginary unit is $j$.'),
 ('Energy and power', r'Delivered to a $1\ \Omega$ resistor. The power of $x(t)$ is the time average of $x^2(t)$.'),
 ('Noise', r'White, with <b>two-sided</b> power spectral density $N_0/2$ watts per hertz. Bandpass noise is $n(t)=n_I(t)\cos(2\pi f_ct)-n_Q(t)\sin(2\pi f_ct)$.'),
 ('Cross-correlation', r'$R_{XY}(\tau)=E[X(t+\tau)\,Y(t)]$, for jointly wide-sense stationary (WSS) processes.'),
 ('Bandwidths', r'$W$ is the bandwidth of the message; $B_T$ is the bandwidth of the transmitted signal.'),
 ('Gaussian tail', r'$Q(x)=\dfrac{1}{\sqrt{2\pi}}\displaystyle\int_x^{\infty}e^{-t^2/2}\,\mathrm{d}t$, the area above $x$ under $\mathcal N(0,1)$.'),
 ('Textbook marker', r'<b>PS 5.2.1</b> points to a section of Proakis and Salehi. Course chapter $n$ is textbook chapter $n+1$.')]
slide('Conventions', 'Course conventions',
 '<table class="tbl2" style="font-size:25px"><tr><th>Item</th><th>Convention used in every chapter</th></tr>'
 + ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in CONV) + '</table>',
 aside='Conventions of the course, the same in every chapter and in the lecture notes.',
 sstyle='justify-content:flex-start;padding-top:8px')

slide('Contents', 'What this chapter covers', '''<div class="toc" style="display:grid;grid-template-columns:1fr 1fr;gap:0 80px">
 <div><p><b>4.1</b>Review of probability</p><p><b>4.2</b>Random processes and their averages</p><p><b>4.3</b>Stationary processes and two processes</p><p><b>4.4</b>LTI systems and the power spectrum</p></div>
 <div><p><b>4.5</b>Gaussian and white processes</p><p><b>4.6</b>Filtered noise and bandpass noise</p><p><b>4.7</b>Summary</p></div>
</div>''',
 aside='Chapter 4: sections 4.1 to 4.7. Textbook: Proakis and Salehi, Chapter 5 (PS 5.1 to PS 5.3).')

slide('Probability and Random Processes', 'Noise and messages are random signals',
 cols(p('A noise voltage is never known in advance. A message is not known either, or it would carry no information. So both are <b>random signals</b>.')
      + p('Their averages decide what a system does to them. Two results carry through the chapter:', 'tx')
      + '<p class="li"><span class="sq">■</span><span>A wide-sense stationary process is described, to second order, by its mean and its autocorrelation $R_X(\\tau)$. Its power spectral density is $S_X(f)=\\mathcal F[R_X(\\tau)]$.</span></p>'
      + '<p class="li"><span class="sq">■</span><span>For a WSS input to an LTI filter, $S_Y(f)=S_X(f)\\,|H(f)|^2$.</span></p>'
      + p('Thermal noise is white and Gaussian with $S_n(f)=N_0/2$. A bandpass filter turns it into $n_I(t)\\cos(2\\pi f_ct)-n_Q(t)\\sin(2\\pi f_ct)$: the noise model of Chapter 5.', 'tx sm'),
      fig('open', 760, 600, 'Three sample functions of a random-phase cosine, their autocorrelation, and a flat spectrum (grey) through a bandpass filter (amber). The output spectrum (green) follows the squared filter response.'),
      '1fr', '760px', 44),
 aside='Chapter opening. PS 5.')
