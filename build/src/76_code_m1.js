/* ==========================================================================
   Code for Module 1: programs in MATLAB and Python
   One entry a program, keyed by a short name. Each program builds a signal
   from the section and prints the number the section computes, with the same
   wording in both languages, so `out` is one text for both. MATLAB uses no
   toolbox; Python uses NumPy and Matplotlib only.
   `title`, `what` and `try` are student text and go through md(); the code
   is plain text. Each section closes with a code page (`CODE_BANKS_M1`) that
   pages through its programs.
   verify/code_check.py runs every entry in both languages and compares what
   it prints with `out`.
   ========================================================================== */
const CODE_BANKS_M1 = {
  'm1-code-basics': ['conv-pulses', 'impulse-sift', 'lti-stable'],
  'm1-code-fs':     ['fs-coeffs', 'fs-gibbs', 'fs-filter'],
  'm1-code-ft':     ['ft-rect', 'ft-delay', 'ft-carrier'],
  'm1-code-bw':     ['bw-3db', 'bw-rms', 'bw-tbp'],
  'm1-code-pe':     ['pe-rayleigh', 'pe-parseval', 'pe-filter'],
  'm1-code-hilbert': ['hil-fft', 'hil-sinc', 'hil-envelope'],
  'm1-code-bandpass': ['bp-iq', 'bp-hilbert', 'bp-spectrum']
};

