// app/api/predictor/route.ts
// POST /api/predictor — accepts exam + rank, returns scored college matches.

import { NextRequest } from 'next/server';
import { PredictorSchema } from '@/lib/validators/college.schema';
import { predictColleges } from '@/lib/services/predictor.service';
import { success, Errors } from '@/lib/api-response';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body   = await req.json();
    const parsed = PredictorSchema.safeParse(body);

    if (!parsed.success) {
      return Errors.validation(parsed.error.flatten().fieldErrors);
    }

    const { rank } = parsed.data;
    if (rank < 1 || rank > 1_000_000) {
      return Errors.unprocessable('Rank must be between 1 and 1,000,000.');
    }

    const { results, meta } = await predictColleges(parsed.data);

    return success(results, meta);
  } catch (err) {
    return Errors.internal(err);
  }
}