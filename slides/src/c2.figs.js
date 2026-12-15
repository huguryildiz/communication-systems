/* Chapter 2 figures. Each svg[data-fig] in the deck is drawn by FIG[name].
   Data follow the course figures: the two-tone message msg(t), the spectrum shape Mshape, the VSB filter. */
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
/* the envelope detector: the diode charges C when the input is higher, C discharges through R otherwise */
function envDetect(x,dt,RC){const y=new Float64Array(x.length),k=Math.exp(-dt/RC);let c=0;
  for(let i=0;i<x.length;i++){c=x[i]>c?x[i]:c*k;y[i]=c}return y}

/* ===================== 2.0 opening ===================== */
FIG.openAm=s=>{const a=AX(s,{xr:[0,4],yr:[-2,2],xt:tks(0,4,1),yt:tks(-2,2,1),xl:'t  (ms)',yl:'s(t)'});
  C(a,t=>1+0.85*msg(t),0,4,{c:CL.mid,sw:2.4,dash:'9 7'});C(a,t=>-(1+0.85*msg(t)),0,4,{c:CL.mid,sw:2.4,dash:'9 7'});
  C(a,t=>(1+0.85*msg(t))*Math.cos(TAU*8*t),0,4,{n:2400,sw:2})};
FIG.openRx=s=>{const a=AX(s,{xr:[0,4],yr:[-1,2],xt:tks(0,4,1),yt:tks(-1,2,1),xl:'t  (ms)',yl:'m(t),  y(t)'});
  C(a,msg,0,4,{dash:'10 7',sw:2.4});C(a,t=>1+0.85*msg(t),0,4,{c:CL.out,sw:4});
  NOTE(a,3.3,1.75,'y(t)',{c:CL.out});NOTE(a,3.3,-0.55,'m(t)',{c:CL.in})};

/* ===================== 2.1 introduction ===================== */
function carrier(s,f){const fc=4,a=AX(s,{xr:[0,4],yr:[-1.9,1.9],xt:tks(0,4,1),yt:[-1.5,-1,-0.5,0,0.5,1,1.5],xl:'t  (ms)',yl:'amplitude'});
  const N=4000,ph=new Float64Array(N+1);for(let i=1;i<=N;i++){const t=4*(i-0.5)/N;ph[i]=ph[i-1]+TAU*(fc+1.6*msg(t))*4/N}
  const phase=t=>{const u=Math.max(0,Math.min(N,t/4*N)),k=Math.min(N-1,Math.floor(u));return ph[k]+(u-k)*(ph[k+1]-ph[k])};
  if(f===0)C(a,t=>Math.cos(TAU*fc*t),0,4,{c:CL.mid,n:1600,sw:2.5});
  if(f===1){C(a,t=>1+0.7*msg(t),0,4,{dash:'10 7',sw:2.2});C(a,t=>(1+0.7*msg(t))*Math.cos(TAU*fc*t),0,4,{n:1600,sw:2.5})}
  if(f===2)C(a,t=>Math.cos(phase(t)),0,4,{n:2400,sw:2.5})}
FIG.carAM=s=>carrier(s,1);FIG.carFM=s=>carrier(s,2);FIG.car0=s=>carrier(s,0);
FIG.shift=s=>{const W=4,fc=20,a=AX(s,{xr:[-30,30],yr:[0,1.3],xt:tks(-30,30,10),yt:[0,0.5,1],xl:'f  (kHz)',yl:'magnitude'});
  const M=x=>Mshape(x,W),up=x=>0.5*M(x-fc),dn=x=>0.5*M(x+fc);
  C(a,M,-30,30,{dash:'9 7',sw:2.2,n:1200});NOTE(a,0,1.12,'|M(f)|',{c:CL.in});
  AR(a,up,fc-W,fc+W);C(a,up,-30,30,{n:1600});NOTE(a,fc,0.68,'½|M(f−f_c)|',{c:CL.in});
  AR(a,dn,-fc-W,-fc+W);C(a,dn,-30,30,{n:1600});NOTE(a,-fc,0.68,'½|M(f+f_c)|',{c:CL.in})};


/* ===================== 2.2 DSB-SC ===================== */
const DSB_ZEROS=(()=>{const z=[];let p=msg(0);for(let i=1;i<=4000;i++){const t=4*i/4000,q=msg(t);if(p*q<0)z.push(t);p=q}return z})();
FIG.dsbStack=s=>{const H=+s.getAttribute('height'),hh=(H-20)/3;
  const sub=(y,h,yl,xl)=>{const g=mk('svg',{x:0,y,width:s.getAttribute('width'),height:h},s);return AX(g,{xr:[0,4],yr:[-1.25,1.25],xt:xl?tks(0,4,1):tks(0,4,1).map(v=>[v,'']),yt:[-1,0,1],yl,xl,t:34,b:xl?70:22})};
  const a=sub(0,hh-10,'m(t)');C(a,msg,0,4,{sw:3});
  const b=sub(hh-10,hh-10,'c(t)');C(b,t=>Math.cos(TAU*8*t),0,4,{c:CL.mid,n:1600,sw:2.2});
  const c=sub(2*hh-20,hh+40,'s(t)','t  (ms)');C(c,msg,0,4,{dash:'8 6',sw:1.8});C(c,t=>-msg(t),0,4,{dash:'8 6',sw:1.8});
  C(c,t=>msg(t)*Math.cos(TAU*8*t),0,4,{n:2400,sw:2.4});DSB_ZEROS.forEach(t=>VL(c,t,{c:CL.err,dash:'4 4'}))};
function spec(s,o){return AX(s,Object.assign({xr:[-30,30],yr:[0,1.35],xt:tks(-30,30,10),yt:[0,0.5,1],xl:'f  (kHz)',yl:'magnitude'},o||{}))}
FIG.dsbSpec=s=>{const W=5,fc=20,a=spec(s),M=x=>Mshape(x,W),U=x=>0.5*M(x-fc)+0.5*M(x+fc);
  AR(a,x=>0.5*M(x-fc),fc-W,fc+W);AR(a,x=>0.5*M(x+fc),-fc-W,-fc+W);C(a,U,-30,30,{n:2000});
  VL(a,fc);VL(a,-fc);NOTE(a,fc,0.72,'½A_cM(f−f_c)',{c:CL.in,fs:22});NOTE(a,-fc,0.72,'½A_cM(f+f_c)',{c:CL.in,fs:22});
  [[fc+2.5,'~USB'],[fc-2.5,'~LSB'],[-fc-2.5,'~USB'],[-fc+2.5,'~LSB']].forEach(([x,t])=>NOTE(a,x,0.12,t,{c:CL.mute,fs:19}));
  SPAN(a,fc-W,fc+W,1.12,'B_T = 2W')};
FIG.exDsbT=s=>{const a=AX(s,{xr:[0,2],yr:[-12,12],xt:tks(0,2,0.5),yt:[-10,-5,0,5,10],xl:'t  (ms)',yl:'s(t)  (~V)'});
  C(a,t=>10*Math.cos(TAU*t),0,2,{dash:'9 7',sw:2});C(a,t=>-10*Math.cos(TAU*t),0,2,{dash:'9 7',sw:2});
  C(a,t=>10*Math.cos(TAU*t)*Math.cos(TAU*10*t),0,2,{n:2400,sw:2.4})};
FIG.exDsbF=s=>{const a=AX(s,{xr:[-14,14],yr:[0,3.6],xt:[-10,0,10],yt:[0,1,2,3],xl:'f  (kHz)',yl:'S(f)'});
  [-11,-9,9,11].forEach(x=>IMP(a,x,2.5));VL(a,10);VL(a,-10);
  NOTE(a,10,3.0,'9, 11',{c:CL.in,fs:21});NOTE(a,-10,3.0,'−11, −9',{c:CL.in,fs:21})};
FIG.dsbPow=s=>{const a=AX(s,{xr:[0,2],yr:[0,110],xt:tks(0,2,0.5),yt:[0,25,50,75,100],xl:'t  (ms)',yl:'s^2(t)  (~V^2)'});
  C(a,t=>{const u=10*Math.cos(TAU*t)*Math.cos(TAU*10*t);return u*u},0,2,{n:3000,sw:2});HL(a,25,{c:CL.mid,sw:3,dash:'10 7'})};
FIG.demod=s=>{const g=G(s);lab(g,10,66,'s(t)',{a:'start',c:CL.in,fs:28});ARR(g,70,60,180,60,{c:CL.in});MUL(g,202,60,22);
  ARR(g,202,150,202,84,{c:CL.mid});lab(g,224,146,'cos(2πf_ct + φ)',{a:'start',c:CL.mid});ARR(g,224,60,320,60,{c:CL.mid});
  BOX(g,320,30,130,60,'~LPF',{c:CL.h});ARR(g,450,60,560,60,{c:CL.out});lab(g,568,68,'y(t)',{a:'start',c:CL.out,fs:28});
  const sv=mk('svg',{x:0,y:170,width:s.getAttribute('width'),height:+s.getAttribute('height')-170},s);
  const a=AX(sv,{xr:[0,4],yr:[-0.6,0.6],xt:tks(0,4,1),yt:[-0.5,0,0.5],xl:'t  (ms)',yl:'output'});
  C(a,t=>0.5*msg(t),0,4,{dash:'9 7',sw:2});C(a,t=>0.5*msg(t)*Math.cos(Math.PI/6),0,4,{c:CL.out,sw:3.5})};
FIG.sync=s=>{const a=AX(s,{xr:[0,1],yr:[-1.3,1.3],xt:tks(0,1,0.25),yt:[-1,-0.5,0,0.5,1],xl:'t  (s)',yl:'y(t)'});
  C(a,t=>Math.cos(TAU*t),0,1,{c:CL.err,dash:'9 7',sw:2});C(a,t=>-Math.cos(TAU*t),0,1,{c:CL.err,dash:'9 7',sw:2});
  C(a,t=>Math.cos(TAU*10*t)*Math.cos(TAU*t),0,1,{c:CL.out,n:1600,sw:2.6})};
const gal=o=>Object.assign({l:84,r:22,t:42,b:66,tfs:19,xlo:58,xfs:23},o);
FIG.gDsb1=s=>{const a=AX(s,gal({xr:[0,1],yr:[-2.3,2.3],xt:tks(0,1,0.25),yt:[-2,0,2],xl:'t  (s)',yl:'x(t)'}));
  C(a,t=>2*Math.cos(TAU*2*t),0,1,{dash:'8 6',sw:1.8});C(a,t=>-2*Math.cos(TAU*2*t),0,1,{dash:'8 6',sw:1.8});
  C(a,t=>Math.cos(TAU*440*t)+Math.cos(TAU*444*t),0,1,{n:6000,sw:0.9})};
