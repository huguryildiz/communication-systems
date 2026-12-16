#!/usr/bin/env python3
"""Numbers stated in lecture-notes Chapter 3 (notes/src/c2.js) that the notes
add beside the Module 3 slides, and the derivation steps written back in.
NumPy and SymPy; prints PASS/FAIL lines and a final count."""
import numpy as np
import sympy as sp

passed = failed = 0
def check(name, ok):
    global passed, failed
    print(('PASS ' if ok else 'FAIL ') + name)
    if ok: passed += 1
    else: failed += 1
def close(name, got, want, tol=5e-4):
    check(f'{name}: {got:.6f} vs {want:.6f}', abs(got - want) <= tol)
def zero(name, expr):
    # a symbolic identity: expr simplifies to 0
    check(name, sp.simplify(sp.expand_trig(sp.expand(expr))) == 0)

def tavg(y):
    # time average over a grid that spans whole periods
    return float(np.mean(y))
def lines(x, fs):
    # one-sided line amplitudes of a periodic record sampled at fs (1 Hz bins)
    X = np.fft.rfft(x) / len(x)
    A = 2 * np.abs(X); A[0] /= 2
    return A, np.fft.rfftfreq(len(x), 1 / fs)
def amp_at(x, fs, f0):
    # amplitude of the cosine at f0 Hz in a 1 s record
    A, f = lines(x, fs)
    return A[int(round(f0))]

th, ph, x, y = sp.symbols('theta phi x y', real=True)
m, mh, m1, m2, Ac, a1, a2 = sp.symbols('m mhat m1 m2 A_c a1 a2', real=True)
fs = 200_000
t = np.arange(fs) / fs                      # 1 s at 200 kHz, 1 Hz bins

# ---------------- opening and 3.1 ----------------
check('opening: one tone at a=1 puts a third of the power in the sidebands',
      sp.Rational(1, 2) / (1 + sp.Rational(1, 2)) == sp.Rational(1, 3))
mt0 = np.exp(-((t - 0.5) * 3000) ** 2)            # a short pulse, its spectrum M(f)
fr0 = np.fft.fftfreq(len(t), 1 / fs)
M0 = np.fft.fft(mt0); U0 = np.fft.fft(mt0 * np.cos(2 * np.pi * 20000 * t))
sh = lambda X, k: np.roll(X, k)                    # X(f - k Hz) on 1 Hz bins
close('modulation property: m cos <-> M(f-f_c)/2 + M(f+f_c)/2',
      float(np.max(np.abs(U0 - (sh(M0, 20000) + sh(M0, -20000)) / 2))), 0.0, 1e-6)
close('2.1 example: f_c - 5 = 95 kHz', 100 - 5, 95.0)
close('2.1 example: f_c + 5 = 105 kHz', 100 + 5, 105.0)

# ---------------- galleries ----------------
xb = np.cos(2 * np.pi * 440 * t) + np.cos(2 * np.pi * 444 * t)
close('gallery: 440+444 Hz = 2cos(2pi 442 t)cos(2pi 2 t)',
      float(np.max(np.abs(xb - 2 * np.cos(2 * np.pi * 442 * t) * np.cos(2 * np.pi * 2 * t)))), 0.0, 1e-9)
