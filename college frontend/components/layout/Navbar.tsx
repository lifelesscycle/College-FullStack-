'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';

const NAV = [
  { href: '/colleges', label: 'Colleges' },
  { href: '/predictor', label: 'Predictor' },
  { href: '/colleges/compare', label: 'Compare' },
  { href: '/qa', label: 'Q&A' },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        borderBottom: '1px solid var(--border)',
        background: 'rgba(10, 14, 26, 0.92)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
    >
      <nav
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 24px',
          height: 60,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
        }}
      >
        {/* Logo */}
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              width: 28, height: 28, borderRadius: 8,
              background: 'var(--accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'Syne', fontWeight: 800, fontSize: 14, color: 'white',
            }}
          >CI</span>
          <span style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
            CollegeInsight
          </span>
        </Link>

        {/* Desktop nav */}
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }} className="hidden-mobile">
          {NAV.map(n => (
            <Link
              key={n.href}
              href={n.href}
              style={{
                textDecoration: 'none',
                padding: '6px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '14px',
                fontWeight: 500,
                color: pathname.startsWith(n.href) ? 'var(--accent)' : 'var(--text-secondary)',
                background: pathname.startsWith(n.href) ? 'var(--accent-glow)' : 'transparent',
                transition: 'all 0.15s',
              }}
            >
              {n.label}
            </Link>
          ))}
        </div>

        {/* Auth */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {session ? (
            <>
              <Link href="/saved" className="btn btn-ghost" style={{ fontSize: 13, padding: '6px 12px' }}>
                Saved
              </Link>
              <button
                className="btn btn-ghost"
                style={{ fontSize: 13, padding: '6px 12px' }}
                onClick={() => signOut()}
              >
                Sign out
              </button>
              <div
                style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: 'var(--accent)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 600, fontSize: 13, color: 'white',
                  cursor: 'pointer',
                }}
                title={session.user?.name ?? 'User'}
              >
                {session.user?.name?.[0]?.toUpperCase() ?? 'U'}
              </div>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="btn btn-secondary" style={{ fontSize: 13, padding: '7px 16px' }}>
                Sign in
              </Link>
              <Link href="/auth/register" className="btn btn-primary" style={{ fontSize: 13, padding: '7px 16px' }}>
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>

      <style>{`
        @media (max-width: 640px) {
          .hidden-mobile { display: none !important; }
        }
      `}</style>
    </header>
  );
}