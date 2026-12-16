// Run against the generated site. Keep external widgets and analytics offline in CI.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const origin = 'http://127.0.0.1:4000';
const pair = '/2022/07/22/misleading-pair-programming.html';
const physics = '/2025/11/14/the-physics-of-software-development.html';
const dns = '/2024/05/07/create-dns-resolver.html';
const paths = ['/', '/page/2/', '/about/', '/now/', '/someday/', '/rss/', '/stats/',
  '/bookmarks/', '/2024/11/01/bookmarks.html', '/photos/', '/notes/', '/tags/?t=work',
  '/search/', '/404.html', pair, physics, dns];

async function run() {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ colorScheme: 'light', reducedMotion: 'reduce' });
    page.setDefaultTimeout(5000);
    await page.route('**/*', route => new URL(route.request().url()).origin === origin
      ? route.continue() : route.abort());
    const errors = [];
    page.on('pageerror', error => errors.push(page.url() + ' ' + error.message));
    for (const width of [360, 868, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of paths) {
        const response = await page.goto(origin + path);
        const context = path + ' at ' + width;
        assert.equal(response.status(), 200, context);
        await page.evaluate(() => document.fonts.ready.then(() => true));
        const layout = await page.evaluate(() => {
          const root = document.documentElement;
          const heading = document.querySelector('main h1');
          const tweet = document.querySelector('.twitter-tweet')?.getBoundingClientRect();
          return {
            overflow: root.scrollWidth - root.clientWidth,
            title: heading && heading.offsetHeight > 0 && heading.offsetWidth > 0,
            offset: tweet && Math.abs(tweet.left + tweet.width / 2 - root.clientWidth / 2)
          };
        });
        assert.ok(layout.overflow <= 1, context + ': overflow ' + layout.overflow);
        assert.ok(layout.title, context + ': missing title');
        if (path === pair) assert.ok(layout.offset <= 1, context + ': off-center embed');
        if (path === dns) assert.ok(await page.locator('.code-toolbar').first().isVisible(), context);
        if (path === physics) assert.ok(await page.locator('.byline-author').isVisible(), context);
        for (const theme of ['dark', 'light']) {
          await page.emulateMedia({ colorScheme: theme });
          await page.waitForFunction(value => document.documentElement.dataset.theme === value, theme);
          assert.ok(await page.evaluate(() => {
            const root = document.documentElement;
            const style = getComputedStyle(root);
            return root.scrollWidth <= root.clientWidth + 1 &&
              style.colorScheme === root.dataset.theme &&
              document.querySelector('meta[name="theme-color"]').content === style.getPropertyValue('--bg').trim();
          }), context + ' in ' + theme);
        }
      }
    }

    await page.locator('#themeToggle').click();
    await page.reload();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.locator('#themeToggle').click();

    await page.goto(origin + '/2020/12/03/sviluppatori-italiani-estero.html');
    const embed = page.locator('.external-media');
    assert.equal(await embed.locator('iframe').count(), 0);
    await embed.locator('button').click();
    assert.equal(await embed.locator('iframe').getAttribute('src'), 'https://www.youtube-nocookie.com/embed/Gq0UuH5bqmA');
    await embed.locator('button').click();
    assert.equal(await embed.locator('iframe').count(), 0);

    for (const section of ['notes', 'photos']) {
      await page.goto(origin + '/' + section + '/?q=zzzzzzzzzzzzzz');
      await page.locator('.explore-empty a').click();
      assert.equal(new URL(page.url()).search, '');
      assert.equal(await page.locator('.explore-empty').isVisible(), false);
    }
    await page.locator('[data-photo-open]').first().click();
    assert.ok(await page.locator('#photoViewer').evaluate(dialog =>
      getComputedStyle(dialog).backgroundColor === getComputedStyle(document.documentElement).backgroundColor));
    const photo = page.url();
    await page.locator('[data-photo-next]').click();
    assert.notEqual(page.url(), photo);
    await page.goBack();
    await page.locator('#photoViewer').waitFor({ state: 'hidden' });

    // Keep the full image pending while closing, reopening and advancing.
    const cards = page.locator('.photo-card:visible');
    const delayedCard = cards.nth(2);
    const large = new URL(await delayedCard.getAttribute('data-photo-src'), origin).href;
    let release;
    const pending = new Promise(resolve => { release = resolve; });
    await page.route(large, async route => {
      await pending;
      await route.continue();
    });
    const requested = page.waitForRequest(large);
    await delayedCard.locator('[data-photo-open]').click();
    await requested;
    const image = page.locator('#photoViewerImage');
    const thumbnail = await delayedCard.locator('img').evaluate(img => img.currentSrc || img.src);
    assert.equal(await image.evaluate(img => img.src), thumbnail);
    await page.locator('[data-photo-next]').click();
    const nextPhoto = await cards.nth(3).getAttribute('data-photo-src');
    release();
    await page.waitForFunction(src => document.querySelector('#photoViewerImage').src === src,
      new URL(nextPhoto, origin).href);
    await page.locator('[data-photo-close]').click();
    await page.locator('#photoViewer').waitFor({ state: 'hidden' });

    const card = page.locator('.photo-card:has(.photo-tag)[data-photo-location*="Cát Bà"]').first();
    const tag = card.locator('.photo-tag').first();
    const expected = new URL(await tag.getAttribute('href'), origin).searchParams.get('tag');
    await tag.click();
    assert.equal(new URL(page.url()).searchParams.get('tag'), expected);
    await page.locator('#photosSearch').fill('cat ba');
    await page.waitForFunction(() => new URL(location.href).searchParams.get('q') === 'cat ba');
    assert.ok(await page.locator('.photo-card:visible').count() > 0);

    await page.goto(origin + '/rss/');
    const copy = page.locator('[data-copy-feed]');
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', { value: {
        writeText: async text => { window.copiedText = text; }
      } });
    });
    await copy.click();
    await copy.click();
    assert.equal(await page.evaluate(() => window.copiedText), await copy.getAttribute('data-copy-feed'));
    await page.getByText('Copy feed URL', { exact: true }).waitFor();
    await page.evaluate(() => {
      navigator.clipboard.writeText = async () => { throw new Error('denied'); };
    });
    await copy.click();
    await page.getByText('Copy failed', { exact: true }).waitFor();
    assert.ok(await page.locator('[data-feed-fallback]').isVisible());
    await page.locator('.feed-heading a').click();
    assert.equal(new URL(page.url()).hash, '#older-entries');
    await page.locator('.feed-year').last().locator('summary').click();
    assert.ok(await page.locator('.feed-year a').last().isVisible());
    // Slow or unavailable diagram dependencies must not block reading.
    const article = '/2024/02/12/creating-an-application-layer-load-balancer.html';
    let downloads = 0;
    await page.route('**/mermaid.min.js', route => {
      downloads++;
      return route.fulfill({ contentType: 'application/javascript', body:
        'window.mermaid = {initialize() {}, run({nodes}) {for (const node of nodes) node.dataset.processed = "true";}}' });
    });
    await page.setViewportSize({width: 390, height: 600});
    await page.goto(origin + article);
    assert.equal(downloads, 0);
    const blocks = page.locator('code.language-mermaid');
    const total = await blocks.count();
    assert.ok(total > 0);
    await blocks.first().evaluate(el => el.scrollIntoView());
    await page.waitForFunction(n => document.querySelectorAll('.mermaid[data-processed]').length === n, total);
    assert.equal(downloads, 1);
    assert.deepEqual(errors, []);
    console.log(paths.length * 3 + ' layouts, filters, photo history and clipboard passed');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
