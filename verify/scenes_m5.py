"""Module 5 numbers, each reached by a route the slide does not take: a noise
power by integrating the two-sided density numerically over the stated band,
an output signal-to-noise ratio by simulating the receiver with seeded white
noise and ideal FFT filters, a ratio in decibels from the powers in watts, and
a cascade by carrying signal and noise power through it stage by stage. A
Monte Carlo check carries a tolerance a few times its own standard error."""

import math

import numpy as np
from scipy import integrate

DEFAULT_TOL = 5e-3


def _area(f, a, b, pts=None):
    """The integral of f over [a, b] by adaptive quadrature."""
    return integrate.quad(f, a, b, limit=400, points=pts)[0]


def _db(x):
    return 10 * math.log10(x)


def _band_power(n0half, lo, hi):
    """Power of white noise of two-sided density n0half in lo < |f| < hi,
    integrating over the negative and the positive band separately."""
    return _area(lambda f: n0half, -hi, -lo) + _area(lambda f: n0half, lo, hi)


# ---- 5.1 a coherent DSB-SC receiver, simulated --------------------------
def _sim_dsb(fs=400e3, n=400_000, fc=50e3, w=4e3, n0=2e-6, ac=1.0, phi=0.0, seed=11):
    """Output SNR of a DSB-SC receiver with ideal FFT filters and seeded noise."""
    t = np.arange(n) / fs
    m = np.cos(2 * np.pi * 1e3 * t) + 0.5 * np.cos(2 * np.pi * 3e3 * t)
    nw = np.sqrt(n0 / 2 * fs) * np.random.default_rng(seed).standard_normal(n)
    f = np.fft.fftfreq(n, 1 / fs)
    bp = np.abs(np.abs(f) - fc) < w
    lp = np.abs(f) < w
    lo = np.cos(2 * np.pi * fc * t + phi)
    sig = np.real(np.fft.ifft(np.fft.fft(np.real(np.fft.ifft(np.fft.fft(ac * m * np.cos(2 * np.pi * fc * t)) * bp)) * lo) * lp))
    noi = np.real(np.fft.ifft(np.fft.fft(np.real(np.fft.ifft(np.fft.fft(nw) * bp)) * lo) * lp))
    return np.mean(sig ** 2) / np.mean(noi ** 2), (ac ** 2 * 0.625 / 2) / (n0 * w)


_DSB0 = _sim_dsb()
_DSB60 = _sim_dsb(phi=np.pi / 3, seed=12)


# ---- 5.1 the DSB-SC worked example: the message spectrum from R_M --------
def _sm_example(f):
    """S_M(f) of R_M(tau) = 4 sinc^2(4000 tau), by numerical Fourier integral."""
    r = lambda tau: 4 * np.sinc(4000 * tau) ** 2
    return 2 * integrate.quad(lambda tau: r(tau) * np.cos(2 * np.pi * f * tau), 0, 0.05, limit=2000)[0]


