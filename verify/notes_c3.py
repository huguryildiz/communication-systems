#!/usr/bin/env python3
"""Numbers stated in lecture-notes Chapter 4 (notes/src/c3.js) that the notes
add beside the Module 4 slides, and the derivation steps written back in.
NumPy, SciPy and SymPy; prints PASS/FAIL lines and a final count."""
import numpy as np
import sympy as sp
from scipy.special import jv
from scipy.optimize import brentq

passed = failed = 0
def check(name, ok):
    global passed, failed
    print(('PASS ' if ok else 'FAIL ') + name)
    if ok: passed += 1
    else: failed += 1
def close(name, got, want, tol=5e-4):
    check(f'{name}: {got:.6f} vs {want:.6f}', abs(got - want) <= tol)

def share(beta, k):
    # power share of the lines -k..k of a tone-modulated wave
    return jv(0, beta) ** 2 + 2 * sum(jv(n, beta) ** 2 for n in range(1, k + 1))
def lines(x, fs):
    # one-sided line amplitudes of a periodic record x sampled at fs (whole periods)
    X = np.fft.rfft(x) / len(x)
    a = 2 * np.abs(X); a[0] /= 2
    return np.fft.rfftfreq(len(x), 1 / fs), a

t, tau, s, u = sp.symbols('t tau s u', real=True)

# ---------------- opening and 4.1 representation ----------------
close('phi = 2 pi 50 t gives f_i - f_c = 50 Hz', float(sp.diff(2 * sp.pi * 50 * t, t) / (2 * sp.pi)), 50.0)
close('FM 100 Hz/V times 2 V = 200 Hz', 100 * 2, 200.0)
close('k_f = 4 kHz/V, 2 V: Delta f = 8 kHz', 4 * 2, 8.0)
close('beta_f = 8/2 = 4', 8 / 2, 4.0)
kf1, a1s, fm1 = sp.symbols('kf a fm', positive=True)
check('FM phase of a cos tone is (k_f a/f_m) sin',
      sp.simplify(2 * sp.pi * kf1 * sp.integrate(a1s * sp.cos(2 * sp.pi * fm1 * tau), (tau, 0, t))
                  - kf1 * a1s / fm1 * sp.sin(2 * sp.pi * fm1 * t)) == 0)
close('tone 2 kHz: FM phase peak k_f a/f_m = 1 rad', 2000 * 1 / 2000, 1.0)
close('k_f = 3 kHz/V, 2 V at 1.5 kHz: beta = 4', 3000 * 2 / 1500, 4.0)

# Example 4.1
close('Ex 4.1 6000 pi/2 pi = 3000 Hz', 6000 * np.pi / (2 * np.pi), 3000.0)
close('Ex 4.1 3000 pi/2 pi = 1500 Hz', 3000 * np.pi / (2 * np.pi), 1500.0)
m31 = sp.cos(6000 * sp.pi * t) + 4 * sp.sin(3000 * sp.pi * t)
tq = np.linspace(0, 2 / 1500, 997)
check('Ex 4.1 m(t) = 1 + 4s - 2s^2 with s = sin(3000 pi t)',
      np.max(np.abs(np.cos(6000 * np.pi * tq) + 4 * np.sin(3000 * np.pi * tq)
                    - (1 + 4 * np.sin(3000 * np.pi * tq) - 2 * np.sin(3000 * np.pi * tq) ** 2))) < 1e-12)
