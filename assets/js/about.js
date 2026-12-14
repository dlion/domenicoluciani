/* The directory works independently of the map and its network dependencies. */
(function () {
  const root = document.getElementById('placesMap');
  if (!root) return;
  const search = document.getElementById('placesSearch');
  const count = document.getElementById('placesCount');
  const empty = document.getElementById('placesEmpty');
  const reset = document.getElementById('atlasReset');
  const hint = document.getElementById('placesMapHint');
  const groups = Array.from(document.querySelectorAll('[data-place-group]'));
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const locations = window.ABOUT_PHOTOS.map(normalize);
  const rows = Array.from(document.querySelectorAll('[data-place-entry]'), row => {
    const button = row.querySelector('.place-focus');
    const photos = row.querySelector('.place-photos');
    const { placeName, country } = button.dataset;
    const place = window.ABOUT_PLACES.find(p => p.name === placeName && p.country === country);
    const name = normalize(placeName);
    photos.hidden = !locations.some(location => location.includes(name));
    return { row, button, photos, place, query: normalize(row.dataset.placeSearch) };
  });
  let map;
  let selected;

  function select(button) {
    if (selected) selected.removeAttribute('aria-current');
    selected = button;
    if (selected) selected.setAttribute('aria-current', 'true');
  }

  function filter() {
    const query = normalize(search.value);
    const bounds = [];
    let visible = 0;
    if (map) map.closePopup();
    rows.forEach(({ row, marker, query: text }) => {
      row.hidden = !text.includes(query);
      if (!row.hidden) visible++;
      if (!marker) return;
      if (row.hidden) marker.remove();
      else {
        marker.addTo(map);
        bounds.push(marker.getLatLng());
      }
    });
    groups.forEach(group => {
      const matches = group.querySelectorAll('[data-place-entry]:not([hidden])').length;
      group.hidden = !matches;
      group.open = query ? !!matches : group.hasAttribute('data-expanded');
      group.querySelector('summary').textContent = group.dataset.placeGroup + ' · ' + matches;
    });
    count.textContent = visible + (visible === 1 ? ' place' : ' places');
    empty.hidden = visible !== 0;
    if (bounds.length) map.fitBounds(bounds, { padding: [24, 24], maxZoom: 7, animate: false });
  }
  let frame;
  search.addEventListener('input', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(filter);
  });
  reset.addEventListener('click', () => {
    search.value = '';
    filter();
  });
  filter();

  function loadAsset(src, stylesheet = false) {
    return new Promise((resolve, reject) => {
      const tag = document.createElement(stylesheet ? 'link' : 'script');
      if (stylesheet) {
        tag.rel = 'stylesheet';
        tag.href = src;
      } else tag.src = src;
      const timeout = setTimeout(() => reject(new Error('Map script timed out')), 12000);
      tag.onload = () => { clearTimeout(timeout); resolve(); };
      tag.onerror = () => { clearTimeout(timeout); reject(new Error('Map script unavailable')); };
      if (stylesheet) document.head.insertBefore(tag, document.querySelector('link[href*="/css/about.css"]'));
      else document.head.appendChild(tag);
    });
  }

  async function loadBasemap() {
    let vector;
    let timer;
    let changeTheme;
    function fallback() {
      clearTimeout(timer);
      if (changeTheme) document.removeEventListener('theme:change', changeTheme);
      if (vector && map.hasLayer(vector)) {
        try { map.removeLayer(vector); } catch { /* WebGL initialization failed before the layer mounted. */ }
      }
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        className: 'raster-base', noWrap: true,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
      }).addTo(map);
    }
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return fallback();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const style = () => 'https://tiles.openfreemap.org/styles/' +
      (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'positron');
    try {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.1/dist/maplibre-gl.css';
      document.head.appendChild(css);
      await loadAsset('https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.1/dist/maplibre-gl.js');
      await loadAsset('https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.1.3/leaflet-maplibre-gl.js');
      vector = L.maplibreGL({ style: style(), attributionControl: {
        customAttribution: '<a href="https://openfreemap.org/">OpenFreeMap</a> © <a href="https://openmaptiles.org/">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      } });
      vector.addTo(map);
      const renderer = vector.getMaplibreMap();
      changeTheme = () => {
        clearTimeout(timer);
        timer = setTimeout(fallback, 15000);
        renderer.once('idle', () => clearTimeout(timer));
        renderer.setStyle(style());
      };
      document.addEventListener('theme:change', changeTheme);
      timer = setTimeout(fallback, 15000);
      renderer.once('load', () => clearTimeout(timer));
    } catch {
      fallback();
    }
  }

  async function start() {
    const leaflet = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet';
    try {
      await Promise.all([loadAsset(leaflet + '.css', true), loadAsset(leaflet + '.js')]);
      if (!window.L) throw new Error('Leaflet unavailable');
    } catch {
      root.hidden = true;
      hint.textContent = 'Map unavailable. Browse the list below.';
      return;
    }
    map = L.map(root, {
      minZoom: 1, maxZoom: 14, zoomSnap: .25, scrollWheelZoom: false,
      maxBounds: [[-85,-180],[85,180]], maxBoundsViscosity: .9
    });
    const colors = { living: '#22c55e', lived: '#f59e0b', visited: '#60a5fa' };
    rows.forEach(item => {
      const { place, button, photos } = item;
      if (!place) return;
      const coords = [place.lat, place.lon];
      const label = button.textContent;
      const marker = place.kind === 'living' ? L.marker(coords, {
        icon: L.divIcon({ className: 'pin-live', html: '<span class="live-dot"></span>', iconSize: [28,28] }),
        title: label, zIndexOffset: 1500
      }) : L.circleMarker(coords, {
        radius: place.kind === 'lived' ? 7 : 4.5, color: '#fff', weight: 1.25,
        fillColor: colors[place.kind], fillOpacity: .95
      });
      const popup = document.createElement('div');
      const name = document.createElement('strong');
      name.textContent = label;
      popup.append(name);
      if (!photos.hidden) {
        const link = photos.cloneNode(false);
        link.textContent = 'Explore related photos';
        popup.append(document.createElement('br'), link);
      }
      marker.bindTooltip(document.createTextNode(label)).bindPopup(popup);
      marker.on('popupopen', () => select(button));
      marker.on('popupclose', () => select(null));
      item.marker = marker;
      button.disabled = false;
      button.addEventListener('click', () => {
        map.setView(coords, Math.max(map.getZoom(), 7), { animate: false });
        marker.openPopup();
        root.focus({ preventScroll: true });
        root.scrollIntoView({ block: 'nearest' });
      });
    });
    reset.hidden = false;
    filter();
    if (map.getZoom() == null) map.setView([25, 0], 1);
    function sizeMarkers() {
      const radius = Math.max(3, Math.min(7, map.getZoom() + .75));
      rows.forEach(({ marker, place }) => {
        if (marker && place.kind === 'visited') marker.setRadius(radius);
        if (marker && place.kind === 'lived') marker.bringToFront();
      });
    }
    map.on('zoomend', sizeMarkers);
    sizeMarkers();
    loadBasemap();
    function zoom(enabled) {
      if (enabled) map.scrollWheelZoom.enable();
      else map.scrollWheelZoom.disable();
      hint.textContent = enabled ? 'Press Escape to release zoom.' : 'Select the map before zooming.';
    }
    root.addEventListener('click', () => zoom(true));
    root.addEventListener('focusin', () => zoom(true));
    root.addEventListener('focusout', event => { if (!root.contains(event.relatedTarget)) zoom(false); });
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        zoom(false);
        root.blur();
      }
    });
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(items => {
      if (items.some(item => item.isIntersecting)) {
        observer.disconnect();
        start();
      }
    }, { rootMargin: '450px' });
    observer.observe(root);
  } else start();
})();
