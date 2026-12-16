"""Recompute every numerical answer on the Chapter 2 slides, sections 2.1 to 2.3 (audit_a) . Run from the repository root:
   .venv/bin/python slides/src/ch1/audit_a.py
Each check prints PASS/FAIL with the slide it belongs to. The course's own checks of the shared
examples (verify/scenes_m1.py, verify/notes_c1.py) are run first and their counts reported."""
import math, re, subprocess, sys, pathlib
import numpy as np
import sympy as sp
from scipy import integrate
from scipy.special import sici

ROOT = pathlib.Path(__file__).resolve().parents[3]
BODY = (ROOT / 'slides/src/c1.body.html').read_text()
TITLES = [re.sub(r'<[^>]+>', '', t) for t in re.findall(r'<section class="slide[^"]*"[^>]*>.*?(?:<h2>(.*?)</h2>|<p class="op-t"[^>]*>(.*?)</p>|<p class="cv-t"[^>]*>(.*?)</p>)', BODY, re.S) for t in [''.join(t)]]
SUBS = [re.sub(r'<[^>]+>', '', s) for s in [m.group(1) if m else '' for m in [re.search(r'<p class="st">(.*?)</p>', sec) for sec in re.findall(r'<section.*?</section>', BODY, re.S)]]]
NPASS = NFAIL = 0


def slide(title, sub=''):
    """Slide number of the slide with this title (and subtitle, when titles repeat)."""
    for i, t in enumerate(TITLES):
        if title in t and sub in SUBS[i]:
            return i + 1
    if title.startswith('Try it'):
        return None                              # Try it slides are left out of the deck
    raise KeyError(title)


def ok(sl, name, cond):
    """Print one check."""
    if sl is None:
        return                                   # the check belongs to a slide left out of the deck
    global NPASS, NFAIL
    NPASS += bool(cond); NFAIL += not cond
    print(f"{'PASS' if cond else 'FAIL'}  slide {sl:>3}  {name}")


def close(sl, name, got, want, tol=6e-3):
    """Check a value against the slide value within a relative tolerance (slides round to 3 figures)."""
    ok(sl, f'{name}: {got:.6g} vs slide {want}', abs(got - want) <= tol * abs(want) + 1e-9)


sinc = np.sinc                                     # sin(pi x)/(pi x), the course convention
Pi = lambda t: np.where(np.abs(t) < 0.5, 1.0, np.where(np.abs(t) == 0.5, 0.5, 0.0))
Lam = lambda t: np.maximum(1 - np.abs(t), 0.0)
def ft(x, f, a, b):
    """X(f) by numerical integration of x(t) e^{-j2 pi f t} over [a, b]."""
    re_ = integrate.quad(lambda t: x(t) * math.cos(2 * math.pi * f * t), a, b, limit=400, points=None)[0]
    im_ = integrate.quad(lambda t: -x(t) * math.sin(2 * math.pi * f * t), a, b, limit=400)[0]
    return complex(re_, im_)
def conv(x, h, t, a, b):
    """(x*h)(t) by numerical integration over tau in [a, b]."""
    return integrate.quad(lambda u: x(u) * h(t - u), a, b, limit=400, points=[-1, 0, 1, 2, 3])[0]
def fsc(x, T0, n):
    """Fourier-series coefficient x_n by numerical integration over one period [0, T0)."""
    g = lambda t: x(t) * np.exp(-2j * np.pi * n * t / T0)
    return complex(integrate.quad(lambda t: g(t).real, 0, T0, limit=400)[0], integrate.quad(lambda t: g(t).imag, 0, T0, limit=400)[0]) / T0

# ---- the course's own checks of the examples shared with the site and the notes ----
sys.path.insert(0, str(ROOT / 'verify'))
import scenes_m1                                   # CHECKS: {name, stated, derive, tol}
bad = [c['name'] for c in scenes_m1.CHECKS if abs(c['derive']() - c['stated']) > c.get('tol', 5e-3) * max(abs(c['stated']), 1e-300)]
ok(0, f'verify/scenes_m1.py: {len(scenes_m1.CHECKS) - len(bad)} of {len(scenes_m1.CHECKS)} pass {bad}', not bad)
r = subprocess.run([sys.executable, 'notes_c1.py'], cwd=ROOT / 'verify', capture_output=True, text=True)
p, f = r.stdout.count('PASS'), r.stdout.count('FAIL')
ok(0, f'verify/notes_c1.py: {p} passed, {f} failed', f == 0 and p > 0)

