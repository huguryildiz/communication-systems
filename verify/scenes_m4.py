"""Module 4 numbers, each reached by a route the slide does not take: a
probability by enumerating outcomes or by simulating them with a fixed seed,
a Gaussian probability by integrating the density numerically, an
expectation over a random phase or amplitude by quadrature over its density,
a spectrum by the FFT of a sampled autocorrelation, and a noise property by
filtering seeded Gaussian samples. A Monte Carlo check carries a tolerance a
few times its own standard error."""

import math
from itertools import product

import numpy as np
from scipy import integrate

DEFAULT_TOL = 5e-3


def _gpdf(x, m, s):
    return np.exp(-(x - m) ** 2 / (2 * s * s)) / np.sqrt(2 * np.pi * s * s)


def _area(f, a, b):
    """The integral of f over [a, b] by adaptive quadrature."""
    return integrate.quad(f, a, b, limit=400)[0]


def _gtail(x, m, s):
    """P(X > x) for X ~ N(m, s^2), integrating the density itself (no Q table)."""
    return _area(lambda u: _gpdf(u, m, s), x, m + 40 * s)


# ---- 4.1 binary channel: enumerate the four paths ----
_PX = {0: 0.4, 1: 0.6}
_PY_X = {(0, 0): 0.98, (0, 1): 0.02, (1, 0): 0.05, (1, 1): 0.95}
_J = {(x, y): _PX[x] * _PY_X[(x, y)] for x, y in product((0, 1), (0, 1))}


def _sim_channel(n=2_000_000, seed=4):
    """Error rate and P(Y=1) of the example channel, by simulation."""
    g = np.random.default_rng(seed)
    x = g.random(n) < 0.6
    u = g.random(n)
    flip = np.where(x, u < 0.05, u < 0.02)
    y = x ^ flip
    return flip.mean(), y.mean(), x[y].mean()


_SIM = _sim_channel()


def _binom(n, p, k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)


# ---- 4.1 covariance example by Monte Carlo ----
_g = np.random.default_rng(41)
_X = 2 + _g.standard_normal(4_000_000)
_Y = -1 + 2 * _g.standard_normal(4_000_000)
_Z, _W = _X + _Y, 2 * _X - _Y


# ---- 4.1 dice ----
_DICE = np.array([i + j + k for i in range(1, 7) for j in range(1, 7) for k in range(1, 7)])


