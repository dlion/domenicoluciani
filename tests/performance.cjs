// Cold local navigations. Sample after fonts settle, before any user interaction.
// Exclude third parties to keep the CI measurements reproducible.
const { chromium } = require('playwright-core');
const fs = require('node:fs');
const origin = 'http://127.0.0.1:4000';
const paths = ['/', '/photos/', '/about/', '/notes/', '/now/', '/search/?q=Go',
  '/2024/05/07/create-dns-resolver.html', '/2025/11/14/the-physics-of-software-development.html'];

async function measure(browser, path, width) {
  const page = await browser.newPage({ viewport: { width, height: 844 }, deviceScaleFactor: width < 500 ? 2 : 1 });
  try {
    await page.route('**/*', route => new URL(route.request().url()).origin === origin
      ? route.continue() : route.abort());
    await page.addInitScript(() => {
      const sample = window.sample = { lcp: 0, shift: 0, longest: 0 };
      for (const type of ['largest-contentful-paint', 'layout-shift', 'longtask']) {
        new PerformanceObserver(list => {
          for (const e of list.getEntries()) {
            if (type === 'largest-contentful-paint') sample.lcp = e.startTime;
            if (type === 'layout-shift' && !e.hadRecentInput) sample.shift += e.value;
            if (type === 'longtask') sample.longest = Math.max(sample.longest, e.duration);
          }
        }).observe({ type, buffered: true });
      }
    });
    await page.goto(origin + path);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.waitForTimeout(500);
    const result = await page.evaluate(() => {
      const resources = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')]
        .filter(e => e.name.startsWith(location.origin + '/') && e.encodedBodySize);
      const kb = pattern => Math.round(resources.filter(e => pattern.test(e.name))
        .reduce((sum, e) => sum + e.encodedBodySize, 0) / 1000);
      return [kb(/./), kb(/\.woff2/), kb(/\.(webp|jpe?g|png)/i), resources.length,
        Math.round(sample.lcp), sample.shift.toFixed(3), sample.longest];
    });
    console.log('PERF', width, path, result.join(' '));
    return '| ' + [width, path, ...result].join(' | ') + ' |';
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const rows = ['### Initial render on localhost (no compression or third parties)',
    '| Width | Path | kB | Fonts kB | Images kB | Requests | LCP ms | Shift sum | Longest task ms |',
    '|---|---|---|---|---|---|---|---|---|'];
  try {
    for (const width of [390, 1280]) {
      for (const path of paths) rows.push(await measure(browser, path, width));
    }
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, rows.join('\n') + '\n');
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
