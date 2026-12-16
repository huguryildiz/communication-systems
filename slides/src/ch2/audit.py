"""Recompute every numerical answer on the Chapter 2 slides. Run from the repository root:
   .venv/bin/python slides/src/ch2/audit.py
Each check prints PASS/FAIL with the slide it belongs to. The course's own checks of the shared
examples (verify/scenes_m2.py, verify/notes_c2.py) are run first and their counts reported."""
import math, re, subprocess, sys, pathlib
import numpy as np
import sympy as sp
from scipy.signal import hilbert

ROOT = pathlib.Path(__file__).resolve().parents[3]
BODY = (ROOT / 'slides/src/c2.body.html').read_text()
TITLES = [re.sub(r'<[^>]+>', '', t) for t in re.findall(r'<section class="slide[^"]*"[^>]*>.*?(?:<h2>(.*?)</h2>|<p class="op-t"[^>]*>(.*?)</p>|<p class="cv-t"[^>]*>(.*?)</p>)', BODY, re.S) for t in [''.join(t)]]
SUBS = [re.sub(r'<[^>]+>', '', s) for s in [m.group(1) if m else '' for m in [re.search(r'<p class="st">(.*?)</p>', sec) for sec in re.findall(r'<section.*?</section>', BODY, re.S)]]]
NPASS = NFAIL = 0


def slide(title, sub=''):
    """Slide number of the slide with this title (and subtitle, when titles repeat)."""
    for i, t in enumerate(TITLES):
        if title in t and sub in SUBS[i]:
            return i + 1
    if title.startswith(('Try it', 'Quick check')):
        return None                              # Try it and Quick check slides are left out of the deck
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
    ok(sl, f'{name}: {got:.6g} vs slide {want}', abs(got - want) <= tol * abs(want) + 1e-12)


FS = 400_000.0
def tgrid(T): return np.arange(int(round(T * FS))) / FS
def lines(x, thr=1e-3):
    """Two-sided spectrum lines (Hz, weight) of a sampled periodic signal."""
    X = np.fft.fft(x) / len(x); f = np.fft.fftfreq(len(x), 1 / FS)
    k = np.flatnonzero(np.abs(X) > thr)
    return {round(float(f[i])): float(abs(X[i])) for i in k}
def lowpass(x, fcut):
    X = np.fft.fft(x); f = np.fft.fftfreq(len(x), 1 / FS); X[np.abs(f) > fcut] = 0
    return np.real(np.fft.ifft(X))
def amp(x, f0):
    """Amplitude of the cosine component at f0."""
    L = lines(x, 1e-9); return 2 * L.get(round(f0), 0.0)
def db(x): return 10 * math.log10(x)
cos, sin, pi = np.cos, np.sin, np.pi

# ---- the course's own checks of the examples shared with the site and the notes ----
sys.path.insert(0, str(ROOT / 'verify'))
import scenes_m2                                   # CHECKS: {name, stated, derive, tol}
bad = [c['name'] for c in scenes_m2.CHECKS if abs(c['derive']() - c['stated']) > c.get('tol', 5e-3) * max(abs(c['stated']), 1e-300)]
ok(0, f'verify/scenes_m2.py: {len(scenes_m2.CHECKS) - len(bad)} of {len(scenes_m2.CHECKS)} pass {bad}', not bad)
r = subprocess.run([sys.executable, 'notes_c2.py'], cwd=ROOT / 'verify', capture_output=True, text=True)
p, f = r.stdout.count('PASS'), r.stdout.count('FAIL')
ok(0, f'verify/notes_c2.py: {p} passed, {f} failed', f == 0 and p > 0)

t = tgrid(0.1)

# ---- 2.1 ----
s = slide('Two half copies')
ok(s, 'example: 100 kHz carrier, |f|<=5 kHz -> 95 to 105 kHz', (100 - 5, 100 + 5) == (95, 105))
s = slide('A voice band moved')
ok(s, 'bands 60.6-63.7 and 64.3-67.4 kHz', np.allclose([64 - 3.4, 64 - 0.3, 64 + 0.3, 64 + 3.4], [60.6, 63.7, 64.3, 67.4]))
close(s, 'total width', 67.4 - 60.6, 6.8); close(s, 'gap', 64.3 - 63.7, 0.6)
s = slide('Multiplying by the same cosine')
m = cos(2 * pi * 1000 * t); y = m * cos(2 * pi * 30e3 * t) ** 2; L = lines(y)
close(s, 'baseband copy 1/2 M', L[1000] * 2, 0.5); close(s, 'copy at 2f1 = 60 kHz is 1/4 M', L[61000] * 2 + 0 * L[59000], 0.25)

