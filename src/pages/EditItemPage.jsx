import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../components/Icons';
import { ItemForm } from '../components/ItemForm';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHero } from '../components/ui/PageHero';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { subscribeItemById, updateItem } from '../services/itemsService';
import { getFriendlyFirestoreError } from '../utils/errorMessages';

export function EditItemPage() {
  const { itemId } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const unsub = subscribeItemById(
      itemId,
      (docData) => {
        setItem(docData);
        setLoading(false);
      },
      (err) => {
        setLoadError(getFriendlyFirestoreError(err));
        setLoading(false);
      }
    );
    return unsub;
  }, [itemId]);

  if (loading) {
    return (
      <div className="form-page">
        <div className="card card--padded" aria-busy="true">
          <div className="skeleton" style={{ height: 28, width: '45%', marginBottom: 16 }} />
          <div className="skeleton" style={{ height: 220, width: '100%' }} />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="alert-banner alert-banner--error" role="alert">
        <Icon name="alert-circle" size={18} />
        <span>{loadError}</span>
      </div>
    );
  }

  if (!item) {
    return (
      <EmptyState
        icon="search"
        title="Item not found"
        description="This post may have been deleted."
        action={
          <Button to="/my-posts" variant="primary" showArrow>
            Go to My Posts
          </Button>
        }
      />
    );
  }

  if (item.ownerUid !== user?.uid) {
    return (
      <EmptyState
        icon="shield"
        title="You can only edit your own posts"
        action={
          <Button to={`/items/${itemId}`} variant="primary" showArrow>
            Back to item
          </Button>
        }
      />
    );
  }

  const handleSave = async (payload) => {
    setSubmitError('');
    setSubmitting(true);
    try {
      await updateItem(itemId, payload);
      showToast('Post updated.');
      navigate(`/items/${itemId}`);
    } catch (err) {
      setSubmitError(getFriendlyFirestoreError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="form-page page-enter">
      <PageHero
        backLink={
          <Link to={`/items/${itemId}`} className="back-link">
            <Icon name="arrow-left" size={18} />
            <span>Back to Item</span>
          </Link>
        }
        eyebrow="POST · EDIT REPORT"
        title="Edit your post."
        subtitle="Update details or swap the photo for this report."
      />

      {submitError && (
        <div className="alert-banner alert-banner--error" role="alert">
          <Icon name="alert-circle" size={18} />
          <span>{submitError}</span>
        </div>
      )}

      <ItemForm
        type={item.type}
        initialValues={item}
        submitLabel="Save Changes"
        submitting={submitting}
        onSubmit={handleSave}
        onCancel={() => navigate(`/items/${itemId}`)}
      />
    </div>
  );
}