FIG.gDsb2=s=>{const a=AX(s,gal({xr:[-1000,1000],yr:[0,0.36],xt:[-800,-200,0,200,800],yt:[],xl:'f  (Hz)',yl:'X(f)'}));
  [-800,-200,200,800].forEach(x=>{IMP(a,x,0.25);NOTE(a,x,0.29,'¼',{c:CL.in,fs:20})})};
FIG.gDsb3=s=>{const a=AX(s,gal({xr:[0,60],yr:[0,1.3],xt:tks(0,60,10),yt:[],xl:'f  (kHz)',yl:'magnitude'}));
  const LR=x=>x<15?1-0.4*x/15:0,D=x=>Math.abs(x-38)<15?0.5*(1-0.4*Math.abs(x-38)/15):0;
  AR(a,LR,0,15);C(a,LR,0,60,{n:800,sw:2.2});AR(a,D,23,53);C(a,D,0,60,{n:1200,sw:2.2});IMP(a,19,0.5,{c:CL.mid});
  NOTE(a,19,0.64,'pilot',{c:CL.mid,fs:19,up:true});NOTE(a,7.5,1.1,'L+R',{fs:20,c:CL.in,up:true});NOTE(a,38,0.64,'L−R',{fs:20,c:CL.in,up:true})};
FIG.gDsb4=s=>{const a=AX(s,gal({xr:[-4,4],yr:[0,1.3],xt:tks(-4,4,1),yt:[],xl:'f  (kHz)',yl:'magnitude'}));
  const S=x=>Math.abs(x)>0.3&&Math.abs(x)<3.4?1-0.6*(Math.abs(x)-0.3)/3.1:0,I=x=>0.5*S(3.7-Math.abs(x));
  C(a,S,-4,4,{dash:'8 6',sw:1.8,n:1200});AR(a,I,-3.4,3.4,{c:CL.fout});C(a,I,-4,4,{c:CL.out,sw:2.4,n:1200})};
FIG.exDsb2=s=>{const a=AX(s,{xr:[34,46],yr:[0,1.9],xt:[36,38,40,42,44],yt:[0,0.5,1,1.5],xl:'f  (kHz),  f > 0',yl:'S(f)',t:40,b:70});
  [[39.2,1.5],[40.8,1.5],[37.5,0.5],[42.5,0.5]].forEach(([x,w])=>{IMP(a,x,w);NOTE(a,x,w+0.13,String(w),{c:CL.in,fs:21})});VL(a,40);NOTE(a,40,1.75,'f_c',{c:CL.mute})};


/* ===================== 2.3 conventional AM ===================== */
function amWave(s,a){const ax=AX(s,{xr:[0,4],yr:[-2.7,2.7],xt:tks(0,4,1),yt:[-2,-1,0,1,2],xl:'t  (ms)',yl:'s(t) / A_c'}),e=t=>1+a*msgN(t);
  C(ax,t=>e(t)*Math.cos(TAU*8*t),0,4,{n:2400,sw:2});C(ax,e,0,4,{dash:'9 7',sw:2});C(ax,t=>-e(t),0,4,{dash:'9 7',sw:2});
  if(a>1){C(ax,t=>e(t)<0?-e(t):NaN,0,4,{c:CL.err,sw:4,n:1600});C(ax,t=>e(t)<0?e(t):NaN,0,4,{c:CL.err,sw:4,n:1600})}}
FIG.am08=s=>amWave(s,0.8);FIG.am14=s=>amWave(s,1.4);
function envOut(s,f){const a=[0.7,1.4][f],ax=AX(s,{xr:[0,4],yr:[-1.6,2.7],xt:tks(0,4,1),yt:[-1,0,1,2],xl:'t  (ms)',yl:'detector output'});
  C(ax,t=>1+a*msgN(t),0,4,{dash:'9 7',sw:2});C(ax,t=>Math.abs(1+a*msgN(t)),0,4,{c:CL.out,sw:3.5,n:1200});
  if(f)C(ax,t=>1+a*msgN(t)<0?Math.abs(1+a*msgN(t)):NaN,0,4,{c:CL.err,sw:4.5,n:1200})}
FIG.env07=s=>envOut(s,0);FIG.env14=s=>envOut(s,1);
FIG.amSpec=s=>{const W=5,fc=20,a=0.6,ax=spec(s),M=x=>Mshape(x,W),U=x=>0.5*a*M(x-fc)+0.5*a*M(x+fc);
  AR(ax,x=>0.5*a*M(x-fc),fc-W,fc+W);AR(ax,x=>0.5*a*M(x+fc),-fc-W,-fc+W);C(ax,U,-30,30,{n:2000});
  IMP(ax,fc,0.5,{c:CL.mid});IMP(ax,-fc,0.5,{c:CL.mid});NOTE(ax,fc,0.62,'½A_c',{c:CL.mid});NOTE(ax,-fc,0.62,'½A_c',{c:CL.mid});
  NOTE(ax,fc+7,0.32,'½A_caM_n',{c:CL.in,fs:21});SPAN(ax,fc-W,fc+W,1.0,'2W')};
FIG.amPow=s=>{const ax=AX(s,{xr:[0,1],yr:[0,0.85],xt:tks(0,1,0.25),yt:[0,0.25,0.5,0.75],xl:'a',yl:'power  (~W)'});
  AR(ax,a=>0.5,0,1,{c:CL.fmid});AR(ax,a=>0.5+a*a/4,0,1);AR(ax,a=>0.5,0,1,{c:CL.fmid});
  C(ax,a=>0.5,0,1,{c:CL.mid});C(ax,a=>0.5+a*a/4,0,1);NOTE(ax,0.5,0.28,'carrier  A_c^2/2',{c:CL.mid});NOTE(ax,0.3,0.66,'sidebands  A_c^2a^2/4',{c:CL.in})};
FIG.eff=s=>{const ax=AX(s,{xr:[0,1],yr:[0,0.4],xt:tks(0,1,0.25),yt:[0,0.1,0.2,0.3,0.4],xl:'a',yl:'η'});
  C(ax,a=>a*a*0.5/(1+a*a*0.5),0,1);C(ax,a=>a*a*0.1/(1+a*a*0.1),0,1,{dash:'9 7'});
  DOT(ax,1,1/3);NOTE(ax,0.95,0.355,'⅓',{a:'end',c:CL.in,fs:26});DOT(ax,0.5,1/9,{c:CL.mid});NOTE(ax,0.53,0.14,'a = 0.5:  0.111',{a:'start',c:CL.mid,fs:21});
  NOTE(ax,0.72,0.025,'P_{mn} = 0.1',{c:CL.in,fs:21})};
FIG.index=s=>{const a=0.5,ax=AX(s,{xr:[0,2],yr:[-1.9,1.9],xt:tks(0,2,0.5),yt:[-1.5,-0.5,0,0.5,1.5],xl:'t  (ms)',yl:'s(t) / A_c',r:100});
  C(ax,t=>(1+a*Math.cos(TAU*t))*Math.cos(TAU*10*t),0,2,{n:2400,sw:2});C(ax,t=>1+a*Math.cos(TAU*t),0,2,{dash:'9 7',sw:2});
  HL(ax,1.5,{c:CL.mid});HL(ax,0.5,{c:CL.mid});lab(ax.g,ax.x0+ax.w+8,ax.Y(1.5)+8,'A_{max}',{a:'start',c:CL.mid});lab(ax.g,ax.x0+ax.w+8,ax.Y(0.5)+8,'A_{min}',{a:'start',c:CL.mid})};
FIG.exAm=s=>{const ax=AX(s,{xr:[-25,25],yr:[0,12.5],xt:[-20,-10,0,10,20],yt:[],xl:'f  (kHz)',yl:'S(f)'});
  [-20,20].forEach(x=>{IMP(ax,x,10,{c:CL.mid});NOTE(ax,x,10.7,'10',{c:CL.mid})});[-21,-19,19,21].forEach(x=>IMP(ax,x,1.5));
  NOTE(ax,23,2.1,'1.5',{c:CL.in,fs:21});NOTE(ax,-23,2.1,'1.5',{c:CL.in,fs:21})};
const DIODE_RC=(()=>{const dt=0.0005,RC=0.3,out=[];let v=0;for(let t=0;t<=4;t+=dt){const u=(1+0.5*Math.cos(TAU*0.5*t))*Math.cos(TAU*10*t);v=u>v?u:v*Math.exp(-dt/RC);out.push([t,v])}return out})();
FIG.gAm1=s=>{const a=AX(s,gal({xr:[985,1035],yr:[0,1.25],xt:[990,1000,1010,1020,1030],yt:[],xl:'f  (kHz)',yl:'magnitude'}));
  [1000,1010,1020].forEach(fc=>{IMP(a,fc,1,{c:CL.mid});const S=x=>Math.abs(x-fc)<5&&Math.abs(x-fc)>0.1?0.35*(1-0.5*Math.abs(x-fc)/5):0;AR(a,S,fc-5,fc+5);C(a,S,fc-5.5,fc+5.5,{sw:2})})};
FIG.gAm2=s=>{const a=AX(s,gal({xr:[0,1],yr:[-1.7,1.7],xt:tks(0,1,0.25),yt:[-1,0,1],xl:'t  (s)',yl:'x(t)'}));
  C(a,t=>(1+0.5*Math.sin(TAU*5*t))*Math.cos(TAU*110*t),0,1,{n:4000,sw:1});C(a,t=>1+0.5*Math.sin(TAU*5*t),0,1,{dash:'8 6',sw:2})};
FIG.gAm3=s=>{const a=AX(s,gal({xr:[0,4],yr:[-1.7,1.7],xt:tks(0,4,1),yt:[-1,0,1],xl:'t  (ms)',yl:'volts'}));
  C(a,t=>(1+0.5*Math.cos(TAU*0.5*t))*Math.cos(TAU*10*t),0,4,{n:2000,sw:1});PL(a,DIODE_RC,{c:CL.out,sw:2.6})};
FIG.gAm4=s=>{const a=AX(s,gal({xr:[0,0.5],yr:[0,0.4],xt:tks(0,0.5,0.1),yt:[0,0.2,0.4],xl:'a^2P_{mn}',yl:'η'}));
  C(a,x=>x/(1+x),0,0.5);DOT(a,0.1,0.1/1.1,{c:CL.mid});NOTE(a,0.13,0.06,'0.091',{a:'start',c:CL.mid,fs:20})};


/* ===================== 2.4 SSB ===================== */
FIG.ssbFilt=s=>{const W=5,fc=20,a=spec(s),M=x=>Mshape(x,W),dsb=x=>0.5*M(x-fc)+0.5*M(x+fc);
  C(a,dsb,-30,30,{n:2000});C(a,x=>(Math.abs(x)>=fc&&Math.abs(x)<=fc+W+1)?1:0,-30,30,{c:CL.h,sw:2.6,dash:'10 7',n:2400});NOTE(a,fc+3,1.1,'H(f) = 1',{c:CL.h});NOTE(a,-fc-3,1.1,'H(f) = 1',{c:CL.h})};