close('gallery: a 2 Hz envelope |cos| beats 2(2) = 4 times a second', 2 * 2, 4.0)
xr = np.cos(2 * np.pi * 300 * t) * np.cos(2 * np.pi * 500 * t)
A, f = lines(xr, fs)
check('gallery: 300 x 500 Hz holds only 200 and 800 Hz', set(f[A > 1e-6].astype(int)) == {200, 800})
close('gallery: each ring-modulator line has impulse weight 1/4', amp_at(xr, fs, 200) / 2, 0.25, 1e-9)
close('gallery: FM stereo L-R from 38-15 kHz', 38 - 15, 23.0)
close('gallery: FM stereo L-R to 38+15 kHz', 38 + 15, 53.0)
close('gallery: pilot at 38/2 kHz', 38 / 2, 19.0)
close('gallery: speech eta = 0.1/1.1', 0.1 / 1.1, 0.0909, 5e-4)
close('gallery: 10 kW x 0.0909 = 0.91 kW', 10 * 0.1 / 1.1, 0.91, 5e-3)
close('gallery: SSB 2.7-0.3 = 2.4 kHz', 2.7 - 0.3, 2.4, 1e-12)
close('gallery: DSB 2(2.7) = 5.4 kHz', 2 * 2.7, 5.4, 1e-12)
xu = np.cos(2 * np.pi * 20700 * t) + np.cos(2 * np.pi * 21900 * t)
env = np.abs(xu + 1j * np.real(np.fft.ifft(np.fft.fft(xu) * -1j * np.sign(fr0))))
close('gallery: two-tone USB envelope beats at 1900-700 = 1200 Hz',
      float(np.max(np.abs(env - np.abs(2 * np.cos(np.pi * 1200 * t))))), 0.0, 1e-6)
close('gallery: 12 channels x 4 kHz', 12 * 4, 48.0)
close('gallery: 60 + 48 = 108 kHz', 60 + 48, 108.0)
check('gallery: 150, 300, 450 Hz + 100 = 250, 400, 550 Hz', [h + 100 for h in (150, 300, 450)] == [250, 400, 550])
check('gallery: 250, 400, 550 are not multiples of one pitch above 50 Hz',
      np.gcd.reduce([250, 400, 550]) == 50)
check('gallery: TV carrier 1.25 MHz above the edge plus 4.2 MHz video fits 6 MHz', 1.25 + 4.2 <= 6)
close('gallery: VSB filter 1/2 + 1/2 sin(0) = 1/2 at f_c', 0.5 + 0.5 * np.sin(0), 0.5)
close('gallery: DSB 2(4.2) = 8.4 MHz', 2 * 4.2, 8.4, 1e-12)
close('gallery: supergroup 5 x 48 kHz', 5 * 48, 240.0)
close('gallery: supergroup 552 - 312 kHz', 552 - 312, 240.0)
close('gallery: 5 x 12 calls', 5 * 12, 60.0)
close('gallery: cable channels 2-4 span 54 to 72 MHz, three 6 MHz channels', (72 - 54) / 6, 3.0)
check('gallery: 16-QAM levels +-1, +-3 give 4 x 4 = 16 points', len({(i, q) for i in (-3, -1, 1, 3) for q in (-3, -1, 1, 3)}) == 16)

# ---------------- 3.2 DSB-SC ----------------
close('phase reversal: A_c m = 4(-0.5)', 4 * -0.5, -2.0)
check('phase reversal: -|z|cos(th) = |z|cos(th+pi)',
      sp.simplify(-2 * sp.cos(th) - 2 * sp.cos(th + sp.pi)) == 0)
close('voice DSB-SC: B_T = 2(4) kHz', 2 * 4, 8.0)
u = 5 * 2 * np.cos(2 * np.pi * 1000 * t) * np.cos(2 * np.pi * 1e4 * t)
close('Ex 3.1 step 1: 5*2 = 10', 5 * 2, 10.0)
close('Ex 3.1 step 2: line at 9000 Hz has amplitude 5', amp_at(u, fs, 9000), 5.0, 1e-6)
close('Ex 3.1 step 2: line at 11000 Hz has amplitude 5', amp_at(u, fs, 11000), 5.0, 1e-6)
A, f = lines(u, fs)
check('Ex 3.1: only the lines at 9 and 11 kHz (none at f_c)', set(f[A > 1e-6].astype(int)) == {9000, 11000})
close('Ex 3.1 step 3: impulse weight 5/2', 5 / 2, 2.5)
close('Ex 3.1 check: u(0) = 4(2.5)', 4 * 2.5, float(u[0]))
close('Ex 3.1 check: B_T = 11-9 kHz = 2W', 11 - 9, 2 * 1.0)
close('DSB-SC power: P_m = 2^2/2', tavg((2 * np.cos(2 * np.pi * 1000 * t)) ** 2), 2.0, 1e-9)
close('DSB-SC power: P_u of Ex 3.1 = 25 W', tavg(u ** 2), 25.0, 1e-6)
close('DSB-SC power: (25/2)(2) = 25', 25 / 2 * 2, 25.0)
close('doubling A_c: 10log10(4) dB', 10 * np.log10(4), 6.02, 5e-3)
zero('coherent demod: product identity with phase phi',
     Ac * m * sp.cos(th) * sp.cos(th + ph) - (Ac / 2 * m * sp.cos(ph) + Ac / 2 * m * sp.cos(2 * th + ph)))
