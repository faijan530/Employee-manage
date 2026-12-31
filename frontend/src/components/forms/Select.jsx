import { forwardRef, useId } from 'react';
import { ChevronDown } from 'lucide-react';
import '@/styles/components/input.css';
import '@/styles/components/select.css';

const Select = forwardRef(function Select(
  {
    id,
    label,
    options = [],
    placeholder = '',
    helperText = '',
    error = '',
    required = false,
    disabled = false,
    className = '',
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const helperId = `${selectId}-helper`;
  const errorId = `${selectId}-error`;
  const describedBy = error ? errorId : helperText ? helperId : undefined;

  return (
    <div className={['elms-field', className].filter(Boolean).join(' ')}>
      {label && (
        <label htmlFor={selectId} className="elms-field__label">
          {label}
          {required && <span className="elms-field__required" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="elms-select-wrap">
        <select
          ref={ref}
          id={selectId}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={['elms-select', error ? 'elms-select--error' : ''].filter(Boolean).join(' ')}
          {...rest}
        >
          {placeholder && (
            <option value="">{placeholder}</option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="elms-select__chevron" aria-hidden="true" />
      </div>
      {error ? (
        <p id={errorId} className="elms-field__error" role="alert">{error}</p>
      ) : (
        helperText && <p id={helperId} className="elms-field__helper">{helperText}</p>
      )}
    </div>
  );
});

export default Select;
