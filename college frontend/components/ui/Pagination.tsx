'use client';

interface Props {
  page: number;
  totalPages: number;
  onPage: (p: number) => void;
}

export function Pagination({ page, totalPages, onPage }: Props) {
  if (totalPages <= 1) return null;

  const pages: (number | '...')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('...');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
    if (page < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  const btnBase: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: 36, height: 36, borderRadius: 8, fontSize: 13, fontWeight: 500,
    cursor: 'pointer', border: '1px solid var(--border)', background: 'var(--bg-card)',
    color: 'var(--text-secondary)', transition: 'all 0.15s',
  };

  return (
    <div style={{ display: 'flex', gap: 6, justifyContent: 'center', alignItems: 'center', padding: '24px 0' }}>
      <button
        style={btnBase}
        disabled={page === 1}
        onClick={() => onPage(page - 1)}
      >
        ←
      </button>
      {pages.map((p, i) =>
        p === '...'
          ? <span key={`dot-${i}`} style={{ color: 'var(--text-muted)', padding: '0 4px' }}>…</span>
          : (
            <button
              key={p}
              style={{
                ...btnBase,
                background: p === page ? 'var(--accent)' : btnBase.background,
                borderColor: p === page ? 'var(--accent)' : undefined,
                color: p === page ? 'white' : undefined,
              }}
              onClick={() => onPage(p as number)}
            >
              {p}
            </button>
          )
      )}
      <button
        style={btnBase}
        disabled={page === totalPages}
        onClick={() => onPage(page + 1)}
      >
        →
      </button>
    </div>
  );
}