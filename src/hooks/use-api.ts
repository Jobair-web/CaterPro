"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { apiGet, friendlyError } from "@/lib/api";

export interface UseApiResult<T> {
  data: T | null; loading: boolean; error: string | null; refetch: () => Promise<void>;
  setData: React.Dispatch<React.SetStateAction<T | null>>;
}

/** Fetch from the Express API. Pass null path to skip. Never leaves a blank page: loading/error are explicit. */
export function useApi<T>(path: string | null, opts?: { auth?: boolean }): UseApiResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(!!path);
  const [error, setError] = useState<string | null>(null);
  const seq = useRef(0);

  const refetch = useCallback(async () => {
    if (!path) { setLoading(false); return; }
    const id = ++seq.current;
    setLoading(true); setError(null);
    try {
      const result = await apiGet<T>(path, opts?.auth ?? true);
      if (seq.current === id) setData(result);
    } catch (err) {
      if (seq.current === id) setError(friendlyError(err, "Failed to load data."));
    } finally {
      if (seq.current === id) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  useEffect(() => { void refetch(); }, [refetch]);
  return { data, loading, error, refetch, setData };
}
