# Section 4.7: summary
part(7)
S = '4.7 · Summary'
opener('4.7', 'Summary', 'The noise chain of a receiver, six quick predictions, and the results of the chapter.', ['PS 5'])

slide(S, 'The noise chain',
 cols(p('One chain carries white noise from the receiver input to the demodulator. It joins the results of the chapter in four steps:')
      + '<p class="li"><span class="sq">■</span><span><b>1.</b> Thermal noise is modelled as white and Gaussian: $S_{n_w}(f)=N_0/2$.</span></p>'
      + '<p class="li"><span class="sq">■</span><span><b>2.</b> A filter shapes it: $S_n(f)=\\tfrac{N_0}{2}|H(f)|^2$, still Gaussian.</span></p>'
      + '<p class="li"><span class="sq">■</span><span><b>3.</b> Its power is $N_0B_{neq}H_{\\max}^2$.</span></p>'
      + '<p class="li"><span class="sq">■</span><span><b>4.</b> Shift and add gives $S_{n_I}=S_{n_Q}$, each with power $P_n$.</span></p>'
      + p('<b>Example.</b> An ideal receiver filter passes $2W$ about $f_c$ with gain $1$. Then $P_{n_I}=P_n=2\\cdot2W\\cdot N_0/2=2N_0W$.', 'tx sm', style='margin-top:14px'),
      fig('chain', 1000, 280, 'White Gaussian noise passes the receiver filter and becomes bandpass noise $n(t)$. Two mixers and lowpass filters split it into $n_I(t)$ and $n_Q(t)$.')
      + box('Next chapter', '<p>Chapter 5 adds this noise to an AM or FM signal at the receiver input. The output signal-to-noise ratio then follows from $P_n$ and the demodulator.</p>', 'green', style='margin-top:20px'),
      '1fr', '1000px', 40, 'start'),
 aside='The noise chain: the results of the chapter in the order Chapter 5 uses them.')

QK = [
 ('Gaussian tail', '$X\\sim\\mathcal N(3,4)$. Is $P(X>7)$ equal to $Q(1)$, $Q(2)$ or $Q(4)$?', '$Q(2)$: $\\sigma=2$, so $P(X>7)=Q\\big((7-3)/2\\big)$.'),
 ('Random phase', '$5\\cos(2\\pi f_0t+\\Theta)$, $\\Theta$ uniform on $[0,2\\pi)$. Is $R_X(0)$ equal to $5$, $12.5$ or $25$?', '$12.5$: $R_X(\\tau)=\\tfrac{25}{2}\\cos(2\\pi f_0\\tau)$.'),
 ('Autocorrelation', 'A WSS process has $R_X(\\tau)=9e^{-|\\tau|}$. What is the largest value of $|R_X(\\tau)|$?', '$9$, at $\\tau=0$: $|R_X(\\tau)|\\le R_X(0)$.'),
 ('Mean through a filter', 'A WSS input with $m_X=4$ passes a filter with $H(0)=0.5$. Is the output mean $2$, $4$ or $8$?', '$2$: $m_Y=m_XH(0)$.'),
 ('Filtered white noise', '$N_0/2=10^{-6}$ W/Hz through an ideal lowpass filter of $W=1$ kHz. Is the power $1$, $2$ or $4$ mW?', '$2$ mW: $P=N_0W=2\\times10^{-6}\\times10^3$ W.'),
 ('Quadrature part', 'Bandpass noise has $P_n=8$ mW. Is the power of $n_Q(t)$ equal to $4$, $8$ or $16$ mW?', '$8$ mW: $P_{n_Q}=P_{n_I}=P_n$.')]
slide(S, 'Quick check',
 p('Predict each answer first; no calculation on paper.', 'tx sm')
 + '<div class="qk">' + ''.join(card(h, f'<p>{q}</p><p class="a f">{a}</p>') for h, q, a in QK) + '</div>',
 aside='Six predictions on the chapter, before the summary.')

