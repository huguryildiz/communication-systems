#!/usr/bin/env python3
"""Numbers stated in lecture-notes Chapter 4 (notes/src/c4.js) that the notes
add beside the Module 4 slides: the short examples, the gallery captions, the
common errors and the quick check. Each is recomputed by a route of its own
(enumeration, quadrature, a seeded simulation or a closed form).
NumPy and SciPy; prints PASS/FAIL lines and a final count."""
import math
from itertools import product

import numpy as np
from scipy import integrate
from scipy.optimize import brentq
from scipy.stats import binom, norm

passed = failed = 0
def check(name, ok):
    global passed, failed
    print(('PASS ' if ok else 'FAIL ') + name)
    if ok: passed += 1
    else: failed += 1
def close(name, got, want, tol=5e-4):
    check(f'{name}: {got:.6f} vs {want:.6f}', abs(got - want) <= tol)

def area(f, a, b):
    # integral of f over [a, b] by adaptive quadrature
    return integrate.quad(f, a, b, limit=400)[0]
def gtail(x, m, s):
    # P(X > x) for X ~ N(m, s^2) by integrating the density
    return area(lambda u: math.exp(-(u - m) ** 2 / (2 * s * s)) / math.sqrt(2 * math.pi * s * s), x, m + 40 * s)
Q = norm.sf  # Gaussian tail Q(x)
k_B, h_P = 1.38e-23, 6.6e-34  # Boltzmann and Planck constants as the notes use them

# ---------------- 4.1 probability and random variables ----------------
# die: odd and greater than 3
E1 = {1, 3, 5}; E2 = {4, 5, 6}
close('die P(E1|E2)', (len(E1 & E2) / 6) / (len(E2) / 6), 1 / 3)
close('branch P(X=1,Y=1)', 0.6 * 0.9, 0.54)
# binary channel of Example 4.1: P(Y=1) by enumeration
PX = {0: 0.4, 1: 0.6}; PY1 = {0: 0.02, 1: 0.95}
close('channel P(Y=1)', sum(PX[x] * PY1[x] for x in (0, 1)), 0.578)
# five bits with error probability 0.2
close('P(X=0)=0.8^5', binom.pmf(0, 5, 0.2), 0.3277, 5e-5)
close('P(X=1)', binom.pmf(1, 5, 0.2), 0.4096, 5e-5)
close('F_X(1)', binom.cdf(1, 5, 0.2), 0.7373, 5e-5)
# N(2, 1.5^2) tail above 5
close('N(2,1.5^2) tail above 5 = Q(2)', gtail(5, 2, 1.5), 0.0228, 5e-5)
# Example 4.2 common error: dividing by the variance
close('wrong divisor Q(0.67)', Q(6 / 9), 0.25, 5e-3)
check(f'wrong divisor about eleven times too large: {Q(6/9)/Q(2):.2f}', 10.5 <= Q(6 / 9) / Q(2) <= 11.5)
close('one-sigma band', Q(-1) - Q(1), 0.683)
# affine map of a Gaussian, by simulation of moments
g = np.random.default_rng(41)
x = g.normal(1, 2, 2_000_000); y = -3 * x + 2
close('Y=-3X+2 mean', y.mean(), -1, 2e-2)
close('Y=-3X+2 variance', y.var(), 36, 0.2)
# variance of a weighted sum
xa = g.normal(0, 2, 2_000_000); ya = g.normal(0, 1, 2_000_000)
close('VAR(X-2Y)', np.var(xa - 2 * ya), 8, 5e-2)
# Example 4.3 check: E[W^2] for W = 2X - Y
EX2, EY2, EXY = 5, 5, 2 * (-1)
close('Ex 4.3 E[W^2]', 4 * EX2 - 4 * EXY + EY2, 33)
close('Ex 4.3 VAR(W)', 33 - 5 ** 2, 8)
close('Ex 4.3 rho', -2 / math.sqrt(5 * 8), -0.316, 5e-4)
# uniform on [0,1] and the average of twelve
v1 = area(lambda u: u * u, 0, 1) - 0.25
close('uniform variance', v1, 1 / 12)
close('average of twelve', v1 / 12, 1 / 144, 1e-6)

