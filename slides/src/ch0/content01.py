# Cover, contents and Section 0.1 (a short history, a communication system, the communication problem)
part(1)
add('''<section class="slide cover" data-p="">
 <div style="flex:1;display:grid;grid-template-columns:1fr auto;align-items:center">
  <div>
   <p class="cv-eb">EE 312 &nbsp;•&nbsp; Communication Systems I</p>
   <svg width="200" height="8" aria-label="Accent rule" style="display:block;margin:36px 0 52px"><rect width="200" height="8" fill="#C8102E"/></svg>
   <p class="cv-ch">CHAPTER 0</p>
   <p class="cv-t" style="margin-top:18px">Introduction</p>
  </div>
  <p class="bignum">0</p>
 </div>
 <div class="cv-band"><p><b>Dr. Huseyin Ugur Yildiz</b> &nbsp;·&nbsp; following Proakis &amp; Salehi, Chapter 1</p></div>
 <aside>Cover of the Chapter 0 deck. It covers communication systems, carriers, channels and their models, and the course. Textbook Chapter 1.</aside>
</section>''')

slide('Contents', 'What this chapter covers', '''<div class="toc" style="display:grid;grid-template-columns:1fr 1fr;gap:0 80px">
 <div><p><b>0.1</b>Communication systems</p><p><b>0.2</b>Carrier modulation</p></div>
 <div><p><b>0.3</b>Communication channels</p><p><b>0.4</b>The course</p></div>
</div>
<p class="tx" style="margin-top:30px">This chapter has no new mathematics to prove. It names the parts of a communication system and the questions that Chapters 1 to 5 answer.</p>''',
 aside='Chapter 0: sections 0.1 to 0.4. Textbook: Proakis and Salehi, Chapter 1 (PS 1.1 to PS 1.4).')

# ---------------- 0.1 ----------------
S = '0.1 · Communication systems'
opener('0.1', 'Communication systems', 'Where electrical communication came from, the blocks of a system, and the problem the course solves.', ['PS 1.1', 'PS 1.2'])

slide(S, 'A short history',
 p('Electrical communication began on wires. Radio then removed the wire.')
 + fig('hist', 1640, 360, 'Ten milestones of electrical communication. The triode amplifier made weak signals usable.')
 + cols(box('Wires first', '<p>The telegraph sent a binary code of dots and dashes. The telephone sent the voice itself as an analog signal on a pair of wires.</p>'),
        box('Radio', '<p>AM (amplitude modulation) broadcasting began in $1920$. The superheterodyne receiver and FM (frequency modulation), both by Armstrong, are still used in broadcast radio. Chapters 2 and 3 study them.</p>', 'green', f=True),
        gap=40, align='start'),
 aside='PS 1.1.')

slide(S, 'A communication system',
 cols(fig('sys', 980, 520, 'The source gives a message $m(t)$. The receiver gives an estimate $\\hat m(t)$ of it to the destination.')
      ,
      p('A <b>communication system</b> carries a <b>message</b> from a <b>source</b> to a distant <b>destination</b>. A <b>transducer</b>, such as a microphone, turns it into an electrical signal $m(t)$.', 'tx sm')
      + box('Three working blocks', '<p>The <b>transmitter</b> turns $m(t)$ into a signal $s(t)$ that the channel can carry. The <b>channel</b> is the cable, fibre or radio path. The <b>receiver</b> takes the received signal $r(t)$ and forms an estimate $\\hat m(t)$.</p>', f=True)
      + box('The channel is given', '<p>We design the transmitter and the receiver. The channel and its noise are given. They make $\\hat m(t)$ differ from $m(t)$, and a good receiver keeps the difference small.</p>', 'green', f=True),
      '980px', '1fr', 44, 'start'),
 aside='PS 1.2.')

slide(S, 'The communication problem',
 cols(fig('prob', 820, 610, 'A message carried by the amplitude of a fast sinusoid, the noise of the channel, the received sum, and the message read back.'),
      p('The channel adds <b>noise</b> $n(t)$: a random signal that no one sent. The receiver sees the sum and must rebuild $m(t)$ as closely as it can.', 'tx sm')
      + eq(r'r(t)=s(t)+n(t)', 'the received signal: the modulated wave plus noise', size=40)
      + box('Three costs', '<p>We compare modulation methods by three numbers. They are the <b>bandwidth</b> a method occupies, the <b>power</b> it sends, and the output <b>signal-to-noise ratio</b> (SNR). The SNR is the signal power over the noise power.</p>', f=True)
      + box('Main result', '<p>No method is best in all three. When the received signal is strong enough, FM gives a higher output SNR by using more bandwidth. Chapter 5 computes this trade.</p>', 'green', f=True),
      '820px', '1fr', 44, 'start'),
 aside='PS 1.2. The demodulator in the figure is an envelope detector, the receiver of conventional AM in Chapter 2.')
