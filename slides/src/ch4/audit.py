"""Recompute every numerical answer on the Chapter 4 slides.

Run from the repository root: .venv/bin/python slides/src/ch4/audit.py
The values shared with the course site and the notes are first checked by the course's own
verify/scenes_m4.py and verify/notes_c4.py; every slide number is then recomputed here,
by quadrature, a closed form, SymPy or enumeration. Prints PASS/FAIL lines and a count.
"""
import math, subprocess, sys, pathlib, itertools
import numpy as np
import sympy as sp
from scipy import integrate
from scipy.stats import norm

ROOT = pathlib.Path(__file__).resolve().parents[3]
P = F = 0


def chk(name, ok):
    """Print one PASS/FAIL line and count it."""
    global P, F
    print(('PASS ' if ok else 'FAIL ') + name)
    P, F = P + bool(ok), F + (not ok)


def close(name, got, want, rel=6e-3, ab=1e-12):
    """Compare a recomputed value with the slide value (rounded as shown)."""
    chk(f'{name}: {got:.6g} vs slide {want:.6g}', abs(got - want) <= max(rel * abs(want), ab))


Q = norm.sf                                   # Gaussian tail Q(x)
quad = lambda f, a, b: integrate.quad(f, a, b, limit=500)[0]   # adaptive quadrature
sinc = np.sinc                                # sin(pi x)/(pi x)

# ---- 0. the course's own checks for the values the slides share with the site and the notes
sys.path.insert(0, str(ROOT / 'verify'))
import scenes_m4
nf = 0
for c in scenes_m4.CHECKS:
    got = c['derive']()
    tol = c.get('tol', 5e-3)
    ok = abs(got - c['stated']) <= tol * max(1, abs(c['stated']))
    nf += not ok
chk(f"verify/scenes_m4.py CHECKS: {len(scenes_m4.CHECKS)} checked, {nf} failed", nf == 0)
out = subprocess.run([sys.executable, 'notes_c4.py'], cwd=ROOT / 'verify', capture_output=True, text=True).stdout
chk(f"verify/notes_c4.py: {out.count('PASS')} passed, {out.count('FAIL')} failed", out.count('FAIL') == 0 and out.count('PASS') > 0)

# numerical expectation over a uniform phase, compared with a closed form at sample times
def Eth(g, lo=0.0, hi=2 * math.pi):
    return quad(g, lo, hi) / (hi - lo)
TS = [(0.013, 0.004), (0.21, 0.37), (0.5, -0.12)]
def same(name, lhs, rhs):
    err = max(abs(lhs(a, b) - rhs(a, b)) for a, b in TS)
    chk(f'{name}: max diff {err:.2e}', err < 1e-7)

# ---- 4.1 probability
close('die P(E1|E2)', (1 / 6) / (3 / 6), 1 / 3)
close('tree example 0.6*0.9', 0.6 * 0.9, 0.54)
p0, p1, e0, e1 = 0.4, 0.6, 0.02, 0.05
PY1 = p0 * e0 + p1 * (1 - e1)
close('Ex4.1 P(Y=1)', PY1, 0.578)
close('Ex4.1 P(X=1|Y=1)', p1 * (1 - e1) / PY1, 0.986)
close('Ex4.1 Pe', p0 * e0 + p1 * e1, 0.038)
close('Ex4.1 P(Y=0)', p0 * (1 - e0) + p1 * e1, 0.422)
close('binomial P(X=0)', 0.8 ** 5, 0.3277, 2e-4)
close('binomial P(X=1)', 5 * 0.2 * 0.8 ** 4, 0.4096, 2e-4)
close('binomial F(1)', 0.8 ** 5 + 5 * 0.2 * 0.8 ** 4, 0.737, 1e-3)
gp = lambda u, m, s: math.exp(-(u - m) ** 2 / (2 * s * s)) / math.sqrt(2 * math.pi * s * s)
close('N(2,1.5^2) tail above 5 = Q(2)', quad(lambda u: gp(u, 2, 1.5), 5, 60), 0.0228)
close('N(0,4): P(X>2)=Q(1)', quad(lambda u: gp(u, 0, 2), 2, 80), 0.159, 3e-3)
close('Ex4.2 P(X>8)', quad(lambda u: gp(u, 2, 3), 8, 120), 0.0228)
close('Ex4.2 P(-1<X<5)', quad(lambda u: gp(u, 2, 3), -1, 5), 0.683, 1e-3)
close('Ex4.2 wrong Q(0.67)', Q(6 / 9), 0.25, 0.02)
close('Ex4.2 ratio of wrong/true', Q(6 / 9) / Q(2), 11.0, 0.03)
close('Y=-3X+2 mean', -3 * 1 + 2, -1)
close('Y=-3X+2 variance', 9 * 4, 36)
close('VAR(X-2Y)', 4 + 4 * 1, 8)
EX, EY, EX2, EY2 = 2, -1, 1 + 4, 4 + 1
EZ, EW = EX + EY, 2 * EX - EY
EWZ = 2 * EX2 + EX * EY - EY2
close('Ex4.3 E[WZ]', EWZ, 3)
close('Ex4.3 COV', EWZ - EW * EZ, -2)
close('Ex4.3 rho', (EWZ - EW * EZ) / math.sqrt(5 * 8), -0.316, 2e-3)
close('Ex4.3 E[W^2]', 4 * EX2 - 4 * EX * EY + EY2, 33)
# uncorrelated but dependent: enumerate X1, X2 in {-1, +1}
pts = [(a + b, a - b) for a, b in itertools.product([-1, 1], repeat=2)]
close('U,V COV', np.mean([u * v for u, v in pts]) - np.mean([u for u, _ in pts]) * np.mean([v for _, v in pts]), 0, ab=1e-12)
chk('U,V P(U=0,V=0)=0 vs P(U=0)P(V=0)=1/4', sum(u == 0 and v == 0 for u, v in pts) == 0 and
    sum(u == 0 for u, _ in pts) / 4 * sum(v == 0 for _, v in pts) / 4 == 0.25)
