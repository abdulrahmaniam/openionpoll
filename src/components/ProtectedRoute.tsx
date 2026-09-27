'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { BrandMark } from '@/components/BrandLockup';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, user, router, pathname]);

  if (isLoading || !user) {
    return (
      <main id="main-content" className="grid min-h-svh place-items-center bg-[var(--page)] px-5 text-[var(--ink)]">
        <div role="status" className="flex flex-col items-center text-center">
          <BrandMark size={52} />
          <p className="mt-4 text-sm font-medium text-muted">{isLoading ? 'Checking your account…' : 'Taking you to sign in…'}</p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