g = 1 + 4 * s - 2 * s ** 2
close('Ex 4.1 g(-1) = -5', float(g.subs(s, -1)), -5.0)
close('Ex 4.1 g(1) = 3', float(g.subs(s, 1)), 3.0)
check("Ex 4.1 g'(s) = 4 - 4s >= 0 on [-1,1]", all(float(sp.diff(g, s).subs(s, v)) >= 0 for v in np.linspace(-1, 1, 41)))
tg = np.linspace(0, 2 / 1500, 200001)
mg = np.cos(6000 * np.pi * tg) + 4 * np.sin(3000 * np.pi * tg)
close('Ex 4.1 max|m| = 5 V (sampled)', np.max(np.abs(mg)), 5.0, 1e-6)
close('Ex 4.1 k_f = 2*3000/5 = 1200 Hz/V', 2 * 3000 / 5, 1200.0)
close('Ex 4.1 4 k_f = 4800 Hz', 4 * 1200, 4800.0)
phi31 = 2 * sp.pi * 1200 * sp.integrate(m31.subs(t, tau), (tau, 0, t))
want31 = 0.4 * sp.sin(6000 * sp.pi * t) - 3.2 * sp.cos(3000 * sp.pi * t)
check('Ex 4.1 phi = 0.4 sin - 3.2 cos (up to a constant)',
      abs(float(sp.diff(phi31 - want31, t).subs(t, 0.000317))) < 1e-6)
close('Ex 4.1 2400 pi/6000 pi = 0.4', 2400 / 6000, 0.4)
close('Ex 4.1 9600 pi/3000 pi = 3.2', 9600 / 3000, 3.2)
close('Ex 4.1 check Delta f/W = 6/3 = 2', 6 / 3, 2.0)

# Example 4.2
check('Ex 4.2 0.5 sin x cos x = 0.25 sin 2x', sp.simplify(0.5 * sp.sin(s) * sp.cos(s) - 0.25 * sp.sin(2 * s)) == 0)
close('Ex 4.2 f_m = 3000 pi/2 pi Hz', 3000 * np.pi / (2 * np.pi), 1500.0)
close('Ex 4.2 Delta f = 0.25*3000 pi/2 pi = 375 Hz', 0.25 * 3000 * np.pi / (2 * np.pi), 375.0)
close('Ex 4.2 Delta f = beta f_m', 0.25 * 1500, 375.0)
close('Ex 4.2 sideband 20*0.25/2 = 2.5', 20 * 0.25 / 2, 2.5)
close('Ex 4.2 lines at 501.5 and 498.5 kHz (sum)', (500 + 1.5) + (500 - 1.5), 1000.0)
close('Ex 4.2 3 % excess: 6.25/200', 100 * 6.25 / 200, 3.125, 0.2)

# gallery 3.1
close('violin beta = 6/5.5', 6 / 5.5, 1.09, 0.005)
close('siren 525 +- 75 Hz gives 600 and 450 (sum)', 600 + 450, 2 * 525)
close('FM station 75 kHz / 98.4 MHz in %', 100 * 75e3 / 98.4e6, 0.076, 5e-4)

# ---------------- 4.2 tone ----------------
fm, beta = 1.0, 2.0
tt = np.arange(4096) / 4096
c = np.fft.fft(np.exp(1j * beta * np.sin(2 * np.pi * tt))) / 4096
check('c_n of exp(j 2 sin) equal J_n(2), n = -6..6', all(abs(c[n % 4096] - jv(n, 2)) < 1e-12 for n in range(-6, 7)))
close('A_c J_3(2), A_c = 10', 10 * jv(3, 2), 1.29, 0.005)
for n in (1, 2, 3):
    check(f'J_-{n}(1.7) = (-1)^{n} J_{n}(1.7)', abs(jv(-n, 1.7) - (-1) ** n * jv(n, 1.7)) < 1e-14)
for n in (1, 2, 3):
    b = 0.01
    close(f'small index J_{n}(0.01) ~ b^n/(2^n n!) (ratio)', jv(n, b) / (b ** n / (2 ** n * sp.factorial(n))), 1.0, 1e-3)
Iu = sp.integrate(sp.sin(u) * sp.exp(-sp.I * u), (u, 0, 2 * sp.pi))
check('int_0^{2pi} sin u e^{-ju} du = -j pi', sp.simplify(Iu + sp.I * sp.pi) == 0)
check('int sin u cos u = 0 and int sin^2 u = pi over a period',
      sp.integrate(sp.sin(u) * sp.cos(u), (u, 0, 2 * sp.pi)) == 0 and sp.integrate(sp.sin(u) ** 2, (u, 0, 2 * sp.pi)) == sp.pi)
