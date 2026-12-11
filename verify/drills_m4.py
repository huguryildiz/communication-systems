"""Re-derives every number stated in the Module 4 practice questions.

Each check reaches a stated number by a route the worked solution does not
take. Probabilities come from simulating the experiment with a fixed seed or
from integrating a density numerically; means and autocorrelations of a
process come from quadrature over the density of its random variables, or
from averaging an ensemble of sample functions; spectra come from the FFT of
a sampled autocorrelation; filter outputs come from a numerical integral of
the output spectrum. No check reads a Q table or retypes a closed form.
"""

import math
import sys

import numpy as np
from scipy import integrate

DEFAULT_TOL = 5e-3
TAU = 2 * np.pi


def _gpdf(x, m, s):
    return np.exp(-(x - m) ** 2 / (2 * s * s)) / np.sqrt(2 * np.pi * s * s)


def _area(f, a, b, pts=None):
    return integrate.quad(f, a, b, limit=500, points=pts)[0]


def _gtail(x, m, s):
    return _area(lambda u: _gpdf(u, m, s), x, m + 40 * s)


# ── D4-01: three vendors, simulated ──────────────────────────────────────────
def _sim01(n=4_000_000, seed=401):
    g = np.random.default_rng(seed)
    v = g.choice(3, size=n, p=[0.25, 0.35, 0.40])
    fail = g.random(n) < np.array([0.04, 0.02, 0.06])[v]
    return v, fail


_V01, _F01 = _sim01()


def _post01(k, failed=True):
    sel = _F01 if failed else ~_F01
    return np.mean(_V01[sel] == k)


CHECKS = [
    # D4-01
    {"name": "D4-01 (a) P(F) by simulation", "stated": 0.041, "derive": lambda: _F01.mean(), "tol": 1e-2},
    {"name": "D4-01 (a) path A", "stated": 0.010, "derive": lambda: np.mean((_V01 == 0) & _F01), "tol": 2e-2},
    {"name": "D4-01 (a) path B", "stated": 0.007, "derive": lambda: np.mean((_V01 == 1) & _F01), "tol": 3e-2},
    {"name": "D4-01 (a) path C", "stated": 0.024, "derive": lambda: np.mean((_V01 == 2) & _F01), "tol": 2e-2},
    {"name": "D4-01 (b) P(A|F)", "stated": 0.244, "derive": lambda: _post01(0), "tol": 2e-2},
    {"name": "D4-01 (c) P(B|F)", "stated": 0.171, "derive": lambda: _post01(1), "tol": 2e-2},
    {"name": "D4-01 (c) P(C|F)", "stated": 0.585, "derive": lambda: _post01(2), "tol": 1e-2},
    {"name": "D4-01 (c) C is the most likely (index)", "stated": 2.0, "derive": lambda: float(np.argmax([_post01(k) for k in range(3)]))},
    {"name": "D4-01 (c) share of routers from C, %", "stated": 40.0, "derive": lambda: 100 * np.mean(_V01 == 2), "tol": 3e-3},
    {"name": "D4-01 (c) share of failures from C, %", "stated": 58.5, "derive": lambda: 100 * _post01(2), "tol": 1e-2},
    {"name": "D4-01 (d) P(F^c)", "stated": 0.959, "derive": lambda: 1 - _F01.mean(), "tol": 2e-3},
    {"name": "D4-01 (d) P(C | not failed)", "stated": 0.392, "derive": lambda: _post01(2, False), "tol": 5e-3},
    {"name": "D4-01 (d) path C, no failure", "stated": 0.376, "derive": lambda: np.mean((_V01 == 2) & ~_F01), "tol": 5e-3},
    {"name": "D4-01 check: path A, no failure", "stated": 0.240, "derive": lambda: np.mean((_V01 == 0) & ~_F01), "tol": 5e-3},
    {"name": "D4-01 check: path B, no failure", "stated": 0.343, "derive": lambda: np.mean((_V01 == 1) & ~_F01), "tol": 5e-3},
    # D4-02: X ~ N(1.5, 0.25), integrate the density
    {"name": "D4-02 given: Q(1)", "stated": 0.1587, "derive": lambda: _gtail(1, 0, 1), "tol": 1e-3},
    {"name": "D4-02 given: Q(2)", "stated": 0.02275, "derive": lambda: _gtail(2, 0, 1), "tol": 1e-3},
    {"name": "D4-02 given: Q(3)", "stated": 0.00135, "derive": lambda: _gtail(3, 0, 1), "tol": 1e-2},
    {"name": "D4-02 (a) P(X > 2.5)", "stated": 0.02275, "derive": lambda: _gtail(2.5, 1.5, 0.5), "tol": 1e-3},
    {"name": "D4-02 (b) P(0.5 < X < 2)", "stated": 0.819, "derive": lambda: _area(lambda u: _gpdf(u, 1.5, 0.5), 0.5, 2), "tol": 1e-3},
    {"name": "D4-02 (c) P(X > 2.5 | X > 1.5)", "stated": 0.0455, "derive": lambda: _gtail(2.5, 1.5, 0.5) / _gtail(1.5, 1.5, 0.5), "tol": 1e-3},
    {"name": "D4-02 (c) Q(0) = 0.5", "stated": 0.5, "derive": lambda: _gtail(1.5, 1.5, 0.5), "tol": 1e-6},
    {"name": "D4-02 (d) level t with tail 0.00135, V", "stated": 3.0,
     "derive": lambda: __import__('scipy.optimize', fromlist=['brentq']).brentq(lambda t: _gtail(t, 1.5, 0.5) - 0.00135, 2, 4), "tol": 2e-3},
    {"name": "D4-02 check: three regions add to one", "stated": 1.0,
     "derive": lambda: _gtail(2, 1.5, 0.5) + _area(lambda u: _gpdf(u, 1.5, 0.5), 0.5, 2) + (1 - _gtail(0.5, 1.5, 0.5))},
]



# ---- D4-03 .. D4-06: expectations by quadrature over the amplitude and phase ----
def _EAP(g, alo, ahi, pmf=None):
    """E[g(A, Theta)], Theta uniform over one period, A uniform on [alo, ahi] or a discrete pmf."""
    ph = lambda a: integrate.quad(lambda th: g(a, th), 0, TAU)[0] / TAU
    if pmf:
        return sum(p * ph(a) for a, p in pmf)
    return integrate.quad(lambda a: ph(a) / (ahi - alo), alo, ahi)[0]


def _grow_sim(t1, t2, n=2_000_000, seed=6):
    g = np.random.default_rng(seed)
    A, B = 2 * g.random(n), 4 * g.random(n) - 2
    return float(np.mean((A + B * t1) * (A + B * t2)))


