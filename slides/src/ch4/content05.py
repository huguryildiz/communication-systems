# Section 4.5: Gaussian and white processes
part(5)
S = '4.5 · Gaussian and white processes'
opener('4.5', 'Gaussian and white processes', 'The noise model of the course: thermal noise is white and Gaussian, with two-sided density $N_0/2$.', ['PS 5.3.1', 'PS 5.3.2', 'PS 5.3.3'])

slide(S, 'Gaussian processes',
 cols(p('A <b>Gaussian process</b> has jointly Gaussian samples, for any number of samples taken at any times.')
      + eq(r'\bigl(X(t_1),\dots,X(t_n)\bigr)\ \text{jointly Gaussian for every }n\text{ and }t_1,\dots,t_n', 'a jointly Gaussian distribution is fixed by its means and covariances: $m_X(t)$ and $R_X(t_1,t_2)$ fix every joint distribution', size=32)
      + p('Three properties make it the model for noise:')
      + '<p class="li"><span class="sq">■</span><span>A WSS Gaussian process is strict-sense stationary.</span></p>'
      + '<p class="li"><span class="sq">■</span><span>An LTI filter turns a Gaussian process into a Gaussian process.</span></p>'
      + '<p class="li"><span class="sq">■</span><span>Uncorrelated jointly Gaussian samples are independent.</span></p>'
      + p('<b>Example.</b> $X(t)$ a zero-mean WSS Gaussian process with $R_X(0)=4$: the variance is $R_X(0)-m_X^2=4$, so $\\sigma=2$ and $P(X(t)>4)=Q(4/2)=Q(2)=0.0228$.', 'tx sm', style='margin-top:14px'),
      fig('gp0', 720, 270, 'One sample function of a Gaussian process.')
      + fig('gp1', 720, 270, 'The values of $400$ sample functions at one time, unit variance, follow the Gaussian density (violet).', style='margin-top:6px'),
      '1fr', '720px', 44),
 aside='PS 5.3.1. The three properties are stated without proof.')

G49 = '$X(t)$ is a WSS Gaussian process with $m_X=1$ and $R_X(\\tau)=1+4e^{-2|\\tau|}$.'
F49 = [('(a)', 'Find $P(X(0)>5)$.'), ('(b)', 'Find the density of $Y=X(0)+X(0.5)$.'), ('(c)', 'Find $P(Y>8)$.')]
example(S, 'Example 4.9: two samples of a Gaussian process', 'Example 4.9 · part 1 of 2', 'EXAMPLE 4.9', G49, F49, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Remove the mean to get the covariance $C_X(\\tau)=R_X(\\tau)-m_X^2$; its value at $0$ is the variance. A tail is $Q\\big((x-m)/\\sigma\\big)$.', 'tx sm')
 + step(1, r'C_X(\tau)=R_X(\tau)-m_X^2=4e^{-2|\tau|},\qquad\sigma^2=C_X(0)=4', 'The constant $1$ in $R_X$ is $m_X^2$.', mt=4, size=32)
 + step(2, r'P(X(0)>5)=Q\Bigl(\frac{5-1}{2}\Bigr)=Q(2)=\R{0.0228}', 'Standardise with $m_X=1$ and $\\sigma=2$.', size=32)
 + p('A sample of a Gaussian process is a Gaussian random variable, so one sample needs only $m_X$ and $\\sigma$.', 'tx sm', style='margin-top:10px'),
 aside='Example 4.9, part 1.')

example(S, 'Example 4.9: two samples of a Gaussian process', 'Example 4.9 · part 2 of 2', 'EXAMPLE 4.9', G49, F49, [1, 2],
 sol('SOLUTION (b), (c)')
 + step(3, r'\begin{aligned}E[Y]&=1+1=2\\\operatorname{VAR}(Y)&=C_X(0)+C_X(0)+2C_X(0.5)=4+4+8e^{-1}=\R{10.94}\end{aligned}', 'The two samples are jointly Gaussian, so $Y$ is Gaussian. They are $0.5$ apart, with covariance $C_X(0.5)=4e^{-1}=1.47$.', mt=4, size=30)
 + step(4, r'P(Y>8)=Q\Bigl(\frac{8-2}{\sqrt{10.94}}\Bigr)=Q(1.814)=\R{0.0349}', 'Standardise with mean $2$ and $\\sigma=\\sqrt{10.94}=3.31$.', size=32)
 + p('<b>Check.</b> $\\rho=C_X(0.5)/C_X(0)=e^{-1}=0.37$. Independent samples would give $\\operatorname{VAR}(Y)=8$, identical ones $16$; $10.94$ lies between.', 'tx sm', style='margin-top:8px')
 + err('Keep $2C_X(0.5)$ in the variance. Treating the samples as independent gives $\\operatorname{VAR}(Y)=8$ and $Q(2.12)=0.017$, half the true value.'),
 below=fig('exGp', 600, 200, ''),
 aside='Example 4.9, part 2. Y ~ N(2, 10.94); the dashed curve leaves out the covariance term.')

