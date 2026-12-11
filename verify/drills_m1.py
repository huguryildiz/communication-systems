"""Re-derives every number stated in the Module 1 practice questions.

Each check reaches a stated number by a route the worked solution does not
take: energies and powers from numerical integrals or sampled averages,
convolutions from sampled sums, transforms from quadrature, outputs of
systems from a simulated input, and line spectra from an FFT. No check
retypes the closed form of its solution.
"""

import sys

import numpy as np
from scipy import integrate, optimize

DEFAULT_TOL = 5e-3


def _energy(x, lo, hi, points=None):
    """Energy of x(t) over [lo, hi] by quadrature."""
    return integrate.quad(lambda t: abs(x(t)) ** 2, lo, hi, points=points, limit=400)[0]


def _power(x, T):
    """Mean of |x(t)|^2 over [-T/2, T/2] by a midpoint sum, for a long window T."""
    n = 400000
    t = -T / 2 + (np.arange(n) + 0.5) * T / n
    return float(np.mean(np.abs(x(t)) ** 2))


def _conv(x, h, t, lo, hi, points=None):
    """(x * h)(t) by quadrature over tau in [lo, hi]."""
    return integrate.quad(lambda u: x(u) * h(t - u), lo, hi, points=points, limit=400)[0]


rect = lambda t: np.where(np.abs(t) < 0.5, 1.0, 0.0)
tri = lambda t: np.maximum(0.0, 1 - np.abs(t))


# ── D1-01 energy and power ───────────────────────────────────────────────────
def _d101_p2():
    return _power(lambda t: 2 * np.cos(2 * np.pi * 50 * t) + 4 * np.sin(2 * np.pi * 150 * t + np.pi / 5), 2.0)


def _d101_p3():
    return _power(lambda t: 2 * np.sign(t), 200.0)


# ── D1-02 even and odd parts ─────────────────────────────────────────────────
x102 = lambda t: np.where((t >= 0) & (t < 2), 2 - t, 0.0)
xe102 = lambda t: 0.5 * (x102(t) + x102(-t))
xo102 = lambda t: 0.5 * (x102(t) - x102(-t))


# ── D1-03 impulse properties ─────────────────────────────────────────────────
def _narrow(f, t0, eps=1e-4):
    """Integral of f(t) against a unit-area pulse of width eps at t0: the sifting property, done numerically."""
    return integrate.quad(lambda t: f(t) / eps, t0 - eps / 2, t0 + eps / 2)[0]


def _d103_train(t):
    """Lambda(t) convolved with the impulse train of period 3, as a sum of shifted triangles."""
    return sum(float(tri(t - 3 * n)) for n in range(-5, 6))


def _d103_dcos():
    """Weight of cos(3t + pi/6) delta(2t): integrate against a narrow unit pulse in the variable 2t."""
    eps = 1e-5
    return integrate.quad(lambda t: np.cos(3 * t + np.pi / 6) * (abs(2 * t) < eps / 2) / eps, -eps, eps, points=[0])[0]


# ── D1-04 system properties ──────────────────────────────────────────────────
def _d104_shift_gap(sys_fn, t0=2.0):
    """Largest gap between the response to a shifted pulse and the shifted response, on a grid."""
    t = np.linspace(-6, 6, 12001)
    x = lambda s: rect(s - 0.3)
    y1 = sys_fn(lambda s: x(s - t0), t)
    y2 = sys_fn(x, t - t0)
    return float(np.max(np.abs(y1 - y2)))


def _integ2(x, t):
    """y(t) = integral of x over [t-2, t], by a running midpoint sum."""
    return np.array([integrate.quad(x, tk - 2, tk, limit=200, points=[0.3 - 0.5 + 0, 0.3 + 0.5])[0] for tk in np.atleast_1d(t)])


# ── D1-05 convolution ────────────────────────────────────────────────────────
x105 = lambda t: np.where((t >= 0) & (t < 3), 1.0, 0.0)
h105 = lambda t: np.where(t >= 0, 2 * np.exp(-2 * t), 0.0)


# ── D1-06 response to e^{-3t}u(t) is delta(t) ────────────────────────────────
def _d106_out(x, dx, t):
    """y = x' + 3x, the system the solution finds, checked by applying it to x = e^{-3t}u: should give 0 off t = 0."""
    return dx(t) + 3 * x(t)


def _d106_H():
    """H at 3 rad/s as 1/G, with G the transform of e^{-3t}u(t) by quadrature (the input that gives delta)."""
    w = 3.0
    re_ = integrate.quad(lambda t: np.exp(-3 * t) * np.cos(w * t), 0, 40, limit=400)[0]
    im_ = integrate.quad(lambda t: -np.exp(-3 * t) * np.sin(w * t), 0, 40, limit=400)[0]
    return 1 / (re_ + 1j * im_)


def _d106_amp():
    return abs(_d106_H())


def _d106_phase():
    return float(np.angle(_d106_H()))


# ── shared: fit tones to a sampled output ───────────────────────────────────
def _fit(y, t, freqs):
    """Least-squares fit of y(t) to DC plus a cosine and a sine at each frequency.
    Returns the DC level and, for each frequency, the amplitude and the phase in rad."""
    cols = [np.ones_like(t)]
    for f in freqs:
        cols += [np.cos(2 * np.pi * f * t), np.sin(2 * np.pi * f * t)]
    c = np.linalg.lstsq(np.stack(cols, 1), y, rcond=None)[0]
    out = [c[0]]
    for k in range(len(freqs)):
        a, b = c[1 + 2 * k], c[2 + 2 * k]
        out.append((float(np.hypot(a, b)), float(np.arctan2(-b, a))))
    return out


def _slide(x, t, T):
    """Running mean (1/T) * integral of x over [t-T, t], by quadrature at each sample."""
    return np.array([integrate.quad(x, tk - T, tk, limit=200)[0] / T for tk in t])


def _H_num(h, lo, hi, f):
    """H(f) = integral of h(t) e^{-j 2 pi f t} by quadrature (h without impulses)."""
    re = integrate.quad(lambda t: h(t) * np.cos(2 * np.pi * f * t), lo, hi, limit=400)[0]
    im = integrate.quad(lambda t: -h(t) * np.sin(2 * np.pi * f * t), lo, hi, limit=400)[0]
    return re + 1j * im


# ── D1-07 sliding integrator, T = 2 ms ──────────────────────────────────────
T107 = 2e-3
x107 = lambda t: np.cos(2 * np.pi * 250 * t) + np.cos(2 * np.pi * 500 * t)


def _d107_fit():
    t = np.linspace(0, 8e-3, 161)[:-1]
    return _fit(_slide(x107, t, T107), t, [250, 500])


def _d107_f3db():
    h = lambda t: 1 / T107
    g = lambda f: abs(_H_num(h, 0, T107, f)) - 1 / np.sqrt(2)
    return optimize.brentq(g, 50, 450)


# ── D1-08 x minus its running mean, T = 1 ms ────────────────────────────────
T108 = 1e-3
x108 = lambda t: 2 + np.cos(2 * np.pi * 1000 * t)


def _d108_fit():
    t = np.linspace(0, 4e-3, 161)[:-1]
    return _fit(x108(t) - _slide(x108, t, T108), t, [1000])


def _d108_H500():
    return 1 - _H_num(lambda t: 1 / T108, 0, T108, 500.0)


# ── D1-09 one known response does not fix h ─────────────────────────────────
h109a = lambda t: rect(t / 2)


