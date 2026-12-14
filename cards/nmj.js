/* Flashcards for nmj.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "nmj",
  title: "The neuromuscular junction",
  cards: [
    { id: "bigsynapse", q: "How is the neuromuscular junction different from a synapse in the brain?",
      a: "It’s built extra big: one impulse releases dozens of quanta, far more than needed, so the muscle fibre fires every time." },
    { id: "chain", q: "List the steps from nerve impulse to muscle spike.",
      a: "Ca<sup>2+</sup> enters the terminal, vesicles release ACh, ACh opens receptor channels, Na<sup>+</sup> rushes in, the end-plate depolarizes past threshold, and the muscle fibre fires." },
    { id: "mepp", q: "What is a miniature end-plate potential?",
      a: "The blip of about a millivolt from one vesicle fusing by itself at rest: one quantum." },
    { id: "quanta", q: "What is the full end-plate potential made of?",
      a: "Many quanta released at once, like a whole number of coins: the EPP is a multiple of the mEPP." },
    { id: "qcalc", q: "The EPP is 40 mV and one mEPP is 0.5 mV. Roughly how many quanta were released?",
      a: "40 / 0.5 = 80 quanta (ignoring the slight shrinking of large EPPs)." },
    { id: "safety", q: "What is the safety factor?",
      a: "How many times more quanta are released than needed to reach threshold, about 3, like a bridge built for three times its load. Below 1 the fibre fails." },
    { id: "train", q: "What happens to release during a train of impulses?",
      a: "Ready vesicles get used up, so later impulses release fewer (depression), while leftover Ca<sup>2+</sup> boosts the next one (facilitation)." },
    { id: "mg", q: "What goes wrong in myasthenia gravis?",
      a: "Antibodies destroy ACh receptors, so each quantum does less. The safety factor shrinks, and muscles tire with use." },
    { id: "le", q: "What goes wrong in Lambert–Eaton syndrome?",
      a: "Antibodies block the terminal’s Ca<sup>2+</sup> channels, so fewer quanta are released. Fast stimulation or a hard squeeze builds up Ca<sup>2+</sup> and helps." },
    { id: "clinic", q: "How do myasthenia gravis and Lambert–Eaton look on a 3 Hz nerve test, and with fast stimulation?",
      a: "Myasthenia: the muscle response shrinks during a slow 3 Hz train (decrement). Lambert–Eaton: it starts small and grows with fast stimulation or after exercise (increment)." },
    { id: "drugs", q: "What do curare and neostigmine do at the junction?",
      a: "Curare blocks ACh receptors (weakness). Neostigmine blocks the enzyme that breaks down ACh, so ACh lingers and helps in myasthenia." }
  ]
};