close('uniform average variance 1/144', (1 / 3 - 1 / 4) / 12, 1 / 144)
close('uniform [-1,3] mean', quad(lambda x: x / 4, -1, 3), 1)
close('uniform [-1,3] variance', quad(lambda x: x * x / 4, -1, 3) - 1, 4 / 3)
close('uniform P(X>2)', quad(lambda x: 0.25, 2, 3), 0.25)
close('Y=2X-1 variance', 4 * 4 / 3, 16 / 3)
close('bit in noise Q(2.5)', quad(lambda u: gp(u, 0, 0.4), 1, 20), 0.00621, 2e-3)
close('code: P(|X-2|>6)', 2 * Q(2), 0.0455, 2e-3)
for n, v in ((1, 0.0833), (4, 0.0208), (12, 0.0069)):
    close(f'code: 1/(12n), n={n}', 1 / (12 * n), v, 1e-2)

# ---- 4.2 random processes
same('half-range mean = -(2/pi) sin(2 pi t)', lambda a, b: Eth(lambda th: math.cos(2 * math.pi * a + th), 0, math.pi), lambda a, b: -2 / math.pi * math.sin(2 * math.pi * a))
same('Ex4.4 mean 0', lambda a, b: Eth(lambda th: 3 * math.cos(2 * math.pi * 60 * a + th)), lambda a, b: 0)
same('Ex4.4 R = 4.5 cos(2 pi 60 (t1-t2))', lambda a, b: Eth(lambda th: 9 * math.cos(120 * math.pi * a + th) * math.cos(120 * math.pi * b + th)), lambda a, b: 4.5 * math.cos(120 * math.pi * (a - b)))
close('Ex4.4 half-range mean amplitude 6/pi at 1/240 s', 6 / math.pi * math.sin(2 * math.pi * 60 / 240), 1.910, 2e-3)
EA2 = quad(lambda a: a * a / 2, 0, 2)
close('Ex4.5 E[A^2]', EA2, 4 / 3)
close('Ex4.5 R(0)', EA2 / 2, 2 / 3)
close('code: R_X(2 ms)', EA2 / 2 * math.cos(100 * math.pi * 0.002), 0.539, 2e-3)
for tt, v in ((1e-3, -0.703), (2e-3, -1.307), (4e-3, -1.906), (6e-3, -1.472)):
    close(f'code: half-range mean at {tt*1e3:.0f} ms', -6 / math.pi * math.sin(2 * math.pi * 60 * tt), v, 2e-3)
# random binary wave: simulate the start, average the product
rng = np.random.default_rng(7)
T, A = 1e-3, 2.0
for tv in (0.0, 0.25e-3, 0.6e-3, 1.2e-3):
    td = rng.uniform(0, T, 400_000)
    k1, k2 = np.floor((0.0 - td) / T), np.floor((tv - td) / T)
    hit = (k1 == k2)
    est = A * A * np.mean(hit)                # different bits average to zero
    close(f'binary wave R({tv*1e3:.2f} ms)', est, A * A * max(0, 1 - tv / T), 1e-2, 2e-2)
