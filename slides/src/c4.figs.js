/* Chapter 4 figures. Each svg[data-fig] in the deck is drawn by FIG[name].
   Data and seeds follow the course figures of Module 4. */
const CL={in:'#14707F',h:'#C08422',out:'#4A7A46',mid:'#6A5A92',err:'#A63B2A',ink:'#23264A',mute:'#7A8094',grid:'#E6E9F0',frame:'#9AA3AD',
  fin:'rgba(20,112,127,.16)',fmid:'rgba(106,90,146,.16)',fh:'rgba(192,132,34,.14)',fout:'rgba(74,122,70,.16)',ferr:'rgba(166,59,42,.16)'};
const TAU=2*Math.PI;
const FIG={};

/* a label with light markup: _x or _{..} subscript, ^x or ^{..} superscript, single letters italic, ~Word upright */
function lab(p,x,y,s,o){o=o||{};const fs=o.fs||24;
  const e=mk('text',{x,y,'text-anchor':o.a||'middle','font-size':fs,fill:o.c||CL.ink,'font-family':"'Source Sans 3',Arial,sans-serif"},p);
  if(o.w)e.setAttribute('font-weight',o.w);
  let cur=0;const parts=String(s).split(/(_\{[^}]*\}|_[A-Za-z0-9]|\^\{[^}]*\}|\^[A-Za-z0-9])/);
  for(const part of parts){if(!part)continue;let mode=0,t=part;
    if(part[0]==='_'){mode=1;t=part[1]==='{'?part.slice(2,-1):part.slice(1)}
    else if(part[0]==='^'){mode=-1;t=part[1]==='{'?part.slice(2,-1):part.slice(1)}
    const target=mode===1?0.32*fs:mode===-1?-0.45*fs:0;let first=true;
    t.split(/(~[A-Za-z]+|[A-Za-z]+)/).forEach(sg=>{if(!sg)return;const ts=mk('tspan',{},e);
      let up=false;if(sg[0]==='~'){sg=sg.slice(1);up=true}
      ts.textContent=sg;if(/^[A-Za-z]$/.test(sg)&&!up&&!o.up)ts.setAttribute('font-style','italic');
      if(mode)ts.setAttribute('font-size',(fs*0.7).toFixed(1));
      if(first){if(target!==cur)ts.setAttribute('dy',(target-cur).toFixed(1));cur=target;first=false}})}
  return e}
const neg=v=>{const s=String(+v.toFixed(6));return s[0]==='-'?'−'+s.slice(1):s};
const tks=(a,b,st)=>{const r=[];for(let v=a;v<=b+1e-9;v+=st)r.push(+v.toFixed(6));return r};
/* axes: o.xr, o.yr, o.xt / o.yt (numbers or [value,label]), o.xl / o.yl names, margins l r t b */
function AX(svg,o){const W=+svg.getAttribute('width'),H=+svg.getAttribute('height');
  const x0=o.l??96,pr=o.r??34,y0=o.t??50,pb=o.b??78,w=W-x0-pr,h=H-y0-pb;
  const X=v=>x0+(v-o.xr[0])/(o.xr[1]-o.xr[0])*w,Y=v=>y0+h-(v-o.yr[0])/(o.yr[1]-o.yr[0])*h;
  const g=mk('g',{},svg);const T=t=>Array.isArray(t)?t:[t,neg(t)];
  (o.xt||[]).map(T).forEach(([v,s])=>{const x=X(v);if(o.grid!==false)mk('line',{x1:x,x2:x,y1:y0,y2:y0+h,stroke:CL.grid,'stroke-width':1.5},g);
    mk('line',{x1:x,x2:x,y1:y0+h,y2:y0+h+8,stroke:CL.ink,'stroke-width':1.5},g);lab(g,x,y0+h+34,s,{fs:o.tfs||23,up:true})});
  (o.yt||[]).map(T).forEach(([v,s])=>{const y=Y(v);if(o.grid!==false)mk('line',{x1:x0,x2:x0+w,y1:y,y2:y,stroke:CL.grid,'stroke-width':1.5},g);
    mk('line',{x1:x0-8,x2:x0,y1:y,y2:y,stroke:CL.ink,'stroke-width':1.5},g);lab(g,x0-13,y+8,s,{fs:o.tfs||23,a:'end',up:true})});
  if(o.yr[0]<0&&o.yr[1]>0)mk('line',{x1:x0,x2:x0+w,y1:Y(0),y2:Y(0),stroke:CL.frame,'stroke-width':1.5},g);
  if(o.xr[0]<0&&o.xr[1]>0&&o.vzero)mk('line',{x1:X(0),x2:X(0),y1:y0,y2:y0+h,stroke:CL.frame,'stroke-width':1.5},g);
  mk('rect',{x:x0,y:y0,width:w,height:h,fill:'none',stroke:CL.frame,'stroke-width':1.8},g);
  if(o.xl)lab(g,x0+w/2,Math.min(y0+h+(o.xlo||70),H-13),o.xl,{fs:o.xfs||26});   // keep the axis name inside the frame
  if(o.yl)lab(g,x0,Math.max(y0-16,27),o.yl,{fs:26,a:'start'});   // keep the axis name inside the frame
  const id='k'+(++clipN);const cp=mk('clipPath',{id},g);mk('rect',{x:x0,y:y0-2,width:w,height:h+4},cp);
  return {X,Y,g,clip:`url(#${id})`,x0,y0,w,h}}
/* a trace; NaN breaks it */
function C(ax,f,a,b,o){o=o||{};const n=o.n||600;let d='',pen=false;
  for(let i=0;i<=n;i++){const t=a+(b-a)*i/n,v=f(t);if(!isFinite(v)){pen=false;continue}
    d+=(pen?'L':'M')+ax.X(t).toFixed(1)+' '+ax.Y(v).toFixed(1);pen=true}
  const e=mk('path',{d,fill:'none',stroke:o.c||CL.in,'stroke-width':o.sw||3,'stroke-linejoin':'round','clip-path':ax.clip},ax.g);
  if(o.dash)e.setAttribute('stroke-dasharray',o.dash);if(o.op)e.setAttribute('opacity',o.op);return e}
function PL(ax,P,o){o=o||{};const d=P.map((q,i)=>(i?'L':'M')+ax.X(q[0]).toFixed(1)+' '+ax.Y(q[1]).toFixed(1)).join('');
  return mk('path',{d,fill:'none',stroke:o.c||CL.in,'stroke-width':o.sw||3,'stroke-linejoin':'round','clip-path':ax.clip},ax.g)}
/* filled area under f between a and b */
function AR(ax,f,a,b,o){o=o||{};const n=o.n||400;let d=`M${ax.X(a).toFixed(1)} ${ax.Y(0).toFixed(1)}`;
  for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;d+='L'+ax.X(t).toFixed(1)+' '+ax.Y(f(t)).toFixed(1)}
  d+=`L${ax.X(b).toFixed(1)} ${ax.Y(0).toFixed(1)}Z`;return mk('path',{d,fill:o.c||CL.fin,stroke:'none','clip-path':ax.clip},ax.g)}
/* an impulse of weight w drawn as an arrow from zero; the head points away from zero */
function IMP(ax,x,w,o){o=o||{};const c=o.c||CL.in,X=ax.X(x),y0=ax.Y(0),y1=ax.Y(w),s=w>=0?1:-1;
  const g=mk('g',o.op?{opacity:o.op}:{},ax.g);
  mk('line',{x1:X,x2:X,y1:y0,y2:y1+s*14,stroke:c,'stroke-width':o.sw||3.5},g);
  mk('path',{d:`M${X-9} ${y1+s*16}L${X} ${y1}L${X+9} ${y1+s*16}Z`,fill:c},g);return g}
function VL(ax,x,o){o=o||{};return mk('line',{x1:ax.X(x),x2:ax.X(x),y1:ax.y0,y2:ax.y0+ax.h,stroke:o.c||CL.mute,'stroke-width':o.sw||1.8,'stroke-dasharray':o.dash||'7 6'},ax.g)}
function HL(ax,y,o){o=o||{};return mk('line',{x1:ax.x0,x2:ax.x0+ax.w,y1:ax.Y(y),y2:ax.Y(y),stroke:o.c||CL.mute,'stroke-width':o.sw||1.8,'stroke-dasharray':o.dash||'7 6'},ax.g)}
/* a bracket from x1 to x2 at height y with a label above it */
function SPAN(ax,x1,x2,y,s,o){o=o||{};const c=o.c||CL.h,Y=ax.Y(y),a=ax.X(x1),b=ax.X(x2);
  mk('path',{d:`M${a} ${Y+9}V${Y}H${b}V${Y+9}`,fill:'none',stroke:c,'stroke-width':2.5},ax.g);
  lab(ax.g,(a+b)/2,Y-10,s,{c,fs:o.fs||24})}
