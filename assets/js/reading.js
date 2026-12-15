(function () {
  document.querySelectorAll('.post-content .footnote').forEach(link => {
    link.setAttribute('aria-label', 'Footnote ' + link.textContent.trim());
  });

  const headings = document.querySelectorAll('.post-content h2, .post-content h3, .post-content h4');
  headings.forEach(function (h) {
    if (h.closest('.footnotes') || !h.textContent.trim()) return;
    if (!h.id) {
      h.id = h.textContent.trim().toLowerCase().replace(/[^\w]+/g, '-').replace(/(^-|-$)/g, '');
    }
    if (h.querySelector('.heading-anchor')) return;

    const anchor = document.createElement('a');
    anchor.href = '#' + h.id;
    anchor.className = 'heading-anchor';
    anchor.dataset.label = 'Copy link to "' + h.textContent.trim() + '"';
    anchor.setAttribute('aria-label', anchor.dataset.label);
    anchor.innerHTML = `<svg viewBox="0 0 28 28" aria-hidden="true">
      <path d="M11 12L17 6C23 1 29 9 23 14L18 18Q15 20 12 17M17 16L11 22C5 28 -1 20 5 15L10 10Q13 8 16 11M10 18Q14 13 18 10"/>
    </svg>`;
    h.classList.add('has-anchor');
    h.appendChild(anchor);
    bindGardenCopy(anchor, () => anchor.href, 'anchor');

    h.addEventListener('click', function (event) {
      if (event.target.closest('.heading-anchor')) return;
      if (window.getSelection && window.getSelection().toString()) return;
      anchor.click();
    });
  });

  const prettifyLang = function (lang) {
    if (!lang) return '';
    const normalized = lang.toLowerCase();
    const map = {
      js: 'JS', javascript: 'JS', jsx: 'JSX',
      ts: 'TS', typescript: 'TS', tsx: 'TSX',
      go: 'Go', golang: 'Go',
      py: 'Python', python: 'Python',
      rb: 'Ruby', ruby: 'Ruby',
      rs: 'Rust', rust: 'Rust',
      java: 'Java', kotlin: 'Kotlin', swift: 'Swift',
      php: 'PHP',
      c: 'C', cpp: 'C++', cxx: 'C++', 'c++': 'C++',
      cs: 'C#', csharp: 'C#', 'c#': 'C#',
      objc: 'Obj-C', objectivec: 'Obj-C',
      scala: 'Scala',
      bash: 'Bash', sh: 'Shell', shell: 'Shell', zsh: 'Zsh', fish: 'Fish',
      sql: 'SQL', yaml: 'YAML', yml: 'YAML', json: 'JSON', toml: 'TOML', ini: 'INI',
      dockerfile: 'Docker', make: 'Make', makefile: 'Make',
      diff: 'Diff', html: 'HTML', xml: 'XML', css: 'CSS', scss: 'SCSS', sass: 'Sass',
      plaintext: 'Text', text: 'Text'
    };
    if (map[normalized]) return map[normalized];
    return normalized.replace(/\b\w/g, function (ch) {
      return ch.toUpperCase();
    }).replace(/-/g, ' ');
  };

  document.querySelectorAll('.highlighter-rouge').forEach(function (block) {
    const pre = block.querySelector('pre');
    let match = pre && pre.className && pre.className.match(/language-([\w#+-]+)/i);
    if (!match && block.className) {
      match = block.className.match(/language-([\w#+-]+)/i);
    }
    const langName = match && match[1] ? prettifyLang(match[1]) : '';

    if (block.dataset.toolbar === 'ready') return;

    const highlight = block.querySelector('.highlight');
    if (!highlight) return;

    // Rouge emits Name for Go variables, struct keys and exported identifiers.
    // Keep its tokens intact so selection and copying preserve the source.
    if (langName === 'Go') {
      highlight.querySelectorAll('span.n').forEach(function (name) {
        const next = name.nextElementSibling;
        if (next && next.matches('.o') && next.textContent === ':') {
          name.classList.add('go-key');
        } else if (/^\p{Lu}/u.test(name.textContent)) {
          name.classList.add('go-exported');
        }
      });
    }

    const toolbar = document.createElement('div');
    toolbar.className = 'code-toolbar';

    const meta = document.createElement('div');
    meta.className = 'code-meta';

    const toggleButton = document.createElement('button');
    toggleButton.type = 'button';
    toggleButton.className = 'code-toggle';
    toggleButton.setAttribute('aria-expanded', 'true');
    toggleButton.setAttribute('aria-label', 'Collapse code');
    toggleButton.innerHTML = '<svg viewBox="0 0 12 8" aria-hidden="true"><polyline points="1 1 6 7 11 1"></polyline></svg>';

    const langLabel = document.createElement('span');
    langLabel.className = 'code-lang';
    langLabel.textContent = langName || 'Code';

    meta.appendChild(toggleButton);
    toggleButton.appendChild(langLabel);

    const copyButton = document.createElement('button');
    copyButton.type = 'button';
    copyButton.className = 'code-copy';
    copyButton.dataset.label = 'Copy';
    copyButton.setAttribute('aria-label', 'Copy code');

    const copyIconWrapper = document.createElement('span');
    copyIconWrapper.className = 'code-copy-icon';
    copyIconWrapper.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 6Q11 5 17 6L16 17Q12 18 6 17ZM3 13Q2 8 3 3L13 2"/></svg>';

    const copySrText = document.createElement('span');
    copySrText.className = 'visually-hidden';
    copySrText.textContent = 'Copy code';

    copyButton.appendChild(copyIconWrapper);
    copyButton.appendChild(copySrText);

    toolbar.appendChild(meta);
    toolbar.appendChild(copyButton);

    block.insertBefore(toolbar, highlight);

    const updateCollapsedState = function (collapsed) {
      block.classList.toggle('is-collapsed', collapsed);
      toggleButton.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      toggleButton.setAttribute('aria-label', collapsed ? 'Expand code' : 'Collapse code');
      if (highlight) {
        highlight.setAttribute('aria-hidden', collapsed ? 'true' : 'false');
      }
    };

    updateCollapsedState(false);

    bindGardenCopy(copyButton, () => {
      const code = block.querySelector('.rouge-code pre') || highlight.querySelector('pre');
      return code?.textContent;
    }, 'code');

    toggleButton.addEventListener('click', function () {
      const collapsed = block.classList.contains('is-collapsed');
      updateCollapsedState(!collapsed);
    });

    block.dataset.toolbar = 'ready';
  });
})();
