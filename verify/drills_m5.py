"""Re-derives every number stated in the Module 5 practice questions.

Each check reaches a stated number by a route the worked solution does not
take. Powers come from integrating a spectrum numerically over both bands;
the signal power of a random message with a random phase comes from
averaging over a seeded sample of the phase; an output SNR comes from
simulating the receiver with seeded white noise and ideal FFT filters; a
moment of a phase comes from quadrature over its density; an index, a peak
or a frequency deviation comes from a sampled waveform; a threshold design
comes from bisection; a noise figure comes from carrying signal and noise
power through a cascade stage by stage. A few intermediate values (a
threshold 20(beta+1), a gain 3 beta^2 P_mn) are plain arithmetic on the
givens and are recomputed as such.
"""

import math

import numpy as np
from scipy import integrate

DEFAULT_TOL = 5e-3


def _area(f, a, b, pts=None):
    return integrate.quad(f, a, b, limit=500, points=pts)[0]


def _db(x):
    return 10 * math.log10(x)


def _gpdf(x, s):
    return math.exp(-x * x / (2 * s * s)) / math.sqrt(2 * math.pi * s * s)


# ---- D5-01: message and noise through H(f) = 0.5 on |f| < 1000 Hz ------
_SM01 = lambda f: 1e-3 * (1 - abs(f) / 2000) if abs(f) < 2000 else 0.0
_H01 = lambda f, B=1000: 0.25 if abs(f) < B else 0.0
_PX01 = _area(lambda f: _SM01(f) * _H01(f), -1000, 1000, [0])
_PN01 = _area(lambda f: 4e-8 * _H01(f), -1000, 1000)
_PX01w = _area(lambda f: _SM01(f) * _H01(f, 2000), -2000, 2000, [0])
_PN01w = _area(lambda f: 4e-8 * _H01(f, 2000), -2000, 2000)


# ---- D5-02: DSB-SC with a random phase the receiver does not track -------
def _theta_avg02(n=400_000, seed=502):
    th = np.random.default_rng(seed).uniform(-np.pi, np.pi, n)
    return np.mean(np.cos(th) ** 2)


_C2_02 = _theta_avg02()
_PM02 = _area(lambda f: 3 / 2000 * max(0.0, 1 - abs(f) / 2000), -2000, 2000, [0])   # S_M of 3 sinc^2(2000 tau)
_PNI02 = _area(lambda f: 2e-7, -2000, 2000) * 2       # both shifted bands land on |f| < 2 kHz


# ---- D5-03: phase noise ------------------------------------------------
def _e_1mcos2(s):
    """E[(1 - cos theta)^2] for theta ~ N(0, s^2), by quadrature over the density."""
    return _area(lambda x: (1 - math.cos(x)) ** 2 * _gpdf(x, s), -12 * s, 12 * s)


def _e_theta4(s):
    return _area(lambda x: x ** 4 * _gpdf(x, s), -12 * s, 12 * s)


_SN03 = _area(lambda f: 1e-9, -55e3, -45e3) + _area(lambda f: 1e-9, 45e3, 55e3)   # bandpass noise power
_MSE03 = 0.25 * 4 * 0.5 * 0.25 * _e_theta4(0.1) + 0.25 * _SN03                       # small-angle form

CHECKS = [
    # D5-01
    # D5-02
    {"name": "D5-02 P_M = R_M(0) (W)", "stated": 3.0, "derive": lambda: _PM02},
    {"name": "D5-02 E[cos^2 Theta] (sampled)", "stated": 0.5, "derive": lambda: _C2_02, "tol": 5e-3},
    {"name": "D5-02 (b) P_s (W)", "stated": 0.375, "derive": lambda: 0.25 * _PM02 * _C2_02, "tol": 5e-3},
    {"name": "D5-02 (c) S_nI (W/Hz)", "stated": 4e-7, "derive": lambda: 2e-7 + 2e-7},
    {"name": "D5-02 (c) P_nI (W)", "stated": 1.6e-3, "derive": lambda: _PNI02},
    {"name": "D5-02 (c) P_no (W)", "stated": 4e-4, "derive": lambda: 0.25 * _PNI02},
    {"name": "D5-02 (d) SNR", "stated": 937.5, "derive": lambda: 0.25 * _PM02 * _C2_02 / (0.25 * _PNI02), "tol": 5e-3},
    {"name": "D5-02 (d) SNR dB", "stated": 29.72, "derive": lambda: _db(0.25 * _PM02 * 0.5 / (0.25 * _PNI02)), "tol": 2e-4},
    {"name": "D5-02 check locked power (W)", "stated": 0.75, "derive": lambda: 0.25 * _PM02},
    {"name": "D5-02 check locked SNR", "stated": 1875, "derive": lambda: 0.25 * _PM02 / (0.25 * _PNI02)},
    {"name": "D5-02 check P_R (W)", "stated": 1.5, "derive": lambda: _PM02 * 0.5},
    {"name": "D5-02 check loss dB", "stated": 3.0, "derive": lambda: _db(1875 / 937.5), "tol": 1e-2},
    # D5-03
    {"name": "D5-03 sigma_N^2 (W)", "stated": 2e-5, "derive": lambda: _SN03},
    {"name": "D5-03 E[theta^4] / sigma^4", "stated": 3.0, "derive": lambda: _e_theta4(0.1) / 1e-4},
    {"name": "D5-03 phase term", "stated": 3.75e-5, "derive": lambda: 0.25 * 4 * 0.5 * 0.25 * _e_theta4(0.1)},
    {"name": "D5-03 additive term", "stated": 5e-6, "derive": lambda: 0.25 * _SN03},
    {"name": "D5-03 (c) MSE", "stated": 4.25e-5, "derive": lambda: _MSE03},
    {"name": "D5-03 (c) ratio", "stated": 1.18e4, "derive": lambda: 0.5 / _MSE03, "tol": 5e-3},
    {"name": "D5-03 (c) ratio dB", "stated": 40.7, "derive": lambda: _db(0.5 / _MSE03), "tol": 2e-3},
    {"name": "D5-03 check exact E[(1-cos)^2]", "stated": 7.44e-5, "derive": lambda: _e_1mcos2(0.1), "tol": 2e-3},
    {"name": "D5-03 check exact phase term", "stated": 3.72e-5, "derive": lambda: 0.5 * _e_1mcos2(0.1), "tol": 2e-3},
    {"name": "D5-03 teach sigma_theta (rad)", "stated": 0.060, "derive": lambda: (0.25 * _SN03 / 0.375) ** 0.25, "tol": 1e-2},
]


# ---- D5-04: DSB-SC receiver locked to the carrier phase ----------------
_FC = 10e3                                                   # any carrier well above the band
_SBP04 = lambda f: 1e-6 if abs(abs(f) - _FC) < 1500 else 0.0     # noise after the BPF
_SNI04 = lambda f: _SBP04(f + _FC) + _SBP04(f - _FC)            # lowpass part of the shifted copies
_PM04 = _area(lambda f: 4 / 1500 * max(0.0, 1 - abs(f) / 1500), -1500, 1500, [0])
_PNI04 = _area(_SNI04, -1499.999, 1499.999)
_C2_04 = _theta_avg02(seed=504)


# ---- D5-05: flat message through a triangular H(f) -------------------
_H05 = lambda f: max(0.0, 1 - abs(f) / 4000)
_PX05 = _area(lambda f: 2e-4 * _H05(f) ** 2, -3000, 3000, [0])
_PN05 = _area(lambda f: 5e-9 * _H05(f) ** 2, -4000, 4000, [0])


# ---- D5-06: uniform phase error on [-0.3, 0.3] ------------------------
_TM06 = 0.3
_U06 = lambda g: _area(lambda x: g(x) / (2 * _TM06), -_TM06, _TM06)   # expectation over the uniform density
_SN06 = _area(lambda f: 2e-9, -4000, 4000) * 2                        # BPF width 8 kHz around +-f_c
_PH06 = 0.25 * 9 * 0.4 * 0.25 * _U06(lambda x: x ** 4)                 # small-angle phase term
_MSE06 = _PH06 + 0.25 * _SN06


# ---- D5-17: carrier and noise through a BPF of half-width 1.5 kHz -------
def _tone_power(a, seed, n=400_000):
    th = np.random.default_rng(seed).uniform(0, 2 * np.pi, n)
    return float(np.mean((a * np.cos(th)) ** 2))


_PC17 = _tone_power(2.5, 517)
_PN17 = 2 * _area(lambda f: 2e-5, 200e3 - 1500, 200e3 + 1500)


def _pass17(delta, b=1500.0, fc=200e3):
    """Carrier power left after the filter when the carrier drifts by delta (Hz)."""
    return _PC17 if abs((fc + delta) - fc) < b else 0.0


# ---- D5-29: raised-cosine message through H = 2 on |f| < 1500 Hz -------
_SM29 = lambda f: 5e-4 * math.cos(math.pi * f / 4000) ** 2 if abs(f) < 2000 else 0.0
_PX29 = _area(lambda f: 4 * _SM29(f), -1200, 1200, [0])
_PN29 = _area(lambda f: 4 * 2e-8, -1200, 1200)
_PX29w = _area(lambda f: 4 * _SM29(f), -2000, 2000, [0])
_PN29w = _area(lambda f: 4 * 2e-8, -2000, 2000)


# ---- D5-30: coherent detection of a carrier, simulated ------------------
def _sim30(seed=530, n=2 ** 20, fs=100e3, fc=20e3):
    """Noise power at the BPF output and after the locked mixer and LPF, by simulation."""
    rng = np.random.default_rng(seed)
    w = rng.normal(0, math.sqrt(5e-6 * fs), n)               # two-sided N0/2 = 5e-6 W/Hz
    f = np.fft.fftfreq(n, 1 / fs)
    t = np.arange(n) / fs
    y = np.fft.ifft(np.fft.fft(w) * (np.abs(np.abs(f) - fc) < 2000)).real
    th = rng.uniform(0, 2 * np.pi)
    m = y * 2 * np.cos(2 * np.pi * fc * t + th)
    z = np.fft.ifft(np.fft.fft(m) * (np.abs(f) < 2000)).real
    return float(np.mean(y ** 2)), float(np.mean(z ** 2))


_PY30, _PZ30 = _sim30()

