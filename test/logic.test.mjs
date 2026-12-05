import { test } from 'node:test';
import assert from 'node:assert/strict';

import * as ui from '../js/roeia-ui.js';
import * as arabic from '../react/lib/arabic.js';
import * as format from '../react/lib/format.js';

const {
  normalizeArabic, arabicIncludes, toArabicDigits, toLatinDigits,
  pluralCategory, arabicPlural, formatNumber, relativeTimeAr,
  formatCurrency, formatCurrencyInput, parseCurrency,
  formatPhone, validatePhone, nationalNumber,
  toHijri, fromHijri, hijriMonthLength, isHijriLeap, buildCalendarGrid, shiftMonth,
  paginationWindow, sortRows, filterRows, paginateRows,
} = ui;

// ------------------------------------------------------------ normalization
test('normalizeArabic strips diacritics', () => {
  assert.equal(normalizeArabic('مُحَمَّد'), 'محمد');
  assert.equal(normalizeArabic('السَّلَامُ عَلَيْكُم'), 'السلام عليكم');
});

test('normalizeArabic strips tatweel', () => {
  assert.equal(normalizeArabic('محمـــد'), 'محمد');
});

test('normalizeArabic folds ة→ه and ى→ي', () => {
  assert.equal(normalizeArabic('مدرسة'), 'مدرسه');
  assert.equal(normalizeArabic('مستشفى'), 'مستشفي');
  assert.equal(normalizeArabic('على'), 'علي');
});

test('normalizeArabic folds hamza variants إأآ→ا', () => {
  assert.equal(normalizeArabic('إبراهيم'), 'ابراهيم');
  assert.equal(normalizeArabic('أحمد'), 'احمد');
  assert.equal(normalizeArabic('آمنة'), 'امنه');
});

test('normalizeArabic folds ؤ→و and ئ→ي', () => {
  assert.equal(normalizeArabic('رؤوف'), 'رووف');
  assert.equal(normalizeArabic('رئيس'), 'رييس');
});

test('normalizeArabic lowercases Latin and collapses spaces', () => {
  assert.equal(normalizeArabic('  Hello   WORLD '), 'hello world');
  assert.equal(normalizeArabic(null), '');
  assert.equal(normalizeArabic(''), '');
});

test('arabicIncludes matches hamza-insensitively', () => {
  assert.equal(arabicIncludes('إبراهيم الأحمدي', 'ابراهيم'), true);
  assert.equal(arabicIncludes('مدرسة النور', 'مدرسه'), true);
  assert.equal(arabicIncludes('مدرسة النور', 'جامعة'), false);
  assert.equal(arabicIncludes('anything', ''), true);
});

test('digit conversion roundtrips', () => {
  assert.equal(toArabicDigits('0123456789'), '٠١٢٣٤٥٦٧٨٩');
  assert.equal(toLatinDigits('٠١٢٣٤٥٦٧٨٩'), '0123456789');
  assert.equal(toLatinDigits('۰۱۲۳'), '0123');
  assert.equal(toLatinDigits(toArabicDigits('966')), '966');
});

// ------------------------------------------------------------------ plurals
test('pluralCategory follows Arabic rules for 0/1/2/3/10/11/100', () => {
  assert.equal(pluralCategory(0), 'zero');
  assert.equal(pluralCategory(1), 'one');
  assert.equal(pluralCategory(2), 'two');
  assert.equal(pluralCategory(3), 'few');
  assert.equal(pluralCategory(10), 'few');
  assert.equal(pluralCategory(11), 'many');
  assert.equal(pluralCategory(100), 'other');
  assert.equal(pluralCategory(102), 'other');
});

test('arabicPlural picks correct forms', () => {
  const forms = { zero: 'لا دقائق', one: 'دقيقة', two: 'دقيقتين', few: 'دقائق', many: 'دقيقة', other: 'دقيقة' };
  assert.equal(arabicPlural(0, forms), 'لا دقائق');
  assert.equal(arabicPlural(1, forms), 'دقيقة');
  assert.equal(arabicPlural(2, forms), 'دقيقتين');
  assert.equal(arabicPlural(5, forms), 'دقائق');
  assert.equal(arabicPlural(15, forms), 'دقيقة');
  assert.equal(arabicPlural(100, forms), 'دقيقة');
});

test('relativeTimeAr: now and seconds', () => {
  const now = 1_700_000_000_000;
  assert.equal(relativeTimeAr(now - 1000, { now }), 'الآن');
  assert.equal(relativeTimeAr(now - 30_000, { now }), 'منذ ٣٠ ثانية');
});

