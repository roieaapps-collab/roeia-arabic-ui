# رموز التصميم — Design Tokens

كل قيم التصميم متغيرات CSS ببادئة `--rk-` معرّفة في `css/roeia-ui.css`. لتخصيص المكتبة، أعد تعريف الرموز في `:root` بعد استيراد ملف المكتبة — لا حاجة لتعديل أي كلاس.

```css
:root {
  --rk-magenta: #7C3AED;
  --rk-radius: 8px;
}
```

## الألوان

| الرمز | النهاري | الليلي | الاستخدام |
|---|---|---|---|
| `--rk-navy` | `#0B1F4A` | `#0B1F4A` | لون الهوية الأساسي |
| `--rk-navy-2` | `#12306E` | `#12306E` | تدرجات وخلفية الصورة الرمزية |
| `--rk-ink` | `#101828` | `#F2F4F7` | نص أساسي |
| `--rk-magenta` | `#B4003A` | `#B4003A` | لون مميز، زر accent |
| `--rk-pink` | `#FF6DB5` | `#FF6DB5` | حلقات تركيز على الخلفيات الداكنة |
| `--rk-bg` | `#F7F8FC` | `#05070D` | خلفية الصفحة |
| `--rk-surface` | `#FFFFFF` | `#0D1220` | بطاقات وحقول |
| `--rk-surface-2` | `#EFF2F8` | `#141C30` | أسطح ثانوية، رؤوس جداول |
| `--rk-muted` | `#5B6472` | `#98A2B3` | نص خافت وتلميحات |
| `--rk-border` | `#E3E7EF` | `#1D2939` | حدود وفواصل |
| `--rk-success` | `#0E7C4A` | `#32D583` | نجاح |
| `--rk-success-bg` | `#E6F4EC` | `#052E1B` | خلفية نجاح |
| `--rk-warning` | `#B54708` | `#FDB022` | تحذير |
| `--rk-warning-bg` | `#FEF3E2` | `#3A2403` | خلفية تحذير |
| `--rk-danger` | `#B42318` | `#F97066` | خطر/حذف |
| `--rk-danger-bg` | `#FEF3F2` | `#3B110D` | خلفية خطر |
| `--rk-info` | `#175CD3` | `#84CAFF` | معلومة |
| `--rk-info-bg` | `#EFF8FF` | `#0B2A4A` | خلفية معلومة |
| `--rk-primary` | `#0B1F4A` | `#B4003A` | خلفية الأزرار الأساسية والمحددات |
| `--rk-on-primary` | `#FFFFFF` | `#FFFFFF` | نص فوق `--rk-primary` |
| `--rk-accent` | `#B4003A` | `#FF6DB5` | روابط ونصوص مميزة |
| `--rk-focus` | `#B4003A` | `#FF6DB5` | حلقة التركيز |

الوضع الليلي يعمل بوضع `data-theme="dark"` على عنصر `html` أو أي حاوية — الرموز المدرجة في عمود «الليلي» تحل محل قيمها النهارية داخل ذلك النطاق.

## المسافات

| الرمز | القيمة |
|---|---|
| `--rk-space-1` | 4px |
| `--rk-space-2` | 8px |
| `--rk-space-3` | 12px |
| `--rk-space-4` | 16px |
| `--rk-space-5` | 20px |
| `--rk-space-6` | 24px |
| `--rk-space-8` | 32px |
| `--rk-space-10` | 40px |
| `--rk-space-12` | 48px |

## الزوايا

| الرمز | القيمة | الاستخدام |
|---|---|---|
| `--rk-radius-sm` | 8px | أزرار صغيرة، خلايا تقويم |
| `--rk-radius` | 12px | أزرار وحقول وتنبيهات |
| `--rk-radius-lg` | 16px | بطاقات ونوافذ وجداول |
| `--rk-radius-pill` | 999px | شارات وتبويبات ومفاتيح |

## الخط

| الرمز | القيمة |
|---|---|
| `--rk-font` | `"IBM Plex Sans Arabic", system-ui, -apple-system, "Segoe UI", sans-serif` |
| `--rk-text-xs` | 12px |
| `--rk-text-sm` | 13px |
| `--rk-text-base` | 16px |
| `--rk-text-lg` | 18px |
| `--rk-text-xl` | 20px |
| `--rk-text-2xl` | 24px |
| `--rk-text-3xl` | 32px |
| `--rk-text-hero` | 40px |
| `--rk-leading` | 1.7 (ارتفاع سطر النص العربي) |
| `--rk-leading-tight` | 1.35 (عناوين) |

كلاسات مساعدة: `.rk-hero`، `.rk-h1`، `.rk-h2`، `.rk-h3`، `.rk-small`، `.rk-muted`.

## الظلال والحركة والطبقات

| الرمز | القيمة |
|---|---|
| `--rk-shadow-sm` | `0 1px 2px rgba(11,31,74,.06), 0 1px 3px rgba(11,31,74,.08)` |
| `--rk-shadow` | `0 8px 24px rgba(11,31,74,.10), 0 2px 6px rgba(11,31,74,.08)` |
| `--rk-motion` | `180ms cubic-bezier(.2,.7,.2,1)` |
| `--rk-z-modal` | 1000 |
| `--rk-z-toast` | 1100 |

كل الانتقالات على `transform` و`opacity` فقط، وتتوقف كلياً عند `prefers-reduced-motion: reduce`.

## قواعد الاتجاه

المكتبة تستخدم **خصائص منطقية فقط**: `margin-inline-*`، `padding-inline-*`، `inset-inline-*`، `border-inline-*`، `text-align: start/end`. لا توجد `margin-left` أو `left:` أو ما شابه في أي مكان — اختبار تلقائي (`test/css.test.mjs`) يفرض ذلك. عند كتابة أنماطك الخاصة فوق المكتبة، التزم الخصائص المنطقية لتبقى واجهتك صحيحة عند تبديل `dir`.
