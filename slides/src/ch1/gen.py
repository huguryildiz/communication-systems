"""Write the Chapter 1 slide parts (part*.body.html) from the slide text in content*.py.

Run from slides/: python3 src/ch1/gen.py
Inline maths is written $...$ and display maths $$...$$; both become KaTeX elements here.
"""
import re, html, pathlib, importlib.util

HERE = pathlib.Path(__file__).parent
CRUMB = 'EE 312 &nbsp;|&nbsp; Ch. 1 &nbsp;|&nbsp; Signals and Linear Systems'   # breadcrumb on every slide
PARTS = {}                       # part number -> list of slide html
CUR = [1]                        # part that new slides go to
NSL = [0]                        # running slide count (cover = 1)


OFF = [0]                        # part-number offset: the second half of the chapter starts at 10


def part(n):
    """Send the following slides to part n."""
    CUR[0] = n + OFF[0]
    n = CUR[0]
    PARTS.setdefault(n, [])


def tex(s):
    """Escape TeX for the HTML text of a KaTeX element."""
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def md(s):
    """Turn $$...$$ into display maths and $...$ into inline maths."""
    s = re.sub(r'\$\$(.+?)\$\$', lambda m: f'<div class="M">{tex(m.group(1))}</div>', s, flags=re.S)
    return re.sub(r'\$(.+?)\$', lambda m: f'<span class="m">{tex(m.group(1))}</span>', s, flags=re.S)


def add(h):
    """Append one slide to the current part."""
    PARTS[CUR[0]].append(h)
    NSL[0] += 1


TOK = re.compile(r'<div\b[^>]*>|</div>')


def _parse(h):
    """Split html into a tree: text pieces and div nodes [open_tag, children, close_tag]."""
    root, stack, pos = [], [], 0
    cur = root
    for m in TOK.finditer(h):
        if m.start() > pos:
            cur.append(h[pos:m.start()])
        pos = m.end()
        if m.group(0).startswith('</'):
            node = stack.pop()
            node[2] = m.group(0)
            cur = stack[-1][1] if stack else root
        else:
            node = [m.group(0), [], '']
            cur.append(node)
            stack.append(node)
            cur = node[1]
    cur.append(h[pos:])
    return root


def _cls(node):
    m = re.search(r'class="([^"]*)"', node[0])
    return m.group(1).split() if m else []


def _flat(node):
    return node[0] + ''.join(_flat(c) if isinstance(c, list) else c for c in node[1]) + node[2]


def _groupable(c):
    return isinstance(c, list) and (set(_cls(c)) & {'ctl', 'nstep', 'M'}) and 'solv' not in _cls(c) and 'panel' not in _cls(c)


def _layout_ok(node):
    """A parent whose children stack in block flow: a plain column div or the slide stage."""
    cl = _cls(node)
    st = re.search(r'style="([^"]*)"', node[0])
    st = st.group(1) if st else ''
    if 'grid' in st or 'flex' in st or 'ctl' in cl:
        return False
    return not cl or cl[0] in ('stage',)


def _group(children, ok):
    """Wrap each run of two or more drawable blocks in one drawn group."""
    out, run = [], []

    def flush():
        blocks = [c for c in run if isinstance(c, list)]
        if len(blocks) >= 2:
            out.append(['<div class="ctl grp">', list(run), '</div>'])
        else:
            out.extend(run)
        run.clear()
    for c in children:
        if ok and _groupable(c):
            run.append(c)
        elif ok and run and isinstance(c, str) and not c.strip():
            run.append(c)
        else:
            flush()
            out.append(c)
    flush()
    # a trailing blank piece inside a flushed run stays outside the group
    return out


def _walk(children, parent_ok):
    res = _group(children, parent_ok)
    for c in res:
        if isinstance(c, list) and 'ctl' not in _cls(c):
            c[1] = _walk(c[1], _layout_ok(c))
    return res


def group_blocks(h):
    """Merge neighbouring drawn blocks of one column into one drawing, to keep the deck under the file limit."""
    return ''.join(_flat(c) if isinstance(c, list) else c for c in _walk(_parse(h), True))



RULE = ('<svg class="rule" width="1664" height="8" aria-label="Title rule"><rect y="3" width="1664" height="2" '
        'fill="#D5D9E6"/><rect width="180" height="8" fill="#C8102E"/></svg>')


