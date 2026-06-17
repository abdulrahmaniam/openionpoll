import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import ShutterLoader from '@/components/ShutterLoader';
import type { Metadata } from 'next';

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
  themeColor: '#0891B2', // Your brand primary color
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen">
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