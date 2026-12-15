#!/bin/sh
# Build the Chapter 1 (Part 1) deck and its preview: run from slides/ as src/ch1a/build.sh
set -e
python3 src/ch1a/gen.py
cat src/ch1a/figs*.js > src/c1a.figs.js   # figure code: helpers, one file a section, then the draw loop
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch1a/part*.body.html > src/c1a.body.html
python3 assemble.py src/c1a "EE 312 · Ch. 1 (Part 1)" >/dev/null
python3 inline.py out/c1a.html >/dev/null
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=15000 --dump-dom "file://$PWD/out/c1a.html" > ${TMPDIR:-/tmp}/c1a_dom.html 2>/dev/null
python3 src/ch1a/check.py ${TMPDIR:-/tmp}/c1a_dom.html
./prev.sh c1a
python3 src/ch1a/ovf.py ${TMPDIR:-/tmp}/slides_prev_c1a