close('phase error 60 deg: cos = 0.5', np.cos(np.radians(60)), 0.5, 1e-12)
close('phase error 60 deg: cos^2 = 0.25 is 6.02 dB down', -10 * np.log10(np.cos(np.radians(60)) ** 2), 6.02, 5e-3)
close('sync: Delta f = 2 Hz gives period 0.5 s', 1 / 2, 0.5)
tt = np.linspace(0, 1, 100001)[:-1]
zc = np.sum(np.diff(np.sign(np.cos(2 * np.pi * 2 * tt))) != 0)
check('sync: cos(2 pi 2 t) has 4 zeros a second', zc == 4)

# ---------------- 3.3 conventional AM ----------------
for aa in (0.8, 1.4):
    mn = np.cos(2 * np.pi * 3 * tt)         # any normalised message reaching -1
    neg = np.min(1 + aa * mn)
    check(f'AM figure a={aa}: 1+a m_n {"stays >= 0" if aa <= 1 else "goes negative"}',
          (neg >= 0) if aa <= 1 else (neg < 0))
close('AM envelope extremes: 10(1.5) = 15 V', 10 * (1 + 0.5), 15.0)
close('AM envelope extremes: 10(0.5) = 5 V', 10 * (1 - 0.5), 5.0)
close('AM carrier impulse weight 8/2', 8 / 2, 4.0)
an = sp.symbols('a', positive=True); mn_ = sp.symbols('m_n', real=True); P = sp.symbols('P', positive=True)
check('AM power: [1+a m_n]^2 expands to 1+2a m_n+a^2 m_n^2',
      sp.expand((1 + an * mn_) ** 2) == 1 + 2 * an * mn_ + an ** 2 * mn_ ** 2)
aa = 0.6; ut = (1 + aa * np.cos(2 * np.pi * 1000 * t)) * np.cos(2 * np.pi * 20000 * t)
close('one-tone AM: P_u = 1/2 + a^2/4 (A_c=1, a=0.6)', tavg(ut ** 2), 0.5 + aa ** 2 / 4, 1e-6)
close('AM power example: 100/2 + 100(1)(0.5)/2 = 75 W', 100 / 2 + 100 * 1 * 0.5 / 2, 75.0)
u10 = 10 * (1 + np.cos(2 * np.pi * 1000 * t)) * np.cos(2 * np.pi * 20000 * t)
close('AM power example numerically: 75 W', tavg(u10 ** 2), 75.0, 1e-6)
eta = an ** 2 * P / (1 + an ** 2 * P)
check('efficiency step 1: A_c^2/2 cancels',
      sp.simplify((Ac ** 2 * an ** 2 * P / 2) / (Ac ** 2 / 2 + Ac ** 2 * an ** 2 * P / 2) - eta) == 0)
check('efficiency step 2: P=1/2 gives a^2/(2+a^2)', sp.simplify(eta.subs(P, sp.Rational(1, 2)) - an ** 2 / (2 + an ** 2)) == 0)
check('efficiency at a=1 is 1/3', (an ** 2 / (2 + an ** 2)).subs(an, 1) == sp.Rational(1, 3))
close('efficiency at a=0.5: 0.25/2.25', 0.25 / 2.25, 0.111, 5e-4)
close('efficiency at a=0.5 is about one ninth', 0.25 / 2.25, 1 / 9, 1e-12)
check('index: A_max - A_min = 2 A_c a', sp.expand(Ac * (1 + an) - Ac * (1 - an)) == 2 * Ac * an)
check('index: A_max + A_min = 2 A_c', sp.expand(Ac * (1 + an) + Ac * (1 - an)) == 2 * Ac)
close('index example: (12-4)/(12+4)', (12 - 4) / (12 + 4), 0.5)
close('index example: A_c = (12+4)/2', (12 + 4) / 2, 8.0)
ue = (3 * np.cos(2 * np.pi * 19000 * t) + 20 * np.cos(2 * np.pi * 20000 * t)
      + 3 * np.cos(2 * np.pi * 21000 * t))
