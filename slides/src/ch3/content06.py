# Section 3.6: summary (the angle-modulation chains, AM and FM compared, quick check, results, projects)
part(6)
S = '3.6 · Summary'
opener('3.6', 'Summary', 'Each scheme from message to receiver, AM and FM compared, six quick predictions, and the results the next chapters use.', ['PS 4.1', 'PS 4.2', 'PS 4.3', 'PS 4.4'])


def chain(name, kind, cap_t, cap_f, rows, aside):
    """One angle-modulation scheme from message to receiver: wave and spectrum on the left, the chain as a table on the right."""
    tr = ''.join(f'<tr><td>{k}</td><td>{v}</td></tr>' for k, v in rows)
    slide(S, f'The chain: {name}',
     cols(fig('chT' + kind, 660, 270, cap_t) + fig('chF' + kind, 660, 270, cap_f, style='margin-top:4px'),
          f'<table class="tbl2" style="font-size:24px"><tr><th>Step</th><th>{name}</th></tr>{tr}</table>', '660px', '1fr', 40, 'start'),
     aside=aside, sstyle='justify-content:flex-start;padding-top:8px')


chain('Narrowband FM', 'nb',
 'A $1$ kHz tone (dashed, scaled) on a $10$ kHz carrier with $\\beta=0.2$: the wave looks like the bare carrier.',
 'A separate spectrum sketch: $\\beta=0.2$, $f_m=5$ kHz, $f_c=100$ kHz, both sides; weights $J_n/2$.',
 [('Wave', '$s(t)=A_c\\cos\\big(2\\pi f_ct+2\\pi k_f\\int^tm\\big)\\approx A_c\\cos(2\\pi f_ct)-A_c\\phi(t)\\sin(2\\pi f_ct)$ for $|\\phi|\\ll1$'),
  ('Spectrum', 'a carrier line and two sidebands in quadrature; for a tone $A_cJ_{\\pm1}\\approx\\pm A_c\\beta/2$, the lower one negative'),
  ('Bandwidth', '$B_c=2(\\beta+1)W\\approx2W$'),
  ('Power', '$P_s=A_c^2/2$, whatever the message'),
  ('Modulator', 'a carrier minus a small quadrature DSB-SC term; the first stage of indirect FM'),
  ('Demodulator', 'discriminator or PLL; usually multiplied up to wideband before sending')],
 'Summary: narrowband FM from message to receiver. PS 4.1.')
chain('Wideband FM', 'wb',
 'A $1$ kHz tone (dashed, scaled) on a $10$ kHz carrier with $\\beta=5$: the cycles bunch and spread.',
 'A separate spectrum sketch: $\\beta=5$, $f_m=5$ kHz, $f_c=100$ kHz, both sides; weights $J_n(5)/2$.',
 [('Wave', '$s(t)=A_c\\cos\\big(2\\pi f_ct+2\\pi k_f\\int^tm\\big)$; $f_i(t)=f_c+k_fm(t)$; tone: $\\beta=k_fa/f_m$'),
  ('Spectrum', 'tone: lines $A_cJ_n(\\beta)$ at $f_c+nf_m$, with $J_{-n}=(-1)^nJ_n$'),
  ('Bandwidth', '$B_c=2(\\beta+1)W=2(\\Delta f_{\\max}+W)\\approx2\\Delta f_{\\max}$ for $\\beta\\gg1$'),
  ('Power', '$P_s=A_c^2/2$; for a tone the carrier line holds $J_0^2(\\beta)$ of it'),
  ('Modulator', 'direct: a varactor VCO, $k_f=-f_ck_0/(2C_0)$; indirect: narrowband, $\\times n$, mixer'),
  ('Demodulator', 'limiter, then a discriminator ($V_0+kk_fm$) and envelope detector, or a PLL: $v\\approx(k_f/k_v)m$')],
 'Summary: wideband FM from message to receiver. PS 4.2 and PS 4.3.')
chain('PM', 'pm',
 'A $1$ kHz tone (dashed, scaled) on a $10$ kHz carrier, PM with $\\beta_p=2$.',
 'A separate spectrum sketch: $\\beta=2$, $f_m=5$ kHz, $f_c=100$ kHz, both sides; magnitudes $|J_n|/2$.',
 [('Wave', '$s(t)=A_c\\cos\\big(2\\pi f_ct+k_pm(t)\\big)$; $f_i-f_c=\\tfrac{k_p}{2\\pi}m\'(t)$'),
  ('Spectrum', 'tone: the FM line magnitudes $A_c|J_n(\\beta)|$, each line turned by $n\\pi/2$'),
  ('Bandwidth', '$B_c=2(k_p\\max|m|+1)W$; for a tone it grows in proportion to $f_m$'),
  ('Power', '$P_s=A_c^2/2$'),
  ('Modulator', 'an FM modulator after a differentiator, or narrowband PM and a multiplier'),
  ('Demodulator', 'an FM demodulator followed by an integrator')],
 'Summary: PM from message to receiver. PS 4.1 and PS 4.2.1.')

