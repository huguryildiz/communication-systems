"""Check a rendered deck DOM: raw TeX outside KaTeX, KaTeX errors, unknown figures, slide count."""
import sys, re
from html.parser import HTMLParser

class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.stack = []; s.skip = 0; s.slide = 0; s.bad = []; s.err = 0
    def handle_starttag(s, tag, a):
        a = dict(a); c = a.get('class') or ''
        if tag == 'section' and 'slide' in c: s.slide += 1
        skip = tag in ('script', 'style', 'aside', 'svg') or 'katex' in c.split() or c.startswith('katex')
        if 'katex-error' in c: s.err += 1; s.bad.append((s.slide, 'KATEX ERROR ' + a.get('title', '')))
        if tag in ('br', 'img', 'meta', 'link', 'input', 'rect', 'path', 'line', 'circle'): return
        s.stack.append(skip); s.skip += skip
    def handle_endtag(s, tag):
        if tag in ('br', 'img', 'meta', 'link', 'input'): return
        if s.stack: s.skip -= s.stack.pop()
    def handle_data(s, d):
        if s.skip or not d.strip(): return
        if re.search(r'\$|\\[a-zA-Z]|[_^]\{|[a-zA-Z]_[a-zA-Z0-9]', d): s.bad.append((s.slide, d.strip()[:90]))

p = P(); dom = open(sys.argv[1]).read(); p.feed(dom)
for sl, t in p.bad: print(f'slide {sl}: {t}')
print(f'{p.slide} slides; {len(p.bad)} problems; {dom.count("fill=\"#f99\"")} missing figures')
