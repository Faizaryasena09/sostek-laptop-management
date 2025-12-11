// app/api/login/route.js
import { getSession } from '@/lib/session';
import { NextResponse } from 'next/server';

export async function POST(request) {
  const session = await getSession();
  const { username, password } = await request.json();

  if (username === 'admin' && password === 'admin') {
    session.user = {
      username: 'admin',
      isLoggedIn: true,
    };
    await session.save();
    return NextResponse.json({ message: 'Login successful' });
  }

  return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
}
