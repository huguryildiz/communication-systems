# Chapter 1 (Part 1) deck

- Title: EE 312 · Ch. 1 (Part 1) · Signals and Linear Systems
- Sections: 1.0 to 1.3 (signals and systems, Fourier series, Fourier transform) and a summary of Part 1
- Textbook: Proakis and Salehi, Chapter 2, Sections 2.1 to 2.3 (PS 2.1 to PS 2.3)
- Slides: 69
- Built file: `slides/out/c1a.html`
- Footer: EE 312 · Communication Systems I
- Published: no. This deck was replaced by the single Chapter 1 deck (`src/ch1/`), and its artifact was deleted.

Part 2 (Sections 1.4 to 1.8) is a separate deck.

## Build

Run from `slides/`:

```sh
src/ch1a/build.sh
```

The script runs `src/ch1a/gen.py` (the slide text in `content01.py` to `content07.py` becomes `part01.body.html` to `part07.body.html`), joins the figure files `figs00.js` to `figs99.js` into `src/c1a.figs.js`, joins the parts into `src/c1a.body.html`, assembles `out/c1a.html`, inlines KaTeX, and makes the print preview. It ends with these checks:

- `check.py`: raw TeX outside KaTeX, KaTeX errors, missing figures.
- `ovf.py`: content below y = 952 px, and display maths wider than its column or running over a figure.
- `figframe.py` (run by hand, same argument as `ovf.py`): plot parts that leave their frame.

The numerical audit runs with the repository virtual environment. It first runs `verify/scenes_m1.py` and `verify/notes_c1.py`:

```sh
.venv/bin/python slides/src/ch1a/audit.py
```

## Converting to Claude Slides

```sh
python3 conv/build_slides.py /tmp/deckc1a --deck out/c1a.html --title "EE 312 · Ch. 1 (Part 1) · Signals and Linear Systems" \
  --prefix c1a --svgpath --theme tedu --light --acad --foot "EE 312 · Communication Systems I"
```

As in Chapter 2, the generator wraps whole blocks in the class `ctl` so that each becomes one drawing, to stay under the 512-file limit. Files = slides + drawings + 2. The last conversion gave 372 drawings, 443 files in all.

## Cover

The source cover carries no logo. The logo (`assets/icon.svg`) is added to the converted cover at publishing, and only there.
