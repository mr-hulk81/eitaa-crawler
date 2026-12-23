import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, symlink } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { createServer } from 'node:http';
import { chromium } from 'playwright';
import { createDashboard, readLibrary, senderNumber } from '../src/server.js';
import { Crawler, acquireLock, validateSettings } from '../src/runner.js';
import { EitaaUI } from '../src/eitaa.js';

const executablePath = process.env.TEST_BROWSER_EXECUTABLE || '/usr/bin/google-chrome';
const listen = server => new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${server.address().port}`)));
async function close(server) { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
function phase(crawler, name) {
  if (crawler.snapshot().phase === name) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { crawler.off('state', listener); reject(new Error(`Waiting for ${name}; got ${crawler.snapshot().phase}: ${crawler.snapshot().error || ''}`)); }, 20000);
    const listener = state => { if (state.phase === name) { clearTimeout(timer); crawler.off('state', listener); resolve(); } };
    crawler.on('state', listener);
  });
}
const post = (url, body = {}, extra = {}) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(extra.headers || {}) }, body: JSON.stringify(body) });

test('number parsing uses roster numbers and accepts Persian and Arabic numerals', () => {
  assert.equal(senderNumber({ name: 'آذر . نمونه .۳۲', folder: 'آذر . نمونه .۳۲__43857999' }), 32);
  assert.equal(senderNumber({ name: 'آذر . نمونه .٣٢', folder: '032 - آذر . نمونه .٣٢__43857999' }), 32);
  assert.equal(senderNumber({ name: 'علی', folder: 'علی__43857999' }), null);
  assert.throws(() => validateSettings({ delay: 0 }));
  assert.throws(() => validateSettings({ channel: 'unknown' }));
});

test('dashboard serves indexed photos while rejecting cross-origin controls, private paths and escaping symlinks', async () => {
  const folder = await mkdtemp(path.join(tmpdir(), 'eitaa-server-'));
  const output = path.join(folder, 'output'); await mkdir(output);
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', 'base64');
  await writeFile(path.join(output, 'photo.png'), png);
  await writeFile(path.join(folder, 'outside.png'), png);
  await symlink(path.join(folder, 'outside.png'), path.join(output, 'symlink.png'));
  const record = { senderId: '1', senderName: '<img src=x onerror=alert(1)>', messageId: '2', caption: 'caption', bytes: png.length, downloadedAt: new Date().toISOString(), file: 'photo.png' };
  await writeFile(path.join(output, 'index.json'), JSON.stringify({ version: 1, senders: { '1': { name: record.senderName, folder: '032 - sample__1' } }, photos: { '1:2:0': record, 'escape': { ...record, file: '../outside.png' }, 'symlink': { ...record, file: 'symlink.png' } } }));
  const { server } = createDashboard({ output, profile: path.join(folder, 'profile') });
  const url = await listen(server);
  try {
    assert.equal((await fetch(url)).status, 200);
    const image = await fetch(`${url}/api/photo/1%3A2%3A0`);
    assert.equal(image.headers.get('content-type'), 'image/png');
    assert.deepEqual(Buffer.from(await image.arrayBuffer()), png);
    assert.equal((await fetch(`${url}/api/photo/escape`)).status, 403);
    assert.equal((await fetch(`${url}/api/photo/symlink`)).status, 403);
    assert.equal((await fetch(`${url}/.session/Default/Cookies`)).status, 404);
    assert.equal((await post(`${url}/api/start`, {}, { headers: { Origin: 'https://example.com' } })).status, 403);
    assert.equal((await fetch(`${url}/api/start`, { method: 'POST', body: 'x' })).status, 415);
    assert.equal((await post(`${url}/api/start`, { delay: 1 })).status, 400);
    const release = await acquireLock(output);
    await assert.rejects(acquireLock(output), /already/);
    await release();
  } finally { await close(server); await rm(folder, { recursive: true, force: true }); }
});

test('UI starts a real fixture crawl, shows progress, browses downloads, switches RTL and stops safely', { timeout: 60000 }, async () => {
  const folder = await mkdtemp(path.join(tmpdir(), 'eitaa-dashboard-'));
  const output = path.join(folder, 'output'), profile = path.join(folder, 'session');
  const fixture = await readFile(new URL('./fixture.html', import.meta.url));
  const fixtureServer = createServer((request, response) => { response.setHeader('content-type', 'text/html'); response.end(fixture); });
  const source = await listen(fixtureServer);
  const crawler = new Crawler({ output, profile, source,
    launch: options => chromium.launchPersistentContext(profile, { ...options, channel: undefined, executablePath, headless: true }),
    makeUI: (page, options) => {
      const ui = new EitaaUI(page, {}, { ...options, delay: 35, timeout: 3000 });
      const discover = ui.discover.bind(ui);
      ui.discover = async () => { const result = await discover(50, 2); return { ...result, peers: result.peers.filter(peer => peer.id === '1') }; };
      return ui;
    },
  });
  const { server } = createDashboard({ output, profile, crawler });
  const url = await listen(server);
  let browser;
  try {
    browser = await chromium.launch({ executablePath, headless: true });
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.goto(url); await page.waitForFunction(() => !document.querySelector('#run-button').disabled);
    await page.locator('[data-nav="settings"]').click();
    await page.selectOption('#archives', 'none');
    await page.getByRole('button', { name: 'Save settings', exact: true }).click();
    await page.locator('#run-button').click();
    await phase(crawler, 'login');
    assert.equal((await post(`${url}/api/start`)).status, 409);
    await page.locator('[data-action="continue"]').waitFor();
    await page.locator('[data-action="continue"]').click();
    await phase(crawler, 'finished');
    assert.equal(crawler.snapshot().saved, 4);
    assert.equal(crawler.snapshot().completed, 1);
    assert.equal(crawler.snapshot().needsReview, false);
    await page.waitForFunction(() => document.querySelector('#nav-count').textContent === '4');
    await page.locator('[data-nav="library"]').click();
    assert.equal(await page.locator('.photo-card').count(), 4);
    await page.fill('#search', 'no matching sender');
    assert.equal(await page.locator('.photo-card').count(), 0);
    await page.fill('#search', 'کاربر ۱');
    assert.equal(await page.locator('.photo-card').count(), 4);
    await page.locator('[data-photo="0"]').click();
    assert.equal(await page.locator('#photo-dialog').isVisible(), true);
    const downloadPromise = page.waitForEvent('download');
    await page.locator('#viewer-download').click();
    const download = await downloadPromise;
    assert.match(download.suggestedFilename(), /^photo-\d+\.png$/);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#photo-dialog').isVisible(), false);
    await page.locator('#language').click();
    assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
    await page.setViewportSize({ width: 390, height: 844 });
    for (const name of ['overview', 'library', 'activity', 'settings']) {
      await page.locator(`[data-nav="${name}"]`).click();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${name} overflows on mobile`);
    }
    await page.locator('#run-button').click();
    await phase(crawler, 'login');
    await page.locator('#run-button').click();
    await phase(crawler, 'stopped');
    const report = JSON.parse(await readFile(path.join(output, 'report.json'), 'utf8'));
    assert.equal(report.interrupted, true);
    assert.equal((await readLibrary(output)).stats.photos, 4);
    assert.deepEqual(errors, []);
  } finally {
    crawler.stop(); await crawler.task;
    await browser?.close(); await close(server); await close(fixtureServer);
    await rm(folder, { recursive: true, force: true });
  }
});
