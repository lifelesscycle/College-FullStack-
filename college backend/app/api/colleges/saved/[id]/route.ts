// app/api/colleges/saved/[id]/route.ts
// app/api/colleges/saved/[id]/route.ts
// DELETE /api/colleges/saved/[id] — remove a saved college entry.

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, Errors } from '@/lib/api-response';
import { getCurrentUserId } from '@/lib/auth';

export const runtime = 'nodejs';

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const userId = await getCurrentUserId();
    if (!userId) return Errors.unauthorized();

    const { id } = params;
    if (!id) return Errors.validation({ id: ['Required'] });

    const record = await prisma.savedCollege.findUnique({ where: { id } });
    if (!record)             return Errors.notFound('Saved college');
    if (record.userId !== userId) return Errors.forbidden();

    await prisma.savedCollege.delete({ where: { id } });

    return success({ deleted: true });
  } catch (err) {
    return Errors.internal(err);
  }
}