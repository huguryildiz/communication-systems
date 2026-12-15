/* Chapter 3 figures. Each svg[data-fig] in the deck is drawn by FIG[name].
   Data follow the course figures: the message msg(t) and its integral, the Bessel lines, the worked examples. */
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
  const H=Math.min(16,Math.abs(y0-y1)),hw=9*H/16;   // the head never reaches below the axis
  mk('line',{x1:X,x2:X,y1:y0,y2:y1+s*Math.max(0,H-2),stroke:c,'stroke-width':o.sw||3.5},g);
  mk('path',{d:`M${X-hw} ${y1+s*H}L${X} ${y1}L${X+hw} ${y1+s*H}Z`,fill:c},g);return g}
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

/* ---------- chapter data and shared shapes ---------- */
/* the illustration message (t in ms) and its running integral, as in the course figures */
const msg=t=>0.62*Math.sin(TAU*0.5*t)+0.32*Math.sin(TAU*1.3*t+0.8);
function integral(f,T,N){N=N||4000;const g=new Float64Array(N+1),h=T/N;
  for(let i=1;i<=N;i++)g[i]=g[i-1]+h*f((i-0.5)*h);
  return t=>{const u=Math.max(0,Math.min(N,t/h)),k=Math.min(N-1,Math.floor(u));return g[k]+(u-k)*(g[k+1]-g[k])}}
const MSG_INT=integral(msg,4);
/* a square wave of period 2 ms and its integral, a triangle between 0 and 1 */
const sq=t=>((t%2)+2)%2<1?1:-1;
const tri=t=>{const u=((t%2)+2)%2;return u<1?u:2-u};
/* the Bessel function J_n(x) = (1/pi) int_0^pi cos(n tau - x sin tau) d tau, by Simpson's rule */
function besselJ(n,x){const K=400,h=Math.PI/K;let s=0;
  for(let k=0;k<=K;k++){const t=k*h,w=k===0||k===K?1:k%2?4:2;s+=w*Math.cos(n*t-x*Math.sin(t))}
  return s*h/3/Math.PI}
/* one tuned circuit, frequency in units of its half-bandwidth */
const LOR=(f,f0)=>1/Math.sqrt(1+(f-f0)**2);
/* panels stacked top to bottom inside one figure: returns one nested svg per height */
function STK(s,hs){const W=s.getAttribute('width');let y=0;
  return hs.map(h=>{const g=mk('svg',{x:0,y,width:W,height:h,overflow:'visible'},s);y+=h;return g})}
/* panels side by side inside one figure: returns one nested svg per width */
function ROW(s,ws){const H=s.getAttribute('height');let x=0;
  return ws.map(w=>{const g=mk('svg',{x,y:0,width:w,height:H,overflow:'visible'},s);x+=w;return g})}
/* a stem (discrete value) with a dot */
function STEM(ax,x,v,o){o=o||{};const c=o.c||CL.in;
  mk('line',{x1:ax.X(x),x2:ax.X(x),y1:ax.Y(0),y2:ax.Y(v),stroke:c,'stroke-width':o.sw||3},ax.g);
  mk('circle',{cx:ax.X(x),cy:ax.Y(v),r:o.r||6,fill:c},ax.g)}
/* a time panel of a stack: ticks every 1 ms, x name only on the last panel */
const tp=(last,o)=>Object.assign({xr:[0,4],xt:last?tks(0,4,1):tks(0,4,1).map(v=>[v,'']),xl:last?'t  (ms)':undefined,t:40,b:last?72:20,l:110},o||{});

/* ===================== opening ===================== */
FIG.open=s=>{const H=+s.getAttribute('height'),[p1,p2,p3]=STK(s,[H*0.3,H*0.3,H*0.4]);
  const a=AX(p1,tp(0,{yr:[-1.2,1.2],yt:[-1,0,1],yl:'m(t)'}));C(a,msg,0,4,{sw:3});
  const b=AX(p2,tp(0,{yr:[-1.5,1.5],yt:[-1,0,1],yl:'s(t)'}));C(b,t=>Math.cos(TAU*(4*t+2.2*MSG_INT(t))),0,4,{n:2400,sw:2});
  const c=AX(p3,tp(1,{yr:[0,7],yt:[0,2,4,6],yl:'f_i(t)  (kHz)'}));HL(c,4);C(c,t=>4+2.2*msg(t),0,4,{c:CL.mid,sw:3})};

/* ===================== 3.1 representation of FM and PM ===================== */
FIG.angle=s=>{const H=+s.getAttribute('height'),[p1,p2,p3]=STK(s,[H*0.3,H*0.3,H*0.4]);
  const a=AX(p1,tp(0,{yr:[-1.4,1.4],yt:[-1,0,1],yl:'s(t)'}));C(a,t=>Math.cos(TAU*(4*t+2.2*MSG_INT(t))),0,4,{n:2400,sw:2});
  const b=AX(p2,tp(0,{yr:[-0.5,6.5],yt:[0,2,4,6],yl:'φ(t)  (rad)'}));C(b,t=>TAU*2.2*MSG_INT(t),0,4,{c:CL.mid,sw:3});
  const c=AX(p3,tp(1,{yr:[0,7],yt:[0,2,4,6],yl:'f_i(t)  (kHz)'}));HL(c,4);NOTE(c,3.75,4.45,'f_c',{c:CL.mute,fs:22});C(c,t=>4+2.2*msg(t),0,4,{c:CL.mid,sw:3})};
FIG.pmfm=s=>{const H=+s.getAttribute('height'),[p1,p2,p3]=STK(s,[H*0.3,H*0.3,H*0.4]);
  const a=AX(p1,tp(0,{yr:[-1.2,1.2],yt:[-1,0,1],yl:'m(t)'}));C(a,msg,0,4,{sw:3});
  const w=(p,last,yl,f)=>{const x=AX(p,tp(last,{yr:[-1.45,1.45],yt:[-1,0,1],yl}));C(x,t=>Math.cos(TAU*4*t),0,4,{c:CL.mid,n:1600,sw:1.4,dash:'6 5',op:0.7});C(x,f,0,4,{n:2400,sw:2.2})};
  w(p2,0,'s_{PM}(t)',t=>Math.cos(TAU*4*t+2.5*msg(t)));w(p3,1,'s_{FM}(t)',t=>Math.cos(TAU*(4*t+2.2*MSG_INT(t))))};
FIG.link=s=>{const H=+s.getAttribute('height'),[p1,p2,p3]=STK(s,[H*0.3,H*0.3,H*0.4]);
  const a=AX(p1,tp(0,{yr:[-1.45,1.45],yt:[-1,0,1],yl:'m(t)'}));C(a,sq,0,4,{n:1600,sw:3});C(a,t=>2*tri(t)-1,0,4,{c:CL.mid,dash:'8 6',sw:2.2});NOTE(a,0.62,-0.8,'∫m',{c:CL.mid,fs:22});
  const b=AX(p2,tp(0,{yr:[-1.45,1.45],yt:[-1,0,1],yl:'s_{PM}(t)'}));C(b,t=>Math.cos(TAU*4*t+Math.PI/2*sq(t)),0,4,{n:2400,sw:2.2});
  const c=AX(p3,tp(1,{yr:[-1.45,1.45],yt:[-1,0,1],yl:'s_{FM}(t)'}));C(c,t=>Math.cos(TAU*4*t+Math.PI*(2*tri(t)-1)),0,4,{n:2400,sw:2.2})};
FIG.dev=s=>{const a=AX(s,{xr:[0,3],yr:[88,112],xt:tks(0,3,1),yt:[92,96,100,104,108],xl:'t  (ms)',yl:'f_i(t)  (kHz)',l:100});
  HL(a,100);HL(a,104,{c:CL.h});HL(a,96,{c:CL.h});C(a,t=>100+4*Math.cos(TAU*t),0,3,{c:CL.mid,sw:3.2});
  NOTE(a,2.55,105.6,'f_c + Δf_{max}',{c:CL.h,fs:22});NOTE(a,2.55,93.1,'f_c − Δf_{max}',{c:CL.h,fs:22});NOTE(a,0.12,100.7,'f_c',{c:CL.mute,fs:22,a:'start'})};
