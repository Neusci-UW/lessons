/* Flashcards for myelin.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "myelin",
  title: "Myelin",
  cards: [
    { id: "tape", q: "How is myelin like tape around a leaky hose?",
      a: "It seals the leaks and makes the membrane’s bucket tiny, so the current from one node reaches the next and charges it to threshold quickly." },
    { id: "nodes", q: "Where does a myelinated axon fire, and why there?",
      a: "At the nodes of Ranvier, the bare gaps between wrapped stretches, where Na<sup>+</sup> channels are packed." },
    { id: "strip", q: "What happens when one internode loses its myelin?",
      a: "Its capacitance grows about 200-fold; the current is used up charging it, and the next node may never reach threshold, so conduction slows or stops." },
    { id: "heat", q: "Why can a hot bath bring back multiple sclerosis symptoms?",
      a: "In a barely-conducting damaged fibre, warming makes each spike briefer and deliver less charge, so it fails to cross the damaged stretch." },
    { id: "4ap", q: "What does 4-aminopyridine do in demyelinated axons?",
      a: "It blocks K<sup>+</sup> channels uncovered by the damage, which otherwise leak away the current the next node needs." },
    { id: "recovery", q: "How does a demyelinated stretch recover over time?",
      a: "First the spike stops there; over weeks the axon adds Na<sup>+</sup> channels and the spike creeps across slowly; later glia may rewrap it, more thinly." },
    { id: "cells", q: "How do Schwann cells and oligodendrocytes differ?",
      a: "Each Schwann cell wraps one internode of one axon in a nerve; each oligodendrocyte wraps internodes on many axons in the brain and spinal cord." },
    { id: "gratio", q: "What is the g-ratio, and what is the best value?",
      a: "Axon diameter divided by the whole fibre’s diameter. Conduction is fastest at about 0.6: a balance between a wide axon and enough insulation." },
    { id: "gcalc", q: "A fibre is 10 µm across with a g-ratio of 0.6. How wide is the axon?",
      a: "0.6 × 10 µm = 6 µm; the myelin is 2 µm thick on each side." }
  ]
};
