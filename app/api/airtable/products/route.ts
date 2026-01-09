import { NextRequest, NextResponse } from 'next/server';
import { getProducts, getProductById } from '@/lib/airtable';
import { isServiceConfigured } from '@/lib/env-check';

/**
 * GET /api/airtable/products
 * Fetch all products from Airtable
 * 
 * Optional query parameters:
 * - id: Fetch a specific product by ID
 */
export async function GET(request: NextRequest) {
  try {
    // Check if Airtable is configured
    if (!isServiceConfigured('airtable')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Airtable is not configured',
          data: [],
        },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('id');

    if (productId) {
      // Fetch specific product
      const product = await getProductById(productId);
      
      if (!product) {
        return NextResponse.json(
          { error: 'Product not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        data: product,
      });
    } else {
      // Fetch all products
      const products = await getProducts();
      
      return NextResponse.json({
        success: true,
        data: products,
      });
    }
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}