close('J_1(0.2)/J_0(0.2)', jv(1, 0.2) / jv(0, 0.2), 0.1005)
for b in (0.3, 1.5, 4.0, 9.0):
    close(f'sum J_n^2({b}) = 1', sum(jv(n, b) ** 2 for n in range(-60, 61)), 1.0, 1e-12)
close('carrier power at beta = 2.405, A_c = 10', 50 * jv(0, 2.405) ** 2, 0.0, 1e-3)
close('first zero of J_0', brentq(lambda x: jv(0, x), 2, 3), 2.405, 5e-4)
close('second zero of J_0', brentq(lambda x: jv(0, x), 5, 6), 5.520, 5e-4)
close('beta = 3, |n| <= 4 share in %', 100 * share(3, 4), 99.6, 0.05)
check('Carson holds >= 99 % for whole-number beta 1..9', all(share(b, b + 1) >= 0.99 for b in range(1, 10)))
bb = np.linspace(0.01, 10, 2000)
close('worst Carson share over beta <= 10 (about 96 %)', min(share(b, int(np.floor(b + 1))) for b in bb), 0.96, 0.01)
close('B_c = 2(3+1)5 = 40 kHz', 2 * (3 + 1) * 5, 40.0)

# Example 4.3
close('Ex 4.3 beta = 7500/5000', 7500 / 5000, 1.5)
terms = [(-1) ** k * 0.75 ** (2 * k) / float(sp.factorial(k)) ** 2 for k in range(5)]
for k, w in zip(range(1, 5), (-0.5625, 0.07910, -0.00494, 0.00017)):
    close(f'Ex 4.3 J_0(1.5) series term k={k}', terms[k], w, 6e-6)
close('Ex 4.3 J_0(1.5) from the series', sum(terms), jv(0, 1.5), 1e-5)
P = [(50 * jv(n, 1.5)) ** 2 / 2 for n in range(4)]
close('Ex 4.3 lines 0, +-1, +-2 hold 1240.3 W', P[0] + 2 * P[1] + 2 * P[2], 1240.3, 0.1)
check('Ex 4.3 P_2 >= 62.5 W > P_3', P[2] >= 62.5 > P[3])
for n, Jw, Aw, Pw in [(0, 0.5118, 25.59, 327.5), (1, 0.5579, 27.90, 389.1), (2, 0.2321, 11.60, 67.3), (3, 0.0610, 3.05, 4.65)]:
    close(f'Ex 4.3 table J_{n}(1.5)', jv(n, 1.5), Jw, 5e-5)
    close(f'Ex 4.3 table 50 J_{n}', 50 * jv(n, 1.5), Aw, 5e-3)
    close(f'Ex 4.3 table P_{n} W', (50 * jv(n, 1.5)) ** 2 / 2, Pw, 0.05)
close('Ex 4.3 Carson 2(2.5)(5000) Hz', 2 * 2.5 * 5000, 25000.0)
close('Ex 4.3 share for k = 2 is 99.2 %', 100 * share(1.5, 2), 99.2, 0.05)

# tone frequency in FM and PM
fa = sp.symbols('ka fm', positive=True)
check('FM: 2(k_f a/f_m + 1) f_m = 2(k_f a + f_m)', sp.simplify(2 * (fa[0] / fa[1] + 1) * fa[1] - 2 * (fa[0] + fa[1])) == 0)
close('beta = 4 at 1 kHz: B_c = 10 kHz', 2 * (4 + 1) * 1, 10.0)
close('FM at 2 kHz: beta 2, B_c = 12 kHz', 2 * (2 + 1) * 2, 12.0)
close('PM at 2 kHz: beta 4, B_c = 20 kHz', 2 * (4 + 1) * 2, 20.0)
close('FM k_f a = 50 kHz: B_c at 10 kHz', 2 * (50 + 10), 120.0)
close('FM k_f a = 50 kHz: B_c at 20 kHz', 2 * (50 + 20), 140.0)

