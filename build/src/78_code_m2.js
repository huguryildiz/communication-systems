/* ==========================================================================
   Code for Module 2: programs in MATLAB and Python
   One entry a program, keyed by a short name. Each program builds a signal
   from the section and prints the number the section computes, with the same
   wording in both languages, so `out` is one text for both. MATLAB uses no
   toolbox; Python uses NumPy and Matplotlib only.
   `title`, `what` and `try` are student text and go through md(); the code
   is plain text. Each section closes with a code page (`CODE_BANKS_M2`) that
   pages through its programs.
   verify/code_check.py runs every entry in both languages and compares what
   it prints with `out`.
   ========================================================================== */
const CODE_BANKS_M2 = {
  'm2-code-dsb':   ['dsb-spectrum', 'dsb-power', 'dsb-demod'],
  'm2-code-am':    ['am-index', 'am-efficiency', 'am-envelope'],
  'm2-code-ssb':  ['ssb-hilbert', 'ssb-phase', 'ssb-offset'],
  'm2-code-vsb':  ['vsb-check', 'vsb-demod', 'vsb-tv'],
  'm2-code-mod':  ['mod-powerlaw', 'mod-switching', 'mod-ring', 'mod-envelope'],
  'm2-code-mux':  ['mux-fdm', 'mux-qcm', 'mux-crosstalk'],
  'm2-code-radio': ['radio-plan', 'radio-image', 'radio-chain']
};

