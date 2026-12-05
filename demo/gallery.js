/* Roeia Arabic UI Kit — gallery wiring.
   Component behavior comes from the kit itself (../js/roeia-ui.js init
   functions + helpers); this file only adds gallery chrome and demo glue. */
import { RoeiaUI as RK } from "../js/roeia-ui.js";

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const root = document.documentElement;

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* ---------- Theme & direction toggles ---------- */
const themeBtn = $("#themeToggle");
themeBtn.addEventListener("click", () => {
  const dark = root.getAttribute("data-theme") !== "dark";
  root.setAttribute("data-theme", dark ? "dark" : "light");
  themeBtn.setAttribute("aria-pressed", String(dark));
  themeBtn.querySelector("span").textContent = dark ? "الوضع النهاري" : "الوضع الليلي";
  renderTokens();
});
const dirBtn = $("#dirToggle");
dirBtn.addEventListener("click", () => {
  const ltr = root.getAttribute("dir") !== "ltr";
  root.setAttribute("dir", ltr ? "ltr" : "rtl");
  dirBtn.setAttribute("aria-pressed", String(ltr));
  dirBtn.querySelector("span").textContent = ltr ? "RTL" : "LTR";
  renderDemoPagination();
});

/* ---------- Sidebar active link ---------- */
const navLinks = $$("#sideNav a");
const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
      }
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  sections.forEach((s) => io.observe(s));
}