CHECKS += [
    {"name": "D4-03 (a) mean 0 at t = 1 ms (bool)", "stated": 1.0,
     "derive": lambda: float(abs(_EAP(lambda a, th: a * math.cos(400 * math.pi * 1e-3 + th), -3, 3)) < 1e-9)},
    {"name": "D4-03 (b) E[A^2] = 3", "stated": 3.0, "derive": lambda: _area(lambda a: a * a / 6, -3, 3)},
    {"name": "D4-03 (b) R_X(2 ms, 0.5 ms) = 1.5 cos(400 pi 1.5 ms)", "stated": 1.5 * math.cos(400 * math.pi * 1.5e-3),
     "derive": lambda: _EAP(lambda a, th: a * a * math.cos(400 * math.pi * 2e-3 + th) * math.cos(400 * math.pi * 0.5e-3 + th), -3, 3)},
    {"name": "D4-03 (c) P_X = 1.5", "stated": 1.5, "derive": lambda: _EAP(lambda a, th: (a * math.cos(0.7 + th)) ** 2, -3, 3)},
    {"name": "D4-04 (a) E[A] = 2", "stated": 2.0, "derive": lambda: _area(lambda a: a / 2, 1, 3)},
    {"name": "D4-04 (b) E[A^2] = 13/3", "stated": 13 / 3, "derive": lambda: _area(lambda a: a * a / 2, 1, 3)},
    {"name": "D4-04 (b) R_X(5 ms, 2 ms) = (13/6) cos(100 pi 3 ms)", "stated": 13 / 6 * math.cos(100 * math.pi * 3e-3),
     "derive": lambda: _EAP(lambda a, th: a * a * math.sin(100 * math.pi * 5e-3 + th) * math.sin(100 * math.pi * 2e-3 + th), 1, 3)},
    {"name": "D4-04 (c) P_X = 2.17", "stated": 2.17, "derive": lambda: _EAP(lambda a, th: (a * math.sin(th)) ** 2, 1, 3), "tol": 2e-3},
    {"name": "D4-04 (d) mean at t = 5 ms with Theta = 0 is 2 sin(pi/2) = 2", "stated": 2.0,
     "derive": lambda: _area(lambda a: a * math.sin(100 * math.pi * 5e-3) / 2, 1, 3)},
    {"name": "D4-04 check: VAR(A) = 1/3", "stated": 1 / 3, "derive": lambda: _area(lambda a: (a - 2) ** 2 / 2, 1, 3)},
    {"name": "D4-05 (b) E[A^2] = 5", "stated": 5.0, "derive": lambda: 0.5 * 1 + 0.5 * 9},
    {"name": "D4-05 (b) R_X(0.3 ms, 0.1 ms) = 2.5 cos(2000 pi 0.2 ms)", "stated": 2.5 * math.cos(2000 * math.pi * 2e-4),
     "derive": lambda: _EAP(lambda a, th: a * a * math.cos(2000 * math.pi * 3e-4 + th) * math.cos(2000 * math.pi * 1e-4 + th), 0, 0, [(1, 0.5), (3, 0.5)])},
    {"name": "D4-05 (c) P_X = 2.5", "stated": 2.5, "derive": lambda: _EAP(lambda a, th: (a * math.cos(th)) ** 2, 0, 0, [(1, 0.5), (3, 0.5)])},
    {"name": "D4-05 (c) rms 1.58", "stated": 1.58, "derive": lambda: math.sqrt(_EAP(lambda a, th: (a * math.cos(th)) ** 2, 0, 0, [(1, 0.5), (3, 0.5)])), "tol": 1e-3},
]



# ---- D4-07 .. D4-12: averages over the listed phases, and simulated weights ----
def _Ed(g, phases):
    return float(np.mean([g(th) for th in phases]))


_P7 = [np.pi / 4, 3 * np.pi / 4, 5 * np.pi / 4, 7 * np.pi / 4]
_P8 = [0, 2 * np.pi / 3, 4 * np.pi / 3]


def _qsim(t1, t2, w, v, rho, n=2_000_000, seed=12):
    """E[Z(t1)Z(t2)] for Z = X cos(w t) + Y sin(w t), (X, Y) Gaussian with variance v and E[XY] = rho."""
    g = np.random.default_rng(seed)
    xy = g.multivariate_normal([0, 0], [[v, rho], [rho, v]], n)
    z = lambda t: xy[:, 0] * np.cos(w * t) + xy[:, 1] * np.sin(w * t)
    return float(np.mean(z(t1) * z(t2)))


def _psd_weight(R, f0, L):
    """Impulse weight of S at f0: the cosine coefficient of a periodic R over L periods."""
    tau = np.linspace(0, L / f0, 400001)
    return float(np.trapezoid(R(tau) * np.cos(TAU * f0 * tau), tau) / (L / f0)) if hasattr(np, "trapezoid") \
        else float(np.trapz(R(tau) * np.cos(TAU * f0 * tau), tau) / (L / f0))


CHECKS += [
    {"name": "D4-07 (a) mean 0 at t = 7 ms (bool)", "stated": 1.0,
     "derive": lambda: float(abs(_Ed(lambda th: 3 * math.cos(40 * math.pi * 7e-3 + th), _P7)) < 1e-12)},
    {"name": "D4-07 (b) E[cos(beta + 2 Theta)] = 0 (bool)", "stated": 1.0, "derive": lambda: float(abs(_Ed(lambda th: math.cos(0.9 + 2 * th), _P7)) < 1e-12)},
    {"name": "D4-07 (b) R_X(9 ms, 2 ms) = 4.5 cos(40 pi 7 ms)", "stated": 4.5 * math.cos(40 * math.pi * 7e-3),
     "derive": lambda: _Ed(lambda th: 9 * math.cos(40 * math.pi * 9e-3 + th) * math.cos(40 * math.pi * 2e-3 + th), _P7)},
    {"name": "D4-07 (c) impulse weight 2.25 at 20 Hz", "stated": 2.25, "derive": lambda: _psd_weight(lambda t: 4.5 * np.cos(40 * np.pi * t), 20, 10)},
    {"name": "D4-10 (b) R_Z(5 ms, 2 ms) = 2 cos(60 pi 3 ms), simulation", "stated": 2 * math.cos(60 * math.pi * 3e-3),
     "derive": lambda: _qsim(5e-3, 2e-3, 60 * math.pi, 2, 0), "tol": 1e-2},
    {"name": "D4-10 check: E[Z^2] = 2, simulation", "stated": 2.0, "derive": lambda: _qsim(4e-3, 4e-3, 60 * math.pi, 2, 0), "tol": 1e-2},
    {"name": "D4-11 (b) R_Z(3 ms, 1 ms) = 5 cos(200 pi 2 ms), simulation", "stated": 5 * math.cos(200 * math.pi * 2e-3),
     "derive": lambda: _qsim(3e-3, 1e-3, -200 * math.pi, 5, 0, seed=13), "tol": 1e-2},
    {"name": "D4-11 (d) impulse weight 2.5 at 100 Hz", "stated": 2.5, "derive": lambda: _psd_weight(lambda t: 5 * np.cos(200 * np.pi * t), 100, 10)},
]



# ---- D4-13 .. D4-18: filter outputs by numerical integration and simulation ----
def _H2(H, f):
    """|H(f)|^2 from the complex transfer function, never from a closed form."""
    return abs(H(f)) ** 2


_T13 = 0.5e-3
_HY13 = lambda f: 1 - np.exp(-2j * np.pi * f * _T13)
_HV13 = lambda f: 1 + np.exp(-2j * np.pi * f * _T13)


def _int_sinc4():
    return 2 * _area(lambda x: (math.sin(math.pi * x) / (math.pi * x)) ** 4 if x else 1.0, 0, 200, pts=list(range(1, 200)))


def _RY14(tau, T=2e-3):
    """E[Y(t+tau)Y(t)] = (1/T^2) double integral of R_X over the two windows."""
    RX = lambda s: 6 * max(0.0, 1 - abs(s) / T)
    v = integrate.dblquad(lambda b, a: RX(tau + a - b), 0, T, 0, T, epsabs=1e-12)[0]
    return v / T ** 2


