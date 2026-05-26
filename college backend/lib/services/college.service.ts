// lib/services/college.service.ts
// Core college query logic — search, filter, pagination, mappers.
// All Prisma calls live here. Route handlers only call these functions.

import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import type {
  CollegeCard,
  CollegeDetail,
  CollegeSearchParams,
  PaginationMeta,
  ReviewSummary,
} from '@repo/types';
import type { CollegeSearchInput } from '@/lib/validators/college.schema';

// ── Select shape for listing cards ───────────────────────────────────────────

const COLLEGE_CARD_SELECT = {
  id: true,
  slug: true,
  name: true,
  shortName: true,
  logoUrl: true,
  city: true,
  state: true,
  collegeType: true,
  ownership: true,
  nirfRank: true,
  overallRating: true,
  ratingCount: true,
  minFee: true,
  maxFee: true,
  placements: {
    orderBy: { year: 'desc' as const },
    take: 1,
    select: { avgPackage: true, placementRate: true },
  },
} satisfies Prisma.CollegeSelect;

// ── Mapper: DB row → CollegeCard ─────────────────────────────────────────────

type CollegeCardRow = Prisma.CollegeGetPayload<{ select: typeof COLLEGE_CARD_SELECT }>;

export function mapToCard(row: CollegeCardRow): CollegeCard {
  return {
    id:            row.id,
    slug:          row.slug,
    name:          row.name,
    shortName:     row.shortName,
    logoUrl:       row.logoUrl,
    city:          row.city,
    state:         row.state,
    collegeType:   row.collegeType as CollegeCard['collegeType'],
    ownership:     row.ownership as CollegeCard['ownership'],
    nirfRank:      row.nirfRank,
    overallRating: row.overallRating,
    ratingCount:   row.ratingCount,
    minFee:        row.minFee,
    maxFee:        row.maxFee,
    topPlacement:  row.placements[0]
      ? { avgPackage: row.placements[0].avgPackage, placementRate: row.placements[0].placementRate }
      : null,
  };
}

// ── Build ORDER BY clause ────────────────────────────────────────────────────

function buildOrderBy(
  sortBy: CollegeSearchInput['sortBy'],
  sortOrder: CollegeSearchInput['sortOrder'],
): Prisma.CollegeOrderByWithRelationInput[] {
  const dir = sortOrder === 'asc' ? 'asc' : 'desc';
  switch (sortBy) {
    case 'fees':     return [{ minFee: dir }, { name: 'asc' }];
    case 'nirfRank': return [{ nirfRank: 'asc' }, { name: 'asc' }]; // always ascending for ranks
    case 'name':     return [{ name: dir }];
    case 'rating':
    default:         return [{ overallRating: dir }, { nirfRank: 'asc' }];
  }
}

// ── Build WHERE clause ───────────────────────────────────────────────────────

function buildWhere(params: CollegeSearchInput): Prisma.CollegeWhereInput {
  const { state, collegeType, ownership, minFee, maxFee, minRating, exam } = params;
  return {
    ...(state      && { state:       { equals: state,       mode: 'insensitive' as const } }),
    ...(collegeType && { collegeType }),
    ...(ownership  && { ownership }),
    ...(minFee     && { maxFee:       { gte: minFee } }),   // college's maxFee ≥ user minFee
    ...(maxFee     && { minFee:       { lte: maxFee } }),   // college's minFee ≤ user maxFee
    ...(minRating  && { overallRating: { gte: minRating } }),
    ...(exam       && { courses: { some: { examAccepted: { has: exam } } } }),
  };
}

// ── Build pagination meta ─────────────────────────────────────────────────────

export function buildMeta(
  page: number,
  pageSize: number,
  total: number,
  query?: string | null,
): PaginationMeta {
  return {
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize),
    ...(query !== undefined ? { query } : {}),
  };
}

// ── Main search function ──────────────────────────────────────────────────────

export async function searchColleges(params: CollegeSearchInput): Promise<{
  data: CollegeCard[];
  meta: PaginationMeta;
}> {
  const { q, page, pageSize, sortBy, sortOrder } = params;
  const skip = (page - 1) * pageSize;
  const baseWhere = buildWhere(params);

  if (q && q.trim().length > 0) {
    // Full-text search via raw SQL for tsvector, merged with Prisma filters
    const tsQuery = q
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => `${w}:*`)
      .join(' & ');

    // Build a WHERE clause fragment for the filters
    // We use raw SQL for FTS + tsvector ranking, then map back to IDs
    const ftsResults = await prisma.$queryRaw<{ id: string; rank: number }[]>`
      SELECT id, ts_rank(search_vector, to_tsquery('english', ${tsQuery})) AS rank
      FROM "College"
      WHERE search_vector @@ to_tsquery('english', ${tsQuery})
         OR name ILIKE ${'%' + q + '%'}
      ORDER BY rank DESC
      LIMIT 500
    `;

    const ftsIds = ftsResults.map((r) => r.id);
    if (ftsIds.length === 0) {
      return { data: [], meta: buildMeta(page, pageSize, 0, q) };
    }

    const where: Prisma.CollegeWhereInput = {
      ...baseWhere,
      id: { in: ftsIds },
    };

    const [rows, total] = await prisma.$transaction([
      prisma.college.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: buildOrderBy(sortBy, sortOrder),
        select: COLLEGE_CARD_SELECT,
      }),
      prisma.college.count({ where }),
    ]);

    return { data: rows.map(mapToCard), meta: buildMeta(page, pageSize, total, q) };
  }

  // Normal (non-search) query
  const [rows, total] = await prisma.$transaction([
    prisma.college.findMany({
      where: baseWhere,
      skip,
      take: pageSize,
      orderBy: buildOrderBy(sortBy, sortOrder),
      select: COLLEGE_CARD_SELECT,
    }),
    prisma.college.count({ where: baseWhere }),
  ]);

  return { data: rows.map(mapToCard), meta: buildMeta(page, pageSize, total, null) };
}

