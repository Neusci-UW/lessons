/* Flashcards for vesicle_release.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Intuition first;
number cards say the idea in words too. Symbols take real subscripts: V<sub>m</sub>, E<sub>K</sub>. */
window.FLASHCARDS = {
  deck: "vesicle_release",
  title: "The pre-synapse",
  cards: [
    { id: "force", q: "Why do membranes need proteins to merge?",
      a: "Two membranes repel each other and won’t merge on their own; it takes force to push them together." },
    { id: "zipper", q: "How do the SNAREs pull a vesicle onto the membrane?",
      a: "Like a zipper: one SNARE on the vesicle and two on the terminal’s membrane wind together from the far end, hauling the two membranes into one." },
    { id: "trigger", q: "What is synaptotagmin’s job?",
      a: "It’s the trigger: it holds the SNAREs back until several of its pockets bind Ca<sup>2+</sup> at once, then lets them finish zipping." },
    { id: "steep", q: "Why is release so steeply dependent on Ca<sup>2+</sup>?",
      a: "Several Ca<sup>2+</sup> ions must bind at the same moment, like a safe needing several keys at once, so release rises roughly with the fourth power of Ca<sup>2+</sup>." },
    { id: "ca4calc", q: "Ca<sup>2+</sup> entry falls to half. Roughly how much does release fall?",
      a: "Release ∝ [Ca<sup>2+</sup>]<sup>4</sup>, so it falls to (1/2)<sup>4</sup> = 1/16 of normal.<br><br>In words: a small change in Ca<sup>2+</sup> makes a big change in release." },
    { id: "quantum", q: "What is a quantum?",
      a: "The response to one vesicle. Transmitter leaves in whole vesicles, so responses come in steps, like coins: 0, 1, 2 packets." },
    { id: "twothings", q: "What two separate things set the size of a synaptic response?",
      a: "How many quanta are released (the terminal’s doing) and how big one quantum is (mostly the downstream cell’s doing)." },
    { id: "mcalc", q: "A terminal has N = 10 release sites, each releasing with probability p = 0.3. What is the average number of quanta per spike?",
      a: "m = N × p = 10 × 0.3 = 3 quanta." },
    { id: "failures", q: "What is a failure?",
      a: "A spike that releases no vesicles at all, so the downstream cell sees nothing. With few sites and low p, failures are common." },
    { id: "toxins", q: "Botulinum and tetanus toxins make the same kind of cut. Why do they cause opposite illnesses?",
      a: "Both cut SNAREs and silence release, but botulinum acts at the neuromuscular junction (floppy paralysis), while tetanus silences inhibitory neurons in the spinal cord (rigid spasms)." }
  ]
};
