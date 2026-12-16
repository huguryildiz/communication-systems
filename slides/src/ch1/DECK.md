# Chapter 1 deck

- Title: EE 312 · Ch. 1 · Signals and Linear Systems
- Sections: 1.1 to 1.8 (signals and systems, Fourier series, Fourier transform, filters and bandwidth, power and energy, Hilbert transform, lowpass and bandpass signals, summary of Chapter 1)
- Textbook: Proakis and Salehi, Chapter 2 (PS 2.1 to PS 2.7)
- Slides: 136
- Section order: 1.1 to 1.5, the first part of 1.7 (up to the spectrum of the complex envelope), 1.6, the rest of 1.7, then 1.8 (the move is at the end of `content16.py`)
- Files: 500 (145 slides, 353 drawings, `deck.json`, `deck.css`); the limit is 512
- Built file: `slides/out/c1.html`
- Footer: EE 312 · Communication Systems I
- Slug: 04cef904-2279-4d8d-b539-80fac3eebd9c
- Version: 1797386054-4ef6 (470 files)
- URL: https://claude.ai/artifact/1bST96ErsyanaDK6MWhTcw

This deck joins the two earlier decks of the chapter (sections 1.1 to 1.3 and 1.4 to 1.8). Their sources stay in `src/ch1a/` and `src/ch1b/`.

## Build

Run from `slides/`:

```sh
src/ch1/build.sh
```

`gen.py` reads `content01.py` to `content06.py` (sections 1.1 to 1.3) and `content11.py` to `content15.py` (sections 1.4 to 1.8), and writes the parts. `content16.py` holds slides added from the lecture notes; each is placed next to a named slide. `mkfigs.py` joins the figure code of the two halves into `src/c1.figs.js`, each half in its own scope. The script ends with `check.py` and `ovf.py`.

Numerical audits, from the repository root:

```sh
.venv/bin/python slides/src/ch1/audit_a.py
.venv/bin/python slides/src/ch1/audit_b.py
```

## Converting to Claude Slides

```sh
python3 conv/build_slides.py /tmp/deckc1 --deck out/c1.html --title "EE 312 · Ch. 1 · Signals and Linear Systems" \
  --prefix c1 --svgpath --theme tedu --light --acad --foot "EE 312 · Communication Systems I"
```

To stay under 512 files the generator draws more blocks as one picture: the whole solution column of a worked example, and every run of neighbouring figures, equations, derivation steps and boxes in one column (`group_blocks` in `gen.py`). The step-by-step reveal of those blocks is therefore lost; the converted slide shows them all at once. The last conversion gave 353 distinct drawings. Little room is left under the file limit.

## Cover

The source cover carries no logo. The logo (`src/logo.svg`) is uploaded to the artifact and added to the converted cover after the `<section>` tag (160 by 160 px at left 1632, top 72).
