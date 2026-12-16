"""Recompute every numerical answer on the Chapter 1 (Part 2) slides. Run from the repository root:
   .venv/bin/python slides/src/ch1/audit_b.py
Each check prints PASS/FAIL with the slide it belongs to. The course's own checks of the shared
examples (verify/scenes_m1.py, verify/notes_c1.py) run first and their counts are reported."""
import math, re, subprocess, sys, pathlib, warnings
import numpy as np
import sympy as sp
from scipy import integrate, optimize
from scipy.signal import hilbert
warnings.filterwarnings('ignore', category=integrate.IntegrationWarning)   # the sinc integrals converge slowly; their values are checked

ROOT = pathlib.Path(__file__).resolve().parents[3]
BODY = (ROOT / 'slides/src/c1.body.html').read_text()
SECS = re.findall(r'<section class="slide[^"]*"[^>]*>.*?</section>', BODY, re.S)
TITLES = [re.sub(r'<[^>]+>', '', (re.search(r'<h2>(.*?)</h2>|<p class="op-t"[^>]*>(.*?)</p>|<p class="cv-t"[^>]*>(.*?)</p>', s, re.S) or [''])[0]) for s in SECS]
SUBS = [re.sub(r'<[^>]+>', '', m.group(1)) if m else '' for m in [re.search(r'<p class="st">(.*?)</p>', s) for s in SECS]]
NPASS = NFAIL = 0


def slide(title, sub=''):
    """Slide number of the slide with this title (and subtitle, when titles repeat)."""
    for i, t in enumerate(TITLES):
        if title in t and sub in SUBS[i]:
            return i + 1
    if title.startswith(('Try it', 'Quick check', 'Projects to try')):
        return None                              # these slide kinds are left out of the deck
    raise KeyError(title + ' / ' + sub)


def ok(sl, name, cond):
    """Print one check."""
    if sl is None:
        return                                   # the check belongs to a slide left out of the deck
    global NPASS, NFAIL
    NPASS += bool(cond); NFAIL += not cond
    print(f"{'PASS' if cond else 'FAIL'}  slide {sl:>3}  {name}")


def close(sl, name, got, want, tol=6e-3):
    """Check a value against the slide value within a relative tolerance (slides round to 3 or 4 figures)."""
    ok(sl, f'{name}: {got:.6g} vs slide {want}', abs(got - want) <= tol * abs(want) + 1e-12)


sinc = np.sinc                                   # numpy's sinc is sin(pi x)/(pi x), the course convention
pi = np.pi
quad = lambda f, a, b, **k: integrate.quad(f, a, b, **{'limit': 2000, **k})[0]


def ft(x, f, a, b):
    """X(f) = integral of x(t) e^{-j2 pi f t} dt over (a, b), by quadrature of the real and imaginary parts."""
    re_ = quad(lambda t: x(t) * np.cos(2 * pi * f * t), a, b)
    im_ = quad(lambda t: -x(t) * np.sin(2 * pi * f * t), a, b)
    return re_ + 1j * im_


def fft_hilbert(x):
    """Hilbert transform of samples x by multiplying the FFT by -j sgn(f)."""
    X = np.fft.fft(x); f = np.fft.fftfreq(len(x))
    return np.real(np.fft.ifft(-1j * np.sign(f) * X))


# ---- the course's own checks of the examples shared with the site and the notes ----
sys.dont_write_bytecode = True                     # leave no cache in verify/
sys.path.insert(0, str(ROOT / 'verify'))
import scenes_m1                                   # CHECKS: {name, stated, derive, tol}
bad = [c['name'] for c in scenes_m1.CHECKS if abs(c['derive']() - c['stated']) > c.get('tol', 5e-3) * max(abs(c['stated']), 1e-300)]
ok(0, f'verify/scenes_m1.py: {len(scenes_m1.CHECKS) - len(bad)} of {len(scenes_m1.CHECKS)} pass {bad}', not bad)
r = subprocess.run([sys.executable, '-B', 'notes_c1.py'], cwd=ROOT / 'verify', capture_output=True, text=True)  # -B: no cache
p_, f_ = r.stdout.count('PASS'), r.stdout.count('FAIL')
ok(0, f'verify/notes_c1.py: {p_} passed, {f_} failed', f_ == 0 and p_ > 0)

