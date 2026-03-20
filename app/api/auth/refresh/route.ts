/**
 * POST /api/auth/refresh
 *
 * Refreshes the access token using the provided refresh token.
 * Returns new access + refresh tokens.
 */

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { refreshToken?: string };
    const { refreshToken } = body;

    if (!refreshToken || typeof refreshToken !== 'string') {
      return NextResponse.json(
        { message: 'Refresh token is required.' },
        { status: 400 },
      );
    }

    // In production, validate the refresh token against your auth service:
    //
    // const res = await fetch(`${process.env.BACKEND_URL}/auth/refresh`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ refreshToken }),
    // });
    // const data = await res.json();
    // if (!res.ok) return NextResponse.json(data, { status: res.status });
    // return NextResponse.json(data);

    // Demo stub
    if (refreshToken !== 'demo_refresh_token') {
      return NextResponse.json(
        { message: 'Invalid or expired refresh token.' },
        { status: 401 },
      );
    }

    return NextResponse.json({
      accessToken: 'demo_access_token_refreshed',
      refreshToken: 'demo_refresh_token',
    });
  } catch {
    return NextResponse.json(
      { message: 'Internal server error.' },
      { status: 500 },
    );
  }
}
