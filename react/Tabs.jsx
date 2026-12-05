import React, { useId, useRef, useState } from 'react';

/** Pill tabs with roving tabindex and RTL-aware arrow navigation. */
export function Tabs({ tabs, active: activeProp, onChange, label = 'التبويبات' }) {
  const [internal, setInternal] = useState(0);
  const active = activeProp ?? internal;
  const baseId = useId().replace(/:/g, '');
  const tabRefs = useRef([]);

  const select = (idx, focus = false) => {
    if (activeProp === undefined) setInternal(idx);
    onChange?.(idx, tabs[idx]);
    if (focus) tabRefs.current[idx]?.focus();
  };

  const onKeyDown = (e, i) => {
    const rtl = typeof document !== 'undefined' && document.documentElement.dir !== 'ltr';
    let next = null;
    if (e.key === 'ArrowRight') next = rtl ? i - 1 : i + 1;
    else if (e.key === 'ArrowLeft') next = rtl ? i + 1 : i - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next != null) {
      e.preventDefault();
      select((next + tabs.length) % tabs.length, true);
    }
  };

  return (
    <div className="rk-tabs">
      <div role="tablist" aria-label={label}>
        {tabs.map((tab, i) => (
          <button
            key={tab.id ?? i}
            ref={(el) => { tabRefs.current[i] = el; }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${baseId}-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab, i) => (
        <div
          key={tab.id ?? i}
          role="tabpanel"
          id={`${baseId}-panel-${i}`}
          aria-labelledby={`${baseId}-tab-${i}`}
          hidden={i !== active}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}

export default Tabs;
