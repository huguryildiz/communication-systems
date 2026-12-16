# Communication Systems lecture slides

These are the sources of the lecture slides for the Communication Systems course. Each course chapter has one deck; a long chapter may be split into two decks, as decided in `CHAPTER_MAP.md`. The decks are published as Claude Slides artifacts. A one-slide index deck links to all of them.

The published artifact is the copy students open. This folder is the master copy: change a slide here, rebuild, and publish a new version of the same artifact so that its link stays the same.

The slides follow the course site (`build/src/`) and the lecture notes (`notes/src/`). `CHAPTER_MAP.md` lists, for every chapter, the site scenes, the notes headings, the textbook sections and the worked examples that its deck must cover. It is the coverage checklist.

This pipeline is separate from the site. It reads the vendored KaTeX in `build/src/` and nothing else there. It never writes to `build/`, `notes/`, `web/` or `dist/`.

## Layout

| Path | What it holds |
| --- | --- |
| `CHAPTER_MAP.md` | Coverage checklist: one table per chapter |
| `src/chK/part*.body.html` | The slides of one chapter, split into parts; `K` is the internal number, one less than the displayed chapter |
| `src/cK.figs.js` | Figure code for one deck, if it has drawn figures |
| `src/tedu.head.html`, `src/*.css.html` | Fonts and the shared look (light, pen colours, academic style) |
| `src/logo.svg` | Course mark, a copy of `assets/icon.svg`; it goes on the cover only |
| `assemble.py`, `inline.py`, `template_*.html` | Join a chapter into one HTML deck and inline its assets |
| `toprint.py`, `prev.sh`, `sheet.sh`, `shot.sh` | Render a deck to PDF, contact sheets or single-slide screenshots for checking |
| `conv/build_slides.py` | Convert a built HTML deck into the files of a Claude Slides artifact |
| `hub/project/` | The index deck: `deck.json`, `deck.css` and its cover slide. `LOGO_BLOB_ID` and `DECK_URL_N` are placeholders until the decks are published |

Generated files (`out/`, `src/cK.body.html`) are not tracked. `NOTE_ERRORS.md`, the list of errors found in the site or the notes while writing slides, is kept locally and not tracked. A slide always shows the corrected form and never mentions the error.

## Build one chapter

Run from this folder. Replace `2` with the source folder number; the deck it builds is displayed as Chapter 3 (see Titles and numbering).

```bash
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch2/part*.body.html > src/c2.body.html
python3 assemble.py src/c2 "EE 312 · Ch. 3"
python3 inline.py out/c2.html
./prev.sh c2
python3 conv/build_slides.py /tmp/deckc2 --deck out/c2.html --title "EE 312 · Ch. 3 · Amplitude Modulation" --prefix c2 --svgpath --theme tedu --light --acad --foot "EE 312 · Communication Systems I"
```

`inline.py` replaces the KaTeX CDN links with the course's own copy (`build/src/20_katex.css` and `build/src/30_katex.js`), so a built deck fetches no maths code at view time.

`prev.sh` prints the deck to PDF in a temporary folder; `sheet.sh c2 1 9` then makes a 3×3 contact sheet of slides 1 to 9. Check for overflow below y ≈ 950, overlapping boxes and KaTeX errors.

`build_slides.py` writes `project/deck.json`, `project/deck.css`, `project/slides/*.html` and the drawings as SVG files. Publish only the files that changed, in patch mode, to the existing artifact. A deck holds at most 512 files.

The drawings land in `svg/`, but slides refer to them as `project/ds/figs/assets/<name>.svg`: copy them there before publishing. The source cover has no logo; upload `src/logo.svg` once and add it (`<img src="/_blob/<id>">`, top right) to the converted cover slide each time it is republished.

A transient Chrome failure in `build_slides.py` goes away on a retry.

## Titles and numbering

- Displayed chapter `N` = textbook chapter `N` (Proakis and Salehi, *Fundamentals of Communication Systems*, 2nd edition) = site module internal id `M(N−1)`. Section and example numbers carry the displayed chapter number.
- File and folder names, scene ids and `--prefix` keep the internal number, one less than the displayed chapter: the Chapter 3 deck is built from `src/ch2/` into `out/c2.html` with `--prefix c2`. Artifact slugs do not change.
- Deck title: `EE 312 · Ch. N · <Title>`. The cover gives the chapter number once; it does not repeat it as the textbook chapter. Textbook sections are cited as `PS 3.2.2` and never copied.
- The index deck is `EE 312 · Ch. 0 · Lecture Slides`, with rows Ch. 1 to Ch. 6.
- Footer: `EE 312 · Communication Systems I`.

## What never goes on a slide

- Text, figures, tables or problems from the textbook or from anything else under `source/`.
- Examination questions, solutions or plans, and the site's practice questions (`build/src/9?_drill_m*.js`), which are drawn partly from past examinations.
