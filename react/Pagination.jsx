import React from 'react';
import { paginationWindow } from './lib/format.js';
import { formatNumber } from './lib/arabic.js';

export function Pagination({ page = 1, pages = 1, digits = 'arab', onPage, className = '' }) {
  const items = paginationWindow(page, pages);
  return (
    <nav className={`rk-pagination ${className}`.trim()} aria-label="التنقل بين الصفحات">
      <button type="button" disabled={page <= 1} aria-label="الصفحة السابقة" onClick={() => onPage?.(page - 1)}>›</button>
      {items.map((item, i) => (item === '…' ? (
        <span key={`e-${i}`} className="rk-page-ellipsis" aria-hidden="true">…</span>
      ) : (
        <button
          key={item}
          type="button"
          aria-current={item === page ? 'page' : undefined}
          aria-label={`صفحة ${item}`}
          onClick={() => onPage?.(item)}
        >
          {formatNumber(item, { digits, maximumFractionDigits: 0 })}
        </button>
      )))}
      <button type="button" disabled={page >= pages} aria-label="الصفحة التالية" onClick={() => onPage?.(page + 1)}>‹</button>
    </nav>
  );
}

export default Pagination;
