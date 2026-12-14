import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatLocation } from '../../constants/locations';
import { formatItemDate, getFirstName } from '../../utils/errorMessages';

export function HighlightCard({ item }) {
  if (!item) return null;

  return (
    <Link to={`/items/${item.id}`} className="card card--interactive highlight-card">
      <div className="highlight-card__top">
        <span className="status-badge status-badge--found">
          <span className="status-badge__dot" aria-hidden="true" />
          <span>Latest found item</span>
        </span>
        <span className="highlight-card__cta">
          <span>View details</span>
          <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
        </span>
      </div>

      <h3 className="highlight-card__title">{item.title}</h3>

      <p className="highlight-card__meta">
        <span>
          <MapPin size={15} aria-hidden="true" />
          <span>{formatLocation(item)}</span>
        </span>
        <span>
          <Calendar size={15} aria-hidden="true" />
          <span>{formatItemDate(item.date)}</span>
        </span>
        <span>Posted by {getFirstName(item.ownerName)}</span>
      </p>
    </Link>
  );
}
