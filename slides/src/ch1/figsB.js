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

/* ---------- draw every figure in the deck ---------- */
document.querySelectorAll('svg[data-fig]').forEach(s=>{const f=FIG[s.dataset.fig];
  if(f)f(s);else{mk('rect',{x:0,y:0,width:s.getAttribute('width'),height:s.getAttribute('height'),fill:'#f99'},s)}});
