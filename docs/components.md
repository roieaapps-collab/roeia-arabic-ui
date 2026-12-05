# مرجع المكونات — Components

كل المكونات متاحة بثلاث طرق: ترميز HTML مع تهيئة تلقائية (سمات `data-rk-*`)، أو تهيئة يدوية بدوال `RoeiaUI.init*`، أو مكونات React. دوال التهيئة تُطلق أيضاً أحداثاً مخصصة تحمل البادئة `rk:`.

لتحميل المكتبة:

```html
<link rel="stylesheet" href="css/roeia-ui.css">
<script type="module" src="js/roeia-ui.js"></script>
```

---

## Buttons — الأزرار

كلاسات: `.rk-btn` مع المعدّلات `--primary` (افتراضي)، `--accent`، `--secondary`، `--ghost`، `--danger`، والأحجام `--sm`، `--lg`، و`--block` لعرض كامل، و`--icon` لزر أيقونة مربع.

```html
<button class="rk-btn rk-btn--accent">إرسال</button>
<button class="rk-btn" disabled aria-busy="true">
  <span class="rk-spinner" aria-hidden="true"></span> جارٍ الإرسال…
</button>
```

React: `<Button variant="primary|accent|secondary|ghost|danger" size="sm|lg" loading block icon disabled>`

## Fields & Inputs — الحقول

`.rk-field` حاوية تجمع التسمية والحقل والتلميح والخطأ. التلميح `.rk-hint` والخطأ `.rk-error`، ويُربطان بالحقل عبر `aria-describedby`. حالة الخطأ البصرية تأتي من `aria-invalid="true"` على الحقل.

```html
<div class="rk-field">
  <label for="email">البريد الإلكتروني</label>
  <input class="rk-input rk-input--ltr" id="email" type="email"
         aria-describedby="emailHint emailError" aria-invalid="true">
  <p class="rk-hint" id="emailHint">سنرسل التأكيد إلى هذا البريد</p>
  <p class="rk-error" id="emailError">أدخل بريداً صحيحاً</p>
</div>
```

- `.rk-input--ltr`: اتجاه LTR مع عزل ثنائي الاتجاه — للبريد والأرقام والروابط.
- القوائم: لفّ `.rk-select` داخل `.rk-select-wrap` لإظهار سهم مخصص.
- React: `<Field label hint error required>` يربط السمات تلقائياً، ومعه `<Input>` و`<Textarea>`.

## PhoneInput — إدخال الهاتف

```html
<div class="rk-phone-input" data-rk-phone>
  <span class="rk-select-wrap"><select class="rk-select" aria-label="الدولة"></select></span>
  <input class="rk-input" type="tel" placeholder="5X XXX XXXX">
</div>
```

القائمة الفارغة تُملأ تلقائياً بالدول العشر: السعودية (+966)، مصر (+20)، الإمارات (+971)، الكويت (+965)، قطر (+974)، البحرين (+973)، عُمان (+968)، الأردن (+962)، المغرب (+212)، الجزائر (+213).

`RoeiaUI.initPhoneInput(wrapper, { country = "SA", onChange })` — ينسّق الرقم أثناء الكتابة (السعودي `5X XXX XXXX`، المصري `01X XXXX XXXX`)، ويضع `data-valid` و`data-e164` على الحقل. رد النداء والحدث `rk:phonechange` يحملان `{ valid, e164, national, formatted, country }`.

أدوات مستقلة: `validatePhone(input, code)`، `formatPhone`، `nationalNumber`، `COUNTRIES`.

React: `<PhoneInput country value onChange onCountryChange label error>` — `onChange` يستقبل نفس كائن النتيجة.

## CurrencyInput — إدخال العملات

```html
<div class="rk-currency-input">
  <input class="rk-input" type="text" inputmode="decimal" data-rk-currency="SAR" data-digits="arab">
  <span class="rk-currency-suffix">ر.س</span>
</div>
```

`RoeiaUI.initCurrencyInput(input, { currency = "SAR", digits = "arab", onChange })` — ينسّق عند فقدان التركيز ويقرأ القيمة أثناء الكتابة. `digits`: `"arab"` لأرقام مشرقية (١٢٣) أو `"latn"` لغربية (123). رد النداء `{ value, formatted, currency }` والحدث `rk:currencychange`. الدالة تعيد `{ getValue, setValue }`.