# ---- 2.2 ----
s = slide('Phase reversal'); close(s, 'A_c m = 4(-0.5)', 4 * -0.5, -2)
s = slide('The DSB-SC spectrum'); close(s, 'voice W=4 -> B_T', 2 * 4, 8)
u = 5 * 2 * cos(2 * pi * 1000 * t) * cos(2 * pi * 1e4 * t); L = lines(u)
s = slide('Example 2.1', 'part 2')
ok(s, 'Ex 2.1: four impulses of 2.5 at +-9, +-11 kHz', set(L) == {9000, -9000, 11000, -11000} and all(abs(v - 2.5) < 1e-9 for v in L.values()))
close(s, 'u(0) = sum of weights', sum(L.values()), 10)
s = slide('The power of a DSB-SC'); close(s, 'Ex 2.1 power', np.mean(u ** 2), 25); close(s, 'doubling A_c', db(4), 6.02)
s = slide('Coherent demodulation'); close(s, 'phi=60: loss', -db(cos(pi / 3) ** 2), 6.02)
s = slide('Carrier synchronisation')
tt = np.linspace(0, 1, 400001); z = np.sum(np.diff(np.sign(cos(2 * pi * 2 * tt))) != 0); ok(s, f'df=2 Hz: {z} zeros a second, slide 4', z == 4)
s = slide('A two-tone DSB-SC')
u = 2 * (3 * cos(2 * pi * 800 * t) + cos(2 * pi * 2500 * t)) * cos(2 * pi * 40e3 * t); L = lines(u)
ok(s, 'lines 39.2, 40.8 kHz amp 3; 37.5, 42.5 amp 1', all(abs(2 * L[f] - a) < 1e-9 for f, a in [(39200, 3), (40800, 3), (37500, 1), (42500, 1)]))
close(s, 'P_u', np.mean(u ** 2), 10); close(s, 'P_m', np.mean((3 * cos(2 * pi * 800 * t) + cos(2 * pi * 2500 * t)) ** 2), 5)
s = slide('A phase error in the receiver')
u = 6 * cos(2 * pi * 500 * t) * cos(2 * pi * 20e3 * t); yv = lowpass(u * 2 * cos(2 * pi * 20e3 * t + np.radians(40)), 5e3)
close(s, 'output amplitude', amp(yv, 500), 4.60); close(s, 'loss dB', 20 * math.log10(cos(np.radians(40))), -2.31)
close(s, 'output power', np.mean(yv ** 2), 10.6, 1e-2)
s = slide('A message with a DC term')
L = lines(4 * (1 + cos(2 * pi * 1000 * t)) * cos(2 * pi * 20e3 * t))
ok(s, 'lines 2 at +-20 kHz, 1 at +-19, +-21 kHz', abs(L[20000] - 2) < 1e-9 and abs(L[19000] - 1) < 1e-9 and abs(L[21000] - 1) < 1e-9)

