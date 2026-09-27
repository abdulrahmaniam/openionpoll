import type { Metadata } from 'next';
import { AuthProvider } from '@/contexts/AuthContext';

export const metadata: Metadata = { title: 'Accept invitation | OpinionPoll', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default function AcceptInviteLayout({ children }: { children: React.ReactNode }) { return <AuthProvider>{children}</AuthProvider>; }