/* ---------- Code snippets + copy ---------- */
const SNIPPETS = {
  buttons: {
    html: '<button class="rk-btn rk-btn--primary">حفظ</button>\n<button class="rk-btn rk-btn--accent">إرسال</button>\n<button class="rk-btn rk-btn--secondary">إلغاء</button>\n<button class="rk-btn rk-btn--danger rk-btn--sm">حذف</button>\n<button class="rk-btn" disabled aria-busy="true">\n  <span class="rk-spinner" aria-hidden="true"></span> جارٍ الإرسال…\n</button>',
    react: 'import { Button } from "./react/Button.jsx";\n\n<Button variant="primary">حفظ</Button>\n<Button variant="accent">إرسال</Button>\n<Button variant="danger" size="sm">حذف</Button>\n<Button loading>جارٍ الإرسال…</Button>'
  },
  fields: {
    html: '<div class="rk-field">\n  <label for="email">البريد الإلكتروني</label>\n  <input class="rk-input rk-input--ltr" id="email" type="email"\n         aria-describedby="emailHint emailError" aria-invalid="true">\n  <p class="rk-hint" id="emailHint">سنرسل التأكيد إلى هذا البريد</p>\n  <p class="rk-error" id="emailError">أدخل بريداً صحيحاً</p>\n</div>\n\n<span class="rk-select-wrap">\n  <select class="rk-select"><option>الرياض</option></select>\n</span>',
    react: 'import { Field } from "./react/Field.jsx";\n\n<Field label="البريد الإلكتروني" hint="سنرسل التأكيد إلى هذا البريد"\n       error={error}>\n  <input className="rk-input rk-input--ltr" type="email" />\n</Field>'
  },
  phone: {
    html: '<div class="rk-phone-input" data-rk-phone>\n  <span class="rk-select-wrap">\n    <select class="rk-select" aria-label="الدولة"></select>\n  </span>\n  <input class="rk-input" type="tel" placeholder="5X XXX XXXX">\n</div>\n<script type="module" src="js/roeia-ui.js"></script>\n<!-- التهيئة تلقائية، أو يدوياً: -->\n<script type="module">\nimport { RoeiaUI } from "./js/roeia-ui.js";\nRoeiaUI.initPhoneInput(el, {\n  onChange: (v) => console.log(v.e164, v.valid)\n});\n</script>',
    react: 'import { PhoneInput } from "./react/PhoneInput.jsx";\n\n<PhoneInput defaultCountry="SA"\n  onChange={({ e164, valid }) => setPhone(e164)} />'
  },
  currency: {
    html: '<div class="rk-currency-input">\n  <input class="rk-input" type="text" inputmode="decimal"\n         data-rk-currency="SAR" data-digits="arab">\n  <span class="rk-currency-suffix">ر.س</span>\n</div>\n<script type="module">\nimport { RoeiaUI } from "./js/roeia-ui.js";\nRoeiaUI.initCurrencyInput(input, {\n  currency: "SAR", digits: "arab",\n  onChange: ({ value }) => console.log(value)\n});\n</script>',
    react: 'import { CurrencyInput } from "./react/CurrencyInput.jsx";\n\n<CurrencyInput currency="SAR" digits="arab"\n  value={amount} onChange={setAmount} />'
  },
  datepicker: {
    html: '<div data-rk-datepicker></div>\n<script type="module" src="js/roeia-ui.js"></script>\n<!-- أو يدوياً مع رد نداء: -->\n<script type="module">\nimport { RoeiaUI } from "./js/roeia-ui.js";\nRoeiaUI.initDatePicker(el, {\n  calendar: "hijri",\n  onChange: ({ iso, hijriLabel }) => console.log(iso, hijriLabel)\n});\n</script>',
    react: 'import { DatePicker } from "./react/DatePicker.jsx";\n\n<DatePicker calendar="hijri"\n  onSelect={({ iso, hijriLabel }) => setDate(iso)} />'
  },
  datatable: {
    html: '<div data-rk-table>\n  <div class="rk-table-toolbar">\n    <div class="rk-search">\n      <input class="rk-input" type="search"\n             placeholder="ابحث…" data-rk-table-search>\n    </div>\n  </div>\n  <div class="rk-table-wrap">\n    <table class="rk-table">\n      <thead><tr>\n        <th data-sort="name">المنتج</th>\n        <th data-sort="price">السعر</th>\n      </tr></thead>\n      <tbody>\n        <tr><td>قهوة عربية</td><td>٨٥</td></tr>\n      </tbody>\n    </table>\n  </div>\n  <nav class="rk-pagination" data-rk-table-pagination></nav>\n</div>\n<script type="module" src="js/roeia-ui.js"></script>',
    react: 'import { DataTable } from "./react/DataTable.jsx";\n\n<DataTable\n  columns={[{ key: "name", label: "المنتج" },\n            { key: "price", label: "السعر" }]}\n  rows={products} pageSize={4} searchable />'
  },
  tabs: {
    html: '<div class="rk-tabs">\n  <div role="tablist" aria-label="أقسام المنتج">\n    <button role="tab" aria-selected="true" aria-controls="p1">نظرة عامة</button>\n    <button role="tab" aria-selected="false" aria-controls="p2" tabindex="-1">المواصفات</button>\n  </div>\n  <div role="tabpanel" id="p1">…</div>\n  <div role="tabpanel" id="p2" hidden>…</div>\n</div>\n<script type="module" src="js/roeia-ui.js"></script>',
    react: 'import { Tabs } from "./react/Tabs.jsx";\n\n<Tabs tabs={[{ id: "a", label: "نظرة عامة", content: <p>…</p> },\n             { id: "b", label: "المواصفات", content: <p>…</p> }]} />'
  },
  modal: {
    html: '<button class="rk-btn" data-rk-modal-open="confirmModal">حذف</button>\n\n<div class="rk-modal-backdrop" id="confirmModal">\n  <div class="rk-modal" role="dialog" aria-modal="true" aria-labelledby="t">\n    <div class="rk-modal__header">\n      <span class="rk-modal__title" id="t">تأكيد الحذف</span>\n      <button class="rk-modal__close" data-rk-modal-close aria-label="إغلاق">×</button>\n    </div>\n    <p>سيتم حذف المنتج نهائياً.</p>\n    <div class="rk-modal__footer">\n      <button class="rk-btn rk-btn--ghost" data-rk-modal-close>إلغاء</button>\n      <button class="rk-btn rk-btn--danger" data-rk-modal-close>حذف</button>\n    </div>\n  </div>\n</div>\n<script type="module" src="js/roeia-ui.js"></script>',
    react: 'import { Modal } from "./react/Modal.jsx";\n\n<Modal open={open} onClose={() => setOpen(false)} title="تأكيد الحذف">\n  <p>سيتم حذف المنتج نهائياً.</p>\n</Modal>'
  },
  toast: {
    html: '<script type="module">\nimport { RoeiaUI } from "./js/roeia-ui.js";\nRoeiaUI.toast("تم الحفظ بنجاح", { type: "success" });\nRoeiaUI.toast("حدث خطأ", { type: "error" });\n</script>',
    react: 'import { ToastProvider, useToast } from "./react/Toast.jsx";\n\nconst toast = useToast();\ntoast.success("تم الحفظ بنجاح");'
  },
  pagination: {
    html: '<nav class="rk-pagination" id="pager"></nav>\n<script type="module">\nimport { RoeiaUI } from "./js/roeia-ui.js";\nRoeiaUI.renderPagination(document.getElementById("pager"), {\n  page: 4, pages: 12, digits: "arab",\n  onPage: (p) => loadPage(p)\n});\n</script>',
    react: 'import { Pagination } from "./react/Pagination.jsx";\n\n<Pagination page={page} totalPages={12} digits="arab"\n  onPage={setPage} />'
  },
  stepper: {
    html: '<ol class="rk-stepper" data-rk-stepper data-current="2">\n  <li><span class="rk-step-dot">١</span>\n      <span class="rk-step-label">سلة التسوق</span></li>\n  <li><span class="rk-step-dot">٢</span>\n      <span class="rk-step-label">الدفع</span></li>\n  <li><span class="rk-step-dot">٣</span>\n      <span class="rk-step-label">التأكيد</span></li>\n</ol>\n<script type="module" src="js/roeia-ui.js"></script>',
    react: 'import { Stepper } from "./react/Stepper.jsx";\n\n<Stepper steps={["السلة", "التوصيل", "الدفع"]} current={1} />'
  },
  rating: {
    html: '<div data-rk-rating data-value="4"></div>\n<script type="module" src="js/roeia-ui.js"></script>\n<!-- أو يدوياً: -->\n<script type="module">\nimport { RoeiaUI } from "./js/roeia-ui.js";\nRoeiaUI.initRating(el, { value: 4, onChange: (v) => console.log(v) });\n</script>',
    react: 'import { Rating } from "./react/Rating.jsx";\n\n<Rating value={stars} onChange={setStars} />'
  },
  search: {
    html: '<div class="rk-search" data-rk-search>\n  <input class="rk-input" type="search" placeholder="ابحث…">\n  <button class="rk-search__clear" aria-label="مسح البحث">×</button>\n</div>\n<script type="module">\nimport { RoeiaUI } from "./js/roeia-ui.js";\nRoeiaUI.initSearch(el, {\n  onSearch: (normalized, raw) => {\n    const hits = items.filter((i) =>\n      RoeiaUI.normalizeArabic(i.name).includes(normalized));\n  }\n});\n</script>',
    react: 'import { SearchInput } from "./react/SearchInput.jsx";\n\n<SearchInput onSearch={(normalized) => setQuery(normalized)} />'
  },
  toggles: {
    html: '<label class="rk-toggle">\n  <input type="checkbox" checked>\n  <span>إشعارات الطلبات</span>\n</label>\n\n<label class="rk-checkbox">\n  <input type="checkbox">\n  <span>تغليف هدايا</span>\n</label>\n\n<label class="rk-radio">\n  <input type="radio" name="pay" checked>\n  <span>بطاقة ائتمانية</span>\n</label>',
    react: 'import { Toggle } from "./react/Toggle.jsx";\n\n<Toggle checked={on} onChange={setOn} label="إشعارات الطلبات" />'
  },
  badges: {
    html: '<span class="rk-badge rk-badge--success">تم التوصيل</span>\n<span class="rk-badge rk-badge--warning">قيد المعالجة</span>\n\n<span class="rk-chip">قهوة\n  <button aria-label="إزالة مرشح قهوة">×</button>\n</span>\n\n<div class="rk-alert rk-alert--danger" role="alert">\n  <div><span class="rk-alert__title">فشل الدفع.</span>\n  تحقق من بيانات البطاقة.</div>\n</div>',
    react: 'import { Badge, Chip, Alert } from "./react/Badge.jsx";\n\n<Badge variant="success">تم التوصيل</Badge>\n<Chip onRemove={remove}>قهوة</Chip>\n<Alert variant="danger">تعذّر إتمام الدفع.</Alert>'
  },
  feedback: {
    html: '<div class="rk-skeleton" style="height:20px;width:60%"></div>\n<div class="rk-skeleton rk-skeleton--text"></div>\n\n<div class="rk-empty">\n  <p class="rk-empty__title">لا توجد طلبات بعد</p>\n  <p class="rk-empty__text">ستظهر طلباتك هنا.</p>\n</div>\n\n<div class="rk-progress" role="progressbar"\n     aria-valuenow="65" aria-valuemin="0" aria-valuemax="100">\n  <div class="rk-progress__bar" style="width:65%"></div>\n</div>',
    react: 'import { Skeleton, EmptyState, ProgressBar } from "./react/Feedback.jsx";\n\n<Skeleton variant="title" />\n<EmptyState title="لا توجد طلبات بعد" />\n<ProgressBar value={65} />'
  },
  avatar: {
    html: '<span class="rk-avatar" role="img" aria-label="محمد أحمد">م</span>\n<span class="rk-avatar rk-avatar--lg rk-avatar--accent">س</span>\n\n<nav class="rk-breadcrumb" aria-label="مسار التنقل">\n  <a href="/">الرئيسية</a>\n  <span class="rk-sep" aria-hidden="true">‹</span>\n  <a href="/products">المنتجات</a>\n  <span class="rk-sep" aria-hidden="true">‹</span>\n  <span aria-current="page">قهوة عربية</span>\n</nav>',
    react: 'import { Avatar, Breadcrumb } from "./react/Avatar.jsx";\n\n<Avatar name="محمد أحمد" />\n<Breadcrumb items={[{ label: "الرئيسية", href: "/" },\n                    { label: "قهوة عربية" }]} />'
  },
  formatting: {
    html: '<script type="module">\nimport { RoeiaUI } from "./js/roeia-ui.js";\nRoeiaUI.formatNumber(1234567.89);\n// "١٬٢٣٤٬٥٦٧٫٨٩"\nRoeiaUI.formatCurrency(450, "SAR");\n// "٤٥٠٫٠٠ ر.س"\nRoeiaUI.relativeTimeAr(Date.now() - 3 * 3600e3);\n// "منذ ٣ ساعات"\nRoeiaUI.arabicPlural(11, {\n  few: "{n} منتجات", many: "{n} منتجاً",\n  one: "منتج واحد", two: "منتجان", other: "{n} منتج"\n}); // "{n} منتجاً"\nRoeiaUI.toHijri("2026-12-05").label;\n</script>',
    react: 'import { formatNumber, formatCurrency,\n         relativeTimeAr } from "./react/lib/format.js";\n\n<p>{formatCurrency(450, "SAR")}</p>\n<p>{relativeTimeAr(order.createdAt)}</p>'
  },
  tokens: {
    html: ':root {\n  --rk-navy: #0B1F4A;\n  --rk-magenta: #B4003A;\n  --rk-bg: #F7F8FC;\n  --rk-radius: 12px;\n  --rk-space-4: 16px;\n  --rk-text-base: 16px;\n}\n[data-theme="dark"] {\n  --rk-bg: #05070D;\n  --rk-surface: #0D1220;\n  --rk-ink: #F2F4F7;\n}',
    react: 'import tokens from "./react/lib/tokens.json";\n\n// tokens.colors.magenta === "#B4003A"\n// tokens.spacing[4] === "16px"'
  }
};
$$(".g-code[data-snippet]").forEach((box) => {
  const sn = SNIPPETS[box.getAttribute("data-snippet")];
  if (!sn) return;
  box.innerHTML =
    '<div class="g-code-bar" role="tablist" aria-label="أمثلة الكود">' +
    '<button class="g-code-tab" role="tab" type="button" aria-selected="true" data-lang="html">HTML</button>' +
    '<button class="g-code-tab" role="tab" type="button" aria-selected="false" data-lang="react">React</button>' +
    '<button class="rk-btn rk-btn--secondary rk-btn--sm g-copy-btn" type="button">نسخ الكود</button>' +
    "</div><pre><code></code></pre>";
  const codeEl = box.querySelector("code");
  let current = "html";
  const render = () => { codeEl.innerHTML = escapeHtml(sn[current]); };
  render();
  $$(".g-code-tab", box).forEach((tab) => {
    tab.addEventListener("click", () => {
      current = tab.getAttribute("data-lang");
      $$(".g-code-tab", box).forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      render();
    });
  });
  const copyBtn = box.querySelector(".g-copy-btn");
  copyBtn.addEventListener("click", () => {
    const done = () => {
      const old = copyBtn.textContent;
      copyBtn.textContent = "تم النسخ";
      copyBtn.setAttribute("data-copied", "true");
      setTimeout(() => { copyBtn.textContent = old; copyBtn.removeAttribute("data-copied"); }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(sn[current]).then(done, () => { fallbackCopy(sn[current]); done(); });
    } else { fallbackCopy(sn[current]); done(); }
  });
});
function fallbackCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); } catch (e) { /* clipboard unavailable */ }
  ta.remove();
}

