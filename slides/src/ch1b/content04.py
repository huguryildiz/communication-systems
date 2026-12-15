# Section 1.7: lowpass and bandpass signals
part(4)
S = '1.7 · Lowpass and bandpass signals'
opener('1.7', 'Lowpass and bandpass signals', 'A signal on a carrier, written with two slow signals and one complex envelope.', ['PS 2.6', 'PS 2.7'])

slide(S, 'Lowpass and bandpass signals',
 cols(p(r'Amplitude and angle modulation put a message on a carrier. The result lives in a narrow band around $\pm f_c$, far from $f=0$.')
      + box('Lowpass and bandpass', r'<p>A <b>lowpass</b> signal has its spectrum around $f=0$. A <b>bandpass</b> signal has it in a band of width $2W$ around $\pm f_c$, with $W\ll f_c$.</p>')
      + p(r'A bandpass signal is a carrier whose <b>envelope</b> $V(t)\ge0$ and <b>phase</b> $\theta(t)$ change slowly compared with $\cos(2\pi f_ct)$. Where $V=0$ the phase is undefined and may jump.')
      + eq(r'x(t)=V(t)\cos\big(2\pi f_ct+\theta(t)\big)', size=40)
      + p(r'<b>Example.</b> An FM station at $f_c=98$ MHz fills about $200$ kHz: $W=100$ kHz is far below $f_c$, so the signal is bandpass.', 'tx sm f'),
      fig('bSpec', 680, 265, r'A bandpass spectrum: two blocks of width $2W$ at $\pm f_c$, here $f_c=8$ kHz and $W=1.5$ kHz.')
      + fig('bWave', 680, 265, r'A bandpass waveform inside its envelope $\pm V(t)$ (dashed), $t$ in ms.', style='margin-top:8px'),
      '1fr', '680px', 40),
 aside='PS 2.7. Lowpass and bandpass signals.')

slide(S, 'In-phase and quadrature components',
 cols(p(r'Expand the cosine of a sum. Two slow signals multiply two carriers that are $90^\circ$ apart.')
      + step(1, r'\begin{aligned}x(t)&=V(t)\cos\big(2\pi f_ct+\theta(t)\big)\\&=V\cos\theta\,\cos(2\pi f_ct)-V\sin\theta\,\sin(2\pi f_ct)\end{aligned}', r'Use $\cos(a+b)=\cos a\cos b-\sin a\sin b$.', size=32, mt=6)
      + step(2, r'x(t)=\R{x_I(t)\cos(2\pi f_ct)-x_Q(t)\sin(2\pi f_ct)}', r'Name the <b>in-phase component</b> $x_I=V\cos\theta$ and the <b>quadrature component</b> $x_Q=V\sin\theta$. Both are lowpass.', size=32)
      + step(3, r'x_I^2+x_Q^2=V^2(\cos^2\theta+\sin^2\theta)=V^2', r'So $V=\sqrt{x_I^2+x_Q^2}$, and, for $V>0$, $\theta$ is the angle of the point $(x_I,x_Q)$.', size=32),
      box('Example', r'<p>$x(t)=3\cos(2\pi f_ct+\pi/2)$ has $V=3$ and $\theta=\pi/2$.</p><p>$x_I=3\cos(\pi/2)=0$ and $x_Q=3\sin(\pi/2)=3$.</p><p>Check: $0\cdot\cos-3\sin(2\pi f_ct)=-3\sin(2\pi f_ct)=3\cos(2\pi f_ct+\pi/2)$.</p>', 'green')
      + err(r'Forgetting the minus sign. The quadrature term enters as $-x_Q\sin(2\pi f_ct)$.'),
      '1fr', '560px', 44, 'start'),
 aside='PS 2.7. Envelope and phase, in-phase and quadrature.')

