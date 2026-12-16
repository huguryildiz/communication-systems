#!/bin/sh
# Build the Chapter 0 deck and its preview: run from slides/ as src/ch0/build.sh
set -e
python3 src/ch0/gen.py
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch0/part*.body.html > src/c0.body.html
python3 assemble.py src/c0 "EE 312 · Ch. 0" >/dev/null
python3 inline.py out/c0.html >/dev/null
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=15000 --dump-dom "file://$PWD/out/c0.html" > ${TMPDIR:-/tmp}/c0_dom.html 2>/dev/null
python3 src/ch0/check.py ${TMPDIR:-/tmp}/c0_dom.html
./prev.sh c0
python3 src/ch0/ovf.py ${TMPDIR:-/tmp}/slides_prev_c0
python3 src/ch0/figframe.py ${TMPDIR:-/tmp}/slides_prev_c0
