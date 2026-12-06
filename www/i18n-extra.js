(function (root) {
'use strict';
root.FM_I18N_EXTRA = [
  /* index.html: دکمه‌ها و برچسب‌های ثابت */
  ['بزرگ‌نمایی', 'Zoom in'], ['کوچک‌نمایی', 'Zoom out'], ['اطلاعات نقطه‌ی مرکز نقشه', 'Info for the map center point'], ['ترافیک گوگل', 'Google traffic'], ['موقعیت من', 'My location'],
  ['صدا', 'Voice'], ['پایان', 'End'], ['نقشه', 'Map'], ['نقشه‌ی زمینه', 'Base map'], ['لایه‌های رویه', 'Overlay layers'], ['لایه‌های برداری', 'Vector layers'],
  ['＋ افزودن لایه‌ی دیگر از سرور شهرداری مشهد', '＋ Add another layer from the Mashhad municipality server'],
  ['تشخیص خودکار مرز اداری', 'Automatic administrative boundary detection'],
  ['استان، شهرستان، ناحیه‌ی شهرداری و ناحیه‌ی ثبتی هر نقطه روی خود گوشی تشخیص داده و در توضیحات نقطه نوشته می‌شود.', 'The province, county, municipal district and registration zone of each point are detected on the phone and written into the point description.'],
  ['فایل مرز را اضافه کنید…', 'Add boundary file…'], ['به‌روزرسانی از سرور شهرداری', 'Update from municipality server'], ['گزینه‌ها', 'Options'],
  ['انتخاب پارسل مشهد با لمس نقشه (روی نقشه‌ی شهرداری مشهد خودکار فعال است)', 'Select Mashhad parcel by tapping the map (automatic on the Mashhad municipality map)'],
  ['نمایش علامت مرکز نقشه', 'Show map center crosshair'],
  ['لایه‌ی هواشناسی (با لمس نقشه، وضعیت و پیش‌بینی ۷ روزه)', 'Weather layer (tap the map for conditions and 7-day forecast)'],
  ['پاک کردن کش نقشه‌ی ذخیره‌شده روی گوشی', 'Clear the map cache stored on the phone'],
  ['پروژه و لایه‌ها', 'Project and layers'], ['ثبت و ترسیم', 'Record and draw'], ['نقطه', 'Point'], ['خط', 'Line'], ['چندضلعی', 'Polygon'],
  ['نوع ترسیم را انتخاب کنید.', 'Choose a drawing type.'], ['ثبت در مرکز نقشه', 'Record at map center'], ['از موقعیت GPS من', 'From my GPS position'],
  ['ذخیره در پروژه', 'Save to project'], ['برگردان', 'Undo'], ['ثبت سریع نقطه (نام خودکار P1، P2، …)', 'Quick point recording (auto names P1, P2, …)'],
  ['نماد پیش‌فرض نقطه‌ها', 'Default point symbol'], ['میان‌بر:', 'Shortcut:'],
  ['روی هر جای نقشه انگشت را یک ثانیه نگه دارید تا همان‌جا نقطه ثبت شود؛ استان، شهرستان و ناحیه‌ها خودکار در توضیحات نوشته می‌شوند.', 'Press and hold anywhere on the map for one second to record a point there; the province, county and districts are written into the description automatically.'],
  ['● شروع ضبط مسیر حرکت', '● Start recording track'],
  ['مسیریابی', 'Routing'], ['موقعیت من (GPS)', 'My location (GPS)'], ['مرکز نقشه', 'Map center'], ['انتخاب نشده', 'Not selected'],
  ['جابه‌جایی مبدا و مقصد', 'Swap origin and destination'],
  ['روی هر نقطه‌ی ثبت‌شده بزنید و «مبدا» یا «مقصد» را انتخاب کنید.', 'Tap any recorded point and choose “Origin” or “Destination”.'],
  ['شروع هدایت', 'Start navigation'], ['باز کردن در Google Maps', 'Open in Google Maps'], ['ترافیک روی نقشه', 'Traffic on map'],
  ['ذخیره‌ی جاده‌های این محدوده برای مسیریابی آفلاین', 'Save roads in this area for offline routing'],
  /* app.js */
  ['کش پاک شد.', 'Cache cleared.'], ['پاک کردن کش', 'Clear cache'], ['انتخاب پارسل مشهد فعال — روی نقشه بزنید', 'Mashhad parcel selection is on — tap the map'],
  ['شمال', 'North'], ['شمال‌شرق', 'Northeast'], ['شرق', 'East'], ['جنوب‌شرق', 'Southeast'], ['جنوب', 'South'], ['جنوب‌غرب', 'Southwest'], ['غرب', 'West'], ['شمال‌غرب', 'Northwest'],
  /* project.js */
  ['پروژه‌ی پشتیبان', 'Backup project'], ['برچسب‌ها روشن شد.', 'Labels turned on.'], ['برچسب‌ها خاموش شد.', 'Labels turned off.'],
  ['ذخیره‌ی پروژه روی گوشی ممکن نشد؛ از «خروجی» پشتیبان بگیرید.', 'Could not save the project on the phone; make a backup via “Export”.'],
  ['نقطه‌ی جدیدی برای تکمیل نبود یا هنوز داده‌ی مرزی نصب نشده است.', 'No new points to complete, or boundary data is not installed yet.'],
  ['ستون‌های X و Y را انتخاب کنید.', 'Select the X and Y columns.'],
  [' ستون‌های «X» و «Y» جابه‌جا هستند (اول عرض/شمالی، بعد طول/شرقی)', ' The “X” and “Y” columns are swapped (latitude/northing first, then longitude/easting)'],
  /* media.js، places.js */
  ['ذخیره و عکس بعدی', 'Save and take next'], ['قبلی', 'Previous'], ['بعدی', 'Next'], ['📷 افزودن عکس / فیلم', '📷 Add photo / video'], ['📁 از گالری', '📁 From gallery'],
  ['فایل پیدا نشد', 'File not found'], ['این مورد از نقطه حذف شود؟', 'Remove this item from the point?'], ['این مورد حذف شود؟', 'Delete this item?'],
  ['عکس / فیلم به نقطه افزوده شد.', 'Photo / video added to the point.'], ['فایل رسانه روی این گوشی پیدا نشد.', 'Media file not found on this phone.'],
  ['این فایل قابل نمایش نیست (ممکن است ذخیره‌ی خراب باشد).', 'This file cannot be displayed (it may be corrupted).'],
  ['میکروفن در دسترس نیست؛ فیلم بدون صدا ضبط می‌شود.', 'Microphone unavailable; video will be recorded without sound.'],
  ['دوربین', 'Camera'], ['دوربین داخلی در این گوشی در دسترس نیست. با دوربین سیستم ثبت شود؟', 'The built-in camera is not available on this phone. Use the system camera?'],
  ['موردی در 30 کیلومتری نقشه پیدا نشد.', 'Nothing found within 30 km of the map.']
];
root.FM_I18N_RULES = [
  [/^(\d+) تایل\/لایهی ذخیرهشده پاک شود؟ بدون اینترنت دیگر این بخشها نمایش داده نمیشوند\.$/, 'Delete $1 stored tiles/layers? Without internet these will no longer be displayed.'],
  [/^پروژهی «(.*)» بهعنوان پروژهی جدید افزوده شود؟$/, 'Add project “$1” as a new project?'],
  [/^«(.*)» با همهی لایههایش حذف شود؟$/, 'Delete “$1” with all its layers?'],
  [/^لایهی «(.*)» با (\d+) عارضه حذف شود؟$/, 'Delete layer “$1” with $2 features?'],
  [/\((\d+) نقطه خارج از مرزهای شناختهشده\)/, '($1 points outside known boundaries)'],
  [/^اطلاعات اداری (\d+) نقطه نوشته شد\.(.*)$/, 'Administrative info written for $1 points.$2'],
  [/^خطا در خواندن فایل: (.*)$/, 'Error reading file: $1'],
  [/^خطا در ساخت خروجی: (.*)$/, 'Error building export: $1'],
  [/^مختصات «(.*)» درجه \(جغرافیایی\) نیست\. سیستم مختصات فایل را مشخص کنید\. \(مشهد: UTM زون 40 شمالی\)$/, 'Coordinates of “$1” are not in degrees (geographic). Specify the file coordinate system. (Mashhad: UTM zone 40 North)'],
  [/^(\d+) ردیف داده در «(.*)»$/, '$1 data rows in “$2”'],
  [/^عکس (\d+) \/ (\d+)$/, 'Photo $1 / $2'],
  [/^فیلم (\d+) \/ (\d+)$/, 'Video $1 / $2'],
  [/^🖼 نمایش عکس \/ فیلم \((\d+)\)$/, '🖼 View photos / videos ($1)'],
  [/^📍 به نقطهی «(.*)» اضافه میشود$/, '📍 Will be added to point “$1”'],
  [/^جستجو ممکن نشد: (.*)$/, 'Search failed: $1'],
  [/^ذخیرهی فایل روی گوشی ممکن نشد: (.*)$/, 'Could not save the file on the phone: $1'],
  [/^خواندن فایل ممکن نشد: (.*)$/, 'Could not read the file: $1'],
  [/^اجازهی دوربین داده نشد یا دوربین در دسترس نیست: (.*)$/, 'Camera permission denied or camera unavailable: $1']
];
})(window);