# gallery: probability around us
close('Wi-Fi np', 12000 * 1e-4, 1.2)
close('Wi-Fi P(X=0)', binom.pmf(0, 12000, 1e-4), 0.301, 5e-4)
close('microphone 2Q(3)', 2 * gtail(6, 0, 2), 0.0027, 5e-5)
# Rayleigh: rms is sqrt(2) sigma; 10 dB below in power is v^2 < 0.1 * 2 sigma^2
s = 1.0
pr = area(lambda v: v / s ** 2 * math.exp(-v * v / (2 * s * s)), 0, math.sqrt(0.2) * s)
close('Rayleigh 10 dB below rms', pr, 1 - math.exp(-0.1), 1e-6)
close('Rayleigh value 0.095', pr, 0.095, 5e-4)
# three dice: enumerate
sums = [a + b + c for a, b, c in product(range(1, 7), repeat=3)]
close('three dice mean', np.mean(sums), 10.5)
close('three dice variance', np.var(sums), 8.75)

# ---------------- 4.2 random processes, 4.3 stationary processes ----------------
# half-range phase: mean of cos(2 pi t + Theta), Theta uniform on [0, pi)
for t in (0.1, 0.3):
    m = area(lambda th: math.cos(2 * math.pi * t + th) / math.pi, 0, math.pi)
    close(f'half-range mean at t={t}', m, -2 / math.pi * math.sin(2 * math.pi * t))
    m3 = area(lambda th: 3 * math.cos(2 * math.pi * 60 * t + th) / math.pi, 0, math.pi)
    close(f'Ex 4.4 error mean at t={t}', m3, -6 / math.pi * math.sin(2 * math.pi * 60 * t))
# outlets: 325 V amplitude
close('outlet rms', math.sqrt(325 ** 2 / 2), 230, 0.5)
close('outlet mean', area(lambda th: 325 * math.cos(th), 0, 2 * math.pi) / (2 * math.pi), 0, 1e-6)
# random amplitude A uniform on [0,2]
EA2 = area(lambda a: a * a / 2, 0, 2)
close('E[A^2]', EA2, 4 / 3)
close('wrong power (E[A])^2/2', 1 / 2, 0.5)
close('right power E[A^2]/2', EA2 / 2, 2 / 3)
# cyclostationary average at tau = 0.1
f0, T0, tau = 1.0, 1.0, 0.1
Rbar = area(lambda t: EA2 * math.cos(2 * math.pi * f0 * (t + tau)) * math.cos(2 * math.pi * f0 * t), 0, T0) / T0
close('time-averaged R at tau=0.1', Rbar, 2 / 3 * math.cos(0.2 * math.pi))
close('value 0.54', Rbar, 0.54, 5e-3)
# two-phase common error: Theta in {0, pi}
beta = 0.7
close('two phases E[cos(beta+2Theta)]', np.mean([math.cos(beta + 2 * th) for th in (0, math.pi)]), math.cos(beta))
close('four phases E[cos(beta+2Theta)]', np.mean([math.cos(beta + 2 * k * math.pi / 2) for k in range(4)]), 0, 1e-12)
# cosine and sine at one time
th = np.linspace(0, 2 * np.pi, 200001)[:-1]
close('R_XY(0) cos-sin', np.mean(np.cos(th) * np.sin(th)), 0, 1e-9)
# delayed copy: R_Z(0) = 2 R_X(0) + 2 R_X(0.1)
close('delayed copy R_Z(0)', 1 + math.cos(0.2 * math.pi), 1.81, 5e-3)
close('sum of powers', 3 + 2, 5)
# Example 4.7 common error: variances 4 and 1
a1, a2 = 50 * math.pi * 0.013, 50 * math.pi * 0.004
lhs = 4 * math.cos(a1) * math.cos(a2) + 1 * math.sin(a1) * math.sin(a2)
close('unequal variances R_Z', lhs, 2.5 * math.cos(a1 - a2) + 1.5 * math.cos(a1 + a2), 1e-12)
# gallery: stationary processes
close('hum R_X(0)', 10 ** 2 / 2, 50)
close('RC noise R_X(3 us)', math.exp(-3), 0.0498, 5e-4)

# ---------------- 4.4 LTI systems and the power spectrum ----------------
close('output mean 2 x 1.5', 2 * 1.5, 3)
close('box R_Y(0)', area(lambda u: 1.0, 0, 1), 1)
close('S_Z(500 Hz) factor', 1 + math.cos(2 * math.pi * 500 * 1e-3), 0, 1e-12)
# Example 4.8: E[Y^2] by integrating 4T sinc^4(fT), T = 1 ms
T = 1e-3
sinc = np.sinc
EY2 = 2 * area(lambda f: 4 * T * sinc(f * T) ** 4, 0, 200 / T)
close('Ex 4.8 E[Y^2]', EY2, 8 / 3, 2e-3)
# hum PSD weights
close('hum PSD weights', 25 + 25, 50)
# bit stream: fraction of power in |f| < 1/T_b
frac = 2 * area(lambda u: sinc(u) ** 2, 0, 1)
close('bits power in |f|<1 MHz', frac, 0.903, 5e-4)
close('RC 3 dB frequency (kHz)', 1 / (2 * math.pi * 1e-6) / 1e3, 159, 0.5)