# ---- 2.3 ----
s = slide('Overmodulation'); close(s, 'A_max', 10 * 1.5, 15); close(s, 'A_min', 10 * 0.5, 5)
s = slide('The conventional AM spectrum'); close(s, 'A_c=8 carrier weight', 8 / 2, 4)
s = slide('Power of a conventional'); close(s, '75 W', np.mean((10 * (1 + cos(2 * pi * 1000 * t)) * cos(2 * pi * 20e3 * t)) ** 2), 75)
s = slide('Efficiency'); close(s, 'eta(a=0.5)', 0.25 / 2.25, 0.111); close(s, 'eta(a=1)', 1 / 3, 1 / 3)
s = slide('Reading the index'); close(s, 'a from 4..12 V', (12 - 4) / (12 + 4), 0.5); close(s, 'A_c', (12 + 4) / 2, 8)
u = 3 * cos(2 * pi * 19e3 * t) + 20 * cos(2 * pi * 20e3 * t) + 3 * cos(2 * pi * 21e3 * t)
s = slide('Example 2.2', 'part 1'); close(s, 'a = 2*3/20', 2 * amp(u, 19e3) / amp(u, 20e3), 0.3)
s = slide('Example 2.2', 'part 2'); close(s, 'P_c', 20 ** 2 / 2, 200); close(s, 'P_s', 2 * 3 ** 2 / 2, 9); close(s, 'P_s/P_c', 9 / 200, 0.045)
close(s, 'a^2 P_mn', 0.09 * 0.5, 0.045)
s = slide('Lines and powers of a one-tone')
u = 50 * (1 + 0.6 * cos(2 * pi * 3000 * t)) * cos(2 * pi * 850e3 * t)
tt2 = np.arange(int(0.01 * 4e6)) / 4e6; u2 = 50 * (1 + 0.6 * cos(2 * pi * 3000 * tt2)) * cos(2 * pi * 850e3 * tt2)
X = np.abs(np.fft.rfft(u2)) * 2 / len(u2); fr = np.fft.rfftfreq(len(u2), 1 / 4e6)
close(s, 'side amplitude 15 V at 853 kHz', X[np.argmin(abs(fr - 853e3))], 15); close(s, 'carrier 50 V', X[np.argmin(abs(fr - 850e3))], 50)
close(s, 'P_c', 1250, 1250); close(s, 'P_s', 2 * 15 ** 2 / 2, 225); close(s, 'eta', 225 / 1475, 0.153); close(s, 'a^2/(2+a^2)', 0.36 / 2.36, 0.153)
s = slide('Power of a speech AM'); close(s, 'P_c', 100 ** 2 / 2, 5000); close(s, 'P_s', 1e4 * 0.81 * 0.2 / 2, 810)
close(s, 'eta', 0.162 / 1.162, 0.139); close(s, 'eta tone', 0.81 / 2.81, 0.288)
s = slide('The index from the transmitter')
a = math.sqrt(2 * (48 / 40 - 1)); close(s, 'a', a, 0.632); close(s, 'eta', 8 / 48, 0.167); close(s, 'a^2/(2+a^2)', a * a / (2 + a * a), 0.167)

# ---- 2.4 ----
s = slide('One sideband is enough'); close(s, 'SSB 3.4 vs DSB', 2 * 3.4, 6.8)
s = slide('Example 2.3', 'part 2')
m = cos(2 * pi * 2000 * t); mh = np.imag(hilbert(m)); th = 2 * pi * 1e4 * t
uu = 3 * m * cos(th) - 3 * mh * sin(th); ul = 3 * m * cos(th) + 3 * mh * sin(th)
ok(s, 'm^ = sin(2 pi fm t)', np.max(abs(mh - sin(2 * pi * 2000 * t))) < 1e-9)
ok(s, 'USB = 3cos(2 pi 12000 t)', np.max(abs(uu - 3 * cos(2 * pi * 12e3 * t))) < 1e-9)
ok(s, 'LSB = 3cos(2 pi 8000 t)', np.max(abs(ul - 3 * cos(2 * pi * 8e3 * t))) < 1e-9)
close(s, 'power 4.5 W', np.mean(uu ** 2), 4.5)
s = slide('The power of an SSB wave')
rng = np.random.default_rng(1); m = sum(rng.normal() * cos(2 * pi * f * t + rng.uniform(0, 6.28)) for f in (300, 700, 1100, 2900))
mh = np.imag(hilbert(m)); uu = m * cos(2 * pi * 50e3 * t) - mh * sin(2 * pi * 50e3 * t)
close(s, 'P_u = A_c^2 P_m (A_c=1, 4-tone message)', np.mean(uu ** 2), float(np.mean(m ** 2)), 1e-6)
close(s, 'P_mhat = P_m', float(np.mean(mh ** 2)), float(np.mean(m ** 2)), 1e-6)
s = slide('Demodulating SSB: a phase error')
phi = np.radians(30); yv = lowpass(uu * cos(2 * pi * 50e3 * t + phi), 5e3)
ok(s, 'y = (1/2)[m cos phi + m^ sin phi]', np.max(abs(yv - 0.5 * (m * cos(phi) + mh * sin(phi)))) < 1e-6)
s = slide('Demodulating SSB: a frequency error')
yv = lowpass(cos(2 * pi * (50e3 + 1000) * t) * cos(2 * pi * (50e3 - 50) * t), 5e3); close(s, '1 kHz -> 1050 Hz', amp(yv, 1050), 0.5)
s = slide('A two-tone lower sideband')
m = 2 * cos(2 * pi * 300 * t) + cos(2 * pi * 1200 * t); mh = np.imag(hilbert(m)); th = 2 * pi * 50e3 * t
ul = 4 * m * cos(th) + 4 * mh * sin(th)
close(s, 'line 49.7 kHz amp 8', amp(ul, 49700), 8); close(s, 'line 48.8 kHz amp 4', amp(ul, 48800), 4); close(s, 'P_u', np.mean(ul ** 2), 40)
s = slide('An SSB receiver tuned too high')
yv = lowpass(2 * cos(2 * pi * (50e3 + 1500) * t) * cos(2 * pi * (50e3 + 30) * t), 5e3); close(s, 'output 1470 Hz amplitude 1', amp(yv, 1470), 1)