FIG.ssbUSB=s=>{const W=5,fc=20,a=spec(s),M=x=>Mshape(x,W),usb=x=>(x>=fc?0.5*M(x-fc):0)+(x<=-fc?0.5*M(x+fc):0);
  AR(a,usb,-fc-W,-fc);AR(a,usb,fc,fc+W);C(a,usb,-30,30,{n:2400});SPAN(a,fc,fc+W,0.7,'B_T = W')};
function analytic(s,sh){const W=5,a=AX(s,{xr:[-30,30],yr:[0,2.5],xt:tks(-30,30,10),yt:[0,1,2],xl:'f  (kHz)',yl:'magnitude'});
  const M=x=>Mshape(x,W),one=x=>(x-sh>0?2*M(x-sh):0);C(a,M,-30,30,{dash:'9 7',sw:2,n:1200});AR(a,one,sh,sh+W,{c:CL.fmid});C(a,one,-30,30,{c:CL.mid,n:2400});
  if(sh)NOTE(a,sh-1,2.05,'2|M(f−f_c)|',{a:'end',c:CL.mid});else NOTE(a,W+1,1.6,'2|M(f)|u(f)',{a:'start',c:CL.mid})}
FIG.an0=s=>analytic(s,0);FIG.an1=s=>analytic(s,20);
FIG.phasing=s=>{const g=G(s);lab(g,10,214,'m(t)',{a:'start',c:CL.in,fs:28});WIRE(g,'M70,206H130V90H270',{c:CL.in});ARR(g,250,90,272,90,{c:CL.in});
  WIRE(g,'M130,206V320H160',{c:CL.in});BOX(g,160,290,140,60,'~Hilbert',{c:CL.h});ARR(g,300,320,354,320,{c:CL.mid});lab(g,318,352,'m̂(t)',{c:CL.mid,fs:24});
  MUL(g,294,90,22);MUL(g,376,320,22);ARR(g,294,20,294,68,{c:CL.mid});lab(g,312,34,'A_c cos(2πf_ct)',{a:'start',c:CL.mid});
  ARR(g,376,400,376,342,{c:CL.mid});lab(g,394,396,'A_c sin(2πf_ct)',{a:'start',c:CL.mid});
  WIRE(g,'M316,90H520V184',{c:CL.in});WIRE(g,'M398,320H520V228',{c:CL.mid});SUMN(g,520,206,22);
  lab(g,500,170,'+',{fs:28,up:true});lab(g,500,262,'−',{fs:28,up:true});ARR(g,542,206,680,206,{c:CL.in});lab(g,690,214,'s(t)',{a:'start',c:CL.in,fs:28});lab(g,610,250,'~USB',{c:CL.ink,fs:22})};
FIG.ssbToneF=s=>{const a=AX(s,{xr:[-14,14],yr:[0,1.35],xt:[-12,-8,0,8,12],yt:[],xl:'f  (kHz)',yl:'S(f)'});
  [-12,-8,8,12].forEach(x=>IMP(a,x,0.5,{op:0.3}));[-12,12].forEach(x=>IMP(a,x,1));NOTE(a,12,1.12,'A_c/2',{c:CL.in});NOTE(a,-12,1.12,'A_c/2',{c:CL.in});NOTE(a,8,0.66,'removed',{c:CL.mute,fs:20,up:true});NOTE(a,-8,0.66,'removed',{c:CL.mute,fs:20,up:true})};
FIG.ssbToneT=s=>{const a=AX(s,{xr:[0,1],yr:[-1.4,1.4],xt:tks(0,1,0.25),yt:[-1,-0.5,0,0.5,1],xl:'t  (ms)',yl:'s(t) / A_c'});
  C(a,t=>Math.cos(TAU*12*t),0,1,{n:1600,sw:2.4});HL(a,1,{c:CL.in});HL(a,-1,{c:CL.in})};
const SSB_H=[[1,1],[2,0.7],[3,0.45]];
FIG.ssbPhase=s=>{const phi=Math.PI/6,a=AX(s,{xr:[0,10],yr:[-2.4,2.4],xt:tks(0,10,2),yt:[-2,-1,0,1,2],xl:'t  (ms)',yl:'y(t) / (A_c/2)'});
  const m=t=>SSB_H.reduce((q,[k,b])=>q+b*Math.cos(TAU*0.2*k*t),0),y=t=>SSB_H.reduce((q,[k,b])=>q+b*Math.cos(TAU*0.2*k*t-phi),0);
  C(a,m,0,10,{dash:'9 7',sw:2,n:1200});C(a,y,0,10,{c:CL.out,sw:3.5,n:1200})};
FIG.ssbShift=s=>{const a=AX(s,{xr:[0,900],yr:[0,1.3],xt:tks(0,800,200),yt:[],xl:'f  (Hz)',yl:'line amplitude'});
  [[200,1],[400,0.7],[600,0.45]].forEach(([f,b])=>{IMP(a,f,b,{op:0.35});IMP(a,f+50,b,{c:CL.out})})};
FIG.gSsb1=s=>{const a=AX(s,gal({xr:[-6,6],yr:[0,1.25],xt:tks(-6,6,2),yt:[],xl:'f − f_c  (kHz)',yl:'magnitude'}));
  const S=x=>x>0.3&&x<2.7?1-0.5*(x-0.3)/2.4:0;C(a,x=>0.5*(S(x)+S(-x)),-6,6,{dash:'8 6',sw:1.8,n:1200});AR(a,S,0.3,2.7);C(a,S,-6,6,{n:1200,sw:2.4});SPAN(a,0.3,2.7,1.08,'2.4 kHz',{fs:20})};
FIG.gSsb2=s=>{const a=AX(s,gal({xr:[0,2],yr:[-2.3,2.3],xt:tks(0,2,0.5),yt:[-2,0,2],xl:'t  (ms)',yl:'s(t)'}));
  C(a,t=>Math.cos(TAU*20.7*t)+Math.cos(TAU*21.9*t),0,2,{n:4000,sw:1});C(a,t=>2*Math.abs(Math.cos(TAU*0.6*t)),0,2,{dash:'8 6',sw:2})};
FIG.gSsb3=s=>{const a=AX(s,gal({xr:[56,112],yr:[0,1.25],xt:[60,72,84,96,108],yt:[],xl:'f  (kHz)',yl:'magnitude'}));
  for(let k=0;k<12;k++){const f0=60+4*k,S=x=>x>f0+0.3&&x<f0+3.4?1-0.5*(x-f0-0.3)/3.1:0;AR(a,S,f0,f0+4,{n:80});C(a,S,f0,f0+4,{sw:1.6,n:120})}};
FIG.gSsb4=s=>{const a=AX(s,gal({xr:[0,800],yr:[0,1.25],xt:tks(0,800,200),yt:[],xl:'f  (Hz)',yl:'magnitude'}));
  [[150,1],[300,0.7],[450,0.5],[600,0.35]].forEach(([f,w])=>{IMP(a,f,w,{op:0.35});IMP(a,f+100,w,{c:CL.out})})};


/* ===================== 2.5 VSB ===================== */
const VSB_W=5,VSB_FC=20,VSB_FA=1.5;
const Hvsb=f=>{const x=Math.abs(f)-VSB_FC;if(x<=-VSB_FA)return 0;if(x>=VSB_FA)return Math.abs(f)<=VSB_FC+VSB_W+0.6?1:0;return 0.5+0.5*x/VSB_FA};
FIG.vsbFilt=s=>{const a=spec(s),M=x=>Mshape(x,VSB_W),dsb=x=>0.5*M(x-VSB_FC)+0.5*M(x+VSB_FC);
  C(a,dsb,-30,30,{n:2000});C(a,Hvsb,-30,30,{c:CL.h,sw:2.6,dash:'10 7',n:2400});NOTE(a,VSB_FC+3,1.1,'H(f)',{c:CL.h});NOTE(a,-VSB_FC-3,1.1,'H(f)',{c:CL.h})};
FIG.vsbSpec=s=>{const a=spec(s),M=x=>Mshape(x,VSB_W),v=x=>(0.5*M(x-VSB_FC)+0.5*M(x+VSB_FC))*Hvsb(x);
  AR(a,v,-26,-14);AR(a,v,14,26);C(a,v,-30,30,{n:2400});SPAN(a,VSB_FC-VSB_FA,VSB_FC+VSB_W,0.95,'W + f_a')};
FIG.vsbCond=s=>{const a=AX(s,{xr:[-8,8],yr:[0,1.35],xt:tks(-8,8,2),yt:[0,0.5,1],xl:'f  (kHz)',yl:'gain'}),A=x=>Hvsb(x-VSB_FC),B=x=>Hvsb(x+VSB_FC);
  C(a,x=>Math.abs(x)<=VSB_W?A(x):NaN,-8,8,{c:CL.h,sw:2.6,dash:'12 7',n:1600});C(a,x=>Math.abs(x)<=VSB_W?B(x):NaN,-8,8,{c:CL.h,sw:2.6,dash:'3 6',n:1600});
  C(a,x=>Math.abs(x)<=VSB_W?A(x)+B(x):NaN,-8,8,{c:CL.out,sw:4,n:1600});VL(a,VSB_W);VL(a,-VSB_W);NOTE(a,VSB_W+0.6,1.22,'W',{c:CL.mute});
  NOTE(a,-3.4,0.22,'H(f − f_c)',{c:CL.h,fs:21});NOTE(a,3.4,0.22,'H(f + f_c)',{c:CL.h,fs:21});NOTE(a,0,1.1,'sum',{c:CL.out,up:true})};
FIG.exVsb=s=>{const a=AX(s,{xr:[4.1,5.9],yr:[0,0.42],xt:[4.3,4.6,4.8,5,5.2,5.4,5.7],yt:[],xl:'f  (kHz),  f > 0',yl:'S(f)',tfs:21});
  RECT(a,4.7,0,5.9,0.37);[4.3,4.6,4.8,5.2,5.4,5.7].forEach(x=>IMP(a,x,0.25,{op:x>=4.7?1:0.22}));NOTE(a,5.3,0.385,'H(f) = 1',{c:CL.h,fs:21});VL(a,5)};
FIG.exVsbOut=s=>{const a=AX(s,{xr:[0,0.9],yr:[0,2.5],xt:[0.2,0.4,0.7],yt:[0,1,2],xl:'f  (kHz)',yl:'line amplitude'});
  [0.2,0.4,0.7].forEach(x=>IMP(a,x,1,{op:0.3,sw:14}));[[0.2,2],[0.4,1],[0.7,1]].forEach(([x,b])=>IMP(a,x,b,{c:CL.out}))};
