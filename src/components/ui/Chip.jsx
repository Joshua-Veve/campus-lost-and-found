export function Chip({ selected = false, children, className = '', ...rest }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`chip ${selected ? 'is-selected' : ''} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}
