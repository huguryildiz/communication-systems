"""Recompute every numerical answer on the Chapter 4 slides. Run from the repository root:
   .venv/bin/python slides/src/ch3/audit.py
Each check prints PASS/FAIL with the slide it belongs to. The course's own checks of the shared
examples (verify/scenes_m3.py, verify/notes_c3.py) are run first and their counts reported."""
import math, re, subprocess, sys, pathlib
import numpy as np
import sympy as sp
from scipy.special import jv, jn_zeros

ROOT = pathlib.Path(__file__).resolve().parents[3]
BODY = (ROOT / 'slides/src/c3.body.html').read_text()
SECS = re.findall(r'<section.*?</section>', BODY, re.S)
TITLES = [re.sub(r'<[^>]+>', '', m.group(1)) if m else '' for m in [re.search(r'<h2>(.*?)</h2>', s) for s in SECS]]
NPASS = NFAIL = 0


def slide(title):
    """Slide number of the first slide whose title contains this text."""
    for i, t in enumerate(TITLES):
        if title in t:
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


def close(sl, name, got, want, tol=None):
    """Check a value against the slide value. Without tol: within half a unit of the last digit shown."""
    if tol is None:
        r = repr(float(want)) if not isinstance(want, int) else str(want)
        d = len(r.split('.')[1]) if '.' in r and 'e' not in r else 0
        if r.endswith('.0'): d = 0                        # a whole number shown without decimals
        ok(sl, f'{name}: {got:.6g} vs slide {want}', abs(got - want) <= 0.5 * 10 ** -d * (1 + 1e-9))
    else:
        ok(sl, f'{name}: {got:.6g} vs slide {want}', abs(got - want) <= tol * abs(want) + 1e-9)


FS = 2_000_000.0
def tgrid(T, fs=FS): return np.arange(int(round(T * fs))) / fs
def fm_phase(m, kf, fs=FS):
    """FM phase 2 pi kf times the running integral of a sampled message."""
    return 2 * np.pi * kf * np.concatenate([[0.0], np.cumsum((m[1:] + m[:-1]) / 2) / fs])
def finst(phi, fs=FS): return np.gradient(phi, 1 / fs) / (2 * np.pi)
def lines_c(z):
    """Complex Fourier coefficients of one period of a sampled complex envelope."""
    return np.fft.fft(z) / len(z)
def share(beta, k):
    """Power share of the lines |n| <= k for tone FM of index beta."""
    return jv(0, beta) ** 2 + 2 * sum(jv(n, beta) ** 2 for n in range(1, k + 1))
cos, sin, pi = np.cos, np.sin, np.pi

# ---- the course's own checks of the examples shared with the site and the notes ----
sys.path.insert(0, str(ROOT / 'verify'))
import scenes_m3                                   # CHECKS: {name, stated, derive, tol}
bad = [c['name'] for c in scenes_m3.CHECKS if abs(c['derive']() - c['stated']) > c.get('tol', 5e-3) * max(abs(c['stated']), 1e-300)]
ok(0, f'verify/scenes_m3.py: {len(scenes_m3.CHECKS) - len(bad)} of {len(scenes_m3.CHECKS)} pass {bad}', not bad)
r = subprocess.run([sys.executable, 'notes_c3.py'], cwd=ROOT / 'verify', capture_output=True, text=True)
p, f = r.stdout.count('PASS'), r.stdout.count('FAIL')
ok(0, f'verify/notes_c3.py: {p} passed, {f} failed', f == 0 and p > 0)

