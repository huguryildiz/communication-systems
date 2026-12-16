#!/usr/bin/env python3
"""Numbers stated in lecture-notes Chapter 6 (notes/src/c5.js) that the notes
add beside the Module 6 slides, and the derivation steps written back in.
NumPy, SciPy and SymPy; prints PASS/FAIL lines and a final count."""
import numpy as np
import sympy as sp
from scipy.optimize import brentq

passed = failed = 0
def check(name, ok):
    global passed, failed
    print(('PASS ' if ok else 'FAIL ') + name)
    if ok: passed += 1
    else: failed += 1
def close(name, got, want, tol=5e-4):
    check(f'{name}: {got:.6f} vs {want:.6f}', abs(got - want) <= tol)
def rel(name, got, want, tol=5e-3):
    # relative check for numbers quoted to three or four figures
    check(f'{name}: {got:.6g} vs {want:.6g}', abs(got - want) <= tol * abs(want))
def dB(x):
    return 10 * np.log10(x)

f, W, N0, Ac, f0 = sp.symbols('f W N0 A_c f0', positive=True)
k_B, T0 = 1.38e-23, 290.0

# ---------------- 6.1 baseband and DSB-SC ----------------
rel('B_T = 20 kHz: P_n = N0 B_T = 2e4 N0', 2 * 0.5 * 20e3, 2e4)
check('baseband noise: int_{-W}^{W} N0/2 df = N0 W',
      sp.simplify(sp.integrate(N0 / 2, (f, -W, W)) - N0 * W) == 0)
close('doubling W halves (S/N)_b: 10log 0.5 = -3 dB', dB(0.5), -3.0, 0.02)
# Example 6.1
PR1 = 200 * 10 ** (-100 / 10)
rel('Ex 6.1 P_R = 200e-10 = 2e-8 W', PR1, 2e-8)
NW1 = 2e-14 * 4e3
rel('Ex 6.1 N0W = 8e-11 W', NW1, 8e-11)
close('Ex 6.1 (S/N)_b = 250', PR1 / NW1, 250.0)
close('Ex 6.1 10log 250 = 24.0 dB', dB(250), 24.0, 0.05)
rel('Ex 6.1 P_R for 30 dB = 8e-8 W', 1e3 * NW1, 8e-8)
close('Ex 6.1 P_T = 800 W', 1e3 * NW1 * 1e10, 800.0)
close('Ex 6.1 10log(8e-11) = -101.0 dBW', dB(8e-11), -101.0, 0.05)
close('Ex 6.1 30 - 101.0 + 100 = 29.0 dBW', 30 + dB(8e-11) + 100, 29.0, 0.05)
close('Ex 6.1 check 10log 800 = 29.0', dB(800), 29.0, 0.05)
close('Ex 6.1 check 800/200 = 4 is 6.0 dB', dB(800 / 200), 6.0, 0.05)
close('Ex 6.1 6.0 dB is 24.0 -> 30', 24.0 + dB(4), 30.0, 0.05)
close('60 deg phase error: cos^2(pi/3) = 1/4', np.cos(np.pi / 3) ** 2, 0.25)
check('DSB-SC noise band: int over ||f|-f_c|<W of N0/2 = 2 N0 W',
      sp.simplify(2 * sp.integrate(N0 / 2, (f, -W, W)) - 2 * N0 * W) == 0)
check('DSB-SC key result: (A^2 P/4)/(N0W/2) = (A^2P/2)/(N0 W)',
      sp.simplify((Ac ** 2 / 4) / (N0 * W / 2) - (Ac ** 2 / 2) / (N0 * W)) == 0)
# Example 6.2
fq = np.linspace(-4000, 4000, 800001)
SMq = 1e-3 * np.clip(1 - np.abs(fq) / 4000, 0, None)   # 1e-3 Lambda(f/4000)
for tq in (0.0, 1e-4, 2.5e-4):
    # inverse transform of the triangle equals 4 sinc^2(4000 tau); numpy sinc is sin(pi x)/(pi x)
    Rq = np.trapezoid(SMq * np.cos(2 * np.pi * fq * tq), fq)
    close(f'Ex 6.2 S_M = 1e-3 Lambda(f/4000) gives R_M({tq:g})', Rq, 4 * np.sinc(4000 * tq) ** 2, 1e-5)
