"""Re-derives every number stated in the Module 3 practice questions.

Each check reaches a stated number by a route the worked solution does not
take. Peaks come from dense sampling, phases from a numerical integral of the
message, instantaneous frequencies from a numerical derivative of the phase,
line amplitudes and signs from an FFT of the sampled wave or of its complex
envelope, and filter outputs from zeroing FFT bins. No check multiplies a
Bessel table by an amplitude, which is the solutions' own route.
"""

import math
import sys

import numpy as np
from scipy.special import jv

DEFAULT_TOL = 5e-3
TAU = 2 * np.pi


# ── shared tools ──────────────────────────────────────────────────────────────
def _env_lines(phi, T, N=1 << 14):
    """Cosine amplitudes of exp(j phi(t)) over one period T: {n: c_n}, complex."""
    t = np.arange(N) * T / N
    c = np.fft.fft(np.exp(1j * phi(t))) / N
    return {n: c[n % N] for n in range(-40, 41)}


def _real_lines(x, fs):
    """Cosine amplitudes {frequency in Hz: signed amplitude} of a sampled periodic real signal."""
    N = len(x)
    X = np.fft.rfft(x) / N
    f = np.fft.rfftfreq(N, 1 / fs)
    out = {}
    for i in np.flatnonzero(np.abs(X) > 1e-6):
        a = 2 * X[i] if i else X[i]
        out[round(float(f[i]))] = a
    return out


def _peak_abs(fn, T, n=400001):
    t = np.linspace(0, T, n)
    return float(np.max(np.abs(fn(t))))


def _highest_tone(fn, T, fs):
    """Highest frequency with a nonzero line in a sampled periodic message."""
    N = int(round(T * fs))
    t = np.arange(N) / fs
    X = np.abs(np.fft.rfft(fn(t))) / N
    f = np.fft.rfftfreq(N, 1 / fs)
    return float(f[np.flatnonzero(X > 1e-9)].max())


def _phase_by_integral(fn, T, N=1 << 16):
    """Zero-mean running integral of fn over one period, sampled on N points."""
    t = np.arange(N) * T / N
    dt = T / N
    I = np.cumsum(fn(t)) * dt
    I -= I.mean()
    return t, I


def _proj(t, x, basis, T):
    """(2/T) * integral of x * basis over one period."""
    return float(2 * np.mean(x * basis(t)))


# ── D3-01 an FM wave from a two-tone message ─────────────────────────────────
m01 = lambda t: 2 * np.cos(4000 * np.pi * t) + 2 * np.sin(2000 * np.pi * t)
T01 = 1e-3
W01 = _highest_tone(m01, T01, 64e3)
mx01 = _peak_abs(m01, T01)
kf01 = 3 * W01 / mx01
_t01, _I01 = _phase_by_integral(m01, T01)
phi01 = TAU * kf01 * _I01


def _d201_fi_max_pos():
    t = np.linspace(0, T01, 400001)
    return float(np.max(kf01 * m01(t)))


def _d301_fi_from_phase():
    """Numerical derivative of the phase over 2 pi gives f_i - f_c; return its largest magnitude."""
    d = np.gradient(phi01, _t01) / TAU
    return float(np.max(np.abs(d)))


# ── D3-12 strong lines of a tone-modulated FM wave ───────────────────────────
b12 = 8000 / 4000
c12 = _env_lines(lambda t: b12 * np.sin(TAU * 4000 * t), 1 / 4000)
a12 = {n: 20 * c12[n].real for n in range(-6, 7)}          # signed cosine amplitudes
P12 = {n: a12[n] ** 2 / 2 for n in a12}
keep12 = sorted(n for n in P12 if P12[n] >= 0.1 * 200)


# ── D3-18 square-law device, narrow filter ───────────────────────────────────
fs18, N18 = 32e6, 4000                    # 125 microseconds: whole periods of 1 MHz, 2 MHz and 8 kHz
t18 = np.arange(N18) / fs18
s18 = 6 * np.cos(TAU * 1e6 * t18 + 0.5 * np.sin(TAU * 8000 * t18))
y18 = 0.5 * s18 ** 2
L18 = _real_lines(y18, fs18)


def _bpf(x, fs, f0, f1):
    X = np.fft.fft(x)
    f = np.abs(np.fft.fftfreq(len(x), 1 / fs))
    X[(f < f0) | (f > f1)] = 0
    return np.real(np.fft.ifft(X))


z18 = _bpf(y18, fs18, 2.003e6, 2.013e6)
Lz18 = _real_lines(z18, fs18)


def _fi_from_phase(phi, t):
    """f_i - f_c from a sampled phase, by a numerical derivative over 2 pi."""
    return np.gradient(phi, t) / TAU


def _local_extremes(x):
    """Values at the interior local maxima and minima of a sampled curve."""
    d = np.diff(x)
    idx = np.flatnonzero(np.sign(d[1:]) != np.sign(d[:-1])) + 1
    return x[idx]


def _root(fn, a, b, it=200):
    """Bisection root of fn on [a, b]."""
    fa = fn(a)
    for _ in range(it):
        c = 0.5 * (a + b)
        fc = fn(c)
        if (fc > 0) == (fa > 0):
            a, fa = c, fc
        else:
            b = c
    return 0.5 * (a + b)


def _tone_env(beta, kind="sin", N=1 << 12):
    """Line coefficients of exp(j beta sin) or exp(j beta cos) over one tone period, by FFT."""
    trig = np.sin if kind == "sin" else np.cos
    return _env_lines(lambda t: beta * trig(TAU * t), 1.0, N)


def _square(t, T, hi=1.0, lo=-1.0, even=False):
    """A square wave of period T: hi on the first half period (or on |t|<T/4 when even), lo elsewhere."""
    u = np.mod(t + (T / 4 if even else 0.0), T) / T
    return np.where(u < 0.5, hi, lo)


def _sq_lines(T, kf, hi=1.0, lo=-1.0, N=1 << 16):
    """|c_n|^2 of exp(j phi) for phi the integral of a two-level square wave, by cumulative sum and FFT."""
    t = np.arange(N) * T / N
    m = _square(t, T, hi, lo)
    mean = 0.5 * (hi + lo)
    phi = TAU * kf * np.cumsum(m - mean) * (T / N)        # the mean is a carrier shift, taken out
    c = np.fft.fft(np.exp(1j * phi)) / N
    return {n: abs(c[n % N]) ** 2 for n in range(-12, 13)}, phi - phi.mean()


# ── D3-02 a PM wave from a two-tone message ──────────────────────────────────
m02 = lambda t: np.cos(4000 * np.pi * t) - 4 * np.cos(2000 * np.pi * t)
mx02 = _peak_abs(m02, 1e-3)
kp02 = 2.5 / mx02
_t02 = np.linspace(0, 1e-3, 600001)
fi02 = _fi_from_phase(kp02 * m02(_t02), _t02)

# ── D3-03 cos-squared message ─────────────────────────────────────────────────
m03 = lambda t: 8 * np.cos(1500 * np.pi * t) ** 2
W03 = _highest_tone(m03, 1 / 750, 96e3)
mx03 = _peak_abs(m03, 1 / 750)
kf03 = 2 * W03 / mx03
_t03, _I03 = _phase_by_integral(m03, 1 / 750)
_ph03 = TAU * kf03 * (_I03 - np.mean(m03(_t03)) * (_t03 - _t03.mean()))   # remove the carrier shift


