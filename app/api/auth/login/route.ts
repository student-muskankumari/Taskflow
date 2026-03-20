/**
 * POST /api/auth/login
 *
 * Example Next.js API Route Handler.
 * In production, proxy to your backend or implement business logic here.
 *
 * This demonstrates the expected request/response contract.
 */

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { email?: string; password?: string };
    const { email, password } = body;

    // Input validation
    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        { message: 'Email is required.' },
        { status: 400 },
      );
    }
    if (!password || typeof password !== 'string') {
      return NextResponse.json(
        { message: 'Password is required.' },
        { status: 400 },
      );
    }

    // ── Proxy to backend ──────────────────────────────────────
    // In production, forward to your auth service:
    //
    // const res = await fetch(`${process.env.BACKEND_URL}/auth/login`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ email, password }),
    // });
    // const data = await res.json();
    // if (!res.ok) return NextResponse.json(data, { status: res.status });
    // return NextResponse.json(data);

    // ── Demo stub (remove in production) ──────────────────────
    if (email !== 'demo@taskflow.io' || password !== 'Demo1234!') {
      return NextResponse.json(
        { message: 'Invalid email or password.' },
        { status: 401 },
      );
    }

    return NextResponse.json({
      user: { id: 1, email, name: 'Alex Chen', role: 'Admin' },
      accessToken: 'demo_access_token',
      refreshToken: 'demo_refresh_token',
    });
  } catch {
    return NextResponse.json(
      { message: 'Internal server error.' },
      { status: 500 },
    );
  }
}
