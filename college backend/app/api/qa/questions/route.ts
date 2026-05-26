// app/api/qa/questions/route.ts
// GET  /api/qa/questions — browse/search questions.
// POST /api/qa/questions — create a question (auth required).

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import {
  QuestionQuerySchema,
  CreateQuestionSchema,
} from '@/lib/validators/college.schema';
import { success, Errors } from '@/lib/api-response';
import { getCurrentUserId } from '@/lib/auth';
import { buildMeta } from '@/lib/services/college.service';
import type { QuestionItem } from '@repo/types';

export const runtime = 'nodejs';

function mapQuestion(q: {
  id: string;
  collegeId: string | null;
  userId: string;
  user: { name: string | null; image: string | null };
  title: string;
  body: string;
  tags: string[];
  views: number;
  createdAt: Date;
  updatedAt: Date;
  _count: { answers: number };
}): QuestionItem {
  return {
    id:          q.id,
    collegeId:   q.collegeId,
    userId:      q.userId,
    userName:    q.user.name,
    userImage:   q.user.image,
    title:       q.title,
    body:        q.body,
    tags:        q.tags,
    views:       q.views,
    answerCount: q._count.answers,
    createdAt:   q.createdAt.toISOString(),
    updatedAt:   q.updatedAt.toISOString(),
  };
}

export async function GET(req: NextRequest) {
  try {
    const raw    = Object.fromEntries(req.nextUrl.searchParams.entries());
    const parsed = QuestionQuerySchema.safeParse(raw);
    if (!parsed.success) return Errors.validation(parsed.error.flatten().fieldErrors);

    const { page, pageSize, collegeId, q } = parsed.data;
    const skip = (page - 1) * pageSize;

    const where = {
      ...(collegeId ? { collegeId } : {}),
      ...(q ? {
        OR: [
          { title: { contains: q, mode: 'insensitive' as const } },
          { body:  { contains: q, mode: 'insensitive' as const } },
          { tags:  { has: q } },
        ],
      } : {}),
    };

    const [rows, total] = await prisma.$transaction([
      prisma.question.findMany({
        where,
        skip,
        take:    pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          user:   { select: { name: true, image: true } },
          _count: { select: { answers: true } },
        },
      }),
      prisma.question.count({ where }),
    ]);

    return success(rows.map(mapQuestion), buildMeta(page, pageSize, total, q ?? null));
  } catch (err) {
    return Errors.internal(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return Errors.unauthorized();

    const body   = await req.json();
    const parsed = CreateQuestionSchema.safeParse(body);
    if (!parsed.success) return Errors.validation(parsed.error.flatten().fieldErrors);

    const { collegeId, title, body: qBody, tags } = parsed.data;

    if (collegeId) {
      const college = await prisma.college.findUnique({ where: { id: collegeId }, select: { id: true } });
      if (!college) return Errors.notFound('College');
    }

    const question = await prisma.question.create({
      data: { userId, collegeId, title, body: qBody, tags },
      include: {
        user:   { select: { name: true, image: true } },
        _count: { select: { answers: true } },
      },
    });

    return success(mapQuestion(question), undefined, 201);
  } catch (err) {
    return Errors.internal(err);
  }
}