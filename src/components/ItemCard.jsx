import { Link } from 'react-router-dom';
import { getCategoryById } from '../constants/campusData';
import { formatLocation } from '../constants/locations';
import { formatItemDate, getFirstName } from '../utils/errorMessages';
import { Icon } from './Icons';
import { StatusBadge } from './StatusBadge';

export function ItemCard({ item, actions = null }) {
  const category = getCategoryById(item.category);
  const firstName = getFirstName(item.ownerName);

  return (
    <article className="card card--interactive item-card">
      <Link to={`/items/${item.id}`} className="item-card__media-link">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={`${item.title} (${item.type === 'found' ? 'found' : 'lost'} item photo)`}
            className="item-card__img"
            loading="lazy"
          />
        ) : (
          <div className="item-card__placeholder" aria-hidden="true">
            <Icon name={category.icon} size={32} />
            <span>{category.label}</span>
          </div>
        )}
      </Link>

      <div className="item-card__body">
        <div className="item-card__top-row">
          <span className="item-card__type">
            {item.type === 'found' ? 'Found' : 'Lost'} · {category.label}
          </span>
          <StatusBadge status={item.status || item.type} />
        </div>

        <h2 className="item-card__title">
          <Link to={`/items/${item.id}`} className="item-card__title-link">
            {item.title}
          </Link>
        </h2>

        <p className="item-card__meta">
          <span>
            <Icon name="map-pin" size={14} />
            <span>{formatLocation(item)}</span>
          </span>
          <span>
            <Icon name="calendar" size={14} />
            <span>{formatItemDate(item.date)}</span>
          </span>
        </p>

        <div className="item-card__footer">
          <span>Posted by {firstName}</span>
        </div>

        {actions && <div className="item-card__actions">{actions}</div>}
      </div>
    </article>
  );
}

export function ItemCardSkeleton() {
  return (
    <div className="card item-card" aria-hidden="true">
      <div className="skeleton item-card__img" />
      <div className="item-card__body">
        <div className="skeleton" style={{ height: 20, width: '55%' }} />
        <div className="skeleton" style={{ height: 22, width: '88%' }} />
        <div className="skeleton" style={{ height: 15, width: '70%' }} />
      </div>
    </div>
  );
}