CHECKS = [
    # m5-model: noise power behind a 20 kHz bandpass filter, in units of N0
    {"name": "m5-model P_n / N0 for B_T = 20 kHz", "stated": 2e4,
     "derive": lambda: _band_power(0.5, 100e3, 120e3)},
    # m5-baseband: doubling W
    {"name": "m5-baseband doubling W changes (S/N)_b, dB", "stated": -3.0,
     "derive": lambda: _db(_band_power(0.5, 0, 4e3) / _band_power(0.5, 0, 8e3)), "tol": 1e-2},
    # m5-ex-base
    {"name": "m5-ex-base P_R (W)", "stated": 2e-8, "derive": lambda: 200 / 10 ** (100 / 10)},
    {"name": "m5-ex-base noise power N0 W (W)", "stated": 8e-11, "derive": lambda: _band_power(1e-14, 0, 4e3)},
    {"name": "m5-ex-base (S/N)_b", "stated": 250, "derive": lambda: 2e-8 / _band_power(1e-14, 0, 4e3)},
    {"name": "m5-ex-base (S/N)_b dB", "stated": 24.0, "derive": lambda: _db(2e-8 / _band_power(1e-14, 0, 4e3)), "tol": 2e-3},
    {"name": "m5-ex-base-b P_R for 30 dB (W)", "stated": 8e-8, "derive": lambda: 1e3 * _band_power(1e-14, 0, 4e3)},
    {"name": "m5-ex-base-b P_T for 30 dB (W)", "stated": 800, "derive": lambda: 1e3 * _band_power(1e-14, 0, 4e3) * 1e10},
    {"name": "m5-ex-base-b P_T dBW", "stated": 29.0, "derive": lambda: _db(1e3 * _band_power(1e-14, 0, 4e3) * 1e10), "tol": 2e-3},
    {"name": "m5-ex-base-b one-sided error SNR", "stated": 500, "derive": lambda: 2e-8 / _area(lambda f: 1e-14, 0, 4e3)},
    {"name": "m5-ex-base-b one-sided error P_T (W)", "stated": 400, "derive": lambda: 1e3 * _area(lambda f: 1e-14, 0, 4e3) * 1e10},
    {"name": "m5-ex-base-b error is 3 dB", "stated": 3.0, "derive": lambda: _db(800 / 400), "tol": 1e-2},
    # m5-dsb-rx: a 60 degree phase error
    {"name": "m5-dsb-rx power factor at 60 degrees (simulated)", "stated": 0.25,
     "derive": lambda: _DSB60[0] / _DSB0[0], "tol": 4e-2},
    # m5-dsb-snr: coherent DSB-SC equals baseband (simulated ratio)
    {"name": "m5-dsb-snr (S/N)_o / (P_R/(N0 W)) by simulation", "stated": 1.0,
     "derive": lambda: _DSB0[0] / _DSB0[1], "tol": 4e-2},
    {"name": "m5-dsb-snr P_n / (N0 W) over the filter band", "stated": 2.0,
     "derive": lambda: _band_power(0.5, 9.0, 11.0) / 1.0},
    # m5-ex-dsb
    {"name": "m5-ex-dsb S_M(0) (W/Hz)", "stated": 1e-3, "derive": lambda: _sm_example(0.0), "tol": 1e-2},
    {"name": "m5-ex-dsb S_M(4 kHz) is zero (W = 4 kHz)", "stated": 1.0, "derive": lambda: 1.0 + _sm_example(4000.0) / 1e-3, "tol": 2e-2},
    {"name": "m5-ex-dsb P_m = area of S_M (W)", "stated": 4.0, "derive": lambda: _area(lambda f: 1e-3 * max(0, 1 - abs(f) / 4000), -4000, 4000, [0])},
    {"name": "m5-ex-dsb-b P_o (W)", "stated": 1.0, "derive": lambda: 0.25 * _area(lambda f: 1e-3 * max(0, 1 - abs(f) / 4000), -4000, 4000, [0])},
    {"name": "m5-ex-dsb-b P_n (W)", "stated": 4e-3, "derive": lambda: _band_power(2.5e-7, 50e3 - 4e3, 50e3 + 4e3)},
    {"name": "m5-ex-dsb-b P_no (W)", "stated": 1e-3, "derive": lambda: 0.25 * _area(lambda f: 2 * 2.5e-7, -4e3, 4e3)},
    {"name": "m5-ex-dsb-b S_nI = N0 (W/Hz)", "stated": 5e-7, "derive": lambda: 2.5e-7 + 2.5e-7},
    {"name": "m5-ex-dsb-c (S/N)_o", "stated": 1000, "derive": lambda: 1.0 / (0.25 * _band_power(2.5e-7, 46e3, 54e3))},
    {"name": "m5-ex-dsb-c (S/N)_o dB", "stated": 30.0, "derive": lambda: _db(1.0 / (0.25 * _band_power(2.5e-7, 46e3, 54e3)))},
    {"name": "m5-ex-dsb-c P_R (W)", "stated": 2.0, "derive": lambda: 0.5 * _area(lambda f: 1e-3 * max(0, 1 - abs(f) / 4000), -4000, 4000, [0])},
    {"name": "m5-ex-dsb-c N0 W (W)", "stated": 2e-3, "derive": lambda: _band_power(2.5e-7, 0, 4e3)},
    {"name": "m5-ex-dsb-c one-sided error dB", "stated": 33.0, "derive": lambda: _db(1.0 / (0.25 * _area(lambda f: 2.5e-7, 46e3, 54e3))), "tol": 2e-3},
    {"name": "m5-ex-dsb-c output noise density N0/4", "stated": 1.25e-7, "derive": lambda: 0.25 * (2.5e-7 + 2.5e-7)},
    # m5-real-dsb gallery
    {"name": "m5-real-dsb intercom (S/N)_b", "stated": 25, "derive": lambda: 1e-9 / _band_power(0.5e-14, 0, 4e3)},
    {"name": "m5-real-dsb intercom dB", "stated": 14.0, "derive": lambda: _db(1e-9 / _band_power(0.5e-14, 0, 4e3)), "tol": 2e-3},
    {"name": "m5-real-dsb L-R band low edge (kHz)", "stated": 23, "derive": lambda: 2 * 19 - 15},
    {"name": "m5-real-dsb L-R band high edge (kHz)", "stated": 53, "derive": lambda: 2 * 19 + 15},
    {"name": "m5-real-dsb 25 degree loss (dB)", "stated": -0.85, "derive": lambda: _db(math.cos(math.radians(25)) ** 2), "tol": 1e-2},
    {"name": "m5-real-dsb hiss 3.4 kHz (nW)", "stated": 0.34, "derive": lambda: 1e9 * _band_power(0.5e-13, 0, 3.4e3)},
    {"name": "m5-real-dsb hiss 20 kHz (nW)", "stated": 2.0, "derive": lambda: 1e9 * _band_power(0.5e-13, 0, 20e3)},
]


# ---- 5.2 to 5.7 ----------------------------------------------------------
K_B, H_P, T0 = 1.380649e-23, 6.62607015e-34, 290.0


def _eta(a, pmn):
    """AM efficiency from the powers of the carrier and sideband parts of a
    tone-like wave, by averaging the squares over one period numerically."""
    # the wave A(1 + a m_n) with m_n a cosine of power pmn scaled to its peak
    amp = math.sqrt(2 * pmn)
    tot = _area(lambda t: (1 + a * amp * math.cos(2 * math.pi * t)) ** 2, 0, 1)
    side = _area(lambda t: (a * amp * math.cos(2 * math.pi * t)) ** 2, 0, 1)
    return side / tot


