import { forwardRef, useId } from 'react';
import '@/styles/components/input.css';
import '@/styles/components/textarea.css';

const Textarea = forwardRef(function Textarea(
  {
    id,
    label,
    placeholder = '',
    rows = 3,
    helperText = '',
    error = '',
    required = false,
    disabled = false,
    readOnly = false,
    className = '',
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const helperId = `${textareaId}-helper`;
  const errorId = `${textareaId}-error`;
  const describedBy = error ? errorId : helperText ? helperId : undefined;

  return (
    <div className={['elms-field', className].filter(Boolean).join(' ')}>
      {label && (
        <label htmlFor={textareaId} className="elms-field__label">
          {label}
          {required && <span className="elms-field__required" aria-hidden="true">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={['elms-textarea', error ? 'elms-textarea--error' : ''].filter(Boolean).join(' ')}
        {...rest}
      />
      {error ? (
        <p id={errorId} className="elms-field__error" role="alert">{error}</p>
      ) : (
        helperText && <p id={helperId} className="elms-field__helper">{helperText}</p>
      )}
    </div>
  );
});

export default Textarea;
