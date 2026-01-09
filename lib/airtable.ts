/**
 * Airtable Server-Side Utilities
 * This file MUST ONLY be imported on the server side
 * Never import this in Client Components
 */

import { isServiceConfigured } from './env-check';

// Server-side only imports
let base: any = null;

if (typeof window === 'undefined' && isServiceConfigured('airtable')) {
  try {
    const Airtable = require('airtable');
    base = new Airtable({
      apiKey: process.env.AIRTABLE_API_TOKEN,
    }).base(process.env.AIRTABLE_BASE_ID!);
  } catch (error) {
    console.error('Failed to initialize Airtable:', error);
  }
}

export const airtableBase = base;

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  cloudinaryPublicId: string;
  imageUrl?: string;
  createdAt?: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerEmail: string;
  productId: string;
  productName: string;
  amount: number;
  stripePaymentIntentId: string;
  status: 'pending' | 'completed' | 'failed';
  expiresAt: number;
  createdAt: string;
}

/**
 * Fetch all products from Airtable
 * SERVER-SIDE ONLY
 */
export async function getProducts(): Promise<Product[]> {
  if (typeof window !== 'undefined') {
    throw new Error('getProducts must only be called on the server');
  }

  if (!isServiceConfigured('airtable') || !base) {
    console.warn('Airtable is not configured. Returning empty product list.');
    return [];
  }

  try {
    const records = await base('Products').select().all();
    
    return records.map((record: any) => ({
      id: record.id,
      name: record.fields.name as string,
      description: record.fields.description as string,
      price: record.fields.price as number,
      cloudinaryPublicId: record.fields.cloudinaryPublicId as string,
      imageUrl: record.fields.imageUrl as string | undefined,
      createdAt: record.fields.createdAt as string | undefined,
    }));
  } catch (error) {
    console.error('Error fetching products from Airtable:', error);
    return [];
  }
}

/**
 * Fetch a single product by ID
 * SERVER-SIDE ONLY
 */
export async function getProductById(productId: string): Promise<Product | null> {
  if (typeof window !== 'undefined') {
    throw new Error('getProductById must only be called on the server');
  }

  if (!isServiceConfigured('airtable') || !base) {
    console.warn('Airtable is not configured.');
    return null;
  }

  try {
    const record = await base('Products').find(productId);
    
    return {
      id: record.id,
      name: record.fields.name as string,
      description: record.fields.description as string,
      price: record.fields.price as number,
      cloudinaryPublicId: record.fields.cloudinaryPublicId as string,
      imageUrl: record.fields.imageUrl as string | undefined,
      createdAt: record.fields.createdAt as string | undefined,
    };
  } catch (error) {
    console.error('Error fetching product from Airtable:', error);
    return null;
  }
}

/**
 * Create an order record in Airtable
 * SERVER-SIDE ONLY
 */
export async function createOrder(order: Omit<Order, 'id'>): Promise<Order> {
  if (typeof window !== 'undefined') {
    throw new Error('createOrder must only be called on the server');
  }

  if (!isServiceConfigured('airtable') || !base) {
    throw new Error('Airtable is not configured');
  }

  try {
    const record = await base('Orders').create({
      customerId: order.customerId,
      customerEmail: order.customerEmail,
      productId: order.productId,
      productName: order.productName,
      amount: order.amount,
      stripePaymentIntentId: order.stripePaymentIntentId,
      status: order.status,
      expiresAt: order.expiresAt,
      createdAt: order.createdAt,
    });

    return {
      id: record.id,
      ...order,
    };
  } catch (error) {
    console.error('Error creating order in Airtable:', error);
    throw error;
  }
}

/**
 * Update order status
 * SERVER-SIDE ONLY
 */
export async function updateOrderStatus(
  orderId: string,
  status: 'pending' | 'completed' | 'failed'
): Promise<void> {
  if (typeof window !== 'undefined') {
    throw new Error('updateOrderStatus must only be called on the server');
  }

  if (!isServiceConfigured('airtable') || !base) {
    throw new Error('Airtable is not configured');
  }

  try {
    await base('Orders').update(orderId, {
      status,
    });
  } catch (error) {
    console.error('Error updating order status in Airtable:', error);
    throw error;
  }
}

/**
 * Fetch order by Stripe Payment Intent ID
 * SERVER-SIDE ONLY
 */
export async function getOrderByPaymentIntentId(
  paymentIntentId: string
): Promise<Order | null> {
  if (typeof window !== 'undefined') {
    throw new Error('getOrderByPaymentIntentId must only be called on the server');
  }

  if (!isServiceConfigured('airtable') || !base) {
    console.warn('Airtable is not configured.');
    return null;
  }

  try {
    const records = await base('Orders')
      .select({
        filterByFormula: `{stripePaymentIntentId} = "${paymentIntentId}"`,
      })
      .all();

    if (records.length === 0) {
      return null;
    }

    const record = records[0];
    return {
      id: record.id,
      customerId: record.fields.customerId as string,
      customerEmail: record.fields.customerEmail as string,
      productId: record.fields.productId as string,
      productName: record.fields.productName as string,
      amount: record.fields.amount as number,
      stripePaymentIntentId: record.fields.stripePaymentIntentId as string,
      status: record.fields.status as 'pending' | 'completed' | 'failed',
      expiresAt: record.fields.expiresAt as number,
      createdAt: record.fields.createdAt as string,
    };
  } catch (error) {
    console.error('Error fetching order from Airtable:', error);
    return null;
  }
}