FIG.gVsb1=s=>{const a=AX(s,gal({xr:[-0.5,6.5],yr:[0,1.3],xt:[0,1.25,5.75,6],yt:[],xl:'f − f_{edge}  (MHz)',yl:'magnitude'}));
  const pc=1.25,H=x=>x<pc-0.75?0:x<pc+0.75?0.5+0.5*(x-pc)/0.75:x<=pc+4.2?1:0,V=x=>H(x)*(x>pc?1-0.6*(x-pc)/4.2:1);
  AR(a,V,0,6);C(a,V,-0.5,6.5,{n:1400,sw:2.2});IMP(a,pc,1.05,{c:CL.mid});IMP(a,pc+4.5,0.4,{c:CL.mid});NOTE(a,pc+0.75,1.12,'picture',{a:'start',c:CL.mid,fs:19,up:true});NOTE(a,pc+4.5,0.52,'sound',{c:CL.mid,fs:19,up:true})};
FIG.gVsb2=s=>{const a=AX(s,gal({xr:[-0.5,6.5],yr:[0,1.35],xt:[0,0.31,3,6],yt:[],xl:'f − f_{edge}  (MHz)',yl:'magnitude'}));
  const R=x=>x<0||x>6?0:x<0.62?0.5-0.5*Math.cos(Math.PI*x/0.62):x>5.38?0.5+0.5*Math.cos(Math.PI*(x-5.38)/0.62):1;AR(a,R,0,6);C(a,R,-0.5,6.5,{n:1400,sw:2.2});IMP(a,0.31,1.15,{c:CL.mid});NOTE(a,0.6,1.18,'pilot',{a:'start',c:CL.mid,fs:19,up:true})};
FIG.gVsb3=s=>{const a=AX(s,gal({xr:[-2.5,2.5],yr:[0,1.3],xt:tks(-2,2,1),yt:[0,0.5,1],xl:'f − f_c  (kHz)',yl:'gain'}));
  const H=x=>x<=-1?0:x>=1?1:0.5+0.5*Math.sin(Math.PI*x/2);C(a,H,-2.5,2.5,{c:CL.h,sw:2.8});C(a,x=>1-H(-x),-2.5,2.5,{c:CL.h,sw:1.6,dash:'8 6'});DOT(a,0,0.5,{c:CL.h})};
FIG.gVsb4=s=>{const a=AX(s,gal({xr:[0,3],yr:[0,9.8],xt:[],yt:[0,2,4,6,8],xl:'',yl:'B_T  (MHz)'}));
  [[0.5,8.4,'~DSB'],[1.5,4.95,'~VSB'],[2.5,4.2,'~SSB']].forEach(([x,h,l])=>{mk('rect',{x:a.X(x-0.3),y:a.Y(h),width:a.X(x+0.3)-a.X(x-0.3),height:a.Y(0)-a.Y(h),fill:CL.fin,stroke:CL.in,'stroke-width':2},a.g);
    NOTE(a,x,h+0.4,String(h),{c:CL.in,fs:20});NOTE(a,x,0.5,l,{fs:20})})};
FIG.exVsb2=s=>{const a=AX(s,{xr:[57,64],yr:[0,1.3],xt:[58,59,59.5,60,60.5,61,62,63],yt:[0,0.5,1],xl:'f  (kHz),  f > 0',yl:'gain,  line amplitude',tfs:19});
  C(a,f=>f<59?0:f<61?(f-59)/2:f<=63?1:0,57,64,{c:CL.h,sw:2.6,dash:'10 7'});[[58,0],[59.5,0.25],[60.5,0.75],[62,1]].forEach(([x,b])=>{IMP(a,x,1,{op:0.2});if(b)IMP(a,x,b)})};


/* ===================== 2.6 modulators and demodulators ===================== */
const tri2=(x,W)=>Math.abs(x)<2*W?Math.pow(1-Math.abs(x)/(2*W),2):0;
FIG.powerLaw=s=>{const g=G(s),W=2,fc=10;lab(g,8,62,'m(t)',{a:'start',c:CL.in,fs:26});ARR(g,64,55,118,55,{c:CL.in});SUMN(g,140,55,22);
  ARR(g,140,140,140,77,{c:CL.mid});lab(g,158,140,'A_c cos(2πf_ct)',{a:'start',c:CL.mid,fs:22});ARR(g,162,55,214,55);
  BOX(g,214,25,160,60,'~nonlinear',{fs:24});ARR(g,374,55,440,55,{c:CL.mid});lab(g,407,42,'v_o',{c:CL.mid,fs:22});
  BOX(g,440,25,150,60,'~BPF at f_c',{c:CL.h,fs:24});ARR(g,590,55,660,55,{c:CL.in});lab(g,666,62,'s(t)',{a:'start',c:CL.in,fs:26});
  const sv=mk('svg',{x:0,y:178,width:s.getAttribute('width'),height:+s.getAttribute('height')-178},s);
  const a=AX(sv,{xr:[0,24],yr:[0,1.05],xt:[0,4,8,10,12,20],yt:[],xl:'f  (kHz)',yl:'V_o(f),  f > 0'});
  const fa=mk('g',{opacity:0.4},a.g),A2={X:a.X,Y:a.Y,g:fa,clip:a.clip};
  AR(A2,x=>0.8*Mshape(x,W),0,W);C(A2,x=>x<=W+0.01?0.8*Mshape(x,W):NaN,0,24,{sw:2.4});C(A2,x=>x<=2*W?0.22*tri2(x,W):NaN,0,24,{c:CL.mid,dash:'8 6',sw:2.4});IMP(A2,2*fc,0.075,{c:CL.mid});
  NOTE(A2,1.4,0.88,'a_1m(t)',{c:CL.in,fs:21});NOTE(A2,4.6,0.3,'a_2m^2(t)',{c:CL.mid,fs:21});
  RECT(a,fc-W,0,fc+W,0.66);AR(a,x=>0.24*Mshape(x-fc,W),fc-W,fc+W);C(a,x=>Math.abs(x-fc)<=W+0.01?0.24*Mshape(x-fc,W):NaN,0,24,{sw:2.6});IMP(a,fc,0.5,{c:CL.mid});NOTE(a,fc,0.73,'H(f)',{c:CL.h,fs:22})};
function sw(s,f){const fc=4,m=t=>0.35*msgN(t),vi=t=>m(t)+Math.cos(TAU*fc*t),sg=t=>Math.cos(TAU*fc*t)>0?1:0;
  const a=AX(s,{xr:[0,2],yr:[-1.5,1.75],xt:tks(0,2,0.5),yt:[-1,0,1],xl:'t  (ms)',yl:'voltage'});
  C(a,vi,0,2,{n:2000,sw:2.2,op:f?0.25:1});if(!f)C(a,sg,0,2,{c:CL.h,sw:2.2,dash:'8 6',n:4000});else C(a,t=>vi(t)*sg(t),0,2,{c:CL.mid,n:4000,sw:2.8})}
FIG.sw0=s=>sw(s,0);FIG.sw1=s=>sw(s,1);
FIG.balanced=s=>{const g=G(s);lab(g,8,78,'m(t)',{a:'start',c:CL.in,fs:26});ARR(g,70,70,150,70,{c:CL.in});BOX(g,150,40,120,60,'~AM',{fs:24});
  lab(g,8,288,'−m(t)',{a:'start',c:CL.in,fs:26});ARR(g,80,280,150,280,{c:CL.in});BOX(g,150,250,120,60,'~AM',{fs:24});
  ARR(g,210,175,210,102,{c:CL.mid});ARR(g,210,175,210,248,{c:CL.mid});lab(g,226,183,'A_c cos(2πf_ct)',{a:'start',c:CL.mid,fs:22});
  WIRE(g,'M270,70H540V153',{c:CL.in});WIRE(g,'M270,280H540V197',{c:CL.in});SUMN(g,540,175,22);lab(g,520,140,'+',{fs:28,up:true});lab(g,520,228,'−',{fs:28,up:true});
  lab(g,282,56,'A_c[1 + m(t)]cos(2πf_ct)',{a:'start',c:CL.in,fs:21});lab(g,282,308,'A_c[1 − m(t)]cos(2πf_ct)',{a:'start',c:CL.in,fs:21});
  ARR(g,562,175,690,175,{c:CL.in});lab(g,640,160,'s(t)',{c:CL.in,fs:26})};
FIG.ring1=s=>{const fc=4,c=t=>Math.cos(TAU*fc*t)>=0?1:-1,m=t=>0.8*msgN(t),a=AX(s,{xr:[0,4],yr:[-1.4,1.4],xt:tks(0,4,1),yt:[-1,0,1],xl:'t  (ms)',yl:'voltage'});
  C(a,m,0,4,{dash:'8 6',sw:2});C(a,t=>-m(t),0,4,{dash:'8 6',sw:2});C(a,t=>m(t)*c(t),0,4,{c:CL.mid,n:4000,sw:2.4})};
FIG.ring2=s=>{const W=2,F=10,a=AX(s,{xr:[0,56],yr:[0,0.9],xt:[0,10,30,50],yt:[],xl:'f  (kHz)',yl:'|V_o(f)|,  f > 0'});
  RECT(a,F-W,0,F+W,0.8);[[1,1],[3,0.45],[5,0.45]].forEach(([k,op])=>{const h=2/(Math.PI*k);const gg=mk('g',{opacity:op},a.g),A2={X:a.X,Y:a.Y,g:gg,clip:a.clip};
    AR(A2,x=>h*Mshape(x-k*F,W),k*F-W,k*F+W,{c:CL.fmid});C(A2,x=>Math.abs(x-k*F)<=W+0.01?h*Mshape(x-k*F,W):NaN,0,56,{c:CL.mid,sw:2.4})});
  NOTE(a,F+W+1.5,0.68,'(2/π)M(f − f_c)',{a:'start',c:CL.mid,fs:21});NOTE(a,3*F,0.3,'2/(3π)',{c:CL.mid,fs:21});NOTE(a,5*F,0.22,'2/(5π)',{c:CL.mid,fs:21})};
function envRC(s,RC){const fc=40,am=0.6,dt=0.0002,T=4,N=Math.round(T/dt),e=t=>1+am*Math.cos(TAU*0.5*t);const x=new Float64Array(N+1);for(let i=0;i<=N;i++){const t=i*dt;x[i]=e(t)*Math.cos(TAU*fc*t)}
  const y=envDetect(x,dt,RC),Y=t=>y[Math.min(N,Math.max(0,Math.round(t/dt)))];
  const a=AX(s,{xr:[0,4],yr:[-2,2.3],xt:tks(0,4,1),yt:[-2,-1,0,1,2],xl:'t  (ms)',yl:'voltage',l:80,r:20,t:44,b:72,tfs:20,xlo:60,xfs:23});
  C(a,t=>e(t)*Math.cos(TAU*fc*t),0,4,{n:8000,sw:0.8,op:0.35});C(a,e,0,4,{dash:'8 6',sw:2});C(a,Y,0,4,{c:CL.out,n:4000,sw:3});C(a,t=>Math.abs(Y(t)-e(t))>0.15?Y(t):NaN,0,4,{c:CL.err,n:4000,sw:3.5})}
