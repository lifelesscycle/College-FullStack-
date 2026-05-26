interface Props {
  value: number;   // 0–5
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (v: number) => void;
}

export function StarRating({ value, size = 'md', interactive, onChange }: Props) {
  const sizes = { sm: 12, md: 16, lg: 22 };
  const px = sizes[size];

  return (
    <span className="stars" style={{ fontSize: px }}>
      {[1, 2, 3, 4, 5].map(i => (
        <span
          key={i}
          className={i <= Math.round(value) ? 'star-filled' : 'star-empty'}
          style={{ cursor: interactive ? 'pointer' : 'default' }}
          onClick={() => interactive && onChange?.(i)}
        >
          ★
        </span>
      ))}
      {size !== 'sm' && (
        <span style={{ marginLeft: 4, fontSize: px * 0.85, color: 'var(--text-secondary)', fontWeight: 500 }}>
          {value.toFixed(1)}
        </span>
      )}
    </span>
  );
}