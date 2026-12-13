import { useCallback, useEffect, useRef, useState, type DependencyList } from "react";

export interface UseAsyncQueryOptions<T> {
  enabled?: boolean;
  initialData?: T;
}

export interface UseAsyncQueryResult<T> {
  data: T | undefined;
  loading: boolean;
  error: unknown;
  reload: () => void;
  setData: React.Dispatch<React.SetStateAction<T | undefined>>;
}

function isAbortError(err: unknown): boolean {
  return (
    err instanceof DOMException && err.name === "AbortError"
  );
}

/**
 * Generic async data loader hook with AbortController cancellation,
 * React 19 strict-effect safety, and manual reload support.
 */
export function useAsyncQuery<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: DependencyList,
  options: UseAsyncQueryOptions<T> = {},
): UseAsyncQueryResult<T> {
  const { enabled = true, initialData } = options;
  const [data, setData] = useState<T | undefined>(initialData);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<unknown>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  const reload = useCallback(() => {
    setReloadTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    if (!enabled) {
      let active = true;
      const stop = async () => {
        await Promise.resolve();
        if (active) setLoading(false);
      };
      void stop();
      return () => {
        active = false;
      };
    }

    const controller = new AbortController();
    let active = true;

    const run = async () => {
      await Promise.resolve();
      if (!active || controller.signal.aborted) return;
      setLoading(true);
      setError(null);
      try {
        const result = await fetcherRef.current(controller.signal);
        if (active && !controller.signal.aborted) {
          setData(result);
        }
      } catch (err: unknown) {
        if (active && !controller.signal.aborted && !isAbortError(err)) {
          setError(err);
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void run();
    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, enabled, reloadTick]);

  return { data, loading, error, reload, setData };
}

export default useAsyncQuery;
