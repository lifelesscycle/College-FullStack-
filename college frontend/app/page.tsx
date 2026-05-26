import Link from 'next/link';
import { SearchBar } from '@/components/college/SearchBar';

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(249,115,22,0.18) 0%, transparent 70%), var(--bg)',
          padding: '96px 24px 80px',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          <span className="badge badge-accent" style={{ marginBottom: 20, display: 'inline-flex' }}>
            500+ Colleges · All India Data
          </span>

          <h1
            style={{
              fontSize: 'clamp(2.4rem, 6vw, 4rem)',
              fontWeight: 800,
              letterSpacing: '-0.02em',
              marginBottom: 20,
              lineHeight: 1.1,
            }}
          >
            Find Your&nbsp;
            <span style={{ color: 'var(--accent)' }}>Perfect College</span>
            <br />in India
          </h1>

          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: 40, maxWidth: 520, margin: '0 auto 40px' }}>
            Search, compare, and predict admission chances across IITs, NITs,
            medical, management, and law colleges.
          </p>

          <SearchBar redirectOnSubmit />

          <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginTop: 48, flexWrap: 'wrap' }}>
            {[
              { label: 'Colleges', value: '500+' },
              { label: 'Courses', value: '3,200+' },
              { label: 'Reviews', value: '12K+' },
              { label: 'Q&A Threads', value: '1,800+' },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '1.8rem', color: 'var(--accent)' }}>
                  {s.value}
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick actions */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '64px 24px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: 40, fontSize: '1.6rem', fontWeight: 700 }}>
          What do you want to do?
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
          {[
            {
              href: '/colleges',
              icon: '🏛️',
              title: 'Browse Colleges',
              desc: 'Search and filter from 500+ colleges by state, type, fees, and exams.',
            },
            {
              href: '/predictor',
              icon: '🎯',
              title: 'Predict Admission',
              desc: 'Enter your rank and exam to see colleges where you have the best chances.',
            },
            {
              href: '/colleges/compare',
              icon: '⚖️',
              title: 'Compare Colleges',
              desc: 'Side-by-side comparison of fees, placements, and ratings for 2–3 colleges.',
            },
            {
              href: '/qa',
              icon: '💬',
              title: 'Ask Questions',
              desc: 'Get answers from students and alumni. Browse thousands of Q&A threads.',
            },
          ].map(a => (
            <Link
              key={a.href}
              href={a.href}
              style={{ textDecoration: 'none' }}
            >
              <div className="card" style={{ padding: 28, height: '100%' }}>
                <div style={{ fontSize: '2rem', marginBottom: 16 }}>{a.icon}</div>
                <h3 style={{ fontFamily: 'Syne', fontSize: '1.05rem', fontWeight: 700, marginBottom: 8 }}>
                  {a.title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>
                  {a.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}