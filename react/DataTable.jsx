import React, { useMemo, useState } from 'react';
import { sortRows, filterRows, paginateRows } from './lib/format.js';
import { Pagination } from './Pagination.jsx';
import { SearchInput } from './SearchInput.jsx';

/**
 * RTL data table: Arabic-collation sorting, normalized search, pagination.
 * columns: [{ key, label, sortable?, render? }]; rows: array of objects.
 */
export function DataTable({
  columns,
  rows,
  pageSize = 10,
  searchable = true,
  selectable = false,
  digits = 'arab',
  emptyTitle = 'لا توجد نتائج',
  onSelectionChange,
}) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState({ key: null, dir: 'asc' });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(() => new Set());

  const processed = useMemo(() => {
    let out = filterRows(rows, query, columns.map((c) => c.key));
    if (sort.key) out = sortRows(out, sort.key, { dir: sort.dir });
    return out;
  }, [rows, query, sort, columns]);

  const { rows: pageRows, pages } = paginateRows(processed, page, pageSize);

  const toggleSort = (key) => {
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
    setPage(1);
  };

  const toggleRow = (row, idx) => {
    const id = row.id ?? idx;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      onSelectionChange?.([...next]);
      return next;
    });
  };

  return (
    <div>
      {searchable && (
        <div className="rk-table-toolbar">
          <SearchInput
            placeholder="ابحث… (يتجاهل الهمزات والتشكيل)"
            onSearch={(_normalized, raw) => { setQuery(raw); setPage(1); }}
          />
        </div>
      )}
      <div className="rk-table-wrap">
        <table className="rk-table">
          <thead>
            <tr>
              {selectable && <th scope="col"><span className="rk-visually-hidden">تحديد</span></th>}
              {columns.map((col) => {
                const sorted = sort.key === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    data-sort={col.sortable === false ? undefined : ''}
                    aria-sort={sorted ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                    tabIndex={col.sortable === false ? undefined : 0}
                    onClick={col.sortable === false ? undefined : () => toggleSort(col.key)}
                    onKeyDown={col.sortable === false ? undefined : (e) => {
                      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleSort(col.key); }
                    }}
                  >
                    {col.label}
                    {col.sortable !== false && (
                      <span className="rk-sort-ind" aria-hidden="true">{sorted ? (sort.dir === 'asc' ? '↑' : '↓') : '↕'}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)}>
                  <div className="rk-empty">
                    <div className="rk-empty__title">{emptyTitle}</div>
                    <p className="rk-empty__text">جرّب تعديل كلمة البحث.</p>
                  </div>
                </td>
              </tr>
            ) : pageRows.map((row, i) => (
              <tr key={row.id ?? i}>
                {selectable && (
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`تحديد الصف ${i + 1}`}
                      checked={selected.has(row.id ?? i)}
                      onChange={() => toggleRow(row, i)}
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td key={col.key}>{col.render ? col.render(row) : String(row[col.key] ?? '')}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ marginBlockStart: 12 }}>
        <Pagination page={Math.min(page, pages)} pages={pages} digits={digits} onPage={setPage} />
      </div>
    </div>
  );
}

export default DataTable;
