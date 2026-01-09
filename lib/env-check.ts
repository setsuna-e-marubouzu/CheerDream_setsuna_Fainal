/**
 * Runtime environment variable validation
 * This file checks for required environment variables at runtime
 * and logs warnings if any are missing, but does not block execution
 */

const REQUIRED_ENV_VARS = {
  // Cloudinary
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: 'Cloudinary cloud name',
  CLOUDINARY_API_KEY: 'Cloudinary API key',
  CLOUDINARY_API_SECRET: 'Cloudinary API secret',
  
  // Airtable
  AIRTABLE_API_TOKEN: 'Airtable API token',
  AIRTABLE_BASE_ID: 'Airtable base ID',
  
  // Stripe
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: 'Stripe publishable key',
  STRIPE_SECRET_KEY: 'Stripe secret key',
  STRIPE_WEBHOOK_SECRET: 'Stripe webhook secret',
  
  // App
  NEXT_PUBLIC_APP_URL: 'Application URL',
};

/**
 * Check environment variables and log warnings for missing ones
 * This is called at runtime and does not block application startup
 */
export function checkEnvironmentVariables(): void {
  if (typeof window !== 'undefined') {
    // Skip in browser environment
    return;
  }

  const missingVars: string[] = [];

  for (const [envVar, description] of Object.entries(REQUIRED_ENV_VARS)) {
    if (!process.env[envVar]) {
      missingVars.push(`${envVar} (${description})`);
    }
  }

  if (missingVars.length > 0) {
    console.warn(
      '⚠️  Missing environment variables:\n' +
      missingVars.map(v => `  - ${v}`).join('\n') +
      '\n\nSome features may not work correctly. Please configure these variables in your .env.local or Vercel Environment Variables.'
    );
  }
}

/**
 * Get environment variable with fallback
 * Returns undefined if not set, allowing graceful degradation
 */
export function getEnvVar(key: string): string | undefined {
  return process.env[key];
}

/**
 * Check if a specific service is properly configured
 */
export function isServiceConfigured(service: 'cloudinary' | 'airtable' | 'stripe'): boolean {
  switch (service) {
    case 'cloudinary':
      return !!(
        process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
      );
    case 'airtable':
      return !!(
        process.env.AIRTABLE_API_TOKEN &&
        process.env.AIRTABLE_BASE_ID
      );
    case 'stripe':
      return !!(
        process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY &&
        process.env.STRIPE_SECRET_KEY &&
        process.env.STRIPE_WEBHOOK_SECRET
      );
    default:
      return false;
  }
}
