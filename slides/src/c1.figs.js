{
/* Chapter 1 (Part 1) figures. Each svg[data-fig] in the deck is drawn by FIG[name].
   Data follow the course site figures of Module 1, sections 1.0 to 1.3. */
const CL={in:'#14707F',h:'#C08422',out:'#4A7A46',mid:'#6A5A92',err:'#A63B2A',ink:'#23264A',mute:'#7A8094',grid:'#E6E9F0',frame:'#9AA3AD',
  fin:'rgba(20,112,127,.16)',fmid:'rgba(106,90,146,.16)',fh:'rgba(192,132,34,.14)',fout:'rgba(74,122,70,.16)',ferr:'rgba(166,59,42,.16)'};
const TAU=2*Math.PI;
const FIG={};
/* the illustration message (t in ms), its peak on [0,4] ms, and the normalised message */
const msg=t=>0.62*Math.sin(TAU*0.5*t)+0.32*Math.sin(TAU*1.3*t+0.8);
const MSG_PEAK=(()=>{let p=0;for(let i=0;i<=8000;i++)p=Math.max(p,Math.abs(msg(4*i/8000)));return p})();
const msgN=t=>msg(t)/MSG_PEAK;
/* a lowpass message spectrum of bandwidth W, falling to a step at |f| = W */
const Mshape=(f,W)=>Math.abs(f)<W?1-0.5*Math.abs(f)/W:0;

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
  const hl=Math.min(16,0.6*Math.abs(y0-y1)),hw=9*hl/16;   // arrowhead shrinks for short impulses so it stays on its side of the axis
  mk('line',{x1:X,x2:X,y1:y0,y2:y1+s*hl*0.9,stroke:c,'stroke-width':o.sw||3.5},g);
  mk('path',{d:`M${X-hw} ${y1+s*hl}L${X} ${y1}L${X+hw} ${y1+s*hl}Z`,fill:c},g);return g}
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
/* the envelope detector: the diode charges C when the input is higher, C discharges through R otherwise */
function envDetect(x,dt,RC){const y=new Float64Array(x.length),k=Math.exp(-dt/RC);let c=0;
  for(let i=0;i<x.length;i++){c=x[i]>c?x[i]:c*k;y[i]=c}return y}


/* ===================== the signals of the chapter ===================== */
const sinc=x=>Math.abs(x)<1e-9?1:Math.sin(Math.PI*x)/(Math.PI*x);
const rect=t=>Math.abs(t)<0.5?1:Math.abs(t)===0.5?0.5:0;
const tri=t=>Math.abs(t)<1?1-Math.abs(t):0;
const sgn=t=>t>0?1:t<0?-1:0;
const ustep=t=>t>=0?1:0;
/* a piecewise-constant trace from corner points [t, value] */
const PW=(ax,pts,o)=>PL(ax,pts,o);
/* a panel inside a larger figure: x, y, width, height in pixels */
function PAN(s,x,y,w,h){return mk('svg',{x,y,width:w,height:h},s)}

