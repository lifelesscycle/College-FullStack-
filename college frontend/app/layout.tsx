import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { CompareBar } from '@/components/college/CompareBar';
import { Providers } from '@/components/Providers';

export const metadata: Metadata = {
  title: { default: 'CollegeInsight', template: '%s | CollegeInsight' },
  description: 'Discover, compare, and predict your ideal Indian college.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <CompareBar />
        </Providers>
      </body>
    </html>
  );
}