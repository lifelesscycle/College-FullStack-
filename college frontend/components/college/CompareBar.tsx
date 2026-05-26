'use client';

import Link from 'next/link';
import { useCompare } from '@/lib/hooks';

export function CompareBar() {
  const { slugs, remove, clear } = useCompare();

  if (slugs.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 200,
        background: 'var(--bg-card)',
        borderTop: '1px solid var(--border)',
        padding: '12px 24px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        boxShadow: '0 -8px 32px rgba(0,0,0,0.4)',
      }}
    >
      <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 13, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
        Compare ({slugs.length}/3)
      </span>
      <div style={{ display: 'flex', gap: 8, flex: 1, overflowX: 'auto' }}>
        {slugs.map(slug => (
          <div
            key={slug}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'var(--bg-elevated)',
              border: '1px solid var(--accent-dim)',
              borderRadius: 8,
              padding: '4px 10px',
              whiteSpace: 'nowrap',
              fontSize: 13,
            }}
          >
            <span style={{ color: 'var(--text-secondary)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {slug}
            </span>
            <button
              onClick={() => remove(slug)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 16, lineHeight: 1, padding: 0 }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
        <button className="btn btn-ghost" style={{ fontSize: 13 }} onClick={clear}>Clear</button>
        <Link
          href={`/colleges/compare?slugs=${slugs.join(',')}`}
          className="btn btn-primary"
          style={{ fontSize: 13 }}
        >
          Compare Now →
        </Link>
      </div>
    </div>
  );
}