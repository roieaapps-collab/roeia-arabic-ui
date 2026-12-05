import React, { useRef, useState } from 'react';
import { toArabicDigits } from './lib/arabic.js';

/** Star rating; fills from inline-start (RTL-correct). Arrow keys move. */
export function Rating({ value: valueProp, defaultValue = 0, max = 5, readonly = false, onChange }) {
  const [internal, setInternal] = useState(defaultValue);
  const value = valueProp !== undefined ? valueProp : internal;
  const refs = useRef([]);

  const set = (v, focus = false) => {
    const next = Math.min(max, Math.max(1, v));
    setInternal(next);
    onChange?.(next);
    if (focus) refs.current[next - 1]?.focus();
  };

  const onKeyDown = (e) => {
    if (readonly) return;
    const rtl = typeof document === 'undefined' || document.documentElement.dir !== 'ltr';
    if (e.key === 'ArrowRight') { e.preventDefault(); set(rtl ? value - 1 : value + 1, true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); set(rtl ? value + 1 : value - 1, true); }
  };

  return (
    <div
      className={`rk-rating ${readonly ? 'rk-rating--readonly' : ''}`.trim()}
      role="radiogroup"
      aria-label="التقييم"
      onKeyDown={onKeyDown}
    >
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          ref={(el) => { refs.current[n - 1] = el; }}
          type="button"
          role="radio"
          aria-checked={n === value}
          aria-label={`${toArabicDigits(n)} من ${toArabicDigits(max)}`}
          data-filled={String(n <= value)}
          tabIndex={n === Math.max(1, value) ? 0 : -1}
          onClick={() => { if (!readonly) set(n); }}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default Rating;