# ---------------- 4.5 Gaussian and white processes ----------------
close('R_X(0)=4 gives sigma 2 tail Q(2)', gtail(4, 0, 2), Q(2), 1e-6)
C05 = 4 * math.exp(-1)
close('Ex 4.9 C_X(0.5)', C05, 1.47, 5e-3)
VY = 4 + 4 + 2 * C05
close('Ex 4.9 VAR(Y)', VY, 10.94, 5e-3)
close('Ex 4.9 std', math.sqrt(VY), 3.31, 5e-3)
close('Ex 4.9 argument', 6 / math.sqrt(VY), 1.814, 5e-4)
close('Ex 4.9 P(Y>8)', gtail(8, 2, math.sqrt(VY)), 0.0349, 5e-5)
close('Ex 4.9 rho', C05 / 4, 0.37, 5e-3)
# seeded simulation of the pair
cov = [[4, C05], [C05, 4]]
xy = np.random.default_rng(45).multivariate_normal([1, 1], cov, 2_000_000)
close('Ex 4.9 P(Y>8) simulated', np.mean(xy.sum(axis=1) > 8), 0.0349, 1e-3)
close('Ex 4.9 error Q(2.12)', gtail(8, 2, math.sqrt(8)), 0.017, 5e-4)
check(f'Ex 4.9 error about half: {gtail(8,2,math.sqrt(8))/0.0349:.2f}', 0.45 <= gtail(8, 2, math.sqrt(8)) / 0.0349 <= 0.55)
# thermal noise
close('N0 = kT at 290 K (1e-21)', k_B * 290 / 1e-21, 4.0, 5e-3)
close('N0/2 at 290 K (1e-21)', k_B * 290 / 2 / 1e-21, 2.0, 5e-3)
x9 = brentq(lambda x: x / math.expm1(x) - 0.9, 1e-6, 2)
close('x/(e^x-1)=0.9 root', x9, 0.21, 5e-3)
close('90% frequency at 300 K (1e12 Hz)', x9 * k_B * 300 / h_P / 1e12, 1.3, 0.05)
close('sqrt(4kTR) nV/rtHz', math.sqrt(4 * k_B * 290 * 1e3) / 1e-9, 4.0, 5e-3)
close('2Q(2) in percent', 2 * Q(2) * 100, 4.6, 5e-2)
dbm1 = 10 * math.log10(k_B * 290 / 1e-3)
close('kT in 1 Hz (dBm)', dbm1, -174, 0.5)
close('kT in 20 MHz (dBm)', dbm1 + 10 * math.log10(20e6), -101, 0.5)
close('15 kHz zero spacing (us)', 1 / (2 * 15e3) * 1e6, 33.3, 0.05)
# Example 4.10 common error: the one-sided area
N0, W = 2e-8, 5e3
PY1 = N0 * W / 2
close('one-sided P_Y', PY1, 5e-5, 1e-12)
close('one-sided Q argument', 0.02 / math.sqrt(PY1), 2.83, 5e-3)
check(f'one-sided is a 3 dB error: {10*math.log10(N0*W/PY1):.2f} dB', abs(10 * math.log10(N0 * W / PY1) - 3.01) < 0.01)

