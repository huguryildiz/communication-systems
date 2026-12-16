# Section 1.3: communication channels (kinds of channel, radio bands, seawater, the three channel models)
part(3)
S = '1.3 · Communication channels'
opener('1.3', 'Communication channels', 'The physical channels, the radio bands, and the three mathematical models the course uses.', ['PS 1.3', 'PS 1.4'])

slide(S, 'Communication channels',
 cols(fig('chan', 900, 420, 'Five kinds of channel. The red line names the impairment that dominates each one. Every one also adds noise. Crosstalk is pickup from nearby wires.'),
      p('A <b>channel</b> is the physical path between the transmitter and the receiver. It can change the signal in four ways:', 'tx sm')
      + '<p class="li" style="font-size:29px;margin:0 0 10px"><span class="sq">■</span><span>it adds <b>noise</b>;</span></p>'
      + '<p class="li" style="font-size:29px;margin:0 0 10px"><span class="sq">■</span><span>it weakens the signal: <b>attenuation</b>;</span></p>'
      + '<p class="li" style="font-size:29px;margin:0 0 10px"><span class="sq">■</span><span>it changes the waveform by treating frequencies unequally: <b>distortion</b>;</span></p>'
      + '<p class="li" style="font-size:29px;margin:0 0 10px"><span class="sq">■</span><span>it delivers it along several paths: <b>multipath</b>. The paths add and cancel, so the received amplitude rises and falls: <b>fading</b>.</span></p>'
      + box('Two limits', '<p>More transmitted power makes the noise relatively smaller, but the equipment limits the power. The medium and the electronics limit the <b>bandwidth</b>. These two limits bound every design.</p>', 'green', f=True),
      '900px', '1fr', 44, 'start'),
 aside='PS 1.3. Fading is the rise and fall of the received amplitude when the paths of a multipath channel add and cancel.')

slide(S, 'Radio channels',
 fig('bands', 1640, 260, 'The radio spectrum in decades, with the use of each band. The brackets name the mode that carries the wave.')
 + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:28px;margin-top:18px">'
 + card('Ground wave', '<p>In the MF (medium frequency) band the wave follows the curve of the earth. This limits the range of an AM station to about $160$&nbsp;km.</p>')
 + card('Sky wave', '<p>In the HF (high frequency) band the <b>ionosphere</b>, a layer of charged particles high above the earth, bends the wave back to the ground. At night AM stations also reach far this way.</p>', f=True)
 + card('Line of sight', '<p>Above about $30$&nbsp;MHz most waves pass through the ionosphere. <b>Line of sight</b> is then the main mode. Above $10$&nbsp;GHz heavy rain adds loss: about $2$&nbsp;dB/km at $30$&nbsp;GHz.</p>', f=True)
 + '</div>',
 aside='PS 1.3. 160 km is about 100 miles. By day the lower layers of the ionosphere absorb waves below about 2 MHz, so AM sky waves are a night effect.')

EX3 = 'In seawater the amplitude of a radio wave falls by a factor $e$ over each <b>skin depth</b> $\\delta=250/\\sqrt{f}$ metres, with $f$ in hertz.'
Q3 = [('(a)', 'Find $\\delta$ at $f=10$ kHz.'), ('(b)', 'Is radio a good carrier for an underwater link?')]
example(S, 'Example 1.3: radio waves in seawater', 'The skin depth of seawater', 'EXAMPLE 1.3', EX3, Q3, [0, 1],
 sol('SOLUTION')
 + step(1, r'f=10\ \text{kHz}=10^{4}\ \text{Hz}', 'The law needs $f$ in hertz.', mt=0, size=32)
 + step(2, r'\sqrt{f}=\sqrt{10^{4}}=10^{2}=100', 'The square root halves the exponent.', size=32)
 + step(3, r'\delta=\frac{250}{100}=\R{2.5\ \text{m}}', '(a) Put $\\sqrt f$ into the law.', size=32)
 + step(4, r'\delta=2.5\ \text{m (radio)}\ \ll\ \text{tens of km (sound)}', '(b) No. The amplitude falls by $e$ every $2.5$ m. Sound travels tens of kilometres in water, so long underwater links use sound.', size=30)
 + fig('sklaw', 620, 280, 'The skin depth against frequency, both on log scales. At a higher frequency the amplitude falls faster with distance.')
 + err('Put $f$ in hertz. With $f=10$ the law gives $250/\\sqrt{10}\\approx79$ m.'),
 aside='Example 1.3: the seawater skin depth at 10 kHz. PS 1.3, underwater acoustic channels.')

