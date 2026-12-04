import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Providers } from '@/components/providers';
import '@/lib/fonts';
import '@/features/landing/landing.css';
import '@/features/landing/hero.css';

export const metadata: Metadata = {
  title: 'Daysaver: give your team back the day',
  description: 'Property management software with AI voice agents built in. PMS, CRM and 24/7 voice agents for US property managers.',
};

export const viewport: Viewport = { themeColor: '#FFF9F3' };

const BOOT = "(function(d){d.classList.remove('no-js');d.classList.add('js');try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('rm')}catch(e){}})(document.documentElement);";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="no-js" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
