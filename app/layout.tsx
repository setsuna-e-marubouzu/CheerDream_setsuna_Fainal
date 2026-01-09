import type { Metadata } from 'next';
import './globals.css';
import { checkEnvironmentVariables } from '@/lib/env-check';

// Check environment variables at runtime (non-blocking)
checkEnvironmentVariables();

export const metadata: Metadata = {
  title: 'Digital Content Engine',
  description: 'Secure digital content sales platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
