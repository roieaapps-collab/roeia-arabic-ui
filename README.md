# مكتبة واجهات رؤية العربية — Roeia Arabic UI Kit

مكتبة مكونات واجهة عربية RTL أولاً، بلا أي اعتماديات: CSS + JavaScript فانيليا، مع مكونات React مقابلة. صُممت للمتاجر واللوحات والتطبيقات العربية التي تحتاج ما لا توفره المكتبات العامة: تقويم هجري وميلادي مزدوج، إدخال هاتف عربي بالتحقق الفوري، بحث عربي يفهم الهمزات والتاء المربوطة، وجمع عربي صحيح للأعداد.

**المعرض الحي:** افتح `demo/index.html` — كل مكون يعمل فعلياً مع مثال كود قابل للنسخ (HTML وReact)، وتبديل للوضع الليلي واتجاه الصفحة.

## التثبيت

### عبر npm

```bash
npm install roeia-arabic-ui
```

```html
<link rel="stylesheet" href="node_modules/roeia-arabic-ui/css/roeia-ui.css">
<script type="module" src="node_modules/roeia-arabic-ui/js/roeia-ui.js"></script>
```

### بدون أدوات بناء (نسخ مباشر)

انسخ ملفي `css/roeia-ui.css` و`js/roeia-ui.js` إلى مشروعك واربطهما:

```html
<link rel="stylesheet" href="css/roeia-ui.css">
<script type="module" src="js/roeia-ui.js"></script>
```

ملف JavaScript وحدة ES‏ (`type="module"`)، ويهيّئ المكونات تلقائياً عند تحميل الصفحة اعتماداً على سمات `data-rk-*` وكلاسات `rk-`. لا حاجة لأي خطوة بناء.

### الخط

المكتبة تستخدم خط **IBM Plex Sans Arabic** افتراضياً (`--rk-font`) مع بدائل نظامية. أضف الخط من Google Fonts أو استضفه محلياً:

```html
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet">
```

## الاستخدام

### HTML — تهيئة تلقائية

ضع الترميز مع السمات، والمكتبة تتولى الباقي:

```html
<!-- منتقي تاريخ هجري/ميلادي -->
<div data-rk-datepicker></div>

<!-- جدول قابل للفرز والبحث والترقيم -->
<div data-rk-table>
  <div class="rk-table-toolbar">
    <div class="rk-search">
      <input class="rk-input" type="search" placeholder="ابحث…" data-rk-table-search>
    </div>
  </div>
  <div class="rk-table-wrap">
    <table class="rk-table">
      <thead><tr><th data-sort="name">المنتج</th><th data-sort="price">السعر</th></tr></thead>
      <tbody>
        <tr><td>قهوة عربية فاخرة</td><td>٨٥</td></tr>
      </tbody>
    </table>
  </div>
  <nav class="rk-pagination" data-rk-table-pagination></nav>
</div>
```

### HTML — تهيئة يدوية مع رد نداء

```js
import { RoeiaUI } from "./js/roeia-ui.js";

RoeiaUI.initDatePicker(document.getElementById("dp"), {
  calendar: "hijri",
  onChange: ({ iso, hijriLabel }) => console.log(iso, hijriLabel)
});

RoeiaUI.initPhoneInput(document.getElementById("phone"), {
  onChange: ({ e164, valid }) => console.log(e164, valid)
});

RoeiaUI.toast("تم الحفظ بنجاح", { type: "success" });
```

كل دالة تهيئة تُطلق أيضاً حدثاً مخصصاً (`rk:datechange`، `rk:phonechange`، `rk:tablechange`…) لمن يفضل الاستماع للأحداث.

### React

```jsx
import { DatePicker, PhoneInput, DataTable, Button } from "roeia-arabic-ui/react";
import "roeia-arabic-ui/css";

<DatePicker calendar="hijri" onChange={({ iso }) => setDate(iso)} />
<PhoneInput onChange={({ e164, valid }) => setPhone(e164)} />
<Button variant="accent" loading={saving}>حفظ</Button>
```

مكونات React تستخدم نفس كلاسات CSS، فلا حاجة لملفات أنماط إضافية.

## المكونات