FIG.tone=s=>{const H=+s.getAttribute('height'),[p1,p2]=STK(s,[H*0.42,H*0.58]);
  const o=last=>({xr:[0,2],xt:last?tks(0,2,0.5):tks(0,2,0.5).map(v=>[v,'']),xl:last?'t  (ms)':undefined,t:40,b:last?72:20,l:110});
  const a=AX(p1,Object.assign(o(0),{yr:[-1.4,1.4],yt:[-1,0,1],yl:'m(t)  (V)'}));C(a,t=>Math.cos(TAU*t),0,2,{sw:3});
  const b=AX(p2,Object.assign(o(1),{yr:[-2.9,2.9],yt:[-2,0,2],yl:'φ(t)  (rad)'}));C(b,t=>2*Math.cos(TAU*t),0,2,{c:CL.mid,sw:3});C(b,t=>2*Math.sin(TAU*t),0,2,{c:CL.mid,sw:3,dash:'10 7'});
  NOTE(b,0.12,2.35,'φ_{PM}',{c:CL.mid,fs:22,a:'start'});NOTE(b,0.32,2.35,'φ_{FM}  (dashed)',{c:CL.mid,fs:22,a:'start'})};
FIG.tone2=s=>{const a=AX(s,{xr:[0,2],yr:[-4.6,4.6],xt:tks(0,2,0.5),yt:[-4,-2,0,2,4],xl:'t  (ms)',yl:'φ(t)  (rad)',l:100});
  C(a,t=>2*Math.cos(TAU*2*t),0,2,{c:CL.mid,sw:3});C(a,t=>Math.sin(TAU*2*t),0,2,{c:CL.mid,sw:3,dash:'10 7'});
  NOTE(a,0.05,3.2,'φ_{PM}: peak 2 rad',{c:CL.mid,fs:22,a:'start'});NOTE(a,0.05,-3.6,'φ_{FM}  (dashed): peak 1 rad',{c:CL.mid,fs:22,a:'start'})};
/* Example 3.1: m(t) = cos(6000 pi t) + 4 sin(3000 pi t), t in ms */
const exM=t=>Math.cos(TAU*3*t)+4*Math.sin(TAU*1.5*t);
FIG.exFmA=s=>{const a=AX(s,{xr:[0,4/3],yr:[-6,4.6],xt:[0,0.5,1],yt:[-4,-2,0,2,4],xl:'t  (ms)',yl:'m(t)  (V)',l:90});
  HL(a,-5,{c:CL.err});HL(a,3);C(a,exM,0,4/3,{sw:3});DOT(a,0.5,-5,{c:CL.err});DOT(a,1/6,3);
  NOTE(a,0.57,-5.6,'−5',{c:CL.err,fs:22,a:'start'});NOTE(a,0.24,3.5,'3',{c:CL.in,fs:22,a:'start'})};
FIG.exFmB=s=>{const a=AX(s,{xr:[-1.25,1.25],yr:[-6,4.6],xt:[-1,-0.5,0,0.5,1],yt:[-4,-2,0,2,4],xl:'s',yl:'g(s)',l:90});
  VL(a,-1);VL(a,1);C(a,x=>Math.abs(x)<=1?1+4*x-2*x*x:NaN,-1.25,1.25,{sw:3});C(a,x=>Math.abs(x)>1?1+4*x-2*x*x:NaN,-1.25,1.25,{c:CL.mute,sw:1.6,dash:'5 5'});
  DOT(a,-1,-5,{c:CL.err});DOT(a,1,3);NOTE(a,-0.9,-5.5,'g(−1) = −5',{c:CL.err,fs:22,a:'start'});NOTE(a,0.92,3.6,'g(1) = 3',{fs:22,a:'end'})};
FIG.exFmC=s=>{const a=AX(s,{xr:[0,4/3],yr:[-7.8,8.4],xt:[0,0.5,1],yt:[-6,-3,0,3,6],xl:'t  (ms)',yl:'f_i − f_c  (kHz)',l:90});
  HL(a,6,{c:CL.h});HL(a,-6,{c:CL.h});C(a,t=>1.2*exM(t),0,4/3,{c:CL.mid,sw:3});
  NOTE(a,1.3,6.7,'+Δf_{max}',{c:CL.h,fs:22,a:'end'});NOTE(a,1.3,-7.3,'−Δf_{max}',{c:CL.h,fs:22,a:'end'})};
/* phasors against the carrier at 2 pi f_m t = 50 degrees: AM (f = 0), narrowband angle (f = 1) */
function ARROW(ax,x1,y1,x2,y2,c,w){const X1=ax.X(x1),Y1=ax.Y(y1),X2=ax.X(x2),Y2=ax.Y(y2),L=Math.hypot(X2-X1,Y2-Y1);if(L<1)return;
  const ux=(X2-X1)/L,uy=(Y2-Y1)/L,hl=16,hw=7;
  mk('line',{x1:X1,y1:Y1,x2:X2-hl*0.8*ux,y2:Y2-hl*0.8*uy,stroke:c,'stroke-width':w||3,'stroke-linecap':'round'},ax.g);
  mk('path',{d:`M${X2},${Y2}L${X2-hl*ux-hw*uy},${Y2-hl*uy+hw*ux}L${X2-hl*ux+hw*uy},${Y2-hl*uy-hw*ux}Z`,fill:c},ax.g)}
function phasor(s,f){const th=50*Math.PI/180,b=0.42,a=AX(s,{xr:[-0.1,1.5],yr:[-0.62,0.62],xt:[[0,'0'],[1,'1']],yt:[-0.5,0,0.5],xl:'in phase',yl:'quadrature',grid:false,l:96});
  if(f===1){C(a,x=>Math.abs(x)<=1?Math.sqrt(1-x*x):NaN,-0.15,1.45,{c:CL.mute,sw:1.5,dash:'4 5'});C(a,x=>Math.abs(x)<=1?-Math.sqrt(1-x*x):NaN,-0.15,1.45,{c:CL.mute,sw:1.5,dash:'4 5'})}
  const s1=[b/2*Math.cos(th),b/2*Math.sin(th)],s2=f===0?[b/2*Math.cos(th),-b/2*Math.sin(th)]:[-b/2*Math.cos(th),b/2*Math.sin(th)];
  ARROW(a,0,0,1+s1[0]+s2[0],s1[1]+s2[1],CL.in,6);ARROW(a,0,0,1,0,CL.mid,2.6);   // the sum first, wide, so the carrier stays visible on top
  ARROW(a,1,0,1+s1[0],s1[1],CL.in,2.4);ARROW(a,1+s1[0],s1[1],1+s1[0]+s2[0],s1[1]+s2[1],CL.in,2.4);
  NOTE(a,0.45,-0.12,'carrier',{c:CL.mid,fs:22})}
FIG.phAM=s=>phasor(s,0);FIG.phNB=s=>phasor(s,1);
FIG.exNbA=s=>{const a=AX(s,{xr:[0,4/3],yr:[-0.36,0.36],xt:[0,0.5,1],yt:[-0.25,0,0.25],xl:'t  (ms)',yl:'φ(t)  (rad)',l:100});
  HL(a,0.25);HL(a,-0.25);C(a,t=>0.25*Math.sin(TAU*1.5*t),0,4/3,{c:CL.mid,sw:3})};
FIG.exNbB=s=>{const a=AX(s,{xr:[497,503],yr:[-6,24],xt:[498.5,500,501.5],yt:[0,20],xl:'f  (kHz)',yl:'cosine amplitude',l:90});
  IMP(a,500,20,{c:CL.mid});IMP(a,501.5,2.5);IMP(a,498.5,-2.5);NOTE(a,501.7,4.2,'2.5',{fs:21,a:'start'});NOTE(a,498.3,-5,'−2.5',{fs:21,a:'end'})};

/* ===================== 3.2 angle modulation by a tone ===================== */
FIG.expSer=s=>{const a=AX(s,{xr:[-6.5,6.5],yr:[-0.75,0.75],xt:tks(-6,6,2),yt:[-0.5,-0.25,0,0.25,0.5],xl:'n',yl:'c_n = J_n(2)',l:100});
  for(let n=-6;n<=6;n++)STEM(a,n,besselJ(n,2),{c:CL.mid})};
