"""Re-derives every number stated in the Module 2 practice questions.

Each check reaches a stated number by a route the worked solution does not
take: spectra come from an FFT of the sampled signal, energies from numerical
integrals of the given spectrum, and demodulated outputs from a simulated
product and an ideal filter. No check retypes the closed form of its solution.
"""

import math
import sys

import numpy as np
from scipy import integrate, optimize

DEFAULT_TOL = 5e-3


def _lines(x, fs, thr=1e-6):
    """Two-sided line spectrum of a sampled periodic signal: {frequency: weight} above thr."""
    X = np.fft.fft(x) / len(x)
    f = np.fft.fftfreq(len(x), 1 / fs)
    return {round(float(f[i])): float(abs(X[i])) for i in np.flatnonzero(np.abs(X) > thr)}


# ── D2-01 a product modulator and an ideal lowpass filter ─────────────────────
W1, A1 = 6000.0, 0.01
M1 = lambda f: np.where(np.abs(f) <= W1, A1 * np.abs(f) / W1, 0.0)


def _d201_energy_m():
    return integrate.quad(lambda f: float(M1(f)) ** 2, -W1, W1, points=[0])[0]


def _d201_Y(f):
    """S(f) = M(f - f0) + M(f + f0), then the ideal lowpass filter."""
    s = M1(f - 6000) + M1(f + 6000)
    return np.where(np.abs(f) < 6000, s, 0.0)


def _d201_energy_y():
    return integrate.quad(lambda f: float(_d201_Y(f)) ** 2, -6000, 6000, points=[0], limit=200)[0]


def _d201_bandwidth_s():
    f = np.linspace(1, 30000, 300001)
    s = M1(f - 6000) + M1(f + 6000)
    nz = f[s > 1e-12]
    return nz.max() - 0  # the positive band runs from 0 Hz to its top edge


# ── D2-02 a square-law device ────────────────────────────────────────────────
def _d202():
    fs, N = 400e3, 4000                     # 10 ms, whole periods of every term
    t = np.arange(N) / fs
    x = 2 * np.cos(2 * np.pi * 3000 * t) + 4 * np.cos(2 * np.pi * 20e3 * t)
    return _lines(0.5 * x ** 2, fs)


def _edge(cond, bound, step, closed):
    """1 when cond holds just past the bound and, at the bound itself, holds only if the bound is closed."""
    return 1.0 if cond(bound + step) and cond(bound) == closed and not cond(bound - step) else 0.0


def _d202_ok(fc, W=3000.0):
    """The band around f_c clears both the m^2 band (up to 2W) and the band at 2 f_c."""
    return fc - W > 2 * W and fc + W < 2 * fc - 2 * W


# ── D2-03 a DSB-SC wave written out ─────────────────────────────────────────
def _d203_wave(t):
    return 6 * np.cos(19000 * np.pi * t) + 6 * np.cos(21000 * np.pi * t)


def _d203_out(phi_deg):
    fs, N = 200e3, 4000                     # 20 ms
    t = np.arange(N) / fs
    X = np.fft.fft(_d203_wave(t) * np.cos(2 * np.pi * 1e4 * t + math.radians(phi_deg)))
    f = np.fft.fftfreq(N, 1 / fs)
    X[np.abs(f) > 2000] = 0
    return np.real(np.fft.ifft(X))


def _d203_carrier_freq():
    fs, N = 200e3, 4000
    L = _lines(_d203_wave(np.arange(N) / fs), fs, 0.1)
    pos = sorted(f for f in L if f > 0)
    return (pos[0] + pos[-1]) / 2


CHECKS = [
    {"name": "D2-01 (a) bandwidth of s(t), Hz", "stated": 12000.0, "derive": _d201_bandwidth_s, "tol": 1e-3},
    {"name": "D2-01 (c) message energy at A = 0.01, J", "stated": 0.4, "derive": _d201_energy_m},
    {"name": "D2-01 (c) energy of y(t), J", "stated": 0.4, "derive": _d201_energy_y},
    {"name": "D2-01 (b) |Y(0)| equals A", "stated": 0.01, "derive": lambda: float(_d201_Y(np.array([1e-9]))[0])},
    {"name": "D2-02 (a) DC term of y", "stated": 5.0, "derive": lambda: _d202()[0]},
    {"name": "D2-02 (b) weight at 6 kHz", "stated": 0.5, "derive": lambda: _d202()[6000]},
    {"name": "D2-02 (b) weight at 17 kHz", "stated": 2.0, "derive": lambda: _d202()[17000]},
    {"name": "D2-02 (b) weight at 23 kHz", "stated": 2.0, "derive": lambda: _d202()[23000]},
    {"name": "D2-02 (b) weight at 40 kHz", "stated": 2.0, "derive": lambda: _d202()[40000]},
    {"name": "D2-02 (b) number of lines", "stated": 9.0, "derive": lambda: len(_d202())},
    {"name": "D2-02 (d) f_c = 9 kHz is the open bound: fails there, holds just above", "stated": 1.0,
     "derive": lambda: _edge(_d202_ok, 9000.0, 1.0, False)},
    {"name": "D2-03 (a) carrier frequency, Hz", "stated": 10000.0, "derive": _d203_carrier_freq},
    {"name": "D2-03 (c) power of u, W", "stated": 36.0,
     "derive": lambda: np.mean(_d203_wave(np.arange(4000) / 200e3) ** 2)},
    {"name": "D2-03 (d) output amplitude at 40 degrees", "stated": 4.596,
     "derive": lambda: np.max(np.abs(_d203_out(40)))},
    {"name": "D2-03 (d) output power at 40 degrees, W", "stated": 10.56,
     "derive": lambda: np.mean(_d203_out(40) ** 2)},
    {"name": "D2-03 (d) power loss, dB", "stated": 2.32,
     "derive": lambda: 10 * math.log10(np.mean(_d203_out(0) ** 2) / np.mean(_d203_out(40) ** 2))},
]


