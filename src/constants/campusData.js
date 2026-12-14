// Hick's Law: Restrict category selection to an icon grid of 8 clear, mutually exclusive campus categories
// so students can pick quickly without scanning a long dropdown.
export const ITEM_CATEGORIES = [
  { id: 'electronics', label: 'Electronics', icon: 'laptop' },
  { id: 'id_cards', label: 'IDs & Cards', icon: 'badge' },
  { id: 'keys', label: 'Keys', icon: 'key' },
  { id: 'bags', label: 'Bags', icon: 'bag' },
  { id: 'books', label: 'Books & Notes', icon: 'book' },
  { id: 'clothing', label: 'Clothing', icon: 'shirt' },
  { id: 'wallets', label: 'Wallets', icon: 'wallet' },
  { id: 'other', label: 'Other', icon: 'box' },
];

export { LOCATIONS, formatLocation } from './locations';

// Status metadata: always paired with an icon and text label, never colour alone (WCAG 1.4.1).
export const ITEM_STATUSES = {
  lost: {
    id: 'lost',
    label: 'Lost',
    icon: 'alert-circle',
    className: 'status-badge--lost',
  },
  found: {
    id: 'found',
    label: 'Found',
    icon: 'sparkles',
    className: 'status-badge--found',
  },
  claimed: {
    id: 'claimed',
    label: 'Claimed',
    icon: 'clock',
    className: 'status-badge--claimed',
  },
  returned: {
    id: 'returned',
    label: 'Returned',
    icon: 'check-circle',
    className: 'status-badge--returned',
  },
};

export const STATUS_OPTIONS = Object.values(ITEM_STATUSES);

export function getCategoryById(id) {
  return ITEM_CATEGORIES.find((cat) => cat.id === id) || ITEM_CATEGORIES[ITEM_CATEGORIES.length - 1];
}
