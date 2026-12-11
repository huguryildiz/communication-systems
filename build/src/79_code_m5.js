/* ==========================================================================
   Code for Module 5: programs in MATLAB and Python
   One entry a program, keyed by a short name. Each program builds a signal,
   a receiver or a link from the section and prints the number the section
   computes, with the same wording in both languages, so `out` is one text
   for both. MATLAB uses no toolbox; Python uses NumPy and Matplotlib only.
   A program that simulates noise draws from a seeded generator, and prints
   only what both languages agree on: an exact number, or whether the
   simulation lands within a stated tolerance of it.
   `title`, `what` and `try` are student text and go through md(); the code
   is plain text. Each section closes with a code page (`CODE_BANKS_M5`) that
   pages through its programs.
   verify/code_check.py runs every entry in both languages and compares what
   it prints with `out`.
   ========================================================================== */
const CODE_BANKS_M5 = {
  'm5-code-dsb':  ['dsb-base', 'dsb-sim', 'dsb-phase'],
  'm5-code-am':   ['am-eta', 'am-power', 'am-env'],
  'm5-code-fm':   ['fm-gain', 'fm-power', 'fm-sim'],
  'm5-code-thresh': ['th-design', 'th-preemph', 'th-click'],
  'm5-code-cmp':   ['cmp-example', 'cmp-power', 'cmp-table'],
  'm5-code-loss':  ['nf-friis', 'nf-repeater', 'nf-floor']
};

