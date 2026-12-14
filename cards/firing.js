/* Flashcards for firing.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "firing",
  title: "Firing rate and firing patterns",
  cards: [
    { id: "tipping", q: "How is repeated firing like a tipping bucket under a tap?",
      a: "The input current fills the membrane to threshold, it fires (tips), resets, and fills again. More current fills it faster, so spikes come closer together." },
    { id: "fi", q: "What is an f–I curve?",
      a: "The firing rate plotted against the input current: zero below the rheobase, then rising, steeply at first, and levelling off at a ceiling." },
    { id: "rheobase", q: "What is the rheobase?",
      a: "The smallest steady current that makes the cell fire at all." },
    { id: "ceiling", q: "Why can’t a cell fire faster than a few hundred spikes per second?",
      a: "After each spike it needs a few milliseconds to recover (refractory period): Na<sup>+</sup> channels are still plugged and K<sup>+</sup> channels still open." },
    { id: "ceilcalc", q: "A cell’s refractory period is 2 ms. What is the highest rate it could fire at?",
      a: "At most one spike every 2 ms: 1 / 0.002 s = 500 spikes per second." },
    { id: "ratecalc", q: "A cell fires every 20 ms. What is its firing rate?",
      a: "1 / 0.020 s = 50 spikes per second (50 Hz)." },
    { id: "adapt", q: "What is adaptation, and what causes it here?",
      a: "The cell slows down although the input stays the same. Slow K<sup>+</sup> channels (the M current) open a little more with each spike, like a brake tightening, so each recharge takes longer." },
    { id: "regfast", q: "How do regular-spiking and fast-spiking cells differ?",
      a: "Regular-spiking cells adapt (slow down during a step); fast-spiking cells keep a high, steady rate with little adaptation." },
    { id: "burst", q: "How does a bursting cell fire, and what lets it?",
      a: "In groups of spikes riding on a slow hump of depolarization, made by T-type Ca<sup>2+</sup> channels opening just above rest." },
    { id: "burstmode", q: "Why does the same cell burst when it rests low but fire single spikes when it rests high?",
      a: "T-type channels shut down if the cell sits depolarized and only recover when it’s held more negative." }
  ]
};