# ================= 1.4 filters and bandwidth =================
s = slide('Ideal filters'); close(s, 'bandpass 2<|f|<5 kHz bandwidth (kHz)', 5 - 2, 3)
s = slide('Bandwidth of a signal'); close(s, 'band 18<|f|<22 kHz bandwidth (kHz)', 22 - 18, 4)
s = slide('Practical filters')
bw = lambda f: 1 / np.sqrt(1 + (f / 2) ** 10)
cheb = lambda f: 1 / np.sqrt(1 + 0.25 * np.cosh(5 * np.arccosh(max(f / 1.9326, 1))) ** 2) if f > 1.9326 else 1 / np.sqrt(1 + 0.25 * np.cos(5 * np.arccos(f / 1.9326)) ** 2)
close(s, 'Butterworth |H(2 kHz)|', bw(2), 1 / math.sqrt(2), 1e-6)
close(s, 'Chebyshev |H(2 kHz)| (same 3 dB edge)', cheb(2.0), 1 / math.sqrt(2), 2e-3)
close(s, 'Chebyshev ripple 10 log10(1 + eps^2), eps = 0.5 (dB)', 10 * math.log10(1.25), 0.97)
s = slide('Main lobe and null-to-null')
z = optimize.brentq(lambda f: sinc(f * 0.5e-3), 1500, 2500)
close(s, 'first zero of sinc(fT), T = 0.5 ms (Hz)', z, 2000, 1e-6)
close(s, 'null-to-null on a carrier 2/T (kHz)', 2 / 0.5e-3 / 1e3, 4)
fp = lambda f: abs(0.5 * sinc((f - 100e3) * 0.5e-3) + 0.5 * sinc((f + 100e3) * 0.5e-3))
close(s, 'zeros at 98 and 102 kHz on 100 kHz (|X| there ~ 0)', 1 + fp(98e3) + fp(102e3), 1, 1e-9)

H8 = lambda f: 1 / np.sqrt(1 + (f / 1e4) ** 2)
s = slide('Example 1.8', 'part 2')
f0 = optimize.brentq(lambda f: H8(f) ** 2 - 0.5, 1, 1e6); close(s, '3 dB edge (Hz)', f0, 1e4, 1e-9)
close(s, '|H(1e4)|', H8(1e4), 0.707, 1e-3); close(s, '20 log10 0.707 (dB)', 20 * math.log10(H8(1e4)), -3.01, 1e-3)
f6 = optimize.brentq(lambda f: H8(f) - 0.5, 1, 1e6); close(s, '6 dB point (kHz)', f6 / 1e3, 17.3, 2e-3)
close(slide('Example 1.8', 'part 1'), '10 log10(1/2) (dB)', 10 * math.log10(0.5), -3.01, 1e-3)
ok(slide('Example 1.8', 'part 1'), 'H peaks at f = 0, so lowpass', H8(0) == 1 and H8(1e5) < H8(1e3))

s1, s2 = slide('Example 1.9', 'part 1'), slide('Example 1.9', 'part 2')
den = quad(lambda f: 1.0, -100, 100); num = quad(lambda f: f * f, -100, 100)
close(s1, 'denominator (Hz)', den, 200); close(s2, 'numerator (Hz^3)', num, 2 / 3 * 1e6)
close(s2, 'W_rms^2 (Hz^2)', num / den, 3333, 2e-4); close(s2, 'W_rms (Hz)', math.sqrt(num / den), 57.74, 1e-4)

s = slide('Duration and bandwidth: the scaling property')
x0 = lambda t: np.exp(-t) * (t >= 0)                                   # a test signal with X(f) = 1/(1 + j2 pi f)
X0 = lambda f: 1 / (1 + 2j * pi * f)
for a_ in (3.0, -2.0):
    lo, hi = (0, 40 / abs(a_)) if a_ > 0 else (-40 / abs(a_), 0)
    got = ft(lambda t: x0(a_ * t), 0.37, lo, hi); want = X0(0.37 / a_) / abs(a_)
    ok(s, f'x(at) <-> X(f/a)/|a| for a = {a_}: {got:.6f} vs {want:.6f}', abs(got - want) < 1e-6)
s = slide('Duration and bandwidth: the time-bandwidth product')
u3 = optimize.brentq(lambda u: sinc(u) - 1 / math.sqrt(2), 0.1, 0.9); close(s, 'sinc(u) = 1/sqrt2 at u', u3, 0.443, 1e-3)
close(s, 'first zero of a 1 us pulse (MHz)', 1 / 1e-6 / 1e6, 1)
ok(s, 'T x (1/T) = 1 for T = 2, 1, 0.5 ms', all(abs(T * (1 / T) - 1) < 1e-12 for T in (2e-3, 1e-3, 0.5e-3)))

H2 = lambda f: 1 / np.sqrt(1 + (f / 5000) ** 4)
s1, s2 = slide('A second-order Butterworth filter', 'part 1'), slide('A second-order Butterworth filter', 'part 2')
close(s1, '3 dB edge (kHz)', optimize.brentq(lambda f: H2(f) ** 2 - 0.5, 1, 1e6) / 1e3, 5, 1e-9)
close(s1, '|H| = 1/2 point (kHz)', optimize.brentq(lambda f: H2(f) - 0.5, 1, 1e6) / 1e3, 6.58, 1e-3)
close(s1, '3^(1/4)', 3 ** 0.25, 1.316, 1e-3)
close(s2, 'first order |H| = 1/2 point (kHz)', optimize.brentq(lambda f: 1 / np.sqrt(1 + (f / 5000) ** 2) - 0.5, 1, 1e6) / 1e3, 8.66, 1e-3)
close(s2, 'check |H(6580)|^2', H2(6580) ** 2, 0.25, 2e-3)
close(s2, 'first order also 0.707 at 5 kHz', 1 / math.sqrt(2), 0.707, 1e-3)