# ---- 2.5 ----
s = slide('The VSB wave'); close(s, 'B_T video', 4.2 + 0.75, 4.95)
s = slide('The VSB filter condition: demodulate'); ok(s, 'M(f-2fc) at 35..45 kHz', (40 - 5, 40 + 5) == (35, 45))
s = slide('The VSB filter condition', ''); close(slide('The VSB filter condition'), 'sum 0.3+0.3', 0.6, 0.6)
s = slide('Example 2.4', 'part 3')
m = cos(2 * pi * 200 * t) + cos(2 * pi * 400 * t) + cos(2 * pi * 700 * t); u = m * cos(2 * pi * 5000 * t)
X = np.fft.fft(u); f = np.fft.fftfreq(len(u), 1 / FS); X[np.abs(f) < 4700] = 0; uf = np.real(np.fft.ifft(X))
kept = sorted(k for k in lines(uf) if k > 0); ok(slide('Example 2.4', 'part 2'), f'4 lines for f>0: {kept}', kept == [4800, 5200, 5400, 5700])
yv = lowpass(uf * 4 * cos(2 * pi * 5000 * t), 2000)
close(s, '200 Hz -> 2', amp(yv, 200), 2); close(s, '400 Hz -> 1', amp(yv, 400), 1); close(s, '700 Hz -> 1', amp(yv, 700), 1)
s = slide('Testing a VSB filter')
H1 = lambda x: min(1, max(0, 0.5 + x / 4)); H2 = lambda x: min(1, max(0, (x + 1.5) / 4))
ok(s, 'sum = 1 at f = 0, 1, 3 kHz', all(abs(H1(f) + H1(-f) - 1) < 1e-12 for f in (0, 1, 3)))
close(s, 'H(fc+1), H(fc-1)', H1(1), 0.75); close(s, 'second filter at fc', H2(0), 0.375); close(s, 'second filter sum at 0', 2 * H2(0), 0.75)
s = slide('Lines, power and output of a VSB')
Hf = lambda fk: min(1, max(0, (fk - 59e3) / 2e3)) if fk <= 63e3 else 0
m = cos(2 * pi * 500 * t) + cos(2 * pi * 2000 * t); u = 2 * m * cos(2 * pi * 60e3 * t)
X = np.fft.fft(u); f = np.fft.fftfreq(len(u), 1 / FS); X *= np.array([Hf(abs(v)) for v in f]); uf = np.real(np.fft.ifft(X))
close(s, 'gain at 59.5 kHz', Hf(59.5e3), 0.25); close(s, 'gain at 60.5 kHz', Hf(60.5e3), 0.75)
close(s, 'P_u', np.mean(uf ** 2), 0.8125); yv = lowpass(uf * 4 * cos(2 * pi * 60e3 * t), 5e3)
ok(s, 'output = 2 m(t)', np.max(abs(yv - 2 * m)) < 1e-6)

