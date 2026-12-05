// Roeia Arabic UI Kit v1.0.0 — vanilla JS (ESM). Zero dependencies.
// Pure logic below is shared with react/lib; behaviors attach window.RoeiaUI in browsers.
// Roeia Arabic UI Kit — Arabic text helpers (pure, zero-dependency, ESM).

const DIACRITICS = /[\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g;
const TATWEEL = /\u0640/g;

/**
 * Normalize Arabic text for search/sort matching:
 * strips diacritics and tatweel, folds ة→ه, ى→ي, إأآٱ→ا, ؤ→و, ئ→ي,
 * lowercases Latin, collapses whitespace.
 */
export function normalizeArabic(input) {
  if (input == null) return '';
  return String(input)
    .replace(DIACRITICS, '')
    .replace(TATWEEL, '')
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** True when `haystack` contains `needle` after Arabic normalization. */
export function arabicIncludes(haystack, needle) {
  const n = normalizeArabic(needle);
  if (!n) return true;
  return normalizeArabic(haystack).includes(n);
}

const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';
const EASTERN_ARABIC = '۰۱۲۳۴۵۶۷۸۹';

/** Convert Latin digits in a string to Arabic-Indic digits (٠١٢٣…). */
export function toArabicDigits(input) {
  return String(input).replace(/[0-9]/g, (d) => ARABIC_INDIC[Number(d)]);
}

/** Convert Arabic-Indic / Eastern Arabic digits to Latin digits. */
export function toLatinDigits(input) {
  return String(input)
    .replace(/[٠-٩]/g, (d) => String(ARABIC_INDIC.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(EASTERN_ARABIC.indexOf(d)));
}

const pluralRules = new Intl.PluralRules('ar');

/** Arabic plural category: 'zero' | 'one' | 'two' | 'few' | 'many' | 'other'. */
export function pluralCategory(n) {
  return pluralRules.select(Number(n));
}

/**
 * Pick the right Arabic plural form.
 * forms: { zero, one, two, few, many, other } — missing keys fall back to other/few.
 */
export function arabicPlural(n, forms) {
  const cat = pluralCategory(n);
  return forms[cat] ?? forms.other ?? forms.few ?? forms.many ?? '';
}

const numberFmtCache = new Map();
function numberFormatter(locale, digits, extra = {}) {
  const key = `${locale}|${digits}|${JSON.stringify(extra)}`;
  if (!numberFmtCache.has(key)) {
    const loc = digits === 'latn' && !locale.includes('-u-')
      ? `${locale}-u-nu-latn`
      : digits === 'arab' && !locale.includes('-u-')
        ? `${locale}-u-nu-arab`
        : locale;
    numberFmtCache.set(key, new Intl.NumberFormat(loc, extra));
  }
  return numberFmtCache.get(key);
}

/** Format a number with Arabic locale digits (default ar-EG, Arabic-Indic). */
export function formatNumber(value, { locale = 'ar-EG', digits = 'arab', ...opts } = {}) {
  return numberFormatter(locale, digits, opts).format(Number(value));
}

const UNIT_FORMS = {
  second: { one: 'ثانية', two: 'ثانيتين', few: 'ثوانٍ', many: 'ثانية', other: 'ثانية' },
  minute: { one: 'دقيقة', two: 'دقيقتين', few: 'دقائق', many: 'دقيقة', other: 'دقيقة' },
  hour: { one: 'ساعة', two: 'ساعتين', few: 'ساعات', many: 'ساعة', other: 'ساعة' },
  day: { one: 'يوم', two: 'يومين', few: 'أيام', many: 'يوماً', other: 'يوم' },
  week: { one: 'أسبوع', two: 'أسبوعين', few: 'أسابيع', many: 'أسبوعاً', other: 'أسبوع' },
  month: { one: 'شهر', two: 'شهرين', few: 'أشهر', many: 'شهراً', other: 'شهر' },
  year: { one: 'سنة', two: 'سنتين', few: 'سنوات', many: 'سنة', other: 'سنة' },
};

function unitPhrase(n, unit, digits) {
  const cat = pluralCategory(n);
  const form = UNIT_FORMS[unit][cat] ?? UNIT_FORMS[unit].other;
  if (cat === 'one' || cat === 'two') return form; // دقيقة / دقيقتين — no numeral
  return `${formatNumber(n, { digits, maximumFractionDigits: 0 })} ${form}`;
}

/**
 * Arabic relative time: "منذ ٣ دقائق", "منذ ساعة", "بعد يومين", "الآن".
 * Accepts a Date, timestamp, or ISO string; `now` defaults to Date.now().
 */
export function relativeTimeAr(input, { now = Date.now(), digits = 'arab' } = {}) {
  const t = input instanceof Date ? input.getTime() : new Date(input).getTime();
  const diffMs = t - now;
  const absSec = Math.floor(Math.abs(diffMs) / 1000);
  if (absSec < 5) return 'الآن';
  const future = diffMs > 0;
  const prefix = future ? 'بعد' : 'منذ';
  let phrase;
  if (absSec < 60) phrase = unitPhrase(absSec, 'second', digits);
  else if (absSec < 3600) phrase = unitPhrase(Math.floor(absSec / 60), 'minute', digits);
  else if (absSec < 86400) phrase = unitPhrase(Math.floor(absSec / 3600), 'hour', digits);
  else if (absSec < 604800) phrase = unitPhrase(Math.floor(absSec / 86400), 'day', digits);
  else if (absSec < 2592000) phrase = unitPhrase(Math.floor(absSec / 604800), 'week', digits);
  else if (absSec < 31536000) phrase = unitPhrase(Math.floor(absSec / 2592000), 'month', digits);
  else phrase = unitPhrase(Math.floor(absSec / 31536000), 'year', digits);
  return `${prefix} ${phrase}`;
}

/** First Arabic (or any) letter of a name, for avatar initials. */
export function arabicInitial(name) {
  const clean = String(name ?? '').trim();
  if (!clean) return '؟';
  const first = [...clean][0];
  return first.toUpperCase();
}

// Roeia Arabic UI Kit — formatting & calendar helpers (pure, zero-dependency, ESM).




// ---------------------------------------------------------------- currency

export const CURRENCIES = {
  SAR: { symbol: 'ر.س', locale: 'ar-SA', decimals: 2 },
  EGP: { symbol: 'ج.م', locale: 'ar-EG', decimals: 2 },
  AED: { symbol: 'د.إ', locale: 'ar-AE', decimals: 2 },
  KWD: { symbol: 'د.ك', locale: 'ar-KW', decimals: 3 },
  QAR: { symbol: 'ر.ق', locale: 'ar-QA', decimals: 2 },
  BHD: { symbol: 'د.ب', locale: 'ar-BH', decimals: 3 },
  OMR: { symbol: 'ر.ع', locale: 'ar-OM', decimals: 3 },
  JOD: { symbol: 'د.أ', locale: 'ar-JO', decimals: 3 },
  USD: { symbol: '$', locale: 'ar-SA', decimals: 2 },
};

/** Format an amount as currency, e.g. formatCurrency(1234.5,'SAR') → "١٬٢٣٤٫٥٠ ر.س". */
export function formatCurrency(amount, currency = 'SAR', { digits = 'arab', locale, decimals } = {}) {
  const meta = CURRENCIES[currency] ?? { symbol: currency, locale: 'ar-EG', decimals: 2 };
  const dec = decimals ?? meta.decimals;
  const num = formatNumber(amount, {
    locale: locale ?? meta.locale,
    digits,
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });
  return `${num} ${meta.symbol}`;
}

/** Group a numeric value for a currency input (no symbol). */
export function formatCurrencyInput(value, { digits = 'arab', decimals = 2 } = {}) {
  if (value == null || value === '' || Number.isNaN(Number(value))) return '';
  return formatNumber(value, {
    digits,
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

/**
 * Parse a user-typed amount back to a Number.
 * Accepts Arabic-Indic digits, ٬ thousands, ٫ decimal, commas, spaces, symbols.
 * Returns NaN for empty/invalid input.
 */
export function parseCurrency(input) {
  if (typeof input === 'number') return input;
  if (input == null) return NaN;
  let s = toLatinDigits(String(input))
    .replace(/٬/g, '') // Arabic thousands separator
    .replace(/٫/g, '.') // Arabic decimal separator
    .replace(/[,\s_]/g, '')
    .replace(/[^0-9.\-]/g, '');
  // keep only first dot
  const firstDot = s.indexOf('.');
  if (firstDot !== -1) s = s.slice(0, firstDot + 1) + s.slice(firstDot + 1).replace(/\./g, '');
  if (s === '' || s === '-' || s === '.') return NaN;
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

// ------------------------------------------------------------------- phone

export const COUNTRIES = [
  { code: 'SA', name: 'السعودية', dial: '966', pattern: /^5\d{8}$/, groups: [2, 3, 4], trunk: '0' },
  { code: 'EG', name: 'مصر', dial: '20', pattern: /^1[0125]\d{8}$/, groups: [3, 4, 4], trunk: '0' },
  { code: 'AE', name: 'الإمارات', dial: '971', pattern: /^5\d{8}$/, groups: [2, 3, 4], trunk: '0' },
  { code: 'KW', name: 'الكويت', dial: '965', pattern: /^[569]\d{7}$/, groups: [4, 4], trunk: '' },
  { code: 'QA', name: 'قطر', dial: '974', pattern: /^[3567]\d{7}$/, groups: [4, 4], trunk: '' },
  { code: 'BH', name: 'البحرين', dial: '973', pattern: /^[367]\d{7}$/, groups: [4, 4], trunk: '' },
  { code: 'OM', name: 'عُمان', dial: '968', pattern: /^[79]\d{7}$/, groups: [4, 4], trunk: '' },
  { code: 'JO', name: 'الأردن', dial: '962', pattern: /^7[789]\d{7}$/, groups: [2, 3, 4], trunk: '0' },
  { code: 'MA', name: 'المغرب', dial: '212', pattern: /^[67]\d{8}$/, groups: [2, 2, 2, 2, 2], trunk: '0' },
  { code: 'DZ', name: 'الجزائر', dial: '213', pattern: /^[567]\d{8}$/, groups: [2, 2, 2, 2, 2], trunk: '0' },
];

export function countryByCode(code) {
  return COUNTRIES.find((c) => c.code === code) ?? COUNTRIES[0];
}

/** Strip dial code / trunk prefix, returning the national significant number. */
export function nationalNumber(input, countryCode = 'SA') {
  const country = countryByCode(countryCode);
  let digits = toLatinDigits(String(input ?? '')).replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith(country.dial) && digits.length > country.dial.length) {
    digits = digits.slice(country.dial.length);
  }
  if (country.trunk && digits.startsWith(country.trunk)) digits = digits.slice(country.trunk.length);
  return digits;
}

function groupDigits(digits, groups) {
  const parts = [];
  let i = 0;
  for (const g of groups) {
    if (i >= digits.length) break;
    parts.push(digits.slice(i, i + g));
    i += g;
  }
  if (i < digits.length) parts.push(digits.slice(i));
  return parts.join(' ');
}

/** Format a phone number as-you-type (national grouping, e.g. SA "55 123 4567"). */
export function formatPhone(input, countryCode = 'SA') {
  const country = countryByCode(countryCode);
  const national = nationalNumber(input, countryCode);
  if (!national) return '';
  const display = country.code === 'EG' ? `0${national}` : national;
  return groupDigits(display, country.groups);
}

/** Validate a phone number. Returns { valid, e164, national, formatted, country }. */
export function validatePhone(input, countryCode = 'SA') {
  const country = countryByCode(countryCode);
  const national = nationalNumber(input, countryCode);
  const valid = country.pattern.test(national);
  return {
    valid,
    country: country.code,
    national,
    formatted: formatPhone(input, countryCode),
    e164: valid ? `+${country.dial}${national}` : null,
  };
}

// ------------------------------------------------------------------ Hijri
// Tabular (arithmetic/civil) Islamic calendar: 30-year cycle, 10631 days.
// Leap years in cycle: 2,5,7,10,13,16,18,21,24,26,29 (month 12 has 30 days).
// Anchor: 2024-03-11 (Gregorian) = 1 Ramadan 1445. Matches Intl
// 'islamic-civil' exactly; may differ ±1–2 days from Umm al-Qura — use
// Intl 'islamic-umalqura' for official display dates.

export const HIJRI_MONTHS = [
  'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
  'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
];

export function isHijriLeap(year) {
  return ((11 * year + 14) % 30) < 11;
}

export function hijriMonthLength(year, month) {
  if (month === 12) return isHijriLeap(year) ? 30 : 29;
  return month % 2 === 1 ? 30 : 29;
}

function islamicDays(year, month, day) {
  // days since 1 Muharram 1 AH (0-based)
  let days = (year - 1) * 354 + Math.floor((3 + 11 * year) / 30);
  for (let m = 1; m < month; m += 1) days += hijriMonthLength(year, m);
  return days + (day - 1);
}

// Gregorian days-from-civil (Howard Hinnant's algorithm), epoch 1970-01-01 = 0.
function gregorianDays(y, m, d) {
  const yy = m <= 2 ? y - 1 : y;
  const era = Math.floor(yy / 400);
  const yoe = yy - era * 400;
  const mp = (m + 9) % 12;
  const doy = Math.floor((153 * mp + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

function civilFromDays(z) {
  const zz = z + 719468;
  const era = Math.floor(zz / 146097);
  const doe = zz - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const y = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp < 10 ? mp + 3 : mp - 9;
  return { year: m <= 2 ? y + 1 : y, month: m, day: d };
}

// Offset pinned by anchor: islamicDays(1445,9,1) === gregorianDays(2024,3,11) - OFFSET
const HIJRI_OFFSET = gregorianDays(2024, 3, 11) - islamicDays(1445, 9, 1);

function toYMD(input) {
  const d = input instanceof Date ? input : new Date(input);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

/** Convert a Gregorian date (Date | ISO string) to tabular Hijri {year, month, day, monthName, label}. */
export function toHijri(input) {
  const { year, month, day } = toYMD(input);
  let days = gregorianDays(year, month, day) - HIJRI_OFFSET;
  let hy = Math.floor(days / 354.3667) + 1;
  while (islamicDays(hy + 1, 1, 1) <= days) hy += 1;
  while (islamicDays(hy, 1, 1) > days) hy -= 1;
  days -= islamicDays(hy, 1, 1);
  let hm = 1;
  while (days >= hijriMonthLength(hy, hm)) {
    days -= hijriMonthLength(hy, hm);
    hm += 1;
  }
  const hd = days + 1;
  return {
    year: hy,
    month: hm,
    day: hd,
    monthName: HIJRI_MONTHS[hm - 1],
    label: `${toArabicDigits(hd)} ${HIJRI_MONTHS[hm - 1]} ${toArabicDigits(hy)} هـ`,
  };
}

/** Convert a tabular Hijri date to a Gregorian Date (UTC noon). */
export function fromHijri(year, month, day) {
  const days = islamicDays(year, month, day) + HIJRI_OFFSET;
  const g = civilFromDays(days);
  return new Date(Date.UTC(g.year, g.month - 1, g.day, 12));
}

/** Format a date in Gregorian or Hijri (Intl Umm al-Qura display by default). */
export function formatDate(input, { calendar = 'gregory', locale = 'ar-EG', digits = 'arab', ...opts } = {}) {
  const d = input instanceof Date ? input : new Date(input);
  const cal = calendar === 'hijri' ? 'islamic-umalqura' : calendar;
  const loc = `${locale}-u-ca-${cal}${digits === 'latn' ? '-nu-latn' : ''}`;
  return new Intl.DateTimeFormat(loc, {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC', ...opts,
  }).format(d);
}

export function toISODate(date) {
  const d = date instanceof Date ? date : new Date(date);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/**
 * Build a month grid (weeks start Sunday). calendar: 'gregory' | 'hijri'.
 * Returns { year, month, title, cells: [{iso, day, inMonth, hijri, weekday}] } (42 cells).
 */
export function buildCalendarGrid({ year, month, calendar = 'gregory' }) {
  let firstGreg;
  let title;
  let monthLen;
  if (calendar === 'hijri') {
    firstGreg = fromHijri(year, month, 1);
    monthLen = hijriMonthLength(year, month);
    title = `${HIJRI_MONTHS[month - 1]} ${toArabicDigits(year)} هـ`;
  } else {
    firstGreg = new Date(Date.UTC(year, month - 1, 1, 12));
    monthLen = new Date(Date.UTC(year, month, 0)).getUTCDate();
    title = new Intl.DateTimeFormat('ar-EG-u-nu-arab', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(firstGreg);
  }
  const startWeekday = firstGreg.getUTCDay(); // 0 = Sunday
  const cells = [];
  for (let i = 0; i < 42; i += 1) {
    const offset = i - startWeekday;
    const date = new Date(firstGreg.getTime() + offset * 86400000);
    cells.push({
      iso: toISODate(date),
      day: calendar === 'hijri' ? toHijri(date).day : date.getUTCDate(),
      gregorianDay: date.getUTCDate(),
      inMonth: offset >= 0 && offset < monthLen,
      hijri: toHijri(date),
      weekday: date.getUTCDay(),
    });
  }
  return { year, month, calendar, title, cells };
}

/** Move a {year, month} pair by delta months (calendar-agnostic, months 1–12). */
export function shiftMonth(year, month, delta) {
  const total = year * 12 + (month - 1) + delta;
  return { year: Math.floor(total / 12), month: (total % 12) + 1 };
}

// -------------------------------------------------------------- pagination

/**
 * Windowed page list: paginationWindow(5, 20) → [1,'…',4,5,6,'…',20].
 */
export function paginationWindow(current, total, { siblings = 1, boundaries = 1 } = {}) {
  const pages = Math.max(1, Math.floor(total) || 1);
  const cur = Math.min(pages, Math.max(1, Math.floor(current) || 1));
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const set = new Set();
  for (let i = 1; i <= boundaries; i += 1) set.add(i);
  for (let i = pages - boundaries + 1; i <= pages; i += 1) set.add(i);
  for (let i = cur - siblings; i <= cur + siblings; i += 1) {
    if (i >= 1 && i <= pages) set.add(i);
  }
  const sorted = [...set].sort((a, b) => a - b);
  const out = [];
  let prev = 0;
  for (const p of sorted) {
    if (prev && p - prev > 1) out.push('…');
    out.push(p);
    prev = p;
  }
  return out;
}

// ------------------------------------------------------------------- table

const arCollator = new Intl.Collator('ar', { numeric: true, sensitivity: 'base' });

/** Sort rows by key with Arabic collation (numbers sort numerically). Returns a new array. */
export function sortRows(rows, key, { dir = 'asc' } = {}) {
  const factor = dir === 'desc' ? -1 : 1;
  return [...rows].sort((a, b) => {
    const va = typeof key === 'function' ? key(a) : a[key];
    const vb = typeof key === 'function' ? key(b) : b[key];
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * factor;
    return arCollator.compare(String(va ?? ''), String(vb ?? '')) * factor;
  });
}

/** Filter rows by Arabic-normalized search across the given keys (or all values). */
export function filterRows(rows, query, keys) {
  const q = normalizeArabic(query);
  if (!q) return [...rows];
  return rows.filter((row) => {
    const values = keys ? keys.map((k) => row[k]) : Object.values(row);
    return values.some((v) => normalizeArabic(v).includes(q));
  });
}

/** Slice one page of rows: paginateRows(rows, 2, 10) → {rows, page, pages, total}. */
export function paginateRows(rows, page = 1, pageSize = 10) {
  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const p = Math.min(pages, Math.max(1, page));
  return { rows: rows.slice((p - 1) * pageSize, p * pageSize), page: p, pages, total };
}

/** Debounce helper (trailing edge). */
export function debounce(fn, wait = 250) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}


// ------------------------------------------------------------- behaviors
const hasDOM = typeof document !== 'undefined';

function isRTL(el) {
  if (!hasDOM) return true;
  const dir = (el && getComputedStyle(el).direction) || document.documentElement.dir || 'rtl';
  return dir === 'rtl';
}

/** Wire pill tabs: roving tabindex, Arrow/Home/End navigation (RTL-aware). */
export function initTabs(root) {
  if (!hasDOM) return;
  const scopes = root ? [root] : [...document.querySelectorAll('[data-rk-tabs], .rk-tabs')];
  for (const scope of scopes) {
    if (!scope || scope.dataset.rkTabsInit) continue;
    scope.dataset.rkTabsInit = '1';
    const tabs = [...scope.querySelectorAll('[role="tab"]')];
    if (!tabs.length) continue;
    const panels = tabs.map((t) => {
      const id = t.getAttribute('aria-controls');
      return id ? document.getElementById(id) : scope.querySelector(`[role="tabpanel"][data-tab="${t.dataset.tab}"]`);
    });
    const select = (idx, focus = false) => {
      tabs.forEach((t, i) => {
        const active = i === idx;
        t.setAttribute('aria-selected', String(active));
        t.tabIndex = active ? 0 : -1;
        if (panels[i]) panels[i].hidden = !active;
      });
      if (focus) tabs[idx].focus();
      scope.dispatchEvent(new CustomEvent('rk:tabchange', { bubbles: true, detail: { index: idx, tab: tabs[idx] } }));
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', (e) => {
        const rtl = isRTL(scope);
        let next = null;
        if (e.key === 'ArrowRight') next = rtl ? i - 1 : i + 1;
        else if (e.key === 'ArrowLeft') next = rtl ? i + 1 : i - 1;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next != null) {
          e.preventDefault();
          select((next + tabs.length) % tabs.length, true);
        }
      });
    });
    const initial = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));
    select(initial);
  }
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Open a modal backdrop element with focus trap; returns a close() function. */
export function openModal(backdrop, { onClose } = {}) {
  if (!hasDOM || !backdrop) return () => {};
  const previouslyFocused = document.activeElement;
  backdrop.dataset.open = 'true';
  const dialog = backdrop.querySelector('[role="dialog"], .rk-modal') || backdrop;
  dialog.setAttribute('aria-modal', 'true');
  if (!dialog.getAttribute('role')) dialog.setAttribute('role', 'dialog');
  const focusables = () => [...dialog.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
  const first = focusables()[0];
  (first || dialog).focus?.();
  if (dialog.tabIndex < 0 && !first) { dialog.tabIndex = -1; dialog.focus(); }

  const close = () => {
    backdrop.dataset.open = 'false';
    document.removeEventListener('keydown', onKey, true);
    backdrop.removeEventListener('mousedown', onBackdrop);
    if (previouslyFocused && document.contains(previouslyFocused)) previouslyFocused.focus();
    onClose?.();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const items = focusables();
    if (!items.length) { e.preventDefault(); return; }
    const firstEl = items[0];
    const lastEl = items[items.length - 1];
    if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
  };
  const onBackdrop = (e) => { if (e.target === backdrop) close(); };
  document.addEventListener('keydown', onKey, true);
  backdrop.addEventListener('mousedown', onBackdrop);
  backdrop.querySelectorAll('[data-rk-modal-close]').forEach((b) => b.addEventListener('click', close, { once: true }));
  return close;
}

/** Wire [data-rk-modal-open="id"] triggers and [data-rk-modal-close] buttons. */
export function initModal(root) {
  if (!hasDOM) return;
  const scope = root || document;
  scope.querySelectorAll('[data-rk-modal-open]').forEach((trigger) => {
    if (trigger.dataset.rkModalInit) return;
    trigger.dataset.rkModalInit = '1';
    trigger.addEventListener('click', () => {
      const id = trigger.getAttribute('data-rk-modal-open');
      const backdrop = document.getElementById(id) || document.querySelector(`[data-rk-modal="${id}"]`);
      if (backdrop) openModal(backdrop);
    });
  });
}

let toastStack = null;
/** Show a toast. type: 'success' | 'error' | 'info'. Returns a dismiss function. */
export function toast(message, { type = 'info', duration = 4000 } = {}) {
  if (!hasDOM) return () => {};
  if (!toastStack || !document.contains(toastStack)) {
    toastStack = document.createElement('div');
    toastStack.className = 'rk-toast-stack';
    toastStack.setAttribute('aria-live', 'polite');
    toastStack.setAttribute('aria-atomic', 'false');
    document.body.appendChild(toastStack);
  }
  const el = document.createElement('div');
  el.className = `rk-toast rk-toast--${type}`;
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  const text = document.createElement('span');
  text.textContent = message;
  const closeBtn = document.createElement('button');
  closeBtn.className = 'rk-toast__close';
  closeBtn.setAttribute('aria-label', 'إغلاق');
  closeBtn.textContent = '×';
  const dismiss = () => { el.remove(); };
  closeBtn.addEventListener('click', dismiss);
  el.append(text, closeBtn);
  toastStack.appendChild(el);
  if (duration > 0) setTimeout(dismiss, duration);
  return dismiss;
}

/** Render pagination buttons into a container. onPage(page) callback. */
export function renderPagination(container, { page = 1, pages = 1, digits = 'arab', onPage } = {}) {
  if (!hasDOM || !container) return;
  container.classList.add('rk-pagination');
  container.setAttribute('role', 'navigation');
  container.setAttribute('aria-label', 'التنقل بين الصفحات');
  container.innerHTML = '';
  const rtl = isRTL(container);
  const mkBtn = (label, target, { current = false, disabled = false, ariaLabel } = {}) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    if (ariaLabel) b.setAttribute('aria-label', ariaLabel);
    if (current) b.setAttribute('aria-current', 'page');
    b.disabled = disabled;
    b.addEventListener('click', () => onPage?.(target));
    return b;
  };
  container.appendChild(mkBtn(rtl ? '›' : '‹', page - 1, { disabled: page <= 1, ariaLabel: 'الصفحة السابقة' }));
  for (const item of paginationWindow(page, pages)) {
    if (item === '…') {
      const s = document.createElement('span');
      s.className = 'rk-page-ellipsis';
      s.textContent = '…';
      s.setAttribute('aria-hidden', 'true');
      container.appendChild(s);
    } else {
      container.appendChild(mkBtn(formatNumber(item, { digits, maximumFractionDigits: 0 }), item, { current: item === page, ariaLabel: `صفحة ${item}` }));
    }
  }
  container.appendChild(mkBtn(rtl ? '‹' : '›', page + 1, { disabled: page >= pages, ariaLabel: 'الصفحة التالية' }));
}

/**
 * Enhance a static table: sortable headers (th[data-sort]), normalized search
 * (input[data-rk-table-search] in the same [data-rk-table] wrapper), pagination
 * ([data-rk-table-pagination]). Row values come from cell text.
 */
export function initDataTable(wrapper, { pageSize = 10, digits = 'arab' } = {}) {
  if (!hasDOM) return null;
  const root = wrapper || document.querySelector('[data-rk-table]');
  if (!root || root.dataset.rkTableInit) return null;
  root.dataset.rkTableInit = '1';
  const table = root.querySelector('table.rk-table, table');
  if (!table) return null;
  const tbody = table.querySelector('tbody');
  const headers = [...table.querySelectorAll('th[data-sort]')];
  const allRows = [...tbody.querySelectorAll('tr')];
  const rowData = allRows.map((tr) => [...tr.children].map((td) => td.textContent.trim()));
  let query = '';
  let sortKey = -1;
  let sortDir = 'asc';
  let page = 1;

  const emptyRow = document.createElement('tr');
  emptyRow.innerHTML = '<td colspan="99"><div class="rk-empty"><div class="rk-empty__title">لا توجد نتائج</div><p class="rk-empty__text">جرّب تعديل كلمة البحث.</p></div></td>';

  const apply = () => {
    let idx = rowData.map((_, i) => i);
    if (query) {
      const q = normalizeArabic(query);
      idx = idx.filter((i) => rowData[i].some((v) => normalizeArabic(v).includes(q)));
    }
    if (sortKey >= 0) {
      const collator = new Intl.Collator('ar', { numeric: true, sensitivity: 'base' });
      idx.sort((a, b) => collator.compare(rowData[a][sortKey], rowData[b][sortKey]) * (sortDir === 'desc' ? -1 : 1));
    }
    const pages = Math.max(1, Math.ceil(idx.length / pageSize));
    page = Math.min(page, pages);
    const visible = idx.slice((page - 1) * pageSize, page * pageSize);
    tbody.innerHTML = '';
    if (!visible.length) tbody.appendChild(emptyRow);
    else visible.forEach((i) => tbody.appendChild(allRows[i]));
    const pager = root.querySelector('[data-rk-table-pagination]');
    if (pager) renderPagination(pager, { page, pages, digits, onPage: (p) => { page = p; apply(); } });
    root.dispatchEvent(new CustomEvent('rk:tablechange', { bubbles: true, detail: { page, pages, total: idx.length } }));
  };

  headers.forEach((th) => {
    const colIdx = [...th.parentElement.children].indexOf(th);
    if (!th.querySelector('.rk-sort-ind')) {
      const ind = document.createElement('span');
      ind.className = 'rk-sort-ind';
      ind.setAttribute('aria-hidden', 'true');
      ind.textContent = '↕';
      th.appendChild(ind);
    }
    th.setAttribute('tabindex', '0');
    const toggle = () => {
      if (sortKey === colIdx) sortDir = sortDir === 'asc' ? 'desc' : 'asc';
      else { sortKey = colIdx; sortDir = 'asc'; }
      headers.forEach((h) => {
        h.removeAttribute('aria-sort');
        const ind = h.querySelector('.rk-sort-ind');
        if (ind) ind.textContent = '↕';
      });
      th.setAttribute('aria-sort', sortDir === 'asc' ? 'ascending' : 'descending');
      const ind = th.querySelector('.rk-sort-ind');
      if (ind) ind.textContent = sortDir === 'asc' ? '↑' : '↓';
      page = 1;
      apply();
    };
    th.addEventListener('click', toggle);
    th.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });

  const search = root.querySelector('[data-rk-table-search]');
  if (search) {
    search.addEventListener('input', debounce((e) => { query = e.target.value; page = 1; apply(); }, 150));
  }
  apply();
  return { refresh: apply, setQuery: (q) => { query = q; page = 1; apply(); } };
}

const WEEKDAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

/**
 * Dual-calendar date picker rendered into `el`.
 * Emits 'rk:datechange' with { iso, hijri, hijriLabel, calendar }.
 * Keyboard: arrows move by day (RTL-inverted), PageUp/Down by month, Enter selects.
 */
export function initDatePicker(el, { value, calendar = 'gregory', onChange } = {}) {
  if (!hasDOM || !el) return null;
  el.classList.add('rk-datepicker');
  const todayISO = toISODate(new Date());
  let selectedISO = value || null;
  let mode = calendar;
  let view;
  if (selectedISO) {
    const d = new Date(`${selectedISO}T12:00:00Z`);
    view = mode === 'hijri' ? (() => { const h = toHijri(d); return { year: h.year, month: h.month }; })() : { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
  } else {
    const now = new Date();
    view = mode === 'hijri' ? (() => { const h = toHijri(now); return { year: h.year, month: h.month }; })() : { year: now.getUTCFullYear(), month: now.getUTCMonth() + 1 };
  }
  let focusISO = selectedISO || todayISO;

  el.innerHTML = `
    <div class="rk-datepicker__panel" role="group" aria-label="اختيار التاريخ">
      <div class="rk-datepicker__cal-toggle" role="group" aria-label="نوع التقويم">
        <button type="button" data-cal="gregory">ميلادي</button>
        <button type="button" data-cal="hijri">هجري</button>
      </div>
      <div class="rk-datepicker__head">
        <button type="button" class="rk-datepicker__nav" data-nav="-1" aria-label="الشهر السابق">›</button>
        <span class="rk-datepicker__title" aria-live="polite"></span>
        <button type="button" class="rk-datepicker__nav" data-nav="1" aria-label="الشهر التالي">‹</button>
      </div>
      <div class="rk-datepicker__weekdays" aria-hidden="true">${WEEKDAYS_AR.map((d) => `<span>${d.slice(0, 4)}</span>`).join('')}</div>
      <div class="rk-datepicker__grid" role="grid"></div>
      <div class="rk-datepicker__foot"></div>
    </div>`;

  const grid = el.querySelector('.rk-datepicker__grid');
  const title = el.querySelector('.rk-datepicker__title');
  const foot = el.querySelector('.rk-datepicker__foot');

  const emit = () => {
    if (!selectedISO) return;
    const h = toHijri(new Date(`${selectedISO}T12:00:00Z`));
    const detail = { iso: selectedISO, hijri: h, hijriLabel: h.label, calendar: mode };
    el.dispatchEvent(new CustomEvent('rk:datechange', { bubbles: true, detail }));
    onChange?.(detail);
  };

  const render = () => {
    el.querySelectorAll('[data-cal]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cal === mode)));
    const { cells, title: t } = buildCalendarGrid({ year: view.year, month: view.month, calendar: mode });
    title.textContent = t;
    grid.innerHTML = '';
    for (const cell of cells) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rk-datepicker__day';
      b.dataset.iso = cell.iso;
      b.dataset.outside = String(!cell.inMonth);
      if (cell.iso === todayISO) b.dataset.today = 'true';
      b.setAttribute('role', 'gridcell');
      b.setAttribute('aria-selected', String(cell.iso === selectedISO));
      b.setAttribute('aria-label', `${cell.iso} — ${cell.hijri.label}`);
      b.tabIndex = cell.iso === focusISO ? 0 : -1;
      const main = document.createElement('span');
      main.textContent = toArabicDigits(cell.day);
      const sub = document.createElement('span');
      sub.className = 'rk-day-sub';
      sub.textContent = toArabicDigits(mode === 'hijri' ? cell.gregorianDay : cell.hijri.day);
      b.append(main, sub);
      b.addEventListener('click', () => { selectedISO = cell.iso; focusISO = cell.iso; render(); emit(); });
      grid.appendChild(b);
    }
    foot.textContent = selectedISO
      ? `${formatDate(new Date(`${selectedISO}T12:00:00Z`), { calendar: 'gregory' })} — ${toHijri(new Date(`${selectedISO}T12:00:00Z`)).label}`
      : 'اختر يوماً';
  };

  const moveFocus = (deltaDays) => {
    const d = new Date(`${focusISO}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + deltaDays);
    focusISO = toISODate(d);
    const h = toHijri(d);
    view = mode === 'hijri' ? { year: h.year, month: h.month } : { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
    render();
    grid.querySelector(`[data-iso="${focusISO}"]`)?.focus();
  };

  grid.addEventListener('keydown', (e) => {
    const rtl = isRTL(el);
    if (e.key === 'ArrowRight') { e.preventDefault(); moveFocus(rtl ? -1 : 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); moveFocus(rtl ? 1 : -1); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); moveFocus(7); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveFocus(-7); }
    else if (e.key === 'PageDown') { e.preventDefault(); view = shiftMonth(view.year, view.month, 1); render(); }
    else if (e.key === 'PageUp') { e.preventDefault(); view = shiftMonth(view.year, view.month, -1); render(); }
    else if (e.key === 'Enter' || e.key === ' ') {
      const btn = e.target.closest('[data-iso]');
      if (btn) { e.preventDefault(); selectedISO = btn.dataset.iso; focusISO = selectedISO; render(); emit(); grid.querySelector(`[data-iso="${focusISO}"]`)?.focus(); }
    }
  });

  el.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => {
    view = shiftMonth(view.year, view.month, Number(b.dataset.nav));
    render();
  }));
  el.querySelectorAll('[data-cal]').forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.cal;
    const ref = new Date(`${focusISO}T12:00:00Z`);
    if (mode === 'hijri') { const h = toHijri(ref); view = { year: h.year, month: h.month }; }
    else view = { year: ref.getUTCFullYear(), month: ref.getUTCMonth() + 1 };
    render();
  }));

  render();
  return {
    getValue: () => selectedISO,
    setValue: (iso) => { selectedISO = iso; focusISO = iso || focusISO; render(); emit(); },
    setCalendar: (c) => { mode = c; render(); },
  };
}

/** Enhance a phone input wrapper: [data-rk-phone] containing select + input. */
export function initPhoneInput(wrapper, { country = 'SA', onChange } = {}) {
  if (!hasDOM || !wrapper) return null;
  const select = wrapper.querySelector('select');
  const input = wrapper.querySelector('input');
  if (!input) return null;
  wrapper.classList.add('rk-phone-input');
  if (select && !select.options.length) {
    for (const c of COUNTRIES) {
      const opt = document.createElement('option');
      opt.value = c.code;
      opt.textContent = `${c.name} +${toArabicDigits(c.dial)}`;
      select.appendChild(opt);
    }
  }
  if (select) select.value = country;
  input.setAttribute('dir', 'ltr');
  input.setAttribute('inputmode', 'tel');
  input.setAttribute('autocomplete', 'tel-national');
  const update = () => {
    const code = select ? select.value : country;
    const result = validatePhone(input.value, code);
    input.value = result.formatted;
    input.dataset.e164 = result.e164 || '';
    input.dataset.valid = String(result.valid);
    input.setAttribute('aria-invalid', String(input.value.length > 0 && !result.valid));
    wrapper.dispatchEvent(new CustomEvent('rk:phonechange', { bubbles: true, detail: result }));
    onChange?.(result);
    return result;
  };
  input.addEventListener('input', update);
  select?.addEventListener('change', update);
  if (input.value) update(); // format a prefilled value on init
  return { getValue: update };
}

/** Enhance a currency input: formats on input/blur, data-digits="arab"|"latn". */
export function initCurrencyInput(input, { currency = 'SAR', digits, onChange } = {}) {
  if (!hasDOM || !input) return null;
  const meta = CURRENCIES[currency] ?? CURRENCIES.SAR;
  const digitMode = digits || input.dataset.digits || 'arab';
  input.setAttribute('inputmode', 'decimal');
  const update = (format) => {
    const value = parseCurrency(input.value);
    if (format && !Number.isNaN(value)) input.value = formatCurrencyInput(value, { digits: digitMode, decimals: meta.decimals });
    input.dataset.value = Number.isNaN(value) ? '' : String(value);
    const detail = { value: Number.isNaN(value) ? null : value, formatted: input.value, currency };
    input.dispatchEvent(new CustomEvent('rk:currencychange', { bubbles: true, detail }));
    onChange?.(detail);
    return detail;
  };
  input.addEventListener('input', () => update(false));
  input.addEventListener('blur', () => update(true));
  if (input.value) update(true); // format a prefilled value on init
  return { getValue: () => update(false).value, setValue: (v) => { input.value = formatCurrencyInput(v, { digits: digitMode, decimals: meta.decimals }); update(false); } };
}

/** Star rating: builds 5 buttons into el; emits rk:ratingchange. */
export function initRating(el, { value = 0, max = 5, readonly = false, onChange } = {}) {
  if (!hasDOM || !el) return null;
  el.classList.add('rk-rating');
  if (readonly) el.classList.add('rk-rating--readonly');
  el.setAttribute('role', 'radiogroup');
  el.setAttribute('aria-label', 'التقييم');
  let current = value;
  const render = () => {
    el.innerHTML = '';
    for (let i = 1; i <= max; i += 1) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = '★';
      b.dataset.value = String(i);
      b.dataset.filled = String(i <= current);
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(i === current));
      b.setAttribute('aria-label', `${toArabicDigits(i)} من ${toArabicDigits(max)}`);
      b.tabIndex = i === Math.max(1, current) ? 0 : -1;
      if (!readonly) {
        b.addEventListener('click', () => { current = i; render(); emit(); el.querySelector(`[data-value="${i}"]`)?.focus(); });
        b.addEventListener('keydown', (e) => {
          const rtl = isRTL(el);
          let next = null;
          if (e.key === 'ArrowRight') next = rtl ? current - 1 : current + 1;
          else if (e.key === 'ArrowLeft') next = rtl ? current + 1 : current - 1;
          if (next != null) {
            e.preventDefault();
            current = Math.min(max, Math.max(1, next));
            render(); emit();
            el.querySelector(`[data-value="${current}"]`)?.focus();
          }
        });
      }
      el.appendChild(b);
    }
  };
  const emit = () => {
    el.dispatchEvent(new CustomEvent('rk:ratingchange', { bubbles: true, detail: { value: current } }));
    onChange?.(current);
  };
  render();
  return { getValue: () => current, setValue: (v) => { current = v; render(); } };
}

/** Stepper state manager for an .rk-stepper list. */
export function initStepper(el, { current = 1, onChange } = {}) {
  if (!hasDOM || !el) return null;
  const items = [...el.querySelectorAll('li')];
  let step = current;
  const render = () => {
    items.forEach((li, i) => {
      const n = i + 1;
      li.dataset.state = n < step ? 'done' : n === step ? 'current' : 'todo';
      if (n === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      const dot = li.querySelector('.rk-step-dot');
      if (dot) dot.textContent = n < step ? '✓' : toArabicDigits(n);
    });
    el.dispatchEvent(new CustomEvent('rk:stepchange', { bubbles: true, detail: { step, total: items.length } }));
    onChange?.(step);
  };
  render();
  return {
    getStep: () => step,
    next: () => { step = Math.min(items.length, step + 1); render(); },
    prev: () => { step = Math.max(1, step - 1); render(); },
    goTo: (n) => { step = Math.min(items.length, Math.max(1, n)); render(); },
  };
}

/** Debounced search input with clear button; onSearch(normalized, raw). */
export function initSearch(wrapper, { onSearch, wait = 250 } = {}) {
  if (!hasDOM || !wrapper) return null;
  const input = wrapper.querySelector('input');
  if (!input) return null;
  const fire = debounce(() => {
    const detail = { raw: input.value, normalized: normalizeArabic(input.value) };
    wrapper.dispatchEvent(new CustomEvent('rk:search', { bubbles: true, detail }));
    onSearch?.(detail.normalized, detail.raw);
  }, wait);
  input.addEventListener('input', fire);
  const clear = wrapper.querySelector('.rk-search__clear, [data-rk-search-clear]');
  clear?.addEventListener('click', () => { input.value = ''; input.focus(); fire(); });
  return { clear: () => { input.value = ''; fire(); } };
}

/** Initialize every component found under root (defaults to document). */
export function initAll(root) {
  if (!hasDOM) return;
  const scope = root || document;
  initTabs();
  initModal(scope);
  scope.querySelectorAll('[data-rk-table]').forEach((el) => initDataTable(el));
  scope.querySelectorAll('[data-rk-datepicker]').forEach((el) => initDatePicker(el, { value: el.dataset.value || undefined }));
  scope.querySelectorAll('[data-rk-phone]').forEach((el) => initPhoneInput(el));
  scope.querySelectorAll('[data-rk-currency]').forEach((el) => initCurrencyInput(el, { currency: el.dataset.rkCurrency || 'SAR' }));
  scope.querySelectorAll('[data-rk-rating]').forEach((el) => initRating(el, { value: Number(el.dataset.value || 0), readonly: el.dataset.readonly === 'true' }));
  scope.querySelectorAll('[data-rk-stepper]').forEach((el) => initStepper(el, { current: Number(el.dataset.current || 1) }));
  scope.querySelectorAll('[data-rk-search]').forEach((el) => initSearch(el));
}

export const RoeiaUI = {
  normalizeArabic, arabicIncludes, toArabicDigits, toLatinDigits,
  pluralCategory, arabicPlural, formatNumber, relativeTimeAr, arabicInitial,
  CURRENCIES, formatCurrency, formatCurrencyInput, parseCurrency,
  COUNTRIES, countryByCode, nationalNumber, formatPhone, validatePhone,
  HIJRI_MONTHS, isHijriLeap, hijriMonthLength, toHijri, fromHijri, formatDate,
  toISODate, buildCalendarGrid, shiftMonth,
  paginationWindow, sortRows, filterRows, paginateRows, debounce,
  initTabs, initModal, openModal, toast, renderPagination, initDataTable,
  initDatePicker, initPhoneInput, initCurrencyInput, initRating, initStepper,
  initSearch, initAll,
};

if (typeof window !== 'undefined') {
  window.RoeiaUI = RoeiaUI;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => initAll());
  else initAll();
}
