// app/api/login/route.js
import { getSession } from '@/lib/session';
import { query } from '@/lib/db';
import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';

export async function POST(request) {
  const session = await getSession();
  const { username, password } = await request.json();

  if (!username || !password) {
    return NextResponse.json({ message: 'Username and password are required' }, { status: 400 });
  }

  try {
    // Find the user by username
    const users = await query({
      query: "SELECT * FROM users WHERE username = ?",
      values: [username],
    });

    if (users.length === 0) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    const user = users[0];

    // Compare the provided password with the stored hash
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (passwordMatch) {
      // If passwords match, create the session
      session.user = {
        id: user.id,
        username: user.username,
        role: user.role,
        isLoggedIn: true,
      };
      await session.save();
      return NextResponse.json({ message: 'Login successful' });
    } else {
      // If passwords do not match
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }
  } catch (error) {
    return NextResponse.json({ message: 'Login failed', error: error.message }, { status: 500 });
  }
}