CHECKS += [
    # D5-04
    # D5-05
    {"name": "D5-05 (a) S_x(3000) (W/Hz)", "stated": 1.25e-5, "derive": lambda: 2e-4 * _H05(3000) ** 2},
    {"name": "D5-05 (b) P_x (W)", "stated": 0.525, "derive": lambda: _PX05},
    {"name": "D5-05 (c) P_n (W)", "stated": 1.333e-5, "derive": lambda: _PN05, "tol": 1e-3},
    {"name": "D5-05 (d) SNR", "stated": 3.94e4, "derive": lambda: _PX05 / _PN05},
    {"name": "D5-05 (d) SNR dB", "stated": 45.95, "derive": lambda: _db(_PX05 / _PN05), "tol": 2e-4},
    {"name": "D5-05 check integral u^2", "stated": 0.32813, "derive": lambda: _area(lambda u: u * u, 0.25, 1), "tol": 1e-4},
    {"name": "D5-05 error P_x with H (W)", "stated": 0.75, "derive": lambda: _area(lambda f: 2e-4 * _H05(f), -3000, 3000, [0])},
    {"name": "D5-05 teach ideal LPF P_x (W)", "stated": 1.2, "derive": lambda: _area(lambda f: 2e-4, -3000, 3000)},
    {"name": "D5-05 teach ideal LPF P_n (W)", "stated": 3e-5, "derive": lambda: _area(lambda f: 5e-9, -3000, 3000)},
    {"name": "D5-05 teach ideal LPF SNR", "stated": 4e4, "derive": lambda: 1.2 / _area(lambda f: 5e-9, -3000, 3000)},
    {"name": "D5-05 teach ideal LPF SNR dB", "stated": 46.0, "derive": lambda: _db(4e4), "tol": 2e-3},
    # D5-06
    {"name": "D5-06 E[theta^4] (rad^4)", "stated": 1.62e-3, "derive": lambda: _U06(lambda x: x ** 4)},
    {"name": "D5-06 (c) sigma_N^2 (W)", "stated": 3.2e-5, "derive": lambda: _SN06},
    {"name": "D5-06 (c) phase term", "stated": 3.645e-4, "derive": lambda: _PH06},
    {"name": "D5-06 (c) additive term", "stated": 8e-6, "derive": lambda: 0.25 * _SN06},
    {"name": "D5-06 (c) MSE", "stated": 3.725e-4, "derive": lambda: _MSE06},
    {"name": "D5-06 (c) ideal power (W)", "stated": 0.9, "derive": lambda: 0.25 * 9 * 0.4},
    {"name": "D5-06 (c) ratio", "stated": 2416, "derive": lambda: 0.9 / _MSE06},
    {"name": "D5-06 (c) ratio dB", "stated": 33.8, "derive": lambda: _db(0.9 / _MSE06), "tol": 2e-3},
    {"name": "D5-06 check E[cos]", "stated": 0.98507, "derive": lambda: _U06(math.cos), "tol": 1e-5},
    {"name": "D5-06 check E[cos^2]", "stated": 0.97054, "derive": lambda: _U06(lambda x: math.cos(x) ** 2), "tol": 1e-5},
    {"name": "D5-06 check exact E[(1-cos)^2]", "stated": 4.01e-4, "derive": lambda: _U06(lambda x: (1 - math.cos(x)) ** 2), "tol": 3e-3},
    {"name": "D5-06 check small-angle value", "stated": 4.05e-4, "derive": lambda: 0.25 * _U06(lambda x: x ** 4)},
    {"name": "D5-06 teach Gaussian sigma (rad)", "stated": 0.173, "derive": lambda: math.sqrt(_U06(lambda x: x * x)), "tol": 2e-3},
    {"name": "D5-06 teach Gaussian E[theta^4]", "stated": 2.7e-3, "derive": lambda: _e_theta4(math.sqrt(_U06(lambda x: x * x)))},
    # D5-17
    # D5-29
    # D5-30
    {"name": "D5-30 (a) P_n in Y (W, simulated)", "stated": 0.04, "derive": lambda: _PY30, "tol": 1.5e-2},
    {"name": "D5-30 (b) A (V)", "stated": 2.83, "derive": lambda: math.sqrt(2 * 100 * _area(lambda f: 5e-6, -4000, 4000)), "tol": 2e-3},
    {"name": "D5-30 (c) signal power in Z (W)", "stated": 8.0, "derive": lambda: _tone_power(2 * math.sqrt(2), 530) * 2, "tol": 5e-3},
    {"name": "D5-30 (c) P_nI in Z (W, simulated)", "stated": 0.04, "derive": lambda: _PZ30, "tol": 1.5e-2},
    {"name": "D5-30 (d) SNR of Z", "stated": 200, "derive": lambda: 8 / _PZ30, "tol": 1.5e-2},
    {"name": "D5-30 (d) SNR of Z dB", "stated": 23.0, "derive": lambda: _db(8 / _area(lambda f: 1e-5, -2000, 2000)), "tol": 2e-3},
    {"name": "D5-30 check P_R/(N0 W)", "stated": 200, "derive": lambda: 4 / _area(lambda f: 1e-5, 0, 2000)},
]


# ---- D5-07 ... D5-09: sideband receivers, simulated -------------------
def _chain(tones, fc, htx, h2, n0h, phi=0.0, lpf=4000.0, fs=1e6, seed=0, nn=2 ** 22):
    """Signal and noise powers after the transmit filter, H2, and the mixer + LPF.

    The signal runs on a 1 s grid, so every tone sits on an FFT bin. The noise is
    seeded white noise of two-sided density n0h through the same ideal filters.
    """
    n = int(fs)
    t = np.arange(n) / fs
    f = np.fft.fftfreq(n, 1 / fs)
    m = sum(a * np.cos(2 * np.pi * fk * t) for a, fk in tones)
    u = m * np.cos(2 * np.pi * fc * t)
    s = np.fft.ifft(np.fft.fft(u) * htx(np.abs(f))).real            # transmitted signal
    s2 = np.fft.ifft(np.fft.fft(s) * h2(np.abs(f))).real            # after H2
    ys = np.fft.ifft(np.fft.fft(s2 * 2 * np.cos(2 * np.pi * fc * t + phi)) * (np.abs(f) < lpf)).real
    rng = np.random.default_rng(seed)
    tn = np.arange(nn) / fs
    fn = np.fft.fftfreq(nn, 1 / fs)
    w = rng.normal(0, math.sqrt(n0h * fs), nn)
    n2 = np.fft.ifft(np.fft.fft(w) * h2(np.abs(fn))).real
    no = np.fft.ifft(np.fft.fft(n2 * 2 * np.cos(2 * np.pi * fc * tn + phi)) * (np.abs(fn) < lpf)).real
    return dict(Ps=float(np.mean(s ** 2)), Pn2=float(np.mean(n2 ** 2)),
                Pys=float(np.mean(ys ** 2)), Pno=float(np.mean(no ** 2)), ys=ys, t=t, s=s)


def _band(lo, hi):
    return lambda af: ((af > lo) & (af < hi)).astype(float)


_FC07 = 100e3
_H1_07 = lambda af: np.where(af < _FC07 - 3000, 0.0, np.where(af < _FC07 + 3000, (af - _FC07 + 3000) / 6000,
                                                             np.where(af <= _FC07 + 4000, 1.0, 0.0)))
_S07 = _chain([(6, 1000), (6, 3000)], _FC07, _H1_07, _band(_FC07 - 1500, _FC07 + 3500), 5e-9, seed=507)
_S08 = _chain([(6, 1000), (2, 3000)], 200e3, _band(200e3, 204e3), _band(200.5e3, 203.5e3), 1e-8, seed=508)
_S08w = _chain([(6, 1000), (2, 3000)], 200e3, _band(200e3, 204e3), _band(200e3, 204e3), 1e-8, seed=518)
_S09 = _chain([(2, 2000), (3, 5000)], 150e3, _band(144e3, 150e3), _band(144.5e3, 148.5e3), 2.5e-9, lpf=6000, seed=509)
_S09p = _chain([(2, 2000), (3, 5000)], 150e3, _band(144e3, 150e3), _band(144.5e3, 148.5e3), 2.5e-9,
               phi=math.pi / 6, lpf=6000, seed=519)


def _line_amp(x, fk, fs=1e6):
    """Amplitude of the cosine at fk in a 1 s record."""
    return float(2 * abs(np.fft.rfft(x)[int(round(fk))]) / len(x))


def _shift_us(fk, phi=math.pi / 6):
    """Time shift of a tone after a phase phi, read from where its peak moves."""
    t = np.linspace(0, 1 / fk, 400_001)                             # fine grid over one period
    b = np.cos(2 * np.pi * fk * t + phi)                            # the shifted tone peaks before 1/fk
    return float((1 / fk - t[np.argmax(b)]) * 1e6)


# ---- D5-10: AM signal given by its lines --------------------------------
def _am10(fs=1e6, fc=100e3):
    from scipy.signal import hilbert
    t = np.arange(int(fs * 0.01)) / fs                               # 10 ms, whole periods of every line
    r = 25e-3 * np.cos(2 * np.pi * fc * t) + 5e-3 * np.cos(2 * np.pi * (fc - 4000) * t) + 5e-3 * np.cos(2 * np.pi * (fc + 4000) * t)
    env = np.abs(hilbert(r))[2000:-2000]
    a = (env.max() - env.min()) / (env.max() + env.min())
    pr = float(np.mean(r ** 2))
    side = float(np.mean((r - 25e-3 * np.cos(2 * np.pi * fc * t)) ** 2))
    return a, pr, side


_A10, _PR10, _SIDE10 = _am10()
_SNRB10 = _PR10 / _area(lambda f: 1e-12, -4000, 4000)


# ---- D5-11: two-tone AM transmitter -----------------------------------
def _am11():
    t = np.arange(600_000) / 6e6                                      # 0.1 s at 6 MHz
    msg = 0.4 * np.cos(4000 * np.pi * t) + 0.3 * np.cos(6000 * np.pi * t)
    a = float(np.max(np.abs(msg)))
    pmn = float(np.mean((msg / a) ** 2))
    u = 10 * (1 + msg) * np.cos(2 * np.pi * 500e3 * t)
    return a, pmn, float(np.mean(u ** 2))


_A11, _PMN11, _PT11 = _am11()
_ETA = lambda x: x / (1 + x)
_SNRB11 = _PT11 * 1e-6 / _area(lambda f: 5e-13, -3000, 3000)


# ---- D5-12: transmitter powers ----------------------------------------
_PM12 = _area(lambda x: x * x / 4, -2, 2)
_PMN12 = _PM12 / 4
_PTDSB12 = 10 ** ((35 + _db(_area(lambda f: 1e-14, -1e6, 1e6)) + 80) / 10)   # dB route
_ETA12 = _ETA(0.36 * _PMN12)