const CODE_M1 = {

/* -------------------------------------------------------------- 1.1 ---- */
'conv-pulses': {
  title:'Convolving two pulses',
  what:'Approximates $y(t)=x(t)*h(t)$ for $x(t)=2\\,\\Pi(t/2)$ and $h(t)=\\Pi(t-\\tfrac12)$ by a sum with step $\\Delta t=1$ ms. It prints three values of the trapezoid and its area.',
  try:'Make $h(t)$ twice as wide. Predict the new peak, the new width of $y$ and the new area before you run it.',
  out:'y(-0.5) = 1.00\ny( 0.5) = 2.00\ny( 1.5) = 1.00\narea of y = 4.000',
  m:`% y(t) = x(t) * h(t) for x = 2 Pi(t/2) and h = Pi(t - 1/2), as a Riemann sum
dt = 1e-3; t = (-3000:3000)*dt;              % time grid, s
x = 2*((t >= -1) & (t < 1));                 % 2 Pi(t/2): height 2 on [-1, 1)
h = 1*((t >= 0) & (t < 1));                  % Pi(t - 1/2): height 1 on [0, 1)
y = conv(x, h)*dt;                           % the integral as a sum
ty = 2*t(1) + dt*(0:length(y)-1);            % time axis of the full result
for tq = [-0.5 0.5 1.5]
    [~, k] = min(abs(ty - tq));
    fprintf('y(%4.1f) = %.2f\\n', tq, y(k))
end
fprintf('area of y = %.3f\\n', sum(y)*dt)

plot(ty, y, t, x, '--', t, h, ':', 'LineWidth', 1.4), grid on, xlim([-2 3])
xlabel('t'), ylabel('y(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# y(t) = x(t) * h(t) for x = 2 Pi(t/2) and h = Pi(t - 1/2), as a Riemann sum
dt = 1e-3; t = np.arange(-3000, 3001)*dt     # time grid, s
x = 2.0*((t >= -1) & (t < 1))                # 2 Pi(t/2): height 2 on [-1, 1)
h = 1.0*((t >= 0) & (t < 1))                 # Pi(t - 1/2): height 1 on [0, 1)
y = np.convolve(x, h)*dt                     # the integral as a sum
ty = 2*t[0] + dt*np.arange(len(y))           # time axis of the full result
for tq in [-0.5, 0.5, 1.5]:
    print(f'y({tq:4.1f}) = {y[np.argmin(np.abs(ty - tq))]:.2f}')
print(f'area of y = {np.sum(y)*dt:.3f}')

plt.plot(ty, y, t, x, '--', t, h, ':'); plt.xlim(-2, 3); plt.grid(True)
plt.xlabel(r'$t$'); plt.ylabel(r'$y(t)$')
plt.show()`},

'impulse-sift': {
  title:'The sifting property, approached',
  what:'Replaces $\\delta(t-2)$ by a pulse of width $\\varepsilon$ and height $1/\\varepsilon$, and integrates $(t^2+1)$ times it. As $\\varepsilon$ shrinks, the integral tends to $2^2+1=5$.',
  try:'Replace $t^2+1$ by $\\cos(\\pi t)$. Predict the limit before you run it.',
  out:'eps =  1.00   integral = 5.083333\neps =  0.10   integral = 5.000833\neps =  0.01   integral = 5.000008\nlimit = 5 = 2^2 + 1',
  m:`% The integral of (t^2 + 1) delta(t - 2), with delta replaced by a pulse
% of width eps and height 1/eps; exact answer 5
for eps = [1 0.1 0.01]
    t = 2 + eps*((0:9999) + 0.5)/10000 - eps/2;      % midpoints of the pulse
    I = sum((t.^2 + 1)/eps)*eps/10000;               % area of the product
    fprintf('eps = %5.2f   integral = %.6f\\n', eps, I)
end
fprintf('limit = 5 = 2^2 + 1\\n')

tt = linspace(0, 4, 801);
plot(tt, tt.^2 + 1, tt, (abs(tt - 2) < 0.05)/0.1, 'LineWidth', 1.4), grid on
xlabel('t'), ylabel('amplitude')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# The integral of (t^2 + 1) delta(t - 2), with delta replaced by a pulse
# of width eps and height 1/eps; exact answer 5
for eps in [1, 0.1, 0.01]:
    t = 2 + eps*(np.arange(10000) + 0.5)/10000 - eps/2   # midpoints of the pulse
    I = np.sum((t**2 + 1)/eps)*eps/10000                 # area of the product
    print(f'eps = {eps:5.2f}   integral = {I:.6f}')
print('limit = 5 = 2^2 + 1')

tt = np.linspace(0, 4, 801)
plt.plot(tt, tt**2 + 1, tt, (np.abs(tt - 2) < 0.05)/0.1); plt.grid(True)
plt.xlabel(r'$t$'); plt.ylabel('amplitude')
plt.show()`},

'lti-stable': {
  title:'A stability test',
  what:'Computes the area under $|h(t)|$ from $0$ to $T$ for $h(t)=e^{-3t}u_{-1}(t)$ and for the step $u_{-1}(t)$. One area settles at $\\tfrac13$, the other grows with $T$.',
  try:'Change $e^{-3t}$ to $e^{-0.5t}$. Predict the value its area settles at before you run it.',
  out:'T =   1   exp area 0.3167   step area      1.0\nT =  10   exp area 0.3333   step area     10.0\nT = 100   exp area 0.3333   step area    100.0\ne^{-3t}u(t) is stable, u(t) is not',
  m:`% Stability: the area under |h(t)| up to T, for h = e^{-3t} u(t) and h = u(t)
dt = 1e-4;
for T = [1 10 100]
    t = (0:dt:T-dt) + dt/2;                  % midpoints on [0, T]
    A1 = sum(exp(-3*t))*dt;                  % e^{-3t}: area tends to 1/3
    A2 = sum(ones(size(t)))*dt;              % the step: area grows like T
    fprintf('T = %3d   exp area %.4f   step area %8.1f\\n', T, A1, A2)
end
fprintf('e^{-3t}u(t) is stable, u(t) is not\\n')

t = linspace(-1, 3, 801);
plot(t, exp(-3*t).*(t >= 0), t, double(t >= 0), '--', 'LineWidth', 1.4), grid on
xlabel('t (s)'), ylabel('h(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Stability: the area under |h(t)| up to T, for h = e^{-3t} u(t) and h = u(t)
dt = 1e-4
for T in [1, 10, 100]:
    t = np.arange(0, T, dt) + dt/2           # midpoints on [0, T]
    A1 = np.sum(np.exp(-3*t))*dt             # e^{-3t}: area tends to 1/3
    A2 = np.sum(np.ones_like(t))*dt          # the step: area grows like T
    print(f'T = {T:3d}   exp area {A1:.4f}   step area {A2:8.1f}')
print('e^{-3t}u(t) is stable, u(t) is not')

t = np.linspace(-1, 3, 801)
plt.plot(t, np.exp(-3*t)*(t >= 0), t, 1.0*(t >= 0), '--'); plt.grid(True)
plt.xlabel(r'$t$ (s)'); plt.ylabel(r'$h(t)$')
plt.show()`},

/* -------------------------------------------------------------- 1.2 ---- */
'fs-coeffs': {
  title:'The coefficients of a pulse train',
  what:'Computes $x_n=\\frac1{T_0}\\int x(t)e^{-j2\\pi nf_0t}\\,\\mathrm{d}t$ over one period of the $4$ ms train with $1$ ms pulses, and prints each beside $\\tfrac14\\operatorname{sinc}(n/4)$, where $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.',
  try:'Make the pulses $2$ ms wide. Predict $x_0$ and the first $n>0$ with $x_n=0$ before you run it.',
  out:'n = 0   x_n =  0.2500   (1/4) sinc(n/4) =  0.2500\nn = 1   x_n =  0.2251   (1/4) sinc(n/4) =  0.2251\nn = 2   x_n =  0.1592   (1/4) sinc(n/4) =  0.1592\nn = 3   x_n =  0.0750   (1/4) sinc(n/4) =  0.0750\nn = 4   x_n =  0.0000   (1/4) sinc(n/4) =  0.0000\nn = 5   x_n = -0.0450   (1/4) sinc(n/4) = -0.0450',
  m:`% Fourier-series coefficients of a pulse train: T0 = 4 ms, pulse width 1 ms
T0 = 4e-3; tau = 1e-3;
N = 40000; t = -T0/2 + ((0:N-1) + 0.5)*T0/N;      % one period, midpoints
x = double(abs(t) < tau/2);
sinc = @(u) sin(pi*u)./(pi*u + (u == 0)) + (u == 0);
for n = 0:5
    xn = real(sum(x.*exp(-2j*pi*n*t/T0))/N);      % (1/T0) * integral over a period
    xn(abs(xn) < 1e-9) = 0;                        % print an exact zero as 0
    fprintf('n = %d   x_n = %7.4f   (1/4) sinc(n/4) = %7.4f\\n', n, xn, 0.25*sinc(n/4))
end

n = -12:12;
stem(n/T0/1e3, 0.25*sinc(n/4), 'filled'), grid on
xlabel('f (kHz)'), ylabel('x_n')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Fourier-series coefficients of a pulse train: T0 = 4 ms, pulse width 1 ms
T0, tau = 4e-3, 1e-3
N = 40000; t = -T0/2 + (np.arange(N) + 0.5)*T0/N   # one period, midpoints
x = 1.0*(np.abs(t) < tau/2)
for n in range(6):
    xn = np.sum(x*np.exp(-2j*np.pi*n*t/T0)).real/N  # (1/T0) * integral over a period
    xn = 0.0 if abs(xn) < 1e-9 else xn              # print an exact zero as 0
    print(f'n = {n}   x_n = {xn:7.4f}   (1/4) sinc(n/4) = {0.25*np.sinc(n/4):7.4f}')

n = np.arange(-12, 13)
plt.stem(n/T0/1e3, 0.25*np.sinc(n/4)); plt.grid(True)
plt.xlabel(r'$f$ (kHz)'); plt.ylabel(r'$x_n$')
plt.show()`},

'fs-gibbs': {
  title:'Partial sums at a jump',
  what:'Sums the harmonics $|n|\\le N$ of a square wave of duty $\\tfrac12$ and height $1$. It prints the peak of the sum for three values of $N$.',
  try:'Use the triangle instead, with $x_n=\\tfrac12\\operatorname{sinc}^2(n/2)$. Predict whether the peak goes above $1$ before you run it.',
  out:'N =   9   peak of the partial sum = 1.0912\nN =  49   peak of the partial sum = 1.0896\nN = 199   peak of the partial sum = 1.0895\nthe overshoot stays near 9 % of the jump',
  m:`% Partial sums of a square wave (duty 1/2, period 1): the peak does not fall to 1
t = linspace(-0.5, 0.5, 200001);
sinc = @(u) sin(pi*u)./(pi*u);
for N = [9 49 199]
    s = 0.5*ones(size(t));                         % x_0 = 1/2
    for n = 1:N
        s = s + 2*0.5*sinc(n/2)*cos(2*pi*n*t);     % the pair +n, -n
    end
    fprintf('N = %3d   peak of the partial sum = %.4f\\n', N, max(s))
end
fprintf('the overshoot stays near 9 %% of the jump\\n')

plot(t, s, 'LineWidth', 1.2), grid on
xlabel('t / T_0'), ylabel('s_N(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Partial sums of a square wave (duty 1/2, period 1): the peak does not fall to 1
t = np.linspace(-0.5, 0.5, 200001)
for N in [9, 49, 199]:
    s = 0.5 + sum(2*0.5*np.sinc(n/2)*np.cos(2*np.pi*n*t) for n in range(1, N + 1))
    print(f'N = {N:3d}   peak of the partial sum = {s.max():.4f}')
print('the overshoot stays near 9 % of the jump')

plt.plot(t, s); plt.grid(True)
plt.xlabel(r'$t/T_0$'); plt.ylabel(r'$s_N(t)$')
plt.show()`},

'fs-filter': {
  title:'A pulse train through a lowpass filter',
  what:'Builds $20$ periods of the $4$ ms train, removes every line above $600$ Hz with the FFT. It prints the lines that remain and the output at $t=0$.',
  try:'Move the cutoff to $900$ Hz. Predict the new line and the new $y(0)$ before you run it.',
  out:'line at   0 Hz: weight 0.2500\nline at 250 Hz: weight 0.2251\nline at 500 Hz: weight 0.1592\ny(0) = 1.018',
  m:`% The pulse train (T0 = 4 ms, width 1 ms) through an ideal lowpass filter at 600 Hz
fs = 400e3; T0 = 4e-3;
N = 20*T0*fs; t = (0:N-1)/fs;                      % 20 whole periods
k = mod(0:N-1, 1600);                              % sample index within a period
x = double((k < 200) | (k >= 1400));               % the 1 ms pulse around each t = m T0
X = fft(x); f = [0:N/2-1, -N/2:-1]*fs/N;
X(abs(f) > 600) = 0;                               % the filter
y = real(ifft(X));
for m = 0:2
    [~, i] = min(abs(f - m*250));
    fprintf('line at %3d Hz: weight %.4f\\n', m*250, abs(X(i))/N)
end
fprintf('y(0) = %.3f\\n', y(1))

plot(t*1e3, x, t*1e3, y, 'LineWidth', 1.3), grid on, xlim([0 12])
xlabel('t (ms)'), ylabel('amplitude')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# The pulse train (T0 = 4 ms, width 1 ms) through an ideal lowpass filter at 600 Hz
fs, T0 = 400e3, 4e-3
N = int(20*T0*fs); t = np.arange(N)/fs              # 20 whole periods
k = np.arange(N) % 1600                             # sample index within a period
x = 1.0*((k < 200) | (k >= 1400))                   # the 1 ms pulse around each t = m T0
X = np.fft.fft(x); f = np.fft.fftfreq(N, 1/fs)
X[np.abs(f) > 600] = 0                              # the filter
y = np.real(np.fft.ifft(X))
for m in [0, 1, 2]:
    i = np.argmin(np.abs(f - m*250))
    print(f'line at {m*250:3d} Hz: weight {abs(X[i])/N:.4f}')
print(f'y(0) = {y[0]:.3f}')

plt.plot(t*1e3, x, t*1e3, y); plt.xlim(0, 12); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.ylabel('amplitude')
plt.show()`},

/* -------------------------------------------------------------- 1.3 ---- */
'ft-rect': {
  title:'The transform of a pulse, by the integral',
  what:'Evaluates $X(f)=\\int x(t)e^{-j2\\pi ft}\\,\\mathrm{d}t$ for $x(t)=2\\,\\Pi(t/T)$, $T=1$ ms, as a sum, and prints it beside $2T\\operatorname{sinc}(fT)$, where $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.',
  try:'Halve $T$. Predict $X(0)$ and the first zero before you run it.',
  out:'f =    0 Hz   X(f) =  2.0000 ms   2T sinc(fT) =  2.0000 ms\nf =  500 Hz   X(f) =  1.2732 ms   2T sinc(fT) =  1.2732 ms\nf = 1000 Hz   X(f) =  0.0000 ms   2T sinc(fT) =  0.0000 ms\nf = 1500 Hz   X(f) = -0.4244 ms   2T sinc(fT) = -0.4244 ms',
  m:`% X(f) of x(t) = 2 Pi(t/T), T = 1 ms, by the integral; compare with 2T sinc(fT)
T = 1e-3; N = 20000;
t = -T/2 + ((0:N-1) + 0.5)*T/N;                    % midpoints across the pulse
sinc = @(u) sin(pi*u)./(pi*u + (u == 0)) + (u == 0);
for f = [0 500 1000 1500]
    X = real(sum(2*exp(-2j*pi*f*t)))*T/N;          % the integral as a sum
    X(abs(X) < 1e-12) = 0;                         % print an exact zero as 0
    fprintf('f = %4d Hz   X(f) = %7.4f ms   2T sinc(fT) = %7.4f ms\\n', f, X*1e3, 2*T*sinc(f*T)*1e3)
end

f = linspace(-4000, 4000, 801);
plot(f/1e3, 2*T*sinc(f*T)*1e3, 'LineWidth', 1.4), grid on
xlabel('f (kHz)'), ylabel('X(f) (ms)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# X(f) of x(t) = 2 Pi(t/T), T = 1 ms, by the integral; compare with 2T sinc(fT)
T = 1e-3; N = 20000
t = -T/2 + (np.arange(N) + 0.5)*T/N               # midpoints across the pulse
for f in [0, 500, 1000, 1500]:
    X = np.sum(2*np.exp(-2j*np.pi*f*t)).real*T/N  # the integral as a sum
    X = 0.0 if abs(X) < 1e-12 else X              # print an exact zero as 0
    print(f'f = {f:4d} Hz   X(f) = {X*1e3:7.4f} ms   2T sinc(fT) = {2*T*np.sinc(f*T)*1e3:7.4f} ms')

f = np.linspace(-4000, 4000, 801)
plt.plot(f/1e3, 2*T*np.sinc(f*T)*1e3); plt.grid(True)
plt.xlabel(r'$f$ (kHz)'); plt.ylabel(r'$X(f)$ (ms)')
plt.show()`},

'ft-delay': {
  title:'A delay read from the phase',
  what:'Transforms a $1$ ms pulse delayed by $t_0=2$ ms at three frequencies. The magnitude is that of the undelayed pulse, and the phase falls on the line $-2\\pi ft_0$, whose slope gives $t_0$ back.',
  try:'Set $t_0=0.5$ ms. Predict the phase at $200$ Hz before you run it.',
  out:'f = 100 Hz   |X| = 0.9836 ms   phase =  -1.2566 rad\nf = 200 Hz   |X| = 0.9355 ms   phase =  -2.5133 rad\nf = 300 Hz   |X| = 0.8584 ms   phase =  -3.7699 rad\ndelay = -slope/(2 pi) = 2.000 ms',
  m:`% A delay t0 adds the phase -2 pi f t0: read t0 back from the phase
T = 1e-3; t0 = 2e-3; N = 20000;                     % pulse width, delay, points
t = t0 - T/2 + ((0:N-1) + 0.5)*T/N;                 % midpoints across the delayed pulse
f = [100 200 300];                                  % inside the main lobe
X = zeros(size(f));
for k = 1:3, X(k) = sum(exp(-2j*pi*f(k)*t))*T/N; end
ph = unwrap(angle(X));                              % the phase without jumps of 2 pi
for k = 1:3
    fprintf('f = %3.0f Hz   |X| = %.4f ms   phase = %8.4f rad\\n', f(k), abs(X(k))*1e3, ph(k))
end
p = polyfit(f, ph, 1);                              % the phase is a straight line in f
fprintf('delay = -slope/(2 pi) = %.3f ms\\n', -p(1)/(2*pi)*1e3)

fp = linspace(-900, 900, 361);
plot(fp, -2*pi*fp*t0, f, ph, 'o', 'LineWidth', 1.4), grid on
xlabel('f (Hz)'), ylabel('phase of X(f) (rad)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# A delay t0 adds the phase -2 pi f t0: read t0 back from the phase
T, t0, N = 1e-3, 2e-3, 20000                        # pulse width, delay, points
t = t0 - T/2 + (np.arange(N) + 0.5)*T/N             # midpoints across the delayed pulse
f = np.array([100.0, 200.0, 300.0])                 # inside the main lobe
X = np.array([np.sum(np.exp(-2j*np.pi*fk*t))*T/N for fk in f])
ph = np.unwrap(np.angle(X))                         # the phase without jumps of 2 pi
for fk, Xk, pk in zip(f, X, ph):
    print(f'f = {fk:3.0f} Hz   |X| = {abs(Xk)*1e3:.4f} ms   phase = {pk:8.4f} rad')
slope = np.polyfit(f, ph, 1)[0]                     # the phase is a straight line in f
print(f'delay = -slope/(2 pi) = {-slope/(2*np.pi)*1e3:.3f} ms')

fp = np.linspace(-900, 900, 361)
plt.plot(fp, -2*np.pi*fp*t0); plt.plot(f, ph, 'o'); plt.grid(True)
plt.xlabel(r'$f$ (Hz)'); plt.ylabel(r'$\\angle X(f)$ (rad)')
plt.show()`},

'ft-carrier': {
  title:'A pulse on a carrier',
  what:'Transforms $g(t)=\\Pi(t/T)\\cos(2\\pi f_ct)$ with $T=1$ ms and $f_c=5$ kHz. It prints $|G(f)|$ at $-f_c$, $0$ and $f_c$: two copies of height $T/2$ and nothing between them.',
  try:'Set $f_c=500$ Hz. Predict whether $|G(f_c)|$ is still $0.5$ ms before you run it.',
  out:'|G(-5000 Hz)| = 0.5000 ms\n|G(    0 Hz)| = 0.0000 ms\n|G( 5000 Hz)| = 0.5000 ms\neach copy has height T/2 = 0.5 ms',
  m:`% A 1 ms pulse times cos(2 pi 5000 t): two half-height copies at +-5 kHz
T = 1e-3; fc = 5000; N = 20000;
t = -T/2 + ((0:N-1) + 0.5)*T/N;                     % midpoints across the pulse
G = @(f) sum(cos(2*pi*fc*t).*exp(-2j*pi*f*t))*T/N;
for f = [-5000 0 5000]
    g = abs(G(f))*1e3;
    g(g < 1e-9) = 0;                                % print an exact zero as 0
    fprintf('|G(%5d Hz)| = %.4f ms\\n', f, g)
end
fprintf('each copy has height T/2 = 0.5 ms\\n')

f = linspace(-9000, 9000, 721); Gf = zeros(size(f));
for k = 1:numel(f), Gf(k) = abs(G(f(k)))*1e3; end
plot(f/1e3, Gf, 'LineWidth', 1.4), grid on
xlabel('f (kHz)'), ylabel('|G(f)| (ms)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# A 1 ms pulse times cos(2 pi 5000 t): two half-height copies at +-5 kHz
T, fc, N = 1e-3, 5000, 20000
t = -T/2 + (np.arange(N) + 0.5)*T/N                 # midpoints across the pulse
G = lambda f: np.sum(np.cos(2*np.pi*fc*t)*np.exp(-2j*np.pi*f*t))*T/N
for f in [-5000, 0, 5000]:
    g = abs(G(f))*1e3
    g = 0.0 if g < 1e-9 else g                      # print an exact zero as 0
    print(f'|G({f:5d} Hz)| = {g:.4f} ms')
print('each copy has height T/2 = 0.5 ms')

f = np.linspace(-9000, 9000, 721)
plt.plot(f/1e3, [abs(G(fk))*1e3 for fk in f]); plt.grid(True)
plt.xlabel(r'$f$ (kHz)'); plt.ylabel(r'$|G(f)|$ (ms)')
plt.show()`},

/* -------------------------------------------------------------- 1.4 ---- */
'bw-3db': {
  title:'A 3 dB bandwidth, found by bisection',
  what:'Takes $|H(f)|=1/\\sqrt{1+(f/10^4)^2}$ and searches for the positive frequency where $|H|$ falls to $1/\\sqrt2$. It prints that edge and, for contrast, the point where $|H|$ falls to one half.',
  try:'Change $10^4$ to $2\\times10^4$. Predict both printed edges before you run it.',
  out:'|H(0)| = 1.0000, so the filter is lowpass\n3 dB bandwidth (|H| = 0.707):   10000.0 Hz\n6 dB point     (|H| = 0.5)  :   17320.5 Hz',
  m:`% 3 dB bandwidth of |H(f)| = 1/sqrt(1 + (f/10^4)^2), found by bisection
H = @(f) 1./sqrt(1 + (f/1e4).^2);
edges = zeros(1, 2); levels = [1/sqrt(2) 0.5];
for k = 1:2                                    % the f > 0 where |H(f)| = level
    lo = 0; hi = 1e6;
    for it = 1:100
        m = (lo + hi)/2;
        if H(m) > levels(k), lo = m; else, hi = m; end
    end
    edges(k) = (lo + hi)/2;
end
fprintf('|H(0)| = %.4f, so the filter is lowpass\\n', H(0))
fprintf('3 dB bandwidth (|H| = 0.707): %9.1f Hz\\n', edges(1))
fprintf('6 dB point     (|H| = 0.5)  : %9.1f Hz\\n', edges(2))

f = linspace(-4e4, 4e4, 801);
plot(f/1e3, H(f), f/1e3, f*0 + 1/sqrt(2), '--', 'LineWidth', 1.4), grid on
xlabel('f (kHz)'), ylabel('|H(f)|')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# 3 dB bandwidth of |H(f)| = 1/sqrt(1 + (f/10^4)^2), found by bisection
H = lambda f: 1/np.sqrt(1 + (f/1e4)**2)
def edge(level):                             # the f > 0 where |H(f)| = level
    lo, hi = 0.0, 1e6
    for _ in range(100):
        m = (lo + hi)/2
        lo, hi = (m, hi) if H(m) > level else (lo, m)
    return (lo + hi)/2
print(f'|H(0)| = {H(0):.4f}, so the filter is lowpass')
print(f'3 dB bandwidth (|H| = 0.707): {edge(1/np.sqrt(2)):9.1f} Hz')
print(f'6 dB point     (|H| = 0.5)  : {edge(0.5):9.1f} Hz')

f = np.linspace(-4e4, 4e4, 801)
plt.plot(f/1e3, H(f)); plt.axhline(1/np.sqrt(2), ls='--'); plt.grid(True)
plt.xlabel(r'$f$ (kHz)'); plt.ylabel(r'$|H(f)|$')
plt.show()`},

'bw-rms': {
  title:'RMS bandwidth of two spectra',
  what:'Computes $W_{\\mathrm{rms}}=\\sqrt{\\int f^2|G(f)|^2\\mathrm{d}f\\big/\\int|G(f)|^2\\mathrm{d}f}$ as sums for a flat spectrum on $|f|\\le100$ Hz and for the triangle $\\Lambda(f/100)$. Both reach $100$ Hz. The triangle puts less weight near the edge.',
  try:'Make the flat spectrum reach $200$ Hz (widen the grid too). Predict the new $W_{\\mathrm{rms}}$ before you run it.',
  out:'flat, |f| <= 100 Hz       W_rms =  57.74 Hz\ntriangle, Lambda(f/100)   W_rms =  31.62 Hz\nclosed forms: 100/sqrt(3) = 57.74 and 100/sqrt(10) = 31.62',
  m:`% RMS bandwidth sqrt( int f^2 |G|^2 df / int |G|^2 df ), by sums on a fine grid
df = 0.01; f = -200:df:200;
G = {double(abs(f) <= 100), max(0, 1 - abs(f)/100)};
names = {'flat, |f| <= 100 Hz', 'triangle, Lambda(f/100)'};
for k = 1:2
    W = sqrt(sum(f.^2.*G{k}.^2)/sum(G{k}.^2));   % df cancels in the ratio
    fprintf('%-24s  W_rms = %6.2f Hz\\n', names{k}, W)
end
fprintf('closed forms: 100/sqrt(3) = 57.74 and 100/sqrt(10) = 31.62\\n')

plot(f, G{1}, f, G{2}, 'LineWidth', 1.4), grid on
xlabel('f (Hz)'), ylabel('G(f)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# RMS bandwidth sqrt( int f^2 |G|^2 df / int |G|^2 df ), by sums on a fine grid
df = 0.01; f = np.arange(-200, 200 + df/2, df)
shapes = {'flat, |f| <= 100 Hz': 1.0*(np.abs(f) <= 100),
          'triangle, Lambda(f/100)': np.maximum(0, 1 - np.abs(f)/100)}
for name, G in shapes.items():
    W = np.sqrt(np.sum(f**2*G**2)/np.sum(G**2))   # df cancels in the ratio
    print(f'{name:24s}  W_rms = {W:6.2f} Hz')
print('closed forms: 100/sqrt(3) = 57.74 and 100/sqrt(10) = 31.62')

for G in shapes.values():
    plt.plot(f, G)
plt.grid(True); plt.xlabel(r'$f$ (Hz)'); plt.ylabel(r'$G(f)$')
plt.show()`},

'bw-tbp': {
  title:'Shorter pulse, wider spectrum',
  what:'For $\\Pi(t/T)$ with $T=2$, $1$ and $0.5$ ms it finds the 3 dB bandwidth of $|X(f)|=T|\\operatorname{sinc}(fT)|$ on a fine grid. Both $T\\cdot B_{3\\,\\mathrm{dB}}$ and $T\\cdot(\\text{first zero})$ stay fixed while $T$ changes.',
  try:'Add $T=0.25$ ms to the list. Predict $B_{3\\,\\mathrm{dB}}$ before you run it.',
  out:'T = 2.0 ms   B_3dB =   221.5 Hz   T*B_3dB = 0.443   T*(first zero) = 1.000\nT = 1.0 ms   B_3dB =   442.9 Hz   T*B_3dB = 0.443   T*(first zero) = 1.000\nT = 0.5 ms   B_3dB =   885.9 Hz   T*B_3dB = 0.443   T*(first zero) = 1.000',
  m:`% Time-bandwidth product of the pulse Pi(t/T): |X(f)| = T |sinc(fT)|
f = linspace(1, 20000, 2000000);              % Hz, positive frequencies
sinc = @(u) sin(pi*u)./(pi*u);                 % u > 0 on this grid
for T = [2e-3 1e-3 0.5e-3]
    g = abs(sinc(f*T));                        % |X(f)| / T
    b3 = f(find(g < 1/sqrt(2), 1));            % first f below 1/sqrt(2)
    z = 1/T;                                   % first zero of sinc(fT)
    fprintf('T = %3.1f ms   B_3dB = %7.1f Hz   T*B_3dB = %.3f   T*(first zero) = %.3f\\n', ...
            T*1e3, b3, T*b3, T*z)
end

plot(f/1e3, abs(sinc(f*1e-3)), 'LineWidth', 1.4), xlim([0 5]), grid on
xlabel('f (kHz)'), ylabel('|X(f)|/T')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Time-bandwidth product of the pulse Pi(t/T): |X(f)| = T |sinc(fT)|
f = np.linspace(1, 20000, 2000000)            # Hz, positive frequencies
for T in [2e-3, 1e-3, 0.5e-3]:
    g = np.abs(np.sinc(f*T))                  # |X(f)| / T
    b3 = f[np.argmax(g < 1/np.sqrt(2))]       # first f below 1/sqrt(2)
    z = 1/T                                   # first zero of sinc(fT)
    print(f'T = {T*1e3:3.1f} ms   B_3dB = {b3:7.1f} Hz   T*B_3dB = {T*b3:.3f}   T*(first zero) = {T*z:.3f}')

plt.plot(f/1e3, np.abs(np.sinc(f*1e-3))); plt.xlim(0, 5); plt.grid(True)
plt.xlabel(r'$f$ (kHz)'); plt.ylabel(r'$|X(f)|/T$')
plt.show()`},

/* -------------------------------------------------------------- 1.5 ---- */
'pe-rayleigh': {
  title:'Rayleigh\'s theorem, both ways',
  what:'Computes the energy of $x(t)=2e^{-4t}u_{-1}(t)$ from $|x(t)|^2$ and from $\\mathcal{G}_x(f)=4/(16+4\\pi^2f^2)$, then the energy below $W=2/\\pi$ Hz.',
  try:'Change the decay rate $4$ to $8$ in both places. Predict the total energy before you run it.',
  out:'energy from |x(t)|^2      : 0.5000\nenergy from G(f)          : 0.5000\nenergy below W = 2/pi Hz  : 0.2500  (half of 0.5)',
  m:`% Rayleigh's theorem for x(t) = 2 e^{-4t} u(t): energy in time and in frequency
dt = 1e-5; t = (0:dt:10-dt) + dt/2;                 % midpoints, t in s
Et = sum((2*exp(-4*t)).^2)*dt;                      % energy from |x(t)|^2
df = 0.01; f = (-5000:df:5000-df) + df/2;           % midpoints, f in Hz
G = 4./(16 + 4*pi^2*f.^2);                          % G(f) = |X(f)|^2
Ef = sum(G)*df;                                     % energy from G(f), |f| < 5 kHz
W = 2/pi; fw = -W + ((0:19999) + 0.5)*2*W/20000;
Ew = sum(4./(16 + 4*pi^2*fw.^2))*2*W/20000;         % energy below W = 2/pi Hz
fprintf('energy from |x(t)|^2      : %.4f\\n', Et)
fprintf('energy from G(f)          : %.4f\\n', Ef)
fprintf('energy below W = 2/pi Hz  : %.4f  (half of 0.5)\\n', Ew)

fp = linspace(-3, 3, 601);
plot(fp, 4./(16 + 4*pi^2*fp.^2), 'LineWidth', 1.4), grid on
xlabel('f (Hz)'), ylabel('G_x(f)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Rayleigh's theorem for x(t) = 2 e^{-4t} u(t): energy in time and in frequency
dt = 1e-5; t = np.arange(0, 10, dt) + dt/2         # midpoints, t in s
Et = np.sum((2*np.exp(-4*t))**2)*dt                # energy from |x(t)|^2
df = 0.01; f = np.arange(-5000, 5000, df) + df/2   # midpoints, f in Hz
G = 4/(16 + 4*np.pi**2*f**2)                       # G(f) = |X(f)|^2
Ef = np.sum(G)*df                                  # energy from G(f), |f| < 5 kHz
W = 2/np.pi; fw = -W + (np.arange(20000) + 0.5)*2*W/20000
Ew = np.sum(4/(16 + 4*np.pi**2*fw**2))*2*W/20000    # energy below W = 2/pi Hz
print(f'energy from |x(t)|^2      : {Et:.4f}')
print(f'energy from G(f)          : {Ef:.4f}')
print(f'energy below W = 2/pi Hz  : {Ew:.4f}  (half of 0.5)')

fp = np.linspace(-3, 3, 601)
plt.plot(fp, 4/(16 + 4*np.pi**2*fp**2)); plt.grid(True)
plt.xlabel(r'$f$ (Hz)'); plt.ylabel(r'$\\mathcal{G}_x(f)$')
plt.show()`},

'pe-parseval': {
  title:'Parseval\'s relation for a square wave',
  what:'Takes a $\\pm1$ square wave of period $1$ ms. It prints the power from $|x(t)|^2$, then the power the lines carry as more harmonics are added.',
  try:'Add $n=9$ to the list. Predict how much the power grows before you run it.',
  out:'power from |x(t)|^2: 1.0000\nlines up to n = 1: power 0.8106\nlines up to n = 3: power 0.9006\nlines up to n = 5: power 0.9331\nlines up to n = 7: power 0.9496',
  m:`% Parseval for a +-1 square wave of period T0 = 1 ms: power in time, then by lines
T0 = 1e-3; N = 4000;
t = ((0:N-1) + 0.5)*T0/N;                           % midpoints over one period
x = 2*((t < T0/4) | (t >= 3*T0/4)) - 1;
fprintf('power from |x(t)|^2: %.4f\\n', mean(x.^2))
share = 0;
for n = [1 3 5 7]
    xn = mean(x.*exp(-2j*pi*n*t/T0));               % x_n, the integral as a mean
    share = share + 2*abs(xn)^2;                    % the lines at +n and -n
    fprintf('lines up to n = %d: power %.4f\\n', n, share)
end

n = -7:7; odd = mod(n, 2) == 1;
v = zeros(size(n)); v(odd) = 4./(pi*n(odd)).^2;    % |x_n|^2 at the odd harmonics
stem(n, v), grid on
xlabel('n'), ylabel('|x_n|^2')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Parseval for a +-1 square wave of period T0 = 1 ms: power in time, then by lines
T0 = 1e-3; N = 4000
t = (np.arange(N) + 0.5)*T0/N                      # midpoints over one period
x = np.where((t < T0/4) | (t >= 3*T0/4), 1.0, -1.0)
print(f'power from |x(t)|^2: {np.mean(x**2):.4f}')
share = 0.0
for n in [1, 3, 5, 7]:
    xn = np.mean(x*np.exp(-2j*np.pi*n*t/T0))       # x_n, the integral as a mean
    share += 2*abs(xn)**2                          # the lines at +n and -n
    print(f'lines up to n = {n}: power {share:.4f}')

plt.stem(np.arange(-7, 8), [4/(np.pi*n)**2 if n % 2 else 0 for n in range(-7, 8)])
plt.grid(True); plt.xlabel(r'$n$'); plt.ylabel(r'$|x_n|^2$')
plt.show()`},

'pe-filter': {
  title:'Power through a filter',
  what:'Passes $4\\cos(2\\pi\\,50t)+2\\cos(2\\pi\\,200t)$ through $H(f)=1/(1+jf/100)$, one tone at a time. It averages $x^2$ and $y^2$ over one period to give $P_x$ and $P_y$.',
  try:'Move the second tone to $100$ Hz. Predict $P_y$ before you run it.',
  out:'P_x = 10.0000\n|H|^2 at 50 Hz and 200 Hz: 0.8000, 0.2000\nP_y = 6.8000',
  m:`% Two tones through H(f) = 1/(1 + jf/100): output power, by the time average
A = [4 2]; f0 = [50 200];
H = 1./(1 + 1j*f0/100);                             % the filter at each tone
t = ((0:19999) + 0.5)*0.02/20000;                   % one period of both, 20 ms
x = A(1)*cos(2*pi*f0(1)*t) + A(2)*cos(2*pi*f0(2)*t);
y = 0*t;
for k = 1:2, y = y + abs(H(k))*A(k)*cos(2*pi*f0(k)*t + angle(H(k))); end
fprintf('P_x = %.4f\\n', mean(x.^2))
fprintf('|H|^2 at 50 Hz and 200 Hz: %.4f, %.4f\\n', abs(H(1))^2, abs(H(2))^2)
fprintf('P_y = %.4f\\n', mean(y.^2))

plot(t*1e3, x, t*1e3, y, 'LineWidth', 1.4), grid on
xlabel('t (ms)'), legend('x(t)', 'y(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Two tones through H(f) = 1/(1 + jf/100): output power, by the time average
A = np.array([4.0, 2.0]); f0 = np.array([50.0, 200.0])
H = 1/(1 + 1j*f0/100)                               # the filter at each tone
t = (np.arange(20000) + 0.5)*0.02/20000             # one period of both, 20 ms
x = sum(a*np.cos(2*np.pi*f*t) for a, f in zip(A, f0))
y = sum(abs(h)*a*np.cos(2*np.pi*f*t + np.angle(h)) for a, f, h in zip(A, f0, H))
print(f'P_x = {np.mean(x**2):.4f}')
print(f'|H|^2 at 50 Hz and 200 Hz: {abs(H[0])**2:.4f}, {abs(H[1])**2:.4f}')
print(f'P_y = {np.mean(y**2):.4f}')

plt.plot(t*1e3, x, t*1e3, y); plt.grid(True)
plt.xlabel(r'$t$ (ms)'); plt.legend(['x(t)', 'y(t)'])
plt.show()`},

/* -------------------------------------------------------------- 1.6 ---- */
'hil-fft': {
  title:'The Hilbert transform by the FFT',
  what:'Takes two tones, multiplies their FFT by $-j\\operatorname{sgn}(f)$ and transforms back. It checks the result against the sines, the energy ratio and the orthogonality sum.',
  try:'Add a third tone at $100$ Hz to $x$ and to the reference. Predict the energy ratio before you run it.',
  out:'matches sin(2 pi 5t) + 0.5 sin(2 pi 40t): yes\nenergy ratio E_xh/E_x: 1.0000\nsum of x*xh          : 0.0000',
  m:`% Hilbert transform by the FFT: multiply X by -j sgn(f), then transform back
N = 1000; fs = 1000; t = (0:N-1)/fs;                % 1 s of signal at 1 kHz
f = [0:N/2-1, -N/2:-1]*fs/N;                        % the frequency of each bin
x = cos(2*pi*5*t) + 0.5*cos(2*pi*40*t);             % two tones
xh = real(ifft(-1j*sign(f).*fft(x)));
ref = sin(2*pi*5*t) + 0.5*sin(2*pi*40*t);
if max(abs(xh - ref)) < 1e-9, ok = 'yes'; else, ok = 'no'; end
fprintf('matches sin(2 pi 5t) + 0.5 sin(2 pi 40t): %s\\n', ok)
s = sum(x.*xh); s(abs(s) < 1e-9) = 0;               % print an exact zero as 0
fprintf('energy ratio E_xh/E_x: %.4f\\n', sum(xh.^2)/sum(x.^2))
fprintf('sum of x*xh          : %.4f\\n', s)

plot(t, x, t, xh, '--', 'LineWidth', 1.4), xlim([0 0.4]), grid on
xlabel('t (s)'), legend('x(t)', 'Hilbert transform')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Hilbert transform by the FFT: multiply X by -j sgn(f), then transform back
N = 1000; fs = 1000.0; t = np.arange(N)/fs          # 1 s of signal at 1 kHz
f = np.fft.fftfreq(N, 1/fs)                         # the frequency of each bin
x = np.cos(2*np.pi*5*t) + 0.5*np.cos(2*np.pi*40*t)  # two tones
xh = np.real(np.fft.ifft(-1j*np.sign(f)*np.fft.fft(x)))
ref = np.sin(2*np.pi*5*t) + 0.5*np.sin(2*np.pi*40*t)
print('matches sin(2 pi 5t) + 0.5 sin(2 pi 40t):', 'yes' if np.max(np.abs(xh - ref)) < 1e-9 else 'no')
s = np.sum(x*xh); s = 0.0 if abs(s) < 1e-9 else s     # print an exact zero as 0
print(f'energy ratio E_xh/E_x: {np.sum(xh**2)/np.sum(x**2):.4f}')
print(f'sum of x*xh          : {s:.4f}')

plt.plot(t, x, t, xh, '--'); plt.xlim(0, 0.4); plt.grid(True)
plt.xlabel(r'$t$ (s)'); plt.legend(['x(t)', 'Hilbert transform'])
plt.show()`},

'hil-sinc': {
  title:'Hilbert transform of a sinc pulse',
  what:'Computes the Hilbert transform of $x(t)=3\\operatorname{sinc}(4t)$ with the FFT and prints it beside $3\\sin(2\\pi t)\\operatorname{sinc}(2t)$, where $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.',
  try:'Change $x$ to $3\\operatorname{sinc}(2t)$. Predict the closed form before you edit it in.',
  out:'t = 0.000 s   FFT:  0.0000   closed form:  0.0000\nt = 0.125 s   FFT:  1.9099   closed form:  1.9099\nt = 0.250 s   FFT:  1.9099   closed form:  1.9099\nt = 0.400 s   FFT:  0.4124   closed form:  0.4124',
  m:`% The worked example: x = 3 sinc(4t) has Hilbert transform 3 sin(2 pi t) sinc(2t)
fs = 200; N = 2^17; t = ((0:N-1) - N/2)/fs;         % a long window around t = 0
f = [0:N/2-1, -N/2:-1]*fs/N;
sinc = @(u) sin(pi*u)./(pi*u + (u == 0)) + (u == 0);
x = 3*sinc(4*t);
xh = real(ifft(-1j*sign(f).*fft(x)));
for tk = [0 0.125 0.25 0.4]
    k = N/2 + round(tk*fs) + 1;                     % the sample at t = tk
    v = xh(k); v(abs(v) < 1e-9) = 0;               % print an exact zero as 0
    fprintf('t = %5.3f s   FFT: %7.4f   closed form: %7.4f\\n', tk, v, 3*sin(2*pi*tk)*sinc(2*tk))
end

plot(t, x, t, xh, '--', 'LineWidth', 1.4), xlim([-2 2]), grid on
xlabel('t (s)'), legend('x(t)', 'Hilbert transform')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# The worked example: x = 3 sinc(4t) has Hilbert transform 3 sin(2 pi t) sinc(2t)
fs = 200.0; N = 2**17; t = (np.arange(N) - N//2)/fs   # a long window around t = 0
f = np.fft.fftfreq(N, 1/fs)
x = 3*np.sinc(4*t)                                    # np.sinc(u) = sin(pi u)/(pi u)
xh = np.real(np.fft.ifft(-1j*np.sign(f)*np.fft.fft(x)))
for tk in [0.0, 0.125, 0.25, 0.4]:
    k = N//2 + int(round(tk*fs))                      # the sample at t = tk
    v = 0.0 if abs(xh[k]) < 1e-9 else xh[k]               # print an exact zero as 0
    print(f't = {tk:5.3f} s   FFT: {v:7.4f}   closed form: {3*np.sin(2*np.pi*tk)*np.sinc(2*tk):7.4f}')

plt.plot(t, x, t, xh, '--'); plt.xlim(-2, 2); plt.grid(True)
plt.xlabel(r'$t$ (s)'); plt.legend(['x(t)', 'Hilbert transform'])
plt.show()`},

'hil-envelope': {
  title:'An envelope from the analytic signal',
  what:'Forms $x+j\\hat{x}$ for $x(t)=(1+0.5\\cos2\\pi5t)\\cos2\\pi100t$ and prints its magnitude beside $1+0.5\\cos(2\\pi5t)$.',
  try:'Lower the carrier to $10$ Hz. Predict whether the envelope still matches before you run it.',
  out:'t = 0.00 s   |x + j xh| = 1.5000   1 + 0.5 cos(2 pi 5 t) = 1.5000\nt = 0.05 s   |x + j xh| = 1.0000   1 + 0.5 cos(2 pi 5 t) = 1.0000\nt = 0.10 s   |x + j xh| = 0.5000   1 + 0.5 cos(2 pi 5 t) = 0.5000',
  m:`% The envelope of an AM signal from the analytic signal x + j xh
N = 2000; fs = 2000; t = (0:N-1)/fs;                % 1 s at 2 kHz
f = [0:N/2-1, -N/2:-1]*fs/N;
x = (1 + 0.5*cos(2*pi*5*t)).*cos(2*pi*100*t);
xh = real(ifft(-1j*sign(f).*fft(x)));
env = abs(x + 1j*xh);                               % the magnitude of x + j xh
for tk = [0 0.05 0.1]
    k = round(tk*fs) + 1;
    fprintf('t = %4.2f s   |x + j xh| = %.4f   1 + 0.5 cos(2 pi 5 t) = %.4f\\n', tk, env(k), 1 + 0.5*cos(2*pi*5*tk))
end

plot(t, x, t, env, 'LineWidth', 1.4), xlim([0 0.4]), grid on
xlabel('t (s)'), legend('x(t)', 'envelope')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# The envelope of an AM signal from the analytic signal x + j xh
N = 2000; fs = 2000.0; t = np.arange(N)/fs            # 1 s at 2 kHz
f = np.fft.fftfreq(N, 1/fs)
x = (1 + 0.5*np.cos(2*np.pi*5*t))*np.cos(2*np.pi*100*t)
xh = np.real(np.fft.ifft(-1j*np.sign(f)*np.fft.fft(x)))
env = np.abs(x + 1j*xh)                                 # the magnitude of x + j xh
for tk in [0.0, 0.05, 0.1]:
    k = int(round(tk*fs))
    print(f't = {tk:4.2f} s   |x + j xh| = {env[k]:.4f}   1 + 0.5 cos(2 pi 5 t) = {1 + 0.5*np.cos(2*np.pi*5*tk):.4f}')

plt.plot(t, x, t, env); plt.xlim(0, 0.4); plt.grid(True)
plt.xlabel(r'$t$ (s)'); plt.legend(['x(t)', 'envelope'])
plt.show()`},

/* -------------------------------------------------------------- 1.7 ---- */
'bp-iq': {
  title:'In-phase and quadrature, by mixing',
  what:'Multiplies $s(t)=2\\cos(4\\pi t)\\cos(100\\pi t+\\pi/3)$ by $2\\cos(2\\pi f_ct)$ and by $-2\\sin(2\\pi f_ct)$, then removes everything above $20$ Hz. In brackets are $\\cos(4\\pi t)$ and $\\sqrt3\\cos(4\\pi t)$.',
  try:'Change the phase $\\pi/3$ to $\\pi/2$. Predict $s_I$ and $s_Q$ at $t=0$ before you run it.',
  out:'t = 0.0 s   s_I =  1.0000 ( 1.0000)   s_Q =  1.7321 ( 1.7321)\nt = 0.1 s   s_I =  0.3090 ( 0.3090)   s_Q =  0.5352 ( 0.5352)\nt = 0.2 s   s_I = -0.8090 (-0.8090)   s_Q = -1.4013 (-1.4013)',
  m:`% s_I and s_Q of s(t) = 2cos(4 pi t) cos(100 pi t + pi/3), by mixing and lowpass filtering
fs = 1000; N = 1000; t = (0:N-1)/fs; fc = 50;
f = [0:N/2-1, -N/2:-1]*fs/N;
s = 2*cos(4*pi*t).*cos(2*pi*fc*t + pi/3);
lp = @(v) real(ifft(fft(v).*(abs(f) < 20)));             % ideal lowpass, 20 Hz
sI = lp(2*s.*cos(2*pi*fc*t));                            % mix with 2cos
sQ = lp(-2*s.*sin(2*pi*fc*t));                           % mix with -2sin
for k = [0 100 200] + 1
    fprintf('t = %.1f s   s_I = %7.4f (%7.4f)   s_Q = %7.4f (%7.4f)\\n', t(k), sI(k), cos(4*pi*t(k)), sQ(k), sqrt(3)*cos(4*pi*t(k)))
end

plot(t, sI, t, sQ, 'LineWidth', 1.4), grid on
xlabel('t (s)'), legend('s_I(t)', 's_Q(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# s_I and s_Q of s(t) = 2cos(4 pi t) cos(100 pi t + pi/3), by mixing and lowpass filtering
fs = 1000.0; N = 1000; t = np.arange(N)/fs; fc = 50.0
f = np.fft.fftfreq(N, 1/fs)
s = 2*np.cos(4*np.pi*t)*np.cos(2*np.pi*fc*t + np.pi/3)
lp = lambda v: np.real(np.fft.ifft(np.fft.fft(v)*(np.abs(f) < 20)))   # ideal lowpass, 20 Hz
sI = lp(2*s*np.cos(2*np.pi*fc*t))                                      # mix with 2cos
sQ = lp(-2*s*np.sin(2*np.pi*fc*t))                                     # mix with -2sin
for k in [0, 100, 200]:
    print(f't = {t[k]:.1f} s   s_I = {sI[k]:7.4f} ({np.cos(4*np.pi*t[k]):7.4f})   s_Q = {sQ[k]:7.4f} ({np.sqrt(3)*np.cos(4*np.pi*t[k]):7.4f})')

plt.plot(t, sI, t, sQ); plt.grid(True)
plt.xlabel(r'$t$ (s)'); plt.legend(['s_I(t)', 's_Q(t)'])
plt.show()`},

'bp-hilbert': {
  title:'The complex envelope from the Hilbert transform',
  what:'Forms $\\tilde{s}(t)=[s(t)+j\\hat{s}(t)]e^{-j2\\pi f_ct}$ for the same signal. It prints the envelope $V=|\\tilde{s}|$ and the phase $\\theta=\\angle\\tilde{s}$.',
  try:'Read the phase at $t=0.2$ s. Predict why it is not $\\pi/3$ before you look at $\\cos(4\\pi t)$ there.',
  out:'t = 0.0 s   V = 2.0000   theta =  1.0472 rad\nt = 0.1 s   V = 0.6180   theta =  1.0472 rad\nt = 0.2 s   V = 1.6180   theta = -2.0944 rad\npi/3 = 1.0472, and pi/3 - pi = -2.0944 where cos(4 pi t) < 0',
  m:`% The complex envelope from the Hilbert transform: (s + j s_hat) e^{-j 2 pi fc t}
fs = 1000; N = 1000; t = (0:N-1)/fs; fc = 50;
f = [0:N/2-1, -N/2:-1]*fs/N;
s = 2*cos(4*pi*t).*cos(2*pi*fc*t + pi/3);
sh = real(ifft(-1j*sign(f).*fft(s)));                    % the Hilbert transform
xt = (s + 1j*sh).*exp(-2j*pi*fc*t);                      % the complex envelope
for k = [0 100 200] + 1
    fprintf('t = %.1f s   V = %.4f   theta = %7.4f rad\\n', t(k), abs(xt(k)), angle(xt(k)))
end
fprintf('pi/3 = %.4f, and pi/3 - pi = %.4f where cos(4 pi t) < 0\\n', pi/3, pi/3 - pi)

plot(t, abs(xt), t, angle(xt), 'LineWidth', 1.4), grid on
xlabel('t (s)'), legend('V(t)', 'theta(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# The complex envelope from the Hilbert transform: (s + j s_hat) e^{-j 2 pi fc t}
fs = 1000.0; N = 1000; t = np.arange(N)/fs; fc = 50.0
f = np.fft.fftfreq(N, 1/fs)
s = 2*np.cos(4*np.pi*t)*np.cos(2*np.pi*fc*t + np.pi/3)
sh = np.real(np.fft.ifft(-1j*np.sign(f)*np.fft.fft(s)))   # the Hilbert transform
xt = (s + 1j*sh)*np.exp(-2j*np.pi*fc*t)                    # the complex envelope
for k in [0, 100, 200]:
    print(f't = {t[k]:.1f} s   V = {abs(xt[k]):.4f}   theta = {np.angle(xt[k]):7.4f} rad')
print(f'pi/3 = {np.pi/3:.4f}, and pi/3 - pi = {np.pi/3 - np.pi:.4f} where cos(4 pi t) < 0')

plt.plot(t, np.abs(xt), t, np.angle(xt)); plt.grid(True)
plt.xlabel(r'$t$ (s)'); plt.legend(['V(t)', 'theta(t)'])
plt.show()`},

'bp-spectrum': {
  title:'A bandpass spectrum from the FFT',
  what:'Takes one second of $s(t)$, so the FFT bins are $1$ Hz apart, and prints every line of $|S(f)|$ above $0.01$.',
  try:'Change the message to $2\\cos(8\\pi t)$. Predict where the lines move before you run it.',
  out:'f =   -52 Hz   |S| = 0.5000\nf =   -48 Hz   |S| = 0.5000\nf =    48 Hz   |S| = 0.5000\nf =    52 Hz   |S| = 0.5000',
  m:`% The magnitude spectrum of s(t) = 2cos(4 pi t) cos(100 pi t + pi/3), from the FFT
fs = 1000; N = 1000; t = (0:N-1)/fs;                     % 1 s, so bins are 1 Hz apart
s = 2*cos(4*pi*t).*cos(100*pi*t + pi/3);
S = fftshift(fft(s))/N;                                  % line heights, two-sided
f = (-N/2:N/2-1)*fs/N;
for k = find(abs(S) > 0.01)                              % print only the lines
    fprintf('f = %5.0f Hz   |S| = %.4f\\n', f(k), abs(S(k)))
end

stem(f, abs(S)), xlim([-70 70]), grid on
xlabel('f (Hz)'), ylabel('|S(f)|')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# The magnitude spectrum of s(t) = 2cos(4 pi t) cos(100 pi t + pi/3), from the FFT
fs = 1000.0; N = 1000; t = np.arange(N)/fs                  # 1 s, so bins are 1 Hz apart
s = 2*np.cos(4*np.pi*t)*np.cos(100*np.pi*t + np.pi/3)
S = np.fft.fftshift(np.fft.fft(s))/N                        # line heights, two-sided
f = np.fft.fftshift(np.fft.fftfreq(N, 1/fs))
for fk, Sk in zip(f, S):
    if abs(Sk) > 0.01:                                      # print only the lines
        print(f'f = {fk:5.0f} Hz   |S| = {abs(Sk):.4f}')

plt.stem(f, np.abs(S)); plt.xlim(-70, 70); plt.grid(True)
plt.xlabel(r'$f$ (Hz)'); plt.ylabel(r'$|S(f)|$')
plt.show()`}

};
