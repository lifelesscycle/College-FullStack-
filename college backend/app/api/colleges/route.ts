// app/api/colleges/route.ts
// GET /api/colleges — paginated, filtered, searchable college listing.

import { NextRequest } from 'next/server';
import { searchColleges } from '@/lib/services/college.service';
import { CollegeSearchSchema } from '@/lib/validators/college.schema';
import { success, Errors } from '@/lib/api-response';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic'; // search params change every request

export async function GET(req: NextRequest) {
  try {
    const raw = Object.fromEntries(req.nextUrl.searchParams.entries());
    const parsed = CollegeSearchSchema.safeParse(raw);

    if (!parsed.success) {
      return Errors.validation(parsed.error.flatten().fieldErrors);
    }

    const { data, meta } = await searchColleges(parsed.data);
    return success(data, meta);
  } catch (err) {
    return Errors.internal(err);
  }
}