'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function FormsPage() {
  const router = useRouter();
  useEffect(() => {
    // Redirect to main dashboard since that's where the forms list is
    router.push('/dashboard');
  }, [router]);
  return null;
}