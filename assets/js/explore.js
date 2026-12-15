// The form fields define the filters. Notes add mood, photos accept legacy place URLs.
window.gardenExplorer = (page, items, random, onChange) => {
  const form = page.querySelector('.explore-form');
  const controls = [...form.querySelectorAll('input[name],select[name]')];
  const summary = page.querySelector('[id$="ResultSummary"]');
  const initial = summary.textContent;
  const empty = page.querySelector('.explore-empty');
  const clear = page.querySelector('[id$="Clear"]');
  const photos = page.classList.contains('photos-page');
  const normalize = value => (value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .trim().replace(/\s+/g, ' ').toLowerCase();
  const index = items.map(item => {
    const data = item.dataset;
    const search = photos ? [data.photoLocation, data.tags, data.year].join(' ') : data.search;
    return { item, text: normalize(search), tags: normalize(data.tags).split(',') };
  });
  let frame;

  function apply(sync = true) {
    cancelAnimationFrame(frame);
    const url = new URL(location.href);
    const filters = {};
    for (const { name, value } of controls) {
      const term = name === 'q' || name === 'tag' ? normalize(value) : value;
      if (term) {
        filters[name] = term;
        url.searchParams.set(name, term);
      } else url.searchParams.delete(name);
    }
    if (sync) {
      url.searchParams.delete('t');
      if (photos) ['place', 'view'].forEach(key => url.searchParams.delete(key));
      if (url.href !== location.href) history.replaceState(history.state, '', url);
    }
    const visible = [];
    const criteria = Object.entries(filters);
    for (const { item, text, tags } of index) {
      const match = criteria.every(([key, term]) => {
        if (key === 'q') return text.includes(term);
        if (key === 'tag') return tags.includes(term);
        return item.dataset[key] === term;
      });
      item.classList.toggle('is-hidden', !match);
      if (match) visible.push(item);
    }
    const count = visible.length;
    summary.textContent = criteria.length ? `${count} ${photos ? 'photo' : 'note'}${count === 1 ? '' : 's'}` : initial;
    clear.hidden = !criteria.length;
    random.disabled = !count;
    empty.hidden = count > 0;
    onChange(visible);
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    for (const field of controls) {
      let value = params.get(field.name) || '';
      if (field.name === 'q' && photos) value ||= params.get('place') || '';
      if (field.name === 'tag') value = normalize(value || params.get('t'));
      field.value = value;
      if (field.selectedIndex === -1) field.value = '';
    }
    apply(false);
  }

  function reset() {
    controls.forEach(field => { field.value = ''; });
    apply();
  }
  form.addEventListener('submit', event => { event.preventDefault(); apply(); });
  form.addEventListener('input', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => apply());
  });
  form.addEventListener('change', () => apply());
  for (const link of [clear, empty.querySelector('a')]) {
    link.addEventListener('click', event => {
      event.preventDefault();
      reset();
      form.elements.q.focus();
    });
  }
  const tags = new Set([...form.elements.tag.options].map(option => option.value));
  page.addEventListener('click', event => {
    const link = event.target.closest('.note-tag,.photo-tag,.photo-related');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const params = new URL(link.href).searchParams;
    const tag = normalize(params.get('tag') || params.get('t'));
    if (!tags.has(tag) || !tag) return;
    event.preventDefault();
    form.elements.tag.value = tag;
    apply();
    page.querySelector('.explore-panel').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  restore();
  window.addEventListener('popstate', restore);
  return { normalize, reset };
};
