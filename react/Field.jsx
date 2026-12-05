import React, { useId } from 'react';

/** Label + hint + error wrapper with aria-describedby / aria-invalid wiring. */
export function Field({ label, hint, error, required = false, children, id: idProp }) {
  const autoId = useId().replace(/:/g, '');
  const id = idProp || `rk-field-${autoId}`;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;
  const child = React.isValidElement(children)
    ? React.cloneElement(children, {
        id: children.props.id || id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : children.props['aria-invalid'],
        'aria-required': required || undefined,
      })
    : children;
  return (
    <div className="rk-field">
      {label && (
        <label htmlFor={id}>
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </label>
      )}
      {child}
      {hint && !error && <span className="rk-hint" id={hintId}>{hint}</span>}
      {error && <span className="rk-error" id={errorId} role="alert">{error}</span>}
    </div>
  );
}

export function Input({ className = '', ...rest }) {
  return <input className={`rk-input ${className}`.trim()} {...rest} />;
}

export function Textarea({ className = '', ...rest }) {
  return <textarea className={`rk-textarea ${className}`.trim()} {...rest} />;
}

export function Select({ className = '', children, ...rest }) {
  return (
    <span className="rk-select-wrap">
      <select className={`rk-select ${className}`.trim()} {...rest}>{children}</select>
    </span>
  );
}

export default Field;