def slide(sec, title, body, st='', cls='', aside='', stage='stage', sstyle=''):
    """A teaching slide: breadcrumb, eyebrow, title, optional subtitle, then the body."""
    sub = f'<p class="st">{md(st)}</p>' if st else ''
    c = f' {cls}' if cls else ''
    ss = f' style="{sstyle}"' if sstyle else ''
    # wrap each table so the converter draws it as one graphic
    body = body.replace('<table class="tbl2"', '<div class="ctl tblw"><table class="tbl2"').replace('</table>', '</table></div>')
    add(f'''<section class="slide{c}" data-p="">
 <div class="hd"><div class="crumb"><p>{CRUMB}</p><p class="eb">{sec}</p></div><h2>{md(title)}</h2>{sub}{RULE}</div>
 <div class="{stage}"{ss}>
{group_blocks(md(body)) if stage == 'stage' else md(body)}
 </div>
 <aside>{html.escape(aside)}</aside>
</section>''')


def opener(num, title, sub, anchors):
    """A section opener: section number, title, one line, textbook anchors."""
    chips = ''.join(f'<p class="gv">{a}</p>' for a in anchors)
    add(f'''<section class="slide dark" data-p="">
 <div class="hd"><p class="eb" style="display:none">{title}</p></div>
 <div style="flex:1;display:grid;grid-template-columns:1fr auto;align-items:center">
  <div>
   <p class="op-eb">CHAPTER 1 &nbsp;•&nbsp; Signals and Linear Systems</p>
   <svg width="180" height="8" aria-label="Accent rule" style="display:block;margin:36px 0 48px"><rect width="180" height="8" fill="#C8102E"/></svg>
   <p class="op-n">Section {num}</p>
   <p class="op-t" style="margin-top:20px">{title}</p>
   <p class="op-s">{md(sub)}</p>
   <div class="gvs">{chips}</div>
  </div>
  <p class="bignum">{num.split('.')[1]}</p>
 </div>
 <aside>Section {num}: {html.escape(title)}.</aside>
</section>''')


# ---------- small building blocks used inside a slide body ----------

def p(s, cls='tx', style=''):
    """A paragraph of slide text."""
    st = f' style="{style}"' if style else ''
    return f'<p class="{cls}"{st}>{s}</p>'


def eq(t, why='', f=False, size=40, style=''):
    """A display equation with an optional reason under it."""
    fc = ' f' if f else ''
    w = f'<p class="ann">{why}</p>' if why else ''
    return f'<div class="eqb ctl{fc}" style="{style}"><div class="M" style="font-size:{size}px">{tex(t)}</div>{w}</div>'


def step(n, t, why='', f=True, size=38, mt=18):
    """A numbered derivation or solution step: the equation, then what it uses."""
    fc = ' f' if f else ''
    w = f'<p class="ann" style="margin-top:4px">{why}</p>' if why else ''
    return (f'<div class="nstep{fc}" style="margin-top:{mt}px"><span class="n">{n}</span><div>'
            f'<div class="ctl stepb"><div class="M" style="font-size:{size}px;margin:0">{tex(t)}</div>{w}</div></div></div>')


def box(tab, body, kind='', f=False, style=''):
    """A tagged box: kind '' navy, 'green' result, 'red' common error."""
    fc = ' f' if f else ''
    return (f'<div class="tbox ctl {kind}{fc}" style="{style}"><p class="tab">{tab}</p>'
            f'<div class="tbody">{body}</div></div>')


def err(body, f=True, style=''):
    """The common-error box."""
    return box('Common error', f'<p>{body}</p>', 'red', f, style)


def fig(fid, w, h, cap='', f=False, style=''):
    """A drawn figure, filled in by c1.figs.js, with an optional caption."""
    fc = ' f' if f else ''
    c = f'<p class="cap">{cap}</p>' if cap else ''
    return (f'<div class="fg ctl{fc}" style="{style}"><svg data-fig="{fid}" width="{w}" height="{h}" viewBox="0 0 {w} {h}" '
            f'style="display:block" aria-label="{html.escape(re.sub(r"[$]", "", cap)[:160]) or fid}"></svg>{c}</div>')


def cols(a, b, left='1fr', right='1fr', gap=56, align='center'):
    """Two columns."""
    return (f'<div style="display:grid;grid-template-columns:{left} {right};gap:{gap}px;align-items:{align}">'
            f'<div>{a}</div><div>{b}</div></div>')


