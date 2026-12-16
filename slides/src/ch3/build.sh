#!/bin/sh
# Build the Chapter 4 deck and its preview: run from slides/ as src/ch3/build.sh
set -e
python3 src/ch3/gen.py
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch3/part*.body.html > src/c3.body.html
python3 assemble.py src/c3 "EE 312 · Ch. 4" >/dev/null
python3 inline.py out/c3.html >/dev/null
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=15000 --dump-dom "file://$PWD/out/c3.html" > ${TMPDIR:-/tmp}/c3_dom.html 2>/dev/null
python3 src/ch3/check.py ${TMPDIR:-/tmp}/c3_dom.html
./prev.sh c3
python3 src/ch3/ovf.py ${TMPDIR:-/tmp}/slides_prev_c3
