(() => {
  async function write(text, trigger) {
    if (!text) throw new Error('Empty clipboard value');
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
    const selection = document.getSelection();
    const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
    const focus = document.activeElement;
    const area = document.createElement('textarea');
    area.value = text;
    area.readOnly = true;
    area.style.cssText = 'position:fixed;opacity:0;inset:0 auto auto 0';
    (trigger.closest('dialog[open]') || document.body).append(area);
    try {
      area.select();
      if (!document.execCommand('copy')) throw new Error('Copy unavailable');
    } finally {
      area.remove();
      focus?.focus({ preventScroll: true });
      if (range) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
  }

  window.bindGardenCopy = (button, value, mode = 'text') => {
    const label = button.getAttribute('aria-label');
    const captionNode = button.querySelector('[data-copy-label]') || button;
    const original = captionNode.textContent;
    const caption = button.dataset.label;
    let timer, attempt = 0;
    function reset() {
      clearTimeout(timer);
      attempt++;
      if (label) button.setAttribute('aria-label', label);
      if (mode === 'text') captionNode.textContent = original;
      if (mode === 'code') button.dataset.label = caption;
      delete button.dataset.feedback;
    }
    button.addEventListener('click', async event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      reset();
      const current = attempt;
      let message = 'Copied';
      try { await write(value(), button); }
      catch { message = 'Copy failed'; }
      if (current !== attempt) return;
      button.dataset.feedback = message;
      if (button === feed) document.querySelector('[data-feed-fallback]').hidden = message === 'Copied';
      if (label) button.setAttribute('aria-label', message);
      if (mode === 'text') captionNode.textContent = message;
      if (mode === 'code') button.dataset.label = message;
      timer = setTimeout(reset, 1800);
    });
    return reset;
  };

  const feed = document.querySelector('[data-copy-feed]');
  if (feed) {
    document.querySelector('[data-feed-fallback]').hidden = true;
    feed.hidden = false;
    bindGardenCopy(feed, () => feed.dataset.copyFeed);
  }
})();
