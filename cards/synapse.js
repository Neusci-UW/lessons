/* Flashcards for synapse.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "synapse",
  title: "The chemical synapse",
  cards: [
    { id: "release", q: "What happens when a spike reaches the end of the axon?",
      a: "Ca<sup>2+</sup> channels open, Ca<sup>2+</sup> rushes in, and vesicles of transmitter fuse with the membrane and empty into the gap." },
    { id: "chance", q: "Why does each spike release a different number of vesicles?",
      a: "Each vesicle is released by chance, like dice rolled at every spike: the average is set, but each roll differs." },
    { id: "lockkey", q: "How is a transmitter receptor like a lock and key?",
      a: "The receptor is a channel with a lock; transmitter is the key. When it binds, the channel opens and lets particular ions through." },
    { id: "reversal", q: "An open receptor channel pulls the downstream cell’s voltage toward what?",
      a: "Its own reversal potential: the voltage where its current is zero. Like any channel, it pulls V toward its own target." },
    { id: "ampa", q: "Why is the AMPA receptor’s reversal potential about 0 mV?",
      a: "It lets both Na<sup>+</sup> and K<sup>+</sup> through, so its target lies between E<sub>Na</sub> and E<sub>K</sub>." },
    { id: "excinh", q: "What decides whether a synapse excites or inhibits?",
      a: "Where its reversal potential sits compared with threshold: above threshold it pushes the cell toward firing; below threshold it holds it back." },
    { id: "shunt", q: "A GABA<sub>A</sub> synapse reverses at −65 mV, a little above rest at −70 mV. Why is it still inhibitory?",
      a: "Its target is below threshold, so it pulls V away from threshold whenever the cell is pushed up, and its open channels leak away excitatory current." },
    { id: "ampacalc", q: "An AMPA conductance of 1 nS opens with V = −70 mV and E = 0 mV. What current flows?",
      a: "I = g (V − E) = 1 nS × (−70 mV) = −70 pA: inward, depolarizing.<br><br>In words: a big push toward 0 mV through a few open channels." },
    { id: "clearing", q: "Why must transmitter be cleared from the gap, and how?",
      a: "So the synapse is ready for the next message. It drifts away, is pumped back into cells, or is broken down. Many drugs slow this clean-up." },
    { id: "drugs", q: "Name a drug that works by slowing transmitter clean-up.",
      a: "SSRI antidepressants block serotonin reuptake; neostigmine and nerve agents block acetylcholinesterase, so acetylcholine lingers." }
  ]
};