# ---- 3.1 ----
s = slide('Deviation and the modulation index')
t = tgrid(0.01); close(s, 'beta_f = max|k_f m|/W, k_f 4k, 2 V, W 2k', np.max(np.abs(finst(fm_phase(2 * cos(2 * pi * 2000 * t), 4000))[5:-5])) / 2000, 4)
s = slide('A tone in PM and FM (2/2)')
close(s, 'FM peak phase 1 kHz', np.ptp(fm_phase(cos(2 * pi * 1000 * t), 2000)) / 2, 2)
close(s, 'FM peak phase 2 kHz', np.ptp(fm_phase(cos(2 * pi * 2000 * t), 2000)) / 2, 1)
# Example 4.1
s = slide('Example 4.1: an FM wave from two tones (1/3)')
t = tgrid(2e-3); m = cos(6000 * pi * t) + 4 * sin(3000 * pi * t)
close(s, 'max|m|', np.max(np.abs(m)), 5); close(s, 'W', 6000 * pi / (2 * pi), 3000)
x = sp.symbols('x'); ok(s, 'cos 2x = 1-2 sin^2 x, g(s)=1+4s-2s^2 at -1, 1 = -5, 3', sp.simplify(sp.cos(2 * x) - (1 - 2 * sp.sin(x) ** 2)) == 0 and (1 - 4 - 2, 1 + 4 - 2) == (-5, 3))
s = slide('Example 4.1: an FM wave from two tones (2/3)')
kf = 2 * 3000 / 5; close(s, 'k_f', kf, 1200)
dev = finst(fm_phase(m, kf))[5:-5]
close(s, 'Delta f_max', np.max(np.abs(dev)), 6000); close(s, 'f_i - f_c min', dev.min(), -6000); close(s, 'f_i - f_c max (figure 3.6 kHz)', dev.max(), 3600, 2e-2)
s = slide('Example 4.1: an FM wave from two tones (3/3)')
tt = sp.symbols('t'); ph = 2 * sp.pi * 1200 * sp.integrate(sp.cos(6000 * sp.pi * tt) + 4 * sp.sin(3000 * sp.pi * tt), tt)
ok(s, f'phi = {sp.simplify(ph)}', sp.simplify(ph - (sp.Rational(2, 5) * sp.sin(6000 * sp.pi * tt) - sp.Rational(16, 5) * sp.cos(3000 * sp.pi * tt))) == 0)
# Example 4.2
s = slide('Example 4.2: a narrowband wave (1/2)')
close(s, 'power', 20 ** 2 / 2, 200); t = tgrid(4e-3); phi = 0.5 * sin(1500 * pi * t) * cos(1500 * pi * t)
close(s, 'beta', np.max(np.abs(phi)), 0.25); close(s, 'Delta f_max', np.max(np.abs(finst(phi)[2:-2])), 375)
s = slide('Example 4.2: a narrowband wave (2/2)')
close(s, 'carrier 20 J0(0.25)', 20 * jv(0, 0.25), 19.69, 1e-3)
close(s, 'exact J1(0.25)*20 vs 2.5 (approx)', 20 * jv(1, 0.25), 2.4805, 1e-4)
close(s, 'approx power', 200 + 2 * 2.5 ** 2 / 2, 206.25); close(s, '3 % high', 206.25 / 200 - 1, 0.03, 0.05)
s = slide('Deviation constant from a measured swing')
close(s, 'Delta f', (100.05 - 99.95) / 2 * 1e3, 50); close(s, 'k_f', 50 / 2.5, 20); close(s, 'beta_f', 50 / 10, 5)
close(s, 'k_p', 5 / 2.5, 2); close(s, 'beta_f at 20 kHz', 50 / 20, 2.5)
s = slide('PM of a triangle message')
t = tgrid(4e-3); tri = 2 * (2 * np.abs(2 * ((t / 2e-3) % 1) - 1) - 1)     # +-2 V triangle, period 2 ms
close(s, 'peak phase', 0.5 * np.max(np.abs(tri)), 1); fi = finst(0.5 * tri)
close(s, 'f_i - f_c on the ramps', np.median(np.abs(fi)), 318.3, 1e-3)
s = slide('Lines of a narrowband FM tone')
close(s, 'beta', 150 * 2 / 2500, 0.12); close(s, 'sideband A beta/2', 8 * 0.12 / 2, 0.48); close(s, 'exact 8 J1(0.12)', 8 * jv(1, 0.12), 0.48, 5e-3)

# ---- 3.2 ----
s = slide('A tone gives lines (2/2)')
N = 4096; u = np.arange(N) / N; c = lines_c(np.exp(1j * 2 * sin(2 * pi * u)))
ok(s, 'c_n of e^{j2 sin} = J_n(2), n=-5..5', all(abs(c[n % N] - jv(n, 2)) < 1e-12 for n in range(-5, 6)))
s = slide('PM by a tone')
c = lines_c(np.exp(1j * 2 * cos(2 * pi * u)))
ok(s, 'c_n of e^{j2 cos} = j^n J_n(2), n=-5..5', all(abs(c[n % N] - (1j) ** n * jv(n, 2)) < 1e-12 for n in range(-5, 6)))
s = slide('Bessel functions (1/2)')
ok(s, 'J_{-n} = (-1)^n J_n, n=1..6, beta 0.7, 2.4, 7', all(abs(jv(-n, b) - (-1) ** n * jv(n, b)) < 1e-12 for n in range(1, 7) for b in (0.7, 2.4, 7)))
s = slide('Bessel functions (2/2)')
close(s, 'J1(0.2)', jv(1, 0.2), 0.0995, 1e-3); close(s, 'J0(0.2)', jv(0, 0.2), 0.990, 1e-3); close(s, 'ratio', jv(1, 0.2) / jv(0, 0.2), 0.1005, 1e-3)
close(s, 'J0 zero 1', jn_zeros(0, 2)[0], 2.405, 1e-3); close(s, 'J0 zero 2', jn_zeros(0, 2)[1], 5.520, 1e-3)
ok(s, 'small-beta J_n ~ beta^n/(2^n n!) (n=3, beta 0.05)', abs(jv(3, 0.05) / (0.05 ** 3 / (8 * 6)) - 1) < 1e-3)
s = slide('The power stays the same')
ok(s, 'sum J_n^2 = 1 at beta 0.5, 2.405, 7', all(abs(sum(jv(n, b) ** 2 for n in range(-60, 61)) - 1) < 1e-12 for b in (0.5, 2.405, 7)))
s = slide('Effective bandwidth of a tone')
sh = {b: share(b, b + 1) for b in range(1, 11)}
ok(s, f'whole-number beta 1..9: min share {min(sh[b] for b in range(1, 10)):.5f} >= 0.99', all(sh[b] >= 0.99 for b in range(1, 10)))
print(f'INFO  beta=9 share {sh[9]:.5f}, beta=10 share {sh[10]:.5f} (below 99 %: the bound "up to 9" is needed)')
grid = np.linspace(0.01, 10, 2000); worst = min(share(b, int(np.floor(b + 1))) for b in grid)
print(f'INFO  worst share over real beta in (0, 10] with |n| <= floor(beta+1): {worst:.4f}')
close(s, 'beta=3 share', share(3, 4), 0.996, 1e-3); close(s, 'B_c beta 3 f_m 5', 2 * 4 * 5, 40)
# Example 4.3
s = slide('Example 4.3: the strong lines of an FM wave (1/3)'); close(s, 'beta', 7500 / 5000, 1.5)
s = slide('Example 4.3: the strong lines of an FM wave (2/3)')
for n, Jv, A, P in [(0, 0.5118, 25.59, 327.5), (1, 0.5579, 27.90, 389.1), (2, 0.2321, 11.60, 67.3), (3, 0.0610, 3.05, 4.65)]:
    close(s, f'J{n}(1.5)', jv(n, 1.5), Jv, 1e-3); close(s, f'50 J{n}', 50 * jv(n, 1.5), A, 2e-3); close(s, f'P{n}', (50 * jv(n, 1.5)) ** 2 / 2, P, 3e-3)
