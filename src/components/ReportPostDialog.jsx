import { useEffect, useId, useRef, useState } from 'react';
import { REPORT_REASONS } from '../services/reportsService';
import { Icon } from './Icons';

export function ReportPostDialog({ open, itemTitle, busy = false, onSubmit, onCancel }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [note, setNote] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setReason(REPORT_REASONS[0]);
      setNote('');
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSubmit({ reason, note });
  };

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <h1 id={titleId} className="dialog-title">
        Report this post
      </h1>
      <p className="dialog-desc">
        Flag &ldquo;{itemTitle}&rdquo; for campus moderator review.
      </p>

      <form onSubmit={handleSubmit}>
        <fieldset className="report-reasons-fieldset">
          <legend className="field-label">Reason</legend>
          <div className="report-reasons-list">
            {REPORT_REASONS.map((r) => (
              <label key={r} className="report-reason-option">
                <input
                  type="radio"
                  name="reportReason"
                  value={r}
                  checked={reason === r}
                  onChange={() => setReason(r)}
                />
                <span>{r}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="field">
          <div className="field-label-row">
            <label htmlFor="report-note">Note (optional)</label>
            <span className="field-counter">{note.length}/200</span>
          </div>
          <textarea
            id="report-note"
            className="textarea report-note-textarea"
            maxLength={200}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add context for moderators..."
          />
        </div>

        <div className="dialog-actions">
          <button
            type="button"
            className="btn btn-outline"
            autoFocus
            disabled={busy}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Submitting…' : 'Submit report'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
