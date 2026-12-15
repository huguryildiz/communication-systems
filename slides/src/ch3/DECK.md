# Chapter 3 deck

- Title: EE 312 · Ch. 3 · Angle Modulation
- Textbook: Proakis and Salehi, Chapter 4 (PS 4)
- Slides: 98
- Built file: `slides/out/c3.html`
- Footer: EE 312 · Communication Systems I
- Slug: 6eeee55b-4285-4ce6-bb30-4fb9ce70c362
- Version: 1797375542-7177 (406 files)
- URL: https://claude.ai/artifact/EhWmJ9rYYxTT48y3j7N4Vw

## Build

Run from `slides/`:

```sh
src/ch3/build.sh
```

The script runs `src/ch3/gen.py` (the slide text in `content01.py` to `content06.py` becomes `part01.body.html` to `part06.body.html`), joins the parts into `src/c3.body.html`, assembles `out/c3.html` with the figures in `src/c3.figs.js`, inlines KaTeX, and makes the print preview. It ends with three checks:

- `check.py`: raw TeX outside KaTeX, KaTeX errors, missing figures.
- `ovf.py`: content below y = 952 px, and display maths wider than its column.
- `figframe.py` (run by hand, same argument as `ovf.py`): plot parts that leave their frame.

The numerical audit runs with the repository virtual environment:

```sh
.venv/bin/python slides/src/ch3/audit.py
```

It first runs the course's own checks of the shared examples (`verify/scenes_m3.py`, `verify/notes_c3.py`), then recomputes every number on the slides.

## Converting to Claude Slides

```sh
python3 conv/build_slides.py /tmp/deckc3 --deck out/c3.html --title "EE 312 · Ch. 3 · Angle Modulation" \
  --prefix c3 --svgpath --theme tedu --light --acad --foot "EE 312 · Communication Systems I"
```

The generator wraps whole blocks in the class `ctl` so that each becomes one drawing: a figure with its caption, a derivation step with its reason, a whole example solution, a box, a table, and a card without reveal steps. In a worked example the figures move to the problem panel, unless a figure carries `--keep` in its style. The last conversion gave 416 drawing uses in 316 drawing files, 421 files in all (105 project files and 316 drawings), below the 512-file limit. The `_work/` folder of the converter output is not published.

## Cover

The source cover carries no logo. The logo is added to the converted cover before publishing, and only there, as the first element of the cover section:

```html
<img src="/_blob/c61ee8225758f70850a487de6fa6905a" alt="Communication Systems course mark" style="position:absolute;left:1632px;top:72px;width:160px;height:160px;object-fit:contain">
```

## Coverage

The slides follow the course site and also the outline of the handwritten lecture notes for angle modulation. The slope-circuit derivation of the discriminator (complex envelope) is not on the slides; the differentiator and balanced discriminator are. The order keeps Proakis and Salehi: the loop before stereo and the receivers. New figures are in `src/c3.figs.js`.
