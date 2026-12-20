import { useState } from 'react';
import { deleteApplication } from '../services/application.service.js';

/**
 * Deletes after confirmation, then calls `onDone`.
 * While `dialogProps` is set, show a DeleteDialog with them.
 */
export function useDeleteApplication(onDone) {
  const [application, setApplication] = useState(null);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function askToDelete(target) {
    setError(null);
    setApplication(target);
  }

  async function handleConfirm() {
    setError(null);
    setIsDeleting(true);
    try {
      await deleteApplication(application.id);
      setApplication(null);
      onDone();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setIsDeleting(false);
    }
  }

  const dialogProps = application && {
    application,
    error,
    isDeleting,
    onCancel: () => setApplication(null),
    onConfirm: handleConfirm,
  };

  return { askToDelete, dialogProps };
}