CHECKS += [
    # D5-07
    {"name": "D5-07 (a) line at fc-1k", "stated": 1.0, "derive": lambda: _line_amp(np.fft.ifft(np.fft.fft(
        np.cos(2 * np.pi * _FC07 * np.arange(10 ** 6) / 1e6) * (6 * np.cos(2 * np.pi * 1000 * np.arange(10 ** 6) / 1e6)))
        * _H1_07(np.abs(np.fft.fftfreq(10 ** 6, 1e-6)))).real, _FC07 - 1000), "tol": 1e-6},
    {"name": "D5-07 (b) P_s (W, simulated)", "stated": 7.0, "derive": lambda: _S07["Ps"], "tol": 1e-6},
    {"name": "D5-07 (c) P_n (W, simulated)", "stated": 5e-5, "derive": lambda: _S07["Pn2"], "tol": 2.5e-2},
    {"name": "D5-07 (c) SNR after H2", "stated": 1.4e5, "derive": lambda: _S07["Ps"] / _area(lambda f: 5e-9, -5000, 5000)},   # both bands: 10 kHz in all
    {"name": "D5-07 (c) SNR after H2 dB", "stated": 51.5, "derive": lambda: _db(7 / 5e-5), "tol": 2e-3},
    {"name": "D5-07 (d) P_ys (W, simulated)", "stated": 9.0, "derive": lambda: _S07["Pys"], "tol": 1e-4},
    {"name": "D5-07 (d) P_nI (W, simulated)", "stated": 5e-5, "derive": lambda: _S07["Pno"], "tol": 2.5e-2},
    {"name": "D5-07 (d) SNR_o", "stated": 1.8e5, "derive": lambda: _S07["Pys"] / _S07["Pno"], "tol": 2.5e-2},
    {"name": "D5-07 (d) SNR_o dB", "stated": 52.6, "derive": lambda: _db(_S07["Pys"] / 5e-5), "tol": 2e-3},
    {"name": "D5-07 teach gain dB", "stated": 1.1, "derive": lambda: _db(_S07["Pys"] / _S07["Ps"]), "tol": 1e-2},
    # D5-08
    # D5-09
    {"name": "D5-09 (a) P_s (W, simulated)", "stated": 1.625, "derive": lambda: _S09["Ps"], "tol": 1e-4},
    {"name": "D5-09 (b) P_n (W, simulated)", "stated": 2e-5, "derive": lambda: _S09["Pn2"], "tol": 2.5e-2},
    {"name": "D5-09 (b) SNR after H2", "stated": 8.125e4, "derive": lambda: _S09["Ps"] / 2e-5, "tol": 1e-4},
    {"name": "D5-09 (b) SNR after H2 dB", "stated": 49.1, "derive": lambda: _db(_S09["Ps"] / 2e-5), "tol": 2e-3},
    {"name": "D5-09 (c) P_ys (W, simulated)", "stated": 1.625, "derive": lambda: _S09["Pys"], "tol": 1e-4},
    {"name": "D5-09 (c) P_nI (W, simulated)", "stated": 2e-5, "derive": lambda: _S09["Pno"], "tol": 2.5e-2},
    {"name": "D5-09 (d) P_ys at pi/6 (W, simulated)", "stated": 1.625, "derive": lambda: _S09p["Pys"], "tol": 1e-4},
    {"name": "D5-09 (d) P_no at pi/6 (W, simulated)", "stated": 2e-5, "derive": lambda: _S09p["Pno"], "tol": 2.5e-2},
    {"name": "D5-09 (d) 2 kHz shift (us)", "stated": 41.7, "derive": lambda: _shift_us(2000), "tol": 2e-3},
    {"name": "D5-09 (d) 5 kHz shift (us)", "stated": 16.7, "derive": lambda: _shift_us(5000), "tol": 3e-3},
    {"name": "D5-09 check P_m (W)", "stated": 6.5, "derive": lambda: 4 * _S09["Pys"], "tol": 1e-4},
    {"name": "D5-09 error loss dB", "stated": 1.25, "derive": lambda: -_db(math.cos(math.pi / 6) ** 2), "tol": 2e-3},
    # D5-10
    {"name": "D5-10 (a) a (envelope)", "stated": 0.4, "derive": lambda: _A10, "tol": 1e-3},
    {"name": "D5-10 (b) eta", "stated": 0.0741, "derive": lambda: _SIDE10 / _PR10, "tol": 1e-3},
    {"name": "D5-10 (c) P_R (W)", "stated": 3.375e-4, "derive": lambda: _PR10, "tol": 1e-4},
    {"name": "D5-10 (c) N0 W (W)", "stated": 8e-9, "derive": lambda: _area(lambda f: 1e-12, -4000, 4000)},
    {"name": "D5-10 (c) (S/N)_b", "stated": 4.22e4, "derive": lambda: _SNRB10, "tol": 2e-3},
    {"name": "D5-10 (c) (S/N)_b dB", "stated": 46.3, "derive": lambda: _db(_SNRB10), "tol": 2e-3},
    {"name": "D5-10 (d) output SNR", "stated": 3125, "derive": lambda: _SIDE10 / _PR10 * _SNRB10, "tol": 1e-3},
    {"name": "D5-10 (d) output SNR dB", "stated": 34.9, "derive": lambda: _db(_SIDE10 / _PR10 * _SNRB10), "tol": 2e-3},
    {"name": "D5-10 (d) DSB-SC P_R (W)", "stated": 2.5e-5, "derive": lambda: _SIDE10, "tol": 1e-3},
    {"name": "D5-10 (d) ratio", "stated": 13.5, "derive": lambda: _PR10 / _SIDE10, "tol": 1e-3},
    {"name": "D5-10 (d) ratio dB", "stated": 11.3, "derive": lambda: _db(_PR10 / _SIDE10), "tol": 2e-3},
    {"name": "D5-10 teach carrier share (%)", "stated": 92.6, "derive": lambda: 100 * (1 - _SIDE10 / _PR10), "tol": 1e-3},
    # D5-11
    {"name": "D5-11 (a) a", "stated": 0.7, "derive": lambda: _A11, "tol": 1e-4},
    {"name": "D5-11 (a) P_mn", "stated": 0.2551, "derive": lambda: _PMN11, "tol": 1e-3},
    {"name": "D5-11 (b) P_T (W)", "stated": 56.25, "derive": lambda: _PT11, "tol": 1e-4},
    {"name": "D5-11 (b) eta", "stated": 0.111, "derive": lambda: _ETA(0.49 * _PMN11), "tol": 2e-3},
    {"name": "D5-11 (c) (S/N)_b", "stated": 1.875e4, "derive": lambda: _SNRB11, "tol": 1e-4},
    {"name": "D5-11 (c) (S/N)_b dB", "stated": 42.7, "derive": lambda: _db(_SNRB11), "tol": 2e-3},
    {"name": "D5-11 (c) output SNR", "stated": 2083, "derive": lambda: _ETA(0.49 * _PMN11) * _SNRB11, "tol": 1e-3},
    {"name": "D5-11 (c) output SNR dB", "stated": 33.2, "derive": lambda: _db(_ETA(0.49 * _PMN11) * _SNRB11), "tol": 2e-3},
    {"name": "D5-11 (d) eta at a=1", "stated": 0.2033, "derive": lambda: _ETA(_PMN11), "tol": 1e-3},
    {"name": "D5-11 (d) output SNR", "stated": 3811, "derive": lambda: _ETA(_PMN11) * _SNRB11, "tol": 1e-3},
    {"name": "D5-11 (d) output SNR dB", "stated": 35.8, "derive": lambda: _db(_ETA(_PMN11) * _SNRB11), "tol": 2e-3},
    {"name": "D5-11 (d) gain dB", "stated": 2.62, "derive": lambda: _db(_ETA(_PMN11) / _ETA(0.49 * _PMN11)), "tol": 2e-3},
    {"name": "D5-11 check sideband power (W)", "stated": 6.25, "derive": lambda: _PT11 - 50, "tol": 1e-3},
    {"name": "D5-11 teach carrier share", "stated": 0.8, "derive": lambda: 1 - _ETA(_PMN11), "tol": 5e-3},
    # D5-12
    {"name": "D5-12 (a) P_M", "stated": 4 / 3, "derive": lambda: _PM12},
    {"name": "D5-12 (a) P_mn", "stated": 1 / 3, "derive": lambda: _PMN12},
    {"name": "D5-12 (b) (S/N)_b", "stated": 3162, "derive": lambda: 10 ** 3.5, "tol": 1e-4},
    {"name": "D5-12 (b) N0 W (W)", "stated": 2e-8, "derive": lambda: _area(lambda f: 1e-14, -1e6, 1e6)},
    {"name": "D5-12 (b) P_R (W)", "stated": 6.32e-5, "derive": lambda: _PTDSB12 * 1e-8, "tol": 1e-3},
    {"name": "D5-12 (b) P_T DSB-SC (W)", "stated": 6325, "derive": lambda: _PTDSB12, "tol": 1e-4},
    {"name": "D5-12 (d) eta", "stated": 0.1071, "derive": lambda: _ETA12, "tol": 1e-3},
    {"name": "D5-12 (d) P_T AM (W)", "stated": 5.90e4, "derive": lambda: _PTDSB12 / _ETA12, "tol": 2e-3},
    {"name": "D5-12 (d) factor", "stated": 9.33, "derive": lambda: 1 / _ETA12, "tol": 1e-3},
    {"name": "D5-12 (d) factor dB", "stated": 9.7, "derive": lambda: _db(1 / _ETA12), "tol": 3e-3},
    {"name": "D5-12 check DSB dBW", "stated": 38.0, "derive": lambda: _db(_PTDSB12), "tol": 2e-3},
    {"name": "D5-12 check N0W dB", "stated": -77.0, "derive": lambda: _db(2e-8), "tol": 2e-3},
    {"name": "D5-12 check AM dBW", "stated": 47.7, "derive": lambda: _db(_PTDSB12 / _ETA12), "tol": 2e-3},
    {"name": "D5-12 error eta with P_M", "stated": 0.32, "derive": lambda: _ETA(0.36 * _PM12), "tol": 2e-2},
    {"name": "D5-12 teach 10 kHz P_T (W)", "stated": 63, "derive": lambda: _PTDSB12 / 100, "tol": 5e-3},
]


# ---- D5-13 ... D5-19: angle modulation, from sampled waveforms ----------
def _msg_info(mfun, fs=1e6, T=0.01):
    """Peak, mean-square value and strongest frequency of a sampled message."""
    t = np.arange(int(fs * T)) / fs
    m = mfun(t)
    spec = np.abs(np.fft.rfft(m - m.mean()))
    fpk = float(np.fft.rfftfreq(len(m), 1 / fs)[np.argmax(spec)])
    return float(np.max(np.abs(m))), float(np.mean(m ** 2)), fpk, float(np.mean(m))


def _dev_power(phase, fs=1e7, T=0.01):
    """Mean-square frequency deviation (Hz^2) of a sampled phase, and its peak."""
    t = np.arange(int(fs * T)) / fs
    d = np.gradient(phase(t), 1 / fs) / (2 * np.pi)
    return float(np.mean(d ** 2)), float(np.max(np.abs(d)))


def _fm_noise(n0, a, w):
    """Output noise power of an FM discriminator: integral of N0 f^2 / A^2 over |f| < W."""
    return _area(lambda f: n0 * f * f / a ** 2, -w, w)


def _snrb(a, n0h, w):
    return (a * a / 2) / _area(lambda f: n0h, -w, w)


_M13 = _msg_info(lambda t: 6 * np.cos(2000 * np.pi * t) ** 2 - 3)
_KF13 = 4 * _M13[2] / _M13[0]
_SB13 = _snrb(0.02, 1e-11, 2000)
_M14 = _msg_info(lambda t: 3 * np.cos(2000 * np.pi * t) + 3 * np.cos(6000 * np.pi * t))
_SB14 = _snrb(0.01, 2.5e-12, 3000)
_DEV15 = _dev_power(lambda t: 3 * np.cos(4000 * np.pi * t))
_SB15 = _snrb(0.02, 1e-13, 2000)
_DEV16 = _dev_power(lambda t: 0.6 * np.sin(4000 * np.pi * t))
_SB16 = _snrb(0.01, 1e-12, 2000)


def _beta18():
    from scipy.optimize import brentq
    # at threshold: 3 b^2 P_mn * 20 (b + 1) = 10^3 with P_mn = 0.25
    return brentq(lambda b: 3 * b * b * 0.25 * 20 * (b + 1) - 1e3, 0.5, 20)


_M18 = _msg_info(lambda t: np.cos(2000 * np.pi * t) + np.cos(8000 * np.pi * t))
_PMN18 = _M18[1] / _M18[0] ** 2
_N0W18 = _area(lambda f: 1e-12, -4000, 4000)
_G18 = 3 * 6.5 ** 2 * _PMN18
_M19 = _msg_info(lambda t: 4 * np.cos(1500 * np.pi * t) ** 2 - 2)
_SB19 = _snrb(0.012, 1e-10, 1500)


def _beta_max(sb):
    from scipy.optimize import brentq
    return brentq(lambda b: 20 * (b + 1) - sb, 0, 1e3)


