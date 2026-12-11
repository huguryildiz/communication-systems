"""Module 0 numbers, each reached from the definition rather than the slide."""

import math

C = 299_792_458.0          # speed of light in m/s; the slides round it to 3e8


def _wavelength(f):
    """Wavelength in metres of a wave at f hertz, with the slides' rounded c."""
    return 3e8 / f


def _skin_depth(f):
    """Seawater skin depth in metres, delta = 250/sqrt(f), f in hertz."""
    return 250.0 / math.sqrt(f)


CHECKS = [
    {"name": "0.4 m0-modulation wavelength at 1 MHz", "stated": 300.0,
     "derive": lambda: _wavelength(1e6)},
    {"name": "0.4 m0-modulation shortest antenna at 1 MHz", "stated": 30.0,
     "derive": lambda: _wavelength(1e6) / 10},
    {"name": "0.4 m0-modulation antenna for a 3 kHz tone, in km", "stated": 10.0,
     "derive": lambda: _wavelength(3e3) / 10 / 1e3},
    {"name": "0.4 m0-modulation ask: antenna at 100 MHz", "stated": 0.3,
     "derive": lambda: _wavelength(100e6) / 10},
    {"name": "0.5 m0-channels ask: skin depth at 10 kHz", "stated": 2.5,
     "derive": lambda: _skin_depth(1e4)},
    {"name": "0.6 m0-wireless 100 miles in km", "stated": 160.0,
     "derive": lambda: 100 * 1.609344, "tol": 6e-3},
    {"name": "0.8 m0-apps optical carrier at 1550 nm, in THz", "stated": 193.0,
     "derive": lambda: C / 1550e-9 / 1e12, "tol": 3e-3},
]