test('relativeTimeAr: minutes with plural forms', () => {
  const now = 1_700_000_000_000;
  assert.equal(relativeTimeAr(now - 60_000, { now }), 'منذ دقيقة');
  assert.equal(relativeTimeAr(now - 2 * 60_000, { now }), 'منذ دقيقتين');
  assert.equal(relativeTimeAr(now - 3 * 60_000, { now }), 'منذ ٣ دقائق');
  assert.equal(relativeTimeAr(now - 11 * 60_000, { now }), 'منذ ١١ دقيقة');
});

test('relativeTimeAr: hours, days, future', () => {
  const now = 1_700_000_000_000;
  assert.equal(relativeTimeAr(now - 3600_000, { now }), 'منذ ساعة');
  assert.equal(relativeTimeAr(now - 5 * 3600_000, { now }), 'منذ ٥ ساعات');
  assert.equal(relativeTimeAr(now - 2 * 86400_000, { now }), 'منذ يومين');
  assert.equal(relativeTimeAr(now + 86400_000, { now }), 'بعد يوم');
  assert.equal(relativeTimeAr(now - 90 * 86400_000, { now }), 'منذ ٣ أشهر');
  assert.equal(relativeTimeAr(now - 2 * 365 * 86400_000, { now }), 'منذ سنتين');
});

test('formatNumber uses Arabic-Indic digits by default, Latin on request', () => {
  assert.equal(formatNumber(1234), '١٬٢٣٤');
  assert.equal(formatNumber(1234, { digits: 'latn' }), '1,234');
});

// -------------------------------------------------------------------- phone
test('Saudi phone: format, validate, E.164', () => {
  const r = validatePhone('0551234567', 'SA');
  assert.equal(r.valid, true);
  assert.equal(r.national, '551234567');
  assert.equal(r.formatted, '55 123 4567');
  assert.equal(r.e164, '+966551234567');
});

test('Saudi phone: accepts +966 and 00966 prefixes', () => {
  assert.equal(validatePhone('+966551234567', 'SA').e164, '+966551234567');
  assert.equal(validatePhone('00966551234567', 'SA').valid, true);
  assert.equal(formatPhone('966551234567', 'SA'), '55 123 4567');
});

test('Saudi phone: rejects invalid numbers', () => {
  assert.equal(validatePhone('0451234567', 'SA').valid, false);
  assert.equal(validatePhone('55123456', 'SA').valid, false);
  assert.equal(validatePhone('551234567', 'SA').e164, '+966551234567');
  assert.equal(validatePhone('', 'SA').e164, null);
});

test('Egyptian phone: format, validate, E.164', () => {
  const r = validatePhone('01012345678', 'EG');
  assert.equal(r.valid, true);
  assert.equal(r.national, '1012345678');
  assert.equal(r.formatted, '010 1234 5678');
  assert.equal(r.e164, '+201012345678');
  assert.equal(validatePhone('01112345678', 'EG').valid, true);
  assert.equal(validatePhone('01212345678', 'EG').valid, true);
  assert.equal(validatePhone('01512345678', 'EG').valid, true);
});

test('Egyptian phone: rejects bad prefixes and lengths', () => {
  assert.equal(validatePhone('01312345678', 'EG').valid, false);
  assert.equal(validatePhone('0101234567', 'EG').valid, false);
  assert.equal(validatePhone('+201012345678', 'EG').e164, '+201012345678');
});

test('phone: Arabic-Indic digit input is accepted', () => {
  assert.equal(validatePhone('٠٥٥١٢٣٤٥٦٧', 'SA').e164, '+966551234567');
  assert.equal(nationalNumber('٠١٠١٢٣٤٥٦٧٨', 'EG'), '1012345678');
});

test('phone: other Arab countries validate', () => {
  assert.equal(validatePhone('0501234567', 'AE').e164, '+971501234567');
  assert.equal(validatePhone('99123456', 'KW').e164, '+96599123456');
  assert.equal(validatePhone('0791234567', 'JO').e164, '+962791234567');
});

// ----------------------------------------------------------------- currency
test('currency parse/format roundtrip (Latin digits)', () => {
  assert.equal(parseCurrency('1,234.50'), 1234.5);
  assert.equal(formatCurrencyInput(1234.5, { digits: 'latn' }), '1,234.5');
  assert.equal(parseCurrency(formatCurrencyInput(98765.43, { digits: 'latn' })), 98765.43);
});

test('currency parse/format roundtrip (Arabic-Indic digits)', () => {
  const formatted = formatCurrencyInput(1234.5, { digits: 'arab' });
  assert.equal(formatted, '١٬٢٣٤٫٥');
  assert.equal(parseCurrency(formatted), 1234.5);
  assert.equal(parseCurrency('١٬٢٣٤٫٥٠ ر.س'), 1234.5);
});

