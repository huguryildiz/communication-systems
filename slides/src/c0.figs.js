/* Chapter 0 figures. Each svg[data-fig] in the deck is drawn by FIG[name].
   Data follow the course site's Module 0 figures: the timeline, the system blocks, the problem traces, the bands and the channel models. */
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

/* panels stacked top to bottom inside one figure: returns one nested svg per height */
function STK(s,hs){const W=s.getAttribute('width');let y=0;
  return hs.map(h=>{const g=mk('svg',{x:0,y,width:W,height:h,overflow:'visible'},s);y+=h;return g})}
/* panels side by side inside one figure: returns one nested svg per width */
function ROW(s,ws){const H=s.getAttribute('height');let x=0;
  return ws.map(w=>{const g=mk('svg',{x,y:0,width:w,height:H,overflow:'visible'},s);x+=w;return g})}
/* ---------- chapter data and shared shapes ---------- */
/* a seeded Gaussian generator, the one the course site uses, so every noisy trace is the same on every build */
function rng(seed){let a=seed>>>0;
  const u=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
  return()=>Math.sqrt(-2*Math.log(u()+1e-12))*Math.cos(2*Math.PI*u())}
/* the label m-hat(t): an italic m with a circumflex, then (t) */
function MHAT(g,x,y,o){o=o||{};const fs=o.fs||24;
  const e=mk('text',{x,y,'text-anchor':o.a||'middle','font-size':fs,fill:o.c||CL.ink,'font-family':"'Source Sans 3',Arial,sans-serif"},g);
  const t1=mk('tspan',{'font-style':'italic'},e);t1.textContent='m̂';
  const t2=mk('tspan',{},e);t2.textContent='(';const t3=mk('tspan',{'font-style':'italic'},e);t3.textContent='t';
  const t4=mk('tspan',{},e);t4.textContent=')'+(o.tail||'');return e}
/* a smooth path through sample points, in pixel coordinates */
function TRACE(g,x0,n,y,val,c,sw){let d='';for(let j=0;j<=n;j++)d+=(j?'L':'M')+(x0+j).toFixed(1)+' '+(y-val(j)).toFixed(1);
  return mk('path',{d,fill:'none',stroke:c,'stroke-width':sw||2.4,'stroke-linejoin':'round'},g)}
/* a box with a name and a one-line gloss under it */
function NBOX(g,x,y,w,h,name,gloss,o){o=o||{};mk('rect',{x,y,width:w,height:h,fill:o.fill||'#FFFFFF',stroke:o.c||CL.ink,'stroke-width':2.5,rx:6},g);
  lab(g,x+w/2,y+h/2-4,name,{fs:o.fs||27,w:600,up:true});lab(g,x+w/2,y+h/2+28,gloss,{fs:o.gfs||19,c:CL.mute,up:true})}

/* ===================== 0.1 communication systems ===================== */
/* ten dated inventions on four lanes, two above and two below the time axis */
FIG.hist=s=>{const g=G(s),W=+s.getAttribute('width'),yA=172,X=y=>90+(y-1830)*(W-180)/142;
  mk('line',{x1:X(1830),x2:X(1972),y1:yA,y2:yA,stroke:CL.ink,'stroke-width':2.5},g);
  [1840,1860,1880,1900,1920,1940,1960].forEach(y=>{mk('line',{x1:X(y),x2:X(y),y1:yA-7,y2:yA+7,stroke:CL.ink,'stroke-width':2},g)});
  const ev=[[1837,'telegraph','Morse',-1],[1876,'telephone','Bell',1],[1895,'radio telegraphy','Marconi',-1],[1906,'triode amplifier','De Forest',1],
    [1918,'superheterodyne','Armstrong',-2],[1920,'AM broadcasting','begins',2],[1933,'FM radio','Armstrong',-1],[1936,'television','broadcasting',1],
    [1947,'transistor','Bell Labs',-2],[1962,'Telstar I','satellite relay',2]];
  ev.forEach(([y,what,who,lane])=>{const x=X(y),up=lane<0,k=Math.abs(lane);
    const ty=up?yA-50-72*(k-1):yA+66+72*(k-1);                       // baseline of the first label line
    mk('line',{x1:x,x2:x,y1:yA,y2:up?ty+30:ty-26,stroke:CL.frame,'stroke-width':1.6},g);
    mk('circle',{cx:x,cy:yA,r:7,fill:CL.mid},g);
    lab(g,x,up?ty-4:ty,y+' · '+what,{fs:23,w:600,up:true});lab(g,x,up?ty+22:ty+26,who,{fs:20,c:CL.mute,up:true})})};

