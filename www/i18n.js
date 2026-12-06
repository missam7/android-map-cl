(function (root) {
'use strict';
const FM = root.FM || (root.FM = {});
const store = FM.store || { get: (k, d) => d, set() {} };
const lang = store.get('lang', 'fa') === 'en' ? 'en' : 'fa';
const FA_DIG = '۰۱۲۳۴۵۶۷۸۹', AR_DIG = '٠١٢٣٤٥٦٧٨٩';
const toLatin = (s) => String(s).replace(/[۰-۹]/g, (d) => FA_DIG.indexOf(d)).replace(/[٠-٩]/g, (d) => AR_DIG.indexOf(d)).replace(/٫/g, '.').replace(/٬/g, ',');
const N = (s) => toLatin(s).replace(/[\u200c\u200e\u200f]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ').trim();
const LETTERS = /[\u0622-\u064A\u066E-\u06D3]/;
const SEEN = new Set();
const RAW = [
  /* عمومی */
  ['انصراف', 'Cancel'], ['تأیید', 'OK'], ['باشه', 'OK'], ['ذخیره', 'Save'], ['بستن', 'Close'], ['حذف', 'Delete'], ['ویرایش', 'Edit'], ['افزودن', 'Add'],
  ['مبدا', 'Origin'], ['مقصد', 'Destination'], ['کپی', 'Copy'], ['نام', 'Name'], ['رنگ', 'Color'], ['اندازه', 'Size'], ['زوم', 'Zoom'], ['خروجی', 'Export'],
  ['نام (اختیاری)', 'Name (optional)'], ['توضیحات (اختیاری)', 'Description (optional)'], ['توضیحات…', 'Notes…'], ['(بدون نام)', '(unnamed)'],
  ['ضخامت خط', 'Line width'], ['نازک', 'Thin'], ['متوسط', 'Medium'], ['ضخیم', 'Thick'], ['خیلی ضخیم', 'Very thick'], ['کوچک', 'Small'], ['بزرگ', 'Large'],
  ['دایره', 'Circle'], ['مربع', 'Square'], ['مثلث', 'Triangle'], ['لوزی', 'Diamond'], ['ستاره', 'Star'], ['بعلاوه', 'Plus'], ['ضربدر', 'Cross'], ['سنجاق', 'Pin'], ['پرچم', 'Flag'], ['هدف', 'Target'],
  ['رنگ دلخواه', 'Custom color'], ['نماد', 'Symbol'], ['نماد نقطه', 'Point symbol'],
  /* عنوان‌ها و نوار پایین (برچسب‌های واقعی index.html را ندیده‌ام) */
  ['نقشه میدانی', 'Field Map'], ['لایه‌ها', 'Layers'], ['پروژه', 'Project'], ['مسیر', 'Route'], ['ترسیم', 'Draw'], ['تنظیمات', 'Settings'],
  /* مختصات */
  ['جغرافیایی', 'Geographic'], ['فرمت مختصات', 'Coordinate format'], ['کپی مختصات مرکز نقشه', 'Copy map center coordinates'], ['قطب‌نما', 'Compass'],
  ['مختصات UTM', 'UTM coordinates'], ['عرض / طول', 'Lat / Lng'], ['ارتفاع', 'Elevation'], ['طول', 'Length'], ['مساحت', 'Area'], ['محیط', 'Perimeter'],
  ['مختصات کپی شد.', 'Coordinates copied.'], ['کپی انجام نشد.', 'Copy failed.'],
  ['UTM (متر)', 'UTM (meters)'], ['WGS84 جغرافیایی (درجه)', 'WGS84 geographic (degrees)'], ['شمالی (N)', 'North (N)'], ['جنوبی (S)', 'South (S)'], ['زون', 'Zone'], ['شماره‌ی زون', 'Zone number'],
  ['سیستم مختصات', 'Coordinate system'], ['سیستم مختصات فایل', 'File coordinate system'], ['سیستم مختصات نقاط', 'Points coordinate system'],
  /* جستجو */
  ['جستجوی مکان، آدرس، کد نوسازی یا مختصات…', 'Search place, address, parcel code or coordinates…'], ['جستجو', 'Search'], ['پاک کردن', 'Clear'], ['زبان صدا', 'Voice language'], ['جستجوی صوتی', 'Voice search'],
  ['در حال جستجو…', 'Searching…'], ['نتیجه‌ای پیدا نشد.', 'No results found.'], ['مختصات جغرافیایی', 'Geographic coordinates'], ['پارسل مشهد', 'Mashhad parcel'],
  ['خیابان (از جاده‌های ذخیره‌شده)', 'Street (from saved roads)'], ['چیزی شنیده نشد.', 'Nothing heard.'], ['جستجوی صوتی ممکن نشد.', 'Voice search failed.'],
  ['توکن پارسل تنظیم نشده است.', 'Parcel token is not set.'],
  ['کد نوسازی پیدا نشد؛ ممکن است سرور شهرداری در دسترس نباشد یا کد را درست ننوشته باشید (مثال: 11-1-16-20-0-0-0).', 'Parcel code not found; the municipality server may be unreachable or the code may be wrong (example: 11-1-16-20-0-0-0).'],
  ['موقعیت GPS هنوز پیدا نشد؛ مبدا را در برگه‌ی مسیر انتخاب کنید.', 'GPS position not found yet; choose the origin in the Route sheet.'],
  /* پروژه */
  ['پروژه:', 'Project:'], ['تغییر / جدید ▾', 'Change / New ▾'], ['＋ افزودن فایل', '＋ Add file'], ['پروژه‌ها', 'Projects'], ['＋ پروژه‌ی جدید', '＋ New project'], ['باز کردن', 'Open'],
  ['نام پروژه', 'Project name'], ['نام پروژه‌ی جدید', 'New project name'], ['حذف پروژه', 'Delete project'], ['حذف لایه', 'Delete layer'],
  ['نقاط و ترسیمات', 'Points and drawings'], ['پروژه‌ی من', 'My project'], ['برچسب‌ها', 'Labels'], ['نمایش لایه', 'Show layer'], ['فهرست عارضه‌ها', 'Feature list'], ['بستن فهرست', 'Close list'],
  ['جستجو در نام عارضه‌ها…', 'Search feature names…'], ['موردی پیدا نشد.', 'Nothing found.'], ['این لایه عارضه‌ای ندارد.', 'This layer has no features.'],
  ['نماد و رنگ لایه', 'Layer symbol and color'], ['نماد و رنگ پیش‌فرض لایه', 'Default layer symbol and color'],
  ['نوشتن اطلاعات اداری (استان، شهرستان، ناحیه‌ها) در توضیحات نقاط', 'Write administrative info (province, county, districts) into point descriptions'],
  ['⌖ زوم روی نقشه', '⌖ Zoom to map'], ['این مورد حذف شود؟', 'Delete this item?'], ['عارضه‌ای برای نمایش نیست.', 'No features to show.'],
  ['خروجی گرفتن', 'Export'], ['فرمت', 'Format'], ['نام فایل', 'File name'], ['ساخت و ارسال', 'Build and share'], ['لایه‌ها', 'Layers'], ['هیچ لایه‌ای انتخاب نشده است.', 'No layer selected.'],
  ['سیستم مختصات خروجی (DXF / Shapefile / CSV / Excel)', 'Output coordinate system (DXF / Shapefile / CSV / Excel)'],
  ['KML (گوگل‌ارث)', 'KML (Google Earth)'], ['DXF (اتوکد)', 'DXF (AutoCAD)'], ['CSV (رأس‌ها با UTM)', 'CSV (vertices with UTM)'], ['پشتیبان کامل پروژه (JSON)', 'Full project backup (JSON)'],
  ['ورود نقاط از فایل', 'Import points from file'], ['نام نقطه', 'Point name'], ['X / شرقی / طول', 'X / Easting / Longitude'], ['Y / شمالی / عرض', 'Y / Northing / Latitude'],
  ['ارتفاع (Z)', 'Elevation (Z)'], ['کد / توضیح', 'Code / description'], ['— ندارد —', '— none —'], ['افزودن نقاط', 'Add points'], ['در حال خواندن فایل…', 'Reading file…'],
  ['هشدار در ورود فایل', 'Import warning'], ['لایه‌های برداری داخل برنامه', 'In-app vector layers'], ['در حال خواندن…', 'Reading…'], ['خطا', 'Error'],
  ['افزودن به پروژه', 'Add to project'], ['به پروژه افزوده شد.', 'Added to project.'],
  ['استان', 'Province'], ['شهرستان', 'County'], ['بخش', 'District (Bakhsh)'], ['منطقه‌ی شهرداری', 'Municipal region'], ['ناحیه‌ی شهرداری', 'Municipal district'], ['ناحیه‌ی ثبتی', 'Registration zone'], ['پلاک ثبتی', 'Registration plaque'],
  /* نقشه‌های زمینه */
  ['ماهواره گوگل', 'Google Satellite'], ['ماهواره با برچسب', 'Satellite with labels'], ['نقشه خیابانی گوگل', 'Google street map'], ['گوگل Terrain (پستی‌بلندی)', 'Google Terrain'],
  ['ترافیک گوگل (نقشه)', 'Google Traffic (map)'], ['ترافیک گوگل (ماهواره)', 'Google Traffic (satellite)'],
  ['تصویر', 'Imagery'], ['ترکیبی', 'Hybrid'], ['خیابان', 'Street'], ['توپوگرافی', 'Topography'], ['ترافیک زنده', 'Live traffic'],
  /* مسیریابی */
  ['هوشمند', 'Smart'], ['خط مستقیم', 'Straight line'], ['خودرو', 'Car'], ['موتورسیکلت', 'Motorcycle'], ['پیاده', 'Walking'],
  /* تنظیمات */
  ['فونت برنامه', 'App font'], ['اندازه‌ی نوشته‌ها', 'Text size'], ['اندازه‌ی برچسب‌های نقشه', 'Map label size'], ['نمایش قطب‌نما', 'Show compass'],
  ['وزیرمتن', 'Vazirmatn'], ['تاهوما', 'Tahoma'], ['فونت سیستم', 'System font'], ['تنظیمات ذخیره شد.', 'Settings saved.'],
  /* افزودن نقطه */
  ['افزودن نقطه (دستی)', 'Add point (manual)'], ['افزودن نقطه', 'Add point'], ['＋ افزودن نقطه (ورود مختصات UTM یا جغرافیایی)', '＋ Add point (enter UTM or geographic coordinates)'],
  ['X (شرقی E، یا طول در حالت جغرافیایی)', 'X (Easting E, or longitude in geographic mode)'], ['Y (شمالی N، یا عرض در حالت جغرافیایی)', 'Y (Northing N, or latitude in geographic mode)'],
  ['مقادیر X و Y را درست وارد کنید.', 'Enter X and Y correctly.'], ['تبدیل UTM ناموفق بود.', 'UTM conversion failed.'], ['مختصات خارج از محدوده است.', 'Coordinates are out of range.'], ['نقطه افزوده شد.', 'Point added.'],
  /* دوربین */
  ['📷 دوربین: عکس / فیلم در موقعیت فعلی', '📷 Camera: photo / video at current position'], ['عکس و فیلم میدانی', 'Field photo and video'],
  ['عکس یا فیلم با موقعیت لحظه‌ی ثبت، روی نقشه نقطه می‌شود و توضیحات شما همراهش ذخیره می‌شود.', 'A photo or video is added to the map as a point at the capture position, with your notes saved alongside.'],
  ['دوربین میدانی', 'Field camera'], ['📷 عکس', '📷 Photo'], ['⏺ شروع فیلم', '⏺ Start video'], ['⏹ پایان فیلم', '⏹ Stop video'], ['در حال باز کردن دوربین…', 'Opening camera…'], ['آماده', 'Ready'],
  ['ثبت عکس', 'Save photo'], ['ثبت فیلم', 'Save video'], ['دور انداختن', 'Discard'], ['ثبت شد و روی نقشه علامت خورد.', 'Saved and marked on the map.'],
  ['🖼 نمایش عکس / فیلم', '🖼 View photo / video'], ['عکس', 'Photo'], ['فیلم', 'Video'], ['ارسال / ذخیره', 'Share / Save'], ['ارسال / ذخیره‌ی فایل', 'Share / Save file'],
  /* هواشناسی */
  ['لایه‌ی هواشناسی (با لمس نقشه، وضعیت و پیش‌بینی)', 'Weather layer (tap the map for conditions and forecast)'], ['وضعیت هواشناسی', 'Weather'], ['در حال دریافت هواشناسی…', 'Fetching weather…'],
  ['دما — 24 ساعت آینده (°C)', 'Temperature — next 24 hours (°C)'], ['احتمال بارش (٪)', 'Precipitation probability (%)'], ['سرعت باد (km/h)', 'Wind speed (km/h)'], ['پیش‌بینی 7 روز (حداقل / حداکثر)', '7-day forecast (min / max)'],
  ['دمای حس‌شده', 'Feels like'], ['رطوبت', 'Humidity'], ['ابرناکی', 'Cloudiness'], ['فشار', 'Pressure'], ['بارش فعلی', 'Current precipitation'], ['باد', 'Wind'], ['ساعت‌های آینده', 'Coming hours'], ['پیش‌بینی 7 روز', '7-day forecast'],
  ['صاف', 'Clear'], ['عمدتاً صاف', 'Mostly clear'], ['کمی ابری', 'Partly cloudy'], ['ابری', 'Cloudy'], ['مه', 'Fog'], ['مه یخ‌زده', 'Freezing fog'], ['نم‌نم باران', 'Drizzle'], ['نم‌نم شدید', 'Heavy drizzle'],
  ['باران ضعیف', 'Light rain'], ['باران', 'Rain'], ['باران شدید', 'Heavy rain'], ['برف ضعیف', 'Light snow'], ['برف', 'Snow'], ['برف سنگین', 'Heavy snow'], ['رگبار ضعیف', 'Light showers'], ['رگبار', 'Showers'],
  ['رگبار شدید', 'Heavy showers'], ['رعد و برق', 'Thunderstorm'], ['رعد و تگرگ', 'Thunder with hail'], ['رعد و تگرگ شدید', 'Severe thunder with hail'],
  /* کاربری‌های اطراف */
  ['پلاک / کد نوسازی ملک', 'Property plaque / renewal code'], ['در حال یافتن نزدیک‌ترین کاربری…', 'Finding the nearest place…'], ['نزدیک‌ترین کاربری به این نقطه:', 'Nearest place to this point:'], ['همین‌جا', 'right here'],
  ['گل‌فروشی', 'Florist'], ['میوه‌فروشی', 'Greengrocer'], ['نانوایی', 'Bakery'], ['سوپرمارکت', 'Supermarket'], ['خواروبار', 'Convenience store'], ['قصابی', 'Butcher'], ['پوشاک', 'Clothing'], ['آرایشگاه', 'Hairdresser'],
  ['داروخانه', 'Pharmacy'], ['رستوران', 'Restaurant'], ['کافه', 'Cafe'], ['فست‌فود', 'Fast food'], ['بانک', 'Bank'], ['خودپرداز', 'ATM'], ['پمپ‌بنزین', 'Fuel station'], ['بیمارستان', 'Hospital'], ['درمانگاه', 'Clinic'],
  ['مدرسه', 'School'], ['مسجد/عبادتگاه', 'Place of worship'], ['پارکینگ', 'Parking'], ['پارک', 'Park'], ['باغ', 'Garden'], ['زمین بازی', 'Playground'], ['هتل', 'Hotel'],
  /* صدا */
  ['صدای راهنما روشن شد', 'Voice guidance is on'], ['گوینده فارسی شد', 'Voice is now Persian']
];
const D = new Map(RAW.concat(root.FM_I18N_EXTRA || []).map(([a, b]) => [N(a), b]));

/* قواعد (روی متن بدون نیم‌فاصله و با ارقام لاتین؛ ترتیب مهم است) */
const RULES = [
  [/^UTM زون (\d+)([NS])$/, 'UTM zone $1$2'],
  [/^کد نوسازی (.+)$/, 'Parcel code $1'],
  [/^پارسل مشهد · مساحت (.+)$/, 'Mashhad parcel · Area $1'],
  [/^نمایش بیشتر \((\d+) مورد دیگر\)$/, 'Show more ($1 more)'],
  [/^(\d+) لایه با (\d+) عارضه افزوده شد\./, '$1 layers with $2 features added.'],
  [/پاک کردن (\d+) نتیجه/, 'Clear $1 results'],
  [/^در حال یافتن «(.+)» در اطراف…$/, 'Finding “$1” nearby…'],
  [/^دریافت هواشناسی ممکن نشد: (.*)$/, 'Could not get weather: $1'],
  [/^دریافت کاربری‌ها ممکن نشد/, 'Could not get nearby places'],
  [/^• (.+?): در حال جستجو…$/, '• $1: searching…'],
  [/^• (.+?): موردی نزدیک نبود$/, '• $1: nothing nearby'],
  [/^• (.+?): خطا \((.*)\)$/, '• $1: error ($2)'],
  [/زمان پاسخ تمام شد/, 'timed out'],
  [/^🔴 در حال ضبط (.+)$/, '🔴 Recording $1'],
  [/\(GPS در دسترس نبود؛ مرکز نقشه\)/, '(GPS unavailable; map center)'],
  [/^رطوبت (.+)٪$/, 'Humidity $1%'], [/^باد (.+)$/, 'Wind $1'], [/^فشار (.+)$/, 'Pressure $1'], [/^ابر (.+)٪$/, 'Cloud $1%'],
  [/(\d[\d.,]*) کیلومتر/g, '$1 km'], [/(\d[\d.,]*) متر مربع/g, '$1 m²'], [/(\d[\d.,]*) متر(?= |$|\)|·|،)/g, '$1 m'], [/(\d[\d.,]*) هکتار/g, '$1 ha'],
  [/(\d+) ساعت و (\d+) دقیقه/, '$1 h $2 min'], [/(\d+) دقیقه/g, '$1 min'],
  [/(\d+) عارضه/g, '$1 features'], [/(\d+) لایه/g, '$1 layers'], [/· ترسیمها$/, '· drawings']
];
RULES.unshift(...(root.FM_I18N_RULES || []));
function translate(s) {
  if (!/[\u0600-\u06FF]/.test(s)) return s;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s); if (!m[2]) return s;
  const n = N(m[2]), hit = D.get(n);
  if (hit != null) return m[1] + hit + m[3];
  let c = n; for (const [re, rep] of RULES) c = c.replace(re, rep);
  if (c !== n) return m[1] + c + m[3];
  if (!LETTERS.test(m[2])) return m[1] + toLatin(m[2]) + m[3];
  SEEN.add(m[2].replace(/\s+/g, ' ')); return s;   // متن کاربر یا ترجمه‌نشده: دست‌نخورده

}

const SKIP = 'script,style,textarea,[data-no-i18n]', ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
function doText(n) { const p = n.parentElement; if (!p || p.closest(SKIP)) return; const v = n.nodeValue, o = translate(v); if (o !== v) n.nodeValue = o; }
function doAttrs(e) {
  if (e.closest('[data-no-i18n]')) return;
  ATTRS.forEach((a) => { const v = e.getAttribute(a); if (v) { const o = translate(v); if (o !== v) e.setAttribute(a, o); } });
}
function walk(node) {
  if (node.nodeType === 3) { doText(node); return; }
  if (node.nodeType !== 1 || node.closest(SKIP)) return;
  doAttrs(node);
  const tw = document.createTreeWalker(node, 5);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
}
function missing() {
  const out = new Set(), tw = document.createTreeWalker(document.body, 4);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) { const p = n.parentElement; if (!p || p.closest(SKIP)) continue; if (LETTERS.test(n.nodeValue)) { const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (t) out.add(t); } }
  document.querySelectorAll('[placeholder],[aria-label],[title]').forEach((e) => { if (e.closest('[data-no-i18n]')) return; ATTRS.forEach((a) => { const v = e.getAttribute(a); if (v && LETTERS.test(v)) out.add(v.trim()); }); });
  SEEN.forEach((t) => out.add(t)); return [...out];
}