slide(S, 'Thermal noise',
 cols(p('The electrons in a resistor move at random with the heat. The voltage they make is <b>thermal noise</b>, and every receiver has it.')
      + eq(r'S_n(f)=\frac{h|f|}{2\bigl(e^{h|f|/kT}-1\bigr)}', '$h=6.6\\times10^{-34}$ J s (Planck), $k=1.38\\times10^{-23}$ J/K, $T$ in kelvin', size=40)
      + p('At room temperature and radio frequencies $h|f|$ is far smaller than $kT$. Use $e^x-1\\approx x$ for the small number $x=h|f|/kT$.')
      + step(1, r'S_n(f)\approx\frac{h|f|}{2\,h|f|/kT}=\frac{kT}{2}', 'The limit for small $x$; the density is even in $f$.', mt=4, size=36)
      + box('The white model', '<p>$S_n(f)=\\dfrac{N_0}{2}$ with $N_0=kT$: the <b>two-sided</b> value. Writing $N_0$ where $N_0/2$ belongs is a $3$ dB error.</p>', 'green'),
      fig('thermal', 720, 340, 'The thermal noise spectrum at $T=300$ K, divided by its flat value $kT/2$. It drops to $90\\,\\%$ only at $1.3\\times10^{12}$ Hz.')
      + p('The ratio $x/(e^x-1)$ falls to $0.9$ at $x\\approx0.21$. At $300$ K that is $f=0.21\\,kT/h\\approx1.3\\times10^{12}$ Hz, far above any radio frequency.', 'tx sm', style='margin-top:10px')
      + p('<b>Example.</b> At $T=290$ K, $N_0=kT=1.38\\times10^{-23}\\times290=4.0\\times10^{-21}$ W/Hz. The two-sided density is $2.0\\times10^{-21}$ W/Hz.', 'tx sm'),
      '1fr', '720px', 44, 'start'),
 aside='PS 5.3.2. The thermal noise spectrum and N0 = kT are stated without proof.')

slide(S, 'White processes',
 cols(p('A <b>white process</b> has a constant power spectrum, at every frequency. The inverse transform of a constant is an impulse.')
      + eq(r'S_n(f)=\frac{N_0}{2}\ \Longrightarrow\ R_n(\tau)=\frac{N_0}{2}\,\delta(\tau)', 'use $\\mathcal F[\\delta(\\tau)]=1$', size=40)
      + p('Its power $\\int S_n\\,\\mathrm{d}f$ is infinite. So a white process is a model, not a signal: every real receiver filters it first.')
      + p('Thermal noise has three properties, and the noise model of the rest of the course takes all three:')
      + p('<b>1.</b> stationary, with zero mean; <b>2.</b> Gaussian; <b>3.</b> white, with $S_n(f)=N_0/2$.')
      + p('A process with all three is <b>white Gaussian noise</b>. Chapter 5 adds it to a modulated signal at the receiver input.', 'tx sm'),
      fig('wh0', 720, 230, 'A white process has a flat power spectrum $N_0/2$.')
      + fig('wh1', 720, 230, 'Its autocorrelation is an impulse at $\\tau=0$ of weight $N_0/2$.', style='margin-top:6px')
      + p('<b>Example.</b> For $t_1\\ne t_2$, $R_n(t_1-t_2)=0$: $n(t_1)$ and $n(t_2)$ are uncorrelated. Being jointly Gaussian, they are independent.', 'tx sm', style='margin-top:8px'),
      '1fr', '720px', 44, 'start'),
 aside='PS 5.3.2 and PS 5.3.3.')