def _sim15(n_win=40000, seed=15):
    """Discrete white noise of density N0/2 = 2e-6, averaged over 10 ms windows."""
    g = np.random.default_rng(seed)
    dt, L = 1e-5, 1000
    x = g.normal(0, math.sqrt(2e-6 / dt), size=(n_win + 1) * L)
    y = x.reshape(-1, L).mean(axis=1)
    return y


_Y15 = _sim15()


def _snr(Ss, Sn, H2, lo=-1e4, hi=1e4, pts=None):
    ps = _area(lambda f: Ss(f) * H2(f), lo, hi, pts)
    pn = _area(lambda f: Sn(f) * H2(f), lo, hi, pts)
    return ps, pn


_S16 = lambda f: 5e-3 if abs(f) < 500 else (1.2e-3 if abs(f) < 3000 else 0.0)
_H16 = lambda g, fc: (lambda f: (g if abs(f) < fc else 0.0) ** 2)
_P16 = [-3000, -2000, -500, 500, 2000, 3000]
_S17 = lambda f: 2e-3 * (1 - abs(f) / 3000) if abs(f) < 3000 else 0.0
_P17 = [-3000, -1500, 0, 1500, 3000]
_H18 = lambda f: 1 / (1 + 1j * f / 1600)

CHECKS += [
    # D4-13
    {"name": "D4-13 (a) |H|^2 at 500 Hz = 4 sin^2(pi/4) = 2", "stated": 2.0, "derive": lambda: _H2(_HY13, 500)},
    {"name": "D4-13 (b) S_Y(500) = 2e-3", "stated": 2e-3, "derive": lambda: 1e-3 * _H2(_HY13, 500)},
    {"name": "D4-13 (c) P_Y = 0.727", "stated": 0.727, "derive": lambda: _area(lambda f: 1e-3 * _H2(_HY13, f), -500, 500), "tol": 1e-3},
    {"name": "D4-13 (d) P_V = 3.273", "stated": 3.273, "derive": lambda: _area(lambda f: 1e-3 * _H2(_HV13, f), -500, 500), "tol": 1e-3},
    {"name": "D4-13 check R_X(T) = 2/pi by inverse transform", "stated": 2 / math.pi,
     "derive": lambda: _area(lambda f: 1e-3 * math.cos(2 * math.pi * f * _T13), -500, 500)},
    {"name": "D4-13 check P_Y + P_V = 4 P_X", "stated": 4.0,
     "derive": lambda: _area(lambda f: 1e-3 * (_H2(_HY13, f) + _H2(_HV13, f)), -500, 500)},
    {"name": "D4-13 teach R_X(1 ms) = 0", "stated": 1.0,
     "derive": lambda: float(abs(_area(lambda f: 1e-3 * math.cos(2 * math.pi * f * 1e-3), -500, 500)) < 1e-9)},
    # D4-14
    {"name": "D4-14 (a) |H(f)| at f = 250 Hz equals sinc(0.5) (window integral)", "stated": 2 / math.pi,
     "derive": lambda: abs(_area(lambda t: math.cos(2 * math.pi * 250 * t), 0, 2e-3) / 2e-3 - 1j * _area(lambda t: math.sin(2 * math.pi * 250 * t), 0, 2e-3) / 2e-3)},
    {"name": "D4-14 (b) S_X(0) = 6T = 0.012", "stated": 0.012, "derive": lambda: _area(lambda s: 6 * max(0.0, 1 - abs(s) / 2e-3), -2e-3, 2e-3)},
    {"name": "D4-14 (c) R_Y(T) = 1", "stated": 1.0, "derive": lambda: _RY14(2e-3)},
    {"name": "D4-14 (d) E[Y^2] = 4", "stated": 4.0, "derive": lambda: _RY14(0.0)},
    {"name": "D4-14 check integral of sinc^4 = 2/3", "stated": 2 / 3, "derive": _int_sinc4, "tol": 1e-3},
    {"name": "D4-14 check R_Y vanishes at 2T", "stated": 1.0, "derive": lambda: float(abs(_RY14(4e-3)) < 1e-9)},
    # D4-15
    {"name": "D4-15 (b) first zero of S_Y at 100 Hz (bool)", "stated": 1.0,
     "derive": lambda: float(abs(_area(lambda t: np.exp(-2j * np.pi * 100 * t).real, 0, 0.01)) < 1e-12)},
    {"name": "D4-15 (d) E[Y^2] = 2e-4 by simulation", "stated": 2e-4, "derive": lambda: float(np.mean(_Y15 ** 2)), "tol": 2e-2},
    {"name": "D4-15 (d) R_Y(10 ms) = 0 by simulation (|rho| < 0.02)", "stated": 1.0,
     "derive": lambda: float(abs(np.mean(_Y15[1:] * _Y15[:-1]) / np.mean(_Y15 ** 2)) < 0.02)},
    {"name": "D4-15 check spectral area 2e-6 * 100 = 2e-4", "stated": 2e-4,
     "derive": lambda: 2e-6 * 100 * 2 * _area(lambda x: (math.sin(math.pi * x) / (math.pi * x)) ** 2 if x else 1.0, 0, 450, pts=list(range(1, 450))), "tol": 1e-3},
    {"name": "D4-15 teach E[Y^2] halves when T doubles", "stated": 0.5,
     "derive": lambda: float(np.mean(_Y15.reshape(-1)[: 40000].reshape(-1, 2).mean(axis=1) ** 2) / np.mean(_Y15 ** 2)), "tol": 3e-2},
    # D4-16
    # D4-17
    # D4-18
]



# ---- D4-19 .. D4-24: Gaussian samples, noise bandwidth, bandpass noise ----
from scipy import special, optimize  # noqa: E402


def _S19(f, L=1e3):
    """S_X(f) = 2 int_0^L 8 sinc(4000 t) cos(2 pi f t) dt, through the sine integral Si."""
    k = 8 / (4000 * np.pi)
    a, b = 2 * np.pi * (2000 + f), 2 * np.pi * (2000 - f)
    return 2 * k * 0.5 * (special.sici(a * L)[0] + np.sign(b) * special.sici(abs(b) * L)[0])


def _PY19():
    """R_Y(0) = int R_X(s) h(s) ds with h the 1 kHz ideal lowpass response 2000 sinc(2000 s)."""
    g = lambda s: 8 * np.sinc(4000 * s) * 2000 * np.sinc(2000 * s)
    edges = np.arange(0, 2.0, 1e-3)
    return 2 * sum(integrate.quad(g, edges[i], edges[i + 1])[0] for i in range(len(edges) - 1))


_H20 = lambda f: 1 / (1000 + 2j * np.pi * f)


def _bp(S, lo, hi):
    """The output spectrum of an ideal bandpass filter lo < |f| < hi."""
    return lambda f: S(f) if lo < abs(f) < hi else 0.0


def _iq(Sout, fc):
    """S_nI(f) = S_out(f + fc) + S_out(f - fc), the two shifted bands."""
    return lambda f: Sout(f + fc) + Sout(f - fc)


def _pout(Sout, lo, hi):
    return 2 * _area(Sout, lo, hi, [lo + (hi - lo) * k / 8 for k in range(1, 8)])


