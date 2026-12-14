/* Flashcards for rc_membrane.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "rc_membrane",
  title: "Passive properties: time",
  cards: [
    { id: "bucket", q: "Picture the membrane as a bucket of water. What are the water, the level and the taps?",
      a: "The water is charge, the level is the voltage, and the ion channels are taps: some pour charge in, others let it drain out. The level only moves when more pours in than drains out." },
    { id: "nojump", q: "Why doesn't the voltage jump straight to its new value when channels open?",
      a: "The membrane is a capacitor: to change its voltage, charge has to be moved onto it, and that takes time. Like filling a bucket, the level rises gradually." },
    { id: "icdvdt", q: "In words, what does I<sub>C</sub> = C dV/dt say?",
      a: "The faster charge flows onto the membrane, the faster the voltage changes. A bigger capacitance (a wider bucket) means the same current raises the voltage more slowly." },
    { id: "easing", q: "Why does the voltage change fast at first and then more and more slowly?",
      a: "As V gets closer to where it is heading, the net current pushing it gets smaller, like a hot drink cooling quickly at first and slowly as it nears room temperature." },
    { id: "tau", q: "What is the time constant τ, in plain words?",
      a: "How long the voltage takes to get about two-thirds (63%) of the way to its new value. After three τ it is 95% of the way there.<br><br>As a formula: τ = C / g (capacitance over total conductance), or τ = R C." },
    { id: "taucalc", q: "C = 1 µF/cm² and the total conductance is 0.1 mS/cm². What is τ?",
      a: "τ = C / g = 1 / 0.1 = 10 ms.<br><br>In words: few open channels mean little current to fill the bucket, so it fills slowly." },
    { id: "taueffects", q: "What makes τ longer, and what makes it shorter?",
      a: "More capacitance (a bigger bucket) makes it longer. More open channels (wider taps) make it shorter. Neither changes where the voltage ends up." },
    { id: "vinf", q: "Where does the voltage end up after channels open?",
      a: "Where the currents in and out cancel: a weighted average of the ions’ equilibrium potentials, each weighted by its conductance, like a tug-of-war." },
    { id: "steady", q: "At steady state ions keep crossing. Why does the voltage stay put?",
      a: "Na<sup>+</sup> coming in is matched by K<sup>+</sup> going out, so no extra charge piles up on the membrane, and the level holds steady." },
    { id: "ratecalc", q: "100 µA/cm² of net current flows onto a membrane of 1 µF/cm². How fast does V change?",
      a: "dV/dt = I / C = 100 / 1 = 100 mV/ms.<br><br>In words: a big net current into a small bucket raises the level fast." },
    { id: "circuitmap", q: "In the membrane’s circuit drawing, what are the capacitor, the resistors and the batteries?",
      a: "The capacitor is the lipid bilayer; each resistor is a set of ion channels; each battery is an ion’s concentration difference (its Nernst potential)." }
  ]
};
