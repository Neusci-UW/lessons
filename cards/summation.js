/* Flashcards for summation.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "summation",
  title: "Summation and the spike trigger zone",
  cards: [
    { id: "leaky", q: "Why does a membrane with many open channels respond less to each input?",
      a: "It’s a leaky bucket: the charge an input pours in drains away quickly through all the open channels, so the voltage rises less." },
    { id: "temporal", q: "What is temporal summation?",
      a: "Inputs arriving in quick succession stack up, because each arrives before the last has drained away." },
    { id: "spatial", q: "What is spatial summation?",
      a: "Inputs at different synapses add up, because they all charge the same membrane." },
    { id: "tausum", q: "How does the membrane time constant affect temporal summation?",
      a: "A longer τ means each input drains away more slowly, so inputs further apart in time can still stack up." },
    { id: "inhibition", q: "How does an inhibitory input change summation?",
      a: "It pulls V away from threshold and opens extra leaks, so excitatory inputs have to work harder to stack up to threshold." },
    { id: "ais", q: "Why does the spike start at the axon initial segment?",
      a: "The dendrites and cell body can’t fire themselves. Their summed input spreads to the initial segment, which is packed with Na<sup>+</sup> channels, so it crosses threshold first." },
    { id: "stackcalc", q: "Each EPSP is 4 mV, rest is −70 mV and threshold is −55 mV. About how many must stack up, with no leak between them, to reach threshold?",
      a: "15 mV / 4 mV ≈ 3.75, so about 4 EPSPs.<br><br>In reality some leaks away between them, so it takes more." },
    { id: "distance", q: "Why does an input far out on a dendrite count for less at the cell body?",
      a: "It leaks away along the dendrite, like water from a leaky hose, and arrives smaller and later." }
  ]
};
