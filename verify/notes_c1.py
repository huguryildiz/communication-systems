#!/usr/bin/env python3
"""Numbers stated in lecture-notes Chapter 2 (notes/src/c1.js) that the notes
add beside the Module 2 slides, and the derivation steps written back in.
NumPy, SciPy and SymPy; prints PASS/FAIL lines and a final count."""
import numpy as np
import sympy as sp
from scipy.signal import hilbert

passed = failed = 0
def check(name, ok):
    global passed, failed
    print(('PASS ' if ok else 'FAIL ') + name)
    if ok: passed += 1
    else: failed += 1
def close(name, got, want, tol=5e-4):
    check(f'{name}: {got:.6f} vs {want:.6f}', abs(got - want) <= tol)

def trapz(y, x):
    # trapezoid rule on a grid
    return np.sum((y[1:] + y[:-1]) * np.diff(x)) / 2
def sinc(x):
    # course convention sinc(x) = sin(pi x)/(pi x); numpy's sinc is the same
    return np.sinc(x)
def ft(x, t, f):
    # numerical Fourier transform X(f) = int x(t) e^{-j2 pi f t} dt
    return trapz(x * np.exp(-2j * np.pi * f * t), t)

t, f, tau = sp.symbols('t f tau', real=True)
a, W, T = sp.symbols('a W T', positive=True)

# ---------------- 2.1 basic signals, impulse, LTI ----------------
tw = np.linspace(-5, 5, 100001)
close('Pi(t/4) has width 4', trapz((np.abs(tw / 4) < 0.5).astype(float), tw), 4.0, 1e-3)
close('x(1)=1+0.8 sin(pi/2)', 1 + 0.8 * np.sin(np.pi / 2), 1.8)
close('sifting (t^2+1) at t=2', float((t**2 + 1).subs(t, 2)), 5.0)
for eps in (1, 0.5, 0.25):
    close(f'pulse (1/eps)Pi(t/eps) area, eps={eps}', trapz(np.where(np.abs(tw / eps) < 0.5, 1 / eps, 0.0), tw), 1.0, 1e-3)
close('area of h(t)=3e^{-3t}u(t)', float(sp.integrate(3 * sp.exp(-3 * t), (t, 0, sp.oo))), 1.0)
check('sinc(t)->1 as t->0', sp.limit(sp.sin(sp.pi * t) / (sp.pi * t), t, 0) == 1)
check('sinc(k)=0 at nonzero integers', all(abs(sinc(k)) < 1e-15 for k in (1, 2, -3, 7)))

# Example 2.1: x = 2 Pi(t/2), h = Pi(t - 1/2)
tg = np.linspace(-4, 4, 160001); dt = tg[1] - tg[0]
x11 = np.where(np.abs(tg) < 1, 2.0, 0.0)
h11 = np.where((tg > 0) & (tg < 1), 1.0, 0.0)
y11 = np.convolve(x11, h11, 'same') * dt
def y11_closed(tt):
    # the piecewise result of Step 3-5
    return np.where((tt >= -1) & (tt < 0), 2 * (tt + 1),
           np.where((tt >= 0) & (tt < 1), 2.0,
           np.where((tt >= 1) & (tt < 2), 2 * (2 - tt), 0.0)))
check('Ex 2.1 numeric convolution = piecewise trapezoid',
      np.max(np.abs(y11 - y11_closed(tg))) < 2e-3)
for tt, v in [(-0.5, 1.0), (0.5, 2.0), (1.5, 1.0), (-1.2, 0.0), (2.3, 0.0)]:
    close(f'Ex 2.1 y({tt})', float(y11_closed(np.array(tt))), v)
close('Ex 2.1 peak', y11.max(), 2.0, 2e-3)
close('Ex 2.1 area = 4 (product of areas 4 x 1)', trapz(y11, tg), 4.0, 2e-3)
close('Ex 2.1 ramps 1 each + top 2', 0.5 * 1 * 2 + 1 * 2 + 0.5 * 1 * 2, 4.0)
supp = tg[y11 > 1e-6]
close('Ex 2.1 width 2+1=3', supp[-1] - supp[0], 3.0, 2e-3)

