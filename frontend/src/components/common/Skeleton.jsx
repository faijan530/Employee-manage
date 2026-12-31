import '@/styles/components/skeleton.css';

function Skeleton({ variant = 'text', count = 1, className = '' }) {
  const classes = ['elms-skeleton', `elms-skeleton--${variant}`, className].filter(Boolean).join(' ');

  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <span key={index} className={classes} aria-hidden="true" />
      ))}
    </>
  );
}

export default Skeleton;
