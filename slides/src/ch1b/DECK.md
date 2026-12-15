# Chapter 1, Part 2 deck

- Title: EE 312 · Ch. 1 (Part 2) · Signals and Linear Systems
- Textbook: Proakis and Salehi, Chapter 2 (PS 2), sections PS 2.3 to PS 2.7
- Course sections: 1.4 to 1.8 (Part 1, sections 1.0 to 1.3, is its own deck)
- Slides: 74
- Built file: `slides/out/c1b.html`
- Footer: EE 312 · Communication Systems I
- Published: no. This deck was replaced by the single Chapter 1 deck (`src/ch1/`), and its artifact was deleted.

## Build

Run from `slides/`:

```sh
src/ch1b/build.sh
```

The script runs `src/ch1b/gen.py` (the slide text in `content01.py` to `content05.py` becomes `part01.body.html` to `part05.body.html`), joins the parts into `src/c1b.body.html`, assembles `out/c1b.html` with the figures in `src/c1b.figs.js`, inlines KaTeX, and makes the print preview. It ends with two checks:

- `check.py`: raw TeX outside KaTeX, KaTeX errors, missing figures.
- `ovf.py`: content below y = 952 px, and display maths wider than its column.

`figframe.py` (run by hand, same argument as `ovf.py`) lists plot parts that leave their frame.

The numerical audit runs with the repository virtual environment:

```sh
.venv/bin/python slides/src/ch1b/audit.py
```

## Converting to Claude Slides

```sh
python3 conv/build_slides.py /tmp/deckc1b --deck out/c1b.html --title "EE 312 · Ch. 1 (Part 2) · Signals and Linear Systems" \
  --prefix c1b --svgpath --theme tedu --light --acad --foot "EE 312 · Communication Systems I"
```

The generator wraps whole blocks in the class `ctl` so that each becomes one drawing, as in Chapter 2. A local conversion gave 74 slides and 314 SVG files, 390 files in all with `deck.json` and `deck.css`, under the limit of 512.

## Cover

The source cover carries no logo. The logo (`assets/icon.svg`) is added to the converted cover at publishing, and only there.
