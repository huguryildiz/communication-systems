<!-- markdownlint-disable MD033 MD041 -->

<p align="center">
  <img src="assets/icon.svg" alt="Communication Systems logo" width="120" height="120">
</p>

<h1 align="center">Communication Systems</h1>

<p align="center">
  <strong>Interactive Lecture Artifact</strong><br>
  <sub>An interactive deck for the undergraduate communication systems course I teach to electrical engineering students.</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML_%C2%B7_JavaScript-0b1220?style=for-the-badge&logo=javascript&logoColor=F7DF1E" alt="HTML and JavaScript">
  <img src="https://img.shields.io/badge/KaTeX-0b1220?style=for-the-badge&logo=latex&logoColor=4FBECE" alt="KaTeX">
  <img src="https://img.shields.io/badge/Pyodide-0b1220?style=for-the-badge&logo=python&logoColor=3776AB" alt="Pyodide">
  <img src="https://img.shields.io/badge/NumPy_%C2%B7_SciPy_%C2%B7_SymPy-0b1220?style=for-the-badge&logo=numpy&logoColor=4DABCF" alt="NumPy, SciPy and SymPy">
  <img src="https://img.shields.io/badge/Playwright-0b1220?style=for-the-badge&logo=playwright&logoColor=45BA4B" alt="Playwright">
  <a href="https://communication-systems.huguryildiz.com/"><img src="https://img.shields.io/badge/communication--systems.huguryildiz.com-0b1220?style=for-the-badge&logo=vercel&logoColor=white" alt="Live"></a>
  <a href="https://github.com/huguryildiz/communication-systems/actions/workflows/checks.yml"><img src="https://img.shields.io/github/actions/workflow/status/huguryildiz/communication-systems/checks.yml?branch=main&style=for-the-badge&label=checks" alt="Checks"></a>
</p>

<h3 align="center">
  <a href="#what-this-is">Overview</a>
  &nbsp;·&nbsp;
  <a href="#topics">Topics</a>
  &nbsp;·&nbsp;
  <a href="#repository-layout">Architecture</a>
  &nbsp;·&nbsp;
  <a href="#building">Building</a>
  &nbsp;·&nbsp;
  <a href="#checks">Checks</a>
</h3>

---

## What this is

The course is taught from a single HTML document that works as both a lecture deck and a study
guide. Each scene reveals one idea at a time, so a derivation can be followed step by step, whether
it is projected in the lecture room or read alone before an exam.

The course runs from the spectrum of a signal, through amplitude and angle modulation, to the random
processes that model noise and the effect of that noise on every analog modulation method. Its one
question is what each way of putting a message on a carrier costs in bandwidth and power, and how
much noise it lets through.

Alongside the scenes, the artifact contains:

- **Laboratories.** Each has controls for a signal, a modulator or a receiver; moving one updates the plot and the numbers beside it, computed from the definitions at that moment.
- **Practice questions.** Thirty open-ended questions for each teaching module, each with a worked solution that checks its own answer a second way.
- **Code pages.** Short programs in MATLAB and Python that reproduce a result from the lecture.
- **Laser pointer and whiteboard.** The Laser button steps the pointer through three states: off, a red dot, and a dot that leaves ink behind it. Pressing `W` opens a whiteboard over the page.

The same content also produces a set of printable PDF editions: the lecture notes, a student workbook
with the questions only, and a formula reference.

## Topics

| Module | Title | Topics |
| --- | --- | --- |
| 0 | Why communication systems? | A communication system · a short history · the communication problem · why a carrier · channels and their impairments · radio channels · mathematical channel models · the course map |
| 1 | Signals and linear systems | Signals and systems · Fourier series · the Fourier transform · filters and bandwidth · power and energy · the Hilbert transform · lowpass and bandpass signals |
| 2 | Amplitude modulation | DSB-SC · conventional AM · SSB · VSB · modulators and demodulators · frequency-division and quadrature-carrier multiplexing · AM radio and the superheterodyne receiver |
| 3 | Angle modulation | FM and PM · the spectrum for a sinusoidal message · Carson's rule · modulators and demodulators · the phase-locked loop · FM radio |
| 4 | Probability and random processes | Probability review · random processes and their averages · stationarity · processes through linear systems · the power spectral density · Gaussian and white noise · filtered and bandpass noise |
| 5 | Noise in analog communication | Noise in AM systems · noise in angle modulation · the threshold effect · pre-emphasis and de-emphasis · comparison of methods · noise temperature, noise figure and transmission losses |

