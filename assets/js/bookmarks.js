(() => {
  const input = document.querySelector('.shelf-tools input');
  const status = document.querySelector('.shelf-tools [role="status"]');
  const total = status.textContent;
  const normalize = text => text.toLowerCase().trim().replace(/\s+/g, ' ');
  const shelves = Array.from(document.querySelectorAll('.shelf'), year => ({
    year,
    months: Array.from(year.querySelectorAll('.collection'), month => ({
      month,
      links: Array.from(month.querySelectorAll('li'), li => ({
        li, text: normalize(li.textContent + ' ' + li.querySelector('a').hostname)
      }))
    }))
  }));
  function revealMonth() {
    const target = document.querySelector('.collection:target');
    if (target) {
      target.closest('details').open = true;
      target.scrollIntoView();
    }
  }
  let searching = false;
  function filter() {
    const query = normalize(input.value);
    let count = 0;
    for (const shelf of shelves) {
      const {year, months} = shelf;
      if (!searching) shelf.expanded = year.open;
      let yearHits = 0;
      for (const {month, links} of months) {
        let hits = 0;
        for (const {li, text} of links) {
          li.hidden = !text.includes(query);
          if (!li.hidden) hits++;
        }
        month.hidden = !hits;
        yearHits += hits;
      }
      year.hidden = !yearHits;
      year.open = query ? !!yearHits : shelf.expanded;
      count += yearHits;
    }
    searching = !!query;
    document.querySelector('.library').classList.toggle('filtering', searching);
    status.textContent = !query ? total : count ? count + (count === 1 ? ' match' : ' matches') : 'No matches. Try another title or domain.';
    const url = new URL(location.href);
    if (query) url.searchParams.set('q', input.value.trim());
    else url.searchParams.delete('q');
    if (query) url.hash = '';
    if (url.href !== location.href) history.replaceState(null, '', url);
  }
  input.parentElement.hidden = false;
  input.addEventListener('input', filter);
  window.addEventListener('hashchange', revealMonth);
  window.addEventListener('pageshow', () => {
    input.value = new URL(location.href).searchParams.get('q') || '';
    filter();
    revealMonth();
  });
})();
