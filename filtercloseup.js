/* Close-up of one channel's selectivity filter, at the scale of single atoms (about 120× the simulation at 1×).
It opens over a canvas (the lesson's membrane cartoon) and closes back to it:
  FilterCloseup.open(box, 'k' | 'na' | 'cl' | 'pump' | 'cap', { running: () => bool, flux: ch => number, pumping: () => bool, speed: () => number,
                    state: () => ({ vm, T, cin, cout }), onClose: () => {} })
'More detail' swaps in closeupdetail.js's views; 'cap' (the bilayer) has only that one.
flux gives the net flow through one channel of that kind, outward positive, scaled so a resting neuron's K⁺ channel
gives about 0.1. It sets how fast and which way the ions go through their own channel: they stop at the ion's
equilibrium potential and turn around past it. Without flux the scenes run at their scripted pace. speed is the
simulation's Speed relative to its default; every scene runs that much faster or slower.
box is the element that canvas sits in (position: relative); the close-up covers it, with its own small
toolbar: ← Membrane (or Escape) closes it, and two switches pick the channel and the ions arriving at it.

Motion is scripted, not simulated: each scene shows one step of how a filter picks its ion. Sizes are real:
bare ion radii (K⁺ 1.38, Na⁺ 1.02 Å), water and protein oxygens as space-filling balls. Geometry follows KcsA
(K⁺: four sites, each a cage of eight carbonyl oxygens) and NavAb (Na⁺: a wider filter with a ring of four
glutamates). The page's How to read and Caveats say so for students. */
(() => {
  const W = 960, H = 540, S = 28;                        // canvas units; px per Å
  const X = x => W / 2 + x * S, Y = y => H / 2 - y * S;
  const R = { k: 1.38, na: 1.02, cl: 1.81, w: 1.4, o: 1.3 };       // Å: bare ion radii; water and oxygen as space-filling balls
  const HYD = { k: 2.8, na: 2.4, cl: 3.2 };                       // ion–water oxygen distance, Å
  const NAME = { k: 'K⁺', na: 'Na⁺', cl: 'Cl⁻' }, OTHER = { k: 'na', na: 'k', cl: 'na' };   // each channel's own ion, and the one it turns away
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = f => f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f);
  const lerp = (a, b, f) => a + (b - a) * f;
  const rgba = (hex, a) => { const n = parseInt(hex.replace('#', ''), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  let C = null;
  const readColors = () => C = { line: css('--line'), accent: css('--accent'), cl: css('--cl'), pos: css('--pos'), k: css('--k'), na: css('--na'), neg: css('--neg'), a: css('--a'), ink: css('--ink'), muted: css('--muted'), surface: css('--surface'), cyto: css('--cyto'), bath: css('--bath') };

  const style = document.createElement('style');
  style.textContent = `
    .fcu{position:absolute;inset:0;z-index:3;background:var(--bg);border-radius:6px;overflow:hidden}
    .fcu canvas{display:block;width:100%;height:100%;object-fit:contain;cursor:default}
    .fcu.below canvas{box-sizing:border-box;padding-top:38px}   /* these views have labels at the top: keep them clear of the toolbar */
    .fcu-bar{position:absolute;top:8px;right:8px;display:flex;align-items:center;gap:6px;padding:3px;border:1px solid var(--line);border-radius:7px;
      background:color-mix(in srgb,var(--surface) 88%,transparent);font-size:12.5px;white-space:nowrap}
    .fcu-bar button{all:unset;box-sizing:border-box;height:24px;padding:0 8px;display:flex;align-items:center;border:1px solid var(--line);border-radius:5px;
      background:var(--surface);color:var(--muted);cursor:pointer;font-weight:600}
    .fcu-bar button:hover{color:var(--ink);border-color:var(--muted)}
    .fcu-bar button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
    .fcu-bar button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--surface)}
    .fcu-bar .seg{display:flex;gap:2px} .fcu-bar [hidden]{display:none} .fcu-bar.two{top:44px;left:8px;right:auto} .fcu-bar.two:not(:has(> :not([hidden]))){display:none}
    .fcu.xp-open canvas{object-position:right center} .fcu.xp-open .fcu-bar.two{left:326px}   /* the Explain card is on the left */
    @container xp (max-width:640px){.fcu .fcu-bar.two,.fcu.xp-open .fcu-bar.two{left:48px} .fcu .xp-btn{top:44px}}   /* narrow: the button goes under the toolbar */
    .fcu-bar .fcu-lab{color:var(--muted);margin-left:4px}
    .fcu-bar .z{color:var(--muted);font-family:var(--font-mono);padding:0 4px}`;
  document.head.appendChild(style);

  // ---------- channel geometry (Å; x along the pore, intracellular to the left) ----------
  const lin = pts => x => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return pts[pts.length - 1][1]; };
  const GEO = {
    k: { wall: lin([[-17, 4.6], [-12.5, 4.6], [-11, 6], [-8.2, 6], [-6.8, 3.1], [6.8, 3.1], [8.6, 7.6], [17, 7.6]]),
         planes: [-6, -3, 0, 3, 6], oy: 2.75 },
    na: { wall: lin([[-17, 4.6], [-12.5, 4.6], [-11, 6], [-7.5, 6], [-6, 4.3], [4.4, 4.3], [6.2, 7.6], [17, 7.6]]),
          planes: [-4, -1], oy: 3.9, glu: 3 },
  };
  const OX = {};
  for (const ch of ['k', 'na']) {                        // the protein oxygens in this slice
    const g = GEO[ch], out = [];
    g.planes.forEach(x => [1, -1].forEach(s => out.push({ x, y: s * g.oy, glu: false })));
    if (g.glu != null) [1, -1].forEach(s => [-0.62, 0.62].forEach(dx => out.push({ x: g.glu + dx, y: s * 3.5, glu: true })));
    OX[ch] = out;
  }

  // ---------- drawing ----------
  let ctx = null;
  function drawWater(x, y, ax, ay, alpha) {              // (ax, ay): the way the oxygen faces (toward its ion)
    if (alpha <= 0.01) return;
    const n = Math.hypot(ax, ay) || 1, ux = -ax / n, uy = -ay / n;
    ctx.globalAlpha = alpha;
    for (const s of [-1, 1]) {                           // hydrogens away from the ion, 104.5° apart
      const c = Math.cos(0.91), sn = Math.sin(0.91) * s;
      const hx = x + (ux * c - uy * sn) * 1.15, hy = y + (uy * c + ux * sn) * 1.15;
      ctx.fillStyle = C.surface; ctx.strokeStyle = C.muted; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(X(hx), Y(hy), 0.62 * S, 0, 6.283); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = rgba(C.neg, 0.28); ctx.strokeStyle = rgba(C.neg, 0.6); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(X(x), Y(y), R.w * S, 0, 6.283); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  function drawIon(sp, x, y, alpha = 1) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = C[sp]; ctx.beginPath(); ctx.arc(X(x), Y(y), R[sp] * S, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `700 ${sp === 'na' ? 17 : 22}px "IBM Plex Sans", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(NAME[sp], X(x), Y(y) + 1);
    ctx.globalAlpha = 1;
  }
  function drawHydrated(sp, x, y, shell, alpha = 1) {   // shell: per water, [angle, alpha, extra distance]
    for (const [a, al, dd] of shell) {
      const d = HYD[sp] + dd, wx = x + Math.cos(a) * d, wy = y + Math.sin(a) * d;
      if (sp === 'cl') drawWater(wx, wy, wx - x, wy - y, al * alpha);   // around an anion, water turns its hydrogens in
      else drawWater(wx, wy, x - wx, y - wy, al * alpha);
    }
    drawIon(sp, x, y, alpha);
  }
  const SIX = [0, 1, 2, 3, 4, 5].map(i => i * Math.PI / 3 + Math.PI / 6);
  const shedShell = (h, spin = 0) => SIX.map(a => [a + spin, h, (1 - h) * 3]);   // h: 1 fully wet … 0 bare

  function drawProtein(ch, t) {
    const g = GEO[ch], col = C[ch];
    ctx.fillStyle = C.cyto; ctx.fillRect(0, 0, W / 2, H);
    ctx.fillStyle = C.bath; ctx.fillRect(W / 2, 0, W / 2, H);
    for (const s of [1, -1]) {
      ctx.beginPath(); ctx.moveTo(X(-17.2), Y(s * 10));
      for (let x = -17.2; x <= 17.2; x += 0.2) ctx.lineTo(X(x), Y(s * g.wall(x)));
      ctx.lineTo(X(17.2), Y(s * 10)); ctx.closePath();
      ctx.fillStyle = C.surface; ctx.fill(); ctx.fillStyle = rgba(col, 0.2); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.beginPath();
      for (let x = -17.2; x <= 17.2; x += 0.2) { const yy = Y(s * g.wall(x)); x === -17.2 ? ctx.moveTo(X(x), yy) : ctx.lineTo(X(x), yy); }
      ctx.stroke();
    }
    // backbone: carbonyl carbons strung along each strand, each C=O pointing into the pore
    for (const s of [1, -1]) {
      const cy = s * (g.oy + 1.23);
      ctx.strokeStyle = rgba(col, 0.75); ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(X(g.planes[0] - 1.5), Y(cy));
      g.planes.forEach((x, i) => ctx.lineTo(X(x), Y(cy + s * (i % 2 ? 0.35 : 0))));
      ctx.lineTo(X(g.planes[g.planes.length - 1] + 1.5), Y(cy)); ctx.stroke();
      g.planes.forEach(x => {
        ctx.fillStyle = C.a; ctx.beginPath(); ctx.arc(X(x), Y(cy), 0.7 * S, 0, 6.283); ctx.fill();
        ctx.strokeStyle = C.a; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X(x), Y(cy)); ctx.lineTo(X(x), Y(s * g.oy)); ctx.stroke();
      });
    }
    if (g.glu != null) for (const s of [1, -1]) {          // glutamate side chains: a carboxylate reaching in from each wall
      ctx.strokeStyle = rgba(col, 0.75); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(X(g.glu), Y(s * 6.4)); ctx.lineTo(X(g.glu), Y(s * 4.45)); ctx.stroke();
      ctx.fillStyle = C.a; ctx.beginPath(); ctx.arc(X(g.glu), Y(s * 4.45), 0.7 * S, 0, 6.283); ctx.fill();
    }
    OX[ch].forEach((o, k) => {                              // a faint halo for the oxygen's size, a solid dot for the atom
      const y = o.y + 0.06 * Math.sin(t * 7 + k * 1.7);
      ctx.fillStyle = rgba(C.neg, 0.14); ctx.beginPath(); ctx.arc(X(o.x), Y(y), R.o * S, 0, 6.283); ctx.fill();
      ctx.fillStyle = C.neg; ctx.beginPath(); ctx.arc(X(o.x), Y(y), (o.glu ? 0.75 : 0.6) * S, 0, 6.283); ctx.fill();
    });
    if (g.glu != null) for (const s of [1, -1]) {
      ctx.fillStyle = '#fff'; ctx.font = '700 18px "IBM Plex Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('−', X(g.glu), Y(s * 3.5) + 1);
    }
  }
  function bonds(ch, sp, x, y, alpha = 1) {              // dashed lines from an ion to the protein oxygens touching it
    const reach = R[sp] + R.o + 0.9;
    ctx.save(); ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6;
    for (const o of OX[ch]) {
      const d = Math.hypot(o.x - x, o.y - y);
      if (d > reach) continue;
      ctx.strokeStyle = rgba(C[sp], alpha * clamp((reach - d) / 0.6));
      ctx.beginPath(); ctx.moveTo(X(x), Y(y)); ctx.lineTo(X(o.x), Y(o.y)); ctx.stroke();
    }
    ctx.restore();
  }
  function labels() {
    ctx.fillStyle = C.muted; ctx.font = '600 13px "IBM Plex Sans", sans-serif'; ctx.textBaseline = 'bottom';
    ctx.textAlign = 'left'; ctx.fillText('INTRACELLULAR', 12, H - 10);
    ctx.textAlign = 'right'; ctx.fillText('EXTRACELLULAR', W - 12, H - 10);
    const x0 = W / 2 - 2.5 * S;                            // 5 Å scale bar
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, H - 14); ctx.lineTo(x0 + 5 * S, H - 14); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.font = '13px "IBM Plex Mono", monospace'; ctx.fillText('5 Å', W / 2, H - 18);
  }

  // ---------- scenes ----------
  const hydK = x => x < 0 ? 1 - clamp((x + 8.4) / 1.9) : clamp((x - 6.5) / 1.9);
  function kThroughK(t) {                                  // K⁺ outward: bare K⁺ and water single file, one site per step
    const T = 1.5, c = Math.floor(t / T), f = ease(clamp((t / T - c) / 0.55));
    for (let j = c - 9; j <= c + 4; j++) {
      const u = c - j + f, isK = (j & 1) === 0;
      const x = u < 0 ? -7.5 + 5 * u : u <= 5 ? -7.5 + 3 * u : 7.5 + 5 * (u - 5);
      if (x < -18 || x > 18) continue;
      const y = (u < 0 || u > 5) ? 0.35 * Math.sin(t * 1.3 + j) : 0.05 * Math.sin(t * 9 + j);
      if (isK) { const h = hydK(x); bonds('k', 'k', x, y, 1 - h); drawHydrated('k', x, y, shedShell(h, 0.2 * Math.sin(t + x))); }
      else if (u >= -0.05 && u <= 5.3) drawWater(x, y, 0.3 * Math.sin(t * 2 + u), 1, clamp((u + 0.05) * 4) * clamp((5.3 - u) * 3));
    }
  }
  function naAtK(t) {                                      // Na⁺ at a K⁺ channel's outer mouth: keeps its water, leaves
    for (const [s, x] of [['k', 4.5], ['w', 1.5], ['k', -1.5], ['w', -4.5]]) {
      const y = 0.05 * Math.sin(t * 8 + x);
      if (s === 'k') { bonds('k', 'k', x, y); drawIon('k', x, y); } else drawWater(x, y, 0.3, 1, 1);
    }
    const P = 5, f = (t % P) / P, at = f >= 0.4 && f < 0.7;
    const x = f < 0.4 ? lerp(16.5, 10.4, ease(f / 0.4)) : at ? 10.4 + 0.25 * Math.sin((f - 0.4) * 40) : lerp(10.4, 16.5, ease((f - 0.7) / 0.3));
    const y = at ? 0.3 * Math.sin((f - 0.4) * 27) : 0;
    drawHydrated('na', x, y, SIX.map(a => [a + 0.3 * Math.sin(t), 1, at ? -0.15 * Math.cos(a) : 0]));
  }
  function naThroughNa(t) {                                // Na⁺ inward: sheds part of its water, pauses at the glutamates
    const P = 3.4;
    for (let j = Math.floor(t / P) - 2; j <= Math.floor(t / P); j++) {
      const tau = (t - j * P) / (2 * P);
      if (tau < 0 || tau > 1) continue;
      const side = j & 1 ? -1 : 1;
      let x, y = 0, h = 1;                                  // h: the waters other than fore and aft (1 kept … 0 shed)
      if (tau < 0.25) x = lerp(16.5, 6.6, ease(tau / 0.25));
      else if (tau < 0.35) { const f = ease((tau - 0.25) / 0.1); x = lerp(6.6, 3.35, f); y = side * 0.95 * f; h = 1 - f; }
      else if (tau < 0.5) { x = 3.35 + 0.08 * Math.sin(tau * 90); y = side * 0.95; h = 0; }
      else if (tau < 0.75) { const f = ease((tau - 0.5) / 0.25); x = lerp(3.35, -6.4, f); y = side * 0.95 * (1 - f); h = 0; }
      else if (tau < 0.85) { const f = ease((tau - 0.75) / 0.1); x = lerp(-6.4, -8.8, f); h = f; }
      else x = lerp(-8.8, -17.5, ease((tau - 0.85) / 0.15));
      const shell = SIX.filter(q => Math.abs(Math.cos(q)) < 0.9).map(q => [q, h, (1 - h) * 3]).concat([[0, 1, 0], [Math.PI, 1, 0]]);
      bonds('na', 'na', x, y);
      drawHydrated('na', x, y, shell, clamp((1 - tau) * 25));
    }
  }
  function kAtNa(t) {                                      // K⁺ from the intracellular side: sheds a little, fits badly, goes back
    const P = 5, f = (t % P) / P, at = f >= 0.4 && f < 0.7;
    const x = f < 0.4 ? lerp(-16.5, -7.9, ease(f / 0.4)) : at ? -7.9 + 0.3 * Math.sin((f - 0.4) * 40) : lerp(-7.9, -16.5, ease((f - 0.7) / 0.3));
    const tug = at ? 0.45 : 0;
    drawHydrated('k', x, 0, SIX.map(a => Math.cos(a) > 0.5 ? [a, 1 - tug, tug * 2] : [a, 1, 0]));
  }

  // ---------- the Cl⁻ channel (ClC) ----------
  // Three sites in a row (intracellular, central, extracellular). Cl⁻ sheds its water and is held by hydrogens with a slight
  // positive charge: backbone N–H groups, and the O–H of a serine and a tyrosine at the central site. A glutamate side
  // chain sits in the extracellular site and swings aside to let an ion through (Dutzler et al. 2002, 2003).
  const CL_SITES = [-3.5, 0, 3.5];
  const CL_H = [];                                        // the δ+ hydrogens lining the filter, with the atom each hangs from
  for (const x of CL_SITES) for (const s of [1, -1]) CL_H.push({ x, y: s * 2.9, py: s * 3.9, oh: x === 0 });
  OX.cl = CL_H.map(h => ({ x: h.x, y: h.y }));
  const clWall = lin([[-17, 5.6], [-8.5, 5.6], [-6.6, 3.5], [6.2, 3.5], [8, 7.6], [17, 7.6]]);
  function drawClProtein(t, gate) {                       // gate: 0 the glutamate in the extracellular site … 1 swung aside
    const col = C.cl;
    ctx.fillStyle = C.cyto; ctx.fillRect(0, 0, W / 2, H);
    ctx.fillStyle = C.bath; ctx.fillRect(W / 2, 0, W / 2, H);
    for (const s of [1, -1]) {
      ctx.beginPath(); ctx.moveTo(X(-17.2), Y(s * 10));
      for (let x = -17.2; x <= 17.2; x += 0.2) ctx.lineTo(X(x), Y(s * clWall(x)));
      ctx.lineTo(X(17.2), Y(s * 10)); ctx.closePath();
      ctx.fillStyle = C.surface; ctx.fill(); ctx.fillStyle = rgba(col, 0.2); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.beginPath();
      for (let x = -17.2; x <= 17.2; x += 0.2) { const yy = Y(s * clWall(x)); x === -17.2 ? ctx.moveTo(X(x), yy) : ctx.lineTo(X(x), yy); }
      ctx.stroke();
    }
    CL_H.forEach((h, k) => {                               // the atom (N, or O of an O–H) in the wall, its hydrogen pointing in
      const j = 0.05 * Math.sin(t * 7 + k * 1.3);
      ctx.strokeStyle = C.a; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X(h.x), Y(h.py + j)); ctx.lineTo(X(h.x), Y(h.y + j)); ctx.stroke();
      ctx.fillStyle = h.oh ? rgba(C.neg, 0.75) : C.a; ctx.beginPath(); ctx.arc(X(h.x), Y(h.py + j), 0.7 * S, 0, 6.283); ctx.fill();
      ctx.fillStyle = rgba(C.pos, 0.16); ctx.beginPath(); ctx.arc(X(h.x), Y(h.y + j), 1.0 * S, 0, 6.283); ctx.fill();
      ctx.fillStyle = C.pos; ctx.beginPath(); ctx.arc(X(h.x), Y(h.y + j), 0.42 * S, 0, 6.283); ctx.fill();
    });
    // the gating glutamate: a carboxylate (−) on a side chain from the upper wall
    const gx = lerp(3.5, 5.4, gate), gy = lerp(1.2, 5.0, gate), root = [5.6, 6.6];
    ctx.strokeStyle = rgba(col, 0.8); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(root[0]), Y(root[1])); ctx.lineTo(X(gx), Y(gy + 1.1)); ctx.stroke();
    for (const dx of [-0.62, 0.62]) {
      ctx.fillStyle = rgba(C.neg, 0.14); ctx.beginPath(); ctx.arc(X(gx + dx), Y(gy), R.o * S, 0, 6.283); ctx.fill();
      ctx.fillStyle = C.neg; ctx.beginPath(); ctx.arc(X(gx + dx), Y(gy), 0.75 * S, 0, 6.283); ctx.fill();
    }
    ctx.fillStyle = '#fff'; ctx.font = '700 18px "IBM Plex Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('−', X(gx), Y(gy) + 1);
  }
  const hydCl = x => x > 0 ? clamp((x - 6.4) / 1.9) : 1 - clamp((x + 8.6) / 1.9);
  function clPositions(phi) {                              // Cl⁻ inward, single file: extracellular site → central → intracellular
    const T = 1.8, c = Math.floor(phi / T), f = ease(clamp((phi / T - c) / 0.55)), out = [];
    for (let j = c - 8; j <= c + 3; j++) {
      if (j & 1) continue;                                   // every other slot: two Cl⁻ about 7 Å apart
      const u = c - j + f;
      const x = u < 0 ? 7 - 5 * u : u <= 4 ? 7 - 3.5 * u : -7 - 5 * (u - 4);
      if (x < -18 || x > 18) continue;
      out.push({ x, y: (u < 0 || u > 4) ? 0.35 * Math.sin(phi * 1.3 + j) : 0.05 * Math.sin(phi * 9 + j) });
    }
    return out;
  }
  function clScene(phi, t, own) {
    const ions = own ? clPositions(phi) : [];
    let gate = 0;
    if (own) for (const p of ions) gate = Math.max(gate, clamp(1 - Math.abs(p.x - 4.6) / 2.4));
    drawClProtein(t, gate);
    if (own) for (const p of ions) { const h = hydCl(p.x); bonds('cl', 'cl', p.x, p.y, 1 - h); drawHydrated('cl', p.x, p.y, shedShell(h, 0.2 * Math.sin(t + p.x))); }
    else {                                                 // Na⁺ at the outer mouth: the positive lining and the glutamate's charge do not hold it, so it keeps its water and leaves
      for (const x of [0, -3.5]) { bonds('cl', 'cl', x, 0); drawIon('cl', x, 0.04 * Math.sin(t * 8 + x)); }
      const P = 5, f = (t % P) / P, at = f >= 0.4 && f < 0.7;
      const x = f < 0.4 ? lerp(16.5, 10.6, ease(f / 0.4)) : at ? 10.6 + 0.25 * Math.sin((f - 0.4) * 40) : lerp(10.6, 16.5, ease((f - 0.7) / 0.3));
      drawHydrated('na', x, at ? 0.3 * Math.sin((f - 0.4) * 27) : 0, SIX.map(a => [a + 0.3 * Math.sin(t), 1, 0]));
    }
  }

  // ---------- the Na⁺/K⁺ pump ----------
  // Alternating access: a cavity with a gate on each side, never both open. One cycle: 3 Na⁺ come in from the
  // intracellular side and shed their water into the binding sites; ATP binds and hands its last phosphate to the
  // pump; the intracellular gate shuts and the extracellular one opens; the Na⁺ leave; 2 K⁺ come in from the
  // extracellular side; the gate shuts again, the phosphate lets go, the intracellular gate opens and the K⁺ leave.
  const PO = [30, 90, 150, 210, 270, 330].map(d => ({ x: 4.4 * Math.cos(d * Math.PI / 180), y: 4.4 * Math.sin(d * Math.PI / 180), glu: false }));
  const SITE = [[-1.5, 1.4], [1.5, 1.4], [0, -1.6]];
  const along = (pts, f) => {                            // a point a fraction f of the way along a polyline
    const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), L = seg.reduce((a, b) => a + b, 0);
    let d = clamp(f) * L;
    for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const u = seg[i] ? d / seg[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; } d -= seg[i]; }
  };
  const ramp = (tau, a, b) => clamp((tau - a) / (b - a));
  function drawPhosphate(x, y, alpha = 1) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = C.a; ctx.beginPath(); ctx.arc(X(x), Y(y), 0.95 * S, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '700 15px "IBM Plex Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('P', X(x), Y(y) + 1); ctx.globalAlpha = 1;
  }
  function drawNucleotide(x, y, nP, alpha) {             // ATP or ADP: the adenosine and its chain of phosphates
    if (alpha <= 0.01) return;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = C.muted; ctx.beginPath(); ctx.roundRect(X(x - 1.6), Y(y + 1.1), 3.2 * S, 2.2 * S, 8); ctx.fill();
    ctx.fillStyle = C.surface; ctx.font = '700 15px "IBM Plex Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(nP === 3 ? 'ATP' : 'ADP', X(x), Y(y) + 1); ctx.globalAlpha = 1;
    for (let k = 0; k < nP; k++) drawPhosphate(x + 2.5 + 2 * k, y, alpha);
  }
  function pumpScene(phi, t) {
    const P = 12, tau = ((phi / P) % 1 + 1) % 1, col = C.accent;
    const gIn = tau < 0.2 ? 0 : tau < 0.27 ? ramp(tau, 0.2, 0.27) : tau < 0.8 ? 1 : 1 - ramp(tau, 0.8, 0.85);
    const gOut = tau < 0.34 ? 1 : tau < 0.4 ? 1 - ramp(tau, 0.34, 0.4) : tau < 0.7 ? 0 : ramp(tau, 0.7, 0.75);
    ctx.fillStyle = C.cyto; ctx.fillRect(0, 0, W / 2, H);
    ctx.fillStyle = C.bath; ctx.fillRect(W / 2, 0, W / 2, H);
    // the protein, with its two access paths and the cavity cut out of it
    ctx.fillStyle = C.surface; ctx.fillRect(X(-11), 0, 22 * S, H);
    ctx.fillStyle = rgba(col, 0.22); ctx.fillRect(X(-11), 0, 22 * S, H);
    ctx.fillStyle = C.cyto; ctx.fillRect(X(-11.2), Y(2), 7 * S, 4 * S);
    ctx.fillStyle = C.bath; ctx.fillRect(X(4.2), Y(2), 7 * S, 4 * S);
    ctx.fillStyle = C.surface; ctx.beginPath(); ctx.arc(X(0), Y(0), 4.9 * S, 0, 6.283); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(X(-11), 0); ctx.lineTo(X(-11), H); ctx.moveTo(X(11), 0); ctx.lineTo(X(11), H); ctx.stroke();
    // the gates: protein sliding across each access path
    for (const [gx, g] of [[-7.6, gIn], [7.6, gOut]]) {
      if (g <= 0.01) continue;
      ctx.fillStyle = C.surface; ctx.fillRect(X(gx - 1), Y(2.05), 2 * S, 4.1 * S * g);
      ctx.fillStyle = rgba(col, 0.6); ctx.fillRect(X(gx - 1), Y(2.05), 2 * S, 4.1 * S * g);
      ctx.strokeStyle = col; ctx.strokeRect(X(gx - 1), Y(2.05), 2 * S, 4.1 * S * g);
    }
    PO.forEach((o, k) => {
      const y = o.y + 0.05 * Math.sin(t * 7 + k);
      ctx.fillStyle = rgba(C.neg, 0.14); ctx.beginPath(); ctx.arc(X(o.x), Y(y), R.o * S, 0, 6.283); ctx.fill();
      ctx.fillStyle = C.neg; ctx.beginPath(); ctx.arc(X(o.x), Y(y), 0.6 * S, 0, 6.283); ctx.fill();
    });
    // ATP binds, hands its last phosphate to the pump (an aspartate on its intracellular face); ADP leaves; later the phosphate lets go
    const asp = [-11.9, -6.2];
    if (tau > 0.15 && tau < 0.42) {
      const f = ramp(tau, 0.15, 0.26), x = lerp(-19, -17.6, f), y = lerp(-8.5, -6.2, f);
      const leave = ramp(tau, 0.33, 0.42);
      const nP = tau < 0.3 ? 3 : 2;
      drawNucleotide(x - 3 * leave, y - 2 * leave, nP, tau < 0.17 ? ramp(tau, 0.15, 0.17) : 1 - leave);
      if (tau >= 0.28 && tau < 0.3) { const g = ramp(tau, 0.28, 0.3); drawPhosphate(lerp(x + 6.5, asp[0], g), lerp(y, asp[1], g)); }
    }
    if (tau >= 0.3 && tau < 0.85) {
      const off = ramp(tau, 0.75, 0.85);
      drawPhosphate(lerp(asp[0], -17, off), lerp(asp[1], -9, off), 1 - off * off);
    }
    // the ions
    const hyd = x => x < 0 ? clamp((-11.5 - x) / 2) : clamp((x - 11.5) / 2);
    const ion = (sp, pts, f, alpha) => {
      const [x, y] = along(pts, ease(f)), h = hyd(x);
      if (Math.abs(x) < 5) bonds('pump', sp, x, y, 1);
      drawHydrated(sp, x, y, shedShell(h, 0.2 * Math.sin(t + x)), alpha);
    };
    const lane = [-2.5, 0, 2.5];
    for (let i = 0; i < 3; i++) {                         // 3 Na⁺: in from the intracellular side, then out the other
      const a = 0.05 * i, b = a + 0.1, c = 0.4 + 0.045 * i, d = c + 0.08;
      const st = SITE[i];
      if (tau < b) ion('na', [[-18, lane[i]], [-12, 0], [-5, 0], st], ramp(tau, a, b), tau < a ? 0 : 1);
      else if (tau < c) ion('na', [st, st], 0, 1);
      else if (tau < d + 0.1) ion('na', [st, [5, 0], [12, 0], [18, lane[i]]], ramp(tau, c, d), 1 - ramp(tau, d, d + 0.1));
    }
    for (let j = 0; j < 2; j++) {                         // 2 K⁺: in from the extracellular side, then out the other
      const a = 0.55 + 0.06 * j, b = a + 0.08, c = 0.85 + 0.05 * j, d = Math.min(0.99, c + 0.09);
      const st = SITE[j];
      if (tau < a) continue;
      if (tau < b) ion('k', [[18, lane[j + 1]], [12, 0], [5, 0], st], ramp(tau, a, b), ramp(tau, a, a + 0.02));
      else if (tau < c) ion('k', [st, st], 0, 1);
      else ion('k', [st, [-5, 0], [-12, 0], [-18, lane[j + 1]]], ramp(tau, c, d), 1 - ramp(tau, d - 0.02, 1));
    }
  }
  OX.pump = PO;

  // ---------- what the Explain button says about each view ----------
  const PUMP_STEPS = ['3 Na⁺ enter from the intracellular side.', 'ATP adds a phosphate; intracellular gate shuts.',
    'Extracellular gate opens; 3 Na⁺ leave.', '2 K⁺ enter from the extracellular side.',
    'Phosphate leaves; gates switch back.', '2 K⁺ leave into the cell.'];
  const pumpTau = () => ((state.phi / 12) % 1 + 1) % 1;
  const pumpStep = () => { const u = pumpTau(); return [0.2, 0.34, 0.55, 0.7, 0.85].filter(b => u >= b).length; };
  const TEXT = {
    pump: ['Na⁺/K⁺ pump', '<p>One ATP per cycle. Gates never open together.</p>', PUMP_STEPS],
    pumpD: ['Na⁺/K⁺ pump, atom by atom', '<p>Negatively charged side chains hold the ions in three binding sites. The cycle diagram lights up the state the pump is in now.</p><p>The energy budget compares the work of moving 3 Na⁺ out and 2 K⁺ in with the energy from one ATP.</p>'],
    kk: ['K⁺ in a K⁺ channel', '<p>In solution, K⁺ is wrapped in water. To enter the filter it must give that water up.</p><p>The filter\'s oxygens (blue) are spaced to hold a bare K⁺ just as well as water did, so K⁺ slips through in single file.</p>'],
    kna: ['Na⁺ at a K⁺ channel', '<p>Na⁺ is smaller than K⁺, so it cannot touch all of the filter\'s oxygens at once.</p><p>Giving up its water would cost more energy than the filter gives back. Na⁺ keeps its water and turns away.</p>'],
    nana: ['Na⁺ in a Na⁺ channel', '<p>This filter is wider than the K⁺ channel\'s, so Na⁺ goes through with some of its water still on.</p><p>Four negatively charged glutamates (−) attract it and hold it briefly on the way.</p>'],
    nak: ['K⁺ at a Na⁺ channel', '<p>K⁺ is larger than Na⁺ and fits poorly at the ring of glutamates with its water on, so few K⁺ get through.</p>'],
    cl: ['Cl⁻ channel', '<p>Cl⁻ is negative, so this pore is lined with slightly positive groups that attract it.</p><p>The same groups push away positive ions such as K⁺ and Na⁺.</p>'],
    chD: ['The filter, atom by atom', '<p>Blue atoms are slightly negative and red atoms slightly positive. Together they set the electric potential in the pore.</p><p>The lower curve is the free energy an ion meets on its way through: a dip is a place it likes to sit, a hump is a barrier.</p>'],
    site: ['One K⁺ binding site', '<p>Eight oxygens surround the ion. K⁺ touches all eight. Na⁺ is too small to, so it is held less well.</p>'],
    cap: ['The bilayer as a capacitor', '<p>Ions cannot cross the oily bilayer, so extra negative ions collect on one face and extra positive ions on the other.</p><p>The lines are the electric field between them. That separated charge is what makes V<sub>m</sub>.</p>'],
  };
  function explainNow() {
    const s = state, k = s.ch === 'cap' ? 'cap' : s.ch === 'pump' ? (s.detail ? 'pumpD' : 'pump')
      : s.detail ? (s.ch === 'k' && s.view === 'site' ? 'site' : 'chD') : s.ch === 'cl' ? 'cl' : s.ch + s.ion;
    return { key: k, title: TEXT[k][0], html: TEXT[k][1], steps: TEXT[k][2] };
  }
  let explain = null;

  // ---------- open / close ----------
  let el = null, raf = 0, opts = {};
  const state = { ch: 'k', ion: 'k', t: 0, phi: 0, last: 0, detail: false, view: 'pore', scale: 1 };
  const D = () => window.CloseupDetail;
  function tick(now) {
    if (!el) return;
    const sp = opts.speed ? Math.max(0, opts.speed()) : 1;
    const dt = !opts.running || opts.running() ? Math.min(0.05, (now - state.last) / 1000) * Math.min(4, sp) : 0;   // past 4× the scripted motion only blurs
    state.last = now;
    state.t += dt;                                         // the clock of the wrong-ion scenes
    // the clock of the ion's own channel: its pace and direction follow the simulation's flow (the scenes are
    // scripted for K⁺ going out and Na⁺ coming in, so a negative pace plays them backwards)
    ctx.clearRect(0, 0, W, H);
    if (state.ch === 'cap') { D().cap(ctx, C, state.t, dt, opts.state, state.scale); raf = requestAnimationFrame(tick); return; }
    if (state.ch === 'pump') {                             // the pump runs at a set rate while the simulation has any
      state.phi += dt * (!opts.pumping || opts.pumping() ? 1 : 0);
      if (state.detail && D()) D().pump(ctx, C, ((state.phi / 12) % 1 + 1) % 1, state.t, opts.state);
      else { pumpScene(state.phi, state.t); labels(); }
      raf = requestAnimationFrame(tick); return;
    }
    const r = opts.flux ? opts.flux(state.ch) : (state.ch === 'k' ? 0.1 : -0.1);
    const pace = Math.abs(r) < 0.002 ? 0 : Math.min(2.5, Math.sqrt(Math.abs(r) / 0.1));
    state.phi += dt * pace * Math.sign(r) * (state.ch === 'k' ? 1 : -1);   // Na⁺ and Cl⁻ are scripted coming in
    if (state.detail && D()) {
      if (state.ch === 'k' && state.view === 'site') D().site(ctx, C, state.t, dt, state.ion);
      else D().channel(ctx, C, state.ch, state.phi, state.t);
      raf = requestAnimationFrame(tick); return;
    }
    if (state.ch === 'cl') { clScene(state.phi, state.t, state.ion === 'cl'); labels(); raf = requestAnimationFrame(tick); return; }
    drawProtein(state.ch, state.t);
    if (state.ch === 'k') state.ion === 'k' ? kThroughK(state.phi) : naAtK(state.t);
    else state.ion === 'na' ? naThroughNa(state.phi) : kAtNa(state.t);
    labels();
    raf = requestAnimationFrame(tick);
  }
  function syncBar() {
    el.querySelectorAll('[data-ch]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ch === state.ch)));
    const pair = [state.ch, OTHER[state.ch]];
    el.querySelectorAll('[data-ion]').forEach((b, i) => { if (NAME[pair[0]] && pair[i]) { b.dataset.ion = pair[i]; b.textContent = NAME[pair[i]]; } b.setAttribute('aria-pressed', String(b.dataset.ion === state.ion)); });
    const chan = state.ch !== 'pump' && state.ch !== 'cap', site = state.detail && state.ch === 'k' && state.view === 'site';
    if (site && state.ion === 'cl') state.ion = 'k';
    el.querySelectorAll('.ions').forEach(e => e.hidden = !chan || (state.detail && !site));
    el.querySelectorAll('.kview').forEach(e => e.hidden = !(state.detail && state.ch === 'k'));
    el.querySelectorAll('.capc').forEach(e => e.hidden = state.ch !== 'cap');
    el.querySelector('[data-a=detail]').hidden = state.ch === 'cap';
    el.querySelector('[data-a=detail]').setAttribute('aria-pressed', String(state.detail));
    el.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === state.view)));
    el.querySelectorAll('[data-scale]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.scale === state.scale)));
    if (explain) explain.refresh();
    el.classList.toggle('below', state.detail || state.ch === 'cap');
    const z = D() && D().zoom, pxA = state.ch === 'cap' ? z.cap : !state.detail || !z ? S : site ? z.site : state.ch === 'pump' ? z.pump : z.channel;   // px per Å; 28 px/Å is 117× the simulation
    el.querySelector('.z').textContent = Math.round(117 * pxA / 28) + '×';
    el.querySelector('canvas').setAttribute('aria-label', state.ch === 'cap' ? 'The membrane as a capacitor: excess ions on each side, their field lines across the membrane, the charge density and the potential'
      : state.ch === 'pump' ? (state.detail ? 'The Na⁺/K⁺ pump in detail: its binding sites, reaction cycle and energy per cycle' : 'Close-up of the Na⁺/K⁺ pump carrying 3 Na⁺ out and 2 K⁺ in')
      : site ? `${NAME[state.ion]} in one binding site of the K⁺ channel, with its eight oxygens`
      : state.detail ? `The ${NAME[state.ch]} channel's filter atom by atom, with partial charges, the electric potential and the free energy along the pore`
      : `Close-up of a ${NAME[state.ch]} channel's selectivity filter with ${NAME[state.ion]} ions arriving`);
  }
  function close() {
    if (!el) return;
    cancelAnimationFrame(raf); el.remove(); el = null;
    document.removeEventListener('keydown', onKey);
    if (opts.onClose) opts.onClose();
  }
  const onKey = e => { if (e.key === 'Escape') close(); };
  function open(box, ch, o = {}) {
    if (el) close();
    opts = o; readColors();
    state.ch = ['na', 'cl', 'pump', 'cap'].includes(ch) ? ch : 'k'; state.ion = NAME[state.ch] ? state.ch : 'k'; state.t = 0; state.phi = 0; state.last = performance.now();
    el = document.createElement('div'); el.className = 'fcu';
    el.innerHTML = `<canvas></canvas>
      <div class="fcu-bar" role="toolbar" aria-label="Filter close-up">
        <button type="button" data-a="back" title="Back to the membrane (Esc)">← Membrane</button>
        <span class="seg" role="group" aria-label="Which protein"><button type="button" data-ch="k" title="K⁺ channel">K⁺</button><button type="button" data-ch="na" title="Na⁺ channel">Na⁺</button><button type="button" data-ch="cl" title="Cl⁻ channel">Cl⁻</button><button type="button" data-ch="pump" title="Na⁺/K⁺ pump">Pump</button><button type="button" data-ch="cap" title="The bilayer as a capacitor">Bilayer</button></span>
        <button type="button" data-a="detail" aria-pressed="false">More detail</button>
        <span class="z" title="Compared with the simulation at 1×">117×</span>
      </div>
      <div class="fcu-bar two" role="toolbar" aria-label="Close-up view">
        <span class="seg kview" role="group" aria-label="What to show"><button type="button" data-view="pore">Pore</button><button type="button" data-view="site">Site S2</button></span>
        <span class="seg capc" role="group" aria-label="How much charge"><button type="button" data-scale="1">Real charge</button><button type="button" data-scale="10">×10</button></span>
        <span class="fcu-lab ions">Arriving</span>
        <span class="seg ions"><button type="button" data-ion="k">K⁺</button><button type="button" data-ion="na">Na⁺</button></span>
      </div>`;
    box.appendChild(el);
    explain = Explain.add(el, explainNow, { step: pumpStep, width: 310 });
    const cv = el.querySelector('canvas'), dpr = window.devicePixelRatio || 1;
    cv.width = W * dpr; cv.height = H * dpr; ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'back') return close();
      if (b.dataset.ch) { state.ch = b.dataset.ch; state.ion = NAME[state.ch] ? state.ch : 'k'; }
      if (b.dataset.ion) state.ion = b.dataset.ion;
      if (b.dataset.a === 'detail') state.detail = !state.detail;
      if (b.dataset.view) { state.view = b.dataset.view; if (state.view === 'site') state.ion = 'k'; }
      if (b.dataset.scale) state.scale = +b.dataset.scale;
      if (!b.dataset.a && !b.dataset.scale && !b.dataset.view) { state.t = 0; state.phi = 0; }
      syncBar();
    });
    document.addEventListener('keydown', onKey);
    syncBar(); el.querySelector('[data-a=back]').focus({ preventScroll: true });
    raf = requestAnimationFrame(tick);
  }
  new MutationObserver(() => { if (el) readColors(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (el) readColors(); });
  window.FilterCloseup = { open, close, isOpen: () => !!el };
})();