close('Ex 6.2 P_m = R_M(0) = 4 W', 4 * np.sinc(0.0) ** 2, 4.0)
close('Ex 6.2 P_o = 4/4 = 1 W', 4 / 4, 1.0)
rel('Ex 6.2 P_n = 2 x 2.5e-7 x 8e3 = 4e-3 W', 2 * 2.5e-7 * 8e3, 4e-3)
rel('Ex 6.2 P_no = 1e-3 W', 0.25 * 4e-3, 1e-3)
close('Ex 6.2 (S/N)_o = 1000 = 30 dB', dB(1 / 1e-3), 30.0)
close('Ex 6.2 check P_R = P_m/2 = 2 W', 4 / 2, 2.0)
rel('Ex 6.2 check N0W = 5e-7 x 4000 = 2e-3', 5e-7 * 4000, 2e-3)
close('Ex 6.2 check P_R/(N0W) = 1000', 2 / 2e-3, 1000.0)
close('Ex 6.2 output noise N0/4 over 8 kHz = 1e-3 W', 5e-7 / 4 * 8e3, 1e-3, 1e-9)
# gallery 5.1
close('intercom (S/N)_b = 1e-9/(1e-14 x 4e3) = 25', 1e-9 / (1e-14 * 4e3), 25.0)
close('intercom 10log 25 = 14.0 dB', dB(25), 14.0, 0.05)
close('25 deg phase error: 10log cos^2 = -0.85 dB', dB(np.cos(np.radians(25)) ** 2), -0.85, 0.01)
close('hiss 1e-13 x 3.4e3 = 0.34 nW', 1e-13 * 3.4e3 * 1e9, 0.34)
close('hiss 1e-13 x 20e3 = 2 nW', 1e-13 * 20e3 * 1e9, 2.0)

# ---------------- 6.2 SSB and conventional AM ----------------
check('SSB: (A^2P/4)/(N0W/4) = A^2 P/(N0 W)',
      sp.simplify((Ac ** 2 / 4) / (N0 * W / 4) - Ac ** 2 / (N0 * W)) == 0)
close('tone a=1: sideband share 0.5/1.5 = 1/3', 0.5 / 1.5, 1 / 3)
close('speech a=0.9 P=0.1: eta = 0.081/1.081 = 0.075', 0.081 / 1.081, 0.075, 5e-4)
close('speech eta in dB = -11.3', dB(0.081 / 1.081), -11.3, 0.05)
close('eta = 0.1 at 40 dB gives 30 dB', 40 + dB(0.1), 30.0)
# Example 6.3
close('Ex 6.3 S_M(0) = 8/5000 = 1.6e-3', 8 / 5000, 1.6e-3, 1e-9)
close('Ex 6.3 (S/N)_b coefficient 1/(2e-12 x 5e3) = 1e8', 1 / (2e-12 * 5e3) / 1e8, 1.0)
close('Ex 6.3 (S/N)_b = 1e8 x 1e-6 P_T = 100 P_T', 1e8 * 1e-6, 100.0)
close('Ex 6.3 DSB-SC P_T = 1e4/100 = 100 W', 1e4 / 100, 100.0)
close('Ex 6.3 P_mn = 8/16 = 0.5', 8 / 16, 0.5)
eta3 = 0.64 * 0.5 / (1 + 0.64 * 0.5)
close('Ex 6.3 eta = 0.32/1.32 = 0.242', eta3, 0.242, 5e-4)
close('Ex 6.3 AM P_T = 100 x 1.32/0.32 = 412.5 W', 100 / eta3, 412.5, 1e-6)
close('Ex 6.3 412.5/100 = 4.1', 412.5 / 100, 4.1, 0.03)
close('Ex 6.3 1/eta = 4.125', 1 / eta3, 4.125, 1e-9)
close('Ex 6.3 1/eta = 6.2 dB', dB(1 / eta3), 6.2, 0.05)
etaw = 5.12 / 6.12
close('Ex 6.3 common error: P_M = 8 in eta gives 0.837', etaw, 0.837, 5e-4)
close('Ex 6.3 common error: P_T = 100/0.837 = 119.5 W', 100 / etaw, 119.5, 0.05)
# gallery 5.2
close('SSB voice band 2.7 - 0.3 = 2.4 kHz', 2.7 - 0.3, 2.4)
close('Rayleigh P(V > 2 sigma) = e^-2 = 0.135', np.exp(-2), 0.135, 5e-4)
close('a=1 tone: 1/eta = 3 is 4.8 dB', dB((1 + 0.5) / 0.5), 4.8, 0.05)
close('a=1 speech: 1/eta = 11 is 10.4 dB', dB((1 + 0.1) / 0.1), 10.4, 0.05)

