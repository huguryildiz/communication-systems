/* ==========================================================================
   COURSE CONTENT — the shared constants every other content file reads.

   This file holds what is true of the course as a whole: its identity, the
   module list the contents rail filters on, the notation glossary, the
   conventions fixed for the whole artifact, and the mark that tells this
   course's chapter numbers apart from the textbook's.

   Addresses and textbook anchors are not here. They are declared once in
   `89_sections.js` and derived onto the scenes at load time.
   ========================================================================== */
const CONTENT = {

  META: {
    course:'Communication Systems',
    title:'Communication Systems',
    version:'0.1',
    language:'Academic English',
    /* The conventions panel shows these, in the order a reader meets them.
       The transform and the sinc are typeset; the others are sentences. The
       noise convention is the one a factor of two hides in: a one-sided and a
       two-sided density describe the same noise, and a result written for one
       and read in the other is wrong by exactly two. */
    conventions:{
      ft:'X(f)=\\int_{-\\infty}^{\\infty}x(t)\\,e^{-j2\\pi ft}\\,\\mathrm{d}t',
      sinc:'\\operatorname{sinc}(x)=\\frac{\\sin(\\pi x)}{\\pi x}',
      power:'Normalised power and energy: every signal is taken across a $1\\ \\Omega$ resistor, so the power of $x(t)$ is the time average of $x^2(t)$.',
      noise:'White Gaussian noise has two-sided power spectral density $N_0/2$ watts per hertz. Its power in a band is the integral of $N_0/2$ over both the positive and the negative frequencies of that band.',
      bw:'$W$ is the bandwidth of the message, $B_T$ the bandwidth of the transmitted signal. Frequencies are in hertz, and the imaginary unit is $j$.'
    }
  },

  MODULES: [
    { id:'M0', title:'Introduction' },
    { id:'M1', title:'Signals and Linear Systems' },
    { id:'M2', title:'Amplitude Modulation' },
    { id:'M3', title:'Angle Modulation' },
    { id:'M4', title:'Probability and Random Processes' },
    { id:'M5', title:'Noise in Analog Communication' }
  ],

  /* ---- the textbook mark ----
     The short form that prefixes every rendered anchor, and the full statement
     of what it points into. The full form is printed once, in the scene that
     introduces the convention, and nowhere else.

     The mark is not decorative. This course numbers its modules from zero and
     the textbook numbers its chapters from one, so course chapter 2 is the
     textbook's Chapter 3. An anchor is never rendered as a bare chapter number. */
  BOOKMARK:'PS',
  BOOKREF:'Proakis and Salehi, <i>Fundamentals of Communication Systems</i>, 2nd edition',

  /* On screen the mark is an open book rather than the letters. It is drawn
     here, once, as inline SVG in `currentColor`: the artifact is one offline
     file, so an icon cannot be fetched, and a glyph from a font cannot be
     relied on to exist. In the printed notes the letters stay. */
  BOOKICON:
    '<svg class="ebicon" viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" focusable="false">'
  + '<path d="M8 4.4C7.2 3.5 6 3 4.6 3H2v9.1h2.6c1.4 0 2.6.5 3.4 1.4" '
  + 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>'
  + '<path d="M8 4.4C8.8 3.5 10 3 11.4 3H14v9.1h-2.6c-1.4 0-2.6.5-3.4 1.4" '
  + 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>'
  + '<path d="M8 4.4v9.1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'
  + '</svg>',

  /* ---- notation glossary; every symbol defined once, linked from prose ----
     `go` names the scene where the symbol is introduced. An entry with no `go`
     is one whose scene is not written yet. A symbol is never reused for a
     second meaning. Each module adds its own entries with Object.assign. */
  GLOSS: {
    /* Chapter 0 */
    m:{ s:'m(t)', d:'The message: the information-bearing signal the source produces, such as speech or music.', go:'m0-system' },
    st:{ s:'s(t),\\;r(t)', d:'The signal the transmitter sends into the channel, and the signal the receiver takes out of it.', go:'m0-models' },
    nt:{ s:'n(t)', d:'Additive noise: a random signal the channel adds to everything it carries.', go:'m0-models' },
    fc:{ s:'f_c', d:'Carrier frequency, in hertz. Modulation moves the message to the band around $f_c$.', go:'m0-modulation' },
    lambda:{ s:'\\lambda', d:'Wavelength of a radio wave, $\\lambda=c/f$, with $c=3\\times10^{8}$ m/s.', go:'m0-modulation' },
    W:{ s:'W', d:'The bandwidth of the message: the highest frequency it contains, in hertz.', go:'m0-modulation' },
    /* Chapter 1 */
    Pi:{ s:'\\Pi(t),\\;\\Lambda(t)', d:'The rectangular pulse of height $1$ and width $1$, and the triangle of height $1$ and width $2$.', go:'m1-signals' },
    sinc:{ s:'\\operatorname{sinc}(t)', d:'$\\sin(\\pi t)/(\\pi t)$, with $\\operatorname{sinc}(0)=1$. It is zero at every nonzero integer.', go:'m1-signals' },
    step:{ s:'u_{-1}(t)', d:'The unit step: $1$ for $t\\ge0$ and $0$ for $t<0$.', go:'m1-signals' },
    delta:{ s:'\\delta(t)', d:'The impulse: zero except at $t=0$, with area $1$. $\\int x(t)\\delta(t-t_0)\\,\\mathrm{d}t=x(t_0)$.', go:'m1-impulse' },
    ht:{ s:'h(t)', d:'The impulse response of an LTI system: its output when the input is $\\delta(t)$. The output for any input is $x(t)*h(t)$.', go:'m1-lti' },
    /* Chapter 2 */
    Ac:{ s:'A_c', d:'The carrier amplitude: the peak value of the unmodulated carrier $A_c\\cos(2\\pi f_ct)$.', go:'m2-intro' },
    ut:{ s:'u(t)', d:'The modulated wave: the signal the transmitter sends, here the message on the amplitude of the carrier.', go:'m2-dsb' },
    BT:{ s:'B_T', d:'Transmission bandwidth: the band of positive frequencies the modulated wave occupies, $2W$ for double-sideband AM.', go:'m2-dsb-spec' },
    Pm:{ s:'P_m', d:'The power of the message, the time average of $m^2(t)$.', go:'m2-dsb-power' },
    phi:{ s:'\\phi', d:'The phase error of the local carrier in a coherent demodulator. The output is scaled by $\\cos\\phi$.', go:'m2-dsb-demod' }
  },

  /* ---- practice questions: open-ended, in the form they are asked in ----
     DRILL holds the questions themselves, one flat array populated by the
     module drill files. DRILLTYPES holds, per module, the recurring question
     types those questions are drawn from. */
  DRILL: [],
  DRILLTYPES: {}
};