def _d109_extra(t):
    """Response of the extra branch cos(pi t), restricted to |t|<1 by h2's form, to Pi(t/2)."""
    return integrate.quad(lambda u: rect(u / 2) * np.cos(np.pi * (t - u)), -1, 1, limit=200)[0]


def _d109_cos(hf):
    """Amplitude of the response of h to cos(pi t / 2), by convolution on a grid and a fit."""
    t = np.linspace(0, 8, 81)[:-1]
    y = np.array([integrate.quad(lambda u: hf(u) * np.cos(np.pi * (tk - u) / 2), -1, 1, limit=200)[0] for tk in t])
    return _fit(y, t, [0.25])[1]


# ── D1-10 to D1-12 two-path channel y = x(t) + a x(t - tau) ─────────────────
def _twopath(alpha, tau, x, t):
    return x(t) + alpha * x(t - tau)


def _tp_amp(alpha, tau, f):
    """Amplitude and phase of the channel output for cos(2 pi f t), by sampling and a fit."""
    t = np.linspace(0, 4 / f, 401)[:-1]
    return _fit(_twopath(alpha, tau, lambda s: np.cos(2 * np.pi * f * s), t), t, [f])[1]


def _tp_fit(alpha, tau, x, freqs, span):
    t = np.linspace(0, span, 801)[:-1]
    return _fit(_twopath(alpha, tau, x, t), t, freqs)


# ── D1-13 three equal paths, tau = 1 ms ─────────────────────────────────────
def _three(x, t, tau=1e-3):
    return x(t) + x(t - tau) + x(t - 2 * tau)


def _d113_amp(f):
    """Amplitude and phase of the three-path output for cos(2 pi f t), by sampling and a fit."""
    t = np.linspace(0, 6 / f, 601)[:-1]
    return _fit(_three(lambda s: np.cos(2 * np.pi * f * s), t), t, [f])[1]


def _d113_mix():
    """DC and the 500 Hz line of the output for x = 1 + 2 cos(2 pi 500 t)."""
    t = np.linspace(0, 8e-3, 801)[:-1]
    r = _fit(_three(lambda s: 1 + 2 * np.cos(2 * np.pi * 500 * s), t), t, [500])
    return r[0], r[1]


# ── D1-14 RC lowpass, R = 1 kOhm, C = 0.1 uF ────────────────────────────────
RC114 = 1e3 * 0.1e-6
h114 = lambda t: np.exp(-t / RC114) / RC114


def _H114(f):
    """H(f) of the RC filter by quadrature of its impulse response, over 60 time constants."""
    return _H_num(h114, 0, 60 * RC114, f)


def _d114_f3db():
    return optimize.brentq(lambda f: abs(_H114(f)) - 1 / np.sqrt(2), 100, 10000)


def _d114_f01():
    return optimize.brentq(lambda f: abs(_H114(f)) - 0.1, 2000, 50000)


# ── shared: Fourier-series coefficients of a periodic signal by quadrature ──
def _fs(x, T0, n, points=None):
    """x_n = (1/T0) * integral over one period of x(t) e^{-j 2 pi n t / T0}."""
    re = integrate.quad(lambda t: x(t) * np.cos(2 * np.pi * n * t / T0), -T0 / 2, T0 / 2, points=points, limit=400)[0]
    im = integrate.quad(lambda t: -x(t) * np.sin(2 * np.pi * n * t / T0), -T0 / 2, T0 / 2, points=points, limit=400)[0]
    return (re + 1j * im) / T0


def _pw(x, T0, points=None):
    """Power of a periodic x(t) over one period by quadrature."""
    return integrate.quad(lambda t: x(t) ** 2, -T0 / 2, T0 / 2, points=points, limit=400)[0] / T0


# ── D1-15 3 cos^2(2 pi 100 t) + 2 sin(2 pi 300 t) ───────────────────────────
x115 = lambda t: 3 * np.cos(2 * np.pi * 100 * t) ** 2 + 2 * np.sin(2 * np.pi * 300 * t)


def _d115_period():
    """Smallest T in a grid of candidates with x(t + T) = x(t) on a test grid."""
    t = np.linspace(0, 0.03, 3001)
    for T in np.arange(0.5e-3, 30e-3, 0.5e-3):
        if np.max(np.abs(x115(t + T) - x115(t))) < 1e-9:
            return T
    return np.nan


# ── D1-16 +/-1 square wave, T0 = 1 ms, even ─────────────────────────────────
T116 = 1e-3
sq116 = lambda t: np.where(np.abs(((t + T116 / 2) % T116) - T116 / 2) < T116 / 4, 1.0, -1.0)


def _d116_z1(eps=1e-8):
    """First coefficient of the derivative of a square wave whose edges are ramps of width eps; tends to the impulse answer."""
    T0, q = T116, T116 / 4
    # the slope is +2/eps on (-q - eps/2, -q + eps/2) and -2/eps on (q - eps/2, q + eps/2)
    g = lambda t, s: s * np.exp(-2j * np.pi * t / T0)
    up = integrate.quad(lambda t: (2 / eps) * np.cos(2 * np.pi * t / T0), -q - eps / 2, -q + eps / 2)[0] \
        + 1j * integrate.quad(lambda t: -(2 / eps) * np.sin(2 * np.pi * t / T0), -q - eps / 2, -q + eps / 2)[0]
    dn = integrate.quad(lambda t: -(2 / eps) * np.cos(2 * np.pi * t / T0), q - eps / 2, q + eps / 2)[0] \
        + 1j * integrate.quad(lambda t: (2 / eps) * np.sin(2 * np.pi * t / T0), q - eps / 2, q + eps / 2)[0]
    return (up + dn) / T0


# ── D1-17 triangle wave 0..1, period 2 ms ──────────────────────────────────
T117 = 2e-3
tri117 = lambda t: 1 - np.abs(((t + T117 / 2) % T117) - T117 / 2) / (T117 / 2)


def _d117_share(nmax):
    """Share of the power in the lines |n| <= nmax, coefficients by quadrature, power by quadrature."""
    s = sum(abs(_fs(tri117, T117, n, points=[0])) ** 2 for n in range(-nmax, nmax + 1))
    return s / _pw(tri117, T117, points=[0])


# ── D1-18 pulse train through an ideal lowpass filter at 500 Hz ─────────────
T118 = 5e-3
p118 = lambda t: np.where(np.abs(((t + T118 / 2) % T118) - T118 / 2) < 0.5e-3, 2.0, 0.0)


def _d118_y():
    """Ideal lowpass at 500 Hz by FFT: sample one period finely, keep the bins below 500 Hz, transform back."""
    n = 2 ** 16
    t = (np.arange(n) - n / 2) * T118 / n
    X = np.fft.fft(p118(t + 0.5 * T118 / n))
    f = np.fft.fftfreq(n, T118 / n)
    X[np.abs(f) > 500] = 0
    y = np.real(np.fft.ifft(X))
    return t, y


# ── shared: Fourier transform by quadrature ─────────────────────────────────
def _ft(x, f, lo, hi, points=None):
    """X(f) = integral of x(t) e^{-j 2 pi f t} over [lo, hi] by quadrature."""
    re = integrate.quad(lambda t: x(t) * np.cos(2 * np.pi * f * t), lo, hi, points=points, limit=2000)[0]
    im = integrate.quad(lambda t: -x(t) * np.sin(2 * np.pi * f * t), lo, hi, points=points, limit=2000)[0]
    return re + 1j * im


