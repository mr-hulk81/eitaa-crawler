import { EventEmitter } from 'node:events';
import { mkdir, chmod, readFile, open, unlink } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { Archive } from './storage.js';
import { EitaaUI, exportPeer } from './eitaa.js';

export async function acquireLock(output) {
  await mkdir(output, { recursive: true, mode: 0o700 });
  const file = path.join(output, '.crawler.lock');
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const handle = await open(file, 'wx', 0o600);
      await handle.writeFile(String(process.pid)); await handle.close();
      return () => unlink(file);
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      let pid;
      try { pid = Number(await readFile(file, 'utf8')); }
      catch (readError) { if (readError.code === 'ENOENT') continue; throw readError; }
      if (!Number.isInteger(pid) || pid <= 0) throw new Error('The archive lock is invalid. Check for another running crawler.');
      try { process.kill(pid, 0); }
      catch (checkError) {
        if (checkError.code !== 'ESRCH') throw checkError;
        await unlink(file).catch(e => { if (e.code !== 'ENOENT') throw e; }); continue;
      }
      throw new Error('Another crawler is already using this archive. Stop it before starting a new run.');
    }
  }
  throw new Error('Could not acquire the archive lock.');
}

export function validateSettings(input = {}) {
  const settings = { sourceUrl: 'https://web.eitaa.com/', channel: 'chrome', delay: 1200, maxPasses: 10000, archiveMode: 'auto', ...input };
  let sourceUrl;
  try { sourceUrl = new URL(settings.sourceUrl); }
  catch { throw new Error('Enter a valid web app URL.'); }
  if (!['http:', 'https:'].includes(sourceUrl.protocol) || sourceUrl.username || sourceUrl.password) {
    throw new Error('The web app URL must use HTTP or HTTPS and cannot include login credentials.');
  }
  settings.sourceUrl = sourceUrl.href;
  if (!['chrome', 'chromium'].includes(settings.channel)) throw new Error('Choose Chrome or Chromium.');
  if (!Number.isInteger(settings.delay) || settings.delay < 500 || settings.delay > 30000) throw new Error('Wait time must be between 500 and 30000 ms.');
  if (!Number.isInteger(settings.maxPasses) || settings.maxPasses < 1 || settings.maxPasses > 100000) throw new Error('History limit must be between 1 and 100000.');
  if (!['auto', 'none', 'skip'].includes(settings.archiveMode)) throw new Error('Invalid archive option.');
  return settings;
}

