import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { Crawler } from './runner.js';

const webRoot = fileURLToPath(new URL('../web/', import.meta.url));
const mime = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif', '.heic': 'image/heic' };
const digits = value => String(value).replace(/[۰-۹]/g, c => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g, c => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
export function senderNumber(sender) {
  const prefix = sender.folder?.match(/^(\d+) - /);
  if (prefix) return Number(prefix[1]);
  const suffix = digits(sender.name).match(/[.\s]([0-9]+)\s*$/);
  return suffix ? Number(suffix[1]) : null;
}
async function jsonFile(file, fallback) {
  try { return JSON.parse(await readFile(file, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return fallback; throw error; }
}
export async function readLibrary(output, targetId = 'eitaa') {
  const index = await jsonFile(path.join(output, 'index.json'), { senders: {}, photos: {} });
  const senders = Object.entries(index.senders).map(([id, sender]) => ({ id, name: sender.name, folder: sender.folder, number: senderNumber(sender), count: 0, bytes: 0 }));
  const senderMap = new Map(senders.map(sender => [sender.id, sender]));
  const photos = Object.entries(index.photos).map(([key, photo]) => {
    const sender = senderMap.get(photo.senderId);
    if (sender) { sender.count++; sender.bytes += photo.bytes; sender.cover ||= key; }
    return { key, senderId: photo.senderId, senderName: photo.senderName, number: sender?.number ?? null,
      messageId: photo.messageId, caption: photo.caption || '', bytes: photo.bytes, downloadedAt: photo.downloadedAt,
      filename: path.basename(photo.file), url: `/api/photo/${encodeURIComponent(key)}?targetId=${encodeURIComponent(targetId)}` };
  });
  senders.sort((a, b) => (a.number ?? Infinity) - (b.number ?? Infinity) || a.name.localeCompare(b.name, 'fa'));
  const counts = new Map();
  for (const sender of senders) if (sender.number !== null) counts.set(sender.number, (counts.get(sender.number) || 0) + 1);
  return { senders, photos, stats: { photos: photos.length, senders: senders.length,
    bytes: photos.reduce((n, photo) => n + photo.bytes, 0), numbered: senders.filter(s => s.number !== null).length,
    missing: Array.from({ length: 84 }, (_, i) => i + 1).filter(number => !counts.has(number)),
    duplicates: [...counts].filter(([, count]) => count > 1).map(([number, count]) => ({ number, count })) } };
}

export function createDashboard({ output, profile, crawler = new Crawler({ output, profile }) }) {
  output = path.resolve(output);
  profile = path.resolve(profile);
  const crawlers = new Map([['eitaa', crawler]]);
  const clients = new Map();
  const targetId = value => {
    const id = value || 'eitaa';
    if (!/^[a-z0-9_-]{1,48}$/i.test(id)) throw new Error('Invalid target identifier.');
    return id;
  };
  const pathsFor = id => id === 'eitaa' ? { output, profile } : {
    output: path.join(output, 'targets', id), profile: path.join(profile, 'targets', id),
  };
  const getCrawler = id => {
    if (!crawlers.has(id)) {
      const paths = pathsFor(id);
      const instance = new Crawler(paths);
      instance.on('state', state => { for (const response of clients.get(id) || []) response.write(`data: ${JSON.stringify(state)}\n\n`); });
      crawlers.set(id, instance);
    }
    return crawlers.get(id);
  };
  crawler.on('state', state => { for (const response of clients.get('eitaa') || []) response.write(`data: ${JSON.stringify(state)}\n\n`); });
  const server = createServer(async (request, response) => {
    const headers = {
      'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    };
    for (const [name, value] of Object.entries(headers)) response.setHeader(name, value);
    const json = (code, data) => { response.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); response.end(JSON.stringify(data)); };
    try {
      const host = request.headers.host || '';
      if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host)) return json(403, { error: 'Local connections only.' });
      if (request.headers.origin && request.headers.origin !== `http://${host}`) return json(403, { error: 'Cross-origin requests are not allowed.' });
      const url = new URL(request.url, `http://${host}`);
      if (request.method === 'GET') {
        if (url.pathname === '/api/state') {
          const id = targetId(url.searchParams.get('targetId'));
          const targetOutput = pathsFor(id).output;
          const report = await jsonFile(path.join(targetOutput, 'report.json'), null);
          return json(200, { targetId: id, run: getCrawler(id).snapshot(), lastRun: report ? {
            startedAt: report.startedAt, finishedAt: report.finishedAt, completed: report.chats?.length || 0,
            total: report.discovery?.reduce((n, list) => n + list.count, 0) || 0, saved: report.saved || 0,
            needsReview: report.needsReview ?? false, interrupted: report.interrupted ?? false,
            failures: (report.chats || []).flatMap(chat => (chat.failures || []).map(f => ({ sender: chat.name, message: f.error.split('\n')[0] })))
              .concat((report.errors || []).map(e => ({ sender: e.name || '', message: e.error?.split('\n')[0] }))),
          } : null });
        }
        if (url.pathname === '/api/library') {
          const id = targetId(url.searchParams.get('targetId'));
          return json(200, await readLibrary(pathsFor(id).output, id));
        }
        if (url.pathname === '/api/report') {
          const id = targetId(url.searchParams.get('targetId'));
          response.setHeader('Content-Disposition', `attachment; filename="${id}-crawl-report.json"`);
          return json(200, await jsonFile(path.join(pathsFor(id).output, 'report.json'), { message: 'No crawl report yet.' }));
        }
        if (url.pathname === '/api/events') {
          const id = targetId(url.searchParams.get('targetId'));
          const selectedCrawler = getCrawler(id);
          response.writeHead(200, { 'Content-Type': 'text/event-stream', Connection: 'keep-alive' });
          response.write(`data: ${JSON.stringify(selectedCrawler.snapshot())}\n\n`);
          if (!clients.has(id)) clients.set(id, new Set());
          clients.get(id).add(response);
          const heartbeat = setInterval(() => response.write(': heartbeat\n\n'), 20000);
          request.on('close', () => { clearInterval(heartbeat); clients.get(id)?.delete(response); });
          return;
        }
        if (url.pathname.startsWith('/api/photo/')) {
          const id = targetId(url.searchParams.get('targetId'));
          const targetOutput = pathsFor(id).output;
          const key = decodeURIComponent(url.pathname.slice('/api/photo/'.length));
          const index = await jsonFile(path.join(targetOutput, 'index.json'), { photos: {} });
          const photo = Object.hasOwn(index.photos, key) ? index.photos[key] : null;
          if (!photo || typeof photo.file !== 'string') return json(404, { error: 'Photo not found.' });
          const filename = path.resolve(targetOutput, photo.file);
          if (!filename.startsWith(targetOutput + path.sep)) return json(403, { error: 'Invalid photo path.' });
          const resolved = await realpath(filename);
          const resolvedRoot = await realpath(targetOutput);
          if (!resolved.startsWith(resolvedRoot + path.sep) || !mime[path.extname(resolved).toLowerCase()]) return json(403, { error: 'Invalid photo path.' });
          const info = await stat(resolved);
          if (!info.isFile()) return json(404, { error: 'Photo not found.' });
          if (url.searchParams.has('download')) response.setHeader('Content-Disposition', `attachment; filename="photo-${photo.messageId}${path.extname(resolved)}"`);
          response.writeHead(200, { 'Content-Type': mime[path.extname(resolved).toLowerCase()], 'Content-Length': info.size });
          const stream = createReadStream(resolved);
          stream.on('error', () => response.destroy()); stream.pipe(response); return;
        }
        const files = { '/': ['index.html', 'text/html; charset=utf-8'], '/app.js': ['app.js', 'text/javascript; charset=utf-8'], '/styles.css': ['styles.css', 'text/css; charset=utf-8'], '/favicon.svg': ['favicon.svg', 'image/svg+xml'] };
        if (Object.hasOwn(files, url.pathname)) {
          const [name, type] = files[url.pathname];
          const content = await readFile(path.join(webRoot, name));
          response.writeHead(200, { 'Content-Type': type }); response.end(content); return;
        }
      }
      if (request.method === 'POST' && ['/api/start', '/api/continue', '/api/stop'].includes(url.pathname)) {
        if (!request.headers['content-type']?.startsWith('application/json')) return json(415, { error: 'JSON requests only.' });
        let body = '';
        for await (const chunk of request) { body += chunk; if (Buffer.byteLength(body) > 8192) return json(413, { error: 'Request is too large.' }); }
        let input;
        try { input = JSON.parse(body || '{}'); } catch { return json(400, { error: 'Invalid JSON.' }); }
        const id = targetId(input.targetId || url.searchParams.get('targetId'));
        const selectedCrawler = getCrawler(id);
        if (url.pathname === '/api/start') {
          if (selectedCrawler.snapshot().running) return json(409, { error: 'A crawl is already running for this target.' });
          return json(202, selectedCrawler.start(input));
        }
        if (url.pathname === '/api/continue') { selectedCrawler.continue(input.action); return json(200, selectedCrawler.snapshot()); }
        return json(200, selectedCrawler.stop());
      }
      json(404, { error: 'Not found.' });
    } catch (error) { if (!response.headersSent) json(error.code === 'ENOENT' ? 404 : ['SyntaxError'].includes(error.name) ? 500 : 400, { error: error.message.split('\n')[0] }); else response.destroy(); }
  });
  server.on('close', () => { for (const group of clients.values()) for (const client of group) client.end(); });
  const stopAll = async () => { for (const instance of crawlers.values()) instance.stop(); await Promise.all([...crawlers.values()].map(instance => instance.task).filter(Boolean)); };
  return { server, crawler, crawlers, stopAll };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { port: { type: 'string', default: '4317' }, output: { type: 'string', default: 'output' }, profile: { type: 'string', default: '.session' } } });
  const port = Number(values.port);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid port.');
  const { server, stopAll } = createDashboard({ output: values.output, profile: values.profile });
  server.on('error', error => { console.error(error.code === 'EADDRINUSE' ? `Port ${port} is already in use. Try npm run ui -- --port ${port + 1}` : error.message); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => console.log(`Eitaa Archive dashboard: http://127.0.0.1:${port}`));
  const shutdown = async () => { await stopAll(); server.closeAllConnections(); server.close(); };
  process.once('SIGINT', shutdown); process.once('SIGTERM', shutdown);
}
