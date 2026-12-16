# Section 5.7: summary of Chapter 5 (chain, results)
part(7)
S = '5.7 · Summary'
opener('5.7', 'Summary of Chapter 5', 'One chain from the transmitter power to the output SNR, six quick predictions, and the results of the chapter.', ['PS 6.1', 'PS 6.2', 'PS 6.3', 'PS 6.4'])

slide(S, 'The SNR chain',
 cols(p('One chain links the results of the chapter, from the transmitter power to the demodulator output.')
      + '<ol class="steps" style="font-size:31px;line-height:1.4;margin:6px 0 16px 0;padding-left:40px">'
        r'<li>The channel loses $L$: $P_R=P_T/L$ (5.6).</li>'
        r'<li>For a source at $T_0$, the receiver noise density is $N_0=kT_0F$, so $(S/N)_b=P_R/(N_0W)$ (5.1, 5.6).</li>'
        r'<li>The modulation sets the gain $g$: $1$, $\eta$, $\beta_p^2P_{m_n}$ or $3\beta_f^2P_{m_n}$ (5.1 to 5.3).</li>'
        r'<li>FM needs $(S/N)_b$ above $20(\beta+1)$ (5.4).</li></ol>'
      + box('Digital communication', r'<p>Digital communication replaces the output SNR by the probability of a wrong symbol. The same $P_R/N_0$, with the symbol rate, sets it.</p>', 'green')
      + p(r'<b>Example.</b> $P_T=10$ W, $L=100$ dB, $N_0W=10^{-13}$ W, a tone by FM with $\beta=5$: $(S/N)_b=10^{-9}/10^{-13}=10^4$ ($40$ dB), far above the threshold $120$. The gain $37.5$ adds $15.7$ dB, so $(S/N)_o=55.7$ dB.', 'tx sm f'),
      fig('chain5', 700, 330, r'The channel divides $P_T$ by $L$. The receiver noise $N_0W$, with $N_0=kT_0F$, sets $(S/N)_b$. The demodulator multiplies it by the gain $g$ of the modulation.'),
      '1fr', '700px', 44),
 aside='The receiver noise density N_0 = kT_0 F is stated as the link between 5.6 and 5.1.')

ROWS = [
 ('Baseband SNR', r'$(S/N)_b=P_R/(N_0W)$; every system is compared with it at the same $P_R$.', 'PS 6.1.1'),
 ('DSB-SC', r'$(S/N)_o=(S/N)_b$. A phase error $\phi$ multiplies the signal power by $\cos^2\phi$.', 'PS 6.1.2'),
 ('SSB', r'$(S/N)_o=(S/N)_b$, in half the bandwidth of DSB-SC.', 'PS 6.1.3'),
 ('Conventional AM', r'$(S/N)_o=\eta(S/N)_b$, $\eta=\frac{a^2P_{m_n}}{1+a^2P_{m_n}}<1$: coherent, or envelope at high SNR.', 'PS 6.1.4'),
 ('Envelope at low SNR', r'$V_r\approx V_n+\frac{A_cn_I}{V_n}(1+am_n)$: the message is multiplied by noise (threshold effect).', 'PS 6.1.4'),
 ('Phase noise', r'Strong carrier, slow phase: $Y_n=\frac{1}{A_c}(n_Q\cos\phi-n_I\sin\phi)$, $S_{Y_n}=N_0/A_c^2$ on $|f|<B_c/2$.', 'PS 6.2')]
ROWS2 = [
 ('PM and FM noise', r'On $|f|<W$, strong carrier. PM: $N_0/A_c^2$, power $2N_0W/A_c^2$. FM: $N_0f^2/A_c^2$, power $\frac{2N_0W^3}{3A_c^2}$.', 'PS 6.2'),
 ('PM and FM SNR', r'$\beta_p^2P_{m_n}(S/N)_b$ and $3\beta_f^2P_{m_n}(S/N)_b$, above threshold, in $2(\beta+1)W$.', 'PS 6.2'),
 ('FM threshold', r'$(S/N)_b=20(\beta+1)$, from measurement; at threshold $(S/N)_o=60\beta^2(\beta+1)P_{m_n}$.', 'PS 6.2.1'),
 ('De-emphasis', r'Noise cut by $\frac{(W/f_0)^3}{3[W/f_0-\arctan(W/f_0)]}$, $f_0=1/(2\pi\tau)$.', 'PS 6.2.2'),
 ('Noise figure, Friis', r'$F=1+T_e/T_0$, $T_0=290$ K; $F=F_1+\frac{F_2-1}{G_1}+\frac{F_3-1}{G_1G_2}+\cdots$', 'PS 6.4.2'),
 ('Repeaters', r'$K$ segments, $LF_a\gg1$: $F\approx KLF_a$, $(S/N)_o\approx\frac{P_T}{KLF_aN_0B}$, against $L^K$ for one line.', 'PS 6.4.4')]
for t, rows in (('Summary of results (1/2)', ROWS), ('Summary of results (2/2)', ROWS2)):
    slide(S, t, '<table class="tbl2"><tr><th>Topic</th><th>Result</th><th>Anchor</th></tr>'
          + ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in rows) + '</table>'
          + (box('Method', r'<p>Find $P_R$ from $P_T$ and the loss, and $(S/N)_b$ from $N_0W$ and the noise figure. Multiply by the gain of the modulation. For FM, check the threshold first.</p>', 'green', style='margin-top:18px') if rows is ROWS2 else ''),
          aside='Summary of the results of Chapter 5, the same table as the chapter summary in the appendix of the notes.',
          sstyle='justify-content:flex-start;padding-top:16px')
