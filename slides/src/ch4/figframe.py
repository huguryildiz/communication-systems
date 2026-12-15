"""Report plot parts that leave their SVG frame, using the print layout of prev.sh."""
import sys, subprocess, re, pathlib, json
S = pathlib.Path(sys.argv[1])                  # the prev.sh folder
h = (S / 'print.html').read_text()
# for every drawn figure, list children whose box leaves the svg box by more than 1 px
js = '''<script>setTimeout(()=>{const out=[];document.querySelectorAll('.slide').forEach((s,i)=>{
s.querySelectorAll('svg[data-fig]').forEach(g=>{const R=g.getBoundingClientRect();
g.querySelectorAll('text,path,line,circle,rect,polyline,polygon').forEach(e=>{const r=e.getBoundingClientRect();if(r.width==0&&r.height==0)return;
const d=Math.max(R.left-r.left,r.right-R.right,R.top-r.top,r.bottom-R.bottom);
if(d>1)out.push([i+1,g.getAttribute('data-fig'),e.tagName,Math.round(d),(e.textContent||'').slice(0,20)])})})});
const p=document.createElement('pre');p.id='ff';p.textContent=JSON.stringify(out);document.body.appendChild(p)},4000)</script>'''
(S / 'ff.html').write_text(h.replace('</body>', js + '</body>'))
dom = subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--disable-gpu',
    '--virtual-time-budget=20000', '--window-size=1920,1080', '--dump-dom', (S / 'ff.html').as_uri()], capture_output=True, text=True).stdout
m = re.search(r'<pre id="ff">(.*?)</pre>', dom, re.S)
res = json.loads(m.group(1).replace('&quot;', '"')) if m else None
print('outside frame (slide, figure, element, px, text):', len(res) if res is not None else None)
for r in res or []:
    print(r)
