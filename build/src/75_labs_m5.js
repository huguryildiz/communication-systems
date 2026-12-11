/* ==========================================================================
   Module 5 laboratories.

   The single letters are used up by Modules 1 to 4, so this module takes
   two-letter keys, as the sibling course does once its letters run out.
   The key is an internal name: the scene shows the laboratory by its
   section number.

   DS · Noise in a DSB-SC receiver — the demodulated message of a baseband
        and a coherent DSB-SC receiver in noise, and the cost of a carrier
        phase error.
   AE · The AM envelope detector in noise — the output SNR of conventional
        AM with a coherent and an envelope detector, measured on samples, and
        the threshold of the envelope detector.
   FN · FM and PM noise — the output noise spectrum of each receiver and the
        output SNR against the modulation index.
   TH · Threshold and de-emphasis — the FM output SNR against (S/N)_b with
        its threshold, and the noise spectrum with and without de-emphasis.
   CP · Comparing analog systems — the output SNR, the bandwidth and the
        transmitter power of DSB-SC, SSB, AM and FM on one channel.
   FR · Noise figure and repeaters — the noise figure of a repeatered line
        and the transmitter power it needs, against the number of sections.

   Every card a laboratory draws follows the slide card language. Nothing is
   imported; the artifact is one file. A laboratory that shows a noise record
   draws it from one seeded generator, so a redraw keeps it, and every number
   it prints comes from the same model as the curve beside it.
   ========================================================================== */