ur = 20 * (1 + 0.3 * np.cos(2 * np.pi * 1000 * t)) * np.cos(2 * np.pi * 20000 * t)
close('Ex 3.2 steps 1-2: the three cosines equal 20[1+0.3cos]cos', float(np.max(np.abs(ue - ur))), 0.0, 1e-9)
zero('Ex 3.2 step 1: cos x + cos y = 2cos((y-x)/2)cos((y+x)/2)',
     sp.cos(x) + sp.cos(y) - 2 * sp.cos((y - x) / 2) * sp.cos((y + x) / 2))
close('Ex 3.2: a = 6/20', 6 / 20, 0.3)
close('Ex 3.2: B_T = 21-19 kHz', 21 - 19, 2.0)
close('Ex 3.2 step 3: P_c = 20^2/2', 20 ** 2 / 2, 200.0)
close('Ex 3.2 step 4: P_s = 2(3^2/2)', 2 * 3 ** 2 / 2, 9.0)
close('Ex 3.2 step 4: P_s/P_c', 9 / 200, 0.045)
close('Ex 3.2 check: a^2 P_mn = 0.09(0.5)', 0.3 ** 2 * 0.5, 0.045, 1e-12)
close('Ex 3.2 numerically: total power 209 W', tavg(ue ** 2), 209.0, 1e-6)
close('Ex 3.2 figure: carrier line weight 20/2', 20 / 2, 10.0)
close('Ex 3.2 figure: side line weight 3/2', 3 / 2, 1.5)

# ---------------- 3.4 SSB ----------------
rng = np.random.default_rng(1)
mr = rng.standard_normal(1024)
M = np.fft.fft(mr)
check('SSB step 1: M(-f) = M*(f) for a real message',
      np.allclose(M[-np.arange(1024) % 1024], np.conj(M)))
close('SSB speech: B_T = W = 3.4 kHz, half of 6.8', 2 * 3.4, 6.8, 1e-12)
check('SSB step 2: j(-j) = 1', sp.I * (-sp.I) == 1)
zero('SSB step 5: Re{(m + j mh)(cos+j sin)} = m cos - mh sin',
     sp.re(sp.expand((m + sp.I * mh) * (sp.cos(th) + sp.I * sp.sin(th)))) - (m * sp.cos(th) - mh * sp.sin(th)))
fm = 2000; mt = np.cos(2 * np.pi * fm * t)
def hilb(sig):
    # Hilbert transform by -j sgn(f) on the FFT
    S = np.fft.fft(sig); fr = np.fft.fftfreq(len(sig), 1 / fs)
    return np.real(np.fft.ifft(-1j * np.sign(fr) * S))
