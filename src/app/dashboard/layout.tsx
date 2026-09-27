import type { Metadata } from 'next';
import { AuthProvider } from '@/contexts/AuthContext';
import DashboardShell from './DashboardShell';

export const metadata: Metadata = {
  title: 'Workspace | OpinionPoll',
  description: 'Manage your organization’s opinion polls.',
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <AuthProvider><DashboardShell>{children}</DashboardShell></AuthProvider>;
}
