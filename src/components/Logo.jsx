import { Search } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * Institution Logo Component
 * Replace the <span className="logo-mark"> icon below with an <img> of your
 * university crest or wordmark to customize branding across Header and Auth.
 */
export function Logo({ to = '/', size = 'md' }) {
  const content = (
    <>
      <span className={`logo-mark logo-mark--${size}`} aria-hidden="true">
        <Search size={size === 'lg' ? 22 : 18} strokeWidth={2.2} />
      </span>
      <span className="logo-text">Campus Lost &amp; Found</span>
    </>
  );

  if (!to) {
    return <div className="brand-link brand-link--static">{content}</div>;
  }

  return (
    <Link to={to} className="brand-link">
      {content}
    </Link>
  );
}
