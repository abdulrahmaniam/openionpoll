import type { Metadata } from 'next';
import { AuthProvider } from '@/contexts/AuthContext';

export const metadata: Metadata = { title: 'Opinion poll | OpinionPoll', robots: { index: false, follow: false } };

export default function PublicPollLayout({ children }: { children: React.ReactNode }) { return <AuthProvider>{children}</AuthProvider>; }
