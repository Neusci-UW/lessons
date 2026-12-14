/* Flashcards for neuromodulation.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "neuromodulation",
  title: "Slow signals: neuromodulation",
  cards: [
    { id: "twokinds", q: "How do ionotropic and metabotropic receptors differ?",
      a: "An ionotropic receptor is a channel that opens when transmitter binds: fast and brief. A metabotropic receptor has no pore; it switches on G proteins that then act: slower, longer, and amplified." },
    { id: "doorbell", q: "Give a picture for ionotropic vs metabotropic.",
      a: "Ionotropic is a doorbell wired straight to the door. Metabotropic is a manager who sends out messengers to get things done." },
    { id: "gabab", q: "How does a GABA<sub>B</sub> receptor make a slow IPSP?",
      a: "It switches on G proteins whose βγ parts open GIRK K<sup>+</sup> channels; K<sup>+</sup> leaving pulls V toward E<sub>K</sub>." },
    { id: "late", q: "Why does the GABA<sub>B</sub> IPSP start late and last long?",
      a: "Each step of the G-protein chain takes time, and the effect lasts as long as the G proteins stay on." },
    { id: "burst", q: "Why does a GABA<sub>B</sub> IPSP need a burst of spikes, not one?",
      a: "A GIRK channel needs four βγ subunits to open, so it takes a lot of GABA to switch on enough G proteins." },
    { id: "volume", q: "How does a neuromodulator differ from a fast transmitter in what it changes?",
      a: "It often barely moves the resting voltage; it changes how the cell answers its other inputs, like turning a volume knob rather than playing a note." },
    { id: "achm", q: "How does acetylcholine keep a cell firing?",
      a: "It closes M-type K<sup>+</sup> channels, which would otherwise build up during firing and slow the cell down." },
    { id: "amplify", q: "How can a few molecules of a modulator have a big effect?",
      a: "Each step multiplies the signal, like a phone tree: one receptor switches on many G proteins, one enzyme makes many messengers, one kinase changes many proteins." },
    { id: "ampcalc", q: "One receptor switches on 10 G proteins, each enzyme they activate makes 100 cAMP. How many cAMP from one receptor?",
      a: "10 × 100 = 1000 cAMP molecules." },
    { id: "drugs", q: "What share of prescription drugs act on G-protein-coupled receptors, and how?",
      a: "About a third. Agonists switch receptors on; antagonists block them." }
  ]
};
