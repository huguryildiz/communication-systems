# Slides added to follow the lecture order. Each one is a single drawing in the converted deck.
A13 = '2.3 · Fourier transform'
A14 = '2.4 · Filters and bandwidth'
A17 = '2.7 · Lowpass and bandpass signals'


def title_of(h):
    m = re.search(r'<h2>(.*?)</h2>', h, re.S)
    return re.sub(r'<[^>]+>', '', m.group(1)).strip() if m else ''


def one(at, sec, title, body, aside='', before=False):
    """Build a slide whose body is one graphic and put it after (or before) the slide titled `at`."""
    slide(sec, title, f'<div class="ctl grp">{body}</div>', aside=aside, sstyle='justify-content:flex-start;padding-top:12px')
    h = PARTS[CUR[0]].pop()
    spots = [(n, i) for n, sl in PARTS.items() for i, s in enumerate(sl) if title_of(s) == at]
    n, i = spots[0] if before else spots[-1]
    PARTS[n].insert(i if before else i + 1, h)


def st(n, t, why='', size=36, mt=14):
    return step(n, t, why, False, size, mt)


def li(s):
    return f'<p class="li"><span class="sq">■</span><span>{s}</span></p>'


one('From the series to the transform (derivation)', A13, 'Frequency in hertz, not in radians per second',
    p('This course uses the frequency $f$ in Hz (1/s). The angular frequency $\\omega$, in rad/s, is $\\omega=2\\pi f$.')
    + cols(box('In this course', '<div class="M" style="font-size:36px">G(f)=\\int_{-\\infty}^{\\infty}g(t)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t</div><div class="M" style="font-size:36px">g(t)=\\int_{-\\infty}^{\\infty}G(f)\\,e^{j2\\pi ft}\\,\\mathrm{d}f</div>', 'green'),
           box('With ω, as in signals and systems', '<div class="M" style="font-size:36px">G(j\\omega)=\\int_{-\\infty}^{\\infty}g(t)\\,e^{-j\\omega t}\\,\\mathrm{d}t</div><div class="M" style="font-size:36px">g(t)=\\frac{1}{2\\pi}\\int_{-\\infty}^{\\infty}G(j\\omega)\\,e^{j\\omega t}\\,\\mathrm{d}\\omega</div>'), '1fr', '1fr', 40, 'start')
    + p('With $\\mathrm{d}\\omega=2\\pi\\,\\mathrm{d}f$ the factor $1/2\\pi$ disappears. The pair is written $g(t)\\leftrightarrow G(f)$, and $G(f)=|G(f)|\\,e^{j\\angle G(f)}$: magnitude spectrum and phase spectrum.', style='margin-top:30px'),
    aside='Transform in f and in omega.', before=True)

one('Example 2.3: the transform of a pulse', A13, 'The pulse spectrum at f = 0 and its zeros',
    p('$X(f)=A\\sin(\\pi fT)/(\\pi f)$ is $0/0$ at $f=0$, so take the limit by L\'Hôpital\'s rule.')
    + st(1, r'X(0)=\lim_{f\to0}\frac{\frac{d}{df}\,A\sin(\pi fT)}{\frac{d}{df}\,\pi f}=\lim_{f\to0}\frac{A\pi T\cos(\pi fT)}{\pi}=\R{AT}', 'Differentiate the numerator and the denominator.')
    + st(2, r'X(f)=0\ \text{when}\ \sin(\pi fT)=0,\ f\ne0:\qquad\R{f=\frac kT},\ k=\pm1,\pm2,\dots', 'Zero crossings.')
    + fig('pulseMag', 1660, 298, 'For $A=2$, $T=1$ ms. $X(f)$ changes sign from lobe to lobe; $|X(f)|$ folds the negative lobes up, and their phase is $\\pm180^\\circ$.', style='margin-top:14px'),
    aside='Value at zero, zero crossings, transform and magnitude.')

