import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Icon } from '../components/Icons';
import { OfflineBanner } from '../components/OfflineBanner';
import { StatusBadge } from '../components/StatusBadge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { STATUS_OPTIONS, getCategoryById } from '../constants/campusData';
import { formatLocation } from '../constants/locations';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { deleteItem, subscribeItemById, updateItemStatus } from '../services/itemsService';
import { startOrGetConversation } from '../services/messagesService';
import { formatItemDate, getFirstName, getFriendlyFirestoreError } from '../utils/errorMessages';

export function ItemDetailPage() {
  const { itemId } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [startingChat, setStartingChat] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    const unsub = subscribeItemById(
      itemId,
      (docData) => {
        setItem(docData);
        setLoading(false);
      },
      (err) => {
        setError(getFriendlyFirestoreError(err));
        setLoading(false);
      }
    );
    return unsub;
  }, [itemId, reloadKey]);

  if (loading) {
    return (
      <div className="detail-page" aria-busy="true">
        <div className="card card--padded detail-card">
          <div className="skeleton detail-media-skeleton" />
          <div style={{ paddingTop: 24 }}>
            <div className="skeleton" style={{ height: 28, width: '60%', marginBottom: 14 }} />
            <div className="skeleton" style={{ height: 18, width: '90%', marginBottom: 10 }} />
            <div className="skeleton" style={{ height: 18, width: '75%' }} />
          </div>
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

  if (!item) {
    return (
      <EmptyState
        icon="search"
        title="Item not found"
        description="This report may have been resolved or deleted by its poster."
        action={
          <Button to="/browse" variant="primary" showArrow>
            Back to Browse
          </Button>
        }
      />
    );
  }

  const isOwner = item.ownerUid === user?.uid;
  const posterFirstName = getFirstName(item.ownerName);
  const category = getCategoryById(item.category);

  const handleStatusChange = async (e) => {
    const nextStatus = e.target.value;
    setUpdatingStatus(true);
    try {
      await updateItemStatus(item.id, nextStatus);
      showToast(`Status updated to ${nextStatus.charAt(0).toUpperCase() + nextStatus.slice(1)}.`);
    } catch (err) {
      showToast(getFriendlyFirestoreError(err), 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleMessagePoster = async () => {
    setStartingChat(true);
    try {
      const convId = await startOrGetConversation({ item, currentUser: user });
      navigate(`/messages/${convId}`);
    } catch (err) {
      showToast(getFriendlyFirestoreError(err), 'error');
    } finally {
      setStartingChat(false);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteItem(item.id);
      setDeleteDialogOpen(false);
      showToast('Post deleted.');
      navigate('/my-posts', { replace: true });
    } catch (err) {
      showToast(getFriendlyFirestoreError(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="detail-page page-enter">
      <Link to="/browse" className="back-link">
        <Icon name="arrow-left" size={18} />
        <span>Back to Browse</span>
      </Link>

      <article className="card card--padded detail-card">
        <div className="detail-media">
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={`${item.title} (${item.type === 'found' ? 'found' : 'lost'} item photo)`}
              className="detail-media__img"
            />
          ) : (
            <div className="detail-media__placeholder" aria-hidden="true">
              <Icon name={category.icon} size={48} />
              <span>No photo provided · {category.label}</span>
            </div>
          )}
        </div>

        <div className="detail-body">
          <div className="detail-badges">
            <span className="eyebrow detail-eyebrow">
              {item.type === 'found' ? 'FOUND REPORT' : 'LOST REPORT'} · {category.label.toUpperCase()}
            </span>
            <StatusBadge status={item.status || item.type} />
          </div>

          <h1 className="detail-title">{item.title}</h1>

          <dl className="detail-meta-list">
            <div className="detail-meta-item">
              <dt>
                <Icon name="map-pin" size={15} />
                <span>Location</span>
              </dt>
              <dd>{formatLocation(item)}</dd>
            </div>
            <div className="detail-meta-item">
              <dt>
                <Icon name="calendar" size={15} />
                <span>Date {item.type === 'found' ? 'found' : 'lost'}</span>
              </dt>
              <dd>{formatItemDate(item.date)}</dd>
            </div>
            <div className="detail-meta-item">
              <dt>
                <Icon name={category.icon} size={15} />
                <span>Category</span>
              </dt>
              <dd>{category.label}</dd>
            </div>
            <div className="detail-meta-item">
              <dt>
                <Icon name="shield" size={15} />
                <span>Posted by</span>
              </dt>
              {/* Ghana Data Protection Act, 2012 (Act 843): first name only, never email/phone */}
              <dd>{isOwner ? `${posterFirstName} (You)` : posterFirstName}</dd>
            </div>
          </dl>

          <section className="detail-description" aria-labelledby="desc-heading">
            <h2 id="desc-heading" className="detail-section-heading">
              Description
            </h2>
            <p className="detail-description__text">{item.description}</p>
          </section>

          {isOwner ? (
            <section className="owner-controls" aria-labelledby="owner-controls-heading">
              <h2 id="owner-controls-heading" className="detail-section-heading">
                Manage your post
              </h2>

              <div className="field">
                <label htmlFor="detail-status-select">Update status</label>
                <select
                  id="detail-status-select"
                  className="select"
                  value={item.status || item.type}
                  disabled={updatingStatus}
                  onChange={handleStatusChange}
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="owner-controls__buttons">
                <Link to={`/items/${item.id}/edit`} className="btn btn-secondary btn-cta-mobile">
                  <Icon name="edit" size={18} />
                  <span>Edit Post</span>
                </Link>
                <button
                  type="button"
                  className="btn btn-danger btn-cta-mobile"
                  onClick={() => setDeleteDialogOpen(true)}
                >
                  <Icon name="trash" size={18} />
                  <span>Delete Post</span>
                </button>
              </div>
            </section>
          ) : (
            <div className="viewer-cta-section">
              <p className="privacy-inline-note">
                <Icon name="shield" size={16} />
                <span>In-app chat keeps both students&apos; emails and phone numbers private.</span>
              </p>
              <button
                type="button"
                className="btn btn-primary btn-cta-mobile"
                disabled={startingChat}
                onClick={handleMessagePoster}
              >
                {startingChat ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    <span>Opening chat…</span>
                  </>
                ) : (
                  <>
                    <Icon name="message" size={18} />
                    <span>Message {posterFirstName}</span>
                    <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </article>

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete this post?"
        description={`Are you sure you want to permanently delete "${item.title}"? This action cannot be undone.`}
        confirmLabel="Delete Post"
        cancelLabel="Cancel"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </div>
  );
}
