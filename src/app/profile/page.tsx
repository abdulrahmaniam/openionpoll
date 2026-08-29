'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import { ArrowLeft, LayoutDashboard, Mail, User } from 'lucide-react';

function displayName(user: { user_metadata?: Record<string, unknown>; email?: string | null } | null): string {
  if (!user) return 'Guest';
  const meta = user.user_metadata || {};
  const name = meta.full_name || meta.name;
  if (typeof name === 'string' && name.trim()) return name.trim();
  if (user.email) return user.email.split('@')[0];
  return 'Member';
}

function displayEmail(user: { email?: string | null } | null): string {
  return user?.email || '—';
}

export default function ProfilePage() {
  const { user } = useAuth();

  const name = displayName(user);
  const email = displayEmail(user);
  const avatarUrl = user?.user_metadata?.avatar_url;
  const userId = user?.id || '';

  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-medium text-brand-primary hover:opacity-80 transition-opacity mb-8"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>

          <div className="rounded-3xl bg-surface-light-card dark:bg-surface-dark-card border border-gray-200 dark:border-white/10 shadow-sm overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-brand-primary via-brand-accent to-brand-primary/70" />

            <div className="px-8 pb-8">
              <div className="-mt-12 mb-5 flex items-end justify-between">
                <div className="h-24 w-24 rounded-2xl border-4 border-surface-light-card dark:border-surface-dark-card overflow-hidden shadow-lg">
                  {avatarUrl && typeof avatarUrl === 'string' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt={name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-brand-primary text-surface-dark-text text-3xl font-bold">
                      {name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                <Link
                  href="/dashboard"
                  className="hidden sm:inline-flex items-center gap-2 rounded-full bg-brand-primary px-4 py-2 text-sm font-semibold text-surface-dark-text shadow-lg shadow-brand-primary/20 transition-transform hover:-translate-y-0.5"
                >
                  <LayoutDashboard className="h-4 w-4" /> Dashboard
                </Link>
              </div>

              <h1 className="text-2xl font-bold text-surface-light-text dark:text-surface-dark-text">
                {name}
              </h1>
              <p className="text-sm text-muted-light dark:text-muted-dark mt-1">Your account details</p>

              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-3 rounded-xl border border-gray-200 dark:border-white/10 px-4 py-3">
                  <User className="h-4 w-4 text-brand-primary shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-wide text-muted-light dark:text-muted-dark">Name</p>
                    <p className="text-sm font-medium text-surface-light-text dark:text-surface-dark-text truncate">{name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-gray-200 dark:border-white/10 px-4 py-3">
                  <Mail className="h-4 w-4 text-brand-primary shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-wide text-muted-light dark:text-muted-dark">Email</p>
                    <p className="text-sm font-medium text-surface-light-text dark:text-surface-dark-text truncate">{email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-gray-200 dark:border-white/10 px-4 py-3">
                  <div className="h-4 w-4 shrink-0 flex items-center justify-center">
                    <span className="font-mono text-xs text-brand-primary">#</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-wide text-muted-light dark:text-muted-dark">Unique User ID</p>
                    <p className="text-sm font-mono font-medium text-surface-light-text dark:text-surface-dark-text truncate">{userId}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-muted-light dark:text-muted-dark">
            Manage your polls from the <Link href="/dashboard" className="text-brand-primary hover:underline">dashboard</Link>
          </p>
        </div>
      </div>
    </ProtectedRoute>
  );
}
