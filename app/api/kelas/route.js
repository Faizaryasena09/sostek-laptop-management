// app/api/kelas/route.js
import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

async function ensureTableExists() {
    await query({
        query: `
        CREATE TABLE IF NOT EXISTS kelas (
            id INT AUTO_INCREMENT PRIMARY KEY,
            nama_kelas VARCHAR(255) NOT NULL UNIQUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `,
        values: [],
    });
}

export async function GET() {
    try {
        await ensureTableExists();
        const kelas = await query({
            query: "SELECT * FROM kelas ORDER BY nama_kelas ASC",
            values: [],
        });
        return NextResponse.json(kelas);
    } catch (error) {
        return NextResponse.json({ message: 'Error fetching classes', error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        await ensureTableExists();
        const { nama_kelas } = await request.json();

        if (!nama_kelas) {
            return NextResponse.json({ message: 'Nama Kelas is required' }, { status: 400 });
        }

        const result = await query({
            query: "INSERT INTO kelas (nama_kelas) VALUES (?)",
            values: [nama_kelas],
        });

        const newKelas = {
            id: result.insertId,
            nama_kelas,
        };

        return NextResponse.json({ message: 'Class added successfully', kelas: newKelas }, { status: 201 });
    } catch (error) {
        // Handle unique constraint violation
        if (error.code === 'ER_DUP_ENTRY') {
            return NextResponse.json({ message: `Class '${nama_kelas}' already exists.` }, { status: 409 });
        }
        return NextResponse.json({ message: 'Error adding class', error: error.message }, { status: 500 });
    }
}
