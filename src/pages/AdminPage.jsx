import { useEffect, useMemo, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Icon } from '../components/Icons';
import { ItemCard } from '../components/ItemCard';
import { OfflineBanner } from '../components/OfflineBanner';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHero } from '../components/ui/PageHero';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import {
  deleteItem,
  setItemArchived,
  setItemHidden,
  subscribeAllItemsAdmin,
  updateItemStatus,
} from '../services/itemsService';
import { dismissReport, subscribeOpenReports } from '../services/reportsService';
import { seedSampleItems } from '../services/seedService';
import { isItemArchived } from '../utils/archiving';
import { getFriendlyFirestoreError } from '../utils/errorMessages';

export function AdminPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState('reports'); // 'reports' | 'security' | 'archived'
  const [reports, setReports] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [seeding, setSeeding] = useState(false);

  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    const unsubReports = subscribeOpenReports(
      (data) => {
        setReports(data);
        setLoading(false);
      },
      (err) => {
        setError(getFriendlyFirestoreError(err));
        setLoading(false);
      }
    );
    const unsubItems = subscribeAllItemsAdmin(setItems, (err) => {
      setError(getFriendlyFirestoreError(err));
    });
    return () => {
      unsubReports();
      unsubItems();
    };
  }, []);

  const itemsById = useMemo(() => {
    const map = new Map();
    items.forEach((item) => map.set(item.id, item));
    return map;
  }, [items]);

  const securityItems = useMemo(
    () => items.filter((item) => item.heldBy === 'security' && item.status !== 'returned'),
    [items]
  );

  const archivedOrHiddenItems = useMemo(
    () => items.filter((item) => isItemArchived(item) || item.hidden),
    [items]
  );

  const handleDismiss = async (reportId) => {
    try {
      await dismissReport(reportId);
      showToast('Report dismissed.');
    } catch (err) {
      showToast(getFriendlyFirestoreError(err), 'error');
    }
  };

  const handleHidePost = async (itemId, reportId) => {
    try {
      await setItemHidden(itemId, true);
      if (reportId) await dismissReport(reportId);
      showToast('Post hidden from Browse and Home.');
    } catch (err) {
      showToast(getFriendlyFirestoreError(err), 'error');
    }
  };

  const handleMarkCollected = async (itemId) => {
    try {
      await updateItemStatus(itemId, 'returned');
      showToast('Marked as collected (Returned).');
    } catch (err) {
      showToast(getFriendlyFirestoreError(err), 'error');
    }
  };

  const handleRestore = async (itemId) => {
    try {
      await setItemHidden(itemId, false);
      await setItemArchived(itemId, false);
      showToast('Post restored to Browse.');
    } catch (err) {
      showToast(getFriendlyFirestoreError(err), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setDeleting(true);
    try {
      await deleteItem(itemToDelete.id);
      if (itemToDelete.reportId) {
        await dismissReport(itemToDelete.reportId);
      }
      showToast('Post deleted.');
      setItemToDelete(null);
    } catch (err) {
      showToast(getFriendlyFirestoreError(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const count = await seedSampleItems(user);
      showToast(`Seeded ${count} demo items and sample report.`);
    } catch (err) {
      showToast(getFriendlyFirestoreError(err), 'error');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="admin-page page-enter">
      <PageHero
        eyebrow="MODERATION · ADMIN"
        title="Campus moderation."
        subtitle="Review flagged posts, manage items held at security, and restore archived reports."
        action={
          <Button variant="secondary" disabled={seeding} onClick={handleSeed}>
            {seeding ? 'Seeding…' : 'Seed Demo Items'}
          </Button>
        }
      />

      <OfflineBanner isOffline={false} message={error} />

      <div className="filter-chips-row" role="tablist" aria-label="Moderation sections">
        <Chip selected={tab === 'reports'} onClick={() => setTab('reports')}>
          Reports ({reports.length})
        </Chip>
        <Chip selected={tab === 'security'} onClick={() => setTab('security')}>
          Held at security office ({securityItems.length})
        </Chip>
        <Chip selected={tab === 'archived'} onClick={() => setTab('archived')}>
          Archived ({archivedOrHiddenItems.length})
        </Chip>
      </div>

      {loading ? (
        <div className="card card--padded" aria-busy="true">
          <div className="skeleton" style={{ height: 24, width: '40%', marginBottom: 12 }} />
          <div className="skeleton" style={{ height: 140, width: '100%' }} />
        </div>
      ) : tab === 'reports' ? (
        reports.length === 0 ? (
          <EmptyState
            icon="check-circle"
            title="No open reports"
            description="All flagged posts have been reviewed."
          />
        ) : (
          <div className="admin-reports-list">
            {reports.map((report) => {
              const targetItem = itemsById.get(report.itemId);
              return (
                <div key={report.id} className="card card--padded admin-report-row">
                  <div className="admin-report-meta">
                    <span className="meta-pill meta-pill--dark">{report.reason}</span>
                    {report.note && <p className="admin-report-note">&ldquo;{report.note}&rdquo;</p>}
                    <div className="admin-report-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-compact"
                        onClick={() => handleDismiss(report.id)}
                      >
                        Dismiss report
                      </button>
                      {targetItem && !targetItem.hidden && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-compact"
                          onClick={() => handleHidePost(targetItem.id, report.id)}
                        >
                          Hide post
                        </button>
                      )}
                      {targetItem && (
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-compact"
                          onClick={() =>
                            setItemToDelete({
                              id: targetItem.id,
                              title: targetItem.title,
                              reportId: report.id,
                            })
                          }
                        >
                          <Icon name="trash" size={15} />
                          <span>Delete post</span>
                        </button>
                      )}
                    </div>
                  </div>
                  {targetItem ? (
                    <ItemCard item={targetItem} />
                  ) : (
                    <p className="field-hint">Original item ({report.itemTitle}) was already deleted.</p>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : tab === 'security' ? (
        securityItems.length === 0 ? (
          <EmptyState
            icon="building"
            title="No items waiting at security"
            description="Found items marked as handed to the security office appear here."
          />
        ) : (
          <div className="items-grid items-grid--manage">
            {securityItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                actions={
                  <button
                    type="button"
                    className="btn btn-primary btn-compact"
                    style={{ width: '100%' }}
                    onClick={() => handleMarkCollected(item.id)}
                  >
                    <Icon name="check-circle" size={16} />
                    <span>Mark collected</span>
                  </button>
                }
              />
            ))}
          </div>
        )
      ) : archivedOrHiddenItems.length === 0 ? (
        <EmptyState
          icon="archive"
          title="No archived or hidden posts"
          description="Items older than 60 days, returned for 14+ days, or hidden by moderators appear here."
        />
      ) : (
        <div className="items-grid items-grid--manage">
          {archivedOrHiddenItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              actions={
                <div className="my-post-buttons">
                  <button
                    type="button"
                    className="btn btn-secondary btn-compact"
                    onClick={() => handleRestore(item.id)}
                  >
                    <Icon name="rotate" size={15} />
                    <span>Restore post</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-compact"
                    onClick={() => setItemToDelete({ id: item.id, title: item.title })}
                  >
                    <Icon name="trash" size={15} />
                    <span>Delete</span>
                  </button>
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
            ? `Permanently delete "${itemToDelete.title}"? This cannot be undone.`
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
