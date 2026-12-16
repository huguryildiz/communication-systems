# Section 5.6: filtered noise and bandpass noise
part(6)
S = '5.6 · Filtered noise and bandpass noise'
opener('5.6', 'Filtered noise and bandpass noise', 'White noise behind a receiver filter: its power, its noise bandwidth, and its in-phase and quadrature parts.', ['PS 5.3.3'])

slide(S, 'Filtered noise and noise bandwidth',
 cols(p('A receiver filter shapes white noise. The output density takes the shape of $|H(f)|^2$, and its power is that area times $N_0/2$.')
      + eq(r'S_Y(f)=\frac{N_0}{2}|H(f)|^2,\qquad P_Y=\frac{N_0}{2}\int_{-\infty}^{\infty}|H(f)|^2\,\mathrm{d}f', size=34)
      + p('A practical filter has no sharp edges. For a lowpass filter, the $3$ dB width $f_{3\\text{dB}}$ is where $|H|^2$ falls to half its peak. The <b>equivalent noise bandwidth</b> $B_{neq}$ is the one-sided width of an ideal filter with the same peak gain $H_{\\max}$ that passes the same noise power.')
      + step(1, r'\frac{N_0}{2}H_{\max}^2\cdot2B_{neq}=\frac{N_0}{2}\int_{-\infty}^{\infty}|H(f)|^2\,\mathrm{d}f', 'An ideal filter of gain $H_{\\max}$ over $|f|<B_{neq}$ passes a rectangle of height $\\tfrac{N_0}{2}H_{\\max}^2$ and width $2B_{neq}$.', mt=4, size=32)
      + step(2, r'B_{neq}=\R{\frac{\int_{-\infty}^{\infty}|H(f)|^2\,\mathrm{d}f}{2H_{\max}^2}},\qquad P_Y=\R{N_0B_{neq}H_{\max}^2}', 'Solve Step 1 for $B_{neq}$, then put it back into the power.', size=32),
      fig('bneq', 720, 420, '$|H(f)|^2$ of an RC lowpass and the rectangle of the same height and area (dashed). Its half-width is $B_{neq}=\\tfrac\\pi2f_{3\\text{dB}}$.')
      + p('<b>Example.</b> An ideal lowpass filter with $|H(f)|=1$ for $|f|<W$ has $\\int|H|^2\\,\\mathrm{d}f=2W$ and $H_{\\max}=1$. So $B_{neq}=2W/2=W$, its own width.', 'tx sm', style='margin-top:10px'),
      '1fr', '720px', 44, 'start'),
 aside='PS 5.3.3.')

G411 = 'White noise with $N_0/2=10^{-9}$ W/Hz enters an RC lowpass, $H(f)=\\dfrac{1}{1+j2\\pi fRC}$, with $R=1$ k$\\Omega$ and $C=0.1\\ \\mu$F.'
F411 = [('(a)', 'Find $B_{neq}$.'), ('(b)', 'Find $P_Y$.'), ('(c)', 'Find $R_Y(\\tau)$.')]
example(S, 'Example 5.11: noise through an RC filter', 'Example 5.11 · part 1 of 2', 'EXAMPLE 5.11', G411, F411, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> $RC=10^3\\times0.1\\times10^{-6}=10^{-4}$ s $=0.1$ ms. Integrate $|H|^2$ by an arctangent substitution, then divide by $2H_{\\max}^2$.', 'tx sm')
 + step(1, r'\begin{aligned}\int_{-\infty}^{\infty}\frac{\mathrm{d}f}{1+(2\pi fRC)^2}&=\frac{1}{2\pi RC}\int_{-\infty}^{\infty}\frac{\mathrm{d}u}{1+u^2}\\&=\frac{1}{2\pi RC}\Bigl[\arctan u\Bigr]_{-\infty}^{\infty}=\frac{\pi}{2\pi RC}=\frac{1}{2RC}\end{aligned}', 'Put $u=2\\pi fRC$, so $\\mathrm{d}f=\\mathrm{d}u/(2\\pi RC)$; the limits stay $\\pm\\infty$. The arctangent rises by $\\pi$.', mt=4, size=30)
 + step(2, r'B_{neq}=\frac{1/(2RC)}{2\cdot1}=\frac{1}{4RC}=\frac{1}{4\times10^{-4}}=\R{2500\ \text{Hz}}', 'The peak gain is $|H(0)|=1$.', size=30),
 below=fig('exRcH', 600, 180, ''),
 aside='Example 5.11, part 1. |H|^2 falls to half at 1.59 kHz (red dots), but the rectangle of equal area reaches 2.5 kHz.')

