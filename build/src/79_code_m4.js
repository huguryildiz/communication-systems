/* ==========================================================================
   Code for Module 4: programs in MATLAB and Python
   One entry a program, keyed by a short name. Each program builds a signal
   or a random experiment from the section and prints the number the section
   computes, with the same wording in both languages, so `out` is one text
   for both. MATLAB uses no toolbox; Python uses NumPy and Matplotlib only.
   A program that simulates draws from a seeded generator, and prints only
   what both languages agree on: an exact number, or whether the simulation
   lands within a stated tolerance of it.
   `title`, `what` and `try` are student text and go through md(); the code
   is plain text. Each section closes with a code page (`CODE_BANKS_M4`) that
   pages through its programs.
   verify/code_check.py runs every entry in both languages and compares what
   it prints with `out`.
   ========================================================================== */
const CODE_BANKS_M4 = {
  'm4-code-prob': ['prob-bayes', 'prob-gauss', 'prob-clt'],
  'm4-code-rp':   ['rp-mean', 'rp-acf', 'rp-half'],
  'm4-code-wss':  ['wss-disc', 'wss-ergodic', 'wss-sum'],
  'm4-code-psd':  ['psd-wk', 'psd-integ', 'psd-comb'],
  'm4-code-white':['gp-sum', 'white-lpf', 'white-thermal'],
  'm4-code-bp':   ['bp-rc', 'bp-iq', 'bp-slope']
};

