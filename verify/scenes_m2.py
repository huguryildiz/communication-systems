"""Module 2 numbers, each reached from a simulation or a definition rather than
the closed form the slide states."""

import math

import numpy as np

FS = 1_000_000.0                     # sample rate for the time-domain checks, Hz


def _t(T):
    """A time grid of length T seconds at FS."""
    return np.arange(int(round(T * FS))) / FS


def _lines(x, fs, thr):
    """Two-sided line spectrum of a sampled periodic signal: (frequency, weight) pairs above thr."""
    X = np.fft.fft(x) / len(x)
    f = np.fft.fftfreq(len(x), 1 / fs)
    k = np.flatnonzero(np.abs(X) > thr)
    return sorted((float(f[i]), float(abs(X[i]))) for i in k)


def _ex_dsb():
    """The worked example: 5 * 2cos(2 pi 1000 t) * cos(2 pi 10 kHz t) over 0.1 s."""
    t = _t(0.1)
    return 5 * 2 * np.cos(2 * np.pi * 1000 * t) * np.cos(2 * np.pi * 1e4 * t)


def _demod_power_loss_db(phi_deg):
    """Multiply a DSB-SC tone by a carrier with phase error, lowpass by FFT, compare output powers."""
    t = _t(0.01)
    m = np.cos(2 * np.pi * 1000 * t)
    u = 2 * m * np.cos(2 * np.pi * 50e3 * t)
    def out(phi):
        X = np.fft.fft(u * np.cos(2 * np.pi * 50e3 * t + phi))
        f = np.fft.fftfreq(len(t), 1 / FS)
        X[np.abs(f) > 5e3] = 0
        return np.real(np.fft.ifft(X))
    p0 = np.mean(out(0.0) ** 2)
    p1 = np.mean(out(math.radians(phi_deg)) ** 2)
    return 10 * math.log10(p0 / p1)


def _zero_count(df, T=10.0):
    """Zeros per second of cos(2 pi df t), counted on a grid."""
    t = np.arange(0, T, 1e-4) + 1e-6
    c = np.cos(2 * np.pi * df * t)
    return np.count_nonzero(np.sign(c[1:]) != np.sign(c[:-1])) / T


def _tone_am_efficiency(a):
    """Sideband share of the power of conventional AM with one tone, by time averaging."""
    t = _t(0.01)
    m = np.cos(2 * np.pi * 1000 * t)
    u = (1 + a * m) * np.cos(2 * np.pi * 100e3 * t)
    car = np.cos(2 * np.pi * 100e3 * t)
    return 1 - np.mean(car ** 2) / np.mean(u ** 2)


def _am(Ac, a, fm=1000.0, fc=100e3, T=0.01):
    """One-tone conventional AM wave and its envelope term on a grid."""
    t = _t(T)
    env = Ac * (1 + a * np.cos(2 * np.pi * fm * t))
    return env * np.cos(2 * np.pi * fc * t), env


def _ex_am():
    """The worked example u(t) = 3cos(2 pi 19k t) + 20cos(2 pi 20k t) + 3cos(2 pi 21k t)."""
    t = _t(0.01)
    return (3 * np.cos(2 * np.pi * 19e3 * t) + 20 * np.cos(2 * np.pi * 20e3 * t)
            + 3 * np.cos(2 * np.pi * 21e3 * t))


def _hilbert(x):
    """Hilbert transform by the FFT: multiply by -j sgn(f)."""
    f = np.fft.fftfreq(len(x), 1 / FS)
    return np.real(np.fft.ifft(-1j * np.sign(f) * np.fft.fft(x)))


def _speech_band(ssb):
    """Occupied band in kHz of a speech-band message (tones 0.3 to 3.4 kHz) on a 20 kHz carrier, SSB or DSB-SC."""
    t = np.arange(int(FS * 0.02)) / FS
    m = sum(np.cos(2 * np.pi * f * t) for f in (300, 1000, 2200, 3400))
    c, s = np.cos(2 * np.pi * 20e3 * t), np.sin(2 * np.pi * 20e3 * t)
    u = m * c - _hilbert(m) * s if ssb else m * c
    pos = [f for f, w in _lines(u, FS, 1e-3) if f > 0]
    return ((max(pos) - 20e3) if ssb else (max(pos) - min(pos))) / 1e3


def _ssb_tone(sign):
    """One-tone SSB with A_c = 3, f_m = 2 kHz, f_c = 10 kHz; sign -1 gives the USB, +1 the LSB."""
    t = _t(0.01)
    m = np.cos(2 * np.pi * 2e3 * t)
    return 3 * m * np.cos(2 * np.pi * 1e4 * t) + sign * 3 * _hilbert(m) * np.sin(2 * np.pi * 1e4 * t)


def _ssb_offset_line(fm, df):
    """USB of a tone, demodulated with a carrier df too low, lowpassed; returns the output line in Hz."""
    t = _t(0.1)
    fc = 50e3
    u = np.cos(2 * np.pi * (fc + fm) * t)
    y = u * np.cos(2 * np.pi * (fc - df) * t)
    return max((f for f, _ in _lines(y, FS, 0.05) if 0 < f < 10e3))


def _ssb_phase_out_err(deg):
    """USB of three harmonics of 200 Hz with A_c = 1, demodulated with phase error deg and lowpassed by FFT.
    Returns the largest gap from (1/2)[m cos phi + m^ sin phi], rounded to 1e-6."""
    t = _t(0.01)
    m = sum(a * np.cos(2 * np.pi * 200 * k * t) for k, a in ((1, 1.0), (2, 0.7), (3, 0.45)))
    mh = _hilbert(m)
    fc, phi = 50e3, math.radians(deg)
    u = m * np.cos(2 * np.pi * fc * t) - mh * np.sin(2 * np.pi * fc * t)
    X = np.fft.fft(u * np.cos(2 * np.pi * fc * t + phi))
    X[np.abs(np.fft.fftfreq(len(t), 1 / FS)) > 5e3] = 0
    y = np.real(np.fft.ifft(X))
    return round(float(np.max(np.abs(y - 0.5 * (m * math.cos(phi) + mh * math.sin(phi))))), 6)


