// app/api/laptops/route.js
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
                    k.nama_kelas as kelas,
                    l.kelas_id,
                    COALESCE(al.status, 'Belum Mengumpulkan') as status,
                    s.id IS NOT NULL AS is_confiscated,
                    s.alasan AS confiscation_reason,
                    s.tanggal_sita AS confiscation_date
                FROM laptops l
                LEFT JOIN kelas k ON l.kelas_id = k.id
                LEFT JOIN sita_laptop s ON l.id = s.laptop_id AND s.tanggal_pengembalian IS NULL
                LEFT JOIN absensi_laptop al ON l.id = al.laptop_id AND al.absen_date = ?
                ORDER BY l.nama_pemilik ASC
            `,
            values: [today],
        });
        return NextResponse.json(laptops);
    } catch (error) {
        return NextResponse.json({ message: 'Error fetching laptops', error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const { nama_pemilik, no_loker, kelas_id } = await request.json();

        if (!nama_pemilik || !no_loker) {
            return NextResponse.json({ message: 'Nama Pemilik and No Loker are required' }, { status: 400 });
        }

        const result = await query({
            query: "INSERT INTO laptops (nama_pemilik, no_loker, kelas_id) VALUES (?, ?, ?)",
            values: [nama_pemilik, no_loker, kelas_id || null],
        });

        const newLaptop = {
            id: result.insertId,
            nama_pemilik,
            no_loker,
            kelas_id,
        };

        return NextResponse.json({ message: 'Laptop added successfully', laptop: newLaptop }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ message: 'Error adding laptop', error: error.message }, { status: 500 });
    }
}
