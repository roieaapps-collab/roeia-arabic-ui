import React from 'react';

export function Toggle({ label, checked, onChange, disabled = false, ...rest }) {
  return (
    <label className="rk-toggle">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked, e)}
        {...rest}
      />
      {label && <span>{label}</span>}
    </label>
  );
}

export function Checkbox({ label, checked, onChange, disabled = false, ...rest }) {
  return (
    <label className="rk-checkbox">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked, e)}
        {...rest}
      />
      {label && <span>{label}</span>}
    </label>
  );
}

export function Radio({ label, checked, onChange, disabled = false, ...rest }) {
  return (
    <label className="rk-radio">
      <input
        type="radio"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked, e)}
        {...rest}
      />
      {label && <span>{label}</span>}
    </label>
  );
}

export default Toggle;