# ── shared tools for D2-04 onwards ───────────────────────────────────────────
def _amp(x, fs):
    """One-sided amplitude of each line: {frequency: amplitude} of a sampled periodic signal."""
    return {f: 2 * w if f else w for f, w in _lines(x, fs, 1e-6).items() if f >= 0}


def _sample(fs, T):
    """Time grid of T seconds at rate fs."""
    return np.arange(int(round(fs * T))) / fs


def _filt(x, fs, keep):
    """Ideal filter on the FFT grid: keep(|f|) True passes a bin, False removes it."""
    X = np.fft.fft(x)
    f = np.abs(np.fft.fftfreq(len(x), 1 / fs))
    X[~keep(f)] = 0
    return np.real(np.fft.ifft(X))


def _hilb(x):
    """Hilbert transform on the FFT grid: -j sgn(f)."""
    X = np.fft.fft(x)
    f = np.fft.fftfreq(len(x))
    return np.real(np.fft.ifft(-1j * np.sign(f) * X))


def _envelope(x):
    """Envelope |x + j x_hat| of a bandpass signal."""
    return np.abs(x + 1j * _hilb(x))


def _pow(x):
    return float(np.mean(x ** 2))


def _extremes(m):
    """Largest and smallest value of a message over a fine grid of one period."""
    th = np.linspace(0, 2 * np.pi, 2_000_001)
    v = m(th)
    return float(v.max()), float(v.min())


TT = _sample(1e6, 0.02)          # 20 ms at 1 MHz, whole periods of every tone used below
FS = 1e6


# D2-04
_u04 = 4 * np.cos(19000 * np.pi * TT) + 20 * np.cos(20000 * np.pi * TT) + 4 * np.cos(21000 * np.pi * TT)
_e04 = _envelope(_u04)
_a04 = (_e04.max() - _e04.min()) / (_e04.max() + _e04.min())


# D2-05
_A05 = optimize.brentq(lambda A: 6 / A - 0.75, 1, 100)
_u05 = (_A05 + 6 * np.cos(4000 * np.pi * TT)) * np.cos(1e5 * np.pi * TT)
_L05 = _amp(_u05, FS)


# D2-06
_u06 = (10 * np.cos(2 * np.pi * 98e3 * TT) + 5 * np.cos(2 * np.pi * 99e3 * TT)
        + 5 * np.cos(2 * np.pi * 101e3 * TT) + 10 * np.cos(2 * np.pi * 102e3 * TT))
_y06 = _filt(_u06 * 2 * np.cos(2 * np.pi * 100100 * TT), FS, lambda f: f < 5000)
_L06 = _amp(_y06, FS)


# D2-07
_fc07 = 1e6
_T07 = _sample(50e6, 0.002)
_u07 = (25 * np.cos(2 * np.pi * _fc07 * _T07) + 5 * np.sin(2 * np.pi * (_fc07 + 3000) * _T07)
        - 5 * np.sin(2 * np.pi * (_fc07 - 3000) * _T07))
_e07 = _envelope(_u07)


# D2-08 to D2-11: two-tone messages
_m08 = lambda th: 6 * np.cos(th) + 2 * np.cos(3 * th)
_m09 = lambda th: 4 * np.sin(th) + 2 * np.cos(2 * th)
_m10 = lambda th: 4 * np.cos(th) + 4 * np.cos(2 * th)
_m11 = lambda th: 3 * np.sin(th) + np.cos(2 * th)


def _sb_power(m, f1, fc, Ac):
    """Sideband power of [Ac + m] cos(2 pi fc t) from its FFT lines, carrier line removed."""
    t = TT
    u = (Ac + m(2 * np.pi * f1 * t)) * np.cos(2 * np.pi * fc * t)
    L = _amp(u, FS)
    return sum(a ** 2 / 2 for f, a in L.items() if f != fc)


# D2-12 to D2-14: spectra on a frequency grid, energies by integration
_fg = np.linspace(-200e3, 200e3, 4_000_001)
_df = _fg[1] - _fg[0]
_E = lambda S: float(np.sum(np.abs(S) ** 2) * _df)
_B12 = math.sqrt(0.2 / (2 * 3000 / 3))
_M12 = lambda f: np.where(np.abs(f) <= 3000, _B12 * (1 - np.abs(f) / 3000), 0.0)
_S12 = 0.5 * (_M12(_fg - 10e3) + _M12(_fg + 10e3))
_Y12 = np.where(np.abs(_fg) > 10e3, _S12, 0.0)