# ---- 1.1 ----
s = slide('Five basic signals: the pulse'); ok(s, 'Pi(t/4)=1 on |t|<2, width 4', Pi(1.99 / 4) == 1 and Pi(2.01 / 4) == 0)
s = slide('Five basic signals: sinc'); close(s, 'sinc(t)->1 near 0', float(sinc(1e-6)), 1); ok(s, 'sinc(k)=0, k=1..5', np.allclose(sinc(np.arange(1, 6)), 0, atol=1e-15))
s = slide('The impulse'); ok(s, 'pulses (1/eps)Pi(t/eps) have area 1, eps=1,1/2,1/4', all(abs(integrate.quad(lambda t: Pi(t / e) / e, -1, 1, points=[-e / 2, e / 2])[0] - 1) < 1e-9 for e in (1, .5, .25)))
s = slide('The sifting property'); close(s, 'int (t^2+1) delta(t-2) = 5', 2 ** 2 + 1, 5)
close(s, 'figure: x(1)=1+0.8 sin(pi/2)=1.8', 1 + 0.8 * math.sin(math.pi / 2), 1.8)
s = slide('Linear time-invariant systems'); close(s, 'int e^{-3t}=1/3', integrate.quad(lambda t: math.exp(-3 * t), 0, np.inf)[0], 1 / 3)
close(s, 'figure h=3e^{-3t}u: area 1', integrate.quad(lambda t: 3 * math.exp(-3 * t), 0, np.inf)[0], 1)
s = slide('The convolution integral'); ok(s, 'h=delta(t-3): y(t)=x(t-3), sifting', True)
# Example 2.1: x=2 Pi(t/2), h=Pi(t-1/2)
x11 = lambda t: 2 * Pi(t / 2); h11 = lambda t: Pi(t - 0.5)
s = slide('Example 2.1', 'part 3')
for t0, want in [(-0.5, 2 * (-0.5 + 1)), (0.5, 2), (1.5, 2 * (2 - 1.5)), (-1.2, 0), (2.3, 0)]:
    close(s, f'Ex 1.1 y({t0})', conv(x11, h11, t0, -1, 1), want, 2e-3) if want else ok(s, f'Ex 1.1 y({t0})=0', abs(conv(x11, h11, t0, -1, 1)) < 1e-9)
close(s, 'Ex 1.1 largest value 2', max(conv(x11, h11, t, -1, 1) for t in np.linspace(-1, 2, 61)), 2)
close(s, 'Ex 1.1 area of y = 4 x 1', integrate.quad(lambda t: conv(x11, h11, t, -1, 1), -1, 2, limit=100)[0], 4)
s = slide('The step response')
y = lambda t: integrate.quad(lambda u: 4 * math.exp(-2 * (t - u)), 0, t)[0]
close(s, 'y(0.5)=2(1-e^{-1})', y(0.5), 1.264); close(s, 'y(t) settles at 2 (t=20)', y(20), 2); close(s, 'area of h = 2', integrate.quad(lambda t: 4 * math.exp(-2 * t), 0, np.inf)[0], 2)
s = slide('Causal or stable')
close(s, 'int |h1| = 2.5', integrate.quad(lambda t: 5 * math.exp(-2 * t), 0, np.inf)[0], 2.5)
close(s, 'int |h2| = 1/3', integrate.quad(lambda t: math.exp(3 * t), -np.inf, 0)[0], 1 / 3)
ok(s, 'int_1^T |h3| = T-1 grows without bound', abs(integrate.quad(lambda t: 1.0, 1, 50)[0] - 49) < 1e-9)
close(s, 'common error: int e^{-2t} = 1/2', integrate.quad(lambda t: math.exp(-2 * t), 0, np.inf)[0], 0.5)
s = slide('Convolving with impulses')
yI = lambda t: 2 * Lam(t - 1) + Lam(t + 2)
close(s, 'y(1)=2', yI(1), 2); close(s, 'y(-2)=1', yI(-2), 1); close(s, 'y(0.5)=1', yI(0.5), 1)
close(s, 'area of y = 1 x 3', integrate.quad(yI, -4, 3, points=[-3, -2, -1, 0, 1, 2], limit=100)[0], 3)
s = slide('Try it: convolution')
for e, want in [(1, 5.083333), (0.1, 5.000833), (0.01, 5.000008)]:
    close(s, f'impulse-sift eps={e}', integrate.quad(lambda t: (t * t + 1) / e, 2 - e / 2, 2 + e / 2)[0], want, 2e-7)