function RECT(ax,x1,y1,x2,y2,o){o=o||{};const e=mk('rect',{x:ax.X(x1),y:ax.Y(y2),width:ax.X(x2)-ax.X(x1),height:ax.Y(y1)-ax.Y(y2),
  fill:o.fill||CL.fh,stroke:o.c||CL.h,'stroke-width':2},ax.g);if(o.dash!==false)e.setAttribute('stroke-dasharray',o.dash||'8 6');return e}
function DOT(ax,x,y,o){o=o||{};return mk('circle',{cx:ax.X(x),cy:ax.Y(y),r:o.r||7,fill:o.c||CL.in},ax.g)}
function NOTE(ax,x,y,s,o){o=o||{};return lab(ax.g,ax.X(x),ax.Y(y),s,Object.assign({c:o.c||CL.ink,fs:24},o))}
/* block-diagram pieces in pixel coordinates */
function BOX(g,x,y,w,h,s,o){o=o||{};mk('rect',{x,y,width:w,height:h,fill:o.fill||'#FFFFFF',stroke:o.c||CL.ink,'stroke-width':2.5,rx:4},g);
  lab(g,x+w/2,y+h/2+(o.fs||26)*0.35,s,{fs:o.fs||26,c:o.tc||CL.ink,up:o.up})}
function ARR(g,x1,y1,x2,y2,o){o=o||{};const c=o.c||CL.ink,a=Math.atan2(y2-y1,x2-x1),L=14;
  mk('line',{x1,y1,x2:x2-Math.cos(a)*L,y2:y2-Math.sin(a)*L,stroke:c,'stroke-width':2.5},g);
  mk('path',{d:`M${x2} ${y2}L${x2-L*Math.cos(a)+6*Math.sin(a)} ${y2-L*Math.sin(a)-6*Math.cos(a)}L${x2-L*Math.cos(a)-6*Math.sin(a)} ${y2-L*Math.sin(a)+6*Math.cos(a)}Z`,fill:c},g)}
function WIRE(g,d,o){o=o||{};mk('path',{d,fill:'none',stroke:o.c||CL.ink,'stroke-width':2.5},g)}
function SUMN(g,x,y,r){r=r||20;mk('circle',{cx:x,cy:y,r,fill:'#fff',stroke:CL.ink,'stroke-width':2.5},g);
  mk('path',{d:`M${x-r*0.6} ${y}H${x+r*0.6}M${x} ${y-r*0.6}V${y+r*0.6}`,stroke:CL.ink,'stroke-width':2.5},g)}
function MUL(g,x,y,r){r=r||20;mk('circle',{cx:x,cy:y,r,fill:'#fff',stroke:CL.ink,'stroke-width':2.5},g);
  const k=r*0.45;mk('path',{d:`M${x-k} ${y-k}L${x+k} ${y+k}M${x-k} ${y+k}L${x+k} ${y-k}`,stroke:CL.ink,'stroke-width':2.5},g)}
const G=svg=>mk('g',{},svg);

/* shrink any display equation that is wider than its drawing unit, so conversion does not clip it */
function fitMaths(){document.querySelectorAll('.M').forEach(m=>{
  const box=m.closest('.ctl')||m.parentElement;                      /* the unit that becomes one picture */
  const col=m.closest('[style*="grid-template-columns"]>div')||box;   /* the layout column around it */
  const over=()=>{const lim=Math.min(box.getBoundingClientRect().right,col.getBoundingClientRect().right);
    return [...m.querySelectorAll('.base')].some(b=>b.getBoundingClientRect().right>lim+2)};
  let size=parseFloat(getComputedStyle(m).fontSize);
  while(over()&&size>22){size-=1;m.style.fontSize=size+'px'}})}
window.addEventListener('load',fitMaths);setTimeout(fitMaths,300);

/* ---------- the module's seeded randomness: mulberry32 uniforms, Box-Muller Gaussians (same keys and seeds as the course figures) ---------- */
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
const MEMO={};
function uniforms(key,seed,n){if(!MEMO[key]){const r=rng(seed);MEMO[key]=Array.from({length:n},r)}return MEMO[key]}
function gaussians(key,seed,n){if(!MEMO[key]){const r=rng(seed),out=[];while(out.length<n){const u=Math.max(1e-12,r()),v=r(),R=Math.sqrt(-2*Math.log(u));out.push(R*Math.cos(TAU*v),R*Math.sin(TAU*v))}MEMO[key]=out.slice(0,n)}return MEMO[key]}
/* small numerical helpers */
const gpdf=(x,m,s)=>Math.exp(-(x-m)*(x-m)/(2*s*s))/Math.sqrt(TAU*s*s);
const choose=(n,k)=>{let c=1;for(let i=1;i<=k;i++)c=c*(n-k+i)/i;return c};
const binom=(n,p,k)=>choose(n,k)*Math.pow(p,k)*Math.pow(1-p,n-k);
const sinc=x=>Math.abs(x)<1e-9?1:Math.sin(Math.PI*x)/(Math.PI*x);
const tri=x=>Math.max(0,1-Math.abs(x));
/* stems: a line from zero and a dot at each point */
function STEM(ax,P,o){o=o||{};const c=o.c||CL.in;P.forEach(([x,y])=>{mk('line',{x1:ax.X(x),x2:ax.X(x),y1:ax.Y(0),y2:ax.Y(y),stroke:c,'stroke-width':o.sw||3},ax.g);
  mk('circle',{cx:ax.X(x),cy:ax.Y(y),r:o.r||7,fill:c},ax.g)})}
/* one panel of a stacked figure: a nested svg at height y */
function SUB(s,y,h){return mk('svg',{x:0,y,width:s.getAttribute('width'),height:h},s)}
/* scatter dots */
function SC(ax,x,y,c){mk('circle',{cx:ax.X(x).toFixed(1),cy:ax.Y(y).toFixed(1),r:4.2,fill:c,opacity:0.5,'clip-path':ax.clip},ax.g)}

/* ===================== 4.0 opening: sample functions, R_X, a filtered spectrum ===================== */
FIG.open=s=>{const H=+s.getAttribute('height'),h=(H-10)/3;
  const a=AX(SUB(s,0,h),{xr:[0,3],yr:[-1.4,1.4],xt:tks(0,3,1),yt:[-1,1],xl:'t  (ms)',yl:'x(t)',t:34,b:80,xlo:68});
  [[0.3,null],[2.2,'9 7'],[4.4,'3 6']].forEach(([th,d])=>C(a,t=>Math.cos(TAU*t+th),0,3,{dash:d,sw:2.6}));
  const b=AX(SUB(s,h,h),{xr:[-2,2],yr:[-0.7,0.7],xt:tks(-2,2,1),yt:[-0.5,0.5],xl:'τ  (ms)',yl:'R_X(τ)',t:34,b:80,xlo:68});
  C(b,t=>0.5*Math.cos(TAU*t),-2,2,{c:CL.mid,sw:3});
  const c=AX(SUB(s,2*h,h+10),{xr:[-4,4],yr:[0,1.3],xt:tks(-4,4,1),yt:[],xl:'f  (kHz)',yl:'spectrum',t:34,b:80,xlo:68});
  const Hf=f=>1/(1+Math.pow((Math.abs(f)-2.2)/0.45,4));
  HL(c,0.4,{c:CL.mute});C(c,Hf,-4,4,{c:CL.h,dash:'9 7',sw:2.4,n:900});C(c,f=>0.4*Hf(f)*Hf(f),-4,4,{c:CL.out,sw:3.5,n:900})};

