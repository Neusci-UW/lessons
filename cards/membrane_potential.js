/* Flashcards for membrane_potential.html (see flashcards.js). Each card: an id that never changes (what a
student has marked "Got it" is saved under it), a question q and an answer a, both HTML. Symbols take real
subscripts: V<sub>m</sub>, E<sub>K</sub>.

advanced is a second deck, "In depth": the same ideas as equations, written in TeX (\( \) inline, \[ \] display)
for MathJax, inside String.raw so backslashes stay single. */
window.FLASHCARDS = {
  deck: 'membrane_potential',
  title: 'Membrane potential',
  cards: [
    { id: 'vm', q: 'What is the membrane potential, V<sub>m</sub>?',
      a: 'The voltage across the cell membrane: the intracellular side measured relative to the extracellular side, which is taken as 0 mV. In a resting neuron it is about −70 mV: the intracellular side is negative.' },
    { id: 'depol', q: 'What do <em>depolarize</em> and <em>hyperpolarize</em> mean?',
      a: '<b>Depolarize:</b> V<sub>m</sub> becomes less negative (moves toward 0 and beyond).<br><b>Hyperpolarize:</b> V<sub>m</sub> becomes more negative than rest.' },
    { id: 'qcv', q: 'Why does moving charge across the membrane change its voltage?',
      a: 'The membrane stores charge like a capacitor: the more charge separated across it, the bigger the voltage. To change the voltage you have to move charge on or off.<br><br>As a formula: Q = C<sub>m</sub>V<sub>m</sub> (charge = capacitance × voltage).' },
    { id: 'fewions', q: 'How many ions have to cross the membrane to make −70 mV?',
      a: 'Very few: a tiny fraction of the ions in the cell. The voltage changes, but the intracellular and extracellular concentrations stay practically the same.' },
    { id: 'where', q: 'Where does the separated charge sit?',
      a: 'In a very thin layer (about 1 nm) right at the two faces of the membrane: extra negative charge on the intracellular face, extra positive charge on the extracellular face. Everywhere else the solution is electrically neutral.' },
    { id: 'cm', q: 'What is the typical capacitance of a cell membrane, and why is it so high?',
      a: 'About 1 µF/cm². The membrane is only about 4 nm thick, so the charges on its two faces sit very close together, and it stores a lot of charge per volt.' },
    { id: 'forces', q: 'What two forces push an ion across the membrane?',
      a: '<b>Its concentration gradient</b> (diffusion from high to low concentration) and <b>the voltage</b> (the electrical pull on its charge).' },
    { id: 'eq', q: 'What is an ion’s equilibrium (Nernst) potential?',
      a: 'The membrane potential at which the electrical pull on that ion exactly balances its concentration gradient. At that voltage there is no net flow of that ion.' },
    { id: 'nernst', q: 'In words, what sets the size of an ion’s Nernst potential?',
      a: 'How lopsided its concentrations are. The bigger the difference between the extracellular and intracellular concentrations, the bigger the voltage it takes to hold the ion back. Equal concentrations give 0 mV.<br><br>As a formula, at body temperature: E<sub>ion</sub> ≈ (61 mV / z) · log<sub>10</sub>( [ion]<sub>out</sub> / [ion]<sub>in</sub> ).' },
    { id: 'values', q: 'Roughly what are E<sub>K</sub>, E<sub>Na</sub> and E<sub>Cl</sub> in a typical neuron?',
      a: 'E<sub>K</sub> ≈ −90 mV<br>E<sub>Na</sub> ≈ +60 mV<br>E<sub>Cl</sub> ≈ −65 to −70 mV, close to rest<br>(The exact values depend on the cell’s concentrations.)' },
    { id: 'nernstcalc', q: 'Extracellular K<sup>+</sup> is 5 mM and intracellular K<sup>+</sup> is 140 mM. Estimate E<sub>K</sub>.',
      a: 'E<sub>K</sub> ≈ 61.5 mV × log<sub>10</sub>(5 / 140) = 61.5 × (−1.45) ≈ −89 mV.<br><br>In words: K<sup>+</sup> is 28 times more crowded in the cell, so it takes a strongly negative voltage to hold it back.' },
    { id: 'onlyk', q: 'If only K<sup>+</sup> channels were open, what would V<sub>m</sub> be?',
      a: 'E<sub>K</sub>, about −90 mV. K<sup>+</sup> leaves until the negative voltage it leaves behind stops any more from leaving.' },
    { id: 'ohm', q: 'What two things decide how much K<sup>+</sup> current flows?',
      a: '<b>How many K<sup>+</sup> channels are open</b> (the conductance, g<sub>K</sub>) and <b>how far V<sub>m</sub> is from E<sub>K</sub></b> (the driving force). More channels or a bigger push means more current; at E<sub>K</sub> the current stops.<br><br>This is Ohm’s law: I<sub>K</sub> = g<sub>K</sub> (V<sub>m</sub> − E<sub>K</sub>).' },
    { id: 'drive', q: 'At rest (−70 mV), which way do K<sup>+</sup> and Na<sup>+</sup> flow, and which has the bigger driving force?',
      a: '<b>K<sup>+</sup> flows out:</b> V<sub>m</sub> − E<sub>K</sub> = −70 − (−90) = +20 mV.<br><b>Na<sup>+</sup> flows in:</b> V<sub>m</sub> − E<sub>Na</sub> = −70 − 60 = −130 mV.<br>Na<sup>+</sup> has the much bigger driving force.' },
    { id: 'neark', q: 'Why is the resting potential close to E<sub>K</sub> and far from E<sub>Na</sub>?',
      a: 'At rest far more K<sup>+</sup> channels are open than Na<sup>+</sup> channels, so g<sub>K</sub> is much bigger than g<sub>Na</sub>. V<sub>m</sub> sits closest to the equilibrium potential of the ion with the most conductance.' },
    { id: 'chord', q: 'When several kinds of channel are open, where does V<sub>m</sub> settle?',
      a: 'Somewhere between their equilibrium potentials, like a tug-of-war: each ion pulls V<sub>m</sub> toward its own E, and the ion with the most open channels pulls hardest.<br><br>As a formula (chord conductance): V<sub>m</sub> = (g<sub>K</sub>E<sub>K</sub> + g<sub>Na</sub>E<sub>Na</sub> + g<sub>Cl</sub>E<sub>Cl</sub>) / (g<sub>K</sub> + g<sub>Na</sub> + g<sub>Cl</sub>).' },
    { id: 'tug', q: 'Picture the resting potential as a tug-of-war. Who are the teams, and who wins?',
      a: 'Each ion pulls V<sub>m</sub> toward its own E: K<sup>+</sup> toward about −90 mV, Na<sup>+</sup> toward about +60 mV. The team with more open channels pulls harder. At rest K<sup>+</sup> has by far the most, so V<sub>m</sub> ends up near E<sub>K</sub>, a little way toward E<sub>Na</sub>.' },
    { id: 'chordcalc', q: 'g<sub>K</sub> = 10, g<sub>Na</sub> = 1 (any units), E<sub>K</sub> = −90 mV, E<sub>Na</sub> = +60 mV. Roughly where does V<sub>m</sub> rest?',
      a: 'V<sub>m</sub> = (10 × −90 + 1 × 60) / (10 + 1) = −840 / 11 ≈ −76 mV.<br><br>In words: K<sup>+</sup> has ten times the channels, so V<sub>m</sub> sits near E<sub>K</sub>, pulled a little toward E<sub>Na</sub>.' },
    { id: 'steady', q: 'At rest the net current is zero, but ions keep crossing. How can both be true?',
      a: 'No ion is at its own equilibrium potential: K<sup>+</sup> leaks out and Na<sup>+</sup> leaks in. The two currents are equal and opposite, so they add to zero and V<sub>m</sub> holds steady. The Na<sup>+</sup>/K<sup>+</sup> pump carries the ions back.' },
    { id: 'pump', q: 'What does the Na<sup>+</sup>/K<sup>+</sup> pump do for the resting potential?',
      a: 'It keeps the concentration gradients in place (3 Na<sup>+</sup> out, 2 K<sup>+</sup> in, using ATP). The gradients and the open channels set V<sub>m</sub>; the pump itself adds only a few mV directly.' },
    { id: 'ghk', q: 'How is the GHK equation different from the chord conductance equation?',
      a: 'GHK starts from the ions: it uses each ion’s <b>permeability</b> and its intracellular and extracellular concentrations. The chord equation starts from the circuit: it uses each ion’s <b>conductance</b> and equilibrium potential. Both say V<sub>m</sub> lies nearest the most permeable ion.' },
    { id: 'ghkcl', q: 'Why does Cl<sup>−</sup> come out “upside down” in the GHK equation?',
      a: 'Cl<sup>−</sup> is negative, so the voltage pushes it the opposite way from K<sup>+</sup> and Na<sup>+</sup>. A negative intracellular voltage pushes Cl<sup>−</sup> out, where it pushes K<sup>+</sup> in.<br><br>In the formula: Cl<sup>−</sup> is written with its intracellular concentration on top and its extracellular one below, the reverse of the cations.' },
    { id: 'hyperk', q: 'Blood K<sup>+</sup> rises (hyperkalemia). What happens to E<sub>K</sub> and to the resting potential?',
      a: 'E<sub>K</sub> becomes less negative, because the K<sup>+</sup> gradient is smaller. The resting potential follows it: cells depolarize.' },
    { id: 'gna', q: 'Na<sup>+</sup> channels open, so g<sub>Na</sub> rises. Which way does V<sub>m</sub> move?',
      a: 'Toward E<sub>Na</sub> (+60 mV): the cell depolarizes. Na<sup>+</sup> now has more weight in the average.' }
  ],
  advanced: {
    deck: 'membrane_potential_math',
    title: 'Membrane potential in depth',
    cards: [
      { id: 'nernstderive', q: String.raw`Derive the Nernst potential from the condition that an ion is at equilibrium across the membrane.`,
        a: String.raw`At equilibrium the electrochemical potential \(\mu = RT\ln c + zF\phi\) is the same on both sides:
\[ RT\ln[S]_i + z_sF\phi_i = RT\ln[S]_o + z_sF\phi_o \]
Solve for \(E_s = \phi_i - \phi_o\):
\[ E_s = \frac{RT}{z_sF}\ln\frac{[S]_o}{[S]_i} \]` },
      { id: 'rtf', q: String.raw`Where does the “61.5 mV” in \(E_s = \frac{61.5\ \text{mV}}{z_s}\log_{10}\frac{[S]_o}{[S]_i}\) come from?`,
        a: String.raw`\[ \frac{RT}{F} = \frac{(8.314)(310\ \text{K})}{96{,}485} \approx 26.7\ \text{mV at } 37\,^\circ\text{C} \]
Switching \(\ln\) to \(\log_{10}\) multiplies by \(\ln 10 \approx 2.303\): \(26.7 \times 2.303 \approx 61.5\) mV. (At 25 °C, \(RT/F \approx 25.7\) mV and the factor is 59 mV.)` },
      { id: 'eca', q: String.raw`\([\text{Ca}^{2+}]_o = 2\) mM, \([\text{Ca}^{2+}]_i = 100\) nM. Find \(E_\text{Ca}\).`,
        a: String.raw`\[ E_\text{Ca} = \frac{61.5}{2}\log_{10}\frac{2\times10^{-3}}{10^{-7}} = 30.8 \times 4.30 \approx +132\ \text{mV} \]
\(z = 2\) halves the slope, but the 20,000-fold gradient more than makes up for it.` },
      { id: 'ekcalc', q: String.raw`\([\text{K}^+]_o = 5\) mM, \([\text{K}^+]_i = 140\) mM, 37 °C. Find \(E_\text{K}\) with \(RT/F\) and \(\ln\).`,
        a: String.raw`\[ E_\text{K} = 26.7\ln\frac{5}{140} = 26.7 \times (-3.33) \approx -89\ \text{mV} \]` },
      { id: 'ecl', q: String.raw`\([\text{Cl}^-]_o = 110\) mM, \([\text{Cl}^-]_i = 10\) mM. Find \(E_\text{Cl}\), and say what \(z = -1\) does.`,
        a: String.raw`\[ E_\text{Cl} = \frac{61.5}{-1}\log_{10}\frac{110}{10} = -61.5 \times 1.04 \approx -64\ \text{mV} \]
The negative \(z\) flips the sign: an anion concentrated extracellularly is held back by a <em>negative</em> intracellular voltage.` },
      { id: 'np', q: String.raw`Write the Nernst–Planck flux and name its two terms.`,
        a: String.raw`\[ J_s = -D_s\left(\frac{dc_s}{dx} + \frac{z_sF}{RT}\,c_s\,\frac{d\phi}{dx}\right) \]
First term: diffusion (Fick's law). Second: drift of charge in the field. Setting \(J_s = 0\) and integrating gives the Boltzmann distribution \(c_s \propto e^{-z_sF\phi/RT}\), and so the Nernst potential.` },
      { id: 'ghk', q: String.raw`Write the GHK voltage equation for K<sup>+</sup>, Na<sup>+</sup> and Cl<sup>−</sup>.`,
        a: String.raw`\[ V_m = \frac{RT}{F}\ln\frac{P_\text{K}[\text{K}]_o + P_\text{Na}[\text{Na}]_o + P_\text{Cl}[\text{Cl}]_i}{P_\text{K}[\text{K}]_i + P_\text{Na}[\text{Na}]_i + P_\text{Cl}[\text{Cl}]_o} \]
It comes from setting the total current \(\sum_s z_s J_s = 0\), with each \(J_s\) from Nernst–Planck in a constant field.` },
      { id: 'ghkcalc', q: String.raw`\(P_\text{K} : P_\text{Na} : P_\text{Cl} = 1 : 0.05 : 0.45\). K<sup>+</sup> 5 / 140, Na<sup>+</sup> 145 / 15, Cl<sup>−</sup> 110 / 10 mM (extracellular / intracellular). Find \(V_m\) at 37 °C.`,
        a: String.raw`\[ V_m = 26.7\ln\frac{5 + 0.05(145) + 0.45(10)}{140 + 0.05(15) + 0.45(110)} = 26.7\ln\frac{16.75}{190.25} \]
\[ = 26.7 \times (-2.43) \approx -65\ \text{mV} \]` },
      { id: 'ghklimit', q: String.raw`Show that GHK reduces to the Nernst equation when only one ion can cross.`,
        a: String.raw`Let \(P_\text{Na}, P_\text{Cl} \to 0\). \(P_\text{K}\) cancels top and bottom:
\[ V_m = \frac{RT}{F}\ln\frac{[\text{K}]_o}{[\text{K}]_i} = E_\text{K} \]` },
      { id: 'chordderive', q: String.raw`Derive the chord conductance equation from Ohm's law for each ion.`,
        a: String.raw`Each current is \(I_s = g_s(V_m - E_s)\). At steady state \(C_m\,dV_m/dt = 0\), so they sum to zero:
\[ \sum_s g_s(V_m - E_s) = 0 \;\Rightarrow\; V_m = \frac{\sum_s g_sE_s}{\sum_s g_s} \]
A conductance-weighted average of the \(E_s\).` },
      { id: 'chordmath', q: String.raw`Only K<sup>+</sup> and Na<sup>+</sup> channels are open: \(g_\text{K} = 0.30\) mS/cm², \(E_\text{K} = -90\) mV; \(g_\text{Na} = 0.05\) mS/cm², \(E_\text{Na} = +60\) mV. Find \(V_m\).`,
        a: String.raw`\[ V_m = \frac{(0.30)(-90) + (0.05)(+60)}{0.30 + 0.05} = \frac{-24}{0.35} \approx -69\ \text{mV} \]
\(g_\text{K}\) is 86% of the total, so \(V_m\) sits 86% of the way from \(E_\text{Na}\) to \(E_\text{K}\).` },
      { id: 'dvdek', q: String.raw`\(E_\text{K}\) shifts by \(\Delta E_\text{K}\), conductances unchanged. How far does \(V_m\) move?`,
        a: String.raw`Differentiate the chord equation:
\[ \Delta V_m = \frac{g_\text{K}}{\sum_s g_s}\,\Delta E_\text{K} \]
With \(g_\text{K}\) 90% of the total, \(V_m\) follows \(E_\text{K}\) 90% of the way.` },
      { id: 'hyperkcalc', q: String.raw`\([\text{K}]_o\) doubles from 5 to 10 mM. How much does \(E_\text{K}\) change?`,
        a: String.raw`\[ \Delta E_\text{K} = 61.5\log_{10}2 \approx +18.5\ \text{mV} \]
Only the ratio matters: any doubling of \([\text{K}]_o\) gives the same shift, and a tenfold change gives 61.5 mV.` },
      { id: 'ghkcurrent', q: String.raw`Write the GHK current equation. When is the ion's I–V curve a straight line?`,
        a: String.raw`\[ I_s = P_s\,\frac{z_s^2F^2V_m}{RT}\;\frac{[S]_i - [S]_o\,e^{-z_sFV_m/RT}}{1 - e^{-z_sFV_m/RT}} \]
It is linear only when \([S]_i = [S]_o\). Otherwise it bends (rectifies): more current flows toward the low-concentration side. Ohm's law \(I = g(V - E)\) is the straight-line approximation near \(E_s\).` },
      { id: 'qcvcalc', q: String.raw`How many monovalent ions per cm² must cross to charge a 1 µF/cm² membrane to −70 mV?`,
        a: String.raw`\[ Q = C_mV_m = (10^{-6})(0.07) = 7\times10^{-8}\ \text{C/cm}^2 \]
\[ \frac{7\times10^{-8}}{1.6\times10^{-19}} \approx 4.4\times10^{11}\ \text{ions/cm}^2 \]` },
      { id: 'fraction', q: String.raw`For a spherical cell 30 µm across with 140 mM K<sup>+</sup>, what fraction of its K<sup>+</sup> is needed to charge the membrane to −70 mV?`,
        a: String.raw`Area \(4\pi r^2 = 2.8\times10^{-5}\) cm², so \(4.4\times10^{11} \times 2.8\times10^{-5} \approx 1.2\times10^{7}\) ions.<br>
Volume \(\tfrac43\pi r^3 = 1.4\times10^{-11}\) L, holding \(0.14 \times 1.4\times10^{-11} \times 6\times10^{23} \approx 1.2\times10^{12}\) K<sup>+</sup>.<br>
Fraction \(\approx 10^{-5}\): one in 100,000.` },
      { id: 'parallelplate', q: String.raw`Estimate \(C_m\) for a 4 nm hydrocarbon core with \(\varepsilon_r \approx 2\).`,
        a: String.raw`\[ C_m = \frac{\varepsilon_r\varepsilon_0}{d} = \frac{2(8.85\times10^{-12})}{4\times10^{-9}} \approx 4.4\times10^{-3}\ \text{F/m}^2 \]
\(1\ \text{F/m}^2 = 100\ \mu\text{F/cm}^2\), so \(C_m \approx 0.44\ \mu\text{F/cm}^2\), the same order as the measured 1 µF/cm².` },
      { id: 'debye', q: String.raw`Write the Debye length and estimate it for 150 mM NaCl at 37 °C.`,
        a: String.raw`\[ \lambda_D = \sqrt{\frac{\varepsilon_w RT}{F^2\sum_s z_s^2c_s^\infty}} \]
\(\varepsilon_w = 80\varepsilon_0 = 7.1\times10^{-10}\) F/m, \(\sum z^2c = 300\) mol/m³:
\[ \lambda_D = \sqrt{\frac{(7.1\times10^{-10})(2577)}{(9.3\times10^{9})(300)}} \approx 0.8\ \text{nm} \]` },
      { id: 'tau', q: String.raw`A current step is applied to a passive membrane. Solve for \(V_m(t)\).`,
        a: String.raw`\[ C_m\frac{dV_m}{dt} = -g(V_m - V_\infty) \;\Rightarrow\; V_m(t) = V_\infty + (V_0 - V_\infty)\,e^{-t/\tau} \]
with \(\tau = C_m/g = R_mC_m\). For \(R_m = 10\ \text{k}\Omega\,\text{cm}^2\) and \(C_m = 1\ \mu\text{F/cm}^2\), \(\tau = 10\) ms.` },
      { id: 'capcurrent', q: String.raw`During an action potential upstroke \(dV_m/dt \approx 100\) V/s. What capacitive current density does that take?`,
        a: String.raw`\[ I_C = C_m\frac{dV_m}{dt} = (10^{-6}\ \text{F/cm}^2)(100\ \text{V/s}) = 100\ \mu\text{A/cm}^2 \]
Na<sup>+</sup> current has to supply at least this much.` },
      { id: 'pumpghk', q: String.raw`How does the 3 Na<sup>+</sup> : 2 K<sup>+</sup> pump enter the resting voltage equation?`,
        a: String.raw`At steady state the pump's K<sup>+</sup> and Na<sup>+</sup> fluxes balance the leaks, in the ratio \(r = 3/2\) (Mullins–Noda):
\[ V_m = \frac{RT}{F}\ln\frac{rP_\text{K}[\text{K}]_o + P_\text{Na}[\text{Na}]_o}{rP_\text{K}[\text{K}]_i + P_\text{Na}[\text{Na}]_i} \]
With \(P_\text{Na}/P_\text{K} = 0.05\) and the concentrations above: −71 mV with the pump against −65 mV for \(r = 1\), so the pump adds about −6 mV directly.` },
      { id: 'pumpenergy', q: String.raw`At \(V_m = -70\) mV, \(E_\text{Na} = +60\), \(E_\text{K} = -90\) mV, how much free energy does one pump cycle need? Is one ATP (~55 kJ/mol) enough?`,
        a: String.raw`Pushing an ion against its electrochemical gradient costs \(|z_sF(V_m - E_s)|\) per mole:
\[ 3F(E_\text{Na} - V_m) + 2F(V_m - E_\text{K}) = 3F(0.13) + 2F(0.02) \]
\[ \approx 37.6 + 3.9 = 41.5\ \text{kJ/mol} \]
Yes, with about 14 kJ/mol to spare.` }
    ]
  }
};