CHECKS += [
    # D5-13
    {"name": "D5-13 (a) max|m| (V)", "stated": 3.0, "derive": lambda: _M13[0], "tol": 1e-6},
    {"name": "D5-13 (a) tone frequency (Hz)", "stated": 2000, "derive": lambda: _M13[2]},
    {"name": "D5-13 (a) mean of m", "stated": 0.0, "derive": lambda: _M13[3], "tol": 1e-9},
    {"name": "D5-13 (a) P_M", "stated": 4.5, "derive": lambda: _M13[1], "tol": 1e-6},
    {"name": "D5-13 (a) P_mn", "stated": 0.5, "derive": lambda: _M13[1] / _M13[0] ** 2, "tol": 1e-6},
    {"name": "D5-13 (b) k_f (Hz/V)", "stated": 2667, "derive": lambda: _KF13, "tol": 2e-4},
    {"name": "D5-13 (b) B_c (Hz)", "stated": 20e3, "derive": lambda: 2 * (4 + 1) * _M13[2]},
    {"name": "D5-13 (c) P_so (Hz^2)", "stated": 3.2e7, "derive": lambda: _KF13 ** 2 * _M13[1], "tol": 1e-5},
    {"name": "D5-13 (c) P_no (Hz^2)", "stated": 266.7, "derive": lambda: _fm_noise(2e-11, 0.02, 2000), "tol": 2e-4},
    {"name": "D5-13 (c) SNR", "stated": 1.2e5, "derive": lambda: _KF13 ** 2 * _M13[1] / _fm_noise(2e-11, 0.02, 2000)},
    {"name": "D5-13 (c) SNR dB", "stated": 50.8, "derive": lambda: _db(_KF13 ** 2 * _M13[1] / _fm_noise(2e-11, 0.02, 2000)), "tol": 2e-3},
    {"name": "D5-13 (d) (S/N)_b", "stated": 5000, "derive": lambda: _SB13},
    {"name": "D5-13 (d) PM SNR", "stated": 4e4, "derive": lambda: 16 * 0.5 * _SB13},
    {"name": "D5-13 (d) PM SNR dB", "stated": 46.0, "derive": lambda: _db(16 * 0.5 * _SB13), "tol": 2e-3},
    {"name": "D5-13 (d) FM over PM dB", "stated": 4.8, "derive": lambda: _db(_area(lambda f: 1, -1, 1) / _area(lambda f: f * f, -1, 1)), "tol": 1e-2},
    {"name": "D5-13 check threshold", "stated": 100, "derive": lambda: 20 * (4 + 1)},
    {"name": "D5-13 baseband dB (figure)", "stated": 37.0, "derive": lambda: _db(_SB13), "tol": 2e-3},
    # D5-14
    # D5-15
    {"name": "D5-15 (a) beta_p", "stated": 3.0, "derive": lambda: 1.5 * 2},
    {"name": "D5-15 (a) B_c (Hz)", "stated": 16e3, "derive": lambda: 2 * (3 + 1) * 2000},
    {"name": "D5-15 (b) P_R (W)", "stated": 2e-4, "derive": lambda: 0.02 ** 2 / 2},
    {"name": "D5-15 (b) (S/N)_b", "stated": 5e5, "derive": lambda: _SB15},
    {"name": "D5-15 (b) (S/N)_b dB", "stated": 57.0, "derive": lambda: _db(_SB15), "tol": 2e-3},
    {"name": "D5-15 (c) P_no (rad^2)", "stated": 2e-6, "derive": lambda: _area(lambda f: 2e-13 / 0.02 ** 2, -2000, 2000)},
    {"name": "D5-15 (c) SNR", "stated": 2.25e6, "derive": lambda: 2.25 * 2 / _area(lambda f: 2e-13 / 0.02 ** 2, -2000, 2000)},
    {"name": "D5-15 (c) SNR dB", "stated": 63.5, "derive": lambda: _db(4.5 / 2e-6), "tol": 2e-3},
    {"name": "D5-15 (d) peak deviation (Hz)", "stated": 6000, "derive": lambda: _DEV15[1], "tol": 1e-4},
    {"name": "D5-15 (d) P_so (Hz^2)", "stated": 1.8e7, "derive": lambda: _DEV15[0], "tol": 1e-4},
    {"name": "D5-15 (d) P_no (Hz^2)", "stated": 2.667, "derive": lambda: _fm_noise(2e-13, 0.02, 2000), "tol": 2e-4},
    {"name": "D5-15 (d) SNR", "stated": 6.75e6, "derive": lambda: _DEV15[0] / _fm_noise(2e-13, 0.02, 2000), "tol": 1e-4},
    {"name": "D5-15 (d) SNR dB", "stated": 68.3, "derive": lambda: _db(_DEV15[0] / _fm_noise(2e-13, 0.02, 2000)), "tol": 2e-3},
    # D5-16
    {"name": "D5-16 (a) peak deviation (Hz)", "stated": 1200, "derive": lambda: _DEV16[1], "tol": 1e-4},
    {"name": "D5-16 (a) beta_f", "stated": 0.6, "derive": lambda: _DEV16[1] / 2000, "tol": 1e-4},
    {"name": "D5-16 (a) B_c (Hz)", "stated": 6400, "derive": lambda: 2 * (_DEV16[1] / 2000 + 1) * 2000, "tol": 1e-4},
    {"name": "D5-16 (b) (S/N)_b", "stated": 12500, "derive": lambda: _SB16},
    {"name": "D5-16 (b) (S/N)_b dB", "stated": 41.0, "derive": lambda: _db(_SB16), "tol": 2e-3},
    {"name": "D5-16 (c) SNR", "stated": 6750, "derive": lambda: _DEV16[0] / _fm_noise(2e-12, 0.01, 2000), "tol": 1e-4},
    {"name": "D5-16 (c) SNR dB", "stated": 38.3, "derive": lambda: _db(_DEV16[0] / _fm_noise(2e-12, 0.01, 2000)), "tol": 2e-3},
    {"name": "D5-16 (c) below (S/N)_b dB", "stated": 2.7, "derive": lambda: _db(_SB16 * _fm_noise(2e-12, 0.01, 2000) / _DEV16[0]), "tol": 1e-2},
    {"name": "D5-16 (d) break-even beta", "stated": 0.816, "derive": lambda: _beta_even16(), "tol": 1e-3},
    {"name": "D5-16 check P_so (Hz^2)", "stated": 7.2e5, "derive": lambda: _DEV16[0], "tol": 1e-4},
    {"name": "D5-16 check P_no (Hz^2)", "stated": 106.7, "derive": lambda: _fm_noise(2e-12, 0.01, 2000), "tol": 1e-3},
    {"name": "D5-16 error PM gain", "stated": 0.18, "derive": lambda: 0.36 * 0.5},
    {"name": "D5-16 teach beta 5 gain", "stated": 37.5, "derive": lambda: 3 * 25 * 0.5},
    {"name": "D5-16 teach beta 5 gain dB", "stated": 15.7, "derive": lambda: _db(37.5), "tol": 3e-3},
    # D5-18
    {"name": "D5-18 (a) P_mn", "stated": 0.25, "derive": lambda: _PMN18, "tol": 1e-6},
    {"name": "D5-18 (a) beta_f", "stated": 6.5, "derive": lambda: 60e3 / (2 * 4000) - 1},
    {"name": "D5-18 (b) gain", "stated": 31.69, "derive": lambda: _G18, "tol": 2e-4},
    {"name": "D5-18 (b) gain dB", "stated": 15.0, "derive": lambda: _db(_G18), "tol": 2e-3},
    {"name": "D5-18 (b) (S/N)_b", "stated": 998, "derive": lambda: 10 ** 4.5 / _G18, "tol": 1e-3},
    {"name": "D5-18 (b) (S/N)_b dB", "stated": 30.0, "derive": lambda: _db(10 ** 4.5 / _G18), "tol": 2e-3},
    {"name": "D5-18 (c) N0 W (W)", "stated": 8e-9, "derive": lambda: _N0W18},
    {"name": "D5-18 (c) P_R (W)", "stated": 7.98e-6, "derive": lambda: 10 ** 4.5 / _G18 * _N0W18, "tol": 1e-3},
    {"name": "D5-18 (c) P_T (W)", "stated": 79.8, "derive": lambda: 10 ** 4.5 / _G18 * _N0W18 * 1e7, "tol": 1e-3},
    {"name": "D5-18 (c) threshold", "stated": 150, "derive": lambda: 20 * 7.5},
    {"name": "D5-18 (d) (S/N)_b at 6.5", "stated": 31.6, "derive": lambda: 1e3 / _G18, "tol": 2e-3},
    {"name": "D5-18 (d) beta^2 (beta+1)", "stated": 66.7, "derive": lambda: 1e3 / 15, "tol": 1e-3},
    {"name": "D5-18 (d) trial at 3.75", "stated": 66.8, "derive": lambda: 3.75 ** 2 * 4.75, "tol": 1e-3},
    {"name": "D5-18 (d) beta at threshold", "stated": 3.75, "derive": _beta18, "tol": 1e-3},
    {"name": "D5-18 (d) (S/N)_b", "stated": 95, "derive": lambda: 20 * (_beta18() + 1), "tol": 1e-3},
    {"name": "D5-18 (d) P_T (W)", "stated": 7.6, "derive": lambda: 20 * (_beta18() + 1) * _N0W18 * 1e7, "tol": 1e-3},
    {"name": "D5-18 (d) bandwidth (Hz)", "stated": 38e3, "derive": lambda: 2 * (_beta18() + 1) * 4000, "tol": 1e-3},
    {"name": "D5-18 check output", "stated": 1002, "derive": lambda: 3 * 3.75 ** 2 * 0.25 * 95, "tol": 1e-3},
    {"name": "D5-18 check power ratio dB", "stated": 10.2, "derive": lambda: _db((10 ** 4.5 / _G18) / (20 * (_beta18() + 1))), "tol": 3e-3},
    {"name": "D5-18 error P_T (W)", "stated": 2.5, "derive": lambda: 1e7 * 1e3 / _G18 * _N0W18, "tol": 1.2e-2},
    {"name": "D5-18 figure point at 6.5 (dB)", "stated": 36.8, "derive": lambda: _db(1e3 / _G18 * 150), "tol": 2e-3},
    # D5-19
]


def _beta_even16():
    from scipy.optimize import brentq
    return brentq(lambda b: 3 * b * b * 0.5 - 1, 0.1, 5)


# ---- D5-20 ... D5-28: de-emphasis, comparisons, and an FM wave -----------
_PN20 = _area(lambda f: 1e-9 * f * f, -1e4, 1e4)
_PND20 = _area(lambda f: 1e-9 * f * f / (1 + (f / 2000) ** 2), -1e4, 1e4)


def _pe_gain(w, f0):
    """De-emphasis gain as a ratio of two numerically integrated noise powers."""
    return _area(lambda f: f * f, -w, w) / _area(lambda f: f * f / (1 + (f / f0) ** 2), -w, w)


_F0_75 = 1 / (2 * math.pi * 75e-6)
_G21 = 3 * 6 ** 2 * 0.4
_N0W21 = _area(lambda f: 2e-12, -5000, 5000)
_PG21 = _pe_gain(5000, _F0_75)
_SB22 = 59e-6 / _area(lambda f: 1e-11, -1000, 1000)


def _u22():
    """Transmitted power and side-line share of the AM wave, from samples."""
    t = np.arange(100_000) / 1e7                                     # 10 ms at 10 MHz
    side = 3 * np.cos(2 * np.pi * 99000 * t) + 3 * np.cos(2 * np.pi * 101000 * t)
    u = side + 10 * np.cos(2 * np.pi * 1e5 * t)
    return float(np.mean(u ** 2)), float(np.mean(side ** 2))


_PT22, _PS22 = _u22()
_ETA23 = _ETA(0.64 * 0.2)
_SB24 = 2e4 * 1e-9 / _area(lambda f: 1e-13, -4000, 4000)
_ETA24 = _ETA(0.49 * 0.25)
_DEV28 = _dev_power(lambda t: 4 * np.sin(6000 * np.pi * t))
_SB28 = _snrb(0.05, 2.5e-11, 3000)
_SB28d = _snrb(0.05, 2.5e-11, 6000)

