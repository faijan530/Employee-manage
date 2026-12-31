import { Search, X } from 'lucide-react';
import '@/styles/components/searchBar.css';

function SearchBar({
  value = '',
  onChange,
  placeholder = 'Search...',
  label = 'Search',
  className = '',
}) {
  return (
    <div className={['elms-search-bar', className].filter(Boolean).join(' ')}>
      <Search size={16} className="elms-search-bar__icon" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="elms-search-bar__input"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange?.('')}
          className="elms-search-bar__clear"
          aria-label="Clear search"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default SearchBar;
