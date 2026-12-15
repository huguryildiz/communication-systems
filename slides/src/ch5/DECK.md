# Chapter 5 deck

- Title: EE 312 · Ch. 5 · Effect of Noise on Analog Communication Systems
- Sections: 5.1 to 5.7 (noise in baseband and DSB-SC, SSB and conventional AM, angle modulation, threshold and pre-emphasis, comparison of systems, thermal noise, noise figure and transmission loss, summary)
- Textbook: Proakis and Salehi, Chapter 6 (PS 6.1 to PS 6.4)
- Slides: 100
- Files: 359 (100 slides, 257 drawings, `deck.json`, `deck.css`); the limit is 512
- Built file: `slides/out/c5.html`
- Footer: EE 312 · Communication Systems I
- Slug: dab984d7-ad4f-4da5-8cba-d00232960c48
- Version: 1797376089-9c09
- URL: https://claude.ai/artifact/U1XU1J9jiAZooYnAr7hvbZ

## Build

Run from `slides/`:

```sh
src/ch5/build.sh
```

`gen.py` reads `content01.py` onwards and writes `part*.body.html`. The figure code in `figs*.js` is joined into `src/c5.figs.js`. The script then assembles `out/c5.html`, inlines KaTeX, makes the print preview and runs three checks: `check.py` (raw TeX, KaTeX errors, missing figures), `ovf.py` (content below y = 952 px, maths wider than its column) and `figframe.py` (plot parts outside their frame).

Numerical audit, from the repository root:

```sh
.venv/bin/python slides/src/ch5/audit.py
```

## Converting to Claude Slides

```sh
python3 conv/build_slides.py /tmp/deckc5 --deck out/c5.html --title "EE 312 · Ch. 5 · Effect of Noise on Analog Communication Systems" \
  --prefix c5 --svgpath --theme tedu --light --acad --foot "EE 312 · Communication Systems I"
```

The generator wraps whole blocks in the class `ctl` and merges neighbouring blocks of one column into one drawing (`group_blocks` in `gen.py`), as the Chapter 1 deck does, to stay under the 512-file limit.

## Cover

The source cover carries no logo. The TED University logo is uploaded to the artifact and added to the converted cover after the `<section>` tag (160 by 160 px at left 1632, top 72). `Try it` slides are left out (`tryit()` in `gen.py` returns at once).