FIG.rc02=s=>envRC(s,0.2);FIG.rc05=s=>envRC(s,0.5);FIG.rc1=s=>envRC(s,1);
FIG.exRC=s=>{const L=Math.log10,a=AX(s,{xr:[-0.5,3.5],yr:[0,1],xt:[[0,'1'],[1,'10'],[2,'100'],[3,'1000']],yt:[],xl:'RC  (μs),  log scale',yl:''});
  VL(a,L(1.25),{c:CL.mid});VL(a,L(250),{c:CL.mid});NOTE(a,L(1.25)+0.06,0.88,'1/f_c = 1.25',{a:'start',c:CL.mid,fs:22});NOTE(a,L(250)-0.06,0.88,'1/W = 250',{a:'end',c:CL.mid,fs:22});
  RECT(a,L(12.5),0,L(25),0.7,{fill:CL.fout,c:CL.out,dash:false});NOTE(a,L(12.5)-0.04,0.6,'12.5',{a:'end',c:CL.out,fs:21});NOTE(a,L(25)+0.04,0.6,'25',{a:'start',c:CL.out,fs:21});
  DOT(a,L(20),0.35,{c:CL.out});NOTE(a,L(25)+0.06,0.33,'RC = 20',{a:'start',c:CL.out,fs:22})};
FIG.pll=s=>{const g=G(s);lab(g,8,78,'r(t)',{a:'start',c:CL.in,fs:26});ARR(g,64,70,250,70,{c:CL.in});MUL(g,272,70,22);ARR(g,294,70,370,70,{c:CL.mid});
  BOX(g,370,40,150,60,'~lowpass',{c:CL.h,fs:24});ARR(g,520,70,660,70,{c:CL.out});lab(g,668,78,'y(t)',{a:'start',c:CL.out,fs:26});
  WIRE(g,'M120,70V230H170',{c:CL.in});BOX(g,170,200,150,60,'~PLL',{c:CL.mid,fs:24});WIRE(g,'M320,230H380V160',{c:CL.mid});ARR(g,380,160,284,90,{c:CL.mid});
  lab(g,394,178,'cos(2πf_ct + φ̂)',{a:'start',c:CL.mid,fs:22})};
FIG.gMod1=s=>{const a=AX(s,gal({xr:[0.3,0.7],yr:[0,12],xt:tks(0.3,0.7,0.1),yt:[0,4,8,12],xl:'v  (~V)',yl:'i  (mA)'}));
  const VT=0.026,IS=1e-9,I=v=>IS*(Math.exp(v/VT)-1),vb=0.55,i0=I(vb),q=v=>i0*(1+(v-vb)/VT+Math.pow((v-vb)/VT,2)/2);
  C(a,I,0.3,VT*Math.log(12/IS),{c:CL.h,sw:2.8});C(a,v=>Math.abs(v-vb)<0.06?q(v):NaN,0.3,0.7,{c:CL.mid,dash:'8 6',sw:2.4});DOT(a,vb,i0,{c:CL.mid})};
FIG.gMod2=s=>{const a=AX(s,gal({xr:[0,3],yr:[-1.6,1.6],xt:tks(0,3,1),yt:[-1,0,1],xl:'t  (μs)',yl:'c(t)'}));
  C(a,t=>Math.cos(TAU*t)>=0?1:-1,0,3,{c:CL.mid,n:2000,sw:2.4});C(a,t=>4/Math.PI*Math.cos(TAU*t),0,3,{c:CL.mid,dash:'8 6',sw:1.8})};
FIG.gMod3=s=>{const a=AX(s,gal({xr:[0,400],yr:[-1.8,1.8],xt:tks(0,400,100),yt:[-1,0,1],xl:'t  (μs)',yl:'voltage'}));
  const fc=0.455,dt=0.02,N=20000,e=t=>1+0.6*Math.cos(TAU*0.0025*t),x=new Float64Array(N+1);for(let i=0;i<=N;i++){const t=i*dt;x[i]=e(t)*Math.cos(TAU*fc*t)}
  const y=envDetect(x,dt,47);C(a,t=>e(t)*Math.cos(TAU*fc*t),0,400,{n:8000,sw:0.8,op:0.35});C(a,t=>y[Math.min(N,Math.round(t/dt))],0,400,{c:CL.out,n:2000,sw:2.6})};
FIG.gMod4=s=>{const a=AX(s,gal({xr:[0,60],yr:[-0.2,3.3],xt:tks(0,60,10),yt:[0,1,2,3],xl:'n',yl:'y[n]'}));
  const e=n=>1+0.5*Math.cos(TAU*n/50);C(a,e,0,60,{dash:'8 6',sw:2});for(let n=0;n<=60;n++){const c=Math.cos(TAU*0.2*n),v=e(n)*c*2*c;
    mk('line',{x1:a.X(n),x2:a.X(n),y1:a.Y(0),y2:a.Y(v),stroke:CL.out,'stroke-width':2},a.g);mk('circle',{cx:a.X(n),cy:a.Y(v),r:3.5,fill:CL.out},a.g)}};


/* ===================== 2.7 multiplexing ===================== */
function fdm(s,dsb){const W=4,g=2,step=dsb?2*W+g:W+g,f0=20,a=AX(s,{xr:[0,50],yr:[0,1.35],xt:tks(0,50,10),yt:[],xl:'f  (kHz)',yl:'magnitude,  f > 0'});
  [0,1,2].forEach(k=>{const fc=f0+k*step,S=dsb?(x=>0.5*Mshape(x-fc,W)):(x=>x>=fc?Mshape(x-fc,W):0),lo=dsb?fc-W:fc;
    AR(a,S,lo,fc+W);C(a,x=>x>=lo-0.01&&x<=fc+W+0.01?S(x):NaN,0,50,{n:900,sw:2.6});NOTE(a,dsb?fc:fc+W/2,dsb?0.62:1.12,String(k+1),{c:CL.in})});
  const lo=f0+W;mk('rect',{x:a.X(lo),y:a.Y(dsb?0.5:0.95),width:a.X(lo+g)-a.X(lo),height:a.Y(0)-a.Y(dsb?0.5:0.95),fill:CL.fmid},a.g);NOTE(a,lo+g/2,dsb?0.56:1.0,'g',{c:CL.mid})}
FIG.fdmD=s=>fdm(s,true);FIG.fdmS=s=>fdm(s,false);
FIG.qcmTx=s=>{const g=G(s);lab(g,10,98,'m_1(t)',{a:'start',c:CL.in,fs:26});ARR(g,80,90,272,90,{c:CL.in});lab(g,10,328,'m_2(t)',{a:'start',c:CL.in,fs:26});ARR(g,80,320,354,320,{c:CL.in});
  MUL(g,294,90,22);MUL(g,376,320,22);ARR(g,294,20,294,68,{c:CL.mid});lab(g,312,34,'A_c cos(2πf_ct)',{a:'start',c:CL.mid});ARR(g,376,400,376,342,{c:CL.mid});lab(g,394,396,'A_c sin(2πf_ct)',{a:'start',c:CL.mid});
  WIRE(g,'M316,90H520V184',{c:CL.in});WIRE(g,'M398,320H520V228',{c:CL.in});SUMN(g,520,206,22);lab(g,500,170,'+',{fs:28,up:true});lab(g,500,262,'+',{fs:28,up:true});ARR(g,542,206,680,206,{c:CL.in});lab(g,690,214,'s(t)',{a:'start',c:CL.in,fs:28})};
const qm1=t=>Math.cos(TAU*0.5*t),qm2=t=>0.9*Math.cos(TAU*1.5*t+0.6);
FIG.qcmRx=s=>{const phi=20*Math.PI/180,a=AX(s,{xr:[0,4],yr:[-1.6,1.9],xt:tks(0,4,1),yt:[-1,-0.5,0,0.5,1,1.5],xl:'t  (ms)',yl:'y_1(t)'});
  C(a,qm1,0,4,{dash:'9 7',sw:2});C(a,t=>-qm2(t)*Math.sin(phi),0,4,{c:CL.err,sw:2.4});C(a,t=>qm1(t)*Math.cos(phi)-qm2(t)*Math.sin(phi),0,4,{c:CL.out,sw:3.5,n:800})};
function exq(s,f){const phi=f?15*Math.PI/180:0,a=AX(s,{xr:[0,4],yr:[-1,3.7],xt:[1,2,3],yt:[],xl:'f  (kHz)',yl:'line amplitude of y_1'}),a1=3*Math.cos(phi),a2=2*Math.sin(phi);
  IMP(a,1,a1,{c:CL.out});NOTE(a,1.35,a1+0.05,a1.toFixed(2),{c:CL.out,fs:22});if(f){IMP(a,3,-a2,{c:CL.err});NOTE(a,3.4,-a2+0.1,'−'+a2.toFixed(2),{c:CL.err,fs:22})}}
FIG.exQ0=s=>exq(s,0);FIG.exQ1=s=>exq(s,1);
FIG.gMux1=s=>{const a=AX(s,gal({xr:[300,565],yr:[0,1.3],xt:[312,360,408,456,504,552],yt:[],xl:'f  (kHz)',yl:'magnitude'}));
  for(let k=0;k<5;k++){const lo=312+48*k;for(let c=0;c<12;c++){const b=lo+4*c+0.3,S=x=>x>=b&&x<=b+3.1?1-0.4*(x-b)/3.1:0;AR(a,S,b,b+3.1,{n:20});C(a,x=>x>=b-0.01&&x<=b+3.11?S(x):NaN,b-0.5,b+3.6,{sw:1,n:60})}}};
FIG.gMux2=s=>{const a=AX(s,gal({xr:[52,74],yr:[0,1.3],xt:[54,60,66,72],yt:[],xl:'f  (MHz)',yl:'magnitude'}));
  [54,60,66].forEach((e,k)=>{const pc=e+1.25,H=x=>x<pc-0.75?0:x<pc+0.75?0.5+0.5*(x-pc)/0.75:x<=pc+4.2?1-0.5*(x-pc)/4.2:0;AR(a,H,e,e+6);C(a,x=>x>=e&&x<=e+6?H(x):NaN,52,74,{n:600,sw:2});IMP(a,pc,1.1,{c:CL.mid});NOTE(a,e+3,1.12,String(k+2),{c:CL.in,fs:20})})};
FIG.gMux3=s=>{const a=AX(s,gal({xr:[0,6],yr:[-1.3,1.3],xt:tks(0,6,1),yt:[-1,0,1],xl:'t  (μs)',yl:'chroma'}));
  const I=t=>t<3?0.6:-0.2,Q=t=>t<3?0.3:0.7,fc=3.58;C(a,t=>I(t)*Math.cos(TAU*fc*t)+Q(t)*Math.sin(TAU*fc*t),0,6,{n:1200,sw:2});C(a,t=>Math.hypot(I(t),Q(t)),0,6,{dash:'8 6',sw:1.8})};