slide(S, 'AM and FM compared',
 cols(fig('fam0', 560, 300, 'Conventional AM, $a=0.5$: a carrier and two sidebands of $0.25$, in $2W$.'),
      cols(fig('fam1', 560, 300, 'Narrowband FM, $\\beta=0.2$: the same $2W$, lower sideband negative.'),
           fig('fam2', 560, 300, 'Wideband FM, $\\beta=5$: many lines in a $60$ kHz Carson band.'), gap=20), '560px', '1fr', 20)
 + p('One tone with $f_m=5$ kHz, sent three ways. Each trades bandwidth against what the receiver must do.', 'tx sm', style='margin-top:14px')
 + cols(box('The trade', '<p>Wideband FM spends bandwidth. In return the amplitude carries nothing, so a limiter removes amplitude changes. Chapter 5 measures what the bandwidth buys against noise.</p>', 'green'),
        box('Example', '<p>A channel changes the amplitude slowly by up to $\\pm30\\,\\%$. Wideband FM with a limiter removes the change; an envelope detector passes the change to the AM output.</p>', f=True), gap=40, align='start'),
 aside='Summary: AM, narrowband FM and wideband FM by one tone.')

QK = [
 ('Modulation index', 'FM by $m(t)=\\cos(2\\pi\\,1000\\,t)$ with $k_f=4$ kHz per unit of $m$. The index: $0.25$, $4$ or $4000$?', '$4$: $\\beta=k_f\\max|m|/f_m=4000/1000$.'),
 ('Carson bandwidth', 'FM by a tone with $\\beta=3$ and $f_m=10$ kHz occupies about: $60$, $80$ or $160$ kHz?', '$80$ kHz: $B_c=2(\\beta+1)f_m=2\\cdot4\\cdot10$.'),
 ('Zero carrier', 'As $\\beta$ grows from $0$, the carrier line of tone FM first vanishes at: $\\beta=1$, $2.405$ or $3.83$?', '$2.405$: the carrier line is $A_cJ_0(\\beta)$, and $J_0$ first vanishes there.'),
 ('Frequency multiplier', 'FM with $\\Delta f_{\\max}=2$ kHz passes a $\\times8$ multiplier. The new deviation: $2$, $8$ or $16$ kHz?', '$16$ kHz: the whole angle is multiplied by $8$.'),
 ('FM power', 'An FM wave of amplitude $10$ V with $\\beta=5$ drives $1\\ \\Omega$. Its power: $25$, $50$ or $100$ W?', '$50$ W: $P_s=A_c^2/2$ for every $\\beta$.'),
 ('Image frequency', '$f_{IF}=10.7$ MHz, oscillator above, tuned to $90.1$ MHz. The image: $79.4$, $100.8$ or $111.5$ MHz?', '$111.5$ MHz: $f_c+2f_{IF}=90.1+21.4$.')]
slide(S, 'Quick check',
 p('Predict each answer first; no calculation on paper.', 'tx sm')
 + '<div class="qk">' + ''.join(card(h, f'<p>{q}</p><p class="a f">{a}</p>') for h, q, a in QK) + '</div>',
 aside='Six predictions on the chapter, before the summary.')

