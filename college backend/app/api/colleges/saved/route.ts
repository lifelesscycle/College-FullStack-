
// app/api/colleges/saved/route.ts
// GET  /api/colleges/saved — list saved colleges for the current user.
// POST /api/colleges/saved — save a college.

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { SaveCollegeSchema } from '@/lib/validators/college.schema';
import { success, Errors } from '@/lib/api-response';
import { getCurrentUserId } from '@/lib/auth';
import { mapToCard } from '@/lib/services/college.service';

export const runtime = 'nodejs';

const COLLEGE_CARD_SELECT = {
  id:            true,
  slug:          true,
  name:          true,
  shortName:     true,
  logoUrl:       true,
  city:          true,
  state:         true,
  collegeType:   true,
  ownership:     true,
  nirfRank:      true,
  overallRating: true,
  ratingCount:   true,
  minFee:        true,
  maxFee:        true,
  placements: {
    orderBy: { year: 'desc' as const },
    take: 1,
    select: { avgPackage: true, placementRate: true },
  },
};

export async function GET(_req: NextRequest) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return Errors.unauthorized();

    const saved = await prisma.savedCollege.findMany({
      where:   { userId },
      orderBy: { createdAt: 'desc' },
      include: { college: { select: COLLEGE_CARD_SELECT } },
    });

    const data = saved.map((s) => mapToCard(s.college));
    return success(data);
  } catch (err) {
    return Errors.internal(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return Errors.unauthorized();

    const body   = await req.json();
    const parsed = SaveCollegeSchema.safeParse(body);
    if (!parsed.success) return Errors.validation(parsed.error.flatten().fieldErrors);

    const { collegeId } = parsed.data;

    // Verify college exists
    const college = await prisma.college.findUnique({ where: { id: collegeId }, select: { id: true } });
    if (!college) return Errors.notFound('College');

    // Check for duplicate
    const existing = await prisma.savedCollege.findUnique({
      where: { userId_collegeId: { userId, collegeId } },
    });
    if (existing) return Errors.conflict('College is already saved.');

    const savedRecord = await prisma.savedCollege.create({
      data: { userId, collegeId },
    });

    return success({ id: savedRecord.id, collegeId }, undefined, 201);
  } catch (err) {
    return Errors.internal(err);
  }
}