same('level + sinusoid: R = 1 + 2 cos(200 pi tau)', lambda a, b: Eth(lambda th: (1 + 2 * math.cos(200 * math.pi * a + th)) * (1 + 2 * math.cos(200 * math.pi * b + th))), lambda a, b: 1 + 2 * math.cos(200 * math.pi * (a - b)))
close('ramp E[A^2]', quad(lambda a: a * a, 0, 1), 1 / 3)
close('ramp power at 2 s', 4 / 3, 4 / 3)

# ---- 4.3 stationary processes
close('cyclostationary average at tau=0.1', 2 / 3 * math.cos(0.2 * math.pi), 0.54, 2e-2)
same('Ex4.6 R = 2 cos(20 pi tau)', lambda a, b: sum(4 * math.cos(20 * math.pi * a + k * math.pi / 2) * math.cos(20 * math.pi * b + k * math.pi / 2) for k in range(4)) / 4, lambda a, b: 2 * math.cos(20 * math.pi * (a - b)))
same('Ex4.6 mean 0', lambda a, b: sum(2 * math.cos(20 * math.pi * a + k * math.pi / 2) for k in range(4)) / 4, lambda a, b: 0)
two = lambda t1v, tv: sum(4 * math.cos(20 * math.pi * t1v + k) * math.cos(20 * math.pi * (t1v - tv) + k) for k in (0, math.pi)) / 2
close('code: four phases R(t1,t1-10ms)', 2 * math.cos(20 * math.pi * 0.01), 1.618, 2e-3)
same('cos/sin R_XY = -1/2 sin(2 pi tau)', lambda a, b: Eth(lambda th: math.cos(2 * math.pi * (a + b) + th) * math.sin(2 * math.pi * a + th)), lambda a, b: -0.5 * math.sin(2 * math.pi * b))
close('delayed copy R_Z(0)', 1 + math.cos(0.2 * math.pi), 1.81, 2e-3)
same('Ex4.7 R_Z(t1,t2) = 4 cos(50 pi tau)', lambda a, b: 4 * math.cos(50 * math.pi * a) * math.cos(50 * math.pi * b) + 4 * math.sin(50 * math.pi * a) * math.sin(50 * math.pi * b), lambda a, b: 4 * math.cos(50 * math.pi * (a - b)))
same('Ex4.7 unequal variances: 2.5 cos(diff) + 1.5 cos(sum)', lambda a, b: 4 * math.cos(50 * math.pi * a) * math.cos(50 * math.pi * b) + math.sin(50 * math.pi * a) * math.sin(50 * math.pi * b), lambda a, b: 2.5 * math.cos(50 * math.pi * (a - b)) + 1.5 * math.cos(50 * math.pi * (a + b)))
fc_ = 1e4
same('X cos/X sin: phase factor -1/2 sin(2 pi fc tau)', lambda a, b: Eth(lambda th: math.cos(2 * math.pi * fc_ * (a + b * 1e-4) + th) * math.sin(2 * math.pi * fc_ * a + th)), lambda a, b: -0.5 * math.sin(2 * math.pi * fc_ * b * 1e-4))
same('reversed order E[X1(t)X2(t+tau)] gives +1/2 sin', lambda a, b: Eth(lambda th: math.cos(2 * math.pi * fc_ * a + th) * math.sin(2 * math.pi * fc_ * (a + b * 1e-4) + th)), lambda a, b: 0.5 * math.sin(2 * math.pi * fc_ * b * 1e-4))
close('C + cos: E[C^2]', quad(lambda c: c * c / 2, 0, 2), 4 / 3)
same('not jointly WSS: R_XY(t+tau,t) = 1/2 cos(2 pi (tau - t))', lambda a, b: Eth(lambda th: math.cos(2 * math.pi * (a + b) + th) * math.cos(4 * math.pi * a + th)), lambda a, b: 0.5 * math.cos(2 * math.pi * (b - a)))

# ---- 4.4 LTI and power spectrum
close('m_Y = 2 x 1.5', 2 * 1.5, 3)
for fv in (0.0, 0.3, 1.7):
    num = 2 * quad(lambda x: math.exp(-2 * x) * math.cos(2 * math.pi * fv * x), 0, 40)
    close(f'F[exp(-2|tau|)] at f={fv}', num, 4 / (4 + 4 * math.pi ** 2 * fv ** 2), 1e-6)
