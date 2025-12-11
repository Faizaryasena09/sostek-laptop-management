// app/api/logout/route.js
import { getSession } from '@/lib/session';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const session = await getSession();
    await session.destroy();
    
    // Return a success response, the client will handle the redirect.
    return NextResponse.json({ message: 'Logout successful' });
  } catch (error) {
    return NextResponse.json({ error: 'Logout failed', details: error.message }, { status: 500 });
  }
}