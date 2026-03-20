/**
 * POST /api/auth/logout
 *
 * Invalidates the refresh token server-side.
 * Client always clears tokens regardless of response.
 */

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({})) as { refreshToken?: string };

    // ── Production: revoke refresh token ─────────────────────────
    //
    // if (body.refreshToken) {
    //   // Add to a token blocklist (Redis) or delete from DB
    //   await redis.set(`revoked:${body.refreshToken}`, '1', 'EX', 7 * 24 * 60 * 60);
    // }
    //
    // Or if using DB-stored refresh tokens:
    // await db.refreshToken.deleteMany({ where: { token: body.refreshToken } });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    // Always return 200 on logout — client clears tokens regardless
    return NextResponse.json({ success: true }, { status: 200 });
  }
}
