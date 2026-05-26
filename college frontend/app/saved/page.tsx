'use client';

import Link from 'next/link';
import { useFetch } from '@/lib/hooks';
import { collegeApi } from '@/lib/api/client';
import { useSession } from 'next-auth/react';
import { useCallback, useState } from 'react';
import { formatFees, timeSince } from '@/lib/utils';
import { StarRating } from '@/components/college/StarRating';

export default function SavedPage() {
  const { data: session, status } = useSession();
  const { data: saved, loading, refetch } = useFetch(
    () => session ? collegeApi.saved() : Promise.resolve({ data: [] }),
    [session?.user?.email],
  );

  const unsave = useCallback(async (savedId: string) => {
    await collegeApi.unsave(savedId);
    refetch();
  }, [refetch]);

  if (status === 'loading') return null;

  if (!session) return (
    <div style={{ textAlign: 'center', padding: '80px 24px' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🔖</div>
      <h2 style={{ fontFamily: 'Syne', fontWeight: 800 }}>Sign in to view saved colleges</h2>
      <Link href="/auth/login" className="btn btn-primary" style={{ marginTop: 20, display: 'inline-flex' }}>Sign In</Link>
    </div>
  );

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px 80px' }}>
      <h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '2rem', marginBottom: 8 }}>
        🔖 Saved Colleges
      </h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>
        {saved?.length ?? 0} saved {(saved?.length ?? 0) === 1 ? 'college' : 'colleges'}
      </p>

      {loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 200, borderRadius: 12 }} />
          ))}
        </div>
      )}

      {!loading && saved?.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 24px' }}>
          <div style={{ fontSize: 64, marginBottom: 20 }}>📭</div>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 8 }}>No saved colleges yet</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
            Browse colleges and click the bookmark icon to save them here.
          </p>
          <Link href="/colleges" className="btn btn-primary">Browse Colleges</Link>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
        {saved?.map(s => (
          <div key={s.id} className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span className="badge badge-accent" style={{ marginBottom: 8, display: 'inline-flex' }}>
                  {s.college.type}
                </span>
                <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.3 }}>
                  {s.college.name}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>
                  📍 {s.college.city}, {s.college.state}
                </p>
              </div>
              <button
                className="btn btn-ghost"
                style={{ fontSize: 18, padding: '4px 6px' }}
                onClick={() => unsave(s.id)}
                title="Unsave"
              >
                🗑️
              </button>
            </div>
            <div style={{ display: 'flex', gap: 20, paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Rating</div>
                <StarRating value={s.college.overallRating} size="sm" />
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Fees</div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{formatFees(s.college.minFees)}+</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Link href={`/colleges/${s.college.slug}`} className="btn btn-primary" style={{ flex: 1, fontSize: 13 }}>
                View Details
              </Link>
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: 11, textAlign: 'right' }}>
              Saved {timeSince(s.savedAt)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}