export class Crawler extends EventEmitter {
  constructor({ output, profile, source = 'https://web.eitaa.com/', launch = options => chromium.launchPersistentContext(profile, options), makeUI = (page, options) => new EitaaUI(page, {}, options) }) {
    super(); this.output = path.resolve(output); this.profile = path.resolve(profile);
    this.source = source; this.launch = launch; this.makeUI = makeUI;
    this.state = { phase: 'idle', running: false, total: 0, completed: 0, saved: 0, skipped: 0, failed: 0, currentSender: null, events: [] };
  }
  snapshot() { return structuredClone(this.state); }
  update(data) { Object.assign(this.state, data, { updatedAt: new Date().toISOString() }); this.emit('state', this.snapshot()); }
  log(message, level = 'info') {
    this.state.events.push({ time: new Date().toISOString(), message, level });
    this.state.events = this.state.events.slice(-150); this.update({});
  }
  start(input) {
    if (this.state.running) throw new Error('A crawl is already running.');
    const settings = validateSettings(input);
    if (!Object.hasOwn(input || {}, 'sourceUrl')) settings.sourceUrl = this.source;
    this.interrupted = false;
    this.update({ phase: 'starting', running: true, total: 0, discovered: 0, completed: 0, saved: 0, skipped: 0, failed: 0, currentSender: null, error: null, needsReview: false, events: [], settings, startedAt: new Date().toISOString(), finishedAt: null });
    this.task = this.execute(settings);
    return this.snapshot();
  }
  wait(phase) {
    return new Promise(resolve => {
      this.gate = resolve; this.update({ phase });
      if (this.interrupted) { this.gate = null; resolve('stop'); }
    });
  }
  continue(action = 'continue') {
    const allowed = this.state.phase === 'login' ? ['continue'] : this.state.phase === 'archive' ? ['scan', 'none', 'skip'] : [];
    if (!this.gate || !allowed.includes(action)) throw new Error('This action is not available at the current step.');
    const gate = this.gate; this.gate = null; this.update({ phase: 'continuing' }); gate(action);
  }
  stop() {
    if (!this.state.running) return this.snapshot();
    this.interrupted = true;
    if (this.gate) { const gate = this.gate; this.gate = null; gate('stop'); }
    this.update({ phase: 'stopping' });
    this.stopTimer = setTimeout(() => this.context?.close().catch(() => {}), 3000);
    this.stopTimer.unref();
    return this.snapshot();
  }
  async execute(settings) {
    let release, archive, fatal;
    const source = settings.sourceUrl || this.source;
    const report = { startedAt: this.state.startedAt, source, archive: 'not-scanned', discovery: [], chats: [], errors: [], interrupted: false };
    try {
      release = await acquireLock(this.output);
      archive = await new Archive(this.output).open();
      if (this.interrupted) return;
      await archive.json('report.json', report);
      await mkdir(this.profile, { recursive: true, mode: 0o700 }); await chmod(this.profile, 0o700);
      this.context = await this.launch({ headless: false, acceptDownloads: true, viewport: { width: 1440, height: 1000 }, ...(settings.channel === 'chrome' ? { channel: 'chrome' } : {}) });
      const page = this.context.pages()[0] || await this.context.newPage();
      page.setDefaultTimeout(15000);
      await page.goto(source, { waitUntil: 'domcontentloaded', timeout: 60000 });
      this.log(`Browser opened at ${source}. Sign in and open your private chats.`);
      if (this.interrupted || await this.wait('login') === 'stop') return;
      let discovered = 0;
      const ui = this.makeUI(page, { delay: settings.delay, shouldStop: () => this.interrupted,
        onDiscover: progress => this.update({ discovered: discovered + progress.count }) });
      const peers = new Map();
      const discover = async list => {
        this.update({ phase: 'discovering', list });
        const batch = await ui.discover();
        report.discovery.push({ list, count: batch.peers.length, boundaryStable: batch.boundaryStable, passes: batch.passes });
        for (const peer of batch.peers) peers.set(peer.id, peer);
        discovered = peers.size; this.update({ total: peers.size, discovered });
        this.log(`Found ${batch.peers.length} private chats in ${list === 'main' ? 'the main list' : 'the archive'}.`);
      };
      await discover('main');
      if (this.interrupted) return;
      if (settings.archiveMode === 'auto') {
        let opened = false;
        try { opened = await ui.openArchive(); } catch { /* The dashboard offers a manual step. */ }
        if (this.interrupted) return;
        let action = opened ? 'scan' : await this.wait('archive');
        if (action === 'stop') return;
        if (action === 'scan') {
          try { await discover('archive'); report.archive = 'scanned'; }
          catch (error) { report.archive = 'failed'; report.errors.push({ list: 'archive', error: error.message }); this.log('Could not scan archived chats. Continuing with the main list.', 'error'); }
        } else report.archive = action === 'none' ? 'user-confirmed-none' : 'skipped';
      } else report.archive = settings.archiveMode === 'none' ? 'user-confirmed-none' : 'skipped';
      await archive.json('conversations.json', [...peers.values()]);
      for (const peer of peers.values()) {
        if (this.interrupted) break;
        this.update({ phase: 'crawling', currentSender: peer.name });
        this.log(`Checking ${peer.name}`);
        const saved = this.state.saved, skipped = this.state.skipped, failed = this.state.failed;
        try {
          const result = await exportPeer(ui, archive, peer, {
            maxPasses: settings.maxPasses, shouldStop: () => this.interrupted, log: () => {},
            onProgress: async progress => {
              this.update({ saved: saved + progress.saved, skipped: skipped + progress.skipped, failed: failed + progress.failures.length });
              report.activeChat = progress;
              await archive.json('report.json', report);
            },
          });
          report.chats.push(result);
          if (result.saved) this.log(`Saved ${result.saved} new photo${result.saved === 1 ? '' : 's'} from ${peer.name}.`, 'success');
          if (result.failures.length) this.log(`${result.failures.length} photo download${result.failures.length === 1 ? '' : 's'} need attention in ${peer.name}.`, 'error');
        } catch (error) {
          if (!this.interrupted) { report.errors.push({ peerId: peer.id, name: peer.name, error: error.message }); this.log(`${peer.name}: ${error.message.split('\n')[0]}`, 'error'); this.update({ failed: this.state.failed + 1 }); }
        }
        delete report.activeChat;
        this.update({ completed: this.state.completed + 1 });
        await archive.json('report.json', report);
      }
    } catch (error) {
      if (!this.interrupted) { fatal = error.message; report.errors.push({ error: error.message }); this.log(error.message.split('\n')[0], 'error'); }
    } finally {
      clearTimeout(this.stopTimer);
      report.finishedAt = new Date().toISOString(); report.interrupted = this.interrupted;
      report.saved = report.chats.reduce((n, chat) => n + chat.saved, 0) + (report.activeChat?.saved || 0);
      report.needsReview = this.interrupted || report.errors.length > 0 || ['skipped', 'not-scanned', 'failed'].includes(report.archive)
        || report.discovery.some(list => !list.boundaryStable) || report.chats.some(chat => !chat.boundaryStable || chat.failures.length > 0);
      if (archive) { try { await archive.json('report.json', report); } catch (error) { fatal = error.message; } }
      await this.context?.close().catch(() => {}); this.context = null;
      if (release) await release().catch(() => {});
      this.gate = null;
      this.update({ phase: fatal ? 'error' : this.interrupted ? 'stopped' : 'finished', running: false, currentSender: null,
        error: fatal || null, finishedAt: report.finishedAt, needsReview: report.needsReview });
    }
  }
}
