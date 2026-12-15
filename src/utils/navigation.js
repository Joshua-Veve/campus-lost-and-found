/**
 * Validates that a returnTo destination is strictly a safe internal app path.
 * Rejects protocol-relative ("//evil.com"), absolute URLs ("https://..."), and backslashes.
 */
export function sanitizeReturnTo(raw) {
  if (!raw || typeof raw !== 'string') return '/';
  const trimmed = raw.trim();
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\') ||
    trimmed.includes('://')
  ) {
    return '/';
  }
  return trimmed;
}
