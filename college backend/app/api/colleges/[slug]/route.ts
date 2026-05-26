// app/api/colleges/[slug]/route.ts
// app/api/colleges/[slug]/route.ts
// GET /api/colleges/[slug] — full college detail with courses, placements, review summary.

import { NextRequest } from 'next/server';
import { getCollegeDetail } from '@/lib/services/college.service';
import { success, Errors } from '@/lib/api-response';
import { unstable_cache } from 'next/cache';

export const runtime = 'nodejs';

// Cache each college detail for 1 hour
function getCachedDetail(slug: string) {
  return unstable_cache(
    () => getCollegeDetail(slug),
    [`college-detail-${slug}`],
    { revalidate: 3600, tags: [`college-${slug}`] },
  )();
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } },
) {
  try {
    const { slug } = params;
    if (!slug || slug.length > 120) {
      return Errors.validation({ slug: ['Invalid slug'] });
    }

    const college = await getCachedDetail(slug);
    if (!college) return Errors.notFound('College');

    return success(college);
  } catch (err) {
    return Errors.internal(err);
  }
}