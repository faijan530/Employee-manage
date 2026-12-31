import { useState } from 'react';
import '@/styles/components/avatar.css';

function getInitials(name) {
  if (!name) return '?';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function Avatar({ name = '', src = '', alt, size = 'medium', className = '' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(src) && !imgFailed;
  const classes = ['elms-avatar', `elms-avatar--${size}`, className].filter(Boolean).join(' ');

  return (
    <span className={classes} aria-label={alt || name || 'User avatar'}>
      {showImage ? (
        <img
          src={src}
          alt={alt || name}
          className="elms-avatar__img"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </span>
  );
}

export default Avatar;
