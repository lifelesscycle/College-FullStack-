export function CollegeCardSkeleton() {
  return (
    <div className="card" style={{ padding: 20 }}>
      <div className="skeleton" style={{ height: 18, width: '30%', marginBottom: 12 }} />
      <div className="skeleton" style={{ height: 22, width: '85%', marginBottom: 8 }} />
      <div className="skeleton" style={{ height: 14, width: '50%', marginBottom: 20 }} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
        {[0,1,2].map(i => <div key={i} className="skeleton" style={{ height: 48 }} />)}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <div className="skeleton" style={{ height: 36, flex: 1 }} />
        <div className="skeleton" style={{ height: 36, width: 100 }} />
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 24px' }}>
      <div className="skeleton" style={{ height: 32, width: '60%', marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 16, width: '40%', marginBottom: 40 }} />
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        <div>
          <div className="skeleton" style={{ height: 200, marginBottom: 16 }} />
          <div className="skeleton" style={{ height: 300 }} />
        </div>
        <div>
          <div className="skeleton" style={{ height: 240 }} />
        </div>
      </div>
    </div>
  );
}