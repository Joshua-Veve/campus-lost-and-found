import { Icon } from '../Icons';

export function EmptyState({ icon = 'search', title, description, action = null, secondaryAction = null }) {
  return (
    <div className="card empty-state">
      <div className="empty-state__icon" aria-hidden="true">
        <Icon name={icon} size={24} />
      </div>
      <h2 className="empty-state__title">{title}</h2>
      {description && <p className="empty-state__desc">{description}</p>}
      {(action || secondaryAction) && (
        <div className="empty-state__actions">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
