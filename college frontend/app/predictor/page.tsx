'use client';

import { useState } from 'react';
import { predictorApi } from '@/lib/api/client';
import { EXAM_LABELS, DEGREE_LABELS, formatFees } from '@/lib/utils';
import { StarRating } from '@/components/college/StarRating';
import Link from 'next/link';
import type { PredictorResult, ExamType, DegreeType } from '@/types';

const EXAMS = Object.keys(EXAM_LABELS) as ExamType[];
const DEGREES = Object.keys(DEGREE_LABELS) as DegreeType[];

export default function PredictorPage() {
  const [form, setForm] = useState({ exam: '' as ExamType | '', rank: '', state: '', degree: '' as DegreeType | '' });
  const [results, setResults] = useState<PredictorResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.exam || !form.rank) return;
    setLoading(true);
    setError(null);
    try {
      const { data } = await predictorApi.predict({
        exam: form.exam,
        rank: Number(form.rank),
        state: form.state || undefined,
        degree: (form.degree as DegreeType) || undefined,
      });
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 24px 80px' }}>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '2rem', marginBottom: 8 }}>
          🎯 College Predictor
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Enter your exam and rank to find colleges where you have the best admission chances.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 32, alignItems: 'flex-start' }}>
        {/* Form */}
        <div className="card" style={{ padding: 28 }}>
          <h2 style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '1rem', marginBottom: 24 }}>
            Your Details
          </h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <Field label="Entrance Exam *">
              <select
                className="input"
                required
                value={form.exam}
                onChange={e => setForm(f => ({ ...f, exam: e.target.value as ExamType }))}
              >
                <option value="">Select exam…</option>
                {EXAMS.map(ex => <option key={ex} value={ex}>{EXAM_LABELS[ex]}</option>)}
              </select>
            </Field>

            <Field label="Your Rank *">
              <input
                className="input"
                type="number"
                required
                min={1}
                placeholder="e.g. 5000"
                value={form.rank}
                onChange={e => setForm(f => ({ ...f, rank: e.target.value }))}
              />
            </Field>

            <Field label="Preferred Degree">
              <select
                className="input"
                value={form.degree}
                onChange={e => setForm(f => ({ ...f, degree: e.target.value as DegreeType }))}
              >
                <option value="">Any degree</option>
                {DEGREES.map(d => <option key={d} value={d}>{DEGREE_LABELS[d]}</option>)}
              </select>
            </Field>

            <Field label="Preferred State">
              <input
                className="input"
                placeholder="e.g. Maharashtra (optional)"
                value={form.state}
                onChange={e => setForm(f => ({ ...f, state: e.target.value }))}
              />
            </Field>

            {error && (
              <div style={{ padding: '10px 14px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', fontSize: 13 }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || !form.exam || !form.rank}
              style={{ marginTop: 4 }}
            >
              {loading ? 'Predicting…' : '🎯 Predict Colleges'}
            </button>
          </form>

          {/* Legend */}
          <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              Chance Categories
            </div>
            {[
              { label: 'Safe', cat: 'safe', desc: '≥85% admission chance' },
              { label: 'Moderate', cat: 'moderate', desc: '40–85% chance' },
              { label: 'Ambitious', cat: 'ambitious', desc: '10–39% chance' },
            ].map(l => (
              <div key={l.label} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13 }}>
                <span className={`badge badge-${l.cat}`} style={{ minWidth: 68 }}>{l.label}</span>
                <span style={{ color: 'var(--text-muted)' }}>{l.desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Results */}
        <div>
          {!results && !loading && (
            <div style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--text-secondary)' }}>
              <div style={{ fontSize: 64, marginBottom: 20 }}>🎓</div>
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }}>Your college predictions will appear here</h3>
              <p style={{ marginTop: 8 }}>Fill in the form and hit Predict Colleges.</p>
            </div>
          )}

          {loading && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 100, borderRadius: 12 }} />
              ))}
            </div>
          )}

          {results && !loading && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontFamily: 'Syne', fontWeight: 700 }}>
                  {results.length} Colleges Found
                </h2>
                <div style={{ display: 'flex', gap: 12, fontSize: 13, color: 'var(--text-secondary)' }}>
                  {(['SAFE', 'MODERATE', 'AMBITIOUS'] as const).map(cat => {
                    const count = results.filter(r => r.category === cat).length;
                    return count > 0 ? (
                      <span key={cat}>
                        <span className={`badge badge-${cat.toLowerCase()}`}>{cat}</span>
                        {' '}{count}
                      </span>
                    ) : null;
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {results.map((r, i) => (
                  <ResultCard key={`${r.college.id}-${r.courseName}`} result={r} rank={i + 1} />
                ))}
              </div>
            </>
          )}

          {results?.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--text-secondary)' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>😕</div>
              <h3 style={{ fontFamily: 'Syne', fontWeight: 700 }}>No matching colleges</h3>
              <p>Try a higher rank range or different exam.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultCard({ result, rank }: { result: PredictorResult; rank: number }) {
  const { college, courseName, probability, category, minRank, maxRank } = result;
  const catClass = category.toLowerCase() as 'safe' | 'moderate' | 'ambitious';
  const pct = Math.round(probability * 100);

  const barColor = {
    safe: 'var(--safe)',
    moderate: 'var(--moderate)',
    ambitious: 'var(--ambitious)',
  }[catClass];

  return (
    <div className="card animate-fade-in" style={{ padding: '18px 20px', animationDelay: `${rank * 40}ms` }}>
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <div style={{ color: 'var(--text-muted)', fontSize: 13, minWidth: 22, paddingTop: 2 }}>
          {rank}.
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
            <span className={`badge badge-${catClass}`}>{category}</span>
            <span className="badge badge-muted">{college.type}</span>
            {college.nirfRank && <span className="badge badge-muted">NIRF #{college.nirfRank}</span>}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <Link
                href={`/colleges/${college.slug}`}
                style={{ fontFamily: 'Syne', fontWeight: 700, textDecoration: 'none', color: 'var(--text-primary)', fontSize: '0.95rem' }}
              >
                {college.name}
              </Link>
              <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>
                {courseName} · {college.city}, {college.state}
              </div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '1.4rem', color: barColor }}>
                {pct}%
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>chance</div>
            </div>
          </div>
          {/* Probability bar */}
          <div style={{ marginTop: 10 }}>
            <div className="prob-bar-track">
              <div className="prob-bar-fill" style={{ width: `${pct}%`, background: barColor }} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: 12, marginTop: 6 }}>
            <span>Rank range: {minRank.toLocaleString()} – {maxRank.toLocaleString()}</span>
            <StarRating value={college.overallRating} size="sm" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
        {label}
      </label>
      {children}
    </div>
  );
}