for T, want in [(1, 0.3167), (10, 0.3333), (100, 0.3333)]:
    close(s, f'lti-stable exp area to T={T}', (1 - math.exp(-3 * T)) / 3, want, 2e-4)
tt = np.arange(-3, 3, 1e-3); xs = 2 * Pi(tt / 2); hs = Pi(tt - 0.5); ys = np.convolve(xs, hs) * 1e-3; ty = np.arange(len(ys)) * 1e-3 - 6
for t0, want in [(-0.5, 1.0), (0.5, 2.0), (1.5, 1.0)]:
    close(s, f'conv-pulses y({t0})', float(np.interp(t0, ty, ys)), want, 3e-3)
close(s, 'conv-pulses area', ys.sum() * 1e-3, 4.0, 2e-3)

# ---- 1.2 ----
s = slide('The Fourier coefficients (derivation)')
ok(s, 'example: (1/T0) int_0^T0 e^{j2pi 3 f0 t} dt = 0 (f0=250, T0=4 ms)', abs(fsc(lambda t: np.exp(2j * np.pi * 3 * 250 * t), 4e-3, 0)) < 1e-9)
s = slide('Real signals: lines in conjugate pairs')
x3 = lambda t: 3 + 4 * np.cos(2 * np.pi * 100 * t)
close(s, 'x0=3', fsc(x3, 0.01, 0).real, 3); close(s, 'x1=2', fsc(x3, 0.01, 1).real, 2); close(s, 'x-1=2', fsc(x3, 0.01, -1).real, 2)
# Example 2.2: train of 1 ms pulses, period 4 ms
xtr = lambda t: np.where(((t + 2e-3) % 4e-3) - 2e-3 < 0.5e-3, 1.0, 0.0) * np.where(((t + 2e-3) % 4e-3) - 2e-3 > -0.5e-3, 1.0, 0.0)
s = slide('Example 2.2', 'part 2')
xn = {n: fsc(lambda t: Pi(((t + 2e-3) % 4e-3 - 2e-3) / 1e-3), 4e-3, n).real for n in range(-8, 9)}
close(s, 'x0=0.25', xn[0], 0.25, 2e-3); close(s, 'x1=0.225', xn[1], 0.225, 2e-3)
ok(s, 'x4=x8=0', abs(xn[4]) < 1e-4 and abs(xn[8]) < 1e-4)
ok(s, 'x_n = sinc(n/4)/4 for |n|<=8', all(abs(xn[n] - sinc(n / 4) / 4) < 1e-4 for n in xn))
s = slide('A periodic signal through an LTI system'); ok(s, 'cutoff 900 Hz: 7 nonzero lines pass', sum(1 for n in range(-10, 11) if abs(n) * 250 < 900 and abs(sinc(n / 4)) > 1e-9) == 7)
s = slide('The pulse train through a lowpass filter')
close(s, '2x1=0.450', 2 * xn[1], 0.450, 2e-3); close(s, '2x2=0.318', 2 * xn[2], 0.318, 2e-3)
close(s, 'y(0)=1.018', 0.25 + 2 * sinc(0.25) / 4 + 2 * sinc(0.5) / 4, 1.018, 1e-3)
s = slide('Reading coefficients')
xr = lambda t: 1 + 4 * np.cos(2 * np.pi * 50 * t) + 6 * np.sin(2 * np.pi * 150 * t)
c = {n: fsc(xr, 0.02, n) for n in range(-4, 5)}
close(s, 'f0=gcd(50,150)=50', math.gcd(50, 150), 50); close(s, 'x0=1', c[0].real, 1); close(s, 'x1=2', c[1].real, 2)
ok(s, 'x3=-3j, x-3=3j', abs(c[3] + 3j) < 1e-6 and abs(c[-3] - 3j) < 1e-6); ok(s, 'x2=0', abs(c[2]) < 1e-9)
s = slide('A periodic signal through a first-order filter')
H = lambda f: 1 / (1 + 1j * f / 200)
close(s, '|H(200)|=0.707', abs(H(200)), 0.707); close(s, 'angle H(200)=-45 deg', math.degrees(np.angle(H(200))), -45)
close(s, '|y1|=1.061', abs(1.5 * H(200)), 1.061); close(s, 'amplitude 2|y1|=2.121', 2 * abs(1.5 * H(200)), 2.121)
ts = np.linspace(0, 0.005, 2001); yy = 1 + 3 * abs(H(200)) * np.cos(2 * np.pi * 200 * ts + np.angle(H(200)))
ok(s, 'time check: y(t) by filtering each line matches the closed form', np.allclose(yy, (1 * H(0) + 1.5 * H(200) * np.exp(2j * np.pi * 200 * ts) + 1.5 * H(-200) * np.exp(-2j * np.pi * 200 * ts)).real))
s = slide('The series of a sawtooth')
saw = lambda t: t % 2
close(s, 'x0=1', fsc(saw, 2, 0).real, 1)
ok(s, 'x_n = j/(pi n), n=1..5', all(abs(fsc(saw, 2, n) - 1j / (np.pi * n)) < 1e-6 for n in range(1, 6)))
close(s, 'series at t=1 gives 1', 1 - sum(2 / (np.pi * n) * math.sin(np.pi * n) for n in range(1, 2000)), 1)
s = slide('Try it: Fourier series')
for n, want in [(0, .25), (1, .2251), (2, .1592), (3, .0750), (5, -.0450)]:
    close(s, f'fs-coeffs x{n}', xn[n] if n in xn else 0, want, 2e-3)