/* ===================== 4.1 probability review ===================== */
FIG.die=s=>{const g=G(s),W=+s.getAttribute('width'),H=+s.getAttribute('height');
  mk('rect',{x:20,y:20,width:W-40,height:H-40,rx:10,fill:'none',stroke:CL.mute,'stroke-width':2},g);lab(g,W-40,58,'Ω',{c:CL.mute,a:'end',fs:30});
  lab(g,44,58,'ringed: E_1 = {odd}',{c:CL.in,a:'start',fs:24});
  mk('rect',{x:70,y:H/2+14,width:W-140,height:H/2-64,rx:8,fill:CL.fmid,stroke:CL.mid,'stroke-width':2.5},g);
  lab(g,W-80,H-34,'E_2 = {X > 3}',{c:CL.mid,a:'end',fs:24});
  for(let k=1;k<=6;k++){const x=W/2+(((k-1)%3)-1)*170,y=k<=3?H*0.33:H*0.66,odd=k%2;
    mk('circle',{cx:x,cy:y,r:44,fill:'#fff',stroke:odd?CL.in:CL.mute,'stroke-width':odd?4:2},g);lab(g,x,y+12,String(k),{fs:36})}};
function tree(s,L){const g=G(s),W=+s.getAttribute('width'),H=+s.getAttribute('height');const sx=W/560,Y=y=>14+y*(H-36)/360,X=x=>x*sx;
  const ln=(x1,y1,x2,y2,c)=>WIRE(g,`M${X(x1)} ${Y(y1)}L${X(x2)} ${Y(y2)}`,{c});
  const tx=(x,y,t,a,c,fs)=>lab(g,X(x),Y(y),t,{a,c,fs:fs||24});
  tx(26,206,'start','middle',CL.mute,22);ln(40,200,180,108,CL.in);ln(40,200,180,292,CL.in);
  tx(186,116,'X = 0','start',CL.in,26);tx(186,300,'X = 1','start',CL.in,26);tx(100,140,L.p0,'end',CL.in);tx(100,284,L.p1,'end',CL.in);
  ln(262,104,392,56,CL.h);ln(262,112,392,156,CL.h);ln(262,292,392,246,CL.h);ln(262,300,392,346,CL.h);
  tx(318,64,L.a00,'end',CL.h);tx(334,170,L.a01,'end',CL.h);tx(318,254,L.a10,'end',CL.h);tx(334,360,L.a11,'end',CL.h);
  tx(400,64,L.y00,'start',CL.out);tx(400,164,L.y01,'start',CL.out);tx(400,254,L.y10,'start',CL.out);tx(400,354,L.y11,'start',CL.out)}
FIG.treeSym=s=>tree(s,{p0:'p_0',p1:'p_1',a00:'1−ε_0',a01:'ε_0',a10:'ε_1',a11:'1−ε_1',y00:'Y = 0',y01:'Y = 1',y10:'Y = 0',y11:'Y = 1'});
FIG.treeEx=s=>tree(s,{p0:'0.4',p1:'0.6',a00:'0.98',a01:'0.02',a10:'0.05',a11:'0.95',y00:'Y=0:  0.392',y01:'Y=1:  0.008',y10:'Y=0:  0.030',y11:'Y=1:  0.570'});
FIG.jointBars=s=>{const a=AX(s,{xr:[0.4,4.6],yr:[0,0.7],xt:[[1,'(0,0)'],[2,'(0,1)'],[3,'(1,0)'],[4,'(1,1)']],yt:[0.3,0.6],xl:'(x, y)',yl:'P(X=x, Y=y)',grid:false});
  STEM(a,[[1,0.392],[4,0.570]],{c:CL.out});STEM(a,[[2,0.008],[3,0.030]],{c:CL.err});
  NOTE(a,1,0.44,'0.392',{c:CL.out});NOTE(a,4,0.62,'0.570',{c:CL.out});NOTE(a,2,0.07,'0.008',{c:CL.err});NOTE(a,3,0.09,'0.030',{c:CL.err})};
FIG.binPmf=s=>{const a=AX(s,{xr:[-0.6,5.6],yr:[0,0.5],xt:tks(0,5,1),yt:[0.1,0.2,0.3,0.4],xl:'k',yl:'P(X = k)',grid:false});
  const pm=[];for(let k=0;k<=5;k++)pm.push([k,binom(5,0.2,k)]);STEM(a,pm,{c:CL.mid})};
FIG.binCdf=s=>{const a=AX(s,{xr:[-1,6],yr:[0,1.12],xt:tks(-1,6,1),yt:[0.25,0.5,0.75,1],xl:'x',yl:'F_X(x)'});
  let c=0;for(let k=-1;k<=5;k++){if(k>=0)c+=binom(5,0.2,k);PL(a,[[Math.max(k,-1),c],[Math.min(k+1,6),c]],{c:CL.mid,sw:3.5});if(k>=0)DOT(a,k,c,{c:CL.mid,r:6})}
  HL(a,1,{c:CL.mute})};
FIG.gauss5=s=>{const m=2,sg=1.5,a=AX(s,{xr:[-3,8],yr:[0,0.32],xt:tks(-2,8,2),yt:[0.1,0.2,0.3],xl:'x',yl:'f_X(x)'});
  AR(a,u=>gpdf(u,m,sg),5,8,{c:CL.ferr});C(a,u=>gpdf(u,m,sg),-3,8,{c:CL.mid,sw:3.5});VL(a,5,{c:CL.err});VL(a,m,{c:CL.mute});
  NOTE(a,2.2,0.297,'m = 2',{c:CL.mute,a:'start'});NOTE(a,5.25,0.14,'Q(2) = 0.0228',{c:CL.err,a:'start'})};
function exGauss(s,band){const m=2,sg=3,a=AX(s,{xr:[-8,12],yr:[0,0.16],xt:tks(-8,12,4),yt:[0.05,0.1,0.15],xl:'x  (V)',yl:'f_X(x)'});
  if(band){AR(a,u=>gpdf(u,m,sg),-1,5,{c:CL.fout});VL(a,-1,{c:CL.out});VL(a,5,{c:CL.out});NOTE(a,2,0.06,'0.683',{c:CL.out,fs:28})}
  else{AR(a,u=>gpdf(u,m,sg),8,12,{c:CL.ferr});VL(a,8,{c:CL.err});NOTE(a,8.4,0.05,'Q(2) = 0.0228',{c:CL.err,a:'start'})}
  C(a,u=>gpdf(u,m,sg),-8,12,{c:CL.mid,sw:3.5})}
FIG.exGaussT=s=>exGauss(s,false);FIG.exGaussB=s=>exGauss(s,true);
FIG.linear=s=>{const a=AX(s,{xr:[-6,8],yr:[0,0.45],xt:tks(-6,8,2),yt:[0.1,0.2,0.3,0.4],xl:'x,  y',yl:'density'});
  C(a,u=>gpdf(u,0,1),-6,8,{dash:'9 7',sw:3});C(a,u=>gpdf(u,1,2),-6,8,{c:CL.mid,sw:3.5});
  NOTE(a,-1.6,0.39,'f_X',{c:CL.in,a:'end'});NOTE(a,3.4,0.2,'f_Y',{c:CL.mid,a:'start'})};
function scat(s,r){const u=gaussians('sc-u',11,260),w=gaussians('sc-w',23,260),a=AX(s,{xr:[-3.4,3.4],yr:[-3.4,3.4],xt:tks(-3,3,1),yt:tks(-3,3,1),xl:'x',yl:'y'});
  for(let i=0;i<260;i++)SC(a,u[i],r*u[i]+Math.sqrt(1-r*r)*w[i],CL.in);NOTE(a,3.2,2.9,'ρ = '+(r>0?'0.6':'−0.6'),{a:'end',c:CL.in})}
FIG.scatP=s=>scat(s,0.6);FIG.scatN=s=>scat(s,-0.6);
function covEx(s,second){const u=gaussians('cv-u',31,260),w=gaussians('cv-w',47,260);
  const a=AX(s,second?{xr:[-6,8],yr:[-4,14],xt:tks(-6,8,2),yt:tks(-4,12,4),xl:'z',yl:'w'}:{xr:[-2,6],yr:[-8,6],xt:tks(-2,6,2),yt:tks(-8,6,2),xl:'x',yl:'y'});
  for(let i=0;i<260;i++){const X=2+u[i],Y=-1+2*w[i];if(second)SC(a,X+Y,2*X-Y,CL.mid);else SC(a,X,Y,CL.in)}
  if(second){DOT(a,1,5,{c:CL.err});NOTE(a,7.7,12.6,'(E[Z], E[W]) = (1, 5)',{a:'end',c:CL.err})}else{DOT(a,2,-1,{c:CL.err});NOTE(a,5.8,4.6,'(E[X], E[Y]) = (2, −1)',{a:'end',c:CL.err})}}
