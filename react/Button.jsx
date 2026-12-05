import React from 'react';

export function Button({
  variant = 'primary',
  size,
  loading = false,
  disabled = false,
  block = false,
  icon = false,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  const cls = [
    'rk-btn',
    `rk-btn--${variant}`,
    size ? `rk-btn--${size}` : '',
    block ? 'rk-btn--block' : '',
    icon ? 'rk-btn--icon' : '',
    className,
  ].filter(Boolean).join(' ');
  return (
    <button type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading && <span className="rk-spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}

export default Button;