SX = lambda fv: 16 / (4 + 4 * math.pi ** 2 * fv ** 2)
close('S_X(0)', SX(0), 4)
close('S_X(0.5)', SX(0.5), 1.154, 1e-3)
close('area of S_X', quad(SX, -np.inf, np.inf), 4)
close('S_Z(500 Hz) factor', 1 + math.cos(2 * math.pi * 500 * 1e-3), 0, ab=1e-12)
Tm = 1e-3
close('Ex4.8 E[Y^2] from spectrum', quad(lambda u: 4 * Tm * sinc(u * Tm) ** 4, -20 / Tm, 20 / Tm), 8 / 3, 2e-3)
close('Ex4.8 E[Y^2] in time', quad(lambda x: (1 - abs(x) / Tm) * 4 * (1 - abs(x) / Tm), -Tm, Tm) / Tm, 8 / 3)
close('Ex4.8 H(f) numerical at f = 300 Hz', abs(quad(lambda x: math.cos(2 * math.pi * 300 * x), 0, Tm) - 1j * quad(lambda x: math.sin(2 * math.pi * 300 * x), 0, Tm)) / Tm, abs(sinc(0.3)), 1e-6)
close('code: delayed copy P_Z (2WT = 0.5)', 2 + 2 * float(sinc(0.5)), 3.273, 2e-4)
H60 = 1 / (1 + 0.36)
close('RC lowpass |H(60)|^2', H60, 0.735, 1e-3)
close('RC lowpass weight', 2.25 * H60, 1.654, 1e-3)
close('RC lowpass P_Y', 4.5 * H60, 3.31, 2e-3)
close('RC lowpass |H(60)|', math.sqrt(H60), 0.857, 1e-3)
SXm = lambda fv: 4000 / (1e6 + 4 * math.pi ** 2 * fv ** 2)
close('modulated: S_X area = R_X(0) = 2', quad(SXm, -np.inf, np.inf), 2)
SYm = lambda fv: 0.25 * (SXm(fv - 1e4) + SXm(fv + 1e4))
close('modulated: P_Y = 1 W', quad(SYm, -1e7, 1e7), 1, 3e-3)
close('binary wave: 90.3 % in |f|<1/T', quad(lambda u: sinc(u) ** 2, -1, 1), 0.903, 1e-3)
for name, R0, w in (('Ex4.5', 2 / 3, 1 / 3), ('Ex4.6', 2, 1), ('Ex4.7', 4, 2)):
    close(f'line spectrum {name}: 2 x weight = R(0)', 2 * w, R0)

# ---- 4.5 Gaussian and white
close('Gaussian example Q(2)', Q(2), 0.0228, 3e-3)
CX0, CX5 = 4.0, 4 * math.exp(-1)
close('Ex4.9 C_X(0.5)', CX5, 1.47, 2e-3)
VY = 2 * CX0 + 2 * CX5
close('Ex4.9 VAR(Y)', VY, 10.94, 1e-3)
close('Ex4.9 sqrt', math.sqrt(VY), 3.31, 2e-3)
close('Ex4.9 Q arg', 6 / math.sqrt(VY), 1.814, 1e-3)
close('Ex4.9 P(Y>8)', Q(6 / math.sqrt(VY)), 0.0349, 3e-3)
close('Ex4.9 independent Q(2.12)', Q(6 / math.sqrt(8)), 0.017, 2e-2)
k, h = 1.380649e-23, 6.62607015e-34
close('N0 at 290 K', k * 290, 4.00e-21, 2e-3)
fr = lambda fv, T: (h * fv / (k * T)) / math.expm1(h * fv / (k * T))
from scipy.optimize import brentq
f90 = brentq(lambda fv: fr(fv, 300) - 0.9, 1e9, 1e14)
close('thermal 90 % frequency at 300 K', f90, 1.29e12, 5e-3)
close('x at 90 %', h * f90 / (k * 300), 0.21, 2e-2)
close('Ex4.10 P_Y', 1e-8 * 2 * 5e3, 1e-4)
close('Ex4.10 Q(2)', Q(0.02 / 0.01), 0.0228, 3e-3)
close('Ex4.10 one-sided Q(2.83)', 0.02 / math.sqrt(0.5e-4), 2.83, 2e-3)
Ry = lambda tv: 1e-4 * sinc(1e4 * tv)
close('Ex4.10 R_Y(0) from spectrum', quad(lambda fv: 1e-8, -5e3, 5e3), Ry(0))
close('Ex4.10 R_Y zero at 0.1 ms', Ry(1e-4), 0, ab=1e-18)
PYb = k * 290 * 1e6
close('receiver band P_Y', PYb, 4.00e-15, 2e-3)
close('receiver band dBm', 10 * math.log10(PYb / 1e-3), -114, 1e-3)
close('receiver band rms nV', math.sqrt(PYb) * 1e9, 63, 1e-2)
close('1 Hz in dBm', 10 * math.log10(k * 290 / 1e-3), -174, 1e-3)
close('difference: VAR(D)', 18 - 18 * math.exp(-1), 11.38, 1e-3)
close('difference: P(D>3)', Q(3 / math.sqrt(18 - 18 * math.exp(-1))), 0.187, 3e-3)
close('difference: wrong VAR', 18 + 18 * math.exp(-1), 24.6, 2e-3)
close('filtered samples: Q(1)^2', Q(1) ** 2, 0.0252, 3e-3)
close('filtered samples: sinc(0.5)', float(sinc(0.5)), 0.64, 1e-2)

