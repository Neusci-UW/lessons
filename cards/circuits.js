/* Flashcards for circuits.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "circuits",
  title: "Simple circuits",
  cards: [
    { id: "knee", q: "What happens, step by step, in the knee-jerk reflex?",
      a: "The tap stretches the thigh muscle, stretch sensors fire, their fibres excite the same muscle’s motor neurons in the spinal cord, and the muscle contracts." },
    { id: "mono", q: "Why is the stretch reflex called monosynaptic?",
      a: "There’s only one synapse between the sensory fibre and the motor neuron." },
    { id: "recip", q: "What is reciprocal inhibition?",
      a: "The same sensory fibres excite an inhibitory interneuron that silences the opposing muscle’s motor neurons, so it relaxes while the stretched muscle contracts." },
    { id: "glycine", q: "Which transmitter does the Ia inhibitory interneuron use?",
      a: "Glycine, which opens Cl<sup>−</sup> channels on the motor neurons." },
    { id: "clinic", q: "What does a missing reflex tell a doctor, and an exaggerated one?",
      a: "Missing: the loop is broken somewhere (nerve, root, cord, junction or muscle). Exaggerated: the brain’s restraining control from above has been lost." },
    { id: "latcalc", q: "A reflex loop is 1.2 m long and conducts at 60 m/s each way. Ignoring the synapse, how long does the round trip take?",
      a: "There and back is 2.4 m; 2.4 / 60 = 0.04 s = 40 ms." },
    { id: "lateral", q: "What is lateral inhibition?",
      a: "Each cell in a row turns down its neighbours, which exaggerates edges." },
    { id: "mach", q: "Why does a step in brightness seem to have a bright band and a dark band at the edge?",
      a: "Cells just on the bright side have dim neighbours, so they’re inhibited less and fire more; cells just on the dark side have bright neighbours and fire less." }
  ]
};
