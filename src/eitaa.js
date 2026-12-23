// Selectors checked against the public Eitaa Web UI assets on 2026-12-22.
// Only rendered UI is used; there is no access to private app state or login credentials.
export const selectors = {
  rows: '#column-left .chatlist .chatlist-chat[data-peer-id]',
  chat: '.chat:visible',
  bubbles: '.bubbles > .scrollable',
  photos: '.bubble.photo.is-in:not(.webpage) .bubble-content :is(img, canvas).media-photo',
  viewer: '.media-viewer-whole:visible',
  download: '.media-viewer-buttons button:has([data-icon="download"]), .media-viewer-buttons .tgico-download',
  close: '.media-viewer-buttons button:has([data-icon="close"]), .media-viewer-buttons .tgico-close',
};

export class EitaaUI {
  constructor(page, overrides = {}, { delay = 1200, timeout = 60000, shouldStop = () => false, onDiscover = () => {} } = {}) {
    this.page = page; this.s = { ...selectors, ...overrides }; this.delay = delay; this.timeout = timeout;
    this.shouldStop = shouldStop;
    this.onDiscover = onDiscover;
  }
  async pause() { await this.page.waitForTimeout(this.delay); }
  async sidebar(action) {
    return this.page.evaluate(({ selector, action }) => {
      const onscreen = el => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight
          && getComputedStyle(el).visibility !== 'hidden';
      };
      const rows = [...document.querySelectorAll(selector)];
      const first = rows.find(onscreen);
      if (!first) throw new Error('فهرست گفتگوها پیدا نشد؛ تب همهٔ گفتگوها را باز کنید.');
      const list = first.closest('.chatlist');
      let scroll = list.parentElement;
      while (scroll && !/(auto|scroll)/.test(getComputedStyle(scroll).overflowY)) scroll = scroll.parentElement;
      if (!scroll) throw new Error('ناحیهٔ پیمایش گفتگوها پیدا نشد.');
      const items = [...list.querySelectorAll('.chatlist-chat[data-peer-id]')].map(row => ({
        id: row.dataset.peerId,
        name: row.querySelector('.user-title')?.textContent?.trim() || '',
        saved: !!row.querySelector('[data-icon="saved"], [data-icon="mynotes"], .tgico-saved, .tgico-mynotes'),
      })).filter(row => /^[1-9]\d*$/.test(row.id) && !row.saved && row.name);
      const before = scroll.scrollTop;
      const end = scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 3;
      if (action === 'top') scroll.scrollTop = 0;
      if (action === 'next') scroll.scrollTop += Math.max(100, scroll.clientHeight * 0.75);
      return { items, end, position: before, height: scroll.scrollHeight };
    }, { selector: this.s.rows, action });
  }
  async discover(maxPasses = 2000, stablePasses = 5) {
    await this.sidebar('top'); await this.pause();
    const peers = new Map(); let stable = 0; let signature = '';
    for (let pass = 0; pass < maxPasses; pass++) {
      if (this.shouldStop()) return { peers: [...peers.values()], boundaryStable: false, passes: pass };
      const batch = await this.sidebar('next');
      for (const peer of batch.items) peers.set(peer.id, peer);
      this.onDiscover({ count: peers.size, passes: pass + 1 });
      const next = `${peers.size}:${batch.position}:${batch.height}`;
      stable = batch.end && next === signature ? stable + 1 : 0;
      signature = next;
      if (stable >= stablePasses) return { peers: [...peers.values()], boundaryStable: true, passes: pass + 1 };
      await this.pause();
    }
    return { peers: [...peers.values()], boundaryStable: false, passes: maxPasses };
  }
  async openArchive() {
    // Archive is reached through the same menu a person uses.
    const menus = this.page.locator('#column-left .sidebar-header .btn-menu-toggle:visible, #folders-sidebar .sidebar-tools-button:visible');
    for (let i = 0; i < await menus.count(); i++) {
      try { await menus.nth(i).click({ trial: true, timeout: 600 }); }
      catch { continue; } // A collapsed sidebar can retain an obscured duplicate menu.
      await menus.nth(i).click();
      const archive = this.page.locator('.btn-menu-item:visible').filter({ has: this.page.locator('[data-icon="archive"], .tgico-archive') });
      if (await archive.count()) {
        await archive.first().click();
        await this.page.locator('#chats-archived-container:visible').waitFor({ timeout: 10000 });
        await this.pause(); return true;
      }
      await this.page.keyboard.press('Escape');
    }
    return false;
  }
  async openPeer(peer) {
    // Eitaa dialog anchors use a numeric peer hash, e.g. href="#12345".
    await this.page.evaluate(id => { location.hash = id; }, peer.id);
    await this.page.waitForFunction(({ id }) => {
      const visible = el => el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0;
      return [...document.querySelectorAll('.chat')].some(chat => visible(chat)
        && chat.querySelector(`.topbar [data-peer-id="${id}"]`)
        && chat.querySelector('.bubbles-inner'));
    }, { id: peer.id }, { timeout: this.timeout });
    await this.pause();
    const chat = this.page.locator(this.s.chat).filter({ has: this.page.locator(`.topbar [data-peer-id="${peer.id}"]`) }).last();
    if (await chat.locator('.bubbles-inner.is-chat, .bubbles-inner.is-broadcast').count()) {
      throw new Error('گفتگوی بازشده گروه یا کانال است؛ رد شد.');
    }
    this.chat = chat; this.peerId = peer.id;
    const goDown = chat.locator('.bubbles-go-down:not(.hide):visible');
    if (await goDown.count()) { await goDown.first().click(); await this.pause(); }
    // Opening a chat can restore a position in its history. Start at its latest loaded messages.
    await this.chat.locator(this.s.bubbles).first().evaluate(el => { el.scrollTop = el.scrollHeight; });
    await this.pause();
  }
  async photos() {
    const photos = this.chat.locator(this.s.photos);
    return photos.evaluateAll((images, id) => {
      const seen = new Set(); const result = [];
      for (const image of images) {
        if (image.closest('.reply, .webpage, .quote, .document, .sticker, .video, .geo-container, .bubbles-remover')) continue;
        const bubble = image.closest('.bubble');
        // A thumb and a full image may both exist in the same media container.
        const media = image.closest('.album-item') || bubble;
        if (media.querySelector('video')) continue;
        const mid = media.dataset.mid || bubble.dataset.mid;
        const mediaItems = bubble.querySelectorAll('.album-item');
        const slot = mediaItems.length ? [...mediaItems].indexOf(media) : 0;
        if (!/^\d+$/.test(mid || '') || slot < 0) continue;
        const key = `${mid}:${slot}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const marker = `eitaa-${id}-${mid}-${slot}`;
        media.setAttribute('data-export-photo', marker);
        result.push({ mid, slot, marker, caption: bubble.querySelector('.message')?.textContent?.trim() || '' });
      }
      return result;
    }, this.peerId);
  }
  async download(photo) {
    const target = this.chat.locator(`[data-export-photo="${photo.marker}"]`);
    await target.scrollIntoViewIfNeeded();
    const viewer = this.page.locator(this.s.viewer).last();
    try {
      // Photo replies have their own thumbnails. Only use this message's media.
      // Eitaa renders blurred previews as canvas until the full photo is loaded.
      const excluded = ':not(.reply *, .webpage *, .quote *, .document *, .sticker *, .video *, .geo-container *)';
      const imageSelector = `:is(img, canvas).media-photo${excluded}`;
      const images = target.locator(imageSelector);
      const thumbnail = images.first();
      await thumbnail.evaluate((image, marker) => {
        (image.closest('.media-container') || image.parentElement).setAttribute('data-export-media', marker);
      }, photo.marker);
      const media = this.chat.locator(`[data-export-media="${photo.marker}"]`);
      const load = media.locator('.preloader-container.is-visible.manual:visible').first();
      if (await load.count()) {
        // This is the ordinary in-chat download control, not the underlying image.
        await load.click();
        await media.locator('.preloader-container.is-visible:visible').first()
          .waitFor({ state: 'hidden', timeout: this.timeout });
      }
      if (!await viewer.isVisible()) {
        const full = target.locator(`img.media-photo${excluded}:not(.thumbnail):visible`);
        const image = await full.count() ? full.first() : images.first();
        await image.click({ timeout: this.timeout });
      }
      await viewer.waitFor({ timeout: this.timeout });
      const button = viewer.locator(this.s.download).first();
      await button.waitFor({ state: 'visible', timeout: this.timeout });
      // Await both branches so failed clicks cannot leave an unhandled event timeout.
      const [download] = await Promise.all([
        this.page.waitForEvent('download', { timeout: this.timeout }),
        button.click({ timeout: this.timeout }),
      ]);
      return download;
    } finally {
      if (await viewer.isVisible()) {
        const close = viewer.locator(this.s.close).first();
        if (await close.isVisible()) await close.click();
        else await this.page.keyboard.press('Escape');
        await viewer.waitFor({ state: 'hidden', timeout: 10000 });
      }
    }
  }
  async historyStep() {
    return this.chat.locator(this.s.bubbles).first().evaluate(el => {
      const mids = [...el.querySelectorAll('.bubble[data-mid]')].map(b => b.dataset.mid);
      const info = { atTop: el.scrollTop <= 2, mids: mids.join(','), position: el.scrollTop };
      // Overlap windows to avoid skipping messages during DOM virtualization.
      el.scrollTop = Math.max(0, el.scrollTop - Math.max(80, el.clientHeight * 0.65));
      return info;
    });
  }
}

export async function exportPeer(ui, archive, peer, { maxPasses = 10000, stablePasses = 6, log = console.log, shouldStop = () => false, onProgress = () => {} } = {}) {
  await ui.openPeer(peer);
  const result = { peerId: peer.id, name: peer.name, saved: 0, skipped: 0, failures: [], boundaryStable: false, passes: 0 };
  const visited = new Set(); let stable = 0; let signature = '';
  for (let pass = 0; pass < maxPasses; pass++) {
    if (shouldStop()) break;
    const photos = await ui.photos();
    for (const photo of photos) {
      if (shouldStop()) break;
      const key = `${peer.id}:${photo.mid}:${photo.slot}`;
      if (visited.has(key)) continue;
      visited.add(key);
      if (await archive.has(key)) { result.skipped++; await onProgress(result); continue; }
      let saved = false;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const record = await archive.save(await ui.download(photo), photo, peer);
          result.saved++; log(`ذخیره شد: ${record.file}`); saved = true; break;
        } catch (error) {
          if (attempt === 1) result.failures.push({ messageId: photo.mid, albumIndex: photo.slot + 1, error: error.message });
          else await ui.pause();
        }
      }
      if (!saved) log(`دانلود ناموفق: ${peer.name} / ${photo.mid}`);
      await onProgress(result);
    }
    if (shouldStop()) break;
    const step = await ui.historyStep();
    const next = `${step.mids}:${visited.size}`;
    stable = step.atTop && next === signature ? stable + 1 : 0;
    signature = next; result.passes = pass + 1;
    await onProgress(result);
    if (stable >= stablePasses) { result.boundaryStable = true; break; }
    await ui.pause();
  }
  return result;
}
