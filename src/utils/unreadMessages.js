const SEEN_EVENT = 'cl-chat-seen-updated';

function seenKey(uid) {
  return `cl_chat_seen_${uid}`;
}

function selfSentKey(uid) {
  return `cl_chat_self_sent_${uid}`;
}

export function getSeenMap(uid) {
  if (!uid || typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(seenKey(uid));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function markConversationSeen(uid, convId, timestampMs = Date.now()) {
  if (!uid || !convId || typeof window === 'undefined') return;
  try {
    const map = getSeenMap(uid);
    const nextMs = Math.max(timestampMs, map[convId] || 0);
    if (nextMs === map[convId]) return;
    map[convId] = nextMs;
    localStorage.setItem(seenKey(uid), JSON.stringify(map));
    window.dispatchEvent(new CustomEvent(SEEN_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function markSelfSent(uid, convId) {
  if (!uid || !convId || typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(
      selfSentKey(uid),
      JSON.stringify({ convId, at: Date.now() })
    );
    markConversationSeen(uid, convId, Date.now() + 2000);
  } catch {
    // Ignore storage errors
  }
}

export function wasRecentlySentByMe(uid, convId) {
  if (!uid || !convId || typeof window === 'undefined') return false;
  try {
    const raw = sessionStorage.getItem(selfSentKey(uid));
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return parsed.convId === convId && Date.now() - parsed.at < 5000;
  } catch {
    return false;
  }
}

export function getConvUpdatedMs(conv) {
  if (!conv?.updatedAt) return 0;
  if (typeof conv.updatedAt.toMillis === 'function') {
    return conv.updatedAt.toMillis();
  }
  const parsed = new Date(conv.updatedAt).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function isConversationUnread(conv, uid, seenMap, activeConvId = null) {
  if (!conv?.id || !conv?.lastMessage) return false;
  if (activeConvId && conv.id === activeConvId) return false;
  const updatedMs = getConvUpdatedMs(conv);
  if (!updatedMs) return false;
  const lastSeenMs = seenMap?.[conv.id] || 0;
  return updatedMs > lastSeenMs;
}

export function subscribeSeenUpdates(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(SEEN_EVENT, callback);
  return () => window.removeEventListener(SEEN_EVENT, callback);
}
