import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import '@/styles/components/modal.css';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function Modal({
  isOpen,
  onClose,
  title = '',
  description = '',
  size = 'medium',
  closeOnBackdrop = true,
  footer = null,
  children,
}) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialogEl = dialogRef.current;
    const focusables = dialogEl ? Array.from(dialogEl.querySelectorAll(FOCUSABLE_SELECTOR)) : [];
    if (focusables.length > 0) {
      focusables[0].focus();
    } else if (dialogEl) {
      dialogEl.focus();
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose?.();
        return;
      }

      if (event.key === 'Tab' && dialogEl) {
        const items = Array.from(dialogEl.querySelectorAll(FOCUSABLE_SELECTOR));
        if (items.length === 0) {
          event.preventDefault();
          return;
        }
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleBackdropClick = (event) => {
    if (closeOnBackdrop && event.target === event.currentTarget) {
      onClose?.();
    }
  };

  return createPortal(
    <div className="elms-modal-backdrop" onMouseDown={handleBackdropClick}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={['elms-modal', `elms-modal--${size}`].join(' ')}
      >
        <header className="elms-modal__header">
          <div className="elms-modal__heading">
            {title && <h2 id={titleId} className="elms-modal__title">{title}</h2>}
            {description && (
              <p id={descriptionId} className="elms-modal__description">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="elms-modal__close"
            aria-label="Close dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        <div className="elms-modal__body">{children}</div>
        {footer && <footer className="elms-modal__footer">{footer}</footer>}
      </div>
    </div>,
    document.body
  );
}

export default Modal;
