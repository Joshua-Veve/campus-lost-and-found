import { useEffect, useId, useRef } from 'react';

// Nielsen #5 (Error prevention): require explicit confirmation via a native <dialog>
// before permanent actions such as deleting a post.
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  busy = false,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleCancel = (e) => {
    e.preventDefault();
    if (!busy) {
      onCancel();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      aria-labelledby={titleId}
      aria-describedby={descId}
      onCancel={handleCancel}
    >
      <h1 id={titleId} className="dialog-title">
        {title}
      </h1>
      <p id={descId} className="dialog-desc">
        {description}
      </p>
      <div className="dialog-actions">
        {/* Safe action receives initial focus to prevent accidental destructive confirmation */}
        <button
          type="button"
          className="btn btn-outline"
          autoFocus
          disabled={busy}
          onClick={onCancel}
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          className="btn btn-danger"
          disabled={busy}
          onClick={onConfirm}
        >
          {busy ? 'Deleting…' : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
