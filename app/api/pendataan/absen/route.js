import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request) {
  const { laptopIds, status } = await request.json();

  if (!laptopIds || !Array.isArray(laptopIds) || laptopIds.length === 0 || !status) {
    return NextResponse.json({ message: 'Missing required fields: laptopIds array and status are required.' }, { status: 400 });
  }

  // Validate status
  if (status !== 'Mengumpulkan' && status !== 'Belum Mengumpulkan') {
      return NextResponse.json({ message: "Invalid status. Must be 'Mengumpulkan' or 'Belum Mengumpulkan'." }, { status: 400 });
  }

  try {
    const now = new Date();
    const today = now.toISOString().slice(0, 10); // Get YYYY-MM-DD format

    // Use ON DUPLICATE KEY UPDATE for "upsert" behavior
    const sqlQuery = `
        INSERT INTO absensi_laptop (laptop_id, status, timestamp, absen_date) 
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE status = VALUES(status), timestamp = VALUES(timestamp);
    `;

    // Loop through each ID and perform the upsert
    for (const id of laptopIds) {
      await query({
        query: sqlQuery,
        values: [id, status, now, today],
      });
    }

    return NextResponse.json({ message: `Successfully processed ${laptopIds.length} laptops.` });
  } catch (error) {
    return NextResponse.json({ message: 'Failed to record attendance.', error: error.message }, { status: 500 });
  }
}