/* ---------- Buttons demo ---------- */
const loadingBtn = $("#loadingBtn");
loadingBtn.addEventListener("click", () => {
  if (loadingBtn.disabled) return;
  const label = loadingBtn.textContent;
  loadingBtn.disabled = true;
  loadingBtn.setAttribute("aria-busy", "true");
  loadingBtn.innerHTML = '<span class="rk-spinner" aria-hidden="true"></span> جارٍ الإرسال…';
  setTimeout(() => {
    loadingBtn.disabled = false;
    loadingBtn.removeAttribute("aria-busy");
    loadingBtn.textContent = label;
    $("#buttonsOut").innerHTML = '<span class="ok">تم إرسال الطلب بنجاح</span> — عاد الزر إلى حالته الطبيعية.';
  }, 1400);
});

/* ---------- Fields demo ---------- */
const emailInput = $("#fEmail"), emailError = $("#fEmailError");
emailInput.addEventListener("blur", () => {
  const v = emailInput.value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  if (v && !valid) {
    emailInput.setAttribute("aria-invalid", "true");
    emailInput.removeAttribute("data-valid");
    emailError.hidden = false;
    $("#fieldsOut").innerHTML = '<span class="err">البريد غير صحيح</span> — ظهرت رسالة الخطأ وارتبطت بالحقل عبر aria-describedby.';
  } else {
    emailInput.removeAttribute("aria-invalid");
    emailError.hidden = true;
    if (v) {
      emailInput.setAttribute("data-valid", "true");
      $("#fieldsOut").innerHTML = '<span class="ok">البريد صحيح</span> — <bdi dir="ltr">' + escapeHtml(v) + "</bdi>";
    }
  }
});

