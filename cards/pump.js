/* Flashcards for pump.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "pump",
  title: "The Na⁺/K⁺ pump",
  cards: [
    { id: "boat", q: "How is the resting cell like a leaky boat with a bilge pump?",
      a: "Na<sup>+</sup> leaks in and K<sup>+</sup> leaks out all the time; the concentrations stay steady only because the pump carries them back as fast as they leak." },
    { id: "balance", q: "Is the resting cell at equilibrium?",
      a: "No. It’s a steady balance: ions keep moving both ways, and the pump’s work keeps the concentrations from running down." },
    { id: "stoich", q: "What does one pump cycle move, and what does it cost?",
      a: "3 Na<sup>+</sup> out and 2 K<sup>+</sup> in, for one ATP." },
    { id: "electrogenic", q: "Why is the pump a small outward current?",
      a: "Each cycle moves 3 positive charges out and 2 back in, so one net positive charge leaves." },
    { id: "direct", q: "How much does the pump’s own current add to the resting voltage, and what is its bigger job?",
      a: "Only a few millivolts more negative. Its bigger job is indirect: keeping E<sub>Na</sub> and E<sub>K</sub> charged by holding the concentrations steady." },
    { id: "block", q: "What happens when the pump is blocked (ouabain, digoxin)?",
      a: "Nothing at once. Na<sup>+</sup> creeps in and K<sup>+</sup> creeps out, E<sub>Na</sub> and E<sub>K</sub> slowly shrink, and the cell depolarizes, faster and faster." },
    { id: "size", q: "Which cells run down first when the pump stops, and why?",
      a: "Small cells and thin axons: they hold fewer ions, so the same leak changes their concentrations faster, like a small boat filling faster." },
    { id: "burst", q: "Why does the cell hyperpolarize for minutes after a long burst of spikes?",
      a: "The burst leaves extra Na<sup>+</sup> in the cell, which speeds up the pump; its larger outward current makes the cell more negative until the Na<sup>+</sup> is cleared." },
    { id: "atpcalc", q: "A cell needs to pump out 3 million Na<sup>+</sup> ions after a burst. How many ATP does that cost?",
      a: "3 Na<sup>+</sup> per ATP, so 1 million ATP." },
    { id: "stroke", q: "Why do neurons fail so quickly when blood supply stops?",
      a: "The brain spends most of its energy on the pump. Without ATP the pump stops, the batteries run down, and cells depolarize." }
  ]
};
