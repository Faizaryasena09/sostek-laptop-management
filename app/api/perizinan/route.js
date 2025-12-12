import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

// GET: Fetch all permits
export async function GET() {
  try {
    const permitQuery = `
      SELECT 
        p.id, 
        p.alasan, 
        p.tanggal_mulai, 
        p.tanggal_selesai,
        p.laptop_id,
        l.nama_pemilik,
        l.kelas,
        l.no_loker
      FROM perizinan p
      JOIN laptops l ON p.laptop_id = l.id
      ORDER BY p.tanggal_mulai DESC
    `;
    const permits = await query({ query: permitQuery });

    // Re-format data to match the frontend's expected structure
    const formattedPermits = permits.map(p => ({
        id: p.id,
        reason: p.alasan,
        from: new Date(p.tanggal_mulai).toISOString(),
        to: new Date(p.tanggal_selesai).toISOString(),
        laptop: {
            id: p.laptop_id,
            nama_pemilik: p.nama_pemilik,
            kelas: p.kelas,
            no_loker: p.no_loker
        }
    }));
    
    return NextResponse.json(formattedPermits);
  } catch (error) {
    console.error('Failed to fetch permits:', error);
    return NextResponse.json({ error: 'Failed to fetch permits', details: error.message }, { status: 500 });
  }
}

// DELETE: Delete a permit
export async function DELETE(request) {
  try {
    const { permitId } = await request.json();

    if (!permitId) {
      return NextResponse.json({ error: 'Permit ID is required' }, { status: 400 });
    }

    const deleteQuery = `DELETE FROM perizinan WHERE id = ?`;
    
    await query({
      query: deleteQuery,
      values: [permitId]
    });

    return NextResponse.json({ message: 'Permit deleted successfully' });
  } catch (error) {
    console.error('Failed to delete permit:', error);
    return NextResponse.json({ error: 'Failed to delete permit', details: error.message }, { status: 500 });
  }
}

// POST: Create a new permit
export async function POST(request) {
  try {
    const { laptopId, reason, fromDateTime, toDateTime } = await request.json();

    if (!laptopId || !reason || !fromDateTime || !toDateTime) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const createQuery = `
      INSERT INTO perizinan (laptop_id, alasan, tanggal_mulai, tanggal_selesai) 
      VALUES (?, ?, ?, ?)
    `;
    
    const result = await query({
      query: createQuery,
      values: [laptopId, reason, fromDateTime, toDateTime]
    });

    const newPermitId = result.insertId;

    const getNewPermitQuery = `
        SELECT 
            p.id, 
            p.alasan, 
            p.tanggal_mulai, 
            p.tanggal_selesai,
            p.laptop_id,
            l.nama_pemilik,
            l.kelas,
            l.no_loker
        FROM perizinan p
        JOIN laptops l ON p.laptop_id = l.id
        WHERE p.id = ?
    `;
    const [newPermit] = await query({ query: getNewPermitQuery, values: [newPermitId] });

    const formattedPermit = {
        id: newPermit.id,
        reason: newPermit.alasan,
        from: new Date(newPermit.tanggal_mulai).toISOString(),
        to: new Date(newPermit.tanggal_selesai).toISOString(),
        laptop: {
            id: newPermit.laptop_id,
            nama_pemilik: newPermit.nama_pemilik,
            kelas: newPermit.kelas,
            no_loker: newPermit.no_loker
        }
    };

    return NextResponse.json(formattedPermit, { status: 201 });
  } catch (error) {
    console.error('Failed to create permit:', error);
    return NextResponse.json({ error: 'Failed to create permit', details: error.message }, { status: 500 });
  }
}
