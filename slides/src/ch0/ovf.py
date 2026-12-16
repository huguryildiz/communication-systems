"""Report slides whose content reaches below y = 950, using the print layout of prev.sh."""
import sys, subprocess, re, pathlib, json
S = pathlib.Path(sys.argv[1])                  # the prev.sh folder
h = (S / 'print.html').read_text()
js = '''<script>setTimeout(()=>{const out=[];document.querySelectorAll('.slide').forEach((s,i)=>{const top=s.getBoundingClientRect().top;let mx=0,who='';
s.querySelectorAll('.stage *,.stagex *').forEach(e=>{const r=e.getBoundingClientRect();if(r.height>0&&r.bottom-top>mx){mx=r.bottom-top;who=e.className&&e.className.baseVal!==undefined?e.tagName:(e.className||e.tagName)}});
if(mx>952)out.push([i+1,Math.round(mx),String(who).slice(0,30)]);
s.querySelectorAll('.M').forEach(m=>{const k=m.querySelector('.katex');if(k&&k.getBoundingClientRect().width>m.getBoundingClientRect().width+4)out.push([i+1,'wide',m.textContent.slice(0,40)]);if(k&&k.getBoundingClientRect().right>s.getBoundingClientRect().right-40)out.push([i+1,'right edge',m.textContent.slice(0,40)])})});const p=document.createElement('pre');p.id='ovf';p.textContent=JSON.stringify(out);document.body.appendChild(p)},4000)</script>'''
(S / 'ovf.html').write_text(h.replace('</body>', js + '</body>'))
dom = subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--disable-gpu',
    '--virtual-time-budget=20000', '--window-size=1920,1080', '--dump-dom', (S / 'ovf.html').as_uri()], capture_output=True, text=True).stdout
m = re.search(r'<pre id="ovf">(.*?)</pre>', dom, re.S)
res = json.loads(m.group(1).replace('&quot;', '"')) if m else None
print('overflow (slide, bottom px, element):', res)
