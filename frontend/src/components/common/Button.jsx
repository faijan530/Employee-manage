import { Loader2 } from 'lucide-react';
import '@/styles/components/button.css';

function Button({
  children,
  variant = 'primary',
  size = 'medium',
  type = 'button',
  disabled = false,
  loading = false,
  leftIcon = null,
  rightIcon = null,
  fullWidth = false,
  onClick,
  className = '',
  ...rest
}) {
  const isDisabled = disabled || loading;
  const classes = [
    'elms-btn',
    `elms-btn--${variant}`,
    `elms-btn--${size}`,
    fullWidth ? 'elms-btn--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onClick={loading ? undefined : onClick}
      className={classes}
      {...rest}
    >
      {loading ? <Loader2 className="elms-btn__spinner" aria-hidden="true" /> : leftIcon}
      <span>{children}</span>
      {!loading && rightIcon}
    </button>
  );
}

export default Button;
