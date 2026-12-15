/* ===================== 5.7 summary ===================== */
FIG.chain5=s=>{const g=G(s);lab(g,10,70,'P_T',{a:'start',fs:26,c:CL.in});ARR(g,60,62,110,62,{c:CL.in});
  BOX(g,110,32,150,60,'÷ L  channel',{fs:21,c:CL.h});ARR(g,260,62,320,62);lab(g,290,50,'P_R',{fs:22});
  BOX(g,320,32,170,60,'÷ N_0W',{fs:22});lab(g,405,120,'N_0 = kT_0F',{fs:21,c:CL.mute});ARR(g,490,62,540,62,{c:CL.mid});lab(g,515,50,'(S/N)_b',{fs:20,c:CL.mid});
  BOX(g,540,32,140,60,'× g  demod.',{fs:21});ARR(g,610,92,610,170,{c:CL.out});lab(g,610,200,'(S/N)_o',{fs:24,c:CL.out});
  lab(g,350,262,'g = 1 (DSB-SC, SSB),  η (AM),  3β^2P_{m_n} (FM)',{fs:22,c:CL.mute});
  lab(g,350,306,'(S/N)_o = g P_T / (L N_0 W)',{fs:24,c:CL.out})};
