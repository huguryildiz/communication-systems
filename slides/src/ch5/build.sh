#!/bin/sh
# Build the Chapter 5 deck and its preview: run from slides/ as src/ch5/build.sh
set -e
python3 src/ch5/gen.py
ls src/ch5/figs*.js | sort | xargs cat > src/c5.figs.js && node --check src/c5.figs.js
cat src/tedu.head.html src/light.css.html src/hybrid.css.html src/acad.css.html src/ch5/part*.body.html > src/c5.body.html
python3 assemble.py src/c5 "EE 312 · Ch. 5" >/dev/null
python3 inline.py out/c5.html >/dev/null
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=15000 --dump-dom "file://$PWD/out/c5.html" > ${TMPDIR:-/tmp}/c5_dom.html 2>/dev/null
python3 src/ch5/check.py ${TMPDIR:-/tmp}/c5_dom.html
./prev.sh c5
python3 src/ch5/ovf.py ${TMPDIR:-/tmp}/slides_prev_c5
python3 src/ch5/figframe.py ${TMPDIR:-/tmp}/slides_prev_c5
