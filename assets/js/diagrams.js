(function () {
  var collectMermaidSources = function () {
    document.querySelectorAll('code.language-mermaid').forEach(function (code) {
      var source = code.textContent.trim();
      if (!source) return;
      var container = document.createElement('div');
      container.className = 'mermaid';
      container.dataset.diagram = source;
      container.textContent = source;
      var pre = code.closest('pre');
      if (pre && typeof pre.replaceWith === 'function') {
        pre.replaceWith(container);
      } else if (code.parentNode) {
        code.parentNode.replaceChild(container, code);
      }
    });
  };

  var mermaidConfigFor = function (themeName) {
    var isDark = (themeName === 'dark');
    // Amber accent that works on both themes
    var amber500 = '#f59e0b';
    var amber400 = '#fbbf24';
    var textDark = '#e5e7eb';
    var textLight = '#111827';
    return {
      startOnLoad: false,
      theme: 'base',
      themeVariables: {
        fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Ubuntu, Cantarell, 'Noto Sans', 'Helvetica Neue', Arial",
        primaryColor: isDark ? '#1f2937' : '#fff7ed',
        secondaryColor: isDark ? '#111827' : '#fffbeb',
        tertiaryColor: isDark ? '#1f2937' : '#fef3c7',
        primaryTextColor: isDark ? textDark : textLight,
        lineColor: amber400,
        primaryBorderColor: amber500,
        clusterBkg: isDark ? '#111827' : '#fff7ed',
        clusterBorder: amber500,
        edgeLabelBackground: isDark ? '#334155' : '#fde68a',
        noteBkgColor: isDark ? '#374151' : '#fff7ed',
        noteBorderColor: amber500,
        activationBkgColor: isDark ? '#1f2937' : '#fff7ed',
        activationBorderColor: amber500
      }
    };
  };

  // Keep the readable source until the library is ready. Load once per article.
  const diagrams = document.querySelectorAll('code.language-mermaid, .mermaid');
  if (!diagrams.length) return;

  async function render() {
    const theme = document.documentElement.dataset.theme;
    const containers = document.querySelectorAll('.mermaid');
    window.mermaid.initialize(mermaidConfigFor(theme));
    for (const el of containers) {
      el.dataset.diagram ||= el.textContent.trim();
      el.removeAttribute('data-processed');
      el.textContent = el.dataset.diagram;
    }
    try {
      await window.mermaid.run({ nodes: containers });
    } catch (error) {
      console.error('Mermaid render failed', error);
    }
  }

  function start() {
    collectMermaidSources();
    let pending = render();
    document.addEventListener('theme:change', () => {
      pending = pending.then(render);
    });
  }

  function load() {
    if (window.mermaid) return start();
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js';
    script.onload = start;
    document.head.appendChild(script);
  }

  if (!window.IntersectionObserver) return load();
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    load();
  }, { rootMargin: '600px 0px' });
  diagrams.forEach(el => observer.observe(el.closest('pre') || el));
})();