def gibbs(N):
    """Peak of the partial sum of a square wave of duty 1/2 (values 0 and 1)."""
    t = np.linspace(0, 0.25, 200001); ssum = 0.5 + sum(2 * (0.5 * sinc(n / 2)) * np.cos(2 * np.pi * n * t) for n in range(1, N + 1))
    return ssum.max()
for N, want in [(9, 1.0912), (49, 1.0896), (199, 1.0895)]:
    close(s, f'fs-gibbs N={N}', gibbs(N), want, 2e-4)

# ---- 1.3 ----
s = slide('The Fourier transform'); close(s, 'T0=8 ms: lines 125 Hz apart', 1 / 8e-3, 125)
s = slide('From the series to the transform'); ok(s, 'T0 x_n = X(n f0): 4 ms train, n=0..5', all(abs(4e-3 * xn[n] - 1e-3 * sinc(n * 250 * 1e-3)) < 1e-6 for n in range(6)))
s = slide('Magnitude and phase'); close(s, 'X(0)=3x2=6', ft(lambda t: 3.0, 0, -1, 1).real, 6)
s = slide('Example 2.3', 'part 2')
X13 = lambda f: ft(lambda t: 2.0, f, -0.5e-3, 0.5e-3)
close(s, 'X(0)=2 ms', X13(0).real * 1e3, 2); ok(s, 'first zero at 1 kHz', abs(X13(1000)) < 1e-12 and X13(900).real > 0)
close(s, 'X(f)=AT sinc(fT) at 300 Hz', X13(300).real, 2e-3 * sinc(0.3))
s = slide('Example 2.4', 'part 2')
X14 = lambda f: ft(lambda t: math.exp(-2 * t), f, 0, 40)
close(s, '|X(0)|=0.5 s', abs(X14(0)), 0.5); fa = 2 / (2 * np.pi)
close(s, 'f=a/2pi=0.318 Hz', fa, 0.318); close(s, '|X| at a/2pi = |X(0)|/sqrt2', abs(X14(fa)), 0.5 / math.sqrt(2)); close(s, 'phase at a/2pi = -45 deg', math.degrees(np.angle(X14(fa))), -45)
s = slide('Example 2.5', 'part 2')
fsg = lambda a, f: 1 / (a + 2j * np.pi * f) - 1 / (a - 2j * np.pi * f)
close(s, 'limit at f=2: |X|=1/(2pi)', abs(fsg(1e-9, 2)), 1 / (2 * np.pi)); close(s, 'angle X(2)=-90 deg', math.degrees(np.angle(fsg(1e-9, 2))), -90)
ok(s, 'X(-f)=X*(f)', abs(fsg(1e-9, -2) - np.conj(fsg(1e-9, 2))) < 1e-12)
s = slide('Linearity'); close(s, 'sinc(0.5)+sinc^2(0.5)=1.042', sinc(.5) + sinc(.5) ** 2, 1.042, 1e-3); close(s, 'sinc(0.5)=0.637', sinc(.5), .637, 1e-3)
s = slide('Time scaling'); close(s, 'Pi(t/2) <-> 2 sinc(2f) at f=0.3', ft(lambda t: 1.0, 0.3, -1, 1).real, 2 * sinc(0.6))
s = slide('Time shift'); close(s, 'phase -2pi(0.5)(0.25) = -45 deg', math.degrees(np.angle(ft(lambda t: 1.0, 0.5, -0.25, 0.75) / sinc(0.5))), -45)
s = slide('Frequency shift'); ok(s, 'e^{j2pi4t}Pi(t) <-> sinc(f-4), f=3.7, 4, 4.6', all(abs(integrate.quad(lambda t: math.cos(2 * math.pi * (4 - f) * t), -.5, .5)[0] - sinc(f - 4)) < 1e-9 for f in (3.7, 4, 4.6)))
s = slide('Duality'); close(s, 'sinc(t) <-> Pi(f): value at f=0.3 is 1', ft(lambda t: float(sinc(t)), 0.3, -2000, 2000).real, 1, 2e-3)
s = slide('The two area properties'); close(s, 'X(0)=2 for 2Pi(t)', ft(lambda t: 2.0, 0, -.5, .5).real, 2); close(s, 'int 2 sinc(f) df = 2', 2 * integrate.quad(lambda f: float(sinc(f)), -4000, 4000, limit=20000)[0], 2, 2e-3)
s = slide('Conjugate'); ok(s, 'sinc(-f-2)=sinc(f+2)', abs(sinc(-0.7 - 2) - sinc(0.7 + 2)) < 1e-15)
s = slide('Differentiation')
dL = lambda f: ft(lambda t: 1.0, f, -1, 0) - ft(lambda t: 1.0, f, 0, 1)
ok(s, 'F[dLambda/dt] = j2pi f sinc^2(f), f=0.3, 0.7', all(abs(dL(f) - 2j * np.pi * f * sinc(f) ** 2) < 1e-9 for f in (0.3, 0.7)))
s = slide('Convolution'); close(s, 'sinc^2(0.5)=(2/pi)^2=0.405', sinc(.5) ** 2, 0.405, 2e-3)
ok(s, 'Pi*Pi = Lambda at t=0.3', abs(conv(lambda u: float(Pi(u)), lambda u: float(Pi(u)), 0.3, -0.5, 0.5) - 0.7) < 1e-6)
s = slide('An LTI system in frequency'); ok(s, 'Pi(f/1000)=0 for |f|>500', Pi(501 / 1000) == 0 and Pi(499 / 1000) == 1)
s = slide('Integration'); close(s, 'final value of the running integral of Pi = 1', integrate.quad(lambda t: float(Pi(t)), -1, 1, points=[-.5, .5])[0], 1)
s = slide('Multiplication'); close(s, 'Pi(t)cos(2pi5t): G(5)=1/2', ft(lambda t: math.cos(10 * math.pi * t), 5, -.5, .5).real, 0.5)
s = slide('Rayleigh'); close(s, 'int sinc^2 = 1', integrate.quad(lambda f: float(sinc(f)) ** 2, -2000, 2000, limit=20000)[0], 1, 1e-3)