G410 = 'White Gaussian noise with $N_0/2=10^{-8}$ W/Hz enters an ideal lowpass filter with $|H(f)|=1$ for $|f|<W=5$ kHz. The output $Y$ is a voltage across $1\\ \\Omega$.'
F410 = [('(a)', 'Find $S_Y(f)$ and $P_Y$.'), ('(b)', 'Find $R_Y(\\tau)$.'), ('(c)', 'Find $P(Y(t)>0.02)$.')]
example(S, 'Example 4.10: white noise through a lowpass filter', 'Example 4.10 · part 1 of 2', 'EXAMPLE 4.10', G410, F410, [0],
 sol('SOLUTION (a)')
 + p('<b>Method.</b> Multiply the flat density by $|H(f)|^2$. Integrate over both sides of the passband, $-W<f<W$, which is $10$ kHz wide.', 'tx sm')
 + step(1, r'S_Y(f)=\frac{N_0}{2}|H(f)|^2=\R{10^{-8}\ \text{W/Hz}},\quad|f|<5\ \text{kHz}', 'Zero outside the passband.', mt=4, size=32)
 + step(2, r'P_Y=\int_{-W}^{W}\frac{N_0}{2}\,\mathrm{d}f=\frac{N_0}{2}\cdot2W=10^{-8}\times10^{4}=\R{10^{-4}\ \text{W}}', 'A rectangle of height $N_0/2$ and width $2W$ has area $N_0W$.', size=30)
 + err('Integrate over $-W<f<W$, not $0<f<W$. The positive half alone gives $N_0W/2$, a $3$ dB error, and $P(Y>0.02)=Q(2.83)$.'),
 below=fig('exWhS', 600, 200, ''),
 aside='Example 4.10, part 1. The white input density (dashed) and the output S_Y(f), cut to |f| < 5 kHz.')

example(S, 'Example 4.10: white noise through a lowpass filter', 'Example 4.10 · part 2 of 2', 'EXAMPLE 4.10', G410, F410, [1, 2],
 sol('SOLUTION (b), (c)')
 + step(3, r'\begin{aligned}R_Y(\tau)&=\int_{-W}^{W}\frac{N_0}{2}e^{j2\pi f\tau}\,\mathrm{d}f=\frac{N_0}{2}\cdot\frac{e^{j2\pi W\tau}-e^{-j2\pi W\tau}}{j2\pi\tau}\\&=\frac{N_0}{2}\cdot\frac{\sin(2\pi W\tau)}{\pi\tau}=N_0W\operatorname{sinc}(2W\tau)=\R{10^{-4}\operatorname{sinc}(10^4\tau)}\ \text{W}\end{aligned}', 'Integrate the exponential, use $e^{jx}-e^{-jx}=2j\\sin x$, then multiply and divide by $2W$. Here $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.', mt=4, size=26)
 + step(4, r'\sigma=\sqrt{10^{-4}}=0.01\ \text{V},\qquad P(Y>0.02)=Q\Bigl(\frac{0.02}{0.01}\Bigr)=Q(2)=\R{0.0228}', 'A filter keeps noise Gaussian; the output has zero mean and variance $P_Y$.', size=28)
 + p('<b>Check.</b> $R_Y(0)=10^{-4}$ W $=P_Y$. The zeros of $R_Y$ sit at nonzero multiples of $1/(2W)=0.1$ ms: samples that far apart are uncorrelated.', 'tx sm', style='margin-top:8px'),
 below=fig('exWhR', 600, 200, ''),
 aside='Example 4.10, part 2.')