CHECKS = [
    # m4-prob
    {"name": "4.1 m4-prob ask: P(odd | X > 3) by counting", "stated": 1 / 3,
     "derive": lambda: sum(1 for k in (4, 5, 6) if k % 2) / 3},
    # m4-bayes
    {"name": "4.1 m4-bayes ask: P(X=1, Y=1)", "stated": 0.54,
     "derive": lambda: np.mean((np.random.default_rng(2).random(10**6) < 0.6) & (np.random.default_rng(3).random(10**6) < 0.9)), "tol": 5e-3},
    # m4-ex-bsc
    {"name": "4.1 m4-ex-bsc: P(Y=1) by enumeration", "stated": 0.578, "derive": lambda: _J[(0, 1)] + _J[(1, 1)]},
    {"name": "4.1 m4-ex-bsc: P(Y=1) by simulation", "stated": 0.578, "derive": lambda: _SIM[1], "tol": 3e-3},
    {"name": "4.1 m4-ex-bsc: path 0 -> 1", "stated": 0.008, "derive": lambda: _J[(0, 1)]},
    {"name": "4.1 m4-ex-bsc: path 1 -> 1", "stated": 0.570, "derive": lambda: _J[(1, 1)]},
    {"name": "4.1 m4-ex-bsc: path 0 -> 0", "stated": 0.392, "derive": lambda: _J[(0, 0)]},
    {"name": "4.1 m4-ex-bsc: path 1 -> 0", "stated": 0.030, "derive": lambda: _J[(1, 0)]},
    {"name": "4.1 m4-ex-bsc-b: P(X=1|Y=1) by simulation", "stated": 0.986, "derive": lambda: _SIM[2], "tol": 2e-3},
    {"name": "4.1 m4-ex-bsc-b: P(X=1|Y=1) by enumeration", "stated": 0.986, "derive": lambda: _J[(1, 1)] / (_J[(0, 1)] + _J[(1, 1)])},
    {"name": "4.1 m4-ex-bsc-b: error probability by simulation", "stated": 0.038, "derive": lambda: _SIM[0], "tol": 2e-2},
    {"name": "4.1 m4-ex-bsc-b: P(Y=0)", "stated": 0.422, "derive": lambda: _J[(0, 0)] + _J[(1, 0)]},
    {"name": "4.1 m4-ex-bsc-b: a received 1 is wrong, %", "stated": 1.4, "derive": lambda: 100 * _J[(0, 1)] / 0.578, "tol": 2e-2},
    # m4-rv
    {"name": "4.1 m4-rv: P(X=0), five bits, p = 0.2", "stated": 0.328, "derive": lambda: sum(np.prod([0.2 if bit else 0.8 for bit in w]) for w in product((0, 1), repeat=5) if sum(w) == 0), "tol": 2e-3},
    {"name": "4.1 m4-rv: P(X=1) by enumerating the 32 words", "stated": 0.410,
     "derive": lambda: sum(np.prod([0.2 if bit else 0.8 for bit in w]) for w in product((0, 1), repeat=5) if sum(w) == 1), "tol": 2e-3},
    {"name": "4.1 m4-rv ask: F_X(1)", "stated": 0.737,
     "derive": lambda: sum(np.prod([0.2 if bit else 0.8 for bit in w]) for w in product((0, 1), repeat=5) if sum(w) <= 1), "tol": 1e-3},
    # m4-gauss
    {"name": "4.1 m4-gauss ask: P(X>2) for N(0,4) equals Q(1)", "stated": _gtail(1, 0, 1), "derive": lambda: _gtail(2, 0, 2), "tol": 1e-9},
    # m4-ex-gauss
    {"name": "4.1 m4-ex-gauss: P(X>8), N(2,9)", "stated": 0.0228, "derive": lambda: _gtail(8, 2, 3), "tol": 3e-3},
    {"name": "4.1 m4-ex-gauss: Q(2) = 0.02275", "stated": 0.02275, "derive": lambda: _gtail(2, 0, 1), "tol": 1e-4},
    {"name": "4.1 m4-ex-gauss-b: P(-1<X<5)", "stated": 0.683, "derive": lambda: _area(lambda u: _gpdf(u, 2, 3), -1, 5), "tol": 1e-3},
    {"name": "4.1 m4-ex-gauss-b: Q(1) = 0.1587", "stated": 0.1587, "derive": lambda: _gtail(1, 0, 1), "tol": 1e-3},
    {"name": "4.1 m4-ex-gauss-b error: Q(6/9)", "stated": 0.25, "derive": lambda: _gtail(6 / 9, 0, 1), "tol": 2e-2},
    {"name": "4.1 m4-ex-gauss-b error: eleven times too large", "stated": 11.0, "derive": lambda: _gtail(6 / 9, 0, 1) / _gtail(2, 0, 1), "tol": 2e-2},
    # m4-func: Y = -3X + 2 with X ~ N(1,4), by Monte Carlo
    {"name": "4.1 m4-func ask: mean of Y", "stated": -1.0,
     "derive": lambda: np.mean(-3 * (1 + 2 * np.random.default_rng(5).standard_normal(10**6)) + 2), "tol": 1e-2},
    {"name": "4.1 m4-func ask: variance of Y", "stated": 36.0,
     "derive": lambda: np.var(-3 * (1 + 2 * np.random.default_rng(5).standard_normal(10**6)) + 2), "tol": 1e-2},
    # m4-joint
    {"name": "4.1 m4-joint ask: VAR(X - 2Y)", "stated": 8.0,
     "derive": lambda: np.var(2 * np.random.default_rng(6).standard_normal(10**6) - 2 * np.random.default_rng(7).standard_normal(10**6)), "tol": 1e-2},
    # m4-ex-cov
    {"name": "4.1 m4-ex-cov: E[Z]", "stated": 1.0, "derive": lambda: _Z.mean(), "tol": 1e-2},
    {"name": "4.1 m4-ex-cov ask: E[W]", "stated": 5.0, "derive": lambda: _W.mean(), "tol": 2e-3},
    {"name": "4.1 m4-ex-cov: E[X^2]", "stated": 5.0, "derive": lambda: np.mean(_X ** 2), "tol": 3e-3},
    {"name": "4.1 m4-ex-cov: E[Y^2]", "stated": 5.0, "derive": lambda: np.mean(_Y ** 2), "tol": 5e-3},
    {"name": "4.1 m4-ex-cov: E[XY]", "stated": -2.0, "derive": lambda: np.mean(_X * _Y), "tol": 5e-3},
    {"name": "4.1 m4-ex-cov: E[WZ]", "stated": 3.0, "derive": lambda: np.mean(_W * _Z), "tol": 1e-2},
    {"name": "4.1 m4-ex-cov-b: COV(W,Z)", "stated": -2.0, "derive": lambda: np.cov(_W, _Z)[0, 1], "tol": 1e-2},
    {"name": "4.1 m4-ex-cov-b: VAR(Z)", "stated": 5.0, "derive": lambda: _Z.var(), "tol": 3e-3},
    {"name": "4.1 m4-ex-cov-b: VAR(W)", "stated": 8.0, "derive": lambda: _W.var(), "tol": 3e-3},
    {"name": "4.1 m4-ex-cov-b: rho(W,Z)", "stated": -0.316, "derive": lambda: np.corrcoef(_W, _Z)[0, 1], "tol": 1e-2},
    # m4-clt
    {"name": "4.1 m4-clt ask: variance of the average of 12 uniforms", "stated": 1 / 144,
     "derive": lambda: np.random.default_rng(8).random((400000, 12)).mean(axis=1).var(), "tol": 1e-2},
    # m4-real-prob
    {"name": "4.1 m4-real-prob: P(no error), 12000 bits at 1e-4", "stated": 0.301, "derive": lambda: _binom(12000, 1e-4, 0), "tol": 2e-3},
    {"name": "4.1 m4-real-prob: mean number of errors", "stated": 1.2,
     "derive": lambda: sum(k * _binom(12000, 1e-4, k) for k in range(60))},
    {"name": "4.1 m4-real-prob: P(|X| > 6 uV), sigma = 2 uV", "stated": 0.0027, "derive": lambda: 2 * _gtail(6, 0, 2), "tol": 2e-2},
    {"name": "4.1 m4-real-prob: Rayleigh 10 dB below rms (integrated density)", "stated": 0.095,
     "derive": lambda: _area(lambda v: v * np.exp(-v * v / 2), 0, np.sqrt(2) / np.sqrt(10)), "tol": 1e-2},
    {"name": "4.1 m4-real-prob: 1 - e^-0.1", "stated": 0.095, "derive": lambda: 1 - math.exp(-0.1), "tol": 1e-2},
    {"name": "4.1 m4-real-prob: mean of three dice", "stated": 10.5, "derive": lambda: _DICE.mean()},
    {"name": "4.1 m4-real-prob: variance of three dice", "stated": 8.75, "derive": lambda: _DICE.var()},
    # m4-lab-prob (laboratory X) equation cards
    {"name": "4.1 lab X: variance of the uniform on [0,1]", "stated": 1 / 12, "derive": lambda: _area(lambda u: (u - 0.5) ** 2, 0, 1)},
    {"name": "4.1 lab X: Bernoulli variance p(1-p), p = 0.2", "stated": 0.16, "derive": lambda: np.var([1] * 2 + [0] * 8)},
    {"name": "4.1 lab X: die mean", "stated": 3.5, "derive": lambda: np.mean([1, 2, 3, 4, 5, 6])},
    {"name": "4.1 lab X: die variance 35/12", "stated": 35 / 12, "derive": lambda: np.var([1, 2, 3, 4, 5, 6])},
]


