(function () {
  // Keep the topic selector in view on direct visits and history navigation.
  const topics = document.querySelector('.tags-page');
  if (topics) {
    const links = Array.from(topics.querySelectorAll('.tag-chip'));
    const sections = Array.from(topics.querySelectorAll('.tag-section'));
    function filterTopics() {
      const requested = new URLSearchParams(location.search).get('t') || location.hash.slice(1);
      const selected = sections.some(section => section.dataset.tag === requested) ? requested : 'all';
      links.forEach(link => {
        const active = link.dataset.tag === selected;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
      sections.forEach(section => {
        section.hidden = selected !== 'all' && section.dataset.tag !== selected;
      });
    }
    links.forEach(link => {
      link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
        event.preventDefault();
        const url = new URL(location.href);
        url.hash = '';
        if (link.dataset.tag === 'all') url.searchParams.delete('t');
        else url.searchParams.set('t', link.dataset.tag);
        if (url.href !== location.href) history.pushState(null, '', url);
        filterTopics();
      });
    });
    window.addEventListener('popstate', filterTopics);
    window.addEventListener('hashchange', filterTopics);
    filterTopics();
  }
})();
