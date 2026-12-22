import { mkdir, readFile, writeFile, rename, stat, unlink } from 'node:fs/promises';
import path from 'node:path';

export function safeName(value) {
  const name = String(value).normalize('NFC')
    .replace(/[\x00-\x1f\x7f<>:"/\\|?*\u202a-\u202e\u2066-\u2069]/g, '_')
    .replace(/^\.+|[. ]+$/g, '').trim();
  return Array.from(name || 'بدون نام').slice(0, 60).join('');
}

export function imageExtension(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return '.jpg';
  if (bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return '.png';
  if (/^GIF8[79]a$/.test(bytes.subarray(0, 6).toString())) return '.gif';
  if (bytes.subarray(0,4).toString() === 'RIFF' && bytes.subarray(8,12).toString() === 'WEBP') return '.webp';
  if (bytes.subarray(4,8).toString() === 'ftyp') {
    const brand = bytes.subarray(8,12).toString();
    if (['avif','avis'].includes(brand)) return '.avif';
    if (['heic','heix','hevc','hevx','mif1'].includes(brand)) return '.heic';
  }
  throw new Error('فایل دانلودشده عکس شناخته‌شده نیست؛ ذخیره نشد.');
}

export class Archive {
  constructor(root) { this.root = path.resolve(root); this.index = { version: 1, senders: {}, photos: {} }; }
  async open() {
    await mkdir(this.root, { recursive: true, mode: 0o700 });
    try { this.index = JSON.parse(await readFile(path.join(this.root, 'index.json'), 'utf8')); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
    if (this.index.version !== 1 || !this.index.senders || !this.index.photos) throw new Error('index.json معتبر نیست.');
    return this;
  }
  async json(filename, data) {
    const target = path.join(this.root, filename);
    await writeFile(`${target}.tmp`, JSON.stringify(data, null, 2), { mode: 0o600 });
    await rename(`${target}.tmp`, target);
  }
  resolveFile(relative) {
    const full = path.resolve(this.root, relative);
    if (!full.startsWith(this.root + path.sep)) throw new Error('مسیر خارج از پوشهٔ خروجی است.');
    return full;
  }
  async has(key) {
    const record = this.index.photos[key];
    if (!record) return false;
    try { return (await stat(this.resolveFile(record.file))).size === record.bytes; }
    catch (error) { if (error.code === 'ENOENT') return false; throw error; }
  }
  async save(download, photo, sender) {
    if (!/^\d+$/.test(sender.id) || !/^\d+$/.test(photo.mid) || !Number.isInteger(photo.slot) || photo.slot < 0) {
      throw new Error('شناسهٔ پیام یا فرستنده معتبر نیست.');
    }
    const key = `${sender.id}:${photo.mid}:${photo.slot}`;
    const temp = path.join(this.root, '.download.part');
    try {
      await download.saveAs(temp);
      const bytes = await readFile(temp);
      const extension = imageExtension(bytes);
      const folder = this.index.senders[sender.id]?.folder || `${safeName(sender.name)}__${sender.id}`;
      const relative = `${folder}/${photo.mid}_${photo.slot + 1}${extension}`;
      const filename = this.resolveFile(relative);
      await mkdir(path.dirname(filename), { recursive: true, mode: 0o700 });
      await rename(temp, filename);
      const record = { senderId: sender.id, senderName: sender.name, messageId: photo.mid,
        albumIndex: photo.slot + 1, caption: photo.caption, file: relative, bytes: bytes.length,
        downloadedAt: new Date().toISOString(), originalFilename: download.suggestedFilename() };
      this.index.senders[sender.id] = { name: sender.name, folder };
      this.index.photos[key] = record;
      await this.json('index.json', this.index);
      return record;
    } finally { await unlink(temp).catch(error => { if (error.code !== 'ENOENT') throw error; }); }
  }
}
