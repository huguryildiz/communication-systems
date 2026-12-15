"""Write a numbered plain-text dump of every slide (maths as $TeX$) for review: python3 src/ch1b/dump.py OUT"""
import re, sys, html, pathlib
src = (pathlib.Path(__file__).parent.parent / 'c1b.body.html').read_text()
secs = re.findall(r'<section class="slide[^"]*"[^>]*>(.*?)</section>', src, re.S)
out = []
for i, s in enumerate(secs, 1):
    s = re.sub(r'<aside>(.*?)</aside>', r'\n[NOTE: \1]', s, flags=re.S)
    s = re.sub(r'<svg data-fig="([^"]+)"[^>]*aria-label="([^"]*)"[^>]*>', r'\n[FIGURE \1]\n', s)
    s = re.sub(r'<svg.*?</svg>', ' ', s, flags=re.S)
    s = re.sub(r'<div class="M"[^>]*>(.*?)</div>', lambda m: '\n$$' + m.group(1) + '$$\n', s, flags=re.S)
    s = re.sub(r'<span class="m">(.*?)</span>', lambda m: '$' + m.group(1) + '$', s, flags=re.S)
    s = re.sub(r'<span class="n">(\d+)</span>', r'\n(\1) ', s)
    s = re.sub(r'</(p|div|tr|h2|h3)>', '\n', s)
    s = re.sub(r'<td[^>]*>', ' | ', s)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html.unescape(s)
    s = '\n'.join(re.sub(r'[ \t]+', ' ', l).strip() for l in s.splitlines())
    s = re.sub(r'\n{2,}', '\n', s).strip()
    out.append(f'===== SLIDE {i} =====\n{s}\n')
pathlib.Path(sys.argv[1]).write_text('\n'.join(out))
print(len(secs), 'slides dumped')