EX4 = 'A $10$ kHz radio wave enters seawater, where $\\delta=2.5$ m (Example 1.3). Use the law $\\delta=250/\\sqrt f$ m.'
Q4 = [('(a)', 'Find the amplitude factor over $d=10$ m.'), ('(b)', 'Give this loss in decibels.'),
      ('(c)', 'At what frequency is $\\delta=10$ m?')]
example(S, 'Example 1.4: how fast seawater weakens a wave', 'Loss over a distance, in decibels', 'EXAMPLE 1.4', EX4, Q4, [0, 1, 2],
 sol('SOLUTION')
 + step(1, r'\begin{aligned}d/\delta&=10/2.5=4\\A(d)/A(0)&=e^{-4}\approx\R{0.018}\end{aligned}', '(a) The wave crosses $4$ skin depths and loses a factor $e$ on each.', mt=0, size=28)
 + step(2, r'L_{\text{dB}}=20\log_{10}\big(A(0)/A(d)\big)=20\log_{10}e^{4}=80\log_{10}e\approx\R{34.7\ \text{dB}}', '(b) A loss in dB is $20\\log_{10}$ of input over output amplitude.', size=28)
 + step(3, r'\begin{aligned}\sqrt{f}&=250/\delta=250/10=25\\f&=25^{2}=\R{625\ \text{Hz}}\end{aligned}', '(c) Solve the law for $\\sqrt f$, then square both sides.', size=28)
 + step(4, r'250/\sqrt{625}=250/25=10\ \text{m}', 'Check: put $f=625$ Hz back into the law.', size=28)
 + fig('skin', 620, 250, 'The amplitude of the $10$ kHz wave against depth. It falls to $1/e$ at $\\delta=2.5$ m.')
 + err('Use $20\\log_{10}$ for an amplitude ratio. $10\\log_{10}$ gives half the loss.'),
 aside='Example 1.4: the skin-depth law used for a loss and for a design frequency. PS 1.3.')

slide(S, 'Mathematical channel models (1/2)',
 cols(fig('mod1', 660, 480, 'Top: the additive noise channel with attenuation. Bottom: the linear filter channel. Both add $n(t)$ after the channel acts on $s(t)$.'),
      p('A <b>channel model</b> keeps only the features of a channel that matter for design. The course uses three. The first two are:', 'tx sm')
      + eq(r'r(t)=a\,s(t)+n(t)', '<b>additive noise channel</b>. $a$ is the attenuation factor. Thermal noise in the receiver is modelled as Gaussian. This gives the <b>additive Gaussian noise channel</b>', size=38)
      + eq(r'\begin{aligned}r(t)&=s(t)\ast h(t)+n(t)\\&=\int_{-\infty}^{\infty}h(\tau)\,s(t-\tau)\,\mathrm{d}\tau+n(t)\end{aligned}', '<b>linear filter channel</b>. $h(t)$ is the impulse response of a linear time-invariant filter, and $\\ast$ is convolution. A telephone line is an example. Chapter 2 studies such filters', size=36),
      '660px', '1fr', 44, 'start'),
 aside='PS 1.4. The additive Gaussian noise channel is the model used most in this course.')

slide(S, 'Mathematical channel models (2/2)',
 cols(p('The third model is a filter that changes with time. Its <b>time-variant impulse response</b> $h(\\tau;t)$ is the output at time $t$ to an impulse sent at $t-\\tau$.', 'tx sm')
      + eq(r'r(t)=\int_{-\infty}^{\infty}h(\tau;t)\,s(t-\tau)\,\mathrm{d}\tau+n(t)', '<b>time-variant filter channel</b>: multipath radio and underwater channels', size=32)
      + step(1, r'h(\tau;t)=\sum_{k=1}^{L}a_k(t)\,\delta(\tau-\tau_k)', '$L$ paths: path $k$ has gain $a_k(t)$ and delay $\\tau_k$. $\\delta(\\cdot)$ is the unit impulse.', size=28, mt=0)
      + step(2, r'r(t)=\sum_{k=1}^{L}a_k(t)\int_{-\infty}^{\infty}\delta(\tau-\tau_k)\,s(t-\tau)\,\mathrm{d}\tau+n(t)', 'Substitute into the model. Take the sum out of the integral.', size=28, mt=6)
      + step(3, r'r(t)=\sum_{k=1}^{L}a_k(t)\,s(t-\tau_k)+n(t)', 'Sifting: $\\int\\delta(\\tau-\\tau_k)g(\\tau)\\,\\mathrm{d}\\tau=g(\\tau_k)$. Each path adds a delayed copy of $s(t)$.', size=28, mt=6),
      fig('mod2', 640, 480, 'The time-variant filter channel, and $h(\\tau;t)$ at one time $t$ for two paths: two impulses at the path delays.'),
      '1fr', '640px', 44, 'start'),
 aside='PS 1.4. Do not confuse the delay tau_k of a path with the unit impulse delta.')
