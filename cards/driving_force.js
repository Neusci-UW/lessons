/* Flashcards for driving_force.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Symbols take real
subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: 'driving_force',
  title: 'Driving force and conductance',
  cards: [
    { id: 'what', q: 'What is an ion’s driving force, in plain words?',
      a: 'How hard that ion is pushed through its open channels: the distance between where the membrane potential is and that ion’s equilibrium potential, E.<br><br>As a formula: driving force = V<sub>m</sub> − E.' },
    { id: 'slope', q: 'Picture driving force as a ball on a slope. Where is the bottom, and what does the ball do?',
      a: 'The bottom of the slope is the ion’s E. Far up the slope (V<sub>m</sub> far from E) the ball rolls hard; near the bottom it barely moves; at the bottom it stays put. Cross to the other side and it rolls the other way.' },
    { id: 'zero', q: 'What happens to an ion’s current when V<sub>m</sub> equals its E?',
      a: 'It stops: no driving force, so no net flow, however many channels are open.' },
    { id: 'both', q: 'Why does current need both open channels <em>and</em> a driving force?',
      a: 'A push through closed channels moves nothing (a crowd at a locked door); open channels with no push move nothing either. Current = open channels × push.<br><br>As a formula (Ohm’s law): I = g (V<sub>m</sub> − E).' },
    { id: 'toward', q: 'An ion’s current always pulls V<sub>m</sub> which way?',
      a: 'Toward that ion’s own E. Na⁺ flowing in pulls V<sub>m</sub> up toward E<sub>Na</sub>; K⁺ flowing out pulls it down toward E<sub>K</sub>.' },
    { id: 'reversal', q: 'Why is E also called the <em>reversal potential</em>?',
      a: 'Cross it and the ion’s current flips direction: on one side of E the ion flows in, on the other side it flows out.' },
    { id: 'rest', q: 'At rest (−70 mV), which ion has the bigger driving force, Na⁺ or K⁺?',
      a: 'Na⁺, by far: about −131 mV (inward) against about +19 mV for K⁺ (outward).' },
    { id: 'restbalance', q: 'Na⁺ has the bigger push at rest. Why doesn’t it win?',
      a: 'Far more K⁺ channels are open. A small push through many channels balances a big push through a few, so the currents cancel and V<sub>m</sub> holds steady.' },
    { id: 'peak', q: 'Why does the spike top out a little below E<sub>Na</sub>?',
      a: 'As V<sub>m</sub> rises toward E<sub>Na</sub>, the Na⁺ push shrinks: Na⁺ wears out its own push. Meanwhile K⁺ channels open and Na⁺ channels inactivate, so the voltage turns around before it reaches E<sub>Na</sub>.' },
    { id: 'kpeak', q: 'When during a spike is the K⁺ driving force largest?',
      a: 'At the peak, when V<sub>m</sub> is farthest above E<sub>K</sub> (about +138 mV). That big push, as K⁺ channels open, brings the voltage back down.' },
    { id: 'under', q: 'Why does the undershoot stop just short of E<sub>K</sub>?',
      a: 'As V<sub>m</sub> nears E<sub>K</sub>, the K⁺ push fades to almost nothing, so K⁺ current can’t pull it any lower.' },
    { id: 'napush', q: 'During the undershoot the Na⁺ push is at its largest. Why is there almost no Na⁺ current?',
      a: 'The Na⁺ channels are closed (inactivated). The push alone never sets the current: it takes open channels too.' },
    { id: 'cl', q: 'Cl⁻ ions flow into the cell. Is that an inward or outward current?',
      a: 'Outward. Cl⁻ is negative, so bringing it in removes positive charge from the intracellular side, the same as positive charge leaving.' },
    { id: 'hyperk', q: 'Extracellular K⁺ rises (hyperkalemia). What happens to the K⁺ driving force at rest, and to V<sub>m</sub>?',
      a: 'E<sub>K</sub> becomes less negative, so the K⁺ push at −70 mV shrinks. Less K⁺ leaves, and the cell depolarizes until the currents balance again.' },
    { id: 'calc', q: 'V<sub>m</sub> = −50 mV, E<sub>K</sub> = −90 mV, g<sub>K</sub> = 2 mS/cm². What is the K⁺ current?',
      a: 'Driving force = −50 − (−90) = +40 mV. Current = 2 × 40 = +80 µA/cm², outward: K⁺ leaves the cell.' },
    { id: 'peakcalc', q: 'At the peak of a spike V<sub>m</sub> = +40 mV and E<sub>Na</sub> = +60 mV. What is the Na<sup>+</sup> driving force, and what does it mean?',
      a: 'Driving force = 40 − 60 = −20 mV: still inward, but small. At rest it was about −130 mV.<br><br>In words: as the voltage nears E<sub>Na</sub>, Na<sup>+</sup> has used up most of its own push.' }
  ]
};