# ---------------- 2.2 Fourier series ----------------
close('x0=3, x1=2 for 3+4cos', 4 / 2, 2.0)
T0, f0 = 4e-3, 250.0
tp = np.linspace(-T0 / 2, T0 / 2, 400001)
k = 3
close('mean of e^{j2pi 3 f0 t} over a period', abs(trapz(np.exp(2j * np.pi * k * f0 * tp), tp)) / T0, 0.0, 1e-6)
train = np.where(np.abs(tp) < 0.5e-3, 1.0, 0.0)
def xn_num(n):
    # analysis formula over one period
    return trapz(train * np.exp(-2j * np.pi * n * f0 * tp), tp) / T0
for n in range(0, 9):
    close(f'Ex 2.2 x_{n} = (1/4) sinc(n/4)', xn_num(n).real, 0.25 * sinc(n / 4), 2e-5)
close('Ex 2.2 x_{+-1}=sin(pi/4)/pi', np.sin(np.pi / 4) / np.pi, 0.225, 5e-4)
close('Ex 2.2 x_{+-4}=0', 0.25 * sinc(1.0), 0.0)
check('Ex 2.2 zero lines at +-1,+-2,+-3 kHz (n=4,8,12)',
      all(abs(sinc(n / 4)) < 1e-15 for n in (4, 8, 12)))
check('Ex 2.2 wrong factor: integral alone gives 1 ms', abs(xn_num(0).real * T0 - 1e-3) < 1e-8)
# FS through LTI
close('2x1 = 2 sin(pi/4)/pi', 2 * 0.25 * sinc(0.25), 0.450, 5e-4)
close('2x2 = 1/pi', 2 * 0.25 * sinc(0.5), 0.318, 5e-4)
check('cutoff 600 Hz passes |n|<=2 (5 lines)', [n for n in range(-10, 11) if abs(n) * 250 < 600] == [-2, -1, 0, 1, 2])
lines900 = [n for n in range(-10, 11) if abs(n) * 250 < 900 and abs(sinc(n / 4)) > 1e-12]
check('cutoff 900 Hz gives 7 nonzero lines', len(lines900) == 7)
check('cutoff 400 Hz passes n=0,+-1', [n for n in range(-10, 11) if abs(n) * 250 < 400] == [-1, 0, 1])
# gallery: LED dimmer, rectifier, clock
tl = np.linspace(0, 1, 200001)
close('LED duty 0.25 average x0', trapz(np.where(np.abs(tl - 0.125) < 0.125, 1.0, 0.0), tl), 0.25, 1e-4)
tr = np.linspace(0, 0.01, 200001)
for n in (0, 1, 2):
    got = trapz(np.abs(np.sin(2 * np.pi * 50 * tr)) * np.exp(-2j * np.pi * n * 100 * tr), tr).real / 0.01
    close(f'rectifier x_{n}=2/(pi(1-4n^2))', got, 2 / (np.pi * (1 - 4 * n * n)), 1e-5)
check('clock: even n!=0 zero for 0.5 sinc(n/2)', all(abs(0.5 * sinc(n / 2)) < 1e-15 for n in (2, 4, 6)))

# ---------------- 2.3 Fourier transform ----------------
check('d omega = 2 pi df removes the 1/2pi', sp.simplify(sp.Rational(1, 2) / sp.pi * 2 * sp.pi - 1) == 0)
close('X(0) of 3 V x 2 ms pulse = 6 V ms', 3 * 2, 6.0)
close('lines 125 Hz apart for T0=8 ms', 1 / 8e-3, 125.0)
# Example 2.3
tt = np.linspace(-0.6e-3, 0.6e-3, 200001)
x13 = np.where(np.abs(tt) < 0.5e-3, 2.0, 0.0)
for fv in (0.0, 300.0, 1000.0, 2000.0, 1500.0):
    close(f'Ex 2.3 X({fv:.0f}) = AT sinc(fT) (ms)', ft(x13, tt, fv).real * 1e3, 2 * sinc(fv * 1e-3), 2e-4)
