import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Button({
  children,
  variant = 'primary',
  compact = false,
  fullMobile = false,
  showArrow = false,
  to = null,
  className = '',
  type = 'button',
  ...rest
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    compact ? 'btn-compact' : '',
    fullMobile ? 'btn-cta-mobile' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const inner = (
    <>
      {children}
      {showArrow && <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {inner}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...rest}>
      {inner}
    </button>
  );
}
