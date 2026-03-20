/**
 * POST /api/auth/register
 *
 * Creates a new user account and returns tokens.
 */

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      name?: unknown;
      email?: unknown;
      password?: unknown;
    };

    const { name, email, password } = body;

    // Input validation
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return NextResponse.json({ message: 'Name must be at least 2 characters.' }, { status: 400 });
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return NextResponse.json({ message: 'Enter a valid email address.' }, { status: 400 });
    }
    if (!password || typeof password !== 'string' || password.length < 8) {
      return NextResponse.json({ message: 'Password must be at least 8 characters.' }, { status: 400 });
    }
    if (!/[A-Z]/.test(password)) {
      return NextResponse.json({ message: 'Password must include at least one uppercase letter.' }, { status: 400 });
    }
    if (!/[0-9]/.test(password)) {
      return NextResponse.json({ message: 'Password must include at least one number.' }, { status: 400 });
    }

    // ── Production ──────────────────────────────────────────────
    //
    // const existing = await db.user.findUnique({ where: { email: email.toLowerCase() } });
    // if (existing) {
    //   return NextResponse.json({ message: 'Email is already registered.' }, { status: 409 });
    // }
    //
    // const hashedPassword = await bcrypt.hash(password, 12);
    // const user = await db.user.create({
    //   data: { name: name.trim(), email: email.toLowerCase(), password: hashedPassword },
    // });
    //
    // const accessToken = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET!, { expiresIn: '15m' });
    // const refreshToken = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET!, { expiresIn: '7d' });
    //
    // return NextResponse.json({
    //   user: { id: user.id, email: user.email, name: user.name, role: user.role },
    //   accessToken,
    //   refreshToken,
    // }, { status: 201 });

    // ── Stub ──────────────────────────────────────────────────────
    return NextResponse.json(
      {
        user: { id: Date.now(), email: email.toLowerCase(), name: name.trim(), role: 'User' },
        accessToken: 'stub_access_token',
        refreshToken: 'stub_refresh_token',
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ message: 'Internal server error.' }, { status: 500 });
  }
}
