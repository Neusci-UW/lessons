/* Flashcards for sensory.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "sensory",
  title: "Sensory receptors",
  cards: [
    { id: "transduce", q: "How does pressing the skin make a nerve ending depolarize?",
      a: "Stretch pulls mechanically gated channels open, like a trapdoor on a rope; positive ions, mostly Na<sup>+</sup>, flow in." },
    { id: "rp", q: "What is a receptor potential?",
      a: "The graded depolarization of the ending: the harder the press, the more channels open and the bigger it gets." },
    { id: "node", q: "Where does the sensory neuron fire its spikes?",
      a: "At the first node of Ranvier on its axon, where Na<sup>+</sup> channels are packed; the ending itself doesn’t fire." },
    { id: "rate", q: "How does a bigger receptor potential become a higher firing rate?",
      a: "Like a tipping bucket under a wider tap: the node refills to threshold faster after each spike, so spikes come closer together." },
    { id: "compress", q: "Why does doubling a firm press add less response than doubling a light touch?",
      a: "Most channels are already open and the ending is already near the channels’ reversal potential, so the response is compressed, roughly logarithmic." },
    { id: "logcalc", q: "A receptor’s rate grows by 20 spikes/s for every tenfold increase in pressure. How much does it grow from 1 to 100 units?",
      a: "Two tenfold steps: 2 × 20 = 40 spikes/s more." },
    { id: "sara", q: "What do slowly and rapidly adapting receptors report?",
      a: "Slowly adapting: how strong a stimulus is, for as long as it lasts. Rapidly adapting: changes, such as movement and vibration." },
    { id: "clothes", q: "Why do you stop feeling your clothes soon after putting them on?",
      a: "Many touch receptors adapt: they fire when the stimulus starts and fall quiet while it stays the same." },
    { id: "pacinian", q: "How does a Pacinian corpuscle adapt so fast?",
      a: "Mechanically: its onion-like layers pass on quick changes and soak up steady pressure." },
    { id: "plan", q: "What plan do all the senses share?",
      a: "A stimulus opens or closes channels, making a graded receptor potential, and spikes carry the message to the brain. Only what opens the channels differs." }
  ]
};
