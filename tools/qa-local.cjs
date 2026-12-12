const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const localPackages = process.env.PORTFOLIO_QA_SCRATCH === '1';
const testPackage = (name) => localPackages ? `../.qa-portfolio/${name}/package` : name;
const { chromium } = require(testPackage('playwright-core'));

const origin = `http://127.0.0.1:${process.env.PORTFOLIO_QA_PORT || 8765}`;
const routes = [
  ['/', 'Adarsh Kumar', 'Home'], ['/about/', 'About me.', 'About'], ['/education/', 'Education.', 'Education'],
  ['/experience/', 'Experience.', 'Experience'], ['/projects/', 'Projects.', 'Projects'],
  ['/posts/', 'Field notes.', 'Writing'], ['/contact/', 'Let’s connect.', 'Contact'], ['/pdf.html', 'Résumé.', null],
];
const projects = JSON.parse(fs.readFileSync('projects/projects.json', 'utf8'));
const { blogs } = JSON.parse(fs.readFileSync('posts/blogs.json', 'utf8'));
const assetFailures = new Set();
const deferredRemoteAssets = new Set();
const exceptions = new Set();
const axeIssues = {};
const dx = (message) => process.stdout.write(`${message}\n`);

function collect(page) {
  page.on('pageerror', (error) => exceptions.add(`${page.url()}: ${error.message}`));
  page.on('console', (message) => { if (message.type() === 'error') exceptions.add(`${page.url()}: ${message.text()}`); });
  page.on('response', (response) => {
    if (response.url().startsWith(origin) && response.status() >= 400) assetFailures.add(`${response.status()} ${response.url()}`);
  });
  return page;
}