العملات المدعومة (`CURRENCIES`): SAR ر.س، EGP ج.م، AED د.إ، KWD د.ك (٣ منازل)، QAR ر.ق، BHD د.ب، OMR ر.ع، JOD د.أ، USD $.

أدوات: `formatCurrency(amount, code, { digits })`، `formatCurrencyInput(value, { digits, decimals })`، `parseCurrency(input)` (يقبل الأرقام المشرقية وفواصل ٬ و٫).

React: `<CurrencyInput currency digits value onChange label error>`.

## DatePicker — منتقي التاريخ

```html
<div data-rk-datepicker></div>
```

`RoeiaUI.initDatePicker(el, { value, calendar = "gregory", onChange })` — يبني لوحة التقويم داخل العنصر: مبدّل هجري/ميلادي، تنقل شهور، شبكة ٤٢ يوماً يظهر تحت كل يوم رقمه بالتقويم الآخر. `calendar`: `"gregory"` أو `"hijri"`. رد النداء والحدث `rk:datechange` يحملان `{ iso, hijri, hijriLabel, calendar }`. يعيد `{ getValue, setValue(iso), setCalendar }`.

لوحة المفاتيح: الأسهم تنقل اليوم (يمين/يسار ينعكسان في RTL)، PageUp/PageDown للشهور، Enter أو مسافة للاختيار.

التقويم الهجري جدولي (دورة ٣٠ سنة) مثبت على 2024-03-11 = ١ رمضان ١٤٤٥؛ قد يختلف عن أم القرى بيوم أو يومين. أدوات: `toHijri(date)` يعيد `{ year, month, day, monthName, label }`، `fromHijri(y, m, d)`، `formatDate(date, { calendar: "hijri" })` يستخدم أم القرى عبر Intl، `buildCalendarGrid({ year, month, calendar })`.

React: `<DatePicker value calendar onChange>` — `onChange` يستقبل `{ iso, hijri, hijriLabel, calendar }`.

## DataTable — جدول البيانات

```html
<div data-rk-table>
  <div class="rk-table-toolbar">
    <div class="rk-search">
      <input class="rk-input" type="search" placeholder="ابحث…" data-rk-table-search>
    </div>
  </div>
  <div class="rk-table-wrap">
    <table class="rk-table">
      <thead><tr>
        <th data-sort="name">المنتج</th>
        <th data-sort="price">السعر</th>
      </tr></thead>
      <tbody>
        <tr><td>قهوة عربية فاخرة</td><td>٨٥</td></tr>
      </tbody>
    </table>
  </div>
  <nav class="rk-pagination" data-rk-table-pagination></nav>
</div>
```

`RoeiaUI.initDataTable(wrapper, { pageSize = 10, digits = "arab" })` — يعزز جدولاً ثابتاً: الضغط على `th[data-sort]` يفرز (مع `aria-sort` ومؤشر ↑/↓)، البحث يطابق بعد التطبيع العربي في كل الخلايا، والترقيم يظهر في `[data-rk-table-pagination]`. الحدث `rk:tablechange` يحمل `{ page, pages, total }`. يعيد `{ refresh, setQuery }`.

رأس الجدول لاصق (sticky) والصفوف متناوبة الألوان. كلاس `.rk-num` للأرقام الجدولية.

أدوات نقية: `sortRows(rows, key, { dir })`، `filterRows(rows, query, keys)`، `paginateRows(rows, page, pageSize)`.

React: `<DataTable columns rows pageSize searchable selectable digits emptyTitle onSelectionChange>` — `columns`: مصفوفة `{ key, label }`.

## Tabs — التبويبات

```html
<div class="rk-tabs">
  <div role="tablist" aria-label="أقسام المنتج">
    <button role="tab" aria-selected="true" aria-controls="p1">نظرة عامة</button>
    <button role="tab" aria-selected="false" aria-controls="p2" tabindex="-1">المواصفات</button>
  </div>
  <div role="tabpanel" id="p1">…</div>
  <div role="tabpanel" id="p2" hidden>…</div>
</div>
```

`RoeiaUI.initTabs(root?)` — يهيئ كل `.rk-tabs` تلقائياً: `roving tabindex`، أسهم يمين/يسار تنعكس في RTL، Home/End. الحدث `rk:tabchange` يحمل `{ index, tab }`.

