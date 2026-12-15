(function () {
  document.addEventListener('click', function (e) {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.closest('.article-map') || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    // Native fragment navigation preserves the reading position in history.
    if (a.matches('.footnote, .reversefootnote')) return;
    const id = a.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      const offset = parseFloat(getComputedStyle(target).scrollMarginTop) || 70;
      const y = target.getBoundingClientRect().top + window.scrollY - offset;
      const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (a.classList.contains('skip-link') && typeof target.focus === 'function') {
        target.focus({ preventScroll: true });
      }
      if (history && history.pushState) {
        history.pushState(null, '', '#' + id);
      }
    }
  });

  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');
  if (header && toggle && nav) {
    var navQuery = window.matchMedia ? window.matchMedia('(max-width: 780px)') : null;
    var syncNavA11y = function () {
      var isOpen = header.classList.contains('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      if (navQuery && navQuery.matches) {
        nav.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
      } else {
        nav.setAttribute('aria-hidden', 'false');
      }
    };

    toggle.addEventListener('click', function () {
      header.classList.toggle('open');
      syncNavA11y();
    });
    header.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('open')) {
        header.classList.remove('open');
        syncNavA11y();
        toggle.focus();
      }
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        header.classList.remove('open');
        syncNavA11y();
      });
    });

    if (navQuery) {
      if (typeof navQuery.addEventListener === 'function') {
        navQuery.addEventListener('change', syncNavA11y);
      } else if (typeof navQuery.addListener === 'function') {
        navQuery.addListener(syncNavA11y);
      }
    }
    syncNavA11y();
  }
})();

// Progress bar
(function() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  var bar = document.getElementById('progress');
  if (!bar) return;
  function update() {
    var h = document.documentElement;
    var sc = h.scrollTop || document.body.scrollTop;
    var max = h.scrollHeight - h.clientHeight;
    var pct = max ? (sc / max) : 0;
    bar.style.transform = 'scaleX(' + pct + ')';
  }
  var frame;
  function schedule() {
    if (!frame) frame = requestAnimationFrame(function() {
      frame = null;
      update();
    });
  }
  schedule();
  document.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  if (window.ResizeObserver) new ResizeObserver(schedule).observe(document.body);
})();

(function() {
  var placements = document.querySelectorAll('[data-ea-publisher]');
  if (!placements.length) return;

  function removeAll() {
    placements.forEach(node => node.remove());
  }

  function attachListener() {
    if (window.ethicalads && window.ethicalads.wait && typeof window.ethicalads.wait.then === 'function') {
      window.ethicalads.wait.then(function(result) {
        if (!result || !result.length) {
          removeAll();
        }
      }).catch(function() {
        removeAll();
      });
      return true;
    }
    return false;
  }

  var client = document.createElement('script');
  client.src = 'https://media.ethicalads.io/media/client/ethicalads.min.js';
  client.async = true;
  client.onerror = removeAll;
  client.onload = function() {
    if (!attachListener()) window.addEventListener('load', function() {
      if (!attachListener()) removeAll();
    }, {once: true});
  };
  document.body.appendChild(client);
})();
