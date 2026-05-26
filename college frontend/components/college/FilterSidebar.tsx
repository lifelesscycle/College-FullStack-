'use client';

import type { CollegeSearchParams, CollegeType, ExamType } from '@/types';
import { COLLEGE_TYPE_LABELS, EXAM_LABELS, formatFees } from '@/lib/utils';

interface Props {
  params: CollegeSearchParams;
  states: string[];
  feeRange: { min: number; max: number };
  exams: string[];
  onFilter: <K extends keyof CollegeSearchParams>(key: K, value: CollegeSearchParams[K]) => void;
  onReset: () => void;
}

const COLLEGE_TYPES = Object.keys(COLLEGE_TYPE_LABELS) as CollegeType[];
const EXAMS = Object.keys(EXAM_LABELS) as ExamType[];

export function FilterSidebar({ params, states, feeRange, onFilter, onReset }: Props) {
  const hasFilters = !!(params.state || params.type || params.exam || params.minFees || params.maxFees);

  return (
    <aside style={{ width: 240, flexShrink: 0 }}>
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          padding: 20,
          position: 'sticky',
          top: 80,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '0.9rem' }}>Filters</span>
          {hasFilters && (
            <button
              className="btn btn-ghost"
              style={{ fontSize: 12, padding: '3px 8px', color: 'var(--accent)' }}
              onClick={onReset}
            >
              Clear all
            </button>
          )}
        </div>

        {/* Sort */}
        <FilterSection label="Sort By">
          <select
            className="input"
            style={{ fontSize: 13 }}
            value={`${params.sortBy ?? 'nirfRank'}-${params.sortOrder ?? 'asc'}`}
            onChange={e => {
              const [by, order] = e.target.value.split('-');
              onFilter('sortBy', by as CollegeSearchParams['sortBy']);
              onFilter('sortOrder', order as 'asc' | 'desc');
            }}
          >
            <option value="nirfRank-asc">NIRF Rank (Best first)</option>
            <option value="rating-desc">Rating (High to low)</option>
            <option value="fees-asc">Fees (Low to high)</option>
            <option value="fees-desc">Fees (High to low)</option>
            <option value="name-asc">Name (A–Z)</option>
          </select>
        </FilterSection>

        {/* State */}
        <FilterSection label="State">
          <select
            className="input"
            style={{ fontSize: 13 }}
            value={params.state ?? ''}
            onChange={e => onFilter('state', e.target.value || undefined)}
          >
            <option value="">All States</option>
            {states.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </FilterSection>

        {/* Type */}
        <FilterSection label="College Type">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {COLLEGE_TYPES.map(t => (
              <button
                key={t}
                className={`badge ${params.type === t ? 'badge-accent' : 'badge-muted'}`}
                style={{ cursor: 'pointer', border: 'none', background: params.type === t ? 'var(--accent-glow)' : undefined }}
                onClick={() => onFilter('type', params.type === t ? undefined : t)}
              >
                {COLLEGE_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </FilterSection>

        {/* Exam */}
        <FilterSection label="Entrance Exam">
          <select
            className="input"
            style={{ fontSize: 13 }}
            value={params.exam ?? ''}
            onChange={e => onFilter('exam', (e.target.value as ExamType) || undefined)}
          >
            <option value="">Any Exam</option>
            {EXAMS.map(ex => <option key={ex} value={ex}>{EXAM_LABELS[ex]}</option>)}
          </select>
        </FilterSection>

        {/* Fees */}
        <FilterSection label={`Max Fees: ${formatFees(params.maxFees ?? feeRange.max)}`}>
          <input
            type="range"
            min={feeRange.min}
            max={feeRange.max}
            step={10000}
            value={params.maxFees ?? feeRange.max}
            onChange={e => onFilter('maxFees', Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>
            <span>{formatFees(feeRange.min)}</span>
            <span>{formatFees(feeRange.max)}</span>
          </div>
        </FilterSection>
      </div>
    </aside>
  );
}

function FilterSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
        {label}
      </label>
      {children}
    </div>
  );
}