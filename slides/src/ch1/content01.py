# Cover, course conventions, contents and the chapter opening
part(1)
add('''<section class="slide cover" data-p="">
 <div style="flex:1;display:grid;grid-template-columns:1fr auto;align-items:center">
  <div>
   <p class="cv-eb">EE 312 &nbsp;•&nbsp; Communication Systems I</p>
   <svg width="200" height="8" aria-label="Accent rule" style="display:block;margin:36px 0 52px"><rect width="200" height="8" fill="#C8102E"/></svg>
   <p class="cv-ch">CHAPTER 1</p>
   <p class="cv-t" style="margin-top:18px">Signals and<br>Linear Systems</p>
  </div>
  <p class="bignum">1</p>
 </div>
 <div class="cv-band"><p><b>Dr. Huseyin Ugur Yildiz</b> &nbsp;·&nbsp; following Proakis &amp; Salehi, Chapter 2</p></div>
 <aside>Cover of the Chapter 1 deck: signals and systems, the Fourier series and transform, filters and bandwidth, power and energy, the Hilbert transform and bandpass signals. Textbook Chapter 2.</aside>
</section>''')

CONV = [
 ('Sinc', '$\\operatorname{sinc}(x)=\\dfrac{\\sin(\\pi x)}{\\pi x}$, with $\\operatorname{sinc}(0)=1$.'),
 ('Fourier transform', 'Taken in the frequency $f$, in hertz: $X(f)=\\int_{-\\infty}^{\\infty}x(t)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t$. The imaginary unit is $j$.'),
 ('Energy and power', 'Delivered to a $1\\ \\Omega$ resistor.'),
 ('Noise', 'White, with <b>two-sided</b> power spectral density $N_0/2$ watts per hertz.'),
 ('Bandwidths', '$W$ is the bandwidth of the message; $B_T$ is the bandwidth of the transmitted signal.'),
 ('Textbook marker', '<b>PS 2.3.1</b> points to a section of Proakis and Salehi. Course chapter $n$ is textbook chapter $n+1$.')]
slide('Conventions', 'Course conventions',
 '<table class="tbl2"><tr><th>Item</th><th>Convention used in every chapter</th></tr>'
 + ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in CONV) + '</table>',
 aside='Conventions of the course, the same in every chapter and in the lecture notes.',
 sstyle='justify-content:flex-start;padding-top:16px')

slide('Contents', 'What this chapter covers', '''<div class="toc" style="display:grid;grid-template-columns:1fr 1fr;gap:0 80px">
 <div><p><b>1.1</b>Signals and systems</p><p><b>1.2</b>Fourier series</p><p><b>1.3</b>Fourier transform</p><p><b>1.4</b>Filters and bandwidth</p></div>
 <div><p><b>1.5</b>Power and energy</p><p><b>1.7</b>Lowpass and bandpass signals</p><p><b>1.6</b>Hilbert transform</p><p><b>1.8</b>Summary of Chapter 1</p></div>
</div>
<p class="tx" style="margin-top:30px">Sections are taught in this order; their numbers match the course site. The Hilbert route to the complex envelope follows 1.6.</p>''',
 aside='Chapter 1: sections 1.1 to 1.8. Textbook: Proakis and Salehi, Chapter 2 (PS 2.1 to PS 2.7).')

slide('Signals and Linear Systems', 'Every signal is a sum of sinusoids',
 cols(p('Every signal in this course is built from sinusoids: a sum for a periodic signal, an integral over frequency for a pulse. A linear time-invariant system changes each sinusoid on its own.')
      + p('Two results carry through the chapter:', 'tx')
      + '<p class="li"><span class="sq">■</span><span>The <b>Fourier transform</b> $X(f)$ tells how much of each frequency a signal holds. A short pulse needs a wide band of frequencies.</span></p>'
      + '<p class="li"><span class="sq">■</span><span>A <b>linear time-invariant</b> system multiplies the spectrum by $H(f)$: $Y(f)=X(f)H(f)$. A filter that cuts the high frequencies rounds the corners of a pulse.</span></p>',
      fig('openPulse', 760, 182, 'A pulse $x(t)$ of width $T=1$ ms.')
      + fig('openSpec', 760, 182, 'Its spectrum $T\\operatorname{sinc}(fT)$ and a filter $H(f)$ (dashed, gain $1$, drawn to fit) that keeps $|f|<1.5$ kHz.', style='margin-top:4px')
      + fig('openOut', 760, 182, 'The output $y(t)$ (green): the pulse (dashed) with its corners rounded.', style='margin-top:4px'),
      '1fr', '760px', 48),
 aside='Chapter opening. Here sinc(x) = sin(πx)/(πx).')
