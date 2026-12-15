export const LOCATIONS = [
  'Hostel A',
  'Hostel B',
  'Student car park',
  'Lecturer car park',
  'Old cafeteria',
  'Yellow bar',
  'Wafflemania',
  'Academic block',
  'Presidential lounge',
  'Library',
  'Lecture hall',
  'Other / off campus',
];

export const OTHER_LOCATION_VALUE = 'Other / off campus';

/**
 * Formats an item's location and optional specific detail consistently across
 * cards, detail views, My Posts, and chat headers.
 */
export function formatLocation(item) {
  const base = item?.location ? String(item.location).trim() : '';
  const detail = item?.locationDetail ? String(item.locationDetail).trim() : '';
  if (base && detail) {
    return `${base} · ${detail}`;
  }
  return base || detail || 'Campus';
}

export function sanitizeLocationDetail(value) {
  if (!value || typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}
