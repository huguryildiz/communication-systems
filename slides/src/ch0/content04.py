# Section 0.4: the course (textbook, chapter map, slides, site and notes, conventions, summary)
part(4)
S = '0.4 · The course'
opener('0.4', 'The course', 'The textbook, the map of the chapters, how the course materials fit together, the conventions, and a summary.', [])

TB = [('0', 'Introduction', '1'), ('1', 'Signals and linear systems', '2'), ('2', 'Amplitude modulation', '3'),
      ('3', 'Angle modulation', '4'), ('4', 'Random processes', '5'), ('5', 'Noise in analog communication systems', '6')]
slide(S, 'Course textbook',
 p('The course follows one textbook, section by section:', 'tx')
 + '<p class="tx" style="font-size:36px;margin:0 0 28px 30px">J. G. Proakis and M. Salehi, <i>Fundamentals of Communication Systems</i>, 2nd edition, Pearson.</p>'
 + cols('<table class="tbl2"><tr><th>Course chapter</th><th>Topic</th><th>Textbook chapter</th></tr>'
        + ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in TB) + '</table>',
        box('Before this course', '<p><b>Signals and Systems</b> gives the Fourier transform and convolution. <b>Probability and Random Variables</b> gives the random variable and the Gaussian density.</p>')
        + box('After this course', '<p><b>Digital Communications</b> starts at textbook Chapter $7$ with sampling and quantization. Its later chapters send bits through noise.</p>', 'green', style='margin-top:22px'),
        '1fr', '620px', 44, 'start'),
 aside='Course chapter n follows textbook Chapter n+1.')

ADDS = [('1', 'the spectrum of a signal, its power and bandwidth, bandpass signals'),
        ('2', 'the message in the amplitude of a carrier: double, single and vestigial sideband (DSB, SSB, VSB) and conventional AM'),
        ('3', 'the message in the angle of a carrier: frequency and phase modulation (FM, PM), Carson\'s rule'),
        ('4', 'the model of noise: autocorrelation and power spectral density'),
        ('5', 'the output SNR of each method, the FM threshold, the noise figure')]
slide(S, 'Course concept map',
 cols(fig('map', 940, 580, 'An arrow from one chapter to another means the second uses the first.'),
      '<table class="tbl2" style="font-size:24px"><tr><th>Chapter</th><th>What it adds</th></tr>'
      + ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in ADDS) + '</table>'
      + box('The path', '<p>Chapter 5 answers the question of Section 0.1: which method to use, and at what cost in bandwidth and power.</p>', 'green', style='margin-top:22px'),
      '940px', '1fr', 40, 'start'),
 aside='Course map. Chapter 4 also uses probability from the earlier course.')

slide(S, 'How the slides, the site and the notes fit together',
 p('The course has three sets of material with the same chapter numbers. The slides and the site cover Chapters 0 to 5. The notes cover Chapters 1 to 5. A <b>PS</b> marker names the same textbook section in all three.', 'tx')
 + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:28px;margin-top:14px">'
 + card('Slides', '<p>Used in the lecture. One idea a slide, every derivation one step a line, and the worked examples solved to the final number.</p>'
        '<p>Use them to follow the lecture and to revise.</p>')
 + card('Course site', '<p>An interactive page for each section, with figures you can change, laboratories, short programs and practice questions with full solutions.</p>'
        '<p>Use it to test what you learnt.</p>')
 + card('Lecture notes', '<p>The full text of Chapters 1 to 5 as a printable file, with every derivation and example written out.</p>'
        '<p>Use them to read a topic in detail.</p>')
 + '</div>'
 + box('Using the three together', '<p>Before the lecture, read the section in the notes. After the lecture, use the site\'s figures and practice questions. Then read the textbook section that the <b>PS</b> marker names.</p>', 'green', style='margin-top:26px'),
 aside='How to use the course materials. The site has a help page that lists its keys.')

CONV = [
 ('Sinc', '$\\operatorname{sinc}(x)=\\dfrac{\\sin(\\pi x)}{\\pi x}$, with $\\operatorname{sinc}(0)=1$.'),
 ('Fourier transform', 'Taken in the frequency $f$, in hertz: $X(f)=\\int_{-\\infty}^{\\infty}x(t)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t$. The imaginary unit is $j$.'),
 ('Energy and power', 'Delivered to a $1\\ \\Omega$ resistor.'),
 ('Noise', 'White, with <b>two-sided</b> power spectral density $N_0/2$ watts per hertz.'),
 ('Bandwidths', '$W$ is the message bandwidth. $B_T$ is the transmission bandwidth.'),
 ('Signals', 'Message $m(t)$, modulated wave $s(t)$, noise $n(t)$, received signal $r(t)$, estimate $\\hat m(t)$.'),
 ('Unit step', '$u(t)=1$ for $t>0$ and $u(t)=0$ for $t<0$.'),
 ('Textbook marker', '<b>PS 1.3</b> points to a section of Proakis and Salehi. Course chapter $n$ is textbook chapter $n+1$.')]
slide(S, 'Course conventions',
 '<table class="tbl2"><tr><th>Item</th><th>Convention used in every chapter</th></tr>'
 + ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in CONV) + '</table>',
 aside='Conventions of the course, the same in every chapter.',
 sstyle='justify-content:flex-start;padding-top:8px')

RES = [
 ('A communication system', 'source, transmitter, channel, receiver, destination; the receiver gives an estimate $\\hat m(t)$ of $m(t)$', 'PS 1.2'),
 ('The problem', '$r(t)=s(t)+n(t)$; each method is judged by bandwidth, power and output SNR', 'PS 1.2'),
 ('Modulation', 'the message changes the amplitude, frequency or phase of a carrier $A_c\\cos(2\\pi f_ct)$ and moves to a band around $f_c$', 'PS 1.2'),
 ('Antenna length', '$\\lambda=c/f$. The design rule is $L_{\\min}=\\lambda/10$. At $100$ MHz this gives $0.3$ m.', 'PS 1.3'),
 ('Channels', 'wireline, fibre, radio, underwater, storage; noise, attenuation, distortion, multipath; power and bandwidth are limited', 'PS 1.3'),
 ('Radio propagation', 'ground wave in MF (AM, about $160$ km), sky wave in HF, line of sight above about $30$ MHz', 'PS 1.3'),
 ('Seawater', '$\\delta=250/\\sqrt f$ m, $f$ in hertz. At $10$ kHz, $\\delta=2.5$ m. Long underwater links use sound.', 'PS 1.3'),
 ('Channel models', '$a\\,s(t)+n(t)$; $s(t)\\ast h(t)+n(t)$; $\\int h(\\tau;t)\\,s(t-\\tau)\\,\\mathrm{d}\\tau+n(t)$', 'PS 1.4')]
slide(S, 'Summary',
 '<table class="tbl2" style="font-size:25px"><tr><th>Topic</th><th>Result</th><th>Textbook</th></tr>'
 + ''.join(f'<tr><td>{q}</td><td>{r}</td><td style="white-space:nowrap">{an}</td></tr>' for q, r, an in RES) + '</table>'
 + box('Next', '<p>Chapter 1 gives the tools: the spectrum of a signal, the response of a filter, power and bandwidth, and bandpass signals.</p>', 'green', style='margin-top:20px'),
 aside='Summary of Chapter 0.', sstyle='justify-content:flex-start;padding-top:8px')
