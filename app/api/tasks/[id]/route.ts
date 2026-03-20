/**
 * PATCH  /api/tasks/[id]        — update task fields
 * DELETE /api/tasks/[id]        — delete a task
 */

import { NextRequest, NextResponse } from 'next/server';
import type { TaskPriority, TaskStatus, TaskCategory } from '@/types';

function getUserFromToken(request: NextRequest): { id: number } | null {
  const auth = request.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  return { id: 1 }; // stub — replace with jwt.verify()
}

function unauthorized() {
  return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 });
}

function notFound() {
  return NextResponse.json({ message: 'Task not found.' }, { status: 404 });
}

function badRequest(message: string) {
  return NextResponse.json({ message }, { status: 400 });
}

type RouteContext = { params: { id: string } };

// ── PATCH /api/tasks/[id] ─────────────────────────────────────
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const user = getUserFromToken(request);
  if (!user) return unauthorized();

  const id = parseInt(params.id, 10);
  if (isNaN(id)) return badRequest('Invalid task ID.');

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest('Invalid JSON body.');
  }

  if (typeof body !== 'object' || body === null) {
    return badRequest('Request body must be an object.');
  }

  const updates = body as Record<string, unknown>;

  // Validate fields if present
  if ('title' in updates) {
    if (!updates.title || typeof updates.title !== 'string' || !updates.title.trim()) {
      return badRequest('Title cannot be empty.');
    }
    if (updates.title.trim().length > 120) {
      return badRequest('Title must be under 120 characters.');
    }
  }

  if ('priority' in updates) {
    const valid: TaskPriority[] = ['low', 'medium', 'high'];
    if (!valid.includes(updates.priority as TaskPriority)) {
      return badRequest('Priority must be one of: low, medium, high.');
    }
  }

  if ('status' in updates) {
    const valid: TaskStatus[] = ['todo', 'in_progress', 'done'];
    if (!valid.includes(updates.status as TaskStatus)) {
      return badRequest('Status must be one of: todo, in_progress, done.');
    }
  }

  if ('dueDate' in updates && updates.dueDate !== null && updates.dueDate !== '') {
    if (typeof updates.dueDate !== 'string' || isNaN(new Date(updates.dueDate).getTime())) {
      return badRequest('dueDate must be a valid date string.');
    }
  }

  // ── Production ────────────────────────────────────────────────
  //
  // const existing = await db.task.findFirst({ where: { id, userId: user.id } });
  // if (!existing) return notFound();
  //
  // const task = await db.task.update({
  //   where: { id },
  //   data: {
  //     ...(updates.title && { title: String(updates.title).trim() }),
  //     ...(updates.description !== undefined && { description: updates.description ? String(updates.description).trim() : null }),
  //     ...(updates.priority && { priority: updates.priority as TaskPriority }),
  //     ...(updates.status && { status: updates.status as TaskStatus }),
  //     ...(updates.category !== undefined && { category: updates.category ? String(updates.category) as TaskCategory : null }),
  //     ...('dueDate' in updates && { dueDate: updates.dueDate ? new Date(String(updates.dueDate)) : null }),
  //     updatedAt: new Date(),
  //   },
  // });
  // return NextResponse.json(task);

  // ── Stub ──────────────────────────────────────────────────────
  return NextResponse.json({
    id,
    ...updates,
    userId: user.id,
    updatedAt: new Date().toISOString(),
  });
}

// ── DELETE /api/tasks/[id] ────────────────────────────────────
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const user = getUserFromToken(request);
  if (!user) return unauthorized();

  const id = parseInt(params.id, 10);
  if (isNaN(id)) return badRequest('Invalid task ID.');

  // ── Production ────────────────────────────────────────────────
  //
  // const existing = await db.task.findFirst({ where: { id, userId: user.id } });
  // if (!existing) return notFound();
  // await db.task.delete({ where: { id } });

  return new NextResponse(null, { status: 204 });
}
