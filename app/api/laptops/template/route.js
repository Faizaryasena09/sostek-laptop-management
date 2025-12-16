import { NextResponse } from 'next/server';
import * as xlsx from 'xlsx';

export async function GET() {
  try {
    // Create a new workbook
    const wb = xlsx.utils.book_new();

    // Define the headers
    const headers = [
      "Nama Pemilik",
      "No Loker",
      "Kelas"
    ];

    // Create a worksheet
    const ws = xlsx.utils.json_to_sheet([{}], { header: headers });

    // Add the worksheet to the workbook
    xlsx.utils.book_append_sheet(wb, ws, "Template");

    // Generate a buffer
    const buf = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

    // Return the buffer as a response
    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Disposition': `attachment; filename="template-laptops.xlsx"`,
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'Failed to generate template' }, { status: 500 });
  }
}