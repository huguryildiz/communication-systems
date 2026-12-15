# Summary of Part 1: the results of Sections 1.1 to 1.3 and the method
part(7)
S = 'Summary of Part 1'

# Question, result, textbook anchor
RES = [
 ('Output of an LTI system in time', '$y(t)=x(t)*h(t)=\\int x(\\tau)h(t-\\tau)\\,\\mathrm{d}\\tau$, with $h(t)$ the response to $\\delta(t)$', 'PS 2.1.5'),
 ('An impulse inside an integral', 'it sifts: $\\int x(t)\\delta(t-t_0)\\,\\mathrm{d}t=x(t_0)$', 'PS 2.1.3'),
 ('Causal and stable', 'causal: $h(t)=0$ for $t<0$; stable: $\\int|h(t)|\\,\\mathrm{d}t<\\infty$', 'PS 2.1.4'),
 ('Fourier-series coefficients', '$x_n=\\tfrac{1}{T_0}\\int_{T_0}x(t)e^{-j2\\pi nt/T_0}\\,\\mathrm{d}t$; for a real signal $x_{-n}=x_n^*$', 'PS 2.2.1'),
 ('A periodic signal through an LTI system', 'each line is scaled: $y_n=x_n\\,H(n/T_0)$', 'PS 2.2.2'),
 ('Transform and inverse', '$X(f)=\\int x(t)e^{-j2\\pi ft}\\,\\mathrm{d}t$, $x(t)=\\int X(f)e^{j2\\pi ft}\\,\\mathrm{d}f$', 'PS 2.3.1'),
 ('Transform of a pulse', '$\\Pi(t/T)\\leftrightarrow T\\operatorname{sinc}(fT)$, first zero at $1/T$; $\\Lambda(t)\\leftrightarrow\\operatorname{sinc}^2(f)$', 'PS 2.3.1'),
 ('Delay and duality', '$x(t-t_0)\\leftrightarrow e^{-j2\\pi ft_0}X(f)$; $X(t)\\leftrightarrow x(-f)$', 'PS 2.3.2'),
 ('A carrier on a signal', '$x(t)\\cos(2\\pi f_ct)\\leftrightarrow\\tfrac12X(f-f_c)+\\tfrac12X(f+f_c)$', 'PS 2.3.2'),
 ('A filter in frequency', 'it multiplies: $Y(f)=X(f)H(f)$; an ideal filter keeps its band and removes the rest', 'PS 2.3.4'),
 ('Energy from the spectrum', 'Rayleigh: energy $\\int|x(t)|^2\\,\\mathrm{d}t=\\int|X(f)|^2\\,\\mathrm{d}f$', 'PS 2.3.2'),
 ('Transform of a periodic signal', '$X(f)=\\sum_n x_n\\,\\delta(f-n/T_0)$: impulses at the harmonics', 'PS 2.3.3')]

for k, (a, b) in enumerate([(0, 6), (6, 12)]):
    # One table per slide; the method box closes the second one
    rows = ''.join(f'<tr><td>{q}</td><td>{r}</td><td style="white-space:nowrap">{an}</td></tr>' for q, r, an in RES[a:b])
    extra = box('Method', '<p>For a system, find $h(t)$ or $H(f)$ first. For a periodic signal, find the lines $x_n$ and scale each by $H(n/T_0)$. For a pulse, start from a known pair and apply the properties: delay, scaling, a carrier, a product. Check the answer at one point: $X(0)$ is the area of $x(t)$, and $x(0)$ is the area of $X(f)$.</p>', style='margin-top:18px') if k else ''
    slide(S, f'Summary of Part 1 ({k + 1}/2)',
     f'<table class="tbl2"><tr><th>Question</th><th>Result</th><th>Textbook</th></tr>{rows}</table>' + extra,
     aside='Summary of the results of Sections 1.1 to 1.3, from the chapter summary in the appendix of the notes. Part 2 continues with bandwidth, power, filters, the Hilbert transform and bandpass signals.',
     sstyle='justify-content:flex-start;padding-top:8px')
