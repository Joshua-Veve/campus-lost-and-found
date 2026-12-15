export const ARCHIVE_AFTER_DAYS = 60;
export const RETURNED_ARCHIVE_DAYS = 14;

const DAY_MS = 24 * 60 * 60 * 1000;

export function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts === 'number') return ts;
  const parsed = new Date(ts).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * Client-side archiving rule (a scheduled Cloud Function is recommended long-term):
 * - Explicitly archived by admin (archived === true)
 * - Older than ARCHIVE_AFTER_DAYS (60 days)
 * - Status is "returned" for more than RETURNED_ARCHIVE_DAYS (14 days)
 */
export function isItemArchived(item, nowMs = Date.now()) {
  if (!item) return false;
  if (item.archived === true) return true;

  const createdMs = toMillis(item.createdAt);
  if (createdMs > 0 && nowMs - createdMs > ARCHIVE_AFTER_DAYS * DAY_MS) {
    return true;
  }

  if (item.status === 'returned') {
    const returnedMs = toMillis(item.returnedAt) || createdMs;
    if (returnedMs > 0 && nowMs - returnedMs > RETURNED_ARCHIVE_DAYS * DAY_MS) {
      return true;
    }
  }

  return false;
}