# ---- 4.2 random processes: expectations by quadrature over the phase and amplitude ----
def _Eth(g, lo=0.0, hi=2 * np.pi):
    """E[g(Theta)] for Theta uniform on [lo, hi), by quadrature."""
    return _area(g, lo, hi) / (hi - lo)


def _EAth(g):
    """E[g(A, Theta)] for A uniform on [0, 2] and Theta uniform on [0, 2 pi), independent."""
    return integrate.dblquad(lambda th, a: g(a, th) / (2 * 2 * np.pi), 0, 2, 0, 2 * np.pi)[0]


_W60, _W50 = 2 * np.pi * 60, 2 * np.pi * 50

CHECKS += [
    {"name": "4.2 m4-mean ask: half-range mean at t = 0.3 s is -(2/pi) sin(0.6 pi)", "stated": -(2 / math.pi) * math.sin(0.6 * math.pi),
     "derive": lambda: _Eth(lambda th: math.cos(2 * math.pi * 0.3 + th), 0, math.pi)},
    {"name": "4.2 m4-ex-phase: mean is 0 at t = 7 ms (bool)", "stated": 1.0,
     "derive": lambda: float(abs(_Eth(lambda th: 3 * math.cos(_W60 * 0.007 + th))) < 1e-9)},
    {"name": "4.2 m4-ex-phase-b: R_X(4 ms, 1 ms) = 4.5 cos(2 pi 60 * 3 ms)", "stated": 4.5 * math.cos(_W60 * 0.003),
     "derive": lambda: _Eth(lambda th: 9 * math.cos(_W60 * 0.004 + th) * math.cos(_W60 * 0.001 + th))},
    {"name": "4.2 m4-ex-phase-b: R_X(0) = 4.5", "stated": 4.5, "derive": lambda: _Eth(lambda th: 9 * math.cos(_W60 * 0.002 + th) ** 2)},
    {"name": "4.2 m4-ex-phase-b: half-range mean -(6/pi) sin at t = 1/240 s", "stated": -1.910,
     "derive": lambda: _Eth(lambda th: 3 * math.cos(_W60 / 240 + th), 0, math.pi), "tol": 1e-3},
    {"name": "4.2 m4-ex-amp: E[A] = 1", "stated": 1.0, "derive": lambda: _area(lambda a: a / 2, 0, 2)},
    {"name": "4.2 m4-ex-amp: mean 0 at t = 3 ms (bool)", "stated": 1.0,
     "derive": lambda: float(abs(_EAth(lambda a, th: a * math.cos(_W50 * 0.003 + th))) < 1e-9)},
    {"name": "4.2 m4-ex-amp-b: E[A^2] = 4/3", "stated": 4 / 3, "derive": lambda: _area(lambda a: a * a / 2, 0, 2)},
    {"name": "4.2 m4-ex-amp-b: E[A^2] = VAR + mean^2 = 4/12 + 1", "stated": 4 / 3,
     "derive": lambda: _area(lambda a: (a - 1) ** 2 / 2, 0, 2) + 1},
    {"name": "4.2 m4-ex-amp-b: E[X^2(t)] = 2/3 (double quadrature)", "stated": 2 / 3,
     "derive": lambda: _EAth(lambda a, th: (a * math.cos(_W50 * 0.004 + th)) ** 2)},
    {"name": "4.2 m4-ex-amp-b: R_X(tau = 2 ms) = (2/3) cos(100 pi tau)", "stated": (2 / 3) * math.cos(100 * math.pi * 0.002),
     "derive": lambda: _EAth(lambda a, th: a * a * math.cos(_W50 * 0.013 + th) * math.cos(_W50 * 0.011 + th))},
    {"name": "4.2 m4-ex-amp-b: (E[A])^2 version gives 1/2", "stated": 0.5,
     "derive": lambda: _area(lambda a: a / 2, 0, 2) ** 2 * _Eth(lambda th: math.cos(th) ** 2)},
    {"name": "4.2 m4-real-rp: mains mean square 325^2/2", "stated": 325 ** 2 / 2, "derive": lambda: _Eth(lambda th: (325 * math.cos(th)) ** 2)},
    {"name": "4.2 m4-real-rp: mains rms 230 V", "stated": 230.0,
     "derive": lambda: math.sqrt(_Eth(lambda th: (325 * math.cos(_W50 * 0.001 + th)) ** 2)), "tol": 2e-3},
    {"name": "4.2 m4-real-rp: room temperature mean 21 C at t = 7 h", "stated": 21.0,
     "derive": lambda: _Eth(lambda th: 21 + 3 * math.cos(2 * math.pi * 7 / 24 + th))},
    {"name": "4.2 m4-real-rp: +-1 V bits, E[X^2] = 1", "stated": 1.0, "derive": lambda: np.mean(np.array([1.0, -1.0]) ** 2)},
    # laboratory Y equation cards and notes
    {"name": "4.2 lab Y: amplitude process power 2/3", "stated": 2 / 3, "derive": lambda: _EAth(lambda a, th: (a * math.cos(th)) ** 2)},
    {"name": "4.2 lab Y: no-phase mean cos(2 pi t) at t = 0.1", "stated": math.cos(0.2 * math.pi),
     "derive": lambda: _area(lambda a: a * math.cos(0.2 * math.pi) / 2, 0, 2)},
    {"name": "4.2 lab Y: no-phase R(0.1, 0.3) = (4/3) cos cos", "stated": (4 / 3) * math.cos(0.2 * math.pi) * math.cos(0.6 * math.pi),
     "derive": lambda: _area(lambda a: a * a * math.cos(0.2 * math.pi) * math.cos(0.6 * math.pi) / 2, 0, 2)},
    {"name": "4.2 lab Y: half-phase R depends only on tau (t1 = 0.2 vs 0.7, tau = 0.15)", "stated": 0.5 * math.cos(2 * math.pi * 0.15),
     "derive": lambda: _Eth(lambda th: math.cos(2 * math.pi * 0.7 + th) * math.cos(2 * math.pi * 0.55 + th), 0, math.pi)},
]


# ---- 4.3 stationary processes and two processes ----
def _Edisc(g, phases):
    """E[g(Theta)] for Theta equally likely over a finite set of phases."""
    return float(np.mean([g(th) for th in phases]))


