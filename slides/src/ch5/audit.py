"""Numerical audit of the Chapter 5 deck: every number on a slide, recomputed.

Run from the repository root: .venv/bin/python slides/src/ch5/audit.py
It first runs verify/notes_c5.py (the derivations of the notes), then checks
each slide value against a fresh computation. Prints PASS/FAIL and a count.
"""
import math, subprocess, sys
import numpy as np
from scipy import integrate, optimize
import sympy as sp

N = [0, 0]                                     # passes, fails


def chk(name, ok):
    """Record one check."""
    N[0 if ok else 1] += 1
    print(('PASS ' if ok else 'FAIL ') + name)


def near(name, got, shown, tol):
    """The slide shows `shown`; the computation gives `got`; they agree to tol."""
    chk(f'{name}: computed {got:.6g}, slide {shown}', abs(got - shown) <= tol)


dB = lambda x: 10 * math.log10(x)               # ratio to decibels
r = lambda d: 10 ** (d / 10)                    # decibels to ratio
k, T0 = 1.38e-23, 290.0                         # Boltzmann, standard temperature

# ---- the notes' own derivation checks ---------------------------------
out = subprocess.run([sys.executable, 'verify/notes_c5.py'], capture_output=True, text=True).stdout
chk(f"verify/notes_c5.py: {out.count('PASS')} PASS, {out.count('FAIL')} FAIL", out.count('FAIL') == 0 and out.count('PASS') > 0)

# ---- the site scene checks of Module 5 (verify/scenes_m5.py through verify_scenes.py) ----
vs = subprocess.run([sys.executable, 'verify/verify_scenes.py'], capture_output=True, text=True).stdout.splitlines()
m5 = [l for l in vs if ' m5-' in l]
chk(f"verify_scenes.py, Module 5 lines: {sum(l.startswith('PASS') for l in m5)} PASS, {sum(l.startswith('FAIL') for l in m5)} FAIL", m5 and not any(l.startswith('FAIL') for l in m5))

# ---- conventions and decibels slide -----------------------------------
near('kT0 W/Hz', k * T0 / 1e-21, 4.00, 0.005)
near('200 W in dBW', dB(200), 23.0, 0.05)
near('P_R after 100 dB, dBW', dB(200) - 100, -77.0, 0.05)
near('ratio 2 in dB', dB(2), 3.0, 0.05); near('ratio 4 in dB', dB(4), 6.0, 0.05)

