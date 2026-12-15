import { useEffect, useMemo, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAdmin } from '../hooks/useAdmin';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useToast } from '../hooks/useToast';
import { logoutUser } from '../services/authService';
import { subscribeUserConversations } from '../services/messagesService';
import { getFirstName } from '../utils/errorMessages';
import {
  getConvUpdatedMs,
  getSeenMap,
  isConversationUnread,
  subscribeSeenUpdates,
  wasRecentlySentByMe,
} from '../utils/unreadMessages';
import { BottomNav } from './BottomNav';
import { Header } from './Header';
import { OfflineBanner } from './OfflineBanner';
import { VerificationBanner } from './VerificationBanner';

export function AppLayout() {
  const { user, setManualLogout } = useAuth();
  const { isAdmin } = useAdmin();
  const isOnline = useOnlineStatus();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [conversations, setConversations] = useState([]);
  const [seenTick, setSeenTick] = useState(0);
  const prevUpdatedRef = useRef(new Map());
  const initializedRef = useRef(false);

  const activeConvId = location.pathname.startsWith('/messages/')
    ? location.pathname.slice('/messages/'.length).split('/')[0]
    : null;

  const activeConvIdRef = useRef(activeConvId);
  activeConvIdRef.current = activeConvId;

  useEffect(() => {
    return subscribeSeenUpdates(() => setSeenTick((t) => t + 1));
  }, []);

  useEffect(() => {
    initializedRef.current = false;
    prevUpdatedRef.current = new Map();

    if (!user?.uid) {
      setConversations([]);
      return () => {};
    }

    return subscribeUserConversations(user.uid, (list) => {
      setConversations(list);

      if (!initializedRef.current) {
        initializedRef.current = true;
        const map = new Map();
        list.forEach((conv) => map.set(conv.id, getConvUpdatedMs(conv)));
        prevUpdatedRef.current = map;
        return;
      }

      list.forEach((conv) => {
        const nextMs = getConvUpdatedMs(conv);
        const prevMs = prevUpdatedRef.current.get(conv.id) || 0;
        if (nextMs > prevMs && conv.lastMessage) {
          const isOpen = activeConvIdRef.current === conv.id;
          if (!isOpen && !wasRecentlySentByMe(user.uid, conv.id)) {
            const otherUid = (conv.participants || []).find((id) => id !== user.uid);
            const senderName = getFirstName(
              (otherUid && conv.participantNames?.[otherUid]) || 'Campus Member'
            );
            showToast(`New message from ${senderName}: "${conv.lastMessage}"`);
          }
        }
        prevUpdatedRef.current.set(conv.id, nextMs);
      });
    });
  }, [user?.uid, showToast]);

  const unreadCount = useMemo(() => {
    if (!user?.uid) return 0;
    const seenMap = getSeenMap(user.uid);
    return conversations.filter((conv) =>
      isConversationUnread(conv, user.uid, seenMap, activeConvId)
    ).length;
  }, [conversations, user?.uid, activeConvId, seenTick]);

  const handleLogout = async () => {
    try {
      setManualLogout(true);
      await logoutUser();
      showToast('Signed out of Campus Lost & Found.');
      navigate('/auth', { replace: true, state: null });
    } catch {
      setManualLogout(false);
      showToast('Could not sign out. Please try again.', 'error');
    }
  };

  const firstName = getFirstName(user?.displayName || user?.email);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header user={user} firstName={firstName} isAdmin={isAdmin} onLogout={handleLogout} />

      <main id="main-content" className="app-main" tabIndex={-1}>
        <OfflineBanner
          isOffline={!isOnline}
          onRetry={() => window.location.reload()}
        />
        <VerificationBanner />
        <Outlet />
      </main>

      <BottomNav isAuthenticated={Boolean(user)} unreadCount={unreadCount} />
    </div>
  );
}