_P4 = [0, np.pi / 2, np.pi, 3 * np.pi / 2]
_W25 = 2 * np.pi * 25


def _quad_sim(t1, t2, v1=4.0, v2=4.0, n=1_000_000, seed=43):
    """E[Z(t1)Z(t2)] for Z = X cos + Y sin with independent Gaussian X, Y, by simulation."""
    g = np.random.default_rng(seed)
    X, Y = g.normal(0, np.sqrt(v1), n), g.normal(0, np.sqrt(v2), n)
    z = lambda t: X * np.cos(_W25 * t) + Y * np.sin(_W25 * t)
    return float(np.mean(z(t1) * z(t2)))


CHECKS += [
    {"name": "4.3 m4-wss: random phase R(t1, t1 - 0.2) is the same at t1 = 0 and 0.3 (bool)", "stated": 1.0,
     "derive": lambda: float(abs(_Eth(lambda th: math.cos(th) * math.cos(-0.4 * math.pi + th))
                                 - _Eth(lambda th: math.cos(0.6 * math.pi + th) * math.cos(0.2 * math.pi + th))) < 1e-9)},
    {"name": "4.3 m4-wss: A cos 2 pi t, R(0.3, 0.1) differs from R(0, -0.2) (bool)", "stated": 1.0,
     "derive": lambda: float(abs(_area(lambda a: a * a * math.cos(0.6 * math.pi) * math.cos(0.2 * math.pi) / 2, 0, 2)
                                 - _area(lambda a: a * a * math.cos(-0.4 * math.pi) / 2, 0, 2)) > 0.1)},
    {"name": "4.3 m4-acf-props: R_X(0) = 4 for 4 e^{-2|tau|}", "stated": 4.0, "derive": lambda: 4 * math.exp(0)},
    {"name": "4.3 m4-cyclo: average autocorrelation at tau = 0.1 is (2/3) cos(0.2 pi)", "stated": (2 / 3) * math.cos(0.2 * math.pi),
     "derive": lambda: _area(lambda t: (4 / 3) * math.cos(2 * math.pi * (t + 0.1)) * math.cos(2 * math.pi * t), 0, 1)},
    {"name": "4.3 m4-cyclo ask: average autocorrelation at 0 is 2/3", "stated": 2 / 3,
     "derive": lambda: _area(lambda t: _area(lambda a: a * a / 2, 0, 2) * math.cos(2 * math.pi * t) ** 2, 0, 1)},
    {"name": "4.3 m4-ergodic: random-phase time average over 50 periods is 0 (bool)", "stated": 1.0,
     "derive": lambda: float(abs(_area(lambda t: math.cos(2 * math.pi * t + 0.8), 0, 50) / 50) < 1e-9)},
    {"name": "4.3 m4-ergodic ask: m_X = E[A] = 1 for the random level", "stated": 1.0, "derive": lambda: _area(lambda a: a / 2, 0, 2)},
    {"name": "4.3 m4-ex-disc: four-phase mean is 0 at t = 13 ms (bool)", "stated": 1.0,
     "derive": lambda: float(abs(_Edisc(lambda th: 2 * math.cos(20 * math.pi * 0.013 + th), _P4)) < 1e-12)},
    {"name": "4.3 m4-ex-disc-b: E[cos(beta + 2 Theta)] = 0 over four phases (bool)", "stated": 1.0,
     "derive": lambda: float(abs(_Edisc(lambda th: math.cos(0.7 + 2 * th), _P4)) < 1e-12)},
    {"name": "4.3 m4-ex-disc-b: R_X(13 ms, 4 ms) = 2 cos(20 pi * 9 ms)", "stated": 2 * math.cos(20 * math.pi * 0.009),
     "derive": lambda: _Edisc(lambda th: 4 * math.cos(20 * math.pi * 0.013 + th) * math.cos(20 * math.pi * 0.004 + th), _P4)},
    {"name": "4.3 m4-ex-disc-b: R_X(0) = 2", "stated": 2.0, "derive": lambda: _Edisc(lambda th: 4 * math.cos(0.3 + th) ** 2, _P4)},
    {"name": "4.3 m4-ex-disc-b: time average of one sample function over a period is 0 (bool)", "stated": 1.0,
     "derive": lambda: float(abs(_area(lambda t: 2 * math.cos(20 * math.pi * t + np.pi / 2), 0, 0.1)) < 1e-12)},
    {"name": "4.3 m4-ex-disc-b: two phases give E[cos(beta + 2 Theta)] = cos(beta)", "stated": math.cos(0.7),
     "derive": lambda: _Edisc(lambda th: math.cos(0.7 + 2 * th), [0, np.pi])},
    {"name": "4.3 m4-cross: R_XY(0.15) = -(1/2) sin(0.3 pi)", "stated": -0.5 * math.sin(0.3 * math.pi),
     "derive": lambda: _Eth(lambda th: math.cos(2 * math.pi * 0.4 + th) * math.sin(2 * math.pi * 0.25 + th))},
    {"name": "4.3 m4-cross: R_YX(0.15) = +(1/2) sin(0.3 pi)", "stated": 0.5 * math.sin(0.3 * math.pi),
     "derive": lambda: _Eth(lambda th: math.sin(2 * math.pi * 0.4 + th) * math.cos(2 * math.pi * 0.25 + th))},
    {"name": "4.3 m4-cross ask: R_XY(0) = 0 (bool)", "stated": 1.0,
     "derive": lambda: float(abs(_Eth(lambda th: math.cos(0.9 + th) * math.sin(0.9 + th))) < 1e-12)},
    {"name": "4.3 m4-sum-acf: R_Z(0) = 1.81 for X(t) + X(t - 0.1)", "stated": 1.81,
     "derive": lambda: _Eth(lambda th: (math.cos(0.5 + th) + math.cos(0.5 - 0.2 * math.pi + th)) ** 2), "tol": 1e-3},
    {"name": "4.3 m4-sum-acf: without cross terms 2 R_X(0) = 1", "stated": 1.0, "derive": lambda: 2 * _Eth(lambda th: math.cos(th) ** 2)},
    {"name": "4.3 m4-sum-acf ask: powers 3 W + 2 W of independent processes give 5 W", "stated": 5.0,
     "derive": lambda: integrate.dblquad(lambda a, b: (math.sqrt(6) * math.cos(0.4 + a) + 2 * math.cos(0.4 + b)) ** 2 / (4 * np.pi ** 2),
                                         0, 2 * np.pi, 0, 2 * np.pi)[0]},
    {"name": "4.3 m4-ex-quad-b: R_Z(3 ms, 1 ms) = 4 cos(50 pi * 2 ms), simulation", "stated": 4 * math.cos(50 * math.pi * 0.002),
     "derive": lambda: _quad_sim(0.003, 0.001), "tol": 2e-2},
    {"name": "4.3 m4-ex-quad-b: E[Z^2] = 4, simulation", "stated": 4.0, "derive": lambda: _quad_sim(0.0071, 0.0071), "tol": 2e-2},
    {"name": "4.3 m4-ex-quad-b: unequal variances formula 2.5 cos + 1.5 cos(sum) at (7 ms, 2 ms)",
     "stated": 2.5 * math.cos(_W25 * 0.005) + 1.5 * math.cos(_W25 * 0.009),
     "derive": lambda: 4 * math.cos(_W25 * 0.007) * math.cos(_W25 * 0.002) + math.sin(_W25 * 0.007) * math.sin(_W25 * 0.002)},
    {"name": "4.3 m4-ex-quad-b figure: variances 4, 1 give 4 cos at t1 = 0 and cos at t1 = 10 ms (tau = 3 ms)",
     "stated": 4 * math.cos(_W25 * 0.003) - math.cos(_W25 * 0.003),
     "derive": lambda: _quad_sim(0.0, -0.003, 4, 1) - _quad_sim(0.01, 0.007, 4, 1), "tol": 3e-2},
    {"name": "4.3 m4-real-wss: hum R_X(0) = 50 (mV)^2 for 10 mV", "stated": 50.0, "derive": lambda: _Eth(lambda th: (10 * math.cos(th)) ** 2)},
    {"name": "4.3 lab Z: random level R_X = E[A^2] = 4/3", "stated": 4 / 3, "derive": lambda: _area(lambda a: a * a / 2, 0, 2)},
    {"name": "4.3 lab Z: four phases R_X(0.2) = 0.5 cos(0.4 pi)", "stated": 0.5 * math.cos(0.4 * math.pi),
     "derive": lambda: _Edisc(lambda th: math.cos(1.0 + th) * math.cos(1.0 - 0.4 * math.pi + th), _P4)},
]


