/* ===================== 5.5 comparison ===================== */
FIG.cmpBw=s=>{const g=G(s);[['SSB',1],['DSB-SC',2],['AM',2],['FM, β = 2',6],['FM, β = 5',12]].forEach(([n,v],i)=>{const y=30+i*66,w=v*26;
  lab(g,170,y+32,n,{a:'end',fs:23});mk('rect',{x:184,y,width:w,height:42,fill:i>2?CL.fout:CL.fin,stroke:i>2?CL.out:CL.in,'stroke-width':2},g);
  lab(g,194+w,y+30,'B_T = '+(v===1?'W':v+'W'),{a:'start',fs:22})});lab(g,330,368,'bar length: B_T / W',{fs:21,c:CL.mute})};
FIG.cmpSnr=s=>{const a=AX(s,{xr:[0,40],yr:[-10,60],xt:tks(0,40,10),yt:tks(-10,60,10),xl:'(S/N)_b  (dB)',yl:'(S/N)_o  (dB)'});
  C(a,x=>x,0,40,{c:CL.out,sw:3.5});C(a,x=>x-4.77,0,40,{c:CL.h,sw:3,dash:'10 7'});
  [[2,CL.mid],[5,CL.out]].forEach(([b,c])=>{const G=10*Math.log10(1.5*b*b),th=10*Math.log10(20*(b+1));C(a,x=>x+G,th,40,{c,sw:3});C(a,x=>x+G,0,th,{c,sw:1.8,dash:'3 6'});DOT(a,th,th+G,{c:CL.err})});
  NOTE(a,33,28,'SSB, DSB-SC',{c:CL.out,fs:20});NOTE(a,33,21,'AM',{c:CL.h,fs:20});NOTE(a,30,47,'FM β = 2',{c:CL.mid,fs:20});NOTE(a,25,51,'β = 5',{c:CL.out,fs:20})};
FIG.cmpImpl=s=>{const g=G(s);const row=(y,t,blocks)=>{lab(g,8,y-30,t,{a:'start',fs:24,c:CL.mute,w:600});let x=10;ARR(g,x,y,x+40,y,{c:CL.in});x+=40;
  blocks.forEach(([b,w,c],i)=>{BOX(g,x,y-30,w,60,b,{fs:22,c:c||CL.ink});x+=w;ARR(g,x,y,x+34,y,{c:i==blocks.length-1?CL.out:CL.ink});x+=34})};
  row(90,'AM',[['~BPF',90,CL.h],['~diode + RC',190],['~DC block',150]]);
  row(270,'DSB-SC, SSB',[['~BPF',90,CL.h],['~mixer',110],['~LPF',90,CL.h]]);
  BOX(g,174,370,110,52,'~PLL',{fs:22,c:CL.mid});ARR(g,229,370,229,300,{c:CL.mid});
  row(500,'FM',[['~BPF',90,CL.h],['~limiter',120],['~discrim.',140],['~LPF',90,CL.h]])};
FIG.exCmp0=s=>{const g=G(s);[['AM',26.4,CL.h,CL.fh],['SSB',34.9,CL.out,CL.fout],['FM',49.0,CL.out,CL.fout]].forEach(([n,v,c,f],i)=>{const x=50+i*130,h=v*2.3;
  mk('rect',{x,y:150-h,width:90,height:h,fill:f,stroke:c,'stroke-width':2},g);lab(g,x+45,142-h,v.toFixed(1)+' dB',{fs:21});lab(g,x+45,171,n,{fs:21})})};
FIG.exCmp1=s=>{const a=AX(s,{xr:[0,8],yr:[30,55],xt:tks(0,8,2),yt:[30,40,50],xl:'β',yl:'dB',t:30,b:62});
  C(a,b=>10*Math.log10(0.6*b*b*3125),0.8,8,{c:CL.out,sw:3.2});VL(a,6.5,{c:CL.h,dash:'none',sw:2.5});DOT(a,6.5,49.0,{c:CL.out})};