/* a two-sided line spectrum about -f_c and +f_c on a broken axis; weights A J_n(beta)/2 (or |.|/2 when mag) */
function twoSided(s,o){const W=+s.getAttribute('width'),[L,R]=ROW(s,[W*0.52,W*0.48]),fc=o.fc,fm=o.fm,R0=o.half,yr=o.yr;
  const tk=o.tk;const ax1=AX(L,{xr:[-fc-R0,-fc+R0],yr,xt:tk.map(v=>[-fc+v,neg(-fc+v)]),yt:o.yt,xl:'f  (kHz)',yl:o.yl,l:o.l||110,r:10});
  const ax2=AX(R,{xr:[fc-R0,fc+R0],yr,xt:tk.map(v=>fc+v),yt:o.yt.map(v=>[v,'']),xl:'f  (kHz)',l:10,r:o.r||30});
  for(let n=-30;n<=30;n++){let w=o.A*besselJ(n,o.b)/2;if(o.mag)w=Math.abs(w);if(Math.abs(w)<o.A*0.003)continue;
    const c=n?CL.in:CL.mid;if(Math.abs(n*fm)<=R0){IMP(ax2,fc+n*fm,w,{c});IMP(ax1,-fc-n*fm,w,{c})}}
  return [ax1,ax2]}
FIG.lines2=s=>twoSided(s,{fc:100,fm:5,b:2,A:1,half:30,yr:[-0.32,0.42],tk:[-25,0,25],yt:[-0.25,0,0.25],yl:'S(f)'});
FIG.bessel=s=>{const a=AX(s,{xr:[0,10],yr:[-0.45,1.08],xt:tks(0,10,2),yt:[-0.4,0,0.5,1],xl:'β',yl:'J_n(β)',l:90});
  const dash=[null,'10 6','3 5','14 5 3 5','7 4'];for(let n=0;n<=4;n++)C(a,x=>besselJ(n,x),0,10,{c:CL.mid,sw:n?2.4:3.2,dash:dash[n],n:500});
  [[1.0,0.9,'J_0'],[1.75,0.64,'J_1'],[3.25,0.54,'J_2'],[4.45,0.49,'J_3'],[5.7,0.45,'J_4']].forEach(([x,y,t])=>NOTE(a,x,y,t,{c:CL.mid,fs:22,a:'start'}));
  [2.405,5.520].forEach(z=>DOT(a,z,0,{c:CL.err}));NOTE(a,2.5,-0.16,'2.405',{c:CL.err,fs:21,a:'start'});NOTE(a,5.45,-0.16,'5.520',{c:CL.err,fs:21,a:'end'})};
FIG.power=s=>{const a=AX(s,{xr:[0,8],yr:[0,1.14],xt:tks(0,8,1),yt:[0,0.25,0.5,0.75,1],xl:'β',yl:'share of P_u',l:100});
  C(a,x=>besselJ(0,x)**2,0,8,{c:CL.mid,sw:3.2,n:500});C(a,x=>1-besselJ(0,x)**2,0,8,{sw:3.2,n:500});
  NOTE(a,2.75,0.3,'J_0^2(β): carrier',{c:CL.mid,fs:22,a:'start'});NOTE(a,1.15,1.05,'1 − J_0^2(β): sidebands',{c:CL.in,fs:22,a:'start'});
  [2.405,5.520].forEach(z=>DOT(a,z,0,{c:CL.err}))};
function carsonStems(s,b){const a=AX(s,{xr:[-12.5,12.5],yr:[0,1.12],xt:tks(-12,12,4),yt:[0,0.25,0.5],xl:'n',yl:'|J_n(β)|',l:96});
  const K=Math.floor(b+1);let inside=0;for(let n=-12;n<=12;n++){const j=besselJ(n,b);if(Math.abs(n)<=K)inside+=j*j;STEM(a,n,Math.abs(j),{c:Math.abs(n)<=K?CL.in:CL.mute,r:5})}
  SPAN(a,-(b+1),b+1,0.84,'Carson band: '+(100*inside).toFixed(1)+' % of the power',{fs:22})}
FIG.carson3=s=>carsonStems(s,3);
/* Example 3.3: 50 J_n(1.5) at f_c + 5n kHz */
const EXB=n=>50*besselJ(n,1.5);
FIG.exBesA=s=>{const a=AX(s,{xr:[-20,20],yr:[-36,36],xt:tks(-15,15,5),yt:[-27.9,27.9].map(v=>[v,neg(+v.toFixed(1))]),xl:'f − f_c  (kHz)',yl:'line amplitude  (V)',l:110});
  for(let n=-3;n<=3;n++)IMP(a,5*n,EXB(n),{c:n?CL.in:CL.mid});NOTE(a,0.6,27,'25.59',{c:CL.mid,fs:21,a:'start'});};
FIG.exBesB=s=>{const a=AX(s,{xr:[-20,20],yr:[0,460],xt:tks(-15,15,5),yt:[0,62.5,200,400].map(v=>[v,String(v)]),xl:'f − f_c  (kHz)',yl:'P_n  (W)',l:100});
  HL(a,62.5,{c:CL.h});for(let n=-3;n<=3;n++){const p=EXB(n)**2/2;STEM(a,5*n,p,{c:p>=62.5?CL.in:CL.mute})}NOTE(a,19,80,'5 % of P_c',{c:CL.h,fs:22,a:'end'})};
FIG.exBesC=s=>{const a=AX(s,{xr:[-20,20],yr:[-36,42],xt:[-12.5,-5,0,5,12.5].map(v=>[v,neg(v)]),yt:[0],xl:'f − f_c  (kHz)',yl:'line amplitude  (V)',l:96});
  for(let n=-2;n<=2;n++)IMP(a,5*n,EXB(n),{c:n?CL.in:CL.mid});SPAN(a,-12.5,12.5,34,'B_c = 25 kHz',{fs:22})};
function fmpm(s,f){const [b,fm]=[[4,1],[2,2],[4,2]][f],a=AX(s,{xr:[-16,16],yr:[0,0.74],xt:tks(-16,16,8),yt:[0,0.25,0.5],xl:'f − f_c  (kHz)',yl:'|J_n(β)|',l:96,tfs:21});
  for(let n=-15;n<=15;n++)if(Math.abs(n*fm)<=16)STEM(a,n*fm,Math.abs(besselJ(n,b)),{r:5,sw:2.6});const B=(b+1)*fm;SPAN(a,-B,B,0.64,'B_c = '+(2*B)+' kHz',{fs:22})}
FIG.fmpm0=s=>fmpm(s,0);FIG.fmpm1=s=>fmpm(s,1);FIG.fmpm2=s=>fmpm(s,2);
/* PM by a tone: same magnitudes as FM, line phases n pi/2 */
FIG.pmPh=s=>{const a=AX(s,{xr:[-4.6,4.6],yr:[-200,200],xt:tks(-4,4,1),yt:[-180,-90,0,90,180],xl:'n',yl:'phase added  (deg)',l:110});
  for(let n=-4;n<=4;n++){let d=((n*90)%360+540)%360-180;if(n%4===2||n%4===-2)d=180;STEM(a,n,d===0?0.001:d,{c:CL.mid})}};

/* ===================== 3.3 arbitrary message ===================== */
FIG.twoTone=s=>{const J4=[],J1=[];for(let n=-24;n<=24;n++){J4[n+24]=besselJ(n,4);J1[n+24]=besselJ(n,1)}
  const amp={};for(let m=-24;m<=24;m++)for(let n=-8;n<=8;n++){const k=m+3*n;amp[k]=(amp[k]||0)+J4[m+24]*J1[n+24]}
  const a=AX(s,{xr:[-17,17],yr:[0,0.82],xt:tks(-15,15,5),yt:[0,0.25,0.5],xl:'f − f_c  (kHz)',yl:'line height',l:96});let inside=0;
  for(let k=-16;k<=16;k++){const v=Math.abs(amp[k]||0);if(Math.abs(k)<=10)inside+=v*v;if(v>0.003)IMP(a,k,v,{c:Math.abs(k)<=10?CL.in:CL.mute,sw:3})}
  SPAN(a,-10,10,0.68,'B_c = 20 kHz: '+(100*inside).toFixed(1)+' % of the power',{fs:22})};
