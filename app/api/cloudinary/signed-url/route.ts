import { NextRequest, NextResponse } from 'next/server';
import { generateSignedUrl, isSignedUrlValid } from '@/lib/cloudinary';
import { getOrderByPaymentIntentId } from '@/lib/airtable';
import { isServiceConfigured } from '@/lib/env-check';

/**
 * POST /api/cloudinary/signed-url
 * Generate a signed URL for authenticated access to Cloudinary assets
 * 
 * Request body:
 * {
 *   publicId: string,
 *   paymentIntentId: string,
 *   expirationHours?: number (default: 24)
 * }
 */
export async function POST(request: NextRequest) {
  try {
    // Check if services are configured
    if (!isServiceConfigured('cloudinary') || !isServiceConfigured('airtable')) {
      return NextResponse.json(
        { error: 'Required services are not configured' },
        { status: 503 }
      );
    }

    const { publicId, paymentIntentId, expirationHours = 24 } = await request.json();

    // Validate input
    if (!publicId || !paymentIntentId) {
      return NextResponse.json(
        { error: 'Missing required fields: publicId, paymentIntentId' },
        { status: 400 }
      );
    }

    // Verify payment in Airtable
    const order = await getOrderByPaymentIntentId(paymentIntentId);
    
    if (!order) {
      return NextResponse.json(
        { error: 'Payment not found or invalid' },
        { status: 404 }
      );
    }

    // Check if order is completed
    if (order.status !== 'completed') {
      return NextResponse.json(
        { error: 'Order not completed' },
        { status: 403 }
      );
    }

    // Check if access is still valid
    if (!isSignedUrlValid(order.expiresAt)) {
      return NextResponse.json(
        { error: 'Access has expired' },
        { status: 403 }
      );
    }

    // Generate signed URL
    const signedUrl = generateSignedUrl(publicId, expirationHours);

    return NextResponse.json({
      success: true,
      url: signedUrl,
      expiresAt: order.expiresAt,
    });
  } catch (error) {
    console.error('Error generating signed URL:', error);
    return NextResponse.json(
      { error: 'Failed to generate signed URL' },
      { status: 500 }
    );
  }
}