The modules follow Chapters 1–6 of J. G. Proakis and M. Salehi, *Fundamentals of Communication
Systems*, 2nd edition. Sampling, quantization and digital transmission (Chapter 7 onward) are taught
in the sibling course [Digital Communications](https://github.com/huguryildiz/digital-communications).

## How students use it

Students open the course at its site address and work there. Reading progress is kept in the reader's
own browser and is not sent anywhere. Press `?` inside the artifact for the keyboard shortcuts.

## Repository layout

```text
build/     the artifact: sources in build/src/, the build script, and the browser checks
notes/     the lecture notes and the other PDF editions
verify/    Python scripts that recompute every numerical result independently
tools/     text checks on student-facing wording
web/       the public site and the script that assembles it
dist/      generated output; never edited by hand
assets/    the course icon
source/    private reference material; not tracked and never redistributed
```

`build/src/` is a set of numbered files concatenated in order. Content is data: scenes, laboratories
and questions are plain JavaScript objects, and one renderer and one plotting module draw them. Figures
are drawn at render time, so they always follow the current light or dark theme.

## Building

Node.js is the only requirement for the artifact and the notes. KaTeX is vendored into the sources, so
nothing is installed and nothing is fetched from the network.

```bash
cd build && node build.js                              # the artifact
cd notes && node build.js                              # the lecture notes
```

The numerical checks use a local Python environment:

```bash
/opt/homebrew/bin/python3.12 -m venv .venv && .venv/bin/pip install -r requirements.txt
cd verify && ../.venv/bin/python verify_scenes.py && ../.venv/bin/python verify_drills.py
```

## Python on the site

The site is hosted on Vercel as static files. Vercel runs no Python: the code pages run Python in the
reader's browser through [Pyodide](https://pyodide.org), a build of CPython compiled to WebAssembly.

1. On Vercel, the build command runs `web/build-site.js`, which calls `web/pyodide.js`. That script downloads Pyodide 0.29.3 from
   jsDelivr, together with NumPy, Matplotlib and their dependencies, and checks every file against a
   pinned SHA-256. A mismatch stops the build. This is the one step that uses the network; the artifact
   and the notes still build offline.
2. The files are published under `pyodide/v0.29.3/` on the course site itself, so a reader's
   browser never contacts a third-party server. `vercel.json` serves them with a one-year immutable
   cache and the `application/wasm` content type.
3. Nothing is loaded when the page opens. The first press of **Run** loads the runtime and the two
   packages, which takes a few seconds; later runs reuse it.
4. Each program runs in a fresh namespace. Printed output appears under the code, and Matplotlib
   figures are drawn to PNG and shown in place of a window.

The code sent to Python never leaves the reader's browser. A copy of the artifact opened as a local
file (`file://`) makes no request and offers Copy only. For an offline local build, set
`SKIP_PYODIDE=1`; the site then has no runtime, and Run reports that Python could not be loaded.

## Checks

Before a release, the sources pass a chain of checks. Browser checks render every scene and look for
overflow, damaged mathematics and labels that collide with a drawn curve, and they drive every
laboratory control in both themes. Python scripts recompute every number the course states. Text
checks enforce the wording rules. The browser checks run through `build/pw.js`, which locates the local
Playwright install (set `PW_PATH` if it is elsewhere).

## Reporting errors

If you find a mistake in a scene, a figure, a question or a PDF, please open an issue on
[GitHub Issues](https://github.com/huguryildiz/communication-systems/issues). Say where it is (the
scene title or the page number), what is wrong, and, if it is a display problem, which browser and
theme you used. A screenshot helps.

## Conventions

These are fixed for the whole course and stated in the artifact where a reader first meets them.

- The Fourier transform is `X(f) = ∫ x(t) e^(−j2πft) dt`, with `f` in hertz.
- sinc is normalised, `sinc(x) = sin(πx)/(πx)`, with zeros at every non-zero integer.
- Power and energy are normalised to a 1 Ω resistance.
- Noise is white and Gaussian with two-sided power spectral density `N₀/2`, unless a scene says otherwise.
- `W` is the message bandwidth and `B_T` the bandwidth of the transmitted signal.

## Design

The visual language, the colour roles of signals and the figure rules are in [`DESIGN.md`](DESIGN.md).
The audience, purpose and constraints are in [`PRODUCT.md`](PRODUCT.md). The design is shared with the
sibling courses [Digital Communications](https://github.com/huguryildiz/digital-communications) and
[Signals and Systems](https://github.com/huguryildiz/signals-and-systems).

## Sources

The content is written from the course's own lecture notes and past examinations, with the textbook
as the authority for section numbers, notation and scope. The textbook is never quoted, reproduced or
redistributed.

**Reference textbook**

- J. G. Proakis and M. Salehi, *Fundamentals of Communication Systems*, 2nd ed. Upper Saddle River, NJ: Pearson, 2014.

## Citing

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25146771.svg)](https://doi.org/10.5281/zenodo.25146771)

Cite the [13 December 2026 snapshot](https://doi.org/10.5281/zenodo.25146772) to identify this exact archive. The [project DOI](https://doi.org/10.5281/zenodo.25146771) covers all versions.

If you use this material in teaching or research, please cite it. The citation metadata is in
[`CITATION.cff`](CITATION.cff), and GitHub's **Cite this repository** button in the repository sidebar
gives it in APA and BibTeX. In BibTeX:

```bibtex
@misc{yildiz_communication_systems,
  author       = {Y{\i}ld{\i}z, H{\"u}seyin U{\u{g}}ur},
  title        = {Communication Systems: An Interactive Lecture Artifact},
  year         = {2026},
  version      = {0.1},
  howpublished = {\url{https://communication-systems.huguryildiz.com/}},
  note         = {Source: \url{https://github.com/huguryildiz/communication-systems}}
}
```

Please cite the version you used. When a new version is released, the version number in
`CITATION.cff` changes with it.

## License

The repository separates original course content from original software.

- **Course content** (scenes, laboratories, code pages, questions, worked solutions, lecture notes,
  figures and the authored material in the generated files) is licensed under
  [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). See `LICENSE-CONTENT`.
- **Software** (the build pipeline, renderer, plotting code, checks, notes pipeline and public page) is
  licensed under the MIT License. See `LICENSE`.
- **Generated HTML files** combine both, plus third-party components, and each part keeps its own
  license.

KaTeX, the backdrop shader on the public page and the Pyodide runtime keep their upstream licenses; see
`THIRD_PARTY_NOTICES.md`. Material in `source/` is third-party and is covered by neither project
license.

Suggested attribution:

> Hüseyin Uğur Yıldız, *Communication Systems*, https://huguryildiz.com/