React: `<Tabs tabs={[{ id, label, content }]} active onChange label>`.

## Modal — النافذة المنبثقة

```html
<button class="rk-btn" data-rk-modal-open="confirmModal">حذف</button>

<div class="rk-modal-backdrop" id="confirmModal">
  <div class="rk-modal" role="dialog" aria-modal="true" aria-labelledby="t">
    <div class="rk-modal__header">
      <span class="rk-modal__title" id="t">تأكيد الحذف</span>
      <button class="rk-modal__close" data-rk-modal-close aria-label="إغلاق">×</button>
    </div>
    <p>سيتم حذف المنتج نهائياً.</p>
    <div class="rk-modal__footer">
      <button class="rk-btn rk-btn--ghost" data-rk-modal-close>إلغاء</button>
      <button class="rk-btn rk-btn--danger" data-rk-modal-close>حذف</button>
    </div>
  </div>
</div>
```

التهيئة تلقائية: `data-rk-modal-open="id"` يفتح، و`data-rk-modal-close` يغلق. برمجياً: `RoeiaUI.openModal(backdrop, { onClose })` يعيد دالة إغلاق. التركيز يُحبس داخل النافذة (Tab/Shift+Tab)، Escape يغلق، والنقر على الخلفية يغلق، والتركيز يعود للعنصر الفاتح.

React: `<Modal open onClose title footer>`.

## Toast — التنبيهات العابرة

```js
RoeiaUI.toast("تم الحفظ بنجاح", { type: "success" }); // success | error | info
RoeiaUI.toast("حدث خطأ", { type: "error", duration: 6000 });
```

تُنشأ حاوية `.rk-toast-stack` تلقائياً بمنطقة حية مهذبة؛ الخطأ يستخدم `role="alert"`. تعيد دالة إخفاء فوري.

React: لفّ التطبيق بـ `<ToastProvider>` ثم `const toast = useToast(); toast.success("…")`.

## Pagination — ترقيم الصفحات

```js
RoeiaUI.renderPagination(nav, { page: 4, pages: 12, digits: "arab", onPage: (p) => load(p) });
```

أزرار سابق/التالي باتجاهات صحيحة في RTL، نافذة أرقام مع «…» (`paginationWindow(page, total, { siblings, boundaries })`)، والصفحة الحالية بـ `aria-current="page"`.

React: `<Pagination page pages digits onPage>`.

## Stepper — خطوات التقدم

```html
<ol class="rk-stepper" data-rk-stepper data-current="2">
  <li><span class="rk-step-dot">١</span><span class="rk-step-label">السلة</span></li>
  <li><span class="rk-step-dot">٢</span><span class="rk-step-label">الدفع</span></li>
</ol>
```

`RoeiaUI.initStepper(el, { current = 1, onChange })` يدير حالات `data-state` (done/current/todo) ويعيد `{ next, prev, goTo, getStep }`. الحدث `rk:stepchange`.

React: `<Stepper steps={["السلة", "الدفع"]} current={1}>`.

## Rating — التقييم

```html
<div data-rk-rating data-value="4"></div>
```

`RoeiaUI.initRating(el, { value = 0, max = 5, readonly = false, onChange })` — خمسة أزرار نجوم بدور `radio`، تمتلئ من جهة البداية (اليمين في RTL)، والأسهم تغيّر القيمة مع انعكاس RTL. الحدث `rk:ratingchange` يحمل `{ value }`.

React: `<Rating value defaultValue max readonly onChange>`.

## SearchInput — البحث

```html
<div class="rk-search" data-rk-search>
  <span class="rk-search__icon" aria-hidden="true">⌕</span>
  <input class="rk-input" type="search" placeholder="ابحث…">
  <button class="rk-search__clear" aria-label="مسح البحث">×</button>
</div>
```

`RoeiaUI.initSearch(wrapper, { onSearch, wait = 250 })` — بحث مؤجل (debounce)، وزر المسح يفرّغ ويعيد التركيز. `onSearch(normalized, raw)` والحدث `rk:search` يحملان `{ raw, normalized }`.

التطبيع (`normalizeArabic`): حذف التشكيل والتطويل، ة←ه، ى←ي، إ/أ/آ←ا، ؤ←و، ئ←ي. و`arabicIncludes(haystack, needle)` للمطابقة المباشرة.