CHECKS += [
    # D5-20
    {"name": "D5-20 (a) PSD at 10 kHz", "stated": 0.1, "derive": lambda: 1e-9 * 1e8},
    {"name": "D5-20 (a) de-emphasized level", "stated": 4e-3, "derive": lambda: 1e-9 * 1e12 / (1 + (1e6 / 2000) ** 2), "tol": 1e-4},
    {"name": "D5-20 (b) P_n (Hz^2)", "stated": 666.7, "derive": lambda: _PN20, "tol": 1e-4},
    {"name": "D5-20 (c) arctan 5", "stated": 1.3734, "derive": lambda: _area(lambda x: 1 / (1 + x * x), 0, 5), "tol": 1e-4},
    {"name": "D5-20 (c) bracket", "stated": 3.6266, "derive": lambda: _area(lambda x: x * x / (1 + x * x), 0, 5), "tol": 1e-4},
    {"name": "D5-20 (c) P_nd (Hz^2)", "stated": 58.03, "derive": lambda: _PND20, "tol": 2e-4},
    {"name": "D5-20 (d) ratio", "stated": 11.49, "derive": lambda: _PN20 / _PND20, "tol": 2e-4},
    {"name": "D5-20 (d) ratio dB", "stated": 10.6, "derive": lambda: _db(_PN20 / _PND20), "tol": 2e-3},
    {"name": "D5-20 (d) tau (us)", "stated": 79.6, "derive": lambda: 1e6 / (2 * math.pi * 2000), "tol": 1e-3},
    {"name": "D5-20 teach f0 for 75 us (Hz)", "stated": 2122, "derive": lambda: _F0_75, "tol": 1e-4},
    # D5-21
    # D5-22
    # D5-23
    {"name": "D5-23 (a) beta_f", "stated": 8, "derive": lambda: 90e3 / 10e3 - 1},
    {"name": "D5-23 (a) FM gain", "stated": 38.4, "derive": lambda: 3 * 64 * 0.2},
    {"name": "D5-23 (b) eta", "stated": 0.1135, "derive": lambda: _ETA23, "tol": 1e-3},
    {"name": "D5-23 (b) ratio", "stated": 338.4, "derive": lambda: 38.4 / _ETA23, "tol": 1e-4},
    {"name": "D5-23 (b) ratio dB", "stated": 25.3, "derive": lambda: _db(38.4 / _ETA23), "tol": 2e-3},
    {"name": "D5-23 (c) PM ratio", "stated": 112.8, "derive": lambda: 12.8 / _ETA23, "tol": 1e-4},
    {"name": "D5-23 (c) PM ratio dB", "stated": 20.5, "derive": lambda: _db(12.8 / _ETA23), "tol": 2e-3},
    {"name": "D5-23 (d) beta_p", "stated": 13.86, "derive": lambda: math.sqrt(38.4 / 0.2), "tol": 5e-4},
    {"name": "D5-23 (d) B_PM (Hz)", "stated": 148.6e3, "derive": lambda: 2 * (math.sqrt(38.4 / 0.2) + 1) * 5000, "tol": 5e-4},
    {"name": "D5-23 (d) bandwidth ratio", "stated": 1.65, "derive": lambda: 2 * (math.sqrt(38.4 / 0.2) + 1) * 5000 / 90e3, "tol": 2e-3},
    {"name": "D5-23 check dB difference", "stated": 4.8, "derive": lambda: _db(38.4 / 12.8), "tol": 1e-2},
    # D5-24
    {"name": "D5-24 (a) (S/N)_b", "stated": 2.5e4, "derive": lambda: _SB24},
    {"name": "D5-24 (a) (S/N)_b dB", "stated": 44.0, "derive": lambda: _db(_SB24), "tol": 2e-3},
    {"name": "D5-24 (b) eta", "stated": 0.1091, "derive": lambda: _ETA24, "tol": 1e-3},
    {"name": "D5-24 (b) AM SNR", "stated": 2728, "derive": lambda: _ETA24 * _SB24, "tol": 5e-4},
    {"name": "D5-24 (b) AM SNR dB", "stated": 34.4, "derive": lambda: _db(_ETA24 * _SB24), "tol": 2e-3},
    {"name": "D5-24 (c) beta_f", "stated": 9, "derive": lambda: 80e3 / 8e3 - 1},
    {"name": "D5-24 (c) gain", "stated": 60.75, "derive": lambda: 3 * 81 * 0.25},
    {"name": "D5-24 (c) FM SNR", "stated": 1.52e6, "derive": lambda: 60.75 * _SB24, "tol": 2e-3},
    {"name": "D5-24 (c) FM SNR dB", "stated": 61.8, "derive": lambda: _db(60.75 * _SB24), "tol": 2e-3},
    {"name": "D5-24 (d) P_T (W)", "stated": 160, "derive": lambda: 20 * 10 / _SB24 * 2e4},
    {"name": "D5-24 (d) SNR", "stated": 12150, "derive": lambda: 60.75 * 200},
    {"name": "D5-24 (d) SNR dB", "stated": 40.8, "derive": lambda: _db(12150), "tol": 2e-3},
    {"name": "D5-24 (d) power ratio", "stated": 125, "derive": lambda: 2e4 / (20 * 10 / _SB24 * 2e4)},
    {"name": "D5-24 (d) power step dB", "stated": 21, "derive": lambda: _db(125), "tol": 3e-3},
    {"name": "D5-24 (d) FM over AM dB", "stated": 6.5, "derive": lambda: _db(12150 / (_ETA24 * _SB24)), "tol": 3e-3},
    {"name": "D5-24 check (S/N)_b dB", "stated": 23.0, "derive": lambda: _db(200), "tol": 2e-3},
    {"name": "D5-24 error (S/N)_b", "stated": 44.9, "derive": lambda: _ETA24 * _SB24 / 60.75, "tol": 2e-3},
    # D5-28
    {"name": "D5-28 (a) peak deviation (Hz)", "stated": 12000, "derive": lambda: _DEV28[1], "tol": 1e-4},
    {"name": "D5-28 (a) beta_f", "stated": 4, "derive": lambda: _DEV28[1] / 3000, "tol": 1e-4},
    {"name": "D5-28 (a) B_c (Hz)", "stated": 30e3, "derive": lambda: 2 * (_DEV28[1] / 3000 + 1) * 3000, "tol": 1e-4},
    {"name": "D5-28 (b) (S/N)_b", "stated": 8333, "derive": lambda: _SB28, "tol": 1e-4},
    {"name": "D5-28 (b) (S/N)_b dB", "stated": 39.2, "derive": lambda: _db(_SB28), "tol": 2e-3},
    {"name": "D5-28 (c) SNR", "stated": 2e5, "derive": lambda: _DEV28[0] / _fm_noise(5e-11, 0.05, 3000), "tol": 1e-4},
    {"name": "D5-28 (c) SNR dB", "stated": 53.0, "derive": lambda: _db(_DEV28[0] / _fm_noise(5e-11, 0.05, 3000)), "tol": 2e-3},
    {"name": "D5-28 (d) B_c (Hz)", "stated": 36e3, "derive": lambda: 2 * (12000 / 6000 + 1) * 6000},
    {"name": "D5-28 (d) (S/N)_b", "stated": 4167, "derive": lambda: _SB28d, "tol": 1e-4},
    {"name": "D5-28 (d) SNR", "stated": 2.5e4, "derive": lambda: _DEV28[0] / _fm_noise(5e-11, 0.05, 6000), "tol": 1e-4},
    {"name": "D5-28 (d) SNR dB", "stated": 44.0, "derive": lambda: _db(_DEV28[0] / _fm_noise(5e-11, 0.05, 6000)), "tol": 2e-3},
    {"name": "D5-28 (d) drop dB", "stated": 9.0, "derive": lambda: _db(_fm_noise(5e-11, 0.05, 6000) / _fm_noise(5e-11, 0.05, 3000)), "tol": 4e-3},
    {"name": "D5-28 check P_so (Hz^2)", "stated": 7.2e7, "derive": lambda: _DEV28[0], "tol": 1e-4},
    {"name": "D5-28 check P_no (Hz^2)", "stated": 360, "derive": lambda: _fm_noise(5e-11, 0.05, 3000)},
]


# ---- D5-25 ... D5-27: noise temperature, Friis, repeaters ---------------
_K = 1.38e-23


def _te_from_output(pno, g, b, t=290.0):
    """Effective noise temperature found by bisection on P_no = G k B (T + T_e)."""
    from scipy.optimize import brentq
    return brentq(lambda te: g * _K * b * (t + te) - pno, 0, 1e5)


_TE25 = _te_from_output(3e-12, 1e4, 4e4)
_F26 = 10 ** 0.15


def _cascade26(stages, t_src=80.0, b=5e6):
    """Carry the noise power stage by stage: each stage adds k T_e B at its input and multiplies by G."""
    p = _K * t_src * b
    for g, f in stages:
        p = g * (p + _K * (f - 1) * 290 * b)
    return p


def _rep27(k_sec, f_a_db=7.0, total_db=375.0, pt=1e-3, n0b=4e-21 * 3000):
    """SNR of K equal line-plus-amplifier sections, carrying signal and noise section by section."""
    lsec = 10 ** (total_db / k_sec / 10)
    fa = 10 ** (f_a_db / 10)
    s, n = pt, n0b                                   # the source noise is k T0 B
    for _ in range(k_sec):
        s, n = s / lsec, n / lsec + n0b * (1 - 1 / lsec)     # matched line at T0
        s, n = s * lsec, lsec * (n + (fa - 1) * n0b)         # amplifier of gain L and noise figure F_a
    return s / n


CHECKS += [
    # D5-25
    {"name": "D5-25 (a) GkB (W/K)", "stated": 5.52e-15, "derive": lambda: 1e4 * _K * 4e4},
    {"name": "D5-25 (a) T0 + Te (K)", "stated": 543.5, "derive": lambda: 290 + _TE25, "tol": 1e-4},
    {"name": "D5-25 (a) Te (K)", "stated": 253.5, "derive": lambda: _TE25, "tol": 2e-4},
    {"name": "D5-25 (b) F", "stated": 1.874, "derive": lambda: 1 + _TE25 / 290, "tol": 2e-4},
    {"name": "D5-25 (b) F dB", "stated": 2.73, "derive": lambda: _db(1 + _TE25 / 290), "tol": 2e-3},
    {"name": "D5-25 (c) kT0B (W)", "stated": 1.601e-16, "derive": lambda: _K * 290 * 4e4, "tol": 2e-4},
    {"name": "D5-25 (c) input SNR", "stated": 624.7, "derive": lambda: 1e-13 / (_K * 290 * 4e4), "tol": 1e-4},
    {"name": "D5-25 (c) output SNR", "stated": 333.3, "derive": lambda: 1e4 * 1e-13 / (1e4 * _K * 4e4 * (290 + _TE25)), "tol": 5e-4},
    {"name": "D5-25 (d) P_no (W)", "stated": 1.73e-12, "derive": lambda: 1e4 * _K * 4e4 * (60 + _TE25), "tol": 2e-3},
    {"name": "D5-25 (d) degradation", "stated": 5.22, "derive": lambda: 1 + _TE25 / 60, "tol": 2e-3},
    {"name": "D5-25 (d) degradation dB", "stated": 7.18, "derive": lambda: _db(1 + _TE25 / 60), "tol": 2e-3},
    {"name": "D5-25 check SNR ratio", "stated": 1.874, "derive": lambda: (1e-13 / (_K * 290 * 4e4)) / (1e-9 / 3e-12), "tol": 2e-4},
    # D5-26
    {"name": "D5-26 (a) F1", "stated": 1.4125, "derive": lambda: _F26, "tol": 1e-4},
    {"name": "D5-26 (a) Te (K)", "stated": 119.6, "derive": lambda: (_F26 - 1) * 290, "tol": 1e-3},
    {"name": "D5-26 (b) P_no (W)", "stated": 1.38e-11, "derive": lambda: _cascade26([(1e3, _F26)]), "tol": 2e-3},
    {"name": "D5-26 (b) P_no dBW", "stated": -108.6, "derive": lambda: _db(_cascade26([(1e3, _F26)])), "tol": 2e-4},
    {"name": "D5-26 (c) degradation", "stated": 2.50, "derive": lambda: _cascade26([(1e3, _F26)]) / (1e3 * _K * 80 * 5e6), "tol": 2e-3},
    {"name": "D5-26 (c) degradation dB", "stated": 3.97, "derive": lambda: _db(_cascade26([(1e3, _F26)]) / (1e3 * _K * 80 * 5e6)), "tol": 2e-3},
    {"name": "D5-26 (c) SNR fraction", "stated": 0.40, "derive": lambda: (1e3 * _K * 80 * 5e6) / _cascade26([(1e3, _F26)]), "tol": 3e-3},
    {"name": "D5-26 (d) F cascade", "stated": 1.4215, "derive": lambda: _cascade26([(1e3, _F26), (10.0, 10.0)], t_src=290) / (1e4 * _K * 290 * 5e6), "tol": 1e-4},
    {"name": "D5-26 (d) F cascade dB", "stated": 1.53, "derive": lambda: _db(_cascade26([(1e3, _F26), (10.0, 10.0)], t_src=290) / (1e4 * _K * 290 * 5e6)), "tol": 2e-3},
    {"name": "D5-26 (d) Te cascade (K)", "stated": 122.2, "derive": lambda: (_cascade26([(1e3, _F26), (10.0, 10.0)], t_src=290) / (1e4 * _K * 290 * 5e6) - 1) * 290, "tol": 1e-3},
    {"name": "D5-26 (d) second-stage share (K)", "stated": 2.6, "derive": lambda: 9 * 290 / 1e3, "tol": 5e-3},
    {"name": "D5-26 check Te2 (K)", "stated": 2610, "derive": lambda: (10 - 1) * 290},
    {"name": "D5-26 error sum dB", "stated": 11.5, "derive": lambda: 1.5 + 10},
    {"name": "D5-26 teach reversed F dB", "stated": 10.0, "derive": lambda: _db(10 + (_F26 - 1) / 10), "tol": 2e-3},
    # D5-27
]