s1, s2 = slide('RMS bandwidth of a triangle', 'part 1'), slide('RMS bandwidth of a triangle', 'part 2')
G = lambda f: max(0.0, 1 - abs(f) / 50)
d = quad(lambda f: G(f) ** 2, -50, 50, points=[0]); n_ = quad(lambda f: f * f * G(f) ** 2, -50, 50, points=[0])
close(s1, 'denominator', d, 100 / 3, 1e-6); close(s1, 'numerator', n_, 25000 / 3, 1e-6)
close(s1, '1/3 - 1/2 + 1/5', 1 / 3 - 1 / 2 + 1 / 5, 1 / 30, 1e-9)
close(s2, 'W_rms (Hz)', math.sqrt(n_ / d), 15.81, 1e-3); close(s2, 'ratio = 250', n_ / d, 250, 1e-6)
close(s2, 'flat band 50/sqrt3 (Hz)', 50 / math.sqrt(3), 28.87, 1e-3)

s1, s2 = slide('Bandwidth of a fast pulse', 'part 1'), slide('Bandwidth of a fast pulse', 'part 2')
close(s1, '1/T, T = 50 us (kHz)', optimize.brentq(lambda f: sinc(f * 50e-6), 15e3, 25e3) / 1e3, 20, 1e-9)
close(s1, '2/T (kHz)', 2 / 50e-6 / 1e3, 40); close(s2, '1/T, T = 25 us (kHz)', 1 / 25e-6 / 1e3, 40); close(s2, '2/T, T = 25 us (kHz)', 2 / 25e-6 / 1e3, 80)
close(s2, 'zeros at 980 and 1020 kHz: 1000 -+ 20', 1000 - 1 / 50e-6 / 1e3, 980)

s = slide('Try it: bandwidth')
fz = optimize.brentq(lambda f: H8(f) - 1 / math.sqrt(2), 1, 1e6); close(s, 'bw-3db 3 dB bandwidth (Hz)', fz, 10000.0, 1e-6)
close(s, 'bw-3db 6 dB point (Hz)', f6, 17320.5, 1e-6)
close(s, 'bw-rms flat (Hz)', 100 / math.sqrt(3), 57.74, 1e-4)
tri = math.sqrt(quad(lambda f: f * f * max(0, 1 - abs(f) / 100) ** 2, -100, 100, points=[0]) / quad(lambda f: max(0, 1 - abs(f) / 100) ** 2, -100, 100, points=[0]))
close(s, 'bw-rms triangle Lambda(f/100) (Hz)', tri, 31.62, 1e-4)
for T, B in ((2e-3, 221.5), (1e-3, 442.9), (0.5e-3, 885.9)):
    close(s, f'bw-tbp B_3dB for T = {T * 1e3} ms (Hz)', u3 / T, B, 3e-4)
close(s, 'bw-tbp T x B_3dB', u3, 0.443, 1e-3)

# ================= 1.5 power and energy =================
s = slide('Energy and power')
close(s, 'energy of 2 Pi(t), t in ms', quad(lambda t: 4.0, -0.5, 0.5), 4)
close(s, 'power of 2cos(2 pi t) (average of |x|^2 over a period)', quad(lambda t: 4 * np.cos(2 * pi * t) ** 2, 0, 1), 2)
s = slide('The power of a sinusoid')
for A_, th in ((5.0, 0.0), (3.0, 1.1)):
    close(s, f'average of A^2 cos^2 over one period, A = {A_}', quad(lambda t: A_ ** 2 * np.cos(2 * pi * 100 * t + th) ** 2, 0, 0.01) / 0.01, A_ ** 2 / 2, 1e-6)
close(s, 'P of 5 cos(2 pi 100 t)', 25 / 2, 12.5)

s = slide('Autocorrelation of an energy signal')
T = 1.0
for tau in (-0.6, 0.0, 0.3, 1.2):
    got = quad(lambda t: (abs(t) < T / 2) * (abs(t - tau) < T / 2) * 1.0, -2, 2, points=[-0.5, 0.5, tau - 0.5, tau + 0.5])
    close(s, f'R_x({tau}) of Pi(t/T) = T Lambda(tau/T)', got + 1, max(0, T - abs(tau)) + 1, 1e-6)
s = slide('Energy spectral density')
close(s, 'G_x(0) = (pulse area)^2 for T = 1 ms (ms^2)', (1.0) ** 2, 1)
s = slide("Rayleigh's theorem and a filter")
close(s, 'main-lobe share of sinc^2 energy (%)', 100 * quad(lambda u: sinc(u) ** 2, -1, 1), 90.3, 1e-3)
s = slide('Energy spectral density: the derivation')
y_ = lambda t: np.exp(-2 * t) * (t >= 0) * (1 + 0.5j * t)                  # a complex test signal
Y_ = lambda f: ft(lambda t: np.real(y_(t)), f, 0, 30) + 1j * ft(lambda t: np.imag(y_(t)), f, 0, 30)
fq = 0.41
g_rev = ft(lambda t: np.real(np.conj(y_(-t))), fq, -30, 0) + 1j * ft(lambda t: np.imag(np.conj(y_(-t))), fq, -30, 0)
ok(s, f'x*(-t) <-> X*(f): {g_rev:.6f} vs {np.conj(Y_(fq)):.6f}', abs(g_rev - np.conj(Y_(fq))) < 1e-6)
s = slide('Scaling and delay')
E1 = quad(lambda t: 1.0, -0.5, 0.5); E3 = quad(lambda t: 9.0 * (abs(t - 2) < 0.5), 1, 3, points=[1.5, 2.5])
close(s, 'energy of 3x(t-2) over energy of x', E3 / E1, 9, 1e-6)

