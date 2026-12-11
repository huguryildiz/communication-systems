"""Module 3 numbers, each reached from a simulation or a definition rather than
the closed form the slide states."""

import math

import numpy as np
from scipy.special import jv

FS = 1_000_000.0                     # sample rate for the time-domain checks, Hz


def _t(T, fs=FS):
    """A time grid of length T seconds at fs."""
    return np.arange(int(round(T * fs))) / fs


def _phase_fm(m, kf, fs=FS):
    """FM phase 2 pi kf times the running integral of the sampled message (trapezoid)."""
    c = np.concatenate([[0.0], np.cumsum((m[1:] + m[:-1]) / 2) / fs])
    return 2 * np.pi * kf * c


def _finst_dev(phi, fs=FS):
    """f_i - f_c from a sampled phase, by central differences."""
    return np.gradient(phi, 1 / fs) / (2 * np.pi)


def _peak_half_swing(x):
    """Half the peak-to-peak swing: the amplitude of an oscillation about any constant."""
    return (np.max(x) - np.min(x)) / 2


def _line(x, fs, f0):
    """Amplitude of the cosine at f0 in a sampled periodic signal (twice the one-sided FFT bin)."""
    X = np.fft.fft(x) / len(x)
    k = int(round(f0 * len(x) / fs))
    return 2 * abs(X[k])


def _signed_line(x, fs, f0, fc):
    """Signed amplitude of the cosine at f0, relative to the phase of the carrier line at fc."""
    X = np.fft.fft(x) / len(x)
    k, kc = int(round(f0 * len(x) / fs)), int(round(fc * len(x) / fs))
    return 2 * abs(X[k]) * np.sign(np.cos(np.angle(X[k]) - np.angle(X[kc])))


def _bandwidth(x, fs, thr):
    """Highest frequency with a line above thr in a sampled real signal."""
    X = np.abs(np.fft.rfft(x)) / len(x)
    f = np.fft.rfftfreq(len(x), 1 / fs)
    return float(f[np.flatnonzero(X > thr)].max())


# ---- 3.1 the worked example: m(t) = cos(6000 pi t) + 4 sin(3000 pi t) ----
_TX = _t(2e-3)
_MX = np.cos(6000 * np.pi * _TX) + 4 * np.sin(3000 * np.pi * _TX)


def _ex_fm_coef(which):
    """Fit the integrated FM phase to a sin(6000 pi t) + b cos(3000 pi t) + c by least squares."""
    phi = _phase_fm(_MX, 1200)
    A = np.column_stack([np.sin(6000 * np.pi * _TX), np.cos(3000 * np.pi * _TX), np.ones_like(_TX)])
    a, b, _ = np.linalg.lstsq(A, phi, rcond=None)[0]
    return {'a': a, 'b': b}[which]


# ---- 3.1 the narrowband example: s(t) = 20 cos(2 pi 500k t + 0.5 sin x cos x), x = 1500 pi t ----
_FSN = 10e6
_TN = _t(2e-3, _FSN)
_PHN = 0.5 * np.sin(1500 * np.pi * _TN) * np.cos(1500 * np.pi * _TN)
_SN = 20 * np.cos(2 * np.pi * 500e3 * _TN + _PHN)
_SNA = 20 * np.cos(2 * np.pi * 500e3 * _TN) - 20 * _PHN * np.sin(2 * np.pi * 500e3 * _TN)


# ---- 3.2 tone modulation: lines measured from the FFT of the wave itself ----
def _fm_tone(A, b, fc, fm, T, fs):
    """A cos(2 pi fc t + b sin(2 pi fm t)) sampled over T seconds."""
    t = _t(T, fs)
    return A * np.cos(2 * np.pi * fc * t + b * np.sin(2 * np.pi * fm * t))


def _tone_line(A, b, n, fm=1000.0):
    """Signed amplitude of line n of a tone-modulated wave, f_c = 20 kHz, by FFT."""
    x = _fm_tone(A, b, 20e3, fm, 0.1, 400e3)
    return _signed_line(x, 400e3, 20e3 + n * fm, 20e3) if n else _line(x, 400e3, 20e3) * np.sign(jv(0, b))


def _j0_root(lo, hi):
    """A zero of J_0, by bisection on its integral form (1/pi) int_0^pi cos(beta sin tau) dtau."""
    tau = np.linspace(0, np.pi, 4001)
    g = lambda b: np.trapezoid(np.cos(b * np.sin(tau)), tau) / np.pi
    for _ in range(60):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if g(lo) * g(m) > 0 else (lo, m)
    return (lo + hi) / 2


def _carson_share(betas):
    """Share of the power inside |n| <= beta + 1, from the measured lines, for each beta."""
    out = []
    for b in betas:
        x = _fm_tone(1, b, 50e3, 1000, 0.01, 400e3)
        X = np.abs(np.fft.rfft(x)) / len(x)
        f = np.fft.rfftfreq(len(x), 1 / 400e3)
        out.append(np.sum(2 * X[np.abs(f - 50e3) <= np.floor(b + 1) * 1000 + 1] ** 2) / np.mean(x ** 2))
    return np.array(out)


_XB = _fm_tone(50, 1.5, 1e6, 5000, 0.01, 10e6)          # the worked example, f_c moved to 1 MHz


def _xb(n):
    """Signed amplitude of line n of the worked example."""
    return _signed_line(_XB, 10e6, 1e6 + 5000 * n, 1e6) if n else _line(_XB, 10e6, 1e6)


def _env_lines(phi, fs):
    """Line frequencies (Hz) and powers |c_n|^2 of exp(j phi) over a whole number of periods."""
    N = len(phi)
    p = np.abs(np.fft.fft(np.exp(1j * phi)) / N) ** 2
    return np.fft.fftfreq(N, 1 / fs), p


def _share_inside(phi, fs, lo, hi):
    """The share of the power of exp(j phi) in lines with lo <= f - f_c <= hi."""
    f, p = _env_lines(phi, fs)
    return p[(f >= lo - 1) & (f <= hi + 1)].sum() / p.sum()


def _two_tone_phi(fs=1.024e7):
    """The phase 4 sin(2 pi 1000 t) + sin(2 pi 3000 t) over one 1 ms period."""
    t = _t(0.001, fs)
    return 4 * np.sin(2 * np.pi * 1000 * t) + np.sin(2 * np.pi * 3000 * t), t


def _dc_phi(fs=1.024e7):
    """FM phase of m = 6 cos^2(2000 pi t) with k_f = 1000 Hz/V over one 1 ms period."""
    t = _t(0.001, fs)
    m = 6 * np.cos(2000 * np.pi * t) ** 2
    return _phase_fm(m, 1000, fs), m, t


def _sq_phi(fs=1.024e7):
    """FM phase of a +-1 square wave of period 1 ms with k_f = 4000 Hz/V, by integration."""
    t = _t(0.001, fs)
    m = np.where((t * 1000) % 1 < 0.5, 1.0, -1.0)
    return _phase_fm(m, 4000, fs), m, t


def _top_line(x, fs):
    """The highest frequency (Hz) whose line in x carries more than 1e-9 of the power."""
    f = np.fft.rfftfreq(len(x), 1 / fs)
    p = np.abs(np.fft.rfft(x - x.mean())) ** 2
    return f[p > 1e-9 * p.sum()].max()


def _vco_dev(m, fc=10e6, C0=100e-12, k0=0.5e-12):
    """Exact f_i - f_c (Hz) of a varactor-tuned circuit, from L0 that tunes C0 to fc."""
    L0 = 1 / ((2 * np.pi * fc) ** 2 * C0)
    return 1 / (2 * np.pi * np.sqrt(L0 * (C0 + k0 * m))) - fc