# gallery 3.2
close('vibrato lines 5.5 Hz apart, beta', 6 / 5.5, 1.09, 0.005)
close('two-way radio 2(2.5+3) kHz', 2 * (2.5 + 3), 11.0)
close('FM test tone 2(5+1)15 kHz', 2 * (5 + 1) * 15, 180.0)
close('carrier null at 1 kHz: Delta f = 2.405 kHz', 2.405 * 1, 2.405)

# ---------------- 4.3 arbitrary message ----------------
check('B_c = 2(Delta f/W + 1)W = 2(Delta f + W)',
      sp.simplify(2 * (sp.Symbol('D') / sp.Symbol('W') + 1) * sp.Symbol('W') - 2 * (sp.Symbol('D') + sp.Symbol('W'))) == 0)
tg = np.linspace(0, 1e-3, 100001)
dphi = 2 * np.pi * (4000 * np.cos(2 * np.pi * 1000 * tg) + 3000 * np.cos(2 * np.pi * 3000 * tg))
close('two-tone peak deviation, kHz', np.max(np.abs(dphi)) / (2 * np.pi) / 1e3, 7.0, 1e-6)
close('two-tone Carson 2(7+3) kHz', 2 * (7 + 3), 20.0)
close('Delta f = 40, W = 10: B_c kHz', 2 * (40 + 10), 100.0)
close('FM broadcast 2(75+15) kHz', 2 * (75 + 15), 180.0)
close('FM broadcast over AM 2W = 30', 180 / 30, 6.0)
close('beta = 5: 2(5+1)W over W', 2 * (5 + 1), 12.0)

# Example 4.4
check('Ex 4.4 6 cos^2(2000 pi t) = 3 + 3 cos(4000 pi t)',
      sp.simplify(6 * sp.cos(2000 * sp.pi * t) ** 2 - 3 - 3 * sp.cos(4000 * sp.pi * t)) == 0)
close('Ex 4.4 k_f = 3*2000/6', 3 * 2000 / 6, 1000.0)
close('Ex 4.4 Delta f = 1000*6 Hz', 1000 * 6, 6000.0)
phi34 = 2 * sp.pi * 1000 * sp.integrate(3 + 3 * sp.cos(4000 * sp.pi * tau), (tau, 0, t))
check('Ex 4.4 phi = 2 pi 3000 t + 1.5 sin(4000 pi t)',
      sp.simplify(phi34 - (2 * sp.pi * 3000 * t + sp.Rational(3, 2) * sp.sin(4000 * sp.pi * t))) == 0)
close('Ex 4.4 P_u = 100^2/2', 100 ** 2 / 2, 5000.0)
close('Ex 4.4 B_c = 2(3+1)2 kHz', 2 * (3 + 1) * 2, 16.0)
close('Ex 4.4 own band 2(1.5+1)2 kHz', 2 * (1.5 + 1) * 2, 10.0)
# lines at f_c + 3 + 2n kHz inside f_c +- 8 kHz: n = -5..2
ins = [n for n in range(-10, 11) if abs(3 + 2 * n) <= 8]
close('Ex 4.4 share inside f_c +- 8 kHz in %', 100 * sum(jv(n, 1.5) ** 2 for n in ins), 99.6, 0.05)