_O21 = _bp(lambda f: 4e-9, 19e6, 21e6)
_O22 = _bp(lambda f: 1.5e-15 * abs(f), 9e6, 11e6)
_S23 = lambda f: 3e-9 if abs(f) <= 59e6 else (1e-9 if abs(f) <= 100e6 else 0.0)
_O23 = _bp(_S23, 57e6, 63e6)
_T24 = lambda f: max(0.0, 1 - abs(f) / 2e6)

CHECKS += [
    # D4-19
    {"name": "D4-19 (a) S_X(1000 Hz) = 2e-3 via Si", "stated": 2e-3, "derive": lambda: _S19(1000.0), "tol": 1e-3},
    {"name": "D4-19 (a) S_X(3000 Hz) = 0 via Si (bool)", "stated": 1.0, "derive": lambda: float(abs(_S19(3000.0)) < 1e-6)},
    {"name": "D4-19 (b) P_Y = 4 (time-domain convolution)", "stated": 4.0, "derive": _PY19, "tol": 2e-3},
    {"name": "D4-19 (c) peak of the N(0,8) density 1/sqrt(16 pi)", "stated": 1 / math.sqrt(16 * math.pi),
     "derive": lambda: 1 / _area(lambda x: math.exp(-x * x / 16), -60, 60)},
    {"name": "D4-19 (d) R_X(0.25 ms) = 0 (bool)", "stated": 1.0, "derive": lambda: float(abs(8 * np.sinc(4000 * 0.25e-3)) < 1e-12)},
    {"name": "D4-19 (d) R_X(0.375 ms) = -1.70", "stated": -1.70, "derive": lambda: 8 * float(np.sinc(4000 * 0.375e-3))},
    {"name": "D4-19 check first zero at 1/4000 s", "stated": 0.25e-3,
     "derive": lambda: optimize.brentq(lambda t: np.sinc(4000 * t), 0.1e-3, 0.4e-3)},
    # D4-20
    {"name": "D4-20 (a) |H(0)| = 1e-3", "stated": 1e-3, "derive": lambda: abs(_area(lambda t: math.exp(-1000 * t), 0, 0.05))},
    {"name": "D4-20 (b) P_Y = 5e-10 (time domain, N0/2 int h^2)", "stated": 5e-10, "derive": lambda: 1e-6 * _area(lambda t: math.exp(-2000 * t), 0, 0.05)},
    {"name": "D4-20 (b) P_Y = 5e-10 (frequency domain)", "stated": 5e-10,
     "derive": lambda: integrate.quad(lambda f: 1e-6 * abs(_H20(f)) ** 2, -np.inf, np.inf)[0]},
    {"name": "D4-20 (c) B_neq = 250", "stated": 250.0,
     "derive": lambda: integrate.quad(lambda f: abs(_H20(f)) ** 2, -np.inf, np.inf)[0] / (2 * abs(_H20(0)) ** 2)},
    {"name": "D4-20 (d) R_Y(1 ms) = 5e-10 e^-1", "stated": 5e-10 * math.exp(-1),
     "derive": lambda: 1e-6 * _area(lambda t: math.exp(-1000 * t) * math.exp(-1000 * (t + 1e-3)), 0, 0.05)},
    {"name": "D4-20 err 3 dB bandwidth = 159 Hz", "stated": 159.0,
     "derive": lambda: optimize.brentq(lambda f: abs(_H20(f)) ** 2 / abs(_H20(0)) ** 2 - 0.5, 1, 1000), "tol": 1e-3},
    # D4-21
    # D4-22
    # D4-23
    # D4-24
    {"name": "D4-24 (a) S_X(1.4 MHz)/A = 0.3", "stated": 0.3, "derive": lambda: _T24(1.4e6)},
    {"name": "D4-24 (a) S_X(1.6 MHz)/A = 0.2", "stated": 0.2, "derive": lambda: _T24(1.6e6)},
    {"name": "D4-24 (b) P_Y/A = 1e5", "stated": 1e5, "derive": lambda: _pout(_bp(_T24, 1.4e6, 1.6e6), 1.4e6, 1.6e6)},
    {"name": "D4-24 (c) A = 2e-4", "stated": 2e-4, "derive": lambda: 20 / _pout(_bp(_T24, 1.4e6, 1.6e6), 1.4e6, 1.6e6)},
    {"name": "D4-24 (d) P_X = 400", "stated": 400.0, "derive": lambda: 2e-4 * _area(_T24, -2e6, 2e6, [0])},
    {"name": "D4-24 (d) fraction 0.05", "stated": 0.05,
     "derive": lambda: _pout(_bp(_T24, 1.4e6, 1.6e6), 1.4e6, 1.6e6) / _area(_T24, -2e6, 2e6, [0])},
    {"name": "D4-24 check one band 5e4", "stated": 5e4, "derive": lambda: _area(_T24, 1.4e6, 1.6e6)},
    {"name": "D4-24 err A = 4e-4 with one band", "stated": 4e-4, "derive": lambda: 20 / _area(_T24, 1.4e6, 1.6e6)},
    {"name": "D4-24 teach centre 0.5 MHz: 3e5", "stated": 3e5, "derive": lambda: _pout(_bp(_T24, 0.4e6, 0.6e6), 0.4e6, 0.6e6)},
]



# ---- D4-25 .. D4-30: shaped spectra, sinusoid in noise, in-phase parts ----
_S25 = lambda f: 1.0 if abs(f) < 1e6 else (0.5 if abs(f) < 2e6 else 0.0)
_T26 = lambda f: max(0.0, 1 - abs(f) / 1.2e6)


def _sine_sim(a, fc, t1, t2, n=400_000, seed=27):
    """E[s(t1)s(t2)] for s = a cos(2 pi fc t + Theta), Theta uniform, by simulation."""
    th = np.random.default_rng(seed).uniform(0, TAU, n)
    return float(np.mean(a * np.cos(TAU * fc * t1 + th) * a * np.cos(TAU * fc * t2 + th)))


def _snr_bp(a, n0h, B):
    """Output SNR: the sinusoid power by averaging over one period, the noise by integrating both bands."""
    ps = _area(lambda t: (a * math.cos(TAU * t)) ** 2, 0, 1)
    pn = 2 * _area(lambda f: n0h, -B, B)
    return ps / pn


_O30 = _bp(lambda f: 1e-8, 20e3, 30e3)