s1, s2, s3 = (slide('Example 1.10', f'part {k} of 3') for k in (1, 2, 3))
for fq in (0.0, 0.3, 1.7):
    got = ft(lambda t: 2 * np.exp(-4 * t), fq, 0, 20)
    ok(s1, f'X({fq}) = 2/(4 + j2 pi f): {got:.6f}', abs(got - 2 / (4 + 2j * pi * fq)) < 1e-7)
    close(s1, f'G_x({fq}) = 1/(4 + pi^2 f^2)', abs(got) ** 2, 1 / (4 + pi ** 2 * fq ** 2), 1e-6)
for tau in (0.0, 0.25, -0.4):
    got = quad(lambda t: 4 * np.exp(-4 * t) * np.exp(-4 * (t - tau)), max(0, tau), 30)
    close(s2, f'R_x({tau}) = 0.5 e^(-4|tau|)', got, 0.5 * math.exp(-4 * abs(tau)), 1e-6)
close(s2, 'E_x = R_x(0)', quad(lambda t: 4 * np.exp(-8 * t), 0, 30), 0.5, 1e-6)
fs_ = sp.symbols('f', real=True)
ok(s3, 'antiderivative of 1/(4 + pi^2 f^2) is atan(pi f/2)/(2 pi)', sp.simplify(sp.diff(sp.atan(sp.pi * fs_ / 2) / (2 * sp.pi), fs_) - 1 / (4 + sp.pi ** 2 * fs_ ** 2)) == 0)
close(s3, 'energy below W = 2/pi', quad(lambda f: 1 / (4 + pi ** 2 * f * f), -2 / pi, 2 / pi), 0.25, 1e-6)
close(s3, 'W = 2/pi (Hz)', 2 / pi, 0.64, 6e-3)
close(s3, 'W -> infinity gives 0.5', quad(lambda f: 1 / (4 + pi ** 2 * f * f), -np.inf, np.inf), 0.5, 1e-6)

s = slide('Power spectral density')
sq = lambda t: np.where(((t % 1.0) < 0.25) | ((t % 1.0) >= 0.75), 1.0, -1.0)   # +-1 square wave, period 1 (ms), +1 near t = 0
tt = (np.arange(200000) + 0.5) / 200000
xn = lambda n: np.mean(sq(tt) * np.exp(-2j * pi * n * tt))
s1, s2 = slide('The PSD of a periodic signal (1/2)'), slide('The PSD of a periodic signal (2/2)')
for n in (1, 3, 5, 2):
    want = 2 * math.sin(pi * n / 2) / (pi * n)
    ok(s2, f'square-wave x_{n} = 2 sin(pi n/2)/(pi n) = {want:.5f}: {xn(n).real:.5f}', abs(xn(n) - want) < 1e-4)
close(s, 'line 4/pi^2 at n = 1', 4 / pi ** 2, 0.405, 2e-3); close(s, 'line 4/(9 pi^2) at n = 3', 4 / (9 * pi ** 2), 0.045, 1e-2)
close(s2, 'P_y = 2 x 4/pi^2 (n = +-1 pass 1.5 kHz)', 8 / pi ** 2, 0.811, 1e-3)
close(s2, 'P_x = sum of all lines = 1', sum(8 / (pi * n) ** 2 for n in range(1, 400001, 2)), 1, 1e-5)
close(s2, 'output line 0.25 x 0.4', 0.5 ** 2 * 0.4, 0.1)
x4 = lambda n: {1: 2, -1: 2}.get(n, 0)
close(s1, 'R_x(0) of 4 cos(2 pi 50 t) = sum |x_n|^2', sum(abs(x4(n)) ** 2 for n in range(-3, 4)), 8)
close(s1, 'power of 4 cos = 16/2', np.mean((4 * np.cos(2 * pi * tt)) ** 2), 8, 1e-6)
ok(s1, 'orthogonality: (1/T0) int e^{j2 pi (n-m) t/T0} = 0 for n != m', abs(np.mean(np.exp(2j * pi * 3 * tt))) < 1e-9)

FS = 100000; t1 = np.arange(FS) / FS                     # one second, so FFT bins are 1 Hz apart
def thru(x, H):
    """Pass samples x (one second) through the transfer function H(f), f in Hz."""
    X = np.fft.fft(x); f = np.fft.fftfreq(len(x), 1 / FS); return np.real(np.fft.ifft(X * H(f)))
x11 = 4 * np.cos(2 * pi * 50 * t1) + 2 * np.cos(2 * pi * 200 * t1)
y11 = thru(x11, lambda f: 1 / (1 + 1j * f / 100))
s1, s2 = slide('Example 1.11', 'part 1'), slide('Example 1.11', 'part 2')
close(s1, 'P_x', np.mean(x11 ** 2), 10, 1e-6)
close(s1, 'line weight (A/2)^2 at 50 Hz', abs(np.fft.fft(x11)[50] / FS) ** 2, 4, 1e-6)
close(s2, '|H(50)|^2', 1 / (1 + 0.25), 0.8); close(s2, '|H(200)|^2', 1 / 5, 0.2)
close(s2, 'P_y', np.mean(y11 ** 2), 6.8, 1e-6); close(s2, 'P_y/P_x (%)', 100 * np.mean(y11 ** 2) / 10, 68, 1e-6)
close(s2, 'wrong scaling by |H|', 2 * 4 * math.sqrt(0.8) + 2 * 1 * math.sqrt(0.2), 8.05, 1e-3)

