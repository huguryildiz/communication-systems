"""Join the figure code of the two halves of the chapter into src/c1.figs.js, each half in its own block scope."""
import pathlib, re
H = pathlib.Path(__file__).parent
a = ''.join((H / f'figs{n:02d}.js').read_text() + '\n' for n in range(6))          # sections 1.1 to 1.3
b = (H / 'figsB.js').read_text()
b = b[:b.index('/* ---------- draw every figure')]                                  # drop its draw loop
draw = "document.querySelectorAll('svg[data-fig]:not([data-d])').forEach(s=>{const f=FIG[s.dataset.fig];if(f){f(s);s.dataset.d=1}});\n"
miss = "document.querySelectorAll('svg[data-fig]:not([data-d])').forEach(s=>{mk('rect',{x:0,y:0,width:s.getAttribute('width'),height:s.getAttribute('height'),fill:'#f99'},s)});\n"
(H.parent / 'c1.figs.js').write_text('{\n' + a + draw + '}\n{\n' + b + draw + '}\n' + miss)