/* انتخاب زبان داخل پنجره‌ی «تنظیمات» */
function inject(ov) {
  const h = ov.querySelector('.modal h2'), body = ov.querySelector('.modal-body');
  if (!h || !body || ov.querySelector('#fm-lang') || !/^(تنظیمات|Settings)/.test(h.textContent.trim())) return;
  const mk = (t, a, x) => { const e = document.createElement(t); Object.assign(e, a || {}); (x || []).forEach((c) => e.appendChild(c)); return e; };
  const sel = mk('select', { id: 'fm-lang', className: 'field' }, [mk('option', { value: 'fa', textContent: 'فارسی' }), mk('option', { value: 'en', textContent: 'English' })]);
  sel.value = lang;
  sel.addEventListener('change', () => { store.set('lang', sel.value); store.set('voiceLang', sel.value); location.reload(); });
  const row = mk('div', { className: 'frow col' }, [mk('label', { textContent: 'زبان برنامه / App language' }), sel]);
  row.setAttribute('data-no-i18n', '1');
  if (lang === 'en') {
    const b = mk('button', { type: 'button', textContent: 'Copy untranslated texts' });
    b.addEventListener('click', async () => {
      const list = missing(), ta = mk('textarea', { className: 'field', rows: 10, readOnly: true, value: JSON.stringify(list, null, 1) });
      ta.setAttribute('dir', 'ltr');
      try { await navigator.clipboard.writeText(ta.value); } catch (e) { /* ignore */ }
      if (FM.dialog) FM.dialog({ title: 'Untranslated texts (' + list.length + ')', body: ta, focus: false, buttons: [{ label: 'Close', primary: true, value: true }] });
    });
    row.appendChild(b);
  }
  body.insertBefore(row, body.firstChild);
}
new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1 && n.classList.contains('overlay')) inject(n); }))).observe(document.body, { childList: true });

if (lang === 'en') {
  document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr';
  const st = document.createElement('style'); st.textContent = '.leaflet-popup-content,.pop{direction:ltr!important}'; document.head.appendChild(st);
  document.title = translate(document.title);
  walk(document.body);
  new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === 'childList') m.addedNodes.forEach(walk);
      else if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
FM.lang = () => lang;
FM.locale = () => (lang === 'en' ? 'en-US' : 'fa-IR');
FM.i18n = { translate, missing, lang };
})(window);