# ---- 5.1 ---------------------------------------------------------------
N0, W, PT = 2e-14, 4e3, 200.0                   # Example 5.1
PR = PT * 1e-10; near('Ex5.1 P_R', PR, 2e-8, 1e-12)
near('Ex5.1 N0W', N0 * W, 8e-11, 1e-15)
near('Ex5.1 (S/N)_b', PR / (N0 * W), 250, 1e-9); near('Ex5.1 dB', dB(250), 24.0, 0.05)
near('Ex5.1 P_T for 30 dB', 1e3 * N0 * W * 1e10, 800, 1e-6)
near('Ex5.1 P_T dBW', 30 + dB(8e-11) + 100, 29.0, 0.05)
near('Ex5.1 one-sided error P_T', 1e3 * N0 / 2 * W * 1e10, 400, 1e-6)
near('baseband example: noise integral of N0/2 over |f|<W equals N0W (W=4kHz)', integrate.quad(lambda f: N0 / 2, -W, W)[0], N0 * W, 1e-20)
near('phase loss 25 deg', dB(math.cos(math.radians(25)) ** 2), -0.85, 0.005)
near('phase loss 45 deg', dB(0.5), -3.01, 0.005)
near('phase loss 60 deg', dB(0.25), -6.02, 0.005)
near('phase loss 10 deg', dB(math.cos(math.radians(10)) ** 2), -0.13, 0.005)
# Example 5.2
tau = sp.symbols('tau', real=True); f = sp.symbols('f', real=True)
Pm = 4.0; near('Ex5.2 S_M peak 4/4000', 4 / 4000, 1e-3, 1e-12)
Pn = 2 * 2.5e-7 * 8e3; near('Ex5.2 P_n', Pn, 4e-3, 1e-12)
near('Ex5.2 P_no', Pn / 4, 1e-3, 1e-12); near('Ex5.2 P_o', Pm / 4, 1, 1e-12)
near('Ex5.2 SNR dB', dB((Pm / 4) / (Pn / 4)), 30.0, 0.01)
near('Ex5.2 check P_R/(N0W)', (Pm / 2) / (5e-7 * 4000), 1000, 1e-9)
near('Ex5.2 output noise N0/4', 5e-7 / 4, 1.25e-7, 1e-15)
near('Ex5.2 one-band error dB', dB(1 / 0.5e-3), 33.0, 0.05)
# area of the triangle message spectrum equals R_M(0)
near('Ex5.2 triangle area', integrate.quad(lambda x: 1e-3 * max(0, 1 - abs(x) / 4000), -4000, 4000)[0], 4.0, 1e-6)
# extra: DSB-SC with phase error
N0x = 1e-13; Wx = 5e3; PRx = 5e-7
near('X5.1a P_n', N0x * 2 * Wx, 1e-9, 1e-18)
near('X5.1a (S/N)_i', PRx / (N0x * 2 * Wx), 500, 1e-9); near('X5.1a (S/N)_i dB', dB(500), 27.0, 0.05)
near('X5.1a (S/N)_o dB', dB(PRx / (N0x * Wx)), 30.0, 0.01)
near('X5.1a 30 deg', dB(1000 * math.cos(math.radians(30)) ** 2), 28.75, 0.005)
near('X5.1a loss', dB(0.75), -1.25, 0.005)
# extra: wide baseband filter
near('X5.1b (S/N)_b dB', dB(1.2e-13 / (4e-21 * 3e3)), 40.0, 0.01)
near('X5.1b 10 kHz', 1.2e-13 / (4e-21 * 1e4), 3000, 1e-6); near('X5.1b dB', dB(3000), 34.8, 0.05)
near('X5.1b loss', dB(0.3), -5.2, 0.05)
near('X5.1b noise power 10 kHz', 4e-21 * 1e4, 4e-17, 1e-24)

# ---- 5.2 ---------------------------------------------------------------
near('AM tone a=1 sideband share', 0.5 / 1.5, 1 / 3, 1e-12)
near('speech eta a=0.9', 0.081 / 1.081, 0.075, 0.0005); near('speech eta dB', dB(0.081 / 1.081), -11.3, 0.05)
near('high-SNR envelope example', 40 + dB(0.1), 30, 1e-9)
# Example 5.3
W3 = 5e3; PM = 8.0
near('Ex5.3 S_M peak', 8 / 5000, 1.6e-3, 1e-12)
near('Ex5.3 (S/N)_b per P_R', 1 / (2e-12 * W3), 1e8, 1e-3)
near('Ex5.3 (S/N)_b per P_T', 1e-6 / (2e-12 * W3), 100, 1e-9)
near('Ex5.3 DSB P_T', 1e4 / 100, 100, 1e-9)
eta3 = 0.64 * 0.5 / (1 + 0.64 * 0.5)
near('Ex5.3 P_mn', PM / 16, 0.5, 0); near('Ex5.3 eta', eta3, 0.242, 0.0005)
near('Ex5.3 AM P_T', 100 / eta3, 412.5, 1e-6); near('Ex5.3 dB more', dB(1 / eta3), 6.2, 0.05)
near('Ex5.3 error eta', 0.64 * 8 / (1 + 0.64 * 8), 0.837, 0.0005); near('Ex5.3 error P_T', 100 / (5.12 / 6.12), 119.5, 0.05)
# extra: envelope detector above threshold
eta = 0.25 * 0.5 / 1.125; near('X5.2a eta', eta, 0.111, 0.0005); near('X5.2a eta dB', dB(eta), -9.5, 0.05)
Sb = 1e-9 / (1e-15 * 5e3); near('X5.2a (S/N)_b', Sb, 200, 1e-9); near('X5.2a dB', dB(Sb), 23.0, 0.05)
near('X5.2a (S/N)_o', eta * Sb, 22.2, 0.05); near('X5.2a (S/N)_o dB', dB(eta * Sb), 13.5, 0.05)
Ac = math.sqrt(2e-9 / 1.125); near('X5.2a A_c', Ac, 4.22e-5, 5e-8); near('X5.2a A_c(1-a)', Ac / 2, 2.11e-5, 5e-8)
sg = math.sqrt(2 * 1e-15 * 5e3); near('X5.2a sigma', sg, 3.16e-6, 5e-9)
near('X5.2a ratio', Ac / 2 / sg, 6.7, 0.05); near('X5.2a ratio dB', 20 * math.log10(Ac / 2 / sg), 16.5, 0.05)
# extra: speech by SSB and AM
near('X5.2b N0W', 2e-13 * 4e3, 8e-10, 1e-20); near('X5.2b SSB P_T', 1e3 * 8e-10 * 1e8, 80, 1e-9)
e2 = 0.081 / 1.081; near('X5.2b eta', e2, 0.0749, 0.00005); near('X5.2b AM P_T', 80 / e2, 1068, 0.5)
near('X5.2b ratio dB', dB(1 / e2), 11.3, 0.05); near('X5.2b error P_T', 80 / (0.09 / 1.09), 969, 0.5)

