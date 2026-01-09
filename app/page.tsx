import Link from 'next/link';
import { getProducts } from '@/lib/airtable';
import { getWatermarkedImageUrl } from '@/lib/cloudinary';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  cloudinaryPublicId: string;
}

export default async function Home() {
  let products: Product[] = [];
  let error: string | null = null;

  try {
    products = await getProducts();
  } catch (err) {
    error = 'Failed to load products';
    console.error(err);
  }



  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-3xl font-bold text-gray-900">Digital Content Engine</h1>
          <p className="text-gray-600 mt-1">Secure digital content sales platform</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {error && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8">
            <p className="text-yellow-800">Warning: {error}</p>
            <p className="text-yellow-700 text-sm mt-2">Please ensure all environment variables are configured.</p>
          </div>
        )}

        {products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No products available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                {/* Product Image Preview */}
                <div className="w-full h-48 bg-gray-200 relative overflow-hidden">
                  <img
                    src={getWatermarkedImageUrl(product.cloudinaryPublicId)}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-10 flex items-center justify-center">
                    <span className="text-white text-sm font-semibold bg-black bg-opacity-50 px-3 py-1 rounded">
                      Preview (Watermarked)
                    </span>
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {product.name}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4">
                    {product.description}
                  </p>

                  {/* Price and CTA */}
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-gray-900">
                      ¥{product.price.toLocaleString()}
                    </span>
                    <Link
                      href={`/checkout/${product.id}`}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                    >
                      Buy Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-gray-400">
            © 2025 Digital Content Engine. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