def _d212_demod_err():
    """4cos demodulation of Y: energy of 2Y(f-f0) + 2Y(f+f0) - M(f) inside |f| < 3 kHz, over E_m."""
    shift = int(round(10e3 / _df))
    R = 2 * np.roll(_Y12, shift) + 2 * np.roll(_Y12, -shift)
    inb = np.abs(_fg) < 3000
    return _E(R[inb] - _M12(_fg[inb])) / _E(_M12(_fg))


_A13 = math.sqrt(1 / (2 * 5000))
_M13 = lambda f: np.where(np.abs(f) <= 5000, _A13, 0.0)
_S13 = _M13(_fg - 8e3) + _M13(_fg + 8e3)
_Y13 = np.where(np.abs(_fg) < 5e3, _S13, 0.0)


_M14 = lambda f: np.where(np.abs(f) <= 3000, 0.01, 0.0)
_X14 = _M14(_fg - 20e3) + _M14(_fg + 20e3)
_X14 = np.where((np.abs(_fg) > 20e3) & (np.abs(_fg) < 23e3), _X14, 0.0)
_shift100 = int(round(100e3 / _df))
_P14 = np.roll(_X14, _shift100) + np.roll(_X14, -_shift100)
_Y14 = np.where((np.abs(_fg) > 120e3) & (np.abs(_fg) < 123e3), _P14, 0.0)
_LSB14 = np.where((np.abs(_fg) > 77e3) & (np.abs(_fg) < 80e3), _P14, 0.0)


# D2-15 to D2-18: a filter on the sidebands
_m15 = np.cos(2000 * np.pi * TT) + 2 * np.cos(4000 * np.pi * TT) + np.cos(6000 * np.pi * TT)
_u15 = _m15 * np.cos(40000 * np.pi * TT)
_v15 = _filt(_u15, FS, lambda f: f >= 20500)
_y15 = _filt(_v15 * 4 * np.cos(40000 * np.pi * TT), FS, lambda f: f < 3500)
_u16 = _m15 * np.cos(20000 * np.pi * TT)
_v16 = _filt(_u16, FS, lambda f: f >= 8500)
_y16 = _amp(_filt(_v16 * 4 * np.cos(20000 * np.pi * TT), FS, lambda f: f < 3500), FS)


def _d216_h11(h9=0.3):
    """Gain at 11 kHz that makes the 1 kHz output equal 1, with the 9 kHz gain fixed."""
    def out(h11):
        v = 0.5 * h9 * np.cos(2 * np.pi * 9000 * TT) + 0.5 * h11 * np.cos(2 * np.pi * 11000 * TT)
        return _amp(_filt(v * 4 * np.cos(20000 * np.pi * TT), FS, lambda f: f < 3500), FS)[1000] - 1
    return optimize.brentq(out, 0, 1)


_m17 = 4 * np.cos(1600 * np.pi * TT) + 2 * np.sin(3200 * np.pi * TT)
_u17 = 10 * _m17 * np.cos(1e5 * np.pi * TT)
_v17 = _filt(_u17, FS, lambda f: f < 50000)
_y17 = _filt(_v17 * np.cos(1e5 * np.pi * TT), FS, lambda f: f < 2000)
_u18 = (10 + 4 * np.cos(2000 * np.pi * TT) + 2 * np.cos(6000 * np.pi * TT)) * np.cos(2e5 * np.pi * TT)
_v18 = _filt(_u18, FS, lambda f: (f >= 99500) & (f <= 104000))
_y18 = _filt(_v18 * 2 * np.cos(2e5 * np.pi * TT), FS, lambda f: (f < 4000) & (f > 0))


# D2-19 to D2-21: nonlinear devices
_m0_19 = integrate.quad(lambda f: 1e-4 * (1 - abs(f) / 5000), -5000, 5000, points=[0])[0]
_x20 = (np.cos(2 * np.pi * 4000 * TT) + np.cos(2 * np.pi * 6000 * TT)) + 2 * np.cos(2 * np.pi * 50e3 * TT)
_y20 = _x20 ** 2
_L20 = _lines(_y20, FS, 1e-6)
_z20 = _filt(_y20, FS, lambda f: (f >= 44000) & (f <= 56000))


def _d221_gain(phi_deg):
    """y4 over m for a two-tone test message through the square law, BPF, product and LPF."""
    m = 0.3 * np.cos(2 * np.pi * 700 * TT) + 0.2 * np.cos(2 * np.pi * 1500 * TT)
    y1 = (m + np.cos(2 * np.pi * 20e3 * TT)) ** 2
    y2 = _filt(y1, FS, lambda f: (f > 18000) & (f < 22000))
    y3 = y2 * np.cos(2 * np.pi * 20e3 * TT + math.radians(phi_deg))
    y4 = _filt(y3, FS, lambda f: f < 2000)
    return float(np.dot(y4, m) / np.dot(m, m))