# ---------------- 6.3 angle modulation ----------------
close('double A_c: N0/A_c^2 drops by 4 = -6 dB', dB(1 / 4), -6.0, 0.03)
close('FM PSD (15/1.5)^2 = 100', (15 / 1.5) ** 2, 100.0)
close('FM PSD 100 = 20 dB', dB(100), 20.0)
check('FM noise power: N0/Ac^2 int_{-W}^{W} f^2 df = 2 N0 W^3/(3 Ac^2)',
      sp.simplify(N0 / Ac ** 2 * sp.integrate(f ** 2, (f, -W, W)) - 2 * N0 * W ** 3 / (3 * Ac ** 2)) == 0)
close('FM noise area for W = 3 kHz: (2/3) W^3 = 18.0', 2 / 3 * 3 ** 3, 18.0)
close('doubling W multiplies W^3 by 8', 2 ** 3, 8.0)
close('beta doubles: gain x4 = +6 dB', dB(4), 6.0, 0.03)
close('beta = 5 tone: 3 x 25 x 0.5 = 37.5', 3 * 25 * 0.5, 37.5)
close('37.5 = 15.7 dB', dB(37.5), 15.7, 0.05)
close('Omega = 2(5+1) = 12', 2 * (5 + 1), 12.0)
# Example 6.4
close('Ex 6.4 B_c = 2(4+1) x 10 = 100 kHz', 2 * (4 + 1) * 10, 100.0)
close('Ex 6.4 FM gain 24 = 13.8 dB', dB(3 * 16 * 0.5), 13.8, 0.05)
close('Ex 6.4 (S/N)_b = 1e5/24 = 4167', 1e5 / 24, 4167, 0.5)
close('Ex 6.4 (S/N)_b in dB = 36.2', dB(1e5 / 24), 36.2, 0.05)
close('Ex 6.4 50 - 13.8 = 36.2', 50 - 13.8, 36.2)
rel('Ex 6.4 N0W = 2e-14 x 1e4 = 2e-10', 2e-14 * 1e4, 2e-10)
rel('Ex 6.4 FM P_R = 8.33e-7 W', 1e5 / 24 * 2e-10, 8.33e-7)
close('Ex 6.4 FM P_T = 8.33 W', 1e7 * 1e5 / 24 * 2e-10, 8.33, 0.005)
close('Ex 6.4 PM gain 16 x 0.5 = 8', 16 * 0.5, 8.0)
close('Ex 6.4 PM (S/N)_b = 12500', 1e5 / 8, 12500.0)
rel('Ex 6.4 PM P_R = 2.5e-6 W', 12500 * 2e-10, 2.5e-6)
close('Ex 6.4 PM P_T = 25 W', 1e7 * 12500 * 2e-10, 25.0)
close('Ex 6.4 check P_R/(N0 B_c) = 417', (1e5 / 24 * 2e-10) / (2e-14 * 1e5), 417, 0.5)
close('Ex 6.4 check 10log 3 = 4.8 dB', dB(24 / 8), 4.8, 0.03)
close('Ex 6.4 PM gain 9.0 dB', dB(8), 9.0, 0.05)
# gallery 5.3
close('FM noise 20log(15/0.3) = 34 dB', 20 * np.log10(15 / 0.3), 34.0, 0.05)
close('two-way radio gain 3 x 0.83^2 x 0.1 = -6.8 dB', dB(3 * 0.83 ** 2 * 0.1), -6.8, 0.06)
close('broadcast speech gain 3 x 25 x 0.1 = 8.8 dB', dB(3 * 25 * 0.1), 8.8, 0.06)
close('two-way Omega = 2(0.83+1) = 3.7', 2 * (0.83 + 1), 3.7, 0.05)
close('beta = 5 vs AM a=1: 37.5 x 3 = 112.5', 37.5 / (1 / 3), 112.5, 1e-9)
close('112.5 = 20.5 dB', dB(112.5), 20.5, 0.05)

