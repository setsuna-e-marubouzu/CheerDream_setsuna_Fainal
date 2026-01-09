'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';

/**
 * Success Page Content Component
 * This component uses useSearchParams and must be wrapped in Suspense
 */
function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setError('Invalid session');
      setLoading(false);
      return;
    }

    const verifyPayment = async () => {
      try {
        // TODO: Implement full Stripe session verification
        // Steps:
        // 1. Call /api/stripe/session/{sessionId}
        // 2. Get the payment intent ID
        // 3. Call /api/cloudinary/signed-url with the payment intent ID
        // 4. Display the download link

        setError('Download link generation requires full Stripe integration');
        // Note: In production, implement full Stripe session verification
      } catch (err) {
        setError('Failed to generate download link');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying payment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-3xl font-bold text-gray-900">Payment Successful</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {error ? (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-yellow-900 mb-2">
              ⚠️ Setup Required
            </h2>
            <p className="text-yellow-800 mb-4">{error}</p>
            <p className="text-yellow-700 text-sm mb-6">
              To enable download links, complete the Stripe integration:
            </p>
            <ol className="list-decimal list-inside text-yellow-700 text-sm space-y-2 mb-6">
              <li>Implement Stripe session verification endpoint</li>
              <li>Extract payment intent ID from session</li>
              <li>Generate signed Cloudinary URL</li>
              <li>Return download link to user</li>
            </ol>
            <Link
              href="/"
              className="inline-block bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Back to Home
            </Link>
          </div>
        ) : (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <div className="flex items-center justify-center mb-4">
              <div className="text-4xl">✓</div>
            </div>
            <h2 className="text-2xl font-bold text-green-900 text-center mb-2">
              Thank You!
            </h2>
            <p className="text-green-800 text-center mb-6">
              Your payment has been processed successfully.
            </p>

            <div className="bg-white rounded-lg p-4 mb-6 border border-green-200">
              <h3 className="font-semibold text-gray-900 mb-2">Session ID</h3>
              <p className="text-gray-600 text-sm font-mono break-all">{sessionId}</p>
            </div>

            <div className="mt-6">
              <Link
                href="/"
                className="text-blue-600 hover:text-blue-700 font-semibold"
              >
                ← Back to Home
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

/**
 * Success Page with Suspense Boundary
 * Wraps the content component that uses useSearchParams
 */
export default function SuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