# ---- 5.3 ---------------------------------------------------------------
near('FM 15 kHz vs 1.5 kHz noise dB', dB((15 / 1.5) ** 2), 20, 1e-9)
near('FM noise area W=3', integrate.quad(lambda x: x * x, -3, 3)[0], 18.0, 1e-9)
near('tone FM gain beta=5', 3 * 25 * 0.5, 37.5, 0); near('tone FM gain dB', dB(37.5), 15.7, 0.05)
near('Omega for beta 5', 2 * 6, 12, 0); near('PM-only error dB', dB(3), 4.8, 0.05)
# Example 5.4
near('Ex5.4 B_c kHz', 2 * 5 * 10, 100, 0); near('Ex5.4 gain dB', dB(24), 13.8, 0.05)
Sb4 = 1e5 / 24; near('Ex5.4 (S/N)_b', Sb4, 4167, 0.5); near('Ex5.4 (S/N)_b dB', dB(Sb4), 36.2, 0.05)
PR4 = Sb4 * 2e-10; near('Ex5.4 P_R', PR4, 8.33e-7, 5e-10); near('Ex5.4 P_T', PR4 * 1e7, 8.33, 0.005)
near('Ex5.4 PM P_T', 1e5 / 8 * 2e-10 * 1e7, 25, 1e-9); near('Ex5.4 PM gain dB', dB(8), 9.0, 0.05)
near('Ex5.4 strong carrier', PR4 / (2e-14 * 1e5), 417, 0.5)
# extra: FM music
near('X5.3a B_c', 2 * 6 * 15, 180, 0)
Sb = 1.2e-12 / (8e-21 * 1.5e4); near('X5.3a (S/N)_b', Sb, 1e4, 1e-6)
near('X5.3a (S/N)_o dB', dB(7.5 * Sb), 48.75, 0.005); near('X5.3a gain dB', dB(7.5), 8.75, 0.005)
near('X5.3a carrier/noise', 1.2e-12 / (8e-21 * 1.8e5), 833, 0.5); near('X5.3a dB', dB(1.2e-12 / (8e-21 * 1.8e5)), 29.2, 0.05)
near('X5.3a tone error dB', dB(37.5) - dB(7.5), 7.0, 0.05)
# extra: FM output noise from its spectrum, by integration
Pno = integrate.quad(lambda x: 2e-15 / 1e-6 * x * x, -5e3, 5e3)[0]
near('X5.3b P_no Hz^2', Pno, 166.7, 0.05); near('X5.3b P_so', (1e4) ** 2 * 0.5, 5e7, 0)
near('X5.3b SNR', 5e7 / Pno, 3.0e5, 100); near('X5.3b dB', dB(5e7 / Pno), 54.8, 0.05)
near('X5.3b formula', 3 * 4 * 0.5 * (0.5e-6 / (2e-15 * 5e3)), 3e5, 1e-6)