ok(s, '0.05 P_c = 62.5; line 2 above, line 3 below', (50 * jv(2, 1.5)) ** 2 / 2 >= 62.5 > (50 * jv(3, 1.5)) ** 2 / 2)
s = slide('Example 4.3: the strong lines of an FM wave (3/3)')
close(s, 'B_c', 2 * 2.5 * 5000, 25000); close(s, 'five lines power', 1250 * share(1.5, 2), 1240.3, 1e-4); close(s, 'share', share(1.5, 2), 0.992, 1e-3)
t = tgrid(2e-3, 1e8); uu = 50 * cos(2 * pi * 1e7 * t + 1.5 * sin(2 * pi * 5000 * t))
X = np.fft.rfft(uu) * 2 / len(uu); fr = np.fft.rfftfreq(len(uu), 1e-8)
for n, A in [(-2, 11.60), (-1, -27.90), (0, 25.59), (1, 27.90), (2, 11.60)]:
    k = np.argmin(np.abs(fr - (1e7 + 5000 * n))); close(s, f'FFT line {n:+d} (real part)', X[k].real, A, 2e-3)
s = slide('Tone frequency in FM and PM')
close(s, 'FM 10 kHz', 2 * (50 + 10), 120); close(s, 'FM 20 kHz', 2 * (50 + 20), 140)
close(s, 'fig beta 4 f_m 1', 2 * 5 * 1, 10); close(s, 'fig FM f_m 2', 2 * 3 * 2, 12); close(s, 'fig PM f_m 2', 2 * 5 * 2, 20)
ok(s, 'lines in band = 2 floor(beta)+3 (beta 0.5, 2, 3.7)', all(sum(1 for n in range(-50, 51) if abs(n) <= b + 1) == 2 * math.floor(b) + 3 for b in (0.5, 2, 3.7)))
s = slide('Lines and powers of a tone FM wave')
close(s, 'beta', 1600 * 3 / 4000, 1.2)
for n, Jv in enumerate([0.6711, 0.4983, 0.1593, 0.0329]): close(s, f'J{n}(1.2)', jv(n, 1.2), Jv, 2e-3)
for n, A in enumerate([13.42, 9.97, 3.19, 0.66]): close(s, f'20 J{n}', 20 * jv(n, 1.2), A, 5e-3)
close(s, 'B_c', 2 * 2.2 * 4, 17.6); close(s, 'share |n|<=2', share(1.2, 2), 0.998, 1e-3)
s = slide('Setting the deviation with a carrier null')
z1, z2 = jn_zeros(0, 2); close(s, 'first zero', z1, 2.4048); close(s, 'Delta f kHz', z1 * 2.5, 6.012, 1e-4)
close(s, 'k_f', z1 * 2500 / 0.8, 7515, 1e-4); close(s, 'sideband power', 32 * (1 - jv(0, z1) ** 2), 32, 1e-9)
close(s, 'second zero', z2, 5.5201); close(s, 'second-null amplitude', z2 * 2500 / (z1 * 2500 / 0.8), 1.836, 3e-4)
s = slide('PM and FM by the same tone')
close(s, 'beta_p', 1.5 * 2, 3); close(s, 'beta_f', 4500 * 2 / 3000, 3); close(s, 'B_c', 2 * 4 * 3, 24)
close(s, 'PM at 6 kHz', 2 * 4 * 6, 48); close(s, 'FM at 6 kHz', 2 * (9 + 6), 30)

