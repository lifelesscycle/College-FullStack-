import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { CollegeDetailClient } from './CollegeDetailClient';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: params.slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) };
}

export default function CollegeDetailPage({ params }: Props) {
  return <CollegeDetailClient slug={params.slug} />;
}