test('parseCurrency handles symbols, spaces and junk', () => {
  assert.equal(parseCurrency(' 2 500 ج.م '), 2500);
  assert.equal(parseCurrency('$99.99'), 99.99);
  assert.ok(Number.isNaN(parseCurrency('')));
  assert.ok(Number.isNaN(parseCurrency('abc')));
  assert.equal(parseCurrency(42), 42);
});

test('formatCurrency adds the right symbol', () => {
  assert.equal(formatCurrency(100, 'SAR', { digits: 'latn', decimals: 0 }), '100 ر.س');
  assert.equal(formatCurrency(100, 'EGP', { digits: 'latn', decimals: 0 }), '100 ج.م');
  assert.equal(formatCurrency(100, 'AED', { digits: 'latn', decimals: 0 }), '100 د.إ');
  assert.ok(formatCurrency(1234.5, 'SAR').includes('ر.س'));
});

// -------------------------------------------------------------------- Hijri
test('Hijri anchor: 2024-03-11 = 1 Ramadan 1445 (tabular)', () => {
  const h = toHijri('2024-03-11T12:00:00Z');
  assert.deepEqual({ y: h.year, m: h.month, d: h.day }, { y: 1445, m: 9, d: 1 });
  assert.equal(h.monthName, 'رمضان');
});

test('Hijri pinned: 2026-12-05 = 24 Jumada al-akhirah 1448 (tabular civil)', () => {
  const h = toHijri('2026-12-05T12:00:00Z');
  assert.deepEqual({ y: h.year, m: h.month, d: h.day }, { y: 1448, m: 6, d: 24 });
  assert.equal(h.monthName, 'جمادى الآخرة');
});

test('Hijri pinned: 2025-01-01 = 1 Rajab 1446, 2024-07-08 = 1 Muharram 1446', () => {
  const a = toHijri('2025-01-01T12:00:00Z');
  assert.deepEqual({ y: a.year, m: a.month, d: a.day }, { y: 1446, m: 7, d: 1 });
  const b = toHijri('2024-07-08T12:00:00Z');
  assert.deepEqual({ y: b.year, m: b.month, d: b.day }, { y: 1446, m: 1, d: 1 });
});

test('Hijri roundtrip fromHijri(toHijri(d)) === d', () => {
  for (const iso of ['2024-03-11', '2026-12-05', '2000-01-01', '2030-06-15', '1999-12-31']) {
    const h = toHijri(`${iso}T12:00:00Z`);
    assert.equal(ui.toISODate(fromHijri(h.year, h.month, h.day)), iso, iso);
  }
});

test('Hijri month lengths and leap years', () => {
  assert.equal(hijriMonthLength(1445, 9), 30); // Ramadan
  assert.equal(hijriMonthLength(1445, 10), 29); // Shawwal
  assert.equal(isHijriLeap(1445), true); // cycle year 5
  assert.equal(hijriMonthLength(1445, 12), 30);
  assert.equal(isHijriLeap(1446), false);
  assert.equal(hijriMonthLength(1446, 12), 29);
});

test('Hijri agrees with Intl islamic-civil across a sample', () => {
  const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-civil', {
    year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC',
  });
  for (const iso of ['2024-03-11', '2026-12-05', '2025-01-01', '2023-07-18', '2031-11-20']) {
    const [m, d, y] = fmt.format(new Date(`${iso}T12:00:00Z`)).replace(' AH', '').split('/').map(Number);
    const h = toHijri(`${iso}T12:00:00Z`);
    assert.deepEqual({ y: h.year, m: h.month, d: h.day }, { y, m, d }, iso);
  }
});

test('calendar grid: Gregorian March 2024 has 42 cells, Mar 1 in-month', () => {
  const g = buildCalendarGrid({ year: 2024, month: 3, calendar: 'gregory' });
  assert.equal(g.cells.length, 42);
  const mar1 = g.cells.find((c) => c.iso === '2024-03-01');
  assert.equal(mar1.inMonth, true);
  assert.equal(mar1.day, 1);
  assert.equal(g.cells.filter((c) => c.inMonth).length, 31);
});

test('calendar grid: Hijri Ramadan 1445 starts 2024-03-11', () => {
  const g = buildCalendarGrid({ year: 1445, month: 9, calendar: 'hijri' });
  const first = g.cells.find((c) => c.inMonth);
  assert.equal(first.iso, '2024-03-11');
  assert.equal(first.day, 1);
  assert.equal(g.cells.filter((c) => c.inMonth).length, 30);
});

