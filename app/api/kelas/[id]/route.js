// app/api/kelas/[id]/route.js
import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function DELETE(request, { params }) {
    try {
        const { id } = params;

        // Optional: Check if any laptops are associated with this class before deleting
        // For simplicity, we'll just delete it.

        const result = await query({
            query: "DELETE FROM kelas WHERE id = ?",
            values: [id],
        });

        if (result.affectedRows === 0) {
            return NextResponse.json({ message: 'Class not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Class deleted successfully' });
    } catch (error) {
        return NextResponse.json({ message: 'Error deleting class', error: error.message }, { status: 500 });
    }
}