# Example 2.4
X14 = sp.integrate(sp.exp(-(a + sp.I * 2 * sp.pi * f) * t), (t, 0, sp.oo), conds='none')
check('Ex 2.4 X(f)=1/(a+j2pi f)', sp.simplify(X14 - 1 / (a + sp.I * 2 * sp.pi * f)) == 0)
close('Ex 2.4 |X(0)|=1/a, a=2', 1 / 2, 0.5)
close('Ex 2.4 area under e^{-2t}', float(sp.integrate(sp.exp(-2 * t), (t, 0, sp.oo))), 0.5)
close('Ex 2.4 a/(2pi)', 2 / (2 * np.pi), 0.318, 5e-4)
Xa = 1 / (2 + 1j * 2 * np.pi * (2 / (2 * np.pi)))
close('Ex 2.4 |X| at a/2pi = |X(0)|/sqrt2', abs(Xa), 0.5 / np.sqrt(2), 1e-12)
close('Ex 2.4 phase at a/2pi = -45 deg', np.degrees(np.angle(Xa)), -45.0, 1e-9)
# Example 2.5
expr = 1 / (a + sp.I * 2 * sp.pi * f) - 1 / (a - sp.I * 2 * sp.pi * f)
check('Ex 2.5 common denominator gives -j4pi f/(a^2+4pi^2f^2)',
      sp.simplify(expr - (-sp.I * 4 * sp.pi * f) / (a**2 + 4 * sp.pi**2 * f**2)) == 0)
fp = sp.symbols('f_p', positive=True)
lim = sp.limit((-sp.I * 4 * sp.pi * fp) / (a**2 + 4 * sp.pi**2 * fp**2), a, 0)
check('Ex 2.5 limit = 1/(j pi f)', sp.simplify(lim - 1 / (sp.I * sp.pi * fp)) == 0)
X2 = 1 / (1j * np.pi * 2)
close('Ex 2.5 |X(2)| = 1/(2pi)', abs(X2), 1 / (2 * np.pi), 1e-12)
close('Ex 2.5 angle X(2) = -90 deg', np.degrees(np.angle(X2)), -90.0, 1e-9)
check('Ex 2.5 X(-f) = X*(f)', abs(1 / (1j * np.pi * -2) - np.conj(X2)) < 1e-15)
# shifts and duality
close('phase -2pi x 0.5 x 0.25 = -pi/4', -2 * np.pi * 0.5 * 0.25, -np.pi / 4, 1e-12)
check('delay keeps |X|: |e^{-j2pi f t0}|=1', abs(abs(np.exp(-2j * np.pi * 0.7 * 2)) - 1) < 1e-12)
# Example 2.6
fb = np.linspace(-1e3, 1e3, 200001)
for tv in (0.0, 0.2e-3, 0.5e-3, 0.8e-3):
    gnum = trapz(np.exp(2j * np.pi * fb * tv) / 2e3, fb).real
    close(f'Ex 2.6 inverse transform at t={tv*1e3:.1f} ms = sinc(2Wt)', gnum, sinc(2e3 * tv), 1e-6)
