/* ==========================================================================
   Module 1 laboratories.

   C · Convolution — an input and a flipped, shifted impulse response, their
       product, and the output the integral of that product builds.
   F · Fourier series — partial sums of a pulse train, a triangle and a
       sawtooth, their lines, and the overshoot at a jump.
   T · Fourier transform — a pulse stretched, delayed and put on a carrier,
       with the magnitude and the phase of its transform.
   B · Bandwidth — the 3 dB, null-to-null and RMS widths of three pulses,
       and the product of duration and bandwidth.
   E · Energy through a filter — the share of energy or power an ideal
       lowpass filter keeps from a pulse, an exponential or a square wave.
   H · Hilbert transform — four signals beside their Hilbert transforms,
       applied once or twice, with energy and orthogonality read out.
   L · Complex envelope — a tone message entering x_I and x_Q as DSB, AM,
       SSB or PM, with the waveform, its envelope and the path of x~.

   Every card a laboratory draws follows the slide card language. Nothing is
   imported; the artifact is one file.
   ========================================================================== */
Object.assign(LABS, (function(){
  const T = LABS.KIT.T, T_ = (s, d=true) => LABS.KIT.T(s, d), M = LABS.KIT.M, fmt = LABS.KIT.F, GH = LABS.KIT.GH;
  const P = PLOT;
  const N = (v,d=3) => fmt(v,d), N3 = N;
  const TAU = 2*Math.PI;

  const PHONE = () => APP.state.layout === 'phone';
  const legendRow = (...items) => `<div class="legend">${items.join('')}</div>`;
  const L = (c,l,dash)=>`<i class="lg-${c}${dash?' lg-dash':''}">${T(l,false)}</i>`;

  const rect = t => Math.abs(t) < 0.5 ? 1 : 0;

  /* =======================================================================
     C · CONVOLUTION
     y(t) = integral of x(tau) h(t - tau) over the overlap of the two
     supports, by Simpson's rule. Each case carries its supports, the range
     of t the slider covers, and the closed form for the readout.
     ======================================================================= */
  const C = (() => {
    const CASES = {
      pp: { btn:'\\Pi*\\Pi', x:t=>rect(t), h:t=>rect(t), xs:[-0.5,0.5], hs:[-0.5,0.5],
            tr:[-2,2], yr:[-0.15,1.3], exact:'y(t)=\\Lambda(t)', xl:'\\Pi(\\tau)', hl:'\\Pi(t-\\tau)' },
      ex: { btn:'2\\Pi(t/2)*\\Pi(t-\\frac12)', x:t=>2*rect(t/2), h:t=>rect(t-0.5), xs:[-1,1], hs:[0,1],
            tr:[-2,3], yr:[-0.25,2.6],
            exact:'y(t)=\\begin{cases}2(t+1),&-1\\le t<0\\\\2,&0\\le t<1\\\\2(2-t),&1\\le t<2\\\\0,&\\text{otherwise}\\end{cases}',
            xl:'2\\,\\Pi(\\tau/2)', hl:'\\Pi(t-\\tau-\\frac12)' },
      ep: { btn:'e^{-2t}u_{-1}*\\Pi(t-\\frac12)', x:t=>t>=0?Math.exp(-2*t):0, h:t=>rect(t-0.5), xs:[0,8], hs:[0,1],
            tr:[-1,4], yr:[-0.15,1.3],
            exact:'y(t)=\\begin{cases}\\tfrac12\\big(1-e^{-2t}\\big),&0\\le t<1\\\\\\tfrac12\\big(e^{2}-1\\big)e^{-2t},&t\\ge1\\\\0,&t<0\\end{cases}',
            xl:'e^{-2\\tau}u_{-1}(\\tau)', hl:'\\Pi(t-\\tau-\\frac12)' }
    };
    let key = 'ex', pos = 0.5;

    /* the overlap of the supports of x(tau) and h(t - tau) */
    const overlap = (c, t) => [Math.max(c.xs[0], t - c.hs[1]), Math.min(c.xs[1], t - c.hs[0])];
    function conv(c, t){
      const [lo, hi] = overlap(c, t);
      if(!(hi > lo)) return 0;
      const K = 600, d = (hi - lo)/K; let s = 0;
      for(let i=0;i<=K;i++){
        /* nudge the end points inside, so a jump at an edge is read from its inner side */
        const u = lo + i*d + (i===0 ? 1e-9 : i===K ? -1e-9 : 0), w = (i===0||i===K) ? 1 : (i%2 ? 4 : 2);
        s += w*c.x(u)*c.h(t - u);
      }
      return s*d/3;
    }

    function draw(root){
      const c = CASES[key], t = pos, ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58, r:ph?16:26, t:20, b:40};
      const yv = conv(c, t), [lo, hi] = overlap(c, t);

      /* the input and the flipped, shifted impulse response on the tau axis */
      const ax = P.Axes({w, h:ph?200:gh(150), xr:c.tr, yr:c.yr, xlabel:'\\tau', ylabel:'\\text{amplitude}', pad, xstep:1, ytarget:3});
      ax.curve(c.x, {color:P.COL.in, width:2.2, n:1200});
      ax.curve(u=>c.h(t-u), {color:P.COL.h, width:2.2, n:1200});
      ax.vline(t, {color:P.COL.muted});

      /* their product, with the area the integral measures */
      const bx = P.Axes({w, h:ph?200:gh(150), xr:c.tr, yr:c.yr, xlabel:'\\tau', ylabel:'\\text{product}', pad, xstep:1, ytarget:3});
      if(hi > lo) bx.area(u=>c.x(u)*c.h(t-u), lo, hi, {color:P.COL.dec.mid, n:400});
      bx.curve(u=>c.x(u)*c.h(t-u), {color:P.COL.mid, width:2.2, n:1200});

      /* the output, drawn up to the present t */
      const cx = P.Axes({w, h:ph?200:gh(150), xr:c.tr, yr:c.yr, xlabel:'t', ylabel:'y(t)', pad, xstep:1, ytarget:3});
      const pts = []; for(let i=0;i<=300;i++){ const s = c.tr[0] + (t - c.tr[0])*i/300; pts.push([s, conv(c, s)]); }
      cx.poly(pts, {color:P.COL.out, width:2.4});
      cx.point(t, yv, {color:P.COL.out});

      const lg1 = `${L('in','x(\\tau)')}${L('h','h(t-\\tau)')}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div><div class="plot-wrap">${cx.svg()}</div>`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div>`
        + `<div class="plot-wrap">${bx.svg()}</div><div class="plot-wrap">${cx.svg()}</div>`;

      root.querySelector('.lab-eq').innerHTML = T(c.exact, true);
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Shift $t$</dt><dd>${N(t,2)}</dd></div>
        <div><dt>Output $y(t)$</dt><dd class="okv">${N(yv,3)}</dd></div>
        <div><dt>Overlap</dt><dd>${hi > lo ? T(`[${N(lo,2)},\\,${N(hi,2)}]`,false) : 'none'}</dd></div>`);
      root.querySelector('.derive').innerHTML = M(hi > lo
        ? `<div class="note ok"><span class="note-h">Overlap</span>The amber pulse covers $\\tau$ from ${T(N(lo,2),false)} to ${T(N(hi,2),false)} where $x(\\tau)\\ne0$. The shaded area there is $y(${N(t,2)})=${N(yv,3)}$.</div>`
        : `<div class="note warn"><span class="note-h">No overlap</span>$h(t-\\tau)$ and $x(\\tau)$ are never both nonzero at this $t$, so $y(t)=0$.</div>`);

      const sl = root.querySelector('[data-v=pos]');
      sl.min = c.tr[0]; sl.max = c.tr[1]; sl.value = pos;
      root.querySelector('[data-out=pos]').textContent = N(pos,2);
      root.querySelectorAll('[data-case]').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.case===key)));
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Signals <span class="seg">
                ${Object.entries(CASES).map(([k,c])=>`<button data-case="${k}">$${c.btn}$</button>`).join('')}</span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label>Shift $t$ <span class="val" data-out="pos">0.5</span></label>
                <input type="range" data-v="pos" min="-2" max="3" step="0.05" value="0.5"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
            <div class="note warn"><span class="note-h">Flip, then shift</span>The amber trace is $h$ reversed in $\\tau$ and then moved to $t$. Read the limits of the integral from the edges of the overlap.</div>
          </div></div>`);
      root.addEventListener('input', e=>{ if(e.target.dataset.v==='pos'){ pos = parseFloat(e.target.value); draw(root); } });
      root.addEventListener('click', e=>{ const b = e.target.closest('[data-case]'); if(!b) return;
        key = b.dataset.case; const r = CASES[key].tr; pos = Math.max(r[0], Math.min(r[1], pos)); draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     F · FOURIER SERIES
     Period T0 = 1 ms. Three signals with closed-form coefficients:
       pulse train of duty d, height 1, centred:  x_n = d sinc(n d)
       triangle from 1 at t = 0 to 0 at |t| = T0/2: x_n = (1/2) sinc^2(n/2)
       sawtooth t/T0 on [0, T0):                    x_0 = 1/2, x_n = j/(2 pi n)
     The partial sum takes every |n| <= N. Time in ms, frequency in kHz.
     ======================================================================= */
  const F = (() => {
    const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI*x)/(Math.PI*x);
    const SIGS = {
      pulse: { btn:'pulse train', x:(t,d)=>{ const u = ((t % 1) + 1.5) % 1 - 0.5; return Math.abs(u) < d/2 ? 1 : 0; },
               c:(n,d)=>[d*sinc(n*d), 0], top:1, eq:'x_n=d\\,\\operatorname{sinc}(nd)' },
      tri:   { btn:'triangle', x:t=>{ const u = ((t % 1) + 1.5) % 1 - 0.5; return 1 - 2*Math.abs(u); },
               c:n=>[0.5*sinc(n/2)**2, 0], top:1, eq:'x_n=\\tfrac12\\operatorname{sinc}^2\\!\\big(\\tfrac n2\\big)' },
      saw:   { btn:'sawtooth', x:t=>((t % 1) + 1) % 1,
               c:n=>n===0 ? [0.5, 0] : [0, 1/(2*Math.PI*n)], top:1, eq:'x_0=\\tfrac12,\\quad x_n=\\frac{j}{2\\pi n}' }
    };
    let st = { sig:'pulse', N:5, d:25 };

    function draw(root){
      const S = SIGS[st.sig], d = st.d/100, N = st.N, ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58, r:ph?16:26, t:20, b:40};
      const c = n => S.c(n, d);
      /* the partial sum: x_0 + sum over n of 2 Re{x_n e^{j 2 pi n t}} */
      const sN = t => { let s = c(0)[0];
        for(let n=1;n<=N;n++){ const [re, im] = c(n); s += 2*(re*Math.cos(TAU*n*t) - im*Math.sin(TAU*n*t)); }
        return s; };

      const ax = P.Axes({w, h:ph?220:gh(210), xr:[-1.5,1.5], yr:[-0.35,1.4], xlabel:'t\\;(\\text{ms})', ylabel:'\\text{amplitude}', pad, xstep:0.5, ystep:0.5});
      ax.curve(t=>S.x(t, d), {color:P.COL.in, width:1.5, dash:'6 4', n:2400});
      ax.curve(sN, {color:P.COL.mid, width:2.4, n:1500});

      const K = Math.max(12, N + 2);
      const bx = P.Axes({w, h:ph?200:gh(170), xr:[-K-0.8, K+0.8], yr:[0, 0.62], xlabel:'f\\;(\\text{kHz})', ylabel:'|x_n|', pad, xtarget:7, ystep:0.2});
      const on = [], off = [];
      for(let n=-K;n<=K;n++){ const [re, im] = c(Math.abs(n)); const m = Math.hypot(re, im); (Math.abs(n) <= N ? on : off).push([n, m]); }
      bx.stem(off, {color:P.COL.muted, r:2.2, width:1});
      bx.stem(on, {color:P.COL.mid});

      /* the peak of the partial sum above the top of the signal, on a fine grid of one period */
      let pk = -Infinity; for(let i=0;i<=4000;i++) pk = Math.max(pk, sN(-0.5 + i/4000));
      const over = pk - S.top;

      const lg1 = `${L('in','x(t)',true)}${L('mid','s_N(t)')}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div>`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div><div class="plot-wrap">${bx.svg()}</div>`;

      root.querySelector('.lab-eq').innerHTML = T(S.eq, true);
      const [r1, i1] = c(1);
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Average $x_0$</dt><dd>${N3(c(0)[0])}</dd></div>
        <div><dt>$|x_1|$</dt><dd>${N3(Math.hypot(r1, i1))}</dd></div>
        <div><dt>Overshoot</dt><dd class="${over > 0.02 ? 'warnv' : 'okv'}">${N3(Math.max(0, over))}</dd></div>`);
      const jump = st.sig !== 'tri';
      root.querySelector('.derive').innerHTML = M(jump
        ? `<div class="note warn"><span class="note-h">Overshoot at a jump</span>Near each jump the sum rises above the signal by about $9\\%$ of the jump. More harmonics make the bump narrower, not lower.</div>`
        : `<div class="note ok"><span class="note-h">No jump</span>The triangle is continuous, so $|x_n|$ falls like $1/n^2$ and a few harmonics already follow it closely.</div>`);

      root.querySelectorAll('[data-out]').forEach(o=>{ o.textContent = String(st[o.dataset.out]); });
      root.querySelector('.duty').style.display = st.sig === 'pulse' ? '' : 'none';
      root.querySelectorAll('[data-seg]').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.val===st[b.dataset.seg])));
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Signal <span class="seg">
                ${Object.entries(SIGS).map(([k,s])=>`<button data-seg="sig" data-val="${k}">${s.btn}</button>`).join('')}</span></label></div>
              <div class="ctrl"><label>Harmonics $N$ <span class="val" data-out="N">5</span></label>
                <input type="range" data-v="N" min="1" max="30" step="1" value="5"></div>
              <div class="ctrl duty"><label>Duty cycle, % <span class="val" data-out="d">25</span></label>
                <input type="range" data-v="d" min="10" max="90" step="5" value="25"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('input', e=>{ const k = e.target.dataset.v; if(!k) return; st[k] = parseInt(e.target.value, 10); draw(root); });
      root.addEventListener('click', e=>{ const b = e.target.closest('[data-seg]'); if(!b) return; st[b.dataset.seg] = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     T · FOURIER TRANSFORM
     x(t) = p(t - t0) cos(2 pi fc t), with p one of three pulses of width
     parameter T (ms):
       pulse    Pi(t/T)              P(f) = T sinc(fT)
       triangle Lambda(t/T)          P(f) = T sinc^2(fT)
       exp      e^{-t/T} u_{-1}(t)   P(f) = T / (1 + j 2 pi f T)
     The delay gives P(f) e^{-j 2 pi f t0}; the carrier gives half copies at
     +-fc, each with the phase of the delay at its own frequency. Time in ms,
     frequency in kHz.
     ======================================================================= */
  const Tl = (() => {
    const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI*x)/(Math.PI*x);
    /* complex numbers as [re, im] */
    const cmul = (a, b) => [a[0]*b[0] - a[1]*b[1], a[0]*b[1] + a[1]*b[0]];
    const SH = {
      pulse: { btn:'pulse', p:(t,T)=>Math.abs(t) < T/2 ? 1 : 0, P:(f,T)=>[T*sinc(f*T), 0], eq:'P(f)=T\\operatorname{sinc}(fT)' },
      tri:   { btn:'triangle', p:(t,T)=>Math.abs(t) < T ? 1 - Math.abs(t)/T : 0, P:(f,T)=>[T*sinc(f*T)**2, 0], eq:'P(f)=T\\operatorname{sinc}^2(fT)' },
      exp:   { btn:'exponential', p:(t,T)=>t >= 0 ? Math.exp(-t/T) : 0,
               P:(f,T)=>{ const d = 1 + (TAU*f*T)**2; return [T/d, -TAU*f*T*T/d]; }, eq:'P(f)=\\frac{T}{1+j2\\pi fT}' }
    };
    let st = { sh:'pulse', T:10, t0:0, fc:0 };

    function draw(root){
      const S = SH[st.sh], T = st.T/10, t0 = st.t0/10, fc = st.fc, ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58, r:ph?16:26, t:20, b:40};
      const delayed = f => cmul(S.P(f, T), [Math.cos(TAU*f*t0), -Math.sin(TAU*f*t0)]);
      const X = f => { if(fc === 0) return delayed(f);
        const a = delayed(f - fc), b = delayed(f + fc); return [(a[0] + b[0])/2, (a[1] + b[1])/2]; };
      const x = t => S.p(t - t0, T)*(fc ? Math.cos(TAU*fc*t) : 1);

      const ax = P.Axes({w, h:ph?190:gh(130), xr:[-3,6], yr:[-1.2,1.3], xlabel:'t\\;(\\text{ms})', ylabel:'x(t)', pad, xstep:1, ystep:1});
      ax.curve(x, {color:P.COL.in, width:2, n:2400});

      const top = Math.max(...Array.from({length:401}, (_,i)=>Math.hypot(...X(-8 + 16*i/400))));
      const bx = P.Axes({w, h:ph?190:gh(130), xr:[-8,8], yr:[0, 1.2*top], xlabel:'f\\;(\\text{kHz})', ylabel:'|X(f)|\\;(\\text{ms})', pad, xstep:2, ytarget:3});
      bx.curve(f=>Math.hypot(...X(f)), {color:P.COL.in, width:2.2, n:1600});

      /* the phase, drawn only where the magnitude is above 2 % of its peak */
      const cx = P.Axes({w, h:ph?190:gh(130), xr:[-8,8], yr:[-200,200], xlabel:'f\\;(\\text{kHz})', ylabel:'\\angle X(f)\\;(^\\circ)', pad, xstep:2, yticksOverride:[-180,0,180]});
      cx.curve(f=>{ const z = X(f); return Math.hypot(...z) > 0.02*top ? Math.atan2(z[1], z[0])*180/Math.PI : NaN; }, {color:P.COL.mid, width:1.8, n:1600});

      root.querySelector('.plots').innerHTML = `<div class="plot-wrap">${ax.svg()}</div><div class="plot-wrap">${bx.svg()}</div><div class="plot-wrap">${cx.svg()}</div>`;
      root.querySelector('.lab-eq').innerHTML = T_(`${S.eq},\\qquad X(f)=${fc ? '\\tfrac12P(f-f_c)e^{-j2\\pi(f-f_c)t_0}+\\tfrac12P(f+f_c)e^{-j2\\pi(f+f_c)t_0}' : 'P(f)\\,e^{-j2\\pi ft_0}'}`);
      const zero = st.sh === 'exp' ? null : 1/T;
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Area $X(0)$</dt><dd>${N3(X(0)[0], 3)} ms</dd></div>
        <div><dt>Peak $|X|$</dt><dd>${N3(top, 3)} ms</dd></div>
        <div><dt>${zero ? 'First zero of $P$' : 'Half-power $f$'}</dt><dd>${zero ? N3(zero, 3) : N3(1/(TAU*T), 3)} kHz</dd></div>`);
      const msg = fc
        ? `The carrier moves $P(f)$ to $\\pm${fc}$ kHz with half the height. The phase still carries the delay.`
        : t0
        ? `The delay of ${T_(N3(t0,2), false)} ms leaves $|X(f)|$ unchanged and tilts the phase by $-2\\pi ft_0$.`
        : 'A wider pulse has a narrower spectrum. The first zero, or the half-power point, sits at a frequency proportional to $1/T$.';
      root.querySelector('.derive').innerHTML = M(`<div class="note ok"><span class="note-h">${fc ? 'Carrier' : t0 ? 'Delay' : 'Width'}</span>${msg}</div>`);

      root.querySelectorAll('[data-out]').forEach(o=>{ const k = o.dataset.out; o.textContent = k === 'fc' ? String(st.fc) : N3(st[k]/10, 2); });
      root.querySelectorAll('[data-seg]').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.val===st[b.dataset.seg])));
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Pulse <span class="seg">
                ${Object.entries(SH).map(([k,s])=>`<button data-seg="sh" data-val="${k}">${s.btn}</button>`).join('')}</span></label></div>
              <div class="ctrl"><label>Pulse width, ms <span class="val" data-out="T">1</span></label>
                <input type="range" data-v="T" min="3" max="30" step="1" value="10"></div>
              <div class="ctrl"><label>Delay, ms <span class="val" data-out="t0">0</span></label>
                <input type="range" data-v="t0" min="0" max="20" step="1" value="0"></div>
              <div class="ctrl" style="grid-column:1/-1"><label>Carrier frequency, kHz <span class="val" data-out="fc">0</span></label>
                <input type="range" data-v="fc" min="0" max="5" step="1" value="0"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('input', e=>{ const k = e.target.dataset.v; if(!k) return; st[k] = parseInt(e.target.value, 10); draw(root); });
      root.addEventListener('click', e=>{ const b = e.target.closest('[data-seg]'); if(!b) return; st[b.dataset.seg] = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     B · BANDWIDTH
     Three pulses of duration parameter T (ms), each with a closed-form
     spectrum that depends on u = fT only:
       pulse     Pi(t/T)          |X| = T |sinc(u)|
       triangle  Lambda(t/T)      |X| = T sinc^2(u)
       Gaussian  e^{-pi (t/T)^2}  |X| = T e^{-pi u^2}
     The 3 dB point solves g(u) = 1/sqrt 2 by bisection; the first zero is
     u = 1 for the two pulses with edges; the RMS bandwidth is the closed
     form below (infinite for the pulse, whose |X|^2 falls only as 1/f^2).
     The bandpass case moves the spectrum to fc = 8 kHz and doubles the 3 dB
     and null-to-null widths. Time in ms, frequency in kHz.
     ======================================================================= */
  const B = (() => {
    const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI*x)/(Math.PI*x);
    const FC = 8;
    const SH = {
      pulse: { btn:'pulse', x:(t,T)=>Math.abs(t) < T/2 ? 1 : 0, g:u=>Math.abs(sinc(u)), s:u=>sinc(u), zero:1, rms:Infinity,
               eq:'|X(f)|=T|\\operatorname{sinc}(fT)|' },
      tri:   { btn:'triangle', x:(t,T)=>Math.abs(t) < T ? 1 - Math.abs(t)/T : 0, g:u=>sinc(u)**2, s:u=>sinc(u)**2, zero:1, rms:Math.sqrt(3)/(2*Math.PI),
               eq:'|X(f)|=T\\operatorname{sinc}^2(fT)' },
      gauss: { btn:'Gaussian', x:(t,T)=>Math.exp(-Math.PI*(t/T)**2), g:u=>Math.exp(-Math.PI*u*u), s:u=>Math.exp(-Math.PI*u*u), zero:null, rms:1/(2*Math.sqrt(Math.PI)),
               eq:'|X(f)|=T\\,e^{-\\pi(fT)^2}' }
    };
    let st = { sh:'pulse', T:10, mode:'base' };
    /* the smallest u > 0 with g(u) = 1/sqrt 2, by bisection on (0, 0.9) */
    const u3 = g => { let lo = 0, hi = 0.9; for(let i=0;i<60;i++){ const m = (lo+hi)/2; if(g(m) > Math.SQRT1_2) lo = m; else hi = m; } return (lo+hi)/2; };

    function draw(root){
      const S = SH[st.sh], T = st.T/10, bp = st.mode === 'bp', ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58, r:ph?16:26, t:20, b:40};
      const b3 = (bp ? 2 : 1)*u3(S.g)/T, bn = S.zero ? (bp ? 2 : 1)*S.zero/T : null, br = bp ? null : S.rms/T;

      const ax = P.Axes({w, h:ph?190:gh(150), xr:[-3,3], yr:[-0.15,1.3], xlabel:'t\\;(\\text{ms})', ylabel:'x(t)', pad, xstep:1, ystep:0.5});
      ax.curve(t=>S.x(t, T)*(bp ? Math.cos(TAU*FC*t) : 1), {color:P.COL.in, width:bp?1.4:2.2, n:2400});
      if(bp) ax.curve(t=>S.x(t, T), {color:P.COL.in, width:1.2, dash:'6 4', n:1200});

      const f0 = bp ? FC : 0, fr = bp ? [FC-8, FC+8] : [-8, 8];
      const bx = P.Axes({w, h:ph?220:gh(210), xr:fr, yr:[0,1.5], xlabel:'f\\;(\\text{kHz})', ylabel:'|X(f)|/|X|_{\\max}', pad, xstep:2, ystep:0.5});
      /* bandpass: both copies, (1/2)[X(f-fc)+X(f+fc)], scaled so one copy peaks at 1 */
      bx.curve(f=>bp ? Math.abs(S.s((f - FC)*T) + S.s((f + FC)*T)) : S.g(f*T), {color:P.COL.in, width:2.4, n:1600});
      bx.hline(Math.SQRT1_2, {color:P.COL.muted});
      const half = bp ? b3/2 : b3;
      bx.span(f0 - (bp ? half : 0), f0 + half, 1.12, '', {color:P.COL.h}).note(f0 + half + 0.2, 1.09, 'B_{3\\text{dB}}', {tex:true, color:P.COL.h});
      if(bn){ const hn = bp ? bn/2 : bn; if(f0 + hn < fr[1]) bx.span(f0 - (bp ? hn : 0), f0 + hn, 1.36, '', {color:P.COL.muted}).note(f0 + hn + 0.2, 1.33, 'B_{\\text{null}}', {tex:true, color:P.COL.muted}); }
      if(br && isFinite(br) && br < fr[1]){ bx.vline(br, {color:P.COL.out}); bx.vline(-br, {color:P.COL.out}); }

      root.querySelector('.plots').innerHTML = `<div class="plot-wrap">${ax.svg()}</div><div class="plot-wrap">${bx.svg()}</div>`;
      root.querySelector('.lab-eq').innerHTML = T_(S.eq);
      const fmtB = v => v == null ? '—' : isFinite(v) ? N3(v, 3) + ' kHz' : 'infinite';
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>$B_{3\\text{dB}}$</dt><dd>${fmtB(b3)}</dd></div>
        <div><dt>Null to null</dt><dd>${S.zero ? fmtB(bn) : 'no zeros'}</dd></div>
        <div><dt>$W_{\\text{rms}}$</dt><dd>${bp ? 'baseband only' : fmtB(br)}</dd></div>
        <div><dt>$T\\times B_{3\\text{dB}}$</dt><dd class="okv">${N3(T*b3, 3)}</dd></div>`);
      const msg = bp
        ? 'The widths are those of the copy at $f_c$. The copy at $-f_c$ adds a small tail, so the true nulls move slightly or vanish.'
        : st.sh === 'pulse'
        ? 'The sharp edges make $|X(f)|^2$ fall only as $1/f^2$, so the integral of $f^2|X(f)|^2$ grows without bound. The RMS bandwidth is infinite.'
        : `Change $T$: every bandwidth scales as $1/T$, so $T\\times B_{3\\text{dB}}=${N3(T*b3,3)}$ stays the same for this shape.`;
      root.querySelector('.derive').innerHTML = M(`<div class="note ${st.sh==='pulse'&&!bp?'warn':'ok'}"><span class="note-h">${bp?'Two copies':st.sh==='pulse'?'Sharp edges':'Scaling'}</span>${msg}</div>`);

      root.querySelectorAll('[data-out]').forEach(o=>{ o.textContent = N3(st.T/10, 2); });
      root.querySelectorAll('[data-seg]').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.val===st[b.dataset.seg])));
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Pulse <span class="seg">
                ${Object.entries(SH).map(([k,s])=>`<button data-seg="sh" data-val="${k}">${s.btn}</button>`).join('')}</span></label></div>
              <div class="ctrl"><label>Duration, ms <span class="val" data-out="T">1</span></label>
                <input type="range" data-v="T" min="3" max="20" step="1" value="10"></div>
              <div class="ctrl"><label>Band <span class="seg">
                <button data-seg="mode" data-val="base">baseband</button>
                <button data-seg="mode" data-val="bp">at $8$ kHz</button></span></label></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('input', e=>{ const k = e.target.dataset.v; if(!k) return; st[k] = parseInt(e.target.value, 10); draw(root); });
      root.addEventListener('click', e=>{ const b = e.target.closest('[data-seg]'); if(!b) return; st[b.dataset.seg] = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     E · ENERGY THROUGH A FILTER
     Three signals with a duration parameter T (ms), through an ideal lowpass
     filter of cutoff W (kHz):
       pulse        Pi(t/T)          G(f) = T^2 sinc^2(fT),        E = T
       exponential  e^{-t/T} u(t)    G(f) = T^2/(1+(2 pi f T)^2),  E = T/2
       square wave  +-1, period T    lines 4/(pi n)^2 at odd n/T,  P = 1
     The energy kept is the integral of G over |f| < W: by Simpson's rule
     for the pulse, (T/pi) arctan(2 pi W T) for the exponential, and the sum
     of the lines inside the band for the square wave. Time in ms,
     frequency in kHz.
     ======================================================================= */
  const E = (() => {
    const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI*x)/(Math.PI*x);
    /* the integral of sinc^2 over (-a, a), by Simpson's rule */
    const sinc2Int = a => { const n = 2000, h = 2*a/n; let s = 2*sinc(a)**2;
      for(let i=1;i<n;i++) s += (i % 2 ? 4 : 2)*sinc(-a + i*h)**2;
      return s*h/3; };
    const SQ = n => n % 2 ? 4/(Math.PI*n)**2 : 0;
    const SH = {
      pulse: { btn:'pulse', x:(t,T)=>Math.abs(t) < T/2 ? 1 : 0, G:(f,T)=>(T*sinc(f*T))**2,
               tot:T=>T, kept:(W,T)=>T*sinc2Int(W*T), eq:'\\mathcal{G}_x(f)=T^2\\operatorname{sinc}^2(fT)' },
      exp:   { btn:'exponential', x:(t,T)=>t >= 0 ? Math.exp(-t/T) : 0, G:(f,T)=>T*T/(1 + (TAU*f*T)**2),
               tot:T=>T/2, kept:(W,T)=>T/Math.PI*Math.atan(TAU*W*T), eq:'\\mathcal{G}_x(f)=\\frac{T^2}{1+(2\\pi fT)^2}' },
      sq:    { btn:'square wave', x:(t,T)=>{ const u = ((t/T) % 1 + 1) % 1; return u < 0.25 || u >= 0.75 ? 1 : -1; },
               tot:()=>1, kept:(W,T)=>{ let s = 0; for(let n=1;n/T<W;n+=2) s += 2*SQ(n); return s; },
               eq:'S_x(f)=\\sum_{n\\ \\text{odd}}\\frac{4}{\\pi^2n^2}\\,\\delta\\!\\left(f-\\frac{n}{T}\\right)' }
    };
    let st = { sh:'pulse', T:10, W:10 };

    function draw(root){
      const S = SH[st.sh], T = st.T/10, W = st.W/10, per = st.sh === 'sq', ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58, r:ph?16:26, t:20, b:40};

      const ax = P.Axes({w, h:ph?190:gh(150), xr:[-3,3], yr:per?[-1.4,1.4]:[-0.15,1.3], xlabel:'t\\;(\\text{ms})', ylabel:'x(t)', pad, xstep:1, ystep:per?1:0.5});
      ax.curve(t=>S.x(t, T), {color:P.COL.in, width:2.2, n:2400});

      const bx = P.Axes({w, h:ph?220:gh(210), xr:[-5,5], yr:[0,1.25], xlabel:'f\\;(\\text{kHz})',
        ylabel:per ? 'S_x(f)/|x_1|^2' : '\\mathcal{G}_x(f)/\\mathcal{G}_x(0)', pad, xstep:1, ystep:0.5});
      if(per){
        for(let n=-9;n<=9;n++){ if(!SQ(n) || Math.abs(n/T) > 5) continue;
          const keep = Math.abs(n/T) < W;
          bx.impulse(n/T, SQ(n)/SQ(1), {color:keep ? P.COL.out : P.COL.muted, opacity:keep ? 1 : 0.4, width:keep ? 2.1 : 1.2, label:false}); }
      } else {
        const g0 = S.G(0, T);
        bx.area(f=>S.G(f, T)/g0, -W, W, {color:P.COL.dec.out, n:400});
        bx.curve(f=>S.G(f, T)/g0, {color:P.COL.in, width:2.4, n:1600});
      }
      bx.poly([[-5,0],[-W,0],[-W,1.12],[W,1.12],[W,0],[5,0]], {color:P.COL.h, width:1.6, dash:'7 4'});

      root.querySelector('.plots').innerHTML = `<div class="plot-wrap">${ax.svg()}</div><div class="plot-wrap">${bx.svg()}</div>`;
      root.querySelector('.lab-eq').innerHTML = T_(S.eq);
      const tot = S.tot(T), kept = S.kept(W, T), share = 100*kept/tot;
      const sym = per ? 'P' : '\\mathcal{E}';
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>$${sym}_x$</dt><dd>${N3(tot, 3)}</dd></div>
        <div><dt>$${sym}_y$, kept</dt><dd>${N3(kept, 3)}</dd></div>
        <div><dt>Share kept</dt><dd class="okv">${share.toFixed(1)} %</dd></div>`);
      const msg = per
        ? `Each line carries the power $|x_n|^2$, by Parseval's relation. The lines below $W$ hold ${share.toFixed(1)} % of $P_x=1$.`
        : `The shaded area is $\\mathcal{E}_y=\\int_{-W}^{W}\\mathcal{G}_x(f)\\,\\mathrm{d}f$. Halve $T$ and the spectrum widens, so the same $W$ keeps less.`;
      root.querySelector('.derive').innerHTML = M(`<div class="note ok"><span class="note-h">${per ? 'Parseval' : 'Rayleigh'}</span>${msg}</div>`);

      root.querySelectorAll('[data-out="T"]').forEach(o=>{ o.textContent = N3(T, 2); });
      root.querySelectorAll('[data-out="W"]').forEach(o=>{ o.textContent = N3(W, 2); });
      root.querySelectorAll('[data-seg]').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.val===st[b.dataset.seg])));
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Signal <span class="seg">
                ${Object.entries(SH).map(([k,s])=>`<button data-seg="sh" data-val="${k}">${s.btn}</button>`).join('')}</span></label></div>
              <div class="ctrl"><label>Duration or period, ms <span class="val" data-out="T">1</span></label>
                <input type="range" data-v="T" min="5" max="20" step="1" value="10"></div>
              <div class="ctrl"><label>Cutoff W, kHz <span class="val" data-out="W">1</span></label>
                <input type="range" data-v="W" min="1" max="40" step="1" value="10"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('input', e=>{ const k = e.target.dataset.v; if(!k) return; st[k] = parseInt(e.target.value, 10); draw(root); });
      root.addEventListener('click', e=>{ const b = e.target.closest('[data-seg]'); if(!b) return; st[b.dataset.seg] = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     H · HILBERT TRANSFORM
     Four signals with closed-form Hilbert transforms, t in ms:
       tone         cos(2 pi t)                   sin(2 pi t)
       square wave  sum over odd n <= N of        the same sum with sin
                    (4/(pi n)) (-1)^((n-1)/2) cos(2 pi n t)
       pulse        Pi(t)                         (1/pi) ln|(t+1/2)/(t-1/2)|
       sinc         sinc(2t)                      sin(pi t) sinc(t)
     Applied twice the transform gives -x. The readouts are numerical: the
     energy (or power) ratio and the product integral, by midpoint sums over
     a period for the periodic signals and over a long window for the
     others, with the 1/(pi t) tail of the pulse's transform added in closed
     form.
     ======================================================================= */
  const H = (() => {
    const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI*x)/(Math.PI*x);
    const sqSum = (t, N, fn) => { let s = 0; for(let n=1;n<=N;n+=2) s += 4/(Math.PI*n)*((n-1)/2 % 2 ? -1 : 1)*fn(TAU*n*t); return s; };
    const SH = {
      tone:  { btn:'tone', per:true, x:t=>Math.cos(TAU*t), xh:t=>Math.sin(TAU*t), yr:1.5,
               eq:'x=\\cos(2\\pi t),\\qquad \\hat{x}=\\sin(2\\pi t)' },
      sq:    { btn:'square wave', per:true, x:(t,N)=>sqSum(t, N, Math.cos), xh:(t,N)=>sqSum(t, N, Math.sin), yr:2.2,
               eq:'\\hat{x}_N=\\sum_{n\\ \\text{odd}}^{N}\\tfrac{4}{\\pi n}(-1)^{\\frac{n-1}{2}}\\sin(2\\pi nt)' },
      pulse: { btn:'pulse', per:false, L:50, h:1e-3, x:t=>Math.abs(t) < 0.5 ? 1 : 0, xh:t=>Math.log(Math.abs((t+0.5)/(t-0.5)))/Math.PI, yr:1.6,
               tail:L=>2/(Math.PI*Math.PI*L), eq:'\\hat{x}(t)=\\tfrac1\\pi\\ln\\left|\\tfrac{t+1/2}{t-1/2}\\right|' },
      sinc:  { btn:'sinc', per:false, L:200, h:5e-3, x:t=>sinc(2*t), xh:t=>Math.sin(Math.PI*t)*sinc(t), yr:1.3,
               tail:()=>0, eq:'\\hat{x}(t)=\\sin(\\pi t)\\operatorname{sinc}(t)' }
    };
    let st = { sh:'tone', N:5, twice:'off' };

    /* energy (or power) of x and x-hat, and the product integral */
    function sums(S, N){
      let ex = 0, eh = 0, xp = 0;
      if(S.per){ const M = 4000;
        for(let i=0;i<M;i++){ const t = (i + 0.5)/M - 0.5, a = S.x(t, N), b = S.xh(t, N); ex += a*a; eh += b*b; xp += a*b; }
        return { ex:ex/M, eh:eh/M, xp:xp/M }; }
      const M = Math.round(2*S.L/S.h);
      for(let i=0;i<M;i++){ const t = -S.L + (i + 0.5)*S.h, a = S.x(t), b = S.xh(t); ex += a*a; eh += b*b; xp += a*b; }
      return { ex:ex*S.h, eh:eh*S.h + S.tail(S.L), xp:xp*S.h };
    }

    function draw(root){
      const S = SH[st.sh], N = st.N, two = st.twice === 'on', ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58, r:ph?16:26, t:20, b:40};
      const ax = P.Axes({w, h:ph?260:gh(380), xr:[-2,2], yr:[-S.yr, S.yr], xlabel:'t\\;(\\text{ms})', ylabel:'\\text{amplitude}', pad, xstep:0.5, ystep:0.5});
      ax.curve(t=>S.x(t, N), {color:P.COL.in, width:2.4, n:2400});
      if(two) ax.curve(t=>-S.x(t, N), {color:P.COL.out, width:2.2, dash:'8 5', n:2400});
      else ax.curve(t=>{ const v = S.xh(t, N); return Math.abs(v) > S.yr*1.05 ? NaN : v; }, {color:P.COL.out, width:2.2, dash:'8 5', n:2400});

      root.querySelector('.plots').innerHTML = `<div class="plot-wrap">${ax.svg()}</div>`;
      root.querySelector('.lab-eq').innerHTML = T_(S.eq);
      root.querySelector('.leg').innerHTML = legendRow(L('in','x(t)'), L('out', two ? '\\hat{\\hat{x}}(t)=-x(t)' : '\\hat{x}(t)', true));
      const r = sums(S, N), sym = S.per ? 'P' : '\\mathcal{E}';
      const xp = Math.abs(r.xp) < 5e-4 ? 0 : r.xp;
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>$${sym}_x$</dt><dd>${N3(r.ex, 3)}</dd></div>
        <div><dt>$${sym}_{\\hat{x}}/${sym}_x$</dt><dd class="okv">${r.eh/r.ex > 0.995 && r.eh/r.ex < 1.005 ? '1.00' : (r.eh/r.ex).toFixed(3)}</dd></div>
        <div><dt>${S.per ? 'Mean of' : '$\\int$'} $x\\hat{x}$</dt><dd class="okv">${N3(xp, 3)}</dd></div>`);
      const msg = two
        ? 'Two $90^\\circ$ delays make $180^\\circ$: every frequency changes sign, so $\\hat{\\hat{x}}=-x$.'
        : st.sh === 'pulse'
          ? 'The jumps of $x(t)$ become logarithmic peaks in $\\hat{x}(t)$. The energy is the same, and $x\\hat{x}$ integrates to zero.'
          : '$x$ is even and $\\hat{x}$ is odd, so their product is odd and integrates to zero.';
      root.querySelector('.derive').innerHTML = M(`<div class="note ok"><span class="note-h">${two ? 'Sign reversal' : 'Orthogonality'}</span>${msg}</div>`);
      root.querySelector('.nctl').style.display = st.sh === 'sq' ? '' : 'none';
      root.querySelectorAll('[data-out="N"]').forEach(o=>{ o.textContent = String(N); });
      root.querySelectorAll('[data-seg]').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.val===st[b.dataset.seg])));
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots"></div><div class="leg"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Signal <span class="seg">
                ${Object.entries(SH).map(([k,s])=>`<button data-seg="sh" data-val="${k}">${s.btn}</button>`).join('')}</span></label></div>
              <div class="ctrl"><label>Transform twice <span class="seg">
                <button data-seg="twice" data-val="off">once</button>
                <button data-seg="twice" data-val="on">twice</button></span></label></div>
              <div class="ctrl nctl"><label>Harmonics up to N <span class="val" data-out="N">5</span></label>
                <input type="range" data-v="N" min="1" max="15" step="2" value="5"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('input', e=>{ const k = e.target.dataset.v; if(!k) return; st[k] = parseInt(e.target.value, 10); draw(root); });
      root.addEventListener('click', e=>{ const b = e.target.closest('[data-seg]'); if(!b) return; st[b.dataset.seg] = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  /* =======================================================================
     L · COMPLEX ENVELOPE
     Four ways a tone message m(t) = cos(2 pi t) (t in ms, so 1 kHz) enters
     the complex envelope x~ = x_I + j x_Q:
       DSB  x~ = cos(2 pi t)                  a segment of the real axis
       AM   x~ = 1 + a cos(2 pi t)            a segment from 1-a to 1+a
       SSB  x~ = cos(2 pi t) + j sin(2 pi t)  the unit circle
       PM   x~ = exp(j b sin(2 pi t))         an arc of the unit circle
     The waveform is x(t) = Re[x~ e^{j 2 pi fc t}] with its envelope +-|x~|;
     the second plot is the path of x~ in the complex plane.
     ======================================================================= */
  const Lb = (() => {
    const SH = {
      dsb: { btn:'DSB', par:false, z:(t)=>[Math.cos(TAU*t), 0], eq:'\\tilde{x}(t)=\\cos(2\\pi t)' },
      am:  { btn:'AM', par:'Modulation index a', z:(t,p)=>[1 + p*Math.cos(TAU*t), 0], eq:'\\tilde{x}(t)=1+a\\cos(2\\pi t)' },
      ssb: { btn:'SSB', par:false, z:(t)=>[Math.cos(TAU*t), Math.sin(TAU*t)], eq:'\\tilde{x}(t)=\\cos(2\\pi t)+j\\sin(2\\pi t)' },
      pm:  { btn:'PM', par:'Phase deviation, rad', z:(t,p)=>[Math.cos(p*Math.sin(TAU*t)), Math.sin(p*Math.sin(TAU*t))], eq:'\\tilde{x}(t)=e^{j\\beta\\sin(2\\pi t)}' }
    };
    let st = { sh:'am', fc:8, p:5 };

    function draw(root){
      const S = SH[st.sh], fc = st.fc, p = st.p/10, ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pad = {l:ph?44:58, r:ph?16:26, t:20, b:40};
      const V = t => { const [i, q] = S.z(t, p); return Math.hypot(i, q); };
      const x = t => { const [i, q] = S.z(t, p); return i*Math.cos(TAU*fc*t) - q*Math.sin(TAU*fc*t); };
      const ym = Math.max(2.3, 1.15*(st.sh === 'am' ? 1 + p : 1));   // room for the largest envelope
      const ax = P.Axes({w, h:ph?190:gh(170), xr:[0,2], yr:[-ym,ym], xlabel:'t\\;(\\text{ms})', ylabel:'x(t)', pad, xstep:0.5, ystep:1});
      ax.curve(x, {color:P.COL.in, width:1.6, n:3000});
      ax.curve(V, {color:P.COL.out, width:2, dash:'7 4', n:800});
      ax.curve(t=>-V(t), {color:P.COL.out, width:2, dash:'7 4', n:800});

      /* equal scales on both axes, so a circle stays round */
      const bh = ph ? 220 : gh(230), span = 2.3*(w - pad.l - pad.r)/(bh - pad.t - pad.b);
      const bx = P.Axes({w, h:bh, xr:[-span,span], yr:[-2.3,2.3], xlabel:'x_I', ylabel:'x_Q', pad, xstep:1, ystep:1});
      const path = []; for(let i=0;i<=400;i++){ const [a, b] = S.z(i/400, p); path.push([a, b]); }
      bx.poly(path, {color:P.COL.h, width:2.6});
      const [a0, b0] = S.z(0, p); bx.point(a0, b0, {color:P.COL.h});

      root.querySelector('.plots').innerHTML = `<div class="plot-wrap">${ax.svg()}</div><div class="plot-wrap">${bx.svg()}</div>`;
      root.querySelector('.lab-eq').innerHTML = T_(S.eq);
      let vmin = Infinity, vmax = 0, th = [];
      for(let i=0;i<=2000;i++){ const t = i/2000, v = V(t); vmin = Math.min(vmin, v); vmax = Math.max(vmax, v);
        const [i_, q] = S.z(t, p); if(v > 1e-9) th.push(Math.atan2(q, i_)); }
      const swing = st.sh === 'ssb' ? 360 : (Math.max(...th) - Math.min(...th))*180/Math.PI;
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>$\\min V$</dt><dd>${N3(vmin, 2)}</dd></div>
        <div><dt>$\\max V$</dt><dd>${N3(vmax, 2)}</dd></div>
        <div><dt>$\\theta$ swing</dt><dd class="okv">${Math.round(swing)}°</dd></div>`);
      const MSG = {
        dsb:'$\\tilde{x}$ stays on the real axis and passes through $0$. Where $\\cos(2\\pi t)<0$, $\\theta$ jumps by $180^\\circ$ and $V=|\\cos(2\\pi t)|$.',
        am: p <= 1 ? '$\\tilde{x}$ stays real and positive for $a\\le1$. The envelope $V=1+a\\cos(2\\pi t)$ is the message, so an envelope detector recovers it.'
            : '$\\tilde{x}$ crosses zero for $a>1$. The envelope is $V=|1+a\\cos(2\\pi t)|$, which no longer follows the message, so an envelope detector distorts it.',
        ssb:'$\\tilde{x}=e^{j2\\pi t}$ turns once per message period. $V=1$: one-tone SSB is a single carrier at $f_c+1$ kHz.',
        pm:'$\\tilde{x}$ stays on the unit circle, so $V=1$. The message is in the angle, which swings by $\\pm\\beta$.' };
      root.querySelector('.derive').innerHTML = M(`<div class="note ${st.sh === 'am' && p > 1 ? 'warn' : 'ok'}"><span class="note-h">${S.btn}</span>${MSG[st.sh]}</div>`);
      root.querySelector('.pctl').style.display = S.par ? '' : 'none';
      root.querySelector('.plab').textContent = S.par || '';
      root.querySelectorAll('[data-out="fc"]').forEach(o=>{ o.textContent = String(fc); });
      root.querySelectorAll('[data-out="p"]').forEach(o=>{ o.textContent = N3(p, 1); });
      root.querySelectorAll('[data-seg]').forEach(b=>b.setAttribute('aria-pressed', String(b.dataset.val===st[b.dataset.seg])));
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Message enters as <span class="seg">
                ${Object.entries(SH).map(([k,s])=>`<button data-seg="sh" data-val="${k}">${s.btn}</button>`).join('')}</span></label></div>
              <div class="ctrl"><label>Carrier frequency, kHz <span class="val" data-out="fc">8</span></label>
                <input type="range" data-v="fc" min="4" max="20" step="1" value="8"></div>
              <div class="ctrl pctl"><label><span class="plab">Modulation index a</span> <span class="val" data-out="p">0.5</span></label>
                <input type="range" data-v="p" min="0" max="20" step="1" value="5"></div>
            </div>
            <dl class="readout ro"></dl>
            <div class="derive stack"></div>
          </div></div>`);
      root.addEventListener('input', e=>{ const k = e.target.dataset.v; if(!k) return; st[k] = parseInt(e.target.value, 10); draw(root); });
      root.addEventListener('click', e=>{ const b = e.target.closest('[data-seg]'); if(!b) return; st[b.dataset.seg] = b.dataset.val; draw(root); });
      draw(root);
      root.redraw = () => draw(root);
    }};
  })();

  return { C, F, T: Tl, B, E, H, L: Lb };
})());