def _fm_noise(n0, ac, w):
    """FM output noise power by integrating N0 f^2/Ac^2 over |f| < W."""
    return _area(lambda f: n0 * f * f / ac ** 2, -w, w)


def _pm_noise(n0, ac, w):
    return _area(lambda f: n0 / ac ** 2, -w, w)


def _fm_snr_raw(beta, pmn, snrb, w=1e4, n0=1e-12):
    """FM output SNR from k_f, A_c and P_M, the route before the indices:
    pick max|m| = 1 so P_M = pmn and k_f = beta W, and A_c from snrb."""
    ac = math.sqrt(2 * snrb * n0 * w)
    kf = beta * w
    return kf ** 2 * pmn / _fm_noise(n0, ac, w)


def _pm_snr_raw(beta, pmn, snrb, w=1e4, n0=1e-12):
    ac = math.sqrt(2 * snrb * n0 * w)
    return beta ** 2 * pmn / _pm_noise(n0, ac, w)


def _deemph(w, f0):
    """Noise reduction of de-emphasis from the two noise integrals."""
    return _area(lambda f: f * f, 0, w) / _area(lambda f: f * f / (1 + (f / f0) ** 2), 0, w)


def _rayleigh_tail(x):
    """P(V > x sigma) for a Rayleigh envelope, by integrating its density."""
    return _area(lambda v: v * math.exp(-v * v / 2), x, 40)


def _friis_stages(stages, t_src=T0):
    """Noise figure of a cascade by carrying the noise power (per unit kB)
    through it stage by stage: each stage adds k T_e B at its input."""
    p_noise, gain = t_src, 1.0
    for g, f in stages:
        p_noise = (p_noise + (f - 1) * T0) * g
        gain *= g
    return p_noise / (gain * t_src)


def _rep_chain(k, ls, fa):
    """K segments of line (gain 1/L, T_e (L-1)T0) and amplifier (gain L,
    T_e (Fa-1)T0), through _friis_stages."""
    return _friis_stages([(1 / ls, ls), (ls, fa)] * k)


def _thresh_beta(target, pmn):
    """beta that puts an FM link at threshold for a target output SNR."""
    from scipy.optimize import brentq
    return brentq(lambda b: 60 * b * b * (b + 1) * pmn - target, 0.1, 100)


def _env_gap_crossing():
    """The baseband SNR (dB) where an envelope detector (tone, a = 0.5)
    falls 1 dB below eta (S/N)_b, from a seeded simulation."""
    rng = np.random.default_rng(31)
    n = 200_000
    ni, nq = rng.standard_normal(n), rng.standard_normal(n)
    mn = np.cos(2 * np.pi * 0.0137 * np.arange(n))
    a, pr = 0.5, 0.5 * (1 + 0.25 / 2)
    eta = a * a * 0.5 / (1 + a * a * 0.5)
    gaps = []
    grid = np.arange(2.0, 30.01, 0.5)
    for s in grid:
        sig = math.sqrt(2 * pr / 10 ** (s / 10))
        y = np.hypot(1 + a * mn + sig * ni, sig * nq)
        y = y - y.mean()
        k = np.dot(y, mn) / np.dot(mn, mn)
        snr = np.mean((k * mn) ** 2) / np.mean((y - k * mn) ** 2)
        gaps.append(_db(snr) - (s + _db(eta)))
    gaps = np.array(gaps)
    return float(grid[np.argmax(gaps > -1.0)])