slide(S, 'The complex envelope',
 cols(p(r'Join the two lowpass components into one complex lowpass signal, the <b>complex envelope</b> $\tilde{x}(t)$. It holds the whole bandpass signal.')
      + eq(r'\tilde{x}(t)=x_I(t)+jx_Q(t)=V(t)\,e^{j\theta(t)},\qquad x(t)=\operatorname{Re}\big[\tilde{x}(t)\,e^{j2\pi f_ct}\big]', r'$V=|\tilde{x}|$ and, where $\tilde{x}\neq0$, $\theta=\angle\tilde{x}$.', size=32)
      + p(r'Check the second equality by multiplying out, with $\phi=2\pi f_ct$ and $j^2=-1$.', 'tx sm')
      + step(1, r'\begin{aligned}\tilde{x}\,e^{j\phi}&=(x_I+jx_Q)(\cos\phi+j\sin\phi)\\&=x_I\cos\phi-x_Q\sin\phi+j(x_I\sin\phi+x_Q\cos\phi)\end{aligned}', r'The real part is $x_I\cos\phi-x_Q\sin\phi$, the in-phase and quadrature form of $x(t)$.', size=30, mt=6),
      box('Example', r'<p>A constant complex envelope $\tilde{x}=3e^{j\pi/2}=3j$ has $x_I=0$ and $x_Q=3$.</p><p>So $x(t)=x_I\cos\phi-x_Q\sin\phi=-3\sin(2\pi f_ct)$.</p>', 'green')
      + err(r'Reading $x(t)=\operatorname{Re}[\tilde{x}]$. The carrier $e^{j2\pi f_ct}$ must multiply $\tilde{x}$ before the real part is taken.'),
      '1fr', '540px', 44, 'start'),
 aside='PS 2.6, PS 2.7. The complex envelope, also called the lowpass equivalent.')

slide(S, 'The spectrum of the complex envelope',
 cols(step(2, r'x(t)=\tfrac12\tilde{x}(t)\,e^{j2\pi f_ct}+\tfrac12\tilde{x}^*(t)\,e^{-j2\pi f_ct}', r'Use $\operatorname{Re}[w]=\tfrac12(w+w^*)$ with $w=\tilde{x}e^{j2\pi f_ct}$.', size=32, mt=0)
      + step(3, r'X(f)=\tfrac12\tilde{X}(f-f_c)+\tfrac12\tilde{X}^*(-f-f_c)', r'From 1.3: the frequency shift, and conjugation $\tilde{x}^*(t)\leftrightarrow\tilde{X}^*(-f)$. The second term sits at $-f_c$.', size=32)
      + step(4, r'\begin{aligned}X(f)&=\tfrac12\tilde{X}(f-f_c),\quad f>0\\ \tilde{X}(f)&=\R{2X(f+f_c)\,u_{-1}(f+f_c)}\end{aligned}', r'$\tilde{X}$ is zero outside $|f|<W$ and $f_c>W$, so only the first term is nonzero for $f>0$. Replace $f$ by $f+f_c$.', size=32)
      + p(r'<b>Example.</b> $X(f)$ fills $95<|f|<105$ kHz and $f_c=100$ kHz. $\tilde{X}(f)=2X(f+f_c)\,u_{-1}(f+f_c)$ keeps only the band at $+f_c$ and moves it down: it fills $|f|<5$ kHz.', 'tx sm f'),
      fig('cX', 600, 270, r'$|X(f)|$: the band at $\pm f_c$, $f_c=8$ kHz.')
      + fig('cXt', 600, 270, r'$|\tilde{X}(f)|$: twice the positive band, moved down by $f_c$, $2W$ wide.', style='margin-top:8px'),
      '1fr', '600px', 40),
 aside='PS 2.7. The spectrum of the complex envelope. The highest frequency in the complex envelope is W.')