React: `<SearchInput onSearch wait placeholder label value>`.

## Toggle / Checkbox / Radio

عناصر أصلية معاد تنسيقها بالكامل — بلا JavaScript:

```html
<label class="rk-toggle"><input type="checkbox" checked><span>إشعارات الطلبات</span></label>
<label class="rk-checkbox"><input type="checkbox"><span>تغليف هدايا</span></label>
<label class="rk-radio"><input type="radio" name="pay" checked><span>بطاقة</span></label>
```

مقبض المفتاح ينعكس اتجاهه تلقائياً بين RTL وLTR. React: `<Toggle>`, `<Checkbox>`, `<Radio>` بخصائص `label, checked, onChange, disabled`.

## Badges / Chips / Alerts

```html
<span class="rk-badge rk-badge--success">تم التوصيل</span>
<span class="rk-badge rk-badge--warning">قيد المعالجة</span>
<span class="rk-badge rk-badge--danger">ملغي</span>
<span class="rk-badge rk-badge--info">جديد</span>
<span class="rk-badge rk-badge--neutral">مسودة</span>

<span class="rk-chip">قهوة <button aria-label="إزالة مرشح قهوة">×</button></span>

<div class="rk-alert rk-alert--danger" role="alert">
  <div><span class="rk-alert__title">فشل الدفع.</span> تحقق من بيانات البطاقة.</div>
</div>
```

استخدم `role="alert"` للرسائل العاجلة و`role="status"` لغيرها.

## Skeleton / EmptyState / Progress

```html
<div class="rk-skeleton" style="height:20px;width:60%"></div>
<div class="rk-skeleton rk-skeleton--text"></div>
<div class="rk-skeleton rk-skeleton--circle"></div>

<div class="rk-empty">
  <p class="rk-empty__title">لا توجد طلبات بعد</p>
  <p class="rk-empty__text">ستظهر طلباتك هنا.</p>
</div>

<div class="rk-progress" role="progressbar" aria-valuenow="65" aria-valuemin="0" aria-valuemax="100">
  <div class="rk-progress__bar" style="width:65%"></div>
</div>
```

معدّلا الشريط: `.rk-progress--accent` و`--success`. هياكل التحميل تنبض وتتوقف مع تقليل الحركة.

## Avatar / Breadcrumb / Card

```html
<span class="rk-avatar" role="img" aria-label="محمد أحمد">م</span>
<span class="rk-avatar rk-avatar--lg rk-avatar--accent">س</span>
<span class="rk-avatar"><img src="photo.jpg" alt="محمد أحمد"></span>

<nav class="rk-breadcrumb" aria-label="مسار التنقل">
  <a href="/">الرئيسية</a>
  <span class="rk-sep" aria-hidden="true">‹</span>
  <span aria-current="page">قهوة عربية</span>
</nav>

<div class="rk-card">
  <div class="rk-card__title">عنوان البطاقة</div>
  <div class="rk-card__body">نص البطاقة…</div>
  <div class="rk-card__footer"><button class="rk-btn rk-btn--sm">إجراء</button></div>
</div>
```

`arabicInitial(name)` يعيد الحرف الأول من الاسم للصور الرمزية.

## أدوات التنسيق

```js
RoeiaUI.formatNumber(1234567.89);                    // "١٬٢٣٤٬٥٦٧٫٨٩"
RoeiaUI.formatNumber(1234.5, { digits: "latn" });    // "1,234.5"
RoeiaUI.formatCurrency(450, "SAR");                  // "٤٥٠٫٠٠ ر.س"
RoeiaUI.relativeTimeAr(Date.now() - 3 * 3600e3);     // "منذ ٣ ساعات"
RoeiaUI.relativeTimeAr(Date.now() + 2 * 86400e3);    // "بعد يومين"
RoeiaUI.arabicPlural(11, { few: "{n} منتجات", many: "{n} منتجاً", one: "منتج واحد", two: "منتجان", other: "{n} منتج" });
RoeiaUI.formatDate(new Date(), { calendar: "hijri" }); // أم القرى
RoeiaUI.toHijri("2026-12-05").label;                 // جدولي
```

فئات الجمع (`pluralCategory`): `zero` (٠)، `one` (١)، `two` (٢)، `few` (٣–١٠)، `many` (١١–٩٩)، `other` (١٠٠+).
