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
  title: 'OpenionPoll | AI-Enhanced Forms & Surveys',
  description: 'The secure, AI-enhanced platform for creating polls, surveys, and interviews. Collect structured responses and gain deep insights effortlessly.',
  keywords: ['forms', 'surveys', 'polls', 'AI', 'OpenionPoll', 'data collection'],
  authors: [{ name: 'OpenionPoll' }],
  openGraph: {
    title: 'OpenionPoll | AI-Enhanced Forms & Surveys',
    description: 'Create secure polls and surveys with AI-powered insights.',
    url: 'https://app.openionpoll.com',
    siteName: 'OpenionPoll',
    locale: 'en_US',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#66FCF1',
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