RES = [
 ('PM and FM through $\\phi(t)$', 'PM: $\\phi=k_pm(t)$. FM: $\\phi=2\\pi k_f\\int_{-\\infty}^tm(\\tau)\\,\\mathrm{d}\\tau$, so $f_i=f_c+k_fm(t)$', 'PS 4.1'),
 ('FM and PM related', 'FM by $m$ is PM by $\\int m$; PM by $m$ is FM by $m\'$', 'PS 4.1'),
 ('Deviations and indices', '$\\Delta\\phi_{\\max}=k_p\\max|m|$, $\\Delta f_{\\max}=k_f\\max|m|$; $\\beta_p=\\Delta\\phi_{\\max}$, $\\beta_f=\\Delta f_{\\max}/W$', 'PS 4.1'),
 ('Narrowband form', '$|\\phi|\\ll1$: $u\\approx A_c\\cos(2\\pi f_ct)-A_c\\phi(t)\\sin(2\\pi f_ct)$; occupies $2W$, as AM does', 'PS 4.1'),
 ('Tone spectrum', '$s=\\sum_nA_cJ_n(\\beta)\\cos\\big(2\\pi(f_c+nf_m)t\\big)$, $J_{-n}=(-1)^nJ_n$; PM lines turned by $n\\pi/2$', 'PS 4.2.1'),
 ('Power', '$P_s=A_c^2/2$ for every $\\beta$, since $\\sum_nJ_n^2(\\beta)=1$; the message only moves power between lines', 'PS 4.2.1'),
 ('Carson\'s rule', '$B_c=2(\\beta+1)W$, in FM $2(\\Delta f_{\\max}+W)$; for a tone with a whole-number $\\beta$ up to $9$, at least $99\\,\\%$ of the power', 'PS 4.2.1, 4.2.2'),
 ('Tone frequency', 'FM: $B_c=2(k_fa+f_m)$, almost fixed when $k_fa\\gg f_m$. PM: $B_c=2(k_pa+1)f_m$, in proportion to $f_m$', 'PS 4.2.1'),
 ('Armstrong FM', 'narrowband FM, then $\\times n$, which multiplies $f_c$ and $\\phi$ by $n$; a mixer moves $nf_c$ and keeps $n\\phi$', 'PS 4.3'),
 ('Discriminator', '$|H(f)|$ linear about $f_c$ turns frequency into the envelope $A_c\\big(V_0+kk_fm(t)\\big)$', 'PS 4.3'),
 ('Phase-locked loop', 'large loop gain: $v\\approx(k_f/k_v)m$; with $G=g$, a first-order lowpass with corner $K=k_vg$', 'PS 4.3'),
 ('FM stereo', '$x=S+A_p\\cos(2\\pi f_pt)+D\\cos(4\\pi f_pt)$, $f_p=19$ kHz; mono keeps $S$ below $15$ kHz; stereo doubles the pilot for $D$', 'PS 4.4')]
for k, (a, b) in enumerate([(0, 6), (6, 12)]):
    rows = ''.join(f'<tr><td>{q}</td><td>{r}</td><td style="white-space:nowrap">{an}</td></tr>' for q, r, an in RES[a:b])
    extra = box('Method', '<p>Write the phase, find $\\beta$, read the lines of a tone from $J_n(\\beta)$ and the bandwidth from Carson\'s rule. The power does not depend on the message. At the receiver, turn frequency into amplitude, or track the phase with a loop. Chapter 4 adds the random processes that model noise.</p>', 'green', style='margin-top:22px') if k else ''
    slide(S, f'Summary of results ({k + 1}/2)',
     f'<table class="tbl2" style="font-size:25px"><tr><th>Question</th><th>Result</th><th>Textbook</th></tr>{rows}</table>' + extra,
     aside='Summary of the results of Chapter 3, the same table as the chapter summary in the appendix of the notes.',
     sstyle='justify-content:flex-start;padding-top:8px')

PJ = [
 ('An FM radio in software', 'Send a recording by wideband FM with $\\beta$ near $5$; multiply by a slow random gain; hard-limit, filter, differentiate and detect the envelope.', 'With the limiter the voice is clean however a positive gain moves; without it the gain changes come through as a loud flutter.'),
 ('Find the zeros of the carrier', 'Frequency-modulate a carrier with a $1$ kHz tone, raise the tone amplitude in small steps and record the carrier line from a long FFT; solve for $k_f$.', 'The carrier falls to nothing at separate values of $\\beta$, the zeros of $J_0$; the total power stays the same.'),
 ('A PLL demodulator', 'Build a first-order loop sample by sample; feed it tone FM; lower $K$ toward $f_m$; raise $\\Delta f_{\\max}$.', 'For $K\\gg f_m$ the output follows $m(t)$; near $K=f_m$ it shrinks and lags; too much deviation slips cycles, heard as clicks.'),
 ('A stereo decoder', 'Build $S$, $D$ and the composite with a $19$ kHz pilot from two recordings; decode with the doubled pilot; shift its phase.', 'With the right phase each channel holds one recording; as the phase error grows the other leaks in.')]
slide(S, 'Projects to try',
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px">' + ''.join(card(h, f'<p>{a}</p><p><b>Look for:</b> {b}</p>') for h, a, b in PJ) + '</div>',
 aside='Optional projects on recorded and computed signals; the full steps are on the course site.')