# ---------------- 6.4 threshold and de-emphasis ----------------
close('threshold P_R/(N0 B_c) = 20/2 = 10 dB', dB(20 / 2), 10.0)
close('beta = 6 threshold 140 = 21.5 dB', dB(20 * (6 + 1)), 21.5, 0.05)
close('beta = 4 at threshold: 60 x 16 x 5 x 0.5 = 2400', 60 * 16 * 5 * 0.5, 2400.0)
close('2400 = 33.8 dB', dB(2400), 33.8, 0.05)
# Example 6.5
close('Ex 6.5 beta + 1 <= 70/(2x5) = 7', 70 / (2 * 5), 7.0)
close('Ex 6.5 gain 3 x 36 x 0.25 = 27', 3 * 36 * 0.25, 27.0)
close('Ex 6.5 27 = 14.3 dB', dB(27), 14.3, 0.05)
close('Ex 6.5 (S/N)_b = 1e4/27 = 370.4', 1e4 / 27, 370.4, 0.05)
close('Ex 6.5 370.4 = 25.7 dB', dB(1e4 / 27), 25.7, 0.05)
close('Ex 6.5 margin 25.7 - 21.5 = 4.2 dB', dB(1e4 / 27) - dB(140), 4.2, 0.05)
rel('Ex 6.5 N0W = 1e-10 x 5000 = 5e-7', 1e-10 * 5000, 5e-7)
rel('Ex 6.5 P_R = 1.85e-4 W', 1e4 / 27 * 5e-7, 1.85e-4)
close('Ex 6.5 P_T = 18.5 W', 1e5 * 1e4 / 27 * 5e-7, 18.5, 0.05)
b5 = brentq(lambda b: 15 * b ** 3 + 15 * b ** 2 - 1e4, 1, 20)
close('Ex 6.5 15b^3 + 15b^2 = 1e4: beta = 8.415', b5, 8.415, 5e-4)
rel('Ex 6.5 P_R = 20(9.415) x 5e-7 = 9.4e-5', 20 * (b5 + 1) * 5e-7, 9.4e-5, 1e-2)
close('Ex 6.5 P_T = 9.4 W', 1e5 * 20 * (b5 + 1) * 5e-7, 9.4, 0.05)
close('Ex 6.5 band 2(9.415)(5) = 94 kHz', 2 * (b5 + 1) * 5, 94.0, 0.5)
close('Ex 6.5 check 20 x 9.415 = 188.3', 20 * 9.415, 188.3, 1e-9)
close('Ex 6.5 check gain 3(8.415)^2(0.25) = 53.1', 3 * 8.415 ** 2 * 0.25, 53.1, 0.05)
rel('Ex 6.5 check product = 1.00e4', 188.3 * 3 * 8.415 ** 2 * 0.25, 1e4, 5e-3)
close('Ex 6.5 curves cross at beta = 8.41', b5, 8.41, 0.01)
# pre-emphasis
close('f0 for 75 us = 2122 Hz', 1 / (2 * np.pi * 75e-6), 2122, 0.5)
close('f0 for 50 us = 3183 Hz', 1 / (2 * np.pi * 50e-6), 3183, 0.5)
check('split integrand: f^2/(1+f^2/f0^2) = f0^2 [1 - f0^2/(f0^2+f^2)]',
      sp.simplify(f ** 2 / (1 + f ** 2 / f0 ** 2) - f0 ** 2 * (1 - f0 ** 2 / (f0 ** 2 + f ** 2))) == 0)