FIG.covXY=s=>covEx(s,false);FIG.covZW=s=>covEx(s,true);
function irwinHall(x,n){let sm=0;const fact=k=>{let f=1;for(let i=2;i<=k;i++)f*=i;return f};
  for(let k=0;k<=Math.floor(x);k++)sm+=(k%2?-1:1)*choose(n,k)*Math.pow(x-k,n-1);return n===1?(x>=0&&x<=1?1:0):sm/fact(n-1)}
function clt(s,n){const a=AX(s,{xr:[0,1],yr:[0,5.2],xt:tks(0,1,0.25),yt:tks(0,5,1),xl:'y',yl:'f_Y(y)'});
  C(a,y=>gpdf(y,0.5,Math.sqrt(1/(12*n))),0,1,{c:CL.mid,dash:'9 7',sw:3});C(a,y=>(y<0||y>1)?0:n*irwinHall(n*y,n),0,1,{sw:3.5,n:800});
  NOTE(a,0.96,4.6,'n = '+n,{a:'end',c:CL.in})}
FIG.clt1=s=>clt(s,1);FIG.clt4=s=>clt(s,4);
/* extra example: U = X1 + X2, V = X1 - X2 with X1, X2 = +-1: the four equally likely points */
FIG.ucdep=s=>{const a=AX(s,{xr:[-3,3],yr:[-3,3],xt:tks(-2,2,1),yt:tks(-2,2,1),xl:'u',yl:'v',vzero:true});
  [[2,0],[-2,0],[0,2],[0,-2]].forEach(([u,v])=>DOT(a,u,v,{c:CL.mid,r:10}));
  [[2,0],[-2,0],[0,2],[0,-2]].forEach(([u,v])=>NOTE(a,u+(u?0:0.55),v+0.35,'¼',{c:CL.mid}));
  DOT(a,0,0,{c:CL.err,r:7});NOTE(a,0.3,-0.75,'P(U=0, V=0) = 0',{a:'start',c:CL.err,fs:22})};
/* extra example: uniform density on [-1, 3] */
FIG.unif=s=>{const a=AX(s,{xr:[-2,4],yr:[0,0.4],xt:tks(-2,4,1),yt:[0.25],xl:'x',yl:'f_X(x)'});
  AR(a,u=>(u>2&&u<3)?0.25:0,2,3,{c:CL.ferr});PL(a,[[-2,0],[-1,0],[-1,0.25],[3,0.25],[3,0],[4,0]],{c:CL.mid,sw:3.5});
  VL(a,1,{c:CL.mute});NOTE(a,1,0.3,'m_X = 1',{c:CL.mute});NOTE(a,2.5,0.1,'¼',{c:CL.err,fs:28})};
/* extra example: +-1 V in Gaussian noise of sigma 0.4 V */
FIG.bitNoise=s=>{const sg=0.4,a=AX(s,{xr:[-2.6,2.6],yr:[0,1.2],xt:tks(-2,2,1),yt:[0.5,1],xl:'r  (V)',yl:'f(r | ±1)'});
  AR(a,u=>gpdf(u,1,sg),-2.6,0,{c:CL.ferr});AR(a,u=>gpdf(u,-1,sg),0,2.6,{c:CL.ferr});
  C(a,u=>gpdf(u,-1,sg),-2.6,2.6,{c:CL.in,sw:3});C(a,u=>gpdf(u,1,sg),-2.6,2.6,{c:CL.out,sw:3});VL(a,0,{c:CL.err});
  NOTE(a,-1,1.08,'sent −1',{c:CL.in});NOTE(a,1,1.08,'sent +1',{c:CL.out})};

/* ===================== 4.2 random processes and their averages ===================== */
FIG.ensemble=s=>{const th=uniforms('ens4',7,4).map(u=>TAU*u),H=+s.getAttribute('height'),hs=[0.22,0.22,0.22,0.34].map(f=>f*H);let y=0;
  th.forEach((p,k)=>{const last=k===3,a=AX(SUB(s,y,hs[k]),{xr:[0,2],yr:[-1.5,1.5],xt:last?tks(0,2,0.5):tks(0,2,0.5).map(v=>[v,'']),yt:[-1,1],yl:last?'':'',
      xl:last?'t  (s)':'',t:8,b:last?72:8,xlo:62});
    lab(a.g,a.x0+a.w-8,a.y0+28,'x_'+(k+1)+'(t)',{a:'end',c:CL.in,fs:24});
    C(a,t=>Math.cos(TAU*t+p),0,2,{sw:2.8});VL(a,0.6,{c:CL.mid});DOT(a,0.6,Math.cos(TAU*0.6+p),{c:CL.mid});y+=hs[k]})};
function ensMean(s,f){const u=uniforms('ens8',21,8),a=AX(s,{xr:[0,2],yr:[-1.4,1.6],xt:tks(0,2,0.5),yt:[-1,0,1],xl:'t  (s)',yl:'x(t)'});
  u.forEach(w=>{const p=(f?Math.PI:TAU)*w;C(a,t=>Math.cos(TAU*t+p),0,2,{sw:2,op:0.45})});
  C(a,t=>f?-(2/Math.PI)*Math.sin(TAU*t):0,0,2,{c:CL.mid,sw:4.5});NOTE(a,1.97,1.38,f?'m_X(t) = −(2/π) sin 2πt':'m_X(t) = 0',{a:'end',c:CL.mid})}
FIG.ensM0=s=>ensMean(s,0);FIG.ensM1=s=>ensMean(s,1);
FIG.exPhSf=s=>{const u=uniforms('exph',33,5),a=AX(s,{xr:[0,33.4],yr:[-4,4.6],xt:tks(0,30,10),yt:[-3,0,3],xl:'t  (ms)',yl:'x(t)  (V)'});
  u.forEach(w=>C(a,t=>3*Math.cos(TAU*0.06*t+TAU*w),0,33.4,{sw:2.2,op:0.55}));HL(a,0,{c:CL.mid,dash:'1 0',sw:4})};
FIG.exPhR=s=>{const a=AX(s,{xr:[-25,25],yr:[-5.4,5.8],xt:tks(-20,20,10),yt:[-4.5,0,4.5],xl:'τ  (ms)',yl:'R_X(τ)  (V^2)'});
  C(a,t=>4.5*Math.cos(TAU*0.06*t),-25,25,{c:CL.mid,sw:3.5});DOT(a,0,4.5,{c:CL.mid});NOTE(a,1.2,5.05,'R_X(0) = 4.5',{a:'start',c:CL.mid})};
FIG.exAmSf=s=>{const u=uniforms('examp',45,10),a=AX(s,{xr:[0,40],yr:[-2.3,2.3],xt:tks(0,40,10),yt:[-2,-1,0,1,2],xl:'t  (ms)',yl:'x(t)'});
  for(let k=0;k<5;k++){const A=2*u[2*k],p=TAU*u[2*k+1];C(a,t=>A*Math.cos(TAU*0.05*t+p),0,40,{sw:2.3,op:0.6})}};
FIG.exAmR=s=>{const a=AX(s,{xr:[-20,20],yr:[-0.85,0.95],xt:tks(-20,20,10),yt:[-0.5,0,0.5],xl:'τ  (ms)',yl:'R_X(τ)'});
  C(a,t=>0.5*Math.cos(TAU*0.05*t),-20,20,{c:CL.err,dash:'9 7',sw:2.6});C(a,t=>(2/3)*Math.cos(TAU*0.05*t),-20,20,{c:CL.mid,sw:3.5});
  NOTE(a,0.8,0.78,'R_X(0) = 2/3',{a:'start',c:CL.mid});NOTE(a,-10.5,0.78,'(E[A])^2 gives ½',{c:CL.err,fs:22})};
/* extra example: a random binary wave, A = 2 V, T = 1 ms, random start */
FIG.bwave=s=>{const a=AX(s,{xr:[0,8],yr:[-3,3],xt:tks(0,8,1),yt:[-2,0,2],xl:'t  (ms)',yl:'x(t)  (V)'});
  const bits=[1,-1,-1,1,1,-1,1,-1,-1],td=0.35,P=[[0,2*bits[0]]];for(let k=0;k<bits.length;k++){const t0=td+k-1,t1=td+k;P.push([Math.max(t0,0),2*bits[k]],[Math.min(t1,8),2*bits[k]])}
  PL(a,P.slice(1),{sw:3});VL(a,td,{c:CL.mid});NOTE(a,td+0.08,2.45,'t_d',{a:'start',c:CL.mid});SPAN(a,td+1,td+2,-2.45,'T',{c:CL.h})};