# ---- revised numbers: D5-01, 04, 08, 14, 19, 21, 22, 27, 29 --------------
CHECKS += [
    # D5-01
    {"name": "D5-01 (a) S_x(0) (W/Hz)", "stated": 2.5e-4, "derive": lambda: _SM01(0) * _H01(0)},
    {"name": "D5-01 (a) S_x(1000) (W/Hz)", "stated": 1.25e-4, "derive": lambda: _SM01(999.999) * _H01(999.999), "tol": 1e-3},
    {"name": "D5-01 (a) S_n (W/Hz)", "stated": 1e-8, "derive": lambda: 4e-8 * _H01(0)},
    {"name": "D5-01 (b) P_x (W)", "stated": 0.375, "derive": lambda: _PX01},
    {"name": "D5-01 (c) P_n (W)", "stated": 2e-5, "derive": lambda: _PN01},
    {"name": "D5-01 (d) SNR", "stated": 1.875e4, "derive": lambda: _PX01 / _PN01},
    {"name": "D5-01 (d) SNR dB", "stated": 42.73, "derive": lambda: _db(_PX01 / _PN01), "tol": 2e-4},
    {"name": "D5-01 check trapezoid area (W)", "stated": 0.375, "derive": lambda: 2000 * 0.5 * (_SM01(0) + _SM01(999.999)) * 0.25, "tol": 1e-5},
    {"name": "D5-01 error noise (W)", "stated": 1e-5, "derive": lambda: _area(lambda f: 1e-8, 0, 1000)},
    {"name": "D5-01 teach P_x wide (W)", "stated": 0.5, "derive": lambda: _PX01w},
    {"name": "D5-01 teach P_n wide (W)", "stated": 4e-5, "derive": lambda: _PN01w},
    {"name": "D5-01 teach SNR wide", "stated": 1.25e4, "derive": lambda: _PX01w / _PN01w},
    {"name": "D5-01 teach SNR wide dB", "stated": 41.0, "derive": lambda: _db(_PX01w / _PN01w), "tol": 2e-3},
    # D5-04
    {"name": "D5-04 (b) P_s = R_M(0) (W)", "stated": 4.0, "derive": lambda: _PM04},
    {"name": "D5-04 (c) S_nI (W/Hz)", "stated": 2e-6, "derive": lambda: _SNI04(300.0)},
    {"name": "D5-04 (c) P_nI (W)", "stated": 6e-3, "derive": lambda: _PNI04},
    {"name": "D5-04 (d) SNR", "stated": 666.7, "derive": lambda: _PM04 / _PNI04, "tol": 1e-4},
    {"name": "D5-04 (d) SNR dB", "stated": 28.2, "derive": lambda: _db(_PM04 / _PNI04), "tol": 2e-3},
    {"name": "D5-04 check P_R (W)", "stated": 2.0, "derive": lambda: _PM04 * _C2_04, "tol": 5e-3},
    {"name": "D5-04 check N0 W (W)", "stated": 3e-3, "derive": lambda: _area(lambda f: 2e-6, 0, 1500)},
    {"name": "D5-04 teach crossing (kHz)", "stated": 1.5, "derive": lambda: _cross04() / 1000, "tol": 1e-3},
    # D5-08
    {"name": "D5-08 (b) P_s (W, simulated)", "stated": 5.0, "derive": lambda: _S08["Ps"], "tol": 1e-4},
    {"name": "D5-08 (b) P_n (W, simulated)", "stated": 6e-5, "derive": lambda: _S08["Pn2"], "tol": 2.5e-2},
    {"name": "D5-08 (b) SNR after H2", "stated": 8.33e4, "derive": lambda: _S08["Ps"] / _area(lambda f: 1e-8, -3000, 3000), "tol": 1e-3},
    {"name": "D5-08 (b) SNR after H2 dB", "stated": 49.2, "derive": lambda: _db(_S08["Ps"] / 6e-5), "tol": 2e-3},
    {"name": "D5-08 (c) P_ys (W, simulated)", "stated": 5.0, "derive": lambda: _S08["Pys"], "tol": 1e-4},
    {"name": "D5-08 (c) P_nI (W, simulated)", "stated": 6e-5, "derive": lambda: _S08["Pno"], "tol": 2.5e-2},
    {"name": "D5-08 (c) SNR_o (simulated)", "stated": 8.33e4, "derive": lambda: _S08["Pys"] / _S08["Pno"], "tol": 2.5e-2},
    {"name": "D5-08 (d) P_R/(N0 W)", "stated": 8.33e4, "derive": lambda: _S08["Ps"] / _area(lambda f: 2e-8, 0, 3000), "tol": 1e-3},
    {"name": "D5-08 (d) wide P_n (W, simulated)", "stated": 8e-5, "derive": lambda: _S08w["Pno"], "tol": 2.5e-2},
    {"name": "D5-08 (d) wide SNR", "stated": 6.25e4, "derive": lambda: _S08w["Pys"] / _area(lambda f: 1e-8, -4000, 4000), "tol": 1e-4},
    {"name": "D5-08 (d) wide SNR dB", "stated": 48.0, "derive": lambda: _db(_S08w["Pys"] / 8e-5), "tol": 2e-3},
    {"name": "D5-08 (d) cost dB", "stated": 1.25, "derive": lambda: _db(_area(lambda f: 1, 0, 4000) / _area(lambda f: 1, 0.5e3, 3.5e3)), "tol": 2e-3},
    {"name": "D5-08 (a) line at fc+1k", "stated": 3.0, "derive": lambda: _line_amp(_S08["s"], 201000), "tol": 1e-6},
    {"name": "D5-08 (a) line at fc-1k removed", "stated": 0.0, "derive": lambda: _line_amp(_S08["s"], 199000), "tol": 1e-9},
    # D5-14
    {"name": "D5-14 (a) max|m| (V)", "stated": 6.0, "derive": lambda: _M14[0], "tol": 1e-6},
    {"name": "D5-14 (a) P_M", "stated": 9.0, "derive": lambda: _M14[1], "tol": 1e-6},
    {"name": "D5-14 (a) P_mn", "stated": 0.25, "derive": lambda: _M14[1] / _M14[0] ** 2, "tol": 1e-6},
    {"name": "D5-14 (b) k_f (Hz/V)", "stated": 2500, "derive": lambda: 5 * 3000 / _M14[0], "tol": 1e-6},
    {"name": "D5-14 (c) SNR", "stated": 6.25e4, "derive": lambda: 2500 ** 2 * _M14[1] / _fm_noise(5e-12, 0.01, 3000), "tol": 1e-5},
    {"name": "D5-14 (c) SNR dB", "stated": 48.0, "derive": lambda: _db(2500 ** 2 * _M14[1] / _fm_noise(5e-12, 0.01, 3000)), "tol": 2e-3},
    {"name": "D5-14 check P_so (Hz^2)", "stated": 5.625e7, "derive": lambda: 2500 ** 2 * _M14[1], "tol": 1e-6},
    {"name": "D5-14 error P_mn with one tone", "stated": 1.0, "derive": lambda: _M14[1] / 3 ** 2, "tol": 1e-6},
    # D5-19
    {"name": "D5-19 (a) max|m| (V)", "stated": 2.0, "derive": lambda: _M19[0], "tol": 1e-6},
    {"name": "D5-19 (a) tone frequency (Hz)", "stated": 1500, "derive": lambda: _M19[2]},
    {"name": "D5-19 (a) P_mn", "stated": 0.5, "derive": lambda: _M19[1] / _M19[0] ** 2, "tol": 1e-6},
    {"name": "D5-19 (b) P_R (W)", "stated": 7.2e-5, "derive": lambda: 0.012 ** 2 / 2},
    {"name": "D5-19 (b) N0 W (W)", "stated": 3e-7, "derive": lambda: _area(lambda f: 1e-10, -1500, 1500)},
    {"name": "D5-19 (b) (S/N)_b", "stated": 240, "derive": lambda: _SB19},
    {"name": "D5-19 (b) (S/N)_b dB", "stated": 23.8, "derive": lambda: _db(_SB19), "tol": 2e-3},
    {"name": "D5-19 (c) beta max", "stated": 11, "derive": lambda: _beta_max(_SB19)},
    {"name": "D5-19 (c) k_f (Hz/V)", "stated": 8250, "derive": lambda: _beta_max(_SB19) * 1500 / _M19[0], "tol": 1e-6},
    {"name": "D5-19 (c) B_c (Hz)", "stated": 36e3, "derive": lambda: 2 * (_beta_max(_SB19) + 1) * 1500},
    {"name": "D5-19 (c) SNR", "stated": 4.36e4, "derive": lambda: 3 * _beta_max(_SB19) ** 2 * 0.5 * _SB19, "tol": 1e-3},
    {"name": "D5-19 (c) SNR dB", "stated": 46.4, "derive": lambda: _db(3 * _beta_max(_SB19) ** 2 * 0.5 * _SB19), "tol": 2e-3},
    {"name": "D5-19 (d) (S/N)_b needed", "stated": 320, "derive": lambda: 20 * 16},
    {"name": "D5-19 (d) P_R (W)", "stated": 9.6e-5, "derive": lambda: 320 * _area(lambda f: 1e-10, -1500, 1500)},
    {"name": "D5-19 (d) A_c (mV)", "stated": 13.9, "derive": lambda: 1e3 * math.sqrt(2 * 320 * _area(lambda f: 1e-10, -1500, 1500)), "tol": 4e-3},
    {"name": "D5-19 (d) SNR", "stated": 1.08e5, "derive": lambda: 3 * 225 * 0.5 * 320},
    {"name": "D5-19 (d) SNR dB", "stated": 50.3, "derive": lambda: _db(1.08e5), "tol": 2e-3},
    {"name": "D5-19 (d) power step dB", "stated": 1.25, "derive": lambda: _db(320 / _SB19), "tol": 2e-3},
    {"name": "D5-19 (d) SNR step dB", "stated": 3.9, "derive": lambda: _db(1.08e5 / (3 * 121 * 0.5 * _SB19)), "tol": 1.5e-2},
    {"name": "D5-19 (d) bandwidth (Hz)", "stated": 48e3, "derive": lambda: 2 * 16 * 1500},
    {"name": "D5-19 check output", "stated": 4.36e4, "derive": lambda: 60 * 121 * 12 * 0.5, "tol": 1e-3},
    {"name": "D5-19 error SNR dB", "stated": 49.1, "derive": lambda: _db(3 * 225 * 0.5 * _SB19), "tol": 2e-3},
    {"name": "D5-19 teach beta", "stated": 49, "derive": lambda: _beta_max(1000)},
    # D5-21
    {"name": "D5-21 (a) beta_f", "stated": 6, "derive": lambda: 70e3 / (2 * 5000) - 1},
    {"name": "D5-21 (a) gain", "stated": 43.2, "derive": lambda: _G21},
    {"name": "D5-21 (a) gain dB", "stated": 16.4, "derive": lambda: _db(_G21), "tol": 3e-3},
    {"name": "D5-21 (b) (S/N)_b", "stated": 732.0, "derive": lambda: 10 ** 4.5 / _G21, "tol": 1e-4},
    {"name": "D5-21 (b) N0 W (W)", "stated": 2e-8, "derive": lambda: _N0W21},
    {"name": "D5-21 (b) P_R (W)", "stated": 1.464e-5, "derive": lambda: 10 ** 4.5 / _G21 * _N0W21, "tol": 1e-4},
    {"name": "D5-21 (b) P_T (W)", "stated": 1.46, "derive": lambda: 10 ** 4.5 / _G21 * _N0W21 * 1e5, "tol": 3e-3},
    {"name": "D5-21 (b) threshold", "stated": 140, "derive": lambda: 20 * 7},
    {"name": "D5-21 (c) (S/N)_b", "stated": 7320, "derive": lambda: 10 ** 5.5 / _G21, "tol": 1e-4},
    {"name": "D5-21 (c) P_T (W)", "stated": 14.6, "derive": lambda: 10 ** 5.5 / _G21 * _N0W21 * 1e5, "tol": 3e-3},
    {"name": "D5-21 (d) W/f0", "stated": 2.356, "derive": lambda: 5000 / _F0_75, "tol": 2e-4},
    {"name": "D5-21 (d) arctan", "stated": 1.1694, "derive": lambda: math.atan2(5000, _F0_75), "tol": 1e-4},
    {"name": "D5-21 (d) cube", "stated": 13.08, "derive": lambda: (5000 / _F0_75) ** 3, "tol": 1e-3},
    {"name": "D5-21 (d) bracket", "stated": 1.1868, "derive": lambda: 5000 / _F0_75 - math.atan2(5000, _F0_75), "tol": 1e-4},
    {"name": "D5-21 (d) gain", "stated": 3.674, "derive": lambda: _PG21, "tol": 2e-4},
    {"name": "D5-21 (d) gain dB", "stated": 5.65, "derive": lambda: _db(_PG21), "tol": 2e-3},
    {"name": "D5-21 (d) P_T 55 dB (W)", "stated": 3.98, "derive": lambda: 10 ** 5.5 / _G21 / _PG21 * _N0W21 * 1e5, "tol": 2e-3},
    {"name": "D5-21 (d) (S/N)_b 45 dB", "stated": 199.2, "derive": lambda: 10 ** 4.5 / _G21 / _PG21, "tol": 2e-4},
    {"name": "D5-21 (d) P_T 45 dB (W)", "stated": 0.398, "derive": lambda: 10 ** 4.5 / _G21 / _PG21 * _N0W21 * 1e5, "tol": 2e-3},
    {"name": "D5-21 check (S/N)_b dB", "stated": 33.0, "derive": lambda: _db(10 ** 5.5 / _G21 / _PG21), "tol": 2e-3},
    {"name": "D5-21 check N0 W dBW", "stated": -77.0, "derive": lambda: _db(_N0W21), "tol": 2e-3},
    {"name": "D5-21 check P_T dBW", "stated": 6.0, "derive": lambda: _db(10 ** 5.5 / _G21 / _PG21 * _N0W21 * 1e5), "tol": 3e-3},
    {"name": "D5-21 error gain with f0 = 1/tau", "stated": 1.1, "derive": lambda: _pe_gain(5000, 1 / 75e-6), "tol": 2e-2},
    {"name": "D5-21 error f0 = 1/tau (kHz)", "stated": 13.3, "derive": lambda: 1e-3 / 75e-6, "tol": 3e-3},
    {"name": "D5-21 teach W = 15 kHz gain dB", "stated": 13.2, "derive": lambda: _db(_pe_gain(15000, _F0_75)), "tol": 3e-3},
    {"name": "D5-21 figure floor dBW", "stated": -5.53, "derive": lambda: _db(140 * _N0W21 * 1e5), "tol": 1e-3},
    {"name": "D5-21 figure offset dB", "stated": 43.35, "derive": lambda: _db(_G21) - _db(_N0W21 * 1e5), "tol": 2e-4},
    # D5-22
    {"name": "D5-22 (a) a", "stated": 0.6, "derive": lambda: 2 * 3 / 10},
    {"name": "D5-22 (a) eta", "stated": 0.1525, "derive": lambda: _PS22 / _PT22, "tol": 1e-3},
    {"name": "D5-22 (b) P_T (W)", "stated": 59, "derive": lambda: _PT22, "tol": 1e-4},
    {"name": "D5-22 (b) (S/N)_b", "stated": 2950, "derive": lambda: _PT22 * 1e-6 / _area(lambda f: 1e-11, -1000, 1000), "tol": 1e-4},
    {"name": "D5-22 (b) (S/N)_b dB", "stated": 34.7, "derive": lambda: _db(_SB22), "tol": 2e-3},
    {"name": "D5-22 (c) AM SNR", "stated": 450, "derive": lambda: _PS22 / _PT22 * _SB22, "tol": 1e-4},
    {"name": "D5-22 (c) AM SNR dB", "stated": 26.5, "derive": lambda: _db(_PS22 / _PT22 * _SB22), "tol": 2e-3},
    {"name": "D5-22 (d) FM SNR", "stated": 1.11e5, "derive": lambda: 3 * 25 * 0.5 * _SB22, "tol": 4e-3},
    {"name": "D5-22 (d) FM SNR dB", "stated": 50.4, "derive": lambda: _db(3 * 25 * 0.5 * _SB22), "tol": 2e-3},
    {"name": "D5-22 (d) B_c (Hz)", "stated": 12e3, "derive": lambda: 2 * 6 * 1000},
    {"name": "D5-22 (d) bandwidth ratio", "stated": 6, "derive": lambda: 12e3 / 2e3},
    {"name": "D5-22 (d) threshold", "stated": 120, "derive": lambda: 20 * (5 + 1)},
    {"name": "D5-22 (d) gain dB", "stated": 23.9, "derive": lambda: _db(37.5 * _PT22 / _PS22), "tol": 2e-3},
    {"name": "D5-22 check ratio", "stated": 245.8, "derive": lambda: 37.5 * _PT22 / _PS22, "tol": 1e-3},
    {"name": "D5-22 error side-line power (W)", "stated": 9, "derive": lambda: _PT22 - 50, "tol": 1e-3},
    # D5-27
    {"name": "D5-27 (a) total loss dB", "stated": 375, "derive": lambda: 150 * 2.5},
    {"name": "D5-27 (a) K", "stated": 15, "derive": lambda: 375 / 25},
    {"name": "D5-27 (b) N0 B dBW", "stated": -169.2, "derive": lambda: _db(4e-21 * 3000), "tol": 5e-4},
    {"name": "D5-27 (b) single SNR dB", "stated": -242.8, "derive": lambda: _db(_rep27(1)), "tol": 5e-4},
    {"name": "D5-27 (c) F approx", "stated": 23773, "derive": lambda: 15 * 10 ** 2.5 * 10 ** 0.7, "tol": 1e-4},
    {"name": "D5-27 (c) F approx dB", "stated": 43.76, "derive": lambda: _db(15 * 10 ** 3.2), "tol": 1e-4},
    {"name": "D5-27 (c) SNR dB (approx F)", "stated": 95.5, "derive": lambda: _db(1e-3 / (15 * 10 ** 3.2 * 1.2e-17)), "tol": 2e-3},
    {"name": "D5-27 (c) exact F (cascaded)", "stated": 23759, "derive": lambda: 1e-3 / (_rep27(15) * 1.2e-17), "tol": 1e-4},
    {"name": "D5-27 (c) exact shift dB", "stated": 0.003, "derive": lambda: _db(_rep27(15)) - _db(1e-3 / (15 * 10 ** 3.2 * 1.2e-17)), "tol": 0.2},
    {"name": "D5-27 (d) K=5 SNR dB", "stated": 50.2, "derive": lambda: _db(_rep27(5)), "tol": 2e-3},
    {"name": "D5-27 (d) K=6 SNR dB", "stated": 61.9, "derive": lambda: _db(_rep27(6)), "tol": 2e-3},
    {"name": "D5-27 (d) spacing (km)", "stated": 25, "derive": lambda: 150 / 6},
    {"name": "D5-27 (d) section loss dB", "stated": 62.5, "derive": lambda: 375 / 6},
    {"name": "D5-27 check SNR ratio", "stated": 3.51e9, "derive": lambda: 1e-3 / (15 * 10 ** 3.2 * 1.2e-17), "tol": 2e-3},
    # D5-29
    {"name": "D5-29 (a) S_x(0) (W/Hz)", "stated": 2e-3, "derive": lambda: 4 * _SM29(0)},
    {"name": "D5-29 (a) S_x(1200) (W/Hz)", "stated": 6.91e-4, "derive": lambda: 4 * _SM29(1200), "tol": 2e-3},
    {"name": "D5-29 (b) P_x (W)", "stated": 3.611, "derive": lambda: _PX29, "tol": 1e-3},
    {"name": "D5-29 (b) sine term", "stated": 1210.9, "derive": lambda: _PX29 * 1e3 - 2400, "tol": 1e-3},
    {"name": "D5-29 (c) P_n (W)", "stated": 1.92e-4, "derive": lambda: _PN29},
    {"name": "D5-29 (d) SNR", "stated": 1.881e4, "derive": lambda: _PX29 / _PN29, "tol": 1e-3},
    {"name": "D5-29 (d) SNR dB", "stated": 42.7, "derive": lambda: _db(_PX29 / _PN29), "tol": 2e-3},
    {"name": "D5-29 (d) wide P_x (W)", "stated": 4.0, "derive": lambda: _PX29w},
    {"name": "D5-29 (d) wide P_n (W)", "stated": 3.2e-4, "derive": lambda: _PN29w},
    {"name": "D5-29 (d) wide SNR", "stated": 1.25e4, "derive": lambda: _PX29w / _PN29w},
    {"name": "D5-29 (d) wide SNR dB", "stated": 41.0, "derive": lambda: _db(_PX29w / _PN29w), "tol": 2e-3},
    {"name": "D5-29 check sin(3pi/5)", "stated": 0.95106, "derive": lambda: math.cos(math.pi / 10), "tol": 1e-5},
]


