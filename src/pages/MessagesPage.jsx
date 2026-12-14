import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { OfflineBanner } from '../components/OfflineBanner';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHero } from '../components/ui/PageHero';
import { useAuth } from '../hooks/useAuth';
import { subscribeUserConversations } from '../services/messagesService';
import { formatMessageTime, getFirstName, getFriendlyFirestoreError } from '../utils/errorMessages';
import {
  getSeenMap,
  isConversationUnread,
  subscribeSeenUpdates,
} from '../utils/unreadMessages';

export function MessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [, setSeenTick] = useState(0);

  useEffect(() => {
    return subscribeSeenUpdates(() => setSeenTick((t) => t + 1));
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    const unsub = subscribeUserConversations(
      user?.uid,
      (list) => {
        setConversations(list);
        setLoading(false);
      },
      (err) => {
        setError(getFriendlyFirestoreError(err));
        setLoading(false);
      }
    );
    return unsub;
  }, [user?.uid, reloadKey]);

  const getOtherParticipantName = (conv) => {
    const otherUid = (conv.participants || []).find((id) => id !== user?.uid);
    const rawName = otherUid ? conv.participantNames?.[otherUid] : '';
    return getFirstName(rawName || 'Campus Member');
  };

  return (
    <div className="messages-page page-enter">
      <PageHero
        eyebrow="INBOX · MESSAGES"
        title="Messages."
        subtitle="Coordinate safe campus handovers without exposing emails or phone numbers."
      />

      <OfflineBanner
        isOffline={false}
        message={error}
        onRetry={() => setReloadKey((k) => k + 1)}
      />

      {loading ? (
        <div className="conv-list" aria-busy="true">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card conv-row" style={{ padding: 20 }}>
              <div className="skeleton" style={{ width: 48, height: 48, borderRadius: 14 }} />
              <div style={{ flex: 1 }}>
                <div className="skeleton" style={{ height: 18, width: '45%', marginBottom: 8 }} />
                <div className="skeleton" style={{ height: 14, width: '75%' }} />
              </div>
            </div>
          ))}
        </div>
      ) : conversations.length === 0 ? (
        <EmptyState
          icon="message"
          title="No messages yet"
          description='Open any item in Browse and tap "Message" to coordinate a pickup or ask about an item.'
          action={
            <Button to="/browse" variant="primary" showArrow>
              Browse Items
            </Button>
          }
        />
      ) : (
        <ul className="conv-list">
          {(() => {
            const seenMap = getSeenMap(user?.uid);
            return conversations.map((conv) => {
              const otherName = getOtherParticipantName(conv);
              const unread = isConversationUnread(conv, user?.uid, seenMap);
              return (
                <li key={conv.id}>
                  <Link
                    to={`/messages/${conv.id}`}
                    className={`card card--interactive conv-row ${unread ? 'is-unread' : ''}`}
                  >
                    <div className="icon-tile conv-avatar" aria-hidden="true">
                      {otherName.charAt(0).toUpperCase()}
                    </div>
                    <div className="conv-content">
                      <div className="conv-top">
                        <span className="conv-name">
                          {otherName}
                          {unread && <span className="conv-unread-dot" aria-label="Unread message" />}
                        </span>
                        <span className="conv-time">{formatMessageTime(conv.updatedAt)}</span>
                      </div>
                      <p className="conv-item-title">Re: {conv.itemTitle || 'Campus item'}</p>
                      <p className="conv-preview">
                        {conv.lastMessage || 'Conversation started — tap to send a message'}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            });
          })()}
        </ul>
      )}
    </div>
  );
}
