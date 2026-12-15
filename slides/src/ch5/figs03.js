/* ===================== 5.3 angle modulation ===================== */
FIG.angRx=s=>{const g=G(s);lab(g,6,58,'s + n_w',{a:'start',c:CL.in,fs:23});ARR(g,84,50,110,50,{c:CL.in});
  BOX(g,110,20,110,60,'~BPF',{c:CL.h,fs:24});lab(g,165,108,'width B_c',{fs:20,c:CL.h});ARR(g,220,50,248,50);
  BOX(g,248,20,110,60,'~limiter',{fs:22});ARR(g,358,50,386,50);BOX(g,386,20,140,60,'~discrim.',{fs:22});ARR(g,526,50,554,50);
  BOX(g,554,20,90,60,'~LPF',{c:CL.h,fs:24});lab(g,599,108,'width W',{fs:20,c:CL.h});ARR(g,644,50,694,50,{c:CL.out});lab(g,670,140,'y(t)',{c:CL.out,fs:24});
  lab(g,350,180,'phase θ(t) = φ(t) + Y_n(t) reaches the discriminator',{fs:21,c:CL.mute})};
FIG.angPhasor=s=>{const g=G(s),x0=60,y0=290,A=360,ph=0.32,ax=x0+A*Math.cos(ph),ay=y0-A*Math.sin(ph),Vn=130,Ph=1.35;
  WIRE(g,`M${x0} ${y0}H${x0+560}`,{c:CL.grid});
  ARR(g,x0,y0,ax,ay,{c:CL.in});lab(g,x0+A*0.5,y0-A*0.5*Math.sin(ph)+36,'A_c',{c:CL.in,fs:24});
  const nx=ax+Vn*Math.cos(Ph),ny=ay-Vn*Math.sin(Ph);ARR(g,ax,ay,nx,ny,{c:CL.mid});lab(g,nx+12,ny+10,'V_n',{a:'start',c:CL.mid,fs:24});
  const along=Vn*Math.cos(Ph-ph),px=ax+along*Math.cos(ph),py=ay-along*Math.sin(ph);
  WIRE(g,`M${ax} ${ay}L${px} ${py}L${nx} ${ny}`,{c:CL.mute});lab(g,(px+nx)/2+14,(py+ny)/2+30,'V_n sin(Φ_n−φ)',{a:'start',fs:21,c:CL.mute});
  ARR(g,x0,y0,nx,ny,{c:CL.out});lab(g,x0+150,y0-150,'θ',{c:CL.out,fs:26});lab(g,x0+150,y0-12,'φ',{c:CL.in,fs:24})};
function angB(s,k){const a=AX(s,{xr:k?[-12,12]:[-40,40],yr:[0,1.35],xt:k?[[-6,'−B_c/2'],[0,'0'],[6,'B_c/2']]:[[-25,'−f_c'],[0,'0'],[25,'f_c']],yt:k===0?[[0.5,'N_0/2']]:k===1?[[1,'N_0']]:[[0.6,'N_0/A_c^2']],xl:'f',yl:'',t:20,b:62,l:118});
  if(k===0){[-25,25].forEach(c=>AR(a,f=>0.5,c-6,c+6,{c:CL.fh}));C(a,f=>BP(f,25,12,0.5),-40,40,{c:CL.h,n:1600})}
  else{const h=k===1?1:0.6;AR(a,f=>h,-6,6,{c:CL.fmid});C(a,f=>Math.abs(f)<6?h:0,-12,12,{c:CL.mid,n:800})}}
FIG.angBand0=s=>angB(s,0);FIG.angBand1=s=>angB(s,1);FIG.angBand2=s=>angB(s,2);
function fmP(s,fm){const a=AX(s,{xr:[-12,12],yr:[0,1.3],xt:[[-8,'−B_c/2'],[-3,'−W'],[0,'0'],[3,'W'],[8,'B_c/2']],yt:[],xl:'f',yl:'S_{n_o}(f) before the LPF',t:40});
  const S=f=>Math.abs(f)<8?(fm?f*f/64:0.45):0;AR(a,S,-3,3,{c:CL.fout});C(a,S,-12,12,{c:fm?CL.out:CL.mid,n:1200,sw:3.5});
  VL(a,-3,{c:CL.h});VL(a,3,{c:CL.h});NOTE(a,0,fm?0.3:0.6,fm?'N_0f^2/A_c^2':'N_0/A_c^2',{c:fm?CL.out:CL.mid,fs:22})}
FIG.fmPsd0=s=>fmP(s,0);FIG.fmPsd1=s=>fmP(s,1);
FIG.fmPow=s=>{const a=AX(s,{xr:[-4,4],yr:[0,10.5],xt:tks(-4,4,1),yt:[0,3,6,9],xl:'f  (kHz)',yl:'S_{n_o}  (N_0/A_c^2 · kHz^2)'});
  AR(a,f=>f*f,-3,3,{c:CL.fout});C(a,f=>f*f,-3.2,3.2,{c:CL.out,sw:3.5});VL(a,-3,{c:CL.h});VL(a,3,{c:CL.h});NOTE(a,0,5,'area = 18.0',{c:CL.out})};
