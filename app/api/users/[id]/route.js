// app/api/users/[id]/route.js
import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

// GET a single user by ID
export async function GET(request, context) {
  try {
    const params = await context.params;
    const id = params.id;

    const users = await query({
      query: "SELECT id, username, role, created_at FROM users WHERE id = ?",
      values: [id],
    });

    if (users.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ user: users[0] });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch user', details: error.message }, { status: 500 });
  }
}

// PUT (update) a user by ID
export async function PUT(request, context) {
  try {
    const params = await context.params;
    const id = params.id;
    const { username, role } = await request.json();

    if (!username || !role) {
      return NextResponse.json({ error: 'Username and role are required' }, { status: 400 });
    }

    const result = await query({
      query: "UPDATE users SET username = ?, role = ? WHERE id = ?",
      values: [username, role, id],
    });

    if (result.affectedRows === 0) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const updatedUser = {
        id: Number(id),
        username,
        role,
    };

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
        return NextResponse.json({ error: 'Username already exists' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Failed to update user', details: error.message }, { status: 500 });
  }
}

// DELETE a user by ID
export async function DELETE(request, context) {
  try {
    const params = await context.params;
    const id = params.id;

    if (!id) {
        return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const result = await query({
      query: "DELETE FROM users WHERE id = ?",
      values: [id],
    });

    if (result.affectedRows === 0) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'User deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete user', details: error.message }, { status: 500 });
  }
}
