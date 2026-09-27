'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { LoaderCircle } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { BrandLockup } from '@/components/BrandLockup';
import ThemeToggle from '@/components/ThemeToggle';

function LoginCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestedNext = searchParams.get('next') || '/dashboard';
  const next = requestedNext.startsWith('/') && !requestedNext.startsWith('//') && !requestedNext.includes('\\')
    ? requestedNext
    : '/dashboard';

  useEffect(() => {
    if (user) router.replace(next);
  }, [user, router, next]);

  const signInWithGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}${next}` },
      });
      if (authError) throw authError;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Sign-in could not start. Please try again.');
      setLoading(false);
    }
  };

  return (
    <main id="main-content" className="min-h-svh bg-[var(--page)] px-5 py-6 text-[var(--ink)] sm:px-8">
      <header className="mx-auto flex max-w-6xl items-center justify-between"><BrandLockup /><ThemeToggle /></header>
      <div className="mx-auto flex min-h-[calc(100svh-112px)] max-w-6xl items-center justify-center py-10">
        <section aria-labelledby="login-title" className="surface w-full max-w-[430px] rounded-2xl px-6 py-8 sm:px-9 sm:py-10">
          <h1 id="login-title" className="text-3xl font-semibold tracking-[-.04em]">Welcome to OpinionPoll.</h1>
          <p className="mt-2 leading-7 text-muted">Sign in to create polls and work with your organization.</p>
          <button type="button" onClick={() => void signInWithGoogle()} disabled={loading} className="button-secondary mt-8 w-full px-4">
            {loading ? <LoaderCircle aria-hidden className="h-5 w-5 animate-spin" /> : <GoogleMark />}
            {loading ? 'Connecting to Google…' : 'Continue with Google'}
          </button>
          {error && <p role="alert" className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-[var(--danger)]">{error}</p>}
          <p className="mt-6 text-sm leading-6 text-muted">By continuing, you agree to use OpinionPoll responsibly. Read our <Link href="/privacy" className="font-semibold text-[var(--brand-strong)] underline underline-offset-4">privacy information</Link>.</p>
          <p className="mt-8 border-t border-[var(--line)] pt-5 text-sm text-muted">New here? <span className="font-medium text-[var(--ink)]">Your account is created when you sign in with Google.</span></p>
        </section>
      </div>
    </main>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.45a5.53 5.53 0 0 1-2.4 3.63v3h3.86C22.06 19.2 23.5 16 23.5 12.27Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.86-3a7.22 7.22 0 0 1-10.77-3.8H1.28v3.09A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.31 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.28a12.05 12.05 0 0 0 0 10.76l4.03-3.09Z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42A11.96 11.96 0 0 0 12 0 12 12 0 0 0 1.28 6.62l4.03 3.09A7.2 7.2 0 0 1 12 4.75Z" />
    </svg>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<main id="main-content" className="grid min-h-svh place-items-center bg-[var(--page)]"><LoaderCircle aria-label="Loading sign-in" className="h-6 w-6 animate-spin text-[var(--brand)]" /></main>}><LoginCard /></Suspense>;
}
