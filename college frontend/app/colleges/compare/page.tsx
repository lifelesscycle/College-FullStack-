'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useFetch } from '@/lib/hooks';
import { collegeApi } from '@/lib/api/client';
import { formatFees, formatPackage, EXAM_LABELS } from '@/lib/utils';
import { StarRating } from '@/components/college/StarRating';
import type { CollegeDetail } from '@/types';

function CompareContent() {
  const sp = useSearchParams();
  const rawSlugs = sp.get('slugs');
  const slugs = rawSlugs ? rawSlugs.split(',').slice(0, 3) : [];

  const { data: colleges, loading, error } = useFetch(
    () => slugs.length >= 2 ? collegeApi.compare(slugs) : Promise.resolve({ data: [] }),
    [rawSlugs],
  );

  if (slugs.length < 2) return <EmptyCompare />;
  if (loading) return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: 40 }}>
      <div style={{ display: 'flex', gap: 20 }}>
        {slugs.map(s => <div key={s} className="skeleton" style={{ flex: 1, height: 600, borderRadius: 12 }} />)}
      </div>
    </div>
  );
  if (error || !colleges?.length) return (
    <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-secondary)' }}>
      <p>{error ?? 'Failed to load colleges'}</p>
      <Link href="/colleges" className="btn btn-primary" style={{ marginTop: 16, display: 'inline-flex' }}>Go Back</Link>
    </div>
  );

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px 80px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.8rem', marginBottom: 8 }}>
          Compare Colleges
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Side-by-side comparison · {colleges.length} colleges
        </p>
      </div>

      <CompareTable colleges={colleges} />
    </div>
  );
}

function CompareTable({ colleges }: { colleges: CollegeDetail[] }) {
  const latestPlacements = colleges.map(c =>
    c.placements.sort((a, b) => b.year - a.year)[0]
  );

  const sections: {
    title: string;
    rows: { label: string; render: (c: CollegeDetail, i: number) => React.ReactNode }[];
  }[] = [
    {
      title: 'Basic Info',
      rows: [
        { label: 'Location', render: c => `${c.city}, ${c.state}` },
        { label: 'Type', render: c => <span className="badge badge-accent">{c.type}</span> },
        { label: 'NIRF Rank', render: c => c.nirfRank ? `#${c.nirfRank}` : '—' },
        { label: 'Established', render: c => c.established ?? '—' },
        { label: 'Accreditation', render: c => c.accreditation ?? '—' },
      ],
    },
    {
      title: 'Fees',
      rows: [
        { label: 'Min Fees/yr', render: c => <span style={{ color: 'var(--safe)', fontWeight: 600 }}>{formatFees(c.minFees)}</span> },
        { label: 'Max Fees/yr', render: c => <span style={{ color: 'var(--ambitious)', fontWeight: 600 }}>{formatFees(c.maxFees)}</span> },
      ],
    },
    {
      title: 'Ratings',
      rows: [
        { label: 'Overall Rating', render: c => <StarRating value={c.overallRating} size="sm" /> },
        { label: 'Total Reviews', render: c => c.ratingCount.toLocaleString() },
      ],
    },
    {
      title: 'Placements (Latest Year)',
      rows: [
        { label: 'Avg Package', render: (_, i) => latestPlacements[i] ? <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{formatPackage(latestPlacements[i]!.avgPackage)}</span> : '—' },
        { label: 'Highest Package', render: (_, i) => latestPlacements[i] ? formatPackage(latestPlacements[i]!.highestPackage) : '—' },
        { label: 'Placement Rate', render: (_, i) => latestPlacements[i] ? `${latestPlacements[i]!.placementRate}%` : '—' },
        { label: 'Year', render: (_, i) => latestPlacements[i]?.year ?? '—' },
      ],
    },
    {
      title: 'Courses',
      rows: [
        { label: '# Courses', render: c => c.courses.length },
        {
          label: 'Exams Accepted',
          render: c => {
            const exams = [...new Set(c.courses.flatMap(co => co.examAccepted))];
            return (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {exams.map(e => <span key={e} className="badge badge-muted" style={{ fontSize: 10 }}>{EXAM_LABELS[e] ?? e}</span>)}
              </div>
            );
          },
        },
      ],
    },
  ];

  const colW = `${100 / (colleges.length + 1)}%`;

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        {/* College name header row */}
        <thead>
          <tr>
            <th style={{ width: colW, padding: '12px 16px', borderBottom: '2px solid var(--border)' }} />
            {colleges.map(c => (
              <th key={c.id} style={{ width: colW, padding: '12px 16px', borderBottom: '2px solid var(--accent)', textAlign: 'center', verticalAlign: 'top' }}>
                <Link href={`/colleges/${c.slug}`} style={{ textDecoration: 'none' }}>
                  <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.3, marginBottom: 4 }}>
                    {c.name}
                  </div>
                </Link>
                <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{c.city}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sections.map(section => (
            <>
              {/* Section header */}
              <tr key={section.title + '-header'}>
                <td
                  colSpan={colleges.length + 1}
                  style={{
                    padding: '16px 16px 8px',
                    fontFamily: 'Syne', fontWeight: 700, fontSize: '0.8rem',
                    color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em',
                    background: 'var(--accent-glow)',
                    borderRadius: 6,
                  }}
                >
                  {section.title}
                </td>
              </tr>
              {section.rows.map(row => (
                <tr key={row.label} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap' }}>
                    {row.label}
                  </td>
                  {colleges.map((c, i) => (
                    <td key={c.id} style={{ padding: '12px 16px', textAlign: 'center', fontSize: 14 }}>
                      {row.render(c, i)}
                    </td>
                  ))}
                </tr>
              ))}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EmptyCompare() {
  return (
    <div style={{ maxWidth: 600, margin: '80px auto', textAlign: 'center', padding: '0 24px' }}>
      <div style={{ fontSize: 64, marginBottom: 24 }}>⚖️</div>
      <h2 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.6rem', marginBottom: 12 }}>
        No colleges selected
      </h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>
        Browse colleges and click <strong>"Compare"</strong> on 2–3 colleges to compare them side by side.
      </p>
      <Link href="/colleges" className="btn btn-primary">
        Browse Colleges
      </Link>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div style={{ padding: 40 }}>Loading…</div>}>
      <CompareContent />
    </Suspense>
  );
}