/* the blocks of a communication system: the sending end on top, the receiving end below, the channel on the right */
FIG.sys=s=>{const g=G(s),bw=200,bh=96,ty=110,by=350,A=22,sw=170;
  NBOX(g,20,ty-bh/2,bw,bh,'Source','speech, music, video');NBOX(g,310,ty-bh/2,bw,bh,'Transmitter','message to signal');
  NBOX(g,600,ty-bh/2,160,by-ty+bh,'Channel','cable, fibre, radio',{c:CL.h,fill:'#FBF5EA'});
  NBOX(g,310,by-bh/2,bw,bh,'Receiver','signal to estimate');NBOX(g,20,by-bh/2,bw,bh,'Destination','listener or display');
  ARR(g,220,ty,310,ty,{c:CL.in});lab(g,265,ty-14,'m(t)',{c:CL.in,fs:25});
  ARR(g,510,ty,600,ty,{c:CL.in});lab(g,555,ty-14,'s(t)',{c:CL.in,fs:25});
  ARR(g,600,by,510,by,{c:CL.out});lab(g,555,by-14,'r(t)',{c:CL.out,fs:25});
  ARR(g,310,by,220,by,{c:CL.out});MHAT(g,265,by-14,{c:CL.out,fs:25});
  // noise: a short seeded trace in grey, fed into the channel from the right
  const r=rng(3),cy=(ty+by)/2,nx=880;let d=`M${nx} ${cy-60}`;for(let k=1;k<=40;k++)d+=`L${(nx+6*r()).toFixed(1)} ${cy-60+3*k}`;
  mk('path',{d,fill:'none',stroke:CL.mute,'stroke-width':1.8,opacity:.7},g);ARR(g,nx-22,cy,760,cy,{c:CL.mute});lab(g,nx,cy+96,'noise',{fs:22,c:CL.mute,up:true});
  // a sketch of the signal under each end block
  const msg=u=>0.75*Math.sin(TAU*u)+0.3*Math.sin(2*TAU*u+0.9),am=u=>0.55*(1+0.8*msg(u))*Math.cos(TAU*14*u);
  const sk=(x,y,col,f,seed,k)=>{const q=rng(seed||1);mk('line',{x1:x+15,x2:x+15+sw,y1:y,y2:y,stroke:CL.grid,'stroke-width':1.5},g);
    TRACE(g,x+15,sw,y,j=>A*f(j/sw)+(seed?k*q():0),col,2.2)};
  const gy=y=>y+bh/2+46;
  sk(20,gy(ty),CL.in,msg);sk(310,gy(ty),CL.in,am);sk(310,gy(by),CL.out,am,5,2.4);sk(20,gy(by),CL.out,msg,9,0.9)};

/* the communication problem as five traces: message, modulated wave, noise, received wave, estimate */
FIG.prob=s=>{const g=G(s),x0=40,N=740,A=28,rows=[86,206,326,446,566],r=rng(7);
  const msg=j=>0.6*Math.sin(TAU*1.5*j/N)+0.25*Math.sin(TAU*3.1*j/N+0.9),env=j=>0.55*(1+0.8*msg(j)),sm=j=>env(j)*Math.cos(TAU*j/12);
  const raw=Array.from({length:N+3},()=>r()),nz=j=>0.09*(raw[j]+raw[j+1]+raw[j+2]);
  // the envelope detector: the rectified received wave averaged over one carrier period, scaled by pi/2,
  // with the carrier level removed and the modulation depth divided out
  const rr=j=>Math.abs(sm(j)+nz(j));
  const eh=j=>{let a=0,c=0;for(let i=j-6;i<j+6;i++)if(i>=0&&i<=N){a+=rr(i);c++}return Math.PI/2*a/c};
  rows.forEach(y=>mk('line',{x1:x0,x2:x0+N,y1:y,y2:y,stroke:CL.grid,'stroke-width':1.5},g));
  TRACE(g,x0,N,rows[0],j=>A*msg(j),CL.in,3);TRACE(g,x0,N,rows[1],j=>1.6*A*sm(j),CL.in,1.8);
  TRACE(g,x0,N,rows[2],j=>1.6*A*nz(j),CL.mute,1.6);TRACE(g,x0,N,rows[3],j=>1.6*A*(sm(j)+nz(j)),CL.out,1.8);
  TRACE(g,x0,N,rows[4],j=>A*(eh(j)/0.55-1)/0.8,CL.out,3);
  const L=(i,s,c)=>lab(g,x0,rows[i]-58,s,{a:'start',fs:24,c});
  L(0,'message  m(t)',CL.in);L(1,'modulated wave  s(t)',CL.in);L(2,'noise  n(t)',CL.mute);L(3,'received  r(t) = s(t) + n(t)',CL.out);
  MHAT(g,x0,rows[4]-58,{a:'start',fs:24,c:CL.out});lab(g,x0+58,rows[4]-58,'estimate from the envelope',{a:'start',fs:24,c:CL.out})};

