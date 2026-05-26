'use client';

import Link from 'next/link';
import type { CollegeCard } from '@/types';
import { formatFees, cn } from '@/lib/utils';
import { StarRating } from './StarRating';

interface Props {
  college: CollegeCard;
  onAddCompare?: (slug: string) => void;
  inCompare?: boolean;
  canCompare?: boolean;
  onSave?: (id: string) => void;
  isSaved?: boolean;
}

export function CollegeCardComponent({ college, onAddCompare, inCompare, canCompare = true, onSave, isSaved }: Props) {
  return (
    <div className="card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Header strip */}
      <div
        style={{
          height: 4,
          background: inCompare ? 'var(--accent)' : 'var(--border)',
          transition: 'background 0.2s',
        }}
      />

      <div style={{ padding: '20px 20px 16px' }}>
        {/* Top row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-accent">{college.type}</span>
              {college.nirfRank && (
                <span className="badge badge-muted">NIRF #{college.nirfRank}</span>
              )}
            </div>
            <Link href={`/colleges/${college.slug}`} style={{ textDecoration: 'none' }}>
              <h3
                style={{
                  fontFamily: 'Syne', fontWeight: 700, fontSize: '0.95rem',
                  color: 'var(--text-primary)', lineHeight: 1.3,
                  overflow: 'hidden', textOverflow: 'ellipsis',
                  display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                }}
              >
                {college.name}
              </h3>
            </Link>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 4 }}>
              📍 {college.city}, {college.state}
            </p>
          </div>

          {/* Save button */}
          {onSave && (
            <button
              className="btn btn-ghost"
              style={{ padding: '6px 8px', fontSize: 18, flexShrink: 0 }}
              onClick={() => onSave(college.id)}
              title={isSaved ? 'Unsave' : 'Save'}
            >
              {isSaved ? '🔖' : '🏷️'}
            </button>
          )}
        </div>

        {/* Metrics row */}
        <div
          style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
            gap: 12, padding: '12px 0', borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>
              Rating
            </div>
            <StarRating value={college.overallRating} size="sm" />
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: 1 }}>
              ({college.ratingCount})
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>
              Fees
            </div>
            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
              {formatFees(college.minFees)}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>
              to {formatFees(college.maxFees)}
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>
              Tags
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {college.tags.slice(0, 2).map(t => (
                <span key={t} style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', background: 'var(--bg-elevated)', padding: '1px 6px', borderRadius: 4 }}>
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <Link
            href={`/colleges/${college.slug}`}
            className="btn btn-primary"
            style={{ flex: 1, fontSize: 13, padding: '8px' }}
          >
            View Details
          </Link>
          <button
            className={cn('btn', inCompare ? 'btn-primary' : 'btn-secondary')}
            style={{ fontSize: 13, padding: '8px 14px' }}
            onClick={() => onAddCompare?.(college.slug)}
            disabled={!inCompare && !canCompare}
            title={!canCompare && !inCompare ? 'Max 3 colleges in compare' : undefined}
          >
            {inCompare ? '✓ Added' : '⚖ Compare'}
          </button>
        </div>
      </div>
    </div>
  );
}