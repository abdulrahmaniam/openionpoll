import './globals.css';
import { Inter } from 'next/font/google';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import type { Metadata, Viewport } from 'next';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://opinionpoll.pk'),
  title: 'OpinionPoll — Make better decisions together',
  description: 'Free opinion polls for teams, companies, and organizations. Ask clearly, collect perspectives, and learn from the results.',
  keywords: ['opinion polls', 'organizational surveys', 'team feedback', 'community insights', 'OpinionPoll'],
  authors: [{ name: 'opinionPoll' }],
  icons: {
    icon: '/brand/opinionpoll-mark.png',
    shortcut: '/brand/opinionpoll-mark.png',
    apple: '/brand/opinionpoll-mark.png',
  },
  openGraph: {
    title: 'OpinionPoll — Make better decisions together',
    description: 'Free opinion polls for teams, companies, and organizations.',
    url: 'https://opinionpoll.pk',
    siteName: 'opinionPoll',
    locale: 'en_US',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f8f6' },
    { media: '(prefers-color-scheme: dark)', color: '#111713' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`min-h-screen ${inter.variable}`}>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--surface)] focus:px-4 focus:py-3 focus:font-semibold focus:text-[var(--ink)]">Skip to main content</a>
        <ThemeProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
