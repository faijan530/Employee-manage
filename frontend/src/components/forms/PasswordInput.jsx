import { forwardRef, useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import '@/styles/components/input.css';
import '@/styles/components/passwordInput.css';

const PasswordInput = forwardRef(function PasswordInput(
  {
    id,
    label,
    placeholder = 'Enter password',
    helperText = '',
    error = '',
    required = false,
    disabled = false,
    className = '',
    ...rest
  },
  ref
) {
  const [visible, setVisible] = useState(false);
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
      <div className="elms-password-wrap">
        <input
          ref={ref}
          id={inputId}
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={[
            'elms-input',
            'elms-password-wrap__input',
            error ? 'elms-input--error' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => setVisible((prev) => !prev)}
          className="elms-password-toggle"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
        </button>
      </div>
      {error ? (
        <p id={errorId} className="elms-field__error" role="alert">{error}</p>
      ) : (
        helperText && <p id={helperId} className="elms-field__helper">{helperText}</p>
      )}
    </div>
  );
});

export default PasswordInput;
