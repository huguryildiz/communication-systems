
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
