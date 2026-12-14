(() => {
  const page = document.querySelector('.notes-page');
  if (!page?.querySelector(".explore-form")) return;

  const notes = Array.from(page.querySelectorAll('.note-item'));
  const monthHeadings = Array.from(page.querySelectorAll('[data-notes-month]'));
  const randomButton = page.querySelector('#notesRandom');
  let visibleNotes;

  const updateMonthVisibility = () => {
    monthHeadings.forEach((heading) => {
      let sibling = heading.nextElementSibling;
      let hasVisibleNote = false;
      while (sibling && !sibling.matches('[data-notes-month]')) {
        if (sibling.classList.contains('note-item') && !sibling.classList.contains('is-hidden')) hasVisibleNote = true;
        sibling = sibling.nextElementSibling;
      }
      heading.hidden = !hasVisibleNote;
    });
  };

  const { reset } = gardenExplorer(page, notes, randomButton, visible => {
    visibleNotes = visible;
    updateMonthVisibility();
  });

  page.querySelectorAll('[data-copy-note]').forEach(button => {
    bindGardenCopy(button, () => location.origin + location.pathname + '#' + button.dataset.copyNote);
  });

  page.querySelectorAll('.note-connections a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      const target = document.getElementById(link.getAttribute('href').slice(1));
      if (target && target.classList.contains('is-hidden')) {
        reset();
      }
    });
  });

  if (randomButton) {
    randomButton.addEventListener('click', () => {
      if (!visibleNotes.length) return;
      const note = visibleNotes[Math.floor(Math.random() * visibleNotes.length)];
      const url = new URL(window.location.href);
      url.hash = note.id;
      window.history.replaceState(null, '', url);
      note.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    });
  }

  page.querySelectorAll('.note-content img').forEach((image) => {
    image.loading = 'lazy';
    image.decoding = 'async';
  });

})();
