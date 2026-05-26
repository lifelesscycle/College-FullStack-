'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Props {
  redirectOnSubmit?: boolean;
  value?: string;
  onChange?: (v: string) => void;
  placeholder?: string;
}

export function SearchBar({ redirectOnSubmit, value, onChange, placeholder = 'Search colleges, cities, courses…' }: Props) {
  const router = useRouter();
  const [internal, setInternal] = useState(value ?? '');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (value !== undefined) setInternal(value);
  }, [value]);

  const handleChange = (v: string) => {
    setInternal(v);
    onChange?.(v);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (redirectOnSubmit) {
      router.push(`/colleges?q=${encodeURIComponent(internal)}`);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        position: 'relative',
        maxWidth: 600,
        margin: '0 auto',
        display: 'flex',
        gap: 10,
      }}
    >
      <div style={{ position: 'relative', flex: 1 }}>
        <span
          style={{
            position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
            color: 'var(--text-muted)', pointerEvents: 'none', fontSize: 18,
          }}
        >
          🔍
        </span>
        <input
          ref={inputRef}
          type="search"
          className="input"
          value={internal}
          onChange={e => handleChange(e.target.value)}
          placeholder={placeholder}
          style={{ paddingLeft: 44, paddingRight: 16, height: 50, fontSize: 15 }}
        />
      </div>
      {redirectOnSubmit && (
        <button type="submit" className="btn btn-primary" style={{ height: 50, paddingLeft: 24, paddingRight: 24 }}>
          Search
        </button>
      )}
    </form>
  );
}