# ---- 5.4 ---------------------------------------------------------------
near('threshold beta 6 dB', dB(140), 21.5, 0.05)
near('carrier/noise at threshold', 20 * 7 * 1 / (2 * 7), 10, 0)
near('at-threshold beta 4', 60 * 16 * 5 * 0.5, 2400, 0); near('dB', dB(2400), 33.8, 0.05)
# Example 5.5
near('Ex5.5 beta', 70 / (2 * 5) - 1, 6, 0); near('Ex5.5 gain', 3 * 36 * 0.25, 27, 0); near('Ex5.5 gain dB', dB(27), 14.3, 0.05)
near('Ex5.5 (S/N)_b', 1e4 / 27, 370.4, 0.05); near('Ex5.5 dB', dB(1e4 / 27), 25.7, 0.05)
near('Ex5.5 margin', dB(1e4 / 27) - dB(140), 4.2, 0.05)
near('Ex5.5 P_T', 1e4 / 27 * 5e-7 * 1e5, 18.5, 0.05)
b = optimize.brentq(lambda x: 15 * x ** 3 + 15 * x ** 2 - 1e4, 1, 20)
near('Ex5.5 cubic root', b, 8.415, 0.0005); near('Ex5.5 P_T at threshold', 20 * (b + 1) * 5e-7 * 1e5, 9.4, 0.05)
near('Ex5.5 B_c', 2 * (b + 1) * 5, 94, 0.5); near('Ex5.5 (S/N)_b th', 20 * (b + 1), 188.3, 0.05)
near('Ex5.5 gain th', 3 * b * b * 0.25, 53.1, 0.05)
near('Ex5.5 error (S/N)_b for 30 dB', 1e3 / 27, 37, 0.5)
# pre-emphasis
near('f0 75 us', 1 / (2 * math.pi * 75e-6), 2122, 0.5); near('f0 50 us', 1 / (2 * math.pi * 50e-6), 3183, 0.5)
red = lambda x: x ** 3 / (3 * (x - math.atan(x)))
near('reduction 75us, W=15k', red(2 * math.pi * 75e-6 * 15e3), 20.88, 0.005); near('dB', dB(red(2 * math.pi * 75e-6 * 15e3)), 13.2, 0.05)
near('W/f0 75us', 2 * math.pi * 75e-6 * 15e3, 7.07, 0.005)
# Example 5.6, reduction by numerical integration of the two noise integrals
x = 2 * math.pi * 50e-6 * 15e3; f0 = 1 / (2 * math.pi * 50e-6)
near('Ex5.6 W/f0', x, 4.712, 0.0005); near('Ex5.6 atan', math.atan(4.7124), 1.3617, 0.00005)
num = integrate.quad(lambda f: f * f, -15e3, 15e3)[0]; den = integrate.quad(lambda f: f * f / (1 + (f / f0) ** 2), -15e3, 15e3)[0]
near('Ex5.6 reduction (integrals)', num / den, 10.41, 0.005); near('Ex5.6 dB', dB(num / den), 10.2, 0.05)
near('Ex5.6 4.7124^3', 4.7124 ** 3, 104.6, 0.05); near('Ex5.6 bracket', 4.7124 - math.atan(4.7124), 3.351, 0.0005)
near('Ex5.6 (S/N)_o', 25 + dB(24) + dB(red(x)), 49.0, 0.05)
near('Ex5.6 W^3/3', 15e3 ** 3 / 3, 1.125e12, 1e6); near('Ex5.6 f0^3', f0 ** 3, 3.225e10, 5e6)
near('Ex5.6 error gain', red(0.75), 1.32, 0.005); near('Ex5.6 error dB', dB(red(0.75)), 1.2, 0.05)
near('Ex5.6 stages', 25 + dB(24), 38.8, 0.05)
# extras
x = 2 * math.pi * 75e-6 * 12e3
near('X5.4a W/f0', x, 5.655, 0.0005); near('X5.4a atan', math.atan(x), 1.396, 0.0005)
near('X5.4a num', x ** 3, 180.8, 0.05); near('X5.4a bracket', x - math.atan(x), 4.259, 0.0005)
near('X5.4a gain', red(x), 14.15, 0.005); near('X5.4a dB', dB(red(x)), 11.5, 0.05)
near('X5.4a FM gain dB', dB(22.5), 13.5, 0.05); near('X5.4a (S/N)_o', 30 + dB(22.5) + dB(red(x)), 55.0, 0.05)
near('X5.4a threshold dB', dB(120), 20.8, 0.05)
near('X5.4b beta', 200 / 20 - 1, 9, 0); near('X5.4b B_c', 2 * 10 * 4, 80, 0)
near('X5.4b SNR', 3 * 81 * 0.5 * 200, 24300, 0); near('X5.4b dB', dB(24300), 43.9, 0.05)
near('X5.4b beta 12 formula dB', dB(3 * 144 * 0.5 * 200), 46.4, 0.05)