def _dbl_lines():
    """One-sided line amplitudes (V) of y = 2 s^2 by FFT over 1 ms at 8.192 MHz, keyed by frequency in Hz."""
    fs, N = 8.192e6, 8192
    t = np.arange(N) / fs
    s = 4 * np.cos(2 * np.pi * 1.5e6 * t + 1.5 * np.sin(2 * np.pi * 5000 * t))
    Y = np.fft.fft(2 * s ** 2) / N
    f = np.fft.fftfreq(N, 1 / fs)
    return lambda f0: (np.abs(Y[0]) if f0 == 0 else 2 * np.abs(Y[np.argmin(np.abs(f - f0))])), Y, f


def _dbl_z():
    """z(t) after the ideal filter 3.007 to 3.013 MHz, as a sampled array."""
    _, Y, f = _dbl_lines()
    Z = np.where(np.abs(np.abs(f) - 3.01e6) <= 3e3, Y, 0)
    return np.real(np.fft.ifft(Z)) * len(Y)


def _envelope_fi(fc, df, fm, fs=10e6, T=2e-3):
    """f_i(t) read from the envelope of du/dt (frequency-domain differentiator and analytic signal)."""
    N = int(round(T * fs)); t = np.arange(N) / fs
    u = np.cos(2 * np.pi * fc * t + (df / fm) * np.sin(2 * np.pi * fm * t))
    f = np.fft.fftfreq(N, 1 / fs)
    D = 1j * 2 * np.pi * f * np.fft.fft(u)
    H = np.where(f > 0, 2.0, 0.0); H[0] = 1
    return np.abs(np.fft.ifft(D * H)) / (2 * np.pi)


def _lor(x, x0):
    """Magnitude of a tuned circuit with half-bandwidth 1, centred at x0."""
    return 1 / np.sqrt(1 + (x - x0) ** 2)


def _balanced_linear_edge(d=1.5, tol=0.05):
    """Largest X with |D(x) - s x| <= tol |s x| for all 0 < x <= X, D = H(x, d) - H(x, -d)."""
    x = np.linspace(1e-6, 4, 400001)
    D = _lor(x, d) - _lor(x, -d)
    s = (_lor(1e-7, d) - _lor(-1e-7, d) - (_lor(1e-7, -d) - _lor(-1e-7, -d))) / 2e-7
    bad = np.where(np.abs(D - s * x) > tol * np.abs(s * x))[0]
    return x[bad[0]]


def _pll_first_order(df, K, fm=1e3, fs=1e6, T=4e-3):
    """Nonlinear first-order loop by Euler steps; returns (largest |phi_e|, output peak) after 1 ms, Hz units."""
    dt = 1 / fs; n = int(round(T * fs)); pe = 0.0; pes = np.zeros(n); out = np.zeros(n)
    for i in range(n):
        pes[i] = pe; out[i] = K * np.sin(pe)
        pe += dt * 2 * np.pi * (df * np.cos(2 * np.pi * fm * i * dt) - K * np.sin(pe))
    k = np.arange(n) * dt >= 1e-3
    return np.abs(pes[k]).max(), out[k].max()


def _first_order_gain(fm, K):
    """Steady-state gain and lag (degrees) of a tone through jf/(jf + K) times K/jf, i.e. 1/(1 + jf/K)."""
    H = 1 / (1 + 1j * fm / K)
    return np.abs(H), -np.degrees(np.angle(H))


def _stereo_x(aL=1.0, fL=2e3, aR=1.0, fR=5e3, ap=0.2, fs=1.024e6, T=1e-3):
    """The stereo composite S + ap cos(2 pi 19k t) + D cos(2 pi 38k t) on a grid of whole periods."""
    t = _t(T, fs)
    mL, mR = aL * np.cos(2 * np.pi * fL * t), aR * np.cos(2 * np.pi * fR * t)
    S, D = mL + mR, mL - mR
    return t, S + ap * np.cos(2 * np.pi * 19e3 * t) + D * np.cos(2 * np.pi * 38e3 * t), mL, mR


def _fft_lowpass(x, fs, fc):
    """Ideal lowpass: zero every FFT bin above fc."""
    X = np.fft.rfft(x)
    X[np.fft.rfftfreq(len(x), 1 / fs) > fc] = 0
    return np.fft.irfft(X, len(x))


def _stereo_decode(x, fs):
    """Ideal decoder: LPF for S; pilot squared and doubled for the 38 kHz carrier; matrix for L, R."""
    t = np.arange(len(x)) / fs
    S = _fft_lowpass(x, fs, 15e3)
    band = _fft_lowpass(x, fs, 53.5e3) - _fft_lowpass(x, fs, 22.5e3)
    pilot = _fft_lowpass(x, fs, 19.5e3) - _fft_lowpass(x, fs, 18.5e3)
    c38 = pilot ** 2
    c38 = c38 - c38.mean()
    c38 = c38 / _peak_half_swing(c38)
    D = _fft_lowpass(2 * band * c38, fs, 15e3)
    return S, D, (S + D) / 2, (S - D) / 2


def _mix_diff(f1, f2, fs=1e9, T=1e-5):
    """Frequency of the strongest line below 200 MHz in cos(2 pi f1 t) cos(2 pi f2 t)."""
    t = _t(T, fs)
    X = np.abs(np.fft.rfft(np.cos(2 * np.pi * f1 * t) * np.cos(2 * np.pi * f2 * t)))
    f = np.fft.rfftfreq(len(t), 1 / fs)
    low = f < 200e6
    return float(f[low][np.argmax(X[low])])