# Example 4.5: square wave +-1, T = 1 ms, k_f = 4 kHz/V
close('Ex 4.5 Delta phi = 8000 pi * 0.5e-3 over pi', 8000 * np.pi * 0.5e-3 / np.pi, 4.0)
close('Ex 4.5 B_c ~ 2(4+3) kHz', 2 * (4 + 3), 14.0)
N = 1 << 16
tt = np.arange(N) / N                       # one period, t/T
ph = np.where(tt < 0.5, -2 * np.pi + 8 * np.pi * tt, 6 * np.pi - 8 * np.pi * tt)
check('Ex 4.5 phase is a triangle between -2 pi and 2 pi', abs(ph.min() + 2 * np.pi) < 1e-3 and abs(ph.max() - 2 * np.pi) < 1e-3)
cn = np.fft.fft(np.exp(1j * ph)) / N
def cnum(n): return cn[n % N]
for n in (1, 3, 5, 7):
    close(f'Ex 4.5 |c_{n}|^2 = 64/(pi^2 (16-n^2)^2)', abs(cnum(n)) ** 2, 64 / (np.pi ** 2 * (16 - n * n) ** 2), 1e-6)
for n, w in ((1, 0.0288), (3, 0.1323), (5, 0.0801), (7, 0.0060)):
    close(f'Ex 4.5 |c_{n}|^2 rounded', 64 / (np.pi ** 2 * (16 - n * n) ** 2), w, 6e-5)
close('Ex 4.5 c_4 = 1/2', abs(cnum(4)), 0.5, 1e-6)
close('Ex 4.5 c_-4 = 1/2', abs(cnum(-4)), 0.5, 1e-6)
check('Ex 4.5 other even lines vanish', all(abs(cnum(n)) < 1e-6 for n in (0, 2, -2, 6, -6, 8)))
odd = sum(abs(cnum(n)) ** 2 for n in (-7, -5, -3, -1, 1, 3, 5, 7))
close('Ex 4.5 eight odd lines hold 0.4944', odd, 0.4944, 2e-4)
close('Ex 4.5 sum over |n| <= 7 = 0.9944', 0.5 + odd, 0.9944, 2e-4)
close('Ex 4.5 (128/pi^2)[1/15^2 + 1/7^2 + 1/9^2 + 1/33^2] = 2(0.2472)', 128 / np.pi ** 2 * (1 / 15 ** 2 + 1 / 7 ** 2 + 1 / 9 ** 2 + 1 / 33 ** 2), 2 * 0.2472, 2e-4)
close('Ex 4.5 Parseval: all lines sum to 1', np.sum(np.abs(cn) ** 2), 1.0, 1e-9)

# ---------------- 4.4 modulators and demodulators ----------------
fc, C0, k0 = 10e6, 100e-12, 0.5e-12
ex = lambda m: fc * (1 / np.sqrt(1 + k0 * m / C0) - 1)
close('VCO exact at 40 V, kHz', ex(40) / 1e3, -871.0, 0.5)
close('VCO straight line at 40 V, kHz', -fc * k0 * 40 / (2 * C0) / 1e3, -1000.0)
close('VCO Delta f at |m| <= 2 V, kHz', fc * k0 * 2 / (2 * C0) / 1e3, 50.0)
mm = np.linspace(-2, 2, 2001)
check('VCO exact and line agree within 0.4 kHz for |m| <= 2 V',
      np.max(np.abs(ex(mm) + fc * k0 * mm / (2 * C0))) < 400)
close('indirect FM n = 80000/20', 80000 / 20, 4000.0)
f_tune = lambda V: 1 / (2 * np.pi * np.sqrt(1e-6 * 40e-12 / np.sqrt(1 + V / 0.7))) / 1e6
close('tuning diode at 0 V, MHz', f_tune(0), 25.2, 0.05)
close('tuning diode at 8 V, MHz', f_tune(8), 47.2, 0.05)
close('clipped carrier third line 4/(3 pi) (times 3 pi / 4)', 4 / (np.pi * 3) * 3 * np.pi / 4, 1.0)

