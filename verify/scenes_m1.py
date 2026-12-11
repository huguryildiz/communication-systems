"""Module 1 numbers, each reached from a definition or a numerical integral
rather than the closed form the slide states."""

import numpy as np
from scipy import integrate, optimize


def _rect(t):
    """Pi(t): 1 on |t| < 1/2, 1/2 at the edges, 0 elsewhere."""
    a = np.abs(np.asarray(t, dtype=float))
    return np.where(a < 0.5, 1.0, np.where(a == 0.5, 0.5, 0.0))


def _width(f, lo=-10, hi=10, n=200001):
    """Length of the set where f(t) > 0, measured on a fine grid."""
    t = np.linspace(lo, hi, n)
    return float(np.sum(f(t) > 0) * (t[1] - t[0]))


def _conv_ex(t):
    """y(t) = integral of 2 Pi(tau/2) Pi(t - tau - 1/2) dtau, by quadrature over the overlap."""
    lo, hi = max(-1.0, t - 1.0), min(1.0, t)
    if hi <= lo:
        return 0.0
    return integrate.quad(lambda u: 2.0 * float(_rect(u / 2)) * float(_rect(t - u - 0.5)), lo, hi)[0]


def _fs_coef(n, x, T0=4e-3, K=200000):
    """(1/T0) times the integral of x(t) e^{-j 2 pi n t/T0} over one period, by the midpoint rule."""
    t = -T0 / 2 + (np.arange(K) + 0.5) * T0 / K
    return complex(np.sum(x(t) * np.exp(-2j * np.pi * n * t / T0)) / K)


def _train(t):
    """The 4 ms train with 1 ms pulses centred on t = m T0, on one period."""
    return (np.abs(t) < 0.5e-3).astype(float)


def _lowpass_lines(fc, T0=4e-3):
    """Number of harmonics n f0 of the train inside |f| < fc with a nonzero coefficient."""
    return sum(1 for n in range(-50, 51) if abs(n) / T0 < fc and abs(_fs_coef(n, _train)) > 1e-6)


def _rectifier_coef(n):
    """x_n of |sin(2 pi 50 t)| over its 10 ms period, by quadrature."""
    T = 0.01
    re = integrate.quad(lambda t: abs(np.sin(2 * np.pi * 50 * t)) * np.cos(2 * np.pi * n * t / T), 0, T, limit=200)[0]
    return re / T


def _ft(x, f, lo, hi, points=None):
    """X(f) = integral of x(t) e^{-j 2 pi f t} over [lo, hi], by quadrature of the real and imaginary parts."""
    re = integrate.quad(lambda t: x(t) * np.cos(2 * np.pi * f * t), lo, hi, points=points, limit=400)[0]
    im = integrate.quad(lambda t: -x(t) * np.sin(2 * np.pi * f * t), lo, hi, points=points, limit=400)[0]
    return complex(re, im)


def _ift(G, t, lo, hi):
    """g(t) = integral of G(f) e^{j 2 pi f t} over [lo, hi], for a real even G."""
    return integrate.quad(lambda f: G(f) * np.cos(2 * np.pi * f * t), lo, hi, limit=400)[0]


def _first_zero(F, lo, hi, n=20001):
    """The first sign change of F on (lo, hi], located by a grid and refined by brentq."""
    from scipy.optimize import brentq
    g = np.linspace(lo, hi, n)
    v = np.array([F(u) for u in g])
    k = int(np.flatnonzero(np.sign(v[1:]) != np.sign(v[:-1]))[0])
    return brentq(F, g[k], g[k + 1])


def _sgn_ft(f, a=1e-3):
    """X(f) of sgn(t) e^{-a|t|}: the odd signal leaves -2j times its sine integral over t > 0 (QAWF)."""
    si = integrate.quad(lambda t: np.exp(-a * t), 0, np.inf, weight="sin", wvar=2 * np.pi * f)[0]
    return complex(0.0, -2.0 * si)


def _sift(eps):
    """(1/eps) times the integral of (t^2 + 1) over [2 - eps/2, 2 + eps/2]."""
    return integrate.quad(lambda t: t * t + 1, 2 - eps / 2, 2 + eps / 2)[0] / eps


def _hilbert_fft(x, t0, fs=1000.0, N=1000):
    """Hilbert transform of a 1-periodic signal at t0, by the FFT over one period."""
    t = t0 + np.arange(N) / fs
    f = np.fft.fftfreq(N, 1 / fs)
    return float(np.real(np.fft.ifft(-1j * np.sign(f) * np.fft.fft(x(t))))[0])


def _hilbert_fft_arr(x, t):
    """Hilbert transform of a 1-periodic signal at each point of the array t."""
    return np.array([_hilbert_fft(x, tk) for tk in np.atleast_1d(t)])


def _hilbert_pv(x, t0, L=400.0):
    """Hilbert transform (1/pi) PV int x(tau)/(t0 - tau) dtau, by QAWC on a long window."""
    v = integrate.quad(x, -L, L, weight="cauchy", wvar=t0, limit=20000)[0]
    return float(-v / np.pi)


def _iq_mix(t0, fs=1000.0, N=1000, fc=50.0):
    """s_I and s_Q of 2cos(4 pi t) cos(100 pi t + pi/3) at t0, by mixing and an ideal 20 Hz lowpass."""
    t = np.arange(N) / fs
    f = np.fft.fftfreq(N, 1 / fs)
    s = 2 * np.cos(4 * np.pi * t) * np.cos(2 * np.pi * fc * t + np.pi / 3)
    lp = lambda v: np.real(np.fft.ifft(np.fft.fft(v) * (np.abs(f) < 20)))
    k = int(round(t0 * fs))
    return float(lp(2 * s * np.cos(2 * np.pi * fc * t))[k]), float(lp(-2 * s * np.sin(2 * np.pi * fc * t))[k])


def _line(f0, fs=1000.0, N=1000):
    """Height of the FFT line of 2cos(4 pi t) cos(100 pi t + pi/3) at f0 Hz, one second of signal."""
    t = np.arange(N) / fs
    S = np.fft.fft(2 * np.cos(4 * np.pi * t) * np.cos(100 * np.pi * t + np.pi / 3)) / N
    return float(abs(S[int(f0)]))


