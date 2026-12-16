# Chapter 5 deck

- Title: EE 312 · Ch. 5 · Probability and Random Processes
- Sections: 5.1 to 5.7 (review of probability, random processes and their averages, stationary processes and two processes, LTI systems and the power spectrum, Gaussian and white processes, filtered noise and bandpass noise, summary)
- Textbook: Proakis and Salehi, Chapter 5 (PS 5.1 to PS 5.3)
- Slides: 95
- Files: 355 (95 slides, 258 drawings, `deck.json`, `deck.css`); the limit is 512
- Built file: `slides/out/c4.html`
- Footer: EE 312 · Communication Systems I
- Slug: 48c2a414-5664-4614-93b0-aee0a6c291aa
- Version: 1797385232-db52
- URL: https://claude.ai/artifact/9z7iL54ixTdZmBGXwvFPFf

## Build

Run from `slides/`:

```sh
src/ch4/build.sh
```

The script runs `src/ch4/gen.py` (the slide text in `content00.py` to `content07.py` becomes `part00.body.html` to `part07.body.html`), joins `figs_pre.js` (the shared plotting helpers) and `figs_main.js` (the chapter's figures, with the course's seeded random draws) into `src/c4.figs.js`, joins the parts into `src/c4.body.html`, assembles `out/c4.html`, inlines KaTeX, and makes the print preview. It ends with two checks:

- `check.py`: raw TeX outside KaTeX, KaTeX errors, missing figures.
- `ovf.py`: content below y = 952 px, and display maths wider than its column.

`figframe.py` and `clipcheck.py` (run by hand) list plot parts that leave their frame and curves cut by their axes box. Their argument is a folder holding a copy of `out/c4.html` named `print.html`, since the figures are live only in the built deck. `dump.py OUT` writes a plain-text dump of every slide for review.

The numerical audit runs with the repository virtual environment, from the repository root:

```sh
.venv/bin/python slides/src/ch4/audit.py
```

`figs_pre.js` also shrinks any display equation wider than its drawing unit (`fitMaths`); without it the converted drawing clips the equation.

## Converting to Claude Slides

```sh
python3 conv/build_slides.py /tmp/deckc4 --deck out/c4.html --title "EE 312 · Ch. 5 · Probability and Random Processes" \
  --prefix c4 --svgpath --theme tedu --light --acad --foot "EE 312 · Communication Systems I"
```

To stay under 512 files the generator draws neighbouring blocks of one column as one picture (`group_blocks` in `gen.py`), and the whole solution column of a worked example as one picture. The step-by-step reveal of those blocks is lost in the converted deck.

## Cover

The source cover carries no logo. The TED University logo is uploaded to the artifact and added to the converted cover after the `<section>` tag (160 by 160 px at left 1632, top 72). `Try it` slides are left out (`tryit()` in `gen.py` returns at once).
