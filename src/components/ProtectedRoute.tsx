'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ShutterLoader from "@/components/ShutterLoader"

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/');
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return <ShutterLoader><div className="h-screen w-full" /></ShutterLoader>;
  }

  if (!user) {
    return null; // Prevents flashing content before redirect
  }

  return <>{children}</>;
}