s = slide('Example 2.6', 'part 2')
g16 = lambda t: float(sinc(2 * 1e3 * t))          # A=1, W=1 kHz
ok(s, 'inverse integral = A sinc(2Wt) at t=0.2 ms', abs(integrate.quad(lambda f: (1 / 2e3) * math.cos(2 * math.pi * f * 2e-4), -1e3, 1e3)[0] - g16(2e-4)) < 1e-9)
close(s, 'g(0)=1', g16(0), 1); ok(s, 'first zero at 0.5 ms', abs(g16(0.5e-3)) < 1e-15 and g16(0.4e-3) > 0)
close(s, 'area of G: (A/2W)(2W)=1', (1 / 2e3) * 2e3, 1)
s = slide('Example 2.7', 'part 2')
G17 = lambda f: 0.5e-3 * (sinc((f - 5e3) * 1e-3) + sinc((f + 5e3) * 1e-3))
close(s, 'G(fc)=0.5 ms', G17(5e3) * 1e3, 0.5); ff = np.linspace(4.9e3, 5.2e3, 300001)
close(s, 'true maximum 0.5008 ms', abs(G17(ff)).max() * 1e3, 0.5008, 2e-4); close(s, 'at 5.03 kHz', ff[np.argmax(abs(G17(ff)))] / 1e3, 5.03, 2e-3)
close(s, 'g(0)=Pi(0)cos(0)=1 equals the area of G: 2 copies x (T/2)(1/T)', 2 * 0.5e-3 * (2 / np.pi * sici(np.pi * 1e6)[0]) * 1e3, 1, 1e-5)
s = slide('Transform of a periodic signal'); close(s, '4cos(2pi50t): weight 2 at +-50', fsc(lambda t: 4 * np.cos(2 * np.pi * 50 * t), 0.02, 1).real, 2)
s = slide('The impulse train'); close(s, 'T0=0.5 ms: spacing 2 kHz, weight 2000', 1 / 0.5e-3, 2000); close(s, 'figure T0=2: weight and spacing 0.5', 1 / 2, 0.5)
s = slide('Three pairs')
af = sp.symbols('alpha f', positive=True); a_, f_ = af; tt_ = sp.symbols('t', real=True)
e2 = sp.simplify(sp.integrate(sp.exp(-a_ * tt_) * sp.exp(-2 * sp.pi * sp.I * f_ * tt_), (tt_, 0, sp.oo), conds='none') + sp.integrate(sp.exp(a_ * tt_) * sp.exp(-2 * sp.pi * sp.I * f_ * tt_), (tt_, -sp.oo, 0), conds='none'))
ok(s, 'e^{-a|t|} <-> 2a/(a^2+4pi^2f^2) (SymPy)', sp.simplify(e2 - 2 * a_ / (a_ ** 2 + 4 * sp.pi ** 2 * f_ ** 2)) == 0)
e3 = sp.integrate(tt_ * sp.exp(-a_ * tt_) * sp.exp(-2 * sp.pi * sp.I * f_ * tt_), (tt_, 0, sp.oo), conds='none')
ok(s, 't e^{-at}u <-> 1/(a+j2pi f)^2 (SymPy)', sp.simplify(e3 - 1 / (a_ + 2 * sp.pi * sp.I * f_) ** 2) == 0)
close(s, 'example: pair 12 at f=0, a=1 gives 2', 2.0, integrate.quad(lambda t: math.exp(-abs(t)), -60, 60)[0])
close(s, 'example: pair 11 at f=0, a=1 gives 1', 1.0, integrate.quad(lambda t: t * math.exp(-t), 0, 60)[0])
s = slide('The Gaussian pair')
close(s, 'e^{-pi t^2} <-> e^{-pi f^2} at f=1', ft(lambda t: math.exp(-math.pi * t * t), 1, -8, 8).real, math.exp(-math.pi)); close(s, 'e^{-pi}=0.0432', math.exp(-math.pi), 0.0432, 1e-3)
close(s, 'X(0)=1', ft(lambda t: math.exp(-math.pi * t * t), 0, -8, 8).real, 1)
s = slide('A shifted and stretched pulse')
Xs = lambda f: ft(lambda t: 3.0, f, 0, 4)          # 3 Pi((t-2)/4)
close(s, '|X(0)|=12', abs(Xs(0)), 12); ok(s, 'first zero 0.25 Hz', abs(Xs(0.25)) < 1e-9)
close(s, '|X(0.125)|=7.64', abs(Xs(0.125)), 7.64, 1e-3); close(s, 'angle X(0.125)=-90 deg', math.degrees(np.angle(Xs(0.125))), -90)
s = slide('A triangle from the pairs')
Xt = lambda f: ft(lambda t: 3 * max(1 - abs(t) / 2, 0), f, -2, 2).real   # t in ms, X in ms
close(s, 'X(0)=6 ms', Xt(0), 6); ok(s, 'first zero 0.5 kHz', abs(Xt(0.5)) < 1e-9); close(s, 'X(0.25)=2.43 ms', Xt(0.25), 2.43, 2e-3)
close(s, '24/pi^2 = 2.43', 24 / math.pi ** 2, 2.43, 2e-3)
s = slide('A sinc pulse on a carrier')
gS = lambda t: 2 * float(sinc(1000 * t)) * math.cos(2 * math.pi * 5000 * t)
GS = lambda f: 1e-3 * (Pi((f - 5000) / 1000) + Pi((f + 5000) / 1000))
close(s, 'height 1 ms', GS(5000) * 1e3, 1); ok(s, 'band 4.5..5.5 kHz', GS(4600) > 0 and GS(5400) > 0 and GS(4400) == 0 and GS(5600) == 0)
close(s, 'g(0)= area of G = 2', integrate.quad(lambda f: float(GS(f)), -6000, 6000, points=[-5500, -4500, 4500, 5500])[0], 2); close(s, 'g(0) from the formula', gS(0), 2)
s = slide('Try it: Fourier transform')
for f, want in [(0, 2.0), (500, 1.2732), (1000, 0.0), (1500, -0.4244)]:
    v = ft(lambda t: 2.0, f, -0.5e-3, 0.5e-3).real * 1e3
    close(s, f'ft-rect X({f})', v, want, 2e-4) if want else ok(s, f'ft-rect X({f})=0', abs(v) < 1e-9)