/* ---------- PhoneInput (kit) ---------- */
const PHONE_HINTS = { SA: "٩ أرقام تبدأ بـ 5، بدون صفر", EG: "١١ رقماً يبدأ بـ 01" };
RK.initPhoneInput($("#phoneDemo"), {
  onChange: (r) => {
    const out = $("#phoneOut");
    if (!r.national) { out.innerHTML = ""; return; }
    out.innerHTML = r.valid
      ? '<span class="ok">رقم صحيح</span> — الصيغة الدولية: <bdi dir="ltr">' + r.e164 + "</bdi>"
      : '<span class="err">الرقم غير مكتمل أو غير صحيح</span> — ' + (PHONE_HINTS[r.country] || "تحقق من عدد الأرقام");
  }
});
$("#phoneCountry").addEventListener("change", (e) => {
  const cc = e.target.value;
  $("#phoneNumber").placeholder = cc === "EG" ? "01X XXXX XXXX" : cc === "SA" ? "5X XXX XXXX" : "رقم الجوال";
  $("#phoneHint").textContent = PHONE_HINTS[cc] || "أدخل الرقم الوطني بدون رمز الدولة";
});

/* ---------- CurrencyInput (kit) ---------- */
const currencyInput = $("#currencyAmount");
let currencyCode = "SAR", digitsMode = "arab", currencyCtl = null;
function initCurrency() {
  currencyCtl = RK.initCurrencyInput(currencyInput, {
    currency: currencyCode,
    digits: digitsMode,
    onChange: ({ value }) => {
      $("#currencyOut").innerHTML = value == null
        ? ""
        : "القيمة الرقمية: <bdi dir=\"ltr\">" + value + "</bdi> · بتنسيق العملة: <bdi>" + RK.formatCurrency(value, currencyCode) + "</bdi>";
    }
  });
}
initCurrency();
currencyCtl.setValue(12500);
$("#currencySelect").addEventListener("change", (e) => {
  currencyCode = e.target.value;
  $("#currencySuffix").textContent = RK.CURRENCIES[currencyCode].symbol;
  const v = currencyCtl.getValue();
  initCurrency();
  if (v != null) currencyCtl.setValue(v);
});
$("#digitsTabs").closest(".rk-tabs").addEventListener("rk:tabchange", (e) => {
  digitsMode = e.detail.tab.getAttribute("data-digits");
  $("#currencyDemo").setAttribute("data-digits", digitsMode);
  const v = currencyCtl.getValue();
  initCurrency();
  if (v != null) currencyCtl.setValue(v);
});

