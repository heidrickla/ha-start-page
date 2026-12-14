// Browser regression check. No running server or network access required.
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');

const base = 'https://start.example/';
const prefix = base + 'nested/ingress/';
const www = path.resolve(__dirname, '../start_page/www');
const groups = ['Home', 'Network', 'Office', 'Storage', 'Media', 'Apps'].map((name, i) => ({
  name,
  cards: Array.from({length: [11, 3, 11, 1, 7, 16][i]}, (_, j) => ({
    name: name + ' ' + (j + 1),
    id: i + '-' + j,
    description: 'A description for this service that should wrap in details view',
    url: 'https://host' + i + '-' + j + '.example/'
  }))
}));
Object.assign(groups[0].cards[0], {name: 'Books', monitor: 'library', description: 'Reading room'});
Object.assign(groups.at(-1).cards[0], {name: 'Editor', url: '[HA]/app/editor'});
groups[1].cards[0].url = 'https://[HOST]:4321/';
const model = {title: 'Library', tagline: 'start here', groups, home_assistant: {ssl: true, port: 8123}};
const healthy = {checked_at: '2026-04-21T12:00:00Z', monitors: {library: {status: 'up', response_ms: 2}}};

async function fixture(browser, width, {framed = false, data = model, blocked = false} = {}) {
  const page = await browser.newPage({viewport: {width, height: 800}, reducedMotion: 'reduce'});
  page.setDefaultTimeout(4000);
  const errors = [];
  const unexpected = [];
  page.on('pageerror', error => errors.push(error.message));
  if (blocked) await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {get() { throw new Error('Storage disabled'); }});
  });
  await page.context().route('**/*', route => {
    const url = route.request().url();
    if (url === base) return route.fulfill({contentType: 'text/html',
      body: '<iframe style="width:100%;height:95vh" sandbox="allow-scripts allow-same-origin allow-popups" src="' + prefix + '"></iframe>'});
    const file = url.slice(prefix.length) || 'index.html';
    if (url.startsWith(prefix)) {
      if (file === 'services.json') return route.fulfill({json: data});
      if (file === 'status.json') return route.fulfill({json: healthy});
      if (['index.html', 'styles.css', 'app.js', 'glyph.png', 'airgap-theme/theme.css', 'airgap-theme/theme.js'].includes(file)) {
        return route.fulfill({path: path.join(www, file)});
      }
    }
    if (url === 'https://host0-0.example/' || url === base + 'app/editor') {
      return route.fulfill({body: 'Destination', contentType: 'text/plain'});
    }
    unexpected.push(url);
    return route.abort();
  });
  await page.goto(framed ? base : prefix);
  const view = framed ? page.frames()[1] : page;
  await view.waitForFunction(() => document.querySelector('#status')?.textContent.includes('Checked'));
  const close = async () => {
    assert.deepEqual(errors, []);
    assert.deepEqual(unexpected, []);
    await page.context().close();
  };
  return {page, view, close};
}

