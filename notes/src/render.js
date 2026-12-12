/* Lecture notes — block renderer */
(function(){
  /* Mathematics that does not parse is reported to the console before it falls
     back, so that a broken formula shows up in the build instead of on the page. */
  const OPT={strict:false,macros:{'\\d':'\\mathrm{d}','\\Ev':'\\mathcal{E}\\mathrm{v}','\\Od':'\\mathcal{O}\\mathrm{d}'}};
  const T=(s,d)=>{ try{ return katex.renderToString(s,Object.assign({displayMode:!!d,throwOnError:true},OPT)); }
      catch(e){ console.error('NOTES: mathematics is not valid TeX: '+s+' — '+e.message);
                try{ return katex.renderToString(s,Object.assign({displayMode:!!d,throwOnError:false},OPT)); }
                catch(e2){ return '<code>'+s+'</code>'; } } };
  const md = t => String(t==null?'':t)
      .replace(/\$\$([^$]+)\$\$/g,(m,a)=>T(a,true))
      /* a short formula and the punctuation after it never break apart (.mp in the
         stylesheet); a longer one is left free to wrap, so it cannot spill on a phone */
      .replace(/\$([^$]+)\$([.,;:?!)]?)/g,(m,a,p)=>p && a.length<=14 ? '<span class="mp">'+T(a,false)+p+'</span>' : T(a,false)+p);

  /* One version history for every printed document, newest first. It is set as
     a table on the last page of each. Add a row here for each new release. */
  window.DOC_HISTORY = [
    ['v0', '24 September 2026', 'First edition.']
  ];

  /* Cover artwork in page millimetres (210 x 297), drawn from what the course
     does to a message. Left: a conventional AM wave, the carrier (teal) inside
     the envelope that traces the message (amber), with the samples of the
     envelope a detector follows. Right: the AM spectrum around f_c, the carrier
     line between its lower and upper sidebands, 2W wide.
     Everything is plain vector with constant-opacity strokes and fills, so PDF
     viewers draw the cover at once: fades are stepped opacities, not masks. */
  const COVER_ART = ()=>{
    const f=v=>v.toFixed(2), f3=v=>v.toFixed(3);
    const lerp=(st,t)=>{ for(let i=1;i<st.length;i++) if(t<=st[i][0]){ const [t0,v0]=st[i-1],[t1,v1]=st[i];
      return v0+(v1-v0)*(t-t0)/(t1-t0); } return st[st.length-1][1]; };
    const vw=y=>lerp([[0,.25],[148.5,.6],[237.6,1],[297,.2]],y);                 /* grid fade */

    /* ---- the AM wave: message m, index a, carrier period Tc, baseline y0 */
    const x0=6, xEnd=124, y0=206, A=11, a=.6, Tc=3.1;
    const m=x=>.72*Math.sin(2*Math.PI*(x-x0)/52)+.28*Math.sin(2*Math.PI*(x-x0)/21+1.1);
    const env=x=>A*(1+a*m(x));
    const up=x=>y0-env(x), lo=x=>y0+env(x);
    const car=x=>y0-env(x)*Math.cos(2*Math.PI*(x-x0)/Tc);
    const hw=x=>lerp([[x0,0],[x0+18,1],[xEnd-26,1],[xEnd,0]],x);               /* side fade */
    const seg=(g,c,o,w,step)=>{ let s=''; for(let p=x0;p<xEnd-1e-6;p+=2){ const z=Math.min(xEnd,p+2); let d='';
        for(let x=p;x<=z+1e-6;x+=(step||.4)) d+=(d?'L':'M')+f(x)+' '+f(g(x));
        s+=`<path d="${d}" stroke="${c}" stroke-opacity="${f3(o*hw(p+1))}" stroke-width="${w}"/>`; } return s; };
    let samples='';
    for(let k=1;k*7.75+x0<xEnd;k++){ const x=x0+k*7.75, h=hw(x); if(h<.05) continue;
      samples+=`<line x1="${f(x)}" y1="${y0}" x2="${f(x)}" y2="${f(up(x))}" stroke-opacity="${f3(.55*h)}"/>`+
               `<circle cx="${f(x)}" cy="${f(up(x))}" r="0.95" fill-opacity="${f3(h)}"/>`; }

    /* ---- the spectrum: carrier at cx, sidebands of half-width W, baseline yb */
    const cx=165, yb=y0+22, W=17, Hc=46, Hs=21;
    const band=(c,dir)=>{ let d=`M${f(c)} ${f(yb)}`;
      for(let k=0;k<=40;k++){ const u=k/40, x=c+dir*u*W, h=Hs*(1-u*u)*(0.55+0.45*Math.cos(Math.PI*u*1.6)**2);
        d+=`L${f(x)} ${f(yb-h)}`; } return d+`L${f(c+dir*W)} ${f(yb)}Z`; };
    const spec=`<line x1="${f(cx-2.2*W)}" y1="${f(yb)}" x2="${f(cx+2.2*W)}" y2="${f(yb)}" stroke="#C9D4DE" stroke-opacity=".45" stroke-width=".3"/>`+
      `<path d="${band(cx,-1)}" fill="#E0B070" fill-opacity=".22" stroke="#E0B070" stroke-width=".5"/>`+
      `<path d="${band(cx,1)}" fill="#E0B070" fill-opacity=".22" stroke="#E0B070" stroke-width=".5"/>`+
      `<line x1="${cx}" y1="${f(yb)}" x2="${cx}" y2="${f(yb-Hc)}" stroke="#8AD6E0" stroke-width=".7"/>`+
      `<path d="M${f(cx-1.6)} ${f(yb-Hc+2.6)}L${cx} ${f(yb-Hc)}L${f(cx+1.6)} ${f(yb-Hc+2.6)}" fill="none" stroke="#8AD6E0" stroke-width=".7"/>`+
      `<g stroke="#C9D4DE" stroke-opacity=".4" stroke-width=".22" stroke-dasharray="1.2 1.2">`+
        `<line x1="${f(cx-W)}" y1="${f(yb+12)}" x2="${f(cx-W)}" y2="${f(yb-Hs-8)}"/><line x1="${f(cx+W)}" y1="${f(yb+12)}" x2="${f(cx+W)}" y2="${f(yb-Hs-8)}"/></g>`+
      `<g font-family="ui-monospace,'SF Mono',Menlo,Consolas,monospace" font-size="3.6" fill="#C9D4DE" text-anchor="middle">`+
        `<text x="${cx}" y="${f(yb+6)}">f<tspan font-size="2.6" dy="1">c</tspan></text>`+
        `<text x="${f(cx-W/2)}" y="${f(yb-Hs-4)}" fill-opacity=".8">LSB</text><text x="${f(cx+W/2)}" y="${f(yb-Hs-4)}" fill-opacity=".8">USB</text>`+
        `<text x="${cx}" y="${f(yb+16.5)}" fill-opacity=".7">2W</text></g>`+
      `<g stroke="#C9D4DE" stroke-opacity=".45" stroke-width=".25" fill="none">`+
        `<line x1="${f(cx-W)}" y1="${f(yb+11)}" x2="${f(cx+W)}" y2="${f(yb+11)}"/>`+
        `<path d="M${f(cx-W+1.4)} ${f(yb+10)}L${f(cx-W)} ${f(yb+11)}L${f(cx-W+1.4)} ${f(yb+12)}M${f(cx+W-1.4)} ${f(yb+10)}L${f(cx+W)} ${f(yb+11)}L${f(cx+W-1.4)} ${f(yb+12)}"/></g>`;

    let grid='';
    for(let x=0;x<=210;x+=7.5) for(let y=0;y<297;y+=15)
      grid+=`<line x1="${x}" y1="${y}" x2="${x}" y2="${Math.min(297,y+15)}" stroke-opacity="${f3(.07*vw(y+7.5))}"/>`;
    for(let y=y0%7.5;y<=297;y+=7.5) grid+=`<line x1="0" y1="${f(y)}" x2="210" y2="${f(y)}" stroke-opacity="${f3(.07*vw(y))}"/>`;

    return `<svg class="cv-art" viewBox="0 0 210 297" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs>
<radialGradient id="cv-bg" cx="55%" cy="70%" r="78%"><stop offset="0" stop-color="#15384F"/><stop offset=".55" stop-color="#0D2337"/><stop offset="1" stop-color="#07111C"/></radialGradient>
</defs>
<rect width="210" height="297" fill="url(#cv-bg)"/>
<g stroke="#9FB6CC" stroke-width=".18">${grid}</g>
<g fill="none" stroke-linejoin="round" stroke-linecap="round">
${seg(()=>y0,'#C9D4DE',.3,.25)}
${seg(car,'#6FC3CF',.14,1.6,.15)}
${seg(car,'#8AD6E0',.95,.4,.15)}
${seg(up,'#E0B070',.85,.45)}
${seg(lo,'#E0B070',.85,.45)}
</g>
<g stroke="#E09A6A" stroke-width=".35" fill="#F2B48A">${samples}</g>
${spec}
</svg>`;
  };

  /* State of one renderNotes call: the open chapter and section, the sections
     of each chapter for the contents, and the numbered figures and tables. */
  let S = null;
  const pg = id => `<span class="pg" data-target="${id}"></span>`;
  /* A list entry is the caption's first sentence: the caption explains the
     figure, the list only names it. The cut is made in the source text and
     never inside $...$, so no formula is split. `short` overrides it. */
  const firstSentence = s => { s=String(s); let m=false;
    for(let i=0;i<s.length;i++){ if(s[i]==='$') m=!m;
      else if(!m && s[i]==='.' && (i===s.length-1 || s[i+1]===' ')) return s.slice(0,i+1); }
    return s; };
  const caption = (it, kind) => {
    if(!S || !S.captions || !S.ch) return {id:'', html:it.cap?`<figcaption>${md(it.cap)}</figcaption>`:''};
    const L = kind==='Figure' ? S.lof : S.lot, n = L.filter(e=>e.ch===S.ch).length + 1,
          num = S.ch+'.'+n, id = (kind==='Figure'?'fig-':'tab-')+S.ch+'-'+n;
    if(!it.cap) console.warn('NOTES: '+kind+' '+num+' has no caption');
    L.push({ch:S.ch, num, id, text: it.short || (it.cap ? firstSentence(it.cap) : S.sec)});
    return {id:` id="${id}"`, html:`<figcaption><span class="fl">${kind} ${num}</span>${it.cap?' '+md(it.cap):''}</figcaption>`};
  };
  /* Callout and worked-example icons: one 24-unit stroke set, drawn in the
     colour of the title they sit in. */
  const ICONS = {
    note: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.6v.01"/>',
    warn: '<path d="M12 3.6 2.6 20h18.8z"/><path d="M12 10v4.6M12 17.4v.01"/>',
    err:  '<circle cx="12" cy="12" r="9.5"/><path d="m8.6 8.6 6.8 6.8m0-6.8-6.8 6.8"/>',
    ok:   '<circle cx="12" cy="12" r="9.5"/><path d="m7.6 12.4 3 3 5.8-6.2"/>',
    ex:   '<path d="M4 20h4L19.2 8.8l-4-4L4 16z"/><path d="m13.4 6.6 4 4"/>'
  };
  const ico = k => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

  const R = {
    page:   ()=>'</div><div class="page">',
    /* The mark comes from `build/src/icon.svg`, injected by whichever builder
       made this page. One drawing, three documents. */
    title:  b=>`<div class="title"><div class="mark">${window.ICON_SVG||''}</div><p class="kicker">${md(b.kicker)}</p>
       <h1 class="doc">${md(b.text)}</h1>${b.sub?`<p class="lead">${md(b.sub)}</p>`:''}
       ${b.meta?`<div class="meta">${b.meta.map(([k,v])=>`<div><b>${md(k)}</b>${md(v)}</div>`).join('')}</div>`:''}</div>`,
    /* The front cover is a full-bleed page of its own (named page `cover`, no
       margins, so no running footer). Its artwork is drawn from the functions it
       shows: a sinc pulse, its samples, and a damped cosine behind them. */
    cover:  b=>`<div class="cover">${COVER_ART()}
       <div class="cv-top"><div class="mark">${window.ICON_SVG||''}</div><p class="kicker">${md(b.kicker)}</p></div>
       <div class="cv-title"><h1 class="doc">${md(b.text)}</h1><div class="cv-rule"></div>
       ${b.sub?`<p class="cv-sub">${md(b.sub)}</p>`:''}</div>
       <div class="cv-author"><p class="cv-name">Hüseyin Uğur Yıldız</p>
       <p>IEEE Senior Member</p><p>Associate Professor of Electrical and Electronics Engineering</p>
       <p>TED University, Ankara, Türkiye</p></div>
       <div class="cv-foot">${b.foot?`<div class="cv-ed">${md(b.foot)}</div>`:''}
       <div class="cv-credit">© 2026 <a href="https://huguryildiz.com/">huguryildiz.com</a> · Course content: <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a></div></div></div>`,
    /* Last-page colophon: document name, version, licence. */
    colophon: b=>`<div class="colophon"><div class="mark">${window.ICON_SVG||''}</div>
       <p class="cl-doc">Communication Systems &middot; ${md(b.doc)}</p>
       <table class="cl-hist"><tr><th>Version</th><th>Date</th><th>Changes</th></tr>${
         window.DOC_HISTORY.map(([v,d,c])=>`<tr><td>${md(v)}</td><td>${md(d)}</td><td>${md(c)}</td></tr>`).join('')}</table>
       <p>© 2026 <a href="https://huguryildiz.com/">huguryildiz.com</a> · Course content: <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a></p></div>`,
    /* A numbered heading opens a chapter: its key is the last word of `num`
       (CHAPTER 1 -> 1, APPENDIX A -> A), its id is `ch-<key>`, and the figure
       and table counters restart. A numbered h2 gets the id `sec-<num>`. The
       contents rows, the lists and the PDF bookmarks all point at these ids. */
    h1:     b=>{ let num='', id='';
       if(b.num){ const w=String(b.num).trim().split(/\s+/), k=w.pop();
         if(S){ S.ch=k; S.sec=b.text; S.secs[k]=[]; S.chs.push({k,w:w.join(' '),text:b.text}); }
         id=` id="ch-${k}"`; num=`<span class="num"><span class="w">${md(w.join(' '))}</span><span class="k">${md(k)}</span></span>`; }
       return `<h1${b.num?' class="ch"':''}${id}>${num}${md(b.text)}</h1>${b.rule!==false?'<hr class="thick">':''}`; },
    h2:     b=>{ if(S){ S.sec=b.text; if(b.num&&S.ch) S.secs[S.ch].push({num:b.num,text:b.text}); }
       return `<h2${b.num?` id="sec-${b.num}"`:''}>${b.num?`<span class="num">${b.num}</span>`:''}${md(b.text)}</h2>`; },
    h3:     b=>`<h3>${md(b.text)}</h3>`,
    p:      b=>`<p${b.lead?' class="lead"':''}>${md(b.text)}</p>`,
    ul:     b=>`<ul>${b.items.map(i=>`<li>${md(i)}</li>`).join('')}</ul>`,
    ol:     b=>`<ol>${b.items.map(i=>`<li>${md(i)}</li>`).join('')}</ol>`,
    eq:     b=>`<div class="eq ${b.big?'big':''}">${T(b.tex,true)}</div>`,
    eqbox:  b=>`<div class="eqbox">${b.cap?`<div class="cap">${md(b.cap)}</div>`:''}
       ${(Array.isArray(b.tex)?b.tex:[b.tex]).map(t=>`<div class="eq ${b.big?'big':''}">${T(t,true)}</div>`).join('')}
       ${b.after?`<div class="after">${md(b.after)}</div>`:''}</div>`,
    box:    b=>{ const i=ico(ICONS[b.kind]?b.kind:'note'), body=md(b.html);
       return `<div class="box ${b.kind||''}">${b.hd?`<span class="t">${i}${md(b.hd)}</span>${body}`:body.replace('<span class="t">','<span class="t">'+i)}</div>`; },
    /* A label that carries its reason ("Step 2 · …") is set as a heading row
       above its answer; a short label keeps the narrow column. */
    ex:     b=>`<div class="ex"><div class="h">${ico('ex')}${md(b.hd||'Example')}</div><dl>${
       b.rows.map(([k,v])=>`<dt${/\s[·—]\s/.test(k)?' class="wide"':''}>${md(k)}</dt><dd>${md(v)}</dd>`).join('')}</dl></div>`,
    fig:    b=>{ const c=caption(b,'Figure');
       return `<figure${c.id}>${typeof b.svg==='function'?b.svg():b.svg}
       ${c.html}</figure>`; },
    figrow: b=>`<div class="figrow ${b.n===3?'three':'two'}">${b.items.map(it=>{ const c=caption(it,'Figure');
       return `<figure${c.id}>${typeof it.svg==='function'?it.svg():it.svg}${c.html}</figure>`; }).join('')}</div>`,
    /* A table's caption sits above it, as a table's caption does in print. */
    table:  b=>{ const c=caption(b,'Table'), t=`<table>${b.head?`<tr>${b.head.map(h=>`<th>${md(h)}</th>`).join('')}</tr>`:''}
       ${b.rows.map(r=>`<tr>${r.map(c=>`<td>${md(c)}</td>`).join('')}</tr>`).join('')}</table>`;
       return c.html?`<figure class="tbl"${c.id}>${c.html}${t}</figure>`:t; },
    /* A contents row is number, title, summary and — where the same material is
       developed at length in the course textbook — an anchor into it. The anchor
       always carries its `OW` marker: these chapter numbers and the textbook's do
       not agree, and a bare section mark would read as one of these.
       The anchor is written before the summary so that grid auto-placement puts
       it on the title line; the summary then spans the two columns beneath.
       Each row links to its chapter and carries an empty page-number slot that
       notes/topdf.js fills when it prints; the sections of the chapter are
       listed under it once the whole document has been rendered. */
    toc:    b=>`<div class="toc"><!--TOCFRONT-->${b.items.map(([n,t,s,a])=>{ const k=String(n).trim();
       return `<div class="c"><div class="n">${md(n)}</div><a class="t" href="#ch-${k}">${md(t)}</a>${
         `<div class="a">${a?md(a):''}</div>`}${pg('ch-'+k)}<div class="s">${md(s)}</div><!--TOCSEC:${k}--></div>`; }).join('')}</div>`,
    lists:  ()=>'<!--LISTS-->',
    hr:     ()=>'<hr>',
    q:      b=>`<div class="q"><span class="n">${b.n}</span> ${md(b.text)}${
       b.ans?`<div class="ans">Answer: ${md(b.ans)}</div>`:''}</div>`,
    raw:    b=>b.html
  };

  /* The three document editions build their own blocks from CONTENT, so they need
     the same inline renderer the block types use. One renderer, one behaviour. */
  window.renderInline = md;

  /* With `captions` on (the lecture notes), every figure and table inside a
     chapter is numbered by chapter, and a List of Figures and a List of Tables
     are set on their own pages between the contents and Chapter 1. */
  window.renderNotes = function(blocks, host, opts){
    opts = opts || {};
    S = {captions:!!opts.captions, ch:null, sec:'', chs:[], secs:{}, lof:[], lot:[]};
    const first = blocks.findIndex(b=>b.t==='h1' && b.num);
    if(S.captions && first>0) blocks = blocks.slice(0,first).concat([{t:'lists'},{t:'page'}], blocks.slice(first));
    let html = '<div class="page">' + blocks.map(b=>{
      const f=R[b.t]; return f?f(b):'';
    }).join('') + '</div>';
    const row = (cls,n,text,id) => `<a class="${cls}" href="#${id}"><span class="ln">${n}</span><span class="lt">${md(text)}</span><span class="ld"></span>${pg(id)}</a>`;
    const list = (L,id,title) => `<h1 id="${id}">${title}</h1><hr class="thick"><div class="lol">${S.chs.map(c=>{
      const e=L.filter(x=>x.ch===c.k); return e.length?`<div class="lg">${md(c.w)} ${md(c.k)} &middot; ${md(c.text)}</div>`+
        e.map(x=>row('lr',x.num,x.text,x.id)).join(''):''; }).join('')}</div>`;
    const front = [S.lof.length&&['lof','List of Figures'], S.lot.length&&['lot','List of Tables']].filter(Boolean);
    html = html
      .replace(/<!--TOCSEC:([^>]*?)-->/g, (m,k)=>(S.secs[k]||[]).map(x=>row('sr',x.num,x.text,'sec-'+x.num)).join(''))
      .replace('<!--TOCFRONT-->', S.captions ? front.map(([id,t])=>
        `<div class="c fm"><div class="n"></div><a class="t" href="#${id}">${t}</a><div class="a"></div>${pg(id)}</div>`).join('') : '')
      .replace('<!--LISTS-->', front.map(([id,t])=>list(id==='lof'?S.lof:S.lot,id,t)).join(R.page()));
    host.innerHTML = html;
    S = null;
  };
})();
