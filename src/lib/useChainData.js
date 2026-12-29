"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Keep results scoped to a chain, wallet and page. A response for a previous
 * selection can't populate the current view.
 */
export function useChainData(fetcher, deps = [], options = {}) {
  const { pollMs = 0, enabled = true, retryMs = 0 } = options;
  const key = JSON.stringify([enabled, ...deps]);
  const [response, setResponse] = useState(null);
  const [revision, setRevision] = useState(0);
  const refetch = useCallback(() => setRevision((previous) => previous + 1), []);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let timer;

    async function load() {
      let interval = pollMs;
      try {
        const data = await fetcher();
        if (active) setResponse({ key, data, error: null });
      } catch (error) {
        if (active) {
          setResponse((previous) => ({ key, data: previous?.key === key ? previous.data : null, error }));
        }
        interval = retryMs || interval;
      }
      if (active && interval > 0) timer = setTimeout(load, interval);
    }

    load();
    return () => {
      active = false;
      clearTimeout(timer);
    };
    // Callers declare the data identity via deps. Inline fetchers are intentional.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled, revision, pollMs, retryMs]);

  const current = enabled && response?.key === key ? response : null;
  return { data: current?.data ?? null, error: current?.error ?? null, loading: enabled && !current, refetch };
}