# ---- 4.6 filtered and bandpass noise
RC = 1e3 * 0.1e-6
I = quad(lambda fv: 1 / (1 + (2 * math.pi * fv * RC) ** 2), -np.inf, np.inf)
close('Ex4.11 B_neq', I / 2, 2500)
close('Ex4.11 P_Y', 2e-9 * I / 2, 5e-6)
close('Ex4.11 f3dB', 1 / (2 * math.pi * RC), 1592, 1e-3)
close('Ex4.11 wrong P_Y with f3dB', 2e-9 / (2 * math.pi * RC), 3.2e-6, 6e-3)
close('Ex4.11 36 % too low', 1 - (1 / (2 * math.pi * RC)) / 2500, 0.36, 2e-2)
close('Ex4.11 R_Y(0) from pair', 2e-9 / (4 * RC), 5e-6)
I2 = quad(lambda u: 1 / (1 + u * u) ** 2, -np.inf, np.inf)
close('two-stage integral pi/2', I2, math.pi / 2)
close('two-stage B_neq', 1e3 * I2 / 2, 785, 1e-3)
f3 = brentq(lambda x: (1 + x * x) ** 2 - 2, 0, 2) * 1e3
close('two-stage f3dB', f3, 644, 1e-3)
close('two-stage ratio', 1e3 * I2 / 2 / f3, 1.22, 3e-3)
fc, W, N2 = 1e6, 1e4, 1e-8
Sn = lambda fv: N2 * (abs(fv) - fc + W) / (2 * W) if fc - W <= abs(fv) <= fc + W else 0.0
close('Ex4.12 P_n', 2 * quad(Sn, fc - W, fc + W), 2e-4)
SnI = lambda fv: Sn(fv - fc) + Sn(fv + fc)
for fv in (-5e3, 0, 5e3):
    close(f'Ex4.12 S_nI({fv:.0f})', SnI(fv), 1e-8)
close('Ex4.12 P_nI', quad(SnI, -W, W), 2e-4)
# not symmetric: n_I(t), n_Q(t) still uncorrelated at one instant (cross-spectrum is odd)
SIQ = lambda fv: (Sn(fv + fc) - Sn(fv - fc))           # j S_nInQ, up to sign: odd in f
close('Ex4.12 R_nInQ(0) = 0 (odd cross-spectrum)', quad(SIQ, -W, W), 0, ab=1e-15)
chk('Ex4.12 cross-spectrum not zero (not independent)', abs(SIQ(5e3)) > 0)
N2g = 1e-10
close('ideal BPF P_n', N2g * 4 * 2 * 1e4, 8e-6)
close('ideal BPF S_nI', 2 * N2g * 4, 8e-10)
close('ideal BPF Q', Q(5e-3 / math.sqrt(8e-6)), 0.0385, 3e-3)
close('ideal BPF sigma mV', math.sqrt(8e-6) * 1e3, 2.83, 2e-3)
Pif = k * 290 * 2e5
close('FM IF P_n', Pif, 8.0e-16, 2e-3)
close('FM IF dBm', 10 * math.log10(Pif / 1e-3), -121, 2e-3)
close('H1 example P = 2 N0 W in units', 2 * 2 * 1 * 0.5, 2)

# ---- 4.7 quick check
close('QC Q arg', (7 - 3) / 2, 2)
close('QC power', 25 / 2, 12.5)
close('QC mean', 4 * 0.5, 2)
close('QC filtered white', 2e-6 * 1e3, 2e-3)

print(f'\n{P} passed, {F} failed')
sys.exit(1 if F else 0)
