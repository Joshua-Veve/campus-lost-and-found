import { ITEM_STATUSES } from '../constants/campusData';
import { Icon } from './Icons';

// WCAG 1.4.1 (Use of Color): status is always conveyed with a coloured dot, icon, and text label.
export function StatusBadge({ status }) {
  const meta = ITEM_STATUSES[status] || ITEM_STATUSES.lost;

  return (
    <span className={`status-badge ${meta.className}`}>
      <span className="status-badge__dot" aria-hidden="true" />
      <Icon name={meta.icon} size={13} strokeWidth={2.1} />
      <span>{meta.label}</span>
    </span>
  );
}