/* ===================== 0.2 carrier modulation ===================== */
/* a message of bandwidth W = 10 kHz and the same message on a carrier at 60 kHz */
FIG.shift=s=>{const fc=60,W=10,tri=f=>Math.max(0,1-Math.abs(f)/W);
  const a=AX(s,{xr:[-120,120],yr:[0,1.3],xt:[-120,-60,0,60,120],yt:[0,0.5,1],xl:'f  (kHz)',yl:'amplitude spectrum',l:80,t:56});
  AR(a,tri,-W,W,{c:CL.fin});C(a,tri,-120,120,{sw:2.6,dash:'8 6',n:1200});
  AR(a,f=>0.5*tri(f-fc),fc-W,fc+W,{c:CL.fin});AR(a,f=>0.5*tri(f+fc),-fc-W,-fc+W,{c:CL.fin});
  C(a,f=>0.5*tri(f-fc)+0.5*tri(f+fc),-120,120,{sw:3.2,n:1600});
  NOTE(a,0,1.1,'|M(f)|',{c:CL.in,fs:23});NOTE(a,fc,0.64,'|M(f − f_c)| / 2',{c:CL.in,fs:21});NOTE(a,-fc,0.64,'|M(f + f_c)| / 2',{c:CL.in,fs:21})};

/* the shortest antenna lambda/10 against frequency, both on log scales */
FIG.ant=s=>{const L10=Math.log10,a=AX(s,{xr:[3,10],yr:[-3,5],xt:[[3,'1 kHz'],[6,'1 MHz'],[9,'1 GHz']],yt:[[-3,'1 mm'],[0,'1 m'],[3,'1 km']],
    xl:'carrier frequency  f  (log scale)',yl:'λ / 10  (log scale)',l:110,t:56,b:82});
  [4,5,7,8,10].forEach(v=>VL(a,v,{c:CL.grid,dash:'0',sw:1.2}));[-2,-1,1,2,4,5].forEach(v=>HL(a,v,{c:CL.grid,dash:'0',sw:1.2}));
  C(a,x=>L10(3e8/Math.pow(10,x)/10),3,10,{sw:3.4});
  DOT(a,L10(3e3),L10(1e4),{c:CL.mid,r:8});NOTE(a,L10(3e3)+0.2,L10(1e4)+0.15,'3 kHz:  10 km',{c:CL.mid,fs:22,a:'start',up:true});
  DOT(a,6,L10(30),{c:CL.mid,r:8});NOTE(a,6.2,L10(30)+0.15,'1 MHz:  30 m',{c:CL.mid,fs:22,a:'start',up:true})};