FIG.bwaveR=s=>{const a=AX(s,{xr:[-2,2],yr:[0,4.8],xt:tks(-2,2,1),yt:[2,4],xl:'τ  (ms)',yl:'R_X(τ)  (V^2)'});
  C(a,t=>4*tri(t),-2,2,{c:CL.mid,sw:3.5});DOT(a,0,4,{c:CL.mid});NOTE(a,0.15,4.35,'A^2 = 4',{a:'start',c:CL.mid})};

/* ===================== 4.3 stationary processes and two processes ===================== */
function wss(s,f){const R=f?(t1,t2)=>(4/3)*Math.cos(TAU*t1)*Math.cos(TAU*t2):(t1,t2)=>0.5*Math.cos(TAU*(t1-t2));
  const a=AX(s,{xr:[-1,1],yr:[-1.5,1.6],xt:tks(-1,1,0.5),yt:[-1,0,1],xl:'τ  (s)',yl:'R_X(t_1, t_1−τ)'});
  C(a,tau=>R(0.3,0.3-tau),-1,1,{c:CL.mid,dash:'9 7',sw:3});C(a,tau=>R(0,-tau),-1,1,{c:CL.mid,sw:3.5})}
FIG.wss0=s=>wss(s,0);FIG.wss1=s=>wss(s,1);
FIG.acfProps=s=>{const a=AX(s,{xr:[-2,2],yr:[0,4.8],xt:tks(-2,2,0.5),yt:[1,2,3,4],xl:'τ  (s)',yl:'R_X(τ)'});
  AR(a,t=>4*Math.exp(-2*Math.abs(t)),-2,2,{c:CL.fmid});C(a,t=>4*Math.exp(-2*Math.abs(t)),-2,2,{c:CL.mid,sw:3.5});DOT(a,0,4,{c:CL.mid});
  NOTE(a,0.12,4.4,'R_X(0) = P_X',{a:'start',c:CL.mid});DOT(a,-0.5,4*Math.exp(-1),{c:CL.mid,r:6});DOT(a,0.5,4*Math.exp(-1),{c:CL.mid,r:6});
  NOTE(a,0.62,1.7,'R_X(τ) = R_X(−τ)',{a:'start',c:CL.mid})};
FIG.cyclo=s=>{const tau=0.1,R=t=>(4/3)*Math.cos(TAU*(t+tau))*Math.cos(TAU*t),avg=(2/3)*Math.cos(TAU*tau);
  const a=AX(s,{xr:[0,2],yr:[-1.6,1.7],xt:tks(0,2,0.5),yt:[-1,0,1],xl:'t  (s)',yl:'R_X(t+τ, t)'});
  C(a,R,0,2,{c:CL.mid,sw:3.5});HL(a,avg,{c:CL.mid,dash:'9 7',sw:2.6});NOTE(a,1.97,1.45,'average = 0.54',{a:'end',c:CL.mid})};
function erg(s,f){const a=AX(s,{xr:[0,10],yr:[-1.4,2.4],xt:tks(0,10,2),yt:[-1,0,1,2],xl:'t  (s)',yl:'x(t)'});
  if(!f){const p=TAU*uniforms('erg1',61,1)[0];C(a,t=>Math.cos(TAU*t+p),0,10,{sw:2.2,op:0.6,n:1200});
    C(a,t=>t<0.02?NaN:(Math.sin(TAU*t+p)-Math.sin(p))/(TAU*t),0,10,{c:CL.mid,sw:4,n:1200});NOTE(a,9.9,1.55,'running time average → 0',{a:'end',c:CL.mid})}
  else{uniforms('erg2',62,4).forEach(w=>HL(a,2*w,{c:CL.in,dash:'1 0',sw:3.5}));HL(a,1,{c:CL.mid,dash:'9 7',sw:3});NOTE(a,9.9,-1.0,'E[A] = 1',{a:'end',c:CL.mid})}}
FIG.erg0=s=>erg(s,0);FIG.erg1=s=>erg(s,1);
FIG.exDiSf=s=>{const a=AX(s,{xr:[0,200],yr:[-2.6,2.6],xt:tks(0,200,50),yt:[-2,0,2],xl:'t  (ms)',yl:'x(t)'});
  [0,1,2,3].forEach(k=>C(a,t=>2*Math.cos(TAU*0.01*t+k*Math.PI/2),0,200,{sw:2.4,op:0.65}));HL(a,0,{c:CL.mid,dash:'1 0',sw:4.5})};
FIG.exDiR=s=>{const a=AX(s,{xr:[-150,150],yr:[-2.5,2.7],xt:tks(-150,150,50),yt:[-2,0,2],xl:'τ  (ms)',yl:'R_X(τ)'});
  C(a,t=>2*Math.cos(TAU*0.01*t),-150,150,{c:CL.mid,sw:3.5});DOT(a,0,2,{c:CL.mid})};
FIG.cross=s=>{const a=AX(s,{xr:[-1,1],yr:[-0.75,0.85],xt:tks(-1,1,0.5),yt:[-0.5,0,0.5],xl:'τ  (s)',yl:'R(τ)'});
  C(a,t=>0.5*Math.sin(TAU*t),-1,1,{c:CL.mid,dash:'9 7',sw:3});C(a,t=>-0.5*Math.sin(TAU*t),-1,1,{c:CL.mid,sw:3.5});
  NOTE(a,-0.25,0.66,'R_XY',{c:CL.mid});NOTE(a,0.25,0.66,'R_YX',{c:CL.mid})};
FIG.sumAcf=s=>{const RX=t=>0.5*Math.cos(TAU*t),a=AX(s,{xr:[-1,1],yr:[-2.2,2.3],xt:tks(-1,1,0.5),yt:[-1,0,1,[1.81,'1.81']],xl:'τ  (s)',yl:'R_Z(τ)'});
  C(a,t=>2*RX(t),-1,1,{c:CL.err,dash:'9 7',sw:3});C(a,t=>2*RX(t)+RX(t+0.1)+RX(t-0.1),-1,1,{c:CL.mid,sw:3.5})};
FIG.exQuSf=s=>{const g=gaussians('exq',71,10),a=AX(s,{xr:[0,80],yr:[-5.5,5.5],xt:tks(0,80,20),yt:[-4,0,4],xl:'t  (ms)',yl:'z(t)'});
  for(let k=0;k<5;k++){const X=2*g[2*k],Y=2*g[2*k+1];C(a,t=>X*Math.cos(TAU*0.025*t)+Y*Math.sin(TAU*0.025*t),0,80,{sw:2.3,op:0.6})}};
FIG.exQuR=s=>{const R=(t1,t2)=>4*Math.cos(TAU*25*t1)*Math.cos(TAU*25*t2)+Math.sin(TAU*25*t1)*Math.sin(TAU*25*t2);
  const a=AX(s,{xr:[-40,40],yr:[-4.8,4.8],xt:tks(-40,40,20),yt:[-4,-1,1,4],xl:'τ  (ms)',yl:'R_Z(t_1, t_1−τ)'});
  C(a,t=>R(0.01,0.01-t/1000),-40,40,{c:CL.err,dash:'9 7',sw:3});C(a,t=>R(0,-t/1000),-40,40,{c:CL.err,sw:3.5})};
/* extra example: R_12 = -exp(-1000|tau|) sin(2 pi 10^4 tau) */
FIG.xcs=s=>{const a=AX(s,{xr:[-0.4,0.4],yr:[-1.1,1.1],xt:tks(-0.4,0.4,0.2),yt:[-1,0,1],xl:'τ  (ms)',yl:'R_{12}(τ)'});
  C(a,t=>Math.exp(-Math.abs(t)),-0.4,0.4,{c:CL.mute,dash:'7 6',sw:2});C(a,t=>-Math.exp(-Math.abs(t)),-0.4,0.4,{c:CL.mute,dash:'7 6',sw:2});
  C(a,t=>-Math.exp(-Math.abs(t))*Math.sin(TAU*10*t),-0.4,0.4,{c:CL.mid,sw:3.2,n:1200});DOT(a,0,0,{c:CL.err})};

