import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Providers } from '@/components/providers';
import '@/lib/fonts';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Daysaver', template: '%s · Daysaver' },
  description: 'Property management with AI voice agents built in.',
};

export default function AppRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
