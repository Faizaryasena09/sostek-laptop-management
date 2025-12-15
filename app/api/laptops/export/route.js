import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import * as XLSX from 'xlsx';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    let status = searchParams.get('status');

    if (!startDate || !endDate) {
      return NextResponse.json({ error: 'Start date and end date are required' }, { status: 400 });
    }

    let whereClause = 'WHERE la.absen_date BETWEEN ? AND ?';
    let queryParams = [startDate, endDate];

    if (status && status !== 'Semua') {
      if (status === 'Aman') {
        whereClause += ` AND la.status = 'Mengumpulkan'`;
      } else if (status === 'Tidak Mengumpulkan') {
        whereClause += ` AND la.status = 'Belum Mengumpulkan'`;
      } else if (status === 'Disita') {
        whereClause += ` AND sl.id IS NOT NULL`;
      }
    }
    
    const laptopsQuery = `
      SELECT 
        l.nama_pemilik,
        l.kelas,
        la.absen_date,
        la.status,
        sl.alasan as alasan_sita
      FROM laptops l
      LEFT JOIN absensi_laptop la ON l.id = la.laptop_id
      LEFT JOIN sita_laptop sl ON l.id = sl.laptop_id AND la.absen_date = DATE(sl.tanggal_sita)
      ${whereClause}
      ORDER BY la.absen_date, l.kelas, l.nama_pemilik;
    `;

    const dataToExport = await query({ query: laptopsQuery, values: queryParams });

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan');
    
    const buf = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Disposition': `attachment; filename="laporan.xlsx"`,
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }
    });

  } catch (error) {
    console.error('Failed to export data:', error);
    return NextResponse.json({ error: 'Failed to export data', details: error.message }, { status: 500 });
  }
}