FIG.fmGain=s=>{const a=AX(s,{xr:[0,6],yr:[-10,25],xt:tks(0,6,1),yt:[-10,-5,0,5,10,15,20,25],xl:'β',yl:'gain over baseband  (dB)'});
  C(a,b=>10*Math.log10(1.5*b*b),0.2,6,{c:CL.out,sw:3.5});C(a,b=>10*Math.log10(0.5*b*b),0.2,6,{c:CL.mid,sw:3,dash:'10 7'});
  HL(a,0,{c:CL.ink,dash:'4 5'});HL(a,10*Math.log10(1/3),{c:CL.h,dash:'none',sw:2.5});
  DOT(a,5,10*Math.log10(37.5),{c:CL.out});NOTE(a,4.4,19,'15.7 dB',{c:CL.out,fs:22});NOTE(a,5.5,1.6,'DSB-SC',{fs:21});NOTE(a,5.4,-7,'AM, a = 1',{c:CL.h,fs:21});
  NOTE(a,2.6,12,'FM',{c:CL.out,fs:22});NOTE(a,3.4,3.5,'PM',{c:CL.mid,fs:22})};
FIG.bwTrade=s=>{const a=AX(s,{xr:[2,20],yr:[-5,25],xt:tks(4,20,4),yt:[-5,0,5,10,15,20,25],xl:'Ω = B_c / W',yl:'FM gain  (dB)'});
  C(a,O=>10*Math.log10(1.5*(O/2-1)**2),3,20,{c:CL.out,sw:3.5});C(a,O=>10*Math.log10(0.375*O*O),3,20,{c:CL.mute,sw:2,dash:'6 6'});
  HL(a,0,{c:CL.ink,dash:'4 5'});NOTE(a,17,2,'SSB, DSB-SC',{fs:21});DOT(a,12,10*Math.log10(37.5),{c:CL.out});NOTE(a,12,19,'Ω = 12: 15.7 dB',{c:CL.out,fs:22})};
FIG.fmChain=s=>{const H=+s.getAttribute('height'),hh=(H-40)/3;
  let a=AX(SUB(s,0,hh),{xr:[-40,40],yr:[0,1.35],xt:[[-25,'−f_c'],[0,'0'],[25,'f_c']],yt:[],yl:'input, after BPF',t:34,b:22});
  HL(a,0.3,{dash:'8 6'});[-25,25].forEach(c=>{AR(a,f=>0.3,c-8,c+8,{c:CL.fh});C(a,f=>Math.abs(f-c)<8?0.9*Math.exp(-(((f-c)/5)**2))+0.05:NaN,c-8,c+8,{sw:3})});
  a=AX(SUB(s,hh,hh),{xr:[-12,12],yr:[0,1.35],xt:[[-8,''],[0,''],[8,'']],yt:[],yl:'phase noise, then × f^2',t:34,b:22});
  C(a,f=>Math.abs(f)<8?0.35:0,-12,12,{c:CL.mid,n:800,sw:3});C(a,f=>Math.abs(f)<8?f*f/60:0,-12,12,{c:CL.out,n:800,sw:3.2,dash:'9 6'});
  a=AX(SUB(s,2*hh,hh+40),{xr:[-12,12],yr:[0,1.35],xt:[[-8,'−B_c/2'],[-3,'−W'],[3,'W'],[8,'B_c/2']],yt:[],yl:'after the LPF',xl:'f',t:34,b:66});
  AR(a,f=>f*f/60,-3,3,{c:CL.fout});C(a,f=>Math.abs(f)<3?f*f/60:0,-12,12,{c:CL.out,n:800,sw:3.2});C(a,f=>Math.abs(f)<8&&Math.abs(f)>3?f*f/60:NaN,-12,12,{c:CL.mute,n:800,sw:1.6,dash:'4 5'})};
FIG.exFm0=s=>{const a=AX(s,{xr:[0,6],yr:[-5,20],xt:tks(0,6,1),yt:[0,10,20],xl:'β',yl:'gain (dB)',t:36,b:62});
  C(a,b=>10*Math.log10(1.5*b*b),0.4,6,{c:CL.out,sw:3.2});C(a,b=>10*Math.log10(0.5*b*b),0.6,6,{c:CL.mid,sw:3,dash:'10 7'});
  DOT(a,4,13.8,{c:CL.out});DOT(a,4,9.0,{c:CL.mid});NOTE(a,4.9,11.5,'13.8',{c:CL.out,fs:21});NOTE(a,3.3,5.5,'9.0',{c:CL.mid,fs:21})};
FIG.exFm1=s=>{const a=AX(s,{xr:[0,2],yr:[35,65],xt:[[0,'1'],[Math.log10(8.33),'8.33'],[Math.log10(25),'25'],[2,'100']],yt:[40,50,60],xl:'P_T  (W)',yl:'(S/N)_o  (dB)',t:36,b:62});
  C(a,x=>50+10*(x-Math.log10(8.33)),0,2,{c:CL.out,sw:3.2});C(a,x=>50+10*(x-Math.log10(25)),0,2,{c:CL.mid,sw:3,dash:'10 7'});
  HL(a,50,{c:CL.err});DOT(a,Math.log10(8.33),50,{c:CL.out});DOT(a,Math.log10(25),50,{c:CL.mid})};
