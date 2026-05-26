'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useFetch, useCompare } from '@/lib/hooks';
import { collegeApi } from '@/lib/api/client';
import { StarRating } from '@/components/college/StarRating';
import { DetailSkeleton } from '@/components/ui/Skeleton';
import { formatFees, formatPackage, EXAM_LABELS, DEGREE_LABELS, timeSince } from '@/lib/utils';
import type { CollegeDetail, PlacementItem, CourseItem, Review } from '@/types';

export function CollegeDetailClient({ slug }: { slug: string }) {
  const [tab, setTab] = useState<'overview' | 'courses' | 'placements' | 'reviews'>('overview');
  const { data: college, loading, error } = useFetch(
    () => collegeApi.detail(slug),
    [slug],
  );
  const { add, remove, isAdded, canAdd } = useCompare();

  if (loading) return <DetailSkeleton />;
  if (error || !college) return (
    <div style={{ textAlign: 'center', padding: '80px 24px', color: 'var(--text-secondary)' }}>
      <div style={{ fontSize: 48 }}>😕</div>
      <h2 style={{ fontFamily: 'Syne' }}>College not found</h2>
      <Link href="/colleges" className="btn btn-primary" style={{ marginTop: 20, display: 'inline-flex' }}>
        Browse Colleges
      </Link>
    </div>
  );

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px 80px' }}>
      {/* Hero header */}
      <div
        style={{
          background: 'linear-gradient(135deg, var(--bg-card) 0%, var(--bg-elevated) 100%)',
          borderBottom: '1px solid var(--border)',
          margin: '0 -24px',
          padding: '40px 24px 0',
        }}
      >
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          {/* Breadcrumb */}
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
            <Link href="/colleges" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Colleges</Link>
            {' / '}
            <span style={{ color: 'var(--text-secondary)' }}>{college.name}</span>
          </div>

          <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            {/* Logo placeholder */}
            <div
              style={{
                width: 72, height: 72, borderRadius: 16, flexShrink: 0,
                background: 'var(--accent)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'Syne', fontWeight: 800, fontSize: 24, color: 'white',
              }}
            >
              {college.name.slice(0, 2).toUpperCase()}
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
                <span className="badge badge-accent">{college.type}</span>
                {college.nirfRank && <span className="badge badge-muted">NIRF #{college.nirfRank}</span>}
                {college.accreditation && <span className="badge badge-muted">{college.accreditation}</span>}
              </div>
              <h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.6rem', marginBottom: 6 }}>
                {college.name}
              </h1>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', color: 'var(--text-secondary)', fontSize: 14 }}>
                <span>📍 {college.city}, {college.state}</span>
                {college.established && <span>🏛️ Est. {college.established}</span>}
                {college.website && (
                  <a href={college.website} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>
                    🌐 Website
                  </a>
                )}
              </div>
            </div>

            {/* Quick stats */}
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              <StatBox label="Rating" value={<StarRating value={college.overallRating} size="md" />} sub={`${college.ratingCount} reviews`} />
              <StatBox label="Fees (min)" value={formatFees(college.minFees)} sub="per year" />
              <StatBox label="Fees (max)" value={formatFees(college.maxFees)} sub="per year" />
            </div>
          </div>

          {/* Action bar */}
          <div style={{ display: 'flex', gap: 10, marginTop: 24, paddingBottom: 0 }}>
            <button
              className={`btn ${isAdded(slug) ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: 13 }}
              onClick={() => isAdded(slug) ? remove(slug) : add(slug)}
              disabled={!isAdded(slug) && !canAdd}
            >
              {isAdded(slug) ? '✓ In Compare' : '⚖ Add to Compare'}
            </button>
          </div>

          {/* Tabs */}
          <div className="tabs" style={{ marginTop: 20 }}>
            {(['overview', 'courses', 'placements', 'reviews'] as const).map(t => (
              <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
                {t === 'reviews' && ` (${college.ratingCount})`}
                {t === 'courses' && ` (${college.courses.length})`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab content */}
      <div style={{ paddingTop: 32 }}>
        {tab === 'overview' && <OverviewTab college={college} />}
        {tab === 'courses' && <CoursesTab courses={college.courses} />}
        {tab === 'placements' && <PlacementsTab placements={college.placements} />}
        {tab === 'reviews' && <ReviewsTab slug={slug} reviews={college.reviews} distribution={college.ratingDistribution} />}
      </div>
    </div>
  );
}

function StatBox({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '12px 20px', background: 'var(--bg)', borderRadius: 10, minWidth: 90 }}>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '1rem' }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function OverviewTab({ college }: { college: CollegeDetail }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 28, alignItems: 'flex-start' }}>
      <div>
        <Section title="About">
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>{college.description}</p>
        </Section>
        <Section title="Location">
          <p style={{ color: 'var(--text-secondary)' }}>{college.address}</p>
        </Section>
      </div>

      <div>
        <Section title="Quick Facts">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { label: 'Type', value: college.type },
              { label: 'State', value: college.state },
              { label: 'City', value: college.city },
              college.established && { label: 'Established', value: college.established },
              college.accreditation && { label: 'Accreditation', value: college.accreditation },
              { label: 'Total Courses', value: college.courses.length },
            ].filter(Boolean).map((row: any) => (
              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: '1px solid var(--border-subtle)', fontSize: 14 }}>
                <span style={{ color: 'var(--text-muted)' }}>{row.label}</span>
                <span style={{ fontWeight: 500 }}>{row.value}</span>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}

function CoursesTab({ courses }: { courses: CourseItem[] }) {
  return (
    <div>
      <div style={{ display: 'grid', gap: 12 }}>
        {courses.map(c => (
          <div key={c.id} className="card" style={{ padding: '16px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
              <div>
                <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                  <span className="badge badge-muted">{DEGREE_LABELS[c.degree] ?? c.degree}</span>
                  <span className="badge badge-muted">{c.duration}yr</span>
                  {c.examAccepted.map(e => (
                    <span key={e} className="badge badge-accent">{EXAM_LABELS[e] ?? e}</span>
                  ))}
                </div>
                <h4 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '0.95rem' }}>{c.name}</h4>
                {c.seats && <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{c.seats} seats</span>}
              </div>
              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', textAlign: 'right' }}>
                <div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Fees/yr</div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--accent)' }}>{formatFees(c.fees)}</div>
                </div>
                {c.minRank && c.maxRank && (
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Rank range</div>
                    <div style={{ fontWeight: 600 }}>{c.minRank.toLocaleString()} – {c.maxRank.toLocaleString()}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PlacementsTab({ placements }: { placements: PlacementItem[] }) {
  const sorted = [...placements].sort((a, b) => b.year - a.year);
  const latest = sorted[0];

  return (
    <div>
      {latest && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 32 }}>
          {[
            { label: 'Avg Package', value: formatPackage(latest.avgPackage), color: 'var(--accent)' },
            { label: 'Highest Package', value: formatPackage(latest.highestPackage), color: 'var(--safe)' },
            { label: 'Placement Rate', value: `${latest.placementRate}%`, color: 'var(--moderate)' },
            { label: 'Students Placed', value: latest.totalStudents.toLocaleString(), color: 'var(--text-primary)' },
          ].map(s => (
            <div key={s.label} className="card" style={{ padding: '20px 24px', textAlign: 'center' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                {s.label}
              </div>
              <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.5rem', color: s.color }}>
                {s.value}
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>FY {latest.year}</div>
            </div>
          ))}
        </div>
      )}

      <Section title="Year-wise Placements">
        <div style={{ display: 'grid', gap: 12 }}>
          {sorted.map(p => (
            <div key={p.year} className="card" style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <span style={{ fontFamily: 'Syne', fontWeight: 700, color: 'var(--accent)', minWidth: 50 }}>{p.year}</span>
                <div style={{ display: 'flex', gap: 24, flex: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <Stat label="Avg" value={formatPackage(p.avgPackage)} />
                  <Stat label="Highest" value={formatPackage(p.highestPackage)} />
                  <Stat label="Rate" value={`${p.placementRate}%`} />
                  <Stat label="Students" value={p.totalStudents.toLocaleString()} />
                </div>
              </div>
              {p.topRecruiters.length > 0 && (
                <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {p.topRecruiters.map(r => (
                    <span key={r} style={{ fontSize: 12, padding: '2px 8px', background: 'var(--bg-elevated)', borderRadius: 6, color: 'var(--text-secondary)' }}>
                      {r}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

function ReviewsTab({ slug, reviews, distribution }: { slug: string; reviews: Review[]; distribution: { star: number; count: number }[] }) {
  const total = distribution.reduce((s, d) => s + d.count, 0);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 28, alignItems: 'flex-start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {reviews.map(r => (
          <div key={r.id} className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, color: 'white' }}>
                  {r.userName[0].toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{r.userName}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Batch {r.batch} · {timeSince(r.createdAt)}</div>
                </div>
              </div>
              <StarRating value={r.rating} size="sm" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {r.pros && (
                <div style={{ background: 'rgba(34,197,94,0.07)', border: '1px solid rgba(34,197,94,0.15)', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
                  <div style={{ color: 'var(--safe)', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', marginBottom: 4 }}>👍 Pros</div>
                  {r.pros}
                </div>
              )}
              {r.cons && (
                <div style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
                  <div style={{ color: 'var(--ambitious)', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', marginBottom: 4 }}>👎 Cons</div>
                  {r.cons}
                </div>
              )}
            </div>
          </div>
        ))}
        {reviews.length === 0 && (
          <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-secondary)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📝</div>
            No reviews yet. Be the first to review!
          </div>
        )}
      </div>

      {/* Rating distribution */}
      <div>
        <Section title="Rating Breakdown">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[5,4,3,2,1].map(star => {
              const d = distribution.find(x => x.star === star);
              const count = d?.count ?? 0;
              const pct = total > 0 ? (count / total) * 100 : 0;
              return (
                <div key={star} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13 }}>
                  <span style={{ color: '#f59e0b', width: 12 }}>{'★'.repeat(star)}</span>
                  <div style={{ flex: 1, height: 6, background: 'var(--bg-elevated)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: 'var(--accent)', borderRadius: 3, transition: 'width 0.5s ease' }} />
                  </div>
                  <span style={{ color: 'var(--text-muted)', width: 24, textAlign: 'right' }}>{count}</span>
                </div>
              );
            })}
          </div>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '1rem', marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ textAlign: 'right' }}>
      <div style={{ color: 'var(--text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
      <div style={{ fontWeight: 600, fontSize: 14 }}>{value}</div>
    </div>
  );
}