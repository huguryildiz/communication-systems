/* ==========================================================================
   NUMBERING — the contents address of every scene, and its textbook anchor.

   Two independent things live here, and they answer different questions.

   The address (`sec`) says where a scene sits in this course: chapter, section,
   scene. The anchor (`book`) says where the same material is developed at
   length in the course textbook. It is a reference and nothing more: no title,
   no sentence and no figure is taken from there.

   Both are declared once, here, and derived onto the scene objects at load
   time by `applyNumbering`. No scene file carries either field, so a
   renumbering is an edit to this file alone.

   The chapter numbers agree: this course's chapter 3 is the textbook's
   Chapter 3. The section numbers do not, so course section 3.3 is textbook
   section 3.2.2. The mark in `CONTENT.BOOKMARK` is what keeps the two apart on
   the page, and it is not optional in any surface.
   ========================================================================== */
(function(){

/* ---- chapters ----------------------------------------------------------
   `flat:true` marks a chapter with no section level: its scenes are numbered
   two-part. Chapter 1 is the course opening. */
CONTENT.CHAPTERS = [
  { n:'1', module:'M0', title:'Introduction', flat:true },
  { n:'2', module:'M1', title:'Signals and linear systems' },
  { n:'3', module:'M2', title:'Amplitude modulation' },
  { n:'4', module:'M3', title:'Angle modulation' },
  { n:'5', module:'M4', title:'Probability and random processes' },
  { n:'6', module:'M5', title:'Effect of noise on analog communication systems' }
];

/* ---- sections ----------------------------------------------------------
   Per module, in scene order: the section number, its title, and the scene ids
   it holds. A laboratory is listed inside the section whose material it
   exercises but takes a laboratory number rather than an ordinal, so the
   ordinals of the teaching scenes around it stay unbroken.

   A flat chapter lists its scenes under a single entry with no title. The
   artifact cover is deliberately absent: it takes no address. A module whose
   scenes are not written yet has no entry. */
CONTENT.SECTIONS = {

  M0: [
    { n:'1', ids:['m0-system','m0-history','m0-problem','m0-modulation','m0-channels','m0-wireless',
                  'm0-models','m0-apps','m0-books','m0-map','m0-howto'] }
  ],

  M1: [
    { n:'2.0', title:'Opening',                          ids:['m1-open'] },
    { n:'2.1', title:'Signals and systems', ids:[
        'm1-signals','m1-impulse','m1-lti','m1-lti-b','m1-ex-conv','m1-ex-conv-b','m1-ex-conv-c',
        'm1-real-basics','m1-lab-conv','m1-code-basics'] },
    { n:'2.2', title:'Fourier series', ids:[
        'm1-fs','m1-fs-b','m1-ex-fs','m1-ex-fs-b','m1-fs-lti','m1-fs-lti-b',
        'm1-real-fs','m1-lab-fs','m1-code-fs'] },
    { n:'2.3', title:'Fourier transform', ids:[
        'm1-ft','m1-ft-b','m1-ex-rect','m1-ex-rect-b','m1-ex-exp','m1-ex-exp-b',
        'm1-ex-sgn','m1-ex-sgn-b','m1-ft-props','m1-ft-shift','m1-ft-shift-b',
        'm1-ex-dual','m1-ex-dual-b','m1-ex-mod','m1-ex-mod-b','m1-ft-conv','m1-ft-conv-b','m1-ft-conv-c',
        'm1-ft-periodic','m1-ft-periodic-b','m1-ft-pairs',
        'm1-real-ft','m1-lab-ft','m1-code-ft'] },
    { n:'2.4', title:'Filters and bandwidth', ids:[
        'm1-filters','m1-bw','m1-ex-3db','m1-ex-3db-b','m1-ex-rms','m1-ex-rms-b','m1-tbp',
        'm1-real-bw','m1-lab-bw','m1-code-bw'] },
    { n:'2.5', title:'Power and energy', ids:[
        'm1-energy','m1-esd','m1-esd-b','m1-ex-esd','m1-ex-esd-b','m1-ex-esd-c',
        'm1-psd','m1-psd-b','m1-psd-c','m1-ex-psd','m1-ex-psd-b',
        'm1-real-pe','m1-lab-pe','m1-code-pe'] },
    { n:'2.6', title:'Hilbert transform', ids:[
        'm1-hilbert','m1-hilbert-b','m1-hilbert-props','m1-hilbert-props-b','m1-ex-hilbert','m1-ex-hilbert-b',
        'm1-real-hilbert','m1-lab-hilbert','m1-code-hilbert'] },
    { n:'2.7', title:'Lowpass and bandpass signals', ids:[
        'm1-bandpass','m1-cenv','m1-cenv-b','m1-cenv-c','m1-ex-cenv','m1-ex-cenv-b',
        'm1-real-bandpass','m1-lab-bandpass','m1-code-bandpass'] },
    { n:'2.8', title:'Summary',                          ids:['m1-chain','m1-quick','m1-synth','m1-projects'] }
  ],

  M2: [
    { n:'3.0', title:'Opening',                          ids:['m2-open'] },
    { n:'3.1', title:'Introduction to modulation',       ids:['m2-intro','m2-shift'] },
    { n:'3.2', title:'Double-sideband suppressed-carrier AM', ids:[
        'm2-dsb','m2-dsb-spec','m2-ex-dsb','m2-ex-dsb-b','m2-dsb-power','m2-dsb-demod','m2-dsb-sync',
        'm2-real-dsb','m2-lab-dsb','m2-code-dsb'] },
    { n:'3.3', title:'Conventional AM', ids:[
        'm2-am','m2-am-env','m2-am-spec','m2-am-power','m2-am-eff','m2-am-index','m2-ex-am','m2-ex-am-b',
        'm2-real-am','m2-lab-am','m2-code-am'] },
    { n:'3.4', title:'Single-sideband AM', ids:[
        'm2-ssb','m2-ssb-hilbert','m2-ssb-hilbert-b','m2-ssb-tone','m2-ssb-tone-b','m2-ssb-demod','m2-ssb-demod-b',
        'm2-real-ssb','m2-lab-ssb','m2-code-ssb'] },
    { n:'3.5', title:'Vestigial-sideband AM', ids:[
        'm2-vsb','m2-vsb-cond','m2-vsb-cond-b','m2-ex-vsb','m2-ex-vsb-b','m2-ex-vsb-c',
        'm2-real-vsb','m2-lab-vsb','m2-code-vsb'] },
    { n:'3.6', title:'Modulators and demodulators', ids:[
        'm2-powerlaw','m2-powerlaw-b','m2-switching','m2-switching-b','m2-balanced','m2-ring','m2-env-rc',
        'm2-ex-rc','m2-ex-rc-b','m2-demods',
        'm2-real-mod','m2-lab-mod','m2-code-mod'] },
    { n:'3.7', title:'Multiplexing', ids:[
        'm2-fdm','m2-qcm','m2-qcm-demod','m2-ex-qcm','m2-ex-qcm-b',
        'm2-real-mux','m2-lab-mux','m2-code-mux'] },
    { n:'3.8', title:'AM radio broadcasting', ids:[
        'm2-superhet','m2-image','m2-ex-superhet','m2-ex-superhet-b',
        'm2-real-radio','m2-lab-radio','m2-code-radio'] },
    { n:'3.9', title:'Summary',                          ids:['m2-chain','m2-quick','m2-synth','m2-projects'] }
  ],

  M3: [
    { n:'4.0', title:'Opening',                          ids:['m3-open'] },
    { n:'4.1', title:'Representation of FM and PM', ids:[
        'm3-angle','m3-pmfm','m3-link','m3-dev','m3-tone','m3-tone-b',
        'm3-ex-fm','m3-ex-fm-b','m3-ex-fm-c','m3-narrow','m3-ex-nb','m3-ex-nb-b',
        'm3-real-angle','m3-lab-angle','m3-code-angle'] },
    { n:'4.2', title:'Angle modulation by a tone', ids:[
        'm3-bessel','m3-bessel-b','m3-bessel-fn','m3-bessel-fn-b','m3-power','m3-effbw',
        'm3-ex-bes','m3-ex-bes-b','m3-ex-bes-c','m3-fmpm-bw',
        'm3-real-bessel','m3-lab-bessel','m3-code-bessel'] },
    { n:'4.3', title:'Angle modulation by an arbitrary message', ids:[
        'm3-carson','m3-wideband','m3-ex-dc','m3-ex-dc-b','m3-ex-sq','m3-ex-sq-b','m3-ex-sq-c',
        'm3-real-carson','m3-lab-carson','m3-code-carson'] },
    { n:'4.4', title:'Modulators and demodulators', ids:[
        'm3-vco','m3-indirect','m3-ex-arm','m3-ex-arm-b','m3-ex-dbl','m3-ex-dbl-b',
        'm3-disc','m3-balanced','m3-pll','m3-pll-cmp','m3-pll-b','m3-pll-c',
        'm3-real-mod','m3-lab-demod','m3-code-mod'] },
    { n:'4.5', title:'FM radio broadcasting', ids:[
        'm3-fmband','m3-fmrx','m3-ex-fmrx','m3-limiter','m3-limiter-b','m3-stereo','m3-stereo-rx',
        'm3-ex-stereo','m3-ex-stereo-b',
        'm3-real-fm','m3-lab-stereo','m3-code-fm'] },
    { n:'4.6', title:'Summary',                          ids:['m3-chain','m3-quick','m3-synth','m3-projects'] }
  ],

  M4: [
    { n:'5.0', title:'Opening',                          ids:['m4-open'] },
    { n:'5.1', title:'Review of probability', ids:[
        'm4-prob','m4-bayes','m4-ex-bsc','m4-ex-bsc-b','m4-rv','m4-gauss','m4-ex-gauss','m4-ex-gauss-b',
        'm4-func','m4-func-b','m4-joint','m4-ex-cov','m4-ex-cov-b','m4-clt',
        'm4-real-prob','m4-lab-prob','m4-code-prob'] },
    { n:'5.2', title:'Random processes and their averages', ids:[
        'm4-rp','m4-mean','m4-ex-phase','m4-ex-phase-b','m4-ex-amp','m4-ex-amp-b',
        'm4-real-rp','m4-lab-rp','m4-code-rp'] },
    { n:'5.3', title:'Stationary processes and two processes', ids:[
        'm4-wss','m4-acf-props','m4-cyclo','m4-ergodic','m4-ex-disc','m4-ex-disc-b',
        'm4-cross','m4-sum-acf','m4-ex-quad','m4-ex-quad-b',
        'm4-real-wss','m4-lab-wss','m4-code-wss'] },
    { n:'5.4', title:'LTI systems and the power spectrum', ids:[
        'm4-lti-mean','m4-lti-xcorr','m4-lti-acf','m4-psd','m4-psd-lti','m4-psd-sum',
        'm4-ex-integ','m4-ex-integ-b','m4-ex-integ-c',
        'm4-real-psd','m4-lab-psd','m4-code-psd'] },
    { n:'5.5', title:'Gaussian and white processes', ids:[
        'm4-gproc','m4-ex-gproc','m4-ex-gproc-b','m4-thermal','m4-white','m4-ex-white','m4-ex-white-b',
        'm4-real-white','m4-lab-white','m4-code-white'] },
    { n:'5.6', title:'Filtered noise and bandpass noise', ids:[
        'm4-filtered','m4-ex-rc','m4-ex-rc-b','m4-bpnoise','m4-iq-psd','m4-iq-psd-b','m4-ex-bpf','m4-ex-bpf-b','m4-ex-bpf-c',
        'm4-real-bp','m4-lab-bp','m4-code-bp'] },
    { n:'5.7', title:'Summary',                          ids:['m4-chain','m4-quick','m4-synth','m4-projects'] }
  ],

  M5: [
    { n:'6.0', title:'Opening',                          ids:['m5-open'] },
    { n:'6.1', title:'Noise in baseband and DSB-SC systems', ids:[
        'm5-model','m5-baseband','m5-ex-base','m5-ex-base-b','m5-dsb-rx','m5-dsb-snr','m5-dsb-snr-b',
        'm5-ex-dsb','m5-ex-dsb-b','m5-ex-dsb-c',
        'm5-real-dsb','m5-lab-dsb','m5-code-dsb'] },
    { n:'6.2', title:'Noise in SSB and conventional AM', ids:[
        'm5-ssb','m5-ssb-snr','m5-am-coh','m5-am-eta','m5-am-env','m5-am-thresh',
        'm5-ex-power','m5-ex-power-b','m5-ex-power-c',
        'm5-real-am','m5-lab-am','m5-code-am'] },
    { n:'6.3', title:'Noise in angle modulation', ids:[
        'm5-angle-rx','m5-angle-rx-b','m5-angle-noise','m5-angle-noise-b','m5-fm-psd','m5-fm-power','m5-fm-snr','m5-fm-snr-b','m5-bw-trade',
        'm5-ex-fm','m5-ex-fm-b',
        'm5-real-fm','m5-lab-fm','m5-code-fm'] },
    { n:'6.4', title:'Threshold, pre-emphasis and de-emphasis', ids:[
        'm5-threshold','m5-thresh-design','m5-ex-thresh','m5-ex-thresh-b',
        'm5-preemph','m5-preemph-gain','m5-ex-preemph','m5-ex-preemph-b',
        'm5-real-pre','m5-lab-thresh','m5-code-thresh'] },
    { n:'6.5', title:'Comparison of analog modulation systems', ids:[
        'm5-cmp-bw','m5-cmp-snr','m5-cmp-impl','m5-ex-cmp','m5-ex-cmp-b',
        'm5-real-cmp','m5-lab-cmp','m5-code-cmp'] },
    { n:'6.6', title:'Thermal noise, noise figure and transmission loss', ids:[
        'm5-thermal','m5-noise-bw','m5-noise-temp','m5-noise-fig','m5-friis',
        'm5-ex-friis','m5-ex-friis-b','m5-tx-loss','m5-lossy-line','m5-repeaters',
        'm5-ex-rep','m5-ex-rep-b','m5-ex-rep-c',
        'm5-real-loss','m5-lab-rep','m5-code-loss'] },
    { n:'6.7', title:'Summary',                          ids:['m5-chain','m5-quick','m5-synth','m5-projects'] }
  ]

};

/* ---- textbook anchors --------------------------------------------------
   Scene id to the textbook section that develops the same material. A scene
   resting on two places names both. A scene with no counterpart — the course
   opening, the concept map, the closing material — is simply absent from this
   table and renders no anchor. Every anchor was read in the textbook before it
   was written down; none is inferred from a chapter number. */
CONTENT.BOOK = {
  /* Chapter 1 of the textbook: 1.1 the historical review, 1.2 the elements of
     a communication system, 1.3 channels and their characteristics, 1.4 the
     mathematical channel models. The modulation scene rests on the antenna
     argument of 1.3 and the frequency translation of 1.2. */
  'm0-system':'1.2', 'm0-history':'1.1', 'm0-problem':'1.2',
  'm0-modulation':'1.2, 1.3', 'm0-channels':'1.3', 'm0-wireless':'1.3', 'm0-models':'1.4',
  /* Chapter 2 of the textbook: 2.1.3 the important signals and the impulse,
     2.1.4 the classes of systems, 2.1.5 the convolution integral. */
  'm1-signals':'2.1.3', 'm1-impulse':'2.1.3', 'm1-lti':'2.1.4, 2.1.5', 'm1-lti-b':'2.1.4, 2.1.5',
  'm1-ex-conv':'2.1.5', 'm1-ex-conv-b':'2.1.5', 'm1-ex-conv-c':'2.1.5',
  'm1-real-basics':'2.1.3, 2.1.5', 'm1-lab-conv':'2.1.5', 'm1-code-basics':'2.1.5',
  /* 2.2.1 the series and its coefficients, 2.2.2 the response of an LTI
     system to a periodic input. */
  'm1-fs':'2.2.1', 'm1-fs-b':'2.2.1', 'm1-ex-fs':'2.2.1', 'm1-ex-fs-b':'2.2.1',
  'm1-fs-lti':'2.2.2', 'm1-fs-lti-b':'2.2.2',
  'm1-real-fs':'2.2.1', 'm1-lab-fs':'2.2.1', 'm1-code-fs':'2.2.1, 2.2.2',
  /* 2.3.1 from series to transform, 2.3.2 the properties, 2.3.3 periodic
     signals, 2.3.4 transmission over LTI systems. */
  'm1-ft':'2.3.1', 'm1-ft-b':'2.3.1', 'm1-ex-rect':'2.3.1', 'm1-ex-rect-b':'2.3.1',
  'm1-ex-exp':'2.3.1', 'm1-ex-exp-b':'2.3.1', 'm1-ex-sgn':'2.3.1', 'm1-ex-sgn-b':'2.3.1',
  'm1-ft-props':'2.3.2', 'm1-ft-shift':'2.3.2', 'm1-ft-shift-b':'2.3.2',
  'm1-ex-dual':'2.3.2', 'm1-ex-dual-b':'2.3.2', 'm1-ex-mod':'2.3.2', 'm1-ex-mod-b':'2.3.2',
  'm1-ft-conv':'2.3.2, 2.3.4', 'm1-ft-conv-b':'2.3.2, 2.3.4', 'm1-ft-conv-c':'2.3.2, 2.3.4',
  'm1-ft-periodic':'2.3.3', 'm1-ft-periodic-b':'2.3.3', 'm1-ft-pairs':'2.3.2, 2.3.3',
  'm1-real-ft':'2.3.1', 'm1-lab-ft':'2.3.2', 'm1-code-ft':'2.3.2',
  /* Bandwidth is defined at the end of 2.3.1, ideal filters and the 3 dB
     bandwidth in 2.3.4, filter specifications in 2.4. RMS bandwidth has no
     textbook section. */
  'm1-filters':'2.3.4, 2.4', 'm1-bw':'2.3.1', 'm1-ex-3db':'2.3.4', 'm1-ex-3db-b':'2.3.4', 'm1-tbp':'2.3.2',
  'm1-real-bw':'2.3.4', 'm1-lab-bw':'2.3.1', 'm1-code-bw':'2.3.4',
  /* 2.5 power and energy: 2.5.1 energy-type, 2.5.2 power-type signals.
     Parseval's relation for periodic signals is 2.2.3. */
  'm1-energy':'2.5', 'm1-esd':'2.5.1', 'm1-esd-b':'2.5.1',
  'm1-ex-esd':'2.5.1', 'm1-ex-esd-b':'2.5.1', 'm1-ex-esd-c':'2.5.1',
  'm1-psd':'2.2.3, 2.5.2', 'm1-psd-b':'2.2.3, 2.5.2', 'm1-psd-c':'2.2.3, 2.5.2',
  'm1-ex-psd':'2.5.2', 'm1-ex-psd-b':'2.5.2',
  'm1-real-pe':'2.5', 'm1-lab-pe':'2.5.1', 'm1-code-pe':'2.5.1, 2.5.2',
  'm1-hilbert':'2.6', 'm1-hilbert-b':'2.6', 'm1-hilbert-props':'2.6', 'm1-hilbert-props-b':'2.6',
  'm1-ex-hilbert':'2.6', 'm1-ex-hilbert-b':'2.6',
  'm1-real-hilbert':'2.6', 'm1-lab-hilbert':'2.6', 'm1-code-hilbert':'2.6',
  /* 2.7 lowpass and bandpass signals. The textbook does not build the
     complex envelope from the Hilbert transform; m1-cenv adds that link. */
  'm1-bandpass':'2.7', 'm1-cenv':'2.6, 2.7', 'm1-cenv-b':'2.6, 2.7', 'm1-cenv-c':'2.6, 2.7',
  'm1-ex-cenv':'2.7', 'm1-ex-cenv-b':'2.7',
  'm1-real-bandpass':'2.7', 'm1-lab-bandpass':'2.7', 'm1-code-bandpass':'2.6, 2.7',
  /* Chapter 3 of the textbook. The modulation property the module leans on is
     developed with the Fourier transform properties of 2.3.2. */
  'm2-open':'3.1', 'm2-intro':'3.1', 'm2-shift':'2.3.2, 3.2.1',
  'm2-dsb':'3.2.1', 'm2-dsb-spec':'3.2.1', 'm2-ex-dsb':'3.2.1', 'm2-ex-dsb-b':'3.2.1', 'm2-dsb-power':'3.2.1',
  'm2-dsb-demod':'3.2.1', 'm2-dsb-sync':'3.2.1', 'm2-real-dsb':'3.2.1', 'm2-lab-dsb':'3.2.1', 'm2-code-dsb':'3.2.1',
  'm2-am':'3.2.2', 'm2-am-env':'3.2.2', 'm2-am-spec':'3.2.2', 'm2-am-power':'3.2.2', 'm2-am-eff':'3.2.2', 'm2-am-index':'3.2.2',
  'm2-ex-am':'3.2.2', 'm2-ex-am-b':'3.2.2','m2-real-am':'3.2.2', 'm2-lab-am':'3.2.2', 'm2-code-am':'3.2.2',
  'm2-ssb':'3.2.3', 'm2-ssb-hilbert':'2.6, 3.2.3', 'm2-ssb-hilbert-b':'2.6, 3.2.3', 'm2-ssb-tone':'3.2.3', 'm2-ssb-tone-b':'3.2.3',
  'm2-ssb-demod':'3.2.3', 'm2-ssb-demod-b':'3.2.3',
  'm2-real-ssb':'3.2.3', 'm2-lab-ssb':'3.2.3', 'm2-code-ssb':'3.2.3',
  'm2-vsb':'3.2.4', 'm2-vsb-cond':'3.2.4', 'm2-vsb-cond-b':'3.2.4', 'm2-ex-vsb':'3.2.4', 'm2-ex-vsb-b':'3.2.4', 'm2-ex-vsb-c':'3.2.4',
  'm2-real-vsb':'3.2.4', 'm2-lab-vsb':'3.2.4', 'm2-code-vsb':'3.2.4',
  'm2-powerlaw':'3.3', 'm2-powerlaw-b':'3.3', 'm2-switching':'3.3', 'm2-switching-b':'3.3', 'm2-ex-rc-b':'3.3', 'm2-balanced':'3.3', 'm2-ring':'3.3', 'm2-env-rc':'3.3',
  'm2-ex-rc':'3.3', 'm2-demods':'3.3', 'm2-real-mod':'3.3', 'm2-lab-mod':'3.3', 'm2-code-mod':'3.3',
  'm2-fdm':'3.4.1', 'm2-qcm':'3.4.2', 'm2-qcm-demod':'3.4.2', 'm2-ex-qcm':'3.4.2', 'm2-ex-qcm-b':'3.4.2',
  'm2-real-mux':'3.4', 'm2-lab-mux':'3.4.2', 'm2-code-mux':'3.4',
  'm2-superhet':'3.5', 'm2-image':'3.5', 'm2-ex-superhet':'3.5', 'm2-ex-superhet-b':'3.5',
  'm2-real-radio':'3.5', 'm2-lab-radio':'3.5', 'm2-code-radio':'3.5',
  /* Chapter 4 of the textbook: 4.1 the representation of FM and PM, with
     the narrowband form at its end. */
  'm3-angle':'4.1', 'm3-pmfm':'4.1', 'm3-link':'4.1', 'm3-dev':'4.1', 'm3-tone':'4.1', 'm3-tone-b':'4.1',
  'm3-ex-fm':'4.1', 'm3-ex-fm-b':'4.1', 'm3-ex-fm-c':'4.1', 'm3-narrow':'4.1', 'm3-ex-nb':'4.1', 'm3-ex-nb-b':'4.1',
  'm3-real-angle':'4.1', 'm3-lab-angle':'4.1', 'm3-code-angle':'4.1',
  /* 4.2.1 angle modulation by a sinusoidal signal: the Bessel expansion,
     the symmetry and small-index form, the effective bandwidth, and the
     dependence on the tone's amplitude and frequency. */
  'm3-bessel':'4.2.1', 'm3-bessel-b':'4.2.1', 'm3-bessel-fn':'4.2.1', 'm3-bessel-fn-b':'4.2.1', 'm3-power':'4.2.1', 'm3-effbw':'4.2.1',
  'm3-ex-bes':'4.2.1', 'm3-ex-bes-b':'4.2.1', 'm3-ex-bes-c':'4.2.1', 'm3-fmpm-bw':'4.2.1',
  'm3-real-bessel':'4.2.1', 'm3-lab-bessel':'4.2.1', 'm3-code-bessel':'4.2.1',
  /* 4.2.2 angle modulation by an arbitrary message: Carson's rule for a
     general message, and wideband FM against AM bandwidth. */
  'm3-carson':'4.2.2', 'm3-wideband':'4.2.2', 'm3-ex-dc':'4.2.2', 'm3-ex-dc-b':'4.2.2',
  'm3-ex-sq':'4.2.2', 'm3-ex-sq-b':'4.2.2', 'm3-ex-sq-c':'4.2.2',
  'm3-real-carson':'4.2.2', 'm3-lab-carson':'4.2.2', 'm3-code-carson':'4.2.2',
  /* 4.3 implementation of angle modulators and demodulators: the varactor
     VCO, the indirect method, FM-to-AM discriminators and the PLL. */
  'm3-vco':'4.3', 'm3-indirect':'4.3', 'm3-ex-arm':'4.3', 'm3-ex-arm-b':'4.3',
  'm3-ex-dbl':'4.3', 'm3-ex-dbl-b':'4.3', 'm3-disc':'4.3', 'm3-balanced':'4.3',
  'm3-pll':'4.3', 'm3-pll-cmp':'4.3', 'm3-pll-b':'4.3', 'm3-pll-c':'4.3',
  'm3-real-mod':'4.3', 'm3-lab-demod':'4.3', 'm3-code-mod':'4.3',
  /* 4.4 FM radio broadcasting: the band plan, the superheterodyne receiver
     with its limiter, and FM stereo. */
  'm3-fmband':'4.4', 'm3-fmrx':'4.4', 'm3-ex-fmrx':'4.4', 'm3-limiter':'4.4', 'm3-limiter-b':'4.4',
  'm3-stereo':'4.4', 'm3-stereo-rx':'4.4', 'm3-ex-stereo':'4.4', 'm3-ex-stereo-b':'4.4',
  'm3-real-fm':'4.4', 'm3-lab-stereo':'4.4', 'm3-code-fm':'4.4',
  /* Chapter 5 of the textbook. 5.1.1 sample space and probability, 5.1.2
     conditional probability, 5.1.3 random variables (the CDF, the PDF, the
     common variables, the Gaussian and Q), 5.1.4 functions of a random
     variable and the statistical averages, 5.1.5 multiple random variables
     (with the Rayleigh example), 5.1.6 sums of random variables. */
  'm4-prob':'5.1.1, 5.1.2', 'm4-bayes':'5.1.2', 'm4-ex-bsc':'5.1.2', 'm4-ex-bsc-b':'5.1.2',
  'm4-rv':'5.1.3, 5.1.4', 'm4-gauss':'5.1.3', 'm4-ex-gauss':'5.1.3', 'm4-ex-gauss-b':'5.1.3',
  'm4-func':'5.1.4', 'm4-func-b':'5.1.4', 'm4-joint':'5.1.5', 'm4-ex-cov':'5.1.5', 'm4-ex-cov-b':'5.1.5', 'm4-clt':'5.1.6',
  'm4-real-prob':'5.1.3, 5.1.5, 5.1.6', 'm4-lab-prob':'5.1.6', 'm4-code-prob':'5.1.2, 5.1.3, 5.1.6',
  /* 5.2 random processes, 5.2.1 statistical averages (mean, autocorrelation,
     the random-phase examples). */
  'm4-rp':'5.2', 'm4-mean':'5.2.1', 'm4-ex-phase':'5.2.1', 'm4-ex-phase-b':'5.2.1',
  'm4-ex-amp':'5.2.1', 'm4-ex-amp-b':'5.2.1',
  'm4-real-rp':'5.2, 5.2.1', 'm4-lab-rp':'5.2.1', 'm4-code-rp':'5.2.1',
  /* 5.2.2 wide-sense stationary and cyclostationary processes, 5.2.3
     multiple random processes. Ergodicity is not in the textbook chapter, so
     m4-ergodic carries no anchor. */
  'm4-wss':'5.2.2', 'm4-acf-props':'5.2.2', 'm4-cyclo':'5.2.2',
  'm4-ex-disc':'5.2.2', 'm4-ex-disc-b':'5.2.2',
  'm4-cross':'5.2.3', 'm4-sum-acf':'5.2.3', 'm4-ex-quad':'5.2.2', 'm4-ex-quad-b':'5.2.2',
  'm4-real-wss':'5.2.2', 'm4-lab-wss':'5.2.2', 'm4-code-wss':'5.2.2, 5.2.3',
  /* 5.2.4 random processes and LTI systems, 5.2.5 power spectral density
     (Wiener-Khinchin, spectra in LTI systems, cross-spectra), 5.2.6 the
     power spectral density of a sum process. */
  'm4-lti-mean':'5.2.4', 'm4-lti-xcorr':'5.2.4', 'm4-lti-acf':'5.2.4',
  'm4-psd':'5.2.5', 'm4-psd-lti':'5.2.5', 'm4-psd-sum':'5.2.6',
  'm4-ex-integ':'5.2.4, 5.2.5', 'm4-ex-integ-b':'5.2.5', 'm4-ex-integ-c':'5.2.5',
  'm4-real-psd':'5.2.5', 'm4-lab-psd':'5.2.5', 'm4-code-psd':'5.2.5, 5.2.6',
  /* 5.3.1 Gaussian processes, 5.3.2 white processes and thermal noise. The
     lowpass example filters white noise, so it also points to 5.3.3. */
  'm4-gproc':'5.3.1', 'm4-ex-gproc':'5.3.1', 'm4-ex-gproc-b':'5.3.1',
  'm4-thermal':'5.3.2', 'm4-white':'5.3.2', 'm4-ex-white':'5.3.2, 5.3.3', 'm4-ex-white-b':'5.3.2, 5.3.3',
  'm4-real-white':'5.3.1, 5.3.2', 'm4-lab-white':'5.3.2', 'm4-code-white':'5.3.1, 5.3.2',
  /* 5.3.3 filtered noise: the noise-equivalent bandwidth, the bandpass
     representation and the properties of its in-phase and quadrature parts. */
  'm4-filtered':'5.3.3', 'm4-ex-rc':'5.3.3', 'm4-ex-rc-b':'5.3.3', 'm4-bpnoise':'5.3.3', 'm4-iq-psd':'5.3.3', 'm4-iq-psd-b':'5.3.3',
  'm4-ex-bpf':'5.3.3', 'm4-ex-bpf-b':'5.3.3', 'm4-ex-bpf-c':'5.3.3',
  'm4-real-bp':'5.3.3', 'm4-lab-bp':'5.3.3', 'm4-code-bp':'5.3.3',
  /* Chapter 6 of the textbook: 6.1 the receiver of an AM system, 6.1.1 the
     baseband reference, 6.1.2 DSB-SC. The receiver model with its
     noise-limiting filter is set up in 6.1 and again for angle modulation
     in 6.2. */
  'm5-model':'6.1, 6.2', 'm5-baseband':'6.1.1', 'm5-ex-base':'6.1.1', 'm5-ex-base-b':'6.1.1',
  'm5-dsb-rx':'6.1.2', 'm5-dsb-snr':'6.1.2', 'm5-dsb-snr-b':'6.1.2', 'm5-ex-dsb':'6.1.2', 'm5-ex-dsb-b':'6.1.2', 'm5-ex-dsb-c':'6.1.2',
  'm5-real-dsb':'6.1.1, 6.1.2', 'm5-lab-dsb':'6.1.2', 'm5-code-dsb':'6.1.1, 6.1.2',
  /* 6.1.3 SSB, 6.1.4 conventional AM with both detectors and the threshold;
     the transmitter-power example closes 6.1.4. */
  'm5-ssb':'6.1.3', 'm5-ssb-snr':'6.1.3', 'm5-am-coh':'6.1.4', 'm5-am-eta':'6.1.4',
  'm5-am-env':'6.1.4', 'm5-am-thresh':'6.1.4',
  'm5-ex-power':'6.1.4', 'm5-ex-power-b':'6.1.4', 'm5-ex-power-c':'6.1.4',
  'm5-real-am':'6.1.3, 6.1.4', 'm5-lab-am':'6.1.4', 'm5-code-am':'6.1.4',
  /* 6.2 angle modulation: the phasor at high SNR, the phase noise, the
     output spectra, powers and SNR, and the bandwidth ratio (6.2.23). */
  'm5-angle-rx':'6.2', 'm5-angle-rx-b':'6.2', 'm5-angle-noise':'6.2', 'm5-angle-noise-b':'6.2', 'm5-fm-psd':'6.2', 'm5-fm-power':'6.2',
  'm5-fm-snr':'6.2', 'm5-fm-snr-b':'6.2', 'm5-bw-trade':'6.2', 'm5-ex-fm':'6.2', 'm5-ex-fm-b':'6.2',
  'm5-real-fm':'6.2', 'm5-lab-fm':'6.2', 'm5-code-fm':'6.2',
  /* 6.2.1 the threshold and design at threshold, 6.2.2 pre-emphasis and
     de-emphasis with the noise-reduction factor. */
  'm5-threshold':'6.2.1', 'm5-thresh-design':'6.2.1', 'm5-ex-thresh':'6.2.1', 'm5-ex-thresh-b':'6.2.1',
  'm5-preemph':'6.2.2', 'm5-preemph-gain':'6.2.2', 'm5-ex-preemph':'6.2.2', 'm5-ex-preemph-b':'6.2.2',
  'm5-real-pre':'6.2.1, 6.2.2', 'm5-lab-thresh':'6.2.1, 6.2.2', 'm5-code-thresh':'6.2.1, 6.2.2',
  /* 6.3 the comparison by bandwidth efficiency, power efficiency and ease of
     implementation. */
  'm5-cmp-bw':'6.3', 'm5-cmp-snr':'6.3', 'm5-cmp-impl':'6.3', 'm5-ex-cmp':'6.3', 'm5-ex-cmp-b':'6.3',
  'm5-real-cmp':'6.3', 'm5-lab-cmp':'6.3', 'm5-code-cmp':'6.3',
  /* 6.4.1 thermal noise, 6.4.2 noise-equivalent bandwidth, effective noise
     temperature, noise figure and the Friis formula, 6.4.3 transmission
     loss, 6.4.4 the lossy line with its amplifier and repeaters. */
  'm5-thermal':'6.4.1', 'm5-noise-bw':'6.4.2', 'm5-noise-temp':'6.4.2', 'm5-noise-fig':'6.4.2',
  'm5-friis':'6.4.2', 'm5-ex-friis':'6.4.2', 'm5-ex-friis-b':'6.4.2', 'm5-tx-loss':'6.4.3',
  'm5-lossy-line':'6.4.4', 'm5-repeaters':'6.4.4', 'm5-ex-rep':'6.4.4', 'm5-ex-rep-b':'6.4.4', 'm5-ex-rep-c':'6.4.4',
  'm5-real-loss':'6.4.1, 6.4.3', 'm5-lab-rep':'6.4.4', 'm5-code-loss':'6.4.2, 6.4.4'
};

/* ---- derivation --------------------------------------------------------
   Hangs `sec` and `book` on every scene object, and returns the chapter view
   the contents surfaces render from. Addresses are computed rather than
   written down twice, so a section that gains a scene renumbers by itself and
   cannot drift out of step with the declaration.

   Three id shapes take a space of their own rather than an ordinal, because
   they are not teaching scenes: a laboratory (`*-lab-*`) takes `L`, a code
   page (`*-code-*`) takes `C` after its section, and the question scene of a
   module takes `Q1`.

   A converted module names a laboratory after the section it closes: the one
   in section 2.4 is Laboratory 2.4 and has the address 2.4.L, and two in one
   section take a and b in declared order. Its scene file writes `{lab}` where
   the number goes, in `nav`, `title`, `keywords` and the text of its blocks,
   and it is filled in here. A module not yet converted keeps its letters and
   numbers its laboratories through the chapter (3.L1, 3.L2). The single
   letters in code (`{t:'lab', id:'B'}`) are internal keys either way. */
function nameLab(s){
  const fill = t => typeof t === 'string' ? t.split('{lab}').join(s.lab) : t;
  s.nav = fill(s.nav); s.title = fill(s.title); s.keywords = fill(s.keywords);
  (s.blocks||[]).forEach(b=>{ if(b.text) b.text = fill(b.text); if(b.html) b.html = fill(b.html); });
}
window.applyNumbering = function(scenes){
  const byId = {};
  scenes.forEach(s=>{ byId[s.id] = s; });

  return CONTENT.CHAPTERS.map(ch=>{
    const secs = CONTENT.SECTIONS[ch.module] || [];
    let labN = 0;
    const out = { n:ch.n, title:ch.title, module:ch.module, flat:!!ch.flat, sections:[] };

    /* The questions close the chapter: they are worked after the teaching
       scenes. The scene is listed where it occurs, so it is collected from the
       scene array rather than from the declaration. */
    const q = { drill:byId[ch.module.toLowerCase()+'-drill'] };
    if(q.drill) q.drill.sec = ch.n+'.Q1';

    secs.forEach(sec=>{
      const entries = [];
      let ord = 0, labK = 0;
      const named = sec.ids.filter(id=>/-lab-/.test(id) && byId[id] && /\{lab\}/.test(byId[id].title||''));
      sec.ids.forEach(id=>{
        const s = byId[id];
        if(!s){ console.error('numbering: no scene with id '+id); return; }
        if(named.includes(id)){
          const suf = named.length > 1 ? 'abcdefgh'[labK++] : '';
          s.lab = sec.n+suf;
          s.sec = sec.n+'.L'+suf;
          nameLab(s);
        }
        else s.sec = /-lab-/.test(id)  ? ch.n+'.L'+(++labN)
                   : /-code-/.test(id) ? sec.n+'.C'
                   : ch.flat           ? ch.n+'.'+(++ord)
                   :                     sec.n+'.'+(++ord);
        s.book = CONTENT.BOOK[id];
        entries.push(s);
      });
      out.sections.push({ n:sec.n, title:sec.title, scenes:entries });
    });

    out.q = q;
    return out;
  });
};

})();
