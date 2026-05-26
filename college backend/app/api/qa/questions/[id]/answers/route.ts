// app/api/qa/questions/[id]/answers/route.ts
// app/api/qa/questions/[id]/answers/route.ts
// POST /api/qa/questions/[id]/answers — post an answer (auth required).

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { CreateAnswerSchema } from '@/lib/validators/college.schema';
import { success, Errors } from '@/lib/api-response';
import { getCurrentUserId } from '@/lib/auth';
import type { AnswerItem } from '@repo/types';

export const runtime = 'nodejs';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return Errors.unauthorized();

    const question = await prisma.question.findUnique({
      where:  { id: params.id },
      select: { id: true },
    });
    if (!question) return Errors.notFound('Question');

    const body   = await req.json();
    const parsed = CreateAnswerSchema.safeParse(body);
    if (!parsed.success) return Errors.validation(parsed.error.flatten().fieldErrors);

    const answer = await prisma.answer.create({
      data: {
        questionId: params.id,
        userId,
        body: parsed.data.body,
      },
      include: { user: { select: { id: true, name: true, image: true } } },
    });

    const result: AnswerItem = {
      id:         answer.id,
      questionId: answer.questionId,
      userId:     answer.userId,
      userName:   answer.user.name,
      userImage:  answer.user.image,
      body:       answer.body,
      isAccepted: answer.isAccepted,
      upvotes:    answer.upvotes,
      createdAt:  answer.createdAt.toISOString(),
      updatedAt:  answer.updatedAt.toISOString(),
    };

    return success(result, undefined, 201);
  } catch (err) {
    return Errors.internal(err);
  }
}

// PATCH /api/qa/questions/[id]/answers — accept/upvote an answer
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return Errors.unauthorized();

    const body = await req.json() as { answerId: string; action: 'accept' | 'upvote' };
    if (!body.answerId || !['accept', 'upvote'].includes(body.action)) {
      return Errors.validation({ action: ['Must be "accept" or "upvote"'] });
    }

    const answer = await prisma.answer.findUnique({
      where: { id: body.answerId },
      include: { question: { select: { id: true, userId: true } } },
    });
    if (!answer) return Errors.notFound('Answer');
    if (answer.questionId !== params.id) return Errors.validation({ answerId: ['Answer does not belong to this question'] });

    if (body.action === 'accept') {
      // Only question author can accept
      if (answer.question.userId !== userId) return Errors.forbidden();

      // Un-accept any previously accepted answer, then accept this one
      await prisma.$transaction([
        prisma.answer.updateMany({
          where: { questionId: params.id, isAccepted: true },
          data:  { isAccepted: false },
        }),
        prisma.answer.update({
          where: { id: body.answerId },
          data:  { isAccepted: true },
        }),
      ]);
    } else {
      // Upvote — anyone except the answer author
      if (answer.userId === userId) return Errors.unprocessable("You can't upvote your own answer.");
      await prisma.answer.update({
        where: { id: body.answerId },
        data:  { upvotes: { increment: 1 } },
      });
    }

    return success({ updated: true });
  } catch (err) {
    return Errors.internal(err);
  }
}