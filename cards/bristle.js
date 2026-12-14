/* Flashcards for bristle.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "bristle",
  title: "The touch bristle",
  cards: [
    { id: "seesaw", q: "How is a bristle like a seesaw?",
      a: "It has a long arm and a short arm: a big push on the long arm becomes a tiny, forceful movement at the short arm, where the dendrite sits." },
    { id: "levercalc", q: "The long arm is 200 µm and the short arm 2 µm. The tip moves 10 µm. How far does the short end move?",
      a: "Movement scales with arm length: 10 µm × 2 / 200 = 0.1 µm = 100 nm. The force is multiplied 100-fold." },
    { id: "spring", q: "What is a gating spring?",
      a: "A tiny spring tying each channel to the cell’s skeleton, like a trapdoor on a bungee cord: stretch it and the channel is tugged open." },
    { id: "scurve", q: "Why does the response level off for big movements?",
      a: "A little movement opens a few channels, more opens most, and then there are none left to open: an S-shaped curve." },
    { id: "lymph", q: "Why is the K<sup>+</sup>-rich lymph around the dendrite important?",
      a: "It acts as an extra battery, giving K<sup>+</sup> an unusually big push into the cell through the open channels." },
    { id: "ohm", q: "What sets the current through the bristle neuron’s channels?",
      a: "Ohm’s law, open channels × push: the bristle sets how many channels are open; the lymph sets a large push." },
    { id: "adapt", q: "What happens if you hold the bristle bent?",
      a: "The channels slowly close again: the neuron adapts, reporting the push loudly at first and quietly while it lasts." },
    { id: "ear", q: "How are your ear’s hair cells like the fly bristle?",
      a: "Same plan: a lever, springs on channels, and a K<sup>+</sup>-rich fluid as the battery, smaller and faster." }
  ]
};
