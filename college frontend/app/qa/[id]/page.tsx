'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useFetch } from '@/lib/hooks';
import { qaApi } from '@/lib/api/client';
import { timeSince } from '@/lib/utils';
import { useSession } from 'next-auth/react';

export default function QuestionDetailPage({ params }: { params: { id: string } }) {
  const { data: session } = useSession();
  const { data: question, loading, error, refetch } = useFetch(
    () => qaApi.question(params.id),
    [params.id],
  );

  const [answer, setAnswer] = useState('');
  const [posting, setPosting] = useState(false);

  const postAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return;
    setPosting(true);
    try {
      await qaApi.postAnswer(params.id, answer);
      setAnswer('');
      refetch();
    } catch {}
    setPosting(false);
  };

  const upvote = async (answerId: string) => {
    try { await qaApi.upvoteAnswer(params.id, answerId); refetch(); } catch {}
  };

  const accept = async (answerId: string) => {
    try { await qaApi.acceptAnswer(params.id, answerId); refetch(); } catch {}
  };

  if (loading) return (
    <div style={{ maxWidth: 800, margin: '40px auto', padding: '0 24px' }}>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="skeleton" style={{ height: 100, borderRadius: 12, marginBottom: 16 }} />
      ))}
    </div>
  );

  if (error || !question) return (
    <div style={{ textAlign: 'center', padding: 80 }}>
      <p style={{ color: 'var(--text-secondary)' }}>Question not found.</p>
      <Link href="/qa" className="btn btn-primary" style={{ marginTop: 16, display: 'inline-flex' }}>Back to Q&A</Link>
    </div>
  );

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '40px 24px 80px' }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
        <Link href="/qa" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Q&A</Link>
        {' / '}
        <span style={{ color: 'var(--text-secondary)' }}>Question</span>
      </div>

      {/* Question */}
      <div className="card" style={{ padding: 28, marginBottom: 32, borderColor: 'var(--accent-dim)' }}>
        {question.collegeName && (
          <span className="badge badge-accent" style={{ marginBottom: 12, display: 'inline-flex' }}>
            {question.collegeName}
          </span>
        )}
        <h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.4rem', marginBottom: 12, lineHeight: 1.3 }}>
          {question.title}
        </h1>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 16 }}>
          {question.content}
        </p>
        <div style={{ display: 'flex', gap: 16, color: 'var(--text-muted)', fontSize: 13 }}>
          <span>Asked by <strong style={{ color: 'var(--text-secondary)' }}>{question.userName}</strong></span>
          <span>{timeSince(question.createdAt)}</span>
          <span>👁 {question.views} views</span>
        </div>
      </div>

      {/* Answers */}
      <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '1.1rem', marginBottom: 20 }}>
        {question.answerCount} {question.answerCount === 1 ? 'Answer' : 'Answers'}
      </h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 32 }}>
        {question.answers?.map(a => (
          <div
            key={a.id}
            className="card"
            style={{
              padding: '20px 24px',
              borderColor: a.isAccepted ? 'var(--safe)' : undefined,
              background: a.isAccepted ? 'rgba(34,197,94,0.04)' : undefined,
            }}
          >
            {a.isAccepted && (
              <div style={{ color: 'var(--safe)', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
                ✓ Accepted Answer
              </div>
            )}
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 14 }}>{a.content}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 12, color: 'var(--text-muted)', fontSize: 13 }}>
                <span><strong style={{ color: 'var(--text-secondary)' }}>{a.userName}</strong></span>
                <span>{timeSince(a.createdAt)}</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn btn-ghost"
                  style={{ fontSize: 13, padding: '4px 10px', gap: 5 }}
                  onClick={() => upvote(a.id)}
                >
                  👍 {a.upvotes}
                </button>
                {session?.user?.email === question.userName && !a.isAccepted && (
                  <button
                    className="btn btn-secondary"
                    style={{ fontSize: 12, padding: '4px 10px', color: 'var(--safe)', borderColor: 'var(--safe)' }}
                    onClick={() => accept(a.id)}
                  >
                    ✓ Accept
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {!question.answers?.length && (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-secondary)', fontSize: 14 }}>
            No answers yet. Be the first to answer!
          </div>
        )}
      </div>

      {/* Post answer */}
      {session ? (
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, marginBottom: 16 }}>Your Answer</h3>
          <form onSubmit={postAnswer}>
            <textarea
              className="input"
              placeholder="Write your answer here…"
              rows={5}
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              style={{ resize: 'vertical', marginBottom: 14 }}
            />
            <button type="submit" className="btn btn-primary" disabled={posting || !answer.trim()}>
              {posting ? 'Posting…' : 'Post Answer'}
            </button>
          </form>
        </div>
      ) : (
        <div className="card" style={{ padding: 24, textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>Sign in to post an answer.</p>
          <Link href="/auth/login" className="btn btn-primary">Sign In</Link>
        </div>
      )}
    </div>
  );
}