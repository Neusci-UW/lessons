/* The close-up's "More detail" views, drawn into filtercloseup.js's canvas (960 × 540 canvas units):
  CloseupDetail.channel(ctx, C, ch, phi, t, ion)   a channel's filter atom by atom: residues, each atom's partial charge,
                                                   the electric potential those charges make in the pore, and the free
                                                   energy the channel's own ion and the other one meet along it
  CloseupDetail.site(ctx, C, t, dt, ion)            one K⁺ channel binding site (S2) in 3D, with K⁺ or Na⁺ in it
  CloseupDetail.pump(ctx, C, tau, t, st)            the Na⁺/K⁺ pump's binding pocket, its reaction cycle and its energy budget
  CloseupDetail.cap(ctx, C, t, dt, st, scale)       the bilayer as a capacitor: the excess ions, their fields and the potential
phi and tau are the scene clocks filtercloseup.js keeps (they follow the simulation's flux and Speed); st() gives the
simulation's state: { vm (mV), T (°C), cin: [K, Na, Cl] mM, cout: [K, Na, Cl] mM }.
Partial charges are CHARMM-style, in units of e. The free-energy curves are sketches after molecular dynamics
studies, not computed here; the potential and the capacitor's field are computed from the charges drawn. */
(() => {
  const W = 960, H = 540;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, f) => a + (b - a) * f;
  const ease = f => f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f);
  const rgba = (hex, a) => { const n = parseInt(hex.replace('#', ''), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  const hexRGB = hex => { const n = parseInt(hex.replace('#', ''), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x < 0 ? -y : y; };
  const lin = pts => x => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return pts[pts.length - 1][1]; };
  const NAME = { k: 'K⁺', na: 'Na⁺', cl: 'Cl⁻' }, RION = { k: 1.38, na: 1.02, cl: 1.81 }, HYD = { k: 2.8, na: 2.4, cl: 3.2 };
  const SUB = { HFS: 'HFS', CEN: 'CEN', IN: 'IN', ext: 'ext', cen: 'cen', int: 'int' };
  let c, C;
  const qcol = (q, a = 1) => Math.abs(q) < 0.15 ? rgba(C.a, a) : rgba(q < 0 ? C.neg : C.pos, a * clamp(0.45 + Math.abs(q) * 0.7));
  const fmtq = q => (q > 0 ? '+' : '−') + Math.abs(q).toFixed(2);
  function text(s, x, y, font, col, align = 'center', base = 'middle') { c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = base; c.fillText(s, x, y); }
  function subText(s, sub, x, y, size, col, align = 'center') {     // a name with a true subscript
    c.font = `600 ${size}px "IBM Plex Mono", monospace`; const w1 = c.measureText(s).width;
    c.font = `600 ${Math.round(size * 0.75)}px "IBM Plex Mono", monospace`; const w2 = c.measureText(sub).width;
    const x0 = align === 'center' ? x - (w1 + w2) / 2 : x;
    text(s, x0, y, `600 ${size}px "IBM Plex Mono", monospace`, col, 'left');
    text(sub, x0 + w1, y + size * 0.3, `600 ${Math.round(size * 0.75)}px "IBM Plex Mono", monospace`, col, 'left');
  }

  // ---------- channel models: atoms in Å (x along the pore, intracellular left), bonds, residue labels, sites ----------
  function kModel() {
    const A = [], B = [], L = [], RES = ['T75', 'V76', 'G77', 'Y78', 'G79'];
    const at = (x, y, q, el, show = false) => (A.push({ x, y, q, el, show, r: el === 'H' ? 0.45 : 0.68 }), A.length - 1);
    let prevC = null, caY = 0;
    for (let i = 0; i < 5; i++) {                          // backbone Cα – C=O – N–H; carbonyl oxygens point into the pore
      const xo = -3 + 3 * i, ca = at(xo - 1.2, 4.9, 0.07, 'C', i === 1); if (i === 3) caY = ca;
      if (prevC != null) { const n = at(xo - 2.2, 4.55, -0.47, 'N', i === 1), h = at(xo - 2.2, 5.55, 0.31, 'H', i === 1); B.push([prevC, n], [n, h], [n, ca]); }
      if (i < 4) { const cc = at(xo, 3.98, 0.51, 'C', i === 1), o = at(xo, 2.75, -0.51, 'O', i === 1); B.push([ca, cc], [cc, o]); prevC = cc; }
      else { const cc = at(xo, 6.0, 0.51, 'C'), o = at(xo + 1.1, 6.6, -0.51, 'O'); B.push([ca, cc], [cc, o]); }
      L.push({ x: xo - 1.2, y: 9.6, t: RES[i] });
    }
    const cb = at(-5.4, 4.4, 0.14, 'C'), og = at(-6, 2.75, -0.66, 'O', true), hg = at(-6.9, 3.3, 0.43, 'H', true);   // Thr75's hydroxyl: the inner ring of S4
    B.push([0, cb], [cb, og], [og, hg]);
    const v = at(-1.2, 6.4, 0, 'C'); B.push([3, v]);       // Val76 and Tyr78 point away, into the protein
    const ring = []; for (let k = 0; k < 6; k++) ring.push(at(5.9 + 0.95 * Math.cos(k * Math.PI / 3), 7.4 + 0.95 * Math.sin(k * Math.PI / 3), 0, 'C'));
    B.push([caY, ring[3]]); for (let k = 0; k < 6; k++) B.push([ring[k], ring[(k + 1) % 6]]);
    return { A, B, L, sites: [['S4', '', -4.5], ['S3', '', -1.5], ['S2', '', 1.5], ['S1', '', 4.5], ['S0', '', 7.5]],
      wall: [[-17, 4.6], [-12.5, 4.6], [-11, 6.2], [-8, 6.2], [-6.8, 3.6], [6.6, 3.6], [8.6, 7.6], [17, 7.6]], col: 'k', pair: true };
  }
  function naModel() {
    const A = [], B = [], L = [], RES = ['T175', 'L176', 'E177'];
    const at = (x, y, q, el, show = false) => (A.push({ x, y, q, el, show, r: el === 'H' ? 0.45 : 0.68 }), A.length - 1);
    let prevC = null;
    [-4, -1, 2].forEach((xo, i) => {                       // T175 and L176 carbonyls line Site_IN and Site_CEN; E177's carboxylate is Site_HFS
      const ca = at(xo - 1.2, 5.6, 0.07, 'C', i === 0);
      if (prevC != null) { const n = at(xo - 2.2, 5.25, -0.47, 'N', i === 1), h = at(xo - 2.2, 6.25, 0.31, 'H', i === 1); B.push([prevC, n], [n, h], [n, ca]); }
      if (i < 2) { const cc = at(xo, 4.75, 0.51, 'C', i === 0), o = at(xo, 3.55, -0.51, 'O', i === 0); B.push([ca, cc], [cc, o]); prevC = cc; }
      else { const cb = at(xo - 0.2, 6.6, -0.18, 'C'), cg = at(xo + 0.6, 6.0, -0.28, 'C'), cd = at(xo + 1.1, 4.6, 0.62, 'C', true),
        o1 = at(xo + 0.5, 3.6, -0.76, 'O', true), o2 = at(xo + 2.1, 3.9, -0.76, 'O', true); B.push([ca, cb], [cb, cg], [cg, cd], [cd, o1], [cd, o2]); }
      L.push({ x: xo - 1.2, y: 9.6, t: RES[i] });
    });
    return { A, B, L, sites: [['Site', 'IN', -5.5], ['Site', 'CEN', -2.5], ['Site', 'HFS', 2.6]],
      wall: [[-17, 4.6], [-12.5, 4.6], [-11, 6.2], [-7.5, 6.2], [-6.2, 4.4], [4.6, 4.4], [6.4, 7.6], [17, 7.6]], col: 'na', pair: true };
  }
  function clModel() {                                     // ClC: S_cen held by S107's and Y445's hydroxyls and backbone N–H groups; E148 sits in S_ext
    const A = [], B = [], L = [];
    const at = (x, y, q, el, show = false) => (A.push({ x, y, q, el, show, r: el === 'H' ? 0.45 : 0.68 }), A.length - 1);
    const nh = (x, y, label, show, below) => { const s = below ? -1 : 1, n = at(x, y + s * 1.0, -0.47, 'N', show), h = at(x, y, 0.31, 'H', show), ca = at(x - 1.1, y + s * 1.7, 0.07, 'C'); B.push([n, h], [n, ca]); L.push({ x, y: y + s * 3.0, t: label }); };
    nh(-3.6, 2.9, 'G106', true); nh(0.9, 2.9, 'I356', false); nh(-3.4, -2.9, 'F357', false, true);
    const sca = at(-1.2, 5.3, 0.07, 'C'), scb = at(-1.0, 4.2, 0.05, 'C'), sog = at(-0.6, 3.2, -0.66, 'O', true), shg = at(-0.2, 2.45, 0.43, 'H', true);
    B.push([sca, scb], [scb, sog], [sog, shg]); L.push({ x: -1.2, y: 6.4, t: 'S107' });
    const eca = at(5.4, 6.4, 0.07, 'C'), ecd = at(4.3, 3.9, 0.62, 'C', true), eo1 = at(3.6, 2.9, -0.76, 'O', true), eo2 = at(5.0, 2.9, -0.76, 'O', true);
    B.push([eca, ecd], [ecd, eo1], [ecd, eo2]); L.push({ x: 5.4, y: 7.5, t: 'E148' });
    const yca = at(0.4, -5.6, 0.07, 'C'), ycz = at(0.1, -3.4, 0.11, 'C'), yoh = at(-0.3, -2.5, -0.54, 'O', true), yh = at(-0.4, -1.7, 0.43, 'H', true);
    B.push([yca, ycz], [ycz, yoh], [yoh, yh]); L.push({ x: 0.4, y: -6.6, t: 'Y445' });
    // the N-terminal ends of helices D, F and N point at the sites: each helix's dipole puts about +½ e there (drawn α)
    for (const [x, y] of [[-2.4, 4.3], [2.2, 4.6], [-1.6, -4.4], [2.6, -4.2]]) at(x, y, 0.5, 'α', true);
    return { A, B, L, sites: [['S', 'int', -4.6], ['S', 'cen', -0.3], ['S', 'ext', 4.3]],
      wall: [[-17, 5.6], [-8.5, 5.6], [-6.6, 3.6], [6.2, 3.6], [8, 7.6], [17, 7.6]], col: 'cl', pair: false };
  }
  const MODELS = { k: kModel(), na: naModel(), cl: clModel() };
  const allAtoms = M => M.pair ? M.A.concat(M.A.map(a => ({ ...a, y: -a.y, show: false }))) : M.A;

  // free energy along the pore, kcal/mol: sketches after MD (KcsA: Bernèche & Roux 2001, Noskov et al. 2004;
  // NavAb: Corry & Thomas 2012, Chakrabarti et al. 2013; ClC: Cohen & Schulten 2004, Faraldo-Gómez & Roux 2004)
  const bump = (x, m, h, w) => h * Math.exp(-((x - m) ** 2) / w);
  const fade = x => clamp(1 - (Math.abs(x) - 9) / 4);
  const G = {
    k: { k: x => fade(x) * [-4.5, -1.5, 1.5, 4.5, 7.5].reduce((g, s) => g + bump(x, s, -2.6, 0.9), 0),
         na: x => G.k.k(x) + fade(x) * (bump(x, 0, 5.2, 18) + bump(x, -4.5, 1.2, 2)) },
    na: { na: x => fade(x) * (bump(x, -5.5, -1.6, 1.5) + bump(x, -2.5, -2.2, 1.5) + bump(x, 2.6, -2.4, 2)),
          k: x => G.na.na(x) + fade(x) * (bump(x, 2.6, 3.4, 3) + bump(x, -2.5, 1.2, 3)) },
    cl: { cl: x => fade(x) * (bump(x, -4.6, -2.2, 1.6) + bump(x, -0.3, -4, 1.6) + bump(x, 4.3, -3, 1.6)),
          na: x => fade(x) * bump(x, 0, 8, 14) },
  };

  // ---------- drawing pieces, in a frame given by X, Y (Å → canvas) and S (px per Å) ----------
  function drawChannel(M, X, Y, S, t) {
    const wall = lin(M.wall), col = C[M.col];
    for (const s of [1, -1]) {
      c.beginPath(); c.moveTo(X(-17.5), Y(s * 12));
      for (let x = -17.5; x <= 17.5; x += 0.25) c.lineTo(X(x), Y(s * wall(x)));
      c.lineTo(X(17.5), Y(s * 12)); c.closePath(); c.fillStyle = rgba(col, 0.1); c.fill();
      c.strokeStyle = rgba(col, 0.5); c.lineWidth = 1; c.setLineDash([4, 4]); c.beginPath();
      for (let x = -17.5; x <= 17.5; x += 0.25) { const yy = Y(s * wall(x)); x === -17.5 ? c.moveTo(X(x), yy) : c.lineTo(X(x), yy); }
      c.stroke(); c.setLineDash([]);
    }
    const jig = k => 0.04 * Math.sin(t * 6 + k * 1.9);
    for (const s of M.pair ? [1, -1] : [1]) {
      c.strokeStyle = rgba(col, 0.85); c.lineWidth = 2.6; c.lineCap = 'round';
      for (const [i, j] of M.B) { const a = M.A[i], b = M.A[j]; c.beginPath(); c.moveTo(X(a.x), Y(s * a.y + jig(i))); c.lineTo(X(b.x), Y(s * b.y + jig(j))); c.stroke(); }
      c.lineCap = 'butt';
      M.A.forEach((a, k) => {
        const y = s * a.y + jig(k);
        if (a.el === 'O' || a.el === 'H') { c.fillStyle = qcol(a.q, 0.15); c.beginPath(); c.arc(X(a.x), Y(y), (a.el === 'O' ? 1.3 : 1.0) * S, 0, 6.283); c.fill(); }
        c.fillStyle = qcol(a.q); c.beginPath(); c.arc(X(a.x), Y(y), a.r * S, 0, 6.283); c.fill();
        text(a.el, X(a.x), Y(y) + 0.5, `600 ${a.el === 'H' ? 8 : 10}px "IBM Plex Sans", sans-serif`, '#fff');
        if (a.show && s === 1) text(fmtq(a.q), X(a.x) + a.r * S + 2, Y(y) - a.r * S + 1, '10px "IBM Plex Mono", monospace', a.q < 0 ? C.neg : C.pos, 'left');
      });
    }
    for (const l of M.L) text(l.t, X(l.x), Y(l.y), '600 12px "IBM Plex Sans", sans-serif', C.ink);
  }
  function drawWater(X, Y, S, x, y, ax, ay, alpha) {      // oxygen −0.83, hydrogens +0.42; (ax, ay): the way the oxygen faces
    if (alpha <= 0.01) return;
    const n = Math.hypot(ax, ay) || 1, ux = -ax / n, uy = -ay / n;
    c.globalAlpha = alpha;
    for (const s of [-1, 1]) {
      const cs = Math.cos(0.91), sn = Math.sin(0.91) * s, hx = x + (ux * cs - uy * sn) * 0.96, hy = y + (uy * cs + ux * sn) * 0.96;
      c.strokeStyle = rgba(C.a, 0.9); c.lineWidth = 2; c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(hx), Y(hy)); c.stroke();
      c.fillStyle = qcol(0.42); c.beginPath(); c.arc(X(hx), Y(hy), 0.36 * S, 0, 6.283); c.fill();
    }
    c.fillStyle = qcol(-0.83, 0.18); c.beginPath(); c.arc(X(x), Y(y), 1.4 * S, 0, 6.283); c.fill();
    c.fillStyle = qcol(-0.83); c.beginPath(); c.arc(X(x), Y(y), 0.62 * S, 0, 6.283); c.fill();
    c.globalAlpha = 1;
  }
  function drawIon(X, Y, S, sp, x, y, alpha = 1, shell = 0, spin = 0) {
    if (shell > 0.01) for (let k = 0; k < 6; k++) {
      const a = spin + k * Math.PI / 3 + Math.PI / 6, d = HYD[sp] + (1 - shell) * 3, wx = x + Math.cos(a) * d, wy = y + Math.sin(a) * d;
      sp === 'cl' ? drawWater(X, Y, S, wx, wy, wx - x, wy - y, shell * alpha) : drawWater(X, Y, S, wx, wy, x - wx, y - wy, shell * alpha);
    }
    c.globalAlpha = alpha;
    c.fillStyle = C[sp]; c.beginPath(); c.arc(X(x), Y(y), RION[sp] * S, 0, 6.283); c.fill();
    text(NAME[sp], X(x), Y(y) - 3, `700 ${sp === 'na' ? 12 : 14}px "IBM Plex Sans", sans-serif`, '#fff');
    text(sp === 'cl' ? '−1' : '+1', X(x), Y(y) + 8, '9px "IBM Plex Mono", monospace', '#fff');
    c.globalAlpha = 1;
  }
  function contacts(X, Y, atoms, sp, x, y, alpha) {        // dashed lines to the atoms holding the ion
    if (alpha <= 0.02) return;
    const want = sp === 'cl' ? (a => a.el === 'H' && a.q > 0) : (a => a.el === 'O');
    c.save(); c.setLineDash([4, 4]); c.lineWidth = 1.3;
    for (const a of atoms) {
      if (!want(a)) continue;
      const d = Math.hypot(a.x - x, a.y - y), reach = sp === 'cl' ? 2.9 : RION[sp] + 1.9;
      if (d > reach) continue;
      c.strokeStyle = rgba(C[sp], alpha * clamp((reach - d) / 0.5)); c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(a.x), Y(a.y)); c.stroke();
    }
    c.restore();
  }
  // scripted traffic, one clock per channel: K⁺ out in single file with water between; Na⁺ in, pausing at the
  // glutamates with two waters; Cl⁻ in, bare, through three sites
  function traffic(ch, t) {
    const out = [];
    if (ch === 'k') {
      const T = 1.6, cyc = Math.floor(t / T), f = ease(clamp((t / T - cyc) / 0.55));
      for (let j = cyc - 9; j <= cyc + 4; j++) {
        const u = cyc - j + f, x = u < 0 ? -7.5 + 5 * u : u <= 5 ? -7.5 + 3 * u : 7.5 + 5 * (u - 5);
        if (x < -18 || x > 18) continue;
        if ((j & 1) === 0) out.push({ sp: 'k', x, y: 0, shell: x < 0 ? 1 - clamp((x + 8.4) / 1.9) : clamp((x - 6.5) / 1.9) });
        else if (u >= 0 && u <= 5.2) out.push({ sp: 'w', x, y: 0, a: clamp(u * 4) * clamp((5.2 - u) * 3) });
      }
    } else if (ch === 'na') {
      const P = 3.4;
      for (let j = Math.floor(t / P) - 2; j <= Math.floor(t / P); j++) {
        const tau = (t - j * P) / (2 * P); if (tau < 0 || tau > 1) continue;
        let x, y = 0, shell = 1; const side = j & 1 ? -1 : 1;
        if (tau < 0.25) x = lerp(16.5, 6.2, ease(tau / 0.25));
        else if (tau < 0.35) { const f = ease((tau - 0.25) / 0.1); x = lerp(6.2, 2.9, f); y = side * 0.9 * f; shell = 1 - 0.66 * f; }
        else if (tau < 0.5) { x = 2.9; y = side * 0.9; shell = 0.34; }
        else if (tau < 0.75) { const f = ease((tau - 0.5) / 0.25); x = lerp(2.9, -6.6, f); y = side * 0.9 * (1 - f); shell = 0.34; }
        else if (tau < 0.85) { const f = ease((tau - 0.75) / 0.1); x = lerp(-6.6, -9, f); shell = 0.34 + 0.66 * f; }
        else x = lerp(-9, -17.5, ease((tau - 0.85) / 0.15));
        out.push({ sp: 'na', x, y, shell, a: clamp((1 - tau) * 25) });
      }
    } else {
      const T = 1.9, cyc = Math.floor(t / T), f = ease(clamp((t / T - cyc) / 0.55));
      for (let j = cyc - 8; j <= cyc + 3; j++) {
        if (j & 1) continue;
        const u = cyc - j + f, x = u < 0 ? 7 - 5 * u : u <= 4 ? 7 - 2.9 * u : -4.6 - 5 * (u - 4);
        if (x < -18 || x > 18) continue;
        out.push({ sp: 'cl', x, y: 0, shell: x > 0 ? clamp((x - 6.4) / 1.9) : 1 - clamp((x + 8.6) / 1.9) });
      }
    }
    return out;
  }

  // ---------- a channel in detail ----------
  const PS = 17, PCY = 190, PTOP = 380;                   // the pore: px per Å, its centre line, where the plot starts
  const PX = x => W / 2 + x * PS, PY = y => PCY - y * PS;
  const maps = {};
  function potentialMap(ch) {                             // the potential of the drawn charges in the pore (Coulomb, ε = 4)
    const key = ch + C.neg + C.pos; if (maps[ch] && maps[ch].key === key) return maps[ch].img;
    const M = MODELS[ch], atoms = allAtoms(M), wall = lin(M.wall), w = W / 3, h = PTOP / 3;
    const off = document.createElement('canvas'); off.width = w; off.height = h; const o = off.getContext('2d'), img = o.createImageData(w, h);
    const neg = hexRGB(C.neg), pos = hexRGB(C.pos);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = (i * 3 + 1.5 - W / 2) / PS, y = (PCY - (j * 3 + 1.5)) / PS;
      if (Math.abs(y) > wall(x) - 0.2 || Math.abs(x) > 16) continue;
      let p = 0;
      for (const a of atoms) {
        p += a.q / Math.max(0.8, Math.hypot(x - a.x, y - a.y));
        if (M.pair) p += a.q / Math.max(0.8, Math.hypot(x - a.x, Math.hypot(y, a.y)));    // the two subunits out of this slice
      }
      const v = 332 * p / 4, f = clamp(Math.abs(v) / 25), col = v < 0 ? neg : pos, k = (j * w + i) * 4;
      img.data[k] = col[0]; img.data[k + 1] = col[1]; img.data[k + 2] = col[2]; img.data[k + 3] = 190 * f;
    }
    o.putImageData(img, 0, 0); maps[ch] = { key, img: off }; return off;
  }
  function channel(ctx, colors, ch, phi, t) {
    c = ctx; C = colors;
    const M = MODELS[ch], own = ch, other = ch === 'cl' ? 'na' : ch === 'k' ? 'na' : 'k';
    c.fillStyle = C.cyto; c.fillRect(0, 0, W / 2, PTOP); c.fillStyle = C.bath; c.fillRect(W / 2, 0, W / 2, PTOP);
    c.imageSmoothingEnabled = true; c.drawImage(potentialMap(ch), 0, 0, W, PTOP);
    drawChannel(M, PX, PY, PS, t);
    const atoms = allAtoms(M), ions = traffic(ch, phi);
    for (const p of ions) {
      if (p.sp === 'w') { drawWater(PX, PY, PS, p.x, p.y, 0.3, 1, p.a); continue; }
      contacts(PX, PY, atoms, p.sp, p.x, p.y, (1 - p.shell) * (p.a ?? 1));
      drawIon(PX, PY, PS, p.sp, p.x, p.y, p.a ?? 1, p.shell, 0.2 * Math.sin(t + p.x));
    }
    for (const [n, sub, x] of M.sites) subText(n, sub, PX(x), PY(M.pair ? -9.4 : -8.2), 12, C.muted);
    text('INTRACELLULAR', 10, PTOP - 8, '600 12px "IBM Plex Sans", sans-serif', C.muted, 'left', 'bottom');
    text('EXTRACELLULAR', W - 10, PTOP - 8, '600 12px "IBM Plex Sans", sans-serif', C.muted, 'right', 'bottom');
    const sx = W / 2 - 2.5 * PS; c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.moveTo(sx, 20); c.lineTo(sx + 5 * PS, 20); c.stroke();
    text('5 Å', W / 2, 10, '12px "IBM Plex Mono", monospace', C.ink);
    // free energy along the same axis
    c.fillStyle = C.surface; c.fillRect(0, PTOP, W, H - PTOP);
    const top = PTOP + 10, ph = H - top - 22, gy = v => top + ph * (10 - v) / 16;          // −6 … +10 kcal/mol
    c.strokeStyle = C.line; c.lineWidth = 1;
    c.beginPath(); c.moveTo(PX(-16), gy(0)); c.lineTo(PX(16), gy(0)); c.stroke();
    for (const [, , x] of M.sites) { c.beginPath(); c.moveTo(PX(x), top); c.lineTo(PX(x), top + ph); c.stroke(); }
    const curve = (f, col, wd) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); for (let x = -16; x <= 16; x += 0.1) { const y = gy(clamp(f(x), -6, 10)); x === -16 ? c.moveTo(PX(x), y) : c.lineTo(PX(x), y); } c.stroke(); };
    curve(G[ch][other], C[other], 2); curve(G[ch][own], C[own], 3);
    for (const p of ions) if (p.sp === own && Math.abs(p.x) < 16) { c.fillStyle = C[own]; c.beginPath(); c.arc(PX(p.x), gy(G[ch][own](p.x)), 5, 0, 6.283); c.fill(); }
    // direct labels at the curves' right ends, the axis
    const lab = (sp, dy) => text(NAME[sp], PX(16) + 8, gy(G[ch][sp](16)) + dy, '700 13px "IBM Plex Sans", sans-serif', C[sp], 'left');
    const sep = G[ch][other](12) - G[ch][own](12);
    lab(own, sep > 1 ? 0 : 8); lab(other, sep > 1 ? 0 : -8);
    for (const v of [-5, 0, 5, 10]) text((v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), PX(-16) - 6, gy(v), '11px "IBM Plex Mono", monospace', C.muted, 'right');
    c.save(); c.translate(PX(-16) - 40, gy(2)); c.rotate(-Math.PI / 2); text('G (kcal/mol)', 0, 0, '11px "IBM Plex Sans", sans-serif', C.muted); c.restore();
  }

  // ---------- one K⁺ binding site in 3D ----------
  const siteState = { pos: 0 };
  function site(ctx, colors, t, dt, ion) {
    c = ctx; C = colors;
    const S = 46, cx = 320, cy = H / 2 + 40;
    c.fillStyle = C.surface; c.fillRect(0, 0, W, H);
    const yaw = t * 0.35, tilt = 0.42;
    const P = (x, y, z) => { const x1 = x * Math.cos(yaw) - y * Math.sin(yaw), y1 = x * Math.sin(yaw) + y * Math.cos(yaw);
      const y2 = y1 * Math.cos(tilt) - z * Math.sin(tilt), z2 = y1 * Math.sin(tilt) + z * Math.cos(tilt); return { x: cx + x1 * S, y: cy - z2 * S, d: y2 }; };
    const atoms = [];                                      // two rings of four carbonyls, 3 Å apart along the pore, the second turned 45°
    for (const [z, rot] of [[1.5, 0], [-1.5, Math.PI / 4]]) for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI / 2, r = 2.36;
      atoms.push({ el: 'O', q: -0.51, x: r * Math.cos(a), y: r * Math.sin(a), z });
      atoms.push({ el: 'C', q: 0.51, x: (r + 1.23) * Math.cos(a), y: (r + 1.23) * Math.sin(a), z });
    }
    siteState.pos += ((ion === 'na' ? 1.5 : 0) - siteState.pos) * clamp(dt * 3);       // Na⁺ slides into one ring's plane
    const io = { x: 0, y: 0, z: siteState.pos }, ip = P(io.x, io.y, io.z);
    for (let i = 0; i < atoms.length; i += 2) { const o = P(atoms[i].x, atoms[i].y, atoms[i].z), q = P(atoms[i + 1].x, atoms[i + 1].y, atoms[i + 1].z);
      c.strokeStyle = rgba(C.k, 0.7); c.lineWidth = 4; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(q.x, q.y); c.stroke(); }
    let n = 0, dsum = 0;
    for (const a of atoms) if (a.el === 'O') {
      const d = Math.hypot(a.x - io.x, a.y - io.y, a.z - io.z), ok = d < RION[ion] + 1.55, p = P(a.x, a.y, a.z);
      c.save(); c.setLineDash([4, 4]); c.lineWidth = 1.5; c.strokeStyle = rgba(C[ion], ok ? 0.9 : 0.15); c.beginPath(); c.moveTo(ip.x, ip.y); c.lineTo(p.x, p.y); c.stroke(); c.restore();
      if (ok) { n++; dsum += d; }
    }
    const items = atoms.map(a => ({ a, p: P(a.x, a.y, a.z) })).concat([{ p: ip }]).sort((u, v) => v.p.d - u.p.d);
    for (const it of items) {
      const p = it.p, k = 1 + p.d * 0.06;
      if (!it.a) { c.fillStyle = C[ion]; c.beginPath(); c.arc(p.x, p.y, RION[ion] * S * k, 0, 6.283); c.fill(); text(NAME[ion], p.x, p.y, '700 22px "IBM Plex Sans", sans-serif', '#fff'); continue; }
      c.fillStyle = qcol(it.a.q); c.beginPath(); c.arc(p.x, p.y, (it.a.el === 'O' ? 0.62 : 0.55) * S * k, 0, 6.283); c.fill();
      text(it.a.el, p.x, p.y, '600 13px "IBM Plex Sans", sans-serif', '#fff');
      if (it.a.el === 'O' && p.d < -1) text('−0.51', p.x + 0.7 * S, p.y - 0.5 * S, '11px "IBM Plex Mono", monospace', C.neg, 'left');
    }
    const bx = 620, by = 150;
    text(`${NAME[ion]} in site S2`, bx, by, '600 16px "IBM Plex Sans", sans-serif', C.ink, 'left');
    text(`${n} oxygens touching, at ${(n ? dsum / n : 0).toFixed(1)} Å`, bx, by + 28, '14px "IBM Plex Sans", sans-serif', C.ink, 'left');
    text(`In water: ${ion === 'k' ? '6–8 waters at 2.8 Å' : '5–6 waters at 2.4 Å'}`, bx, by + 52, '14px "IBM Plex Sans", sans-serif', C.muted, 'left');
    text('Cost to strip the water (kJ/mol)', bx, by + 106, '600 13px "IBM Plex Sans", sans-serif', C.ink, 'left');
    [['k', 295], ['na', 365]].forEach(([sp, v], i) => {
      const y = by + 130 + i * 34, w = v / 400 * 240;
      c.globalAlpha = sp === ion ? 1 : 0.35; c.fillStyle = C[sp]; c.fillRect(bx + 36, y, w, 20); c.globalAlpha = 1;
      text(NAME[sp], bx, y + 10, '13px "IBM Plex Sans", sans-serif', C.ink, 'left');
      text(String(v), bx + 42 + w, y + 10, '12px "IBM Plex Mono", monospace', C.ink, 'left');
    });
  }

  // ---------- the Na⁺/K⁺ pump in detail ----------
  // The binding pocket after the crystal structures (Shinoda et al. 2009, K⁺-bound E2; Kanai et al. 2013, Na⁺-bound E1):
  // sites I and II take either Na⁺ or K⁺; site III takes only Na⁺. Positions are schematic, contacts at about 2.4 Å.
  const SITES = { I: [-2.2, 1.0], II: [2.2, 1.0], III: [0, -2.4] };
  const RESID = [                                          // label, oxygens [x, y, q], kind
    ['E779', [[-4.4, 1.6], [-4.2, 0.0]], 'coo'], ['D804', [[-0.7, 2.6], [0.7, 2.6]], 'coo'], ['D808', [[-0.7, -0.3], [0.7, -0.3]], 'coo', [0, 0.75], [0, 1.75]],   // in the middle of the pocket: its carbon and label set by hand
    ['S775', [[-2.4, -1.4]], 'oh'], ['E327', [[4.4, 0.6], [3.6, -0.9]], 'coo'], ['V322', [[1.4, 3.3]], 'co'], ['A323', [[2.9, 3.4]], 'co'],
    ['V325', [[4.1, 2.6]], 'co'], ['Y771', [[-1.6, -3.9]], 'oh'], ['T774', [[1.8, -3.6]], 'oh'], ['Q923', [[0.2, -4.7]], 'co'], ['D926', [[2.3, -1.9], [3.3, -1.2]], 'coo'],
  ];
  const QO = { coo: -0.76, oh: -0.66, co: -0.51 }, QC = { coo: 0.62, oh: 0.14, co: 0.51 };
  const CYCLE = [['E1', 'open to the cytoplasm', 0, 0.2], ['E1P', '3 Na⁺ shut in', 0.2, 0.34], ['E2P', 'open to the bath', 0.34, 0.7], ['E2', '2 K⁺ shut in', 0.7, 0.8], ['E1', 'open to the cytoplasm', 0.8, 1]];
  function occupancy(tau) {                                // which ion is in which site, and how present (0…1), matching the simple scene's timing
    const occ = [];
    const win = (a, b) => clamp((tau - a) / 0.04) * clamp((b - tau) / 0.04);
    ['I', 'II', 'III'].forEach((s, i) => { const a = 0.05 * i + 0.1, b = 0.4 + 0.045 * i; occ.push({ s, sp: 'na', f: win(a, b) }); });
    ['I', 'II'].forEach((s, j) => { const a = 0.63 + 0.06 * j, b = 0.85 + 0.05 * j; occ.push({ s, sp: 'k', f: win(a, b) }); });
    return occ.filter(o => o.f > 0.01);
  }
  function pump(ctx, colors, tau, t, st) {
    c = ctx; C = colors;
    c.fillStyle = C.surface; c.fillRect(0, 0, W, H);
    const S = 31, cx = 270, cy = 285, X = x => cx + x * S, Y = y => cy - y * S;
    // access: the two gates, from the simple scene's timing
    const gIn = tau < 0.2 ? 0 : tau < 0.27 ? (tau - 0.2) / 0.07 : tau < 0.8 ? 1 : tau < 0.85 ? 1 - (tau - 0.8) / 0.05 : 0;
    const gOut = tau < 0.34 ? 1 : tau < 0.4 ? 1 - (tau - 0.34) / 0.06 : tau < 0.7 ? 0 : tau < 0.75 ? (tau - 0.7) / 0.05 : 1;
    c.fillStyle = rgba(C.accent, 0.1); c.beginPath(); c.ellipse(cx, cy, 6.4 * S, 5.6 * S, 0, 0, 6.283); c.fill();
    c.strokeStyle = rgba(C.accent, 0.5); c.setLineDash([4, 4]); c.lineWidth = 1; c.stroke(); c.setLineDash([]);
    for (const [side, g, lab] of [[-1, gIn, 'INTRACELLULAR'], [1, gOut, 'EXTRACELLULAR']]) {
      const x0 = cx + side * 6.4 * S, open = 1 - g;
      c.strokeStyle = rgba(C.accent, 0.25 + 0.6 * open); c.lineWidth = 3 + 5 * open; c.beginPath(); c.moveTo(x0 - side * 0.2 * S, cy); c.lineTo(x0 + side * 0.9 * S, cy); c.stroke();
      text(open > 0.5 ? 'open' : 'shut', x0 + side * 0.4 * S, cy - 16, '600 11px "IBM Plex Sans", sans-serif', C.accent);
      text(lab, side < 0 ? 10 : cx + 6.6 * S, H - 10, '600 12px "IBM Plex Sans", sans-serif', C.muted, side < 0 ? 'left' : 'center', 'bottom');
    }
    const occ = occupancy(tau);
    // the residues: oxygen(s) facing the sites, the carbon behind, a stub out to the label
    const oxy = [];
    for (const [lab, os, kind, cHand, lHand] of RESID) {
      const mx = os.reduce((s, o) => s + o[0], 0) / os.length, my = os.reduce((s, o) => s + o[1], 0) / os.length, n = Math.hypot(mx, my + 0.6) || 1, ux = mx / n, uy = (my + 0.6) / n;
      const [cxa, cya] = cHand || [mx + ux * 1.25, my + uy * 1.25], [lx, ly] = lHand || [mx + ux * 2.9, my + uy * 2.9];
      c.strokeStyle = rgba(C.accent, 0.7); c.lineWidth = 3; c.lineCap = 'round';
      if (!cHand) { c.beginPath(); c.moveTo(X(cxa), Y(cya)); c.lineTo(X(mx + ux * 2.2), Y(my + uy * 2.2)); c.stroke(); }
      for (const o of os) { c.beginPath(); c.moveTo(X(cxa), Y(cya)); c.lineTo(X(o[0]), Y(o[1])); c.stroke(); }
      c.lineCap = 'butt';
      c.fillStyle = qcol(QC[kind]); c.beginPath(); c.arc(X(cxa), Y(cya), 0.5 * S, 0, 6.283); c.fill(); text('C', X(cxa), Y(cya), '600 10px "IBM Plex Sans", sans-serif', '#fff');
      os.forEach(o => {
        const j = 0.04 * Math.sin(t * 6 + o[0] * 3);
        c.fillStyle = qcol(QO[kind], 0.15); c.beginPath(); c.arc(X(o[0]), Y(o[1] + j), 0.95 * S, 0, 6.283); c.fill();
        c.fillStyle = qcol(QO[kind]); c.beginPath(); c.arc(X(o[0]), Y(o[1] + j), 0.55 * S, 0, 6.283); c.fill(); text('O', X(o[0]), Y(o[1] + j), '600 10px "IBM Plex Sans", sans-serif', '#fff');
        oxy.push({ x: o[0], y: o[1] });
      });
      text(fmtq(QO[kind]), X(os[0][0]) + 0.6 * S, Y(os[0][1]) - 0.6 * S, '10px "IBM Plex Mono", monospace', C.neg, 'left');
      text(lab, X(lx), Y(ly), '600 12px "IBM Plex Sans", sans-serif', C.ink);
    }
    for (const [s, [x, y]] of Object.entries(SITES)) { c.strokeStyle = C.line; c.lineWidth = 1; c.setLineDash([2, 3]); c.beginPath(); c.arc(X(x), Y(y), 1.5 * S, 0, 6.283); c.stroke(); c.setLineDash([]);
      if (!occ.some(o => o.s === s)) text(s, X(x), Y(y), '600 13px "IBM Plex Mono", monospace', C.muted); }
    for (const o of occ) {
      const [x, y] = SITES[o.s];
      c.save(); c.setLineDash([4, 4]); c.lineWidth = 1.3;
      for (const a of oxy) { const d = Math.hypot(a.x - x, a.y - y); if (d > 2.7) continue; c.strokeStyle = rgba(C[o.sp], 0.9 * o.f); c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(a.x), Y(a.y)); c.stroke(); }
      c.restore();
      c.globalAlpha = o.f; c.fillStyle = C[o.sp]; c.beginPath(); c.arc(X(x), Y(y), RION[o.sp] * S, 0, 6.283); c.fill();
      text(NAME[o.sp], X(x), Y(y), '700 14px "IBM Plex Sans", sans-serif', '#fff'); c.globalAlpha = 1;
    }
    // the reaction cycle (Post–Albers)
    const rx = 735, ry = 185, rr = 66;
    c.strokeStyle = C.line; c.lineWidth = 1.5; c.beginPath(); c.arc(rx, ry, rr, 0, 6.283); c.stroke();
    const now = CYCLE.findIndex(s => tau >= s[2] && tau < s[3]);
    CYCLE.slice(0, 4).forEach(([n, d], i) => {
      const a = -Math.PI / 2 + i * Math.PI / 2, x = rx + rr * Math.cos(a), y = ry + rr * Math.sin(a), on = now === i || (now === 4 && i === 0);
      c.fillStyle = on ? C.accent : C.surface; c.strokeStyle = C.accent; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 22, 0, 6.283); c.fill(); c.stroke();
      text(n, x, y, '700 12px "IBM Plex Mono", monospace', on ? C.surface : C.ink);
      const dx = Math.cos(a), dy = Math.sin(a);
      text(d, x + dx * 34, y + dy * 34 + (Math.abs(dx) > 0.5 ? 0 : dy * 4), '12px "IBM Plex Sans", sans-serif', on ? C.ink : C.muted, dx > 0.5 ? 'left' : dx < -0.5 ? 'right' : 'center');
    });
    const along = 2 * Math.PI * tau - Math.PI / 2; c.fillStyle = C.ink; c.beginPath(); c.arc(rx + rr * Math.cos(along), ry + rr * Math.sin(along), 4, 0, 6.283); c.fill();
    // the energy budget per cycle, from the simulation's concentrations and V_m
    const s = st ? st() : null; if (!s) return;
    const RT = 8.314e-3 * (s.T + 273.15), F = 96.485, vm = s.vm / 1000;
    const wNa = 3 * (RT * Math.log(Math.max(s.cout[1], 0.1) / Math.max(s.cin[1], 0.1)) - F * vm);
    const wK = 2 * (RT * Math.log(Math.max(s.cin[0], 0.1) / Math.max(s.cout[0], 0.1)) + F * vm);
    const ATP = 57, bx = 600, by = 330, sc = 190 / 70;
    text('Energy per cycle (kJ/mol)', bx, by, '600 13px "IBM Plex Sans", sans-serif', C.ink, 'left');
    const rows = [['3 Na⁺ out', wNa, C.na], ['2 K⁺ in', wK, C.k], ['Total work', wNa + wK, C.ink], ['From 1 ATP', ATP, C.accent]];
    const x0 = bx + 92;
    c.strokeStyle = C.line; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, by + 16); c.lineTo(x0, by + 16 + rows.length * 30); c.stroke();
    rows.forEach(([n, v, col], i) => {
      const y = by + 22 + i * 30, w = v * sc;
      c.fillStyle = col; c.globalAlpha = i === 2 ? 0.75 : 1; c.fillRect(w < 0 ? x0 + w : x0, y, Math.abs(w), 18); c.globalAlpha = 1;
      text(n, bx, y + 9, '13px "IBM Plex Sans", sans-serif', C.ink, 'left');
      text((v < 0 ? '−' : '') + Math.abs(v).toFixed(1), (w < 0 ? x0 : x0 + w) + 6, y + 9, '12px "IBM Plex Mono", monospace', C.ink, 'left');
    });
    text(`${Math.round(100 * (wNa + wK) / ATP)}% of the ATP's energy goes into the gradients`, bx, by + 22 + rows.length * 30 + 14, '12px "IBM Plex Sans", sans-serif', C.muted, 'left');
  }

  // ---------- the bilayer as a capacitor ----------
  // A 20 × 20 nm patch, edge-on. Each excess ion is a Gaussian charge cloud; the excess charge on each side sits in a
  // Gaussian layer about a Debye length from the membrane; the membrane's permittivity changes smoothly (erf) from 2.5
  // in the core to 80 in water. Field = the layers' mean field (1D Poisson) + each ion's own field, screened by the
  // electrolyte. Field lines start on the excess cations and end on the excess anions, so their density follows the field.
  const LD = 0.8, CORE = 1.3, EDGE = 0.35, HEAD = 2.0, PATCH = 20, SIG = 0.3, LAYER = HEAD + LD, KC = 1.44;
  const epsAt = x => 2.5 + 77.5 * (1 - 0.5 * (erf((x + CORE) / EDGE) - erf((x - CORE) / EDGE)));
  const gauss = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
  const X1 = []; for (let x = -10; x <= 10.0001; x += 0.02) X1.push(x);
  function solve1D(sigma) {                               // σ (e/nm²) on the extracellular layer, −σ on the intracellular one
    const rho = X1.map(x => sigma * (gauss(x, LAYER, LD * 0.7) - gauss(x, -LAYER, LD * 0.7)));
    let D = 0; const E = rho.map((r, i) => { D += r * 0.02; return 18.095 * D / epsAt(X1[i]); });   // Gauss: εE = ∫ρ (e/ε0 = 18.1 V·nm)
    let p = 0; const phi = E.map(e => (p -= e * 0.02, p)), off = phi[phi.length - 1];
    return { rho, E, phi: phi.map(v => v - off) };
  }
  const dPhiUnit = (u => u.phi[0] - u.phi[u.phi.length - 1])(solve1D(1));               // φ_in − φ_out per unit σ
  const CAP = { ions: [], vm: null, scale: 0, sol: null, grid: null, frame: 0 };
  const layerX = side => { let x; do { x = side * LAYER + (Math.random() + Math.random() + Math.random() - 1.5) * LD * 1.4; } while (Math.abs(x) < HEAD + 0.1); return x; };
  function syncIons(vm, scale) {                          // as many excess ions as the charge on the membrane, adding and removing as V_m moves
    const sigma = (vm / 1000) / dPhiUnit, n = Math.round(Math.abs(sigma) * PATCH * PATCH * scale), sgn = sigma >= 0 ? 1 : -1;
    if (CAP.scale !== scale || (CAP.ions.length && CAP.ions[0].side * (CAP.ions[0].q) !== sgn)) CAP.ions = [];
    const pos = CAP.ions.filter(i => i.q > 0), neg = CAP.ions.filter(i => i.q < 0);
    while (pos.length > n) pos.pop(); while (neg.length > n) neg.pop();
    while (pos.length < n) pos.push({ q: 1, side: sgn, x: layerX(sgn), y: (Math.random() - 0.5) * PATCH });
    while (neg.length < n) neg.push({ q: -1, side: -sgn, x: layerX(-sgn), y: (Math.random() - 0.5) * PATCH });
    CAP.ions = pos.concat(neg); CAP.scale = scale;
    if (CAP.vm !== vm) { CAP.sol = solve1D(sigma); CAP.vm = vm; }
  }
  function ionField(px, py, ion) {                        // a Gaussian charge cloud's field, screened (Debye), only in water
    let ex = 0, ey = 0;
    for (const dy of [-PATCH, 0, PATCH]) {
      const rx = px - ion.x, ry = py - ion.y - dy, r = Math.hypot(rx, ry); if (r > 3.5) continue;
      const g = erf(r / (Math.SQRT2 * SIG)) - Math.sqrt(2 / Math.PI) * (r / SIG) * Math.exp(-r * r / (2 * SIG * SIG));
      const m = KC * ion.q / (80 * Math.max(r, 0.05) ** 3) * g * Math.exp(-r / LD) * (1 + r / LD);
      ex += m * rx; ey += m * ry;
    }
    const wet = clamp((Math.abs(px) - CORE) / (2 * EDGE) + 0.5);
    return [ex * wet, ey * wet];
  }
  const meanE = x => CAP.sol.E[clamp(Math.round((x + 10) / 0.02), 0, X1.length - 1)];
  const fieldAt = (x, y) => { let ex = meanE(x), ey = 0; for (const ion of CAP.ions) { const [a, b] = ionField(x, y, ion); ex += a; ey += b; } return [ex, ey]; };
  const GN = 90;
  function cap(ctx, colors, t, dt, st, scale) {
    c = ctx; C = colors;
    const s = st ? st() : { vm: -70 }, vm = Math.round(s.vm);
    syncIons(vm, scale);
    const VW = 540, S = VW / PATCH, X = x => VW / 2 + x * S, Y = y => H / 2 - y * S;
    c.fillStyle = C.surface; c.fillRect(0, 0, W, H);
    const kick = Math.sqrt(dt) * 0.9;                     // the ions wander: Brownian along the membrane, held near their layer across it
    for (const ion of CAP.ions) {
      ion.x += (ion.side * LAYER - ion.x) * dt * 0.5 + (Math.random() - 0.5) * kick; if (Math.abs(ion.x) < HEAD + 0.1) ion.x = ion.side * (HEAD + 0.1);
      ion.y += (Math.random() - 0.5) * kick * 2; ion.y = ((ion.y + PATCH * 1.5) % PATCH) - PATCH / 2;
    }
    if (!CAP.grid || CAP.frame++ % 2 === 0) { CAP.grid = []; for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) CAP.grid.push(fieldAt(-10 + 20 * (i + 0.5) / GN, 10 - 20 * (j + 0.5) / GN)); }
    if (!CAP.off) { CAP.off = document.createElement('canvas'); CAP.off.width = CAP.off.height = GN; CAP.img = CAP.off.getContext('2d').createImageData(GN, GN); }
    const acc = hexRGB(C.accent), d = CAP.img.data;
    for (let k = 0; k < GN * GN; k++) { const [ex, ey] = CAP.grid[k], f = clamp((Math.log10(Math.hypot(ex, ey) + 1e-6) + 3.3) / 2.2); d[4 * k] = acc[0]; d[4 * k + 1] = acc[1]; d[4 * k + 2] = acc[2]; d[4 * k + 3] = 200 * f; }
    CAP.off.getContext('2d').putImageData(CAP.img, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(CAP.off, 0, 0, VW, H);
    // the membrane, drawn as its permittivity: oil fading smoothly into water, head groups as a soft band
    const na = hexRGB(C.na);
    for (let px = 0; px < VW; px += 2) { const oil = 1 - (epsAt((px - VW / 2) / S) - 2.5) / 77.5; if (oil > 0.01) { c.fillStyle = `rgba(${na},${0.26 * oil})`; c.fillRect(px, 0, 2, H); } }
    for (const sx of [-1, 1]) { const a = X(sx * (CORE + 0.1)), b = X(sx * (HEAD + 0.4)), g = c.createLinearGradient(a, 0, b, 0);
      g.addColorStop(0, rgba(C.a, 0)); g.addColorStop(0.5, rgba(C.a, 0.3)); g.addColorStop(1, rgba(C.a, 0)); c.fillStyle = g; c.fillRect(Math.min(a, b), 0, Math.abs(b - a), H); }
    // field lines: six from each excess cation, followed (bilinear on the grid) until they reach an anion
    const at = (x, y) => { const fi = clamp((x + 10) / 20 * GN - 0.5, 0, GN - 1.001), fj = clamp((10 - y) / 20 * GN - 0.5, 0, GN - 1.001), i = fi | 0, j = fj | 0, u = fi - i, v = fj - j, g = CAP.grid;
      const a = g[j * GN + i], b = g[j * GN + i + 1], e = g[(j + 1) * GN + i], f = g[(j + 1) * GN + i + 1];
      return [(1 - u) * (1 - v) * a[0] + u * (1 - v) * b[0] + (1 - u) * v * e[0] + u * v * f[0], (1 - u) * (1 - v) * a[1] + u * (1 - v) * b[1] + (1 - u) * v * e[1] + u * v * f[1]]; };
    const anions = CAP.ions.filter(i => i.q < 0);
    c.strokeStyle = rgba(C.ink, 0.5); c.lineWidth = 1.1;
    for (const ion of CAP.ions) if (ion.q > 0) for (let k = 0; k < 6; k++) {
      const a0 = k * Math.PI / 3 + 0.5; let x = ion.x + Math.cos(a0) * SIG * 1.6, y = ion.y + Math.sin(a0) * SIG * 1.6;
      c.beginPath(); c.moveTo(X(x), Y(y));
      for (let n = 0; n < 500; n++) {
        const [ex, ey] = at(x, y), m = Math.hypot(ex, ey); if (m < 4e-4) break;   // out in the water, where the counter-ions have screened it away
        x += ex / m * 0.06; y += ey / m * 0.06; if (Math.abs(x) > 9.9) break;
        if (Math.abs(y) > 10) { y -= Math.sign(y) * 20; c.moveTo(X(x), Y(y)); } else c.lineTo(X(x), Y(y));   // the patch repeats along the membrane
        if (anions.some(b => Math.hypot(b.x - x, b.y - y) < SIG * 1.2)) break;
      }
      c.stroke();
    }
    // the ions, as Gaussian clouds out to 3σ
    if (!CAP.spr || CAP.sprKey !== C.pos + C.neg) { CAP.sprKey = C.pos + C.neg; CAP.spr = [C.pos, C.neg].map(col => { const o = document.createElement('canvas'); o.width = o.height = 64; const g = o.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      for (let k = 0; k <= 8; k++) gr.addColorStop(k / 8, rgba(col, Math.exp(-((k / 8 * 3) ** 2) / 2))); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return o; }); }
    const r = SIG * 3 * S;
    for (const ion of CAP.ions) c.drawImage(CAP.spr[ion.q > 0 ? 0 : 1], X(ion.x) - r, Y(ion.y) - r, 2 * r, 2 * r);
    text('INTRACELLULAR', 10, H - 10, '600 12px "IBM Plex Sans", sans-serif', C.muted, 'left', 'bottom');
    text('EXTRACELLULAR', VW - 10, H - 10, '600 12px "IBM Plex Sans", sans-serif', C.muted, 'right', 'bottom');
    c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); c.moveTo(X(-2.5), 22); c.lineTo(X(2.5), 22); c.stroke();
    text('5 nm', X(0), 12, '12px "IBM Plex Mono", monospace', C.ink);
    // the excess charge density and the potential, across the same patch
    const P0 = VW + 50, PW = W - P0 - 24, PXX = x => P0 + (x + 10) / 20 * PW;
    const rows = [['ρ', CAP.sol.rho, 'e/nm³', C.pos], ['φ', CAP.sol.phi.map(v => v * 1000), 'mV', C.accent]];
    rows.forEach(([n, ys, unit, col], i) => {
      const y0 = 56 + i * 232, RH = 200, lo = Math.min(0, ...ys), hi = Math.max(0, ...ys), sp = hi - lo || 1, YY = v => y0 + RH - (v - lo) / sp * RH;
      c.strokeStyle = C.line; c.lineWidth = 1; c.strokeRect(P0, y0, PW, RH);
      if (lo < 0 && hi > 0) { c.beginPath(); c.moveTo(P0, YY(0)); c.lineTo(P0 + PW, YY(0)); c.stroke(); }
      const oil = c.createLinearGradient(PXX(-HEAD), 0, PXX(HEAD), 0);
      oil.addColorStop(0, rgba(C.na, 0)); oil.addColorStop(0.5, rgba(C.na, 0.18)); oil.addColorStop(1, rgba(C.na, 0)); c.fillStyle = oil; c.fillRect(PXX(-HEAD), y0, PXX(HEAD) - PXX(-HEAD), RH);
      c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); ys.forEach((v, k) => k ? c.lineTo(PXX(X1[k]), YY(v)) : c.moveTo(PXX(X1[k]), YY(v))); c.stroke();
      text(n, P0 - 10, y0 + RH / 2, '600 15px "IBM Plex Sans", sans-serif', C.ink, 'right');
      const f = v => (Math.abs(v) < 0.1 ? v.toFixed(3) : v.toFixed(0)).replace('-', '−');
      text(f(hi) + ' ' + unit, P0 + PW - 4, y0 + 4, '11px "IBM Plex Mono", monospace', C.muted, 'right', 'top');
      text(f(lo), P0 + PW - 4, y0 + RH - 4, '11px "IBM Plex Mono", monospace', C.muted, 'right', 'bottom');
    });
    text('−10 nm', P0, 56 + 2 * 232 - 22, '11px "IBM Plex Mono", monospace', C.muted, 'left', 'top');
    text('+10 nm', P0 + PW, 56 + 2 * 232 - 22, '11px "IBM Plex Mono", monospace', C.muted, 'right', 'top');
  }

  window.CloseupDetail = { channel, site, pump, cap, zoom: { channel: PS, site: 46, pump: 31, cap: 540 / 200 } };   // px per Å
})();
