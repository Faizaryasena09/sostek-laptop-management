import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    // Default to last 7 days if no params are provided
    const defaultEndDate = new Date();
    const defaultStartDate = new Date();
    defaultStartDate.setDate(defaultEndDate.getDate() - 6);

    const startDate = searchParams.get('startDate') || defaultStartDate.toISOString().split('T')[0];
    const endDate = searchParams.get('endDate') || defaultEndDate.toISOString().split('T')[0];

    // Ensure endDate includes the whole day
    const fullEndDate = `${endDate} 23:59:59`;

    const historyQuery = `
        (
            SELECT 
                l.id as laptop_id,
                l.nama_pemilik, 
                l.kelas,
                'Absensi' AS event_type,
                ab.status AS details,
                ab.timestamp AS event_date
            FROM absensi_laptop ab
            JOIN laptops l ON ab.laptop_id = l.id
            WHERE ab.timestamp BETWEEN ? AND ?
        )
        UNION ALL
        (
            SELECT 
                l.id as laptop_id,
                l.nama_pemilik, 
                l.kelas,
                'Izin' AS event_type,
                CONCAT('Izin diberikan. Alasan: ', p.alasan) AS details,
                p.created_at AS event_date
            FROM perizinan p
            JOIN laptops l ON p.laptop_id = l.id
            WHERE p.created_at BETWEEN ? AND ?
        )
        UNION ALL
        (
            SELECT 
                l.id as laptop_id,
                l.nama_pemilik, 
                l.kelas,
                'Disita' AS event_type,
                CONCAT('Laptop disita. Alasan: ', s.alasan) AS details,
                s.tanggal_sita AS event_date
            FROM sita_laptop s
            JOIN laptops l ON s.laptop_id = l.id
            WHERE s.tanggal_sita BETWEEN ? AND ?
        )
        UNION ALL
        (
            SELECT 
                l.id as laptop_id,
                l.nama_pemilik, 
                l.kelas,
                'Dikembalikan' AS event_type,
                'Laptop telah dikembalikan dari penyitaan' AS details,
                s.tanggal_pengembalian AS event_date
            FROM sita_laptop s
            JOIN laptops l ON s.laptop_id = l.id
            WHERE s.tanggal_pengembalian IS NOT NULL AND s.tanggal_pengembalian BETWEEN ? AND ?
        )
        ORDER BY event_date DESC;
    `;

    const params = [startDate, fullEndDate, startDate, fullEndDate, startDate, fullEndDate, startDate, fullEndDate];
    const historyData = await query({ query: historyQuery, values: params });

    return NextResponse.json(historyData);
  } catch (error) {
    console.error('Failed to fetch historical laptop data:', error);
    return NextResponse.json({ error: 'Failed to fetch historical data', details: error.message }, { status: 500 });
  }
}
