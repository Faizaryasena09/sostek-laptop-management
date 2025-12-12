import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const laptopsQuery = `SELECT COUNT(*) as count FROM laptops;`;
    const [laptopsResult] = await query({ query: laptopsQuery });

    const classesQuery = `SELECT COUNT(*) as count FROM kelas;`;
    const [classesResult] = await query({ query: classesQuery });

    const usersQuery = `SELECT COUNT(*) as count FROM users;`;
    const [usersResult] = await query({ query: usersQuery });

    const stats = {
      totalLaptops: laptopsResult.count,
      totalClasses: classesResult.count,
      activeUsers: usersResult.count,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Failed to fetch dashboard stats:', error);
    return NextResponse.json({ error: 'Failed to fetch dashboard stats', details: error.message }, { status: 500 });
  }
}