check('Ex 2.6 zeros every 0.5 ms for W=1 kHz', all(abs(sinc(2 * 1e3 * kk * 0.5e-3)) < 1e-12 for kk in (1, 2, 3)))
close('Ex 2.6 g(0) = area of band', 1 / (2 * 1e3) * 2 * 1e3, 1.0)
# Example 2.7
Tm, fc = 1e-3, 5e3
G = lambda fv: Tm / 2 * (sinc((fv - fc) * Tm) + sinc((fv + fc) * Tm))
close('Ex 2.7 2fcT = 10', 2 * fc * Tm, 10.0)
close('Ex 2.7 G(fc) = 0.5 ms', G(fc) * 1e3, 0.5, 1e-12)
fg = np.linspace(4.5e3, 5.5e3, 200001)
Gv = G(fg)
close('Ex 2.7 true max 0.5008 ms', Gv.max() * 1e3, 0.5008, 1e-4)
close('Ex 2.7 max near 5.03 kHz', fg[np.argmax(Gv)] / 1e3, 5.03, 5e-3)
close('Ex 2.7 each copy area 1/2', (Tm / 2) * (1 / Tm), 0.5)
fa = np.linspace(-200e3, 200e3, 4000001)
close('Ex 2.7 total area of G = g(0) = 1', trapz(G(fa), fa), 1.0, 5e-3)
# convolution / multiplication
close('sinc^2(0.5) = (2/pi)^2', sinc(0.5)**2, (2 / np.pi)**2, 1e-12)
close('sinc^2(0.5) = 0.405', sinc(0.5)**2, 0.405, 5e-4)
tc = np.linspace(-2, 2, 40001)
pp = np.convolve(np.where(np.abs(tc) < 0.5, 1.0, 0.0), np.where(np.abs(tc) < 0.5, 1.0, 0.0), 'same') * (tc[1] - tc[0])
check('Pi*Pi = Lambda', np.max(np.abs(pp - np.maximum(1 - np.abs(tc), 0))) < 2e-3)
# periodic signals
close('impulse train weights 1/T0 (T0=2)', 1 / 2, 0.5)
close('4cos(2pi50t): impulse weight 2', 4 / 2, 2.0)
close('T0=0.5 ms: impulses 2 kHz apart', 1 / 0.5e-3, 2000.0)
# pairs table (spot checks)
check('pair 11: t e^{-at}u(t) <-> 1/(a+j2pi f)^2',
      sp.simplify(sp.integrate(t * sp.exp(-(a + sp.I * 2 * sp.pi * f) * t), (t, 0, sp.oo), conds='none')
                  - 1 / (a + sp.I * 2 * sp.pi * f)**2) == 0)
tg2 = np.linspace(-12, 12, 400001)
close('pair 12: e^{-|t|} at f=0.3', ft(np.exp(-np.abs(tg2)), tg2, 0.3).real, 2 / (1 + (2 * np.pi * 0.3)**2), 1e-6)
close('pair 13: e^{-pi t^2} at f=0.7', ft(np.exp(-np.pi * tg2**2), tg2, 0.7).real, np.exp(-np.pi * 0.49), 1e-9)
# gallery
tl2 = np.linspace(0, 50 * 50e-6, 400001)
for fv in (0.0, 1e4):
    close(f'lightning |X({fv:.0f})| = tau/sqrt(1+(2pi f tau)^2) (us)', abs(ft(np.exp(-tl2 / 50e-6), tl2, fv)) * 1e6,
          50 / np.sqrt(1 + (2 * np.pi * fv * 50e-6)**2), 1e-3)
close('radar main lobe 2/T = 2 MHz', 2 / 1e-6 / 1e6, 2.0)

