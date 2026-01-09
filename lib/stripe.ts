/**
 * Stripe Server-Side Utilities
 * This file MUST ONLY be imported on the server side
 * Never import this in Client Components
 */

import { isServiceConfigured } from './env-check';
import Stripe from 'stripe';

// Server-side only imports
let stripe: Stripe | null = null;

if (typeof window === 'undefined' && isServiceConfigured('stripe')) {
  try {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  } catch (error) {
    console.error('Failed to initialize Stripe:', error);
  }
}

/**
 * Get Stripe client instance
 * SERVER-SIDE ONLY
 */
export function getStripeClient(): Stripe {
  if (typeof window !== 'undefined') {
    throw new Error('getStripeClient must only be called on the server');
  }

  if (!stripe) {
    throw new Error('Stripe is not configured');
  }
  return stripe;
}

/**
 * Create a Stripe Checkout Session
 * SERVER-SIDE ONLY
 */
export async function createCheckoutSession(
  productId: string,
  productName: string,
  amount: number,
  customerEmail: string
): Promise<string> {
  if (typeof window !== 'undefined') {
    throw new Error('createCheckoutSession must only be called on the server');
  }

  if (!isServiceConfigured('stripe')) {
    throw new Error('Stripe is not configured');
  }

  try {
    const session = await getStripeClient().checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: productName,
              description: `Digital content: ${productName}`,
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      customer_email: customerEmail,
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/cancel`,
      metadata: {
        productId,
      },
    });

    return session.id;
  } catch (error) {
    console.error('Error creating checkout session:', error);
    throw error;
  }
}

/**
 * Retrieve a checkout session
 * SERVER-SIDE ONLY
 */
export async function getCheckoutSession(sessionId: string) {
  if (typeof window !== 'undefined') {
    throw new Error('getCheckoutSession must only be called on the server');
  }

  if (!isServiceConfigured('stripe')) {
    throw new Error('Stripe is not configured');
  }

  try {
    return await getStripeClient().checkout.sessions.retrieve(sessionId, {
      expand: ['payment_intent'],
    });
  } catch (error) {
    console.error('Error retrieving checkout session:', error);
    throw error;
  }
}

/**
 * Verify webhook signature
 * SERVER-SIDE ONLY
 */
export function verifyWebhookSignature(
  body: string,
  signature: string
): Stripe.Event | null {
  if (typeof window !== 'undefined') {
    throw new Error('verifyWebhookSignature must only be called on the server');
  }

  if (!isServiceConfigured('stripe')) {
    console.warn('Stripe is not configured');
    return null;
  }

  try {
    return getStripeClient().webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    return null;
  }
}

/**
 * Check if Stripe is configured
 * Safe to call from both server and client
 */
export function isStripeConfigured(): boolean {
  return !!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
}
