// lib/validators/college.schema.ts
// Zod schemas for all college-related API input validation.

import { z } from 'zod';

// ── Enum constants (keep in sync with Prisma schema) ─────────────────────────

export const COLLEGE_TYPES = [
  'ENGINEERING', 'MEDICAL', 'MANAGEMENT', 'LAW',
  'ARTS', 'SCIENCE', 'COMMERCE', 'DESIGN', 'HOTEL_MANAGEMENT',
] as const;

export const OWNERSHIP_TYPES = [
  'GOVERNMENT', 'PRIVATE', 'DEEMED_UNIVERSITY',
] as const;

export const DEGREE_TYPES = [
  'B_TECH', 'M_TECH', 'MBA', 'MBBS', 'BDS', 'MD',
  'MCA', 'BCA', 'B_SC', 'M_SC', 'B_COM', 'LLB', 'BA', 'MA',
] as const;

export const CATEGORIES = ['GENERAL', 'OBC', 'SC', 'ST', 'EWS'] as const;

// ── College listing / search ──────────────────────────────────────────────────

export const CollegeSearchSchema = z
  .object({
    q:           z.string().max(100).optional(),
    page:        z.coerce.number().int().min(1).default(1),
    pageSize:    z.coerce.number().int().min(1).max(50).default(20),
    state:       z.string().optional(),
    collegeType: z.enum(COLLEGE_TYPES).optional(),
    ownership:   z.enum(OWNERSHIP_TYPES).optional(),
    minFee:      z.coerce.number().int().min(0).optional(),
    maxFee:      z.coerce.number().int().min(0).optional(),
    minRating:   z.coerce.number().min(0).max(5).optional(),
    sortBy:      z.enum(['rating', 'fees', 'nirfRank', 'name']).default('rating'),
    sortOrder:   z.enum(['asc', 'desc']).default('desc'),
    exam:        z.string().optional(),
  })
  .refine(
    (d) => !d.minFee || !d.maxFee || d.minFee <= d.maxFee,
    { message: 'minFee must be ≤ maxFee', path: ['minFee'] },
  );

export type CollegeSearchInput = z.infer<typeof CollegeSearchSchema>;

// ── College detail ────────────────────────────────────────────────────────────

export const SlugParamSchema = z.object({
  slug: z.string().min(1).max(120),
});

// ── Reviews ───────────────────────────────────────────────────────────────────

export const ReviewQuerySchema = z.object({
  page:     z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
  sortBy:   z.enum(['helpful', 'recent']).default('recent'),
  rating:   z.coerce.number().int().min(1).max(5).optional(),
});

export const CreateReviewSchema = z.object({
  collegeId: z.string().cuid(),
  rating:    z.number().int().min(1).max(5),
  title:     z.string().min(3).max(120),
  body:      z.string().min(20).max(2000),
  pros:      z.string().max(500).optional(),
  cons:      z.string().max(500).optional(),
  batch:     z.number().int().min(1970).max(new Date().getFullYear()).optional(),
  course:    z.string().max(100).optional(),
});

// ── Compare ───────────────────────────────────────────────────────────────────

export const CompareSchema = z.object({
  slugs: z
    .string()
    .transform((s) => s.split(',').map((x) => x.trim()))
    .pipe(z.array(z.string().min(1)).min(2).max(3)),
});

// ── Predictor ─────────────────────────────────────────────────────────────────

export const PredictorSchema = z.object({
  exam:           z.string().min(1).max(100),
  rank:           z.number().int().min(1).max(1_000_000),
  category:       z.enum(CATEGORIES).default('GENERAL'),
  preferredState: z.string().optional(),
  degreeType:     z.enum(DEGREE_TYPES).optional(),
});

export type PredictorInput = z.infer<typeof PredictorSchema>;

// ── Saved colleges ────────────────────────────────────────────────────────────

export const SaveCollegeSchema = z.object({
  collegeId: z.string().cuid(),
});

// ── Q&A ───────────────────────────────────────────────────────────────────────

export const CreateQuestionSchema = z.object({
  collegeId: z.string().cuid().optional(),
  title:     z.string().min(10).max(200),
  body:      z.string().min(20).max(5000),
  tags:      z.array(z.string().max(30)).max(5).default([]),
});

export const QuestionQuerySchema = z.object({
  page:      z.coerce.number().int().min(1).default(1),
  pageSize:  z.coerce.number().int().min(1).max(50).default(20),
  collegeId: z.string().cuid().optional(),
  q:         z.string().max(100).optional(),
});

export const CreateAnswerSchema = z.object({
  body: z.string().min(20).max(5000),
});