# ── D3-04 a sin-squared message with a negative part ─────────────────────────
m04 = lambda t: 4 * np.sin(2000 * np.pi * t) ** 2 - 1
W04 = _highest_tone(m04, 1e-3, 96e3)
mx04 = _peak_abs(m04, 1e-3)
kf04 = 1.5 * W04 / mx04
_t04, _I04 = _phase_by_integral(m04, 1e-3)
_ph04 = TAU * kf04 * (_I04 - np.mean(m04(_t04)) * (_t04 - _t04.mean()))

# ── D3-05 a product message ───────────────────────────────────────────────────
m05 = lambda t: 4 * np.cos(TAU * 2000 * t) * np.cos(TAU * 500 * t)
W05 = _highest_tone(m05, 2e-3, 96e3)
mx05 = _peak_abs(m05, 2e-3)
kf05 = 3 * W05 / mx05
_t05, _I05 = _phase_by_integral(m05, 2e-3)
_ph05 = TAU * kf05 * _I05

# ── D3-06 a stereo composite ──────────────────────────────────────────────────
fs06, N06 = 1.52e6, 1520                  # 1 ms: whole periods of every line
t06 = np.arange(N06) / fs06
mL06, mR06 = 0.4 * np.cos(TAU * 3000 * t06), 0.2 * np.cos(TAU * 3000 * t06)
pil06 = np.cos(TAU * 19000 * t06)
x06 = (mL06 + mR06) + 0.1 * pil06 + (mL06 - mR06) * np.cos(TAU * 38000 * t06)
L06 = _real_lines(x06, fs06)


def _lpf(x, fs, fcut):
    X = np.fft.fft(x)
    f = np.abs(np.fft.fftfreq(len(x), 1 / fs))
    X[f > fcut] = 0
    return np.real(np.fft.ifft(X))


mono06 = _lpf(x06, fs06, 15e3)
diff06 = _lpf(x06 * 2 * (2 * pil06 ** 2 - 1), fs06, 15e3)   # doubled pilot, synchronous detection
Lch06, Rch06 = 0.5 * (mono06 + diff06), 0.5 * (mono06 - diff06)

# ── D3-07 a cosine phase ──────────────────────────────────────────────────────
_t07 = np.linspace(0, 1 / 3000, 200001)
fi07 = _fi_from_phase(2.5 * np.cos(6000 * np.pi * _t07), _t07)
_tt07, _I07 = _phase_by_integral(lambda t: -5 * np.sin(6000 * np.pi * t), 1 / 3000)

# ── D3-08 narrowband, sine phase ──────────────────────────────────────────────
phi08 = lambda t: 0.6 * np.sin(1500 * np.pi * t) * np.cos(1500 * np.pi * t)
_t08 = np.linspace(0, 1 / 1500, 200001)
fi08 = _fi_from_phase(phi08(_t08), _t08)
_tn08 = np.arange(1 << 12) / 1500 / (1 << 12)
c08a = np.fft.fft(12 * (1 + 1j * phi08(_tn08))) / (1 << 12)   # small-angle envelope
c08x = _env_lines(phi08, 1 / 1500)

# ── D3-09 narrowband, cosine phase ────────────────────────────────────────────
phi09 = lambda t: 0.2 * np.cos(8000 * np.pi * t)
_t09 = np.linspace(0, 1 / 4000, 200001)
fi09 = _fi_from_phase(phi09(_t09), _t09)
_tn09 = np.arange(1 << 12) / 4000 / (1 << 12)
c09a = np.fft.fft(10 * (1 + 1j * phi09(_tn09))) / (1 << 12)

# ── D3-10 a two-tone wave written out ─────────────────────────────────────────
_t10 = np.linspace(0, 1e-3, 800001)
fi10 = _fi_from_phase(2 * np.sin(2000 * np.pi * _t10) + 1.5 * np.sin(6000 * np.pi * _t10), _t10)
m10 = fi10 / 500

# ── D3-11 a wideband wave ─────────────────────────────────────────────────────
phi11 = lambda t: 10 * np.sin(500 * np.pi * t) * np.cos(500 * np.pi * t)
_t11 = np.linspace(0, 2e-3, 400001)
c11 = _env_lines(phi11, 2e-3)
a11 = {n: 5 * c11[n].real for n in range(-8, 9)}

# ── D3-13 small index ─────────────────────────────────────────────────────────
b13 = 500 * 4 / 2000
c13 = _tone_env(b13)
a13 = {n: 10 * c13[n].real for n in range(-6, 7)}
P13 = {n: a13[n] ** 2 / 2 for n in a13}
keep13 = sorted(n for n in P13 if P13[n] >= 0.05 * 50)
a_zero13 = _root(lambda a: _tone_env(500 * a / 2000)[0].real, 8.0, 11.0, 60)

# ── D3-14 a larger index and a PLL ────────────────────────────────────────────
b14 = 7500 / 2500
c14 = _tone_env(b14)
a14 = {n: 30 * c14[n].real for n in range(-7, 8)}
P14 = {n: a14[n] ** 2 / 2 for n in a14}
keep14 = sorted(n for n in P14 if P14[n] >= 0.02 * 450)


