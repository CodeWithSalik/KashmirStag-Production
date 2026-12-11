import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { handleApiError } from '@/lib/errors';
import { requireAdmin } from '@/lib/auth';
import { generateOrderInvoicePdf } from '@/services/invoice.service';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await connectDB();
    requireAdmin(request);

    const { pdfBytes, invoiceNumber, orderId } = await generateOrderInvoicePdf(id);
    const safeFilename = `${invoiceNumber.replace(/[^a-zA-Z0-9_-]/g, '-')}-${orderId}.pdf`;
    const isInline = request.nextUrl.searchParams.get('inline') === '1';

    return new Response(new Uint8Array(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${isInline ? 'inline' : 'attachment'}; filename="${safeFilename}"`,
        'Content-Length': String(pdfBytes.byteLength),
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