example(S, 'Example 5.11: noise through an RC filter', 'Example 5.11 · part 2 of 2', 'EXAMPLE 5.11', G411, F411, [1, 2],
 sol('SOLUTION (b), (c)')
 + step(3, r'P_Y=N_0B_{neq}H_{\max}^2=2\times10^{-9}\times2500=\R{5\ \mu\text{W}}', 'Use $N_0=2\\times10^{-9}$ W/Hz and $H_{\\max}=1$.', mt=4, size=30)
 + step(4, r'\begin{aligned}S_Y(f)&=\frac{N_0/2}{1+(2\pi fRC)^2}=\frac{N_0}{4RC}\cdot\frac{2RC}{1+(2\pi fRC)^2}\\R_Y(\tau)&=\frac{N_0}{4RC}e^{-|\tau|/RC}=\R{5\times10^{-6}e^{-|\tau|/RC}\ \text{W}}\end{aligned}', 'Write $S_Y$ as a constant times the pair $e^{-|\\tau|/RC}\\leftrightarrow 2RC/\\big(1+(2\\pi fRC)^2\\big)$.', size=28)
 + p('<b>Check.</b> $R_Y(0)=5\\ \\mu$W $=P_Y$. Also $f_{3\\text{dB}}=1/(2\\pi RC)=1.59$ kHz and $B_{neq}/f_{3\\text{dB}}=\\pi/2$.', 'tx sm', style='margin-top:8px')
 + err('Use $B_{neq}$, not $f_{3\\text{dB}}=1.59$ kHz. The $3$ dB width gives $P_Y=3.2\\ \\mu$W, $36\\,\\%$ too low.'),
 below=fig('exRcR', 600, 180, ''),
 aside='Example 5.11, part 2. The peak R_Y(0) = 5 microwatts is the output power.')

