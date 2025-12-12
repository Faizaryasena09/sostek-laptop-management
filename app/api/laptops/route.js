// app/api/laptops/route.js
import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

async function ensureTableExists() {
    // This function now also handles altering the table if the 'kelas' column doesn't exist.
    // This is for development convenience and should be handled by a proper migration system in production.
    await query({
        query: `
        CREATE TABLE IF NOT EXISTS laptops (
            id INT AUTO_INCREMENT PRIMARY KEY,
            nama_pemilik VARCHAR(255) NOT NULL,
            no_loker VARCHAR(255) NOT NULL,
            kelas VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `,
        values: [],
    });

    // Check if 'kelas' column exists and add it if it doesn't
    try {
        await query({ query: "SELECT kelas FROM laptops LIMIT 1", values: [] });
    } catch (error) {
        if (error.code === 'ER_BAD_FIELD_ERROR') {
            await query({
                query: "ALTER TABLE laptops ADD COLUMN kelas VARCHAR(255)",
                values: [],
            });
        } else {
            throw error;
        }
    }
}

export async function GET() {
    try {
        await ensureTableExists();
        const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

        const laptops = await query({
            query: `
                SELECT 
                    l.id,
                    l.nama_pemilik,
                    l.no_loker,
                    l.kelas,
                    COALESCE(al.status, 'Belum Mengumpulkan') as status,
                    s.id IS NOT NULL AS is_confiscated,
                    s.alasan AS confiscation_reason,
                    s.tanggal_sita AS confiscation_date
                FROM laptops l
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
        await ensureTableExists();
        const { nama_pemilik, no_loker, kelas } = await request.json();

        if (!nama_pemilik || !no_loker) {
            return NextResponse.json({ message: 'Nama Pemilik and No Loker are required' }, { status: 400 });
        }

        const result = await query({
            query: "INSERT INTO laptops (nama_pemilik, no_loker, kelas) VALUES (?, ?, ?)",
            values: [nama_pemilik, no_loker, kelas || null],
        });

        const newLaptop = {
            id: result.insertId,
            nama_pemilik,
            no_loker,
            kelas,
        };

        return NextResponse.json({ message: 'Laptop added successfully', laptop: newLaptop }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ message: 'Error adding laptop', error: error.message }, { status: 500 });
    }
}