(function() {
  const root = document.documentElement;

  function getCSSValue(name) {
    try { return (window.getComputedStyle(root).getPropertyValue(name) || '').trim(); }
    catch (e) { return ''; }
  }

  function setThemeColor(finalColor) {
    const meta = document.querySelector('meta[name="theme-color"]');
    const button = document.getElementById('themeToggle');
    if (button) {
      button.title = finalColor === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', button.title);
    }
    if (!meta) return true;
    const bg = getCSSValue('--bg');
    if (bg) meta.setAttribute('content', bg);
    const text = getCSSValue('--text');
    if (bg) root.style.backgroundColor = bg;
    if (text) root.style.color = text;
    root.style.colorScheme = finalColor;
    return true;
  }

  function applyTheme(isDark, persist) {
    var finalColor = isDark ? 'dark' : 'light'
    root.setAttribute('data-theme', finalColor);
    setThemeColor(finalColor);
    if (persist) { try { localStorage.setItem('appearance', finalColor); } catch {} }
    try { document.dispatchEvent(new CustomEvent('theme:change', { detail: finalColor })); } catch {}
  }

  setThemeColor(root.dataset.theme);

  window.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.addEventListener('click', () => {
        applyTheme(root.getAttribute('data-theme') !== 'dark', true);
      });
    }
  }, { once: true });
})();