async function navigate(browser, width) {
  const {page, close} = await fixture(browser, width);
  const search = page.locator('#filter');
  const links = page.locator('#groups .service:visible');
  assert.equal(await links.count(), 49);
  assert.equal(await page.locator('#favorites').isVisible(), false);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  assert.equal(await page.locator('#groups a').first().getAttribute('target'), null);
  assert.equal(await page.locator('a:has-text("Editor")').getAttribute('href'), 'https://start.example:8123/app/editor');
  assert.equal(await page.locator('a:has-text("Network 1")').getAttribute('href'), 'https://start.example:4321/');
  for (const mode of ['light', 'default', 'dark']) {
    await page.click('#themetoggle');
    assert.equal(await page.locator('html').getAttribute('data-theme'), mode);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  }
  await page.keyboard.press('/');
  assert(await search.evaluate(node => node === document.activeElement));
  await search.fill('start here');
  assert.equal(await links.count(), 0);
  assert(await page.isVisible('#empty'));
  await page.click('#clear');
  await search.fill('room home');
  assert.equal(await links.count(), 1);
  await page.getByRole('button', {name: 'Favorite Books'}).click();
  assert.equal(await page.locator('.service:visible').count(), 1);
  await search.press('Escape');
  assert.equal(await page.locator('#favorites .name').textContent(), 'Books');
  assert(!await page.evaluate(() => JSON.stringify(localStorage).includes('host0-0')));
  await page.reload();
  await page.waitForSelector('#favorites .status-word.up');
  assert.equal(await page.locator('.star[aria-pressed=true]').count(), 2);
  await page.evaluate(() => applyStatus({monitors: {library: {status: 'down'}},
    checked_at: '2026-04-21T12:00:00Z', error_since: '2026-04-21T12:02:00Z', error: 'offline'}));
  assert.equal(await page.locator('.status-word.stale').count(), 2);
  assert.equal(await page.locator('#favorites .status-word').textContent(), 'Last: down');
  await page.evaluate(s => applyStatus(s), healthy);
  assert.equal(await page.locator('.status-word.up').count(), 2);
  await page.click('#favorites .star');
  assert(!await page.isVisible('#favorites'));
  assert.equal(await page.locator('.star[aria-pressed=true]').count(), 0);
  await search.fill('host0-0.example');
  assert.equal(await links.count(), 1);
  if (width <= 864) {
    await page.click('#jump');
    await page.keyboard.press('Escape');
    assert(await page.locator('#jump').evaluate(node => node === document.activeElement));
    await page.click('#jump');
  }
  await page.locator('nav a').last().click();
  assert.equal(await search.inputValue(), '');
  assert.equal(await page.locator('h2:focus').textContent(), 'Apps');
  assert.equal(await page.locator('[aria-current]').getAttribute('href'), '#group-6');
  const header = await page.locator('header').boundingBox();
  const last = await page.locator('h2:focus').boundingBox();
  assert(last.y >= header.height && last.y < 760);
  const anchor = await page.evaluateHandle(() => [...document.querySelectorAll('main h2, .links li')]
    .find(el => el.getBoundingClientRect().top >= document.querySelector('header').offsetHeight));
  const y = () => anchor.evaluate(el => el.getBoundingClientRect().top);
  const before = await y();
  await page.click('#details');
  assert(Math.abs(await y() - before) < 2, 'turning on descriptions shifted the visible row');
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForFunction(() => document.querySelector('nav [aria-current]')?.hash === '#group-1');
  await page.reload();
  await page.waitForSelector('.description:visible');
  await search.fill('office');
  await search.press('Enter');
  assert.equal(await links.count(), 11);
  await search.fill('books');
  await search.dispatchEvent('keydown', {key: 'Enter', isComposing: true});
  assert.equal(page.url(), prefix);
  await search.press('Enter');
  await page.waitForURL('https://host0-0.example/');
  await close();
}

async function extraCases(browser) {
  const {page, view, close} = await fixture(browser, 1024, {framed: true});
  await view.fill('#filter', 'editor');
  await view.click('.star:visible');
  await view.press('#filter', 'Escape');
  const link = view.locator('#favorites a');
  assert.equal(await link.getAttribute('rel'), 'noopener');
  const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);
  await popup.waitForURL(base + 'app/editor');
  assert(await popup.evaluate(() => window.opener === null));
  assert.equal(view.url(), prefix);
  await close();

  const empty = await fixture(browser, 390, {data: {groups: [], discovery_error: 'Not ready'}});
  assert.match(await empty.page.textContent('#nocards'), /Not ready/);
  await empty.page.fill('#filter', 'books');
  assert(!await empty.page.isVisible('#empty'));
  await empty.close();

  const long = 'Wide'.repeat(60);
  const data = {title: long, groups: [{name: long, cards: [{...groups[0].cards[0], name: long, description: long}]}]};
  const limited = await fixture(browser, 320, {data, blocked: true});
  await limited.page.click('.star');
  await limited.page.click('#details');
  assert(await limited.page.isVisible('#favorites a'));
  assert(await limited.page.isVisible('#saved.warning'));
  await limited.page.click('#jump');
  assert.equal(await limited.page.evaluate(() => document.documentElement.scrollWidth), 320);
  await limited.close();
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.PW_CHROME});
  try {
    for (const width of [320, 390, 768, 1280]) await navigate(browser, width);
    await extraCases(browser);
    console.log('Start Page navigation passed at four widths, including sidebar, storage and empty states.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
