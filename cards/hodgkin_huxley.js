/* Flashcards for hodgkin_huxley.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "hodgkin_huxley",
  title: "The Hodgkin–Huxley model",
  cards: [
    { id: "loop", q: "What loop makes an action potential possible?",
      a: "The voltage moves the channels, the channels move the current, and the current moves the voltage. When it feeds itself it runs away, like a microphone squealing near its speaker." },
    { id: "gates", q: "What are m, h and n, in plain words?",
      a: "Gates on the channels. m is the Na<sup>+</sup> channel’s fast door that opens with depolarization; h is its slower plug that then blocks it; n is the K<sup>+</sup> channel’s slow door." },
    { id: "timing", q: "Why does the timing of the gates give the spike its shape?",
      a: "Na<sup>+</sup> comes on fast and shuts itself off (m fast, h slow), while K<sup>+</sup> comes on late (n slow) and brings the voltage back down." },
    { id: "hill", q: "How is threshold like a ball near the top of a hill?",
      a: "A small push and the ball rolls back; push it over the top and it runs away on its own. Below threshold K<sup>+</sup> pulls V back; above it, Na<sup>+</sup> current wins and the rise feeds itself." },
    { id: "allornone", q: "What does “all-or-none” mean?",
      a: "Past threshold the cell gives the same full spike however hard you pushed; below threshold, no spike at all." },
    { id: "refractory", q: "Why is it hard or impossible to fire again right after a spike?",
      a: "The Na<sup>+</sup> channels are still plugged (h closed) and K<sup>+</sup> channels still open. Until they recover, there’s no runaway to start." },
    { id: "undershoot", q: "Why does V dip below rest after a spike?",
      a: "The slow K<sup>+</sup> channels are still open, pulling V toward E<sub>K</sub>, which is more negative than rest, until they close." },
    { id: "clamp", q: "How is a voltage clamp like cruise control?",
      a: "It holds V fixed, and the current it has to supply to do so tells you how much current the channels pass, as the engine’s effort tells you how steep the hill is." },
    { id: "nacalc", q: "g<sub>Na</sub> = 20 mS/cm² at V = −20 mV, with E<sub>Na</sub> = +55 mV. What is I<sub>Na</sub>?",
      a: "I = g (V − E) = 20 × (−20 − 55) = −1500 µA/cm² = −1.5 mA/cm²: a large inward current.<br><br>In words: many open channels and a big push." },
    { id: "q10", q: "What does warming the axon by 10 °C do to the gates?",
      a: "They move about three times faster (Q<sub>10</sub> ≈ 3), so the spike becomes briefer." }
  ]
};