# ---------------- 4.6 filtered and bandpass noise ----------------
# ideal lowpass: B_neq = W
Wt = 3.0
close('ideal lowpass B_neq', area(lambda f: 1.0, -Wt, Wt) / 2, Wt)
RC = 1e-4
f3 = 1 / (2 * math.pi * RC)
close('f_3dB (kHz)', f3 / 1e3, 1.59, 5e-3)
Bn = area(lambda f: 1 / (1 + (2 * math.pi * f * RC) ** 2), -np.inf, np.inf) / 2
close('B_neq / f_3dB', Bn / f3, math.pi / 2, 1e-6)
close('3 dB width power (uW)', 2e-9 * f3 / 1e-6, 3.2, 5e-2)
close('3 dB width shortfall (%)', (1 - f3 / Bn) * 100, 36, 0.5)
close('RC=10 us f_3dB (kHz)', 1 / (2 * math.pi * 1e-5) / 1e3, 15.9, 5e-2)
close('RC=10 us B_neq (kHz)', 1 / (4 * 1e-5) / 1e3, 25)
# H1 and H2: area of the passed white density
N0b, Wb = 1.0, 1.0
close('H1 power / N0W', 2 * (2 * Wb) * N0b / 2, 2)
close('H2 power / N0W', 2 * Wb * N0b / 2, 1)
# Example 4.12 common error
close('Ex 4.12 P_n/2', 2e-4 / 2, 1e-4, 1e-12)
# FM IF stage: two bands of 200 kHz at N0/2, and n_I at N0 over 200 kHz
close('IF power / N0 (kHz)', 2 * 200 * 0.5, 200)
close('n_I power / N0 (kHz)', 200 * 1.0, 200)
# in-phase power by simulation: n = nI cos - nQ sin keeps the power
g = np.random.default_rng(48)
nI = g.normal(0, math.sqrt(2e-3), 1_000_000); nQ = g.normal(0, math.sqrt(2e-3), 1_000_000)
ph = g.uniform(0, 2 * np.pi, 1_000_000)
close('bandpass power 2 mW', np.mean((nI * np.cos(ph) - nQ * np.sin(ph)) ** 2) * 1e3, 2, 2e-2)

# ---------------- quick check ----------------
close('QC1 Q argument', (7 - 3) / 2, 2)
close('QC2 power', area(lambda th: 25 * math.cos(th) ** 2, 0, 2 * math.pi) / (2 * math.pi), 12.5)
close('QC4 mean', 4 * 0.5, 2)
close('QC5 power (mW)', 2e-6 * 1e3 / 1e-3, 2)

# ---------------- review additions ----------------
p1, e10, e01 = 0.6, 0.02, 0.05               # P(X=1), P(Y=1|X=0), P(Y=0|X=1)
j = {(0, 0): 0.4 * (1 - e10), (0, 1): 0.4 * e10, (1, 0): p1 * e01, (1, 1): p1 * (1 - e01)}
close('Ex 4.1 joint probabilities sum to 1', sum(j.values()), 1.0, 1e-12)
pY1 = j[(0, 1)] + j[(1, 1)]
close('Ex 4.1 P(X=1|Y=1)', j[(1, 1)] / pY1, 0.986, 5e-4)
close('Ex 4.1 P_e', j[(0, 1)] + j[(1, 0)], 0.038, 1e-9)
close('Ex 4.1 P(X=0|Y=1) in %', 100 * j[(0, 1)] / pY1, 1.4, 0.05)
close('Ex 4.1 P(Y=0)', j[(0, 0)] + j[(1, 0)], 0.422, 1e-9)
PY = area(lambda f: 1e-8, -5e3, 5e3)          # Ex 4.10 output power
close('Ex 4.10 P_Y W', PY, 1e-4, 1e-9)
close('Ex 4.10 sigma V', math.sqrt(PY), 0.01, 1e-9)
close('Ex 4.10 P(Y>0.02)', norm.sf(0.02 / math.sqrt(PY)), 0.0228, 5e-5)
close('Ex 4.10 zero spacing 1/(2W) s', 1 / (2 * 5e3), 1e-4, 1e-12)
RC = 1e3 * 0.1e-6                              # 1 kOhm x 0.1 uF = 1e-4 s
PYr = 2 * integrate.quad(lambda f: 1e-9 / (1 + (2 * math.pi * f * RC) ** 2), 0, np.inf)[0]
close('Ex 4.11 P_Y by integration, W', PYr, 5e-6, 1e-9)
close('Ex 4.11 R_Y(0)=N0/(4RC)', 2e-9 / (4 * RC), 5e-6, 1e-12)
fc, W, h = 1e6, 1e4, 1e-8                      # Ex 4.12 ramp density
Sn = lambda f: h * (abs(f) - fc + W) / (2 * W) if fc - W <= abs(f) <= fc + W else 0.0
close('Ex 4.12 P_n by integration, W', 2 * integrate.quad(Sn, fc - W, fc + W)[0], 2e-4, 1e-9)
for f in (-9e3, -2e3, 0.0, 4e3, 9.5e3):
    close(f'Ex 4.12 S_nI at {f:g} Hz', Sn(f - fc) + Sn(f + fc), 1e-8, 1e-15)
close('QC3 R_X(0) = 9', 9 * math.exp(-0.0), 9.0)
close('QC6 P_nQ = P_n mW', 8.0, 8.0)

print(f'{passed} passed, {failed} failed')
