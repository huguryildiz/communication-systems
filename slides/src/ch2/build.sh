#!/bin/sh
# Build the Chapter 3 deck and its preview: run from slides/ as src/ch2/build.sh
set -e
python3 src/ch2/gen.py
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch2/part*.body.html > src/c2.body.html
python3 assemble.py src/c2 "EE 312 · Ch. 3" >/dev/null
python3 inline.py out/c2.html >/dev/null
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=15000 --dump-dom "file://$PWD/out/c2.html" > ${TMPDIR:-/tmp}/c2_dom.html 2>/dev/null
python3 src/ch2/check.py ${TMPDIR:-/tmp}/c2_dom.html
./prev.sh c2
python3 src/ch2/ovf.py ${TMPDIR:-/tmp}/slides_prev_c2