# ---- 4.4 LTI systems and power spectra: convolution sums and numerical transforms ----
def _ft_even(R, f, L, n=400001):
    """S(f) = integral of an even R(tau) cos(2 pi f tau) over [-L, L], by the trapezoid rule."""
    tau = np.linspace(-L, L, n)
    return float(np.trapezoid(R(tau) * np.cos(2 * np.pi * f * tau), tau)) if hasattr(np, "trapezoid") \
        else float(np.trapz(R(tau) * np.cos(2 * np.pi * f * tau), tau))


def _lti_sim(n=400_000, seed=44):
    """Mean of a first-order lowpass with dc gain 1.5 driven by a mean-2 white sequence."""
    g = np.random.default_rng(seed)
    x = 2 + 0.9 * g.standard_normal(n)
    y = np.zeros(n); s = 3.0
    for i in range(n):
        s += 0.12 * (1.5 * x[i] - s); y[i] = s
    return float(y[1000:].mean())


def _tri(x):
    return np.maximum(0, 1 - np.abs(x))


def _moving_avg_power():
    """E[Y^2] for the moving average over T = 1 of R_X = 4 tri, by a double sum over the window."""
    u = (np.arange(800) + 0.5) / 800
    return float(np.mean(4 * _tri(u[:, None] - u[None, :])))