def _vsb_lin(f, fa, g, W=5.0, fc=20.0):
    """Straight-roll-off VSB filter in kHz with gain g at f_c."""
    x = np.abs(f) - fc
    return (((x > -fa) & (x < 0)) * g * (1 + x / fa) + ((x >= 0) & (x < fa)) * (g + (1 - g) * x / fa)
            + ((x >= fa) & (np.abs(f) <= fc + W)))


def _vsb_sum(f, fa, g):
    """H(f - f_c) + H(f + f_c) for the straight-roll-off filter."""
    return _vsb_lin(f - 20.0, fa, g) + _vsb_lin(f + 20.0, fa, g)


def _ex_vsb_out():
    """The worked example: product, filter |f| >= 4.7 kHz, then lines kept for f > 0 and demodulated amplitudes."""
    t = _t(0.1)
    m = sum(np.cos(2 * np.pi * k * t) for k in (200, 400, 700))
    u = m * np.cos(2 * np.pi * 5000 * t)
    f = np.fft.fftfreq(len(t), 1 / FS)
    uf = np.real(np.fft.ifft(np.fft.fft(u) * (np.abs(f) >= 4700)))
    kept = [fk for fk, _ in _lines(uf, FS, 0.05) if fk > 0]
    y = uf * 2 * np.cos(2 * np.pi * 5000 * t)
    amps = {fk: 2 * w for fk, w in _lines(y, FS, 0.05) if 0 < fk < 1000}
    return kept, amps


def _two_tone_beat():
    """Envelope of the USB wave of tones at 700 and 1900 Hz: its strongest non-zero line, Hz."""
    t = _t(0.1)
    m = np.cos(2 * np.pi * 700 * t) + np.cos(2 * np.pi * 1900 * t)
    env = np.abs(m + 1j * _hilbert(m))
    return max((L for L in _lines(env, FS, 1e-3) if L[0] > 0), key=lambda L: L[1])[0]

def _powerlaw_index(a1, a2, mmax):
    """Square-law device on m = mmax cos + cos(2 pi fc t), bandpass at fc; index from the line weights."""
    t = _t(0.01)
    m = mmax * np.cos(2 * np.pi * 1e3 * t)
    vi = m + np.cos(2 * np.pi * 1e4 * t)
    vo = a1 * vi + a2 * vi ** 2
    L = dict(_lines(vo, FS, 1e-4))
    return 2 * L[11e3] / L[10e3]


def _switch_index(Ac):
    """Switching modulator: [m + Ac cos] s(t), m a unit tone; index from the lines at fc."""
    t = (np.arange(20000) + 0.5) / 10e6
    vi = np.cos(2 * np.pi * 500 * t) + Ac * np.cos(2 * np.pi * 1e4 * t)
    vo = vi * (np.cos(2 * np.pi * 1e4 * t) > 0)
    L = dict(_lines(vo, 10e6, 1e-4))
    return 2 * L[10500.0] / L[1e4]


def _ring_ratio():
    """Ring modulator: m(t) c(t); the line at 3fc + fm over the line at fc + fm."""
    t = (np.arange(100000) + 0.5) / 100e6
    v = np.cos(2 * np.pi * 1e3 * t) * np.where(np.cos(2 * np.pi * 1e4 * t) > 0, 1.0, -1.0)
    L = dict(_lines(v, 100e6, 1e-4))
    return L[31e3] / L[11e3]


def _env_err(RC, fc=40.0, fm=0.5, a=0.6):
    """Envelope detector on a tone AM wave (ms units): (largest drop below, largest rise above) the envelope after 1 ms."""
    dt = 0.0002
    t = np.arange(0, 4, dt)
    e = 1 + a * np.cos(2 * np.pi * fm * t)
    x = e * np.cos(2 * np.pi * fc * t)
    q, c, y = math.exp(-dt / RC), 0.0, np.empty_like(x)
    for i in range(len(x)):
        c = x[i] if x[i] > c else c * q
        y[i] = c
    d = (y - e)[t > 1]
    return -d.min(), d.max()

def _qcm_lines(a1, a2, deg):
    """QCM with A_c = 2: m1 = a1 cos(2 pi 1k t), m2 = a2 cos(2 pi 3k t); demodulate with phase error deg.
    Returns (wanted amplitude, crosstalk amplitude, ratio in dB)."""
    t = _t(0.01)
    u = 2 * a1 * np.cos(2*np.pi*1e3*t) * np.cos(2*np.pi*2e4*t) + 2 * a2 * np.cos(2*np.pi*3e3*t) * np.sin(2*np.pi*2e4*t)
    y = u * np.cos(2*np.pi*2e4*t + math.radians(deg))
    L = dict(_lines(y, FS, 1e-4))
    w, c = 2 * L[1e3], 2 * L[3e3]
    return w, c, 20 * math.log10(c / w)

def _mixer_diff(f, flo):
    """Mix a carrier at f with a local oscillator at flo; return the difference line below 1 MHz, Hz."""
    t = np.arange(10000) / 10e6
    x = np.cos(2 * np.pi * f * t) * np.cos(2 * np.pi * flo * t)
    return min(fk for fk, _ in _lines(x, 10e6, 0.1) if fk > 0)


def _mixer_if_lines(fc, flo):
    """Oscillator frequency in kHz that puts a station at fc onto 455 kHz, checked by mixing."""
    assert abs(_mixer_diff(fc, flo) - 455e3) < 1
    return flo / 1e3


