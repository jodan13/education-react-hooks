const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');

// Run npm run build first. Set CHROMIUM to use a custom browser executable.
test('validates input, renders a search result and navigates to About', async t => {
  const root = path.resolve('build');
  assert.ok(fs.existsSync(path.join(root, 'index.html')), 'Run npm run build first');
  const browser = await chromium.launch(process.env.CHROMIUM
    ? { executablePath: process.env.CHROMIUM }
    : { channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ serviceWorkers: 'block' });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const cors = { 'Access-Control-Allow-Origin': '*' };
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === 'http://localhost') {
      const file = path.resolve(root, url.pathname.slice(1) || 'index.html');
      if (file.startsWith(root + path.sep) && fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
        return route.fulfill({ path: file });
      }
    }
    if (url.hostname === 'api.github.com' && url.pathname === '/search/users') {
      assert.equal(url.searchParams.get('q'), 'sample');
      return route.fulfill({ json: { items: [{ id: 1, login: 'sample' }] }, headers: cors });
    }
    return route.abort();
  });
  await page.goto('http://localhost/');
  const input = page.locator('input');
  await input.press('Enter');
  await page.locator('.alert').waitFor();
  await input.fill('sample');
  await input.press('Enter');
  await page.locator('a[href="/profile/sample"]').waitFor();
  await page.locator('a[href="/about"]').click();
  assert.equal(new URL(page.url()).pathname, '/about');
  assert.deepEqual(errors, []);
});
