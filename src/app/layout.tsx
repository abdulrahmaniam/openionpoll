import './globals.css';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import ShutterLoader from '@/components/ShutterLoader';
import type { Metadata, Viewport } from 'next';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'opinionPoll | AI-Enhanced Forms & Surveys',
  description: 'The secure, AI-enhanced platform for creating polls, surveys, and interviews. Collect structured responses and gain deep insights effortlessly.',
  keywords: ['forms', 'surveys', 'polls', 'AI', 'opinionPoll', 'data collection'],
  authors: [{ name: 'opinionPoll' }],
  openGraph: {
    title: 'opinionPoll | AI-Enhanced Forms & Surveys',
    description: 'Create polls',
    url: 'https://app.opinionpoll.com',
    siteName: 'opinionPoll',
    locale: 'en_US',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#3FAF78',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`min-h-screen ${inter.variable} ${jetbrainsMono.variable}`}>
        <ThemeProvider>
          <AuthProvider>
            <ShutterLoader>
              {children}
            </ShutterLoader>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
