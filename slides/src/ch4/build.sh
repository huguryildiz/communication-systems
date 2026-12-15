#!/bin/sh
# Build the Chapter 4 deck and its preview: run from slides/ as src/ch4/build.sh
set -e
python3 src/ch4/gen.py
cat src/ch4/figs_pre.js src/ch4/figs_main.js > src/c4.figs.js
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch4/part*.body.html > src/c4.body.html
python3 assemble.py src/c4 "EE 312 · Ch. 4" >/dev/null
python3 inline.py out/c4.html >/dev/null
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=15000 --dump-dom "file://$PWD/out/c4.html" > ${TMPDIR:-/tmp}/c4_dom.html 2>/dev/null
python3 src/ch4/check.py ${TMPDIR:-/tmp}/c4_dom.html
./prev.sh c4
python3 src/ch4/ovf.py ${TMPDIR:-/tmp}/slides_prev_c4
