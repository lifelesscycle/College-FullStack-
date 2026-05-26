'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { CollegeSearchParams, PaginationMeta } from '@/types';
import { collegeApi } from '@/lib/api/client';

// ─── Generic fetch hook ───────────────────────────────────────────────────────
export function useFetch<T>(
  fetcher: () => Promise<{ data: T; meta?: PaginationMeta }>,
  deps: unknown[] = [],
) {
  const [data, setData] = useState<T | null>(null);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      setData(result.data);
      setMeta(result.meta ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { load(); }, [load]);

  return { data, meta, loading, error, refetch: load };
}

// ─── College search with debounce ─────────────────────────────────────────────
export function useCollegeSearch(initial: CollegeSearchParams = {}) {
  const [params, setParams] = useState<CollegeSearchParams>({ page: 1, limit: 12, ...initial });
  const [debouncedQ, setDebouncedQ] = useState(params.q ?? '');
  const timerRef = useRef<NodeJS.Timeout>();

  const setQ = useCallback((q: string) => {
    setParams(p => ({ ...p, q, page: 1 }));
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setDebouncedQ(q), 350);
  }, []);

  const setFilter = useCallback(
    <K extends keyof CollegeSearchParams>(key: K, value: CollegeSearchParams[K]) => {
      setParams(p => ({ ...p, [key]: value, page: 1 }));
    },
    [],
  );

  const setPage = useCallback((page: number) => {
    setParams(p => ({ ...p, page }));
  }, []);

  const activeParams = { ...params, q: debouncedQ };

  const { data, meta, loading, error } = useFetch(
    () => collegeApi.search(activeParams),
    [JSON.stringify(activeParams)],
  );

  return { data, meta, loading, error, params, setQ, setFilter, setPage };
}

// ─── Compare store (local state) ─────────────────────────────────────────────
const MAX_COMPARE = 3;

export function useCompare() {
  const [slugs, setSlugs] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      return JSON.parse(localStorage.getItem('compare-slugs') ?? '[]');
    } catch { return []; }
  });

  const persist = (next: string[]) => {
    setSlugs(next);
    localStorage.setItem('compare-slugs', JSON.stringify(next));
  };

  const add = (slug: string) => {
    if (slugs.includes(slug) || slugs.length >= MAX_COMPARE) return;
    persist([...slugs, slug]);
  };

  const remove = (slug: string) => persist(slugs.filter(s => s !== slug));
  const clear = () => persist([]);
  const isAdded = (slug: string) => slugs.includes(slug);
  const canAdd = slugs.length < MAX_COMPARE;

  return { slugs, add, remove, clear, isAdded, canAdd, count: slugs.length };
}

// ─── Debounce hook ────────────────────────────────────────────────────────────
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}