# ---- 3.3 ----
s = slide("Carson's rule for any message")
close(s, 'example', 2 * (40 + 10), 100)
t = tgrid(1e-3); dev = finst(4 * sin(2 * pi * 1000 * t) + sin(2 * pi * 3000 * t))[3:-3]
close(s, 'two-tone Delta f', np.max(np.abs(dev)), 7000, 1e-3); close(s, 'B_c', 2 * (7 + 3), 20)
N = 8192; u = np.arange(N) / N; c = lines_c(np.exp(1j * (4 * sin(2 * pi * u) + sin(2 * pi * 3 * u))))
close(s, 'two-tone share inside +-10 kHz (Try it 99.8 %)', sum(abs(c[n % N]) ** 2 for n in range(-10, 11)), 0.998, 1e-3)
s = slide('Narrowband and wideband')
close(s, 'broadcast B_c', 2 * (75 + 15), 180); close(s, 'beta 5: 2(beta+1)', 2 * 6, 12)
s = slide('Example 4.4: a message with a mean (1/2)')
close(s, 'k_f', 3 * 2000 / 6, 1000); close(s, 'Delta f', 1000 * 6, 6000)
s = slide('Example 4.4: a message with a mean (2/2)')
close(s, 'tone index', 2 * pi * 1000 * 3 / (4000 * pi), 1.5); close(s, 'P_u', 100 ** 2 / 2, 5000); close(s, 'B_c', 2 * 4 * 2, 16)
sh8 = sum(jv(n, 1.5) ** 2 for n in range(-60, 61) if abs(3 + 2 * n) <= 8)        # lines at f_c+3+2n kHz inside f_c +- 8
close(s, 'share in f_c +- 8 kHz', sh8, 0.996, 1e-3)
s = slide('Example 4.5: a square-wave message (1/3)')
close(s, 'Delta f', 4000 * 1, 4000); close(s, 'phase swing in half period', 8000 * pi * 0.5e-3 / pi, 4); close(s, 'B_c', 2 * (4 + 3), 14)
s = slide('Example 4.5: a square-wave message (3/3)')
N = 1 << 16; u = np.arange(N) / N; tri = np.where(u < 0.5, -2 * pi + 8 * pi * u, 6 * pi - 8 * pi * u)
c = lines_c(np.exp(1j * tri)); P = {n: abs(c[n % N]) ** 2 for n in range(-12, 13)}
for n, w in [(1, 0.0288), (3, 0.1323), (5, 0.0801), (7, 0.0060), (4, 0.25), (2, 0.0)]:
    close(s, f'|c_{n}|^2', P[n], w, 1e-2 if n == 7 else 3e-3) if w else ok(s, f'|c_{n}|^2 = 0', P[n] < 1e-8)
close(s, 'closed form |c_3|^2', 64 / (pi ** 2 * 49), 0.1323, 1e-3)
close(s, 'odd sum one side', sum(64 / (pi ** 2 * (16 - n * n) ** 2) for n in (1, 3, 5, 7)), 0.2472, 1e-3)
close(s, 'share |n|<=7', sum(P[n] for n in range(-7, 8)), 0.9943, 5e-5); close(s, 'power in band, A_c=10', 50 * sum(P[n] for n in range(-7, 8)), 49.7, 2e-3)
s = slide('Carson band of a voice FM link')
close(s, 'beta', 5 / 3.4, 1.47, 3e-3); close(s, 'B_c', 2 * 8.4, 16.8); close(s, 'ratio', 16.8 / 6.8, 2.47, 3e-3)
close(s, 'doubled', 2 * 13.4, 26.8); close(s, '2 beta W', 2 * 5, 10)
s = slide('Carson band of a two-tone PM wave')
t = tgrid(2e-3); close(s, 'max|m|', np.max(np.abs(cos(2 * pi * 1000 * t) + 0.5 * cos(2 * pi * 2500 * t))), 1.5)
close(s, 'B_c', 2 * 4 * 2.5, 20); close(s, 'FM Delta f', 10 - 2.5, 7.5)

