// Roeia Arabic UI Kit — formatting & calendar helpers (pure, zero-dependency, ESM).
import { normalizeArabic, toLatinDigits, toArabicDigits, formatNumber } from './arabic.js';

export { normalizeArabic, toLatinDigits, toArabicDigits, formatNumber };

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
