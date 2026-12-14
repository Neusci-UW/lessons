/* Flashcards for passive_space.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "passive_space",
  title: "Passive properties: space",
  cards: [
    { id: "row", q: "How do you build a dendrite or axon out of lesson 3’s patches?",
      a: "Put RC patches in a row and join neighbours by the resistance of the cytoplasm between them, like buckets joined by narrow pipes." },
    { id: "threeways", q: "Current enters one patch of a cable. Where can it go?",
      a: "Into charging that patch’s capacitor, out through its membrane channels, or along the cytoplasm to the next patch." },
    { id: "hose", q: "Why does a voltage change shrink as it spreads along a dendrite?",
      a: "Like water in a leaky hose: at every step some current escapes through the membrane, so less is left to carry the signal farther." },
    { id: "lambda", q: "What is the length constant λ, in plain words?",
      a: "How far a steady voltage change spreads before it has fallen to about a third (37%) of its starting size." },
    { id: "lambdacalc", q: "A steady change is 10 mV at the start of a dendrite with λ = 0.5 mm. About how big is it 1 mm away?",
      a: "1 mm is 2λ, so it falls to about 0.37 × 0.37 ≈ 0.14 of its size: about 1.4 mV.<br><br>In words: every λ, another two-thirds leaks away." },
    { id: "lambdawhat", q: "What makes λ longer?",
      a: "A wider tube (current flows easily along the cytoplasm) and a tighter membrane (few open channels to leak through).<br><br>As a formula, λ grows with √(diameter): four times wider gives twice the λ." },
    { id: "latesmall", q: "How does an input far out on a dendrite look by the time it reaches the cell body?",
      a: "Later, slower to rise and smaller, like a shout heard down a long corridor: each patch has to charge before it can pass the signal on." },
    { id: "briefs", q: "Which fades faster with distance: a brief blip or a long, steady input?",
      a: "The brief blip. Patches along the way don’t have time to charge fully before it’s over, so a cable blurs and shrinks quick signals most." },
    { id: "myelinlambda", q: "How does myelin change λ?",
      a: "It makes λ much longer, like taping up a leaky hose: far less current escapes through the wall, so it carries much farther." }
  ]
};