/* ---------- DatePicker (kit) ---------- */
const dp = RK.initDatePicker($("#datepickerDemo"), {
  onChange: ({ iso, hijriLabel }) => {
    const greg = RK.formatDate(new Date(iso + "T12:00:00Z"), { calendar: "gregory" });
    $("#datepickerOut").innerHTML =
      "التاريخ المختار — ميلادي: <bdi>" + greg + "</bdi> · هجري: <bdi>" + hijriLabel + "</bdi> · ISO: <bdi dir=\"ltr\">" + iso + "</bdi>";
  }
});
$("#dpToday").addEventListener("click", () => dp.setValue(RK.toISODate(new Date())));

/* ---------- DataTable (kit) ---------- */
$("#tableWrap").addEventListener("rk:tablechange", (e) => {
  const { page, pages, total } = e.detail;
  $("#datatableOut").innerHTML =
    "النتائج: <bdi>" + RK.toArabicDigits(total) + "</bdi> منتجاً — الصفحة <bdi>" + RK.toArabicDigits(page) + "</bdi> من <bdi>" + RK.toArabicDigits(pages) + "</bdi>";
});
RK.initDataTable($("#tableWrap"), { pageSize: 4 });
const tableSearch = $("#tableSearch");
tableSearch.addEventListener("input", () => { $("#tableSearchClear").hidden = !tableSearch.value; });
$("#tableSearchClear").addEventListener("click", () => {
  tableSearch.value = "";
  $("#tableSearchClear").hidden = true;
  tableSearch.dispatchEvent(new Event("input", { bubbles: true }));
  tableSearch.focus();
});