def _ft_even_inf(g, f):
    """X(f) of an even x(t) = g(|t|) on the whole line: 2 * integral over [0, inf) of g(t) cos(2 pi f t), by QAWF."""
    if f == 0:
        return 2 * (integrate.quad(g, 0, 1, limit=400)[0] + integrate.quad(g, 1, np.inf, limit=400)[0])
    return 2 * (integrate.quad(g, 0, 1, weight="cos", wvar=2 * np.pi * f)[0]
                + integrate.quad(g, 1, np.inf, weight="cos", wvar=2 * np.pi * f, limlst=200)[0])


def _sincsq_area(a):
    """Integral of sinc^2(a t) over the line: the oscillating tail by QAWF on 1/(pi a t)^2 * (1 - cos)/2."""
    g = lambda t: (np.sin(np.pi * a * t) / (np.pi * a * t)) ** 2 if t != 0 else 1.0
    head = integrate.quad(g, 0, 1, limit=400)[0]
    w = lambda t: 0.5 / (np.pi * a * t) ** 2   # sin^2 = (1 - cos 2u)/2
    tail = integrate.quad(w, 1, np.inf)[0] - integrate.quad(w, 1, np.inf, weight="cos", wvar=2 * np.pi * a, limlst=200)[0]
    return 2 * (head + tail)


def _sinc_area(a):
    """Integral of sinc(a t) over the line: head by quad, tail by QAWF with a sine weight."""
    g = lambda t: np.sin(np.pi * a * t) / (np.pi * a * t) if t != 0 else 1.0
    head = integrate.quad(g, 0, 1, limit=400)[0]
    tail = integrate.quad(lambda t: 1 / (np.pi * a * t), 1, np.inf, weight="sin", wvar=np.pi * a, limlst=200)[0]
    return 2 * (head + tail)


# ── D1-20 X(f) = 3 Lambda(f/400) ────────────────────────────────────────────
X120 = lambda f: 3 * tri(f / 400)


def _d120_x0():
    """x(0) = integral of X(f) df, by quadrature."""
    return integrate.quad(X120, -400, 400, points=[0])[0]


def _d120_Z(f):
    """Spectrum of z = 2x - x cos(2 pi 1000 t) + x sin^2(2 pi 1500 t) at f, from samples of z(t) with
    x(t) = 1200 sinc^2(400 t) over |t| < 4 s (Riemann sum of z(t) e^{-j 2 pi f t})."""
    fs = 40000.0
    t = np.arange(-4.0, 4.0, 1 / fs)
    x = 1200 * np.sinc(400 * t) ** 2
    z = x * (2 - np.cos(2 * np.pi * 1000 * t) + np.sin(2 * np.pi * 1500 * t) ** 2)
    return float(np.real(np.sum(z * np.exp(-2j * np.pi * f * t)) / fs))


# ── D1-21 doublet ───────────────────────────────────────────────────────────
x121 = lambda t: np.where((t > 0) & (t < 2), 1.0, 0.0) - np.where((t > -2) & (t < 0), 1.0, 0.0)


def _d121_rayleigh():
    """Energy from the transform side: integral of |X(f)|^2, X by quadrature on a grid, Simpson's rule."""
    f = np.linspace(-60, 60, 120001)
    X = -2j * np.sin(2 * np.pi * f) ** 2 / (np.pi * np.where(f == 0, 1, f))
    X[f == 0] = 0
    return float(integrate.simpson(np.abs(X) ** 2, x=f)) + 2 * 4 * 3 / 8 / (np.pi ** 2 * 60)   # tail: mean sin^4 = 3/8


# ── D1-22 Pi(t) * Pi(t/3) ───────────────────────────────────────────────────
def _d122_y():
    dt = 1e-4
    t = np.arange(-3, 3 + dt / 2, dt)
    y = np.convolve(rect(t), rect(t / 3), mode="same") * dt
    return t, y


def _d122_Y(f):
    t, y = _d122_y()
    return float(np.abs(np.sum(y * np.exp(-2j * np.pi * f * t)) * (t[1] - t[0])))


# ── D1-24 h = 2 e^{-4t} u, x = e^{-t} u ─────────────────────────────────────
x124 = lambda t: np.exp(-t) if t >= 0 else 0.0
h124 = lambda t: 2 * np.exp(-4 * t) if t >= 0 else 0.0
y124 = lambda t: _conv(x124, h124, t, 0, max(t, 0)) if t > 0 else 0.0


def _d124_peak():
    r = optimize.minimize_scalar(lambda t: -y124(t), bounds=(0.05, 2), method="bounded", options={"xatol": 1e-9})
    return r.x, -r.fun


def _d123_prod():
    """Integral of sinc(t) sinc(2t): head by quad, tail with sin a sin b = [cos(a-b) - cos(a+b)]/2 by QAWF."""
    g = lambda t: np.sinc(t) * np.sinc(2 * t)
    head = integrate.quad(g, 0, 1, limit=400)[0]
    w = lambda t: 1 / (2 * np.pi ** 2 * t ** 2) / 2
    tail = integrate.quad(w, 1, np.inf, weight="cos", wvar=np.pi, limlst=200)[0] - integrate.quad(w, 1, np.inf, weight="cos", wvar=3 * np.pi, limlst=200)[0]
    return 2 * (head + tail)


# ── shared: Hilbert transform, I/Q split and line spectrum by FFT ───────────
def _hilb(x):
    """Hilbert transform of samples x over a whole number of periods: multiply the FFT by -j sgn(f)."""
    X = np.fft.fft(x)
    f = np.fft.fftfreq(len(x))
    return np.fft.ifft(-1j * np.sign(f) * X)


def _iq(s, t, fc):
    """In-phase and quadrature parts by mixing with 2cos and -2sin and an ideal lowpass at fc (FFT)."""
    dt = t[1] - t[0]
    f = np.fft.fftfreq(len(t), dt)
    lp = lambda v: np.real(np.fft.ifft(np.where(np.abs(f) < fc, np.fft.fft(v), 0)))
    return lp(2 * s * np.cos(2 * np.pi * fc * t)), lp(-2 * s * np.sin(2 * np.pi * fc * t))


def _line(s, t, f0):
    """|coefficient| of the line at f0 in the two-sided spectrum of samples s over whole periods."""
    return float(abs(np.mean(s * np.exp(-2j * np.pi * f0 * t))))


# ── D1-25 Hilbert transforms ────────────────────────────────────────────────
def _d125_a():
    t = np.arange(4000) * 0.1 / 4000
    x = 3 * np.cos(2 * np.pi * 50 * t) + 2 * np.sin(2 * np.pi * 120 * t)
    xh = np.real(_hilb(x))
    return x, xh, t


def _d125_b():
    t = np.arange(4000) * 1.0 / 4000
    x = np.exp(-2j * np.pi * 5 * t)
    return complex(np.mean(_hilb(x) / x))


def _d125_d(t0):
    """(1/pi) PV integral of x(tau)/(t0 - tau), by QAWC, for x = 1/(1+tau^2)."""
    L = 2000.0
    pv = integrate.quad(lambda u: 1 / (1 + u * u), -L, L, weight="cauchy", wvar=t0, limit=400)[0]
    return -pv / np.pi


