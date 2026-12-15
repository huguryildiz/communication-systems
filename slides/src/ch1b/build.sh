#!/bin/sh
# Build the Chapter 1 (Part 2) deck and its preview: run from slides/ as src/ch1b/build.sh
set -e
python3 src/ch1b/gen.py
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch1b/part*.body.html > src/c1b.body.html
python3 assemble.py src/c1b "EE 312 · Ch. 1 (Part 2)" >/dev/null
python3 inline.py out/c1b.html >/dev/null
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=15000 --dump-dom "file://$PWD/out/c1b.html" > ${TMPDIR:-/tmp}/c1b_dom.html 2>/dev/null
python3 src/ch1b/check.py ${TMPDIR:-/tmp}/c1b_dom.html
./prev.sh c1b
python3 src/ch1b/ovf.py ${TMPDIR:-/tmp}/slides_prev_c1b
