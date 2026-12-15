(() => {
  const page = document.querySelector('.photos-page');
  if (!page?.querySelector(".explore-form")) return;

  const cards = Array.from(page.querySelectorAll('.photo-card'));
  const surpriseButton = page.querySelector('#photosSurprise');
  const viewer = page.querySelector('#photoViewer');
  let viewerImage = page.querySelector('#photoViewerImage');
  const position = page.querySelector('#photoPosition');
  const viewerLocation = page.querySelector('#photoViewerLocation');
  const viewerDate = page.querySelector('#photoViewerDate');
  const viewerOriginal = page.querySelector('#photoViewerOriginal');
  const viewerNotes = page.querySelector('#photoViewerNotes');
  const viewerClose = page.querySelector('[data-photo-close]');
  const viewerPrevious = page.querySelector('[data-photo-prev]');
  const viewerNext = page.querySelector('[data-photo-next]');
  const viewerCopy = page.querySelector('[data-photo-copy]');

  let visibleCards, activeCard;
  const { normalize, reset } = gardenExplorer(page, cards, surpriseButton, visible => { visibleCards = visible; });
  const resetCopy = bindGardenCopy(viewerCopy, () => linkForCard(activeCard));
  const linkForCard = (card) => `${window.location.origin}${window.location.pathname}${window.location.search}#${card.id}`;

  const renderViewer = (card) => {
    if (!card || !viewerImage) return;
    resetCopy();
    const sourceImage = card.querySelector('.photo-img');
    // A reused <img> keeps painting its previous pixels while the next file loads.
    const preview = new Image();
    preview.id = viewerImage.id;
    preview.alt = sourceImage.alt;
    preview.src = sourceImage.currentSrc || sourceImage.src;
    viewerImage.replaceWith(preview);
    viewerImage = preview;

    const full = new Image();
    full.id = preview.id;
    full.alt = preview.alt;
    full.src = card.dataset.photoSrc || sourceImage.src;
    full.decode().then(() => {
      if (viewerImage !== preview) return;
      preview.replaceWith(full);
      viewerImage = full;
    }).catch(() => {
      // Retain this photo's thumbnail if the large file is unavailable.
    });
    if (viewerLocation) viewerLocation.textContent = card.dataset.photoLocation || 'A moment from the archive';
    if (viewerDate) viewerDate.textContent = card.dataset.photoDate || '';
    if (viewerOriginal) viewerOriginal.href = full.src;
    if (viewerNotes) {
      const noteTag = normalize(card.dataset.photoNoteTag);
      viewerNotes.hidden = !noteTag;
      viewerNotes.href = noteTag ? `/notes/?tag=${encodeURIComponent(noteTag)}` : '';
      viewerNotes.textContent = noteTag ? `Notes about #${noteTag}` : 'Related notes';
    }
    if (position) position.textContent = `${visibleCards.indexOf(card) + 1} / ${visibleCards.length}`;
    if (viewerPrevious) viewerPrevious.disabled = visibleCards.length < 2;
    if (viewerNext) viewerNext.disabled = visibleCards.length < 2;
    activeCard = card;
  };

  const openViewer = (card, fromUrl = false) => {
    if (!viewer || !card) return;
    if (!visibleCards.includes(card)) reset();
    renderViewer(card);
    document.body.classList.add('photo-viewer-open');
    if (typeof viewer.showModal === 'function' && !viewer.open) viewer.showModal();
    else viewer.setAttribute('open', '');
    if (!fromUrl) {
      const url = new URL(window.location.href);
      url.hash = card.id;
      window.history.pushState({ photoViewer: true }, '', url);
    }
  };

  const closeViewer = (fromUrl = false) => {
    if (!viewer) return;
    if (!fromUrl) {
      if (window.history.state?.photoViewer) {
        window.history.back();
        return;
      }
      const url = new URL(window.location.href);
      url.hash = '';
      window.history.replaceState(null, '', url);
    }
    document.body.classList.remove('photo-viewer-open');
    if (typeof viewer.close === 'function' && viewer.open) viewer.close();
    else viewer.removeAttribute('open');
    if (activeCard) {
      const opener = activeCard.querySelector('[data-photo-open]');
      if (opener) opener.focus({ preventScroll: true });
    }
  };

  const moveViewer = (direction) => {
    if (!activeCard || visibleCards.length < 2) return;
    const current = visibleCards.indexOf(activeCard);
    const nextIndex = (current + direction + visibleCards.length) % visibleCards.length;
    renderViewer(visibleCards[nextIndex]);
    const url = new URL(window.location.href);
    url.hash = visibleCards[nextIndex].id;
    window.history.replaceState(window.history.state, '', url);
  };

  cards.forEach((card) => {
    const button = card.querySelector('[data-photo-open]');
    card.querySelector('.photo-permalink')?.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openViewer(card);
    });
    if (button) button.addEventListener('click', () => openViewer(card));
  });

  if (surpriseButton) {
    surpriseButton.addEventListener('click', () => {
      if (!visibleCards.length) return;
      openViewer(visibleCards[Math.floor(Math.random() * visibleCards.length)]);
    });
  }

  if (viewerClose) viewerClose.addEventListener('click', () => closeViewer());
  if (viewerPrevious) viewerPrevious.addEventListener('click', () => moveViewer(-1));
  if (viewerNext) viewerNext.addEventListener('click', () => moveViewer(1));
  if (viewer) {
    viewer.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeViewer();
    });
    viewer.addEventListener('click', (event) => {
      if (event.target === viewer) closeViewer();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (!viewer || !viewer.open) return;
    if (event.key === 'ArrowLeft') moveViewer(-1);
    if (event.key === 'ArrowRight') moveViewer(1);
  });

  function syncViewer() {
    const card = document.getElementById(window.location.hash.slice(1));
    if (card && cards.includes(card)) openViewer(card, true);
    else if (viewer?.open) closeViewer(true);
  }

  syncViewer();
  window.addEventListener('popstate', syncViewer);
})();
