import '@/styles/components/card.css';

function Card({
  title = '',
  description = '',
  actions = null,
  footer = null,
  children,
  className = '',
}) {
  const hasHeader = title || description || actions;

  return (
    <section className={['elms-card', className].filter(Boolean).join(' ')}>
      {hasHeader && (
        <header className="elms-card__header">
          <div className="elms-card__heading">
            {title && <h3 className="elms-card__title">{title}</h3>}
            {description && <p className="elms-card__description">{description}</p>}
          </div>
          {actions && <div className="elms-card__actions">{actions}</div>}
        </header>
      )}
      <div className="elms-card__body">{children}</div>
      {footer && <footer className="elms-card__footer">{footer}</footer>}
    </section>
  );
}

export default Card;