mht = hilb(mt)
close('Ex 3.3 step 1: Hilbert of cos is sin', float(np.max(np.abs(mht - np.sin(2 * np.pi * fm * t)))), 0.0, 1e-9)
usb = 3 * mt * np.cos(2 * np.pi * 1e4 * t) - 3 * mht * np.sin(2 * np.pi * 1e4 * t)
lsb = 3 * mt * np.cos(2 * np.pi * 1e4 * t) + 3 * mht * np.sin(2 * np.pi * 1e4 * t)
close('Ex 3.3 step 2: USB = 3cos(2 pi 12000 t)', float(np.max(np.abs(usb - 3 * np.cos(2 * np.pi * 12000 * t)))), 0.0, 1e-9)
close('Ex 3.3 step 3: LSB = 3cos(2 pi 8000 t)', float(np.max(np.abs(lsb - 3 * np.cos(2 * np.pi * 8000 * t)))), 0.0, 1e-9)
close('Ex 3.3 check: power 3^2/2', tavg(usb ** 2), 4.5, 1e-9)
close('Ex 3.3 check: A_c^2 P_m = 9(0.5)', 9 * 0.5, 4.5)
# a multitone message: m and its Hilbert transform carry the same power, and SSB power is A_c^2 P_m
mm = np.cos(2 * np.pi * 300 * t) + 0.5 * np.cos(2 * np.pi * 700 * t + 0.4) + 0.3 * np.cos(2 * np.pi * 1100 * t)
mmh = hilb(mm)
close('SSB: m-hat has the power of m', tavg(mmh ** 2), tavg(mm ** 2), 1e-9)
us = 2 * mm * np.cos(2 * np.pi * 2e4 * t) - 2 * mmh * np.sin(2 * np.pi * 2e4 * t)
close('SSB: power A_c^2 P_m for a multitone message', tavg(us ** 2), 4 * tavg(mm ** 2), 1e-6)
zero('SSB demod step 1: product identity',
     (Ac * m * sp.cos(th) - Ac * mh * sp.sin(th)) * sp.cos(th + ph)
     - (Ac / 2 * m * (sp.cos(ph) + sp.cos(2 * th + ph)) + Ac / 2 * mh * (sp.sin(ph) - sp.sin(2 * th + ph))))
# phase error output m cos(phi) + m-hat sin(phi) delays every harmonic of 200 Hz by phi
phi = np.radians(30)
h3 = sum(np.cos(2 * np.pi * 200 * k * t) for k in (1, 2, 3))
yph = h3 * np.cos(phi) + hilb(h3) * np.sin(phi)
close('SSB phase error: each harmonic delayed by the same angle',
      float(np.max(np.abs(yph - sum(np.cos(2 * np.pi * 200 * k * t - phi) for k in (1, 2, 3))))), 0.0, 1e-9)
fk, df, fc = 1000, 50, 20000
mix = np.cos(2 * np.pi * (fc + fk) * t) * np.cos(2 * np.pi * (fc - df) * t)
A, f = lines(mix, fs)
check('SSB freq error: lines at f_k+df and 2f_c+f_k-df only',
      set(f[A > 1e-6].astype(int)) == {fk + df, 2 * fc + fk - df})
close('SSB freq error example: 1000+50 Hz', 1000 + 50, 1050.0)
close('SSB phase 90 deg: cos=0, sin=1', np.cos(np.pi / 2) + (1 - np.sin(np.pi / 2)), 0.0, 1e-12)

# ---------------- 3.5 VSB ----------------
close('VSB video: 4.2 + 0.75 MHz', 4.2 + 0.75, 4.95, 1e-12)
def Hv(fr, fcv=20.0, fa=1.5):
    # VSB filter: 1/2 + 1/2 sin(pi (|f|-f_c)/(2 f_a)) over the vestige, 1 above, 0 below
    d = np.abs(fr) - fcv
    return np.where(d >= fa, 1.0, np.where(d <= -fa, 0.0, 0.5 + 0.5 * np.sin(np.pi * d / (2 * fa))))
fb = np.linspace(-5, 5, 2001)
close('VSB condition: H(f-f_c)+H(f+f_c) flat over |f|<=W',
      float(np.ptp(Hv(fb - 20) + Hv(fb + 20))), 0.0, 1e-12)
