"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Loads data, keeps the last good value while refreshing, drops stale replies. */
export function useLoad<T>(load: () => Promise<T>, key: string) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  const loader = useRef(load);
  loader.current = load;
  const latest = useRef(0);

  const refresh = useCallback(async () => {
    const run = ++latest.current;
    setState((old) => ({ ...old, loading: true }));
    try {
      const data = await loader.current();
      if (run === latest.current) setState({ data, loading: false });
    } catch (cause) {
      const error = cause instanceof Error ? cause.message : "Something went wrong.";
      if (run === latest.current) setState((old) => ({ data: old.data, error, loading: false }));
    }
  }, []);

  useEffect(() => {
    setState({ loading: true });
    void refresh();
  }, [key, refresh]);

  return { ...state, refresh };
}