// ── Filter options ────────────────────────────────────────────────────────────

export async function getFilterOptions() {
  const [states, feeAgg, examsRaw] = await Promise.all([
    // distinct states
    prisma.college.findMany({
      select: { state: true },
      distinct: ['state'],
      orderBy: { state: 'asc' },
    }),
    // fee range
    prisma.college.aggregate({
      _min: { minFee: true },
      _max: { maxFee: true },
    }),
    // all distinct exams from courses
    prisma.$queryRaw<{ exam: string }[]>`
      SELECT DISTINCT unnest("examAccepted") AS exam FROM "Course" ORDER BY exam
    `,
  ]);

  return {
    states:       states.map((s) => s.state),
    collegeTypes: [
      'ENGINEERING', 'MEDICAL', 'MANAGEMENT', 'LAW',
      'ARTS', 'SCIENCE', 'COMMERCE', 'DESIGN', 'HOTEL_MANAGEMENT',
    ] as const,
    ownerships: ['GOVERNMENT', 'PRIVATE', 'DEEMED_UNIVERSITY'] as const,
    exams:      examsRaw.map((r) => r.exam),
    feeRange: {
      min: feeAgg._min.minFee ?? 0,
      max: feeAgg._max.maxFee ?? 5_000_000,
    },
  };
}

// ── College detail ────────────────────────────────────────────────────────────

export async function getCollegeDetail(slug: string): Promise<CollegeDetail | null> {
  const college = await prisma.college.findUnique({
    where: { slug },
    include: {
      courses:    { orderBy: { annualFee: 'asc' } },
      placements: { orderBy: { year: 'desc' } },
    },
  });

  if (!college) return null;

  // Review summary via aggregation
  const reviewAgg = await prisma.review.groupBy({
    by: ['rating'],
    where: { collegeId: college.id },
    _count: { rating: true },
  });

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<1|2|3|4|5, number>;
  let totalReviews = 0;
  let ratingSum = 0;
  for (const agg of reviewAgg) {
    const r = agg.rating as 1|2|3|4|5;
    distribution[r] = agg._count.rating;
    totalReviews += agg._count.rating;
    ratingSum += r * agg._count.rating;
  }

  const reviewSummary: ReviewSummary = {
    avgRating:    totalReviews > 0 ? Math.round((ratingSum / totalReviews) * 10) / 10 : 0,
    total:        totalReviews,
    distribution,
  };

  return {
    id:              college.id,
    slug:            college.slug,
    name:            college.name,
    shortName:       college.shortName,
    logoUrl:         college.logoUrl,
    bannerUrl:       college.bannerUrl,
    city:            college.city,
    state:           college.state,
    collegeType:     college.collegeType as CollegeDetail['collegeType'],
    ownership:       college.ownership as CollegeDetail['ownership'],
    nirfRank:        college.nirfRank,
    overallRating:   college.overallRating,
    ratingCount:     college.ratingCount,
    minFee:          college.minFee,
    maxFee:          college.maxFee,
    description:     college.description,
    establishedYear: college.establishedYear,
    address:         college.address,
    approvedBy:      college.approvedBy,
    topPlacement:    college.placements[0]
      ? { avgPackage: college.placements[0].avgPackage, placementRate: college.placements[0].placementRate }
      : null,
    courses:         college.courses.map((c) => ({
      id:           c.id,
      name:         c.name,
      degree:       c.degree as CollegeDetail['courses'][0]['degree'],
      duration:     c.duration,
      annualFee:    c.annualFee,
      totalSeats:   c.totalSeats,
      examAccepted: c.examAccepted,
      minRank:      c.minRank,
      maxRank:      c.maxRank,
    })),
    placements:      college.placements.map((p) => ({
      year:           p.year,
      avgPackage:     p.avgPackage,
      highestPackage: p.highestPackage,
      placementRate:  p.placementRate,
      topRecruiters:  p.topRecruiters,
    })),
    reviewSummary,
  };
}

// ── Compare colleges ──────────────────────────────────────────────────────────

export async function compareColleges(slugs: string[]) {
  const colleges = await prisma.college.findMany({
    where: { slug: { in: slugs } },
    include: {
      placements: { orderBy: { year: 'desc' }, take: 1 },
      courses:    { orderBy: { annualFee: 'asc' }, take: 10 },
    },
  });

  return colleges.map((c) => ({
    id:           c.id,
    slug:         c.slug,
    name:         c.name,
    logoUrl:      c.logoUrl,
    city:         c.city,
    state:        c.state,
    nirfRank:     c.nirfRank,
    overallRating: c.overallRating,
    collegeType:  c.collegeType,
    ownership:    c.ownership,
    approvedBy:   c.approvedBy,
    fees:         { min: c.minFee, max: c.maxFee },
    placement:    c.placements[0]
      ? {
          avgPackage:     c.placements[0].avgPackage,
          highestPackage: c.placements[0].highestPackage,
          placementRate:  c.placements[0].placementRate,
          topRecruiters:  c.placements[0].topRecruiters,
        }
      : null,
    courses: c.courses.map((course) => ({
      name:      course.name,
      degree:    course.degree,
      annualFee: course.annualFee,
    })),
  }));
}