# ---- 3.4 ----
s = slide('Direct FM: the varactor VCO')
L0 = 1 / ((2 * pi * 1e7) ** 2 * 100e-12); mm = np.linspace(-2, 2, 401)
ex = 1 / (2 * pi * np.sqrt(L0 * (100e-12 + 0.5e-12 * mm))) - 1e7; ln = -1e7 * 0.5 / 200 * mm
close(s, 'line vs exact within 0.4 kHz', np.max(np.abs(ex - ln)) / 1e3, 0.4, 0.06)
close(s, 'Delta f |m|<=2', 1e7 * 0.5 * 2 / 200 / 1e3, 50); close(s, 'exact at 40 V', 1e7 * (1 / math.sqrt(1.2) - 1) / 1e3, -871, 1e-3)
s = slide('Indirect FM: narrowband'); close(s, 'n', 80000 / 20, 4000)
s = slide('Example 4.6: an Armstrong transmitter (1/2)')
close(s, 'n', 75000 / 25, 3000); close(s, 'n f_c1 MHz', 3000 * 0.1, 300); close(s, 'f_LO', 300 - 96, 204); close(s, 'sum', 300 + 204, 504)
s = slide('Example 4.6: an Armstrong transmitter (2/2)')
close(s, 'beta_1', 25 / 50, 0.5); close(s, 'beta_1 at 15 kHz', 25 / 15000, 0.0017, 2e-2); close(s, 'beta at 50 Hz', 3000 * 0.5, 1500); close(s, 'beta at 15 kHz', 75 / 15, 5)
s = slide('Example 4.7: a square-law doubler (1/2)')
for n, A in enumerate([4.16, 5.42, 7.78, 4.95, 2.11]): close(s, f'16|J{n}(3)|', 16 * abs(jv(n, 3)), A, 3e-3)
close(s, 'B_c', 2 * 4 * 5, 40)
fs = 4e7; t = np.arange(int(fs * 2e-3)) / fs; y = 2 * (4 * cos(2 * pi * 1.5e6 * t + 1.5 * sin(2 * pi * 5000 * t))) ** 2
Y = np.fft.rfft(y) / len(y); fr = np.fft.rfftfreq(len(y), 1 / fs)
close(s, 'FFT DC', Y[0].real, 16, 1e-4); close(s, 'FFT line at 3.01 MHz', 2 * abs(Y[np.argmin(abs(fr - 3.01e6))]), 7.78, 2e-3)
s = slide('Example 4.7: a square-law doubler (2/2)')
close(s, 'z amplitude', 16 * jv(2, 3), 7.78, 2e-3); close(s, 'J2(3)^2', jv(2, 3) ** 2, 0.2363, 1e-3); close(s, 'z power', 128 * jv(2, 3) ** 2, 30.2, 2e-3)
ok(s, 'filter 3.007..3.013 holds only n=2', [n for n in range(-10, 11) if 3.007e6 <= 3e6 + 5000 * n <= 3.013e6] == [2])
s = slide('FM to AM: the discriminator'); close(s, 'envelope ratio', 125 / 75, 5 / 3)
s = slide('The balanced discriminator')
b = 1.0; h = lambda y: 1 / np.sqrt(1 + (y / b) ** 2); x = np.linspace(-1.35, 1.35, 2001); D = h(x + 1.5) - h(x - 1.5)
slope = (D[1001] - D[999]) / (x[1001] - x[999]); lin = slope * x
dev_ = np.max(np.abs(D - lin)[np.abs(x) > 1e-6] / np.abs(lin[np.abs(x) > 1e-6]))
ok(s, f'difference within 5 % of the line over |x|<=1.35b (worst {100 * dev_:.2f} %)', dev_ <= 0.05)
ok(s, 'D odd about f_c', np.allclose(D, -D[::-1]))
s = slide('The phase-locked loop (1/4)'); close(s, 'v', 25 / 10, 2.5)
s = slide('The phase-locked loop (3/4)'); close(s, 'K', 10 * 2, 20)
s = slide('The phase-locked loop (4/4)')
close(s, 'k_f/k_v', 30 / 10, 3); close(s, 'gain at K=W', 1 / math.sqrt(2), 0.71, 5e-3); close(s, 'phase at K=W', math.degrees(math.atan(1)), 45)
s = slide('A varactor VCO design')
close(s, 'L_0 uH', 1 / ((2 * pi * 5e6) ** 2 * 200e-12) * 1e6, 5.07, 2e-3); close(s, 'k_f kHz/V', -5e6 * 1 / 400 / 1e3, -12.5)
close(s, 'Delta f', 12.5 * 3, 37.5); ex3 = 5e6 * (1 / math.sqrt(1.015) - 1) / 1e3
close(s, 'exact at 3 V', ex3, -37.08, 1e-3); close(s, '1/sqrt(1.015)', 1 / math.sqrt(1.015), 0.992583, 1e-6); close(s, 'shown product', 5e6 * (0.992583 - 1) / 1e3, -37.08, 5e-4); close(s, 'line off by', 37.5 + ex3, 0.42, 2e-2)
s = slide('An indirect FM transmitter plan')
close(s, 'n', 75000 / 15, 5000); close(s, 'n f_c1 MHz', 5000 * 0.12, 600); close(s, 'f_LO', 600 - 91.5, 508.5)
close(s, 'beta_1 at 30 Hz', 15 / 30, 0.5); close(s, 'beta_1 at 15 kHz', 15 / 15000, 0.001)
s = slide('A PLL with a constant loop filter')
close(s, 'K', 25 * 0.8, 20); close(s, 'v gain', 50 / 25, 2); close(s, 'gain at 2 kHz', 1 / math.sqrt(1 + 0.01), 0.995, 1e-3); close(s, 'output amplitude', 2 * 0.1 / math.sqrt(1.01), 0.199, 2e-3)
close(s, 'phi_e', 5 / 20, 0.25); err = 1 - math.sin(0.25) / 0.25
ok(s, f'sin(0.25) is 1 % below 0.25 (relative gap {100 * err:.2f} %, rounds to 1 %)', round(100 * err) == 1)
# first-order loop by simulation: output amplitude at 2 kHz and peak phase error
fs = 1e6; t = np.arange(int(fs * 5e-3)) / fs; phi = fm_phase(0.1 * cos(2 * pi * 2000 * t), 50e3, fs)
pv = 0.0; pe = np.empty_like(t); v = np.empty_like(t)
for i in range(len(t)):
    pe[i] = math.sin(phi[i] - pv); v[i] = 0.8 * pe[i]; pv += 2 * pi * 25e3 * v[i] / fs
