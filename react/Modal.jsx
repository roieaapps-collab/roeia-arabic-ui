import React, { useEffect, useRef } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Modal with focus trap, Esc to close, and focus return. */
export function Modal({ open, onClose, title, children, footer }) {
  const dialogRef = useRef(null);
  const returnFocusRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    returnFocusRef.current = typeof document !== 'undefined' ? document.activeElement : null;
    const dialog = dialogRef.current;
    const items = () => [...(dialog?.querySelectorAll(FOCUSABLE) ?? [])];
    (items()[0] || dialog)?.focus?.();
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose?.(); return; }
      if (e.key !== 'Tab') return;
      const els = items();
      if (!els.length) { e.preventDefault(); return; }
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      returnFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="rk-modal-backdrop"
      data-open="true"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div className="rk-modal" role="dialog" aria-modal="true" aria-label={title} ref={dialogRef} tabIndex={-1}>
        <div className="rk-modal__header">
          <span className="rk-modal__title">{title}</span>
          <button type="button" className="rk-modal__close" aria-label="إغلاق" onClick={onClose}>×</button>
        </div>
        <div>{children}</div>
        {footer && <div className="rk-modal__footer">{footer}</div>}
      </div>
    </div>
  );
}

export default Modal;
