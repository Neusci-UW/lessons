/* Flashcards for electrical_synapses.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "electrical_synapses",
  title: "Electrical synapses and presynaptic inhibition",
  cards: [
    { id: "joined", q: "How is a gap junction like two buckets joined by a pipe?",
      a: "It joins the cytoplasm of two cells; current flows from the cell at the higher voltage to the lower, in either direction." },
    { id: "fast", q: "Why are electrical synapses fast?",
      a: "No transmitter to release and diffuse: current flows straight through the junction’s channels." },
    { id: "coupling", q: "What is the coupling coefficient?",
      a: "How much of a voltage change in one cell appears in the other: ΔV<sub>2</sub> / ΔV<sub>1</sub>." },
    { id: "couplecalc", q: "A 10 mV step in cell 1 gives 2 mV in cell 2. What is the coupling coefficient?",
      a: "2 / 10 = 0.2.<br><br>In words: a fifth of the change gets through the junction." },
    { id: "spikelet", q: "Why does a spike arrive in the coupled cell as a small, rounded bump?",
      a: "Cell 2’s capacitor has to fill through the junction. A brief spike is over before it can, while slow changes cross well." },
    { id: "sync", q: "What do electrical synapses do to the timing of coupled cells?",
      a: "They tug on each other’s timing until the cells fire together, like people walking side by side falling into step." },
    { id: "presyn", q: "How does presynaptic inhibition cut release?",
      a: "A synapse onto the terminal opens Cl<sup>−</sup> channels that leak away the spike’s current and inactivate some Na<sup>+</sup> channels, so the terminal spike is smaller and less Ca<sup>2+</sup> enters." },
    { id: "ca4calc", q: "Presynaptic inhibition cuts Ca<sup>2+</sup> entry by 20%. Roughly how much does release fall?",
      a: "Release ∝ [Ca<sup>2+</sup>]<sup>4</sup>: 0.8<sup>4</sup> ≈ 0.41, so release falls by about 60%." },
    { id: "auto", q: "What do autoreceptors do?",
      a: "They sense the terminal’s own transmitter and, through a G protein, close some Ca<sup>2+</sup> channels: a thermostat that turns release down when it’s high." }
  ]
};