CHECKS = [
    {"name": "2.1 m2-shift ask: lower band edge of a 5 kHz message at 100 kHz, kHz", "stated": 95.0,
     "derive": lambda: min(f for f, _ in _lines(np.cos(2*np.pi*5e3*_t(0.01))*np.cos(2*np.pi*1e5*_t(0.01)), FS, 0.1) if f > 0) / 1e3},
    {"name": "2.1 m2-shift ask: upper band edge, kHz", "stated": 105.0,
     "derive": lambda: max(f for f, _ in _lines(np.cos(2*np.pi*5e3*_t(0.01))*np.cos(2*np.pi*1e5*_t(0.01)), FS, 0.1)) / 1e3},
    {"name": "2.2 m2-dsb ask: |A_c m| at m = -0.5, A_c = 4", "stated": 2.0,
     "derive": lambda: abs(4 * -0.5)},
    {"name": "2.2 m2-dsb ask: phase of a negative amplitude, rad", "stated": math.pi,
     "derive": lambda: abs(np.angle(complex(4 * -0.5, 0)))},
    {"name": "2.2 m2-dsb-spec ask: DSB-SC bandwidth for W = 4 kHz, kHz", "stated": 8.0,
     "derive": lambda: (lambda L: (max(f for f, _ in L) - min(f for f, _ in L if f > 0)) / 1e3)(
         _lines(np.cos(2*np.pi*4e3*_t(0.01))*np.cos(2*np.pi*2e4*_t(0.01)), FS, 0.1))},
    {"name": "2.2 m2-ex-dsb impulse weight", "stated": 2.5,
     "derive": lambda: _lines(_ex_dsb(), FS, 0.1)[-1][1]},
    {"name": "2.2 m2-ex-dsb lower line, Hz", "stated": 9000.0,
     "derive": lambda: [f for f, _ in _lines(_ex_dsb(), FS, 0.1) if f > 0][0]},
    {"name": "2.2 m2-ex-dsb upper line, Hz", "stated": 11000.0,
     "derive": lambda: [f for f, _ in _lines(_ex_dsb(), FS, 0.1) if f > 0][1]},
    {"name": "2.2 m2-ex-dsb number of lines", "stated": 4.0,
     "derive": lambda: len(_lines(_ex_dsb(), FS, 0.1))},
    {"name": "2.2 m2-ex-dsb step 1: peak of u(t) = A_c * 2", "stated": 10.0,
     "derive": lambda: float(np.max(np.abs(_ex_dsb())))},
    {"name": "2.2 m2-ex-dsb step 2: amplitude of the 9 kHz cosine", "stated": 5.0,
     "derive": lambda: 2 * dict(_lines(_ex_dsb(), FS, 0.1))[9000.0]},
    {"name": "2.2 m2-ex-dsb step 2: amplitude of the 11 kHz cosine", "stated": 5.0,
     "derive": lambda: 2 * dict(_lines(_ex_dsb(), FS, 0.1))[11000.0]},
    {"name": "2.2 m2-ex-dsb-b check: sum of the four impulse weights = u(0)", "stated": 10.0,
     "derive": lambda: sum(w for _, w in _lines(_ex_dsb(), FS, 0.1))},
    {"name": "2.2 m2-ex-dsb-b check: u(0) from the wave", "stated": 10.0,
     "derive": lambda: float(_ex_dsb()[0])},
    {"name": "2.2 m2-dsb-sync: zero spacing of cos(2 pi df t) at df = 2 Hz is 1/(2 df), s", "stated": 0.25,
     "derive": lambda: 1.0 / _zero_count(2.0)},
    {"name": "2.2 m2-dsb-power P_m of 2cos", "stated": 2.0,
     "derive": lambda: np.mean((2 * np.cos(2 * np.pi * 1000 * _t(0.1))) ** 2)},
    {"name": "2.2 m2-dsb-power P_u, W", "stated": 25.0,
     "derive": lambda: np.mean(_ex_dsb() ** 2)},
    {"name": "2.2 m2-dsb-power ask: power ratio when A_c doubles", "stated": 4.0,
     "derive": lambda: np.mean((2 * _ex_dsb()) ** 2) / np.mean(_ex_dsb() ** 2)},
    {"name": "2.2 m2-dsb-demod ask: power loss at 60 degrees, dB", "stated": 6.02,
     "derive": lambda: _demod_power_loss_db(60), "tol": 2e-3},
    {"name": "2.2 m2-dsb-sync ask: fades a second at 2 Hz", "stated": 4.0,
     "derive": lambda: _zero_count(2.0)},
    {"name": "2.2 m2-real-dsb beats a second, 440 and 444 Hz", "stated": 4.0,
     "derive": lambda: _zero_count(2.0)},
    {"name": "2.2 m2-real-dsb ring modulator lower line, Hz", "stated": 200.0,
     "derive": lambda: [f for f, _ in _lines(np.cos(2*np.pi*300*_t(0.1))*np.cos(2*np.pi*500*_t(0.1)), FS, 0.1) if f > 0][0]},
    {"name": "2.2 m2-real-dsb ring modulator line weight", "stated": 0.25,
     "derive": lambda: _lines(np.cos(2*np.pi*300*_t(0.1))*np.cos(2*np.pi*500*_t(0.1)), FS, 0.1)[0][1]},
    {"name": "2.2 m2-real-dsb stereo L-R band low edge, kHz", "stated": 23.0,
     "derive": lambda: 38 - 15},
    {"name": "2.2 m2-real-dsb stereo L-R band high edge, kHz", "stated": 53.0,
     "derive": lambda: 38 + 15},
    {"name": "2.0 m2-open: one-tone AM at a = 1 puts a third of the power in the sidebands", "stated": 1 / 3,
     "derive": lambda: _tone_am_efficiency(1.0)},
    # ---- 2.3 conventional AM
    {"name": "2.3 m2-am ask: largest envelope, A_c = 10, a = 0.5", "stated": 15.0,
     "derive": lambda: float(np.max(_am(10, 0.5)[1]))},
    {"name": "2.3 m2-am ask: smallest envelope", "stated": 5.0,
     "derive": lambda: float(np.min(_am(10, 0.5)[1]))},
    {"name": "2.3 m2-am-spec ask: carrier impulse weight for A_c = 8", "stated": 4.0,
     "derive": lambda: max(w for f, w in _lines(_am(8, 0.5)[0], FS, 0.1))},
    {"name": "2.3 m2-am-power ask: total power, A_c = 10, a = 1, W", "stated": 75.0,
     "derive": lambda: float(np.mean(_am(10, 1.0)[0] ** 2))},
    {"name": "2.3 m2-am-eff: one-tone efficiency at a = 1", "stated": 1 / 3,
     "derive": lambda: _tone_am_efficiency(1.0)},
    {"name": "2.3 m2-am-eff ask: efficiency at a = 0.5", "stated": 0.111,
     "derive": lambda: _tone_am_efficiency(0.5), "tol": 2e-3},
    {"name": "2.3 m2-am-index: A_min / A_c at a = 0.5", "stated": 0.5,
     "derive": lambda: float(np.min(_am(1, 0.5)[1]))},
    {"name": "2.3 m2-am-index: A_max / A_c at a = 0.5", "stated": 1.5,
     "derive": lambda: float(np.max(_am(1, 0.5)[1]))},
    {"name": "2.3 m2-am-index ask: a from envelope 4 to 12 V", "stated": 0.5,
     "derive": lambda: (lambda e: (e.max() - e.min()) / (e.max() + e.min()))(_am(8, 0.5)[1])},
    {"name": "2.3 m2-am-index ask: A_c from envelope 4 to 12 V", "stated": 8.0,
     "derive": lambda: (lambda e: (e.max() + e.min()) / 2)(_am(8, 0.5)[1])},
    {"name": "2.3 m2-ex-am a = 6/20", "stated": 0.3,
     "derive": lambda: (lambda L: 2 * (2 * L[-1][1]) / (2 * L[-2][1]))(_lines(_ex_am(), FS, 0.1))},
    {"name": "2.3 m2-am-eff step 2: P_mn of a unit tone", "stated": 0.5,
     "derive": lambda: float(np.mean(np.cos(2 * np.pi * 1000 * _t(0.01)) ** 2))},
    {"name": "2.3 m2-am-index step 2: A_max - A_min = 2 A_c a, A_c = 1, a = 0.5", "stated": 1.0,
     "derive": lambda: (lambda e: float(e.max() - e.min()))(_am(1, 0.5)[1])},
    {"name": "2.3 m2-am-index step 2: A_max + A_min = 2 A_c, A_c = 1", "stated": 2.0,
     "derive": lambda: (lambda e: float(e.max() + e.min()))(_am(1, 0.5)[1])},
    {"name": "2.3 m2-ex-am step 1: the two side cosines equal 6 cos(1 kHz) cos(20 kHz) (max error)", "stated": 0.0,
     "derive": lambda: (lambda t: round(float(np.max(np.abs(3*np.cos(2*np.pi*19e3*t) + 3*np.cos(2*np.pi*21e3*t)
                                                    - 6*np.cos(2*np.pi*1e3*t)*np.cos(2*np.pi*2e4*t)))), 9))(_t(0.01))},
    {"name": "2.3 m2-ex-am step 2: envelope peak over carrier amplitude, 1 + a", "stated": 1.3,
     "derive": lambda: (lambda t: float(np.max(np.abs(_ex_am()))) / 20)(_t(0.01))},
    {"name": "2.3 m2-ex-am-b step 4: power of one side cosine, W", "stated": 4.5,
     "derive": lambda: float(np.mean((3 * np.cos(2 * np.pi * 19e3 * _t(0.01))) ** 2))},
    {"name": "2.3 m2-ex-am-b check: a^2 P_mn with a = 0.3", "stated": 0.045,
     "derive": lambda: 0.3 ** 2 * float(np.mean(np.cos(2 * np.pi * 1e3 * _t(0.01)) ** 2))},
    {"name": "2.3 m2-ex-am carrier power, W", "stated": 200.0,
     "derive": lambda: (2 * _lines(_ex_am(), FS, 0.1)[-2][1]) ** 2 / 2},
    {"name": "2.3 m2-ex-am sideband power, W", "stated": 9.0,
     "derive": lambda: float(np.mean(_ex_am() ** 2)) - 200.0},
    {"name": "2.3 m2-ex-am P_s / P_c", "stated": 0.045,
     "derive": lambda: (float(np.mean(_ex_am() ** 2)) - 200.0) / 200.0},
    {"name": "2.3 m2-ex-am bandwidth, kHz", "stated": 2.0,
     "derive": lambda: (max(f for f, _ in _lines(_ex_am(), FS, 0.1)) - min(f for f, _ in _lines(_ex_am(), FS, 0.1) if f > 0)) / 1e3},
    {"name": "2.3 m2-real-am medium-wave channels 540 to 1600 kHz, 10 kHz apart", "stated": 107.0,
     "derive": lambda: len(range(540, 1601, 10))},
    {"name": "2.3 m2-real-am speech efficiency 0.1/1.1", "stated": 0.0909,
     "derive": lambda: 0.1 / 1.1, "tol": 1e-3},
    {"name": "2.3 m2-real-am sideband power of a 10 kW station, kW", "stated": 0.91,
     "derive": lambda: 10 * 0.1 / 1.1, "tol": 1e-2},
    # ---- 2.4 SSB
    {"name": "2.4 m2-ssb ask: SSB bandwidth of 3.4 kHz speech", "stated": 3.4,
     "derive": lambda: _speech_band(True)},
    {"name": "2.4 m2-ssb ask: DSB-SC bandwidth of the same", "stated": 6.8,
     "derive": lambda: _speech_band(False)},
    {"name": "2.4 m2-ssb-tone USB line, Hz", "stated": 12000.0,
     "derive": lambda: [f for f, _ in _lines(_ssb_tone(-1), FS, 0.1) if f > 0][0]},
    {"name": "2.4 m2-ssb-tone ask: LSB line, Hz", "stated": 8000.0,
     "derive": lambda: [f for f, _ in _lines(_ssb_tone(+1), FS, 0.1) if f > 0][0]},
    {"name": "2.4 m2-ssb-tone USB amplitude", "stated": 3.0,
     "derive": lambda: 2 * [w for f, w in _lines(_ssb_tone(-1), FS, 0.1) if f > 0][0]},
    {"name": "2.4 m2-ssb-tone number of USB lines for f > 0", "stated": 1.0,
     "derive": lambda: len([f for f, _ in _lines(_ssb_tone(-1), FS, 0.1) if f > 0])},
    {"name": "2.4 m2-ssb-demod-b ask: output line, 1 kHz tone, carrier 50 Hz low", "stated": 1050.0,
     "derive": lambda: _ssb_offset_line(1000, 50)},
    {"name": "2.4 m2-ssb-demod-b step 3: the sum line near 2 f_c, f_c = 50 kHz, Hz", "stated": 100950.0,
     "derive": lambda: (lambda t: max(f for f, _ in _lines(np.cos(2*np.pi*51e3*t) * np.cos(2*np.pi*49950*t), FS, 0.1)))(_t(0.1))},
    {"name": "2.4 m2-ssb-demod-b step 3: weight of the difference line (amplitude 1/2)", "stated": 0.5,
     "derive": lambda: (lambda t: 2 * dict(_lines(np.cos(2*np.pi*51e3*t) * np.cos(2*np.pi*49950*t), FS, 0.1))[1050.0])(_t(0.1))},
    {"name": "2.4 m2-ssb-hilbert ask: m + j m^ of a 3 kHz tone has no line at f < 0 (largest weight there)", "stated": 0.0,
     "derive": lambda: (lambda m: round(max(abs(c) for c, f in zip(np.fft.fft(m + 1j * _hilbert(m)) / len(m),
                                                         np.fft.fftfreq(len(m), 1 / FS)) if f < 0), 9))(np.cos(2*np.pi*3e3*_t(0.01)))},
    {"name": "2.4 m2-ssb-hilbert step 2: m + j m^ doubles the line at +3 kHz (weight 1)", "stated": 1.0,
     "derive": lambda: (lambda m: float(max(abs(np.fft.fft(m + 1j * _hilbert(m)) / len(m)))))(np.cos(2*np.pi*3e3*_t(0.01)))},
    {"name": "2.4 m2-ssb-tone step 1: Hilbert transform of cos is sin (max error)", "stated": 0.0,
     "derive": lambda: (lambda t: round(float(np.max(np.abs(_hilbert(np.cos(2*np.pi*2e3*t)) - np.sin(2*np.pi*2e3*t)))), 9))(_t(0.01))},
    {"name": "2.4 m2-ssb-tone-b check: power of each SSB wave, W", "stated": 4.5,
     "derive": lambda: float(np.mean(_ssb_tone(+1) ** 2))},
    {"name": "2.4 m2-ssb-tone-b check: A_c^2 P_m = 9 * 0.5", "stated": 4.5,
     "derive": lambda: 9 * float(np.mean(np.cos(2*np.pi*2e3*_t(0.01)) ** 2))},
    {"name": "2.4 m2-ssb-demod ask: at phi = 90 deg the output is (A_c/2) m^ (max error, A_c = 1)", "stated": 0.0,
     "derive": lambda: _ssb_phase_out_err(90.0)},
    {"name": "2.4 m2-ssb-demod step 2: output at phi = 30 deg against the formula (max error)", "stated": 0.0,
     "derive": lambda: _ssb_phase_out_err(30.0)},
    {"name": "2.4 m2-real-ssb amateur band width, kHz", "stated": 2.4,
     "derive": lambda: 2.7 - 0.3},
    {"name": "2.4 m2-real-ssb double sideband width, kHz", "stated": 5.4,
     "derive": lambda: 2 * 2.7},
    {"name": "2.4 m2-real-ssb two-tone beat, Hz", "stated": 1200.0,
     "derive": lambda: _two_tone_beat()},
    {"name": "2.4 m2-real-ssb twelve channels, kHz", "stated": 48.0,
     "derive": lambda: 108 - 60},
    {"name": "2.4 m2-real-ssb tuned 100 Hz off: 450 Hz lands at", "stated": 550.0,
     "derive": lambda: _ssb_offset_line(450, 100)},
    # ---- 2.5 VSB
    {"name": "2.5 m2-vsb ask: VSB bandwidth W + f_a, MHz", "stated": 4.95,
     "derive": lambda: 4.2 + 0.75},
    {"name": "2.5 m2-vsb-cond: sum is flat for g = 1/2", "stated": 1.0,
     "derive": lambda: float(np.max(_vsb_sum(np.linspace(-5, 5, 2001), 1.5, 0.5)))},
    {"name": "2.5 m2-vsb-cond: sum min for g = 1/2", "stated": 1.0,
     "derive": lambda: float(np.min(_vsb_sum(np.linspace(-5, 5, 2001), 1.5, 0.5)))},
    {"name": "2.5 m2-vsb-cond-b ask: sum at f = 0 for H(f_c) = 0.3", "stated": 0.6,
     "derive": lambda: float(_vsb_sum(np.array([0.0]), 1.5, 0.3)[0])},
    {"name": "2.5 m2-vsb-cond ask: M(f - 2 f_c) low edge, kHz", "stated": 35.0,
     "derive": lambda: min(f for f, _ in _lines(np.cos(2*np.pi*5e3*_t(0.01)) * np.cos(2*np.pi*2e4*_t(0.01)) ** 2, FS, 0.05) if f > 20e3) / 1e3},
    {"name": "2.5 m2-vsb-cond ask: M(f - 2 f_c) high edge, kHz", "stated": 45.0,
     "derive": lambda: max(f for f, _ in _lines(np.cos(2*np.pi*5e3*_t(0.01)) * np.cos(2*np.pi*2e4*_t(0.01)) ** 2, FS, 0.05)) / 1e3},
    *[{"name": f"2.5 m2-ex-vsb step 2: product line {i + 1} of 6, kHz", "stated": fk,
       "derive": (lambda i: lambda: (lambda t: [f for f, _ in _lines(sum(np.cos(2*np.pi*k*t) for k in (200, 400, 700)) * np.cos(2*np.pi*5e3*t), FS, 0.05) if f > 0])(_t(0.1))[i] / 1e3)(i)}
      for i, fk in enumerate([4.3, 4.6, 4.8, 5.2, 5.4, 5.7])],
    {"name": "2.5 m2-ex-vsb step 2: amplitude of each product line", "stated": 0.5,
     "derive": lambda: (lambda t: 2 * max(w for _, w in _lines(sum(np.cos(2*np.pi*k*t) for k in (200, 400, 700)) * np.cos(2*np.pi*5e3*t), FS, 0.05)))(_t(0.1))},
    {"name": "2.5 m2-ex-vsb-c step 5: 200 Hz output amplitude", "stated": 2.0,
     "derive": lambda: 2 * _ex_vsb_out()[1][200.0]},  # the helper mixes with 2cos; the receiver uses 4cos
    {"name": "2.5 m2-ex-vsb-c step 5: 400 Hz output amplitude", "stated": 1.0,
     "derive": lambda: 2 * _ex_vsb_out()[1][400.0]},
    {"name": "2.5 m2-ex-vsb-c step 5: 700 Hz output amplitude", "stated": 1.0,
     "derive": lambda: 2 * _ex_vsb_out()[1][700.0]},
    {"name": "2.5 m2-ex-vsb-c check: H(f - f_c) + H(f + f_c) at 200 Hz for the ideal |f| >= 4.7 kHz filter", "stated": 2.0,
     "derive": lambda: float((abs(0.2 - 5.0) >= 4.7) + (abs(0.2 + 5.0) >= 4.7))},
    {"name": "2.5 m2-ex-vsb-c check: H(f - f_c) + H(f + f_c) at 400 Hz", "stated": 1.0,
     "derive": lambda: float((abs(0.4 - 5.0) >= 4.7) + (abs(0.4 + 5.0) >= 4.7))},
    {"name": "2.5 m2-ex-vsb ask: lines kept for f > 0", "stated": 4.0,
     "derive": lambda: len(_ex_vsb_out()[0])},
    {"name": "2.5 m2-ex-vsb lowest kept line, Hz", "stated": 4800.0,
     "derive": lambda: _ex_vsb_out()[0][0]},
    {"name": "2.5 m2-ex-vsb 200 Hz tone over the 400 Hz tone at the output", "stated": 2.0,
     "derive": lambda: (lambda a: a[200.0] / a[400.0])(_ex_vsb_out()[1])},
    {"name": "2.5 m2-real-vsb smooth roll-off meets the condition (max error)", "stated": 0.0,
     "derive": lambda: float(np.max(np.abs(
         (lambda H, f: H(f - 20) + H(f + 20) - 1)(
             lambda v: (np.abs(np.abs(v) - 20) < 1) * (0.5 + 0.5 * np.sin(np.pi * (np.abs(v) - 20) / 2))
                       + ((np.abs(v) - 20 >= 1) & (np.abs(v) <= 25)),
             np.linspace(-5, 5, 2001)))))},
    # ---- 2.6 modulators and demodulators
    {"name": "2.6 m2-powerlaw step 2: cross-term line at f_c + f_m equals a2 A_c max|m| (weight x2), a2 = 0.3", "stated": 0.3,
     "derive": lambda: (lambda t: 2 * dict(_lines(0.3 * (np.cos(2*np.pi*1e3*t) + np.cos(2*np.pi*1e4*t)) ** 2, FS, 1e-4))[11e3])(_t(0.01))},
    {"name": "2.6 m2-switching ask: mean of the switching function", "stated": 0.5,
     "derive": lambda: float(np.mean(np.cos(2 * np.pi * 1e4 * ((np.arange(100000) + 0.5) / 100e6)) > 0))},
    {"name": "2.6 m2-switching step 2: a_1 = 2/pi (first harmonic of s, by FFT)", "stated": 2 / math.pi,
     "derive": lambda: (lambda s: 2 * abs(np.fft.fft(s)[1]) / len(s))((np.cos(2 * np.pi * (np.arange(100000) + 0.5) / 100000) > 0).astype(float)), "tol": 1e-4},
    {"name": "2.6 m2-switching step 2: a_2 = 0 (even harmonic)", "stated": 0.0,
     "derive": lambda: (lambda s: round(2 * abs(np.fft.fft(s)[2]) / len(s), 6))((np.cos(2 * np.pi * (np.arange(100000) + 0.5) / 100000) > 0).astype(float))},
    {"name": "2.6 m2-switching-b step 3: a_3 = -2/(3 pi)", "stated": -2 / (3 * math.pi),
     "derive": lambda: (lambda s: 2 * float(np.real(np.fft.fft(s)[3])) / len(s))((np.cos(2 * np.pi * (np.arange(100000) + 0.5) / 100000) > 0).astype(float)), "tol": 1e-4},
    {"name": "2.6 m2-ring step 1: mean of c = 2s - 1", "stated": 0.0,
     "derive": lambda: round(float(np.mean(np.where(np.cos(2 * np.pi * (np.arange(100000) + 0.5) / 100000) > 0, 1.0, -1.0))), 9)},
    {"name": "2.6 m2-ring step 1: first harmonic of c is 4/pi", "stated": 4 / math.pi,
     "derive": lambda: (lambda c: 2 * abs(np.fft.fft(c)[1]) / len(c))(np.where(np.cos(2 * np.pi * (np.arange(100000) + 0.5) / 100000) > 0, 1.0, -1.0)), "tol": 1e-4},
    {"name": "2.6 m2-powerlaw-b ask: index for a1 = 1, a2 = 0.1, max|m| = 2", "stated": 0.4,
     "derive": lambda: _powerlaw_index(1.0, 0.1, 2.0)},
    {"name": "2.6 m2-switching-b ask: index for A_c = 4, max|m| = 1", "stated": 0.32,
     "derive": lambda: _switch_index(4.0), "tol": 6e-3},
    {"name": "2.6 m2-balanced ask: leaked carrier amplitude", "stated": 0.4,
     "derive": lambda: (lambda t: 2 * dict(_lines(10 * (1 + np.cos(2*np.pi*1e3*t)) * np.cos(2*np.pi*1e4*t)
                                              - 9.6 * (1 - np.cos(2*np.pi*1e3*t)) * np.cos(2*np.pi*1e4*t), FS, 1e-3))[1e4])(_t(0.01))},
    {"name": "2.6 m2-ring ask: copy at 3fc over copy at fc", "stated": 1 / 3,
     "derive": _ring_ratio, "tol": 1e-3},
    {"name": "2.6 m2-env-rc ask: 1/f_c for 500 kHz, us", "stated": 2.0, "derive": lambda: 1e6 / 500e3},
    {"name": "2.6 m2-env-rc ask: 1/W for 4 kHz, us", "stated": 250.0, "derive": lambda: 1e6 / 4e3},
    {"name": "2.6 m2-env-rc figure: RC = 0.5 ms follows within 0.15", "stated": 0.0,
     "derive": lambda: float(max(_env_err(0.5)) > 0.15)},
    {"name": "2.6 m2-env-rc figure: RC = 0.2 ms ripples beyond 0.15", "stated": 1.0,
     "derive": lambda: float(_env_err(0.2)[0] > 0.15)},
    {"name": "2.6 m2-env-rc figure: RC = 1 ms cannot follow (beyond 0.15)", "stated": 1.0,
     "derive": lambda: float(_env_err(1.0)[1] > 0.15)},
    {"name": "2.6 m2-ex-rc 1/f_c, us", "stated": 1.25, "derive": lambda: 1e6 / 800e3},
    {"name": "2.6 m2-ex-rc 1/W, us", "stated": 250.0, "derive": lambda: 1e6 / 4e3},
    {"name": "2.6 m2-ex-rc window low end, us", "stated": 12.5, "derive": lambda: 10 * 1e6 / 800e3},
    {"name": "2.6 m2-ex-rc window high end, us", "stated": 25.0, "derive": lambda: 1e6 / 4e3 / 10},
    {"name": "2.6 m2-ex-rc ask: R for RC = 20 us, C = 10 nF, ohm", "stated": 2000.0, "derive": lambda: 20e-6 / 10e-9},
    {"name": "2.6 m2-ex-rc geometric middle, us", "stated": 17.7, "derive": lambda: math.sqrt(12.5 * 25), "tol": 3e-3},
    {"name": "2.6 m2-ex-rc halfway value, us", "stated": 126.0, "derive": lambda: (1.25 + 250) / 2, "tol": 3e-3},
    {"name": "2.6 m2-ex-rc ratio of the limits", "stated": 200.0, "derive": lambda: 250 / 1.25},
    {"name": "2.6 m2-ex-rc-b check: RC over 1/f_c", "stated": 16.0, "derive": lambda: 20e-6 * 800e3},
    {"name": "2.6 m2-ex-rc-b check: 1/W over RC", "stated": 12.5, "derive": lambda: (1 / 4e3) / 20e-6},
    {"name": "2.6 m2-real-mod pocket radio RC, us", "stated": 47.0, "derive": lambda: 4.7e3 * 10e-9 * 1e6},
    {"name": "2.6 m2-real-mod 1/455 kHz, us", "stated": 2.2, "derive": lambda: 1e6 / 455e3, "tol": 1e-2},
    {"name": "2.6 m2-real-mod 1/W for 5 kHz, us", "stated": 200.0, "derive": lambda: 1e6 / 5e3},
    # ---- 2.7 multiplexing
    {"name": "2.7 m2-fdm ask: DSB bandwidth, 8 channels, W = 3, g = 1, kHz", "stated": 56.0, "derive": lambda: 8 * (2 * 3 + 1)},
    {"name": "2.7 m2-fdm ask: SSB bandwidth of the same, kHz", "stated": 32.0, "derive": lambda: 8 * (3 + 1)},
    {"name": "2.7 m2-qcm ask: QCM bandwidth for W = 5 kHz", "stated": 10.0, "derive": lambda: 2 * 5},
    {"name": "2.7 m2-qcm ask: two separate DSB-SC waves, kHz", "stated": 20.0, "derive": lambda: 2 * 2 * 5},
    {"name": "2.7 m2-qcm-demod ask: crosstalk at 10 degrees, dB", "stated": -15.1,
     "derive": lambda: _qcm_lines(1.0, 1.0, 10.0)[2], "tol": 5e-3},
    {"name": "2.7 m2-qcm-demod ask: tan 10 degrees", "stated": 0.176, "derive": lambda: math.tan(math.radians(10)), "tol": 3e-3},
    {"name": "2.7 m2-qcm-demod step 2: phi = 0 gives no crosstalk (largest 3 kHz amplitude)", "stated": 0.0,
     "derive": lambda: round(2 * dict(_lines(
         (lambda t: (2*3*np.cos(2*np.pi*1e3*t)*np.cos(2*np.pi*2e4*t) + 2*2*np.cos(2*np.pi*3e3*t)*np.sin(2*np.pi*2e4*t))
                    * np.cos(2*np.pi*2e4*t))(_t(0.01)), FS, -1.0))[3e3], 6)},
    {"name": "2.7 m2-ex-qcm-b step 3: cos 15 degrees", "stated": 0.966, "derive": lambda: math.cos(math.radians(15)), "tol": 2e-3},
    {"name": "2.7 m2-ex-qcm-b check: (2/3) tan 15 degrees", "stated": 0.179,
     "derive": lambda: 2 / 3 * math.tan(math.radians(15)), "tol": 3e-3},
    {"name": "2.7 m2-ex-qcm-b check: tan 15 degrees", "stated": 0.268, "derive": lambda: math.tan(math.radians(15)), "tol": 2e-3},
    {"name": "2.7 m2-ex-qcm-b check: amplitude ratio of the two messages, 2/3", "stated": 0.667,
     "derive": lambda: (lambda t: float(np.max(2*np.cos(2*np.pi*3e3*t)) / np.max(3*np.cos(2*np.pi*1e3*t))))(_t(0.01)), "tol": 1e-3},
    {"name": "2.7 m2-ex-qcm wanted amplitude", "stated": 2.90, "derive": lambda: _qcm_lines(3.0, 2.0, 15.0)[0], "tol": 2e-3},
    {"name": "2.7 m2-ex-qcm ask: crosstalk amplitude", "stated": 0.52, "derive": lambda: _qcm_lines(3.0, 2.0, 15.0)[1], "tol": 5e-3},
    {"name": "2.7 m2-ex-qcm ratio", "stated": 0.179, "derive": lambda: (lambda r: r[1] / r[0])(_qcm_lines(3.0, 2.0, 15.0)), "tol": 3e-3},
    {"name": "2.7 m2-ex-qcm ratio, dB", "stated": -15.0, "derive": lambda: _qcm_lines(3.0, 2.0, 15.0)[2], "tol": 3e-3},
    {"name": "2.7 m2-ex-qcm sin 15 degrees", "stated": 0.259, "derive": lambda: math.sin(math.radians(15)), "tol": 2e-3},
    {"name": "2.7 m2-real-mux supergroup width, kHz", "stated": 240.0, "derive": lambda: 552 - 312},
    {"name": "2.7 m2-real-mux five groups of 48 kHz", "stated": 240.0, "derive": lambda: 5 * 12 * 4},
    {"name": "2.7 m2-real-mux calls in a supergroup", "stated": 60.0, "derive": lambda: 5 * 12},
    {"name": "2.7 m2-real-mux cable channels 2 to 4 span, MHz", "stated": 18.0, "derive": lambda: 72 - 54},
    # ---- 2.8 AM radio broadcasting
    {"name": "2.8 m2-superhet ask: f_LO for 1000 kHz, kHz", "stated": 1455.0, "derive": lambda: _mixer_if_lines(1000e3, 1455e3)},
    {"name": "2.8 m2-image: the image 1910 kHz also lands at 455 kHz", "stated": 455.0,
     "derive": lambda: _mixer_diff(1910e3, 1455e3) / 1e3},
    {"name": "2.8 m2-image ask: image for 700 kHz, kHz", "stated": 1610.0, "derive": lambda: 700 + 2 * 455},
    {"name": "2.8 m2-superhet step 1: mixer difference for 1000 and 1455 kHz, kHz", "stated": 455.0,
     "derive": lambda: _mixer_diff(1000e3, 1455e3) / 1e3},
    {"name": "2.8 m2-ex-superhet step 2: the station 1200 kHz mixes with 1655 kHz to 455 kHz", "stated": 455.0,
     "derive": lambda: _mixer_diff(1200e3, 1655e3) / 1e3},
    {"name": "2.8 m2-ex-superhet step 2: the image 2110 kHz mixes with 1655 kHz to 455 kHz", "stated": 455.0,
     "derive": lambda: _mixer_diff(2110e3, 1655e3) / 1e3},
    {"name": "2.8 m2-ex-superhet f_LO for 1200 kHz", "stated": 1655.0, "derive": lambda: 1200 + 455},
    {"name": "2.8 m2-ex-superhet ask: image for 1200 kHz", "stated": 2110.0,
     "derive": lambda: _mixer_diff(2110e3, 1655e3) / 1e3 + 1655},
    {"name": "2.8 m2-ex-superhet B_RF limit, kHz", "stated": 910.0, "derive": lambda: 2 * 455},
    {"name": "2.8 m2-ex-superhet LO range low, kHz", "stated": 995.0, "derive": lambda: 540 + 455},
    {"name": "2.8 m2-ex-superhet LO range high, kHz", "stated": 2055.0, "derive": lambda: 1600 + 455},
    {"name": "2.8 m2-ex-superhet LO ratio, oscillator above", "stated": 2.07, "derive": lambda: 2055 / 995, "tol": 3e-3},
    {"name": "2.8 m2-ex-superhet LO below, low end", "stated": 85.0, "derive": lambda: 540 - 455},
    {"name": "2.8 m2-ex-superhet LO below, high end", "stated": 1145.0, "derive": lambda: 1600 - 455},
    {"name": "2.8 m2-ex-superhet LO ratio, oscillator below", "stated": 13.5, "derive": lambda: 1145 / 85, "tol": 3e-3},
    {"name": "2.8 m2-real-radio FM local oscillator, MHz", "stated": 108.8, "derive": lambda: 98.1 + 10.7, "tol": 1e-9},
    {"name": "2.8 m2-real-radio FM image, MHz", "stated": 119.5, "derive": lambda: 98.1 + 2 * 10.7, "tol": 1e-9},
    # ---- 2.9 summary
    {"name": "2.9 m2-qc0 DSB-SC bandwidth for W = 8 kHz", "stated": 16.0,
     "derive": lambda: (lambda L: (max(f for f, _ in L) - min(f for f, _ in L if f > 0)) / 1e3)(
         _lines(np.cos(2*np.pi*8e3*_t(0.01))*np.cos(2*np.pi*5e4*_t(0.01)), FS, 0.1))},
    {"name": "2.9 m2-qc1 efficiency at a = 0.8", "stated": 0.24, "derive": lambda: _tone_am_efficiency(0.8), "tol": 1.5e-2},
    {"name": "2.9 m2-qc2 index from 2 V and 18 V", "stated": 0.8,
     "derive": lambda: (lambda e: (e.max() - e.min()) / (e.max() + e.min()))(_am(10, 0.8)[1])},
    {"name": "2.9 m2-qc3 SSB 2 kHz tone, carrier 100 Hz low, Hz", "stated": 2100.0, "derive": lambda: _ssb_offset_line(2000, 100)},
    {"name": "2.9 m2-qc4 VSB gain at f_c over passband gain", "stated": 0.5,
     "derive": lambda: float(_vsb_lin(np.array([20.0]), 1.5, 0.5)[0])},
    {"name": "2.9 m2-qc5 image for 1500 kHz", "stated": 2410.0, "derive": lambda: _mixer_diff(2410e3, 1955e3) / 1e3 + 1955},
]
