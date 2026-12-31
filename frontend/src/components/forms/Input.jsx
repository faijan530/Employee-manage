import { forwardRef, useId } from 'react';
import '@/styles/components/input.css';

const Input = forwardRef(function Input(
  {
    id,
    label,
    type = 'text',
    placeholder = '',
    helperText = '',
    error = '',
    required = false,
    disabled = false,
    readOnly = false,
    leftIcon = null,
    className = '',
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;
  const describedBy = error ? errorId : helperText ? helperId : undefined;

  return (
    <div className={['elms-field', className].filter(Boolean).join(' ')}>
      {label && (
        <label htmlFor={inputId} className="elms-field__label">
          {label}
          {required && <span className="elms-field__required" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="elms-input-wrap">
        {leftIcon && (
          <span className="elms-input-wrap__icon" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          type={type}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={[
            'elms-input',
            leftIcon ? 'elms-input--with-icon' : '',
            error ? 'elms-input--error' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        />
      </div>
      {error ? (
        <p id={errorId} className="elms-field__error" role="alert">{error}</p>
      ) : (
        helperText && <p id={helperId} className="elms-field__helper">{helperText}</p>
      )}
    </div>
  );
});

export default Input;
