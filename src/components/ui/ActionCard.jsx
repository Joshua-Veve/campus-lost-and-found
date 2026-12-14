import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Icon } from '../Icons';

export function ActionCard({ to, icon, title, description, hint }) {
  return (
    <Link to={to} className="card card--interactive action-card">
      <div className="icon-tile">
        <Icon name={icon} size={22} />
      </div>
      <div className="action-card__body">
        <h3 className="action-card__title">{title}</h3>
        <p className="action-card__desc">{description}</p>
        {hint && <span className="action-card__hint">{hint}</span>}
      </div>
      <span className="action-card__arrow" aria-hidden="true">
        <ArrowRight size={20} strokeWidth={2} />
      </span>
    </Link>
  );
}