/* ---------- Pagination demo (kit) ---------- */
let demoPage = 4;
function renderDemoPagination() {
  RK.renderPagination($("#demoPagination"), {
    page: demoPage, pages: 12, digits: "arab",
    onPage: (p) => {
      demoPage = p;
      renderDemoPagination();
      $("#paginationOut").innerHTML = "أنت الآن في الصفحة <bdi>" + RK.toArabicDigits(p) + "</bdi> من <bdi>١٢</bdi>";
    }
  });
}
renderDemoPagination();
$("#paginationOut").innerHTML = "أنت الآن في الصفحة <bdi>٤</bdi> من <bdi>١٢</bdi>";

/* ---------- Modal result reporting (kit wires open/close/trap) ---------- */
$("#modalConfirm").addEventListener("click", () => {
  $("#modalOut").innerHTML = '<span class="err">تم حذف المنتج</span> — وعاد التركيز إلى زر الفتح.';
});
$("#modalCancel").addEventListener("click", () => {
  $("#modalOut").innerHTML = "أُلغي الحذف — وعاد التركيز إلى زر الفتح.";
});
$("#modalClose").addEventListener("click", () => {
  $("#modalOut").innerHTML = "أُغلقت النافذة — وعاد التركيز إلى زر الفتح.";
});

/* ---------- Toast (kit) ---------- */
const TOAST_MSGS = { success: "تم حفظ المنتج بنجاح", error: "حدث خطأ أثناء الحفظ، حاول مجدداً", info: "لديك ٣ إشعارات جديدة" };
$$("[data-toast]").forEach((btn) => {
  btn.addEventListener("click", () => RK.toast(TOAST_MSGS[btn.getAttribute("data-toast")], { type: btn.getAttribute("data-toast") }));
});

/* ---------- Stepper (kit) ---------- */
const STEP_LABELS = ["سلة التسوق", "بيانات التوصيل", "الدفع", "التأكيد"];
const stepper = RK.initStepper($("#demoStepper"), {
  current: 1,
  onChange: (step) => {
    $("#stepPrev").disabled = step === 1;
    $("#stepNext").disabled = step === STEP_LABELS.length;
    $("#stepperOut").innerHTML = "الخطوة الحالية: <bdi>" + STEP_LABELS[step - 1] + "</bdi> (" + RK.toArabicDigits(step) + " من " + RK.toArabicDigits(STEP_LABELS.length) + ")";
  }
});
$("#stepNext").addEventListener("click", () => stepper.next());
$("#stepPrev").addEventListener("click", () => stepper.prev());

/* ---------- Rating (kit) ---------- */
const RATING_LABELS = ["سيئ", "مقبول", "جيد", "جيد جداً", "ممتاز"];
RK.initRating($("#demoRating"), {
  value: 4,
  onChange: (v) => {
    $("#ratingOut").innerHTML = "تقييمك: <bdi>" + RK.toArabicDigits(v) + " من ٥</bdi> — " + RATING_LABELS[v - 1];
  }
});
$("#ratingOut").innerHTML = "تقييمك: <bdi>٤ من ٥</bdi> — جيد جداً";