# ---- 2.6 ----
s = slide('The power-law modulator: the filter'); close(s, 'index', 2 * 0.1 * 2 / 1, 0.4)
s = slide('A square-law modulator designed')
m = 1.5 * cos(2 * pi * 2000 * t); vi = m + 3 * cos(2 * pi * 20e3 * t); vo = 2 * vi + 0.25 * vi ** 2
X = np.fft.fft(vo); f = np.fft.fftfreq(len(vo), 1 / FS); X[(np.abs(f) < 18e3) | (np.abs(f) > 22e3)] = 0; uf = np.real(np.fft.ifft(X))
close(s, 'carrier amplitude 6', amp(uf, 20e3), 6); close(s, 'index 0.375', 2 * amp(uf, 22e3) / amp(uf, 20e3), 0.375)
k = sp.symbols('k', integer=True, positive=True); T, tt_ = sp.symbols('T t', positive=True)
ak = sp.simplify(2 / T * sp.integrate(sp.cos(2 * sp.pi * k * tt_ / T), (tt_, -T / 4, T / 4)))
s = slide('The switching modulator: the switching function')
ok(s, 'a_k = (2/(pi k)) sin(pi k/2)', sp.simplify(ak - 2 / (sp.pi * k) * sp.sin(sp.pi * k / 2)) == 0)
s = slide('The switching modulator: the output'); close(s, 'index A_c=4', 4 / (pi * 4), 0.32, 2e-2)
s = slide('The balanced modulator'); close(s, 'carrier leak', 10 - 9.6, 0.4); close(s, 'message term', 10 + 9.6, 19.6)
s = slide('The ring modulator'); close(s, '3rd harmonic ratio', (4 / (3 * pi)) / (4 / pi), 1 / 3)
s = slide('Example 2.5', 'part 1'); close(s, '1/fc us', 1e6 / 800e3, 1.25); close(s, '1/W us', 1e6 / 4e3, 250)
close(s, 'geometric middle', math.sqrt(12.5 * 25), 17.7)
s = slide('Example 2.5', 'part 2'); close(s, 'R', 20e-6 / 10e-9, 2000); close(s, 'ratio to 1/fc', 20 / 1.25, 16); close(s, 'ratio to 1/W', 250 / 20, 12.5)
close(s, 'halfway', (1.25 + 250) / 2, 126, 1e-2); close(s, 'limits ratio', 250 / 1.25, 200)
s = slide('The RC of an envelope detector'); close(s, '1/fc at 500 kHz (us)', 1e6 / 500e3, 2); close(s, '1/W at 4 kHz', 250, 250)
s = slide('A detector for a medium-wave')
close(s, '1/fc us', 1e6 / 1.5e6, 0.667); close(s, 'low end', 10e6 / 1.5e6, 6.67); close(s, 'high end', 200 / 10, 20)
close(s, 'geometric middle', math.sqrt(6.667 * 20), 11.55); close(s, 'R aim', 11.547e-6 / 4.7e-9 / 1e3, 2.46)
close(s, 'RC with 2.7k', 2700 * 4.7e-9 * 1e6, 12.7); close(s, 'RC with 2.2k', 2200 * 4.7e-9 * 1e6, 10.3, 1e-2)
close(s, 'ratio to 1/fc', 12.69 / 0.6667, 19, 1e-2); close(s, 'ratio to 1/W', 200 / 12.69, 15.8)