CHECKS += [
    {"name": "4.4 m4-lti-mean: output mean 3 for m_X = 2, H(0) = 1.5 (simulated filter)", "stated": 3.0, "derive": _lti_sim, "tol": 1e-2},
    {"name": "4.4 m4-lti-xcorr ask: white input reads out h(-tau): R_XY(-0.3) for h = e^{-t}u(t)", "stated": math.exp(-0.3),
     "derive": lambda: _area(lambda u: float(_gpdf(-0.3 + u, 0, 1e-3)) * math.exp(-u), 0.25, 0.35), "tol": 1e-3},
    {"name": "4.4 m4-lti-acf ask: R_Y(0) = int h^2 = 1 for h = 1 on [0,1]", "stated": 1.0, "derive": lambda: _area(lambda u: 1.0, 0, 1)},
    {"name": "4.4 m4-lti-xcorr figure: R_Y(0) of the moving average is 8/3", "stated": 8 / 3, "derive": _moving_avg_power, "tol": 2e-3},
    {"name": "4.4 m4-psd: impulse weight 9/4 = 2.25 (half of R_X(0) = 4.5)", "stated": 2.25,
     "derive": lambda: _Eth(lambda th: (3 * math.cos(th)) ** 2) / 2},
    {"name": "4.4 m4-psd: S_X(0) of 4 e^{-2|tau|} is 16/4 = 4", "stated": 4.0, "derive": lambda: _ft_even(lambda t: 4 * np.exp(-2 * np.abs(t)), 0.0, 30), "tol": 1e-4},
    {"name": "4.4 m4-psd: S_X(0.5) = 16/(4 + pi^2)", "stated": 16 / (4 + math.pi ** 2),
     "derive": lambda: _ft_even(lambda t: 4 * np.exp(-2 * np.abs(t)), 0.5, 30), "tol": 1e-4},
    {"name": "4.4 m4-psd: area of 16/(4 + 4 pi^2 f^2) is 4", "stated": 4.0,
     "derive": lambda: 2 * integrate.quad(lambda f: 16 / (4 + 4 * math.pi ** 2 * f * f), 0, np.inf)[0]},
    {"name": "4.4 m4-psd-lti ask: |j 2 pi f|^2 = 4 pi^2 f^2 at f = 3", "stated": 4 * math.pi ** 2 * 9, "derive": lambda: abs(2j * math.pi * 3) ** 2},
    {"name": "4.4 m4-psd-sum: |1 + e^{-j 2 pi f T}|^2 = 2(1 + cos) at f = 0.3 kHz, T = 1 ms", "stated": 2 * (1 + math.cos(2 * math.pi * 0.3)),
     "derive": lambda: abs(1 + np.exp(-2j * math.pi * 0.3)) ** 2},
    {"name": "4.4 m4-psd-sum ask: S_Z(500 Hz) = 0 for T = 1 ms (bool)", "stated": 1.0,
     "derive": lambda: float(abs(1 + np.exp(-2j * math.pi * 500 * 1e-3)) < 1e-12)},
    {"name": "4.4 m4-psd-sum figure: S_Z peak 4 for S_X = 1", "stated": 4.0, "derive": lambda: abs(1 + np.exp(0j)) ** 2},
    {"name": "4.4 m4-ex-integ: H(0) = area of h = 1", "stated": 1.0, "derive": lambda: _area(lambda t: 1 / 1e-3, 0, 1e-3)},
    {"name": "4.4 m4-ex-integ: H(f) = sinc(fT) e^{-j pi f T} at f = 300 Hz", "stated": abs(np.sinc(0.3)),
     "derive": lambda: abs(complex(_area(lambda t: math.cos(2 * math.pi * 300 * t) / 1e-3, 0, 1e-3),
                                   -_area(lambda t: math.sin(2 * math.pi * 300 * t) / 1e-3, 0, 1e-3)))},
    {"name": "4.4 m4-ex-integ-b: S_X(0.4 kHz) = 4T sinc^2(0.4), numerical transform", "stated": 4e-3 * np.sinc(0.4) ** 2,
     "derive": lambda: _ft_even(lambda t: 4 * _tri(t / 1e-3), 400.0, 1e-3), "tol": 1e-4},
    {"name": "4.4 m4-ex-integ-c: int Lambda^2 = 2/3", "stated": 2 / 3, "derive": lambda: _area(lambda u: (1 - abs(u)) ** 2, -1, 1)},
    {"name": "4.4 m4-ex-integ-c: E[Y^2] = 8/3 by the area of 4T sinc^4", "stated": 8 / 3,
     "derive": lambda: 2 * integrate.quad(lambda u: 4 * np.sinc(u) ** 4, 0, 200, limit=2000)[0], "tol": 1e-4},
    {"name": "4.4 m4-ex-integ-c: E[Y^2] = 8/3 = 2.67", "stated": 2.67, "derive": _moving_avg_power, "tol": 2e-3},
    {"name": "4.4 m4-real-psd: hum weights 25 add to 50", "stated": 50.0, "derive": lambda: _Eth(lambda th: (10 * math.cos(th)) ** 2)},
    {"name": "4.4 m4-real-psd: NRZ band |f| < 1/Tb holds 90.3 % of the power", "stated": 0.903,
     "derive": lambda: 2 * integrate.quad(lambda u: np.sinc(u) ** 2, 0, 1)[0], "tol": 1e-3},
    {"name": "4.4 m4-real-psd: RC noise S(0) = 2 RC sigma^2 = 2 (uV^2/MHz)", "stated": 2.0,
     "derive": lambda: _ft_even(lambda t: np.exp(-np.abs(t)), 0.0, 40), "tol": 1e-4},
    {"name": "4.4 m4-real-psd: RC half-power at 1/(2 pi RC) = 159 kHz", "stated": 159e3, "derive": lambda: 1 / (2 * math.pi * 1e-6), "tol": 2e-3},
    {"name": "4.4 lab U: comb output power 2 + 2 R_X(T) for the flat input, fc = 1 kHz", "stated": 2 + 2 * np.sinc(4 * 0.5),
     "derive": lambda: 2 * integrate.quad(lambda f: 0.25 * (2 + 2 * math.cos(2 * math.pi * f * 0.5)), 0, 2)[0]},
]

from scipy import optimize  # noqa: E402


# ---- 4.5 Gaussian and white processes: Gaussian integrals, simulation, Planck's law ----
_KB, _HP = 1.380649e-23, 6.62607015e-34


def _gp_pair_tail(n=2_000_000, seed=45):
    """P(X(0) + X(0.5) > 8) for the Gaussian-process example, by simulating the pair."""
    g = np.random.default_rng(seed)
    c = 4 * math.exp(-1)
    cov = np.array([[4, c], [c, 4]])
    xy = g.multivariate_normal([1, 1], cov, n)
    return float(np.mean(xy.sum(axis=1) > 8))


def _thermal_ratio(f, T):
    x = _HP * f / (_KB * T)
    return x / math.expm1(x)


def _white_lpf_power(n=2 ** 20, seed=46):
    """Power of white noise (N0/2 = 1e-8) after an ideal 5 kHz lowpass, by FFT filtering."""
    fs = 1e5
    w = np.sqrt(1e-8 * fs) * np.random.default_rng(seed).standard_normal(n)
    f = np.fft.fftfreq(n, 1 / fs)
    y = np.real(np.fft.ifft(np.fft.fft(w) * (np.abs(f) < 5e3)))
    return float(np.mean(y ** 2))


