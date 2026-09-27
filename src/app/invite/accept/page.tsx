'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { LoaderCircle, UsersRound } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

function AcceptWorkspaceInviteContent() {
  const params = useSearchParams(); const router = useRouter(); const { user, isLoading } = useAuth();
  const token = params.get('token') ?? '';
  const [error, setError] = useState('');
  const userId = user?.id;
  useEffect(() => {
    let active = true;
    if (!isLoading && userId && token && !error) {
      void supabase.auth.getSession().then(async ({ data }) => {
        try {
          const response = await fetch('/api/workspaces/invite/accept', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(data.session?.access_token ? { Authorization: `Bearer ${data.session.access_token}` } : {}) }, body: JSON.stringify({ token }) });
          const payload = await response.json() as { error?: string };
          if (!response.ok) throw new Error(payload.error || 'This invitation could not be accepted.');
          if (active) router.replace('/dashboard');
        } catch (reason) { if (active) setError(reason instanceof Error ? reason.message : 'This invitation could not be accepted.'); }
      });
    }
    return () => { active = false; };
  }, [isLoading, userId, token, error, router]);

  const loginPath = `/login?next=${encodeURIComponent(`/invite/accept?token=${encodeURIComponent(token)}`)}`;
  return <main id="main-content" className="grid min-h-screen place-items-center bg-[var(--page)] p-5"><section className="w-full max-w-md rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-7 text-center shadow-sm"><span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-strong)]"><UsersRound aria-hidden className="h-6 w-6" /></span><h1 className="mt-5 text-2xl font-semibold text-[var(--text)]">Join a workspace</h1>{!token ? <p className="mt-3 text-sm text-[var(--muted)]">This invitation link is incomplete.</p> : isLoading ? <p className="mt-3 inline-flex items-center gap-2 text-sm text-[var(--muted)]"><LoaderCircle className="h-4 w-4 animate-spin"/>Checking your account…</p> : error ? <><p role="alert" className="mt-3 text-sm text-red-700">{error}</p><Link href="/dashboard" className="button-secondary mt-5">Go to polls</Link></> : user ? <p className="mt-3 inline-flex items-center gap-2 text-sm text-[var(--muted)]"><LoaderCircle className="h-4 w-4 animate-spin"/>Preparing your workspace…</p> : <><p className="mt-3 text-sm leading-6 text-[var(--muted)]">Sign in with the email address this invitation was sent to. The link expires after seven days.</p><Link href={loginPath} className="button-primary mt-5">Sign in to accept</Link></>}<p className="mt-6"><Link href="/" className="text-sm text-[var(--muted)] underline">OpinionPoll home</Link></p></section></main>;
}

export default function AcceptWorkspaceInvitePage() {
  return <Suspense fallback={<main id="main-content" className="grid min-h-screen place-items-center bg-[var(--page)] p-5"><p className="text-sm text-[var(--muted)]">Loading invitation…</p></main>}><AcceptWorkspaceInviteContent /></Suspense>;
}
