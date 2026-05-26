// app/api/colleges/filters/route.ts
// GET /api/colleges/filters — returns all valid filter options.
// Cached for 1 hour (stale-while-revalidate).

import { NextRequest } from 'next/server';
import { getFilterOptions } from '@/lib/services/college.service';
import { success, Errors } from '@/lib/api-response';
import { unstable_cache } from 'next/cache';

export const runtime = 'nodejs';

// Cache filter options for 1 hour — these change rarely
const getCachedFilterOptions = unstable_cache(
  () => getFilterOptions(),
  ['college-filters'],
  { revalidate: 3600, tags: ['filters'] },
);

export async function GET(_req: NextRequest) {
  try {
    const data = await getCachedFilterOptions();
    return success(data);
  } catch (err) {
    return Errors.internal(err);
  }
}