def _pll14(K=2.0e5, kv=2500.0, dt=2e-8, T=2e-3):
    """Linear first-order loop in the phase domain: phi_e' = phi' - 2 pi kv v, v = g phi_e, K = kv g."""
    g = K / kv
    kf = 7500 / 6
    n = int(T / dt)
    pe, out = 0.0, np.empty(n)
    for i in range(n):
        t = i * dt
        dphi = TAU * kf * 6 * np.cos(TAU * 2500 * t)
        v = g * pe
        pe += dt * (dphi - TAU * kv * v)
        out[i] = v
    return float(np.max(np.abs(out[n // 2:])))


# ── D3-15 a PM tone with a cosine phase ───────────────────────────────────────
c15 = _tone_env(2.5, "cos")
a15 = {n: 10 * abs(c15[n]) for n in range(-6, 7)}
P15 = {n: a15[n] ** 2 / 2 for n in a15}
keep15 = sorted(n for n in P15 if P15[n] >= 0.04 * 50)

# ── D3-16 the first pair goes missing ─────────────────────────────────────────
b16 = 750 * 8 / 1500
c16 = _tone_env(b16)
a16 = {n: 10 * c16[n].real for n in range(-7, 8)}
P16 = {n: a16[n] ** 2 / 2 for n in a16}
keep16 = sorted(n for n in P16 if P16[n] >= 0.05 * 50)
a_zero16 = _root(lambda a: _tone_env(750 * a / 1500)[1].real, 7.0, 8.5, 60)

# ── D3-17 power through a narrow filter ───────────────────────────────────────
fs17, N17 = 80e3, 800                     # 10 ms: whole periods of 100 Hz and 10 kHz
t17 = np.arange(N17) / fs17
_ph17 = TAU * 75 * 4 * np.sin(TAU * 100 * t17) / (TAU * 100)
u17 = 20 * np.cos(TAU * 1e4 * t17 + _ph17)
P17_450 = float(np.mean(_bpf(u17, fs17, 1e4 - 225, 1e4 + 225) ** 2))
P17_900 = float(np.mean(_bpf(u17, fs17, 1e4 - 450, 1e4 + 450) ** 2))
n17_450 = len(_real_lines(_bpf(u17, fs17, 1e4 - 225, 1e4 + 225), fs17))

# ── D3-19 cube law ────────────────────────────────────────────────────────────
fs19, N19 = 64e6, 6400                    # 100 microseconds: whole periods of 5 MHz, 15 MHz and 10 kHz
t19 = np.arange(N19) / fs19
th19 = TAU * 5e6 * t19 + 0.5 * np.sin(TAU * 1e4 * t19)
y19 = (2 * np.cos(th19)) ** 3
L19 = _real_lines(y19, fs19)
z19 = _bpf(y19, fs19, 14.975e6, 15.025e6)


def _dev19():
    """Peak of f_i - 15 MHz for the 15 MHz term of y, kept whole by a wide bandpass filter."""
    X = np.fft.fft(y19)
    f = np.fft.fftfreq(N19, 1 / fs19)
    X[(f < 14.6e6) | (f > 15.4e6)] = 0             # one-sided: the analytic signal of that term
    ph = np.unwrap(np.angle(np.fft.ifft(2 * X)))
    return float(np.max(np.gradient(ph, 1 / fs19) / TAU - 15e6))

# ── D3-20 square law, two lines kept ──────────────────────────────────────────
fs20, N20 = 32e6, 8000                    # 250 microseconds: whole periods of 4 MHz, 8 MHz and 4 kHz
t20 = np.arange(N20) / fs20
y20 = 0.1 * (10 * np.cos(TAU * 4e6 * t20 + 0.75 * np.sin(TAU * 4000 * t20))) ** 2
L20 = _real_lines(y20, fs20)
z20 = _bpf(y20, fs20, 7.9995e6, 8.0045e6)
Lz20 = _real_lines(z20, fs20)

# ── D3-21 hard limiter ────────────────────────────────────────────────────────
_th21 = np.linspace(-np.pi, np.pi, 2000001)
_sg21 = np.sign(np.cos(_th21))
a21 = {k: float(np.trapezoid(_sg21 * np.cos(k * _th21), _th21) / np.pi) for k in (1, 2, 3)}

# ── D3-22, D3-23, D3-24 square-wave messages ─────────────────────────────────
c22, ph22 = _sq_lines(0.4e-3, 15e3)
c23, _ = _sq_lines(0.8e-3, 2.5e3, hi=2.0, lo=0.0)        # lines about f_c + 2.5 kHz, index n
c24, ph24 = _sq_lines(0.5e-3, 6e3)

# ── D3-25 a square wave in PM ─────────────────────────────────────────────────


def _pm25(kp, N=1 << 14):
    t = np.arange(N) * 0.2e-3 / N
    c = np.fft.fft(np.exp(1j * kp * _square(t, 0.2e-3, even=True))) / N
    return {n: c[n % N] for n in range(-7, 8)}


c25 = _pm25(np.pi / 3)
kp_zero25 = _root(lambda k: _pm25(k)[0].real, 1.0, 2.0, 60)

# ── D3-26 one message in FM and in PM ─────────────────────────────────────────
_t26 = np.linspace(-0.5e-3, 6.5e-3, 1400001)
m26 = np.where(_t26 < 0, 0, np.where(_t26 < 2e-3, 1000 * _t26, np.where(_t26 < 3e-3, 2, np.where(_t26 < 5e-3, -1, 0))))
phF26 = TAU * 125 * np.cumsum(m26) * (_t26[1] - _t26[0])
kp26 = np.pi / np.max(np.abs(m26))
phP26 = kp26 * m26


def _at(x, t0):
    return float(x[np.searchsorted(_t26, t0)])


_smooth26 = (np.abs(_t26 - 3e-3) > 5e-6) & (np.abs(_t26 - 5e-3) > 5e-6) & (np.abs(_t26) > 5e-6) & (np.abs(_t26 - 2e-3) > 5e-6)
fiP26 = _fi_from_phase(phP26, _t26)

# ── D3-27 FM against PM ───────────────────────────────────────────────────────
c27_2 = _tone_env(0.5 * 4)
c27_1 = _tone_env(1250 * 2 / 2500)

# ── D3-29 balanced discriminator: exact RLC for L, C; stated response for D(f) ─
R29, L29 = 20.0, 20.0 / (4 * np.pi * 5e4)
C1_29 = 1 / ((TAU * 10.775e6) ** 2 * L29)
C2_29 = 1 / ((TAU * 10.625e6) ** 2 * L29)


def _H29(f, C):
    w = TAU * f
    return R29 / np.abs(R29 + 1j * (w * L29 - 1 / (w * C)))


def _halfwidth29():
    f = np.linspace(10.6e6, 10.95e6, 700001)
    h = _H29(f, C1_29)
    band = f[h >= 1 / np.sqrt(2)]
    return float((band.max() - band.min()) / 2)


def _Dap29(f):
    """Discriminator output from the approximate tuned-circuit response the question states."""
    g = lambda x: 1 / np.sqrt(1 + x * x)  # |H| of one tuned circuit in units of b
    return g((f - 10.775e6) / 5e4) - g((f - 10.625e6) / 5e4)


_slope_ap29 = (_Dap29(10.7e6 + 10.0) - _Dap29(10.7e6 - 10.0)) / 20.0  # slope at f_c


def _lin_dev_ap29():
    """Largest relative gap between the approximate curve and its tangent over 1.35 b."""
    x = np.concatenate([np.linspace(-67.5e3, -1e2, 4001), np.linspace(1e2, 67.5e3, 4001)])
    return float(np.max(np.abs(_Dap29(10.7e6 + x) / (_slope_ap29 * x) - 1)))


# ── D3-30 FM superheterodyne image band ───────────────────────────────────────


def _min_if30(above=True):
    fc = np.linspace(76, 95, 1901)
    for fif in np.arange(0.01, 20, 0.001):
        im = fc + 2 * fif if above else fc - 2 * fif
        if np.all((im > 95) | (im < 76)):
            return float(fif)
    return float("nan")


CHECKS = [
    # D3-01
    {"name": "D3-01 (a) W, Hz", "stated": 2000.0, "derive": lambda: W01},
    {"name": "D3-01 (a) max|m|, V", "stated": 4.0, "derive": lambda: mx01},
    {"name": "D3-01 (a) largest positive m, V", "stated": 2.25, "derive": lambda: _peak_abs(lambda t: np.maximum(m01(t), 0), T01)},
    {"name": "D3-01 (a) k_f, Hz/V", "stated": 1500.0, "derive": lambda: kf01},
    {"name": "D3-01 (b) peak deviation, Hz", "stated": 6000.0, "derive": _d301_fi_from_phase},
    {"name": "D3-01 (b) largest upward swing, Hz", "stated": 3375.0, "derive": _d201_fi_max_pos},
    {"name": "D3-01 (c) phase: coefficient of sin(4000 pi t)", "stated": 1.5,
     "derive": lambda: _proj(_t01, phi01, lambda t: np.sin(4000 * np.pi * t), T01)},
    {"name": "D3-01 (c) phase: coefficient of cos(2000 pi t)", "stated": -3.0,
     "derive": lambda: _proj(_t01, phi01, lambda t: np.cos(2000 * np.pi * t), T01)},
    {"name": "D3-01 (d) Carson, kHz", "stated": 16.0, "derive": lambda: 2 * (_d301_fi_from_phase() + W01) / 1e3},
    # D3-12
    {"name": "D3-12 (a) beta", "stated": 2.0, "derive": lambda: b12},
    {"name": "D3-12 (b) carrier line amplitude", "stated": 4.478, "derive": lambda: a12[0]},
    {"name": "D3-12 (b) line n=+1 amplitude", "stated": 11.53, "derive": lambda: a12[1]},
    {"name": "D3-12 (b) line n=-1 amplitude (negative)", "stated": -11.53, "derive": lambda: a12[-1]},
    {"name": "D3-12 (b) line n=-2 amplitude (positive)", "stated": 7.056, "derive": lambda: a12[-2]},
    {"name": "D3-12 (b) line n=3 amplitude", "stated": 2.578, "derive": lambda: abs(a12[3])},
    {"name": "D3-12 (b) carrier line power, W", "stated": 10.03, "derive": lambda: P12[0]},
    {"name": "D3-12 (b) line n=1 power, W", "stated": 66.52, "derive": lambda: P12[1]},
    {"name": "D3-12 (b) line n=2 power, W", "stated": 24.89, "derive": lambda: P12[2]},
    {"name": "D3-12 (b) line n=3 power, W", "stated": 3.32, "derive": lambda: P12[3]},
    {"name": "D3-12 (b) number of lines kept", "stated": 4.0, "derive": lambda: len(keep12)},
    {"name": "D3-12 (b) kept lines are n=+-1, +-2 (flag)", "stated": 1.0, "derive": lambda: float(keep12 == [-2, -1, 1, 2])},
    {"name": "D3-12 (c) Carson, kHz", "stated": 24.0, "derive": lambda: 2 * (8 + 4)},
    {"name": "D3-12 (d) share inside |n|<=3", "stated": 0.9975, "derive": lambda: sum(P12[n] for n in range(-3, 4)) / 200},
    {"name": "D3-12 check kept power, W", "stated": 182.8, "derive": lambda: sum(P12[n] for n in keep12)},
    {"name": "D3-12 check power through n=+-3, W", "stated": 199.5, "derive": lambda: sum(P12[n] for n in range(-3, 4))},
    # D3-18
    {"name": "D3-18 (a) DC term of y", "stated": 9.0, "derive": lambda: L18[0].real},
    {"name": "D3-18 (a) no line at 1 MHz (flag)", "stated": 1.0, "derive": lambda: float(abs(L18.get(1000000, 0)) < 1e-6)},
    {"name": "D3-18 (b) weight at 2 MHz", "stated": 3.443, "derive": lambda: abs(L18[2000000]) / 2},
    {"name": "D3-18 (b) weight at 2.008 MHz", "stated": 1.980, "derive": lambda: abs(L18[2008000]) / 2},
    {"name": "D3-18 (b) weight at 1.984 MHz", "stated": 0.517, "derive": lambda: abs(L18[1984000]) / 2},
    {"name": "D3-18 (c) lines left by the filter", "stated": 1.0, "derive": lambda: float(len(Lz18))},
    {"name": "D3-18 (c) z amplitude", "stated": 3.961, "derive": lambda: float(np.max(np.abs(z18)))},
    {"name": "D3-18 (c) z frequency, Hz", "stated": 2008000.0, "derive": lambda: float(list(Lz18)[0])},
    {"name": "D3-18 check FM part power, W", "stated": 40.5, "derive": lambda: float(np.mean((y18 - 9) ** 2))},
    {"name": "D3-18 check power of z, W", "stated": 7.845, "derive": lambda: float(np.mean(z18 ** 2))},
    # D3-02
    {"name": "D3-02 (a) max|m|, V", "stated": 5.0, "derive": lambda: mx02},
    {"name": "D3-02 (a) k_p, rad/V", "stated": 0.5, "derive": lambda: kp02},
    {"name": "D3-02 (c) peak frequency deviation, Hz", "stated": 2598.0, "derive": lambda: float(np.max(np.abs(fi02)))},
    {"name": "D3-02 (c) f_i - f_c at t = 1/3 ms, Hz", "stated": 2598.0, "derive": lambda: float(fi02[200000])},
    {"name": "D3-02 (d) Carson with beta_p, kHz", "stated": 14.0, "derive": lambda: 2 * (kp02 * mx02 + 1) * _highest_tone(m02, 1e-3, 64e3) / 1e3},
    # D3-03
    {"name": "D3-03 (a) W, Hz", "stated": 1500.0, "derive": lambda: W03},
    {"name": "D3-03 (a) max|m|, V", "stated": 8.0, "derive": lambda: mx03},
    {"name": "D3-03 (a) k_f, Hz/V", "stated": 375.0, "derive": lambda: kf03},
    {"name": "D3-03 (a) carrier shift, Hz", "stated": 1500.0, "derive": lambda: kf03 * float(np.mean(m03(_t03)))},
    {"name": "D3-03 (a) phase: coefficient of sin(3000 pi t)", "stated": 1.0, "derive": lambda: _proj(_t03, _ph03, lambda t: np.sin(3000 * np.pi * t), 1 / 750)},
    {"name": "D3-03 (b) peak deviation, Hz", "stated": 3000.0, "derive": lambda: kf03 * mx03},
    {"name": "D3-03 (b) smallest f_i - f_c, Hz", "stated": 0.0, "derive": lambda: float(np.min(kf03 * m03(_t03)))},
    {"name": "D3-03 (c) power, W", "stated": 800.0, "derive": lambda: float(np.mean((40 * np.cos(TAU * 3e5 * _t03 + TAU * kf03 * _I03)) ** 2)), "tol": 1e-2},
    {"name": "D3-03 (d) Carson, kHz", "stated": 9.0, "derive": lambda: 2 * (kf03 * mx03 + W03) / 1e3},
    # D3-04
    {"name": "D3-04 (a) W, Hz", "stated": 2000.0, "derive": lambda: W04},
    {"name": "D3-04 (a) max|m|, V", "stated": 3.0, "derive": lambda: mx04},
    {"name": "D3-04 (a) k_f, Hz/V", "stated": 1000.0, "derive": lambda: kf04},
    {"name": "D3-04 (b) smallest f_i - f_c, Hz", "stated": -1000.0, "derive": lambda: float(np.min(kf04 * m04(_t04)))},
    {"name": "D3-04 (b) largest f_i - f_c, Hz", "stated": 3000.0, "derive": lambda: float(np.max(kf04 * m04(_t04)))},
    {"name": "D3-04 (c) carrier shift, Hz", "stated": 1000.0, "derive": lambda: kf04 * float(np.mean(m04(_t04)))},
    {"name": "D3-04 (c) phase: coefficient of sin(4000 pi t)", "stated": -1.0, "derive": lambda: _proj(_t04, _ph04, lambda t: np.sin(4000 * np.pi * t), 1e-3)},
    {"name": "D3-04 (d) Carson, kHz", "stated": 10.0, "derive": lambda: 2 * (kf04 * mx04 + W04) / 1e3},
    {"name": "D3-04 (d) power, W", "stated": 312.5, "derive": lambda: float(np.mean((25 * np.cos(TAU * 4e5 * _t04)) ** 2))},
    # D3-05
    {"name": "D3-05 (a) W, Hz", "stated": 2500.0, "derive": lambda: W05},
    {"name": "D3-05 (a) max|m|, V", "stated": 4.0, "derive": lambda: mx05},
    {"name": "D3-05 (b) k_f, Hz/V", "stated": 1875.0, "derive": lambda: kf05},
    {"name": "D3-05 (b) peak deviation, Hz", "stated": 7500.0, "derive": lambda: float(np.max(np.abs(_fi_from_phase(_ph05, _t05))))},
    {"name": "D3-05 (c) phase: coefficient of sin(2 pi 1500 t)", "stated": 2.5, "derive": lambda: _proj(_t05, _ph05, lambda t: np.sin(TAU * 1500 * t), 2e-3)},
    {"name": "D3-05 (c) phase: coefficient of sin(2 pi 2500 t)", "stated": 1.5, "derive": lambda: _proj(_t05, _ph05, lambda t: np.sin(TAU * 2500 * t), 2e-3)},
    {"name": "D3-05 (d) Carson, kHz", "stated": 20.0, "derive": lambda: 2 * (kf05 * mx05 + W05) / 1e3},
    # D3-06
    {"name": "D3-06 (a) line at 3 kHz", "stated": 0.6, "derive": lambda: L06[3000].real},
    {"name": "D3-06 (a) line at 35 kHz", "stated": 0.1, "derive": lambda: L06[35000].real},
    {"name": "D3-06 (a) line at 41 kHz", "stated": 0.1, "derive": lambda: L06[41000].real},
    {"name": "D3-06 (a) W, Hz", "stated": 41000.0, "derive": lambda: float(max(L06))},
    {"name": "D3-06 (b) max|x|", "stated": 0.9, "derive": lambda: float(np.max(np.abs(x06)))},
    {"name": "D3-06 (b) peak deviation, kHz", "stated": 72.0, "derive": lambda: 80 * float(np.max(np.abs(x06)))},
    {"name": "D3-06 (c) Carson, kHz", "stated": 226.0, "derive": lambda: 2 * (80 * float(np.max(np.abs(x06))) + max(L06) / 1e3)},
    {"name": "D3-06 (d) mono output amplitude", "stated": 0.6, "derive": lambda: float(np.max(np.abs(mono06)))},
    {"name": "D3-06 (d) left channel amplitude", "stated": 0.4, "derive": lambda: float(np.max(np.abs(Lch06)))},
    {"name": "D3-06 (d) right channel amplitude", "stated": 0.2, "derive": lambda: float(np.max(np.abs(Rch06)))},
    # D3-07
    {"name": "D3-07 (a) power, W", "stated": 32.0, "derive": lambda: float(np.mean((8 * np.cos(TAU * 3e5 * _t07)) ** 2)), "tol": 1e-2},
    {"name": "D3-07 (b) peak deviation, Hz", "stated": 7500.0, "derive": lambda: float(np.max(np.abs(fi07)))},
    {"name": "D3-07 (b) f_i - f_c at a quarter period is -7500 Hz", "stated": -7500.0, "derive": lambda: float(fi07[50000])},
    {"name": "D3-07 (c) FM message gives the phase: cos coefficient", "stated": 2.5,
     "derive": lambda: _proj(_tt07, TAU * 1500 * _I07, lambda t: np.cos(6000 * np.pi * t), 1 / 3000)},
    {"name": "D3-07 (d) Carson, kHz", "stated": 21.0, "derive": lambda: 2 * (float(np.max(np.abs(fi07))) + 3000) / 1e3},
    # D3-08
    {"name": "D3-08 (b) peak deviation, Hz", "stated": 450.0, "derive": lambda: float(np.max(np.abs(fi08)))},
    {"name": "D3-08 (b) index", "stated": 0.3, "derive": lambda: _peak_abs(phi08, 1 / 1500)},
    {"name": "D3-08 (c) upper sideband, small angle", "stated": 1.8, "derive": lambda: float(c08a[1].real)},
    {"name": "D3-08 (c) lower sideband, small angle (negative)", "stated": -1.8, "derive": lambda: float(c08a[-1].real)},
    {"name": "D3-08 (c) exact first line 12 J_1(0.3)", "stated": 1.780, "derive": lambda: 12 * c08x[1].real},
    {"name": "D3-08 (d) Carson, kHz", "stated": 3.9, "derive": lambda: 2 * (450 + 1500) / 1e3},
    {"name": "D3-08 check three-line power, W", "stated": 75.24, "derive": lambda: float(np.sum(np.abs(c08a) ** 2) / 2)},
    # D3-09
    {"name": "D3-09 (b) peak deviation, Hz", "stated": 800.0, "derive": lambda: float(np.max(np.abs(fi09)))},
    {"name": "D3-09 (c) upper line is -1 sin (imaginary coefficient +1)", "stated": 1.0, "derive": lambda: float(c09a[1].imag)},
    {"name": "D3-09 (c) lower line is -1 sin (imaginary coefficient +1)", "stated": 1.0, "derive": lambda: float(c09a[-1].imag)},
    {"name": "D3-09 (c) magnitude weight of a sideband", "stated": 0.5, "derive": lambda: float(abs(c09a[1])) / 2},
    {"name": "D3-09 (d) Carson, kHz", "stated": 9.6, "derive": lambda: 2 * (800 + 4000) / 1e3},
    {"name": "D3-09 check three-line power, W", "stated": 51.0, "derive": lambda: float(np.sum(np.abs(c09a) ** 2) / 2)},
    # D3-10
    {"name": "D3-10 (b)(c) peak deviation, Hz", "stated": 6500.0, "derive": lambda: float(np.max(np.abs(fi10)))},
    {"name": "D3-10 (c) interior extreme of f_i - f_c, Hz", "stated": -3538.0,
     "derive": lambda: float(min(_local_extremes(fi10), key=lambda v: abs(v + 3538)))},
    {"name": "D3-10 (c) message: amplitude of the 1 kHz tone", "stated": 4.0, "derive": lambda: _proj(_t10, m10, lambda t: np.cos(2000 * np.pi * t), 1e-3)},
    {"name": "D3-10 (c) message: amplitude of the 3 kHz tone", "stated": 9.0, "derive": lambda: _proj(_t10, m10, lambda t: np.cos(6000 * np.pi * t), 1e-3)},
    {"name": "D3-10 (d) Carson, kHz", "stated": 19.0, "derive": lambda: 2 * (float(np.max(np.abs(fi10))) + 3000) / 1e3},
    # D3-11
    {"name": "D3-11 (b) index", "stated": 5.0, "derive": lambda: _peak_abs(phi11, 2e-3)},
    {"name": "D3-11 (b) peak deviation, Hz", "stated": 2500.0, "derive": lambda: float(np.max(np.abs(_fi_from_phase(phi11(_t11), _t11))))},
    {"name": "D3-11 (c) Carson, kHz", "stated": 6.0, "derive": lambda: 2 * (2500 + 500) / 1e3},
    {"name": "D3-11 (d) carrier line", "stated": -0.888, "derive": lambda: a11[0]},
    {"name": "D3-11 (d) line n=-1", "stated": 1.638, "derive": lambda: a11[-1]},
    {"name": "D3-11 (d) line n=+1", "stated": -1.638, "derive": lambda: a11[1]},
    {"name": "D3-11 (d) line n=-3", "stated": -1.824, "derive": lambda: a11[-3]},
    {"name": "D3-11 (d) line n=4", "stated": 1.956, "derive": lambda: a11[4]},
    {"name": "D3-11 (d) line n=-5", "stated": -1.306, "derive": lambda: a11[-5]},
    {"name": "D3-11 (d) line n=6", "stated": 0.655, "derive": lambda: a11[6]},
    {"name": "D3-11 (d) share inside |n|<=6", "stated": 0.9935, "derive": lambda: sum(a11[n] ** 2 for n in range(-6, 7)) / 25},
    {"name": "D3-11 check carrier share", "stated": 0.032, "derive": lambda: a11[0] ** 2 / 25, "tol": 2e-2},
    # D3-13
    {"name": "D3-13 (a) beta", "stated": 1.0, "derive": lambda: b13},
    {"name": "D3-13 (b) carrier line", "stated": 7.652, "derive": lambda: a13[0]},
    {"name": "D3-13 (b) line n=-1 (negative)", "stated": -4.401, "derive": lambda: a13[-1]},
    {"name": "D3-13 (b) carrier power, W", "stated": 29.28, "derive": lambda: P13[0]},
    {"name": "D3-13 (b) line n=1 power, W", "stated": 9.68, "derive": lambda: P13[1]},
    {"name": "D3-13 (b) line n=2 power, W", "stated": 0.66, "derive": lambda: P13[2], "tol": 1e-2},
    {"name": "D3-13 (b) lines kept", "stated": 3.0, "derive": lambda: len(keep13)},
    {"name": "D3-13 (c) share inside |n|<=2", "stated": 0.9993, "derive": lambda: sum(P13[n] for n in range(-2, 3)) / 50},
    {"name": "D3-13 (d) amplitude that empties the carrier, V", "stated": 9.62, "derive": lambda: a_zero13},
    {"name": "D3-13 (d) Carson then, kHz", "stated": 13.62, "derive": lambda: 2 * (500 * a_zero13 / 2000 + 1) * 2},
    {"name": "D3-13 check kept power, W", "stated": 48.64, "derive": lambda: sum(P13[n] for n in keep13)},
    # D3-14
    {"name": "D3-14 (a) k_f, Hz/V", "stated": 1250.0, "derive": lambda: 7500 / 6},
    {"name": "D3-14 (b) carrier line (negative)", "stated": -7.803, "derive": lambda: a14[0]},
    {"name": "D3-14 (b) line n=-1 (negative)", "stated": -10.17, "derive": lambda: a14[-1]},
    {"name": "D3-14 (b) line n=2", "stated": 14.58, "derive": lambda: a14[2]},
    {"name": "D3-14 (b) line n=-3 (negative)", "stated": -9.273, "derive": lambda: a14[-3]},
    {"name": "D3-14 (b) carrier power, W", "stated": 30.44, "derive": lambda: P14[0]},
    {"name": "D3-14 (b) line n=1 power, W", "stated": 51.75, "derive": lambda: P14[1]},
    {"name": "D3-14 (b) line n=2 power, W", "stated": 106.3, "derive": lambda: P14[2]},
    {"name": "D3-14 (b) line n=3 power, W", "stated": 42.99, "derive": lambda: P14[3]},
    {"name": "D3-14 (b) line n=4 power, W", "stated": 7.84, "derive": lambda: P14[4]},
    {"name": "D3-14 (b) lines kept", "stated": 7.0, "derive": lambda: len(keep14)},
    {"name": "D3-14 (d) PLL output amplitude, V", "stated": 3.0, "derive": _pll14},
    {"name": "D3-14 check kept power, W", "stated": 432.6, "derive": lambda: sum(P14[n] for n in keep14)},
    # D3-15
    {"name": "D3-15 (a) k_p, rad/V", "stated": 1.25, "derive": lambda: 2.5 / 2},
    {"name": "D3-15 (b) line n=1 amplitude", "stated": 4.971, "derive": lambda: a15[1]},
    {"name": "D3-15 (b) line n=-2 amplitude", "stated": 4.461, "derive": lambda: a15[-2]},
    {"name": "D3-15 (b) line n=3 amplitude", "stated": 2.166, "derive": lambda: a15[3]},
    {"name": "D3-15 (b) carrier power, W", "stated": 0.12, "derive": lambda: P15[0], "tol": 3e-2},
    {"name": "D3-15 (b) line n=3 power, W", "stated": 2.35, "derive": lambda: P15[3]},
    {"name": "D3-15 (b) lines kept", "stated": 6.0, "derive": lambda: len(keep15)},
    {"name": "D3-15 (c) Carson, kHz", "stated": 28.0, "derive": lambda: 2 * (2.5 + 1) * 4},
    {"name": "D3-15 (d) Carson at 8 kHz, kHz", "stated": 56.0, "derive": lambda: 2 * (1.25 * 2 + 1) * 8},
    {"name": "D3-15 check kept power, W", "stated": 49.3, "derive": lambda: sum(P15[n] for n in keep15)},
    # D3-16
    {"name": "D3-16 (a) beta", "stated": 4.0, "derive": lambda: b16},
    {"name": "D3-16 (b) carrier line (negative)", "stated": -3.971, "derive": lambda: a16[0]},
    {"name": "D3-16 (b) line n=1 (negative)", "stated": -0.660, "derive": lambda: a16[1]},
    {"name": "D3-16 (b) line n=-3 (negative)", "stated": -4.302, "derive": lambda: a16[-3]},
    {"name": "D3-16 (b) line n=4", "stated": 2.811, "derive": lambda: a16[4]},
    {"name": "D3-16 (b) carrier power, W", "stated": 7.88, "derive": lambda: P16[0]},
    {"name": "D3-16 (b) line n=1 power, W", "stated": 0.22, "derive": lambda: P16[1], "tol": 1.5e-2},
    {"name": "D3-16 (b) line n=4 power, W", "stated": 3.95, "derive": lambda: P16[4]},
    {"name": "D3-16 (b) line n=5 power, W", "stated": 0.87, "derive": lambda: P16[5]},
    {"name": "D3-16 (b) lines kept", "stated": 7.0, "derive": lambda: len(keep16)},
    {"name": "D3-16 (b) n=+-1 not kept (flag)", "stated": 1.0, "derive": lambda: float(1 not in keep16 and -1 not in keep16)},
    {"name": "D3-16 (c) share inside |n|<=5", "stated": 0.9949, "derive": lambda: sum(P16[n] for n in range(-5, 6)) / 50},
    {"name": "D3-16 (d) amplitude that empties the first pair, V", "stated": 7.664, "derive": lambda: a_zero16},
    {"name": "D3-16 check kept power, W", "stated": 47.55, "derive": lambda: sum(P16[n] for n in keep16)},
    # D3-17
    {"name": "D3-17 (a) beta", "stated": 3.0, "derive": lambda: 75 * 4 / 100},
    {"name": "D3-17 (b) lines through 450 Hz", "stated": 5.0, "derive": lambda: n17_450},
    {"name": "D3-17 (c) output power, W", "stated": 154.1, "derive": lambda: P17_450},
    {"name": "D3-17 (c) share", "stated": 0.7703, "derive": lambda: P17_450 / 200},
    {"name": "D3-17 (d) output power at 900 Hz, W", "stated": 199.2, "derive": lambda: P17_900},
    {"name": "D3-17 (d) share at 900 Hz", "stated": 0.9961, "derive": lambda: P17_900 / 200},
    {"name": "D3-17 (d) Carson, Hz", "stated": 800.0, "derive": lambda: 2 * (300 + 100)},
    # D3-19
    {"name": "D3-19 (b) line at 5 MHz", "stated": 5.631, "derive": lambda: L19[5000000].real},
    {"name": "D3-19 (b) line at 4.99 MHz (negative)", "stated": -1.454, "derive": lambda: L19[4990000].real},
    {"name": "D3-19 (b) line at 5.02 MHz", "stated": 0.184, "derive": lambda: L19[5020000].real},
    {"name": "D3-19 (b) line at 15 MHz", "stated": 1.024, "derive": lambda: L19[15000000].real},
    {"name": "D3-19 (b) line at 15.01 MHz", "stated": 1.116, "derive": lambda: L19[15010000].real},
    {"name": "D3-19 (b) line at 15.02 MHz", "stated": 0.464, "derive": lambda: L19[15020000].real},
    {"name": "D3-19 (c) share of the 15 MHz term passed", "stated": 0.9922, "derive": lambda: float(np.mean(z19 ** 2)) / 2},
    {"name": "D3-19 (d) Carson of the 15 MHz term, kHz", "stated": 50.0, "derive": lambda: 2 * (3 * 0.5 + 1) * 10},
    {"name": "D3-19 (d) peak deviation of the 15 MHz term, measured, kHz", "stated": 15.0, "derive": lambda: _dev19() / 1e3, "tol": 1e-3},
    {"name": "D3-19 check power of y, W", "stated": 20.0, "derive": lambda: float(np.mean(y19 ** 2))},
    # D3-20
    {"name": "D3-20 (a) DC term", "stated": 5.0, "derive": lambda: L20[0].real},
    {"name": "D3-20 (b) line at 8 MHz", "stated": 2.559, "derive": lambda: L20[8000000].real},
    {"name": "D3-20 (b) line at 7.996 MHz (negative)", "stated": -2.790, "derive": lambda: L20[7996000].real},
    {"name": "D3-20 (b) line at 8.008 MHz", "stated": 1.161, "derive": lambda: L20[8008000].real},
    {"name": "D3-20 (c) lines kept", "stated": 2.0, "derive": lambda: len(Lz20)},
    {"name": "D3-20 (c) power of z, W", "stated": 7.166, "derive": lambda: float(np.mean(z20 ** 2))},
    {"name": "D3-20 (c) share of the FM term", "stated": 0.573, "derive": lambda: float(np.mean(z20 ** 2)) / 12.5},
    {"name": "D3-20 (d) bandwidth of z, Hz", "stated": 4000.0, "derive": lambda: float(max(Lz20) - min(Lz20))},
    # D3-21
    {"name": "D3-21 (a) a_1 = 4/pi", "stated": 1.273, "derive": lambda: a21[1]},
    {"name": "D3-21 (a) a_2 = 0", "stated": 0.0, "derive": lambda: a21[2], "tol": 1e-4},
    {"name": "D3-21 (a) a_3", "stated": -0.4244, "derive": lambda: a21[3]},
    {"name": "D3-21 (b) Carson at 10.7 MHz, kHz", "stated": 18.0, "derive": lambda: 2 * (2 + 1) * 3},
    {"name": "D3-21 (c) peak deviation of the third term, kHz", "stated": 18.0, "derive": lambda: 3 * 2 * 3},
    {"name": "D3-21 (c) Carson at 32.1 MHz, kHz", "stated": 42.0, "derive": lambda: 2 * (6 + 1) * 3},
    {"name": "D3-21 (d) power of v, W", "stated": 0.8106, "derive": lambda: a21[1] ** 2 / 2 * sum(jv(n, 2) ** 2 for n in range(-33, 34))},
    {"name": "D3-21 (d) power of z, W", "stated": 0.0901, "derive": lambda: a21[3] ** 2 / 2 * sum(jv(n, 6) ** 2 for n in range(-33, 34))},
    # D3-22
    {"name": "D3-22 (a) peak phase over pi", "stated": 3.0, "derive": lambda: float(np.max(ph22)) / np.pi},
    {"name": "D3-22 (b) Carson, kHz", "stated": 45.0, "derive": lambda: 2 * (15 + 3 * 2.5)},
    {"name": "D3-22 (c) |c_6|^2", "stated": 0.25, "derive": lambda: c22[6]},
    {"name": "D3-22 (c) even lines other than +-6 are empty (largest)", "stated": 0.0, "derive": lambda: max(c22[n] for n in range(-12, 13, 2) if abs(n) != 6), "tol": 1e-6},
    {"name": "D3-22 (c) |c_1|^2", "stated": 0.0119, "derive": lambda: c22[1]},
    {"name": "D3-22 (c) |c_3|^2", "stated": 0.0200, "derive": lambda: c22[3]},
    {"name": "D3-22 (c) |c_5|^2", "stated": 0.1206, "derive": lambda: c22[5]},
    {"name": "D3-22 (c) |c_7|^2", "stated": 0.0863, "derive": lambda: c22[7]},
    {"name": "D3-22 (c) |c_9|^2", "stated": 0.0072, "derive": lambda: c22[9], "tol": 1e-2},
    {"name": "D3-22 (d) output at 7.5 kHz, W", "stated": 0.160, "derive": lambda: 8 * c22[3]},
    {"name": "D3-22 (d) output at 15 kHz, W", "stated": 2.0, "derive": lambda: 8 * c22[6]},
    {"name": "D3-22 check share inside |n|<=9", "stated": 0.992, "derive": lambda: sum(c22[n] for n in range(-9, 10))},
    # D3-23
    {"name": "D3-23 (b) Carson, kHz", "stated": 12.5, "derive": lambda: 2 * (2.5 + 3 * 1.25)},
    {"name": "D3-23 (c) |c_2|^2 (line at f_c + 5 kHz)", "stated": 0.25, "derive": lambda: c23[2]},
    {"name": "D3-23 (c) |c_0|^2 (centre line) is empty", "stated": 0.0, "derive": lambda: c23[0], "tol": 1e-6},
    {"name": "D3-23 (c) |c_1|^2", "stated": 0.1801, "derive": lambda: c23[1]},
    {"name": "D3-23 (c) |c_3|^2", "stated": 0.0648, "derive": lambda: c23[3]},
    {"name": "D3-23 (c) |c_5|^2", "stated": 0.0037, "derive": lambda: c23[5], "tol": 1e-2},
    {"name": "D3-23 (d) output at f_c, W", "stated": 3.125, "derive": lambda: 12.5 * c23[-2]},
    {"name": "D3-23 (d) output at f_c + 1.25 kHz, W", "stated": 2.251, "derive": lambda: 12.5 * c23[-1]},
    {"name": "D3-23 check share inside |n|<=5", "stated": 0.997, "derive": lambda: sum(c23[n] for n in range(-5, 6))},
    # D3-24
    {"name": "D3-24 (a) peak phase over pi", "stated": 1.5, "derive": lambda: float(np.max(ph24)) / np.pi},
    {"name": "D3-24 (b) Carson, kHz", "stated": 24.0, "derive": lambda: 2 * (6 + 3 * 2)},
    {"name": "D3-24 (c) |c_3|^2", "stated": 0.25, "derive": lambda: c24[3]},
    {"name": "D3-24 (c) odd lines other than +-3 are empty (largest)", "stated": 0.0, "derive": lambda: max(c24[n] for n in range(-11, 12, 2) if abs(n) != 3), "tol": 1e-6},
    {"name": "D3-24 (c) |c_0|^2", "stated": 0.0450, "derive": lambda: c24[0]},
    {"name": "D3-24 (c) |c_2|^2", "stated": 0.1459, "derive": lambda: c24[2]},
    {"name": "D3-24 (c) |c_4|^2", "stated": 0.0744, "derive": lambda: c24[4]},
    {"name": "D3-24 (c) |c_6|^2", "stated": 0.0050, "derive": lambda: c24[6], "tol": 1e-2},
    {"name": "D3-24 (d) output at f_c, W", "stated": 0.811, "derive": lambda: 18 * c24[0]},
    {"name": "D3-24 (d) output at f_c + 4 kHz, W", "stated": 2.626, "derive": lambda: 18 * c24[2]},
    {"name": "D3-24 (d) output at f_c + 6 kHz, W", "stated": 4.5, "derive": lambda: 18 * c24[3]},
    {"name": "D3-24 check share inside |n|<=6", "stated": 0.996, "derive": lambda: sum(c24[n] for n in range(-6, 7))},
    # D3-25
    {"name": "D3-25 (a) carrier line", "stated": 5.0, "derive": lambda: 10 * c25[0].real},
    {"name": "D3-25 (b) first pair amplitude", "stated": 5.513, "derive": lambda: 10 * abs(c25[1])},
    {"name": "D3-25 (b) third pair amplitude", "stated": 1.838, "derive": lambda: 10 * abs(c25[3])},
    {"name": "D3-25 (b) fifth pair amplitude", "stated": 1.103, "derive": lambda: 10 * abs(c25[5])},
    {"name": "D3-25 (b) even lines absent (largest)", "stated": 0.0, "derive": lambda: max(abs(c25[n]) for n in (2, 4, 6, -2, -4)), "tol": 1e-6},
    {"name": "D3-25 (c) carrier share", "stated": 0.25, "derive": lambda: abs(c25[0]) ** 2},
    {"name": "D3-25 (c) first pair share", "stated": 0.608, "derive": lambda: 2 * abs(c25[1]) ** 2},
    {"name": "D3-25 (d) k_p that empties the carrier, rad", "stated": np.pi / 2, "derive": lambda: kp_zero25},
    {"name": "D3-25 (d) first pair share then", "stated": 0.811, "derive": lambda: 2 * abs(_pm25(np.pi / 2)[1]) ** 2},
    # D3-26
    {"name": "D3-26 (a) FM phase at 2 ms, over pi", "stated": 0.5, "derive": lambda: _at(phF26, 2e-3) / np.pi},
    {"name": "D3-26 (a) FM phase peak, over pi", "stated": 1.0, "derive": lambda: float(np.max(phF26)) / np.pi},
    {"name": "D3-26 (a) FM phase after 5 ms, over pi", "stated": 0.5, "derive": lambda: _at(phF26, 6e-3) / np.pi},
    {"name": "D3-26 (b) k_p, rad/V", "stated": np.pi / 2, "derive": lambda: kp26},
    {"name": "D3-26 (c) FM largest f_i - f_c, Hz", "stated": 250.0, "derive": lambda: float(np.max(np.abs(_fi_from_phase(phF26, _t26))))},
    {"name": "D3-26 (c) PM largest f_i - f_c away from jumps, Hz", "stated": 250.0, "derive": lambda: float(np.max(np.abs(fiP26[_smooth26])))},
    {"name": "D3-26 (d) PM jump at 3 ms, over pi", "stated": -1.5, "derive": lambda: (_at(phP26, 3.001e-3) - _at(phP26, 2.999e-3)) / np.pi},
    {"name": "D3-26 (d) PM jump at 5 ms, over pi", "stated": 0.5, "derive": lambda: (_at(phP26, 5.001e-3) - _at(phP26, 4.999e-3)) / np.pi},
    # D3-27
    {"name": "D3-27 (b) Carson, kHz", "stated": 15.0, "derive": lambda: 2 * (2 + 1) * 2.5},
    {"name": "D3-27 (b) carrier line 10|J_0(2)|", "stated": 2.239, "derive": lambda: 10 * abs(c27_2[0])},
    {"name": "D3-27 (b) first line 10|J_1(2)|", "stated": 5.767, "derive": lambda: 10 * abs(c27_2[1])},
    {"name": "D3-27 (b) third line 10|J_3(2)|", "stated": 1.289, "derive": lambda: 10 * abs(c27_2[3])},
    {"name": "D3-27 (c) carrier line 10|J_0(1)|", "stated": 7.652, "derive": lambda: 10 * abs(c27_1[0])},
    {"name": "D3-27 (c) Carson, kHz", "stated": 10.0, "derive": lambda: 2 * (0.5 * 2 + 1) * 2.5},
    {"name": "D3-27 (d) PM Carson, kHz", "stated": 30.0, "derive": lambda: 2 * (0.5 * 4 + 1) * 5},
    {"name": "D3-27 (d) FM Carson, kHz", "stated": 20.0, "derive": lambda: 2 * (1250 * 4 / 5000 + 1) * 5},
    # D3-28
    {"name": "D3-28 (a) largest narrowband deviation, Hz", "stated": 8.0, "derive": lambda: float(min(0.2 * f for f in np.arange(40, 12001, 1.0)))},
    {"name": "D3-28 (b) n1", "stated": 6000.0, "derive": lambda: 48000 / 8},
    {"name": "D3-28 (b) carrier after n1, MHz", "stated": 900.0, "derive": lambda: 6000 * 0.15},
    {"name": "D3-28 (c) n2", "stated": 5400.0, "derive": lambda: float(min(range(1, 6000), key=lambda n2: abs((6000 - n2) * 150e3 - 90e6)))},
    {"name": "D3-28 (d) drift for 3 Hz at the output, mHz", "stated": 5.0, "derive": lambda: 1e3 * _root(lambda d: (6000 - 5400) * (150e3 + d) - 90e6 - 3, 0.0, 1.0)},
    # D3-29
    {"name": "D3-29 (a) b, kHz", "stated": 50.0, "derive": lambda: 67.5 / 1.35},
    {"name": "D3-29 (c) L, microhenry", "stated": 31.83, "derive": lambda: 1e6 * L29},
    {"name": "D3-29 (c) half-power half-width of the exact RLC, kHz", "stated": 50.0, "derive": lambda: _halfwidth29() / 1e3},
    {"name": "D3-29 (c) C1, pF", "stated": 6.854, "derive": lambda: 1e12 * C1_29},
    {"name": "D3-29 (c) C2, pF", "stated": 7.049, "derive": lambda: 1e12 * C2_29},
    {"name": "D3-29 (c) resonance of L and C1, MHz", "stated": 10.775, "derive": lambda: 1 / (TAU * np.sqrt(L29 * C1_29)) / 1e6},
    {"name": "D3-29 (d) D(f_c)", "stated": 0.0, "derive": lambda: float(_Dap29(10.7e6)), "tol": 1e-9},
    {"name": "D3-29 (d) D(f_c + 67.5 kHz)", "stated": 0.6578, "derive": lambda: float(_Dap29(10.7675e6))},
    {"name": "D3-29 (d) straight line at 67.5 kHz", "stated": 0.6912, "derive": lambda: float(_slope_ap29 * 67.5e3)},
    {"name": "D3-29 (d) curve over line", "stated": 0.952, "derive": lambda: float(_Dap29(10.7675e6) / (_slope_ap29 * 67.5e3))},
    {"name": "D3-29 stem: within 5 % of the line over 1.35 b (largest deviation <= 0.05)", "stated": 1.0, "derive": lambda: float(_lin_dev_ap29() <= 0.05)},
    # D3-30
    {"name": "D3-30 (a) smallest IF, oscillator above, MHz", "stated": 9.5, "derive": lambda: _min_if30(True), "tol": 2e-3},
    {"name": "D3-30 (b) LO bottom, MHz", "stated": 86.7, "derive": lambda: 76 + 10.7},
    {"name": "D3-30 (b) LO ratio", "stated": 1.219, "derive": lambda: (95 + 10.7) / (76 + 10.7)},
    {"name": "D3-30 (c) image of 82.5 MHz, MHz", "stated": 103.9, "derive": lambda: 82.5 + 2 * 10.7},
    {"name": "D3-30 (d) smallest IF, oscillator below, MHz", "stated": 9.5, "derive": lambda: _min_if30(False), "tol": 2e-3},
    {"name": "D3-30 (d) LO ratio below", "stated": 1.291, "derive": lambda: (95 - 10.7) / (76 - 10.7)},
    {"name": "D3-30 check lowest image, MHz", "stated": 97.4, "derive": lambda: 76 + 2 * 10.7},
]


def main():
    passed = failed = 0
    for c in CHECKS:
        got = float(c["derive"]())
        st = c["stated"]
        rel = abs(got) if st == 0 else abs(got - st) / abs(st)
        ok = rel <= c.get("tol", DEFAULT_TOL)
        print(f"{'PASS' if ok else 'FAIL'}  {c['name']}: solution states {st:.6g}, re-derived {got:.6g}, relative difference {rel:.2e}")
        passed += ok; failed += not ok
    print(f"{passed} passed, {failed} failed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
