'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useCollegeSearch, useCompare } from '@/lib/hooks';
import { collegeApi } from '@/lib/api/client';
import { CollegeCardComponent } from '@/components/college/CollegeCard';
import { FilterSidebar } from '@/components/college/FilterSidebar';
import { SearchBar } from '@/components/college/SearchBar';
import { Pagination } from '@/components/ui/Pagination';
import { CollegeCardSkeleton } from '@/components/ui/Skeleton';
import type { CollegeSearchParams } from '@/types';

function CollegesContent() {
  const sp = useSearchParams();
  const router = useRouter();
  const { slugs, add, remove, isAdded, canAdd } = useCompare();

  const [filterMeta, setFilterMeta] = useState<{ states: string[]; feeRange: { min: number; max: number }; exams: string[] }>({
    states: [],
    feeRange: { min: 0, max: 2000000 },
    exams: [],
  });

  useEffect(() => {
    collegeApi.filters().then(r => setFilterMeta(r.data as typeof filterMeta)).catch(() => {});
  }, []);

  const initial: CollegeSearchParams = {
    q: sp.get('q') ?? undefined,
    state: sp.get('state') ?? undefined,
    type: (sp.get('type') as CollegeSearchParams['type']) ?? undefined,
  };

  const { data: colleges, meta, loading, error, params, setQ, setFilter, setPage } = useCollegeSearch(initial);

  const resetFilters = () => {
    setFilter('state', undefined);
    setFilter('type', undefined);
    setFilter('exam', undefined);
    setFilter('maxFees', undefined);
    setFilter('sortBy', undefined);
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px 80px' }}>
      {/* Top search bar */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.8rem', marginBottom: 16 }}>
          Browse Colleges
        </h1>
        <SearchBar
          value={params.q ?? ''}
          onChange={setQ}
          placeholder="Search by college name, city, state…"
        />
      </div>

      <div style={{ display: 'flex', gap: 28, alignItems: 'flex-start' }}>
        {/* Sidebar */}
        <div style={{ display: 'none' }} className="filter-sidebar-wrapper">
          <FilterSidebar
            params={params}
            states={filterMeta.states}
            feeRange={filterMeta.feeRange}
            exams={filterMeta.exams}
            onFilter={setFilter}
            onReset={resetFilters}
          />
        </div>
        <FilterSidebar
          params={params}
          states={filterMeta.states}
          feeRange={filterMeta.feeRange}
          exams={filterMeta.exams}
          onFilter={setFilter}
          onReset={resetFilters}
        />

        {/* Main */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Result count + sort info */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
              {loading ? 'Searching…' : meta ? `${meta.total.toLocaleString()} colleges found` : ''}
            </span>
          </div>

          {/* Error */}
          {error && (
            <div style={{ padding: 24, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius)', color: '#ef4444', marginBottom: 20 }}>
              {error}
            </div>
          )}

          {/* Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
            {loading
              ? Array.from({ length: 9 }).map((_, i) => <CollegeCardSkeleton key={i} />)
              : colleges?.map(c => (
                  <CollegeCardComponent
                    key={c.id}
                    college={c}
                    onAddCompare={slug => isAdded(slug) ? remove(slug) : add(slug)}
                    inCompare={isAdded(c.slug)}
                    canCompare={canAdd}
                  />
                ))
            }
          </div>

          {/* Empty state */}
          {!loading && colleges?.length === 0 && (
            <div style={{ textAlign: 'center', padding: '64px 24px', color: 'var(--text-secondary)' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🏛️</div>
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 8 }}>No colleges found</h3>
              <p>Try adjusting your filters or search query.</p>
              <button className="btn btn-secondary" style={{ marginTop: 16 }} onClick={resetFilters}>
                Clear Filters
              </button>
            </div>
          )}

          {/* Pagination */}
          {meta && (
            <Pagination page={meta.page} totalPages={meta.totalPages} onPage={setPage} />
          )}
        </div>
      </div>
    </div>
  );
}

export default function CollegesPage() {
  return (
    <Suspense fallback={
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
          {Array.from({ length: 9 }).map((_, i) => <CollegeCardSkeleton key={i} />)}
        </div>
      </div>
    }>
      <CollegesContent />
    </Suspense>
  );
}