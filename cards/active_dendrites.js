/* Flashcards for active_dendrites.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "active_dendrites",
  title: "Active dendrites",
  cards: [
    { id: "active", q: "What makes a dendrite “active”?",
      a: "Voltage-gated channels in its membrane, so it doesn’t just leak passively like a hose; it can add current of its own." },
    { id: "bap", q: "What is a back-propagating spike?",
      a: "A spike that starts at the axon initial segment and spreads back into the dendrites, boosted by their Na<sup>+</sup> channels." },
    { id: "bapshrink", q: "Why does a back-propagating spike still shrink with distance?",
      a: "Dendrites have fewer Na<sup>+</sup> channels than axons, so the spike is boosted, not rebuilt, like people along a corridor repeating a shout more quietly." },
    { id: "bapwhy", q: "Why does it matter that the spike travels back into the dendrites?",
      a: "It tells the synapses that the cell has fired, which helps them decide whether to strengthen (plasticity)." },
    { id: "nmdaspike", q: "What is an NMDA spike?",
      a: "A local, slow runaway depolarization on one thin branch: clustered inputs depolarize it, which unblocks NMDA receptors, which let in more current." },
    { id: "cluster", q: "Why do ten inputs on one branch do more than ten spread over many branches?",
      a: "Clustered, they depolarize one branch enough to pop the Mg<sup>2+</sup> corks and start an NMDA spike; spread out, none does." },
    { id: "hcn", q: "What’s unusual about HCN channels?",
      a: "They open when the voltage goes down and close, slowly, when it goes up: backwards from most voltage-gated channels." },
    { id: "hcnbrief", q: "How do HCN channels keep distant EPSPs brief?",
      a: "An EPSP slowly closes some of them; losing their inward current pulls V back down, like a shock absorber cutting the EPSP short." },
    { id: "ihcalc", q: "HCN channels reverse at about −30 mV. At rest (−70 mV), which way does their current flow?",
      a: "V − E = −70 − (−30) = −40 mV: inward, so the open ones depolarize the cell slightly." }
  ]
};
