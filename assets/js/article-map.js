(() => {
  const map = document.querySelector('.article-map');
  if (!map) return;
  const panel = map.querySelector('details');
  const toggle = panel.querySelector('summary');
  const list = panel.querySelector('ol');
  const links = Array.from(list.querySelectorAll('a'));
  const sections = links.map(link => document.getElementById(link.getAttribute('href').slice(1)));
  if (sections.some(section => !section)) return;
  const current = toggle.querySelector('.map-current');
  const count = toggle.querySelector('.map-count');
  const total = count.textContent;
  let active = -1;
  let frame;

  function update() {
    frame = null;
    const edge = map.getBoundingClientRect().bottom + 24;
    // Headings follow document order. Find the last one above the sticky guide.
    let low = 0, high = sections.length;
    while (low < high) {
      const mid = (low + high) >>> 1;
      if (sections[mid].getBoundingClientRect().top <= edge) low = mid + 1;
      else high = mid;
    }
    const index = low - 1;
    if (index === active) return;
    if (active >= 0) links[active].removeAttribute('aria-current');
    active = index;
    toggle.style.setProperty('--chapter-position', (active + 1) / links.length);
    if (active >= 0) links[active].setAttribute('aria-current', 'location');
    current.textContent = active < 0 ? '' : links[active].textContent;
    count.textContent = active < 0 ? total : (active + 1) + ' / ' + links.length;
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  map.classList.add('tracking');
  addEventListener('scroll', schedule, {passive: true});
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  new ResizeObserver(schedule).observe(map.parentElement);
  panel.addEventListener('toggle', () => {
    if (!panel.open) return;
    if (list.getBoundingClientRect().bottom > innerHeight) {
      map.scrollIntoView({block: 'start'});
    }
    list.scrollTop = active < 0 ? 0 : links[active].offsetTop - list.clientHeight / 3;
  });
  list.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    panel.open = false;
    const target = sections[links.indexOf(link)];
    target.tabIndex = -1;
    target.focus({preventScroll:true});
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && panel.open) {
      panel.open = false;
      toggle.focus();
    }
  });
  function dismiss(event) {
    if (panel.open && !map.contains(event.target)) panel.open = false;
  }
  document.addEventListener('click', dismiss);
  document.addEventListener('focusin', dismiss);
  update();
})();
