(function () {
  document.querySelectorAll('.post-content .footnote').forEach(link => {
    link.setAttribute('aria-label', 'Footnote ' + link.textContent.trim());
  });

  const headings = document.querySelectorAll('.post-content h2, .post-content h3, .post-content h4');
  headings.forEach(function (h) {
    if (h.closest('.footnotes') || !h.textContent.trim()) return;
    if (!h.id) {
      h.id = h.textContent.trim().toLowerCase().replace(/[^\w]+/g, '-').replace(/(^-|-$)/g, '');
    }
    if (h.querySelector('.heading-anchor')) return;

    const anchor = document.createElement('a');
    anchor.href = '#' + h.id;
    anchor.className = 'heading-anchor';
    anchor.dataset.label = 'Copy link to "' + h.textContent.trim() + '"';
    anchor.setAttribute('aria-label', anchor.dataset.label);
    anchor.innerHTML = `<svg viewBox="0 0 28 28" aria-hidden="true">
      <path d="M11 12L17 6C23 1 29 9 23 14L18 18Q15 20 12 17M17 16L11 22C5 28 -1 20 5 15L10 10Q13 8 16 11M10 18Q14 13 18 10"/>
    </svg>`;
    h.classList.add('has-anchor');
    h.appendChild(anchor);
    bindGardenCopy(anchor, () => anchor.href, 'anchor');

    h.addEventListener('click', function (event) {
      if (event.target.closest('.heading-anchor')) return;
      if (window.getSelection && window.getSelection().toString()) return;
      anchor.click();
    });
  });
})();
