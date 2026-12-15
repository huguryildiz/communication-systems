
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