FIG.gMux4=s=>{const a=AX(s,gal({xr:[-4.4,4.4],yr:[-4.4,4.4],xt:[-3,-1,1,3],yt:[-3,-1,1,3],xl:'cos value',yl:'sin value',l:120,r:120}));
  [-3,-1,1,3].forEach(x=>[-3,-1,1,3].forEach(y=>DOT(a,x,y,{r:6})))};

/* ===================== 2.8 AM radio ===================== */
const F_IF=455;
FIG.superhet=s=>{const g=G(s);lab(g,10,30,'r(t)',{a:'start',c:CL.in,fs:24});WIRE(g,'M30,40V90H50',{c:CL.in});BOX(g,50,62,90,56,'~RF',{c:CL.h});
  ARR(g,140,90,190,90,{c:CL.in});lab(g,165,78,'f_c',{c:CL.in,fs:21});MUL(g,212,90,22);ARR(g,234,90,290,90,{c:CL.mid});lab(g,262,78,'f_{IF}',{c:CL.mid,fs:21});
  BOX(g,290,62,90,56,'~IF',{c:CL.h});ARR(g,380,90,420,90,{c:CL.mid});BOX(g,420,62,130,56,'~detector',{fs:23});ARR(g,550,90,590,90,{c:CL.out});BOX(g,590,62,100,56,'~audio',{fs:23});
  BOX(g,172,200,80,52,'~LO',{c:CL.mid});ARR(g,212,200,212,112,{c:CL.mid});lab(g,140,288,'f_{LO} = f_c + f_{IF}',{a:'start',c:CL.mid,fs:23});
  WIRE(g,'M485,118V300H335',{c:CL.out});ARR(g,335,300,335,120,{c:CL.out});lab(g,495,250,'~AVC',{a:'start',c:CL.out,fs:22})};
FIG.image=s=>{const fc=1000,flo=fc+F_IF,fim=flo+F_IF,a=AX(s,{xr:[0,2300],yr:[0,1.5],xt:[455,1000,1455,1910],yt:[],xl:'f  (kHz)',yl:'magnitude'});
  const band=(c,w)=>x=>Math.abs(x-c)<w?1-Math.pow((x-c)/w,8):0,IF=band(F_IF,40),RF=band(fc,300);
  C(a,x=>Math.abs(x-F_IF)<=40?IF(x):NaN,0,2300,{c:CL.h,n:2000,sw:2.6});NOTE(a,F_IF,1.1,'IF',{c:CL.h,up:true});
  C(a,x=>Math.abs(x-fc)<=300?RF(x):NaN,0,2300,{c:CL.h,dash:'10 7',n:2000,sw:2.4});NOTE(a,fc,1.1,'RF',{c:CL.h,up:true});
  const S=x=>0.7*Mshape(x-fc,30);AR(a,S,fc-30,fc+30);C(a,x=>Math.abs(x-fc)<=30?S(x):NaN,0,2300,{n:3000,sw:2.4});
  IMP(a,flo,1.0,{c:CL.mid});NOTE(a,flo+40,1.05,'f_{LO}',{a:'start',c:CL.mid});const I=x=>0.7*Mshape(x-fim,30);AR(a,I,fim-30,fim+30,{c:CL.ferr});C(a,x=>Math.abs(x-fim)<=30?I(x):NaN,0,2300,{c:CL.err,n:3000,sw:2.4});
  NOTE(a,fim,0.84,'image',{c:CL.err,up:true});SPAN(a,fc,fim,1.32,'2f_{IF}',{c:CL.mid})};
FIG.exSup=s=>{const a=AX(s,{xr:[500,1650],yr:[0,2700],xt:[540,800,1000,1200,1600],yt:[0,500,1000,1500,2000,2500],xl:'f_c  (kHz)',yl:'frequency  (kHz)'});
  C(a,x=>x>=540&&x<=1600?x+F_IF:NaN,500,1650,{c:CL.mid,sw:3});C(a,x=>x>=540&&x<=1600?x+2*F_IF:NaN,500,1650,{c:CL.err,sw:2.6});C(a,x=>x>=540&&x<=1600?x-F_IF:NaN,500,1650,{c:CL.mid,dash:'9 7',sw:2.4});
  NOTE(a,620,780,'f_{LO} = f_c + 455',{a:'start',c:CL.mid,fs:22});NOTE(a,560,1700,'f_c + 910',{a:'start',c:CL.err,fs:22});NOTE(a,1080,420,'f_c − 455',{a:'start',c:CL.mid,fs:22});
  DOT(a,1200,1655,{c:CL.mid});DOT(a,1200,2110,{c:CL.err});NOTE(a,1235,1500,'1655',{a:'start',c:CL.mid,fs:21});NOTE(a,1235,1960,'2110',{a:'start',c:CL.err,fs:21})};
FIG.gRad1=s=>{const a=AX(s,gal({xr:[435,475],yr:[0,1.25],xt:[445,450,455,460,465],yt:[0,0.5,1],xl:'f  (kHz)',yl:'|H(f)|'}));
  C(a,x=>1/Math.sqrt(1+Math.pow((x-455)/5.2,8)),435,475,{c:CL.h,sw:2.8});SPAN(a,450,460,1.1,'10 kHz',{fs:20})};
FIG.gRad2=s=>{const a=AX(s,gal({xr:[500,1650],yr:[0,2700],xt:[540,1000,1600],yt:[995,2055],xl:'f_c  (kHz)',yl:'kHz'}));
  C(a,x=>x>=540&&x<=1600?x+455:NaN,500,1650,{c:CL.mid,sw:2.6});C(a,x=>x>=540&&x<=1600?x+910:NaN,500,1650,{c:CL.err,dash:'8 6',sw:2.2})};
FIG.gRad3=s=>{const a=AX(s,gal({xr:[84,124],yr:[0,1.3],xt:[88,98.1,108.8,119.5],yt:[],xl:'f  (MHz)',yl:'magnitude'}));
  mk('rect',{x:a.X(88),y:a.Y(1.15),width:a.X(108)-a.X(88),height:a.Y(0)-a.Y(1.15),fill:CL.fin},a.g);IMP(a,98.1,0.9);IMP(a,108.8,1.0,{c:CL.mid});IMP(a,119.5,0.5,{c:CL.err});
  NOTE(a,109.5,1.05,'f_{LO}',{a:'start',c:CL.mid,fs:20});NOTE(a,119.5,0.62,'image',{c:CL.err,fs:20,up:true})};
FIG.gRad4=s=>{const a=AX(s,gal({xr:[0,10],yr:[-26,6],xt:tks(0,10,2),yt:[-20,-10,0],xl:'t  (s)',yl:'level  (dB)'}));
  const inp=t=>-10-10*Math.sin(TAU*t/6)*Math.exp(-0.05*t),out=t=>0.08*inp(t)+0.8;C(a,inp,0,10,{dash:'8 6',sw:2});C(a,out,0,10,{c:CL.out,sw:2.8})};


/* ===================== 2.9 summary: one message sent four ways ===================== */
const MSGC=[[0.62/MSG_PEAK,0.5,0],[0.32/MSG_PEAK,1.3,0.8]];   // m_n(t) = sum A sin(2 pi f t + p), t in ms, f in kHz
const H1=f=>{const x=f-8;return x<=-1?0:x>=1?1:0.5+0.5*x};     // a VSB filter at f_c = 8 kHz with f_a = 1 kHz
function famWave(kind){return t=>{const W=TAU*8*t;let u=kind==='am'?Math.cos(W):0;
  for(const[A,f,ph] of MSGC){const w=TAU*f*t,gU=kind==='ssb'?2:kind==='vsb'?H1(8+f):kind==='am'?0.8:1,gL=kind==='ssb'?0:kind==='vsb'?H1(8-f):kind==='am'?0.8:1;
    u+=A/2*(gU*Math.sin(W+w+ph)-gL*Math.sin(W-w-ph))}return u}}
function famT(s,kind){const a=AX(s,{xr:[0,4],yr:[-2,2],xt:tks(0,4,1),yt:[-2,-1,0,1,2],xl:'t  (ms)',yl:'s(t)  (A_c = 1)',t:44,b:70});
  if(kind==='dsb'){C(a,msgN,0,4,{dash:'8 6',sw:1.8});C(a,t=>-msgN(t),0,4,{dash:'8 6',sw:1.8})}
  if(kind==='am'){C(a,t=>1+0.8*msgN(t),0,4,{dash:'8 6',sw:1.8});C(a,t=>-1-0.8*msgN(t),0,4,{dash:'8 6',sw:1.8})}
  C(a,famWave(kind),0,4,{n:2400,sw:1.8})}
function famF(s,f){const W=5,fc=20,a=AX(s,{xr:[10,30],yr:[0,1.35],xt:[15,20,25],yt:[],xl:'f  (kHz)',yl:'S(f),  f > 0',t:44,b:70});
  const D=x=>0.5*Mshape(x-fc,W),S=[D,x=>0.8*D(x),x=>x>=fc?2*D(x):0,x=>D(x)*Hvsb(x)][f],lo=f===2?fc:f===3?fc-VSB_FA:fc-W;
  AR(a,S,lo,fc+W);C(a,x=>x>=lo-0.01&&x<=fc+W+0.01?S(x):NaN,10,30,{n:1200,sw:2.6});if(f===1)IMP(a,fc,1.1,{c:CL.mid});
  const bw=[[fc-W,fc+W,'2W'],[fc-W,fc+W,'2W'],[fc,fc+W,'W'],[fc-VSB_FA,fc+W,'W + f_a']][f];SPAN(a,bw[0],bw[1],1.22,bw[2])}
FIG.famTd=s=>famT(s,'dsb');FIG.famTa=s=>famT(s,'am');FIG.famTs=s=>famT(s,'ssb');FIG.famTv=s=>famT(s,'vsb');
FIG.famFd=s=>famF(s,0);FIG.famFa=s=>famF(s,1);FIG.famFs=s=>famF(s,2);FIG.famFv=s=>famF(s,3);

/* ===================== figures for the lecture-order additions ===================== */
function sub_x(s,x,y,w,h){return mk('svg',{x,y,width:w,height:h},s)}
function small(o){return Object.assign({l:84,r:24,t:40,b:66,tfs:19,xlo:56,xfs:23},o)}
/* one-tone AM at several indices: f_m = 100 Hz, f_c = 500 Hz, A_c = 1, t in ms */
FIG.kaSweep=s=>{const W=+s.getAttribute('width')/2,H=+s.getAttribute('height')/3,m=t=>Math.cos(TAU*0.1*t);
  [null,0.25,0.5,0.75,1,1.5].forEach((k,i)=>{const a=AX(sub_x(s,(i%2)*W,Math.floor(i/2)*H,W,H),small({xr:[-25,25],yr:[-2.7,2.7],xt:[-20,-10,0,10,20],yt:[-2,-1,0,1,2],xl:i>3?'t  (ms)':'',yl:k===null?'m(t),  100 Hz':'s(t),  k_a = '+k,b:i>3?66:34}));
    if(k===null){C(a,m,-25,25,{n:900,sw:2.4});return}
    C(a,t=>1+k*m(t),-25,25,{c:CL.err,sw:2});C(a,t=>-1-k*m(t),-25,25,{c:CL.err,sw:2});C(a,t=>(1+k*m(t))*Math.cos(TAU*0.5*t),-25,25,{n:1800,sw:1.6})})};