close('VSB: H(f_c) = 1/2', float(Hv(np.array([20.0]))[0]), 0.5, 1e-12)
close('VSB example: M(f-2f_c) starts at 2(20)-5 = 35 kHz', 2 * 20 - 5, 35.0)
close('VSB example: and ends at 2(20)+5 = 45 kHz', 2 * 20 + 5, 45.0)
close('VSB example: H(-f_c)+H(f_c) = 0.6', 0.3 + 0.3, 0.6, 1e-12)
fkk = (200, 400, 700)
check('Ex 3.4 step 2: lower lines 4.8, 4.6, 4.3 kHz', [5000 - k for k in fkk] == [4800, 4600, 4300])
check('Ex 3.4 step 2: upper lines 5.2, 5.4, 5.7 kHz', [5000 + k for k in fkk] == [5200, 5400, 5700])
kept = [fl for fl in [5000 - k for k in fkk] + [5000 + k for k in fkk] if fl >= 4700]
check('Ex 3.4 step 3: 4 lines pass |f| >= 4.7 kHz', sorted(kept) == [4800, 5200, 5400, 5700])
uv = sum(0.5 * np.cos(2 * np.pi * fl * t) for fl in kept)
yv = uv * 4 * np.cos(2 * np.pi * 5000 * t)
Yv = np.fft.rfft(yv) / len(yv); Yv[int(3000):] = 0           # lowpass below 3 kHz
yl = np.fft.irfft(Yv * len(yv), n=len(yv))
for fq, want in ((200, 2.0), (400, 1.0), (700, 1.0)):
    close(f'Ex 3.4 step 5: tone {fq} Hz comes out at amplitude {want}', amp_at(yl, fs, fq), want, 1e-9)
close('Ex 3.4 figure: product line weight 1/4', 0.5 / 2, 0.25)

# ---------------- 3.6 modulators ----------------
zero('power law step 2: expand the square',
     a1 * (m + Ac * sp.cos(th)) + a2 * (m + Ac * sp.cos(th)) ** 2
     - (a1 * m + a1 * Ac * sp.cos(th) + a2 * m ** 2 + 2 * a2 * Ac * m * sp.cos(th) + a2 * Ac ** 2 * sp.cos(th) ** 2))
zero('power law step 3: group the terms at f_c',
     a1 * Ac * sp.cos(th) + 2 * a2 * Ac * m * sp.cos(th) - Ac * a1 * (1 + 2 * a2 / a1 * m) * sp.cos(th))
close('power law example: a = 2(0.1)(2)/1', 2 * 0.1 * 2 / 1, 0.4, 1e-12)
Wn = 1.0
check('power law: f_c - W > 2W is f_c > 3W', all(((fcv - Wn > 2 * Wn) == (fcv > 3 * Wn)) for fcv in (2.5, 3.5, 5.0)))
k = sp.symbols('k', positive=True, integer=True); T_ = sp.symbols('T', positive=True); tt_ = sp.symbols('t', real=True)
ak = 2 / T_ * sp.integrate(sp.cos(2 * sp.pi * k * tt_ / T_), (tt_, -T_ / 4, T_ / 4))
check('switching step 2: a_k = (2/(pi k)) sin(pi k/2)', sp.simplify(ak - 2 / (sp.pi * k) * sp.sin(sp.pi * k / 2)) == 0)
check('switching step 2: a_0 = 1/2', sp.integrate(1, (tt_, -T_ / 4, T_ / 4)) / T_ == sp.Rational(1, 2))
# numerical series of the switching function
Ns = 400000; ts = np.arange(Ns) / Ns                  # one period, T = 1
s = (np.cos(2 * np.pi * ts) > 0).astype(float)
for kk in range(1, 8):
    got = 2 * np.mean(s * np.cos(2 * np.pi * kk * ts))
    want = 2 / (np.pi * kk) * np.sin(np.pi * kk / 2)
    close(f'switching a_{kk} numerically', got, want, 1e-4)
close('switching a_0 numerically', float(np.mean(s)), 0.5, 1e-4)
zero('switching step 4: the f_c terms give (A_c/2)[1 + 4m/(pi A_c)]cos',
     sp.Rational(1, 2) * Ac * sp.cos(th) + 2 / sp.pi * m * sp.cos(th) - Ac / 2 * (1 + 4 / (sp.pi * Ac) * m) * sp.cos(th))
close('switching example: a = 4/(4 pi)', 4 / (4 * np.pi), 0.32, 5e-3)
zero('balanced: A_c[1+m] - A_c[1-m] = 2A_c m',
     Ac * (1 + m) * sp.cos(th) - Ac * (1 - m) * sp.cos(th) - 2 * Ac * m * sp.cos(th))
