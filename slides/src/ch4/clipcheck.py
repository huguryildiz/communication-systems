"""Report plot curves that run past their axes box (and are cut by the clip), using the print layout of prev.sh."""
import sys, subprocess, re, pathlib, json
S = pathlib.Path(sys.argv[1])                  # the prev.sh folder
h = (S / 'print.html').read_text()
# for every clipped trace, compare its unclipped bounding box with its clip rectangle
js = '''<script>setTimeout(()=>{const out=[];document.querySelectorAll('.slide').forEach((s,i)=>{
s.querySelectorAll('svg[data-fig] [clip-path]').forEach(e=>{const id=e.getAttribute('clip-path').slice(5,-1),r=document.getElementById(id);if(!r)return;
const c=r.firstElementChild.getBBox(),b=e.getBBox();const d=Math.max(c.y-b.y,b.y+b.height-c.y-c.height,c.x-b.x,b.x+b.width-c.x-c.width);
window.NC=(window.NC||0)+1;if(d>3)out.push([i+1,e.closest('svg[data-fig]').getAttribute('data-fig'),Math.round(d)])})});
const p=document.createElement('pre');p.id='cc';out.push(['checked',window.NC]);p.textContent=JSON.stringify(out);document.body.appendChild(p)},4000)</script>'''
(S / 'cc.html').write_text(h.replace('</body>', js + '</body>'))
dom = subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--disable-gpu',
    '--virtual-time-budget=20000', '--window-size=1920,1080', '--dump-dom', (S / 'cc.html').as_uri()], capture_output=True, text=True).stdout
m = re.search(r'<pre id="cc">(.*?)</pre>', dom, re.S)
res = json.loads(m.group(1).replace('&quot;', '"')) if m else None
print('traces cut by their axes box (slide, figure, px):', res)
