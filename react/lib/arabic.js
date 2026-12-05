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
