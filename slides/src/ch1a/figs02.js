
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
