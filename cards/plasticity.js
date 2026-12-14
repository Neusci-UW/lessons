/* Flashcards for plasticity.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "plasticity",
  title: "Spines and plasticity",
  cards: [
    { id: "balloon", q: "How is a spine like a balloon on a drinking straw?",
      a: "The synaptic current enters the tiny head and has to squeeze through the thin neck to reach the dendrite, so the voltage jumps highest in the head." },
    { id: "neckcalc", q: "50 pA of synaptic current crosses a spine neck of 500 MΩ. How much higher than the dendrite is the head’s voltage?",
      a: "V = I R = 50 pA × 500 MΩ = 25 mV.<br><br>In words: a narrow neck lets the head’s voltage jump far above the dendrite’s." },
    { id: "filter", q: "Why is the EPSP smaller and slower at the soma than at the spine?",
      a: "On the way it has to charge bigger and bigger capacitors (the dendrite, then the soma) through resistors, so it is spread out and shrunk." },
    { id: "nmda", q: "Why is an NMDA receptor called a coincidence detector?",
      a: "It needs two keys at once: glutamate to open it, and depolarization to pop the Mg<sup>2+</sup> cork out of its pore. Ca<sup>2+</sup> flows only when both cells are active together." },
    { id: "mg", q: "What does Mg<sup>2+</sup> do to the NMDA receptor at rest?",
      a: "It sits in the pore and blocks it. Depolarization pushes it out, so the channel only passes current when the cell is depolarized." },
    { id: "ltpltd", q: "The same ion, Ca<sup>2+</sup>, causes both LTP and LTD. What decides which?",
      a: "How much and how fast: a big, fast rush switches on CaMKII, which adds AMPA receptors (LTP); a slow trickle switches on calcineurin, which removes them (LTD)." },
    { id: "protocols", q: "Which stimulation gives LTP, and which gives LTD?",
      a: "A tetanus (a brief burst at about 100 Hz) or pairing input with depolarization gives LTP. Long, low-frequency stimulation (about 1 Hz) gives LTD." },
    { id: "readout", q: "How do you measure whether a synapse got stronger?",
      a: "Give a small test pulse before and after the induction and compare the EPSPs: bigger after means LTP, smaller means LTD." },
    { id: "ampa", q: "What physically changes in a spine during LTP?",
      a: "More AMPA receptors are inserted, so each quantum of glutamate makes a bigger current, and the spine head often grows." }
  ]
};
