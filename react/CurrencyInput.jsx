import React, { useId, useState } from 'react';
import { CURRENCIES, formatCurrencyInput, parseCurrency } from './lib/format.js';

/**
 * Currency input: thousands grouping, Arabic-Indic or Latin digits,
 * currency suffix, parses back to a number via onChange({value, formatted}).
 */
export function CurrencyInput({
  currency = 'SAR',
  digits = 'arab',
  value,
  onChange,
  label = 'المبلغ',
  error,
  required = false,
}) {
  const meta = CURRENCIES[currency] ?? CURRENCIES.SAR;
  const [text, setText] = useState(() => (value != null ? formatCurrencyInput(value, { digits, decimals: meta.decimals }) : ''));
  const [focused, setFocused] = useState(false);
  const id = useId().replace(/:/g, '');
  const inputId = `rk-currency-${id}`;
  const shownValue = value !== undefined && !focused
    ? formatCurrencyInput(value, { digits, decimals: meta.decimals })
    : text;

  const emit = (raw, format) => {
    const parsed = parseCurrency(raw);
    const shown = format && !Number.isNaN(parsed)
      ? formatCurrencyInput(parsed, { digits, decimals: meta.decimals })
      : raw;
    setText(shown);
    onChange?.({ value: Number.isNaN(parsed) ? null : parsed, formatted: shown, currency });
  };

  return (
    <div className="rk-field">
      {label && <label htmlFor={inputId}>{label}{required && <span aria-hidden="true"> *</span>}</label>}
      <div className="rk-currency-input">
        <input
          id={inputId}
          className="rk-input"
          inputMode="decimal"
          data-digits={digits}
          value={shownValue}
          onChange={(e) => emit(e.target.value, false)}
          onFocus={() => setFocused(true)}
          onBlur={(e) => { setFocused(false); emit(e.target.value, true); }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : undefined}
          placeholder={digits === 'arab' ? '٠٫٠٠' : '0.00'}
        />
        <span className="rk-currency-suffix" aria-hidden="true">{meta.symbol}</span>
      </div>
      {error && <span className="rk-error" id={`${inputId}-error`} role="alert">{error}</span>}
    </div>
  );
}

export default CurrencyInput;
