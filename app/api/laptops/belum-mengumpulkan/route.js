// app/api/laptops/belum-mengumpulkan/route.js
import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

        const laptops = await query({
            query: `
                SELECT 
                    l.id,
                    l.nama_pemilik,
                    l.no_loker,
                    l.kelas,
                    s.id IS NOT NULL AS is_confiscated
                FROM laptops l
                LEFT JOIN absensi_laptop al ON l.id = al.laptop_id AND al.absen_date = ?
                LEFT JOIN sita_laptop s ON l.id = s.laptop_id AND s.tanggal_pengembalian IS NULL
                WHERE al.status IS NULL OR al.status = 'Belum Mengumpulkan'
                ORDER BY l.nama_pemilik ASC
            `,
            values: [today],
        });
        return NextResponse.json(laptops);
    } catch (error) {
        return NextResponse.json({ message: 'Error fetching laptops', error: error.message }, { status: 500 });
    }
}