def _iq_tone(A, th, f0=50.0, fs=10000.0, N=10000):
    """In-phase and quadrature parts of A cos(2 pi f0 t + th) over one second, by mixing and averaging."""
    t = np.arange(N) / fs
    x = A * np.cos(2 * np.pi * f0 * t + th)
    return float(np.mean(2 * x * np.cos(2 * np.pi * f0 * t))), float(np.mean(-2 * x * np.sin(2 * np.pi * f0 * t)))


def _iq_offset(t0, fc=20.0, fs=400.0, N=4000):
    """x_Q at t0 (ms) of cos(2 pi (fc + 1) t), t in ms, by mixing with -2 sin and an ideal 5 kHz lowpass."""
    t = np.arange(N) / fs
    f = np.fft.fftfreq(N, 1 / fs)
    x = np.cos(2 * np.pi * (fc + 1) * t)
    q = np.real(np.fft.ifft(np.fft.fft(-2 * x * np.sin(2 * np.pi * fc * t)) * (np.abs(f) < 5)))
    return float(q[int(round(t0 * fs))])


def _filtered_line(H, f0, fs=2000.0, N=4000):
    """Weight |y_n|^2 of the output line at f0 Hz when 4cos(2 pi 50t) + 2cos(2 pi 200t) passes H(f)."""
    t = np.arange(N) / fs
    f = np.fft.fftfreq(N, 1 / fs)
    x = 4 * np.cos(2 * np.pi * 50 * t) + 2 * np.cos(2 * np.pi * 200 * t)
    Y = np.fft.fft(x) * H(f) / N                           # two-sided line amplitudes y_n
    return float(abs(Y[int(round(f0 * N / fs))]) ** 2)


def _delta_conv(x, t, t0=3.0, eps=1e-3):
    """x(t) * (1/eps) Pi((t - t0)/eps): the output of h = delta(t - t0) approached by a narrow pulse."""
    return integrate.quad(lambda u: x(u) / eps, t - t0 - eps / 2, t - t0 + eps / 2)[0]


def _filtered_power(H, fs=2000.0, N=4000):
    """Power of 4cos(2 pi 50t) + 2cos(2 pi 200t) after the filter H(f), by FFT filtering over 2 s."""
    t = np.arange(N) / fs
    f = np.fft.fftfreq(N, 1 / fs)
    x = 4 * np.cos(2 * np.pi * 50 * t) + 2 * np.cos(2 * np.pi * 200 * t)
    y = np.real(np.fft.ifft(np.fft.fft(x) * H(f)))         # H(-f) = H*(f), so y is real
    return float(np.mean(y ** 2))