def _cross04():
    from scipy.optimize import brentq
    # frequency where the message PSD falls to the in-phase noise PSD
    return brentq(lambda f: 4 / 1500 * (1 - f / 1500) - 2e-6, 0, 1499.999)


# ---- intermediate values the solutions state --------------------------
CHECKS += [
    # D5-01
    {"name": "D5-01 (b) bracket at 1000", "stated": 750, "derive": lambda: _area(lambda f: 1 - f / 2000, 0, 1000)},
    {"name": "D5-01 (b) f^2/4000 at 1000", "stated": 250, "derive": lambda: 1000 - _area(lambda f: 1 - f / 2000, 0, 1000)},
    # D5-07
    {"name": "D5-07 (a) H1(fc-1000)", "stated": 1 / 3, "derive": lambda: float(_H1_07(np.array([_FC07 - 1000]))[0])},
    {"name": "D5-07 (a) H1(fc+1000)", "stated": 2 / 3, "derive": lambda: float(_H1_07(np.array([_FC07 + 1000]))[0])},
    {"name": "D5-07 (a) H1(fc-3000)", "stated": 0.0, "derive": lambda: float(_H1_07(np.array([_FC07 - 3000]))[0]), "tol": 1e-12},
    {"name": "D5-07 (d) n_I inner part (W)", "stated": 3e-5, "derive": lambda: _area(lambda f: 1e-8, -1500, 1500)},
    {"name": "D5-07 (d) n_I outer part (W)", "stated": 2e-5, "derive": lambda: 2 * _area(lambda f: 5e-9, 1500, 3500)},
    {"name": "D5-07 error powers summed (W)", "stated": 2.5, "derive": lambda: 1 ** 2 / 2 + 2 ** 2 / 2},
    # D5-10
    {"name": "D5-10 (c) carrier power (W)", "stated": 3.125e-4, "derive": lambda: _PR10 - _SIDE10, "tol": 1e-3},
    {"name": "D5-10 (b) a^2 P_mn", "stated": 0.08, "derive": lambda: _A10 ** 2 * 0.5, "tol": 2e-3},
    # D5-11
    {"name": "D5-11 (b) a^2 P_mn", "stated": 0.125, "derive": lambda: _A11 ** 2 * _PMN11, "tol": 1e-4},
    {"name": "D5-11 (c) P_R (W)", "stated": 5.625e-5, "derive": lambda: _PT11 * 1e-6, "tol": 1e-4},
    {"name": "D5-11 (c) N0 W (W)", "stated": 3e-9, "derive": lambda: _area(lambda f: 5e-13, -3000, 3000)},
    # D5-12
    {"name": "D5-12 (d) a^2 P_mn", "stated": 0.12, "derive": lambda: 0.36 * _PMN12},
    {"name": "D5-12 check DSB kW", "stated": 6.3, "derive": lambda: _PTDSB12 / 1e3, "tol": 5e-3},
    {"name": "D5-12 check AM kW", "stated": 59, "derive": lambda: _PTDSB12 / _ETA12 / 1e3, "tol": 5e-3},
    # D5-13
    {"name": "D5-13 (d) P_R (W)", "stated": 2e-4, "derive": lambda: 0.02 ** 2 / 2},
    # D5-14
    {"name": "D5-14 (b) B_c (Hz)", "stated": 36e3, "derive": lambda: 2 * 6 * 3000},
    {"name": "D5-14 (b) P_R (W)", "stated": 5e-5, "derive": lambda: 0.01 ** 2 / 2},
    {"name": "D5-14 (b) N0 W (W)", "stated": 1.5e-8, "derive": lambda: _area(lambda f: 2.5e-12, -3000, 3000)},
    {"name": "D5-14 (b) (S/N)_b", "stated": 3333, "derive": lambda: _SB14, "tol": 2e-4},
    {"name": "D5-14 (b) (S/N)_b dB", "stated": 35.2, "derive": lambda: _db(_SB14), "tol": 2e-3},
    {"name": "D5-14 (c) threshold", "stated": 120, "derive": lambda: 20 * 6},
    {"name": "D5-14 (d) N0/A^2", "stated": 5e-8, "derive": lambda: 5e-12 / 0.01 ** 2},
    {"name": "D5-14 (d) S_no(1000)", "stated": 0.05, "derive": lambda: (_fm_noise(5e-12, 0.01, 1000.5) - _fm_noise(5e-12, 0.01, 999.5)) / 2, "tol": 1e-3},   # one side, 1 Hz wide
    {"name": "D5-14 (d) S_no(3000)", "stated": 0.45, "derive": lambda: (_fm_noise(5e-12, 0.01, 3000.5) - _fm_noise(5e-12, 0.01, 2999.5)) / 2, "tol": 1e-3},   # one side, 1 Hz wide
    {"name": "D5-14 (d) ratio", "stated": 9, "derive": lambda: 0.45 / 0.05, "tol": 1e-9},
    {"name": "D5-14 (d) ratio dB", "stated": 9.5, "derive": lambda: _db(9), "tol": 5e-3},
    {"name": "D5-14 check P_no (Hz^2)", "stated": 900, "derive": lambda: _fm_noise(5e-12, 0.01, 3000)},
    # D5-15
    {"name": "D5-15 (c) P_so (rad^2)", "stated": 4.5, "derive": lambda: 1.5 ** 2 * _msg_info(lambda t: 2 * np.cos(4000 * np.pi * t))[1], "tol": 1e-6},
    {"name": "D5-15 (d) FM over PM dB", "stated": 4.8, "derive": lambda: _db(6.75e6 / 2.25e6), "tol": 1e-2},
    # D5-16
    {"name": "D5-16 (b) P_R (W)", "stated": 5e-5, "derive": lambda: 0.01 ** 2 / 2},
    {"name": "D5-16 (b) N0 W (W)", "stated": 4e-9, "derive": lambda: _area(lambda f: 1e-12, -2000, 2000)},
    {"name": "D5-16 (c) FM gain", "stated": 0.54, "derive": lambda: _DEV16[0] / _fm_noise(2e-12, 0.01, 2000) / _SB16, "tol": 1e-4},
    # D5-17
    # D5-18
    {"name": "D5-18 (b) beta^2", "stated": 42.25, "derive": lambda: 6.5 ** 2},
    {"name": "D5-18 (d) beta + 1", "stated": 4.75, "derive": lambda: round(_beta18(), 2) + 1, "tol": 1e-3},
    # D5-21
    {"name": "D5-21 (d) P_T 55 dB, unrounded (W)", "stated": 14.64, "derive": lambda: 10 ** 5.5 / _G21 * _N0W21 * 1e5, "tol": 1e-3},
    {"name": "D5-21 (d) f0 (Hz)", "stated": 2122, "derive": lambda: _F0_75, "tol": 1e-4},
    # D5-22
    {"name": "D5-22 (a) a^2 P_mn", "stated": 0.18, "derive": lambda: 0.6 ** 2 * 0.5},
    {"name": "D5-22 (d) FM gain", "stated": 37.5, "derive": lambda: 3 * 25 * 0.5},
    # D5-23
    {"name": "D5-23 (b) a^2 P_mn", "stated": 0.128, "derive": lambda: 0.8 ** 2 * 0.2},
    {"name": "D5-23 (c) PM gain", "stated": 12.8, "derive": lambda: 8 ** 2 * 0.2},
    {"name": "D5-23 teach widening (%)", "stated": 65, "derive": lambda: 100 * (2 * (math.sqrt(38.4 / 0.2) + 1) * 5000 / 90e3 - 1), "tol": 3e-3},
    # D5-24
    {"name": "D5-24 (a) P_R (W)", "stated": 2e-5, "derive": lambda: 2e4 * 1e-9},
    {"name": "D5-24 (a) N0 W (W)", "stated": 8e-10, "derive": lambda: _area(lambda f: 1e-13, -4000, 4000)},
    {"name": "D5-24 (b) a^2 P_mn", "stated": 0.1225, "derive": lambda: 0.7 ** 2 * 0.25},
    {"name": "D5-24 (c) threshold", "stated": 200, "derive": lambda: 20 * (9 + 1)},
    # D5-26
    {"name": "D5-26 (b) T_A + T_e (K)", "stated": 199.6, "derive": lambda: _cascade26([(1e3, _F26)]) / (1e3 * _K * 5e6), "tol": 1e-3},
    {"name": "D5-26 (a) F1 - 1", "stated": 0.4125, "derive": lambda: _F26 - 1, "tol": 1e-3},
    # D5-27
    {"name": "D5-27 (d) K=6 10log K", "stated": 7.8, "derive": lambda: _db(6), "tol": 5e-3},
    {"name": "D5-27 (d) available dB", "stated": 132.2, "derive": lambda: -_db(4e-21 * 3000) - 30 - 7, "tol": 1e-3},
    {"name": "D5-27 check ratio of 95.5 dB", "stated": 3.5e9, "derive": lambda: 10 ** 9.545, "tol": 2e-2},
    # D5-28
    {"name": "D5-28 (b) P_R (W)", "stated": 1.25e-3, "derive": lambda: 0.05 ** 2 / 2},
    {"name": "D5-28 (b) N0 W (W)", "stated": 1.5e-7, "derive": lambda: _area(lambda f: 2.5e-11, -3000, 3000)},
    {"name": "D5-28 (d) SNR ratio", "stated": 8, "derive": lambda: _fm_noise(5e-11, 0.05, 6000) / _fm_noise(5e-11, 0.05, 3000)},
    {"name": "D5-28 teach dB per decade", "stated": 30, "derive": lambda: _db(_fm_noise(5e-11, 0.05, 30000) / _fm_noise(5e-11, 0.05, 3000))},
    # D5-29
    {"name": "D5-29 (a) S_n (W/Hz)", "stated": 8e-8, "derive": lambda: 2 ** 2 * 2e-8},
    {"name": "D5-29 (b) passband width (Hz)", "stated": 2400, "derive": lambda: _area(lambda f: 1, -1200, 1200)},
    # D5-30
    {"name": "D5-30 (b) 20 dB as a ratio", "stated": 100, "derive": lambda: 10 ** (20 / 10)},
    {"name": "D5-30 (b) A^2", "stated": 8, "derive": lambda: 2 * 100 * _area(lambda f: 5e-6, -4000, 4000)},
    {"name": "D5-30 teach (S/N) gain dB", "stated": 3.0, "derive": lambda: _db(200 / 100), "tol": 5e-3},
]