FIG.wide=s=>{const a=AX(s,{xr:[0,6.2],yr:[0,15],xt:tks(0,6,1),yt:[0,2,4,6,8,10,12,14],xl:'β',yl:'B_c / W',l:90});
  HL(a,2);NOTE(a,4.2,2.6,'DSB or AM: 2W',{c:CL.mute,fs:22,a:'start'});C(a,b=>2*(b+1),0,6.2,{sw:3.2});C(a,b=>2*b,0,6.2,{sw:2,dash:'6 6'});
  DOT(a,2.5/3,2*(2.5/3+1),{c:CL.mid});NOTE(a,0.2,5.4,'two-way radio',{c:CL.mid,fs:22,a:'start'});DOT(a,5,12,{c:CL.mid});NOTE(a,4.8,12.8,'FM broadcast',{c:CL.mid,fs:22,a:'end'});
  NOTE(a,5.35,9.4,'2β',{c:CL.in,fs:22,a:'start'})};
FIG.exDcA=s=>{const a=AX(s,{xr:[0,1],yr:[-0.8,7.4],xt:tks(0,1,0.25),yt:[0,3,6],xl:'t  (ms)',yl:'m(t)  (V)',l:90});
  HL(a,3,{c:CL.mid});C(a,t=>6*Math.cos(TAU*t)**2,0,1,{sw:3});NOTE(a,0.17,3.4,'mean 3 V',{c:CL.mid,fs:22,a:'start'})};
FIG.exDcB=s=>{const a=AX(s,{xr:[-11,13],yr:[0,86],xt:[-8,-2,0,3,8].map(v=>[v,neg(v)]),yt:[0],xl:'f − f_c  (kHz)',yl:'|line amplitude|  (V)',l:96});
  for(let n=-5;n<=5;n++){const v=Math.abs(100*besselJ(n,1.5));if(v>0.5)IMP(a,3+2*n,v,{sw:3})}
  SPAN(a,-8,8,74,'rule: f_c ± 8 kHz',{fs:22});SPAN(a,-2,8,62,'',{c:CL.mid});NOTE(a,-2.5,58,'tone FM about f_c + 3',{c:CL.mid,fs:21,a:'end'})};
FIG.sqA=s=>{const H=+s.getAttribute('height'),[p1,p2]=STK(s,[H*0.42,H*0.58]);
  const sq1=t=>(((t%1)+1)%1)<0.5?1:-1,tri1=t=>{const u=((t%1)+1)%1;return u<0.5?4*u-1:3-4*u};
  const o=last=>({xr:[0,2],xt:last?tks(0,2,0.5):tks(0,2,0.5).map(v=>[v,'']),xl:last?'t  (ms)':undefined,t:40,b:last?72:20,l:110});
  const a=AX(p1,Object.assign(o(0),{yr:[-1.45,1.45],yt:[-1,0,1],yl:'m(t)  (V)'}));C(a,sq1,0,2,{n:1600,sw:3});
  const b=AX(p2,Object.assign(o(1),{yr:[-8.4,8.4],yt:[[-TAU,'−2π'],[0,'0'],[TAU,'2π']],yl:'φ(t)  (rad)'}));HL(b,TAU);HL(b,-TAU);C(b,t=>TAU*tri1(t),0,2,{c:CL.mid,sw:3})};
FIG.sqEnv=s=>{const a=AX(s,{xr:[0,1],yr:[-1.5,1.5],xt:tks(0,1,0.25),yt:[-1,0,1],xl:'t  (ms)',yl:'e^{jφ(t)}',l:90});
  C(a,t=>Math.cos(TAU*4*t),0,1,{sw:3});C(a,t=>(t<0.5?1:-1)*Math.sin(TAU*4*t),0,1,{c:CL.mid,sw:2.6,dash:'9 6'});
  NOTE(a,0.02,1.28,'Re',{fs:22,a:'start',c:CL.in});NOTE(a,0.12,1.28,'Im  (dashed)',{fs:22,a:'start',c:CL.mid})};
FIG.sqB=s=>{const N=4000,tri1=u=>u<0.5?4*u-1:3-4*u,pw={};
  for(let n=-10;n<=10;n++){let re=0,im=0;for(let k=0;k<N;k++){const u=(k+0.5)/N,g=TAU*tri1(u)-TAU*n*u;re+=Math.cos(g);im+=Math.sin(g)}pw[n]=(re*re+im*im)/(N*N)}
  const a=AX(s,{xr:[-10.5,10.5],yr:[0,0.34],xt:tks(-10,10,2),yt:[0,0.1,0.2,0.25,0.3].map(v=>[v,String(v)]),xl:'f − f_c  (kHz)',yl:'|c_n|^2',l:96});
  for(let n=-10;n<=10;n++)STEM(a,n,pw[n],{c:Math.abs(n)<=7?CL.in:CL.mute,r:5});SPAN(a,-7,7,0.3,'B_c ≈ 14 kHz',{fs:22})};

/* ===================== 3.4 modulators and demodulators ===================== */
const VCO={fc:10e3,C0:100,k0:0.5};
const vcoExact=m=>VCO.fc*(1/Math.sqrt(1+VCO.k0*m/VCO.C0)-1),vcoLin=m=>-VCO.fc*VCO.k0*m/(2*VCO.C0);
FIG.vco=s=>{const a=AX(s,{xr:[-40,40],yr:[-1300,1450],xt:tks(-40,40,20),yt:[-1000,-500,0,500,1000],xl:'m  (V)',yl:'f_i − f_c  (kHz)',l:110});
  RECT(a,-2,-1300,2,1450,{fill:CL.fmid,c:'none',dash:false});C(a,vcoLin,-40,40,{c:CL.mute,sw:2.4,dash:'9 6'});C(a,vcoExact,-40,40,{c:CL.mid,sw:3.2});
  NOTE(a,6,1250,'exact  (solid)',{c:CL.mid,fs:22,a:'start'});NOTE(a,6,1020,'straight line  (dashed)',{c:CL.mute,fs:22,a:'start'});NOTE(a,4,-1120,'|m| ≤ 2 V',{c:CL.mid,fs:22,a:'start'})};
FIG.indirect=s=>{const H=+s.getAttribute('height'),[p1,p2]=STK(s,[H*0.42,H*0.58]),g=G(p1);
  lab(g,6,88,'m(t)',{a:'start',c:CL.in,fs:26});ARR(g,62,80,96,80,{c:CL.in});BOX(g,96,48,170,64,'~NB angle',{fs:24});
  ARR(g,266,80,330,80,{c:CL.mid});lab(g,298,66,'u_n',{c:CL.mid,fs:22});BOX(g,330,48,92,64,'× n',{fs:26});
  ARR(g,422,80,486,80,{c:CL.mid});lab(g,454,66,'y',{c:CL.mid,fs:22});MUL(g,508,80,22);ARR(g,508,170,508,102,{c:CL.mid});lab(g,522,166,'2cos(2πf_{LO}t)',{a:'start',c:CL.mid,fs:21});
  ARR(g,530,80,580,80);BOX(g,580,48,96,64,'~BPF',{c:CL.h,fs:24});ARR(g,676,80,750,80,{c:CL.in});lab(g,712,66,'s(t)',{c:CL.in,fs:22});
  lab(g,181,140,'f_c,  Δf',{c:CL.mute,fs:21});lab(g,376,140,'nf_c,  nΔf',{c:CL.mute,fs:21});lab(g,628,140,'nf_c − f_{LO}',{c:CL.mute,fs:21});
  const a=AX(p2,{xr:[0,30],yr:[0,1.3],xt:[],yt:[],xl:'f',yl:'band',t:36,b:60});IMP(a,4,0.9,{c:CL.mid,sw:3});[-0.6,0.6].forEach(d=>IMP(a,4+d,0.2,{sw:3}));NOTE(a,4,1.1,'f_c',{c:CL.mute,fs:22});
  [[24,'nf_c'],[14,'nf_c − f_{LO}']].forEach(([c,l])=>{for(let k=-4;k<=4;k++)IMP(a,c+0.6*k,0.75*Math.abs(besselJ(k,2.4)),{sw:3});NOTE(a,c,1.1,l,{c:CL.mute,fs:22})})};