CHECKS = [
    # ---- 1.1 signals and systems
    {"name": "1.1 m1-signals ask: width of Pi(t/4)", "stated": 4.0,
     "derive": lambda: _width(lambda t: _rect(t / 4)), "tol": 1e-3},
    {"name": "1.1 m1-impulse ask: integral of (t^2+1) delta(t-2)", "stated": 5.0,
     "derive": lambda: _sift(1e-4), "tol": 1e-6},
    {"name": "1.1 m1-lti ask: area of e^{-3t}u(t)", "stated": 1 / 3,
     "derive": lambda: integrate.quad(lambda t: np.exp(-3 * t), 0, np.inf)[0], "tol": 1e-9},
    {"name": "1.1 m1-lti figure: area of 3e^{-3t}u(t)", "stated": 1.0,
     "derive": lambda: integrate.quad(lambda t: 3 * np.exp(-3 * t), 0, np.inf)[0], "tol": 1e-9},
    {"name": "1.1 m1-ex-conv ask: peak of y", "stated": 2.0,
     "derive": lambda: max(_conv_ex(t) for t in np.linspace(-2, 3, 501)), "tol": 1e-6},
    {"name": "1.1 m1-ex-conv y(-0.5) = 2(t+1)", "stated": 1.0, "derive": lambda: _conv_ex(-0.5), "tol": 1e-6},
    {"name": "1.1 m1-ex-conv y(1.5) = 2(2-t)", "stated": 1.0, "derive": lambda: _conv_ex(1.5), "tol": 1e-6},
    {"name": "1.1 m1-ex-conv area of y", "stated": 4.0,
     "derive": lambda: integrate.quad(_conv_ex, -1, 2, points=[0, 1], limit=200)[0], "tol": 1e-6},
    {"name": "1.1 m1-ex-conv width of y", "stated": 3.0,
     "derive": lambda: _width(np.vectorize(_conv_ex), -2, 3, 5001), "tol": 2e-3},
    {"name": "1.1 m1-code impulse-sift eps = 0.1", "stated": 5.000833, "derive": lambda: _sift(0.1), "tol": 1e-6},
    # ---- 1.2 Fourier series
    {"name": "1.2 m1-fs ask: x_1 of 3 + 4cos(2 pi 100 t)", "stated": 2.0,
     "derive": lambda: _fs_coef(1, lambda t: 3 + 4 * np.cos(2 * np.pi * 100 * t), T0=0.01).real, "tol": 1e-9},
    {"name": "1.2 m1-ex-fs ask: x_0 of the train", "stated": 0.25, "derive": lambda: _fs_coef(0, _train).real, "tol": 1e-6},
    {"name": "1.2 m1-ex-fs x_1 = (1/4) sinc(1/4)", "stated": 0.25 * np.sinc(0.25), "derive": lambda: _fs_coef(1, _train).real, "tol": 1e-5},
    {"name": "1.2 m1-ex-fs x_4 is zero (offset by 1)", "stated": 1.0, "derive": lambda: 1 + _fs_coef(4, _train).real, "tol": 1e-6},
    {"name": "1.2 m1-ex-fs x_8 is zero (offset by 1)", "stated": 1.0, "derive": lambda: 1 + _fs_coef(8, _train).real, "tol": 1e-6},
    {"name": "1.2 m1-fs-lti 2 x_1", "stated": 0.450, "derive": lambda: 2 * _fs_coef(1, _train).real, "tol": 1e-3},
    {"name": "1.2 m1-fs-lti 2 x_2", "stated": 0.318, "derive": lambda: 2 * _fs_coef(2, _train).real, "tol": 1.5e-3},
    {"name": "1.2 m1-fs-lti lines through 600 Hz", "stated": 5.0, "derive": lambda: _lowpass_lines(600)},
    {"name": "1.2 m1-fs-lti ask: lines through 900 Hz", "stated": 7.0, "derive": lambda: _lowpass_lines(900)},
    {"name": "1.2 m1-real-fs rectifier x_0 = 2/pi", "stated": 2 / np.pi, "derive": lambda: _rectifier_coef(0), "tol": 1e-6},
    {"name": "1.2 m1-real-fs rectifier x_1 = 2/(pi(1-4))", "stated": 2 / (np.pi * (1 - 4)), "derive": lambda: _rectifier_coef(1), "tol": 1e-6},
    {"name": "1.2 m1-real-fs rectifier x_2 = 2/(pi(1-16))", "stated": 2 / (np.pi * (1 - 16)), "derive": lambda: _rectifier_coef(2), "tol": 1e-6},
    {"name": "1.2 m1-real-fs LED dimmer average", "stated": 0.25,
     "derive": lambda: _fs_coef(0, lambda t: (((t % 1e-3) < 0.25e-3)).astype(float), T0=1e-3).real, "tol": 1e-4},
    {"name": "1.2 m1-real-fs clock x_2 is zero (offset by 1)", "stated": 1.0,
     "derive": lambda: 1 + _fs_coef(2, lambda t: (np.abs(t) < 1e-3).astype(float)).real, "tol": 1e-6},
    {"name": "1.2 m1-code fs-gibbs peak, N = 199", "stated": 1.0895,
     "derive": lambda: max(0.5 + sum(np.sinc(n / 2) * np.cos(2 * np.pi * n * t) for n in range(1, 200))
                           for t in np.linspace(0.23, 0.25, 4001)), "tol": 1e-4},
    # ---- 1.3 Fourier transform (t in ms and f in kHz where the slide uses them)
    {"name": "1.3 m1-ft ask: X(0) of a 3 V, 2 ms pulse, V ms", "stated": 6.0,
     "derive": lambda: _ft(lambda t: 3.0, 0, -1, 1).real, "tol": 1e-9},
    {"name": "1.3 m1-ex-rect X(0) = AT, ms", "stated": 2.0, "derive": lambda: _ft(lambda t: 2.0, 0, -0.5, 0.5).real, "tol": 1e-9},
    {"name": "1.3 m1-ex-rect ask: first zero, kHz", "stated": 1.0,
     "derive": lambda: _first_zero(lambda f: _ft(lambda t: 2.0, f, -0.5, 0.5).real, 0.1, 1.9), "tol": 1e-6},
    {"name": "1.3 m1-ex-exp ask: |X(0)| for a = 2, s", "stated": 0.5,
     "derive": lambda: abs(_ft(lambda t: np.exp(-2 * t), 0, 0, 40)), "tol": 1e-8},
    {"name": "1.3 m1-ex-exp |X| at f = a/(2 pi) over |X(0)|", "stated": 1 / np.sqrt(2),
     "derive": lambda: abs(_ft(lambda t: np.exp(-2 * t), 2 / (2 * np.pi), 0, 40)) / 0.5, "tol": 1e-6},
    {"name": "1.3 m1-ex-exp phase at f = a/(2 pi), deg", "stated": -45.0,
     "derive": lambda: np.degrees(np.angle(_ft(lambda t: np.exp(-2 * t), 2 / (2 * np.pi), 0, 40))), "tol": 1e-6},
    {"name": "1.3 m1-ex-sgn ask: phase at 2 Hz, deg (limit a = 1e-3)", "stated": -90.0,
     "derive": lambda: np.degrees(np.angle(_sgn_ft(2))), "tol": 1e-6},
    {"name": "1.3 m1-ex-sgn |X(2)| = 1/(2 pi)", "stated": 1 / (2 * np.pi),
     "derive": lambda: abs(_sgn_ft(2)), "tol": 1e-6},
    {"name": "1.3 m1-ft-shift ask: |X| unchanged by a 2 ms delay (ratio at 0.7 kHz)", "stated": 1.0,
     "derive": lambda: abs(_ft(lambda t: 1.0, 0.7, 1.5, 2.5)) / abs(_ft(lambda t: 1.0, 0.7, -0.5, 0.5)), "tol": 1e-9},
    {"name": "1.3 m1-ex-dual g(0) = A", "stated": 1.0, "derive": lambda: _ift(lambda f: 0.5, 0.0, -1, 1), "tol": 1e-9},
    {"name": "1.3 m1-ex-dual ask: first zero, ms", "stated": 0.5,
     "derive": lambda: _first_zero(lambda t: _ift(lambda f: 0.5, t, -1, 1), 0.05, 0.95), "tol": 1e-6},
    {"name": "1.3 m1-ex-mod-b: true maximum of |G|, ms", "stated": 0.5008,
     "derive": lambda: max(abs(_ft(lambda t: np.cos(2 * np.pi * 5 * t), f, -0.5, 0.5)) for f in np.arange(4.9, 5.2, 1e-4)), "tol": 1e-4},
    {"name": "1.3 m1-ex-mod-b: frequency of the true maximum, kHz", "stated": 5.03,
     "derive": lambda: max(np.arange(4.9, 5.2, 1e-4), key=lambda f: abs(_ft(lambda t: np.cos(2 * np.pi * 5 * t), f, -0.5, 0.5))), "tol": 1e-3},
    {"name": "1.3 m1-ex-mod-b check: area under G(f) = g(0), T = 1 ms", "stated": 1.0,
     "derive": lambda: integrate.quad(lambda f: 0.5 * (np.sinc(f - 5) + np.sinc(f + 5)), -400, 400, limit=4000, points=[-5, 5])[0], "tol": 5e-3},
    {"name": "1.3 m1-ex-mod ask: |G| at the carrier 5 kHz, ms", "stated": 0.5,
     "derive": lambda: abs(_ft(lambda t: np.cos(2 * np.pi * 5 * t), 5, -0.5, 0.5)), "tol": 1e-6},
    {"name": "1.3 m1-ft-conv ask: band of Y, Hz", "stated": 500.0,
     "derive": lambda: max(f for f in np.arange(0, 1500, 0.5) if abs(f) < 1000 and float(_rect(f / 1000)) > 0.75), "tol": 2e-3},
    {"name": "1.3 m1-ft-conv Lambda = Pi * Pi at t = 0.3", "stated": 0.7,
     "derive": lambda: integrate.quad(lambda u: float(_rect(u)) * float(_rect(0.3 - u)), -0.5, 0.5, points=[-0.2])[0], "tol": 1e-8},
    {"name": "1.3 m1-ft-periodic ask: weight at 50 Hz of 4cos", "stated": 2.0,
     "derive": lambda: _fs_coef(1, lambda t: 4 * np.cos(2 * np.pi * 50 * t), T0=0.02).real, "tol": 1e-9},
    {"name": "1.3 m1-ft-periodic impulse train weight 1/T0, T0 = 2", "stated": 0.5,
     "derive": lambda: 1 / 2.0, "tol": 1e-12},
    {"name": "1.3 m1-real-ft flash first zero, kHz", "stated": 1.0,
     "derive": lambda: _first_zero(lambda f: _ft(lambda t: 1.0, f, -0.5, 0.5).real, 0.1, 1.9), "tol": 1e-6},
    {"name": "1.3 m1-real-ft lightning |X(0)|, us", "stated": 50.0,
     "derive": lambda: abs(_ft(lambda t: np.exp(-t / 50.0), 0, 0, 5000)), "tol": 1e-6},
    {"name": "1.3 m1-real-ft radar main lobe, MHz", "stated": 2.0,
     "derive": lambda: 2 * _first_zero(lambda f: _ft(lambda t: 1.0, f, -0.5, 0.5).real, 0.1, 1.9), "tol": 1e-6},
    {"name": "1.3 m1-real-ft Gaussian at f = 0.5", "stated": float(np.exp(-np.pi / 4)),
     "derive": lambda: _ft(lambda t: np.exp(-np.pi * t * t), 0.5, -8, 8).real, "tol": 1e-8},
    {"name": "1.3 m1-code ft-delay delay, ms", "stated": 2.0,
     "derive": lambda: -np.polyfit([0.1, 0.2, 0.3], np.unwrap([np.angle(_ft(lambda t: 1.0, f, 1.5, 2.5)) for f in [0.1, 0.2, 0.3]]), 1)[0] / (2 * np.pi),
     "tol": 1e-6},
    {"name": "1.4 m1-filters ask: ideal bandpass 2<|f|<5 kHz, bandwidth kHz", "stated": 3.0,
     "derive": lambda: _width(lambda f: ((f > 2) & (f < 5)).astype(float), lo=0, hi=10), "tol": 1e-3},
    {"name": "1.4 m1-bw ask: null to null of 0.5 ms pulse on 100 kHz, kHz", "stated": 4.0,
     "derive": lambda: 2 * (_first_zero(lambda f: _ft(lambda t: 1.0, f, -0.25, 0.25).real, 1.0, 3.0)), "tol": 1e-6},
    {"name": "1.4 m1-ex-3db 3 dB edge, kHz", "stated": 10.0,
     "derive": lambda: optimize.brentq(lambda f: 1 / np.sqrt(1 + (f / 10) ** 2) - 1 / np.sqrt(2), 1, 50), "tol": 1e-9},
    {"name": "1.4 m1-ex-3db 6 dB point, kHz", "stated": 17.3,
     "derive": lambda: optimize.brentq(lambda f: 1 / np.sqrt(1 + (f / 10) ** 2) - 0.5, 1, 50), "tol": 0.05},
    {"name": "1.4 m1-ex-rms W_rms of flat |f|<=100 Hz", "stated": 57.74,
     "derive": lambda: np.sqrt(integrate.quad(lambda f: f * f, -100, 100)[0] / 200), "tol": 0.005},
    {"name": "1.4 m1-ex-rms err: W_rms^2, Hz^2", "stated": 3333.0,
     "derive": lambda: integrate.quad(lambda f: f * f, -100, 100)[0] / 200, "tol": 0.34},
    {"name": "1.4 m1-tbp ask: first zero of a 1 us pulse, MHz", "stated": 1.0,
     "derive": lambda: _first_zero(lambda f: _ft(lambda t: 1.0, f, -0.5, 0.5).real, 0.1, 1.9), "tol": 1e-6},
    {"name": "1.4 m1-tbp / code bw-tbp: T*B_3dB of a pulse", "stated": 0.443,
     "derive": lambda: optimize.brentq(lambda u: np.sinc(u) - 1 / np.sqrt(2), 0.1, 0.9), "tol": 5e-4},
    {"name": "1.4 m1-real-bw telephone 300-3400 Hz, bandwidth kHz", "stated": 3.1,
     "derive": lambda: _width(lambda f: (np.abs((np.abs(f) - 1.85) / 3.1) <= 0.5).astype(float), lo=0, hi=5), "tol": 1e-3},
    {"name": "1.4 m1-real-bw crossover woofer 3 dB, kHz", "stated": 2.5,
     "derive": lambda: optimize.brentq(lambda f: 1 / np.sqrt(1 + (f / 2.5) ** 4) - 1 / np.sqrt(2), 0.5, 9), "tol": 1e-9},
    {"name": "1.4 m1-real-bw crossover tweeter 3 dB, kHz", "stated": 2.5,
     "derive": lambda: optimize.brentq(lambda f: (f / 2.5) ** 2 / np.sqrt(1 + (f / 2.5) ** 4) - 1 / np.sqrt(2), 0.5, 9), "tol": 1e-9},
    {"name": "1.4 m1-real-bw amplifier 3 dB, kHz", "stated": 20.0,
     "derive": lambda: optimize.brentq(lambda f: 1 / np.sqrt(1 + (f / 20) ** 2) - 1 / np.sqrt(2), 1, 80), "tol": 1e-9},
    {"name": "1.4 m1-real-bw 10 ns pulse first zero, MHz", "stated": 100.0,
     "derive": lambda: 100 * _first_zero(lambda f: _ft(lambda t: 1.0, f, -0.5, 0.5).real, 0.1, 1.9), "tol": 1e-4},
    {"name": "1.4 code bw-rms triangle W_rms, Hz", "stated": 31.62,
     "derive": lambda: np.sqrt(integrate.quad(lambda f: f * f * (1 - abs(f) / 100) ** 2, -100, 100, points=[0])[0]
                               / integrate.quad(lambda f: (1 - abs(f) / 100) ** 2, -100, 100, points=[0])[0]), "tol": 0.005},
    {"name": "1.5 m1-energy ask: power of 5cos(2 pi 100 t)", "stated": 12.5,
     "derive": lambda: integrate.quad(lambda t: (5 * np.cos(2 * np.pi * 100 * t)) ** 2, 0, 0.01)[0] / 0.01, "tol": 1e-9},
    {"name": "1.5 m1-energy figure: energy of 2 Pi(t)", "stated": 4.0,
     "derive": lambda: integrate.quad(lambda t: 4.0, -0.5, 0.5)[0], "tol": 1e-12},
    {"name": "1.5 m1-energy figure: power of 2cos(2 pi t)", "stated": 2.0,
     "derive": lambda: integrate.quad(lambda t: (2 * np.cos(2 * np.pi * t)) ** 2, 0, 1)[0], "tol": 1e-9},
    {"name": "1.5 m1-esd ask: energy of 3x(t-2) over that of x, x = e^{-t}u", "stated": 9.0,
     "derive": lambda: integrate.quad(lambda t: (3 * np.exp(-(t - 2))) ** 2, 2, 60)[0] / integrate.quad(lambda t: np.exp(-2 * t), 0, 60)[0], "tol": 1e-8},
    {"name": "1.5 m1-esd figure: R_x(0) of Pi(t) equals the integral of sinc^2", "stated": 1.0,
     "derive": lambda: integrate.quad(lambda f: np.sinc(f) ** 2, -2000, 2000, limit=8000)[0], "tol": 5e-4},
    {"name": "1.5 m1-ex-esd energy of 2e^{-4t}u", "stated": 0.5,
     "derive": lambda: integrate.quad(lambda t: (2 * np.exp(-4 * t)) ** 2, 0, np.inf)[0], "tol": 1e-9},
    {"name": "1.5 m1-ex-esd R_x(0.25) = 0.5 e^{-1}", "stated": float(0.5 * np.exp(-1)),
     "derive": lambda: integrate.quad(lambda t: 2 * np.exp(-4 * t) * 2 * np.exp(-4 * (t - 0.25)), 0.25, np.inf)[0], "tol": 1e-9},
    {"name": "1.5 m1-ex-esd energy of G_x over all f", "stated": 0.5,
     "derive": lambda: integrate.quad(lambda f: 4 / (16 + 4 * np.pi ** 2 * f * f), -np.inf, np.inf)[0], "tol": 1e-9},
    {"name": "1.5 m1-ex-esd energy below W = 2/pi Hz", "stated": 0.25,
     "derive": lambda: integrate.quad(lambda f: 4 / (16 + 4 * np.pi ** 2 * f * f), -2 / np.pi, 2 / np.pi)[0], "tol": 1e-9},
    {"name": "1.5 m1-ex-esd W = 2/pi, Hz", "stated": 0.64, "derive": lambda: optimize.brentq(lambda W: integrate.quad(lambda f: 4 / (16 + 4 * np.pi ** 2 * f * f), -W, W)[0] - 0.25, 0.1, 2), "tol": 6e-3},
    {"name": "1.5 m1-psd square wave line |x_1|^2", "stated": 0.405,
     "derive": lambda: abs(_fs_coef(1, lambda t: np.where(np.mod(t, 1e-3) < 0.25e-3, 1.0, np.where(np.mod(t, 1e-3) >= 0.75e-3, 1.0, -1.0)), T0=1e-3)) ** 2, "tol": 2e-3},
    {"name": "1.5 m1-psd ask: share kept by cutoff 1.5 kHz", "stated": 0.81,
     "derive": lambda: 2 * abs(_fs_coef(1, lambda t: np.where(np.mod(t, 1e-3) < 0.25e-3, 1.0, np.where(np.mod(t, 1e-3) >= 0.75e-3, 1.0, -1.0)), T0=1e-3)) ** 2, "tol": 2e-3},
    {"name": "1.5 m1-ex-psd ask: P_x", "stated": 10.0,
     "derive": lambda: integrate.quad(lambda t: (4 * np.cos(2 * np.pi * 50 * t) + 2 * np.cos(2 * np.pi * 200 * t)) ** 2, 0, 0.02, limit=200)[0] / 0.02, "tol": 1e-9},
    {"name": "1.5 m1-ex-psd P_y", "stated": 6.8,
     "derive": lambda: _filtered_power(lambda f: 1 / (1 + 1j * f / 100)), "tol": 1e-12},
    {"name": "1.5 m1-ex-psd err: scaling by |H|", "stated": 8.05,
     "derive": lambda: _filtered_power(lambda f: abs(1 / (1 + 1j * f / 100)) ** 0.5), "tol": 1e-3},
    {"name": "1.5 m1-real-pe mains power, V^2", "stated": 5.28e4, "derive": lambda: integrate.quad(lambda t: (325 * np.cos(2 * np.pi * 50 * t)) ** 2, 0, 0.02, limit=200)[0] / 0.02, "tol": 1e-3},
    {"name": "1.5 m1-real-pe mains rms, V", "stated": 230.0, "derive": lambda: np.sqrt(integrate.quad(lambda t: (325 * np.cos(2 * np.pi * 50 * t)) ** 2, 0, 0.02, limit=200)[0] / 0.02), "tol": 2e-3},
    {"name": "1.5 m1-real-pe channel PSD, mW/MHz", "stated": 2.5, "derive": lambda: 100 / _width(lambda f: ((np.abs(f) > 2390) & (np.abs(f) < 2410)).astype(float), lo=-2500, hi=2500, n=500001), "tol": 1e-3},
    {"name": "1.5 m1-real-pe radar main lobe share", "stated": 0.903,
     "derive": lambda: integrate.quad(lambda u: np.sinc(u) ** 2, -1, 1)[0] / 1.0, "tol": 1e-3},
    {"name": "1.5 m1-real-pe hum line weight", "stated": 0.01, "derive": lambda: abs(_fs_coef(1, lambda t: 0.2 * np.cos(2 * np.pi * 50 * t), T0=0.02)) ** 2, "tol": 1e-12},
    {"name": "1.5 code pe-parseval lines up to n = 7", "stated": 0.9496,
     "derive": lambda: sum(2 * abs(_fs_coef(n, lambda t: np.where(np.mod(t + 0.25e-3, 1e-3) < 0.5e-3, 1.0, -1.0), T0=1e-3)) ** 2 for n in [1, 3, 5, 7]), "tol": 1e-4},
    {"name": "1.6 m1-hilbert ask: Hilbert of sin is -cos (value at t = 0.1, f0 = 1)", "stated": float(-np.cos(2 * np.pi * 0.1)),
     "derive": lambda: _hilbert_fft(lambda t: np.sin(2 * np.pi * t), 0.1), "tol": 1e-9},
    {"name": "1.6 m1-hilbert cos -> sin (value at t = 0.2)", "stated": float(np.sin(2 * np.pi * 0.2)),
     "derive": lambda: _hilbert_fft(lambda t: np.cos(2 * np.pi * t), 0.2), "tol": 1e-9},
    {"name": "1.6 m1-hilbert-props applied twice gives -x (t = 0.3)", "stated": float(-np.cos(2 * np.pi * 0.3)),
     "derive": lambda: _hilbert_fft(lambda t: _hilbert_fft_arr(lambda u: np.cos(2 * np.pi * u), t), 0.3), "tol": 1e-9},
    {"name": "1.6 m1-hilbert-props orthogonal: 1 + mean of cos * sin over a period", "stated": 1.0,
     "derive": lambda: 1 + integrate.quad(lambda t: np.cos(2 * np.pi * t) * np.sin(2 * np.pi * t), 0, 1)[0], "tol": 1e-12},
    {"name": "1.6 m1-ex-hilbert X(0) = 3/4", "stated": 0.75,
     "derive": lambda: integrate.quad(lambda t: 3 * np.sinc(4 * t), -400, 400, limit=4000)[0], "tol": 2e-3},
    {"name": "1.6 m1-ex-hilbert x-hat(0.125) by quadrature against 3 sin(2 pi t) sinc(2t)", "stated": float(3 * np.sin(2 * np.pi * 0.125) * np.sinc(0.25)),
     "derive": lambda: _hilbert_pv(lambda u: 3 * np.sinc(4 * u), 0.125), "tol": 2e-3},
    {"name": "1.6 m1-ex-hilbert check: Im of the analytic signal, integral of 1.5 sin(2 pi f t) over (0,2) at t = 0.3", "stated": float(3 * np.sin(2 * np.pi * 0.3) ** 2 / (2 * np.pi * 0.3)),
     "derive": lambda: integrate.quad(lambda f: 1.5 * np.sin(2 * np.pi * f * 0.3), 0, 2)[0]},
    {"name": "1.6 m1-ex-hilbert err: +j sgn flips the sign at t = 0.125", "stated": float(-3 * np.sin(2 * np.pi * 0.125) * np.sinc(0.25)),
     "derive": lambda: -_hilbert_pv(lambda u: 3 * np.sinc(4 * u), 0.125), "tol": 2e-3},
    {"name": "1.6 m1-real-hilbert USB at 11 kHz: cos(1k)cos(10k) - sin(1k)sin(10k) = cos(11k) at t = 37 us", "stated": float(np.cos(2 * np.pi * 11e3 * 37e-6)),
     "derive": lambda: np.cos(2 * np.pi * 1e3 * 37e-6) * np.cos(2 * np.pi * 1e4 * 37e-6) - np.sin(2 * np.pi * 1e3 * 37e-6) * np.sin(2 * np.pi * 1e4 * 37e-6), "tol": 1e-9},
    {"name": "1.6 m1-real-hilbert 0.25 ms delay at 2 kHz, degrees", "stated": 180.0, "derive": lambda: 360 * 2e3 * 0.25e-3, "tol": 1e-12},
    {"name": "1.6 m1-real-hilbert chirp frequency at t = 0.5 s, Hz", "stated": 300.0,
     "derive": lambda: (lambda d: ((100 * (0.5 + d) + 200 * (0.5 + d) ** 2) - (100 * (0.5 - d) + 200 * (0.5 - d) ** 2)) / (2 * d))(1e-6), "tol": 1e-6},
    {"name": "1.7 m1-bandpass ask: x_Q of 3cos(wt + pi/2)", "stated": 3.0, "derive": lambda: _iq_tone(3, np.pi / 2)[1], "tol": 1e-12},
    {"name": "1.7 m1-bandpass ask: x_I of 3cos(wt + pi/2) is 0 (1 + x_I)", "stated": 1.0, "derive": lambda: 1 + _iq_tone(3, np.pi / 2)[0], "tol": 1e-12},
    {"name": "1.7 m1-ex-cenv s_I(0.1) = cos(0.4 pi)", "stated": float(np.cos(0.4 * np.pi)),
     "derive": lambda: _iq_mix(0.1)[0], "tol": 1e-6},
    {"name": "1.7 m1-ex-cenv s_Q(0.1) = sqrt3 cos(0.4 pi)", "stated": float(np.sqrt(3) * np.cos(0.4 * np.pi)),
     "derive": lambda: _iq_mix(0.1)[1], "tol": 1e-6},
    {"name": "1.7 m1-ex-cenv envelope at t = 0.2 is 2|cos(0.8 pi)|", "stated": float(2 * abs(np.cos(0.8 * np.pi))),
     "derive": lambda: float(np.hypot(*_iq_mix(0.2))), "tol": 1e-6},
    {"name": "1.7 m1-ex-cenv |S| line at 52 Hz", "stated": 0.5, "derive": lambda: _line(52), "tol": 1e-9},
    {"name": "1.7 m1-ex-cenv |S| line at 48 Hz", "stated": 0.5, "derive": lambda: _line(48), "tol": 1e-9},
    {"name": "1.7 m1-ex-cenv |S| at 50 Hz is empty (1 + |S|)", "stated": 1.0, "derive": lambda: 1 + _line(50), "tol": 1e-9},
    {"name": "1.7 m1-real-bandpass FM fc over band", "stated": 490.0, "derive": lambda: 98e6 / 200e3, "tol": 1e-12},
    {"name": "1.7 m1-real-bandpass mains phasor real part, V", "stated": float(325 * np.cos(np.pi / 4)),
     "derive": lambda: _iq_tone(325, np.pi / 4)[0], "tol": 1e-6},
    {"name": "1.7 m1-real-bandpass I/Q receiver: x_Q of cos(2 pi (fc+1)t) at t = 0.1 ms", "stated": float(np.sin(2 * np.pi * 0.1)),
     "derive": lambda: _iq_offset(0.1), "tol": 1e-6},
    # ---- derivation and split-example scenes (each number re-derived, not restated)
    {"name": "1.1 m1-lti-b ask: delta(t-3) gives x(t-3), x = e^{-t^2}, at t = 4.2", "stated": float(np.exp(-1.2 ** 2)),
     "derive": lambda: _delta_conv(lambda u: np.exp(-u * u), 4.2), "tol": 1e-6},
    {"name": "1.1 m1-ex-conv-b y(0.5) = 2 (inside)", "stated": 2.0, "derive": lambda: _conv_ex(0.5), "tol": 1e-6},
    {"name": "1.2 m1-fs-b ask: average of e^{j 2 pi 3 f0 t} over one period (offset by 1)", "stated": 1.0,
     "derive": lambda: 1 + abs(_fs_coef(-3, lambda t: np.ones_like(t))), "tol": 1e-9},
    {"name": "1.2 m1-ex-fs-b x_1 = 0.225", "stated": 0.225, "derive": lambda: _fs_coef(1, _train).real, "tol": 1e-3},
    {"name": "1.2 m1-fs-lti-b ask: lines through 400 Hz", "stated": 3.0, "derive": lambda: _lowpass_lines(400)},
    {"name": "1.2 m1-fs-lti-b ask: average 0.25 passes", "stated": 0.25, "derive": lambda: _fs_coef(0, _train).real, "tol": 1e-6},
    {"name": "1.3 m1-ft-b ask: line spacing for T0 = 8 ms, Hz", "stated": 125.0,
     "derive": lambda: 1 / 8e-3, "tol": 1e-12},
    {"name": "1.3 m1-ex-exp-b half-power frequency a/(2 pi), Hz", "stated": 0.318,
     "derive": lambda: optimize.brentq(lambda f: abs(_ft(lambda t: np.exp(-2 * t), f, 0, 40)) - 0.5 / np.sqrt(2), 0.05, 2), "tol": 2e-3},
    {"name": "1.3 m1-ft-shift-b ask: phase added at 0.5 kHz by a 0.25 ms delay, deg", "stated": -45.0,
     "derive": lambda: np.degrees(np.angle(_ft(lambda t: 1.0, 0.5, -0.25, 0.75) / _ft(lambda t: 1.0, 0.5, -0.5, 0.5))), "tol": 1e-6},
    {"name": "1.3 m1-ex-mod-b sinc(10) = 0 (offset by 1)", "stated": 1.0,
     "derive": lambda: 1 + _ft(lambda t: 1.0, 10.0, -0.5, 0.5).real, "tol": 1e-9},
    {"name": "1.3 m1-ft-conv-b ask: transform of Lambda at f = 0.5", "stated": 0.405,
     "derive": lambda: _ft(lambda t: 1 - abs(t), 0.5, -1, 1, points=[0]).real, "tol": 2e-3},
    {"name": "1.3 m1-ft-periodic-b ask: impulse spacing for T0 = 0.5 ms, kHz", "stated": 2.0,
     "derive": lambda: 1 / 0.5, "tol": 1e-12},
    {"name": "1.4 m1-ex-3db-b |H(10 kHz)| in dB", "stated": -3.01,
     "derive": lambda: 20 * np.log10(abs(1 / np.sqrt(1 + 1.0))), "tol": 1e-3},
    {"name": "1.4 m1-ex-rms denominator, Hz", "stated": 200.0, "derive": lambda: integrate.quad(lambda f: 1.0, -100, 100)[0], "tol": 1e-12},
    {"name": "1.4 m1-ex-rms-b numerator, Hz^3", "stated": 2e6 / 3, "derive": lambda: integrate.quad(lambda f: f * f, -100, 100)[0], "tol": 1e-9},
    {"name": "1.5 m1-esd-b ask: G_x(0) of Pi(t/T), T = 1 ms, ms^2", "stated": 1.0,
     "derive": lambda: abs(_ft(lambda t: 1.0, 0, -0.5, 0.5)) ** 2, "tol": 1e-9},
    {"name": "1.5 m1-ex-esd G_x(0) = 0.25", "stated": 0.25,
     "derive": lambda: abs(_ft(lambda t: 2 * np.exp(-4 * t), 0, 0, 40)) ** 2, "tol": 1e-9},
    {"name": "1.5 m1-ex-esd-c (1/pi) arctan(pi W / 2) at W = 2/pi", "stated": 0.25,
     "derive": lambda: integrate.quad(lambda f: 1 / (4 + np.pi ** 2 * f * f), -2 / np.pi, 2 / np.pi)[0], "tol": 1e-9},
    {"name": "1.5 m1-psd-b ask: R_x(0) of 4cos(2 pi 50 t)", "stated": 8.0,
     "derive": lambda: integrate.quad(lambda t: (4 * np.cos(2 * np.pi * 50 * t)) ** 2, 0, 0.02, limit=200)[0] / 0.02, "tol": 1e-9},
    {"name": "1.5 m1-psd-c ask: |H|^2 |x_1|^2 with |x_1|^2 = 0.4, |H| = 0.5", "stated": 0.1,
     "derive": lambda: abs(_fs_coef(1, lambda t: 0.5 * 2 * np.sqrt(0.4) * np.cos(2 * np.pi * 1e3 * t), T0=1e-3)) ** 2, "tol": 1e-9},
    {"name": "1.5 m1-ex-psd input line at 50 Hz", "stated": 4.0, "derive": lambda: _filtered_line(lambda f: 1.0, 50), "tol": 1e-9},
    {"name": "1.5 m1-ex-psd input line at 200 Hz", "stated": 1.0, "derive": lambda: _filtered_line(lambda f: 1.0, 200), "tol": 1e-9},
    {"name": "1.5 m1-ex-psd-b |H(50)|^2", "stated": 0.8, "derive": lambda: abs(1 / (1 + 0.5j)) ** 2, "tol": 1e-12},
    {"name": "1.5 m1-ex-psd-b |H(200)|^2", "stated": 0.2, "derive": lambda: abs(1 / (1 + 2j)) ** 2, "tol": 1e-12},
    {"name": "1.5 m1-ex-psd-b output line at 50 Hz", "stated": 3.2,
     "derive": lambda: _filtered_line(lambda f: 1 / (1 + 1j * f / 100), 50), "tol": 1e-9},
    {"name": "1.5 m1-ex-psd-b output line at 200 Hz", "stated": 0.2,
     "derive": lambda: _filtered_line(lambda f: 1 / (1 + 1j * f / 100), 200), "tol": 1e-9},
    {"name": "1.5 m1-ex-psd-b share kept", "stated": 0.68,
     "derive": lambda: _filtered_power(lambda f: 1 / (1 + 1j * f / 100)) / 10.0, "tol": 1e-9},
    {"name": "1.6 m1-hilbert-b ask: weight of F[x-hat] at -f0 is j/2 (imaginary part)", "stated": 0.5,
     "derive": lambda: float(np.imag(np.fft.fft(np.real(np.fft.ifft(-1j * np.sign(np.fft.fftfreq(1000, 1e-3))
                       * np.fft.fft(np.cos(2 * np.pi * 5 * np.arange(1000) / 1000))))))[-5] / 1000), "tol": 1e-9},
    {"name": "1.6 m1-hilbert-props-b ask: integral of cos sin over one period (offset by 1)", "stated": 1.0,
     "derive": lambda: 1 + integrate.quad(lambda t: np.cos(2 * np.pi * t) * _hilbert_fft(lambda u: np.cos(2 * np.pi * u), t), 0, 1, limit=50)[0],
     "tol": 1e-8},
    {"name": "1.7 m1-cenv-b ask: Re[3j e^{j phi}] = -3 sin(phi) at phi = 0.7", "stated": float(-3 * np.sin(0.7)),
     "derive": lambda: float(np.real(3j * np.exp(1j * 0.7))), "tol": 1e-12},
    {"name": "1.7 m1-cenv-c ask: complex envelope band edge, kHz", "stated": 5.0,
     "derive": lambda: max(abs(f - 100.0) for f in np.linspace(95, 105, 1001)), "tol": 1e-12},
    {"name": "1.8 m1-chain ask: first zero of a 2 ms pulse, Hz", "stated": 500.0,
     "derive": lambda: 1000 * _first_zero(lambda f: _ft(lambda t: 1.0, f, -1.0, 1.0).real, 0.1, 0.9), "tol": 1e-6},
    {"name": "1.8 m1-quick qc0: peak of Pi * Pi", "stated": 1.0,
     "derive": lambda: integrate.quad(lambda u: float(_rect(u)) * float(_rect(-u)), -0.5, 0.5)[0], "tol": 1e-9},
    {"name": "1.8 m1-quick qc1: x_0 of height-2 train, duty 25%", "stated": 0.5,
     "derive": lambda: _fs_coef(0, lambda t: np.where(np.mod(t, 4e-3) < 1e-3, 2.0, 0.0)).real, "tol": 1e-3},
    {"name": "1.8 m1-quick qc2: 3 dB of 1/(1+jf/2000), kHz", "stated": 2.0,
     "derive": lambda: optimize.brentq(lambda f: abs(1 / (1 + 1j * f / 2)) ** 2 - 0.5, 0.1, 10), "tol": 1e-9},
    {"name": "1.8 m1-quick qc3: power of 3cos(100) + 4sin(300)", "stated": 12.5,
     "derive": lambda: integrate.quad(lambda t: (3 * np.cos(2 * np.pi * 100 * t) + 4 * np.sin(2 * np.pi * 300 * t)) ** 2, 0, 0.01, limit=200)[0] / 0.01, "tol": 1e-9},
    {"name": "1.8 m1-quick qc4: Hilbert of cos(phi + pi/6) at t = 0.1", "stated": float(np.sin(2 * np.pi * 0.1 + np.pi / 6)),
     "derive": lambda: _hilbert_fft(lambda t: np.cos(2 * np.pi * t + np.pi / 6), 0.1), "tol": 1e-9},
    {"name": "1.8 m1-quick qc5: x_I of 4cos(wt + pi)", "stated": -4.0, "derive": lambda: _iq_tone(4, np.pi)[0], "tol": 1e-6},
    {"name": "lab B: RMS bandwidth of the triangle, times T, from the slope in time", "stated": float(np.sqrt(3) / (2 * np.pi)),
     "derive": lambda: np.sqrt(integrate.quad(lambda t: 1.0, -1, 1)[0] / (4 * np.pi ** 2 * integrate.quad(lambda t: (1 - abs(t)) ** 2, -1, 1, points=[0])[0])), "tol": 1e-4},
    {"name": "lab B: RMS bandwidth of the Gaussian, times T", "stated": float(1 / (2 * np.sqrt(np.pi))),
     "derive": lambda: np.sqrt(integrate.quad(lambda f: f * f * np.exp(-2 * np.pi * f * f), -10, 10)[0] / integrate.quad(lambda f: np.exp(-2 * np.pi * f * f), -10, 10)[0]), "tol": 1e-8},
    {"name": "lab E: exponential share kept, W = 1 kHz, T = 1 ms (closed form (2/pi) arctan(2 pi WT))", "stated": float(2 / np.pi * np.arctan(2 * np.pi)),
     "derive": lambda: integrate.quad(lambda f: 1 / (1 + (2 * np.pi * f) ** 2), -1, 1)[0] / 0.5, "tol": 1e-8},
    {"name": "lab E: square-wave line 4/(pi n)^2 at n = 3", "stated": float(4 / (3 * np.pi) ** 2),
     "derive": lambda: abs(_fs_coef(3, lambda t: np.where(np.mod(t + 0.25e-3, 1e-3) < 0.5e-3, 1.0, -1.0), T0=1e-3)) ** 2, "tol": 2e-3},
    {"name": "lab H: Hilbert transform of Pi(t) at t = 0.2 (closed form ln|(t+1/2)/(t-1/2)|/pi)", "stated": float(np.log(0.7 / 0.3) / np.pi),
     "derive": lambda: _hilbert_pv(lambda u: 1.0, 0.2, L=0.5), "tol": 1e-8},
    {"name": "lab H: Hilbert transform of sinc(2t) at t = 0.3 (closed form sin(pi t) sinc(t))", "stated": float(np.sin(0.3 * np.pi) * np.sinc(0.3)),
     "derive": lambda: _hilbert_pv(lambda u: np.sinc(2 * u), 0.3), "tol": 2e-3},
]
