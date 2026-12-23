const $ = selector => document.querySelector(selector);
const icons = {
  overview: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  photos: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 16 5-5 5 5 3-3 5 5"/>',
  activity: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  settings: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/>',
  shield: '<path d="m12 3 8 3v6c0 4-5 8-8 9-3-1-8-5-8-9V6z"/><path d="m8 12 3 3 5-6"/>',
  play: '<path d="m8 5 11 7-11 7z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  check: '<path d="m5 12 4 4 10-10"/>', scan: '<path d="M8 3H4a1 1 0 0 0-1 1v4m13-5h4a1 1 0 0 1 1 1v4M3 16v4a1 1 0 0 0 1 1h4m8 0h4a1 1 0 0 0 1-1v-4M7 12h10"/>',
  numbers: '<path d="M10 3 8 21M16 3l-2 18M4 9h17M3 15h17"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3z"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  chevron: '<path d="m7 10 5 5 5-5"/>', close: '<path d="m6 6 12 12M6 18 18 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.1"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v3"/>',
  disk: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.info}</svg>`;
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
const translations = {
  en: {
    workspace: 'PERSONAL WORKSPACE', workspaceShort: 'Workspace', overview: 'Overview', library: 'Photo library', activity: 'Crawl activity', settings: 'Settings',
    localTitle: 'Your archive. Your computer.', localDesc: 'Photos and your account session stay on this device.', connected: 'Local connection', offline: 'Reconnecting…',
    eyebrow: 'A LITTLE MORE ORGANIZED', start: 'Start crawl', stop: 'Stop crawl', crawlSession: 'CRAWL SESSION', dedup: 'Previously saved photos are skipped automatically.',
    senderTitle: 'People in your archive', senderDescription: 'Organized by sender, just like your folders.', viewAll: 'View all', healthTitle: 'Number check', numberedFolders: 'numbered folders', range: 'in the 1–84 roster', healthNote: 'Based on folder numbers, not account IDs.', latestActivity: 'Latest activity', openActivity: 'Open activity log', archiveFooter: 'Saved in your local archive · Original downloads from Eitaa', report: 'Download report',
    numberOrder: 'Folder number', newest: 'Newest saved', senderName: 'Sender name', allPhotos: 'All photos', numbered: 'Numbered', other: 'Other', loadMore: 'Load more photos', activityTitle: 'Session activity', lastRun: 'Previous crawl',
    settingsTitle: 'Make it work your way', settingsDescription: 'These settings apply when you start your next crawl.', activeTarget: 'Active web app', targetName: 'Target name', targetNameHelp: 'Name this saved web app connection.', removeTarget: 'Remove target', targetAdded: 'Saved as a separate target with its own session and archive.', targetRemoved: 'Target removed from the list; its archive remains on disk.', sourceUrl: 'Web app URL', sourceUrlHelp: 'Changing this address creates a separate target and archive.', adapterNotice: 'The current chat and photo reader supports Eitaa’s page layout. Other messengers need a dedicated adapter.', browser: 'Browser', browserHelp: 'Sign in once in the browser opened by the crawler.', pace: 'Wait between scrolls', paceHelp: 'A longer wait helps on slower connections.', archives: 'Archived chats', archivesHelp: 'Include them automatically, or confirm that you have none.', archiveAuto: 'Include · ask me if needed', archiveNone: 'I have no archived chats', archiveSkip: 'Skip archived chats', historyLimit: 'History scroll limit per chat', historyHelp: 'Chats that reach this limit are flagged for review.', readReceipts: 'Opening conversations can mark unread messages as read. Keep the Eitaa browser untouched while a crawl is running.', saveSettings: 'Save settings', download: 'Download', previous: 'Previous', next: 'Next',
    overviewTitle: 'Archive overview', overviewDesc: 'A home for the photos in your conversations.', libraryTitle: 'Your photo library', libraryDesc: 'Every saved photo, with the person who sent it.', activityPageTitle: 'Crawl activity', activityDesc: 'See what is happening and what needs attention.', settingsPageTitle: 'Crawl settings', settingsDesc: 'A few preferences for a smoother archive.',
    statPhotos: 'Saved photos', statSenders: 'Senders', statStorage: 'Archive size', statNumbered: 'Numbered folders', photoNote: 'Original files, saved locally', senderNote: 'Separate folders for each person', storageNote: 'On your computer', numberedNote: 'Sorted by roster number',
    readyTitle: 'Ready when you are.', readyDesc: 'Choose a saved web app, then start its crawl.', startingTitle: 'Opening your browser…', startingDesc: 'Getting your saved session ready.', loginTitle: 'Your browser is open.', loginDesc: 'Sign in to the selected web app, then continue here.', discoveringTitle: 'Finding your conversations…', discoveringDesc: 'Building the private-chat list before downloading photos.', archiveTitle: 'One quick archive check.', archiveDesc: 'Open Archived chats in Eitaa to include them, or choose No archived chats.', crawlingTitle: 'A little more archived.', stoppingTitle: 'Stopping safely…', stoppingDesc: 'Finishing the current operation and saving your progress.', stoppedTitle: 'Your progress is saved.', stoppedDesc: 'Start again whenever you are ready. Saved photos will be skipped.', finishedTitle: 'This crawl is finished.', finishedDesc: 'Your photos are saved. The report has the coverage details.', reviewDesc: 'Some chats need a review. Download the report for details.', errorTitle: 'The crawl needs attention.',
    signedIn: 'I’m signed in · Continue', scanArchive: 'Scan archived chats', noArchive: 'No archived chats', skipArchive: 'Skip for now', openSettings: 'Crawl settings', saved: 'saved', skipped: 'skipped', failed: 'failed', discovered: 'chats found', checked: 'chats checked',
    idle: 'Ready', starting: 'Starting', login: 'Your turn', continuing: 'Continuing', discovering: 'Discovering', archive: 'Your turn', crawling: 'Running', stopping: 'Stopping', stopped: 'Stopped', finished: 'Finished', error: 'Needs attention',
    missing: 'Missing numbers', duplicate: 'Duplicate number', allNumbers: 'All numbers 1–84 are present.', noNumbers: 'Numbered sender folders will appear here.', noActivity: 'A quiet moment.', noActivityDesc: 'Start a crawl to follow its progress here.', noPhotos: 'Your archive starts here.', noPhotosDesc: 'Start a crawl to save photos from your private chats.', noResults: 'No matching photos.', noResultsDesc: 'Try another name, folder number, or caption.', search: 'Search people, numbers, or captions…', allSenders: 'All senders', photo: 'photo', photos: 'photos', sender: 'sender', senders: 'senders', showing: 'Showing', of: 'of', noRun: 'No previous crawl yet.', completed: 'Chats checked', newPhotos: 'New photos', ended: 'Finished', review: 'The previous run needs a review. See the report for details.', savedSettings: 'Settings saved for the next crawl.', previewUnavailable: 'Preview unavailable', events: 'events', noCaption: 'No caption', settingsInvalid: 'Check the settings fields before starting.',
  },
  fa: {
    workspace: 'فضای شخصی', workspaceShort: 'فضای کار', overview: 'نمای کلی', library: 'گالری عکس‌ها', activity: 'روند خزنده', settings: 'تنظیمات', localTitle: 'بایگانی تو، روی رایانهٔ تو', localDesc: 'عکس‌ها و نشست حساب روی همین دستگاه می‌مانند.', connected: 'اتصال محلی', offline: 'اتصال مجدد…', eyebrow: 'همه‌چیز کمی مرتب‌تر', start: 'شروع خزنده', stop: 'توقف خزنده', crawlSession: 'نوبت خزیدن', dedup: 'عکس‌های ذخیره‌شده دوباره دانلود نمی‌شوند.', senderTitle: 'افراد در بایگانی', senderDescription: 'مرتب بر اساس فرستنده، مانند پوشه‌ها.', viewAll: 'مشاهدهٔ همه', healthTitle: 'بررسی شماره‌ها', numberedFolders: 'پوشهٔ شماره‌دار', range: 'در فهرست ۱ تا ۸۴', healthNote: 'بر اساس شمارهٔ پوشه، نه شناسهٔ حساب.', latestActivity: 'آخرین فعالیت‌ها', openActivity: 'مشاهدهٔ فعالیت‌ها', archiveFooter: 'بایگانی محلی · فایل‌های دانلودشده از ایتا', report: 'دریافت گزارش', numberOrder: 'شمارهٔ پوشه', newest: 'جدیدترین ذخیره', senderName: 'نام فرستنده', allPhotos: 'همهٔ عکس‌ها', numbered: 'شماره‌دار', other: 'سایر', loadMore: 'نمایش عکس‌های بیشتر', activityTitle: 'فعالیت این نوبت', lastRun: 'اجرای قبلی', settingsTitle: 'مطابق نیاز تو', settingsDescription: 'این تنظیمات در اجرای بعدی اعمال می‌شوند.', activeTarget: 'وب‌اپ فعال', targetName: 'نام وب‌اپ', targetNameHelp: 'برای این اتصال یک نام انتخاب کن.', removeTarget: 'حذف وب‌اپ', targetAdded: 'به‌عنوان وب‌اپی جدا با نشست و بایگانی مستقل ذخیره شد.', targetRemoved: 'وب‌اپ از فهرست حذف شد؛ بایگانی آن روی دیسک باقی ماند.', sourceUrl: 'نشانی وب‌اپ', sourceUrlHelp: 'با تغییر نشانی، وب‌اپ و بایگانی جداگانه ساخته می‌شود.', adapterNotice: 'خواندن گفتگو و عکس فعلاً با ساختار صفحهٔ ایتا سازگار است؛ پیام‌رسان‌های دیگر به آداپتور جداگانه نیاز دارند.', browser: 'مرورگر', browserHelp: 'یک‌بار در مرورگری که خزنده باز می‌کند وارد حساب شو.', pace: 'مکث بین پیمایش‌ها', paceHelp: 'برای اینترنت کندتر، زمان بیشتری انتخاب کن.', archives: 'گفتگوهای آرشیوی', archivesHelp: 'آرشیو را هم بررسی کن یا نبود آن را مشخص کن.', archiveAuto: 'بررسی؛ در صورت نیاز از من بپرس', archiveNone: 'گفتگوی آرشیوی ندارم', archiveSkip: 'آرشیو بررسی نشود', historyLimit: 'سقف پیمایش تاریخچهٔ هر گفتگو', historyHelp: 'گفتگوهای رسیده به سقف برای بررسی علامت می‌خورند.', readReceipts: 'بازکردن گفتگوها ممکن است پیام‌ها را خوانده‌شده کند. هنگام اجرا با پنجرهٔ ایتا کار نکن.', saveSettings: 'ذخیرهٔ تنظیمات', download: 'دانلود', previous: 'قبلی', next: 'بعدی', overviewTitle: 'نمای کلی بایگانی', overviewDesc: 'خانه‌ای برای عکس‌های گفتگوهای تو.', libraryTitle: 'گالری عکس‌های تو', libraryDesc: 'هر عکس ذخیره‌شده، همراه فرستندهٔ آن.', activityPageTitle: 'روند خزنده', activityDesc: 'پیشرفت کار و موارد نیازمند بررسی را ببین.', settingsPageTitle: 'تنظیمات خزنده', settingsDesc: 'چند انتخاب برای بایگانی آسان‌تر.', statPhotos: 'عکس ذخیره‌شده', statSenders: 'فرستنده', statStorage: 'حجم بایگانی', statNumbered: 'پوشهٔ شماره‌دار', photoNote: 'فایل‌ها روی همین رایانه', senderNote: 'پوشهٔ جداگانه برای هر فرد', storageNote: 'روی رایانهٔ تو', numberedNote: 'مرتب بر اساس شمارهٔ فهرست', readyTitle: 'هر وقت آماده‌ای.', readyDesc: 'یک وب‌اپ ذخیره‌شده را انتخاب کن و خزیدن را شروع کن.', startingTitle: 'در حال بازکردن مرورگر…', startingDesc: 'نشست ذخیره‌شده آماده می‌شود.', loginTitle: 'مرورگرت باز است.', loginDesc: 'وارد وب‌اپ انتخاب‌شده شو و بعد از اینجا ادامه بده.', discoveringTitle: 'در حال یافتن گفتگوها…', discoveringDesc: 'پیش از دانلود، فهرست گفتگوهای خصوصی ساخته می‌شود.', archiveTitle: 'یک بررسی کوتاه آرشیو.', archiveDesc: 'در ایتا آرشیو را باز کن یا «آرشیو ندارم» را انتخاب کن.', crawlingTitle: 'بایگانی کمی کامل‌تر شد.', stoppingTitle: 'در حال توقف…', stoppingDesc: 'عملیات جاری تمام و پیشرفت ذخیره می‌شود.', stoppedTitle: 'پیشرفتت ذخیره شد.', stoppedDesc: 'هر زمان آماده‌ای دوباره شروع کن؛ عکس‌های قبلی رد می‌شوند.', finishedTitle: 'این نوبت تمام شد.', finishedDesc: 'عکس‌ها ذخیره شدند؛ جزئیات پوشش در گزارش است.', reviewDesc: 'بعضی گفتگوها نیاز به بررسی دارند؛ گزارش را دریافت کن.', errorTitle: 'خزنده نیاز به بررسی دارد.', signedIn: 'وارد شدم؛ ادامه بده', scanArchive: 'بررسی آرشیو بازشده', noArchive: 'آرشیو ندارم', skipArchive: 'فعلاً رد کن', openSettings: 'تنظیمات خزنده', saved: 'ذخیره', skipped: 'تکراری', failed: 'خطا', discovered: 'گفتگو پیدا شد', checked: 'گفتگو بررسی شد', idle: 'آماده', starting: 'در حال شروع', login: 'نوبت تو', continuing: 'در حال ادامه', discovering: 'یافتن گفتگوها', archive: 'نوبت تو', crawling: 'در حال اجرا', stopping: 'در حال توقف', stopped: 'متوقف', finished: 'پایان‌یافته', error: 'نیازمند بررسی', missing: 'شماره‌های غایب', duplicate: 'شمارهٔ تکراری', allNumbers: 'تمام شماره‌های ۱ تا ۸۴ موجودند.', noNumbers: 'پوشه‌های شماره‌دار اینجا نمایش داده می‌شوند.', noActivity: 'هنوز فعالیتی نیست.', noActivityDesc: 'خزنده را شروع کن تا پیشرفت را اینجا ببینی.', noPhotos: 'بایگانی از اینجا شروع می‌شود.', noPhotosDesc: 'خزنده را شروع کن تا عکس‌های پیام خصوصی ذخیره شوند.', noResults: 'عکسی پیدا نشد.', noResultsDesc: 'نام، شمارهٔ پوشه یا متن دیگری جستجو کن.', search: 'جستجوی نام، شماره یا متن عکس…', allSenders: 'همهٔ فرستنده‌ها', photo: 'عکس', photos: 'عکس', sender: 'فرستنده', senders: 'فرستنده', showing: 'نمایش', of: 'از', noRun: 'هنوز اجرایی ثبت نشده است.', completed: 'گفتگوهای بررسی‌شده', newPhotos: 'عکس جدید', ended: 'پایان', review: 'اجرای قبلی نیاز به بررسی دارد؛ جزئیات در گزارش است.', savedSettings: 'تنظیمات برای اجرای بعدی ذخیره شد.', previewUnavailable: 'پیش‌نمایش موجود نیست', events: 'رویداد', noCaption: 'بدون متن همراه', settingsInvalid: 'مقدارهای تنظیمات را پیش از شروع بررسی کن.',
  },
};
function stored(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
let language = stored('eitaa.language', 'en');
if (!translations[language]) language = 'en';
let library = { senders: [], photos: [], stats: { photos: 0, senders: 0, bytes: 0, numbered: 0, missing: [], duplicates: [] } };
let run = { phase: 'idle', running: false, events: [] }, lastRun = null, connected = false;
let view = 'overview', category = 'all', visible = 24, filtered = [], viewerIndex = 0, refreshTimer;
const settings = stored('eitaa.settings', { sourceUrl: 'https://web.eitaa.com/', channel: 'chrome', delay: 1200, maxPasses: 10000, archiveMode: 'auto' });
const makeTargetId = () => `target-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`}`;
let targets = stored('eitaa.targets', null);
let removedTargets = stored('eitaa.removedTargets', []);
if (!Array.isArray(targets) || !targets.length) {
  targets = [{ id: 'eitaa', name: 'Eitaa', url: 'https://web.eitaa.com/' }];
  if (settings.sourceUrl && settings.sourceUrl !== 'https://web.eitaa.com/') { try { const url = new URL(settings.sourceUrl); targets.push({ id: makeTargetId(), name: url.hostname, url: url.href }); } catch {} }
  localStorage.setItem('eitaa.targets', JSON.stringify(targets));
}
let activeTargetId = stored('eitaa.activeTarget', targets[0].id);
if (!targets.some(target => target.id === activeTargetId)) activeTargetId = targets[0].id;
let events = null;
const activeTarget = () => targets.find(target => target.id === activeTargetId) || targets[0];
const targetParam = () => `targetId=${encodeURIComponent(activeTargetId)}`;
const t = key => translations[language][key] || key;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const number = value => new Intl.NumberFormat(language === 'fa' ? 'fa-IR' : 'en-US').format(value || 0);
const pad = value => language === 'fa' ? String(value).padStart(2, '0').replace(/\d/g, c => '۰۱۲۳۴۵۶۷۸۹'[c]) : String(value).padStart(2, '0');
function size(bytes) { if (bytes < 1024) return `${number(bytes)} B`; if (bytes < 1024 ** 2) return `${number(Math.round(bytes / 1024))} KB`; return `${new Intl.NumberFormat(language === 'fa' ? 'fa-IR' : 'en-US', { maximumFractionDigits: 1 }).format(bytes / 1024 ** 2)} MB`; }
function date(value, timeOnly = false) { if (!value) return '—'; return new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en-GB', timeOnly ? { hour: '2-digit', minute: '2-digit' } : { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value)); }
const normalize = value => String(value).toLowerCase().replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\s.\u200c]+/g, '');
function empty(title, description, compact = false) { return `<div class="empty${compact ? ' compact' : ''}">${compact ? '' : icon('photos')}<strong>${esc(title)}</strong><p>${esc(description)}</p></div>`; }
function toast(message) { $('#toast').textContent = message; $('#toast').hidden = false; clearTimeout(toast.timer); toast.timer = setTimeout(() => { $('#toast').hidden = true; }, 4500); }
async function api(url, data) {
  const response = await fetch(url, data === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || `Request failed (${response.status})`);
  return result;
}
function connection(value) { connected = value; $('#connection').classList.toggle('offline', !value); $('#connection').lastElementChild.textContent = t(value ? 'connected' : 'offline'); $('#run-button').disabled = !value || run.phase === 'stopping' || run.phase === 'starting'; }
function applyLanguage() {
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-nav]').forEach(el => el.setAttribute('aria-label', t(el.dataset.nav)));
  $('#language').textContent = language === 'fa' ? 'English' : 'فارسی';
  $('#search').placeholder = t('search');
  render(); connection(connected);
}
function changeView() {
  view = ['overview', 'library', 'activity', 'settings'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
  document.querySelectorAll('.view').forEach(el => { el.hidden = el.id !== `view-${view}`; });
  document.querySelectorAll('[data-nav]').forEach(el => { el.classList.toggle('active', el.dataset.nav === view); if (el.dataset.nav === view) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current'); });
  const titles = { overview: ['overviewTitle', 'overviewDesc'], library: ['libraryTitle', 'libraryDesc'], activity: ['activityPageTitle', 'activityDesc'], settings: ['settingsPageTitle', 'settingsDesc'] };
  $('#page-title').textContent = t(titles[view][0]); $('#page-description').textContent = t(titles[view][1]); $('#breadcrumb-page').textContent = t(view);
}
function renderStats() {
  const s = library.stats;
  const cards = [['statPhotos', number(s.photos), 'photos', '', 'photoNote'], ['statSenders', number(s.senders), 'people', 'orange', 'senderNote'], ['statStorage', size(s.bytes), 'disk', 'green', 'storageNote'], ['statNumbered', number(s.numbered), 'folder', 'blue', 'numberedNote']];
  $('#stats-grid').innerHTML = cards.map(([label, value, symbol, color, note]) => `<div class="stat-card"><div class="stat-top"><span>${t(label)}</span><span class="stat-icon ${color}">${icon(symbol)}</span></div><div class="stat-value">${value}</div><div class="stat-note">${t(note)}</div></div>`).join('');
  $('#nav-count').textContent = number(s.photos);
  $('#numbered-count').textContent = number(s.numbered);
  $('#number-health').innerHTML = s.numbered ? `<div class="health-label"><span>${t('missing')}</span><span>${number(s.missing.length)}</span></div>${s.missing.length ? `<div class="number-chips">${s.missing.map(n => `<span class="number-chip">${pad(n)}</span>`).join('')}</div>` : `<p class="panel-note">${t('allNumbers')}</p>`}${s.duplicates.length ? `<div class="health-duplicate">${icon('info')}<span>${t('duplicate')}: ${s.duplicates.map(d => `${number(d.number)} × ${number(d.count)}`).join(' · ')}</span></div>` : ''}` : `<p class="panel-note">${t('noNumbers')}</p>`;
  $('#sender-list').innerHTML = library.senders.slice(0, 5).map(sender => `<div class="sender-row"><button class="sender-click" data-sender="${esc(sender.id)}"><span class="sender-avatar">${esc(sender.name.trim().slice(0, 1))}</span><span class="sender-info"><strong dir="auto">${esc(sender.name)}</strong><span>${size(sender.bytes)}</span></span><span class="sender-count">${number(sender.count)} ${t(sender.count === 1 ? 'photo' : 'photos')}</span>${sender.number !== null ? `<span class="folder-tag">${pad(sender.number)}</span>` : ''}</button></div>`).join('') || empty(t('noPhotos'), t('noPhotosDesc'), true);
}
function renderRun() {
  const phase = run.phase || 'idle';
  $('#run-button').className = `button ${run.running ? 'danger' : 'primary'}`;
  $('#run-button').innerHTML = `${icon(run.running ? 'stop' : 'play')}<span>${t(run.running ? 'stop' : 'start')}</span>`;
  $('#run-button').disabled = !connected || ['stopping', 'starting'].includes(phase);
  if ($('#remove-target')) $('#remove-target').disabled = targets.length < 2 || run.running || activeTargetId === 'eitaa';
  $('#phase-pill').textContent = t(phase); $('#phase-pill').classList.toggle('running', ['discovering', 'crawling'].includes(phase));
  const copy = { idle: ['readyTitle', 'readyDesc'], starting: ['startingTitle', 'startingDesc'], login: ['loginTitle', 'loginDesc'], continuing: ['discoveringTitle', 'discoveringDesc'], discovering: ['discoveringTitle', 'discoveringDesc'], archive: ['archiveTitle', 'archiveDesc'], crawling: ['crawlingTitle', 'dedup'], stopping: ['stoppingTitle', 'stoppingDesc'], stopped: ['stoppedTitle', 'stoppedDesc'], finished: ['finishedTitle', run.needsReview ? 'reviewDesc' : 'finishedDesc'], error: ['errorTitle', 'reviewDesc'] };
  $('#run-title').textContent = t((copy[phase] || copy.idle)[0]);
  $('#run-description').textContent = run.error || t((copy[phase] || copy.idle)[1]);
  const showProgress = run.total > 0 || ['discovering', 'crawling'].includes(phase);
  $('#run-progress').hidden = !showProgress;
  $('#progress-label').textContent = phase === 'discovering' ? t('discovered') : run.currentSender || t('checked');
  $('#progress-number').textContent = phase === 'discovering' ? number(run.discovered) : `${number(run.completed)} / ${number(run.total)}`;
  $('#progress-fill').style.width = `${run.total ? Math.min(100, 100 * run.completed / run.total) : 0}%`;
  $('.progress-track').classList.toggle('indeterminate', phase === 'discovering');
  $('#session-counts').innerHTML = ['saved', 'skipped', 'failed'].map(key => `<span><strong>${number(run[key])}</strong> ${t(key)}</span>`).join('');
  let actions = '';
  if (phase === 'login') actions = `<button class="button primary" data-action="continue">${icon('check')}${t('signedIn')}</button>`;
  else if (phase === 'archive') actions = `<button class="button primary" data-action="scan">${t('scanArchive')}</button><button class="button secondary" data-action="none">${t('noArchive')}</button><button class="button secondary" data-action="skip">${t('skipArchive')}</button>`;
  else if (!run.running) actions = `<button class="button light-button" data-action="start">${icon('play')}${t('start')}</button><a class="button secondary" href="#settings">${t('openSettings')}</a>`;
  $('#run-actions').innerHTML = actions;
}
function eventMarkup(events) { return events.map(event => `<div class="event ${esc(event.level || '')}"><span class="event-bullet"></span><div><p dir="auto">${esc(event.message)}</p><time datetime="${esc(event.time)}">${esc(date(event.time))}</time></div></div>`).join(''); }
function renderActivity() {
  const events = [...(run.events || [])].reverse();
  const blank = empty(t('noActivity'), t('noActivityDesc'), true);
  $('#activity-preview').innerHTML = events.length ? eventMarkup(events.slice(0, 3)) : lastRun?.finishedAt ? eventMarkup([{ level: lastRun.needsReview ? 'error' : 'success', message: `${t('lastRun')} · ${number(lastRun.saved)} ${t('newPhotos')}`, time: lastRun.finishedAt }]) : blank;
  $('#activity-list').innerHTML = events.length ? eventMarkup(events) : blank;
  $('#activity-count').textContent = `${number(events.length)} ${t('events')}`;
  $('#last-run').innerHTML = lastRun ? `<div class="detail-row"><span>${t('ended')}</span><strong>${esc(date(lastRun.finishedAt))}</strong></div><div class="detail-row"><span>${t('completed')}</span><strong>${number(lastRun.completed)} / ${number(lastRun.total)}</strong></div><div class="detail-row"><span>${t('newPhotos')}</span><strong>${number(lastRun.saved)}</strong></div>${lastRun.needsReview ? `<p class="review-note">${t('review')}</p>` : ''}${lastRun.failures.length ? `<div class="failure-list">${lastRun.failures.slice(0, 10).map(f => `<p dir="auto">${esc(f.sender)}: ${esc(f.message)}</p>`).join('')}</div>` : ''}` : `<p class="empty compact">${t('noRun')}</p>`;
}
function renderLibrary() {
  const selected = $('#sender-filter').value;
  $('#sender-filter').innerHTML = `<option value="">${t('allSenders')}</option>${library.senders.map(sender => `<option value="${esc(sender.id)}">${sender.number !== null ? `${pad(sender.number)} · ` : ''}${esc(sender.name)}</option>`).join('')}`;
  $('#sender-filter').value = selected;
  const query = normalize($('#search').value);
  filtered = library.photos.filter(photo => (!selected || photo.senderId === selected) && (!query || normalize(`${photo.senderName} ${photo.number ?? ''} ${photo.caption}`).includes(query)) && (category === 'all' || (category === 'numbered' ? photo.number !== null : photo.number === null)));
  const sort = $('#sort').value;
  filtered.sort((a, b) => sort === 'newest' ? new Date(b.downloadedAt) - new Date(a.downloadedAt) : sort === 'name' ? a.senderName.localeCompare(b.senderName, 'fa') : (a.number ?? Infinity) - (b.number ?? Infinity) || a.senderName.localeCompare(b.senderName, 'fa') || Number(a.messageId) - Number(b.messageId));
  $('#library-count').textContent = `${t('showing')} ${number(Math.min(visible, filtered.length))} ${t('of')} ${number(filtered.length)} ${t('photos')}`;
  $('#photo-grid').innerHTML = filtered.slice(0, visible).map((photo, i) => `<article class="photo-card"><button class="photo-thumb" data-photo="${i}" aria-label="${esc(`${t('photo')} · ${photo.senderName}`)}"><img src="${esc(photo.url)}" alt="${esc(photo.senderName)}" loading="lazy">${photo.number !== null ? `<span class="photo-number">${pad(photo.number)}</span>` : ''}<span class="photo-open">${icon('expand')}</span></button><div class="photo-card-info"><strong dir="auto">${esc(photo.senderName)}</strong><div class="photo-card-meta"><span>${esc(size(photo.bytes))}</span><span>${esc(date(photo.downloadedAt, true))}</span></div></div></article>`).join('') || empty(t(library.photos.length ? 'noResults' : 'noPhotos'), t(library.photos.length ? 'noResultsDesc' : 'noPhotosDesc'));
  $('#photo-grid').querySelectorAll('img').forEach(img => { img.addEventListener('error', () => { const fallback = document.createElement('span'); fallback.className = 'image-fallback'; fallback.innerHTML = `${icon('photos')}<span>${t('previewUnavailable')}</span>`; img.replaceWith(fallback); }, { once: true }); });
  $('#load-more').hidden = filtered.length <= visible;
}
function render() { changeView(); renderStats(); renderRun(); renderActivity(); renderLibrary(); }
async function refreshLibrary() { try { library = await api(`/api/library?${targetParam()}`); renderStats(); renderLibrary(); $('#load-error').hidden = true; } catch (error) { $('#load-error').textContent = error.message; $('#load-error').hidden = false; } }
async function refreshState() { try { const result = await api(`/api/state?${targetParam()}`); lastRun = result.lastRun; run = result.run; renderRun(); renderActivity(); connection(true); } catch { connection(false); } }
function showPhoto(index) {
  if (!filtered[index]) return;
  viewerIndex = index; const photo = filtered[index];
  $('#viewer-position').textContent = `${number(index + 1)} / ${number(filtered.length)}`;
  $('#viewer-image').src = photo.url; $('#viewer-image').alt = photo.senderName;
  $('#viewer-name').textContent = photo.senderName; $('#viewer-caption').textContent = photo.caption || t('noCaption');
  $('#viewer-meta').textContent = `${size(photo.bytes)} · ${date(photo.downloadedAt)}`;
  $('#viewer-download').href = `${photo.url}&download=1`;
  $('#previous-photo').disabled = index === 0; $('#next-photo').disabled = index === filtered.length - 1;
  if (!$('#photo-dialog').open) $('#photo-dialog').showModal();
}
function syncTargets() { const options = targets.map(target => `<option value="${esc(target.id)}">${esc(target.name)}</option>`).join(''); $('#target-switch').innerHTML = options; $('#target-switch').value = activeTargetId; $('#remove-target').disabled = targets.length < 2 || run.running || activeTargetId === 'eitaa'; for (const link of document.querySelectorAll('.target-report')) link.href = `/api/report?${targetParam()}`; }
async function switchTarget(id) { if (!targets.some(target => target.id === id)) return; activeTargetId = id; localStorage.setItem('eitaa.activeTarget', JSON.stringify(id)); settings.sourceUrl = activeTarget().url; localStorage.setItem('eitaa.settings', JSON.stringify(settings)); syncTargets(); fillSettings(); library = { senders: [], photos: [], stats: { photos: 0, senders: 0, bytes: 0, numbered: 0, missing: [], duplicates: [] } }; run = { phase: 'idle', running: false, events: [] }; lastRun = null; render(); connectEvents(); await Promise.all([refreshState(), refreshLibrary()]); }
function fillSettings() { $('#target-name').value = activeTarget().name; $('#source-url').value = activeTarget().url; $('#browser').value = settings.channel; $('#delay').value = settings.delay; $('#archives').value = settings.archiveMode; $('#max-passes').value = settings.maxPasses; }
function readSettings() { return { sourceUrl: $('#source-url').value.trim(), channel: $('#browser').value, delay: Number($('#delay').value), archiveMode: $('#archives').value, maxPasses: Number($('#max-passes').value) }; }
async function action(name) {
  try {
    if (name === 'start') {
      if (!$('#settings-form').checkValidity()) { location.hash = 'settings'; $('#settings-form').reportValidity(); toast(t('settingsInvalid')); return; }
      const next = { ...readSettings(), sourceUrl: activeTarget().url }; Object.assign(settings, next); localStorage.setItem('eitaa.settings', JSON.stringify(next));
      run = await api('/api/start', { ...next, targetId: activeTargetId }); location.hash = 'overview';
    } else if (name === 'stop') run = await api('/api/stop', { targetId: activeTargetId });
    else run = await api('/api/continue', { action: name, targetId: activeTargetId });
    renderRun(); renderActivity();
  } catch (error) { toast(error.message); }
}
$('#run-button').addEventListener('click', () => action(run.running ? 'stop' : 'start'));
$('#run-actions').addEventListener('click', event => { const button = event.target.closest('[data-action]'); if (button) { button.disabled = true; action(button.dataset.action).finally(() => { button.disabled = false; }); } });
$('#language').addEventListener('click', () => { language = language === 'en' ? 'fa' : 'en'; localStorage.setItem('eitaa.language', JSON.stringify(language)); applyLanguage(); });
window.addEventListener('hashchange', changeView);
$('#settings-form').addEventListener('submit', async event => { event.preventDefault(); if (!$('#settings-form').checkValidity()) { $('#settings-form').reportValidity(); return; } const next = readSettings(), name = $('#target-name').value.trim(), old = activeTarget(); let message = t('savedSettings'); if (next.sourceUrl !== old.url) { let normalized; try { normalized = new URL(next.sourceUrl).href; } catch { $('#source-url').reportValidity(); return; } let existing = targets.find(target => target.url === normalized); if (existing) { activeTargetId = existing.id; message = t('targetAdded'); } else { const archived = removedTargets.findIndex(target => target.url === normalized); const target = archived >= 0 ? removedTargets.splice(archived, 1)[0] : { id: makeTargetId(), name: name || new URL(normalized).hostname, url: normalized }; if (archived >= 0) target.name = name || target.name; targets.push(target); activeTargetId = target.id; message = t('targetAdded'); } } else old.name = name || old.name; Object.assign(settings, next); settings.sourceUrl = activeTarget().url; localStorage.setItem('eitaa.settings', JSON.stringify(settings)); localStorage.setItem('eitaa.targets', JSON.stringify(targets)); localStorage.setItem('eitaa.removedTargets', JSON.stringify(removedTargets)); localStorage.setItem('eitaa.activeTarget', JSON.stringify(activeTargetId)); syncTargets(); await switchTarget(activeTargetId); $('#settings-saved').textContent = message; });
$('#target-switch').addEventListener('change', () => switchTarget($('#target-switch').value));
$('#remove-target').addEventListener('click', async () => { if (targets.length < 2 || run.running || activeTargetId === 'eitaa') return; const removed = activeTarget(); removedTargets.push(removed); targets = targets.filter(target => target.id !== activeTargetId); activeTargetId = targets[0].id; localStorage.setItem('eitaa.targets', JSON.stringify(targets)); localStorage.setItem('eitaa.removedTargets', JSON.stringify(removedTargets)); localStorage.setItem('eitaa.activeTarget', JSON.stringify(activeTargetId)); syncTargets(); fillSettings(); await switchTarget(activeTargetId); $('#settings-saved').textContent = t('targetRemoved'); });
$('#search').addEventListener('input', () => { visible = 24; renderLibrary(); });
$('#sender-filter').addEventListener('change', () => { visible = 24; renderLibrary(); });
$('#sort').addEventListener('change', () => { visible = 24; renderLibrary(); });
$('.filter-tabs').addEventListener('click', event => { const button = event.target.closest('[data-filter]'); if (!button) return; category = button.dataset.filter; visible = 24; document.querySelectorAll('[data-filter]').forEach(el => el.classList.toggle('selected', el === button)); renderLibrary(); });
$('#sender-list').addEventListener('click', event => { const button = event.target.closest('[data-sender]'); if (!button) return; $('#sender-filter').value = button.dataset.sender; $('#search').value = ''; category = 'all'; visible = 24; document.querySelectorAll('[data-filter]').forEach(el => el.classList.toggle('selected', el.dataset.filter === 'all')); renderLibrary(); location.hash = 'library'; });
$('#load-more').addEventListener('click', () => { visible += 24; renderLibrary(); });
$('#photo-grid').addEventListener('click', event => { const button = event.target.closest('[data-photo]'); if (button) showPhoto(Number(button.dataset.photo)); });
$('#close-viewer').addEventListener('click', () => $('#photo-dialog').close());
$('#photo-dialog').addEventListener('click', event => { if (event.target === $('#photo-dialog')) $('#photo-dialog').close(); });
$('#previous-photo').addEventListener('click', () => showPhoto(viewerIndex - 1));
$('#next-photo').addEventListener('click', () => showPhoto(viewerIndex + 1));
syncTargets(); fillSettings(); applyLanguage();
Promise.all([refreshState(), refreshLibrary()]);
function connectEvents() { events?.close(); events = new EventSource(`/api/events?${targetParam()}`); events.onopen = () => connection(true); events.onerror = () => connection(false); events.onmessage = event => {
  const next = JSON.parse(event.data), changed = next.saved !== run.saved || (run.running && !next.running);
  run = next; renderRun(); renderActivity(); connection(true);
  if (changed) { clearTimeout(refreshTimer); refreshTimer = setTimeout(() => { refreshLibrary(); if (!run.running) refreshState(); }, 350); }
}; }
connectEvents();
setInterval(() => { if (!document.hidden) { refreshLibrary(); refreshState(); } }, 15000);