# Example 4.6
close('Ex 4.6 n = 75000/25', 75000 / 25, 3000.0)
close('Ex 4.6 n f_c1 MHz', 3000 * 0.1, 300.0)
close('Ex 4.6 f_LO = 300 - 96 MHz', 300 - 96, 204.0)
close('Ex 4.6 sum frequency 300 + 204 MHz', 300 + 204, 504.0)
close('Ex 4.6 beta_1 = 25/50', 25 / 50, 0.5)
close('Ex 4.6 beta = 3000*0.5', 3000 * 0.5, 1500.0)
close('Ex 4.6 beta = 75/15', 75 / 15, 5.0)
close('Ex 4.6 B_c = 2(75+15)', 2 * (75 + 15), 180.0)
close('Ex 4.6 3000*25 Hz = 75 kHz', 3000 * 25 / 1e3, 75.0)

# Example 4.7: s = 4 cos(theta), y = 2 s^2
th = sp.Symbol('th')
check('Ex 4.7 2(4 cos th)^2 = 16 + 16 cos 2th', sp.simplify(2 * (4 * sp.cos(th)) ** 2 - 16 - 16 * sp.cos(2 * th)) == 0)
for n, w in zip(range(5), (4.16, 5.42, 7.78, 4.95, 2.11)):
    close(f'Ex 4.7 16|J_{n}(3)|', 16 * abs(jv(n, 3)), w, 0.006)
close('Ex 4.7 B_c = 2(3+1)5 kHz', 2 * (3 + 1) * 5, 40.0)
fl = [3.0 + 0.005 * n for n in range(-8, 9)]
inside = [f for f in fl if 3.007 - 1e-9 <= f <= 3.013 + 1e-9]
check('Ex 4.7 only the line at 3.010 MHz is in 3.007..3.013', len(inside) == 1 and abs(inside[0] - 3.010) < 1e-9)
close('Ex 4.7 power of the FM part 16^2/2', 16 ** 2 / 2, 128.0)
close('Ex 4.7 J_2(3)^2', jv(2, 3) ** 2, 0.2363, 1e-4)
close('Ex 4.7 128 J_2(3)^2 W', 128 * jv(2, 3) ** 2, 30.2, 0.05)
close('Ex 4.7 16 J_2(3) = 7.777', 16 * jv(2, 3), 7.777, 6e-4)
close('Ex 4.7 7.777^2/2 W', 7.777 ** 2 / 2, 30.2, 0.05)

# discriminators
close('differentiator envelope ratio (100+25)/(100-25)', (100 + 25) / (100 - 25), 5 / 3)
h = lambda y: 1 / np.sqrt(1 + y ** 2)
check('h(y) is even', abs(h(0.7) - h(-0.7)) < 1e-15)
Db = lambda x: h(x - 1.5) - h(x + 1.5)
close('balanced output at f_c is 0', Db(0.0), 0.0, 1e-15)
sl = (Db(1e-6) - Db(-1e-6)) / 2e-6
xx = np.linspace(1e-4, 2, 20001)
rel = np.abs(Db(xx) - sl * xx) / (sl * xx)
close('balanced: 5 % straight-line range in units of b', xx[np.argmax(rel > 0.05)], 1.35, 0.01)
check('balanced output is odd: D(-x) = -D(x)', abs(Db(-0.8) + Db(0.8)) < 1e-15)

