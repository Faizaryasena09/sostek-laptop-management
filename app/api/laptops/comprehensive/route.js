import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const comprehensiveQuery = `
        SELECT
            l.id,
            l.nama_pemilik,
            l.no_loker,
            l.kelas,
            -- Check-in Status for today
            COALESCE(ab.status, 'Belum Mengumpulkan') AS status_absen,
            -- Permit Status for today
            CASE WHEN p.id IS NOT NULL THEN 'Izin' ELSE 'Tidak Ada Izin' END AS status_izin,
            p.alasan AS alasan_izin,
            p.tanggal_selesai AS izin_berakhir,
            -- Confiscation Status
            CASE WHEN s.id IS NOT NULL THEN 'Disita' ELSE 'Aman' END AS status_sita,
            s.alasan AS alasan_sita,
            s.tanggal_sita
        FROM
            laptops l
        LEFT JOIN
            absensi_laptop ab ON l.id = ab.laptop_id AND ab.absen_date = CURDATE()
        LEFT JOIN
            perizinan p ON l.id = p.laptop_id AND NOW() BETWEEN p.tanggal_mulai AND p.tanggal_selesai
        LEFT JOIN
            sita_laptop s ON l.id = s.laptop_id AND s.tanggal_pengembalian IS NULL
        ORDER BY
            l.kelas, l.nama_pemilik;
    `;
    const laptopsData = await query({ query: comprehensiveQuery });

    return NextResponse.json(laptopsData);
  } catch (error) {
    console.error('Failed to fetch comprehensive laptop data:', error);
    return NextResponse.json({ error: 'Failed to fetch data', details: error.message }, { status: 500 });
  }
}
