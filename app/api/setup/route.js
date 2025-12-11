// app/api/setup/route.js
import { initializeDatabase } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  const result = await initializeDatabase();

  if (result.success) {
    return NextResponse.json({ message: result.message });
  } else {
    return NextResponse.json({ error: 'Database setup failed', details: result.message }, { status: 500 });
  }
}
