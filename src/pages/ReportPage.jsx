import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icons';
import { ItemForm } from '../components/ItemForm';
import { PageHero } from '../components/ui/PageHero';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { createItem } from '../services/itemsService';
import { getFriendlyFirestoreError } from '../utils/errorMessages';

export function ReportPage({ type = 'lost' }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const isFound = type === 'found';

  const handleCreate = async (payload) => {
    setSubmitError('');
    setSubmitting(true);
    try {
      const newId = await createItem(payload, user);
      showToast(
        isFound
          ? 'Found item posted! Thank you for helping out.'
          : 'Lost item posted! We will show it in Browse.'
      );
      navigate(`/items/${newId}`);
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
          <Link to="/" className="back-link">
            <Icon name="arrow-left" size={18} />
            <span>Back to Home</span>
          </Link>
        }
        eyebrow={isFound ? 'REPORT · FOUND ITEM' : 'REPORT · LOST ITEM'}
        title={isFound ? 'Report a found item.' : 'Report a lost item.'}
        subtitle={
          isFound
            ? 'Share details of what you picked up so the owner can verify and claim it.'
            : 'Tell campus members what went missing and where you last saw it.'
        }
      />

      {submitError && (
        <div className="alert-banner alert-banner--error" role="alert">
          <Icon name="alert-circle" size={18} />
          <span>{submitError}</span>
        </div>
      )}

      <ItemForm
        key={type}
        type={type}
        submitting={submitting}
        onSubmit={handleCreate}
        onCancel={() => navigate(-1)}
      />
    </div>
  );
}
