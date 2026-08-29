'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Loader2, Home } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT } from '@/lib/motion';

function LoginCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const { user } = useAuth();

  // NOTE: Email/password sign-in + sign-up is currently DISABLED (Google-only).
  // To re-enable later (requires an SMTP provider for confirmation/reset emails),
  // uncomment the blocks marked `EMAIL/PASSWORD` below.
  // Google-only auth needs no email service.
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- EMAIL/PASSWORD (future, disabled) -------------------------------
  // const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  // const [email, setEmail] = useState('');
  // const [password, setPassword] = useState('');
  // const [message, setMessage] = useState<string | null>(null);
  // ---------------------------------------------------------------------

  const next = searchParams.get('next') || '/dashboard';

  useEffect(() => {
    if (user) router.replace(next);
  }, [user, router, next]);

  const signInWithGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}${next}` },
      });
      if (error) throw error;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to sign in with Google.');
      setLoading(false);
    }
  };

  // --- EMAIL/PASSWORD (future, disabled) -------------------------------
  // const handleEmailAuth = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   setLoading(true);
  //   setError(null);
  //   setMessage(null);
  //   try {
  //     if (!email || !password) throw new Error('Please fill in all fields.');
  //     if (password.length < 6)
  //       throw new Error('Password must be at least 6 characters long.');
  //
  //     if (mode === 'signup') {
  //       const { error } = await supabase.auth.signUp({ email, password });
  //       if (error) throw error;
  //       setMessage('Account created! Check your email to confirm your address, then sign in.');
  //       setMode('signin');
  //       setPassword('');
  //     } else {
  //       const { error } = await supabase.auth.signInWithPassword({ email, password });
  //       if (error) throw error;
  //     }
  //   } catch (e) {
  //     setError(e instanceof Error ? e.message : 'Authentication failed.');
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  // ---------------------------------------------------------------------

  return (
    <motion.div
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
      className="w-full max-w-md"
    >
      <div className="rounded-2xl border border-gray-200 dark:border-white/10 bg-white/70 dark:bg-surface-dark-card/70 backdrop-blur-xl p-8 shadow-xl">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center justify-center gap-2">
            <div className="h-10 w-10 rounded-xl bg-brand-primary flex items-center justify-center text-surface-dark-text font-bold text-lg">
              O
            </div>
            <span className="text-2xl font-bold text-surface-light-text dark:text-surface-dark-text">
              opinionPoll
            </span>
          </Link>
          <h1 className="mt-6 text-2xl font-bold text-surface-light-text dark:text-surface-dark-text">
            Welcome back
          </h1>
          <p className="mt-2 text-muted-light dark:text-muted-dark">
            Sign in to continue to your dashboard
          </p>
        </div>

        <button
          onClick={signInWithGoogle}
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 rounded-full border border-gray-300 dark:border-white/15 bg-white dark:bg-white/5 px-6 py-3 text-sm font-semibold text-surface-light-text dark:text-white hover:bg-gray-50 dark:hover:bg-white/10 transition-colors animate-press disabled:opacity-60"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.45a5.53 5.53 0 0 1-2.4 3.63v3h3.86C22.06 19.2 23.5 16 23.5 12.27Z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.86-3a7.22 7.22 0 0 1-10.77-3.8H1.28v3.09A12 12 0 0 0 12 24Z"/>
            <path fill="#FBBC05" d="M5.31 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.28a12.05 12.05 0 0 0 0 10.76l4.03-3.09Z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42A11.96 11.96 0 0 0 12 0 12 12 0 0 0 1.28 6.62l4.03 3.09A7.2 7.2 0 0 1 12 4.75Z"/>
          </svg>
          Continue with Google
        </button>

        {error && (
          <p className="mt-4 text-center text-sm text-red-500" role="alert">{error}</p>
        )}

        {/*
        ---- EMAIL/PASSWORD (future, disabled) -----------------------------
        To re-enable later (requires an SMTP provider for confirmation/reset
        emails), uncomment this whole block AND the handlers above.
        --------------------------------------------------------------------
        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-gray-200 dark:bg-white/10" />
          <span className="text-xs uppercase tracking-wider text-gray-400 dark:text-gray-500">or</span>
          <div className="h-px flex-1 bg-gray-200 dark:bg-white/10" />
        </div>

        <form onSubmit={handleEmailAuth} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-muted-light dark:text-muted-dark">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-full border border-gray-300 dark:border-white/15 bg-white/60 dark:bg-white/5 py-3 pl-11 pr-4 text-sm text-surface-light-text dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-muted-light dark:text-muted-dark">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                id="password"
                type="password"
                required
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signin' ? 'Enter your password' : 'At least 6 characters'}
                className="w-full rounded-full border border-gray-300 dark:border-white/15 bg-white/60 dark:bg-white/5 py-3 pl-11 pr-4 text-sm text-surface-light-text dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
            </div>
          </div>

          {message && (
            <p className="text-sm text-brand-secondary">{message}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-primary px-6 py-3 text-sm font-semibold text-surface-dark-text shadow-lg shadow-brand-primary/20 animate-press disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : mode === 'signin' ? (
              <LogIn className="h-4 w-4" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            {mode === 'signin' ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-muted-light dark:text-muted-dark">
          {mode === 'signin' ? (
            <>
              Don&apos;t have an account?{' '}
              <button onClick={() => { setMode('signup'); setError(null); setMessage(null); }} className="font-semibold text-brand-secondary hover:underline">
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button onClick={() => { setMode('signin'); setError(null); setMessage(null); }} className="font-semibold text-brand-secondary hover:underline">
                Sign in
              </button>
            </>
          )}
        </div>
        --------------------------------------------------------------------
        */}
      </div>

      <Link
        href="/"
        className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-brand-primary transition-colors"
      >
        <Home className="h-4 w-4" /> Back to home
      </Link>
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16 bg-surface-light-bg text-surface-light-text dark:bg-surface-dark-bg dark:text-surface-dark-text">
      <Suspense fallback={<div className="h-64" />}>
        <LoginCard />
      </Suspense>
    </div>
  );
}