/* ===================== 0.3 communication channels ===================== */
/* five kinds of channel, each with what carries the signal and the impairment that dominates it */
FIG.chan=s=>{const g=G(s),bw=280,bh=180,gap=20,x0=10,y0=10;
  [['Wireline','current on a wire','crosstalk, distortion'],['Optical fibre','modulated light','attenuation'],['Wireless','radio waves','multipath, fading'],
   ['Underwater','sound waves','multipath, fading'],['Storage','magnetic or optical marks','noise, adjacent tracks']].forEach(([nm,car,imp],k)=>{
    const col=k%3,row=Math.floor(k/3),x=x0+col*(bw+gap)+(row?(bw+gap)/2:0),y=y0+row*(bh+gap);
    mk('rect',{x,y,width:bw,height:bh,rx:6,fill:'#FBF5EA',stroke:CL.h,'stroke-width':2.5},g);
    lab(g,x+bw/2,y+48,nm,{fs:27,w:600,up:true});lab(g,x+bw/2,y+90,car,{fs:21,c:CL.mute,up:true});
    mk('line',{x1:x+30,x2:x+bw-30,y1:y+114,y2:y+114,stroke:CL.grid,'stroke-width':1.5},g);lab(g,x+bw/2,y+150,imp,{fs:21,c:CL.err,up:true})})};

/* the radio spectrum by decade, with the propagation mode that rules each range */
FIG.bands=s=>{const g=G(s),x0=20,dx=200,y=86,h=62;
  [['VLF','3–30 kHz','navigation'],['LF','30–300 kHz','navigation'],['MF','0.3–3 MHz','AM radio'],['HF','3–30 MHz','shortwave'],
   ['VHF','30–300 MHz','FM radio, TV'],['UHF','0.3–3 GHz','TV, mobile'],['SHF','3–30 GHz','satellite, radar'],['EHF','30–300 GHz','experimental']].forEach(([nm,rg,use],k)=>{
    const x=x0+k*dx;mk('rect',{x:x+3,y,width:dx-6,height:h,rx:4,fill:'#F3F5F9',stroke:CL.frame,'stroke-width':2},g);
    lab(g,x+dx/2,y+h/2+9,nm,{fs:26,w:700,up:true});lab(g,x+dx/2,y+h+32,rg,{fs:21,c:CL.mute,up:true});lab(g,x+dx/2,y+h+62,use,{fs:21,up:true})});
  const br=(k0,k1,s)=>{const a=x0+k0*dx+10,b=x0+(k1+1)*dx-10;mk('path',{d:`M${a} ${y-8}V${y-20}H${b}V${y-8}`,fill:'none',stroke:CL.mid,'stroke-width':2.5},g);
    lab(g,(a+b)/2,y-32,s,{fs:22,c:CL.mid,up:true})};
  br(0,0,'waveguide');br(1,2,'ground wave');br(3,3,'sky wave');br(4,7,'line of sight')};

/* seawater skin depth delta = 250 / sqrt(f) against frequency, both on log scales */
FIG.sklaw=s=>{const L10=Math.log10,a=AX(s,{xr:[1,6],yr:[-1,2.2],xt:[[1,'10 Hz'],[2,'100 Hz'],[3,'1 kHz'],[4,'10 kHz'],[5,'100 kHz'],[6,'1 MHz']],
    yt:[[-1,'0.1 m'],[0,'1 m'],[1,'10 m'],[2,'100 m']],xl:'f  (log scale)',yl:'skin depth  δ',l:100,t:54,b:80,tfs:20});
  C(a,x=>L10(250/Math.sqrt(Math.pow(10,x))),1,6,{sw:3.4,c:CL.h});
  DOT(a,4,L10(2.5),{c:CL.mid,r:8});NOTE(a,4.12,L10(2.5)+0.12,'10 kHz:  2.5 m',{c:CL.mid,fs:22,a:'start',up:true})};

/* the amplitude of a 10 kHz wave against depth in seawater: it falls by e every 2.5 m */
FIG.skin=s=>{const a=AX(s,{xr:[0,12],yr:[0,1.1],xt:[0,2.5,5,7.5,10,12],yt:[0,0.37,1],xl:'depth  d  (~m)',yl:'amplitude',l:86,t:54,b:80,tfs:21});
  HL(a,Math.exp(-1),{c:CL.mute});VL(a,2.5,{c:CL.mute});C(a,d=>Math.exp(-d/2.5),0,12,{sw:3.4,c:CL.h});
  DOT(a,10,Math.exp(-4),{c:CL.mid,r:8});NOTE(a,11.8,0.72,'e^{−4} ≈ 0.018',{c:CL.mid,fs:22,a:'end'});NOTE(a,2.8,0.48,'1/e at δ',{c:CL.mute,fs:21,a:'start'})};

