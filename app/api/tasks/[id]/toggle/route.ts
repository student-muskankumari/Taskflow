/**
 * PATCH /api/tasks/[id]/toggle
 *
 * Toggles a task between 'done' and 'todo'.
 * Returns the updated task.
 */

import { NextRequest, NextResponse } from 'next/server';

function getUserFromToken(request: NextRequest): { id: number } | null {
  const auth = request.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  return { id: 1 }; // stub — replace with jwt.verify()
}

type RouteContext = { params: { id: string } };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const user = getUserFromToken(request);
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 });
  }

  const id = parseInt(params.id, 10);
  if (isNaN(id)) {
    return NextResponse.json({ message: 'Invalid task ID.' }, { status: 400 });
  }

  // ── Production ────────────────────────────────────────────────
  //
  // const existing = await db.task.findFirst({ where: { id, userId: user.id } });
  // if (!existing) {
  //   return NextResponse.json({ message: 'Task not found.' }, { status: 404 });
  // }
  //
  // const nextStatus = existing.status === 'done' ? 'todo' : 'done';
  // const task = await db.task.update({
  //   where: { id },
  //   data: { status: nextStatus, updatedAt: new Date() },
  // });
  // return NextResponse.json(task);

  // ── Stub ──────────────────────────────────────────────────────
  return NextResponse.json({
    id,
    status: 'done', // stub — real implementation reads current status
    userId: user.id,
    updatedAt: new Date().toISOString(),
  });
}