FIG.armA=s=>{const g=G(s);BOX(g,10,40,150,64,'~NB FM',{fs:24});ARR(g,160,72,250,72,{c:CL.mid});BOX(g,250,40,124,64,'× 3000',{fs:24});
  ARR(g,374,72,464,72,{c:CL.mid});MUL(g,488,72,24);ARR(g,488,190,488,96,{c:CL.mid});lab(g,500,188,'f_{LO} = 204 MHz',{a:'start',c:CL.mid,fs:22});
  ARR(g,512,72,560,72);BOX(g,560,40,100,64,'~BPF',{c:CL.h,fs:24});ARR(g,660,72,740,72,{c:CL.in});
  [[85,'100 kHz','Δf = 25 Hz'],[312,'300 MHz','Δf = 75 kHz'],[700,'96 MHz','Δf = 75 kHz']].forEach(([x,a,b])=>{lab(g,x,150,a,{fs:23});lab(g,x,180,b,{c:CL.mute,fs:22})})};
/* the index before and after the multiplier, side by side */
FIG.armB2=s=>{const W=+s.getAttribute('width'),[p1,p2]=ROW(s,[W/2,W/2]),L10=Math.log10,X0=L10(50),X1=L10(15000),xt=[[X0,'50'],[3,'1000'],[4,'10^4']];
  const a=AX(p1,{xr:[1.5,4.4],yr:[-3.2,0.1],xt,yt:[[-3,'0.001'],[-2,'0.01'],[-1,'0.1'],[L10(0.5),'0.5']],xl:'f_m  (Hz)',yl:'β_1',l:100,r:20});
  C(a,x=>x>=X0-1e-9&&x<=X1+1e-9?L10(25/Math.pow(10,x)):NaN,1.5,4.4,{c:CL.mid,sw:3});DOT(a,X0,L10(0.5),{c:CL.mid});NOTE(a,X0+0.9,L10(0.5)-0.15,'0.5 at 50 Hz',{c:CL.mid,fs:22,a:'start'});
  const b=AX(p2,{xr:[1.5,4.4],yr:[0.3,3.7],xt,yt:[[1,'10'],[2,'100'],[3,'1000']],xl:'f_m  (Hz)',yl:'β',l:100,r:20});
  C(b,x=>x>=X0-1e-9&&x<=X1+1e-9?L10(75000/Math.pow(10,x)):NaN,1.5,4.4,{sw:3});DOT(b,X0,L10(1500));DOT(b,X1,L10(5));NOTE(b,X0+0.15,L10(1500)+0.1,'1500',{fs:22,a:'start'});NOTE(b,X1-0.05,1.05,'5',{fs:22,a:'end'})};
FIG.armB=s=>{const H=+s.getAttribute('height'),[p1,p2]=STK(s,[H*0.47,H*0.53]),L10=Math.log10,X0=L10(50),X1=L10(15000);
  const xt=last=>[[X0,last?'50':''],[2,last?'100':''],[3,last?'1000':''],[4,last?'10^4':'']];
  const a=AX(p1,{xr:[1.5,4.4],yr:[-3.2,0.1],xt:xt(0),yt:[[-3,'0.001'],[-2,'0.01'],[-1,'0.1'],[L10(0.5),'0.5']],yl:'β_1',t:40,b:20,l:110});
  C(a,x=>x>=X0-1e-9&&x<=X1+1e-9?L10(25/Math.pow(10,x)):NaN,1.5,4.4,{c:CL.mid,sw:3});DOT(a,X0,L10(0.5),{c:CL.mid});NOTE(a,X0+0.12,L10(0.5)-0.45,'β_1 = 0.5 at 50 Hz',{c:CL.mid,fs:22,a:'start'});
  const b=AX(p2,{xr:[1.5,4.4],yr:[0.3,3.7],xt:xt(1),yt:[[1,'10'],[2,'100'],[3,'1000']],xl:'f_m  (Hz)',yl:'β',t:40,b:72,l:110});
  C(b,x=>x>=X0-1e-9&&x<=X1+1e-9?L10(75000/Math.pow(10,x)):NaN,1.5,4.4,{sw:3});DOT(b,X0,L10(1500));DOT(b,X1,L10(5));
  NOTE(b,X0+0.15,L10(1500)+0.1,'β = 1500',{fs:22,a:'start'});NOTE(b,X1,1.05,'β = 5',{fs:22})};
/* the lines of s and y side by side */
FIG.dblSY=s=>{const W=+s.getAttribute('width'),[L,R]=ROW(s,[W/2,W/2]);dblA(L,0,1);dblA(R,1,1)};
function dblA(s,f,nolab){const A=f?16:4,b=f?3:1.5,K=f?6:4,a=AX(s,{xr:[-33,33],yr:f?[-6.8,9.4]:[-3.2,3.6],xt:tks(-30,30,10),yt:[0],
    xl:f?'f − 3 MHz  (kHz)':'f − 1.5 MHz  (kHz)',yl:'line amplitude  (V)',l:96});
  for(let n=-K;n<=K;n++){const j=A*besselJ(n,b);if(Math.abs(j)>0.04){IMP(a,5*n,j,{c:n?CL.in:CL.mid,sw:3});if(!nolab&&n>=0&&Math.abs(j)>0.5)NOTE(a,5*n+0.8,j+(j>0?0.15:-0.9)*(f?2:1),Math.abs(j).toFixed(2),{fs:20,a:'start',c:n?CL.in:CL.mid})}}}
FIG.dblS=s=>dblA(s,0);FIG.dblY=s=>dblA(s,1);
FIG.dblB=s=>{const a=AX(s,{xr:[-33,33],yr:[0,10.4],xt:tks(-30,30,10),yt:[0],xl:'f − 3 MHz  (kHz)',yl:'|line|  (V)',l:96});
  RECT(a,7,0,13,9.4);for(let n=-6;n<=6;n++){const j=Math.abs(16*besselJ(n,3));if(j>0.04)IMP(a,5*n,j,{c:n===2?CL.out:CL.mute,sw:3})}
  NOTE(a,13.8,6.6,'7.78',{c:CL.out,fs:22,a:'start'});NOTE(a,13.8,9.1,'BPF',{c:CL.h,fs:22,a:'start'})};
FIG.disc=s=>{const H=+s.getAttribute('height'),[p1,p2]=STK(s,[H*0.47,H*0.53]);
  const a=AX(p1,{xr:[0,40],yr:[0,1.3],xt:[[12,'f_c − Δf'],[20,'f_c'],[28,'f_c + Δf']],yt:[],xl:'f',yl:'|H(f)|',t:40,b:66,l:96,xlo:62});
  RECT(a,12,0,28,1.3,{fill:CL.fmid,c:'none',dash:false});C(a,f=>f/32,0,40,{c:CL.h,sw:3});
  const FC=20,KF=8,th=t=>TAU*FC*t+TAU*KF*MSG_INT(t),fi=t=>FC+KF*msg(t);
  const b=AX(p2,{xr:[0,4],yr:[-1.65,1.65],xt:tks(0,4,1),yt:[-1,0,1],xl:'t  (ms)',yl:'du/dt  (scaled)',t:40,b:72,l:96});
  C(b,t=>-(fi(t)/FC)*Math.sin(th(t)),0,4,{c:CL.mid,sw:1.4,n:3000});C(b,t=>fi(t)/FC,0,4,{c:CL.out,sw:3});C(b,t=>-fi(t)/FC,0,4,{c:CL.out,sw:3})};
FIG.balanced=s=>{const a=AX(s,{xr:[-5,5],yr:[-1.2,1.3],xt:tks(-4,4,1),yt:[-1,0,1],xl:'(f − f_c) / b',yl:'output',l:90});
  RECT(a,-1.35,-1.2,1.35,1.3,{fill:CL.fout,c:'none',dash:false});C(a,f=>LOR(f,1.5),-5,5,{c:CL.h,sw:2.4});C(a,f=>LOR(f,-1.5),-5,5,{c:CL.h,sw:2.4,dash:'9 6'});
  C(a,f=>LOR(f,1.5)-LOR(f,-1.5),-5,5,{c:CL.out,sw:3.4});NOTE(a,2.1,1.08,'|H_1|',{c:CL.h,fs:22,a:'start'});NOTE(a,-3.9,1.08,'|H_2|',{c:CL.h,fs:22,a:'start'});NOTE(a,2.3,-0.8,'|H_1| − |H_2|',{c:CL.out,fs:22,a:'start'})};
