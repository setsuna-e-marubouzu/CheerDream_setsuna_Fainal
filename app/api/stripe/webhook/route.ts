import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhookSignature, getCheckoutSession } from '@/lib/stripe';
import { getOrderByPaymentIntentId, updateOrderStatus } from '@/lib/airtable';
import { isServiceConfigured } from '@/lib/env-check';
import Stripe from 'stripe';

/**
 * POST /api/stripe/webhook
 * Handle Stripe webhook events for payment status updates
 */
export async function POST(request: NextRequest) {
  try {
    // Check if services are configured
    if (!isServiceConfigured('stripe') || !isServiceConfigured('airtable')) {
      console.warn('Stripe or Airtable not configured for webhook');
      return NextResponse.json(
        { received: true },
        { status: 200 }
      );
    }

    const signature = request.headers.get('stripe-signature');
    const body = await request.text();

    if (!signature) {
      return NextResponse.json(
        { error: 'Missing stripe-signature header' },
        { status: 400 }
      );
    }

    // Verify webhook signature
    const event = verifyWebhookSignature(body, signature);

    if (!event) {
      return NextResponse.json(
        { error: 'Invalid webhook signature' },
        { status: 403 }
      );
    }

    // Handle checkout.session.completed event
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;

      // Retrieve full session details
      const fullSession = await getCheckoutSession(session.id);
      const paymentIntent = fullSession.payment_intent as Stripe.PaymentIntent;

      // Update order status in Airtable
      const order = await getOrderByPaymentIntentId(paymentIntent.id);

      if (order) {
        await updateOrderStatus(order.id, 'completed');
      }

      return NextResponse.json({ received: true });
    }

    // Handle payment_intent.payment_failed event
    if (event.type === 'payment_intent.payment_failed') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;

      // Update order status in Airtable
      const order = await getOrderByPaymentIntentId(paymentIntent.id);

      if (order) {
        await updateOrderStatus(order.id, 'failed');
      }

      return NextResponse.json({ received: true });
    }

    // Return success for other events
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