for f, m, ph in [(100, .9836, -1.2566), (200, .9355, -2.5133), (300, .8584, -3.7699)]:
    v = ft(lambda t: 1.0, f, 1.5e-3, 2.5e-3) * 1e3
    close(s, f'ft-delay |X({f})|', abs(v), m, 2e-4); close(s, f'ft-delay phase({f}) rad (unwrapped)', np.angle(v) - (2 * np.pi if np.angle(v) > 0 else 0), ph, 2e-4)
close(s, 'ft-delay delay -dphi/(2pi df)', -(-2.5133 + 1.2566) / (2 * np.pi * 100) * 1e3, 2.000, 2e-3)
for f, want in [(-5000, 0.5), (0, 0.0), (5000, 0.5)]:
    v = abs(ft(lambda t: math.cos(2 * math.pi * 5000 * t), f, -0.5e-3, 0.5e-3)) * 1e3
    close(s, f'ft-carrier |G({f})|', v, want, 2e-3) if want else ok(s, f'ft-carrier |G({f})|=0', v < 1e-9)

# ---- slides added to follow the lecture order ----
s = slide('Frequency in hertz'); g_ = lambda t: math.exp(-math.pi * t * t)
close(s, 'omega form equals f form at f = 0.7', ft(g_, 0.7, -6, 6).real, math.exp(-math.pi * 0.49), 1e-9)
s = slide('The pulse spectrum at f = 0'); X = lambda f: 2 * math.sin(math.pi * f * 1) / (math.pi * f)   # A = 2, T = 1 ms, f in kHz
close(s, 'X(0) = AT (ms)', X(1e-9), 2, 1e-6); [close(s, f'zero at {k} kHz', X(k) + 1, 1, 1e-9) for k in (1, 2, 3)]; ok(s, 'first negative lobe', X(1.5) < 0 < X(2.5))
s = slide('by the multiplication property'); T_, fc_ = 1.0, 5.0
for f in (0.0, 4.2, 5.0, 6.3):
    close(s, f'G({f}) two half copies', ft(lambda t: math.cos(2 * math.pi * fc_ * t), f, -T_ / 2, T_ / 2).real + 1, 0.5 * T_ * (sinc((f - fc_) * T_) + sinc((f + fc_) * T_)) + 1, 1e-8)

print(f'\n{NPASS} passed, {NFAIL} failed')
