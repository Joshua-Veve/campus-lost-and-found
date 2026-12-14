import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Icon } from '../components/Icons';
import { ItemCard, ItemCardSkeleton } from '../components/ItemCard';
import { OfflineBanner } from '../components/OfflineBanner';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHero } from '../components/ui/PageHero';
import { StatCard } from '../components/ui/StatCard';
import { STATUS_OPTIONS } from '../constants/campusData';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { deleteItem, subscribeUserItems, updateItemStatus } from '../services/itemsService';
import { getFriendlyFirestoreError } from '../utils/errorMessages';

export function MyPostsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    const unsub = subscribeUserItems(
      user?.uid,
      (data) => {
        setItems(data);
        setLoading(false);
      },
      (err) => {
        setError(getFriendlyFirestoreError(err));
        setLoading(false);
      }
    );
    return unsub;
  }, [user?.uid, reloadKey]);

  const stats = useMemo(() => {
    const active = items.filter((i) => i.status === 'lost' || i.status === 'found').length;
    const returned = items.filter((i) => i.status === 'returned').length;
    return [
      { label: 'Total posts', value: items.length, caption: 'All your reports' },
      { label: 'Active', value: active, caption: 'Still open' },
      { label: 'Returned', value: returned, caption: 'Completed' },
    ];
  }, [items]);

  const handleStatusChange = async (itemId, nextStatus) => {
    try {
      await updateItemStatus(itemId, nextStatus);
      showToast(`Status changed to ${nextStatus.charAt(0).toUpperCase() + nextStatus.slice(1)}.`);
    } catch (err) {
      showToast(getFriendlyFirestoreError(err), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setDeleting(true);
    try {
      await deleteItem(itemToDelete.id);
      showToast('Post deleted.');
      setItemToDelete(null);
    } catch (err) {
      showToast(getFriendlyFirestoreError(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="my-posts-page page-enter">
      <PageHero
        eyebrow="ACCOUNT · MY POSTS"
        title="Manage your posts."
        subtitle="Update item statuses, edit details, or remove resolved reports."
        action={
          <>
            <Button to="/report/lost" variant="primary" showArrow>
              Report Lost
            </Button>
            <Button to="/report/found" variant="secondary">
              Report Found
            </Button>
          </>
        }
      />

      <OfflineBanner
        isOffline={false}
        message={error}
        onRetry={() => setReloadKey((k) => k + 1)}
      />

      {!loading && items.length > 0 && (
        <section className="home-section" aria-label="Your posting statistics">
          <StatCard stats={stats} />
        </section>
      )}

      {loading ? (
        <div className="items-grid items-grid--manage" aria-busy="true">
          <ItemCardSkeleton />
          <ItemCardSkeleton />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon="folder"
          title="You haven't posted any items yet"
          description="When you report a lost or found item, it will appear here so you can track its status and manage it."
          action={
            <Button to="/report/lost" variant="primary" showArrow>
              Report Lost Item
            </Button>
          }
          secondaryAction={
            <Button to="/report/found" variant="secondary">
              Report Found Item
            </Button>
          }
        />
      ) : (
        <div className="items-grid items-grid--manage">
          {items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              actions={
                <div className="my-post-controls">
                  <div className="my-post-status">
                    <label htmlFor={`status-${item.id}`} className="visually-hidden">
                      Status for {item.title}
                    </label>
                    <select
                      id={`status-${item.id}`}
                      className="select my-post-status__select"
                      value={item.status || item.type}
                      onChange={(e) => handleStatusChange(item.id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="my-post-buttons">
                    <Link
                      to={`/items/${item.id}/edit`}
                      className="btn btn-secondary btn-compact"
                      aria-label={`Edit ${item.title}`}
                    >
                      <Icon name="edit" size={15} />
                      <span>Edit</span>
                    </Link>
                    <button
                      type="button"
                      className="btn btn-danger btn-compact"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => setItemToDelete(item)}
                    >
                      <Icon name="trash" size={15} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              }
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(itemToDelete)}
        title="Delete this post?"
        description={
          itemToDelete
            ? `Are you sure you want to delete "${itemToDelete.title}"? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete Post"
        cancelLabel="Cancel"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setItemToDelete(null)}
      />
    </div>
  );
}