/* ===================== 1.0 opening ===================== */
FIG.openPulse=s=>{const a=AX(s,{xr:[-2,2],yr:[-0.2,1.3],xt:tks(-2,2,1),yt:[0,1],xl:'t  (ms)',yl:'x(t)',t:34,b:74});
  PW(a,[[-2,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[2,0]],{sw:3})};
FIG.openSpec=s=>{const a=AX(s,{xr:[-4,4],yr:[-0.3,1.4],xt:tks(-4,4,1),yt:[0,1],xl:'f  (kHz)',yl:'X(f)  (ms)',t:34,b:74});
  PW(a,[[-4,0],[-1.5,0],[-1.5,1.2],[1.5,1.2],[1.5,0],[4,0]],{c:CL.h,sw:2.4}).setAttribute('stroke-dasharray','9 7');
  C(a,sinc,-4,4,{c:CL.mid,n:900});NOTE(a,2.5,1.0,'H(f)',{c:CL.h,fs:22})};
/* y(t) = x(t) * 2W sinc(2Wt), W = 1.5 kHz, on a grid */
const OPEN_Y=(()=>{const out=[],W=1.5,N=600;for(let i=0;i<=400;i++){const t=-2+4*i/400;let s=0;
  for(let k=0;k<N;k++){const u=-0.5+(k+0.5)/N;s+=2*W*sinc(2*W*(t-u))/N}out.push([t,s])}return out})();
FIG.openOut=s=>{const a=AX(s,{xr:[-2,2],yr:[-0.2,1.3],xt:tks(-2,2,1),yt:[0,1],xl:'t  (ms)',yl:'y(t)',t:34,b:74});
  PW(a,[[-2,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[2,0]],{sw:2}).setAttribute('stroke-dasharray','8 6');PL(a,OPEN_Y,{c:CL.out,sw:3.5})};


/* ===================== 1.1 signals and systems ===================== */
/* stacked panels: each entry [height, draw(svgPanel)] */
function STACK(s,parts){let y=0;const w=+s.getAttribute('width');parts.forEach(([h,f])=>{f(PAN(s,0,y,w,h));y+=h})}
FIG.sigPL=s=>STACK(s,[[280,g=>{const a=AX(g,{xr:[-3,3],yr:[-0.2,1.35],xt:tks(-3,3,1),yt:[0,0.5,1],xl:'t',yl:'Π(t)',t:40,b:72});
    PW(a,[[-3,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[3,0]],{sw:3.5});DOT(a,-0.5,0.5,{r:6});DOT(a,0.5,0.5,{r:6})}],
  [280,g=>{const a=AX(g,{xr:[-3,3],yr:[-0.2,1.35],xt:tks(-3,3,1),yt:[0,0.5,1],xl:'t',yl:'Λ(t)',t:40,b:72});
    PW(a,[[-3,0],[-1,0],[0,1],[1,0],[3,0]],{sw:3.5})}]]);
FIG.sigSSU=s=>STACK(s,[[210,g=>{const a=AX(g,{xr:[-4,4],yr:[-0.4,1.25],xt:tks(-4,4,1),yt:[0,1],xl:'t',yl:'sinc(t)',t:40,b:70});
    C(a,sinc,-4,4,{n:900,sw:3});[-3,-2,-1,1,2,3].forEach(k=>DOT(a,k,0,{r:5,c:CL.mid}))}],
  [180,g=>{const a=AX(g,{xr:[-4,4],yr:[-1.4,1.4],xt:tks(-4,4,1),yt:[-1,0,1],xl:'t',yl:'sgn(t)',t:40,b:70});
    PW(a,[[-4,-1],[0,-1]],{sw:3});PW(a,[[0,1],[4,1]],{sw:3});DOT(a,0,0,{r:6})}],
  [180,g=>{const a=AX(g,{xr:[-4,4],yr:[-0.3,1.4],xt:tks(-4,4,1),yt:[0,1],xl:'t',yl:'u(t)',t:40,b:70});
    PW(a,[[-4,0],[0,0],[0,1],[4,1]],{sw:3})}]]);
FIG.imp=s=>{const w=+s.getAttribute('width'),h=+s.getAttribute('height');
  const a=AX(PAN(s,0,0,w/2,h),{xr:[-1,1],yr:[0,4.6],xt:[-1,-0.5,0,0.5,1],yt:[0,1,2,3,4],xl:'t',yl:'amplitude',t:44,r:16});
  [[1,0.35],[0.5,0.6],[0.25,1]].forEach(([e,op])=>PW(a,[[-1,0],[-e/2,0],[-e/2,1/e],[e/2,1/e],[e/2,0],[1,0]],{c:CL.mid,sw:2.6}).setAttribute('opacity',op));
  NOTE(a,0.32,4.05,'ε = ¼',{c:CL.mid,fs:21,a:'start'});NOTE(a,0.3,2.05,'ε = ½',{c:CL.mid,fs:21,a:'start'});NOTE(a,0.55,1.15,'ε = 1',{c:CL.mid,fs:21,a:'start'});
  const b=AX(PAN(s,w/2,0,w/2,h),{xr:[-1,1],yr:[0,4.6],xt:[-1,-0.5,0,0.5,1],yt:[0,1,2,3,4],xl:'t',yl:'δ(t)',t:44,r:16,l:80});
  IMP(b,0,1);NOTE(b,0.12,1.25,'weight 1',{a:'start',c:CL.in,fs:22})};
const xSift=t=>1+0.8*Math.sin(Math.PI*t/2);
FIG.sift=s=>{const a=AX(s,{xr:[-2,3],yr:[0,2.6],xt:tks(-2,3,1),yt:[0,1,2],xl:'t',yl:'amplitude'});
  C(a,xSift,-2,3,{dash:'9 7',sw:2.4});NOTE(a,-1.6,1.45,'x(t)',{c:CL.in});IMP(a,1,1.8,{c:CL.out});NOTE(a,1.12,2.15,'x(1) δ(t − 1)',{a:'start',c:CL.out,fs:22})};
FIG.lti=s=>{const g=G(s);
  lab(g,20,48,'δ(t)',{a:'start',c:CL.in,fs:26});ARR(g,80,40,240,40,{c:CL.in});BOX(g,240,10,170,60,'~LTI',{c:CL.h});ARR(g,410,40,570,40,{c:CL.out});lab(g,585,48,'h(t)',{a:'start',c:CL.out,fs:26});
  lab(g,20,128,'x(t)',{a:'start',c:CL.in,fs:26});ARR(g,80,120,240,120,{c:CL.in});BOX(g,240,90,170,60,'h(t)',{c:CL.h});ARR(g,410,120,570,120,{c:CL.out});lab(g,585,128,'x(t) ∗ h(t)',{a:'start',c:CL.out,fs:26});
  const a=AX(PAN(s,0,170,+s.getAttribute('width'),+s.getAttribute('height')-170),{xr:[-0.5,2],yr:[0,3.4],xt:tks(-0.5,2,0.5),yt:[0,1,2,3],xl:'t  (s)',yl:'h(t)'});
  AR(a,t=>t>=0?3*Math.exp(-3*t):0,0,2,{c:CL.fh});PW(a,[[-0.5,0],[0,0]],{c:CL.h});C(a,t=>t>=0?3*Math.exp(-3*t):NaN,0,2,{c:CL.h,sw:3.2});
  NOTE(a,0.35,2.4,'h(t) = 3e^{−3t}u_{−1}(t)',{a:'start',c:CL.h,fs:23});NOTE(a,0.12,0.4,'area 1',{a:'start',c:CL.h,fs:22})};
function convFig(s,key){const a=AX(s,{xr:[-2,3],yr:[-0.2,2.6],xt:tks(-2,3,1),yt:[0,1,2],xl:'t',yl:'amplitude',t:40,b:72});
  PW(a,[[-2,0],[-1,0],[-1,2],[1,2],[1,0],[3,0]],{sw:2}).setAttribute('stroke-dasharray','9 7');NOTE(a,-0.75,2.25,'x(t)',{c:CL.in,fs:22});
  PW(a,[[-2,0],[0,0],[0,1],[1,1],[1,0],[3,0]],{c:CL.h,sw:2}).setAttribute('stroke-dasharray','4 5');NOTE(a,0.5,1.15,'h(t)',{c:CL.h,fs:22});
  if(key){PW(a,[[-2,0],[-1,0],[0,2],[1,2],[2,0],[3,0]],{c:CL.out,sw:4});NOTE(a,1.85,1.35,'y(t)',{c:CL.out,fs:22})}}
FIG.exConvK=s=>convFig(s,0);FIG.exConv=s=>convFig(s,1);
FIG.stepResp=s=>{const a=AX(s,{xr:[-0.5,3],yr:[0,4.4],xt:tks(0,3,1),yt:[0,2,4],xl:'t  (s)',yl:'amplitude',t:36,b:70});
  PW(a,[[-0.5,0],[0,0],[0,1],[3,1]],{sw:2}).setAttribute('stroke-dasharray','9 7');C(a,t=>t>=0?4*Math.exp(-2*t):NaN,0,3,{c:CL.h,sw:2.6});
  C(a,t=>t>=0?2*(1-Math.exp(-2*t)):0,-0.5,3,{c:CL.out,sw:3.6});HL(a,2,{c:CL.mute});
  NOTE(a,0.3,3.6,'h(t)',{c:CL.h,fs:22});NOTE(a,2.5,1.35,'u_{−1}(t)',{c:CL.in,fs:22});NOTE(a,2.5,2.45,'y(t)',{c:CL.out,fs:22})};
FIG.impConv=s=>{const a=AX(s,{xr:[-4,3],yr:[0,2.6],xt:tks(-4,3,1),yt:[0,1,2],xl:'t',yl:'y(t)',t:36,b:70});
  IMP(a,1,2,{c:CL.h,sw:2.4});IMP(a,-2,1,{c:CL.h,sw:2.4});
  PW(a,[[-4,0],[-3,0],[-2,1],[-1,0],[0,0],[1,2],[2,0],[3,0]],{c:CL.out,sw:3.6})};
/* gallery of 1.1 */
function rng(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),1|a);
  t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
const HR=(()=>{const r=rng(11),out=[];for(let i=0;i<=120;i++){const t=i/2;out.push([t,72+8*Math.sin(TAU*t/45)+5*(r()-0.5)*2+(t>30?6:0)])}return out})();
const HR_AVG=HR.map(([t])=>{let s=0,n=0;HR.forEach(([u,v])=>{if(u>t-10&&u<=t){s+=v;n++}});return [t,s/n]});


/* ===================== 1.2 Fourier series ===================== */
/* a line of a line spectrum: a stem from zero with a dot at its value */
function STEM(ax,x,v,o){o=o||{};const c=o.c||CL.in;mk('line',{x1:ax.X(x),x2:ax.X(x),y1:ax.Y(0),y2:ax.Y(v),stroke:c,'stroke-width':o.sw||3},ax.g);
  return mk('circle',{cx:ax.X(x),cy:ax.Y(v),r:o.r||6,fill:c},ax.g)}
const fsX=n=>0.25*sinc(n/4);
const fsTrain=t=>{const u=((t%4)+6)%4-2;return Math.abs(u)<0.5?1:0};
const fsSum=(N,t)=>{let s=fsX(0);for(let n=1;n<=N;n++)s+=2*fsX(n)*Math.cos(TAU*n*t/4);return s};
FIG.fsSum=s=>{const H=+s.getAttribute('height');STACK(s,[3,9].map(N=>[H/2,g=>{const a=AX(g,{xr:[-6,6],yr:[-0.3,1.35],xt:tks(-6,6,2),yt:[0,0.5,1],xl:'t  (ms)',yl:'amplitude',t:40,b:72});
  C(a,fsTrain,-6,6,{dash:'9 7',sw:2,n:2400});C(a,t=>fsSum(N,t),-6,6,{c:CL.mid,sw:3,n:1200});NOTE(a,2,1.12,'N = '+N,{c:CL.mid,fs:23})}]))};
FIG.fsReal=s=>{const a=AX(s,{xr:[-150,150],yr:[0,3.6],xt:[-100,0,100],yt:[0,1,2,3],xl:'f  (Hz)',yl:'x_n'});
  [[-100,2],[0,3],[100,2]].forEach(([f,v])=>{STEM(a,f,v);NOTE(a,f+14,v+0.12,String(v),{a:'start',c:CL.in,fs:22})})};
function exFsFig(s,key){const a=AX(s,{xr:[-3.2,3.2],yr:[-0.1,0.32],xt:tks(-3,3,1),yt:[0,0.1,0.2,0.3],xl:'f  (kHz)',yl:'x_n',t:38,b:72});
  C(a,f=>0.25*sinc(f),-3.2,3.2,{c:CL.mute,dash:'9 7',sw:2,n:900});
  if(key)for(let n=-12;n<=12;n++)STEM(a,n/4,fsX(n),{sw:2.6,r:5})}
FIG.exFsK=s=>exFsFig(s,0);FIG.exFs=s=>exFsFig(s,1);
FIG.fsLti=s=>{const H=+s.getAttribute('height');
  const panel=(keep)=>g=>{const a=AX(g,{xr:[-2.2,2.2],yr:[-0.07,0.36],xt:tks(-2,2,0.5),yt:[0,0.1,0.2,0.3],xl:'f  (kHz)',yl:keep?'y_n':'x_n,  H(f)',t:40,b:72});
    PW(a,[[-2.2,0],[-0.6,0],[-0.6,0.3],[0.6,0.3],[0.6,0],[2.2,0]],{c:CL.h,sw:2.2}).setAttribute('stroke-dasharray','9 7');
    for(let n=-8;n<=8;n++){const pass=Math.abs(n)*0.25<0.6;if(keep&&!pass)continue;STEM(a,n/4,fsX(n),{c:keep?CL.out:CL.in,sw:2.6,r:5})}
    NOTE(a,1.55,0.32,keep?'after':'before',{c:CL.mute,fs:22})};
  STACK(s,[[H/2,panel(0)],[H/2,panel(1)]])};
const fsY=t=>0.25+0.45016*Math.cos(TAU*0.25*t)+0.31831*Math.cos(TAU*0.5*t);
FIG.fsLtiT=s=>{const a=AX(s,{xr:[-6,6],yr:[-0.3,1.35],xt:tks(-6,6,2),yt:[0,0.5,1],xl:'t  (ms)',yl:'x(t),  y(t)'});
  C(a,fsTrain,-6,6,{dash:'9 7',sw:2,n:2400});C(a,fsY,-6,6,{c:CL.out,sw:3.6,n:900})};
FIG.exRead=s=>{const a=AX(s,{xr:[-200,200],yr:[0,3.7],xt:[-150,-100,-50,0,50,100,150],yt:[0,1,2,3],xl:'f  (Hz)',yl:'|x_n|',t:38,b:72});
  [[-150,3],[-50,2],[0,1],[50,2],[150,3]].forEach(([f,v])=>{STEM(a,f,v,{r:5});NOTE(a,f+8,v+0.15,String(v),{a:'start',c:CL.in,fs:20})})};
FIG.exFilt=s=>{const a=AX(s,{xr:[0,10],yr:[-2.3,4.5],xt:tks(0,10,2),yt:[-2,0,2,4],xl:'t  (ms)',yl:'x(t),  y(t)',t:38,b:72});
  C(a,t=>1+3*Math.cos(TAU*0.2*t),0,10,{dash:'9 7',sw:2});C(a,t=>1+2.1213*Math.cos(TAU*0.2*t-Math.PI/4),0,10,{c:CL.out,sw:3.4})};
FIG.exSaw=s=>{const a=AX(s,{xr:[-2,4],yr:[-0.4,2.4],xt:tks(-2,4,1),yt:[0,1,2],xl:'t  (s)',yl:'x(t)',t:38,b:72});
  const saw=t=>((t%2)+2)%2;C(a,saw,-2,4,{dash:'9 7',sw:2,n:2400});
  C(a,t=>{let v=1;for(let n=1;n<=10;n++)v-=2/(Math.PI*n)*Math.sin(Math.PI*n*t);return v},-2,4,{c:CL.mid,sw:2.6,n:1600})};
/* gallery of 1.2 */


/* ===================== 1.3 Fourier transform: definition and Examples 1.3 to 1.5 ===================== */
FIG.ftLines=s=>{const H=+s.getAttribute('height');
  STACK(s,[2,8].map(T0=>[H/2,g=>{const a=AX(g,{xr:[-3.2,3.2],yr:[-0.3,1.2],xt:tks(-3,3,1),yt:[0,0.5,1],xl:'f  (kHz)',yl:'T_0x_n,  X(f)  (ms)',t:40,b:72});
    C(a,sinc,-3.2,3.2,{c:CL.mute,dash:'9 7',sw:2,n:900});
    for(let n=-Math.floor(3.2*T0);n<=Math.floor(3.2*T0);n++)STEM(a,n/T0,sinc(n/T0),{sw:2.4,r:4.5});
    NOTE(a,2.3,0.9,'T_0 = '+T0+' ms',{c:CL.in,fs:22})}]))};
/* magnitude over phase of 1/(a + j 2 pi f) */
function magPhase(s,a0,fr,o){o=o||{};const H=+s.getAttribute('height');
  STACK(s,[[H/2,g=>{const m=AX(g,{xr:[-fr,fr],yr:[0,o.top||0.6],xt:tks(-fr,fr,1),yt:o.myt||[0,0.25,0.5],xl:'f  (Hz)',yl:'|X(f)|  (s)',t:40,b:72});
      C(m,f=>1/Math.hypot(a0,TAU*f),-fr,fr,{sw:3.2,n:600});if(o.half){HL(m,1/(a0*Math.SQRT2),{c:CL.mid,dash:'3 5'});VL(m,a0/TAU,{c:CL.mid,dash:'3 5'});VL(m,-a0/TAU,{c:CL.mid,dash:'3 5'})}}],
    [H/2,g=>{const p=AX(g,{xr:[-fr,fr],yr:[-110,110],xt:tks(-fr,fr,1),yt:[[-90,'−90°'],[0,'0°'],[90,'90°']],xl:'f  (Hz)',yl:'∠X(f)',t:40,b:72});
      C(p,f=>-Math.atan(TAU*f/a0)*180/Math.PI,-fr,fr,{sw:3.2,n:600});if(o.half){HL(p,-45,{c:CL.mid,dash:'3 5'})}}]])}
FIG.magPh=s=>magPhase(s,2,3);
FIG.exExp=s=>magPhase(s,2,3,{half:1});
function rectFig(s,key){const a=AX(s,{xr:[-4.3,4.3],yr:[-0.6,2.4],xt:tks(-4,4,1),yt:[0,1,2],xl:'f  (kHz)',yl:'X(f)  (ms)',t:38,b:72});
  if(key){C(a,f=>2*sinc(f),-4.3,4.3,{sw:3.2,n:900});[-3,-2,-1,1,2,3].forEach(k=>DOT(a,k,0,{r:5,c:CL.mid}))}}
FIG.exRectK=s=>rectFig(s,0);FIG.exRect=s=>rectFig(s,1);
FIG.sgnLim=s=>{const a=AX(s,{xr:[-6,6],yr:[-1.35,1.35],xt:tks(-6,6,2),yt:[-1,0,1],xl:'t  (s)',yl:'amplitude',t:38,b:72});
  [1,0.2].forEach((k,i)=>C(a,t=>t>0?Math.exp(-k*t):t<0?-Math.exp(k*t):0,-6,6,{c:CL.mid,sw:2.4,n:1200}).setAttribute('opacity',i?1:0.45));
  PW(a,[[-6,-1],[0,-1]],{sw:2.4}).setAttribute('stroke-dasharray','9 7');PW(a,[[0,1],[6,1]],{sw:2.4}).setAttribute('stroke-dasharray','9 7')};
FIG.exSgn=s=>{const H=+s.getAttribute('height');
  STACK(s,[[H/2,g=>{const m=AX(g,{xr:[-3,3],yr:[0,1.6],xt:tks(-3,3,1),yt:[0,0.5,1,1.5],xl:'f  (Hz)',yl:'|X(f)|',t:40,b:72});
      C(m,f=>Math.abs(f)<0.18?NaN:1/(Math.PI*Math.abs(f)),-3,3,{sw:3.2,n:1200})}],
    [H/2,g=>{const p=AX(g,{xr:[-3,3],yr:[-110,110],xt:tks(-3,3,1),yt:[[-90,'−90°'],[0,'0°'],[90,'90°']],xl:'f  (Hz)',yl:'∠X(f)',t:40,b:72});
      PW(p,[[-3,90],[0,90]],{sw:3.2});PW(p,[[0,-90],[3,-90]],{sw:3.2})}]])};
/* magnitude and phase side by side, for the narrow column under a problem panel */
function magPhaseH(s,a0){const W=+s.getAttribute('width'),H=+s.getAttribute('height'),o={tfs:19,xfs:22,xlo:58,l:70,r:14,t:40,b:70};
  const m=AX(PAN(s,0,0,W/2,H),Object.assign({xr:[-3,3],yr:[0,0.6],xt:tks(-3,3,1),yt:[0,0.25,0.5],xl:'f  (Hz)',yl:'|X(f)|  (s)'},o));
  C(m,f=>1/Math.hypot(a0,TAU*f),-3,3,{sw:3,n:600});HL(m,1/(a0*Math.SQRT2),{c:CL.mid,dash:'3 5'});
  const p=AX(PAN(s,W/2,0,W/2,H),Object.assign({xr:[-3,3],yr:[-110,110],xt:tks(-3,3,1),yt:[[-90,'−90°'],[0,'0°'],[90,'90°']],xl:'f  (Hz)',yl:'∠X(f)'},o,{l:78}));
  C(p,f=>-Math.atan(TAU*f/a0)*180/Math.PI,-3,3,{sw:3,n:600});HL(p,-45,{c:CL.mid,dash:'3 5'})}
FIG.exExpH=s=>magPhaseH(s,2);
FIG.exSgnIm=s=>{const a=AX(s,{xr:[-3,3],yr:[-1.6,1.6],xt:tks(-3,3,1),yt:[-1,0,1],xl:'f  (Hz)',yl:'Im X(f)',t:38,b:72});
  C(a,f=>Math.abs(f)<0.2?NaN:-1/(Math.PI*f),-3,3,{sw:3.2,n:1200});NOTE(a,1.6,-0.75,'−90°',{c:CL.mid,fs:22});NOTE(a,-1.6,0.95,'+90°',{c:CL.mid,fs:22})};


/* ===================== 1.3 properties: signal and spectrum, before and after ===================== */
/* four panels: [time before, time after; spectrum before, spectrum after]; each entry {o: axis options, d: draw(ax)} */
const QO={tfs:19,xfs:22,xlo:56,l:74,r:16,t:44,b:68};
function QUAD(s,P){const W=+s.getAttribute('width'),H=+s.getAttribute('height');
  P.forEach((q,i)=>{if(!q)return;const x=(i%2)*W/2,y=Math.floor(i/2)*H/2;const a=AX(PAN(s,x,y,W/2,H/2),Object.assign({},QO,q.o));q.d(a);
    if(q.tag)lab(a.g,a.x0+a.w,a.y0-12,q.tag,{a:'end',c:CL.mute,fs:20,up:true})})}
/* two panels stacked: signal on top, spectrum below */
function DUO(s,P){const W=+s.getAttribute('width'),H=+s.getAttribute('height');
  P.forEach((q,i)=>{const a=AX(PAN(s,0,i*H/2,W,H/2),Object.assign({},QO,{xfs:24,tfs:21},q.o));q.d(a)})}
const TT=(xr,yr,yt,yl,o)=>Object.assign({xr,yr,xt:tks(Math.ceil(xr[0]),Math.floor(xr[1]),1),yt,xl:'t  (ms)',yl},o||{});
const FF=(xr,yr,yt,yl,st,o)=>Object.assign({xr,yr,xt:tks(Math.ceil(xr[0]/st)*st,Math.floor(xr[1]/st)*st,st),yt,xl:'f  (kHz)',yl},o||{});
const PI2=[[-2,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[2,0]],LAM2=[[-2,0],[-1,0],[0,1],[1,0],[2,0]];
const PI_=[[-3,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[3,0]],LAM=[[-3,0],[-1,0],[0,1],[1,0],[3,0]];
const DASH=(e,d)=>{e.setAttribute('stroke-dasharray',d||'9 7');return e};

FIG.pLin=s=>QUAD(s,[
 {tag:'before',o:TT([-2,2],[-0.2,2.3],[0,1,2],'x_1,  x_2'),d:a=>{PW(a,PI2,{sw:2.8});PW(a,LAM2,{c:CL.mid,sw:2.8})}},
 {tag:'after',o:TT([-2,2],[-0.2,2.3],[0,1,2],'x_1 + x_2'),d:a=>C(a,t=>rect(t)+tri(t),-2,2,{c:CL.out,sw:3.2,n:1200})},
 {o:FF([-3,3],[-0.3,2.3],[0,1,2],'X_1,  X_2  (ms)',1),d:a=>{C(a,sinc,-3,3,{sw:2.8,n:600});C(a,f=>sinc(f)**2,-3,3,{c:CL.mid,sw:2.8,n:600})}},
 {o:FF([-3,3],[-0.3,2.3],[0,1,2],'X_1 + X_2  (ms)',1),d:a=>C(a,f=>sinc(f)+sinc(f)**2,-3,3,{c:CL.out,sw:3.2,n:600})}]);
FIG.pScale=s=>QUAD(s,[
 {tag:'before',o:TT([-2,2],[-0.2,1.3],[0,1],'x(t)'),d:a=>PW(a,[[-2,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[2,0]],{sw:3})},
 {tag:'after',o:TT([-2,2],[-0.2,1.3],[0,1],'x(t/2)'),d:a=>PW(a,[[-2,0],[-1,0],[-1,1],[1,1],[1,0],[2,0]],{c:CL.out,sw:3.2})},
 {o:FF([-3,3],[-0.6,2.3],[0,1,2],'X(f)  (ms)',1),d:a=>C(a,sinc,-3,3,{sw:3,n:600})},
 {o:FF([-3,3],[-0.6,2.3],[0,1,2],'2X(2f)  (ms)',1),d:a=>{C(a,sinc,-3,3,{c:CL.mute,sw:1.8,n:600,dash:'8 6'});C(a,f=>2*sinc(2*f),-3,3,{c:CL.out,sw:3.2,n:900})}}]);
const phase=(re,im)=>Math.atan2(im,re)*180/Math.PI;
FIG.pShift=s=>QUAD(s,[
 {tag:'before',o:TT([-1.5,1.5],[-0.2,1.3],[0,1],'x(t)',{xt:[-1,-0.5,0,0.5,1]}),d:a=>PW(a,[[-1.5,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[1.5,0]],{sw:3})},
 {tag:'after',o:TT([-1.5,1.5],[-0.2,1.3],[0,1],'x(t − 0.25)',{xt:[-1,-0.5,0,0.5,1]}),d:a=>{PW(a,[[-1.5,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[1.5,0]],{c:CL.mute,sw:1.8}).setAttribute('stroke-dasharray','8 6');
   PW(a,[[-1.5,0],[-0.25,0],[-0.25,1],[0.75,1],[0.75,0],[1.5,0]],{c:CL.out,sw:3.2})}},
 {o:FF([-3,3],[0,1.25],[0,0.5,1],'|X(f)|  (ms)',1),d:a=>{C(a,f=>Math.abs(sinc(f)),-3,3,{sw:3,n:600});NOTE(a,1.8,0.9,'same after',{c:CL.out,fs:20})}},
 {o:FF([-3,3],[-200,200],[[-180,'−180°'],[0,'0°'],[180,'180°']],'∠X(f)',1,{l:86}),d:a=>{
   C(a,f=>{const v=sinc(f);return phase(v,0)},-2.999,2.999,{c:CL.mute,sw:1.8,n:1200,dash:'8 6'});
   let prev=null;C(a,f=>{const v=sinc(f),th=-TAU*f*0.25,p=phase(v*Math.cos(th),v*Math.sin(th));const r=(prev!==null&&Math.abs(p-prev)>150)?NaN:p;prev=p;return r},-3,3,{c:CL.out,sw:3,n:1500})}}]);
FIG.pFshift=s=>QUAD(s,[
 {tag:'before',o:TT([-1,1],[-1.3,1.3],[-1,0,1],'x(t)'),d:a=>PW(a,[[-1,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[1,0]],{sw:3})},
 {tag:'after',o:TT([-1,1],[-1.3,1.3],[-1,0,1],'Re x(t)e^{j2π4t}'),d:a=>{PW(a,[[-1,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[1,0]],{c:CL.mute,sw:1.8}).setAttribute('stroke-dasharray','8 6');
   C(a,t=>Math.abs(t)<0.5?Math.cos(TAU*4*t):0,-1,1,{c:CL.out,sw:2.6,n:1200})}},
 {o:FF([-7,7],[0,1.25],[0,0.5,1],'|X(f)|  (ms)',2),d:a=>C(a,f=>Math.abs(sinc(f)),-7,7,{sw:3,n:900})},
 {o:FF([-7,7],[0,1.25],[0,0.5,1],'|X(f − 4)|  (ms)',2),d:a=>{C(a,f=>Math.abs(sinc(f)),-7,7,{c:CL.mute,sw:1.8,n:900,dash:'8 6'});C(a,f=>Math.abs(sinc(f-4)),-7,7,{c:CL.out,sw:3,n:900});VL(a,4,{c:CL.mid})}}]);
FIG.pDual=s=>QUAD(s,[
 {tag:'before',o:Object.assign(TT([-3,3],[-0.35,1.3],[0,1],'Π(t)'),{xl:'t'}),d:a=>PW(a,PI_,{sw:3})},
 {tag:'after',o:Object.assign(TT([-3,3],[-0.35,1.3],[0,1],'sinc(t)'),{xl:'t'}),d:a=>C(a,sinc,-3,3,{c:CL.out,sw:3.2,n:600})},
 {o:Object.assign(FF([-3,3],[-0.35,1.3],[0,1],'sinc(f)',1),{xl:'f'}),d:a=>C(a,sinc,-3,3,{sw:3,n:600})},
 {o:Object.assign(FF([-3,3],[-0.35,1.3],[0,1],'Π(f)',1),{xl:'f'}),d:a=>PW(a,PI_,{c:CL.out,sw:3.2})}]);
FIG.pArea=s=>DUO(s,[
 {o:TT([-2,2],[-0.2,2.4],[0,1,2],'x(t)'),d:a=>{RECT(a,-0.5,0,0.5,2,{fill:CL.fin,c:CL.in,dash:false});PW(a,[[-2,0],[-0.5,0],[-0.5,2],[0.5,2],[0.5,0],[2,0]],{sw:3});NOTE(a,1.1,1.2,'area = X(0) = 2',{a:'start',c:CL.in,fs:22})}},
 {o:FF([-5,5],[-0.6,2.4],[0,1,2],'X(f)  (ms)',1),d:a=>{AR(a,f=>2*sinc(f),-5,5,{n:900});C(a,f=>2*sinc(f),-5,5,{sw:3,n:900});NOTE(a,2.2,1.6,'net area = x(0) = 2',{a:'start',c:CL.in,fs:22})}}]);
FIG.pConj=s=>QUAD(s,[
 {tag:'before',o:TT([-1,1],[-1.3,1.3],[-1,0,1],'x(t)'),d:a=>{C(a,t=>Math.abs(t)<0.5?Math.cos(TAU*2*t):0,-1,1,{sw:2.8,n:900});DASH(C(a,t=>Math.abs(t)<0.5?Math.sin(TAU*2*t):0,-1,1,{c:CL.mid,sw:2.6,n:900}))}},
 {tag:'after',o:TT([-1,1],[-1.3,1.3],[-1,0,1],'x*(t)'),d:a=>{C(a,t=>Math.abs(t)<0.5?Math.cos(TAU*2*t):0,-1,1,{c:CL.out,sw:2.8,n:900});DASH(C(a,t=>Math.abs(t)<0.5?-Math.sin(TAU*2*t):0,-1,1,{c:CL.mid,sw:2.6,n:900}))}},
 {o:FF([-5,5],[0,1.25],[0,0.5,1],'|X(f)|  (ms)',1),d:a=>C(a,f=>Math.abs(sinc(f-2)),-5,5,{sw:3,n:900})},
 {o:FF([-5,5],[0,1.25],[0,0.5,1],'|X(−f)|  (ms)',1),d:a=>{C(a,f=>Math.abs(sinc(f-2)),-5,5,{c:CL.mute,sw:1.8,n:900,dash:'8 6'});C(a,f=>Math.abs(sinc(f+2)),-5,5,{c:CL.out,sw:3,n:900})}}]);
FIG.pDiff=s=>QUAD(s,[
 {tag:'before',o:Object.assign(TT([-2,2],[-1.3,1.3],[-1,0,1],'Λ(t)')),d:a=>PW(a,[[-2,0],[-1,0],[0,1],[1,0],[2,0]],{sw:3})},
 {tag:'after',o:Object.assign(TT([-2,2],[-1.3,1.3],[-1,0,1],'dΛ/dt  (1/ms)')),d:a=>PW(a,[[-2,0],[-1,0],[-1,1],[0,1],[0,-1],[1,-1],[1,0],[2,0]],{c:CL.out,sw:3.2})},
 {o:FF([-3,3],[0,1.25],[0,0.5,1],'X(f)  (ms)',1),d:a=>C(a,f=>sinc(f)**2,-3,3,{sw:3,n:600})},
 {o:FF([-3,3],[0,1.6],[0,0.5,1,1.5],'|2πf X(f)|',1),d:a=>C(a,f=>Math.abs(TAU*f)*sinc(f)**2,-3,3,{c:CL.out,sw:3.2,n:900})}]);
FIG.pConv=s=>QUAD(s,[
 {tag:'before',o:Object.assign(TT([-2,2],[-0.2,1.3],[0,1],'Π(t)'),{xl:'t'}),d:a=>PW(a,PI2,{sw:3})},
 {tag:'after',o:Object.assign(TT([-2,2],[-0.2,1.3],[0,1],'Π ∗ Π = Λ'),{xl:'t'}),d:a=>{DASH(PW(a,PI2,{c:CL.mute,sw:1.8}));PW(a,LAM2,{c:CL.out,sw:3.2})}},
 {o:Object.assign(FF([-4,4],[-0.3,1.2],[0,0.5,1],'sinc(f)',1),{xl:'f'}),d:a=>C(a,sinc,-4,4,{sw:3,n:900})},
 {o:Object.assign(FF([-4,4],[-0.3,1.2],[0,0.5,1],'sinc^2(f)',1),{xl:'f'}),d:a=>{C(a,sinc,-4,4,{c:CL.mute,sw:1.8,n:900,dash:'8 6'});C(a,f=>sinc(f)**2,-4,4,{c:CL.out,sw:3.2,n:900})}}]);
/* y(t) = pulse through an ideal lowpass of cutoff 1.5 kHz (from the opening) */
const yOpen=t=>{const u=(t+2)/4*400,k=Math.max(0,Math.min(399,Math.floor(u)));return OPEN_Y[k][1]+(u-k)*(OPEN_Y[k+1][1]-OPEN_Y[k][1])};
FIG.ltiF=s=>QUAD(s,[
 {tag:'input',o:TT([-2,2],[-0.2,1.3],[0,1],'x(t)'),d:a=>PW(a,[[-2,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[2,0]],{sw:3})},
 {tag:'output',o:TT([-2,2],[-0.2,1.3],[0,1],'y(t)'),d:a=>{DASH(PW(a,[[-2,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[2,0]],{c:CL.mute,sw:1.8}));C(a,yOpen,-2,2,{c:CL.out,sw:3.2,n:400})}},
 {o:FF([-4,4],[-0.3,1.3],[0,0.5,1],'X(f)  (ms)',1),d:a=>{C(a,sinc,-4,4,{sw:3,n:900});DASH(PW(a,[[-4,0],[-1.5,0],[-1.5,1.15],[1.5,1.15],[1.5,0],[4,0]],{c:CL.h,sw:2.4}));NOTE(a,2.7,1.0,'H(f)',{c:CL.h,fs:21})}},
 {o:FF([-4,4],[-0.3,1.3],[0,0.5,1],'Y(f)  (ms)',1),d:a=>{C(a,sinc,-4,4,{c:CL.mute,sw:1.8,n:900,dash:'8 6'});C(a,f=>Math.abs(f)<1.5?sinc(f):0,-4,4,{c:CL.out,sw:3.2,n:1200})}}]);
FIG.pInt=s=>QUAD(s,[
 {tag:'before',o:TT([-2,2],[-0.2,1.3],[0,1],'x(t)'),d:a=>PW(a,[[-2,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[2,0]],{sw:3})},
 {tag:'after',o:TT([-2,2],[-0.2,1.3],[0,1],'∫x dτ  (ms)'),d:a=>PW(a,[[-2,0],[-0.5,0],[0.5,1],[2,1]],{c:CL.out,sw:3.2})},
 {o:FF([-3,3],[0,1.25],[0,0.5,1],'|X(f)|  (ms)',1),d:a=>C(a,f=>Math.abs(sinc(f)),-3,3,{sw:3,n:600})},
 {o:FF([-3,3],[0,1.25],[0,0.5,1],'|Y(f)|  (ms^2)',1),d:a=>{C(a,f=>Math.abs(f)<0.08?NaN:Math.abs(sinc(f)/(TAU*f)),-3,3,{c:CL.out,sw:3,n:1200});IMP(a,0,0.5,{c:CL.mid});NOTE(a,0.12,0.62,'½ δ(f)',{a:'start',c:CL.mid,fs:20})}}]);
FIG.pMult=s=>QUAD(s,[
 {tag:'before',o:TT([-1,1],[-1.3,1.3],[-1,0,1],'x(t)'),d:a=>PW(a,[[-1,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[1,0]],{sw:3})},
 {tag:'after',o:TT([-1,1],[-1.3,1.3],[-1,0,1],'x(t) cos(2π5t)'),d:a=>{DASH(PW(a,[[-1,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[1,0]],{c:CL.mute,sw:1.8}));C(a,t=>Math.abs(t)<0.5?Math.cos(TAU*5*t):0,-1,1,{c:CL.out,sw:2.4,n:1500})}},
 {o:FF([-8,8],[-0.35,1.2],[0,0.5,1],'X(f)  (ms)',4),d:a=>C(a,sinc,-8,8,{sw:3,n:1200})},
 {o:FF([-8,8],[-0.35,1.2],[0,0.5,1],'G(f)  (ms)',4),d:a=>{C(a,sinc,-8,8,{c:CL.mute,sw:1.8,n:1200,dash:'8 6'});C(a,f=>0.5*(sinc(f-5)+sinc(f+5)),-8,8,{c:CL.out,sw:3,n:1500})}}]);
FIG.pRay=s=>DUO(s,[
 {o:TT([-2,2],[0,1.3],[0,0.5,1],'|x(t)|^2'),d:a=>{RECT(a,-0.5,0,0.5,1,{fill:CL.fin,c:CL.in,dash:false});PW(a,[[-2,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[2,0]],{sw:3});NOTE(a,1.0,0.6,'area 1',{a:'start',c:CL.in,fs:22})}},
 {o:FF([-5,5],[0,1.3],[0,0.5,1],'|X(f)|^2  (ms^2)',1),d:a=>{AR(a,f=>sinc(f)**2,-5,5,{n:900});C(a,f=>sinc(f)**2,-5,5,{sw:3,n:900});NOTE(a,2,0.6,'area 1',{a:'start',c:CL.in,fs:22})}}]);


/* ===================== 1.3: Examples 1.6 and 1.7, periodic signals, pairs, extra examples, gallery ===================== */
function dualFig(s,key){if(!key){const a=AX(s,{xr:[-2,2],yr:[0,0.7],xt:tks(-2,2,1),yt:[0,0.25,0.5],xl:'f  (kHz)',yl:'G(f)  (ms)',t:38,b:72});
    PW(a,[[-2,0],[-1,0],[-1,0.5],[1,0.5],[1,0],[2,0]],{c:CL.in,sw:3});return}
  const a=AX(s,{xr:[-3.2,3.2],yr:[-0.35,1.25],xt:tks(-3,3,1),yt:[0,0.5,1],xl:'t  (ms)',yl:'g(t)',t:38,b:72});
  C(a,t=>sinc(2*t),-3.2,3.2,{c:CL.out,sw:3.2,n:900});[-3,-2.5,-2,-1.5,-1,-0.5,0.5,1,1.5,2,2.5,3].forEach(k=>DOT(a,k,0,{r:4.5,c:CL.mid}))}
FIG.exDualK=s=>dualFig(s,0);FIG.exDual=s=>dualFig(s,1);
function modFig(s,key){const a=AX(s,{xr:[-9,9],yr:[0,1.2],xt:tks(-9,9,3),yt:[0,0.5,1],xl:'f  (kHz)',yl:key?'|G(f)|,  |X(f)|  (ms)':'|X(f)|  (ms)',t:38,b:72});
  C(a,f=>Math.abs(sinc(f)),-9,9,{c:CL.mute,dash:'9 7',sw:2,n:1500});
  if(key)C(a,f=>0.5*Math.abs(sinc(f-5)+sinc(f+5)),-9,9,{c:CL.out,sw:3,n:1800})}
FIG.exModK=s=>modFig(s,0);FIG.exMod=s=>modFig(s,1);
FIG.ftPer=s=>{const H=+s.getAttribute('height');STACK(s,[[H/2,g=>{const a=AX(g,{xr:[-6,6],yr:[-0.2,1.3],xt:tks(-6,6,2),yt:[0,1],xl:'t  (ms)',yl:'x(t)',t:40,b:72});
    PW(a,(()=>{const p=[[-6,0]];for(let k=-1;k<=1;k++){p.push([4*k-0.5,0],[4*k-0.5,1],[4*k+0.5,1],[4*k+0.5,0])}p.push([6,0]);return p})(),{sw:3});lab(a.g,a.x0+a.w,a.y0-12,'before',{a:'end',c:CL.mute,fs:20,up:true})}],
  [H/2,g=>{const a=AX(g,{xr:[-3.2,3.2],yr:[-0.1,0.33],xt:tks(-3,3,1),yt:[0,0.1,0.2,0.3],xl:'f  (kHz)',yl:'X(f)',t:40,b:72});
    C(a,f=>0.25*sinc(f),-3.2,3.2,{c:CL.mute,dash:'9 7',sw:2,n:900});for(let n=-12;n<=12;n++){const w=fsX(n);if(Math.abs(w)>1e-9)IMP(a,n/4,w,{c:CL.out,sw:2.6})}
    lab(a.g,a.x0+a.w,a.y0-12,'after',{a:'end',c:CL.mute,fs:20,up:true})}]])};
FIG.ftTrain=s=>{const H=+s.getAttribute('height');STACK(s,[[H/2,g=>{const a=AX(g,{xr:[-5,5],yr:[0,1.35],xt:tks(-4,4,2),yt:[0,0.5,1],xl:'t  (s)',yl:'x(t)',t:40,b:72});
    for(let n=-2;n<=2;n++)IMP(a,2*n,1);lab(a.g,a.x0+a.w,a.y0-12,'before',{a:'end',c:CL.mute,fs:20,up:true})}],
  [H/2,g=>{const a=AX(g,{xr:[-2.6,2.6],yr:[0,0.7],xt:tks(-2,2,0.5),yt:[0,0.25,0.5],xl:'f  (Hz)',yl:'X(f)',t:40,b:72});
    for(let n=-5;n<=5;n++)IMP(a,n/2,0.5,{c:CL.out});lab(a.g,a.x0+a.w,a.y0-12,'after',{a:'end',c:CL.mute,fs:20,up:true})}]])};
FIG.gauss=s=>{const H=+s.getAttribute('height');STACK(s,[[H/2,g=>{const a=AX(g,{xr:[-2.5,2.5],yr:[0,1.25],xt:tks(-2,2,1),yt:[0,0.5,1],xl:'t  (s)',yl:'x(t)',t:40,b:72});C(a,t=>Math.exp(-Math.PI*t*t),-2.5,2.5,{sw:3.2,n:600})}],
  [H/2,g=>{const a=AX(g,{xr:[-2.5,2.5],yr:[0,1.25],xt:tks(-2,2,1),yt:[0,0.5,1],xl:'f  (Hz)',yl:'X(f)  (s)',t:40,b:72});C(a,f=>Math.exp(-Math.PI*f*f),-2.5,2.5,{c:CL.out,sw:3.2,n:600});DOT(a,1,Math.exp(-Math.PI),{c:CL.mid,r:6})}]])};
FIG.exShift=s=>{const a=AX(s,{xr:[-1,1],yr:[0,13.5],xt:[-1,-0.5,-0.25,0,0.25,0.5,1],yt:[0,4,8,12],xl:'f  (Hz)',yl:'|X(f)|  (s)',t:36,b:70,tfs:19});
  C(a,f=>12*Math.abs(sinc(4*f)),-1,1,{sw:3,n:900});DOT(a,0.125,24/Math.PI,{c:CL.mid,r:6})};
FIG.exTri=s=>{const a=AX(s,{xr:[-2,2],yr:[0,6.8],xt:tks(-2,2,0.5),yt:[0,2,4,6],xl:'f  (kHz)',yl:'X(f)  (ms)',t:36,b:70,tfs:19});
  C(a,f=>6*sinc(2*f)**2,-2,2,{sw:3,n:900});DOT(a,0.25,24/(Math.PI*Math.PI),{c:CL.mid,r:6})};
FIG.exSincMod=s=>{const a=AX(s,{xr:[-7,7],yr:[0,1.35],xt:tks(-6,6,2),yt:[0,0.5,1],xl:'f  (kHz)',yl:'G(f)  (ms)',t:36,b:70,tfs:19});
  PW(a,[[-7,0],[-5.5,0],[-5.5,1],[-4.5,1],[-4.5,0],[4.5,0],[4.5,1],[5.5,1],[5.5,0],[7,0]],{c:CL.out,sw:3})};
/* gallery of 1.3 */
/* ---------- figures for the lecture-order additions ---------- */
function cell(s,x,y,w,h){return mk('svg',{x,y,width:w,height:h},s)}
FIG.pulseMag=s=>{const W=+s.getAttribute('width')/2,H=+s.getAttribute('height'),X=f=>2*sinc(f);
  [['X(f)  (ms)',X,[-0.6,2.3]],['|X(f)|  (ms)',f=>Math.abs(X(f)),[-0.6,2.3]]].forEach(([l,g,yr],i)=>{
    const a=AX(cell(s,i*W,0,W,H),{xr:[-4.5,4.5],yr,xt:tks(-4,4,1),yt:[0,1,2],xl:'f  (kHz)',yl:l,t:42,b:70,tfs:19});C(a,g,-4.5,4.5,{n:1800,sw:3})})};
FIG.filtAct=s=>{const W=+s.getAttribute('width')/3,H=+s.getAttribute('height')/3,X=f=>Math.max(0,1-Math.abs(f)/6);
  [['lowpass',f=>Math.abs(f)<3?1:0],['highpass',f=>Math.abs(f)>3?1:0],['bandpass',f=>Math.abs(f)>2&&Math.abs(f)<4?1:0]].forEach(([n,h],i)=>{
    [['X(f)',X,CL.in],['H(f), '+n,h,CL.h],['Y(f)',f=>X(f)*h(f),CL.out]].forEach(([l,g,c],j)=>{
      const a=AX(cell(s,i*W,j*H,W,H),{l:40,r:20,xr:[-8,8],yr:[0,1.3],xt:j===2?[[0,'0']]:[],yt:[],xl:'',yl:l,t:40,b:j===2?62:30,tfs:19,xlo:52});C(a,g,-8,8,{n:2400,c,sw:3})})})};
FIG.bw3=s=>{const W=+s.getAttribute('width')/2,H=+s.getAttribute('height'),L=x=>1/Math.sqrt(1+x*x),r=Math.SQRT1_2;
  const a=AX(cell(s,0,0,W,H),{l:130,xr:[-6,6],yr:[0,1.25],xt:[[0,'0'],[1,'f_3']],yt:[[r,'A/√2'],[1,'A']],xl:'f',yl:'|H(f)|',t:42,b:70});
  HL(a,r);VL(a,1);C(a,L,-6,6,{n:900,sw:3});SPAN(a,0,1,1.1,'3 dB BW');
  const b=AX(cell(s,W,0,W,H),{l:130,xr:[-9,9],yr:[0,1.25],xt:[[-5,'−f_c'],[0,'0'],[5,'f_c']],yt:[[r,'A/√2'],[1,'A']],xl:'f',yl:'|H(f)|',t:42,b:70});
  HL(b,r);VL(b,4.4);VL(b,5.6);C(b,f=>L((Math.abs(f)-5)/0.6),-9,9,{n:1800,sw:3});SPAN(b,4.4,5.6,1.1,'3 dB BW')};
FIG.phasor=s=>{const g=G(s),W=+s.getAttribute('width')/2,H=+s.getAttribute('height');
  [['bandpass signal',62,'a(t)','2πf_ct + φ(t)'],['complex envelope',30,'a(t)','φ(t)']].forEach(([n,d,al,an],i)=>{
    const x=i*W+200,y=H-60,R=310,t=d*Math.PI/180,px=x+R*Math.cos(t),py=y-R*Math.sin(t);
    ARR(g,x-30,y,x+R+90,y,{c:CL.mute});ARR(g,x,y+30,x,20,{c:CL.mute});ARR(g,x,y,px,py,{c:CL.in});
    WIRE(g,`M${x+90} ${y}A90 90 0 0 0 ${x+90*Math.cos(t)} ${y-90*Math.sin(t)}`,{c:CL.h});
    lab(g,x+110+(i?20:0),y-(i?14:40),an,{a:'start',c:CL.h,fs:26});lab(g,x+R*0.55*Math.cos(t)-30,y-R*0.55*Math.sin(t)-12,al,{c:CL.in,fs:28});
    lab(g,x+R+60,40,n,{c:CL.ink,fs:26,up:true});
    if(i){const e=mk('path',{d:`M${x} ${py}H${px}V${y}`,fill:'none',stroke:CL.mute,'stroke-width':2,'stroke-dasharray':'8 6'},g);
      lab(g,px,y+34,'g_I(t)',{fs:26,c:CL.out});lab(g,x-16,py+8,'g_Q(t)',{a:'end',fs:26,c:CL.out});lab(g,px+16,py,'g̃(t)',{a:'start',fs:28,c:CL.in,up:true})}
    else{WIRE(g,`M${px} ${py}V${y}`,{c:CL.mute});ARR(g,x,y,px,y,{c:CL.out});lab(g,px,y+34,'g(t)',{fs:26,c:CL.out})}})};

document.querySelectorAll('svg[data-fig]:not([data-d])').forEach(s=>{const f=FIG[s.dataset.fig];if(f){f(s);s.dataset.d=1}});
}
{
/* Chapter 1 (Part 2) figures. Each svg[data-fig] in the deck is drawn by FIG[name].
   Data follow the course figures of sections 1.4 to 1.8. Time in ms or s and frequency in kHz or Hz, as each axis states. */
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
  const g=mk('g',o.op?{opacity:o.op}:{},ax.g),L=Math.min(o.hl||16,0.6*Math.abs(y0-y1)),b=L*9/16;   // a short arrow gets a smaller head
  mk('line',{x1:X,x2:X,y1:y0,y2:y1+s*L*0.9,stroke:c,'stroke-width':o.sw||3.5},g);
  mk('path',{d:`M${X-b} ${y1+s*L}L${X} ${y1}L${X+b} ${y1+s*L}Z`,fill:c},g);return g}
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

const sinc=x=>Math.abs(x)<1e-9?1:Math.sin(Math.PI*x)/(Math.PI*x);
/* a sub-panel inside one figure: its own svg at (0,y) of height h */
const SUB=(s,y,h)=>mk('svg',{x:0,y,width:s.getAttribute('width'),height:h},s);
/* piecewise-linear trace through points */
const PW=(a,P,o)=>PL(a,P,o);

/* ===================== 1.4 filters and bandwidth ===================== */
/* ideal lowpass, highpass and bandpass magnitudes, f in kHz */
FIG.fIdeal=s=>{const H=+s.getAttribute('height'),h=(H-10)/3;
  const pass=[f=>Math.abs(f)<2,f=>Math.abs(f)>2,f=>Math.abs(f)>2&&Math.abs(f)<4];
  const P=[[[-6,0],[-2,0],[-2,1],[2,1],[2,0],[6,0]],[[-6,1],[-2,1],[-2,0],[2,0],[2,1],[6,1]],[[-6,0],[-4,0],[-4,1],[-2,1],[-2,0],[2,0],[2,1],[4,1],[4,0],[6,0]]];
  const names=['lowpass, W = 2 kHz','highpass, W = 2 kHz','bandpass, W_1 = 2, W_2 = 4 kHz'];
  P.forEach((pp,i)=>{const last=i===2,a=AX(SUB(s,i*h,h+(last?10:0)),{xr:[-6,6],yr:[0,1.5],xt:last?tks(-6,6,2):tks(-6,6,2).map(v=>[v,'']),yt:[0,1],yl:'|H(f)|',xl:last?'f  (kHz)':'',t:34,b:last?70:16});
    AR(a,f=>pass[i](f)?1:0,-6,6,{c:CL.fh,n:1200});PW(a,pp,{c:CL.h,sw:3});NOTE(a,0,1.24,names[i],{fs:21,c:CL.ink})})};
/* fifth-order Butterworth and Chebyshev lowpass with the same 3 dB edge at 2 kHz */
const cheb=(n,x)=>Math.abs(x)<=1?Math.cos(n*Math.acos(x)):Math.cosh(n*Math.acosh(Math.abs(x)));
FIG.fPract=s=>{const a=AX(s,{xr:[0,6],yr:[0,1.3],xt:tks(0,6,1),yt:[0,0.5,0.707,1].map(v=>[v,v===0.707?'0.707':String(v)]),xl:'f  (kHz)',yl:'|H(f)|'});
  HL(a,Math.SQRT1_2);VL(a,2);
  C(a,f=>1/Math.sqrt(1+Math.pow(f/2,10)),0,6,{c:CL.h,sw:3.2,n:800});
  C(a,f=>1/Math.sqrt(1+0.25*cheb(5,f/1.9326)**2),0,6,{c:CL.mid,sw:3,n:1600});
  NOTE(a,3.5,0.32,'Butterworth',{c:CL.h,fs:23,up:true});NOTE(a,1.0,1.18,'Chebyshev',{c:CL.mid,fs:23,up:true});
  NOTE(a,3.4,0.8,'transition band',{c:CL.mute,fs:21,up:true})};
/* an absolute band: X(f) is zero outside |f| < W, W = 2 kHz */
FIG.fAbs=s=>{const a=AX(s,{xr:[-6,6],yr:[0,1.4],xt:tks(-6,6,2),yt:[0,0.5,1],xl:'f  (kHz)',yl:'|X(f)|'});
  AR(a,f=>Math.abs(f)<2?1:0,-6,6,{n:1200});PW(a,[[-6,0],[-2,0],[-2,1],[2,1],[2,0],[6,0]],{sw:3});SPAN(a,0,2,1.15,'W = 2 kHz',{c:CL.mute})};
/* main lobe of a 0.5 ms pulse at baseband, then on a 6 kHz carrier */
FIG.fLobeB=s=>{const a=AX(s,{xr:[-9,9],yr:[0,1.35],xt:tks(-9,9,3),yt:[0,0.5,1],xl:'f  (kHz)',yl:'|X(f)| / T'});
  C(a,f=>Math.abs(sinc(f/2)),-9,9,{sw:3,n:1500});[-2,2].forEach(z=>DOT(a,z,0,{r:6,c:CL.err}));SPAN(a,0,2,1.13,'1/T = 2 kHz',{c:CL.mute})};
FIG.fLobeP=s=>{const a=AX(s,{xr:[-9,9],yr:[0,1.35],xt:tks(-9,9,3),yt:[0,0.5,1],xl:'f  (kHz)',yl:'|X_c(f)| / T'});
  C(a,f=>0.5*Math.abs(sinc((f-6)/2)+sinc((f+6)/2)),-9,9,{sw:3,n:1800});[4,8,-4,-8].forEach(z=>DOT(a,z,0,{r:6,c:CL.err}));
  SPAN(a,4,8,0.68,'2/T = 4 kHz',{c:CL.mute});SPAN(a,-8,-4,0.68,'2/T',{c:CL.mute})};
/* Example 1.8: |H(f)| = 1/sqrt(1+(f/10 kHz)^2) with the half-power level */
FIG.f3db=s=>{const a=AX(s,{xr:[-40,40],yr:[0,1.2],xt:[-30,-20,-10,0,10,20,30],yt:[[0,'0'],[0.5,'0.5'],[0.707,'0.707'],[1,'1']],xl:'f  (kHz)',yl:'|H(f)|'});
  HL(a,Math.SQRT1_2);VL(a,10);VL(a,-10);C(a,f=>1/Math.sqrt(1+(f/10)**2),-40,40,{c:CL.h,sw:3.2,n:800});
  DOT(a,10,Math.SQRT1_2,{c:CL.out});DOT(a,-10,Math.SQRT1_2,{c:CL.out});NOTE(a,25,0.86,'1/√2 of the peak',{c:CL.mute,fs:22})};
/* Example 1.9: the flat G(f) on |f| <= 100 Hz with the weight (f/100)^2 and W_rms = 57.74 Hz */
FIG.fRms=s=>{const a=AX(s,{xr:[-160,160],yr:[0,1.55],xt:[-100,-50,0,50,100],yt:[0,0.5,1],xl:'f  (Hz)',yl:'amplitude'});
  AR(a,f=>Math.abs(f)<=100?1:0,-160,160,{n:1200});PW(a,[[-160,0],[-100,0],[-100,1],[100,1],[100,0],[160,0]],{sw:3});
  C(a,f=>Math.abs(f)<=100?(f/100)**2:NaN,-160,160,{c:CL.mid,sw:2.4,dash:'8 6'});NOTE(a,-128,0.55,'(f/100)^2',{c:CL.mid,fs:22});
  VL(a,57.74,{c:CL.out});VL(a,-57.74,{c:CL.out});SPAN(a,0,57.74,1.2,'W_{rms} = 57.74 Hz',{c:CL.out,fs:22});NOTE(a,130,1.15,'|G(f)|^2',{c:CL.in,fs:22})};
/* pulses of width 2, 1 and 0.5 ms and their spectra |sinc(fT)| */
const TBP=[[2,CL.in,''],[1,CL.mid,'10 7'],[0.5,CL.out,'4 5']];
FIG.fTbpT=s=>{const a=AX(s,{xr:[-1.5,1.5],yr:[0,1.35],xt:tks(-1.5,1.5,0.5),yt:[0,0.5,1],xl:'t  (ms)',yl:'x(t)'});
  TBP.forEach(([T,c,d],i)=>{const h=1;PW(a,[[-1.5,0],[-T/2,0],[-T/2,h],[T/2,h],[T/2,0],[1.5,0]],{c,sw:3}).setAttribute('stroke-dasharray',d)});
  NOTE(a,-1.12,1.2,'T = 2',{c:CL.in,fs:21});NOTE(a,0,1.2,'T = 1',{c:CL.mid,fs:21});NOTE(a,0.95,1.2,'T = 0.5 ms',{c:CL.out,fs:21})};
FIG.fTbpF=s=>{const a=AX(s,{xr:[-4.5,4.5],yr:[0,1.35],xt:tks(-4,4,1),yt:[0,0.5,1],xl:'f  (kHz)',yl:'|X(f)| / T'});
  TBP.forEach(([T,c,d])=>{const e=C(a,f=>Math.abs(sinc(f*T)),-4.5,4.5,{c,sw:3,n:1500});if(d)e.setAttribute('stroke-dasharray',d);DOT(a,1/T,0,{c,r:7})});
  NOTE(a,0.5,1.15,'first zeros 0.5, 1, 2 kHz',{c:CL.mute,fs:21,a:'start'})};
/* extra: second-order Butterworth 1/sqrt(1+(f/5)^4) against first order 1/sqrt(1+(f/5)^2), f in kHz */
FIG.exBw=s=>{const a=AX(s,{xr:[0,15],yr:[0,1.15],xt:tks(0,15,2.5),yt:[[0,'0'],[0.5,'0.5'],[0.707,'0.707'],[1,'1']],xl:'f  (kHz)',yl:'|H(f)|'});
  HL(a,Math.SQRT1_2);HL(a,0.5);C(a,f=>1/Math.sqrt(1+(f/5)**2),0,15,{c:CL.mute,sw:2.4,dash:'9 7'});
  C(a,f=>1/Math.sqrt(1+(f/5)**4),0,15,{c:CL.h,sw:3.2});DOT(a,5,Math.SQRT1_2,{c:CL.out});DOT(a,6.58,0.5,{c:CL.err});DOT(a,8.66,0.5,{c:CL.mute,r:6});
  NOTE(a,9.2,0.92,'first order (dashed)',{c:CL.mute,fs:21,a:'start'});NOTE(a,7.0,0.36,'6.58',{c:CL.err,fs:21});NOTE(a,9.2,0.58,'8.66',{c:CL.mute,fs:21,a:'start'})};
/* extra: the triangle G(f) = Lambda(f/50) with the weight (f/50)^2 */
FIG.exTriB=s=>{const a=AX(s,{xr:[-80,80],yr:[0,1.5],xt:[-50,-25,0,25,50],yt:[0,0.5,1],xl:'f  (Hz)',yl:'amplitude'});
  AR(a,f=>Math.abs(f)<50?(1-Math.abs(f)/50)**2:0,-80,80,{n:800});C(a,f=>Math.abs(f)<50?(1-Math.abs(f)/50)**2:0,-80,80,{sw:3,n:800});
  C(a,f=>Math.abs(f)<50?1-Math.abs(f)/50:0,-80,80,{sw:2,dash:'8 6',c:CL.in,op:0.6,n:800});
  C(a,f=>Math.abs(f)<=50?(f/50)**2:NaN,-80,80,{c:CL.mid,sw:2.4,dash:'8 6'});VL(a,15.81,{c:CL.out});VL(a,-15.81,{c:CL.out});
  NOTE(a,-60,1.12,'|G(f)|^2',{c:CL.in,fs:22});NOTE(a,62,0.95,'(f/50)^2',{c:CL.mid,fs:22});SPAN(a,0,15.81,1.22,'15.81 Hz',{c:CL.out,fs:21})};
/* extra: a 50 us pulse at baseband and on a 1 MHz carrier, f in kHz */
FIG.exPulseB=s=>{const a=AX(s,{xr:[-60,60],yr:[0,1.35],xt:tks(-60,60,20),yt:[0,0.5,1],xl:'f  (kHz)',yl:'|X(f)| / T'});
  C(a,f=>Math.abs(sinc(f/20)),-60,60,{sw:3,n:1200});[-20,20].forEach(z=>DOT(a,z,0,{r:6,c:CL.err}));SPAN(a,0,20,1.13,'20 kHz',{c:CL.mute})};
FIG.exPulseP=s=>{const a=AX(s,{xr:[940,1060],yr:[0,0.75],xt:tks(940,1060,20),yt:[0,0.25,0.5],xl:'f  (kHz),  f > 0',yl:'|X_c(f)| / T'});
  C(a,f=>0.5*Math.abs(sinc((f-1000)/20)),940,1060,{sw:3,n:1200});[980,1020].forEach(z=>DOT(a,z,0,{r:6,c:CL.err}));SPAN(a,980,1020,0.6,'40 kHz',{c:CL.mute})};

/* ===================== 1.5 power and energy ===================== */
/* |x(t)|^2 of the pulse 2 Pi(t), then of 2 cos(2 pi t), t in ms */
FIG.fEnP=s=>{const a=AX(s,{xr:[-2,2],yr:[0,5],xt:tks(-2,2,1),yt:tks(0,4,1),xl:'t  (ms)',yl:'|x(t)|^2'});
  AR(a,t=>Math.abs(t)<0.5?4:0,-2,2,{n:800});PW(a,[[-2,0],[-0.5,0],[-0.5,4],[0.5,4],[0.5,0],[2,0]],{sw:3});NOTE(a,1.2,2.4,'area 4 × 1 = 4',{c:CL.in,fs:22})};
FIG.fEnS=s=>{const a=AX(s,{xr:[-2,2],yr:[0,5],xt:tks(-2,2,1),yt:tks(0,4,1),xl:'t  (ms)',yl:'|x(t)|^2'});
  AR(a,t=>4*Math.cos(TAU*t)**2,-2,2,{c:CL.fout,n:800});C(a,t=>4*Math.cos(TAU*t)**2,-2,2,{c:CL.out,sw:3,n:900});
  HL(a,2,{c:CL.h,sw:2.4});NOTE(a,0.25,4.55,'average P_x = 2 (dashed)',{c:CL.h,fs:22})};
/* the pulse Pi(t/T), T = 1 ms: its autocorrelation, and its ESD with a thin band */
FIG.fRx=s=>{const a=AX(s,{xr:[-2,2],yr:[0,1.35],xt:tks(-2,2,0.5),yt:[0,0.5,1],xl:'τ  (ms)',yl:'R_x(τ)  (ms)'});
  AR(a,t=>Math.max(0,1-Math.abs(t)),-1,1);PW(a,[[-2,0],[-1,0],[0,1],[1,0],[2,0]],{sw:3});NOTE(a,0.75,1.12,'R_x(0) = T',{c:CL.in,fs:22})};
FIG.fEsd=s=>{const a=AX(s,{xr:[-3.2,3.2],yr:[0,1.35],xt:tks(-3,3,1),yt:[0,0.5,1],xl:'f  (kHz)',yl:'𝒢_x(f) / T^2'});
  AR(a,f=>sinc(f)**2,0.6,0.7,{c:CL.fh});AR(a,f=>sinc(f)**2,-0.7,-0.6,{c:CL.fh});[-0.7,-0.6,0.6,0.7].forEach(x=>VL(a,x,{c:CL.h,dash:'3 4'}));
  C(a,f=>sinc(f)**2,-3.2,3.2,{sw:3,n:1200});NOTE(a,0.85,0.8,'band 0.6 to 0.7 kHz',{c:CL.h,fs:21,a:'start'})};
/* the ESD of the pulse before (faint) and after an ideal lowpass filter of 1 kHz */
FIG.fEsdF=s=>{const a=AX(s,{xr:[-3.2,3.2],yr:[0,1.35],xt:tks(-3,3,1),yt:[0,0.5,1],xl:'f  (kHz)',yl:'𝒢(f) / T^2'});
  C(a,f=>sinc(f)**2,-3.2,3.2,{c:CL.mute,sw:2,dash:'6 5',n:1200});PW(a,[[-3.2,0],[-1,0],[-1,1.15],[1,1.15],[1,0],[3.2,0]],{c:CL.h,sw:2.4,dash:'9 6'});
  AR(a,f=>Math.abs(f)<1?sinc(f)**2:0,-1,1,{c:CL.fout,n:600});C(a,f=>Math.abs(f)<1?sinc(f)**2:0,-3.2,3.2,{c:CL.out,sw:3,n:1200});
  NOTE(a,1.15,1.2,'passband of H',{c:CL.h,fs:22,a:'start'});NOTE(a,2.1,0.35,'𝒢_x (dashed)',{c:CL.mute,fs:21})};
/* x(t) = Pi(t) and 3 x(t-2), t in s; then their ESDs sinc^2 and 9 sinc^2 */
FIG.fSc1=s=>{const a=AX(s,{xr:[-1,3],yr:[0,3.6],xt:tks(-1,3,1),yt:[0,1,2,3],xl:'t  (s)',yl:'signal'});
  PW(a,[[-1,0],[-0.5,0],[-0.5,1],[0.5,1],[0.5,0],[3,0]],{c:CL.mute,sw:2.6});PW(a,[[-1,0],[1.5,0],[1.5,3],[2.5,3],[2.5,0],[3,0]],{c:CL.out,sw:3});
  NOTE(a,0,1.25,'x(t)',{c:CL.mute,fs:22});NOTE(a,2,3.25,'3x(t − 2)',{c:CL.out,fs:22})};
FIG.fSc2=s=>{const a=AX(s,{xr:[-3,3],yr:[0,10],xt:tks(-3,3,1),yt:[0,1,3,6,9],xl:'f  (Hz)',yl:'ESD'});
  C(a,f=>sinc(f)**2,-3,3,{c:CL.mute,sw:2.6,n:1200});C(a,f=>9*sinc(f)**2,-3,3,{c:CL.out,sw:3,n:1200});
  NOTE(a,1.25,7.6,'9 sinc^2(f)',{c:CL.out,fs:22,a:'start'});NOTE(a,0.9,1.6,'sinc^2(f)',{c:CL.mute,fs:22,a:'start'})};
/* Example 1.10: G_x(f) = 1/(4 + pi^2 f^2), f in Hz; with band: the half-energy band */
function exG(s,band){const G=f=>1/(4+Math.PI**2*f*f),W=2/Math.PI,a=AX(s,{xr:[-3,3],yr:[0,0.3],xt:tks(-3,3,1),yt:[0,0.1,0.2],xl:'f  (Hz)',yl:'𝒢_x(f)  (s^2)'});
  if(band){AR(a,G,-W,W,{c:CL.fh});VL(a,W,{c:CL.h,dash:'3 4'});VL(a,-W,{c:CL.h,dash:'3 4'});NOTE(a,1.35,0.15,'area 0.25',{c:CL.h,fs:22,a:'start'})}
  C(a,G,-3,3,{sw:3,n:900});NOTE(a,0.2,0.272,'𝒢_x(0) = 0.25',{c:CL.in,fs:22,a:'start'})}
FIG.exG=s=>exG(s,false);FIG.exGb=s=>exG(s,true);
FIG.exRx=s=>{const a=AX(s,{xr:[-1,1],yr:[0,0.62],xt:[-1,-0.5,0,0.5,1].map(v=>[v,neg(v)]),yt:[0,0.25,0.5],xl:'τ  (s)',yl:'R_x(τ)'});
  C(a,t=>0.5*Math.exp(-4*Math.abs(t)),-1,1,{sw:3,n:800});NOTE(a,0.08,0.55,'R_x(0) = 0.5',{c:CL.in,fs:22,a:'start'})};
/* the square wave's power lines 4/(pi n)^2 at odd n kHz, before and after a 1.5 kHz lowpass filter */
const SQP=n=>n%2?4/(Math.PI*n)**2:0;
function sqLines(s,filt){const a=AX(s,{xr:[-5.6,5.6],yr:[0,0.52],xt:tks(-5,5,1),yt:[0,0.1,0.2,0.3,0.4],xl:'f  (kHz)',yl:'S(f)'});
  if(filt){PW(a,[[-5.6,0],[-1.5,0],[-1.5,0.46],[1.5,0.46],[1.5,0],[5.6,0]],{c:CL.h,sw:2.2});a.g.lastChild.setAttribute('stroke-dasharray','9 6');NOTE(a,1.7,0.3,'passband of H',{c:CL.h,fs:22,a:'start'})}
  for(let n=-5;n<=5;n++){if(!SQP(n))continue;const keep=!filt||Math.abs(n)<1.5;IMP(a,n,SQP(n),{c:keep?(filt?CL.out:CL.in):CL.mute,op:keep?1:0.35})}
  NOTE(a,0.85,0.36,'0.405',{fs:20,a:'end',c:filt?CL.out:CL.in});if(!filt)NOTE(a,3.1,0.1,'0.045',{fs:20,a:'start'})}
FIG.sq0=s=>sqLines(s,false);FIG.sq1=s=>sqLines(s,true);
/* Example 1.11: input lines (faint), the guide 4|H|^2, the output lines 3.2 and 0.2 */
FIG.exPsd=s=>{const a=AX(s,{xr:[-260,260],yr:[0,4.7],xt:[-200,-50,0,50,200],yt:tks(0,4,1),xl:'f  (Hz)',yl:'S(f)'});
  C(a,f=>4/(1+(f/100)**2),-260,260,{c:CL.h,sw:2.2,dash:'8 6',n:600});NOTE(a,105,2.6,'4|H(f)|^2',{c:CL.h,fs:22,a:'start'});
  [[-200,1],[-50,4],[50,4],[200,1]].forEach(([x,w])=>IMP(a,x,w,{c:CL.mute,op:0.4,sw:2.5}));
  [[-200,0.2],[200,0.2],[-50,3.2],[50,3.2]].forEach(([x,w])=>IMP(a,x,w,{c:CL.out}));
  NOTE(a,-58,3.05,'3.2',{c:CL.out,fs:21,a:'end'});NOTE(a,212,0.32,'0.2',{c:CL.out,fs:21,a:'start'});NOTE(a,-250,1.45,'1 (input)',{c:CL.mute,fs:20,a:'start'})};
/* extra: lines of 1 + 2cos(2 pi 1000 t) + 2 sin(2 pi 3000 t) before and after a 2 kHz lowpass */
function linesEx(s,filt){const a=AX(s,{xr:[-4,4],yr:[0,1.5],xt:tks(-4,4,1),yt:[0,0.5,1],xl:'f  (kHz)',yl:'S(f)'});
  if(filt){PW(a,[[-4,0],[-2,0],[-2,1.3],[2,1.3],[2,0],[4,0]],{c:CL.h,sw:2.2});a.g.lastChild.setAttribute('stroke-dasharray','9 6');NOTE(a,0,1.11,'passband of H',{c:CL.h,fs:22})}
  [-3,-1,0,1,3].forEach(x=>{const keep=!filt||Math.abs(x)<2;IMP(a,x,1,{c:keep?(filt?CL.out:CL.in):CL.mute,op:keep?1:0.35})})}
FIG.exL0=s=>linesEx(s,false);FIG.exL1=s=>linesEx(s,true);
/* extra: the ESD of sinc(1000 t), 1e-6 on |f| < 500 Hz, and what a 250 Hz lowpass keeps */
FIG.exSinc=s=>{const a=AX(s,{xr:[-800,800],yr:[0,1.45],xt:[-500,-250,0,250,500],yt:[0,0.5,1],xl:'f  (Hz)',yl:'𝒢(f)  (10^{−6} s^2)'});
  AR(a,f=>Math.abs(f)<500?1:0,-800,800,{n:1600});PW(a,[[-800,0],[-500,0],[-500,1],[500,1],[500,0],[800,0]],{sw:2.6});
  AR(a,f=>Math.abs(f)<250?1:0,-800,800,{c:CL.fout,n:1600});PW(a,[[-800,0],[-250,0],[-250,1],[250,1],[250,0],[800,0]],{c:CL.out,sw:3.2});
  NOTE(a,0,1.18,'kept: |f| < 250 Hz',{c:CL.out,fs:22});NOTE(a,600,1.08,'𝒢_x',{c:CL.in,fs:22})};
/* extra: x(t) = e^{-3|t|} and its ESD 36/(9 + 4 pi^2 f^2)^2 */
FIG.exTwoT=s=>{const a=AX(s,{xr:[-1.5,1.5],yr:[0,1.2],xt:tks(-1.5,1.5,0.5),yt:[0,0.5,1],xl:'t  (s)',yl:'x(t),  x^2(t)'});
  AR(a,t=>Math.exp(-6*Math.abs(t)),-1.5,1.5,{c:CL.fin,n:800});C(a,t=>Math.exp(-3*Math.abs(t)),-1.5,1.5,{sw:3,n:800});C(a,t=>Math.exp(-6*Math.abs(t)),-1.5,1.5,{c:CL.mid,sw:2.4,dash:'8 6',n:800});
  NOTE(a,0.55,0.62,'x(t)',{c:CL.in,fs:22,a:'start'});NOTE(a,-0.55,0.62,'x^2(t)',{c:CL.mid,fs:22,a:'end'})};
FIG.exTwoF=s=>{const a=AX(s,{xr:[-2,2],yr:[0,0.5],xt:tks(-2,2,1),yt:[0,0.2,0.4],xl:'f  (Hz)',yl:'𝒢_x(f)  (s^2)'});
  const G=f=>36/(9+4*Math.PI**2*f*f)**2;AR(a,G,-2,2,{n:800});C(a,G,-2,2,{sw:3,n:800});NOTE(a,0.15,0.455,'0.444',{c:CL.in,fs:22,a:'start'})};

/* ===================== 1.6 Hilbert transform ===================== */
/* the transfer function -j sgn(f), drawn as its imaginary part, and its phase */
FIG.hH=s=>{const a=AX(s,{xr:[-3,3],yr:[-1.5,1.5],xt:[[-2,'−f_0'],[0,'0'],[2,'f_0']],yt:[-1,0,1],xl:'f  (Hz)',yl:'Im H(f)'});
  PW(a,[[-3,1],[0,1]],{c:CL.h,sw:3.4});PW(a,[[0,-1],[3,-1]],{c:CL.h,sw:3.4});DOT(a,0,0,{c:CL.h,r:7});
  NOTE(a,-1.5,1.22,'+j :  phase +90°',{c:CL.h,fs:22});NOTE(a,1.5,-0.72,'−j :  phase −90°',{c:CL.h,fs:22})};
/* cos(2 pi t) and its Hilbert transform sin(2 pi t), t in ms */
FIG.hCos=s=>{const a=AX(s,{xr:[-1.5,1.5],yr:[-1.5,1.5],xt:tks(-1.5,1.5,0.5),yt:[-1,0,1],xl:'t  (ms)',yl:'amplitude'});
  C(a,t=>Math.cos(TAU*t),-1.5,1.5,{sw:3,n:900});C(a,t=>Math.sin(TAU*t),-1.5,1.5,{c:CL.out,sw:3,dash:'9 6',n:900});
  NOTE(a,-0.95,1.25,'cos(2π t)',{c:CL.in,fs:22});NOTE(a,0.75,1.25,'sin(2π t)  (dashed)',{c:CL.out,fs:22})};
/* the impulse response 1/(pi t), t in s */
FIG.hImp=s=>{const a=AX(s,{xr:[-3,3],yr:[-1.7,1.7],xt:tks(-3,3,1),yt:[-1.5,-1,-0.5,0,0.5,1,1.5].map(v=>[v,neg(v)]),xl:'t  (s)',yl:'h(t)  (1/s)'});
  C(a,t=>Math.abs(t)<0.18?NaN:1/(Math.PI*t),-3,3,{c:CL.h,sw:3,n:1400});NOTE(a,1.2,1.0,'h(t) = 1/(π t)',{c:CL.h,fs:23,a:'start'})};
/* spectra of cos(2 pi f0 t) (real weights) and of its Hilbert transform (imaginary weights), f0 = 1 kHz */
FIG.hSpec0=s=>{const a=AX(s,{xr:[-2,2],yr:[-0.75,0.75],xt:tks(-2,2,1),yt:[-0.5,0,0.5].map(v=>[v,neg(v)]),xl:'f  (kHz)',yl:'Re X(f)'});
  IMP(a,1,0.5);IMP(a,-1,0.5);NOTE(a,1.12,0.5,'½',{c:CL.in,a:'start'});NOTE(a,-1.12,0.5,'½',{c:CL.in,a:'end'})};
FIG.hSpec1=s=>{const a=AX(s,{xr:[-2,2],yr:[-0.75,0.75],xt:tks(-2,2,1),yt:[-0.5,0,0.5].map(v=>[v,neg(v)]),xl:'f  (kHz)',yl:'imaginary part'});
  IMP(a,1,-0.5,{c:CL.out});IMP(a,-1,0.5,{c:CL.out});NOTE(a,1.12,-0.55,'−½',{c:CL.out,a:'start'});NOTE(a,-1.12,0.5,'+½',{c:CL.out,a:'end'})};
/* applied twice: cos, its transform sin, the transform of that, -cos; then the product cos sin */
FIG.hTwice=s=>{const a=AX(s,{xr:[-1,1],yr:[-1.5,1.5],xt:tks(-1,1,0.5),yt:[-1,0,1],xl:'t  (ms)',yl:'amplitude'});
  C(a,t=>Math.cos(TAU*t),-1,1,{sw:3,n:800});C(a,t=>Math.sin(TAU*t),-1,1,{c:CL.mute,sw:2,dash:'6 5',n:800});C(a,t=>-Math.cos(TAU*t),-1,1,{c:CL.out,sw:3,dash:'10 6',n:800});
  NOTE(a,-0.78,1.22,'x',{c:CL.in,fs:23});NOTE(a,-0.42,1.22,'once',{c:CL.mute,fs:22});NOTE(a,0.45,1.22,'twice: −x',{c:CL.out,fs:22})};
FIG.hOrth=s=>{const a=AX(s,{xr:[-1,1],yr:[-0.75,0.75],xt:tks(-1,1,0.5),yt:[-0.5,0,0.5].map(v=>[v,neg(v)]),xl:'t  (ms)',yl:'product'});
  AR(a,t=>Math.max(0,0.5*Math.sin(2*TAU*t)),-1,1,{n:800});AR(a,t=>Math.min(0,0.5*Math.sin(2*TAU*t)),-1,1,{c:CL.ferr,n:800});
  C(a,t=>0.5*Math.sin(2*TAU*t),-1,1,{c:CL.mid,sw:3,n:800});NOTE(a,0,0.64,'cos(2π t) sin(2π t) = ½ sin(4π t)',{c:CL.mid,fs:22})};
/* Example 1.12: X(f) = 0.75 Pi(f/4) dashed, and Im of the transform of x-hat */
FIG.exHil=s=>{const a=AX(s,{xr:[-3,3],yr:[-1.05,1.05],xt:tks(-3,3,1),yt:[-0.75,-0.5,-0.25,0,0.25,0.5,0.75].map(v=>[v,neg(v)]),xl:'f  (Hz)',yl:'spectrum'});
  PW(a,[[-3,0],[-2,0],[-2,0.75],[2,0.75],[2,0],[3,0]],{c:CL.mute,sw:2.2});a.g.lastChild.setAttribute('stroke-dasharray','8 6');NOTE(a,1.0,0.86,'X(f)  (dashed)',{c:CL.mute,fs:21});
  PW(a,[[-3,0],[-2,0],[-2,0.75],[0,0.75],[0,-0.75],[2,-0.75],[2,0],[3,0]],{c:CL.out,sw:3.2});NOTE(a,1.0,-0.9,'imaginary part',{c:CL.out,fs:21})};
/* Example 1.12 in time: x = 3 sinc(4t) and x-hat = 3 sin(2 pi t) sinc(2t) */
FIG.exHilT=s=>{const a=AX(s,{xr:[-2,2],yr:[-2.5,3.5],xt:tks(-2,2,0.5),yt:[-2,-1,0,1,2,3].map(v=>[v,neg(v)]),xl:'t  (s)',yl:'amplitude'});
  C(a,t=>3*sinc(4*t),-2,2,{sw:3,n:1200});C(a,t=>3*Math.sin(TAU*t)*sinc(2*t),-2,2,{c:CL.out,sw:3,dash:'9 6',n:1200});
  NOTE(a,0.3,3.05,'x(t) = 3 sinc(4t)',{c:CL.in,fs:21,a:'start'});NOTE(a,-1.9,-2.05,'transform (dashed)',{c:CL.out,fs:21,a:'start'})};
/* extra: 3cos(2 pi 200 t)cos(2 pi 2000 t): real lines, then the imaginary lines of its Hilbert transform; f in kHz */
FIG.exHm0=s=>{const a=AX(s,{xr:[-3,3],yr:[-1,1],xt:tks(-3,3,1),yt:[-0.75,0,0.75].map(v=>[v,neg(v)]),xl:'f  (kHz)',yl:'Re X(f)'});
  [-2.2,-1.8,1.8,2.2].forEach(f=>IMP(a,f,0.75));NOTE(a,0,0.8,'0.75 at ±1.8 and ±2.2 kHz',{c:CL.in,fs:21})};
FIG.exHm1=s=>{const a=AX(s,{xr:[-3,3],yr:[-1,1],xt:tks(-3,3,1),yt:[-0.75,0,0.75].map(v=>[v,neg(v)]),xl:'f  (kHz)',yl:'imaginary part'});
  [1.8,2.2].forEach(f=>IMP(a,f,-0.75,{c:CL.out}));[-1.8,-2.2].forEach(f=>IMP(a,f,0.75,{c:CL.out}));
  NOTE(a,0.25,-0.7,'−0.75 for f > 0',{c:CL.out,fs:21,a:'start'});NOTE(a,-0.25,0.62,'+0.75 for f < 0',{c:CL.out,fs:21,a:'end'})};

/* ===================== 1.7 lowpass and bandpass signals ===================== */
/* a bandpass spectrum: blocks of width 2W at +-fc, fc = 8 kHz, W = 1.5 kHz, slanted so the envelope is complex */
const BPW=1.5,BPC=8,bpS=u=>Math.abs(u)<BPW?0.55+0.3*u/BPW:0;
FIG.bSpec=s=>{const a=AX(s,{xr:[-11,11],yr:[0,1.3],xt:[-8,-4,0,4,8],yt:[0,0.5,1],xl:'f  (kHz)',yl:'|X(f)|'});
  AR(a,f=>bpS(f-BPC),BPC-BPW,BPC+BPW);AR(a,f=>bpS(-f-BPC),-BPC-BPW,-BPC+BPW);
  PW(a,[[-11,0],[-9.5,0],[-9.5,0.85],[-6.5,0.25],[-6.5,0],[6.5,0],[6.5,0.25],[9.5,0.85],[9.5,0],[11,0]],{sw:3});SPAN(a,6.5,9.5,1.05,'2W',{c:CL.mute});SPAN(a,-9.5,-6.5,1.05,'2W',{c:CL.mute});
  NOTE(a,0,0.5,'nothing near f = 0',{c:CL.mute,fs:21})};
FIG.bWave=s=>{const V=t=>1+0.5*Math.cos(TAU*0.25*t),a=AX(s,{xr:[0,8],yr:[-1.8,1.8],xt:tks(0,8,1),yt:[-1.5,-1,-0.5,0,0.5,1,1.5].map(v=>[v,neg(v)]),xl:'t  (ms)',yl:'x(t)'});
  C(a,t=>V(t)*Math.cos(TAU*3*t+0.6*Math.sin(TAU*0.2*t)),0,8,{sw:2.2,n:2400});C(a,V,0,8,{c:CL.out,sw:2.6,dash:'8 6'});C(a,t=>-V(t),0,8,{c:CL.out,sw:2.6,dash:'8 6'});
  NOTE(a,0.5,1.62,'V(t)',{c:CL.out,fs:23})};
/* |X(f)|, |Z(f)| (twice the positive half) and the complex envelope's spectrum (moved down by fc) */
function cenv(s,f){const a=AX(s,{xr:[-11,11],yr:[0,2.2],xt:[-8,0,8],yt:[0,0.5,1,1.5],xl:'f  (kHz)',yl:['|X(f)|','|Z(f)|','|envelope spectrum|'][f],t:44,b:70});
  if(f===0){AR(a,x=>bpS(x-BPC),BPC-BPW,BPC+BPW);AR(a,x=>bpS(-x-BPC),-BPC-BPW,-BPC+BPW);
    PW(a,[[-11,0],[-9.5,0],[-9.5,0.85],[-6.5,0.25],[-6.5,0],[6.5,0],[6.5,0.25],[9.5,0.85],[9.5,0],[11,0]],{sw:3})}
  else{const c=f===1?BPC:0;AR(a,x=>2*bpS(x-c),c-BPW,c+BPW,{c:CL.fout});
    PW(a,[[-11,0],[c-BPW,0],[c-BPW,0.5],[c+BPW,1.7],[c+BPW,0],[11,0]],{c:CL.out,sw:3});if(f===2)SPAN(a,-BPW,BPW,1.9,'2W',{c:CL.mute})}}
FIG.cX=s=>cenv(s,0);FIG.cZ=s=>cenv(s,1);FIG.cXt=s=>cenv(s,2);
/* Example 1.13: |S(f)| lines of 0.5 at +-48 and +-52 Hz, the carrier marked */
FIG.exCenv=s=>{const a=AX(s,{xr:[-62,62],yr:[0,0.8],xt:[-50,0,50],yt:[0,0.25,0.5],xl:'f  (Hz)',yl:'|S(f)|'});
  VL(a,50);VL(a,-50);NOTE(a,0,0.6,'lines at ±48 and ±52 Hz',{c:CL.out,fs:21});[-52,-48,48,52].forEach(x=>IMP(a,x,0.5,{c:CL.out,hl:11}))};
/* extra: the complex envelope e^{-j2 pi 10 t} + 2 e^{j 2 pi 10 t}: its path in the plane */
FIG.exPath=s=>{const a=AX(s,{xr:[-3.6,3.6],yr:[-2.4,2.4],xt:[-3,-2,-1,0,1,2,3].map(v=>[v,neg(v)]),yt:[-2,-1,0,1,2].map(v=>[v,neg(v)]),xl:'x_I',yl:'x_Q',vzero:true});
  const P=[];for(let i=0;i<=400;i++){const th=TAU*i/400;P.push([3*Math.cos(th),Math.sin(th)])}PW(a,P,{c:CL.mid,sw:3});
  DOT(a,3,0,{c:CL.out});NOTE(a,2.15,0.35,'t = 0',{c:CL.out,fs:21});NOTE(a,0,1.45,'ellipse: V from 1 to 3',{c:CL.mid,fs:21})};
FIG.exTwoTone=s=>{const a=AX(s,{xr:[-1040,1040],yr:[0,2.4],xt:[[-1010,''],[-1000,'−1000'],[-990,''],[0,'0'],[990,''],[1000,'1000'],[1010,'']],yt:[0,0.5,1,2],xl:'f  (Hz)',yl:'|X(f)|'});
  [[990,0.5],[-990,0.5],[1010,1],[-1010,1]].forEach(([f,w])=>IMP(a,f,w));VL(a,1000);VL(a,-1000);
  NOTE(a,900,1.3,'0.5 at ±990,  1 at ±1010',{c:CL.in,fs:21,a:'end'})};
FIG.exTwoEnv=s=>{const a=AX(s,{xr:[-30,30],yr:[0,2.4],xt:[-20,-10,0,10,20].map(v=>[v,neg(v)]),yt:[0,1,2],xl:'f  (Hz)',yl:'|envelope spectrum|'});
  IMP(a,-10,1,{c:CL.out});IMP(a,10,2,{c:CL.out});NOTE(a,-11,1.12,'1',{c:CL.out,a:'end'});NOTE(a,11,2.1,'2',{c:CL.out,a:'start'})};

/* ===================== 1.8 summary ===================== */
/* one 1 ms pulse: its spectrum through an ideal lowpass filter of 1 kHz, then on a 5 kHz carrier */
FIG.chF=s=>{const a=AX(s,{xr:[-7.5,7.5],yr:[0,1.3],xt:tks(-6,6,2),yt:[0,0.5,1],xl:'f  (kHz)',yl:'|X(f)|,  |Y(f)|  (ms)'});
  C(a,f=>Math.abs(sinc(f)),-7.5,7.5,{c:CL.mute,sw:2,dash:'6 5',n:1600});PW(a,[[-7.5,0],[-1,0],[-1,1.12],[1,1.12],[1,0],[7.5,0]],{c:CL.h,sw:2.2});a.g.lastChild.setAttribute('stroke-dasharray','9 6');
  C(a,f=>Math.abs(f)<1?Math.abs(sinc(f)):0,-7.5,7.5,{c:CL.out,sw:3,n:1600});NOTE(a,1.15,1.17,'passband of H',{c:CL.h,fs:22,a:'start'})};
FIG.chC=s=>{const a=AX(s,{xr:[-7.5,7.5],yr:[0,1.3],xt:tks(-6,6,1).filter(v=>v%2===0||Math.abs(v)===5),yt:[0,0.5,1],xl:'f  (kHz)',yl:'|U(f)|  (ms)'});
  const lobe=u=>Math.abs(u)<1?sinc(u):0;C(a,f=>0.5*lobe(f-5)+0.5*lobe(f+5),-7.5,7.5,{sw:3,n:2400});VL(a,5);VL(a,-5);NOTE(a,0,0.75,'two half copies at ±5 kHz',{c:CL.mute,fs:21})};

document.querySelectorAll('svg[data-fig]:not([data-d])').forEach(s=>{const f=FIG[s.dataset.fig];if(f){f(s);s.dataset.d=1}});
}
document.querySelectorAll('svg[data-fig]:not([data-d])').forEach(s=>{mk('rect',{x:0,y:0,width:s.getAttribute('width'),height:s.getAttribute('height'),fill:'#f99'},s)});