# ---------------- 2.4 filters and bandwidth ----------------
close('bandpass 2<|f|<5 kHz: B=3 kHz', 5 - 2, 3.0)
close('figure 2<|f|<4 kHz: B=2 kHz', 4 - 2, 2.0)
close('T=0.5 ms: 1/T=2 kHz, 2/T=4 kHz', 2 / 0.5e-3 / 1e3, 4.0)
close('Ex 2.8 half power = -3.01 dB', 10 * np.log10(0.5), -3.0103, 1e-4)
f0s = sp.solve(sp.Eq(1 / (1 + (sp.Symbol('x', positive=True) / 10**4)**2), sp.Rational(1, 2)))
close('Ex 2.8 f0 = 10 kHz', float(f0s[0]), 1e4, 1e-9)
close('Ex 2.8 |H(1e4)| = 0.707', 1 / np.sqrt(2), 0.707, 5e-4)
close('Ex 2.8 20log10(0.707) = -3.01', 20 * np.log10(0.707), -3.01, 5e-3)
close('Ex 2.8 wrong edge sqrt3 x 10 = 17.3 kHz', np.sqrt(3) * 10, 17.3, 5e-2)
close('Ex 2.9 denominator 200', 200.0, float(sp.integrate(1, (f, -100, 100))))
close('Ex 2.9 numerator 2/3 x 10^6', float(sp.integrate(f**2, (f, -100, 100))), 2e6 / 3, 1e-6)
close('Ex 2.9 W_rms^2 = 3333', 2e6 / 3 / 200, 3333.33, 5e-3)
close('Ex 2.9 W_rms = 57.74', np.sqrt(2e6 / 3 / 200), 57.74, 5e-3)
close('Ex 2.9 B/sqrt3', 100 / np.sqrt(3), 57.74, 5e-3)
check('Ex 2.9 flat band ratio B^2/3', sp.simplify((2 * W**3 / 3) / (2 * W) - W**2 / 3) == 0)
t2 = np.linspace(-1.2e-3, 1.2e-3, 200001)
for fv in (200.0, 500.0, 900.0):
    close(f'scaling: Pi(t/T), T=2 ms, X({fv:.0f}) = T sinc(fT) (ms)',
          ft(np.where(np.abs(t2) < 1e-3, 1.0, 0.0), t2, fv).real * 1e3, 2 * sinc(fv * 2e-3), 2e-4)
close('T=2 ms first zero 0.5 kHz', 1 / 2e-3 / 1e3, 0.5)
close('T=1 us first zero 1 MHz', 1 / 1e-6, 1e6)
close('telephone 300-3400: centre 1.85 kHz', (0.3 + 3.4) / 2, 1.85, 1e-12)
close('telephone 300-3400: width 3.1 kHz', 3.4 - 0.3, 3.1, 1e-12)
close('crossover woofer at 2.5 kHz = 1/sqrt2', 1 / np.sqrt(1 + (2.5 / 2.5)**4), 1 / np.sqrt(2), 1e-12)
close('crossover tweeter at 2.5 kHz = 1/sqrt2', (2.5 / 2.5)**2 / np.sqrt(1 + (2.5 / 2.5)**4), 1 / np.sqrt(2), 1e-12)
close('audio amp 3 dB at 20 kHz', 20 * np.log10(1 / np.sqrt(1 + (20 / 20)**2)), -3.0103, 1e-4)
close('10 ns pulse: 1/T = 100 MHz', 1 / 10e-9 / 1e6, 100.0)

# ---------------- 2.5 power and energy ----------------
close('energy of 2 Pi(t) = 4', 2**2 * 1, 4.0)
tq = np.linspace(0, 1, 200001)
close('power of 2cos(2pi t) = 2', trapz((2 * np.cos(2 * np.pi * tq))**2, tq), 2.0, 1e-8)
close('power of 5cos = 12.5', trapz((5 * np.cos(2 * np.pi * tq))**2, tq), 12.5, 1e-8)
check('energy of 3x(t-2) is 9E', abs(abs(3 * np.exp(-1j * 4 * np.pi * 0.3))**2 - 9) < 1e-12)
t1 = np.linspace(-1e-3, 1e-3, 200001)
close('G_x(0) of Pi(t/T), T=1 ms, in ms^2', (ft(np.where(np.abs(t1) < 0.5e-3, 1.0, 0.0), t1, 0.0).real * 1e3)**2, 1.0, 1e-4)
close('R_x(0) of Pi(t/T) = T (T=1)', trapz(np.where(np.abs(tc) < 0.5, 1.0, 0.0)**2, tc), 1.0, 1e-3)
close('R_x(0.4) of Pi(t) = Lambda(0.4) = 0.6', pp[np.argmin(np.abs(tc - 0.4))], 0.6, 1e-3)
# Example 2.10
X10 = sp.integrate(2 * sp.exp(-(4 + sp.I * 2 * sp.pi * f) * t), (t, 0, sp.oo), conds='none')
check('Ex 2.10 X(f) = 2/(4+j2pi f)', sp.simplify(X10 - 2 / (4 + sp.I * 2 * sp.pi * f)) == 0)
fr = sp.symbols('f_r', real=True)
G10 = sp.simplify(sp.expand(2 / (4 + sp.I * 2 * sp.pi * fr) * 2 / (4 - sp.I * 2 * sp.pi * fr)))
check('Ex 2.10 G_x = 1/(4+pi^2 f^2)', sp.simplify(G10 - 1 / (4 + sp.pi**2 * fr**2)) == 0)
taug = np.linspace(-6, 6, 400001)
close('Ex 2.10 F[0.5 e^{-4|tau|}] at f=0.3 = G_x(0.3)', ft(0.5 * np.exp(-4 * np.abs(taug)), taug, 0.3).real,
      1 / (4 + np.pi**2 * 0.09), 1e-7)