Object.assign(LABS, (function(){
  const T = LABS.KIT.T, M = LABS.KIT.M, fmt = LABS.KIT.F, GH = LABS.KIT.GH;
  const P = PLOT;
  const N = (v,d=3) => fmt(v,d);
  const TAU = 2*Math.PI;
  const dB = x => 10*Math.log10(x);

  const PHONE = () => APP.state.layout === 'phone';
  const legendRow = (...items) => `<div class="legend">${items.join('')}</div>`;
  const L = (c,l,dash)=>`<i class="lg-${c}${dash?' lg-dash':''}">${T(l,false)}</i>`;

  /* A seeded uniform generator and Gaussian pairs, as in the scenes. */
  function rng(seed){ let a = seed>>>0;
    return () => { a = (a + 0x6D2B79F5)>>>0; let t = a;
      t = Math.imul(t ^ (t>>>15), t | 1); t ^= t + Math.imul(t ^ (t>>>7), t | 61);
      return ((t ^ (t>>>14))>>>0)/4294967296; }; }
  function gaussians(seed, n){ const r = rng(seed), out = [];
    while(out.length < n){ const u = Math.max(1e-12, r()), v = r(), R = Math.sqrt(-2*Math.log(u));
      out.push(R*Math.cos(TAU*v), R*Math.sin(TAU*v)); }
    return out.slice(0, n); }
  /* A lowpass noise record of unit power: K cosines below fmax with Gaussian
     weights. Its mean square over many periods is sum(a^2 + b^2)/2, which is
     scaled to 1. */
  function lpNoise(seed, K, fmax){
    const g = gaussians(seed, 2*K), f = Array.from({length:K}, (_,k)=>fmax*(k+0.5)/K);
    let p = 0; for(let k=0;k<K;k++) p += (g[2*k]*g[2*k] + g[2*k+1]*g[2*k+1])/2;
    const s = 1/Math.sqrt(p);
    return t => { let v = 0; for(let k=0;k<K;k++) v += g[2*k]*Math.cos(TAU*f[k]*t) + g[2*k+1]*Math.sin(TAU*f[k]*t); return s*v; };
  }

  /* =======================================================================
     DS · NOISE IN A DSB-SC RECEIVER
     The message m(t) = cos(2 pi t) + 0.5 cos(6 pi t), t in ms, so its tones
     sit at 1 and 3 kHz inside W = 4 kHz and P_m = 0.625. The output is scaled
     so that its message part is m(t) cos(phi): for baseband phi is 0. The
     noise at the output then has power P_m / (S/N)_b in both systems, and
     the output SNR is cos^2(phi) (S/N)_b. The record drawn is
     n_I cos(phi) + n_Q sin(phi), two independent unit-power records scaled
     to that power.
     ======================================================================= */
  const DS = (() => {
    const Pm = 0.625;
    const m = t => Math.cos(TAU*t) + 0.5*Math.cos(3*TAU*t);
    const nI = lpNoise(5101, 48, 4), nQ = lpNoise(5102, 48, 4);
    let st = { x:'dsb', snr:10, ph:0 };

    function draw(root){
      const snr = Math.pow(10, st.snr/10), dsb = st.x === 'dsb';
      const ph = dsb ? st.ph*Math.PI/180 : 0, c = Math.cos(ph), s = Math.sin(ph);
      const Pno = Pm/snr, sig = Math.sqrt(Pno), Po = Pm*c*c, out = Po/Pno;
      const ph2 = PHONE(), gh = GH(root), w = ph2 ? 300 : 680;
      const pad = {l:ph2?44:58,r:ph2?16:26,t:24,b:40};

      /* the message (dashed) and the demodulated output with its noise */
      const ax = P.Axes({w,h:ph2?230:gh(190),xr:[0,2],yr:[-3.2,3.2],xlabel:'t\\;(\\text{ms})',ylabel:'y(t)',
        pad,xstep:0.5,yticksOverride:[-2,2]});
      ax.curve(t=>m(t)*c + sig*(c*nI(t) + s*nQ(t)), {color:P.COL.out, width:1.8, n:900});
      ax.curve(m, {color:P.COL.in, width:2.2, dash:'7 5', n:400});

      /* output SNR against baseband SNR, both in dB */
      const bx = P.Axes({w,h:ph2?230:gh(160),xr:[0,40],yr:[-20,60],xlabel:'(S/N)_b\\;(\\text{dB})',ylabel:'(S/N)_o\\;(\\text{dB})',
        pad,xstep:10,ystep:20});
      bx.curve(x=>x, {color:P.COL.in, width:2, dash:'7 5', n:50});
      bx.curve(x=>x + dB(c*c), {color:P.COL.out, width:2.4, n:50});
      bx.point(st.snr, st.snr + dB(c*c), {color:P.COL.err, r:5});

      const lg1 = `${L('in','m(t)',true)}${L('out','y(t)')}`;
      const lg2 = `${L('in','\\text{baseband}',true)}${L('out', dsb ? '\\text{DSB-SC}' : '\\text{this system}')}`;
      root.querySelector('.plots').innerHTML = ph2
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div>${legendRow(lg2)}`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div><div class="plot-wrap">${bx.svg()}<div class="legend in-plot lg-at-tr">${lg2}</div></div>`;

      root.querySelector('.lab-eq').innerHTML = T(dsb
        ? 'y(t)=m(t)\\cos\\phi+n_I(t)\\cos\\phi+n_Q(t)\\sin\\phi'
        : 'y(t)=m(t)+n(t),\\quad |f|<W', true);

      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Baseband $(S/N)_b$</dt><dd>${N(st.snr,1)} dB</dd></div>
        <div><dt>Phase loss $10\\log_{10}\\cos^2\\phi$</dt><dd>${N(dB(c*c),2)} dB</dd></div>
        <div><dt>Output $(S/N)_o$</dt><dd>${N(dB(out),2)} dB</dd></div>
        <div><dt>Ratio $P_o/P_{n_o}$</dt><dd>${out >= 100 ? N(out,0) : N(out,2)}</dd></div>`);

      const head = !dsb ? 'Baseband' : st.ph === 0 ? 'Coherent DSB-SC' : 'A phase error';
      const body = !dsb
        ? 'No carrier and no phase: the lowpass filter alone sets $(S/N)_o=(S/N)_b$.'
        : st.ph === 0
        ? 'With $\\phi=0$ the green line lies on the baseband line. DSB-SC loses nothing.'
        : `The message shrinks by $\\cos\\phi=${N(c,3)}$ while the noise power stays. The output SNR falls by $${N(-dB(c*c),2)}$ dB.`;
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${head}</span>${body}</div>`);

      root.querySelector('[data-out="snr"]').textContent = String(st.snr);
      root.querySelector('[data-out="ph"]').textContent = String(st.ph);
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
              <div class="ctrl" style="grid-column:1/-1"><label>System <span class="seg">
                <button data-seg="x" data-val="base">baseband</button>
                <button data-seg="x" data-val="dsb">DSB-SC</button></span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Baseband SNR $(S/N)_b$, dB</span> <span class="val" data-out="snr">10</span></label>
                <input type="range" data-v="snr" min="0" max="40" step="2" value="10"></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Carrier phase error $\\phi$, degrees</span> <span class="val" data-out="ph">0</span></label>
                <input type="range" data-v="ph" min="0" max="80" step="10" value="0"></div>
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
     AE · THE AM ENVELOPE DETECTOR IN NOISE
     Samples at the rate 2W, so the n_I and n_Q samples are independent
     Gaussians. A tone m_n[k] = cos(2 pi 0.025 k), P_{m_n} = 0.5, carrier
     amplitude 1, so P_R = (1 + a^2/2)/2 and each noise part has the variance
     P_n = 2 N0 W = 2 P_R/(S/N)_b. The coherent output is a m_n + n_I; the
     envelope output is the length of the received phasor with its mean
     removed. The output SNR of either is measured on the samples by fitting
     the message: y = k m_n + e, SNR = k^2 P_{m_n} / E[e^2]. The curve and the
     readout come from that one measurement.
     ======================================================================= */
  const AE = (() => {
    const K = 3000, nI = gaussians(5201, K), nQ = gaussians(5202, K);
    const mn = Array.from({length:K}, (_,k)=>Math.cos(TAU*0.025*k));
    let st = { x:'env', a:5, snr:20 };

    /* the detector output for index a and baseband SNR s (dB) */
    function out(det, a, s){
      const PR = 0.5*(1 + a*a/2), sg = Math.sqrt(2*PR/Math.pow(10, s/10));
      const y = new Float64Array(K);
      for(let k=0;k<K;k++){
        y[k] = det === 'coh' ? a*mn[k] + sg*nI[k] : Math.hypot(1 + a*mn[k] + sg*nI[k], sg*nQ[k]); }
      if(det !== 'coh'){ let m = 0; for(let k=0;k<K;k++) m += y[k]; m /= K; for(let k=0;k<K;k++) y[k] -= m; }
      return y;
    }
    /* the measured output SNR of a record */
    function meas(y){
      let ym = 0, mm = 0; for(let k=0;k<K;k++){ ym += y[k]*mn[k]; mm += mn[k]*mn[k]; }
      const g = ym/mm; let e = 0; for(let k=0;k<K;k++){ const d = y[k] - g*mn[k]; e += d*d; }
      return g*g*(mm/K)/(e/K);
    }

    function draw(root){
      const a = st.a/10, eta = a*a*0.5/(1 + a*a*0.5), det = st.x;
      const y = out(det, a, st.snr), now = meas(y);
      const ph2 = PHONE(), gh = GH(root), w = ph2 ? 300 : 680;
      const pad = {l:ph2?44:58,r:ph2?16:26,t:24,b:40};

      /* the first 160 samples, 0.125 ms apart */
      const ax = P.Axes({w,h:ph2?230:gh(185),xr:[0,20],yr:[-2.2,2.2],xlabel:'t\\;(\\text{ms})',ylabel:'y(t)',
        pad,xstep:5,yticksOverride:[-1,1]});
      ax.poly(Array.from({length:161}, (_,k)=>[0.125*k, Math.max(-2.2, Math.min(2.2, y[k]))]), {color:P.COL.out, width:1.8});
      ax.curve(t=>a*Math.cos(TAU*0.2*t), {color:P.COL.in, width:2.2, dash:'7 5', n:400});

      /* measured output SNR against (S/N)_b, coherent and envelope, with eta (S/N)_b */
      const bx = P.Axes({w,h:ph2?230:gh(165),xr:[0,40],yr:[-20,60],xlabel:'(S/N)_b\\;(\\text{dB})',ylabel:'(S/N)_o\\;(\\text{dB})',
        pad,xstep:10,ystep:20});
      const ptsC = [], ptsE = [];
      for(let s=0;s<=40;s+=2){ ptsC.push([s, dB(meas(out('coh', a, s)))]); ptsE.push([s, dB(meas(out('env', a, s)))]); }
      bx.curve(s=>s + dB(eta), {color:P.COL.muted, width:1.6, dash:'6 4', n:50});
      bx.poly(ptsC, {color:P.COL.in, width:2.2});
      bx.poly(ptsE, {color:P.COL.out, width:2.4});
      bx.point(st.snr, dB(now), {color:P.COL.err, r:5});

      const lg1 = `${L('in','am_n(t)',true)}${L('out','y(t)')}`;
      const lg2 = `${L('in','\\text{coherent}')}${L('out','\\text{envelope}')}`;
      root.querySelector('.plots').innerHTML = ph2
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div>${legendRow(lg2)}`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div><div class="plot-wrap">${bx.svg()}<div class="legend in-plot lg-at-tr">${lg2}</div></div>`;

      root.querySelector('.lab-eq').innerHTML = T(det === 'coh'
        ? 'y=am_n+n_I'
        : 'y=\\sqrt{(1+am_n+n_I)^2+n_Q^2}-\\text{mean}', true);

      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Efficiency $\\eta$</dt><dd>${N(eta,3)}</dd></div>
        <div><dt>Formula $\\eta(S/N)_b$</dt><dd>${N(st.snr + dB(eta),2)} dB</dd></div>
        <div><dt>Measured $(S/N)_o$</dt><dd>${N(dB(now),2)} dB</dd></div>
        <div><dt>Difference</dt><dd>${N(dB(now) - st.snr - dB(eta),2)} dB</dd></div>`);

      const gap = dB(now) - st.snr - dB(eta);
      const head = det === 'coh' ? 'A linear detector' : gap < -1 ? 'Below threshold' : 'Above threshold';
      const body = det === 'coh'
        ? 'The coherent output stays on $\\eta(S/N)_b$ at every SNR. Its noise always adds to the message.'
        : gap < -1
        ? `The envelope output is $${N(-gap,1)}$ dB below the formula. The noise now multiplies the message.`
        : 'The carrier is much stronger than the noise, and the envelope detector matches the coherent one.';
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${head}</span>${body}</div>`);

      root.querySelector('[data-out="a"]').textContent = N(a, 1);
      root.querySelector('[data-out="snr"]').textContent = String(st.snr);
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
              <div class="ctrl" style="grid-column:1/-1"><label>Detector <span class="seg">
                <button data-seg="x" data-val="coh">coherent</button>
                <button data-seg="x" data-val="env">envelope</button></span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Modulation index $a$</span> <span class="val" data-out="a">0.5</span></label>
                <input type="range" data-v="a" min="2" max="10" step="1" value="5"></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Baseband SNR $(S/N)_b$, dB</span> <span class="val" data-out="snr">20</span></label>
                <input type="range" data-v="snr" min="0" max="40" step="2" value="20"></div>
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
     FN · NOISE IN FM AND PM
     Frequency is in units of W, so the receiver band is |f| < beta + 1
     (Carson: Bc/2 = (beta+1)W) and the message filter is |f| < 1. The
     demodulated noise PSD is 1 for PM (unit N0/Ac^2) and (f/W)^2 for FM
     (unit N0 W^2/Ac^2). The share of it the filter keeps is the area on
     |f| < 1 over the area on |f| < beta+1: 1/(beta+1) for PM, 1/(beta+1)^3
     for FM. The gain over baseband for a tone (P_mn = 0.5) is beta^2/2 for
     PM and 3 beta^2/2 for FM; the curve and the readout use the same law.
     ======================================================================= */
  const FN = (() => {
    const Pmn = 0.5;
    let st = { x:'fm', b:5 };
    const gain = (fm, b) => (fm ? 3 : 1)*b*b*Pmn;

    function draw(root){
      const fm = st.x === 'fm', b = st.b, e = b + 1;
      const S = f => Math.abs(f) < e ? (fm ? f*f : 1) : 0;
      const keep = fm ? 1/(e*e*e) : 1/e, g = gain(fm, b);
      const ph2 = PHONE(), gh = GH(root), w = ph2 ? 300 : 680;
      const pad = {l:ph2?50:66,r:ph2?16:26,t:24,b:40};

      /* the demodulated noise PSD over the receiver band, the filter band shaded */
      const ymax = fm ? 1.35*e*e : 1.6;
      const ax = P.Axes({w,h:ph2?230:gh(190),xr:[-11.5,11.5],yr:[0,ymax],xlabel:'f/W',
        ylabel:fm ? 'S_{n_o}\\;(N_0W^2/A_c^2)' : 'S_{n_o}\\;(N_0/A_c^2)',pad,xstep:2,ytarget:3});
      ax.area(f=>Math.abs(f) < e ? S(f) : 0, -e, e, {color:P.COL.dec.mid});
      ax.area(f=>Math.abs(f) < 1 ? S(f) : 0, -1, 1, {color:P.COL.dec.out});
      ax.curve(S, {color:fm ? P.COL.err : P.COL.mid, width:2.4, n:1200});
      ax.vline(-1, {color:P.COL.h, dash:'6 4'}); ax.vline(1, {color:P.COL.h, dash:'6 4'});

      /* gain over baseband against beta for both, the present point marked */
      const bx = P.Axes({w,h:ph2?230:gh(160),xr:[0,10],yr:[-10,35],xlabel:'\\beta',ylabel:'(S/N)_o/(S/N)_b\\;(\\text{dB})',
        pad,xstep:2,ystep:10});
      bx.curve(x=>x < 0.3 ? NaN : dB(gain(true, x)), {color:P.COL.out, width:2.4, n:200});
      bx.curve(x=>x < 0.3 ? NaN : dB(gain(false, x)), {color:P.COL.mid, width:2.2, dash:'7 5', n:200});
      bx.hline(0, {color:P.COL.in, dash:'4 4'});
      bx.point(b, dB(g), {color:P.COL.err, r:5});

      const lg1 = `${L(fm ? 'err' : 'mid', fm ? '\\text{FM noise}' : '\\text{PM noise}')}${L('h','|f|=W',true)}`;
      const lg2 = `${L('out','\\text{FM}')}${L('mid','\\text{PM}',true)}${L('in','\\text{baseband}',true)}`;
      root.querySelector('.plots').innerHTML = ph2
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div>${legendRow(lg2)}`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div><div class="plot-wrap">${bx.svg()}<div class="legend in-plot lg-at-tr">${lg2}</div></div>`;

      root.querySelector('.lab-eq').innerHTML = T(fm
        ? '\\Bigl(\\frac{S}{N}\\Bigr)_o=3\\beta_f^2P_{m_n}\\Bigl(\\frac{S}{N}\\Bigr)_b'
        : '\\Bigl(\\frac{S}{N}\\Bigr)_o=\\beta_p^2P_{m_n}\\Bigl(\\frac{S}{N}\\Bigr)_b', true);

      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Bandwidth ratio $\\Omega=2(\\beta+1)$</dt><dd>${N(2*e,0)}</dd></div>
        <div><dt>Noise kept by the filter</dt><dd>${keep >= 0.01 ? N(100*keep,1) : N(100*keep,2)} %</dd></div>
        <div><dt>Gain over baseband</dt><dd>${N(g,1)}</dd></div>
        <div><dt>Gain in dB</dt><dd>${N(dB(g),1)} dB</dd></div>`);

      const head = fm ? 'FM' : 'PM';
      const body = fm
        ? `The noise grows as $f^2$ toward the band edge $(\\beta+1)W$. The filter keeps $1/(\\beta+1)^3$ of it, the quiet part near $f=0$.`
        : `The noise is flat across the band. The filter keeps $1/(\\beta+1)$ of it, so PM gains less than FM at the same $\\beta$.`;
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${head}</span>${body}</div>`);

      root.querySelector('[data-out="b"]').textContent = String(st.b);
      root.querySelectorAll('[data-seg]').forEach(bt=>
        bt.setAttribute('aria-pressed', String(bt.dataset.val===st[bt.dataset.seg])));
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Modulation <span class="seg">
                <button data-seg="x" data-val="pm">PM</button>
                <button data-seg="x" data-val="fm">FM</button></span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Modulation index $\\beta$</span> <span class="val" data-out="b">5</span></label>
                <input type="range" data-v="b" min="1" max="10" step="1" value="5"></div>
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
     TH · THRESHOLD AND DE-EMPHASIS
     A tone (P_mn = 0.5) with W = 15 kHz. Above the threshold
     (S/N)_b,th = 20(beta+1) the output SNR is 3 beta^2 P_mn (S/N)_b times
     the de-emphasis gain (W/f0)^3/(3[W/f0 - arctan(W/f0)]), f0 = 1/(2 pi tau);
     below it no output SNR is shown. The noise plot draws N0 f^2/Ac^2 and,
     with de-emphasis, N0 f^2/Ac^2/(1 + f^2/f0^2), in units of N0/Ac^2 kHz^2.
     The readout and both plots use these same laws.
     ======================================================================= */
  const TH = (() => {
    const Pmn = 0.5, W = 15;
    let st = { b:5, snr:25, de:'off' };
    const f0of = de => de === 'off' ? Infinity : 1/(TAU*(de === '75' ? 75e-3 : 50e-3));   // kHz
    const pre = f0 => { if(!isFinite(f0)) return 1; const x = W/f0; return x*x*x/(3*(x - Math.atan(x))); };

    function draw(root){
      const b = st.b, th = dB(20*(b + 1)), f0 = f0of(st.de), gp = pre(f0);
      const gFM = 3*b*b*Pmn, above = st.snr >= th, out = st.snr + dB(gFM) + dB(gp);
      const ph2 = PHONE(), gh = GH(root), w = ph2 ? 300 : 680;
      const pad = {l:ph2?50:66,r:ph2?16:26,t:24,b:40};

      /* output SNR against baseband SNR: solid above threshold, none below */
      const ax = P.Axes({w,h:ph2?230:gh(185),xr:[10,40],yr:[10,100],xlabel:'(S/N)_b\\;(\\text{dB})',ylabel:'(S/N)_o\\;(\\text{dB})',
        pad,xstep:5,ystep:20});
      ax.rect(10, 10, th, 100, {fill:P.COL.dec.err});
      ax.curve(x=>x >= th ? x + dB(gFM) + dB(gp) : NaN, {color:P.COL.out, width:2.6, n:300});
      ax.vline(th, {color:P.COL.err, dash:'6 4'});
      if(above) ax.point(st.snr, out, {color:P.COL.err, r:5});

      /* the output noise PSD across the message band, with and without de-emphasis */
      const bx = P.Axes({w,h:ph2?230:gh(165),xr:[0,15],yr:[0,300],xlabel:'f\\;(\\text{kHz})',ylabel:'S_{n_o}\\;(N_0/A_c^2\\cdot\\text{kHz}^2)',
        pad,xstep:3,ystep:100});
      bx.curve(f=>f*f, {color:P.COL.err, width:2.2, dash:'7 5', n:300});
      if(isFinite(f0)){
        bx.area(f=>f*f/(1 + f*f/(f0*f0)), 0, 15, {color:P.COL.dec.out});
        bx.curve(f=>f*f/(1 + f*f/(f0*f0)), {color:P.COL.out, width:2.6, n:300});
      }

      const lg1 = `${L('out','\\text{FM output}')}${L('err','\\text{threshold}',true)}`;
      const lg2 = `${L('err','\\text{no de-emphasis}',true)}${isFinite(f0) ? L('out','\\text{de-emphasised}') : ''}`;
      root.querySelector('.plots').innerHTML = ph2
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div>${legendRow(lg2)}`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div><div class="plot-wrap">${bx.svg()}<div class="legend in-plot lg-at-tr">${lg2}</div></div>`;

      root.querySelector('.lab-eq').innerHTML = T('\\Bigl(\\frac{S}{N}\\Bigr)_{b,\\text{th}}=20(\\beta+1)', true);

      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Threshold</dt><dd>${N(th,1)} dB</dd></div>
        <div><dt>Margin</dt><dd>${N(st.snr - th,1)} dB</dd></div>
        <div><dt>De-emphasis gain</dt><dd>${N(dB(gp),1)} dB</dd></div>
        <div><dt>Output $(S/N)_o$</dt><dd>${above ? N(out,1)+' dB' : 'not valid'}</dd></div>`);

      const head = above ? 'Above threshold' : 'Below threshold';
      const body = above
        ? `$(S/N)_o=(S/N)_b+${N(dB(gFM),1)}+${N(dB(gp),1)}$ dB. A larger $\\beta$ adds gain but moves the red line right.`
        : `The noise phasor can circle the origin and the output clicks. Raise $(S/N)_b$ above $${N(th,1)}$ dB or lower $\\beta$.`;
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${head}</span>${body}</div>`);

      root.querySelector('[data-out="b"]').textContent = String(st.b);
      root.querySelector('[data-out="snr"]').textContent = String(st.snr);
      root.querySelectorAll('[data-seg]').forEach(bt=>
        bt.setAttribute('aria-pressed', String(bt.dataset.val===st[bt.dataset.seg])));
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>De-emphasis <span class="seg">
                <button data-seg="de" data-val="off">off</button>
                <button data-seg="de" data-val="75">$75$ $\\mu$s</button>
                <button data-seg="de" data-val="50">$50$ $\\mu$s</button></span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Modulation index $\\beta$</span> <span class="val" data-out="b">5</span></label>
                <input type="range" data-v="b" min="1" max="8" step="1" value="5"></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Baseband SNR $(S/N)_b$, dB</span> <span class="val" data-out="snr">25</span></label>
                <input type="range" data-v="snr" min="10" max="40" step="1" value="25"></div>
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
     CP · COMPARING ANALOG SYSTEMS
     At one baseband SNR: SSB gives (S/N)_b, conventional AM gives
     eta (S/N)_b with eta = a^2 P_mn/(1 + a^2 P_mn), FM gives
     3 beta^2 P_mn (S/N)_b above its threshold 20(beta+1) and no valid
     value below it. The bandwidth over W is 1, 2 and 2(beta+1). The lines,
     the stems and the readouts use these same laws.
     ======================================================================= */
  const CP = (() => {
    let st = { snr:25, a:9, b:5, msg:'speech' };

    function draw(root){
      const Pmn = st.msg === 'tone' ? 0.5 : 0.1, a = st.a/10, b = st.b;
      const eta = a*a*Pmn/(1 + a*a*Pmn), gFM = 3*b*b*Pmn, th = dB(20*(b + 1));
      const ssb = st.snr, am = st.snr + dB(eta), fm = st.snr + dB(gFM), fmOk = st.snr >= th;
      const ph2 = PHONE(), gh = GH(root), w = ph2 ? 300 : 680;
      const pad = {l:ph2?50:66,r:ph2?16:26,t:24,b:40};

      /* output SNR against baseband SNR for the three systems */
      const ax = P.Axes({w,h:ph2?230:gh(190),xr:[5,45],yr:[-20,90],xlabel:'(S/N)_b\\;(\\text{dB})',ylabel:'(S/N)_o\\;(\\text{dB})',
        pad,xstep:5,ystep:20});
      ax.curve(x=>x, {color:P.COL.in, width:2.4, n:100});
      ax.curve(x=>x + dB(eta), {color:P.COL.h, width:2.4, dash:'7 5', n:100});
      ax.curve(x=>x >= th ? x + dB(gFM) : NaN, {color:P.COL.out, width:2.6, n:300});
      ax.curve(x=>x < th ? x + dB(gFM) : NaN, {color:P.COL.out, width:1.4, dash:'2 4', n:300});
      ax.vline(st.snr, {color:P.COL.muted, dash:'4 4'});
      ax.point(st.snr, ssb, {color:P.COL.in, r:5}); ax.point(st.snr, am, {color:P.COL.h, r:5});
      if(fmOk) ax.point(st.snr, fm, {color:P.COL.out, r:5});

      /* bandwidth over W for each system */
      const bx = P.Axes({w,h:ph2?230:gh(160),xr:[0.4,3.6],yr:[0,22],xlabel:'\\text{system}',ylabel:'B_T/W',
        pad,xticksOverride:[1,2,3],xtickfmt:v=>['','SSB','AM','FM'][v]||'',yticksOverride:[5,10,15,20]});
      bx.stem([[1,1]], {color:P.COL.in}); bx.stem([[2,2]], {color:P.COL.h}); bx.stem([[3,2*(b + 1)]], {color:P.COL.out});

      const lg1 = `${L('in','\\text{SSB}')}${L('h','\\text{AM}',true)}${L('out','\\text{FM}')}`;
      root.querySelector('.plots').innerHTML = ph2
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div>`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div><div class="plot-wrap">${bx.svg()}</div>`;

      root.querySelector('.lab-eq').innerHTML = T('\\Bigl(\\frac{S}{N}\\Bigr)_o=\\Bigl(\\frac{S}{N}\\Bigr)_b,\\quad\\eta\\Bigl(\\frac{S}{N}\\Bigr)_b,\\quad3\\beta^2P_{m_n}\\Bigl(\\frac{S}{N}\\Bigr)_b', true);

      root.querySelector('.ro').innerHTML = M(`
        <div><dt>SSB $(S/N)_o$</dt><dd>${N(ssb,1)} dB</dd></div>
        <div><dt>AM $(S/N)_o$</dt><dd>${N(am,1)} dB</dd></div>
        <div><dt>FM $(S/N)_o$</dt><dd>${fmOk ? N(fm,1)+' dB' : 'below threshold'}</dd></div>
        <div><dt>FM threshold</dt><dd>${N(th,1)} dB</dd></div>`);

      const head = fmOk ? 'FM above threshold' : 'FM below threshold';
      const body = fmOk
        ? (gFM > 1
          ? `FM leads SSB by $${N(dB(gFM),1)}$ dB and uses $${N(2*(b + 1),0)}W$ of bandwidth. AM trails SSB by $${N(-dB(eta),1)}$ dB.`
          : `FM trails SSB by $${N(-dB(gFM),1)}$ dB: $3\\beta^2P_{m_n}<1$, so the wide band buys nothing. AM trails SSB by $${N(-dB(eta),1)}$ dB.`)
        : `FM needs $(S/N)_b\\ge${N(th,1)}$ dB at $\\beta=${b}$. Here SSB gives the best output, and AM trails it by $${N(-dB(eta),1)}$ dB.`;
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${head}</span>${body}</div>`);

      root.querySelector('[data-out="snr"]').textContent = String(st.snr);
      root.querySelector('[data-out="a"]').textContent = N(a,1);
      root.querySelector('[data-out="b"]').textContent = String(st.b);
      root.querySelectorAll('[data-seg]').forEach(bt=>
        bt.setAttribute('aria-pressed', String(bt.dataset.val===st[bt.dataset.seg])));
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Message <span class="seg">
                <button data-seg="msg" data-val="tone">tone</button>
                <button data-seg="msg" data-val="speech">speech</button></span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Baseband SNR $(S/N)_b$, dB</span> <span class="val" data-out="snr">25</span></label>
                <input type="range" data-v="snr" min="5" max="45" step="1" value="25"></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>AM index $a$</span> <span class="val" data-out="a">0.9</span></label>
                <input type="range" data-v="a" min="2" max="10" step="1" value="9"></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>FM index $\\beta$</span> <span class="val" data-out="b">5</span></label>
                <input type="range" data-v="b" min="1" max="8" step="1" value="5"></div>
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
     FR · NOISE FIGURE, LOSS AND REPEATERS
     A cable of d km at 1.5 dB/km split into K equal segments, each a line of
     loss L_s followed by an amplifier of gain L_s and noise figure F_a. The
     chain has F = K L_s F_a - (K - 1), and the transmitter power for
     (S/N)_o = 35 dB is P_T = 10^3.5 F N0 B with N0 = 4e-21 W/Hz and
     B = 5 kHz. The curve, the level plot and the readouts use this law.
     ======================================================================= */
  const FR = (() => {
    const N0B = 4e-21*5e3, a = 1.5, target = 35;
    let st = { d:240, K:20, Fa:6 };
    const Fof = (d, K, Fa) => { const Ls = Math.pow(10, a*d/K/10), F = Math.pow(10, Fa/10); return K*Ls*F - (K - 1); };
    const PTdBW = (d, K, Fa) => target + dB(Fof(d, K, Fa)*N0B);

    function draw(root){
      const d = st.d, K = st.K, Ls = a*d/K, F = Fof(d, K, st.Fa), PT = PTdBW(d, K, st.Fa);
      const ph2 = PHONE(), gh = GH(root), w = ph2 ? 300 : 680;
      const pad = {l:ph2?50:66,r:ph2?16:26,t:24,b:40};

      /* transmitter power against the number of segments */
      const ax = P.Axes({w,h:ph2?230:gh(185),xr:[1,30],yr:[-200,500],xlabel:'K',ylabel:'P_T\\;(\\text{dBW})',
        pad,xticksOverride:[10,20,30],ystep:100});
      ax.curve(k=>PTdBW(d, Math.max(1, k), st.Fa), {color:P.COL.out, width:2.6, n:300});
      ax.point(K, PT, {color:P.COL.err, r:5});

      /* the signal level along the line, dropping a dB/km and restored at each repeater */
      const lv = x => { const seg = d/K, r = x - seg*Math.min(K - 1, Math.floor(x/seg)); return PT - a*r; };
      const bx = P.Axes({w,h:ph2?230:gh(165),xr:[0,d],yr:[PT - Ls - 10, PT + 10],xlabel:'\\text{distance}\\;(\\text{km})',ylabel:'P\\;(\\text{dBW})',
        pad,xstep:d >= 200 ? 50 : 20,ytarget:3});
      bx.curve(lv, {color:P.COL.h, width:2.2, n:1600});

      const lg1 = `${L('out','P_T')}`;
      root.querySelector('.plots').innerHTML = ph2
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div>`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div><div class="plot-wrap">${bx.svg()}</div>`;

      root.querySelector('.lab-eq').innerHTML = T('F=K\\,L_sF_a-(K-1),\\qquad P_T=\\Bigl(\\frac{S}{N}\\Bigr)_oFN_0B', true);

      const W = Math.pow(10, PT/10), e = Math.floor(Math.log10(W)), mant = W/Math.pow(10, e);
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Segment loss $L_s$</dt><dd>${N(Ls,1)} dB</dd></div>
        <div><dt>Line noise figure $F$</dt><dd>${N(dB(F),1)} dB</dd></div>
        <div><dt>$P_T$ in dBW</dt><dd>${N(PT,1)} dBW</dd></div>
        <div><dt>$P_T$ in watts</dt><dd>$${N(mant,2)}\\times10^{${e}}$ W</dd></div>`);

      const head = K === 1 ? 'One amplifier at the end' : `${K} segments`;
      const body = K === 1
        ? `The whole loss, $${N(a*d,0)}$ dB, sits before the only amplifier. Add segments and watch $P_T$ fall.`
        : `Each segment loses $${N(Ls,1)}$ dB. The noise grows as $K$, so splitting the line further keeps lowering $P_T$ while $L_s$ is large.`;
      root.querySelector('.derive').innerHTML = M(`<div class="note warn"><span class="note-h">${head}</span>${body}</div>`);

      root.querySelector('[data-out="d"]').textContent = String(st.d);
      root.querySelector('[data-out="K"]').textContent = String(st.K);
      root.querySelector('[data-out="Fa"]').textContent = String(st.Fa);
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label><span>Cable length $d$, km</span> <span class="val" data-out="d">240</span></label>
                <input type="range" data-v="d" min="60" max="300" step="20" value="240"></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Segments $K$</span> <span class="val" data-out="K">20</span></label>
                <input type="range" data-v="K" min="1" max="30" step="1" value="20"></div>
              <div class="ctrl" style="grid-column:1/-1"><label><span>Amplifier noise figure $F_a$, dB</span> <span class="val" data-out="Fa">6</span></label>
                <input type="range" data-v="Fa" min="2" max="10" step="1" value="6"></div>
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

  return { DS, AE, FN, TH, CP, FR };
})());
