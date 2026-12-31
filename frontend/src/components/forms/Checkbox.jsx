import { forwardRef, useId } from 'react';
import '@/styles/components/input.css';
import '@/styles/components/checkbox.css';

const Checkbox = forwardRef(function Checkbox(
  {
    id,
    label,
    helperText = '',
    error = '',
    disabled = false,
    className = '',
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const checkboxId = id || generatedId;
  const errorId = `${checkboxId}-error`;

  return (
    <div className={['elms-checkbox-group', className].filter(Boolean).join(' ')}>
      <label
        htmlFor={checkboxId}
        className={['elms-checkbox-label', disabled ? 'elms-checkbox-label--disabled' : '']
          .filter(Boolean)
          .join(' ')}
      >
        <input
          ref={ref}
          id={checkboxId}
          type="checkbox"
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          className="elms-checkbox"
          {...rest}
        />
        <span className="elms-checkbox__text">
          <span>{label}</span>
          {helperText && <span className="elms-checkbox__helper">{helperText}</span>}
        </span>
      </label>
      {error && (
        <p id={errorId} className="elms-field__error" role="alert">{error}</p>
      )}
    </div>
  );
});

export default Checkbox;
