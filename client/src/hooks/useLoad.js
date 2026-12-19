import { useCallback, useEffect, useState } from 'react';

/**
 * Loads data when the component appears and whenever `load` changes.
 * Pass a function that stays the same between renders.
 */
export function useLoad(load) {
  const [state, setState] = useState({ data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Ignores a slow response that arrives after the page has moved on.
    let active = true;
    load().then(
      (data) => active && setState({ data, error: null }),
      (error) => active && setState({ data: null, error }),
    );
    return () => {
      active = false;
    };
  }, [load, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);

  return { ...state, reload };
}
