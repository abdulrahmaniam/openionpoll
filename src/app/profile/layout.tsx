import type { Metadata } from 'next';
import { AuthProvider } from '@/contexts/AuthContext';

export const metadata: Metadata = { title: 'Account | OpinionPoll', robots: { index: false, follow: false } };

export default function ProfileLayout({ children }: { children: React.ReactNode }) { return <AuthProvider>{children}</AuthProvider>; }
