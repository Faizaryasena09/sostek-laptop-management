import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const defaultEndDate = new Date();
    const defaultStartDate = new Date();
    defaultStartDate.setDate(defaultEndDate.getDate() - 6);

    const startDateStr = searchParams.get('startDate') || defaultStartDate.toISOString().split('T')[0];
    const endDateStr = searchParams.get('endDate') || defaultEndDate.toISOString().split('T')[0];
    
    const fullEndDateStr = `${endDateStr} 23:59:59`;

    // 1. Fetch all laptops
    const laptops = await query({ query: `SELECT id, nama_pemilik, kelas FROM laptops ORDER BY kelas, nama_pemilik` });
    if (!laptops.length) {
        return NextResponse.json([]);
    }

    // 2. Fetch all relevant events in the date range
    const eventsQuery = `
        SELECT laptop_id, 'absensi' as type, status, DATE_FORMAT(absen_date, '%Y-%m-%d') as date FROM absensi_laptop WHERE absen_date BETWEEN ? AND ?
        UNION ALL
        SELECT laptop_id, 'izin' as type, 'Izin' as status, DATE_FORMAT(p.created_at, '%Y-%m-%d') as date FROM perizinan p WHERE p.created_at BETWEEN ? AND ?
        UNION ALL
        SELECT laptop_id, 'sita' as type, 'Disita' as status, DATE_FORMAT(s.tanggal_sita, '%Y-%m-%d') as date FROM sita_laptop s WHERE s.tanggal_sita BETWEEN ? AND ? AND s.tanggal_pengembalian IS NULL
    `;
    const events = await query({ query: eventsQuery, values: [startDateStr, endDateStr, startDateStr, fullEndDateStr, startDateStr, fullEndDateStr] });

    // 3. Process data in JavaScript
    const eventsByLaptop = {};
    for (const event of events) {
        if (!eventsByLaptop[event.laptop_id]) {
            eventsByLaptop[event.laptop_id] = {};
        }
        const eventDate = event.date; // Directly use the formatted date
        
        // Prioritize Sita > Izin > Absensi
        if (!eventsByLaptop[event.laptop_id][eventDate] || event.type === 'sita') {
             eventsByLaptop[event.laptop_id][eventDate] = event.status;
        } else if (event.type === 'izin' && eventsByLaptop[event.laptop_id][eventDate] !== 'Disita') {
            eventsByLaptop[event.laptop_id][eventDate] = 'Izin';
        } else if (event.type === 'absensi' && !['Disita', 'Izin'].includes(eventsByLaptop[event.laptop_id][eventDate])) {
            eventsByLaptop[event.laptop_id][eventDate] = event.status;
        }
    }

    // 4. Construct the final data structure
    const gridData = laptops.map(laptop => {
        const statuses = [];
        const currentDate = new Date(startDateStr);
        const endDate = new Date(endDateStr);

        while (currentDate <= endDate) {
            const dateStr = currentDate.toISOString().split('T')[0];
            const dailyEvents = eventsByLaptop[laptop.id] || {};
            const status = dailyEvents[dateStr] || 'Belum Mengumpulkan'; // Default status
            
            statuses.push({
                date: dateStr,
                status: status
            });
            currentDate.setDate(currentDate.getDate() + 1);
        }
        return {
            ...laptop,
            statuses
        };
    });

    return NextResponse.json(gridData);
  } catch (error) {
    console.error('Failed to fetch status grid data:', error);
    return NextResponse.json({ error: 'Failed to fetch status grid data', details: error.message }, { status: 500 });
  }
}
