/* ==========================================================================
   Module 2 laboratories.

   D · DSB-SC AM — a message of tones on a carrier, its line spectrum, and
       coherent demodulation with a phase and a frequency error.
   A · Conventional AM — the index, overmodulation, the line spectrum, the
       power split and the ideal envelope detector.
   S · SSB AM — upper or lower sideband by the phase-shift method, and coherent
       demodulation with a phase or a frequency error.
   V · VSB AM — the vestigial-sideband filter and the condition that makes the
       demodulated spectrum flat.
   N · Envelope detector — the time constant RC against the carrier period
       and the message period.
   Q · QCM — two messages on quadrature carriers, and the crosstalk a phase
       error causes in each output.
   R · Superheterodyne — tuning, the image station, and how much the RF
       filter rejects it.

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

  /* Messages made of tones, [frequency in kHz, amplitude] pairs, so every
     spectrum is a set of lines and every power is a sum of squares over two. */
  const MSGS = {
    tone: [[1, 1]],
    two:  [[1, 0.6], [2.5, 0.4]],
    band: [[0.6, 0.4], [1.2, 0.3], [1.8, 0.25], [2.4, 0.2], [3.0, 0.15]]
  };
  const mOf = tones => t => tones.reduce((s,[f,a])=>s + a*Math.cos(TAU*f*t), 0);
  const powerOf = tones => tones.reduce((s,[,a])=>s + a*a/2, 0);

  /* =======================================================================
     D · DSB-SC AM
     u(t) = A_c m(t) cos(2 pi f_c t), A_c = 2. The receiver multiplies by
     cos(2 pi (f_c + df) t + phi) and keeps the baseband part, so the output
     is (A_c/2) m(t) cos(2 pi df t + phi). Time in ms, frequency in kHz.
     ======================================================================= */
  const D = (() => {
    const AC = 2;
    let st = { msg:'two', fc:10, phi:0, df:0 };

    function draw(root){
      const tones = MSGS[st.msg], m = mOf(tones), fc = st.fc, phi = st.phi*Math.PI/180, df = st.df/1000;
      const W = Math.max(...tones.map(([f])=>f)), Pm = powerOf(tones), Pu = AC*AC*Pm/2;
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pk = tones.reduce((s,[,a])=>s+a, 0)*AC;

      /* the wave in time, with the envelope +-A_c m(t) dashed */
      const ax = P.Axes({w,h:ph?230:gh(150),xr:[0,4],yr:[-1.15*pk,1.15*pk],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:1,ytarget:3});
      ax.curve(t=>AC*m(t), {color:P.COL.in, width:1.2, dash:'6 4', n:600});
      ax.curve(t=>-AC*m(t), {color:P.COL.in, width:1.2, dash:'6 4', n:600});
      ax.curve(t=>AC*m(t)*Math.cos(TAU*fc*t), {color:P.COL.in, width:1.4, n:3000});

      /* the line spectrum: each tone (f, a) gives four lines of weight A_c a/4 */
      const top = Math.max(...tones.map(([,a])=>AC*a/4));
      const bx = P.Axes({w,h:ph?230:gh(150),xr:[-24,24],yr:[0,1.35*top],xlabel:'f\\;(\\text{kHz})',ylabel:'U(f)',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:ph?12:6,ytarget:3});
      tones.forEach(([f,a])=>[fc-f,fc+f,-fc+f,-fc-f].forEach(x=>bx.impulse(x, AC*a/4, {color:P.COL.in, label:false})));
      bx.span(fc-W, fc+W, 1.2*top, 'B_T', {tex:true, color:P.COL.h});

      /* the demodulated output against (A_c/2) m(t) */
      const cx = P.Axes({w,h:ph?230:gh(150),xr:[0,4],yr:[-0.6*pk,0.6*pk],xlabel:'t\\;(\\text{ms})',ylabel:'y(t)',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:1,ytarget:3});
      cx.curve(t=>AC/2*m(t), {color:P.COL.in, width:1.4, dash:'6 4', n:800});
      cx.curve(t=>AC/2*m(t)*Math.cos(TAU*df*t+phi), {color:P.COL.out, width:2.4, n:800});

      const lg1 = `${L('in','u(t)')}${L('in','\\pm A_cm(t)',true)}`;
      const lg3 = `${L('in','\\tfrac{A_c}{2}m(t)',true)}${L('out','y(t)')}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div>`
        + `<div class="plot-wrap">${cx.svg()}</div>${legendRow(lg3)}`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div>`
        + `<div class="plot-wrap">${bx.svg()}</div>`
        + `<div class="plot-wrap">${cx.svg()}<div class="legend in-plot lg-at-tr">${lg3}</div></div>`;

      root.querySelector('.lab-eq').innerHTML = T('y(t)=\\tfrac{A_c}{2}\\,m(t)\\cos(2\\pi\\,\\Delta f\\,t+\\phi)', true);

      const loss = st.df===0 ? -20*Math.log10(Math.max(1e-9, Math.abs(Math.cos(phi)))) : null;
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Bandwidth $B_T=2W$</dt><dd>${N(2*W,2)} kHz</dd></div>
        <div><dt>Power $P_u=A_c^2P_m/2$</dt><dd>${N(Pu,3)} W</dd></div>
        <div><dt>Output power lost</dt><dd class="${loss===null||loss>0.5?'warnv':'okv'}">${loss===null?'fades':loss>60?'all':N(loss,2)+' dB'}</dd></div>`);

      const head = st.df>0 ? 'Frequency error' : st.phi===0 ? 'In phase' : st.phi===90 ? 'Quadrature null' : 'Phase error';
      const body = st.df>0
        ? `The output is the message times $\\cos(2\\pi\\,\\Delta f\\,t+\\phi)$. It fades to zero ${T(N(2*st.df,0),false)} times a second.`
        : st.phi===0
        ? 'The output is $\\tfrac{A_c}{2}m(t)$ exactly: the local carrier matches the transmitted one.'
        : st.phi===90
        ? 'At $\\phi=90^\\circ$ the output is zero, although the wave arrives intact.'
        : `The output is scaled by $\\cos\\phi=${N(Math.cos(phi),3)}$. A negative factor inverts the message.`;
      root.querySelector('.derive').innerHTML = M(`<div class="note ${st.df===0&&st.phi===0?'ok':'err'}"><span class="note-h">${head}</span>${body}</div>`);

      root.querySelectorAll('[data-out]').forEach(o=>{ o.textContent = String(st[o.dataset.out]); });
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
                <button data-seg="msg" data-val="band">five tones</button></span></label></div>
              <div class="ctrl"><label>Carrier frequency, kHz <span class="val" data-out="fc">10</span></label>
                <input type="range" data-v="fc" min="6" max="18" step="1" value="10"></div>
              <div class="ctrl"><label>Phase error, degrees <span class="val" data-out="phi">0</span></label>
                <input type="range" data-v="phi" min="0" max="180" step="15" value="0"></div>
              <div class="ctrl" style="grid-column:1/-1"><label>Frequency error, Hz <span class="val" data-out="df">0</span></label>
                <input type="range" data-v="df" min="0" max="500" step="50" value="0"></div>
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
     A · CONVENTIONAL AM
     u(t) = A_c [1 + a m_n(t)] cos(2 pi f_c t) with A_c = 1 and f_c = 10 kHz.
     m_n is the message divided by its largest magnitude, found on a fine
     grid over one period. The detector output is the ideal envelope
     |1 + a m_n(t)|. Time in ms, frequency in kHz.
     ======================================================================= */
  const A = (() => {
    const FC = 10;
    /* one tone, and a message whose negative peak is half its positive peak */
    const AMS = { tone: [[1, 1]], asym: [[1, 1], [2, 0.5]] };
    let st = { msg:'tone', a:8 };
    const peakOf = tones => { const m = mOf(tones); let p = 0;
      for(let i=0;i<=4000;i++){ const v = m(i/4000); p = Math.max(p, Math.abs(v)); } return p; };
    const minOf = tones => { const m = mOf(tones); let q = Infinity;
      for(let i=0;i<=4000;i++) q = Math.min(q, m(i/4000)); return q; };

    function draw(root){
      const tones = AMS[st.msg], a = st.a/10, pk = peakOf(tones), mn = t => mOf(tones)(t)/pk;
      const Pmn = powerOf(tones)/(pk*pk), Ps = a*a*Pmn/2, Pc = 0.5, eta = Ps/(Pc+Ps);
      const Amax = 1 + a, Amin = 1 + a*minOf(tones)/pk;
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const env = t => 1 + a*mn(t);

      const ax = P.Axes({w,h:ph?230:gh(150),xr:[0,2],yr:[-2.8,2.8],xlabel:'t\\;(\\text{ms})',ylabel:'u(t)',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:0.5,ystep:1});
      ax.curve(t=>env(t)*Math.cos(TAU*FC*t), {color:P.COL.in, width:1.4, n:2400});
      ax.curve(env, {color:P.COL.in, width:1.2, dash:'6 4', n:600});
      if(a > 1){ ax.curve(t=>env(t)<0 ? -env(t) : NaN, {color:P.COL.err, width:2.6, n:1200}); }

      const bx = P.Axes({w,h:ph?230:gh(150),xr:[6.5,13.5],yr:[0,0.62],xlabel:'f\\;(\\text{kHz})',ylabel:'U(f),\\;f>0',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:1,yticksOverride:[]});
      bx.impulse(FC, 0.5, {color:P.COL.mid, labelText:'0.5'});
      tones.forEach(([f,c])=>{ const wgt = a*c/pk/4; if(wgt < 1e-6) return;
        bx.impulse(FC-f, wgt, {color:P.COL.in, labelText:N(wgt,3)}); bx.impulse(FC+f, wgt, {color:P.COL.in, label:false}); });

      const cx = P.Axes({w,h:ph?230:gh(150),xr:[0,2],yr:[-1,2.8],xlabel:'t\\;(\\text{ms})',ylabel:'y(t)',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:0.5,ystep:1});
      cx.curve(env, {color:P.COL.in, width:1.4, dash:'6 4', n:800});
      cx.curve(t=>Math.abs(env(t)), {color:P.COL.out, width:2.4, n:1200});

      const lg1 = `${L('in','u(t)')}${L('in','1+a\\,m_n(t)',true)}`;
      const lg3 = `${L('in','1+a\\,m_n(t)',true)}${L('out','|1+a\\,m_n(t)|')}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div>`
        + `<div class="plot-wrap">${cx.svg()}</div>${legendRow(lg3)}`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div>`
        + `<div class="plot-wrap">${bx.svg()}</div>`
        + `<div class="plot-wrap">${cx.svg()}<div class="legend in-plot lg-at-tr">${lg3}</div></div>`;

      root.querySelector('.lab-eq').innerHTML = T(`u(t)=\\bigl[1+${N(a,2)}\\,m_n(t)\\bigr]\\cos(2\\pi f_ct)`, true);
      const aEnv = (Amax-Amin)/(Amax+Amin);
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Efficiency $\\eta$</dt><dd>${N(100*eta,1)} %</dd></div>
        <div><dt>Sideband power</dt><dd>${N(Ps,4)} W</dd></div>
        <div><dt>$(A_{\\max}-A_{\\min})/(A_{\\max}+A_{\\min})$</dt><dd class="${Math.abs(aEnv-a)>0.005?'warnv':'okv'}">${N(aEnv,3)}</dd></div>`);

      const over = Amin < 0;
      const head = over ? 'Overmodulation' : a > 1 ? 'Index above 1' : st.msg==='asym' ? 'Unequal peaks' : 'Envelope follows';
      const body = over
        ? 'The term $1+a\\,m_n(t)$ goes negative, so the detector folds it up and the output is distorted.'
        : a > 1
        ? `The negative peak of $m_n$ is only $${N(minOf(tones)/pk,2)}$. So $1+a\\,m_n(t)$ stays at or above $${N(Amin,2)}$, and the envelope still follows although $a>1$.`
        : st.msg==='asym'
        ? `The negative peak of $m_n$ is only $${N(minOf(tones)/pk,2)}$, so the envelope formula gives ${T(N(aEnv,3),false)}, not $a=${N(a,2)}$.`
        : 'With $a\\le1$ the envelope is $1+a\\,m_n(t)$, and the detector returns the message plus a constant.';
      root.querySelector('.derive').innerHTML = M(`<div class="note ${over?'err':(a>1||st.msg==='asym')?'warn':'ok'}"><span class="note-h">${head}</span>${body}</div>`);

      root.querySelectorAll('[data-out]').forEach(o=>{ o.textContent = N(st.a/10,1); });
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
                <button data-seg="msg" data-val="asym">unequal peaks</button></span></label></div>
              <div class="ctrl" style="grid-column:1/-1"><label>Modulation index <span class="val" data-out="a">0.8</span></label>
                <input type="range" data-v="a" min="1" max="16" step="1" value="8"></div>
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
     S · SSB AM
     u(t) = A_c m(t) cos(2 pi f_c t) -+ A_c m^(t) sin(2 pi f_c t), A_c = 2,
     f_c = 10 kHz. Each message tone (f, c) gives one line at f_c + f (USB) or
     f_c - f (LSB). The receiver multiplies by cos(2 pi (f_c - df) t + phi)
     and keeps the baseband part, so each tone comes out as
     (A_c c/2) cos(2 pi (f + df) t - phi) for the USB and
     (A_c c/2) cos(2 pi (f - df) t + phi) for the LSB.
     ======================================================================= */
  const S = (() => {
    const AC = 2, FC = 10;
    const SMS = { tone: [[1, 1]], three: [[0.5, 1], [1, 0.6], [1.5, 0.3]] };
    let st = { sb:'usb', msg:'three', phi:0, df:0 };

    function draw(root){
      const tones = SMS[st.msg], usb = st.sb==='usb', phi = st.phi*Math.PI/180, df = st.df/1000;
      const W = Math.max(...tones.map(([f])=>f));
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const pk = tones.reduce((s,[,c])=>s+c, 0);

      /* the line spectrum for f > 0: the kept sideband solid, the other faint */
      const ax = P.Axes({w,h:ph?230:gh(150),xr:[7.5,12.5],yr:[0,1.35],xlabel:'f\\;(\\text{kHz})',ylabel:'U(f),\\;f>0',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:1,yticksOverride:[]});
      tones.forEach(([f,c])=>{
        ax.impulse(usb ? FC+f : FC-f, AC*c/2, {color:P.COL.in, label:false});
        ax.impulse(usb ? FC-f : FC+f, AC*c/4, {color:P.COL.in, opacity:0.25, label:false}); });
      ax.vline(FC, {color:P.COL.muted});

      /* the demodulated output against (A_c/2) m(t) */
      const out = t => tones.reduce((s,[f,c])=>s + AC*c/2*(usb ? Math.cos(TAU*(f+df)*t - phi) : Math.cos(TAU*(f-df)*t + phi)), 0);
      const bx = P.Axes({w,h:ph?230:gh(170),xr:[0,4],yr:[-1.15*pk,1.15*pk],xlabel:'t\\;(\\text{ms})',ylabel:'y(t)',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:1,ytarget:3});
      bx.curve(t=>tones.reduce((s,[f,c])=>s + AC*c/2*Math.cos(TAU*f*t), 0), {color:P.COL.in, width:1.4, dash:'6 4', n:800});
      bx.curve(out, {color:P.COL.out, width:2.4, n:800});

      /* the output lines against the message lines */
      const cx = P.Axes({w,h:ph?230:gh(130),xr:[0,1.9],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{output lines}',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:0.5,yticksOverride:[]});
      tones.forEach(([f,c])=>{ cx.impulse(f, c, {color:P.COL.in, opacity:0.35, label:false});
        cx.impulse(Math.abs(usb ? f+df : f-df), c, {color:P.COL.out, label:false}); });

      const lg2 = `${L('in','\\tfrac{A_c}{2}m(t)',true)}${L('out','y(t)')}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div><div class="plot-wrap">${bx.svg()}</div>${legendRow(lg2)}<div class="plot-wrap">${cx.svg()}</div>`
        : `<div class="plot-wrap">${ax.svg()}</div>`
        + `<div class="plot-wrap">${bx.svg()}<div class="legend in-plot lg-at-tr">${lg2}</div></div>`
        + `<div class="plot-wrap">${cx.svg()}</div>`;

      root.querySelector('.lab-eq').innerHTML = T(`u(t)=A_cm(t)\\cos(2\\pi f_ct)${usb?'-':'+'}A_c\\hat m(t)\\sin(2\\pi f_ct)`, true);
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Bandwidth $B_T=W$</dt><dd>${N(W,2)} kHz</dd></div>
        <div><dt>Sideband</dt><dd>${usb?'upper':'lower'}</dd></div>
        <div><dt>Output line shift</dt><dd class="${st.df?'warnv':'okv'}">${usb?'+':'−'}${st.df} Hz</dd></div>`);

      const head = st.df ? 'Frequency error' : st.phi ? 'Phase error' : 'In step';
      const body = st.df
        ? `Every line moves by ${T(String(st.df),false)} Hz, ${usb?'up':'down'}. Lines that were harmonics of one tone no longer are.`
        : st.phi
        ? 'The output keeps its lines but each is shifted in phase by $\\phi$. The shape of the waveform changes, though its power does not.'
        : 'The output is $\\tfrac{A_c}{2}m(t)$ exactly.';
      root.querySelector('.derive').innerHTML = M(`<div class="note ${st.df||st.phi?'err':'ok'}"><span class="note-h">${head}</span>${body}</div>`);

      root.querySelectorAll('[data-out]').forEach(o=>{ o.textContent = String(st[o.dataset.out]); });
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
              <div class="ctrl"><label>Sideband <span class="seg">
                <button data-seg="sb" data-val="usb">upper</button>
                <button data-seg="sb" data-val="lsb">lower</button></span></label></div>
              <div class="ctrl"><label>Message <span class="seg">
                <button data-seg="msg" data-val="tone">one tone</button>
                <button data-seg="msg" data-val="three">three tones</button></span></label></div>
              <div class="ctrl"><label>Phase error, degrees <span class="val" data-out="phi">0</span></label>
                <input type="range" data-v="phi" min="0" max="90" step="15" value="0"></div>
              <div class="ctrl"><label>Carrier too low by, Hz <span class="val" data-out="df">0</span></label>
                <input type="range" data-v="df" min="0" max="200" step="25" value="0"></div>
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
     V · VSB AM
     A VSB filter for the upper sideband with W = 5 kHz at f_c = 20 kHz. Over
     f_c - fa < |f| < f_c + fa it is two straight pieces: from 0 up to g at
     f_c, and from g up to 1 at f_c + fa. With g = 1/2 it is odd about f_c
     and meets the condition H(f - f_c) + H(f + f_c) = 1 for |f| <= W.
     ======================================================================= */
  const V = (() => {
    const W = 5, FC = 20;
    let st = { fa:15, g:5 };
    const H = (f, fa, g) => { const x = Math.abs(f) - FC;
      if(x <= -fa) return 0; if(x >= fa) return Math.abs(f) <= FC+W+0.6 ? 1 : 0;
      return x < 0 ? g*(1 + x/fa) : g + (1-g)*x/fa; };
    const Mf = f => Math.abs(f) < W ? 1 - 0.5*Math.abs(f)/W : 0;

    function draw(root){
      const fa = st.fa/10, g = st.g/10;
      const Hs = f => H(f, fa, g), S = f => Hs(f - FC) + Hs(f + FC);
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;

      /* the DSB-SC spectrum for f > 0, the filter over it, and the VSB result */
      const ax = P.Axes({w,h:ph?230:gh(150),xr:[12,28],yr:[0,1.25],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{magnitude}',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:4,ystep:0.5});
      const dsb = f => 0.5*Mf(f - FC), vsb = f => dsb(f)*Hs(f);
      ax.curve(dsb, {color:P.COL.in, width:1.3, dash:'6 4', n:1600});
      ax.area(vsb, FC-W, FC+W, {color:P.COL.dec.in}); ax.curve(vsb, {color:P.COL.in, width:2.2, n:1600});
      ax.curve(Hs, {color:P.COL.h, width:2, n:1600});

      /* the condition */
      const bx = P.Axes({w,h:ph?230:gh(150),xr:[-W,W],yr:[0,2.1],xlabel:'f\\;(\\text{kHz})',ylabel:'H(f-f_c)+H(f+f_c)',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:1,ystep:0.5});
      bx.hline(1, {color:P.COL.muted});
      bx.curve(S, {color:P.COL.h, width:2.4, n:1600});

      /* the demodulated spectrum, (A_c/4) M(f) times the sum, against M(f) */
      const cx = P.Axes({w,h:ph?230:gh(150),xr:[-W-0.5,W+0.5],yr:[0,2.1],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{output spectrum}',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:1,ystep:0.5});
      cx.curve(Mf, {color:P.COL.in, width:1.4, dash:'6 4', n:1600});
      cx.curve(f=>Mf(f)*S(f), {color:P.COL.out, width:2.4, n:1600});

      const lg1 = `${L('in','\\text{DSB-SC}',true)}${L('in','\\text{VSB}')}${L('h','H(f)')}`;
      const lg3 = `${L('in','M(f)',true)}${L('out','\\tfrac{4}{A_c}V_\\ell(f)')}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg1)}<div class="plot-wrap">${bx.svg()}</div><div class="plot-wrap">${cx.svg()}</div>${legendRow(lg3)}`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div>`
        + `<div class="plot-wrap">${bx.svg()}</div>`
        + `<div class="plot-wrap">${cx.svg()}<div class="legend in-plot lg-at-tr">${lg3}</div></div>`;

      root.querySelector('.lab-eq').innerHTML = T('V_\\ell(f)=\\tfrac{A_c}{4}M(f)\\bigl[H(f-f_c)+H(f+f_c)\\bigr]', true);
      let dev = 0; for(let i=0;i<=400;i++){ const f = -W + 2*W*i/400; dev = Math.max(dev, Math.abs(S(f) - 1)); }
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Bandwidth $W+f_a$</dt><dd>${N(W+fa,2)} kHz</dd></div>
        <div><dt>Sum at $f=0$</dt><dd>${N(S(0),2)}</dd></div>
        <div><dt>Largest error of the sum</dt><dd class="${dev>0.005?'warnv':'okv'}">${N(dev,2)}</dd></div>`);
      const ok = dev <= 0.005;
      root.querySelector('.derive').innerHTML = M(`<div class="note ${ok?'ok':'err'}"><span class="note-h">${ok?'Condition met':'Condition broken'}</span>${ok
        ? 'The sum is flat over $|f|\\le W$, so the output is $M(f)$ times a constant, whatever the vestige width.'
        : `The filter passes ${T(N(g,1),false)} at $f_c$, not $\\tfrac12$. Frequencies near $0$ come out with gain ${T(N(S(0),2),false)} instead of $1$.`}</div>`);

      root.querySelectorAll('[data-out]').forEach(o=>{ o.textContent = N(st[o.dataset.out]/10, 1); });
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Vestige width, kHz <span class="val" data-out="fa">1.5</span></label>
                <input type="range" data-v="fa" min="5" max="40" step="5" value="15"></div>
              <div class="ctrl" style="grid-column:1/-1"><label>Gain at the carrier <span class="val" data-out="g">0.5</span></label>
                <input type="range" data-v="g" min="0" max="10" step="1" value="5"></div>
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
     N · Envelope detector
     A one-tone AM wave with A_c = 1 and f_c = 40 kHz enters a diode and an
     RC circuit. The capacitor charges to the input whenever the input is
     higher and otherwise decays with time constant RC. Time in ms.
     ======================================================================= */
  const N_ = (() => {
    const FC = 40, RCS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5];
    let st = { k:5, a:5, fm:5 };
    function detect(x, dt, RC){
      const y = new Float64Array(x.length), q = Math.exp(-dt/RC);
      let c = 0; for(let i=0;i<x.length;i++){ c = x[i] > c ? x[i] : c*q; y[i] = c; }
      return y;
    }

    function draw(root){
      const RC = RCS[st.k], a = st.a/10, fm = st.fm/10, dt = 0.0002, TT = 4, n = Math.round(TT/dt);
      const e = t => 1 + a*Math.cos(TAU*fm*t);
      const x = new Float64Array(n+1); for(let i=0;i<=n;i++){ const t=i*dt; x[i] = e(t)*Math.cos(TAU*FC*t); }
      const y = detect(x, dt, RC), Y = t => y[Math.min(n, Math.max(0, Math.round(t/dt)))];
      /* the error against the envelope, after the first millisecond */
      let lo = 0, hi = 0;
      for(let i=Math.round(1/dt);i<=n;i++){ const d = y[i] - e(i*dt); lo = Math.min(lo, d); hi = Math.max(hi, d); }
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;

      const ax = P.Axes({w,h:ph?230:gh(190),xr:[0,4],yr:[-2.1,2.3],xlabel:'t\\;(\\text{ms})',ylabel:'\\text{voltage}',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:1,ystep:1});
      ax.raw('<g opacity="0.3">'); ax.curve(t=>e(t)*Math.cos(TAU*FC*t), {color:P.COL.in, width:0.8, n:8000}); ax.raw('</g>');
      ax.curve(e, {color:P.COL.in, width:1.4, dash:'6 4', n:800});
      ax.curve(Y, {color:P.COL.out, width:2.4, n:4000});

      const bx = P.Axes({w,h:ph?230:gh(130),xr:[0,4],yr:[-1.2,1.2],xlabel:'t\\;(\\text{ms})',ylabel:'y(t)-\\text{envelope}',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:1,ystep:0.5});
      bx.curve(t=>Math.max(-1.2, Math.min(1.2, Y(t) - e(t))), {color:P.COL.err, width:1.8, n:4000});

      const lg = `${L('in','\\text{envelope}',true)}${L('out','y(t)')}`;
      root.querySelector('.plots').innerHTML = ph
        ? `<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg)}<div class="plot-wrap">${bx.svg()}</div>`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg}</div></div>`
        + `<div class="plot-wrap">${bx.svg()}</div>`;

      root.querySelector('.lab-eq').innerHTML = T('\\frac{1}{f_c}\\ll RC\\ll\\frac{1}{W}', true);
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>$1/f_c$</dt><dd>${N(1/FC,3)} ms</dd></div>
        <div><dt>$RC$</dt><dd>${N(RC,3)} ms</dd></div>
        <div><dt>$1/f_m$</dt><dd>${N(1/fm,3)} ms</dd></div>
        <div><dt>Largest error</dt><dd class="${Math.max(-lo,hi)>0.1?'warnv':'okv'}">${N(Math.max(-lo,hi),2)}</dd></div>`);
      const late = hi > 0.1, ripple = -lo > 0.1;
      const head = late ? 'Too slow' : ripple ? 'Too fast' : 'Follows the envelope';
      const body = late
        ? 'The capacitor discharges more slowly than the envelope falls. The output stays above the envelope on every falling edge. Make $RC$ smaller.'
        : ripple
        ? 'The capacitor discharges almost fully between carrier peaks. The output ripples at $f_c$. Make $RC$ larger.'
        : 'The output stays within $0.1$ of the envelope. The time constant sits between a carrier period and a message period.';
      root.querySelector('.derive').innerHTML = M(`<div class="note ${late||ripple?'err':'ok'}"><span class="note-h">${head}</span>${body}</div>`);

      root.querySelectorAll('[data-out]').forEach(o=>{ const k = o.dataset.out;
        o.textContent = k==='k' ? N(RCS[st.k],3) : N(st[k]/10, 1); });
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Time constant RC, ms <span class="val" data-out="k">0.5</span></label>
                <input type="range" data-v="k" min="0" max="8" step="1" value="5"></div>
              <div class="ctrl"><label>Index a <span class="val" data-out="a">0.5</span></label>
                <input type="range" data-v="a" min="1" max="10" step="1" value="5"></div>
              <div class="ctrl"><label>Message, kHz <span class="val" data-out="fm">0.5</span></label>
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
     Q · QCM
     u(t) = A_c m_1(t) cos(2 pi f_c t) + A_c m_2(t) sin(2 pi f_c t), A_c = 2.
     The receiver multiplies by cos and by sin of (2 pi f_c t + phi) and keeps
     the baseband parts: y_1 = m_1 cos(phi) - m_2 sin(phi) and
     y_2 = m_2 cos(phi) + m_1 sin(phi). m_1 is a 0.5 kHz tone of amplitude 1,
     m_2 a 1.5 kHz tone of amplitude A_2. Time in ms.
     ======================================================================= */
  const Q = (() => {
    let st = { phi:20, a2:10 };
    function draw(root){
      const phi = st.phi*Math.PI/180, a2 = st.a2/10;
      const m1 = t => Math.cos(TAU*0.5*t), m2 = t => a2*Math.cos(TAU*1.5*t);
      const y1 = t => m1(t)*Math.cos(phi) - m2(t)*Math.sin(phi);
      const y2 = t => m2(t)*Math.cos(phi) + m1(t)*Math.sin(phi);
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680, top = Math.max(1, a2)*1.45;
      const mk = (lab) => P.Axes({w,h:ph?220:gh(160),xr:[0,4],yr:[-top,top],xlabel:'t\\;(\\text{ms})',ylabel:lab,
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:1,ytarget:3});
      const ax = mk('y_1(t)'), bx = mk('y_2(t)');
      ax.curve(m1, {color:P.COL.in, width:1.4, dash:'6 4', n:600});
      ax.curve(y1, {color:P.COL.out, width:2.4, n:800});
      bx.curve(m2, {color:P.COL.in, width:1.4, dash:'6 4', n:600});
      bx.curve(y2, {color:P.COL.out, width:2.4, n:800});

      const lg1 = `${L('in','m_1(t)',true)}${L('out','y_1(t)')}`, lg2 = `${L('in','m_2(t)',true)}${L('out','y_2(t)')}`;
      root.querySelector('.plots').innerHTML = ph
        ? `${legendRow(lg1)}<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg2)}<div class="plot-wrap">${bx.svg()}</div>`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div>`
        + `<div class="plot-wrap">${bx.svg()}<div class="legend in-plot lg-at-tr">${lg2}</div></div>`;

      root.querySelector('.lab-eq').innerHTML = T('y_1(t)=\\frac{A_c}{2}\\bigl[m_1(t)\\cos\\phi-m_2(t)\\sin\\phi\\bigr]', true);
      const db = r => r > 0 ? N(20*Math.log10(r),1)+' dB' : 'none';
      const c1 = a2*Math.tan(phi), c2 = a2 > 0 ? Math.tan(phi)/a2 : Infinity;
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>Wanted gain $\\cos\\phi$</dt><dd>${N(Math.cos(phi),3)}</dd></div>
        <div><dt>Crosstalk in $y_1$</dt><dd class="${c1>0.1?'warnv':'okv'}">${db(c1)}</dd></div>
        <div><dt>Crosstalk in $y_2$</dt><dd class="${c2>0.1?'warnv':'okv'}">${a2>0 ? db(c2) : 'no message'}</dd></div>`);
      const ok = st.phi === 0;
      root.querySelector('.derive').innerHTML = M(`<div class="note ${ok?'ok':'err'}"><span class="note-h">${ok?'In phase':'Phase error'}</span>${ok
        ? 'Each output returns its own message and nothing of the other.'
        : 'Each output mixes in the other message. The crosstalk ratio in $y_1$ is $A_2\\tan\\phi$, so a strong $m_2(t)$ hurts $y_1$ more.'}</div>`);
      root.querySelectorAll('[data-out]').forEach(o=>{ const k = o.dataset.out;
        o.textContent = k==='a2' ? N(st.a2/10, 1) : String(st[k]); });
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Phase error, degrees <span class="val" data-out="phi">20</span></label>
                <input type="range" data-v="phi" min="0" max="45" step="5" value="20"></div>
              <div class="ctrl" style="grid-column:1/-1"><label>Amplitude of $m_2(t)$ <span class="val" data-out="a2">1.0</span></label>
                <input type="range" data-v="a2" min="0" max="20" step="1" value="10"></div>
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
     R · Superheterodyne
     f_IF = 455 kHz and f_LO = f_c + f_IF. A wanted station sits at f_c and
     an equally strong station at the image f_c + 2 f_IF. The RF filter is a
     second-order shape |H| = 1/sqrt(1 + (2(f - f_c)/B_RF)^4); both stations
     reach the IF scaled by |H| at their own frequency. Frequencies in kHz.
     ======================================================================= */
  const R = (() => {
    const FIF = 455, BW = 10;
    let st = { fc:1000, brf:400 };
    function draw(root){
      const fc = st.fc, B = st.brf, flo = fc + FIF, fim = fc + 2*FIF;
      const H = f => 1/Math.sqrt(1 + Math.pow(2*(f - fc)/B, 4)), gim = H(fim);
      const ph = PHONE(), gh = GH(root), w = ph ? 300 : 680;
      const bar = (c, h) => f => Math.abs(f - c) < BW/2 ? h : 0;

      const ax = P.Axes({w,h:ph?230:gh(180),xr:[400,2700],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{RF input}',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xstep:ph?1000:500,yticksOverride:[]});
      ax.curve(H, {color:P.COL.h, width:2, dash:'7 5', n:1200});
      ax.impulse(fc, 0.8, {color:P.COL.in, label:false});
      ax.impulse(fim, 0.8, {color:P.COL.err, label:false});
      ax.impulse(flo, 1.05, {color:P.COL.mid, label:false});

      const bx = P.Axes({w,h:ph?230:gh(150),xr:[FIF-30,FIF+30],yr:[0,1.3],xlabel:'f\\;(\\text{kHz})',ylabel:'\\text{at the IF}',
        pad:{l:ph?44:58,r:ph?16:26,t:24,b:40},xticksOverride:[430,445,455,465,480],yticksOverride:[]});
      bx.area(bar(FIF, H(fc)), FIF-BW/2, FIF+BW/2, {color:P.COL.dec.out});
      bx.curve(bar(FIF, H(fc)), {color:P.COL.out, width:2.4, n:600});
      bx.curve(bar(FIF, gim), {color:P.COL.err, width:2.4, n:600});

      const lg1 = `${L('in','f_c')}${L('err','f_c\'')}${L('mid','f_{LO}')}${L('h','H_{RF}',true)}`;
      const lg2 = `${L('out','\\text{wanted}')}${L('err','\\text{image}')}`;
      root.querySelector('.plots').innerHTML = ph
        ? `${legendRow(lg1)}<div class="plot-wrap">${ax.svg()}</div>${legendRow(lg2)}<div class="plot-wrap">${bx.svg()}</div>`
        : `<div class="plot-wrap">${ax.svg()}<div class="legend in-plot lg-at-tr">${lg1}</div></div>`
        + `<div class="plot-wrap">${bx.svg()}<div class="legend in-plot lg-at-tr">${lg2}</div></div>`;

      root.querySelector('.lab-eq').innerHTML = T('f_{LO}=f_c+f_{IF},\\qquad f_c\'=f_c+2f_{IF}', true);
      const rej = -20*Math.log10(gim);
      root.querySelector('.ro').innerHTML = M(`
        <div><dt>$f_{LO}$</dt><dd>${fc + FIF} kHz</dd></div>
        <div><dt>Image $f_c'$</dt><dd>${fim} kHz</dd></div>
        <div><dt>Image rejection</dt><dd class="${rej<20?'warnv':'okv'}">${N(rej,1)} dB</dd></div>`);
      const ok = B < 2*FIF, strong = rej >= 20;
      root.querySelector('.derive').innerHTML = M(`<div class="note ${strong?'ok':'err'}"><span class="note-h">${strong?'Image rejected':'Image gets through'}</span>${strong
        ? `The RF filter is ${T(String(B),false)} kHz wide, below $2f_{IF}=910$ kHz. The image reaches the IF ${N(rej,0)} dB below the wanted station.`
        : `${ok ? 'The RF filter is narrower than $2f_{IF}$ but its edge is too gentle.' : 'The RF filter is wider than $2f_{IF}=910$ kHz.'} The image reaches the IF only ${N(rej,1)} dB below the wanted station.`}</div>`);
      root.querySelectorAll('[data-out]').forEach(o=>{ o.textContent = String(st[o.dataset.out]); });
    }

    return { mount(root){
      root.innerHTML = M(`
        <div class="cols c-7-5" style="gap:44px">
          <div class="col stack"><div class="plots" style="display:flex;flex-direction:column;gap:6px"></div></div>
          <div class="col stack">
            <div class="lab-eq eq key" style="padding:14px 20px"></div>
            <div class="ctrls">
              <div class="ctrl" style="grid-column:1/-1"><label>Station frequency, kHz <span class="val" data-out="fc">1000</span></label>
                <input type="range" data-v="fc" min="540" max="1600" step="10" value="1000"></div>
              <div class="ctrl" style="grid-column:1/-1"><label>RF bandwidth, kHz <span class="val" data-out="brf">400</span></label>
                <input type="range" data-v="brf" min="100" max="1500" step="50" value="400"></div>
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

  return { D, A, S, V, N: N_, Q, R };
})());