CHECKS += [
    # D4-25
    {"name": "D4-25 (b) P_Y/A = 6e5", "stated": 6e5, "derive": lambda: _pout(_bp(_S25, 0.8e6, 1.2e6), 0.8e6, 1.2e6)},
    {"name": "D4-25 (c) A = 5e-5", "stated": 5e-5, "derive": lambda: 30 / _pout(_bp(_S25, 0.8e6, 1.2e6), 0.8e6, 1.2e6)},
    {"name": "D4-25 (d) P_X = 150", "stated": 150.0, "derive": lambda: 5e-5 * _area(_S25, -2e6, 2e6, [-1e6, 1e6])},
    {"name": "D4-25 (d) fraction 0.2", "stated": 0.2,
     "derive": lambda: _pout(_bp(_S25, 0.8e6, 1.2e6), 0.8e6, 1.2e6) / _area(_S25, -2e6, 2e6, [-1e6, 1e6])},
    {"name": "D4-25 teach S_nI flat 1.5 A at 0.1 MHz", "stated": 1.5, "derive": lambda: _iq(_bp(_S25, 0.8e6, 1.2e6), 1e6)(0.1e6)},
    {"name": "D4-25 teach S_nI flat 1.5 A at -0.15 MHz", "stated": 1.5, "derive": lambda: _iq(_bp(_S25, 0.8e6, 1.2e6), 1e6)(-0.15e6)},
    # D4-26
    # D4-27
    {"name": "D4-27 (a) R_s(2 us) = 2 cos(2 pi 0.2) by simulation", "stated": 2 * math.cos(TAU * 0.2),
     "derive": lambda: _sine_sim(2, 1e5, 3e-6, 1e-6), "tol": 2e-2},
    {"name": "D4-27 (d) P_s = 2", "stated": 2.0, "derive": lambda: _sine_sim(2, 1e5, 1e-6, 1e-6), "tol": 1e-2},
    {"name": "D4-27 (d) P_n = 0.08", "stated": 0.08, "derive": lambda: _pout(_bp(lambda f: 1e-5, 98e3, 102e3), 98e3, 102e3)},
    {"name": "D4-27 (d) SNR = 25", "stated": 25.0, "derive": lambda: _snr_bp(2, 1e-5, 2e3)},
    {"name": "D4-27 (d) SNR = 14.0 dB", "stated": 14.0, "derive": lambda: 10 * math.log10(_snr_bp(2, 1e-5, 2e3))},
    {"name": "D4-27 err P_n one band = 0.04", "stated": 0.04, "derive": lambda: _area(lambda f: 1e-5, 98e3, 102e3)},
    # D4-28
    # D4-29
    {"name": "D4-29 (a) R_s(0) = 4.5 by simulation", "stated": 4.5, "derive": lambda: _sine_sim(3, 2e4, 1e-5, 1e-5), "tol": 1e-2},
    {"name": "D4-29 (b) impulse weight 2.25", "stated": 2.25, "derive": lambda: _area(lambda t: (3 * math.cos(TAU * t)) ** 2, 0, 1) / 2},
    {"name": "D4-29 (c) P_n = 8e-3", "stated": 8e-3, "derive": lambda: _pout(_bp(lambda f: 2e-6, 19e3, 21e3), 19e3, 21e3)},
    {"name": "D4-29 (c) SNR = 562.5", "stated": 562.5, "derive": lambda: _snr_bp(3, 2e-6, 1e3)},
    {"name": "D4-29 (c) SNR = 27.5 dB", "stated": 27.5, "derive": lambda: 10 * math.log10(_snr_bp(3, 2e-6, 1e3))},
    {"name": "D4-29 (d) B = 562.5 Hz for 30 dB", "stated": 562.5,
     "derive": lambda: optimize.brentq(lambda B: 10 * math.log10(_snr_bp(3, 2e-6, B)) - 30, 100, 3000)},
    {"name": "D4-29 err B = 1125 Hz", "stated": 1125.0,
     "derive": lambda: optimize.brentq(lambda B: 2 * _snr_bp(3, 2e-6, B) - 1000, 100, 5000)},
    {"name": "D4-29 teach 30.5 dB at 500 Hz", "stated": 30.5, "derive": lambda: 10 * math.log10(_snr_bp(3, 2e-6, 500)), "tol": 1e-3},
    # D4-30
    {"name": "D4-30 (a) P_n = 2e-4", "stated": 2e-4, "derive": lambda: _pout(_O30, 20e3, 30e3)},
    {"name": "D4-30 (b) S_nI(3 kHz) = 2e-8 at fc 25", "stated": 2e-8, "derive": lambda: _iq(_O30, 25e3)(3e3)},
    {"name": "D4-30 (b) S_nI(7 kHz) = 0 at fc 25 (bool)", "stated": 1.0, "derive": lambda: float(_iq(_O30, 25e3)(7e3) == 0)},
    {"name": "D4-30 (c) S_nI(-7 kHz) = 1e-8 at fc 20", "stated": 1e-8, "derive": lambda: _iq(_O30, 20e3)(-7e3)},
    {"name": "D4-30 (c) S_nI(4 kHz) = 1e-8 at fc 20", "stated": 1e-8, "derive": lambda: _iq(_O30, 20e3)(4e3)},
    {"name": "D4-30 (d) P_nI = 2e-4 at fc 25", "stated": 2e-4, "derive": lambda: _area(_iq(_O30, 25e3), -12e3, 12e3, [-5e3, 5e3])},
    {"name": "D4-30 (d) P_nI = 2e-4 at fc 20", "stated": 2e-4, "derive": lambda: _area(_iq(_O30, 20e3), -12e3, 12e3, [-10e3, 0, 10e3])},
]



# ---- renumbered questions: D4-06, 08, 09, 12, 16-18, 21-23, 26, 28, and derived replacements ----
def _ens(x, phases):
    """Ensemble autocorrelation R(t + tau, t) of x(t, theta) over equally likely phases, for arrays."""
    return lambda t, tau: np.mean([x(t + tau, th) * x(t, th) for th in phases], axis=0)


def _wbar(R2, f0, T0, periods=2, nt=400, ntau=8001):
    """Impulse weight at f0 of the period-averaged autocorrelation: average R(t + tau, t) over t, then
    take the cosine coefficient over whole periods of tau."""
    t = np.linspace(0, T0, nt, endpoint=False)
    tau = np.linspace(0, periods * T0, ntau)
    rbar = np.array([np.mean(R2(t, u)) for u in tau])
    y = rbar * np.cos(TAU * f0 * tau)
    return float(np.sum((y[1:] + y[:-1]) / 2 * np.diff(tau)) / (periods * T0))


def _qmom(v, rho, n=2_000_000, seed=21):
    """Sample moments E[X^2], E[XY], E[Y^2] of a simulated Gaussian pair."""
    xy = np.random.default_rng(seed).multivariate_normal([0, 0], [[v, rho], [rho, v]], n)
    return float(np.mean(xy[:, 0] ** 2)), float(np.mean(xy[:, 0] * xy[:, 1])), float(np.mean(xy[:, 1] ** 2))


_M12 = _qmom(2, 0.8)
_W12 = 80 * math.pi


def _R12(t, tau):
    """R_Z(t + tau, t) from the simulated moments of X and Y."""
    mxx, mxy, myy = _M12
    c1, s1, c2, s2 = np.cos(_W12 * (t + tau)), np.sin(_W12 * (t + tau)), np.cos(_W12 * t), np.sin(_W12 * t)
    return mxx * c1 * c2 + mxy * (c1 * s2 + s1 * c2) + myy * s1 * s2


_X08 = lambda t, th: 4 * np.sin(100 * np.pi * t + th)
_X09 = lambda t, th: np.cos(30 * np.pi * t + th)