CHECKS += [
    {"name": "4.5 m4-gproc ask: P(X > 4) for sigma = 2 is Q(2)", "stated": 0.02275, "derive": lambda: _gtail(4, 0, 2), "tol": 1e-3},
    {"name": "4.5 m4-ex-gproc: variance R_X(0) - m^2 = 4", "stated": 4.0, "derive": lambda: (1 + 4 * math.exp(0)) - 1 ** 2},
    {"name": "4.5 m4-ex-gproc: P(X(0) > 5) = 0.0228", "stated": 0.0228, "derive": lambda: _gtail(5, 1, 2), "tol": 3e-3},
    {"name": "4.5 m4-ex-gproc: VAR(Y) = 10.94", "stated": 10.94,
     "derive": lambda: float(np.var(np.random.default_rng(47).multivariate_normal([1, 1], [[4, 4 / math.e], [4 / math.e, 4]], 2_000_000).sum(axis=1))),
     "tol": 5e-3},
    {"name": "4.5 m4-ex-gproc-b: sqrt(10.94) = 3.31", "stated": 3.31, "derive": lambda: math.sqrt(8 + 8 / math.e), "tol": 1e-3},
    {"name": "4.5 m4-ex-gproc-b: P(Y > 8) = 0.0349 (simulated pair)", "stated": 0.0349, "derive": _gp_pair_tail, "tol": 2e-2},
    {"name": "4.5 m4-ex-gproc-b: P(Y > 8) = 0.0349 (integrated density)", "stated": 0.0349, "derive": lambda: _gtail(8, 2, math.sqrt(8 + 8 / math.e)), "tol": 2e-3},
    {"name": "4.5 m4-ex-gproc-b: argument 6/sqrt(10.94) = 1.814", "stated": 1.814, "derive": lambda: 6 / math.sqrt(8 + 8 / math.e), "tol": 3e-3},
    {"name": "4.5 m4-ex-gproc-b: independent version Q(2.12) = 0.017", "stated": 0.017, "derive": lambda: _gtail(8, 2, math.sqrt(8)), "tol": 1e-2},
    {"name": "4.5 m4-thermal: 90 % point at 300 K is 1.3e12 Hz", "stated": 1.3e12,
     "derive": lambda: optimize.brentq(lambda f: _thermal_ratio(f, 300) - 0.9, 1e9, 1e14), "tol": 5e-3},
    {"name": "4.5 m4-thermal: spectrum is flat to 0.1 % at 1 GHz (bool)", "stated": 1.0, "derive": lambda: float(_thermal_ratio(1e9, 300) > 0.999)},
    {"name": "4.5 m4-thermal ask: N0 = kT at 290 K = 4.0e-21", "stated": 4.0e-21, "derive": lambda: _KB * 290, "tol": 2e-3},
    {"name": "4.5 m4-ex-white: P_Y = N0 W = 1e-4 W (FFT-filtered white noise)", "stated": 1e-4, "derive": _white_lpf_power, "tol": 1.5e-2},
    {"name": "4.5 m4-ex-white: R_Y zero at 0.1 ms (bool)", "stated": 1.0,
     "derive": lambda: float(abs(integrate.quad(lambda f: 1e-8 * math.cos(2 * math.pi * f * 1e-4), -5e3, 5e3)[0]) < 1e-12)},
    {"name": "4.5 m4-ex-white-b: sigma = 0.01 V and P(Y > 0.02) = Q(2) = 0.0228", "stated": 0.0228, "derive": lambda: _gtail(0.02, 0, 0.01), "tol": 3e-3},
    {"name": "4.5 m4-ex-white-b: one-sided error argument 2.83", "stated": 2.83, "derive": lambda: 0.02 / math.sqrt(1e-8 * 5e3), "tol": 1e-3},
    {"name": "4.5 m4-real-white: sqrt(4kTR) for 1 kOhm at 290 K = 4.0 nV/sqrt(Hz)", "stated": 4.0e-9, "derive": lambda: math.sqrt(4 * _KB * 290 * 1e3), "tol": 1e-3},
    {"name": "4.5 m4-real-white: 2Q(2) = 4.6 %", "stated": 0.046, "derive": lambda: 2 * _gtail(2, 0, 1), "tol": 1.2e-2},
    {"name": "4.5 m4-real-white: kT at 290 K is -174 dBm/Hz", "stated": -174.0, "derive": lambda: 10 * math.log10(_KB * 290 / 1e-3), "tol": 1e-3},
    {"name": "4.5 m4-real-white: 20 MHz collects -101 dBm", "stated": -101.0, "derive": lambda: 10 * math.log10(_KB * 290 * 20e6 / 1e-3), "tol": 1e-3},
    {"name": "4.5 m4-real-white: 1/(2W) for W = 15 kHz is 33 us", "stated": 33e-6, "derive": lambda: 1 / (2 * 15e3), "tol": 1.1e-2},
    {"name": "4.5 lab O: 2Q(2) readout 0.0455", "stated": 0.0455, "derive": lambda: 2 * _gtail(2, 0, 1), "tol": 2e-3},
]


# ---- 4.6 filtered and bandpass noise: integrals, FFT-filtered noise, mixers ----
def _bp_powers(kind="sym", n=2 ** 20, seed=48):
    """P_n, P_nI, P_nQ of white noise (N0/2 = 1e-8) through a band about fc = 40 kHz, W = 5 kHz."""
    fs, fc, W = 2e5, 40e3, 5e3
    w = np.sqrt(1e-8 * fs) * np.random.default_rng(seed).standard_normal(n)
    f = np.fft.fftfreq(n, 1 / fs)
    band = (np.abs(np.abs(f) - fc) < W) if kind == "sym" else ((np.abs(f) > fc) & (np.abs(f) < fc + W))
    x = np.real(np.fft.ifft(np.fft.fft(w) * band))
    t = np.arange(n) / fs
    lp = lambda y: np.real(np.fft.ifft(np.fft.fft(y) * (np.abs(f) < W)))
    return float(np.mean(x ** 2)), float(np.mean(lp(2 * x * np.cos(2 * np.pi * fc * t)) ** 2)), \
        float(np.mean(lp(-2 * x * np.sin(2 * np.pi * fc * t)) ** 2))


_SL = lambda f: 1e-8 * (abs(f) - 1e6 + 1e4) / 2e4 if abs(abs(f) - 1e6) <= 1e4 else 0.0

