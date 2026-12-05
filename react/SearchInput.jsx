import React, { useEffect, useRef, useState } from 'react';
import { normalizeArabic } from './lib/arabic.js';

/** Debounced search with clear button; onSearch(normalized, raw). */
export function SearchInput({ onSearch, wait = 250, placeholder = 'ابحث…', label = 'بحث', value: valueProp }) {
  const [value, setValue] = useState(valueProp ?? '');
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const fire = (raw) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onSearch?.(normalizeArabic(raw), raw), wait);
  };

  const handleChange = (e) => {
    setValue(e.target.value);
    fire(e.target.value);
  };

  const clear = () => {
    setValue('');
    fire('');
  };

  return (
    <div className="rk-search">
      <span className="rk-search__icon" aria-hidden="true">⌕</span>
      <input
        className="rk-input"
        type="search"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        aria-label={label}
      />
      {value && (
        <button type="button" className="rk-search__clear" aria-label="مسح البحث" onClick={clear}>×</button>
      )}
    </div>
  );
}

export default SearchInput;
