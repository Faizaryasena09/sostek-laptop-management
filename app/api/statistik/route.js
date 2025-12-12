import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    // Query for "Laptops Checked In" today
    const checkedInQuery = `
      SELECT COUNT(DISTINCT laptop_id) as count 
      FROM absensi_laptop 
      WHERE absen_date = CURDATE() AND status = 'Mengumpulkan';
    `;
    const [checkedInResult] = await query({ query: checkedInQuery });

    // Query for "Laptops with Permit" right now
    const permitsQuery = `
      SELECT COUNT(id) as count 
      FROM perizinan 
      WHERE NOW() BETWEEN tanggal_mulai AND tanggal_selesai;
    `;
    const [permitsResult] = await query({ query: permitsQuery });
    
    // Query for "Laptops Confiscated" currently
    const confiscatedQuery = `
      SELECT COUNT(id) as count 
      FROM sita_laptop 
      WHERE tanggal_pengembalian IS NULL;
    `;
    const [confiscatedResult] = await query({ query: confiscatedQuery });

    // Query for check-in trends over the last 7 days
    const trendsQuery = `
        SELECT
            d.date,
            COUNT(al.id) AS count
        FROM (
            SELECT CURDATE() - INTERVAL (a.a + (10 * b.a) + (100 * c.a)) DAY AS date
            FROM (SELECT 0 AS a UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) AS a
            CROSS JOIN (SELECT 0 AS a UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) AS b
            CROSS JOIN (SELECT 0 AS a UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) AS c
        ) AS d
        LEFT JOIN absensi_laptop al ON d.date = al.absen_date AND al.status = 'Mengumpulkan'
        WHERE d.date BETWEEN CURDATE() - INTERVAL 6 DAY AND CURDATE()
        GROUP BY d.date
        ORDER BY d.date ASC;
    `;
    const trendsResult = await query({ query: trendsQuery });

    const stats = {
      laptopsCheckedIn: checkedInResult.count,
      laptopsWithPermit: permitsResult.count,
      laptopsConfiscated: confiscatedResult.count,
      checkInTrends: trendsResult,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Failed to fetch statistics:', error);
    return NextResponse.json({ error: 'Failed to fetch statistics', details: error.message }, { status: 500 });
  }
}