close('balanced mismatch: 10 - 9.6 carrier', 10 - 9.6, 0.4, 1e-12)
close('balanced mismatch: 10 + 9.6 message', 10 + 9.6, 19.6, 1e-12)
c = 2 * s - 1
close('ring: mean of c(t) = 2(1/2) - 1', float(np.mean(c)), 0.0, 1e-4)
for n in range(1, 5):
    got = 2 * np.mean(c * np.cos(2 * np.pi * (2 * n - 1) * ts))
    close(f'ring: harmonic {2*n-1} of c(t) is (4/pi)(-1)^(n-1)/(2n-1)', got, 4 / np.pi * (-1) ** (n - 1) / (2 * n - 1), 1e-4)
close('ring example: copy at 3f_c is 1/3 of the one at f_c', (4 / np.pi / 3) / (4 / np.pi), 1 / 3, 1e-12)
close('RC figures: 1/f_c for 40 kHz in ms', 1 / 40, 0.025, 1e-12)
close('RC figures: 1/W for 0.5 kHz in ms', 1 / 0.5, 2.0, 1e-12)
close('Ex 3.5 step 1: 1/800 kHz in us', 1e6 / 800e3, 1.25, 1e-12)
close('Ex 3.5 step 1: 1/4 kHz in us', 1e6 / 4e3, 250.0, 1e-9)
close('Ex 3.5 step 2: 10 x 1.25', 10 * 1.25, 12.5, 1e-12)
close('Ex 3.5 step 2: 250/10', 250 / 10, 25.0, 1e-12)
close('Ex 3.5 step 3: sqrt(12.5 x 25)', np.sqrt(12.5 * 25), 17.7, 0.05)
check('Ex 3.5 step 3: 20 us lies in the window', 12.5 <= 20 <= 25)
close('Ex 3.5 step 4: R = 20e-6/10e-9', 20e-6 / 10e-9, 2000.0, 1e-6)
close('Ex 3.5 check: 20/1.25', 20 / 1.25, 16.0, 1e-12)
close('Ex 3.5 check: 250/20', 250 / 20, 12.5, 1e-12)
close('Ex 3.5 error: halfway (1.25+250)/2 is about 126 us', (1.25 + 250) / 2, 126.0, 0.5)
close('Ex 3.5 error: limits differ by 200', 250 / 1.25, 200.0, 1e-9)
close('gallery: 1/455 kHz = 2.2 us', 1e6 / 455e3, 2.2, 0.01)
close('gallery: 4.7 kOhm x 10 nF = 47 us', 4.7e3 * 10e-9 * 1e6, 47.0, 1e-9)

# ---------------- 3.7 multiplexing ----------------
close('FDM: Delta f = 2(3)+1', 2 * 3 + 1, 7.0)
close('FDM: B = 8(7)', 8 * 7, 56.0)
close('FDM SSB: 8(3+1)', 8 * (3 + 1), 32.0)
close('QCM: two 5 kHz messages share 2W = 10 kHz', 2 * 5, 10.0)
close('QCM: two separate DSB-SC waves need 2(2W) = 20 kHz', 2 * 2 * 5, 20.0)
zero('QCM step 1: product identity',
     (Ac * m1 * sp.cos(th) + Ac * m2 * sp.sin(th)) * sp.cos(th + ph)
     - (Ac / 2 * m1 * (sp.cos(ph) + sp.cos(2 * th + ph)) + Ac / 2 * m2 * (sp.sin(2 * th + ph) - sp.sin(ph))))
