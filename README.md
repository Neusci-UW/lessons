# Lessons

Interactive physiology lessons for pre-med students: each is a single web page with a
simulation, its charts, theory and a calculator. They run in any browser and inside
[Newt](https://github.com/Neusci-UW/newt), which includes this repo as a git submodule
and shows the pages on its Lessons tabs.

| Page | What it covers |
|---|---|
| `index.html` | Landing page: a clickable map of a neuron (each part: what it does, its rule, which lessons cover it) and the lessons in the course’s order, each with its steps on the map |
| `course.html` | Choose lessons: tick which lessons are in the course and drag them into order; saves `course.js` |
| `membrane_potential.html` | Exploring the membrane potential: ions crossing a membrane one by one, Q = C·V, Nernst, chord conductance and GHK, with a GHK calculator |
| `rc_membrane.html` | Time. Charging a membrane: the membrane as an RC circuit, then the same thing ion by ion, with an RC calculator |
| `passive_space.html` | Space. Lesson 4's RC patches in a row (a cable), in lesson 4's four circuits, with each patch's membrane currents over time: the length constant λ and the time constant τ together, with a cable calculator |
| `action_potential.html` | The action potential travelling along an axon: a cell body and axon built from Hodgkin–Huxley patches joined by the cytoplasm, with a menu of real cells (motor neuron, pain fibre, frog nerve, squid giant axon), myelin, electrodes and a conduction-velocity calculator |
| `synapse.html` | The chemical synapse: a presynaptic terminal, cleft and spine vesicle by vesicle (Ca²⁺ entry, chance release, facilitation and depression, receptors), then the synapse as a conductance with its own battery in current and voltage clamp, with a synaptic current calculator |
| `summation.html` | Summation and the spike trigger zone: the membrane as a capacitor adding inputs up, a neuron from dendrite to axon initial segment, and a summation calculator |
| `plasticity.html` | Spines and plasticity: the EPSP at the spine head, dendrite and soma, Ca²⁺ through NMDA receptors as a coincidence detector, and LTP and LTD from a tetanus, 1 Hz or pairing, read out with a test pulse and a time-lapse of the spine, with a calculator for the NMDA I–V curve and LTP vs LTD by frequency |
| `hodgkin_huxley.html` | The Hodgkin–Huxley model: lesson 4's circuit in three steps (Na⁺ on a switch, voltage-gated Na⁺, complete active membrane), with a threshold calculator and a voltage-clamp calculator |


Draft lessons (in `course.js` but not yet in the course; turn them on in `course.html`). Each is a
full, self-contained lesson page; its DRAFT banner lists what still needs checking before students see it.

| Page | What it covers |
|---|---|
| `driving_force.html` | Driving force and conductance: set V<sub>m</sub> and see each ion's push (V − E), current as open channels × push on an I–V chart, then the Na⁺ and K⁺ pushes through a Hodgkin–Huxley spike, with a driving force calculator. In the course, marked DRAFT |
| `pump.html` | The Na⁺/K⁺ pump: concentrations free to change over minutes; ouabain, a burst of spikes, cell size, hyperkalemia |
| `firing.html` | Firing rate and patterns: the f–I curve, the refractory ceiling, adaptation by the M current, regular- and fast-spiking cells |
| `extracellular.html` | Recording from outside: the triphasic extracellular spike, and a nerve’s compound action potential (Aα, Aβ, Aδ, C), local anaesthetics, demyelination |
| `vesicle_release.html` | The pre-synapse: one vesicle at its release site (SNAREs zipping, synaptotagmin and Ca²⁺, botulinum and tetanus toxins, NSF), then quantal release recorded spike by spike (failures, minis, m = N·p measured three ways), with a quantal release calculator. In the course, marked DRAFT |
| `nmj.html` | The neuromuscular junction: quanta, mEPPs, the safety factor; myasthenia gravis, Lambert–Eaton, botulinum, curare, neostigmine |
| `electrical_synapses.html` | Gap junctions (coupling coefficient, spikelets, synchrony) and presynaptic inhibition and autoreceptors (release ∝ [Ca²⁺]⁴) |
| `neuromodulation.html` | Metabotropic receptors: fast GABA<sub>A</sub> vs slow GABA<sub>B</sub>/GIRK inhibition, and acetylcholine closing M channels |
| `active_dendrites.html` | The back-propagating spike, NMDA spikes from clustered inputs, and HCN channels shortening far EPSPs |
| `glia.html` | Astrocytes buffering K⁺ outside and clearing glutamate; the other glia |
| `myelin.html` | Myelin and the glia that make it: one damaged internode (slowing, block, a half-firing node), heat and cooling, 4-aminopyridine; Schwann cells vs oligodendrocytes, the node they build, losing myelin and remyelination; the g-ratio calculator |
| `sensory.html` | Sensory receptors: receptor potential to spike rate; slowly vs rapidly adapting endings, vibration |
| `bristle.html` | The touch bristle: a lever (movement divided, force multiplied), a gating spring on each channel (the S-shaped curve), the K⁺-rich lymph as a battery, adaptation; hair cells compared. Its neuron can be recorded in Newt’s Bristle simulator |
| `circuits.html` | The stretch reflex with reciprocal inhibition, and lateral inhibition (Mach bands) |

Labs, which Newt shows on its Labs tab (they aren't in `course.js`; Newt's `visibility.LABS` lists them):

| Page | What it covers |
|---|---|
| `lab0.html` | Lab 0, Introduction to Lab Equipment: the function generator, the A-M Systems 1700, the USB-6003 and Newt. Looks in `lab.css`, the list on the left in `lab.js`. Change its words in Newt with Edit text |

## Running a page

Open the HTML file in a browser, or serve the folder so the lesson questions load too:

    python -m http.server 8000

then go to http://localhost:8000/ for the list of lessons.

## Files

- `course.js`: the course: every lesson page in order and whether students see it (`window.COURSE = [...]`, plain JSON between the brackets). `index.html`, `course.html` and Newt’s Lessons tabs all read it.
- `neuronmap.js`: the neuron map's six parts, five more places (sensory ending, extracellular space, glia, muscle, circuit) and where each lesson applies, in one list: a part, several, or the whole neuron (`all`, which lights all six). It also groups the lessons by where they apply, most general first; the landing page puts those headings over its list. The landing page's map lists a part's lessons from it, and a lesson page that loads it right after `</header>` shows a strip under its opening text: a small neuron with the lesson's parts lit, the six steps, and a line for each of its parts saying what the lesson gives it (the lines are in this file, beside the list). Each part and step opens the map at that part (`index.html#dend`); in Newt that shows the Overview tab. At the foot of the page it adds "Follow the signal": the part the signal comes from before the lesson's parts and the part it goes to after them, each with the course's lessons that cover it (names and numbers from `course.js`). A new lesson page: add it to the list in this file, and to a group. A lesson that covers several parts can tag its sections with theirs (`data-steps="dend soma ais"`; the file's header gives the two forms), as Summation and Synapse do on their numbered parts and theory tabs.
- `breadboard.js`: inside Newt, a "Build on breadboard" button beside a simulation that rebuilds its circuit on the Breadboard simulator with the cell's own values (mV, µF, ms), or, with `scale: 'breadboard'` (the RC circuit), scaled to parts you could buy and volts (Newt's `lessoncircuit.py`). A page loads it in `<head>` and calls `NewtBreadboard.add(element, () => circuit)`, the circuit as compartments (a capacitor and up to four conductance-plus-battery branches each), axial links, injected currents and synapses the Stimulator opens; the file's header gives the format. Voltage-gated channels become potentiometers set to how open they are at that moment. In a plain browser the button doesn't appear.
- `lesson.css`: the styles the lesson pages share (page, cards, tabs, buttons, theory, calculator), linked just before a page's own `<style>`, which keeps its colours and whatever is particular to it. So far the membrane potential, driving force, Time and Space pages use it. A rule moves here only if every page that links it has it word for word and moving it changes nothing on any of them.
- `floatbar.js`: a bar of the main controls (run, pause, speed) that floats in the corner while the page scrolls. Its buttons and slider are copies of the page's own, named with `data-copy`.
- `flashcards.js`: a "Flashcards" button that floats at the top right and opens one card at a time (turn it over, then "Got it" or "Again"; cards got are kept in the browser). A page loads its cards from `cards/` (`window.FLASHCARDS = {...}`, one deck per lesson, named after its page), then this file. Every lesson has a deck: plain-words questions first, with a few number cards that also say the idea in words.
- `lessonquiz.js`: a "Quiz" button after Flashcards, opening a panel that floats over the page (drag it by its title) so students answer with the simulation and calculator in use. Questions come from `quizzes/<page>.js` (`window.LESSON_QUIZ`): a Basics set and a Math set, each running up Bloom's levels; each question can carry a "Use the lesson" button that opens the right tab, calculator cell or Try it chip. The explanation shows once right, or after two wrong tries. The membrane potential, driving force, Time and Space lessons have one.
- `mathcolor.js`: colour-coded worked math, where each quantity keeps one colour on every line and a key above names the colours. Defines the TeX macro `\q{name}{math}`, which gives that piece of math the classes `q q<name>`; `lesson.css` colours the quantities every lesson shares and a page adds its own. In HTML the same class goes on a span. A page loads it after its `window.MathJax` settings and before MathJax.
- `lessonquest.js`: a guided quest, a card at the bottom left that takes a student through a page one step at a time and rings the control each step is about. A step passes on a click, a slid or typed value, a chart kept on screen for a few seconds, or a short written answer; Next stays grey until then, and the last two steps are Flashcards and Quiz. Steps come from `quests/<page>.js` (`window.LESSON_QUEST`), loaded after the quiz. Written steps ask what the student sees, and do not say what they should find. A page with a quest has no Start here box, preset buttons or What to look for tab. The membrane potential, driving force, Time and Space lessons have one.
- `frames.js`: caps every requestAnimationFrame loop at 30 frames a second, and stops them while all the page's simulations are paused and nobody is touching the page. Each page loads it first (in `<head>`) and registers each simulation with `Frames.sim(() => running, 'playButtonId')`. Simulations start paused and pause themselves after 60 s without a click, key, slider move or scroll.
- `membrane.js`: a slice of membrane drawn as a cartoon (`MemSlice.draw`), to sit under a page's circuit with each channel under its branch: gates are the pore narrowing, ions pass through each pore at the rate of its current, and the bilayer carries the capacitor's charge. Used by the membrane potential, Hodgkin–Huxley, synapse, passive space and plasticity pages.
- `sliders.js`: fill-in boxes for every slider: click a slider's readout and type a value. Each page loads it last.
- `lesson.js`: the lesson system. A page that sets `window.LESSON_ADAPTER` and loads it
  can show questions, and lock or hide parts of the page until they are answered.
- `questions/`: lesson question files, one per lesson (`ArgusLesson.define({...})`). Write
  them with the editor: open a page with `?edit`, or press Edit lesson in Newt, which
  saves here.
- `tools/fetch_mathjax.py`: downloads MathJax into `vendor/` so equations render without
  internet. `vendor/` is not committed.

## Working on the lessons from Newt

In a Newt checkout this folder is `src/neusci_daq/lessons`. Commit and push changes here
(in the submodule) first, then commit the new submodule pointer in Newt.
