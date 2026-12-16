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
