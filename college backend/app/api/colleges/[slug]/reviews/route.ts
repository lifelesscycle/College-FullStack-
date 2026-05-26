// app/api/colleges/[slug]/reviews/route.ts
// app/api/colleges/[slug]/reviews/route.ts
// GET  /api/colleges/[slug]/reviews — paginated reviews for a college.
// POST /api/colleges/[slug]/reviews — submit a review (auth required).

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { ReviewQuerySchema, CreateReviewSchema } from '@/lib/validators/college.schema';
import { success, Errors } from '@/lib/api-response';
import { getCurrentUserId } from '@/lib/auth';
import { buildMeta } from '@/lib/services/college.service';
import type { Review } from '@repo/types';

export const runtime = 'nodejs';

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } },
) {
  try {
    const college = await prisma.college.findUnique({
      where:  { slug: params.slug },
      select: { id: true },
    });
    if (!college) return Errors.notFound('College');

    const raw    = Object.fromEntries(req.nextUrl.searchParams.entries());
    const parsed = ReviewQuerySchema.safeParse(raw);
    if (!parsed.success) return Errors.validation(parsed.error.flatten().fieldErrors);

    const { page, pageSize, sortBy, rating } = parsed.data;
    const skip = (page - 1) * pageSize;

    const where = {
      collegeId: college.id,
      ...(rating ? { rating } : {}),
    };

    const orderBy =
      sortBy === 'helpful'
        ? [{ helpful: 'desc' as const }, { createdAt: 'desc' as const }]
        : [{ createdAt: 'desc' as const }];

    const [rows, total] = await prisma.$transaction([
      prisma.review.findMany({
        where,
        skip,
        take: pageSize,
        orderBy,
        include: {
          user: { select: { id: true, name: true, image: true } },
        },
      }),
      prisma.review.count({ where }),
    ]);

    const reviews: Review[] = rows.map((r) => ({
      id:        r.id,
      userId:    r.userId,
      userName:  r.user.name,
      userImage: r.user.image,
      rating:    r.rating,
      title:     r.title,
      body:      r.body,
      pros:      r.pros,
      cons:      r.cons,
      batch:     r.batch,
      course:    r.course,
      helpful:   r.helpful,
      createdAt: r.createdAt.toISOString(),
    }));

    return success(reviews, buildMeta(page, pageSize, total));
  } catch (err) {
    return Errors.internal(err);
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: { slug: string } },
) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return Errors.unauthorized();

    const college = await prisma.college.findUnique({
      where:  { slug: params.slug },
      select: { id: true },
    });
    if (!college) return Errors.notFound('College');

    // One review per user per college
    const existing = await prisma.review.findFirst({
      where: { collegeId: college.id, userId },
    });
    if (existing) return Errors.conflict('You have already reviewed this college.');

    const body   = await req.json();
    const parsed = CreateReviewSchema.safeParse({ ...body, collegeId: college.id });
    if (!parsed.success) return Errors.validation(parsed.error.flatten().fieldErrors);

    const review = await prisma.review.create({
      data: {
        collegeId: college.id,
        userId,
        rating:    parsed.data.rating,
        title:     parsed.data.title,
        body:      parsed.data.body,
        pros:      parsed.data.pros,
        cons:      parsed.data.cons,
        batch:     parsed.data.batch,
        course:    parsed.data.course,
      },
      include: { user: { select: { id: true, name: true, image: true } } },
    });

    // Update college average rating
    const agg = await prisma.review.aggregate({
      where:  { collegeId: college.id },
      _avg:   { rating: true },
      _count: { rating: true },
    });
    await prisma.college.update({
      where: { id: college.id },
      data:  {
        overallRating: agg._avg.rating ?? 0,
        ratingCount:   agg._count.rating,
      },
    });

    const result: Review = {
      id:        review.id,
      userId:    review.userId,
      userName:  review.user.name,
      userImage: review.user.image,
      rating:    review.rating,
      title:     review.title,
      body:      review.body,
      pros:      review.pros,
      cons:      review.cons,
      batch:     review.batch,
      course:    review.course,
      helpful:   review.helpful,
      createdAt: review.createdAt.toISOString(),
    };

    return success(result, undefined, 201);
  } catch (err) {
    return Errors.internal(err);
  }
}