check('de-emphasis noise integral = 2 N0 f0^3/Ac^2 [W/f0 - atan(W/f0)]',
      sp.simplify(sp.integrate(N0 / Ac ** 2 * f ** 2 / (1 + f ** 2 / f0 ** 2), (f, -W, W))
                  - 2 * N0 * f0 ** 3 / Ac ** 2 * (W / f0 - sp.atan(W / f0))) == 0)
def red(x):
    # de-emphasis noise reduction as a function of W/f0
    return x ** 3 / (3 * (x - np.arctan(x)))
close('W/f0 at 15 kHz, 75 us = 7.07', 15e3 * 2 * np.pi * 75e-6, 7.07, 0.005)
close('W/f0 at 15 kHz, 50 us = 4.71', 15e3 * 2 * np.pi * 50e-6, 4.71, 0.005)
close('75 us reduction 13.2 dB', dB(red(15e3 * 2 * np.pi * 75e-6)), 13.2, 0.05)
close('50 us reduction 10.2 dB', dB(red(15e3 * 2 * np.pi * 50e-6)), 10.2, 0.05)
# Example 6.6
close('Ex 6.6 threshold 20(4+1) = 100 = 20 dB', dB(20 * 5), 20.0)
close('Ex 6.6 margin 25 - 20 = 5 dB', 25 - dB(100), 5.0)
x6 = 2 * np.pi * 50e-6 * 15000
close('Ex 6.6 W/f0 = 2 pi tau W = 4.712', x6, 4.712, 5e-4)
close('Ex 6.6 arctan 4.712 = 1.3617 rad', np.arctan(4.712), 1.3617, 5e-5)
close('Ex 6.6 4.712^3 = 104.6', 4.712 ** 3, 104.6, 0.05)
close('Ex 6.6 W/f0 to four decimals = 4.7124', x6, 4.7124, 5e-5)
close('Ex 6.6 arctan 4.7124 = 1.3617', np.arctan(4.7124), 1.3617, 5e-5)
close('Ex 6.6 4.7124^3 = 104.6', 4.7124 ** 3, 104.6, 0.05)
close('Ex 6.6 4.7124 - 1.3617 = 3.351', 4.7124 - 1.3617, 3.351, 5e-4)
close('Ex 6.6 104.6/(3 x 3.351) = 10.41', 4.7124 ** 3 / (3 * (4.7124 - np.arctan(4.7124))), 10.41, 5e-3)
close('Ex 6.6 reduction = 10.41', red(4.712), 10.41, 0.005)
close('Ex 6.6 10.41 = 10.2 dB', dB(10.41), 10.2, 0.05)
close('Ex 6.6 shaded area 10.4 times smaller', red(4.712), 10.4, 0.05)
close('Ex 6.6 25 + 13.8 + 10.2 = 49.0 dB', 25 + 13.8 + 10.2, 49.0)
close('Ex 6.6 stage 25 + 13.8 = 38.8 dB', 25 + dB(24), 38.8, 0.05)
rel('Ex 6.6 check W^3/3 = 1.125e12', 15000 ** 3 / 3, 1.125e12)
rel('Ex 6.6 check f0^3 = 3.225e10', 3183 ** 3, 3.225e10)
close('Ex 6.6 check ratio = 10.41', 1.125e12 / (3.225e10 * 3.351), 10.41, 0.01)
close('Ex 6.6 common error f0 = 1/tau = 20 kHz', 1 / 50e-6, 20000.0)
close('Ex 6.6 common error W/f0 = 0.75', 15e3 / 20e3, 0.75)
close('Ex 6.6 common error gain 1.32', red(0.75), 1.32, 0.005)
close('Ex 6.6 common error gain 1.2 dB', dB(red(0.75)), 1.2, 0.05)
# gallery 5.4
close('|H_p|^2 75 us at 15 kHz = 17.1 dB', dB(1 + (2 * np.pi * 15e3 * 75e-6) ** 2), 17.1, 0.05)
close('|H_p|^2 50 us at 15 kHz = 13.7 dB', dB(1 + (2 * np.pi * 15e3 * 50e-6) ** 2), 13.7, 0.05)
close('threshold beta = 1: 40 = 16.0 dB', dB(40), 16.0, 0.05)
close('threshold beta = 5: 120 = 20.8 dB', dB(120), 20.8, 0.05)

