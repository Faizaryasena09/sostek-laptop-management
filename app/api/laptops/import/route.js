// app/api/laptops/import/route.js
import { query } from '@/lib/db';
import { NextResponse } from 'next/server';
import * as xlsx from 'xlsx';

export async function POST(request) {
    try {
        const formData = await request.formData();
        const file = formData.get('file');

        if (!file) {
            return NextResponse.json({ message: 'No file uploaded' }, { status: 400 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const workbook = xlsx.read(buffer, { type: 'buffer' });

        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = xlsx.utils.sheet_to_json(worksheet);

        if (data.length === 0) {
            return NextResponse.json({ message: 'Excel file is empty or has an invalid format' }, { status: 400 });
        }

        // Fetch all classes to map names to IDs
        const kelasData = await query({ query: "SELECT id, nama_kelas FROM kelas" });
        const kelasMap = new Map(kelasData.map(k => [k.nama_kelas.toLowerCase(), k.id]));

        const laptopsToInsert = data.map(row => {
            const namaPemilik = row['Nama Pemilik'] || row['nama_pemilik'];
            const noLoker = row['No Loker'] || row['no_loker'];
            const kelasName = row['Kelas'] || row['kelas'];
            
            if (!namaPemilik || !noLoker) {
                return null;
            }

            const kelas_id = kelasName ? kelasMap.get(kelasName.toLowerCase()) : null;
            
            return [namaPemilik, noLoker, kelas_id || null];
        }).filter(Boolean);

        if (laptopsToInsert.length === 0) {
            return NextResponse.json({ message: 'No valid data to import. Check column names ("Nama Pemilik", "No Loker").' }, { status: 400 });
        }

        for (const laptop of laptopsToInsert) {
            await query({
                query: "INSERT INTO laptops (nama_pemilik, no_loker, kelas_id) VALUES (?, ?, ?)",
                values: laptop,
            });
        }

        return NextResponse.json({ message: `${laptopsToInsert.length} laptops imported successfully` });

    } catch (error) {
        console.error("Import error:", error);
        return NextResponse.json({ message: 'Error importing data', error: error.message }, { status: 500 });
    }
}
