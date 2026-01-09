/**
 * Cloudinary Server-Side Utilities
 * This file MUST ONLY be imported on the server side
 * Never import this in Client Components
 */

import { isServiceConfigured } from './env-check';

// Server-side only imports - these will cause 'fs' errors if imported in browser
let cloudinary: any = null;

if (typeof window === 'undefined' && isServiceConfigured('cloudinary')) {
  try {
    const { v2 } = require('cloudinary');
    cloudinary = v2;
    
    cloudinary.config({
      cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  } catch (error) {
    console.error('Failed to initialize Cloudinary:', error);
  }
}

/**
 * Generate a watermarked image URL for non-purchased users
 * Uses Cloudinary Transformation API to add dynamic watermark
 * Safe to call from both server and client - returns URL only
 */
export function getWatermarkedImageUrl(publicId: string): string {
  if (!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME) {
    console.warn('Cloudinary cloud name is not configured');
    return '';
  }

  const baseUrl = `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`;
  
  // Transformation: add watermark overlay
  const transformations = [
    'w_800',
    'h_600',
    'c_fill',
    'q_auto',
    'l_text:Arial_40_bold:PREVIEW,g_center,o_40', // Semi-transparent text watermark
  ].join('/');

  return `${baseUrl}/${transformations}/${publicId}`;
}

/**
 * Generate a signed URL for purchased users with expiration
 * Valid for a specified duration (default: 24 hours)
 * SERVER-SIDE ONLY - do not call from client
 */
export function generateSignedUrl(
  publicId: string,
  expirationHours: number = 24
): string {
  if (typeof window !== 'undefined') {
    throw new Error('generateSignedUrl must only be called on the server');
  }

  if (!isServiceConfigured('cloudinary') || !cloudinary) {
    throw new Error('Cloudinary is not configured');
  }

  const timestamp = Math.floor(Date.now() / 1000) + expirationHours * 3600;
  
  const signature = cloudinary.utils.api_sign_request(
    {
      public_id: publicId,
      type: 'authenticated',
      expires_at: timestamp,
    },
    process.env.CLOUDINARY_API_SECRET!
  );

  const baseUrl = `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`;
  const transformations = ['w_1200', 'h_900', 'c_fill', 'q_auto'].join('/');
  
  return `${baseUrl}/s_${signature}/${transformations}/${publicId}`;
}

/**
 * Verify if a signed URL is still valid
 * Safe to call from both server and client
 */
export function isSignedUrlValid(expiresAt: number): boolean {
  const now = Math.floor(Date.now() / 1000);
  return now < expiresAt;
}

/**
 * Get Cloudinary configuration status
 * Safe to call from both server and client
 */
export function isCloudinaryConfigured(): boolean {
  return !!process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
}
