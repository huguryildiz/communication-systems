# Chapter 1 deck

- Title: EE 312 · Ch. 1 · Introduction
- Textbook: Proakis and Salehi, Chapter 1 (PS 1)
- Slides: 24
- Built file: `slides/out/c0.html`
- Footer: EE 312 · Communication Systems I
- Slug: 7aa5e0fe-12ae-4918-9a4d-c0a24cb36230
- Version: 1797381184-93bd
- URL: https://claude.ai/artifact/G9R6VC7kYBMEDixoaBV3hy

## Build

Run from `slides/`:

```sh
src/ch0/build.sh
```

The script runs `src/ch0/gen.py` (the slide text in `content01.py` to `content04.py` becomes `part01.body.html` to `part04.body.html`), joins the parts into `src/c0.body.html`, assembles `out/c0.html` with the figures in `src/c0.figs.js`, inlines KaTeX, and makes the print preview. It ends with three checks:

- `check.py`: raw TeX outside KaTeX, KaTeX errors, missing figures.
- `ovf.py`: content below y = 952 px, and display maths wider than its column.
- `figframe.py`: plot parts that leave their frame.

The numerical audit runs with the repository virtual environment, after a build:

```sh
.venv/bin/python slides/src/ch0/audit.py
```

It first runs the course's own checks of the shared examples (`verify/scenes_m0.py`), then recomputes every number on the slides. A last sweep lists every number printed on a slide and fails on any that no check covers and that is not a label (chapter, section, step or PS number).

## Converting to Claude Slides

```sh
python3 conv/build_slides.py /tmp/deckc0 --deck out/c0.html --title "EE 312 · Ch. 1 · Introduction" \
  --prefix c0 --svgpath --theme tedu --light --acad --foot "EE 312 · Communication Systems I"
```

The generator wraps whole blocks in the class `ctl` so that each becomes one drawing: a figure with its caption, a derivation step with its reason, a whole example solution, a box, a table, and a card without reveal steps. In a worked example the figures move to the problem panel, unless a figure carries `--keep` in its style. The `_work/` folder of the converter output is not published.

## Cover

The source cover carries no logo. The logo is added to the converted cover before publishing, and only there, as the first element of the cover section, in the same form as the other chapter decks (see `src/ch3/DECK.md`).

## Coverage

The deck covers the course site's module M0 scenes except the gallery `m0-apps`: the history, the system, the problem, carrier modulation, the channels, the radio bands, the channel models, the textbook (cited in text, with no cover image), the concept map (redrawn as a graph of which chapter uses which) and the course materials. The site's two worked answers (the antenna at $100$ MHz and the skin depth at $10$ kHz) are Examples 1.1 and 1.3; Examples 1.2 and 1.4 use new numbers. The multipath form of the time-variant channel (PS 1.4) is derived on the slides; the site does not carry it. The deck has no "Try it" slide. New figures are in `src/c0.figs.js`.