/* ===================== 4.4 LTI systems and the power spectrum ===================== */
const LTI_X=()=>{if(!MEMO.ltix){const g=gaussians('ltig',81,400);MEMO.ltix=g.map(z=>2+0.6*z);const y=[];let sm=3;MEMO.ltix.forEach(x=>{sm+=0.12*(1.5*x-sm);y.push(sm)});MEMO.ltiy=y}return[MEMO.ltix,MEMO.ltiy]};
FIG.ltiMean=s=>{const W=+s.getAttribute('width'),g=G(s);lab(g,60,62,'X(t)',{c:CL.in,a:'start',fs:28});ARR(g,140,54,W/2-110,54,{c:CL.in});
  BOX(g,W/2-110,22,220,64,'h(t),  H(f)',{c:CL.h});ARR(g,W/2+110,54,W-150,54,{c:CL.out});lab(g,W-140,62,'Y(t)',{c:CL.out,a:'start',fs:28});
  const [x,y]=LTI_X(),a=AX(SUB(s,110,+s.getAttribute('height')-110),{xr:[0,400],yr:[-2.2,6.5],xt:tks(0,400,100),yt:[2,3],xl:'sample index n',yl:'samples',t:40});
  PL(a,x.map((v,i)=>[i,v]),{sw:1.6});PL(a,y.map((v,i)=>[i,v]),{c:CL.out,sw:3});HL(a,2,{c:CL.mid});HL(a,3,{c:CL.mid});
  NOTE(a,250,-1.3,'m_X = 2',{c:CL.mid});NOTE(a,396,5.6,'m_Y = H(0) m_X = 3',{a:'end',c:CL.mid})};
FIG.ltiAcf=s=>{const RY=t=>{let sm=0;const n=400;for(let i=0;i<n;i++){const u=-1+2*(i+0.5)/n;sm+=4*tri(t-u)*tri(u)}return sm*2/n};
  const a=AX(s,{xr:[-2.5,2.5],yr:[0,4.6],xt:tks(-2,2,1),yt:[1,2,3,4],xl:'τ / T',yl:'R(τ)'});
  C(a,t=>4*tri(t),-2.5,2.5,{c:CL.mid,dash:'9 7',sw:3});C(a,RY,-2.5,2.5,{c:CL.out,sw:3.5,n:300});
  NOTE(a,0.3,4.2,'R_X',{a:'start',c:CL.mid});NOTE(a,1.25,1.25,'R_Y',{a:'start',c:CL.out})};
FIG.psdLine=s=>{const a=AX(s,{xr:[-100,100],yr:[0,3],xt:tks(-100,100,50),yt:[],xl:'f  (Hz)',yl:'S_X(f)',vzero:true});
  IMP(a,-60,2.25,{c:CL.mid});IMP(a,60,2.25,{c:CL.mid});NOTE(a,-60,2.6,'9/4',{c:CL.mid});NOTE(a,60,2.6,'9/4',{c:CL.mid})};
FIG.psdLor=s=>{const a=AX(s,{xr:[-2,2],yr:[0,4.8],xt:tks(-2,2,1),yt:[1,2,3,4],xl:'f  (Hz)',yl:'S_X(f)'});
  const S=u=>16/(4+4*Math.PI*Math.PI*u*u);AR(a,S,-2,2,{c:CL.fmid});C(a,S,-2,2,{c:CL.mid,sw:3.5});NOTE(a,0.25,4.35,'total area = R_X(0) = 4',{a:'start',c:CL.mid})};
FIG.psdLti=s=>{const H2=u=>1/(1+(u/0.3)*(u/0.3)),SX=u=>Math.abs(u)<1?1:0,a=AX(s,{xr:[-1.6,1.6],yr:[0,1.35],xt:tks(-1.5,1.5,0.5),yt:[0.5,1],xl:'f  (kHz)',yl:'spectrum'});
  PL(a,[[-1.6,0],[-1,0],[-1,1],[1,1],[1,0],[1.6,0]],{sw:2.4});C(a,H2,-1.6,1.6,{c:CL.h,dash:'9 7',sw:2.6});
  AR(a,u=>SX(u)*H2(u),-1,1,{c:CL.fout});C(a,u=>SX(u)*H2(u),-1.6,1.6,{c:CL.out,sw:3.5,n:900});
  NOTE(a,1.05,1.1,'S_X',{a:'start',c:CL.in});NOTE(a,0.5,0.55,'|H|^2',{a:'start',c:CL.h});NOTE(a,-0.62,0.42,'S_Y',{a:'end',c:CL.out})};
FIG.psdSum=s=>{const a=AX(s,{xr:[-1.4,1.4],yr:[0,4.6],xt:tks(-1,1,0.5),yt:[1,2,4],xl:'f  (kHz)',yl:'S(f)'});
  PL(a,[[-1.4,0],[-1,0],[-1,1],[1,1],[1,0],[1.4,0]],{sw:2.6});C(a,u=>Math.abs(u)<1?2*(1+Math.cos(TAU*u)):0,-1.4,1.4,{c:CL.out,sw:3.5,n:1200});
  NOTE(a,0.12,4.25,'S_Z',{a:'start',c:CL.out});NOTE(a,1.05,1.25,'S_X',{a:'start',c:CL.in})};
FIG.exInT=s=>{const a=AX(s,{xr:[-2,2],yr:[-0.6,4.8],xt:tks(-2,2,1),yt:[0,1,4],xl:'τ,  t  (ms)',yl:'R_X(τ),  T h(t)'});
  C(a,t=>4*tri(t),-2,2,{c:CL.mid,sw:3.5});PL(a,[[-2,0],[0,0],[0,1],[1,1],[1,0],[2,0]],{c:CL.h,sw:3.5});
  NOTE(a,1.05,1.3,'T h(t) = 1',{a:'start',c:CL.h});NOTE(a,0.4,3.3,'R_X(τ)',{a:'start',c:CL.mid})};
FIG.exInS=s=>{const a=AX(s,{xr:[-3,3],yr:[0,4.6],xt:tks(-3,3,1),yt:[2,4],xl:'f  (kHz)',yl:'S(f)  (V^2/kHz)'});
  AR(a,u=>4*Math.pow(sinc(u),4),-3,3,{c:CL.fout});C(a,u=>4*sinc(u)*sinc(u),-3,3,{c:CL.mid,dash:'9 7',sw:3,n:900});C(a,u=>4*Math.pow(sinc(u),4),-3,3,{c:CL.out,sw:3.5,n:900});
  NOTE(a,0.45,2.6,'area = 8/3',{a:'start',c:CL.out});NOTE(a,1.55,0.75,'S_X',{a:'start',c:CL.mid})};
/* extra example: 3 cos(2 pi 60 t + Theta) through H(f) = 1/(1 + j f/100) */
FIG.lineRC=s=>{const a=AX(s,{xr:[-200,200],yr:[0,2.9],xt:tks(-200,200,100),yt:[1,2],xl:'f  (Hz)',yl:'spectrum',vzero:true});
  C(a,f=>2.25/(1+(f/100)*(f/100)),-200,200,{c:CL.h,dash:'9 7',sw:2.6});
  IMP(a,-60,2.25,{c:CL.in,op:0.45});IMP(a,60,2.25,{c:CL.in,op:0.45});IMP(a,-60,1.654,{c:CL.out});IMP(a,60,1.654,{c:CL.out});
  NOTE(a,60,2.45,'2.25',{c:CL.in,a:'start'});NOTE(a,72,1.3,'1.654',{c:CL.out,a:'start'});NOTE(a,-195,2.5,'2.25|H(f)|^2',{c:CL.h,a:'start'})};
/* extra example: X(t) cos(2 pi fc t + Theta) with R_X = 2 exp(-1000|tau|), fc = 10 kHz */
FIG.modS=s=>{const SX=f=>4000/(1e6+4*Math.PI*Math.PI*f*f)*1e3,a=AX(s,{xr:[-15,15],yr:[0,4.6],xt:tks(-15,15,5),yt:[1,2,4],xl:'f  (kHz)',yl:'S(f)  (10^{-3} W/Hz)'});
  C(a,f=>SX(f*1e3),-15,15,{dash:'9 7',sw:2.6,n:1500});C(a,f=>0.25*(SX((f-10)*1e3)+SX((f+10)*1e3)),-15,15,{c:CL.mid,sw:3.5,n:1500});
  NOTE(a,0.4,4.2,'S_X',{a:'start',c:CL.in});NOTE(a,10,1.35,'S_Y',{c:CL.mid})};

