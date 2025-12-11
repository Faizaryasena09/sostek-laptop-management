// app/api/logout/route.js
import { getSession } from '@/lib/session';
import { NextResponse } from 'next/server';

export async function GET(request) {
  const session = await getSession();
  session.destroy();
  return NextResponse.json({ message: 'Logged out' });
}
