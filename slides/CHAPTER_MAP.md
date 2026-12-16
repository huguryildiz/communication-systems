# Chapter map for the lecture slides

This file is the coverage checklist for the Communication Systems slide decks. One table per chapter lists what its deck must cover: the site scenes, the lecture-notes headings, the textbook sections and the worked examples. Nothing here is copied from the textbook; textbook sections are cited by PS anchor and page only.

## How to read this map

- **Sources, in order of authority.** The site scenes (`build/src/8?_scenes_m*.js`, laid out by `build/src/89_sections.js`), then the lecture notes (`notes/src/c1.js` … `c5.js` and `ca.js`), then the textbook (Proakis and Salehi, *Fundamentals of Communication Systems*, 2nd edition) for coverage and correctness only.
- **Numbering.** The chapter number shown on the slides, the site and the notes is the textbook chapter number: displayed Chapter `N` is textbook Chapter `N` and site module `M(N−1)`. The internal ids keep the old numbers: displayed Ch. 2 has the scene ids `m1-…`, the notes file `c1.js` and the source folder `src/ch1/`. Section and example numbers carry the displayed chapter number. A PS anchor is a textbook section. Textbook pages are printed pages; the PDF page of `source/book.pdf` is the printed page plus 21. The page ranges run from the start of a section to the start of the next listed section.
- **Teaching scenes** are the site's lecture scenes. A **gallery** (`-real-`) is the "… around us" slide of four drawn everyday signals. A **laboratory** (`-lab-`) and a **code page** (`-code-`) are interactive and close each section.
- **Notes.** Each notes `h3` stands for one site scene, with the steps the scene leaves out written back in. A scene split into parts on the site is one `h3` in the notes.
- **Worked examples.** Every worked example on the site has a numbered example in the notes and the other way round. A slide keeps the given data and the numbers of both.
- **Not on any slide.** Practice questions (`build/src/9?_drill_m*.js`), examination material, and any text, figure, table or problem from the textbook.

## How this map was checked

- **By script:** the scene lists, section titles, PS anchors and notes headings are read from `89_sections.js`, the scene files and the notes files. The pairing of the 50 worked examples (site scenes against notes examples) is matched by script; every site example scene has a notes example and the other way round.
- **Against the source files by hand:** the errors listed in `NOTE_ERRORS.md` as confirmed.
- **Reading pass only:** the equality of given data and final numbers in each example pair, the lists of results stated without proof, the prerequisites, and the status of the uncovered textbook topics. These come from one careful read of the files; they are not proofs. The textbook pass used the PDF's text layer, not the page images.
- **Textbook pages:** the start page of each section comes from the book's contents pages. The offset of 21 between printed and PDF pages was checked on six pages across the six chapters. Each start page was checked only by finding its section number on that page.

## Proposed deck plan

| Deck | Course chapter | Site sections | Textbook | Teaching scenes | Estimated slides |
| --- | --- | --- | --- | --- | --- |
| Ch. 1 | Introduction (M0) | 1.1–1.11 | PS 1 | 11 | 17–24 |
| Ch. 2, part 1 | Signals and linear systems (M1) | 2.0–2.3 | PS 2.1–2.3 | 35 | 61–85 |
| Ch. 2, part 2 | Signals and linear systems (M1) | 2.4–2.8 | PS 2.3–2.7 | 34 | 61–85 |
| Ch. 3 | Amplitude modulation (M2) | 3.0–3.9 | PS 3 | 54 | 97–135 |
| Ch. 4 | Angle modulation (M3) | 4.0–4.6 | PS 4 | 55 | 95–133 |
| Ch. 5 | Probability and random processes (M4) | 5.0–5.7 | PS 5 | 60 | 104–146 |
| Ch. 6 | Effect of noise on analog communication systems (M5) | 6.0–6.7 | PS 6 | 61 | 106–148 |
| Index | — | — | — | — | 1 |

**How the estimate is made.** The slides use a larger type than the site, so one site scene does not fit one slide. The EE 304 decks, which use the same look and type, came to 1.5 to 2.2 slides per teaching scene of the matching site module. The range above applies that ratio to the teaching scenes and adds one slide per gallery, one per section for the laboratory and code page, and two for the cover and the chapter contents. The ratio comes from decks written from handwritten notes, so it is a weak calibration; the first written part of each chapter gives the real count. A second estimate, from the density of the notes (headings, boxed equations, example steps and figures per section), puts every chapter between about 120 and 140 and ranks Ch. 6 highest, not Ch. 2. The two estimates agree only that no chapter is far below the limit.

**Split proposal.** The limit is about 130 slides a deck.

- Ch. 2 passes the limit over most of its range (120–168). Split it at the section boundary 2.3 | 2.4: part 1 is signals, Fourier series and the Fourier transform (35 teaching scenes); part 2 is filters, bandwidth, power, energy, the Hilbert transform and bandpass signals (34).
- Ch. 5 and Ch. 6 pass the limit only at the top of their range. Prepare the cut and decide after the first half is written and counted.
  - Ch. 5 cut at 5.3 | 5.4: part 1 is probability, random processes and stationarity (31 teaching scenes); part 2 is processes through LTI systems, Gaussian and white noise, and bandpass noise (29).
  - Ch. 6 cut at 6.3 | 6.4: part 1 is noise in AM and angle modulation (31); part 2 is threshold and pre-emphasis, the comparison of systems, and noise figure and transmission loss (30).
- Ch. 3 and Ch. 4 reach the limit only at the top of their range (135 and 133). Keep them whole unless the written count passes 130.

## Slide treatment of the non-teaching scenes

These choices drive the counts above. They are proposals (see Open questions).

| Site scene kind | Proposed slide treatment |
| --- | --- |
| Teaching scene | One slide or more, with the notes' added steps; worked examples keep the site's split into parts |
| Gallery (`-real-`) | One slide: the four drawn everyday signals with their formulas |
| Laboratory (`-lab-`) and code page (`-code-`) | One shared "Try it" slide per section: what the laboratory shows, what to change, and the titles of the code programs with the number each prints. The interactive figure and the code stay on the site |
| Quick check (`-quick`) | One slide of six predictions; each answer appears on the next step |
| Module summary (`-synth`) and the notes' "Summary of results" | Two or three summary slides. Appendix A (`ca.js`) repeats these tables, so it gets no deck of its own: each table of Appendix A is the summary slides of one chapter |
| Projects (`-projects`) | One slide |
| Chain scene (`-chain`) | One slide, as a teaching scene |

## Chapter 1 · Introduction (M0)

- **Deck title:** `EE 312 · Ch. 1 · Introduction`; textbook Chapter 1 (PS 1). The cover gives the chapter number once.
- **Notes:** no chapter. The notes' front matter in `c1.js` has one heading, "Course conventions" (sinc, noise PSD $N_0/2$, power across $1\ \Omega$, the unit step $u_{-1}(t)$, the PS marker). It goes on a conventions slide in the Ch. 1 deck and is repeated as the second slide of Ch. 2.
- **Prerequisites:** none.
- **Results stated without proof:** the antenna rule (length at least $\lambda/10$), the seawater attenuation law $\delta=250/\sqrt f$ m, the ground-wave range of an AM station (about 160 km) and the rain loss at 30 GHz (about 2 dB/km).
- **Textbook sections with no slide:** the "Summary and Further Reading" section that closes each textbook chapter (PS 1.5, 2.8, 3.6, 4.5, 5.4, 6.5).

