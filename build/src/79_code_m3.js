/* ==========================================================================
   Code for Module 3: programs in MATLAB and Python
   One entry a program, keyed by a short name. Each program builds a signal
   from the section and prints the number the section computes, with the same
   wording in both languages, so `out` is one text for both. MATLAB uses no
   toolbox; Python uses NumPy and Matplotlib only.
   `title`, `what` and `try` are student text and go through md(); the code
   is plain text. Each section closes with a code page (`CODE_BANKS_M3`) that
   pages through its programs.
   verify/code_check.py runs every entry in both languages and compares what
   it prints with `out`.
   ========================================================================== */
const CODE_BANKS_M3 = {
  'm3-code-angle': ['angle-finst', 'angle-index', 'angle-narrow'],
  'm3-code-bessel': ['bessel-lines', 'bessel-power', 'bessel-strong'],
  'm3-code-carson': ['carson-twotone', 'carson-dc', 'carson-square'],
  'm3-code-mod': ['mod-varactor', 'mod-doubler', 'mod-discrim', 'mod-pll'],
  'm3-code-fm': ['fm-plan', 'fm-limiter', 'fm-stereo']
};

const CODE_M3 = {

/* -------------------------------------------------------------- 3.1 ---- */
'angle-finst': {
  title:'The instantaneous frequency of an FM wave',
  what:'Builds the phase of the worked example, $m(t)=\\cos(6000\\pi t)+4\\sin(3000\\pi t)$ with $k_f=1200$ Hz/V, by a running sum. It differentiates the phase and prints the peak frequency deviation.',
  try:'Change $k_f$ to $1500$ Hz/V. Predict the peak deviation before you run it.',
  out:'max |m(t)| = 5.0000 V\npeak deviation = 6000 Hz\nbeta = 2.0000',
  m:`% FM phase by a running sum, then f_i - f_c by differencing the phase
fs = 1e6; N = 2000; t = (0:N-1)/fs;            % 2 ms: three periods of the slow tone
m = cos(6000*pi*t) + 4*sin(3000*pi*t);
kf = 1200; W = 3000;
phi = 2*pi*kf*cumsum(m)/fs;                    % phi(t) = 2 pi kf * integral of m
dev = diff(phi)*fs/(2*pi);                     % (1/2pi) dphi/dt = f_i - f_c
fprintf('max |m(t)| = %.4f V\\n', max(abs(m)))
fprintf('peak deviation = %.0f Hz\\n', max(abs(dev)))
fprintf('beta = %.4f\\n', max(abs(dev))/W)

plot(t(2:end)*1e3, dev/1e3), grid on
xlabel('t (ms)'), ylabel('f_i - f_c (kHz)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# FM phase by a running sum, then f_i - f_c by differencing the phase
fs, N = 1e6, 2000; t = np.arange(N)/fs         # 2 ms: three periods of the slow tone
m = np.cos(6000*np.pi*t) + 4*np.sin(3000*np.pi*t)
kf, W = 1200, 3000
phi = 2*np.pi*kf*np.cumsum(m)/fs               # phi(t) = 2 pi kf * integral of m
dev = np.diff(phi)*fs/(2*np.pi)                # (1/2pi) dphi/dt = f_i - f_c
print(f'max |m(t)| = {np.max(np.abs(m)):.4f} V')
print(f'peak deviation = {np.max(np.abs(dev)):.0f} Hz')
print(f'beta = {np.max(np.abs(dev))/W:.4f}')

plt.plot(t[1:]*1e3, dev/1e3); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.ylabel(r'$f_i - f_c$ (kHz)')
plt.show()`},

'angle-index': {
  title:'PM and FM indices of a tone',
  what:'Modulates a $1$ V tone in PM with $k_p=2$ rad/V and in FM with $k_f=2$ kHz/V. It measures the peak of each phase for four tone frequencies.',
  try:'Double the tone amplitude. Predict which index changes, and by how much, before you run it.',
  out:'f_m =  500 Hz   beta_p = 2.000   beta_f = 4.000\nf_m = 1000 Hz   beta_p = 2.000   beta_f = 2.000\nf_m = 2000 Hz   beta_p = 2.000   beta_f = 1.000\nf_m = 4000 Hz   beta_p = 2.000   beta_f = 0.500',
  m:`% Peak phase of a tone in PM and in FM, for four tone frequencies
fs = 1e6; N = 20000; t = (0:N-1)/fs;           % 20 ms: whole periods of every tone
a = 1; kp = 2; kf = 2000;
for fm = [500 1000 2000 4000]
    m = a*cos(2*pi*fm*t);
    phiP = kp*m;                               % PM phase
    phiF = 2*pi*kf*cumsum(m)/fs;               % FM phase, a running integral
    bp = (max(phiP) - min(phiP))/2;            % half the peak-to-peak swing
    bf = (max(phiF) - min(phiF))/2;
    fprintf('f_m = %4d Hz   beta_p = %.3f   beta_f = %.3f\\n', fm, bp, bf)
end

plot(t*1e3, phiP, t*1e3, phiF), grid on, xlim([0 2])
xlabel('t (ms)'), ylabel('phase (rad)'), legend('PM', 'FM')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Peak phase of a tone in PM and in FM, for four tone frequencies
fs, N = 1e6, 20000; t = np.arange(N)/fs        # 20 ms: whole periods of every tone
a, kp, kf = 1, 2, 2000
for fm in [500, 1000, 2000, 4000]:
    m = a*np.cos(2*np.pi*fm*t)
    phiP = kp*m                                # PM phase
    phiF = 2*np.pi*kf*np.cumsum(m)/fs          # FM phase, a running integral
    bp = (phiP.max() - phiP.min())/2           # half the peak-to-peak swing
    bf = (phiF.max() - phiF.min())/2
    print(f'f_m = {fm:4d} Hz   beta_p = {bp:.3f}   beta_f = {bf:.3f}')

plt.plot(t*1e3, phiP, t*1e3, phiF); plt.xlim(0, 2); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.ylabel('phase (rad)'); plt.legend(['PM', 'FM'])
plt.show()`},

'angle-narrow': {
  title:'How good is the narrowband form?',
  what:'Builds the worked example $s(t)=20\\cos(2\\pi f_ct+0.25\\sin(3000\\pi t))$ at $f_c=500$ kHz and its three-cosine approximation. It prints both powers and the true line at $f_c+f_m$.',
  try:'Change the index from $0.25$ to $1$. Predict whether the power error grows or shrinks before you run it.',
  out:'power of s(t)            = 200.0000 W\npower of the approximation = 206.2500 W\nline at f_c + f_m: exact 2.4805, approximate 2.5000',
  m:`% The true wave and its narrowband approximation, compared by power and by one line
fs = 10e6; N = 20000; t = (0:N-1)/fs;          % 2 ms: whole periods of both frequencies
fc = 500e3; fm = 1500; b = 0.25;
s  = 20*cos(2*pi*fc*t + b*sin(2*pi*fm*t));
sa = 20*cos(2*pi*fc*t) - 20*b*sin(2*pi*fm*t).*sin(2*pi*fc*t);
fprintf('power of s(t)            = %.4f W\\n', mean(s.^2))
fprintf('power of the approximation = %.4f W\\n', mean(sa.^2))
S = fft(s)/N; Sa = fft(sa)/N;                  % bin k is at k/(N/fs) = 500k Hz
k = round((fc + fm)*N/fs) + 1;
fprintf('line at f_c + f_m: exact %.4f, approximate %.4f\\n', 2*abs(S(k)), 2*abs(Sa(k)))

plot(t*1e3, s - sa), grid on
xlabel('t (ms)'), ylabel('s(t) - approximation')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# The true wave and its narrowband approximation, compared by power and by one line
fs, N = 10e6, 20000; t = np.arange(N)/fs       # 2 ms: whole periods of both frequencies
fc, fm, b = 500e3, 1500, 0.25
s  = 20*np.cos(2*np.pi*fc*t + b*np.sin(2*np.pi*fm*t))
sa = 20*np.cos(2*np.pi*fc*t) - 20*b*np.sin(2*np.pi*fm*t)*np.sin(2*np.pi*fc*t)
print(f'power of s(t)            = {np.mean(s**2):.4f} W')
print(f'power of the approximation = {np.mean(sa**2):.4f} W')
S, Sa = np.fft.fft(s)/N, np.fft.fft(sa)/N      # bin k is at k/(N/fs) = 500k Hz
k = round((fc + fm)*N/fs)
print(f'line at f_c + f_m: exact {2*abs(S[k]):.4f}, approximate {2*abs(Sa[k]):.4f}')

plt.plot(t*1e3, s - sa); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.ylabel('s(t) - approximation')
plt.show()`},

/* -------------------------------------------------------------- 3.2 ---- */
'bessel-lines': {
  title:'The lines of a tone-modulated wave',
  what:'Builds $u(t)=\\cos(2\\pi f_ct+2\\sin(2\\pi f_mt))$ with $f_c=10$ kHz and $f_m=1$ kHz. It measures each line with the FFT and prints it beside $|J_n(2)|$ from the integral form.',
  try:'Change $\\beta$ to $2.405$. Predict the carrier line before you run it.',
  out:'n = -3   line 0.1289   |J_n(2)| 0.1289\nn = -2   line 0.3528   |J_n(2)| 0.3528\nn = -1   line 0.5767   |J_n(2)| 0.5767\nn =  0   line 0.2239   |J_n(2)| 0.2239\nn =  1   line 0.5767   |J_n(2)| 0.5767\nn =  2   line 0.3528   |J_n(2)| 0.3528\nn =  3   line 0.1289   |J_n(2)| 0.1289',
  m:`% Lines of cos(2 pi fc t + b sin(2 pi fm t)) against |J_n(b)|
fs = 100e3; N = 10000; t = (0:N-1)/fs;        % 0.1 s, whole periods of both
fc = 10e3; fm = 1e3; b = 2;
u = cos(2*pi*fc*t + b*sin(2*pi*fm*t));
U = fft(u)/N;                                 % bin k+1 is at k*fs/N = 10k Hz
tau = linspace(0, pi, 20001);                 % J_n(b) = (1/pi) int cos(n tau - b sin tau)
for n = -3:3
    k = round((fc + n*fm)*N/fs) + 1;
    J = trapz(tau, cos(n*tau - b*sin(tau)))/pi;
    fprintf('n = %2d   line %.4f   |J_n(2)| %.4f\\n', n, 2*abs(U(k)), abs(J))
end

f = (0:N-1)*fs/N;
stem(f/1e3, 2*abs(U), 'filled'), grid on, xlim([4 16])
xlabel('f (kHz)'), ylabel('line amplitude')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Lines of cos(2 pi fc t + b sin(2 pi fm t)) against |J_n(b)|
fs, N = 100e3, 10000; t = np.arange(N)/fs     # 0.1 s, whole periods of both
fc, fm, b = 10e3, 1e3, 2
u = np.cos(2*np.pi*fc*t + b*np.sin(2*np.pi*fm*t))
U = np.fft.fft(u)/N                           # bin k is at k*fs/N = 10k Hz
tau = np.linspace(0, np.pi, 20001); h = tau[1] # J_n(b) = (1/pi) int cos(n tau - b sin tau)
for n in range(-3, 4):
    k = round((fc + n*fm)*N/fs)
    y = np.cos(n*tau - b*np.sin(tau))
    J = h*(y.sum() - (y[0] + y[-1])/2)/np.pi  # trapezoid rule
    print(f'n = {n:2d}   line {2*abs(U[k]):.4f}   |J_n(2)| {abs(J):.4f}')

f = np.arange(N)*fs/N
plt.stem(f/1e3, 2*np.abs(U)); plt.xlim(4, 16); plt.grid(True)
plt.xlabel(r'$f$ (kHz)'); plt.ylabel('line amplitude')
plt.show()`},

'bessel-power': {
  title:'The power inside Carson\'s band',
  what:'For three values of $\\beta$ it keeps the lines with $|n|\\le\\beta+1$ and prints the share of the power they hold, $J_0^2+2\\sum J_n^2$.',
  try:'Keep one line fewer a side. Predict whether the share stays above $98\\,\\%$ before you run it.',
  out:'beta = 1   lines |n| <= 2   power inside 99.92 %\nbeta = 3   lines |n| <= 4   power inside 99.60 %\nbeta = 5   lines |n| <= 6   power inside 99.36 %',
  m:`% Share of the power within Carson's band, |n| <= beta + 1
tau = linspace(0, pi, 20001);
J = @(n, b) trapz(tau, cos(n*tau - b*sin(tau)))/pi;   % Bessel J_n(b), integral form
for b = [1 3 5]
    K = floor(b + 1);
    s = J(0, b)^2;
    for n = 1:K
        s = s + 2*J(n, b)^2;                  % lines n and -n have equal power
    end
    fprintf('beta = %d   lines |n| <= %d   power inside %.2f %%\\n', b, K, 100*s)
end

b = 3; n = 0:10; Jn = arrayfun(@(k) J(k, b), n);
stem(n, cumsum([Jn(1)^2, 2*Jn(2:end).^2]), 'filled'), grid on
xlabel('lines a side, k'), ylabel('share of the power')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Share of the power within Carson's band, |n| <= beta + 1
tau = np.linspace(0, np.pi, 20001); h = tau[1]
def J(n, b):                                  # Bessel J_n(b), integral form
    y = np.cos(n*tau - b*np.sin(tau))
    return h*(y.sum() - (y[0] + y[-1])/2)/np.pi
for b in [1, 3, 5]:
    K = int(np.floor(b + 1))
    s = J(0, b)**2
    for n in range(1, K + 1):
        s += 2*J(n, b)**2                     # lines n and -n have equal power
    print(f'beta = {b}   lines |n| <= {K}   power inside {100*s:.2f} %')

b = 3; Jn = np.array([J(k, b) for k in range(11)])
plt.stem(range(11), np.cumsum(np.r_[Jn[0]**2, 2*Jn[1:]**2])); plt.grid(True)
plt.xlabel('lines a side, k'); plt.ylabel('share of the power')
plt.show()`},

'bessel-strong': {
  title:'The strong lines of an FM wave',
  what:'Takes the worked example, $A_c=50$ V and $\\beta=1.5$. It prints every line with at least $5\\,\\%$ of the carrier power, with its sign, and the power they hold together.',
  try:'Lower the threshold to $0.3\\,\\%$. Predict which lines join before you run it.',
  out:'n = -2   amplitude  11.60 V   power  67.33 W\nn = -1   amplitude -27.90 V   power 389.12 W\nn =  0   amplitude  25.59 V   power 327.46 W\nn =  1   amplitude  27.90 V   power 389.12 W\nn =  2   amplitude  11.60 V   power  67.33 W\npower kept = 1240.35 W of 1250 W',
  m:`% Lines of 50 cos(2 pi fc t + 1.5 sin(2 pi fm t)) above 5 % of the carrier power
A = 50; b = 1.5; Pc = A^2/2;
tau = linspace(0, pi, 20001);
J = @(n) trapz(tau, cos(n*tau - b*sin(tau)))/pi;      % works for negative n too
kept = 0;
for n = -4:4
    a = A*J(n); P = a^2/2;                    % signed amplitude and power of line n
    if P >= 0.05*Pc
        fprintf('n = %2d   amplitude %6.2f V   power %6.2f W\\n', n, a, P)
        kept = kept + P;
    end
end
fprintf('power kept = %.2f W of %d W\\n', kept, Pc)

n = -4:4; stem(5*n, arrayfun(@(k) A*J(k), n), 'filled'), grid on
xlabel('f - f_c (kHz)'), ylabel('line amplitude (V)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Lines of 50 cos(2 pi fc t + 1.5 sin(2 pi fm t)) above 5 % of the carrier power
A, b = 50, 1.5; Pc = A**2/2
tau = np.linspace(0, np.pi, 20001); h = tau[1]
def J(n):                                     # works for negative n too
    y = np.cos(n*tau - b*np.sin(tau))
    return h*(y.sum() - (y[0] + y[-1])/2)/np.pi
kept = 0
for n in range(-4, 5):
    a = A*J(n); P = a**2/2                    # signed amplitude and power of line n
    if P >= 0.05*Pc:
        print(f'n = {n:2d}   amplitude {a:6.2f} V   power {P:6.2f} W')
        kept += P
print(f'power kept = {kept:.2f} W of {Pc:.0f} W')

n = np.arange(-4, 5); plt.stem(5*n, [A*J(k) for k in n]); plt.grid(True)
plt.xlabel(r'$f - f_c$ (kHz)'); plt.ylabel('line amplitude (V)')
plt.show()`},

/* -------------------------------------------------------------- 3.3 ---- */
'carson-twotone': {
  title:'Two tones and Carson\'s band',
  what:'Builds the complex envelope of FM by two tones, $\\phi(t)=4\\sin(2000\\pi t)+\\sin(6000\\pi t)$. It takes the FFT and adds the power of the lines inside Carson\'s band of $20$ kHz.',
  try:'Change the first index from $4$ to $6$. Predict the new Carson band before you run it.',
  out:'peak deviation = 7000 Hz\nCarson band = 20000 Hz\npower inside = 99.8 %',
  m:`% FM by two tones: the line powers of the complex envelope by the FFT
fs = 1.024e6; N = 1024; t = (0:N-1)/fs;        % one 1 ms period, 1 kHz bins
b1 = 4; f1 = 1000; b2 = 1; f2 = 3000;
phi = b1*sin(2*pi*f1*t) + b2*sin(2*pi*f2*t);
g = exp(1j*phi);                               % complex envelope, power 1
p = abs(fft(g)/N).^2;                          % power of the line at each bin
f = [0:N/2-1, -N/2:-1]*fs/N;                   % bin frequencies, f - f_c
df = b1*f1 + b2*f2; W = f2;                    % peak deviation and bandwidth
Bc = 2*(df + W);
fprintf('peak deviation = %.0f Hz\\n', df)
fprintf('Carson band = %.0f Hz\\n', Bc)
fprintf('power inside = %.1f %%\\n', 100*sum(p(abs(f) <= Bc/2)))

stem(f(abs(f) <= 16e3)/1e3, sqrt(p(abs(f) <= 16e3))), grid on
xlabel('f - f_c (kHz)'), ylabel('|c_n|')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# FM by two tones: the line powers of the complex envelope by the FFT
fs, N = 1.024e6, 1024; t = np.arange(N)/fs     # one 1 ms period, 1 kHz bins
b1, f1, b2, f2 = 4, 1000, 1, 3000
phi = b1*np.sin(2*np.pi*f1*t) + b2*np.sin(2*np.pi*f2*t)
g = np.exp(1j*phi)                             # complex envelope, power 1
p = np.abs(np.fft.fft(g)/N)**2                 # power of the line at each bin
f = np.fft.fftfreq(N, 1/fs)                    # bin frequencies, f - f_c
df, W = b1*f1 + b2*f2, f2                      # peak deviation and bandwidth
Bc = 2*(df + W)
print(f'peak deviation = {df:.0f} Hz')
print(f'Carson band = {Bc:.0f} Hz')
print(f'power inside = {100*p[np.abs(f) <= Bc/2].sum():.1f} %')

k = np.abs(f) <= 16e3; plt.stem(f[k]/1e3, np.sqrt(p[k])); plt.grid(True)
plt.xlabel(r'$f - f_c$ (kHz)'); plt.ylabel(r'$|c_n|$')
plt.show()`},

'carson-dc': {
  title:'A message with a DC part',
  what:'Modulates $m(t)=6\\cos^2(2000\\pi t)$ with $k_f=1000$ Hz/V. It prints the mean frequency offset, the Carson band of the whole message and the power inside it.',
  try:'Halve $k_f$. Predict the new offset of the line centre before you run it.',
  out:'centre offset = 3000 Hz\npeak deviation = 6000 Hz\nCarson band = 16000 Hz\npower inside = 99.6 %',
  m:`% FM by 6 cos^2: the DC part moves the centre, the tone spreads the lines
fs = 1.024e6; N = 1024; t = (0:N-1)/fs;        % one 1 ms period, 1 kHz bins
m = 6*cos(2000*pi*t).^2;                        % = 3 + 3 cos(4000 pi t)
kf = 1000; W = 2000;
phi = 2*pi*kf*(cumsum(m) - m/2)/fs;            % running integral, trapezoid
p = abs(fft(exp(1j*phi))/N).^2;                % line powers
f = [0:N/2-1, -N/2:-1]*fs/N;                   % bin frequencies, f - f_c
df = kf*max(m); Bc = 2*(df + W);
fprintf('centre offset = %.0f Hz\\n', sum(f.*p))
fprintf('peak deviation = %.0f Hz\\n', df)
fprintf('Carson band = %.0f Hz\\n', Bc)
fprintf('power inside = %.1f %%\\n', 100*sum(p(abs(f) <= Bc/2)))

k = abs(f) <= 12e3; stem(f(k)/1e3, sqrt(p(k))), grid on
xlabel('f - f_c (kHz)'), ylabel('|c_n|')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# FM by 6 cos^2: the DC part moves the centre, the tone spreads the lines
fs, N = 1.024e6, 1024; t = np.arange(N)/fs     # one 1 ms period, 1 kHz bins
m = 6*np.cos(2000*np.pi*t)**2                  # = 3 + 3 cos(4000 pi t)
kf, W = 1000, 2000
phi = 2*np.pi*kf*(np.cumsum(m) - m/2)/fs       # running integral, trapezoid
p = np.abs(np.fft.fft(np.exp(1j*phi))/N)**2    # line powers
f = np.fft.fftfreq(N, 1/fs)                    # bin frequencies, f - f_c
df = kf*m.max(); Bc = 2*(df + W)
print(f'centre offset = {np.sum(f*p):.0f} Hz')
print(f'peak deviation = {df:.0f} Hz')
print(f'Carson band = {Bc:.0f} Hz')
print(f'power inside = {100*p[np.abs(f) <= Bc/2].sum():.1f} %')

k = np.abs(f) <= 12e3; plt.stem(f[k]/1e3, np.sqrt(p[k])); plt.grid(True)
plt.xlabel(r'$f - f_c$ (kHz)'); plt.ylabel(r'$|c_n|$')
plt.show()`},

'carson-square': {
  title:'FM by a square wave',
  what:'Modulates a $\\pm1$ V square wave of period $1$ ms with $k_f=4$ kHz/V. It prints the power of the lines $n=1$ to $5$ and the share inside $\\pm7$ kHz.',
  try:'Change $k_f$ to $3$ kHz/V. Predict which line then carries the most power before you run it.',
  out:'n = 1   |c_n|^2 = 0.0288\nn = 2   |c_n|^2 = 0.0000\nn = 3   |c_n|^2 = 0.1323\nn = 4   |c_n|^2 = 0.2500\nn = 5   |c_n|^2 = 0.0801\npower inside +-7 kHz = 99.4 %',
  m:`% FM by a square wave: the phase is a triangle, the lines are exact bins
fs = 1.024e6; N = 1024; t = (0:N-1)/fs;        % one 1 ms period, 1 kHz bins
tau = mod(t*1e3, 1);                           % time within the period (ms)
phi = 2*pi*4*min(tau, 1 - tau);                % triangle from 0 to 4 pi, kf = 4 kHz/V
p = abs(fft(exp(1j*phi))/N).^2;                % line powers
f = [0:N/2-1, -N/2:-1]*fs/N;                   % bin frequencies, f - f_c
for n = 1:5
    fprintf('n = %d   |c_n|^2 = %.4f\\n', n, p(n+1))
end
fprintf('power inside +-7 kHz = %.1f %%\\n', 100*sum(p(abs(f) <= 7000)))

k = abs(f) <= 12e3; stem(f(k)/1e3, sqrt(p(k))), grid on
xlabel('f - f_c (kHz)'), ylabel('|c_n|')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# FM by a square wave: the phase is a triangle, the lines are exact bins
fs, N = 1.024e6, 1024; t = np.arange(N)/fs     # one 1 ms period, 1 kHz bins
tau = np.mod(t*1e3, 1)                         # time within the period (ms)
phi = 2*np.pi*4*np.minimum(tau, 1 - tau)       # triangle from 0 to 4 pi, kf = 4 kHz/V
p = np.abs(np.fft.fft(np.exp(1j*phi))/N)**2    # line powers
f = np.fft.fftfreq(N, 1/fs)                    # bin frequencies, f - f_c
for n in range(1, 6):
    print(f'n = {n}   |c_n|^2 = {p[n]:.4f}')
print(f'power inside +-7 kHz = {100*p[np.abs(f) <= 7000].sum():.1f} %')

k = np.abs(f) <= 12e3; plt.stem(f[k]/1e3, np.sqrt(p[k])); plt.grid(True)
plt.xlabel(r'$f - f_c$ (kHz)'); plt.ylabel(r'$|c_n|$')
plt.show()`},
/* -------------------------------------------------------------- 3.4 ---- */
'mod-varactor': {
  title:'The varactor VCO, exact and approximate',
  what:'Computes $L_0$ for $f_c=10$ MHz and $C_0=100$ pF, then the exact $f_i$ of the tuned circuit at $m=\\pm2$ V. It compares each with the straight line $-f_ck_0m/(2C_0)$.',
  try:'Change $k_0$ to $5$ pF/V. Predict whether the exact and the straight-line values still agree before you run it.',
  out:'L0 = 2.533 uH\nm = +2 V: exact -49.63 kHz, line -50.00 kHz\nm = -2 V: exact +50.38 kHz, line +50.00 kHz',
  m:`% Varactor VCO: exact f_i against the straight-line approximation
fc = 10e6; C0 = 100e-12; k0 = 0.5e-12;         % carrier, capacitance, slope (F/V)
L0 = 1/((2*pi*fc)^2*C0);                       % inductance that tunes C0 to fc
fi = @(m) 1./(2*pi*sqrt(L0*(C0 + k0*m)));      % exact frequency of the tuned circuit
fprintf('L0 = %.3f uH\\n', L0*1e6)
for m = [2 -2]
    fprintf('m = %+d V: exact %+.2f kHz, line %+.2f kHz\\n', m, (fi(m)-fc)/1e3, -fc*k0*m/(2*C0)/1e3)
end

m = linspace(-40, 40, 401);
plot(m, (fi(m)-fc)/1e3, m, -fc*k0*m/(2*C0)/1e3, '--'), grid on
xlabel('m (V)'), ylabel('f_i - f_c (kHz)'), legend('exact', 'straight line')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Varactor VCO: exact f_i against the straight-line approximation
fc, C0, k0 = 10e6, 100e-12, 0.5e-12            # carrier, capacitance, slope (F/V)
L0 = 1/((2*np.pi*fc)**2*C0)                    # inductance that tunes C0 to fc
fi = lambda m: 1/(2*np.pi*np.sqrt(L0*(C0 + k0*m)))   # exact frequency
print(f'L0 = {L0*1e6:.3f} uH')
for m in (2, -2):
    print(f'm = {m:+d} V: exact {(fi(m)-fc)/1e3:+.2f} kHz, line {-fc*k0*m/(2*C0)/1e3:+.2f} kHz')

m = np.linspace(-40, 40, 401)
plt.plot(m, (fi(m)-fc)/1e3, m, -fc*k0*m/(2*C0)/1e3, '--'); plt.grid(True)
plt.xlabel(r'$m$ (V)'); plt.ylabel(r'$f_i - f_c$ (kHz)'); plt.legend(['exact', 'straight line'])
plt.show()`},

'mod-doubler': {
  title:'A square-law doubler and a narrow filter',
  what:'Squares $s(t)=4\\cos(2\\pi\\,1.5\\times10^6t+1.5\\sin2\\pi\\,5000t)$ and takes the FFT of $y=2s^2$. It then keeps only the band from $3.007$ to $3.013$ MHz.',
  try:'Move the filter centre to $3.015$ MHz. Predict the amplitude of $z(t)$ before you run it.',
  out:'DC term = 16.00 V\nline at 3.000 MHz = 4.16 V\nline at 3.005 MHz = 5.42 V\nline at 3.010 MHz = 7.78 V\nz(t) peak = 7.78 V, power = 30.24 W',
  m:`% Square-law doubler: the lines of y = 2 s^2 and what a narrow BPF keeps
fs = 8.192e6; N = 8192; t = (0:N-1)/fs;        % 1 ms, 1 kHz bins
s = 4*cos(2*pi*1.5e6*t + 1.5*sin(2*pi*5000*t));
y = 2*s.^2;
Y = fft(y)/N; f = [0:N/2-1, -N/2:-1]*fs/N;     % bin frequencies
amp = @(f0) 2*abs(Y(abs(f - f0) < 1));         % one-sided line amplitude
fprintf('DC term = %.2f V\\n', abs(Y(1)))
for f0 = [3.000e6 3.005e6 3.010e6]
    fprintf('line at %.3f MHz = %.2f V\\n', f0/1e6, amp(f0))
end
Z = Y.*(abs(abs(f) - 3.01e6) <= 3e3);          % ideal BPF, 3.007 to 3.013 MHz
z = real(ifft(Z))*N;
fprintf('z(t) peak = %.2f V, power = %.2f W\\n', max(z), mean(z.^2))

k = abs(f - 3e6) <= 30e3; stem((f(k) - 3e6)/1e3, 2*abs(Y(k))), grid on
xlabel('f - 3 MHz (kHz)'), ylabel('line amplitude (V)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Square-law doubler: the lines of y = 2 s^2 and what a narrow BPF keeps
fs, N = 8.192e6, 8192; t = np.arange(N)/fs     # 1 ms, 1 kHz bins
s = 4*np.cos(2*np.pi*1.5e6*t + 1.5*np.sin(2*np.pi*5000*t))
y = 2*s**2
Y = np.fft.fft(y)/N; f = np.fft.fftfreq(N, 1/fs)   # bin frequencies
amp = lambda f0: 2*np.abs(Y[np.abs(f - f0) < 1][0])  # one-sided line amplitude
print(f'DC term = {np.abs(Y[0]):.2f} V')
for f0 in (3.000e6, 3.005e6, 3.010e6):
    print(f'line at {f0/1e6:.3f} MHz = {amp(f0):.2f} V')
Z = Y*(np.abs(np.abs(f) - 3.01e6) <= 3e3)      # ideal BPF, 3.007 to 3.013 MHz
z = np.real(np.fft.ifft(Z))*N
print(f'z(t) peak = {z.max():.2f} V, power = {np.mean(z**2):.2f} W')

k = np.abs(f - 3e6) <= 30e3; plt.stem((f[k] - 3e6)/1e3, 2*np.abs(Y[k])); plt.grid(True)
plt.xlabel(r'$f$ - 3 MHz (kHz)'); plt.ylabel('line amplitude (V)')
plt.show()`},

'mod-discrim': {
  title:'Demodulating FM with a differentiator',
  what:'Differentiates an FM wave with $f_c=100$ kHz and $\\Delta f=25$ kHz in the frequency domain. It reads the envelope from the analytic signal and turns it back into $f_i(t)$.',
  try:'Raise $\\Delta f$ to $40$ kHz. Predict the ratio of the largest envelope to the smallest before you run it.',
  out:'largest/smallest envelope = 1.667\nrecovered peak deviation = 25.00 kHz',
  m:`% Differentiator demodulator: the envelope of du/dt follows f_i(t)
fs = 10e6; N = 20000; t = (0:N-1)/fs;          % 2 ms: two message periods
fc = 100e3; df = 25e3; fm = 1e3;
u = cos(2*pi*fc*t + (df/fm)*sin(2*pi*fm*t));
f = [0:N/2-1, -N/2:-1]*fs/N;                   % bin frequencies
D = 1j*2*pi*f.*fft(u);                         % differentiator, H(f) = j 2 pi f
H = 2*(f > 0); H(1) = 1;                       % keep f > 0: analytic signal
env = abs(ifft(D.*H));                         % envelope of du/dt
fi = env/(2*pi);                               % = f_c + k_f m(t)
fprintf('largest/smallest envelope = %.3f\\n', max(fi)/min(fi))
fprintf('recovered peak deviation = %.2f kHz\\n', (max(fi) - min(fi))/2/1e3)

plot(t*1e3, (fi - fc)/1e3), grid on
xlabel('t (ms)'), ylabel('recovered f_i - f_c (kHz)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Differentiator demodulator: the envelope of du/dt follows f_i(t)
fs, N = 10e6, 20000; t = np.arange(N)/fs       # 2 ms: two message periods
fc, df, fm = 100e3, 25e3, 1e3
u = np.cos(2*np.pi*fc*t + (df/fm)*np.sin(2*np.pi*fm*t))
f = np.fft.fftfreq(N, 1/fs)                    # bin frequencies
D = 1j*2*np.pi*f*np.fft.fft(u)                 # differentiator, H(f) = j 2 pi f
H = 2.0*(f > 0); H[0] = 1                      # keep f > 0: analytic signal
env = np.abs(np.fft.ifft(D*H))                 # envelope of du/dt
fi = env/(2*np.pi)                             # = f_c + k_f m(t)
print(f'largest/smallest envelope = {fi.max()/fi.min():.3f}')
print(f'recovered peak deviation = {(fi.max() - fi.min())/2/1e3:.2f} kHz')

plt.plot(t*1e3, (fi - fc)/1e3); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.ylabel(r'recovered $f_i - f_c$ (kHz)')
plt.show()`},

'mod-pll': {
  title:'A phase-locked loop that tracks, then slips',
  what:'Runs a first-order loop on FM by a $1$ kHz tone with $\\Delta f=8$ kHz, for loop gains $K=20$ kHz and $K=5$ kHz. It prints the largest phase error and the peak output.',
  try:'Set the second loop gain to $8.5$ kHz. Predict whether the loop holds lock before you run it.',
  out:'K = 20 kHz: largest |phi_e| = 0.41 rad, output peak = 7.99 kHz\nK =  5 kHz: largest |phi_e| = 7.90 rad, output peak = 5.00 kHz',
  m:`% First-order PLL: d(phi_e)/dt = d(phi)/dt - 2 pi K sin(phi_e)
fs = 1e6; dt = 1/fs; t = (0:3999)*dt;          % 4 ms
df = 8e3; fm = 1e3;                            % peak deviation and tone
for K = [20e3 5e3]                             % loop gain k_v g, Hz
    pe = 0; pes = zeros(size(t)); out = pes;
    for i = 1:numel(t)
        pes(i) = pe; out(i) = K*sin(pe);       % the output estimates k_f m(t)
        pe = pe + dt*2*pi*(df*cos(2*pi*fm*t(i)) - K*sin(pe));
    end
    k = t >= 1e-3;                             % skip the start-up
    fprintf('K = %2.0f kHz: largest |phi_e| = %.2f rad, output peak = %.2f kHz\\n', ...
        K/1e3, max(abs(pes(k))), max(out(k))/1e3)
end

plot(t*1e3, out/1e3, t*1e3, df*cos(2*pi*fm*t)/1e3, '--'), grid on
xlabel('t (ms)'), ylabel('kHz'), legend('K sin\\phi_e', 'k_f m(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# First-order PLL: d(phi_e)/dt = d(phi)/dt - 2 pi K sin(phi_e)
fs = 1e6; dt = 1/fs; t = np.arange(4000)*dt   # 4 ms
df, fm = 8e3, 1e3                              # peak deviation and tone
for K in (20e3, 5e3):                          # loop gain k_v g, Hz
    pe = 0.0; pes = np.zeros(len(t)); out = np.zeros(len(t))
    for i in range(len(t)):
        pes[i] = pe; out[i] = K*np.sin(pe)     # the output estimates k_f m(t)
        pe += dt*2*np.pi*(df*np.cos(2*np.pi*fm*t[i]) - K*np.sin(pe))
    k = t >= 1e-3                              # skip the start-up
    print(f'K = {K/1e3:2.0f} kHz: largest |phi_e| = {np.abs(pes[k]).max():.2f} rad, '
          f'output peak = {out[k].max()/1e3:.2f} kHz')

plt.plot(t*1e3, out/1e3, t*1e3, df*np.cos(2*np.pi*fm*t)/1e3, '--'); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.ylabel('kHz'); plt.legend([r'$K\\sin\\phi_e$', r'$k_f m(t)$'])
plt.show()`},
/* -------------------------------------------------------------- 3.5 ---- */
'fm-plan': {
  title:'The FM band plan',
  what:'Lists the $100$ carriers from $88.1$ to $107.9$ MHz, the index and Carson band of a station, and the guard left in each channel. It then places the image of every station, $21.4$ MHz above it.',
  try:'Change the IF to $4.5$ MHz. Predict how many images then fall inside the band before you run it.',
  out:'channels = 100\nbeta = 5.0, Carson band = 180 kHz, guard = 10 kHz each side\nlowest image = 109.5 MHz\nimages inside 88-108 MHz = 0',
  m:`% FM band plan: channels, index, Carson band, guard, and the image of every station
f = 88.1e6:200e3:107.9e6;                      % carriers, 200 kHz apart
fprintf('channels = %d\\n', numel(f))
beta = 75/15; Bc = 2*(75e3 + 15e3);            % peak deviation 75 kHz, W = 15 kHz
fprintf('beta = %.1f, Carson band = %.0f kHz, guard = %.0f kHz each side\\n', beta, Bc/1e3, (200e3 - Bc)/2e3)
fim = f + 2*10.7e6;                            % image with the oscillator above
fprintf('lowest image = %.1f MHz\\n', min(fim)/1e6)
fprintf('images inside 88-108 MHz = %d\\n', sum(fim >= 88e6 & fim <= 108e6))

plot(f/1e6, fim/1e6, '.'), grid on, yline(108, '--')
xlabel('station (MHz)'), ylabel('image (MHz)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# FM band plan: channels, index, Carson band, guard, and the image of every station
f = np.arange(88.1e6, 107.95e6, 200e3)         # carriers, 200 kHz apart
print(f'channels = {len(f)}')
beta, Bc = 75/15, 2*(75e3 + 15e3)              # peak deviation 75 kHz, W = 15 kHz
print(f'beta = {beta:.1f}, Carson band = {Bc/1e3:.0f} kHz, guard = {(200e3 - Bc)/2e3:.0f} kHz each side')
fim = f + 2*10.7e6                             # image with the oscillator above
print(f'lowest image = {fim.min()/1e6:.1f} MHz')
print(f'images inside 88-108 MHz = {np.sum((fim >= 88e6) & (fim <= 108e6))}')

plt.plot(f/1e6, fim/1e6, '.'); plt.grid(True); plt.axhline(108, ls='--')
plt.xlabel('station (MHz)'); plt.ylabel('image (MHz)')
plt.show()`},

'fm-limiter': {
  title:'A limiter removes the amplitude',
  what:'Gives an FM wave an amplitude ripple of $\\pm40\\,\\%$, keeps only its sign, and filters the result about the carrier. It prints the envelope before and after.',
  try:'Make the ripple $\\pm90\\,\\%$. Predict the output envelope before you run it.',
  out:'input envelope: 0.60 to 1.40\noutput envelope: 1.27 to 1.28',
  m:`% Hard limiter and bandpass filter: the output envelope is 4/pi
fs = 10e6; N = 20000; t = (0:N-1)/fs;          % 2 ms
th = 2*pi*50e3*t + 10*sin(2*pi*1e3*t);         % FM angle, 10 kHz deviation
A = 1 + 0.4*cos(2*pi*3e3*t);                   % amplitude ripple
v = sign(A.*cos(th));                          % hard limiter
fr = [0:N/2-1, -N/2:-1]*fs/N;                  % bin frequencies
V = fft(v).*(abs(fr) > 30e3 & abs(fr) < 70e3); % bandpass about 50 kHz
env = abs(ifft(2*V.*(fr > 0)));                % envelope from the analytic signal
fprintf('input envelope: %.2f to %.2f\\n', min(A), max(A))
fprintf('output envelope: %.2f to %.2f\\n', min(env), max(env))

plot(t*1e3, A, t*1e3, env), grid on
xlabel('t (ms)'), ylabel('envelope'), legend('input', 'after limiter and BPF')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Hard limiter and bandpass filter: the output envelope is 4/pi
fs, N = 10e6, 20000; t = np.arange(N)/fs       # 2 ms
th = 2*np.pi*50e3*t + 10*np.sin(2*np.pi*1e3*t) # FM angle, 10 kHz deviation
A = 1 + 0.4*np.cos(2*np.pi*3e3*t)              # amplitude ripple
v = np.sign(A*np.cos(th))                      # hard limiter
fr = np.fft.fftfreq(N, 1/fs)                   # bin frequencies
V = np.fft.fft(v)*((np.abs(fr) > 30e3) & (np.abs(fr) < 70e3))   # bandpass about 50 kHz
env = np.abs(np.fft.ifft(2*V*(fr > 0)))        # envelope from the analytic signal
print(f'input envelope: {A.min():.2f} to {A.max():.2f}')
print(f'output envelope: {env.min():.2f} to {env.max():.2f}')

plt.plot(t*1e3, A, t*1e3, env); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.ylabel('envelope'); plt.legend(['input', 'after limiter and BPF'])
plt.show()`},

'fm-stereo': {
  title:'Building and decoding a stereo composite',
  what:'Builds the composite of the worked example, prints its lines, and decodes it: lowpass for $S$, a doubled pilot for the $38$ kHz carrier, and the matrix for $L$ and $R$.',
  try:'Set the right channel to zero. Predict which lines of the composite disappear before you run it.',
  out:'2 kHz: +1.00\n5 kHz: +1.00\n19 kHz: +0.20\n33 kHz: -0.50\n36 kHz: +0.50\n40 kHz: +0.50\n43 kHz: -0.50\nmax error in L = 0.000, in R = 0.000',
  m:`% FM stereo: the composite signal of two tones, its lines, and the decoder
fs = 512e3; N = 512; t = (0:N-1)/fs;           % 1 ms, 1 kHz bins
mL = cos(2*pi*2e3*t); mR = cos(2*pi*5e3*t);
x = mL + mR + 0.2*cos(2*pi*19e3*t) + (mL - mR).*cos(2*pi*38e3*t);
X = fft(x)/N; fr = [0:N/2-1, -N/2:-1]*fs/N;
for k = find(abs(X(2:60)) > 0.01)              % lines from 1 to 59 kHz
    fprintf('%d kHz: %+.2f\\n', k, 2*real(X(k+1)))
end
band = @(y, lo, hi) real(ifft(fft(y).*(abs(fr) >= lo & abs(fr) <= hi)));
S = band(x, 0, 15e3);                          % mono: the sum
c38 = 2*(band(x, 18e3, 20e3)/0.2).^2 - 1;      % doubled pilot: cos(2 pi 38k t)
D = band(2*band(x, 23e3, 53e3).*c38, 0, 15e3); % synchronous demodulation
L = (S + D)/2; R = (S - D)/2;                  % matrix
fprintf('max error in L = %.3f, in R = %.3f\\n', max(abs(L - mL)), max(abs(R - mR)))

stem(fr(1:61)/1e3, 2*real(X(1:61))), grid on
xlabel('f (kHz)'), ylabel('line amplitude')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# FM stereo: the composite signal of two tones, its lines, and the decoder
fs, N = 512e3, 512; t = np.arange(N)/fs        # 1 ms, 1 kHz bins
mL, mR = np.cos(2*np.pi*2e3*t), np.cos(2*np.pi*5e3*t)
x = mL + mR + 0.2*np.cos(2*np.pi*19e3*t) + (mL - mR)*np.cos(2*np.pi*38e3*t)
X = np.fft.fft(x)/N; fr = np.fft.fftfreq(N, 1/fs)
for k in range(1, 60):                         # lines from 1 to 59 kHz
    if abs(X[k]) > 0.01: print(f'{k} kHz: {2*X[k].real:+.2f}')
band = lambda y, lo, hi: np.real(np.fft.ifft(np.fft.fft(y)*((np.abs(fr) >= lo) & (np.abs(fr) <= hi))))
S = band(x, 0, 15e3)                           # mono: the sum
c38 = 2*(band(x, 18e3, 20e3)/0.2)**2 - 1       # doubled pilot: cos(2 pi 38k t)
D = band(2*band(x, 23e3, 53e3)*c38, 0, 15e3)   # synchronous demodulation
L, R = (S + D)/2, (S - D)/2                    # matrix
print(f'max error in L = {np.abs(L - mL).max():.3f}, in R = {np.abs(R - mR).max():.3f}')

plt.stem(fr[:61]/1e3, 2*X[:61].real); plt.grid(True)
plt.xlabel(r'$f$ (kHz)'); plt.ylabel('line amplitude')
plt.show()`}

};
