import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createServer } from 'node:http';
import { chromium } from 'playwright';
import { Archive, imageExtension, safeName } from '../src/storage.js';
import { EitaaUI, exportPeer } from '../src/eitaa.js';

test('names cannot escape the output directory and fake images are rejected', () => {
  assert.equal(safeName('../../a\\b'), '_.._a_b');
  assert.equal(safeName('علی رضایی'), 'علی رضایی');
  assert.throws(() => imageExtension(Buffer.from('<html>error</html>')));
});

test('browser: private lists, archive, albums, older history, original downloads and resume', async () => {
  const fixture = await readFile(new URL('./fixture.html', import.meta.url));
  const server = createServer((req, res) => { res.setHeader('content-type', 'text/html'); res.end(fixture); });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const folder = await mkdtemp(path.join(tmpdir(), 'eitaa-test-'));
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.TEST_BROWSER_EXECUTABLE || '/usr/bin/google-chrome', headless: true });
    const page = await browser.newPage({ acceptDownloads: true, viewport: { width:1440, height:1000 } });
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    const ui = new EitaaUI(page, {}, { delay:50, timeout:3000 });
    const discovery = await ui.discover(100, 2);
    assert.equal(discovery.boundaryStable, true);
    assert.deepEqual(discovery.peers.map(p => p.id), ['1','2','3','4','5','6','7','8']);
    assert.equal(await ui.openArchive(), true);
    const archived = await ui.discover(100, 2);
    assert.deepEqual(archived.peers.map(p => p.id), ['10']);
    const archive = await new Archive(folder).open();
    const peer = { id:'1', name:'علی رضایی' };
    const options = { maxPasses:100, stablePasses:3, log:() => {} };
    const first = await exportPeer(ui, archive, peer, options);
    assert.equal(first.boundaryStable, true);
    assert.deepEqual(first.failures, []);
    assert.equal(first.saved, 4);
    assert.equal(await page.evaluate(() => previewClicks), 0);
    assert.equal(await page.evaluate(() => photoLoads), 4);
    const records = Object.values(archive.index.photos);
    assert.deepEqual(records.map(r => r.messageId).sort(), ['100','200','201','300']);
    assert.ok(records.every(r => r.senderName === peer.name && r.bytes > 0));
    for (const record of records) assert.equal(imageExtension(await readFile(path.join(folder, record.file))), '.png');
    const count = await page.evaluate(() => downloads);
    const resumed = await exportPeer(ui, await new Archive(folder).open(), peer, options);
    assert.equal(resumed.saved, 0);
    assert.equal(resumed.skipped, 4);
    assert.equal(await page.evaluate(() => downloads), count);
    await unlink(path.join(folder, records[0].file));
    const repaired = await exportPeer(ui, archive, peer, options);
    assert.equal(repaired.saved, 1);
    assert.equal(await archive.has(`1:${records[0].messageId}:${records[0].albumIndex-1}`), true);
    const failureUI = new EitaaUI(page, {}, { delay:20, timeout:1000 });
    failureUI.download = async () => { throw new Error('test download failure'); };
    await unlink(path.join(folder, records[0].file));
    const failed = await exportPeer(failureUI, archive, peer, options);
    assert.equal(failed.failures.length, 1);
    assert.equal(failed.saved, 0);
    assert.equal(await archive.has(`1:${records[0].messageId}:${records[0].albumIndex-1}`), false);
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
    await rm(folder, { recursive:true, force:true });
  }
});
