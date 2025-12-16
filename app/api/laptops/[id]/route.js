// app/api/laptops/[id]/route.js
import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function PUT(request, context) {
    try {
        const { id } = context.params;
        const { nama_pemilik, no_loker, kelas_id } = await request.json();

        if (!nama_pemilik || !no_loker) {
            return NextResponse.json({ message: 'Nama Pemilik and No Loker are required' }, { status: 400 });
        }

        const result = await query({
            query: "UPDATE laptops SET nama_pemilik = ?, no_loker = ?, kelas_id = ? WHERE id = ?",
            values: [nama_pemilik, no_loker, kelas_id || null, id],
        });

        if (result.affectedRows === 0) {
            return NextResponse.json({ message: 'Laptop not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Laptop updated successfully' });
    } catch (error) {
        return NextResponse.json({ message: 'Error updating laptop', error: error.message }, { status: 500 });
    }
}

export async function DELETE(request, context) {
    try {
        const { id } = context.params;

        const result = await query({
            query: "DELETE FROM laptops WHERE id = ?",
            values: [id],
        });

        if (result.affectedRows === 0) {
            return NextResponse.json({ message: 'Laptop not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Laptop deleted successfully' });
    } catch (error) {
        return NextResponse.json({ message: 'Error deleting laptop', error: error.message }, { status: 500 });
    }
}