/* the additive noise channel and the linear filter channel */
FIG.mod1=s=>{const g=G(s),row=(y,blk,name)=>{lab(g,30,y-16,'s(t)',{c:CL.in,fs:25,a:'start'});ARR(g,20,y,150,y,{c:CL.in});
    BOX(g,150,y-42,170,84,blk,{c:CL.h,fs:28});lab(g,235,y+74,name,{fs:21,c:CL.mute,up:true});
    ARR(g,320,y,440,y);SUMN(g,464,y,24);ARR(g,464,y-96,464,y-24);lab(g,480,y-74,'n(t)',{fs:24,a:'start'});
    ARR(g,488,y,640,y,{c:CL.out});lab(g,600,y-16,'r(t)',{c:CL.out,fs:25})};
  row(140,'× a','attenuation');row(370,'h(t)','linear filter')};

/* the time-variant filter channel, and its impulse response for two paths at one time t */
FIG.mod2=s=>{const H=+s.getAttribute('height'),[p1,p2]=STK(s,[200,H-200]),g=G(p1),y=110;
  lab(g,30,y-16,'s(t)',{c:CL.in,fs:25,a:'start'});ARR(g,20,y,150,y,{c:CL.in});BOX(g,150,y-42,190,84,'h(τ; t)',{c:CL.h,fs:28});
  ARR(g,340,y,440,y);SUMN(g,464,y,24);ARR(g,464,y-90,464,y-24);lab(g,480,y-66,'n(t)',{fs:24,a:'start'});ARR(g,488,y,640,y,{c:CL.out});lab(g,600,y-16,'r(t)',{c:CL.out,fs:25});
  const a=AX(p2,{xr:[0,4],yr:[0,1.15],xt:[[0,'0'],[1,'τ_1'],[2.5,'τ_2']],yt:[],xl:'delay  τ',yl:'h(τ; t)  at one time t',l:60,t:50,b:76});
  IMP(a,1,0.9,{c:CL.h});IMP(a,2.5,0.5,{c:CL.h});NOTE(a,1.1,0.84,'a_1(t)',{c:CL.h,fs:23,a:'start'});NOTE(a,2.6,0.46,'a_2(t)',{c:CL.h,fs:23,a:'start'})};

/* ===================== 0.4 the course ===================== */
/* the chapters of the course and the arrows of use between them; keys are site module numbers, the drawn chapter is one higher */
FIG.map=s=>{const g=G(s),bw=270,bh=128,N={1:[150,284],2:[470,120],3:[790,120],4:[470,448],5:[790,448]};
  const T={1:['Signals and','linear systems'],2:['Amplitude','modulation'],3:['Angle','modulation'],4:['Random','processes'],5:['Noise in analog','systems']};
  const ed=[[1,2],[2,3],[1,4],[4,5],[2,5],[3,5]];
  // an arrow from the edge of one box to the edge of the next, along the line between their centres
  const edge=(p,q)=>{const dx=q[0]-p[0],dy=q[1]-p[1],t=Math.min(bw/2/Math.abs(dx||1e-9),bh/2/Math.abs(dy||1e-9));return [p[0]+dx*t,p[1]+dy*t]};
  ed.forEach(([i,j])=>{const p=N[i],q=N[j],a=edge(p,q),b=edge(q,p),u=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(u[0],u[1]);
    ARR(g,a[0]+u[0]/l*8,a[1]+u[1]/l*8,b[0]-u[0]/l*8,b[1]-u[1]/l*8,{c:CL.mute})});
  Object.entries(N).forEach(([k,[x,y]])=>{mk('rect',{x:x-bw/2,y:y-bh/2,width:bw,height:bh,rx:10,fill:'#FFFFFF',stroke:'#1C2A5E','stroke-width':2.5},g);
    lab(g,x,y-30,'Chapter '+(+k+1),{fs:22,w:700,c:'#C8102E',up:true});lab(g,x,y+4,T[k][0],{fs:25,w:600,up:true});lab(g,x,y+34,T[k][1],{fs:25,w:600,up:true})})};

/* ---------- draw every figure in the deck ---------- */
document.querySelectorAll('svg[data-fig]').forEach(s=>{const f=FIG[s.dataset.fig];
  if(f)f(s);else{mk('rect',{x:0,y:0,width:s.getAttribute('width'),height:s.getAttribute('height'),fill:'#f99'},s)}});