/* ===================== 4.5 Gaussian and white processes ===================== */
FIG.gp0=s=>{const g=gaussians('gp',91,80),fk=Array.from({length:40},(_,k)=>0.25*(k+1));
  const x=t=>{let sm=0;for(let k=0;k<40;k++)sm+=g[2*k]*Math.cos(TAU*fk[k]*t)+g[2*k+1]*Math.sin(TAU*fk[k]*t);return sm/Math.sqrt(40)};
  const a=AX(s,{xr:[0,4],yr:[-3.4,3.4],xt:tks(0,4,1),yt:[-2,0,2],xl:'t  (s)',yl:'x(t)'});C(a,x,0,4,{sw:2.6,n:1200})};
FIG.gp1=s=>{const g=gaussians('gph',92,400),bins=new Array(16).fill(0);g.forEach(z=>{const i=Math.floor((z+4)/0.5);if(i>=0&&i<16)bins[i]++});
  const a=AX(s,{xr:[-4,4],yr:[0,0.5],xt:tks(-4,4,1),yt:[0.2,0.4],xl:'x',yl:'f_{X(t_0)}(x)'});
  bins.forEach((c,i)=>{if(c)RECT(a,-4+0.5*i+0.03,0,-4+0.5*(i+1)-0.03,c/200,{fill:CL.fin,c:CL.in,dash:false})});C(a,u=>gpdf(u,0,1),-4,4,{c:CL.mid,sw:3.5})};
FIG.exGp=s=>{const sg=Math.sqrt(8+8*Math.exp(-1)),a=AX(s,{xr:[-10,14],yr:[0,0.16],xt:tks(-10,14,4),yt:[0.05,0.1,0.15],xl:'y',yl:'f_Y(y)'});
  AR(a,u=>gpdf(u,2,sg),8,14,{c:CL.ferr});C(a,u=>gpdf(u,2,Math.sqrt(8)),-10,14,{c:CL.err,dash:'9 7',sw:2.6});C(a,u=>gpdf(u,2,sg),-10,14,{c:CL.mid,sw:3.5});VL(a,8,{c:CL.err});
  NOTE(a,8.4,0.03,'0.0349',{a:'start',c:CL.err})};
FIG.thermal=s=>{const kT=1.380649e-23*300,h=6.62607015e-34;
  const a=AX(s,{xr:[9,14],yr:[0,1.2],xt:[[9,'10^9'],[10,'10^{10}'],[11,'10^{11}'],[12,'10^{12}'],[13,'10^{13}'],[14,'10^{14}']],yt:[0.5,0.9,1],xl:'f  (Hz)',yl:'S_n(f) / (kT/2)'});
  C(a,lf=>{const x=h*Math.pow(10,lf)/kT;return x/Math.expm1(x)},9,14,{c:CL.mid,sw:3.5});HL(a,0.9,{c:CL.err});VL(a,Math.log10(1.295e12),{c:CL.err});
  NOTE(a,Math.log10(1.295e12)-0.08,0.35,'1.3×10^{12}',{a:'end',c:CL.err})};
FIG.wh0=s=>{const a=AX(s,{xr:[-4,4],yr:[0,1.4],xt:[[0,'0']],yt:[],xl:'f',yl:'S_n(f)'});HL(a,1,{c:CL.mid,dash:'1 0',sw:4});NOTE(a,1.5,1.12,'N_0 / 2',{a:'start',c:CL.mid,fs:26})};
FIG.wh1=s=>{const a=AX(s,{xr:[-4,4],yr:[0,1.4],xt:[[0,'0']],yt:[],xl:'τ',yl:'R_n(τ)'});IMP(a,0,1,{c:CL.mid});NOTE(a,0.25,1.1,'(N_0/2) δ(τ)',{a:'start',c:CL.mid,fs:26})};
FIG.exWhS=s=>{const a=AX(s,{xr:[-10,10],yr:[0,1.5],xt:tks(-10,10,5),yt:[1],xl:'f  (kHz)',yl:'S_Y(f)  (10^{-8} W/Hz)'});
  HL(a,1,{c:CL.mid});AR(a,u=>Math.abs(u)<5?1:0,-5,5,{c:CL.fout});PL(a,[[-10,0],[-5,0],[-5,1],[5,1],[5,0],[10,0]],{c:CL.out,sw:3.5})};
FIG.exWhR=s=>{const a=AX(s,{xr:[-0.5,0.5],yr:[-0.35,1.25],xt:tks(-0.4,0.4,0.2),yt:[0,1],xl:'τ  (ms)',yl:'R_Y(τ)  (10^{-4} W)'});C(a,t=>sinc(10*t),-0.5,0.5,{c:CL.out,sw:3.5,n:900})};

/* ===================== 4.6 filtered noise and bandpass noise ===================== */
FIG.bneq=s=>{const a=AX(s,{xr:[-5,5],yr:[0,1.3],xt:tks(-4,4,2),yt:[0.5,1],xl:'f / f_{3dB}',yl:'|H(f)|^2'});
  AR(a,u=>1/(1+u*u),-5,5,{c:CL.fh});PL(a,[[-5,0],[-Math.PI/2,0],[-Math.PI/2,1],[Math.PI/2,1],[Math.PI/2,0],[5,0]],{c:CL.h,sw:2.6}).setAttribute('stroke-dasharray','9 7');
  C(a,u=>1/(1+u*u),-5,5,{c:CL.h,sw:3.5});NOTE(a,1.7,1.12,'B_{neq} = (π/2) f_{3dB}',{a:'start',c:CL.h})};
FIG.exRcH=s=>{const f3=1/(TAU*1e-4)/1e3,a=AX(s,{xr:[-8,8],yr:[0,1.3],xt:tks(-8,8,2),yt:[0.5,1],xl:'f  (kHz)',yl:'|H(f)|^2'});
  C(a,u=>1/(1+(u/f3)*(u/f3)),-8,8,{c:CL.h,sw:3.5});PL(a,[[-8,0],[-2.5,0],[-2.5,1],[2.5,1],[2.5,0],[8,0]],{c:CL.h,sw:2.4}).setAttribute('stroke-dasharray','9 7');
  DOT(a,f3,0.5,{c:CL.err});DOT(a,-f3,0.5,{c:CL.err});NOTE(a,3.0,1.12,'B_{neq} = 2.5 kHz',{a:'start',c:CL.h});NOTE(a,3.0,0.62,'f_{3dB} = 1.59 kHz',{a:'start',c:CL.err})};
FIG.exRcR=s=>{const a=AX(s,{xr:[-0.5,0.5],yr:[0,6],xt:tks(-0.4,0.4,0.2),yt:[5],xl:'τ  (ms)',yl:'R_Y(τ)  (μW)'});
  AR(a,t=>5*Math.exp(-Math.abs(t)/0.1),-0.5,0.5,{c:CL.fout});C(a,t=>5*Math.exp(-Math.abs(t)/0.1),-0.5,0.5,{c:CL.out,sw:3.5})};
const BP=()=>{if(!MEMO.bp){const g=gaussians('bp',101,80),d=Array.from({length:40},(_,k)=>-1+(k+0.5)/20);
  MEMO.bp={I:t=>{let sm=0;for(let k=0;k<40;k++)sm+=g[2*k]*Math.cos(TAU*d[k]*t)+g[2*k+1]*Math.sin(TAU*d[k]*t);return sm/Math.sqrt(40)},
           Q:t=>{let sm=0;for(let k=0;k<40;k++)sm+=g[2*k]*Math.sin(TAU*d[k]*t)-g[2*k+1]*Math.cos(TAU*d[k]*t);return sm/Math.sqrt(40)}}}return MEMO.bp};
function bpn(s,f){const B=BP(),fc=10,a=AX(s,{xr:[0,3],yr:[-3.6,3.6],xt:tks(0,3,1),yt:[-2,0,2],xl:'t  (units of 1/W)',yl:f===0?'n(t)':f===1?'n_I(t)':'n_Q(t)'});
  if(f===0){C(a,t=>B.I(t)*Math.cos(TAU*fc*t)-B.Q(t)*Math.sin(TAU*fc*t),0,3,{c:CL.mute,sw:1.5,n:2400});
    C(a,t=>Math.hypot(B.I(t),B.Q(t)),0,3,{c:CL.mid,sw:3});C(a,t=>-Math.hypot(B.I(t),B.Q(t)),0,3,{c:CL.mid,sw:3})}
  else C(a,f===1?B.I:B.Q,0,3,{c:CL.mid,sw:3.2})}