s = slide('Power of a DC term and two tones')
xd = 1 + 2 * np.cos(2 * pi * 1000 * t1) + 2 * np.sin(2 * pi * 3000 * t1)
X = np.fft.fft(xd) / FS
close(s, 'weights at 0, 1, 3 kHz all 1', abs(X[0]) ** 2 + abs(X[1000]) ** 2 + abs(X[3000]) ** 2, 3, 1e-9)
close(s, 'P_x', np.mean(xd ** 2), 5, 1e-9)
close(s, 'P_y after a 2 kHz ideal lowpass', np.mean(thru(xd, lambda f: (abs(f) < 2000) * 1.0) ** 2), 3, 1e-9)

s1, s2 = slide('Energy of a sinc pulse', 'part 1'), slide('Energy of a sinc pulse', 'part 2')
Ex = 2 * quad(lambda t: sinc(1000 * t) ** 2, 0, 2, limit=20000) + 1 / (2 * pi ** 2 * 1e6)   # both tails beyond 2 s, with sin^2 replaced by its mean 1/2
close(s1, 'E_x of sinc(1000 t), from time', Ex, 1e-3, 2e-3)
close(s1, 'X(0) = 1/B', abs(ft(lambda t: sinc(1000 * t), 0, -40, 40)), 1e-3, 2e-3)
dt_ = 1e-5; ts = (np.arange(-2 ** 21, 2 ** 21)) * dt_
xs = sinc(1000 * ts); Xs = np.fft.fft(xs) * dt_; fsx = np.fft.fftfreq(len(xs), dt_)
close(s2, 'E_y below 250 Hz (spectrum)', np.sum(np.abs(Xs[np.abs(fsx) < 250]) ** 2) * (fsx[1] - fsx[0]), 5e-4, 5e-3)

s1, s2 = slide('two-sided exponential', 'part 1'), slide('two-sided exponential', 'part 2')
close(s1, 'E_x of e^(-3|t|), time', 2 * quad(lambda t: np.exp(-6 * t), 0, np.inf), 1 / 3, 1e-8)
close(s1, 'X(0.2) = 6/(9 + 4 pi^2 f^2)', ft(lambda t: np.exp(-3 * abs(t)), 0.2, -30, 30).real, 6 / (9 + 4 * pi ** 2 * 0.04), 1e-6)
close(s1, 'G_x(0) = 36/81', 36 / 81, 0.444, 2e-3)
close(s2, 'int dv/(1 + v^2)^2 = pi/2', quad(lambda v: 1 / (1 + v * v) ** 2, -np.inf, np.inf), pi / 2, 1e-8)
close(s2, 'int G_x df', quad(lambda f: 36 / (9 + 4 * pi ** 2 * f * f) ** 2, -np.inf, np.inf), 1 / 3, 1e-8)
close(s2, '(36/81)(3/2pi)(pi/2) = 108/324', 36 / 81 * 3 / (2 * pi) * pi / 2, 1 / 3, 1e-9)
close(s2, 'wrong: int X df = x(0)', quad(lambda f: 6 / (9 + 4 * pi ** 2 * f * f), -np.inf, np.inf), 1, 1e-8)

s = slide('Try it: energy through a filter')
close(s, 'pe-rayleigh energy below 2/pi Hz', 0.25, 0.2500)
for N_, P_ in ((1, 0.8106), (3, 0.9006), (5, 0.9331), (7, 0.9496)):
    close(s, f'pe-parseval lines up to n = {N_}', sum(8 / (pi * n) ** 2 for n in range(1, N_ + 1, 2)), P_, 1e-4)

