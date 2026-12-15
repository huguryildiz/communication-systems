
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