const CODE_M2 = {

/* -------------------------------------------------------------- 2.2 ---- */
'dsb-spectrum': {
  title:'The lines of a DSB-SC spectrum',
  what:'Builds $u(t)=A_c\\,m(t)\\cos(2\\pi f_ct)$ for $m(t)=2\\cos(2\\pi\\,1000\\,t)$, $A_c=5$ and $f_c=10$ kHz. It prints every spectral line and the bandwidth.',
  try:'Change the message frequency to 3000 Hz. Predict the four line frequencies and the bandwidth before you run it.',
  out:'f = -11000 Hz   weight 2.5000\nf =  -9000 Hz   weight 2.5000\nf =   9000 Hz   weight 2.5000\nf =  11000 Hz   weight 2.5000\nbandwidth B_T = 2000 Hz',
  m:`% DSB-SC with one tone: u(t) = Ac m(t) cos(2 pi fc t)
Ac = 5; fm = 1000; fc = 10e3;
fs = 100e3; N = 10000; t = (0:N-1)/fs;       % 0.1 s, a whole number of periods
u = Ac*2*cos(2*pi*fm*t).*cos(2*pi*fc*t);
U = fftshift(fft(u))/N;                      % line weights of the two-sided spectrum
f = (-N/2:N/2-1)*fs/N;
k = find(abs(U) > 0.1);                      % the lines that are really there
for i = k
    fprintf('f = %6d Hz   weight %.4f\\n', round(f(i)), abs(U(i)))
end
fp = f(k(f(k) > 0));                         % positive-frequency lines
fprintf('bandwidth B_T = %d Hz\\n', round(max(fp) - min(fp)))

stem(f/1e3, abs(U), 'filled'), grid on, xlim([-15 15])
xlabel('f (kHz)'), ylabel('|U(f)|')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# DSB-SC with one tone: u(t) = Ac m(t) cos(2 pi fc t)
Ac, fm, fc = 5, 1000, 10e3
fs, N = 100e3, 10000; t = np.arange(N)/fs   # 0.1 s, a whole number of periods
u = Ac*2*np.cos(2*np.pi*fm*t)*np.cos(2*np.pi*fc*t)
U = np.fft.fftshift(np.fft.fft(u))/N         # line weights of the two-sided spectrum
f = np.arange(-N//2, N//2)*fs/N
k = np.flatnonzero(np.abs(U) > 0.1)          # the lines that are really there
for i in k:
    print(f'f = {round(f[i]):6d} Hz   weight {abs(U[i]):.4f}')
fp = f[k][f[k] > 0]                          # positive-frequency lines
print(f'bandwidth B_T = {round(fp.max() - fp.min())} Hz')

plt.stem(f/1e3, np.abs(U)); plt.xlim(-15, 15); plt.grid(True)
plt.xlabel(r'$f$ (kHz)'); plt.ylabel(r'$|U(f)|$')
plt.show()`},

'dsb-power': {
  title:'The power of a DSB-SC wave',
  what:'Averages $u^2(t)$ for a two-tone message and compares the result with $A_c^2P_m/2$.',
  try:'Double $A_c$. Predict the measured power before you run it.',
  out:'P_m = 0.6250 W\nP_u measured = 5.0000 W\nA_c^2 P_m / 2 = 5.0000 W',
  m:`% Power of u(t) = Ac m(t) cos(2 pi fc t), as the time average of u^2
Ac = 4; fc = 20e3;
fs = 200e3; N = 20000; t = (0:N-1)/fs;      % 0.1 s, whole periods of every term
m = cos(2*pi*1000*t) + 0.5*cos(2*pi*2500*t);
u = Ac*m.*cos(2*pi*fc*t);
Pm = mean(m.^2);                             % message power
Pu = mean(u.^2);                             % modulated power, measured
fprintf('P_m = %.4f W\\n', Pm)
fprintf('P_u measured = %.4f W\\n', Pu)
fprintf('A_c^2 P_m / 2 = %.4f W\\n', Ac^2*Pm/2)

k = t < 2e-3;
plot(t(k)*1e3, u(k).^2, t(k)*1e3, Pu*ones(1, nnz(k)), '--', 'LineWidth', 1.4), grid on
xlabel('t (ms)'), ylabel('u^2(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Power of u(t) = Ac m(t) cos(2 pi fc t), as the time average of u^2
Ac, fc = 4, 20e3
fs, N = 200e3, 20000; t = np.arange(N)/fs   # 0.1 s, whole periods of every term
m = np.cos(2*np.pi*1000*t) + 0.5*np.cos(2*np.pi*2500*t)
u = Ac*m*np.cos(2*np.pi*fc*t)
Pm = np.mean(m**2)                           # message power
Pu = np.mean(u**2)                           # modulated power, measured
print(f'P_m = {Pm:.4f} W')
print(f'P_u measured = {Pu:.4f} W')
print(f'A_c^2 P_m / 2 = {Ac**2*Pm/2:.4f} W')

k = t < 2e-3
plt.plot(t[k]*1e3, u[k]**2, t[k]*1e3, Pu*np.ones(k.sum()), '--', linewidth=1.4)
plt.xlabel(r'$t$ (ms)'); plt.ylabel(r'$u^2(t)$'); plt.grid(True)
plt.show()`},

'dsb-demod': {
  title:'Coherent demodulation with a phase error',
  what:'Multiplies a DSB-SC wave by $\\cos(2\\pi f_ct+\\phi)$, removes everything above $5$ kHz, and prints the output amplitude beside $\\cos\\phi$.',
  try:'Add a phase of 120 degrees to the list. Predict both printed numbers before you run it.',
  out:'phi =  0 deg   output amplitude 1.0000   cos(phi) 1.0000\nphi = 30 deg   output amplitude 0.8660   cos(phi) 0.8660\nphi = 60 deg   output amplitude 0.5000   cos(phi) 0.5000\nphi = 90 deg   output amplitude 0.0000   cos(phi) 0.0000',
  m:`% Coherent demodulation: multiply by cos(2 pi fc t + phi), then lowpass
Ac = 2; fc = 20e3; fs = 200e3; N = 2000; t = (0:N-1)/fs;
u = Ac*cos(2*pi*1000*t).*cos(2*pi*fc*t);    % m(t) = cos(2 pi 1000 t)
f = (0:N-1)*fs/N; f(f >= fs/2) = f(f >= fs/2) - fs;
for phi = [0 30 60 90]
    x = u.*cos(2*pi*fc*t + phi*pi/180);      % the product
    X = fft(x); X(abs(f) > 5e3) = 0;         % ideal lowpass filter, 5 kHz
    y = real(ifft(X));
    fprintf('phi = %2d deg   output amplitude %.4f   cos(phi) %.4f\\n', ...
            phi, max(abs(y)), cos(phi*pi/180))
end

plot(t*1e3, y, t*1e3, Ac/2*cos(2*pi*1000*t), '--', 'LineWidth', 1.4), grid on
xlabel('t (ms)'), ylabel('y(t)'), legend('output, phi = 90 deg', '(A_c/2) m(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Coherent demodulation: multiply by cos(2 pi fc t + phi), then lowpass
Ac, fc, fs, N = 2, 20e3, 200e3, 2000; t = np.arange(N)/fs
u = Ac*np.cos(2*np.pi*1000*t)*np.cos(2*np.pi*fc*t)   # m(t) = cos(2 pi 1000 t)
f = np.fft.fftfreq(N, 1/fs)
for phi in [0, 30, 60, 90]:
    x = u*np.cos(2*np.pi*fc*t + phi*np.pi/180)      # the product
    X = np.fft.fft(x); X[np.abs(f) > 5e3] = 0       # ideal lowpass filter, 5 kHz
    y = np.real(np.fft.ifft(X))
    print(f'phi = {phi:2d} deg   output amplitude {np.max(np.abs(y)):.4f}'
          f'   cos(phi) {np.cos(phi*np.pi/180):.4f}')

plt.plot(t*1e3, y, t*1e3, Ac/2*np.cos(2*np.pi*1000*t), '--', linewidth=1.4)
plt.xlabel(r'$t$ (ms)'); plt.ylabel(r'$y(t)$'); plt.grid(True)
plt.legend(['output, phi = 90 deg', r'$(A_c/2)\\,m(t)$']); plt.show()`},

/* -------------------------------------------------------------- 2.3 ---- */
'am-index': {
  title:'Reading an AM wave written out',
  what:'Takes $u(t)=3\\cos(2\\pi\\,19\\,000\\,t)+20\\cos(2\\pi\\,20\\,000\\,t)+3\\cos(2\\pi\\,21\\,000\\,t)$, finds its lines, and prints the carrier, the index and the power ratio.',
  try:'Change both side amplitudes from 3 to 5. Predict the index and the power ratio before you run it.',
  out:'carrier: 20000 Hz, amplitude 20.0000\nsidebands: 19000 Hz and 21000 Hz, amplitude 3.0000\nmodulation index a = 0.3000\nP_c = 200.0000 W, P_s = 9.0000 W, P_s/P_c = 0.0450',
  m:`% An AM wave written as three cosines: find the carrier, the index and the powers
fs = 200e3; N = 2000; t = (0:N-1)/fs;       % 10 ms, whole periods of every term
u = 3*cos(2*pi*19e3*t) + 20*cos(2*pi*20e3*t) + 3*cos(2*pi*21e3*t);
U = fft(u)/N; f = (0:N-1)*fs/N;
k = find(f < fs/2 & f > 0 & abs(U) > 0.1);   % positive-frequency lines
amp = 2*abs(U(k));                           % cosine amplitudes
[Ac, ic] = max(amp);                         % the carrier is the largest line
As = amp(1);
fprintf('carrier: %.0f Hz, amplitude %.4f\\n', f(k(ic)), Ac)
fprintf('sidebands: %.0f Hz and %.0f Hz, amplitude %.4f\\n', f(k(1)), f(k(end)), As)
a = 2*As/Ac;                                 % two side cosines come from one message cosine
Pc = Ac^2/2; Ps = 2*As^2/2;
fprintf('modulation index a = %.4f\\n', a)
fprintf('P_c = %.4f W, P_s = %.4f W, P_s/P_c = %.4f\\n', Pc, Ps, Ps/Pc)

stem(f(k)/1e3, amp, 'filled'), grid on
xlabel('f (kHz)'), ylabel('cosine amplitude')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# An AM wave written as three cosines: find the carrier, the index and the powers
fs, N = 200e3, 2000; t = np.arange(N)/fs     # 10 ms, whole periods of every term
u = 3*np.cos(2*np.pi*19e3*t) + 20*np.cos(2*np.pi*20e3*t) + 3*np.cos(2*np.pi*21e3*t)
U = np.fft.fft(u)/N; f = np.fft.fftfreq(N, 1/fs)
k = np.flatnonzero((f > 0) & (np.abs(U) > 0.1))  # positive-frequency lines
amp = 2*np.abs(U[k])                         # cosine amplitudes
ic = np.argmax(amp)                          # the carrier is the largest line
Ac, As = amp[ic], amp[0]
print(f'carrier: {f[k[ic]]:.0f} Hz, amplitude {Ac:.4f}')
print(f'sidebands: {f[k[0]]:.0f} Hz and {f[k[-1]]:.0f} Hz, amplitude {As:.4f}')
a = 2*As/Ac                                  # two side cosines come from one message cosine
Pc, Ps = Ac**2/2, 2*As**2/2
print(f'modulation index a = {a:.4f}')
print(f'P_c = {Pc:.4f} W, P_s = {Ps:.4f} W, P_s/P_c = {Ps/Pc:.4f}')

plt.stem(f[k]/1e3, amp); plt.grid(True)
plt.xlabel(r'$f$ (kHz)'); plt.ylabel('cosine amplitude')
plt.show()`},

'am-efficiency': {
  title:'The efficiency of one-tone AM',
  what:'Builds one-tone AM for four values of $a$, measures the share of the power that is not in the carrier, and prints it beside $a^2/(2+a^2)$.',
  try:'Add $a=1.5$ to the list. Predict whether the measured value still matches the formula before you run it.',
  out:'a = 0.25   eta measured 0.0303   a^2/(2+a^2) 0.0303\na = 0.50   eta measured 0.1111   a^2/(2+a^2) 0.1111\na = 0.75   eta measured 0.2195   a^2/(2+a^2) 0.2195\na = 1.00   eta measured 0.3333   a^2/(2+a^2) 0.3333',
  m:`% Efficiency of one-tone AM, measured by time averaging, against a^2/(2+a^2)
Ac = 1; fc = 100e3; fm = 1e3;
fs = 1e6; N = 10000; t = (0:N-1)/fs;        % 10 ms, whole periods of every term
for a = [0.25 0.5 0.75 1]
    u = Ac*(1 + a*cos(2*pi*fm*t)).*cos(2*pi*fc*t);
    Pu = mean(u.^2);                         % total power
    eta = 1 - (Ac^2/2)/Pu;                   % the carrier power is Ac^2/2
    fprintf('a = %.2f   eta measured %.4f   a^2/(2+a^2) %.4f\\n', a, eta, a^2/(2+a^2))
end

a = linspace(0, 1, 101);
plot(a, a.^2./(2 + a.^2), 'LineWidth', 1.5), grid on
xlabel('a'), ylabel('\\eta')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Efficiency of one-tone AM, measured by time averaging, against a^2/(2+a^2)
Ac, fc, fm = 1, 100e3, 1e3
fs, N = 1e6, 10000; t = np.arange(N)/fs      # 10 ms, whole periods of every term
for a in [0.25, 0.5, 0.75, 1.0]:
    u = Ac*(1 + a*np.cos(2*np.pi*fm*t))*np.cos(2*np.pi*fc*t)
    Pu = np.mean(u**2)                       # total power
    eta = 1 - (Ac**2/2)/Pu                   # the carrier power is Ac^2/2
    print(f'a = {a:.2f}   eta measured {eta:.4f}   a^2/(2+a^2) {a**2/(2+a**2):.4f}')

a = np.linspace(0, 1, 101)
plt.plot(a, a**2/(2 + a**2), linewidth=1.5); plt.grid(True)
plt.xlabel(r'$a$'); plt.ylabel(r'$\\eta$')
plt.show()`},

'am-envelope': {
  title:'A diode and an RC load',
  what:'Runs a diode envelope detector on one-tone AM with $f_c=20$ kHz, $f_m=500$ Hz and $a=0.5$, for three time constants. It prints the RMS gap between the output and $1+a\\cos(2\\pi f_mt)$.',
  try:'Try $RC=1$ ms. Predict whether the error lies between the second and the third value before you run it.',
  out:'RC = 0.005 ms   rms error 0.7950\nRC = 0.200 ms   rms error 0.1293\nRC = 5.000 ms   rms error 0.4106',
  m:`% A diode and an RC load as an envelope detector, for three time constants
fc = 20e3; fm = 500; a = 0.5;
fs = 2e6; N = 20000; t = (0:N-1)/fs;        % 10 ms
u = (1 + a*cos(2*pi*fm*t)).*cos(2*pi*fc*t);
env = 1 + a*cos(2*pi*fm*t);
for RC = [5e-6 2e-4 5e-3]
    d = exp(-1/(fs*RC)); v = zeros(1, N);    % decay factor over one sample
    for n = 2:N
        v(n) = max(u(n), v(n-1)*d);          % diode on, or capacitor discharges
    end
    e = sqrt(mean((v(N/2+1:end) - env(N/2+1:end)).^2));   % last 5 ms
    fprintf('RC = %.3f ms   rms error %.4f\\n', RC*1e3, e)
end

plot(t*1e3, u, t*1e3, v, 'LineWidth', 1.2), grid on
xlabel('t (ms)'), ylabel('volts')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# A diode and an RC load as an envelope detector, for three time constants
fc, fm, a = 20e3, 500, 0.5
fs, N = 2e6, 20000; t = np.arange(N)/fs      # 10 ms
u = (1 + a*np.cos(2*np.pi*fm*t))*np.cos(2*np.pi*fc*t)
env = 1 + a*np.cos(2*np.pi*fm*t)
for RC in [5e-6, 2e-4, 5e-3]:
    d = np.exp(-1/(fs*RC)); v = np.zeros(N)  # decay factor over one sample
    for n in range(1, N):
        v[n] = max(u[n], v[n-1]*d)           # diode on, or capacitor discharges
    e = np.sqrt(np.mean((v[N//2:] - env[N//2:])**2))   # last 5 ms
    print(f'RC = {RC*1e3:.3f} ms   rms error {e:.4f}')

plt.plot(t*1e3, u, t*1e3, v, linewidth=1.2); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.ylabel('volts')
plt.show()`},

/* -------------------------------------------------------------- 2.4 ---- */
'ssb-hilbert': {
  title:'The Hilbert transform and the upper sideband',
  what:'Builds $\\hat m(t)$ by multiplying the FFT of $m(t)=\\cos(2\\pi\\,500\\,t)+0.4\\cos(2\\pi\\,1500\\,t)$ by $-j\\,\\mathrm{sgn}(f)$. It then forms the USB on a $10$ kHz carrier and prints its lines.',
  try:'Change the minus sign in the USB line to a plus. Predict the two line frequencies before you run it.',
  out:'max |mhat - expected| = 0.0000\nline at 10500 Hz   weight 0.5000\nline at 11500 Hz   weight 0.2000',
  m:`% Hilbert transform by FFT, then the upper sideband u = m cos - mhat sin
fs = 100e3; N = 1000; t = (0:N-1)/fs;       % 10 ms, whole periods of every term
m = cos(2*pi*500*t) + 0.4*cos(2*pi*1500*t);
f = (0:N-1)*fs/N; f(f >= fs/2) = f(f >= fs/2) - fs;
mh = real(ifft(-1j*sign(f).*fft(m)));        % H(f) = -j sgn(f)
ref = sin(2*pi*500*t) + 0.4*sin(2*pi*1500*t);
fprintf('max |mhat - expected| = %.4f\\n', max(abs(mh - ref)))
fc = 10e3;
u = m.*cos(2*pi*fc*t) - mh.*sin(2*pi*fc*t);  % USB, A_c = 1
U = fft(u)/N;
for i = find(f > 0 & abs(U) > 0.01)
    fprintf('line at %.0f Hz   weight %.4f\\n', f(i), abs(U(i)))
end

plot(f/1e3, abs(U), '.'), grid on, xlim([0 15])
xlabel('f (kHz)'), ylabel('|U(f)|')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Hilbert transform by FFT, then the upper sideband u = m cos - mhat sin
fs, N = 100e3, 1000; t = np.arange(N)/fs     # 10 ms, whole periods of every term
m = np.cos(2*np.pi*500*t) + 0.4*np.cos(2*np.pi*1500*t)
f = np.fft.fftfreq(N, 1/fs)
mh = np.real(np.fft.ifft(-1j*np.sign(f)*np.fft.fft(m)))   # H(f) = -j sgn(f)
ref = np.sin(2*np.pi*500*t) + 0.4*np.sin(2*np.pi*1500*t)
print(f'max |mhat - expected| = {np.max(np.abs(mh - ref)):.4f}')
fc = 10e3
u = m*np.cos(2*np.pi*fc*t) - mh*np.sin(2*np.pi*fc*t)    # USB, A_c = 1
U = np.fft.fft(u)/N
for i in np.flatnonzero((f > 0) & (np.abs(U) > 0.01)):
    print(f'line at {f[i]:.0f} Hz   weight {abs(U[i]):.4f}')

plt.plot(f/1e3, np.abs(U), '.'); plt.xlim(0, 15); plt.grid(True)
plt.xlabel(r'$f$ (kHz)'); plt.ylabel(r'$|U(f)|$')
plt.show()`},

'ssb-phase': {
  title:'A phase error in SSB demodulation',
  what:'Demodulates the USB wave of the previous program with a phase error $\\phi$. It prints the output power and the largest gap to $\\tfrac12[m(t)\\cos\\phi+\\hat m(t)\\sin\\phi]$.',
  try:'Compare the plotted output at $\\phi=90^\\circ$ with $\\tfrac12m(t)$. Predict which known signal it equals before you look.',
  out:'phi =  0 deg   output power 0.1450 W   max gap to formula 0.0000\nphi = 30 deg   output power 0.1450 W   max gap to formula 0.0000\nphi = 60 deg   output power 0.1450 W   max gap to formula 0.0000\nphi = 90 deg   output power 0.1450 W   max gap to formula 0.0000',
  m:`% Coherent demodulation of a USB wave with a phase error: power stays, shape changes
fs = 100e3; N = 1000; fc = 10e3; t = (0:N-1)/fs;
a = 2*pi*500*t; b = 2*pi*1500*t;
m = cos(a) + 0.4*cos(b); mh = sin(a) + 0.4*sin(b);
u = m.*cos(2*pi*fc*t) - mh.*sin(2*pi*fc*t);  % USB, A_c = 1
f = (0:N-1)*fs/N; f(f >= fs/2) = f(f >= fs/2) - fs;
for phi = [0 30 60 90]
    X = fft(u.*cos(2*pi*fc*t + phi*pi/180));
    X(abs(f) > 5e3) = 0;                     % ideal lowpass filter
    y = real(ifft(X));
    yf = 0.5*(m*cos(phi*pi/180) + mh*sin(phi*pi/180));
    fprintf('phi = %2d deg   output power %.4f W   max gap to formula %.4f\\n', ...
            phi, mean(y.^2), max(abs(y - yf)))
end

plot(t*1e3, 0.5*m, '--', t*1e3, y, 'LineWidth', 1.4), grid on
xlabel('t (ms)'), ylabel('y(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Coherent demodulation of a USB wave with a phase error: power stays, shape changes
fs, N, fc = 100e3, 1000, 10e3; t = np.arange(N)/fs
a, b = 2*np.pi*500*t, 2*np.pi*1500*t
m, mh = np.cos(a) + 0.4*np.cos(b), np.sin(a) + 0.4*np.sin(b)
u = m*np.cos(2*np.pi*fc*t) - mh*np.sin(2*np.pi*fc*t)    # USB, A_c = 1
f = np.fft.fftfreq(N, 1/fs)
for phi in [0, 30, 60, 90]:
    X = np.fft.fft(u*np.cos(2*np.pi*fc*t + np.radians(phi)))
    X[np.abs(f) > 5e3] = 0                   # ideal lowpass filter
    y = np.real(np.fft.ifft(X))
    yf = 0.5*(m*np.cos(np.radians(phi)) + mh*np.sin(np.radians(phi)))
    print(f'phi = {phi:2d} deg   output power {np.mean(y**2):.4f} W'
          f'   max gap to formula {np.max(np.abs(y - yf)):.4f}')

plt.plot(t*1e3, 0.5*m, '--', t*1e3, y, linewidth=1.4); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.ylabel(r'$y(t)$')
plt.show()`},

'ssb-offset': {
  title:'A mistuned SSB receiver',
  what:'Demodulates a USB wave with a local carrier $50$ Hz below $f_c$ and prints the lines of the output.',
  try:'Make the local carrier $50$ Hz too high instead. Predict the two output lines before you run it.',
  out:'output line at 550 Hz   weight 0.2500\noutput line at 1550 Hz   weight 0.1000\nmessage lines were at 500 Hz and 1500 Hz',
  m:`% A local carrier 50 Hz too low moves every output line of a USB wave up by 50 Hz
fs = 100e3; N = 10000; fc = 10e3; df = 50; t = (0:N-1)/fs;   % 0.1 s
u = cos(2*pi*(fc + 500)*t) + 0.4*cos(2*pi*(fc + 1500)*t);    % USB of the message
x = u.*cos(2*pi*(fc - df)*t);                % the product with the mistuned carrier
X = fft(x)/N;
f = (0:N-1)*fs/N; f(f >= fs/2) = f(f >= fs/2) - fs;
X(abs(f) > 5e3) = 0;                         % ideal lowpass filter
for i = find(f > 0 & abs(X) > 0.01)
    fprintf('output line at %.0f Hz   weight %.4f\\n', f(i), abs(X(i)))
end
fprintf('message lines were at 500 Hz and 1500 Hz\\n')

stem(f(1:800), abs(X(1:800)), 'filled'), grid on
xlabel('f (Hz)'), ylabel('|Y(f)|')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# A local carrier 50 Hz too low moves every output line of a USB wave up by 50 Hz
fs, N, fc, df = 100e3, 10000, 10e3, 50; t = np.arange(N)/fs   # 0.1 s
u = np.cos(2*np.pi*(fc + 500)*t) + 0.4*np.cos(2*np.pi*(fc + 1500)*t)   # USB of the message
x = u*np.cos(2*np.pi*(fc - df)*t)            # the product with the mistuned carrier
X = np.fft.fft(x)/N; f = np.fft.fftfreq(N, 1/fs)
X[np.abs(f) > 5e3] = 0                       # ideal lowpass filter
for i in np.flatnonzero((f > 0) & (np.abs(X) > 0.01)):
    print(f'output line at {f[i]:.0f} Hz   weight {abs(X[i]):.4f}')
print('message lines were at 500 Hz and 1500 Hz')

plt.stem(f[:800], np.abs(X[:800])); plt.grid(True)
plt.xlabel(r'$f$ (Hz)'); plt.ylabel(r'$|Y(f)|$')
plt.show()`},

/* -------------------------------------------------------------- 2.5 ---- */
'vsb-check': {
  title:'The VSB condition on a straight roll-off',
  what:'Builds a VSB filter for $W=5$ kHz on $f_c=20$ kHz with a vestige of $f_a=1.5$ kHz and gain $g$ at the carrier. It prints $H(f-f_c)+H(f+f_c)$ over $|f|\\le W$ for $g=0.5$ and $g=0.3$.',
  try:'Change $g=0.3$ to $g=0.7$. Predict the sum at $f=0$ before you run it.',
  out:'g = 0.5   sum at f = 0: 1.0000   range 1.0000 to 1.0000\ng = 0.3   sum at f = 0: 0.6000   range 0.6000 to 1.0000',
  m:`% VSB filter with a straight roll-off, then the condition H(f-fc)+H(f+fc)
W = 5e3; fc = 20e3; fa = 1.5e3;              % message band, carrier, vestige
f = linspace(-W, W, 2001);                   % the band |f| <= W
for g = [0.5 0.3]                            % gain of the filter at f = fc
    H = @(v) (abs(v)-fc > -fa & abs(v)-fc < 0).*g.*(1 + (abs(v)-fc)/fa) ...
           + (abs(v)-fc >= 0 & abs(v)-fc < fa).*(g + (1-g)*(abs(v)-fc)/fa) ...
           + (abs(v)-fc >= fa & abs(v) <= fc+W);
    S = H(f-fc) + H(f+fc);                   % the two shifted copies added
    fprintf('g = %.1f   sum at f = 0: %.4f   range %.4f to %.4f\\n', ...
            g, S(f == 0), min(S), max(S))
    plot(f/1e3, S), hold on
end
grid on, ylim([0 1.5]), xlabel('f (kHz)'), ylabel('H(f-f_c)+H(f+f_c)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# VSB filter with a straight roll-off, then the condition H(f-fc)+H(f+fc)
W, fc, fa = 5e3, 20e3, 1.5e3                 # message band, carrier, vestige
f = np.linspace(-W, W, 2001)                 # the band |f| <= W
for g in [0.5, 0.3]:                         # gain of the filter at f = fc
    def H(v):
        x = np.abs(v) - fc                   # distance from the carrier
        return (((x > -fa) & (x < 0))*g*(1 + x/fa)
                + ((x >= 0) & (x < fa))*(g + (1-g)*x/fa)
                + ((x >= fa) & (np.abs(v) <= fc+W)))
    S = H(f-fc) + H(f+fc)                    # the two shifted copies added
    print(f'g = {g:.1f}   sum at f = 0: {S[f == 0][0]:.4f}   '
          f'range {S.min():.4f} to {S.max():.4f}')
    plt.plot(f/1e3, S)
plt.ylim(0, 1.5); plt.grid(True)
plt.xlabel(r'$f$ (kHz)'); plt.ylabel(r'$H(f-f_c)+H(f+f_c)$')
plt.show()`},

'vsb-demod': {
  title:'Demodulating the filtered product',
  what:'Works the example of this section: $m(t)$ has tones at $200$, $400$ and $700$ Hz on a $5$ kHz carrier, and an ideal filter keeps $|f|\\ge4.7$ kHz. A coherent demodulator multiplies by $2\\cos(2\\pi f_ct)$, and the program prints the amplitude of each tone at the output.',
  try:'Move the filter edge from $4700$ to $4500$ Hz. Predict which tone changes before you run it.',
  out:'tone 200 Hz   output amplitude 1.0000\ntone 400 Hz   output amplitude 0.5000\ntone 700 Hz   output amplitude 0.5000',
  m:`% A product modulator, a sharp filter, and coherent demodulation
fs = 100e3; N = 10000; t = (0:N-1)/fs;       % 0.1 s, whole periods of every term
fk = [200 400 700]; fc = 5000;
m = sum(cos(2*pi*fk'*t), 1);
u = m.*cos(2*pi*fc*t);                       % the DSB-SC product
f = (0:N-1)*fs/N; f(f >= fs/2) = f(f >= fs/2) - fs;
uf = real(ifft(fft(u).*(abs(f) >= 4700)));   % ideal filter keeps |f| >= 4.7 kHz
y = uf.*2.*cos(2*pi*fc*t);                   % multiply by the carrier
Y = fft(y).*(abs(f) <= 1000)/N;              % low-pass filter, line weights
for k = fk
    fprintf('tone %d Hz   output amplitude %.4f\\n', k, 2*abs(Y(round(k*N/fs)+1)))
end

plot(f(1:N/2)/1e3, 2*abs(Y(1:N/2)), '.'), grid on, xlim([0 1])
xlabel('f (kHz)'), ylabel('output amplitude')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# A product modulator, a sharp filter, and coherent demodulation
fs, N = 100e3, 10000; t = np.arange(N)/fs    # 0.1 s, whole periods of every term
fk = [200, 400, 700]; fc = 5000
m = sum(np.cos(2*np.pi*k*t) for k in fk)
u = m*np.cos(2*np.pi*fc*t)                   # the DSB-SC product
f = np.fft.fftfreq(N, 1/fs)
uf = np.real(np.fft.ifft(np.fft.fft(u)*(np.abs(f) >= 4700)))   # keep |f| >= 4.7 kHz
y = uf*2*np.cos(2*np.pi*fc*t)                # multiply by the carrier
Y = np.fft.fft(y)*(np.abs(f) <= 1000)/N      # low-pass filter, line weights
for k in fk:
    print(f'tone {k} Hz   output amplitude {2*abs(Y[round(k*N/fs)]):.4f}')

plt.plot(f[:N//2]/1e3, 2*np.abs(Y[:N//2]), '.'); plt.xlim(0, 1); plt.grid(True)
plt.xlabel(r'$f$ (kHz)'); plt.ylabel('output amplitude')
plt.show()`},

'vsb-tv': {
  title:'A smooth vestige, sized like a television channel',
  what:'Builds a VSB filter whose vestige rises as a quarter of a sine wave, with a video band of $W=4.2$ MHz and a vestige of $f_a=0.75$ MHz. It checks the condition and prints the bandwidth of DSB, VSB and SSB.',
  try:'Change the vestige to $f_a=1.25$ MHz. Predict the VSB bandwidth and whether the condition still holds.',
  out:'max |sum - 1| = 0.0000\nDSB bandwidth 2W     = 8.40 MHz\nVSB bandwidth W + fa = 4.95 MHz\nSSB bandwidth W      = 4.20 MHz',
  m:`% A VSB filter with a smooth roll-off, sized like an analog TV picture channel
W = 4.2; fa = 0.75; fc = 10;                 % MHz: video band, vestige, carrier
H = @(v) (abs(abs(v)-fc) < fa).*(0.5 + 0.5*sin(pi*(abs(v)-fc)/(2*fa))) ...
       + (abs(v)-fc >= fa & abs(v) <= fc+W);  % odd about fc, then flat
f = linspace(-W, W, 4201);
S = H(f-fc) + H(f+fc);                       % the condition, over |f| <= W
fprintf('max |sum - 1| = %.4f\\n', max(abs(S - 1)))
fprintf('DSB bandwidth 2W     = %.2f MHz\\n', 2*W)
fprintf('VSB bandwidth W + fa = %.2f MHz\\n', W + fa)
fprintf('SSB bandwidth W      = %.2f MHz\\n', W)

fp = linspace(fc-2, fc+W+1, 2000);
plot(fp, H(fp)), grid on, ylim([0 1.2])
xlabel('f (MHz)'), ylabel('H(f)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# A VSB filter with a smooth roll-off, sized like an analog TV picture channel
W, fa, fc = 4.2, 0.75, 10                    # MHz: video band, vestige, carrier
def H(v):
    x = np.abs(v) - fc                       # distance from the carrier
    return ((np.abs(x) < fa)*(0.5 + 0.5*np.sin(np.pi*x/(2*fa)))
            + ((x >= fa) & (np.abs(v) <= fc+W)))   # odd about fc, then flat
f = np.linspace(-W, W, 4201)
S = H(f-fc) + H(f+fc)                        # the condition, over |f| <= W
print(f'max |sum - 1| = {np.max(np.abs(S - 1)):.4f}')
print(f'DSB bandwidth 2W     = {2*W:.2f} MHz')
print(f'VSB bandwidth W + fa = {W + fa:.2f} MHz')
print(f'SSB bandwidth W      = {W:.2f} MHz')

fp = np.linspace(fc-2, fc+W+1, 2000)
plt.plot(fp, H(fp)); plt.ylim(0, 1.2); plt.grid(True)
plt.xlabel(r'$f$ (MHz)'); plt.ylabel(r'$H(f)$')
plt.show()`},

/* -------------------------------------------------------------- 2.6 ---- */
'mod-powerlaw': {
  title:'A power-law modulator',
  what:'Passes $m(t)=2\\cos(2\\pi\\,1000\\,t)$ plus a $10$ kHz carrier through $v_o=a_1v_i+a_2v_i^2$ with $a_1=1$ and $a_2=0.1$. A bandpass filter keeps $f_c\\pm1.5$ kHz, and the program prints the carrier amplitude and the index.',
  try:'Change $a_2$ to $0.2$. Predict the index before you run it.',
  out:'carrier amplitude 1.0000\nmodulation index  0.4000\n2*a2*max|m|/a1    0.4000',
  m:`% Power-law modulator: v_o = a1 v_i + a2 v_i^2, then a bandpass filter at fc
a1 = 1; a2 = 0.1; Ac = 1;
fs = 1e6; N = 10000; t = (0:N-1)/fs;          % 10 ms, whole periods of every term
fc = 10e3; fm = 1e3; W = 1.5e3;
m = 2*cos(2*pi*fm*t);                         % max |m(t)| = 2
vi = m + Ac*cos(2*pi*fc*t);
vo = a1*vi + a2*vi.^2;                        % the square-law device
f = (0:N-1)*fs/N; f(f >= fs/2) = f(f >= fs/2) - fs;
U = fft(vo).*(abs(abs(f) - fc) <= W)/N;       % bandpass filter, line weights
wc = abs(U(round(fc*N/fs)+1)); ws = abs(U(round((fc + fm)*N/fs)+1));
fprintf('carrier amplitude %.4f\\n', 2*wc)
fprintf('modulation index  %.4f\\n', 2*ws/wc)
fprintf('2*a2*max|m|/a1    %.4f\\n', 2*a2*2/a1)

u = real(ifft(U*N));
plot(t*1e3, u), grid on, xlim([0 2])
xlabel('t (ms)'), ylabel('u(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Power-law modulator: v_o = a1 v_i + a2 v_i^2, then a bandpass filter at fc
a1, a2, Ac = 1.0, 0.1, 1.0
fs, N = 1e6, 10000; t = np.arange(N)/fs       # 10 ms, whole periods of every term
fc, fm, W = 10e3, 1e3, 1.5e3
m = 2*np.cos(2*np.pi*fm*t)                    # max |m(t)| = 2
vi = m + Ac*np.cos(2*np.pi*fc*t)
vo = a1*vi + a2*vi**2                         # the square-law device
f = np.fft.fftfreq(N, 1/fs)
U = np.fft.fft(vo)*(np.abs(np.abs(f) - fc) <= W)/N     # bandpass filter, line weights
wc = abs(U[round(fc*N/fs)]); ws = abs(U[round((fc + fm)*N/fs)])
print(f'carrier amplitude {2*wc:.4f}')
print(f'modulation index  {2*ws/wc:.4f}')
print(f'2*a2*max|m|/a1    {2*a2*2/a1:.4f}')

u = np.real(np.fft.ifft(U*N))
plt.plot(t*1e3, u); plt.xlim(0, 2); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.ylabel(r'$u(t)$')
plt.show()`},

'mod-switching': {
  title:'A switching modulator',
  what:'Multiplies $m(t)+4\\cos(2\\pi f_ct)$ by the switching function $s(t)$ and keeps the band at $f_c=10$ kHz. It prints the carrier amplitude and the index against $4/(\\pi A_c)$.',
  try:'Change $A_c$ to $2$. Predict the carrier amplitude and the index before you run it.',
  out:'carrier amplitude 2.000\nmodulation index  0.318\n4/(pi*Ac)         0.318',
  m:`% Switching modulator: v_o = [m(t) + Ac cos(2 pi fc t)] s(t), then a bandpass filter
Ac = 4; fc = 10e3; fm = 500;
fs = 10e6; N = 20000; t = ((0:N-1) + 0.5)/fs; % 2 ms, half-sample offset
m = cos(2*pi*fm*t);                           % max |m(t)| = 1
vi = m + Ac*cos(2*pi*fc*t);
s = double(cos(2*pi*fc*t) > 0);               % the diode conducts while the carrier is positive
vo = vi.*s;
f = (0:N-1)*fs/N; f(f >= fs/2) = f(f >= fs/2) - fs;
U = fft(vo).*(abs(abs(f) - fc) <= 1e3)/N;     % bandpass filter, line weights
wc = abs(U(round(fc*N/fs)+1)); ws = abs(U(round((fc + fm)*N/fs)+1));
fprintf('carrier amplitude %.3f\\n', 2*wc)
fprintf('modulation index  %.3f\\n', 2*ws/wc)
fprintf('4/(pi*Ac)         %.3f\\n', 4/(pi*Ac))

plot(t*1e3, vo), grid on, xlim([0 0.5])
xlabel('t (ms)'), ylabel('v_o(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Switching modulator: v_o = [m(t) + Ac cos(2 pi fc t)] s(t), then a bandpass filter
Ac, fc, fm = 4.0, 10e3, 500.0
fs, N = 10e6, 20000; t = (np.arange(N) + 0.5)/fs   # 2 ms, half-sample offset
m = np.cos(2*np.pi*fm*t)                      # max |m(t)| = 1
vi = m + Ac*np.cos(2*np.pi*fc*t)
s = (np.cos(2*np.pi*fc*t) > 0).astype(float)  # the diode conducts while the carrier is positive
vo = vi*s
f = np.fft.fftfreq(N, 1/fs)
U = np.fft.fft(vo)*(np.abs(np.abs(f) - fc) <= 1e3)/N   # bandpass filter, line weights
wc = abs(U[round(fc*N/fs)]); ws = abs(U[round((fc + fm)*N/fs)])
print(f'carrier amplitude {2*wc:.3f}')
print(f'modulation index  {2*ws/wc:.3f}')
print(f'4/(pi*Ac)         {4/(np.pi*Ac):.3f}')

plt.plot(t*1e3, vo); plt.xlim(0, 0.5); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.ylabel(r'$v_o(t)$')
plt.show()`},

'mod-ring': {
  title:'A ring modulator',
  what:'Multiplies a $1$ kHz tone by a $\\pm1$ square wave at $f_c=10$ kHz. It prints the line amplitudes around $f_c$ and $3f_c$ and the line at $f_c$ itself.',
  try:'Add $0.5$ to $m(t)$, a mean value. Predict what appears at $f_c$ before you run it.',
  out:'line at   9000 Hz   amplitude 0.637\nline at  11000 Hz   amplitude 0.637\nline at  29000 Hz   amplitude 0.212\nline at  31000 Hz   amplitude 0.212\n4/pi/2 = 0.637   4/(3 pi)/2 = 0.212\nline at fc: 0.000',
  m:`% Ring modulator: m(t) times a +-1 square wave c(t) at fc
fc = 10e3; fm = 1e3;
fs = 10e6; N = 10000; t = ((0:N-1) + 0.5)/fs; % 1 ms, half-sample offset
m = cos(2*pi*fm*t);
c = 2*(cos(2*pi*fc*t) > 0) - 1;               % the square-wave carrier
v = m.*c;
V = fft(v)/N;
for fk = [9e3 11e3 29e3 31e3]
    fprintf('line at %6.0f Hz   amplitude %.3f\\n', fk, 2*abs(V(round(fk*N/fs)+1)))
end
fprintf('4/pi/2 = %.3f   4/(3 pi)/2 = %.3f\\n', 4/pi/2, 4/(3*pi)/2)
fprintf('line at fc: %.3f\\n', 2*abs(V(round(fc*N/fs)+1)))

f = (0:N/2-1)*fs/N;
plot(f/1e3, 2*abs(V(1:N/2)), '.'), grid on, xlim([0 60])
xlabel('f (kHz)'), ylabel('line amplitude')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Ring modulator: m(t) times a +-1 square wave c(t) at fc
fc, fm = 10e3, 1e3
fs, N = 10e6, 10000; t = (np.arange(N) + 0.5)/fs   # 1 ms, half-sample offset
m = np.cos(2*np.pi*fm*t)
c = np.where(np.cos(2*np.pi*fc*t) > 0, 1.0, -1.0)  # the square-wave carrier
v = m*c
V = np.fft.fft(v)/N
for fk in [9e3, 11e3, 29e3, 31e3]:
    print(f'line at {fk:6.0f} Hz   amplitude {2*abs(V[round(fk*N/fs)]):.3f}')
print(f'4/pi/2 = {4/np.pi/2:.3f}   4/(3 pi)/2 = {4/(3*np.pi)/2:.3f}')
print(f'line at fc: {2*abs(V[round(fc*N/fs)]):.3f}')

f = np.fft.fftfreq(N, 1/fs)
plt.plot(f[:N//2]/1e3, 2*np.abs(V[:N//2]), '.'); plt.xlim(0, 60); plt.grid(True)
plt.xlabel(r'$f$ (kHz)'); plt.ylabel('line amplitude')
plt.show()`},

'mod-envelope': {
  title:'An envelope detector',
  what:'Simulates a diode and an $RC$ circuit on an AM wave with $f_c=50$ kHz, $f_m=500$ Hz and $a=0.5$. It prints the largest gap between the output and the envelope for three time constants.',
  try:'Change the middle time constant to $1$ ms. Predict whether the error grows or shrinks before you run it.',
  out:'RC =     10 us   largest error 1.175\nRC =    300 us   largest error 0.101\nRC =   3000 us   largest error 0.607',
  m:`% Envelope detector: a diode charges C to each peak, R discharges it
fc = 50e3; fm = 500; a = 0.5;
fs = 5e6; t = (0:19999)/fs;                   % 4 ms
env = 1 + a*cos(2*pi*fm*t);
x = env.*cos(2*pi*fc*t);                      % AM wave, A_c = 1
for RC = [10e-6 300e-6 3e-3]
    q = exp(-1/(fs*RC)); y = zeros(size(x)); c = 0;
    for i = 1:numel(x)
        if x(i) > c, c = x(i); else, c = c*q; end   % charge or discharge
        y(i) = c;
    end
    err = max(abs(y(t > 1e-3) - env(t > 1e-3)));     % after the first millisecond
    fprintf('RC = %6.0f us   largest error %.3f\\n', RC*1e6, err)
    plot(t*1e3, y), hold on
end
plot(t*1e3, env, 'k--'), grid on, xlabel('t (ms)'), ylabel('y(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Envelope detector: a diode charges C to each peak, R discharges it
fc, fm, a = 50e3, 500.0, 0.5
fs = 5e6; t = np.arange(20000)/fs             # 4 ms
env = 1 + a*np.cos(2*np.pi*fm*t)
x = env*np.cos(2*np.pi*fc*t)                  # AM wave, A_c = 1
for RC in [10e-6, 300e-6, 3e-3]:
    q = np.exp(-1/(fs*RC)); y = np.zeros_like(x); c = 0.0
    for i in range(len(x)):
        c = x[i] if x[i] > c else c*q         # charge or discharge
        y[i] = c
    err = np.max(np.abs(y - env)[t > 1e-3])   # after the first millisecond
    print(f'RC = {RC*1e6:6.0f} us   largest error {err:.3f}')
    plt.plot(t*1e3, y, label=f'RC = {RC*1e6:.0f} us')
plt.plot(t*1e3, env, 'k--'); plt.legend(); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.ylabel(r'$y(t)$')
plt.show()`},

/* -------------------------------------------------------------- 2.7 ---- */
'mux-fdm': {
  title:'Three FDM channels',
  what:'Sends tones at $1$, $2$ and $3$ kHz by DSB-SC on carriers at $20$, $30$ and $40$ kHz. It prints the spectral lines, then recovers channel $2$ with a bandpass filter and a coherent demodulator.',
  try:'Move the third carrier to $34$ kHz. Predict which lines now fall inside the channel $2$ filter before you run it.',
  out:'lines (kHz): 19 21 28 32 37 43\nchannel 2 output at 1000 Hz: 0.0000\nchannel 2 output at 2000 Hz: 1.0000\nchannel 2 output at 3000 Hz: 0.0000',
  m:`% FDM: three tones sent by DSB-SC on carriers 10 kHz apart, then channel 2 recovered
fs = 1e6; N = 10000; t = (0:N-1)/fs;          % 10 ms, whole periods of every term
fm = [1000 2000 3000]; fc = [20e3 30e3 40e3];
u = zeros(1, N);
for k = 1:3, u = u + cos(2*pi*fm(k)*t).*cos(2*pi*fc(k)*t); end
f = (0:N-1)*fs/N; f(f >= fs/2) = f(f >= fs/2) - fs; U = fft(u)/N;
pos = f(f > 0 & abs(U) > 0.01);
fprintf('lines (kHz):'), fprintf(' %.0f', sort(pos)/1e3), fprintf('\\n')
ub = real(ifft(fft(u).*(abs(abs(f) - 30e3) <= 4e3)));   % bandpass at 30 kHz
y = ub*2.*cos(2*pi*30e3*t);                   % coherent demodulator for channel 2
Y = fft(y).*(abs(f) <= 4e3)/N;                % lowpass filter, line weights
for m = fm
    fprintf('channel 2 output at %d Hz: %.4f\\n', m, 2*abs(Y(round(m*N/fs)+1)))
end

plot(f(1:N/2)/1e3, abs(U(1:N/2)), '.'), grid on, xlim([0 50])
xlabel('f (kHz)'), ylabel('|U(f)|')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# FDM: three tones sent by DSB-SC on carriers 10 kHz apart, then channel 2 recovered
fs, N = 1e6, 10000; t = np.arange(N)/fs       # 10 ms, whole periods of every term
fm = [1000, 2000, 3000]; fc = [20e3, 30e3, 40e3]
u = sum(np.cos(2*np.pi*m*t)*np.cos(2*np.pi*c*t) for m, c in zip(fm, fc))
f = np.fft.fftfreq(N, 1/fs); U = np.fft.fft(u)/N
pos = f[(f > 0) & (np.abs(U) > 0.01)]
print('lines (kHz):', ' '.join(f'{x/1e3:.0f}' for x in pos))
ub = np.real(np.fft.ifft(np.fft.fft(u)*(np.abs(np.abs(f) - 30e3) <= 4e3)))  # bandpass at 30 kHz
y = ub*2*np.cos(2*np.pi*30e3*t)               # coherent demodulator for channel 2
Y = np.fft.fft(y)*(np.abs(f) <= 4e3)/N        # lowpass filter, line weights
for m in fm:
    print(f'channel 2 output at {m} Hz: {2*abs(Y[round(m*N/fs)]):.4f}')

plt.plot(f[:N//2]/1e3, np.abs(U[:N//2]), '.'); plt.xlim(0, 50); plt.grid(True)
plt.xlabel(r'$f$ (kHz)'); plt.ylabel(r'$|U(f)|$')
plt.show()`},

'mux-qcm': {
  title:'Two messages on quadrature carriers',
  what:'Sends $m_1(t)=\\cos(2\\pi\\,1000\\,t)$ on the cosine and $m_2(t)=0.5\\cos(2\\pi\\,3000\\,t)$ on the sine of a $20$ kHz carrier with $A_c=2$. It prints the line amplitudes of both outputs.',
  try:'Swap $\\sin$ for $-\\sin$ in the second receiver. Predict the sign and size of the $3$ kHz line before you run it.',
  out:'1000 Hz:   y1 amplitude 1.0000   y2 amplitude 0.0000\n3000 Hz:   y1 amplitude 0.0000   y2 amplitude 0.5000',
  m:`% QCM: m1 on the cosine, m2 on the sine of one 20 kHz carrier, then both recovered
fs = 1e6; N = 10000; t = (0:N-1)/fs;          % 10 ms, whole periods of every term
Ac = 2; fc = 20e3;
m1 = cos(2*pi*1000*t); m2 = 0.5*cos(2*pi*3000*t);
u = Ac*m1.*cos(2*pi*fc*t) + Ac*m2.*sin(2*pi*fc*t);
f = (0:N-1)*fs/N; f(f >= fs/2) = f(f >= fs/2) - fs;
lp = @(x) fft(x).*(abs(f) <= 5e3)/N;          % lowpass, line weights
Y1 = lp(u.*cos(2*pi*fc*t)); Y2 = lp(u.*sin(2*pi*fc*t));
for k = [1000 3000]
    i = round(k*N/fs) + 1;
    fprintf('%d Hz:   y1 amplitude %.4f   y2 amplitude %.4f\\n', k, 2*abs(Y1(i)), 2*abs(Y2(i)))
end

y1 = real(ifft(Y1*N));
plot(t*1e3, y1, t*1e3, m1, '--'), grid on, xlim([0 4])
xlabel('t (ms)'), ylabel('y_1(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# QCM: m1 on the cosine, m2 on the sine of one 20 kHz carrier, then both recovered
fs, N = 1e6, 10000; t = np.arange(N)/fs       # 10 ms, whole periods of every term
Ac, fc = 2.0, 20e3
m1 = np.cos(2*np.pi*1000*t); m2 = 0.5*np.cos(2*np.pi*3000*t)
u = Ac*m1*np.cos(2*np.pi*fc*t) + Ac*m2*np.sin(2*np.pi*fc*t)
f = np.fft.fftfreq(N, 1/fs)
lp = lambda x: np.fft.fft(x)*(np.abs(f) <= 5e3)/N        # lowpass, line weights
Y1 = lp(u*np.cos(2*np.pi*fc*t)); Y2 = lp(u*np.sin(2*np.pi*fc*t))
for k in [1000, 3000]:
    i = round(k*N/fs)
    print(f'{k} Hz:   y1 amplitude {2*abs(Y1[i]):.4f}   y2 amplitude {2*abs(Y2[i]):.4f}')

y1 = np.real(np.fft.ifft(Y1*N))
plt.plot(t*1e3, y1, t*1e3, m1, '--'); plt.xlim(0, 4); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.ylabel(r'$y_1(t)$')
plt.show()`},

'mux-crosstalk': {
  title:'Crosstalk from a phase error',
  what:'Works the example of this section for $\\phi=5^\\circ$, $10^\\circ$ and $15^\\circ$. It prints the wanted and crosstalk amplitudes in $y_1(t)$ and their ratio in decibels.',
  try:'Give both messages amplitude $2$. Predict the ratio at $10^\\circ$ before you run it.',
  out:'phi =  5 deg   wanted 2.989   crosstalk 0.174   ratio -24.7 dB\nphi = 10 deg   wanted 2.954   crosstalk 0.347   ratio -18.6 dB\nphi = 15 deg   wanted 2.898   crosstalk 0.518   ratio -15.0 dB',
  m:`% QCM with a phase error: the worked example, then crosstalk against phi
fs = 1e6; N = 10000; t = (0:N-1)/fs;          % 10 ms, whole periods of every term
Ac = 2; fc = 20e3;
m1 = 3*cos(2*pi*1000*t); m2 = 2*cos(2*pi*3000*t);
u = Ac*m1.*cos(2*pi*fc*t) + Ac*m2.*sin(2*pi*fc*t);
f = (0:N-1)*fs/N; f(f >= fs/2) = f(f >= fs/2) - fs;
for deg = [5 10 15]
    y = u.*cos(2*pi*fc*t + deg*pi/180);       % local carrier with phase error
    Y = fft(y).*(abs(f) <= 5e3)/N;
    a1 = 2*abs(Y(11)); a2 = 2*abs(Y(31));     % lines at 1 kHz and 3 kHz
    fprintf('phi = %2d deg   wanted %.3f   crosstalk %.3f   ratio %.1f dB\\n', ...
            deg, a1, a2, 20*log10(a2/a1))
end

y = real(ifft(Y*N));
plot(t*1e3, y, t*1e3, m1, '--'), grid on, xlim([0 4])
xlabel('t (ms)'), ylabel('y_1(t), \\phi = 15 deg')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# QCM with a phase error: the worked example, then crosstalk against phi
fs, N = 1e6, 10000; t = np.arange(N)/fs       # 10 ms, whole periods of every term
Ac, fc = 2.0, 20e3
m1 = 3*np.cos(2*np.pi*1000*t); m2 = 2*np.cos(2*np.pi*3000*t)
u = Ac*m1*np.cos(2*np.pi*fc*t) + Ac*m2*np.sin(2*np.pi*fc*t)
f = np.fft.fftfreq(N, 1/fs)
for deg in [5, 10, 15]:
    y = u*np.cos(2*np.pi*fc*t + np.radians(deg))   # local carrier with phase error
    Y = np.fft.fft(y)*(np.abs(f) <= 5e3)/N
    a1 = 2*abs(Y[10]); a2 = 2*abs(Y[30])          # lines at 1 kHz and 3 kHz
    print(f'phi = {deg:2d} deg   wanted {a1:.3f}   crosstalk {a2:.3f}   '
          f'ratio {20*np.log10(a2/a1):.1f} dB')

y = np.real(np.fft.ifft(Y*N))
plt.plot(t*1e3, y, t*1e3, m1, '--'); plt.xlim(0, 4); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.ylabel(r'$y_1(t)$, $\\phi=15^\\circ$')
plt.show()`},

/* -------------------------------------------------------------- 2.8 ---- */
'radio-plan': {
  title:'The oscillator plan of an AM receiver',
  what:'Computes the local-oscillator range for an oscillator above and below the station, the image range, and the plan for a station at $1200$ kHz.',
  try:'Change $f_{IF}$ to $262$ kHz. Predict the image of the $1200$ kHz station before you run it.',
  out:'LO above: f_LO from 995 to 2055 kHz, ratio 2.07\nLO below: f_LO from 85 to 1145 kHz, ratio 13.47\nimage: from 1450 to 2510 kHz\ntuned to 1200 kHz: f_LO = 1655, image = 2110, B_RF < 910 kHz',
  m:`% Superheterodyne plan for the AM band with f_IF = 455 kHz
fIF = 455;
fc = 540:10:1600;                             % station carriers, kHz
up = fc + fIF; dn = fc - fIF;                 % oscillator above or below the station
fprintf('LO above: f_LO from %d to %d kHz, ratio %.2f\\n', min(up), max(up), max(up)/min(up))
fprintf('LO below: f_LO from %d to %d kHz, ratio %.2f\\n', min(dn), max(dn), max(dn)/min(dn))
im = fc + 2*fIF;                              % image for the oscillator above
fprintf('image: from %d to %d kHz\\n', min(im), max(im))
f0 = 1200;
fprintf('tuned to %d kHz: f_LO = %d, image = %d, B_RF < %d kHz\\n', f0, f0 + fIF, f0 + 2*fIF, 2*fIF)

plot(fc, up, fc, im, '--', fc, dn, ':'), grid on
legend('f_LO above', 'image', 'f_LO below')
xlabel('f_c (kHz)'), ylabel('kHz')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Superheterodyne plan for the AM band with f_IF = 455 kHz
fIF = 455
fc = np.arange(540, 1601, 10)                 # station carriers, kHz
up, dn = fc + fIF, fc - fIF                   # oscillator above or below the station
print(f'LO above: f_LO from {up.min()} to {up.max()} kHz, ratio {up.max()/up.min():.2f}')
print(f'LO below: f_LO from {dn.min()} to {dn.max()} kHz, ratio {dn.max()/dn.min():.2f}')
im = fc + 2*fIF                               # image for the oscillator above
print(f'image: from {im.min()} to {im.max()} kHz')
f0 = 1200
print(f'tuned to {f0} kHz: f_LO = {f0 + fIF}, image = {f0 + 2*fIF}, B_RF < {2*fIF} kHz')

plt.plot(fc, up, fc, im, '--', fc, dn, ':'); plt.grid(True)
plt.legend(['f_LO above', 'image', 'f_LO below'])
plt.xlabel(r'$f_c$ (kHz)'); plt.ylabel('kHz')
plt.show()`},

'radio-image': {
  title:'The image reaches the IF',
  what:'Mixes a station at $1000$ kHz and an image station at $1910$ kHz with $f_{LO}=1455$ kHz. It prints the IF lines without and with an RF filter of $\\pm300$ kHz around $f_c$.',
  try:'Widen the RF filter to $\\pm1000$ kHz. Predict the IF lines before you run it.',
  out:'no RF filter  453:0.125  454:0.125  455:1.000  456:0.125  457:0.125\nRF filter     454:0.125  455:0.500  456:0.125',
  m:`% A wanted station at 1000 kHz and an image station at 1910 kHz, both mixed to 455 kHz
fs = 10e6; N = 10000; t = (0:N-1)/fs;         % 1 ms, 1 kHz resolution
r = (1 + 0.5*cos(2*pi*1e3*t)).*cos(2*pi*1000e3*t) ...
  + (1 + 0.5*cos(2*pi*2e3*t)).*cos(2*pi*1910e3*t);
f = (0:N-1)*fs/N; f(f >= fs/2) = f(f >= fs/2) - fs;
names = {'no RF filter', 'RF filter'}; Hs = {ones(1, N), abs(abs(f) - 1000e3) <= 300e3};
for j = 1:2
    rf = real(ifft(fft(r).*Hs{j}));
    x = rf.*cos(2*pi*1455e3*t);               % mixer with f_LO = 1455 kHz
    X = fft(x).*(abs(abs(f) - 455e3) <= 5e3)/N;   % IF filter, line weights
    k = find(f > 0 & abs(X) > 1e-3);
    fprintf('%-13s %s\\n', names{j}, strtrim(sprintf('%.0f:%.3f  ', [f(k)/1e3; 2*abs(X(k))])))
end

plot(f(1:N/2)/1e3, 2*abs(X(1:N/2)), '.'), grid on, xlim([440 470])
xlabel('f (kHz)'), ylabel('IF line amplitude')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# A wanted station at 1000 kHz and an image station at 1910 kHz, both mixed to 455 kHz
fs, N = 10e6, 10000; t = np.arange(N)/fs      # 1 ms, 1 kHz resolution
r = ((1 + 0.5*np.cos(2*np.pi*1e3*t))*np.cos(2*np.pi*1000e3*t)
     + (1 + 0.5*np.cos(2*np.pi*2e3*t))*np.cos(2*np.pi*1910e3*t))
f = np.fft.fftfreq(N, 1/fs)
for name, H in [('no RF filter', 1.0), ('RF filter', np.abs(np.abs(f) - 1000e3) <= 300e3)]:
    rf = np.real(np.fft.ifft(np.fft.fft(r)*H))
    x = rf*np.cos(2*np.pi*1455e3*t)           # mixer with f_LO = 1455 kHz
    X = np.fft.fft(x)*(np.abs(np.abs(f) - 455e3) <= 5e3)/N   # IF filter, line weights
    k = np.flatnonzero((f > 0) & (np.abs(X) > 1e-3))
    print(f'{name:13s}', '  '.join(f'{f[i]/1e3:.0f}:{2*abs(X[i]):.3f}' for i in k))

plt.plot(f[:N//2]/1e3, 2*np.abs(X[:N//2]), '.'); plt.xlim(440, 470); plt.grid(True)
plt.xlabel(r'$f$ (kHz)'); plt.ylabel('IF line amplitude')
plt.show()`},

'radio-chain': {
  title:'A whole AM receiver',
  what:'Passes a station at $1000$ kHz with $a=0.5$ through the mixer, the IF filter and an ideal envelope detector. It prints the IF carrier amplitude and the index read from the envelope.',
  try:'Make the IF filter only $\\pm0.5$ kHz wide. Predict the recovered index before you run it.',
  out:'IF carrier amplitude 0.5000\nrecovered index a = 0.5000',
  m:`% A whole receiver: mixer, IF filter, envelope detector, for a = 0.5 at 1000 kHz
fs = 10e6; N = 10000; t = (0:N-1)/fs;         % 1 ms
r = (1 + 0.5*cos(2*pi*1e3*t)).*cos(2*pi*1000e3*t);
f = (0:N-1)*fs/N; f(f >= fs/2) = f(f >= fs/2) - fs;
x = r.*cos(2*pi*1455e3*t);                    % mixer with f_LO = 1455 kHz
X = fft(x).*(abs(abs(f) - 455e3) <= 5e3);     % IF filter
fprintf('IF carrier amplitude %.4f\\n', 2*abs(X(456))/N)
z = ifft(X.*2.*(f > 0));                      % analytic signal of the IF wave
env = abs(z);                                 % an ideal envelope detector
a = (max(env) - min(env))/(max(env) + min(env));
fprintf('recovered index a = %.4f\\n', a)

plot(t*1e3, real(z), t*1e3, env), grid on, xlim([0 1])
xlabel('t (ms)'), ylabel('IF wave and envelope')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# A whole receiver: mixer, IF filter, envelope detector, for a = 0.5 at 1000 kHz
fs, N = 10e6, 10000; t = np.arange(N)/fs      # 1 ms
r = (1 + 0.5*np.cos(2*np.pi*1e3*t))*np.cos(2*np.pi*1000e3*t)
f = np.fft.fftfreq(N, 1/fs)
x = r*np.cos(2*np.pi*1455e3*t)                # mixer with f_LO = 1455 kHz
X = np.fft.fft(x)*(np.abs(np.abs(f) - 455e3) <= 5e3)    # IF filter
print(f'IF carrier amplitude {2*abs(X[455])/N:.4f}')
z = np.fft.ifft(X*2*(f > 0))                  # analytic signal of the IF wave
env = np.abs(z)                               # an ideal envelope detector
a = (env.max() - env.min())/(env.max() + env.min())
print(f'recovered index a = {a:.4f}')

plt.plot(t*1e3, np.real(z), t*1e3, env); plt.xlim(0, 1); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.ylabel('IF wave and envelope')
plt.show()`}

};
