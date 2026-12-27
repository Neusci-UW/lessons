/* An "Explain this" button for an animation: a small ⓘ in its top left corner that opens a short card.
  Explain.add(box, get, { step, top, width })
box   the element the animation sits in (position: relative)
get   () => ({ key, title, html, steps }): what is showing now; steps (optional) is a list of short lines
step  () => index of the step the animation is on, lit in the list while the card is open
top, width   px: where the button sits, and how wide the card is
The card lies over the animation; box has the class xp-open while it is open.
Returns { refresh }: call it when the animation changes to something else. */
(() => {
  const css = document.createElement('style');
  css.textContent = `
    .xp-btn{all:unset;box-sizing:border-box;position:absolute;top:var(--xp-top,8px);left:8px;z-index:2;width:32px;height:32px;display:flex;align-items:center;justify-content:center;
      border:1px solid var(--line);border-radius:7px;background:var(--surface);color:var(--muted);cursor:pointer}
    .xp-btn:hover{color:var(--ink);border-color:var(--muted)}
    .xp-btn:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
    .xp-btn[aria-expanded=true]{background:var(--accent);border-color:var(--accent);color:var(--surface)}
    .xp-btn svg{width:18px;height:18px}
    .xp-card{position:absolute;top:calc(var(--xp-top,8px) + 38px);left:8px;z-index:2;box-sizing:border-box;width:var(--xp-w,290px);max-height:calc(100% - var(--xp-top,8px) - 42px);overflow:auto;padding:9px 14px;
      background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:10px;box-shadow:0 4px 14px rgba(0,0,0,.18);font-size:13.5px;line-height:1.4}
    .xp-card[hidden]{display:none}
    .xp-card h4{margin:0 0 4px;font-size:15px;font-weight:600}
    .xp-card p{margin:0 0 8px} .xp-card p:last-child{margin-bottom:0}
    .xp-card ol{list-style:none;margin:0 0 8px;padding:0;display:flex;flex-direction:column;gap:2px;counter-reset:s}
    .xp-card li{counter-increment:s;display:grid;grid-template-columns:18px 1fr;padding:2px 6px;margin:0 -6px;border-radius:6px;color:var(--muted)}
    .xp-card li::before{content:counter(s)}
    .xp-card li.on{background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--ink)}
    .xp-card li.on::before{color:var(--accent);font-weight:600}
    @container xp (max-width:640px){.xp-card{top:auto;bottom:8px;right:8px;width:auto;max-height:55%}}`;
  document.head.appendChild(css);
  function add(box, get, { step = null, top = 8, width = 290 } = {}) {
    box.style.containerType = 'inline-size'; box.style.containerName = 'xp';
    const btn = document.createElement('button'), card = document.createElement('div');
    btn.type = 'button'; btn.className = 'xp-btn'; btn.title = btn.ariaLabel = 'Explain this'; btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/></svg>';
    card.className = 'xp-card'; card.hidden = true; card.setAttribute('role', 'region'); card.setAttribute('aria-label', 'Explanation');
    for (const e of [btn, card]) { e.style.setProperty('--xp-top', top + 'px'); e.style.setProperty('--xp-w', width + 'px'); }
    box.append(btn, card);
    let key = null, items = [], lit = -1;
    function refresh() {
      if (card.hidden) return;
      const x = get();
      if (x.key === key) return;
      key = x.key; lit = -1;
      card.innerHTML = `<h4>${x.title}</h4>` + (x.steps ? `<ol>${x.steps.map(s => `<li><span>${s}</span></li>`).join('')}</ol>` : '') + x.html;
      items = [...card.querySelectorAll('li')]; card.scrollTop = 0;
    }
    function tick() {
      if (card.hidden || !box.isConnected) return;
      const i = step && items.length ? step() : -1;
      if (i !== lit) { items.forEach((li, k) => li.classList.toggle('on', k === i)); lit = i; }
      requestAnimationFrame(tick);
    }
    function show(open) {
      card.hidden = !open; btn.setAttribute('aria-expanded', String(open));
      box.classList.toggle('xp-open', open);
      if (open) { refresh(); tick(); }
    }
    btn.addEventListener('click', e => { e.stopPropagation(); show(card.hidden); });
    box.addEventListener('keydown', e => { if (e.key === 'Escape' && !card.hidden && (e.target === btn || card.contains(e.target) || !e.target.closest('.fcu') || box.matches('.fcu'))) { e.stopPropagation(); show(false); btn.focus(); } });
    return { refresh };
  }
  window.Explain = { add };
})();
