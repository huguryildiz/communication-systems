#!/bin/sh
# Build the Chapter 1 deck and its preview: run from slides/ as src/ch1/build.sh
set -e
python3 src/ch1/gen.py
python3 src/ch1/mkfigs.py
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch1/part*.body.html > src/c1.body.html
python3 assemble.py src/c1 "EE 312 · Ch. 1" >/dev/null
python3 inline.py out/c1.html >/dev/null
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=15000 --dump-dom "file://$PWD/out/c1.html" > ${TMPDIR:-/tmp}/c1_dom.html 2>/dev/null
python3 src/ch1/check.py ${TMPDIR:-/tmp}/c1_dom.html
./prev.sh c1
python3 src/ch1/ovf.py ${TMPDIR:-/tmp}/slides_prev_c1