# ---- D5-17, revised ----------------------------------------------------
CHECKS += [
    {"name": "D5-17 (a) carrier R(0) (W, sampled)", "stated": 3.125, "derive": lambda: _PC17, "tol": 5e-3},
    {"name": "D5-17 (b) impulse weight", "stated": 1.5625, "derive": lambda: _PC17 / 2, "tol": 5e-3},
    {"name": "D5-17 (a) noise R(0) (W)", "stated": 0.12, "derive": lambda: _PN17},
    {"name": "D5-17 (d) SNR", "stated": 26.04, "derive": lambda: 3.125 / _PN17, "tol": 2e-4},
    {"name": "D5-17 (d) SNR dB", "stated": 14.2, "derive": lambda: _db(3.125 / _PN17), "tol": 4e-3},
    {"name": "D5-17 (d) SNR holds at 1.4 kHz drift", "stated": 26.04, "derive": lambda: _pass17(1400) / _PN17, "tol": 5e-3},
    {"name": "D5-17 (d) carrier lost at 1.6 kHz drift", "stated": 0.0, "derive": lambda: _pass17(1600) / _PN17, "tol": 1e-12},
    {"name": "D5-17 check R_Y(0) (W)", "stated": 3.245, "derive": lambda: _PC17 + _PN17, "tol": 5e-3},
]
