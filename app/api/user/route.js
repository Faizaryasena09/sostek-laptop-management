// app/api/user/route.js
import { getSession } from '@/lib/session';
import { NextResponse } from 'next/server';

export async function GET() {
  const session = await getSession();
  if (session.user) {
    return NextResponse.json({
      isLoggedIn: true,
      user: session.user,
    });
  }

  return NextResponse.json({
    isLoggedIn: false,
  });
}