| Site scene | Content | PS anchor | Textbook pages |
| --- | --- | --- | --- |
| `m0-system` | A communication system | PS 1.2 | 4–12 (PDF 25–33) |
| `m0-history` | A short history | PS 1.1 | 1–4 (PDF 22–25) |
| `m0-problem` | The communication problem | PS 1.2 | 4–12 (PDF 25–33) |
| `m0-modulation` | Carrier modulation. Given: an FM station at $f_c=100$ MHz; the shortest antenna that radiates well | PS 1.2, PS 1.3 | 4–18 (PDF 25–39) |
| `m0-channels` | Communication channels. Given: in seawater a radio wave falls by a factor $e$ every $\delta=250/\sqrt{f}$ m; $\delta$ at $f=10$ kHz | PS 1.3 | 12–18 (PDF 33–39) |
| `m0-wireless` | Radio channels | PS 1.3 | 12–18 (PDF 33–39) |
| `m0-models` | Mathematical channel models | PS 1.4 | 18–20 (PDF 39–41) |
| `m0-apps` | Communication systems around us | — | — |
| `m0-books` | Course textbook (cited in text; the site's cover image is not used) | — | — |
| `m0-map` | Course concept map | — | — |
| `m0-howto` | Using the course site; on a slide it becomes "How the slides, the site and the notes fit together" | — | — |

**M0 proposal.** A short Ch. 1 deck of about 17–24 slides, listed as the first row of the index deck. Reason: the eleven scenes carry two computed answers and two drawn models; squeezed into a one-slide index they would be lost. With the chapters numbered as in the textbook, no deck is Ch. 0, so the index deck takes the title `EE 312 · Ch. 0 · Lecture Slides`, the same convention as the EE 304 index deck.


## Chapter 2 · Signals and linear systems (M1)

- **Deck title:** `EE 312 · Ch. 2 · Signals and Linear Systems`; textbook Chapter 2 (PS 2; printed pages 21–100, PDF 42–121). The cover gives the chapter number once.
- **Notes:** `notes/src/c1.js (and its front matter "Course conventions")`. Summary table: notes "Summary of results" and Appendix A.1 (`ca.js`).
- **Decks:** Split proposed at 2.3 | 2.4 (see the deck plan).

### Sections

| Section | Site scenes (teaching) | Gallery · lab · code | Notes h3 headings | PS anchors | Textbook pages |
| --- | --- | --- | --- | --- | --- |
| 2.0 Opening | `m1-open` (1) | — | — (opening) | — | — |
| 2.1 Signals and systems | `m1-signals`, `m1-impulse`, `m1-lti`, `m1-lti-b`, `m1-ex-conv`, `m1-ex-conv-b`, `m1-ex-conv-c` (7) | `m1-real-basics`, `m1-lab-conv`, `m1-code-basics` | Five basic signals; The impulse; Linear time-invariant systems; Signals and systems around us | PS 2.1.3, PS 2.1.4, PS 2.1.5 | 2.1.3: 31–38 (PDF 52–59); 2.1.4: 38–41 (PDF 59–62); 2.1.5: 41–43 (PDF 62–64) |
| 2.2 Fourier series | `m1-fs`, `m1-fs-b`, `m1-ex-fs`, `m1-ex-fs-b`, `m1-fs-lti`, `m1-fs-lti-b` (6) | `m1-real-fs`, `m1-lab-fs`, `m1-code-fs` | The Fourier series; A periodic signal through an LTI system; Periodic signals around us | PS 2.2.1, PS 2.2.2 | 2.2.1: 44–54 (PDF 65–75); 2.2.2: 54–56 (PDF 75–77) |
| 2.3 Fourier transform | `m1-ft`, `m1-ft-b`, `m1-ex-rect`, `m1-ex-rect-b`, `m1-ex-exp`, `m1-ex-exp-b`, `m1-ex-sgn`, `m1-ex-sgn-b`, `m1-ft-props`, `m1-ft-shift`, `m1-ft-shift-b`, `m1-ex-dual`, `m1-ex-dual-b`, `m1-ex-mod`, `m1-ex-mod-b`, `m1-ft-conv`, `m1-ft-conv-b`, `m1-ft-conv-c`, `m1-ft-periodic`, `m1-ft-periodic-b`, `m1-ft-pairs` (21) | `m1-real-ft`, `m1-lab-ft`, `m1-code-ft` | The Fourier transform; Properties of the Fourier transform; Shifts and duality; Convolution and multiplication; Transform of a periodic signal; Fourier transform pairs; Spectra around us | PS 2.3.1, PS 2.3.2, PS 2.3.3, PS 2.3.4 | 2.3.1: 58–64 (PDF 79–85); 2.3.2: 64–78 (PDF 85–99); 2.3.3: 78–81 (PDF 99–102); 2.3.4: 81–85 (PDF 102–106) |
| 2.4 Filters and bandwidth | `m1-filters`, `m1-bw`, `m1-ex-3db`, `m1-ex-3db-b`, `m1-ex-rms`, `m1-ex-rms-b`, `m1-tbp` (7) | `m1-real-bw`, `m1-lab-bw`, `m1-code-bw` | Ideal and practical filters; Bandwidth of a signal; Duration and bandwidth; Bandwidth around us | PS 2.3.1, PS 2.3.2, PS 2.3.4, PS 2.4 | 2.3.1: 58–64 (PDF 79–85); 2.3.2: 64–78 (PDF 85–99); 2.3.4: 81–85 (PDF 102–106); 2.4: 85–89 (PDF 106–110) |
| 2.5 Power and energy | `m1-energy`, `m1-esd`, `m1-esd-b`, `m1-ex-esd`, `m1-ex-esd-b`, `m1-ex-esd-c`, `m1-psd`, `m1-psd-b`, `m1-psd-c`, `m1-ex-psd`, `m1-ex-psd-b` (11) | `m1-real-pe`, `m1-lab-pe`, `m1-code-pe` | Energy and power; Energy spectral density; Power spectral density; Power and energy around us | PS 2.2.3, PS 2.5, PS 2.5.1, PS 2.5.2 | 2.2.3: 56–58 (PDF 77–79); 2.5: 89–95 (PDF 110–116); 2.5.1: 89–92 (PDF 110–113); 2.5.2: 92–95 (PDF 113–116) |
| 2.6 Hilbert transform | `m1-hilbert`, `m1-hilbert-b`, `m1-hilbert-props`, `m1-hilbert-props-b`, `m1-ex-hilbert`, `m1-ex-hilbert-b` (6) | `m1-real-hilbert`, `m1-lab-hilbert`, `m1-code-hilbert` | The Hilbert transform; Properties of the Hilbert transform; The Hilbert transform around us | PS 2.6 | 2.6: 95–98 (PDF 116–119) |
| 2.7 Lowpass and bandpass signals | `m1-bandpass`, `m1-cenv`, `m1-cenv-b`, `m1-cenv-c`, `m1-ex-cenv`, `m1-ex-cenv-b` (6) | `m1-real-bandpass`, `m1-lab-bandpass`, `m1-code-bandpass` | Lowpass and bandpass signals; The complex envelope; Bandpass signals around us | PS 2.6, PS 2.7 | 2.6: 95–98 (PDF 116–119); 2.7: 98–100 (PDF 119–121) |
| 2.8 Summary | `m1-chain`, `m1-quick`, `m1-synth`, `m1-projects` (4) | — | From signal to spectrum; Quick check; Summary of results; Projects to try | — | — |

### Worked examples

Every example appears on the site and in the notes with the same given data and final numbers. The slides keep both.

| Notes | Example | Site scenes | Given data (notes wording) |
| --- | --- | --- | --- |
| Example 2.1 | convolving two pulses | `m1-ex-conv`, `m1-ex-conv-b`, `m1-ex-conv-c` | $x(t)=2\,\Pi(t/2)$, of height $2$ and width $2$, and $h(t)=\Pi(t-\tfrac12)$, of height $1$ and width $1$. |
| Example 2.2 | the series of a pulse train | `m1-ex-fs`, `m1-ex-fs-b` | $x(t)$ has period $T_0=4$ ms. On $\|t\|<2$ ms it is $1$ for $\|t\|<0.5$ ms and $0$ elsewhere. Each pulse has width $\tau=1$ ms, and $f_0=1/T_0=250$ Hz. |
| Example 2.3 | the transform of a pulse | `m1-ex-rect`, `m1-ex-rect-b` | $x(t)=A\,\Pi(t/T)$ with $A=2$ and $T=1$ ms. |
| Example 2.4 | a decaying exponential | `m1-ex-exp`, `m1-ex-exp-b` | $x(t)=e^{-at}u_{-1}(t)$ with $a=2\ \text{s}^{-1}$. |
| Example 2.5 | the sign function | `m1-ex-sgn`, `m1-ex-sgn-b` | $x(t)=\operatorname{sgn}(t)$, which is not absolutely integrable. |
| Example 2.6 | the signal of a flat band | `m1-ex-dual`, `m1-ex-dual-b` | $G(f)=\frac{A}{2W}$ for $\|f\|<W$ and $0$ elsewhere, with $A=1$ and $W=1$ kHz. |
| Example 2.7 | a pulse on a carrier | `m1-ex-mod`, `m1-ex-mod-b` | $g(t)=x(t)\cos(2\pi f_ct)$ with $x(t)=\Pi(t/T)$, $T=1$ ms and $f_c=5$ kHz. |
| Example 2.8 | a 3 dB bandwidth | `m1-ex-3db`, `m1-ex-3db-b` | A filter has $\|H(f)\|=1/\sqrt{1+(f/10^4)^2}$, with $f$ in Hz. |
| Example 2.9 | an RMS bandwidth | `m1-ex-rms`, `m1-ex-rms-b` | $G(f)=1$ for $\|f\|\le100$ Hz and $0$ elsewhere. |
| Example 2.10 | an energy spectrum | `m1-ex-esd`, `m1-ex-esd-b`, `m1-ex-esd-c` | $x(t)=2e^{-4t}u_{-1}(t)$, with $t$ in s. |
| Example 2.11 | power through a filter | `m1-ex-psd`, `m1-ex-psd-b` | $x(t)=4\cos(2\pi\,50t)+2\cos(2\pi\,200t)$ passes $H(f)=1/(1+jf/100)$, with $f$ in Hz. |
| Example 2.12 | the Hilbert transform of a sinc | `m1-ex-hilbert`, `m1-ex-hilbert-b` | $x(t)=3\operatorname{sinc}(4t)$, with $t$ in s and $\operatorname{sinc}(x)=\sin(\pi x)/(\pi x)$. |
| Example 2.13 | in-phase, quadrature and envelope | `m1-ex-cenv`, `m1-ex-cenv-b` | $s(t)=2\cos(4\pi t)\cos(100\pi t+\pi/3)$, with $t$ in s. |

### Results stated without proof

- Transform pairs quoted from the table in `m1-ft-pairs`: $te^{-\alpha t}u_{-1}(t)$, $e^{-\alpha|t|}$, $e^{-\pi t^2}$, the unit step, $\sin(2\pi f_0t)$; sinc, sinc$^2$ and $\Lambda$ by duality, which is shown only for $\Pi\leftrightarrow$ sinc.
- $\Pi*\Pi=\Lambda$ (`m1-ft-conv`, notes "Convolution and multiplication").
- Most entries of the property list in `m1-ft-props`: linearity, differentiation, integration with its $\tfrac12X(0)\delta(f)$ term, conjugation, the two area properties. Time scaling is listed with $1/|a|$ but derived for $a>0$ only (`m1-tbp`). Time reversal is used in `m1-esd-b` but is not in the list.
- Sifting from "hold $x(t_0)$ constant" (`m1-impulse`); the evenness of $\delta$ (`m1-lti-b`).
- The stability and causality tests on $h(t)$ (`m1-lti`).
- Swapping sum and integral, and convergence of the Fourier series (`m1-fs-b`).
- Butterworth and Chebyshev behaviour, named only (`m1-filters`).
- Hilbert transform: the principal-value integral form (`m1-hilbert`); the even/odd property and orthogonality for periodic signals (`m1-hilbert-props`).
- Derived in the notes only: the power of a sinusoid through $\cos^2\theta$ ("Energy and power"); the $n=0$ term of Example 2.2; the area check of Example 2.1.

### Prerequisites

- Outside the course: complex numbers and Euler's formula; trigonometric identities; integrals of exponentials, substitution, $\int\mathrm dx/(a^2+x^2)$; limits and L'Hôpital; decibels; power in $1\ \Omega$.
- From Ch. 1: the system chain and the message $m(t)$, bandwidth $W$. No probability.

### Textbook topics the site and notes do not cover

| Textbook | Topic | Printed pages | Course now | Proposal |
| --- | --- | --- | --- | --- |
| PS 2.1.1 | Time shift, reversal and scaling of a signal, and the order in which to apply them | 21–23 (PDF 42–44) | Used inside convolution and the transform properties, never stated | **Yes**, one slide in 2.1 |
| PS 2.1.2, 2.2.1, 2.3.1 | Even and odd signals, the even–odd split, and the symmetry $X(-f)=X^*(f)$ of a real signal's transform (even real → real even; odd real → imaginary odd); cosine-only and sine-only series | 27–29, 49–52, 62–63 (PDF 48–50, 70–73, 83–84) | Used in passing only | **Yes**, one slide in 2.1, referred back to in 2.2 and 2.3 |
| PS 2.1.2 | Real versus complex signals; causal signals | 24–27 (PDF 45–48) | Partly, through complex exponentials and causal systems | One line |
| PS 2.1.2 | Discrete-time signals and periodicity of a discrete sinusoid | 23–27 (PDF 44–48) | Not covered | No: the sibling digital course covers sampling |
| PS 2.1.3 | Scaling of the impulse, $\delta(at)=\delta(t)/\lvert a\rvert$; the step as the integral of the impulse; impulse derivatives | 34–37 (PDF 55–58) | Unit area, sifting and shift only | One line for scaling and $u_{-1}'=\delta$; no slide for derivatives |
| PS 2.1.4 | Linearity as additivity and homogeneity, with a test for a nonlinear system | 38–41 (PDF 59–62) | One-sentence definition | One line |
| PS 2.2.1 | Existence conditions of the Fourier series; the $a_n$, $b_n$ form | 45, 49–52 (PDF 66, 70–73) | Amplitude–phase form only | One line |
| PS 2.3.2 | Differentiation in frequency, $t\,x(t)\leftrightarrow\frac{j}{2\pi}\frac{\mathrm d}{\mathrm df}X(f)$; moments; Parseval for two signals | 71–76 (PDF 92–97) | Rayleigh and the area property only | One line for differentiation in frequency; no slide for the rest |
| PS 2.4 | Digital filter specification, FIR and IIR, equiripple design | 85–88 (PDF 106–109) | Analog filter terms only | No: signal-processing material outside the course |

## Chapter 3 · Amplitude modulation (M2)

- **Deck title:** `EE 312 · Ch. 3 · Amplitude Modulation`; textbook Chapter 3 (PS 3; printed pages 117–150, PDF 138–171). The cover gives the chapter number once.
- **Notes:** `notes/src/c2.js`. Summary table: notes "Summary of results" and Appendix A.2 (`ca.js`).
- **Decks:** One deck.

### Sections

| Section | Site scenes (teaching) | Gallery · lab · code | Notes h3 headings | PS anchors | Textbook pages |
| --- | --- | --- | --- | --- | --- |
| 3.0 Opening | `m2-open` (1) | — | — (opening) | PS 3.1 | 3.1: 118–119 (PDF 139–140) |
| 3.1 Introduction to modulation | `m2-intro`, `m2-shift` (2) | — | The carrier; Moving a spectrum | PS 2.3.2, PS 3.1, PS 3.2.1 | 2.3.2: 64–78 (PDF 85–99); 3.1: 118–119 (PDF 139–140); 3.2.1: 119–126 (PDF 140–147) |
| 3.2 Double-sideband suppressed-carrier AM | `m2-dsb`, `m2-dsb-spec`, `m2-ex-dsb`, `m2-ex-dsb-b`, `m2-dsb-power`, `m2-dsb-demod`, `m2-dsb-sync` (7) | `m2-real-dsb`, `m2-lab-dsb`, `m2-code-dsb` | The DSB-SC wave; The DSB-SC spectrum; The power of a DSB-SC wave; Coherent demodulation; Carrier synchronisation; Products around us | PS 3.2.1 | 3.2.1: 119–126 (PDF 140–147) |
| 3.3 Conventional AM | `m2-am`, `m2-am-env`, `m2-am-spec`, `m2-am-power`, `m2-am-eff`, `m2-am-index`, `m2-ex-am`, `m2-ex-am-b` (8) | `m2-real-am`, `m2-lab-am`, `m2-code-am` | The conventional AM wave; The envelope detector; The conventional AM spectrum; Power of a conventional AM wave; Efficiency; Reading the index from the wave; Conventional AM around us | PS 3.2.2 | 3.2.2: 126–132 (PDF 147–153) |
| 3.4 Single-sideband AM | `m2-ssb`, `m2-ssb-hilbert`, `m2-ssb-hilbert-b`, `m2-ssb-tone`, `m2-ssb-tone-b`, `m2-ssb-demod`, `m2-ssb-demod-b` (7) | `m2-real-ssb`, `m2-lab-ssb`, `m2-code-ssb` | One sideband is enough; The SSB wave in time; Demodulating SSB; Single sideband around us | PS 2.6, PS 3.2.3 | 2.6: 95–98 (PDF 116–119); 3.2.3: 132–134 (PDF 153–155) |
| 3.5 Vestigial-sideband AM | `m2-vsb`, `m2-vsb-cond`, `m2-vsb-cond-b`, `m2-ex-vsb`, `m2-ex-vsb-b`, `m2-ex-vsb-c` (6) | `m2-real-vsb`, `m2-lab-vsb`, `m2-code-vsb` | The VSB wave; The VSB filter condition; Vestigial sideband around us | PS 3.2.4 | 3.2.4: 134–137 (PDF 155–158) |
| 3.6 Modulators and demodulators | `m2-powerlaw`, `m2-powerlaw-b`, `m2-switching`, `m2-switching-b`, `m2-balanced`, `m2-ring`, `m2-env-rc`, `m2-ex-rc`, `m2-ex-rc-b`, `m2-demods` (10) | `m2-real-mod`, `m2-lab-mod`, `m2-code-mod` | The power-law modulator; The switching modulator; The balanced modulator; The ring modulator; The RC of an envelope detector; Demodulating each kind of AM; Modulators around us | PS 3.3 | 3.3: 137–144 (PDF 158–165) |
| 3.7 Multiplexing | `m2-fdm`, `m2-qcm`, `m2-qcm-demod`, `m2-ex-qcm`, `m2-ex-qcm-b` (5) | `m2-real-mux`, `m2-lab-mux`, `m2-code-mux` | Frequency-division multiplexing; Quadrature-carrier multiplexing; Demodulating QCM; Multiplexing around us | PS 3.4, PS 3.4.1, PS 3.4.2 | 3.4: 144–146 (PDF 165–167); 3.4.1: 144–145 (PDF 165–166); 3.4.2: 145–146 (PDF 166–167) |
| 3.8 AM radio broadcasting | `m2-superhet`, `m2-image`, `m2-ex-superhet`, `m2-ex-superhet-b` (4) | `m2-real-radio`, `m2-lab-radio`, `m2-code-radio` | The superheterodyne receiver; The image frequency; Radio receivers around us | PS 3.5 | 3.5: 146–149 (PDF 167–170) |
| 3.9 Summary | `m2-chain`, `m2-quick`, `m2-synth`, `m2-projects` (4) | — | The AM family; Quick check; Summary of results; Projects to try | — | — |

### Worked examples

Every example appears on the site and in the notes with the same given data and final numbers. The slides keep both.

| Notes | Example | Site scenes | Given data (notes wording) |
| --- | --- | --- | --- |
| Example 3.1 | DSB-SC with one tone | `m2-ex-dsb`, `m2-ex-dsb-b` | $m(t)=2\cos(2\pi\,1000\,t)$, $A_c=5$ and $f_c=10$ kHz. |
| Example 3.2 | an AM wave written out | `m2-ex-am`, `m2-ex-am-b` | $u(t)=3\cos(2\pi\,19\,000\,t)+20\cos(2\pi\,20\,000\,t)+3\cos(2\pi\,21\,000\,t)$. |
| Example 3.3 | SSB with one tone | `m2-ssb-tone`, `m2-ssb-tone-b` | $m(t)=\cos(2\pi f_mt)$ with $f_m=2$ kHz, $A_c=3$ and $f_c=10$ kHz. |
| Example 3.4 | a filter after a product modulator | `m2-ex-vsb`, `m2-ex-vsb-b`, `m2-ex-vsb-c` | $m(t)=\cos(2\pi\,200\,t)+\cos(2\pi\,400\,t)+\cos(2\pi\,700\,t)$ multiplies $\cos(2\pi\,5000\,t)$. An ideal filter then passes $\|f\|\ge4.7$ kHz. The receiver multiplies by $4\cos(2\pi f_ct)$ and lowpass filters. |
| Example 3.5 | choosing a detector RC | `m2-ex-rc`, `m2-ex-rc-b` | An AM receiver detects a wave with $f_c=800$ kHz and audio up to $W=4$ kHz. The capacitor is $C=10$ nF. |
| Example 3.6 | crosstalk in QCM | `m2-ex-qcm`, `m2-ex-qcm-b` | A QCM wave has $A_c=2$, $m_1(t)=3\cos(2\pi\,1000\,t)$ and $m_2(t)=2\cos(2\pi\,3000\,t)$. The receiver for $m_1$ multiplies by $\cos(2\pi f_ct+\phi)$ with $\phi=15^\circ$ and lowpass filters. |
| Example 3.7 | planning a receiver | `m2-ex-superhet`, `m2-ex-superhet-b` | An AM receiver with $f_{IF}=455$ kHz covers $540$ to $1600$ kHz and is tuned to $1200$ kHz. |

### Results stated without proof

- Time-average arguments: $m^2(t)\cos(4\pi f_ct)$ averages to zero (`m2-dsb-power`); $\cos^2$ averages to $\tfrac12$ and the message has zero mean (`m2-am-power`). No bound on $f_c$ against $W$ is stated.
- Equal power of $m$ and $\hat m$ with no cross term, used for the SSB power (`m2-ssb-tone-b`, Example 3.3 check).
- Device models: the diode as a square law (`m2-powerlaw`), the diode as a switch when $A_c\gg|m|$ (`m2-switching`), the ring modulator (`m2-ring`), ideal matched branches (`m2-balanced`).
- Detector design: $1/f_c\ll RC\ll1/W$ (`m2-env-rc`, Example 3.5).
- Receiver facts: $f_{IF}=455$ kHz, an IF width of about $10$ kHz, and the design rule $B_c<B_{RF}<2f_{IF}$ (`m2-superhet`, `m2-image`).
- The VSB filter shape "half at $f_c$, odd about it" meets the condition (`m2-vsb-cond-b`); sufficiency is not shown.
- Costas loop, squaring loop and pilot are named and left to Ch. 4 (`m2-dsb-sync`, `m2-demods`).
- Derived in the notes only: why $1+am_n\ge0$ and $\eta\le1/3$ for one tone; the QCM crosstalk power ratio; the full expansion of $U(f)$ for SSB.

### Prerequisites

- From Ch. 2: the frequency-shift (modulation) property and Example 2.7 (`m1-ft-shift`, `m1-ex-mod`); cosine and exponential pairs and sifting (`m1-ft-pairs`, `m1-ft-periodic`, `m1-impulse`); $X(-f)=X^*(f)$ and the conjugate property (`m1-ft`, `m1-ft-props`); the area property (`m1-ft-props`); sgn and the step (`m1-signals`, `m1-ex-sgn`).
- From Ch. 2: the Hilbert transform and its properties (`m1-hilbert`, `m1-hilbert-props`); the analytic signal and the complex envelope (`m1-cenv`); power of periodic signals (`m1-energy`, `m1-psd-b`); bandwidth and ideal filters (`m1-bw`, `m1-filters`); Fourier series (`m1-fs`) for the switching modulator.
- Outside: product-to-sum identities, RC discharge, the diode as a rectifier.

### Textbook topics the site and notes do not cover

| Textbook | Topic | Printed pages | Course now | Proposal |
| --- | --- | --- | --- | --- |
| PS 3 App. 3A | SSB wave derived by filtering a DSB wave | 149–150 (PDF 170–171) | Same result reached through the analytic signal (`m2-ssb-hilbert`) | No |

## Chapter 4 · Angle modulation (M3)

- **Deck title:** `EE 312 · Ch. 4 · Angle Modulation`; textbook Chapter 4 (PS 4; printed pages 161–181, PDF 182–202). The cover gives the chapter number once.
- **Notes:** `notes/src/c3.js`. Summary table: notes "Summary of results" and Appendix A.3 (`ca.js`).
- **Decks:** One deck.

### Sections

| Section | Site scenes (teaching) | Gallery · lab · code | Notes h3 headings | PS anchors | Textbook pages |
| --- | --- | --- | --- | --- | --- |
| 4.0 Opening | `m3-open` (1) | — | — (opening) | — | — |
| 4.1 Representation of FM and PM | `m3-angle`, `m3-pmfm`, `m3-link`, `m3-dev`, `m3-tone`, `m3-tone-b`, `m3-ex-fm`, `m3-ex-fm-b`, `m3-ex-fm-c`, `m3-narrow`, `m3-ex-nb`, `m3-ex-nb-b` (12) | `m3-real-angle`, `m3-lab-angle`, `m3-code-angle` | The angle of a carrier; Phase and frequency modulation; FM and PM as one family; Deviation and the modulation index; A tone in PM and FM; Narrowband angle modulation; Angle modulation around us | PS 4.1 | 4.1: 161–166 (PDF 182–187) |
| 4.2 Angle modulation by a tone | `m3-bessel`, `m3-bessel-b`, `m3-bessel-fn`, `m3-bessel-fn-b`, `m3-power`, `m3-effbw`, `m3-ex-bes`, `m3-ex-bes-b`, `m3-ex-bes-c`, `m3-fmpm-bw` (10) | `m3-real-bessel`, `m3-lab-bessel`, `m3-code-bessel` | A tone gives lines; Bessel functions; The power stays the same; Effective bandwidth of a tone; Tone frequency in FM and PM; Line spectra around us | PS 4.2.1 | 4.2.1: 166–170 (PDF 187–191) |
| 4.3 Angle modulation by an arbitrary message | `m3-carson`, `m3-wideband`, `m3-ex-dc`, `m3-ex-dc-b`, `m3-ex-sq`, `m3-ex-sq-b`, `m3-ex-sq-c` (7) | `m3-real-carson`, `m3-lab-carson`, `m3-code-carson` | Carson's rule for any message; Narrowband and wideband; Carson's rule around us | PS 4.2.2 | 4.2.2: 170–171 (PDF 191–192) |
| 4.4 Modulators and demodulators | `m3-vco`, `m3-indirect`, `m3-ex-arm`, `m3-ex-arm-b`, `m3-ex-dbl`, `m3-ex-dbl-b`, `m3-disc`, `m3-balanced`, `m3-pll`, `m3-pll-cmp`, `m3-pll-b`, `m3-pll-c` (12) | `m3-real-mod`, `m3-lab-demod`, `m3-code-mod` | Direct FM: the varactor VCO; Indirect FM; FM to AM: the discriminator; The balanced discriminator; The phase-locked loop; Modulators and demodulators around us | PS 4.3 | 4.3: 171–179 (PDF 192–200) |
| 4.5 FM radio broadcasting | `m3-fmband`, `m3-fmrx`, `m3-ex-fmrx`, `m3-limiter`, `m3-limiter-b`, `m3-stereo`, `m3-stereo-rx`, `m3-ex-stereo`, `m3-ex-stereo-b` (9) | `m3-real-fm`, `m3-lab-stereo`, `m3-code-fm` | The FM broadcast band; The FM superheterodyne receiver; The limiter; FM stereo: the composite signal; FM stereo: the decoder; FM broadcasting around us | PS 4.4 | 4.4: 179–181 (PDF 200–202) |
| 4.6 Summary | `m3-chain`, `m3-quick`, `m3-synth`, `m3-projects` (4) | — | AM and FM compared; Quick check; Summary of results; Projects to try | — | — |

### Worked examples

Every example appears on the site and in the notes with the same given data and final numbers. The slides keep both.

| Notes | Example | Site scenes | Given data (notes wording) |
| --- | --- | --- | --- |
| Example 4.1 | an FM wave from two tones | `m3-ex-fm`, `m3-ex-fm-b`, `m3-ex-fm-c` | $m(t)=\cos(6000\pi t)+4\sin(3000\pi t)$ V frequency-modulates a carrier of amplitude $50$ V at $f_c=2$ MHz, with $\beta=2$. |
| Example 4.2 | a narrowband wave | `m3-ex-nb`, `m3-ex-nb-b` | $s(t)=20\cos\big(2\pi f_ct+0.5\sin(1500\pi t)\cos(1500\pi t)\big)$ with $f_c=500$ kHz, read as FM. |
| Example 4.3 | the strong lines of an FM wave | `m3-ex-bes`, `m3-ex-bes-b`, `m3-ex-bes-c` | The carrier $50\cos(2\pi\,10^7t)$ is frequency-modulated by $m(t)=4\cos(2\pi\,5000\,t)$ with $\Delta f_{\max}=7.5$ kHz. |
| Example 4.4 | a message with a mean | `m3-ex-dc`, `m3-ex-dc-b` | $m(t)=6\cos^2(2000\pi t)$ V frequency-modulates $c(t)=100\cos(2\pi f_ct)$ with $\beta=3$. |
| Example 4.5 | a square-wave message | `m3-ex-sq`, `m3-ex-sq-b`, `m3-ex-sq-c` | A square wave $m(t)=\pm1$ of period $T=1$ ms gives $u(t)=10\cos\big(2\pi f_ct+\phi(t)\big)$, with $\phi(t)=2\pi(4000)\int^tm(\tau)\,\mathrm{d}\tau$ of zero mean. |
| Example 4.6 | an Armstrong transmitter | `m3-ex-arm`, `m3-ex-arm-b` | A narrowband FM stage at $f_{c1}=100$ kHz has $\Delta f_1=25$ Hz. The transmitter must reach $f_c=96$ MHz with $\Delta f=75$ kHz, for audio from $50$ Hz to $15$ kHz. A down-converting mixer follows the multiplier. |
| Example 4.7 | a square-law doubler | `m3-ex-dbl`, `m3-ex-dbl-b` | The wave $s(t)=4\cos\big(2\pi(1.5\times10^6)t+1.5\sin(2\pi\,5000\,t)\big)$ enters the square law $y(t)=2s^2(t)$. An ideal bandpass filter at $3.01$ MHz, $6$ kHz wide, gives $z(t)$. |
| Example 4.8 | tuning an FM receiver | `m3-ex-fmrx` | A receiver with $f_{IF}=10.7$ MHz and its oscillator above the station tunes to $98.1$ MHz. |
| Example 4.9 | a stereo composite | `m3-ex-stereo`, `m3-ex-stereo-b` | A stereo transmitter sends $m_L(t)=\cos(2\pi\,2000\,t)$ and $m_R(t)=\cos(2\pi\,5000\,t)$, with a pilot $0.2\cos(2\pi\,19000\,t)$. |

### Results stated without proof

- Bessel values and zeros: $J_3(2)=0.129$, the $J_n(1.5)$ and $J_n(3)$ values, the zeros $2.405$ and $5.520$ (`m3-bessel-b`, `m3-ex-bes-b`, `m3-ex-dbl`, `m3-power`).
- The small-index form $J_n(\beta)\approx\beta^n/(2^nn!)$ beyond $n=0,1$ (`m3-bessel-fn-b`).
- Carson's rule: the tone version rests on a numerical power count (`m3-effbw`); for a general message it is a rule of thumb (`m3-carson`).
- The frequency multiplier for general $n$ (`m3-indirect`); only $n=2$ is worked (Example 4.7).
- The quasi-static view of the discriminator (`m3-disc`); the flatness of the balanced discriminator (`m3-balanced`).
- PLL: the small-error linearisation and the large-loop-gain condition (`m3-pll-b`, `m3-pll-c`); lock and capture are not treated.
- The limiter output series beyond its first coefficient $4/\pi$ (`m3-limiter`).
- Broadcast standards: the FM band, channel spacing, $75$ kHz deviation, $10.7$ MHz IF, the $19/38$ kHz stereo frequencies, the $50/75\ \mu$s time constants.
- Derived in the notes only: the $J_1$ integral; the symmetry argument for the limiter harmonics; the substitution in the balanced discriminator.

### Prerequisites

- From Ch. 2: Fourier series and Parseval (`m1-fs`, `m1-psd-b`); transform pairs and the derivative property (`m1-ft-pairs`, `m1-ft-props`); bandwidth (`m1-bw`); the complex envelope (`m1-cenv`).
- From Ch. 3: DSB-SC and its coherent receiver (`m2-dsb`, `m2-dsb-demod`); AM and the envelope detector (`m2-am`, `m2-am-env`); square-law and switching devices (`m2-powerlaw`, `m2-switching`); the superheterodyne receiver and the image (`m2-superhet`, `m2-image`). `m2-dsb-sync` points forward to the PLL.
- Outside: Taylor series, LC resonance, decibels. Bessel functions are introduced here from zero.

### Textbook topics the site and notes do not cover

| Textbook | Topic | Printed pages | Course now | Proposal |
| --- | --- | --- | --- | --- |
| PS 4.3 | A modulator cannot be linear and time-invariant, because it creates new frequencies | 171 (PDF 192) | Not stated | One line at the start of 4.4 |
| PS 4.3 | Reactance-tube modulator | 172 (PDF 193) | Not covered; the varactor VCO is | No |

## Chapter 5 · Probability and random processes (M4)

- **Deck title:** `EE 312 · Ch. 5 · Probability and Random Processes`; textbook Chapter 5 (PS 5; printed pages 190–235, PDF 211–256). The cover gives the chapter number once.
- **Notes:** `notes/src/c4.js`. Summary table: notes "Summary of results" and Appendix A.4 (`ca.js`).
- **Decks:** Cut prepared at 5.3 | 5.4; decide after the first half is counted.

### Sections

| Section | Site scenes (teaching) | Gallery · lab · code | Notes h3 headings | PS anchors | Textbook pages |
| --- | --- | --- | --- | --- | --- |
| 5.0 Opening | `m4-open` (1) | — | — (opening) | — | — |
| 5.1 Review of probability | `m4-prob`, `m4-bayes`, `m4-ex-bsc`, `m4-ex-bsc-b`, `m4-rv`, `m4-gauss`, `m4-ex-gauss`, `m4-ex-gauss-b`, `m4-func`, `m4-func-b`, `m4-joint`, `m4-ex-cov`, `m4-ex-cov-b`, `m4-clt` (14) | `m4-real-prob`, `m4-lab-prob`, `m4-code-prob` | Probability and conditional probability; Total probability and Bayes' rule; Random variables, CDF and PDF; The Gaussian random variable and $Q(x)$; A function of a random variable; Two random variables; Sums of random variables; Random variables around us | PS 5.1.1, PS 5.1.2, PS 5.1.3, PS 5.1.4, PS 5.1.5, PS 5.1.6 | 5.1.1: 190–191 (PDF 211–212); 5.1.2: 191–194 (PDF 212–215); 5.1.3: 194–201 (PDF 215–222); 5.1.4: 201–203 (PDF 222–224); 5.1.5: 203–208 (PDF 224–229); 5.1.6: 208–209 (PDF 229–230) |
| 5.2 Random processes and their averages | `m4-rp`, `m4-mean`, `m4-ex-phase`, `m4-ex-phase-b`, `m4-ex-amp`, `m4-ex-amp-b` (6) | `m4-real-rp`, `m4-lab-rp`, `m4-code-rp` | Random processes; Mean and autocorrelation; Random processes around us | PS 5.2, PS 5.2.1 | 5.2: 209–212 (PDF 230–233); 5.2.1: 212–215 (PDF 233–236) |
| 5.3 Stationary processes and two processes | `m4-wss`, `m4-acf-props`, `m4-cyclo`, `m4-ergodic`, `m4-ex-disc`, `m4-ex-disc-b`, `m4-cross`, `m4-sum-acf`, `m4-ex-quad`, `m4-ex-quad-b` (10) | `m4-real-wss`, `m4-lab-wss`, `m4-code-wss` | Stationary processes; Properties of the autocorrelation; Cyclostationary processes; Time averages and ergodicity; Two random processes; The sum of two processes; Stationary processes around us | PS 5.2.2, PS 5.2.3 | 5.2.2: 215–217 (PDF 236–238); 5.2.3: 217–218 (PDF 238–239) |
| 5.4 LTI systems and the power spectrum | `m4-lti-mean`, `m4-lti-xcorr`, `m4-lti-acf`, `m4-psd`, `m4-psd-lti`, `m4-psd-sum`, `m4-ex-integ`, `m4-ex-integ-b`, `m4-ex-integ-c` (9) | `m4-real-psd`, `m4-lab-psd`, `m4-code-psd` | A process through an LTI system; Input-output cross-correlation; Autocorrelation of the output; Power spectral density; Power spectra through an LTI system; Power spectrum of a sum; Power spectra around us | PS 5.2.4, PS 5.2.5, PS 5.2.6 | 5.2.4: 218–220 (PDF 239–241); 5.2.5: 220–225 (PDF 241–246); 5.2.6: 225–226 (PDF 246–247) |
| 5.5 Gaussian and white processes | `m4-gproc`, `m4-ex-gproc`, `m4-ex-gproc-b`, `m4-thermal`, `m4-white`, `m4-ex-white`, `m4-ex-white-b` (7) | `m4-real-white`, `m4-lab-white`, `m4-code-white` | Gaussian processes; Thermal noise; White processes; White and Gaussian noise around us | PS 5.3.1, PS 5.3.2, PS 5.3.3 | 5.3.1: 226–228 (PDF 247–249); 5.3.2: 228–230 (PDF 249–251); 5.3.3: 230–235 (PDF 251–256) |
| 5.6 Filtered noise and bandpass noise | `m4-filtered`, `m4-ex-rc`, `m4-ex-rc-b`, `m4-bpnoise`, `m4-iq-psd`, `m4-iq-psd-b`, `m4-ex-bpf`, `m4-ex-bpf-b`, `m4-ex-bpf-c` (9) | `m4-real-bp`, `m4-lab-bp`, `m4-code-bp` | Filtered noise and noise bandwidth; Bandpass noise; Spectra of the in-phase and quadrature parts; Bandpass noise around us | PS 5.3.3 | 5.3.3: 230–235 (PDF 251–256) |
| 5.7 Summary | `m4-chain`, `m4-quick`, `m4-synth`, `m4-projects` (4) | — | The noise chain; Quick check; Summary of results; Projects to try | — | — |

### Worked examples

Every example appears on the site and in the notes with the same given data and final numbers. The slides keep both.

| Notes | Example | Site scenes | Given data (notes wording) |
| --- | --- | --- | --- |
| Example 5.1 | a binary channel | `m4-ex-bsc`, `m4-ex-bsc-b` | $P(X=0)=0.4$ and $P(X=1)=0.6$. A $0$ is received as $1$ with probability $0.02$. A $1$ is received as $0$ with probability $0.05$. |
| Example 5.2 | Gaussian probabilities | `m4-ex-gauss`, `m4-ex-gauss-b` | A sensor voltage is $X\sim\mathcal N(2,9)$, in volts. |
| Example 5.3 | covariance of two sums | `m4-ex-cov`, `m4-ex-cov-b` | $X\sim\mathcal N(2,1)$ and $Y\sim\mathcal N(-1,4)$ are independent. Let $Z=X+Y$ and $W=2X-Y$. |
| Example 5.4 | a random-phase sinusoid | `m4-ex-phase`, `m4-ex-phase-b` | $X(t)=3\cos(2\pi 60t+\Theta)$ V, with $\Theta$ uniform on $[0,2\pi)$. |
| Example 5.5 | random amplitude and phase | `m4-ex-amp`, `m4-ex-amp-b` | $X(t)=A\cos(2\pi 50t+\Theta)$. $A$ is uniform on $[0,2]$, $\Theta$ is uniform on $[0,2\pi)$, and the two are independent. |
| Example 5.6 | a discrete random phase | `m4-ex-disc`, `m4-ex-disc-b` | $X(t)=2\cos(20\pi t+\Theta)$, with $\Theta$ one of $0$, $\tfrac\pi2$, $\pi$, $\tfrac{3\pi}2$, each with probability $\tfrac14$. |
| Example 5.7 | a quadrature sum | `m4-ex-quad`, `m4-ex-quad-b` | $Z(t)=X\cos(50\pi t)+Y\sin(50\pi t)$. $X$ and $Y$ have zero mean and variance $4$, and they are uncorrelated. |
| Example 5.8 | a moving average | `m4-ex-integ`, `m4-ex-integ-b`, `m4-ex-integ-c` | $X(t)$ is WSS with zero mean and $R_X(\tau)=4\Lambda(\tau/T)$ V$^2$, a triangle of height $4$ and half-width $T=1$ ms. $Y(t)=\frac1T\int_{t-T}^{t}X(s)\,\mathrm{d}s$. |
| Example 5.9 | two samples of a Gaussian process | `m4-ex-gproc`, `m4-ex-gproc-b` | $X(t)$ is a WSS Gaussian process with $m_X=1$ and $R_X(\tau)=1+4e^{-2\|\tau\|}$. |
| Example 5.10 | white noise through a lowpass filter | `m4-ex-white`, `m4-ex-white-b` | White Gaussian noise with $N_0/2=10^{-8}$ W/Hz enters an ideal lowpass filter with $\|H(f)\|=1$ for $\|f\|<W=5$ kHz. The output $Y$ is a voltage across $1\ \Omega$. |
| Example 5.11 | noise through an RC filter | `m4-ex-rc`, `m4-ex-rc-b` | White noise with $N_0/2=10^{-9}$ W/Hz enters an RC lowpass, $H(f)=\frac{1}{1+j2\pi fRC}$, with $R=1$ k$\Omega$ and $C=0.1\ \mu$F. |
| Example 5.12 | a sloped bandpass spectrum | `m4-ex-bpf`, `m4-ex-bpf-b`, `m4-ex-bpf-c` | Bandpass noise has $S_n(f)=\frac{N_0}{2}\cdot\frac{\|f\|-f_c+W}{2W}$ for $f_c-W\le\|f\|\le f_c+W$, and $0$ elsewhere. $N_0/2=10^{-8}$ W/Hz, $f_c=1$ MHz and $W=10$ kHz. |

### Results stated without proof

- Normalisation of the Gaussian density and every $Q(x)$ value used; no $Q$ table is shown (`m4-gauss`, `m4-ex-gauss`, `m4-ex-gproc-b`).
- The law of large numbers and the central limit theorem (`m4-clt`).
- $|\rho|\le1$; jointly Gaussian and uncorrelated implies independent (`m4-joint`).
- The three Gaussian-process properties (`m4-gproc`).
- Wiener–Khinchin taken as the definition of the power spectrum, and $S_X(f)\ge0$ (`m4-psd`).
- The thermal-noise spectrum and $N_0=kT$ (`m4-thermal`).
- Bandpass-noise properties: zero mean, joint stationarity, joint Gaussianity, independence of $n_I$ and $n_Q$ for a symmetric band (`m4-bpnoise`).
- Exchanging expectation and integral for a process through an LTI system (`m4-lti-mean`, `m4-lti-xcorr`, `m4-lti-acf`).
- Ergodicity: two examples, no general test (`m4-ergodic`).
- Derived in the notes only: the transform of $e^{-a|\tau|}$ used in Example 5.9; standardisation of a Gaussian; $B_{neq}=(\pi/2)f_{3\text{dB}}$ for the RC filter.

### Prerequisites

- From Ch. 2: impulse, convolution and LTI systems (`m1-impulse`, `m1-lti`); $H(f)$ and the RC lowpass (`m1-filters`, `m1-ex-3db`); transform pairs, including $e^{-a|\tau|}$ (`m1-ft-pairs`, `m1-ex-esd`); autocorrelation and energy spectrum (`m1-esd`); power spectrum (`m1-psd`); in-phase and quadrature parts (`m1-bandpass`, `m1-cenv`).
- From Ch. 3: mixing and lowpass filtering (`m2-shift`, `m2-dsb-demod`) to extract $n_I$ and $n_Q$. Ch. 4 is not used.
- Outside: a first probability course (`m4-prob` points to it), binomial coefficients, the arctan integral.

### Textbook topics the site and notes do not cover

| Textbook | Topic | Printed pages | Course now | Proposal |
| --- | --- | --- | --- | --- |
| PS 5.1.3 | Named random variables with mean and variance: Bernoulli, binomial, uniform (Gaussian is covered) | 196–197, 203 (PDF 217–218, 224) | Used in examples, never collected | **Yes**, one table slide in 5.1 |
| PS 5.1.5 | Rayleigh envelope and uniform phase of two independent Gaussians | 205–208 (PDF 226–229) | Density quoted in captions only; used again in Ch. 6 | **Yes**, one slide stating the result, no Jacobian derivation |
| PS 5.1.3 | Bounds on $Q(x)$ and a table of values | 199–200 (PDF 220–221) | Definition and $Q(-x)=1-Q(x)$ only | One line; the values used in examples are given on their slides |
| PS 5.1.4 | Density of $g(X)$ for a general function | 201 (PDF 222) | Linear case only | One line |
| PS 5.1.5 | Conditional density; jointly Gaussian density and its properties | 204, 208 (PDF 225, 229) | Conditional probability of events; scatter plot | One line each |

## Chapter 6 · Effect of noise on analog communication systems (M5)

- **Deck title:** `EE 312 · Ch. 6 · Effect of Noise on Analog Communication Systems`; textbook Chapter 6 (PS 6; printed pages 255–287, PDF 276–308). The cover gives the chapter number once.
- **Notes:** `notes/src/c5.js`. Summary table: notes "Summary of results" and Appendix A.5 (`ca.js`).
- **Decks:** Cut prepared at 6.3 | 6.4; decide after the first half is counted.

### Sections

| Section | Site scenes (teaching) | Gallery · lab · code | Notes h3 headings | PS anchors | Textbook pages |
| --- | --- | --- | --- | --- | --- |
| 6.0 Opening | `m5-open` (1) | — | — (opening) | — | — |
| 6.1 Noise in baseband and DSB-SC systems | `m5-model`, `m5-baseband`, `m5-ex-base`, `m5-ex-base-b`, `m5-dsb-rx`, `m5-dsb-snr`, `m5-dsb-snr-b`, `m5-ex-dsb`, `m5-ex-dsb-b`, `m5-ex-dsb-c` (10) | `m5-real-dsb`, `m5-lab-dsb`, `m5-code-dsb` | The receiver and its noise; Noise in a baseband system; The DSB-SC receiver with noise; Output SNR of DSB-SC; Baseband and DSB-SC noise around us | PS 6.1, PS 6.1.1, PS 6.1.2, PS 6.2 | 6.1: 255–256 (PDF 276–277); 6.1.1: 256–258 (PDF 277–279); 6.1.2: 256–258 (PDF 277–279); 6.2: 263–271 (PDF 284–292) |
| 6.2 Noise in SSB and conventional AM | `m5-ssb`, `m5-ssb-snr`, `m5-am-coh`, `m5-am-eta`, `m5-am-env`, `m5-am-thresh`, `m5-ex-power`, `m5-ex-power-b`, `m5-ex-power-c` (9) | `m5-real-am`, `m5-lab-am`, `m5-code-am` | The SSB receiver with noise; Output SNR of SSB; Conventional AM, coherent detection; The efficiency of conventional AM; The envelope detector at high SNR; The envelope detector at low SNR; SSB and AM noise around us | PS 6.1.3, PS 6.1.4 | 6.1.3: 258–259 (PDF 279–280); 6.1.4: 259–263 (PDF 280–284) |
| 6.3 Noise in angle modulation | `m5-angle-rx`, `m5-angle-rx-b`, `m5-angle-noise`, `m5-angle-noise-b`, `m5-fm-psd`, `m5-fm-power`, `m5-fm-snr`, `m5-fm-snr-b`, `m5-bw-trade`, `m5-ex-fm`, `m5-ex-fm-b` (11) | `m5-real-fm`, `m5-lab-fm`, `m5-code-fm` | The angle receiver with noise; The phase noise; Output noise spectra of PM and FM; Output noise and signal power; Output SNR of PM and FM; Bandwidth for SNR; Noise in angle modulation around us | PS 6.2 | 6.2: 263–271 (PDF 284–292) |
| 6.4 Threshold, pre-emphasis and de-emphasis | `m5-threshold`, `m5-thresh-design`, `m5-ex-thresh`, `m5-ex-thresh-b`, `m5-preemph`, `m5-preemph-gain`, `m5-ex-preemph`, `m5-ex-preemph-b` (8) | `m5-real-pre`, `m5-lab-thresh`, `m5-code-thresh` | The threshold effect in FM; Designing at the threshold; Pre-emphasis and de-emphasis; The gain of de-emphasis; Threshold and pre-emphasis around us | PS 6.2.1, PS 6.2.2 | 6.2.1: 271–274 (PDF 292–295); 6.2.2: 274–277 (PDF 295–298) |
| 6.5 Comparison of analog modulation systems | `m5-cmp-bw`, `m5-cmp-snr`, `m5-cmp-impl`, `m5-ex-cmp`, `m5-ex-cmp-b` (5) | `m5-real-cmp`, `m5-lab-cmp`, `m5-code-cmp` | Bandwidth efficiency; Power efficiency; Ease of implementation; Comparing systems around us | PS 6.3 | 6.3: 277–278 (PDF 298–299) |
| 6.6 Thermal noise, noise figure and transmission loss | `m5-thermal`, `m5-noise-bw`, `m5-noise-temp`, `m5-noise-fig`, `m5-friis`, `m5-ex-friis`, `m5-ex-friis-b`, `m5-tx-loss`, `m5-lossy-line`, `m5-repeaters`, `m5-ex-rep`, `m5-ex-rep-b`, `m5-ex-rep-c` (13) | `m5-real-loss`, `m5-lab-rep`, `m5-code-loss` | Thermal noise; Noise-equivalent bandwidth; Effective noise temperature; Noise figure; Cascaded amplifiers; Transmission loss; A lossy line and its amplifier; Repeaters; Noise and loss around us | PS 6.4.1, PS 6.4.2, PS 6.4.3, PS 6.4.4 | 6.4.1: 279–280 (PDF 300–301); 6.4.2: 280–283 (PDF 301–304); 6.4.3: 283–284 (PDF 304–305); 6.4.4: 284–287 (PDF 305–308) |
| 6.7 Summary | `m5-chain`, `m5-quick`, `m5-synth`, `m5-projects` (4) | — | The SNR chain; Quick check; Summary of results; Projects to try | — | — |

### Worked examples

Every example appears on the site and in the notes with the same given data and final numbers. The slides keep both.

| Notes | Example | Site scenes | Given data (notes wording) |
| --- | --- | --- | --- |
| Example 6.1 | a baseband link | `m5-ex-base`, `m5-ex-base-b` | A baseband system of width $W=4$ kHz has $N_0=2\times10^{-14}$ W/Hz. The transmitter sends $P_T=200$ W, and the channel attenuates the power by $100$ dB. |
| Example 6.2 | a DSB-SC receiver | `m5-ex-dsb`, `m5-ex-dsb-b`, `m5-ex-dsb-c` | $u(t)=m(t)\cos(2\pi f_ct+\Theta)$ with $R_M(\tau)=4\,\mathrm{sinc}^2(4000\tau)$, where $\mathrm{sinc}(x)=\sin(\pi x)/(\pi x)$. $\Theta$ is uniform and independent of $m(t)$. The bandpass filter is $8$ kHz wide, and $N_0/2=2.5\times10^{-7}$ W/Hz. The receiver multiplies by $\cos(2\pi f_ct+\Theta)$, then keeps $\|f\|<4$ kHz. |
| Example 6.3 | transmitter power for each AM kind | `m5-ex-power`, `m5-ex-power-b`, `m5-ex-power-c` | A message has $R_M(\tau)=8\,\mathrm{sinc}^2(5000\tau)$, with $\mathrm{sinc}(x)=\sin(\pi x)/(\pi x)$, and $\|m(t)\|\le4$. The channel attenuates by $60$ dB and adds noise with $N_0/2=10^{-12}$ W/Hz. |
| Example 6.4 | power for an FM link | `m5-ex-fm`, `m5-ex-fm-b` | A tone with $W=10$ kHz is sent by FM with $\beta_f=4$. The channel attenuates by $70$ dB and adds noise with $N_0/2=10^{-14}$ W/Hz. |
| Example 6.5 | FM design with a threshold | `m5-ex-thresh`, `m5-ex-thresh-b` | A message with $W=5$ kHz and $P_{m_n}=0.25$ is sent by FM in at most $70$ kHz. The channel loses $50$ dB and adds noise with $N_0/2=0.5\times10^{-10}$ W/Hz. |
| Example 6.6 | de-emphasis in an FM receiver | `m5-ex-preemph`, `m5-ex-preemph-b` | An FM receiver with $W=15$ kHz and $\beta_f=4$ carries audio with $P_{m_n}=0.5$. It uses a matched pre-emphasis and de-emphasis pair with $\tau=50\ \mu$s, and works at $(S/N)_b=25$ dB. Take the peak deviation as unchanged by pre-emphasis. |
| Example 6.7 | AM, SSB and FM in one channel | `m5-ex-cmp`, `m5-ex-cmp-b` | A message with $W=8$ kHz and $P_{m_n}=0.2$ is sent with $P_T=5$ kW over a $120$ kHz channel. The loss is $80$ dB, and $N_0/2=10^{-12}$ W/Hz. |
| Example 6.8 | a receiver front end | `m5-ex-friis`, `m5-ex-friis-b` | Three stages are in cascade. A low-noise amplifier (LNA) has $G=20$ dB and $F=1.5$ dB. A mixer has $G=-6$ dB and $F=6$ dB. An IF amplifier has $G=30$ dB and $F=10$ dB. |
| Example 6.9 | a repeatered cable | `m5-ex-rep`, `m5-ex-rep-b`, `m5-ex-rep-c` | A cable of $240$ km loses $1.5$ dB/km. It carries $B=5$ kHz with $N_0=kT_0=4\times10^{-21}$ W/Hz, and needs $(S/N)_o=35$ dB. Every amplifier has $F_a=6$ dB. |

### Results stated without proof

- The FM threshold $(S/N)_{b,\text{th}}=20(\beta+1)$, stated as a measured rule (`m5-threshold`); the click mechanism, qualitative only.
- The envelope-detector threshold near $10$ dB (`m5-am-thresh`, figure caption only).
- The thermal-noise spectrum and the matched-load factor (`m5-thermal`); free-space loss $(4\pi d/\lambda)^2$ (`m5-tx-loss`).
- Friis for three or more stages (only two are derived), with one noise bandwidth for all stages (`m5-friis`); a lossy line at $T_0$ has $F=L$ (`m5-lossy-line`).
- The receiver noise density $N_0=kT_0F$ (`m5-chain`).
- Carried in from earlier chapters, not re-derived: Carson's rule, the PLL, $P_{\hat m}=P_m$, sinc$^2\leftrightarrow\Lambda$.
- Small-argument approximations ($\arctan x\approx x$, $\sqrt{1+\varepsilon}\approx1+\varepsilon/2$) and the slow-phase assumption (`m5-angle-noise`); "pre-emphasis keeps the peak deviation" (`m5-preemph`).
- The cubic $15\beta^3+15\beta^2=10^4$ is solved numerically (Example 6.5); the root is only checked.
- Derived in the notes only: the check lines of Examples 6.3, 6.4, 6.5 and 6.9, and the threshold step of Example 6.6.

### Prerequisites

- From Ch. 2: frequency shift, filters, power spectrum, Hilbert transform and bandpass signals (`m1-ft-shift`, `m1-filters`, `m1-psd`, `m1-hilbert-props`, `m1-cenv`).
- From Ch. 3: every AM form, its power and its receiver (`m2-dsb`, `m2-dsb-power`, `m2-dsb-demod`, `m2-am`, `m2-am-power`, `m2-am-eff`, `m2-am-env`, `m2-ssb-hilbert`, `m2-ssb-demod`).
- From Ch. 4: $k_p$, $k_f$, $\beta$, the power of an angle-modulated wave, Carson's rule, the discriminator, the limiter and the PLL (`m3-dev`, `m3-power`, `m3-carson`, `m3-disc`, `m3-limiter`, `m3-pll`).
- From Ch. 5: white noise and $N_0=kT$ (`m4-white`, `m4-thermal`); the power spectrum through LTI systems (`m4-psd-lti`); sums of uncorrelated processes (`m4-sum-acf`, `m4-psd-sum`); noise bandwidth (`m4-filtered`); bandpass noise (`m4-bpnoise`, `m4-iq-psd`); the random-phase sinusoid (`m4-ex-phase`).
- Decibels, used throughout the chapter (first worked in Example 6.1).

### Textbook topics the site and notes do not cover

| Textbook | Topic | Printed pages | Course now | Proposal |
| --- | --- | --- | --- | --- |
| PS 6.2 | FM noise grows with audio frequency, so the upper channels of a frequency-multiplexed baseband are the noisiest | 271 (PDF 292) | The $f^2$ growth is shown; the consequence is not | One line |

## Open questions

Each question has a recommendation first. Nothing in Step 3 starts before these are answered.

1. **Course code.** Every title and footer reads `EE ___`. Recommendation: give the code; it is a one-line replacement in the titles, the footer and the index deck.
2. **Module state.** `TODO.md` marks Ch. 3 and Ch. 2 and Ch. 4 as done, Ch. 1, Ch. 5 and Ch. 6 as written, and the owner's review of every module as still open. Recommendation: write Ch. 3 first (the reference module), then Ch. 2 and Ch. 4; start Ch. 1, Ch. 5 and Ch. 6 only after you confirm them.
3. **Splits.** Recommendation: split Ch. 2 at 2.3 | 2.4 now; for Ch. 5 (5.3 | 5.4) and Ch. 6 (6.3 | 6.4) write the first half, count, and split only if the deck passes 130 slides. Ch. 3 and Ch. 4 stay whole.
4. **Names of split decks.** Recommendation: titles `EE ___ · Ch. 2 (Part 1) · Signals and Linear Systems` and `… (Part 2) …`; source folders `src/ch1a/`, `src/ch1b/`; built decks `out/c1a.html`, `out/c1b.html`; one index row per part.
5. **Laboratories and code pages.** They are interactive and cannot run on a slide. Recommendation: one "Try it" slide per section, as in the treatment table; the full programs stay on the site.
6. **Appendix A.** Recommendation: no deck of its own; each table of Appendix A becomes the summary slides at the end of its chapter, which already carry the same results.
7. **Ch. 1 (Introduction).** Recommendation: a short Ch. 1 deck, first row of the index; the index deck is titled `EE 312 · Ch. 0 · Lecture Slides`. Alternative: put the M0 slides at the start of the index deck.
8. **Textbook topics outside the site and notes.** Four slides are proposed: signal operations and even/odd symmetry in Ch. 2, named random variables and the Rayleigh envelope in Ch. 5. They add material that is on neither the site nor the notes, which is a scope change. Recommendation: add them; the rest stay one-line mentions or are left out as listed.
9. **Results stated without proof.** Recommendation: keep them stated as on the site, with a one-line reason where one exists in the notes; do not add new proofs.
10. **Errors in the site and notes.** The list is kept in the untracked `NOTE_ERRORS.md`. One is a disagreement between the site and the notes on how a result is stated. Recommendation: the slides use the notes' narrower statement; you decide separately whether the site and `ca.js` change.
11. **Cover logo.** EE 304 covers carry the university logo. This brief names only the course mark `assets/icon.svg`. Recommendation: course mark only, as briefed.
12. **Textbook cover image.** `m0-books` shows the textbook cover. Recommendation: cite the book in text and leave the image out.
