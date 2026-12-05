import React, { useMemo, useRef, useState } from 'react';
import { buildCalendarGrid, shiftMonth, toHijri, toISODate, formatDate } from './lib/format.js';
import { toArabicDigits } from './lib/arabic.js';

const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

/**
 * Dual Hijri/Gregorian date picker (tabular Hijri grid math).
 * onChange({ iso, hijri, hijriLabel, calendar }). Keyboard: arrows move by
 * day with RTL inversion, PageUp/PageDown by month, Enter selects.
 */
export function DatePicker({ value, onChange, calendar: calendarProp = 'gregory' }) {
  const todayISO = toISODate(new Date());
  const [mode, setMode] = useState(calendarProp);
  const [selected, setSelected] = useState(value || null);
  const [focusISO, setFocusISO] = useState(value || todayISO);
  const [view, setView] = useState(() => viewFor(value || todayISO, calendarProp));
  const gridRef = useRef(null);

  function viewFor(iso, cal) {
    const d = new Date(`${iso}T12:00:00Z`);
    if (cal === 'hijri') { const h = toHijri(d); return { year: h.year, month: h.month }; }
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
  }

  const grid = useMemo(
    () => buildCalendarGrid({ year: view.year, month: view.month, calendar: mode }),
    [view, mode],
  );

  const emit = (iso) => {
    const h = toHijri(new Date(`${iso}T12:00:00Z`));
    onChange?.({ iso, hijri: h, hijriLabel: h.label, calendar: mode });
  };

  const pick = (iso) => {
    setSelected(iso);
    setFocusISO(iso);
    emit(iso);
  };

  const moveFocus = (deltaDays) => {
    const d = new Date(`${focusISO}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + deltaDays);
    const iso = toISODate(d);
    setFocusISO(iso);
    setView(viewFor(iso, mode));
    requestAnimationFrame(() => gridRef.current?.querySelector(`[data-iso="${iso}"]`)?.focus());
  };

  const onKeyDown = (e) => {
    const rtl = typeof document === 'undefined' || document.documentElement.dir !== 'ltr';
    if (e.key === 'ArrowRight') { e.preventDefault(); moveFocus(rtl ? -1 : 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); moveFocus(rtl ? 1 : -1); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); moveFocus(7); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveFocus(-7); }
    else if (e.key === 'PageDown') { e.preventDefault(); setView((v) => shiftMonth(v.year, v.month, 1)); }
    else if (e.key === 'PageUp') { e.preventDefault(); setView((v) => shiftMonth(v.year, v.month, -1)); }
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset?.iso) {
      e.preventDefault();
      pick(e.target.dataset.iso);
    }
  };

  const switchMode = (cal) => {
    setMode(cal);
    setView(viewFor(focusISO, cal));
  };

  return (
    <div className="rk-datepicker">
      <div className="rk-datepicker__panel" role="group" aria-label="اختيار التاريخ">
        <div className="rk-datepicker__cal-toggle" role="group" aria-label="نوع التقويم">
          <button type="button" aria-pressed={mode === 'gregory'} onClick={() => switchMode('gregory')}>ميلادي</button>
          <button type="button" aria-pressed={mode === 'hijri'} onClick={() => switchMode('hijri')}>هجري</button>
        </div>
        <div className="rk-datepicker__head">
          <button type="button" className="rk-datepicker__nav" aria-label="الشهر السابق" onClick={() => setView((v) => shiftMonth(v.year, v.month, -1))}>›</button>
          <span className="rk-datepicker__title" aria-live="polite">{grid.title}</span>
          <button type="button" className="rk-datepicker__nav" aria-label="الشهر التالي" onClick={() => setView((v) => shiftMonth(v.year, v.month, 1))}>‹</button>
        </div>
        <div className="rk-datepicker__weekdays" aria-hidden="true">
          {WEEKDAYS.map((d) => <span key={d}>{d.slice(0, 4)}</span>)}
        </div>
        <div className="rk-datepicker__grid" role="grid" ref={gridRef} onKeyDown={onKeyDown}>
          {grid.cells.map((cell) => (
            <button
              key={cell.iso}
              type="button"
              role="gridcell"
              className="rk-datepicker__day"
              data-iso={cell.iso}
              data-outside={String(!cell.inMonth)}
              data-today={cell.iso === todayISO ? 'true' : undefined}
              aria-selected={cell.iso === selected}
              aria-label={`${cell.iso} — ${cell.hijri.label}`}
              tabIndex={cell.iso === focusISO ? 0 : -1}
              onClick={() => pick(cell.iso)}
            >
              <span>{toArabicDigits(cell.day)}</span>
              <span className="rk-day-sub">{toArabicDigits(mode === 'hijri' ? cell.gregorianDay : cell.hijri.day)}</span>
            </button>
          ))}
        </div>
        <div className="rk-datepicker__foot">
          {selected
            ? `${formatDate(new Date(`${selected}T12:00:00Z`), { calendar: 'gregory' })} — ${toHijri(new Date(`${selected}T12:00:00Z`)).label}`
            : 'اختر يوماً'}
        </div>
      </div>
    </div>
  );
}

export default DatePicker;
