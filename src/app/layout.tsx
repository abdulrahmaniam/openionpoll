import './globals.css';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/contexts/ThemeContext';
import type { Metadata, Viewport } from 'next';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://opinionpoll.pk'),
  title: 'OpinionPoll - Make better decisions together',
  description: 'Free opinion polls for teams, companies, and organizations. Ask clearly, collect perspectives, and learn from the results.',
  applicationName: 'OpinionPoll',
  keywords: ['opinion polls', 'organizational surveys', 'team feedback', 'community insights', 'OpinionPoll'],
  authors: [{ name: 'OpinionPoll' }],
  icons: {
    icon: '/brand/opinionpoll-mark.png',
    shortcut: '/brand/opinionpoll-mark.png',
    apple: '/brand/opinionpoll-mark.png',
  },
  openGraph: {
    title: 'OpinionPoll - Make better decisions together',
    description: 'Free opinion polls for teams, companies, and organizations.',
    url: 'https://opinionpoll.pk',
    siteName: 'OpinionPoll',
    locale: 'en_US',
    type: 'website',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'OpinionPoll - free opinion polls for teams and organizations' }],
  },
  twitter: { card: 'summary_large_image', title: 'OpinionPoll - Make better decisions together', description: 'Free opinion polls for teams, companies, and organizations.', images: ['/opengraph-image'] },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f8f6' },
    { media: '(prefers-color-scheme: dark)', color: '#111713' },
  ],
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'OpinionPoll',
  url: 'https://opinionpoll.pk/',
  description: 'Free opinion polls for teams, companies, and organizations.',
  inLanguage: 'en',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`min-h-screen ${inter.variable}`}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--surface)] focus:px-4 focus:py-3 focus:font-semibold focus:text-[var(--ink)]">Skip to main content</a>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