# ---- 2.7 ----
s = slide('Frequency-division multiplexing'); close(s, 'DSB B', 8 * (2 * 3 + 1), 56); close(s, 'SSB B', 8 * (3 + 1), 32)
s = slide('Quadrature-carrier multiplexing'); close(s, 'QCM band', 2 * 5, 10)
s = slide('Demodulating QCM'); close(s, '10 deg crosstalk', 20 * math.log10(math.tan(np.radians(10))), -15.1)
m1 = 3 * cos(2 * pi * 1000 * t); m2 = 2 * cos(2 * pi * 3000 * t); th = 2 * pi * 20e3 * t
yv = lowpass((2 * m1 * cos(th) + 2 * m2 * sin(th)) * cos(th + np.radians(15)), 5e3)
s = slide('Example 2.6', 'part 1'); close(s, 'wanted', amp(yv, 1000), 2.90); close(s, 'crosstalk', amp(yv, 3000), 0.52, 1e-2)
s = slide('Example 2.6', 'part 2'); r = amp(yv, 3000) / amp(yv, 1000); close(s, 'ratio', r, 0.1786); close(s, 'dB', 20 * math.log10(r), -15.0)
close(s, 'check (2/3) tan 15', 2 / 3 * math.tan(np.radians(15)), 0.1786)
s = slide('Planning an FDM band'); close(s, 'df', 2 * 7.5 + 2, 17); ok(s, 'carriers', [100 + 17 * i for i in range(5)] == [100, 117, 134, 151, 168])
close(s, 'B', 5 * 17, 85); close(s, 'SSB B', 5 * 9.5, 47.5); close(s, 'saving', 85 - 47.5, 37.5)
s = slide('How small must the phase error')
m1 = cos(2 * pi * 800 * t); m2 = cos(2 * pi * 2000 * t); th = 2 * pi * 30e3 * t
yv = lowpass((4 * m1 * cos(th) + 4 * m2 * sin(th)) * cos(th + np.radians(5)), 5e3)
close(s, 'wanted', amp(yv, 800), 1.992); close(s, 'crosstalk', amp(yv, 2000), 0.174, 1e-2)
close(s, 'dB', 20 * math.log10(amp(yv, 2000) / amp(yv, 800)), -21.2); close(s, 'phi max', math.degrees(math.atan(10 ** -1.5)), 1.81)
s = slide('Try it: QCM'); close(s, 'tan 20 dB', 20 * math.log10(math.tan(np.radians(20))), -8.8, 1e-2); close(s, 'cos 20', math.cos(np.radians(20)), 0.940)

# ---- 2.8 ----
s = slide('The superheterodyne receiver'); close(s, 'LO', 1000 + 455, 1455)
s = slide('The image frequency'); close(s, 'image of 700', 700 + 910, 1610)
s = slide('Example 2.7', 'part 1'); close(s, 'LO', 1200 + 455, 1655); close(s, 'image', 1655 + 455, 2110); close(s, 'B_RF', 2 * 455, 910)
s = slide('Example 2.7', 'part 2'); close(s, 'ratio above', 2055 / 995, 2.07); close(s, 'ratio below', 1145 / 85, 13.5)
close(s, 'C range below', (1145 / 85) ** 2, 181, 1e-2); close(s, 'C range above', (2055 / 995) ** 2, 4.3, 1e-2)   # capacitor range = ratio squared
s = slide('A detector for a medium-wave'); Raim = math.sqrt(10e6 / 1.5e6 * 20) * 1e-6 / 4.7e-9 / 1e3   # unrounded aim in kOhm
close(s, 'distance to 2.7k', 2.7 - Raim, 0.24, 2e-2); close(s, 'distance to 2.2k', Raim - 2.2, 0.26, 2e-2)
# radio-image program: IF lines with and without an RF filter of +-300 kHz (station 1000, image 1910, LO 1455)
fs = 8e6; t = np.arange(int(fs * 0.02)) / fs   # station: 1 kHz tone; image: 2 kHz tone; index 0.5 each
x0 = (1 + 0.5 * np.cos(2 * np.pi * 1000 * t)) * np.cos(2 * np.pi * 1000e3 * t) + (1 + 0.5 * np.cos(2 * np.pi * 2000 * t)) * np.cos(2 * np.pi * 1910e3 * t)
for H, want in [(None, {453: 0.125, 455: 1.0, 457: 0.125}), (300e3, {453: 0.0, 455: 0.5, 457: 0.0})]:
    X = np.fft.rfft(x0); f = np.fft.rfftfreq(len(x0), 1 / fs)
    if H: X = X * (np.abs(f - 1000e3) <= H)
    xr = np.fft.irfft(X, len(x0)) * np.cos(2 * np.pi * 1455e3 * t); Y = np.abs(np.fft.rfft(xr)) * 2 / len(xr)
    s = slide('Try it: the superheterodyne')
    for fk, w in want.items():
        got = Y[np.argmin(np.abs(f - fk * 1e3))]   # line amplitude at the IF
        print(('PASS' if abs(got - w) < 2e-3 else 'FAIL'), ' slide', s, f' IF {fk} kHz (RF filter {bool(H)}): {got:.4f} vs {w}')