slide(S, 'The complex envelope from the Hilbert transform',
 cols(p(r'The Hilbert transform of 1.6 gives a second route. The <b>analytic signal</b> $z(t)=x(t)+j\hat{x}(t)$ keeps the positive-frequency part of $X(f)$ with twice the height and removes the negative part.')
      + step(5, r'\begin{aligned}Z(f)&=X(f)+j\big[-j\operatorname{sgn}(f)\big]X(f)=\big[1+\operatorname{sgn}(f)\big]X(f)\\&=2X(f)\,u_{-1}(f)=\tilde{X}(f-f_c)\end{aligned}', r'$j(-j)=1$. The bracket is $2$ for $f>0$ and $0$ for $f<0$. The last step is Step 4 shifted up by $f_c$.', size=30, mt=6)
      + step(6, r'z(t)=\tilde{x}(t)\,e^{j2\pi f_ct}\ \Rightarrow\ \R{\tilde{x}(t)=\big[x(t)+j\hat{x}(t)\big]\,e^{-j2\pi f_ct}}', r'From 1.3: $\tilde{x}(t)e^{j2\pi f_ct}\leftrightarrow\tilde{X}(f-f_c)$.', size=30)
      + p(r'So $V(t)=|z(t)|=\sqrt{x^2+\hat{x}^2}$: the envelope comes from $x$ and its Hilbert transform alone.', 'tx sm f'),
      fig('cX', 600, 265, r'$|X(f)|$ of a real bandpass signal, $f_c=8$ kHz.')
      + fig('cZ', 600, 265, r'$|Z(f)|$: the negative half removed, the positive half doubled. Moved down by $f_c$ it is $|\tilde{X}(f)|$.', style='margin-top:8px'),
      '1fr', '600px', 40),
 aside='PS 2.6, PS 2.7. The textbook does not build the complex envelope from the Hilbert transform; this link is added.')

GIV = r'$s(t)=2\cos(4\pi t)\cos(100\pi t+\pi/3)$, with $t$ in s.'
FND = [('(a)', 'Find $s_I(t)$ and $s_Q(t)$.'), ('(b)', 'Find the envelope $V(t)$ and $|S(f)|$.')]
example(S, 'Example 1.13: in-phase, quadrature and envelope', 'Example 1.13 · part 1 of 2', 'EXAMPLE 1.13', GIV, FND, [0],
 sol('SOLUTION (a)')
 + p(r'<b>Method.</b> Expand the carrier with the cosine of a sum and match $s_I\cos(2\pi f_ct)-s_Q\sin(2\pi f_ct)$, with $f_c=50$ Hz.', 'tx sm')
 + step(1, r'\begin{aligned}\cos\big(100\pi t+\tfrac\pi3\big)&=\cos\tfrac\pi3\cos(100\pi t)-\sin\tfrac\pi3\sin(100\pi t)\\&=\tfrac12\cos(100\pi t)-\tfrac{\sqrt3}{2}\sin(100\pi t)\end{aligned}', r'$\cos\tfrac\pi3=\tfrac12$ and $\sin\tfrac\pi3=\tfrac{\sqrt3}{2}$.', mt=4, size=30)
 + step(2, r'\begin{aligned}s(t)&=\cos(4\pi t)\cos(100\pi t)-\sqrt3\cos(4\pi t)\sin(100\pi t)\\ s_I(t)&=\R{\cos(4\pi t)},\qquad s_Q(t)=\R{\sqrt3\cos(4\pi t)}\end{aligned}', r'Multiply Step 1 by $2\cos(4\pi t)$ and compare; $100\pi t=2\pi(50)t$.', size=30)
 + err(r'Dropping the $\pi/3$ and writing $s_Q=0$. The phase splits $s(t)$ between both components.'),
 aside='Example 1.13, part 1. PS 2.7.')

