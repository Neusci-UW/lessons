// The neuron map: its six parts in the order a signal passes them, five more places (a sensory
// ending, the extracellular space, glia, muscle, the circuit), and where each lesson applies: a
// part, several, or the whole neuron. One list, read in two places:
//   - the landing page (index.html) lists a part's lessons from it;
//   - a lesson page that loads this file right after </header> gets a strip under its opening
//     text: a small neuron with the lesson's parts lit, the six steps, and a line for each of
//     its parts saying what the lesson gives it. Each part and step is a link that opens the map
//     at that part (index.html#dend). At the foot of the page it gets "Follow the signal": the
//     part the signal comes from before the lesson's parts and the part it goes to after them,
//     each with the lessons of the course (course.js) that cover it.
// A new lesson page: add it to LESSONS and to GROUPS below, and load this file after its </header>.
//
// A lesson that covers several parts can also tag its sections with theirs. The page marks the
// place and names the parts in the order the signal passes them there:
//   <h3 class="part">2 · The cell <span class="ms-tags" data-steps="dend soma ais"></span></h3>   chips after a heading
//   <div class="ms-where" data-steps="ais"></div>                        a line of its own: "In the neuron" and the chips
// Each chip opens the map at its part, like the strip's.
'use strict';
(function () {
  const STEPS = [
    { k: 'post', n: 1, name: 'Post-synapse' },
    { k: 'dend', n: 2, name: 'Dendrite' },
    { k: 'soma', n: 3, name: 'Cell body' },
    { k: 'ais',  n: 4, name: 'AIS', full: 'Axon initial segment' },
    { k: 'axon', n: 5, name: 'Axon' },
    { k: 'pre',  n: 6, name: 'Pre-synapse' }
  ];
  // More places a lesson can apply to. A signal doesn't pass them in turn, so they have no number:
  // one more way in (a sensory ending, in place of a post-synapse), and what lies beyond the neuron.
  const MORE = [
    { k: 'sens',    name: 'Sensory ending' },
    { k: 'ecs',     name: 'Extracellular space' },
    { k: 'glia',    name: 'Glia' },
    { k: 'muscle',  name: 'Muscle' },
    { k: 'circuit', name: 'Circuit' }
  ];
  // A lesson that holds for every patch of membrane is labelled once, and lights all six parts.
  const WHOLE = { k: 'all', name: 'Whole neuron' };
  const PLACE = Object.fromEntries([...STEPS, ...MORE].map(s => [s.k, s]));
  // lesson page -> where it applies (parts, MORE's places, or `all` for the whole neuron), and what the lesson gives each one: the end of
  // the sentence "This lesson gives it …", naming the quantity and leaving the working-out to the student
  const LESSONS = {
    'membrane_potential.html': {
      all: 'the equilibrium potentials E<sub>K</sub>, E<sub>Na</sub> and E<sub>Cl</sub> and the resting voltage: where V<sub>m</sub> sits before any input, and where each open channel pulls it.' },
    'driving_force.html': {
      all: 'the driving force V − E: which way each ion flows through its open channels, and how hard it is pushed; and the conductance g: how many of those channels are open, so how much current the push drives (I = g (V − E)), and G = g × area for a whole cell.' },
    'pump.html': {
      all: 'the concentration differences behind every equilibrium potential: what keeps E<sub>K</sub> and E<sub>Na</sub> from running down.' },
    'rc_membrane.html': {
      all: 'the capacitor rule, C dV/dt = net current in, and τ = R<sub>m</sub>C<sub>m</sub>: how fast any patch charges, so how long an input lasts.' },
    'passive_space.html': {
      dend: 'λ: how far a voltage change spreads before it leaks out.',
      axon: 'the current that spreads ahead through the cytoplasm of the axon, which the spike uses to move.' },
    'action_potential.html': {
      ais: 'the spike leaving the cell body: Na⁺ in, then K⁺ out, starting where the axon begins.',
      axon: 'conduction velocity: how diameter and myelin set the speed.' },
    'hodgkin_huxley.html': {
      ais: 'threshold: where Na⁺ current in overtakes K⁺ and leak current out.',
      axon: 'the gates m, h and n: why each patch’s spike is all-or-none and ends by itself.' },
    'firing.html': {
      soma: 'the f–I curve: how the summed current becomes a firing rate.',
      ais: 'the refractory period: the ceiling on how fast it can fire.' },
    'extracellular.html': {
      axon: 'the current crossing the membrane as a spike passes: what an extracellular electrode picks up.',
      ecs: 'a voltage of its own, small and quick: many fibres adding into the compound action potential.' },
    'synapse.html': {
      post: 'g<sub>syn</sub> and E<sub>syn</sub>: how big the input is, and whether it excites or inhibits.',
      pre: 'Ca²⁺ entry and release by chance: how a spike becomes transmitter.' },
    'vesicle_release.html': {
      pre: 'the quantum and m = N·p: how many vesicles a spike releases, and what sets it.' },
    'nmj.html': {
      pre: 'a hundred or more quanta of ACh for every spike.',
      muscle: 'the end-plate potential and the safety factor: so far above threshold that the muscle always fires.' },
    'electrical_synapses.html': {
      pre: 'presynaptic inhibition: a synapse onto the terminal that cuts its release.',
      circuit: 'gap junctions: two cells joined, fast and two-way, with a coupling coefficient to measure.' },
    'neuromodulation.html': {
      post: 'slow receptors: G proteins changing g hundreds of milliseconds later.',
      soma: 'M channels that acetylcholine closes: the same input, a different firing pattern.' },
    'summation.html': {
      dend: 'spatial summation: inputs from different places arrive smaller, and add.',
      soma: 'temporal summation: inputs close in time add before the charge leaks away.',
      ais: 'the trigger zone: why the sum is read here and not at the cell body.' },
    'active_dendrites.html': {
      dend: 'voltage-gated channels in the cable: when inputs add to more than their sum.' },
    'plasticity.html': {
      post: 'a g<sub>syn</sub> that changes with use: Ca²⁺ through NMDA receptors, then LTP or LTD.',
      dend: 'the EPSP on its way from the spine head to the cell body: how much of it arrives.' },
    'glia.html': {
      ecs: 'a steady extracellular fluid: extracellular K⁺ held low, which keeps E<sub>K</sub> and rest in place.',
      glia: 'astrocytes taking up K⁺ and glutamate, and the cells that make myelin.' },
    'myelin.html': {
      axon: 'the safety factor: whether one node’s current can still bring the next to threshold when the myelin between them thins.',
      glia: 'Schwann cells and oligodendrocytes, which wrap the internodes, build the nodes and set the sheath’s thickness.' },
    'sensory.html': {
      sens: 'another way in: a receptor potential, in place of synaptic input.',
      ais: 'the firing rate the receptor potential sets, and how it adapts.' },
    'bristle.html': {
      sens: 'a dendrite as a sensor: a lever and a spring on each channel turning a push into current.' },
    'circuits.html': {
      circuit: 'where the output goes: exciting or inhibiting the next cell, in a reflex and in lateral inhibition.' }
  };
  // a lesson's labels, most general first: Whole neuron, or its parts in the signal's order and then its other places
  const LABELS = Object.fromEntries(Object.entries(LESSONS).map(([f, gives]) =>
    [f, [WHOLE, ...STEPS, ...MORE].filter(s => s.k in gives)]));
  // what it lights on the map: a whole-neuron lesson lights all six parts
  const PARTS = Object.fromEntries(Object.entries(LABELS).map(([f, ls]) =>
    [f, ls.flatMap(s => s === WHOLE ? STEPS.map(x => x.k) : [s.k])]));
  // Where the lessons apply, most general first. The landing page puts these headings over its list:
  // a new one wherever the course's next lesson is in another group.
  const GROUPS = [
    ['Whole neuron', ['membrane_potential.html', 'driving_force.html', 'pump.html', 'rc_membrane.html']],
    ['Dendrite and axon as cables', ['passive_space.html']],
    ['Spike', ['action_potential.html', 'hodgkin_huxley.html', 'firing.html', 'extracellular.html']],
    ['Synapse', ['synapse.html', 'vesicle_release.html', 'nmj.html', 'electrical_synapses.html', 'neuromodulation.html']],
    ['Dendrite to AIS', ['summation.html', 'active_dendrites.html', 'plasticity.html']],
    ['Beyond the neuron', ['glia.html', 'myelin.html', 'sensory.html', 'bristle.html', 'circuits.html']]
  ];
  const GROUP = {};
  for (const [name, files] of GROUPS) for (const f of files) GROUP[f] = name;
  const HOME = 'index.html';

  window.NeuronMap = {
    steps: STEPS,
    more: MORE,
    parts: PARTS,                                   // lesson page -> what it lights on the map
    labels: f => LABELS[f] || [],                   // lesson page -> its labels: { k, name } and, for a step, n
    groupOf: f => GROUP[f] || '',
    // the lesson pages that cover part k
    lessonsOf: k => Object.keys(PARTS).filter(f => PARTS[f].includes(k))
  };

  const file = location.pathname.split('/').pop();
  const lit = PARTS[file];
  if (!lit) return;                       // the landing page and Choose lessons: the list only

  const full = s => s.full || s.name;
  const tip = s => `Open the neuron map at ${s.n ? s.n + ' ' : ''}${full(s)}`;

  const CSS = `
.mapstrip{ --ms-cell:#a9bab4; --ms-cell-hi:#7f9790; --ms-myelin:#ece6d3; --ms-myelin-line:#cfc6a8; --ms-other:#d3d9d6;
  --ms-on:#ffffff; --ms-soft:#d3e8ec;
  display:flex; flex-wrap:wrap; align-items:center; gap:8px 18px; margin-top:12px; width:fit-content; max-width:100%;
  background:var(--surface); border:1px solid var(--line); border-radius:10px; padding:8px 14px; }
@media (prefers-color-scheme: dark){
  :root:not([data-theme="light"]) .mapstrip{ --ms-cell:#4d5d58; --ms-cell-hi:#6c807a; --ms-myelin:#3a3527; --ms-myelin-line:#5a523a;
    --ms-other:#27302d; --ms-on:#0b1a1d; --ms-soft:#1d434b; }
}
:root[data-theme="dark"] .mapstrip{ --ms-cell:#4d5d58; --ms-cell-hi:#6c807a; --ms-myelin:#3a3527; --ms-myelin-line:#5a523a;
  --ms-other:#27302d; --ms-on:#0b1a1d; --ms-soft:#1d434b; }
.mapstrip .ms-col{ display:flex; flex-direction:column; gap:6px; min-width:0; }
.mapstrip .ms-title{ font-size:12px; font-weight:600; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); }
.mapstrip .ms-chips{ display:flex; flex-wrap:wrap; align-items:center; gap:5px; }
.mapstrip .ms-chips a{ font-size:13px; border:1px solid var(--line); background:var(--bg); color:var(--ink); padding:3px 9px;
  border-radius:8px; text-decoration:none; white-space:nowrap; }
.mapstrip .ms-chips a:hover{ border-color:var(--accent); }
.mapstrip .ms-chips a[aria-current]{ background:var(--accent); border-color:var(--accent); color:var(--ms-on); font-weight:500; }
.mapstrip .ms-n{ font-family:var(--font-mono); margin-right:5px; opacity:.75; }
.mapstrip .ms-arr{ color:var(--muted); font-size:12px; }
.mapstrip .ms-gives{ display:grid; grid-template-columns:auto minmax(0,1fr); gap:3px 10px; align-items:baseline; margin:0; max-width:78ch; font-size:13.5px; line-height:1.45; }
.mapstrip .ms-gives dt{ white-space:nowrap; font-weight:600; color:var(--accent); }
.mapstrip .ms-gives dd{ margin:0; }
.mapstrip .ms-title.ms-g{ margin-top:4px; }
.mapstrip a:focus-visible{ outline:2px solid var(--accent); outline-offset:2px; }
.mapstrip svg{ display:block; width:260px; max-width:100%; height:auto; flex:none; }
.mapstrip svg .st{ fill:none; stroke:var(--ms-cell); stroke-linecap:round; }
.mapstrip svg .fl{ fill:var(--ms-cell); }
.mapstrip svg .my{ fill:var(--ms-myelin); stroke:var(--ms-myelin-line); }
.mapstrip svg .o{ fill:none; stroke:var(--ms-other); stroke-linecap:round; }
.mapstrip svg a.on .o{ stroke:var(--accent); }
.mapstrip svg .bgx{ fill:var(--ms-soft); pointer-events:none; }
.mapstrip svg .str{ fill:none; stroke:var(--surface); stroke-width:1; }
.mapstrip svg .hit{ fill:none; stroke:transparent; stroke-width:12; stroke-linecap:round; }
.mapstrip svg circle.hit{ fill:transparent; stroke:none; }
.mapstrip svg a{ cursor:pointer; }
.mapstrip svg a:hover .st{ stroke:var(--ms-cell-hi); }
.mapstrip svg a:hover .fl{ fill:var(--ms-cell-hi); }
.mapstrip svg a.on .st{ stroke:var(--accent); }
.mapstrip svg a.on .fl{ fill:var(--accent); }
.mapstrip svg a.on .my{ fill:var(--ms-soft); stroke:var(--accent); }
.mapstrip svg a:not(.on){ opacity:.55; }
.ms-tags{ --ms-on:#ffffff; --ms-soft:#d3e8ec;
  display:inline-flex; flex-wrap:wrap; align-items:center; gap:5px; vertical-align:middle; margin-left:10px;
  font-size:12.5px; font-weight:400; letter-spacing:0; line-height:1.5; }
@media (prefers-color-scheme: dark){
  :root:not([data-theme="light"]) .ms-tags{ --ms-on:#0b1a1d; --ms-soft:#1d434b; }
}
:root[data-theme="dark"] .ms-tags{ --ms-on:#0b1a1d; --ms-soft:#1d434b; }
.ms-tags:empty, .ms-where:empty{ display:none; }
.ms-tags a{ border:1px solid var(--accent); background:var(--ms-soft); color:var(--ink); padding:1px 8px; border-radius:8px;
  text-decoration:none; white-space:nowrap; }
.ms-tags a:hover{ background:var(--accent); color:var(--ms-on); }
.ms-tags a:focus-visible{ outline:2px solid var(--accent); outline-offset:2px; }
.ms-tags .ms-n{ font-family:var(--font-mono); margin-right:5px; opacity:.75; }
.ms-tags .ms-arr{ color:var(--muted); }
.ms-where{ display:flex; flex-wrap:wrap; align-items:center; gap:6px 10px; margin:0 0 10px; }
.ms-where .ms-title, .ms-foot .ms-title{ font-size:12px; font-weight:600; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); }
.ms-where .ms-tags{ margin-left:0; }
.ms-foot{ display:flex; flex-direction:column; gap:8px; background:var(--surface); border:1px solid var(--line); border-radius:10px;
  padding:10px 14px; }
.ms-foot .ms-row{ display:flex; flex-wrap:wrap; align-items:center; gap:6px 16px; font-size:14px; }
.ms-foot .ms-part, .ms-foot .ms-in{ display:inline-flex; flex-wrap:wrap; align-items:center; gap:5px 7px; }
.ms-foot .ms-tags{ margin-left:0; }
.ms-foot .ms-dim{ color:var(--muted); }
.ms-foot .ms-in a{ font-size:13px; border:1px solid var(--line); background:var(--bg); color:var(--ink); padding:2px 9px; border-radius:8px;
  text-decoration:none; white-space:nowrap; }
.ms-foot .ms-in a:hover{ border-color:var(--accent); }
.ms-foot .ms-in a:focus-visible{ outline:2px solid var(--accent); outline-offset:2px; }
.ms-foot .ms-in .ms-n{ font-family:var(--font-mono); color:var(--accent); margin-right:6px; }`;
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  // A small neuron, the lesson's parts lit. Each part links to the map at that part.
  function mini() {
    const part = (k, inner, on = lit.includes(k)) =>
      `<a class="${on ? 'on' : ''}" href="${HOME}#${k}"><title>${tip(PLACE[k])}</title>${inner}</a>`;
    const more = (k, inner) => lit.includes(k) ? part(k, inner) : '';   // a place beyond the six: drawn only on a lesson that applies to it
    const other = `<path class="o" stroke-width="4" d="M316 4 C 310 26 310 58 316 80"/>`;   // the next cell
    return `<svg viewBox="0 0 320 84" role="group" aria-label="The neuron, with this lesson's parts highlighted">
      ${more('ecs', `<rect class="bgx" x="1" y="1" width="318" height="82" rx="6"/>`)}
      ${lit.includes('circuit') ? part('circuit', other) : other}
      ${part('dend', `
        <path class="hit" d="M107 35 C 94 27 80 22 60 17 C 46 13 32 9 16 6 M60 17 C 48 22 38 28 28 35 M107 49 C 94 57 80 62 60 67 C 46 71 32 75 16 78 M60 67 C 50 62 40 57 30 53 M114 30 C 112 20 108 12 102 5 M122 54 C 123 64 121 72 115 80"/>
        <path class="st" stroke-width="3.6" d="M107 35 C 94 27 80 22 60 17"/>
        <path class="st" stroke-width="2.2" d="M60 17 C 46 13 32 9 16 6"/>
        <path class="st" stroke-width="2.2" d="M60 17 C 48 22 38 28 28 35"/>
        <path class="st" stroke-width="3.6" d="M107 49 C 94 57 80 62 60 67"/>
        <path class="st" stroke-width="2.2" d="M60 67 C 46 71 32 75 16 78"/>
        <path class="st" stroke-width="2.2" d="M60 67 C 50 62 40 57 30 53"/>
        <path class="st" stroke-width="2.8" d="M114 30 C 112 20 108 12 102 5"/>
        <path class="st" stroke-width="2.8" d="M122 54 C 123 64 121 72 115 80"/>`)}
      ${more('sens', `
        <circle class="hit" cx="12" cy="78" r="9"/>
        <ellipse class="st" stroke-width="1.6" cx="12" cy="78" rx="10" ry="5"/>`)}
      ${part('post', `
        <circle class="hit" cx="88" cy="13" r="8"/><circle class="hit" cx="70" cy="10" r="7"/><circle class="hit" cx="83" cy="72" r="7"/>
        <path class="st" stroke-width="1.8" d="M86 25 L88 15"/><circle class="fl" cx="88.5" cy="12" r="3.6"/>
        <path class="st" stroke-width="1.6" d="M71 20 L70 12"/><circle class="fl" cx="69.8" cy="9.6" r="2.8"/>
        <path class="st" stroke-width="1.6" d="M81 61 L83 70"/><circle class="fl" cx="83.5" cy="72.6" r="2.8"/>`)}
      ${part('soma', `
        <circle class="fl" cx="118" cy="42" r="13"/>
        <path class="fl" d="M128 35 C 133 39.5 136 40.2 139 40.2 L139 43.8 C 136 43.8 133 44.5 128 49 Z"/>`)}
      ${part('ais', `
        <path class="hit" d="M139 42 L158 42"/>
        <path class="st" stroke-width="3.6" d="M138 42 L158 42"/>`)}
      ${part('axon', `
        <path class="hit" d="M158 42 L264 42"/>
        <path class="st" stroke-width="2.4" d="M158 42 L264 42"/>`)}
      ${part('axon', `
        <rect class="my" x="163" y="37" width="28" height="10" rx="5"/>
        <rect class="my" x="196" y="37" width="28" height="10" rx="5"/>
        <rect class="my" x="229" y="37" width="28" height="10" rx="5"/>`, lit.includes('axon') || lit.includes('glia'))}
      ${more('glia', `
        <circle class="hit" cx="177" cy="18" r="12"/>
        <path class="st" stroke-width="1.6" d="M177 16 L168 10 M177 16 L167 21 M177 16 L187 11 M177 16 C 180 24 180 30 179 35"/>
        <circle class="fl" cx="177" cy="16" r="3.4"/>`)}
      ${part('pre', `
        <path class="hit" d="M264 42 C 274 40 280 30 290 23 M264 42 L296 42 M264 42 C 274 44 280 54 290 61"/>
        <path class="st" stroke-width="2.2" d="M264 42 C 274 40 280 30 290 23"/>
        <path class="st" stroke-width="2.2" d="M264 42 L296 42"/>
        <path class="st" stroke-width="2.2" d="M264 42 C 274 44 280 54 290 61"/>
        <circle class="fl" cx="293" cy="21" r="4.6"/><circle class="fl" cx="300" cy="42" r="4.6"/><circle class="fl" cx="293" cy="63" r="4.6"/>`)}
      ${more('muscle', `
        <rect class="fl" x="272" y="70" width="34" height="11" rx="3"/>
        <path class="str" d="M279 71V80M286 71V80M293 71V80M300 71V80"/>`)}
    </svg>`;
  }

  // The six steps as chips, the lesson's own lit, then its places beyond them.
  const chips = () => `<div class="ms-chips">` + STEPS.map((s, i) =>
    (i ? `<span class="ms-arr" aria-hidden="true">→</span>` : '') +
    `<a href="${HOME}#${s.k}" title="${tip(s)}"${lit.includes(s.k) ? ' aria-current="true"' : ''}><span class="ms-n">${s.n}</span>${s.name}</a>`
  ).join('') + MORE.filter(s => lit.includes(s.k)).map(s =>
    `<span class="ms-arr" aria-hidden="true">·</span><a href="${HOME}#${s.k}" title="${tip(s)}" aria-current="true">${s.name}</a>`
  ).join('') + `</div>`;

  function build() {
    const header = document.querySelector('header');
    if (!header || header.querySelector('.mapstrip')) return;
    const nav = document.createElement('nav');
    nav.className = 'mapstrip';
    nav.setAttribute('aria-label', 'This lesson in the neuron');
    // what the lesson gives each of its parts, in the map's order
    const gives = LABELS[file].map(s =>
      `<dt>${s.n ? `<span class="ms-n">${s.n}</span>` : ''}${s.name}</dt><dd>${LESSONS[file][s.k]}</dd>`).join('');
    nav.innerHTML = `${mini()}<div class="ms-col"><span class="ms-title">This lesson in the neuron</span>${chips()}` +
      `<span class="ms-title ms-g">This lesson gives</span><dl class="ms-gives">${gives}</dl></div>`;
    header.insertBefore(nav, header.querySelector(':scope > .intro'));   // under the opening text, above the goals
  }
  if (document.querySelector('header')) build();
  else document.addEventListener('DOMContentLoaded', build);

  // Section tags: the parts a marked section covers, in the order the page names them.
  function tags() {
    for (const el of document.querySelectorAll('.ms-tags[data-steps], .ms-where[data-steps]')) {
      const steps = el.dataset.steps.split(/\s+/).map(k => PLACE[k]).filter(Boolean);
      const row = steps.map((s, i) => (i ? `<span class="ms-arr" aria-hidden="true">→</span>` : '') +
        `<a href="${HOME}#${s.k}" title="${tip(s)}">${s.n ? `<span class="ms-n">${s.n}</span>` : ''}${s.name}</a>`).join('');
      el.innerHTML = el.classList.contains('ms-where')
        ? `<span class="ms-title">In the neuron</span><span class="ms-tags">${row}</span>` : row;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tags);
  else tags();

  // Follow the signal, at the foot of the page: the part before the lesson's parts and the part
  // after them, each with the course's other lessons that cover it. The parts form a ring: after
  // the pre-synapse comes the next cell's post-synapse.
  const LOW = { post: 'post-synapse', dend: 'dendrite', soma: 'cell body', ais: 'axon initial segment', axon: 'axon', pre: 'pre-synapse' };
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  function foot() {
    const wrap = document.querySelector('.wrap') || document.body;
    const N = STEPS.length, on = STEPS.map(s => lit.includes(s.k));
    if (wrap.querySelector('.ms-foot') || on.every(Boolean)) return;
    const course = (window.COURSE || []).filter(c => c.on);          // without course.js: the parts only
    const num = Object.fromEntries(course.map((c, i) => [c.file, i + 1]));
    const lessons = k => {
      if (!course.length) return '';
      const cs = course.filter(c => c.file !== file && (PARTS[c.file] || []).includes(k));
      if (!cs.length) return `<span class="ms-in"><span class="ms-dim">no lesson in the course yet</span></span>`;
      return `<span class="ms-in"><span class="ms-dim">covered in</span>` + cs.map(c =>
        `<a href="${c.file}" title="${esc(c.title)}"><span class="ms-n">${String(num[c.file]).padStart(2, '0')}</span>${esc(c.tab || c.title)}</a>`).join('') + `</span>`;
    };
    const row = (words, s, cell) => `<div class="ms-row"><span class="ms-part"><span>${words}</span>` +
      `<span class="ms-tags"><a href="${HOME}#${s.k}" title="${tip(s)}"><span class="ms-n">${s.n}</span>${s.name}</a></span>` +
      (cell ? `<span class="ms-dim">${cell}</span>` : '') + `</span>${lessons(s.k)}</div>`;
    let rows = '';
    for (let i = 0; i < N; i++) {
      if (!on[i] || on[(i + N - 1) % N]) continue;             // part i begins a run of the lesson's parts
      let j = i;
      while (on[(j + 1) % N]) j = (j + 1) % N;                 // part j ends it
      const b = (i + N - 1) % N, a = (j + 1) % N;
      rows += row(`The signal reaches the ${LOW[STEPS[i].k]} from`, STEPS[b], b === N - 1 ? 'of the cell before' : '') +
              row(`From the ${LOW[STEPS[j].k]} it goes to`, STEPS[a], a === 0 ? 'of the next cell' : '');
    }
    if (!rows) return;                                          // none of the lesson's own places is on the signal's path
    const nav = document.createElement('nav');
    nav.className = 'ms-foot';
    nav.setAttribute('aria-label', 'Follow the signal');
    nav.innerHTML = `<span class="ms-title">Follow the signal</span>${rows}`;
    wrap.insertBefore(nav, wrap.querySelector(':scope > footer'));   // above a page's own closing note
  }
  function footWhenReady() {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', foot);
    else foot();
  }
  if (window.COURSE) footWhenReady();
  else {                                                           // the course's lessons, for their names and numbers
    const c = document.createElement('script');
    c.src = 'course.js';
    c.onload = c.onerror = footWhenReady;
    document.head.appendChild(c);
  }
})();
