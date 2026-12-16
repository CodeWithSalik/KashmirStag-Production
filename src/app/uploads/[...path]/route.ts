import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import UploadedImage from '@/models/UploadedImage';

function extractImageBytes(raw: unknown): Uint8Array | null {
  if (!raw) return null;

  if (Buffer.isBuffer(raw) || raw instanceof Uint8Array) {
    return raw.byteLength > 0 ? new Uint8Array(raw) : null;
  }

  // Mongoose .lean() returns MongoDB BSON Binary objects for Buffer fields
  if (typeof raw === 'object') {
    const maybeBinary = raw as {
      buffer?: Uint8Array | ArrayBuffer;
      position?: number;
      type?: string;
      data?: number[];
    };

    if (maybeBinary.buffer instanceof Uint8Array) {
      const length =
        typeof maybeBinary.position === 'number' && maybeBinary.position >= 0
          ? Math.min(maybeBinary.position, maybeBinary.buffer.byteLength)
          : maybeBinary.buffer.byteLength;
      return length > 0 ? new Uint8Array(maybeBinary.buffer.subarray(0, length)) : null;
    }

    if (maybeBinary.buffer instanceof ArrayBuffer) {
      const view = new Uint8Array(maybeBinary.buffer);
      const length =
        typeof maybeBinary.position === 'number' && maybeBinary.position >= 0
          ? Math.min(maybeBinary.position, view.byteLength)
          : view.byteLength;
      return length > 0 ? view.slice(0, length) : null;
    }

    if (maybeBinary.type === 'Buffer' && Array.isArray(maybeBinary.data) && maybeBinary.data.length > 0) {
      return new Uint8Array(maybeBinary.data);
    }
  }

  return null;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: pathSegments } = await params;
    if (!pathSegments || pathSegments.length === 0) {
      return new NextResponse('Not Found', { status: 404 });
    }

    const safeRelativePath = pathSegments
      .map((seg) => seg.replace(/[^a-zA-Z0-9_.-]/g, ''))
      .filter(Boolean)
      .join('/');

    const pathname = `/uploads/${safeRelativePath}`;

    // Query MongoDB Atlas (single source of truth for uploaded images)
    await connectDB();
    const imageDoc = await UploadedImage.findOne({ pathname })
      .select('data contentType updatedAt')
      .lean();

    const imageBytes = extractImageBytes(imageDoc?.data);
    if (!imageDoc || !imageBytes) {
      return new NextResponse('Image Not Found', { status: 404 });
    }

    const updatedMs = imageDoc.updatedAt ? new Date(imageDoc.updatedAt).getTime() : 0;
    const etag = `"${safeRelativePath}-${imageBytes.byteLength}-${updatedMs}"`;
    const ifNoneMatch = request.headers.get('if-none-match');
    if (ifNoneMatch === etag) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: etag,
          'Cache-Control': 'public, max-age=31536000, stale-while-revalidate=86400, immutable',
        },
      });
    }

    return new Response(new Uint8Array(imageBytes), {
      headers: {
        'Content-Type': imageDoc.contentType || 'image/jpeg',
        'Content-Length': String(imageBytes.byteLength),
        ETag: etag,
        'Cache-Control': 'public, max-age=31536000, stale-while-revalidate=86400, immutable',
      },
    });
  } catch (error) {
    console.error('[Upload Serve Error]', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