example(S, 'Thermal noise in a receiver band', 'Extra example', 'EXTRA EXAMPLE',
 'Thermal noise at $T=290$ K is white with $N_0=kT$. It passes an ideal lowpass filter of gain $1$ and bandwidth $W=1$ MHz. The output is a voltage across $1\\ \\Omega$.',
 [('(a)', 'Find $N_0$ and the output power $P_Y$.'), ('(b)', 'Give $P_Y$ in dBm and the rms output voltage.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'N_0=kT=1.38\times10^{-23}\times290=\R{4.00\times10^{-21}\ \text{W/Hz}}', 'Boltzmann\'s constant times the temperature.', mt=0, size=32)
 + step(2, r'P_Y=\frac{N_0}{2}\cdot2W=N_0W=4.00\times10^{-21}\times10^{6}=\R{4.00\times10^{-15}\ \text{W}}', 'The two-sided density over $-W<f<W$, as in Example 4.10.', size=30)
 + step(3, r'10\log_{10}\frac{4.00\times10^{-15}}{10^{-3}}=\R{-114\ \text{dBm}},\qquad\sqrt{P_Y}=\R{63\ \text{nV}}', 'dBm is power against $1$ mW. Across $1\\ \\Omega$ the rms voltage is the root of the power.', size=30)
 + p('Each factor of ten in bandwidth adds $10$ dB of noise: $1$ Hz collects $-174$ dBm.', 'tx sm', style='margin-top:10px'),
 aside='Extra example, new numbers.')

example(S, 'The change between two samples', 'Extra example', 'EXTRA EXAMPLE',
 '$X(t)$ is a zero-mean WSS Gaussian process with $R_X(\\tau)=9e^{-|\\tau|}$, $\\tau$ in seconds. Let $D=X(1)-X(0)$.',
 [('(a)', 'Find $P(X(t)>6)$.'), ('(b)', 'Find the variance of $D$ and $P(D>3)$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\sigma^2=R_X(0)=9,\qquad P(X(t)>6)=Q\Bigl(\frac{6}{3}\Bigr)=Q(2)=\R{0.0228}', 'Zero mean: the variance is $R_X(0)$.', mt=0, size=32)
 + step(2, r'\begin{aligned}\operatorname{VAR}(D)&=R_X(0)+R_X(0)-2R_X(1)\\&=18-18e^{-1}=\R{11.38}\end{aligned}', 'The variance of a difference subtracts twice the covariance: $\\operatorname{COV}(X(1),X(0))=R_X(1)=9e^{-1}$.', size=32)
 + step(3, r'P(D>3)=Q\Bigl(\frac{3}{\sqrt{11.38}}\Bigr)=Q(0.889)=\R{0.187}', '$D$ is a linear combination of jointly Gaussian samples, so it is Gaussian with zero mean.', size=32)
 + err('Subtract $2R_X(1)$ for a difference. Adding it gives $\\operatorname{VAR}(D)=24.6$.'),
 aside='Extra example, new numbers.')

example(S, 'Two samples of filtered noise', 'Extra example', 'EXTRA EXAMPLE',
 'The output $Y(t)$ of Example 4.10 is Gaussian with zero mean and $R_Y(\\tau)=10^{-4}\\operatorname{sinc}(10^4\\tau)$ W, with $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. Take $Y_1=Y(0)$ and $Y_2=Y(0.1\\ \\text{ms})$.',
 [('(a)', 'Find $\\operatorname{COV}(Y_1,Y_2)$.'), ('(b)', 'Find $P(Y_1>0.01,\\ Y_2>0.01)$.')], [0, 1],
 sol('SOLUTION')
 + step(1, r'\operatorname{COV}(Y_1,Y_2)=R_Y(10^{-4})=10^{-4}\operatorname{sinc}(1)=\R{0}', 'Zero mean, so the covariance is $R_Y$ at the spacing; $\\operatorname{sinc}(1)=\\sin\\pi/\\pi=0$.', mt=0, size=32)
 + step(2, r'P(Y_1>0.01)=Q\Bigl(\frac{0.01}{0.01}\Bigr)=Q(1)=0.159', 'Each sample has $\\sigma=\\sqrt{10^{-4}}=0.01$ V.', size=32)
 + step(3, r'P(Y_1>0.01,\ Y_2>0.01)=Q(1)^2=0.1587^2=\R{0.0252}', 'Jointly Gaussian and uncorrelated means independent, so the probabilities multiply.', size=32)
 + err('Multiply only after checking the covariance. At a spacing of $0.05$ ms, $R_Y=10^{-4}\\operatorname{sinc}(0.5)=0.64\\times10^{-4}$ and the samples are dependent.'),
 aside='Extra example, new numbers. Samples of filtered white noise at the zeros of R_Y are independent.')

tryit(S, 'Try it: Gaussian and white noise on the course site',
 '<p><b>Laboratory: filtered white noise.</b> Set the noise density and the filter bandwidth. Measure the power and the autocorrelation of one long record, and compare with $P_Y=N_0W$ and $R_Y(\\tau)=N_0W\\operatorname{sinc}(2W\\tau)$.</p>'
 '<p><b>Change:</b> halve the bandwidth $W$ and predict the new power and the new spacing of the zeros of $R_Y$. The histogram of the record follows the Gaussian density.</p>',
 [('Two samples of a Gaussian process', '$10^6$ pairs $X(0)$, $X(0.5)$ of Example 4.9; the tail of their sum above $8$.', '$\\operatorname{VAR}(Y)=10.943$, $P(Y>8)=0.0349$'),
  ('White noise through a lowpass filter', '$2^{20}$ samples of white noise, $N_0/2=10^{-8}$ W/Hz, through an ideal $5$ kHz filter.', '$N_0W=1.000\\times10^{-4}$ W'),
  ('Where thermal noise stops being white', '$N_0=kT$ at $290$ K, and the $90\\,\\%$ frequency at $300$ K by bisection.', '$N_0=4.00\\times10^{-21}$ W/Hz; $1.29\\times10^{12}$ Hz')],
 aside='The laboratory runs on the course site. The Python programs run there; the MATLAB versions run in MATLAB.')
