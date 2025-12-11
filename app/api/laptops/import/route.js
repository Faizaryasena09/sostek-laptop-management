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

        // Assuming Excel columns are "Nama Pemilik", "No Loker", and "Kelas"
        const laptopsToInsert = data.map(row => {
            const namaPemilik = row['Nama Pemilik'] || row['nama_pemilik'];
            const noLoker = row['No Loker'] || row['no_loker'];
            const kelas = row['Kelas'] || row['kelas'];

            if (!namaPemilik || !noLoker) {
                return null;
            }
            return [namaPemilik, noLoker, kelas || null];
        }).filter(Boolean);

        if (laptopsToInsert.length === 0) {
            return NextResponse.json({ message: 'No valid data to import. Check column names ("Nama Pemilik", "No Loker").' }, { status: 400 });
        }

        for (const laptop of laptopsToInsert) {
            await query({
                query: "INSERT INTO laptops (nama_pemilik, no_loker, kelas) VALUES (?, ?, ?)",
                values: laptop,
            });
        }

        return NextResponse.json({ message: `${laptopsToInsert.length} laptops imported successfully` });

    } catch (error) {
        console.error("Import error:", error);
        return NextResponse.json({ message: 'Error importing data', error: error.message }, { status: 500 });
    }
}