async function protectPrivacy(context) {
  await context.route('**/*', async (route) => {
    if (route.request().url().startsWith(`${origin}/`)) {
      await route.continue();
    } else {
      deferredRemoteAssets.add(route.request().url());
      // Confirm the markup still points to the original URL, without fetching external images during QA.
      await route.fulfill({ contentType: 'image/gif', body: Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64') });
    }
  });
}

async function visit(page, route, heading) {
  const response = await page.goto(`${origin}${route}`);
  assert.ok(response.ok(), `Response for ${route}: ${response.status()}`);
  const h1 = page.locator('main h1:visible');
  await h1.waitFor();
  if (heading) assert.equal((await h1.innerText()).replace(/\s+/g, ' ').trim(), heading, route);
}

async function noOverflow(page, label) {
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const width = await page.evaluate(() => {
    const { clientWidth, scrollWidth } = document.documentElement;
    return { clientWidth, scrollWidth };
  });
  assert.ok(width.scrollWidth <= width.clientWidth + 1, `${page.url()}, ${label}: ${JSON.stringify(width)}`);
}

async function audit(page, label) {
  if (process.env.AXE !== '1') return;
  await page.addScriptTag({ path: require.resolve(`${testPackage('axe-core')}/axe.min.js`) });
  const issues = await page.evaluate(() => window.axe.run({
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
  }));
  if (issues.violations.length) axeIssues[label] = issues.violations.map(({ id, nodes }) => [id, nodes.map((node) => ({ target: node.target, summary: node.failureSummary }))]);
}

async function screenshot(page, name) {
  if (process.env.SCREENSHOTS !== '1') return;
  fs.mkdirSync('.qa-portfolio', { recursive: true });
  await page.screenshot({ path: `.qa-portfolio/${name}.png`, animations: 'disabled' });
}

(async () => {
  const browser = await chromium.launch({ channel: process.env.PORTFOLIO_BROWSER || 'chrome', headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, acceptDownloads: true });
    await protectPrivacy(context);
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin });
    const page = collect(await context.newPage());

    for (const [route, heading, active] of routes) {
      await visit(page, route, heading);
      if (active) assert.equal((await page.locator('.site-nav [aria-current="page"]').textContent()).replace(/^\d+/, ''), active);
      assert.ok((await page.locator('link[rel="canonical"]').getAttribute('href')).endsWith(route));
      assert.equal(await page.locator('main h1').count(), 1);
      await noOverflow(page, 'desktop');
      await audit(page, `${route} dark desktop`);
      if (['/', '/posts/', '/projects/'].includes(route)) await screenshot(page, route.replaceAll('/', '') || 'home');
    }
    await visit(page, '/404.html', 'Page not found.');
    assert.equal(await page.getByRole('link', { name: 'Back home' }).getAttribute('href'), '/');
    await visit(page, '/', 'Adarsh Kumar');
    assert.equal(await page.locator('.project-card').count(), 3);
    assert.equal(await page.locator('.archive-item').count(), 3);
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    await audit(page, 'Home light desktop');
    await screenshot(page, 'home-light');
    await page.getByRole('link', { name: 'View Projects' }).click();
    await page.waitForURL('**/projects/');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
    await audit(page, 'Projects light desktop');
    const cards = page.locator('.project-card');
    assert.equal(await cards.count(), projects.length);
    for (const [i, project] of projects.entries()) {
      const card = cards.nth(i);
      assert.equal(await card.locator('h3').innerText(), project.title);
      const links = await card.locator('a').evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href')));
      assert.deepEqual(links, [project.github, project.live].filter(Boolean));
    }
    for (const category of ['ai', 'fullstack', 'security', 'other', 'all']) {
      const button = page.locator(`[data-filter="${category}"]`);
      await button.click();
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('.project-card:visible').count(), projects.filter((project) => category === 'all' || project.categories.includes(category)).length);
    }
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();

    await visit(page, '/contact/', 'Let’s connect.');
    await page.getByRole('button', { name: 'Copy email' }).click();
    await page.getByText('Email copied.').waitFor();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await page.locator('[data-email]').innerText());

    await visit(page, '/pdf.html', 'Résumé.');
    for (const link of await page.locator('main a[download]').all()) {
      const href = await link.getAttribute('href');
      const reply = await page.request.get(new URL(href, page.url()).href);
      assert.ok(reply.ok());
      const filename = decodeURIComponent(href.replace(/^\.\//, ''));
      assert.ok((await reply.body()).equals(fs.readFileSync(path.join('v3.0', filename))));
      const promise = page.waitForEvent('download');
      await link.click();
      const download = await promise;
      assert.equal(download.suggestedFilename(), filename);
    }
    await visit(page, '/', 'Adarsh Kumar');
    await page.goto(`${origin}/#project`);
    await page.waitForURL('**/projects/');
    for (const target of ['/about/', '/education/', '/experience/', '/contact/']) {
      await page.goto(`${origin}/#${target.slice(1, -1)}`);
      await page.waitForURL(`**${target}`);
    }

    await visit(page, '/posts/', 'Field notes.');
    const archiveLinks = await page.locator('.archive-item h3 a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    assert.deepEqual(archiveLinks, blogs.map(({ id }) => `blog.html?id=${id}`));
    await page.locator('.archive-item h3 a').first().click();
    await page.locator('#reader-article').waitFor();
    await page.locator('.pager-older').click();
    await page.waitForURL('**id=server-scaling');
    await page.locator('#reader-article').waitFor();
    await page.getByRole('link', { name: 'Back to the archive' }).click();
    await page.waitForURL('**/posts/');

    for (const post of blogs) {
      await visit(page, `/posts/blog.html?id=${post.id}`);
      await page.locator('#reader-article').waitFor();
      assert.equal(await page.locator('#reader-title').innerText(), post.title);
      assert.equal(await page.locator('#reader-date').getAttribute('datetime'), post.date);
      assert.match(await page.locator('#reader-time').innerText(), /^[1-9]\d* min read$/);
      assert.ok((await page.locator('#reader-body').innerText()).length > 100);
      assert.equal(await page.locator('main h1:visible').count(), 1);
      assert.equal(await page.locator('.site-nav [aria-current="location"]').count(), 1);
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), `https://akn714.github.io/posts/blog.html?id=${post.id}`);
      await noOverflow(page, 'desktop article');
      for (const img of await page.locator('.prose img').all()) {
        await img.scrollIntoViewIfNeeded();
        await page.waitForFunction((selector) => {
          const image = [...document.querySelectorAll('.prose img')].find((node) => node.getAttribute('src') === selector);
          return image?.complete && image?.naturalWidth > 0;
        }, await img.getAttribute('src'));
      }
      if (post.id === 'nlp-zero-to-hero') {
        assert.ok(await page.locator('.prose .table-scroll').count());
        assert.ok(await page.locator('.prose pre code.hljs').count());
        assert.equal(await page.locator('.prose img').count(), 6);
        const outline = page.locator('#reader-outline-links a').nth(1);
        const hash = await outline.getAttribute('href');
        await outline.click();
        assert.ok(page.url().endsWith(hash));
        await page.evaluate(() => window.scrollTo(0, 0));
        await audit(page, 'NLP article dark desktop');
        await screenshot(page, 'article');
      }
    }
    await visit(page, '/posts/blog.html?id=missing', 'Article not found');
    await visit(page, '/posts/blog.html', 'Reading room');
    await page.goto(`${origin}/posts/blog.html?id=fullstack-journey`);
    await page.waitForURL('**id=text-preprocessing-nlp');
    await page.getByRole('heading', { level: 1, name: 'Text Preprocessing in NLP' }).waitFor();

    for (const width of [320, 390, 768, 1024, 1056, 1060]) {
      await page.setViewportSize({ width, height: 844 });
      for (const [route, heading] of routes) {
        await visit(page, route, heading);
        await noOverflow(page, `${width}px`);
        if (width === 390 && route === '/') {
          await audit(page, 'Home dark mobile');
          await screenshot(page, 'home-mobile');
          const menu = page.getByRole('button', { name: 'Open menu' });
          await menu.focus();
          await page.keyboard.press('Enter');
          assert.equal(await page.getByRole('button', { name: 'Close menu' }).getAttribute('aria-expanded'), 'true');
          assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-current')), 'page');
          await page.keyboard.press('Escape');
          assert.equal(await menu.getAttribute('aria-expanded'), 'false');
          assert.equal(await page.evaluate(() => document.activeElement.hasAttribute('data-menu-toggle')), true);
          await menu.click();
          await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Writing' }).click();
          await page.waitForURL('**/posts/');
        }
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await visit(page, '/posts/blog.html?id=nlp-zero-to-hero');
    await page.locator('#reader-article').waitFor();
    await noOverflow(page, 'mobile article');
    const summary = page.locator('#reader-outline summary');
    await summary.click();
    assert.equal(await page.locator('#reader-outline').evaluate((details) => details.open), true);
    await summary.click();
    await audit(page, 'NLP article dark mobile');
    await screenshot(page, 'article-mobile');

    const withoutScript = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    await protectPrivacy(withoutScript);
    const plain = collect(await withoutScript.newPage());
    await visit(plain, '/posts/', 'Field notes.');
    assert.equal(await plain.getByRole('link', { name: 'Read Markdown', exact: true }).count(), blogs.length);
    assert.equal(await plain.getByRole('navigation', { name: 'Primary' }).getByRole('link').count(), 7);
    await withoutScript.close();

    assert.deepEqual([...assetFailures], [], 'Local asset failures');
    assert.deepEqual([...exceptions], [], 'Console and runtime errors');
    assert.equal(deferredRemoteAssets.size, 2, 'Preserved remote image references');
    if (Object.keys(axeIssues).length) dx(JSON.stringify(axeIssues, null, 2));
    assert.equal(Object.keys(axeIssues).length, 0, 'Accessibility scan failures');
    dx(`Passed: ${routes.length + 1} static pages, ${blogs.length} articles, six responsive widths plus desktop, project links and filters, menu, theme, email copy, both PDF downloads, and legacy URLs. No local asset or browser console errors.`);
    if (process.env.AXE === '1') dx('No axe WCAG A/AA violations in scanned desktop/mobile pages.');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  console.error({ failures: [...assetFailures], exceptions: [...exceptions] });
  process.exitCode = 1;
});
