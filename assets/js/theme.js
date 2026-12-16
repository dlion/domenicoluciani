(function () {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const button = document.getElementById('themeToggle');
  const meta = document.querySelector('meta[name="theme-color"]');

  function preference() {
    try {
      const value = localStorage.getItem('appearance') || localStorage.getItem('theme');
      if (value === 'dark' || value === 'light') return value;
    } catch {}
    return system.matches ? 'dark' : 'light';
  }

  function apply(theme) {
    const changed = root.dataset.theme !== theme;
    root.dataset.theme = theme;
    if (button) {
      button.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', button.title);
    }
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--bg').trim();
    if (changed) document.dispatchEvent(new CustomEvent('theme:change', { detail: theme }));
  }

  apply(preference());
  button?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('appearance', next); } catch {}
    apply(next);
  });
  system.addEventListener('change', () => apply(preference()));
  window.addEventListener('storage', event => {
    if ([null, 'appearance', 'theme'].includes(event.key)) apply(preference());
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) apply(preference());
  });
})();
