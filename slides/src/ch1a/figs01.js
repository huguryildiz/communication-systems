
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
  [180,g=>{const a=AX(g,{xr:[-4,4],yr:[-0.3,1.4],xt:tks(-4,4,1),yt:[0,1],xl:'t',yl:'u_{-1}(t)',t:40,b:70});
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