one('Example 2.7: a pulse on a carrier', A13, 'The same result by the multiplication property',
    p('A product in time is a convolution in frequency. The cosine has two impulses, so $X(f)$ is convolved with each of them.')
    + st(1, r'G(f)=X(f)*\tfrac12\big[\delta(f-f_c)+\delta(f+f_c)\big]=\tfrac12X(f)*\delta(f-f_c)+\tfrac12X(f)*\delta(f+f_c)', 'Multiplication property; convolution is linear.')
    + st(2, r'X(f)*\delta(f+f_c)=\int_{-\infty}^{\infty}X(\theta)\,\delta(f+f_c-\theta)\,\mathrm{d}\theta', 'The convolution integral.')
    + st(3, r'=\int_{-\infty}^{\infty}X(\theta)\,\delta\big(\theta-(f+f_c)\big)\,\mathrm{d}\theta=\R{X(f+f_c)}', '$\\delta$ is even; then use the sifting property.')
    + eq(r'G(f)=\tfrac12X(f-f_c)+\tfrac12X(f+f_c)', 'Two half copies of $X(f)$, at $+f_c$ and $-f_c$, as before.', size=42),
    aside='Convolution with impulses.')

one('Ideal filters', A14, 'What each filter does to a spectrum',
    p('The output spectrum is the product $Y(f)=X(f)H(f)$. An ideal filter keeps its <b>passband</b> and removes its <b>stopband</b>.')
    + fig('filtAct', 1660, 560, 'Columns: lowpass, highpass, bandpass. Rows: the input $X(f)$, the filter $H(f)$, the output $Y(f)$.'),
    aside='Lowpass, highpass and bandpass filtering.')

one('Practical filters', A14, 'Butterworth and Chebyshev filters compared',
    '<table class="tbl2" style="font-size:32px"><tr><th>Feature</th><th>Butterworth</th><th>Chebyshev</th></tr>'
    + ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in [
        ('Magnitude response', 'maximally flat in the passband, no ripple', 'ripple in the passband (type I) or in the stopband (type II)'),
        ('Roll-off at equal order', 'slower', 'faster'),
        ('Order for a given transition band', 'higher', 'lower'),
        ('Design', 'simpler', 'the ripple size is one more choice')]) + '</table>'
    + p('A real filter has three regions: passband, <b>transition band</b> and stopband. The choice is between a flat passband and a narrow transition band.', style='margin-top:26px'),
    aside='Comparison of the two families.')

one('Main lobe and null-to-null bandwidth', A14, 'The 3 dB bandwidth',
    p('The band over which $|H(f)|$ stays at or above $1/\\sqrt2$ of its peak $A$, counted on positive frequencies.')
    + eq(r'20\log_{10}\frac{A/\sqrt2}{A}=20\log_{10}\frac{1}{\sqrt2}\approx-3\ \text{dB}', 'At the edge the power gain $|H|^2$ is half its peak.', size=40)
    + fig('bw3', 1660, 350, 'Left, lowpass: from $0$ to the edge. Right, bandpass: between the two edges around $f_c$.')
    + p('It can mislead when $|H(f)|$ falls slowly: much of the content then lies outside this band.', style='margin-top:14px'),
    aside='Definition of the 3 dB bandwidth.')

one('The complex envelope', A17, 'The complex envelope as a vector',
    p('$g(t)=a(t)\\cos\\big(2\\pi f_ct+\\phi(t)\\big)$ is the projection of a turning vector of length $a$. In a frame that turns at $f_c$, the vector keeps only the angle $\\phi$.')
    + fig('phasor', 1660, 390, 'Left: the bandpass signal, angle $2\\pi f_ct+\\phi$. Right: the complex envelope $\\tilde g=g_I+jg_Q$, angle $\\phi$.')
    + eq(r'g_I=a\cos\phi,\quad g_Q=a\sin\phi,\qquad a=\sqrt{g_I^2+g_Q^2},\quad\phi=\tan^{-1}\frac{g_Q}{g_I}', 'Take the quadrant of $(g_I,g_Q)$. With the letters of the previous slides: $a=V$, $\\phi=\\theta$, $g_I=x_I$, $g_Q=x_Q$.', size=38),
    aside='Phasor picture of the complex envelope.')


def _find(mark):
    """Part number and index of the first slide that contains `mark`."""
    return next((n, i) for n, sl in PARTS.items() for i, s in enumerate(sl) if mark in s)


# Teaching order: 2.7 up to the spectrum of the complex envelope comes before the Hilbert transform.
# The rest of 2.7 uses the Hilbert transform, so it stays after 2.6.
n7, i7 = _find('class="op-t" style="margin-top:20px">Lowpass and bandpass signals<')
j7 = next(i for i, s in enumerate(PARTS[n7]) if title_of(s) == 'The spectrum of the complex envelope')
moved = PARTS[n7][i7:j7 + 1]
del PARTS[n7][i7:j7 + 1]
n6, i6 = _find('class="op-t" style="margin-top:20px">Hilbert transform<')
PARTS[n6][i6:i6] = moved