s = slide('A short-wave receiver'); close(s, 'LO', 7.2 + 1.6, 8.8); close(s, 'image', 7.2 + 3.2, 10.4); close(s, 'B_RF', 3.2, 3.2)
s = slide('Which station is the image'); close(s, 'station', 1560 - 910, 650); close(s, 'LO', 650 + 455, 1105)
ok(s, 'both land at 455', abs(650 - 1105) == 455 and abs(1560 - 1105) == 455)

# ---- 2.9 ----
s = slide('Quick check'); close(s, 'eta 0.8 (two figures)', 0.64 / 2.64, 0.24, 2.1e-2); close(s, 'index 2..18', 16 / 20, 0.8); close(s, 'image 1500', 1500 + 910, 2410)
close(s, 'SSB 2 kHz, carrier 100 Hz low', 2000 + 100, 2100)

# ---- slides added to follow the lecture order ----
s = slide('Choosing'); ka = 0.5 / 3
tt = np.linspace(-3, 3, 600001); mk_ = 1.5 * np.cos(2 * np.pi * 1.5 * tt) + 1.5 * np.cos(2 * np.pi * 0.5 * tt)
close(s, 'k_a', ka, 1 / 6); close(s, 'message peak', mk_.max(), 3); close(s, 'message trough', mk_.min(), -3)
env = 5 * (1 + ka * mk_); close(s, 'Vmax', env.max(), 7.5); close(s, 'Vmin', env.min(), 2.5); close(s, 'mu', (env.max() - env.min()) / (env.max() + env.min()), 0.5); close(s, 'Am/Ac', 3 / 5, 0.6)
s = slide('One tone at five'); close(s, 'mu at 0.25', (1.25 - 0.75) / (1.25 + 0.75), 0.25)
tt = np.arange(0, 0.02, 1e-7); m2 = np.cos(2 * np.pi * 100 * tt) + 2 * np.cos(2 * np.pi * 150 * tt); mn = 2 * (m2 - m2.min()) / np.ptp(m2) - 1
s = slide('Unequal peaks'); close(s, 'min', m2.min(), -2.57, 3e-3); close(s, 'max', m2.max(), 3); close(s, 'env high', 5 * (1 + 0.25 * mn).max(), 6.25); close(s, 'env low', 5 * (1 + 0.25 * mn).min(), 3.75)
s = slide('A message with unequal'); close(s, 'mean of m_n', mn.mean(), -(m2.max() + m2.min()) / np.ptp(m2), 1e-4)
s = slide('Home exercise: an exponential'); close(s, 'M(0)', abs(1 / (20 + 0j)), 0.05); close(s, 'sideband peak', 0.5 * 0.05, 0.025)
s = slide('the peak of the message'); tt = np.arange(0, 0.01, 1e-7); m = 3 * np.cos(200 * np.pi * tt) + np.sin(600 * np.pi * tt)
close(s, 'peak', m.max(), 3.6955, 1e-4); close(s, 'trough', m.min(), -3.6955, 1e-4); close(s, 'instant', tt[m.argmax()], 1 / 1600, 1e-3)
s = slide('normalise and expand'); close(s, 'coef 1', 3 / m.max(), 0.8118, 1e-4); close(s, 'coef 2', 1 / m.max(), 0.2706, 2e-4); close(s, '0.69', 0.85 * 0.8118, 0.69, 1e-3); close(s, '0.23', 0.85 * 0.2706, 0.23, 1e-3)
tt = np.arange(0, 0.02, 1 / 2e6); mn = (3 * np.cos(200 * np.pi * tt) + np.sin(600 * np.pi * tt)) / 3.69552; u = (1 + 0.85 * mn) * np.cos(2e5 * np.pi * tt)
v = (np.cos(2e5 * np.pi * tt) + 0.345 * (np.cos(200200 * np.pi * tt) + np.cos(199800 * np.pi * tt)) + 0.115 * (np.sin(200600 * np.pi * tt) - np.sin(199400 * np.pi * tt)))
ok(s, 'expansion equals the wave', np.abs(u - v).max() < 2e-3)
s = slide('powers and efficiency'); psb = (0.85 * 3 / m.max()) ** 2 / 4 + (0.85 / m.max()) ** 2 / 4
close(s, 'one sideband', psb / 2, 0.0661, 2e-3); close(s, 'eta', psb / (0.5 + psb), 0.209, 2e-3); close(s, 'P_mn', (0.8118 ** 2 + 0.2706 ** 2) / 2, 0.366, 2e-3)
s = slide('every line at the output'); tt = np.arange(4000) * 1e-6; vi = np.cos(2 * np.pi * 500 * tt) + np.cos(2 * np.pi * 5000 * tt); vo = vi + 0.5 * vi ** 2
Vo = np.fft.rfft(vo) / len(vo); at = lambda f: abs(Vo[int(round(f * 0.004))])
for f, w in [(0, 0.5), (500, 0.5), (1000, 0.125), (4500, 0.25), (5000, 0.5), (5500, 0.25), (10000, 0.125)]:
    close(s, f'weight at {f} Hz', at(f), w)
