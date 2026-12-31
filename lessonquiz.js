/* A lesson's quiz: a "Quiz" button to the right of the Flashcards button, opening a panel that floats over the page
and can be dragged by its title, so the simulation and calculator stay usable while answering.

A page loads its quiz, then this file, after flashcards.js:
  <script src="quizzes/membrane_potential.js"></script>
  <script src="lessonquiz.js"></script>
The quiz file sets window.LESSON_QUIZ = { quiz, title, basic: { title, questions }, advanced: { title, questions } };
its header gives a question's parts. With both sets the panel shows a Basics / In depth switch.

A question shows its Bloom's level. "Use the lesson" scrolls to the part of the page that answers it and sets
it up (opens a tab, presses a Try it chip, picks a calculator cell). A wrong answer says so and points back at
the lesson; options are shown in a shuffled order (so a question's right option, ok, can be any of them); the explanation shows once it is right, or after two wrong tries with Show answer. Right answers
are kept in the browser (localStorage, by quiz and question id). Text may hold TeX, typeset with MathJax. */
(() => {
  const base = window.LESSON_QUIZ;
  if (!base || !base.basic) return;
  const sets = [{ label: 'Basics', key: base.quiz, ...base.basic }];
  if (base.advanced && base.advanced.questions && base.advanced.questions.length)
    sets.push({ label: 'In depth', key: base.quiz + '_math', ...base.advanced });
  const PICK = 'lessonquiz-pick:' + base.quiz;
  let which = 0;
  try { which = Math.min(sets.length - 1, Math.max(0, +localStorage.getItem(PICK) || 0)); } catch (e) { /* no storage */ }

  const css = document.createElement('style');
  css.textContent = `
    .lq-open{position:fixed;top:14px;right:20px;z-index:45;display:flex;align-items:center;gap:7px;padding:7px 12px;font:500 13px var(--font-body);color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:10px;box-shadow:0 4px 14px rgba(0,0,0,.18);cursor:pointer}
    .lq-open:hover{border-color:var(--accent)}
    .lq-open[aria-expanded=true]{background:var(--accent);border-color:var(--accent);color:var(--surface)}
    .lq-open .lq-n{font:12px var(--font-mono);opacity:.8}
    .lq-panel{position:fixed;top:56px;right:20px;z-index:46;width:min(440px,calc(100vw - 32px));max-height:calc(100vh - 72px);display:flex;flex-direction:column;gap:10px;padding:12px;font:14px var(--font-body);color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.25)}
    .lq-head{display:flex;align-items:baseline;gap:8px;cursor:move;user-select:none}
    .lq-head b{font-weight:600;flex:1}
    .lq-head span{font:12px var(--font-mono);color:var(--muted)}
    .lq-head button{padding:0 2px;font:16px/1 var(--font-body);color:var(--muted);background:none;border:0;cursor:pointer}
    .lq-sets{display:flex;border:1px solid var(--line);border-radius:8px;overflow:hidden}
    .lq-sets button{flex:1;padding:5px 8px;font:500 12px var(--font-body);color:var(--ink);background:var(--surface);border:0;cursor:pointer}
    .lq-sets button+button{border-left:1px solid var(--line)}
    .lq-sets button[aria-pressed=true]{background:var(--accent);color:var(--surface)}
    .lq-dots{display:flex;flex-wrap:wrap;gap:4px}
    .lq-dots button{width:22px;height:22px;padding:0;font:11px var(--font-mono);color:var(--muted);background:var(--bg);border:1px solid var(--line);border-radius:6px;cursor:pointer}
    .lq-dots button.right{background:var(--accent);border-color:var(--accent);color:var(--surface)}
    .lq-dots button[aria-current=true]{outline:2px solid var(--accent);outline-offset:1px}
    .lq-body{display:flex;flex-direction:column;gap:10px;overflow:auto;min-height:0;line-height:1.45}
    .lq-level{align-self:flex-start;font:500 11px var(--font-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted);border:1px solid var(--line);border-radius:5px;padding:1px 6px}
    .lq-q{font-size:15px}
    .lq-opts{display:flex;flex-direction:column;gap:6px}
    .lq-opts button{text-align:left;padding:8px 10px;font:inherit;font-size:14px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:8px;cursor:pointer}
    .lq-opts button:hover:not(:disabled){border-color:var(--accent)}
    .lq-opts button.wrong{opacity:.55;text-decoration:line-through}
    .lq-opts button.right{border-color:var(--accent);background:var(--surface);box-shadow:inset 3px 0 0 var(--accent)}
    .lq-num{display:flex;gap:8px;align-items:center}
    .lq-num input{width:9em;padding:6px 8px;font:14px var(--font-mono);color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:7px}
    .lq-num span{color:var(--muted);font-size:13px}
    .lq-row{display:flex;gap:8px;flex-wrap:wrap}
    .lq-row button{padding:6px 10px;font:500 13px var(--font-body);color:var(--ink);background:var(--surface);border:1px solid var(--line);border-radius:8px;cursor:pointer}
    .lq-row button:hover{border-color:var(--accent)}
    .lq-row .lq-main{background:var(--accent);border-color:var(--accent);color:var(--surface)}
    .lq-msg{font-size:13px}
    .lq-msg.no{color:var(--muted)}
    .lq-why{padding:10px;background:var(--bg);border:1px solid var(--line);border-radius:8px;font-size:14px}
    .lq-foot{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--muted)}
    .lq-foot button{padding:0;font:inherit;color:var(--accent);background:none;border:0;cursor:pointer;text-decoration:underline}
    .lq-panel mjx-container[display=true]{margin:.4em 0 !important;overflow-x:auto;overflow-y:hidden}
    .lq-panel[hidden]{display:none}
    @media print{.lq-open,.lq-panel{display:none}}`;
  document.head.appendChild(css);

  let set, KEY, right = new Set(), at = 0, tries = 0, shown = false;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...right])); } catch (e) { /* ignore */ } };
  function load(i) {
    which = i; set = sets[i]; KEY = 'lessonquiz:' + set.key; at = 0;
    right = new Set();
    try { right = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { /* start fresh */ }
    try { localStorage.setItem(PICK, String(i)); } catch (e) { /* ignore */ }
    const first = set.questions.findIndex(q => !right.has(q.id));
    at = first < 0 ? 0 : first;
  }
  load(which);

  const open = document.createElement('button');
  open.type = 'button'; open.className = 'lq-open'; open.setAttribute('aria-expanded', 'false'); open.setAttribute('aria-controls', 'lqPanel');
  open.innerHTML = 'Quiz <span class="lq-n"></span>';
  const panel = document.createElement('section');
  panel.className = 'lq-panel'; panel.id = 'lqPanel'; panel.hidden = true; panel.setAttribute('aria-label', 'Quiz: ' + base.title);
  panel.innerHTML = `
    <div class="lq-head" title="Drag to move"><b></b><span class="lq-count"></span><button type="button" class="lq-x" aria-label="Close">×</button></div>
    ${sets.length > 1 ? '<div class="lq-sets" role="group" aria-label="Question set">' + sets.map((s, i) => '<button type="button" data-i="' + i + '">' + s.label + '</button>').join('') + '</div>' : ''}
    <div class="lq-dots" role="group" aria-label="Questions"></div>
    <div class="lq-body" aria-live="polite"></div>
    <div class="lq-foot"><span>Keep the lesson open: use it to answer.</span><button type="button" class="lq-restart">Start over</button></div>`;
  document.body.append(open, panel);
  const $ = s => panel.querySelector(s);
  // Flashcards first, then Quiz: the Quiz button takes the corner and moves Flashcards to its left
  const place = () => { const fc = document.querySelector('.fc-open'); if (fc) fc.style.right = (20 + open.offsetWidth + 8) + 'px'; };
  place(); window.addEventListener('resize', place);
  if (window.ResizeObserver) new ResizeObserver(place).observe(open);   // its count and font load after this

  const untypeset = el => { const M = window.MathJax; if (M && M.typesetClear) M.typesetClear([el]); };
  const typeset = el => { const M = window.MathJax; if (M && M.typesetPromise) M.typesetPromise([el]).catch(() => {}); };
  // "−89", "4.4e11", "4.4×10^11", "0,36"
  const parse = s => {
    s = String(s || '').trim().replace(/[−–]/g, '-').replace(/\s/g, '').replace(/,(?=\d{1,2}$)/, '.').replace(/,/g, '');
    s = s.replace(/[×x\*]10\^?/i, 'e');
    return parseFloat(s);
  };

  // set the page up for a question: open a tab, pick a calculator cell, press a Try it chip, scroll there
  function useLesson(u) {
    if (u.tab) { const t = document.getElementById(u.tab); if (t) t.click(); }
    if (u.cell) { const c = document.getElementById('gCell'); if (c && [...c.options].some(o => o.value === u.cell)) { c.value = u.cell; c.dispatchEvent(new Event('change')); } }
    if (u.try) { const b = document.querySelector(`[data-try="${u.try}"]`); if (b) b.click(); }
    const el = u.go && document.getElementById(u.go);
    if (el && !(u.try && !u.tab)) el.scrollIntoView({ behavior: 'smooth', block: u.tab ? 'start' : 'center' });
  }

  // options in a shuffled order, the same for a question until the page reloads (data-i keeps each one's index in q.a)
  const orders = {};
  const orderOf = q => {
    const k = set.key + ':' + q.id;
    if (!orders[k]) {
      const o = q.a.map((_, i) => i);
      for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
      orders[k] = o;
    }
    return orders[k];
  };

  function show() {
    const qs = set.questions, q = qs[at], body = $('.lq-body'), done = right.has(q.id);
    untypeset(body);
    $('.lq-head b').textContent = set.title;
    panel.querySelectorAll('.lq-sets button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === which)));
    const n = qs.filter(x => right.has(x.id)).length;
    $('.lq-count').textContent = n + ' of ' + qs.length + ' right';
    open.querySelector('.lq-n').textContent = n + '/' + qs.length;
    $('.lq-dots').innerHTML = qs.map((x, i) => `<button type="button" data-i="${i}" class="${right.has(x.id) ? 'right' : ''}" aria-current="${i === at}" title="${x.level}">${i + 1}</button>`).join('');
    let h = `<span class="lq-level">${at + 1} · ${q.level}</span><div class="lq-q">${q.q}</div>`;
    if (q.a) h += '<div class="lq-opts">' + orderOf(q).map(i => `<button type="button" data-i="${i}"${done && i === q.ok ? ' class="right"' : ''}${done ? ' disabled' : ''}>${q.a[i]}</button>`).join('') + '</div>';
    else h += `<div class="lq-num"><input type="text" inputmode="decimal" aria-label="Your answer" ${done ? `value="${q.num}" disabled` : ''}><span>${q.unit || ''}</span>${done ? '' : '<button type="button" class="lq-check">Check</button>'}</div>`;
    h += '<div class="lq-msg"></div>';
    const off = q.use && [q.use.tab, q.use.go].some(id => id && document.getElementById(id)?.closest('[data-newt-off]'));   // hidden by the instructor
    h += '<div class="lq-row">' + (q.use && !off ? `<button type="button" class="lq-use">Use the lesson: ${q.use.label || 'show me'}</button>` : '') + '</div>';
    h += `<div class="lq-why"${done || shown ? '' : ' hidden'}>${q.why}</div>`;
    h += '<div class="lq-row"><button type="button" class="lq-prev">Back</button><button type="button" class="lq-next lq-main">Next</button></div>';
    body.innerHTML = h;
    $('.lq-prev').disabled = at === 0; $('.lq-next').disabled = at === qs.length - 1;
    body.scrollTop = 0;
    typeset(body);
  }
  function msg(text, ok) { const m = $('.lq-msg'); m.className = 'lq-msg' + (ok ? '' : ' no'); m.innerHTML = text; }
  function answered(ok) {
    const q = set.questions[at];
    if (ok) { right.add(q.id); save(); shown = false; show(); msg('<b>Right.</b>', true); return; }
    tries++;
    msg('Not yet. ' + (q.use ? 'Use the lesson to check, then try again.' : 'Think it through again.') +
      (tries >= 2 && !shown ? ' <button type="button" class="lq-show" style="padding:0;font:inherit;color:var(--accent);background:none;border:0;cursor:pointer;text-decoration:underline">Show answer</button>' : ''));
  }
  function go(i) { at = Math.max(0, Math.min(set.questions.length - 1, i)); tries = 0; shown = false; show(); }

  panel.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    const q = set.questions[at];
    if (t.closest('.lq-opts')) { const i = +t.dataset.i; if (i === q.ok) answered(true); else { t.classList.add('wrong'); t.disabled = true; answered(false); } }
    else if (t.classList.contains('lq-check')) { const v = parse($('.lq-num input').value); if (isFinite(v)) answered(Math.abs(v - q.num) <= q.tol + 1e-9); else msg('Type a number.', false); }
    else if (t.classList.contains('lq-use')) useLesson(q.use);
    else if (t.classList.contains('lq-show')) {
      shown = true;
      if (q.a) { const b = $(`.lq-opts button[data-i="${q.ok}"]`); b.classList.add('right'); }
      const w = $('.lq-why'); w.hidden = false; typeset(w); t.remove();
    }
    else if (t.classList.contains('lq-prev')) go(at - 1);
    else if (t.classList.contains('lq-next')) go(at + 1);
    else if (t.closest('.lq-dots')) go(+t.dataset.i);
    else if (t.closest('.lq-sets')) { if (+t.dataset.i !== which) { load(+t.dataset.i); go(at); } }
    else if (t.classList.contains('lq-restart')) { right.clear(); save(); go(0); }
    else if (t.classList.contains('lq-x')) toggle(false);
  });
  panel.addEventListener('keydown', e => {
    if (e.key === 'Escape') toggle(false);
    else if (e.key === 'Enter' && e.target.matches('.lq-num input')) $('.lq-check')?.click();
  });

  // drag by the title bar; the panel keeps its place while open
  $('.lq-head').addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    const r = panel.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    const move = ev => {
      panel.style.left = Math.max(0, Math.min(innerWidth - r.width, ev.clientX - dx)) + 'px';
      panel.style.top = Math.max(0, Math.min(innerHeight - 40, ev.clientY - dy)) + 'px';
      panel.style.right = 'auto';
    };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });

  function toggle(on) {
    if (on) { const fc = document.querySelector('.fc-open[aria-expanded=true]'); if (fc) fc.click(); }   // one floating panel at a time
    panel.hidden = !on;
    open.setAttribute('aria-expanded', String(on));
    if (on) show();
  }
  open.addEventListener('click', () => toggle(panel.hidden));
  document.querySelector('.fc-open')?.addEventListener('click', () => { if (!panel.hidden) toggle(false); });

  show();
})();