tpos = np.linspace(0, 6, 400001)
for tv in (0.0, 0.2):
    Rnum = trapz(2 * np.exp(-4 * tpos) * 2 * np.exp(-4 * np.maximum(tpos - tv, 0)) * (tpos >= tv), tpos)
    close(f'Ex 2.10 R_x({tv}) = 0.5 e^(-4|tau|)', Rnum, 0.5 * np.exp(-4 * tv), 1e-4)
check('Ex 2.10 antiderivative (1/2pi) atan(pi f/2)',
      sp.simplify(sp.diff(sp.atan(sp.pi * fr / 2) / (2 * sp.pi), fr) - 1 / (4 + sp.pi**2 * fr**2)) == 0)
close('Ex 2.10 W = 2/pi = 0.64 Hz', 2 / np.pi, 0.64, 5e-3)
close('Ex 2.10 energy below 2/pi = 0.25', np.arctan(1) / np.pi, 0.25, 1e-12)
fw = np.linspace(-2 / np.pi, 2 / np.pi, 200001)
close('Ex 2.10 numeric band energy', trapz(1 / (4 + np.pi**2 * fw**2), fw), 0.25, 1e-8)
close('Ex 2.10 W->inf gives 0.5', np.pi / 2 / np.pi, 0.5)
close('Ex 2.10 int 4e^{-8t} = 0.5', float(sp.integrate(4 * sp.exp(-8 * t), (t, 0, sp.oo))), 0.5)
# PSD
close('square wave: n=+-1 share 2x4/pi^2 = 0.81', 2 * 4 / np.pi**2, 0.81, 5e-3)
sq = np.sign(np.cos(2 * np.pi * tq)); x1 = trapz(sq * np.exp(-2j * np.pi * tq), tq)
close('square wave |x1|^2 = 4/pi^2', abs(x1)**2, 4 / np.pi**2, 1e-6)
close('4cos: R_x(0)=2^2+2^2=8', trapz((4 * np.cos(2 * np.pi * tq))**2, tq), 8.0, 1e-8)
close('output line 0.25 x 0.4 = 0.1', 0.5**2 * 0.4, 0.1, 1e-12)
# Example 2.11
H2 = lambda fv: 1 / (1 + (fv / 100)**2)
close('Ex 2.11 P_x = 10', 2 * 4 + 2 * 1, 10.0)
tt11 = np.linspace(0, 0.1, 400001)
close('Ex 2.11 P_x time average', trapz((4 * np.cos(2 * np.pi * 50 * tt11) + 2 * np.cos(2 * np.pi * 200 * tt11))**2, tt11) / 0.1, 10.0, 1e-6)
close('Ex 2.11 |H(50)|^2 = 0.8', H2(50), 0.8, 1e-12)
close('Ex 2.11 |H(200)|^2 = 0.2', H2(200), 0.2, 1e-12)
close('Ex 2.11 P_y = 6.8', 2 * 4 * H2(50) + 2 * 1 * H2(200), 6.8, 1e-12)
Hc = lambda fv: 1 / (1 + 1j * fv / 100)
y11t = (4 * np.abs(Hc(50)) * np.cos(2 * np.pi * 50 * tt11 + np.angle(Hc(50)))
        + 2 * np.abs(Hc(200)) * np.cos(2 * np.pi * 200 * tt11 + np.angle(Hc(200))))
