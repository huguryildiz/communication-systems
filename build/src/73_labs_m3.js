/* ==========================================================================
   Module 3 laboratories.

   G · FM and PM — a message, its PM or FM wave, the phase and the
       instantaneous frequency, with the peak deviations and the index.
   J · Bessel lines — the line spectrum of a tone-modulated wave, the power
       inside k lines a side, and Carson's band.
   K · Carson's rule — the measured line spectrum of FM by two tones, a
       square wave or a triangle, and the power inside Carson's band.
   P · FM demodulators — a differentiator with an envelope reader, and a
       first-order phase-locked loop, against the true message.
   W · FM stereo — the composite spectrum of two tones and what a mono and
       a stereo receiver play.

   Every card a laboratory draws follows the slide card language. Nothing is
   imported; the artifact is one file.
   ========================================================================== */
Object.assign(LABS, (function(){
  const T = LABS.KIT.T, M = LABS.KIT.M, fmt = LABS.KIT.F, GH = LABS.KIT.GH;
  const P = PLOT;
  const N = (v,d=3) => fmt(v,d);
  const TAU = 2*Math.PI;

  const PHONE = () => APP.state.layout === 'phone';
  const legendRow = (...items) => `<div class="legend">${items.join('')}</div>`;
  const L = (c,l,dash)=>`<i class="lg-${c}${dash?' lg-dash':''}">${T(l,false)}</i>`;

  /* The running integral of f over [0, T] on N steps, as a function of t. */
  function integral(f, T, N){
    const g = new Float64Array(N+1), h = T/N;
    for(let i=1;i<=N;i++) g[i] = g[i-1] + h*f((i-0.5)*h);
    return t => { const u = Math.max(0, Math.min(N, t/h)), k = Math.min(N-1, Math.floor(u));
      return g[k] + (u-k)*(g[k+1]-g[k]); };
  }

  /* =======================================================================
     G · FM AND PM
     u(t) = cos(2 pi f_c t + phi(t)), f_c = 10 kHz, time in ms, frequency in
     kHz. PM: phi = k_p m. FM: phi = 2 pi k_f (integral of m from 0). The
     instantaneous frequency is f_c + phi'/(2 pi), the derivative taken on a
     fine grid. Each message has peak magnitude 1 and a stated bandwidth W.
     ======================================================================= */
  const G = (() => {
    const FC = 10, TW = 2;
    const triw = t => { const u = ((t % 1) + 1) % 1; return u < 0.5 ? 4*u - 1 : 3 - 4*u; };
    const MSGS = {
      tone: { f:t=>Math.cos(TAU*t),                               W:1,   name:'one tone' },
      two:  { f:t=>0.6*Math.cos(TAU*t) + 0.4*Math.sin(TAU*2.5*t), W:2.5, name:'two tones' },
      tri:  { f:triw,                                             W:3,   name:'triangle' }
    };
    let st = { msg:'tone', mode:'fm', k:8 };

    function draw(root){
      const ms = MSGS[st.msg], m = ms.f, k = st.k/4, fm = st.mode==='fm';
      const I = integral(m, TW, 4000);
      const phi = fm ? t => TAU*k*I(t) : t => k*m(t);
      const h = 1e-4, fi = t => FC + (phi(t+h) - phi(t-h))/(2*h)/TAU;
      /* peaks on a grid: |m|, the excursion of phi, the excursion of f_i */
      let pm = 0, dfi = 0, pmin = Infinity, pmax = -Infinity;
      for(let i=0;i<=4000;i++){ const t = TW*i/4000, p = phi(t);
        pm = Math.max(pm, Math.abs(m(t))); pmin = Math.min(pmin, p); pmax = Math.max(pmax, p);
        if(i>2 && i<3998) dfi = Math.max(dfi, Math.abs(fi(t)-FC)); }
      const dphi = fm ? (pmax-pmin)/2 : k*pm;
      const df = fm ? k*pm : dfi;
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58,r:ph?16:26,t:24,b:40};

      /* the wave, with the message dashed */
      const ax = P.Axes({w,h:ph?230:gh(150),xr:[0,TW],yr:[-1.45,1.45],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)',
        pad,xstep:0.5,ystep:1});
      ax.curve(m, {color:P.COL.in, width:1.3, dash:'6 4', n:800});
      ax.curve(t=>Math.cos(TAU*FC*t + phi(t)), {color:P.COL.in, width:1.4, n:3000});

      /* the phase */
      const pr = Math.max(1, 1.15*Math.max(Math.abs(pmin), Math.abs(pmax)));
      const bx = P.Axes({w,h:ph?230:gh(150),xr:[0,TW],yr:[-pr,pr],xlabel:'t\\;(\\text{ms})',ylabel:'\\phi(t)\\;(\\text{rad})',
        pad,xstep:0.5,ytarget:3});
      bx.curve(phi, {color:P.COL.mid, width:2.2, n:1200});

      /* the instantaneous frequency against f_c */
      const fr = Math.max(1, 1.2*df);
      const cx = P.Axes({w,h:ph?230:gh(150),xr:[0,TW],yr:[FC-fr,FC+fr],xlabel:'t\\;(\\text{ms})',ylabel:'f_i(t)\\;(\\text{kHz})',
        pad,xstep:0.5,ytarget:3});
      cx.hline(FC, {color:P.COL.muted});
      cx.curve(t=>t>0.002 && t<TW-0.002 ? fi(t) : NaN, {color:P.COL.mid, width:2.2, n:1200});

      const lg1 = `${L('in','u(t)')}${L('in','m(t)',true)}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div><div class="plot-wrap">${cx.svg()}</div>`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div>`
        + `<div class="plot-wrap">${bx.svg()}</div><div class="plot-wrap">${cx.svg()}</div>`;

      root.querySelector('.lab-eq').innerHTML = T(fm
        ? '\\phi(t)=2\\pi k_f\\textstyle\\int_0^t m(\\tau)\\,d\\tau'
        : '\\phi(t)=k_p\\,m(t)', true);
      root.querySelector('[data-klab]').innerHTML = M(fm ? 'Deviation constant $k_f$, kHz/V' : 'Deviation constant $k_p$, rad/V');

      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Peak phase deviation $\\Delta\\phi_{\\max}$</dt><dd>${N(dphi,3)} rad</dd></div>
        <div><dt>Peak frequency deviation $\\Delta f_{\\max}$</dt><dd>${N(df,3)} kHz</dd></div>
        <div><dt>${fm ? `Index $\\beta_f=\\Delta f_{\\max}/W$, $W=${ms.W}$ kHz` : 'Index $\\beta_p=\\Delta\\phi_{\\max}$'}</dt><dd>${N(fm ? df/ms.W : dphi,3)}</dd></div>`);

      const head = fm ? 'FM' : 'PM';
      const body = fm
        ? (st.msg==='tri'
          ? '$f_i(t)$ is the triangle itself, scaled by $k_f$. The phase is its integral: arcs of parabolas. A triangle has no last harmonic, so the index uses $W=3$ kHz, its third harmonic, as the effective bandwidth.'
          : '$f_i(t)-f_c=k_f\\,m(t)$: the frequency has the shape of the message. The phase is its integral and lags it.')
        : (st.msg==='tri'
          ? 'The phase is the triangle. Its slope is a square wave, so $f_i(t)$ jumps between two values: PM of a triangle is FM of a square wave.'
          : '$f_i(t)-f_c=\\tfrac{k_p}{2\\pi}m\'(t)$: the frequency follows the slope of the message, not the message.');
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${head}</span>${body}</div>`);

      root.querySelectorAll('[data-out]').forEach(o=>{ o.textContent = N(st[o.dataset.out]/4, 2); });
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
              <div class="ctrl" style="grid-column:1/-1"><label>Message <span class="seg">
                <button data-seg="msg" data-val="tone">one tone</button>
                <button data-seg="msg" data-val="two">two tones</button>
                <button data-seg="msg" data-val="tri">triangle</button></span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label>Modulation <span class="seg">
                <button data-seg="mode" data-val="pm">PM</button>
                <button data-seg="mode" data-val="fm">FM</button></span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span data-klab></span> <span class="val" data-out="k">2</span></label>
                <input type="range" data-v="k" min="1" max="20" step="1" value="8"></div>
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


  /* The Bessel function of the first kind from its integral form, by
     Simpson's rule: J_n(x) = (1/pi) * integral over [0, pi] of
     cos(n tau - x sin tau). */
  function besselJ(n, x){
    const K = 400, h = Math.PI/K; let s = 0;
    for(let k=0;k<=K;k++){ const t = k*h, w = k===0 || k===K ? 1 : k%2 ? 4 : 2;
      s += w*Math.cos(n*t - x*Math.sin(t)); }
    return s*h/3/Math.PI;
  }

  /* =======================================================================
     J · BESSEL LINES
     u(t) = cos(2 pi f_c t + beta sin(2 pi f_m t)), f_c = 100 kHz. The line
     at f_c + n f_m has amplitude J_n(beta); on the two-sided spectrum it is
     an impulse of weight J_n/2. Power is 1/2, split as J_n^2/2 a line.
     ======================================================================= */
  const J = (() => {
    const FC = 100;
    let st = { b:30, fm:5 };

    function draw(root){
      const b = st.b/10, fm = st.fm, jn = [];
      for(let n=0;n<=40;n++) jn.push(besselJ(n, b));
      const K = Math.floor(b + 1), Bc = 2*(b+1)*fm;
      const share = k => { let s = jn[0]**2; for(let n=1;n<=k;n++) s += 2*jn[n]**2; return s; };
      const inside = share(K);
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58,r:ph?16:26,t:24,b:40};

      /* the spectrum for f > 0 */
      const half = Math.max(30, 1.25*(b+2)*fm);
      const ax = P.Axes({w,h:ph?230:gh(150),xr:[FC-half,FC+half],yr:[-0.32,0.66],xlabel:'f\\;(\\text{kHz})',ylabel:'U(f),\\;f>0',
        pad,xtarget:5,yticksOverride:[-0.25,0,0.25,0.5]});
      for(let n=-40;n<=40;n++){ const j = (n<0 && (-n)%2 ? -1 : 1)*jn[Math.abs(n)];
        const f = FC + n*fm; if(Math.abs(j) > 0.002 && Math.abs(f-FC) <= half) ax.impulse(f, j/2, {color:n ? P.COL.in : P.COL.mid, label:false}); }
      ax.span(FC-(b+1)*fm, FC+(b+1)*fm, 0.6, 'B_c', {tex:true, color:P.COL.h});

      /* power inside k lines a side */
      const kmax = Math.max(6, K+4);
      const bx = P.Axes({w,h:ph?230:gh(150),xr:[-0.6,kmax+0.6],yr:[0,1.12],xlabel:'k',ylabel:'P_k/P_u',
        pad,xtarget:6,ystep:0.25});
      bx.hline(0.98, {color:P.COL.h, dash:'5 4'});
      const pts = []; for(let k=0;k<=kmax;k++) pts.push([k, share(k)]);
      bx.stem(pts.filter(([k])=>k!==K), {color:P.COL.muted});
      bx.stem([[K, share(K)]], {color:P.COL.in});

      /* J_0 to J_3 against beta, with the present beta marked */
      const cx = P.Axes({w,h:ph?230:gh(150),xr:[0,10],yr:[-0.45,1.05],xlabel:'\\beta',ylabel:'J_n(\\beta)',
        pad,xstep:2,ystep:0.5});
      const dash = [null, '9 5', '3 4', '12 4 3 4'];
      for(let n=0;n<=3;n++) cx.curve(x=>besselJ(n, x), {color:P.COL.mid, width:n ? 1.8 : 2.4, dash:dash[n], n:300});
      cx.vline(b, {color:P.COL.in, dash:'2 0', opacity:1, width:1.6});

      const lg = `${L('mid','J_0')}${L('mid','J_1',true)}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div><div class="plot-wrap">${bx.svg()}</div><div class="plot-wrap">${cx.svg()}</div>${legendRow(lg)}`
        : `<div class="plot-wrap">${ax.svg()}</div><div class="plot-wrap">${bx.svg()}</div>`
        + `<div class="plot-wrap">${cx.svg()}<div class="legend in-plot lg-at-tr">${lg}</div></div>`;

      root.querySelector('.lab-eq').innerHTML = T('u(t)=\\sum_{n}J_n(\\beta)\\cos\\bigl(2\\pi(f_c+nf_m)t\\bigr)', true);

      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Carson $B_c=2(\\beta+1)f_m$</dt><dd>${N(Bc,3)} kHz</dd></div>
        <div><dt>Power inside $B_c$</dt><dd class="${inside>=0.98?'okv':'warnv'}">${N(100*inside,3)} %</dd></div>
        <div><dt>Carrier share $J_0^2(\\beta)$</dt><dd>${N(100*jn[0]**2,3)} %</dd></div>`);

      const head = b < 0.3 ? 'Narrowband' : jn[0]**2 < 1e-3 ? 'Carrier null' : 'Wideband lines';
      const body = b < 0.3
        ? 'Only the carrier and the first pair matter: $J_1\\approx\\beta/2$. The band is about $2f_m$.'
        : jn[0]**2 < 1e-3
        ? `$J_0(\\beta)$ is zero here, so the carrier line is empty and all the power is in the sidebands.`
        : `Carson keeps lines $|n|\\le${K}$. They hold ${N(100*inside,3)} % of the power, and the band is about $2\\Delta f_{\\max}+2f_m$.`;
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${head}</span>${body}</div>`);

      root.querySelector('[data-out="b"]').textContent = N(b, 2);
      root.querySelector('[data-out="fm"]').textContent = String(fm);
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label><span>Modulation index $\\beta$</span> <span class="val" data-out="b">3</span></label>
                <input type="range" data-v="b" min="0" max="100" step="1" value="30"></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Tone frequency $f_m$, kHz</span> <span class="val" data-out="fm">5</span></label>
                <input type="range" data-v="fm" min="1" max="10" step="1" value="5"></div>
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
     K · CARSON'S RULE
     The complex envelope g(t) = exp(j 2 pi k_f int m) over one 1 ms period
     of the message, sampled at 1024 points. Its Fourier coefficients c_n
     are the lines at f_c + n kHz, found by the DFT of that period. Every
     message has peak 1 V, so the peak deviation is k_f kHz. W is the
     highest frequency kept: 3 kHz for each (the third harmonic for the
     square and the triangle).
     ======================================================================= */
  const K = (() => {
    const NS = 1024, NL = 40;
    const sqw = t => { const u = ((t % 1) + 1) % 1; return u < 0.5 ? 1 : -1; };
    const triw = t => { const u = ((t % 1) + 1) % 1; return u < 0.5 ? 1 - 4*u : 4*u - 3; };
    const MSGS = {
      two: { f:t=>(4*Math.cos(TAU*t) + 3*Math.cos(TAU*3*t))/7, W:3, name:'two tones' },
      sq:  { f:sqw,  W:3, name:'square' },
      tri: { f:triw, W:3, name:'triangle' }
    };
    let st = { msg:'two', k:14 };

    /* line powers |c_n|^2 for n = -NL..NL, by the DFT of one period */
    function lines(m, kf){
      const ph = new Float64Array(NS), h = 1/NS;
      let acc = 0;
      for(let i=0;i<NS;i++){ ph[i] = TAU*kf*acc; acc += h*m((i+0.5)*h); }
      const pw = [];
      for(let n=-NL;n<=NL;n++){ let re = 0, im = 0;
        for(let i=0;i<NS;i++){ const a = ph[i] - TAU*n*i/NS; re += Math.cos(a); im += Math.sin(a); }
        pw.push((re*re + im*im)/(NS*NS)); }
      return pw;
    }

    function draw(root){
      const ms = MSGS[st.msg], kf = st.k/2, df = kf, W = ms.W;
      const half = df + W, Bc = 2*half;
      const pw = lines(ms.f, kf);
      const shareIn = hb => { let s = 0; for(let n=-NL;n<=NL;n++) if(Math.abs(n) <= hb + 1e-9) s += pw[n+NL]; return s; };
      const inside = shareIn(half);
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58,r:ph?16:26,t:24,b:40};

      /* the instantaneous frequency f_i - f_c = k_f m(t) over two periods */
      const fr = 1.3*df;
      const ax = P.Axes({w,h:ph?230:gh(150),xr:[0,2],yr:[-fr,fr],xlabel:'t\\;(\\text{ms})',ylabel:'f_i-f_c\\;(\\text{kHz})',
        pad,xstep:0.5,ytarget:3});
      ax.hline(df, {color:P.COL.h, dash:'5 4'}); ax.hline(-df, {color:P.COL.h, dash:'5 4'});
      ax.curve(t=>kf*ms.f(t), {color:P.COL.mid, width:2.2, n:1600});

      /* the line spectrum about f_c, Carson's band marked */
      const xr = Math.max(12, Math.ceil(half + 6));
      let top = 0; pw.forEach(v=>{ top = Math.max(top, Math.sqrt(v)); });
      const bx = P.Axes({w,h:ph?230:gh(150),xr:[-xr,xr],yr:[0,1.45*top],xlabel:'f-f_c\\;(\\text{kHz})',ylabel:'|c_n|',
        pad,xtarget:6,yticksOverride:[]});
      const pin = [], pout = [];
      for(let n=-NL;n<=NL;n++){ const a = Math.sqrt(pw[n+NL]);
        if(a > 0.004 && Math.abs(n) <= xr) (Math.abs(n) <= half + 1e-9 ? pin : pout).push([n, a]); }
      bx.stem(pout, {color:P.COL.muted}); bx.stem(pin, {color:P.COL.in});
      bx.span(-half, half, 1.28*top, null, {color:P.COL.h});
      bx.note(half + 0.5, 1.28*top, 'B_c', {tex:true, color:P.COL.h, fs:14});

      /* the share of the power inside a band of half-width b */
      const bmax = xr;
      const cx = P.Axes({w,h:ph?230:gh(150),xr:[0,bmax],yr:[0,1.12],xlabel:'\\text{half-width }b\\;(\\text{kHz})',ylabel:'P_{\\text{in}}/P_u',
        pad,xtarget:6,ystep:0.25});
      cx.hline(0.98, {color:P.COL.muted, dash:'5 4'});
      const pts = []; for(let b=0;b<=bmax;b++) pts.push([b, shareIn(b)]);
      cx.stem(pts, {color:P.COL.muted});
      cx.vline(half, {color:P.COL.h, dash:'2 0', opacity:1, width:1.6});

      root.querySelector('.plots').innerHTML =
        `<div class="plot-wrap">${ax.svg()}</div><div class="plot-wrap">${bx.svg()}</div><div class="plot-wrap">${cx.svg()}</div>`;

      root.querySelector('.lab-eq').innerHTML = T('B_c=2(\\Delta f_{\\max}+W)', true);

      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Peak deviation $\\Delta f_{\\max}$</dt><dd>${N(df,3)} kHz</dd></div>
        <div><dt>Index $\\beta$, $W=${W}$ kHz</dt><dd>${N(df/W,3)}</dd></div>
        <div><dt>Carson $B_c$</dt><dd>${N(Bc,3)} kHz</dd></div>
        <div><dt>Power inside $B_c$</dt><dd class="${inside>=0.98?'okv':'warnv'}">${N(100*inside,3)} %</dd></div>`);

      const head = st.msg==='sq' ? 'Square wave' : st.msg==='tri' ? 'Triangle' : 'Two tones';
      const body = st.msg==='sq'
        ? 'The frequency jumps between $f_c\\pm\\Delta f_{\\max}$. The lines bunch near those two values, and the band uses $W=3$ kHz, the third harmonic.'
        : st.msg==='tri'
        ? 'The frequency sweeps evenly between $f_c\\pm\\Delta f_{\\max}$. The power spreads flat over that range. Carson uses $W=3$ kHz, the third harmonic, as the effective bandwidth.'
        : 'Lines sit at $f_c+n$ kHz. Each comes from many pairs of Bessel terms, but Carson needs only $\\Delta f_{\\max}$ and $W$.';
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${head}</span>${body}</div>`);

      root.querySelector('[data-out="k"]').textContent = N(kf, 2);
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
              <div class="ctrl" style="grid-column:1/-1"><label>Message <span class="seg">
                <button data-seg="msg" data-val="two">two tones</button>
                <button data-seg="msg" data-val="sq">square</button>
                <button data-seg="msg" data-val="tri">triangle</button></span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Deviation constant $k_f$, kHz/V</span> <span class="val" data-out="k">7</span></label>
                <input type="range" data-v="k" min="1" max="20" step="1" value="14"></div>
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
     P · FM DEMODULATORS
     u(t) = cos(2 pi f_c t + 2 pi Delta f int m), m(t) = cos(2 pi t), time in
     ms, frequency in kHz, f_c = 50 kHz, sampled at 2 MHz over 4 ms.
     Differentiator: du/dt = -theta' sin(theta), whose envelope theta' is
     2 pi f_i; the envelope detector is taken as ideal.
     PLL: a first-order loop, d phi_e/dt = d phi/dt - 2 pi K sin(phi_e),
     whose output K sin(phi_e) is the estimate of Delta f m(t).
     ======================================================================= */
  const P_ = (() => {
    const FC = 50, FS = 2000, TT = 4, NS = TT*FS, dt = 1/FS;
    let st = { mode:'pll', df:8, k:20 };

    function run(){
      const df = st.df, K = st.k, mt = t => Math.cos(TAU*t);
      const t = new Float64Array(NS), truth = new Float64Array(NS), est = new Float64Array(NS), aux = new Float64Array(NS);
      for(let i=0;i<NS;i++){ t[i] = i*dt; truth[i] = df*mt(t[i]); }
      let slips = 0, pemax = 0;
      if(st.mode==='diff'){
        /* the phase in closed form: 2 pi f_c t + Delta f sin(2 pi t) */
        const th = x => TAU*FC*x + df*Math.sin(TAU*x);
        /* du/dt = -theta' sin(theta); an ideal envelope detector reads theta' */
        for(let i=0;i<NS;i++){ const x = t[i], d = (th(x+dt/2) - th(x-dt/2))/dt;
          aux[i] = -d*Math.sin(th(x))/(TAU*FC);
          est[i] = Math.hypot(d*Math.sin(th(x)), d*Math.cos(th(x)))/TAU - FC; }
      } else {
        /* first-order loop, Euler steps; the phase error is kept unwrapped */
        let pe = 0, cell = 0;
        for(let i=0;i<NS;i++){
          est[i] = K*Math.sin(pe); aux[i] = pe; pemax = Math.max(pemax, Math.abs(pe));
          pe += dt*TAU*(df*mt(t[i]) - K*Math.sin(pe));
          /* a slip: the error settles one whole cycle away, past the next unstable point by pi/2 */
          if(pe > TAU*cell + 1.5*Math.PI){ cell++; slips++; }
          else if(pe < TAU*cell - 1.5*Math.PI){ cell--; slips++; } }
      }
      /* rms error after the first millisecond, against Delta f */
      let se = 0, n = 0;
      for(let i=FS;i<NS;i++){ se += (est[i]-truth[i])**2; n++; }
      return { t, truth, est, aux, rms:Math.sqrt(se/n)/df, slips, pemax };
    }

    function draw(root){
      const r = run(), df = st.df, pll = st.mode==='pll';
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58,r:ph?16:26,t:24,b:40};
      const pts = arr => { const o = []; for(let i=0;i<NS;i+=4) o.push([r.t[i], arr[i]]); return o; };

      /* the recovered message against Delta f m(t) */
      const yr = 1.6*df;
      const ax = P.Axes({w,h:ph?230:gh(225),xr:[0,TT],yr:[-yr,yr],xlabel:'t\\;(\\text{ms})',ylabel:'k_fm(t)\\;(\\text{kHz})',
        pad,xstep:1,ytarget:3});
      ax.poly(pts(r.truth), {color:P.COL.in, width:2, dash:'7 5'});
      ax.poly(pts(r.est).map(([x,y])=>[x, Math.max(-yr, Math.min(yr, y))]), {color:P.COL.out, width:2.4});

      /* the differentiator output, or the PLL phase error */
      let bx;
      if(pll){
        const top = Math.max(2.2, 1.15*r.pemax);
        bx = P.Axes({w,h:ph?230:gh(225),xr:[0,TT],yr:[-top,top],xlabel:'t\\;(\\text{ms})',ylabel:'\\phi_e(t)\\;(\\text{rad})',
          pad,xstep:1,ytarget:3});
        bx.hline(Math.PI/2, {color:P.COL.err, dash:'5 4'}); bx.hline(-Math.PI/2, {color:P.COL.err, dash:'5 4'});
        bx.poly(pts(r.aux), {color:P.COL.mid, width:2.2});
      } else {
        bx = P.Axes({w,h:ph?230:gh(225),xr:[0,1],yr:[-1.6,1.6],xlabel:'t\\;(\\text{ms})',ylabel:'\\dot u/(2\\pi f_c)',
          pad,xstep:0.25,yticksOverride:[-1,1]});
        const o = []; for(let i=0;i<FS;i++) o.push([r.t[i], r.aux[i]]);
        bx.poly(o, {color:P.COL.mid, width:1.1});
        bx.curve(x=>1 + (df/FC)*Math.cos(TAU*x), {color:P.COL.out, width:2.2, n:200});
      }
      const lg = `${L('in','k_fm(t)',true)}${L('out','\\text{recovered}')}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg)}<div class="plot-wrap">${bx.svg()}</div>`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg}</div></div><div class="plot-wrap">${bx.svg()}</div>`;

      root.querySelector('.lab-eq').innerHTML = T(pll ? 'K\\sin\\phi_e(t)\\approx k_fm(t)' : '\\dot u(t)=-2\\pi\\bigl(f_c+k_fm(t)\\bigr)\\sin\\theta(t)', true);

      const lock = !pll ? '—' : r.slips ? `${r.slips} cycle slip${r.slips>1?'s':''}` : 'locked';
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Peak deviation $\\Delta f_{\\max}$</dt><dd>${N(df,3)} kHz</dd></div>
        <div><dt>RMS error over $\\Delta f_{\\max}$</dt><dd class="${r.rms<0.05?'okv':'warnv'}">${N(100*r.rms,3)} %</dd></div>
        <div><dt>${pll ? 'Largest $|\\phi_e|$' : 'Carrier $f_c$'}</dt><dd>${pll ? N(r.pemax,3)+' rad' : FC+' kHz'}</dd></div>
        <div><dt>Loop state</dt><dd class="${pll && r.slips ? 'warnv' : ''}">${lock}</dd></div>`);

      const big = r.pemax > Math.PI/2;
      const head = !pll ? 'Differentiator' : r.slips ? 'Lock lost' : st.k < 3 ? 'Slow loop' : big ? 'Large phase error' : 'Locked';
      const body = !pll
        ? 'The envelope of $\\dot u$ is $2\\pi f_i(t)$. With $\\Delta f_{\\max}<f_c$, $f_i(t)$ stays positive, so an ideal envelope detector reads $k_fm(t)$ exactly.'
        : r.slips
        ? `$K\\sin\\phi_e$ can never exceed $K=${st.k}$ kHz, but the message needs $${df}$ kHz. The phase error runs away and the loop slips cycles.`
        : st.k < 3
        ? 'The loop gain is close to the message frequency, so the output is smaller than the message and lags it.'
        : big
        ? `The loop holds lock, but $|\\phi_e|$ reaches $${N(r.pemax,3)}$ rad, past $\\pi/2$. The loop is far from linear, so $K\\sin\\phi_e$ follows $k_fm(t)$ only roughly.`
        : 'The phase error stays inside $\\pm\\pi/2$ and $K\\sin\\phi_e$ follows $k_fm(t)$. A larger $K$ makes $\\phi_e$ smaller.';
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${head}</span>${body}</div>`);

      root.querySelector('[data-out="df"]').textContent = String(df);
      root.querySelector('[data-out="k"]').textContent = String(st.k);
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
              <div class="ctrl" style="grid-column:1/-1"><label>Demodulator <span class="seg">
                <button data-seg="mode" data-val="diff">differentiator</button>
                <button data-seg="mode" data-val="pll">PLL</button></span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Peak deviation $\\Delta f_{\\max}$, kHz</span> <span class="val" data-out="df">8</span></label>
                <input type="range" data-v="df" min="1" max="20" step="1" value="8"></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>PLL loop gain $K$, kHz</span> <span class="val" data-out="k">20</span></label>
                <input type="range" data-v="k" min="1" max="40" step="1" value="20"></div>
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
     W · FM STEREO
     m_L = a_L cos(2 pi f_L t), m_R = a_R cos(2 pi f_R t), time in ms and
     frequency in kHz. x(t) = S + 0.2 cos(2 pi 19 t) + D cos(2 pi 38 t),
     S = m_L + m_R, D = m_L - m_R. The decoder is ideal, so a stereo
     receiver returns m_L and m_R and a mono receiver returns S.
     ======================================================================= */
  const W_ = (() => {
    const PIL = 0.2;
    let st = { aL:10, fL:2, aR:5, fR:5, rx:'stereo' };

    function draw(root){
      const aL = st.aL/10, aR = st.aR/10, fL = st.fL, fR = st.fR;
      const mL = t => aL*Math.cos(TAU*fL*t), mR = t => aR*Math.cos(TAU*fR*t);
      const x = t => mL(t) + mR(t) + PIL*Math.cos(TAU*19*t) + (mL(t) - mR(t))*Math.cos(TAU*38*t);
      /* one-sided line amplitudes, summed where two lines share a frequency */
      const LN = new Map(), add = (f, v) => LN.set(f, (LN.get(f) || 0) + v);
      add(fL, aL); add(fR, aR); add(19, PIL);
      add(38 - fL, aL/2); add(38 + fL, aL/2); add(38 - fR, -aR/2); add(38 + fR, -aR/2);
      const lines = [...LN.entries()].filter(([, v]) => Math.abs(v) > 1e-9);
      const W = Math.max(...lines.map(([f]) => f));
      let peak = 0; for(let i=0;i<=4000;i++) peak = Math.max(peak, Math.abs(x(i/1000)));
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58,r:ph?16:26,t:24,b:40};

      /* the composite spectrum */
      const ax = P.Axes({w,h:ph?230:gh(225),xr:[0,60],yr:[0,1.2],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{line magnitude}',
        pad,xticksOverride:[15,19,23,38,53],yticksOverride:[0.5,1]});
      ax.rect(0, 0, 15, 1.2, {fill:P.COL.dec.in, stroke:'none'});
      ax.rect(23, 0, 53, 1.2, {fill:P.COL.dec.mid, stroke:'none'});
      lines.forEach(([f, v]) => ax.impulse(f, Math.abs(v), {color:f===19 ? P.COL.h : f<=15 ? P.COL.in : P.COL.mid, label:false}));

      /* what the receiver plays */
      const mono = st.rx==='mono';
      const top = Math.max(1.2, 1.2*(aL + aR));
      const bx = P.Axes({w,h:ph?230:gh(225),xr:[0,1],yr:[-top,top],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{output}',
        pad,xstep:0.25,ytarget:3});
      if(mono) bx.curve(t=>mL(t) + mR(t), {color:P.COL.out, width:2.6, n:600});
      else { bx.curve(mL, {color:P.COL.out, width:2.6, n:600}); bx.curve(mR, {color:P.COL.out, width:2.2, dash:'7 5', n:600}); }
      const lg = mono ? `${L('out','S=m_L+m_R')}` : `${L('out','L')}${L('out','R',true)}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div><div class="plot-wrap">${bx.svg()}</div>${legendRow(lg)}`
        : `<div class="plot-wrap">${ax.svg()}</div><div class="plot-wrap">${bx.svg()}<div class="legend in-plot lg-at-tr">${lg}</div></div>`;

      root.querySelector('.lab-eq').innerHTML = T('x(t)=S(t)+0.2\\cos(2\\pi\\,19\\text{k}\\,t)+D(t)\\cos(2\\pi\\,38\\text{k}\\,t)', true);

      const dZero = aL===aR && fL===fR;
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Highest line $W$</dt><dd>${N(W,3)} kHz</dd></div>
        <div><dt>Lines in $23$–$53$ kHz</dt><dd>${lines.filter(([f])=>f>=23 && f<=53).length}</dd></div>
        <div><dt>Peak of $x(t)$</dt><dd>${N(peak,3)}</dd></div>
        <div><dt>Receiver plays</dt><dd>${mono ? 'L + R' : 'L and R'}</dd></div>`);

      const head = dZero ? 'No difference signal' : mono ? 'Mono receiver' : 'Stereo receiver';
      const body = dZero
        ? 'The two channels are the same, so $D(t)=0$ and nothing is sent about $38$ kHz. Only the sum and the pilot remain.'
        : mono
        ? 'The $15$ kHz lowpass filter keeps only $S=m_L+m_R$. Both tones play from one speaker.'
        : `Each tone of $D$ appears at $38\\pm f$ kHz. The decoder doubles the pilot, demodulates them and forms $L=\\tfrac12(S+D)$, $R=\\tfrac12(S-D)$.`;
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${head}</span>${body}</div>`);

      ['aL','aR'].forEach(k=>{ root.querySelector(`[data-out="${k}"]`).textContent = N(st[k]/10, 2); });
      ['fL','fR'].forEach(k=>{ root.querySelector(`[data-out="${k}"]`).textContent = String(st[k]); });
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
              <div class="ctrl"><label>Left amplitude <span class="val" data-out="aL">1</span></label>
                <input type="range" data-v="aL" min="0" max="10" step="1" value="10"></div>
              <div class="ctrl"><label>Left tone, kHz <span class="val" data-out="fL">2</span></label>
                <input type="range" data-v="fL" min="1" max="15" step="1" value="2"></div>
              <div class="ctrl"><label>Right amplitude <span class="val" data-out="aR">0.5</span></label>
                <input type="range" data-v="aR" min="0" max="10" step="1" value="5"></div>
              <div class="ctrl"><label>Right tone, kHz <span class="val" data-out="fR">5</span></label>
                <input type="range" data-v="fR" min="1" max="15" step="1" value="5"></div>
              <div class="ctrl" style="grid-column:1/-1"><label>Receiver <span class="seg">
                <button data-seg="rx" data-val="mono">mono</button>
                <button data-seg="rx" data-val="stereo">stereo</button></span></label></div>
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

  return { G, J, K, P: P_, W: W_ };
})());