# ---------------- 6.5 comparison ----------------
close('120 kHz, W = 8: beta + 1 = 7.5', 120 / (2 * 8), 7.5)
close('FM 6W at beta 2, 12W at beta 5', 2 * (2 + 1) + 2 * (5 + 1), 18.0)
# Example 6.7
rel('Ex 6.7 P_R = 5e3 x 1e-8 = 5e-5 W', 5e3 * 1e-8, 5e-5)
close('Ex 6.7 (S/N)_b = 3125', 5e-5 / (2e-12 * 8000), 3125.0)
close('Ex 6.7 3125 = 34.9 dB', dB(3125), 34.9, 0.05)
eta7 = 0.81 * 0.2 / (1 + 0.162)
close('Ex 6.7 eta = 0.1394', eta7, 0.1394, 5e-5)
close('Ex 6.7 AM (S/N)_o = 0.1394 x 3125 = 435.6', 0.1394 * 3125, 435.6, 0.05)
close('Ex 6.7 AM 26.4 dB', dB(eta7 * 3125), 26.4, 0.05)
close('Ex 6.7 AM loses 8.6 dB against SSB', -dB(eta7), 8.6, 0.05)
close('Ex 6.7 beta = 6.5', 120 / 16 - 1, 6.5)
close('Ex 6.7 threshold 20(7.5) = 150', 20 * 7.5, 150.0)
close('Ex 6.7 13.2 dB above threshold', dB(3125 / 150), 13.2, 0.05)
close('Ex 6.7 FM gain 3 x 6.5^2 x 0.2 = 25.35', 3 * 6.5 ** 2 * 0.2, 25.35, 1e-9)
close('Ex 6.7 FM (S/N)_o = 79219', 25.35 * 3125, 79219, 0.5)
close('Ex 6.7 FM 49.0 dB', dB(25.35 * 3125), 49.0, 0.05)
close('Ex 6.7 check 25.35/0.1394 = 182', 25.35 / 0.1394, 182, 0.5)
close('Ex 6.7 check 182 = 22.6 dB', dB(25.35 / 0.1394), 22.6, 0.05)
close('Ex 6.7 check 49.0 - 26.4 = 22.6', 49.0 - 26.4, 22.6)
close('Ex 6.7 common error a = 0.9: eta = 0.153', 0.9 * 0.2 / (1 + 0.18), 0.153, 5e-4)
close('Ex 6.7 common error 0.4 dB too high', dB((0.9 * 0.2 / 1.18) / eta7), 0.4, 0.05)
# gallery 5.5
close('FM radio 2(6)(15) = 180 kHz', 2 * 6 * 15, 180.0)
close('speech: SSB 8.8 dB behind FM beta 5', dB(3 * 25 * 0.1), 8.8, 0.06)
close('speech: AM a=0.9 20.0 dB behind FM beta 5', dB(3 * 25 * 0.1) - dB(0.081 / 1.081), 20.0, 0.05)
close('FM beta 5 efficiency 1/12 = 0.083', 1 / 12, 0.083, 5e-4)

