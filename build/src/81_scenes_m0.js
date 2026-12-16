/* ==========================================================================
   Module 0 — Orientation, with the material of textbook Chapter 1.

   The course opening: what a communication system is, a short history, the
   problem the course solves, why a message is put on a carrier, the channels
   it travels through and their mathematical models, where it is met, the
   textbook, the map and the controls. It carries no question section.
   ========================================================================== */
(function(){
const P = PLOT, C = P.COL;
/* photographs live in 77_images.js as data URIs */
const photo = (k, alt) => `<img class="photo" src="${IMG[k]}" alt="${alt}">`;
const cover = (k, alt) => `<img class="cover" src="${IMG[k]}" alt="${alt}">`;

/* A seeded generator, so every noisy trace is the same on every build and the
   artifact stays byte-reproducible. It returns standard Gaussian samples. */
function rng(seed){
  let a = seed>>>0;
  const u = () => { a = (a + 0x6D2B79F5)>>>0; let t = a;
    t = Math.imul(t ^ (t>>>15), t | 1); t ^= t + Math.imul(t ^ (t>>>7), t | 61);
    return ((t ^ (t>>>14))>>>0) / 4294967296; };
  return () => Math.sqrt(-2*Math.log(u()+1e-12)) * Math.cos(2*Math.PI*u());
}

/* The cover: a message goes into a modulator, the channel adds noise to the
   modulated wave, and the demodulator hands on the message again. Each wire
   shows a window onto one period of a repeating stream that slides to the
   right; the still frame is a complete figure, so reduced motion and print
   lose nothing but the movement. */
function figChain(){
  const L = 240, A = 13, y0 = 80, g = rng(11);
  const it = [
    {t:'box',x:150,y:50,w:132,h:60,label:'Modulator',fs:14},
    {t:'box',x:432,y:50,w:112,h:60,label:'Channel',fs:14},
    {t:'box',x:694,y:50,w:132,h:60,label:'Demodulator',fs:14},
    {t:'text',x:85,y:40,label:'m(t)',tex:true,fs:15},
    {t:'text',x:357,y:40,label:'u(t)',tex:true,fs:15},
    {t:'text',x:619,y:40,label:'r(t)',tex:true,fs:15},
    {t:'text',x:878,y:40,label:'\\hat m(t)',tex:true,fs:15},
    {t:'text',x:216,y:144,label:'puts it on a carrier',fs:12},
    {t:'text',x:488,y:144,label:'adds noise',fs:12},
    {t:'text',x:760,y:144,label:'takes it off again',fs:12}
  ], defs = [], extra = [];
  /* one period of noise, smoothed around the wrap so the stream repeats seamlessly */
  const raw = Array.from({length:L}, () => g());
  const w = raw.map((u,j) => 0.22*A*(u + raw[(j+L-1)%L] + raw[(j+1)%L])/1.8);
  const wrap = x => ((Math.floor(x)%L)+L)%L;
  /* the message: two tones, one full period across the window */
  const msg = x => 0.62*Math.sin(2*Math.PI*x/L) + 0.25*Math.sin(4*Math.PI*x/L+0.9);
  /* conventional AM: the message rides on the envelope of a fast carrier */
  const am = x => A*(1 + 0.8*msg(x))*Math.cos(2*Math.PI*x/10)/1.8;
  const wave = (x0, x1, val) => { let d = '';
    for(let x=x0; x<=x1; x+=1) d += (d?'L':'M')+x+','+(y0-val(x)).toFixed(1);
    return d; };
  /* a wire from xa to xb: the stream is drawn from xa-L to xb, masked to the
     wire with soft ends, and slid right by one period per cycle */
  const wire = (id, xa, xb, body) => {
    it.push({t:'arrow',x1:xb-10,y1:y0,x2:xb,y2:y0});
    defs.push(`<mask id="tsig-${id}" maskUnits="userSpaceOnUse" x="${xa}" y="${y0-30}" width="${xb-xa-10}" height="60">
      <rect x="${xa}" y="${y0-30}" width="${xb-xa-10}" height="60" fill="url(#tsig-fade)"/></mask>`);
    extra.push(`<svg x="0" y="0" width="940" height="170" overflow="hidden"><g mask="url(#tsig-${id})"><g class="tsig-flow">${body(xa-L, xb)}</g></g></svg>`);
  };
  const path = (d, col, sw) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  wire('in', 20, 150, (a,b) => path(wave(a,b,x => 1.5*A*msg(x)), C.in, 1.9));
  wire('s', 282, 432, (a,b) => path(wave(a,b,am), C.in, 1.4));
  wire('r', 544, 694, (a,b) => path(wave(a,b,x => am(x)+w[wrap(x)]), C.out, 1.3));
  wire('out', 826, 930, (a,b) => path(wave(a,b,x => 1.5*A*msg(x)+0.35*w[wrap(x)]), C.out, 1.9));
  defs.push(`<linearGradient id="tsig-fade"><stop offset="0" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".18" stop-color="#fff"/><stop offset=".82" stop-color="#fff"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`);
  return P.blocks({w:940,h:170,items:it})
    .replace('>', `><defs>${defs.join('')}</defs>`)
    .replace('</svg>', extra.join('')+'</svg>');
}

/* The blocks of a communication system, source to destination. The sending
   end runs along the top, the receiving end back along the bottom, and the
   channel joins them on the right. Under each end block sits a sketch of the
   signal it hands on or takes in: the message, the modulated wave, the noisy
   received wave and the recovered message. */
function figSystem(){
  const bw = 160, bh = 88, top = 110, bot = 330, it = [], extra = [];
  const block = (x, y, w, h, name, gloss, color) => {
    it.push({t:'box',x,y,w,h,label:'',color});
    it.push({t:'text',x:x+w/2,y:y+h/2-2,label:name,fs:17,color:C.ink});
    it.push({t:'text',x:x+w/2,y:y+h/2+22,label:gloss,fs:13});
  };
  block(20, top-bh/2, bw, bh, 'Source', 'speech, music, video');
  block(250, top-bh/2, bw, bh, 'Transmitter', 'message to signal');
  block(480, top-bh/2, 144, bot-top+bh, 'Channel', 'cable, fibre, radio', C.h);
  block(250, bot-bh/2, bw, bh, 'Receiver', 'signal to estimate');
  block(20, bot-bh/2, bw, bh, 'Destination', 'listener or display');
  [[180,250,top,'m(t)',C.in], [410,480,top,'s(t)',C.in],
   [480,410,bot,'r(t)',C.out], [250,180,bot,'\\hat m(t)',C.out]].forEach(([a,b,y,s,col])=>{
    it.push({t:'arrow',x1:a,y1:y,x2:b,y2:y});
    it.push({t:'text',x:(a+b)/2,y:y-18,label:s,tex:true,fs:19,color:col});
  });
  /* the signal sketches, 140 px wide, on a hairline zero line */
  const A = 17, sw = 140, bx = x => x+10;
  const msg = u => 0.75*Math.sin(2*Math.PI*u) + 0.3*Math.sin(4*Math.PI*u+0.9);
  const sketch = (x, y, col, f, sd, k) => {
    const g = rng(sd||1); let d = '';
    for(let j=0;j<=sw;j++){ const u = j/sw; d += (d?' L':'M')+(bx(x)+j).toFixed(1)+','+(y-A*f(u)+(sd?k*g():0)).toFixed(1); }
    extra.push(`<path d="M${bx(x)},${y}h${sw}" stroke="${C.rule}" stroke-width="1"/>`,
      `<path d="${d}" fill="none" stroke="${col}" stroke-width="1.7" stroke-linejoin="round"/>`);
  };
  const gy = h => h+bh/2+44;
  const am = u => 0.55*(1+0.8*msg(u))*Math.cos(2*Math.PI*14*u);
  sketch(20, gy(top), C.in, msg);           /* m(t) */
  sketch(250, gy(top), C.in, am);           /* s(t) */
  sketch(250, gy(bot), C.out, am, 5, 2.2);  /* r(t) */
  sketch(20, gy(bot), C.out, msg, 9, 0.8);  /* the estimate, a little noisy */
  /* noise: a short seeded trace in the hairline tone, fed into the channel */
  const g = rng(3), cy = (top+bot)/2, nx = 712;
  let d = `M${nx},${cy-46}`;
  for(let k=1;k<=46;k++) d += ` L${(nx+5*g()).toFixed(1)},${cy-46+2*k}`;
  it.push({t:'line',d,color:C.noise});
  it.push({t:'arrow',x1:nx-18,y1:cy,x2:624,y2:cy});
  it.push({t:'text',x:nx,y:cy+76,label:'noise',fs:15});
  return P.blocks({w:740,h:gy(bot)+A+16,items:it}).replace('</svg>', extra.join('')+'</svg>');
}

/* A timeline of the inventions the course rests on. Each event sits on one of
   four lanes, two above the axis and two below, chosen so that no two labels
   on a lane come closer than their own width. */
function figHistory(){
  const W = 960, x = y => 44 + (y-1830)*6.35, yA = 160, it = [], extra = [];
  const ev = [
    [1837,'telegraph','Morse',-1],
    [1876,'telephone','Bell',1],
    [1895,'radio telegraphy','Marconi',-1],
    [1906,'triode amplifier','De Forest',1],
    [1918,'superheterodyne','Armstrong',-2],
    [1920,'AM broadcasting','begins',2],
    [1933,'FM radio','Armstrong',-1],
    [1936,'television','broadcasting',1],
    [1947,'transistor','Bell Labs',-2],
    [1962,'Telstar I','satellite relay',2]
  ];
  extra.push(`<path d="M${x(1830)},${yA}H${x(1972)}" stroke="${C.axis}" stroke-width="1.6"/>`);
  [1840,1860,1880,1900,1920,1940,1960].forEach(y=>{
    extra.push(`<path d="M${x(y)},${yA-5}v10" stroke="${C.axis}" stroke-width="1.2"/>`);
  });
  ev.forEach(([y,what,who,lane])=>{
    const X = x(y), up = lane<0, k = Math.abs(lane), ty = up ? yA-40-56*(k-1) : yA+58+56*(k-1);
    const col = C.muted;
    extra.push(`<path d="M${X},${yA}V${up ? ty+12 : ty-36}" stroke="${C.rule}" stroke-width="1.2"/>`,
      `<circle cx="${X}" cy="${yA}" r="5.5" fill="${col}"/>`);
    it.push({t:'text',x:X,y:up ? ty-20 : ty-16,label:String(y)+' · '+what,fs:13.5,color:C.ink});
    it.push({t:'text',x:X,y:up ? ty-2 : ty+2,label:who,fs:12});
  });
  return P.blocks({w:W,h:yA+128,items:it}).replace('</svg>', extra.join('')+'</svg>');
}

/* The communication problem played in frames: the message, the carrier the
   modulator puts it on, the noise the channel adds, the sum the receiver
   sees, and the message the demodulator takes from its envelope. Each trace
   sweeps in from the left as its frame plays. */
function figProblem(v){
  const f = v && v.frame!=null ? v.frame : 4, p = k => Math.min(Math.max(f-k+1, 0), 1);  /* trace k shows from frame k */
  const x0 = 92, x1 = 704, N = 612, A = 22, g = rng(7);
  const rows = {m:140, u:212, n:282, r:352, e:422};
  const it = [
    {t:'arrow',x1:24,y1:70,x2:100,y2:70},
    {t:'box',x:100,y:40,w:132,h:60,label:'Modulator',fs:14},
    {t:'arrow',x1:232,y1:70,x2:316,y2:70},
    {t:'box',x:316,y:40,w:112,h:60,label:'Channel',fs:14,color:C.h},
    {t:'arrow',x1:372,y1:2,x2:372,y2:40},
    {t:'text',x:382,y:18,label:'n(t)',tex:true,fs:15,anchor:'start'},
    {t:'arrow',x1:428,y1:70,x2:512,y2:70},
    {t:'box',x:512,y:40,w:132,h:60,label:'Demodulator',fs:14},
    {t:'arrow',x1:644,y1:70,x2:706,y2:70},
    {t:'text',x:62,y:54,label:'m(t)',tex:true,fs:15},
    {t:'text',x:274,y:54,label:'u(t)',tex:true,fs:15},
    {t:'text',x:470,y:54,label:'r(t)',tex:true,fs:15},
    {t:'text',x:675,y:54,label:'\\hat m(t)',tex:true,fs:15}
  ], extra = [];
  [[rows.m,'m(t)'],[rows.u,'u(t)'],[rows.n,'n(t)'],[rows.r,'r(t)'],[rows.e,'\\hat m(t)']].forEach(([y,s])=>
    it.push({t:'text',x:x0-18,y:y+4,label:s,tex:true,fs:15,anchor:'end'}));
  Object.values(rows).forEach(y => extra.push(`<path d="M${x0},${y}H${x1}" stroke="${C.rule}" stroke-width="1"/>`));
  const msg = j => 0.6*Math.sin(2*Math.PI*1.5*j/N) + 0.25*Math.sin(2*Math.PI*3.1*j/N+0.9);
  const env = j => 0.55*(1+0.8*msg(j));
  const u = j => env(j)*Math.cos(2*Math.PI*j/12);
  /* noise: seeded white Gaussian samples, lightly smoothed so it reads at this size */
  const raw = Array.from({length:N+3}, () => g());
  const n = j => 0.09*(raw[j]+raw[j+1]+raw[j+2]);
  const trace = (y, val, prog, c, sw, k) => {
    const m = Math.round(prog*N); if(m<1) return;
    let d = '';
    for(let j=0;j<=m;j++) d += (d?' L':'M')+(x0+j).toFixed(1)+','+(y-k*val(j)).toFixed(1);
    extra.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"/>`);
  };
  trace(rows.m, msg, p(0), C.in, 1.9, A);
  trace(rows.u, u, p(1), C.in, 1.3, 1.6*A);
  trace(rows.n, n, p(2), C.noise, 1.2, A);
  trace(rows.r, j => u(j)+n(j), p(3), C.out, 1.2, 1.6*A);
  /* the envelope detector output, computed from r(t): the rectified signal
     averaged over one carrier period, scaled by pi/2 to the envelope, with the
     carrier level removed and the modulation depth divided out */
  const rr = j => Math.abs(u(j)+n(j));
  const envHat = j => { let s = 0, c = 0; for(let i=j-6;i<j+6;i++){ if(i>=0 && i<=N){ s += rr(i); c++; } } return Math.PI/2*s/c; };
  trace(rows.e, j => (envHat(j)/0.55-1)/0.8, p(4), C.out, 1.9, A);
  return P.blocks({w:720,h:446,items:it}).replace('</svg>', extra.join('')+'</svg>');
}

/* The spectrum of a message and of the same message on a carrier. The message
   has a triangular amplitude spectrum of half-width W; the modulated signal
   carries half of it at f_c and half at -f_c. Moving f_c moves the two copies
   and leaves their shape alone. */
function figShift(v){
  const fc = v && v.fc!=null ? v.fc : 60, W = 10;
  const a = P.Axes({w:620,h:360,xr:[-120,120],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{amplitude spectrum}',
    pad:{l:64,r:24,t:24,b:46},xstep:40,ystep:0.5});
  const tri = f => Math.max(0, 1-Math.abs(f)/W);
  a.area(tri, -W, W, {color:C.dec.in});
  a.curve(tri, {color:C.in, width:1.6, dash:'5 4', n:1200});
  const U = f => 0.5*tri(f-fc) + 0.5*tri(f+fc);
  a.area(f => 0.5*tri(f-fc), fc-W, fc+W, {color:C.dec.in});
  a.area(f => 0.5*tri(f+fc), -fc-W, -fc+W, {color:C.dec.in});
  a.curve(U, {color:C.in, width:2.4, n:1600});
  a.note(0, 1.08, '|M(f)|', {tex:true, anchor:'middle', color:C.in});
  a.note(fc, 0.62, '\\tfrac12|M(f-f_c)|', {tex:true, anchor:'middle', color:C.in});
  a.note(-fc, 0.62, '\\tfrac12|M(f+f_c)|', {tex:true, anchor:'middle', color:C.in});
  return a.svg();
}

/* The radio spectrum by band, on a logarithmic frequency axis from 3 kHz to
   300 GHz. Each band is one decade wide, named on the bar, with the services
   that use it written under it. */
function figBands(){
  const it = [], extra = [], x0 = 40, dx = 120, y = 70, h = 46;
  const bands = [
    ['VLF','3–30 kHz','navigation'],
    ['LF','30–300 kHz','navigation'],
    ['MF','0.3–3 MHz','AM radio'],
    ['HF','3–30 MHz','shortwave'],
    ['VHF','30–300 MHz','FM radio, TV'],
    ['UHF','0.3–3 GHz','TV, mobile'],
    ['SHF','3–30 GHz','satellite, radar'],
    ['EHF','30–300 GHz','experimental']
  ];
  const cols = Array(8).fill(C.ruleStrong);
  bands.forEach(([nm,range,use],k)=>{
    const x = x0 + k*dx;
    extra.push(`<rect x="${x+2}" y="${y}" width="${dx-4}" height="${h}" rx="3" fill="${C.plate}" stroke="${cols[k]}" stroke-width="1.4"/>`);
    it.push({t:'text',x:x+dx/2,y:y+h/2+5,label:nm,fs:16,color:C.ink});
    it.push({t:'text',x:x+dx/2,y:y+h+24,label:range,fs:12.5});
    it.push({t:'text',x:x+dx/2,y:y+h+46,label:use,fs:12.5,color:C.ink});
  });
  /* the three propagation modes, as brackets over the bands they rule */
  const brace = (k0, k1, label, yy) => {
    const xa = x0+k0*dx+6, xb = x0+(k1+1)*dx-6;
    extra.push(`<path d="M${xa},${yy+8}v-8H${xb}v8" fill="none" stroke="${C.muted}" stroke-width="1.3"/>`);
    it.push({t:'text',x:(xa+xb)/2,y:yy-10,label,fs:13});
  };
  brace(0, 0, 'waveguide', 40);
  brace(1, 2, 'ground wave', 40);
  brace(3, 3, 'sky wave', 40);
  brace(4, 7, 'line of sight', 40);
  return P.blocks({w:x0*2+8*dx,h:y+h+62,items:it}).replace('</svg>', extra.join('')+'</svg>');
}

/* The five kinds of channel, each with what carries the signal and the
   impairment that dominates it. */
function figChannels(){
  const it = [], bw = 196, bh = 132, gap = 22, x0 = 10, y0 = 10;
  const rows = [
    ['Wireline','current on a wire','crosstalk, distortion'],
    ['Optical fibre','modulated light','attenuation'],
    ['Wireless','radio waves','multipath, fading'],
    ['Underwater','sound waves','multipath, fading'],
    ['Storage','magnetic or optical marks','noise, adjacent tracks']
  ];
  const extra = [];
  rows.forEach(([nm,carrier,imp],k)=>{
    const col = k%3, row = Math.floor(k/3);
    const x = x0 + col*(bw+gap) + (row ? (bw+gap)/2 : 0), y = y0 + row*(bh+gap);
    it.push({t:'box',x,y,w:bw,h:bh,label:'',color:C.h});
    it.push({t:'text',x:x+bw/2,y:y+34,label:nm,fs:17,color:C.ink});
    it.push({t:'text',x:x+bw/2,y:y+68,label:carrier,fs:13});
    extra.push(`<path d="M${x+24},${y+86}H${x+bw-24}" stroke="${C.rule}" stroke-width="1"/>`);
    it.push({t:'text',x:x+bw/2,y:y+112,label:imp,fs:13,color:C.err});
  });
  return P.blocks({w:x0*2+3*bw+2*gap,h:y0*2+2*bh+gap,items:it}).replace('</svg>', extra.join('')+'</svg>');
}

/* The three channel models of the course in frames: additive noise, a linear
   filter with additive noise, and a time-variant filter with additive noise.
   The equation of each is the card beside the figure. */
function figModels(v){
  const f = v && v.frame!=null ? v.frame : 0, k = Math.round(f);
  const it = [], y = 130;
  const lab = ['a', 'h(t)', 'h(\\tau;t)'][k];
  it.push({t:'text',x:40,y:y-26,label:'s(t)',tex:true,fs:18,color:C.in});
  it.push({t:'arrow',x1:20,y1:y,x2:150,y2:y});
  it.push({t:'box',x:150,y:y-40,w:170,h:80,label:lab,tex:true,fs:20,color:C.h});
  it.push({t:'arrow',x1:320,y1:y,x2:434,y2:y});
  it.push({t:'box',x:434,y:y-28,w:56,h:56,label:'+',fs:24});
  it.push({t:'arrow',x1:462,y1:20,x2:462,y2:y-28});
  it.push({t:'text',x:474,y:38,label:'n(t)',tex:true,fs:18,anchor:'start'});
  it.push({t:'arrow',x1:490,y1:y,x2:620,y2:y});
  it.push({t:'text',x:580,y:y-26,label:'r(t)',tex:true,fs:18,color:C.out});
  const name = ['attenuation','linear filter','time-variant filter'][k];
  it.push({t:'text',x:235,y:y+70,label:name,fs:14});
  return P.blocks({w:640,h:230,items:it});
}


/* --- course concept map: the nodes form the teaching path, and selecting one
       names the prerequisite it uses and the next question it unlocks. `m` is
       the module id the nodes are keyed on; `k` is the label drawn for it. --- */
const COURSE_PATH = CONTENT.COURSE_PATH = [
  {m:'M1', k:'M2', t:'Signals and systems', label:['Signals and','systems'], s:'Fourier · Hilbert · bandpass',
   dep:'Start here: a message is a signal, and the channel acts on it as a system.',
   add:'Describe a signal by its spectrum, measure its power and bandwidth, and write a bandpass signal through its lowpass equivalent.',
   next:'Module 3 uses the spectrum to move a message to a carrier frequency.'},
  {m:'M2', k:'M3', t:'Amplitude modulation', label:['Amplitude','modulation'], s:'DSB · AM · SSB · VSB',
   dep:'Use the modulation property and the Hilbert transform from Module 2.',
   add:'Put the message on the amplitude of a carrier, find the bandwidth and power of each method, and recover the message.',
   next:'Module 4 puts the message on the angle of the carrier instead.'},
  {m:'M3', k:'M4', t:'Angle modulation', label:['Angle','modulation'], s:'FM · PM · Carson · PLL',
   dep:'Keep the carrier of Module 3 and its spectrum.',
   add:'Vary the frequency or the phase of the carrier, find the spectrum with Bessel functions, and estimate the bandwidth with Carson\'s rule.',
   next:'Module 5 builds the model of the noise that every receiver meets.'},
  {m:'M4', k:'M5', t:'Random processes', label:['Random','processes'], s:'PSD · white · Gaussian',
   dep:'Use probability and the linear systems of Module 2.',
   add:'Describe noise by its autocorrelation and power spectral density, and pass it through a filter.',
   next:'Module 6 adds that noise to every modulation method of Modules 3 and 4.'},
  {m:'M5', k:'M6', t:'Noise in analog systems', label:['Noise in','analog systems'], s:'SNR · threshold · noise figure',
   dep:'Take every modulator of Modules 3 and 4 and the noise model of Module 5.',
   add:'Find the output signal-to-noise ratio of each method, the FM threshold, and the noise figure of a link.',
   next:'The path closes at the question it began with: which method to use, and at what cost.'}
];
/* A node label is drawn over its own disc, with the orbit and a spoke behind it,
   so it carries the halo every figure label carries. */
const MAPHALO = 'paint-order="stroke" stroke="var(--fig-halo,#FFFFFF)"'
  + ' stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"';

function conceptMap(){
  const cx=500, cy=300, R=222, nodeR=78;
  const g=[];
  /* The orbit is cut into one arc between neighbours, each stopping clear of
     the disc it runs into, so nothing drawn crosses a label. */
  const N=COURSE_PATH.length, ang=i=>(-90+i*360/N)*Math.PI/180;
  const gap=Math.asin(Math.min(1,(nodeR+6)/R));
  for(let i=0;i<N;i++){
    const a0=ang(i)+gap, a1=ang(i+1)-gap;
    if(a1<=a0) continue;
    const p0=[cx+R*Math.cos(a0), cy+R*Math.sin(a0)], p1=[cx+R*Math.cos(a1), cy+R*Math.sin(a1)];
    g.push(`<path class="course-orbit" d="M${p0[0].toFixed(1)},${p0[1].toFixed(1)} A${R},${R} 0 0 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)}"/>`);
  }
  g.push(`<circle class="course-core" cx="${cx}" cy="${cy}" r="92"/>`);
  g.push(`<text class="course-core-k" x="${cx}" y="${cy-12}" text-anchor="middle">M1</text>`);
  g.push(`<text class="course-core-t" x="${cx}" y="${cy+20}" text-anchor="middle">orientation</text>`);
  COURSE_PATH.forEach((n,i)=>{
    const a=ang(i);
    const x=cx+R*Math.cos(a), y=cy+R*Math.sin(a);
    const x0=cx+94*Math.cos(a), y0=cy+94*Math.sin(a);
    const x1=cx+(R-nodeR-4)*Math.cos(a), y1=cy+(R-nodeR-4)*Math.sin(a);
    g.push(`<line class="course-spoke" style="--i:${i}" x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}"/>`);
    const lines=n.label||[n.t];
    const title=lines.map((line,j)=>`<text class="course-node-title" ${MAPHALO} x="${x.toFixed(1)}" y="${(y-(lines.length===1?4:18)+j*28).toFixed(1)}" text-anchor="middle">${line}</text>`).join('');
    const idY=y+(lines.length===1?25:40);
    g.push(`<g class="course-node${i===0?' is-active':''}" style="--i:${i}" data-course-node="${n.m}" role="button" tabindex="0" aria-label="${n.k}: ${n.t}" aria-pressed="${i===0?'true':'false'}">
      <circle class="course-node-disc" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${nodeR}"/>
      ${title}
      <text class="course-node-id" ${MAPHALO} x="${x.toFixed(1)}" y="${idY.toFixed(1)}" text-anchor="middle">${n.k}</text>
    </g>`);
  });
  return `<svg class="course-map-svg" viewBox="190 -10 620 620" xmlns="http://www.w3.org/2000/svg" aria-label="Interactive course map. Select a module to read its place in the course." font-family="var(--sans)">${g.join('')}</svg>`;
}

function courseMapPanel(){
  const buttons = COURSE_PATH.map((n,i)=>`<button class="course-path-btn${i===0?' is-active':''}" data-course-node="${n.m}" aria-pressed="${i===0?'true':'false'}">${n.k}</button>`).join('');
  return `<section class="course-map-panel" data-course-map-panel aria-live="polite">
    <p class="course-map-kicker">THE LEARNING PATH <span>01 / ${String(COURSE_PATH.length).padStart(2,'0')}</span></p>
    <h3>${COURSE_PATH[0].t}</h3>
    <p class="course-map-topic">${COURSE_PATH[0].s}</p>
    <div class="course-map-copy"><p><b>Uses.</b> ${COURSE_PATH[0].dep}</p><p><b>Adds.</b> ${COURSE_PATH[0].add}</p><p><b>Leads to.</b> ${COURSE_PATH[0].next}</p></div>
    <div class="course-map-controls" aria-label="Choose a module">${buttons}</div>
    <p class="course-map-hint">Select a node or module label to follow the dependency chain.</p>
  </section>`;
}

const SC = [
/* The cover takes no address. It is left out of `CONTENT.SECTIONS`, and an
   address is derived only for a scene that is declared there. */
{ id:'title', module:'M0', nav:'Title', title:'Communication Systems',
  keywords:'title cover version', steps:0, blocks:[
  {t:'stack', style:'justify-content:center;flex:1;align-items:flex-start', items:[
    {t:'eyebrow', text:'Interactive learning artifact · Modules 1–6'},
    {t:'title', level:1, text:'Communication Systems'},
    {t:'lede', text:'A communication system carries a message across a channel that weakens it, distorts it and adds noise to it. The course studies how a message is put on a carrier, how it is taken off again, and how much noise each method lets through.'},
    {t:'raw', html:()=>`<div style="margin:22px 0 26px;width:1100px;max-width:100%">${figChain()}</div>`}
  ]}
]},
{ id:'m0-system', module:'M0', nav:'A communication system', title:'A communication system',
  objective:'Name the blocks of a communication system before any mathematics.',
  keywords:'communication system source transmitter channel receiver destination message noise transducer',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Orientation'},
  {t:'title', text:'A Communication System'},
  {t:'cols', ratio:'c-7-5', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figSystem,
      caption:'The source produces a message $m(t)$. The receiver gives an estimate $\\hat m(t)$ of it to the destination.'}
  ], right:[
    {t:'note', kind:'def', head:'Definition', html:'A communication system carries a <b>message</b> from a <b>source</b> to a <b>destination</b> that is somewhere else. A microphone or a camera first turns the message into an electrical signal $m(t)$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Three working blocks', html:'The <b>transmitter</b> turns $m(t)$ into a signal $s(t)$ the channel can carry. The <b>channel</b> is the cable, fibre or radio path. The <b>receiver</b> recovers an estimate $\\hat m(t)$.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'The channel is given', html:'We design the transmitter and the receiver. The channel and its noise are given to us, so noise and distortion make $\\hat m(t)$ differ from $m(t)$.'}]}
  ]}
]},
{ id:'m0-history', module:'M0', nav:'A short history', title:'A short history',
  objective:'Place the methods of the course on a timeline of the inventions that made them possible.',
  keywords:'history telegraph morse telephone bell marconi radio triode de forest armstrong superheterodyne fm am broadcasting television transistor telstar satellite',
  budget:'a timeline of ten dated inventions. There is nothing to compute',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 1 · Orientation'},
  {t:'title', text:'A Short History'},
  {t:'fig', frame:true, svg:figHistory,
    caption:'Electrical communication began with the telegraph and the telephone on wires. Radio removed the wire, and the triode made weak signals usable.'},
  {t:'cols', ratio:'c-6-6', left:[
    {t:'note', kind:'def', head:'Wires first', html:'The telegraph sent a binary code of dots and dashes. The telephone sent the voice itself as an analog signal on a pair of wires.'}
  ], right:[
    {t:'reveal', at:1, items:[
      {t:'note', kind:'ok', head:'Radio', html:'AM broadcasting began in $1920$. The superheterodyne receiver and FM, both by Armstrong, are still used in broadcast radio. Modules 3 and 4 study them.'}]}
  ]}
]},
{ id:'m0-problem', module:'M0', nav:'The communication problem', title:'The communication problem',
  objective:'State the question the whole course answers before any machinery is introduced.',
  keywords:'opening analog communication modulation demodulation noise bandwidth power signal to noise ratio',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Orientation'},
  {t:'title', text:'The Communication Problem'},
  {t:'cols', ratio:'c-7-5', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figProblem,
      frames:{labels:['message $m(t)$','modulated $u(t)$','noise $n(t)$','$r(t)=u(t)+n(t)$','output $\\hat m(t)$']},
      caption:'Step through the frames. The modulator puts the message on the envelope of a carrier. The channel adds noise, and the demodulator reads the envelope back.'}
  ], right:[
    {t:'note', kind:'def', head:'The problem', html:'The receiver sees $r(t)=u(t)+n(t)$, where $n(t)$ is noise. It must rebuild the message $m(t)$ as closely as it can.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Three costs', html:'Each modulation method is judged by three numbers: the <b>bandwidth</b> it occupies, the <b>power</b> it transmits, and the <b>signal-to-noise ratio</b> of the message it delivers.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'ok', head:'Main result', html:'No method wins on all three. Frequency modulation can buy a higher output signal-to-noise ratio by occupying more bandwidth. Module 6 makes this exact.'}]}
  ]}
]},
{ id:'m0-modulation', module:'M0', nav:'Carrier modulation', title:'Carrier modulation',
  objective:'Give the two reasons a message is moved to a carrier frequency before it is transmitted.',
  keywords:'modulation carrier frequency translation antenna length wavelength tenth frequency division sharing spectrum',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Orientation'},
  {t:'title', text:'Carrier Modulation'},
  {t:'cols', ratio:'c-7-5', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figShift,
      live:{controls:[{k:'fc', label:'$f_c$', min:30, max:100, step:5, v:60, show:v=>'$'+v+'$ kHz'}]},
      caption:'A message of bandwidth $W=10$ kHz (dashed) and the same message on a carrier at $f_c$ (solid). Moving $f_c$ moves the two copies and keeps their shape.'}
  ], right:[
    {t:'note', kind:'def', head:'Modulation', html:'<b>Modulation</b> changes the amplitude, frequency or phase of a sinusoid, the <b>carrier</b>, in step with the message. The message moves to the band around $f_c$.'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Antenna length', html:'An antenna radiates well only if it is longer than about $\\lambda/10$, where $\\lambda=c/f$. At $1$ MHz, $\\lambda=300$ m, so the antenna is at least $30$ m. A $3$ kHz voice would need $10$ km.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'An FM station transmits at $f_c=100$ MHz.<div class="nsep"></div>What is the shortest antenna that radiates well?',
        ask:{key:'m0-modulation', choices:['$0.3$ m','$3$ m','$30$ m'], answer:0,
          why:'$\\lambda=c/f_c=3\\times10^{8}/10^{8}=3$ m, and $\\lambda/10=0.3$ m.'}}]}
  ]}
]},
{ id:'m0-channels', module:'M0', nav:'Communication channels', title:'Communication channels',
  objective:'Name the physical channels and the impairments each one adds to a signal.',
  keywords:'channel wireline twisted pair coaxial cable optical fibre wireless underwater acoustic storage noise attenuation distortion multipath bandwidth power',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Orientation'},
  {t:'title', text:'Communication Channels'},
  {t:'cols', ratio:'c-7-5', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figChannels,
      caption:'Five kinds of channel. Each line in red names the impairment that dominates it. Every one of them also adds noise.'}
  ], right:[
    {t:'note', kind:'def', head:'Impairments', html:'Every channel adds <b>noise</b>. Most also weaken the signal (<b>attenuation</b>), change the shape of its spectrum (<b>distortion</b>) or deliver it along several paths (<b>multipath</b>).'},
    {t:'reveal', at:1, items:[
      {t:'note', kind:'warn', head:'Two limits', html:'More transmitted power beats the noise, but equipment limits the power. The medium and the electronics limit the <b>bandwidth</b>. These two limits bound every design.'}]},
    {t:'reveal', at:2, items:[
      {t:'note', kind:'def', head:'Given', html:'In seawater a radio wave falls by a factor $e$ every $\\delta=250/\\sqrt{f}$ metres, with $f$ in hertz.<div class="nsep"></div>What is $\\delta$ at $f=10$ kHz?',
        ask:{key:'m0-channels', choices:['$0.25$ m','$2.5$ m','$25$ m'], answer:1,
          why:'$\\delta=250/\\sqrt{10^{4}}=250/100=2.5$ m. Radio dies within metres, so underwater links use sound.'}}]}
  ]}
]},
{ id:'m0-wireless', module:'M0', nav:'Radio channels', title:'Radio channels',
  objective:'Read the radio spectrum by band and name the propagation mode that rules each band.',
  keywords:'wireless radio spectrum bands vlf lf mf hf vhf uhf shf ehf ground wave sky wave ionosphere line of sight rain attenuation',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Orientation'},
  {t:'title', text:'Radio Channels'},
  {t:'fig', frame:true, svg:figBands,
    caption:'The radio spectrum in decades. In VLF the earth and the ionosphere guide the wave. AM radio sits in MF, FM radio and television in VHF and UHF.'},
  {t:'grid', cols:3, gap:'22px 26px', items:[
    [{t:'note', kind:'def', head:'Ground wave', html:'In the MF band the wave follows the curve of the earth. It limits the range of an AM station to about $160$ km.'}],
    [{t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'Sky wave', html:'In the HF band the ionosphere bends the wave back to the ground. At night, AM stations also reach far this way.'}]}],
    [{t:'reveal', at:2, items:[
      {t:'note', kind:'warn', head:'Line of sight', html:'Above about $30$ MHz the wave travels in straight lines. Above $10$ GHz heavy rain adds loss: about $2$ dB/km at $30$ GHz.'}]}]
  ]}
]},
{ id:'m0-models', module:'M0', nav:'Channel models', title:'Mathematical channel models',
  objective:'Write the three channel models the course uses: additive noise, a linear filter, and a time-variant filter.',
  keywords:'channel model additive noise attenuation linear filter convolution impulse response time variant multipath gaussian',
  slide:true, steps:2, blocks:[
  {t:'eyebrow', text:'Module 1 · Orientation'},
  {t:'title', text:'Mathematical Channel Models'},
  {t:'cols', ratio:'c-6-6', fill:true, left:[
    {t:'fig', frame:true, grow:true, svg:figModels,
      frames:{labels:['additive noise','linear filter','time-variant filter']},
      caption:'Step through the three models. Each adds the noise $n(t)$ after the channel has acted on $s(t)$.'}
  ], right:[
    {t:'eq', label:'Additive noise channel', tex:'r(t)=a\\,s(t)+n(t)',
      note:'The factor $a$ is the attenuation. Thermal noise in the receiver is Gaussian, so this is the additive Gaussian noise channel.'},
    {t:'reveal', at:1, items:[
      {t:'eq', label:'Linear filter channel', tex:'r(t)=s(t)\\ast h(t)+n(t)=\\int_{-\\infty}^{\\infty}h(\\tau)\\,s(t-\\tau)\\,\\mathrm{d}\\tau+n(t)',
        note:'A telephone line is a filter with impulse response $h(t)$. Module 2 studies such filters.'}]},
    {t:'reveal', at:2, items:[
      {t:'eq', label:'Time-variant filter channel', tex:'r(t)=\\int_{-\\infty}^{\\infty}h(\\tau;t)\\,s(t-\\tau)\\,\\mathrm{d}\\tau+n(t)',
        note:'$h(\\tau;t)$ is the response at time $t$ to an impulse sent at $t-\\tau$. Multipath radio and underwater channels change with time.'}]}
  ]}
]},
{ id:'m0-apps', module:'M0', nav:'Communication systems around us', title:'Communication systems around us',
  objective:'Show everyday systems that put a message on a carrier.',
  keywords:'applications mobile phone cellular wifi router satellite television optical fibre carrier frequency',
  budget:'A gallery of four photographs, one system each. Each caption names the carrier.',
  slide:true, steps:1, blocks:[
  {t:'eyebrow', text:'Module 1 · Orientation'},
  {t:'title', text:'Communication Systems Around Us'},
  {t:'grid', cols:4, gap:'16px 20px', items:[
      [{t:'fig', svg:()=>photo('phone','A hand holding a smartphone on a city street with a cellular mast behind'), caption:'Mobile phones: the handset and the mast exchange signals on UHF carriers.'}],
      [{t:'fig', svg:()=>photo('wifi','A home wireless router on a shelf with a laptop nearby'), caption:'Wi-Fi: the router transmits on carriers near $2.4$ GHz and $5$ GHz.'}],
      [{t:'fig', svg:()=>photo('satellite','A satellite dish on a rooftop at dusk'), caption:'Satellite television: the dish receives an SHF carrier from a satellite far above the equator.'}],
      [{t:'fig', svg:()=>photo('fibre','Fibre-optic cables plugged into a data-centre panel'), caption:'Optical fibre: the carrier is light at a wavelength of $1550$ nm, a frequency near $193$ THz.'}]
  ]},
  {t:'cols', ratio:'c-6-6', left:[
    {t:'note', kind:'def', head:'One idea in all four', html:'Each system moves its message to a carrier frequency that its channel passes, and moves it back at the receiver.'}
  ], right:[
    {t:'reveal', at:1, items:[
      {t:'note', kind:'def', head:'One set of tools', html:'The spectrum, the modulator, the demodulator and the noise model describe all four. Modules 2 to 6 build these tools.'}]}
  ]}
]},
{ id:'m0-books', module:'M0', nav:'Course textbook', title:'Course textbook',
  objective:'Name the textbook and the courses before and after this one.',
  keywords:'textbook book reference proakis salehi fundamentals communication systems signals and systems probability digital communications',
  budget:'The book cover with its full reference, and the three neighbouring courses.',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 1 · Orientation'},
  {t:'title', text:'Course Textbook'},
  {t:'cols', ratio:'c-4-8', fill:true, left:[
    {t:'fig', svg:()=>cover('book-proakis-salehi','Cover of Fundamentals of Communication Systems, second edition, by John G. Proakis and Masoud Salehi'),
      caption:'<b>Textbook.</b> J. G. Proakis and M. Salehi, <i>Fundamentals of Communication Systems</i>, 2nd ed., Global Edition. Harlow: Pearson, 2015.'}
  ], right:[
    {t:'note', kind:'def', head:'Course coverage', html:'Chapters $1$ to $6$ of the textbook: signals and systems, amplitude modulation, angle modulation, random processes, and the effect of noise on analog systems.'},
    {t:'note', kind:'warn', head:'Before this course', html:'<b>Signals and Systems</b> gives the Fourier transform and convolution. <b>Probability and Random Variables</b> gives the random variable and the Gaussian density.'},
    {t:'note', kind:'ok', head:'After this course', html:'<b>Digital Communications</b> starts at textbook Chapter $7$: sampling, quantization and the transmission of bits through noise.'}
  ]}
]},
{ id:'m0-map', module:'M0', nav:'Course concept map', title:'Course concept map',
  objective:'Give a single mental picture of the dependency structure.',
  keywords:'course map modules overview structure dependencies signals amplitude angle modulation random processes noise',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 1 · Orientation'},
  {t:'title', text:'Course Structure'},
  {t:'cols', ratio:'c-7-5', vcenter:true, left:[
    {t:'fig', svg:conceptMap}
  ], right:[
    {t:'raw', html:courseMapPanel}
  ]}
]},
{ id:'m0-howto', module:'M0', nav:'Using the course artifact', title:'Using the course artifact',
  objective:'Explain modes, controls, the textbook anchors and the fixed conventions.',
  keywords:'help navigation laser board privacy conventions anchors textbook',
  slide:true, steps:0, blocks:[
  {t:'eyebrow', text:'Module 1 · Orientation'},
  {t:'title', text:'Using the Course Artifact'},
  {t:'grid', cols:3, gap:'30px 28px', style:'flex:1;min-height:0;grid-auto-rows:1fr;', items:[
    [{t:'note', kind:'def', head:'Navigation', html:'<kbd>→</kbd> or <kbd>space</kbd> gives the next state, and <kbd>←</kbd> goes back one. <kbd>↑</kbd> and <kbd>↓</kbd> move a whole scene, and <kbd>Home</kbd> returns to the title.'}],
    [{t:'note', kind:'def', head:'Keys', html:'<kbd>M</kbd> map, <kbd>/</kbd> search, <kbd>G</kbd> glossary, <kbd>?</kbd> help. <kbd>P</kbd> laser, <kbd>A</kbd> pen on the slide, <kbd>W</kbd> board, <kbd>D</kbd> light or dark.'}],
    [{t:'note', kind:'def', head:'The laser', html:'<kbd>P</kbd> steps the pointer through three states: off, a red dot, and a dot that leaves ink behind it while the button is held. <kbd>C</kbd> clears the ink and <kbd>T</kbd> holds it until you do.'}],
    [{t:'note', kind:'def', head:'Solutions', html:'Every solution stays hidden until you ask for it.'}],
    [{t:'note', kind:'warn', head:'Textbook anchors', html:'The band above the title gives the course address. An open book and a number such as <b>PS CH3.2.2</b> give the matching section in Proakis and Salehi, <em>Fundamentals of Communication Systems</em>. Course module $3$ is textbook Chapter $3$. Their section numbers differ.'}],
    [{t:'note', kind:'warn', head:'Conventions', html:'$X(f)=\\int x(t)e^{-j2\\pi ft}\\,\\mathrm{d}t$ with $f$ in hertz, and $\\operatorname{sinc}(x)=\\sin(\\pi x)/(\\pi x)$. Noise is white and Gaussian with two-sided density $N_0/2$.'}]
  ]},
  {t:'note', kind:'ok', head:'Privacy and offline use', html:'The artifact is one file. It uses no network and keeps your progress only on this device. <button class="btn" data-act="reset" style="margin-left:14px">Reset progress</button>'}
]}
];
window.SCENES_M0 = SC;
})();