close('QCM: 10log10(tan^2 10 deg)', 10 * np.log10(np.tan(np.radians(10)) ** 2), -15.1, 0.05)
close('QCM: tan 10 deg = 0.176', np.tan(np.radians(10)), 0.176, 5e-4)
p15 = np.radians(15)
close('Ex 3.6: cos 15 = 0.966', np.cos(p15), 0.966, 5e-4)
close('Ex 3.6: sin 15 = 0.259', np.sin(p15), 0.259, 5e-4)
close('Ex 3.6: 3cos15', 3 * np.cos(p15), 2.90, 5e-3)
close('Ex 3.6: 2sin15', 2 * np.sin(p15), 0.52, 5e-3)
close('Ex 3.6: ratio 0.52/2.90', 2 * np.sin(p15) / (3 * np.cos(p15)), 0.179, 5e-4)
close('Ex 3.6: 20log10 of the ratio', 20 * np.log10(2 * np.sin(p15) / (3 * np.cos(p15))), -15.0, 0.05)
close('Ex 3.6 check: (2/3)tan15', 2 / 3 * np.tan(p15), 0.179, 5e-4)
close('Ex 3.6 check: tan15 = 0.268', np.tan(p15), 0.268, 5e-4)
uq = 2 * 3 * np.cos(2 * np.pi * 1000 * t) * np.cos(2 * np.pi * 2e4 * t) + 2 * 2 * np.cos(2 * np.pi * 3000 * t) * np.sin(2 * np.pi * 2e4 * t)
vq = uq * np.cos(2 * np.pi * 2e4 * t + p15)
Vq = np.fft.rfft(vq); Vq[10000:] = 0; yq = np.fft.irfft(Vq, n=len(vq))
close('Ex 3.6 numerically: 1 kHz amplitude', amp_at(yq, fs, 1000), 3 * np.cos(p15), 1e-9)
close('Ex 3.6 numerically: 3 kHz amplitude', amp_at(yq, fs, 3000), 2 * np.sin(p15), 1e-9)

# ---------------- 3.8 superheterodyne ----------------
close('superhet example: 1000+455', 1000 + 455, 1455.0)
close('image example: 700+910', 700 + 2 * 455, 1610.0)
close('image example: 1610 - 1155 = 455 (the image reaches the IF)', 1610 - (700 + 455), 455.0)
close('image figure: 1000 + 910', 1000 + 910, 1910.0)
close('Ex 3.7 step 1: 1200+455', 1200 + 455, 1655.0)
close('Ex 3.7 step 2: 1655+455', 1655 + 455, 2110.0)
check('Ex 3.7 check: both stations 455 kHz from the LO', abs(1200 - 1655) == 455 and abs(2110 - 1655) == 455)
close('Ex 3.7 step 3: 2(455)', 2 * 455, 910.0)
close('Ex 3.7 step 4: 540+455', 540 + 455, 995.0)
close('Ex 3.7 step 4: 1600+455', 1600 + 455, 2055.0)
close('Ex 3.7 step 4: 2055/995', 2055 / 995, 2.07, 5e-3)
close('Ex 3.7 step 5: 540-455', 540 - 455, 85.0)
close('Ex 3.7 step 5: 1600-455', 1600 - 455, 1145.0)
close('Ex 3.7 step 5: 1145/85', 1145 / 85, 13.5, 0.05)
close('gallery FM: 98.1+10.7', 98.1 + 10.7, 108.8, 1e-9)
close('gallery FM: 98.1+21.4', 98.1 + 21.4, 119.5, 1e-9)
zero('mixer step 1: product identity',
     sp.cos(x) * sp.cos(y) - (sp.cos(y - x) + sp.cos(y + x)) / 2)

# ---------------- 3.9 summary ----------------
close('summary: SSB B_T = W = 5 kHz, half of DSB 2W', 2 * 5 / 2, 5.0)

# ---------------- quick checks ----------------
close('quick check 1: DSB-SC 2W kHz', 2 * 8, 16.0)
close('quick check 2: eta at a = 0.8', 0.64 / 2.64, 0.24, 5e-3)
close('quick check 3: a from 2 V and 18 V', (18 - 2) / (18 + 2), 0.8)
close('quick check 4: USB tone with carrier 100 Hz low, Hz', 2000 + 100, 2100.0)
close('quick check 6: image 1500 + 2(455) kHz', 1500 + 2 * 455, 2410.0)

print(f'{passed} passed, {failed} failed')