/* message between -3 and 3, carrier amplitude 5, index 0.5 */
FIG.kaEx=s=>{const m=t=>1.5*Math.cos(TAU*1.5*t)+1.5*Math.cos(TAU*0.5*t),W=+s.getAttribute('width'),H=+s.getAttribute('height')/2;
  const a=AX(sub_x(s,0,0,W,H),small({xr:[-3,3],yr:[-3.6,3.6],xt:tks(-3,3,1),yt:[-3,0,3],yl:'m(t)'}));C(a,m,-3,3,{n:900,sw:2.4});
  const b=AX(sub_x(s,0,H,W,H),small({xr:[-3,3],yr:[-8.8,8.8],xt:tks(-3,3,1),yt:[-7.5,-2.5,0,2.5,5,7.5],xl:'t  (s)',yl:'s(t)'}));
  HL(b,5);C(b,t=>5+2.5*m(t)/3,-3,3,{c:CL.err,sw:2.2,n:900});C(b,t=>-5-2.5*m(t)/3,-3,3,{c:CL.err,sw:2.2,n:900});
  C(b,t=>(5+2.5*m(t)/3)*Math.cos(TAU*9*t),-3,3,{n:3600,sw:1.3})};
/* two tones with unequal peaks, normalised to [-1, 1], four indices; A_c = 5 */
const m2t=t=>Math.cos(TAU*0.1*t)+2*Math.cos(TAU*0.15*t);
const M2=(()=>{let lo=0,hi=0;for(let i=0;i<=20000;i++){const v=m2t(i/1000);lo=Math.min(lo,v);hi=Math.max(hi,v)}return{lo,hi}})();
const m2n=t=>2*(m2t(t)-M2.lo)/(M2.hi-M2.lo)-1;
FIG.mnSweep=s=>{const W=+s.getAttribute('width')/2,H=+s.getAttribute('height')/2;
  [0.25,0.5,0.75,1].forEach((u,i)=>{const hi=5*(1+u),lo=5*(1-u),a=AX(sub_x(s,(i%2)*W,Math.floor(i/2)*H,W,H),small({xr:[-25,25],yr:[-11,11],xt:[-20,-10,0,10,20],yt:u===1?[-10,0,5,10]:[-hi,-lo,0,lo,hi],xl:i>1?'t  (ms)':'',yl:'s(t),  μ = '+u,b:i>1?66:34}));
    HL(a,5);C(a,t=>5*(1+u*m2n(t)),-25,25,{c:CL.err,sw:2,n:900});C(a,t=>-5*(1+u*m2n(t)),-25,25,{c:CL.err,sw:2,n:900});
    C(a,t=>5*(1+u*m2n(t))*Math.cos(TAU*0.5*t),-25,25,{n:1800,sw:1.6})})};
/* home exercise: m = e^{-20t}u(t), f_c = 250 Hz */
FIG.heM=s=>{const a=AX(s,small({xr:[-50,50],yr:[0,0.062],xt:tks(-40,40,20),yt:[0,0.025,0.05],xl:'f  (Hz)',yl:'|M(f)|'}));C(a,f=>1/Math.hypot(20,TAU*f),-50,50,{n:1200})};
FIG.heS=s=>{const a=AX(s,small({xr:[-400,400],yr:[0,0.062],xt:[-250,0,250],yt:[0,0.025,0.05],xl:'f  (Hz)',yl:'|S(f)|,  continuous part'}));
  const U=f=>{const P=g=>{const d=20*20+(TAU*g)**2;return[20/d,-TAU*g/d]},x=P(f-250),y=P(f+250);return 0.5*Math.hypot(x[0]+y[0],x[1]+y[1])};
  C(a,U,-400,400,{n:4000,sw:2.4});[-250,250].forEach(x=>{IMP(a,x,0.05,{c:CL.mid});NOTE(a,x,0.054,'weight ½',{c:CL.mid,fs:21,up:true})})};
/* one-tone AM lines */
FIG.amLines=s=>{const a=AX(s,small({xr:[-14,14],yr:[0,1.6],xt:[[-12,'−f_c−f_m'],[-10,'−f_c'],[-8,'−f_c+f_m'],[0,'0'],[8,'f_c−f_m'],[10,''],[12,'f_c+f_m']],yt:[],grid:false,xl:'f',yl:'S(f)'}));
  [-10,10].forEach(x=>{IMP(a,x,1.1,{c:CL.mid});NOTE(a,x,1.2,'A_c/2',{c:CL.mid})});NOTE(a,10,-0.22,'f_c',{fs:19});
  [-12,-8,8,12].forEach(x=>{IMP(a,x,0.55);NOTE(a,x,0.65,'μA_c/4',{c:CL.in,fs:21})});SPAN(a,8,12,1.4,'B_T = 2f_m')};
/* example with index 0.85: the message and its normalised form, t in ms */
const m85=t=>3*Math.cos(TAU*0.1*t)+Math.sin(TAU*0.3*t);
FIG.m85=s=>{const a=AX(s,small({xr:[-10,10],yr:[-4.4,4.4],xt:tks(-10,10,5),yt:[[-3.6955,'−3.70'],0,[3.6955,'3.70']],xl:'t  (ms)',yl:'m(t)'}));HL(a,3.6955);HL(a,-3.6955);C(a,m85,-10,10,{n:1200});DOT(a,0.625,3.6955,{c:CL.err})};
/* power-law modulator: two-sided lines of v_o with a_1 = 1, a_2 = 0.5, A_c = 1 (f in kHz) */
FIG.plSpec=s=>{const a=AX(s,small({xr:[-12,12],yr:[0,0.72],xt:[-10,-5,-1,0,1,5,10],yt:[0,0.125,0.25,0.5],xl:'f  (kHz)',yl:'weights in V_o(f)'}));
  [[-5.75,-4.25],[4.25,5.75]].forEach(([p,q])=>RECT(a,p,0,q,0.62));
  [[0,0.5],[-0.5,0.5],[0.5,0.5],[-5,0.5],[5,0.5]].forEach(([x,w])=>IMP(a,x,w));
  [-5.5,-4.5,4.5,5.5].forEach(x=>IMP(a,x,0.25,{c:CL.out}));[-10,-1,1,10].forEach(x=>IMP(a,x,0.125,{c:CL.mute}));
  NOTE(a,5,0.66,'filter',{c:CL.h,fs:21,up:true});NOTE(a,-5,0.66,'filter',{c:CL.h,fs:21,up:true})};
/* envelope detector: f_m = 100 Hz, f_c = 5 kHz, mu = 0.5, RC = 2 ms */
FIG.edWave=s=>{const W=+s.getAttribute('width'),H=+s.getAttribute('height')/3,dt=0.002,N=10000,u=t=>(1+0.5*Math.cos(TAU*0.1*t))*Math.cos(TAU*5*t);
  const x=[];for(let i=0;i<=N;i++)x.push(Math.max(0,u(-10+i*dt)));const y=envDetect(x,dt,2);const at=(z,t)=>z[Math.max(0,Math.min(N,Math.round((t+10)/dt)))];
  const a=AX(sub_x(s,0,0,W,H),small({xr:[-10,10],yr:[-1.8,1.8],xt:tks(-10,10,5),yt:[-1.5,0,1.5],yl:'input s(t),  μ = 0.5'}));
  C(a,t=>1+0.5*Math.cos(TAU*0.1*t),-10,10,{c:CL.err,sw:2});C(a,u,-10,10,{n:3000,sw:1.2});
  const b=AX(sub_x(s,0,H,W,H),small({xr:[-5,5],yr:[0,1.7],xt:tks(-5,5,1),yt:[0,0.5,1,1.5],yl:'rectified (blue) and capacitor voltage (green)'}));
  C(b,t=>at(x,t),-5,5,{n:3000,sw:1.2});C(b,t=>at(y,t),-5,5,{n:3000,c:CL.out,sw:2.6});
  const c=AX(sub_x(s,0,2*H,W,H),small({xr:[-10,10],yr:[0,1.8],xt:tks(-10,10,5),yt:[0.5,1,1.5],xl:'t  (ms)',yl:'output (green), 1 + 0.5 m (dashed)'}));
  C(c,t=>1+0.5*Math.cos(TAU*0.1*t),-10,10,{dash:'9 7',sw:2});C(c,t=>at(y,t),-9.8,10,{n:3000,c:CL.out,sw:2.4})};
/* a message without and with a constant term, f_c = 1 kHz, t in ms */
const m1c=t=>Math.cos(TAU*0.1*t)+2*Math.cos(TAU*0.14*t);
FIG.dcPair=s=>{const W=+s.getAttribute('width')/2,H=+s.getAttribute('height')/2;
  [[m1c,4,'m_1(t)','s_1(t) = m_1 c'],[t=>5+m1c(t),9,'m_2(t) = 5 + m_1(t)','s_2(t) = m_2 c']].forEach(([m,R,l1,l2],i)=>{
    const a=AX(sub_x(s,i*W,0,W,H),small({xr:[0,40],yr:i?[0,9]:[-4,4],xt:tks(0,40,10),yt:i?[2,5,8]:[-3,0,3],yl:l1}));C(a,m,0,40,{n:900});
    const b=AX(sub_x(s,i*W,H,W,H),small({xr:[0,40],yr:[-R,R],xt:tks(0,40,10),yt:i?[-8,0,8]:[-3,0,3],xl:'t  (ms)',yl:l2}));
    C(b,m,0,40,{c:CL.err,sw:1.8,n:900});C(b,t=>-m(t),0,40,{c:CL.err,sw:1.8,n:900});C(b,t=>m(t)*Math.cos(TAU*t),0,40,{n:3000,sw:1.3})})};
FIG.toneDsb=s=>{const a=AX(s,small({xr:[-1350,1350],yr:[0,6.8],xt:[-1100,-900,0,900,1100],yt:[0,5],xl:'f  (Hz)',yl:'S(f)'}));
  [-1100,-900,900,1100].forEach(x=>{IMP(a,x,5);NOTE(a,x,5.5,'5',{c:CL.in})});VL(a,1000);VL(a,-1000)};
FIG.cosAvg=s=>{const a=AX(s,small({xr:[0,10],yr:[-0.35,1.1],xt:tks(0,10,2),yt:[0,0.5,1],xl:'f_cT',yl:'sin(2πf_cT) / (2πf_cT)'}));
  C(a,x=>x<1e-6?1:Math.sin(TAU*x)/(TAU*x),0,10,{n:1500});C(a,x=>1/(TAU*x),0.15,10,{dash:'8 6',sw:1.8,c:CL.mute});C(a,x=>-1/(TAU*x),0.15,10,{dash:'8 6',sw:1.8,c:CL.mute})};
