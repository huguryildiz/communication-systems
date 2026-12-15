"""Report slides whose content reaches below y = 950, using the print layout of prev.sh."""
import sys, subprocess, re, pathlib, json
S = pathlib.Path(sys.argv[1])                  # the prev.sh folder
h = (S / 'print.html').read_text()
js = '''<script>setTimeout(()=>{const out=[];document.querySelectorAll('.slide').forEach((s,i)=>{const top=s.getBoundingClientRect().top;let mx=0,who='';
s.querySelectorAll('.stage *,.stagex *').forEach(e=>{const r=e.getBoundingClientRect();if(r.height>0&&r.bottom-top>mx){mx=r.bottom-top;who=e.className&&e.className.baseVal!==undefined?e.tagName:(e.className||e.tagName)}});
if(mx>952)out.push([i+1,Math.round(mx),String(who).slice(0,30)]);
s.querySelectorAll('.M').forEach(m=>{const k=m.querySelector('.katex');if(k&&k.getBoundingClientRect().width>m.getBoundingClientRect().width+4)out.push([i+1,'wide',m.textContent.slice(0,40)]);if(k&&k.getBoundingClientRect().right>s.getBoundingClientRect().right-40)out.push([i+1,'right edge',m.textContent.slice(0,40)]);if(k){const bs=[...m.querySelectorAll('.base')].map(e=>e.getBoundingClientRect());if(!bs.length)return;const r={left:Math.min(...bs.map(q=>q.left)),right:Math.max(...bs.map(q=>q.right)),top:Math.min(...bs.map(q=>q.top)),bottom:Math.max(...bs.map(q=>q.bottom))};if(r.right>m.getBoundingClientRect().right+4)out.push([i+1,'wider than column',m.textContent.slice(0,40)]);s.querySelectorAll('svg[data-fig]').forEach(g=>{const q=g.getBoundingClientRect();if(r.right>q.left+2&&r.left<q.right-2&&r.bottom>q.top+2&&r.top<q.bottom-2)out.push([i+1,'over figure',m.textContent.slice(0,40)])})}})});const p=document.createElement('pre');p.id='ovf';p.textContent=JSON.stringify(out);document.body.appendChild(p)},4000)</script>'''
(S / 'ovf.html').write_text(h.replace('</body>', js + '</body>'))
dom = subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--disable-gpu',
    '--virtual-time-budget=20000', '--window-size=1920,1080', '--dump-dom', (S / 'ovf.html').as_uri()], capture_output=True, text=True).stdout
m = re.search(r'<pre id="ovf">(.*?)</pre>', dom, re.S)
res = json.loads(m.group(1).replace('&quot;', '"')) if m else None
print('overflow (slide, bottom px, element):', res)