# ================= 1.6 Hilbert transform =================
FH = 4096; th = np.arange(FH) / FH                          # one period-1 grid
s = slide('A cosine becomes a sine')
ok(s, 'H[cos] = sin (FFT)', np.max(abs(fft_hilbert(np.cos(2 * pi * 5 * th)) - np.sin(2 * pi * 5 * th))) < 1e-9)
ok(s, 'H[sin] = -cos (FFT)', np.max(abs(fft_hilbert(np.sin(2 * pi * 5 * th)) + np.cos(2 * pi * 5 * th))) < 1e-9)
ok(s, 'H[A cos(.+theta)] = A sin(.+theta)', np.max(abs(fft_hilbert(2 * np.cos(2 * pi * 3 * th + 0.7)) - 2 * np.sin(2 * pi * 3 * th + 0.7))) < 1e-9)
ok(s, 'weight at -f0 is (-j sgn(-f0))(1/2) = j/2', (-1j * np.sign(-1.0)) * 0.5 == 0.5j)
s = slide('The impulse response by duality')
ok(s, 'j (-sgn f) = -j sgn f, and j/(j pi t) = 1/(pi t)', 1j * (-1) == -1j and abs(1j / (1j * pi * 0.3) - 1 / (pi * 0.3)) < 1e-15)
s = slide('Properties of the Hilbert transform')
xc = np.cos(2 * pi * th)
ok(s, 'applied twice gives -x', np.max(abs(fft_hilbert(fft_hilbert(xc)) + xc)) < 1e-9)
close(s, 'int_0^1 cos sin dt', np.mean(np.cos(2 * pi * th) * np.sin(2 * pi * th)) + 1, 1, 1e-9)
xg = np.exp(-((th - 0.5) * 20) ** 2)                       # a narrow pulse, no DC removed: energy check on a zero-mean version
xg = xg - xg.mean()
close(s, 'energy of x-hat equals energy of x (zero-mean pulse)', np.sum(fft_hilbert(xg) ** 2) / np.sum(xg ** 2), 1, 1e-9)
ok(s, 'orthogonality sum x x-hat = 0', abs(np.sum(xg * fft_hilbert(xg))) < 1e-9)
s = slide('Sign reversal and energy: the derivation')
xe = np.exp(-((th - 0.5) * 15) ** 2); xe = xe - xe.mean(); he = fft_hilbert(np.roll(xe, -FH // 2))   # even about t = 0
ok(s, 'even x gives odd x-hat', np.max(abs(he + he[(-np.arange(FH)) % FH])) < 1e-9)
xo = np.roll(np.sin(2 * pi * th) * np.exp(-((th - 0.5) * 6) ** 2), -FH // 2); xo = xo - xo.mean(); ho = fft_hilbert(xo)
ok(s, 'odd x gives even x-hat', np.max(abs(ho - ho[(-np.arange(FH)) % FH])) < 1e-9)

s1, s2 = slide('Example 1.12', 'part 1'), slide('Example 1.12', 'part 2')
L_, dt = 400.0, 1 / 256; tg = np.arange(-L_, L_, dt)
xh = fft_hilbert(3 * sinc(4 * tg)); ref = 3 * np.sin(2 * pi * tg) * sinc(2 * tg)
mid = np.abs(tg) < 3
ok(s2, f'x-hat(t) = 3 sin(2 pi t) sinc(2t) on |t| < 3 (max err {np.max(abs(xh - ref)[mid]):.1e})', np.max(abs(xh - ref)[mid]) < 3e-3)
ok(s2, 'x-hat(0) = 0', abs(xh[np.argmin(abs(tg))]) < 1e-6)
close(s1, 'X(0) = 3/4', ft(lambda t: 3 * sinc(4 * t), 0, -200, 200).real, 0.75, 2e-3)
ok(s2, 'wrong sign +j sgn gives -x-hat', np.max(abs(-fft_hilbert(3 * sinc(4 * tg)) + ref)[mid]) < 3e-3)
tc = 0.37
close(s2, 'check: int_0^2 1.5 sin(2 pi f t) df = 3 sin^2(2 pi t)/(2 pi t)', quad(lambda f: 1.5 * math.sin(2 * pi * f * tc), 0, 2), 3 * math.sin(2 * pi * tc) ** 2 / (2 * pi * tc), 1e-9)
s = slide('Try it: the Hilbert transform')
for tq, v in ((0.125, 1.9099), (0.25, 1.9099), (0.4, 0.4124)):
    close(s, f'hil-sinc value at t = {tq}', 3 * math.sin(2 * pi * tq) * sinc(2 * tq), v, 1e-4)
t2 = np.arange(20000) / 20000
xe2 = (1 + 0.5 * np.cos(2 * pi * 5 * t2)) * np.cos(2 * pi * 100 * t2); env = np.abs(hilbert(xe2))
for tq, v in ((0, 1.5), (0.05, 1.0), (0.1, 0.5)):
    close(s, f'hil-envelope |x + j x-hat| at t = {tq}', env[int(tq * 20000)], v, 1e-6)

s = slide('Two tones through the Hilbert filter')
t3 = np.arange(10000) / 10000
x2t = 2 * np.sin(2 * pi * 40 * t3) + 3 * np.cos(2 * pi * 90 * t3 + pi / 4)
h2t = fft_hilbert(x2t)
ok(s, 'x-hat = -2 cos(2 pi 40 t) + 3 sin(2 pi 90 t + pi/4)', np.max(abs(h2t - (-2 * np.cos(2 * pi * 40 * t3) + 3 * np.sin(2 * pi * 90 * t3 + pi / 4)))) < 1e-9)
close(s, 'P_x', np.mean(x2t ** 2), 6.5, 1e-9); close(s, 'P of x-hat', np.mean(h2t ** 2), 6.5, 1e-9)
ok(s, 'average of x x-hat = 0', abs(np.mean(x2t * h2t)) < 1e-9)
s1, s2 = slide('signal on a carrier', 'part 1'), slide('signal on a carrier', 'part 2')
t4 = np.arange(40000) / 40000
xm = 3 * np.cos(2 * pi * 200 * t4) * np.cos(2 * pi * 2000 * t4); hm = fft_hilbert(xm)
ok(s1, 'x = 1.5 cos(2 pi 1800 t) + 1.5 cos(2 pi 2200 t)', np.max(abs(xm - 1.5 * np.cos(2 * pi * 1800 * t4) - 1.5 * np.cos(2 * pi * 2200 * t4))) < 1e-9)
ok(s1, 'x-hat = 1.5 sin(1800) + 1.5 sin(2200)', np.max(abs(hm - 1.5 * np.sin(2 * pi * 1800 * t4) - 1.5 * np.sin(2 * pi * 2200 * t4))) < 1e-9)
ok(s2, 'x-hat = m(t) sin(2 pi fc t)', np.max(abs(hm - 3 * np.cos(2 * pi * 200 * t4) * np.sin(2 * pi * 2000 * t4))) < 1e-9)
close(s1, 'line weight 0.75 at 1.8 kHz', abs(np.fft.fft(xm)[1800] / 40000), 0.75, 1e-9)

# ================= 1.7 lowpass and bandpass signals =================
s = slide('In-phase and quadrature components')
ok(s, '3 cos(phi + pi/2): x_I = 0, x_Q = 3', abs(3 * math.cos(pi / 2)) < 1e-12 and abs(3 * math.sin(pi / 2) - 3) < 1e-12)
s = slide('The complex envelope')
ph = np.linspace(0, 7, 50); ok(s, 'Re[3j e^{j phi}] = -3 sin(phi)', np.max(abs(np.real(3j * np.exp(1j * ph)) + 3 * np.sin(ph))) < 1e-12)

def cenv(x, fc, fs):
    """Complex envelope [x + j x-hat] e^{-j 2 pi fc t} of samples x at rate fs (one whole number of seconds)."""
    t = np.arange(len(x)) / fs; return (x + 1j * fft_hilbert(x)) * np.exp(-2j * pi * fc * t)
s = slide('The complex envelope from the Hilbert transform')
fs5 = 8000; t5 = np.arange(fs5) / fs5
ok(s, 'V = |x + j x-hat| for an AM wave', np.max(abs(abs(cenv((1 + 0.5 * np.cos(2 * pi * 5 * t5)) * np.cos(2 * pi * 400 * t5), 400, fs5)) - (1 + 0.5 * np.cos(2 * pi * 5 * t5)))) < 1e-9)

s1, s2 = slide('Example 1.13', 'part 1'), slide('Example 1.13', 'part 2')
fs6 = 2000; t6 = np.arange(fs6) / fs6
s6 = 2 * np.cos(4 * pi * t6) * np.cos(100 * pi * t6 + pi / 3); e6 = cenv(s6, 50, fs6)
ok(s1, 's_I = cos(4 pi t)', np.max(abs(e6.real - np.cos(4 * pi * t6))) < 1e-9)
ok(s1, 's_Q = sqrt3 cos(4 pi t)', np.max(abs(e6.imag - math.sqrt(3) * np.cos(4 * pi * t6))) < 1e-9)
ok(s2, 'V = 2|cos(4 pi t)|', np.max(abs(abs(e6) - 2 * abs(np.cos(4 * pi * t6)))) < 1e-9)
S6 = np.abs(np.fft.fft(s6)) / fs6; f6_ = np.fft.fftfreq(fs6, 1 / fs6)
lines = sorted(int(f6_[k]) for k in np.flatnonzero(S6 > 1e-6))
ok(s2, f'|S(f)| lines at {lines}', lines == [-52, -48, 48, 52] and all(abs(S6[k] - 0.5) < 1e-9 for k in np.flatnonzero(S6 > 1e-6)))

s1, s2 = slide('Two tones around a carrier', 'part 1'), slide('Two tones around a carrier', 'part 2')
fs7 = 8000; t7 = np.arange(fs7) / fs7
x7 = np.cos(2 * pi * 990 * t7) + 2 * np.cos(2 * pi * 1010 * t7); e7 = cenv(x7, 1000, fs7)
ok(s1, 'x~ = e^{-j2pi10t} + 2 e^{j2pi10t}', np.max(abs(e7 - (np.exp(-2j * pi * 10 * t7) + 2 * np.exp(2j * pi * 10 * t7)))) < 1e-9)
ok(s2, 'x_I = 3 cos(2 pi 10 t), x_Q = sin(2 pi 10 t)', np.max(abs(e7 - (3 * np.cos(2 * pi * 10 * t7) + 1j * np.sin(2 * pi * 10 * t7)))) < 1e-9)
close(s2, 'min V', np.min(abs(e7)), 1, 1e-6); close(s2, 'max V', np.max(abs(e7)), 3, 1e-6)
s = slide('A tone below the carrier')
e8 = cenv(2 * np.cos(2 * pi * 990 * t7), 1000, fs7)
ok(s, 'x~ = 2 e^{-j 2 pi 10 t}: x_I = 2cos, x_Q = -2 sin', np.max(abs(e8 - 2 * np.exp(-2j * pi * 10 * t7))) < 1e-9)

s = slide('Try it: the complex envelope')
for tq, si, sq_ in ((0.0, 1.0, 1.7321), (0.1, 0.3090, 0.5352), (0.2, -0.8090, -1.4013)):
    k = int(round(tq * fs6)); close(s, f'bp-iq s_I({tq})', e6.real[k] + 2, si + 2, 1e-4); close(s, f'bp-iq s_Q({tq})', e6.imag[k] + 2, sq_ + 2, 1e-4)
for tq, V, th_ in ((0.0, 2.0, 1.0472), (0.1, 0.6180, 1.0472), (0.2, 1.6180, -2.0944)):
    k = int(round(tq * fs6)); close(s, f'bp-hilbert V({tq})', abs(e6[k]), V, 1e-4); close(s, f'bp-hilbert theta({tq})', np.angle(e6[k]), th_, 1e-4)
s = slide('Lowpass and bandpass signals')
close(s, 'FM station: W = 100 kHz, f_c/(2W) = 490', 98e6 / 200e3, 490)

# ================= 1.8 summary =================
s = slide('From signal to spectrum')
close(s, 'first zero of a 2 ms pulse (Hz)', optimize.brentq(lambda f: sinc(f * 2e-3), 300, 700), 500, 1e-9)
s = slide('Quick check')
close(s, 'peak of Pi * Pi', quad(lambda t: float(abs(t) < 0.5), -0.5, 0.5), 1)
close(s, 'x_0 of a 25% train of height 2', 2 * 0.25, 0.5)
close(s, '3 dB bandwidth of 1/(1 + jf/2000) (kHz)', optimize.brentq(lambda f: 1 / (1 + (f / 2000) ** 2) - 0.5, 1, 1e5) / 1e3, 2, 1e-9)
close(s, 'power of 3cos(100) + 4 sin(300)', np.mean((3 * np.cos(2 * pi * 100 * t1) + 4 * np.sin(2 * pi * 300 * t1)) ** 2), 12.5, 1e-9)
ok(s, 'H[cos(phi + pi/6)] = sin(phi + pi/6)', np.max(abs(fft_hilbert(np.cos(2 * pi * 4 * th + pi / 6)) - np.sin(2 * pi * 4 * th + pi / 6))) < 1e-9)
close(s, 'x_I of 4 cos(phi + pi) = -4', 4 * math.cos(pi), -4, 1e-12)

# ================= checks added after review =================
s = slide('Orthogonality')
tt = np.linspace(0, 0.5, 20001)                        # one claimed period, ms
pr = np.cos(2 * pi * tt) * np.sin(2 * pi * tt)
ok(s, 'cos(2 pi t) sin(2 pi t) has period 0.5 ms', np.max(abs(np.cos(2 * pi * (tt + 0.5)) * np.sin(2 * pi * (tt + 0.5)) - pr)) < 1e-12)
close(s, 'its mean over 0.5 ms is 0', np.trapezoid(pr, tt) / 0.5, 0, 1e-9)
s = slide('Projects to try')
tg = np.linspace(1e-6, 0.02, 200001)                   # near the jump, period 1
gib = max(np.max(4 / pi * sum(np.sin(2 * pi * k * tg) / k for k in range(1, 2 * m, 2))) for m in [400])
close(s, 'Gibbs overshoot of a +-1 square wave settles near 9% of the jump 2', (gib - 1) / 2, 0.0895, 2e-3)
s = slide('Example 1.9', 'part 2')
close(s, 'W_rms^2 = 10^4/3', (2e6 / 3) / 200, 1e4 / 3, 1e-12); close(s, 'W_rms = 100/sqrt3', 100 / math.sqrt(3), 57.74, 1e-4)

s = slide('Projects to try')
tq = np.linspace(1e-7, 0.5, 400001)                    # half a period of the square wave
for N, want in [(1, 13.662), (3, 9.418), (5, 9.116), (15, 8.968)]:   # overshoot logged in NOTE_ERRORS
    sN = 4 / pi * sum(np.sin(2 * pi * k * tq) / k for k in range(1, 2 * N, 2))
    close(s, f'overshoot with {N} harmonics (% of jump)', (sN.max() - 1) / 2 * 100, want, 1e-4)

# ---- slides added to follow the lecture order ----
s = slide('The 3 dB bandwidth'); close(s, '20 log10(1/sqrt2)', 20 * np.log10(2 ** -0.5), -3.01, 1e-3)
s = slide('What each filter does'); f_ = np.linspace(-8, 8, 1601); X_ = np.maximum(0, 1 - np.abs(f_) / 6)
ok(s, 'lowpass plus highpass give the input back', np.allclose(X_ * (np.abs(f_) < 3) + X_ * (np.abs(f_) >= 3), X_))
s = slide('The complex envelope as a vector'); a_, p_ = 1.7, 2.2; gI, gQ = a_ * np.cos(p_), a_ * np.sin(p_)
ok(s, 'a and phi recovered with the quadrant', np.isclose(np.hypot(gI, gQ), a_) and np.isclose(np.arctan2(gQ, gI), p_))
tt = np.linspace(0, 1, 101); ok(s, 'g = Re[envelope e^{j 2 pi fc t}]', np.allclose(a_ * np.cos(2 * np.pi * 9 * tt + p_), np.real((gI + 1j * gQ) * np.exp(2j * np.pi * 9 * tt))))

print(f'\n{NPASS} passed, {NFAIL} failed')
sys.exit(1 if NFAIL else 0)