FIG.bpN=s=>bpn(s,0);FIG.bpI=s=>bpn(s,1);FIG.bpQ=s=>bpn(s,2);
function iq(s,f){const fc=4,W=1,a=AX(s,{xr:[-6,6],yr:[0,2.6],xt:tks(-6,6,2),yt:[1,2],xl:'f  (units of W)',yl:'S(f)  (units of N_0/2)'});
  const bx=(lo,hi,h,c,d)=>{const e=PL(a,[[lo,0],[lo,h],[hi,h],[hi,0]],{c,sw:2.8});if(d)e.setAttribute('stroke-dasharray',d)};
  if(f===2){bx(fc-W,fc+W,1,CL.in,'9 7');bx(-fc-W,-fc+W,1,CL.in,'9 7');AR(a,u=>Math.abs(u)<W?2:0,-W,W,{c:CL.fmid});bx(-W,W,2,CL.mid);NOTE(a,1.2,2.25,'S_{n_I} = N_0',{a:'start',c:CL.mid})}
  else{bx(fc,fc+W,1,CL.in,'9 7');bx(-fc-W,-fc,1,CL.in,'9 7');AR(a,u=>Math.abs(u)<W?1:0,-W,W,{c:CL.fmid});bx(-W,W,1,CL.mid);NOTE(a,1.2,1.25,'S_{n_I} = N_0/2',{a:'start',c:CL.mid})}}
FIG.iq2=s=>iq(s,2);FIG.iq3=s=>iq(s,3);
function exBpf(s,part){const fc=4,W=1,ramp=u=>(u-fc+W)/(2*W),a=AX(s,{xr:[-6,6],yr:[0,1.45],xt:tks(-6,6,2),yt:[1],xl:'f  (units of W)',yl:'S(f)  (10^{-8} W/Hz)'});
  const S=u=>{const x=Math.abs(u);return x>=fc-W&&x<=fc+W?ramp(x):0};C(a,S,-6,6,{sw:part?2.2:3.5,dash:part?'9 7':null,n:1600});
  if(part>=1){C(a,u=>Math.abs(u)<W?(u+W)/(2*W):NaN,-6,6,{c:CL.mid,dash:'5 5',sw:2.8,n:1200});C(a,u=>Math.abs(u)<W?(W-u)/(2*W):NaN,-6,6,{c:CL.mid,dash:'5 5',sw:2.8,n:1200})}
  if(part===2){AR(a,u=>Math.abs(u)<W?1:0,-W,W,{c:CL.fmid});C(a,u=>Math.abs(u)<W?1:NaN,-6,6,{c:CL.mid,sw:4,n:1200})}}
FIG.bpf0=s=>exBpf(s,0);FIG.bpf1=s=>exBpf(s,1);FIG.bpf2=s=>exBpf(s,2);
/* the mixer-and-lowpass split of bandpass noise */
FIG.iqDiag=s=>{const g=G(s);lab(g,10,178,'n(t)',{a:'start',fs:28,c:CL.mute});WIRE(g,'M80 170H150V70H260M150 170V270H260',{c:CL.mid});
  MUL(g,282,70,22);MUL(g,282,270,22);lab(g,282,140,'2cos 2πf_ct',{fs:22,c:CL.mute});lab(g,282,334,'−2sin 2πf_ct',{fs:22,c:CL.mute});
  ARR(g,282,118,282,94,{c:CL.mute});ARR(g,282,314,282,294,{c:CL.mute});ARR(g,304,70,370,70,{c:CL.mid});ARR(g,304,270,370,270,{c:CL.mid});
  BOX(g,370,42,120,56,'LPF',{c:CL.h,up:true});BOX(g,370,242,120,56,'LPF',{c:CL.h,up:true});ARR(g,490,70,560,70,{c:CL.out});ARR(g,490,270,560,270,{c:CL.out});
  lab(g,568,80,'n_I(t)',{a:'start',c:CL.out,fs:28});lab(g,568,280,'n_Q(t)',{a:'start',c:CL.out,fs:28})};

/* ===================== 4.7 the noise chain ===================== */
FIG.chain=s=>{const g=G(s);lab(g,10,62,'n_w(t)',{a:'start',c:CL.mute,fs:28});lab(g,10,100,'S = N_0/2',{a:'start',c:CL.mute,fs:22});ARR(g,100,54,170,54,{c:CL.mute});
  BOX(g,170,22,230,64,'H(f)  bandpass',{c:CL.h});ARR(g,400,54,520,54,{c:CL.mid});lab(g,460,40,'n(t)',{c:CL.mid,fs:26});lab(g,285,124,'S_n = (N_0/2)|H(f)|^2',{c:CL.mid,fs:22});
  WIRE(g,'M520 54H560V200',{c:CL.mid});WIRE(g,'M560 54H620',{c:CL.mid});WIRE(g,'M560 200H620',{c:CL.mid});
  MUL(g,642,54,22);MUL(g,642,200,22);ARR(g,664,54,720,54,{c:CL.mid});ARR(g,664,200,720,200,{c:CL.mid});
  BOX(g,720,26,110,56,'LPF',{c:CL.h,up:true});BOX(g,720,172,110,56,'LPF',{c:CL.h,up:true});ARR(g,830,54,880,54,{c:CL.out});ARR(g,830,200,880,200,{c:CL.out});
  lab(g,886,64,'n_I(t)',{a:'start',c:CL.out,fs:28});lab(g,886,210,'n_Q(t)',{a:'start',c:CL.out,fs:28});
  lab(g,642,112,'2cos',{c:CL.mute,fs:22});lab(g,642,258,'−2sin',{c:CL.mute,fs:22})};


/* extra figures: a random ramp, the binary-wave spectrum, the line spectra of the earlier examples */
FIG.ramp=s=>{const u=uniforms('ramp',113,5),a=AX(s,{xr:[0,2],yr:[0,2.2],xt:tks(0,2,0.5),yt:[0,1,2],xl:'t  (s)',yl:'x(t)'});
  u.forEach(w=>C(a,t=>w*t,0,2,{sw:2.4,op:0.6}));C(a,t=>t/2,0,2,{c:CL.mid,sw:4});NOTE(a,1.95,1.25,'m_X(t) = t/2',{a:'end',c:CL.mid})};
FIG.bwaveS=s=>{const a=AX(s,{xr:[-3,3],yr:[0,4.6],xt:tks(-3,3,1),yt:[2,4],xl:'f  (kHz)',yl:'S_X(f)  (V^2/kHz)'});
  AR(a,u=>4*sinc(u)*sinc(u),-1,1,{c:CL.fmid});C(a,u=>4*sinc(u)*sinc(u),-3,3,{c:CL.mid,sw:3.5,n:900});NOTE(a,1.1,2.4,'90.3 % in |f| < 1/T',{a:'start',c:CL.mid,fs:22})};
FIG.lines=s=>{const a=AX(s,{xr:[-120,120],yr:[0,2.6],xt:tks(-100,100,50),yt:[1,2],xl:'f  (Hz)',yl:'S_X(f)',vzero:true});
  [[-25,2],[25,2]].forEach(([f,w])=>IMP(a,f,w,{c:CL.mid}));[[-10,1],[10,1]].forEach(([f,w])=>IMP(a,f,w,{c:CL.in}));[[-50,1/3],[50,1/3]].forEach(([f,w])=>IMP(a,f,w,{c:CL.out}));
  NOTE(a,25,2.3,'4.7',{c:CL.mid,a:'start',fs:22});NOTE(a,10,1.15,'4.6',{c:CL.in,a:'start',fs:22});NOTE(a,50,0.5,'4.5',{c:CL.out,fs:22})};

/* ---------- draw every figure in the deck ---------- */
document.querySelectorAll('svg[data-fig]').forEach(s=>{const f=FIG[s.dataset.fig];
  if(f)f(s);else{mk('rect',{x:0,y:0,width:s.getAttribute('width'),height:s.getAttribute('height'),fill:'#f99'},s)}});
