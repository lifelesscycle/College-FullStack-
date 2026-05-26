'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useFetch } from '@/lib/hooks';
import { qaApi } from '@/lib/api/client';
import { timeSince } from '@/lib/utils';
import { useSession } from 'next-auth/react';
import type { QuestionItem } from '@/types';

function QAContent() {
  const sp = useSearchParams();
  const { data: session } = useSession();
  const [q, setQ] = useState(sp.get('q') ?? '');
  const [showAsk, setShowAsk] = useState(false);

  const { data: questions, loading, error, refetch } = useFetch(
    () => qaApi.questions({ q: q || undefined }),
    [q],
  );

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px 80px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '2rem', marginBottom: 8 }}>
            💬 Q&A Discussion
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Ask questions, get answers from students and alumni.</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => session ? setShowAsk(s => !s) : window.location.href = '/auth/login'}
        >
          + Ask Question
        </button>
      </div>

      {/* Ask form */}
      {showAsk && session && (
        <AskForm onPosted={() => { setShowAsk(false); refetch(); }} />
      )}

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 28 }}>
        <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 18 }}>🔍</span>
        <input
          className="input"
          placeholder="Search questions…"
          value={q}
          onChange={e => setQ(e.target.value)}
          style={{ paddingLeft: 44 }}
        />
      </div>

      {error && (
        <div style={{ padding: 16, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, color: '#ef4444', marginBottom: 20, fontSize: 14 }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 96, borderRadius: 12 }} />
            ))
          : questions?.map(q => <QuestionCard key={q.id} question={q} />)
        }
      </div>

      {!loading && questions?.length === 0 && (
        <div style={{ textAlign: 'center', padding: '64px 24px', color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🤔</div>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }}>No questions found</h3>
          <p>Be the first to ask one!</p>
        </div>
      )}
    </div>
  );
}

function QuestionCard({ question }: { question: QuestionItem }) {
  return (
    <Link href={`/qa/${question.id}`} style={{ textDecoration: 'none' }}>
      <div className="card" style={{ padding: '18px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            {question.collegeName && (
              <span className="badge badge-accent" style={{ marginBottom: 8, display: 'inline-flex' }}>
                {question.collegeName}
              </span>
            )}
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '0.95rem', marginBottom: 6, lineHeight: 1.4 }}>
              {question.title}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.5,
              overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box',
              WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
            }}>
              {question.content}
            </p>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '1.2rem', color: question.answerCount > 0 ? 'var(--safe)' : 'var(--text-muted)' }}>
              {question.answerCount}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>answers</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 16, marginTop: 12, color: 'var(--text-muted)', fontSize: 12 }}>
          <span>by {question.userName}</span>
          <span>👁 {question.views}</span>
          <span>{timeSince(question.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
}

function AskForm({ onPosted }: { onPosted: () => void }) {
  const [form, setForm] = useState({ title: '', content: '', collegeId: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await qaApi.postQuestion({ title: form.title, content: form.content, collegeId: form.collegeId || undefined });
      onPosted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ padding: 24, marginBottom: 28, border: '1px solid var(--accent-dim)' }}>
      <h3 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 20 }}>Ask a Question</h3>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <input
          className="input"
          placeholder="Question title (be specific)"
          required
          value={form.title}
          onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
        />
        <textarea
          className="input"
          placeholder="Describe your question in detail…"
          rows={4}
          required
          value={form.content}
          onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
          style={{ resize: 'vertical' }}
        />
        {error && <div style={{ color: '#ef4444', fontSize: 13 }}>{error}</div>}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-ghost" onClick={() => onPosted()}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Posting…' : 'Post Question'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function QAPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40 }}>Loading…</div>}>
      <QAContent />
    </Suspense>
  );
}