RES = [
 ("Total probability and Bayes' rule", '$P(E)=\\sum_iP(E_i)P(E|E_i)$ over a partition with $P(E_i)>0$; $P(E_j|E)=P(E_j)P(E|E_j)/P(E)$', 'PS 5.1.2'),
 ('A Gaussian probability', 'For $X\\sim\\mathcal N(m,\\sigma^2)$: $P(X>x)=Q\\big((x-m)/\\sigma\\big)$, $Q(-x)=1-Q(x)$', 'PS 5.1.3'),
 ('Mean and autocorrelation', '$m_X(t)=E[X(t)]$ and $R_X(t_1,t_2)=E[X(t_1)X(t_2)]$, averages over the ensemble', 'PS 5.2.1'),
 ('Random-phase sinusoid', '$A\\cos(2\\pi f_0t+\\Theta)$, $\\Theta$ uniform on $[0,2\\pi)$: $m_X=0$, $R_X(\\tau)=\\tfrac{A^2}{2}\\cos(2\\pi f_0\\tau)$; a random amplitude independent of $\\Theta$ gives $\\tfrac{E[A^2]}{2}\\cos(2\\pi f_0\\tau)$', 'PS 5.2.1'),
 ('Wide-sense stationary', '$m_X$ constant and $R_X$ a function of $\\tau=t_1-t_2$ only; then $R_X$ is even and $|R_X(\\tau)|\\le R_X(0)=P_X$', 'PS 5.2.2'),
 ('Sum of two processes', 'Jointly WSS: $R_Z=R_X+R_Y+R_{XY}+R_{YX}$ and $S_Z=S_X+S_Y+2\\operatorname{Re}S_{XY}$; the cross terms vanish for uncorrelated zero-mean processes', 'PS 5.2.3, 5.2.6'),
 ('An LTI system', 'WSS input: $m_Y=m_XH(0)$, $R_{XY}=R_X*h(-\\tau)$, $R_Y=R_X*h(\\tau)*h(-\\tau)$', 'PS 5.2.4'),
 ('Power spectral density', '$S_X(f)=\\mathcal F[R_X(\\tau)]$ for a WSS process; $P_X=R_X(0)=\\int S_X(f)\\,\\mathrm{d}f$', 'PS 5.2.5'),
 ('A filter and a spectrum', '$S_Y(f)=S_X(f)|H(f)|^2$ and $S_{XY}(f)=S_X(f)H^*(f)$', 'PS 5.2.5'),
 ('White Gaussian noise', 'Zero mean, Gaussian, $S_n(f)=N_0/2$, $R_n(\\tau)=\\tfrac{N_0}{2}\\delta(\\tau)$; $N_0=kT$ for thermal noise; samples at different times are independent', 'PS 5.3.1, 5.3.2'),
 ('Equivalent noise bandwidth', '$B_{neq}=\\int|H(f)|^2\\mathrm{d}f/(2H_{\\max}^2)$; filtered white noise has power $N_0B_{neq}H_{\\max}^2$; an RC lowpass has $B_{neq}=1/(4RC)$', 'PS 5.3.3'),
 ('Bandpass noise', '$n=n_I\\cos2\\pi f_ct-n_Q\\sin2\\pi f_ct$; $S_{n_I}=S_{n_Q}=S_n(f-f_c)+S_n(f+f_c)$ on $|f|<W$; $P_{n_I}=P_{n_Q}=P_n$', 'PS 5.3.3')]
for k, (a, b) in enumerate([(0, 6), (6, 12)]):
    rows = ''.join(f'<tr><td>{q}</td><td>{r}</td><td style="white-space:nowrap">{an}</td></tr>' for q, r, an in RES[a:b])
    extra = box('Method', '<p>Find the mean and the autocorrelation, check that the process is WSS, and transform to $S_X(f)$. Multiply by $|H(f)|^2$ at each filter and integrate for the power. Shift and add for the in-phase and quadrature parts.</p>', 'green', style='margin-top:20px') if k else ''
    slide(S, f'Summary of results ({k + 1}/2)',
     f'<table class="tbl2"><tr><th>Question</th><th>Result</th><th>Textbook</th></tr>{rows}</table>' + extra,
     aside='Summary of the results of Chapter 4, the same table as the chapter summary in the appendix of the notes.',
     sstyle='justify-content:flex-start;padding-top:8px')

PJ = [
 ('The central limit theorem with dice', 'Roll one die many times, then sums of two, three and ten dice. Draw each histogram with the Gaussian of the same mean and variance, and count how often a sum passes its mean by two standard deviations.', 'The histogram turns bell-shaped within a few dice; the far tail stays shorter than the Gaussian one.'),
 ('The noise spectrum of a microphone', 'Record ten seconds of silence with the gain fixed. Average the squared FFTs of short blocks, plot in decibels, and integrate.', 'A flat floor with narrow lines at the mains frequency and its multiples; the area matches the mean square.'),
 ('Bandpass noise in software', 'Keep a band of white Gaussian noise about $f_c$, mix with $2\\cos$ and $-2\\sin$, lowpass filter, and compare powers and spectra. Repeat with a one-sided band.', 'The three powers agree; the one-sided band gives spectra of half the height over the same width.'),
 ('The noise bandwidth of a real filter', 'Play white noise through a filter, divide the output spectrum by the input spectrum, integrate and divide by twice the peak.', 'For one RC stage $B_{neq}$ is near $\\pi/2$ times the $3$ dB bandwidth; steeper filters bring the two closer.')]
slide(S, 'Projects to try',
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">' + ''.join(card(h, f'<p>{a}</p><p><b>Look for:</b> {b}</p>') for h, a, b in PJ) + '</div>',
 aside='Optional projects on recorded and computed signals; the full steps are on the course site.')
