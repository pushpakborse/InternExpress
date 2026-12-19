import { useState } from 'react';

/** Reads a form's values, sends them, and keeps track of progress and errors. */
export function useSubmit(send) {
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));

    setError(null);
    setIsSubmitting(true);
    try {
      await send(values);
    } catch (submitError) {
      setError(submitError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return { handleSubmit, isSubmitting, message: error?.message, fieldErrors: error?.fields ?? {} };
}
