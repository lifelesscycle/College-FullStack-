'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Register reuses the login page — redirect with a flag
export default function RegisterPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/auth/login?mode=register');
  }, [router]);
  return null;
}