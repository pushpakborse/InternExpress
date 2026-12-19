import { useState } from 'react';
import { deleteApplication } from '../services/application.service.js';

/** Asks for confirmation, deletes, then calls `onDone`. */
export function useDeleteApplication(onDone) {
  const [error, setError] = useState(null);

  async function confirmAndDelete({ id, company, role }) {
    if (!window.confirm(`Delete your ${role} application to ${company}? This cannot be undone.`)) {
      return;
    }
    setError(null);
    try {
      await deleteApplication(id);
      onDone();
    } catch (failure) {
      setError(failure.message);
    }
  }

  return { confirmAndDelete, deleteError: error };
}