# ---- 5.5 ---------------------------------------------------------------
near('beta for 120 kHz channel', 120 / 16 - 1, 6.5, 0)
near('FM vs AM tone', 37.5 / (1 / 3), 112.5, 1e-9); near('dB', dB(112.5), 20.5, 0.05)
PR7 = 5e3 * 1e-8; Sb7 = PR7 / (2e-12 * 8e3)
near('Ex5.7 P_R', PR7, 5e-5, 1e-12); near('Ex5.7 (S/N)_b', Sb7, 3125, 1e-6); near('Ex5.7 dB', dB(Sb7), 34.9, 0.05)
e7 = 0.81 * 0.2 / 1.162; near('Ex5.7 eta', e7, 0.1394, 0.00005); near('Ex5.7 AM (from the shown eta 0.1394)', 0.1394 * Sb7, 435.6, 0.05)
near('Ex5.7 AM dB', dB(e7 * Sb7), 26.4, 0.05); near('Ex5.7 AM loss', dB(e7), -8.6, 0.05)
near('Ex5.7 threshold margin', dB(3125 / 150), 13.2, 0.05)
g7 = 3 * 6.5 ** 2 * 0.2; near('Ex5.7 FM gain', g7, 25.35, 1e-9); near('Ex5.7 FM', g7 * Sb7, 79219, 1)
near('Ex5.7 FM dB', dB(g7 * Sb7), 49.0, 0.05); near('Ex5.7 FM/AM', g7 / e7, 182, 0.5); near('Ex5.7 FM/AM dB', dB(g7 / e7), 22.6, 0.05)
near('Ex5.7 error +0.4 dB', dB(0.9 * 0.2 / 1.18) - dB(e7), 0.4, 0.05); near('Ex5.7 error eta', 0.18 / 1.18, 0.153, 0.0005)
# extra: one target, three systems
n0w = 1e-14 * 5e3; near('X5.5a N0W', n0w, 5e-11, 1e-20)
near('X5.5a SSB P_T', 1e4 * n0w * 1e9, 500, 1e-6); near('X5.5a AM P_T', 3 * 500, 1500, 0)
near('X5.5a FM (S/N)_b', 1e4 / 24, 416.7, 0.05); near('X5.5a FM P_R', 1e4 / 24 * n0w, 2.08e-8, 5e-11)
near('X5.5a FM P_T', 1e4 / 24 * n0w * 1e9, 20.8, 0.05); near('X5.5a FM B_T', 2 * 5 * 5, 50, 0)
near('X5.5b SSB count', 30 / 5, 6, 0); near('X5.5b beta', 30 / 10 - 1, 2, 0); near('X5.5b gain dB', dB(6), 7.8, 0.05)

# ---- 5.6 ---------------------------------------------------------------
near('kT/h at 290 K', k * 290 / 6.63e-34 / 1e12, 6.0, 0.05)
near('cool to 29 K', dB(29 / 290), -10, 1e-9)
near('B_neq RC (integral)', integrate.quad(lambda f: 1 / (1 + (f / 10e3) ** 2), -np.inf, np.inf)[0] / 2 / 1e3, 15.7, 0.05)
near('Te=50 at T=50', dB(2), 3.0, 0.05)
near('F=6 dB ratio', r(6), 3.98, 0.005); near('Te for 6 dB', (r(6) - 1) * 290, 865, 0.5)
near('Te 145 K', dB(1.5), 1.8, 0.05)
near('Friis example', 2 + 10 / 10, 3, 0)
# Example 5.8 by carrying noise through the chain stage by stage
def cascade(st):
    """Noise figure of a chain: source noise kT0 per Hz, each stage adds (F-1)kT0 at its input."""
    n, g = 1.0, 1.0                                          # noise (in kT0 units) and gain so far
    for G, F in st:
        n = (n + (F - 1)) * G; g *= G
    return n / g
