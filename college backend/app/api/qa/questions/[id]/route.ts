// app/api/qa/questions/[id]/route.ts
// app/api/qa/questions/[id]/route.ts
// GET /api/qa/questions/[id] — get a single question (increments view count).

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, Errors } from '@/lib/api-response';

export const runtime = 'nodejs';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const question = await prisma.question.findUnique({
      where:   { id: params.id },
      include: {
        user:    { select: { id: true, name: true, image: true } },
        answers: {
          orderBy: [{ isAccepted: 'desc' }, { upvotes: 'desc' }, { createdAt: 'asc' }],
          include: { user: { select: { id: true, name: true, image: true } } },
        },
        college: { select: { id: true, slug: true, name: true } },
        _count:  { select: { answers: true } },
      },
    });

    if (!question) return Errors.notFound('Question');

    // Increment view count asynchronously (fire-and-forget)
    prisma.question.update({
      where: { id: params.id },
      data:  { views: { increment: 1 } },
    }).catch(() => {});

    return success({
      id:          question.id,
      collegeId:   question.collegeId,
      college:     question.college,
      userId:      question.userId,
      userName:    question.user.name,
      userImage:   question.user.image,
      title:       question.title,
      body:        question.body,
      tags:        question.tags,
      views:       question.views,
      answerCount: question._count.answers,
      createdAt:   question.createdAt.toISOString(),
      updatedAt:   question.updatedAt.toISOString(),
      answers:     question.answers.map((a) => ({
        id:         a.id,
        questionId: a.questionId,
        userId:     a.userId,
        userName:   a.user.name,
        userImage:  a.user.image,
        body:       a.body,
        isAccepted: a.isAccepted,
        upvotes:    a.upvotes,
        createdAt:  a.createdAt.toISOString(),
        updatedAt:  a.updatedAt.toISOString(),
      })),
    });
  } catch (err) {
    return Errors.internal(err);
  }
}