# PLL
kv, kf_, g = sp.symbols('k_v k_f g', positive=True)
f_, Gs = sp.symbols('f G')
Phi = sp.Symbol('Phi')
Phie = sp.solve(sp.Eq(sp.I * 2 * sp.pi * f_ * sp.Symbol('E') + 2 * sp.pi * kv * Gs * sp.Symbol('E'), sp.I * 2 * sp.pi * f_ * Phi), sp.Symbol('E'))[0]
check('PLL Phi_e = Phi/(1 + k_v G/(jf))', sp.simplify(Phie - Phi / (1 + kv * Gs / (sp.I * f_))) == 0)
check('PLL large gain: V -> jf Phi/k_v', sp.simplify(sp.limit((Gs * Phie).subs(Gs, sp.Symbol('L')), sp.Symbol('L'), sp.oo) - sp.I * f_ * Phi / kv) == 0)
K = sp.Symbol('K', positive=True)
V1 = (g / (1 + kv * g / (sp.I * f_)) * Phi).subs(g, K / kv)
check('PLL constant filter: V = (jf/k_v) Phi / (1 + jf/K)', sp.simplify(V1 - sp.I * f_ / kv * Phi / (1 + sp.I * f_ / K)) == 0)
close('PLL control voltage 25/10 V', 25 / 10, 2.5)
close('PLL loop gain K = 10*2 kHz', 10 * 2, 20.0)
close('PLL output scale k_f/k_v = 30/10', 30 / 10, 3.0)
Hlp = 1 / (1 + 1j * 1.0 / 1.0)
close('PLL at f = K: gain', abs(Hlp), 0.71, 0.005)
close('PLL at f = K: lag in degrees', -np.degrees(np.angle(Hlp)), 45.0, 1e-9)
close('PLL K = 20 kHz at 1 kHz: gain near 1', abs(1 / (1 + 1j / 20)), 1.0, 0.002)
close('PLL phase error 75/500 rad', 75 / 500, 0.15)
fS = np.linspace(10.7 - 0.135, 10.7 + 0.135, 2001)
relS = np.abs(Db((fS - 10.7) / 0.1)[1:] - sl * (fS[1:] - 10.7) / 0.1) / np.abs(sl * (fS[1:] - 10.7) / 0.1 + 1e-30)
check('FM tuner S-curve within 5 % over 10.7 +- 0.135 MHz', np.nanmax(relS[np.abs(fS[1:] - 10.7) > 1e-6]) <= 0.0501)
check('S-curve range 0.135 MHz exceeds the 75 kHz swing', 0.135e6 > 75e3)

# ---------------- 4.5 FM broadcasting ----------------
close('FM band channels (108-88)/0.2', (108 - 88) / 0.2, 100.0)
close('FM band beta = 75/15', 75 / 15, 5.0)
close('FM band Carson 2(75+15)', 2 * (75 + 15), 180.0)
close('FM band spare 200-180 kHz', 200 - 180, 20.0)
close('FM band guard on each side kHz', (200 - 180) / 2, 10.0)
close('image 2 f_IF MHz', 2 * 10.7, 21.4)
close('Ex 4.8 f_LO = 98.1 + 10.7', 98.1 + 10.7, 108.8, 1e-9)
close('Ex 4.8 image 108.8 + 10.7', 108.8 + 10.7, 119.5, 1e-9)
close('Ex 4.8 IF band low edge', 10.7 - 0.1, 10.6, 1e-9)
close('Ex 4.8 IF band high edge', 10.7 + 0.1, 10.8, 1e-9)
close('Ex 4.8 wrong image f_c - f_IF', 98.1 - 10.7, 87.4, 1e-9)
check('Ex 4.8 image is outside 88..108 MHz', not (88 <= 119.5 <= 108))
close('quick check image 90.1 + 21.4', 90.1 + 21.4, 111.5, 1e-9)
# limiter
th_ = np.linspace(0, 2 * np.pi, 400001)
a1 = np.trapezoid(np.sign(np.cos(th_)) * np.cos(th_), th_) / np.pi
close('limiter a_1 = 4/pi', a1, 4 / np.pi, 1e-5)
close('limiter int_0^{2pi} |cos| = 4', np.trapezoid(np.abs(np.cos(th_)), th_), 4.0, 1e-5)
close('limiter 4/pi ~ 1.27', 4 / np.pi, 1.27, 0.005)
close('limiter cos 3theta coefficient -4/(3 pi)', np.trapezoid(np.sign(np.cos(th_)) * np.cos(3 * th_), th_) / np.pi, -4 / (3 * np.pi), 1e-5)
close('tanh limiter within 4 % above 0.2 V', 1 - np.tanh(10 * 0.2), 0.036, 0.004)
# stereo
check('stereo 2 cos^2 x = 1 + cos 2x', sp.simplify(2 * sp.cos(th) ** 2 - 1 - sp.cos(2 * th)) == 0)
close('stereo DSB band low edge 38 - 15', 38 - 15, 23.0)
close('stereo DSB band high edge 38 + 15', 38 + 15, 53.0)
close('stereo RDS 3 x 19', 3 * 19, 57.0)
close('stereo matrix R = (1.2 + 0.4)/2', (1.2 - (-0.4)) / 2, 0.8)
close('stereo matrix L = (1.2 - 0.4)/2', (1.2 + (-0.4)) / 2, 0.4)
fs = 200000.0
ts = np.arange(int(fs * 0.01)) / fs                      # 10 ms holds whole periods of every line
mL, mR = np.cos(2 * np.pi * 2000 * ts), np.cos(2 * np.pi * 5000 * ts)
S, D = mL + mR, mL - mR
x = S + 0.2 * np.cos(2 * np.pi * 19000 * ts) + D * np.cos(2 * np.pi * 38000 * ts)
fr, A = lines(x, fs)
amp = lambda f0: A[np.argmin(np.abs(fr - f0))]
for f0, w in ((2000, 1), (5000, 1), (19000, 0.2), (36000, 0.5), (40000, 0.5), (33000, 0.5), (43000, 0.5)):
    close(f'Ex 4.9 |line| at {f0 / 1e3:g} kHz', amp(f0), w, 1e-9)
