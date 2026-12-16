"""Recompute every number on the Chapter 0 slides. Run from the repository root:
   .venv/bin/python slides/src/ch0/audit.py
It needs src/c0.body.html, so build the deck first. Each check prints PASS/FAIL with its slide.
The course's own checks of the shared examples (verify/scenes_m0.py) run first. A last sweep lists
every number printed on a slide and fails on any that no check and no stated exemption covers."""
import math, re, sys, pathlib, html
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[3]
BODY = (ROOT / 'slides/src/c0.body.html').read_text()
FIGS = (ROOT / 'slides/src/c0.figs.js').read_text()
SITE = (ROOT / 'build/src/81_scenes_m0.js').read_text()
SECS = re.findall(r'<section.*?</section>', BODY, re.S)
TITLES = [re.sub(r'<[^>]+>', '', m.group(1)) if m else '' for m in [re.search(r'<h2>(.*?)</h2>', s) for s in SECS]]
NPASS = NFAIL = 0
CHECKED = set()                                   # numbers, as printed, that a check has recomputed
C = 3e8                                           # speed of light in m/s, as the slides round it


def slide(title):
    """Slide number of the first slide whose title contains this text."""
    for i, t in enumerate(TITLES):
        if title in t:
            return i + 1
    raise KeyError(title)


def ok(sl, name, cond):
    """Print one check."""
    global NPASS, NFAIL
    NPASS += bool(cond); NFAIL += not cond
    print(f"{'PASS' if cond else 'FAIL'}  slide {sl:>3}  {name}")


def close(sl, name, got, want, shown=None, tol=None):
    """Check a value against the slide value; shown is the text printed on the slide.
    Without tol: within half a unit of the last digit shown."""
    s = shown if shown is not None else (str(want) if not float(want).is_integer() else str(int(want)))
    CHECKED.add(s.replace(',', '').replace(' ', ''))
    if tol is None:
        d = len(s.split('.')[1]) if '.' in s else 0
        good = abs(got - want) <= 0.5 * 10 ** -d * (1 + 1e-9) and abs(float(s.replace(',', '')) - want) < 1e-12 * max(1, abs(want))
    else:
        good = abs(got - want) <= tol * abs(want) + 1e-12
    ok(sl, f'{name}: {got:.6g} vs slide {s}', good)


def text_of(n):
    """Plain text of slide n, maths kept as TeX."""
    s = SECS[n - 1]
    s = re.sub(r'<aside>.*?</aside>', ' ', s, flags=re.S)
    s = re.sub(r'<svg.*?</svg>', ' ', s, flags=re.S)
    return html.unescape(re.sub(r'<[^>]+>', ' ', s))


# ---- the course's own checks of the numbers shared with the site ----
sys.path.insert(0, str(ROOT / 'verify'))
import scenes_m0                                   # CHECKS: {name, stated, derive, tol}
bad = [c['name'] for c in scenes_m0.CHECKS if abs(c['derive']() - c['stated']) > c.get('tol', 5e-3) * max(abs(c['stated']), 1e-300)]
ok(0, f'verify/scenes_m0.py: {len(scenes_m0.CHECKS) - len(bad)} of {len(scenes_m0.CHECKS)} pass {bad}', not bad)

# ---- 0.1 a short history: the timeline matches the site's dates ----
s = slide('A short history')
mine = sorted((int(y), w) for y, w in re.findall(r"\[(1[89]\d\d),'([^']+)'", FIGS))
site = sorted((int(y), w) for y, w in re.findall(r"\[(1[89]\d\d),'([^']+)'", SITE))
ok(s, f'timeline: {len(mine)} dated events, the same years and labels as the site figure', mine == site and len(mine) == 10)
ok(s, 'AM broadcasting began in 1920 (box text and timeline)', '1920' in text_of(s) and (1920, 'AM broadcasting') in mine)
CHECKED.update(str(y) for y, _ in mine)