# ---------------- 6.6 thermal noise, noise figure, loss ----------------
close('kT/h at 290 K = 6e12 Hz', k_B * 290 / 6.63e-34 / 1e12, 6.0, 0.05)
close('N0 = 1.38e-23 x 290 = 4e-21', k_B * 290 / 1e-21, 4.0, 0.01)
close('cooled 290 -> 29 K: factor 10 = 10 dB', dB(290 / 29), 10.0)
u = sp.symbols('u', real=True)
check('int du/(1+u^2) over R = pi', sp.integrate(1 / (1 + u ** 2), (u, -sp.oo, sp.oo)) == sp.pi)
close('RC f3 = 10 kHz: B_neq = 15.7 kHz', np.pi / 2 * 10, 15.7, 0.05)
close('T_e = T = 50 K: 1 + T_e/T = 2 = 3 dB', dB(1 + 50 / 50), 3.0, 0.02)
close('noise figure 6 dB: F = 3.98', 10 ** 0.6, 3.98, 0.005)
close('noise figure 6 dB: T_e = 865 K', (10 ** 0.6 - 1) * T0, 865, 0.5)
close('T_e = 145 K: F = 1.5', 1 + 145 / 290, 1.5)
close('F = 1.5 is 1.8 dB', dB(1.5), 1.8, 0.05)
close('T_e = 290 K: F = 2 = 3 dB', dB(1 + 290 / 290), 3.0, 0.02)
close('two stages F = 2 + 10/10 = 3', 2 + (11 - 1) / 10, 3.0)
# Example 6.8
F1, G1, F2, G2, F3 = 10 ** 0.15, 100.0, 10 ** 0.6, 10 ** -0.6, 10.0
close('Ex 6.8 F1 = 1.413', F1, 1.413, 5e-4)
close('Ex 6.8 F2 = 3.981', F2, 3.981, 5e-4)
close('Ex 6.8 G2 = 0.251', G2, 0.251, 5e-4)
Fa = F1 + (F2 - 1) / G1 + (F3 - 1) / (G1 * G2)
close('Ex 6.8 share 2.981/100 = 0.030', (F2 - 1) / G1, 0.030, 5e-4)
close('Ex 6.8 share 9/(100 x 0.251) = 0.358', (F3 - 1) / (G1 * G2), 0.358, 5e-4)
close('Ex 6.8 LNA first F = 1.801', Fa, 1.801, 5e-4)
close('Ex 6.8 LNA first 2.55 dB', dB(Fa), 2.55, 0.005)
close('Ex 6.8 LNA first T_e = 232 K', (Fa - 1) * T0, 232, 0.5)
Fb = F2 + (F1 - 1) / G2 + (F3 - 1) / (G2 * G1)
close('Ex 6.8 0.4125/0.2512 = 1.642', (F1 - 1) / G2, 1.642, 5e-4)
close('Ex 6.8 mixer first F = 5.98', Fb, 5.98, 0.005)
close('Ex 6.8 mixer first F to four figures = 5.982', Fb, 5.982, 5e-4)
close('Ex 6.8 mixer first 7.77 dB', dB(Fb), 7.77, 0.005)
close('Ex 6.8 mixer first T_e = 4.982 x 290 = 1445 K', (Fb - 1) * T0, 1445, 0.5)
close('Ex 6.8 check 7.77 - 2.55 = 5.2', 7.77 - 2.55, 5.2, 0.05)
close('Ex 6.8 check 0.413 + 0.030 + 0.358 = 0.801', 0.413 + 0.030 + 0.358, 0.801, 1e-9)
close('Ex 6.8 common error 1.5 + 6 + 10 = 17.5', 1.5 + 6 + 10, 17.5)
# loss
close('cable 3 dB/km x 15 km = 45 dB', 3 * 15, 45.0)
close('2 MHz: lambda = 3e8/2e6 = 150 m', 3e8 / 2e6, 150.0)
rel('free space (4 pi 25000/150)^2 = 4.39e6', (4 * np.pi * 25000 / 150) ** 2, 4.39e6)
close('free space 66.4 dB', dB((4 * np.pi * 25000 / 150) ** 2), 66.4, 0.05)
close('doubling d adds 6 dB in free space', dB(4), 6.0, 0.03)
close('doubling the cable adds 45 dB', 3 * 30 - 3 * 15, 45.0)
L_, Fa_ = sp.symbols('L F_a', positive=True)
check('line then amplifier: L + (F_a - 1)L = L F_a', sp.simplify(L_ + (Fa_ - 1) / (1 / L_) - L_ * Fa_) == 0)
close('20 dB line + 5 dB amplifier = 25 dB', dB(10 ** 2 * 10 ** 0.5), 25.0)
K_ = sp.symbols('K', positive=True)
check('K segments: L F_a + (K-1)(L F_a - 1) = K L F_a - (K - 1)',
      sp.simplify(L_ * Fa_ + (K_ - 1) * (L_ * Fa_ - 1) - (K_ * L_ * Fa_ - (K_ - 1))) == 0)