def _box_impulse():
    """Output of the 10 ms window average to a unit-area input pulse, on a 10 us grid."""
    dt, L = 1e-5, 1000
    x = np.zeros(3 * L)
    x[0] = 1 / dt
    y = np.convolve(x, np.ones(L) / L)[: 3 * L]
    return float(y[L // 2])


CHECKS += [
    # D4-06
    {"name": "D4-06 (a) mean 1 at t = 3 (simulation)", "stated": 1.0,
     "derive": lambda: float(np.mean(2 * np.random.default_rng(7).random(2_000_000) + 3 * (4 * np.random.default_rng(8).random(2_000_000) - 2))), "tol": 1e-2},
    {"name": "D4-06 (b) R_X(1, 2) = 4/3 + 8/3 = 4 (simulation)", "stated": 4.0, "derive": lambda: _grow_sim(1, 2), "tol": 5e-3},
    {"name": "D4-06 (b) E[B^2] = 4/3", "stated": 4 / 3, "derive": lambda: _area(lambda b: b * b / 4, -2, 2)},
    {"name": "D4-06 (c) E[X^2(2)] = 20/3", "stated": 20 / 3,
     "derive": lambda: integrate.dblquad(lambda b, a: (a + 2 * b) ** 2 / 8, 0, 2, -2, 2)[0]},
    {"name": "D4-06 (c) 6.67", "stated": 6.67, "derive": lambda: integrate.dblquad(lambda b, a: (a + 2 * b) ** 2 / 8, 0, 2, -2, 2)[0], "tol": 1e-3},
    {"name": "D4-06 (d) R_X(1,1) = 8/3", "stated": 8 / 3, "derive": lambda: integrate.dblquad(lambda b, a: (a + b) ** 2 / 8, 0, 2, -2, 2)[0]},
    {"name": "D4-06 (d) R_X(3,3) = 40/3", "stated": 40 / 3, "derive": lambda: integrate.dblquad(lambda b, a: (a + 3 * b) ** 2 / 8, 0, 2, -2, 2)[0]},
    {"name": "D4-06 check VAR(X(2)) = 17/3", "stated": 17 / 3,
     "derive": lambda: integrate.dblquad(lambda b, a: (a + 2 * b - 1) ** 2 / 8, 0, 2, -2, 2)[0]},
    # D4-08
    {"name": "D4-08 (a) mean 0 at t = 3 ms (bool)", "stated": 1.0,
     "derive": lambda: float(abs(np.mean([_X08(3e-3, th) for th in _P8])) < 1e-12)},
    {"name": "D4-08 (b) R_X(7 ms, 1 ms) = 8 cos(100 pi 6 ms)", "stated": 8 * math.cos(100 * math.pi * 6e-3),
     "derive": lambda: float(_ens(_X08, _P8)(1e-3, 6e-3))},
    {"name": "D4-08 (b) R_X depends on tau only (bool)", "stated": 1.0,
     "derive": lambda: float(abs(_ens(_X08, _P8)(1e-3, 6e-3) - _ens(_X08, _P8)(4.4e-3, 6e-3)) < 1e-12)},
    {"name": "D4-08 (c) impulse weight 4 at 50 Hz", "stated": 4.0, "derive": lambda: _wbar(_ens(_X08, _P8), 50, 0.02)},
    {"name": "D4-08 check power 8", "stated": 8.0, "derive": lambda: float(_ens(_X08, _P8)(2.3e-3, 0.0))},
    # D4-09
    {"name": "D4-09 (b) R_X(13 ms, 4 ms) two-phase formula", "stated": 0.5 * math.cos(30 * math.pi * 0.009) + 0.5 * math.cos(30 * math.pi * 0.017),
     "derive": lambda: float(_ens(_X09, [0, np.pi])(0.004, 0.009))},
    {"name": "D4-09 (c) R_X(0, 0) = 1", "stated": 1.0, "derive": lambda: float(_ens(_X09, [0, np.pi])(0.0, 0.0))},
    {"name": "D4-09 (c) R_X(1/60, 1/60) = 0 (bool)", "stated": 1.0,
     "derive": lambda: float(abs(_ens(_X09, [0, np.pi])(1 / 60, 0.0)) < 1e-12)},
    {"name": "D4-09 (d) impulse weight 1/4 at 15 Hz", "stated": 0.25, "derive": lambda: _wbar(_ens(_X09, [0, np.pi]), 15, 1 / 15)},
    {"name": "D4-09 (d) period-averaged R at 0 is 1/2", "stated": 0.5,
     "derive": lambda: float(np.mean(_ens(_X09, [0, np.pi])(np.linspace(0, 1 / 15, 4000, endpoint=False), 0.0)))},
    # D4-12
    {"name": "D4-12 (b) R_Z(30 ms, 10 ms) = 2 cos(80 pi 0.02) + 0.8 sin(80 pi 0.04), simulation",
     "stated": 2 * math.cos(80 * math.pi * 0.02) + 0.8 * math.sin(80 * math.pi * 0.04),
     "derive": lambda: _qsim(0.03, 0.01, 80 * math.pi, 2, 0.8, seed=14), "tol": 1e-2},
    {"name": "D4-12 (c) E[Z^2] max 2.8 at t = 3.125 ms, simulation", "stated": 2.8, "derive": lambda: _qsim(3.125e-3, 3.125e-3, 80 * math.pi, 2, 0.8, seed=15), "tol": 1e-2},
    {"name": "D4-12 (c) E[Z^2] min 1.2 at t = 9.375 ms, simulation", "stated": 1.2, "derive": lambda: _qsim(9.375e-3, 9.375e-3, 80 * math.pi, 2, 0.8, seed=16), "tol": 1e-2},
    {"name": "D4-12 (d) average of E[Z^2(t)] over a period is 2", "stated": 2.0,
     "derive": lambda: float(np.mean(_R12(np.linspace(0, 0.025, 4000, endpoint=False), 0.0))), "tol": 1e-2},
    {"name": "D4-12 (d) impulse weight 1 at 40 Hz", "stated": 1.0, "derive": lambda: _wbar(_R12, 40, 0.025), "tol": 1e-2},
    # D4-15 (a), by convolution with the window
    {"name": "D4-15 (a) h(t) = 1/T = 100 (box convolution)", "stated": 100.0, "derive": _box_impulse},
    # D4-16
    {"name": "D4-16 (a) P_s = 2.15", "stated": 2.15, "derive": lambda: _snr(_S16, lambda f: 2e-8, _H16(0.5, 2000), pts=_P16)[0]},
    {"name": "D4-16 (a) output levels 1.25e-3 and 3e-4", "stated": 1.25e-3 + 3e-4, "derive": lambda: 0.25 * (_S16(100) + _S16(1000))},
    {"name": "D4-16 (b) P_n = 2e-5", "stated": 2e-5, "derive": lambda: _snr(_S16, lambda f: 2e-8, _H16(0.5, 2000), pts=_P16)[1]},
    {"name": "D4-16 (c) SNR = 107500", "stated": 107500.0, "derive": lambda: (lambda r: r[0] / r[1])(_snr(_S16, lambda f: 2e-8, _H16(0.5, 2000), pts=_P16))},
    {"name": "D4-16 (c) SNR = 50.3 dB", "stated": 50.3, "derive": lambda: (lambda r: 10 * math.log10(r[0] / r[1]))(_snr(_S16, lambda f: 2e-8, _H16(0.5, 2000), pts=_P16))},
    {"name": "D4-16 (d) gain 5 leaves SNR 107500", "stated": 107500.0, "derive": lambda: (lambda r: r[0] / r[1])(_snr(_S16, lambda f: 2e-8, _H16(5, 2000), pts=_P16))},
    {"name": "D4-16 check input signal power in |f|<2000 = 8.6", "stated": 8.6, "derive": lambda: _area(_S16, -2000, 2000, _P16[1:-1])},
    {"name": "D4-16 teach cut 500 Hz: P_s = 1.25", "stated": 1.25, "derive": lambda: _snr(_S16, lambda f: 2e-8, _H16(0.5, 500), pts=_P16)[0]},
    {"name": "D4-16 teach cut 500 Hz: P_n = 5e-6", "stated": 5e-6, "derive": lambda: _snr(_S16, lambda f: 2e-8, _H16(0.5, 500), pts=_P16)[1]},
    {"name": "D4-16 teach cut 500 Hz: 54.0 dB", "stated": 54.0, "derive": lambda: (lambda r: 10 * math.log10(r[0] / r[1]))(_snr(_S16, lambda f: 2e-8, _H16(0.5, 500), pts=_P16))},
    # D4-17
    {"name": "D4-17 (a) P_s = 18", "stated": 18.0, "derive": lambda: _snr(_S17, lambda f: 5e-9, _H16(2, 1500), pts=_P17)[0]},
    {"name": "D4-17 (b) P_n = 6e-5", "stated": 6e-5, "derive": lambda: _snr(_S17, lambda f: 5e-9, _H16(2, 1500), pts=_P17)[1]},
    {"name": "D4-17 (c) SNR = 3e5", "stated": 3e5, "derive": lambda: (lambda r: r[0] / r[1])(_snr(_S17, lambda f: 5e-9, _H16(2, 1500), pts=_P17))},
    {"name": "D4-17 (c) SNR = 54.8 dB", "stated": 54.8, "derive": lambda: (lambda r: 10 * math.log10(r[0] / r[1]))(_snr(_S17, lambda f: 5e-9, _H16(2, 1500), pts=_P17))},
    {"name": "D4-17 (d) P_s = 24", "stated": 24.0, "derive": lambda: _snr(_S17, lambda f: 5e-9, _H16(2, 3000), pts=_P17)[0]},
    {"name": "D4-17 (d) P_n = 1.2e-4", "stated": 1.2e-4, "derive": lambda: _snr(_S17, lambda f: 5e-9, _H16(2, 3000), pts=_P17)[1]},
    {"name": "D4-17 (d) SNR = 2e5", "stated": 2e5, "derive": lambda: (lambda r: r[0] / r[1])(_snr(_S17, lambda f: 5e-9, _H16(2, 3000), pts=_P17))},
    {"name": "D4-17 (d) SNR = 53.0 dB", "stated": 53.0, "derive": lambda: (lambda r: 10 * math.log10(r[0] / r[1]))(_snr(_S17, lambda f: 5e-9, _H16(2, 3000), pts=_P17))},
    {"name": "D4-17 (d) 1500 Hz better by 1.8 dB", "stated": 1.8,
     "derive": lambda: (lambda a, b: 10 * math.log10((a[0] / a[1]) / (b[0] / b[1])))(_snr(_S17, lambda f: 5e-9, _H16(2, 1500), pts=_P17), _snr(_S17, lambda f: 5e-9, _H16(2, 3000), pts=_P17)), "tol": 3e-2},
    {"name": "D4-17 check whole triangle area = 6", "stated": 6.0, "derive": lambda: _area(_S17, -3000, 3000, [0])},
    {"name": "D4-17 teach limit 4e5", "stated": 4e5, "derive": lambda: (lambda r: r[0] / r[1])(_snr(_S17, lambda f: 5e-9, _H16(2, 1), lo=-2, hi=2, pts=[-1, 1])), "tol": 1e-3},
    {"name": "D4-17 teach limit 56.0 dB", "stated": 56.0, "derive": lambda: (lambda r: 10 * math.log10(r[0] / r[1]))(_snr(_S17, lambda f: 5e-9, _H16(2, 1), lo=-2, hi=2, pts=[-1, 1]))},
    # D4-18
    {"name": "D4-18 (a) |H(1600)|^2 = 1/2", "stated": 0.5, "derive": lambda: _H2(_H18, 1600)},
    {"name": "D4-18 (b) arctan(0.5) = 0.4636", "stated": 0.4636, "derive": lambda: _area(lambda x: 1 / (1 + x * x), 0, 0.5), "tol": 3e-4},
    {"name": "D4-18 (b) P_s = 0.593", "stated": 0.593, "derive": lambda: _area(lambda f: 4e-4 * _H2(_H18, f), -800, 800), "tol": 1e-3},
    {"name": "D4-18 (c) P_n = 2.51e-4", "stated": 2.51e-4, "derive": lambda: integrate.quad(lambda f: 5e-8 * _H2(_H18, f), -np.inf, np.inf)[0], "tol": 2e-3},
    {"name": "D4-18 (d) SNR = 2361", "stated": 2361.0,
     "derive": lambda: _area(lambda f: 4e-4 * _H2(_H18, f), -800, 800) / integrate.quad(lambda f: 5e-8 * _H2(_H18, f), -np.inf, np.inf)[0], "tol": 1e-3},
    {"name": "D4-18 (d) SNR = 33.7 dB", "stated": 33.7,
     "derive": lambda: 10 * math.log10(_area(lambda f: 4e-4 * _H2(_H18, f), -800, 800) / integrate.quad(lambda f: 5e-8 * _H2(_H18, f), -np.inf, np.inf)[0])},
    {"name": "D4-18 check B_neq = 2513 Hz", "stated": 2513.0,
     "derive": lambda: integrate.quad(lambda f: _H2(_H18, f), -np.inf, np.inf)[0] / 2, "tol": 1e-3},
    {"name": "D4-18 teach ideal LPF 800 Hz: P_s = 0.64", "stated": 0.64, "derive": lambda: _area(lambda f: 4e-4, -800, 800)},
    {"name": "D4-18 teach ideal LPF 800 Hz: P_n = 8e-5", "stated": 8e-5, "derive": lambda: _area(lambda f: 5e-8, -800, 800)},
    {"name": "D4-18 teach ideal LPF 800 Hz: 39.0 dB", "stated": 39.0,
     "derive": lambda: 10 * math.log10(_area(lambda f: 4e-4, -800, 800) / _area(lambda f: 5e-8, -800, 800))},
    # D4-19 (a), the area of the spectrum by the sine-integral route
    {"name": "D4-19 (a) area of S_X = 8", "stated": 8.0,
     "derive": lambda: (lambda f: float(np.sum((_S19(f[1:]) + _S19(f[:-1])) / 2 * np.diff(f))))(np.linspace(-3000, 3000, 60001)), "tol": 2e-3},
    # D4-21
    {"name": "D4-21 (a) P_n = 0.016", "stated": 0.016, "derive": lambda: _pout(_O21, 19e6, 21e6)},
    {"name": "D4-21 (b) S_nI(0.4 MHz) = 8e-9", "stated": 8e-9, "derive": lambda: _iq(_O21, 20e6)(0.4e6)},
    {"name": "D4-21 (b) S_nI(1.5 MHz) = 0 (bool)", "stated": 1.0, "derive": lambda: float(_iq(_O21, 20e6)(1.5e6) == 0)},
    {"name": "D4-21 (c) P_nI = 0.016", "stated": 0.016, "derive": lambda: _area(_iq(_O21, 20e6), -3e6, 3e6, [-1e6, 1e6])},
    {"name": "D4-21 teach fc = 19 MHz: S_nI(1.5 MHz) = 4e-9", "stated": 4e-9, "derive": lambda: _iq(_O21, 19e6)(1.5e6)},
    {"name": "D4-21 teach fc = 19 MHz: P_nI = 0.016", "stated": 0.016, "derive": lambda: _area(_iq(_O21, 19e6), -3e6, 3e6, [-2e6, 0, 2e6])},
    # D4-22
    {"name": "D4-22 (a) P_n = 0.06", "stated": 0.06, "derive": lambda: _pout(_O22, 9e6, 11e6)},
    {"name": "D4-22 (b) S_nI(-0.7 MHz) = 3e-8", "stated": 3e-8, "derive": lambda: _iq(_O22, 10e6)(-0.7e6)},
    {"name": "D4-22 (b) S_nI(0.9 MHz) = 3e-8", "stated": 3e-8, "derive": lambda: _iq(_O22, 10e6)(0.9e6)},
    {"name": "D4-22 (c) P_nI = 0.06", "stated": 0.06, "derive": lambda: _area(_iq(_O22, 10e6), -2e6, 2e6, [-1e6, 1e6])},
    {"name": "D4-22 check band edge 1.35e-8", "stated": 1.35e-8, "derive": lambda: _O22(9.0000001e6), "tol": 1e-6},
    {"name": "D4-22 check band edge 1.65e-8", "stated": 1.65e-8, "derive": lambda: _O22(10.9999999e6), "tol": 1e-6},
    # D4-23
    {"name": "D4-23 (a) P_n = 0.02", "stated": 0.02, "derive": lambda: 2 * _area(_O23, 57e6, 63e6, [59e6])},
    {"name": "D4-23 (b) S_nI(0.5 MHz) = 2e-9", "stated": 2e-9, "derive": lambda: _iq(_O23, 60e6)(0.5e6)},
    {"name": "D4-23 (b) S_nI(-2 MHz) = 4e-9", "stated": 4e-9, "derive": lambda: _iq(_O23, 60e6)(-2e6)},
    {"name": "D4-23 (b) S_nI(2 MHz) = 4e-9", "stated": 4e-9, "derive": lambda: _iq(_O23, 60e6)(2e6)},
    {"name": "D4-23 (c) P_nI = 0.02", "stated": 0.02, "derive": lambda: _area(_iq(_O23, 60e6), -4e6, 4e6, [-3e6, -1e6, 1e6, 3e6])},
    {"name": "D4-23 teach fc = 59 MHz: P_nI = 0.02", "stated": 0.02,
     "derive": lambda: _area(_iq(_O23, 59e6), -5e6, 5e6, [-4e6, -2e6, 0, 2e6, 4e6])},
    {"name": "D4-23 teach fc = 59 MHz: spread to |f| < 4 MHz (bool)", "stated": 1.0,
     "derive": lambda: float(_iq(_O23, 59e6)(3.9e6) > 0 and _iq(_O23, 59e6)(4.1e6) == 0)},
    {"name": "D4-23 teach fc = 59 MHz: not flat (bool)", "stated": 1.0,
     "derive": lambda: float(abs(_iq(_O23, 59e6)(1e6) - _iq(_O23, 59e6)(3e6)) > 1e-9)},
    # D4-25 err, from the flat-level integral
    {"name": "D4-25 err A = 3.75e-5", "stated": 3.75e-5, "derive": lambda: 30 / _pout(_bp(lambda f: 1.0, 0.8e6, 1.2e6), 0.8e6, 1.2e6)},
    # D4-26
    {"name": "D4-26 (a) S_X(1.05 MHz)/A = 0.125", "stated": 0.125, "derive": lambda: _T26(1.05e6)},
    {"name": "D4-26 (b) P_Y/A = 18750", "stated": 18750.0, "derive": lambda: 2 * _area(_bp(_T26, 1.05e6, 1.25e6), 1.05e6, 1.25e6, [1.2e6])},
    {"name": "D4-26 (c) A = 8e-4", "stated": 8e-4, "derive": lambda: 15 / (2 * _area(_bp(_T26, 1.05e6, 1.25e6), 1.05e6, 1.25e6, [1.2e6]))},
    {"name": "D4-26 (d) P_X = 960", "stated": 960.0, "derive": lambda: 8e-4 * _area(_T26, -1.2e6, 1.2e6, [0])},
    {"name": "D4-26 (d) fraction 0.0156", "stated": 0.0156, "derive": lambda: 15 / (8e-4 * _area(_T26, -1.2e6, 1.2e6, [0])), "tol": 3e-3},
    {"name": "D4-26 err 16667 A", "stated": 16667.0, "derive": lambda: 2 * _area(lambda f: 1 - f / 1.2e6, 1.05e6, 1.25e6), "tol": 1e-4},
    {"name": "D4-26 err A = 9e-4", "stated": 9e-4, "derive": lambda: 15 / (2 * _area(lambda f: 1 - f / 1.2e6, 1.05e6, 1.25e6))},
    {"name": "D4-26 err 12.5 % high", "stated": 12.5,
     "derive": lambda: 100 * (2 * _area(_bp(_T26, 1.05e6, 1.25e6), 1.05e6, 1.25e6, [1.2e6]) / (2 * _area(lambda f: 1 - f / 1.2e6, 1.05e6, 1.25e6)) - 1)},
    # D4-28
    {"name": "D4-28 (a) R_s(0) = 0.125 by simulation", "stated": 0.125, "derive": lambda: _sine_sim(0.5, 5e4, 2e-6, 2e-6), "tol": 1e-2},
    {"name": "D4-28 (b) impulse weight 0.0625", "stated": 0.0625, "derive": lambda: _area(lambda t: (0.5 * math.cos(TAU * t)) ** 2, 0, 1) / 2},
    {"name": "D4-28 (d) P_n = 0.02", "stated": 0.02, "derive": lambda: _pout(_bp(lambda f: 5e-7, 40e3, 60e3), 40e3, 60e3)},
    {"name": "D4-28 (d) SNR = 6.25", "stated": 6.25, "derive": lambda: _snr_bp(0.5, 5e-7, 1e4)},
    {"name": "D4-28 (d) SNR = 7.96 dB", "stated": 7.96, "derive": lambda: 10 * math.log10(_snr_bp(0.5, 5e-7, 1e4))},
    {"name": "D4-28 (d) P_n = 8e-3 at 4 kHz", "stated": 8e-3, "derive": lambda: _pout(_bp(lambda f: 5e-7, 46e3, 54e3), 46e3, 54e3)},
    {"name": "D4-28 (d) SNR = 15.625", "stated": 15.625, "derive": lambda: _snr_bp(0.5, 5e-7, 4e3)},
    {"name": "D4-28 (d) SNR = 11.94 dB", "stated": 11.94, "derive": lambda: 10 * math.log10(_snr_bp(0.5, 5e-7, 4e3))},
    {"name": "D4-28 check 3.98 dB", "stated": 3.98, "derive": lambda: 10 * math.log10(_snr_bp(0.5, 5e-7, 4e3) / _snr_bp(0.5, 5e-7, 1e4))},
    {"name": "D4-28 err 0.25 is the peak square", "stated": 0.25,
     "derive": lambda: float(np.max((0.5 * np.cos(np.linspace(0, TAU, 1001))) ** 2))},
    # D4-29 check, from the two SNRs
    {"name": "D4-29 check 2.5 dB", "stated": 2.5, "derive": lambda: 10 * math.log10(_snr_bp(3, 2e-6, 562.5) / _snr_bp(3, 2e-6, 1000)), "tol": 1e-2},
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