/* ring modulator: the two diode states, then the waveforms (f_m = 100 Hz, f_c = 1 kHz) */
FIG.ringState=s=>{const g=G(s),W=+s.getAttribute('width')/2;
  [0,1].forEach(i=>{const x=i*W+90,y=64,w=W-200,h=140,c=i?CL.err:CL.out;
    lab(g,x+w/2,30,i?'c(t) < 0:  a–d and c–b conduct':'c(t) > 0:  a–b and c–d conduct',{fs:26,up:true});
    [['a',x,y,-26],['b',x+w,y,26],['c',x,y+h,-26],['d',x+w,y+h,26]].forEach(([n,px,py,dx])=>{mk('circle',{cx:px,cy:py,r:7,fill:CL.ink},g);lab(g,px+dx,py+9,n,{fs:28})});
    ARR(g,x,y,x+w,i?y+h:y,{c});ARR(g,x,y+h,x+w,i?y:y+h,{c});
    lab(g,x+w/2,y+h+40,i?'output = −m(t)':'output = +m(t)',{fs:26,c,up:true})})};
FIG.ringWave=s=>{const W=+s.getAttribute('width')/2,H=+s.getAttribute('height')/2,m=t=>Math.cos(TAU*0.1*t),sq=t=>Math.cos(TAU*t)>=0?1:-1;
  [['m(t),  100 Hz',m],['c(t) = ±1,  1 kHz',sq],['m(t) c(t)',t=>m(t)*sq(t)],['after the bandpass filter',t=>4/Math.PI*m(t)*Math.cos(TAU*t)]].forEach(([l,f],i)=>{
    const a=AX(sub_x(s,(i%2)*W,Math.floor(i/2)*H,W,H),small({xr:[-10,10],yr:[-1.6,1.6],xt:tks(-10,10,5),yt:[-1,0,1],xl:i>1?'t  (ms)':'',yl:l,b:i>1?66:34}));C(a,f,-10,10,{n:3000,sw:1.8})})};
/* Costas loop */
FIG.costas=s=>{const g=G(s),B=(x,y,w,t)=>BOX(g,x,y,w,64,t,{fs:24,up:true});
  lab(g,10,190,'s(t)',{a:'start',fs:28,c:CL.in});WIRE(g,'M80 182H130M130 60V300');ARR(g,130,60,238,60);ARR(g,130,300,238,300);
  MUL(g,260,60);MUL(g,260,300);ARR(g,282,60,360,60);ARR(g,282,300,360,300);B(360,28,190,'lowpass');B(360,265,190,'lowpass');
  WIRE(g,'M550 60H760M550 300H760');ARR(g,760,60,860,60,{c:CL.out});lab(g,872,68,'output  (A_c/2) m(t) cos φ',{a:'start',c:CL.out,fs:25,up:true});
  lab(g,872,308,'(A_c/2) m(t) sin φ',{a:'start',fs:25,up:true});ARR(g,760,60,760,148);ARR(g,760,300,760,212);B(690,148,140,'× , avg');
  ARR(g,690,180,590,180);lab(g,640,168,'e(t)',{fs:26,c:CL.err});B(440,148,150,'VCO');WIRE(g,'M440 180H260');ARR(g,260,180,260,82,{c:CL.mid});
  B(190,212,140,'−90°');ARR(g,260,180,260,212,{c:CL.mid});ARR(g,260,276,260,278,{c:CL.mid});
  lab(g,276,120,'cos(2πf_ct + φ)',{a:'start',fs:23,c:CL.mid});lab(g,344,252,'sin(2πf_ct + φ)',{a:'start',fs:23,c:CL.mid})};
/* two triangles: M(f) with peaks at +-W/2, and the LSB or USB spectrum (abstract axis, W = 2, f_c = 5) */
const tri2_x=f=>{const x=Math.abs(f);return x>=2?0:x<=1?x:2-x};
FIG.triM=s=>{const a=AX(s,small({xr:[-3,3],yr:[0,1.5],xt:[[-2,'−W'],[0,'0'],[2,'W']],yt:[[1,'A']],xl:'f',yl:'M(f)'}));C(a,tri2_x,-3,3,{n:1200,sw:3})};
FIG.triL=s=>{const a=AX(s,small({xr:[-8,8],yr:[0,2.7],xt:[[-5,'−f_c'],[-3,'−f_c+W'],[0,'0'],[3,'f_c−W'],[5,'f_c']],yt:[[1,'A_cA/2'],[2,'A_cA']],l:130,xl:'f',yl:'S_{LSB}(f)'}));
  const L=f=>Math.abs(f)<=5&&Math.abs(f)>=3?2*tri2_x(5-Math.abs(f)):0;AR(a,L,-5,-3);AR(a,L,3,5);C(a,L,-8,8,{n:3000,sw:3});
  C(a,f=>tri2_x(Math.abs(f)-5),-8,8,{n:3000,sw:1.6,dash:'8 6',c:CL.mute});NOTE(a,0,2.3,'dashed: (A_c/2) M(f ∓ f_c)',{c:CL.mute,fs:21,up:true})};
/* sinc^2 message, M(f) a triangle of height 200 on |f| < 200, f_c = 800 Hz */
FIG.ssbTri=s=>{const W=+s.getAttribute('width')/2,H=+s.getAttribute('height')/2,T=(f,c,w)=>Math.abs(f-c)<w?200*(1-Math.abs(f-c)/w):0;
  const a=AX(sub_x(s,0,0,W,H),small({l:110,xr:[-30,30],yr:[0,44000],xt:tks(-30,30,10),yt:[[0,'0'],[20000,'2·10^4'],[40000,'4·10^4']],xl:'t  (ms)',yl:'m(t)'}));
  C(a,t=>{const x=t/1000;return Math.abs(x)<1e-9?40000:(Math.sin(200*Math.PI*x)/(Math.PI*x))**2},-30,30,{n:1500});
  [[W,0,'M(f)',f=>T(f,0,200)],[0,H,'S_{LSB}(f),  f_c = 800 Hz',f=>{const x=Math.abs(f);return x<=800?T(x,800,200):0}],[W,H,'S_{USB}(f)',f=>{const x=Math.abs(f);return x>=800?T(x,800,200):0}]].forEach(([x,y,l,f])=>{
    const b=AX(sub_x(s,x,y,W,H),small({l:110,xr:[-1200,1200],yr:[0,230],xt:[-800,-200,0,200,800],yt:[0,100,200],xl:'f  (Hz)',yl:l}));C(b,f,-1200,1200,{n:2400,sw:2.8})})};
FIG.lsbBpf=s=>{const W=+s.getAttribute('width')/2,H=+s.getAttribute('height')/3,D=f=>0.5*(Mshape(f-5,2)+Mshape(f+5,2));
  [0,1].forEach(i=>{const pass=f=>{const x=Math.abs(f);return (i?x>5&&x<7:x>3&&x<5)?1:0},n=i?'USB':'LSB';
    [['DSB-SC spectrum / A_c',D,0.8],['filter for the '+n,pass,1.3],[n+' spectrum / A_c',f=>D(f)*pass(f),0.8]].forEach(([l,f,top],j)=>{
      const a=AX(sub_x(s,i*W,j*H,W,H),small({xr:[-9,9],yr:[0,top],xt:[[-5,'−f_c'],[0,'0'],[5,'f_c']],yt:j===1?[1]:[0.5],xl:j===2?'f':'',yl:l,b:j===2?66:36}));C(a,f,-9,9,{n:3000,c:j===1?CL.h:CL.in})})})};
FIG.ssbEx=s=>{const a=AX(s,small({xr:[-602,602],yr:[0,370],xt:[[-598,''],[0,'0'],[598,'']],yt:[100,300],grid:false,xl:'f  (kHz),  axis broken',yl:'|S_{LSB}(f)|'}));
  const b=a;[[-420,300,'−598'],[-250,100,'−598.5'],[250,100,'598.5'],[420,300,'598']].forEach(([x,w,t])=>{IMP(b,x,w);NOTE(b,x,w+22,String(w),{c:CL.in});NOTE(b,x,-32,t,{fs:19,up:true})})};
/* VSB filters for the two choices of sideband */
FIG.vsbPair=s=>{const H=+s.getAttribute('height')/2,W=+s.getAttribute('width'),ramp=(x,c)=>Math.max(0,Math.min(1,0.5+0.5*(x-c)));
  [['H(f):  upper sideband and a vestige of the lower',x=>ramp(x,6)*(x<10?1:Math.max(0,1-(x-10)))],['H(f):  lower sideband and a vestige of the upper',x=>(1-ramp(x,6))*(x>2?1:Math.max(0,x-1))]].forEach(([l,f],i)=>{
    const a=AX(sub_x(s,0,i*H,W,H),small({xr:[-12,12],yr:[0,1.35],xt:[[-6,'−f_c'],[0,'0'],[6,'f_c']],yt:[0.5,1],xl:i?'f':'',yl:l,b:i?66:36}));C(a,x=>f(Math.abs(x)),-12,12,{n:2400,c:CL.h,sw:3});VL(a,6);VL(a,-6)})};
/* VSB example: lines at offsets 0, 1, 2, 10 Hz from the carrier (offsets drawn evenly spaced) */
FIG.vsbEx=s=>{const H=+s.getAttribute('height')/2,W=+s.getAttribute('width'),X=[-3,-2,-1,0,1,2,3],L=['f_c−10','f_c−2','f_c−1','f_c','f_c+1','f_c+2','f_c+10'],w=[2.5,2,1,5,1,2,2.5];
  [['the filter that was asked: full gain from f_c−1 up',[[-4,0],[-2,0],[-1,1],[3.6,1]]],['a filter that also meets the VSB condition',[[-4,0],[-2,0],[-1,0.5],[1,0.5],[2,1],[3.6,1]]]].forEach(([l,H2],i)=>{
    const a=AX(sub_x(s,0,i*H,W,H),small({xr:[-4,4],yr:[0,7.2],xt:X.map((x,k)=>[x,L[k]]),yt:[0,5],grid:false,yl:l,b:56}));
    X.forEach((x,k)=>{IMP(a,x,w[k],{c:x<-1?CL.mute:CL.in});NOTE(a,x,w[k]+0.35,String(w[k]),{fs:20,c:CL.in})});PL(a,H2.map(([x,g])=>[x,g*6]),{c:CL.h,sw:4})})};

/* ---------- draw every figure in the deck ---------- */
document.querySelectorAll('svg[data-fig]').forEach(s=>{const f=FIG[s.dataset.fig];
  if(f)f(s);else{mk('rect',{x:0,y:0,width:s.getAttribute('width'),height:s.getAttribute('height'),fill:'#f99'},s)}});
