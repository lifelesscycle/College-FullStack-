// app/api/auth/register/route.ts
// POST /api/auth/register — credentials signup (email + password).

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { success, Errors } from '@/lib/api-response';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const RegisterSchema = z.object({
  name:     z.string().min(2).max(80),
  email:    z.string().email(),
  password: z.string().min(8).max(128),
});

export async function POST(req: NextRequest) {
  try {
    const body   = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) return Errors.validation(parsed.error.flatten().fieldErrors);

    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return Errors.conflict('An account with this email already exists.');

    const hashed = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email, password: hashed },
      select: { id: true, name: true, email: true, createdAt: true },
    });

    return success({ id: user.id, name: user.name, email: user.email }, undefined, 201);
  } catch (err) {
    return Errors.internal(err);
  }
}