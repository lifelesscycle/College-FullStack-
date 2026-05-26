// app/api/colleges/compare/route.ts
// GET /api/colleges/compare?slugs=iit-bombay,iit-delhi
// Returns 2–3 colleges for side-by-side comparison.

import { NextRequest } from 'next/server';
import { compareColleges } from '@/lib/services/college.service';
import { CompareSchema } from '@/lib/validators/college.schema';
import { success, Errors } from '@/lib/api-response';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const raw = { slugs: req.nextUrl.searchParams.get('slugs') ?? '' };
    const parsed = CompareSchema.safeParse(raw);

    if (!parsed.success) {
      return Errors.validation(parsed.error.flatten().fieldErrors);
    }

    const colleges = await compareColleges(parsed.data.slugs);

    if (colleges.length < 2) {
      return Errors.unprocessable(
        `Only ${colleges.length} of the requested colleges were found. Provide 2–3 valid slugs.`,
      );
    }

    return success({ colleges });
  } catch (err) {
    return Errors.internal(err);
  }
}