example(S, 'Example 1.13: in-phase, quadrature and envelope', 'Example 1.13 · part 2 of 2', 'EXAMPLE 1.13', GIV, FND, [1],
 sol('SOLUTION (b)')
 + step(3, r'V(t)=\sqrt{s_I^2+s_Q^2}=\sqrt{\cos^2(4\pi t)+3\cos^2(4\pi t)}=\R{2|\cos(4\pi t)|}', 'The root of a square is a magnitude: the envelope is never negative.', mt=0, size=30)
 + step(4, r'\begin{aligned}s(t)&=\cos\big(2\pi\,52\,t+\tfrac\pi3\big)+\cos\big(2\pi\,48\,t+\tfrac\pi3\big)\\|S(f)|&:\ \R{\text{impulses of weight }0.5\ \text{at}\ \pm48,\ \pm52\ \text{Hz}}\end{aligned}', r'$2\cos a\cos b=\cos(a+b)+\cos(a-b)$, with $104\pi=2\pi\,52$. Each cosine of amplitude $1$ gives two lines of magnitude $\tfrac12$.', size=30)
 + cols(p(r'<b>Check.</b> The message $2\cos(4\pi t)$ has lines of $1$ at $\pm2$ Hz. Each moves to $\pm f_c$ at half height: $0.5$ at $50\pm2$ Hz.', 'tx sm'),
        fig('exCenv', 560, 240, r'$|S(f)|$: four lines of $0.5$; $\pm f_c$ dotted.'), '1fr', '560px', 20),
 aside='Example 1.13, part 2.', panel_cls='long')

GIV = r'$x(t)=\cos(2\pi\,990t)+2\cos(2\pi\,1010t)$, with $t$ in s, is taken as bandpass about $f_c=1$ kHz.'
FND = [('(a)', 'Find $\\tilde{x}(t)$ from the spectrum.'), ('(b)', 'Find $x_I(t)$, $x_Q(t)$ and the range of $V(t)$.')]
example(S, 'Two tones around a carrier', 'Extra example · part 1 of 2', 'EXTRA EXAMPLE', GIV, FND, [0],
 sol('SOLUTION (a)')
 + p(r'<b>Method.</b> Use $\tilde{X}(f)=2X(f+f_c)u_{-1}(f+f_c)$: keep the lines at $f>0$, double them, move them down by $1000$ Hz.', 'tx sm')
 + step(1, r'X(f)=\tfrac12\delta(f\mp990)+1\,\delta(f\mp1010)', r'Each cosine gives two lines of half its amplitude; $\delta(f\mp a)$ means $\delta(f-a)+\delta(f+a)$.', mt=4, size=30)
 + cols(step(2, r'\begin{aligned}\tilde{X}(f)&=2\big[\tfrac12\delta(f+10)+\delta(f-10)\big]\\&=\delta(f+10)+2\,\delta(f-10)\\ \tilde{x}(t)&=\R{e^{-j2\pi10t}+2e^{j2\pi10t}}\end{aligned}', r'$990-1000=-10$ and $1010-1000=+10$. From 1.3: $\delta(f-f_0)\leftrightarrow e^{j2\pi f_0t}$.', size=30),
        fig('exTwoEnv', 400, 280, r'$\tilde{X}(f)$: weights $1$ at $-10$ Hz and $2$ at $+10$ Hz.'), '1fr', '400px', 20),
 aside='Extra example, new numbers. PS 2.7.')

example(S, 'Two tones around a carrier', 'Extra example · part 2 of 2', 'EXTRA EXAMPLE', GIV, FND, [1],
 sol('SOLUTION (b)')
 + step(3, r'\begin{aligned}\tilde{x}(t)&=\big[\cos\phi-j\sin\phi\big]+2\big[\cos\phi+j\sin\phi\big],\quad\phi=2\pi10t\\&=3\cos\phi+j\sin\phi\end{aligned}', "Euler's formula on each exponential.", mt=0, size=30)
 + cols(step(4, r'x_I(t)=\R{3\cos(2\pi10t)},\qquad x_Q(t)=\R{\sin(2\pi10t)}', 'The real and imaginary parts.', size=30)
        + step(5, r'V(t)=\sqrt{9\cos^2\phi+\sin^2\phi}=\sqrt{1+8\cos^2\phi}', r'$V$ runs from $\R{1}$ (at $\cos\phi=0$) to $\R{3}$ (at $\cos\phi=\pm1$).', size=30)
        + err(r'Taking $x_I=\cos(2\pi990t)$. The components are slow: they hold only the $\pm10$ Hz offsets.'),
        fig('exPath', 420, 330, r'The path of $\tilde{x}(t)$ in the plane $(x_I,x_Q)$: an ellipse, once every $0.1$ s.'), '1fr', '420px', 20),
 aside='Extra example, part 2.')