close('Ex 2.11 P_y time average', trapz(y11t**2, tt11) / 0.1, 6.8, 1e-6)
close('Ex 2.11 wrong |H| scaling = 8.05', 2 * 4 * np.sqrt(0.8) + 2 * 1 * np.sqrt(0.2), 8.05, 5e-3)
close('Ex 2.11 68% kept, 20% for 200 Hz', 6.8 / 10, 0.68, 1e-12)
# gallery
close('mains P = 325^2/2 = 5.28e4', 325**2 / 2, 5.28e4, 50)
close('mains rms ~ 230 V', np.sqrt(325**2 / 2), 229.8, 0.1)
close('Wi-Fi S_x = 100/(2x20) = 2.5', 100 / (2 * 20), 2.5)
fl = np.linspace(-1, 1, 200001)
close('radar main lobe holds 90.3% of energy', trapz(sinc(fl)**2, fl), 0.903, 5e-4)
close('hum line weight (0.2/2)^2 = 0.01', (0.2 / 2)**2, 0.01, 1e-15)

# ---------------- 2.6 Hilbert transform ----------------
H1 = lambda fv: -1j * np.sign(fv)
close('cos -> sin: weight at -f0 is +j/2', (H1(-1.0) * 0.5).imag, 0.5, 1e-15)
check('sin -> -cos', abs(np.sin(0.7 - np.pi / 2) + np.cos(0.7)) < 1e-15)
close('(-j sgn f)^2 = -1', (H1(2.0)**2).real, -1.0, 1e-15)
close('|-j sgn f| = 1', abs(H1(-3.0)), 1.0, 1e-15)
ts = np.linspace(0, 1, 200001)
close('int_0^1 cos sin = 0', trapz(np.cos(2 * np.pi * ts) * np.sin(2 * np.pi * ts), ts), 0.0, 1e-10)
# Example 2.12 via FFT on a long window
N, L = 2**20, 400.0
tt12 = (np.arange(N) - N // 2) * (L / N)
x12 = 3 * sinc(4 * tt12)
xh = np.imag(hilbert(x12))
xh_closed = 3 * np.sin(2 * np.pi * tt12) * sinc(2 * tt12)
mid = np.abs(tt12) < 5
check('Ex 2.12 FFT Hilbert of 3 sinc(4t) = 3 sin(2pi t) sinc(2t)', np.max(np.abs(xh[mid] - xh_closed[mid])) < 5e-3)
close('Ex 2.12 x_hat(0) = 0', xh_closed[N // 2], 0.0, 1e-12)
close('Ex 2.12 X(f) height 3/4', 3 / 4, 0.75)
check('Ex 2.12 identity 1.5(1-cos4pi t)/(2pi t) = 3 sin^2(2pi t)/(2pi t)',
      sp.simplify(sp.Rational(3, 2) * (1 - sp.cos(4 * sp.pi * t)) - 3 * sp.sin(2 * sp.pi * t)**2) == 0)
f12 = np.linspace(0, 2, 200001)
for tv in (0.1, 0.37):
    close(f'Ex 2.12 int_0^2 1.5 sin(2pi f t) df at t={tv}', trapz(1.5 * np.sin(2 * np.pi * f12 * tv), f12),
          3 * np.sin(2 * np.pi * tv)**2 / (2 * np.pi * tv), 1e-8)
# gallery
tss = np.arange(0, 0.01, 1 / 200e3)
m = np.cos(2 * np.pi * 1e3 * tss)
ssb = m * np.cos(2 * np.pi * 10e3 * tss) - np.imag(hilbert(m)) * np.sin(2 * np.pi * 10e3 * tss)
Sss = np.abs(np.fft.rfft(ssb)) / len(tss); fss = np.fft.rfftfreq(len(tss), 1 / 200e3)
close('SSB line at 11 kHz = 0.5', Sss[np.argmin(np.abs(fss - 11e3))], 0.5, 1e-6)
close('SSB no line at 9 kHz', Sss[np.argmin(np.abs(fss - 9e3))], 0.0, 1e-6)
close('0.25 ms delay = 90 deg at 1 kHz', 360 * 1e3 * 0.25e-3, 90.0, 1e-9)
close('0.25 ms delay = 180 deg at 2 kHz', 360 * 2e3 * 0.25e-3, 180.0, 1e-9)
check('chirp f_i = 100 + 400 t', sp.diff(100 * t + 200 * t**2, t) == 100 + 400 * t)

# ---------------- 2.7 lowpass and bandpass ----------------
close('x_I = 3 cos(pi/2) = 0', 3 * np.cos(np.pi / 2), 0.0, 1e-12)
close('x_Q = 3 sin(pi/2) = 3', 3 * np.sin(np.pi / 2), 3.0, 1e-12)
phi = np.linspace(0, 2 * np.pi, 7)
check('3e^{j pi/2} on carrier = -3 sin', np.allclose(np.real(3j * np.exp(1j * phi)), -3 * np.sin(phi)))
close('FM 98 MHz over 200 kHz = 490', 98e6 / 200e3, 490.0)
xI, xQ = sp.symbols('x_I x_Q', real=True); ph = sp.symbols('phi', real=True)
check('Re[(xI+jxQ)e^{j phi}] = xI cos - xQ sin',
      sp.simplify(sp.re(sp.expand((xI + sp.I * xQ) * (sp.cos(ph) + sp.I * sp.sin(ph)))) - (xI * sp.cos(ph) - xQ * sp.sin(ph))) == 0)
# Example 2.13
tg13 = np.linspace(0, 1, 100001)
s13 = 2 * np.cos(4 * np.pi * tg13) * np.cos(100 * np.pi * tg13 + np.pi / 3)
sI, sQ = np.cos(4 * np.pi * tg13), np.sqrt(3) * np.cos(4 * np.pi * tg13)
check('Ex 2.13 s = sI cos - sQ sin', np.max(np.abs(s13 - (sI * np.cos(100 * np.pi * tg13) - sQ * np.sin(100 * np.pi * tg13)))) < 1e-12)
check('Ex 2.13 V = 2|cos(4pi t)|', np.max(np.abs(np.sqrt(sI**2 + sQ**2) - 2 * np.abs(np.cos(4 * np.pi * tg13)))) < 1e-12)
check('Ex 2.13 product to sum: 52 and 48 Hz',
      np.max(np.abs(s13 - (np.cos(2 * np.pi * 52 * tg13 + np.pi / 3) + np.cos(2 * np.pi * 48 * tg13 + np.pi / 3)))) < 1e-12)
for fv in (48, 52):
    close(f'Ex 2.13 |S({fv})| = 0.5', abs(trapz(s13 * np.exp(-2j * np.pi * fv * tg13), tg13)), 0.5, 1e-4)
close('Ex 2.13 |S(50)| = 0', abs(trapz(s13 * np.exp(-2j * np.pi * 50 * tg13), tg13)), 0.0, 1e-4)

# Hilbert gallery: the AM tone has analytic envelope 1 + 0.5 cos(2 pi 5 t)
from scipy.signal import hilbert as _hilbert
tg_am = np.arange(0, 1, 1 / 4000)
x_am = (1 + 0.5 * np.cos(2 * np.pi * 5 * tg_am)) * np.cos(2 * np.pi * 100 * tg_am)
check('AM envelope |x + j x_hat| = 1 + 0.5 cos(2 pi 5 t)',
      np.max(np.abs(np.abs(_hilbert(x_am)) - (1 + 0.5 * np.cos(2 * np.pi * 5 * tg_am)))) < 1e-9)

# ---------------- 2.8 summary ----------------
close('2 ms pulse: first zero 500 Hz', 1 / 2e-3, 500.0)

print(f'{passed} passed, {failed} failed')