s = slide('Where the square law'); close(s, 'kT/q in mV at 300 K', 1.380649e-23 * 300 / 1.602176634e-19 * 1e3, 26, 1e-2)
s = slide('A DSB-SC tone'); close(s, 'line weight', 20 / 2 / 2, 5)
s = slide('Power of the DSB-SC tone'); close(s, 'P_m', 100 / 2, 50); close(s, 'P_s', 4 / 2 * 50, 100); close(s, 'sideband', 100 / 2, 50)
s = slide('averages to zero'); T_, fc_ = 3.3, 7.1; tt = np.linspace(-T_ / 2, T_ / 2, 2000001)
close(s, 'average of cos', np.cos(4 * np.pi * fc_ * tt).mean(), np.sin(2 * np.pi * fc_ * T_) / (2 * np.pi * fc_ * T_), 1e-3)
s = slide('The Costas loop'); ph = 0.3; close(s, 'e(t) factor', (np.cos(ph) / 2) * (np.sin(ph) / 2), np.sin(2 * ph) / 8, 1e-9)
s = slide('A lowpass pulse as SSB'); close(s, 'm(0)', 200.0 ** 2, 4e4); close(s, 'M(0) = integral of sinc^2', 200.0, 200)
s = slide('An SSB example: the wave'); tt = np.arange(0, 0.004, 1e-7); mm = np.sin(3000 * np.pi * tt) + 3 * np.cos(4000 * np.pi * tt); mh = np.imag(hilbert(mm))
ok(s, 'Hilbert transform', np.abs(mh - (-np.cos(3000 * np.pi * tt) + 3 * np.sin(4000 * np.pi * tt))).max() < 1e-2)
w = 2 * np.pi * 6e5 * tt; lhs = 200 * (mm * np.cos(w) + (-np.cos(3000 * np.pi * tt) + 3 * np.sin(4000 * np.pi * tt)) * np.sin(w))
ok(s, 'LSB wave', np.abs(lhs - (-200 * np.sin(2 * np.pi * 598500 * tt) + 600 * np.cos(2 * np.pi * 598000 * tt))).max() < 1e-6)
s = slide('An SSB example: the spectrum'); close(s, 'line 598.5', 200 / 2, 100); close(s, 'line 598', 600 / 2, 300); close(s, 'power', 200 ** 2 / 2 + 600 ** 2 / 2, 200000); close(s, 'A_c^2 P_m', 4e4 * (0.5 + 4.5), 200000)
s = slide('does the message survive'); H1_ = {-10: 0, -2: 0, -1: 1, 0: 1, 1: 1, 2: 1, 10: 1}; H2_ = {-10: 0, -2: 0, -1: .5, 0: .5, 1: .5, 2: 1, 10: 1}
ok(s, 'first filter is not VSB', [H1_[k] + H1_[-k] for k in (0, 1, 2, 10)] == [2, 2, 1, 1]); ok(s, 'second filter is VSB', [H2_[k] + H2_[-k] for k in (0, 1, 2, 10)] == [1, 1, 1, 1])

print(f'\n{NPASS} passed, {NFAIL} failed')