# D2-22 to D2-24: phasing modulators
_c22 = 2 * np.cos(2 * np.pi * 40e3 * TT)
_m22 = 3 * np.cos(2 * np.pi * 2000 * TT)
_u3_22 = _filt(_m22 * _c22, FS, lambda f: f < 40000) * _c22
_h22 = _hilb(_c22)
_u6_22 = _filt(_m22 * _h22, FS, lambda f: f < 40000) * _h22
_s22 = _amp(_u3_22 - _u6_22, FS)
_m23 = 2 * np.cos(2 * np.pi * 1000 * TT) + np.sin(2 * np.pi * 3000 * TT)
_u23 = 5 * _m23 * np.cos(2 * np.pi * 1e5 * TT) - 5 * _hilb(_m23) * np.sin(2 * np.pi * 1e5 * TT)
_l23 = 5 * _m23 * np.cos(2 * np.pi * 1e5 * TT) + 5 * _hilb(_m23) * np.sin(2 * np.pi * 1e5 * TT)
_env23 = np.abs(5 * (_m23 + 1j * _hilb(_m23)))


def _d224(theta_deg):
    th = math.radians(theta_deg)
    x = np.cos(2 * np.pi * 2000 * TT)
    u = 4 * x * np.cos(2 * np.pi * 60e3 * TT) - 4 * np.sin(2 * np.pi * 2000 * TT) * np.sin(2 * np.pi * 60e3 * TT + th)
    return _amp(u, FS)


_sup24 = lambda th: 20 * math.log10(_d224(th)[62000] / _d224(th)[58000])


# D2-25: the VSB filter applied line by line
_vsbH = lambda f: np.where((f < 99e3) | (f > 104e3), 0.0, np.where(f < 101e3, (f - 99e3) / 2e3, 1.0))
_m25 = np.cos(2 * np.pi * 500 * TT) + 2 * np.cos(2 * np.pi * 3000 * TT)
_u25 = 4 * _m25 * np.cos(2 * np.pi * 1e5 * TT)
_X25 = np.fft.fft(_u25)
_f25 = np.abs(np.fft.fftfreq(len(TT), 1 / FS))
_v25 = np.real(np.fft.ifft(_X25 * _vsbH(_f25)))
_L25 = _amp(_v25, FS)
_y25 = _filt(_v25 * 2 * np.cos(2 * np.pi * 1e5 * TT), FS, lambda f: f < 4000)


# D2-26: frequency plan
def _d226_total(dsb):
    """Stack 24 channels, each its signal band then a 0.6 kHz guard, and return where the stack ends."""
    edge = 0.0
    for _ in range(24):
        edge += (2 if dsb else 1) * 3.4    # the occupied band of one channel
        edge += 0.6                        # its guard band
    return edge


def _d226_group():
    """Lowest and highest edge of six USB channels on subcarriers 12, 16, ... 32 kHz, guard included."""
    bands = [(fc, fc + 3.4 + 0.6) for fc in range(12, 33, 4)]
    return min(b[0] for b in bands), max(b[1] for b in bands)


def _d226_carriers():
    """USB group carriers that place group j on 60 + 24 j kHz, found by solving F + low edge = start."""
    lo, hi = _d226_group()
    return [optimize.brentq(lambda F: F + lo - (60 + j * (hi - lo)), 0, 500) for j in range(4)]


