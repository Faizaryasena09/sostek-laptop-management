// app/api/users/route.js
import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

// GET all users
export async function GET() {
  try {
    const users = await query({
      query: "SELECT id, username, role, created_at FROM users",
      values: [],
    });

    return NextResponse.json({ users: users });
  } catch (error) {
    // Return a more detailed error message to help with debugging
    return NextResponse.json({ error: 'Failed to fetch users', details: error.message }, { status: 500 });
  }
}

// POST a new user
export async function POST(request) {
  try {
    const { username, password, role } = await request.json();

    // Basic validation
    if (!username || !password || !role) {
      return NextResponse.json({ error: 'Username, password, and role are required' }, { status: 400 });
    }

    // In a real application, you should hash the password before saving it.
    const result = await query({
      query: "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
      values: [username, password, role],
    });

    const newUser = {
      id: result.insertId,
      username,
      role,
    };

    return NextResponse.json({ user: newUser }, { status: 201 });
  } catch (error) {
    // Handle specific errors, e.g., unique constraint violation
    if (error.code === 'ER_DUP_ENTRY') {
        return NextResponse.json({ error: 'Username already exists' }, { status: 409 });
    }
    // Also return a detailed message for other errors
    return NextResponse.json({ error: 'Failed to create user', details: error.message }, { status: 500 });
  }
}
