# Section 1.8: summary of Chapter 1 (chain, results)
part(5)
S = '1.8 · Summary'
opener('1.8', 'Summary of Chapter 1', 'One pulse through every tool of the chapter, six quick predictions, and the results later chapters use.', ['PS 2.1', 'PS 2.2', 'PS 2.3', 'PS 2.5', 'PS 2.6', 'PS 2.7'])

slide(S, 'From signal to spectrum',
 cols(p(r'Follow one $1$ ms pulse through the tools of the chapter.')
      + '<ol class="steps" style="font-size:31px;line-height:1.4;margin:6px 0 16px 0;padding-left:40px">'
        r'<li>Convolution gives the output of an LTI system: $y=x*h$ (1.1).</li>'
        r'<li>The Fourier transform turns it into a product: $Y=XH$ (1.3).</li>'
        r'<li>Bandwidth, energy and power are read off the spectrum (1.4, 1.5).</li>'
        r'<li>A bandpass signal is carried by its complex envelope $\tilde{x}(t)$ (1.7).</li></ol>'
      + box('The thread', r'<p>The next two chapters send a lowpass message on a carrier. Its bandwidth, its power and the filters it meets are all found with these tools.</p>', 'green')
      + p(r'<b>Example.</b> A $2$ ms rectangular pulse has the spectrum $T\operatorname{sinc}(fT)$, with $\operatorname{sinc}(x)=\sin(\pi x)/(\pi x)$. Its first zero is at $1/T=500$ Hz, so a lowpass filter that keeps exactly the main lobe has cutoff $500$ Hz.', 'tx sm f'),
      fig('chF', 680, 265, r'The spectrum $|\operatorname{sinc}(f)|$ of the $1$ ms pulse (dashed) through an ideal lowpass filter of $1$ kHz, which keeps the main lobe.')
      + fig('chC', 680, 265, r'The filtered pulse on a carrier at $5$ kHz: two half copies at $\pm5$ kHz.', style='margin-top:8px'),
      '1fr', '680px', 40),
 aside='Summary: the chapter as one chain.')

RES = [
 ('Output of an LTI system in time', r'$y(t)=x(t)*h(t)=\int x(\tau)h(t-\tau)\,\mathrm{d}\tau$, with $h(t)$ the response to $\delta(t)$', '1.1', 'PS 2.1.5'),
 ('An impulse inside an integral', r'it sifts: $\int x(t)\delta(t-t_0)\,\mathrm{d}t=x(t_0)$', '1.1', 'PS 2.1.3'),
 ('Fourier-series coefficients', r'$x_n=\tfrac{1}{T_0}\int_{T_0}x(t)e^{-j2\pi nt/T_0}\,\mathrm{d}t$; through an LTI system each line is scaled by $H(n/T_0)$', '1.2', 'PS 2.2.1, 2.2.2'),
 ('Transform of a pulse', r'$\Pi(t/T)\leftrightarrow T\operatorname{sinc}(fT)$, $\operatorname{sinc}(x)=\sin(\pi x)/(\pi x)$; first zero at $1/T$', '1.3', 'PS 2.3.1'),
 ('A delay and duality', r'$x(t-t_0)\leftrightarrow e^{-j2\pi ft_0}X(f)$, and $X(t)\leftrightarrow x(-f)$', '1.3', 'PS 2.3.2'),
 ('A carrier', r'$x(t)\cos(2\pi f_ct)\leftrightarrow\tfrac12X(f-f_c)+\tfrac12X(f+f_c)$', '1.3', 'PS 2.3.2'),
 ('A filter in frequency', r'it multiplies: $Y(f)=X(f)H(f)$; an ideal filter keeps its band and removes the rest', '1.3, 1.4', 'PS 2.3.4'),
 ('Bandwidth measures', r'absolute, null-to-null or main lobe, $3$ dB, and RMS: $W_{\text{rms}}^2=\int f^2|G|^2\,\mathrm{d}f\big/\!\int|G|^2\,\mathrm{d}f$', '1.4', 'PS 2.3.1, 2.3.4'),
 ('Energy from the spectrum', r"Rayleigh: $\mathcal{E}_x=\int|X(f)|^2\,\mathrm{d}f$; $\mathcal{G}_x(f)=|X(f)|^2$ is the transform of $R_x(\tau)$", '1.5', 'PS 2.5.1'),
 ('Power through a filter', r'$S_y(f)=|H(f)|^2S_x(f)$ and $P=\int S(f)\,\mathrm{d}f$; a periodic signal has $P_x=\sum|x_n|^2$', '1.5', 'PS 2.2.3, 2.5.2'),
 ('The Hilbert transform', r'$\mathcal{F}[\hat{x}]=-j\operatorname{sgn}(f)X(f)$: positive frequencies $90^\circ$ late, negative ones $90^\circ$ early; $\cos\to\sin$ ($f_0>0$) and $\hat{\hat{x}}=-x$ (no DC)', '1.6', 'PS 2.6'),
 ('A bandpass signal by lowpass signals', r'$x=x_I\cos(2\pi f_ct)-x_Q\sin(2\pi f_ct)=\operatorname{Re}[\tilde{x}e^{j2\pi f_ct}]$, with $\tilde{x}=x_I+jx_Q=Ve^{j\theta}$', '1.7', 'PS 2.7')]
for k, (a, b) in enumerate([(0, 6), (6, 12)]):
    rows = ''.join(f'<tr><td>{q}</td><td>{r}</td><td style="white-space:nowrap">{sec}</td><td style="white-space:nowrap">{an}</td></tr>' for q, r, sec, an in RES[a:b])
    extra = box('Method', '<p>Move to the frequency domain whenever a system or a carrier is involved. Read the bandwidth, the energy or the power from the spectrum. Write a bandpass signal by its complex envelope. Chapter 2 uses these steps for amplitude modulation.</p>', 'green', style='margin-top:22px') if k else ''
    slide(S, f'Summary of results ({k + 1}/2)',
     f'<table class="tbl2"><tr><th>Result</th><th>Statement</th><th>Section</th><th>Textbook</th></tr>{rows}</table>' + extra,
     aside='Summary of the results of Chapter 1, the same table as the chapter summary in the appendix of the notes.',
     sstyle='justify-content:flex-start;padding-top:8px')