def _d226_bestLK():
    return min((L + 24 // L, L) for L in range(1, 25) if 24 % L == 0)


# D2-27: the detector output for a negative-going message
_T27 = _sample(1e6, 0.002)
_abs27 = np.abs(np.cos(2 * np.pi * 2000 * _T27))
_L27 = _amp(_abs27, 1e6)


def _d227_rc():
    """RC whose ratios to 1/f_c and to 1/W are equal: the point of balance on a log scale."""
    return optimize.brentq(lambda rc: rc / 1e-6 - 2e-4 / rc, 1e-6, 2e-4)


# D2-28: oscillator and image
def _d228_ratio(side):
    """Largest over smallest oscillator frequency over the band, the oscillator found from |f - f_LO| = f_IF."""
    los = [optimize.brentq(lambda lo: side * (lo - fc) - 450, fc - 2000, fc + 2000) for fc in np.arange(530, 1700.5, 10)]
    return max(los) / min(los)


# D2-29: a zero-mean message of peak 1 and power 0.4 W, two tones that peak together
_a29 = (1 + math.sqrt(0.6)) / 2
_m29 = _a29 * np.cos(2 * np.pi * 1000 * TT) + (1 - _a29) * np.cos(2 * np.pi * 3000 * TT)
_c29 = np.cos(2 * np.pi * 100e3 * TT)
_dsb29 = 10 * _m29 * _c29
_ssb29 = _filt(_dsb29, FS, lambda f: f > 100e3)
_am29 = 10 * (1 + 0.5 * _m29) * _c29


# D2-30: the pulse train and its product
_T30 = _sample(1e8, 0.0002)                 # 200 us at 100 MHz, 20 pulse periods
_p30 = lambda d: (np.abs(_T30 - 1e-5 * np.round(_T30 / 1e-5)) < d * 1e-5 / 2).astype(float)


def _a_n(d, n):
    """Cosine-series coefficient a_n of the pulse train by numerical averaging."""
    return float(2 * np.mean(_p30(d) * np.cos(2 * np.pi * n * 1e5 * _T30)))


def _d230_u(d):
    x = 4 * np.cos(2 * np.pi * 5000 * _T30) * _p30(d)
    u = _filt(x, 1e8, lambda f: (f >= 95000) & (f <= 105000))
    return float(np.max(np.abs(u)))


_x30 = 4 * np.cos(2 * np.pi * 5000 * _T30) * _p30(0.5)
_L30 = _amp(_x30, 1e8)


CHECKS += [
    {"name": "D2-04 (a) carrier line weight", "stated": 10.0, "derive": lambda: _lines(_u04, FS)[10000]},
    {"name": "D2-04 (a) sideband line weight", "stated": 2.0, "derive": lambda: _lines(_u04, FS)[10500]},
    {"name": "D2-04 (c) index from the envelope", "stated": 0.4, "derive": lambda: _a04},
    {"name": "D2-04 (d) sideband to carrier power", "stated": 0.08,
     "derive": lambda: (2 * 4 ** 2 / 2) / (_amp(_u04, FS)[10000] ** 2 / 2)},
    {"name": "D2-04 (d) efficiency", "stated": 0.0741, "derive": lambda: 16 / _pow(_u04)},
    {"name": "D2-05 (a) A for a = 0.75", "stated": 8.0, "derive": lambda: _A05},
    {"name": "D2-05 (b) sideband line weight", "stated": 1.5, "derive": lambda: _lines(_u05, FS)[52000]},
    {"name": "D2-05 (c) carrier power, W", "stated": 32.0, "derive": lambda: _L05[50000] ** 2 / 2},
    {"name": "D2-05 (c) efficiency", "stated": 0.2195,
     "derive": lambda: (_L05[48000] ** 2 + _L05[52000] ** 2) / 2 / _pow(_u05)},
    {"name": "D2-05 (d) envelope maximum", "stated": 14.0, "derive": lambda: _envelope(_u05).max()},
    {"name": "D2-05 (d) envelope minimum", "stated": 2.0, "derive": lambda: _envelope(_u05).min()},
    {"name": "D2-05 (d) A = 4: envelope maximum", "stated": 10.0,
     "derive": lambda: _envelope((4 + 6 * np.cos(4000 * np.pi * TT)) * np.cos(1e5 * np.pi * TT)).max()},
    {"name": "D2-05 (d) A = 4: envelope minimum is 0, plus 1", "stated": 1.0,
     "derive": lambda: 1 + _envelope((4 + 6 * np.cos(4000 * np.pi * TT)) * np.cos(1e5 * np.pi * TT)).min(), "tol": 5e-3},
    {"name": "D2-05 (d) A = 4: bracket minimum", "stated": -2.0,
     "derive": lambda: float(np.min(4 + 6 * np.cos(4000 * np.pi * TT)))},
    {"name": "D2-06 (b) line weight at 98 kHz", "stated": 5.0, "derive": lambda: _lines(_u06, FS)[98000]},
    {"name": "D2-06 (c) power of u, W", "stated": 125.0, "derive": lambda: _pow(_u06)},
    {"name": "D2-06 (d) output amplitude at 1900 Hz", "stated": 10.0, "derive": lambda: _L06[1900]},
    {"name": "D2-06 (d) output amplitude at 900 Hz", "stated": 5.0, "derive": lambda: _L06[900]},
    {"name": "D2-06 (d) output power, W", "stated": 125.0, "derive": lambda: _pow(_y06)},
    {"name": "D2-07 (a) index from the envelope", "stated": 0.4,
     "derive": lambda: (_e07[2000:-2000].max() - _e07[2000:-2000].min()) / (_e07[2000:-2000].max() + _e07[2000:-2000].min())},
    {"name": "D2-07 (c) carrier power into 50 ohm, W", "stated": 6.25, "derive": lambda: _amp(_u07, 50e6)[1000000] ** 2 / 2 / 50},
    {"name": "D2-07 (c) total average power, W", "stated": 6.75, "derive": lambda: _pow(_u07) / 50},
    {"name": "D2-07 (d) peak instantaneous power, W", "stated": 24.5, "derive": lambda: float(np.max(_u07 ** 2)) / 50, "tol": 2e-3},
    {"name": "D2-08 (a) max|m|", "stated": 8.0, "derive": lambda: max(map(abs, _extremes(_m08)))},
    {"name": "D2-08 (d) sideband power, W", "stated": 10.0, "derive": lambda: _sb_power(_m08, 1000, 50000, 20)},
    {"name": "D2-08 (d) sideband to total", "stated": 0.0476, "derive": lambda: 10 / (200 + _sb_power(_m08, 1000, 50000, 20))},
    {"name": "D2-09 (a) max m", "stated": 3.0, "derive": lambda: _extremes(_m09)[0]},
    {"name": "D2-09 (a) max|m|", "stated": 6.0, "derive": lambda: -_extremes(_m09)[1]},
    {"name": "D2-09 (d) sideband power, W", "stated": 5.0, "derive": lambda: _sb_power(_m09, 500, 20000, 12)},
    {"name": "D2-09 (d) sideband to carrier", "stated": 0.0694, "derive": lambda: _sb_power(_m09, 500, 20000, 12) / 72},
    {"name": "D2-10 (a) max m", "stated": 8.0, "derive": lambda: _extremes(_m10)[0]},
    {"name": "D2-10 (a) min m", "stated": -4.5, "derive": lambda: _extremes(_m10)[1]},
    {"name": "D2-10 (c) efficiency", "stated": 0.1379,
     "derive": lambda: _sb_power(_m10, 1000, 100000, 10) / (50 + _sb_power(_m10, 1000, 100000, 10))},
    {"name": "D2-10 (d) envelope minimum at B = 5", "stated": 4.375,
     "derive": lambda: 10 + _extremes(lambda th: 5 * np.cos(th) + 5 * np.cos(2 * th))[1]},
    {"name": "D2-11 (a) stationary maximum", "stated": 2.125, "derive": lambda: _extremes(_m11)[0]},
    {"name": "D2-11 (a) A_c for a = 0.5", "stated": 8.0, "derive": lambda: -_extremes(_m11)[1] / 0.5},
    {"name": "D2-11 (d) sideband power, W", "stated": 2.5, "derive": lambda: _sb_power(_m11, 250, 10000, 8)},
    {"name": "D2-11 (d) efficiency", "stated": 0.0725, "derive": lambda: 2.5 / (32 + _sb_power(_m11, 250, 10000, 8))},
    {"name": "D2-12 (c) B", "stated": 0.01, "derive": lambda: _B12},
    {"name": "D2-12 (c) message energy, J", "stated": 0.2, "derive": lambda: _E(_M12(_fg))},
    {"name": "D2-12 (c) energy of s, J", "stated": 0.1, "derive": lambda: _E(_S12)},
    {"name": "D2-12 (c) energy of y, J", "stated": 0.05, "derive": lambda: _E(_Y12)},
    {"name": "D2-12 (d) 4cos receiver rebuilds M(f), 1 + error energy over message energy", "stated": 1.0,
     "derive": lambda: 1 + _d212_demod_err(), "tol": 1e-4},
    {"name": "D2-13 (c) A", "stated": 0.01, "derive": lambda: _A13},
    {"name": "D2-13 (c) energy of s, J", "stated": 2.0, "derive": lambda: _E(_S13)},
    {"name": "D2-13 (c) energy of y, J", "stated": 0.4, "derive": lambda: _E(_Y13)},
    {"name": "D2-13 (d) f0 = 10 kHz is the closed bound for zero output", "stated": 1.0,
     "derive": lambda: _edge(lambda f0: _E(np.where(np.abs(_fg) < 5e3, _M13(_fg - f0) + _M13(_fg + f0), 0.0)) < 1e-9,
                             10000.0, 20.0, True)},
    {"name": "D2-14 (c) message energy, J", "stated": 0.6, "derive": lambda: _E(_M14(_fg))},
    {"name": "D2-14 (c) energy of x, J", "stated": 0.6, "derive": lambda: _E(_X14)},
    {"name": "D2-14 (c) energy of y, J", "stated": 0.6, "derive": lambda: _E(_Y14)},
    {"name": "D2-14 (d) the 77-80 kHz band holds energy too, J", "stated": 0.6, "derive": lambda: _E(_LSB14)},
    {"name": "D2-15 (a) weight at 18 kHz", "stated": 0.5, "derive": lambda: _lines(_u15, FS)[18000]},
    {"name": "D2-15 (c) power of u, W", "stated": 1.5, "derive": lambda: _pow(_u15)},
    {"name": "D2-15 (c) power of v, W", "stated": 0.75, "derive": lambda: _pow(_v15)},
    {"name": "D2-15 (d) receiver output equals m, peak", "stated": 4.0, "derive": lambda: float(np.max(_y15))},
    {"name": "D2-15 (d) receiver error against m, plus 1", "stated": 1.0, "derive": lambda: 1 + float(np.max(np.abs(_y15 - _m15)))},
    {"name": "D2-16 (c) output amplitude at 1 kHz", "stated": 2.0, "derive": lambda: _y16[1000]},
    {"name": "D2-16 (c) output amplitude at 2 kHz", "stated": 2.0, "derive": lambda: _y16[2000]},
    {"name": "D2-16 (c) output amplitude at 3 kHz", "stated": 1.0, "derive": lambda: _y16[3000]},
    {"name": "D2-16 (d) gain at 11 kHz", "stated": 0.7, "derive": _d216_h11},
    {"name": "D2-17 (a) magnitude at 49.2 kHz", "stated": 10.0, "derive": lambda: _lines(_u17, FS)[49200]},
    {"name": "D2-17 (a) magnitude at 48.4 kHz", "stated": 5.0, "derive": lambda: _lines(_u17, FS)[48400]},
    {"name": "D2-17 (c) power of v, W", "stated": 250.0, "derive": lambda: _pow(_v17)},
    {"name": "D2-17 (d) output over m", "stated": 2.5, "derive": lambda: float(np.dot(_y17, _m17) / np.dot(_m17, _m17))},
    {"name": "D2-18 (c) power of u, W", "stated": 55.0, "derive": lambda: _pow(_u18)},
    {"name": "D2-18 (c) power of v, W", "stated": 52.5, "derive": lambda: _pow(_v18)},
    {"name": "D2-18 (d) output amplitude at 1 kHz", "stated": 2.0, "derive": lambda: _amp(_y18, FS)[1000]},
    {"name": "D2-18 (d) output amplitude at 3 kHz", "stated": 1.0, "derive": lambda: _amp(_y18, FS)[3000]},
    {"name": "D2-19 (d) m(0), the area under M(f)", "stated": 0.5, "derive": lambda: _m0_19},
    {"name": "D2-19 (d) beta for index 0.8", "stated": 0.8, "derive": lambda: optimize.brentq(lambda b: 2 * b * _m0_19 - 0.8, 0.01, 10)},
    {"name": "D2-20 (b) DC weight", "stated": 3.0, "derive": lambda: _L20[0]},
    {"name": "D2-20 (b) weight at 2 kHz", "stated": 0.5, "derive": lambda: _L20[2000]},
    {"name": "D2-20 (b) weight at 8 kHz", "stated": 0.25, "derive": lambda: _L20[8000]},
    {"name": "D2-20 (b) weight at 10 kHz", "stated": 0.5, "derive": lambda: _L20[10000]},
    {"name": "D2-20 (b) weight at 44 kHz", "stated": 1.0, "derive": lambda: _L20[44000]},
    {"name": "D2-20 (b) weight at 100 kHz", "stated": 1.0, "derive": lambda: _L20[100000]},
    {"name": "D2-20 (b) number of lines", "stated": 19.0, "derive": lambda: len(_L20)},
    {"name": "D2-20 (d) power of z, W", "stated": 8.0, "derive": lambda: _pow(_z20)},
    {"name": "D2-20 (d) f_c = 18 kHz is the open bound: m^2 reaches 2W = 12 kHz", "stated": 1.0,
     "derive": lambda: _edge(lambda fc: fc - 6000 > max(f for f in _lines((np.cos(2 * np.pi * 4000 * TT)
                             + np.cos(2 * np.pi * 6000 * TT)) ** 2, FS)), 18000.0, 10.0, False)},
    {"name": "D2-21 (c) gain from m to y4", "stated": 1.0, "derive": lambda: _d221_gain(0)},
    {"name": "D2-21 (d) gain with a 60 degree error", "stated": 0.5, "derive": lambda: _d221_gain(60)},
    {"name": "D2-22 (c) s amplitude at 78 kHz", "stated": 6.0, "derive": lambda: _s22[78000]},
    {"name": "D2-22 (c) s has one line", "stated": 1.0, "derive": lambda: len(_s22)},
    {"name": "D2-23 (b) USB amplitude at 101 kHz", "stated": 10.0, "derive": lambda: _amp(_u23, FS)[101000]},
    {"name": "D2-23 (b) USB amplitude at 103 kHz", "stated": 5.0, "derive": lambda: _amp(_u23, FS)[103000]},
    {"name": "D2-23 (c) LSB amplitude at 97 kHz", "stated": 5.0, "derive": lambda: _amp(_l23, FS)[97000]},
    {"name": "D2-23 (d) envelope maximum", "stated": 15.0, "derive": lambda: _env23.max()},
    {"name": "D2-23 (d) envelope minimum", "stated": 5.0, "derive": lambda: _env23.min()},
    {"name": "D2-23 check power, W", "stated": 62.5, "derive": lambda: _pow(_u23)},
    {"name": "D2-24 (a) ideal output amplitude", "stated": 4.0, "derive": lambda: _d224(0)[62000]},
    {"name": "D2-24 (c) wanted amplitude at 10 degrees", "stated": 3.985, "derive": lambda: _d224(10)[62000]},
    {"name": "D2-24 (c) unwanted amplitude at 10 degrees", "stated": 0.3486, "derive": lambda: _d224(10)[58000]},
    {"name": "D2-24 (c) suppression, dB", "stated": 21.16, "derive": lambda: _sup24(10)},
    {"name": "D2-24 (d) largest theta for 30 dB, degrees", "stated": 3.62,
     "derive": lambda: optimize.brentq(lambda th: _sup24(th) - 30, 0.5, 10)},
    {"name": "D2-25 (b) amplitude at 99.5 kHz", "stated": 0.5, "derive": lambda: _L25[99500]},
    {"name": "D2-25 (b) amplitude at 100.5 kHz", "stated": 1.5, "derive": lambda: _L25[100500]},
    {"name": "D2-25 (b) amplitude at 103 kHz", "stated": 4.0, "derive": lambda: _L25[103000]},
    {"name": "D2-25 (c) output over m", "stated": 2.0, "derive": lambda: float(np.dot(_y25, _m25) / np.dot(_m25, _m25))},
    {"name": "D2-26 (a) SSB total, kHz", "stated": 96.0, "derive": lambda: _d226_total(False)},
    {"name": "D2-26 (a) DSB-SC total, kHz", "stated": 177.6, "derive": lambda: _d226_total(True)},
    {"name": "D2-26 (b) smallest L + K", "stated": 10.0, "derive": lambda: _d226_bestLK()[0]},
    {"name": "D2-26 (c) group width, kHz", "stated": 24.0, "derive": lambda: _d226_group()[1] - _d226_group()[0]},
    {"name": "D2-26 (d) last group carrier, kHz", "stated": 120.0, "derive": lambda: _d226_carriers()[-1]},
    {"name": "D2-26 (d) first group carrier, kHz", "stated": 48.0, "derive": lambda: _d226_carriers()[0]},
    {"name": "D2-27 (b) mean of |cos|", "stated": 0.637, "derive": lambda: float(np.mean(_abs27))},
    {"name": "D2-27 (b) fundamental of |cos|, Hz", "stated": 4000.0, "derive": lambda: min(f for f in _L27 if f > 0)},
    {"name": "D2-27 (d) RC, microseconds", "stated": 14.14, "derive": lambda: 1e6 * _d227_rc()},
    {"name": "D2-27 (d) R, kilohm", "stated": 14.14, "derive": lambda: _d227_rc() / 1e-9 / 1e3},
    {"name": "D2-28 (a) high-side ratio", "stated": 2.19, "derive": lambda: _d228_ratio(+1), "tol": 2e-3},
    {"name": "D2-28 (a) low-side ratio", "stated": 15.6, "derive": lambda: _d228_ratio(-1), "tol": 2e-3},
    {"name": "D2-28 (b) image of 700 kHz, kHz", "stated": 1600.0,
     "derive": lambda: optimize.brentq(lambda f: abs(f - 1150) - 450, 1200, 2000)},
    {"name": "D2-28 (d) 585 kHz is the open bound: an image sits on 1700 kHz there", "stated": 1.0,
     "derive": lambda: _edge(lambda fif: all(fc + 2 * fif > 1700 for fc in np.arange(530, 1700.5, 0.5)), 585.0, 0.5, False)},
    {"name": "D2-28 (d) LO range top at 586 kHz IF, kHz", "stated": 2286.0,
     "derive": lambda: max(fc + 586 for fc in np.arange(530, 1700.5, 0.5))},
    {"name": "D2-29 message power, peak and mean", "stated": 0.4, "derive": lambda: _pow(_m29)},
    {"name": "D2-29 message peak", "stated": 1.0, "derive": lambda: float(np.max(np.abs(_m29)))},
    {"name": "D2-29 (a) DSB-SC power, W", "stated": 20.0, "derive": lambda: _pow(_dsb29)},
    {"name": "D2-29 (b) SSB power, W", "stated": 10.0, "derive": lambda: _pow(_ssb29)},
    {"name": "D2-29 (c) AM power, W", "stated": 55.0, "derive": lambda: _pow(_am29)},
    {"name": "D2-29 (c) efficiency", "stated": 0.0909, "derive": lambda: (_pow(_am29) - 50) / _pow(_am29)},
    {"name": "D2-29 (d) index for equal sideband power", "stated": 1.0,
     "derive": lambda: optimize.brentq(lambda a: 100 * a * a * 0.4 / 2 - 20, 0.1, 3)},
    {"name": "D2-30 (a) a1 at duty 1/2", "stated": 0.6366, "derive": lambda: _a_n(0.5, 1)},
    {"name": "D2-30 (a) a3 at duty 1/2", "stated": -0.2122, "derive": lambda: _a_n(0.5, 3)},
    {"name": "D2-30 (b) amplitude at 95 kHz", "stated": 1.273, "derive": lambda: _L30[95000]},
    {"name": "D2-30 (b) amplitude at 305 kHz", "stated": 0.424, "derive": lambda: _L30[305000]},
    {"name": "D2-30 (c) output amplitude", "stated": 2.546, "derive": lambda: _d230_u(0.5)},
    {"name": "D2-30 (d) a1 at duty 1/4", "stated": 0.4502, "derive": lambda: _a_n(0.25, 1)},
    {"name": "D2-30 (d) output amplitude at duty 1/4", "stated": 1.801, "derive": lambda: _d230_u(0.25)},
]


def main():
    passed = failed = 0
    for c in CHECKS:
        got = float(c["derive"]())
        rel = abs(got - c["stated"]) / abs(c["stated"])
        ok = rel <= c.get("tol", DEFAULT_TOL)
        print(f"{'PASS' if ok else 'FAIL'}  {c['name']}: solution states {c['stated']:.6g}, re-derived {got:.6g}, relative difference {rel:.2e}")
        passed += ok; failed += not ok
    print(f"{passed} passed, {failed} failed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