CHECKS += [
    {"name": "4.6 m4-filtered: B_neq of the RC is (pi/2) f_3dB", "stated": math.pi / 2,
     "derive": lambda: integrate.quad(lambda u: 1 / (1 + u * u), -np.inf, np.inf)[0] / 2},
    {"name": "4.6 m4-filtered ask: ideal lowpass B_neq = W (W = 3)", "stated": 3.0, "derive": lambda: _area(lambda f: 1.0, -3, 3) / 2},
    {"name": "4.6 m4-ex-rc: RC = 0.1 ms", "stated": 1e-4, "derive": lambda: 1e3 * 0.1e-6},
    {"name": "4.6 m4-ex-rc: area of |H|^2 = 1/(2RC) = 5000 Hz", "stated": 5000.0,
     "derive": lambda: 2 * integrate.quad(lambda f: 1 / (1 + (2 * math.pi * f * 1e-4) ** 2), 0, np.inf)[0], "tol": 1e-6},
    {"name": "4.6 m4-ex-rc: B_neq = 2500 Hz", "stated": 2500.0,
     "derive": lambda: integrate.quad(lambda f: 1 / (1 + (2 * math.pi * f * 1e-4) ** 2), 0, np.inf)[0], "tol": 1e-6},
    {"name": "4.6 m4-ex-rc: f_3dB = 1.59 kHz", "stated": 1590.0,
     "derive": lambda: optimize.brentq(lambda f: 1 / (1 + (2 * math.pi * f * 1e-4) ** 2) - 0.5, 1, 1e5), "tol": 2e-3},
    {"name": "4.6 m4-ex-rc-b: P_Y = 5 uW by integrating S_Y", "stated": 5e-6,
     "derive": lambda: 2 * integrate.quad(lambda f: 1e-9 / (1 + (2 * math.pi * f * 1e-4) ** 2), 0, np.inf)[0], "tol": 1e-6},
    {"name": "4.6 m4-ex-rc-b: R_Y(0.1 ms) = 5 e^{-1} uW, inverse transform", "stated": 5e-6 * math.exp(-1),
     "derive": lambda: 2 * integrate.quad(lambda f: 1e-9 / (1 + (2 * math.pi * f * 1e-4) ** 2), 0, np.inf, weight="cos", wvar=2 * math.pi * 1e-4)[0], "tol": 1e-5},
    {"name": "4.6 m4-ex-rc-b: 3 dB width gives 3.2 uW", "stated": 3.2e-6, "derive": lambda: 2e-9 / (2 * math.pi * 1e-4), "tol": 1e-2},
    {"name": "4.6 m4-ex-rc-b: 36 % too low", "stated": 0.36, "derive": lambda: 1 - (2e-9 / (2 * math.pi * 1e-4)) / 5e-6, "tol": 1e-2},
    {"name": "4.6 m4-bpnoise: P_nI = P_nQ = P_n, simulated mixer (bool)", "stated": 1.0,
     "derive": lambda: float(all(abs(p / _bp_powers()[0] - 1) < 0.03 for p in _bp_powers()[1:]))},
    {"name": "4.6 m4-iq-psd: H1 power 2 N0 W = 2e-4 W (simulated)", "stated": 2e-4, "derive": lambda: _bp_powers()[1], "tol": 3e-2},
    {"name": "4.6 m4-iq-psd: H2 power N0 W = 1e-4 W (simulated)", "stated": 1e-4, "derive": lambda: _bp_powers("one")[1], "tol": 3e-2},
    {"name": "4.6 m4-ex-bpf: P_n = 2e-4 W", "stated": 2e-4,
     "derive": lambda: 2 * _area(_SL, 1e6 - 1e4, 1e6 + 1e4), "tol": 1e-6},
    {"name": "4.6 m4-ex-bpf-c: S_nI(f) = 1e-8 at f = -7, 0, 3 kHz (bool)", "stated": 1.0,
     "derive": lambda: float(all(abs(_SL(f - 1e6) + _SL(f + 1e6) - 1e-8) < 1e-20 for f in (-7e3, 0.0, 3e3)))},
    {"name": "4.6 m4-ex-bpf-c: P_nI = 2e-4 W", "stated": 2e-4,
     "derive": lambda: _area(lambda f: _SL(f - 1e6) + _SL(f + 1e6), -1e4, 1e4), "tol": 1e-6},
    {"name": "4.6 m4-real-bp: IF noise power N0 x 200 kHz equals I/Q power (ratio 1)", "stated": 1.0,
     "derive": lambda: (_area(lambda f: 2.0, -1e5, 1e5)) / (2 * _area(lambda f: 1.0, 10.6e6, 10.8e6))},
    {"name": "4.6 m4-real-bp: RC = 10 us gives f_3dB = 15.9 kHz", "stated": 15.9e3, "derive": lambda: 1 / (2 * math.pi * 1e-5), "tol": 2e-3},
    {"name": "4.6 m4-real-bp: RC = 10 us gives B_neq = 25 kHz", "stated": 25e3,
     "derive": lambda: integrate.quad(lambda f: 1 / (1 + (2 * math.pi * f * 1e-5) ** 2), 0, np.inf)[0], "tol": 1e-6},
]


# ---- 4.7 summary: the chain and the quick check ----
CHECKS += [
    {"name": "4.7 m4-chain ask: P_nI = 2 N0 W (simulated mixer, N0 W = 1e-4)", "stated": 2e-4, "derive": lambda: _bp_powers()[2], "tol": 3e-2},
    {"name": "4.7 m4-quick 1: P(X > 7) for N(3, 4) equals Q(2)", "stated": 0.02275, "derive": lambda: _gtail(7, 3, 2), "tol": 1e-3},
    {"name": "4.7 m4-quick 2: random-phase power 25/2", "stated": 12.5, "derive": lambda: _Eth(lambda th: (5 * math.cos(0.3 + th)) ** 2)},
    {"name": "4.7 m4-quick 3: max of 9 e^{-|tau|} is 9 at 0", "stated": 9.0,
     "derive": lambda: float(np.max(9 * np.exp(-np.abs(np.linspace(-5, 5, 10001)))))},
    {"name": "4.7 m4-quick 4: m_Y = 4 * 0.5", "stated": 2.0, "derive": lambda: 4 * _area(lambda t: 0.5 * math.exp(-t), 0, 60)},
    {"name": "4.7 m4-quick 5: N0 W = 2 mW", "stated": 2e-3, "derive": lambda: _area(lambda f: 1e-6, -1e3, 1e3)},
]
