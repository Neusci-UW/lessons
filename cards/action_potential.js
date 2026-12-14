/* Flashcards for action_potential.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "action_potential",
  title: "The action potential travels",
  cards: [
    { id: "nothingnew", q: "What’s new in an axon compared with lessons 1–4?",
      a: "Only that the Na<sup>+</sup> and K<sup>+</sup> channels open and close by themselves with the voltage. The batteries, resistors, capacitor and spread along the cytoplasm are the same as before." },
    { id: "flush", q: "How is a spike like a flushing toilet?",
      a: "A small push does nothing; a push past the tipping point (threshold) sets off the whole thing, always the same size, and then it needs time to reset." },
    { id: "sequence", q: "What happens, in order, during one spike in one patch?",
      a: "Past threshold Na<sup>+</sup> rushes in and V shoots up; the Na<sup>+</sup> channels plug themselves and K<sup>+</sup> channels open, so V falls back, briefly below rest." },
    { id: "dominoes", q: "How does a spike travel along an axon?",
      a: "Like dominoes: a patch that fires sends current through the cytoplasm to the next patch, charges it to threshold, and that patch fires in turn." },
    { id: "nofade", q: "Why does the spike arrive at the far end as big as it started?",
      a: "Every patch fires a full spike of its own, so the signal is renewed at each step instead of leaking away." },
    { id: "oneway", q: "Why can’t a spike turn back the way it came?",
      a: "The patch behind it has just fired and is still recovering (refractory), so the only patch ready to fire is the one ahead." },
    { id: "ais", q: "Why does the spike start at the start of the axon, not in the cell body?",
      a: "The cell body is a big bucket that charges slowly and has few spike channels. The axon’s first stretch is small and packed with Na<sup>+</sup> channels, so it reaches threshold first." },
    { id: "speed", q: "What are the two ways to make a spike travel faster?",
      a: "Make the axon wider, so current flows along it more easily, or wrap it in myelin, which stops current leaking out. Myelin is far more effective." },
    { id: "speedcalc", q: "A myelinated motor axon conducts at 80 m/s. How long does a spike take to travel 1 m, from spine to foot?",
      a: "time = distance / speed = 1 / 80 s = 12.5 ms.<br><br>A bare 1 µm pain fibre at about 1 m/s would take a whole second." },
    { id: "peak", q: "Why does the spike peak below E<sub>Na</sub>?",
      a: "As V rises toward E<sub>Na</sub>, the Na<sup>+</sup> push shrinks, while K<sup>+</sup> channels open and Na<sup>+</sup> channels plug themselves, so V turns around first." }
  ]
};
