/* A lab's page: the list of its parts and sections on the left, from its headings, so a heading changed with
   Edit text changes there too. */
(() => {
  const side = document.querySelector('.gside');
  if (!side) return;
  for (const h of document.querySelectorAll('.gmain h2[id]')) {
    const a = document.createElement('a');
    a.href = '#' + h.id;
    a.textContent = h.textContent;
    if (h.classList.contains('part')) a.className = 'part';
    side.append(a);
  }
})();
