import React, { useId, useState } from 'react';
import { COUNTRIES, validatePhone } from './lib/format.js';
import { toArabicDigits } from './lib/arabic.js';

/**
 * Arab phone input: country select + LTR number field, formats as-you-type,
 * validates and emits E.164 via onChange(result).
 */
export function PhoneInput({
  country: countryProp = 'SA',
  value,
  onChange,
  onCountryChange,
  label = 'رقم الجوال',
  error,
  required = false,
}) {
  const [country, setCountry] = useState(countryProp);
  const [internal, setInternal] = useState('');
  const id = useId().replace(/:/g, '');
  const inputId = `rk-phone-${id}`;
  const result = validatePhone(value ?? internal, country);
  const shownError = error || (result.formatted && !result.valid ? 'رقم جوال غير صحيح' : '');

  const handleInput = (e) => {
    const r = validatePhone(e.target.value, country);
    if (value === undefined) setInternal(r.formatted);
    onChange?.(r);
  };
  const handleCountry = (e) => {
    setCountry(e.target.value);
    onCountryChange?.(e.target.value);
    const r = validatePhone(value ?? internal, e.target.value);
    if (value === undefined) setInternal(r.formatted);
    onChange?.(r);
  };

  return (
    <div className="rk-field">
      {label && <label htmlFor={inputId}>{label}{required && <span aria-hidden="true"> *</span>}</label>}
      <div className="rk-phone-input">
        <span className="rk-select-wrap">
          <select className="rk-select" value={country} onChange={handleCountry} aria-label="الدولة">
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>{c.name} +{toArabicDigits(c.dial)}</option>
            ))}
          </select>
        </span>
        <input
          id={inputId}
          className="rk-input"
          dir="ltr"
          inputMode="tel"
          autoComplete="tel-national"
          value={value !== undefined ? result.formatted : internal}
          onChange={handleInput}
          aria-invalid={shownError ? true : undefined}
          aria-describedby={shownError ? `${inputId}-error` : undefined}
          placeholder={country === 'EG' ? '010 1234 5678' : '55 123 4567'}
        />
      </div>
      {shownError && <span className="rk-error" id={`${inputId}-error`} role="alert">{shownError}</span>}
    </div>
  );
}

export default PhoneInput;
