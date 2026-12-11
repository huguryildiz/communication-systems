/* ==========================================================================
   Module 4 laboratories.

   X · Sums of random variables — the exact density of the average of n
       independent variables against the Gaussian of the same mean and
       variance, and the two tails.

   Every card a laboratory draws follows the slide card language. Nothing is
   imported; the artifact is one file. A laboratory that shows random
   samples draws them from one seeded generator, so a redraw keeps them.
   ========================================================================== */
Object.assign(LABS, (function(){
  const T = LABS.KIT.T, M = LABS.KIT.M, fmt = LABS.KIT.F, GH = LABS.KIT.GH;
  const P = PLOT;
  const N = (v,d=3) => fmt(v,d);
  const TAU = 2*Math.PI;

  const PHONE = () => APP.state.layout === 'phone';
  const legendRow = (...items) => `<div class="legend">${items.join('')}</div>`;
  const L = (c,l,dash)=>`<i class="lg-${c}${dash?' lg-dash':''}">${T(l,false)}</i>`;

  /* The Gaussian density and tail, as in the scenes. */
  const gpdf = (x, m, s) => Math.exp(-(x-m)*(x-m)/(2*s*s))/Math.sqrt(TAU*s*s);
  function Qf(x){
    const z = Math.abs(x)/Math.SQRT2, t = 1/(1+0.5*z);
    const r = t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807
      +t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277)))))))));
    return x >= 0 ? r/2 : 1 - r/2;
  }

  /* Discrete convolution of two arrays. */
  function conv(a, b){
    const out = new Float64Array(a.length + b.length - 1);
    for(let i=0;i<a.length;i++){ const ai = a[i]; if(!ai) continue;
      for(let j=0;j<b.length;j++) out[i+j] += ai*b[j]; }
    return out;
  }

  /* =======================================================================
     X · SUMS OF RANDOM VARIABLES
     Y = (X_1 + ... + X_n)/n. A discrete variable is summed exactly by
     convolving its PMF. The uniform variable on [0, 1] is held on a grid of
     H = 100 cells a unit, each cell a mass, and convolved the same way; its
     tail is then exact to the width of one cell. The threshold sits k
     standard deviations of Y above the mean, so the Gaussian tail is Q(k).
     ======================================================================= */
  const X = (() => {
    const H = 100;
    const VARS = {
      uni: { name:'uniform', m:0.5, v:1/12, step:1/H, lo:0,
             pmf:(()=>{ const a = new Float64Array(H); a.fill(1/H); return a; })(), off:0.5/H },
      bit: { name:'Bernoulli', m:0.2, v:0.16, step:1, lo:0, pmf:Float64Array.from([0.8,0.2]), off:0 },
      die: { name:'die', m:3.5, v:35/12, step:1, lo:1, pmf:Float64Array.from([1,1,1,1,1,1].map(x=>x/6)), off:0 }
    };
    let st = { x:'uni', n:4, k:20 };
    const cache = {};

    /* the PMF of the sum of n copies, cached per variable and n */
    function sumPmf(key, n){
      const id = key+':'+n; if(cache[id]) return cache[id];
      let p = VARS[key].pmf; for(let i=1;i<n;i++) p = conv(p, VARS[key].pmf);
      return (cache[id] = p);
    }

    function draw(root){
      const V = VARS[st.x], n = st.n, k = st.k/10;
      const p = sumPmf(st.x, n);
      const mY = V.m, sY = Math.sqrt(V.v/n), thr = mY + k*sY;
      /* value of the average for cell i, and the exact tail above the threshold */
      const yOf = i => (n*(V.lo + V.off) + i*V.step)/n;
      let tail = 0; for(let i=0;i<p.length;i++) if(yOf(i) > thr + 1e-12) tail += p[i];
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58,r:ph?16:26,t:24,b:40};

      /* the density of Y (a continuous variable) or its PMF (a discrete one) */
      const xr = [Math.min(yOf(0), mY - 4.2*sY), Math.max(yOf(p.length-1), mY + 4.2*sY)];
      const disc = V.step === 1;
      const scale = disc ? 1 : n/V.step;             /* mass of a cell to density */
      let top = gpdf(mY, mY, sY)*(disc ? V.step/n : 1);
      for(let i=0;i<p.length;i++) top = Math.max(top, p[i]*scale);
      const ax = P.Axes({w,h:ph?230:gh(190),xr,yr:[0,1.18*top],xlabel:'y',ylabel:disc ? 'P(Y=y)' : 'f_Y(y)',
        pad,xtarget:6,yticksOverride:[]});
      const gs = disc ? V.step/n : 1;                /* Gaussian density times the lattice step */
      ax.area(y=>gs*gpdf(y, mY, sY), thr, xr[1], {color:P.COL.dec.err});
      ax.curve(y=>gs*gpdf(y, mY, sY), {color:P.COL.mid, width:2, dash:'7 5', n:500});
      if(disc){
        const pts = []; for(let i=0;i<p.length;i++) if(p[i] > 1e-6) pts.push([yOf(i), p[i]]);
        ax.stem(pts.filter(([y])=>y<=thr+1e-12), {color:P.COL.in});
        ax.stem(pts.filter(([y])=>y>thr+1e-12), {color:P.COL.err});
      } else {
        const fy = y => { const i = Math.round((n*y - n*(V.lo + V.off))/V.step); return i>=0 && i<p.length ? p[i]*scale : 0; };
        ax.curve(fy, {color:P.COL.in, width:2.4, n:600});
      }
      ax.vline(thr, {color:P.COL.err, dash:'5 4'});

      /* the tail against k, on a log scale: exact (stems) and Q(k) (dashed) */
      const bx = P.Axes({w,h:ph?230:gh(150),xr:[0,3.2],yr:[-4,-1e-6],xlabel:'k',ylabel:'P(Y>m+k\\sigma_Y)',
        pad,xstep:0.5,yticksOverride:[-4,-3,-2,-1],ytickfmt:P.decade});
      bx.curve(x=>Math.log10(Math.max(1e-9, Qf(x))), {color:P.COL.mid, width:2, dash:'7 5', n:300});
      const pts = [];
      for(let j=0;j<=6;j++){ const kk = j/2, t2 = mY + kk*sY; let s = 0;
        for(let i=0;i<p.length;i++) if(yOf(i) > t2 + 1e-12) s += p[i];
        if(s > 1e-4) pts.push([kk, Math.log10(s)]); }
      pts.forEach(([x,y])=>bx.poly([[x,-4],[x,y]], {color:P.COL.in, width:2}));
      pts.forEach(([x,y])=>bx.point(x, y, {color:P.COL.in, r:4}));
      bx.vline(k, {color:P.COL.err, dash:'5 4'});

      const lg1 = `${L('in', disc ? '\\text{exact PMF}' : '\\text{exact density}')}${L('mid','\\text{Gaussian}',true)}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div>`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div><div class="plot-wrap">${bx.svg()}</div>`;

      const eqs = { uni:'X\\sim\\text{uniform on }[0,1]:\\ m=0.5,\\ \\sigma^2=\\tfrac1{12}',
                    bit:'P(X=1)=0.2:\\ m=0.2,\\ \\sigma^2=0.16',
                    die:'X\\in\\{1,\\dots,6\\}:\\ m=3.5,\\ \\sigma^2=\\tfrac{35}{12}' };
      root.querySelector('.lab-eq').innerHTML = T(eqs[st.x], true);

      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Mean $E[Y]$</dt><dd>${N(mY,4)}</dd></div>
        <div><dt>Variance $\\sigma^2/n$</dt><dd>${N(sY*sY,4)}</dd></div>
        <div><dt>Exact $P(Y>m+k\\sigma_Y)$</dt><dd>${tail < 1e-4 ? tail.toExponential(2) : N(tail,4)}</dd></div>
        <div><dt>Gaussian $Q(k)$</dt><dd>${N(Qf(k),4)}</dd></div>`);

      const head = st.x==='bit' ? 'A skewed variable' : n===1 ? 'One term' : 'The average';
      const body = st.x==='bit'
        ? 'A bit is $1$ only $20\\,\\%$ of the time, so the sum leans to one side. Its tail reaches $Q(k)$ only for large $n$.'
        : n===1
        ? 'With one term the density is the variable itself. Raise $n$ and watch it take the Gaussian shape.'
        : `The average keeps the mean and divides the variance by $n=${n}$. Its density is close to the Gaussian, but its far tail is not.`;
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${head}</span>${body}</div>`);

      root.querySelector('[data-out="n"]').textContent = String(n);
      root.querySelector('[data-out="k"]').textContent = N(k, 2);
      root.querySelectorAll('[data-seg]').forEach(b=>
        b.setAttribute('aria-pressed', String(b.dataset.val===st[b.dataset.seg])));
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Variable <span class="seg">
                <button data-seg="x" data-val="uni">uniform</button>
                <button data-seg="x" data-val="bit">Bernoulli</button>
                <button data-seg="x" data-val="die">die</button></span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Number of terms $n$</span> <span class="val" data-out="n">4</span></label>
                <input type="range" data-v="n" min="1" max="30" step="1" value="4"></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Threshold $k$, in $\\sigma_Y$</span> <span class="val" data-out="k">2</span></label>
                <input type="range" data-v="k" min="5" max="30" step="5" value="20"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('input', e=>{ const k=e.target.dataset.v; if(!k) return;
        st[k]=parseInt(e.target.value,10); draw(root); });
      root.addEventListener('click', e=>{ const b=e.target.closest('[data-seg]'); if(!b) return;
        st[b.dataset.seg]=b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* A seeded uniform generator, as in the scenes. */
  function rng(seed){ let a = seed>>>0;
    return () => { a = (a + 0x6D2B79F5)>>>0; let t = a;
      t = Math.imul(t ^ (t>>>15), t | 1); t ^= t + Math.imul(t ^ (t>>>7), t | 61);
      return ((t ^ (t>>>14))>>>0)/4294967296; }; }

  /* =======================================================================
     Y · ENSEMBLE AVERAGES
     Four processes built on cos(2 pi t), f0 = 1 Hz, over t in [0, 2] s:
       phase  cos(2 pi t + Theta), Theta uniform on [0, 2 pi)
       half   cos(2 pi t + Theta), Theta uniform on [0, pi)
       amp    A cos(2 pi t + Theta), A uniform on [0, 2], Theta on [0, 2 pi)
       cyclo  A cos(2 pi t), A uniform on [0, 2], no random phase
     The first M of 500 seeded outcomes form the ensemble. The estimated
     mean at each t, and the estimated R(t1, t1 - tau), are averages over
     those M sample functions; the exact functions are drawn dashed.
     ======================================================================= */
  const Y = (() => {
    const MAX = 500, r = rng(404);
    const OUT = Array.from({length:MAX}, () => ({ a:r(), p:r() }));
    const PROC = {
      phase:{ A:o=>1,     th:o=>TAU*o.p,     m:t=>0,                              R:(t1,t2)=>0.5*Math.cos(TAU*(t1-t2)),
              eq:'X(t)=\\cos(2\\pi t+\\Theta),\\ \\Theta\\in[0,2\\pi)' },
      half: { A:o=>1,     th:o=>Math.PI*o.p, m:t=>-(2/Math.PI)*Math.sin(TAU*t),   R:(t1,t2)=>0.5*Math.cos(TAU*(t1-t2)),
              eq:'X(t)=\\cos(2\\pi t+\\Theta),\\ \\Theta\\in[0,\\pi)' },
      amp:  { A:o=>2*o.a, th:o=>TAU*o.p,     m:t=>0,                              R:(t1,t2)=>(2/3)*Math.cos(TAU*(t1-t2)),
              eq:'X(t)=A\\cos(2\\pi t+\\Theta),\\ A\\in[0,2]' },
      cyclo:{ A:o=>2*o.a, th:o=>0,           m:t=>Math.cos(TAU*t),                R:(t1,t2)=>(4/3)*Math.cos(TAU*t1)*Math.cos(TAU*t2),
              eq:'X(t)=A\\cos 2\\pi t,\\ A\\in[0,2]' }
    };
    let st = { x:'phase', M:50, t1:25 };

    function draw(root){
      const Pc = PROC[st.x], nM = st.M, t1 = st.t1/100;
      const ens = OUT.slice(0, nM).map(o=>({A:Pc.A(o), th:Pc.th(o)}));
      const x = (e, t) => e.A*Math.cos(TAU*t + e.th);
      const mHat = t => ens.reduce((s,e)=>s + x(e,t), 0)/nM;
      const RHat = tau => ens.reduce((s,e)=>s + x(e,t1)*x(e,t1-tau), 0)/nM;
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58,r:ph?16:26,t:24,b:40};

      /* sample functions, the estimated mean and the exact mean */
      const ax = P.Axes({w,h:ph?230:gh(185),xr:[0,2],yr:[-2.3,2.3],xlabel:'t\\;(\\text{s})',ylabel:'x(t)',
        pad,xstep:0.5,yticksOverride:[-2,-1,1,2]});
      ens.slice(0, 6).forEach(e=>ax.curve(t=>x(e,t), {color:P.COL.in, width:1.5, opacity:0.4, n:300}));
      ax.curve(Pc.m, {color:P.COL.mid, width:2, dash:'7 5', n:300});
      ax.curve(mHat, {color:P.COL.mid, width:2.8, n:300});
      ax.vline(t1, {color:P.COL.err, dash:'5 4'});

      /* the autocorrelation at t1 against tau */
      const bx = P.Axes({w,h:ph?230:gh(150),xr:[-1,1],yr:[-1.6,1.6],xlabel:'\\tau\\;(\\text{s})',ylabel:'R_X(t_1,t_1-\\tau)',
        pad,xstep:0.5,yticksOverride:[-1,1]});
      bx.curve(tau=>Pc.R(t1, t1-tau), {color:P.COL.mid, width:2, dash:'7 5', n:300});
      bx.curve(RHat, {color:P.COL.mid, width:2.8, n:300});

      const lg1 = `${L('in','\\text{sample functions}')}${L('mid','\\text{estimate}')}${L('mid','\\text{exact}',true)}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div>`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div><div class="plot-wrap">${bx.svg()}</div>`;
      root.querySelector('.lab-eq').innerHTML = T(Pc.eq, true);

      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Estimate $\\hat m_X(t_1)$</dt><dd>${N(mHat(t1),3)}</dd></div>
        <div><dt>Exact $m_X(t_1)$</dt><dd>${N(Pc.m(t1),3)}</dd></div>
        <div><dt>Estimate $\\hat R_X(t_1,t_1)$</dt><dd>${N(RHat(0),3)}</dd></div>
        <div><dt>Exact $E[X^2(t_1)]$</dt><dd>${N(Pc.R(t1,t1),3)}</dd></div>`);

      const msg = {
        phase:['Mean zero at every time','A full-range phase spreads the sample functions evenly. The mean is $0$ and $R_X$ depends only on $\\tau$.'],
        half: ['The mean moves','A phase on $[0,\\pi)$ leaves the mean $-\\tfrac2\\pi\\sin 2\\pi t$. Move $t_1$ and watch $m_X(t_1)$ change.'],
        amp:  ['A random height','The amplitude scales the autocorrelation by $E[A^2]=\\tfrac43$. The power is $\\tfrac23$ at every time.'],
        cyclo:['No random phase','The peaks line up, so the mean is $\\cos 2\\pi t$ and $R_X$ depends on $t_1$. Move $t_1$ to see it.']
      }[st.x];
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${msg[0]}</span>${msg[1]}</div>`);

      root.querySelector('[data-out="M"]').textContent = String(nM);
      root.querySelector('[data-out="t1"]').textContent = N(t1, 2);
      root.querySelectorAll('[data-seg]').forEach(b=>
        b.setAttribute('aria-pressed', String(b.dataset.val===st[b.dataset.seg])));
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Process <span class="seg">
                <button data-seg="x" data-val="phase">phase</button>
                <button data-seg="x" data-val="half">half phase</button>
                <button data-seg="x" data-val="amp">amplitude</button>
                <button data-seg="x" data-val="cyclo">no phase</button></span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Sample functions $M$</span> <span class="val" data-out="M">50</span></label>
                <input type="range" data-v="M" min="10" max="500" step="10" value="50"></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Time $t_1$, s</span> <span class="val" data-out="t1">0.25</span></label>
                <input type="range" data-v="t1" min="0" max="200" step="5" value="25"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('input', e=>{ const k=e.target.dataset.v; if(!k) return;
        st[k]=parseInt(e.target.value,10); draw(root); });
      root.addEventListener('click', e=>{ const b=e.target.closest('[data-seg]'); if(!b) return;
        st[b.dataset.seg]=b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     Z · TIME AND ENSEMBLE AVERAGES
     Four processes on f0 = 1 Hz:
       phase  cos(2 pi t + Theta), Theta uniform on [0, 2 pi)
       level  X(t) = A, A uniform on [0, 2]
       four   cos(2 pi t + Theta), Theta one of 0, pi/2, pi, 3 pi/2
       two    cos(2 pi t + Theta), Theta one of 0, pi
     One of eight seeded sample functions is averaged over [0, T]: its mean
     and its time-average autocorrelation <x(t + tau) x(t)>. These are set
     against the ensemble mean and the ensemble autocorrelation, averaged
     over one period for the two-phase process, which is not WSS.
     ======================================================================= */
  const Z = (() => {
    const r = rng(505), U = Array.from({length:8}, r);
    const PROC = {
      phase:{ x:(k,t)=>Math.cos(TAU*t + TAU*U[k]),               m:0, R:tau=>0.5*Math.cos(TAU*tau), erg:true,
              eq:'\\cos(2\\pi t+\\Theta),\\ \\Theta\\in[0,2\\pi)' },
      level:{ x:(k,t)=>2*U[k],                                    m:1, R:tau=>4/3,                    erg:false,
              eq:'X(t)=A,\\ A\\in[0,2]' },
      four: { x:(k,t)=>Math.cos(TAU*t + (k%4)*Math.PI/2),         m:0, R:tau=>0.5*Math.cos(TAU*tau), erg:true,
              eq:'\\cos(2\\pi t+\\Theta),\\ \\Theta\\in\\{0,\\tfrac\\pi2,\\pi,\\tfrac{3\\pi}2\\}' },
      two:  { x:(k,t)=>Math.cos(TAU*t + (k%2)*Math.PI),           m:0, R:tau=>0.5*Math.cos(TAU*tau), erg:true,
              eq:'\\cos(2\\pi t+\\Theta),\\ \\Theta\\in\\{0,\\pi\\}' }
    };
    let st = { x:'phase', k:1, T:10 };

    function draw(root){
      const Pc = PROC[st.x], k = st.k - 1, Tl = st.T, n = 2000, dt = Tl/n;
      const xs = Array.from({length:n}, (_,i)=>Pc.x(k, (i+0.5)*dt));
      const tavg0 = xs.reduce((s,v)=>s+v, 0)/n, tavg = Math.abs(tavg0) < 5e-4 ? 0 : tavg0;   /* print a rounding residue as 0 */
      /* the time-average autocorrelation over [0, T - tau] */
      const Rt = tau => { const m = Math.round(Math.abs(tau)/dt); if(m >= n) return NaN; let s = 0;
        for(let i=0;i<n-m;i++) s += xs[i]*xs[i+m]; return s/(n-m); };
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58,r:ph?16:26,t:24,b:40};

      const ax = P.Axes({w,h:ph?230:gh(175),xr:[0,Tl],yr:[-1.4,2.4],xlabel:'t\\;(\\text{s})',ylabel:'x(t)',
        pad,xtarget:6,yticksOverride:[-1,1,2]});
      const np = Math.min(n, 1200);
      ax.curve(t=>Pc.x(k, t), {color:P.COL.in, width:1.6, opacity:0.55, n:np});
      ax.curve(t=>{ if(t < 0.05) return NaN; const m = Math.max(1, Math.round(t/dt)); let s = 0;
        for(let i=0;i<m && i<n;i++) s += xs[i]; return s/Math.min(m,n); }, {color:P.COL.mid, width:2.6, n:300});
      ax.curve(()=>Pc.m, {color:P.COL.mid, width:2, dash:'7 5', n:10});

      const bx = P.Axes({w,h:ph?230:gh(150),xr:[-1,1],yr:[-1,Math.max(1.8, 1.15*Rt(0))],xlabel:'\\tau\\;(\\text{s})',ylabel:'R(\\tau)',
        pad,xstep:0.5,yticksOverride:[-0.5,0.5,1,1.5]});
      bx.curve(Pc.R, {color:P.COL.mid, width:2, dash:'7 5', n:200});
      bx.curve(Rt, {color:P.COL.mid, width:2.6, n:200});

      const lg1 = `${L('in','x_k(t)')}${L('mid','\\text{time average}')}${L('mid','\\text{ensemble}',true)}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div>`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div><div class="plot-wrap">${bx.svg()}</div>`;
      root.querySelector('.lab-eq').innerHTML = T(Pc.eq, true);

      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Time average $\\langle x\\rangle$</dt><dd>${N(tavg,3)}</dd></div>
        <div><dt>Ensemble mean $m_X$</dt><dd>${N(Pc.m,3)}</dd></div>
        <div><dt>Time $\\langle x^2\\rangle$</dt><dd>${N(Rt(0),3)}</dd></div>
        <div><dt>Ensemble $R_X(0)$</dt><dd>${N(Pc.R(0),3)}</dd></div>`);

      const msg = {
        phase:['Ergodic','Every sample function averages to $0=m_X$ and its time autocorrelation tends to $R_X(\\tau)$.'],
        level:['Not ergodic','Each sample function is a constant $a$. Its time average is $a$, not $m_X=1$, however long $T$ is.'],
        four: ['Ergodic','Four phases are enough for a WSS process. Each time average matches the ensemble.'],
        two:  ['Not WSS','The time averages look right, but the ensemble $R_X$ depends on $t_1+t_2$. The dashed curve is its average over a period.']
      }[st.x];
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${msg[0]}</span>${msg[1]}</div>`);

      root.querySelector('[data-out="k"]').textContent = String(st.k);
      root.querySelector('[data-out="T"]').textContent = String(Tl);
      root.querySelectorAll('[data-seg]').forEach(b=>
        b.setAttribute('aria-pressed', String(b.dataset.val===st[b.dataset.seg])));
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Process <span class="seg">
                <button data-seg="x" data-val="phase">phase</button>
                <button data-seg="x" data-val="level">level</button>
                <button data-seg="x" data-val="four">4 phases</button>
                <button data-seg="x" data-val="two">2 phases</button></span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Sample function $k$</span> <span class="val" data-out="k">1</span></label>
                <input type="range" data-v="k" min="1" max="8" step="1" value="1"></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Record length $T$, s</span> <span class="val" data-out="T">10</span></label>
                <input type="range" data-v="T" min="2" max="40" step="1" value="10"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('input', e=>{ const k=e.target.dataset.v; if(!k) return;
        st[k]=parseInt(e.target.value,10); draw(root); });
      root.addEventListener('click', e=>{ const b=e.target.closest('[data-seg]'); if(!b) return;
        st[b.dataset.seg]=b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     U · A PROCESS THROUGH A FILTER
     Three inputs of power 1, frequencies in kHz and lags in ms:
       flat   S_X = 1/(2W) on |f| < W, W = 2 kHz;  R_X = sinc(2W tau)
       expo   R_X = e^{-|tau|/t0}, corner 1/(2 pi t0) = 0.5 kHz
       bits   R_X = tri(tau/Tb), Tb = 1 ms;          S_X = Tb sinc^2(f Tb)
     Three filters with one frequency fc:
       rc     |H|^2 = 1/(1 + (f/fc)^2)
       lpf    |H|^2 = 1 on |f| < fc
       comb   H = 1 + e^{-j 2 pi f T}, T = 1/(2 fc): |H|^2 = 2 + 2 cos 2 pi f T
     S_Y and R_Y are computed on a grid of f in [-40, 40] kHz. The comb's
     output power is exact, 2 R_X(0) + 2 R_X(T), since it passes the tails.
     ======================================================================= */
  const U = (() => {
    const sincf = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI*x)/(Math.PI*x);
    const t0 = 1/(TAU*0.5);
    const IN = {
      flat:{ S:f=>Math.abs(f) < 2 ? 0.25 : 0, R:t=>sincf(4*t), eq:'S_X(f)=\\tfrac14,\\ |f|<2\\ \\text{kHz}' },
      expo:{ S:f=>2*t0/(1 + Math.pow(TAU*f*t0, 2)), R:t=>Math.exp(-Math.abs(t)/t0), eq:'R_X(\\tau)=e^{-|\\tau|/\\tau_0}' },
      bits:{ S:f=>sincf(f)*sincf(f), R:t=>Math.max(0, 1 - Math.abs(t)), eq:'S_X(f)=T_b\\,\\mathrm{sinc}^2(fT_b)' }
    };
    const FIL = {
      rc:  { H2:(f,fc)=>1/(1 + (f/fc)*(f/fc)), name:'RC lowpass' },
      lpf: { H2:(f,fc)=>Math.abs(f) < fc ? 1 : 0, name:'ideal lowpass' },
      comb:{ H2:(f,fc)=>2 + 2*Math.cos(TAU*f/(2*fc)), name:'delay and add' }
    };
    const DF = 0.01, F = Array.from({length:8001}, (_,i)=>-40 + i*DF);
    let st = { x:'flat', h:'rc', fc:10 };

    function draw(root){
      const I = IN[st.x], Fl = FIL[st.h], fc = st.fc/10;
      const SY = F.map(f=>I.S(f)*Fl.H2(f, fc));
      const PY = st.h === 'comb' ? 2*I.R(0) + 2*I.R(1/(2*fc)) : SY.reduce((s,v)=>s+v, 0)*DF;
      /* the delay-and-add output has R_Y = 2R_X(tau) + R_X(tau+T) + R_X(tau-T) in closed form, so R_Y(0) = P_Y exactly */
      const Td = 1/(2*fc);
      const RY = st.h === 'comb' ? (tau => 2*I.R(tau) + I.R(tau + Td) + I.R(tau - Td))
        : (tau => { let s = 0; for(let i=0;i<F.length;i++) if(SY[i]) s += SY[i]*Math.cos(TAU*F[i]*tau); return s*DF; });
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58,r:ph?16:26,t:24,b:40};

      let top = 0; for(let i=0;i<F.length;i+=5){ const f = F[i]; if(Math.abs(f) <= 4) top = Math.max(top, I.S(f), SY[i], Fl.H2(f, fc)); }
      const ax = P.Axes({w,h:ph?230:gh(175),xr:[-4,4],yr:[0,1.15*top],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{spectrum}',
        pad,xstep:1,yticksOverride:[]});
      ax.curve(f=>Fl.H2(f, fc), {color:P.COL.h, width:1.8, n:800});
      ax.curve(I.S, {color:P.COL.in, width:2, dash:'7 5', n:800});
      ax.curve(f=>I.S(f)*Fl.H2(f, fc), {color:P.COL.out, width:2.6, n:800});

      const rmax = Math.max(1, RY(0));
      const bx = P.Axes({w,h:ph?230:gh(150),xr:[-3,3],yr:[-0.6*rmax,1.15*rmax],xlabel:'\\tau\\;(\\text{ms})',ylabel:'R(\\tau)',
        pad,xstep:1,yticksOverride:[]});
      bx.curve(I.R, {color:P.COL.in, width:2, dash:'7 5', n:300});
      bx.curve(RY, {color:P.COL.out, width:2.6, n:150});

      const lg1 = `${L('in','S_X',true)}${L('h','|H|^2')}${L('out','S_Y')}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div>`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div><div class="plot-wrap">${bx.svg()}</div>`;
      root.querySelector('.lab-eq').innerHTML = T(I.eq, true);

      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Input power $R_X(0)$</dt><dd>${N(1,3)}</dd></div>
        <div><dt>Output power $\\int S_Y\\,df$</dt><dd>${N(PY,3)}</dd></div>
        <div><dt>$|H(0)|^2$</dt><dd>${N(Fl.H2(0, fc),3)}</dd></div>
        <div><dt>Gain $10\\log_{10}(P_Y/P_X)$</dt><dd>${N(10*Math.log10(PY),2)} dB</dd></div>`);

      const msg = st.h === 'comb'
        ? ['Cross terms','The delayed copy adds $2R_X(T)$ to the power. The notches of $|H|^2$ sit at odd multiples of $f_c$.']
        : st.h === 'lpf'
        ? ['A sharp cut','Only the part of $S_X$ inside $|f|<f_c$ survives. Its area is the output power.']
        : ['A gentle cut','The RC filter lets some power through at every frequency. $R_Y(\\tau)$ is wider than $R_X(\\tau)$.'];
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${msg[0]}</span>${msg[1]}</div>`);

      root.querySelector('[data-out="fc"]').textContent = N(fc, 1);
      root.querySelectorAll('[data-seg]').forEach(b=>
        b.setAttribute('aria-pressed', String(b.dataset.val===st[b.dataset.seg])));
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Input <span class="seg">
                <button data-seg="x" data-val="flat">flat band</button>
                <button data-seg="x" data-val="expo">exponential</button>
                <button data-seg="x" data-val="bits">bits</button></span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label>Filter <span class="seg">
                <button data-seg="h" data-val="rc">RC</button>
                <button data-seg="h" data-val="lpf">lowpass</button>
                <button data-seg="h" data-val="comb">delay and add</button></span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Frequency $f_c$, kHz</span> <span class="val" data-out="fc">1</span></label>
                <input type="range" data-v="fc" min="2" max="30" step="1" value="10"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('input', e=>{ const k=e.target.dataset.v; if(!k) return;
        st[k]=parseInt(e.target.value,10); draw(root); });
      root.addEventListener('click', e=>{ const b=e.target.closest('[data-seg]'); if(!b) return;
        st[b.dataset.seg]=b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* Seeded Gaussian draws by Box-Muller. */
  function gauss(seed, n){ const r = rng(seed), out = [];
    while(out.length < n){ const u = Math.max(1e-12, r()), v = r(), R = Math.sqrt(-2*Math.log(u));
      out.push(R*Math.cos(TAU*v), R*Math.sin(TAU*v)); }
    return out.slice(0, n); }

  /* =======================================================================
     O · FILTERED WHITE NOISE
     White Gaussian noise of density N0/2 through an ideal lowpass filter of
     bandwidth W is built as a sum of sinusoids on a grid of spacing
     df near 20 Hz (W/K, so K lines fill W exactly): each component at f_k = (k - 1/2) df has Gaussian cosine and
     sine weights of variance N0 df, so the components carry N0 df each and
     N0 W in all. One record of 50 ms, sampled at 40 kHz, gives the
     histogram and the time-average autocorrelation.
     ======================================================================= */
  const O = (() => {
    const DF = 20, FS = 40000, NS = 2000, KMAX = 250;
    const G = gauss(606, 2*KMAX);
    let st = { n0:10, W:20 };

    function draw(root){
      const n0h = st.n0/10*1e-8, W = st.W*250, K = Math.round(W/DF), df = W/K;   /* K lines spaced df fill exactly W */
      const sd = Math.sqrt(2*n0h*df);       /* N0 df = 2 (N0/2) df */
      const y = new Float64Array(NS);
      for(let k=0;k<K;k++){ const f = (k + 0.5)*df, a = sd*G[2*k], b = sd*G[2*k+1];
        for(let i=0;i<NS;i++){ const ph = TAU*f*i/FS; y[i] += a*Math.cos(ph) + b*Math.sin(ph); } }
      const PY = 2*n0h*W, s = Math.sqrt(PY);
      let pw = 0, out = 0; for(let i=0;i<NS;i++){ pw += y[i]*y[i]; if(Math.abs(y[i]) > 2*s) out++; }
      pw /= NS;
      const Rt = tau => { const m = Math.round(Math.abs(tau)*1e-3*FS); let a = 0; for(let i=0;i<NS-m;i++) a += y[i]*y[i+m]; return a/(NS-m); };
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58,r:ph?16:26,t:24,b:40};

      /* the first 10 ms of the record, in mV, with the 2 sigma lines */
      const sc = 1e3, lim = 4.2*s*sc;
      const ax = P.Axes({w,h:ph?230:gh(170),xr:[0,10],yr:[-lim,lim],xlabel:'t\\;(\\text{ms})',ylabel:'y(t)\\;(\\text{mV})',
        pad,xstep:2,yticksOverride:[]});
      ax.poly(Array.from({length:400}, (_,i)=>[i/40, y[i]*sc]), {color:P.COL.noise, width:1.4});
      ax.curve(()=>2*s*sc, {color:P.COL.err, width:1.4, dash:'5 4', n:10});
      ax.curve(()=>-2*s*sc, {color:P.COL.err, width:1.4, dash:'5 4', n:10});
      ax.note(9.9, 3.3*s*sc, '+2\\sigma', {tex:true, anchor:'end', color:P.COL.err, fs:14});
      ax.note(9.9, -3.3*s*sc, '-2\\sigma', {tex:true, anchor:'end', color:P.COL.err, fs:14});

      /* the autocorrelation: time average against N0 W sinc(2 W tau) */
      const bx = P.Axes({w,h:ph?230:gh(150),xr:[-2,2],yr:[-0.35*PY*1e4,1.2*PY*1e4],xlabel:'\\tau\\;(\\text{ms})',ylabel:'R_Y(\\tau)\\;(10^{-4}\\,\\text{W})',
        pad,xstep:0.5,yticksOverride:[]});
      bx.curve(t=>{ const x = 2*W*t*1e-3; return PY*1e4*(Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI*x)/(Math.PI*x)); }, {color:P.COL.out, width:2, dash:'7 5', n:400});
      bx.curve(t=>Rt(t)*1e4, {color:P.COL.out, width:2.6, n:161});

      const lg1 = `${L('out','\\text{time average}')}${L('out','N_0W\\,\\mathrm{sinc}(2W\\tau)',true)}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div><div class="plot-wrap">${bx.svg()}</div>${legendRow(lg1)}`
        : `<div class="plot-wrap">${ax.svg()}</div><div class="plot-wrap">${bx.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div>`;
      root.querySelector('.lab-eq').innerHTML = T('P_Y=N_0W,\\qquad R_Y(\\tau)=N_0W\\,\\mathrm{sinc}(2W\\tau)', true);

      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Exact $N_0W$, mW</dt><dd>${N(PY*1e3,4)}</dd></div>
        <div><dt>Measured power, mW</dt><dd>${N(pw*1e3,4)}</dd></div>
        <div><dt>Beyond $\\pm2\\sigma$</dt><dd>${N(out/NS,3)}</dd></div>
        <div><dt>Gaussian $2Q(2)$</dt><dd>0.0455</dd></div>`);
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">Uncorrelated samples</span>The zeros of $R_Y$ sit at multiples of $1/(2W)=${N(1e3/(2*W),3)}$ ms. Samples that far apart are independent.</div>`);

      root.querySelector('[data-out="n0"]').textContent = N(st.n0/10, 1);
      root.querySelector('[data-out="W"]').textContent = N(W/1e3, 2);
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label><span>Density $N_0/2$, $10^{-8}$ W/Hz</span> <span class="val" data-out="n0">1</span></label>
                <input type="range" data-v="n0" min="5" max="30" step="1" value="10"></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Bandwidth $W$, kHz</span> <span class="val" data-out="W">5</span></label>
                <input type="range" data-v="W" min="2" max="20" step="1" value="20"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('input', e=>{ const k=e.target.dataset.v; if(!k) return;
        st[k]=parseInt(e.target.value,10); draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     I · BANDPASS NOISE
     Bandpass noise of density S_n(f) about fc = 10 kHz, W = 1 kHz, with
     N0/2 = 1 (in units of 10^-8 W/Hz). Three shapes of the upper band,
     S+(d) at f = fc + d:
       sym    1 for |d| < W            (H1)
       one    1 for 0 < d < W          (H2)
       slope  (d + W)/(2W) for |d| < W
     The noise is a sum of components at fc + d_k, d_k on a 20 Hz grid. A
     component carries power 2 S+(d_k) df; its cosine and sine weights a, b
     give n_I = a cos 2 pi d t + b sin 2 pi d t and n_Q = a sin 2 pi d t -
     b cos 2 pi d t, the parts of n(t) = n_I cos - n_Q sin.
     ======================================================================= */
  const I = (() => {
    const W = 1, fc = 10, DF = 0.02, K = 100, G = gauss(707, 2*K);
    const D = Array.from({length:K}, (_,k)=>-W + (k + 0.5)*DF);
    const SH = {
      sym:  { S:d=>Math.abs(d) < W ? 1 : 0,                 name:'symmetric band', sym:true },
      one:  { S:d=>d > 0 && d < W ? 1 : 0,                  name:'one-sided band', sym:false },
      slope:{ S:d=>Math.abs(d) < W ? (d + W)/(2*W) : 0,     name:'sloped band',    sym:false }
    };
    let st = { x:'sym' };

    function draw(root){
      const Sh = SH[st.x];
      const amp = D.map((d,k)=>{ const sd = Math.sqrt(2*Sh.S(d)*DF); return [sd*G[2*k], sd*G[2*k+1]]; });
      const nI = t => { let s = 0; for(let k=0;k<K;k++){ const [a,b] = amp[k]; if(!a && !b) continue; const p = TAU*D[k]*t; s += a*Math.cos(p) + b*Math.sin(p); } return s; };
      const nQ = t => { let s = 0; for(let k=0;k<K;k++){ const [a,b] = amp[k]; if(!a && !b) continue; const p = TAU*D[k]*t; s += a*Math.sin(p) - b*Math.cos(p); } return s; };
      /* exact powers: twice the area of the upper band */
      let Pn = 0; for(let i=0;i<2000;i++){ const d = -W + (i + 0.5)*W/1000; Pn += 2*Sh.S(d)*W/1000; }
      /* measured powers over one 50 ms record, sampled every 0.1 ms */
      let pI = 0, pQ = 0; const M0 = 500; for(let i=0;i<M0;i++){ const t = i*0.1; const a = nI(t), b = nQ(t); pI += a*a; pQ += b*b; }
      pI /= M0; pQ /= M0;
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58,r:ph?16:26,t:24,b:40};

      /* n(t) over 3 ms and its envelope */
      const lim = 3.6*Math.sqrt(Pn);
      const ax = P.Axes({w,h:ph?230:gh(170),xr:[0,3],yr:[-lim,lim],xlabel:'t\\;(\\text{ms})',ylabel:'n(t)',pad,xstep:0.5,yticksOverride:[]});
      ax.curve(t=>nI(t)*Math.cos(TAU*fc*t) - nQ(t)*Math.sin(TAU*fc*t), {color:P.COL.noise, width:1.2, n:1400});
      ax.curve(t=>Math.hypot(nI(t), nQ(t)), {color:P.COL.mid, width:2.4, n:300});

      /* the shifted copies on |f| < 2W and their sum on |f| < W */
      const bx = P.Axes({w,h:ph?230:gh(150),xr:[-2,2],yr:[0,2.5],xlabel:'f\\;(\\text{kHz})',ylabel:'S(f)\\;(N_0/2)',pad,xstep:0.5,yticksOverride:[1,2]});
      bx.curve(f=>Sh.S(f), {color:P.COL.in, width:1.8, dash:'7 5', n:800});
      bx.curve(f=>Sh.S(-f), {color:P.COL.in, width:1.8, dash:'3 4', n:800});
      bx.area(f=>Math.abs(f) < W ? Sh.S(f) + Sh.S(-f) : 0, -W, W, {color:P.COL.dec.mid});
      bx.curve(f=>Math.abs(f) < W ? Sh.S(f) + Sh.S(-f) : 0, {color:P.COL.mid, width:2.6, n:800});

      const lg1 = `${L('in','S_n(f+f_c)',true)}${L('in','S_n(f-f_c)',true)}${L('mid','S_{n_I}(f)')}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div><div class="plot-wrap">${bx.svg()}</div>${legendRow(lg1)}`
        : `<div class="plot-wrap">${ax.svg()}</div><div class="plot-wrap">${bx.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div>`;
      root.querySelector('.lab-eq').innerHTML = T('S_{n_I}(f)=S_n(f-f_c)+S_n(f+f_c),\\ \\ |f|<W', true);

      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Exact $P_n=P_{n_I}$</dt><dd>${N(Pn,3)}</dd></div>
        <div><dt>Measured $\\langle n_I^2\\rangle$</dt><dd>${N(pI,3)}</dd></div>
        <div><dt>Measured $\\langle n_Q^2\\rangle$</dt><dd>${N(pQ,3)}</dd></div>
        <div><dt>Symmetric about $f_c$</dt><dd>${Sh.sym ? 'yes' : 'no'}</dd></div>`);
      const msg = { sym:['Independent parts','The band is symmetric about $f_c$, so $n_I$ and $n_Q$ are independent. $S_{n_I}=N_0$ on $|f|<W$.'],
                    one:['Half the height','Only one copy lands on each frequency, so $S_{n_I}=N_0/2$. The power still equals $P_n$.'],
                    slope:['Ramps that add to a constant','The two shifted ramps sum to a flat $N_0/2$. The parts are not independent, since $S_n$ is not symmetric.'] }[st.x];
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${msg[0]}</span>${msg[1]}</div>`);
      root.querySelectorAll('[data-seg]').forEach(b=>
        b.setAttribute('aria-pressed', String(b.dataset.val===st[b.dataset.seg])));
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Band <span class="seg">
                <button data-seg="x" data-val="sym">symmetric</button>
                <button data-seg="x" data-val="one">one-sided</button>
                <button data-seg="x" data-val="slope">sloped</button></span></label></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('click', e=>{ const b=e.target.closest('[data-seg]'); if(!b) return;
        st[b.dataset.seg]=b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  return { X, Y, Z, U, O, I };
})());