const CODE_M4 = {

/* -------------------------------------------------------------- 4.1 ---- */
'prob-bayes': {
  title:'A binary channel',
  what:'Computes $P(Y=1)$, $P(X=1|Y=1)$ and the error probability of the worked example by total probability and Bayes\' rule. It then sends a million random bits through the channel and compares the error rate.',
  try:'Make the channel symmetric, with both flip probabilities $0.05$. Predict the error probability before you run it.',
  out:'P(Y=1) = 0.578\nP(X=1|Y=1) = 0.986\nP(error) = 0.038\nsimulated error rate within 0.001: true',
  m:`% Binary channel: total probability and Bayes' rule, then a simulation
p0 = 0.4; p1 = 0.6; e0 = 0.02; e1 = 0.05;   % P(X=0), P(X=1), P(Y=1|X=0), P(Y=0|X=1)
PY1 = p0*e0 + p1*(1 - e1);             % total probability
post = p1*(1 - e1)/PY1;                % Bayes' rule
Pe = p0*e0 + p1*e1;                    % the two paths that flip the bit
fprintf('P(Y=1) = %.3f\\n', PY1)
fprintf('P(X=1|Y=1) = %.3f\\n', post)
fprintf('P(error) = %.3f\\n', Pe)
rng(1); N = 1e6;                       % seed and number of bits
X = rand(N, 1) < p1;                   % source bits
F = rand(N, 1);                        % one uniform per bit decides its flip
flip = (X & F < e1) | (~X & F < e0);
ok = abs(mean(flip) - Pe) < 0.001;
fprintf('simulated error rate within 0.001: %s\\n', mat2str(ok))

bar([p0*(1-e0) p0*e0 p1*e1 p1*(1-e1)]), grid on
xlabel('path (0,0) (0,1) (1,0) (1,1)'), ylabel('P(X = x, Y = y)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Binary channel: total probability and Bayes' rule, then a simulation
p0, p1, e0, e1 = 0.4, 0.6, 0.02, 0.05  # P(X=0), P(X=1), P(Y=1|X=0), P(Y=0|X=1)
PY1 = p0*e0 + p1*(1 - e1)              # total probability
post = p1*(1 - e1)/PY1                 # Bayes' rule
Pe = p0*e0 + p1*e1                     # the two paths that flip the bit
print(f'P(Y=1) = {PY1:.3f}')
print(f'P(X=1|Y=1) = {post:.3f}')
print(f'P(error) = {Pe:.3f}')
rng = np.random.default_rng(1); N = 10**6   # seed and number of bits
X = rng.random(N) < p1                 # source bits
F = rng.random(N)                      # one uniform per bit decides its flip
flip = (X & (F < e1)) | (~X & (F < e0))
ok = abs(flip.mean() - Pe) < 0.001     # the estimate has a spread near 0.0002
print(f'simulated error rate within 0.001: {str(ok).lower()}')

plt.bar(range(4), [p0*(1-e0), p0*e0, p1*e1, p1*(1-e1)]); plt.grid(True)
plt.xlabel('path (0,0) (0,1) (1,0) (1,1)'); plt.ylabel('P(X = x, Y = y)')
plt.show()`},

'prob-gauss': {
  title:'Gaussian probabilities by integration',
  what:'Integrates the density of $X\\sim\\mathcal N(2,9)$ numerically over each event of the worked example. The areas are the values of $Q(2)$ and $1-2Q(1)$.',
  try:'Change the variance to $4$. Predict $P(X>8)$ as a value of $Q$ before you run it.',
  out:'P(X > 8) = 0.0228\nP(-1 < X < 5) = 0.6827\nP(|X - 2| > 6) = 0.0455',
  m:`% Gaussian probabilities as areas under the density, by the trapezoid rule
m = 2; s = 3;                          % X ~ N(2, 9): mean 2 V, sigma 3 V
f = @(x) exp(-(x - m).^2/(2*s^2))/sqrt(2*pi*s^2);
area = @(a, b) trapz(linspace(a, b, 20001), f(linspace(a, b, 20001)));
top = m + 12*s;                        % the density is negligible beyond 12 sigma
fprintf('P(X > 8) = %.4f\\n', area(8, top))
fprintf('P(-1 < X < 5) = %.4f\\n', area(-1, 5))
fprintf('P(|X - 2| > 6) = %.4f\\n', 2*area(8, top))

x = linspace(-8, 12, 801);
plot(x, f(x)), hold on, grid on
area_x = x(x > 8); fill([8 area_x 12], [0 f(area_x) 0], 'r')
xlabel('x (V)'), ylabel('f_X(x)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Gaussian probabilities as areas under the density, by the trapezoid rule
m, s = 2, 3                            # X ~ N(2, 9): mean 2 V, sigma 3 V
f = lambda x: np.exp(-(x - m)**2/(2*s**2))/np.sqrt(2*np.pi*s**2)
area = lambda a, b: np.trapezoid(f(np.linspace(a, b, 20001)), np.linspace(a, b, 20001))
top = m + 12*s                         # the density is negligible beyond 12 sigma
print(f'P(X > 8) = {area(8, top):.4f}')
print(f'P(-1 < X < 5) = {area(-1, 5):.4f}')
print(f'P(|X - 2| > 6) = {2*area(8, top):.4f}')

x = np.linspace(-8, 12, 801)
plt.plot(x, f(x)); plt.grid(True)
plt.fill_between(x[x > 8], f(x[x > 8]), color='r')
plt.xlabel('x (V)'); plt.ylabel('f_X(x)')
plt.show()`},

'prob-clt': {
  title:'The variance of an average',
  what:'Averages $n$ uniform variables on $[0,1]$, many times over, and compares the variance of the average with $\\sigma^2/n=1/(12n)$. The histogram for $n=12$ is already close to a Gaussian.',
  try:'Replace the uniforms by fair coin flips, $0$ or $1$. Predict the variance for $n=4$ before you run it.',
  out:'n =  1   theory 0.0833   simulation within 5 %: true\nn =  4   theory 0.0208   simulation within 5 %: true\nn = 12   theory 0.0069   simulation within 5 %: true',
  m:`% The average of n uniforms on [0, 1]: its variance falls as 1/(12 n)
rng(1); K = 200000;                    % seed and number of averages
for n = [1 4 12]
    Y = mean(rand(K, n), 2);           % K averages of n terms each
    v = 1/(12*n);                      % sigma^2/n
    ok = abs(var(Y) - v) < 0.05*v;
    fprintf('n = %2d   theory %.4f   simulation within 5 %%: %s\\n', n, v, mat2str(ok))
end

histogram(Y, 60, 'Normalization', 'pdf'), hold on, grid on
y = linspace(0, 1, 400);
plot(y, exp(-(y - 0.5).^2/(2*v))/sqrt(2*pi*v))
xlabel('y'), ylabel('f_Y(y)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# The average of n uniforms on [0, 1]: its variance falls as 1/(12 n)
rng = np.random.default_rng(1); K = 200000   # seed and number of averages
for n in [1, 4, 12]:
    Y = rng.random((K, n)).mean(axis=1)  # K averages of n terms each
    v = 1/(12*n)                         # sigma^2/n
    ok = abs(Y.var() - v) < 0.05*v
    print(f'n = {n:2d}   theory {v:.4f}   simulation within 5 %: {str(ok).lower()}')

plt.hist(Y, 60, density=True); plt.grid(True)
y = np.linspace(0, 1, 400)
plt.plot(y, np.exp(-(y - 0.5)**2/(2*v))/np.sqrt(2*np.pi*v))
plt.xlabel('y'); plt.ylabel('f_Y(y)')
plt.show()`},

/* -------------------------------------------------------------- 4.2 ---- */
'rp-mean': {
  title:'The mean of a random-phase sinusoid',
  what:'Draws $10^5$ sample functions of $3\\cos(2\\pi 60t+\\Theta)$ and averages them at $t=1/240$ s. It compares a phase on $[0,2\\pi)$ with a phase on $[0,\\pi)$.',
  try:'Move the time to $t=0$. Predict both means before you run it.',
  out:'exact mean, full range: 0\nexact mean, half range: -1.910\nboth estimates within 0.03: true',
  m:`% Ensemble mean of X(t) = 3cos(2 pi 60 t + Theta) at t = 1/240 s
t = 1/240; N = 1e5; rng(1);            % a quarter period; number of sample functions
Th1 = 2*pi*rand(N, 1);                 % phase uniform on [0, 2 pi)
Th2 = pi*rand(N, 1);                   % phase uniform on [0, pi)
m1 = mean(3*cos(2*pi*60*t + Th1));     % ensemble averages at time t
m2 = mean(3*cos(2*pi*60*t + Th2));
e2 = -6/pi*sin(2*pi*60*t);             % exact mean for the half range
fprintf('exact mean, full range: 0\\n')
fprintf('exact mean, half range: %.3f\\n', e2)
ok = abs(m1) < 0.03 && abs(m2 - e2) < 0.03;
fprintf('both estimates within 0.03: %s\\n', mat2str(ok))

histogram(3*cos(2*pi*60*t + Th2), 50), grid on
xlabel('x(t) for Theta on [0, pi)'), ylabel('count')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Ensemble mean of X(t) = 3cos(2 pi 60 t + Theta) at t = 1/240 s
t, N = 1/240, 10**5                    # a quarter period; number of sample functions
rng = np.random.default_rng(1)
Th1 = 2*np.pi*rng.random(N)            # phase uniform on [0, 2 pi)
Th2 = np.pi*rng.random(N)              # phase uniform on [0, pi)
m1 = np.mean(3*np.cos(2*np.pi*60*t + Th1))   # ensemble averages at time t
m2 = np.mean(3*np.cos(2*np.pi*60*t + Th2))
e2 = -6/np.pi*np.sin(2*np.pi*60*t)     # exact mean for the half range
print('exact mean, full range: 0')
print(f'exact mean, half range: {e2:.3f}')
ok = abs(m1) < 0.03 and abs(m2 - e2) < 0.03
print(f'both estimates within 0.03: {str(ok).lower()}')

plt.hist(3*np.cos(2*np.pi*60*t + Th2), 50); plt.grid(True)
plt.xlabel('x(t) for Theta on [0, pi)'); plt.ylabel('count')
plt.show()`},

'rp-acf': {
  title:'The autocorrelation of a random amplitude and phase',
  what:'Draws $2\\times10^5$ pairs $(A,\\Theta)$ and averages $X(t_1)X(t_2)$ at two times $2$ ms apart. The exact value is $\\tfrac23\\cos(100\\pi\\tau)$.',
  try:'Make $A$ uniform on $[0,1]$. Predict the new $E[X^2]$ before you run it.',
  out:'R_X(2 ms) = 0.539\nE[X^2] = 0.667\nsimulation within 0.01: true',
  m:`% Autocorrelation of X(t) = A cos(2 pi 50 t + Theta) at tau = 2 ms
N = 2e5; rng(2);                       % number of sample functions
A = 2*rand(N, 1);                      % amplitude uniform on [0, 2]
Th = 2*pi*rand(N, 1);                  % phase uniform on [0, 2 pi)
t1 = 0.013; t2 = 0.011;                % two times 2 ms apart
X1 = A.*cos(2*pi*50*t1 + Th); X2 = A.*cos(2*pi*50*t2 + Th);
R = (2/3)*cos(2*pi*50*(t1 - t2));      % exact: E[A^2]/2 cos(100 pi tau)
fprintf('R_X(2 ms) = %.3f\\n', R)
fprintf('E[X^2] = %.3f\\n', 2/3)
ok = abs(mean(X1.*X2) - R) < 0.01 && abs(mean(X1.^2) - 2/3) < 0.01;
fprintf('simulation within 0.01: %s\\n', mat2str(ok))

tau = linspace(-0.02, 0.02, 400);
plot(tau*1e3, (2/3)*cos(100*pi*tau)), grid on
xlabel('tau (ms)'), ylabel('R_X(tau)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Autocorrelation of X(t) = A cos(2 pi 50 t + Theta) at tau = 2 ms
N = 2*10**5; rng = np.random.default_rng(2)  # number of sample functions
A = 2*rng.random(N)                    # amplitude uniform on [0, 2]
Th = 2*np.pi*rng.random(N)             # phase uniform on [0, 2 pi)
t1, t2 = 0.013, 0.011                  # two times 2 ms apart
X1 = A*np.cos(2*np.pi*50*t1 + Th); X2 = A*np.cos(2*np.pi*50*t2 + Th)
R = (2/3)*np.cos(2*np.pi*50*(t1 - t2)) # exact: E[A^2]/2 cos(100 pi tau)
print(f'R_X(2 ms) = {R:.3f}')
print(f'E[X^2] = {2/3:.3f}')
ok = abs(np.mean(X1*X2) - R) < 0.01 and abs(np.mean(X1**2) - 2/3) < 0.01
print(f'simulation within 0.01: {str(ok).lower()}')

tau = np.linspace(-0.02, 0.02, 400)
plt.plot(tau*1e3, (2/3)*np.cos(100*np.pi*tau)); plt.grid(True)
plt.xlabel('tau (ms)'); plt.ylabel('R_X(tau)')
plt.show()`},

'rp-half': {
  title:'A mean that changes with time',
  what:'With $\\Theta$ uniform on $[0,\\pi)$ the mean of $3\\cos(2\\pi 60t+\\Theta)$ is $-\\tfrac6\\pi\\sin(2\\pi 60t)$. The program estimates it at four times and prints the exact values.',
  try:'Make the phase uniform on $[0,2\\pi)$. Predict the four means before you run it.',
  out:'t = 1 ms: m_X(t) = -0.703\nt = 2 ms: m_X(t) = -1.307\nt = 4 ms: m_X(t) = -1.906\nt = 6 ms: m_X(t) = -1.472\nsimulation within 0.03 at every t: true',
  m:`% Mean of 3cos(2 pi 60 t + Theta), Theta uniform on [0, pi), at four times
N = 1e5; rng(3); Th = pi*rand(N, 1);   % one phase per sample function
tms = [1 2 4 6]; ok = true;            % times in milliseconds
for k = 1:4
  t = tms(k)*1e-3;
  m = -6/pi*sin(2*pi*60*t);            % exact mean at t
  ok = ok && abs(mean(3*cos(2*pi*60*t + Th)) - m) < 0.03;
  fprintf('t = %d ms: m_X(t) = %.3f\\n', tms(k), m)
end
fprintf('simulation within 0.03 at every t: %s\\n', mat2str(ok))

tt = linspace(0, 1/60, 300);
plot(tt*1e3, -6/pi*sin(2*pi*60*tt)), grid on
xlabel('t (ms)'), ylabel('m_X(t)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Mean of 3cos(2 pi 60 t + Theta), Theta uniform on [0, pi), at four times
rng = np.random.default_rng(3); Th = np.pi*rng.random(10**5)  # one phase per sample function
ok = True
for tms in [1, 2, 4, 6]:               # times in milliseconds
    t = tms*1e-3
    m = -6/np.pi*np.sin(2*np.pi*60*t)  # exact mean at t
    ok = ok and abs(np.mean(3*np.cos(2*np.pi*60*t + Th)) - m) < 0.03
    print(f't = {tms} ms: m_X(t) = {m:.3f}')
print(f'simulation within 0.03 at every t: {str(ok).lower()}')

tt = np.linspace(0, 1/60, 300)
plt.plot(tt*1e3, -6/np.pi*np.sin(2*np.pi*60*tt)); plt.grid(True)
plt.xlabel('t (ms)'); plt.ylabel('m_X(t)')
plt.show()`},

/* -------------------------------------------------------------- 4.3 ---- */
'wss-disc': {
  title:'A test for wide-sense stationarity',
  what:'Computes $R_X(t_1,t_1-\\tau)$ of $2\\cos(20\\pi t+\\Theta)$ exactly, by averaging over the phases, at three times $t_1$ with $\\tau=10$ ms. Four phases give one value, two phases do not.',
  try:'Use the three phases $0,\\tfrac{2\\pi}3,\\tfrac{4\\pi}3$. Predict whether the three values agree before you run it.',
  out:'four phases: R(t1, t1 - 10 ms) = 1.618 1.618 1.618\ntwo phases: R(t1, t1 - 10 ms) = 3.236 1.000 -0.382',
  m:`% R_X(t1, t1 - tau) of 2cos(20 pi t + Theta) by averaging over the phases
X = @(t, th) 2*cos(20*pi*t + th);      % one sample function per phase
tau = 0.01; t1 = [0 0.02 0.03];        % lag and three times, in seconds
th4 = [0 pi/2 pi 3*pi/2]; th2 = [0 pi];
R4 = zeros(1, 3); R2 = zeros(1, 3);
for k = 1:3
  R4(k) = mean(X(t1(k), th4).*X(t1(k) - tau, th4));   % equally likely phases
  R2(k) = mean(X(t1(k), th2).*X(t1(k) - tau, th2));
end
fprintf('four phases: R(t1, t1 - 10 ms) = %.3f %.3f %.3f\\n', R4)
fprintf('two phases: R(t1, t1 - 10 ms) = %.3f %.3f %.3f\\n', R2)

plot(t1*1e3, R4, 'o-', t1*1e3, R2, 's-'), grid on
xlabel('t_1 (ms)'), ylabel('R_X(t_1, t_1 - 10 ms)'), legend('four phases', 'two phases')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# R_X(t1, t1 - tau) of 2cos(20 pi t + Theta) by averaging over the phases
X = lambda t, th: 2*np.cos(20*np.pi*t + th)   # one sample function per phase
tau, t1 = 0.01, np.array([0, 0.02, 0.03])     # lag and three times, in seconds
th4 = np.array([0, np.pi/2, np.pi, 3*np.pi/2]); th2 = np.array([0, np.pi])
R4 = [np.mean(X(t, th4)*X(t - tau, th4)) for t in t1]   # equally likely phases
R2 = [np.mean(X(t, th2)*X(t - tau, th2)) for t in t1]
print('four phases: R(t1, t1 - 10 ms) = ' + ' '.join(f'{r:.3f}' for r in R4))
print('two phases: R(t1, t1 - 10 ms) = ' + ' '.join(f'{r:.3f}' for r in R2))

plt.plot(t1*1e3, R4, 'o-', t1*1e3, R2, 's-'); plt.grid(True)
plt.xlabel('t_1 (ms)'); plt.ylabel('R_X(t_1, t_1 - 10 ms)')
plt.legend(['four phases', 'two phases'])
plt.show()`},

'wss-ergodic': {
  title:'A time average against an ensemble mean',
  what:'Averages one sample function of $\\cos(2\\pi t+\\Theta)$ and one of the random level $X(t)=A$ over $100$ s. It compares each with the ensemble mean.',
  try:'Change the drawn level from $0.4$ to $1.7$. Predict the time average before you run it.',
  out:'random phase: time average within 0.001 of m_X = 0: true\nrandom level: time average = 0.400, m_X = 1.000\nensemble mean of the levels within 0.01 of 1: true',
  m:`% Time average of one sample function against the ensemble mean
t = 0:0.001:100;                       % a 100 s record
x1 = cos(2*pi*t + 1.2);                % random phase, drawn value 1.2 rad
x2 = 0.4*ones(size(t));                % random level A on [0, 2], drawn value 0.4
ok1 = abs(mean(x1)) < 0.001;           % m_X = 0 for the random phase
fprintf('random phase: time average within 0.001 of m_X = 0: %s\\n', mat2str(ok1))
fprintf('random level: time average = %.3f, m_X = %.3f\\n', mean(x2), 1)
rng(5); A = 2*rand(1e5, 1);            % the ensemble of levels
ok2 = abs(mean(A) - 1) < 0.01;
fprintf('ensemble mean of the levels within 0.01 of 1: %s\\n', mat2str(ok2))

plot(t(1:5000), x1(1:5000), t(1:5000), x2(1:5000)), grid on
xlabel('t (s)'), ylabel('x(t)'), legend('random phase', 'random level')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Time average of one sample function against the ensemble mean
t = np.arange(0, 100.0005, 0.001)      # a 100 s record
x1 = np.cos(2*np.pi*t + 1.2)           # random phase, drawn value 1.2 rad
x2 = 0.4*np.ones_like(t)               # random level A on [0, 2], drawn value 0.4
ok1 = abs(x1.mean()) < 0.001           # m_X = 0 for the random phase
print(f'random phase: time average within 0.001 of m_X = 0: {str(ok1).lower()}')
print(f'random level: time average = {x2.mean():.3f}, m_X = {1:.3f}')
A = 2*np.random.default_rng(5).random(10**5)   # the ensemble of levels
ok2 = abs(A.mean() - 1) < 0.01
print(f'ensemble mean of the levels within 0.01 of 1: {str(ok2).lower()}')

plt.plot(t[:5000], x1[:5000], t[:5000], x2[:5000]); plt.grid(True)
plt.xlabel('t (s)'); plt.ylabel('x(t)'); plt.legend(['random phase', 'random level'])
plt.show()`},

'wss-sum': {
  title:'The power of a sum with cross terms',
  what:'Adds $X(t)=\\cos(2\\pi t+\\Theta)$ to its copy delayed by $0.1$ s. The exact power $2R_X(0)+R_X(0.1)+R_X(-0.1)$ is set against a simulation and against the sum without cross terms.',
  try:'Make the delay $0.25$ s. Predict the power of the sum before you run it.',
  out:'R_Z(0) = 1.809\nwithout the cross terms: 1.000\nsimulation within 0.01: true',
  m:`% Z(t) = X(t) + X(t - d), X(t) = cos(2 pi t + Theta): power with cross terms
d = 0.1; RX = @(tau) 0.5*cos(2*pi*tau); % delay and R_X(tau)
RZ0 = 2*RX(0) + RX(d) + RX(-d);        % R_X + R_Y + R_XY + R_YX at tau = 0
fprintf('R_Z(0) = %.3f\\n', RZ0)
fprintf('without the cross terms: %.3f\\n', 2*RX(0))
rng(6); Th = 2*pi*rand(4e5, 1);        % one phase per sample function
t = 0.37;                              % any time: the process is WSS
Z = cos(2*pi*t + Th) + cos(2*pi*(t - d) + Th);
ok = abs(mean(Z.^2) - RZ0) < 0.01;
fprintf('simulation within 0.01: %s\\n', mat2str(ok))

tau = linspace(-1, 1, 400);
plot(tau, 2*RX(tau) + RX(tau + d) + RX(tau - d), tau, 2*RX(tau), '--'), grid on
xlabel('tau (s)'), ylabel('R_Z(tau)'), legend('with cross terms', 'without')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Z(t) = X(t) + X(t - d), X(t) = cos(2 pi t + Theta): power with cross terms
d = 0.1; RX = lambda tau: 0.5*np.cos(2*np.pi*tau)   # delay and R_X(tau)
RZ0 = 2*RX(0) + RX(d) + RX(-d)         # R_X + R_Y + R_XY + R_YX at tau = 0
print(f'R_Z(0) = {RZ0:.3f}')
print(f'without the cross terms: {2*RX(0):.3f}')
Th = 2*np.pi*np.random.default_rng(6).random(4*10**5)  # one phase per sample function
t = 0.37                               # any time: the process is WSS
Z = np.cos(2*np.pi*t + Th) + np.cos(2*np.pi*(t - d) + Th)
ok = abs(np.mean(Z**2) - RZ0) < 0.01
print(f'simulation within 0.01: {str(ok).lower()}')

tau = np.linspace(-1, 1, 400)
plt.plot(tau, 2*RX(tau) + RX(tau + d) + RX(tau - d), tau, 2*RX(tau), '--'); plt.grid(True)
plt.xlabel('tau (s)'); plt.ylabel('R_Z(tau)'); plt.legend(['with cross terms', 'without'])
plt.show()`},

/* -------------------------------------------------------------- 4.4 ---- */
'psd-wk': {
  title:'From autocorrelation to power spectrum',
  what:'Transforms $R_X(\\tau)=4e^{-2|\\tau|}$ numerically and compares it with the exact $S_X(f)=16/(4+4\\pi^2f^2)$. The area under $S_X$ is then the power $R_X(0)=4$.',
  try:'Change $R_X$ to $4e^{-|\\tau|}$. Predict the new $S_X(0)$ before you run it.',
  out:'S_X(0) = 4.000\nS_X(0.5) = 1.154\nnumerical transform within 0.001: true\npower from the spectrum within 0.01 of 4: true',
  m:`% Power spectrum of R_X(tau) = 4 exp(-2|tau|) by a numerical Fourier transform
dt = 1e-3; tau = -20:dt:20;            % lag grid, in seconds
R = 4*exp(-2*abs(tau));
S = @(f) 16./(4 + 4*pi^2*f.^2);        % the exact transform
f0 = [0 0.5]; Sn = zeros(1, 2);
for k = 1:2, Sn(k) = sum(R.*cos(2*pi*f0(k)*tau))*dt; end  % R is even: a cosine transform
fprintf('S_X(0) = %.3f\\n', S(0))
fprintf('S_X(0.5) = %.3f\\n', S(0.5))
fprintf('numerical transform within 0.001: %s\\n', mat2str(all(abs(Sn - S(f0)) < 0.001)))
f = -200:1e-3:200;                     % frequency grid, in hertz
ok = abs(sum(S(f))*1e-3 - 4) < 0.01;   % area under S_X is R_X(0)
fprintf('power from the spectrum within 0.01 of 4: %s\\n', mat2str(ok))

plot(f, S(f)), xlim([-2 2]), grid on
xlabel('f (Hz)'), ylabel('S_X(f)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Power spectrum of R_X(tau) = 4 exp(-2|tau|) by a numerical Fourier transform
dt = 1e-3; tau = np.arange(-20, 20 + dt/2, dt)   # lag grid, in seconds
R = 4*np.exp(-2*np.abs(tau))
S = lambda f: 16/(4 + 4*np.pi**2*f**2) # the exact transform
f0 = np.array([0, 0.5])
Sn = np.array([np.sum(R*np.cos(2*np.pi*fk*tau))*dt for fk in f0])  # R is even: a cosine transform
print(f'S_X(0) = {S(0):.3f}')
print(f'S_X(0.5) = {S(0.5):.3f}')
print(f'numerical transform within 0.001: {str(bool(np.all(abs(Sn - S(f0)) < 0.001))).lower()}')
f = np.arange(-200, 200 + 5e-4, 1e-3) # frequency grid, in hertz
ok = abs(np.sum(S(f))*1e-3 - 4) < 0.01 # area under S_X is R_X(0)
print(f'power from the spectrum within 0.01 of 4: {str(ok).lower()}')

plt.plot(f, S(f)); plt.xlim(-2, 2); plt.grid(True)
plt.xlabel('f (Hz)'); plt.ylabel('S_X(f)')
plt.show()`},

'psd-integ': {
  title:'The output power of a moving average',
  what:'Finds $E[Y^2]$ for the worked example twice: as the area under $4T\\,\\mathrm{sinc}^4(fT)$, and as $\\frac1T\\int(1-|\\tau|/T)R_X(\\tau)\\,d\\tau$. Here $\\mathrm{sinc}(x)=\\sin(\\pi x)/(\\pi x)$.',
  try:'Average over $2T$ in place of $T$. Predict whether $E[Y^2]$ grows or falls before you run it.',
  out:'E[Y^2] from the spectrum = 2.667\nE[Y^2] from the time domain = 2.667',
  m:`% Output power of the moving average over T of a process with R_X = 4 tri(tau/T)
T = 1e-3;                              % averaging time and correlation half-width
sincf = @(x) (x == 0) + sin(pi*x)./(pi*x + (x == 0));   % sin(pi x)/(pi x)
df = 1;  f = -50e3:df:50e3;            % frequency grid, in hertz
SY = 4*T*sincf(f*T).^4;                % S_Y = S_X |H|^2
fprintf('E[Y^2] from the spectrum = %.3f\\n', sum(SY)*df)
dt = 1e-7; tau = -T:dt:T;              % lag grid over the triangle
RX = 4*(1 - abs(tau)/T);
EY2 = sum((1 - abs(tau)/T).*RX)*dt/T;  % (1/T) int (1 - |tau|/T) R_X(tau) dtau
fprintf('E[Y^2] from the time domain = %.3f\\n', EY2)

plot(f/1e3, SY*1e3), xlim([-3 3]), grid on
xlabel('f (kHz)'), ylabel('S_Y(f) (V^2/kHz)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Output power of the moving average over T of a process with R_X = 4 tri(tau/T)
T = 1e-3                               # averaging time and correlation half-width
df = 1.0; f = np.arange(-50e3, 50e3 + df/2, df)   # frequency grid, in hertz
SY = 4*T*np.sinc(f*T)**4               # S_Y = S_X |H|^2; np.sinc is sin(pi x)/(pi x)
print(f'E[Y^2] from the spectrum = {np.sum(SY)*df:.3f}')
dt = 1e-7; tau = np.arange(-T, T + dt/2, dt)      # lag grid over the triangle
RX = 4*(1 - np.abs(tau)/T)
EY2 = np.sum((1 - np.abs(tau)/T)*RX)*dt/T   # (1/T) int (1 - |tau|/T) R_X(tau) dtau
print(f'E[Y^2] from the time domain = {EY2:.3f}')

plt.plot(f/1e3, SY*1e3); plt.xlim(-3, 3); plt.grid(True)
plt.xlabel('f (kHz)'); plt.ylabel('S_Y(f) (V^2/kHz)')
plt.show()`},

'psd-comb': {
  title:'Adding a delayed copy',
  what:'$Z(t)=X(t)+X(t-T)$ with $S_X$ flat over $|f|<W$ and power $1$. The program integrates $S_Z=2S_X(1+\\cos 2\\pi fT)$ and compares it with $2R_X(0)+2R_X(T)$.',
  try:'Make $T=0.5$ ms. Predict the power of $Z$ before you run it.',
  out:'P_Z from the spectrum = 3.273\nP_Z from 2R_X(0) + 2R_X(T) = 3.273',
  m:`% Power of Z(t) = X(t) + X(t - T), with S_X flat over |f| < W
W = 1e3; T = 0.25e-3;                  % bandwidth and delay
df = 0.01; f = -W:df:W;                % frequency grid inside the band
SZ = 2*(1/(2*W))*(1 + cos(2*pi*f*T));  % S_Z = 2 S_X (1 + cos 2 pi f T)
fprintf('P_Z from the spectrum = %.3f\\n', sum(SZ)*df)
RX = @(tau) sin(2*pi*W*tau)./(2*pi*W*tau);  % R_X(tau) = sinc(2 W tau), tau ~= 0
fprintf('P_Z from 2R_X(0) + 2R_X(T) = %.3f\\n', 2 + 2*RX(T))

plot(f/1e3, SZ*1e3), grid on
xlabel('f (kHz)'), ylabel('S_Z(f) (per kHz)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Power of Z(t) = X(t) + X(t - T), with S_X flat over |f| < W
W, T = 1e3, 0.25e-3                    # bandwidth and delay
df = 0.01; f = np.arange(-W, W + df/2, df)   # frequency grid inside the band
SZ = 2*(1/(2*W))*(1 + np.cos(2*np.pi*f*T))   # S_Z = 2 S_X (1 + cos 2 pi f T)
print(f'P_Z from the spectrum = {np.sum(SZ)*df:.3f}')
RX = lambda tau: np.sinc(2*W*tau)      # R_X(tau) = sinc(2 W tau), sin(pi x)/(pi x)
print(f'P_Z from 2R_X(0) + 2R_X(T) = {2 + 2*RX(T):.3f}')

plt.plot(f/1e3, SZ*1e3); plt.grid(True)
plt.xlabel('f (kHz)'); plt.ylabel('S_Z(f) (per kHz)')
plt.show()`},

/* -------------------------------------------------------------- 4.5 ---- */
'gp-sum': {
  title:'Two samples of a Gaussian process',
  what:'Draws $10^6$ pairs $X(0),X(0.5)$ with means $1$, variances $4$ and covariance $4e^{-1}$. It compares the tail of their sum above $8$ with $Q\\bigl(6/\\sqrt{10.94}\\bigr)$, where $Q$ is the Gaussian tail integral.',
  try:'Set the covariance to $0$. Predict the new $P(Y>8)$ before you run it.',
  out:'VAR(Y) = 10.943\nP(Y > 8) = 0.0349\nsimulation within 0.002: true',
  m:`% Y = X(0) + X(0.5) for a Gaussian process with m = 1 and C_X(tau) = 4 exp(-2|tau|)
c = 4*exp(-1);                         % covariance of the two samples
v = 4 + 4 + 2*c;                       % VAR(Y)
t = linspace(6/sqrt(v), 6/sqrt(v) + 12, 2e5);   % Q(x) as the integral of the tail
Qx = trapz(t, exp(-t.^2/2))/sqrt(2*pi);
fprintf('VAR(Y) = %.3f\\n', v)
fprintf('P(Y > 8) = %.4f\\n', Qx)
rng(7); N = 1e6; Z = randn(N, 2);      % two independent N(0, 1) columns
r = c/4;                               % correlation coefficient
X0 = 1 + 2*Z(:, 1);
X5 = 1 + 2*(r*Z(:, 1) + sqrt(1 - r^2)*Z(:, 2));
ok = abs(mean(X0 + X5 > 8) - Qx) < 0.002;
fprintf('simulation within 0.002: %s\\n', mat2str(ok))

histogram(X0 + X5, 100, 'Normalization', 'pdf'), grid on
xlabel('y'), ylabel('f_Y(y)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Y = X(0) + X(0.5) for a Gaussian process with m = 1 and C_X(tau) = 4 exp(-2|tau|)
c = 4*np.exp(-1)                       # covariance of the two samples
v = 4 + 4 + 2*c                        # VAR(Y)
t = np.linspace(6/np.sqrt(v), 6/np.sqrt(v) + 12, 200000)   # Q(x) as the integral of the tail
Qx = np.sum((np.exp(-t[1:]**2/2) + np.exp(-t[:-1]**2/2))/2*np.diff(t))/np.sqrt(2*np.pi)
print(f'VAR(Y) = {v:.3f}')
print(f'P(Y > 8) = {Qx:.4f}')
Z = np.random.default_rng(7).standard_normal((10**6, 2))   # two independent N(0, 1) columns
r = c/4                                # correlation coefficient
X0 = 1 + 2*Z[:, 0]
X5 = 1 + 2*(r*Z[:, 0] + np.sqrt(1 - r**2)*Z[:, 1])
ok = abs(np.mean(X0 + X5 > 8) - Qx) < 0.002
print(f'simulation within 0.002: {str(ok).lower()}')

plt.hist(X0 + X5, 100, density=True); plt.grid(True)
plt.xlabel('y'); plt.ylabel('f_Y(y)')
plt.show()`},

'white-lpf': {
  title:'White noise through a lowpass filter',
  what:'Makes $2^{20}$ samples of white Gaussian noise of density $N_0/2=10^{-8}$ W/Hz at $100$ kHz. An ideal lowpass filter of $W=5$ kHz, applied through the FFT, leaves power $N_0W$.',
  try:'Halve $W$. Predict the new output power before you run it.',
  out:'N0 W = 1.000e-04 W\nmeasured power within 3 %: true',
  m:`% White Gaussian noise of density N0/2 through an ideal lowpass filter of bandwidth W
N0h = 1e-8; W = 5e3; fs = 1e5; N = 2^20;   % N0/2, bandwidth, sample rate, samples
rng(8); n = sqrt(N0h*fs)*randn(N, 1);  % white over |f| < fs/2 with density N0/2
f = (0:N-1)'*fs/N; f(f >= fs/2) = f(f >= fs/2) - fs;   % frequency of each FFT bin
y = real(ifft(fft(n).*(abs(f) < W)));  % keep |f| < W
fprintf('N0 W = %.3e W\\n', 2*N0h*W)
ok = abs(mean(y.^2)/(2*N0h*W) - 1) < 0.03;
fprintf('measured power within 3 %%: %s\\n', mat2str(ok))

t = (0:999)/fs;
plot(t*1e3, y(1:1000)*1e3), grid on
xlabel('t (ms)'), ylabel('y(t) (mV)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# White Gaussian noise of density N0/2 through an ideal lowpass filter of bandwidth W
N0h, W, fs, N = 1e-8, 5e3, 1e5, 2**20  # N0/2, bandwidth, sample rate, samples
n = np.sqrt(N0h*fs)*np.random.default_rng(8).standard_normal(N)  # density N0/2 over |f| < fs/2
f = np.fft.fftfreq(N, 1/fs)            # frequency of each FFT bin
y = np.real(np.fft.ifft(np.fft.fft(n)*(np.abs(f) < W)))   # keep |f| < W
print(f'N0 W = {2*N0h*W:.3e} W')
ok = abs(np.mean(y**2)/(2*N0h*W) - 1) < 0.03
print(f'measured power within 3 %: {str(ok).lower()}')

t = np.arange(1000)/fs
plt.plot(t*1e3, y[:1000]*1e3); plt.grid(True)
plt.xlabel('t (ms)'); plt.ylabel('y(t) (mV)')
plt.show()`},

'white-thermal': {
  title:'Where thermal noise stops being white',
  what:'Computes $N_0=kT$ at $290$ K, then finds by bisection the frequency where the thermal spectrum $hf/(2(e^{hf/kT}-1))$ falls to $90\\,\\%$ of $kT/2$ at $300$ K.',
  try:'Cool the resistor to $4$ K. Predict whether the frequency rises or falls before you run it.',
  out:'N0 = kT at 290 K = 4.00e-21 W/Hz\n90 % frequency at 300 K = 1.29e+12 Hz',
  m:`% Thermal noise: N0 = kT, and the frequency where S_n(f) falls to 90 % of kT/2
k = 1.380649e-23; h = 6.62607015e-34;  % Boltzmann and Planck constants
fprintf('N0 = kT at 290 K = %.2e W/Hz\\n', k*290)
T = 300; g = @(x) x./(exp(x) - 1);     % S_n/(kT/2) as a function of x = hf/kT
lo = 1e-6; hi = 5;                     % g falls from 1 towards 0 on this interval
for it = 1:60                          % bisection for g(x) = 0.9
  mid = (lo + hi)/2;
  if g(mid) > 0.9, lo = mid; else, hi = mid; end
end
fprintf('90 %% frequency at 300 K = %.2e Hz\\n', lo*k*T/h)

f = logspace(9, 14, 400);
semilogx(f, g(h*f/(k*T))), grid on
xlabel('f (Hz)'), ylabel('S_n(f)/(kT/2)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Thermal noise: N0 = kT, and the frequency where S_n(f) falls to 90 % of kT/2
k, h = 1.380649e-23, 6.62607015e-34    # Boltzmann and Planck constants
print(f'N0 = kT at 290 K = {k*290:.2e} W/Hz')
T = 300; g = lambda x: x/np.expm1(x)   # S_n/(kT/2) as a function of x = hf/kT
lo, hi = 1e-6, 5.0                     # g falls from 1 towards 0 on this interval
for it in range(60):                   # bisection for g(x) = 0.9
    mid = (lo + hi)/2
    lo, hi = (mid, hi) if g(mid) > 0.9 else (lo, mid)
print(f'90 % frequency at 300 K = {lo*k*T/h:.2e} Hz')

f = np.logspace(9, 14, 400)
plt.semilogx(f, g(h*f/(k*T))); plt.grid(True)
plt.xlabel('f (Hz)'); plt.ylabel('S_n(f)/(kT/2)')
plt.show()`},

/* -------------------------------------------------------------- 4.6 ---- */
'bp-rc': {
  title:'The noise bandwidth of an RC filter',
  what:'Integrates $|H(f)|^2=1/(1+(2\\pi fRC)^2)$ for $RC=0.1$ ms and divides by $2$. It compares $B_{neq}$ with $1/(4RC)$ and with the $3$ dB bandwidth, then finds $P_Y=N_0B_{neq}$.',
  try:'Double $C$. Predict $B_{neq}$ and $P_Y$ before you run it.',
  out:'B_neq = 2500 Hz\n1/(4RC) = 2500 Hz\nf_3dB = 1592 Hz\nP_Y = 5.00e-06 W',
  m:`% Equivalent noise bandwidth of an RC lowpass, and the output noise power
R = 1e3; C = 0.1e-6; RC = R*C;          % resistance, capacitance, time constant
N0h = 1e-9;                             % N0/2 in W/Hz
df = 10; f = -1e7:df:1e7;               % frequency grid, in hertz
H2 = 1./(1 + (2*pi*f*RC).^2);           % |H(f)|^2, peak 1 at f = 0
Bneq = sum(H2)*df/2;                    % area over 2 H_max^2
fprintf('B_neq = %.0f Hz\\n', Bneq)
fprintf('1/(4RC) = %.0f Hz\\n', 1/(4*RC))
fprintf('f_3dB = %.0f Hz\\n', 1/(2*pi*RC))
fprintf('P_Y = %.2e W\\n', 2*N0h*Bneq)  % N0 B_neq H_max^2

plot(f/1e3, H2), xlim([-8 8]), grid on
xlabel('f (kHz)'), ylabel('|H(f)|^2')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Equivalent noise bandwidth of an RC lowpass, and the output noise power
R, C = 1e3, 0.1e-6; RC = R*C            # resistance, capacitance, time constant
N0h = 1e-9                              # N0/2 in W/Hz
df = 10.0; f = np.arange(-1e7, 1e7 + df/2, df)   # frequency grid, in hertz
H2 = 1/(1 + (2*np.pi*f*RC)**2)          # |H(f)|^2, peak 1 at f = 0
Bneq = np.sum(H2)*df/2                  # area over 2 H_max^2
print(f'B_neq = {Bneq:.0f} Hz')
print(f'1/(4RC) = {1/(4*RC):.0f} Hz')
print(f'f_3dB = {1/(2*np.pi*RC):.0f} Hz')
print(f'P_Y = {2*N0h*Bneq:.2e} W')       # N0 B_neq H_max^2

plt.plot(f/1e3, H2); plt.xlim(-8, 8); plt.grid(True)
plt.xlabel('f (kHz)'); plt.ylabel('|H(f)|^2')
plt.show()`},

'bp-iq': {
  title:'In-phase and quadrature parts of bandpass noise',
  what:'Filters white noise to a band of $2W=10$ kHz about $f_c=40$ kHz, then mixes it with $2\\cos$ and $-2\\sin$ and lowpass filters. All three powers come out at $2N_0W$.',
  try:'Keep only the band from $f_c$ to $f_c+W$. Predict the three powers before you run it.',
  out:'P_n = 2N0W = 2.000e-04 W\nP_nI and P_nQ within 3 % of P_n: true',
  m:`% Bandpass noise and its in-phase and quadrature parts, by FFT filtering
N0h = 1e-8; fc = 40e3; W = 5e3; fs = 2e5; N = 2^20;
rng(9); w = sqrt(N0h*fs)*randn(N, 1);  % white noise, density N0/2
f = (0:N-1)'*fs/N; f(f >= fs/2) = f(f >= fs/2) - fs;   % frequency of each FFT bin
n = real(ifft(fft(w).*(abs(abs(f) - fc) < W)));       % band of width 2W about fc
t = (0:N-1)'/fs; lp = @(x) real(ifft(fft(x).*(abs(f) < W)));
nI = lp(2*n.*cos(2*pi*fc*t)); nQ = lp(-2*n.*sin(2*pi*fc*t));
Pn = 2*(2*N0h)*W;                      % two bands of width 2W and height N0/2
fprintf('P_n = 2N0W = %.3e W\\n', Pn)
ok = abs(mean(nI.^2)/Pn - 1) < 0.03 && abs(mean(nQ.^2)/Pn - 1) < 0.03;
fprintf('P_nI and P_nQ within 3 %% of P_n: %s\\n', mat2str(ok))

plot(t(1:400)*1e3, n(1:400), t(1:400)*1e3, sqrt(nI(1:400).^2 + nQ(1:400).^2)), grid on
xlabel('t (ms)'), ylabel('n(t) and envelope')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Bandpass noise and its in-phase and quadrature parts, by FFT filtering
N0h, fc, W, fs, N = 1e-8, 40e3, 5e3, 2e5, 2**20
w = np.sqrt(N0h*fs)*np.random.default_rng(9).standard_normal(N)   # white noise, density N0/2
f = np.fft.fftfreq(N, 1/fs)            # frequency of each FFT bin
n = np.real(np.fft.ifft(np.fft.fft(w)*(np.abs(np.abs(f) - fc) < W)))   # band of width 2W about fc
t = np.arange(N)/fs; lp = lambda x: np.real(np.fft.ifft(np.fft.fft(x)*(np.abs(f) < W)))
nI = lp(2*n*np.cos(2*np.pi*fc*t)); nQ = lp(-2*n*np.sin(2*np.pi*fc*t))
Pn = 2*(2*N0h)*W                       # two bands of width 2W and height N0/2
print(f'P_n = 2N0W = {Pn:.3e} W')
ok = abs(np.mean(nI**2)/Pn - 1) < 0.03 and abs(np.mean(nQ**2)/Pn - 1) < 0.03
print(f'P_nI and P_nQ within 3 % of P_n: {str(ok).lower()}')

plt.plot(t[:400]*1e3, n[:400], t[:400]*1e3, np.sqrt(nI[:400]**2 + nQ[:400]**2)); plt.grid(True)
plt.xlabel('t (ms)'); plt.ylabel('n(t) and envelope')
plt.show()`},

'bp-slope': {
  title:'Shift and add for a sloped spectrum',
  what:'Builds the sloped bandpass density of the worked example, shifts its two bands to zero frequency and adds them. The sum is flat at $N_0/2$, and both powers are $N_0W$.',
  try:'Make the density fall across the band in place of rising. Predict $S_{n_I}(0)$ before you run it.',
  out:'S_nI(-5, 0, 5 kHz) = 1.000e-08 1.000e-08 1.000e-08 W/Hz\nP_n = 2.000e-04 W\nP_nI = 2.000e-04 W',
  m:`% Shift and add: the in-phase spectrum of a sloped bandpass density
N0h = 1e-8; fc = 1e6; W = 1e4;         % N0/2, carrier, half-width
Sn = @(f) N0h*(abs(f) - fc + W)/(2*W).*(abs(abs(f) - fc) <= W);   % the ramp in each band
SnI = @(f) (Sn(f - fc) + Sn(f + fc)).*(abs(f) < W);              % shift and add
fprintf('S_nI(-5, 0, 5 kHz) = %.3e %.3e %.3e W/Hz\\n', SnI([-5e3 0 5e3]))
df = 0.1; fb = fc - W:df:fc + W;       % one band, positive frequencies
fprintf('P_n = %.3e W\\n', 2*sum(Sn(fb))*df)
fl = -W + df/2:df:W - df/2;            % the lowpass interval, midpoints
fprintf('P_nI = %.3e W\\n', sum(SnI(fl))*df)

f = linspace(-2*W, 2*W, 800);
plot(f/1e3, Sn(f + fc), '--', f/1e3, Sn(f - fc), '--', f/1e3, SnI(f)), grid on
xlabel('f (kHz)'), ylabel('S (W/Hz)')`,
  py:`import numpy as np
import matplotlib.pyplot as plt

# Shift and add: the in-phase spectrum of a sloped bandpass density
N0h, fc, W = 1e-8, 1e6, 1e4            # N0/2, carrier, half-width
Sn = lambda f: N0h*(np.abs(f) - fc + W)/(2*W)*(np.abs(np.abs(f) - fc) <= W)   # the ramp in each band
SnI = lambda f: (Sn(f - fc) + Sn(f + fc))*(np.abs(f) < W)                     # shift and add
print('S_nI(-5, 0, 5 kHz) = ' + ' '.join(f'{v:.3e}' for v in SnI(np.array([-5e3, 0, 5e3]))) + ' W/Hz')
df = 0.1; fb = np.arange(fc - W, fc + W + df/2, df)   # one band, positive frequencies
print(f'P_n = {2*np.sum(Sn(fb))*df:.3e} W')
fl = np.arange(-W + df/2, W, df)       # the lowpass interval, midpoints
print(f'P_nI = {np.sum(SnI(fl))*df:.3e} W')

f = np.linspace(-2*W, 2*W, 800)
plt.plot(f/1e3, Sn(f + fc), '--', f/1e3, Sn(f - fc), '--', f/1e3, SnI(f)); plt.grid(True)
plt.xlabel('f (kHz)'); plt.ylabel('S (W/Hz)')
plt.show()`}

};