close(s, 'simulated peak output / 0.1 = gain*2', np.max(np.abs(v[len(t) // 2:])) / 0.1, 2 * 0.995, 5e-3)
close(s, 'simulated peak phase error (sin)', np.max(np.abs(np.arcsin(pe[len(t) // 2:]))), 0.25, 2e-2)

# ---- 3.5 ----
s = slide('The FM broadcast band')
close(s, 'channels', 20000 / 200, 100); close(s, 'B_c', 2 * (75 + 15), 180); close(s, 'guard', (200 - 180) / 2, 10)
s = slide('The FM superheterodyne'); close(s, '2 f_IF', 2 * 10.7, 21.4)
s = slide('Example 4.8'); close(s, 'f_LO', 98.1 + 10.7, 108.8); close(s, 'image', 108.8 + 10.7, 119.5); close(s, 'f_c - f_IF', 98.1 - 10.7, 87.4)
s = slide('The limiter (1/2)')
th = np.linspace(-pi, pi, 200001); a1 = np.trapezoid(np.sign(cos(th)) * cos(th), th) / pi; a3 = np.trapezoid(np.sign(cos(th)) * cos(3 * th), th) / pi
close(s, 'a1 = 4/pi', a1, 4 / pi, 1e-4); close(s, 'a3 = -4/(3 pi)', a3, -4 / (3 * pi), 1e-3); close(s, 'int |cos| = 4', np.trapezoid(np.abs(cos(th)), th), 4, 1e-4)
s = slide('The limiter (2/2)'); close(s, '4/pi', 4 / pi, 1.27, 3e-3)
s = slide('FM stereo: the composite'); close(s, 'DSB band', 38 - 15, 23); close(s, 'DSB band top', 38 + 15, 53)
s = slide('FM stereo: the decoder'); close(s, 'R', (1.2 + 0.4) / 2, 0.8)
s = slide('Example 4.9: a stereo composite (1/2)')
fs = 1e6; t = np.arange(int(fs * 1e-2)) / fs; mL, mR = cos(2 * pi * 2000 * t), cos(2 * pi * 5000 * t)
xc = (mL + mR) + 0.2 * cos(2 * pi * 19e3 * t) + (mL - mR) * cos(2 * pi * 38e3 * t)
X = np.fft.rfft(xc) * 2 / len(xc); fr = np.fft.rfftfreq(len(xc), 1 / fs)
want = {2: 1, 5: 1, 19: 0.2, 33: -0.5, 36: 0.5, 40: 0.5, 43: -0.5}
ok(s, 'composite lines (signed)', all(abs(X[np.argmin(abs(fr - k * 1e3))].real - w) < 1e-9 for k, w in want.items()))
ok(s, 'no other lines', np.sum(np.abs(X) > 1e-6) == len(want))
s = slide('Example 4.9: a stereo composite (2/2)')
def lp(x, fc):
    Xx = np.fft.rfft(x); Xx[fr > fc] = 0; return np.fft.irfft(Xx, len(x))
Sx = lp(xc, 15e3); Dx = lp(2 * xc * cos(2 * pi * 38e3 * t), 15e3)
ok(s, 'mono = sum, L and R recovered', np.allclose(Sx, mL + mR, atol=1e-9) and np.allclose((Sx + Dx) / 2, mL, atol=1e-9) and np.allclose((Sx - Dx) / 2, mR, atol=1e-9))
s = slide('A receiver with its oscillator below')
close(s, 'f_LO', 100.3 - 10.7, 89.6); close(s, 'image', 100.3 - 21.4, 78.9); close(s, 'bound', 88 + 21.4, 109.4)
s = slide('A limiter as a frequency tripler')
close(s, '4/pi', 4 / pi, 1.273, 1e-3); close(s, '4/(3 pi)', 4 / (3 * pi), 0.424, 1e-3); close(s, 'deviation', 3 * 5, 15)
s = slide('The deviation budget')
g = np.linspace(-0.45, 0.45, 181); L_, R_ = np.meshgrid(g, g); worst = np.max(np.abs(L_ + R_) + np.abs(L_ - R_))
close(s, 'max |S|+|D|', worst, 0.9, 1e-9); close(s, 'Delta f', 75 * 1.0, 75); close(s, 'pilot deviation', 75 * 0.1, 7.5)
fs = 1e6; t = np.arange(int(fs * 0.05)) / fs; mL, mR = 0.45 * cos(2 * pi * 1234 * t), -0.45 * cos(2 * pi * 2345 * t)
xc = (mL + mR) + 0.1 * cos(2 * pi * 19e3 * t) + (mL - mR) * cos(2 * pi * 38e3 * t)
ok(s, f'max|x| of a full-scale composite <= 1 ({np.max(np.abs(xc)):.4f})', np.max(np.abs(xc)) <= 1 + 1e-9)

# ---- 3.6 ----
s = slide('AM and FM compared'); close(s, 'AM sideband a/2', 0.5 / 2, 0.25); close(s, 'WBFM Carson', 2 * 6 * 5, 60)
s = slide('Quick check')
close(s, 'index', 4000 / 1000, 4); close(s, 'Carson', 2 * 4 * 10, 80); close(s, 'first zero', jn_zeros(0, 1)[0], 2.405, 1e-3)
close(s, 'multiplier', 2 * 8, 16); close(s, 'power', 100 / 2, 50); close(s, 'image', 90.1 + 21.4, 111.5)
s = slide('The chain: Wideband FM'); close(s, 'chFwb Carson', 2 * 6 * 5, 60)


# ---- Try it tables (each recomputed with the method its program uses) ----
s = slide('Try it: FM and PM')
for fm_, b in [(500, 4), (1000, 2), (2000, 1), (4000, 0.5)]: close(s, f'beta_f at {fm_} Hz', 2000 * 1 / fm_, b)
close(s, 'Ex 3.2 exact sideband', 20 * jv(1, 0.25), 2.4805)
s = slide('Try it: Bessel lines')
for n, v in enumerate([0.2239, 0.5767, 0.3528, 0.1289]): close(s, f'|J{n}(2)|', abs(jv(n, 2)), v)
for b, v in [(1, 99.92), (3, 99.60), (5, 99.36)]: close(s, f'share beta={b}', 100 * share(b, b + 1), v)
close(s, 'Ex 3.3 kept power', 1250 * share(1.5, 2), 1240.35)
s = slide('Try it: Carson')
N = 1 << 16; u = np.arange(N) / N; tri = np.where(u < 0.5, -2 * pi + 8 * pi * u, 6 * pi - 8 * pi * u)
c = lines_c(np.exp(1j * tri))
for n, v in [(1, 0.0288), (2, 0.0), (3, 0.1323), (4, 0.25), (5, 0.0801)]: close(s, f'|c_{n}|^2', abs(c[n]) ** 2, v)
close(s, 'square share %', 100 * sum(abs(c[n % N]) ** 2 for n in range(-7, 8)), 99.4)
close(s, 'Ex 3.4 share %', 100 * sum(jv(n, 1.5) ** 2 for n in range(-60, 61) if abs(3 + 2 * n) <= 8), 99.6)
s = slide('Try it: FM demodulators')
L0 = 1 / ((2 * pi * 1e7) ** 2 * 100e-12); close(s, 'L_0 uH', L0 * 1e6, 2.533)
for mv, v in [(2, -49.63), (-2, 50.38)]: close(s, f'exact at {mv} V', (1 / (2 * pi * np.sqrt(L0 * (100e-12 + 0.5e-12 * mv))) - 1e7) / 1e3, v)
close(s, 'differentiator ratio', 125 / 75, 1.667)
fs = 1e6; dt = 1 / fs; t = np.arange(4000) * dt
for K, phmax, outpk in [(20e3, 0.41, 7.99), (5e3, 7.90, 5.00)]:
    pe = 0.0; pes = np.zeros(len(t)); out = np.zeros(len(t))
    for i in range(len(t)):
        pes[i] = pe; out[i] = K * math.sin(pe); pe += dt * 2 * pi * (8e3 * math.cos(2 * pi * 1e3 * t[i]) - K * math.sin(pe))
    k = t >= 1e-3
    close(s, f'K={K/1e3:.0f} kHz largest |phi_e|', np.abs(pes[k]).max(), phmax); close(s, f'K={K/1e3:.0f} kHz output peak kHz', out[k].max() / 1e3, outpk)
s = slide('Try it: FM stereo')
f_ = np.arange(881, 1080, 2) / 10; close(s, 'channels', len(f_), 100); close(s, 'lowest image', f_.min() + 21.4, 109.5)
ok(s, 'no image inside 88-108', not np.any((f_ + 21.4 >= 88) & (f_ + 21.4 <= 108)))

# ---- limit, narrowband forms, 1 % bandwidth, loop response, cube law, receivers, stereo ----
s = slide('Instantaneous frequency as a limit')
th = lambda t: 2 * pi * 100 * t + 40 * t ** 2
close(s, 'difference quotient tends to theta\'/2pi at t=1', (th(1 + 1e-7) - th(1)) / (2 * pi * 1e-7), 100 + 80 / (2 * pi), 1e-5)
s = slide('One modulator builds the other')
t = tgrid(0.004); m = np.sin(2 * pi * 500 * t); dm = 2 * pi * 500 * cos(2 * pi * 500 * t); kp = 1.7
ok(s, 'PM of m is FM of m\' with k_f = k_p/2pi', np.max(np.abs(fm_phase(dm, kp / (2 * pi)) - kp * m)) < 1e-3)
s = slide('Narrowband FM and AM for one tone')
close(s, 'sideband a A_c/2', 0.2 * 12 / 2, 1.2); close(s, 'three-line power', 12 ** 2 / 2 + 2 * 1.2 ** 2 / 2, 73.44)
a_, b_, x_ = sp.symbols('a b x', real=True)
ok(s, 'narrowband signs: -b sin x sin y = b/2 [cos(x+y) - cos(x-y)]', sp.simplify(sp.expand_trig(-b_ * sp.sin(a_) * sp.sin(x_) - b_ / 2 * (sp.cos(a_ + x_) - sp.cos(a_ - x_)))) == 0)
s = slide('Small and large index')
close(s, 'J0(0.01) -> 1', jv(0, 0.01), 1, 1e-4); close(s, 'J1(0.01) -> beta/2', jv(1, 0.01), 0.005, 1e-4)
def nmax(beta): return max(n for n in range(1, 200) if abs(jv(n, beta)) > 0.01)
s = slide('The 1 % bandwidth')
for b, n2, r in [(0.2, 2, 10), (0.5, 4, 8), (1.5, 8, 5.33), (3, 12, 4), (4, 14, 3.5), (7, 20, 2.86), (12, 32, 2.67), (25, 60, 2.4)]:
    close(s, f'2 n_max at beta={b}', 2 * nmax(b), n2); close(s, f'ratio at beta={b}', 2 * nmax(b) / b, r)
    n = nmax(b); ok(s, f'threshold margin over 7 % at beta={b}', abs(jv(n, b)) > 0.0107 and abs(jv(n + 1, b)) < 0.0093)
close(s, 'J6(3)', jv(6, 3), 0.0114); close(s, 'J7(3)', jv(7, 3), 0.0025); close(s, 'B 1% at beta=3, 5 kHz', 2 * nmax(3) * 5, 60)
s = slide('The universal bandwidth curve'); ok(s, 'Carson ratio is below the 1 % ratio from beta = 0.5 up', all(2 * (1 + 1 / b) < 2 * nmax(b) / b for b in (0.5, 1.5, 3, 4, 7, 12, 25)))
s = slide('Two bandwidth estimates')
close(s, 'D', 24 / 8, 3); close(s, 'Carson', 2 * (24 + 8), 64); close(s, '1 % band', 2 * nmax(3) * 8, 96); close(s, 'shortfall %', 100 * 32 / 96, 33); close(s, 'share in Carson band', 100 * share(3, 4), 99.6)
s = slide('The loop as a filter on the phase')
H = 12 / (12 + 5j); close(s, '|H1|', abs(H), 0.923); close(s, 'lag deg', -np.degrees(np.angle(H)), 22.6)
ok(s, '1 - jf/(jf+K) = K/(K+jf)', abs((1 - 5j / (5j + 12)) - H) < 1e-12)
s = slide('Nonlinear devices and FM (1/2)')
th = np.linspace(0, 2 * pi, 4096, endpoint=False); a1, a2, a3, Ac = 10, 0.4, -0.2, 2
y = a1 * Ac * cos(th) + a2 * (Ac * cos(th)) ** 2 + a3 * (Ac * cos(th)) ** 3
c = np.fft.rfft(y).real / len(th); c[1:] *= 2
s2 = slide('An FM wave through a cube law')
close(s, 'DC term', c[0], a2 * Ac ** 2 / 2, 1e-9); close(s2, 'gain at f_c', c[1], 18.8); close(s2, 'term at 2 f_c', c[2], 0.8); close(s, 'term at 3 f_c', c[3], a3 * Ac ** 3 / 4, 1e-9)
close(s2, 'bandwidth at f_c', 2 * (20 + 5), 50); close(s2, 'deviation at 2 f_c', 2 * 20, 40); close(s2, '3 df + 2W', 3 * 20 + 2 * 5, 70)
s = slide('AM and FM broadcast receivers'); close(s, 'f_LO', 750 + 455, 1205); close(s, 'image', 750 + 2 * 455, 1660)
s = slide('FM stereo: the transmitter'); t = tgrid(1e-3)
ok(s, 'doubled pilot: 2cos^2 - 1 = cos at 38 kHz', np.max(np.abs(2 * cos(2 * pi * 19000 * t) ** 2 - 1 - cos(2 * pi * 38000 * t))) < 1e-9)

print(f'\n{NPASS} passed, {NFAIL} failed')