FIG.pll=s=>{const g=G(s);lab(g,6,96,'s(t)',{a:'start',c:CL.in,fs:26});ARR(g,64,88,100,88,{c:CL.in});BOX(g,100,52,230,72,'~phase ~comparator',{fs:23});
  ARR(g,330,88,420,88,{c:CL.mid});lab(g,375,74,'e(t)',{c:CL.mid,fs:23});BOX(g,420,52,160,72,'~loop ~filter',{c:CL.h,fs:23});
  ARR(g,580,88,750,88,{c:CL.out});lab(g,715,74,'v(t)',{c:CL.out,fs:23});WIRE(g,'M660,88V250H580',{c:CL.out});
  BOX(g,420,214,160,72,'~VCO',{fs:23});WIRE(g,'M420,250H215',{c:CL.mid});ARR(g,215,250,215,124,{c:CL.mid});
  lab(g,230,320,'y_v(t) = −A_v sin(2πf_ct + φ_v(t))',{a:'start',c:CL.mid,fs:22})};
FIG.pllLin=s=>{const g=G(s);lab(g,6,96,'φ(t)',{a:'start',c:CL.in,fs:26});ARR(g,64,88,150,88,{c:CL.in});SUMN(g,172,88,22);
  lab(g,140,66,'+',{fs:24});lab(g,196,134,'−',{fs:26});ARR(g,194,88,380,88,{c:CL.mid});lab(g,286,72,'φ_e(t)',{c:CL.mid,fs:23});
  BOX(g,380,52,150,72,'G(f)',{c:CL.h,fs:26});ARR(g,530,88,750,88,{c:CL.out});lab(g,715,74,'v(t)',{c:CL.out,fs:23});
  WIRE(g,'M640,88V250H560',{c:CL.out});BOX(g,330,214,230,72,'2πk_v ∫ (·) dτ',{fs:24});WIRE(g,'M330,250H172',{c:CL.mid});ARR(g,172,250,172,110,{c:CL.mid});
  lab(g,186,290,'φ_v(t)',{a:'start',c:CL.mid,fs:23})};
function pllOut(s,K){const fm=1,gn=1/Math.sqrt(1+(fm/K)**2),ph=Math.atan(fm/K),a=AX(s,{xr:[0,3],yr:[-4.4,4.4],xt:tks(0,3,0.5),yt:[-3,0,3],xl:'t  (ms)',yl:'v(t)  (V)',l:90});
  C(a,t=>3*Math.cos(TAU*fm*t),0,3,{sw:2.4,dash:'9 6'});C(a,t=>3*gn*Math.cos(TAU*fm*t-ph),0,3,{c:CL.out,sw:3.4});
  NOTE(a,0.05,3.85,K===1?'K = 1 kHz:  gain 0.71':'K = 20 kHz:  gain 1.00',{c:CL.out,fs:22,a:'start'})}
FIG.pllOut20=s=>pllOut(s,20);FIG.pllOut1=s=>pllOut(s,1);

/* ===================== 3.5 FM broadcasting ===================== */
FIG.fmBand=s=>{const a=AX(s,{xr:[97.95,99.25],yr:[0,1.55],xt:[98.1,98.3,98.5,98.7,98.9,99.1].map(v=>[v,v.toFixed(1)]),yt:[],xl:'f  (MHz)',yl:'band',l:70});
  for(let k=0;k<6;k++){const c=98.1+0.2*k;RECT(a,c-0.1,0,c+0.1,1.05,{fill:'none',dash:'7 5'});RECT(a,c-0.09,0,c+0.09,0.8,{fill:CL.fin,c:CL.in,dash:false})}
  SPAN(a,98.4,98.6,1.22,'200 kHz',{fs:22});SPAN(a,98.81,98.99,0.92,'180 kHz',{c:CL.in,fs:22})};
FIG.fmRx=s=>{const g=G(s);lab(g,6,40,'r(t)',{a:'start',c:CL.in,fs:24});WIRE(g,'M24,52V84H44',{c:CL.in});BOX(g,44,52,90,64,'~RF',{c:CL.h,fs:24});
  ARR(g,134,84,184,84,{c:CL.in});MUL(g,206,84,22);ARR(g,228,84,270,84,{c:CL.mid});BOX(g,270,52,170,64,'~IF 10.7 MHz',{c:CL.h,fs:22});
  ARR(g,440,84,486,84,{c:CL.mid});BOX(g,486,52,130,64,'~limiter',{fs:23});WIRE(g,'M616,84H730V200H20V286',{c:CL.mid});ARR(g,20,286,44,286,{c:CL.mid});
  BOX(g,160,128,92,48,'~LO',{c:CL.mid,fs:23});ARR(g,206,128,206,106,{c:CL.mid});lab(g,262,160,'f_{LO} = f_c + 10.7 MHz',{a:'start',c:CL.mid,fs:21});
  BOX(g,44,254,190,64,'~discriminator',{fs:23});ARR(g,234,286,276,286,{c:CL.out});BOX(g,276,254,180,64,'~de-emphasis',{c:CL.h,fs:23});
  ARR(g,456,286,498,286,{c:CL.out});BOX(g,498,254,110,64,'~audio',{fs:23});ARR(g,608,286,750,286,{c:CL.out});lab(g,690,272,'m(t)',{c:CL.out,fs:23})};
FIG.exFmRx=s=>{const a=AX(s,{xr:[0,128],yr:[0,1.4],xt:[[10.7,'10.7'],[88,'88'],[98.1,'98.1'],[119.5,'119.5']],yt:[],xl:'f  (MHz)',yl:'lines',l:70,tfs:21});
  RECT(a,88,0,108,1.2);IMP(a,98.1,0.8,{sw:3});IMP(a,108.8,1.0,{c:CL.mid,sw:3});IMP(a,119.5,0.55,{c:CL.err,sw:3});IMP(a,10.7,0.8,{c:CL.out,sw:3});
  NOTE(a,89,1.27,'FM band',{c:CL.h,fs:22,a:'start'});NOTE(a,110,1.05,'f_{LO}',{c:CL.mid,fs:22,a:'start'});NOTE(a,121,0.6,'f_{im}',{c:CL.err,fs:22,a:'start'});NOTE(a,13,0.86,'f_{IF}',{c:CL.out,fs:22,a:'start'})};
FIG.limiter=s=>{const H=+s.getAttribute('height'),[p1,p2,p3]=STK(s,[H*0.31,H*0.31,H*0.38]),th=t=>TAU*10*t+3*Math.sin(TAU*t),A=t=>1+0.4*Math.cos(TAU*3*t+0.6);
  const o=(last,yl)=>({xr:[0,1],yr:[-1.6,1.6],xt:last?tks(0,1,0.25):tks(0,1,0.25).map(v=>[v,'']),yt:[-1,0,1],xl:last?'t  (ms)':undefined,yl,t:40,b:last?72:20,l:110});
  const a=AX(p1,o(0,'input'));C(a,t=>A(t)*Math.cos(th(t)),0,1,{sw:2,n:1500});C(a,A,0,1,{c:CL.mute,sw:1.8,dash:'7 5'});
  const b=AX(p2,o(0,'limited'));C(b,t=>Math.cos(th(t))>=0?1:-1,0,1,{c:CL.mid,sw:1.8,n:3000});
  const c=AX(p3,o(1,'after the BPF'));C(c,t=>(4/Math.PI)*Math.cos(th(t)),0,1,{c:CL.out,sw:2.2,n:1500})};
FIG.stereo=s=>{const a=AX(s,{xr:[0,60],yr:[0,1.3],xt:[0,15,19,23,38,53],yt:[],xl:'f  (kHz)',yl:'X(f),  f > 0',l:70});
  const sh=x=>0.85*(1-0.55*x/15);AR(a,sh,0,15);C(a,x=>x<=15?sh(x):NaN,0,60,{sw:2.8});
  AR(a,x=>0.5*sh(Math.abs(x-38)),23,53,{c:CL.fmid});C(a,x=>x>=23&&x<=53?0.5*sh(Math.abs(x-38)):NaN,0,60,{c:CL.mid,sw:2.8});
  IMP(a,19,0.35,{c:CL.h,sw:3});NOTE(a,1,0.98,'m_L + m_R',{fs:22,a:'start'});NOTE(a,19,0.47,'pilot',{c:CL.h,fs:22});NOTE(a,38,0.62,'(m_L − m_R) cos(2π 38k t)',{c:CL.mid,fs:21})};
