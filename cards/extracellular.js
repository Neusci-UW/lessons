/* Flashcards for extracellular.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "extracellular",
  title: "Extracellular recording",
  cards: [
    { id: "stream", q: "What does an extracellular electrode measure?",
      a: "The small voltage drop that membrane current makes as it flows through the salty fluid around the cell, like feeling a stream most where it pours from a pipe." },
    { id: "current", q: "Does an extracellular electrode see the cell’s intracellular voltage?",
      a: "No. It sees the current crossing the membrane nearby, so the signal is small and its shape differs from the intracellular spike." },
    { id: "small", q: "Why is an extracellular spike so much smaller than an intracellular one?",
      a: "The membrane resists far more than the fluid, so nearly all the voltage drop is across the membrane and only a sliver is left in the fluid." },
    { id: "distance", q: "What happens to the extracellular signal as the electrode moves away?",
      a: "It shrinks fast, because the current spreads out through more and more fluid." },
    { id: "cap", q: "What is a compound action potential?",
      a: "The sum of the small signals from all the axons in a nerve that a shock fires, recorded further along the nerve." },
    { id: "waves", q: "Why does a CAP arrive in waves?",
      a: "Like runners in a race: fast fibres arrive first and slow ones later, so groups of fibres with similar speeds make separate waves." },
    { id: "graded", q: "Why is the CAP graded rather than all-or-none?",
      a: "A stronger shock fires more fibres. Each fibre is all-or-none, but the sum grows with the number fired." },
    { id: "twodist", q: "Why measure conduction velocity at two distances rather than one?",
      a: "The delay at one distance includes time that isn’t travel, like the time to start the spike. The difference between two distances cancels it." },
    { id: "velcalc", q: "A wave arrives 0.4 ms later at an electrode 2 cm farther along the nerve. What is the conduction velocity?",
      a: "speed = extra distance / extra time = 0.02 m / 0.0004 s = 50 m/s." },
    { id: "anaesthetic", q: "Why does a local anaesthetic numb sharp pain before touch?",
      a: "It blocks Na<sup>+</sup> channels, and thin fibres (which carry sharp pain and cold) are blocked first; thick fibres for touch and movement hold out longer." }
  ]
};