CHECKS += [
    # m5-ssb: one-sided band of width W at N0/2 gives n_I with N0/2, output N0/8
    {"name": "m5-ssb band noise power / N0W", "stated": 1.0, "derive": lambda: _band_power(0.5, 10e3, 14e3) / 4e3},
    {"name": "m5-ssb output noise density / N0", "stated": 1 / 8, "derive": lambda: 0.25 * 0.5},
    # m5-am-eta and the AM gallery
    {"name": "m5-am-eta speech eta", "stated": 0.075, "derive": lambda: _eta(0.9, 0.1), "tol": 1e-2},
    {"name": "m5-am-eta speech dB", "stated": -11.3, "derive": lambda: _db(_eta(0.9, 0.1)), "tol": 1e-2},
    {"name": "m5-am-env ask 40 dB with eta 0.1", "stated": 30, "derive": lambda: 40 + _db(0.1)},
    {"name": "m5-am-thresh output stops following near 10 dB", "stated": 10, "derive": _env_gap_crossing, "tol": 0.4},
    {"name": "m5-real-am Rayleigh tail at 2 sigma", "stated": 0.135, "derive": lambda: _rayleigh_tail(2), "tol": 3e-3},
    {"name": "m5-real-am 1/eta tone a=1 (dB)", "stated": 4.8, "derive": lambda: -_db(_eta(1.0, 0.5)), "tol": 1e-2},
    {"name": "m5-real-am 1/eta speech a=1 (dB)", "stated": 10.4, "derive": lambda: -_db(_eta(1.0, 0.1)), "tol": 1e-2},
    # m5-ex-power
    {"name": "m5-ex-power P_M = R_M(0)", "stated": 8, "derive": lambda: 8 * np.sinc(0) ** 2},
    {"name": "m5-ex-power (S/N)_b per watt", "stated": 100, "derive": lambda: 1e-6 / _band_power(1e-12, 0, 5e3)},
    {"name": "m5-ex-power DSB P_T (W)", "stated": 100, "derive": lambda: 1e4 / (1e-6 / _band_power(1e-12, 0, 5e3))},
    {"name": "m5-ex-power eta a=0.8", "stated": 0.242, "derive": lambda: _eta(0.8, 0.5), "tol": 2e-3},
    {"name": "m5-ex-power AM P_T (W)", "stated": 412.5, "derive": lambda: 100 / _eta(0.8, 0.5), "tol": 1e-3},
    {"name": "m5-ex-power AM gap (dB)", "stated": -6.2, "derive": lambda: _db(_eta(0.8, 0.5)), "tol": 1e-2},
    {"name": "m5-ex-power error eta with P_M", "stated": 0.84, "derive": lambda: 0.64 * 8 / (1 + 0.64 * 8), "tol": 1e-2},
    {"name": "m5-ex-power error P_T (W)", "stated": 119.5, "derive": lambda: 100 / (0.64 * 8 / (1 + 0.64 * 8)), "tol": 1e-2},
    # 5.3 angle modulation
    {"name": "m5-angle-noise doubling A_c (dB)", "stated": -6.0, "derive": lambda: _db(_pm_noise(1, 2, 1) / _pm_noise(1, 1, 1)), "tol": 1e-2},
    {"name": "m5-fm-psd 15 vs 1.5 kHz (dB)", "stated": 20, "derive": lambda: _db(15e3 ** 2 / 1.5e3 ** 2)},
    {"name": "m5-fm-power doubling W", "stated": 8, "derive": lambda: _fm_noise(1, 1, 2) / _fm_noise(1, 1, 1)},
    {"name": "m5-fm-snr beta 5 tone gain (dB)", "stated": 15.7, "derive": lambda: _db(_fm_snr_raw(5, 0.5, 1.0)), "tol": 3e-3},
    {"name": "m5-fm-snr doubling deviation (dB)", "stated": 6.0, "derive": lambda: _db(_fm_snr_raw(2, 0.5, 1) / _fm_snr_raw(1, 0.5, 1)), "tol": 1e-2},
    {"name": "m5-bw-trade Omega beta 5", "stated": 12, "derive": lambda: 2 * (5 + 1)},
    {"name": "m5-bw-trade gain beta 5", "stated": 37.5, "derive": lambda: _fm_snr_raw(5, 0.5, 1.0)},
    {"name": "m5-ex-fm B_c (kHz)", "stated": 100, "derive": lambda: 2 * (4 + 1) * 10},
    {"name": "m5-ex-fm gain", "stated": 24, "derive": lambda: _fm_snr_raw(4, 0.5, 1.0)},
    {"name": "m5-ex-fm gain dB", "stated": 13.8, "derive": lambda: _db(_fm_snr_raw(4, 0.5, 1.0)), "tol": 3e-3},
    {"name": "m5-ex-fm (S/N)_b needed", "stated": 4167, "derive": lambda: 1e5 / _fm_snr_raw(4, 0.5, 1.0), "tol": 1e-3},
    {"name": "m5-ex-fm (S/N)_b dB", "stated": 36.2, "derive": lambda: _db(1e5 / _fm_snr_raw(4, 0.5, 1.0)), "tol": 2e-3},
    {"name": "m5-ex-fm P_R (W)", "stated": 8.33e-7, "derive": lambda: 1e5 / 24 * _band_power(1e-14, 0, 1e4), "tol": 1e-3},
    {"name": "m5-ex-fm FM P_T (W)", "stated": 8.33, "derive": lambda: 1e7 * 1e5 / 24 * _band_power(1e-14, 0, 1e4), "tol": 1e-3},
    {"name": "m5-ex-fm PM gain", "stated": 8, "derive": lambda: _pm_snr_raw(4, 0.5, 1.0)},
    {"name": "m5-ex-fm PM (S/N)_b", "stated": 12500, "derive": lambda: 1e5 / _pm_snr_raw(4, 0.5, 1.0)},
    {"name": "m5-ex-fm-b PM P_R (W)", "stated": 2.5e-6, "derive": lambda: 1e5 / 8 * _band_power(1e-14, 0, 1e4)},
    {"name": "m5-ex-fm PM P_T (W)", "stated": 25, "derive": lambda: 1e7 * 1e5 / 8 * _band_power(1e-14, 0, 1e4)},
    {"name": "m5-ex-fm P_R/(N0 B_c)", "stated": 417, "derive": lambda: (1e5 / 24 * 2e-10) / _band_power(1e-14, 0, 1e5), "tol": 2e-3},
    {"name": "m5-ex-fm PM gain dB", "stated": 9.0, "derive": lambda: _db(8), "tol": 6e-3},
    {"name": "m5-ex-fm FM over PM (dB)", "stated": 4.8, "derive": lambda: _db(3), "tol": 1e-2},
    {"name": "m5-real-fm treble 0.3 vs 15 kHz (dB)", "stated": 34, "derive": lambda: _db(15 ** 2 / 0.3 ** 2), "tol": 1e-2},
    {"name": "m5-real-fm two-way beta", "stated": 0.83, "derive": lambda: 2.5 / 3, "tol": 5e-3},
    {"name": "m5-real-fm two-way gain (dB)", "stated": -6.8, "derive": lambda: _db(_fm_snr_raw(2.5 / 3, 0.1, 1)), "tol": 5e-3},
    {"name": "m5-real-fm broadcast speech gain (dB)", "stated": 8.8, "derive": lambda: _db(_fm_snr_raw(5, 0.1, 1)), "tol": 1e-2},
    {"name": "m5-real-fm two-way Omega", "stated": 3.7, "derive": lambda: 2 * (2.5 / 3 + 1), "tol": 1e-2},
    {"name": "m5-real-fm FM over AM tone (dB)", "stated": 20.5, "derive": lambda: _db(_fm_snr_raw(5, 0.5, 1) / _eta(1, 0.5)), "tol": 3e-3},
    # 5.4 threshold and pre-emphasis
    {"name": "m5-threshold beta 6 (dB)", "stated": 21.5, "derive": lambda: _db(20 * 7), "tol": 2e-3},
    {"name": "m5-threshold P_R/(N0 B_c)", "stated": 10, "derive": lambda: 20 * 6 * 1e3 / (2 * 6 * 1e3)},
    {"name": "m5-thresh-design beta 4 (dB)", "stated": 33.8, "derive": lambda: _db(_fm_snr_raw(4, 0.5, 20 * 5)), "tol": 2e-3},
    {"name": "m5-ex-thresh largest beta", "stated": 6, "derive": lambda: 70 / (2 * 5) - 1},
    {"name": "m5-ex-thresh gain", "stated": 27, "derive": lambda: _fm_snr_raw(6, 0.25, 1)},
    {"name": "m5-ex-thresh gain dB", "stated": 14.3, "derive": lambda: _db(_fm_snr_raw(6, 0.25, 1)), "tol": 2e-3},
    {"name": "m5-ex-thresh (S/N)_b", "stated": 370.4, "derive": lambda: 1e4 / _fm_snr_raw(6, 0.25, 1), "tol": 1e-3},
    {"name": "m5-ex-thresh (S/N)_b dB", "stated": 25.7, "derive": lambda: _db(1e4 / 27), "tol": 2e-3},
    {"name": "m5-ex-thresh margin (dB)", "stated": 4.2, "derive": lambda: _db(1e4 / 27) - _db(140), "tol": 1e-2},
    {"name": "m5-ex-thresh-b P_R (W)", "stated": 1.85e-4, "derive": lambda: 1e4 / 27 * _band_power(0.5e-10, 0, 5e3), "tol": 2e-3},
    {"name": "m5-ex-thresh-b P_T (W)", "stated": 18.5, "derive": lambda: 1e5 * 1e4 / 27 * _band_power(0.5e-10, 0, 5e3), "tol": 2e-3},
    {"name": "m5-ex-thresh-b beta at threshold", "stated": 8.415, "derive": lambda: _thresh_beta(1e4, 0.25), "tol": 1e-3},
    {"name": "m5-ex-thresh-b P_T at threshold (W)", "stated": 9.4, "derive": lambda: 1e5 * 20 * (_thresh_beta(1e4, 0.25) + 1) * _band_power(0.5e-10, 0, 5e3), "tol": 5e-3},
    {"name": "m5-ex-thresh-b bandwidth (kHz)", "stated": 94, "derive": lambda: 2 * (_thresh_beta(1e4, 0.25) + 1) * 5, "tol": 5e-3},
    {"name": "m5-ex-thresh-b cubic check at 8.415", "stated": 1.00e4, "derive": lambda: 15 * 8.415 ** 3 + 15 * 8.415 ** 2, "tol": 5e-3},
    {"name": "m5-ex-thresh-b 30 dB error (S/N)_b", "stated": 37, "derive": lambda: 1e3 / 27, "tol": 2e-3},
    {"name": "m5-preemph f0 75 us (Hz)", "stated": 2122, "derive": lambda: 1 / (2 * math.pi * 75e-6), "tol": 1e-3},
    {"name": "m5-preemph f0 50 us (Hz)", "stated": 3183, "derive": lambda: 1 / (2 * math.pi * 50e-6), "tol": 1e-3},
    {"name": "m5-preemph-gain 75 us W/f0", "stated": 7.07, "derive": lambda: 15e3 * 2 * math.pi * 75e-6, "tol": 1e-3},
    {"name": "m5-preemph-gain 75 us (dB)", "stated": 13.2, "derive": lambda: _db(_deemph(15e3, 1 / (2 * math.pi * 75e-6))), "tol": 2e-3},
    {"name": "m5-preemph-gain 50 us (dB)", "stated": 10.2, "derive": lambda: _db(_deemph(15e3, 1 / (2 * math.pi * 50e-6))), "tol": 5e-3},
    {"name": "m5-ex-preemph W/f0", "stated": 4.7124, "derive": lambda: 15e3 * 2 * math.pi * 50e-6, "tol": 1e-3},
    {"name": "m5-ex-preemph arctan", "stated": 1.3617, "derive": lambda: math.atan(15e3 * 2 * math.pi * 50e-6), "tol": 1e-4},
    {"name": "m5-ex-preemph cube", "stated": 104.6, "derive": lambda: (15e3 * 2 * math.pi * 50e-6) ** 3, "tol": 1e-3},
    {"name": "m5-ex-preemph x - arctan", "stated": 3.351, "derive": lambda: 4.71238898 - math.atan(4.71238898), "tol": 1e-3},
    {"name": "m5-ex-preemph reduction", "stated": 10.41, "derive": lambda: _deemph(15e3, 1 / (2 * math.pi * 50e-6)), "tol": 1e-3},
    {"name": "m5-ex-preemph-b output (dB)", "stated": 49.0, "derive": lambda: 25 + _db(_fm_snr_raw(4, 0.5, 1)) + _db(_deemph(15e3, 1 / (2 * math.pi * 50e-6))), "tol": 2e-3},
    {"name": "m5-ex-preemph-b after FM (dB)", "stated": 38.8, "derive": lambda: 25 + _db(24), "tol": 2e-3},
    {"name": "m5-ex-preemph-b W^3/3", "stated": 1.125e12, "derive": lambda: _area(lambda f: f * f, 0, 15e3)},
    {"name": "m5-ex-preemph-b f0^3", "stated": 3.225e10, "derive": lambda: (1 / (2 * math.pi * 50e-6)) ** 3, "tol": 1e-3},
    {"name": "m5-ex-preemph-b error gain", "stated": 1.32, "derive": lambda: _deemph(15e3, 20e3), "tol": 3e-3},
    {"name": "m5-ex-preemph-b error gain dB", "stated": 1.2, "derive": lambda: _db(_deemph(15e3, 20e3)), "tol": 2e-2},
    {"name": "m5-real-pre |H_p|^2 at 15 kHz, 75 us (dB)", "stated": 17.1, "derive": lambda: _db(1 + (2 * math.pi * 15e3 * 75e-6) ** 2), "tol": 2e-3},
    {"name": "m5-real-pre |H_p|^2 at 15 kHz, 50 us (dB)", "stated": 13.7, "derive": lambda: _db(1 + (2 * math.pi * 15e3 * 50e-6) ** 2), "tol": 5e-3},
    {"name": "m5-real-pre threshold beta 1 (dB)", "stated": 16.0, "derive": lambda: _db(40), "tol": 2e-3},
    {"name": "m5-real-pre threshold beta 5 (dB)", "stated": 20.8, "derive": lambda: _db(120), "tol": 2e-3},
    # 5.5 comparison
    {"name": "m5-cmp-bw largest beta", "stated": 6.5, "derive": lambda: 120 / (2 * 8) - 1},
    {"name": "m5-cmp-snr FM over AM tone (dB)", "stated": 20.5, "derive": lambda: _db(37.5 / _eta(1, 0.5)), "tol": 3e-3},
    {"name": "m5-ex-cmp P_R from 80 dB loss (W)", "stated": 5e-5, "derive": lambda: 5e3 * 10 ** (-80 / 10)},
    {"name": "m5-ex-cmp (S/N)_b", "stated": 3125, "derive": lambda: 5e3 * 1e-8 / _band_power(1e-12, 0, 8e3)},
    {"name": "m5-ex-cmp (S/N)_b dB", "stated": 34.9, "derive": lambda: _db(3125), "tol": 2e-3},
    {"name": "m5-ex-cmp eta", "stated": 0.1394, "derive": lambda: _eta(0.9, 0.2), "tol": 3e-3},
    {"name": "m5-ex-cmp AM output", "stated": 435.6, "derive": lambda: _eta(0.9, 0.2) * 3125, "tol": 2e-3},
    {"name": "m5-ex-cmp AM output dB", "stated": 26.4, "derive": lambda: _db(_eta(0.9, 0.2) * 3125), "tol": 2e-3},
    {"name": "m5-ex-cmp AM below SSB (dB)", "stated": 8.6, "derive": lambda: -_db(_eta(0.9, 0.2)), "tol": 6e-3},
    {"name": "m5-ex-cmp threshold", "stated": 150, "derive": lambda: 20 * 7.5},
    {"name": "m5-ex-cmp margin (dB)", "stated": 13.2, "derive": lambda: _db(3125 / 150), "tol": 3e-3},
    {"name": "m5-ex-cmp FM gain", "stated": 25.35, "derive": lambda: _fm_snr_raw(6.5, 0.2, 1)},
    {"name": "m5-ex-cmp FM output", "stated": 79219, "derive": lambda: _fm_snr_raw(6.5, 0.2, 3125), "tol": 1e-4},
    {"name": "m5-ex-cmp FM output dB", "stated": 49.0, "derive": lambda: _db(_fm_snr_raw(6.5, 0.2, 3125)), "tol": 2e-3},
    {"name": "m5-ex-cmp FM over AM", "stated": 182, "derive": lambda: 25.35 / _eta(0.9, 0.2), "tol": 3e-3},
    {"name": "m5-ex-cmp FM over AM dB", "stated": 22.6, "derive": lambda: _db(25.35 / _eta(0.9, 0.2)), "tol": 2e-3},
    {"name": "m5-ex-cmp error eta", "stated": 0.153, "derive": lambda: 0.9 * 0.2 / (1 + 0.9 * 0.2), "tol": 3e-3},
    {"name": "m5-ex-cmp error size (dB)", "stated": 0.4, "derive": lambda: _db((0.18 / 1.18) / _eta(0.9, 0.2)), "tol": 5e-2},
    {"name": "m5-real-cmp FM radio bandwidth (kHz)", "stated": 180, "derive": lambda: 2 * 6 * 15},
    {"name": "m5-real-cmp SSB over FM speech (dB)", "stated": 8.8, "derive": lambda: _db(_fm_snr_raw(5, 0.1, 1)), "tol": 1e-2},
    {"name": "m5-real-cmp AM over FM speech (dB)", "stated": 20.0, "derive": lambda: _db(_fm_snr_raw(5, 0.1, 1) / _eta(0.9, 0.1)), "tol": 3e-3},
    {"name": "m5-real-cmp FM efficiency", "stated": 0.083, "derive": lambda: 1 / 12, "tol": 5e-3},
    # 5.6 thermal noise, noise figure, loss, repeaters
    {"name": "m5-thermal kT/h at 290 K (Hz)", "stated": 6e12, "derive": lambda: K_B * 290 / H_P, "tol": 1e-2},
    {"name": "m5-thermal N0 at 290 K", "stated": 4e-21, "derive": lambda: K_B * 290, "tol": 2e-3},
    {"name": "m5-thermal flat value at 1 GHz / 2RkT", "stated": 1.0, "derive": lambda: (H_P * 1e9 / (K_B * 290)) / math.expm1(H_P * 1e9 / (K_B * 290)), "tol": 1e-4},
    {"name": "m5-thermal cooling 290 to 29 K (dB)", "stated": 10, "derive": lambda: _db(290 / 29)},
    {"name": "m5-noise-bw RC (units of f3)", "stated": math.pi / 2, "derive": lambda: _area(lambda f: 1 / (1 + f * f), 0, np.inf)},
    {"name": "m5-noise-bw f3 = 10 kHz (kHz)", "stated": 15.7, "derive": lambda: 10 * _area(lambda f: 1 / (1 + f * f), 0, np.inf), "tol": 1e-3},
    {"name": "m5-noise-temp T_e = T (dB)", "stated": 3, "derive": lambda: _db(_friis_stages([(10, 1 + 50 / T0)], t_src=50)), "tol": 4e-3},
    {"name": "m5-noise-fig 6 dB ratio", "stated": 3.98, "derive": lambda: 10 ** 0.6, "tol": 1e-3},
    {"name": "m5-noise-fig 6 dB T_e (K)", "stated": 865, "derive": lambda: (10 ** 0.6 - 1) * T0, "tol": 1e-3},
    {"name": "m5-noise-fig T_e 145 K (dB)", "stated": 1.8, "derive": lambda: _db(_friis_stages([(10, 1 + 145 / T0)])), "tol": 3e-2},
    {"name": "m5-friis ask", "stated": 3, "derive": lambda: _friis_stages([(10, 2), (1, 11)])},
    {"name": "m5-ex-friis LNA first F", "stated": 1.801, "derive": lambda: _friis_stages([(100, 10 ** 0.15), (10 ** -0.6, 10 ** 0.6), (1000, 10)]), "tol": 1e-3},
    {"name": "m5-ex-friis LNA first dB", "stated": 2.55, "derive": lambda: _db(_friis_stages([(100, 10 ** 0.15), (10 ** -0.6, 10 ** 0.6), (1000, 10)])), "tol": 2e-3},
    {"name": "m5-ex-friis LNA first T_e (K)", "stated": 232, "derive": lambda: (_friis_stages([(100, 10 ** 0.15), (10 ** -0.6, 10 ** 0.6), (1000, 10)]) - 1) * T0, "tol": 2e-3},
    {"name": "m5-ex-friis-b mixer first F", "stated": 5.982, "derive": lambda: _friis_stages([(10 ** -0.6, 10 ** 0.6), (100, 10 ** 0.15), (1000, 10)]), "tol": 1e-3},
    {"name": "m5-ex-friis-b mixer first dB", "stated": 7.77, "derive": lambda: _db(_friis_stages([(10 ** -0.6, 10 ** 0.6), (100, 10 ** 0.15), (1000, 10)])), "tol": 1e-3},
    {"name": "m5-ex-friis-b mixer first T_e (K)", "stated": 1445, "derive": lambda: (_friis_stages([(10 ** -0.6, 10 ** 0.6), (100, 10 ** 0.15), (1000, 10)]) - 1) * T0, "tol": 1e-3},
    {"name": "m5-ex-friis-b difference (dB)", "stated": 5.2, "derive": lambda: _db(_friis_stages([(10 ** -0.6, 10 ** 0.6), (100, 10 ** 0.15), (1000, 10)]) / _friis_stages([(100, 10 ** 0.15), (10 ** -0.6, 10 ** 0.6), (1000, 10)])), "tol": 5e-3},
    {"name": "m5-tx-loss cable (dB)", "stated": 45, "derive": lambda: 3 * 15},
    {"name": "m5-tx-loss lambda at 2 MHz (m)", "stated": 150, "derive": lambda: 3e8 / 2e6},
    {"name": "m5-tx-loss free space ratio", "stated": 4.39e6, "derive": lambda: (4 * math.pi * 25e3 / 150) ** 2, "tol": 2e-3},
    {"name": "m5-tx-loss free space dB", "stated": 66.4, "derive": lambda: _db((4 * math.pi * 25e3 / 150) ** 2), "tol": 2e-3},
    {"name": "m5-tx-loss doubling free space (dB)", "stated": 6, "derive": lambda: _db(4), "tol": 4e-3},
    {"name": "m5-lossy-line F = L F_a (dB)", "stated": 25, "derive": lambda: _db(_friis_stages([(0.01, 100), (100, 10 ** 0.5)])), "tol": 1e-3},
    {"name": "m5-repeaters doubling K (dB)", "stated": 3, "derive": lambda: _db(_rep_chain(40, 63.1, 3.98) / _rep_chain(20, 63.1, 3.98)), "tol": 4e-3},
    {"name": "m5-ex-rep segment ratio", "stated": 63.1, "derive": lambda: 10 ** 1.8, "tol": 1e-3},
    {"name": "m5-ex-rep noise floor (dBW)", "stated": -167.0, "derive": lambda: _db(K_B * 290 * 5e3), "tol": 1e-3},
    {"name": "m5-ex-rep-b one amplifier (dBW)", "stated": 234.0, "derive": lambda: _db(10 ** 3.5 * _rep_chain(1, 10 ** 36, 10 ** 0.6) * 4e-21 * 5e3), "tol": 1e-3},
    {"name": "m5-ex-rep-b K L F_a", "stated": 5024, "derive": lambda: 20 * 10 ** 1.8 * 10 ** 0.6, "tol": 1e-3},
    {"name": "m5-ex-rep-b K L F_a dB", "stated": 37.0, "derive": lambda: _db(20 * 10 ** 1.8 * 10 ** 0.6), "tol": 2e-3},
    {"name": "m5-ex-rep-b P_T (W)", "stated": 3.18e-10, "derive": lambda: 10 ** 3.5 * 20 * 10 ** 1.8 * 10 ** 0.6 * 2e-17, "tol": 3e-3},
    {"name": "m5-ex-rep-b P_T (dBW)", "stated": -95.0, "derive": lambda: _db(10 ** 3.5 * 20 * 10 ** 1.8 * 10 ** 0.6 * 2e-17), "tol": 1e-3},
    {"name": "m5-ex-rep-b improvement (dB)", "stated": 329, "derive": lambda: _db(10 ** 3.5 * 1e36 * 10 ** 0.6 * 2e-17) - _db(10 ** 3.5 * 20 * 10 ** 1.8 * 10 ** 0.6 * 2e-17), "tol": 1e-3},
    {"name": "m5-ex-rep-b one amplifier (W)", "stated": 2.5e23, "derive": lambda: 10 ** 3.5 * 1e36 * 10 ** 0.6 * 2e-17, "tol": 2e-2},
    {"name": "m5-ex-rep-c exact F by stages", "stated": 5005, "derive": lambda: _rep_chain(20, 10 ** 1.8, 10 ** 0.6), "tol": 1e-3},
    {"name": "m5-ex-rep-c approximation gap (dB)", "stated": 0.02, "derive": lambda: _db(5023.77 / _rep_chain(20, 10 ** 1.8, 10 ** 0.6)), "tol": 0.25},
    {"name": "m5-ex-rep-c SNR back", "stated": 3174, "derive": lambda: 3.177e-10 / (_rep_chain(20, 10 ** 1.8, 10 ** 0.6) * 2e-17), "tol": 2e-3},
    {"name": "m5-ex-rep-c L_s F_a", "stated": 251, "derive": lambda: 10 ** 1.8 * 10 ** 0.6, "tol": 2e-3},
    {"name": "m5-real-loss kT0 (dBm/Hz)", "stated": -174, "derive": lambda: _db(K_B * 290) + 30, "tol": 1e-3},
    {"name": "m5-real-loss 200 kHz floor (dBm)", "stated": -121, "derive": lambda: _db(K_B * 290 * 2e5) + 30, "tol": 1e-3},
    {"name": "m5-real-loss LNA 0.8 dB T_e (K)", "stated": 59, "derive": lambda: (10 ** 0.08 - 1) * 290, "tol": 1e-2},
    {"name": "m5-real-loss satellite (dB)", "stated": 205, "derive": lambda: _db((4 * math.pi * 36e6 / 0.025) ** 2), "tol": 2e-3},
    # 5.7 summary
    {"name": "m5-chain ask (dB)", "stated": 55.7, "derive": lambda: _db(_fm_snr_raw(5, 0.5, 10 * 1e-10 / 1e-13)), "tol": 2e-3},
    {"name": "m5-quick baseband (dB)", "stated": 20, "derive": lambda: _db(1e-6 / _band_power(0.5e-12, 0, 1e4))},
    {"name": "m5-quick AM tone (dB)", "stated": -4.8, "derive": lambda: _db(_eta(1, 0.5)), "tol": 1e-2},
    {"name": "m5-quick FM beta 3 (dB)", "stated": 11.3, "derive": lambda: _db(_fm_snr_raw(3, 0.5, 1)), "tol": 2e-3},
    {"name": "m5-quick threshold beta 4 (dB)", "stated": 20, "derive": lambda: _db(100)},
    {"name": "m5-quick Friis", "stated": 2.1, "derive": lambda: _friis_stages([(100, 2), (1, 11)])},
]