st = [(r(20), r(1.5)), (r(-6), r(6)), (r(30), r(10))]
F1 = cascade(st); F2 = cascade([st[1], st[0], st[2]])
near('Ex5.8 F1 ratio', r(1.5), 1.413, 0.0005); near('Ex5.8 F2 ratio', r(6), 3.981, 0.0005); near('Ex5.8 G2', r(-6), 0.251, 0.0005)
near('Ex5.8 LNA first F', F1, 1.801, 0.0005); near('dB', dB(F1), 2.55, 0.005); near('Te', (F1 - 1) * 290, 232, 0.5)
near('Ex5.8 share mixer', (r(6) - 1) / 100, 0.030, 0.0005); near('Ex5.8 share IF', 9 / (100 * r(-6)), 0.358, 0.0005)
near('Ex5.8 mixer first F', F2, 5.982, 0.0005); near('dB', dB(F2), 7.77, 0.005); near('Te', (F2 - 1) * 290, 1445, 0.5)
near('Ex5.8 term 2', (r(1.5) - 1) / r(-6), 1.642, 0.0005); near('Ex5.8 F1-1 over G2', r(1.5) - 1, 0.4125, 0.00005)
near('Ex5.8 difference', dB(F2) - dB(F1), 5.2, 0.05)
near('cable 15 km', 3 * 15, 45, 0)
near('free space 25 km at 2 MHz', (4 * math.pi * 25e3 / 150) ** 2, 4.39e6, 0.005e6); near('dB', dB((4 * math.pi * 25e3 / 150) ** 2), 66.4, 0.05)
near('lambda at 2 MHz', 3e8 / 2e6, 150, 0)
# Example 5.9
near('Ex5.9 L dB', 1.5 * 240, 360, 0); near('Ex5.9 Ls', r(18), 63.1, 0.05)
near('Ex5.9 floor dBW', dB(4e-21 * 5e3), -167.0, 0.05)
near('Ex5.9 one amp dBW', 35 + 360 + 6 + dB(4e-21 * 5e3), 234.0, 0.05)
F9 = 20 * r(18) * r(6); near('Ex5.9 KLsFa', F9, 5024, 1); near('dB', dB(F9), 37.0, 0.05)
near('Ex5.9 repeaters dBW', 35 + dB(F9) + dB(2e-17), -95.0, 0.05)
PT9 = r(35) * F9 * 2e-17; near('Ex5.9 P_T pW', PT9 / 1e-12, 318, 0.5)
Fe = 20 * r(18) * r(6) - 19; near('Ex5.9 exact F', Fe, 5005, 1); near('Ex5.9 diff dB', dB(F9 / Fe), 0.02, 0.005)
near('Ex5.9 exact SNR', 3.177e-10 / (Fe * 2e-17), 3174, 1); near('dB', dB(3.177e-10 / (Fe * 2e-17)), 35.0, 0.05)
near('Ex5.9 one amp watts', r(234), 2.5e23, 0.05e23); near('Ex5.9 dB saved', 234 + 95, 329, 0)
near('Ex5.9 LsFa', r(18) * r(6), 251, 0.5)
# repeaters by exact stage-by-stage cascade, K = 20
seg = [(1 / r(18), r(18)), (r(18), r(6))] * 20
near('Ex5.9 cascade of 40 two-ports', cascade(seg), 5005, 1)
# extras
near('X5.6a Te2', 9 * 290, 2610, 0); near('X5.6a G1', r(25), 316.2, 0.05)
Te = 35 + 2610 / r(25); near('X5.6a Te', Te, 43.3, 0.05); near('X5.6a factor', 1 + Te / 50, 1.865, 0.0005)
near('X5.6a dB', dB(1 + Te / 50), 2.7, 0.05); near('X5.6a F', 1 + Te / 290, 1.149, 0.0005); near('X5.6a F dB', dB(1 + Te / 290), 0.6, 0.05)
near('X5.6b kT0 dBm/Hz', dB(k * T0 / 1e-3), -174.0, 0.05); near('X5.6b 10log B', dB(2e5), 53.0, 0.05)
near('X5.6b floor', dB(k * T0 / 1e-3) + 8 + dB(2e5), -113.0, 0.05); near('X5.6b P_R min', dB(k * T0 / 1e-3) + 8 + dB(2e5) + 15, -98.0, 0.05)

