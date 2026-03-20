/**
 * GET  /api/tasks  — list tasks with pagination + filtering
 * POST /api/tasks  — create a task
 *
 * In production: replace stub DB calls with your ORM/database.
 * Authentication is validated via the Authorization header.
 */

import { NextRequest, NextResponse } from 'next/server';
import type { Task, TaskPriority, TaskStatus, TaskCategory } from '@/types';

// ── Auth helper ───────────────────────────────────────────────
function getUserFromToken(request: NextRequest): { id: number } | null {
  const auth = request.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  const token = auth.slice(7);
  // In production: verify JWT signature here
  // jwt.verify(token, process.env.JWT_SECRET)
  if (!token) return null;
  return { id: 1 }; // stub
}

function unauthorized() {
  return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 });
}

function badRequest(message: string) {
  return NextResponse.json({ message }, { status: 400 });
}

// ── GET /api/tasks ────────────────────────────────────────────
export async function GET(request: NextRequest) {
  const user = getUserFromToken(request);
  if (!user) return unauthorized();

  const { searchParams } = request.nextUrl;
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') ?? '8', 10)));
  const search = (searchParams.get('search') ?? '').trim().toLowerCase();
  const status = searchParams.get('status') as TaskStatus | null;
  const priority = searchParams.get('priority') as TaskPriority | null;
  const category = searchParams.get('category') as TaskCategory | null;

  // ── Production: query your database ──────────────────────────
  //
  // const tasks = await db.task.findMany({
  //   where: {
  //     userId: user.id,
  //     ...(search && {
  //       OR: [
  //         { title: { contains: search, mode: 'insensitive' } },
  //         { description: { contains: search, mode: 'insensitive' } },
  //       ],
  //     }),
  //     ...(status && { status }),
  //     ...(priority && { priority }),
  //     ...(category && { category }),
  //   },
  //   orderBy: { createdAt: 'desc' },
  //   skip: (page - 1) * limit,
  //   take: limit,
  // });
  // const total = await db.task.count({ where: { userId: user.id, ... } });
  // return NextResponse.json({ data: tasks, total, page, totalPages: Math.ceil(total / limit) });

  // ── Stub response ─────────────────────────────────────────────
  return NextResponse.json({
    data: [] as Task[],
    total: 0,
    page,
    totalPages: 1,
  });
}

// ── POST /api/tasks ───────────────────────────────────────────
export async function POST(request: NextRequest) {
  const user = getUserFromToken(request);
  if (!user) return unauthorized();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest('Invalid JSON body.');
  }

  if (typeof body !== 'object' || body === null) {
    return badRequest('Request body must be an object.');
  }

  const {
    title,
    description,
    priority = 'medium',
    status = 'todo',
    category,
    dueDate,
  } = body as Record<string, unknown>;

  // Validate title
  if (!title || typeof title !== 'string' || !title.trim()) {
    return badRequest('Title is required.');
  }
  if (title.trim().length > 120) {
    return badRequest('Title must be under 120 characters.');
  }

  // Validate priority
  const validPriorities: TaskPriority[] = ['low', 'medium', 'high'];
  if (!validPriorities.includes(priority as TaskPriority)) {
    return badRequest('Priority must be one of: low, medium, high.');
  }

  // Validate status
  const validStatuses: TaskStatus[] = ['todo', 'in_progress', 'done'];
  if (!validStatuses.includes(status as TaskStatus)) {
    return badRequest('Status must be one of: todo, in_progress, done.');
  }

  // Validate dueDate if provided
  if (dueDate !== undefined && dueDate !== null && dueDate !== '') {
    if (typeof dueDate !== 'string' || isNaN(new Date(dueDate as string).getTime())) {
      return badRequest('dueDate must be a valid ISO date string.');
    }
  }

  // ── Production: insert into database ─────────────────────────
  //
  // const task = await db.task.create({
  //   data: {
  //     title: title.trim(),
  //     description: description ? String(description).trim() : undefined,
  //     priority: priority as TaskPriority,
  //     status: status as TaskStatus,
  //     category: category ? String(category) : undefined,
  //     dueDate: dueDate ? new Date(String(dueDate)) : undefined,
  //     userId: user.id,
  //   },
  // });
  // return NextResponse.json(task, { status: 201 });

  // ── Stub response ─────────────────────────────────────────────
  const task: Task = {
    id: Date.now(),
    title: String(title).trim(),
    description: description ? String(description).trim() : undefined,
    priority: priority as TaskPriority,
    status: status as TaskStatus,
    category: category ? (String(category) as TaskCategory) : undefined,
    dueDate: dueDate ? String(dueDate) : undefined,
    userId: user.id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return NextResponse.json(task, { status: 201 });
}
