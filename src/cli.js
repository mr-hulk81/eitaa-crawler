import { chromium } from 'playwright';
import { parseArgs } from 'node:util';
import { createInterface } from 'node:readline/promises';
import { mkdir, chmod, readFile } from 'node:fs/promises';
import path from 'node:path';
import { Archive } from './storage.js';
import { EitaaUI, exportPeer } from './eitaa.js';
import { acquireLock } from './runner.js';

const { values } = parseArgs({ options: {
  output: { type: 'string', default: 'output' }, profile: { type: 'string', default: '.session' },
  channel: { type: 'string' }, selectors: { type: 'string' },
  delay: { type: 'string', default: '1200' }, 'max-passes': { type: 'string', default: '10000' },
  'skip-archive': { type: 'boolean', default: false }, help: { type: 'boolean', short: 'h' },
} });
if (values.help) {
  console.log('npm start -- [--channel chrome] [--output output] [--profile .session] [--delay 1200] [--max-passes 10000] [--selectors selectors.json] [--skip-archive]');
  process.exit(0);
}
const delay = Number(values.delay), maxPasses = Number(values['max-passes']);
if (!Number.isInteger(delay) || delay < 500 || !Number.isInteger(maxPasses) || maxPasses < 1) {
  throw new Error('delay باید حداقل ۵۰۰ و max-passes عدد صحیح مثبت باشد.');
}
const prompt = createInterface({ input: process.stdin, output: process.stdout });
let context;
let interrupted = false;
// First Ctrl+C lets the current operation finish and preserves the report.
process.on('SIGINT', () => { interrupted = true; console.log('\nتوقف پس از پایان عملیات جاری…'); });
const report = { startedAt: new Date().toISOString(), source: 'https://web.eitaa.com/',
  archive: 'not-scanned', discovery: [], chats: [], errors: [], interrupted: false };
let archive;
let release;
try {
  release = await acquireLock(path.resolve(values.output));
  archive = await new Archive(values.output).open();
  const profile = path.resolve(values.profile);
  await mkdir(profile, { recursive: true, mode: 0o700 }); await chmod(profile, 0o700);
  const overrides = values.selectors ? JSON.parse(await readFile(values.selectors, 'utf8')) : {};
  context = await chromium.launchPersistentContext(profile, {
    headless: false, acceptDownloads: true, viewport: { width: 1440, height: 1000 },
    ...(values.channel ? { channel: values.channel } : {}),
  });
  const page = context.pages()[0] || await context.newPage();
  page.setDefaultTimeout(15000);
  await page.goto(report.source, { waitUntil: 'domcontentloaded', timeout: 60000 });
  console.log('در مرورگر وارد حساب خودتان شوید و تب «همهٔ گفتگوها» را انتخاب کنید.');
  console.log('بازکردن گفتگوها ممکن است پیام‌های خوانده‌نشده را خوانده‌شده کند. هنگام اجرا مرورگر را دستکاری نکنید.');
  await prompt.question('پس از آماده‌شدن فهرست، در این ترمینال Enter بزنید: ');
  const ui = new EitaaUI(page, overrides, { delay, shouldStop: () => interrupted });
  const peers = new Map();
  const discover = async label => {
    const batch = await ui.discover();
    report.discovery.push({ list: label, count: batch.peers.length, boundaryStable: batch.boundaryStable, passes: batch.passes });
    for (const peer of batch.peers) peers.set(peer.id, peer);
    console.log(`${label}: ${batch.peers.length} گفتگوی خصوصی پیدا شد.`);
  };
  await discover('main');
  if (interrupted) throw new Error('پیمایش با درخواست کاربر متوقف شد.');
  if (!values['skip-archive']) {
    let opened = false;
    try { opened = await ui.openArchive(); } catch (error) { console.log(`بازکردن خودکار آرشیو انجام نشد: ${error.message}`); }
    if (!opened) {
      const answer = await prompt.question('اگر آرشیو دارید آن را در مرورگر باز کنید و Enter بزنید؛ اگر ندارید no و برای صرف‌نظر skip بنویسید: ');
      if (answer.trim().toLowerCase() === 'no') report.archive = 'user-confirmed-none';
      else if (answer.trim().toLowerCase() === 'skip') report.archive = 'skipped';
      else opened = true;
    }
    if (opened) {
      try { await discover('archive'); report.archive = 'scanned'; }
      catch (error) {
        report.archive = 'failed';
        report.errors.push({ list: 'archive', error: error.message });
        console.error(`بررسی آرشیو ناموفق بود؛ بررسی گفتگوهای اصلی ادامه دارد: ${error.message}`);
      }
    }
  } else report.archive = 'skipped';
  // Discovery before opening chats prevents sidebar reordering from losing peers.
  await archive.json('conversations.json', [...peers.values()]);
  console.log(`شروع بررسی ${peers.size} گفتگوی خصوصی؛ توقف با Ctrl+C.`);
  for (const peer of peers.values()) {
    if (interrupted) break;
    console.log(`در حال بررسی: ${peer.name}`);
    try { report.chats.push(await exportPeer(ui, archive, peer, { maxPasses, shouldStop: () => interrupted })); }
    catch (error) { report.errors.push({ peerId: peer.id, name: peer.name, error: error.message }); console.error(`خطا: ${peer.name}: ${error.message}`); }
    await archive.json('report.json', report);
  }
} catch (error) {
  report.errors.push({ error: error.message }); console.error(error.message); process.exitCode = 1;
} finally {
  report.finishedAt = new Date().toISOString(); report.interrupted = interrupted;
  report.saved = report.chats.reduce((n, chat) => n + chat.saved, 0);
  report.needsReview = interrupted || report.errors.length > 0 || ['skipped', 'not-scanned'].includes(report.archive)
    || report.discovery.some(list => !list.boundaryStable) || report.chats.some(chat => !chat.boundaryStable || chat.failures.length > 0);
  if (archive) await archive.json('report.json', report);
  await context?.close(); prompt.close();
  if (release) await release();
  if (report.needsReview) process.exitCode = 1;
  console.log(`${report.saved} عکس جدید ذخیره شد. گزارش: ${path.resolve(values.output, 'report.json')}`);
  console.log(report.needsReview ? 'بررسی ناقص یا دارای خطا است؛ report.json را ببینید.' : 'پیمایش تا مرز تاریخچهٔ بارگذاری‌شده انجام شد؛ جزئیات در report.json است.');
}