def example(sec, title, st, label, given, finds, on, steps, aside='', panel_cls='', below=''):
    """A worked-example slide: problem panel left, solution steps right."""
    qs = ''.join(f'<p class="q{" on" if i in on else ""}"><b>{k}</b> {q}</p>' for i, (k, q) in enumerate(finds))
    book = ('<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#1C2A5E" stroke-width="1.8" '
            'stroke-linecap="round" stroke-linejoin="round" aria-label="Open book icon" style="flex:none">'
            '<path d="M3 5.5C5.5 4.5 8.5 4.5 12 6c3.5-1.5 6.5-1.5 9-.5V19c-2.5-1-5.5-1-9 .5-3.5-1.5-6.5-1.5-9-.5z"/>'
            '<path d="M12 6v13.5"/></svg>')
    pan = f'''<div class="panel ctl {panel_cls}">
   <div class="ph">{book}<p class="gt">{label}</p></div>
   <p class="gx">{given}</p>
   {qs}
  </div>'''
    if below:   # a box under the problem panel, in the left column
        pan = f'<div style="display:flex;flex-direction:column;gap:6px">{pan.replace('class="panel', 'style="flex:1" class="panel', 1)}{below}</div>'
    body = f'''<div class="ex">
  {pan}
  <div class="solv ctl" aria-label="Worked solution, {steps.count('class="nstep')} steps">
{steps}
  </div>
 </div>'''
    slide(sec, title, body, st=st, cls='tint', aside=aside, stage='stagex')


def sol(lbl):
    """The label above the solution steps."""
    return ('<div class="srow"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#C8102E" '
            'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Check icon">'
            '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16.5 9"/></svg>'
            f'<p>{lbl}</p></div>')


def card(h, body, f=False, style=''):
    """A white card with a heading."""
    fc = ' f' if f else ''
    if not f and 'class="f' not in body and ' f"' not in body:
        fc = ' ctl'   # a card with no reveal steps is drawn as one graphic
    return f'<div class="card{fc}" style="{style}"><h3>{h}</h3>{body}</div>'


def gallery(sec, title, items, aside=''):
    """An 'around us' slide: four drawn everyday signals, each with a one-sentence caption."""
    cells = ''.join(f'<div>{fig(fid, 800, 232, cap)}</div>' for fid, cap in items)
    slide(sec, title, f'<div class="gal ctl" style="display:grid;grid-template-columns:1fr 1fr;gap:6px 48px">{cells}</div>',
          aside=aside, stage='stage', sstyle='justify-content:flex-start')


def tryit(sec, title, lab, code, aside=''):
    """A 'Try it' slide: what the laboratory shows and changes, and what each program prints."""
    return                                   # Try it slides are left out of the decks
    rows = ''.join(f'<tr><td>{t}</td><td>{w}</td><td>{o}</td></tr>' for t, w, o in code)
    body = cols(box('Laboratory on the course site', lab),
                f'<table class="tbl2"><tr><th>Program</th><th>What it does</th><th>What it prints</th></tr>{rows}</table>',
                '640px', '1fr', 44, 'start')
    slide(sec, title, body, aside=aside, sstyle='justify-content:flex-start;padding-top:16px')


# ---------- load the content files and write the parts ----------
def load(names, over=None):
    """Run content files in the shared namespace, with optional overrides of the helpers."""
    for name in names:
        spec = importlib.util.spec_from_file_location(name.stem, name)
        mod = importlib.util.module_from_spec(spec)
        mod.__dict__.update({k: v for k, v in globals().items() if not k.startswith('__')})
        mod.__dict__.update(over or {})
        spec.loader.exec_module(mod)


load(sorted(HERE.glob('content0*.py')))               # sections 1.1 to 1.3
OFF[0] = 10                                           # sections 1.4 to 1.8: the step spacing of that half
load(sorted(HERE.glob('content1*.py')), {'step': lambda n, t, why='', f=True, size=38, mt=12: step(n, t, why, f, size, mt)})

for n, sl in sorted(PARTS.items()):
    sl = [h.replace('<section class="slide ', '<section class="slide pb ', 1) if n >= 10 else h for h in sl]   # second half keeps its example grid
    pre = (HERE / 'style.html').read_text() + '\n' if n == min(PARTS) else ''   # deck styles go first
    (HERE / f'part{n:02d}.body.html').write_text(pre + '\n\n'.join(sl) + '\n')
print(NSL[0], 'slides in', len(PARTS), 'parts')