# ── D1-26 narrowband signal through a filter with linear phase near f0 ──────
def _d126():
    fs, T = 80e3, 1.0
    t = (np.arange(int(fs * T)) - int(fs * T) // 2) / fs
    x = 4 * np.sinc(200 * t) * np.cos(2 * np.pi * 1e4 * t)
    f = np.fft.fftfreq(len(t), 1 / fs)
    th = -np.pi / 4 * np.sign(f) - 2 * np.pi * (f - np.sign(f) * 1e4) * 1e-3
    y = np.real(np.fft.ifft(np.fft.fft(x) * 0.5 * np.exp(1j * th)))
    env = np.abs(y + 1j * np.real(_hilb(y)))
    return t, y, env


def _d126_tp():
    """Phase delay measured: the angle of the output's analytic signal at the envelope peak, against 2 pi f0 t."""
    t, y, _ = _d126()
    z = y + 1j * np.real(_hilb(y))
    k = np.argmin(np.abs(t - 1e-3))
    lag = np.angle(np.exp(1j * 2 * np.pi * 1e4 * t[k]) / z[k] * abs(z[k]))
    return 1e6 * lag / (2 * np.pi * 1e4)


# ── D1-27 to D1-30 bandpass signals ─────────────────────────────────────────
def _bp(s_fun, fc, T):
    t = np.arange(int(T * 20000)) / 20000
    s = s_fun(t)
    xi, xq = _iq(s, t, fc)
    return t, s, xi, xq


_s128 = lambda t: 2 * np.cos(8 * np.pi * t) * np.cos(200 * np.pi * t) + 2 * np.sin(8 * np.pi * t) * np.sin(200 * np.pi * t)
_s129 = lambda t: (1 + 0.5 * np.cos(2 * np.pi * 10 * t)) * np.cos(2 * np.pi * 500 * t + np.pi / 4)
_s130 = lambda t: 6 * np.sin(2 * np.pi * t) * np.sin(2 * np.pi * 60 * t + np.pi / 6)


CHECKS = [
    # D1-01
    {"name": "D1-01 (a) energy of 3e^{-2t}u(t)", "stated": 2.25, "derive": lambda: _energy(lambda t: 3 * np.exp(-2 * t), 0, 40)},
    {"name": "D1-01 (b) power of 2cos(2pi 50t) + 4sin(2pi 150t + pi/5)", "stated": 10.0, "derive": _d101_p2},
    {"name": "D1-01 (c) power of 2sgn(t)", "stated": 4.0, "derive": _d101_p3},
    {"name": "D1-01 (d) power of e^t u(t) over a window T = 20 is (e^20 - 1)/40", "stated": float((np.exp(20) - 1) / 40),
     "derive": lambda: _power(lambda t: np.where(t >= 0, np.exp(t), 0.0), 20.0), "tol": 1e-3},
    # D1-02
    {"name": "D1-02 (c) energy of x", "stated": 8 / 3, "derive": lambda: _energy(x102, 0, 2)},
    {"name": "D1-02 (c) energy of the even part", "stated": 4 / 3, "derive": lambda: _energy(xe102, -2, 2, points=[0])},
    {"name": "D1-02 (c) energy of the odd part", "stated": 4 / 3, "derive": lambda: _energy(xo102, -2, 2, points=[0])},
    {"name": "D1-02 (d) 1 + integral of x_e x_o", "stated": 1.0,
     "derive": lambda: 1 + integrate.quad(lambda t: xe102(t) * xo102(t), -2, 2, points=[0])[0], "tol": 1e-9},
    {"name": "D1-02 (a) x_e(1) = 0.5", "stated": 0.5, "derive": lambda: float(xe102(1.0))},
    # D1-03
    {"name": "D1-03 (a) weight of (t^2+1) delta(t-3)", "stated": 10.0, "derive": lambda: _narrow(lambda t: t * t + 1, 3.0)},
    {"name": "D1-03 (b) the triangle train at t = 3.5", "stated": 0.5, "derive": lambda: _d103_train(3.5)},
    {"name": "D1-03 (b) the triangle train at t = 1.5 is 0", "stated": 1.0, "derive": lambda: 1 + _d103_train(1.5)},
    {"name": "D1-03 (d) weight of cos(3t + pi/6) delta(2t)", "stated": 0.433, "derive": _d103_dcos},
    {"name": "D1-03 (e) sinc(t + 0.5) at t = 0", "stated": 0.6366, "derive": lambda: _narrow(lambda t: np.sinc(t + 0.5), 0.0)},
    # D1-04
    {"name": "D1-04 (b) (t+1)x(t) is time-variant: gap 2 for a unit pulse (shift 2)", "stated": 2.0,
     "derive": lambda: _d104_shift_gap(lambda x, t: (t + 1) * x(t))},
    {"name": "D1-04 (c) x(-t) is time-variant: gap 1", "stated": 1.0, "derive": lambda: _d104_shift_gap(lambda x, t: x(-t))},
    {"name": "D1-04 (e) the 2-second integrator is time-invariant: gap 0 (1 + gap)", "stated": 1.0,
     "derive": lambda: 1 + _d104_shift_gap(lambda x, t: _integ2(x, t))},
    {"name": "D1-04 (a) 3x - 2 answers 2 to the zero input (not 0)", "stated": -2.0, "derive": lambda: 3 * 0.0 - 2},
    # D1-05
    {"name": "D1-05 (b) y(1)", "stated": 0.8647, "derive": lambda: _conv(x105, h105, 1.0, 0, 1)},
    {"name": "D1-05 (b) y(4)", "stated": 0.1350, "derive": lambda: _conv(x105, h105, 4.0, 0, 3)},
    {"name": "D1-05 (d) area of y = 3", "stated": 3.0,
     "derive": lambda: integrate.quad(lambda t: _conv(x105, h105, t, 0, min(max(t, 0), 3)), 0, 30, limit=400, points=[3])[0]},
    {"name": "D1-05 (c) Pi(t/2) * Pi(t) at t = 1", "stated": 0.5, "derive": lambda: _conv(lambda u: rect(u / 2), rect, 1.0, -1, 1, points=[0.5])},
    {"name": "D1-05 (c) Pi(t/2) * Pi(t) at t = 0.25", "stated": 1.0, "derive": lambda: _conv(lambda u: rect(u / 2), rect, 0.25, -1, 1, points=[-0.25, 0.75])},
    # D1-06
    {"name": "D1-06 (b) x' + 3x vanishes for x = e^{-3t}u, t = 0.7 (1 + value)", "stated": 1.0,
     "derive": lambda: 1 + _d106_out(lambda t: np.exp(-3 * t), lambda t: -3 * np.exp(-3 * t), 0.7)},
    {"name": "D1-06 (c) amplitude of the response to cos(3t)", "stated": 4.243, "derive": _d106_amp},
    {"name": "D1-06 (c) phase lead, rad", "stated": float(np.pi / 4), "derive": _d106_phase},
    # D1-07
    {"name": "D1-07 (c) amplitude at 250 Hz", "stated": 0.6366, "derive": lambda: _d107_fit()[1][0]},
    {"name": "D1-07 (c) phase at 250 Hz, rad (-pi/2: a sine)", "stated": float(-np.pi / 2), "derive": lambda: _d107_fit()[1][1]},
    {"name": "D1-07 (c) amplitude at 500 Hz", "stated": 0.0, "derive": lambda: _d107_fit()[2][0]},
    {"name": "D1-07 (d) 3 dB frequency, Hz", "stated": 221.5, "derive": _d107_f3db, "tol": 1e-3},
    # D1-08
    {"name": "D1-08 (c) DC at the output", "stated": 0.0, "derive": lambda: _d108_fit()[0]},
    {"name": "D1-08 (c) amplitude at 1 kHz", "stated": 1.0, "derive": lambda: _d108_fit()[1][0]},
    {"name": "D1-08 (c) phase at 1 kHz, rad", "stated": 0.0, "derive": lambda: _d108_fit()[1][1]},
    {"name": "D1-08 (b) |H(500)|", "stated": 1.1855, "derive": lambda: abs(_d108_H500())},
    {"name": "D1-08 (b) angle H(500), rad", "stated": 0.5669, "derive": lambda: float(np.angle(_d108_H500()))},
    {"name": "D1-07 (d) |H| at 220 Hz (sinc 0.44), by quadrature", "stated": 0.7106, "derive": lambda: abs(_H_num(lambda t: 1 / T107, 0, T107, 220.0)), "tol": 1e-3},
    {"name": "D1-07 (d) |H| at 225 Hz (sinc 0.45), by quadrature", "stated": 0.6986, "derive": lambda: abs(_H_num(lambda t: 1 / T107, 0, T107, 225.0)), "tol": 1e-3},
    {"name": "D1-08 error: |1 - sinc(0.5)| without the phase factor", "stated": 0.3634, "derive": lambda: abs(1 - abs(_H_num(lambda t: 1 / T108, 0, T108, 500.0))), "tol": 1e-3},
    {"name": "D1-08 (b) |H(500)|^2", "stated": 1.4053, "derive": lambda: abs(_d108_H500()) ** 2, "tol": 1e-3},
    # D1-09
    {"name": "D1-09 (b) response to Pi(t/4) at t = 0", "stated": 2.0, "derive": lambda: _conv(lambda u: rect(u / 4), h109a, 0.0, -2, 2)},
    {"name": "D1-09 (b) response to Pi(t/4) at t = 2", "stated": 1.0, "derive": lambda: _conv(lambda u: rect(u / 4), h109a, 2.0, -2, 2)},
    {"name": "D1-09 (c) the cos(pi t) branch adds nothing to the response to Pi(t/2)", "stated": 0.0, "derive": lambda: _d109_extra(0.3)},
    {"name": "D1-09 (d) amplitude of the response to cos(pi t/2)", "stated": 1.273, "derive": lambda: _d109_cos(h109a)[0]},
    # D1-10
    {"name": "D1-10 (c) amplitude at 2 kHz", "stated": 0.0,
     "derive": lambda: _tp_fit(1, 0.25e-3, lambda t: np.cos(2 * np.pi * 2000 * t) + np.cos(2 * np.pi * 4000 * t), [2000, 4000], 2e-3)[1][0]},
    {"name": "D1-10 (c) amplitude at 4 kHz", "stated": 2.0,
     "derive": lambda: _tp_fit(1, 0.25e-3, lambda t: np.cos(2 * np.pi * 2000 * t) + np.cos(2 * np.pi * 4000 * t), [2000, 4000], 2e-3)[2][0]},
    {"name": "D1-10 (b) next null at 6 kHz", "stated": 0.0, "derive": lambda: _tp_amp(1, 0.25e-3, 6000)[0]},
    {"name": "D1-10 (d) lowest frequency with |H| = 1, Hz", "stated": 1333.3,
     "derive": lambda: optimize.brentq(lambda f: _tp_amp(1, 0.25e-3, f)[0] - 1, 100, 1900), "tol": 1e-4},
    # D1-11
    {"name": "D1-11 (c) DC at the output", "stated": 0.0,
     "derive": lambda: _tp_fit(-1, 0.1e-3, lambda t: 3 + np.cos(2 * np.pi * 5000 * t), [5000], 1e-3)[0]},
    {"name": "D1-11 (c) amplitude at 5 kHz", "stated": 2.0,
     "derive": lambda: _tp_fit(-1, 0.1e-3, lambda t: 3 + np.cos(2 * np.pi * 5000 * t), [5000], 1e-3)[1][0]},
    {"name": "D1-11 (c) phase at 5 kHz, rad", "stated": 0.0,
     "derive": lambda: _tp_fit(-1, 0.1e-3, lambda t: 3 + np.cos(2 * np.pi * 5000 * t), [5000], 1e-3)[1][1]},
    {"name": "D1-11 (d) |H(1 kHz)|", "stated": 0.618, "derive": lambda: _tp_amp(-1, 0.1e-3, 1000)[0]},
    {"name": "D1-11 (d) angle H(1 kHz), rad", "stated": 1.2566, "derive": lambda: _tp_amp(-1, 0.1e-3, 1000)[1]},
    # D1-12
    {"name": "D1-12 (c) amplitude at 250 kHz", "stated": 0.5,
     "derive": lambda: _tp_fit(0.5, 2e-6, lambda t: np.cos(2 * np.pi * 250e3 * t) + np.cos(2 * np.pi * 500e3 * t), [250e3, 500e3], 8e-6)[1][0]},
    {"name": "D1-12 (c) amplitude at 500 kHz", "stated": 1.5,
     "derive": lambda: _tp_fit(0.5, 2e-6, lambda t: np.cos(2 * np.pi * 250e3 * t) + np.cos(2 * np.pi * 500e3 * t), [250e3, 500e3], 8e-6)[2][0]},
    {"name": "D1-12 (b) largest |H| over a period", "stated": 1.5,
     "derive": lambda: max(_tp_amp(0.5, 2e-6, f)[0] for f in np.linspace(1e3, 499e3, 499))},
    {"name": "D1-12 (b) smallest |H| over a period", "stated": 0.5,
     "derive": lambda: min(_tp_amp(0.5, 2e-6, f)[0] for f in np.linspace(1e3, 499e3, 499))},
    {"name": "D1-12 (d) max/min ratio in dB", "stated": 9.54,
     "derive": lambda: 20 * np.log10(_tp_amp(0.5, 2e-6, 500e3)[0] / _tp_amp(0.5, 2e-6, 250e3)[0])},
    # D1-13
    {"name": "D1-13 (c) gain at 500 Hz", "stated": 1.0, "derive": lambda: _d113_amp(500)[0]},
    {"name": "D1-13 (c) phase at 500 Hz, rad", "stated": 0.0, "derive": lambda: _d113_amp(500)[1]},
    {"name": "D1-13 (c) DC out for DC in of 1", "stated": 3.0, "derive": lambda: _d113_mix()[0]},
    {"name": "D1-13 (b) null at 333.3 Hz", "stated": 0.0, "derive": lambda: _d113_amp(1000 / 3)[0]},
    {"name": "D1-13 (b) null at 666.7 Hz", "stated": 0.0, "derive": lambda: _d113_amp(2000 / 3)[0]},
    {"name": "D1-13 (b) peak 3 at 1 kHz", "stated": 3.0, "derive": lambda: _d113_amp(1000)[0]},
    {"name": "D1-13 (d) gain at 250 Hz", "stated": 1.0, "derive": lambda: _d113_amp(250)[0]},
    {"name": "D1-13 (d) phase at 250 Hz, rad", "stated": float(-np.pi / 2), "derive": lambda: _d113_amp(250)[1]},
    # D1-14
    {"name": "D1-14 (b) 3 dB frequency, Hz", "stated": 1591.5, "derive": _d114_f3db, "tol": 1e-4},
    {"name": "D1-14 (c) |H(1000)|", "stated": 0.8467, "derive": lambda: abs(_H114(1000)), "tol": 1e-3},
    {"name": "D1-14 (c) angle H(1000), rad", "stated": -0.5609, "derive": lambda: float(np.angle(_H114(1000))), "tol": 1e-3},
    {"name": "D1-14 (c) amplitude of the 1 kHz output", "stated": 1.693, "derive": lambda: 2 * abs(_H114(1000)), "tol": 1e-3},
    {"name": "D1-14 (c) |H(5000)|", "stated": 0.3033, "derive": lambda: abs(_H114(5000)), "tol": 1e-3},
    {"name": "D1-14 (c) angle H(5000), rad", "stated": -1.2626, "derive": lambda: float(np.angle(_H114(5000))), "tol": 1e-3},
    {"name": "D1-14 (d) frequency with |H| = 0.1, Hz", "stated": 15835, "derive": _d114_f01, "tol": 1e-4},
    # D1-15
    {"name": "D1-15 (a) period, s", "stated": 0.01, "derive": _d115_period, "tol": 1e-6},
    {"name": "D1-15 (b) x0", "stated": 1.5, "derive": lambda: _fs(x115, 0.01, 0).real},
    {"name": "D1-15 (b) x2", "stated": 0.75, "derive": lambda: _fs(x115, 0.01, 2).real},
    {"name": "D1-15 (b) x1 = 0", "stated": 0.0, "derive": lambda: abs(_fs(x115, 0.01, 1))},
    {"name": "D1-15 (b) Im x3 (x3 = -j)", "stated": -1.0, "derive": lambda: _fs(x115, 0.01, 3).imag},
    {"name": "D1-15 (d) power by the time average", "stated": 5.375, "derive": lambda: _pw(x115, 0.01)},
    {"name": "D1-15 (d) share kept by a lowpass at 250 Hz", "stated": 0.6279,
     "derive": lambda: sum(abs(_fs(x115, 0.01, n)) ** 2 for n in range(-2, 3)) / _pw(x115, 0.01), "tol": 1e-3},
    # D1-16
    {"name": "D1-16 (a) x1", "stated": 0.6366, "derive": lambda: _fs(sq116, T116, 1, points=[-T116 / 4, T116 / 4]).real},
    {"name": "D1-16 (a) x2 = 0", "stated": 0.0, "derive": lambda: abs(_fs(sq116, T116, 2, points=[-T116 / 4, T116 / 4]))},
    {"name": "D1-16 (b) Im y1 of the shifted wave", "stated": -0.6366,
     "derive": lambda: _fs(lambda t: sq116(t - 0.25e-3), T116, 1, points=[0, T116 / 2, -T116 / 2]).imag},
    {"name": "D1-16 (c) Im z1 of the derivative", "stated": 4000.0, "derive": lambda: _d116_z1().imag},
    {"name": "D1-16 (d) power", "stated": 1.0, "derive": lambda: _pw(sq116, T116, points=[-T116 / 4, T116 / 4])},
    {"name": "D1-16 (d) share in the fundamental", "stated": 0.8106,
     "derive": lambda: 2 * abs(_fs(sq116, T116, 1, points=[-T116 / 4, T116 / 4])) ** 2, "tol": 1e-3},
    # D1-17
    {"name": "D1-17 (a) x0", "stated": 0.5, "derive": lambda: _fs(tri117, T117, 0, points=[0]).real},
    {"name": "D1-17 (b) x1", "stated": 0.2026, "derive": lambda: _fs(tri117, T117, 1, points=[0]).real, "tol": 1e-3},
    {"name": "D1-17 (b) x3", "stated": 0.0225, "derive": lambda: _fs(tri117, T117, 3, points=[0]).real, "tol": 1e-3},
    {"name": "D1-17 (b) x2 = 0", "stated": 0.0, "derive": lambda: abs(_fs(tri117, T117, 2, points=[0]))},
    {"name": "D1-17 (c) power", "stated": 1 / 3, "derive": lambda: _pw(tri117, T117, points=[0])},
    {"name": "D1-17 (d) share of DC and fundamental", "stated": 0.9964, "derive": lambda: _d117_share(1), "tol": 1e-3},
    {"name": "D1-17 (d) share up to the third harmonic", "stated": 0.9994, "derive": lambda: _d117_share(3), "tol": 1e-4},
    # D1-18
    {"name": "D1-18 (c) DC of the output", "stated": 0.4, "derive": lambda: _fit(_d118_y()[1], _d118_y()[0], [200, 400])[0]},
    {"name": "D1-18 (c) amplitude at 200 Hz", "stated": 0.7484, "derive": lambda: _fit(_d118_y()[1], _d118_y()[0], [200, 400])[1][0], "tol": 1e-3},
    {"name": "D1-18 (c) amplitude at 400 Hz", "stated": 0.6054, "derive": lambda: _fit(_d118_y()[1], _d118_y()[0], [200, 400])[2][0], "tol": 1e-3},
    {"name": "D1-18 (d) output power", "stated": 0.6234, "derive": lambda: float(np.mean(_d118_y()[1] ** 2)), "tol": 1e-3},
    {"name": "D1-18 (b) x1 by quadrature", "stated": 0.3742, "derive": lambda: _fs(p118, T118, 1, points=[-0.5e-3, 0.5e-3]).real, "tol": 1e-3},
    {"name": "D1-18 (b) x2 by quadrature", "stated": 0.3027, "derive": lambda: _fs(p118, T118, 2, points=[-0.5e-3, 0.5e-3]).real, "tol": 1e-3},
    {"name": "D1-18 (d) share of the power that passes", "stated": 0.779, "derive": lambda: float(np.mean(_d118_y()[1] ** 2)) / 0.8, "tol": 1e-3},
    {"name": "D1-18 check: output at t = 0", "stated": 1.754, "derive": lambda: float(np.interp(0.0, *_d118_y())), "tol": 1e-3},
    {"name": "D1-14 check: f3dB / f at |H| = 0.1", "stated": 0.1005, "derive": lambda: _d114_f3db() / _d114_f01(), "tol": 1e-3},
    {"name": "D1-18 (d) input power", "stated": 0.8, "derive": lambda: _pw(p118, T118, points=[-0.5e-3, 0.5e-3])},
    # D1-19
    {"name": "D1-19 (a) X(0) = area 4", "stated": 4.0, "derive": lambda: _ft(lambda t: rect((t - 2) / 4), 0, -1, 5, points=[0, 4]).real},
    {"name": "D1-19 (a) Re X(0.1) against 4 sinc(0.4f... ) e^{-j4 pi f}", "stated": float((4 * np.sinc(0.4) * np.exp(-0.4j * np.pi)).real),
     "derive": lambda: _ft(lambda t: rect((t - 2) / 4), 0.1, -1, 5, points=[0, 4]).real},
    {"name": "D1-19 (a) Im X(0.1)", "stated": float((4 * np.sinc(0.4) * np.exp(-0.4j * np.pi)).imag),
     "derive": lambda: _ft(lambda t: rect((t - 2) / 4), 0.1, -1, 5, points=[0, 4]).imag},
    {"name": "D1-19 (b) X(0) = 2/3", "stated": 0.6667, "derive": lambda: _ft_even_inf(lambda t: np.exp(-3 * t), 0), "tol": 1e-3},
    {"name": "D1-19 (b) X(0.5) against 6/(9 + 4 pi^2 f^2)", "stated": float(6 / (9 + np.pi ** 2)), "derive": lambda: _ft_even_inf(lambda t: np.exp(-3 * t), 0.5)},
    {"name": "D1-19 (c) X(0) = 1/4", "stated": 0.25, "derive": lambda: _ft(lambda t: t * np.exp(-2 * t), 0, 0, 40).real},
    {"name": "D1-19 (c) |X(0.25)| against 1/|2 + j 2 pi f|^2", "stated": float(abs(1 / (2 + 0.5j * np.pi) ** 2)),
     "derive": lambda: abs(_ft(lambda t: t * np.exp(-2 * t), 0.25, 0, 40))},
    {"name": "D1-19 (d) X(0) = 1/3", "stated": 0.3333, "derive": lambda: _sincsq_area(3), "tol": 1e-3},
    {"name": "D1-19 (d) X(1) against (1/3) Lambda(1/3) = 2/9", "stated": float(2 / 9), "derive": lambda: _ft_even_inf(lambda t: np.sinc(3 * t) ** 2, 1.0)},
    {"name": "D1-19 (e) X(5) = 0.5", "stated": 0.5, "derive": lambda: _ft(lambda t: np.cos(10 * np.pi * t), 5, -0.5, 0.5).real},
    {"name": "D1-19 (e) X(0) = 0", "stated": 0.0, "derive": lambda: _ft(lambda t: np.cos(10 * np.pi * t), 0, -0.5, 0.5).real},
    # D1-20
    {"name": "D1-20 (a) x(0) = 1200", "stated": 1200.0, "derive": _d120_x0},
    {"name": "D1-20 (d) Z(0)", "stated": 7.5, "derive": lambda: _d120_Z(0)},
    {"name": "D1-20 (d) Z(1000)", "stated": -1.5, "derive": lambda: _d120_Z(1000)},
    {"name": "D1-20 (d) Z(3000)", "stated": -0.75, "derive": lambda: _d120_Z(3000)},
    {"name": "D1-20 check: integral of Z over f equals z(0) = 1200", "stated": 1200.0,
     "derive": lambda: float(integrate.simpson([_d120_Z(f) for f in np.arange(-3500, 3501, 25.0)], x=np.arange(-3500, 3501, 25.0))), "tol": 2e-3},
    {"name": "D1-20 (d) bandwidth: Z vanishes beyond 3400 Hz (1 + |Z(3600)|)", "stated": 1.0, "derive": lambda: 1 + abs(_d120_Z(3600.0))},
    # D1-21
    {"name": "D1-21 (c) |X(0.25)|", "stated": 2.546, "derive": lambda: abs(_ft(x121, 0.25, -2, 2, points=[0])), "tol": 1e-3},
    {"name": "D1-21 (b) X(0) = 0", "stated": 0.0, "derive": lambda: abs(_ft(x121, 0, -2, 2, points=[0]))},
    {"name": "D1-21 (b) X(0.5) = 0", "stated": 0.0, "derive": lambda: abs(_ft(x121, 0.5, -2, 2, points=[0]))},
    {"name": "D1-21 (d) energy in time", "stated": 4.0, "derive": lambda: _energy(x121, -2, 2, points=[0])},
    {"name": "D1-21 (d) energy by Rayleigh, numerically", "stated": 4.0, "derive": _d121_rayleigh, "tol": 1e-3},
    # D1-22
    {"name": "D1-22 (a) flat top of the trapezoid", "stated": 1.0, "derive": lambda: float(np.max(_d122_y()[1]))},
    {"name": "D1-22 (c) Y(0) = area", "stated": 3.0, "derive": lambda: _d122_Y(0.0)},
    {"name": "D1-22 (c) first zero at 1/3", "stated": 0.0, "derive": lambda: _d122_Y(1 / 3)},
    {"name": "D1-22 (d) energy", "stated": 8 / 3, "derive": lambda: float(np.sum(_d122_y()[1] ** 2) * 1e-4)},
    # D1-23
    {"name": "D1-23 (a) integral of sinc^2(4t)", "stated": 0.25, "derive": lambda: _sincsq_area(4)},
    {"name": "D1-23 (b) integral of sinc(3t)", "stated": 0.3333, "derive": lambda: _sinc_area(3), "tol": 1e-3},
    {"name": "D1-23 (c) integral of 1/(4 + 4 pi^2 t^2)", "stated": 0.25,
     "derive": lambda: integrate.quad(lambda t: 1 / (4 + 4 * np.pi ** 2 * t ** 2), -np.inf, np.inf)[0]},
    {"name": "D1-23 (d) integral of sinc(t) sinc(2t)", "stated": 0.5, "derive": _d123_prod},
    # D1-24
    {"name": "D1-24 (b) peak time = ln4/3", "stated": 0.4621, "derive": lambda: _d124_peak()[0], "tol": 1e-3},
    {"name": "D1-24 (b) peak value", "stated": 0.3150, "derive": lambda: _d124_peak()[1], "tol": 1e-3},
    {"name": "D1-24 (c) area of y", "stated": 0.5, "derive": lambda: integrate.quad(y124, 0, 40, limit=400)[0]},
    {"name": "D1-24 (d) energy of y", "stated": 0.1, "derive": lambda: integrate.quad(lambda t: y124(t) ** 2, 0, 40, limit=400)[0]},
    {"name": "D1-24 (a) y(1) from the sampled convolution", "stated": float(2 / 3 * (np.exp(-1) - np.exp(-4))), "derive": lambda: y124(1.0)},
    # D1-25
    {"name": "D1-25 (a) Hilbert of x1: amplitude 3 at 50 Hz", "stated": 3.0, "derive": lambda: _fit(_d125_a()[1], _d125_a()[2], [50, 120])[1][0]},
    {"name": "D1-25 (a) phase -pi/2 at 50 Hz (3 sin)", "stated": float(-np.pi / 2), "derive": lambda: _fit(_d125_a()[1], _d125_a()[2], [50, 120])[1][1]},
    {"name": "D1-25 (a) amplitude 2 at 120 Hz", "stated": 2.0, "derive": lambda: _fit(_d125_a()[1], _d125_a()[2], [50, 120])[2][0]},
    {"name": "D1-25 (a) phase pi at 120 Hz (-2 cos)", "stated": float(np.pi), "derive": lambda: abs(_fit(_d125_a()[1], _d125_a()[2], [50, 120])[2][1])},
    {"name": "D1-25 (b) ratio Hilbert / x = +j: imaginary part", "stated": 1.0, "derive": lambda: _d125_b().imag},
    {"name": "D1-25 (c) mean of x x^ = 0", "stated": 0.0, "derive": lambda: float(np.mean(_d125_a()[0] * _d125_a()[1]))},
    {"name": "D1-25 (c) power of the Hilbert transform", "stated": 6.5, "derive": lambda: float(np.mean(_d125_a()[1] ** 2))},
    {"name": "D1-25 (d) Hilbert of 1/(1+t^2) at t = 0.7, by principal value", "stated": 0.7 / 1.49, "derive": lambda: _d125_d(0.7), "tol": 1e-4},
    {"name": "D1-25 (d) at t = -2", "stated": -2 / 5, "derive": lambda: _d125_d(-2.0), "tol": 1e-4},
    # D1-26
    {"name": "D1-26 (d) envelope peak at 1 ms (group delay), ms", "stated": 1.0, "derive": lambda: 1e3 * _d126()[0][np.argmax(_d126()[2])], "tol": 1e-3},
    {"name": "D1-26 (c) envelope peak value 2", "stated": 2.0, "derive": lambda: float(np.max(_d126()[2]))},
    {"name": "D1-26 (c) y(1 ms) = 2 cos(pi/4)", "stated": 1.4142, "derive": lambda: float(np.interp(1e-3, _d126()[0], _d126()[1])), "tol": 1e-3},
    {"name": "D1-26 (d) phase delay, us (pi/4 over 2 pi f0)", "stated": 12.5,
     "derive": _d126_tp, "tol": 1e-3},
    {"name": "D1-26 (a) spectral height of X at f0 (0.01)", "stated": 0.01,
     "derive": lambda: 2 * _sinc_area(200) + 2 * _ft_even_inf(lambda t: np.sinc(200 * t), 2e4), "tol": 1e-3},
    {"name": "D1-29 check: x(0) = 1.061", "stated": 1.061, "derive": lambda: float(_s129(0.0)), "tol": 1e-3},
    # D1-27
    {"name": "D1-27 (a) x_I amplitude (2 sin 3 pi t)", "stated": 2.0,
     "derive": lambda: _fit(_bp(lambda t: 4 * np.sin(3 * np.pi * t) * np.cos(300 * np.pi * t - np.pi / 3), 150, 2.0)[2], np.arange(40000) / 20000, [1.5])[1][0]},
    {"name": "D1-27 (a) x_Q amplitude (2 sqrt3 sin 3 pi t, sign -)", "stated": 3.464,
     "derive": lambda: _fit(_bp(lambda t: 4 * np.sin(3 * np.pi * t) * np.cos(300 * np.pi * t - np.pi / 3), 150, 2.0)[3], np.arange(40000) / 20000, [1.5])[1][0], "tol": 1e-3},
    {"name": "D1-27 (a) x_Q phase +pi/2 (that is, -sin)", "stated": float(np.pi / 2),
     "derive": lambda: _fit(_bp(lambda t: 4 * np.sin(3 * np.pi * t) * np.cos(300 * np.pi * t - np.pi / 3), 150, 2.0)[3], np.arange(40000) / 20000, [1.5])[1][1]},
    {"name": "D1-27 (b) largest envelope 4", "stated": 4.0,
     "derive": lambda: float(np.max(np.hypot(*_bp(lambda t: 4 * np.sin(3 * np.pi * t) * np.cos(300 * np.pi * t - np.pi / 3), 150, 2.0)[2:])))},
    {"name": "D1-27 (d) line at 151.5 Hz", "stated": 1.0,
     "derive": lambda: _line(*_bp(lambda t: 4 * np.sin(3 * np.pi * t) * np.cos(300 * np.pi * t - np.pi / 3), 150, 2.0)[1::-1], 151.5)},
    {"name": "D1-27 (d) line at 148.5 Hz", "stated": 1.0,
     "derive": lambda: _line(*_bp(lambda t: 4 * np.sin(3 * np.pi * t) * np.cos(300 * np.pi * t - np.pi / 3), 150, 2.0)[1::-1], 148.5)},
    {"name": "D1-27 (d) no line at the carrier", "stated": 0.0,
     "derive": lambda: _line(*_bp(lambda t: 4 * np.sin(3 * np.pi * t) * np.cos(300 * np.pi * t - np.pi / 3), 150, 2.0)[1::-1], 150)},
    # D1-28
    {"name": "D1-28 (a) x_I amplitude (2 cos 8 pi t)", "stated": 2.0,
     "derive": lambda: _fit(_bp(_s128, 100, 1.0)[2], np.arange(20000) / 20000, [4])[1][0]},
    {"name": "D1-28 (a) x_Q phase +pi/2 (that is, -2 sin 8 pi t)", "stated": float(np.pi / 2),
     "derive": lambda: _fit(_bp(_s128, 100, 1.0)[3], np.arange(20000) / 20000, [4])[1][1]},
    {"name": "D1-28 (b) envelope constant 2 (2 + spread)", "stated": 2.0,
     "derive": lambda: 2 + float(np.ptp(np.hypot(*_bp(_s128, 100, 1.0)[2:])))},
    {"name": "D1-28 (d) line at 96 Hz", "stated": 1.0, "derive": lambda: _line(*_bp(_s128, 100, 1.0)[1::-1], 96)},
    {"name": "D1-28 (d) no line at 104 Hz", "stated": 0.0, "derive": lambda: _line(*_bp(_s128, 100, 1.0)[1::-1], 104)},
    # D1-29
    {"name": "D1-29 (a) x_I = 0.7071 [1 + 0.5 cos]: DC", "stated": 0.7071, "derive": lambda: _fit(_bp(_s129, 500, 1.0)[2], np.arange(20000) / 20000, [10])[0], "tol": 1e-3},
    {"name": "D1-29 (a) x_Q tone amplitude 0.3536", "stated": 0.3536, "derive": lambda: _fit(_bp(_s129, 500, 1.0)[3], np.arange(20000) / 20000, [10])[1][0], "tol": 1e-3},
    {"name": "D1-29 (b) largest envelope", "stated": 1.5, "derive": lambda: float(np.max(np.hypot(*_bp(_s129, 500, 1.0)[2:])))},
    {"name": "D1-29 (b) smallest envelope", "stated": 0.5, "derive": lambda: float(np.min(np.hypot(*_bp(_s129, 500, 1.0)[2:])))},
    {"name": "D1-29 (b) phase pi/4", "stated": float(np.pi / 4), "derive": lambda: float(np.mean(np.arctan2(*_bp(_s129, 500, 1.0)[:1:-1])))},
    {"name": "D1-29 (c) carrier line 0.5", "stated": 0.5, "derive": lambda: _line(*_bp(_s129, 500, 1.0)[1::-1], 500)},
    {"name": "D1-29 (c) sideband line 0.125", "stated": 0.125, "derive": lambda: _line(*_bp(_s129, 500, 1.0)[1::-1], 510)},
    {"name": "D1-29 (d) power", "stated": 0.5625, "derive": lambda: float(np.mean(_bp(_s129, 500, 1.0)[1] ** 2))},
    # D1-30
    {"name": "D1-30 (a) x_I amplitude 3", "stated": 3.0, "derive": lambda: _fit(_bp(_s130, 60, 2.0)[2], np.arange(40000) / 20000, [1])[1][0]},
    {"name": "D1-30 (a) x_Q amplitude 5.196", "stated": 5.196, "derive": lambda: _fit(_bp(_s130, 60, 2.0)[3], np.arange(40000) / 20000, [1])[1][0], "tol": 1e-3},
    {"name": "D1-30 (c) line at 59 Hz", "stated": 1.5, "derive": lambda: _line(*_bp(_s130, 60, 2.0)[1::-1], 59)},
    {"name": "D1-30 (c) line at 61 Hz", "stated": 1.5, "derive": lambda: _line(*_bp(_s130, 60, 2.0)[1::-1], 61)},
    {"name": "D1-30 (d) Hilbert of s equals -6 sin(2 pi t) cos(2 pi 60 t + pi/6) (1 + max gap)", "stated": 1.0,
     "derive": lambda: 1 + float(np.max(np.abs(np.real(_hilb(_bp(_s130, 60, 2.0)[1])) + 6 * np.sin(2 * np.pi * np.arange(40000) / 20000) * np.cos(2 * np.pi * 60 * np.arange(40000) / 20000 + np.pi / 6))))},
    {"name": "D1-30 (d) largest |s + j s^| = 6", "stated": 6.0,
     "derive": lambda: float(np.max(np.abs(_bp(_s130, 60, 2.0)[1] + 1j * np.real(_hilb(_bp(_s130, 60, 2.0)[1])))))},
]


if __name__ == "__main__":
    bad = 0
    for c in CHECKS:
        got = float(c["derive"]())
        tol = c.get("tol", DEFAULT_TOL)
        ok = abs(got - c["stated"]) <= tol * max(1.0, abs(c["stated"]))
        bad += not ok
        print(f"{'PASS' if ok else 'FAIL'}  {c['name']}: stated {c['stated']:g}, derived {got:g}")
    sys.exit(1 if bad else 0)
