# Section 2.9: summary (the AM family, results)
part(8)
S = '2.9 · Summary'
opener('2.9', 'Summary', 'One message sent four ways, six quick predictions, and the results the next chapters use.', ['PS 3.2', 'PS 3.3', 'PS 3.4', 'PS 3.5'])


def chain(name, kind, f, rows, aside):
    """One AM scheme from message to receiver: wave and spectrum on the left, the chain as a table on the right."""
    tr = ''.join(f'<tr><td>{k}</td><td>{v}</td></tr>' for k, v in rows)
    slide(S, f'The AM family: {name}',
     cols(fig('famT' + kind, 660, 300, 'The chapter message on a carrier at $8$ kHz' + (', $f_a=1$ kHz.' if kind == 'v' else '.'))
          + fig('famF' + kind, 660, 300, 'A separate spectrum sketch: $W=5$ kHz at $f_c=20$ kHz, $f>0$' + (', $f_a=1.5$ kHz.' if kind == 'v' else '.')),
          f'<table class="tbl2"><tr><th>Step</th><th>{name}</th></tr>{tr}</table>', '660px', '1fr', 40, 'start'),
     aside=aside, sstyle='justify-content:flex-start;padding-top:8px')


chain('DSB-SC', 'd', 0, [
 ('Wave', '$s(t)=A_c\\,m(t)\\cos(2\\pi f_ct)$; the phase jumps by $\\pi$ each time $m(t)$ changes sign'),
 ('Spectrum', '$S(f)=\\tfrac{A_c}{2}[M(f-f_c)+M(f+f_c)]$; no carrier line for a message of zero mean'),
 ('Bandwidth', '$B_T=2W$'),
 ('Power', '$P_s=A_c^2P_m/2$, all in the sidebands'),
 ('Modulator', 'product device: balanced modulator or ring modulator'),
 ('Demodulator', 'coherent: multiply by $\\cos(2\\pi f_ct+\\phi)$, lowpass; output $\\tfrac{A_c}{2}m(t)\\cos\\phi$; carrier from a Costas or squaring loop')],
 'Summary: DSB-SC from message to receiver. PS 3.2.1, PS 3.3.')
chain('Conventional AM', 'a', 1, [
 ('Wave', '$s(t)=A_c[1+a\\,m_n(t)]\\cos(2\\pi f_ct)$; envelope $A_c[1+a\\,m_n(t)]$ for $a\\le1$'),
 ('Spectrum', '$\\tfrac{A_c}{2}[\\delta(f-f_c)+\\delta(f+f_c)]+\\tfrac{A_ca}{2}[M_n(f-f_c)+M_n(f+f_c)]$'),
 ('Bandwidth', '$B_T=2W$'),
 ('Power', '$P_s=\\tfrac{A_c^2}{2}(1+a^2P_{m_n})$; $\\eta=\\tfrac{a^2P_{m_n}}{1+a^2P_{m_n}}\\le\\tfrac13$ for one tone with $a\\le1$'),
 ('Modulator', 'power-law or switching modulator and a bandpass filter at $f_c$ ($f_c>3W$ for the square law)'),
 ('Demodulator', 'envelope detector, diode and $RC$ with $1/f_c\\ll RC\\ll1/W$; needs $1+a\\,m_n(t)\\ge0$, true for $a\\le1$')],
 'Summary: conventional AM from message to receiver. PS 3.2.2, PS 3.3.')
chain('SSB', 's', 2, [
 ('Wave', '$s(t)=A_cm(t)\\cos(2\\pi f_ct)\\mp A_c\\hat m(t)\\sin(2\\pi f_ct)$; minus for the USB'),
 ('Spectrum', '$A_cM(f-f_c)u(f-f_c)+A_cM(f+f_c)u(-f-f_c)$ for the USB'),
 ('Bandwidth', '$B_T=W$'),
 ('Power', '$P_s=A_c^2P_m$, since $P_{\\hat m}=P_m$ for a message with no DC term'),
 ('Modulator', 'filter method (DSB-SC and a sharp filter) or phase-shift modulator'),
 ('Demodulator', 'coherent, from a pilot or careful tuning; USB output $\\tfrac{A_c}{2}[m\\cos\\phi+\\hat m\\sin\\phi]$, the sign flips for the LSB; a small frequency error moves every line by $\\Delta f$')],
 'Summary: SSB from message to receiver. The time plot uses the upper sideband. PS 3.2.3, PS 3.3.')
chain('VSB', 'v', 3, [
 ('Wave', 'a DSB-SC wave through a filter $H(f)$ that keeps one sideband and a vestige of width $f_a$'),
 ('Spectrum', '$S(f)=\\tfrac{A_c}{2}[M(f-f_c)+M(f+f_c)]H(f)$'),
 ('Bandwidth', '$B_T=W+f_a$'),
 ('Power', 'the sum of the powers of the components the filter keeps'),
 ('Modulator', 'DSB-SC modulator, then the VSB filter with $H(f-f_c)+H(f+f_c)$ constant for $|f|\\le W$'),
 ('Demodulator', 'coherent; analogue television sends a large carrier, so an envelope detector works closely enough')],
 'Summary: VSB from message to receiver. The time plot uses a filter with f_a = 1 kHz at an 8 kHz carrier. PS 3.2.4.')