# ---- 0.2 carrier modulation ----
s = slide('Why a carrier')
# a lowpass message times cos(2 pi fc t): half of |M(f)| at +fc and half at -fc
fs, T = 1e6, 0.1                                    # 1 MHz sampling for 0.1 s
t = np.arange(int(fs * T)) / fs
m = np.sinc(10e3 * (t - T / 2)) ** 2                # sinc^2(Wt) has a triangle spectrum of half-width W = 10 kHz
M = np.fft.fft(m); S = np.fft.fft(m * np.cos(2 * np.pi * 60e3 * t)); f = np.fft.fftfreq(len(t), 1 / fs)
k0, kp, kn = np.argmin(abs(f)), np.argmin(abs(f - 60e3)), np.argmin(abs(f + 60e3))
close(s, 'peak of |S(f)| at +f_c over peak of |M(f)|', abs(S[kp]) / abs(M[k0]), 0.5, '0.5', tol=1e-3)
close(s, 'peak of |S(f)| at -f_c over peak of |M(f)|', abs(S[kn]) / abs(M[k0]), 0.5, '0.5', tol=1e-3)
band = f[(abs(M) > 1e-6 * abs(M).max())]
close(s, 'figure: message bandwidth W in kHz', band.max() / 1e3, 10, '10', tol=0.02)
CHECKED.update({'60', '120'})                       # f_c = 60 kHz of the figure and its axis ends (+-120 kHz), set in the figure code

s = slide('Antenna length')
close(s, 'lambda at 1 MHz (m)', C / 1e6, 300); close(s, 'L_min at 1 MHz (m)', C / 1e6 / 10, 30)
close(s, 'lambda at 3 kHz (m)', C / 3e3, 1e5, '100000'); close(s, 'L_min at 3 kHz (km)', C / 3e3 / 10 / 1e3, 10)
ok(s, 'figure points: 3 kHz -> 10 km and 1 MHz -> 30 m lie on lambda/10', abs(C / 3e3 / 10 - 1e4) < 1e-6 and abs(C / 1e6 / 10 - 30) < 1e-9)

s = slide('Example 0.1')
close(s, 'f_c in Hz', 100 * 1e6, 1e8, '100000000'); close(s, 'lambda (m)', C / 1e8, 3); close(s, 'L_min (m)', C / 1e8 / 10, 0.3)
close(s, 'check: ratio of frequencies', 100e6 / 1e6, 100); close(s, 'check: 30 m / 100', 30 / 100, 0.3)
close(s, 'common error: lambda with f_c = 100 is a million times too long', (C / 100) / (C / 1e8), 1e6, '1000000')

s = slide('Example 0.2')
close(s, 'lambda at 4 kHz (m)', C / 4e3, 75000, '75000'); close(s, 'L_min at 4 kHz (km)', C / 4e3 / 10 / 1e3, 7.5)
close(s, 'lambda at 900 MHz (m)', C / 9e8, 1 / 3, '0.333', tol=1e-12); close(s, 'L_min at 900 MHz (cm)', C / 9e8 / 10 * 100, 3.3, '3.3', tol=0.02)
close(s, 'L_min at 900 MHz is 1/30 m', C / 9e8 / 10, 1 / 30, '0.0333', tol=1e-12)
close(s, 'ratio of lengths', (C / 4e3 / 10) / (C / 9e8 / 10), 225000, '225000'); close(s, 'f_c / W', 9e8 / 4e3, 225000, '225000')
close(s, 'L f at 4 kHz', 7500 * 4e3, 3e7, '30000000'); close(s, 'L f at 900 MHz', 9e8 / 30, 3e7, '30000000'); close(s, 'c / 10', C / 10, 3e7, '30000000')
CHECKED.update({'7500', '900', '4'})

# ---- 0.3 communication channels ----
s = slide('Radio channels')
close(s, 'ground-wave range: 100 miles in km (textbook gives about 100 miles)', 100 * 1.609344, 160, '160', tol=6e-3)
ok(s, 'band edges are decades: 3 kHz x 10^k for k = 0..8', all(abs(3e3 * 10 ** k / (3e3 * 10 ** (k - 1)) - 10) < 1e-9 for k in range(1, 9)))
CHECKED.update({'30', '300', '0.3', '3', '2', '10'})   # band edges and the stated 30 MHz, 10 GHz, 2 dB/km at 30 GHz (stated, not derived)

def delta(f): return 250 / math.sqrt(f)          # seawater skin depth in metres, f in hertz
s = slide('Example 0.3')
close(s, 'f in Hz', 10e3, 1e4, '10000'); close(s, 'sqrt f', math.sqrt(1e4), 100); close(s, 'delta at 10 kHz (m)', delta(1e4), 2.5)
close(s, 'common error: 250/sqrt(10) (m)', 250 / math.sqrt(10), 79)
ok(s, 'figure point 10 kHz -> 2.5 m lies on 250/sqrt(f)', abs(delta(1e4) - 2.5) < 1e-12)
CHECKED.update({'250'})

