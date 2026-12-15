import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Icon } from '../components/Icons';
import { OfflineBanner } from '../components/OfflineBanner';
import { StatusBadge } from '../components/StatusBadge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { formatLocation } from '../constants/locations';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { subscribeItemById } from '../services/itemsService';
import {
  sendMessage,
  subscribeConversation,
  subscribeMessages,
} from '../services/messagesService';
import { formatMessageTime, getFirstName, getFriendlyFirestoreError } from '../utils/errorMessages';
import { getConvUpdatedMs, markConversationSeen, markSelfSent } from '../utils/unreadMessages';

export function ChatPage() {
  const { convId } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [conversation, setConversation] = useState(null);
  const [chatItem, setChatItem] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    setError('');

    const unsubConv = subscribeConversation(
      convId,
      (conv) => {
        setConversation(conv);
        setLoading(false);
      },
      (err) => {
        setError(getFriendlyFirestoreError(err));
        setLoading(false);
      }
    );

    const unsubMsgs = subscribeMessages(
      convId,
      (list) => {
        setMessages(list);
      },
      (err) => {
        setError(getFriendlyFirestoreError(err));
      }
    );

    return () => {
      unsubConv();
      unsubMsgs();
    };
  }, [convId, reloadKey]);

  useEffect(() => {
    if (!conversation?.itemId) {
      setChatItem(null);
      return () => {};
    }
    return subscribeItemById(conversation.itemId, setChatItem);
  }, [conversation?.itemId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  useEffect(() => {
    if (!user?.uid || !convId) return;
    const convMs = getConvUpdatedMs(conversation);
    markConversationSeen(user.uid, convId, Math.max(Date.now(), convMs));
  }, [user?.uid, convId, conversation, messages.length]);

  const otherUid = (conversation?.participants || []).find((id) => id !== user?.uid);
  const otherFirstName = getFirstName(
    (otherUid && conversation?.participantNames?.[otherUid]) || 'Campus Member'
  );

  const handleSend = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;

    setSending(true);
    try {
      markSelfSent(user.uid, convId);
      await sendMessage({ convId, senderUid: user.uid, text });
      setDraft('');
      inputRef.current?.focus();
    } catch (err) {
      showToast(getFriendlyFirestoreError(err), 'error');
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSend(e);
    }
  };

  if (loading) {
    return (
      <div className="chat-page">
        <div className="card card--padded chat-shell" aria-busy="true">
          <div className="skeleton" style={{ height: 28, width: '48%', marginBottom: 18 }} />
          <div className="skeleton" style={{ height: 240, width: '100%' }} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <OfflineBanner
        isOffline={false}
        message={error}
        onRetry={() => setReloadKey((k) => k + 1)}
      />
    );
  }

  if (!conversation) {
    return (
      <EmptyState
        icon="message"
        title="Conversation not found"
        description="You may not have access to this thread, or it no longer exists."
        action={
          <Button to="/messages" variant="primary" showArrow>
            Back to Messages
          </Button>
        }
      />
    );
  }

  return (
    <div className="chat-page page-enter">
      <div className="chat-header card">
        <Link to="/messages" className="chat-back-btn" aria-label="Back to messages">
          <Icon name="arrow-left" size={20} />
        </Link>
        <div className="chat-header__info">
          <p className="eyebrow chat-eyebrow">DIRECT MESSAGE</p>
          <h1 className="chat-header__name">{otherFirstName}</h1>
          <div className="chat-header__item-meta">
            <Link to={`/items/${conversation.itemId}`} className="chat-header__item-link">
              Item: {conversation.itemTitle || 'View item'}
              {chatItem?.location ? ` · ${formatLocation(chatItem)}` : ''}
            </Link>
            {chatItem && <StatusBadge status={chatItem.status || chatItem.type} />}
          </div>
        </div>
      </div>

      <p className="chat-privacy-strip">
        <Icon name="shield" size={16} />
        <span>Only first names are shown. Meet in a public campus spot for handovers.</span>
      </p>

      <div className="card chat-shell">
        <div className="chat-messages" role="log" aria-live="polite" aria-label="Chat messages">
          {messages.length === 0 ? (
            <div className="chat-empty">
              <p>
                Say hello to {otherFirstName} and suggest a safe public campus spot to meet (for
                example, Balme Library entrance).
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const mine = msg.senderUid === user?.uid;
              return (
                <div
                  key={msg.id}
                  className={`chat-bubble-row ${mine ? 'is-mine' : 'is-theirs'}`}
                >
                  <div className={`chat-bubble ${mine ? 'chat-bubble--mine' : 'chat-bubble--theirs'}`}>
                    <p className="chat-bubble__text">{msg.text}</p>
                    <span className="chat-bubble__time">
                      {formatMessageTime(msg.createdAt) || 'Sending…'}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form className="chat-composer" onSubmit={handleSend}>
          <label htmlFor="chat-message-input" className="visually-hidden">
            Write a message to {otherFirstName}
          </label>
          <input
            ref={inputRef}
            id="chat-message-input"
            type="text"
            className="input chat-composer__input"
            enterKeyHint="send"
            maxLength={500}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${otherFirstName}…`}
          />
          <button
            type="submit"
            className="chat-send-circle"
            disabled={!draft.trim() || sending}
            aria-label="Send message"
          >
            <Icon name="send" size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
