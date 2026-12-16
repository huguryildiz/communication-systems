# Chapter 3 deck

- Title: EE 312 · Ch. 3 · Amplitude Modulation
- Textbook: Proakis and Salehi, Chapter 3 (PS 3)
- Slides: 127
- Files: 410 (136 slides, 272 drawings, `deck.json`, `deck.css`); the limit is 512
- Section order: 3.1, 3.3, 3.2, 3.4, 3.5, 3.6, then 3.7 onward; section and example numbers are those of the course site
- Built file: `slides/out/c2.html`
- Footer: EE 312 · Communication Systems I
- Slug: c2120399-d1df-4e35-ae82-8a127ba0d23e
- Version: 1797385942-6cea (376 files)
- URL: https://claude.ai/artifact/Qxx38GQnvDE4Rm1rA8TwKs

## Build

Run from `slides/`:

```sh
src/ch2/build.sh
```

The script runs `src/ch2/gen.py` (the slide text in `content01.py` to `content08.py`, with the added slides and the teaching order in `content09.py`, becomes `part01.body.html` to `part08.body.html`), joins the parts into `src/c2.body.html`, assembles `out/c2.html` with the figures in `src/c2.figs.js`, inlines KaTeX, and makes the print preview. It ends with three checks:

- `check.py`: raw TeX outside KaTeX, KaTeX errors, missing figures.
- `ovf.py`: content below y = 952 px, and display maths wider than its column.
- `figframe.py` (run by hand, same argument as `ovf.py`): plot parts that leave their frame.

The numerical audit runs with the repository virtual environment:

```sh
.venv/bin/python slides/src/ch2/audit.py
```

## Converting to Claude Slides

```sh
python3 conv/build_slides.py /tmp/deckc2 --deck out/c2.html --title "EE 312 · Ch. 3 · Amplitude Modulation" \
  --prefix c2 --svgpath --theme tedu --light --acad --foot "EE 312 · Communication Systems I"
```

The converter makes one drawing for every figure, display equation, and paragraph whose maths has no Unicode form. To stay under the 512-file limit, the generator wraps whole blocks in the class `ctl` so that each becomes one drawing: a figure with its caption, a derivation step with its reason, an example panel, a box, a table, and a card without reveal steps. It also draws neighbouring blocks in one column as one picture (`group_blocks` in `gen.py`), so these blocks do not reveal step by step.

## Cover

The source cover carries no logo. The logo (`assets/icon.svg`) is added to the converted cover at publishing, and only there.