example(S, 'The noise bandwidth of a two-stage filter', 'Extra example', 'EXTRA EXAMPLE',
 'Two identical RC stages, with a buffer between them, give $H(f)=\\dfrac{1}{(1+jf/f_0)^2}$ with $f_0=1$ kHz.',
 [('(a)', 'Find $B_{neq}$.'), ('(b)', 'Find $f_{3\\text{dB}}$ and compare it with $B_{neq}$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\int_{-\infty}^{\infty}\frac{\mathrm{d}f}{\bigl(1+(f/f_0)^2\bigr)^2}=f_0\int_{-\infty}^{\infty}\frac{\mathrm{d}u}{(1+u^2)^2}', '$|H|^2=1/(1+(f/f_0)^2)^2$. Put $u=f/f_0$.', mt=0, size=30)
 + step(2, r'\int_{-\infty}^{\infty}\frac{\mathrm{d}u}{(1+u^2)^2}=\int_{-\pi/2}^{\pi/2}\cos^2\theta\,\mathrm{d}\theta=\Bigl[\frac{\theta}{2}+\frac{\sin2\theta}{4}\Bigr]_{-\pi/2}^{\pi/2}=\frac\pi2', 'Put $u=\\tan\\theta$: $\\mathrm{d}u=\\mathrm{d}\\theta/\\cos^2\\theta$ and $1+u^2=1/\\cos^2\\theta$.', size=27)
 + step(3, r'B_{neq}=\frac{\pi f_0/2}{2\cdot1}=\frac{\pi f_0}{4}=\R{785\ \text{Hz}}', 'Divide by $2H_{\\max}^2$ with $H_{\\max}=1$.', size=30)
 + step(4, r'\bigl(1+(f/f_0)^2\bigr)^2=2\ \Rightarrow\ f_{3\text{dB}}=f_0\sqrt{\sqrt2-1}=\R{644\ \text{Hz}}', 'Half power. Here $B_{neq}/f_{3\\text{dB}}=1.22$, closer to $1$ than the $\\pi/2$ of one stage.', size=30),
 aside='Extra example, new numbers. A steeper filter brings B_neq closer to its 3 dB width.')

slide(S, 'Bandpass noise',
 cols(p('A receiver filter that passes a band about a carrier $f_c$ leaves <b>bandpass noise</b>. When $W\\ll f_c$, it looks like a carrier with a slowly wandering envelope and phase.')
      + p('Like any bandpass signal, it is written with two lowpass processes: the <b>in-phase part</b> $n_I(t)$ and the <b>quadrature part</b> $n_Q(t)$.')
      + eq(r'n(t)=n_I(t)\cos(2\pi f_ct)-n_Q(t)\sin(2\pi f_ct)', 'the same form as a bandpass signal in Chapter 2', size=40)
      + p('Mix $n(t)$ with $2\\cos 2\\pi f_ct$ and with $-2\\sin 2\\pi f_ct$, then lowpass filter. The two outputs are $n_I(t)$ and $n_Q(t)$; the next slides show why.')
      + p('The envelope is $\\sqrt{n_I^2+n_Q^2}$; the next slide draws it in violet.', 'tx sm'),
      fig('iqDiag', 720, 360, 'The mixer-and-lowpass split of bandpass noise into its in-phase and quadrature parts.'),
      '1fr', '720px', 44),
 aside='PS 5.3.3.')

slide(S, 'Four properties of the in-phase and quadrature parts',
 p('Let $n(t)$ be zero-mean WSS Gaussian noise in a band of width $2W$ about $f_c$, with $f_c>W$. Four properties of its parts carry into Chapter 6:')
 + cols('<p class="li"><span class="sq">■</span><span><b>1.</b> $n_I$ and $n_Q$ have zero mean, and they are jointly WSS and jointly Gaussian.</span></p>'
        + '<p class="li"><span class="sq">■</span><span><b>2.</b> $P_{n_I}=P_{n_Q}=P_n$.</span></p>',
        '<p class="li"><span class="sq">■</span><span><b>3.</b> $S_{n_I}=S_{n_Q}=S_n(f-f_c)+S_n(f+f_c)$ for $|f|<W$.</span></p>'
        + '<p class="li"><span class="sq">■</span><span><b>4.</b> If $S_n$ is symmetric about $f_c$, then $n_I$ and $n_Q$ are independent.</span></p>', '1fr', '1fr', 48, 'start')
 + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:24px;margin-top:10px">'
 + fig('bpN', 520, 260, 'Bandpass noise $n(t)$ and its envelope (violet).') + fig('bpI', 520, 260, 'Its in-phase part $n_I(t)$, a lowpass process.') + fig('bpQ', 520, 260, 'Its quadrature part $n_Q(t)$, of the same power.') + '</div>'
 + p('<b>Example.</b> Bandpass noise with $P_n=2$ mW has $P_{n_I}=2$ mW. Averaged over a carrier period, $\\cos^2$ and $\\sin^2$ give $\\tfrac12$ each, and the two halves add back to $P_n$.', 'tx sm', style='margin-top:10px'),
 aside='PS 5.3.3. The four properties are stated without proof; property 3 is derived on the next slide.')

slide(S, 'Spectrum of the in-phase part',
 cols(p('Property 1 makes $n_I$ a WSS process, so it has a spectrum. It follows from the mixer. Multiply $n(t)$ by $2\\cos(2\\pi f_ct)$, and write $\\phi=2\\pi f_ct$.')
      + step(1, r'\begin{aligned}2n(t)\cos\phi&=2n_I(t)\cos^2\phi-2n_Q(t)\sin\phi\cos\phi\\&=n_I(t)+n_I(t)\cos2\phi-n_Q(t)\sin2\phi\end{aligned}', 'Use $2\\cos^2\\phi=1+\\cos2\\phi$ and $2\\sin\\phi\\cos\\phi=\\sin2\\phi$. The last two terms sit near $\\pm2f_c$; a lowpass filter keeps $n_I(t)$.', mt=4, size=32),
      p('The mixer output $Z(t)=2n(t)\\cos(2\\pi f_ct)$ is cyclostationary. Average its autocorrelation over one carrier period $T_c$.', 'tx sm')
      + step(2, r'\begin{aligned}\bar R_Z(\tau)&=\frac1{T_c}\int_0^{T_c}4R_n(\tau)\cos\bigl(2\pi f_c(t+\tau)\bigr)\cos(2\pi f_ct)\,\mathrm{d}t\\&=2R_n(\tau)\cos(2\pi f_c\tau)\\\bar S_Z(f)&=S_n(f-f_c)+S_n(f+f_c)\end{aligned}', '$n(t)$ is WSS. Product to sum gives $\\tfrac12\\cos(2\\pi f_c\\tau)$ plus a term in $2t$ that averages to $0$. A cosine shifts the spectrum by $\\pm f_c$ at half height.', mt=4, size=27)
      + step(3, r'\begin{aligned}S_{n_I}(f)&=S_n(f-f_c)+S_n(f+f_c),\quad |f|<W\\P_{n_I}&=\int_{-W}^{W}\bigl[S_n(f-f_c)+S_n(f+f_c)\bigr]\mathrm{d}f\\&=\int_{-\infty}^{\infty}S_n(f)\,\mathrm{d}f=P_n\end{aligned}', 'The lowpass filter multiplies the spectrum by $1$ on $|f|<W$ and $0$ elsewhere, so $S_{n_I}=0$ for $|f|\\ge W$. The two shifted copies are the two bands of $S_n$ brought to zero frequency. $-2\\sin$ gives the same for $n_Q$.', size=27),
      '1fr', '1.3fr', 44, 'start'),
 aside='PS 5.3.3. Shift and add: properties 2 and 3 derived from the mixer.')

slide(S, 'Shift and add: two filters',
 p('White noise of density $N_0/2$ passes one of two ideal filters of gain $1$. $H_1$ passes $|f\\mp f_c|<W$, a band of width $2W$ centred on $f_c$. $H_2$ passes $f_c<|f|<f_c+W$, one side of $f_c$ only.')
 + cols(fig('iq2', 760, 380, 'Filter $H_1$: the bands about $\\pm f_c$ (dashed), shifted by $\\pm f_c$, overlap on all of $|f|<W$ and add to $S_{n_I}=N_0$.')
        + eq(r'H_1:\quad S_{n_I}=N_0,\qquad P=2N_0W', size=34),
        fig('iq3', 760, 380, 'Filter $H_2$: $S_n(f+f_c)$ covers $0<f<W$ and $S_n(f-f_c)$ covers $-W<f<0$. They do not overlap: $S_{n_I}=N_0/2$.')
        + eq(r'H_2:\quad S_{n_I}=\tfrac{N_0}{2},\qquad P=N_0W', size=34), '1fr', '1fr', 48, 'start')
 + p('In both cases $P_{n_I}=P_n$. <b>Example.</b> White noise through $H_1$ has two bands of width $2W$ and height $N_0/2$: $P_n=2\\cdot2W\\cdot N_0/2=2N_0W$, and $P_{n_I}=2N_0W$ too.', 'tx sm', style='margin-top:10px'),
 aside='PS 5.3.3.')

G412 = 'Bandpass noise has $S_n(f)=\\frac{N_0}{2}\\cdot\\frac{|f|-f_c+W}{2W}$ for $f_c-W\\le|f|\\le f_c+W$, and $0$ elsewhere. $N_0/2=10^{-8}$ W/Hz, $f_c=1$ MHz, $W=10$ kHz.'
F412 = [('(a)', 'Find $P_n$.'), ('(b)', 'Find $S_{n_I}(f)$.'), ('(c)', 'Find $P_{n_I}$.')]
example(S, 'Example 5.12: a sloped bandpass spectrum', 'Example 5.12 · part 1 of 3', 'EXAMPLE 5.12', G412, F412, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Each band is a triangle, so $P_n$ is two triangle areas. Then shift and add: move each band to zero frequency, add the two, and integrate.', 'tx sm')
 + step(1, r'\begin{aligned}P_n&=2\cdot\tfrac12\cdot2W\cdot\frac{N_0}{2}=N_0W\\&=2\times10^{-8}\times10^{4}=\R{2\times10^{-4}\ \text{W}}\end{aligned}', 'Each band is a triangle of base $2W$, one at $+f_c$ and one at $-f_c$. The density grows with $|f|$ up to $N_0/2$.', mt=4, size=32),
 below=fig('bpf0', 600, 180, 'Drawn with $f_c=4W$ so both bands show.'),
 aside='Example 5.12, part 1. S_n(f) grows with |f| across each band, drawn with f_c = 4W so both bands show.')

example(S, 'Example 5.12: a sloped bandpass spectrum', 'Example 5.12 · part 2 of 3', 'EXAMPLE 5.12', G412, F412, [1],
 sol('SOLUTION (b)')
 + step(2, r'S_n(f+f_c)=\frac{N_0}{2}\cdot\frac{(f+f_c)-f_c+W}{2W}=\frac{N_0}{2}\cdot\frac{f+W}{2W},\quad|f|<W', 'The upper band moved down: for $|f|<W$, $f+f_c>0$, so $|f+f_c|=f+f_c$. It rises from $0$ at $f=-W$ to $N_0/2$ at $f=W$.', mt=4, size=28)
 + step(3, r'S_n(f-f_c)=\frac{N_0}{2}\cdot\frac{(f_c-f)-f_c+W}{2W}=\frac{N_0}{2}\cdot\frac{W-f}{2W},\quad|f|<W', 'The lower band moved up: $f-f_c<0$, so $|f-f_c|=f_c-f$. The ramp falls across the same interval.', size=28),
 below=fig('bpf1', 600, 180, 'Drawn with $f_c=4W$ so both bands show.'),
 aside='Example 5.12, part 2. One ramp rises and one falls (violet, dashed).')

example(S, 'Example 5.12: a sloped bandpass spectrum', 'Example 5.12 · part 3 of 3', 'EXAMPLE 5.12', G412, F412, [1, 2],
 sol('SOLUTION (b), (c)')
 + step(4, r'\begin{aligned}S_{n_I}(f)&=\frac{N_0}{2}\cdot\frac{(f+W)+(W-f)}{2W}=\R{\frac{N_0}{2}=10^{-8}\ \text{W/Hz}},\ \ |f|<W\\P_{n_I}&=\frac{N_0}{2}\cdot2W=N_0W=\R{2\times10^{-4}\ \text{W}}\end{aligned}', 'Add the two ramps: the $f$ terms cancel. $n_Q(t)$ has the same spectrum and power.', mt=4, size=28)
 + p('<b>Check.</b> $P_{n_I}=P_n$, as property 2 requires. $S_n$ is not symmetric about $f_c$, so property 4, which makes $n_I$ and $n_Q$ independent, does not apply here.', 'tx sm', style='margin-top:8px')
 + err('Use $P_{n_I}=P_n$, not $P_n/2=10^{-4}$ W, for each part. The power is not halved between $n_I$ and $n_Q$.'),
 below=fig('bpf2', 600, 180, 'Drawn with $f_c=4W$ so both bands show.'),
 aside='Example 5.12, part 3. The two ramps add to a flat S_nI(f) = N0/2 on |f| < W.')

example(S, 'An ideal bandpass filter with gain', 'Extra example', 'EXTRA EXAMPLE',
 'White Gaussian noise with $N_0/2=10^{-10}$ W/Hz passes an ideal bandpass filter of gain $2$ over $|f\\mp f_c|<5$ kHz, with $f_c=1$ MHz.',
 [('(a)', 'Find $S_n(f)$ and $P_n$.'), ('(b)', 'Find $S_{n_I}(f)$ and $P_{n_I}$.'), ('(c)', 'Find $P(n_I(t)>5\\ \\text{mV})$.')], [0, 1, 2],
 sol('SOLUTION')
 + step(1, r'\begin{aligned}S_n(f)&=\frac{N_0}{2}\cdot2^2=4\times10^{-10}\ \text{W/Hz}\ \text{(in the passband)}\\P_n&=4\times10^{-10}\times2\times10^4=\R{8\ \mu\text{W}}\end{aligned}', 'Multiply by $|H|^2=4$ in two bands, each $10$ kHz wide.', mt=0, size=27)
 + step(2, r'S_{n_I}(f)=2\times4\times10^{-10}=8\times10^{-10}\ \text{W/Hz},\ \ |f|<5\ \text{kHz};\qquad P_{n_I}=\R{8\ \mu\text{W}}', 'The band is centred on $f_c$, so the two shifted copies overlap and add.', size=27)
 + step(3, r'\sigma=\sqrt{8\times10^{-6}}=2.83\ \text{mV},\qquad P(n_I>5\ \text{mV})=Q\Bigl(\frac{5}{\sqrt8}\Bigr)=Q(1.768)=\R{0.0385}', 'Property 1: $n_I$ is Gaussian with zero mean and variance $P_{n_I}$.', size=26)
 + p('The band is symmetric about $f_c$, so $n_I$ and $n_Q$ are also independent (property 4).', 'tx sm', style='margin-top:8px')
 + err('Square the gain: $|H|^2=4$, not $2$, multiplies the noise density.'),
 aside='Extra example, new numbers.')

example(S, 'The noise in an FM radio IF stage', 'Extra example', 'EXTRA EXAMPLE',
 'An FM receiver at $T=290$ K has an ideal intermediate-frequency (IF) filter of gain $1$ over $200$ kHz about $f_c=10.7$ MHz. Its input is white Gaussian noise with $N_0=kT$.',
 [('(a)', 'Find $P_n$ in watts and in dBm.'), ('(b)', 'Find $S_{n_I}(f)$ and $P_{n_I}$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'N_0=1.38\times10^{-23}\times290=4.00\times10^{-21}\ \text{W/Hz}', 'Thermal noise, $N_0=kT$.', mt=0, size=32)
 + step(2, r'P_n=2\cdot\frac{N_0}{2}\cdot200\ \text{kHz}=N_0\times2\times10^{5}=\R{8.0\times10^{-16}\ \text{W}}=\R{-121\ \text{dBm}}', 'Two bands, at $\\pm f_c$, each $200$ kHz wide and $N_0/2$ high. $10\\log_{10}(8.0\\times10^{-13})=-121$.', size=28)
 + step(3, r'S_{n_I}(f)=2\cdot\frac{N_0}{2}=N_0,\ \ |f|<100\ \text{kHz};\qquad P_{n_I}=N_0\times2\times10^{5}=\R{8.0\times10^{-16}\ \text{W}}', 'The band is centred on $f_c$, so the shifted copies overlap on $|f|<W$ with $W=100$ kHz.', size=27)
 + p('$P_{n_I}=P_n$ (property 2), and the symmetric band makes $n_I$ and $n_Q$ independent (property 4).', 'tx sm', style='margin-top:8px'),
 aside='Extra example, new numbers.')

tryit(S, 'Try it: filtered and bandpass noise on the course site',
 '<p><b>Laboratory: bandpass noise.</b> Pick a bandpass shape. The noise and its envelope are drawn from one record. The spectra show the shift and add that give $S_{n_I}(f)$.</p>'
 '<p><b>Change:</b> switch from the symmetric band to its upper half and watch $S_{n_I}$ drop to half its height.</p>',
 [('The noise bandwidth of an RC filter', 'Integrates $|H|^2$ for $RC=0.1$ ms and finds $P_Y=N_0B_{neq}$.', '$B_{neq}=2500$ Hz, $f_{3\\text{dB}}=1592$ Hz, $P_Y=5.00\\times10^{-6}$ W'),
  ('In-phase and quadrature parts of bandpass noise', 'White noise in $10$ kHz about $40$ kHz, mixed down and lowpass filtered.', '$P_n=2N_0W=2.000\\times10^{-4}$ W; $P_{n_I}$, $P_{n_Q}$ within $3\\,\\%$'),
  ('Shift and add for a sloped spectrum', 'The sloped density of Example 5.12, shifted and added.', '$S_{n_I}=1.000\\times10^{-8}$ W/Hz; $P_n=P_{n_I}=2.000\\times10^{-4}$ W')],
 aside='The laboratory runs on the course site. The Python programs run there; the MATLAB versions run in MATLAB.')