close('doubling K costs 3 dB', dB(2), 3.0, 0.02)
# Example 6.9
close('Ex 6.9 L = 1.5 x 240 = 360 dB', 1.5 * 240, 360.0)
close('Ex 6.9 K = 240/12 = 20', 240 / 12, 20.0)
close('Ex 6.9 segment 18 dB = 63.1', 10 ** 1.8, 63.1, 0.05)
close('Ex 6.9 10log(4e-21 x 5000) = -167.0 dBW', dB(4e-21 * 5000), -167.0, 0.05)
close('Ex 6.9 one amplifier 35 + 360 + 6 - 167 = 234.0 dBW', 35 + 360 + 6 - 167.0, 234.0)
rel('Ex 6.9 234 dBW = 2.5e23 W', 10 ** 23.4, 2.5e23, 2e-2)
KLF = 20 * 10 ** 1.8 * 10 ** 0.6
close('Ex 6.9 K L_s F_a = 5024', KLF, 5024, 1.0)
close('Ex 6.9 5024 = 37.0 dB', dB(KLF), 37.0, 0.05)
close('Ex 6.9 repeaters 35 + 37.0 - 167.0 = -95.0 dBW', 35 + dB(KLF) - 167.0, -95.0, 0.05)
PT9 = 10 ** 3.5 * KLF * 2e-17
rel('Ex 6.9 P_T = 3.18e-10 W', PT9, 3.18e-10)
close('Ex 6.9 234.0 - (-95.0) = 329 dB', 234.0 + 95.0, 329.0)
close('Ex 6.9 exact F = 5024 - 19 = 5005', KLF - 19, 5005, 1.0)
close('Ex 6.9 10log(5024/5005) = 0.02 dB', dB(5024 / 5005), 0.02, 0.005)
close('Ex 6.9 L_s F_a = 251', 10 ** 1.8 * 10 ** 0.6, 251, 0.5)
close('Ex 6.9 check (S/N)_o = 3174', 3.177e-10 / (5005 * 2e-17), 3174, 1.0)
close('Ex 6.9 check 35.0 dB', dB(3.177e-10 / (5005 * 2e-17)), 35.0, 0.05)
close('Ex 6.9 common error 1 pW = 1e-12 W: 3.18e-10 W = 318 pW', 3.18e-10 / 1e-12, 318.0)
# gallery 5.6
close('kT0 = -174 dBm/Hz', dB(k_B * T0) + 30, -174.0, 0.05)
close('200 kHz noise floor -121 dBm', dB(k_B * T0 * 200e3) + 30, -121.0, 0.05)
close('LNA 0.8 dB: T_e = 59 K', (10 ** 0.08 - 1) * T0, 59, 0.5)
close('12 GHz: lambda = 2.5 cm', 3e8 / 12e9 * 100, 2.5)
close('36000 km at 12 GHz: about 205 dB', dB((4 * np.pi * 3.6e7 / 0.025) ** 2), 205, 0.5)

# ---------------- 6.7 summary ----------------
close('chain: P_R = 10 W / 1e10 = 1e-9 W', 10 / 1e10 / 1e-9, 1.0)
close('chain: (S/N)_b = 1e-9/1e-13 = 1e4 = 40 dB', dB(1e-9 / 1e-13), 40.0)
close('chain: beta = 5 threshold 120', 20 * (5 + 1), 120.0)
close('chain: 40 + 15.7 = 55.7 dB', 40 + dB(37.5), 55.7, 0.05)
close('quick check 1: 1e-6/1e-8 = 100 = 20 dB', dB(1e-6 / (1e-12 * 1e4)), 20.0)
close('quick check 3: 10log(1/3) = -4.8 dB', dB(1 / 3), -4.8, 0.03)
close('quick check 4: 3 x 9 x 0.5 = 13.5', 3 * 9 * 0.5, 13.5)
close('quick check 4: 13.5 = 11.3 dB', dB(13.5), 11.3, 0.05)
close('quick check 5: 20(4+1) = 100 = 20 dB', dB(20 * 5), 20.0)
close('quick check 6: 2 + 10/100 = 2.1', 2 + (11 - 1) / 100, 2.1)

print(f'{passed} passed, {failed} failed')