# ---- 5.7 ---------------------------------------------------------------
near('chain (S/N)_b', 10 * 1e-10 / 1e-13, 1e4, 1e-6); near('chain (S/N)_o dB', 40 + dB(37.5), 55.7, 0.05)
near('quick 1', dB(1e-6 / (1e-12 * 1e4)), 20, 1e-9); near('quick 3', dB(1 / 3), -4.8, 0.05)
near('quick 4', dB(3 * 9 * 0.5), 11.3, 0.05); near('quick 5', dB(100), 20, 0); near('quick 6', 2 + 10 / 100, 2.1, 1e-12)

# ---- values added after the first review ------------------------------
near('Ex5.6 104.65/(3*3.3507)', 104.65 / (3 * 3.3507), 10.41, 0.005)
near('Ex5.8 three terms', r(6) + (r(1.5) - 1) / r(-6) + 9 / (r(-6) * 100), 5.982, 0.0005)
near('Ex5.8 term 1', r(6), 3.9811, 0.00005); near('Ex5.8 term 2', (r(1.5) - 1) / r(-6), 1.6423, 0.00005); near('Ex5.8 term 3', 9 / (r(-6) * 100), 0.3583, 0.00005)
near('X5.6a 1+43.25/50', 1 + 43.25 / 50, 1.865, 0.0005)
near('Ex5.4 PM strong carrier', 2.5e-6 / (2e-14 * 1e5), 1250, 1e-6)
near('FM chain share removed beta=4', 1 - 1 / 5 ** 3, 0.99, 0.005)
near('speech eta dB unrounded', dB(0.081 / 1.081), -11.3, 0.05)

# ---- third extra example of each section, and the chain slides ----------
near('X5.1c P_n', 2e-12 * 2e4, 4e-8, 1e-15); near('X5.1c (S/N)_i', 1e-6 / 4e-8, 25, 1e-9); near('X5.1c dB', dB(25), 14.0, 0.05)
near('X5.1c (S/N)_o', 1e-6 / (2e-12 * 5e3), 100, 1e-9); near('X5.1c 3 dB', dB(50 / 25), 3.0, 0.05)
e5, e8 = 0.125 / 1.125, 0.32 / 1.32
near('X5.2c eta 0.5 dB', dB(e5), -9.54, 0.005); near('X5.2c out 0.5', 30 + dB(e5), 20.5, 0.05)
near('X5.2c eta 0.8 dB', dB(e8), -6.15, 0.005); near('X5.2c out 0.8', 30 + dB(e8), 23.8, 0.05); near('X5.2c gain', dB(e8 / e5), 3.4, 0.05)
near('X5.3c beta', 6 / 2 - 1, 2, 0); near('X5.3c PM', 30 + dB(2), 33.0, 0.05); near('X5.3c FM', 30 + dB(6), 37.8, 0.05)
f0 = 1 / (2 * math.pi * 25e-6); x = 15e3 / f0
near('X5.4c f0', f0, 6366, 0.5); near('X5.4c W/f0', x, 2.356, 0.0005); near('X5.4c atan', math.atan(x), 1.169, 0.0005)
near('X5.4c num', x ** 3, 13.08, 0.005); near('X5.4c bracket', x - math.atan(x), 1.187, 0.0005)
near('X5.4c gain', red(x), 3.67, 0.005); near('X5.4c dB', dB(red(x)), 5.7, 0.05)
near('X5.4c vs 50 us', dB(red(2 * math.pi * 50e-6 * 15e3) / red(x)), 4.5, 0.05)
near('X5.4c degrees', math.degrees(math.atan(x)), 67.0, 0.05)
near('X5.5c AM', 40 + dB(3), 44.8, 0.05); near('X5.5c FM gain', dB(13.5), 11.3, 0.05); near('X5.5c FM', 40 - dB(13.5), 28.7, 0.05)
near('X5.5c threshold', dB(80), 19.0, 0.05); near('X5.5c difference', dB(3) + dB(13.5), 16.1, 0.05)
near('X5.6c KLsFa', 10 * 100 * r(5), 3162, 0.5); near('X5.6c dB', dB(10 * 100 * r(5)), 35.0, 0.05)
near('X5.6c floor', dB(4e-21 * 4000), -168.0, 0.05); near('X5.6c P_T', 40 + dB(10 * 100 * r(5)) + dB(4e-21 * 4000), -93.0, 0.05)
near('SSB chain output noise N0/8 power', integrate.quad(lambda f: 1 / 8, -1, 1)[0], 0.25, 1e-12)

print(f'{N[0]} PASS, {N[1]} FAIL')