FIG.stereoRx=s=>{const g=G(s);lab(g,6,186,'x(t)',{a:'start',c:CL.in,fs:24});WIRE(g,'M58,180H80M80,50V320',{c:CL.in});
  ARR(g,80,50,120,50,{c:CL.in});BOX(g,120,20,150,60,'~LPF 0–15',{c:CL.h,fs:22});ARR(g,270,50,560,50,{c:CL.out});lab(g,400,36,'S = m_L + m_R',{c:CL.out,fs:22});
  ARR(g,80,180,120,180,{c:CL.in});BOX(g,120,150,150,60,'~BPF 19',{c:CL.h,fs:22});ARR(g,270,180,310,180,{c:CL.mid});BOX(g,310,150,120,60,'~doubler',{fs:22});
  WIRE(g,'M430,180H460V296',{c:CL.mid});lab(g,470,244,'38 kHz',{a:'start',c:CL.mid,fs:21});
  ARR(g,80,320,120,320,{c:CL.in});BOX(g,120,290,150,60,'~BPF 23–53',{c:CL.h,fs:22});ARR(g,270,320,438,320,{c:CL.mid});MUL(g,460,320,22);
  ARR(g,482,320,520,320,{c:CL.mid});BOX(g,520,290,90,60,'~LPF',{c:CL.h,fs:22});WIRE(g,'M610,320H640V214',{c:CL.out});lab(g,652,290,'D',{a:'start',c:CL.out,fs:23});
  WIRE(g,'M560,50H640V154',{c:CL.out});BOX(g,600,154,100,60,'~matrix',{fs:22});ARR(g,700,170,750,170,{c:CL.out});ARR(g,700,198,750,198,{c:CL.out});
  lab(g,738,160,'L',{c:CL.out,fs:22});lab(g,738,226,'R',{c:CL.out,fs:22})};
const STX=[[2,1],[5,1],[19,0.2],[33,-0.5],[36,0.5],[40,0.5],[43,-0.5]];
FIG.exStA=s=>{const a=AX(s,{xr:[0,50],yr:[-0.78,1.3],xt:[2,5,19,33,36,40,43],yt:[-0.5,0,0.2,0.5,1],xl:'f  (kHz)',yl:'line amplitude',l:90,tfs:21});
  RECT(a,0,-0.78,15,1.3,{fill:CL.fin,c:'none',dash:false});RECT(a,23,-0.78,50,1.3,{fill:CL.fmid,c:'none',dash:false});
  STX.forEach(([f,v])=>IMP(a,f,v,{c:f===19?CL.h:f<15?CL.in:CL.mid,sw:3}))};
FIG.exStB=s=>{const a=AX(s,{xr:[0,1],yr:[-2.5,3],xt:tks(0,1,0.25),yt:[-1,0,1],xl:'t  (ms)',yl:'outputs',l:90});
  C(a,t=>Math.cos(TAU*2*t),0,1,{c:CL.out,sw:3.2});C(a,t=>Math.cos(TAU*5*t),0,1,{sw:2.6,dash:'9 6'});
  NOTE(a,0.02,2.45,'L(t): 2 kHz',{c:CL.out,fs:22,a:'start'});NOTE(a,0.98,2.45,'R(t): 5 kHz (dashed)',{c:CL.in,fs:22,a:'end'})};

/* ===================== 3.6 summary: one tone sent three ways ===================== */
function fam(s,f){const fm=5,a=AX(s,{xr:[-45,45],yr:[-0.55,1.4],xt:tks(-30,30,15),yt:[-0.5,0,0.5,1],xl:'f − f_c  (kHz)',yl:'line amplitude',l:96});
  let L;if(f===0)L=[[0,1],[-fm,0.25],[fm,0.25]];else{const b=f===1?0.2:5,N=f===1?1:8;L=[];for(let n=-N;n<=N;n++)L.push([n*fm,besselJ(n,b)])}
  L.forEach(([x,w])=>{if(Math.abs(w)>0.004)IMP(a,x,w,{c:x?CL.in:CL.mid,sw:3})});
  const bw=[[-fm,fm,'2W'],[-fm,fm,'2W'],[-30,30,'B_c = 60 kHz']][f];SPAN(a,bw[0],bw[1],1.2,bw[2],{fs:22})}
FIG.fam0=s=>fam(s,0);FIG.fam1=s=>fam(s,1);FIG.fam2=s=>fam(s,2);
/* the chain slides: a tone of 1 kHz on a 10 kHz carrier, in time */
function chainT(s,kind){const a=AX(s,{xr:[0,2],yr:[-1.6,1.6],xt:tks(0,2,0.5),yt:[-1,0,1],xl:'t  (ms)',yl:'s(t)  (A_c = 1)',l:100});
  const m=t=>Math.cos(TAU*t);C(a,t=>0.5*m(t)+0.0,0,2,{c:CL.mute,sw:1.8,dash:'7 6'});
  const f={pm:t=>Math.cos(TAU*10*t+2*m(t)),nb:t=>Math.cos(TAU*10*t+0.2*Math.sin(TAU*t)),wb:t=>Math.cos(TAU*10*t+5*Math.sin(TAU*t))}[kind];
  C(a,f,0,2,{n:2400,sw:2.2})}
FIG.chTpm=s=>chainT(s,'pm');FIG.chTnb=s=>chainT(s,'nb');FIG.chTwb=s=>chainT(s,'wb');
FIG.chFnb=s=>twoSided(s,{fc:100,fm:5,b:0.2,A:1,half:20,yr:[-0.12,0.6],tk:[-15,0,15],yt:[0,0.25,0.5],yl:'S(f)'});
FIG.chFwb=s=>twoSided(s,{fc:100,fm:5,b:5,A:1,half:42,yr:[-0.22,0.22],tk:[-30,0,30],yt:[-0.2,0,0.2],yl:'S(f)'});
FIG.chFpm=s=>twoSided(s,{fc:100,fm:5,b:2,A:1,half:30,yr:[0,0.36],tk:[-25,0,25],yt:[0,0.1,0.2,0.3],yl:'|S(f)|',mag:true});

/* ===================== additions: block diagrams and bandwidth ===================== */
FIG.rot=s=>{const g=G(s),cx=190,cy=400,R=320,P=a=>[cx+R*Math.cos(a),cy-R*Math.sin(a)];
  WIRE(g,`M40,${cy}H660M${cx},${cy+50}V30`,{c:CL.frame});WIRE(g,`M${P(0)[0]},${cy}A${R},${R} 0 0 0 ${P(Math.PI/2)[0]},${P(Math.PI/2)[1]}`,{c:CL.grid});
  const [a,b]=[0.52,1.05],[x1,y1]=P(a),[x2,y2]=P(b);ARR(g,cx,cy,x1,y1,{c:CL.mid});ARR(g,cx,cy,x2,y2,{c:CL.in});
  WIRE(g,`M${cx+110},${cy}A110,110 0 0 0 ${cx+110*Math.cos(a)},${cy-110*Math.sin(a)}`,{c:CL.mid});
  WIRE(g,`M${cx+230*Math.cos(a)},${cy-230*Math.sin(a)}A230,230 0 0 0 ${cx+230*Math.cos(b)},${cy-230*Math.sin(b)}`,{c:CL.h});
  lab(g,cx+130,cy-22,'θ(t)',{a:'start',c:CL.mid,fs:28});lab(g,cx+222,cy-182,'Δθ',{a:'start',c:CL.h,fs:28});
  lab(g,x1+10,y1+4,'A_ce^{jθ(t)}',{a:'start',c:CL.mid,fs:28});lab(g,x2+10,y2-12,'A_ce^{jθ(t+Δt)}',{a:'start',c:CL.in,fs:28});
  lab(g,650,cy+36,'~Re',{fs:24});lab(g,cx+14,44,'~Im',{fs:24,a:'start'})};