Dc = D * np.cos(2 * np.pi * 38000 * ts)
check('Ex 4.9 lines at 33 and 43 kHz are negative',
      np.real(np.fft.rfft(Dc)[np.argmin(np.abs(fr - 33000))]) < 0 and np.real(np.fft.rfft(Dc)[np.argmin(np.abs(fr - 43000))]) < 0)
close('Ex 4.9 highest line W kHz', fr[np.nonzero(A > 1e-6)[0].max()] / 1e3, 43.0, 1e-9)
y = 2 * x * np.cos(2 * np.pi * 38000 * ts)
Y = np.fft.rfft(y); Y[fr > 15000] = 0
Drec = np.fft.irfft(Y, n=len(ts))
close('Ex 4.9 recovered D after doubling and LPF', np.max(np.abs(Drec - D)), 0.0, 1e-9)
Srec = np.fft.irfft(np.where(fr <= 15000, np.fft.rfft(x), 0), n=len(ts))
close('Ex 4.9 L = (S+D)/2 is the 2 kHz tone', np.max(np.abs((Srec + Drec) / 2 - mL)), 0.0, 1e-9)
close('Ex 4.9 R = (S-D)/2 is the 5 kHz tone', np.max(np.abs((Srec - Drec) / 2 - mR)), 0.0, 1e-9)
close('pre-emphasis lift at 15 kHz, 75 us, dB', 10 * np.log10(1 + (2 * np.pi * 15e3 * 75e-6) ** 2), 17.1, 0.05)
close('pre-emphasis lift at 15 kHz, 50 us, dB', 10 * np.log10(1 + (2 * np.pi * 15e3 * 50e-6) ** 2), 13.7, 0.05)

# ---------------- 4.6 summary ----------------
close('summary wideband beta = 5, f_m = 5 kHz: Carson kHz', 2 * (5 + 1) * 5, 60.0)
close('summary narrowband beta = 0.2: J_1/J_0', jv(1, 0.2) / jv(0, 0.2), 0.1005)
close('quick check index 4000/1000', 4000 / 1000, 4.0)
close('quick check B_c 2(3+1)10', 2 * (3 + 1) * 10, 80.0)
close('quick check multiplier 8 x 2 kHz', 8 * 2, 16.0)
close('quick check power 10^2/2', 10 ** 2 / 2, 50.0)

print(f'{passed} passed, {failed} failed')
