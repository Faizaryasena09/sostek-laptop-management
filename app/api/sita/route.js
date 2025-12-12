import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(request) {
  try {
    const { laptopId, reason } = await request.json();

    if (!laptopId || !reason) {
      return NextResponse.json({ error: 'Laptop ID and reason are required' }, { status: 400 });
    }

    // Check if the laptop is already confiscated
    const [existing] = await query({
        query: "SELECT id FROM sita_laptop WHERE laptop_id = ? AND tanggal_pengembalian IS NULL",
        values: [laptopId]
    });

    if (existing) {
        return NextResponse.json({ error: 'Laptop is already confiscated' }, { status: 409 });
    }

    const createQuery = `
      INSERT INTO sita_laptop (laptop_id, alasan) 
      VALUES (?, ?)
    `;
    
    const result = await query({
      query: createQuery,
      values: [laptopId, reason]
    });

    return NextResponse.json({ message: 'Laptop confiscated successfully', confiscationId: result.insertId }, { status: 201 });
  } catch (error) {
    console.error('Failed to confiscate laptop:', error);
    return NextResponse.json({ error: 'Failed to confiscate laptop', details: error.message }, { status: 500 });
  }
}


export async function PUT(request) {
  try {
    const { laptopId } = await request.json();

    if (!laptopId) {
      return NextResponse.json({ error: 'Laptop ID is required' }, { status: 400 });
    }

    const updateQuery = `
      UPDATE sita_laptop
      SET tanggal_pengembalian = NOW()
      WHERE laptop_id = ? AND tanggal_pengembalian IS NULL
    `;
    
    const result = await query({
      query: updateQuery,
      values: [laptopId]
    });

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'No active confiscation found for this laptop or it was already returned.' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Laptop returned successfully' });
  } catch (error) {
    console.error('Failed to return laptop:', error);
    return NextResponse.json({ error: 'Failed to return laptop', details: error.message }, { status: 500 });
  }
}
