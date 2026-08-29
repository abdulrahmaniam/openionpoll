'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { LogIn, Home } from 'lucide-react';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();

  if (isLoading) {
    return null; // Root ShutterLoader covers loading
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 bg-surface-light-bg text-surface-light-text dark:bg-surface-dark-bg dark:text-surface-dark-text">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 dark:border-white/10 bg-white/70 dark:bg-surface-dark-card/70 backdrop-blur-xl p-8 shadow-xl text-center">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-brand-primary/15 text-brand-primary">
            <LogIn className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold">Sign in to continue</h1>
          <p className="mt-2 text-muted-light dark:text-muted-dark">
            You need to be signed in to access the dashboard.
          </p>
          <button
            onClick={async () => {
              await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: { redirectTo: `${window.location.origin}${pathname}` },
              });
            }}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand-primary px-6 py-3 text-sm font-semibold text-surface-dark-text shadow-lg shadow-brand-primary/20 animate-press"
          >
            <LogIn className="h-4 w-4" /> Sign In with Google
          </button>
          <Link
            href="/"
            className="mt-4 inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-brand-primary transition-colors"
          >
            <Home className="h-4 w-4" /> Back to home
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