slide(S, 'The trade between bandwidth, power and receiver',
 cols('<table class="tbl2"><tr><th>Kind</th><th>$B_T$</th><th>Power in the message</th><th>Receiver</th></tr>'
      '<tr><td>DSB-SC</td><td>$2W$</td><td>all</td><td>coherent</td></tr>'
      '<tr><td>Conventional AM</td><td>$2W$</td><td>at most $\\tfrac13$ for one tone, $a\\le1$</td><td>envelope detector</td></tr>'
      '<tr><td>SSB</td><td>$W$</td><td>all, less any pilot</td><td>coherent, pilot or tuning</td></tr>'
      '<tr><td>VSB</td><td>$W+f_a$</td><td>all, or a large carrier for TV</td><td>coherent, or envelope</td></tr></table>',
      box('The trade', '<p>Bandwidth, power and receiver cost cannot all be small at once. Broadcasting pays in power to keep receivers simple. Point-to-point links pay in receiver cost to save power and bandwidth.</p>', 'green')
      + p('<b>Example.</b> A receiver with only a diode and an $RC$ circuit can demodulate conventional AM with $a\\le1$, because $A_c[1+a\\,m_n(t)]$ then follows the message.', 'tx sm f', style='margin-top:20px'),
      '1fr', '1fr', 48, 'start'),
 aside='Summary of the four kinds of AM.')

RES = [
 ('Multiplying by $\\cos(2\\pi f_ct)$', 'moves a spectrum to $\\pm f_c$ with half the height: $m(t)\\cos(2\\pi f_ct)\\leftrightarrow\\tfrac12M(f-f_c)+\\tfrac12M(f+f_c)$', 'PS 2.3.2, 3.2.1'),
 ('DSB-SC bandwidth and power', '$B_T=2W$ and $P_s=A_c^2P_m/2$', 'PS 3.2.1'),
 ('Phase error in DSB-SC', 'output $\\tfrac{A_c}{2}m(t)\\cos\\phi$; zero at $\\phi=90^\\circ$', 'PS 3.2.1'),
 ('Envelope detection of AM', 'works for $a\\le1$, so that $1+a\\,m_n(t)\\ge0$; envelope $A_c[1+a\\,m_n(t)]$', 'PS 3.2.2'),
 ('AM efficiency', '$\\eta=a^2P_{m_n}/(1+a^2P_{m_n})$; for one tone and $a\\le1$ at most $\\tfrac13$, at $a=1$', 'PS 3.2.2'),
 ('Index from the envelope', '$a=(A_{\\max}-A_{\\min})/(A_{\\max}+A_{\\min})$ for $a\\le1$ and a message with $\\max m_n=1$, $\\min m_n=-1$', 'PS 3.2.2'),
 ('SSB in time', '$s(t)=A_cm(t)\\cos(2\\pi f_ct)\\mp A_c\\hat m(t)\\sin(2\\pi f_ct)$, minus for the USB; $B_T=W$; $P_s=A_c^2P_m$ with no DC term', 'PS 3.2.3'),
 ('VSB condition', '$H(f-f_c)+H(f+f_c)$ constant for $|f|\\le W$; $B_T=W+f_a$', 'PS 3.2.4'),
 ('Modulators', 'a square law, a switch or a ring of diodes forms the product; a bandpass filter at $f_c$ keeps it', 'PS 3.3'),
 ('Detector $RC$', '$1/f_c\\ll RC\\ll1/W$, for a moderate index', 'PS 3.3'),
 ('Phase error in QCM', '$y_1=\\tfrac{A_c}{2}[m_1\\cos\\phi-m_2\\sin\\phi]$: the other message leaks in as crosstalk', 'PS 3.4.2'),
 ('Superheterodyne', 'LO above the station, $f_{LO}=f_c+f_{IF}$: image $f_c+2f_{IF}$; design rule $B_c<B_{RF}<2f_{IF}$', 'PS 3.5')]
for k, (a, b) in enumerate([(0, 6), (6, 12)]):
    rows = ''.join(f'<tr><td>{q}</td><td>{r}</td><td style="white-space:nowrap">{an}</td></tr>' for q, r, an in RES[a:b])
    extra = box('Method', '<p>Write the wave, transform it term by term, and read the bandwidth off the spectrum. Find the power from the time average. Check what the receiver needs: a carrier in phase, or only the envelope. Chapter 3 changes the phase or the frequency of the carrier instead.</p>', 'green', style='margin-top:22px') if k else ''
    slide(S, f'Summary of results ({k + 1}/2)',
     f'<table class="tbl2"><tr><th>Question</th><th>Result</th><th>Textbook</th></tr>{rows}</table>' + extra,
     aside='Summary of the results of Chapter 2, the same table as the chapter summary in the appendix of the notes.',
     sstyle='justify-content:flex-start;padding-top:8px')