/* ---------- Search demo (kit) ---------- */
const SEARCH_ITEMS = ["قهوة عربية فاخرة", "أحمد الشريف — عميل", "إبراهيم خليل — عميل", "تمر سكري", "شاي أخضر مغربي", "آمنة السعدي — عميلة", "عسل سدر طبيعي", "القاهرة", "الرياض", "الإسكندرية"];
function renderSearch(normalized, raw) {
  const hits = SEARCH_ITEMS.filter((i) => !normalized || RK.normalizeArabic(i).includes(normalized));
  $("#searchResults").innerHTML = hits.map((i) => "<li>" + escapeHtml(i) + "</li>").join("");
  $("#searchOut").innerHTML = normalized
    ? "وُجدت <bdi>" + RK.toArabicDigits(hits.length) + "</bdi> نتيجة لبحث «" + escapeHtml(raw) + "» بعد التطبيع العربي."
    : "اكتب للبحث — جرّب «قهوه» أو «احمد» بدون همزة.";
}
RK.initSearch($("#searchDemo"), { onSearch: renderSearch });
renderSearch("", "");
$("#searchInput").addEventListener("input", (e) => { $("#searchClear").hidden = !e.target.value; });

/* ---------- Toggles demo ---------- */
function renderToggles() {
  const notify = $("#notifyToggle").checked;
  const extras = $$('input[name="extras"]:checked').map((i) => i.value);
  const pay = ($('input[name="pay"]:checked') || {}).value;
  const extraLabels = { gift: "تغليف هدايا", card: "بطاقة إهداء", fast: "توصيل سريع" };
  const payLabels = { card: "بطاقة ائتمانية", cod: "الدفع عند الاستلام", wallet: "محفظة رقمية" };
  $("#togglesOut").innerHTML =
    "الإشعارات: <bdi>" + (notify ? "مفعّلة" : "متوقفة") + "</bdi> · الإضافات: <bdi>" +
    (extras.length ? extras.map((e) => extraLabels[e]).join("، ") : "لا شيء") +
    "</bdi> · الدفع: <bdi>" + payLabels[pay] + "</bdi>";
}
$$("#toggles input").forEach((i) => i.addEventListener("change", renderToggles));
renderToggles();

/* ---------- Chips & feedback ---------- */
$$("#chipRow .rk-chip button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const chip = btn.closest(".rk-chip");
    const label = chip.textContent.replace("×", "").trim();
    chip.remove();
    $("#badgesOut").innerHTML = "أُزيل مرشح «" + escapeHtml(label) + "» — تبقّى <bdi>" + RK.toArabicDigits($$("#chipRow .rk-chip").length) + "</bdi> مرشحاً.";
  });
});
$("#emptyCta").addEventListener("click", () => {
  document.getElementById("datatable").scrollIntoView({ behavior: "smooth" });
});
let progressTimer = null;
$("#progressBtn").addEventListener("click", () => {
  const bar = $("#demoProgress"), fill = bar.querySelector(".rk-progress__bar");
  let v = 0;
  clearInterval(progressTimer);
  $("#feedbackOut").innerHTML = "جارٍ رفع الملف…";
  progressTimer = setInterval(() => {
    v = Math.min(100, v + 5);
    fill.style.width = v + "%";
    bar.setAttribute("aria-valuenow", String(v));
    $("#progressLabel").textContent = "اكتمل الرفع بنسبة " + RK.toArabicDigits(v) + "٪";
    if (v >= 100) { clearInterval(progressTimer); $("#feedbackOut").innerHTML = '<span class="ok">اكتمل رفع الملف بنجاح</span>'; }
  }, 90);
});