FIG.routes=s=>{const g=G(s),row=(y,first,mod,out)=>{lab(g,200,y+9,'m(t)',{a:'end',c:CL.in,fs:30});ARR(g,215,y,400,y,{c:CL.in});BOX(g,400,y-45,260,90,first,{fs:28});
    ARR(g,660,y,860,y,{c:CL.mid});BOX(g,860,y-45,260,90,mod,{c:CL.h,fs:28});ARR(g,1120,y,1300,y,{c:CL.out});lab(g,1315,y+9,out,{a:'start',c:CL.out,fs:30})};
  row(80,'~integrator','~PM ~modulator','s_{FM}(t)');row(240,'~differentiator','~FM ~modulator','s_{PM}(t)')};
FIG.nbMod=s=>{const g=G(s);lab(g,6,88,'m(t)',{a:'start',c:CL.in,fs:26});ARR(g,68,80,120,80,{c:CL.in});BOX(g,120,46,150,68,'~integrator',{fs:24});
  lab(g,330,66,'φ(t)',{c:CL.mid,fs:24});lab(g,200,148,'×2πk_f',{c:CL.mid,fs:22});ARR(g,270,80,392,80,{c:CL.mid});MUL(g,416,80,24);
  ARR(g,440,80,576,80);SUMN(g,600,80,24);lab(g,552,62,'−',{fs:30});lab(g,626,122,'+',{fs:26});ARR(g,624,80,730,80,{c:CL.out});lab(g,700,62,'s(t)',{c:CL.out,fs:26});
  BOX(g,340,200,152,68,'−90°',{fs:26,up:true});ARR(g,416,200,416,104,{c:CL.mid});lab(g,430,158,'A_c ~sin(2πf_ct)',{a:'start',c:CL.mid,fs:22});
  BOX(g,340,350,152,68,'~oscillator',{fs:23});WIRE(g,'M416,350V268',{c:CL.ink});WIRE(g,'M416,310H600');ARR(g,600,310,600,104);lab(g,612,300,'A_c ~cos(2πf_ct)',{a:'start',fs:22})};
/* one tone, sidebands enlarged: lines over A_c, the carrier cut off at the frame */
function cmp(s,low){const a=AX(s,{xr:[-2,2],yr:[-0.16,0.2],xt:[[-1,'f_c − f_m'],[0,'f_c'],[1,'f_c + f_m']],yt:[-0.1,0,0.1],yl:'line / A_c',l:100,t:40,b:56});
  IMP(a,0,0.19,{c:CL.mid,sw:3});IMP(a,1,0.1,{sw:3});IMP(a,-1,low,{sw:3});NOTE(a,0.08,0.16,'1',{c:CL.mid,fs:22,a:'start'})}
FIG.cmpAM=s=>cmp(s,0.1);FIG.cmpFM=s=>cmp(s,-0.1);
function idx(s,b,N){const a=AX(s,{xr:[-9,9],yr:[0,1.12],xt:tks(-8,8,4),yt:[0,0.5,1],xl:'(f − f_c) / f_m',yl:'|J_n(β)|',l:80,tfs:21});
  for(let n=-N;n<=N;n++)STEM(a,n,Math.abs(besselJ(n,b)),{c:n?CL.in:CL.mid,r:5})}
FIG.idx0=s=>idx(s,0.2,1);FIG.idx1=s=>idx(s,1,3);FIG.idx5=s=>idx(s,5,8);
/* the 1 % curve at the tabulated indices, and Carson's ratio */
FIG.univ=s=>{const L=Math.log10,a=AX(s,{xr:[L(0.2),L(25)],yr:[0,13],xt:[[L(0.2),'0.2'],[L(0.5),'0.5'],[L(1.5),'1.5'],[L(3),'3'],[L(7),'7'],[L(12),'12'],[L(25),'25']],yt:[0,2,4,6,8,10,12],xl:'β  or  D  (log scale)',yl:'B / Δf_{max}',l:90});
  const P=[[0.2,2],[0.5,4],[1.5,8],[3,12],[4,14],[7,20],[12,32],[25,60]].map(([b,n])=>[L(b),n/b]);HL(a,2);PL(a,P,{sw:3.2});P.forEach(([x,y])=>DOT(a,x,y,{r:6}));
  C(a,x=>2*(1+Math.pow(10,-x)),L(0.2),L(25),{c:CL.h,sw:3,dash:'9 6'});NOTE(a,L(0.6),8.3,'1 % rule',{c:CL.in,fs:24,a:'start'});NOTE(a,L(0.22),6.2,'Carson',{c:CL.h,fs:24,a:'start'});NOTE(a,L(3),5,'4 at 3',{fs:22})};
FIG.pllH=s=>{const a=AX(s,{xr:[0,20],yr:[0,1.14],xt:tks(0,20,4),yt:[0,0.5,0.71,1],xl:'f  (kHz)',yl:'|H_1(f)|',l:90});
  HL(a,0.707);const H=K=>f=>1/Math.sqrt(1+(f/K)**2);C(a,H(1),0,20,{c:CL.mute,sw:3});C(a,H(5),0,20,{c:CL.mid,sw:3});C(a,H(12),0,20,{sw:3.2});
  NOTE(a,6.5,0.22,'K = 1 kHz',{c:CL.mute,fs:22,a:'start'});NOTE(a,12.5,0.43,'K = 5 kHz',{c:CL.mid,fs:22,a:'start'});NOTE(a,14,0.8,'K = 12 kHz',{c:CL.in,fs:22,a:'start'})};
FIG.nonlin=s=>{const a=AX(s,{xr:[-0.5,3.6],yr:[0,1.35],xt:[[0,'0'],[1,'f_c'],[2,'2f_c'],[3,'3f_c']],yt:[],xl:'f',yl:'bands',l:70});
  IMP(a,0,0.35,{c:CL.mute,sw:4});[[1,1,0.1,CL.fin,CL.in],[2,0.45,0.2,CL.fmid,CL.mid],[3,0.25,0.3,CL.fmid,CL.mid]].forEach(([f,h,w,fc,c])=>RECT(a,f-w,0,f+w,h,{fill:fc,c,dash:false}));
  RECT(a,0.86,0,1.14,1.12,{fill:'none'});NOTE(a,1,1.2,'BPF',{c:CL.h,fs:22});NOTE(a,2,0.64,'2Δf_{max}',{c:CL.mid,fs:21});NOTE(a,3,0.44,'3Δf_{max}',{c:CL.mid,fs:21})};
FIG.stereoTx=s=>{const g=G(s);lab(g,6,48,'m_L',{a:'start',c:CL.in,fs:28});lab(g,6,208,'m_R',{a:'start',c:CL.in,fs:28});
  ARR(g,60,40,206,40,{c:CL.in});ARR(g,60,200,206,200,{c:CL.in});SUMN(g,230,40,22);SUMN(g,230,200,22);
  ARR(g,100,40,214,182,{c:CL.in});ARR(g,100,200,214,58,{c:CL.in});lab(g,200,238,'−',{fs:28});
  ARR(g,252,40,656,40,{c:CL.out});lab(g,450,26,'S = m_L + m_R',{c:CL.out,fs:23});
  ARR(g,252,200,396,200,{c:CL.mid});lab(g,320,184,'D',{c:CL.mid,fs:24});MUL(g,420,200,24);WIRE(g,'M444,200H600',{c:CL.mid});ARR(g,600,200,668,58,{c:CL.mid});
  BOX(g,340,286,160,62,'~doubler',{fs:23});ARR(g,420,286,420,224,{c:CL.mid});lab(g,432,262,'38 kHz',{a:'start',c:CL.mid,fs:22});
  BOX(g,340,390,160,62,'~19 ~kHz ~osc.',{fs:22});ARR(g,420,390,420,348,{c:CL.h});ARR(g,500,421,560,421,{c:CL.h});BOX(g,560,390,80,62,'× A_p',{fs:24});
  WIRE(g,'M640,421H680',{c:CL.h});ARR(g,680,421,680,62,{c:CL.h});lab(g,692,300,'~pilot',{a:'start',c:CL.h,fs:22});
  SUMN(g,680,40,22);ARR(g,702,40,780,40,{c:CL.in});lab(g,752,26,'x(t)',{c:CL.in,fs:24})};

/* ---------- draw every figure in the deck ---------- */
document.querySelectorAll('svg[data-fig]').forEach(s=>{const f=FIG[s.dataset.fig];
  if(f)f(s);else{mk('rect',{x:0,y:0,width:s.getAttribute('width'),height:s.getAttribute('height'),fill:'#f99'},s)}});