GIV = r'$x(t)=2\cos(2\pi\,990t)$ is taken as bandpass about $f_c=1$ kHz.'
FND = [('(a)', 'Find $\\tilde{x}(t)$, $x_I(t)$ and $x_Q(t)$.'), ('(b)', 'Find $V(t)$ and $\\theta(t)$.')]
example(S, 'A tone below the carrier', 'Extra example', 'EXTRA EXAMPLE', GIV, FND, [0, 1],
 sol('SOLUTION')
 + p(r'<b>Method.</b> Write the frequency as $f_c$ plus an offset, then read off $V$ and $\theta$.', 'tx sm')
 + step(1, r'x(t)=2\cos\big(2\pi f_ct-2\pi\,10t\big)\ \Rightarrow\ V=\R{2},\quad\theta(t)=\R{-2\pi\,10t}', r'$990=1000-10$. The envelope is constant; the phase falls steadily.', mt=4, size=30)
 + step(2, r'\tilde{x}(t)=Ve^{j\theta}=\R{2e^{-j2\pi10t}}', r'A tone $10$ Hz below $f_c$ is a phasor that turns clockwise at $10$ turns a second.', size=30)
 + step(3, r'x_I=2\cos(2\pi10t),\qquad x_Q=\R{-2\sin(2\pi10t)}', r'$x_I=V\cos\theta$ and $x_Q=V\sin\theta$, with $\sin(-a)=-\sin a$.', size=30)
 + p(r'<b>Check.</b> $x_I\cos\phi_c-x_Q\sin\phi_c=2\cos(\phi_c-a)$, with $\phi_c=2\pi f_ct$ and $a=2\pi10t$.', 'tx sm', style='margin-top:8px')
 + err(r'Writing $x_Q=+2\sin(2\pi10t)$. A tone below $f_c$ gives a negative offset, so $x_Q$ changes sign.'),
 aside='Extra example, new numbers. PS 2.7.', panel_cls='long')

tryit(S, 'Try it: the complex envelope',
 r'<p><b>Shows:</b> a $1$ kHz tone message entering $\tilde{x}$ as DSB (suppressed carrier), AM, SSB or PM (phase modulation); the waveform with its envelope, and the path of $\tilde{x}(t)$.</p><p><b>Change:</b> the carrier from $4$ to $20$ kHz; the AM index $a$ or the PM phase deviation from $0$ to $2$ rad.</p><p><b>Predict, then check:</b> DSB traces a segment of the real axis, AM a segment from $1-a$ to $1+a$, SSB the unit circle, PM an arc of it with $V=1$.</p>',
 [('bp-iq', r'$s_I$, $s_Q$ of Example 1.13 by mixing and a $20$ Hz lowpass', r'at $t=0$, $0.1$, $0.2$ s: $s_I=1.0000$, $0.3090$, $-0.8090$; $s_Q=1.7321$, $0.5352$, $-1.4013$'),
  ('bp-hilbert', r'$\tilde{s}=[s+j\hat{s}]e^{-j2\pi f_ct}$ for the same signal', r'$V=2.0000$, $0.6180$, $1.6180$; $\theta=1.0472$, $1.0472$, $-2.0944$ rad'),
  ('bp-spectrum', r'$|S(f)|$ from one second of $s(t)$ by the FFT', r'lines $0.5000$ at $-52$, $-48$, $48$, $52$ Hz')],
 aside='Laboratory and code page of Section 1.7. The interactive figure and the programs are on the course site.')