/* ---------- Formatting playground (kit helpers) ---------- */
const PRODUCT_FORMS = {
  zero: "لا منتجات", one: "منتج واحد", two: "منتجان",
  few: "{n} منتجات", many: "{n} منتجاً", other: "{n} منتج"
};
function renderFormatting() {
  const n = parseFloat($("#fmtNumber").value) || 0;
  const count = Math.max(0, parseInt($("#fmtCount").value, 10) || 0);
  const minutes = +$("#fmtMinutes").value;
  $("#fmtMinutesLabel").textContent = "القيمة: " + RK.toArabicDigits(minutes) + " دقيقة";
  const eg = RK.formatNumber(n);
  const sa = RK.formatNumber(n, { locale: "ar-SA", digits: "latn" });
  const cur = RK.formatCurrency(n, "SAR");
  const pct = RK.formatNumber(0.256, { style: "percent", maximumFractionDigits: 1 });
  const rel = RK.relativeTimeAr(Date.now() - minutes * 60000);
  const plural = RK.arabicPlural(count, PRODUCT_FORMS).replace("{n}", RK.toArabicDigits(count));
  $("#formattingOut").innerHTML =
    "رقم بأرقام مشرقية (ar-EG): <bdi>" + eg + "</bdi><br>" +
    "رقم بأرقام غربية (ar-SA): <bdi>" + sa + "</bdi><br>" +
    "عملة: <bdi>" + cur + "</bdi> · نسبة: <bdi>" + pct + "</bdi><br>" +
    "وقت نسبي: <bdi>" + rel + "</bdi> · جمع: <bdi>" + plural + "</bdi> في السلة";
}
["fmtNumber", "fmtCount", "fmtMinutes"].forEach((id) => {
  document.getElementById(id).addEventListener("input", renderFormatting);
});
renderFormatting();

/* ---------- Tokens reference ---------- */
const COLOR_TOKENS = [
  ["--rk-navy", "كحلي أساسي"], ["--rk-navy-2", "كحلي ثانوي"], ["--rk-ink", "نص"],
  ["--rk-magenta", "أرجواني"], ["--rk-pink", "وردي"], ["--rk-bg", "خلفية"],
  ["--rk-surface", "سطح"], ["--rk-surface-2", "سطح ثانوي"], ["--rk-muted", "نص خافت"], ["--rk-border", "حدود"],
  ["--rk-success", "نجاح"], ["--rk-warning", "تحذير"], ["--rk-danger", "خطر"], ["--rk-info", "معلومة"]
];
const SPACE_TOKENS = [["--rk-space-1", 4], ["--rk-space-2", 8], ["--rk-space-3", 12], ["--rk-space-4", 16], ["--rk-space-5", 20], ["--rk-space-6", 24], ["--rk-space-8", 32], ["--rk-space-10", 40], ["--rk-space-12", 48]];
const RADIUS_TOKENS = [["--rk-radius-sm", "8px"], ["--rk-radius", "12px"], ["--rk-radius-lg", "16px"], ["--rk-radius-pill", "999px"]];
const TYPE_TOKENS = [["--rk-text-xs", "12px", "نص صغير جداً"], ["--rk-text-sm", "13px", "واجهة"], ["--rk-text-base", "16px", "نص أساسي"], ["--rk-text-lg", "18px", "كبير"], ["--rk-text-xl", "20px", "عنوان فرعي"], ["--rk-text-2xl", "24px", "عنوان"], ["--rk-text-3xl", "32px", "عنوان كبير"]];
function renderTokens() {
  const cs = getComputedStyle(root);
  $("#colorSwatches").innerHTML = COLOR_TOKENS.map((t) => {
    const val = cs.getPropertyValue(t[0]).trim() || "—";
    return '<div class="g-swatch"><div class="g-swatch-color" style="background:var(' + t[0] + ')"></div><div class="g-swatch-meta"><strong>' + t[1] + "</strong><code>" + t[0] + ": " + val + "</code></div></div>";
  }).join("");
  $("#spaceTable tbody").innerHTML = SPACE_TOKENS.map((t) =>
    "<tr><td><code>" + t[0] + "</code></td><td>" + RK.toArabicDigits(t[1]) + 'px</td><td><div class="g-space-bar" style="width:' + t[1] + 'px"></div></td></tr>'
  ).join("");
  $("#radiusTable tbody").innerHTML = RADIUS_TOKENS.map((t) =>
    "<tr><td><code>" + t[0] + "</code></td><td>" + t[1] + "</td></tr>"
  ).join("");
  $("#typeScale").innerHTML = TYPE_TOKENS.map((t) =>
    '<div class="g-type-sample" style="font-size:var(' + t[0] + ')">نص عربي ' + t[2] + ' <span style="font-size:12px;color:var(--rk-muted)">' + t[1] + "</span></div>"
  ).join("");
}
renderTokens();