| المكون | الوصف |
|---|---|
| Buttons | خمسة أنماط، ثلاثة أحجام، حالة تحميل وتعطيل |
| Fields & Inputs | حقل بتسمية وتلميح وخطأ مرتبط بـ `aria-describedby` |
| PhoneInput | ١٠ دول عربية، تنسيق فوري، تحقق، وإخراج E.164 |
| CurrencyInput | تجميع آلاف، أرقام عربية/غربية، ٩ عملات عربية |
| DatePicker | هجري (جدولي) وميلادي، تنقل بلوحة المفاتيح مع انعكاس RTL |
| DataTable | فرز عربي، بحث مطبّع (قهوه ← قهوة)، ترقيم صفحات |
| Tabs | تبويبات حبة بتنقل أسهم و`roving tabindex` |
| Modal | حبس تركيز، Escape، إعادة التركيز للزر الفاتح |
| Toast | تنبيهات متراكبة بمنطقة حية مهذبة |
| Pagination | نافذة أرقام ذكية بأرقام عربية مشرقية |
| Stepper | خطوات تقدم RTL صحيحة |
| Rating | نجوم تمتلئ من جهة البداية |
| SearchInput | بحث مؤجل مع زر مسح وتطبيع عربي |
| Toggle / Checkbox / Radio | عناصر تحكم مخصصة بحلقات تركيز واضحة |
| Badges / Chips / Alerts | شارات حالة ورقائق قابلة للإزالة وتنبيهات |
| Skeleton / EmptyState / Progress | حالات تحميل وفراغ وتقدم |
| Avatar / Breadcrumb | صورة رمزية بحرف عربي ومسار تنقل |

إضافة إلى أدوات تنسيق: `formatNumber`، `formatCurrency`، `formatDate`، `relativeTimeAr` («منذ ٣ ساعات»)، `arabicPlural` (منتج/منتجان/٣ منتجات/١١ منتجاً)، `normalizeArabic`، وتحويلات هجرية `toHijri` / `fromHijri`.

التفاصيل الكاملة لكل مكون في [docs/components.md](docs/components.md).

## التخصيص والثيمات

كل القيم متغيرات CSS ببادئة `--rk-`. غيّرها مرة واحدة فيتحدث كل مكون:

```css
:root {
  --rk-magenta: #7C3AED;   /* لونك الأساسي */
  --rk-radius: 8px;        /* زوايا أحدّ */
  --rk-font: "Rubik", sans-serif;
}
```

الوضع الليلي جاهز: ضع `data-theme="dark"` على عنصر `html` (أو أي حاوية) فتتبدل الرموز تلقائياً. قائمة الرموز كاملة في [docs/tokens.md](docs/tokens.md).

كل المسافات والمواضع تستخدم **خصائص منطقية** (`margin-inline-start`، `inset-inline-end`…) — لا توجد أي خاصية فيزيائية يسار/يمين في ملف CSS (يتحقق اختبار تلقائي من ذلك). النتيجة: تبديل `dir` بين `rtl` و`ltr` يعكس الواجهة كلها بصورة صحيحة دون أي تعديل إضافي.

## إمكانية الوصول

- تنقل كامل بلوحة المفاتيح: تبويبات بالأسهم، تقويم بالأسهم مع انعكاس RTL، نافذة تحبس التركيز.
- كل أزواج النصوص تحقق تباين WCAG AA‏ (4.5:1 فأكثر) في الوضعين النهاري والليلي — الجدول المقاس في [docs/accessibility.md](docs/accessibility.md).
- احترام `prefers-reduced-motion`: تتوقف الحركات والانتقالات.
- سمات ARIA كاملة: `aria-sort`، `aria-selected`، `aria-modal`، مناطق حية للتنبيهات.

## ملاحظة عن التقويم الهجري

شبكة التقويم الهجري تستخدم التقويم الجدولي (الحسابي/المدني) بدورة ٣٠ سنة، مثبتاً على مرجع 2024-03-11 = ١ رمضان ١٤٤٥. قد يختلف عن تقويم أم القرى الرسمي بيوم أو يومين أحياناً؛ لذلك تستخدم دالة `formatDate` تقويم أم القرى عبر `Intl` عند العرض الرسمي للتواريخ.

## الاختبارات

```bash
npm test   # node --test
```

تشمل الاختبارات: حظر الخصائص الفيزيائية في CSS، نسب التباين، التطبيع العربي، قواعد الجمع، تحويلات الهجري، تحقق الهاتف، ونافذة ترقيم الصفحات.

## الترخيص

MIT © 2026 Roeia (شركة رؤية). انظر [LICENSE](LICENSE).

---

## English summary

**Roeia Arabic UI Kit** is a zero-dependency, Arabic-first RTL component library: plain CSS + vanilla JS (ESM, auto-initializes via `data-rk-*` attributes) with matching React components sharing the same stylesheet. It includes a dual Hijri/Gregorian date picker, an Arab phone input with live validation and E.164 output, a currency input with Arabic/Western digit toggle, a data table with Arabic-normalized search (typing «قهوه» finds «قهوة»), modal with focus trap, toasts, tabs, stepper, rating, and Arabic formatting helpers (relative time, correct plural rules). All layout uses CSS logical properties only, so flipping `dir` mirrors the whole UI correctly. Theming is via `--rk-*` custom properties with a built-in dark theme (`data-theme="dark"`). Open `demo/index.html` for a living gallery with copyable HTML/React snippets. MIT © 2026 Roeia.
