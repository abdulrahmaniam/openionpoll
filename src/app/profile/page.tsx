'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, AtSign, CircleUserRound, Fingerprint, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { BrandLockup } from '@/components/BrandLockup';
import ThemeToggle from '@/components/ThemeToggle';
import ProtectedRoute from '@/components/ProtectedRoute';

function displayName(user: { user_metadata?: Record<string, unknown>; email?: string | null } | null): string {
  if (!user) return 'Member';
  const metadata = user.user_metadata || {};
  const name = metadata.full_name || metadata.name;
  if (typeof name === 'string' && name.trim()) return name.trim();
  return user.email?.split('@')[0] || 'Member';
}

function ProfileContent() {
  const { user } = useAuth();
  const name = displayName(user);
  const email = user?.email || 'No email available';
  const userId = user?.id || '';
  const avatarUrl = user?.user_metadata?.avatar_url;

  return (
    <main id="main-content" className="min-h-svh bg-[var(--page)] px-5 py-6 text-[var(--ink)] sm:px-8">
      <header className="mx-auto flex max-w-5xl items-center justify-between"><BrandLockup /><ThemeToggle /></header>
      <div className="mx-auto max-w-3xl py-10 sm:py-14">
        <Link href="/dashboard" className="button-quiet mb-6 -ml-3 w-fit"><ArrowLeft aria-hidden className="h-4 w-4" /> Back to polls</Link>
        <section className="surface overflow-hidden rounded-2xl">
          <div className="border-b border-[var(--line)] bg-[var(--surface-subtle)] px-6 py-8 sm:px-8">
            <div className="flex items-center gap-4">
              <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[var(--brand-soft)] text-xl font-semibold text-[var(--brand-strong)]">
                {typeof avatarUrl === 'string' && avatarUrl ? <Image src={avatarUrl} alt="" width={64} height={64} unoptimized className="h-full w-full object-cover" /> : name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0"><h1 className="truncate text-2xl font-semibold tracking-tight">{name}</h1><p className="mt-1 truncate text-sm text-muted">{email}</p></div>
            </div>
          </div>
          <div className="p-6 sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-5"><div><h2 className="text-lg font-semibold">Account details</h2><p className="mt-1 text-sm text-muted">Your signed-in identity for OpinionPoll.</p></div><Link href="/dashboard" className="button-primary shrink-0 px-3.5 text-sm"><LayoutDashboard aria-hidden className="h-4 w-4" /><span className="hidden sm:inline">Go to polls</span></Link></div>
            <dl className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
              <div className="flex items-start gap-3 py-4"><CircleUserRound aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-strong)]" /><div className="min-w-0"><dt className="text-xs font-semibold uppercase tracking-wide text-muted">Name</dt><dd className="mt-1 break-words text-sm font-medium">{name}</dd></div></div>
              <div className="flex items-start gap-3 py-4"><AtSign aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-strong)]" /><div className="min-w-0"><dt className="text-xs font-semibold uppercase tracking-wide text-muted">Email</dt><dd className="mt-1 break-all text-sm font-medium">{email}</dd></div></div>
              <div className="flex items-start gap-3 py-4"><Fingerprint aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-strong)]" /><div className="min-w-0"><dt className="text-xs font-semibold uppercase tracking-wide text-muted">Account ID</dt><dd className="mt-1 break-all font-mono text-xs">{userId}</dd></div></div>
            </dl>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function ProfilePage() {
  return <ProtectedRoute><ProfileContent /></ProtectedRoute>;
}