const CODE_M5 = {

/* -------------------------------------------------------------- 5.1 ---- */
'dsb-base': {
  title:'A baseband link budget',
  what:'Computes the received power, the baseband SNR and the transmitter power for $30$ dB of the worked example. It then plots $(S/N)_b$ in dB against $P_T$.',
  try:'Double the bandwidth to $W=8$ kHz. Predict the new $(S/N)_b$ in dB before you run it.',
  out:'P_R = 2.0e-08 W\n(S/N)_b = 250 = 24.0 dB\nP_T for 30 dB = 800 W',
  m:`% Baseband link: received power, SNR, and the power for a 30 dB target
PT = 200; LdB = 100;                   % transmitter power (W), attenuation (dB)
N0 = 2e-14; W = 4e3;                   % noise density N0 (W/Hz), bandwidth (Hz)
PR = PT*10^(-LdB/10);                  % received power (W)
Pn = N0*W;                             % noise power after the lowpass filter (W)
SNRb = PR/Pn;                          % baseband signal-to-noise ratio
fprintf('P_R = %.1e W\\n', PR)
fprintf('(S/N)_b = %.0f = %.1f dB\\n', SNRb, 10*log10(SNRb))
PT30 = 10^(30/10)*Pn*10^(LdB/10);      % transmitter power for 30 dB
fprintf('P_T for 30 dB = %.0f W\\n', PT30)

PTs = logspace(1, 3.5, 100);           % a range of transmitter powers (W)
semilogx(PTs, 10*log10(PTs*10^(-LdB/10)/Pn)), grid on
xlabel('P_T (W)'), ylabel('(S/N)_b (dB)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Baseband link: received power, SNR, and the power for a 30 dB target
PT, LdB = 200, 100                     # transmitter power (W), attenuation (dB)
N0, W = 2e-14, 4e3                     # noise density N0 (W/Hz), bandwidth (Hz)
PR = PT*10**(-LdB/10)                  # received power (W)
Pn = N0*W                              # noise power after the lowpass filter (W)
SNRb = PR/Pn                           # baseband signal-to-noise ratio
print(f'P_R = {PR:.1e} W')
print(f'(S/N)_b = {SNRb:.0f} = {10*np.log10(SNRb):.1f} dB')
PT30 = 10**(30/10)*Pn*10**(LdB/10)     # transmitter power for 30 dB
print(f'P_T for 30 dB = {PT30:.0f} W')

PTs = np.logspace(1, 3.5, 100)         # a range of transmitter powers (W)
plt.semilogx(PTs, 10*np.log10(PTs*10**(-LdB/10)/Pn)); plt.grid(True)
plt.xlabel('P_T (W)'); plt.ylabel('(S/N)_b (dB)')
plt.show()`},

'dsb-sim': {
  title:'A coherent DSB-SC receiver in white noise',
  what:'Sends a two-tone message by DSB-SC through white noise, filters it, mixes it with the carrier and keeps $|f|<W$. It compares the measured output SNR with $P_R/(N_0W)$.',
  try:'Multiply by $\\cos(2\\pi f_ct+\\pi/4)$ in the mixer. Predict how many dB the measured SNR loses.',
  out:'(S/N)_b = 15.9 dB\nsimulated (S/N)_o within 0.3 dB of (S/N)_b: true',
  m:`% Coherent DSB-SC in white noise: simulate and compare with P_R/(N0 W)
fs = 400e3; N = 4e5; t = (0:N-1)'/fs;  % sampling rate, 1 s of samples
fc = 50e3; W = 4e3; N0 = 2e-6; Ac = 1; % carrier, message band, noise density
m = cos(2*pi*1e3*t) + 0.5*cos(2*pi*3e3*t);   % message, P_m = 0.625
rng(7); nw = sqrt(N0/2*fs)*randn(N, 1);      % white noise, two-sided N0/2
f = (0:N-1)'*fs/N; f(f >= fs/2) = f(f >= fs/2) - fs;   % frequency of each bin
bp = abs(abs(f) - fc) < W; lp = abs(f) < W;            % ideal filters
r = real(ifft(fft(Ac*m.*cos(2*pi*fc*t) + nw).*bp));    % noise-limited input
y = real(ifft(fft(r.*cos(2*pi*fc*t)).*lp));            % mixer and lowpass
ys = Ac*m/2;                           % the message part of y
SNRo = mean(ys.^2)/mean((y - ys).^2);  % measured output SNR
SNRb = (Ac^2*0.625/2)/(N0*W);          % P_R/(N0 W)
fprintf('(S/N)_b = %.1f dB\\n', 10*log10(SNRb))
ok = abs(10*log10(SNRo/SNRb)) < 0.3;
fprintf('simulated (S/N)_o within 0.3 dB of (S/N)_b: %s\\n', mat2str(ok))
plot(t(1:800)*1e3, y(1:800), t(1:800)*1e3, ys(1:800)), grid on
xlabel('t (ms)'), ylabel('y(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Coherent DSB-SC in white noise: simulate and compare with P_R/(N0 W)
fs, N = 400e3, 400000; t = np.arange(N)/fs   # sampling rate, 1 s of samples
fc, W, N0, Ac = 50e3, 4e3, 2e-6, 1     # carrier, message band, noise density
m = np.cos(2*np.pi*1e3*t) + 0.5*np.cos(2*np.pi*3e3*t)   # message, P_m = 0.625
nw = np.sqrt(N0/2*fs)*np.random.default_rng(7).standard_normal(N)   # white noise
f = np.fft.fftfreq(N, 1/fs)            # frequency of each bin
bp = np.abs(np.abs(f) - fc) < W; lp = np.abs(f) < W     # ideal filters
r = np.real(np.fft.ifft(np.fft.fft(Ac*m*np.cos(2*np.pi*fc*t) + nw)*bp))   # input
y = np.real(np.fft.ifft(np.fft.fft(r*np.cos(2*np.pi*fc*t))*lp))          # mixer, LPF
ys = Ac*m/2                            # the message part of y
SNRo = np.mean(ys**2)/np.mean((y - ys)**2)   # measured output SNR
SNRb = (Ac**2*0.625/2)/(N0*W)          # P_R/(N0 W)
print(f'(S/N)_b = {10*np.log10(SNRb):.1f} dB')
ok = abs(10*np.log10(SNRo/SNRb)) < 0.3
print(f'simulated (S/N)_o within 0.3 dB of (S/N)_b: {str(ok).lower()}')
plt.plot(t[:800]*1e3, y[:800], t[:800]*1e3, ys[:800]); plt.grid(True)
plt.xlabel('t (ms)'); plt.ylabel('y(t)')
plt.show()`},

'dsb-phase': {
  title:'The cost of a carrier phase error',
  what:'Tabulates the loss $10\\log_{10}\\cos^2\\phi$ of a coherent DSB-SC receiver for five phase errors, and the output SNR when $(S/N)_b=30$ dB.',
  try:'Add a phase error of $90^\\circ$ to the list. Predict what the program prints for it.',
  out:'phi = 0 deg: loss = 0.00 dB, (S/N)_o = 30.00 dB\nphi = 10 deg: loss = -0.13 dB, (S/N)_o = 29.87 dB\nphi = 25 deg: loss = -0.85 dB, (S/N)_o = 29.15 dB\nphi = 45 deg: loss = -3.01 dB, (S/N)_o = 26.99 dB\nphi = 60 deg: loss = -6.02 dB, (S/N)_o = 23.98 dB',
  m:`% The cost of a carrier phase error in a coherent DSB-SC receiver
phi = [0 10 25 45 60];                 % phase errors (degrees)
SNRb = 30;                             % baseband SNR (dB)
loss = 10*log10(cosd(phi).^2);         % the message amplitude carries cos(phi)
for k = 1:numel(phi)
  fprintf('phi = %d deg: loss = %.2f dB, (S/N)_o = %.2f dB\\n', ...
          phi(k), loss(k), SNRb + loss(k))
end

p = 0:0.5:80;                          % a fine grid of phase errors
plot(p, 10*log10(cosd(p).^2)), grid on
xlabel('phase error (degrees)'), ylabel('loss (dB)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# The cost of a carrier phase error in a coherent DSB-SC receiver
phi = np.array([0, 10, 25, 45, 60])    # phase errors (degrees)
SNRb = 30                              # baseband SNR (dB)
loss = 10*np.log10(np.cos(np.radians(phi))**2)   # amplitude carries cos(phi)
for p, l in zip(phi, loss):
    print(f'phi = {p} deg: loss = {l:.2f} dB, (S/N)_o = {SNRb + l:.2f} dB')

p = np.arange(0, 80.5, 0.5)            # a fine grid of phase errors
plt.plot(p, 10*np.log10(np.cos(np.radians(p))**2)); plt.grid(True)
plt.xlabel('phase error (degrees)'); plt.ylabel('loss (dB)')
plt.show()`},

/* -------------------------------------------------------------- 5.2 ---- */
'am-eta': {
  title:'The efficiency of conventional AM',
  what:'Computes the efficiency $\\eta$ and the output SNR $\\eta(S/N)_b$ for a tone at $a=1$ and for speech at $a=0.9$, with $(S/N)_b=40$ dB. It plots $10\\log_{10}\\eta$ against $a$.',
  try:'Lower the speech index to $a=0.5$. Predict whether the output SNR falls by more or less than $5$ dB.',
  out:'tone, a = 1.0: eta = 0.333, (S/N)_o = 35.2 dB\nspeech, a = 0.9: eta = 0.075, (S/N)_o = 28.7 dB',
  m:`% Efficiency and output SNR of conventional AM, eta*(S/N)_b
SNRb = 40;                             % baseband SNR (dB)
a = [1.0 0.9]; Pmn = [0.5 0.1];        % index and normalised power: tone, speech
name = {'tone', 'speech'};
for k = 1:2
  eta = a(k)^2*Pmn(k)/(1 + a(k)^2*Pmn(k));   % modulation efficiency
  fprintf('%s, a = %.1f: eta = %.3f, (S/N)_o = %.1f dB\\n', ...
          name{k}, a(k), eta, SNRb + 10*log10(eta))
end

x = 0.05:0.01:1;                       % a grid of modulation indices
plot(x, 10*log10(0.5*x.^2./(1 + 0.5*x.^2)), x, 10*log10(0.1*x.^2./(1 + 0.1*x.^2))), grid on
xlabel('a'), ylabel('10 log_{10} eta (dB)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Efficiency and output SNR of conventional AM, eta*(S/N)_b
SNRb = 40                              # baseband SNR (dB)
cases = [('tone', 1.0, 0.5), ('speech', 0.9, 0.1)]   # name, index, normalised power
for name, a, Pmn in cases:
    eta = a**2*Pmn/(1 + a**2*Pmn)      # modulation efficiency
    print(f'{name}, a = {a:.1f}: eta = {eta:.3f}, (S/N)_o = {SNRb + 10*np.log10(eta):.1f} dB')

x = np.arange(0.05, 1.001, 0.01)       # a grid of modulation indices
for P in (0.5, 0.1):
    plt.plot(x, 10*np.log10(P*x**2/(1 + P*x**2)))
plt.grid(True); plt.xlabel('a'); plt.ylabel('10 log10 eta (dB)')
plt.show()`},

'am-power': {
  title:'Transmitter power for each AM kind',
  what:'Repeats the worked example: the baseband SNR per watt sent. Then it prints the power and bandwidth DSB-SC, SSB and AM at $a=0.8$ need for $40$ dB.',
  try:'Raise the index to $a=1$. Predict whether the AM power falls below $300$ W.',
  out:'(S/N)_b per watt sent = 100\nDSB-SC: P_T = 100.0 W, B_T = 10 kHz\nSSB: P_T = 100.0 W, B_T = 5 kHz\nAM, a = 0.8: P_T = 412.5 W, B_T = 10 kHz',
  m:`% Transmitter power for 40 dB with DSB-SC, SSB and conventional AM
PM = 8; mmax = 4; W = 5e3;             % message power, peak, bandwidth (Hz)
N0 = 2e-12; LdB = 60; a = 0.8;         % noise density, attenuation, AM index
perW = 10^(-LdB/10)/(N0*W);            % (S/N)_b for each watt sent
target = 10^(40/10);
fprintf('(S/N)_b per watt sent = %.0f\\n', perW)
fprintf('DSB-SC: P_T = %.1f W, B_T = %.0f kHz\\n', target/perW, 2*W/1e3)
fprintf('SSB: P_T = %.1f W, B_T = %.0f kHz\\n', target/perW, W/1e3)
Pmn = PM/mmax^2;                       % power of the normalised message
eta = a^2*Pmn/(1 + a^2*Pmn);           % modulation efficiency
fprintf('AM, a = %.1f: P_T = %.1f W, B_T = %.0f kHz\\n', a, target/(eta*perW), 2*W/1e3)

PT = logspace(1, 3, 100);              % transmitter powers (W)
semilogx(PT, 10*log10(PT*perW), PT, 10*log10(eta*PT*perW)), grid on
xlabel('P_T (W)'), ylabel('(S/N)_o (dB)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Transmitter power for 40 dB with DSB-SC, SSB and conventional AM
PM, mmax, W = 8, 4, 5e3                # message power, peak, bandwidth (Hz)
N0, LdB, a = 2e-12, 60, 0.8            # noise density, attenuation, AM index
perW = 10**(-LdB/10)/(N0*W)            # (S/N)_b for each watt sent
target = 10**(40/10)
print(f'(S/N)_b per watt sent = {perW:.0f}')
print(f'DSB-SC: P_T = {target/perW:.1f} W, B_T = {2*W/1e3:.0f} kHz')
print(f'SSB: P_T = {target/perW:.1f} W, B_T = {W/1e3:.0f} kHz')
Pmn = PM/mmax**2                       # power of the normalised message
eta = a**2*Pmn/(1 + a**2*Pmn)          # modulation efficiency
print(f'AM, a = {a:.1f}: P_T = {target/(eta*perW):.1f} W, B_T = {2*W/1e3:.0f} kHz')

PT = np.logspace(1, 3, 100)            # transmitter powers (W)
plt.semilogx(PT, 10*np.log10(PT*perW), PT, 10*np.log10(eta*PT*perW)); plt.grid(True)
plt.xlabel('P_T (W)'); plt.ylabel('(S/N)_o (dB)')
plt.show()`},

'am-env': {
  title:'The envelope detector above and below threshold',
  what:'Draws $2\\times10^5$ samples of $n_I$ and $n_Q$ and passes a tone with $a=0.5$ through an envelope detector. It measures the output SNR by fitting the message and compares it with $\\eta(S/N)_b$ at $30$ dB and at $2$ dB.',
  try:'Use a coherent detector, $y=am_n+n_I$, at $2$ dB. Predict whether it still falls below the formula.',
  out:'(S/N)_b = 30 dB: envelope within 0.2 dB of eta (S/N)_b: true\n(S/N)_b = 2 dB: envelope more than 1 dB below eta (S/N)_b: true',
  m:`% Envelope detector in noise: output SNR measured by fitting the message
K = 2e5; a = 0.5; k = (0:K-1)';        % samples at the rate 2W, modulation index
mn = cos(2*pi*0.025*k);                % normalised tone, power 0.5
rng(3); nI = randn(K, 1); nQ = randn(K, 1);   % in-phase and quadrature samples
PR = (1 + a^2/2)/2; eta = a^2*0.5/(1 + a^2*0.5);   % carrier amplitude 1
for s = [30 2]                         % baseband SNR (dB)
  sg = sqrt(2*PR/10^(s/10));           % each noise part has power 2 N0 W
  V = sqrt((1 + a*mn + sg*nI).^2 + (sg*nQ).^2);  % the envelope
  y = V - mean(V);                     % block the DC
  g = (y'*mn)/(mn'*mn); e = y - g*mn;  % fit the message
  d = 10*log10(g^2*mean(mn.^2)/mean(e.^2)) - (s + 10*log10(eta));
  if s == 30, fprintf('(S/N)_b = 30 dB: envelope within 0.2 dB of eta (S/N)_b: %s\\n', mat2str(abs(d) < 0.2))
  else, fprintf('(S/N)_b = 2 dB: envelope more than 1 dB below eta (S/N)_b: %s\\n', mat2str(d < -1)), end
end
plot(k(1:200), y(1:200), k(1:200), g*mn(1:200)), grid on
xlabel('sample'), ylabel('y')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Envelope detector in noise: output SNR measured by fitting the message
K, a = 200000, 0.5; k = np.arange(K)   # samples at the rate 2W, modulation index
mn = np.cos(2*np.pi*0.025*k)           # normalised tone, power 0.5
g0 = np.random.default_rng(3); nI = g0.standard_normal(K); nQ = g0.standard_normal(K)
PR = (1 + a**2/2)/2; eta = a**2*0.5/(1 + a**2*0.5)   # carrier amplitude 1
for s in (30, 2):                      # baseband SNR (dB)
    sg = np.sqrt(2*PR/10**(s/10))      # each noise part has power 2 N0 W
    V = np.sqrt((1 + a*mn + sg*nI)**2 + (sg*nQ)**2)  # the envelope
    y = V - V.mean()                   # block the DC
    g = (y @ mn)/(mn @ mn); e = y - g*mn   # fit the message
    d = 10*np.log10(g**2*np.mean(mn**2)/np.mean(e**2)) - (s + 10*np.log10(eta))
    if s == 30: print(f'(S/N)_b = 30 dB: envelope within 0.2 dB of eta (S/N)_b: {str(abs(d) < 0.2).lower()}')
    else: print(f'(S/N)_b = 2 dB: envelope more than 1 dB below eta (S/N)_b: {str(d < -1).lower()}')
plt.plot(k[:200], y[:200], k[:200], g*mn[:200]); plt.grid(True)
plt.xlabel('sample'); plt.ylabel('y')
plt.show()`},

/* -------------------------------------------------------------- 5.3 ---- */
'fm-gain': {
  title:'Gain of FM and PM over baseband',
  what:'For a tone, $P_{m_n}=0.5$, prints the bandwidth ratio $\\Omega=2(\\beta+1)$ and the gains $3\\beta^2P_{m_n}$ and $\\beta^2P_{m_n}$ in dB for $\\beta=1$ to $5$. It then plots both gains.',
  try:'Change the message to speech, $P_{m_n}=0.1$. Predict by how many dB every gain falls.',
  out:'beta = 1: Omega =  4, FM  1.8 dB, PM -3.0 dB\nbeta = 2: Omega =  6, FM  7.8 dB, PM  3.0 dB\nbeta = 3: Omega =  8, FM 11.3 dB, PM  6.5 dB\nbeta = 4: Omega = 10, FM 13.8 dB, PM  9.0 dB\nbeta = 5: Omega = 12, FM 15.7 dB, PM 11.0 dB',
  m:`% FM and PM gain over baseband for a tone, and the bandwidth ratio
Pmn = 0.5;                             % normalised message power of a tone
for beta = 1:5
  Om = 2*(beta + 1);                   % Carson bandwidth over W
  gFM = 3*beta^2*Pmn;                  % FM gain over baseband
  gPM = beta^2*Pmn;                    % PM gain over baseband
  fprintf('beta = %d: Omega = %2d, FM %4.1f dB, PM %4.1f dB\\n', ...
          beta, Om, 10*log10(gFM), 10*log10(gPM))
end

b = linspace(0.5, 8, 100);             % a range of indices
plot(b, 10*log10(3*b.^2*Pmn), b, 10*log10(b.^2*Pmn), '--'), grid on
xlabel('beta'), ylabel('gain over baseband (dB)'), legend('FM', 'PM')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# FM and PM gain over baseband for a tone, and the bandwidth ratio
Pmn = 0.5                              # normalised message power of a tone
for beta in range(1, 6):
    Om = 2*(beta + 1)                  # Carson bandwidth over W
    gFM = 3*beta**2*Pmn                # FM gain over baseband
    gPM = beta**2*Pmn                  # PM gain over baseband
    print(f'beta = {beta}: Omega = {Om:2d}, FM {10*np.log10(gFM):4.1f} dB, '
          f'PM {10*np.log10(gPM):4.1f} dB')

b = np.linspace(0.5, 8, 100)           # a range of indices
plt.plot(b, 10*np.log10(3*b**2*Pmn), b, 10*np.log10(b**2*Pmn), '--'); plt.grid(True)
plt.xlabel('beta'); plt.ylabel('gain over baseband (dB)'); plt.legend(['FM', 'PM'])
plt.show()`},

'fm-power': {
  title:'Transmitter power for an FM link',
  what:'Works the example: a tone with $W=10$ kHz, $\\beta=4$, $70$ dB of loss and $N_0=2\\times10^{-14}$ W/Hz. It prints $B_c$, the baseband SNR needed for $50$ dB, and $P_T$ for FM and PM.',
  try:'Raise the index to $\\beta=8$. Predict the new FM power and bandwidth before you run it.',
  out:'B_c = 100 kHz\n(S/N)_b needed = 36.2 dB\nFM: P_T = 8.33 W\nPM: P_T = 25.00 W',
  m:`% FM link: bandwidth, baseband SNR needed and transmitter power for 50 dB
W = 10e3; beta = 4; Pmn = 0.5;         % message band (Hz), index, a tone
N0 = 2e-14; LdB = 70;                  % noise density (W/Hz), loss (dB)
SNRo = 10^(50/10);                     % the output target as a ratio
Bc = 2*(beta + 1)*W;                   % Carson bandwidth (Hz)
gFM = 3*beta^2*Pmn; gPM = beta^2*Pmn;  % gains over baseband
PT = @(g) SNRo./g*N0*W*10^(LdB/10);    % transmitter power for a gain g (W)
fprintf('B_c = %.0f kHz\\n', Bc/1e3)
fprintf('(S/N)_b needed = %.1f dB\\n', 10*log10(SNRo/gFM))
fprintf('FM: P_T = %.2f W\\n', PT(gFM))
fprintf('PM: P_T = %.2f W\\n', PT(gPM))

b = linspace(1, 8, 100);               % a range of indices
semilogy(b, PT(3*b.^2*Pmn), b, PT(b.^2*Pmn), '--'), grid on
xlabel('beta'), ylabel('P_T (W)'), legend('FM', 'PM')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# FM link: bandwidth, baseband SNR needed and transmitter power for 50 dB
W, beta, Pmn = 10e3, 4, 0.5            # message band (Hz), index, a tone
N0, LdB = 2e-14, 70                    # noise density (W/Hz), loss (dB)
SNRo = 10**(50/10)                     # the output target as a ratio
Bc = 2*(beta + 1)*W                    # Carson bandwidth (Hz)
gFM, gPM = 3*beta**2*Pmn, beta**2*Pmn  # gains over baseband
PT = lambda g: SNRo/g*N0*W*10**(LdB/10)   # transmitter power for a gain g (W)
print(f'B_c = {Bc/1e3:.0f} kHz')
print(f'(S/N)_b needed = {10*np.log10(SNRo/gFM):.1f} dB')
print(f'FM: P_T = {PT(gFM):.2f} W')
print(f'PM: P_T = {PT(gPM):.2f} W')

b = np.linspace(1, 8, 100)             # a range of indices
plt.semilogy(b, PT(3*b**2*Pmn), b, PT(b**2*Pmn), '--'); plt.grid(True)
plt.xlabel('beta'); plt.ylabel('P_T (W)'); plt.legend(['FM', 'PM'])
plt.show()`},

'fm-sim': {
  title:'Noise at an FM discriminator',
  what:'Adds noise to an unmodulated carrier, takes the phase, differentiates it and keeps $|f|<W$. It compares the measured noise power with $2N_0W^3/(3A_c^2)$.',
  try:'Double $W$ to $10$ kHz. Predict the factor by which the noise power grows.',
  out:'theory P_no = 833 Hz^2\nsimulated P_no within 5% of theory: true',
  m:`% FM discriminator noise: carrier plus noise, phase differentiated, filtered
fs = 200e3; N = 2^20; Ac = 1;          % sampling rate, samples, carrier amplitude
N0 = 1e-8; W = 5e3;                    % noise density (W/Hz), message band (Hz)
rng(3); s = sqrt(N0*fs);               % n_I and n_Q have PSD N0 on |f| < fs/2
nI = s*randn(N, 1); nQ = s*randn(N, 1);
th = unwrap(angle(Ac + nI + 1j*nQ));   % phase of the received phasor
fi = diff(th)*fs/(2*pi);               % discriminator output (Hz)
M = numel(fi); f = (0:M-1)'*fs/M;      % frequency of each bin
f(f >= fs/2) = f(f >= fs/2) - fs;
y = real(ifft(fft(fi).*(abs(f) < W))); % message filter |f| < W
Psim = mean(y.^2); Pth = 2*N0*W^3/(3*Ac^2);
fprintf('theory P_no = %.0f Hz^2\\n', Pth)
ok = abs(Psim/Pth - 1) < 0.05;
fprintf('simulated P_no within 5%% of theory: %s\\n', mat2str(ok))
plot((0:999)/fs*1e3, y(1:1000)), grid on
xlabel('t (ms)'), ylabel('output noise (Hz)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# FM discriminator noise: carrier plus noise, phase differentiated, filtered
fs, N, Ac = 200e3, 2**20, 1            # sampling rate, samples, carrier amplitude
N0, W = 1e-8, 5e3                      # noise density (W/Hz), message band (Hz)
rng = np.random.default_rng(3); s = np.sqrt(N0*fs)   # n_I, n_Q: PSD N0 on |f| < fs/2
nI, nQ = s*rng.standard_normal(N), s*rng.standard_normal(N)
th = np.unwrap(np.angle(Ac + nI + 1j*nQ))   # phase of the received phasor
fi = np.diff(th)*fs/(2*np.pi)          # discriminator output (Hz)
f = np.fft.fftfreq(fi.size, 1/fs)      # frequency of each bin
y = np.real(np.fft.ifft(np.fft.fft(fi)*(np.abs(f) < W)))   # message filter |f| < W
Psim, Pth = np.mean(y**2), 2*N0*W**3/(3*Ac**2)
print(f'theory P_no = {Pth:.0f} Hz^2')
ok = abs(Psim/Pth - 1) < 0.05
print(f'simulated P_no within 5% of theory: {str(ok).lower()}')
plt.plot(np.arange(1000)/fs*1e3, y[:1000]); plt.grid(True)
plt.xlabel('t (ms)'); plt.ylabel('output noise (Hz)')
plt.show()`},

/* -------------------------------------------------------------- 5.4 ---- */
'th-design': {
  title:'FM design with a threshold',
  what:'Works the example: $W=5$ kHz, $P_{m_n}=0.25$, at most $70$ kHz, $50$ dB of loss. It finds $\\beta$, checks the threshold and gives $P_T$, then solves the cubic for the design at threshold.',
  try:'Lower the target to $30$ dB with $\\beta=6$. Predict whether the link is still above its threshold.',
  out:'beta = 6, (S/N)_b = 370.4, threshold = 140\nP_T with the bandwidth limit = 18.5 W\nat threshold: beta = 8.41, P_T = 9.4 W',
  m:`% FM design for 40 dB: bandwidth-limited index, threshold check, power
W = 5e3; Pmn = 0.25; N0 = 1e-10;       % message band (Hz), power, noise density
Bmax = 70e3; L = 10^(50/10);           % largest bandwidth (Hz), channel loss
SNRo = 10^(40/10);                     % the output target as a ratio
beta = Bmax/(2*W) - 1;                 % largest index inside the band
SNRb = SNRo/(3*beta^2*Pmn);            % baseband SNR needed
fprintf('beta = %d, (S/N)_b = %.1f, threshold = %d\\n', beta, SNRb, 20*(beta + 1))
fprintf('P_T with the bandwidth limit = %.1f W\\n', SNRb*N0*W*L)
r = roots([60*Pmn, 60*Pmn, 0, -SNRo]); % 60 beta^2 (beta+1) P_mn = target
b0 = real(r(abs(imag(r)) < 1e-9 & real(r) > 0));   % the positive real root
fprintf('at threshold: beta = %.2f, P_T = %.1f W\\n', b0, 20*(b0 + 1)*N0*W*L)

b = linspace(4, 12, 200);              % a range of indices
PT = max(20*(b + 1), SNRo./(3*b.^2*Pmn))*N0*W*L;   % threshold or target
plot(b, PT), grid on, xlabel('beta'), ylabel('P_T (W)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# FM design for 40 dB: bandwidth-limited index, threshold check, power
W, Pmn, N0 = 5e3, 0.25, 1e-10          # message band (Hz), power, noise density
Bmax, L = 70e3, 10**(50/10)            # largest bandwidth (Hz), channel loss
SNRo = 10**(40/10)                     # the output target as a ratio
beta = int(Bmax/(2*W) - 1)             # largest index inside the band
SNRb = SNRo/(3*beta**2*Pmn)            # baseband SNR needed
print(f'beta = {beta}, (S/N)_b = {SNRb:.1f}, threshold = {20*(beta + 1)}')
print(f'P_T with the bandwidth limit = {SNRb*N0*W*L:.1f} W')
r = np.roots([60*Pmn, 60*Pmn, 0, -SNRo])  # 60 beta^2 (beta+1) P_mn = target
b0 = r[(abs(r.imag) < 1e-9) & (r.real > 0)].real[0]   # the positive real root
print(f'at threshold: beta = {b0:.2f}, P_T = {20*(b0 + 1)*N0*W*L:.1f} W')

b = np.linspace(4, 12, 200)            # a range of indices
PT = np.maximum(20*(b + 1), SNRo/(3*b**2*Pmn))*N0*W*L   # threshold or target
plt.plot(b, PT); plt.grid(True); plt.xlabel('beta'); plt.ylabel('P_T (W)')
plt.show()`},

'th-preemph': {
  title:'The gain of de-emphasis',
  what:'For $W=15$ kHz, prints the corner frequency and the noise reduction $\\frac{(W/f_0)^3}{3[W/f_0-\\arctan(W/f_0)]}$ for $\\tau=75$ and $50$ $\\mu$s. It then plots the reduction against $W/f_0$.',
  try:'Use $W=5$ kHz for a voice channel. Predict whether the gain at $75$ $\\mu$s rises or falls.',
  out:'tau = 75 us: f0 = 2122 Hz, gain = 20.88 = 13.2 dB\ntau = 50 us: f0 = 3183 Hz, gain = 10.41 = 10.2 dB',
  m:`% Noise reduction of de-emphasis for the two broadcast time constants
W = 15e3;                              % message bandwidth (Hz)
for tau = [75e-6 50e-6]
  f0 = 1/(2*pi*tau);                   % corner frequency (Hz)
  x = W/f0;                            % band edge over corner
  G = x^3/(3*(x - atan(x)));           % noise reduction factor
  fprintf('tau = %2.0f us: f0 = %4.0f Hz, gain = %.2f = %.1f dB\\n', ...
          tau*1e6, f0, G, 10*log10(G))
end

x = linspace(0.1, 10, 200);            % a range of W/f0
plot(x, 10*log10(x.^3./(3*(x - atan(x))))), grid on
xlabel('W/f_0'), ylabel('noise reduction (dB)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Noise reduction of de-emphasis for the two broadcast time constants
W = 15e3                               # message bandwidth (Hz)
for tau in (75e-6, 50e-6):
    f0 = 1/(2*np.pi*tau)               # corner frequency (Hz)
    x = W/f0                           # band edge over corner
    G = x**3/(3*(x - np.arctan(x)))    # noise reduction factor
    print(f'tau = {tau*1e6:2.0f} us: f0 = {f0:4.0f} Hz, gain = {G:.2f} = '
          f'{10*np.log10(G):.1f} dB')

x = np.linspace(0.1, 10, 200)          # a range of W/f0
plt.plot(x, 10*np.log10(x**3/(3*(x - np.arctan(x))))); plt.grid(True)
plt.xlabel('W/f0'); plt.ylabel('noise reduction (dB)')
plt.show()`},

'th-click': {
  title:'Clicks below threshold',
  what:'Simulates an FM discriminator on a carrier in noise at two carrier-to-noise ratios in the band $B_c$. Above threshold the output noise matches $2N_0W^3/(3A_c^2)$. Below it, clicks multiply it.',
  try:'Try $10$ dB, the threshold. Predict whether the noise is closer to the formula or to the $3$ dB case.',
  out:'CNR = 20 dB: noise within 5% of the formula: true\nCNR = 3 dB: noise more than 5 times the formula: true',
  m:`% FM discriminator noise above and below threshold, carrier unmodulated
fs = 100e3; N = 2^20; Ac = 1; W = 5e3; % fs plays the band B_c (Hz)
rng(5); g = randn(N, 2);               % one noise record for both runs
for cnr = [20 3]                       % P_R/(N0 B_c) in dB
  N0 = Ac^2/2/(10^(cnr/10)*fs);        % noise density for that ratio
  n = sqrt(N0*fs)*g;                   % n_I and n_Q, PSD N0 on |f| < fs/2
  fi = diff(unwrap(angle(Ac + n(:,1) + 1j*n(:,2))))*fs/(2*pi);
  M = numel(fi); f = (0:M-1)'*fs/M; f(f >= fs/2) = f(f >= fs/2) - fs;
  y = real(ifft(fft(fi).*(abs(f) < W)));   % message filter |f| < W
  r = mean(y.^2)/(2*N0*W^3/(3*Ac^2));  % measured over formula
  if cnr == 20
    fprintf('CNR = 20 dB: noise within 5%% of the formula: %s\\n', mat2str(abs(r - 1) < 0.05))
  else
    fprintf('CNR = 3 dB: noise more than 5 times the formula: %s\\n', mat2str(r > 5))
  end
end
plot((0:1999)/fs*1e3, y(1:2000)), grid on
xlabel('t (ms)'), ylabel('output at 3 dB (Hz)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# FM discriminator noise above and below threshold, carrier unmodulated
fs, N, Ac, W = 100e3, 2**20, 1, 5e3    # fs plays the band B_c (Hz)
g = np.random.default_rng(5).standard_normal((N, 2))   # one noise record
for cnr in (20, 3):                    # P_R/(N0 B_c) in dB
    N0 = Ac**2/2/(10**(cnr/10)*fs)     # noise density for that ratio
    n = np.sqrt(N0*fs)*g               # n_I and n_Q, PSD N0 on |f| < fs/2
    fi = np.diff(np.unwrap(np.angle(Ac + n[:, 0] + 1j*n[:, 1])))*fs/(2*np.pi)
    f = np.fft.fftfreq(fi.size, 1/fs)
    y = np.real(np.fft.ifft(np.fft.fft(fi)*(np.abs(f) < W)))   # message filter
    r = np.mean(y**2)/(2*N0*W**3/(3*Ac**2))   # measured over formula
    if cnr == 20:
        print(f'CNR = 20 dB: noise within 5% of the formula: {str(abs(r - 1) < 0.05).lower()}')
    else:
        print(f'CNR = 3 dB: noise more than 5 times the formula: {str(r > 5).lower()}')
plt.plot(np.arange(2000)/fs*1e3, y[:2000]); plt.grid(True)
plt.xlabel('t (ms)'); plt.ylabel('output at 3 dB (Hz)')
plt.show()`},

/* -------------------------------------------------------------- 5.5 ---- */
'cmp-example': {
  title:'AM, SSB and FM in one channel',
  what:'Works the example: $P_T=5$ kW, $80$ dB of loss, $N_0=2\\times10^{-12}$ W/Hz, $W=8$ kHz, $P_{m_n}=0.2$ and a $120$ kHz channel. It prints the output SNR of AM, SSB and FM.',
  try:'Narrow the channel to $60$ kHz. Predict the new FM index and output SNR.',
  out:'(S/N)_b = 3125 = 34.9 dB\nAM: 26.4 dB, SSB: 34.9 dB\nFM: beta = 6.5, threshold 150, 49.0 dB',
  m:`% One channel, three systems: AM, SSB and FM output SNR
PT = 5e3; L = 10^(80/10); N0 = 2e-12;  % power (W), loss, noise density (W/Hz)
W = 8e3; Pmn = 0.2; Bch = 120e3;       % message band (Hz), power, channel (Hz)
SNRb = PT/L/(N0*W);                    % baseband SNR
a = 0.9; eta = a^2*Pmn/(1 + a^2*Pmn);  % AM efficiency
beta = Bch/(2*W) - 1;                  % largest FM index in the channel
g = 3*beta^2*Pmn;                      % FM gain over baseband
fprintf('(S/N)_b = %.0f = %.1f dB\\n', SNRb, 10*log10(SNRb))
fprintf('AM: %.1f dB, SSB: %.1f dB\\n', 10*log10(eta*SNRb), 10*log10(SNRb))
fprintf('FM: beta = %.1f, threshold %.0f, %.1f dB\\n', beta, 20*(beta + 1), 10*log10(g*SNRb))

bar(10*log10([eta 1 g]*SNRb)), grid on  % the three outputs in dB
set(gca, 'XTickLabel', {'AM', 'SSB', 'FM'}), ylabel('(S/N)_o (dB)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# One channel, three systems: AM, SSB and FM output SNR
PT, L, N0 = 5e3, 10**(80/10), 2e-12   # power (W), loss, noise density (W/Hz)
W, Pmn, Bch = 8e3, 0.2, 120e3          # message band (Hz), power, channel (Hz)
SNRb = PT/L/(N0*W)                     # baseband SNR
a = 0.9; eta = a**2*Pmn/(1 + a**2*Pmn) # AM efficiency
beta = Bch/(2*W) - 1                   # largest FM index in the channel
g = 3*beta**2*Pmn                      # FM gain over baseband
print(f'(S/N)_b = {SNRb:.0f} = {10*np.log10(SNRb):.1f} dB')
print(f'AM: {10*np.log10(eta*SNRb):.1f} dB, SSB: {10*np.log10(SNRb):.1f} dB')
print(f'FM: beta = {beta:.1f}, threshold {20*(beta + 1):.0f}, {10*np.log10(g*SNRb):.1f} dB')

plt.bar(['AM', 'SSB', 'FM'], 10*np.log10(np.array([eta, 1, g])*SNRb)); plt.grid(True)
plt.ylabel('(S/N)_o (dB)')
plt.show()`},

'cmp-power': {
  title:'Power for one target, three systems',
  what:'In the same channel, finds the transmitter power each system needs for $(S/N)_o=40$ dB: SSB, AM with $a=0.9$, and FM with $\\beta=6.5$, with the threshold check.',
  try:'Ask for $60$ dB instead. Predict the factor by which every power grows.',
  out:'SSB: P_T = 16000 W\nAM:  P_T = 114765 W\nFM:  P_T = 631 W, above threshold: true',
  m:`% Transmitter power each system needs for 40 dB in the same channel
L = 10^(80/10); N0 = 2e-12;            % loss, noise density (W/Hz)
W = 8e3; Pmn = 0.2;                    % message band (Hz), normalised power
k = 1/(L*N0*W);                        % baseband SNR per watt sent
SNRo = 10^(40/10);                     % the output target
eta = 0.81*Pmn/(1 + 0.81*Pmn);         % AM efficiency at a = 0.9
g = 3*6.5^2*Pmn;                       % FM gain at beta = 6.5
fprintf('SSB: P_T = %.0f W\\n', SNRo/k)
fprintf('AM:  P_T = %.0f W\\n', SNRo/(eta*k))
ok = SNRo/g > 20*(6.5 + 1);            % (S/N)_b needed is above the threshold
fprintf('FM:  P_T = %.0f W, above threshold: %s\\n', SNRo/(g*k), mat2str(ok))

bar(log10(SNRo./([1 eta g]*k))), grid on   % powers on a log scale
set(gca, 'XTickLabel', {'SSB', 'AM', 'FM'}), ylabel('log_{10} P_T (W)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Transmitter power each system needs for 40 dB in the same channel
L, N0 = 10**(80/10), 2e-12             # loss, noise density (W/Hz)
W, Pmn = 8e3, 0.2                      # message band (Hz), normalised power
k = 1/(L*N0*W)                         # baseband SNR per watt sent
SNRo = 10**(40/10)                     # the output target
eta = 0.81*Pmn/(1 + 0.81*Pmn)          # AM efficiency at a = 0.9
g = 3*6.5**2*Pmn                       # FM gain at beta = 6.5
print(f'SSB: P_T = {SNRo/k:.0f} W')
print(f'AM:  P_T = {SNRo/(eta*k):.0f} W')
ok = SNRo/g > 20*(6.5 + 1)             # (S/N)_b needed is above the threshold
print(f'FM:  P_T = {SNRo/(g*k):.0f} W, above threshold: {str(ok).lower()}')

plt.bar(['SSB', 'AM', 'FM'], np.log10(SNRo/(np.array([1, eta, g])*k))); plt.grid(True)
plt.ylabel('log10 P_T (W)')
plt.show()`},

'cmp-table': {
  title:'Bandwidth and power efficiency side by side',
  what:'Takes a message with $P_{m_n}=0.2$. For SSB, DSB-SC, AM with $a=0.9$ and FM with $\\beta=6.5$, prints $B_T/W$, $W/B_T$ and the gain over baseband.',
  try:'Lower the FM index to $\\beta=1$. Predict whether FM still beats SSB in gain.',
  out:'SSB    B_T/W =  1.0, W/B_T = 1.000, gain =   0.0 dB\nDSB-SC B_T/W =  2.0, W/B_T = 0.500, gain =   0.0 dB\nAM     B_T/W =  2.0, W/B_T = 0.500, gain =  -8.6 dB\nFM     B_T/W = 15.0, W/B_T = 0.067, gain =  14.0 dB',
  m:`% Bandwidth and power efficiency of each system, P_mn = 0.2
Pmn = 0.2; a = 0.9; beta = 6.5;        % message power, AM index, FM index
names = {'SSB', 'DSB-SC', 'AM', 'FM'};
BW = [1 2 2 2*(beta + 1)];             % transmission bandwidth over W
g = [1 1 a^2*Pmn/(1 + a^2*Pmn) 3*beta^2*Pmn];   % gain over baseband
for i = 1:4
  fprintf('%-6s B_T/W = %4.1f, W/B_T = %.3f, gain = %5.1f dB\\n', ...
          names{i}, BW(i), 1/BW(i), 10*log10(g(i)))
end

plot(1./BW, 10*log10(g), 'o'), grid on  % each system as a point
text(1./BW + 0.02, 10*log10(g), names)
xlabel('W/B_T'), ylabel('gain over baseband (dB)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Bandwidth and power efficiency of each system, P_mn = 0.2
Pmn, a, beta = 0.2, 0.9, 6.5           # message power, AM index, FM index
names = ['SSB', 'DSB-SC', 'AM', 'FM']
BW = np.array([1, 2, 2, 2*(beta + 1)]) # transmission bandwidth over W
g = np.array([1, 1, a**2*Pmn/(1 + a**2*Pmn), 3*beta**2*Pmn])   # gain over baseband
for name, bw, gi in zip(names, BW, g):
    print(f'{name:<6s} B_T/W = {bw:4.1f}, W/B_T = {1/bw:.3f}, gain = {10*np.log10(gi):5.1f} dB')

plt.plot(1/BW, 10*np.log10(g), 'o'); plt.grid(True)   # each system as a point
for name, x, y in zip(names, 1/BW, 10*np.log10(g)):
    plt.text(x + 0.02, y, name)
plt.xlabel('W/B_T'); plt.ylabel('gain over baseband (dB)')
plt.show()`},

/* -------------------------------------------------------------- 5.6 ---- */
'nf-friis': {
  title:'Noise figure of a receiver front end',
  what:'Works the example: an LNA ($20$ dB, $1.5$ dB), a mixer ($-6$ dB, $6$ dB) and an IF amplifier ($30$ dB, $10$ dB). It applies the Friis formula in both orders and prints $F$ and $T_e$.',
  try:'Raise the LNA gain to $30$ dB. Predict whether $F$ moves toward $1.5$ dB.',
  out:'LNA first: F = 2.55 dB, T_e = 232 K\nmixer first: F = 7.77 dB, T_e = 1445 K',
  m:`% Friis formula for a three-stage front end, in two orders
T0 = 290;                              % standard temperature (K)
G = 10.^([20 -6 30]/10);               % gains: LNA, mixer, IF amplifier
F = 10.^([1.5 6 10]/10);               % noise figures as ratios
names = {'LNA first', 'mixer first'};
orders = {[1 2 3], [2 1 3]};
for i = 1:2
  g = G(orders{i}); f = F(orders{i});  % stages in this order
  Ft = f(1) + (f(2) - 1)/g(1) + (f(3) - 1)/(g(1)*g(2));   % Friis
  fprintf('%s: F = %.2f dB, T_e = %.0f K\\n', names{i}, 10*log10(Ft), (Ft - 1)*T0)
end

part = [F(1) - 1, (F(2) - 1)/G(1), (F(3) - 1)/(G(1)*G(2))];    % LNA first
bar(part), grid on, set(gca, 'XTickLabel', {'LNA', 'mixer', 'IF'})
ylabel('contribution to F - 1')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Friis formula for a three-stage front end, in two orders
T0 = 290                               # standard temperature (K)
G = 10**(np.array([20, -6, 30])/10)    # gains: LNA, mixer, IF amplifier
F = 10**(np.array([1.5, 6, 10])/10)    # noise figures as ratios
for name, o in (('LNA first', [0, 1, 2]), ('mixer first', [1, 0, 2])):
    g, f = G[o], F[o]                  # stages in this order
    Ft = f[0] + (f[1] - 1)/g[0] + (f[2] - 1)/(g[0]*g[1])   # Friis
    print(f'{name}: F = {10*np.log10(Ft):.2f} dB, T_e = {(Ft - 1)*T0:.0f} K')

part = [F[0] - 1, (F[1] - 1)/G[0], (F[2] - 1)/(G[0]*G[1])]    # LNA first
plt.bar(['LNA', 'mixer', 'IF'], part); plt.grid(True)
plt.ylabel('contribution to F - 1')
plt.show()`},

'nf-repeater': {
  title:'A repeatered cable',
  what:'Works the example: $240$ km at $1.5$ dB/km, $B=5$ kHz, $F_a=6$ dB and $(S/N)_o=35$ dB. It prints $P_T$ with one amplifier at the end and with $20$ repeaters, then plots $P_T$ against $K$.',
  try:'Use $30$ segments. Predict whether $P_T$ falls by more or less than it did from $1$ to $20$.',
  out:'one amplifier: P_T = 234.0 dBW\n20 repeaters: F = 37.0 dB, P_T = -95.0 dBW = 318 pW',
  m:`% Transmitter power of a cable link with and without repeaters
N0B = 4e-21*5e3;                       % noise power kT0 B (W)
Fa = 10^(6/10); SNRo = 10^(35/10);     % amplifier noise figure, target
Ltot = 1.5*240;                        % total loss (dB)
PT1 = 10*log10(SNRo*10^(Ltot/10)*Fa*N0B);    % one amplifier at the end
fprintf('one amplifier: P_T = %.1f dBW\\n', PT1)
K = 20; Ls = 10^(Ltot/K/10);           % segments and segment loss
F = K*Ls*Fa;                           % chain noise figure, K - 1 dropped
PT = SNRo*F*N0B;                       % transmitter power (W)
fprintf('%d repeaters: F = %.1f dB, P_T = %.1f dBW = %.0f pW\\n', ...
        K, 10*log10(F), 10*log10(PT), PT*1e12)

k = 1:30; Fk = k.*10.^(Ltot./k/10)*Fa - (k - 1);   % F for each K
plot(k, 10*log10(SNRo*Fk*N0B)), grid on
xlabel('K'), ylabel('P_T (dBW)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Transmitter power of a cable link with and without repeaters
N0B = 4e-21*5e3                        # noise power kT0 B (W)
Fa, SNRo = 10**(6/10), 10**(35/10)     # amplifier noise figure, target
Ltot = 1.5*240                         # total loss (dB)
PT1 = 10*np.log10(SNRo*10**(Ltot/10)*Fa*N0B)   # one amplifier at the end
print(f'one amplifier: P_T = {PT1:.1f} dBW')
K = 20; Ls = 10**(Ltot/K/10)           # segments and segment loss
F = K*Ls*Fa                            # chain noise figure, K - 1 dropped
PT = SNRo*F*N0B                        # transmitter power (W)
print(f'{K} repeaters: F = {10*np.log10(F):.1f} dB, P_T = {10*np.log10(PT):.1f} dBW'
      f' = {PT*1e12:.0f} pW')

k = np.arange(1, 31); Fk = k*10**(Ltot/k/10)*Fa - (k - 1)   # F for each K
plt.plot(k, 10*np.log10(SNRo*Fk*N0B)); plt.grid(True)
plt.xlabel('K'); plt.ylabel('P_T (dBW)')
plt.show()`},

'nf-floor': {
  title:'Thermal noise floor and noise bandwidth',
  what:'Prints $N_0=kT_0$ and integrates $|H(f)|^2$ of an RC filter with $f_3=10$ kHz to find $B_{\\text{neq}}$. Then it gives the noise floor of a receiver with $F=6$ dB.',
  try:'Replace the RC filter by an ideal one of width $10$ kHz. Predict the change of the noise floor in dB.',
  out:'N0 = kT0 = 4.00e-21 W/Hz = -174.0 dBm/Hz\nRC filter, f3 = 10 kHz: B_neq = 15.71 kHz (pi f3/2 = 15.71 kHz)\nnoise floor with F = 6 dB: -126.0 dBm',
  m:`% Thermal noise density, noise-equivalent bandwidth of an RC filter, floor
k = 1.380649e-23; T0 = 290;            % Boltzmann's constant, temperature (K)
N0 = k*T0;                             % noise density (W/Hz)
fprintf('N0 = kT0 = %.2e W/Hz = %.1f dBm/Hz\\n', N0, 10*log10(N0) + 30)
f3 = 10e3;                             % 3 dB frequency of the RC filter (Hz)
f = [0 logspace(-2, 10, 200001)];      % frequency grid up to 10 GHz
H2 = 1./(1 + (f/f3).^2);               % |H(f)|^2, peak G = 1
Bneq = sum((H2(2:end) + H2(1:end-1))/2.*diff(f));   % (1/2G) of both sides
fprintf('RC filter, f3 = 10 kHz: B_neq = %.2f kHz (pi f3/2 = %.2f kHz)\\n', ...
        Bneq/1e3, pi*f3/2/1e3)
Fdb = 6;                               % receiver noise figure (dB)
fprintf('noise floor with F = 6 dB: %.1f dBm\\n', 10*log10(N0*Bneq) + 30 + Fdb)

semilogx(f(2:end), 10*log10(H2(2:end))), grid on, xlim([1e2 1e6])
xlabel('f (Hz)'), ylabel('|H(f)|^2 (dB)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Thermal noise density, noise-equivalent bandwidth of an RC filter, floor
k, T0 = 1.380649e-23, 290              # Boltzmann's constant, temperature (K)
N0 = k*T0                              # noise density (W/Hz)
print(f'N0 = kT0 = {N0:.2e} W/Hz = {10*np.log10(N0) + 30:.1f} dBm/Hz')
f3 = 10e3                              # 3 dB frequency of the RC filter (Hz)
f = np.r_[0, np.logspace(-2, 10, 200001)]   # frequency grid up to 10 GHz
H2 = 1/(1 + (f/f3)**2)                 # |H(f)|^2, peak G = 1
Bneq = np.sum((H2[1:] + H2[:-1])/2*np.diff(f))   # (1/2G) of both sides
print(f'RC filter, f3 = 10 kHz: B_neq = {Bneq/1e3:.2f} kHz (pi f3/2 = {np.pi*f3/2/1e3:.2f} kHz)')
Fdb = 6                                # receiver noise figure (dB)
print(f'noise floor with F = 6 dB: {10*np.log10(N0*Bneq) + 30 + Fdb:.1f} dBm')

plt.semilogx(f[1:], 10*np.log10(H2[1:])); plt.grid(True); plt.xlim(1e2, 1e6)
plt.xlabel('f (Hz)'); plt.ylabel('|H(f)|^2 (dB)')
plt.show()`}

};
