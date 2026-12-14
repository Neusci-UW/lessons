/* Flashcards for glia.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "glia",
  title: "Glia",
  cards: [
    { id: "puddle", q: "Why does K<sup>+</sup> pile up between neurons during firing?",
      a: "Each spike lets K<sup>+</sup> out, and the space between brain cells is only a thin film of fluid, so it adds up fast, like rain in a puddle." },
    { id: "kek", q: "What does extra extracellular K<sup>+</sup> do to neurons?",
      a: "It makes E<sub>K</sub> less negative, so neurons depolarize and drift closer to threshold." },
    { id: "buffer", q: "How do astrocytes clear extra K<sup>+</sup>?",
      a: "They let K<sup>+</sup> in and are joined into a network; K<sup>+</sup> flows in where it’s high and out where it’s normal, or into the blood, like a sponge soaking up a spill." },
    { id: "glut", q: "How is glutamate cleared from a synapse?",
      a: "It isn’t broken down in the cleft; pumps on the surrounding astrocyte take it up within milliseconds." },
    { id: "private", q: "Why does fast glutamate clearance matter?",
      a: "It keeps each synapse’s message short and private, so glutamate doesn’t spill over to neighbouring synapses." },
    { id: "nmda", q: "Block the glutamate pumps. Which receptors notice the lingering glutamate first?",
      a: "NMDA receptors: they respond to far lower glutamate levels than AMPA receptors." },
    { id: "kinds", q: "What are the main kinds of glia and their jobs?",
      a: "Astrocytes clean up and link neurons to blood; oligodendrocytes (brain and spinal cord) and Schwann cells (nerves) make myelin; microglia defend and prune." },
    { id: "ekcalc", q: "Extracellular K<sup>+</sup> rises from 3 to 9 mM (intracellular 140 mM). Roughly how much does E<sub>K</sub> change?",
      a: "Tripling the extracellular K<sup>+</sup> changes E<sub>K</sub> by 61.5 × log<sub>10</sub>(3) ≈ 29 mV, from about −103 to about −74 mV." }
  ]
};