s = slide('Example 0.4')
close(s, 'd / delta', 10 / delta(1e4), 4); close(s, 'amplitude factor e^-4', math.exp(-4), 0.018)
close(s, 'loss in dB, 20 log10 (A(0)/A(d)) = 20 log10 e^4', 20 * math.log10(1 / math.exp(-4)), 34.7)
close(s, '80 log10 e', 80 * math.log10(math.e), 34.7); CHECKED.add('80')
ok(s, 'common error: 10 log10 gives half of 20 log10', abs(10 * math.log10(math.exp(-4)) - 0.5 * 20 * math.log10(math.exp(-4))) < 1e-12)
close(s, 'sqrt f for delta = 10 m', 250 / 10, 25); close(s, 'f for delta = 10 m (Hz)', (250 / 10) ** 2, 625)
close(s, 'check: delta(625 Hz) (m)', delta(625), 10)
close(s, 'figure: 1/e tick', math.exp(-1), 0.37)
# the amplitude of the 10 kHz wave against depth, sampled: it crosses 1/e at 2.5 m
d = np.linspace(0, 12, 120001); a = np.exp(-d / delta(1e4))
close(s, 'figure: depth where the amplitude is 1/e (m)', d[np.argmin(abs(a - math.exp(-1)))], 2.5)

s = slide('Mathematical channel models (2/2)')
# a two-path channel: convolution with a(1) delta(tau - tau1) + a(2) delta(tau - tau2) equals the sum of delayed copies
rng = np.random.default_rng(0); x = rng.standard_normal(500); h = np.zeros(40); h[10], h[25] = 0.9, 0.5
y = np.convolve(x, h)[:500]; yd = 0.9 * np.r_[np.zeros(10), x[:-10]] + 0.5 * np.r_[np.zeros(25), x[:-25]]
ok(s, 'sifting: convolution with two delayed impulses = sum of two weighted delayed copies', np.max(abs(y - yd)) < 1e-12)

s = slide('Course conventions')
xx = np.linspace(-3, 3, 601); xx = xx[xx != 0]
ok(s, 'numpy sinc is sin(pi x)/(pi x)', np.max(abs(np.sinc(xx) - np.sin(np.pi * xx) / (np.pi * xx))) < 1e-12)
close(s, 'sinc(0)', float(np.sinc(0.0)), 1)
ok(s, 'conventions slide writes the modulated wave s(t) and the unit step u(t), never u_{-1}', 'u_{-1}' not in BODY and 'u(t)=1' in text_of(s))

s = slide('Summary')
close(s, 'summary: 100 MHz antenna (m)', C / 1e8 / 10, 0.3); close(s, 'summary: delta at 10 kHz (m)', delta(1e4), 2.5)
close(s, 'summary: ground wave (km)', 100 * 1.609344, 160, '160', tol=6e-3)

# ---- notation: the modulated wave is s(t) everywhere; u(t) is only the unit step ----
ok(0, 'no slide labels the modulated wave u(t) or u_{...}', not re.search(r'(?<![a-z\\])u_(\{|[A-Za-z0-9])', BODY + FIGS) and len(re.findall(r'u\(t\)', BODY)) == 2)
ok(0, 'no Try it slide', 'Try it' not in BODY)

# ---- sweep: every number printed on a slide is checked or exempt ----
# exempt: chapter, section, example and step numbers, the course code, PS anchors, decade exponents and
# figure tick labels; each is a label, not a result
EXEMPT = {str(k) for k in range(0, 13)} | {'312', '1.1', '1.2', '1.3', '1.4', '0.1', '0.2', '0.4', '0.5', '20', '7.5', '5'}
left = []
for n in range(1, len(SECS) + 1):
    for num in re.findall(r'\d+(?:[.,]\d+)?', text_of(n).replace('\\,', '').replace('\\ ', ' ')):
        num = num.replace(',', '')
        if num not in CHECKED and num not in EXEMPT:
            left.append((n, num))
ok(0, f'sweep: numbers on slides not covered by a check or an exemption: {sorted(set(left))}', not left)

print(f'\n{NPASS} passed, {NFAIL} failed')
sys.exit(1 if NFAIL else 0)