test('shiftMonth wraps years', () => {
  assert.deepEqual(shiftMonth(2024, 12, 1), { year: 2025, month: 1 });
  assert.deepEqual(shiftMonth(2024, 1, -1), { year: 2023, month: 12 });
  assert.deepEqual(shiftMonth(1445, 9, 6), { year: 1446, month: 3 });
});

// --------------------------------------------------------------- pagination
test('paginationWindow: single page and small totals', () => {
  assert.deepEqual(paginationWindow(1, 1), [1]);
  assert.deepEqual(paginationWindow(3, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(paginationWindow(1, 7), [1, 2, 3, 4, 5, 6, 7]);
});

test('paginationWindow: 20 pages middle window', () => {
  assert.deepEqual(paginationWindow(10, 20), [1, '…', 9, 10, 11, '…', 20]);
  assert.deepEqual(paginationWindow(5, 20), [1, '…', 4, 5, 6, '…', 20]);
});

test('paginationWindow: edges of 20 pages', () => {
  assert.deepEqual(paginationWindow(1, 20), [1, 2, '…', 20]);
  assert.deepEqual(paginationWindow(20, 20), [1, '…', 19, 20]);
  assert.deepEqual(paginationWindow(2, 20), [1, 2, 3, '…', 20]);
});

test('paginationWindow clamps out-of-range input', () => {
  assert.deepEqual(paginationWindow(99, 20), [1, '…', 19, 20]);
  assert.deepEqual(paginationWindow(0, 0), [1]);
});

test('paginateRows slices and clamps', () => {
  const rows = Array.from({ length: 25 }, (_, i) => i + 1);
  assert.deepEqual(paginateRows(rows, 2, 10), { rows: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20], page: 2, pages: 3, total: 25 });
  assert.equal(paginateRows(rows, 99, 10).page, 3);
  assert.equal(paginateRows([], 1, 10).pages, 1);
});

// -------------------------------------------------------------------- table
test('sortRows uses Arabic collation', () => {
  const rows = [{ name: 'محمد' }, { name: 'أحمد' }, { name: 'سارة' }, { name: 'إبراهيم' }];
  const sorted = sortRows(rows, 'name').map((r) => r.name);
  // base-sensitivity collation: hamza variants tie on ا, then ب < ح decides
  assert.deepEqual(sorted, ['إبراهيم', 'أحمد', 'سارة', 'محمد']);
});

test('sortRows numeric and descending', () => {
  const rows = [{ n: 10 }, { n: 2 }, { n: 30 }];
  assert.deepEqual(sortRows(rows, 'n').map((r) => r.n), [2, 10, 30]);
  assert.deepEqual(sortRows(rows, 'n', { dir: 'desc' }).map((r) => r.n), [30, 10, 2]);
  assert.deepEqual(rows.map((r) => r.n), [10, 2, 30]); // input untouched
});

test('filterRows matches with Arabic normalization', () => {
  const rows = [
    { name: 'إبراهيم', city: 'الرياض' },
    { name: 'مدرسة النور', city: 'جدة' },
    { name: 'مُحَمَّد', city: 'مكة' },
  ];
  assert.equal(filterRows(rows, 'ابراهيم', ['name']).length, 1);
  assert.equal(filterRows(rows, 'مدرسه', ['name']).length, 1);
  assert.equal(filterRows(rows, 'محمد', ['name']).length, 1);
  assert.equal(filterRows(rows, 'الرياض').length, 1); // all keys
  assert.equal(filterRows(rows, '').length, 3);
  assert.equal(filterRows(rows, 'الكويت').length, 0);
});

// ------------------------------------------------------------- lib parity
test('react/lib and js exports agree on pure logic', () => {
  assert.equal(arabic.normalizeArabic('إبراهيم'), ui.normalizeArabic('إبراهيم'));
  assert.deepEqual(format.toHijri('2026-12-05T12:00:00Z'), ui.toHijri('2026-12-05T12:00:00Z'));
  assert.deepEqual(format.validatePhone('01012345678', 'EG'), ui.validatePhone('01012345678', 'EG'));
  assert.deepEqual(format.paginationWindow(5, 20), ui.paginationWindow(5, 20));
  assert.equal(arabic.relativeTimeAr(0, { now: 3 * 60_000 }), ui.relativeTimeAr(0, { now: 3 * 60_000 }));
});

test('js module exposes behavior initializers without a DOM', () => {
  for (const fn of ['initTabs', 'initModal', 'openModal', 'toast', 'initDataTable', 'initDatePicker', 'initPhoneInput', 'initCurrencyInput', 'initRating', 'initStepper', 'initSearch', 'initAll', 'renderPagination']) {
    assert.equal(typeof ui[fn], 'function', fn);
  }
  assert.doesNotThrow(() => ui.initAll());
  assert.doesNotThrow(() => ui.toast('مرحبا'));
});
