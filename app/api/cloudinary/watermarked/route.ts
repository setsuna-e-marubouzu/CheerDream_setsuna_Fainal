import { NextRequest, NextResponse } from 'next/server';
import { getWatermarkedImageUrl } from '@/lib/cloudinary';

/**
 * GET /api/cloudinary/watermarked?publicId=...
 * Get a watermarked image URL for non-purchased users
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const publicId = searchParams.get('publicId');

    if (!publicId) {
      return NextResponse.json(
        { error: 'Missing required parameter: publicId' },
        { status: 400 }
      );
    }

    const watermarkedUrl = getWatermarkedImageUrl(publicId);

    return NextResponse.json({
      success: true,
      url: watermarkedUrl,
    });
  } catch (error) {
    console.error('Error generating watermarked URL:', error);
    return NextResponse.json(
      { error: 'Failed to generate watermarked URL' },
      { status: 500 }
    );
  }
}