def _limited_env_ratio(fs=2.0e7, T=4e-3, fc=50e3):
    """FM wave times a slow +-30 % gain, hard-limited, bandpassed about fc: envelope max over min."""
    t = _t(T, fs)
    u = (1 + 0.3 * np.sin(2 * np.pi * 500 * t)) * np.cos(2 * np.pi * fc * t + 5 * np.sin(2 * np.pi * 1000 * t))
    X = np.fft.fft(np.sign(u))
    f = np.fft.fftfreq(len(t), 1 / fs)
    X[(f < fc - 30e3) | (f > fc + 30e3)] = 0
    env = np.abs(np.fft.ifft(2 * X))[len(t) // 10: -len(t) // 10]
    return float(env.max() / env.min())


def _limiter_fund(fs=1.0e6, T=1e-2, fc=10e3):
    """Hard-limit an FM wave with 0.6 <= A(t) <= 1.4 and return the amplitude of the fundamental and its envelope spread."""
    t = _t(T, fs)
    theta = 2 * np.pi * fc * t + 2 * np.sin(2 * np.pi * 200 * t)
    A = 1 + 0.4 * np.sin(2 * np.pi * 300 * t)
    y = np.sign(A * np.cos(theta))
    a = 2 * np.mean(y * np.cos(theta))
    return a, np.max(np.abs(A)) / np.min(np.abs(A))


def _sq_c2(n, N=1 << 14):
    """|c_n|^2 of exp(j phi) for the triangular phase between -2 pi and 2 pi, by the DFT of one period."""
    u = np.arange(N) / N
    tri = np.where(u < 0.5, 4 * u - 1, 3 - 4 * u)
    c = np.fft.fft(np.exp(1j * 2 * np.pi * tri)) / N
    return float(abs(c[n % N]) ** 2)


CHECKS = [
    # 3.1 m3-angle
    {"name": "3.1 m3-angle ask: f_i - f_c of phi = 2 pi 50 t, Hz", "stated": 50.0,
     "derive": lambda: np.mean(_finst_dev(2 * np.pi * 50 * _t(0.01)))},
    # 3.1 m3-pmfm
    {"name": "3.1 m3-pmfm ask: k_f m for 100 Hz/V and 2 V, Hz", "stated": 200.0,
     "derive": lambda: np.mean(_finst_dev(_phase_fm(2 * np.ones(10000), 100))[5:-5])},
    # 3.1 m3-dev
    {"name": "3.1 m3-dev ask: beta_f for k_f = 4 kHz/V, peak 2 V, W = 2 kHz", "stated": 4.0,
     "derive": lambda: np.max(np.abs(_finst_dev(_phase_fm(2 * np.cos(2 * np.pi * 2000 * _t(0.01)), 4000))[5:-5])) / 2000},
    {"name": "3.1 m3-dev error: max|m| of a message reaching 3 and -5 (the worked example), V", "stated": 5.0,
     "derive": lambda: np.max(np.abs(_MX))},
    # 3.1 m3-tone and m3-tone-b
    {"name": "3.1 m3-tone ask: FM peak phase, k_f = 2 kHz/V, 1 V at 1 kHz, rad", "stated": 2.0,
     "derive": lambda: _peak_half_swing(_phase_fm(np.cos(2 * np.pi * 1000 * _t(0.01)), 2000))},
    {"name": "3.1 m3-tone-b ask: beta_f for k_f = 3 kHz/V, 2 V at 1.5 kHz", "stated": 4.0,
     "derive": lambda: _peak_half_swing(_phase_fm(2 * np.cos(2 * np.pi * 1500 * _t(0.01)), 3000))},
    {"name": "3.1 m3-tone-b: doubling f_m halves beta_f (ratio)", "stated": 0.5,
     "derive": lambda: _peak_half_swing(_phase_fm(np.cos(2 * np.pi * 2000 * _t(0.01)), 2000))
                       / _peak_half_swing(_phase_fm(np.cos(2 * np.pi * 1000 * _t(0.01)), 2000))},
    # 3.1 m3-ex-fm (1/3)-(3/3)
    {"name": "3.1 m3-ex-fm ask: W of the two-tone message, Hz", "stated": 3000.0,
     "derive": lambda: _bandwidth(_MX, FS, 0.1)},
    {"name": "3.1 m3-ex-fm-b: max|m(t)|, V", "stated": 5.0,
     "derive": lambda: np.max(np.abs(_MX))},
    {"name": "3.1 m3-ex-fm-b: highest positive value of m, V", "stated": 3.0,
     "derive": lambda: np.max(_MX)},
    {"name": "3.1 m3-ex-fm-b: k_f from beta = 2, Hz/V", "stated": 1200.0,
     "derive": lambda: 2 * _bandwidth(_MX, FS, 0.1) / np.max(np.abs(_MX))},
    {"name": "3.1 m3-ex-fm-b: peak frequency deviation, Hz", "stated": 6000.0,
     "derive": lambda: np.max(np.abs(_finst_dev(_phase_fm(_MX, 1200))[5:-5]))},
    {"name": "3.1 m3-ex-fm-c: highest positive deviation, kHz", "stated": 3.6,
     "derive": lambda: np.max(_finst_dev(_phase_fm(_MX, 1200))[5:-5]) / 1e3},
    {"name": "3.1 m3-ex-fm-c: phase coefficient of sin(6000 pi t)", "stated": 0.4,
     "derive": lambda: _ex_fm_coef('a')},
    {"name": "3.1 m3-ex-fm-c: phase coefficient of cos(3000 pi t)", "stated": -3.2,
     "derive": lambda: _ex_fm_coef('b')},
    # 3.1 m3-narrow
    {"name": "3.1 m3-narrow ask: bandwidth of narrowband PM over W", "stated": 2.0,
     "derive": lambda: (lambda t: _bandwidth(0.1 * np.cos(2 * np.pi * 1000 * t) * np.sin(2 * np.pi * 50e3 * t), FS, 1e-3)
                        - 49e3)(_t(0.01)) / 1000},
    # 3.1 m3-ex-nb (1/2)-(2/2)
    {"name": "3.1 m3-ex-nb ask: power of s(t), W", "stated": 200.0,
     "derive": lambda: np.mean(_SN ** 2)},
    {"name": "3.1 m3-ex-nb: beta of the simplified phase", "stated": 0.25,
     "derive": lambda: _peak_half_swing(_PHN)},
    {"name": "3.1 m3-ex-nb: tone frequency of the phase, Hz", "stated": 1500.0,
     "derive": lambda: _bandwidth(_PHN, _FSN, 1e-3)},
    {"name": "3.1 m3-ex-nb: peak frequency deviation, Hz", "stated": 375.0,
     "derive": lambda: np.max(np.abs(_finst_dev(_PHN, _FSN)))},
    {"name": "3.1 m3-ex-nb-b: carrier line of the approximation", "stated": 20.0,
     "derive": lambda: _signed_line(_SNA, _FSN, 500e3, 500e3)},
    {"name": "3.1 m3-ex-nb-b: upper sideband line, signed", "stated": 2.5,
     "derive": lambda: _signed_line(_SNA, _FSN, 501.5e3, 500e3)},
    {"name": "3.1 m3-ex-nb-b: lower sideband line, signed", "stated": -2.5,
     "derive": lambda: _signed_line(_SNA, _FSN, 498.5e3, 500e3)},
    {"name": "3.1 m3-ex-nb-b check: power of the approximation, W", "stated": 206.25,
     "derive": lambda: np.mean(_SNA ** 2)},
    {"name": "3.1 m3-ex-nb-b check: excess power, percent", "stated": 3.0,
     "derive": lambda: 100 * (np.mean(_SNA ** 2) / np.mean(_SN ** 2) - 1), "tol": 0.05},
    {"name": "3.1 code angle-narrow: exact line at f_c + f_m", "stated": 2.4805,
     "derive": lambda: 20 * jv(1, 0.25)},
    # 3.2 m3-bessel, m3-bessel-b
    {"name": "3.2 m3-bessel ask: |c_1| at f_m = 1 kHz equals |c_1| at 2 kHz (ratio)", "stated": 1.0,
     "derive": lambda: abs(_tone_line(1, 2, 1, 2000.0)) / abs(_tone_line(1, 2, 1, 1000.0))},
    {"name": "3.2 m3-bessel-b ask: line at f_c + 3 f_m for A = 10, beta = 2, V", "stated": 1.29,
     "derive": lambda: _tone_line(10, 2, 3), "tol": 0.01},
    {"name": "3.2 m3-bessel-b ask: J_3(2)", "stated": 0.129, "derive": lambda: jv(3, 2), "tol": 0.01},
    {"name": "3.2 m3-bessel-b ask: impulse weight at f_c + 3 f_m", "stated": 0.645,
     "derive": lambda: _tone_line(10, 2, 3) / 2, "tol": 0.01},
    # 3.2 m3-bessel-fn
    {"name": "3.2 m3-bessel-fn: J_{-1}(2) = -J_1(2), measured line ratio", "stated": -1.0,
     "derive": lambda: _tone_line(1, 2, -1) / _tone_line(1, 2, 1)},
    {"name": "3.2 m3-bessel-fn: J_{-2}(2) = +J_2(2), measured line ratio", "stated": 1.0,
     "derive": lambda: _tone_line(1, 2, -2) / _tone_line(1, 2, 2)},
    {"name": "3.2 m3-bessel-fn: first zero of J_0", "stated": 2.405, "derive": lambda: _j0_root(2.0, 3.0)},
    {"name": "3.2 m3-bessel-fn: second zero of J_0", "stated": 5.520, "derive": lambda: _j0_root(5.0, 6.0)},
    {"name": "3.2 m3-bessel-fn ask: J_1/J_0 at beta = 0.2, measured", "stated": 0.1005,
     "derive": lambda: _tone_line(1, 0.2, 1) / _tone_line(1, 0.2, 0)},
    {"name": "3.2 m3-bessel-fn ask: J_1(0.2)", "stated": 0.0995, "derive": lambda: jv(1, 0.2)},
    {"name": "3.2 m3-bessel-fn ask: J_0(0.2)", "stated": 0.990, "derive": lambda: jv(0, 0.2)},
    # 3.2 m3-power
    {"name": "3.2 m3-power: power of a tone-modulated wave, A = 10, beta = 2.405, W", "stated": 50.0,
     "derive": lambda: np.mean(_fm_tone(10, 2.405, 20e3, 1000, 0.1, 400e3) ** 2)},
    {"name": "3.2 m3-power ask: carrier line power at beta = 2.405 is 0 W (stated as 1 + P)", "stated": 1.0,
     "derive": lambda: 1 + _line(_fm_tone(10, 2.405, 20e3, 1000, 0.1, 400e3), 400e3, 20e3) ** 2 / 2},
    # 3.2 m3-effbw
    {"name": "3.2 m3-effbw: Carson's band, lowest share over whole-number beta 1..9 (at least 0.99)", "stated": 1.0,
     "derive": lambda: 1.0 if np.min(_carson_share(np.arange(1, 10))) >= 0.99 else 0.0},
    # 3.2 m3-bessel-fn-b, m3-ex-bes-b, m3-limiter: worked integrals and series
    {"name": "3.2 m3-bessel-fn-b: integral of sin(u) e^{-ju} over a period is -j pi (imag part / pi)", "stated": -1.0,
     "derive": lambda: np.trapezoid(np.sin(u := np.linspace(0, 2 * np.pi, 200001)) * np.exp(-1j * u), u).imag / np.pi, "tol": 1e-6},
    {"name": "3.2 m3-ex-bes-b: J_0(1.5) series 1 - 0.5625 + 0.07910 - 0.00494 + 0.00017", "stated": 0.5118,
     "derive": lambda: sum((-1) ** k * 0.75 ** (2 * k) / math.factorial(k) ** 2 for k in range(5)), "tol": 2e-4},
    {"name": "3.2 m3-ex-bes-b: J_0(1.5) series second term", "stated": 0.5625, "derive": lambda: 0.75 ** 2},
    {"name": "3.2 m3-ex-bes-b: J_0(1.5) series third term", "stated": 0.07910, "derive": lambda: 0.75 ** 4 / 4, "tol": 2e-4},
    {"name": "3.2 m3-ex-bes-b: J_0(1.5) shown rounded terms sum to 0.5118", "stated": 0.5118, "derive": lambda: 1 - 0.5625 + 0.07910 - 0.00494 + 0.00017, "tol": 1e-4},
    {"name": "3.4 m3-limiter: a_1 = (1/pi) int |cos| = 4/pi", "stated": 4 / math.pi,
     "derive": lambda: np.trapezoid(np.abs(np.cos(t := np.linspace(-np.pi, np.pi, 200001))), t) / np.pi, "tol": 1e-6},
    {"name": "3.2 m3-effbw: Carson's band, lowest share over beta in (0, 10]", "stated": 0.96,
     "derive": lambda: np.min(_carson_share(np.arange(0.05, 10.0, 0.05))), "tol": 0.01},
    {"name": "3.2 m3-effbw ask: B_c for beta = 3, f_m = 5 kHz, kHz", "stated": 40.0,
     "derive": lambda: 2 * (np.floor(3 + 1)) * 5},
    # 3.2 m3-ex-bes
    {"name": "3.2 m3-ex-bes ask: beta = 7.5/5", "stated": 1.5,
     "derive": lambda: _peak_half_swing(_phase_fm(4 * np.cos(2 * np.pi * 5000 * _t(0.002)), 7500 / 4))},
    {"name": "3.2 m3-ex-bes-b: J_0(1.5)", "stated": 0.5118, "derive": lambda: _xb(0) / 50},
    {"name": "3.2 m3-ex-bes-b: J_1(1.5)", "stated": 0.5579, "derive": lambda: _xb(1) / 50},
    {"name": "3.2 m3-ex-bes-b: J_2(1.5)", "stated": 0.2321, "derive": lambda: _xb(2) / 50},
    {"name": "3.2 m3-ex-bes-b: J_3(1.5)", "stated": 0.0610, "derive": lambda: _xb(3) / 50},
    {"name": "3.2 m3-ex-bes-b: carrier line, V", "stated": 25.59, "derive": lambda: _xb(0)},
    {"name": "3.2 m3-ex-bes-b: line +1, V", "stated": 27.90, "derive": lambda: _xb(1)},
    {"name": "3.2 m3-ex-bes-c: line -1 is negative, V", "stated": -27.90, "derive": lambda: _xb(-1)},
    {"name": "3.2 m3-ex-bes-b: line +2, V", "stated": 11.60, "derive": lambda: _xb(2)},
    {"name": "3.2 m3-ex-bes-c: line -2 is positive, V", "stated": 11.60, "derive": lambda: _xb(-2)},
    {"name": "3.2 m3-ex-bes-b: line +3, V", "stated": 3.05, "derive": lambda: _xb(3)},
    {"name": "3.2 m3-ex-bes-b: P_0, W", "stated": 327.5, "derive": lambda: _xb(0) ** 2 / 2},
    {"name": "3.2 m3-ex-bes-b: P_1, W", "stated": 389.1, "derive": lambda: _xb(1) ** 2 / 2},
    {"name": "3.2 m3-ex-bes-b: P_2, W", "stated": 67.3, "derive": lambda: _xb(2) ** 2 / 2},
    {"name": "3.2 m3-ex-bes-b: P_3, W", "stated": 4.65, "derive": lambda: _xb(3) ** 2 / 2},
    {"name": "3.2 m3-ex-bes-b: unmodulated carrier power, W", "stated": 1250.0,
     "derive": lambda: np.mean((50 * np.cos(2 * np.pi * 1e6 * _t(0.001, 10e6))) ** 2)},
    {"name": "3.2 m3-ex-bes-b: 5 % threshold, W", "stated": 62.5,
     "derive": lambda: 0.05 * np.mean((50 * np.cos(2 * np.pi * 1e6 * _t(0.001, 10e6))) ** 2)},
    {"name": "3.2 m3-ex-bes-c check: power of the five lines, W", "stated": 1240.3,
     "derive": lambda: sum(_xb(n) ** 2 / 2 for n in range(-2, 3))},
    {"name": "3.2 m3-ex-bes-c check: share of the power, percent", "stated": 99.2,
     "derive": lambda: 100 * sum(_xb(n) ** 2 / 2 for n in range(-2, 3)) / np.mean(_XB ** 2)},
    {"name": "3.2 m3-ex-bes-c: Carson band, kHz", "stated": 25.0,
     "derive": lambda: 2 * (_peak_half_swing(_phase_fm(4 * np.cos(2 * np.pi * 5000 * _t(0.002)), 7500 / 4)) + 1) * 5},
    # 3.2 m3-fmpm-bw
    {"name": "3.2 m3-fmpm-bw ask: FM B_c at f_m = 20 kHz, k_f a = 50 kHz", "stated": 140.0,
     "derive": lambda: 2 * (_peak_half_swing(_phase_fm(np.cos(2 * np.pi * 20e3 * _t(0.001, 10e6)), 50e3, 10e6)) + 1) * 20},
    {"name": "3.2 m3-fmpm-bw ask: FM B_c at f_m = 10 kHz", "stated": 120.0,
     "derive": lambda: 2 * (_peak_half_swing(_phase_fm(np.cos(2 * np.pi * 10e3 * _t(0.001, 10e6)), 50e3, 10e6)) + 1) * 10},
    {"name": "3.2 m3-fmpm-bw frames: B_c at beta 4, 1 kHz; FM at 2 kHz; PM at 2 kHz (sum)", "stated": 42.0,
     "derive": lambda: 2 * (4 + 1) * 1 + 2 * (4 * 1 / 2 + 1) * 2 + 2 * (4 + 1) * 2},
    # 3.2 gallery
    {"name": "3.2 m3-real-bessel: two-way radio Carson band, kHz", "stated": 11.0,
     "derive": lambda: 2 * (_peak_half_swing(_phase_fm(np.cos(2 * np.pi * 3000 * _t(0.01)), 2500)) + 1) * 3},
    {"name": "3.2 m3-real-bessel: FM station test tone Carson band, kHz", "stated": 180.0,
     "derive": lambda: 2 * (_peak_half_swing(_phase_fm(np.cos(2 * np.pi * 15e3 * _t(0.002, 10e6)), 75e3, 10e6)) + 1) * 15},
    {"name": "3.2 m3-real-bessel: deviation at the first carrier null with a 1 kHz tone, kHz", "stated": 2.405,
     "derive": lambda: _j0_root(2.0, 3.0) * 1.0},
    # 3.3 m3-carson
    {"name": "3.3 m3-carson ask: B_c for Delta f = 40 kHz, W = 10 kHz, kHz", "stated": 100.0,
     "derive": lambda: 2 * (np.max(np.abs(_finst_dev(_phase_fm(np.cos(2 * np.pi * 10e3 * _t(0.001, 1e7)), 40e3, 1e7), 1e7))) / 1e3 + 10)},
    {"name": "3.3 m3-carson figure: two-tone peak deviation, kHz", "stated": 7.0,
     "derive": lambda: np.max(np.abs(_finst_dev(_two_tone_phi()[0], 1.024e7))) / 1e3, "tol": 1e-3},
    {"name": "3.3 m3-carson figure: two-tone power inside 20 kHz, percent", "stated": 99.8,
     "derive": lambda: 100 * _share_inside(_two_tone_phi()[0], 1.024e7, -10e3, 10e3), "tol": 5e-4},
    # 3.3 m3-wideband
    {"name": "3.3 m3-wideband ask: FM broadcast Carson band over AM band", "stated": 6.0,
     "derive": lambda: 2 * (75 + 15) / (2 * 15)},
    {"name": "3.3 m3-wideband: beta = 5 needs 12 W", "stated": 12.0,
     "derive": lambda: 2 * (5 + 1)},
    # 3.3 m3-ex-dc
    {"name": "3.3 m3-ex-dc ask: W of 6 cos^2(2000 pi t), Hz", "stated": 2000.0,
     "derive": lambda: _top_line(6 * np.cos(2000 * np.pi * _t(0.01)) ** 2, FS)},
    {"name": "3.3 m3-ex-dc: max |m|, V", "stated": 6.0,
     "derive": lambda: np.max(np.abs(_dc_phi()[1]))},
    {"name": "3.3 m3-ex-dc: k_f = beta W / max|m|, Hz/V", "stated": 1000.0,
     "derive": lambda: 3 * _top_line(6 * np.cos(2000 * np.pi * _t(0.01)) ** 2, FS) / np.max(_dc_phi()[1])},
    {"name": "3.3 m3-ex-dc: peak deviation, kHz", "stated": 6.0,
     "derive": lambda: np.max(np.abs(_finst_dev(_dc_phi()[0], 1.024e7))) / 1e3, "tol": 1e-3},
    {"name": "3.3 m3-ex-dc: mean frequency offset, Hz", "stated": 3000.0,
     "derive": lambda: np.mean(_finst_dev(_dc_phi()[0], 1.024e7))},
    {"name": "3.3 m3-ex-dc: phase index of the tone about the ramp", "stated": 1.5,
     "derive": lambda: _peak_half_swing(_dc_phi()[0] - 2 * np.pi * 3000 * _dc_phi()[2]), "tol": 1e-3},
    {"name": "3.3 m3-ex-dc: power of u, W", "stated": 5000.0,
     "derive": lambda: np.mean((100 * np.cos(2 * np.pi * 1e6 * _t(0.001, 1.024e8) + _dc_phi(1.024e8)[0])) ** 2), "tol": 1e-3},
    {"name": "3.3 m3-ex-dc: Carson band 2(beta+1)W, kHz", "stated": 16.0,
     "derive": lambda: 2 * (np.max(np.abs(_finst_dev(_dc_phi()[0], 1.024e7))) + 2000) / 1e3, "tol": 1e-3},
    {"name": "3.3 m3-ex-dc-b: power inside f_c +- 8 kHz, percent", "stated": 99.6,
     "derive": lambda: 100 * _share_inside(_dc_phi()[0], 1.024e7, -8e3, 8e3), "tol": 5e-4},
    {"name": "3.3 m3-ex-dc-b: Carson band of the shifted tone, kHz", "stated": 10.0,
     "derive": lambda: 2 * (_peak_half_swing(_dc_phi()[0] - 2 * np.pi * 3000 * _dc_phi()[2]) + 1) * 2, "tol": 1e-3},
    # 3.3 m3-ex-sq
    {"name": "3.3 m3-ex-sq ask: peak deviation of the square-wave FM, kHz", "stated": 4.0,
     "derive": lambda: np.max(np.abs(_finst_dev(_sq_phi()[0], 1.024e7)[10:-10])) / 1e3, "tol": 1e-3},
    {"name": "3.3 m3-ex-sq: phase rise over half a period, in units of pi", "stated": 4.0,
     "derive": lambda: 2 * _peak_half_swing(_sq_phi()[0]) / np.pi, "tol": 1e-3},
    {"name": "3.3 m3-ex-sq: Carson band with W = 3 kHz, kHz", "stated": 14.0,
     "derive": lambda: 2 * (np.max(np.abs(_finst_dev(_sq_phi()[0], 1.024e7)[10:-10])) + 3000) / 1e3, "tol": 1e-3},
    {"name": "3.3 m3-ex-sq common error: Carson band with W = 1 kHz, kHz", "stated": 10.0,
     "derive": lambda: 2 * (np.max(np.abs(_finst_dev(_sq_phi()[0], 1.024e7)[10:-10])) + 1000) / 1e3, "tol": 1e-3},
    {"name": "3.3 m3-ex-sq-b: power of the line at f_c + 4 kHz", "stated": 0.25,
     "derive": lambda: _env_lines(_sq_phi()[0], 1.024e7)[1][4], "tol": 1e-3},
    {"name": "3.3 m3-ex-sq-b: power of the line at f_c - 4 kHz", "stated": 0.25,
     "derive": lambda: _env_lines(_sq_phi()[0], 1.024e7)[1][-4], "tol": 1e-3},
    {"name": "3.3 m3-ex-sq-b: even lines other than +-4 carry nothing (1 + their total)", "stated": 1.0,
     "derive": lambda: 1 + sum(_env_lines(_sq_phi()[0], 1.024e7)[1][n] for n in (0, 2, 6, 8, -2, -6, -8)), "tol": 1e-6},
    {"name": "3.3 m3-ex-sq-c: power inside +-7 kHz, percent", "stated": 99.4,
     "derive": lambda: 100 * _share_inside(_sq_phi()[0], 1.024e7, -7e3, 7e3), "tol": 5e-4},
    {"name": "3.3 m3-ex-sq-c: |c_1|^2", "stated": 0.0288, "derive": lambda: _sq_c2(1), "tol": 2e-3},
    {"name": "3.3 m3-ex-sq-c: |c_3|^2", "stated": 0.1323, "derive": lambda: _sq_c2(3), "tol": 1e-3},
    {"name": "3.3 m3-ex-sq-c: |c_5|^2", "stated": 0.0801, "derive": lambda: _sq_c2(5), "tol": 1e-3},
    {"name": "3.3 m3-ex-sq-c: |c_7|^2", "stated": 0.0060, "derive": lambda: _sq_c2(7), "tol": 1e-2},
    {"name": "3.3 m3-ex-sq-c: odd lines with |n| <= 7, one side", "stated": 0.2472,
     "derive": lambda: sum(_sq_c2(n) for n in (1, 3, 5, 7)), "tol": 1e-3},
    {"name": "3.3 m3-ex-sq-c: share inside |n| <= 7", "stated": 0.9944,
     "derive": lambda: sum(_sq_c2(n) for n in range(-7, 8)), "tol": 1e-3},
    {"name": "3.3 m3-ex-sq-c check: all odd lines hold one half", "stated": 0.5,
     "derive": lambda: sum(_sq_c2(n) for n in range(-511, 512, 2)), "tol": 1e-3},
    {"name": "3.3 m3-ex-sq-b: c_4 from the integral", "stated": 0.5, "derive": lambda: _sq_c2(4) ** 0.5, "tol": 1e-4},
    # 3.3 gallery
    {"name": "3.3 m3-real-carson: TV sound Carson band, kHz", "stated": 80.0,
     "derive": lambda: 2 * (np.max(np.abs(_finst_dev(_phase_fm(np.cos(2 * np.pi * 15e3 * _t(0.001, 1e7)), 25e3, 1e7), 1e7))) + 15e3) / 1e3, "tol": 1e-3},
    {"name": "3.3 m3-real-carson: analog cellular Carson band, kHz", "stated": 30.0,
     "derive": lambda: 2 * (np.max(np.abs(_finst_dev(_phase_fm(np.cos(2 * np.pi * 3e3 * _t(0.002, 1e7)), 12e3, 1e7), 1e7))) + 3e3) / 1e3, "tol": 1e-3},
    {"name": "3.3 m3-real-carson: land-mobile Carson band, kHz", "stated": 16.0,
     "derive": lambda: 2 * (np.max(np.abs(_finst_dev(_phase_fm(np.cos(2 * np.pi * 3e3 * _t(0.002, 1e7)), 5e3, 1e7), 1e7))) + 3e3) / 1e3, "tol": 1e-3},
    {"name": "3.3 m3-real-carson: radar index 100 MHz over 1 kHz", "stated": 1e5,
     "derive": lambda: 100e6 / 1e3},
    {"name": "3.3 m3-real-carson: radar band 2(Delta f + W), MHz (about 200)", "stated": 200.0,
     "derive": lambda: 2 * (100e6 + 1e3) / 1e6, "tol": 1e-4},
    # 3.4 m3-vco
    {"name": "3.4 m3-vco ask: peak deviation for |m| <= 2 V, kHz (half swing of the exact curve)", "stated": 50.0,
     "derive": lambda: abs(_vco_dev(-2) - _vco_dev(2)) / 2e3, "tol": 2e-3},
    {"name": "3.4 m3-vco caption: exact and line agree within 0.4 kHz at |m| = 2 V", "stated": 0.4,
     "derive": lambda: max(abs(_vco_dev(2) / 1e3 + 50), abs(_vco_dev(-2) / 1e3 - 50)), "tol": 0.1},
    {"name": "3.4 m3-vco: exact deviation at m = 40 V, kHz", "stated": -871.0,
     "derive": lambda: _vco_dev(40) / 1e3, "tol": 1e-3},
    {"name": "3.4 m3-vco: straight line at m = 40 V, kHz", "stated": -1000.0,
     "derive": lambda: -10e6 * 0.5 * 40 / (2 * 100) / 1e3},
    # 3.4 m3-indirect
    {"name": "3.4 m3-indirect ask: n = 80 kHz / 20 Hz", "stated": 4000.0,
     "derive": lambda: 80e3 / 20},
    # 3.4 m3-ex-arm
    {"name": "3.4 m3-ex-arm: n = 75 kHz / 25 Hz", "stated": 3000.0, "derive": lambda: 75e3 / 25},
    {"name": "3.4 m3-ex-arm: carrier after the multiplier, MHz", "stated": 300.0, "derive": lambda: 3000 * 100e3 / 1e6},
    {"name": "3.4 m3-ex-arm: f_LO, MHz", "stated": 204.0, "derive": lambda: 300 - 96},
    {"name": "3.4 m3-ex-arm: mixer sum term, MHz", "stated": 504.0, "derive": lambda: 300 + 204},
    {"name": "3.4 m3-ex-arm-b: beta_1 at 50 Hz", "stated": 0.5,
     "derive": lambda: _peak_half_swing(_phase_fm(np.cos(2 * np.pi * 50 * _t(0.04, 1e5)), 25, 1e5)), "tol": 1e-3},
    {"name": "3.4 m3-ex-arm-b: output beta at 50 Hz", "stated": 1500.0,
     "derive": lambda: 3000 * _peak_half_swing(_phase_fm(np.cos(2 * np.pi * 50 * _t(0.04, 1e5)), 25, 1e5)), "tol": 1e-3},
    {"name": "3.4 m3-ex-arm-b: output beta at 15 kHz", "stated": 5.0,
     "derive": lambda: _peak_half_swing(_phase_fm(np.cos(2 * np.pi * 15e3 * _t(0.001, 1e7)), 75e3, 1e7)), "tol": 1e-3},
    {"name": "3.4 m3-ex-arm-b: Carson band of the output, kHz", "stated": 180.0, "derive": lambda: 2 * (75 + 15)},
    # 3.4 m3-ex-dbl
    {"name": "3.4 m3-ex-dbl: DC term of y, V", "stated": 16.0, "derive": lambda: _dbl_lines()[0](0)},
    {"name": "3.4 m3-ex-dbl: line at 3.000 MHz, V", "stated": 4.16, "derive": lambda: _dbl_lines()[0](3.000e6), "tol": 2e-3},
    {"name": "3.4 m3-ex-dbl: line at 3.005 MHz, V", "stated": 5.42, "derive": lambda: _dbl_lines()[0](3.005e6), "tol": 2e-3},
    {"name": "3.4 m3-ex-dbl: line at 3.010 MHz, V", "stated": 7.78, "derive": lambda: _dbl_lines()[0](3.010e6), "tol": 2e-3},
    {"name": "3.4 m3-ex-dbl: line at 3.015 MHz, V", "stated": 4.95, "derive": lambda: _dbl_lines()[0](3.015e6), "tol": 2e-3},
    {"name": "3.4 m3-ex-dbl: line at 3.020 MHz, V", "stated": 2.11, "derive": lambda: _dbl_lines()[0](3.020e6), "tol": 3e-3},
    {"name": "3.4 m3-ex-dbl ask: index of y = phase half-swing about the doubled carrier", "stated": 3.0,
     "derive": lambda: 2 * _peak_half_swing(1.5 * np.sin(2 * np.pi * 5000 * _t(0.001))), "tol": 1e-6},
    {"name": "3.4 m3-ex-dbl-b: z(t) amplitude, V", "stated": 7.78, "derive": lambda: _dbl_z().max(), "tol": 2e-3},
    {"name": "3.4 m3-ex-dbl-b: z(t) power, W", "stated": 30.2, "derive": lambda: np.mean(_dbl_z() ** 2), "tol": 2e-3},
    {"name": "3.4 m3-ex-dbl-b: FM part of y power, W", "stated": 128.0,
     "derive": lambda: np.mean((16 * np.cos(2 * np.pi * 3e6 * _t(0.001, 8.192e7) + 3 * np.sin(2 * np.pi * 5000 * _t(0.001, 8.192e7)))) ** 2), "tol": 1e-4},
    {"name": "3.4 m3-ex-dbl-b: J_2(3)^2", "stated": 0.2363, "derive": lambda: (_dbl_lines()[0](3.010e6) / 16) ** 2, "tol": 1e-3},
    {"name": "3.4 m3-ex-dbl-b: Carson band of y, kHz", "stated": 40.0, "derive": lambda: 2 * (3 + 1) * 5},
    # 3.4 m3-disc
    {"name": "3.4 m3-disc ask: largest over smallest envelope", "stated": 5 / 3,
     "derive": lambda: _envelope_fi(100e3, 25e3, 1e3).max() / _envelope_fi(100e3, 25e3, 1e3).min(), "tol": 1e-3},
    # 3.4 m3-balanced
    {"name": "3.4 m3-balanced: 5 % linear region half-width, units of b", "stated": 1.35,
     "derive": lambda: _balanced_linear_edge(), "tol": 5e-3},
    {"name": "3.4 m3-balanced ask: output at f_c (1 + value)", "stated": 1.0,
     "derive": lambda: 1 + _lor(0, 1.5) - _lor(0, -1.5)},
    # 3.4 m3-pll
    {"name": "3.4 m3-pll ask: control voltage for 25 kHz with k_v = 10 kHz/V, V", "stated": 2.5, "derive": lambda: 25 / 10},
    {"name": "3.4 m3-pll-b ask: K = k_v g, kHz", "stated": 20.0, "derive": lambda: 10 * 2},
    {"name": "3.4 m3-pll-c ask: v = (k_f/k_v) m, gain", "stated": 3.0, "derive": lambda: 30 / 10},
    {"name": "3.4 m3-pll-c figure: gain at K = 20 kHz, f_m = 1 kHz", "stated": 1.00,
     "derive": lambda: _first_order_gain(1, 20)[0], "tol": 5e-3},
    {"name": "3.4 m3-pll-c figure: gain at K = W", "stated": 0.71, "derive": lambda: _first_order_gain(1, 1)[0], "tol": 5e-3},
    {"name": "3.4 m3-pll-c figure: lag at K = W, degrees", "stated": 45.0, "derive": lambda: _first_order_gain(1, 1)[1]},
    # 3.4 gallery
    {"name": "3.4 m3-real-mod: varactor tuning at 0 V, MHz", "stated": 25.2,
     "derive": lambda: 1 / (2 * np.pi * np.sqrt(1e-6 * 40e-12)) / 1e6, "tol": 2e-3},
    {"name": "3.4 m3-real-mod: varactor tuning at 8 V, MHz", "stated": 47.2,
     "derive": lambda: 1 / (2 * np.pi * np.sqrt(1e-6 * 40e-12 / np.sqrt(1 + 8 / 0.7))) / 1e6, "tol": 2e-3},
    {"name": "3.4 m3-real-mod: S-curve linear half-width, MHz", "stated": 0.135,
     "derive": lambda: 0.1 * _balanced_linear_edge(), "tol": 5e-3},
    {"name": "3.4 m3-real-mod: PLL phase error peak at K = 500 kHz, rad", "stated": 0.15,
     "derive": lambda: _pll_first_order(75e3, 500e3, fs=2e7, T=2e-3)[0], "tol": 5e-3},
    {"name": "3.4 m3-real-mod: third harmonic of a +-1 square wave, 4/(3 pi)", "stated": 4 / (3 * np.pi),
     "derive": lambda: 2 * np.abs(np.fft.fft(np.where(np.arange(1000) < 500, 1.0, -1.0))[3]) / 1000, "tol": 1e-3},
    # 3.1 gallery
    {"name": "3.1 m3-real-angle: vibrato index 6/5.5", "stated": 1.09,
     "derive": lambda: _peak_half_swing(_phase_fm(6 * np.sin(2 * np.pi * 5.5 * _t(2.0, 10e3)), 1, 10e3))},
    {"name": "3.1 m3-real-angle: 75 kHz over 98.4 MHz, percent", "stated": 0.076,
     "derive": lambda: 100 * 75e3 / 98.4e6, "tol": 0.01},
    # 3.5 m3-fmband
    {"name": "3.5 m3-fmband: channels from 88 to 108 MHz at 200 kHz", "stated": 100, "derive": lambda: round((108e6 - 88e6) / 200e3)},
    {"name": "3.5 m3-fmband: beta = 75/15", "stated": 5.0, "derive": lambda: 75 / 15},
    {"name": "3.5 m3-fmband: Carson band, kHz", "stated": 180.0, "derive": lambda: 2 * (75 + 15)},
    {"name": "3.5 m3-fmband ask: guard per side, kHz", "stated": 10.0, "derive": lambda: (200 - 180) / 2},
    # 3.5 m3-fmrx and m3-ex-fmrx
    {"name": "3.5 m3-fmrx: 2 f_IF, MHz", "stated": 21.4, "derive": lambda: 2 * 10.7, "tol": 1e-9},
    {"name": "3.5 m3-fmrx ask: 2 f_IF exceeds the band width (20 MHz)", "stated": 1.0, "derive": lambda: float(2 * 10.7 > 108 - 88)},
    {"name": "3.5 m3-ex-fmrx: f_LO, MHz", "stated": 108.8, "derive": lambda: 98.1 + 10.7, "tol": 1e-9},
    {"name": "3.5 m3-ex-fmrx: image, MHz", "stated": 119.5, "derive": lambda: 98.1 + 2 * 10.7, "tol": 1e-9},
    {"name": "3.5 m3-ex-fmrx: image mixes to f_IF (difference line of the product, MHz)", "stated": 10.7,
     "derive": lambda: _mix_diff(119.5e6, 108.8e6) / 1e6, "tol": 1e-6},
    {"name": "3.5 m3-ex-fmrx: common error f_c - f_IF, MHz", "stated": 87.4, "derive": lambda: 98.1 - 10.7, "tol": 1e-9},
    # 3.5 m3-limiter
    {"name": "3.5 m3-limiter: fundamental after hard limiting (4/pi)", "stated": 1.27, "derive": lambda: _limiter_fund()[0], "tol": 5e-3},
    {"name": "3.5 m3-limiter: input envelope max/min (1.4/0.6)", "stated": 1.4 / 0.6, "derive": lambda: _limiter_fund()[1], "tol": 1e-3},
    # 3.5 m3-stereo and m3-stereo-rx
    {"name": "3.5 m3-stereo: lowest edge of the D band, kHz", "stated": 23.0, "derive": lambda: 38 - 15},
    {"name": "3.5 m3-stereo: highest edge of the D band, kHz", "stated": 53.0, "derive": lambda: 38 + 15},
    {"name": "3.5 m3-stereo-rx: pilot squared gives a 38 kHz line", "stated": 0.5,
     "derive": lambda: _line(np.cos(2 * np.pi * 19e3 * _t(1e-3, 1.024e6)) ** 2, 1.024e6, 38e3), "tol": 1e-6},
    {"name": "3.5 m3-stereo-rx: product term of 2 D cos^2 lies at 76 kHz (amplitude 1 for D = 1)", "stated": 1.0,
     "derive": lambda: _line(2 * np.cos(2 * np.pi * 38e3 * _t(1e-3, 1.024e6)) ** 2, 1.024e6, 76e3), "tol": 1e-6},
    {"name": "3.5 m3-stereo-rx ask: R for S = 1.2, D = -0.4", "stated": 0.8, "derive": lambda: (1.2 - (-0.4)) / 2, "tol": 1e-9},
    # 3.5 m3-ex-stereo (1/2)
    {"name": "3.5 m3-ex-stereo: line at 2 kHz", "stated": 1.0, "derive": lambda: _line(_stereo_x()[1], 1.024e6, 2e3), "tol": 1e-6},
    {"name": "3.5 m3-ex-stereo: line at 5 kHz", "stated": 1.0, "derive": lambda: _line(_stereo_x()[1], 1.024e6, 5e3), "tol": 1e-6},
    {"name": "3.5 m3-ex-stereo: pilot line at 19 kHz", "stated": 0.2, "derive": lambda: _line(_stereo_x()[1], 1.024e6, 19e3), "tol": 1e-6},
    {"name": "3.5 m3-ex-stereo: line at 36 kHz", "stated": 0.5, "derive": lambda: _line(_stereo_x()[1], 1.024e6, 36e3), "tol": 1e-6},
    {"name": "3.5 m3-ex-stereo: line at 40 kHz", "stated": 0.5, "derive": lambda: _line(_stereo_x()[1], 1.024e6, 40e3), "tol": 1e-6},
    {"name": "3.5 m3-ex-stereo: signed line at 33 kHz (relative to 36 kHz)", "stated": -0.5,
     "derive": lambda: _signed_line(_stereo_x()[1], 1.024e6, 33e3, 36e3), "tol": 1e-6},
    {"name": "3.5 m3-ex-stereo: signed line at 43 kHz (relative to 40 kHz)", "stated": -0.5,
     "derive": lambda: _signed_line(_stereo_x()[1], 1.024e6, 43e3, 40e3), "tol": 1e-6},
    {"name": "3.5 m3-ex-stereo: highest line W, kHz", "stated": 43.0, "derive": lambda: _bandwidth(_stereo_x()[1], 1.024e6, 1e-3) / 1e3, "tol": 1e-6},
    # 3.5 m3-ex-stereo-b (2/2): the decoder recovers each channel
    {"name": "3.5 m3-ex-stereo-b: 1 + mono max output error vs mL + mR", "stated": 1.0,
     "derive": lambda: 1 + float(np.max(np.abs(_stereo_decode(_stereo_x()[1], 1.024e6)[0] - (_stereo_x()[2] + _stereo_x()[3])))), "tol": 1e-6},
    {"name": "3.5 m3-ex-stereo-b: 1 + L max output error vs mL", "stated": 1.0,
     "derive": lambda: 1 + float(np.max(np.abs(_stereo_decode(_stereo_x()[1], 1.024e6)[2] - _stereo_x()[2]))), "tol": 1e-6},
    {"name": "3.5 m3-ex-stereo-b: 1 + R max output error vs mR", "stated": 1.0,
     "derive": lambda: 1 + float(np.max(np.abs(_stereo_decode(_stereo_x()[1], 1.024e6)[3] - _stereo_x()[3]))), "tol": 1e-6},
    # 3.5 gallery
    {"name": "3.5 m3-real-fm: RDS carrier 3 x 19 kHz", "stated": 57.0, "derive": lambda: 3 * 19.0},
    {"name": "3.5 m3-real-fm: pre-emphasis lift at 15 kHz, 50 us, dB", "stated": 13.7,
     "derive": lambda: 20 * np.log10(np.hypot(1, 2 * np.pi * 15e3 * 50e-6)), "tol": 5e-3},
    {"name": "3.5 m3-real-fm: pre-emphasis lift at 15 kHz, 75 us, dB", "stated": 17.1,
     "derive": lambda: 20 * np.log10(np.hypot(1, 2 * np.pi * 15e3 * 75e-6)), "tol": 5e-3},
    {"name": "3.5 m3-real-fm: tanh(10 x 0.2), within 4 % of the limit", "stated": 0.964, "derive": lambda: np.tanh(2.0), "tol": 1e-3},
    # 3.6 m3-chain figure: one tone, f_m = 5 kHz
    {"name": "3.6 m3-chain: AM sideband for a = 0.5", "stated": 0.25,
     "derive": lambda: _line((1 + 0.5 * np.cos(2 * np.pi * 5e3 * _t(1e-3))) * np.cos(2 * np.pi * 100e3 * _t(1e-3)), FS, 105e3), "tol": 1e-6},
    {"name": "3.6 m3-chain: Carson band at beta = 5, f_m = 5 kHz, kHz", "stated": 60.0, "derive": lambda: 2 * (5 + 1) * 5},
    {"name": "3.6 m3-chain: FM at beta = 0.2 keeps 2W (last line above 1 % of A_c, offset from f_c), kHz", "stated": 5.0,
     "derive": lambda: _bandwidth(_fm_tone(1, 0.2, 100e3, 5e3, 1e-3, FS), FS, 0.005) / 1e3 - 100, "tol": 1e-6},
    {"name": "3.6 m3-chain ask: envelope max/min after limiter and bandpass, +-30 % gain", "stated": 1.0,
     "derive": lambda: _limited_env_ratio(), "tol": 2e-2},
    # 3.6 m3-quick
    {"name": "3.6 m3-qc0: beta = k_f a / f_m", "stated": 4.0,
     "derive": lambda: _peak_half_swing(_phase_fm(np.cos(2 * np.pi * 1000 * _t(2e-3)), 4000))},
    {"name": "3.6 m3-qc1: Carson band, kHz", "stated": 80.0, "derive": lambda: 2 * (3 + 1) * 10},
    {"name": "3.6 m3-qc2: first zero of J_0", "stated": 2.405, "derive": lambda: _j0_root(2.0, 3.0), "tol": 1e-3},
    {"name": "3.6 m3-qc3: deviation after a x8 multiplier, kHz", "stated": 16.0,
     "derive": lambda: np.max(_finst_dev(8 * _phase_fm(2.0 * np.cos(2 * np.pi * 100 * _t(2e-2)), 1000))) / 1e3, "tol": 2e-3},
    {"name": "3.6 m3-qc4: FM power for A_c = 10, beta = 5, W", "stated": 50.0,
     "derive": lambda: np.mean(_fm_tone(10, 5, 100e3, 1e3, 1e-2, FS) ** 2), "tol": 1e-4},
    {"name": "3.6 m3-qc5: image of 90.1 MHz with f_IF = 10.7 MHz, MHz", "stated": 111.5, "derive": lambda: 90.1 + 2 * 10.7, "tol": 1e-9},
]
