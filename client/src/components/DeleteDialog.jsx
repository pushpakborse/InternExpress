import { useLayoutEffect, useRef } from 'react';

export default function DeleteDialog({ application, error, isDeleting, onCancel, onConfirm }) {
  const dialogRef = useRef(null);

  // Closing before removal lets the browser return focus to the button that opened it.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function handleCancel(event) {
    event.preventDefault();
    onCancel();
  }

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="delete-title"
      onCancel={handleCancel}
    >
      <h2 id="delete-title">Delete this application?</h2>
      <p>
        {application.role} at {application.company} and its status history will be removed. This
        cannot be undone.
      </p>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      <div className="form__actions">
        <button type="button" className="button button--secondary" onClick={onCancel}>
          Keep it
        </button>
        <button
          type="button"
          className="button button--danger"
          disabled={isDeleting}
          onClick={onConfirm}
        >
          {isDeleting ? 'Deleting…' : 'Delete application'}
        </button>
      </div>
    </dialog>
  );
}
